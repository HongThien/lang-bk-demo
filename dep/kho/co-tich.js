// KHO HÌNH — MẢNG CỔ TÍCH VÀ LÂU ĐÀI (bộ hình cho một map cổ tích: 14 công trình, 16 đồ lẻ, 1 mục ghép). Luật: PHONG-CACH.md.
// Chưa có gì của file này được ../main.js nhập.
// CÔNG TRÌNH (ngân sách 2.000, ghi `nganSach`) theo khuôn thanh-pho.js: đặt ở gốc toạ độ, đáy ở y = 0, MẶT TIỀN hướng +z, nằm gọn trong ô `rong × sau`:
//   chan : các hộp cản người đi [[x0, x1, z0, z1], …] · diem : chỗ em đứng [{ x, z, nhan }], trong ô và ngoài mọi hộp `chan`, mục nào cũng có 'vao'
// ĐỒ LẺ (ngân sách 250) chỉ ghi `rong`.
// Tinh thần cổ tích vui, không đáng sợ; không chữ. Màu chủ đạo (mái nón, cờ, vải) lấy `o.mau`, không truyền thì lấy ngẫu nhiên trong MAU.tuoi.
// GHÉP TƯỜNG: `co-tuong-thanh` dài đúng một ô 6, tim tường ở z = 0, cao 3,6 cộng răng 0,6; `co-cong-thanh` có mẩu tường chạm mép ô (x = ±5), tim tường cũng ở z = 0.
// CẦN THÊM Ở LÕI: MAIX (mái hai dốc nóc dọc x) · TRUP (trụ đứng có MẶT PHẲNG quay ra trước, y = đáy) · COTP (cột hở đầu có mặt phẳng quay ra trước)
//   · MATCN / MATTRON (mặt phẳng dựng đứng) · BANNGUYET (nửa đĩa dựng đứng: đầu vòm cửa) · CUNG (cung vòng xuyến dựng đứng, góc mở tuỳ chọn) · CAU (quả cầu tròn mịn) · BAU (quả cầu cắt miệng) · ELIP / OVALD (mặt và đĩa bầu dục dựng đứng) · NAPVOM (nắp vòm có bản lề, mở được)
//   · VOMM (vòm nửa cầu nhiều vòng, mặt nhẵn) · ONGK (ống kín nối hai điểm, hai bán kính) · DIAD (đĩa dày dựng đứng) · MUI (một múi mái nón, để làm mái sọc) · DAT (đặt một cụm hình tại (x, y, z), xoay ry).
import * as THREE from 'three'
import { BOX, CYL, BALL, GABLE, HIP, THEM, HOPX, THANH, GAI, COT, TRUN, NON, VOM, HAT, DIA, TAM, VANH, DUN, SAO, TIM, toi, nhat, datMon, MAU } from './loi.js'

export const NGAN_SACH = 250   // đồ lẻ; công trình ghi nganSach: CT
const CT = 2000
const PI = Math.PI
const G = MAU.go, D = MAU.da, X = MAU.xam, LA = MAU.la, KEM = MAU.kem, DEN = MAU.den, KL = MAU.kimLoai, VANG = MAU.vang, KINH = MAU.kinh, T = MAU.tuoi
const TOI = '#5b5270', DA1 = D[3], DA2 = D[2], DA3 = D[1], KEMDA = '#f6ecd8', RAM = '#e3c77a', NUOC = MAU.nuoc[0], HONG = '#ff9ebb', CAM = '#ff8c42', DO = '#ef5d6b', DUONG = MAU.duong
const mauCh = (o) => (o && o.mau) || (o && o.pick ? o.pick(T) : T[2])   // màu chủ đạo
const cT = (M) => { const k = Math.max(0, T.indexOf(M)); return (i) => T[(k + i) % T.length] }   // màu tươi thứ i tính từ màu chủ đạo

// ── HÀM TẠM (chờ đưa vào lõi) ──
const MAIX = (P, len, h, span, x, y, z, col) => DUN(P, [[-span / 2, 0], [span / 2, 0], [0, h]], len, x, y, z, col, PI / 2)
const TRUP = (P, rt, rb, h, x, y0, z, col, seg = 8) => { const g = new THREE.CylinderGeometry(rt, rb, h, seg, 1, false, PI / seg); g.translate(x, y0 + h / 2, z); THEM(P, g, col) }
const COTP = (P, r, h, x, y0, z, col, seg = 8, rTren = r) => { const g = new THREE.CylinderGeometry(rTren, r, h, seg, 1, true, PI / seg); g.translate(x, y0 + h / 2, z); THEM(P, g, col) }
const MATCN = (P, w, h, x, y, z, col, ry = 0) => { const g = new THREE.PlaneGeometry(w, h); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col) }
const MATTRON = (P, r, x, y, z, col, seg = 8, ry = 0) => { const g = new THREE.CircleGeometry(r, seg); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col) }
const BANNGUYET = (P, r, x, y, z, col, seg = 6, ry = 0) => { const g = new THREE.CircleGeometry(r, seg, 0, PI); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col) }
const CUNG = (P, R, t, x, y, z, col, seg = 6, ry = 0, rz = 0, goc = PI) => { const g = new THREE.TorusGeometry(R, t, 3, seg, goc); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col) }
const CAU = (P, r, x, y, z, col, seg = 8, vong = 5, sx = 1, sy = 1, sz = 1, ry = 0) => { const g = new THREE.SphereGeometry(r, seg, vong); if (ry) g.rotateY(ry); g.scale(sx, sy, sz); g.translate(x, y, z); THEM(P, g, col) }
// bầu: quả cầu cắt miệng ở trên (vạc, bình, chum); cat = góc cắt tính từ đỉnh, y = tâm cầu — seg × (2 × vong − 1) tam giác
const BAU = (P, r, x, y, z, col, seg = 8, vong = 4, cat = 0.7, sy = 1) => { const g = new THREE.SphereGeometry(r, seg, vong, 0, PI * 2, cat, PI - cat); g.scale(1, sy, 1); g.translate(x, y, z); THEM(P, g, col) }
const ELIP = (P, rx, ry, x, y, z, col, seg = 10) => { const g = new THREE.CircleGeometry(1, seg); g.scale(rx, ry, 1); g.translate(x, y, z); THEM(P, g, col) }   // mặt bầu dục dựng đứng
const OVALD = (P, rx, ry, t, x, y, z, col, seg = 10) => { const g = new THREE.CylinderGeometry(1, 1, t, seg); g.rotateX(PI / 2); g.scale(rx, ry, 1); g.translate(x, y, z); THEM(P, g, col) }   // đĩa bầu dục dày dựng đứng
// nắp vòm (nửa trụ nằm dọc x) có bản lề ở mép sau tại (x, y, z); mo = góc mở; lot = màu lót mặt trong; dai = [vị trí x của các đai, màu đai]
const NAPVOM = (P, r, L, x, y, z, col, mo = 0, lot = null, dai = null) => {
  const dat = (g) => { g.translate(0, 0, r); g.rotateX(-mo); g.translate(x, y, z); return g }
  const g = new THREE.CylinderGeometry(r, r, L, 5, 1, false, 0, PI); g.rotateZ(PI / 2); THEM(P, dat(g), col)
  if (lot) { const p = new THREE.PlaneGeometry(L, 2 * r); p.rotateX(PI / 2); THEM(P, dat(p), lot) }
  if (dai) for (const dx of dai[0]) { const d = new THREE.CylinderGeometry(r + 0.03, r + 0.03, 0.16, 5, 1, true, 0, PI); d.translate(0, dx, 0); d.rotateZ(PI / 2); THEM(P, dat(d), dai[1]) }
}
const ONGK = (P, a, b, r1, r2, col, seg = 6) => {
  const va = new THREE.Vector3(a[0], a[1], a[2]), vb = new THREE.Vector3(b[0], b[1], b[2]), g = new THREE.CylinderGeometry(r2, r1, va.distanceTo(vb), seg)
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize()))
  g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); THEM(P, g, col)
}
const DIAD = (P, r, t, x, y, z, col, seg = 8) => TRUN(P, r, t, x, y, z, col, seg, 'z')
// vòm nửa cầu nhiều vòng, mặt cong nhẵn (mũ nấm, mái vòm lớn), đáy vòm ở y0 — seg × (2 × vong − 1) tam giác
const VOMM = (P, r, x, y0, z, col, seg = 10, vong = 4, sy = 1) => { const g = new THREE.SphereGeometry(r, seg, vong, 0, PI * 2, 0, PI / 2); g.scale(1, sy, 1); g.translate(x, y0, z); THEM(P, g, col) }
const MUI = (P, r, h, x, y0, z, col, a0, da) => { const g = new THREE.ConeGeometry(r, h, 1, 1, true, a0, da); g.translate(x, y0 + h / 2, z); THEM(P, g, col) }   // một múi mái nón
const DAT = (P, f, x, z, ry = 0, y = 0) => { const Q = []; f(Q); for (const g of Q) { if (ry) g.rotateY(ry); g.translate(x, y, z); P.push(g) } }

// ── MẢNH DÙNG CHUNG ──
const VM = (s) => [[-0.5, -0.3], [0.5, -0.3], [0.62, 0.32], [0.3, 0.02], [0, 0.4], [-0.3, 0.02], [-0.62, 0.32]].map((p) => [p[0] * s, p[1] * s])   // bộ điểm vương miện cho DUN
function cuaVom(P, x, y0, z, w, h, col, vien = DA2) {   // cửa gỗ đầu vòm, mặt cửa ở z — 36
  MATCN(P, w + 0.3, h, x, y0 + h / 2, z + 0.02, vien); BANNGUYET(P, w / 2 + 0.15, x, y0 + h, z + 0.02, vien)
  MATCN(P, w, h, x, y0 + h / 2, z + 0.05, col); BANNGUYET(P, w / 2, x, y0 + h, z + 0.05, col)
  BOX(P, 0.07, h + w / 2 - 0.12, 0.04, x, y0 + (h + w / 2 - 0.12) / 2, z + 0.06, toi(col, 0.25)); HAT(P, 0.1, x + w * 0.2, y0 + h * 0.5, z + 0.1, VANG)
}
function soVom(P, x, y, z, w, h, col = TOI, ry = 0) { DAT(P, (Q) => { MATCN(Q, w, h, 0, 0, 0, col); BANNGUYET(Q, w / 2, 0, h / 2, 0, col) }, x, z, ry, y) }   // ô cửa sổ đầu vòm — 8
function rang(P, x0, x1, n, y, z, col = DA2, w = 0.6, h = 0.6, d = 0.4) { for (let i = 0; i < n; i++) BOX(P, w, h, d, n === 1 ? (x0 + x1) / 2 : x0 + (x1 - x0) * i / (n - 1), y + h / 2, z, col) }   // hàng răng tường dọc x
function rangZ(P, x, z0, z1, n, y, col = DA2, w = 0.6, h = 0.6, d = 0.4) { for (let i = 0; i < n; i++) BOX(P, d, h, w, x, y + h / 2, n === 1 ? (z0 + z1) / 2 : z0 + (z1 - z0) * i / (n - 1), col) }   // hàng răng tường dọc z
function rangTron(P, x, y, z, r, n, col = DA2) { for (let i = 0; i < n; i++) { const a = (i + 0.5) * PI * 2 / n; BOX(P, 0.5, 0.55, 0.32, x + Math.sin(a) * r, y + 0.27, z + Math.cos(a) * r, col, a) } }   // răng quanh đỉnh tháp tròn
function thap(P, x, z, r, h, col = DA1, y0 = 0, rT = r) { COTP(P, r, h, x, y0, z, col, 8, rT); TRUP(P, rT + 0.24, rT + 0.08, 0.4, x, y0 + h - 0.4, z, DA2, 8) }   // thân tháp tròn + vành đỡ — 48
function co(P, x, y, z, col, h = 1.2, tim = false) {   // cột cờ đuôi nheo (hoặc cờ trái tim) — 20
  THANH(P, [x, y, z], [x, y + h, z], 0.09, KL)
  if (tim) DUN(P, TIM(0.55), 0.05, x + 0.36, y + h - 0.3, z, col); else DUN(P, [[0, 0.28], [0.75, 0], [0, -0.28]], 0.05, x + 0.04, y + h - 0.3, z, col)
}
function maiNon(P, x, y0, z, r, h, col, coMau = null, seg = 8) { NON(P, r, h, x, y0, z, col, seg); if (coMau) co(P, x, y0 + h - 0.15, z, coMau) }   // mái nón, có thể cắm cờ
function bui(P, x, z, s = 1, col = LA[1], hoa = null) { BALL(P, 0.5 * s, x, 0.35 * s, z, col, 1.2, 0.8, 1); if (hoa) { HAT(P, 0.14 * s, x - 0.2 * s, 0.7 * s, z + 0.25 * s, hoa); HAT(P, 0.14 * s, x + 0.25 * s, 0.6 * s, z + 0.3 * s, hoa) } }   // bụi cây, có thể có hoa — 36

export const DANH_MUC = []
const them = (m) => DANH_MUC.push(m)

// ═════════════════════════ LÂU ĐÀI, THÁP, THÀNH ═════════════════════════

