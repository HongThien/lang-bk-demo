// KHO HÌNH — MẢNG QUÁI VẬT VÀ BOSS. Luật: PHONG-CACH.md.
// Chưa có gì của file này được ../main.js nhập.
// Quái của Làng BK là quái NGHỊCH, không đáng sợ: không máu, không xương sọ, không kinh dị. Học sinh lớp 4–9 nhìn phải thấy buồn cười hoặc ngầu.
// Quái đặt ở gốc toạ độ, chân chạm y = 0, MẶT hướng +z. Mỗi con khai báo:
//   he  : 'rung' | 'bien' | 'lua' | 'bang' | 'bong-dem' | 'may-moc' | 'sa-mac'
//   co  : 'nho' (cao 0,8–1,4 · ≤ 250 tam giác) | 'vua' (cao 1,8–2,6 · ≤ 400) | 'boss' (cao 4–7 · ≤ 1.200)
//   cao, nganSach (theo cỡ, trang xem kho đọc trường này)
//   bay : true nếu con đó lơ lửng (phần thấp nhất không chạm đất) · diemYeu: [x, y, z] chỗ đánh của boss
// Đồ đánh quái: nhom 'do-danh', dựng đứng tại gốc, cán ở dưới.
// Vẽ tách bạch từng phần (thân, đầu, tay, chân, đồ đội) bằng các đoạn code riêng có ghi chú, để sau này làm chuyển động.
// CẦN THÊM Ở LÕI: các hàm ở khối "HÀM TẠM" ngay dưới (chép từ trang-tri.js, thêm GAI nón nối hai điểm · CAU cầu 80 mặt · TRUM trụ mặt trước phẳng · DIAZ đĩa đứng · MAT mắt to · MAY mày cau).
//   MAT và MAY lấy hướng liếc / hướng cau theo dấu của x ⇒ con có đầu lệch khỏi trục giữa (quai-sau-bong) phải viết mày bằng HOPX; bản ở lõi nên nhận thêm tâm mặt.
import * as THREE from 'three'
import { BOX, CYL, BALL, THEM, MAU } from './loi.js'

// ── HÀM TẠM (chờ đưa vào lõi) ──
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _q = new THREE.Quaternion(), _Y = new THREE.Vector3(0, 1, 0)
const _huong = (g, a, b) => { _a.set(a[0], a[1], a[2]); _b.set(b[0], b[1], b[2]); _q.setFromUnitVectors(_Y, _b.sub(_a).normalize()); g.applyQuaternion(_q); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); return g }
const _dai = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])
// hộp xoay tự do: xoay quanh x (rx) rồi z (rz) rồi trục đứng (ry); (x, y, z) là tâm — 12 tam giác
const HOPX = (P, w, h, d, x, y, z, col, rx = 0, rz = 0, ry = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col) }
// thanh nối điểm a → b, dày t. seg = 0: thanh vuông (12 tam giác); seg > 0: ống tròn seg cạnh hở hai đầu (2 × seg)
const THANH = (P, a, b, t, col, seg = 0) => THEM(P, _huong(seg ? new THREE.CylinderGeometry(t / 2, t / 2, _dai(a, b), seg, 1, true) : new THREE.BoxGeometry(t, _dai(a, b), t), a, b), col)
// gai / sừng / móng: nón có tâm đáy ở a, mũi nhọn ở b, bán kính đáy r (2 × seg tam giác)
const GAI = (P, a, b, r, col, seg = 5) => THEM(P, _huong(new THREE.CylinderGeometry(0, r, _dai(a, b), seg), a, b), col)
// cột đứng hở hai đầu, đáy ở y0 (2 × seg tam giác) — chỉ dùng khi đầu cột có thứ khác che
const COT = (P, r, h, x, y0, z, col, seg = 6, rTren = r) => { const g = new THREE.CylinderGeometry(rTren, r, h, seg, 1, true); g.translate(x, y0 + h / 2, z); THEM(P, g, col) }
// trụ nằm ngang, trục theo 'x' hoặc 'z'; (x, y, z) là tâm; ho = true thì hở hai đầu
const TRUN = (P, r, L, x, y, z, col, seg = 6, truc = 'x', ho = false, r2 = r) => { const g = new THREE.CylinderGeometry(r2, r, L, seg, 1, ho); if (truc === 'x') g.rotateZ(-Math.PI / 2); else g.rotateX(Math.PI / 2); g.translate(x, y, z); THEM(P, g, col) }
// trụ đứng xoay nửa cạnh để có MẶT PHẲNG hướng +z (CYL của lõi có CẠNH hướng +z); (x, y, z) là tâm
const TRUM = (P, rt, rb, h, x, y, z, col, seg = 8) => { const g = new THREE.CylinderGeometry(rt, rb, h, seg); g.rotateY(Math.PI / seg); g.translate(x, y, z); THEM(P, g, col) }
// nón đứng, đáy ở y0 (2 × seg tam giác)
const NON = (P, r, h, x, y0, z, col, seg = 6) => CYL(P, 0, r, h, x, y0 + h / 2, z, col, seg)
// vòm nửa cầu không đáy, đáy vòm ở y0 (3 × seg tam giác)
const VOM = (P, r, x, y0, z, col, seg = 6, sy = 1, sx = 1, sz = 1) => { const g = new THREE.SphereGeometry(r, seg, 2, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(sx, sy, sz); g.translate(x, y0, z); THEM(P, g, col) }
// hạt 8 mặt — 8 tam giác
const HAT = (P, r, x, y, z, col, sx = 1, sy = 1, sz = 1) => { const g = new THREE.OctahedronGeometry(r, 0); g.scale(sx, sy, sz); g.translate(x, y, z); THEM(P, g, col) }
// cầu 80 mặt cho thân to (BALL của lõi là 20 mặt)
const CAU = (P, r, x, y, z, col, sx = 1, sy = 1, sz = 1) => { const g = new THREE.IcosahedronGeometry(r, 1); g.scale(sx, sy, sz); g.translate(x, y, z); THEM(P, g, col) }
// đĩa phẳng nằm ngang nhìn từ trên · đĩa đứng nhìn từ +z (seg tam giác)
const DIA = (P, r, x, y, z, col, seg = 8) => { const g = new THREE.CircleGeometry(r, seg); g.rotateX(-Math.PI / 2); g.translate(x, y, z); THEM(P, g, col) }
const DIAZ = (P, r, x, y, z, col, seg = 8) => { const g = new THREE.CircleGeometry(r, seg); g.translate(x, y, z); THEM(P, g, col) }
// vòng xuyến: nam = true thì nằm ngang, không thì dựng đứng nhìn từ +z (6 × seg tam giác)
const VONG = (P, R, t, x, y, z, col, seg = 8, nam = false) => { const g = new THREE.TorusGeometry(R, t, 3, seg); if (nam) g.rotateX(Math.PI / 2); g.translate(x, y, z); THEM(P, g, col) }
// hình phẳng đùn dày: pts = [[x, y], …] trong mặt đứng XY, dày `day` theo z; ry xoay quanh trục đứng
const DUN = (P, pts, day, x, y, z, col, ry = 0) => {
  const s = new THREE.Shape(); pts.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]))); s.closePath()
  const g = new THREE.ExtrudeGeometry(s, { depth: day, bevelEnabled: false }); g.translate(0, 0, -day / 2); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col)
}
const SAO = (R) => Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.45 : R; return [r * Math.cos(a), r * Math.sin(a)] })
const XOAY = (pts, a, k = 1) => pts.map((p) => [(p[0] * Math.cos(a) - p[1] * Math.sin(a)) * k, (p[0] * Math.sin(a) + p[1] * Math.cos(a)) * k])

// ── màu ──
const KEM = MAU.kem, DEN = MAU.den, VANG = MAU.vang, SANG = MAU.denVang, HONG = '#ff8fab', LUOI = '#c0566b'
// mỗi hệ một bảng màu, nhìn là biết hệ
const R = { la: '#5fb869', laDam: '#3f8a4b', laNhat: '#a8dd8c', go: '#8a5a3c', goDam: '#6b4226', goNhat: '#c98b5e', do: '#e5484d' }                 // rừng: xanh lá + nâu gỗ
const B = { xanh: '#3f7cac', ngoc: '#5fc4c0', nhat: '#9be0e8', sanHo: '#ff7b54', cat: '#f6e7b8', vo: '#f7b9a0', hong: '#ffb3c7' } // biển: ngọc + san hô + cát
const L = { do: '#e5484d', doDam: '#b5343a', cam: '#ff8f3f', vang: '#ffd23f', nong: '#ffb703', than: '#4a3b3b', thanNhat: '#6b5555', da: '#7a5148', bung: '#ffe08a', la: '#5fb869', ngoc: '#7de3e1' } // lửa: đỏ + cam + vàng + than
const G = { bang: '#bfe8f5', dam: '#6ec1e4', sau: '#3f8fc4', tuyet: '#f4fbff', tim: '#b9a8f0', cam: '#ff8f3f', do: '#e5484d', go: '#8a5a3c', que: '#e0b98a' }                                    // băng: trắng tuyết + xanh băng
const D = { dem: '#3b2f63', tim: '#6a4fb3', nhat: '#a48be0', sao: '#ffe28a', trang: '#f4f1ff', xanh: '#7de3e1', may: '#5d5590', mayDam: '#453c75', ho: '#f0c95c', hong: '#ff8fab' }                    // bóng đêm: tím than + vàng trăng sao
const M = { thep: '#9aa7b8', dam: '#5c6b80', sang: '#d5dde8', vang: '#ffc533', do: '#e5484d', den: '#7de3e1', cam: '#ff8f3f', xanh: '#3f7cac', man: '#1f3a4d', la: '#5fb869' }                         // máy móc: thép xám + vàng cảnh báo + đèn xanh lơ
const SM = { cat: '#f6e7b8', catDam: '#ead698', dat: '#dcb98c', nung: '#c9744a', nungDam: '#9c5433', xr: '#4fa878', xrDam: '#3d8a61', vai: '#f1e6cf', vaiDam: '#c9b891', da: '#e2b866', daDam: '#c99a4a', lam: '#2f6fb3', do: '#e5484d', vang: '#ffd23f', bo: '#3d4f8f', boNhat: '#8ea2ea' } // sa mạc: cát + đất nung + xương rồng + vàng và lam

// ── mặt ──
// mắt to nhìn về +z: tròng kem, con ngươi đen hơi liếc vào trong, đốm sáng. (x, y, z) = tâm mắt; s = bề ngang; d = độ dày nhô ra
const MAT = (P, x, y, z, s = 0.22, trong = KEM, nguoi = DEN, dom = true, d = 0) => {
  const k = x > 0 ? -1 : x < 0 ? 1 : 0; d = d || Math.max(0.06, s * 0.3)
  BOX(P, s, s * 1.2, d, x, y, z, trong); BOX(P, s * 0.5, s * 0.66, d, x + k * s * 0.12, y - s * 0.1, z + d * 0.25, nguoi)
  if (dom) BOX(P, s * 0.2, s * 0.2, d, x + k * s * 0.12 + s * 0.12, y + s * 0.1, z + d * 0.4, KEM)
}
// mày cau kiểu nghịch: đầu trong thấp hơn đầu ngoài
const MAY = (P, x, y, z, s = 0.26, col = DEN, doc = 0.35) => HOPX(P, s, s * 0.24, Math.max(0.07, s * 0.25), x, y, z, col, 0, Math.sign(x) * doc)

export const NGAN_SACH = 1200

