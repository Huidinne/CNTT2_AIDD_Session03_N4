// ===== Mã nền (có sẵn, KHÔNG sửa) =====
// Hai yêu cầu của Nam ở Lesson 02 (minh họa), để chạy thử: node script.js
const draftRequest = `Thêm phần việc sắp đến hạn vào báo cáo tuần, để chiều thứ Sáu
chị Linh nhắc người phụ trách trước khi trễ.
Chỉ tính việc chưa xong, hạn từ thứ Bảy đến hết thứ Hai.
Mỗi dòng ghi tên việc, người phụ trách và ngày hạn.`;
const framedRequest = `Mục tiêu: Thêm phần "Sắp đến hạn" vào báo cáo tuần, để chiều thứ Sáu
chị Linh nhắc người phụ trách trước khi trễ. Chỉ tính việc chưa xong,
hạn từ thứ Bảy 12/12 đến hết thứ Hai 14/12; mỗi dòng: tên việc ·
người phụ trách · ngày hạn.
Bối cảnh: Báo cáo do src/report.js tạo. Chị Linh dán báo cáo vào bảng
tính; bảng tính đọc số sau dấu hai chấm ở các dòng Tổng số việc,
Đã xong, Quá hạn.
Ràng buộc: Chỉ sửa src/report.js. Giữ nguyên bốn dòng đầu (bảng tính
đọc chúng). Không sửa test/report.test.js, không cài thêm gói.
Tiêu chí hoàn thành:
- node src/app.js 2026-12-11: phần "Sắp đến hạn" đúng một dòng
  "- Chuẩn bị demo · Bình · 14/12"; bốn dòng đầu vẫn là "Báo cáo tuần
  đến 11/12/2026", "Tổng số việc: 7", "Đã xong: 1", "Quá hạn: 4".
- npm test: # pass 4, # fail 0.
- git status --short test/: không in gì.`;
// ===== HẾT MÃ NỀN =====

// ===== BÀI LÀM: N4. Soát yêu cầu theo khung bốn phần =====
// reviewRequest(text)
//   Đầu vào: text - đoạn yêu cầu, mỗi phần bắt đầu bằng nhãn ở đầu dòng ("Mục tiêu:", "Bối cảnh:", ...).
//   Đầu ra:  { missing, weak, ready } theo quy tắc trong đề.
const SECTIONS = ['Mục tiêu', 'Bối cảnh', 'Ràng buộc', 'Tiêu chí hoàn thành'];

// Tách văn bản thành các phần: { 'Mục tiêu': 'nội dung', ... }; phần không có nhãn thì không có khóa.
function splitSections(text) {
  const sections = {};
  let current = null;
  for (const rawLine of String(text).split(/\r?\n/)) {
    const line = rawLine.trim();
    const label = SECTIONS.find(name => line.startsWith(name + ':'));
    if (label) {
      current = label;
      sections[current] = (sections[current] ?? '') + line.slice(label.length + 1) + '\n';
    } else if (current) {
      sections[current] += line + '\n';
    }
  }
  return sections;
}

// "để" là một từ riêng (không dính chữ cái/chữ số hai bên), không phân biệt hoa thường.
const HAS_REASON = /(^|[^\p{L}\p{N}_])để(?![\p{L}\p{N}_])/iu;
// Tên tệp .js hoặc .json, ví dụ src/report.js, package.json.
const HAS_FILE = /[\p{L}\p{N}_-]\.(js|json)(?![\p{L}\p{N}_])/iu;
const VAGUE = ['linh tinh', 'cẩn thận', 'cho đẹp'];
// Lệnh bắt đầu bằng "node ", "npm ", "git ".
const HAS_COMMAND = /(^|[^\p{L}\p{N}_])(node|npm|git) /u;

const CHECKS = {
  'Mục tiêu': body => HAS_REASON.test(body),
  'Bối cảnh': () => true,
  'Ràng buộc': body => HAS_FILE.test(body) && !VAGUE.some(p => body.toLowerCase().includes(p)),
  'Tiêu chí hoàn thành': body => HAS_COMMAND.test(body),
};

function reviewRequest(text) {
  const sections = splitSections(text);
  const missing = [];
  const weak = [];
  for (const name of SECTIONS) {
    const body = (sections[name] ?? '').trim();
    if (!body) missing.push(name);
    else if (!CHECKS[name](body)) weak.push(name);
  }
  return { missing, weak, ready: missing.length === 0 && weak.length === 0 };
}

module.exports = { draftRequest, framedRequest, reviewRequest };

if (require.main === module) {
  console.log(reviewRequest(draftRequest));
  console.log(reviewRequest(framedRequest));
}
