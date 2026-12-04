const Pact = require( "../src/es6pacts.js" );

const fpTick = () => new Promise(( fOk ) => setTimeout( fOk, 0 ));

const ftPact = ( fpRelease ) => {
	let fReportT;
	const pact = new Pact(( fResolve, fReject, fReport ) => {
		fReportT = fReport;
		return fpRelease;
	});
	return [ pact, fReportT ];
};

// @proves s-pfzr3e@87e1ca6
// @proves s-v33van@91ce240
// @proves s-2epdim@9883647
/* {#t-bhf20p} */ test( "executor receives fReport as the third parameter", () => {
	let fReportT;
	new Pact(( fResolve, fReject, fReport ) => {
		fReportT = fReport;
		return () => undefined;
	});
	expect( typeof fReportT ).toBe( "function" );
});

// @proves s-nnupo8@11229c3
// @proves s-84u567@3fcc1e4
// @proves s-b3ym4y@17f1c05
/* {#t-ovui9d} */ test( "observers get the same raw value in attachment order", async () => {
	const [ pact, fReportT ] = ftPact(() => undefined );
	const vtLog = [];
	const xRaw = { z : 1 };
	const xObserverError = new Error( "observer failed" );
	const fnOriginalSetTimeout = global.setTimeout;
	const vaScheduledTimers = [];
	pact.progress(( x ) => vtLog.push([ "a", x ]));
	pact.progress(() => { throw xObserverError; });
	pact.progress(( x ) => vtLog.push([ "b", x ]));
	try{
		global.setTimeout = ( fCallback, nDelay ) => {
			vaScheduledTimers.push([ fCallback, nDelay ]);
		};
		fReportT( xRaw );
		await Promise.resolve();
		expect( vtLog ).toEqual([[ "a", xRaw ], [ "b", xRaw ]]);
		expect( vtLog[ 0 ][ 1 ]).toBe( xRaw );
		expect( vtLog[ 1 ][ 1 ]).toBe( xRaw );
		expect( vaScheduledTimers ).toHaveLength( 1 );
		const [ fRethrow, nDelay ] = vaScheduledTimers[ 0 ];
		expect( nDelay ).toBe( 0 );
		expect( fRethrow ).toThrow( xObserverError );
	}
	finally{
		global.setTimeout = fnOriginalSetTimeout;
	}
});

// @proves s-84u567@3fcc1e4
// @proves s-mqrcha@712b604
// @proves s-d5jpzq@adbe62d
/* {#t-og4w4q} */ test( "release runs the cleanup, settles by dispatch, drops later reports",
	async () => {
		let bCleaned = false;
		const [ pact, fReportT ] = ftPact(() => { bCleaned = true; });
		const vxLog = [];
		pact.progress(( x ) => vxLog.push( x ));
		fReportT( "before" );
		const aSettlement = await pact.release( "early" );
		expect( bCleaned ).toBe( true );
		expect( aSettlement ).toEqual({ sStatus : "resolved", x : "early" });
		await expect( pact ).resolves.toBe( "early" );
		fReportT( "after" );
		await fpTick();
		expect( vxLog ).toEqual([ "before" ]);
	}
);

// @proves s-usvmro@c81dd1b
// @proves s-d5jpzq@adbe62d
/* {#t-gtnu79} */ test( "a refused release leaves the pact pending with reports flowing",
	async () => {
		const [ pact, fReportT ] = ftPact(
			() => Promise.reject( new Error( "busy" ))
		);
		const vxLog = [];
		pact.progress(( x ) => vxLog.push( x ));
		await expect( pact.release( "stop" )).rejects.toThrow( "busy" );
		fReportT( "still working" );
		const xState = await Promise.race([
			pact,
			fpTick().then(() => "pending" )
		]);
		expect( xState ).toBe( "pending" );
		expect( vxLog ).toEqual([ "still working" ]);
	}
);

// @proves s-su5u2o@88a8f54
// @proves s-kno9w7@f7cccc8
/* {#t-vqu45h} */ test( "resolve verb flows an early value down a reporting chain", async () => {
	const [ pact, fReportT ] = ftPact(() => undefined );
	const vxLog = [];
	const pactDone = pact
		.progress(( x ) => vxLog.push( x ))
		.then(( s ) => s + "!" );
	fReportT( "working" );
	await pact.resolve( "early" );
	await expect( pactDone ).resolves.toBe( "early!" );
	expect( vxLog ).toEqual([ "working" ]);
});