// Lâu đài lớn: vòng tường có răng, bốn tháp tròn ở góc đội nón, nhà cổng có cửa vòm và cờ vương miện, toà chính hai tầng đội mái chóp cao kèm hai tháp con; cầu gỗ và cây cắt tỉa trước cổng.
them({
  ma: 'co-lau-dai-lon', ten: 'Lâu đài lớn', nhom: 'lau-dai', nganSach: CT, rong: 20, sau: 16,
  chan: [[-9.2, 9.2, -7.7, 4.4], [-3.9, -2.7, 4.6, 5.8], [2.7, 3.9, 4.6, 5.8]],
  diem: [{ x: 0, z: 6.8, nhan: 'vao' }],
  ve: (P, o) => {
    const M = mauCh(o), c = cT(M), zt = 3.0, zs = -5.5, xw = 7.0, hw = 3.6, kz = -1.8
    TAM(P, 19.6, 3.6, 0, 0.07, 6.0, DUONG)
    BOX(P, 2 * xw, hw, 1.0, 0, hw / 2, zt, DA1); BOX(P, 2 * xw + 0.2, 0.5, 1.2, 0, 0.25, zt, DA2); BOX(P, 2 * xw, hw, 1.0, 0, hw / 2, zs, DA1)   // tường trước, sau
    for (const s of [-1, 1]) {
      BOX(P, 1.0, hw, zt - zs, s * xw, hw / 2, (zt + zs) / 2, DA1); rangZ(P, s * (xw + 0.3), -3.4, 0.9, 3, hw)                                 // tường bên
      rang(P, s * 5.0, s * 2.9, 3, hw, zt + 0.3)
      thap(P, s * xw, zt, 1.6, 6.4); maiNon(P, s * xw, 6.4, zt, 2.05, 3.0, M, c(4)); soVom(P, s * xw, 4.6, zt + 1.5, 0.5, 0.9)                // tháp trước
      thap(P, s * xw, zs, 1.5, 7.6); maiNon(P, s * xw, 7.6, zs, 1.95, 3.2, c(3), c(6)); soVom(P, s * xw, 5.8, zs + 1.41, 0.5, 0.9)            // tháp sau
      thap(P, s * 3.5, kz + 2.5, 0.75, 6.0, DA1, 5.0); TRUP(P, 0.75, 0.2, 0.8, s * 3.5, 4.2, kz + 2.5, DA2, 8); maiNon(P, s * 3.5, 11.0, kz + 2.5, 1.15, 2.6, c(3), c(1))   // tháp con của toà chính
      soVom(P, s * 1.9, 5.3, kz + 2.52, 0.7, 1.3, KINH)
      NON(P, 0.6, 1.9, s * 3.3, 0.3, 5.2, LA[1], 6); CYL(P, 0.42, 0.34, 0.3, s * 3.3, 0.15, 5.2, G[3], 6)                                      // cây cắt tỉa
    }
    BOX(P, 7.0, 8.0, 5.0, 0, 4.0, kz, KEMDA); BOX(P, 7.3, 0.4, 5.3, 0, 8.2, kz, DA2); rang(P, -2.9, 2.9, 5, 8.4, kz + 2.45)                    // toà chính
    MATTRON(P, 0.95, 0, 6.6, kz + 2.51, DA2, 8); MATTRON(P, 0.78, 0, 6.6, kz + 2.53, nhat(M, 0.35), 8); BOX(P, 1.5, 0.08, 0.04, 0, 6.6, kz + 2.54, DA2); BOX(P, 0.08, 1.5, 0.04, 0, 6.6, kz + 2.54, DA2)
    BOX(P, 4.2, 3.4, 3.6, 0, 10.1, kz - 0.3, DA1); soVom(P, 0, 10.0, kz + 1.52, 0.8, 1.1, KINH)
    HIP(P, 5.0, 4.2, 4.4, 0, 11.8, kz - 0.3, M); co(P, 0, 15.8, kz - 0.3, c(4), 1.6)
    BOX(P, 4.6, 5.4, 2.2, 0, 2.7, zt + 0.2, KEMDA); BOX(P, 4.8, 0.3, 2.4, 0, 5.25, zt + 0.2, DA2); rang(P, -1.9, 1.9, 4, 5.4, zt + 1.1)       // nhà cổng
    cuaVom(P, 0, 0, zt + 1.3, 2.4, 2.4, G[2]); BOX(P, 1.7, 1.25, 0.06, 0, 4.45, zt + 1.33, M); DUN(P, VM(1.15), 0.08, 0, 4.45, zt + 1.4, VANG)
    BOX(P, 3.2, 0.3, 2.2, 0, 0.15, 5.4, G[3]); for (const s of [-1, 1]) BOX(P, 0.16, 0.5, 2.2, s * 1.6, 0.35, 5.4, G[1])                         // cầu gỗ
  },
})

// Lâu đài nhỏ: lâu đài gọn trên mỏm đá, có bậc đá lên; gian chính mái đầu hồi có cửa sổ trái tim, tháp tròn mập bên trái, tháp mảnh cao phía sau, tháp con ở góc. Khác lâu đài có vòng tường vuông của mảng nhà.
them({
  ma: 'co-lau-dai-nho', ten: 'Lâu đài nhỏ trên mỏm đá', nhom: 'lau-dai', nganSach: CT, rong: 12, sau: 12,
  chan: [[-5.6, 5.3, -5.6, 3.6]],
  diem: [{ x: 0.6, z: 5.3, nhan: 'vao' }],
  ve: (P, o) => {
    const M = mauCh(o), c = cT(M), y0 = 1.5, mz = -0.6
    CYL(P, 4.0, 4.9, y0, 0, y0 / 2, mz, DA3, 7); DIA(P, 3.95, 0, y0 + 0.02, mz, LA[3], 7)                                                     // mỏm đá
    BALL(P, 1.0, -4.5, 0.78, 1.2, DA2, 1.1, 0.8, 1); BALL(P, 0.7, 4.3, 0.55, 0.8, DA2, 1.1, 0.8, 1); BALL(P, 0.6, 3.6, 0.41, 2.3, DA3, 1.2, 0.7, 1)
    for (let i = 0; i < 5; i++) BOX(P, 2.0, 0.3 * (5 - i), 0.46, 0.6, 0.15 * (5 - i), 2.72 + i * 0.45, DA1)                                     // bậc đá
    BOX(P, 4.0, 3.6, 3.2, 0.3, y0 + 1.8, -0.8, KEMDA); GABLE(P, 4.5, 1.9, 3.5, 0.3, y0 + 3.6, -0.8, M)                                         // gian chính
    DUN(P, TIM(0.75), 0.08, 0.3, y0 + 4.2, 0.92, HONG); DAT(P, (Q) => cuaVom(Q, 0, 0, 0, 1.1, 1.7, G[2]), 0.6, 0.8, 0, y0)
    soVom(P, -0.9, y0 + 1.9, 0.82, 0.5, 0.8, KINH)
    thap(P, -2.3, -0.3, 1.4, 5.6, DA1, y0); maiNon(P, -2.3, y0 + 5.6, -0.3, 1.9, 2.8, c(3), c(5))                                              // tháp mập
    soVom(P, -2.3, y0 + 3.6, -0.3 + 1.32, 0.5, 0.9); soVom(P, -2.3, y0 + 1.6, -0.3 + 1.32, 0.5, 0.9)
    thap(P, 2.2, -2.3, 0.9, 9.0, DA1, y0); maiNon(P, 2.2, y0 + 9.0, -2.3, 1.35, 3.0, M, c(4)); soVom(P, 2.2, y0 + 7.4, -2.3 + 0.86, 0.4, 0.8)    // tháp mảnh
    thap(P, 2.35, 0.75, 0.6, 2.4, DA1, y0 + 2.4); TRUP(P, 0.6, 0.15, 0.7, 2.35, y0 + 1.7, 0.75, DA2, 8); maiNon(P, 2.35, y0 + 4.8, 0.75, 0.95, 1.9, c(6))   // tháp con
    NON(P, 0.7, 2.0, -3.1, y0, 1.6, LA[0], 6); NON(P, 0.55, 1.5, 3.3, y0, -0.2, LA[1], 6); bui(P, -1.2, 2.2, 0.9, LA[2], HONG)
  },
})

// Tháp công chúa: tháp tròn cao màu hồng nhạt, phòng trên rộng hơn thân có cửa sổ vòm, bím tóc vàng dài thả xuống thắt nơ, mái nón cao cắm cờ trái tim; dây hoa hồng leo quanh thân.
them({
  ma: 'co-thap-cong-chua', ten: 'Tháp công chúa', nhom: 'thap', nganSach: CT, rong: 8, sau: 8,
  chan: [[-2.2, 2.2, -2.2, 2.2], [-3.3, -2.2, 0.9, 2.6], [2.2, 3.4, 0.6, 2.2]],
  diem: [{ x: 0, z: 3.2, nhan: 'vao' }],
  ve: (P, o) => {
    const M = mauCh(o), PH = '#f3dfe6', PH2 = '#fbeef2', hT = 7.6, rP = 2.3, ap = rP * Math.cos(PI / 8), yR = hT + 0.7
    COTP(P, 1.7, hT, 0, 0, 0, PH, 8); TRUP(P, 1.85, 1.98, 0.6, 0, 0, 0, DA2, 8); TRUP(P, rP, 1.7, 0.7, 0, hT, 0, DA2, 8)                        // thân + đế + vành đỡ
    COTP(P, rP, 2.6, 0, yR, 0, PH2, 8); TRUP(P, rP + 0.2, rP + 0.1, 0.3, 0, yR + 2.5, 0, DA2, 8)                                               // phòng trên
    NON(P, rP + 0.6, 4.0, 0, yR + 2.8, 0, M, 8); co(P, 0, yR + 6.6, 0, DO, 1.3, true)
    soVom(P, 0, yR + 1.1, ap + 0.02, 1.0, 1.2); BOX(P, 1.5, 0.16, 0.45, 0, yR + 0.42, ap + 0.2, KEM)                                           // cửa sổ có bệ
    for (const s of [-1, 1]) { HAT(P, 0.17, s * 0.5, yR + 0.62, ap + 0.25, s > 0 ? HONG : T[7]); soVom(P, Math.sin(s * PI / 4) * (ap + 0.02), yR + 1.2, Math.cos(s * PI / 4) * (ap + 0.02), 0.6, 0.9, TOI, s * PI / 4) }
    for (let i = 0; i < 8; i++) HAT(P, 0.25 - (i % 2) * 0.04, 0.1 * Math.sin(i * 1.3), yR + 0.2 - i * 0.6, ap + 0.32, VANG, 1, 1.25, 1)             // bím tóc
    for (const s of [-1, 1]) HAT(P, 0.2, s * 0.24, yR - 4.75, ap + 0.32, M, 1.3, 0.8, 0.6)
    HAT(P, 0.14, 0, yR - 5.15, ap + 0.32, VANG, 1, 1.6, 1)
    const aT = 1.7 * Math.cos(PI / 8)
    DAT(P, (Q) => cuaVom(Q, 0, 0, 0, 0.9, 1.6, G[2]), 0, aT, 0, 0)
    for (const [a, y] of [[-PI / 4, 3.4], [PI / 4, 5.4]]) soVom(P, Math.sin(a) * (aT + 0.02), y, Math.cos(a) * (aT + 0.02), 0.45, 0.8, TOI, a)
    let p = null                                                                                                                              // dây hoa hồng leo
    for (let i = 0; i < 8; i++) { const a = 0.9 + i * 0.85, q = [Math.sin(a) * 1.82, 0.3 + i * 0.95, Math.cos(a) * 1.82]; if (p) THANH(P, p, q, 0.12, LA[0]); HAT(P, 0.2, q[0] * 1.04, q[1], q[2] * 1.04, i % 2 ? HONG : DO); p = q }
    bui(P, -2.7, 1.7, 1.1, LA[1], HONG); bui(P, 2.8, 1.4, 1.2, LA[2], DO); bui(P, -2.3, -1.6, 1, LA[1], HONG)
  },
})

// Tháp phù thuỷ: tháp ba khúc xếp lệch nhau, phòng trên có cửa sổ tròn sáng xanh, mái hình mũ chóp vành rộng cong ngọn gắn sao, ống khói cong nhả bong bóng màu, ống nhòm, chú cú đậu cành, chổi dựng cạnh cửa.
them({
  ma: 'co-thap-phu-thuy', ten: 'Tháp phù thuỷ', nhom: 'thap', nganSach: CT, rong: 8, sau: 8,
  chan: [[-2.3, 2.6, -2.2, 2.2], [-3.3, -2.3, 1.0, 2.4]],
  diem: [{ x: -0.2, z: 3.1, nhan: 'vao' }],
  ve: (P, o) => {
    const M = mauCh(o), TV = '#d6cbe3', TV2 = '#b5a6c9', XANH = '#b8f28a', c8 = Math.cos(PI / 8)
    COTP(P, 1.9, 3.6, -0.2, 0, 0, TV, 8, 1.6); TRUP(P, 1.95, 2.05, 0.5, -0.2, 0, 0, TV2, 8); TRUP(P, 1.72, 1.66, 0.3, -0.05, 3.5, 0, TV2, 8)     // khúc dưới
    COTP(P, 1.5, 3.0, 0.3, 3.8, 0, TV, 8, 1.35); TRUP(P, 1.5, 1.42, 0.3, 0.42, 6.7, 0, TV2, 8)                                                // khúc giữa
    TRUP(P, 2.0, 1.45, 0.7, 0.2, 7.0, 0, TV2, 8); COTP(P, 2.0, 2.2, 0.2, 7.7, 0, TV, 8)                                                       // phòng trên
    CYL(P, 2.75, 2.75, 0.16, 0.2, 9.98, 0, toi(M, 0.12), 8); NON(P, 2.0, 2.7, 0.2, 10.06, 0, M, 8); CYL(P, 1.86, 2.04, 0.3, 0.2, 10.22, 0, VANG, 8)   // mái hình mũ chóp
    GAI(P, [0.2, 12.2, 0], [1.2, 13.3, 0.2], 0.48, M, 6); HAT(P, 0.24, 1.25, 13.4, 0.2, VANG)
    DUN(P, SAO(0.34), 0.06, -0.5, 11.1, 1.3, VANG); DUN(P, SAO(0.26), 0.06, 0.95, 10.95, 1.32, VANG)
    MATTRON(P, 0.72, 0.2, 8.8, 2.0 * c8 + 0.02, TV2, 8); MATTRON(P, 0.58, 0.2, 8.8, 2.0 * c8 + 0.04, XANH, 8); BOX(P, 1.16, 0.08, 0.04, 0.2, 8.8, 2.0 * c8 + 0.05, TV2); BOX(P, 0.08, 1.16, 0.04, 0.2, 8.8, 2.0 * c8 + 0.05, TV2)
    DAT(P, (Q) => cuaVom(Q, 0, 0, 0, 1.0, 1.7, toi(M, 0.2), TV2), -0.2, 1.87 * c8, 0, 0); DUN(P, SAO(0.2), 0.05, -0.2, 1.75, 1.87 * c8 + 0.12, VANG)
    soVom(P, 0.3, 5.3, 1.44 * c8 + 0.02, 0.5, 0.9, XANH)
    ONGK(P, [1.9, 8.9, 0.5], [3.0, 9.7, 0.9], 0.14, 0.24, VANG, 6)                                                                            // ống nhòm
    THANH(P, [-1.5, 8.5, -0.3], [-2.4, 9.3, -0.3], 0.42, TV2); THANH(P, [-2.4, 9.1, -0.3], [-2.4, 10.6, -0.3], 0.42, TV2)                      // ống khói cong
    BALL(P, 0.34, -2.5, 11.2, -0.3, HONG); BALL(P, 0.44, -2.1, 12.0, -0.3, XANH); BALL(P, 0.54, -2.7, 12.9, -0.3, T[2])
    THANH(P, [1.5, 5.0, 0.6], [2.75, 5.2, 0.6], 0.12, G[1])                                                                                    // chú cú đậu cành
    BALL(P, 0.4, 2.3, 5.72, 0.6, G[3], 1, 1.2, 1); for (const s of [-1, 1]) { MATTRON(P, 0.14, 2.3 + s * 0.16, 5.86, 0.98, KEM, 6); HAT(P, 0.06, 2.3 + s * 0.16, 5.86, 1.0, DEN); GAI(P, [2.3 + s * 0.2, 6.05, 0.6], [2.3 + s * 0.3, 6.38, 0.6], 0.12, G[1], 4) }
    HAT(P, 0.08, 2.3, 5.72, 1.0, CAM)
    THANH(P, [-2.6, 0.5, 1.6], [-2.2, 2.6, 1.3], 0.1, G[2]); GAI(P, [-2.66, 0.1, 1.66], [-2.58, 0.8, 1.58], 0.3, RAM, 6)                         // chổi
    BALL(P, 0.4, -2.9, 0.33, 2.0, CAM, 1.15, 0.85, 1); HAT(P, 0.08, -2.9, 0.72, 2.0, LA[0], 1, 1.6, 1)                                          // bí ngô
  },
})