// ════════ HỆ RỪNG ════════
const LA_PTS = [[0, -0.55], [0.4, -0.2], [0.44, 0.18], [0, 0.55], [-0.44, 0.18], [-0.4, -0.2]]
const RUNG = [
  {
    ma: 'quai-nam-quay', ten: 'Nấm Quậy', he: 'rung', co: 'nho', cao: 1.15, rong: 3, nganSach: 250,
    ve: (P, o) => {
      const mu = o.mau || o.pick(['#e5484d', '#a48be0', '#ff8f3f'])
      CYL(P, 0.34, 0.42, 0.6, 0, 0.42, 0, MAU.kem, 8)                                   // thân
      for (const s of [-1, 1]) BOX(P, 0.2, 0.14, 0.3, s * 0.2, 0.07, 0.05, '#8a5a3c')   // chân
      CYL(P, 0.2, 0.75, 0.45, 0, 0.92, 0, mu, 8)                                        // mũ nấm
      for (const [x, y, z] of [[0.3, 0.98, 0.3], [-0.35, 0.92, 0.2], [0, 1.1, -0.1], [0.2, 0.9, -0.45]]) BALL(P, 0.1, x, y, z, MAU.kem)
      for (const s of [-1, 1]) { BOX(P, 0.1, 0.16, 0.04, s * 0.15, 0.5, 0.4, MAU.den); BOX(P, 0.16, 0.05, 0.04, s * 0.15, 0.62, 0.41, MAU.den) } // mắt + mày cau
      BOX(P, 0.16, 0.05, 0.04, 0, 0.32, 0.41, '#c0566b')                                // miệng
    },
  },
  {
    ma: 'quai-sau-bong', ten: 'Sâu Bông', he: 'rung', co: 'nho', cao: 1.4, rong: 3, nganSach: 250,
    ve: (P, o) => {
      const mau = o.mau || o.pick([R.la, '#9fd67e', '#d4e157']), hx = -0.5
      // thân: bốn đốt uốn hình sóng sang ngang (nhìn chính diện thấy đủ cả con), đuôi nhọn
      BALL(P, 0.3, -0.3, 0.48, 0, R.laNhat); BALL(P, 0.3, 0.02, 0.26, 0, mau); BALL(P, 0.3, 0.4, 0.5, 0, R.laNhat); BALL(P, 0.26, 0.74, 0.23, 0, mau)
      GAI(P, [0.9, 0.3, 0], [1.1, 0.52, 0], 0.1, VANG, 3)
      // chùm lông trên lưng, đốm
      HAT(P, 0.09, 0.4, 0.82, 0, VANG); HAT(P, 0.08, 0.76, 0.5, 0, VANG); HAT(P, 0.07, 0.04, 0.3, 0.27, R.laDam, 1, 1, 0.5)
      // đầu ngẩng cao
      BALL(P, 0.34, hx, 0.9, 0.12, mau)
      // râu
      for (const s of [-1, 1]) { THANH(P, [hx + s * 0.12, 1.14, 0.12], [hx + s * 0.25, 1.32, 0.18], 0.04, R.goDam, 3); HAT(P, 0.06, hx + s * 0.26, 1.34, 0.18, HONG) }
      // mắt liếc về phía thân, mày, miệng
      for (const s of [-1, 1]) { MAT(P, hx + s * 0.14, 0.95, 0.42, 0.18, KEM, DEN, false); HOPX(P, 0.2, 0.05, 0.07, hx + s * 0.14, 1.1, 0.42, R.goDam, 0, s * 0.35) }
      BOX(P, 0.18, 0.05, 0.06, hx, 0.76, 0.42, LUOI)
    },
  },
  {
    ma: 'quai-la-luon', ten: 'Lá Lượn', he: 'rung', co: 'nho', cao: 1.4, rong: 3, nganSach: 250, bay: true,
    ve: (P, o) => {
      const mau = o.mau || o.pick([R.la, '#ffb703', '#ff7b54'])
      // thân: chiếc lá dựng đứng
      DUN(P, LA_PTS, 0.26, 0, 0.85, 0, mau); BOX(P, 0.05, 0.3, 0.28, 0, 1.24, 0, R.goDam)
      // cuống (đuôi)
      THANH(P, [0, 0.36, 0], [0.16, 0.06, -0.08], 0.07, R.goDam)
      // cánh: hai lá nhỏ hai bên
      for (const s of [-1, 1]) DUN(P, XOAY(LA_PTS.map((p) => [p[1], p[0]]), s * 0.45, 0.6), 0.08, s * 0.68, 0.98, -0.04, R.laNhat)
      // mắt, mày, miệng lè lưỡi
      for (const s of [-1, 1]) { MAT(P, s * 0.17, 0.9, 0.14, 0.2); MAY(P, s * 0.17, 1.09, 0.15, 0.24) }
      BOX(P, 0.22, 0.07, 0.06, 0, 0.64, 0.14, DEN); BOX(P, 0.1, 0.12, 0.06, 0.03, 0.58, 0.15, HONG)
    },
  },
  {
    ma: 'quai-qua-thong', ten: 'Quả Thông Lì', he: 'rung', co: 'nho', cao: 1.4, rong: 3, nganSach: 250,
    ve: (P, o) => {
      const mau = o.mau || o.pick([R.go, '#a8763f', '#7a5530'])
      // chân
      for (const s of [-1, 1]) BOX(P, 0.18, 0.2, 0.26, s * 0.17, 0.1, 0.05, R.goDam)
      // thân: bốn tầng vảy, mỗi tầng loe ra ở mép dưới
      TRUM(P, 0.24, 0.36, 0.26, 0, 0.31, 0, R.goDam, 6); TRUM(P, 0.34, 0.5, 0.3, 0, 0.55, 0, mau, 6); TRUM(P, 0.3, 0.48, 0.3, 0, 0.8, 0, R.goDam, 6); TRUM(P, 0.1, 0.38, 0.32, 0, 1.06, 0, mau, 6)
      // cuống và lá kim trên đỉnh
      THANH(P, [0, 1.2, 0], [0.08, 1.38, 0], 0.07, R.goDam, 3); HAT(P, 0.13, 0.24, 1.3, 0, R.la, 1.6, 0.45, 0.8)
      // tay khoanh
      for (const s of [-1, 1]) THANH(P, [s * 0.42, 0.62, 0.05], [s * 0.64, 0.42, 0.14], 0.09, R.goDam, 3)
      // mặt: mảng gỗ sáng, mắt, mày, miệng mím
      BOX(P, 0.52, 0.36, 0.12, 0, 0.74, 0.4, R.goNhat)
      for (const s of [-1, 1]) { MAT(P, s * 0.13, 0.75, 0.46, 0.17, KEM, DEN, false); MAY(P, s * 0.13, 0.885, 0.47, 0.2, R.goDam) }
      BOX(P, 0.16, 0.05, 0.05, 0, 0.61, 0.47, DEN)
    },
  },
  {
    ma: 'quai-huong-duong', ten: 'Hướng Dương Vênh Mặt', he: 'rung', co: 'nho', cao: 1.4, rong: 3, nganSach: 250,
    ve: (P, o) => {
      const mau = o.mau || o.pick(['#ffd23f', '#ffb703', '#ff8f3f']), cy = 0.92
      // chân rễ, thân cuống
      for (const s of [-1, 1]) BOX(P, 0.2, 0.1, 0.28, s * 0.13, 0.05, 0.04, R.laDam)
      COT(P, 0.07, 0.62, 0, 0.08, 0, R.laDam, 5)
      // tay lá chống nạnh
      for (const s of [-1, 1]) HAT(P, 0.2, s * 0.27, 0.3, 0.02, R.la, 1.35, 0.5, 0.8)
      // cánh hoa
      for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, c = Math.cos(a), sn = Math.sin(a); GAI(P, [c * 0.24, cy + sn * 0.24, 0], [c * 0.48, cy + sn * 0.48, 0], 0.13, i % 2 ? mau : '#ffe58a', 3) }
      // đầu: đĩa hạt
      TRUN(P, 0.3, 0.16, 0, cy, 0.01, R.goDam, 8, 'z'); DIAZ(P, 0.24, 0, cy, 0.095, R.goNhat, 8)
      // mắt, mày, miệng nhếch
      for (const s of [-1, 1]) { MAT(P, s * 0.1, cy + 0.02, 0.1, 0.13, KEM, DEN, false, 0.04); MAY(P, s * 0.1, cy + 0.14, 0.11, 0.16, DEN) }
      HOPX(P, 0.14, 0.04, 0.05, 0.03, cy - 0.13, 0.1, DEN, 0, 0.25)
    },
  },
  {
    ma: 'quai-goc-cau', ten: 'Gốc Cáu', he: 'rung', co: 'vua', cao: 2.6, rong: 4, nganSach: 400,
    ve: (P, o) => {
      const mau = o.mau || o.pick([R.go, '#a8763f', '#7a5530'])
      // chân rễ
      for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, sx = Math.sin(a), cz = Math.cos(a); GAI(P, [0.4 * sx, 0.25, 0.4 * cz], [1.0 * sx, 0, 1.0 * cz], 0.2, R.goDam) }
      // thân: khúc gỗ
      CYL(P, 0.6, 0.68, 1.5, 0, 0.9, 0, mau, 8); CYL(P, 0.5, 0.5, 0.04, 0, 1.67, 0, R.goNhat, 8); DIA(P, 0.25, 0, 1.695, 0, mau, 6)
      // tay cành, nắm tay lá
      for (const s of [-1, 1]) {
        THANH(P, [s * 0.55, 1.2, 0], [s * 1.05, 1.6, 0.1], 0.18, mau); THANH(P, [s * 1.05, 1.6, 0.1], [s * 1.2, 2.15, 0.15], 0.14, mau)
        BALL(P, 0.3, s * 1.22, 2.3, 0.15, R.la); GAI(P, [s * 1.1, 1.8, 0.12], [s * 1.5, 1.95, 0.2], 0.06, mau, 4)
      }
      // mầm trên đầu
      THANH(P, [0.1, 1.67, 0], [0.15, 2.0, 0], 0.06, R.laDam); HAT(P, 0.14, 0.02, 2.03, 0, R.la, 1.5, 0.6, 1); HAT(P, 0.14, 0.3, 2.0, 0, R.laNhat, 1.5, 0.6, 1)
      // mắt, mày, miệng
      for (const s of [-1, 1]) { MAT(P, s * 0.24, 1.2, 0.56, 0.28); MAY(P, s * 0.24, 1.45, 0.6, 0.36, R.goDam, 0.4) }
      BOX(P, 0.4, 0.2, 0.1, 0, 0.78, 0.62, DEN); BOX(P, 0.12, 0.1, 0.1, -0.08, 0.84, 0.64, R.goNhat)
      // nấm mọc bên hông
      CYL(P, 0.05, 0.06, 0.16, -0.66, 0.62, 0.25, KEM, 5); NON(P, 0.16, 0.14, -0.66, 0.7, 0.25, R.do, 6)
    },
  },
  {
    ma: 'quai-bui-ram', ten: 'Bụi Rậm Rình Mò', he: 'rung', co: 'vua', cao: 2.3, rong: 4, nganSach: 400,
    ve: (P, o) => {
      const mau = o.mau || o.pick([R.la, '#6dbf5f', '#4fa86a'])
      // chân rón rén
      for (const s of [-1, 1]) BOX(P, 0.3, 0.26, 0.42, s * 0.36, 0.13, 0.28, R.goDam)
      // thân: năm cụm lá
      CAU(P, 0.85, 0, 1.0, 0, mau, 1.25, 0.95, 1); BALL(P, 0.6, -0.95, 0.85, 0.1, R.laDam); BALL(P, 0.62, 0.95, 0.9, 0, R.laDam); BALL(P, 0.5, 0.3, 1.65, -0.1, mau); BALL(P, 0.42, -0.45, 1.6, 0, R.laNhat)
      // khe tối để nhòm ra, hai mắt
      BOX(P, 0.86, 0.34, 0.14, 0, 1.12, 0.8, '#1f3d2a')
      for (const s of [-1, 1]) MAT(P, s * 0.2, 1.12, 0.87, 0.22, KEM, DEN, true, 0.08)
      // miệng suỵt
      BOX(P, 0.1, 0.1, 0.08, 0, 0.78, 0.84, DEN)
      // tay cành cầm hai chùm lá nguỵ trang
      for (const s of [-1, 1]) { THANH(P, [s * 1.15, 1.0, 0.3], [s * 1.5, 1.72, 0.42], 0.1, R.goDam); BALL(P, 0.28, s * 1.52, 1.95, 0.42, R.laNhat); HAT(P, 0.16, s * 1.7, 1.78, 0.5, R.la, 1.4, 0.6, 1) }
      // quả mọng, bông hoa, cành khô trên đầu
      HAT(P, 0.09, 0.55, 1.25, 0.72, R.do); HAT(P, 0.09, -0.7, 0.75, 0.62, R.do)
      HAT(P, 0.12, -0.45, 2.04, 0.05, HONG, 1.2, 0.6, 1.2)
      THANH(P, [0.35, 2.05, -0.1], [0.55, 2.3, -0.05], 0.06, R.goDam, 3); THANH(P, [0.45, 2.18, -0.08], [0.3, 2.3, -0.02], 0.05, R.goDam, 3)
    },
  },
  {
    ma: 'boss-co-thu', ten: 'Đại Vương Cổ Thụ', he: 'rung', co: 'boss', cao: 6.9, rong: 10, nganSach: 1200, diemYeu: [0, 2.15, 1.6],
    ve: (P) => {
      const vo = R.go, dam = R.goDam
      // chân rễ
      for (const s of [-1, 1]) { BOX(P, 1.0, 1.0, 1.2, s * 0.85, 0.5, 0.1, dam); for (const k of [-0.3, 0, 0.3]) GAI(P, [s * 0.85 + k, 0.2, 0.6], [s * 0.85 + k * 1.6, 0, 1.3], 0.16, dam, 4) }
      // thân
      CYL(P, 1.3, 1.6, 2.6, 0, 2.2, 0, vo, 8); CYL(P, 1.1, 1.3, 1.1, 0, 4.05, 0, vo, 8)
      // điểm yếu: hốc cây có ổ đom đóm phát sáng
      BOX(P, 0.9, 0.9, 0.4, 0, 2.15, 1.3, DEN); BALL(P, 0.34, 0, 2.15, 1.5, SANG); HAT(P, 0.1, 0.55, 2.65, 1.55, SANG); HAT(P, 0.08, -0.5, 1.7, 1.62, SANG)
      // tán lá (tóc xù)
      CAU(P, 1.4, 0, 5.1, -0.5, R.la); CAU(P, 1.0, -1.25, 4.75, -0.3, R.laDam); CAU(P, 1.05, 1.25, 4.85, -0.45, R.laDam); BALL(P, 0.9, 0.1, 4.6, -1.4, R.la)
      // vương miện lệch
      CYL(P, 0.5, 0.44, 0.3, 0.3, 6.4, -0.4, VANG, 6)
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, x = 0.3 + 0.42 * Math.sin(a), z = -0.4 + 0.42 * Math.cos(a); GAI(P, [x, 6.5, z], [0.3 + 0.55 * Math.sin(a), 6.9, -0.4 + 0.55 * Math.cos(a)], 0.12, VANG, 4) }
      // mặt: mắt, mày lá, mũi cành, miệng
      for (const s of [-1, 1]) { MAT(P, s * 0.52, 3.95, 1.0, 0.6, KEM, DEN, true, 0.3); MAY(P, s * 0.54, 4.45, 1.1, 0.8, R.laDam, 0.4) }
      GAI(P, [0, 3.6, 1.1], [0, 3.45, 2.0], 0.2, dam)
      BOX(P, 1.1, 0.4, 0.3, 0, 3.05, 1.28, DEN); BOX(P, 0.25, 0.22, 0.32, -0.25, 3.16, 1.3, R.goNhat); BOX(P, 0.25, 0.22, 0.32, 0.2, 3.16, 1.3, R.goNhat)
      // tay cành, nắm tay lá
      for (const s of [-1, 1]) {
        THANH(P, [s * 1.3, 3.0, 0], [s * 2.5, 2.3, 0.3], 0.55, vo); THANH(P, [s * 2.5, 2.3, 0.3], [s * 3.1, 3.3, 0.6], 0.45, vo)
        BALL(P, 0.75, s * 3.2, 3.7, 0.65, R.la); GAI(P, [s * 2.7, 2.7, 0.4], [s * 3.6, 2.4, 0.5], 0.14, vo, 4)
      }
      // nấm trên vai, tổ chim trong tán
      CYL(P, 0.14, 0.16, 0.4, -1.1, 3.6, 0.5, KEM, 5); NON(P, 0.4, 0.32, -1.1, 3.78, 0.5, R.do, 6)
      CYL(P, 0.4, 0.3, 0.2, 1.3, 5.8, -0.1, R.goNhat, 6); HAT(P, 0.14, 1.22, 5.95, -0.1, KEM, 1, 1.3, 1); HAT(P, 0.14, 1.42, 5.95, -0.04, KEM, 1, 1.3, 1)
    },
  },
]