// @proves s-su5u2o@88a8f54
// @proves s-kno9w7@f7cccc8
/* {#t-t22udi} */ test( "reject verb rejects down a reporting chain", async () => {
	const [ pact ] = ftPact(() => undefined );
	const vxLog = [];
	const pactCaught = pact
		.progress(( x ) => vxLog.push( x ))
		.catch(( xErr ) => "caught:" + xErr.message );
	await pact.reject( new Error( "abort" ));
	await expect( pactCaught ).resolves.toBe( "caught:abort" );
});

// @proves s-0qh97y@e891fac
// @proves s-z24yat@9ad98a3
/* {#t-rkq2ll} */ test( "windowing: pre-then observer sees its stage; post-then sees the chain",
	async () => {
		const [ pactA, fReportA ] = ftPact(() => undefined );
		const vxStageA = [];
		const vxWhole = [];
		const pactDone = pactA
			.progress(( x ) => vxStageA.push( x ))
			.then(( s ) => new Pact(( fResolve, fReject, fReport ) => {
				fReport( "b1" );
				fResolve( s + ":b" );
				return () => undefined;
			}))
			.progress(( x ) => vxWhole.push( x ));
		fReportA( "a1" );
		fReportA( "a2" );
		await pactA.resolve( "a" );
		await expect( pactDone ).resolves.toBe( "a:b" );
		await fpTick();
		expect( vxStageA ).toEqual([ "a1", "a2" ]);
		expect( vxWhole ).toEqual([ "a1", "a2", "b1" ]);
	}
);

// @proves s-c736tb@b3490b3
/* {#t-n0vyb2} */ test( "releaseOn releases through an AbortController", async () => {
	let bCleaned = false;
	const controller = new AbortController();
	const [ pact ] = ftPact(() => { bCleaned = true; });
	pact.releaseOn( controller.signal );
	controller.abort( "gone" );
	await expect( pact ).resolves.toBe( "gone" );
	expect( bCleaned ).toBe( true );
});

// @proves s-c736tb@b3490b3
/* {#t-esyi07} */ test( "releaseOn with a bare abort rejects by dispatch", async () => {
	const controller = new AbortController();
	const [ pact ] = ftPact(() => undefined );
	expect( pact.releaseOn( controller.signal )).toBe( pact );
	controller.abort();
	await expect( pact ).rejects.toThrow( /aborted/i );
});

// @proves s-231g05@1b9cecc
// @proves s-bkx1j7@fc9bd01
// @proves s-ycx946@9a63457
// @proves s-0r4t26@0cb2228
// @proves s-93f2gv@554efe9
/* {#t-g2nlya} */ test( "Pact.all reports members and releases as a group", async () => {
	const [ pact0, fReport0 ] = ftPact(() => undefined );
	const [ pact1, fReport1 ] = ftPact(() => undefined );
	const vaLog = [];
	const pactAll = Pact.all([ pact0, pact1 ]);
	pactAll.progress(( a ) => vaLog.push( a ));
	fReport0( "zero" );
	fReport1( "one" );
	await fpTick();
	expect( vaLog ).toEqual([
		{ task : 0, report : "zero" },
		{ task : 1, report : "one" }
	]);
	const aSettlement = await pactAll.release(
		new Pact.PactResolve( "stopped" )
	);
	expect( aSettlement ).toEqual({ sStatus : "resolved", x : [ "stopped", "stopped" ] });
	await expect( pactAll ).resolves.toEqual([ "stopped", "stopped" ]);
	await expect( pact0 ).resolves.toBe( "stopped" );
	await expect( pact1 ).resolves.toBe( "stopped" );
	fReport0( "late" );
	await fpTick();
	expect( vaLog ).toHaveLength( 2 );
});

// @proves s-231g05@1b9cecc
// @proves s-jb5z7c@d00a9c9
/* {#t-ei8npz} */ test( "Pact.race releases pending owned members after its winner settles", async () => {
	let fResolveWinner;
	let bLoserCleaned = false;
	const pactWinner = new Pact(( fResolve ) => { fResolveWinner = fResolve; });
	const pactLoser = new Pact(() => () => { bLoserCleaned = true; });
	const pactRace = Pact.race([ pactWinner, pactLoser ]);
	fResolveWinner( "won" );
	await expect( pactRace ).resolves.toBe( "won" );
	await expect( pactLoser ).resolves.toBe( "race settled" );
	expect( bLoserCleaned ).toBe( true );
});

// @proves s-ycx946@9a63457
/* {#t-coaged} */ test( "Pact.borrowed opts a shared member out of aggregate release", async () => {
	let fResolveMember;
	let bCleaned = false;
	const pactMember = new Pact(( fResolve ) => {
		fResolveMember = fResolve;
		return () => { bCleaned = true; };
	});
	const pactAll = Pact.all([ Pact.borrowed( pactMember ) ]);
	await pactAll.release( "stop aggregate" );
	expect( bCleaned ).toBe( false );
	let bStillPending = true;
	pactMember.then(() => { bStillPending = false; });
	await fpTick();
	expect( bStillPending ).toBe( true );
	fResolveMember( "natural completion" );
	await expect( pactMember ).resolves.toBe( "natural completion" );
});