// Cổng thành có cầu rút: hai tháp tròn có răng cắm cờ, khối cổng mở lối đi qua, song cổng kéo lên, cầu gỗ hạ xuống bắc qua hào nước có dây xích; cờ vương miện trên cổng, lá súng và chú vịt dưới hào.
them({
  ma: 'co-cong-thanh', ten: 'Cổng thành có cầu rút', nhom: 'thanh', nganSach: CT, rong: 10, sau: 11,
  // tim tường ở z = 0; mẩu tường hai bên chạm mép ô (x = ±5) để co-tuong-thanh ghép sát vào; lối qua cổng để trống cho người đi
  chan: [[-5, -1.4, -1.6, 1.6], [1.4, 5, -1.6, 1.6], [-5, -1.5, 1.6, 4.7], [1.5, 5, 1.6, 4.7]],
  diem: [{ x: 0, z: 5.15, nhan: 'vao' }],
  ve: (P, o) => {
    const M = mauCh(o), c = cT(M), hw = 3.6, ap = 1.45 * Math.cos(PI / 8)
    TAM(P, 2.8, 11, 0, 0.07, 0, DUONG); TAM(P, 10, 2.9, 0, 0.09, 3.15, NUOC)                                                                  // lối đi + hào nước
    for (const z of [1.65, 4.65]) for (const s of [-1, 1]) BOX(P, 3.6, 0.26, 0.3, s * 3.2, 0.13, z, DA2)
    for (const s of [-1, 1]) {
      thap(P, s * 3.3, 0, 1.45, 6.6); DIA(P, 1.45, s * 3.3, 6.61, 0, DA1, 8); rangTron(P, s * 3.3, 6.6, 0, 1.4, 6); co(P, s * 3.3, 6.6, 0, c(3), 1.7)   // tháp
      BOX(P, 0.7, hw, 1.2, s * 4.65, hw / 2, 0, DA1); BOX(P, 0.7, 0.5, 1.4, s * 4.65, 0.25, 0, DA2); BOX(P, 0.7, 0.2, 1.5, s * 4.65, hw - 0.1, 0, DA2)   // mẩu tường nối ra mép ô
      soVom(P, s * 3.3, 5.2, ap + 0.02, 0.45, 0.9); BOX(P, 0.9, 1.9, 0.05, s * 3.3, 3.0, ap + 0.04, M); DUN(P, SAO(0.3), 0.05, s * 3.3, 3.3, ap + 0.09, VANG)
      BOX(P, 0.7, hw, 2.0, s * 1.65, hw / 2, 0, KEMDA); DUN(P, [[0, 0], [-s * 0.75, 0], [0, -0.75]], 2.0, s * 1.3, hw, 0, KEMDA)                 // trụ cổng + góc vòm
      THANH(P, [s * 1.25, 4.3, 1.0], [s * 1.25, 0.45, 4.6], 0.1, KL)                                                                           // dây xích
    }
    BOX(P, 4.0, 2.0, 2.0, 0, hw + 1.0, 0, KEMDA); rang(P, -1.5, 1.5, 4, hw + 2.0, 0.8); rang(P, -1.5, 1.5, 4, hw + 2.0, -0.8)                   // xà cổng
    BOX(P, 1.8, 1.3, 0.06, 0, 4.65, 1.03, M); DUN(P, VM(1.2), 0.08, 0, 4.65, 1.09, VANG)
    for (let i = -2; i <= 2; i++) BOX(P, 0.12, 0.9, 0.12, i * 0.52, 3.15, 0.5, G[1]); BOX(P, 2.6, 0.12, 0.12, 0, 3.3, 0.5, G[1])                // song cổng kéo lên
    for (let i = 0; i < 5; i++) BOX(P, 2.6, 0.18, 0.74, 0, 0.3, 1.39 + i * 0.78, i % 2 ? G[2] : G[3])                                           // cầu rút
    for (const s of [-1, 1]) BOX(P, 0.14, 0.24, 3.9, s * 1.3, 0.36, 2.95, G[1])
    DIA(P, 0.36, -2.6, 0.1, 2.5, LA[1], 6); DIA(P, 0.3, 3.9, 0.1, 3.8, LA[2], 6); DIA(P, 0.26, 2.5, 0.1, 2.4, LA[1], 6); HAT(P, 0.12, 3.9, 0.18, 3.8, HONG)
    BALL(P, 0.28, -3.6, 0.3, 3.4, VANG, 1.25, 0.85, 1); BALL(P, 0.17, -3.3, 0.55, 3.4, VANG); HAT(P, 0.08, -3.1, 0.52, 3.4, CAM)                 // chú vịt
  },
})

// Đoạn tường thành ghép được: dài đúng một ô 6, hai hàng răng đều nhịp nên nối tiếp theo x không lộ mối; cờ nheo ở giữa, bụi hoa dưới chân tường.
them({
  ma: 'co-tuong-thanh', ten: 'Đoạn tường thành', nhom: 'thanh', nganSach: CT, rong: 6, sau: 3,
  // ghép nối tiếp theo x: tim tường ở z = 0, cao 3,6 cộng răng 0,6, khớp với co-cong-thanh
  chan: [[-3, 3, -0.75, 0.75]],
  diem: [{ x: 0, z: 1.25, nhan: 'vao' }],
  ve: (P, o) => {
    const M = mauCh(o), hw = 3.6
    BOX(P, 6, hw, 1.2, 0, hw / 2, 0, DA1); BOX(P, 6, 0.5, 1.4, 0, 0.25, 0, DA2); BOX(P, 6, 0.2, 1.5, 0, hw - 0.1, 0, DA2)
    rang(P, -2.4, 2.4, 5, hw, 0.55); rang(P, -2.4, 2.4, 5, hw, -0.55)
    for (const [x, y, w] of [[-2.0, 1.4, 0.8], [0.9, 2.3, 0.9], [2.1, 1.0, 0.7], [-0.6, 2.8, 0.7]]) MATCN(P, w, 0.4, x, y, 0.61, nhat(DA2, 0.35))
    MATCN(P, 0.18, 0.9, 1.6, 1.9, 0.61, TOI); MATCN(P, 0.18, 0.9, -1.4, 1.9, 0.61, TOI)
    co(P, 0, hw + 0.6, 0.55, M, 1.1); BOX(P, 0.9, 1.3, 0.05, 0, 2.2, 0.63, M); DUN(P, SAO(0.3), 0.05, 0, 2.35, 0.68, VANG)
    bui(P, -2.2, 1.0, 0.8, LA[1], HONG); bui(P, 2.4, 1.0, 0.7, LA[2], T[7])
  },
})

// ═════════════════════════ NHÀ CỔ TÍCH ═════════════════════════

function namCon(P, x, z, s, col, y0 = 0) { COT(P, 0.16 * s, 0.5 * s, x, y0, z, KEM, 5, 0.12 * s); VOM(P, 0.42 * s, x, y0 + 0.45 * s, z, col, 6, 0.8); HAT(P, 0.09 * s, x + 0.12 * s, y0 + 0.74 * s, z + 0.16 * s, KEM, 1, 0.5, 1) }   // nấm con — 36
// đốm trên mũ nấm: th = góc quanh trục (0 là mặt trước), ph = góc từ đỉnh mũ xuống
function domNam(P, cx, yC, cz, R, sy, ds, r = 0.5) { for (const [th, ph] of ds) CAU(P, r, cx + (R - r * 0.55) * Math.sin(ph) * Math.sin(th), yC + sy * (R - r * 0.55) * Math.cos(ph), cz + (R - r * 0.55) * Math.sin(ph) * Math.cos(th), KEM, 6, 4) }

// Nhà nấm hai tầng: thân nấm hai tầng có hiên cửa, mũ nấm to có đốm và một ô cửa mái nhô ra, ống khói cong; bên cạnh là tháp nấm cao có sàn ngắm, nấm con mọc quanh. Khác nhà nấm một tầng của mảng nhà.
them({
  ma: 'co-nha-nam', ten: 'Nhà nấm hai tầng', nhom: 'nha', nganSach: CT, rong: 10, sau: 10,
  chan: [[-3.0, 1.8, -2.8, 2.2], [1.8, 4.2, -2.8, -0.4], [-4.6, -3.0, 1.5, 3.4], [2.0, 3.2, 2.0, 3.2]],
  diem: [{ x: -0.6, z: 3.4, nhan: 'vao' }],
  ve: (P, o) => {
    const M = mauCh(o), c = cT(M), TH = '#fbf0dc', DV = MAU.denVang, cx = -0.6, cz = -0.4, R = 3.6, yC = 3.5, sy = 0.72
    TRUP(P, 2.1, 2.4, 1.9, cx, 0, cz, TH, 8); TRUP(P, 1.9, 2.1, 1.8, cx, 1.9, cz, TH, 8)                                                     // thân nấm hai tầng
    VOMM(P, R, cx, yC, cz, M, 10, 4, sy); CYL(P, R, R - 0.5, 0.3, cx, yC - 0.14, cz, nhat(M, 0.3), 10)                                         // mũ nấm
    domNam(P, cx, yC, cz, R, sy, [[-0.9, 0.5], [1.1, 0.45], [-1.5, 1.0], [-0.55, 1.15], [0.75, 1.05], [1.6, 1.15], [2.6, 0.8], [0.1, 0.2]])
    BOX(P, 1.3, 1.1, 1.6, cx, yC + 1.5, cz + 2.3, TH); GABLE(P, 1.7, 0.7, 1.9, cx, yC + 2.05, cz + 2.3, toi(M, 0.18)); MATTRON(P, 0.36, cx, yC + 1.6, cz + 3.12, DV, 8)   // ô cửa mái
    BOX(P, 1.5, 2.1, 0.5, cx, 1.05, cz + 2.1, nhat(G[4], 0.4)); cuaVom(P, cx, 0, cz + 2.35, 1.0, 1.5, G[2], G[4]); VOM(P, 0.95, cx, 2.1, cz + 2.2, c(3), 6, 0.5)   // hiên cửa
    for (const s of [-1, 1]) { const a = s * PI / 4, r = 1.87; DAT(P, (Q) => { MATTRON(Q, 0.5, 0, 0, 0, G[2], 8); MATTRON(Q, 0.38, 0, 0, 0.02, DV, 8) }, cx + Math.sin(a) * r, cz + Math.cos(a) * r, a, 2.9) }
    THANH(P, [cx - 1.6, yC + 1.5, cz - 0.6], [cx - 1.95, yC + 3.1, cz - 0.6], 0.5, TH); BALL(P, 0.4, cx - 2.1, yC + 3.7, cz - 0.6, KEM)          // ống khói cong
    const tx = 3.0, tz = -1.6                                                                                                                // tháp nấm
    TRUP(P, 0.85, 1.1, 5.4, tx, 0, tz, TH, 8); VOMM(P, 1.9, tx, 5.2, tz, c(3), 8, 3, 0.8); domNam(P, tx, 5.2, tz, 1.9, 0.8, [[0.2, 0.6], [-1.0, 1.0], [1.2, 1.0]], 0.34)
    CYL(P, 1.35, 1.35, 0.12, tx, 4.3, tz, G[3], 8); MATTRON(P, 0.28, tx, 3.3, tz + 0.9, DV, 8); MATTRON(P, 0.28, tx, 1.6, tz + 1.0, DV, 8)
    namCon(P, -3.8, 2.7, 1.6, c(3)); namCon(P, -4.3, 1.9, 1.0, M); namCon(P, 2.6, 2.6, 1.2, c(5))
    DIA(P, 0.4, -0.6, 0.08, 3.0, DA2, 6); DIA(P, 0.34, -0.2, 0.08, 3.9, DA2, 6); DIA(P, 0.3, -0.8, 0.08, 4.5, DA2, 6)
  },
})

