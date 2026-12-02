# Module chẩn đoán thử nghiệm

Module hiện chỉ chẩn đoán số lượng khóa Remote Config và trả nguyên phản hồi; không mở khóa tính năng, không thay đổi tài khoản và không chạy photobooth trong Locket. Chưa kiểm thử trên iPhone.

Ứng dụng web đi kèm được triển khai riêng tại https://locket-ultimate-toolkit.aerialglove9.chatgpt.site/. Trang hiện chỉ dành cho chủ sở hữu và yêu cầu đăng nhập tài khoản ChatGPT đã tạo trang; ảnh, video và widget được xử lý trong trang, không được thêm trực tiếp vào Locket qua module này.

Sau khi phát hành và xác minh URL thực, import URL Raw của module trong Shadowrocket qua Config → Module. Module yêu cầu HTTPS Decrypt với CA do bạn tự quản lý; xác nhận tin cậy CA trong cài đặt iOS theo hướng dẫn Shadowrocket. HTTPS Decrypt cho phép giải mã lưu lượng khớp hostname nên cần hiểu rủi ro trước khi bật. Tắt module và bỏ tin cậy CA khi không còn dùng.

Module chỉ khớp endpoint Firebase cụ thể, giới hạn `max-size=1048576` và timeout 10 giây. Hành vi của Shadowrocket khi response lớn hơn giới hạn chưa được kiểm chứng trên thiết bị. Script không lưu key hay nội dung response; `bodyBytes` được chuyển nguyên vẹn và chưa được phân tích.

Sau khi bật module và mở Locket, mở Safari đến `https://firebaseremoteconfig.googleapis.com/locket-ultimate-status` để xem JSON trạng thái thử nghiệm. Endpoint này gửi một yêu cầu đến Google; script thay nội dung phản hồi trên thiết bị bằng trạng thái và số lượng lưu cục bộ, không gửi các giá trị đó trong yêu cầu. Server có thể trả mã 404 và Safari có thể không hiển thị nội dung; cách này chưa được xác minh trên iPhone. `not_available` nghĩa là chưa có kết quả hợp lệ, không chứng minh tính năng Locket được bật.
