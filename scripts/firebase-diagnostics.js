/* Shadowrocket: chỉ lưu số lượng khóa Remote Config, không lưu nội dung hoặc URL. */
(function () {
  var response = typeof $response === 'object' && $response ? $response : {};
  var body = typeof response.body === 'string' ? response.body : null;
  var result = body !== null ? { body: body } :
    (response.bodyBytes != null ? { bodyBytes: response.bodyBytes } : {});
  var summary = { version: 1, status: body !== null ? 'invalid_json' : (response.bodyBytes != null ? 'binary_body' : 'empty_body'), count: 0 };
  if (body !== null) {
    try {
      var headers = response.headers || {};
      var contentType = '';
      Object.keys(headers).forEach(function (key) { if (key.toLowerCase() === 'content-type') contentType = String(headers[key]).toLowerCase(); });
      if (body.length > 1048576) summary.status = 'too_large';
      else if (contentType && !/^application\/(?:[a-z0-9.+-]*\+)?json(?:\s*;|\s*$)/.test(contentType)) summary.status = 'unsupported_mime';
      else {
        var data = JSON.parse(body);
        var entries = data && data.entries;
        var valid = entries && typeof entries === 'object' && !Array.isArray(entries);
        summary.status = valid ? 'ok' : 'no_entries';
        summary.count = valid ? Object.keys(entries).length : 0;
      }
    } catch (error) {
      // Ghi trạng thái lỗi, không giữ nhầm kết quả thành công trước đó.
    }
  }
  try {
    if (typeof $persistentStore === 'object' && $persistentStore && typeof $persistentStore.write === 'function') {
      $persistentStore.write(JSON.stringify(summary), 'locket_ultimate_firebase_summary');
    }
  } catch (error) {
    // Không thay đổi response gốc nếu storage lỗi.
  }
  $done(result);
}());

