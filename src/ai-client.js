const ENDPOINT='https://generativelanguage.googleapis.com/v1beta/models/';
const MAX_RESPONSE_BYTES=8*1024*1024;
async function readBoundedJson(response,controller){
 const size=Number(response.headers?.get('content-length'));if(size>MAX_RESPONSE_BYTES){controller.abort();throw Error('Phản hồi AI quá lớn.')}
 if(!response.body?.getReader)throw Error('Trình duyệt không hỗ trợ đọc phản hồi AI an toàn.');
 const reader=response.body.getReader(),decoder=new TextDecoder(),parts=[];let total=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>MAX_RESPONSE_BYTES){controller.abort();throw Error('Phản hồi AI quá lớn.')}parts.push(decoder.decode(value,{stream:true}))}parts.push(decoder.decode());return JSON.parse(parts.join(''))}finally{reader.releaseLock()}
}
async function requestJson(fetcher,url,options,timeoutMs=30000){const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),timeoutMs);try{const response=await fetcher(url,{...options,signal:controller.signal});if(!response.ok)throw Error(`Nhà cung cấp từ chối yêu cầu (HTTP ${response.status}). Kiểm tra key, model và hạn mức.`);return await readBoundedJson(response,controller)}catch(error){if(error.name==='AbortError')throw Error('Yêu cầu AI hết thời gian chờ.');throw error}finally{clearTimeout(timer)}}
function validateImage(image){if(!image||!/^image\/(png|jpeg|webp)$/.test(image.mimeType)||typeof image.data!=='string'||!image.data||image.data.length>6990508||image.data.length%4!==0||/[^A-Za-z0-9+/=]/.test(image.data)||/=/.test(image.data.slice(0,-2))||/=[^=]/.test(image.data.slice(-2))||image.data.length/4*3-(image.data.endsWith('==')?2:image.data.endsWith('=')?1:0)>5*1024*1024)throw Error('Ảnh không hợp lệ hoặc quá 5 MB.');return image}
export function imageResultToBlob(result){validateImage(result);let raw;try{raw=atob(result.data)}catch{throw Error('Dữ liệu ảnh AI không hợp lệ.')}return new Blob([Uint8Array.from(raw,c=>c.charCodeAt(0))],{type:result.mimeType})}
export async function generateCaption({key,model,topic,style,image},fetcher=fetch){
 if(!key.trim())throw Error('Hãy nhập API key Gemini.');
 if(!/^gemini-[a-z0-9.-]{1,80}$/i.test(model))throw Error('Tên model không hợp lệ.');
 if(!topic.trim())throw Error('Hãy nhập chủ đề.');
 const prompt=`Viết một caption tiếng Việt theo phong cách ${style}, chủ đề: ${topic}.${image?' Dựa thêm vào ảnh được gửi kèm.':''} Chỉ trả caption. Nếu là tin tức, không tự bịa sự kiện; chỉ dựa vào thông tin được cung cấp.`;
 const parts=[{text:prompt}];if(image)parts.push({inlineData:validateImage(image)});
 const body=await requestJson(fetcher,ENDPOINT+encodeURIComponent(model)+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key.trim()},body:JSON.stringify({contents:[{parts}]})});
 const text=body.candidates?.[0]?.content?.parts?.filter(part=>typeof part.text==='string').map(part=>part.text).join('').trim();if(!text)throw Error('Nhà cung cấp không trả về caption.');return text;
}
export async function generateImage({key,model,prompt,image},fetcher=fetch){
 if(!key.trim())throw Error('Hãy nhập API key Gemini.');
 if(!/^gemini-[a-z0-9.-]{1,80}$/i.test(model))throw Error('Tên model không hợp lệ.');
 if(!prompt.trim())throw Error('Hãy nhập mô tả.');
 const parts=[{text:prompt}];if(image)parts.push({inlineData:validateImage(image)});
 const body=await requestJson(fetcher,ENDPOINT+encodeURIComponent(model)+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key.trim()},body:JSON.stringify({contents:[{parts}],generationConfig:{responseModalities:['TEXT','IMAGE']}})},120000);
 const part=body.candidates?.flatMap(c=>c.content?.parts||[]).find(p=>p.inlineData?.data&&/^image\/(png|jpeg|webp)$/.test(p.inlineData.mimeType));if(!part)throw Error('Nhà cung cấp không trả về ảnh.');return validateImage(part.inlineData);
}
