const aPackage = require( "../package.json" );
const { readFileSync: fsReadFileSync } = require( "node:fs" );
const {
	chmodSync: fChmodSync,
	existsSync: fbExistsSync,
	mkdirSync: fMkdirSync,
	mkdtempSync: fMkdtempSync,
	rmSync: fRmSync,
	writeFileSync: fWriteFileSync
} = require( "node:fs" );
const { execFileSync: fExecFileSync } = require( "node:child_process" );
const { delimiter: sPathDelimiter, join: fPathJoin, resolve: fPathResolve }
	= require( "node:path" );

// @proves s-u4bqal@6b1a358
// @proves s-tximo2@32bb211
// @proves s-8p5x53@e4344b8
// @proves s-uehkty@d3263d5
// @proves s-20ibgx@8c02e33
// @proves s-tjxt06@fb542ea
// @proves s-1l5dwj@384687a
// @proves s-i1x62j@959e094
// @proves s-3tasf3@08c6449
/* {#t-29vqbx} */ test( "package declares its supported commands and hook", () => {
	expect( aPackage.scripts.test ).toBe( "jest" );
	expect( aPackage.jest.roots ).toEqual([ "<rootDir>/test" ]);
	expect( aPackage.scripts.diagnostics )
		.toBe( "concord diagnostics" );
	expect( aPackage.scripts.validate ).toBe( "concord validate" );
	expect( aPackage.scripts[ "spec-coverage" ] )
		.toBe( "concord spec-coverage" );
	expect( aPackage.scripts.build ).toBeUndefined();
	expect( aPackage.scripts.compile ).toBeUndefined();
	expect( aPackage.scripts.bundle ).toBeUndefined();
	expect( aPackage.main ).toBe( "src/es6pacts.js" );
	expect( aPackage.dependencies[ "@debonet/es6tasks" ]).toBe( "^4.0.0" );
	fMkdirSync( "./tmp", { recursive : true });
	const sTemp = fMkdtempSync( "./tmp/concord-hook-" );
	const sTempAbsolute = fPathResolve( sTemp );
	const sConcord = fPathJoin( sTempAbsolute, "concord" );
	const sCallLog = fPathJoin( sTempAbsolute, "called-with" );
	fWriteFileSync( sConcord, "#!/bin/sh\nprintf '%s\\n' \"$*\" > \"$CONCORD_HOOK_LOG\"\nexit 1\n" );
	fChmodSync( sConcord, 0o755 );
	let xFailure;
	let sCalledWith;
	try{
		fExecFileSync(
			"bash",
			[ fPathResolve( ".githooks/pre-commit" )],
			{
				cwd : sTemp,
				env : {
					...process.env,
				PATH : sTempAbsolute + sPathDelimiter + process.env.PATH,
					CONCORD_HOOK_LOG : sCallLog
				},
				stdio : "ignore"
			}
		);
	}
	catch( xError ){
		xFailure = xError;
		sCalledWith = fbExistsSync( sCallLog )
			? fsReadFileSync( sCallLog, "utf8" ).trim()
			: undefined;
	}
	finally{
		fRmSync( sTemp, { recursive : true, force : true });
	}
	expect( xFailure?.status ).toBe( 1 );
	expect( sCalledWith ).toBe( "validate" );
});

// @proves s-hjlgaq@b5c73b6
// @proves s-cd0gag@0c2f002
// @proves s-v23phd@a07e225
// @proves s-be76ko@ffbc40f
// @proves s-cba5gt@9a1733e
// @proves s-odx7z4@66b3680
// @proves s-g677ou@bd36cfb
// @proves s-jnh5uq@efefff5
/* {#t-z4wt63} */ test( "publish workflow uses GitHub OIDC without a long-lived npm token", () => {
	const sWorkflow = fsReadFileSync(
		fPathResolve( ".github/workflows/publish.yml" ), "utf8"
	);
	expect( sWorkflow ).toContain( 'tags:\n      - "v*"' );
	expect( sWorkflow ).toContain( "id-token: write" );
	expect( sWorkflow ).toContain( "node-version: 24" );
	expect( sWorkflow ).toContain( "npm ci" );
	expect( sWorkflow ).toContain( "npm run validate" );
	expect( sWorkflow ).toContain( "npm test" );
	expect( sWorkflow ).toContain( "npm run spec-coverage" );
	expect( sWorkflow ).toContain( "npm publish --access public" );
	expect( sWorkflow ).not.toContain( "NPM_TOKEN" );
	expect(() => fExecFileSync( "node", [
		fPathResolve( "scripts/verify-release-tag.js" )
	], {
		env : {
			...process.env,
			GITHUB_REF_TYPE : "tag",
			GITHUB_REF_NAME : `v${ aPackage.version }`
		}
	})).not.toThrow();
	expect(() => fExecFileSync( "node", [
		fPathResolve( "scripts/verify-release-tag.js" )
	], {
		env : {
			...process.env,
			GITHUB_REF_TYPE : "tag",
			GITHUB_REF_NAME : "v0.0.0"
		},
		stdio : "ignore"
	})).toThrow();
});
