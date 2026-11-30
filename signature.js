/* PC save format parameters; independent BigInt implementation. No registry access or key changes. */
(function(g){'use strict';
const little=bytes=>bytes.reduceRight((n,x)=>(n<<8n)+BigInt(x),0n);
const fromHex=s=>little(Uint8Array.from(s.match(/../g),x=>parseInt(x,16)));
const exponent=fromHex('e1d0bd6053d229d18b4f6f676e8a2045b8525106aa9d21aaa0e25c90aea299e9dc37ffbf7fce5e13bf1e4dedc24e4d8ca8706d0c1fd749b1f275e58955282928');
const modulus=fromHex('0d960b86e5ab504a7e6b40d4e44b2887b9c0dec694df8d9b960ea2a0a04ef307e81dc847bc281369cf82fe8329e798fc575e36aa8ae08f4799d00334bb0e62ef');
function pow(a,e,m){let r=1n;a%=m;while(e){if(e&1n)r=r*a%m;a=a*a%m;e>>=1n;}return r;}
function signature(b){if(b.length!==0x4602c||String.fromCharCode(...b.slice(0x7c,0x80))!=='Game')throw Error('Unsupported PC signing layout');let msg=new Uint8Array(64),h=g.CarbonEdit.md5(b.subarray(0x3c,0x4602c));for(let i=0;i<4;i++){msg.set(h,16*i);if(i<3)h=g.CarbonEdit.md5(h);}let x=pow(little(msg),exponent,modulus),s=new Uint8Array(16);for(let i=0;i<16;i++){s[i]=Number(x&255n);x>>=8n;}return s;}
function verify(b){try{return signature(b).every((x,i)=>x===b[0x2c+i]);}catch{return false;}}
g.CarbonSignature={signature,verify};})(globalThis);
