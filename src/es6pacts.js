const fclassReleasable = require( "@debonet/es6pledges/fclassReleasable" );
const Task = require( "@debonet/es6tasks" );

// @implements s-0r4t26@0cb2228
// @implements s-93f2gv@554efe9
// @implements s-pfzr3e@87e1ca6
// @implements s-v33van@91ce240
// @implements s-mqrcha@712b604
// @implements s-2epdim@9883647
// @implements s-9rd8j7@0999376
// @implements s-231g05@1b9cecc
// @implements s-z24yat@9ad98a3
// @implements s-su5u2o@88a8f54
// @implements s-c736tb@b3490b3
// @implements s-nnupo8@11229c3
// @implements s-84u567@3fcc1e4
// @implements s-usvmro@c81dd1b
// @implements s-0qh97y@e891fac
// @implements s-kno9w7@f7cccc8
// @implements s-bkx1j7@fc9bd01
// @implements s-ycx946@9a63457
// @implements s-jb5z7c@d00a9c9
// @implements s-d5jpzq@adbe62d
// @implements s-b3ym4y@17f1c05
// @tested-by #t-bhf20p
// @tested-by #t-og4w4q
// @tested-by #t-3bkiqo
// @tested-by #t-g2nlya
// @tested-by #t-mlm0iy
// @tested-by #t-tzyedv
// @tested-by #t-vqu45h
// @tested-by #t-t22udi
// @tested-by #t-n0vyb2
// @tested-by #t-esyi07
// @tested-by #t-gtnu79
// @tested-by #t-coaged
// @tested-by #t-fylzww
// @tested-by #t-ei8npz
// @tested-by #t-rkq2ll
// @tested-by #t-ovui9d
const Pact = fclassReleasable( Task );

// @implements s-1runhn@d02b171
// @implements s-g076pa@ceeec75
// @implements s-okyq55@35612f7
// @implements s-8a4afd@e0923de
// @implements s-asykmo@09531d3
// @implements s-ruo87a@c0f8523
// @tested-by #t-3mu9e7
// @tested-by #t-l1kwtp
// @tested-by #t-eagw2j
// @tested-by #t-y3kb70
// @tested-by #t-iwdbnz
Pact.prototype.timeout = function timeout(
	dtm,
	fAlt,
	dtmProgress = 0,
	fFormatProgress = ( x ) => x
){
	return this[ fclassReleasable.timeoutSymbol ](
		dtm,
		fAlt,
		dtmProgress,
		fFormatProgress
	);
};

// @implements s-7sgcxs@f52bf1d
// @tested-by #t-pdead1
Pact.prototype.deadline = function deadline(
	dtm,
	fAlt,
	dtmProgress = 0,
	fFormatProgress = ( x ) => x
){
	return this[ fclassReleasable.timeoutSymbol ](
		dtm,
		fAlt,
		dtmProgress,
		fFormatProgress,
		true
	);
};

module.exports = Pact;

