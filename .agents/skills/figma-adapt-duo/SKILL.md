---
name: figma-adapt-duo
description: >-
  Adapt trực tiếp các màn Figma sang iPhone Duo của Tammi. Dùng khi Khoa yêu cầu
  adapt Duo, kiểm tra hoặc căn Header theo nội dung, chỉnh Overlay hoặc nút Close
  trên Duo, hay chỉ gửi hai link Figma Design (mẫu nguồn, nơi làm), kể cả hai URL
  trần không kèm lời. Tự tìm UI tham chiếu, dùng Component sẵn có và kiểm tra
  ba layout Outer, Inner Landscape, Inner Portrait. Ưu tiên yêu cầu khác nếu có.
---

# Adapt màn Tammi sang Duo

## Nhận yêu cầu

- Dùng cùng `figma-design-assistant` và các skill Figma theo AGENTS.md, gồm `figma-use` và `figma-generate-design` khi dựng UI.
- Với hai link trần, lấy **link 1 làm nguồn** và **link 2 làm đích**. Đọc URL thực trong Markdown, bỏ phần hiển thị lặp lại, chuẩn hóa `node-id` và giữ đúng `fileKey` của từng link. Nếu Khoa ghi nhãn, làm theo nhãn. Nếu có thêm link UI tham chiếu, dùng link đó để học quy tắc.
- Hai link đủ để bắt đầu adapt khi xác định được nguồn và đích Tammi Duo. Không yêu cầu thêm link Design System, link mẫu Duo hay nhắc lại ba kích thước. Chỉ hỏi điều còn thiếu nếu sau khi đọc file vẫn không xác định được nơi ghi hoặc phạm vi. Khi Khoa yêu cầu review, so sánh hay chỉ xem, chỉ đọc.
- Chỉ dẫn cụ thể về theme, màn, layout hay vị trí của Khoa luôn ưu tiên hơn các mặc định dưới đây.

## Đọc và chọn màn

1. Đọc metadata và screenshot của cả hai node. Xác nhận vai trò qua tên file, page, section, các Frame lân cận và kích thước. Nếu hai link trỏ cùng node, vai trò bị đảo hoặc đích không rõ là Duo, xác minh trước khi ghi. Tôn trọng chính xác phạm vi link, kể cả khi nguồn chỉ là một Frame hoặc Instance.
2. Lập danh sách màn nguồn theo thứ tự flow, gồm Frame và Instance cấp màn hình. Mặc định lấy **Light**. Đối chiếu theme, ảnh render và opacity của cả màn. Bỏ màn Dark, màn ẩn, màn được làm mờ để loại khỏi scope, connector và Component phụ. Giữ màn Light có scrim, Dialog, Bottom Sheet, preview camera tối hay CTA Disabled. Giữ các state hoặc vị trí khác nhau dù hình giống nhau.
3. Tìm mẫu cùng chức năng trong section đích trước, rồi đến các flow Duo đã hoàn thiện gần đó và page cùng tính năng. Kiểm tra Component, Variant, slot, override, Variable, text style và hiệu ứng thực tế trước khi dựng. Dùng `get_variable_defs`, `get_libraries` và tra Design System khi cần. Không cần Khoa gửi link thứ ba.

## Dựng tại đích

