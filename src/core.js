export function slots(count,width,height){if(![2,4].includes(count))throw new Error('Bố cục không hợp lệ');const gap=40,cols=count===2?1:2,rows=2;const w=(width-gap*(cols+1))/cols,h=(height-gap*(rows+1))/rows;return Array.from({length:count},(_,i)=>({x:gap+(i%cols)*(w+gap),y:gap+Math.floor(i/cols)*(h+gap),w,h}));}
export function cover(iw,ih,w,h){const scale=Math.max(w/iw,h/ih);return {w:iw*scale,h:ih*scale,x:(w-iw*scale)/2,y:(h-ih*scale)/2};}
export function photoTransform(iw,ih,w,h,zoom,angle){if(![iw,ih,w,h,zoom].every(Number.isFinite)||Math.min(iw,ih,w,h)<=0||zoom<1||zoom>2.5||![0,90,180,270].includes(angle))throw Error('Điều chỉnh ảnh không hợp lệ.');const sideways=angle===90||angle===270;const target=cover(iw,ih,sideways?h:w,sideways?w:h);return {width:target.w*zoom,height:target.h*zoom,rotation:angle*Math.PI/180};}
export function searchCaptions(items,query){return items.filter(x=>x.text.toLocaleLowerCase('vi').includes(query.trim().toLocaleLowerCase('vi')));}
export function validVideoRange(start,end,duration){return Number.isFinite(start)&&Number.isFinite(end)&&Number.isFinite(duration)&&start>=0&&end>start&&end<=duration;}
export async function addWebmDuration(blob,durationMs){
 if(!Number.isFinite(durationMs)||durationMs<=0)return null;
 const head=new Uint8Array(await blob.slice(0,65536).arrayBuffer());
 const matches=(offset,bytes)=>bytes.every((value,index)=>head[offset+index]===value);
 const vint=offset=>{const first=head[offset];if(!first)return null;let width=1,mask=128;while(width<=8&&!(first&mask)){width++;mask>>=1}if(width>8||offset+width>head.length)return null;let value=first&(mask-1),unknown=value===mask-1;for(let i=1;i<width;i++){value=value*256+head[offset+i];unknown=unknown&&head[offset+i]===255}if(!unknown&&!Number.isSafeInteger(value))return null;return {width,value,unknown}};
 const idWidth=offset=>{let mask=128,width=1;while(width<=4&&!(head[offset]&mask)){mask>>=1;width++}return width<=4?width:0};
 const writeSize=(offset,width,value)=>{if(!Number.isSafeInteger(value)||value<0||value>=2**(7*width)-1)return false;for(let i=width-1;i>=0;i--){head[offset+i]=value%256;value=Math.floor(value/256)}head[offset]|=1<<(8-width);return true};
 if(!matches(0,[0x1a,0x45,0xdf,0xa3]))return null;const ebml=vint(4);if(!ebml||ebml.unknown)return null;
 const segment=4+ebml.width+ebml.value;if(!matches(segment,[0x18,0x53,0x80,0x67]))return null;const segmentSize=vint(segment+4);if(!segmentSize)return null;
 let pos=segment+4+segmentSize.width,infoOffset=-1,infoSize;while(pos<head.length){const idLen=idWidth(pos);if(!idLen)return null;const size=vint(pos+idLen);if(!size||size.unknown)return null;if(matches(pos,[0x15,0x49,0xa9,0x66])){infoOffset=pos;infoSize=size;break}pos+=idLen+size.width+size.value}
 if(infoOffset<0)return null;const content=infoOffset+4+infoSize.width,end=content+infoSize.value;if(end>head.length)return null;
 let scale=1000000,existing=null;for(pos=content;pos<end;){const n=idWidth(pos);if(!n)return null;const size=vint(pos+n);if(!size||size.unknown)return null;const start=pos+n+size.width,next=start+size.value;if(next>end)return null;if(matches(pos,[0x2a,0xd7,0xb1])){if(size.value<1||size.value>6)return null;scale=0;for(let i=start;i<next;i++)scale=scale*256+head[i]}if(matches(pos,[0x44,0x89]))existing={start,length:size.value};pos=next}
 if(!scale)return null;const duration=durationMs*1000000/scale;
 if(existing){if(![4,8].includes(existing.length))return null;const view=new DataView(head.buffer,existing.start,existing.length);const old=existing.length===4?view.getFloat32(0,false):view.getFloat64(0,false);if(old>0)return null;if(existing.length===4)view.setFloat32(0,duration,false);else view.setFloat64(0,duration,false);return new Blob([head,blob.slice(head.length)],{type:blob.type})}
 const extra=new Uint8Array(11);extra.set([0x44,0x89,0x88]);new DataView(extra.buffer).setFloat64(3,duration,false);
 if(!writeSize(infoOffset+4,infoSize.width,infoSize.value+extra.length))return null;
 if(!segmentSize.unknown&&!writeSize(segment+4,segmentSize.width,segmentSize.value+extra.length))return null;
 return new Blob([head.slice(0,end),extra,head.slice(end),blob.slice(head.length)],{type:blob.type});
}
export function photoSources(files,count,aiPhoto){if(![2,4].includes(count))throw Error('Bố cục không hợp lệ.');const required=count-(aiPhoto?1:0);if(files.length<required)throw Error('Không đủ ảnh cho bố cục.');return aiPhoto?[aiPhoto,...files.slice(0,required)]:files.slice(0,count);}
export function makeRules(input,policy){const group=policy.trim();if(!/^[\p{L}\p{N}_ .-]{1,64}$/u.test(group))throw new Error('Tên nhóm chính sách không hợp lệ.');const names=input.split(/\r?\n/).map(x=>x.trim().toLowerCase()).filter(Boolean);if(!names.length)throw new Error('Hãy nhập hostname.');for(const name of names){if(name.length>253||!name.split('.').every(part=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(part))||!name.includes('.'))throw new Error('Hostname không hợp lệ: '+name)}return [...new Set(names)].map(name=>`DOMAIN,${name},${group}`).join('\n')}
export function makeRuleModule(input,policy){return `#!name=Quy tắc cá nhân\n#!desc=Định tuyến hostname do người dùng chọn\n\n[Rule]\n${makeRules(input,policy)}\n`;}
