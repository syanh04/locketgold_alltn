import {validVideoRange,addWebmDuration} from './core.js?v=27';
const preview=document.getElementById('video-preview');
const fileInput=document.getElementById('video-file');
preview.nextElementSibling.textContent='Xuất theo thời gian thực nếu trình duyệt hỗ trợ; định dạng và âm thanh phụ thuộc trình duyệt.';
const panel=document.createElement('div');
panel.innerHTML='<label>Bắt đầu (giây) <input id="video-start" type="number" min="0" step="0.1" value="0"></label><label>Kết thúc (giây) <input id="video-end" type="number" min="0" step="0.1"></label><label>Chất lượng <select id="video-quality"><option value="2500000">Tiêu chuẩn</option><option value="5000000">Cao</option></select></label><button id="video-trim">Cắt và xuất video</button><button id="video-cancel" disabled>Hủy xuất</button><p id="video-status" role="status"></p>';
preview.after(panel);
const $=id=>document.getElementById(id);let cancelCurrent=null,videoEpoch=0;
const cameraPanel=document.createElement('div');cameraPanel.innerHTML='<h3>Quay video cục bộ</h3><p>Trình duyệt sẽ xin quyền camera và microphone. Video không tự tải lên Locket; giới hạn quay 3 phút để giảm dùng bộ nhớ.</p><video id="camera-preview" muted playsinline style="width:100%;max-width:360px"></video><button id="camera-start">Bắt đầu quay</button><button id="camera-stop" disabled>Dừng và tải video</button><p id="camera-status" role="status"></p>';panel.after(cameraPanel);
let cameraStream=null,cameraRecorder=null,cameraTimer=null,cameraChunks=[],discardCamera=false,cameraEpoch=0;
function stopCameraTracks(){if(cameraStream){cameraStream.getTracks().forEach(track=>track.stop());cameraStream=null}$('camera-preview').srcObject=null}
$('camera-start').onclick=async()=>{
 const start=$('camera-start'),stop=$('camera-stop'),status=$('camera-status'),epoch=++cameraEpoch;let recordedBytes=0,limitReached=false;start.disabled=true;
 try{
  if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==='undefined')throw Error('Trình duyệt không hỗ trợ quay video.');
  cameraStream=await navigator.mediaDevices.getUserMedia({video:true,audio:true});
  if(epoch!==cameraEpoch)throw Error('Phiên quay đã đóng.');
  if(!cameraStream.getAudioTracks().length)throw Error('Không có luồng microphone.');
  $('camera-preview').srcObject=cameraStream;await $('camera-preview').play();
  if(epoch!==cameraEpoch)throw Error('Phiên quay đã đóng.');
  cameraChunks=[];discardCamera=false;cameraRecorder=new MediaRecorder(cameraStream);
  cameraRecorder.ondataavailable=event=>{if(event.data.size){cameraChunks.push(event.data);recordedBytes+=event.data.size;if(recordedBytes>=128*1024*1024&&cameraRecorder.state==='recording'){limitReached=true;cameraRecorder.stop()}}};
  cameraRecorder.onerror=()=>{discardCamera=true;status.textContent='Lỗi khi ghi video.';if(cameraRecorder.state!=='inactive')cameraRecorder.stop()};
  cameraRecorder.onstop=()=>{clearTimeout(cameraTimer);stopCameraTracks();stop.disabled=true;start.disabled=false;const blob=new Blob(cameraChunks,{type:cameraRecorder.mimeType||'video/webm'});cameraChunks=[];if(discardCamera||!blob.size){if(!discardCamera)status.textContent='Video rỗng; không tạo tệp.';return}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=blob.type.startsWith('video/mp4')?'video-quay.mp4':'video-quay.webm';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);status.textContent=limitReached?'Đã dừng tại giới hạn dữ liệu; hãy kiểm tra video và âm thanh.':'Đã tạo video; hãy kiểm tra hình và âm thanh.'};
  cameraRecorder.start(1000);stop.disabled=false;status.textContent='Đang quay với microphone.';cameraTimer=setTimeout(()=>{if(cameraRecorder?.state==='recording')cameraRecorder.stop()},180000)
 }catch(error){stopCameraTracks();start.disabled=false;stop.disabled=true;status.textContent='Không thể quay: '+error.message}
};
$('camera-stop').onclick=()=>{if(cameraRecorder&&cameraRecorder.state!=='inactive')cameraRecorder.stop()};window.addEventListener('pagehide',()=>{videoEpoch++;if(cancelCurrent)cancelCurrent();cameraEpoch++;discardCamera=true;clearTimeout(cameraTimer);if(cameraRecorder&&cameraRecorder.state!=='inactive')cameraRecorder.stop();stopCameraTracks()});
preview.addEventListener('loadedmetadata',()=>{$('video-end').value=Number.isFinite(preview.duration)?String(preview.duration):''});
fileInput.addEventListener('change',()=>{videoEpoch++;if(cancelCurrent)cancelCurrent()});
$('video-cancel').onclick=()=>cancelCurrent?.();
$('video-trim').onclick=async()=>{
 const status=$('video-status'),start=Number($('video-start').value),end=Number($('video-end').value),epoch=videoEpoch;
 if(!fileInput.files.length||!Number.isFinite(preview.duration)){status.textContent='Hãy chọn video có thời lượng hợp lệ.';return}
 if(!validVideoRange(start,end,preview.duration)){status.textContent='Khoảng cắt không hợp lệ.';return}
 if(typeof MediaRecorder==='undefined'||typeof preview.captureStream!=='function'){status.textContent='Trình duyệt này không hỗ trợ xuất video bằng công cụ này.';return}
 const mime=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm','video/mp4'].find(type=>MediaRecorder.isTypeSupported(type));
 if(!mime){status.textContent='Không có định dạng ghi video được hỗ trợ.';return}
 let stream,recorder,timer,cancelled=false,finish,recordedBytes=0,limitReached=false,startedAt=0,recordedMs=0;
 $('video-trim').disabled=true;
 try{
  preview.pause();preview.currentTime=start;
  await new Promise((resolve,reject)=>{if(!preview.seeking){resolve();return}const timeout=setTimeout(()=>{cleanup();reject(Error('Không thể tìm vị trí video.'))},10000);function cleanup(){clearTimeout(timeout);preview.removeEventListener('seeked',done)}function done(){cleanup();resolve()}preview.addEventListener('seeked',done,{once:true})});
  if(epoch!==videoEpoch)throw Error('Video đã thay đổi hoặc trang đã đóng.');
  stream=preview.captureStream();const chunks=[];recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:Number($('video-quality').value)});
  const complete=new Promise((resolve,reject)=>{finish=resolve;recorder.ondataavailable=e=>{if(e.data.size){chunks.push(e.data);recordedBytes+=e.data.size;if(recordedBytes>=128*1024*1024&&recorder.state==='recording'){limitReached=true;recorder.stop()}}};recorder.onerror=()=>reject(Error('Không thể ghi video.'));recorder.onstop=()=>{recordedMs=Math.max(0,performance.now()-startedAt);resolve(new Blob(chunks,{type:recorder.mimeType}))}});
  cancelCurrent=()=>{cancelled=true;if(recorder.state!=='inactive')recorder.stop();else finish?.()};$('video-cancel').disabled=false;
  startedAt=performance.now();recorder.start(1000);await preview.play();if(epoch!==videoEpoch){cancelCurrent();throw Error('Video đã thay đổi hoặc trang đã đóng.')}status.textContent=stream.getAudioTracks().length?'Đang xuất theo thời gian thực, bao gồm âm thanh nếu trình duyệt hỗ trợ.':'Đang xuất theo thời gian thực; không phát hiện luồng âm thanh.';
  timer=setInterval(()=>{if(preview.currentTime>=end||preview.ended){clearInterval(timer);if(recorder.state!=='inactive')recorder.stop()}else if(preview.paused){cancelled=true;clearInterval(timer);if(recorder.state!=='inactive')recorder.stop()}},50);
  let blob=await complete;if(cancelled){status.textContent='Đã hủy xuất.';return}if(!blob?.size)throw Error('Video xuất rỗng.');
  let metadataAdded=false;if(mime.startsWith('video/webm')&&recordedMs>0){try{const fixed=await addWebmDuration(blob,recordedMs);if(fixed){metadataAdded=true;blob=fixed}}catch{/* Giữ bản xuất gốc nếu không thể bổ sung metadata. */}}
  const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=mime.startsWith('video/mp4')?'video-cat.mp4':'video-cat.webm';link.click();setTimeout(()=>URL.revokeObjectURL(url),60000);status.textContent=limitReached?'Đã dừng sớm do giới hạn dữ liệu; video có thể chưa đủ đoạn chọn.':mime.startsWith('video/webm')?(metadataAdded?'Đã bổ sung metadata thời lượng ước tính; hãy kiểm tra âm thanh và đoạn cắt.':'Đã xuất WebM; chưa xác minh metadata thời lượng. Hãy kiểm tra âm thanh và đoạn cắt.'):'Đã xuất video; hãy kiểm tra âm thanh và đoạn cắt.';
 }catch(e){status.textContent='Không xuất được video: '+e.message}finally{clearInterval(timer);preview.pause();if(recorder&&recorder.state!=='inactive')recorder.stop();stream?.getTracks().forEach(track=>track.stop());cancelCurrent=null;$('video-trim').disabled=false;$('video-cancel').disabled=true}
};

