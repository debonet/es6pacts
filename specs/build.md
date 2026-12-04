# Build and Validation

Statement ids: complete

## Observable Behaviour

* {#s-u4bqal <arch} The package MUST provide `npm test` to run its complete Jest test suite while excluding scratch checkouts under `tmp/`.
* {#s-tximo2 <m-xhth0p@7981260} The package MUST provide `npm run diagnostics`, which runs `concord diagnostics` from the package root.
* {#s-8p5x53 <m-xhth0p@7981260} The package MUST provide `npm run validate`, which runs `concord validate` from the package root.
* {#s-uehkty <m-xhth0p@7981260} The package MUST provide `npm run spec-coverage`, which runs `concord spec-coverage` from the package root.
* {#s-20ibgx <m-xhth0p@7981260} The committed pre-commit hook MUST run `concord validate` and refuse a commit when validation fails.
* {#s-hjlgaq <arch} Pushing a tag named `v<package version>` MUST trigger the package's GitHub Actions publish workflow.
* {#s-cd0gag <arch} Before publishing, the workflow MUST verify that the pushed version tag matches `package.json`'s version.
* {#s-v23phd <arch} Before publishing, the workflow MUST run `npm run validate`.
* {#s-be76ko <arch} Before publishing, the workflow MUST run `npm test`.
* {#s-cba5gt <arch} Before publishing, the workflow MUST run `npm run spec-coverage`.
* {#s-odx7z4 <arch} The workflow MUST publish the public package to npm.
* {#s-g677ou <arch} The workflow MUST authenticate npm publication using GitHub OIDC trusted publishing.
* {#s-jnh5uq <arch} The workflow MUST NOT use a long-lived npm publish token.
* {#s-tjxt06 <arch} The package MUST NOT define a separate compilation command.
* {#s-1l5dwj <arch} The package MUST NOT define a bundling command.
* {#s-i1x62j <arch} Node.js MUST consume the package's CommonJS entry point directly.
