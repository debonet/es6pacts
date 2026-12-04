# es6pacts

## TL;DR

* Pact combines releasable promises with progress reporting.
* It composes `@debonet/es6pledges` and `@debonet/es6tasks`.
* Release and reporting guarantees are described in [the Pact specification](specs/pact.md).

## Purpose

Pacts let asynchronous work expose both a Promise result and progress updates while retaining a caller-controlled release path.

## Solution

`@debonet/es6pacts` exports a Promise-compatible `Pact` class. Its executor can report progress, and its returned policy controls whether a release request is accepted. The class also provides releasable chain and combinator behavior.

## Method

Pact composes the release behavior of `@debonet/es6pledges` with the reporting behavior of `@debonet/es6tasks`. Progress observers are independent; chain position determines which report stream they see. See [the Pact specification](specs/pact.md) for the public contract and [the build specification](specs/build.md) for validation commands.
