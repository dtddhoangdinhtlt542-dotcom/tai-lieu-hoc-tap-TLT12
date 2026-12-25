/**
 * Bài tập môn TOÁN (TLT12)
 * Hỗ trợ 3 dạng câu hỏi chuẩn THPTQG:
 *  - type: 'mcq'   (4 lựa chọn A, B, C, D) -> answer: 0 | 1 | 2 | 3 (hoặc 'A'..'D')
 *  - type: 'tf'    (Đúng / Sai 4 ý a, b, c, d) -> statements: [{ text, answer: true|false }]
 *  - type: 'short' (Trả lời ngắn) -> answer: '2.5' (hỗ trợ cả dấu . và ,)
 *
 * Ví dụ:
 * window.TLT12_EXERCISES.toan = [
 *   {
 *     id: 'toan-1',
 *     type: 'mcq',
 *     topic: 'Hàm số',
 *     question: 'Đạo hàm của $y = x^3$ là:',
 *     options: ['$x^2$', '$3x^2$', '$3x$', '$x^4/4$'],
 *     answer: 1,
 *     explanation: 'Áp dụng $(x^n)\' = n x^{n-1}$.',
 *   },
 * ];
 */
window.TLT12_EXERCISES.toan = [];