// ════════ HỆ BIỂN ════════
// vỏ sò hình quạt mép lượn: chín điểm trên nửa vòng tròn, bán kính so le
const SO_PTS = Array.from({ length: 9 }, (_, i) => { const a = i * Math.PI / 8, r = i % 2 ? 0.56 : 0.66; return [r * Math.cos(a) * 0.95, r * Math.sin(a)] })
const BIEN = [
  {
    ma: 'quai-cua-kep', ten: 'Cua Kẹp Nhí', he: 'bien', co: 'nho', cao: 1.4, rong: 3, nganSach: 250,
    ve: (P, o) => {
      const mau = o.mau || o.pick([B.sanHo, '#ff9a76', B.hong])
      // thân (mai)
      BALL(P, 0.5, 0, 0.42, 0, mau, 1.35, 0.62, 0.95)
      // chân
      for (const s of [-1, 1]) for (const k of [-0.25, 0, 0.25]) THANH(P, [s * 0.5, 0.35, k], [s * 0.88, 0.03, k * 1.4], 0.07, mau, 3)
      // càng
      for (const s of [-1, 1]) {
        THANH(P, [s * 0.55, 0.5, 0.2], [s * 0.8, 0.85, 0.35], 0.12, mau); BALL(P, 0.2, s * 0.85, 0.98, 0.38, mau, 1, 1.2, 0.8)
        GAI(P, [s * 0.78, 1.08, 0.38], [s * 0.7, 1.4, 0.4], 0.09, mau, 4); GAI(P, [s * 0.95, 1.08, 0.38], [s * 1.05, 1.36, 0.4], 0.08, mau, 4)
      }
      // mắt cuống
      for (const s of [-1, 1]) { THANH(P, [s * 0.2, 0.6, 0.3], [s * 0.22, 0.95, 0.36], 0.06, mau, 3); BALL(P, 0.14, s * 0.22, 1.02, 0.36, KEM); BOX(P, 0.1, 0.12, 0.06, s * 0.21, 1.02, 0.46, DEN) }
      // miệng
      BOX(P, 0.22, 0.05, 0.06, 0, 0.4, 0.45, DEN)
    },
  },
  {
    ma: 'quai-sua-phong', ten: 'Sứa Phồng', he: 'bien', co: 'nho', cao: 1.3, rong: 3, nganSach: 250, bay: true,
    ve: (P, o) => {
      const mau = o.mau || o.pick([B.nhat, B.hong, B.ngoc])
      // thân (vòm)
      VOM(P, 0.55, 0, 0.75, 0, mau, 8, 0.95); CYL(P, 0.58, 0.5, 0.12, 0, 0.7, 0, KEM, 8)
      HAT(P, 0.1, 0.2, 1.2, 0.12, KEM, 1, 0.5, 1); HAT(P, 0.08, -0.22, 1.16, -0.1, KEM, 1, 0.5, 1)
      // tua
      for (let i = 0; i < 5; i++) { const a = 0.3 + i * Math.PI * 2 / 5, x = 0.32 * Math.sin(a), z = 0.32 * Math.cos(a); THANH(P, [x, 0.66, z], [x * 1.35, 0.38, z * 1.35], 0.09, mau, 3); THANH(P, [x * 1.35, 0.4, z * 1.35], [x * 0.9, 0.08, z * 0.9], 0.07, mau, 3) }
      // mắt, má, miệng
      for (const s of [-1, 1]) { MAT(P, s * 0.2, 0.98, 0.39, 0.2, KEM, DEN, true, 0.12); HAT(P, 0.07, s * 0.36, 0.86, 0.36, HONG) }
      BOX(P, 0.1, 0.1, 0.08, 0, 0.84, 0.49, DEN)
    },
  },
  {
    ma: 'quai-ca-noc', ten: 'Cá Nóc Phụng Phịu', he: 'bien', co: 'nho', cao: 1.4, rong: 3, nganSach: 250,
    ve: (P, o) => {
      const mau = o.mau || o.pick(['#ffd23f', B.ngoc, B.cat]), c = [0, 0.68, 0]
      // thân
      BALL(P, 0.52, c[0], c[1], c[2], mau)
      // gai
      for (const d of [[0, 1, 0], [0.7, 0.7, 0], [-0.7, 0.7, 0], [0, 0.7, -0.7], [0.95, 0, -0.3], [-0.95, 0, -0.3], [0, 0, -1], [0.6, 0.55, 0.55], [-0.6, 0.55, 0.55], [0, -0.5, -0.85]]) GAI(P, [d[0] * 0.38, c[1] + d[1] * 0.38, d[2] * 0.38], [d[0] * 0.72, c[1] + d[1] * 0.72, d[2] * 0.72], 0.09, KEM, 4)
      // vây, đuôi
      for (const s of [-1, 1]) DUN(P, [[0, 0], [s * 0.32, 0.12], [s * 0.3, -0.18]], 0.05, s * 0.44, 0.6, 0.1, B.sanHo)
      DUN(P, [[0, 0], [0.34, 0.22], [0.34, -0.22]], 0.05, 0, 0.68, -0.42, B.sanHo, Math.PI / 2)
      // chân vây
      for (const s of [-1, 1]) BOX(P, 0.14, 0.32, 0.2, s * 0.2, 0.16, 0.08, B.sanHo)
      // mắt, miệng chu
      for (const s of [-1, 1]) MAT(P, s * 0.2, 0.8, 0.42, 0.22, KEM, DEN, true, 0.12)
      HAT(P, 0.09, 0, 0.56, 0.47, HONG, 1.2, 0.8, 1)
    },
  },
  {
    ma: 'quai-sao-bien', ten: 'Sao Biển Múa May', he: 'bien', co: 'nho', cao: 1.3, rong: 3, nganSach: 250,
    ve: (P, o) => {
      const mau = o.mau || o.pick([B.sanHo, '#ffb347', B.hong]), cy = 0.6
      // chân: giày nhỏ dưới hai cánh sao
      for (const s of [-1, 1]) BOX(P, 0.2, 0.1, 0.3, s * 0.39, 0.05, 0.03, B.xanh)
      // thân: ngôi sao năm cánh, mảng bụng nhạt, chấm sần
      DUN(P, SAO(0.66), 0.26, 0, cy, 0, mau); DUN(P, SAO(0.4), 0.05, 0, cy, 0.135, B.cat)
      for (const [x, y] of [[0, 0.5], [-0.46, 0.15], [0.46, 0.15]]) HAT(P, 0.06, x, cy + y, 0.14, KEM, 1, 1, 0.5)
      // tay: hai quả bông cổ vũ
      for (const s of [-1, 1]) HAT(P, 0.14, s * 0.68, cy + 0.26, 0.02, B.ngoc)
      // mắt, miệng há cười, má
      for (const s of [-1, 1]) { MAT(P, s * 0.14, cy + 0.08, 0.17, 0.18, KEM, DEN, true, 0.07); HAT(P, 0.05, s * 0.27, cy - 0.06, 0.17, HONG) }
      BOX(P, 0.16, 0.1, 0.05, 0, cy - 0.13, 0.17, DEN)
    },
  },
  {
    ma: 'quai-so-dop', ten: 'Sò Đớp Đớp', he: 'bien', co: 'nho', cao: 1.0, rong: 3, nganSach: 250,
    ve: (P, o) => {
      const mau = o.mau || o.pick([B.vo, B.hong, '#c9b6f2'])
      // chân
      for (const s of [-1, 1]) BOX(P, 0.16, 0.12, 0.22, s * 0.22, 0.06, 0.12, B.sanHo)
      // mảnh vỏ dưới (cái đĩa), lòng vỏ hồng
      CYL(P, 0.62, 0.4, 0.26, 0, 0.21, 0.1, mau, 8); DIA(P, 0.54, 0, 0.345, 0.1, HONG, 8)
      // mảnh vỏ trên dựng đứng phía sau: hình quạt mép lượn, ba gân
      DUN(P, SO_PTS, 0.12, 0, 0.3, -0.3, mau)
      for (const s of [-1, 1]) HOPX(P, 0.05, 0.3, 0.04, s * 0.4, 0.6, -0.225, B.sanHo, 0, -s * 0.9)
      BOX(P, 0.05, 0.16, 0.04, 0, 0.86, -0.225, B.sanHo)
      // viên ngọc trai, lưỡi thè ra mép vỏ
      BALL(P, 0.16, 0.22, 0.5, 0.22, '#fff0f6'); BOX(P, 0.2, 0.05, 0.3, -0.16, 0.37, 0.56, LUOI)
      // mắt, mày ở mặt trong vỏ trên
      for (const s of [-1, 1]) { MAT(P, s * 0.16, 0.62, -0.22, 0.2, KEM, DEN, false); MAY(P, s * 0.16, 0.78, -0.2, 0.22) }
      // bong bóng
      HAT(P, 0.06, -0.4, 0.92, 0.1, B.nhat)
    },
  },
  {
    ma: 'quai-bach-tuoc', ten: 'Bạch Tuộc Thuỷ Thủ', he: 'bien', co: 'vua', cao: 2.55, rong: 5, nganSach: 400,
    ve: (P, o) => {
      const mau = o.mau || o.pick([B.xanh, B.ngoc, B.hong])
      // đầu
      CAU(P, 0.85, 0, 1.4, 0, mau, 1, 1.15, 1)
      HAT(P, 0.14, 0.3, 2.28, 0.2, B.nhat, 1, 0.5, 1); HAT(P, 0.11, -0.35, 2.2, -0.1, B.nhat, 1, 0.5, 1)
      // xúc tu: sáu cái toả quanh, hai cái trước giơ lên
      for (let i = 0; i < 6; i++) {
        const a = Math.PI / 6 + i * Math.PI / 3, sx = Math.sin(a), cz = Math.cos(a), truoc = cz > 0.5
        THANH(P, [0.45 * sx, 0.65, 0.45 * cz], [1.0 * sx, 0.2, 1.0 * cz], 0.3, mau); THANH(P, [1.0 * sx, 0.2, 1.0 * cz], [1.4 * sx, truoc ? 0.8 : 0.14, 1.4 * cz], 0.22, mau)
      }
      // mắt, mày, miệng chu
      for (const s of [-1, 1]) { MAT(P, s * 0.3, 1.5, 0.72, 0.34, KEM, DEN, true, 0.16); MAY(P, s * 0.3, 1.8, 0.76, 0.4) }
      HAT(P, 0.12, 0, 1.12, 0.8, LUOI, 1.2, 0.8, 1)
      // mũ thuỷ thủ
      CYL(P, 0.42, 0.42, 0.06, 0.2, 2.33, 0, B.xanh, 6); CYL(P, 0.3, 0.34, 0.2, 0.2, 2.45, 0, KEM, 6)
    },
  },
  {
    ma: 'quai-ca-map-phao', ten: 'Cá Mập Bơi Phao', he: 'bien', co: 'vua', cao: 2.55, rong: 4, nganSach: 400,
    ve: (P, o) => {
      const mau = o.mau || o.pick([B.xanh, '#5b8fb8', '#6f7fb0']), dam = '#2f5f88', phao = '#ffd23f'
      // chân vây
      for (const s of [-1, 1]) BOX(P, 0.3, 0.2, 0.5, s * 0.28, 0.1, 0.18, dam)
      // thân đứng thẳng, bụng trắng, mõm nhọn chĩa lên
      CAU(P, 0.8, 0, 1.25, 0, mau, 0.95, 1.35, 0.9); BALL(P, 0.6, 0, 1.15, 0.38, '#eaf6fb', 0.95, 1.3, 0.6)
      GAI(P, [0, 2.0, 0.15], [0, 2.52, 0.5], 0.44, mau, 6)
      // vây lưng, đuôi
      DUN(P, [[0, 0], [0.55, 0.2], [0, 0.65]], 0.1, 0, 1.25, -0.62, dam, Math.PI / 2)
      DUN(P, [[0, 0], [0.6, 0.5], [0.36, 0], [0.6, -0.28]], 0.1, 0, 0.5, -0.55, dam, Math.PI / 2)
      // vây tay
      for (const s of [-1, 1]) DUN(P, [[0, 0], [s * 0.55, -0.3], [s * 0.15, -0.5]], 0.1, s * 0.68, 1.6, 0.15, dam)
      // phao bơi con vịt
      VONG(P, 0.84, 0.2, 0, 0.92, 0, phao, 10, true)
      BALL(P, 0.24, 0.64, 1.22, 0.68, phao); HAT(P, 0.1, 0.7, 1.18, 0.92, B.sanHo, 1.2, 0.5, 1.3)
      for (const s of [-1, 1]) HAT(P, 0.045, 0.66 + s * 0.1, 1.3, 0.88, DEN)
      // mắt, mày, miệng cười nhe ba răng
      for (const s of [-1, 1]) { MAT(P, s * 0.3, 1.85, 0.52, 0.3, KEM, DEN, false, 0.14); MAY(P, s * 0.31, 2.08, 0.5, 0.36, dam) }
      BOX(P, 0.7, 0.16, 0.1, 0, 1.5, 0.72, DEN)
      for (const x of [-0.22, 0, 0.22]) GAI(P, [x, 1.57, 0.76], [x, 1.44, 0.78], 0.08, KEM, 3)
    },
  },
  {
    ma: 'boss-oc-ngoc-trai', ten: 'Vua Ốc Ngọc Trai', he: 'bien', co: 'boss', cao: 6.1, rong: 10, nganSach: 1200, diemYeu: [0.08, 5.75, -0.4],
    ve: (P) => {
      // vỏ ốc xoắn bốn tầng
      CYL(P, 1.6, 2.0, 1.4, 0, 1.9, -0.5, B.cat, 8); CYL(P, 1.2, 1.55, 1.0, 0.1, 3.1, -0.45, B.vo, 8); CYL(P, 0.8, 1.15, 0.9, 0, 4.05, -0.4, B.cat, 8); CYL(P, 0.45, 0.78, 0.7, 0.08, 4.85, -0.4, B.vo, 8)
      CYL(P, 2.08, 2.08, 0.14, 0, 1.3, -0.5, B.sanHo, 8); CYL(P, 1.62, 1.62, 0.12, 0.1, 2.66, -0.45, B.sanHo, 8); CYL(P, 1.22, 1.22, 0.1, 0, 3.65, -0.4, B.sanHo, 8)
      // gai vỏ: hai bên và sau lưng
      for (const [cx, cz, y, r, ds] of [[0, -0.5, 1.3, 1.95, [2, 3, 4, 5, 6]], [0.1, -0.45, 2.66, 1.5, [2, 3, 4, 5, 6]], [0, -0.4, 3.65, 1.1, [1, 3, 5, 7]]]) for (const k of ds) { const a = k * Math.PI / 4, sx = Math.sin(a), cc = Math.cos(a); GAI(P, [cx + r * sx, y, cz + r * cc], [cx + (r + 0.7) * sx, y + 0.35, cz + (r + 0.7) * cc], 0.22, B.sanHo, 4) }
      // điểm yếu: viên ngọc trai trên đỉnh vỏ, nằm trong vương miện
      CYL(P, 0.55, 0.48, 0.22, 0.08, 5.3, -0.4, VANG, 6); BALL(P, 0.38, 0.08, 5.74, -0.4, '#fff0f6')
      for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5, sx = Math.sin(a), cz = Math.cos(a); GAI(P, [0.08 + 0.45 * sx, 5.4, -0.4 + 0.45 * cz], [0.08 + 0.62 * sx, 5.85, -0.4 + 0.62 * cz], 0.11, VANG, 4) }
      // thân ốc thò ra trước
      CAU(P, 1.15, 0, 1.0, 1.3, B.ngoc, 1.2, 0.85, 1)
      // mắt cuống
      for (const s of [-1, 1]) {
        THANH(P, [s * 0.45, 1.6, 1.7], [s * 0.65, 2.75, 2.0], 0.22, B.ngoc); BALL(P, 0.42, s * 0.65, 2.95, 2.0, KEM)
        BOX(P, 0.26, 0.3, 0.14, s * 0.6, 2.93, 2.34, DEN); BOX(P, 0.1, 0.1, 0.14, s * 0.6 + 0.08, 3.0, 2.37, KEM); HOPX(P, 0.74, 0.14, 0.5, s * 0.66, 3.26, 2.08, B.xanh, 0, s * 0.3)
      }
      // miệng cười hở răng
      BOX(P, 0.9, 0.22, 0.3, 0, 0.8, 2.37, DEN); BOX(P, 0.22, 0.16, 0.3, -0.2, 0.87, 2.4, KEM); for (const s of [-1, 1]) HAT(P, 0.17, s * 0.75, 1.0, 2.2, HONG)
      // càng to bên phải, càng nhỏ bên trái
      THANH(P, [1.0, 1.2, 1.5], [2.2, 1.5, 2.0], 0.5, B.sanHo); THANH(P, [2.2, 1.5, 2.0], [2.6, 2.6, 2.3], 0.45, B.sanHo); BALL(P, 0.85, 2.7, 3.2, 2.35, B.sanHo, 1, 1.15, 0.8)
      GAI(P, [2.45, 3.8, 2.35], [2.2, 4.9, 2.4], 0.4, B.sanHo); GAI(P, [3.05, 3.7, 2.35], [3.5, 4.6, 2.4], 0.32, B.sanHo)
      THANH(P, [-1.0, 1.2, 1.5], [-2.0, 1.3, 2.0], 0.35, B.sanHo); BALL(P, 0.45, -2.2, 1.55, 2.15, B.sanHo, 1, 1.15, 0.8); GAI(P, [-2.32, 1.9, 2.15], [-2.5, 2.5, 2.2], 0.2, B.sanHo, 4); GAI(P, [-2.05, 1.9, 2.15], [-1.9, 2.4, 2.2], 0.17, B.sanHo, 4)
      // chân
      for (const s of [-1, 1]) for (const k of [0.5, 1.3]) GAI(P, [s * 1.0, 0.6, k], [s * 1.95, 0, k + 0.3], 0.22, B.sanHo, 4)
      // sao biển bám vỏ
      DUN(P, SAO(0.45), 0.14, 1.0, 2.1, 0.92, B.sanHo, 0.5)
    },
  },
]

