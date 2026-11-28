import assert from 'node:assert/strict';
import { test } from 'node:test';
import app from '../dist/app.js';

test('reservation API health, validation and in-memory request creation', async (t) => {
  const server=app.listen(0,'127.0.0.1');
  await new Promise(resolve=>server.once('listening',resolve));
  t.after(()=>server.close());
  const address=server.address();
  const base='http://127.0.0.1:'+address.port+'/api/v1';
  const health=await fetch(base+'/health');
  assert.equal(health.status,200);
  assert.equal((await health.json()).storage,'memory-demo');
  const invalid=await fetch(base+'/reservations',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:'A',email:'bad',date:'2020-01-01',guests:20})});
  assert.equal(invalid.status,400);
  const tomorrow=new Date(Date.now()+86400000).toISOString().slice(0,10);
  const valid=await fetch(base+'/reservations',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:'Demo Guest',email:'demo@example.com',date:tomorrow,guests:2})});
  assert.equal(valid.status,201);
  const result=await valid.json();
  assert.equal(result.data.storage,'memory-demo');
  assert.equal(result.data.status,'requested');
});
