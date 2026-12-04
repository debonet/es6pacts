"use strict";

// @implements s-cd0gag@0c2f002
// @tested-by #t-z4wt63
const { version: sVersion } = require( "../package.json" );

if( process.env.GITHUB_REF_TYPE !== "tag"
	|| process.env.GITHUB_REF_NAME !== `v${ sVersion }` ){
	process.stderr.write( "Release tag must match the package version.\n" );
	process.exitCode = 1;
}
