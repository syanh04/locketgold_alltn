# Locket Ultimate Toolkit — đang phát triển

Ứng dụng web độc lập, không liên kết hoặc mở khóa tính năng của Locket. Cần Node.js để chạy kiểm thử và máy chủ tĩnh; ví dụ `npx serve .` (lệnh này có thể tải gói từ mạng), hoặc dùng bất kỳ máy chủ tĩnh sẵn có. Truy cập qua HTTPS khi dùng trên iPhone.

Ứng dụng đã triển khai riêng tư tại [Locket Ultimate Toolkit](https://locket-ultimate-toolkit.aerialglove9.chatgpt.site/). Cần đăng nhập bằng tài khoản ChatGPT của chủ trang. Trạng thái triển khai thành công, nhưng các chức năng trên iPhone chưa được xác minh. Có thể tạo bản tĩnh từ mã nguồn bằng `node scripts/build-static.js`; kết quả nằm trong `dist/`.

Chọn ít nhất 2 hoặc 4 ảnh, chọn bố cục và bấm Tạo ảnh, sau đó tải PNG. Caption lưu trong localStorage của trình duyệt và có thể bị mất khi xóa dữ liệu trình duyệt; không coi đây là bản sao lưu.

Chọn ô ảnh để phóng to, xoay 90° hoặc dịch ảnh ngang/dọc nhằm chọn vùng cắt; bấm Tạo ảnh để xem lại trước khi tải. Có thể lưu các điều chỉnh này trong preset của trình duyệt.

Chạy `npm test` để kiểm tra logic. Photobooth hỗ trợ bộ lọc, lớp khung PNG và xuất PNG/JPEG. Service worker ưu tiên mạng và lưu các tệp ứng dụng để hỗ trợ offline sau lần truy cập đầu, nhưng chưa được kiểm thử offline thực tế hoặc trên Safari/iPhone; chưa thể tuyên bố PWA hoàn chỉnh.

Ứng dụng có caption chỉnh sửa và phân loại, lựa chọn ghép caption lên ảnh, sticker PNG và widget ảnh. Phần Gemini tùy chọn gửi key cùng nội dung trực tiếp đến Google; chưa kiểm thử thành công với key thật. Video cắt thử nghiệm bằng MediaRecorder trên trình duyệt hỗ trợ, không bảo đảm âm thanh hoặc hỗ trợ iPhone. Các chức năng này không thay đổi ứng dụng hoặc quyền Locket.

Module Shadowrocket đi kèm là bản chẩn đoán Firebase thử nghiệm, không phải công cụ mở khóa và không tích hợp AI/Photobooth vào Locket. Xem `SHADOWROCKET.md`.

Tính năng quay video cục bộ thử nghiệm xin quyền camera và microphone, dừng sau tối đa 3 phút và tải tệp về; không tự upload. Chưa kiểm thử chức năng quay hoặc âm thanh trên iPhone.

Phần chia sẻ mở bảng chia sẻ hệ thống cho ảnh hoặc video đã chọn khi trình duyệt hỗ trợ. Việc ứng dụng đích có nhận được tệp hoặc tải lên Locket hay không phụ thuộc ứng dụng đó và chưa được xác minh trên iPhone.

Quay video thử nghiệm cũng dừng khi dữ liệu ghi đạt khoảng 128 MiB; ngưỡng có thể vượt theo kích thước từng chunk và không bảo đảm tránh hết bộ nhớ trên mọi máy.

Video WebM cắt bằng trình duyệt được thử bổ sung metadata thời lượng ước tính khi cấu trúc phù hợp; nếu không nhận diện được, ứng dụng giữ nguyên tệp đã ghi. Thời điểm cắt và đồng bộ âm thanh chưa được bảo đảm chính xác; nên giữ bản gốc và kiểm tra file xuất.

Để gợi ý caption theo ảnh Photobooth, chọn ảnh đầu tiên ở phần Photobooth, nhập chủ đề, đánh dấu tùy chọn gửi ảnh tại phần AI Caption rồi bấm tạo. Ảnh và key được gửi trực tiếp tới Google khi bấm; chỉ hỗ trợ PNG/JPEG/WebP tối đa 5 MiB. Bỏ chọn để tạo caption chỉ từ chủ đề. Chức năng ảnh kèm caption chưa được thử với API thật.

Phản hồi Gemini được đọc theo luồng và dừng nếu vượt 8 MiB; trình duyệt phải hỗ trợ đọc luồng phản hồi. Giới hạn này không bảo đảm tránh hết bộ nhớ trên mọi thiết bị.

Để kiểm tra mốc giải mã của từng luồng video xuất, cài FFmpeg/ffprobe rồi chạy `node scripts/check-webm-timestamps.js duong-dan-video.webm`. Nếu ffprobe không có trong PATH, đặt biến `FFPROBE_BIN` trỏ tới tệp thực thi. Công cụ báo số gói thiếu DTS hoặc DTS không tăng; mã thoát 0 là không phát hiện lỗi này, 1 là có cảnh báo, 2 là không đọc được. Kiểm tra này không xác minh đồng bộ nghe nhìn. Cảnh báo DTS khi FFmpeg xuất sang null có thể do quy đổi timebase đầu ra; đối chiếu gói nguồn và thử `-fps_mode passthrough -enc_time_base:v 1:1000` trước khi kết luận tệp nguồn lỗi.
