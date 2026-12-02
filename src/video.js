import {validVideoRange} from './core.js';
const preview=document.getElementById('video-preview');
const fileInput=document.getElementById('video-file');
preview.nextElementSibling.textContent='Xuất theo thời gian thực nếu trình duyệt hỗ trợ; định dạng và âm thanh phụ thuộc trình duyệt.';
const panel=document.createElement('div');
panel.innerHTML='<label>Bắt đầu (giây) <input id="video-start" type="number" min="0" step="0.1" value="0"></label><label>Kết thúc (giây) <input id="video-end" type="number" min="0" step="0.1"></label><label>Chất lượng <select id="video-quality"><option value="2500000">Tiêu chuẩn</option><option value="5000000">Cao</option></select></label><button id="video-trim">Cắt và xuất video</button><button id="video-cancel" disabled>Hủy xuất</button><p id="video-status" role="status"></p>';
preview.after(panel);
const $=id=>document.getElementById(id);let cancelCurrent=null;
preview.addEventListener('loadedmetadata',()=>{$('video-end').value=Number.isFinite(preview.duration)?String(preview.duration):''});
fileInput.addEventListener('change',()=>{if(cancelCurrent)cancelCurrent()});
$('video-cancel').onclick=()=>cancelCurrent?.();
$('video-trim').onclick=async()=>{
 const status=$('video-status'),start=Number($('video-start').value),end=Number($('video-end').value);
 if(!fileInput.files.length||!Number.isFinite(preview.duration)){status.textContent='Hãy chọn video có thời lượng hợp lệ.';return}
 if(!validVideoRange(start,end,preview.duration)){status.textContent='Khoảng cắt không hợp lệ.';return}
 if(typeof MediaRecorder==='undefined'||typeof preview.captureStream!=='function'){status.textContent='Trình duyệt này không hỗ trợ xuất video bằng công cụ này.';return}
 const mime=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm','video/mp4'].find(type=>MediaRecorder.isTypeSupported(type));
 if(!mime){status.textContent='Không có định dạng ghi video được hỗ trợ.';return}
 let stream,recorder,timer,cancelled=false,finish;
 $('video-trim').disabled=true;
 try{
  preview.pause();preview.currentTime=start;
  await new Promise((resolve,reject)=>{if(!preview.seeking){resolve();return}const timeout=setTimeout(()=>{cleanup();reject(Error('Không thể tìm vị trí video.'))},10000);function cleanup(){clearTimeout(timeout);preview.removeEventListener('seeked',done)}function done(){cleanup();resolve()}preview.addEventListener('seeked',done,{once:true})});
  stream=preview.captureStream();const chunks=[];recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:Number($('video-quality').value)});
  const complete=new Promise((resolve,reject)=>{finish=resolve;recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};recorder.onerror=()=>reject(Error('Không thể ghi video.'));recorder.onstop=()=>resolve(new Blob(chunks,{type:recorder.mimeType}))});
  cancelCurrent=()=>{cancelled=true;if(recorder.state!=='inactive')recorder.stop();else finish?.()};$('video-cancel').disabled=false;
  recorder.start();await preview.play();status.textContent=stream.getAudioTracks().length?'Đang xuất theo thời gian thực, bao gồm âm thanh nếu trình duyệt hỗ trợ.':'Đang xuất theo thời gian thực; không phát hiện luồng âm thanh.';
  timer=setInterval(()=>{if(preview.currentTime>=end||preview.ended){clearInterval(timer);if(recorder.state!=='inactive')recorder.stop()}else if(preview.paused){cancelled=true;clearInterval(timer);if(recorder.state!=='inactive')recorder.stop()}},50);
  const blob=await complete;if(cancelled){status.textContent='Đã hủy xuất.';return}if(!blob?.size)throw Error('Video xuất rỗng.');
  const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=mime.startsWith('video/mp4')?'video-cat.mp4':'video-cat.webm';link.click();setTimeout(()=>URL.revokeObjectURL(url),60000);status.textContent='Đã xuất video; hãy kiểm tra âm thanh và đoạn cắt.';
 }catch(e){status.textContent='Không xuất được video: '+e.message}finally{clearInterval(timer);preview.pause();if(recorder&&recorder.state!=='inactive')recorder.stop();stream?.getTracks().forEach(track=>track.stop());cancelCurrent=null;$('video-trim').disabled=false;$('video-cancel').disabled=true}
};

