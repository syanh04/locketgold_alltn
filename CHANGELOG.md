# Thay đổi

## 0.1.0 — đang phát triển

- Khởi tạo công cụ photobooth và caption cục bộ; thêm kiểm thử logic cơ bản.
- Thêm bộ lọc, khung PNG, xuất JPEG và bộ nhớ đệm ứng dụng ban đầu.
- Thêm widget ảnh cơ bản, preset cục bộ, xem video và tạo rule DOMAIN.
- Chuyển cache sang ưu tiên mạng với dự phòng offline và thêm kiểm thử mô phỏng.
- Thêm cắt video thử nghiệm trên trình duyệt hỗ trợ MediaRecorder và captureStream.
- Dừng ghi khi video bị tạm dừng; kiểm tra xuất thử bằng video và âm thanh tổng hợp.
- Kiểm tra khoảng cắt theo thời lượng chính xác và thêm kiểm thử biên.
- Thêm xuất module quy tắc DOMAIN và kiểm thử đầu vào.
- Thêm thư viện khung PNG cá nhân lưu trên trình duyệt, tìm kiếm và chọn dùng.
- Thêm chỉnh sửa caption và phân loại theo thư mục; kiểm thử xuất photobooth 2 ảnh trên desktop.
- Thêm kết nối Gemini tùy chọn cho caption và kiểm thử HTTP giả lập; thử xuất 4-cut trên desktop.
- Thêm lớp sticker PNG có điều chỉnh vị trí, kích thước và xoay.
- Thêm kết nối Gemini tùy chọn tạo/chỉnh ảnh với kiểm thử phản hồi giả lập.
- Cho phép chọn kết quả ảnh AI làm ô ảnh đầu hoặc sticker trong photobooth.
- Kiểm tra dữ liệu ảnh AI trước khi chuyển vào photobooth.
- Kiểm thử lựa chọn ảnh AI cho photobooth mà không sửa ảnh gốc.
- Sửa số lượng và thứ tự ảnh gốc khi dùng ảnh AI trong photobooth.
- Thêm module chẩn đoán Firebase thử nghiệm và kiểm thử giữ nguyên response.
- Không giữ trạng thái chẩn đoán thành công cũ khi nhận JSON lỗi.
- Kiểm thử phạm vi hook Firebase và điều chỉnh giới hạn body trong module thử nghiệm.
- Khôi phục giới hạn body, kiểm tra MIME, thêm timeout AI và báo cáo tài nguyên cục bộ.
- Thêm kiểm tra Gemini theo yêu cầu người dùng, chỉ ghi mã trạng thái vào báo cáo.
- Ghi trạng thái chẩn đoán khi response Firebase ở dạng byte hoặc thiếu body.
- Thêm endpoint xem chẩn đoán thử nghiệm và xuất bản riêng module chẩn đoán lên GitHub.
- Thêm chữ caption lên ảnh photobooth và công bố mã web trạng thái đang phát triển.
- Thêm quay video cục bộ thử nghiệm với camera và microphone, giới hạn 3 phút.
- Thêm chia sẻ ảnh/video qua bảng chia sẻ hệ thống khi trình duyệt hỗ trợ.
- Ngắt luồng camera khi rời trang trong lúc chờ quyền; kiểm tra microphone và ngưỡng dữ liệu ghi thử nghiệm.
- Giới hạn dữ liệu khi cắt video, hủy an toàn khi đổi tệp và cảnh báo WebM thiếu metadata thời lượng.
- Bổ sung metadata thời lượng WebM ước tính mà giữ nguyên dữ liệu khung hình/âm thanh; dự phòng khi cấu trúc không nhận diện được.
- Giảm lỗi cache khi nâng cấp bằng cách đánh phiên bản các import video/core.
- Thêm công cụ kiểm tra DTS WebM theo từng luồng bằng ffprobe; thử với video tổng hợp xuất trên Chromium.
- Thêm lựa chọn gửi ảnh Photobooth đầu tiên để Gemini tạo caption; kiểm tra định dạng và giới hạn 5 MiB cho ảnh AI.
- Giới hạn dữ liệu phản hồi Gemini khi đọc theo luồng để giảm nguy cơ dùng quá nhiều bộ nhớ.
- Thêm phóng to và xoay theo từng ô Photobooth và lưu điều chỉnh vào preset; sửa việc xóa khung khác làm mất khung đã chọn và tránh kết quả tìm khung cũ ghi đè kết quả mới.
- Cho phép dịch vùng cắt theo từng ô, giữ vùng ảnh phủ kín khi xoay và lưu cùng preset cũ hoặc mới.