// Nhà kẹo: tường màu nhạt có hai cột kẹo gậy sọc, mái sô-cô-la phủ kem nhỏ giọt và kẹo dẻo, cửa hình thanh sô-cô-la, cửa sổ kẹo bạc hà xoáy; tháp kem ốc quế hai viên có quả anh đào, kẹo mút làm cây.
function keoMut(P, x, z, h, col) { THANH(P, [x, 0, z], [x, h, z], 0.1, '#fff5f7'); DIAD(P, 0.55, 0.16, x, h + 0.45, z, col, 8); HOPX(P, 0.9, 0.1, 0.04, x, h + 0.45, z + 0.1, '#fff5f7', 0, 0.6); HOPX(P, 0.9, 0.1, 0.04, x, h + 0.45, z + 0.1, '#fff5f7', 0, 2.17) }   // kẹo mút — 68
them({
  ma: 'co-nha-keo', ten: 'Nhà kẹo', nhom: 'nha', nganSach: CT, rong: 10, sau: 10,
  chan: [[-3.4, 2.1, -3.0, 1.5], [1.7, 4.3, -2.3, 0.3], [-4.7, -3.5, 1.5, 2.5], [2.9, 4.1, 1.9, 2.9], [-3.4, -2.2, 2.8, 3.8], [3.5, 4.9, 0.5, 1.9]],
  diem: [{ x: -0.6, z: 2.6, nhan: 'vao' }],
  ve: (P, o) => {
    const M = mauCh(o), c = cT(M), SOCO = '#8a5a3c', XOP = '#f3d9a4', KS = '#fff5f7', hx = -0.6, zf = 1.2, W = 5.2, Ds = 4.0, H = 3.0, zc = zf - Ds / 2
    BOX(P, W, H, Ds, hx, H / 2, zc, nhat(M, 0.6)); BOX(P, W + 0.06, 0.5, Ds + 0.06, hx, 0.25, zc, XOP)                                          // tường
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) BOX(P, 0.4, H / 4, 0.4, hx + s * W / 2, H / 8 + i * H / 4, zf, i % 2 ? KS : DO)          // cột kẹo gậy sọc
    MAIX(P, W + 1.0, 2.3, Ds + 1.0, hx, H, zc, SOCO); MAIX(P, W + 1.1, 0.5, 1.5, hx, H + 1.95, zc, KS)                                         // mái sô-cô-la + kem phủ nóc
    for (let i = 0; i < 7; i++) HAT(P, 0.34, hx - 2.7 + i * 0.9, H + 0.02, zf + 0.5, KS, 1, 0.85, 0.6)                                          // kem nhỏ giọt
    for (const [t, n] of [[0.3, 4], [0.66, 3]]) for (let i = 0; i < n; i++) VOM(P, 0.3, hx + (i - (n - 1) / 2) * 1.3, H + 2.3 * t - 0.02, zf + 0.5 - 2.5 * t, c(i * 2 + n), 5, 1.1)   // kẹo dẻo trên mái
    BOX(P, 1.2, 2.0, 0.12, hx, 1.0, zf + 0.06, SOCO); HAT(P, 0.1, hx + 0.42, 1.0, zf + 0.16, VANG)                                              // cửa thanh sô-cô-la
    for (let r = 0; r < 3; r++) for (const k of [-1, 1]) MATCN(P, 0.4, 0.46, hx + k * 0.27, 0.42 + r * 0.58, zf + 0.13, toi(SOCO, 0.22))
    DUN(P, TIM(0.6), 0.08, hx, 2.5, zf + 0.06, DO)
    for (const s of [-1, 1]) { DIAD(P, 0.62, 0.1, hx + s * 1.7, 1.8, zf + 0.03, KS, 8); for (let i = 0; i < 4; i++) HOPX(P, 1.1, 0.14, 0.04, hx + s * 1.7, 1.8, zf + 0.1, s > 0 ? DO : c(4), 0, i * PI / 4) }   // cửa sổ kẹo bạc hà
    CYL(P, 0.4, 0.4, 1.3, hx - 1.5, H + 1.6, zc - 0.5, XOP, 6); BALL(P, 0.5, hx - 1.5, H + 2.4, zc - 0.5, KS, 1, 0.7, 1)                         // ống khói bánh xốp
    const tx = 3.0, tz = -1.0                                                                                                                // tháp kem ốc quế
    TRUP(P, 1.15, 1.25, 3.8, tx, 0, tz, XOP, 8); CYL(P, 1.45, 1.3, 0.3, tx, 3.8, tz, c(3), 8); CAU(P, 1.5, tx, 4.7, tz, c(3)); CAU(P, 1.05, tx, 6.1, tz, KS)
    HAT(P, 0.3, tx, 7.25, tz, DO); THANH(P, [tx, 7.4, tz], [tx + 0.25, 7.9, tz], 0.08, LA[0]); soVom(P, tx, 2.0, tz + 1.2 * Math.cos(PI / 8), 0.5, 0.9, TOI)
    keoMut(P, -4.1, 2.0, 1.6, c(2)); keoMut(P, 3.5, 2.4, 1.2, c(5)); keoMut(P, -2.8, 3.3, 0.9, c(7))
    for (let i = 0; i < 4; i++) VOM(P, 0.28, 0.7 + i * 0.7, 0, 3.8, c(i * 3 + 1), 5, 1.1)                                                       // hàng kẹo dẻo
    BALL(P, 0.6, 4.2, 0.5, 1.2, HONG, 1.1, 0.9, 1)                                                                                           // bụi kẹo bông
    DIA(P, 0.4, hx, 0.08, 2.0, c(1), 8); DIA(P, 0.36, hx + 0.3, 0.08, 2.9, c(4), 8); DIA(P, 0.34, hx - 0.1, 0.08, 3.7, c(6), 8)
  },
})

// Nhà trên cây: thân cây to có rễ nổi, sàn gỗ có lan can, chòi mái chóp cắm cờ nằm giữa tán lá, thang dây xuống đất, xích đu treo trên cành, giỏ kéo đồ và đèn lồng.
them({
  ma: 'co-nha-tren-cay', ten: 'Nhà trên cây', nhom: 'nha', nganSach: CT, rong: 10, sau: 10,
  chan: [[-1.5, 1.5, -2.2, 0.9], [2.7, 3.7, 0.2, 1.2], [-3.3, -2.5, 0.2, 1.0]],
  diem: [{ x: -1.7, z: 3.0, nhan: 'vao' }, { x: 3.2, z: 1.8, nhan: 'ngoi' }],
  ve: (P, o) => {
    const M = mauCh(o), c = cT(M), tz = -0.6, yS = 4.2, sz = tz + 0.3
    CYL(P, 0.9, 1.3, 5.2, 0, 2.6, tz, G[1], 7)                                                                                                // thân cây
    for (let i = 0; i < 5; i++) { const a = 0.4 + i * 1.257; GAI(P, [Math.sin(a) * 0.9, 0.55, tz + Math.cos(a) * 0.9], [Math.sin(a) * 2.2, 0.1, tz + Math.cos(a) * 2.2], 0.5, G[1], 5) }
    BOX(P, 5.2, 0.25, 4.2, 0, yS, sz, G[3])                                                                                                   // sàn gỗ
    for (const sx of [-1, 1]) for (const k of [-1, 1]) THANH(P, [sx * 0.7, 2.4, tz + k * 0.6], [sx * 2.3, yS - 0.1, sz + k * 1.8], 0.2, G[1])
    BOX(P, 3.6, 0.1, 0.1, 0.8, yS + 0.95, sz + 2.05, G[2]); for (const x of [-2.5, -1.0, 0.8, 2.5]) BOX(P, 0.14, 0.95, 0.14, x, yS + 0.6, sz + 2.05, G[2])   // lan can
    for (const s of [-1, 1]) { BOX(P, 0.1, 0.1, 4.2, s * 2.55, yS + 0.95, sz, G[2]); BOX(P, 0.14, 0.95, 0.14, s * 2.5, yS + 0.6, sz - 2.05, G[2]) }
    BOX(P, 2.8, 2.1, 2.4, 0.5, yS + 1.17, tz - 0.2, G[4]); HIP(P, 3.5, 1.7, 3.1, 0.5, yS + 2.22, tz - 0.2, M); co(P, 0.5, yS + 3.8, tz - 0.2, c(4))   // chòi
    soVom(P, 0.0, yS + 0.9, tz + 1.02, 0.8, 1.2, TOI); MATTRON(P, 0.42, 1.3, yS + 1.3, tz + 1.01, G[2], 8); MATTRON(P, 0.32, 1.3, yS + 1.3, tz + 1.03, MAU.denVang, 8)
    BALL(P, 2.3, -1.9, 7.6, tz - 1.9, LA[1]); BALL(P, 2.1, 2.6, 7.2, tz - 1.7, LA[2]); BALL(P, 2.0, 0.4, 9.2, tz - 2.2, LA[0]); BALL(P, 1.5, -3.0, 5.9, tz - 0.6, LA[2])   // tán lá
    for (const s of [-1, 1]) THANH(P, [-1.7 + s * 0.3, 0.1, 2.3], [-1.7 + s * 0.3, yS + 0.1, sz + 2.05], 0.08, RAM)                              // thang dây
    for (let i = 0; i < 6; i++) { const y = 0.6 + i * 0.62; BOX(P, 0.6, 0.08, 0.08, -1.7, y, 2.3 - (y / yS) * (2.3 - sz - 2.05), G[3]) }
    THANH(P, [0.7, 3.3, sz], [3.9, 3.9, 0.9], 0.34, G[1]); BALL(P, 0.8, 4.0, 4.3, 0.9, LA[1])                                                  // cành + xích đu
    for (const s of [-1, 1]) THANH(P, [3.2 + s * 0.35, 3.75, 0.7], [3.2 + s * 0.35, 1.0, 0.7], 0.08, RAM)
    BOX(P, 0.95, 0.1, 0.4, 3.2, 0.95, 0.7, c(2))
    THANH(P, [2.5, yS - 0.12, sz + 2.0], [2.5, yS - 0.6, sz + 2.0], 0.08, G[1]); HAT(P, 0.2, 2.5, yS - 0.8, sz + 2.0, MAU.denVang, 1, 1.3, 1)   // đèn lồng
    THANH(P, [-2.55, yS + 0.95, 0.6], [-3.0, yS + 1.0, 0.6], 0.1, G[2]); THANH(P, [-2.9, yS + 0.95, 0.6], [-2.9, 1.6, 0.6], 0.08, RAM); CYL(P, 0.32, 0.24, 0.4, -2.9, 1.4, 0.6, G[3], 6)   // giỏ kéo đồ
    bui(P, 1.9, 1.6, 0.9, LA[1], HONG); namCon(P, -0.9, 1.5, 1.0, DO); namCon(P, 0.9, -2.9, 0.9, c(3))
  },
})

// Cối xay gió cổ tích: chân đá tròn, thân gỗ thon có đai, chóp vòm màu chủ đạo cắm cờ trái tim, bốn cánh buồm vải vá nhiều màu xoay chéo; bao bột, cối đá và hoa hướng dương trước cửa. Khác cối xay tháp tám cạnh chóp nón của mảng nhà.
them({
  ma: 'co-coi-xay-gio', ten: 'Cối xay gió cổ tích', nhom: 'nha', nganSach: CT, rong: 10, sau: 10,
  chan: [[-2.2, 2.2, -2.7, 1.7], [2.0, 3.7, 1.0, 2.5], [-3.9, -2.9, 1.3, 2.3]],
  diem: [{ x: 0, z: 3.3, nhan: 'vao' }],
  ve: (P, o) => {
    const M = mauCh(o), c = cT(M), cz = -0.5, c8 = Math.cos(PI / 8), hy = 5.5, hz = cz + 2.35
    TRUP(P, 1.9, 2.05, 2.6, 0, 0, cz, DA1, 8); TRUP(P, 2.0, 2.12, 0.5, 0, 0, cz, DA2, 8); TRUP(P, 2.0, 1.95, 0.25, 0, 2.5, cz, G[2], 8)             // chân đá
    COTP(P, 1.8, 3.8, 0, 2.7, cz, KEMDA, 8, 1.25); for (const y of [3.9, 5.2]) { const r = 1.8 - (y - 2.7) * 0.145; TRUP(P, r + 0.03, r + 0.06, 0.16, 0, y, cz, G[2], 8) }   // thân gỗ
    TRUP(P, 1.5, 1.3, 0.25, 0, 6.45, cz, G[2], 8); VOM(P, 1.6, 0, 6.65, cz, M, 8, 0.95); co(P, 0, 8.05, cz, DO, 1.2, true)                      // chóp vòm
    ONGK(P, [0, hy, cz + 1.2], [0, hy, hz], 0.2, 0.16, G[1], 6); HAT(P, 0.26, 0, hy, hz + 0.05, VANG)                                          // trục + bốn cánh buồm
    for (let i = 0; i < 4; i++) {
      const a = 0.5 + i * PI / 2, u0 = Math.cos(a), u1 = Math.sin(a), v0 = -u1, v1 = u0
      THANH(P, [0, hy, hz - 0.08], [u0 * 3.5, hy + u1 * 3.5, hz - 0.08], 0.14, G[1])
      HOPX(P, 1.0, 2.5, 0.06, u0 * 2.2 + v0 * 0.5, hy + u1 * 2.2 + v1 * 0.5, hz - 0.05, i % 2 ? KEM : c(i), 0, a - PI / 2)
      HOPX(P, 0.42, 0.42, 0.07, u0 * (1.6 + i * 0.35) + v0 * 0.55, hy + u1 * (1.6 + i * 0.35) + v1 * 0.55, hz - 0.03, c(i + 3), 0, a - PI / 2)
    }
    BOX(P, 1.4, 2.1, 0.3, 0, 1.05, cz + 1.78, DA2); cuaVom(P, 0, 0, cz + 1.93, 1.0, 1.5, G[2], DA2)
    for (const s of [-1, 1]) { const a = s * PI / 4, r = 1.6 * c8 + 0.03; soVom(P, Math.sin(a) * r, 4.2, cz + Math.cos(a) * r, 0.45, 0.8, TOI, a) }
    BALL(P, 0.5, 2.6, 0.42, 1.8, KEM, 1, 0.85, 0.8); BALL(P, 0.46, 3.2, 0.39, 1.5, KEMDA, 1, 0.85, 0.8); BALL(P, 0.42, 2.9, 1.05, 1.65, KEM, 1, 0.85, 0.8); HAT(P, 0.12, 2.9, 1.48, 1.65, RAM)   // bao bột
    DIAD(P, 0.6, 0.22, -3.4, 0.6, 1.8, DA2, 8); MATTRON(P, 0.16, -3.4, 0.6, 1.92, TOI, 6)                                                       // cối đá
    for (const [x, z, h] of [[-3.1, 3.0, 1.5], [-2.4, 3.4, 1.15]]) { THANH(P, [x, 0, z], [x, h, z], 0.09, LA[0]); DIAD(P, 0.36, 0.08, x, h + 0.1, z, VANG, 8); MATTRON(P, 0.17, x, h + 0.1, z + 0.05, G[1], 6) }   // hướng dương
  },
})

