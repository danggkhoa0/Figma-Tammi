/**
 * Cấu hình trung tâm cho 3D Diagonal Scroll Card Gallery.
 * Tinh chỉnh nhanh quỹ đạo, góc xoay, độ cong, tốc độ quán tính và dữ liệu dự án tại đây.
 */
export const CONFIG = {
  // Điểm điều khiển quỹ đạo bay CatmullRomCurve3 (dưới-trái -> chính giữa -> trên-phải)
  curvePoints: [
    { x: -8.5, y: -4.5, z: -2.2 },
    { x: 0.0, y: 0.0, z: 0.5 },
    { x: 8.5, y: 4.5, z: -2.2 },
  ],

  // Kích thước thẻ 3D tỷ lệ 16:9 và số lượng segment để uốn cong mượt
  cardWidth: 4.8,
  cardHeight: 2.7,
  widthSegments: 32,
  heightSegments: 16,

  // Khoảng cách theo thang t ∈ [0, 1] giữa các thẻ liên tiếp
  cardSpacing: 0.32,

  // Biên độ góc xoay (rad) ở hai đầu quỹ đạo
  rotationYMax: 0.35,
  rotationZMax: 0.25,
  rotationXMax: 0.025,

  // Khoảng phẳng trực diện quanh tâm t = 0.5 (smoothstep giữa inner và outer)
  centerFlatInner: 0.08,
  centerFlatOuter: 0.4,

  // Tỷ lệ thu phóng ở 2 đầu và ở chính giữa
  minScale: 0.85,
  maxScale: 1.0,

  // Hệ số quán tính cuộn (0.04 = rất êm, 0.12 = bám tay)
  lerpFactor: 0.08,

  // Độ cong bề mặt thẻ theo trục Z và độ dẻo khi cuộn nhanh
  curveStrength: 0.18,
  velocityBendStrength: 1.45,

  // Bo góc SDF (tỷ lệ theo chiều cao chuẩn hóa 1.0) và độ tối nhẹ các thẻ ngoài tâm
  cornerRadius: 0.055,
  edgeDimAmount: 0.34,

  // Chiều dài cuộn mỗi thẻ (px) dùng cho GSAP ScrollTrigger
  scrollPerCard: 600,

  // Mouse parallax camera
  parallaxAmplitude: 0.25,
  parallaxLerp: 0.065,

  // Thông số Camera & vùng render tối ưu
  cameraFov: 45,
  cameraZ: 7.5,
  visibleRange: {
    min: -0.15,
    max: 1.15,
  },
};

/**
 * Dữ liệu mẫu 8 dự án UXCamp (chạy ngay không phụ thuộc ảnh mạng).
 * Có thể thay `imageUrl` bằng đường dẫn ảnh thật (vd: '/images/project-1.jpg').
 */