// ════════ HỆ LỬA ════════
const CANH_PTS = [[0, 0], [1.4, 0.9], [1.2, 0.2], [1.5, -0.3], [0.9, -0.2], [0.8, -0.7], [0.3, -0.3]]
const LUA = [
  {
    ma: 'quai-dom-lua', ten: 'Đóm Lửa Tí', he: 'lua', co: 'nho', cao: 1.35, rong: 3, nganSach: 250,
    ve: (P, o) => {
      const mau = o.mau || o.pick([L.cam, L.do, '#ff6b3d'])
      // chân
      for (const s of [-1, 1]) BOX(P, 0.16, 0.14, 0.24, s * 0.18, 0.07, 0.04, L.than)
      // thân: giọt lửa
      BALL(P, 0.46, 0, 0.56, 0, mau)
      // ngọn lửa trên đầu: một ngọn to uốn sang bên, lõi vàng, một ngọn con
      GAI(P, [0, 0.8, 0], [0.2, 1.36, -0.02], 0.38, mau, 6); GAI(P, [0.03, 0.86, 0.14], [0.16, 1.2, 0.1], 0.17, L.vang); GAI(P, [-0.27, 0.82, 0], [-0.44, 1.1, 0], 0.14, L.vang)
      // mặt (lõi vàng)
      BALL(P, 0.34, 0, 0.5, 0.2, L.vang)
      // tay
      for (const s of [-1, 1]) HAT(P, 0.12, s * 0.5, 0.5, 0.1, mau)
      // mắt, mày, miệng
      for (const s of [-1, 1]) { MAT(P, s * 0.15, 0.58, 0.5, 0.19); MAY(P, s * 0.15, 0.73, 0.5, 0.22) }
      BOX(P, 0.2, 0.08, 0.06, 0, 0.36, 0.5, DEN)
    },
  },
  {
    ma: 'quai-ot-cay', ten: 'Ớt Cay Xè', he: 'lua', co: 'nho', cao: 1.4, rong: 3, nganSach: 250,
    ve: (P, o) => {
      const mau = o.mau || o.pick([L.do, '#d9362b', '#c62f3a'])
      // chân
      for (const s of [-1, 1]) BOX(P, 0.12, 0.2, 0.18, s * 0.1 + 0.06, 0.1, 0.02, L.doDam)
      // thân: quả ớt vuông cạnh, cong, to dần lên trên
      TRUM(P, 0.24, 0.14, 0.3, 0.07, 0.35, 0, mau, 4); TRUM(P, 0.34, 0.24, 0.4, 0.02, 0.7, 0, mau, 4); TRUM(P, 0.3, 0.34, 0.28, 0, 1.04, 0, mau, 4)
      // đồ đội: đài và cuống
      TRUM(P, 0.1, 0.34, 0.1, 0, 1.23, 0, L.la, 4); GAI(P, [0, 1.25, 0], [0.13, 1.39, 0], 0.06, '#3f8a4b', 3)
      // tay chống nạnh
      for (const s of [-1, 1]) THANH(P, [s * 0.22, 0.8, 0], [s * 0.42, 0.6, 0.08], 0.07, mau)
      // mắt, mày
      for (const s of [-1, 1]) { MAT(P, s * 0.11, 0.98, 0.235, 0.17); MAY(P, s * 0.11, 1.12, 0.24, 0.2) }
      // miệng há lè lưỡi vì cay, giọt mồ hôi
      BOX(P, 0.16, 0.1, 0.06, 0.02, 0.76, 0.21, DEN); BOX(P, 0.1, 0.17, 0.05, 0.02, 0.68, 0.235, HONG); HAT(P, 0.06, 0.3, 1.12, 0.15, '#9be0e8', 0.7, 1.3, 0.7)
    },
  },
  {
    ma: 'quai-than-hong', ten: 'Than Hồng Lì', he: 'lua', co: 'nho', cao: 1.3, rong: 3, nganSach: 250,
    ve: (P, o) => {
      const nut = o.mau || o.pick([L.cam, L.nong, L.do])
      // chân
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) BOX(P, 0.22, 0.14, 0.22, sx * 0.3, 0.07, sz * 0.26, L.thanNhat)
      // thân: cục than vuông hơi nghiêng
      HOPX(P, 0.95, 0.8, 0.85, 0, 0.52, 0, L.than, 0, 0.06)
      // vết nứt đỏ lửa
      HOPX(P, 0.34, 0.06, 0.05, -0.28, 0.82, 0.42, nut, 0, 0.5); HOPX(P, 0.24, 0.06, 0.05, 0.34, 0.2, 0.42, nut, 0, -0.4); BOX(P, 0.3, 0.05, 0.3, 0.2, 0.94, -0.1, nut)
      // ngọn lửa trên đầu
      GAI(P, [0.1, 0.9, 0], [0.22, 1.3, 0], 0.18, L.cam); GAI(P, [-0.18, 0.9, 0.05], [-0.28, 1.12, 0.05], 0.11, L.vang, 4)
      // mắt, mày, miệng nhe răng
      for (const s of [-1, 1]) { MAT(P, s * 0.22, 0.56, 0.44, 0.22, L.vang, DEN, false); MAY(P, s * 0.22, 0.75, 0.45, 0.28, L.thanNhat) }
      BOX(P, 0.34, 0.1, 0.06, 0, 0.3, 0.43, nut); for (const s of [-1, 1]) BOX(P, 0.07, 0.1, 0.07, s * 0.07, 0.3, 0.44, L.than)
    },
  },
  {
    ma: 'quai-diem-que', ten: 'Diêm Que Nhảy Nhót', he: 'lua', co: 'nho', cao: 1.4, rong: 3, nganSach: 250,
    ve: (P, o) => {
      const mau = o.mau || o.pick([L.do, L.doDam, L.da])
      // chân
      for (const s of [-1, 1]) BOX(P, 0.14, 0.1, 0.22, s * 0.1, 0.05, 0.03, L.than)
      // thân: que gỗ, gốc que cháy sém
      BOX(P, 0.2, 0.68, 0.2, 0, 0.42, 0, G.que); BOX(P, 0.22, 0.1, 0.22, 0, 0.13, 0, L.thanNhat)
      // tay que giơ lên
      for (const s of [-1, 1]) { THANH(P, [s * 0.1, 0.5, 0], [s * 0.34, 0.66, 0.05], 0.05, G.que, 3); HAT(P, 0.06, s * 0.36, 0.68, 0.05, G.que) }
      // đầu diêm
      BALL(P, 0.24, 0, 0.86, 0, mau, 1, 1.1, 1)
      // ngọn lửa trên đầu
      GAI(P, [0, 1.0, 0], [0.1, 1.4, -0.02], 0.2, L.cam, 6); GAI(P, [0.02, 1.02, 0.08], [0.08, 1.26, 0.08], 0.1, L.vang); GAI(P, [-0.14, 1.0, 0], [-0.24, 1.2, 0], 0.09, L.vang, 4)
      // mắt, mày, miệng cười toe
      for (const s of [-1, 1]) { MAT(P, s * 0.1, 0.9, 0.2, 0.13, KEM, DEN, false); MAY(P, s * 0.1, 1.0, 0.21, 0.16) }
      BOX(P, 0.14, 0.06, 0.05, 0, 0.76, 0.21, KEM)
      // tàn lửa
      HAT(P, 0.05, 0.3, 1.2, 0.05, L.vang); HAT(P, 0.04, -0.34, 1.05, 0.1, L.cam)
    },
  },
  {
    ma: 'quai-am-nuoc', ten: 'Ấm Nước Sôi Sùng Sục', he: 'lua', co: 'nho', cao: 1.35, rong: 3, nganSach: 250,
    ve: (P, o) => {
      const mau = o.mau || o.pick([L.do, L.cam, '#c62f3a'])
      // chân, hai ngọn lửa liếm đáy ấm
      for (const s of [-1, 1]) { BOX(P, 0.16, 0.2, 0.2, s * 0.2, 0.1, 0.05, L.than); GAI(P, [s * 0.44, 0.02, 0.2], [s * 0.5, 0.36, 0.22], 0.1, L.cam, 4) }
      // thân ấm, nắp, núm
      TRUM(P, 0.36, 0.5, 0.6, 0, 0.5, 0, mau, 8); CYL(P, 0.2, 0.36, 0.1, 0, 0.85, 0, L.than, 6); HAT(P, 0.08, 0, 0.95, 0, L.vang)
      // vòi phun hơi
      THANH(P, [0.38, 0.52, 0], [0.74, 0.86, 0], 0.15, mau); HAT(P, 0.09, 0.86, 1.0, 0, '#f1ece8', 1, 1.3, 1); HAT(P, 0.07, 0.98, 1.2, 0, '#f1ece8')
      // quai xách vòng qua nóc, tay cầm gỗ
      THANH(P, [-0.34, 0.8, 0], [-0.27, 1.22, 0], 0.07, L.than, 3); THANH(P, [0.34, 0.8, 0], [0.27, 1.22, 0], 0.07, L.than, 3)
      BOX(P, 0.62, 0.11, 0.14, 0, 1.25, 0, G.que)
      // mắt, mày, miệng chu thổi
      for (const s of [-1, 1]) { MAT(P, s * 0.15, 0.6, 0.4, 0.18, KEM, DEN, false); MAY(P, s * 0.15, 0.74, 0.38, 0.22, L.than) }
      BOX(P, 0.1, 0.1, 0.06, 0, 0.4, 0.44, DEN)
    },
  },
  {
    ma: 'quai-nui-lua', ten: 'Núi Lửa Hắt Xì', he: 'lua', co: 'vua', cao: 2.55, rong: 4, nganSach: 400,
    ve: (P, o) => {
      const da = o.mau || o.pick([L.da, '#6b5555', '#8a5a3c'])
      // chân
      for (const s of [-1, 1]) BOX(P, 0.5, 0.3, 0.6, s * 0.5, 0.15, 0.1, L.than)
      // thân: núi hình nón cụt
      TRUM(P, 0.45, 1.15, 1.8, 0, 1.05, 0, da, 8)
      // miệng núi và dung nham
      TRUM(P, 0.52, 0.45, 0.14, 0, 2.02, 0, L.than, 8); DIA(P, 0.46, 0, 2.095, 0, L.cam, 8)
      HOPX(P, 0.2, 0.62, 0.1, -0.22, 1.7, 0.5, L.cam, -0.36); HAT(P, 0.13, -0.22, 1.4, 0.64, L.cam)
      HOPX(P, 0.16, 0.36, 0.1, 0.2, 1.82, 0.46, L.nong, -0.36); HAT(P, 0.1, 0.2, 1.64, 0.55, L.nong)
      // cục lửa hắt xì bay lên
      BALL(P, 0.2, 0.12, 2.32, 0, L.cam); HAT(P, 0.13, -0.2, 2.42, 0.08, L.vang)
      // tay đá
      for (const s of [-1, 1]) { THANH(P, [s * 0.8, 1.1, 0.1], [s * 1.35, 0.85, 0.35], 0.28, da); BALL(P, 0.26, s * 1.45, 0.8, 0.42, L.than) }
      // mắt, mày, miệng
      for (const s of [-1, 1]) { MAT(P, s * 0.26, 1.15, 0.72, 0.3, KEM, DEN, true, 0.18); MAY(P, s * 0.27, 1.42, 0.7, 0.38, L.than) }
      BOX(P, 0.5, 0.16, 0.2, 0, 0.7, 0.85, DEN); BOX(P, 0.12, 0.1, 0.2, 0.1, 0.74, 0.87, KEM)
    },
  },
  {
    ma: 'quai-bep-lo', ten: 'Bếp Lò Phì Phò', he: 'lua', co: 'vua', cao: 2.6, rong: 4, nganSach: 400,
    ve: (P, o) => {
      const mau = o.mau || o.pick([L.doDam, '#8a4a3c', L.thanNhat])
      // chân
      for (const [x, z] of [[-0.5, 0.4], [0.5, 0.4], [0, -0.55]]) BOX(P, 0.22, 0.44, 0.22, x, 0.22, z, L.than)
      // thân: lò bụng phệ hai khúc, mặt bếp
      TRUM(P, 0.75, 0.85, 0.7, 0, 0.75, 0, mau, 8); TRUM(P, 0.6, 0.75, 0.6, 0, 1.4, 0, mau, 8); CYL(P, 0.66, 0.66, 0.1, 0, 1.75, 0, L.than, 6)
      // ống khói gập khuỷu, cụm khói
      CYL(P, 0.2, 0.2, 0.6, -0.3, 2.08, -0.2, L.than, 6); THANH(P, [-0.3, 2.34, -0.2], [-0.72, 2.44, -0.2], 0.3, L.than)
      BALL(P, 0.2, -0.95, 2.36, -0.2, '#d9d2cf'); HAT(P, 0.13, -1.2, 2.46, -0.15, '#d9d2cf')
      // miệng: cửa lò có song sắt, bên trong rực lửa
      BOX(P, 0.74, 0.46, 0.12, 0, 0.82, 0.71, L.than); BOX(P, 0.6, 0.32, 0.1, 0, 0.82, 0.75, L.cam)
      for (const x of [-0.14, 0.14]) BOX(P, 0.07, 0.34, 0.08, x, 0.82, 0.79, L.than)
      // mắt, mày
      for (const s of [-1, 1]) { MAT(P, s * 0.24, 1.42, 0.62, 0.26, L.vang, DEN, false, 0.14); MAY(P, s * 0.25, 1.63, 0.58, 0.34, L.than) }
      // tay ống thép, găng bắc nồi
      for (const s of [-1, 1]) { THANH(P, [s * 0.68, 1.3, 0.05], [s * 1.1, 0.95, 0.3], 0.18, L.thanNhat); BALL(P, 0.2, s * 1.16, 0.88, 0.36, L.cam) }
      // lửa phụt trên mặt bếp
      GAI(P, [0.2, 1.8, 0.1], [0.3, 2.25, 0.1], 0.2, L.cam, 5); GAI(P, [0, 1.8, 0.2], [-0.06, 2.06, 0.2], 0.13, L.vang, 4)
    },
  },
  {
    ma: 'boss-rong-bung-bu', ten: 'Rồng Bụng Bự', he: 'lua', co: 'boss', cao: 6.3, rong: 10, nganSach: 1200, diemYeu: [0, 2.5, 2.2],
    ve: (P) => {
      const da = L.do, dam = L.doDam
      // chân, móng
      for (const s of [-1, 1]) { BOX(P, 1.1, 0.9, 1.5, s * 0.95, 0.45, 0.2, dam); for (const k of [-0.35, 0, 0.35]) GAI(P, [s * 0.95 + k, 0.2, 0.9], [s * 0.95 + k, 0.1, 1.3], 0.16, KEM, 4) }
      // đuôi
      THANH(P, [0, 1.5, -1.4], [0, 0.6, -2.8], 0.95, da); THANH(P, [0, 0.6, -2.7], [0, 0.45, -3.9], 0.6, da); GAI(P, [0, 0.45, -3.8], [0, 1.0, -4.7], 0.34, L.cam)
      // thân, bụng
      CAU(P, 1.9, 0, 2.5, 0, da, 1, 1.05, 0.95); CAU(P, 1.45, 0, 2.3, 0.9, L.bung, 1, 1, 0.8)
      // điểm yếu: viên ngọc xanh giữa bụng
      VONG(P, 0.44, 0.09, 0, 2.5, 2.02, VANG, 8); BALL(P, 0.36, 0, 2.5, 2.08, L.ngoc)
      // gai lưng
      for (const [y, z, y2, z2] of [[4.3, -1.2, 4.9, -1.8], [3.3, -1.7, 3.6, -2.5], [2.3, -1.8, 2.3, -2.6]]) GAI(P, [0, y, z], [0, y2, z2], 0.36, L.cam, 4)
      // cánh bé tí
      for (const s of [-1, 1]) DUN(P, CANH_PTS.map((p) => [s * p[0], p[1]]), 0.12, s * 0.85, 3.8, -1.0, L.cam, s * 0.5)
      // tay ngắn
      for (const s of [-1, 1]) { THANH(P, [s * 1.6, 3.2, 0.6], [s * 2.0, 2.6, 1.35], 0.5, da); BALL(P, 0.38, s * 2.05, 2.5, 1.5, da); for (const k of [-0.15, 0.15]) GAI(P, [s * 2.05 + k, 2.4, 1.75], [s * 2.05 + k, 2.2, 2.1], 0.1, KEM, 4) }
      // đầu, mõm, hàm dưới trề
      BOX(P, 1.9, 1.4, 1.6, 0, 4.75, 0.5, da); BOX(P, 1.3, 0.7, 0.9, 0, 4.4, 1.6, da); BOX(P, 1.3, 0.3, 1.0, 0, 3.9, 1.65, dam)
      for (const s of [-1, 1]) { BOX(P, 0.14, 0.14, 0.1, s * 0.3, 4.55, 2.03, DEN); GAI(P, [s * 0.45, 4.05, 2.1], [s * 0.45, 4.4, 2.12], 0.1, KEM, 4) }
      // khói mũi
      BALL(P, 0.2, 0.45, 4.9, 2.25, '#d9d2cf')
      // mắt, mày, sừng
      for (const s of [-1, 1]) {
        MAT(P, s * 0.55, 5.0, 1.32, 0.5, KEM, DEN, true, 0.2); MAY(P, s * 0.57, 5.4, 1.36, 0.7, dam, 0.35)
        GAI(P, [s * 0.6, 5.4, 0.2], [s * 1.05, 6.25, -0.1], 0.26, KEM)
      }
    },
  },
]

