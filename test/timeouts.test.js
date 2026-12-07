"use strict";

const Pact = require( "../src/es6pacts.js" );
const Pledge = require( "@debonet/es6pledges" );

// @proves s-1runhn@d02b171
/* {#t-3mu9e7} */ test( "Pact defines its own reporting timeout method", () => {
	expect( Pact.prototype.timeout ).not.toBe( Pledge.prototype.timeout );
	expect( Pact.prototype.timeout.length ).toBe( 2 );
	const pactTimeout = new Pact(() => {}).timeout( 5, () => "alternate" );
	expect( pactTimeout ).toBeInstanceOf( Pact );
});

// @proves s-7sgcxs@f52bf1d
/* {#t-pdead1} */ test( "Pact deadline retains Pact reporting and requests parent release", async () => {
	expect( Pact.prototype.deadline ).not.toBe( Pledge.prototype.deadline );
	const pact = new Pact(() => () => {});
	const pParentOutcome = pact.catch(( xError ) => xError.name );
	const vaProgress = [];
	const pactDeadline = pact.deadline( 8, () => "alternate", 20, ( x ) => x );
	pactDeadline.progress(( x ) => vaProgress.push( x ));

	await expect( pactDeadline ).resolves.toBe( "alternate" );
	await expect( pParentOutcome ).resolves.toBe( "TimeoutError" );
	await Promise.resolve();
	expect( vaProgress.length ).toBeGreaterThan( 0 );
	expect( vaProgress.every(( x ) => typeof x === "number" )).toBe( true );
	await expect(
		new Pact(() => () => {}).deadline( 5, () => "default options" )
	).resolves.toBe( "default options" );
});

// @proves s-g076pa@ceeec75
// @proves s-okyq55@35612f7
// @proves s-8a4afd@e0923de
/* {#t-l1kwtp} */ test( "Pact timeout reports formatted progress and a final report before fallback", async () => {
	const vaEvent = [];
	let fReportSource;
	const pact = new Pact(( fResolve, fReject, fReport ) => {
		fReportSource = fReport;
	});
	const pactTimeout = pact.timeout( 35, () => {
		vaEvent.push( "alternate" );
		return "done";
	}, 10, ( nElapsed ) => Math.round( nElapsed ));
	pactTimeout.progress(( x ) => vaEvent.push( x ));
	fReportSource( "source" );

	await expect( pactTimeout ).resolves.toBe( "done" );
	await Promise.resolve();
	expect( vaEvent ).toContain( "source" );
	expect( vaEvent.at( -1 )).toBe( "alternate" );
	const nAlternate = vaEvent.lastIndexOf( "alternate" );
	const vaElapsed = vaEvent.slice( vaEvent.indexOf( "source" ) + 1, nAlternate );
	expect( vaElapsed.length ).toBeGreaterThan( 0 );
	expect( vaElapsed.every(( x ) => typeof x === "number" )).toBe( true );
	expect( new Set( vaElapsed ).size ).toBe( vaElapsed.length );

	let bReportedByDefault = false;
	new Pact(() => {}).timeout( 8, () => "done" )
		.progress(() => { bReportedByDefault = true; });
	await new Promise(( fResolve ) => setTimeout( fResolve, 15 ));
	expect( bReportedByDefault ).toBe( false );
});

// @proves s-asykmo@09531d3
/* {#t-eagw2j} */ test( "a throwing Pact timeout formatter rejects without starting fallback", async () => {
	const errFormat = new Error( "bad progress formatter" );
	let bAlternate = false;
	const pactTimeout = new Pact(() => {}).timeout( 25, () => {
		bAlternate = true;
		return "unused";
	}, 40, () => { throw errFormat; });

	await expect( pactTimeout ).rejects.toBe( errFormat );
	expect( bAlternate ).toBe( false );
});

// @proves s-ruo87a@c0f8523
/* {#t-y3kb70} */ test( "Pact timeout progress includes ancestors and its own alternate only", async () => {
	const vaReport = [];
	let fReportSource;
	let nAlt2b = 0;
	const pact0 = new Pact(( fResolve, fReject, fReport ) => {
		fReportSource = fReport;
	});
	const pact1 = pact0.timeout( 5, () => new Pact(( fResolve, fReject, fReport ) => {
		fReport( "alt1" );
	}));
	const pact2a = pact1.timeout( 50, () => new Pact(( fResolve, fReject, fReport ) => {
		fReport( "alt2a" );
		fResolve( "done" );
	}));
	const pact2b = pact1.timeout( 80, () => new Pact(( fResolve, fReject, fReport ) => {
		nAlt2b++;
		fReport( "alt2b" );
		fResolve( "other" );
	}));
	pact2a.progress(( x ) => vaReport.push( x ));

	fReportSource( "source" );
	await expect( pact2a ).resolves.toBe( "done" );
	await expect( pact2b ).resolves.toBe( "other" );
	await Promise.resolve();
	expect( vaReport ).toContain( "source" );
	expect( vaReport ).toContain( "alt1" );
	expect( vaReport ).toContain( "alt2a" );
	expect( vaReport ).not.toContain( "alt2b" );
	expect( nAlt2b ).toBe( 1 );
});

// @proves s-8a4afd@e0923de
/* {#t-iwdbnz} */ test( "release from the final progress observer stops Pact fallback", async () => {
	let bAlternate = false;
	const pactTimeout = new Pact(() => {}).timeout( 8, () => {
		bAlternate = true;
		return "unused";
	}, 20 );
	const pRelease = new Promise(( fResolve ) => {
		pactTimeout.progress(() => {
			pactTimeout.release( "stop before alternate" ).then( fResolve );
		});
	});
	await expect( pRelease ).resolves.toEqual({
		sStatus : "resolved",
		x : "stop before alternate"
	});
	await expect( pactTimeout ).resolves.toBe( "stop before alternate" );
	await Promise.resolve();
	expect( bAlternate ).toBe( false );
});
