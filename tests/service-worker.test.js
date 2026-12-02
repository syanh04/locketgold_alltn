import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

test('service worker ưu tiên mạng và dùng cache khi mất mạng',async()=>{
  const handlers={}, network={ok:true}, offline={cached:true};let fail=false;
  const sandbox={self:{location:{origin:'https://example.test'},addEventListener:(name,fn)=>handlers[name]=fn},caches:{match:async()=>offline},fetch:async()=>{if(fail)throw Error('offline');return network},URL,Response};
  vm.runInNewContext(await readFile(new URL('../sw.js',import.meta.url),'utf8'),sandbox);
  const request={method:'GET',url:'https://example.test/style.css'};
  async function run(){let result;handlers.fetch({request,respondWith:p=>result=p});return await result}
  assert.equal(await run(),network);fail=true;assert.equal(await run(),offline);
});

