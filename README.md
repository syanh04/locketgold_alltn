# Module chẩn đoán thử nghiệm

Module hiện chỉ chẩn đoán số lượng khóa Remote Config và trả nguyên phản hồi; không mở khóa tính năng, không thay đổi tài khoản và không chạy photobooth trong Locket. Chưa kiểm thử trên iPhone.

Sau khi phát hành và xác minh URL thực, import URL Raw của module trong Shadowrocket qua Config → Module. Module yêu cầu HTTPS Decrypt với CA do bạn tự quản lý; xác nhận tin cậy CA trong cài đặt iOS theo hướng dẫn Shadowrocket. HTTPS Decrypt cho phép giải mã lưu lượng khớp hostname nên cần hiểu rủi ro trước khi bật. Tắt module và bỏ tin cậy CA khi không còn dùng.

Module chỉ khớp endpoint Firebase cụ thể, giới hạn `max-size=1048576` và timeout 10 giây. Hành vi của Shadowrocket khi response lớn hơn giới hạn chưa được kiểm chứng trên thiết bị. Script không lưu key hay nội dung response; `bodyBytes` được chuyển nguyên vẹn và chưa được phân tích.

Sau khi bật module và mở Locket, mở Safari đến `https://firebaseremoteconfig.googleapis.com/locket-ultimate-status` để xem JSON trạng thái thử nghiệm. Endpoint này gửi một yêu cầu đến Google; script thay nội dung phản hồi trên thiết bị bằng trạng thái và số lượng lưu cục bộ, không gửi các giá trị đó trong yêu cầu. Server có thể trả mã 404 và Safari có thể không hiển thị nội dung; cách này chưa được xác minh trên iPhone. `not_available` nghĩa là chưa có kết quả hợp lệ, không chứng minh tính năng Locket được bật.

---

# Locket Ultimate Toolkit — đang phát triển

Ứng dụng web độc lập, không liên kết hoặc mở khóa tính năng của Locket. Cần Node.js để chạy kiểm thử và máy chủ tĩnh; ví dụ `npx serve .` (lệnh này có thể tải gói từ mạng), hoặc dùng bất kỳ máy chủ tĩnh sẵn có. Truy cập qua HTTPS khi dùng trên iPhone.

Chọn ít nhất 2 hoặc 4 ảnh, chọn bố cục và bấm Tạo ảnh, sau đó tải PNG. Caption lưu trong localStorage của trình duyệt và có thể bị mất khi xóa dữ liệu trình duyệt; không coi đây là bản sao lưu.

Chạy `npm test` để kiểm tra logic. Photobooth hỗ trợ bộ lọc, lớp khung PNG và xuất PNG/JPEG. Service worker ưu tiên mạng và lưu các tệp ứng dụng để hỗ trợ offline sau lần truy cập đầu, nhưng chưa được kiểm thử offline thực tế hoặc trên Safari/iPhone; chưa thể tuyên bố PWA hoàn chỉnh.

Ứng dụng có caption chỉnh sửa và phân loại, lựa chọn ghép caption lên ảnh, sticker PNG và widget ảnh. Phần Gemini tùy chọn gửi key cùng nội dung trực tiếp đến Google; chưa kiểm thử thành công với key thật. Video cắt thử nghiệm bằng MediaRecorder trên trình duyệt hỗ trợ, không bảo đảm âm thanh hoặc hỗ trợ iPhone. Các chức năng này không thay đổi ứng dụng hoặc quyền Locket.

Module Shadowrocket đi kèm là bản chẩn đoán Firebase thử nghiệm, không phải công cụ mở khóa và không tích hợp AI/Photobooth vào Locket. Xem `SHADOWROCKET.md`. Mã nguồn được đăng trên GitHub không có nghĩa ứng dụng web đã được triển khai; cần một máy chủ HTTPS để mở trên iPhone.

Tính năng quay video cục bộ thử nghiệm xin quyền camera và microphone, tự dừng sau tối đa 3 phút và tải tệp về; không tự upload. Chưa kiểm thử quay hoặc âm thanh trên iPhone.

Phần chia sẻ mở bảng chia sẻ hệ thống cho ảnh hoặc video đã chọn khi trình duyệt hỗ trợ. Việc ứng dụng đích nhận tệp hay tải lên Locket chưa được xác minh trên iPhone.

Quay video thử nghiệm cũng dừng khi dữ liệu ghi đạt khoảng 128 MiB; ngưỡng có thể vượt theo kích thước từng chunk và không bảo đảm tránh hết bộ nhớ trên mọi máy.

Video WebM cắt bằng trình duyệt được thử bổ sung metadata thời lượng ước tính khi cấu trúc phù hợp; nếu không nhận diện được, ứng dụng giữ nguyên tệp đã ghi. Thời điểm cắt và đồng bộ âm thanh chưa được bảo đảm chính xác; nên giữ bản gốc và kiểm tra file xuất.