Dùng quy tắc trong file hiện tại. Khi thiếu mẫu, tham khảo [flow Meeting Duo đã adapt](https://www.figma.com/design/ogj8jhC9VtDE5tLgTi1b6e/Iphone-Duo---Tammi?node-id=3653-646216) nếu có quyền đọc. Đây là mốc tham chiếu, chỉ ghi vào đích Khoa gửi lần này.

| Layout | Khung thường dùng | Cách chọn bố cục |
| --- | --- | --- |
| Outer | 466 × 678 | Nội dung 382 px, Pane controls 84 px bên phải. Dùng Duo Header và Back trên thanh bên. |
| Inner Landscape | 951 × 669 | Nội dung 867 px và Pane controls 84 px. Với flow danh sách hai pane, tham khảo 367 + 500 px. Dùng pane phải cho chi tiết hoặc Splash Screen theo mẫu. Với tác vụ toàn màn, tận dụng chiều ngang, ví dụ đặt camera và thông tin cạnh nhau. |
| Inner Portrait | 669 × 951 | Status bar - Inner Portrait 88 px tích hợp Back và tiêu đề, nội dung một cột phía dưới. |

- Gắn **đúng 1 Layout Grid** vào Frame gốc của mỗi màn Duo tạo mới theo quy tắc trong `figma-design-assistant`. Chọn Grid Style hoặc grid mẫu riêng cho **Outer**, **Inner Landscape** và **Inner Portrait** ở file đích. Nếu nhân bản, giữ grid đã đúng hoặc thay grid sai trên bản mới. Khi thiếu mẫu, căn grid theo vùng nội dung thực tế, tính cả phần dành cho Pane controls ở Outer và Inner Landscape.
- Dùng lại Instance và Auto Layout của mẫu, giữ liên kết library, nội dung, dữ liệu và trạng thái từ nguồn. Thay thanh hệ thống iPhone bằng điều hướng Duo. Không nhân đôi Back, status bar hoặc home indicator.
- Cho thẻ, ô nhập và nút co giãn theo pane. Kiểm tra cả layer con còn `FIXED`. Tách vùng cuộn khỏi CTA cố định khi cần. Giữ dữ liệu nhất quán giữa màn nền và overlay.
- Đối chiếu từng **màn nguồn × layout** với nội dung đã có bằng tên, state, kích thước và screenshot. Tận dụng bản đã đúng, bổ sung phần thiếu. Khi nhận lại cùng cặp link hoặc sau lỗi ghi, đọc lại đích trước khi thử tiếp để tránh nhân đôi.
- Tạo bản adapt mới trong khoảng trống ở đúng nhóm layout. Giữ thứ tự flow, nhãn UC và quy ước tên trong file. Xuống hàng nếu cần. Bảo toàn nguồn, mẫu, Master Component và các màn Khoa đã sửa. Áp dụng quy tắc xác nhận trong AGENTS.md nếu cần sửa lớn, thay đổi hàng loạt hoặc xóa layer.

## Căn Header theo nội dung và nhắc Khoa

- Khi dựng, sửa hoặc review màn Duo, kiểm tra cả khung Header và các layer bên trong so với khối nội dung ngay dưới. Với cuộc gọi nhóm và Meeting, đối chiếu [Header call Group Khoa đã căn](https://www.figma.com/design/ogj8jhC9VtDE5tLgTi1b6e/Iphone-Duo---Tammi?node-id=2841-260334). Tìm theo Main Component, Variant và cấu trúc thực tế, kể cả khi Instance đã đổi tên.
- Với Header liền khối nội dung, đo trong cùng hệ tọa độ. Mép dưới Header phải trùng mép trên **khung nội dung**, trước padding của khung. Kiểm tra cả khoảng hở và phần lấn dù nhìn ảnh không thấy. Phân biệt với Header nổi trên video, Header có khoảng cách chủ ý hoặc bố cục khác.
- Ưu tiên chiều cao Hug contents. Kiểm tra padding thừa ở wrapper, Title, Status bar và kích thước Fixed trong các lớp con. Giữ chiều rộng và inset đúng với Pane controls. Không kéo lưới, cắt chữ hay che badge để bù sai lệch. Giữ nguyên liên kết Instance, tiêu đề, thời lượng, số đếm và trạng thái.
- Trong mẫu Call Group hiện tại, Outer và Inner Landscape có wrapper padding dưới 0, Header cao 82 px, lưới tự có padding trên 8 px. Inner Portrait có Status bar 88 px và lưới bắt đầu ở y = 174 px, giữ khoảng thở trên lưới trong Header. Đo lại theo từng layout, nội dung và tỷ lệ thực tế trước khi áp dụng các số này.
- Kiểm tra lại sau khi đổi Variant, thay nội dung hoặc resize, kể cả màn có Overlay. So sánh tọa độ và screenshot, kiểm tra badge bám đúng icon. Nếu phát hiện lệch, chủ động nhắc Khoa vị trí và mức lệch. Sửa phần thuộc phạm vi được giao rồi đo lại. Khi bàn giao, nêu rõ màn còn lệch hoặc chưa xác minh, kèm link, layout và lý do. Nếu chỉ review hoặc phát hiện ngoài phạm vi, báo để Khoa biết và giữ nguyên màn đó.

## Overlay và nút Close trên Duo

- Khi tạo hoặc sửa màn có Overlay, đối chiếu [mẫu Cuộc gọi](https://www.figma.com/design/ogj8jhC9VtDE5tLgTi1b6e/Iphone-Duo---Tammi?node-id=997-199479) và [Component Set Overlay](https://www.figma.com/design/ogj8jhC9VtDE5tLgTi1b6e/Iphone-Duo---Tammi?node-id=1221-229297). Tìm Instance trong mẫu, kiểm tra Main Component và tên Variant hiện hành. Nếu làm ở file khác, tìm cùng Component trong library của đích.
- Dùng Instance gốc của `Overlay` để có thể chuyển layout qua `Property 1`. Chọn `Outter` cho Outer (đúng chính tả trong file), `Inner Landscape` hoặc `Inner Portrait`. Giữ liên kết Component và dùng chính `Background Overlay` bên trong để phủ cả màn, gồm cả Pane controls hoặc Status bar. Tránh tạo thêm scrim hay thay Instance bằng Frame tự dựng.
- Đặt đúng nội dung của từng state vào slot `Content Div`, thay nội dung mẫu. Giữ Auto Layout và căn đáy. Outer thường dùng Fill theo chiều ngang. Với Inner, căn giữa và điều chỉnh theo mẫu cùng flow, độ dài nội dung và vùng khả dụng. Ví dụ, sheet cuộc gọi nhóm rộng 550 px trên cả hai Inner dù Variant Landscape mặc định rộng 660 px. Kiểm tra chiều cao, vùng cuộn và CTA khi đổi Variant.
- Khi sheet có nút Close, mặc định dùng lại Instance `Buttons` với `Type=Symbol` 48 × 48 và icon `close` 24 × 24 từ Header của **sheet đang hiện** trong mẫu. Giữ nền Glass, shadow, Token và icon override. Căn phải, thẳng hàng với tiêu đề trên cả ba layout. Giữ nguyên cách đóng của sheet chỉ có Grabber.
- Sau khi đổi layout, xác minh lại Variant, nội dung slot, vùng phủ nền, nút Close và trạng thái tương tác trên từng màn. Chỉ sửa Instance ở đích, giữ nguyên Component gốc.

## Kiểm tra và bàn giao

Sau khi đổi Variant hoặc resize, đọc `layoutGrids` của từng màn mới để kiểm tra có đúng 1 grid và khớp layout Duo tương ứng.

Sau mỗi lần ghi, gọi `get_screenshot` cho kết quả, tự sửa lỗi rồi chụp lại. Nếu node mới chưa hiện, xác minh ID qua metadata và thử chụp lại trước khi cân nhắc tạo thêm. Rà chữ dài, lề, vùng cuộn, CTA, overlay, font và Token. Kiểm tra toàn section để phát hiện màn thiếu, trùng, đè nhau hoặc vượt biên.

Trả lời ngắn bằng tiếng Việt, kèm link đích và link đại diện từng layout. Phân biệt số màn nguồn, bản tạo mới và bản tận dụng. Nêu ngoại lệ, giả định quan trọng hoặc phần chưa xác minh.
