// KHO HÌNH — MẢNG CÔNG TRÌNH THÀNH PHỐ (hành chính, an toàn, văn hoá, nhà ở, thương mại, tháp, cộng đồng). Luật: PHONG-CACH.md.
// Chưa có gì của file này được ../main.js nhập.
// Khuôn giống cua-hang.js. Mỗi công trình đặt ở gốc toạ độ, đáy ở y = 0, MẶT TIỀN hướng +z, nằm gọn trong ô `rong × sau` (tâm ô ở gốc):
//   rong, sau : bề ngang và bề sâu chiếm đất
//   chan      : các hộp cản người đi [[x0, x1, z0, z1], …] theo toạ độ của công trình
//   diem      : chỗ em đứng [{ x, z, nhan }], luôn nằm NGOÀI mọi hộp `chan`: 'vao' trước cửa (mục nào cũng có) · 'quay' trước quầy · 'ngoi' cạnh ghế
// Dấu nhận ra là HÌNH nổi to trên mái hoặc mặt trước, không chữ. Màu chủ đạo (mái vòm, cửa, mái đón, viền biển) lấy `o.mau`, không truyền thì lấy ngẫu nhiên trong MAU.tuoi.
// Nhà cao nhất khoảng 16.
// CẦN THÊM Ở LÕI: MAIX (mái hai dốc nóc dọc x) · LECH (mái lệch một dốc, khối đặc) · NUATRU (nửa trụ nằm: thân vòm, mái vòm)
//   · TRUP (trụ đứng có MẶT PHẲNG quay ra trước, y = đáy) · MATCN / MATTRON (mặt phẳng dựng đứng: kính, mặt đồng hồ) · LUOI (lưới ô kính trên một mặt tường)
//   · CUNG (cung vòng xuyến dựng đứng, góc mở tuỳ chọn) · CAU (quả cầu tròn mịn) · NUATRUD (nửa trụ đứng) · ONGK (ống kín nối hai điểm, hai bán kính) · TRUBD (trụ đứng đáy bầu dục) · TIA (bộ điểm hình tia cho DUN) · DIAD (đĩa dày dựng đứng) · DAT (đặt một cụm hình tại (x, y, z), xoay ry) · BACTHEM (bậc thềm n bậc).
import * as THREE from 'three'
import { BOX, CYL, BALL, GABLE, HIP, BANH, THEM, HOPX, THANH, GAI, COT, TRUN, NON, VOM, HAT, DIA, TAM, VANH, VONG, DUN, SAO, TIM, toi, nhat, datMon, MAU } from './loi.js'

export const NGAN_SACH = 2000
const PI = Math.PI
const G = MAU.go, D = MAU.da, X = MAU.xam, LA = MAU.la, KEM = MAU.kem, DEN = MAU.den, KL = MAU.kimLoai, VANG = MAU.vang, KINH = MAU.kinh, T = MAU.tuoi, GACH = MAU.gach
const TOI = '#5b5270', DO = '#ef5d6b', LAM = '#8ec5e8', NGOI = '#b5523b', DAV = '#e2d6bb', MAIX_XAM = '#7a8794', KINH2 = '#9cc9e4', KINH3 = '#6aa3c8', MAIP = '#e6dfd0'
const mauCh = (o) => (o && o.mau) || (o && o.pick ? o.pick(T) : T[2])   // màu chủ đạo của công trình

// ── HÀM TẠM (chờ đưa vào lõi) ──
const MAIX = (P, len, h, span, x, y, z, col) => DUN(P, [[-span / 2, 0], [span / 2, 0], [0, h]], len, x, y, z, col, PI / 2)
const LECH = (P, w, d, hS, hT, x, y, z, col) => DUN(P, [[-d / 2, 0], [d / 2, 0], [d / 2, hS], [-d / 2, hT]], w, x, y, z, col, PI / 2)
const NUATRU = (P, r, L, x, y, z, col, truc = 'z', seg = 6, sy = 1) => { const g = new THREE.CylinderGeometry(r, r, L, seg, 1, false, -PI / 2, PI); g.rotateX(-PI / 2); if (sy !== 1) g.scale(1, sy, 1); if (truc === 'x') g.rotateY(PI / 2); g.translate(x, y, z); THEM(P, g, col) }
const TRUP = (P, rt, rb, h, x, y0, z, col, seg = 8) => { const g = new THREE.CylinderGeometry(rt, rb, h, seg, 1, false, PI / seg); g.translate(x, y0 + h / 2, z); THEM(P, g, col) }
const MATCN = (P, w, h, x, y, z, col, ry = 0) => { const g = new THREE.PlaneGeometry(w, h); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col) }
const MATTRON = (P, r, x, y, z, col, seg = 8, ry = 0) => { const g = new THREE.CircleGeometry(r, seg); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col) }
const CUNG = (P, R, t, x, y, z, col, seg = 6, ry = 0, rz = 0, goc = PI) => { const g = new THREE.TorusGeometry(R, t, 3, seg, goc); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col) }
// nửa trụ đứng, mặt cong quay ra trước (+z), mặt cắt phẳng ở z (để hở, áp vào tường); đáy ở y0 — 4 × seg tam giác
const NUATRUD = (P, r, h, x, y0, z, col, seg = 6) => { const g = new THREE.CylinderGeometry(r, r, h, seg, 1, false, -PI / 2, PI); g.translate(x, y0 + h / 2, z); THEM(P, g, col) }
const DIAD = (P, r, t, x, y, z, col, seg = 8) => TRUN(P, r, t, x, y, z, col, seg, 'z')
// quả cầu tròn mịn (mặt cong nhẵn, khác BALL 20 mặt phẳng) — 2 × seg × (vong − 1) tam giác
const CAU = (P, r, x, y, z, col, seg = 10, vong = 6) => { const g = new THREE.SphereGeometry(r, seg, vong); g.translate(x, y, z); THEM(P, g, col) }
// trụ đứng đáy bầu dục, bán kính rx × rz, đáy ở y0 — 4 × seg tam giác
const TRUBD = (P, rx, rz, h, x, y0, z, col, seg = 16) => { const g = new THREE.CylinderGeometry(1, 1, h, seg); g.scale(rx, 1, rz); g.translate(x, y0 + h / 2, z); THEM(P, g, col) }
// hình tia: 2n đỉnh xen kẽ bán kính r1, r2 (mặt trời, bánh răng) — bộ điểm cho DUN
const TIA = (r1, r2, n) => Array.from({ length: 2 * n }, (_, i) => { const a = i * PI / n, r = i % 2 ? r1 : r2; return [Math.cos(a) * r, Math.sin(a) * r] })
// ống KÍN hai đầu nối điểm a → b, bán kính r1 ở a, r2 ở b (ống kính, chảo, loa) — 4 × seg tam giác
const ONGK = (P, a, b, r1, r2, col, seg = 6) => {
  const va = new THREE.Vector3(a[0], a[1], a[2]), vb = new THREE.Vector3(b[0], b[1], b[2]), g = new THREE.CylinderGeometry(r2, r1, va.distanceTo(vb), seg)
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize()))
  g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); THEM(P, g, col)
}
const DAT = (P, f, x, z, ry = 0, y = 0) => { const Q = []; f(Q); for (const g of Q) { if (ry) g.rotateY(ry); g.translate(x, y, z); P.push(g) } }
// lưới ô kính trên một mặt tường: tâm lưới (x, y, z), cot × hang ô, mỗi ô w × h, bước bx, by; ry = 0 mặt trước, ±π/2 mặt bên (hàng chạy theo z) — 2 tam giác một ô
function LUOI(P, x, y, z, cot, hang, w, h, bx, by, col = KINH, ry = 0) {
  for (let i = 0; i < cot; i++) for (let j = 0; j < hang; j++) {
    const u = (i - (cot - 1) / 2) * bx, v = (j - (hang - 1) / 2) * by
    MATCN(P, w, h, x + (ry ? 0 : u), y + v, z + (ry ? u : 0), col, ry)
  }
}
// bậc thềm n bậc đi từ mặt tường z0 ra trước, bậc sát tường cao nhất — 12 × n tam giác
function BACTHEM(P, x, z0, w, n, cao = 0.15, sau = 0.32, col = D[3]) { for (let i = 0; i < n; i++) BOX(P, w, (n - i) * cao, sau, x, (n - i) * cao / 2, z0 + sau / 2 + i * sau, col) }

// ── MẢNH DÙNG CHUNG ──
function cua(P, x, z, M, w = 1.2, h = 2.05) {   // cửa một cánh — 38
  BOX(P, w + 0.24, h + 0.12, 0.12, x, (h + 0.12) / 2, z + 0.03, KEM); BOX(P, w, h, 0.08, x, h / 2, z + 0.08, M)
  MATCN(P, w * 0.6, h * 0.4, x, h * 0.68, z + 0.125, KINH); BOX(P, 0.08, 0.22, 0.08, x + w * 0.34, h * 0.45, z + 0.13, VANG)
}
function cuaDoi(P, x, z, M, w = 2.2, h = 2.2) {   // cửa kính hai cánh — 40
  BOX(P, w + 0.24, h + 0.14, 0.12, x, (h + 0.14) / 2, z + 0.03, M)
  for (const s of [-1, 1]) { MATCN(P, w / 2 - 0.08, h - 0.1, x + s * w / 4, h / 2, z + 0.095, KINH); BOX(P, 0.07, 0.5, 0.07, x + s * 0.14, h * 0.5, z + 0.12, KL) }
}
function cuaSo(P, x, y, z, w = 0.9, h = 1.1, vien = KEM) { BOX(P, w + 0.16, h + 0.16, 0.08, x, y, z + 0.02, vien); MATCN(P, w, h, x, y, z + 0.065, KINH) }   // cửa sổ có khung — 14
function cay(P, x, z, s = 1, col = LA[1]) { CYL(P, 0.12 * s, 0.16 * s, 1.1 * s, x, 0.55 * s, z, G[1], 5); BALL(P, 0.75 * s, x, 1.6 * s, z, col); BALL(P, 0.5 * s, x + 0.25 * s, 2.25 * s, z - 0.1 * s, col) }   // cây — 60
function den(P, x, z, h = 2.6) { THANH(P, [x, 0, z], [x, h, z], 0.12, X[0]); BALL(P, 0.26, x, h + 0.2, z, MAU.denVang) }   // đèn cột — 32
function gheBang(P, x, z, w = 1.6, col = G[3], ry = 0) { DAT(P, (Q) => { BOX(Q, w, 0.1, 0.45, 0, 0.45, 0, col); for (const s of [-1, 1]) BOX(Q, 0.1, 0.42, 0.4, s * (w / 2 - 0.2), 0.21, 0, G[1]) }, x, z, ry) }   // ghế băng — 36
// trái tim có đường nhịp đập trên tấm biển: tâm (x, y), mặt trước ở z; s = bề ngang tim — 100 tam giác
function timNhip(P, x, y, z, s) {
  DUN(P, TIM(s), 0.22, x, y - 0.02 * s, z, DO)
  const N = [[-0.42, 0], [-0.17, 0], [-0.08, 0.22], [0.05, -0.22], [0.14, 0.1], [0.2, 0], [0.42, 0]]
  for (let i = 0; i < 6; i++) THANH(P, [x + N[i][0] * s, y + N[i][1] * s, z + 0.16], [x + N[i + 1][0] * s, y + N[i + 1][1] * s, z + 0.16], 0.05 * s, KEM)
}

export const DANH_MUC = []
const them = (m) => DANH_MUC.push(m)

// ═════════════════════════ HÀNH CHÍNH, AN TOÀN ═════════════════════════

// Toà thị chính: nhà hai tầng hai cánh mái dốc, gian giữa nhô ra có hàng cột đỡ trán tường tam giác, trên nóc là mái vòm màu chủ đạo đội lồng đèn và cột cờ.
them({
  ma: 'tp-toa-thi-chinh', ten: 'Toà thị chính', nhom: 'hanh-chinh', rong: 16, sau: 12,
  chan: [[-7.3, 7.3, -5.4, 0.5], [-3.2, 3.2, 0.5, 3.95], [-6.7, -3.3, 0.5, 1.4], [3.3, 6.7, 0.5, 1.4], [-5.3, -4.7, 2.2, 2.8], [4.7, 5.3, 2.2, 2.8]],
  diem: [{ x: 0, z: 4.8, nhan: 'vao' }],
  ve: (P, o) => {
    const M = mauCh(o), TG = '#f4ead2', zf = 0.5, W = 14, Ds = 5.6, H = 5.0, zc = zf - Ds / 2, zg = zc + 0.3
    TAM(P, 15.6, 5.4, 0, 0.07, 3.2, GACH[1])
    BOX(P, W + 0.4, 0.5, Ds + 0.4, 0, 0.25, zc, D[3]); BOX(P, W, H, Ds, 0, 0.5 + H / 2, zc, TG)             // nền + thân hai tầng
    BOX(P, W + 0.3, 0.35, Ds + 0.3, 0, 0.5 + H + 0.17, zc, DAV)
    for (const s of [-1, 1]) {
      MAIX(P, 4.6, 1.1, Ds + 0.3, s * 4.85, 0.5 + H + 0.35, zc, MAIX_XAM)                                  // mái hai cánh
      for (const x of [3.6, 4.9, 6.2]) for (const y of [2.1, 4.3]) cuaSo(P, s * x, y, zf, 0.75, y > 3 ? 1.2 : 1.4)
      BOX(P, 3.2, 0.6, 0.7, s * 5.0, 0.3, 1.0, LA[2]); den(P, s * 5.0, 2.5)
    }
    BOX(P, 5.4, H + 0.9, Ds + 1.2, 0, 0.5 + (H + 0.9) / 2, zc + 0.6, nhat(TG, 0.4)); BOX(P, 5.7, 0.3, Ds + 1.5, 0, 6.55, zc + 0.6, DAV)   // gian giữa
    BOX(P, 5.8, 0.5, 1.5, 0, 0.25, 2.25, D[3]); BACTHEM(P, 0, 3.0, 5.4, 3, 0.167, 0.3)                    // hiên cột + bậc
    for (const x of [-2.35, -0.95, 0.95, 2.35]) { CYL(P, 0.24, 0.28, 4.4, x, 2.7, 2.45, KEM, 6); BOX(P, 0.7, 0.18, 0.7, x, 5.0, 2.45, KEM) }
    BOX(P, 5.8, 0.4, 1.5, 0, 5.3, 2.25, DAV); GABLE(P, 6.0, 1.3, 1.6, 0, 5.5, 2.25, MAIX_XAM)              // trán tường
    DUN(P, [[-2.6, 0], [2.6, 0], [0, 1.1]], 0.06, 0, 5.56, 3.07, KEM); MATTRON(P, 0.36, 0, 5.95, 3.11, VANG, 8)
    DAT(P, (Q) => cuaDoi(Q, 0, 0, M, 2.0, 2.7), 0, zf + 1.2, 0, 0.5)
    BOX(P, 3.6, 0.5, 3.6, 0, 6.95, zg, DAV); TRUP(P, 1.55, 1.55, 1.5, 0, 7.2, zg, KEM, 10)                 // trống mái + mái vòm
    for (const a of [-0.628, 0, 0.628]) MATCN(P, 0.42, 0.85, Math.sin(a) * 1.495, 7.95, zg + Math.cos(a) * 1.495, KINH, a)
    CYL(P, 1.75, 1.75, 0.2, 0, 8.8, zg, DAV, 10); VOM(P, 1.65, 0, 8.9, zg, M, 10, 1.05)
    CYL(P, 0.3, 0.36, 0.7, 0, 10.9, zg, KEM, 6); HAT(P, 0.28, 0, 11.45, zg, VANG)
    THANH(P, [0, 11.5, zg], [0, 13.3, zg], 0.1, KL); BOX(P, 1.1, 0.65, 0.06, 0.6, 12.9, zg, DO)
  },
})

