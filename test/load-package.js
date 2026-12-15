// S5: the package loads from `node_modules` in a throwaway project.
//
// Biome's own loader is the authority on the manifest, so this test uses it instead of validating
// the JSON Schema by hand. Reproduced on Biome 2.6.10, the loader rejects every corruption the
// schema check used to catch: a missing rule file, a preset naming an undeclared rule, an empty
// manifest, `version: "1"` and an unknown top-level key. What stays here are the two invariants
// the loader does not check, plus the load itself, which no other test covers.
//
// Nothing is written into the repository: the package is assembled from `package.json` and its
// `files` array inside a fresh temp directory, and removed in `finally`.
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile);

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const biome = join(root, "node_modules", ".bin", "biome");
const packageName = "biome-security";
const sink = "document.body.innerHTML = payload;\n";

// One sample per rule, so a load check proves the rule a consumer configures actually reports.
const samples = {
  noHtmlSinkProp: sink,
  noHtmlSinkMethod: "document.write(payload);\n",
  noDynamicImport: "import(payload);\n",
  noChildProcessNonliteral: "exec(payload);\n",
  noCryptoPrng: "crypto.pseudoRandomBytes(16);\n",
  noObjectInjection: "box[userKey] = value;\n",
  noPostmessageWildcard: 'window.postMessage(payload, "*");\n',
  noUnsafeTlsOption: "https.request(url, { rejectUnauthorized: false });\n",
  noWeakCrypto: 'crypto.createHash("md5");\n',
  noPermissiveCors: 'cors({ origin: "*" });\n',
  noOpenRedirect: "res.redirect(req.query.next);\n",
  noBufferAllocUnsafe: "Buffer.allocUnsafe(1024);\n",
  noVmRunInThisContext: "vm.runInThisContext(payload);\n",
  noDynamicScriptTag: "script.src = payload;\n",
  noDocumentDomain: 'document.domain = "example.com";\n',
  noDynamicRegexp: "new RegExp(payload);\n",
  noNonLiteralFsPath: "fs.readFile(payload, cb);\n",
  noHtmlMethodCall: "$(el).html(payload);\n",
  noInsecureUrlLiteral: 'const url = "http://api.example.com/v1";\n',
  noWeakRandomInSecurityContext: "const token = Math.random().toString(36);\n",
  noInsecureCookieFlags: 'res.cookie("sid", v, { httpOnly: false });\n',
  noTimingUnsafeCompare: "if (token === expected) reject();\n",
  noInvisibleCharacters: "const ad\u200cmin = 1;\n",
  noHardcodedIp: 'const host = "https://10.0.0.5/x";\n',
};

// `undefined` means pass; a string is the failure detail.
const checks = [];

function check(name, failure) {
  checks.push({ name, failure });
}

function config(entry) {
  return JSON.stringify({
    plugins: [entry],
    linter: { enabled: true, rules: { preset: "none" } },
  });
}

async function readJson(path) {
  return JSON.parse(await readFile(path, "utf8"));
}

// The invariants the loader does not enforce: a rule path is package-relative and exists, and a
// preset may only name a declared rule.
function declarationErrors(manifest) {
  const errors = [];
  const declared = new Set();

  for (const [index, entry] of (manifest.plugins?.rules ?? []).entries()) {
    for (const [name, file] of Object.entries(entry)) {
      declared.add(name);
      const field = `plugins.rules[${index}].${name}`;
      if (typeof file !== "string" || !file.startsWith("./")) {
        errors.push(`${field}: "${file}" must be package-relative and start with "./"`);
        continue;
      }
      const resolved = resolve(root, file);
      if (!resolved.startsWith(root + sep)) {
        errors.push(`${field}: "${file}" escapes the package root`);
      } else if (!existsSync(resolved)) {
        errors.push(`${field}: "${file}" does not exist`);
      }
    }
  }

  for (const [preset, names] of Object.entries(manifest.plugins?.presets ?? {})) {
    for (const name of names) {
      if (!declared.has(name)) {
        errors.push(`plugins.presets.${preset}: "${name}" is not declared in plugins.rules`);
      }
    }
  }

  return errors;
}

// The shipping contents: `package.json` plus every entry of its `files` array.
async function buildPackage(target) {
  const manifest = await readJson(join(root, "package.json"));
  await mkdir(target, { recursive: true });
  await writeFile(join(target, "package.json"), `${JSON.stringify(manifest, null, 2)}\n`);
  for (const entry of manifest.files) {
    await cp(join(root, entry), join(target, entry), { recursive: true });
  }
}

async function lint(projectDir) {
  const args = [
    "lint",
    "--reporter=json",
    "--error-on-warnings",
    `--config-path=${join(projectDir, "biome.json")}`,
    join(projectDir, "sink.js"),
  ];
  try {
    const { stdout, stderr } = await run(biome, args, { cwd: projectDir });
    return { exitCode: 0, stdout, stderr };
  } catch (error) {
    if (typeof error.code !== "number") {
      throw error;
    }
    return { exitCode: error.code, stdout: error.stdout ?? "", stderr: error.stderr ?? "" };
  }
}