for( const sCombine of [ "all", "any", "race", "allSettled" ]){
	for( const sOwnership of [ "no-borrowed", "borrowed", "mixed-borrowed" ]){
		for( const sSettlement of [ "resolved", "rejected", "released-resolved", "released-rejected" ]){
		// @proves s-c736tb@b3490b3
		// @proves s-231g05@1b9cecc
		// @proves s-ycx946@9a63457
		/* {#t-mlm0iy} */ test( `${sCombine}: ${sOwnership} members ${sSettlement}`, async () => {
			const vsRelease = [];
			const vWork = [ 0, 1 ].map(( n ) => {
				const aWork = {};
				aWork.pact = new Pact(( fResolve, fReject, fReport ) => {
					aWork.fResolve = fResolve;
					aWork.fReject = fReject;
					return ( xReason ) => { vsRelease.push([ n, xReason ]); };
				});
				return aWork;
			});
			const vpact = vWork.map(( aWork, n ) => {
				const bBorrowed = sOwnership === "borrowed"
					|| ( sOwnership === "mixed-borrowed" && n === 0 );
				return bBorrowed ? Pact.borrowed( aWork.pact ) : aWork.pact;
			});
			const pactCombined = Pact[ sCombine ]( vpact );
			const err = new Error( "member rejected" );
			const xValue = "member resolved";
			const fSettle = ( aWork ) => {
				if( sSettlement === "resolved" ){
					aWork.fResolve( xValue );
				}
				else if( sSettlement === "rejected" ){
					aWork.fReject( err );
				}
				else if( sSettlement === "released-resolved" ){
					return aWork.pact.resolve( xValue );
				}
				else{
					return aWork.pact.reject( err );
				}
			};
			const bResolved = sSettlement.endsWith( "resolved" );
			const pExpected = ( async () => {
				if( sCombine === "all" ){
					if( bResolved ){
						await expect( pactCombined ).resolves.toEqual([ xValue, xValue ]);
					}
					else{
						await expect( pactCombined ).rejects.toBe( err );
					}
				}
				else if( sCombine === "any" ){
					if( bResolved ){
						await expect( pactCombined ).resolves.toBe( xValue );
					}
					else{
						await expect( pactCombined ).rejects.toBeInstanceOf( AggregateError );
					}
				}
				else if( sCombine === "allSettled" ){
					await expect( pactCombined ).resolves.toEqual([
						bResolved
							? { status : "fulfilled", value : xValue }
							: { status : "rejected", reason : err },
						bResolved
							? { status : "fulfilled", value : xValue }
							: { status : "rejected", reason : err }
					]);
				}
				else if( bResolved ){
					await expect( pactCombined ).resolves.toBe( xValue );
				}
				else{
					await expect( pactCombined ).rejects.toBe( err );
				}
			})();
			if( sCombine === "race" ){
				await fSettle( vWork[ 0 ]);
			}
			else{
				await Promise.all( vWork.map( fSettle ));
			}
			await pExpected;
			if( sCombine === "race" && sOwnership !== "borrowed" ){
				await vWork[ 1 ].pact;
			}
			const bLoserOwned = sCombine === "race" && sOwnership !== "borrowed";
			const nExpectedReleaseCalls = sCombine === "race"
				? Number( sSettlement.startsWith( "released-" )) + Number( bLoserOwned )
				: ( sSettlement.startsWith( "released-" ) ? 2 : 0 );
			expect( vsRelease ).toHaveLength( nExpectedReleaseCalls );
		});
		}
	}
}

