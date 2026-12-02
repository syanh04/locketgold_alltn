import {test} from 'node:test';import {strict as assert} from 'node:assert';import {slots,cover,searchCaptions,makeRules,makeRuleModule,validVideoRange} from '../src/core.js';
test('bố cục có đủ ô và nằm trong ảnh',()=>{for(const n of [2,4]){const s=slots(n,1200,1600);assert.equal(s.length,n);for(const x of s)assert.ok(x.x>=0&&x.y>=0&&x.x+x.w<=1200&&x.y+x.h<=1600)}});
test('cover phủ kín và giữ tỷ lệ',()=>{const p=cover(400,200,100,100);assert.equal(p.w/p.h,2);assert.ok(p.w>=100&&p.h>=100)});
test('tìm caption không phân biệt hoa thường',()=>assert.equal(searchCaptions([{text:'Xin Chào'}],'chào').length,1));
test('rules chuẩn hóa và loại trùng',()=>assert.equal(makeRules('EXAMPLE.com\nexample.com','DIRECT'),'DOMAIN,example.com,DIRECT'));
test('rules từ chối ký tự chèn cấu hình',()=>{assert.throws(()=>makeRules('example.com,REJECT','DIRECT'));assert.throws(()=>makeRules('example.com','DIRECT\nFINAL,REJECT'));assert.throws(()=>makeRules('-bad.example','DIRECT'))});
test('khoảng video phải hữu hạn, đúng thứ tự và không vượt thời lượng',()=>{assert.equal(validVideoRange(0,3.06,3.06),true);for(const [a,b,d] of [[-1,1,3],[1,1,3],[0,4,3],[0,1,Infinity],[NaN,1,3]])assert.equal(validVideoRange(a,b,d),false)});
test('module chỉ chứa rule đã kiểm tra',()=>{const module=makeRuleModule('example.com','DIRECT');assert.match(module,/\[Rule\]\nDOMAIN,example\.com,DIRECT\n$/);assert.throws(()=>makeRuleModule('example.com\n[MITM]','DIRECT'))});