// Bệnh viện: khối cao năm tầng kẻ dải xanh, cánh thấp bên phải có cửa cấp cứu, trên mái là tấm biển trái tim có nhịp đập và sân đỗ trực thăng tròn; xe cứu thương đỗ trước sân. Không vẽ chữ thập.
function xeCuuThuong(P, x, z, M) {   // xe cứu thương nhìn ngang, đầu xe về +x — khoảng 150 tam giác
  BOX(P, 2.5, 1.4, 1.4, x - 0.45, 1.05, z, KEM); BOX(P, 1.0, 0.95, 1.4, x + 1.3, 0.82, z, KEM)
  BOX(P, 3.52, 0.22, 1.44, x + 0.05, 0.9, z, M); MATCN(P, 0.6, 0.42, x + 1.3, 1.05, z + 0.71, KINH)
  DUN(P, TIM(0.7), 0.06, x - 0.5, 1.4, z + 0.71, DO)
  BOX(P, 0.5, 0.18, 1.0, x + 0.4, 1.84, z, LAM); BOX(P, 0.12, 0.3, 1.44, x + 1.82, 0.5, z, KL)
  for (const s of [-1, 1]) TRUN(P, 0.34, 1.5, x + s * 1.05 + 0.05, 0.34, z, DEN, 8, 'z')
}
them({
  ma: 'tp-benh-vien', ten: 'Bệnh viện', nhom: 'an-toan', rong: 16, sau: 12,
  chan: [[-6.9, 7.3, -5.1, 0.0], [-5.1, -4.7, 1.6, 2.0], [-1.1, -0.7, 1.6, 2.0], [2.5, 6.6, 2.6, 4.4], [-7.4, -5.9, 1.2, 2.4]],
  diem: [{ x: -2.9, z: 2.9, nhan: 'vao' }, { x: -5.6, z: 3.0, nhan: 'ngoi' }],
  ve: (P, o) => {
    const M = mauCh(o), TG = '#fbf7ee', zf = 0, Ds = 5.0, zc = zf - Ds / 2, cx = -2.9, W = 7.8, H = 10.4, wx = 4.1, wW = 6.2, wH = 4.0
    TAM(P, 15.6, 5.8, 0, 0.07, 2.95, GACH[1])
    BOX(P, W, H, Ds, cx, H / 2, zc, TG); BOX(P, W + 0.2, 0.4, Ds + 0.2, cx, H + 0.2, zc, KEM)              // khối cao
    for (let i = 0; i < 5; i++) BOX(P, W + 0.1, 0.18, Ds + 0.1, cx, 3.4 + i * 1.6, zc, LAM)
    LUOI(P, cx, 6.6, zf + 0.02, 5, 4, 0.95, 0.9, 1.45, 1.6)
    for (const s of [-1, 1]) LUOI(P, cx + s * (W / 2 + 0.02), 6.6, zc, 3, 4, 0.95, 0.9, 1.45, 1.6, KINH, s * PI / 2)
    cuaDoi(P, cx, zf, M, 2.2, 2.4); BOX(P, 4.4, 0.25, 2.0, cx, 3.0, zf + 1.0, M); for (const s of [-1, 1]) BOX(P, 0.14, 2.9, 0.14, cx + s * 2.0, 1.45, zf + 1.8, KEM)
    for (const s of [-1, 1]) cuaSo(P, cx + s * 2.6, 1.7, zf, 1.3, 1.3)
    BOX(P, wW, wH, Ds, wx, wH / 2, zc, TG); BOX(P, wW + 0.1, 0.5, Ds + 0.1, wx, wH - 0.6, zc, LAM); BOX(P, wW + 0.2, 0.3, Ds + 0.2, wx, wH + 0.15, zc, KEM)   // cánh thấp
    MATCN(P, 2.6, 2.6, 5.4, 1.3, zf + 0.02, TOI); BOX(P, 3.4, 0.25, 1.4, 5.4, 2.9, zf + 0.7, DO); for (const s of [-1, 1]) BOX(P, 0.14, 2.8, 0.14, 5.4 + s * 1.55, 1.4, zf + 1.3, KEM)   // cửa cấp cứu
    cuaSo(P, 2.1, 1.8, zf, 0.9, 1.2); cuaSo(P, 3.3, 1.8, zf, 0.9, 1.2)
    BOX(P, 1.0, 0.6, 0.8, 3.0, wH + 0.6, zc - 0.8, KL); BOX(P, 1.0, 0.6, 0.8, 4.4, wH + 0.6, zc - 0.8, KL); CYL(P, 0.6, 0.6, 1.1, 6.0, wH + 0.85, zc - 0.6, KEM, 8)
    const sy = H + 2.6, sz = -0.9                                                                         // biển: trái tim có nhịp đập
    for (const s of [-1, 1]) BOX(P, 0.2, 1.0, 0.2, cx + s * 1.0, H + 0.7, sz, KL)
    BOX(P, 3.9, 3.5, 0.24, cx, sy, sz - 0.05, M); BOX(P, 3.6, 3.2, 0.3, cx, sy, sz, KEM)
    timNhip(P, cx, sy, sz + 0.24, 2.5)
    DIA(P, 1.7, cx, H + 0.42, zc - 0.6, KEM, 10); DIA(P, 1.45, cx, H + 0.44, zc - 0.6, '#6c7a89', 10)       // sân đỗ trực thăng
    DUN(P, TIM(1.3), 0.05, cx, H + 0.47, zc - 0.6, DO, 0, true)
    xeCuuThuong(P, 4.5, 3.5, M)
    cay(P, -6.6, 1.8, 1.1); gheBang(P, -5.6, 2.2, 1.5)
  },
})

// Trạm cứu hoả: nhà xe hai khoang cửa lớn, xe cứu hoả đỏ thò mũi ra có thang; tháp phơi vòi cao mái chóp đỏ bên phải; mũ lính cứu hoả to trên mái nhà xe; trụ nước và cọc tiêu trước sân.
them({
  ma: 'tp-tram-cuu-hoa', ten: 'Trạm cứu hoả', nhom: 'an-toan', rong: 12, sau: 12,
  chan: [[-5.6, 2.6, -5.6, 0.5], [-1.95, 0.65, 0.5, 2.7], [2.8, 5.4, -2.6, 0.2], [4.0, 4.8, 2.2, 3.0]],
  diem: [{ x: 1.75, z: 1.9, nhan: 'vao' }],
  ve: (P, o) => {
    const M = mauCh(o), TG = '#f6ead6', DO2 = '#d9453b', zf = 0.5, gx = -1.5, W = 8, Ds = 6, H = 6.0, zc = zf - Ds / 2
    TAM(P, 11.6, 5.3, 0, 0.07, 3.2, D[2])
    BOX(P, W, H, Ds, gx, H / 2, zc, TG); BOX(P, W + 0.06, 1.0, Ds + 0.06, gx, 0.5, zc, '#c8553d'); BOX(P, W + 0.2, 0.5, Ds + 0.2, gx, H + 0.25, zc, DO2); TAM(P, W - 0.3, Ds - 0.3, gx, H + 0.51, zc, '#e6dfd0')   // nhà xe
    for (const bx of [-3.75, -0.65]) BOX(P, 3.1, 3.5, 0.12, bx, 1.75, zf + 0.03, KEM)
    BOX(P, 2.8, 3.3, 0.1, -3.75, 1.65, zf + 0.08, M); LUOI(P, -3.75, 2.5, zf + 0.14, 3, 1, 0.7, 0.5, 0.9, 1)   // khoang trái đóng
    const bx = -0.65                                                                                       // khoang phải mở, xe thò mũi
    MATCN(P, 2.8, 3.3, bx, 1.65, zf + 0.1, TOI); BOX(P, 3.0, 0.4, 0.3, bx, 3.4, zf + 0.15, M)
    BOX(P, 2.3, 1.9, 1.7, bx, 1.35, zf + 0.95, DO2); BOX(P, 2.34, 0.2, 1.72, bx, 0.95, zf + 0.95, KEM)
    MATCN(P, 1.9, 0.75, bx, 1.75, zf + 1.81, KINH); BOX(P, 2.4, 0.3, 0.25, bx, 0.5, zf + 1.85, KL); BOX(P, 1.2, 0.2, 0.4, bx, 2.4, zf + 1.0, LAM)
    for (const s of [-1, 1]) { BANH(P, 0.45, 0.3, bx + s * 1.05, 0.45, zf + 1.1, DEN, 8); HAT(P, 0.14, bx + s * 0.85, 0.85, zf + 1.82, KEM); THANH(P, [bx + s * 0.35, 2.6, zf + 0.15], [bx + s * 0.35, 2.78, zf + 2.0], 0.1, KL) }
    for (let i = 0; i < 4; i++) BOX(P, 0.7, 0.08, 0.08, bx, 2.63 + i * 0.045, zf + 0.4 + i * 0.47, KL)
    cua(P, 1.75, zf, M)
    for (let i = 0; i < 5; i++) cuaSo(P, gx - 3.2 + i * 1.6, 4.9, zf, 0.9, 1.1)
    const hx = gx - 0.4, hy = H + 0.5, hz = zc + 1.0                                                      // biển: mũ lính cứu hoả to
    CYL(P, 2.0, 2.0, 0.16, hx, hy + 0.08, hz - 0.3, DO2, 10); VOM(P, 1.5, hx, hy + 0.16, hz, DO2, 10, 0.95)
    NUATRU(P, 1.62, 0.24, hx, hy + 0.16, hz, VANG, 'x', 8, 0.98)
    DUN(P, [[-0.4, 0.35], [0.4, 0.35], [0.4, -0.1], [0, -0.5], [-0.4, -0.1]], 0.12, hx, hy + 0.78, hz + 1.3, VANG)
    const tx = 4.1, tz = -1.2                                                                             // tháp phơi vòi
    BOX(P, 2.4, 9.6, 2.6, tx, 4.8, tz, TG); BOX(P, 2.5, 0.3, 2.7, tx, 7.4, tz, DO2); BOX(P, 2.8, 0.25, 3.0, tx, 9.72, tz, KEM)
    MATCN(P, 1.4, 1.3, tx, 8.5, tz + 1.31, TOI); for (const s of [-1, 1]) MATCN(P, 1.5, 1.3, tx + s * 1.21, 8.5, tz, TOI, s * PI / 2)
    for (const y of [2.2, 4.2, 6.2]) MATCN(P, 0.6, 0.9, tx, y, tz + 1.31, KINH)
    HIP(P, 3.0, 1.6, 3.2, tx, 9.85, tz, DO2); HAT(P, 0.3, tx, 11.6, tz, VANG)
    CYL(P, 0.2, 0.24, 0.8, 4.4, 0.4, 2.6, DO2, 6); VOM(P, 0.22, 4.4, 0.8, 2.6, DO2, 6); TRUN(P, 0.1, 0.7, 4.4, 0.55, 2.6, KL, 5)   // trụ nước
    for (const x of [2.9, 3.5]) { NON(P, 0.22, 0.55, x, 0.06, 3.4, '#ff8c42', 6); BOX(P, 0.5, 0.06, 0.5, x, 0.1, 3.4, '#ff8c42') }
  },
})