// ════════ HỆ BĂNG ════════
const BANG = [
  {
    ma: 'quai-tuyet-lan', ten: 'Tuyết Lăn Lóc', he: 'bang', co: 'nho', cao: 1.35, rong: 3, nganSach: 250,
    ve: (P, o) => {
      const khan = o.mau || o.pick([G.do, G.cam, G.tim])
      // thân, đầu
      BALL(P, 0.44, 0, 0.42, 0, G.tuyet); BALL(P, 0.33, 0, 0.92, 0.02, G.tuyet)
      // khăn quàng
      CYL(P, 0.27, 0.3, 0.1, 0, 0.7, 0, khan, 8); BOX(P, 0.12, 0.28, 0.06, 0.18, 0.56, 0.36, khan)
      // tay cành
      for (const s of [-1, 1]) { THANH(P, [s * 0.36, 0.5, 0], [s * 0.78, 0.85, 0.05], 0.05, G.go, 3); THANH(P, [s * 0.62, 0.72, 0.03], [s * 0.74, 0.62, 0.1], 0.04, G.go, 3) }
      // đồ đội: xô nhỏ đội lệch
      CYL(P, 0.15, 0.2, 0.16, 0.08, 1.27, 0, G.dam, 6)
      // mũi cà rốt, mắt, mày, miệng
      GAI(P, [0, 0.9, 0.3], [0, 0.88, 0.66], 0.07, G.cam, 4)
      for (const s of [-1, 1]) { BOX(P, 0.09, 0.12, 0.06, s * 0.13, 1.0, 0.3, DEN); MAY(P, s * 0.13, 1.1, 0.3, 0.17) }
      BOX(P, 0.16, 0.04, 0.06, 0, 0.78, 0.31, DEN)
      // nút áo
      HAT(P, 0.06, 0, 0.5, 0.42, G.sau); HAT(P, 0.06, 0, 0.32, 0.41, G.sau)
    },
  },
  {
    ma: 'quai-kem-que', ten: 'Kem Que Lạnh Lùng', he: 'bang', co: 'nho', cao: 1.4, rong: 3, nganSach: 250,
    ve: (P, o) => {
      const mau = o.mau || o.pick([G.dam, G.tim, G.sau])
      // chân: que gỗ (nhảy lò cò)
      BOX(P, 0.14, 0.44, 0.06, 0, 0.22, 0, G.que); BOX(P, 0.3, 0.06, 0.2, 0, 0.03, 0, G.que)
      // thân kem
      BOX(P, 0.7, 0.8, 0.28, 0, 0.82, 0, mau)
      // đồ đội: lớp sữa phủ chảy xuống, hạt cốm
      BOX(P, 0.74, 0.26, 0.32, 0, 1.15, 0, G.tuyet); BOX(P, 0.56, 0.1, 0.3, 0, 1.33, 0, G.tuyet)
      BOX(P, 0.14, 0.16, 0.32, -0.26, 0.96, 0, G.tuyet); BOX(P, 0.1, 0.26, 0.32, 0.3, 0.9, 0, G.tuyet)
      HAT(P, 0.05, -0.2, 1.2, 0.17, G.do); HAT(P, 0.05, 0.1, 1.26, 0.17, G.sau); HAT(P, 0.05, 0.27, 1.14, 0.17, G.cam)
      // tay
      for (const s of [-1, 1]) THANH(P, [s * 0.34, 0.74, 0], [s * 0.52, 0.54, 0.08], 0.07, mau)
      // mắt lim dim, miệng nhếch
      for (const s of [-1, 1]) { MAT(P, s * 0.15, 0.72, 0.15, 0.17, KEM, DEN, false); BOX(P, 0.2, 0.1, 0.08, s * 0.15, 0.8, 0.16, mau) }
      HOPX(P, 0.16, 0.04, 0.05, 0.05, 0.54, 0.15, DEN, 0, 0.25)
    },
  },
  {
    ma: 'quai-bong-tuyet', ten: 'Bông Tuyết Xoay Xoay', he: 'bang', co: 'nho', cao: 1.4, rong: 3, nganSach: 250, bay: true,
    ve: (P, o) => {
      const mau = o.mau || o.pick([G.bang, G.tim, G.tuyet]), y0 = 0.8
      // cánh: ba thanh chéo qua tâm, mỗi cánh một thanh ngang và một hạt băng ở đầu
      for (let i = 0; i < 3; i++) HOPX(P, 1.0, 0.12, 0.1, 0, y0, 0, mau, 0, Math.PI / 6 + i * Math.PI / 3)
      for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3, c = Math.cos(a), sn = Math.sin(a); HOPX(P, 0.08, 0.3, 0.08, 0.34 * c, y0 + 0.34 * sn, 0, mau, 0, a); HAT(P, 0.08, 0.5 * c, y0 + 0.5 * sn, 0, G.dam) }
      // thân: lõi lục giác
      TRUN(P, 0.3, 0.18, 0, y0, 0, G.dam, 6, 'z')
      // mắt, mày, miệng
      for (const s of [-1, 1]) { BOX(P, 0.09, 0.12, 0.06, s * 0.11, y0 + 0.03, 0.1, DEN); MAY(P, s * 0.11, y0 + 0.14, 0.1, 0.16) }
      BOX(P, 0.12, 0.04, 0.06, 0, y0 - 0.13, 0.1, DEN)
    },
  },
  {
    ma: 'quai-da-vien', ten: 'Đá Viên Trượt Băng', he: 'bang', co: 'nho', cao: 1.35, rong: 3, nganSach: 250,
    ve: (P, o) => {
      const mau = o.mau || o.pick([G.bang, G.dam, G.tim])
      // chân: đôi giày trượt băng
      for (const s of [-1, 1]) { BOX(P, 0.18, 0.16, 0.3, s * 0.2, 0.18, 0.04, G.do); BOX(P, 0.05, 0.08, 0.42, s * 0.2, 0.05, 0.06, M.sang) }
      // thân: viên đá vuông hơi nghiêng, mảng sáng ở góc
      HOPX(P, 0.74, 0.74, 0.7, 0, 0.64, 0, mau, 0, 0.1); HOPX(P, 0.12, 0.16, 0.06, -0.26, 0.4, 0.35, G.tuyet, 0, 0.1)
      // tay dang giữ thăng bằng, găng
      for (const s of [-1, 1]) { THANH(P, [s * 0.36, 0.6, 0], [s * 0.72, 0.74 + s * 0.12, 0.06], 0.07, mau, 3); HAT(P, 0.1, s * 0.76, 0.76 + s * 0.12, 0.06, G.do) }
      // đồ đội: ống hút và lát chanh (viên đá trốn khỏi cốc nước)
      THANH(P, [0.14, 0.98, -0.05], [0.34, 1.3, -0.1], 0.07, G.cam); HAT(P, 0.14, -0.22, 1.06, 0, '#ffd23f', 1, 0.35, 1)
      // mắt, mày, miệng há
      for (const s of [-1, 1]) { MAT(P, s * 0.16, 0.66, 0.36, 0.2, KEM, DEN, true, 0.07); MAY(P, s * 0.16, 0.83, 0.37, 0.22, G.sau) }
      BOX(P, 0.16, 0.1, 0.05, 0.02, 0.44, 0.36, DEN)
    },
  },
  {
    ma: 'quai-gang-len', ten: 'Găng Len Lạc Chủ', he: 'bang', co: 'nho', cao: 1.3, rong: 3, nganSach: 250,
    ve: (P, o) => {
      const mau = o.mau || o.pick([G.do, G.cam, '#e56b9a'])
      // chân
      for (const s of [-1, 1]) BOX(P, 0.14, 0.2, 0.2, s * 0.18, 0.1, 0.03, G.sau)
      // cổ găng bo gân
      BOX(P, 0.74, 0.2, 0.42, 0, 0.3, 0, G.tuyet)
      // thân găng: phần bàn tay, đầu găng tròn, ngón cái chìa ra
      BOX(P, 0.66, 0.56, 0.36, 0, 0.68, 0, mau); TRUN(P, 0.33, 0.36, 0, 0.96, 0, mau, 8, 'z'); HOPX(P, 0.2, 0.44, 0.3, 0.46, 0.7, 0, mau, 0, -0.5)
      // hai sọc len
      BOX(P, 0.68, 0.06, 0.38, 0, 0.5, 0, G.tuyet); BOX(P, 0.62, 0.06, 0.38, 0, 1.06, 0, G.tuyet)
      // sợi len tuột kéo theo cuộn len
      THANH(P, [-0.36, 0.26, 0.1], [-0.72, 0.1, 0.3], 0.04, G.tuyet, 3); BALL(P, 0.14, -0.8, 0.14, 0.34, G.tuyet)
      // mắt, mày, miệng mếu
      for (const s of [-1, 1]) { MAT(P, s * 0.15, 0.8, 0.185, 0.19, KEM, DEN, false); MAY(P, s * 0.15, 0.95, 0.19, 0.22, DEN, -0.3) }
      BOX(P, 0.16, 0.045, 0.05, 0, 0.63, 0.185, DEN)
    },
  },
  {
    ma: 'quai-ong-tuyet', ten: 'Ông Tuyết Tay Dài', he: 'bang', co: 'vua', cao: 2.6, rong: 4, nganSach: 400,
    ve: (P, o) => {
      const tai = o.mau || o.pick([G.cam, G.do, G.tim])
      // chân
      for (const s of [-1, 1]) { BOX(P, 0.45, 0.5, 0.6, s * 0.38, 0.25, 0.05, G.tuyet); BOX(P, 0.5, 0.16, 0.3, s * 0.38, 0.08, 0.42, G.dam) }
      // thân lông trắng
      CAU(P, 0.95, 0, 1.35, 0, G.tuyet, 1, 1.05, 0.85)
      for (const s of [-1, 1]) GAI(P, [s * 0.65, 1.95, 0], [s * 1.0, 2.25, 0], 0.16, G.tuyet, 4)
      // tay dài chạm đất
      for (const s of [-1, 1]) { THANH(P, [s * 0.8, 1.7, 0], [s * 1.35, 0.9, 0.15], 0.36, G.tuyet); THANH(P, [s * 1.35, 0.95, 0.15], [s * 1.3, 0.3, 0.4], 0.3, G.tuyet); BALL(P, 0.3, s * 1.3, 0.28, 0.45, G.dam) }
      // sừng băng
      for (const s of [-1, 1]) GAI(P, [s * 0.4, 2.2, 0.1], [s * 0.68, 2.6, 0.1], 0.14, G.dam)
      // đồ đội: bịt tai
      for (const s of [-1, 1]) HAT(P, 0.2, s * 0.88, 1.8, 0.2, tai, 0.6, 1, 1)
      // mặt
      BOX(P, 0.9, 0.62, 0.2, 0, 1.75, 0.7, G.bang)
      for (const s of [-1, 1]) { MAT(P, s * 0.2, 1.8, 0.82, 0.22, KEM, DEN, false); MAY(P, s * 0.22, 1.98, 0.84, 0.3, G.sau) }
      BOX(P, 0.3, 0.1, 0.08, 0, 1.55, 0.81, DEN); BOX(P, 0.08, 0.1, 0.08, 0.06, 1.6, 0.83, KEM)
    },
  },
  {
    ma: 'quai-hai-ma', ten: 'Hải Mã Ria Mép', he: 'bang', co: 'vua', cao: 2.6, rong: 4, nganSach: 400,
    ve: (P, o) => {
      const mau = o.mau || o.pick(['#b58463', '#c9966b', '#a3806e']), dam = '#6b4226', mu = o.pick([G.do, G.tim, G.sau])
      // chân chèo trước, vây đuôi
      for (const s of [-1, 1]) { HAT(P, 0.52, s * 0.98, 0.15, 0.62, dam, 0.8, 0.28, 1.3); HAT(P, 0.42, s * 0.36, 0.12, -1.12, dam, 0.75, 0.28, 1.3) }
      // thân phệ, bụng nhạt
      CAU(P, 0.95, 0, 0.95, -0.1, mau, 1.15, 1, 1.1); BALL(P, 0.72, 0, 0.74, 0.6, '#e8cfae', 1.05, 0.95, 0.7)
      // đầu
      BALL(P, 0.6, 0, 1.62, 0.3, mau)
      // mõm hai múi, ria mép vểnh, mũi
      for (const s of [-1, 1]) { BALL(P, 0.27, s * 0.22, 1.48, 0.78, '#e8cfae'); HOPX(P, 0.5, 0.12, 0.12, s * 0.56, 1.52, 0.86, dam, 0, s * 0.35) }
      HAT(P, 0.1, 0, 1.64, 0.97, DEN, 1.3, 0.8, 1)
      // ngà dài
      for (const s of [-1, 1]) GAI(P, [s * 0.2, 1.36, 0.92], [s * 0.27, 0.62, 1.12], 0.11, KEM)
      // mắt, mày rậm
      for (const s of [-1, 1]) { BOX(P, 0.12, 0.16, 0.08, s * 0.24, 1.83, 0.8, DEN); MAY(P, s * 0.25, 1.98, 0.76, 0.28, dam) }
      // đồ đội: mũ len có quả bông
      TRUM(P, 0.3, 0.5, 0.3, 0, 2.22, 0.25, mu, 6); BALL(P, 0.14, 0, 2.46, 0.25, G.tuyet)
    },
  },
  {
    ma: 'boss-cut-bang', ten: 'Hoàng Đế Cụt Băng', he: 'bang', co: 'boss', cao: 6.95, rong: 10, nganSach: 1200, diemYeu: [0, 3.95, 1.75],
    ve: (P) => {
      // chân
      for (const s of [-1, 1]) BOX(P, 1.2, 0.35, 1.7, s * 0.85, 0.18, 0.5, G.cam)
      // thân, bụng trắng
      CAU(P, 2.0, 0, 2.6, 0, G.sau, 1, 1.25, 0.9); CAU(P, 1.6, 0, 2.4, 0.6, G.tuyet, 1, 1.2, 0.8)
      // đầu, hai mảng mặt trắng
      CAU(P, 1.3, 0, 4.9, 0.1, G.sau); for (const s of [-1, 1]) BALL(P, 0.62, s * 0.5, 4.95, 1.05, G.tuyet, 1, 1.1, 0.6)
      // mắt, mày, mỏ
      for (const s of [-1, 1]) { BOX(P, 0.3, 0.4, 0.14, s * 0.48, 5.0, 1.42, DEN); BOX(P, 0.1, 0.1, 0.14, s * 0.48 + 0.06, 5.1, 1.45, KEM); MAY(P, s * 0.52, 5.44, 1.32, 0.62, DEN, 0.4) }
      BOX(P, 0.7, 0.3, 0.75, 0, 4.62, 1.5, G.cam); BOX(P, 0.56, 0.14, 0.6, 0, 4.4, 1.42, '#e0702a')
      // điểm yếu: cái nơ đỏ ở cổ
      for (const s of [-1, 1]) HAT(P, 0.5, s * 0.52, 3.95, 1.5, G.do, 1.1, 0.85, 0.45)
      BALL(P, 0.26, 0, 3.95, 1.58, VANG)
      // cánh: bên trái xuôi, bên phải giơ lên cầm kem
      HOPX(P, 0.5, 2.6, 1.2, -2.15, 2.9, 0, G.sau, 0, -0.3); HOPX(P, 0.5, 2.4, 1.1, 2.6, 3.5, 0.5, G.sau, 0, -1.15)
      // cây kem ốc quế (quyền trượng)
      GAI(P, [3.75, 4.3, 0.6], [3.75, 3.0, 0.6], 0.42, G.que, 6); BALL(P, 0.55, 3.75, 4.6, 0.6, '#ff9ec4'); BALL(P, 0.42, 3.8, 5.25, 0.6, G.tim); HAT(P, 0.14, 3.85, 5.72, 0.6, G.do)
      // vương miện băng
      CYL(P, 0.72, 0.62, 0.3, 0, 6.15, 0.1, G.dam, 6)
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, sx = Math.sin(a), cz = Math.cos(a); GAI(P, [0.58 * sx, 6.25, 0.1 + 0.58 * cz], [0.8 * sx, 6.95, 0.1 + 0.8 * cz], 0.17, G.bang, 4) }
      // gai băng dọc lưng
      for (const [y, z] of [[4.6, -1.3], [3.6, -1.75], [2.6, -1.8], [1.6, -1.55]]) GAI(P, [0, y, z + 0.2], [0, y + 0.3, z - 0.7], 0.34, G.bang, 4)
    },
  },
]

