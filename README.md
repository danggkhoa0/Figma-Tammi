# Des-Dev — Figma Workspace (Khoa)

Workspace quản lý tập trung các dự án thiết kế Figma & Design-to-Dev, chia theo nhóm dự án và tách rõ tài nguyên để dễ làm việc cùng trợ lý AI.

## Cấu trúc thư mục

```text
Des-Dev/
├── 01-viettel/                    # Nhóm dự án Viettel (mỗi dự án là 1 folder con riêng)
│   ├── README.md
│   └── tammi/                     # Dự án Tammi
│       ├── figma-links.md         # Link các file Figma (Design, FigJam, Design System...)
│       ├── source-code/           # Prototype code, HTML/React/CSS, handoff code
│       ├── assets/                # Hình ảnh, icon, logo, font, file export
│       ├── references/            # Moodboard, benchmark đối thủ, ảnh tham khảo UI
│       └── contents/              # Brief, PRD, UX writing, copywriting, ghi chú research
├── 02-personal/                   # Các dự án cá nhân / Side projects
│   ├── figma-links.md
│   ├── source-code/
│   ├── assets/
│   ├── references/
│   └── contents/
├── 03-portfolio/                  # Portfolio cá nhân & Case studies
│   ├── figma-links.md
│   ├── source-code/
│   ├── assets/
│   ├── references/
│   └── contents/
├── 04-freelance/                  # Nhóm dự án Freelance (tách từng folder dự án như 01-viettel/)
│   └── README.md
├── 05-shared-design-system/       # Design System dùng chung giữa các dự án
│   ├── figma-links.md
│   ├── tokens/                    # Design tokens (JSON/CSS: color, spacing, typography...)
│   ├── source-code/               # UI components dùng chung
│   ├── assets/                    # Shared icons, fonts, logos, illustrations
│   ├── references/                # Benchmark Design System tham khảo
│   └── contents/                  # Guidelines, tài liệu hướng dẫn sử dụng
└── _templates/
    └── project-template/          # Cấu trúc mẫu để nhân bản khi thêm dự án mới
```

## Cách thêm dự án mới
Khi cần tách thêm dự án trong `01-viettel/`, `02-personal/` hoặc `04-freelance/`, nhân bản thư mục `_templates/project-template/` vào nhóm tương ứng hoặc nhắn trợ lý: *"Tạo dự án mới `<tên-dự-án>` trong `01-viettel/`"*.