export const PROJECTS = [
  {
    id: 'project-01',
    title: 'Tammi Health Companion',
    subtitle: 'Mobile Care Journey & Habit Tracker',
    tag: 'HealthTech • Mobile App',
    year: '2026',
    url: 'https://uxcamp.vn/projects/tammi-health',
    imageUrl: '',
    palette: ['#0E1E2B', '#184E77', '#52B69A'],
    avatars: [
      { name: 'Khoa Nguyễn', src: '/avatars/avatar-1.svg' },
      { name: 'Minh Anh', src: '/avatars/avatar-2.svg' },
      { name: 'Gia Bảo', src: '/avatars/avatar-3.svg' },
    ],
  },
  {
    id: 'project-02',
    title: 'VeloPay Smart Wallet',
    subtitle: 'Zero-Friction QR & Split Bill Flow',
    tag: 'FinTech • Product Design',
    year: '2026',
    url: 'https://uxcamp.vn/projects/velopay',
    imageUrl: '',
    palette: ['#18122B', '#443C68', '#F59E0B'],
    avatars: [
      { name: 'Thảo Vy', src: '/avatars/avatar-4.svg' },
      { name: 'Đức Thịnh', src: '/avatars/avatar-5.svg' },
    ],
  },
  {
    id: 'project-03',
    title: 'Saigon Metro Wayfinder',
    subtitle: 'Interactive Transit Map & Ticketing Kiosk',
    tag: 'Civic UX • Kiosk System',
    year: '2026',
    url: 'https://uxcamp.vn/projects/saigon-metro',
    imageUrl: '',
    palette: ['#0B2027', '#1F6F78', '#93E1D8'],
    avatars: [
      { name: 'Quang Huy', src: '/avatars/avatar-6.svg' },
      { name: 'Ngọc Linh', src: '/avatars/avatar-7.svg' },
      { name: 'Khoa Nguyễn', src: '/avatars/avatar-1.svg' },
      { name: 'Bảo Trân', src: '/avatars/avatar-8.svg' },
    ],
  },
  {
    id: 'project-04',
    title: 'Lumina Spatial Studio',
    subtitle: 'Collaborative Design Token Workbench',
    tag: 'Design Systems • Web App',
    year: '2026',
    url: 'https://uxcamp.vn/projects/lumina-studio',
    imageUrl: '',
    palette: ['#1E1418', '#7A2848', '#F472B6'],
    avatars: [{ name: 'Lan Phương', src: '/avatars/avatar-3.svg' }],
  },
  {
    id: 'project-05',
    title: 'Nông Sản Xanh Hub',
    subtitle: 'Farm-to-Table Supply Traceability',
    tag: 'AgriTech • B2B Dashboard',
    year: '2026',
    url: 'https://uxcamp.vn/projects/nong-san-xanh',
    imageUrl: '',
    palette: ['#0F2417', '#1E5631', '#A4DE02'],
    avatars: [
      { name: 'Hoàng Nam', src: '/avatars/avatar-2.svg' },
      { name: 'Thanh Tú', src: '/avatars/avatar-4.svg' },
      { name: 'Minh Khoa', src: '/avatars/avatar-5.svg' },
    ],
  },
  {
    id: 'project-06',
    title: 'Kinesis Audio Space',
    subtitle: 'Spatial Soundscape & Focus Timer',
    tag: 'Audio UX • macOS Client',
    year: '2026',
    url: 'https://uxcamp.vn/projects/kinesis-audio',
    imageUrl: '',
    palette: ['#111827', '#3730A3', '#38BDF8'],
    avatars: [
      { name: 'Hải Đăng', src: '/avatars/avatar-7.svg' },
      { name: 'Khánh Ngọc', src: '/avatars/avatar-6.svg' },
    ],
  },
  {
    id: 'project-07',
    title: 'Bếp Nhà Co-Cook',
    subtitle: 'Hands-Free Voice Recipe Assistant',
    tag: 'Consumer • Voice & Tablet',
    year: '2026',
    url: 'https://uxcamp.vn/projects/bep-nha',
    imageUrl: '',
    palette: ['#2B140C', '#9A3412', '#FDBA74'],
    avatars: [
      { name: 'Mai Chi', src: '/avatars/avatar-8.svg' },
      { name: 'Trung Kiên', src: '/avatars/avatar-1.svg' },
      { name: 'Phương Thảo', src: '/avatars/avatar-4.svg' },
      { name: 'Tuấn Anh', src: '/avatars/avatar-5.svg' },
    ],
  },
  {
    id: 'project-08',
    title: 'UXCamp 2026 Archive',
    subtitle: 'Community Showcase & Speaker Notes',
    tag: 'Editorial • 3D WebGL',
    year: '2026',
    url: 'https://uxcamp.vn/projects/uxcamp-archive',
    imageUrl: '',
    palette: ['#171717', '#3F3F46', '#E5E5E5'],
    avatars: [
      { name: 'Ban Tổ Chức', src: '/avatars/avatar-3.svg' },
      { name: 'Khoa Nguyễn', src: '/avatars/avatar-2.svg' },
    ],
  },
];