// ════════ HỆ BÓNG ĐÊM ════════
const DOI_PTS = [[0, 0.12], [0.7, 0.35], [0.62, 0.05], [0.75, -0.2], [0.45, -0.1], [0.35, -0.32], [0, -0.12]]
const CHOP_PTS = [[0.12, 0], [-0.08, -0.38], [0.04, -0.38], [-0.1, -0.8], [0.2, -0.28], [0.08, -0.28], [0.28, 0]]
// trăng lưỡi liềm: cung ngoài bán kính 2,3 trừ đi đĩa bán kính 1,55 lệch tâm 1,2 — lưng dày 1,95 ở bên trái, hai mũi ở bên phải (cách tâm 1,8 theo x, ±1,43 theo y)
const TRANG_PTS = (() => {
  const Rn = 2.3, rt = 1.55, dx = 1.2, mx = (Rn * Rn - rt * rt + dx * dx) / (2 * dx), my = Math.sqrt(Rn * Rn - mx * mx), p = []
  const a0 = Math.atan2(my, mx), b0 = Math.atan2(my, mx - dx)
  for (let i = 0; i <= 8; i++) { const a = a0 + i * (2 * Math.PI - 2 * a0) / 8; p.push([Rn * Math.cos(a), Rn * Math.sin(a)]) }
  for (let i = 1; i < 6; i++) { const a = -b0 - i * (2 * Math.PI - 2 * b0) / 6; p.push([dx + rt * Math.cos(a), rt * Math.sin(a)]) }
  return p
})()
const BONG_DEM = [
  {
    ma: 'quai-doi-ngu-gat', ten: 'Dơi Ngủ Gật', he: 'bong-dem', co: 'nho', cao: 1.4, rong: 3, nganSach: 250, bay: true,
    ve: (P, o) => {
      const mau = o.mau || o.pick([D.tim, D.nhat, '#8e6fd6'])
      // cánh
      for (const s of [-1, 1]) DUN(P, DOI_PTS.map((p) => [s * p[0], p[1]]), 0.06, s * 0.28, 0.84, -0.05, D.dem)
      // thân
      BALL(P, 0.36, 0, 0.8, 0, mau)
      // chân
      for (const s of [-1, 1]) BOX(P, 0.08, 0.14, 0.08, s * 0.12, 0.42, 0, D.dem)
      // tai
      for (const s of [-1, 1]) GAI(P, [s * 0.2, 1.02, 0], [s * 0.36, 1.36, 0], 0.13, mau, 4)
      // đồ đội: mũ ngủ có quả bông
      GAI(P, [0, 1.08, 0], [0.26, 1.32, -0.04], 0.17, D.xanh, 5); HAT(P, 0.08, 0.28, 1.3, -0.04, D.trang)
      // mắt lim dim, miệng có một răng
      for (const s of [-1, 1]) { MAT(P, s * 0.14, 0.84, 0.32, 0.2, KEM, DEN, false); BOX(P, 0.23, 0.12, 0.09, s * 0.14, 0.93, 0.33, D.dem) }
      BOX(P, 0.14, 0.05, 0.06, 0, 0.66, 0.32, DEN); BOX(P, 0.06, 0.08, 0.05, 0.04, 0.62, 0.33, KEM)
    },
  },
  {
    ma: 'quai-bong-hu', ten: 'Bóng Tí Hù', he: 'bong-dem', co: 'nho', cao: 1.3, rong: 3, nganSach: 250,
    ve: (P, o) => {
      const mau = o.mau || o.pick([D.dem, D.tim, '#4b3d8f'])
      // thân: cái bóng lùn, gấu răng cưa
      CYL(P, 0.5, 0.55, 0.4, 0, 0.3, 0, mau, 8); VOM(P, 0.5, 0, 0.5, 0, mau, 8, 1.1)
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.5, sx = Math.sin(a), cz = Math.cos(a); GAI(P, [0.45 * sx, 0.16, 0.45 * cz], [0.72 * sx, 0.02, 0.72 * cz], 0.14, mau, 3) }
      // chỏm xoáy
      GAI(P, [0, 1.0, 0], [0.16, 1.3, 0], 0.12, mau)
      // tay giơ lên hù
      for (const s of [-1, 1]) { THANH(P, [s * 0.42, 0.55, 0.1], [s * 0.74, 0.95, 0.2], 0.16, mau); HAT(P, 0.13, s * 0.78, 1.02, 0.22, mau) }
      // mắt, lưỡi thè, má
      for (const s of [-1, 1]) { MAT(P, s * 0.18, 0.64, 0.44, 0.24, D.trang); HAT(P, 0.06, s * 0.36, 0.48, 0.38, D.hong) }
      BOX(P, 0.14, 0.2, 0.07, 0.02, 0.36, 0.5, D.hong)
    },
  },
  {
    ma: 'quai-mu-chop', ten: 'Mũ Chóp Lon Ton', he: 'bong-dem', co: 'nho', cao: 1.4, rong: 3, nganSach: 250,
    ve: (P, o) => {
      const mau = o.mau || o.pick([D.tim, '#4b3d8f', '#8e6fd6'])
      // chân
      for (const s of [-1, 1]) BOX(P, 0.14, 0.28, 0.2, s * 0.14, 0.14, 0.02, D.dem)
      // vành mũ, đai mũ
      CYL(P, 0.6, 0.64, 0.08, 0, 0.3, 0, D.dem, 6); TRUM(P, 0.45, 0.46, 0.1, 0, 0.39, 0, D.sao, 6)
      // thân mũ: hai khúc, chóp gập sang bên, ngôi sao ở chóp
      TRUM(P, 0.3, 0.44, 0.5, 0, 0.59, 0, mau, 6); TRUM(P, 0.17, 0.3, 0.3, 0.04, 0.99, 0, mau, 6); GAI(P, [0.06, 1.12, 0], [0.36, 1.3, 0], 0.17, mau, 6); HAT(P, 0.09, 0.4, 1.3, 0, D.sao)
      // mắt, mày, miệng nhếch
      for (const s of [-1, 1]) { MAT(P, s * 0.11, 0.68, 0.31, 0.16); MAY(P, s * 0.11, 0.81, 0.3, 0.2, D.dem) }
      HOPX(P, 0.16, 0.045, 0.05, 0.03, 0.52, 0.345, DEN, 0, 0.2)
    },
  },
  {
    ma: 'quai-cu-mat-tham', ten: 'Cú Mắt Thâm', he: 'bong-dem', co: 'nho', cao: 1.35, rong: 3, nganSach: 250,
    ve: (P, o) => {
      const mau = o.mau || o.pick([D.tim, D.may, '#7a6bb0'])
      // chân
      for (const s of [-1, 1]) BOX(P, 0.16, 0.08, 0.24, s * 0.16, 0.04, 0.1, D.ho)
      // thân quả trứng, bụng nhạt
      BALL(P, 0.46, 0, 0.58, 0, mau, 1, 1.2, 0.95); BALL(P, 0.3, 0, 0.42, 0.24, D.nhat, 1, 1.05, 0.6)
      // cánh khép, chỏm tai
      for (const s of [-1, 1]) { HAT(P, 0.22, s * 0.44, 0.52, -0.02, D.dem, 0.5, 1.5, 1); GAI(P, [s * 0.22, 1.0, 0.05], [s * 0.36, 1.35, 0.05], 0.12, mau, 4) }
      // mắt to trợn vì thức khuya, quầng thâm bên dưới
      for (const s of [-1, 1]) { MAT(P, s * 0.17, 0.82, 0.36, 0.26, D.trang, DEN, true, 0.1); BOX(P, 0.26, 0.07, 0.08, s * 0.17, 0.64, 0.38, D.dem) }
      // mỏ
      HAT(P, 0.07, 0, 0.7, 0.46, D.ho, 0.8, 1.2, 1)
      // cốc nước nóng cầm bên cánh
      CYL(P, 0.11, 0.09, 0.16, 0.52, 0.34, 0.26, D.trang, 5); HAT(P, 0.05, 0.54, 0.52, 0.26, '#d9d2cf', 0.8, 1.4, 0.8)
    },
  },
  {
    ma: 'quai-goi-mong-du', ten: 'Gối Mộng Du', he: 'bong-dem', co: 'nho', cao: 1.4, rong: 3, nganSach: 250,
    ve: (P, o) => {
      const mau = o.mau || o.pick([D.trang, '#cfc4f2', '#bfe3f0'])
      // chân đi dép bông
      for (const s of [-1, 1]) BOX(P, 0.18, 0.28, 0.26, s * 0.2, 0.14, 0.04, D.hong)
      // thân: cái gối, bốn góc nhọn, hai sọc
      BOX(P, 0.8, 0.86, 0.34, 0, 0.7, 0, mau)
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) HAT(P, 0.12, sx * 0.4, 0.7 + sy * 0.43, 0, mau)
      for (const x of [-0.29, 0.29]) BOX(P, 0.08, 0.88, 0.36, x, 0.7, 0, D.nhat)
      // tay duỗi thẳng ra trước
      for (const s of [-1, 1]) { THANH(P, [s * 0.36, 0.74, 0.12], [s * 0.36, 0.76, 0.62], 0.1, mau); HAT(P, 0.09, s * 0.36, 0.76, 0.66, mau) }
      // mắt nhắm, má, miệng ngáy, giọt dãi
      for (const s of [-1, 1]) { HOPX(P, 0.16, 0.04, 0.05, s * 0.13, 0.9, 0.18, DEN, 0, -s * 0.2); HAT(P, 0.05, s * 0.17, 0.72, 0.18, D.hong) }
      BOX(P, 0.1, 0.1, 0.05, 0, 0.6, 0.18, DEN); HAT(P, 0.04, 0.09, 0.48, 0.2, D.xanh, 0.8, 1.5, 0.8)
      // dấu ngủ khò bay trên đầu
      HOPX(P, 0.2, 0.045, 0.045, 0.42, 1.36, 0.05, D.sao); HOPX(P, 0.26, 0.045, 0.045, 0.42, 1.27, 0.05, D.sao, 0, 0.75); HOPX(P, 0.2, 0.045, 0.045, 0.42, 1.18, 0.05, D.sao)
    },
  },
  {
    ma: 'quai-may-den', ten: 'Mây Đen Cáu Kỉnh', he: 'bong-dem', co: 'vua', cao: 2.6, rong: 4, nganSach: 400, bay: true,
    ve: (P, o) => {
      const mau = o.mau || o.pick([D.may, '#6a629c', '#514a85'])
      // thân: đám mây năm cục
      CAU(P, 0.75, 0, 1.7, 0, mau, 1.2, 0.9, 1); BALL(P, 0.55, -0.85, 1.6, 0, D.mayDam); BALL(P, 0.5, 0.85, 1.55, 0.05, D.mayDam); BALL(P, 0.5, 0.35, 2.1, -0.1, mau); BALL(P, 0.42, -0.4, 2.1, 0, mau)
      // tia chớp và mưa dưới bụng
      DUN(P, CHOP_PTS, 0.1, -0.35, 1.2, 0.1, D.sao)
      for (const [x, y, z] of [[0.3, 0.85, 0.2], [0.65, 0.6, -0.1], [0.1, 0.5, -0.2], [0.85, 0.95, 0.15]]) HAT(P, 0.07, x, y, z, D.xanh, 1, 1.8, 1)
      // mắt, mày, miệng méo
      for (const s of [-1, 1]) { MAT(P, s * 0.28, 1.75, 0.74, 0.3, KEM, DEN, true, 0.18); MAY(P, s * 0.3, 2.0, 0.74, 0.4, D.dem) }
      HOPX(P, 0.3, 0.08, 0.12, 0, 1.42, 0.7, DEN, 0, -0.15)
    },
  },
  {
    ma: 'quai-choi-bay', ten: 'Chổi Bay Tóc Rối', he: 'bong-dem', co: 'vua', cao: 2.6, rong: 4, nganSach: 400, bay: true,
    ve: (P, o) => {
      const mau = o.mau || o.pick(['#e3c16f', '#d7a85a', '#e9d59a']), soi = '#b98a3e', go = '#8a5a3c'
      // thân: bó rơm xoè, hai lớp tua nhọn lơ lửng khỏi mặt đất
      TRUM(P, 0.28, 0.78, 0.9, 0, 0.9, 0, mau, 8)
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + 0.3, sx = Math.sin(a), cz = Math.cos(a), b = a + Math.PI / 6, bx = Math.sin(b), bz = Math.cos(b)
        GAI(P, [0.58 * sx, 0.5, 0.58 * cz], [0.8 * sx, 0.14, 0.8 * cz], 0.2, mau, 3)
        GAI(P, [0.5 * bx, 0.5, 0.5 * bz], [0.62 * bx, 0.2, 0.62 * bz], 0.18, soi, 3)
      }
      // đai buộc, nơ
      TRUM(P, 0.32, 0.32, 0.14, 0, 1.4, 0, D.tim, 6); for (const s of [-1, 1]) HAT(P, 0.14, s * 0.16, 1.4, 0.31, D.hong, 1, 0.8, 0.5)
      // tóc rối: mấy cọng rơm chĩa ngang ở đai
      for (const [x, y, z] of [[0.62, 1.7, 0], [-0.6, 1.64, 0.1], [0.5, 1.3, -0.3], [-0.55, 1.26, -0.2]]) GAI(P, [x * 0.45, 1.45, z * 0.45], [x, y, z], 0.07, soi, 3)
      // cán chổi dài, núm sao
      THANH(P, [0, 1.45, 0], [0.22, 2.5, -0.12], 0.12, go); HAT(P, 0.1, 0.23, 2.52, -0.12, D.sao)
      // tay que
      for (const s of [-1, 1]) { THANH(P, [s * 0.5, 0.95, 0.1], [s * 0.95, 1.25, 0.3], 0.07, D.dem); HAT(P, 0.09, s * 0.98, 1.28, 0.32, D.dem) }
      // mắt, mày, miệng cười khoe một răng
      for (const s of [-1, 1]) { MAT(P, s * 0.17, 1.0, 0.43, 0.24, KEM, DEN, true, 0.2); MAY(P, s * 0.18, 1.2, 0.36, 0.3, D.dem) }
      BOX(P, 0.34, 0.12, 0.1, 0, 0.7, 0.57, DEN); BOX(P, 0.1, 0.09, 0.1, 0.07, 0.73, 0.59, KEM)
      // sao rơi dưới gấu chổi
      HAT(P, 0.09, 0.5, 0.3, 0.6, D.sao); HAT(P, 0.07, -0.66, 0.42, 0.35, D.sao); HAT(P, 0.06, 0.1, 0.1, 0.66, D.sao)
    },
  },
  {
    ma: 'boss-trang-khuyet', ten: 'Vua Trăng Khuyết', he: 'bong-dem', co: 'boss', cao: 6.95, rong: 10, nganSach: 1200, diemYeu: [2.25, 4.25, 0.2],
    ve: (P) => {
      const cx = 0.5, cy = 3.85, mx = cx - 1.28, zf = 0.6 // mx: giữa mặt · zf: mặt trước của trăng
      // bệ mây: bảy cụm hai tông
      CAU(P, 1.6, 0.2, 0.95, 0, D.may, 1.35, 0.6, 1.05)
      for (const [r, x, y, z, c] of [[1.0, -1.9, 1.0, 0.2, D.mayDam], [1.05, 2.3, 1.0, 0.1, D.mayDam], [0.9, 0.4, 0.85, 1.2, D.may], [0.85, 0.3, 0.9, -1.2, D.mayDam], [0.7, -1.1, 0.7, 1.1, D.nhat], [0.7, 1.6, 0.7, 1.0, D.nhat]]) BALL(P, r, x, y, z, c)
      // thân: trăng lưỡi liềm dày, hố trăng
      DUN(P, TRANG_PTS, 1.2, cx, cy, 0, D.sao)
      DIAZ(P, 0.3, cx - 1.6, cy - 1.05, zf + 0.012, D.ho); DIAZ(P, 0.2, cx - 0.7, cy + 1.85, zf + 0.012, D.ho); DIAZ(P, 0.17, cx - 0.1, cy - 1.95, zf + 0.012, D.ho); DIAZ(P, 0.13, cx + 1.1, cy + 1.75, zf + 0.012, D.ho)
      // mặt: kính râm to kín bề ngang mặt, mày, miệng nhếch khoe răng, má
      for (const s of [-1, 1]) {
        BOX(P, 0.92, 0.6, 0.18, mx + s * 0.55, cy + 0.38, zf + 0.08, DEN)
        HOPX(P, 0.36, 0.07, 0.19, mx + s * 0.55 - 0.12, cy + 0.47, zf + 0.09, D.trang, 0, 0.6); HOPX(P, 0.18, 0.05, 0.19, mx + s * 0.55 + 0.13, cy + 0.36, zf + 0.09, D.trang, 0, 0.6)
        HOPX(P, 0.7, 0.15, 0.16, mx + s * 0.55, cy + 0.88, zf + 0.07, D.dem, 0, s * 0.3)
      }
      BOX(P, 0.3, 0.12, 0.14, mx, cy + 0.52, zf + 0.06, DEN)
      HOPX(P, 0.8, 0.15, 0.16, mx + 0.08, cy - 0.55, zf + 0.06, D.dem, 0, 0.2); BOX(P, 0.14, 0.13, 0.17, mx + 0.3, cy - 0.46, zf + 0.07, D.trang)
      DIAZ(P, 0.18, mx - 0.72, cy - 0.2, zf + 0.012, D.hong); DIAZ(P, 0.18, mx + 0.74, cy - 0.2, zf + 0.012, D.hong)
      // đồ đội: vương miện vàng đội lệch, đai tím, bốn viên ngọc
      DUN(P, XOAY([[-0.8, 0], [0.8, 0], [0.92, 0.8], [0.45, 0.42], [0, 0.9], [-0.45, 0.42], [-0.92, 0.8]], 0.26, 0.92), 1.3, cx - 0.6, cy + 2.0, 0, L.nong)
      HOPX(P, 1.36, 0.16, 0.06, cx - 0.63, cy + 2.11, 0.665, D.tim, 0, 0.26); HAT(P, 0.14, cx - 0.67, cy + 2.27, 0.7, L.do)
      for (const [x, y, c] of [[0.628, 0.928, D.xanh], [-0.213, 0.8, L.do], [-1.006, 0.493, D.xanh]]) HAT(P, 0.13, cx - 0.6 + x, cy + 2.0 + y, 0, c)
      // chóp mũ ngủ thò ra sau vương miện, rủ xuống, quả bông
      GAI(P, [cx - 0.8, cy + 2.35, -0.1], [cx - 2.4, cy + 2.72, -0.1], 0.5, D.tim, 6); THANH(P, [cx - 2.4, cy + 2.72, -0.1], [cx - 2.75, cy + 2.05, -0.1], 0.16, D.tim); BALL(P, 0.26, cx - 2.8, cy + 1.9, -0.1, D.trang)
      // điểm yếu: ngôi sao xanh trong vòng sáng, treo ở mũi trăng trên
      THANH(P, [2.25, 5.25, 0], [2.25, 4.8, 0], 0.07, D.trang); DUN(P, SAO(0.55), 0.3, 2.25, 4.25, 0, D.xanh); VONG(P, 0.74, 0.06, 2.25, 4.25, 0, D.trang, 8)
      // tay mây: tay trái cầm quyền trượng sao, tay phải chỉ thẳng ra trước
      BALL(P, 0.42, -2.55, 2.7, 0.9, D.trang); THANH(P, [-2.45, 1.5, 0.9], [-2.75, 4.7, 0.9], 0.14, D.ho); DUN(P, SAO(0.5), 0.26, -2.78, 5.05, 0.9, D.sao); HAT(P, 0.14, -2.78, 5.05, 1.06, D.hong)
      BALL(P, 0.42, 3.0, 2.9, 1.0, D.trang); GAI(P, [3.0, 2.95, 1.2], [3.1, 3.05, 2.0], 0.2, D.trang, 5); HAT(P, 0.16, 2.72, 3.2, 1.1, D.trang)
      // sao nhỏ bay quanh
      HAT(P, 0.16, -2.3, 6.2, 0.3, D.sao); HAT(P, 0.12, 3.3, 4.6, 0.4, D.sao); HAT(P, 0.14, -3.0, 3.6, 0.5, D.sao); HAT(P, 0.1, 1.6, 6.5, 0.2, D.trang); HAT(P, 0.1, 3.4, 1.9, 0.9, D.sao)
    },
  },
]

