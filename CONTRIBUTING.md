# Contributing

## Formatting

[Prettier](https://prettier.io) is the only formatter. The single source of truth is [`.prettierrc`](./.prettierrc), which the CLI, the editor extension (see [`.vscode`](./.vscode)), CI and AI tools all read. Do not pass style flags on the command line or keep personal overrides.

```sh
pnpm format        # rewrite files in place
pnpm format:check  # verify only, exits non-zero on any difference
```

Ignored paths live in [`.prettierignore`](./.prettierignore). Generated code under `packages/portal-sdk/src/generated` is never formatted by hand, regenerate it instead.

### Quote style

- TypeScript and JavaScript use single quotes (`singleQuote: true`). JSON always uses double quotes, as the format requires.
- YAML uses double quotes. The `overrides` entry in `.prettierrc` sets `singleQuote: false` for `*.yaml` and `*.yml`.

`packages/portal-sdk/openapi.yaml` is the main reason for the YAML rule. It is exported from the API specification with double quotes, so keeping that style makes a re-sync show only real API changes in the diff. If a diff rewrites quotes across this file, the file was formatted with a different configuration, for example an editor that ignored `.prettierrc`. Re-run `pnpm format` and review the diff again.

### Regenerating the SDK

After editing `packages/portal-sdk/openapi.yaml`, regenerate the client with `pnpm exec nx run portal-sdk:openapi-ts`, then run `pnpm format:check` to confirm the spec file still matches the configured style.
