import { cp, mkdir } from 'node:fs/promises';
import { join } from 'node:path';

// Build only public static application files; never copy the workspace or secrets.
const files=['index.html','style.css','manifest.webmanifest','icon.svg','sw.js','src'];
await mkdir('dist',{recursive:true});
for(const file of files)await cp(file,join('dist',file),{recursive:true});
console.log('Đã chuẩn bị ứng dụng tĩnh trong dist/.');