// Trạm bảo vệ phố: chốt gác nhỏ mái bằng có đèn hiệu, tấm khiên gắn sao to trên mái; chòi canh bốn chân có thang và đèn pha bên phải; thanh chắn sọc trước sân.
const KHIEN = (s) => [[-0.45, 0.5], [0.45, 0.5], [0.45, 0], [0, -0.5], [-0.45, 0]].map((p) => [p[0] * s, p[1] * s])
them({
  ma: 'tp-tram-bao-ve', ten: 'Trạm bảo vệ phố', nhom: 'an-toan', rong: 10, sau: 10,
  chan: [[-4.1, 0.9, -3.5, 0.6], [1.9, 4.3, -2.8, 0.6], [-4.6, -0.4, 2.2, 2.6]],
  diem: [{ x: -3.2, z: 1.5, nhan: 'vao' }],
  ve: (P, o) => {
    const M = mauCh(o), TG = '#f4f1e6', zf = 0.6, bx = -1.6, W = 4.8, Ds = 4.0, H = 3.0, zc = zf - Ds / 2
    TAM(P, 9.6, 4.3, 0, 0.07, 2.8, GACH[0])
    BOX(P, W, H, Ds, bx, H / 2, zc, TG); BOX(P, W + 0.06, 0.9, Ds + 0.06, bx, 0.45, zc, M)                 // chốt gác
    BOX(P, W + 0.8, 0.25, Ds + 0.8, bx, H + 0.12, zc, toi(M, 0.18))
    cua(P, -3.2, zf, M, 1.0, 2.0); BOX(P, 2.9, 1.4, 0.1, -0.9, 1.9, zf + 0.02, KEM); MATCN(P, 2.7, 1.2, -0.9, 1.9, zf + 0.08, KINH)
    for (const s of [-1, 1]) MATCN(P, 2.6, 1.2, bx + s * (W / 2 + 0.02), 1.9, zc, KINH, s * PI / 2)
    CYL(P, 0.24, 0.28, 0.25, bx - 1.6, H + 0.37, zc, KL, 6); VOM(P, 0.3, bx - 1.6, H + 0.5, zc, '#5aa9e6', 8)   // đèn hiệu
    const kx = bx + 0.5, ky = H + 2.05, kz = zf - 0.7                                                      // biển: khiên gắn sao
    for (const s of [-1, 1]) BOX(P, 0.16, 0.7, 0.16, kx + s * 0.6, H + 0.6, kz, KL)
    DUN(P, KHIEN(2.7), 0.22, kx, ky, kz, M); DUN(P, KHIEN(2.2), 0.3, kx, ky + 0.03, kz, KEM); DUN(P, SAO(0.72), 0.38, kx, ky + 0.25, kz, VANG)
    const tx = 3.1, tz = -1.6                                                                             // chòi canh
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { THANH(P, [tx + sx * 0.95, 0, tz + sz * 0.95], [tx + sx * 0.75, 4.0, tz + sz * 0.75], 0.16, G[1]); THANH(P, [tx + sx * 1.15, 4.2, tz + sz * 1.15], [tx + sx * 1.15, 6.2, tz + sz * 1.15], 0.12, G[1]) }
    THANH(P, [tx - 0.9, 0.6, tz + 0.92], [tx + 0.8, 3.4, tz + 0.8], 0.1, G[2]); THANH(P, [tx + 0.9, 0.6, tz + 0.92], [tx - 0.8, 3.4, tz + 0.8], 0.1, G[2])
    BOX(P, 2.6, 0.18, 2.6, tx, 4.1, tz, G[3])
    for (const s of [-1, 1]) { BOX(P, 2.5, 0.1, 0.1, tx, 5.0, tz + s * 1.15, G[2]); BOX(P, 0.1, 0.1, 2.5, tx + s * 1.15, 5.0, tz, G[2]) }
    HIP(P, 3.1, 1.0, 3.1, tx, 6.2, tz, M)
    TRUN(P, 0.26, 0.5, tx - 0.5, 5.3, tz + 1.3, KL, 6, 'z'); MATTRON(P, 0.2, tx - 0.5, 5.3, tz + 1.56, MAU.denVang, 6)   // đèn pha
    for (const s of [-1, 1]) THANH(P, [tx + 0.45 + s * 0.3, 0, tz + 2.1], [tx + 0.45 + s * 0.3, 4.2, tz + 1.4], 0.09, KL)   // thang
    for (let i = 1; i < 6; i++) BOX(P, 0.6, 0.08, 0.08, tx + 0.45, i * 0.68, tz + 2.1 - i * 0.113, KL)
    BOX(P, 0.4, 1.15, 0.4, -4.3, 0.57, 2.4, KEM)                                                           // thanh chắn sọc
    for (let i = 0; i < 5; i++) BOX(P, 0.7, 0.14, 0.14, -3.75 + i * 0.7, 1.0, 2.4, i % 2 ? KEM : DO)
    for (const x of [0.4, 1.0]) { NON(P, 0.22, 0.55, x, 0.06, 2.6, '#ff8c42', 6); BOX(P, 0.5, 0.06, 0.5, x, 0.1, 2.6, '#ff8c42') }
  },
})

// Nhà giữ xu: khối nhà đá chắc nịch, cửa két tròn to có vô lăng giữa mặt tiền, con heo đất to trên mái đang được bỏ một đồng xu; chồng xu và đồng xu sao trước sân.
function heoDat(P, x, y0, z, s = 1) {   // heo đất nhìn ngang, mõm về +x, đồng xu đang rơi vào khe — khoảng 260 tam giác
  const H1 = '#ffb3c6', H2 = '#f58fa8', b = (v) => v * s
  BALL(P, b(1.5), x, y0 + b(1.75), z, H1, 1.3, 1, 1)
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) CYL(P, b(0.3), b(0.26), b(0.7), x + sx * b(0.95), y0 + b(0.35), z + sz * b(0.6), H2, 6)
  TRUN(P, b(0.5), b(0.5), x + b(1.95), y0 + b(1.75), z, H2, 8)
  for (const sz of [-1, 1]) { HAT(P, b(0.1), x + b(2.22), y0 + b(1.8), z + sz * b(0.2), TOI); GAI(P, [x + b(1.0), y0 + b(2.9), z + sz * b(0.6)], [x + b(1.4), y0 + b(3.6), z + sz * b(0.78)], b(0.32), H2, 4); HAT(P, b(0.13), x + b(1.45), y0 + b(2.3), z + sz * b(0.8), DEN) }
  VONG(P, b(0.28), b(0.08), x - b(2.0), y0 + b(2.0), z, H2, 6)
  BOX(P, b(0.9), b(0.08), b(0.2), x, y0 + b(3.24), z, DEN); DIAD(P, b(0.62), b(0.14), x, y0 + b(3.72), z, VANG, 10)
}
them({
  ma: 'tp-nha-giu-xu', ten: 'Nhà giữ xu', nhom: 'hanh-chinh', rong: 12, sau: 12,
  chan: [[-4.9, 4.9, -5.5, 0.8], [-2.1, 2.1, 0.8, 1.5], [-4.6, -2.8, 1.4, 2.8], [2.9, 4.5, 1.6, 2.6]],
  diem: [{ x: 0, z: 2.5, nhan: 'vao' }],
  ve: (P, o) => {
    const M = mauCh(o), TG = '#efe3c8', zf = 0.8, W = 9.2, Ds = 6.0, H = 5.2, zc = zf - Ds / 2, cy = 2.95
    TAM(P, 11.6, 5.0, 0, 0.07, 3.3, GACH[1])
    BOX(P, W + 0.4, 0.4, Ds + 0.4, 0, 0.2, zc, D[3]); BOX(P, W, H, Ds, 0, 0.4 + H / 2, zc, TG); BOX(P, W + 0.5, 0.5, Ds + 0.5, 0, H + 0.65, zc, DAV)   // khối nhà đá
    for (const x of [-4.1, -2.7, 2.7, 4.1]) BOX(P, 0.7, H, 0.3, x, 0.4 + H / 2, zf + 0.15, KEM)
    for (const s of [-1, 1]) cuaSo(P, s * 3.4, 3.2, zf, 0.5, 1.7)
    DIAD(P, 1.95, 0.2, 0, cy, zf + 0.1, M, 10); DIAD(P, 1.65, 0.36, 0, cy, zf + 0.2, KL, 10)               // cửa két tròn
    DIAD(P, 0.42, 0.2, 0, cy, zf + 0.45, toi(KL, 0.3), 6); VONG(P, 0.9, 0.09, 0, cy, zf + 0.5, VANG, 8)
    for (let i = 0; i < 3; i++) { const a = i * PI / 3; THANH(P, [Math.cos(a) * 0.9, cy + Math.sin(a) * 0.9, zf + 0.5], [-Math.cos(a) * 0.9, cy - Math.sin(a) * 0.9, zf + 0.5], 0.1, VANG) }
    for (let i = 0; i < 8; i++) { const a = i * PI / 4 + 0.39; HAT(P, 0.12, Math.cos(a) * 1.38, cy + Math.sin(a) * 1.38, zf + 0.4, toi(KL, 0.3)) }
    for (const y of [-0.9, 0.9]) BOX(P, 0.5, 0.36, 0.3, -1.85, cy + y, zf + 0.2, toi(KL, 0.3))
    BACTHEM(P, 0, zf, 4.0, 2, 0.2, 0.35)
    heoDat(P, 0, H + 0.9, zc + 0.6, 1)                                                                     // biển: heo đất
    BOX(P, 1.7, 0.3, 1.3, -3.7, 0.15, 2.1, D[3]); CYL(P, 0.55, 0.55, 0.9, -4.0, 0.75, 2.0, VANG, 8); CYL(P, 0.55, 0.55, 0.5, -3.3, 0.55, 2.3, toi(VANG, 0.12), 8)   // chồng xu
    BOX(P, 1.4, 0.35, 0.8, 3.7, 0.17, 2.1, D[3]); DIAD(P, 0.9, 0.18, 3.7, 1.25, 2.1, VANG, 10); DUN(P, SAO(0.5), 0.24, 3.7, 1.25, 2.1, toi(VANG, 0.22))   // đồng xu sao
  },
})

// ═════════════════════════ VĂN HOÁ, NHÀ Ở ═════════════════════════

// Bảo tàng: ba bậc khối đá giật cấp, trên cùng là chóp kính; băng rôn màu có hình treo mặt tiền, tượng khủng long cổ dài trên bệ trước sân, bình gốm cổ bên trái.
function khungLong(P, x, y0, z, s = 1, col = '#7fbf9a') {   // khủng long cổ dài nhìn ngang, đầu về +x — khoảng 150 tam giác
  const b = (v) => v * s
  BALL(P, b(0.85), x, y0 + b(1.55), z, col, 1.5, 0.9, 0.9)
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) CYL(P, b(0.2), b(0.22), b(1.0), x + sx * b(0.7), y0 + b(0.5), z + sz * b(0.38), toi(col, 0.12), 5)
  THANH(P, [x + b(0.9), y0 + b(1.8), z], [x + b(1.75), y0 + b(3.5), z], b(0.38), col); BALL(P, b(0.34), x + b(1.95), y0 + b(3.65), z, col, 1.4, 0.8, 0.8)
  GAI(P, [x - b(1.0), y0 + b(1.55), z], [x - b(2.5), y0 + b(0.8), z], b(0.42), col, 5)
  HAT(P, b(0.07), x + b(2.1), y0 + b(3.75), z + b(0.24), DEN)
}
them({
  ma: 'tp-bao-tang', ten: 'Bảo tàng', nhom: 'van-hoa', rong: 14, sau: 12,
  chan: [[-6.2, 6.2, -5.6, 0.6], [-3.7, 3.7, 0.6, 1.6], [1.0, 6.5, 2.4, 4.2], [-5.2, -3.8, 2.4, 3.8]],
  diem: [{ x: 0, z: 2.6, nhan: 'vao' }],
  ve: (P, o) => {
    const M = mauCh(o), TG = '#e9e1d2', zf = 0.6
    TAM(P, 13.6, 5.2, 0, 0.07, 3.2, GACH[1])
    BOX(P, 12, 3.2, 6.0, 0, 1.6, zf - 3.0, TG); BOX(P, 12.3, 0.3, 6.3, 0, 3.35, zf - 3.0, DAV)              // bậc 1
    BOX(P, 9, 2.2, 4.6, 0, 4.6, zf - 3.3, nhat(TG, 0.35)); BOX(P, 9.3, 0.3, 4.9, 0, 5.85, zf - 3.3, DAV)    // bậc 2
    BOX(P, 5.4, 1.6, 3.2, 0, 6.8, zf - 3.5, TG); BOX(P, 5.7, 0.25, 3.5, 0, 7.72, zf - 3.5, DAV)             // bậc 3
    HIP(P, 3.4, 2.0, 2.6, 0, 7.85, zf - 3.5, '#a9dcee'); BOX(P, 3.6, 0.16, 2.8, 0, 7.9, zf - 3.5, M)        // chóp kính
    MATCN(P, 7.4, 0.9, 0, 4.7, zf - 0.98, KINH); MATCN(P, 4.0, 0.7, 0, 6.85, zf - 1.88, KINH)
    BOX(P, 3.4, 2.9, 0.3, 0, 1.45, zf + 0.1, M); MATCN(P, 2.8, 2.5, 0, 1.3, zf + 0.26, TOI); BOX(P, 0.1, 2.5, 0.06, 0, 1.3, zf + 0.27, M)   // cổng vào
    const HINH = [[-4.65, M, 0], [-2.85, T[1], 1], [2.85, T[5], 2], [4.65, M, 0]]                          // băng rôn có hình
    for (const [x, c, k] of HINH) {
      BOX(P, 1.0, 2.3, 0.08, x, 1.75, zf + 0.05, c)
      if (k === 0) MATTRON(P, 0.3, x, 2.1, zf + 0.1, KEM, 8); else if (k === 1) HAT(P, 0.34, x, 2.1, zf + 0.08, KEM, 1, 1.2, 0.15); else DUN(P, [[-0.32, -0.26], [0.32, -0.26], [0, 0.34]], 0.04, x, 2.1, zf + 0.1, KEM)
    }
    for (const x of [-5.6, -3.75, -1.95, 1.95, 3.75, 5.6]) BOX(P, 0.4, 3.2, 0.2, x, 1.6, zf + 0.1, nhat(TG, 0.4))
    for (const s of [-1, 1]) { THANH(P, [s * 4.2, 6.0, zf - 1.3], [s * 4.2, 8.2, zf - 1.3], 0.1, KL); BOX(P, 0.9, 0.55, 0.05, s * 4.2 + 0.45, 7.85, zf - 1.3, M) }
    BACTHEM(P, 0, zf, 7.0, 3, 0.15, 0.33)
    BOX(P, 5.2, 0.35, 1.5, 3.8, 0.175, 3.3, D[3]); khungLong(P, 3.9, 0.35, 3.3, 1.0)                        // tượng khủng long
    BOX(P, 1.0, 0.8, 1.0, -4.5, 0.4, 3.1, D[3])                                                            // bình gốm cổ
    CYL(P, 0.42, 0.22, 0.6, -4.5, 1.1, 3.1, NGOI, 6); CYL(P, 0.2, 0.42, 0.45, -4.5, 1.62, 3.1, NGOI, 6); CYL(P, 0.28, 0.2, 0.2, -4.5, 1.95, 3.1, toi(NGOI, 0.15), 6)
  },
})

