# 2. Publish with npm trusted publishing

- Status: accepted
- Date: 2026-12-15

## Context

The `v1.2.0` publish run failed at the step that checks the `NPM_TOKEN` secret, because the repository
has no such secret. npm trusted publishing lets a GitHub Actions workflow authenticate with a
short-lived OIDC token instead: the workflow needs the `id-token: write` permission and no stored
credential, and a public package built in a public repository from GitHub Actions gets a provenance
attestation automatically.

Trusted publishing requires npm CLI 11.5.1 or later on Node 22.14.0 or later. Measured with nvm in
this repository: Node 22.23.2 ships npm 10.9.8, Node 24.22.2 ships npm 11.19.1. ADR 0001 chose the
token on the grounds that npm 10.9.8 has no OIDC authentication; the premise was the toolchain, not
the registry.

## Decision

`.github/workflows/publish.yml` runs Node 24 and publishes with `npm publish --access public` and no
token. The `NPM_TOKEN` check step and both `NODE_AUTH_TOKEN` entries are gone; `permissions` keeps
`id-token: write` and `contents: read`. `--provenance` is dropped because trusted publishing on
GitHub Actions generates the attestation by default.

The workflow also accepts `workflow_dispatch` with a `tag` input, so a tag created before this change
can be published through it from `main`. The checkout takes that tag and the version check compares
`package.json` against it instead of `GITHUB_REF_NAME`; both triggers share the same steps after the
tag is resolved.

The trusted publisher is configured on npmjs.com, not in this repository: package `biome-security`,
GitHub Actions, organization or user `borjalofe`, repository `biome-security`, workflow filename
`publish.yml`. The configuration must allow the direct `npm publish` action, because a trusted
publisher created after Sep 03, 2026 allows only `npm stage publish` unless direct publish is
selected, and it must complete its first successful publish within two days of creation.

## Consequences

This supersedes Decision 4 of ADR 0001. No npm credential lives in the repository, and the registry
side of the trust is the npmjs.com configuration rather than a secret. A missing or mismatching
configuration fails later than the old check did: at `npm publish`, with an ENEEDAUTH error, after
`npm test` has already run.
