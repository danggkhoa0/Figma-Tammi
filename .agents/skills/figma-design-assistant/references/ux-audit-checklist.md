# UX/UI Audit Checklist

Dùng checklist này khi Khoa yêu cầu review, góp ý hoặc audit một màn hình / luồng thiết kế trên Figma.

## 1. Trải nghiệm người dùng (UX & Flow)
- **Mục tiêu màn hình rõ ràng**: Người dùng nhìn vào trong 3 giây có biết màn hình này dùng để làm gì và hành động chính (Primary CTA) ở đâu không?
- **Luồng thao tác tự nhiên**: Thứ tự thông tin có đi theo thói quen đọc (F-pattern / Z-pattern) không? Có bước thừa hoặc ma sát không cần thiết không?
- **Phản hồi & Trạng thái biên**: Đã tính đến trạng thái Loading, Empty state, Error message, Success feedback, Offline, hoặc dữ liệu quá dài (long text / truncation) chưa?
- **Điều hướng & Lối thoát**: Có nút Back/Close rõ ràng không? Hành động nguy hiểm (Xóa, Hủy) có bước xác nhận không?

## 2. Giao diện & Bố cục (UI & Visual Hierarchy)
- **Thứ bậc thị giác**: Chỉ có 1 Primary CTA nổi bật nhất trong mỗi vùng; tiêu đề – nội dung – metadata phân cấp rõ bằng size, weight và màu sắc.
- **Spacing & Rhythm**: Khoảng cách tuân theo hệ lưới (thường 4pt / 8pt grid); nhóm thông tin liên quan gần nhau hơn nhóm không liên quan (Law of Proximity).
- **Căn lề & Auto Layout**: Các phần tử thẳng hàng, dùng Auto Layout hợp lý để dễ co giãn (responsive) và bàn giao dev.
- **Độ tương phản & Accessibility**:
  - Text thường đạt tương phản >= 4.5:1, text lớn/icon quan trọng >= 3:1.
  - Vùng chạm (touch target) trên mobile tối thiểu 44x44px (iOS) / 48x48dp (Android).

## 3. Design System & Handoff
- **Dùng đúng Token / Variable**: Màu sắc, border radius, spacing, typography có đang gắn biến của Design System không hay bị hardcode?
- **Tái sử dụng Component**: Các phần tử lặp lại (Button, Input, Card, Badge, Nav Bar) có dùng Component/Variant từ library chưa?
- **Đặt tên layer & Cấu trúc**: Tên frame/layer có dễ hiểu khi dev inspect (Dev Mode) không?

## 4. Định dạng báo cáo Audit
Trình bày gọn gàng theo 3 nhóm để Khoa dễ xử lý ngay:
1. **Điểm làm tốt** (1–3 ý ngắn).
2. **Cần ưu tiên sửa (High Impact)**: Các lỗi ảnh hưởng trực tiếp tới usability, clarity hoặc tính nhất quán.
3. **Gợi ý tối ưu thêm (Nice-to-have)**: Tinh chỉnh micro-copy, spacing, hoặc trạng thái mở rộng.