// Nhà hát: tiền sảnh nửa tròn nhô ra đội mái vòm thấp màu chủ đạo, khán phòng phía sau, tháp sân khấu cao gắn hai mặt nạ cười và mếu; mái đón viền bóng đèn, thảm đỏ.
them({
  ma: 'tp-nha-hat', ten: 'Nhà hát', nhom: 'van-hoa', rong: 12, sau: 12,
  chan: [[-5.0, 5.0, -5.5, -0.7], [-3.7, 3.7, -0.7, 2.9], [-1.8, 1.8, 2.9, 3.7], [-4.4, -3.8, 3.0, 3.6], [3.8, 4.4, 3.0, 3.6], [-5.4, -3.9, -0.3, 1.2], [3.9, 5.4, -0.3, 1.2]],
  diem: [{ x: 0, z: 4.5, nhan: 'vao' }],
  ve: (P, o) => {
    const M = mauCh(o), TG = '#f1e4d0', zs = -0.7, R = 3.6, ap = R * Math.cos(PI / 10), zd = zs + ap
    TAM(P, 11.6, 5.0, 0, 0.07, 3.3, GACH[1]); TAM(P, 2.2, 2.3, 0, 0.09, 4.6, '#d9534f')                    // sân + thảm đỏ
    BOX(P, 9.6, 6.0, 4.6, 0, 3.0, zs - 2.3, TG); BOX(P, 9.9, 0.35, 4.9, 0, 6.17, zs - 2.3, DAV)             // khán phòng
    BOX(P, 6.2, 3.0, 2.6, 0, 7.85, zs - 3.3, '#dccbb2'); BOX(P, 6.4, 0.4, 2.8, 0, 9.55, zs - 3.3, M)        // tháp sân khấu
    NUATRUD(P, R, 4.4, 0, 0, zs, nhat(TG, 0.45), 5); NUATRUD(P, R + 0.06, 0.6, 0, 0, zs, DAV, 5); NUATRUD(P, R + 0.16, 0.3, 0, 4.4, zs, DAV, 5)   // tiền sảnh nửa tròn
    VOM(P, R - 0.1, 0, 4.7, zs, M, 10, 0.38)
    cuaDoi(P, 0, zd, M, 2.0, 2.5)
    for (const s of [-1, 1]) {
      const a = s * PI / 5, b = s * PI * 2 / 5, r2 = ap + 0.03
      MATCN(P, 1.1, 2.3, Math.sin(a) * r2, 2.05, zs + Math.cos(a) * r2, KINH, a); MATTRON(P, 0.55, Math.sin(a) * r2, 3.2, zs + Math.cos(a) * r2, KINH, 8, a)
      MATCN(P, 1.1, 1.7, Math.sin(b) * r2, 2.0, zs + Math.cos(b) * r2, nhat(M, 0.35), b); MATTRON(P, 0.3, Math.sin(b) * (r2 + 0.02), 2.2, zs + Math.cos(b) * (r2 + 0.02), KEM, 6, b)
      den(P, s * 4.1, 3.3); cay(P, s * 4.65, 0.45, 0.9)
    }
    NUATRUD(P, 1.7, 0.3, 0, 2.75, zd - 0.2, M, 5)                                                          // mái đón
    for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.62; HAT(P, 0.13, Math.sin(a) * 1.62, 2.72, zd - 0.2 + Math.cos(a) * 1.62, MAU.denVang) }
    BACTHEM(P, 0, zd, 3.4, 3, 0.12, 0.28)
    for (const [s, vui] of [[-1, true], [1, false]]) {                                                     // biển: hai mặt nạ cười và mếu
      const cx = s * 1.45, cy = 8.0, cz = zs - 2.0
      DIAD(P, 1.15, 0.3, cx, cy, cz + 0.1, vui ? VANG : KEM, 10)
      for (const e of [-1, 1]) MATTRON(P, 0.22, cx + e * 0.42, cy + 0.3, cz + 0.27, TOI, 6)
      if (vui) CUNG(P, 0.5, 0.09, cx, cy - 0.12, cz + 0.3, TOI, 5, 0, PI); else CUNG(P, 0.5, 0.09, cx, cy - 0.72, cz + 0.3, TOI, 5)
    }
  },
})

// Khách sạn: toà nhà bảy tầng, tầng nào cũng có dải ban công lan can xen màu, vành mái màu chủ đạo đội hàng năm ngôi sao; mái đón xe có chuông gọi phục vụ to, cửa xoay kính, xe đẩy hành lý, ba lá cờ.
them({
  ma: 'tp-khach-san', ten: 'Khách sạn', nhom: 'o', rong: 12, sau: 12,
  chan: [[-4.4, 4.4, -4.7, 0.0], [-2.1, 2.1, 0.0, 1.4], [-2.5, -2.1, 2.2, 2.6], [2.1, 2.5, 2.2, 2.6], [3.0, 4.6, 1.7, 2.9], [-5.0, -3.0, 2.3, 2.9]],
  diem: [{ x: 0, z: 3.4, nhan: 'vao' }],
  ve: (P, o) => {
    const M = mauCh(o), TG = '#f7efe2', zf = 0, W = 8.4, Ds = 4.6, zc = -Ds / 2, F = 1.55, H = 3.2 + 6 * F, yg = 3.2 + 2.5 * F + 0.8
    TAM(P, 11.6, 5.6, 0, 0.07, 3.0, GACH[1])
    BOX(P, W, H, Ds, 0, H / 2, zc, TG); BOX(P, W + 0.4, 0.5, Ds + 0.4, 0, H + 0.25, zc, M)                 // thân + vành mái
    for (let i = 0; i < 6; i++) { const y = 3.2 + i * F; BOX(P, 7.8, 0.12, 0.7, 0, y, zf + 0.35, DAV); BOX(P, 7.8, 0.5, 0.06, 0, y + 0.3, zf + 0.68, i % 2 ? KEM : M) }   // ban công
    LUOI(P, 0, yg, zf + 0.02, 4, 6, 1.2, 1.1, 1.9, F)
    for (const s of [-1, 1]) { LUOI(P, s * (W / 2 + 0.02), yg, zc, 2, 6, 1.0, 1.0, 1.9, F, KINH, s * PI / 2); MATCN(P, 3.0, 2.2, s * 2.6, 1.4, zf + 0.02, KINH); CYL(P, 0.12, 0.12, 2.9, s * 2.3, 1.45, 2.4, VANG, 6) }
    TRUP(P, 1.0, 1.0, 2.5, 0, 0, zf + 0.3, KINH, 8); CYL(P, 1.1, 1.1, 0.2, 0, 2.6, zf + 0.3, M, 8)          // cửa xoay
    BOX(P, 5.4, 0.3, 2.8, 0, 3.05, zf + 1.4, M)                                                            // mái đón xe
    CYL(P, 0.95, 1.0, 0.14, 0, 3.27, 1.5, TOI, 10); VOM(P, 0.8, 0, 3.34, 1.5, KL, 10, 0.85); HAT(P, 0.18, 0, 4.1, 1.5, VANG)   // chuông gọi phục vụ
    for (const s of [-1, 1]) { BOX(P, 0.16, 0.8, 0.16, s * 2.6, H + 0.9, -0.6, KL); CYL(P, 0.3, 0.24, 0.45, s * 1.7, 0.22, 0.7, G[3], 6); BALL(P, 0.42, s * 1.7, 0.8, 0.7, LA[1]) }
    BOX(P, 6.7, 1.6, 0.16, 0, H + 1.9, -0.76, TOI)                                                         // biển: năm ngôi sao
    for (let i = 0; i < 5; i++) DUN(P, SAO(0.62), 0.22, -2.4 + i * 1.2, H + 1.85, -0.6, VANG)
    const lx = 3.8, lz = 2.3                                                                               // xe đẩy hành lý
    BOX(P, 1.2, 0.12, 0.7, lx, 0.3, lz, VANG); for (const sx of [-1, 1]) for (const sz of [-1, 1]) THANH(P, [lx + sx * 0.55, 0.3, lz + sz * 0.3], [lx + sx * 0.55, 1.7, lz + sz * 0.3], 0.08, VANG)
    BOX(P, 1.2, 0.08, 0.7, lx, 1.7, lz, VANG); BOX(P, 0.85, 0.5, 0.5, lx, 0.61, lz, T[0]); BOX(P, 0.6, 0.36, 0.45, lx - 0.05, 1.04, lz, T[3])
    for (let i = 0; i < 3; i++) { const x = -4.7 + i * 0.6; THANH(P, [x, 0, 2.6], [x, 3.6 + i * 0.3, 2.6], 0.1, KL); BOX(P, 0.8, 0.5, 0.05, x + 0.45, 3.3 + i * 0.3, 2.6, T[(i * 3 + 1) % T.length]) }
  },
})

// Chung cư thấp: dãy nhà bốn tầng, lõi cầu thang nhô ra giữa có dải kính dọc, mỗi bên ba tầng ban công lan can xen màu có dây phơi áo và bồn hoa; bồn nước inox, tum thang, ăng-ten trên mái; xe đạp, chậu cây, ghế băng trước sân.
them({
  ma: 'tp-chung-cu-thap', ten: 'Chung cư thấp', nhom: 'o', rong: 12, sau: 12,
  chan: [[-5.2, 5.2, -4.8, 0.3], [-1.0, 1.0, 0.3, 1.25], [2.9, 4.7, 1.3, 2.1], [-4.8, -2.4, 0.3, 1.15], [-4.4, -2.8, 2.5, 3.1]],
  diem: [{ x: 0, z: 2.3, nhan: 'vao' }, { x: -3.6, z: 3.7, nhan: 'ngoi' }],
  ve: (P, o) => {
    const M = mauCh(o), TG = nhat(M, 0.72), zf = 0.3, W = 10, Ds = 5.0, F = 2.05, H = 4 * F, zc = zf - Ds / 2
    TAM(P, 11.6, 5.4, 0, 0.07, 3.1, GACH[0])
    BOX(P, W, H, Ds, 0, H / 2, zc, TG); BOX(P, W + 0.2, 0.35, Ds + 0.2, 0, H + 0.17, zc, KEM)
    BOX(P, 1.8, H + 0.9, 0.9, 0, (H + 0.9) / 2, zf + 0.45, KEM); MATCN(P, 0.7, 5.6, 0, 5.3, zf + 0.91, KINH); cua(P, 0, zf + 0.9, M, 1.1, 2.0)   // lõi cầu thang
    for (const s of [-1, 1]) {
      for (let i = 1; i < 4; i++) {
        const y = i * F
        BOX(P, 3.7, 0.12, 0.85, s * 3.0, y, zf + 0.42, DAV); BOX(P, 3.7, 0.55, 0.06, s * 3.0, y + 0.33, zf + 0.82, (i + (s > 0 ? 1 : 0)) % 2 ? M : KEM)   // ban công
        for (const dx of [-0.9, 0.9]) MATCN(P, 1.0, 1.35, s * 3.0 + dx, y + 0.85, zf + 0.02, KINH)
      }
      for (const dx of [-0.9, 0.9]) cuaSo(P, s * 3.0 + dx, 1.2, zf, 1.0, 1.0)
      LUOI(P, s * (W / 2 + 0.02), 2 * F + 0.1, zc, 2, 4, 0.9, 1.0, 2.2, F, KINH, s * PI / 2)
    }
    for (const [s, i, k] of [[-1, 2, 0], [1, 1, 3], [1, 3, 5]]) {                                           // dây phơi áo
      const x = s * 3.0, y = i * F
      BOX(P, 3.2, 0.08, 0.08, x, y + 1.5, zf + 0.7, KL); for (let j = 0; j < 3; j++) BOX(P, 0.55, 0.6, 0.06, x - 0.9 + j * 0.9, y + 1.17, zf + 0.7, T[(k + j * 2) % T.length])
    }
    for (const [s, i] of [[-1, 1], [-1, 3], [1, 2]]) { const x = s * 3.0, y = i * F + 0.7; BOX(P, 1.3, 0.2, 0.26, x, y, zf + 0.86, G[3]); for (const dx of [-0.35, 0, 0.35]) HAT(P, 0.14, x + dx, y + 0.2, zf + 0.86, dx ? T[0] : T[7]) }   // bồn hoa
    for (const x of [-3.4, -1.9]) { BOX(P, 0.9, 0.5, 1.3, x, H + 0.6, zc, X[0]); TRUN(P, 0.5, 1.5, x, H + 1.3, zc, KL, 8, 'z') }   // bồn nước inox
    BOX(P, 2.2, 1.6, 2.0, 1.5, H + 1.15, zc - 0.5, KEM); MATCN(P, 0.8, 1.2, 1.5, H + 0.95, zc + 0.51, TOI)  // tum thang
    THANH(P, [3.8, H + 0.35, zc], [3.8, H + 2.6, zc], 0.08, KL); for (const y of [2.0, 2.4]) BOX(P, 1.0 - (y - 2) * 0.8, 0.08, 0.08, 3.8, H + y, zc, KL)
    const xx = 3.8, xz = 1.7                                                                               // xe đạp
    for (const s of [-1, 1]) { TRUN(P, 0.32, 0.08, xx + s * 0.5, 0.32, xz, DEN, 8, 'z'); THANH(P, [xx + s * 0.5, 0.32, xz], [xx - 0.05, 0.78, xz], 0.08, M) }
    BOX(P, 0.3, 0.08, 0.16, xx - 0.15, 0.86, xz, DEN); BOX(P, 0.08, 0.3, 0.5, xx + 0.42, 0.85, xz, KL)
    for (let i = 0; i < 3; i++) { CYL(P, 0.26, 0.2, 0.4, -4.3 + i * 0.75, 0.2, 0.75, G[3], 5); BALL(P, 0.36, -4.3 + i * 0.75, 0.66, 0.75, i === 1 ? T[0] : LA[1]) }
    gheBang(P, -3.6, 2.8, 1.5)
  },
})