// ════════ HỆ MÁY MÓC ════════
// nam châm chữ U úp ngược: vòm ngoài bán kính 0,55, vòm trong 0,2, hai chân thẳng xuống y = 0
const NAM_CHAM_PTS = (() => {
  const Rn = 0.55, rt = 0.2, cy = 0.68, p = [[-Rn, 0]]
  for (let i = 0; i <= 6; i++) { const a = Math.PI - i * Math.PI / 6; p.push([Rn * Math.cos(a), cy + Rn * Math.sin(a)]) }
  p.push([Rn, 0], [rt, 0])
  for (let i = 0; i <= 4; i++) { const a = i * Math.PI / 4; p.push([rt * Math.cos(a), cy + rt * Math.sin(a)]) }
  p.push([-rt, 0])
  return p
})()
const MAY_MOC = [
  {
    ma: 'quai-bao-thuc', ten: 'Báo Thức Réo', he: 'may-moc', co: 'nho', cao: 1.35, rong: 3, nganSach: 250,
    ve: (P, o) => {
      const mau = o.mau || o.pick([M.do, M.vang, M.den])
      // chân
      for (const s of [-1, 1]) HOPX(P, 0.12, 0.24, 0.14, s * 0.3, 0.14, 0, M.dam, 0, s * 0.35)
      // thân: hộp đồng hồ tròn, mặt số, ba vạch giờ
      TRUN(P, 0.5, 0.36, 0, 0.62, 0, mau, 8, 'z'); DIAZ(P, 0.42, 0, 0.62, 0.185, KEM, 8)
      for (const [x, y] of [[0, 0.96], [0.34, 0.62], [-0.34, 0.62]]) BOX(P, 0.08, 0.08, 0.03, x, y, 0.19, M.dam)
      // đồ đội: hai chuông và búa gõ
      for (const s of [-1, 1]) BALL(P, 0.2, s * 0.32, 1.12, 0, M.thep, 1, 0.7, 1)
      THANH(P, [0, 1.08, 0], [0, 1.26, 0], 0.06, M.dam); HAT(P, 0.08, 0, 1.27, 0, M.dam)
      // mắt, mày, ria mép bằng hai kim đồng hồ
      for (const s of [-1, 1]) { BOX(P, 0.1, 0.15, 0.04, s * 0.15, 0.72, 0.2, DEN); MAY(P, s * 0.15, 0.86, 0.2, 0.2); HOPX(P, 0.26, 0.05, 0.04, s * 0.12, 0.47, 0.2, DEN, 0, -s * 0.45) }
      BOX(P, 0.08, 0.08, 0.06, 0, 0.53, 0.2, M.do)
    },
  },
  {
    ma: 'quai-lo-xo', ten: 'Lò Xo Nhún', he: 'may-moc', co: 'nho', cao: 1.4, rong: 3, nganSach: 250,
    ve: (P, o) => {
      const mau = o.mau || o.pick([M.vang, M.den, M.cam])
      // chân: đế
      CYL(P, 0.3, 0.34, 0.1, 0, 0.05, 0, M.dam, 6)
      // thân: lò xo xoắn
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 2, b = a + Math.PI / 2; THANH(P, [0.2 * Math.cos(a), 0.1 + k * 0.12, 0.2 * Math.sin(a)], [0.2 * Math.cos(b), 0.22 + k * 0.12, 0.2 * Math.sin(b)], 0.07, M.thep) }
      // đầu, hai bu lông tai
      BOX(P, 0.56, 0.46, 0.46, 0, 1.05, 0, mau)
      for (const s of [-1, 1]) HAT(P, 0.1, s * 0.3, 1.05, 0, M.dam)
      // đồ đội: ăng-ten
      THANH(P, [0, 1.28, 0], [0, 1.34, 0], 0.05, M.dam); HAT(P, 0.06, 0, 1.34, 0, M.do)
      // mắt, mày, miệng lưới
      for (const s of [-1, 1]) { MAT(P, s * 0.13, 1.1, 0.24, 0.17, KEM, DEN, false); MAY(P, s * 0.13, 1.23, 0.24, 0.2, M.dam) }
      BOX(P, 0.26, 0.08, 0.05, 0, 0.92, 0.235, DEN); BOX(P, 0.04, 0.08, 0.06, 0, 0.92, 0.24, mau)
    },
  },
  {
    ma: 'quai-quat-bay', ten: 'Quạt Vù Vù', he: 'may-moc', co: 'nho', cao: 1.4, rong: 3, nganSach: 250, bay: true,
    ve: (P, o) => {
      const mau = o.mau || o.pick([M.den, M.vang, M.cam])
      // thân
      BALL(P, 0.4, 0, 0.75, 0, mau, 1, 0.85, 1); CYL(P, 0.43, 0.43, 0.08, 0, 0.75, 0, M.dam, 8)
      // mắt một con (ống kính), mày
      TRUN(P, 0.2, 0.12, 0, 0.78, 0.36, M.dam, 8, 'z'); DIAZ(P, 0.15, 0, 0.78, 0.425, KEM, 8); BOX(P, 0.12, 0.14, 0.04, 0.02, 0.77, 0.43, DEN)
      HOPX(P, 0.4, 0.07, 0.08, 0, 1.0, 0.36, M.dam, 0, 0.25)
      // cánh quạt trên đầu
      THANH(P, [0, 1.05, 0], [0, 1.26, 0], 0.07, M.dam); BOX(P, 1.1, 0.03, 0.16, 0, 1.27, 0, M.sang, 0.4); BOX(P, 1.1, 0.03, 0.16, 0, 1.27, 0, M.sang, 0.4 + Math.PI / 2); HAT(P, 0.07, 0, 1.3, 0, M.do)
      // tay: hai càng kẹp treo dưới
      for (const s of [-1, 1]) { THANH(P, [s * 0.2, 0.45, 0.1], [s * 0.26, 0.2, 0.2], 0.06, M.dam); HAT(P, 0.09, s * 0.26, 0.17, 0.22, M.thep) }
      // đèn hai bên
      HAT(P, 0.08, -0.44, 0.75, 0, M.do); HAT(P, 0.08, 0.44, 0.75, 0, M.la)
    },
  },
  {
    ma: 'quai-nam-cham', ten: 'Nam Châm Hút Hít', he: 'may-moc', co: 'nho', cao: 1.3, rong: 3, nganSach: 250,
    ve: (P, o) => {
      const mau = o.mau || o.pick([M.do, M.xanh, M.cam])
      // thân: nam châm chữ U úp ngược, đi bằng hai cực
      DUN(P, NAM_CHAM_PTS, 0.3, 0, 0.04, 0, mau)
      // chân: hai đầu cực bọc thép
      for (const s of [-1, 1]) BOX(P, 0.39, 0.26, 0.34, s * 0.375, 0.13, 0, M.sang)
      // tia điện giật giữa hai cực
      HOPX(P, 0.22, 0.045, 0.05, -0.05, 0.42, 0, M.vang, 0, 0.6); HOPX(P, 0.22, 0.045, 0.05, 0.05, 0.3, 0, M.vang, 0, 0.6)
      // đồ bị hút dính vào: đai ốc, kẹp giấy, đinh vít
      HAT(P, 0.08, -0.62, 0.5, 0.05, M.thep); HAT(P, 0.07, 0.64, 0.8, 0.08, M.dam); HAT(P, 0.06, 0.44, 1.18, 0.1, M.thep, 0.6, 1.6, 0.6)
      // mắt, mày, miệng
      for (const s of [-1, 1]) { MAT(P, s * 0.17, 1.03, 0.15, 0.16, KEM, DEN, true, 0.06); MAY(P, s * 0.17, 1.16, 0.16, 0.18, M.dam) }
      BOX(P, 0.1, 0.04, 0.05, 0, 0.95, 0.16, DEN)
    },
  },
  {
    ma: 'quai-bong-den', ten: 'Bóng Đèn Chập Chờn', he: 'may-moc', co: 'nho', cao: 1.4, rong: 3, nganSach: 250,
    ve: (P, o) => {
      const mau = o.mau || o.pick([M.vang, '#ffe9a8', M.den])
      // chân dây điện
      for (const s of [-1, 1]) { THANH(P, [s * 0.08, 0.16, 0], [s * 0.2, 0.03, 0.06], 0.05, M.dam, 3); HAT(P, 0.07, s * 0.22, 0.04, 0.1, M.dam, 1.2, 0.6, 1.6) }
      // đui xoáy
      CYL(P, 0.22, 0.17, 0.28, 0, 0.28, 0, M.thep, 6); BOX(P, 0.46, 0.04, 0.46, 0, 0.24, 0, M.dam); BOX(P, 0.48, 0.04, 0.48, 0, 0.34, 0, M.dam)
      // thân: cổ bóng và bầu thuỷ tinh
      CYL(P, 0.32, 0.22, 0.24, 0, 0.52, 0, mau, 6); BALL(P, 0.42, 0, 0.9, 0, mau, 1, 1.05, 1)
      // tia sáng chớp tắt quanh đầu
      for (const a of [0.1, 0.65, 2.49, 3.04]) HOPX(P, 0.17, 0.055, 0.055, 0.62 * Math.cos(a), 0.92 + 0.62 * Math.sin(a), 0, SANG, 0, a)
      // mắt (một bên chập điện đang nháy), mày, miệng méo
      MAT(P, -0.16, 0.96, 0.37, 0.2, KEM, DEN, false); HOPX(P, 0.2, 0.05, 0.06, 0.16, 0.96, 0.38, DEN, 0, -0.2)
      for (const s of [-1, 1]) MAY(P, s * 0.16, 1.13, 0.34, 0.22, M.dam)
      HOPX(P, 0.2, 0.05, 0.06, 0, 0.72, 0.39, DEN, 0, 0.15)
    },
  },
  {
    ma: 'quai-may-ban-nuoc', ten: 'Máy Bán Nước Cáu', he: 'may-moc', co: 'vua', cao: 2.45, rong: 4, nganSach: 400,
    ve: (P, o) => {
      const mau = o.mau || o.pick([M.do, M.xanh, M.la])
      // chân
      for (const s of [-1, 1]) BOX(P, 0.3, 0.3, 0.4, s * 0.35, 0.15, 0.05, M.dam)
      // thân hộp, nóc
      BOX(P, 1.3, 2.0, 0.9, 0, 1.3, 0, mau); BOX(P, 1.36, 0.12, 0.96, 0, 2.36, 0, M.dam)
      // tay
      for (const s of [-1, 1]) { THANH(P, [s * 0.65, 1.5, 0], [s * 1.0, 1.05, 0.25], 0.16, M.dam); BALL(P, 0.16, s * 1.03, 0.98, 0.3, M.thep) }
      // mắt, mày
      for (const s of [-1, 1]) { MAT(P, s * 0.3, 1.95, 0.47, 0.3); MAY(P, s * 0.31, 2.2, 0.47, 0.38, M.dam) }
      // miệng: ô kính bày lon nước như hàm răng
      BOX(P, 0.9, 0.46, 0.06, -0.12, 1.36, 0.46, M.man)
      ;[M.vang, M.den, M.cam, KEM].forEach((c, i) => BOX(P, 0.15, 0.26, 0.07, -0.45 + i * 0.22, 1.42, 0.47, c))
      // bảng bấm, nút
      BOX(P, 0.2, 0.46, 0.05, 0.5, 1.36, 0.46, M.sang); BOX(P, 0.1, 0.1, 0.06, 0.5, 1.48, 0.47, M.vang)
      // khe trả đồ, lon nước lăn ra như lưỡi
      BOX(P, 0.7, 0.22, 0.06, 0, 0.62, 0.46, DEN); TRUN(P, 0.09, 0.26, 0.1, 0.56, 0.5, M.cam, 6, 'x')
    },
  },
  {
    ma: 'quai-may-nuong-banh', ten: 'Máy Nướng Bánh Bật Tưng', he: 'may-moc', co: 'vua', cao: 2.55, rong: 4, nganSach: 400,
    ve: (P, o) => {
      const mau = o.mau || o.pick([M.do, '#f0b84a', M.den]), banh = '#e8c088', vo = '#b9783f'
      // chân
      for (const s of [-1, 1]) BOX(P, 0.3, 0.24, 0.42, s * 0.5, 0.12, 0.2, M.dam)
      // thân: đế, hộp máy, nóc bo tròn
      BOX(P, 1.56, 0.14, 0.96, 0, 0.3, 0, M.dam); BOX(P, 1.5, 0.95, 0.9, 0, 0.84, 0, mau); TRUN(P, 0.45, 1.5, 0, 1.3, 0, mau, 8, 'x')
      // hai khe nướng, hai lát bánh: một lát vừa bật lên, một lát bay vèo
      for (const z of [-0.17, 0.17]) BOX(P, 1.1, 0.06, 0.14, 0, 1.73, z, M.man)
      BOX(P, 0.8, 0.6, 0.1, -0.12, 1.92, 0.17, banh); BOX(P, 0.84, 0.1, 0.12, -0.12, 2.24, 0.17, vo)
      HOPX(P, 0.8, 0.6, 0.1, 0.22, 2.12, -0.17, banh, 0, 0.3); HAT(P, 0.09, 0.3, 2.12, -0.1, M.vang, 1.2, 1.2, 0.5)
      // cần gạt bên hông, núm vặn
      BOX(P, 0.06, 0.5, 0.1, 0.78, 0.95, 0.2, M.dam); BOX(P, 0.16, 0.1, 0.2, 0.84, 1.1, 0.2, M.sang); HAT(P, 0.09, 0.55, 0.52, 0.46, M.sang, 1, 1, 0.5)
      // tay
      for (const s of [-1, 1]) { THANH(P, [s * 0.75, 0.9, 0.3], [s * 1.15, 0.62, 0.5], 0.14, M.dam); HAT(P, 0.14, s * 1.2, 0.58, 0.54, M.thep) }
      // mắt, mày
      for (const s of [-1, 1]) { MAT(P, s * 0.3, 1.1, 0.45, 0.28, KEM, DEN, true, 0.1); MAY(P, s * 0.31, 1.34, 0.44, 0.36, M.dam) }
      // miệng: thanh nung đỏ rực
      BOX(P, 0.6, 0.22, 0.06, -0.1, 0.66, 0.45, M.man); for (const y of [0.61, 0.71]) BOX(P, 0.52, 0.04, 0.07, -0.1, y, 0.455, M.cam)
      // dây điện kéo theo
      THANH(P, [-0.75, 0.4, -0.3], [-1.2, 0.08, -0.5], 0.06, M.dam, 3); BOX(P, 0.16, 0.12, 0.2, -1.26, 0.07, -0.54, M.sang)
    },
  },
  {
    ma: 'boss-sat-vun', ten: 'Đại Rô-bốt Sắt Vụn', he: 'may-moc', co: 'boss', cao: 6.65, rong: 10, nganSach: 1200, diemYeu: [0.85, 3.7, 1.25],
    ve: (P) => {
      // chân: hai dải xích, bánh xe, chắn bùn
      for (const s of [-1, 1]) { BOX(P, 1.0, 1.0, 2.6, s * 1.3, 0.5, 0, M.dam); for (const z of [-0.8, 0.8]) TRUN(P, 0.38, 1.1, s * 1.3, 0.5, z, M.vang, 6, 'x'); BOX(P, 1.06, 0.14, 2.7, s * 1.3, 1.02, 0, M.vang) }
      // hông
      BOX(P, 1.7, 0.7, 1.4, 0, 1.25, 0, M.dam)
      // thân: thùng máy giặt, cửa tròn có đồ đang quay
      BOX(P, 3.0, 2.6, 2.0, 0, 2.9, 0, M.thep)
      VONG(P, 0.72, 0.14, -0.55, 2.55, 1.0, M.sang, 10); DIAZ(P, 0.7, -0.55, 2.55, 1.03, M.xanh, 10); HAT(P, 0.2, -0.7, 2.4, 1.06, M.den, 1, 1, 0.3); HAT(P, 0.14, -0.35, 2.75, 1.06, KEM, 1, 1, 0.3)
      // điểm yếu: nút đỏ to trên ngực
      TRUN(P, 0.5, 0.12, 0.85, 3.7, 1.02, M.vang, 8, 'z'); TRUN(P, 0.36, 0.22, 0.85, 3.7, 1.14, M.do, 8, 'z')
      // bảng đèn, sọc cảnh báo
      ;[M.den, M.vang, M.la].forEach((c, i) => BOX(P, 0.22, 0.22, 0.08, -1.1 + i * 0.4, 3.85, 1.02, c))
      for (const x of [0.4, 0.85, 1.3]) HOPX(P, 0.16, 0.5, 0.06, x, 2.1, 1.01, M.vang, 0, -0.5)
      // cổ, đầu: ti vi cũ, màn hình, hai núm vặn
      CYL(P, 0.5, 0.5, 0.2, 0, 4.25, 0.1, M.dam, 6); BOX(P, 2.0, 1.5, 1.5, 0, 5.05, 0.1, M.dam); BOX(P, 1.6, 1.1, 0.1, -0.1, 5.05, 0.86, M.man)
      BOX(P, 0.12, 0.3, 0.1, 0.86, 5.3, 0.86, M.sang); BOX(P, 0.12, 0.12, 0.12, 0.86, 4.8, 0.87, M.do)
      // đồ đội: ăng-ten râu
      for (const s of [-1, 1]) { THANH(P, [s * 0.2, 5.8, 0], [s * 0.9, 6.5, 0], 0.08, M.thep); HAT(P, 0.12, s * 0.92, 6.52, 0, M.do) }
      // mặt trên màn hình: mắt, mày, miệng răng cưa
      for (const s of [-1, 1]) { BOX(P, 0.36, 0.4, 0.08, -0.1 + s * 0.4, 5.15, 0.92, M.den); BOX(P, 0.16, 0.2, 0.08, -0.1 + s * 0.34, 5.1, 0.94, DEN); HOPX(P, 0.46, 0.1, 0.08, -0.1 + s * 0.4, 5.47, 0.92, M.den, 0, s * 0.35) }
      for (let i = 0; i < 4; i++) BOX(P, 0.2, 0.12, 0.08, -0.55 + i * 0.3, 4.7 + (i % 2) * 0.1, 0.92, M.den)
      // tay trái: ống hút bụi
      BALL(P, 0.55, -1.8, 3.8, 0, M.dam); THANH(P, [-1.9, 3.7, 0.1], [-2.9, 2.6, 0.6], 0.5, M.cam); THANH(P, [-2.9, 2.6, 0.6], [-2.9, 1.5, 1.5], 0.42, M.cam); BOX(P, 0.9, 0.3, 0.5, -2.9, 1.3, 1.7, M.dam)
      // tay phải: càng kẹp giơ lên
      BALL(P, 0.55, 1.8, 3.8, 0, M.dam); THANH(P, [1.9, 3.8, 0.1], [3.0, 4.3, 0.5], 0.45, M.thep); THANH(P, [3.0, 4.3, 0.5], [3.3, 5.2, 0.9], 0.38, M.thep); BALL(P, 0.4, 3.3, 5.3, 0.9, M.dam)
      GAI(P, [3.15, 5.5, 0.9], [2.9, 6.3, 1.1], 0.2, M.vang, 4); GAI(P, [3.5, 5.5, 0.9], [3.8, 6.25, 1.1], 0.2, M.vang, 4)
      // ống khói sau lưng
      CYL(P, 0.22, 0.26, 1.2, 1.0, 4.6, -0.8, M.dam, 6); BALL(P, 0.3, 1.05, 5.5, -0.85, '#d9d2cf'); BALL(P, 0.22, 1.25, 5.95, -0.9, '#d9d2cf')
    },
  },
]

