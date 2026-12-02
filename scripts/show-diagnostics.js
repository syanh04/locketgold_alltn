/* Chỉ thay body của endpoint kiểm tra do người dùng tự mở, không sửa API Locket. */
(function () {
  var summary = {version:1,status:'not_available',count:0};
  try {
    var raw = $persistentStore.read('locket_ultimate_firebase_summary');
    var parsed = raw ? JSON.parse(raw) : null;
    var allowed = ['ok','no_entries','invalid_json','unsupported_mime','too_large','binary_body','empty_body'];
    if (parsed && allowed.indexOf(parsed.status) !== -1 && typeof parsed.count === 'number' && isFinite(parsed.count) && parsed.count >= 0 && parsed.count <= 1000000) {
      summary.status = parsed.status;
      summary.count = Math.floor(parsed.count);
    }
  } catch (error) {
    summary.status = 'storage_error';
  }
  $done({body:JSON.stringify(summary)});
}());