// Chung cư cao: tháp bảy tầng trên khối đế có hàng kính và mái đón, ban công xen kẽ trái phải như bàn cờ, sống góc màu chủ đạo; vườn cây, bồn nước, ăng-ten trên mái.
them({
  ma: 'tp-chung-cu-cao', ten: 'Chung cư cao', nhom: 'o', rong: 10, sau: 10,
  chan: [[-4.2, 4.2, -4.9, 1.2], [-3.9, -2.9, 2.1, 3.1], [2.9, 3.9, 2.1, 3.1]],
  diem: [{ x: 0, z: 2.4, nhan: 'vao' }],
  ve: (P, o) => {
    const M = mauCh(o), TG = '#f2efe6', zf = 1.2, F = 1.55, N = 7, pH = 3.0, tw = 6.0, td = 4.6, tz = -2.4, tf = tz + td / 2, H = pH + N * F, ym = pH + N * F / 2 + 0.1
    TAM(P, 9.6, 3.7, 0, 0.07, 3.1, GACH[1])
    BOX(P, 8.2, pH, 6.0, 0, pH / 2, zf - 3.0, nhat(M, 0.6)); BOX(P, 8.4, 0.3, 6.2, 0, pH + 0.15, zf - 3.0, KEM)   // khối đế
    for (const s of [-1, 1]) { MATCN(P, 2.6, 1.9, s * 2.6, 1.3, zf + 0.02, KINH); BALL(P, 0.5, s * 3.2, pH + 0.75, zf - 0.6, LA[s > 0 ? 1 : 3]); cay(P, s * 3.4, 2.6, 0.9) }
    cuaDoi(P, 0, zf, M, 2.0, 2.3); BOX(P, 7.6, 0.2, 1.0, 0, 2.6, zf + 0.5, M)
    BOX(P, tw, N * F, td, 0, pH + N * F / 2, tz, TG); BOX(P, tw + 0.3, 0.4, td + 0.3, 0, H + 0.2, tz, KEM)  // tháp
    BOX(P, 0.6, N * F + 0.8, 0.6, -tw / 2 + 0.1, pH + (N * F + 0.8) / 2, tf - 0.1, M)                       // sống góc màu
    LUOI(P, 0.3, ym, tf + 0.02, 4, N, 0.9, 0.95, 1.3, F)
    for (const s of [-1, 1]) LUOI(P, s * (tw / 2 + 0.02), ym, tz, 3, N, 0.9, 0.95, 1.4, F, KINH, s * PI / 2)
    for (let i = 0; i < N; i++) BOX(P, 2.5, 0.55, 0.7, i % 2 ? 1.6 : -1.0, pH + i * F + 0.42, tf + 0.35, i % 2 ? M : nhat(M, 0.45))   // ban công so le
    CYL(P, 0.14, 0.16, 0.6, -1.6, H + 0.7, tz + 0.6, G[1], 5); BALL(P, 0.8, -1.6, H + 1.5, tz + 0.6, LA[1]); BALL(P, 0.6, 0.1, H + 0.9, tz + 1.0, LA[3])   // vườn mái
    CYL(P, 0.7, 0.7, 1.2, 1.9, H + 1.0, tz - 0.8, KL, 8); THANH(P, [2.4, H + 0.4, tz + 1.2], [2.4, H + 2.1, tz + 1.2], 0.1, KL); HAT(P, 0.14, 2.4, H + 2.2, tz + 1.2, DO)
  },
})

// ═════════════════════════ THƯƠNG MẠI, THÁP, ĐÀI ═════════════════════════

// Toà văn phòng kính: hai khối kính cao thấp ghép nhau trên khối đế, khối cao vát mái chéo, đai sàn kẻ ngang, sống đứng màu chủ đạo vươn thành mũi nhọn; sảnh có mái đón, tượng vòng tròn trước sân.
them({
  ma: 'tp-van-phong-kinh', ten: 'Toà văn phòng kính', nhom: 'thuong-mai', rong: 10, sau: 10,
  chan: [[-4.3, 4.3, -4.9, 1.0], [-3.9, -2.7, 2.2, 3.4], [2.6, 3.8, 2.2, 3.4]],
  diem: [{ x: 0, z: 2.6, nhan: 'vao' }],
  ve: (P, o) => {
    const M = mauCh(o), zf = 1.0, pH = 2.6, ax = -1.3, aw = 4.6, ad = 4.4, aH = 11.0, az = -2.2, bx = 2.3, bw = 3.4, bd = 4.0, bH = 7.0, bz = -2.2
    TAM(P, 9.6, 3.9, 0, 0.07, 3.0, GACH[1])
    BOX(P, 8.4, pH, 5.8, 0, pH / 2, zf - 2.9, KEM); BOX(P, 8.6, 0.25, 6.0, 0, pH + 0.12, zf - 2.9, DAV)     // khối đế
    for (const s of [-1, 1]) MATCN(P, 2.5, 1.8, s * 2.75, 1.25, zf + 0.02, KINH)
    cuaDoi(P, 0, zf, M, 2.2, 2.2); BOX(P, 3.8, 0.2, 1.4, 0, 2.5, zf + 0.7, M)
    BOX(P, aw, aH, ad, ax, pH + aH / 2, az, KINH2)                                                         // khối cao
    for (let i = 1; i < 8; i++) BOX(P, aw + 0.1, 0.12, ad + 0.1, ax, pH + i * 1.375, az, KEM)
    for (const dx of [-0.75, 0.75]) BOX(P, 0.1, aH, 0.08, ax + dx, pH + aH / 2, az + ad / 2 + 0.02, KEM)
    LECH(P, aw, ad, 2.2, 0.3, ax, pH + aH, az, KINH3)                                                      // mái vát
    BOX(P, 0.5, aH + 2.3, 0.5, ax - aw / 2 + 0.05, pH + (aH + 2.3) / 2, az + ad / 2 - 0.05, M)              // sống đứng
    BOX(P, bw, bH, bd, bx, pH + bH / 2, bz, KINH3); BOX(P, bw + 0.1, 0.3, bd + 0.1, bx, pH + bH + 0.15, bz, KEM)   // khối thấp
    for (let i = 1; i < 5; i++) BOX(P, bw + 0.1, 0.12, bd + 0.1, bx, pH + i * 1.4, bz, KEM)
    BOX(P, 1.1, 0.6, 0.9, bx + 0.7, pH + bH + 0.6, bz - 1.0, KL); BALL(P, 0.55, bx - 0.7, pH + bH + 0.7, bz + 1.0, LA[1]); BALL(P, 0.42, bx + 0.6, pH + bH + 0.6, bz + 1.2, LA[3])
    HAT(P, 0.7, bx + 0.2, pH + bH + 1.7, bz - 0.2, M, 1, 1.3, 0.35); THANH(P, [bx + 0.2, pH + bH + 0.3, bz - 0.2], [bx + 0.2, pH + bH + 0.9, bz - 0.2], 0.12, KL)   // biển trơn hình thoi
    BOX(P, 1.2, 0.5, 1.2, 3.2, 0.25, 2.8, D[3]); VONG(P, 0.72, 0.15, 3.2, 1.3, 2.8, M, 8); BALL(P, 0.3, 3.2, 1.3, 2.8, KL)   // tượng vòng tròn
    cay(P, -3.3, 2.8, 1.0)
  },
})

// Trung tâm mua sắm: nhà rộng hai tầng cao, gian giữa nhô lên có vòm kính chạy dọc mái, cửa kính lớn dưới mái đón; ba túi mua sắm khổng lồ và hộp quà thắt nơ trên mái, trụ thang máy kính ở góc; tủ kính bày hàng, bồn cây, ghế băng.
function tuiMua(P, x, y0, z, w, h, col, ry = 0) {   // túi giấy có quai — khoảng 60 tam giác
  DAT(P, (Q) => { BOX(Q, w, h, w * 0.45, 0, h / 2, 0, col); BOX(Q, w * 1.02, h * 0.16, w * 0.47, 0, h * 0.9, 0, nhat(col, 0.45)); CUNG(Q, w * 0.26, 0.07, 0, h, 0, KEM, 5); MATTRON(Q, w * 0.2, 0, h * 0.45, w * 0.24, KEM, 8) }, x, z, ry, y0)
}
them({
  ma: 'tp-trung-tam-mua-sam', ten: 'Trung tâm mua sắm', nhom: 'thuong-mai', rong: 16, sau: 12,
  chan: [[-7.1, 7.1, -5.7, 0.8], [-2.7, 2.7, 0.8, 1.6], [5.1, 7.4, 0.8, 2.2], [-6.8, -4.4, 2.4, 3.4], [-3.9, -3.3, 3.0, 3.6], [3.3, 3.9, 3.0, 3.6]],
  diem: [{ x: 0, z: 3.4, nhan: 'vao' }, { x: -5.6, z: 4.4, nhan: 'ngoi' }],
  ve: (P, o) => {
    const M = mauCh(o), k = Math.max(0, T.indexOf(M)), TG = '#f6efe4', zf = 0.8, W = 14, Ds = 6.4, H = 5.6, zc = zf - Ds / 2
    TAM(P, 15.6, 5.0, 0, 0.07, 3.3, GACH[1])
    BOX(P, W, H, Ds, 0, H / 2, zc, TG); BOX(P, W + 0.2, 0.5, Ds + 0.2, 0, H + 0.25, zc, M); TAM(P, W - 0.3, Ds - 0.3, 0, H + 0.51, zc, MAIP)   // thân
    BOX(P, 5.2, H + 1.2, 1.0, 0, (H + 1.2) / 2, zf + 0.3, nhat(M, 0.7)); BOX(P, 5.4, 0.4, 1.2, 0, H + 1.4, zf + 0.3, M)   // gian giữa
    cuaDoi(P, 0, zf + 0.8, M, 2.4, 2.4); MATCN(P, 3.8, 2.7, 0, 4.6, zf + 0.82, KINH); for (const dx of [-0.65, 0.65]) BOX(P, 0.08, 2.7, 0.06, dx, 4.6, zf + 0.83, KEM)
    BOX(P, 4.6, 0.25, 1.4, 0, 2.85, zf + 1.5, M)
    NUATRU(P, 1.7, 5.6, 0, H + 0.5, zc - 0.2, '#a9dcee', 'z', 6); for (const dz of [-2.2, -0.4, 1.4]) CUNG(P, 1.72, 0.07, 0, H + 0.5, zc - 0.2 + dz, KEM, 6)   // vòm kính
    for (const s of [-1, 1]) {
      MATCN(P, 3.6, 2.2, s * 4.7, 1.5, zf + 0.02, KINH); HOPX(P, 3.9, 0.12, 1.0, s * 4.7, 2.95, zf + 0.45, M, 0.35)                                   // tủ kính bày hàng
      for (let i = 0; i < 3; i++) BOX(P, 0.55, 0.9 - (i % 2) * 0.25, 0.1, s * 4.7 + (i - 1) * 1.1, 0.95, zf + 0.06, T[(k + 2 + i * 3 + (s > 0 ? 1 : 0)) % T.length])
      MATCN(P, 3.6, 1.1, s * 4.7, 4.5, zf + 0.02, KINH)
      if (s < 0) BOX(P, 0.7, 2.2, 0.08, -6.75, 4.3, zf + 0.05, T[(k + 4) % T.length])
      BOX(P, 0.7, 2.2, 0.08, s * 2.95, 4.3, zf + 0.05, T[(k + (s > 0 ? 7 : 2)) % T.length])
    }
    const lx = 6.2, lz = zf + 0.35                                                                         // trụ thang máy kính
    TRUP(P, 1.0, 1.0, H + 1.2, lx, 0, lz, KINH2, 8); for (const y of [2.6, 4.7]) TRUP(P, 1.04, 1.04, 0.14, lx, y, lz, KEM, 8)
    BOX(P, 0.9, 1.4, 0.06, lx, 3.6, lz + 0.94, KEM); CYL(P, 1.15, 1.15, 0.25, lx, H + 1.32, lz, M, 8); NON(P, 1.0, 0.9, lx, H + 1.45, lz, M, 8)
    tuiMua(P, -5.4, H + 0.5, zc + 1.5, 1.8, 2.5, M); tuiMua(P, -3.6, H + 0.5, zc + 2.2, 1.4, 1.9, T[(k + 3) % T.length]); tuiMua(P, -4.7, H + 0.5, zc + 2.9, 1.1, 1.4, T[(k + 6) % T.length], 0.3)   // biển: túi mua sắm
    const gx = 4.0, gy = H + 0.5, gz = zc + 1.8, GC = T[(k + 5) % T.length]                                 // hộp quà thắt nơ
    BOX(P, 1.8, 1.5, 1.8, gx, gy + 0.75, gz, GC); BOX(P, 0.34, 1.54, 1.84, gx, gy + 0.76, gz, KEM); BOX(P, 1.84, 1.54, 0.34, gx, gy + 0.76, gz, KEM)
    for (const s of [-1, 1]) HAT(P, 0.42, gx + s * 0.36, gy + 1.75, gz, KEM, 1, 0.7, 0.7)
    BOX(P, 2.2, 0.5, 0.9, -5.6, 0.25, 2.9, D[3]); for (const dx of [-0.6, 0.1, 0.7]) BALL(P, 0.42, -5.6 + dx, 0.75, 2.9, dx === 0.1 ? T[0] : LA[1])   // bồn cây
    gheBang(P, -5.6, 3.8, 1.6); for (const s of [-1, 1]) den(P, s * 3.6, 3.3)
  },
})

