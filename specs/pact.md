# Pact

Statement ids: complete

## Purpose

* {#s-0r4t26 <arch} Pact combines releasable work with progress reporting in one Promise-compatible API.

## API

* {#s-pfzr3e <arch} `Pact` MUST accept one executor argument with the signature `( fResolve, fReject, fReport ) => xPolicy`.
* {#s-v33van <arch} The releasable mixin MUST pass through additional executor parameters supplied by the wrapped Task class.
* {#s-mqrcha <arch} The executor's return value MUST be interpreted as the release policy defined by `@debonet/es6pledges`.
* {#s-2epdim <arch} The executor MUST receive the report function as its third parameter, and reports MUST follow the observer behavior defined by `@debonet/es6tasks`.
* {#s-9rd8j7 <arch} `Pact.PactResolve` and `Pact.PactReject` MUST expose the release-direction wrappers supplied by `@debonet/es6pledges`.
* {#s-231g05 <arch} `Pact` MUST expose the `all`, `any`, `race`, `allSettled`, and `borrowed` combinators supplied by the releasable Promise API.
* {#s-z24yat <arch} `pact.progress( fObserver )` MUST register an observer and return the same Pact instance.
* {#m-5eeu3y} USER: "So the defaults are: .timeout( dtm, fAlt, dtmProgress = 0 /* means none */, dtmProgress=>dtmProgress /* just report the number */ )" Context: Pact's timeout accepts an alternate action and optional elapsed-time progress reporting.
* {#s-1runhn <m-5eeu3y@ec33c00} `Pact.timeout( dtm, fAlt, dtmProgress, fFormatProgress )` MUST be a distinct method from `Pledge.timeout`, return a Pact, and accept optional progress interval and formatter parameters.
* {#m-fsd0td} USER: "Instead of a parameter on .timeout, we add a new function called .deadline, which is identical to .timeout, except that it releases the parent pledge with a TimeoutError" Context: Pact deadline has the same alternate and progress options as Pact timeout, plus a consent-based request to release the active parent.
* {#s-7sgcxs <m-fsd0td@c3d5a07} `Pact.deadline( dtm, fAlt, dtmProgress, fFormatProgress )` MUST be distinct from `Pledge.deadline`, return a Pact, and accept the same progress interval and formatter options as `Pact.timeout`.
* {#m-yp2jwo} USER: "But .timeout can use setInterval() for the progress reporting, and there should be a final progress report just before firing." Context: Pact timeout progress is reported at intervals and at the deadline before its alternate starts.
* {#s-g076pa <m-yp2jwo@c223a87} `Pact.timeout()` MUST default `dtmProgress` to `0` and `fFormatProgress` to the identity function; zero MUST disable timeout progress reports.
* {#s-okyq55 <m-yp2jwo@c223a87} When `dtmProgress` is positive, `Pact.timeout()` MUST report formatted elapsed milliseconds at each interval while its active action remains pending.
* {#s-8a4afd <m-yp2jwo@c223a87} When Pact timeout progress is enabled, it MUST report final elapsed milliseconds immediately before invoking its alternate and MUST NOT duplicate a periodic report for the same elapsed time.
* {#s-asykmo <arch} If the Pact timeout formatter throws, the timeout-derived Pact MUST reject with that error, clear its timers, and MUST NOT invoke its alternate.
* {#s-su5u2o <arch} `then( fOk, fErr )` MUST use standard two-argument Promise semantics, and its returned derived instance MUST remain a Pact.

## Observable Behaviour

* {#s-c736tb <arch} A Pact MUST support the releasable Promise methods and settlement behavior specified by `@debonet/es6pledges`.
* {#s-nnupo8 <arch} Each progress observer MUST receive the same raw report value, in registration order; observer return values MUST be ignored.
* {#s-84u567 <arch} Progress reports MUST be delivered asynchronously, MUST NOT be replayed to observers that register later, and MUST stop after the Pact settles.
* {#s-usvmro <arch} A refused release MUST leave the Pact pending so that progress reports continue to reach its observers.
* {#s-0qh97y <arch} A derived Pact MUST forward its parent's report stream and the report stream of a Pact returned by its handler; observer attachment position MUST select the visible stream window.
* {#s-ruo87a <arch} A timeout-derived Pact's progress stream MUST include its ancestor progress and progress from its own alternate, and MUST exclude progress from sibling alternates.
* {#s-kno9w7 <arch} `catch` and `finally` MUST retain the releasable chain and reporting behavior of the derived Pact API.
* {#s-bkx1j7 <arch} Pact combinators MUST forward member reports as `{ task: n, report: x }` and MUST stop reporting after the aggregate settles.
* {#s-ycx946 <arch} Releasing an aggregate MUST request release from its pending owned releasable members; `Pact.borrowed( pact )` MUST keep that member under caller ownership, and native Promises MUST NOT be cancelled.
* {#s-jb5z7c <arch} When a race member settles, the race MUST request release from its other pending owned members without changing the winner or producing an unhandled rejection if cleanup is refused.

## Dependencies

* {#s-93f2gv <arch} Pact MUST compose `@debonet/es6pledges` with `@debonet/es6tasks` while preserving both libraries' public behavior.
* {#s-3tasf3 <m-1jjrl1@4a3e8c4}4a3e8c4}4a3e8c4} The package MUST depend on `@debonet/es6tasks` using the version range `^4.0.0`.

## Error Handling

* {#s-d5jpzq <arch} Release refusal, Promise rejection, and observer error behavior MUST match the corresponding `@debonet/es6pledges` and `@debonet/es6tasks` contracts.
* {#s-b3ym4y <arch} A throwing Pact progress observer MUST NOT prevent later Pact progress observers from receiving the same report, and its exception MUST be rethrown asynchronously on a later macrotask, as specified by `@debonet/es6tasks`.
