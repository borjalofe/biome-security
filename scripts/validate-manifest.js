// Validates biome-manifest.json before the rule tests run.
//
// Two kinds of check:
//
//   1. The manifest against the JSON Schema the installed Biome ships
//      (`node_modules/@biomejs/biome/manifest_schema.json`), so a schema change in a Biome upgrade
//      fails the build instead of surfacing in a consumer's project.
//   2. The invariants the schema cannot express: every declared rule path is package-relative and
//      exists, and every preset entry names a declared rule.
//
// There is no dependency. The validator implements the JSON Schema draft 2020-12 keywords that the
// shipped schema uses and throws on any keyword it does not know, so a new keyword in a future
// schema is a loud failure, never a silently skipped check.
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const schemaPath = resolve(root, "node_modules/@biomejs/biome/manifest_schema.json");
const manifestPath = resolve(root, "biome-manifest.json");

const KNOWN_KEYWORDS = new Set([
  "$defs",
  "$ref",
  "$schema",
  "additionalProperties",
  "anyOf",
  "const",
  "description",
  "format",
  "items",
  "maximum",
  "minimum",
  "minItems",
  "minProperties",
  "properties",
  "required",
  "title",
  "type",
]);

function readJson(path) {
  let text;
  try {
    text = readFileSync(path, "utf8");
  } catch {
    throw new Error(`cannot read ${path}`);
  }
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(`${path} is not valid JSON: ${error.message}`);
  }
}

function resolveRef(ref, schema) {
  if (!ref.startsWith("#/")) {
    throw new Error(`unsupported $ref: ${ref}`);
  }
  let node = schema;
  for (const part of ref.slice(2).split("/")) {
    node = node?.[part.replaceAll("~1", "/").replaceAll("~0", "~")];
    if (node === undefined) {
      throw new Error(`unresolvable $ref: ${ref}`);
    }
  }
  return node;
}

function typeOf(value) {
  if (Array.isArray(value)) {
    return "array";
  }
  if (value === null) {
    return "null";
  }
  if (Number.isInteger(value)) {
    return "integer";
  }
  if (typeof value === "number") {
    return "number";
  }
  return typeof value;
}

function matchesType(value, expected) {
  return expected === "number"
    ? typeOf(value) === "number" || typeOf(value) === "integer"
    : typeOf(value) === expected;
}

function at(path, key) {
  return path ? `${path}.${key}` : key;
}

function validate(value, schema, path, errors, rootSchema) {
  for (const keyword of Object.keys(schema)) {
    if (!KNOWN_KEYWORDS.has(keyword)) {
      throw new Error(`unsupported JSON Schema keyword "${keyword}" at ${path || "manifest"}`);
    }
  }

  if (schema.$ref !== undefined) {
    validate(value, resolveRef(schema.$ref, rootSchema), path, errors, rootSchema);
  }

  if (schema.type !== undefined) {
    const expected = Array.isArray(schema.type) ? schema.type : [schema.type];
    if (!expected.some((candidate) => matchesType(value, candidate))) {
      errors.push(`${path}: expected ${expected.join(" or ")}, got ${typeOf(value)}`);
      return;
    }
  }

  if (schema.const !== undefined && value !== schema.const) {
    errors.push(`${path}: must be ${JSON.stringify(schema.const)}`);
  }
  if (typeof value === "number") {
    if (schema.minimum !== undefined && value < schema.minimum) {
      errors.push(`${path}: must be at least ${schema.minimum}`);
    }
    if (schema.maximum !== undefined && value > schema.maximum) {
      errors.push(`${path}: must be at most ${schema.maximum}`);
    }
  }

  if (schema.anyOf !== undefined) {
    const attempts = schema.anyOf.map((subschema) => {
      const branch = [];
      validate(value, subschema, path, branch, rootSchema);
      return branch;
    });
    if (!attempts.some((branch) => branch.length === 0)) {
      errors.push(`${path}: matches none of the allowed shapes (${attempts.flat().join("; ")})`);
    }
  }

  if (typeOf(value) === "object") {
    const entries = Object.entries(value);
    if (schema.minProperties !== undefined && entries.length < schema.minProperties) {
      errors.push(`${path}: must have at least ${schema.minProperties} properties`);
    }
    for (const key of schema.required ?? []) {
      if (!Object.hasOwn(value, key)) {
        errors.push(`${at(path, key)}: required`);
      }
    }
    for (const [key, entry] of entries) {
      const subschema = schema.properties?.[key];
      if (subschema !== undefined) {
        validate(entry, subschema, at(path, key), errors, rootSchema);
      } else if (schema.additionalProperties === false) {
        errors.push(`${at(path, key)}: unknown property`);
      } else if (schema.additionalProperties !== undefined) {
        validate(entry, schema.additionalProperties, at(path, key), errors, rootSchema);
      }
    }
  }

  if (Array.isArray(value)) {
    if (schema.minItems !== undefined && value.length < schema.minItems) {
      errors.push(`${path}: must have at least ${schema.minItems} item(s)`);
    }
    if (schema.items !== undefined) {
      value.forEach((entry, index) => {
        validate(entry, schema.items, `${path}[${index}]`, errors, rootSchema);
      });
    }
  }
}

// The invariants the schema cannot express: a rule path must stay inside the package and point at a
// file that exists, and a preset may only list declared rules.
function checkDeclarations(manifest, errors) {
  const declared = new Set();
  const plugins = manifest.plugins ?? {};

  for (const [index, entry] of (plugins.rules ?? []).entries()) {
    if (typeof entry === "string") {
      continue;
    }
    for (const [name, file] of Object.entries(entry)) {
      declared.add(name);
      const field = `plugins.rules[${index}].${name}`;
      if (typeof file !== "string") {
        continue;
      }
      if (!file.startsWith("./")) {
        errors.push(`${field}: "${file}" must be package-relative and start with "./"`);
        continue;
      }
      const resolved = resolve(root, file);
      if (!resolved.startsWith(root + sep)) {
        errors.push(`${field}: "${file}" escapes the package root`);
        continue;
      }
      if (!existsSync(resolved)) {
        errors.push(`${field}: "${file}" does not exist`);
      }
    }
  }

  for (const [preset, names] of Object.entries(plugins.presets ?? {})) {
    for (const name of names) {
      if (!declared.has(name)) {
        errors.push(`plugins.presets.${preset}: "${name}" is not declared in plugins.rules`);
      }
    }
  }

  // The schema accepts a manifest with nothing to offer, but the loader does not. Measured on
  // Biome 2.6.10: `{"version": 1}` passes the schema and is refused with "The Biome manifest must
  // contain at least one rule or configuration." See docs/adr/0001-distribution-and-severity.md.
  if (declared.size === 0 && (manifest.configs ?? []).length === 0) {
    errors.push("manifest: must declare at least one rule or configuration");
  }

  return declared;
}

function main() {
  if (!existsSync(schemaPath)) {
    console.error(`missing manifest schema: ${schemaPath}`);
    console.error("Run `npm install` first.");
    process.exitCode = 1;
    return;
  }

  const schema = readJson(schemaPath);
  const manifest = readJson(manifestPath);
  const errors = [];
  validate(manifest, schema, "", errors, schema);
  const declared = checkDeclarations(manifest, errors);

  if (errors.length > 0) {
    console.error("FAIL biome-manifest.json");
    for (const error of errors) {
      console.error(`  ${error}`);
    }
    process.exitCode = 1;
    return;
  }

  console.log("PASS biome-manifest.json");
  console.log(
    `  validates against ${schemaPath.slice(root.length + 1)} with ${declared.size} declared rule(s)`,
  );
}

main();