for( const sCombine of [ "all", "any", "race", "allSettled" ]){
	for( const sOwnership of [ "no-borrowed", "borrowed", "mixed-borrowed" ]){
		// @proves s-ycx946@9a63457
		// @proves s-d5jpzq@adbe62d
		/* {#t-fylzww} */ test( `${sCombine}: ${sOwnership} member refusal`, async () => {
			const vnRelease = [];
			const errBusy = new Error( "busy" );
			const vWork = [ 0, 1 ].map(( n ) => {
				const aWork = {};
				aWork.pact = new Pact(() => () => {
					vnRelease.push( n );
					if( n === ( sOwnership === "mixed-borrowed" ? 1 : 0 )){
						throw errBusy;
					}
				});
				return aWork;
			});
			const vpact = vWork.map(( aWork, n ) => {
				const bBorrowed = sOwnership === "borrowed"
					|| ( sOwnership === "mixed-borrowed" && n === 0 );
				return bBorrowed ? Pact.borrowed( aWork.pact ) : aWork.pact;
			});
			const pactCombined = Pact[ sCombine ]( vpact );
			if( sOwnership === "borrowed" ){
				expect( await pactCombined.release( "stop" )).toEqual({
					sStatus : "resolved", x : "stop"
				});
			}
			else if( sOwnership === "no-borrowed"
				&& [ "any", "race" ].includes( sCombine )
			){
				expect( await pactCombined.release( "stop" )).toEqual({
					sStatus : "resolved", x : "stop"
				});
			}
			else{
				await expect( pactCombined.release( "stop" )).rejects.toBe( errBusy );
			}
			const nExpected = sOwnership === "borrowed" ? 0
				: sCombine === "race" && sOwnership === "no-borrowed" ? 3
					: sOwnership === "mixed-borrowed" ? 1 : 2;
			expect( vnRelease ).toHaveLength( nExpected );
		});
	}
}

for( const sCombine of [ "all", "any", "race", "allSettled" ]){
	for( const sOwnership of [ "no-borrowed", "borrowed", "mixed-borrowed" ]){
		for( const sRelease of [ "released-resolved", "released-rejected" ]){
			// @proves s-ycx946@9a63457
			// @proves s-9rd8j7@0999376
			/* {#t-3bkiqo} */ test( `${sCombine}: aggregate ${sOwnership} ${sRelease}`, async () => {
				const vsRelease = [];
				const vWork = [ 0, 1 ].map(( n ) => {
					const aWork = {};
					aWork.pact = new Pact(() => ( xReason ) => {
						vsRelease.push([ n, xReason ]);
					});
					return aWork;
				});
				const vpact = vWork.map(( aWork, n ) => {
					const bBorrowed = sOwnership === "borrowed"
						|| ( sOwnership === "mixed-borrowed" && n === 0 );
					return bBorrowed ? Pact.borrowed( aWork.pact ) : aWork.pact;
				});
				const pactCombined = Pact[ sCombine ]( vpact );
				const err = new Error( "aggregate release" );
				const xValue = "aggregate release";
				const xReason = sRelease === "released-resolved"
					? new Pact.PactResolve( xValue )
					: new Pact.PactReject( err );
				const bAllOwned = sOwnership === "no-borrowed";
				const aRelease = await pactCombined.release( xReason );
				let sExpectedStatus = "resolved";
				let xExpected;
				if( sRelease === "released-resolved" ){
					xExpected = bAllOwned && sCombine === "all"
						? [ xValue, xValue ]
						: bAllOwned && sCombine === "allSettled"
							? [
								{ status : "fulfilled", value : xValue },
								{ status : "fulfilled", value : xValue }
							]
							: xValue;
				}
				else if( sCombine === "allSettled" && bAllOwned ){
					xExpected = [
						{ status : "rejected", reason : err },
						{ status : "rejected", reason : err }
					];
				}
				else if( sCombine === "any" && bAllOwned ){
					sExpectedStatus = "rejected";
					xExpected = undefined;
				}
				else{
					sExpectedStatus = "rejected";
					xExpected = err;
				}
				expect( aRelease.sStatus ).toBe( sExpectedStatus );
				if( sExpectedStatus === "rejected" && sCombine === "any" && bAllOwned ){
					expect( aRelease.x ).toBeInstanceOf( AggregateError );
				}
				else{
					expect( aRelease.x ).toEqual( xExpected );
				}
				if( sExpectedStatus === "rejected" ){
					await expect( pactCombined ).rejects.toBe( aRelease.x );
				}
				else{
					await expect( pactCombined ).resolves.toEqual( xExpected );
				}
			const nOwned = sOwnership === "no-borrowed" ? 2
				: sOwnership === "mixed-borrowed" ? 1 : 0;
			expect( vsRelease ).toHaveLength( nOwned );
			for( let n = 0; n < vWork.length; n++ ){
				const bOwned = sOwnership === "no-borrowed"
					|| ( sOwnership === "mixed-borrowed" && n === 1 );
				if( bOwned ){
					if( sRelease === "released-resolved" ){
						await expect( vWork[ n ].pact ).resolves.toBe( xValue );
					}
					else{
						await expect( vWork[ n ].pact ).rejects.toBe( err );
					}
				}
				else{
					const xState = await Promise.race([
						vWork[ n ].pact.then(() => "settled", () => "settled"),
						fpTick().then(() => "pending")
					]);
					expect( xState ).toBe( "pending" );
				}
			}
		});
		}
	}
}
