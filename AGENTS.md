# Repository Guidelines

This project uses Concord.
Concord migrations applied through: 2026-12-03

This project uses IDD. Before other work, read the installed package's instructions at the path printed by `node -p "require.resolve('@debonet/idd/INSTRUCTIONS.md')"`. If IDD is not installed, run `npm install --save-dev @debonet/idd --cache ./tmp/npm-cache` first.

## Project Layout

`src/es6pacts.js` exports the Pact class by combining `@debonet/es6pledges`
with `@debonet/es6tasks`. Jest suites live in `test/`; the Pact behavior
tests and the compatibility suite are separate. `specs/` defines the Pact
contract and build commands. `intent/` and `guidance/` hold Concord inputs.

## Development Commands

- `npm test` runs the complete Jest suite.
- `npm run diagnostics` reports Concord links and coverage state.
- `npm run validate` runs the Concord commit gate.
- `npm run spec-coverage` reports specification coverage.

There is no separate build or bundling step; Node.js consumes the CommonJS
entry point directly. Run commands from this project root.

## Code and Test Conventions

Keep implementation in `src/` and Jest tests in `test/` with `*.test.js`
names. Match the existing JavaScript style and keep public API behavior
Promise-compatible. Test directives name their owning spec with `@spec` and
link assertions to statement IDs with `@proves`; implementation regions
link to statements and specific test units.

## Changes and Reviews

Keep changes focused on Pact composition, progress reporting, release
behavior, or its tests. Run the full `npm test` suite, then
`npm run spec-coverage`, `npm run validate`, and `npm run diagnostics`.
Describe the changed behavior and list the commands run in the pull request.