// ════════ HỆ SA MẠC ════════ (cùng vùng 'sa-mac' của kho cây và kho thú: xương rồng, cát, đất nung)
const SA_MAC = [
  {
    ma: 'quai-xuong-rong', ten: 'Xương Rồng Đấm Bốc', he: 'sa-mac', co: 'nho', cao: 1.4, rong: 3, nganSach: 250,
    ve: (P, o) => {
      const mau = o.mau || o.pick([SM.xr, '#5db586', '#6bbf6a'])
      // chân: cái chậu đất nung nó nhảy lò cò
      TRUM(P, 0.44, 0.3, 0.42, 0, 0.21, 0, SM.nung, 6)
      // thân: trụ tám múi, chỏm tròn
      TRUM(P, 0.33, 0.36, 0.56, 0, 0.7, 0, mau, 8); VOM(P, 0.33, 0, 0.98, 0, mau, 6, 0.7)
      // tay: hai nhánh giơ găng đấm bốc
      for (const s of [-1, 1]) { THANH(P, [s * 0.3, 0.7, 0], [s * 0.6, 0.72, 0.08], 0.15, mau, 4); THANH(P, [s * 0.58, 0.68, 0.08], [s * 0.6, 0.98 + s * 0.06, 0.16], 0.15, mau, 4); BOX(P, 0.26, 0.28, 0.26, s * 0.61, 1.12 + s * 0.06, 0.2, SM.do) }
      // đồ đội: bông hoa trên đỉnh; hai cái gai
      HAT(P, 0.13, 0.1, 1.24, 0, HONG, 1.2, 0.6, 1.2); HAT(P, 0.06, 0.1, 1.31, 0, SM.vang)
      for (const [x, y, z] of [[-0.36, 0.56, 0.1], [0.3, 1.02, 0.12]]) HAT(P, 0.05, x, y, z, KEM, 1.6, 0.6, 0.6)
      // mắt, mày, miệng nhếch
      for (const s of [-1, 1]) { MAT(P, s * 0.13, 0.8, 0.325, 0.17, KEM, DEN, false); MAY(P, s * 0.13, 0.94, 0.335, 0.2, SM.xrDam) }
      HOPX(P, 0.14, 0.05, 0.05, 0.02, 0.62, 0.34, DEN, 0, 0.2)
    },
  },
  {
    ma: 'quai-cat-loc', ten: 'Cát Lốc Chóng Mặt', he: 'sa-mac', co: 'nho', cao: 1.4, rong: 3, nganSach: 250,
    ve: (P, o) => {
      const mau = o.mau || o.pick([SM.catDam, SM.dat, '#e8c98a'])
      // thân: phễu gió xoáy bốn tầng lệch nhau, mũi phễu chạm đất
      TRUM(P, 0.2, 0.06, 0.26, 0.04, 0.13, 0, SM.daDam, 6); TRUM(P, 0.34, 0.2, 0.26, -0.06, 0.39, 0, mau, 6); TRUM(P, 0.5, 0.34, 0.28, 0.05, 0.66, 0, SM.cat, 6); TRUM(P, 0.66, 0.5, 0.28, -0.03, 0.94, 0, mau, 6)
      // lòng phễu: hai vòng lệch tâm cho ra dáng xoáy
      DIA(P, 0.52, -0.03, 1.085, 0, SM.daDam, 6); DIA(P, 0.28, 0.06, 1.09, -0.06, SM.nungDam, 6)
      // đồ bị cuốn theo: sỏi, lá xương rồng, mảnh gốm
      HAT(P, 0.08, 0.66, 0.42, 0.1, SM.nungDam); HAT(P, 0.1, -0.74, 0.76, 0, SM.xr, 1.4, 0.5, 0.8); HAT(P, 0.07, 0.84, 1.0, 0.05, SM.nung)
      // vệt gió
      HOPX(P, 0.34, 0.05, 0.05, -0.5, 0.46, 0.2, KEM, 0, -0.25)
      // mắt chóng mặt một to một nhỏ nhô lên khỏi miệng phễu, mày lệch
      MAT(P, -0.2, 1.22, 0.42, 0.25, KEM, DEN, true); MAT(P, 0.22, 1.19, 0.42, 0.17, KEM, DEN, false)
      MAY(P, 0.22, 1.33, 0.43, 0.2, SM.nungDam, 0.5)
      // miệng méo thè lưỡi
      HOPX(P, 0.22, 0.06, 0.06, 0, 0.92, 0.5, DEN, 0, 0.2); BOX(P, 0.08, 0.1, 0.05, 0.05, 0.86, 0.48, LUOI)
    },
  },
  {
    ma: 'quai-bo-hung', ten: 'Bọ Hung Xiếc Bóng', he: 'sa-mac', co: 'nho', cao: 1.4, rong: 3, nganSach: 250,
    ve: (P, o) => {
      const mau = o.mau || o.pick([SM.bo, '#2f8f83', '#7d5ba6']), toi = '#262b45'
      // viên đất tròn nó đứng lên mà lăn
      BALL(P, 0.4, 0, 0.34, 0, SM.dat); HAT(P, 0.1, 0.2, 0.42, 0.3, SM.catDam, 1.3, 1, 0.5); HAT(P, 0.08, -0.22, 0.22, 0.28, SM.daDam, 1.3, 1, 0.5)
      // chân: bốn chân bám viên đất
      for (const s of [-1, 1]) { THANH(P, [s * 0.24, 0.86, 0.06], [s * 0.4, 0.58, 0.14], 0.07, toi, 3); THANH(P, [s * 0.2, 0.84, -0.14], [s * 0.34, 0.56, -0.24], 0.07, toi, 3) }
      // thân: mai tròn bóng, vệt sáng
      BALL(P, 0.38, 0, 0.98, -0.12, mau, 1.1, 0.82, 1.05); HAT(P, 0.1, -0.17, 1.2, -0.02, SM.boNhat, 1.5, 0.4, 1)
      // đầu, sừng vểnh trên trán
      BALL(P, 0.25, 0, 0.9, 0.22, toi, 1.2, 0.9, 1); GAI(P, [0, 1.06, 0.26], [0, 1.39, 0.44], 0.09, mau, 4)
      // tay dang giữ thăng bằng
      for (const s of [-1, 1]) THANH(P, [s * 0.34, 0.98, 0.02], [s * 0.66, 1.12 - s * 0.08, 0.08], 0.07, toi, 3)
      // mắt, mày, miệng
      for (const s of [-1, 1]) { MAT(P, s * 0.14, 0.92, 0.42, 0.17, KEM, DEN, true); MAY(P, s * 0.15, 1.05, 0.42, 0.18, mau) }
      BOX(P, 0.12, 0.045, 0.05, 0, 0.77, 0.42, KEM)
    },
  },
  {
    ma: 'quai-xac-uop', ten: 'Xác Ướp Tuột Băng', he: 'sa-mac', co: 'vua', cao: 2.5, rong: 4, nganSach: 400,
    ve: (P, o) => {
      const mau = o.mau || o.pick([SM.vai, '#e9dcc0', '#f4ead8']), dam = SM.vaiDam, khe = '#3a2c20'
      // chân
      for (const s of [-1, 1]) BOX(P, 0.36, 0.36, 0.5, s * 0.3, 0.18, 0.06, mau)
      // thân quấn băng: ba nẹp băng xiên, miếng dán chéo trên bụng
      BOX(P, 1.14, 1.06, 0.82, 0, 0.89, 0, mau)
      for (const [y, rz] of [[0.6, 0.1], [0.92, -0.09], [1.22, 0.1]]) HOPX(P, 1.18, 0.07, 0.86, 0, y, 0, dam, 0, rz)
      for (const rz of [0.7, -0.7]) HOPX(P, 0.3, 0.09, 0.04, -0.28, 0.76, 0.43, HONG, 0, rz)
      // đầu: khe hở lộ hai mắt, hai nẹp băng, đầu băng dựng như chỏm tóc
      BOX(P, 0.98, 0.82, 0.86, 0, 1.83, 0, mau)
      for (const [y, rz] of [[2.07, 0.09], [1.6, -0.07]]) HOPX(P, 1.02, 0.08, 0.9, 0, y, 0, dam, 0, rz)
      HOPX(P, 0.13, 0.3, 0.05, 0.16, 2.36, 0, mau, 0, -0.45); HOPX(P, 0.13, 0.2, 0.05, 0.33, 2.42, 0, dam, 0, -1.3)
      BOX(P, 0.74, 0.26, 0.06, 0, 1.86, 0.42, khe)
      // mắt, má, miệng cười
      for (const s of [-1, 1]) { MAT(P, s * 0.17, 1.86, 0.45, 0.19, SM.vang, DEN, true, 0.07); HAT(P, 0.07, s * 0.36, 1.66, 0.43, HONG, 1, 1, 0.4) }
      BOX(P, 0.2, 0.05, 0.05, 0, 1.56, 0.44, khe)
      // tay duỗi thẳng ra trước, băng tuột lủng lẳng ở cổ tay
      for (const s of [-1, 1]) { THANH(P, [s * 0.7, 1.18, 0.1], [s * 0.7, 1.24, 1.0], 0.26, mau); BOX(P, 0.3, 0.3, 0.2, s * 0.7, 1.25, 1.08, dam); BOX(P, 0.1, 0.42 + s * 0.1, 0.03, s * 0.7, 0.9 - s * 0.05, 0.9, mau) }
      // băng tuột kéo lê ra tới cuộn băng lăn trên đất
      HOPX(P, 0.8, 0.03, 0.2, 0.92, 0.26, -0.3, mau, 0, -0.6); BOX(P, 0.4, 0.03, 0.2, 1.42, 0.02, -0.3, mau)
      TRUN(P, 0.2, 0.26, 1.72, 0.2, -0.3, mau, 6, 'z'); DIAZ(P, 0.08, 1.72, 0.2, -0.165, dam, 6)
    },
  },
  {
    ma: 'boss-nhan-su-map', ten: 'Nhân Sư Mập Đố Vui', he: 'sa-mac', co: 'boss', cao: 6.3, rong: 10, nganSach: 1200, diemYeu: [0, 4.92, 2.42],
    ve: (P) => {
      const da = SM.da, dam = SM.daDam, sang = '#f3dfa6', lam = SM.lam, vang = SM.vang, nau = '#5a3420'
      // thân nằm phục, mông, chân sau
      CAU(P, 2.0, 0, 1.6, -1.7, da, 1.15, 0.8, 1.4)
      for (const s of [-1, 1]) { BALL(P, 1.15, s * 1.85, 1.05, -2.9, dam, 1, 0.92, 1.2); BOX(P, 0.8, 0.5, 1.5, s * 2.45, 0.25, -1.75, sang) }
      // đuôi vểnh, chùm lông
      THANH(P, [0.5, 1.4, -4.2], [1.5, 2.5, -4.7], 0.36, da); THANH(P, [1.5, 2.4, -4.7], [1.2, 3.7, -4.5], 0.32, da); BALL(P, 0.42, 1.15, 4.0, -4.45, dam)
      // ngực, hai chân trước duỗi, bàn chân
      BALL(P, 1.6, 0, 2.15, 0.5, da, 1.1, 1.15, 0.9)
      for (const s of [-1, 1]) { TRUN(P, 0.55, 2.7, s * 1.4, 0.55, 2.3, da, 6, 'z'); BALL(P, 0.68, s * 1.4, 0.58, 3.75, sang, 1.1, 0.85, 1.1); for (const d of [-0.26, 0.26]) BOX(P, 0.07, 0.3, 0.3, s * 1.4 + d, 0.5, 4.36, dam) }
      // tấm bia câu đố kẹp giữa hai chân, dấu hỏi vàng (tấm bia ngả ra sau 0,22 rad)
      HOPX(P, 1.5, 1.9, 0.22, 0, 1.0, 3.0, '#b9a98c', -0.22)
      const bia = (w, h, x, y) => HOPX(P, w, h, 0.08, x, 1.03 + y * 0.976, 3.13 - y * 0.218, vang, -0.22)
      bia(0.6, 0.16, 0, 0.62); bia(0.16, 0.2, -0.3, 0.46); bia(0.16, 0.42, 0.3, 0.42); bia(0.4, 0.16, 0.14, 0.2); bia(0.16, 0.36, 0, 0.02); bia(0.18, 0.18, 0, -0.5)
      // vòng cổ lam viền vàng
      TRUM(P, 1.0, 1.65, 0.6, 0, 3.2, 0.75, lam, 8); TRUM(P, 1.65, 1.75, 0.14, 0, 2.86, 0.75, vang, 8)
      // đầu
      CAU(P, 1.3, 0, 4.4, 1.0, da, 1.05, 1, 0.95)
      // đồ đội: khăn trùm vàng, tấm sau đầu xoè, chỏm tròn ba vòng, đai lam, hai vạt sọc rủ trước vai
      DUN(P, [[-2.25, 3.3], [2.25, 3.3], [1.3, 5.85], [-1.3, 5.85]], 1.5, 0, 0, 0.35, vang)
      VOM(P, 1.42, 0, 4.85, 0.9, vang, 8, 0.72, 1.03, 1); VOM(P, 0.9, 0, 5.4, 0.9, lam, 8, 0.6); VOM(P, 0.45, 0, 5.77, 0.9, vang, 6, 0.6)
      TRUM(P, 1.47, 1.47, 0.24, 0, 4.9, 0.9, lam, 8)
      for (const s of [-1, 1]) {
        HOPX(P, 0.8, 1.9, 0.34, s * 1.55, 3.75, 1.5, vang, 0, s * 0.1)
        for (const dy of [-0.6, 0, 0.6]) HOPX(P, 0.84, 0.2, 0.38, s * (1.55 - dy * 0.1), 3.75 + dy, 1.5, lam, 0, s * 0.1)
      }
      // điểm yếu: viên hồng ngọc trên đai trán
      VONG(P, 0.28, 0.06, 0, 4.92, 2.28, vang, 6); BALL(P, 0.24, 0, 4.92, 2.32, SM.do)
      // tai mèo thò qua khăn
      for (const s of [-1, 1]) { GAI(P, [s * 0.95, 5.45, 0.9], [s * 1.35, 6.25, 0.9], 0.42, da, 4); GAI(P, [s * 0.98, 5.5, 1.04], [s * 1.3, 6.08, 1.02], 0.24, HONG, 4) }
      // mắt lim dim, mí, đường kẻ mắt lam
      for (const s of [-1, 1]) { MAT(P, s * 0.52, 4.42, 2.1, 0.52, KEM, DEN, true, 0.2); BOX(P, 0.58, 0.2, 0.24, s * 0.52, 4.68, 2.1, dam); HOPX(P, 0.42, 0.09, 0.1, s * 0.98, 4.4, 1.86, lam, 0, 0, s * 0.6) }
      // mõm, mũi, miệng nhếch, ria
      for (const s of [-1, 1]) { BALL(P, 0.4, s * 0.3, 3.88, 2.05, sang, 1.1, 0.9, 1); THANH(P, [s * 0.62, 3.95, 2.25], [s * 1.4, 4.1, 2.05], 0.05, nau, 3); THANH(P, [s * 0.62, 3.82, 2.25], [s * 1.4, 3.72, 2.05], 0.05, nau, 3) }
      HAT(P, 0.17, 0, 4.1, 2.4, HONG, 1.3, 0.8, 1); HOPX(P, 0.34, 0.08, 0.1, 0.1, 3.6, 2.24, nau, 0, 0.3)
      // chòm râu giả sọc vàng
      TRUM(P, 0.2, 0.3, 0.75, 0, 3.12, 2.3, lam, 4); for (const y of [3.3, 3.0]) BOX(P, 0.46, 0.08, 0.46, 0, y, 2.3, vang)
    },
  },
]

// ════════ ĐỒ ĐÁNH QUÁI (đồ chơi) ════════ dựng đứng tại gốc, cán ở dưới
const DO_DANH = [
  {
    ma: 'danh-kiem-go', ten: 'Kiếm Gỗ', nhom: 'do-danh', cao: 1.3, rong: 2, nganSach: 150,
    ve: (P, o) => {
      const day = o.mau || o.pick(['#e5484d', '#3f7cac', '#5fb869'])
      // cán: núm, tay cầm quấn dây
      BOX(P, 0.16, 0.07, 0.12, 0, 0.035, 0, R.go); BOX(P, 0.09, 0.3, 0.07, 0, 0.2, 0, R.goDam)
      for (const y of [0.13, 0.25]) BOX(P, 0.11, 0.05, 0.09, 0, y, 0, day)
      // chắn tay
      BOX(P, 0.44, 0.09, 0.12, 0, 0.39, 0, R.go)
      // lưỡi gỗ đầu vát tù
      BOX(P, 0.17, 0.72, 0.06, 0, 0.79, 0, R.goNhat); DUN(P, [[-0.085, 0], [0.085, 0], [0.05, 0.12], [-0.05, 0.12]], 0.06, 0, 1.15, 0, R.goNhat)
      // miếng băng dán vá
      HOPX(P, 0.2, 0.08, 0.075, 0, 0.9, 0, KEM, 0, 0.3)
    },
  },
  {
    ma: 'danh-gay-phep', ten: 'Gậy Phép Gắn Sao', nhom: 'do-danh', cao: 1.36, rong: 2, nganSach: 150,
    ve: (P, o) => {
      const mau = o.mau || o.pick(['#ff9ec4', '#a48be0', '#7de3e1'])
      // cán sọc, núm
      CYL(P, 0.04, 0.04, 0.95, 0, 0.475, 0, mau, 5); for (const y of [0.25, 0.5, 0.75]) COT(P, 0.052, 0.07, 0, y, 0, KEM, 5); HAT(P, 0.07, 0, 0.07, 0, VANG)
      // nơ
      for (const s of [-1, 1]) HAT(P, 0.1, s * 0.11, 0.9, 0, KEM, 1.1, 0.8, 0.5)
      // ngôi sao, hai mặt có hạt sáng
      DUN(P, SAO(0.28), 0.1, 0, 1.08, 0, VANG); HAT(P, 0.09, 0, 1.08, 0.06, SANG, 1, 1, 0.6); HAT(P, 0.09, 0, 1.08, -0.06, SANG, 1, 1, 0.6)
      // hạt lấp lánh
      HAT(P, 0.06, 0.32, 1.28, 0, SANG); HAT(P, 0.06, -0.34, 0.95, 0, SANG)
    },
  },
  {
    ma: 'danh-sung-nuoc', ten: 'Súng Nước', nhom: 'do-danh', cao: 1.0, rong: 2, nganSach: 150,
    ve: (P, o) => {
      const mau = o.mau || o.pick(['#3fb8e0', '#5fb869', '#ff9ec4'])
      // báng cầm (vòi hướng +x để nhìn từ trước thấy nguyên hình)
      HOPX(P, 0.18, 0.4, 0.13, -0.1, 0.215, 0, M.cam, 0, -0.2)
      // thân bầu, vòi, chóp vòi
      BOX(P, 0.66, 0.22, 0.18, 0.08, 0.48, 0, mau); TRUN(P, 0.06, 0.2, 0.5, 0.5, 0, M.cam, 6, 'x'); TRUN(P, 0.085, 0.08, 0.62, 0.5, 0, VANG, 6, 'x')
      // bình nước và nắp
      BALL(P, 0.19, -0.02, 0.74, 0, '#9be0e8', 1.25, 1, 1); HAT(P, 0.08, -0.02, 0.94, 0, VANG, 1, 0.7, 1)
      // cò, tay bơm
      BOX(P, 0.06, 0.1, 0.06, 0.1, 0.33, 0, VANG); BOX(P, 0.24, 0.1, 0.14, 0.32, 0.33, 0, VANG)
      // giọt nước
      HAT(P, 0.06, 0.78, 0.5, 0, '#9be0e8', 1.4, 1, 1); HAT(P, 0.05, 0.92, 0.44, 0.03, '#9be0e8')
    },
  },
  {
    ma: 'danh-bua-hoi', ten: 'Búa Bơm Hơi', nhom: 'do-danh', cao: 1.5, rong: 2, nganSach: 150,
    ve: (P, o) => {
      const mau = o.mau || o.pick(['#e5484d', '#3f7cac', '#5fb869'])
      // cán, tay nắm
      CYL(P, 0.05, 0.05, 0.9, 0, 0.45, 0, VANG, 5); CYL(P, 0.07, 0.07, 0.26, 0, 0.15, 0, mau, 5)
      // đầu búa: thân giữa và hai mặt đập phồng
      TRUN(P, 0.3, 0.5, 0, 1.12, 0, mau, 8, 'x', true); for (const s of [-1, 1]) TRUN(P, 0.34, 0.16, s * 0.33, 1.12, 0, VANG, 8, 'x')
      // van bơm
      BOX(P, 0.08, 0.08, 0.08, 0.1, 1.44, 0, KEM)
    },
  },
  {
    ma: 'danh-na-cao-su', ten: 'Ná Cao Su', nhom: 'do-danh', cao: 0.85, rong: 2, nganSach: 150,
    ve: (P, o) => {
      const day = o.mau || o.pick(['#e5484d', '#ff8f3f', '#3f7cac'])
      // cán quấn băng
      BOX(P, 0.1, 0.42, 0.09, 0, 0.21, 0, R.goDam); BOX(P, 0.12, 0.16, 0.11, 0, 0.14, 0, day)
      // chạc chữ Y
      for (const s of [-1, 1]) { THANH(P, [0, 0.38, 0], [s * 0.24, 0.72, 0], 0.09, R.go); BOX(P, 0.11, 0.1, 0.11, s * 0.25, 0.76, 0, R.goDam) }
      // dây thun, miếng da, viên đạn giấy
      for (const s of [-1, 1]) THANH(P, [s * 0.25, 0.76, 0], [s * 0.06, 0.6, -0.36], 0.045, day, 3)
      BOX(P, 0.16, 0.11, 0.05, 0, 0.6, -0.38, R.goDam); BALL(P, 0.07, 0, 0.6, -0.32, KEM)
    },
  },
  {
    ma: 'danh-khien-nap-noi', ten: 'Khiên Nắp Nồi', nhom: 'do-danh', cao: 1.0, rong: 2, nganSach: 150,
    ve: (P, o) => {
      const num = o.mau || o.pick(['#e5484d', DEN, '#3f7cac'])
      // vành nắp, vòm nắp
      TRUN(P, 0.5, 0.05, 0, 0.5, 0, M.thep, 10, 'z'); TRUN(P, 0.46, 0.1, 0, 0.5, 0.07, M.sang, 10, 'z', false, 0.22)
      // núm nắp
      TRUN(P, 0.05, 0.08, 0, 0.5, 0.15, M.dam, 6, 'z'); HAT(P, 0.1, 0, 0.5, 0.2, num, 1, 1, 0.5)
      // quai cầm phía sau
      BOX(P, 0.3, 0.09, 0.07, 0, 0.5, -0.1, R.goDam)
      // miếng dán ngôi sao
      HAT(P, 0.08, 0.2, 0.72, 0.1, VANG, 1, 1, 0.3)
    },
  },
]

export const DANH_MUC = [...[...RUNG, ...BIEN, ...LUA, ...BANG, ...BONG_DEM, ...MAY_MOC, ...SA_MAC].map((q) => ({ nhom: 'quai', ...q })), ...DO_DANH]
