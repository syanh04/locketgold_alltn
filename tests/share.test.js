import {test} from 'node:test';import {strict as assert} from 'node:assert';import {supportsFileShare,shareMedia} from '../src/share.js';
test('chỉ chia sẻ tệp ảnh/video khi trình duyệt hỗ trợ',async()=>{const file={type:'video/mp4'};let sent;const navigatorObject={canShare:({files})=>files[0]===file,share:async data=>{sent=data}};assert.equal(supportsFileShare(navigatorObject,file),true);await shareMedia(navigatorObject,file);assert.equal(sent.files[0],file);await assert.rejects(shareMedia(navigatorObject,{type:'text/html'}),/ảnh hoặc video/);await assert.rejects(shareMedia({},file),/không hỗ trợ/)});
test('không có trình chia sẻ hoặc canShare lỗi không tạo tác dụng',()=>{assert.equal(supportsFileShare({share(){},canShare(){throw Error('unsupported')}},{type:'image/png'}),false)});