// Nhà người tí hon trong gốc cây: gốc cây to bị cưa ngang có vòng năm, rễ nổi; ba cánh cửa tí hon nhiều màu (một cửa ở tầng trên có sàn và bậc thang gỗ uốn quanh thân), cửa sổ tròn sáng đèn, ban công; trên mặt gốc có hai chòi mái nón và dây phơi áo, chồi non mọc bên hông.
them({
  ma: 'co-nha-goc-cay', ten: 'Nhà người tí hon trong gốc cây', nhom: 'nha', nganSach: CT, rong: 8, sau: 8,
  chan: [[-3.1, 3.2, -3.9, 2.4], [-3.5, -2.2, 2.4, 3.3], [1.2, 2.0, 2.4, 3.1]],
  diem: [{ x: -1.1, z: 3.4, nhan: 'vao' }],
  ve: (P, o) => {
    const M = mauCh(o), c = cT(M), cz = -0.4, DV = MAU.denVang, Hs = 4.6, s9 = 2 * PI / 9, F = (k) => (k + 0.5) * s9   // F(k) = góc giữa mặt thứ k của gốc chín cạnh
    const rO = (y) => 2.7 - y * 0.13, rDa = (a, y) => rO(y) * Math.cos(PI / 9) / Math.cos((((a % s9) + s9) % s9) - s9 / 2)
    const gan = (f, a, y, dx = 0, d = 0.03) => { const r = rDa(a, y) + d; DAT(P, f, Math.sin(a) * r + Math.cos(a) * dx, cz + Math.cos(a) * r - Math.sin(a) * dx, a, y) }   // gắn một cụm hình lên mặt gốc
    const cuaSo = (a, y, dx = 0, r = 0.3) => gan((Q) => { MATTRON(Q, r, 0, 0, 0, G[4], 6); MATTRON(Q, r * 0.72, 0, 0, 0.02, DV, 6) }, a, y, dx)
    CYL(P, rO(Hs), rO(0), Hs, 0, Hs / 2, cz, G[1], 9); DIA(P, 2.0, 0, Hs + 0.02, cz, G[4], 9); DIA(P, 1.3, 0, Hs + 0.03, cz, G[3], 9); DIA(P, 0.6, 0, Hs + 0.04, cz, G[4], 9)   // gốc cây + vòng năm
    for (const a of [0.698, 2.15, 3.3, -2.1, -1.5]) ONGK(P, [Math.sin(a) * 2.2, 0.85, cz + Math.cos(a) * 2.2], [Math.sin(a) * 3.15, 0.3, cz + Math.cos(a) * 3.15], 0.72, 0.3, G[1], 5)   // rễ
    gan((Q) => cuaVom(Q, 0, 0, 0, 0.8, 1.0, c(0), G[4]), F(-1), 0); gan((Q) => HAT(Q, 0.14, 0, 0, 0.14, DV, 1, 1.3, 1), F(-1), 1.8)                // cửa chính + đèn
    gan((Q) => cuaVom(Q, 0, 0, 0, 0.6, 0.8, c(6), G[4]), F(-2), 0)
    gan((Q) => { BOX(Q, 1.3, 0.1, 0.6, 0, -0.05, 0.3, G[4]); BOX(Q, 1.3, 0.3, 0.06, 0, 0.2, 0.57, G[3]); cuaVom(Q, 0, 0, 0, 0.6, 0.8, c(3), G[4]) }, F(0), 2.0)   // cửa tầng trên + sàn
    for (let i = 0; i < 7; i++) gan((Q) => BOX(Q, 0.6, 0.1, 0.42, 0, 0, 0.2, G[4]), 1.8 - i * 0.18, 0.25 + i * 0.26, 0, 0)                          // bậc thang uốn quanh thân
    cuaSo(F(-1), 2.5); cuaSo(F(-1), 3.75, 0.3); cuaSo(F(-2), 2.0, -0.2); cuaSo(F(-2), 3.3, 0.25); cuaSo(F(0), 3.8, -0.2); cuaSo(F(0), 0.9); cuaSo(F(1), 3.2); cuaSo(F(-3), 2.6)
    gan((Q) => { BOX(Q, 0.9, 0.08, 0.36, 0.3, 0, 0.18, G[3]); BOX(Q, 0.9, 0.24, 0.05, 0.3, 0.16, 0.34, G[4]) }, F(-1), 3.25)                          // ban công
    TRUP(P, 0.7, 0.75, 1.1, -0.7, Hs, cz - 0.2, KEMDA, 8); NON(P, 1.1, 1.4, -0.7, Hs + 1.1, cz - 0.2, M, 8); MATCN(P, 0.36, 0.6, -0.7, Hs + 0.34, cz + 0.5, TOI)   // hai chòi trên mặt gốc
    TRUP(P, 0.5, 0.55, 0.85, 0.85, Hs, cz + 0.5, KEMDA, 8); NON(P, 0.85, 1.1, 0.85, Hs + 0.85, cz + 0.5, c(4), 8); MATCN(P, 0.28, 0.46, 0.85, Hs + 0.27, cz + 1.01, TOI)
    THANH(P, [-0.5, Hs + 1.75, cz + 0.4], [0.8, Hs + 1.5, cz + 0.9], 0.08, RAM); for (let i = 0; i < 3; i++) BOX(P, 0.2, 0.28, 0.05, -0.25 + i * 0.36, Hs + 1.55 - i * 0.07, cz + 0.5 + i * 0.14, c(i * 3 + 1))   // dây phơi áo
    THANH(P, [1.7, Hs - 0.9, cz - 0.9], [2.5, Hs + 0.9, cz - 1.1], 0.2, G[2]); HAT(P, 0.5, 2.65, Hs + 1.2, cz - 1.1, LA[1], 1.4, 0.5, 0.9); HAT(P, 0.42, 2.0, Hs + 0.75, cz - 1.4, LA[2], 1.4, 0.5, 0.9)   // chồi non
    namCon(P, -2.8, 2.9, 1.0, DO); namCon(P, -3.1, 2.6, 0.6, c(5)); namCon(P, 2.9, 1.9, 0.7, DO)
    THANH(P, [1.6, 0, 2.75], [1.6, 0.7, 2.75], 0.08, G[2]); BOX(P, 0.34, 0.26, 0.24, 1.6, 0.82, 2.75, c(5))                                       // hòm thư tí hon
    DIA(P, 0.22, -1.0, 0.08, 2.7, DA2, 6); DIA(P, 0.2, -1.2, 0.08, 3.15, DA2, 6); DIA(P, 0.18, -1.0, 0.08, 3.6, DA2, 6)
  },
})

// Nhà bánh gừng: tường bánh nâu viền kem trắng, mái bánh có diềm kem răng cưa và cúc kẹo, cửa vòm viền kem có trái tim, cửa sổ kính đường; hai người bánh gừng đứng chào và hai cây kẹo gậy trước cửa. Khác nhà kẹo: chỉ một màu bánh nâu với đường kem trắng.
function nguoiBanhGung(P, x, z, s = 1, nut = DO) {   // người bánh gừng dẹt đứng, mặt quay ra +z — khoảng 130
  const B = G[3], b = (v) => v * s
  DIAD(P, b(0.34), b(0.14), x, b(1.75), z, B, 8); BOX(P, b(0.6), b(0.75), b(0.14), x, b(1.05), z, B); BOX(P, b(1.3), b(0.24), b(0.14), x, b(1.22), z, B)
  for (const k of [-1, 1]) { BOX(P, b(0.26), b(0.7), b(0.14), x + k * b(0.2), b(0.35), z, B); HAT(P, b(0.05), x + k * b(0.12), b(1.82), z + b(0.08), KEM); MATCN(P, b(0.24), b(0.09), x + k * b(0.52), b(1.22), z + b(0.075), KEM); MATCN(P, b(0.26), b(0.09), x + k * b(0.2), b(0.14), z + b(0.075), KEM) }
  HAT(P, b(0.07), x, b(1.2), z + b(0.08), nut); HAT(P, b(0.07), x, b(0.92), z + b(0.08), KEM); MATCN(P, b(0.2), b(0.08), x, b(1.63), z + b(0.075), KEM)
}
function keoGay(P, x, z, h) { for (let i = 0; i < 4; i++) BOX(P, 0.2, h / 4, 0.2, x, h / 8 + i * h / 4, z, i % 2 ? KEM : DO); CUNG(P, 0.22, 0.1, x + 0.22, h, z, DO, 4) }   // kẹo gậy — 72
const RANGCUA = (L, n, sau) => { const p = [[-L / 2, 0], [L / 2, 0]]; for (let i = 0; i <= 2 * n; i++) p.push([L / 2 - i * L / (2 * n), i % 2 ? -sau : -0.08]); return p }   // bộ điểm diềm răng cưa cho DUN
them({
  ma: 'co-nha-banh-gung', ten: 'Nhà bánh gừng', nhom: 'nha', nganSach: CT, rong: 10, sau: 10,
  chan: [[-2.9, 2.9, -2.9, 2.1], [-4.4, -3.0, 1.6, 2.4], [3.1, 4.3, 1.8, 2.6]],
  diem: [{ x: 0, z: 3.1, nhan: 'vao' }],
  ve: (P, o) => {
    const M = mauCh(o), c = cT(M), BG = G[3], BG2 = G[2], KD = '#fffaf0', zf = 1.4, W = 5.2, Ds = 4.0, H = 3.0, zc = zf - Ds / 2
    BOX(P, W, H, Ds, 0, H / 2, zc, BG); BOX(P, W + 0.08, 0.14, Ds + 0.08, 0, 0.3, zc, KD); for (const s of [-1, 1]) BOX(P, 0.16, H, 0.16, s * W / 2, H / 2, zf, KD)   // tường bánh viền kem
    DUN(P, RANGCUA(W - 0.2, 6, 0.3), 0.05, 0, H - 0.12, zf + 0.03, KD)
    MAIX(P, W + 1.0, 2.4, Ds + 1.0, 0, H, zc, BG2); BOX(P, W + 1.1, 0.26, 0.55, 0, H + 2.36, zc, KD); DUN(P, RANGCUA(W + 1.0, 7, 0.42), 0.1, 0, H + 0.08, zf + 0.52, KD)   // mái bánh + diềm kem
    for (const [t, n] of [[0.3, 5], [0.68, 4]]) for (let i = 0; i < n; i++) HAT(P, 0.22, (i - (n - 1) / 2) * 1.15, H + 2.4 * t + 0.08, zf + 0.5 - 2.5 * t + 0.05, c(i * 3 + n))   // cúc kẹo trên mái
    cuaVom(P, 0, 0, zf, 1.1, 1.7, G[1], KD); DUN(P, TIM(0.5), 0.06, 0, 2.62, zf + 0.05, KD)
    for (const s of [-1, 1]) { BOX(P, 1.1, 1.1, 0.08, s * 1.75, 1.7, zf + 0.03, KD); MATCN(P, 0.86, 0.86, s * 1.75, 1.7, zf + 0.08, '#ffe9a8'); BOX(P, 0.08, 0.86, 0.04, s * 1.75, 1.7, zf + 0.09, KD); BOX(P, 0.86, 0.08, 0.04, s * 1.75, 1.7, zf + 0.09, KD) }
    BOX(P, 0.8, 1.6, 0.8, 1.6, H + 1.7, zc - 0.5, BG); BOX(P, 1.0, 0.25, 1.0, 1.6, H + 2.6, zc - 0.5, KD); BALL(P, 0.36, 1.75, H + 3.2, zc - 0.5, KEM)   // ống khói
    nguoiBanhGung(P, -3.7, 2.0, 1, DO); nguoiBanhGung(P, 3.7, 2.2, 0.85, c(3))
    keoGay(P, -1.1, zf + 0.45, 1.5); keoGay(P, 0.95, zf + 0.45, 1.5)
    BALL(P, 0.6, -2.6, 0.3, zf + 0.3, KD, 1.3, 0.5, 0.8); BALL(P, 0.5, 2.5, 0.26, zf + 0.3, KD, 1.3, 0.5, 0.8)                                  // ụ kem dưới chân tường
  },
})

