export function supportsFileShare(navigatorObject,file){try{return !!(file&&navigatorObject.share&&navigatorObject.canShare&&navigatorObject.canShare({files:[file]}))}catch{return false}}
export async function shareMedia(navigatorObject,file){if(!file||!/^(image|video)\//.test(file.type))throw Error('Hãy chọn ảnh hoặc video.');if(!supportsFileShare(navigatorObject,file))throw Error('Trình duyệt này không hỗ trợ chia sẻ tệp.');await navigatorObject.share({files:[file]})}