function reportedLines(stdout) {
  const report = JSON.parse(stdout);
  return (report.diagnostics ?? []).map((diagnostic) => diagnostic.location?.start?.line);
}

// Severity `info` never changes the exit code, not even under --error-on-warnings, so a rule that
// ships as info expects a zero exit while still reporting one diagnostic on line 1.
const infoRules = new Set([
  "noInsecureUrlLiteral",
  "noWeakRandomInSecurityContext",
  "noTimingUnsafeCompare",
  "noHardcodedIp",
]);

async function loadChecks(installedDir, missingDir) {
  for (const [rule, sample] of Object.entries(samples)) {
    const entry = `${packageName}/${rule}`;
    const expectedExit = infoRules.has(rule) ? 0 : 1;
    await writeFile(join(installedDir, "sink.js"), sample);
    await writeFile(join(installedDir, "biome.json"), config(entry));
    const result = await lint(installedDir);

    let failure;
    if (result.exitCode !== expectedExit) {
      failure = `expected exit ${expectedExit}, got ${result.exitCode}\n  ${result.stderr.trim()}`;
    } else {
      try {
        const lines = reportedLines(result.stdout);
        if (lines.length !== 1 || lines[0] !== 1) {
          failure = `expected one diagnostic on line 1, got ${JSON.stringify(lines)}`;
        }
      } catch {
        const detail = [result.stderr.trim(), result.stdout.trim()].filter(Boolean).join("\n  ");
        failure = `biome did not return a JSON report:\n  ${detail || "(no output)"}`;
      }
    }
    check(`loads ${entry} from node_modules`, failure);
  }

  const preset = `${packageName}/presets/recommended`;
  for (const [rule, sample] of Object.entries(samples)) {
    const expectedExit = infoRules.has(rule) ? 0 : 1;
    await writeFile(join(installedDir, "sink.js"), sample);
    await writeFile(join(installedDir, "biome.json"), config(preset));
    const result = await lint(installedDir);

    let failure;
    if (result.exitCode !== expectedExit) {
      failure = `expected exit ${expectedExit}, got ${result.exitCode}\n  ${result.stderr.trim()}`;
    } else {
      try {
        const lines = reportedLines(result.stdout);
        if (lines.length !== 1 || lines[0] !== 1) {
          failure = `expected one diagnostic on line 1, got ${JSON.stringify(lines)}`;
        }
      } catch {
        const detail = [result.stderr.trim(), result.stdout.trim()].filter(Boolean).join("\n  ");
        failure = `biome did not return a JSON report:\n  ${detail || "(no output)"}`;
      }
    }
    check(`loads ${preset} for ${sample.trim()}`, failure);
  }

  // The control: the same lint without the package installed must fail to resolve, so the check
  // above cannot pass for a reason unrelated to the package being present.
  await writeFile(join(missingDir, "biome.json"), config(`${packageName}/noHtmlSinkProp`));
  const missing = await lint(missingDir);

  let missingFailure;
  if (missing.exitCode === 0) {
    missingFailure = "expected a non-zero exit, got 0";
  } else if (!missing.stderr.includes(`Biome couldn't find the plugin package ${packageName}`)) {
    const output = missing.stderr.trim() || missing.stdout.trim() || "(empty)";
    missingFailure = `expected a plugin resolution error, got:\n  ${output}`;
  }
  check(`fails to resolve ${packageName} when it is not installed`, missingFailure);
}

async function main() {
  if (!existsSync(biome)) {
    console.error(`missing biome binary: ${biome}`);
    console.error("Run `npm install` first.");
    process.exitCode = 1;
    return;
  }

  const workDir = await mkdtemp(join(tmpdir(), "biome-security-load-"));
  try {
    const errors = declarationErrors(await readJson(join(root, "biome-manifest.json")));
    check(
      "biome-manifest.json declarations",
      errors.length === 0 ? undefined : errors.join("\n  "),
    );

    const packageDir = join(workDir, "package");
    await buildPackage(packageDir);

    const installedDir = join(workDir, "installed");
    const missingDir = join(workDir, "missing");
    for (const projectDir of [installedDir, missingDir]) {
      await mkdir(projectDir, { recursive: true });
      await writeFile(join(projectDir, "sink.js"), sink);
    }
    const nodeModules = join(installedDir, "node_modules");
    await mkdir(nodeModules, { recursive: true });
    await cp(packageDir, join(nodeModules, packageName), { recursive: true });

    await loadChecks(installedDir, missingDir);
  } finally {
    await rm(workDir, { recursive: true, force: true });
  }

  let failed = 0;
  for (const { name, failure } of checks) {
    if (failure === undefined) {
      console.log(`PASS ${name}`);
      continue;
    }
    failed += 1;
    console.error(`FAIL ${name}`);
    console.error(`  ${failure}`);
  }

  console.log(`\n${checks.length - failed} passed, ${failed} failed`);
  if (failed > 0) {
    process.exitCode = 1;
  }
}

await main();