// Tháp đồng hồ: tháp gạch vuông bốn tầng thu dần, tầng đồng hồ bốn mặt viền màu chủ đạo, lầu chuông hở có chuông vàng, mái chóp nhọn; vườn rào cây quanh chân tháp. Khác cột đồng hồ 3 × 3 của mảng công trình: đây là cả một toà tháp có cửa vào.
function matDongHo(Q, r, M) {   // mặt đồng hồ tại gốc, quay ra +z — khoảng 130 tam giác
  DIAD(Q, r, 0.16, 0, 0, 0, M, 10); MATTRON(Q, r * 0.84, 0, 0, 0.09, KEM, 10)
  for (let i = 0; i < 4; i++) { const a = i * PI / 2; BOX(Q, r * 0.12, r * 0.12, 0.04, Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.66, 0.1, TOI) }
  THANH(Q, [0, 0, 0.13], [-r * 0.36, r * 0.3, 0.13], r * 0.1, DEN); THANH(Q, [0, 0, 0.13], [r * 0.12, r * 0.62, 0.13], r * 0.08, DEN); HAT(Q, r * 0.1, 0, 0, 0.14, M)
}
them({
  ma: 'tp-thap-dong-ho', ten: 'Tháp đồng hồ', nhom: 'thap', rong: 8, sau: 8,
  chan: [[-2.3, 2.3, -2.3, 2.3], [-1.1, 1.1, 2.3, 2.95], [-3.7, 3.7, -3.7, -3.1], [-3.7, -3.1, -3.1, 1.2], [3.1, 3.7, -3.1, 1.2], [-3.6, -2.2, 2.9, 3.45], [2.2, 3.6, 2.9, 3.45]],
  diem: [{ x: 0, z: 3.5, nhan: 'vao' }, { x: -2.9, z: 3.75, nhan: 'ngoi' }],
  ve: (P, o) => {
    const M = mauCh(o), GD = '#cf7f62', DA2 = '#f6ecd8'
    TAM(P, 7.6, 7.6, 0, 0.07, 0, GACH[1])
    BOX(P, 4.4, 0.5, 4.4, 0, 0.25, 0, D[3]); BACTHEM(P, 0, 2.2, 2.0, 2, 0.25, 0.35)
    BOX(P, 3.8, 3.4, 3.8, 0, 2.2, 0, GD); BOX(P, 4.1, 0.3, 4.1, 0, 4.05, 0, KEM)                            // tầng đế
    DAT(P, (Q) => cua(Q, 0, 0, M, 1.1, 2.1), 0, 1.9, 0, 0.5); MATTRON(P, 0.5, 0, 3.25, 1.92, KINH, 8)
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) BOX(P, 0.5, 3.4, 0.5, sx * 1.75, 2.2, sz * 1.75, DA2)
    BOX(P, 3.0, 4.6, 3.0, 0, 6.5, 0, GD); BOX(P, 3.4, 0.3, 3.4, 0, 8.95, 0, KEM)                            // thân
    for (const y of [5.5, 7.4]) { MATCN(P, 0.55, 1.2, 0, y, 1.52, KINH); for (const s of [-1, 1]) MATCN(P, 0.55, 1.2, s * 1.52, y, 0, KINH, s * PI / 2) }
    BOX(P, 3.6, 2.9, 3.6, 0, 10.55, 0, DA2); BOX(P, 4.0, 0.3, 4.0, 0, 12.15, 0, DAV)                        // tầng đồng hồ
    for (let i = 0; i < 4; i++) DAT(P, (Q) => matDongHo(Q, 1.2, M), Math.sin(i * PI / 2) * 1.86, Math.cos(i * PI / 2) * 1.86, i * PI / 2, 10.55)
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) BOX(P, 0.4, 1.3, 0.4, sx * 1.25, 12.95, sz * 1.25, DA2)   // lầu chuông
    VOM(P, 0.65, 0, 12.5, 0, VANG, 6, 1.25); HAT(P, 0.16, 0, 12.45, 0, toi(VANG, 0.25)); BOX(P, 3.2, 0.2, 3.2, 0, 13.7, 0, KEM)
    HIP(P, 3.6, 1.7, 3.6, 0, 13.8, 0, M); THANH(P, [0, 15.4, 0], [0, 16.0, 0], 0.1, KL); HAT(P, 0.2, 0, 16.0, 0, VANG)
    BOX(P, 7.2, 0.7, 0.6, 0, 0.35, -3.4, LA[2]); for (const s of [-1, 1]) { BOX(P, 0.6, 0.7, 4.3, s * 3.4, 0.35, -0.95, LA[2]); gheBang(P, s * 2.9, 3.18, 1.4); den(P, s * 3.4, 1.9, 2.4) }
  },
})

// Tháp truyền hình: nhà đế tròn có vành kính, thân bê tông thon dần có bốn thanh chống ngắn, đài quan sát hình đĩa vành kính, cột ăng-ten dài sọc đỏ trắng có hai tầng râu, hai chảo thu trên thân.
them({
  ma: 'tp-thap-truyen-hinh', ten: 'Tháp truyền hình', nhom: 'thap', rong: 8, sau: 8,
  chan: [[-2.8, 2.8, -2.8, 2.4], [-3.7, -3.1, 2.8, 3.4], [3.1, 3.7, 2.8, 3.4]],
  diem: [{ x: 0, z: 3.5, nhan: 'vao' }],
  ve: (P, o) => {
    const M = mauCh(o), rT = (y) => 0.95 - (y - 2.1) * 0.0616
    TAM(P, 7.6, 7.6, 0, 0.07, 0, D[3])
    TRUP(P, 2.3, 2.3, 1.9, 0, 0, 0, KEM, 10); TRUP(P, 2.34, 2.34, 0.8, 0, 0.75, 0, KINH, 10); CYL(P, 2.6, 2.6, 0.25, 0, 2.02, 0, M, 10)   // nhà đế tròn
    cuaDoi(P, 0, 2.2, M, 1.2, 1.7)
    for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; THANH(P, [Math.cos(a) * 2.2, 2.1, Math.sin(a) * 2.2], [Math.cos(a) * 0.6, 5.2, Math.sin(a) * 0.6], 0.3, KEM) }   // thanh chống
    CYL(P, 0.5, 0.95, 7.3, 0, 5.75, 0, KEM, 8); for (const y of [4.2, 6.4, 8.2]) CYL(P, rT(y) + 0.06, rT(y) + 0.08, 0.22, 0, y, 0, M, 8)   // thân
    CYL(P, 1.9, 0.55, 0.9, 0, 9.85, 0, KEM, 10); CYL(P, 1.95, 1.95, 0.6, 0, 10.6, 0, KINH3, 10); CYL(P, 0.9, 2.05, 0.55, 0, 11.17, 0, M, 10); CYL(P, 0.7, 0.7, 0.35, 0, 11.62, 0, KEM, 8)   // đài quan sát
    for (let i = 0; i < 6; i++) CYL(P, 0.15 - i * 0.012, 0.16 - i * 0.012, 0.7, 0, 12.15 + i * 0.7, 0, i % 2 ? KEM : DO, 6)   // ăng-ten sọc
    for (const [y, L] of [[13.6, 1.4], [14.7, 0.9]]) { BOX(P, L, 0.08, 0.08, 0, y, 0, KL); BOX(P, 0.08, 0.08, L, 0, y, 0, KL) }
    HAT(P, 0.16, 0, 16.0, 0, DO)
    ONGK(P, [-0.5, 6.9, 0.6], [-0.75, 7.15, 1.15], 0.12, 0.7, KEM, 8); ONGK(P, [0.6, 8.0, 0.3], [1.15, 8.3, 0.55], 0.1, 0.55, KEM, 8)   // chảo thu
    for (const s of [-1, 1]) { CYL(P, 0.3, 0.24, 0.45, s * 3.4, 0.22, 3.1, G[3], 6); BALL(P, 0.45, s * 3.4, 0.85, 3.1, LA[1]) }
  },
})

// Đài thiên văn: nhà trụ tròn đội vòm bạc có khe mở, ống kính lớn thò ra chĩa lên trời; nhà phụ bên phải có mô hình hành tinh có vành trên mái; sao vàng trên tường, ống nhòm ba chân trước sân.
them({
  ma: 'tp-dai-thien-van', ten: 'Đài thiên văn', nhom: 'thap', rong: 10, sau: 10,
  chan: [[-4.5, 1.7, -4.1, 2.0], [1.3, 4.7, -2.7, 1.0], [-3.2, -2.0, 2.9, 4.1], [-0.2, 1.4, 2.3, 2.9]],
  diem: [{ x: 3.0, z: 2.2, nhan: 'vao' }],
  ve: (P, o) => {
    const M = mauCh(o), k = Math.max(0, T.indexOf(M)), TG = '#f3efe6', BAC = '#dfe6ee', cx = -1.4, cz = -1.0, R = 3.0, ap = R * Math.cos(PI / 10), hD = 3.4
    TAM(P, 9.6, 3.6, 0, 0.07, 3.1, GACH[1])
    TRUP(P, R, R, hD, cx, 0, cz, TG, 10); TRUP(P, R + 0.06, R + 0.06, 0.5, cx, 0, cz, D[3], 10); TRUP(P, R + 0.08, R + 0.08, 0.4, cx, hD - 0.4, cz, M, 10)   // nhà trụ tròn
    MATTRON(P, 0.45, cx, 1.8, cz + ap + 0.02, KINH, 8)
    for (const s of [-1, 1]) { const a = s * PI / 5; DUN(P, SAO(0.42), 0.08, cx + Math.sin(a) * (ap + 0.04), 1.8, cz + Math.cos(a) * (ap + 0.04), VANG, a) }
    VOM(P, R, cx, hD, cz, BAC, 10)                                                                          // vòm bạc
    const A = [0, R], B = [0.672 * R, 0.707 * R], C = [0.867 * R, 0.212 * R]                                 // khe mở chạy từ đỉnh vòm xuống mặt trước (toạ độ z, y trong mặt cắt dọc)
    DUN(P, [[-A[0] + 0.3, A[1] + 0.08], [-B[0] - 0.06, B[1] + 0.06], [-C[0] - 0.08, C[1] + 0.02], [-C[0] + 0.3, C[1] - 0.05], [-B[0] + 0.25, B[1] - 0.25], [-A[0] + 0.3, A[1] - 0.35]], 1.15, cx, hD, cz, TOI, PI / 2)
    ONGK(P, [cx, hD + 1.0, cz + 0.7], [cx, hD + 3.5, cz + 3.1], 0.4, 0.5, KEM, 8)                           // ống kính lớn
    ONGK(P, [cx, hD + 3.38, cz + 2.98], [cx, hD + 3.58, cz + 3.18], 0.58, 0.58, M, 8); ONGK(P, [cx, hD + 3.57, cz + 3.17], [cx, hD + 3.6, cz + 3.2], 0.44, 0.44, KINH3, 8)
    const nx = 3.0, nz = -0.8                                                                               // nhà phụ
    BOX(P, 3.2, 3.0, 3.6, nx, 1.5, nz, TG); BOX(P, 3.5, 0.25, 3.9, nx, 3.12, nz, M)
    cua(P, nx - 0.6, 1.0, M, 1.0, 2.0); cuaSo(P, nx + 0.85, 1.6, 1.0, 0.8, 1.0)
    THANH(P, [nx, 3.2, nz], [nx, 4.2, nz], 0.14, KL); BALL(P, 0.8, nx, 4.9, nz, T[(k + 5) % T.length]); VONG(P, 1.3, 0.1, nx, 4.9, nz, VANG, 10, true)   // biển: hành tinh có vành
    const tx = -2.6, tz = 3.5                                                                               // ống nhòm ba chân
    for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3 + 0.5; THANH(P, [tx + Math.cos(a) * 0.5, 0.08, tz + Math.sin(a) * 0.5], [tx, 1.2, tz], 0.08, G[1]) }
    ONGK(P, [tx, 1.05, tz - 0.4], [tx, 1.6, tz + 0.5], 0.13, 0.2, M, 6)
    gheBang(P, 0.6, 2.6, 1.4)
  },
})

// ═════════════════════════ CỘNG ĐỒNG ═════════════════════════