// Lều tiên tri: lều tròn tám vách sọc, cửa lều vén rèm, mái nón có diềm cờ tam giác và sao, chóp gắn trăng khuyết; bàn tròn có quả cầu pha lê trước lều, thảm trước cửa, chú mèo ngồi canh.
const TRANG = (s) => { const p = []; for (let i = 0; i <= 6; i++) { const a = (60 + i * 40) * PI / 180; p.push([Math.cos(a) * s, Math.sin(a) * s]) } for (let i = 6; i >= 0; i--) { const a = (95 + i * 28.33) * PI / 180; p.push([(0.42 + 0.87 * Math.cos(a)) * s, 0.87 * Math.sin(a) * s]) } return p }   // bộ điểm trăng khuyết cho DUN
them({
  ma: 'co-leu-tien-tri', ten: 'Lều tiên tri', nhom: 'nha', nganSach: CT, rong: 8, sau: 8,
  chan: [[-2.7, 2.7, -3.2, 2.0], [1.5, 3.3, 2.1, 3.8], [-3.5, -2.6, 2.4, 3.3]],
  diem: [{ x: -0.2, z: 3.4, nhan: 'vao' }],
  ve: (P, o) => {
    const M = mauCh(o), c = cT(M), MD = toi(M, 0.3), cz = -0.5, R = 2.6, ap = R * Math.cos(PI / 8), wP = 2 * R * Math.sin(PI / 8), hV = 2.3
    for (let i = 0; i < 8; i++) { const a = i * PI / 4; MATCN(P, wP, hV, Math.sin(a) * ap, hV / 2, cz + Math.cos(a) * ap, i === 0 ? TOI : i % 2 ? KEM : M, a) }   // tám vách sọc, vách trước là cửa lều
    for (const s of [-1, 1]) DUN(P, [[0, hV], [s * 0.99, hV], [s * 0.99, 0.05], [s * 0.62, 0.05], [s * 0.78, 1.1]], 0.06, 0, 0, cz + ap + 0.05, M)   // rèm vén
    for (let i = 0; i < 8; i++) MUI(P, R + 0.45, 2.8, 0, hV, cz, i % 2 ? M : MD, i * PI / 4 - PI / 8, PI / 4)                                 // mái nón tám múi sọc
    DIA(P, R + 0.45, 0, hV - 0.01, cz, MD, 8)
    for (let i = 0; i < 8; i++) { const a = i * PI / 4; DAT(P, (Q) => DUN(Q, [[-0.45, 0], [0.45, 0], [0, -0.6]], 0.05, 0, 0, 0, i % 2 ? c(4) : KEM), Math.sin(a) * (ap + 0.36), cz + Math.cos(a) * (ap + 0.36), a, hV + 0.02) }   // diềm cờ
    THANH(P, [0, hV + 2.6, cz], [0, hV + 3.4, cz], 0.1, VANG); DUN(P, TRANG(0.55), 0.1, -0.1, hV + 3.85, cz, VANG)                              // trăng khuyết
    DUN(P, SAO(0.34), 0.05, -0.7, hV + 1.05, cz + 1.9, KEM); DUN(P, SAO(0.28), 0.05, 0.8, hV + 0.75, cz + 2.16, KEM); DUN(P, SAO(0.24), 0.05, 0.1, hV + 1.7, cz + 1.25, KEM)
    for (const s of [-1, 1]) { THANH(P, [s * 1.2, hV - 0.05, cz + ap + 0.3], [s * 1.2, hV - 0.45, cz + ap + 0.3], 0.08, G[1]); HAT(P, 0.17, s * 1.2, hV - 0.62, cz + ap + 0.3, MAU.denVang, 1, 1.3, 1) }   // đèn lồng
    TAM(P, 1.8, 2.0, -0.2, 0.08, 3.0, c(2)); TAM(P, 1.4, 1.6, -0.2, 0.09, 3.0, nhat(c(2), 0.5))                                                // thảm
    const tx = 2.4, tz = 2.95                                                                                                                // bàn quả cầu pha lê
    CYL(P, 0.7, 0.85, 0.9, tx, 0.45, tz, c(4), 8); CYL(P, 0.2, 0.3, 0.2, tx, 1.0, tz, VANG, 6); CAU(P, 0.42, tx, 1.5, tz, '#c9ecff')
    HAT(P, 0.1, tx + 0.32, 2.05, tz, VANG); HAT(P, 0.08, tx - 0.36, 1.95, tz + 0.1, KEM)
    const mx = -3.05, mz = 2.85                                                                                                              // chú mèo
    BALL(P, 0.32, mx, 0.33, mz, TOI, 1, 1.1, 1); BALL(P, 0.24, mx, 0.8, mz + 0.08, TOI); for (const s of [-1, 1]) { GAI(P, [mx + s * 0.13, 0.95, mz + 0.08], [mx + s * 0.17, 1.2, mz + 0.08], 0.09, TOI, 4); HAT(P, 0.05, mx + s * 0.09, 0.84, mz + 0.3, VANG) }
    THANH(P, [mx + 0.25, 0.15, mz - 0.1], [mx + 0.45, 0.6, mz - 0.2], 0.09, TOI)
  },
})

// Chuồng rồng: chuồng đá mái hai dốc màu chủ đạo có hàng gai sống lưng và hai sừng ở đầu hồi, cửa vòm lớn mở hai cánh có đôi mắt lấp ló bên trong, bảng dấu chân rồng; chú rồng con nằm ngửi bát táo trước sân, ổ rơm có ba quả trứng.
function rongCon(P, x, z, col) {   // rồng con nằm, đầu về −x — khoảng 290 tam giác
  const B = nhat(col, 0.55)
  BALL(P, 0.9, x, 0.78, z, col, 1.5, 0.85, 1); BALL(P, 0.6, x - 1.7, 1.0, z + 0.3, col, 1.1, 0.9, 1); BALL(P, 0.38, x - 2.25, 0.82, z + 0.35, col, 1.2, 0.8, 1)   // thân, đầu, mõm
  BALL(P, 0.16, x - 2.75, 1.25, z + 0.35, KEM); BALL(P, 0.22, x - 3.0, 1.65, z + 0.35, KEM)                                                     // khói mũi
  MATTRON(P, 0.18, x - 1.78, 1.2, z + 0.9, KEM, 6); MATTRON(P, 0.09, x - 1.84, 1.2, z + 0.92, DEN, 6)
  for (const k of [-1, 1]) GAI(P, [x - 1.5, 1.45, z + 0.3 + k * 0.25], [x - 1.2, 1.98, z + 0.3 + k * 0.3], 0.12, VANG, 4)
  for (let i = 0; i < 4; i++) HAT(P, 0.17, x - 0.75 + i * 0.5, 1.5 - Math.abs(i - 1.2) * 0.07, z, B, 1, 1.3, 0.6)                               // gai lưng
  DUN(P, [[0, 0], [1.15, 0.95], [0.15, 1.05]], 0.06, x + 0.05, 1.3, z + 0.25, B); DUN(P, [[0, 0], [1.05, 0.8], [0.1, 0.9]], 0.06, x + 0.2, 1.3, z - 0.3, toi(B, 0.12))   // cánh
  GAI(P, [x + 1.15, 0.62, z], [x + 2.4, 0.3, z + 0.9], 0.42, col, 5); HAT(P, 0.2, x + 2.5, 0.3, z + 1.0, VANG)                                  // đuôi
  BALL(P, 0.28, x - 1.0, 0.26, z + 0.75, col, 1.3, 0.7, 1); BALL(P, 0.32, x + 0.7, 0.28, z + 0.8, col, 1.3, 0.7, 1)                             // chân
}
them({
  ma: 'co-chuong-rong', ten: 'Chuồng rồng', nhom: 'nha', nganSach: CT, rong: 12, sau: 12,
  chan: [[-4.9, 2.3, -4.4, 0.8], [-3.6, -3.0, 0.8, 1.7], [0.4, 1.0, 0.8, 1.7], [0.2, 5.7, 2.0, 4.3], [-5.4, -3.2, 1.8, 4.0], [-1.3, 0.1, 2.7, 3.9]],
  diem: [{ x: -1.3, z: 2.2, nhan: 'vao' }],
  ve: (P, o) => {
    const M = mauCh(o), c = cT(M), bx = -1.3, zf = 0.8, W = 7.0, Ds = 5.0, H = 4.0, zc = zf - Ds / 2
    TAM(P, 11.6, 4.8, 0, 0.07, 3.3, DUONG)
    BOX(P, W, H, Ds, bx, H / 2, zc, DA1); BOX(P, W + 0.2, 0.6, Ds + 0.2, bx, 0.3, zc, DA2)                                                     // chuồng đá
    MATCN(P, 4.1, 2.0, bx, 1.0, zf + 0.02, DA2); BANNGUYET(P, 2.05, bx, 2.0, zf + 0.02, DA2, 8); MATCN(P, 3.4, 2.0, bx, 1.0, zf + 0.04, TOI); BANNGUYET(P, 1.7, bx, 2.0, zf + 0.04, TOI, 8)   // cửa vòm
    for (const s of [-1, 1]) { MATTRON(P, 0.2, bx + 0.5 + s * 0.36, 2.2, zf + 0.06, MAU.denVang, 6); MATTRON(P, 0.08, bx + 0.5 + s * 0.36, 2.2, zf + 0.08, DEN, 6); BOX(P, 0.15, 3.2, 1.6, bx + s * 1.95, 1.6, zf + 0.8, G[2]) }   // đôi mắt + hai cánh cửa mở
    MAIX(P, W + 0.9, 2.6, Ds + 0.9, bx, H, zc, M)                                                                                            // mái
    for (const t of [0.33, 0.68]) HOPX(P, W + 0.6, 0.06, 0.5, bx, H + 2.6 * t + 0.06, zc + 2.95 * (1 - t) + 0.04, nhat(M, 0.3), 0.722)
    for (let i = 0; i < 6; i++) GAI(P, [bx - 3.1 + i * 1.24, H + 2.5, zc], [bx - 3.1 + i * 1.24, H + 3.3, zc], 0.3, KEM, 4)                     // gai sống lưng trên nóc
    for (const s of [-1, 1]) GAI(P, [bx + s * 3.8, H + 2.3, zc], [bx + s * 4.35, H + 3.3, zc], 0.3, VANG, 5)                                    // sừng đầu hồi
    BOX(P, 0.95, 0.95, 0.06, bx + 2.85, 2.4, zf + 0.03, G[3]); MATTRON(P, 0.2, bx + 2.85, 2.28, zf + 0.07, c(3), 6); for (let i = -1; i <= 1; i++) MATTRON(P, 0.09, bx + 2.85 + i * 0.22, 2.6 + (i ? 0 : 0.08), zf + 0.07, c(3), 5)   // bảng dấu chân rồng
    rongCon(P, 2.9, 3.0, c(3))
    VANH(P, 0.95, 0.55, 0.45, -4.3, 0, 2.9, RAM, 8); BALL(P, 0.3, -4.5, 0.5, 2.9, c(2), 1, 1.3, 1); BALL(P, 0.3, -4.05, 0.5, 3.0, c(5), 1, 1.3, 1); BALL(P, 0.28, -4.3, 0.55, 2.6, KEM, 1, 1.3, 1)   // ổ trứng
    CYL(P, 0.6, 0.4, 0.35, -0.6, 0.18, 3.3, G[2], 8); for (const [dx, dz] of [[-0.2, 0], [0.22, 0.1], [0, -0.22]]) HAT(P, 0.2, -0.6 + dx, 0.48, 3.3 + dz, DO)   // bát táo
  },
})

// ═════════════════════════ ĐỒ LẺ CỔ TÍCH (ngân sách 250) ═════════════════════════

// Xe bí ngô: thân quả bí ngô có cuống và lá, cửa sổ tròn viền vàng có rèm màu chủ đạo, bốn bánh xe vàng (bánh sau to hơn bánh trước); xe nằm dọc trục x.
them({
  ma: 'co-xe-bi-ngo', ten: 'Xe bí ngô', nhom: 'do-le', rong: 3.4,
  ve: (P, o) => {
    const M = mauCh(o)
    CAU(P, 1.0, 0, 1.45, 0, CAM, 8, 5, 1.2, 0.9, 1, PI / 8)
    MATTRON(P, 0.46, 0, 1.5, 0.9, VANG, 8); MATTRON(P, 0.35, 0, 1.5, 0.92, M, 8); MATTRON(P, 0.4, 0, 1.5, -0.9, M, 8, PI)
    GAI(P, [0, 2.3, 0], [0.16, 2.8, 0], 0.17, LA[0], 5); HAT(P, 0.28, 0.32, 2.39, 0.1, LA[1], 1.4, 0.4, 1)
    BOX(P, 2.7, 0.14, 1.5, 0, 0.62, 0, toi(VANG, 0.18))
    for (const s of [-1, 1]) { DIAD(P, 0.72, 0.16, -0.9, 0.72, s * 0.84, VANG, 8); DIAD(P, 0.55, 0.16, 1.0, 0.55, s * 0.84, VANG, 6) }
    HAT(P, 0.16, -0.9, 0.72, 0.95, M); HAT(P, 0.14, 1.0, 0.55, 0.95, M)
  },
})

// Giếng ước: thành giếng đá tròn, mặt nước xanh, hai cột gỗ đỡ mái đầu hồi màu chủ đạo có trái tim, trục quay treo xô gỗ, ngôi sao ước lấp lánh trên mặt nước, đồng xu trên thành giếng.
them({
  ma: 'co-gieng-uoc', ten: 'Giếng ước', nhom: 'do-le', rong: 2.6,
  ve: (P, o) => {
    const M = mauCh(o)
    VANH(P, 0.95, 0.65, 0.8, 0, 0, 0, DA1, 8); DIA(P, 1.2, 0, 0.04, 0, DA2, 8); DIA(P, 0.66, 0, 0.62, 0, NUOC, 8)
    for (const s of [-1, 1]) BOX(P, 0.14, 1.75, 0.14, s * 0.8, 1.67, 0, G[1])
    GABLE(P, 2.2, 0.75, 1.5, 0, 2.5, 0, M); DUN(P, TIM(0.42), 0.05, 0, 2.78, 0.76, KEM)
    THANH(P, [-0.8, 1.95, 0], [0.8, 1.95, 0], 0.1, G[2]); THANH(P, [0.1, 1.95, 0], [0.1, 1.3, 0], 0.08, RAM); CYL(P, 0.22, 0.17, 0.3, 0.1, 1.15, 0, G[3], 6)
    DUN(P, SAO(0.2), 0.05, -0.28, 1.2, 0.15, VANG); HAT(P, 0.1, -0.55, 0.84, 0.58, VANG, 1, 0.4, 1); HAT(P, 0.1, 0.62, 0.84, 0.5, VANG, 1, 0.4, 1)
    HAT(P, 0.14, -1.0, 0.16, 0.7, HONG); HAT(P, 0.12, 1.05, 0.14, 0.6, T[7])
  },
})

