// Test harness for the plugin rules.
//
// Every `test/*.test.js` module declares jobs as `{ ruleFile, fixture, expectedLines, expectExit }`
// and this harness runs them. A job lints the fixture with only the declared GritQL rule active,
// then compares the exact set of reported line numbers, the number of diagnostics each of those
// lines carries, and the exit code. One diagnostic per reported line is required: a rule that
// reports the same line twice per call is a defect this harness names instead of hiding, which is
// why the counts are compared and not just the set of lines. Every diagnostic message must also be
// printable single-line text, because Biome 2.6.10 mangles a message that carries an escaped double
// quote and hands the mangled string to both reporters, where no other assertion would see it.
// Adding a rule means adding data, not new test plumbing.
//
// The assertion reads `--reporter=json`, so it does not depend on human-readable output formatting.
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { copyFile, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, dirname, extname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile);

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const biome = join(root, "node_modules", ".bin", "biome");

function formatLines(lines) {
  return `[${lines.join(",")}]`;
}

// A diagnostic the consumer reads must be printable single-line text. Comparing code points keeps
// the check itself free of the control characters it rejects.
function isPrintableText(text) {
  return [...text].every((character) => {
    const code = character.codePointAt(0);
    return code >= 0x20 && code !== 0x7f;
  });
}

// The JSON reporter reports `location.start.line` directly. Older shapes report a byte span, so
// fall back to counting newlines in the fixture when only an offset is available.
function lineOf(location, source) {
  const line = location?.start?.line;
  if (Number.isInteger(line)) {
    return line;
  }
  const offset = location?.span?.start ?? location?.span?.[0];
  if (!Number.isInteger(offset)) {
    return undefined;
  }
  return source.slice(0, offset).split("\n").length;
}

async function lint(job) {
  const rulePath = resolve(root, job.ruleFile);
  if (!existsSync(rulePath)) {
    return { error: `missing rule file: ${job.ruleFile}` };
  }

  const fixturePath = resolve(root, job.fixture);
  if (!existsSync(fixturePath)) {
    return { error: `missing fixture: ${job.fixture}` };
  }
  const source = await readFile(fixturePath, "utf8");

  // The config, a copy of the rule and a copy of the fixture live in a fresh temp directory.
  // Biome resolves plugin paths and `files.includes` against the config directory, so keeping all
  // three together is what makes the rule load without writing anything into the repository.
  const workDir = await mkdtemp(join(tmpdir(), "biome-security-test-"));
  try {
    const configPath = join(workDir, "biome.json");
    const ruleName = basename(rulePath);
    const targetPath = join(workDir, `fixture${extname(fixturePath)}`);
    await copyFile(rulePath, join(workDir, ruleName));
    await writeFile(
      configPath,
      JSON.stringify({
        plugins: [`./${ruleName}`],
        linter: { enabled: true, rules: { preset: "none" } },
      }),
    );
    await writeFile(targetPath, source);

    let stdout = "";
    let exitCode = 0;
    try {
      ({ stdout } = await run(
        biome,
        [
          "lint",
          "--reporter=json",
          "--error-on-warnings",
          `--config-path=${configPath}`,
          targetPath,
        ],
        { cwd: workDir },
      ));
    } catch (error) {
      if (typeof error.code !== "number") {
        throw error;
      }
      exitCode = error.code;
      stdout = error.stdout ?? "";
    }

    let report;
    try {
      report = JSON.parse(stdout);
    } catch {
      return {
        error: `biome did not return a JSON report (exit ${exitCode}): ${stdout.trim() || "(empty)"}`,
      };
    }

    const counts = new Map();
    const messageErrors = [];
    for (const diagnostic of report.diagnostics ?? []) {
      const path = diagnostic.location?.path;
      if (typeof path !== "string" || resolve(workDir, path) !== targetPath) {
        continue;
      }
      const line = lineOf(diagnostic.location, source);
      if (line === undefined) {
        return { error: `diagnostic without a resolvable line: ${JSON.stringify(diagnostic)}` };
      }
      counts.set(line, (counts.get(line) ?? 0) + 1);

      // The reporters take the message from the same decoded string, so a corrupted message is a
      // corrupted diagnostic for the consumer. Biome 2.6.10 turns an escaped double quote in the
      // GritQL message into control characters; printable single-line text is the contract.
      const message = diagnostic.message;
      if (typeof message !== "string" || message.length === 0) {
        messageErrors.push(`line ${line}: diagnostic carries no message`);
      } else if (!isPrintableText(message)) {
        messageErrors.push(`line ${line}: message is not printable: ${JSON.stringify(message)}`);
      }
    }

    return {
      actualLines: [...counts.keys()].sort((a, b) => a - b),
      actualCounts: counts,
      messageErrors,
      exitCode,
    };
  } finally {
    await rm(workDir, { recursive: true, force: true });
  }
}

async function loadJobs() {
  const testDir = join(root, "test");
  const entries = await readdir(testDir);
  const jobs = [];
  for (const entry of entries.sort()) {
    if (!entry.endsWith(".test.js")) {
      continue;
    }
    const module = await import(pathToFileURL(join(testDir, entry)).href);
    if (!Array.isArray(module.jobs)) {
      throw new Error(`test/${entry} must export a jobs array`);
    }
    for (const job of module.jobs) {
      jobs.push({ ...job, name: job.name ?? `${entry}: ${job.ruleFile}` });
    }
  }
  return jobs;
}

async function main() {
  if (!existsSync(biome)) {
    console.error(`missing biome binary: ${biome}`);
    console.error("Run `npm install` first.");
    process.exitCode = 1;
    return;
  }

  const jobs = await loadJobs();
  let failed = 0;

  for (const job of jobs) {
    const result = await lint(job);
    if (result.error) {
      failed += 1;
      console.error(`FAIL ${job.name}`);
      console.error(`  ${job.fixture}`);
      console.error(`  ${result.error}`);
      continue;
    }

    const expectedLines = [...new Set(job.expectedLines)].sort((a, b) => a - b);
    const linesMatch =
      expectedLines.length === result.actualLines.length &&
      expectedLines.every((line, index) => line === result.actualLines[index]);
    const exitMatches = result.exitCode === job.expectExit;
    const repeated = result.actualLines.filter((line) => result.actualCounts.get(line) !== 1);
    const countsMatch = repeated.length === 0;
    const messagesMatch = result.messageErrors.length === 0;

    if (linesMatch && countsMatch && messagesMatch && exitMatches) {
      console.log(`PASS ${job.name}`);
      console.log(
        `  ${job.fixture} reported ${formatLines(result.actualLines)}, exit ${result.exitCode}`,
      );
      continue;
    }

    failed += 1;
    console.error(`FAIL ${job.name}`);
    console.error(`  ${job.fixture}`);
    if (!linesMatch) {
      console.error(`  expected lines: ${formatLines(expectedLines)}`);
      console.error(`  actual lines:   ${formatLines(result.actualLines)}`);
    }
    if (!countsMatch) {
      for (const line of repeated) {
        console.error(
          `  line ${line} reported ${result.actualCounts.get(line)} times, expected once`,
        );
      }
    }
    if (!exitMatches) {
      console.error(`  expected exit: ${job.expectExit}`);
      console.error(`  actual exit:   ${result.exitCode}`);
    }
    for (const messageError of result.messageErrors) {
      console.error(`  ${messageError}`);
    }
  }

  console.log(`\n${jobs.length - failed} passed, ${failed} failed`);
  if (failed > 0) {
    process.exitCode = 1;
  }
}

await main();
