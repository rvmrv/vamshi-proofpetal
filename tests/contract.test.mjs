import test from 'node:test';
import assert from 'node:assert/strict';
import {actors as a,start,hash} from '../web/engine.mjs';
const x=hash('first'),y=hash('next'),zero='0x'+'0'.repeat(64);
const deny=async (vm,error,...args)=>{
 const n=vm.history.length;
 await assert.rejects(vm.send(...args),{message:error});
 assert.equal(vm.history.length,n);
};
test('CertCheck permits only issuer and prevents reissue after revocation',async()=>{
 const v=await start('cert-check');
 await deny(v,'IssuerOnly',2,'issue',x);
 await deny(v,'BadCertificate',0,'issue',zero);
 await v.send(0,'issue',x);
 assert.equal(await v.read('status',y),0n);
 await deny(v,'IssuerOnly',2,'revoke',x);
 await v.send(0,'revoke',x);
 await deny(v,'BadCertificate',0,'issue',x);
 assert.equal(await v.read('status',x),2n);
});
