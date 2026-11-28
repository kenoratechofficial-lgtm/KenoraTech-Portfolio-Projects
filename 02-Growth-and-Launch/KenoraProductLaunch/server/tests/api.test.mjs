import assert from 'node:assert/strict';
import { test } from 'node:test';
import app from '../dist/app.js';

test('record API health, validation, create and in-memory readback', async (t) => {
  const server=app.listen(0,'127.0.0.1');
  await new Promise(resolve=>server.once('listening',resolve));
  t.after(()=>server.close());
  const address=server.address();
  const base='http://127.0.0.1:'+address.port+'/api/v1';
  const health=await fetch(base+'/health');
  assert.equal(health.status,200);
  assert.equal((await health.json()).storage,'memory-demo');
  const path=base+'/productlaunch';
  const valid=await fetch(path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({title:'Automated demo record',description:'A sample item for route verification',status:'New'})});
  assert.equal(valid.status,201);
  const invalid=await fetch(path,{method:'POST',headers:{'content-type':'application/json'},body:'{}'});
  assert.equal(invalid.status,400);
  const list=await fetch(path);
  const result=await list.json();
  assert.ok(result.data.some(item=>item.title==='Automated demo record'));
});
