# Bảo mật

Ảnh được xử lý trong trình duyệt; caption lưu trong localStorage và không được mã hóa. Người có quyền truy cập hồ sơ trình duyệt có thể đọc dữ liệu. Chưa có đánh giá bảo mật độc lập. Không nhập token hoặc thông tin tài khoản vào ứng dụng.

Ngoại lệ: AI Caption cho phép nhập API key Gemini vào ô mật khẩu và gửi key cùng chủ đề trực tiếp đến Google khi người dùng bấm tạo. Key không được ứng dụng lưu vào localStorage; mã độc hoặc tiện ích trình duyệt vẫn có thể đọc key trong phiên. Không dùng key có quyền rộng và kiểm tra chi phí nhà cung cấp.

AI ảnh cũng gửi ảnh nguồn được chọn và mô tả đến Google khi bấm tạo; không sử dụng ảnh riêng tư nếu không đồng ý với việc gửi đi.

Module chẩn đoán thử nghiệm dùng HTTPS Decrypt với hostname Firebase. Việc tin cậy CA mở rộng khả năng giải mã HTTPS; chỉ dùng CA do bạn kiểm soát và gỡ module/thu hồi quyền tin cậy khi không còn cần. Script chỉ lưu số lượng khóa cục bộ, không lưu nội dung response hoặc URL; chưa được kiểm thử trên thiết bị thật.

Module cấu hình `max-size=1048576`; script cũng từ chối parse chuỗi trên 1.048.576 đơn vị ký tự hoặc MIME không phải JSON nhưng trả nguyên nội dung nhận được. Hành vi vượt giới hạn và mức dùng bộ nhớ phụ thuộc Shadowrocket, chưa được kiểm chứng thực tế.