// Nhà văn hoá: hội trường mái ngói hai dốc lớn, hiên trước có hàng cột và mái đón màu chủ đạo, chiếc quạt giấy xoè to dựng trên mái đón; trống hội trên giá, đèn lồng đỏ, dây cờ tam giác giăng ngang sân, bảng tin trống.
function quatXoe(P, x, y, z, r, M) {   // quạt giấy xoè nửa vòng, chốt quạt ở (x, y) — khoảng 170 tam giác
  const cung = (r1, r2) => { const p = []; for (let i = 0; i <= 6; i++) { const a = PI * (0.07 + i * 0.1433); p.push([Math.cos(a) * r2, Math.sin(a) * r2]) } for (let i = 6; i >= 0; i--) { const a = PI * (0.07 + i * 0.1433); p.push([Math.cos(a) * r1, Math.sin(a) * r1]) } return p }
  DUN(P, cung(r * 0.36, r), 0.12, x, y, z, KEM); DUN(P, cung(r * 0.7, r * 0.86), 0.18, x, y, z, M)
  for (let i = 0; i < 5; i++) { const a = PI * (0.1 + i * 0.2); THANH(P, [x, y, z], [x + Math.cos(a) * r * 0.42, y + Math.sin(a) * r * 0.42, z], 0.1, G[1]) }
  HAT(P, 0.16, x, y, z + 0.05, VANG)
}
them({
  ma: 'tp-nha-van-hoa', ten: 'Nhà văn hoá', nhom: 'cong-dong', rong: 12, sau: 12,
  chan: [[-5.3, 5.3, -5.5, 0.2], [-3.3, 3.3, 0.2, 1.9], [3.2, 5.0, 2.3, 3.5], [-5.3, -3.5, 2.7, 3.1], [-5.2, -4.8, 4.1, 4.5], [4.8, 5.2, 4.1, 4.5]],
  diem: [{ x: 0, z: 3.0, nhan: 'vao' }],
  ve: (P, o) => {
    const M = mauCh(o), TG = '#f9e7b0', DO2 = '#d9453b', zf = 0.2, W = 10, Ds = 5.4, H = 3.8, zc = zf - Ds / 2
    TAM(P, 11.6, 5.6, 0, 0.07, 3.0, GACH[1])
    BOX(P, W + 0.4, 0.4, Ds + 0.4, 0, 0.2, zc, D[3]); BOX(P, W, H, Ds, 0, 0.4 + H / 2, zc, TG)                // hội trường
    MAIX(P, W + 0.8, 2.3, Ds + 1.0, 0, 0.4 + H, zc, NGOI); BOX(P, W + 0.9, 0.22, 0.34, 0, 0.4 + H + 2.3, zc, toi(NGOI, 0.2))
    BOX(P, 6.4, 0.4, 1.7, 0, 0.2, zf + 0.85, D[3]); BACTHEM(P, 0, zf + 1.7, 3.0, 2, 0.2, 0.3)                // hiên
    for (const x of [-2.9, -1.1, 1.1, 2.9]) CYL(P, 0.18, 0.21, 2.9, x, 1.85, zf + 1.4, KEM, 6)
    BOX(P, 6.6, 0.3, 1.9, 0, 3.45, zf + 0.95, M)
    DAT(P, (Q) => cuaDoi(Q, 0, 0, M, 2.0, 2.4), 0, zf, 0, 0.4); for (const s of [-1, 1]) { cuaSo(P, s * 4.0, 2.4, zf, 1.1, 1.5); cuaSo(P, s * 2.2, 2.4, zf, 0.8, 1.5) }
    quatXoe(P, 0, 3.7, zf + 1.3, 1.9, M)                                                                     // biển: quạt xoè
    for (const s of [-1, 1]) {                                                                               // đèn lồng
      THANH(P, [s * 2.0, 2.95, zf + 1.75], [s * 2.0, 3.3, zf + 1.75], 0.08, G[1]); BALL(P, 0.34, s * 2.0, 2.6, zf + 1.75, DO2, 1, 1.15, 1)
      CYL(P, 0.16, 0.16, 0.1, s * 2.0, 2.98, zf + 1.75, VANG, 6); CYL(P, 0.16, 0.16, 0.1, s * 2.0, 2.22, zf + 1.75, VANG, 6)
      THANH(P, [s * 5.0, 0, 4.3], [s * 5.0, 3.3, 4.3], 0.12, KL); HAT(P, 0.16, s * 5.0, 3.35, 4.3, VANG); THANH(P, [s * 5.0, 3.15, 4.3], [0, 2.55, 4.3], 0.08, G[1])   // cột + dây cờ
    }
    for (let i = 0; i < 9; i++) { const x = -4.4 + i * 1.1, y = 3.08 - 0.52 * (1 - Math.abs(i - 4) / 4); DUN(P, [[-0.2, 0], [0.2, 0], [0, -0.5]], 0.05, x, y, 4.3, T[(i * 3) % T.length]) }
    const tx = 4.1, tz = 2.9                                                                                 // trống hội
    TRUN(P, 0.8, 1.0, tx, 1.3, tz, DO2, 8, 'z'); DIAD(P, 0.68, 1.08, tx, 1.3, tz, KEM, 8)
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) THANH(P, [tx + sx * 0.75, 0.06, tz + sz * 0.35], [tx + sx * 0.3, 0.8, tz + sz * 0.35], 0.12, G[1])
    for (const s of [-1, 1]) BOX(P, 0.12, 1.5, 0.12, -4.4 + s * 0.7, 0.75, 2.9, G[1])                         // bảng tin trống
    BOX(P, 1.7, 1.0, 0.1, -4.4, 1.3, 2.9, G[3]); MATCN(P, 1.5, 0.8, -4.4, 1.3, 2.96, KEM); for (let i = 0; i < 3; i++) MATCN(P, 0.34, 0.44, -4.9 + i * 0.5, 1.3 + (i % 2) * 0.1, 2.97, T[(i * 4 + 2) % T.length])
  },
})

// Đài phát thanh: nhà phòng thu mái bằng có cửa kính lớn và đèn báo đang phát sóng, micro khổng lồ trên mái; cột ăng-ten giàn thép đỏ trắng cao có râu sóng bên phải; cột loa hai chiếc loa nón trước sân, chảo thu trên mái.
function micro(P, x, y0, z, s, M) {   // micro đứng — khoảng 130 tam giác
  CYL(P, 0.55 * s, 0.65 * s, 0.2 * s, x, y0 + 0.1 * s, z, TOI, 8); THANH(P, [x, y0 + 0.2 * s, z], [x, y0 + 1.1 * s, z], 0.16 * s, KL)
  CYL(P, 0.34 * s, 0.26 * s, 1.0 * s, x, y0 + 1.6 * s, z, TOI, 8); CYL(P, 0.42 * s, 0.42 * s, 0.18 * s, x, y0 + 2.15 * s, z, M, 8)
  BALL(P, 0.62 * s, x, y0 + 2.75 * s, z, KL, 1, 1.1, 1); CYL(P, 0.64 * s, 0.64 * s, 0.1 * s, x, y0 + 2.75 * s, z, X[2], 8)
}
them({
  ma: 'tp-dai-phat-thanh', ten: 'Đài phát thanh', nhom: 'cong-dong', rong: 10, sau: 10,
  chan: [[-4.6, 1.8, -4.2, 0.6], [2.1, 4.7, -3.5, -0.9], [3.0, 3.6, 2.3, 2.9]],
  diem: [{ x: -3.5, z: 1.9, nhan: 'vao' }],
  ve: (P, o) => {
    const M = mauCh(o), TG = '#f4f1e6', zf = 0.6, cx = -1.4, W = 6.0, Ds = 4.6, H = 3.4, zc = zf - Ds / 2
    TAM(P, 9.6, 4.2, 0, 0.07, 2.7, GACH[1])
    BOX(P, W, H, Ds, cx, H / 2, zc, TG); BOX(P, W + 0.06, 0.7, Ds + 0.06, cx, 0.35, zc, nhat(M, 0.3)); BOX(P, W + 0.3, 0.4, Ds + 0.3, cx, H + 0.2, zc, M); TAM(P, W, Ds, cx, H + 0.41, zc, MAIP)   // phòng thu
    cua(P, -3.5, zf, M); BOX(P, 0.9, 0.36, 0.14, -3.5, 2.62, zf + 0.07, DO)                                   // cửa + đèn báo phát sóng
    BOX(P, 3.5, 1.7, 0.1, -0.5, 1.95, zf + 0.02, KEM); MATCN(P, 3.3, 1.5, -0.5, 1.95, zf + 0.08, KINH); BOX(P, 0.5, 0.7, 0.06, -1.2, 1.55, zf + 0.09, TOI); HAT(P, 0.3, -1.2, 2.15, zf + 0.1, TOI, 1, 1, 0.3)
    micro(P, -2.5, H + 0.4, zc + 0.5, 1.25, M)                                                              // biển: micro
    THANH(P, [0.5, H + 0.4, zc - 0.2], [0.5, H + 1.1, zc - 0.2], 0.14, KL); ONGK(P, [0.5, H + 1.0, zc - 0.2], [0.85, H + 1.5, zc + 0.4], 0.12, 0.85, KEM, 8)   // chảo thu
    const mx = 3.4, mz = -2.2, hw = (y) => 1.0 - (y / 12.5) * 0.82                                           // cột ăng-ten giàn thép
    BOX(P, 2.6, 0.2, 2.6, mx, 0.1, mz, D[2])
    for (let i = 0; i < 5; i++) {
      const y0 = i ? i * 2.5 : 0.2, y1 = (i + 1) * 2.5, w0 = hw(y0), w1 = hw(y1), c = i % 2 ? KEM : DO
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) THANH(P, [mx + sx * w0, y0, mz + sz * w0], [mx + sx * w1, y1, mz + sz * w1], 0.16, c)
      for (const s of [-1, 1]) { BOX(P, 2 * w1, 0.1, 0.1, mx, y1, mz + s * w1, c); BOX(P, 0.1, 0.1, 2 * w1, mx + s * w1, y1, mz, c) }
      THANH(P, [mx - w0, y0, mz + w0], [mx + w1, y1, mz + w1], 0.1, c); THANH(P, [mx + w0, y0, mz + w0], [mx + w1, y1, mz - w1], 0.1, c)
    }
    THANH(P, [mx, 12.5, mz], [mx, 14.3, mz], 0.12, KL); HAT(P, 0.18, mx, 14.4, mz, DO); BOX(P, 2.7, 0.08, 0.08, mx, 13.5, mz, KL)
    for (const s of [-1, 1]) for (const R of [0.7, 1.2]) CUNG(P, R, 0.08, mx, 13.5, mz, M, 4, 0, (s > 0 ? 0 : PI) - 0.87, 1.74)   // râu sóng
    const px = 3.3, pz = 2.6                                                                                // cột loa
    THANH(P, [px, 0, pz], [px, 4.7, pz], 0.16, KL)
    ONGK(P, [px, 4.3, pz], [px - 0.85, 4.45, pz + 0.5], 0.1, 0.5, M, 8); ONGK(P, [px, 3.9, pz], [px + 0.85, 4.05, pz + 0.5], 0.1, 0.5, M, 8)
    CYL(P, 0.3, 0.24, 0.45, -0.3, 0.22, 1.2, G[3], 6); BALL(P, 0.45, -0.3, 0.85, 1.2, LA[1])
  },
})

// Trạm khí tượng: nhà trạm nhỏ có quả cầu ra-đa trắng trên mái và biển mặt trời ló sau mây; vườn máy rào trắng có lều khí tượng cửa chớp, cột đo gió ba chén quay và mũi tên chỉ hướng, ống gió sọc cam trắng, bình đo mưa.
them({
  ma: 'tp-tram-khi-tuong', ten: 'Trạm khí tượng', nhom: 'cong-dong', rong: 10, sau: 10,
  chan: [[-4.7, 0.0, -3.8, 0.4], [0.3, 4.95, -3.6, 2.4]],
  diem: [{ x: -3.3, z: 1.6, nhan: 'vao' }],
  ve: (P, o) => {
    const M = mauCh(o), TG = '#f4f1e6', CAM = '#ff8c42', zf = 0.4, cx = -2.3, W = 4.4, Ds = 4.0, H = 3.0, zc = zf - Ds / 2
    TAM(P, 9.6, 2.3, 0, 0.07, 3.65, GACH[1]); TAM(P, 5.0, 2.2, -2.3, 0.07, 1.45, GACH[1]); TAM(P, 4.4, 5.8, 2.6, 0.08, -0.6, LA[3])
    BOX(P, W, H, Ds, cx, H / 2, zc, TG); BOX(P, W + 0.06, 0.7, Ds + 0.06, cx, 0.35, zc, LAM); BOX(P, W + 0.3, 0.35, Ds + 0.3, cx, H + 0.17, zc, M); TAM(P, W, Ds, cx, H + 0.36, zc, MAIP)   // nhà trạm
    cua(P, cx - 1.0, zf, M); cuaSo(P, cx + 0.9, 1.7, zf, 1.2, 1.1)
    const rx = cx + 0.9, rz = zc - 0.5                                                                      // quả cầu ra-đa
    CYL(P, 0.55, 0.8, 1.7, rx, H + 1.2, rz, KL, 8); CYL(P, 0.95, 0.95, 0.16, rx, H + 2.1, rz, M, 8); CAU(P, 1.3, rx, H + 3.2, rz, '#f6fafd')
    const sx = cx - 1.0, sy = H + 1.75, sz = zf - 0.6                                                       // biển: mặt trời ló sau mây
    for (const s of [-1, 1]) BOX(P, 0.14, 0.9, 0.14, sx + s * 0.5, H + 0.75, sz - 0.1, KL)
    DUN(P, TIA(0.72, 1.1, 8), 0.12, sx, sy, sz, VANG); DIAD(P, 0.66, 0.2, sx, sy, sz, '#ffd86b', 10)
    BALL(P, 0.5, sx + 0.4, sy - 0.5, sz + 0.3, KEM, 1.2, 0.8, 0.5); BALL(P, 0.4, sx + 1.0, sy - 0.6, sz + 0.3, KEM, 1.2, 0.8, 0.5); BALL(P, 0.36, sx - 0.2, sy - 0.62, sz + 0.3, KEM, 1.2, 0.8, 0.5)
    for (const x of [0.4, 2.6, 4.8]) for (const z of [-3.5, 2.3]) BOX(P, 0.14, 0.75, 0.14, x, 0.37, z, KEM)   // hàng rào trắng
    for (const x of [0.4, 4.8]) { BOX(P, 0.14, 0.75, 0.14, x, 0.37, -0.6, KEM); BOX(P, 0.08, 0.1, 5.8, x, 0.55, -0.6, KEM) }
    for (const z of [-3.5, 2.3]) BOX(P, 4.4, 0.1, 0.08, 2.6, 0.55, z, KEM)
    for (const dx of [-0.4, 0.4]) for (const dz of [-0.3, 0.3]) THANH(P, [1.7 + dx, 0.08, 1.0 + dz], [1.7 + dx, 1.1, 1.0 + dz], 0.1, KEM)   // lều khí tượng
    BOX(P, 1.1, 0.9, 0.9, 1.7, 1.55, 1.0, KEM); for (let i = 0; i < 3; i++) BOX(P, 0.9, 0.09, 0.04, 1.7, 1.3 + i * 0.25, 1.47, D[1]); HIP(P, 1.4, 0.4, 1.2, 1.7, 2.0, 1.0, D[3])
    CYL(P, 0.24, 0.24, 0.8, 3.9, 0.4, 1.4, KL, 8); CYL(P, 0.36, 0.24, 0.22, 3.9, 0.91, 1.4, KL, 8)            // bình đo mưa
    const ax = 3.6, az = -2.3                                                                               // cột đo gió
    THANH(P, [ax, 0, az], [ax, 5.6, az], 0.14, KL); HAT(P, 0.16, ax, 5.65, az, KL)
    for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3 + 0.4, tx = ax + Math.cos(a) * 0.85, tz = az + Math.sin(a) * 0.85; THANH(P, [ax, 5.6, az], [tx, 5.6, tz], 0.08, KL); HAT(P, 0.26, tx, 5.6, tz, M) }
    BOX(P, 1.6, 0.1, 0.1, ax, 4.6, az, KL); GAI(P, [ax - 0.8, 4.6, az], [ax - 1.3, 4.6, az], 0.22, DO, 4); BOX(P, 0.5, 0.55, 0.06, ax + 0.75, 4.6, az, DO)
    const wx = 1.3, wz = -2.6, rr = [0.36, 0.28, 0.2, 0.12]                                                  // ống gió
    THANH(P, [wx, 0, wz], [wx, 4.5, wz], 0.14, KL)
    for (let i = 0; i < 3; i++) ONGK(P, [wx + 0.1 + i * 0.62, 4.15 - i * 0.08, wz], [wx + 0.1 + (i + 1) * 0.62, 4.15 - (i + 1) * 0.08, wz], rr[i], rr[i + 1], i % 2 ? KEM : CAM, 8)
  },
})

