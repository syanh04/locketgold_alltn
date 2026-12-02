import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {photoTransform,photoOffset} from '../src/core.js';

test('phóng to và xoay từng ảnh vẫn phủ kín ô',()=>{
  const plain=photoTransform(400,200,200,400,1,0);
  assert.deepEqual(plain,{width:800,height:400,rotation:0});
  const rotated=photoTransform(400,200,200,400,1.5,90);
  assert.equal(rotated.width,600);assert.equal(rotated.height,300);assert.equal(rotated.rotation,Math.PI/2);
});
test('từ chối zoom hoặc góc xoay ngoài phạm vi',()=>{
  assert.throws(()=>photoTransform(100,100,200,200,0,0));
  assert.throws(()=>photoTransform(100,100,200,200,1,45));
});
test('dịch vùng cắt không để lộ nền kể cả khi xoay ảnh',()=>{
  const p=photoTransform(400,200,200,400,1.5,90);
  assert.deepEqual(photoOffset(p,200,400,90,100,-100),{x:50,y:-100});
  assert.throws(()=>photoOffset(p,200,400,90,101,0));
});
