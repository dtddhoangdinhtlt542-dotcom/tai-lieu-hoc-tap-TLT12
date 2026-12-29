/**
 * Danh sách 6 môn học chính của TLT12.
 * Hệ thống tự khởi tạo kho bài tập và kho công thức trống cho từng môn.
 * Sau này bạn chỉ cần dán dữ liệu vào:
 *   - data/bai-tap/<id>.js
 *   - data/cong-thuc/<id>.js
 */
window.TLT12_SUBJECTS = [
  {
    id: 'toan',
    name: 'Toán',
    fullName: 'Toán học lớp 12',
    icon: 'math',
    colorClass: 'subj-toan',
  },
  {
    id: 'li',
    name: 'Lí',
    fullName: 'Vật lí lớp 12',
    icon: 'physics',
    colorClass: 'subj-li',
  },
  {
    id: 'su',
    name: 'Sử',
    fullName: 'Lịch sử lớp 12',
    icon: 'history',
    colorClass: 'subj-su',
  },
  {
    id: 'sinh',
    name: 'Sinh',
    fullName: 'Sinh học lớp 12',
    icon: 'biology',
    colorClass: 'subj-sinh',
  },
  {
    id: 'ktpl',
    name: 'KTPL',
    fullName: 'Giáo dục Kinh tế & Pháp luật',
    icon: 'law',
    colorClass: 'subj-ktpl',
  },
  {
    id: 'diali',
    name: 'Địa lí',
    fullName: 'Địa lí lớp 12',
    icon: 'geo',
    colorClass: 'subj-diali',
  },
  {
    id: 'congnghe',
    name: 'Công nghệ',
    fullName: 'Công nghệ lớp 12',
    icon: 'tech',
    colorClass: 'subj-congnghe',
  },
];

window.TLT12_EXERCISES = window.TLT12_EXERCISES || {};
window.TLT12_FORMULAS = window.TLT12_FORMULAS || {};