// Nhà thi đấu: nhà bầu dục vành kính đội mái vòm trắng thấp có chỏm màu chủ đạo, hàng cột chống xiên quanh mặt trước, cờ quanh vành mái; cổng vào có cúp vàng to trên mái đón; bục nhận giải ba bậc và đài lửa trước sân. Khác nhà thể chất hình hộp của trường.
them({
  ma: 'tp-nha-thi-dau', ten: 'Nhà thi đấu', nhom: 'cong-dong', rong: 16, sau: 14,
  chan: [[-7.7, 7.7, -6.5, 0.9], [-6.3, 6.3, 0.9, 2.6], [-4.4, 4.4, 2.6, 3.7], [-2.5, 2.5, 3.7, 4.6], [-6.7, -3.5, 4.8, 6.0], [4.5, 5.7, 4.7, 5.9]],
  diem: [{ x: 0, z: 5.9, nhan: 'vao' }],
  ve: (P, o) => {
    const M = mauCh(o), k = Math.max(0, T.indexOf(M)), TG = '#f4efe4', cz = -1.2, RX = 6.8, RZ = 4.8, zp = cz + RZ
    TAM(P, 15.6, 4.6, 0, 0.07, 4.5, GACH[1])
    TRUBD(P, RX, RZ, 3.6, 0, 0, cz, TG); TRUBD(P, RX + 0.04, RZ + 0.04, 1.1, 0, 1.7, cz, KINH); TRUBD(P, RX + 0.06, RZ + 0.06, 0.6, 0, 0, cz, D[3]); TRUBD(P, RX + 0.35, RZ + 0.35, 0.45, 0, 3.6, cz, M)   // thân bầu dục
    VOM(P, 1, 0, 4.05, cz, '#eef2f5', 16, 2.5, RX + 0.1, RZ + 0.1); VOM(P, 1, 0, 6.05, cz, M, 16, 0.7, 3.0, 2.1)   // mái vòm + chỏm
    for (let i = -4; i <= 4; i++) { if (!i) continue; const a = i * PI / 9; THANH(P, [Math.sin(a) * (RX + 0.9), 0.15, cz + Math.cos(a) * (RZ + 0.9)], [Math.sin(a) * (RX + 0.3), 3.7, cz + Math.cos(a) * (RZ + 0.3)], 0.3, KEM) }   // cột chống xiên
    for (const i of [-3, -2, -1, 1, 2, 3]) { const a = i * 0.42, x = Math.sin(a) * (RX + 0.3), z = cz + Math.cos(a) * (RZ + 0.3); THANH(P, [x, 4.0, z], [x, 5.5, z], 0.1, KL); BOX(P, 0.7, 0.45, 0.05, x + 0.4, 5.25, z, T[(k + i + 13) % T.length]) }   // cờ
    BOX(P, 4.6, 3.2, 1.4, 0, 1.6, zp + 0.2, nhat(M, 0.6)); BOX(P, 5.0, 0.3, 1.8, 0, 3.35, zp + 0.3, M)       // cổng vào
    for (const s of [-1, 1]) cuaDoi(P, s * 1.1, zp + 0.9, M, 1.8, 2.2)
    const ty = 3.5, tz = zp + 0.5                                                                           // biển: cúp vàng
    BOX(P, 0.9, 0.3, 0.9, 0, ty + 0.15, tz, TOI); CYL(P, 0.14, 0.22, 0.5, 0, ty + 0.55, tz, VANG, 6); CYL(P, 0.78, 0.3, 1.0, 0, ty + 1.3, tz, VANG, 8); DIA(P, 0.7, 0, ty + 1.81, tz, toi(VANG, 0.2), 8)
    for (const s of [-1, 1]) VONG(P, 0.32, 0.08, s * 0.85, ty + 1.35, tz, VANG, 6)
    BOX(P, 1.0, 0.9, 1.0, -5.1, 0.45, 5.4, VANG); BOX(P, 1.0, 0.6, 1.0, -6.1, 0.3, 5.4, KL); BOX(P, 1.0, 0.4, 1.0, -4.1, 0.2, 5.4, '#d99a6c'); DUN(P, SAO(0.26), 0.06, -5.1, 0.5, 5.92, KEM)   // bục nhận giải
    CYL(P, 0.3, 0.45, 2.2, 5.1, 1.1, 5.3, KEM, 6); CYL(P, 0.7, 0.35, 0.5, 5.1, 2.45, 5.3, KL, 8); NON(P, 0.5, 1.1, 5.1, 2.7, 5.3, '#ff8c42', 6); NON(P, 0.28, 0.75, 5.1, 2.7, 5.3, VANG, 5)   // đài lửa
  },
})

// Cung thiếu nhi: khối nhà giữa có cầu vồng ôm cửa vào, tháp tròn mái nón bên trái, tháp vuông có chong chóng to bên phải; khối xếp hình và ngôi sao trên mái, chùm bóng bay, ô nhảy lò cò vẽ trên sân.
function chongChong(P, x, y, z, r, c1, c2) {   // chong chóng bốn cánh — 40 tam giác
  for (let i = 0; i < 4; i++) { const a = i * PI / 2; DUN(P, [[0, 0], [Math.cos(a) * r, Math.sin(a) * r], [Math.cos(a + PI / 4) * r * 0.7, Math.sin(a + PI / 4) * r * 0.7]], 0.08, x, y, z, i % 2 ? c1 : c2) }
  HAT(P, r * 0.14, x, y, z + 0.08, KEM)
}
them({
  ma: 'tp-cung-thieu-nhi', ten: 'Cung thiếu nhi', nhom: 'cong-dong', rong: 14, sau: 12,
  chan: [[-3.3, 3.3, -4.5, 0.6], [-6.7, -2.7, -3.6, 0.4], [2.8, 6.4, -3.3, 0.3], [-2.9, -1.1, 0.6, 1.5], [1.1, 2.9, 0.6, 1.5], [-4.2, -3.4, 2.0, 2.8]],
  diem: [{ x: 0, z: 2.5, nhan: 'vao' }],
  ve: (P, o) => {
    const M = mauCh(o), k = Math.max(0, T.indexOf(M)), c = (i) => T[(k + i) % T.length], zf = 0.6, zc = -1.9, H = 4.4
    TAM(P, 13.6, 5.4, 0, 0.07, 3.1, GACH[1])
    BOX(P, 6.4, H, 5.0, 0, H / 2, zc, nhat(M, 0.6)); BOX(P, 6.6, 0.35, 5.2, 0, H + 0.17, zc, KEM); TAM(P, 6.2, 4.8, 0, H + 0.36, zc, MAIP)   // khối giữa
    cuaDoi(P, 0, zf, M, 2.0, 2.3); for (const x of [-2.0, 0, 2.0]) MATTRON(P, 0.42, x, 3.55, zf + 0.02, KINH, 8)
    const CV = ['#ef5d6b', '#ffb703', '#7ccf8a', '#6fb7e9']                                                  // cầu vồng ôm cửa
    for (let i = 0; i < 4; i++) CUNG(P, 2.5 - i * 0.36, 0.18, 0, 0.1, zf + 0.25, CV[i], 8)
    for (const s of [-1, 1]) { BALL(P, 0.55, s * 2.3, 0.4, zf + 0.5, KEM, 1.2, 0.8, 1); BALL(P, 0.4, s * 1.55, 0.3, zf + 0.6, KEM, 1.2, 0.8, 1) }
    const lx = -4.7, lz = -1.6                                                                               // tháp tròn mái nón
    TRUP(P, 1.9, 1.9, 6.4, lx, 0, lz, nhat(c(2), 0.5), 10); TRUP(P, 1.96, 1.96, 0.5, lx, 0, lz, c(2), 10); CYL(P, 2.05, 2.05, 0.25, lx, 6.5, lz, KEM, 10)
    NON(P, 2.2, 2.6, lx, 6.6, lz, c(2), 10); THANH(P, [lx, 9.1, lz], [lx, 10.2, lz], 0.1, KL); BOX(P, 0.8, 0.5, 0.05, lx + 0.45, 9.9, lz, c(5))
    for (const y of [2.0, 4.4]) MATTRON(P, 0.45, lx, y, lz + 1.9 * Math.cos(PI / 10) + 0.02, KINH, 8)
    const rx = 4.6, rz = -1.5                                                                                // tháp vuông có chong chóng
    BOX(P, 3.4, 5.4, 3.4, rx, 2.7, rz, nhat(c(5), 0.5)); BOX(P, 3.46, 0.5, 3.46, rx, 0.25, rz, c(5)); HIP(P, 3.9, 1.6, 3.9, rx, 5.4, rz, c(5))
    for (const y of [1.9, 3.9]) cuaSo(P, rx, y, rz + 1.7, 1.0, 1.0)
    THANH(P, [rx, 6.8, rz], [rx, 9.0, rz], 0.14, G[2]); chongChong(P, rx, 9.0, rz + 0.14, 1.3, c(7), c(3))
    const yR = H + 0.36                                                                                     // khối xếp hình + ngôi sao trên mái
    BOX(P, 1.1, 1.1, 1.1, -2.1, yR + 0.55, zc + 1.0, c(4)); BOX(P, 1.1, 1.1, 1.1, -0.9, yR + 0.55, zc + 1.0, c(8)); BOX(P, 1.1, 1.1, 1.1, -1.5, yR + 1.65, zc + 1.0, c(1), 0.35)
    MATTRON(P, 0.32, -2.1, yR + 0.55, zc + 1.56, KEM, 8); DUN(P, SAO(0.36), 0.04, -0.9, yR + 0.55, zc + 1.56, KEM)
    THANH(P, [1.8, yR, zc + 0.6], [1.8, yR + 1.2, zc + 0.6], 0.14, KL); DUN(P, SAO(1.0), 0.26, 1.8, yR + 2.0, zc + 0.6, VANG)
    const bx = -3.8, bz = 2.4, BB = [[-0.5, 2.7, 0], [0.45, 3.0, 0.1], [0, 3.6, -0.1], [-0.35, 3.3, 0.35], [0.4, 3.85, 0.3]]   // chùm bóng bay
    BOX(P, 0.5, 0.3, 0.5, bx, 0.15, bz, TOI)
    BB.forEach((b, i) => { THANH(P, [bx, 0.3, bz], [bx + b[0], b[1] - 0.45, bz + b[2]], 0.08, KEM); BALL(P, 0.42, bx + b[0], b[1], bz + b[2], c(i * 2 + 1), 1, 1.2, 1) })
    const LC = [[0, 0], [0, 1], [-0.5, 2], [0.5, 2], [0, 3], [-0.5, 4], [0.5, 4]]                             // ô nhảy lò cò
    LC.forEach((p, i) => TAM(P, 0.7, 0.7, 4.4 + p[0] * 0.75, 0.09, 4.9 - p[1] * 0.75, c(i * 3)))
  },
})

// ═════════════════════════ GHÉP ═════════════════════════

// Góc trung tâm thành phố: năm công trình xếp một dãy quay mặt ra phố, mặt trước thẳng hàng; mỗi công trình một màu chủ đạo.
const GOC = [['tp-nha-giu-xu', 0], ['tp-toa-thi-chinh', 0], ['tp-thap-dong-ho', 2], ['tp-bao-tang', 0], ['tp-nha-hat', 0]]
const monTp = (ma) => DANH_MUC.find((m) => m.ma === ma)
const GOC_RONG = GOC.reduce((t, g) => t + monTp(g[0]).rong, 0)
const GOC_X = (() => { let x = -GOC_RONG / 2; return GOC.map((g) => { const w = monTp(g[0]).rong, tam = x + w / 2; x += w; return tam }) })()
them({
  ma: 'tp-goc-trung-tam', ten: 'Góc trung tâm thành phố', nhom: 'ghep', rong: GOC_RONG, sau: 12, khongNganSach: true,
  chan: GOC.flatMap((g, i) => monTp(g[0]).chan.map((h) => [h[0] + GOC_X[i], h[1] + GOC_X[i], h[2] + g[1], h[3] + g[1]])),
  diem: GOC.flatMap((g, i) => monTp(g[0]).diem.map((d) => ({ x: d.x + GOC_X[i], z: d.z + g[1], nhan: d.nhan }))),
  ve: (P, o) => { const k = Math.max(0, T.indexOf(mauCh(o))); GOC.forEach((g, i) => datMon(P, monTp(g[0]), GOC_X[i], g[1], { ...o, mau: T[(k + i * 3) % T.length] })) },
})