// Cây đậu thần: thân dây leo uốn lượn thon dần lên cao, lá to mọc so le, hai quả đậu treo, ngọn cây chui vào một đám mây nhỏ.
them({
  ma: 'co-cay-dau-than', ten: 'Cây đậu thần', nhom: 'do-le', rong: 3.4,
  ve: (P, o) => {
    const p = (i) => [0.34 * Math.sin(i * 1.15), 0.12 + i * 1.0, 0.28 * Math.cos(i * 1.15)]
    for (let i = 0; i < 7; i++) ONGK(P, p(i), p(i + 1), 0.3 - i * 0.025, 0.275 - i * 0.025, i % 2 ? LA[1] : LA[0], 4)
    for (let i = 1; i <= 6; i++) { const q = p(i), s = i % 2 ? 1 : -1; HAT(P, 0.44, q[0] + s * 0.6, q[1], q[2] + (i % 3 - 1) * 0.2, LA[1 + i % 3], 1.5, 0.3, 0.9) }
    HAT(P, 0.15, 0.55, 2.55, 0.25, LA[3], 0.8, 2.4, 0.8); HAT(P, 0.15, -0.5, 4.5, 0.2, LA[3], 0.8, 2.4, 0.8)
    BALL(P, 0.8, 0.05, 7.55, 0, '#f6fafd', 1.1, 0.8, 1); BALL(P, 0.62, -0.75, 7.3, 0.1, '#f6fafd', 1.1, 0.8, 1); BALL(P, 0.55, 0.8, 7.25, 0.05, '#f6fafd', 1.1, 0.8, 1)
  },
})

// Ngai vàng: ngai vàng lưng cao có đỉnh hình vương miện gắn ngọc, đệm ngồi và đệm lưng màu chủ đạo, hai tay vịn có núm, đặt trên bệ đá có bậc và thảm.
them({
  ma: 'co-ngai-vang', ten: 'Ngai vàng', nhom: 'do-le', rong: 2.2,
  ve: (P, o) => {
    const M = mauCh(o), V2 = toi(VANG, 0.14)
    BOX(P, 2.0, 0.25, 1.8, 0, 0.125, 0, DA1); BOX(P, 1.2, 0.12, 0.4, 0, 0.31, 0.65, DA2); TAM(P, 0.8, 0.9, 0, 0.385, 0.42, toi(M, 0.15))
    BOX(P, 1.2, 0.5, 1.0, 0, 0.5, -0.2, VANG); BOX(P, 1.0, 0.14, 0.8, 0, 0.82, -0.15, M)
    BOX(P, 1.2, 1.9, 0.22, 0, 1.7, -0.6, VANG); MATCN(P, 0.86, 1.3, 0, 1.65, -0.48, M)
    DUN(P, VM(1.2), 0.2, 0, 3.01, -0.6, VANG); HAT(P, 0.11, 0, 3.55, -0.6, DO); for (const s of [-1, 1]) HAT(P, 0.1, s * 0.74, 3.45, -0.6, T[2])
    for (const s of [-1, 1]) { BOX(P, 0.2, 0.55, 1.0, s * 0.7, 1.025, -0.2, V2); HAT(P, 0.16, s * 0.7, 1.36, 0.28, VANG) }
  },
})

// Rương báu: rương gỗ đai vàng mở nắp vòm lót vải màu chủ đạo, vàng đầy tới miệng, ngọc nhiều màu, mấy đồng xu rơi ra đất.
them({
  ma: 'co-ruong-bau', ten: 'Rương báu', nhom: 'do-le', rong: 2.6,
  ve: (P, o) => {
    const M = mauCh(o), c = cT(M)
    BOX(P, 1.6, 0.75, 1.0, 0, 0.375, 0.2, G[2]); for (const s of [-1, 1]) BOX(P, 0.16, 0.77, 1.03, s * 0.55, 0.385, 0.2, VANG)
    BOX(P, 0.24, 0.28, 0.06, 0, 0.5, 0.73, VANG); TAM(P, 1.44, 0.84, 0, 0.76, 0.2, toi(G[0], 0.3))
    BALL(P, 0.62, 0, 0.74, 0.2, VANG, 1.1, 0.42, 0.66); HAT(P, 0.14, -0.4, 0.98, 0.3, VANG, 1, 0.5, 1); HAT(P, 0.14, 0.3, 1.0, 0.05, VANG, 1, 0.5, 1); HAT(P, 0.14, 0.05, 1.04, 0.42, VANG, 1, 0.5, 1)
    HAT(P, 0.14, -0.15, 1.05, 0.1, DO); HAT(P, 0.13, 0.45, 0.98, 0.4, c(2)); HAT(P, 0.12, -0.5, 0.96, 0.0, c(4))
    NAPVOM(P, 0.5, 1.6, 0, 0.75, -0.3, G[2], 1.8, M, [[-0.55, 0.55], VANG])
    DIA(P, 0.14, -0.9, 0.07, 0.95, VANG, 6); DIA(P, 0.13, 0.75, 0.07, 1.05, VANG, 6); DIA(P, 0.12, 1.05, 0.07, 0.7, VANG, 6)
  },
})

// Gương thần: gương bầu dục khung vàng trên chân đứng, mặt gương có khuôn mặt cười và vệt sáng, đỉnh khung hình vương miện gắn ngọc màu chủ đạo.
them({
  ma: 'co-guong-than', ten: 'Gương thần', nhom: 'do-le', rong: 1.8,
  ve: (P, o) => {
    const M = mauCh(o), V2 = toi(VANG, 0.14)
    OVALD(P, 0.64, 0.88, 0.14, 0, 1.8, 0, VANG, 10); ELIP(P, 0.52, 0.75, 0, 1.8, 0.08, '#c9ecff', 10)
    DUN(P, [[-0.34, 0.0], [-0.24, 0.0], [-0.02, 0.42], [-0.12, 0.42]], 0.02, -0.02, 1.95, 0.1, '#f6fafd')
    for (const s of [-1, 1]) HAT(P, 0.08, s * 0.17, 1.82, 0.1, TOI, 1, 1.3, 0.4)
    DUN(P, [[-0.2, 0], [0.2, 0], [0.11, -0.13], [-0.11, -0.13]], 0.02, 0, 1.56, 0.1, TOI)
    DUN(P, VM(0.72), 0.14, 0, 2.86, 0, VANG); HAT(P, 0.12, 0, 2.86, 0.1, M); for (const s of [-1, 1]) HAT(P, 0.13, s * 0.7, 1.8, 0, M)
    for (const s of [-1, 1]) THANH(P, [s * 0.36, 1.05, 0], [s * 0.55, 0.12, 0], 0.11, V2); BOX(P, 1.5, 0.12, 0.55, 0, 0.06, 0, V2)
  },
})

// Vạc thuốc sủi bọt: vạc tròn ba chân có vành miệng, thuốc màu chủ đạo sủi bong bóng bay lên, hai quai, củi và lửa nhỏ bên dưới.
them({
  ma: 'co-vac-thuoc', ten: 'Vạc thuốc sủi bọt', nhom: 'do-le', rong: 2.2,
  ve: (P, o) => {
    const M = mauCh(o), M2 = nhat(M, 0.45)
    BAU(P, 0.9, 0, 1.0, 0, TOI, 8, 4, 0.7); CYL(P, 0.7, 0.62, 0.14, 0, 1.72, 0, X[0], 8); DIA(P, 0.58, 0, 1.8, 0, M, 8)
    BALL(P, 0.2, 0.15, 1.9, 0.1, M2); BALL(P, 0.15, -0.25, 2.3, -0.05, M2); HAT(P, 0.11, 0.3, 2.65, 0, M2); HAT(P, 0.13, -0.12, 1.86, -0.26, M2)
    for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3; GAI(P, [Math.sin(a) * 0.55, 0.45, Math.cos(a) * 0.55], [Math.sin(a) * 0.8, 0, Math.cos(a) * 0.8], 0.15, X[0], 4) }
    for (const s of [-1, 1]) HAT(P, 0.14, s * 0.92, 1.4, 0, KL, 0.6, 1.2, 1)
    THANH(P, [-0.75, 0.1, 0.35], [0.75, 0.1, -0.35], 0.16, G[1]); THANH(P, [-0.75, 0.1, -0.35], [0.75, 0.1, 0.35], 0.16, G[2])
    GAI(P, [0.5, 0.15, 0.55], [0.52, 0.7, 0.6], 0.16, CAM, 4); GAI(P, [-0.55, 0.15, 0.5], [-0.58, 0.55, 0.55], 0.13, VANG, 4)
  },
})

// Cờ hiệu trên cột: cột gỗ cao trên đế đá, xà ngang treo lá cờ đuôi nheo màu chủ đạo có hình vương miện (mặt sau là ngôi sao), hai tua ở chân cờ, cờ nheo nhỏ và quả cầu vàng trên đỉnh.
them({
  ma: 'co-co-hieu', ten: 'Cờ hiệu trên cột', nhom: 'do-le', rong: 1.8,
  ve: (P, o) => {
    const M = mauCh(o), c = cT(M)
    CYL(P, 0.32, 0.42, 0.35, 0, 0.175, 0, DA2, 6); COT(P, 0.08, 4.4, 0, 0.35, 0, G[2], 5); HAT(P, 0.16, 0, 4.86, 0, VANG)
    THANH(P, [-0.75, 4.3, 0.1], [0.75, 4.3, 0.1], 0.09, G[1])
    DUN(P, [[-0.65, 0], [0.65, 0], [0.65, -2.2], [0, -1.75], [-0.65, -2.2]], 0.05, 0, 4.28, 0.13, M)
    DUN(P, VM(0.78), 0.04, 0, 3.4, 0.17, KEM); DUN(P, SAO(0.36), 0.04, 0, 3.4, 0.09, KEM)
    for (const s of [-1, 1]) HAT(P, 0.1, s * 0.62, 2.0, 0.13, KEM, 1, 1.4, 1)
    DUN(P, [[0, 0.2], [0.8, 0], [0, -0.2]], 0.05, 0.08, 4.6, 0, c(4))
  },
})

// Đuốc tường: trụ đá áp tường có tấm khiên sắt và giá đỡ, cây đuốc gỗ nghiêng ra trước đang cháy, dải cờ nhỏ màu chủ đạo. Đứng riêng được hoặc đặt sát mặt tường (lưng trụ ở z = −0,5). Khác cây đuốc đứng trên đế của mảng hang.
them({
  ma: 'co-duoc-tuong', ten: 'Đuốc tường', nhom: 'do-le', rong: 1.2,
  ve: (P, o) => {
    const M = mauCh(o)
    BOX(P, 0.8, 2.7, 0.4, 0, 1.35, -0.3, DA1); BOX(P, 0.96, 0.3, 0.5, 0, 0.15, -0.3, DA2); BOX(P, 0.96, 0.2, 0.5, 0, 2.8, -0.3, DA2)
    DUN(P, [[-0.26, 0.3], [0.26, 0.3], [0.26, -0.1], [0, -0.36], [-0.26, -0.1]], 0.06, 0, 1.7, -0.07, TOI)
    THANH(P, [0, 1.65, -0.08], [0, 1.55, 0.3], 0.1, TOI); CYL(P, 0.17, 0.17, 0.12, 0, 1.56, 0.3, TOI, 6)
    ONGK(P, [0, 1.25, 0.26], [0, 2.05, 0.36], 0.08, 0.14, G[2], 5)
    GAI(P, [0, 2.05, 0.36], [0.03, 2.72, 0.38], 0.22, CAM, 5); GAI(P, [0, 2.07, 0.43], [0, 2.46, 0.45], 0.13, MAU.denVang, 4); HAT(P, 0.09, 0.16, 2.8, 0.36, VANG)
    DUN(P, [[-0.2, 0], [0.2, 0], [0, -0.42]], 0.04, 0, 1.2, -0.08, M)
  },
})

// Cầu đá cong: cầu lưng gù ngắn chạy dọc trục x, gầm cầu vòm cao, hai lan can cong theo lưng cầu, bốn trụ đầu cầu gắn đèn, trái tim màu chủ đạo ở đỉnh vòm. Khác cầu đá mặt phẳng dài của mảng hang.
them({
  ma: 'co-cau-da-cong', ten: 'Cầu đá cong', nhom: 'do-le', rong: 5.6, sau: 2.4, matCau: 1.25,
  // đi qua cầu dọc trục x; mặt cầu cao nhất 1,25 ở giữa
  ve: (P, o) => {
    const M = mauCh(o)
    DUN(P, [[-2.5, 0], [-1.8, 0.62], [-0.9, 1.08], [0, 1.25], [0.9, 1.08], [1.8, 0.62], [2.5, 0], [1.7, 0], [1.3, 0.5], [0.65, 0.8], [0, 0.9], [-0.65, 0.8], [-1.3, 0.5], [-1.7, 0]], 2.0, 0, 0, 0, DA1)
    for (const s of [-1, 1]) DUN(P, [[-2.5, 0], [-1.4, 0.85], [0, 1.25], [1.4, 0.85], [2.5, 0], [2.5, 0.45], [1.4, 1.3], [0, 1.7], [-1.4, 1.3], [-2.5, 0.45]], 0.18, 0, 0, s * 0.95, DA2)
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { BOX(P, 0.36, 0.9, 0.36, sx * 2.6, 0.45, sz * 0.95, DA2); HAT(P, 0.2, sx * 2.6, 1.08, sz * 0.95, MAU.denVang, 1, 1.2, 1) }
    DUN(P, TIM(0.42), 0.05, 0, 1.36, 1.06, M)
  },
})

