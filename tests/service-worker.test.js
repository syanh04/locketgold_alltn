import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

test('service worker ưu tiên mạng và dùng cache khi mất mạng',async()=>{
  const handlers={}, network={ok:true}, offline={cached:true};let fail=false,options;
  const sandbox={self:{location:{origin:'https://example.test'},addEventListener:(name,fn)=>handlers[name]=fn},caches:{match:async()=>offline},fetch:async(request,opts)=>{options=opts;if(fail)throw Error('offline');return network},URL,Response};
  vm.runInNewContext(await readFile(new URL('../sw.js',import.meta.url),'utf8'),sandbox);
  const request={method:'GET',url:'https://example.test/style.css'};
  async function run(){let result;handlers.fetch({request,respondWith:p=>result=p});return await result}
  assert.equal(await run(),network);assert.equal(options.cache,'no-store');fail=true;assert.equal(await run(),offline);
});
test('cache cài đặt chứa import có phiên bản và yêu cầu tải lại',async()=>{const handlers={};let cached;const sandbox={self:{addEventListener:(name,fn)=>handlers[name]=fn,skipWaiting:()=>{}},Request:class{constructor(url,options){this.url=url;this.cache=options.cache}},caches:{open:async()=>({addAll:async requests=>{cached=requests}})}};vm.runInNewContext(await readFile(new URL('../sw.js',import.meta.url),'utf8'),sandbox);let done;handlers.install({waitUntil:promise=>done=promise});await done;assert.ok(cached.some(request=>request.url==='./src/core.js?v=27'));assert.ok(cached.some(request=>request.url==='./src/video.js?v=27'));assert.ok(cached.every(request=>request.cache==='reload'))});

