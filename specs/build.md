# Build and Validation

Statement ids: complete

## Observable Behaviour

* {#s-u4bqal <arch} The package MUST provide `npm test` to run its complete Jest test suite while excluding scratch checkouts under `tmp/`.
* {#s-tximo2 <m-xhth0p@7981260} The package MUST provide `npm run diagnostics`, which runs `concord diagnostics` from the package root.
* {#s-8p5x53 <m-xhth0p@7981260} The package MUST provide `npm run validate`, which runs `concord validate` from the package root.
* {#s-uehkty <m-xhth0p@7981260} The package MUST provide `npm run spec-coverage`, which runs `concord spec-coverage` from the package root.
* {#s-20ibgx <m-xhth0p@7981260} The committed pre-commit hook MUST run `concord validate` and refuse a commit when validation fails.
* {#s-ffyp5v <arch} The package MUST have no separate compilation or bundling step; its CommonJS entry point is consumed directly by Node.js.