// Bàn tiệc dài: bàn gỗ dài trên hai chân mễ, khăn trải màu chủ đạo rủ hai bên, trên bàn có gà quay, bánh kem hai tầng, đĩa trái cây, bốn chiếc cốc vàng và một cây nến.
them({
  ma: 'co-ban-tiec', ten: 'Bàn tiệc dài', nhom: 'do-le', rong: 4.4,
  ve: (P, o) => {
    const M = mauCh(o)
    BOX(P, 4.2, 0.12, 1.3, 0, 0.9, 0, G[3]); for (const s of [-1, 1]) BOX(P, 0.2, 0.84, 1.0, s * 1.7, 0.42, 0, G[1])
    BOX(P, 3.4, 0.05, 1.36, 0, 0.985, 0, M); MATCN(P, 3.4, 0.4, 0, 0.8, 0.69, M); MATCN(P, 3.4, 0.4, 0, 0.8, -0.69, M, PI)
    DIA(P, 0.44, -1.25, 1.02, 0, KEM, 8); BALL(P, 0.3, -1.25, 1.22, 0, G[3], 1.3, 0.8, 1)
    CYL(P, 0.38, 0.38, 0.28, 0, 1.15, 0, KEM, 6); CYL(P, 0.25, 0.25, 0.22, 0, 1.4, 0, HONG, 6); HAT(P, 0.1, 0, 1.6, 0, DO)
    DIA(P, 0.4, 1.25, 1.02, 0, KEM, 8); HAT(P, 0.17, 1.12, 1.16, 0.08, DO); HAT(P, 0.17, 1.4, 1.16, 0.05, CAM); HAT(P, 0.16, 1.25, 1.18, -0.16, LA[2])
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) HAT(P, 0.1, sx * 0.62, 1.14, sz * 0.4, VANG, 1, 1.4, 1)
    THANH(P, [-0.62, 1.0, 0], [-0.62, 1.48, 0], 0.09, KEM); HAT(P, 0.08, -0.62, 1.58, 0, CAM, 1, 1.5, 1)
  },
})

// Bia tập bắn cung: bia rơm tròn có các vòng màu trên giá ba chân gỗ, hai mũi tên cắm trên bia, cây cung gỗ dựng bên cạnh.
them({
  ma: 'co-bia-ban-cung', ten: 'Bia tập bắn cung', nhom: 'do-le', rong: 2.8,
  ve: (P, o) => {
    const M = mauCh(o)
    DIAD(P, 0.9, 0.24, 0, 1.5, 0, RAM, 8)
    MATTRON(P, 0.8, 0, 1.5, 0.13, KEM, 8); MATTRON(P, 0.6, 0, 1.5, 0.14, M, 8); MATTRON(P, 0.4, 0, 1.5, 0.15, KEM, 8); MATTRON(P, 0.2, 0, 1.5, 0.16, DO, 8)
    for (const s of [-1, 1]) THANH(P, [s * 0.75, 0.06, 0.1], [s * 0.25, 2.3, -0.12], 0.1, G[2])
    THANH(P, [0, 0.06, -1.0], [0, 2.3, -0.16], 0.1, G[2])
    THANH(P, [0.12, 1.62, 0.1], [0.3, 1.78, 0.85], 0.08, G[4]); HAT(P, 0.1, 0.31, 1.79, 0.88, M)
    THANH(P, [-0.3, 1.2, 0.1], [-0.42, 1.3, 0.8], 0.08, G[4]); HAT(P, 0.1, -0.43, 1.31, 0.83, M)
    CUNG(P, 0.7, 0.08, 1.35, 0.78, 0.15, G[2], 5, 0, PI / 2); THANH(P, [1.35, 0.08, 0.15], [1.35, 1.48, 0.15], 0.08, KEM)
  },
})

// Thanh kiếm gỗ cắm trên đá: tảng đá phủ rêu, thanh kiếm gỗ to cắm hơi nghiêng (lưỡi gỗ sáng có sống giữa, chắn tay gỗ sẫm, chuôi quấn vải màu chủ đạo), dải ruy băng, ngôi sao lấp lánh và hoa dưới chân đá.
them({
  ma: 'co-kiem-go', ten: 'Thanh kiếm gỗ cắm trên đá', nhom: 'do-le', rong: 2.4,
  ve: (P, o) => {
    const M = mauCh(o), t = 0.12, GS = '#ecd0a2', u = (d) => [-Math.sin(t) * d, 0.75 + Math.cos(t) * d]
    BALL(P, 0.8, 0, 0.42, 0, DA2, 1.25, 0.6, 1); BALL(P, 0.42, 0.68, 0.28, 0.3, DA3, 1.1, 0.7, 1); HAT(P, 0.24, -0.4, 0.74, 0.32, LA[1], 1.3, 0.3, 1)
    HOPX(P, 0.34, 1.4, 0.1, u(0.7)[0], u(0.7)[1], 0, GS, 0, t); HOPX(P, 0.09, 1.2, 0.03, u(0.75)[0], u(0.75)[1], 0.06, G[4], 0, t)
    HOPX(P, 1.0, 0.18, 0.2, u(1.48)[0], u(1.48)[1], 0, G[2], 0, t); HOPX(P, 0.17, 0.5, 0.15, u(1.82)[0], u(1.82)[1], 0, M, 0, t); HAT(P, 0.16, u(2.18)[0], u(2.18)[1], 0, G[3])
    DUN(P, [[0, 0], [0.6, -0.15], [0.5, -0.45]], 0.04, u(1.48)[0] + 0.42, u(1.48)[1] - 0.08, 0.12, M); DUN(P, [[0, 0], [0.35, -0.5], [0.12, -0.6]], 0.04, u(1.48)[0] + 0.42, u(1.48)[1] - 0.08, 0.14, M)
    DUN(P, SAO(0.22), 0.04, 0.6, 2.8, 0.1, VANG)
    HAT(P, 0.14, -0.9, 0.2, 0.55, HONG); HAT(P, 0.12, 0.3, 0.18, 0.9, T[7]); GAI(P, [-0.6, 0.04, 0.8], [-0.65, 0.42, 0.85], 0.1, LA[0], 4); GAI(P, [0.85, 0.04, 0.75], [0.9, 0.38, 0.8], 0.1, LA[1], 4)
  },
})

// Đèn lồng đom đóm: cọc gỗ đầu uốn móc treo một lọ thuỷ tinh to sáng xanh có nắp gỗ và nơ màu chủ đạo, đom đóm bay quanh, hòn đá và cỏ ở chân cọc.
them({
  ma: 'co-den-dom-dom', ten: 'Đèn lồng đom đóm', nhom: 'do-le', rong: 2.0,
  ve: (P, o) => {
    const M = mauCh(o), DV = MAU.denVang
    COT(P, 0.09, 2.7, -0.6, 0, 0, G[1], 5); CUNG(P, 0.45, 0.09, -0.15, 2.7, 0, G[1], 5); THANH(P, [0.3, 2.7, 0], [0.3, 2.42, 0], 0.08, KL)
    BOX(P, 0.46, 0.12, 0.46, 0.3, 2.38, 0, G[2]); CYL(P, 0.36, 0.36, 0.1, 0.3, 2.27, 0, M, 6); CYL(P, 0.34, 0.34, 0.6, 0.3, 1.92, 0, '#eaffc2', 6)
    HAT(P, 0.09, 0.2, 2.0, 0.3, VANG); HAT(P, 0.09, 0.42, 1.8, 0.28, VANG)
    for (const [x, y, z] of [[0.82, 2.1, 0.25], [-0.2, 1.8, 0.35], [0.78, 1.45, -0.1], [-0.3, 2.4, -0.25], [0.25, 1.25, 0.35]]) HAT(P, 0.11, x, y, z, DV)
    BALL(P, 0.3, -0.62, 0.24, 0.12, DA2, 1.2, 0.7, 1); for (const [x, z, h] of [[-0.3, 0.3, 0.45], [-0.85, -0.15, 0.38], [-0.45, -0.3, 0.3]]) GAI(P, [x, 0.04, z], [x + 0.05, h, z], 0.1, LA[1], 4)
  },
})

// Vòng nấm tiên: tám cây nấm chân cao to nhỏ xen kẽ mọc thành vòng tròn quanh một khoảng cỏ sáng, đốm sáng lơ lửng ở giữa.
them({
  ma: 'co-vong-nam-tien', ten: 'Vòng nấm tiên', nhom: 'do-le', rong: 3.4,
  ve: (P, o) => {
    const M = mauCh(o), c = cT(M)
    DIA(P, 0.9, 0, 0.06, 0, '#d9f7b0', 8)
    for (let i = 0; i < 8; i++) {
      const a = i * PI / 4 + 0.2, s = [1.2, 0.75, 0.95][i % 3], x = Math.sin(a) * 1.25, z = Math.cos(a) * 1.25, col = [M, DO, c(3)][i % 3]
      COT(P, 0.15 * s, 0.75 * s, x, 0, z, KEM, 4, 0.11 * s); VOM(P, 0.34 * s, x, 0.68 * s, z, col, 5, 1.0)
      if (i % 3 === 0) HAT(P, 0.1 * s, x + 0.08, 0.98 * s, z + 0.13, KEM, 1, 0.5, 1)
    }
    HAT(P, 0.1, 0, 0.9, 0, MAU.denVang); HAT(P, 0.08, 0.35, 0.55, 0.2, MAU.denVang); HAT(P, 0.08, -0.3, 0.65, -0.2, MAU.denVang)
  },
})

// Bảng chỉ đường gỗ: cọc gỗ có ba tấm biển hình mũi tên chỉ hai phía, mỗi tấm một hình vẽ (ngôi sao, trái tim, cây nấm) và một vạch sơn màu, chú chim màu chủ đạo đậu trên đỉnh; không có chữ.
const MUITEN = (w, h, mui, s = 1) => [[-w / 2, -h / 2], [w / 2 - mui, -h / 2], [w / 2, 0], [w / 2 - mui, h / 2], [-w / 2, h / 2]].map((p) => [p[0] * s, p[1]])   // bộ điểm tấm biển mũi tên cho DUN; s = −1 thì chỉ sang trái
them({
  ma: 'co-bang-chi-duong', ten: 'Bảng chỉ đường gỗ', nhom: 'do-le', rong: 2.0,
  ve: (P, o) => {
    const M = mauCh(o), c = cT(M)
    BOX(P, 0.16, 2.6, 0.16, 0, 1.3, 0, G[1])
    DUN(P, MUITEN(1.6, 0.42, 0.3), 0.08, 0.1, 2.15, 0.12, G[4]); MATCN(P, 0.14, 0.42, -0.55, 2.15, 0.17, M); DUN(P, SAO(0.15), 0.03, 0.2, 2.15, 0.17, VANG)
    DUN(P, MUITEN(1.5, 0.42, 0.3, -1), 0.08, -0.1, 1.62, 0.12, G[3]); MATCN(P, 0.14, 0.42, 0.5, 1.62, 0.17, c(3)); DUN(P, TIM(0.28), 0.03, -0.25, 1.62, 0.17, DO)
    DUN(P, MUITEN(1.3, 0.4, 0.28), 0.08, 0.05, 1.1, 0.12, G[4]); MATCN(P, 0.14, 0.4, -0.45, 1.1, 0.17, c(6)); BANNGUYET(P, 0.14, 0.15, 1.1, 0.17, DO, 5); MATCN(P, 0.08, 0.12, 0.15, 1.04, 0.17, KEM)
    BALL(P, 0.17, 0, 2.74, 0, M, 1.2, 1, 1); HAT(P, 0.08, 0.22, 2.76, 0, CAM); DUN(P, [[0, 0], [-0.3, 0.12], [-0.3, -0.06]], 0.04, -0.15, 2.76, 0, toi(M, 0.2))
    BALL(P, 0.28, 0.3, 0.2, 0.15, DA2, 1.2, 0.7, 1); GAI(P, [-0.3, 0.04, 0.2], [-0.34, 0.42, 0.22], 0.1, LA[1], 4); GAI(P, [-0.45, 0.04, -0.1], [-0.5, 0.32, -0.1], 0.1, LA[0], 4); HAT(P, 0.12, -0.5, 0.16, 0.4, HONG)
  },
})

// ═════════════════════════ MỤC GHÉP THỬ ═════════════════════════

// Một góc vương quốc: cổng thành có cầu rút nối hai đoạn tường, lâu đài lớn phía sau, nhà nấm và giếng ước ngoài cổng. Chỉ để trình diễn cả bộ đứng cạnh nhau.
const GOC = [['co-lau-dai-lon', 2.5, -8.75, 0], ['co-tuong-thanh', -5.5, 4.75, 3], ['co-cong-thanh', 2.5, 4.75, 3], ['co-tuong-thanh', 10.5, 4.75, 3], ['co-nha-nam', -8.5, 11.75, 5], ['co-gieng-uoc', 10.5, 9.75, 7]]   // [mã, x, z, lệch màu]
const monCo = (ma) => DANH_MUC.find((m) => m.ma === ma)
them({
  ma: 'co-goc-vuong-quoc', ten: 'Một góc vương quốc', nhom: 'ghep', rong: 27, sau: 33.5, khongNganSach: true,
  chan: GOC.flatMap((g) => (monCo(g[0]).chan || [[-1.1, 1.1, -1.1, 1.1]]).map((h) => [h[0] + g[1], h[1] + g[1], h[2] + g[2], h[3] + g[2]])),
  diem: GOC.flatMap((g) => (monCo(g[0]).diem || []).map((d) => ({ x: d.x + g[1], z: d.z + g[2], nhan: d.nhan }))),
  ve: (P, o) => { const c = cT(mauCh(o)); for (const g of GOC) datMon(P, monCo(g[0]), g[1], g[2], { ...o, mau: c(g[3]) }) },
})
