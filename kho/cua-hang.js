// KHO HÌNH — MẢNG CỬA HÀNG VÀ NHÀ DỊCH VỤ (ăn uống, mua sắm, dịch vụ). Luật: PHONG-CACH.md.
// Chưa có gì của file này được ../main.js nhập.
// Mỗi tiệm đặt ở gốc toạ độ, đáy ở y = 0, MẶT TIỀN hướng +z, nằm gọn trong ô `rong × sau` (tâm ô ở gốc). Mỗi mục khai báo:
//   rong, sau : bề ngang và bề sâu chiếm đất
//   chan      : các hộp cản người đi [[x0, x1, z0, z1], …] theo toạ độ của tiệm (thân nhà, quầy, bộ bàn ghế)
//   diem      : chỗ em đứng để làm việc [{ x, z, nhan }], luôn nằm NGOÀI mọi hộp `chan`:
//               'vao' trước cửa (tiệm nào cũng có) · 'quay' trước quầy bán ra ngoài · 'ngoi' cạnh bàn ghế ngoài hiên
// Biển hiệu là HÌNH nổi to trên mái hoặc trước cửa, không chữ. Màu chủ đạo (mái hiên, cửa, viền biển) lấy `o.mau`, không truyền thì lấy ngẫu nhiên trong MAU.tuoi.
// CẦN THÊM Ở LÕI: MAIX (mái hai dốc nóc dọc x) · LECH (mái lệch một dốc, khối đặc) · NUATRU (nửa trụ nằm: thân vòm, mái vòm)
//   · TRUP (trụ đứng có MẶT PHẲNG quay ra trước, y = đáy) · MATCN / MATTRON (mặt phẳng dựng đứng quay +z: kính, tranh, mặt đồng hồ)
//   · CUNG (nửa vòng xuyến dựng đứng: vòm cổng, quai giỏ) · DU (tán nón sọc hai màu) · DAT (đặt một cụm hình do hàm vẽ tại (x, y, z), xoay ry).
import * as THREE from 'three'
import { BOX, CYL, BALL, GABLE, HIP, BANH, THEM, HOPX, THANH, GAI, COT, TRUN, NON, VOM, HAT, DIA, TAM, VANH, VONG, DUN, SAO, TIM, toi, nhat, datMon, colored, MAU } from './loi.js'

export const NGAN_SACH = 1500
const PI = Math.PI
const G = MAU.go, D = MAU.da, X = MAU.xam, LA = MAU.la, KEM = MAU.kem, DEN = MAU.den, KL = MAU.kimLoai, VANG = MAU.vang, KINH = MAU.kinh, T = MAU.tuoi, GACH = MAU.gach
const NGOI = '#b5523b', TOI = '#5b5270'
const mauCh = (o) => (o && o.mau) || (o && o.pick ? o.pick(T) : T[2])   // màu chủ đạo của tiệm

// ── HÀM TẠM (chờ đưa vào lõi) ──
// mái hai dốc, nóc dọc theo x: dài len (x), khẩu độ span (z); y = đáy mái, (x, z) = tâm — 8 tam giác
const MAIX = (P, len, h, span, x, y, z, col) => DUN(P, [[-span / 2, 0], [span / 2, 0], [0, h]], len, x, y, z, col, PI / 2)
// mái lệch một dốc (khối đặc): rộng w (x), sâu d (z), mép sau cao hS, mép trước cao hT; y = đáy, (x, z) = tâm — 12 tam giác
const LECH = (P, w, d, hS, hT, x, y, z, col) => DUN(P, [[-d / 2, 0], [d / 2, 0], [d / 2, hS], [-d / 2, hT]], w, x, y, z, col, PI / 2)
// nửa trụ nằm (thân vòm, mái vòm): mặt phẳng ở đáy y, trục theo 'z' hoặc 'x', dài L; sy bóp chiều cao — 4 × seg tam giác
const NUATRU = (P, r, L, x, y, z, col, truc = 'z', seg = 6, sy = 1) => { const g = new THREE.CylinderGeometry(r, r, L, seg, 1, false, -PI / 2, PI); g.rotateX(-PI / 2); if (sy !== 1) g.scale(1, sy, 1); if (truc === 'x') g.rotateY(PI / 2); g.translate(x, y, z); THEM(P, g, col) }
// trụ đứng có MẶT PHẲNG quay ra trước (+z), đáy ở y0 — 4 × seg tam giác
const TRUP = (P, rt, rb, h, x, y0, z, col, seg = 8) => { const g = new THREE.CylinderGeometry(rt, rb, h, seg, 1, false, PI / seg); g.translate(x, y0 + h / 2, z); THEM(P, g, col) }
// mặt phẳng dựng đứng quay về +z (kính, tranh, mặt biển): chữ nhật 2 tam giác, tròn seg tam giác
const MATCN = (P, w, h, x, y, z, col, ry = 0) => { const g = new THREE.PlaneGeometry(w, h); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col) }
const MATTRON = (P, r, x, y, z, col, seg = 8, ry = 0) => { const g = new THREE.CircleGeometry(r, seg); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col) }
// nửa vòng xuyến dựng đứng nhìn từ +z (vòm cổng, quai giỏ): bán kính R, ống dày t, chân ở y — 6 × seg tam giác
const CUNG = (P, R, t, x, y, z, col, seg = 6, ry = 0) => { const g = new THREE.TorusGeometry(R, t, 3, seg, PI); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col) }
// tán nón sọc hai màu xen kẽ, hở đáy (dù, mái bạt tròn), đáy ở y0; lech = true thì mặt phẳng quay ra trước — seg tam giác
const DU = (P, r, h, x, y0, z, c1, c2, seg = 8, lech = false) => {
  const t0 = lech ? PI / seg : 0, g = colored(new THREE.ConeGeometry(r, h, seg, 1, true, t0), c1), p = g.attributes.position, c = g.attributes.color, k = new THREE.Color(c2)
  for (let i = 0; i < p.count; i += 3) {
    const a = Math.atan2(p.getX(i) + p.getX(i + 1) + p.getX(i + 2), p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2))
    if (Math.floor((a - t0 + PI * 4) / (PI * 2 / seg) + 1e-6) % 2) for (let j = 0; j < 3; j++) c.setXYZ(i + j, k.r, k.g, k.b)
  }
  g.translate(x, y0 + h / 2, z); P.push(g)
}
// đặt một cụm hình do hàm f(Q) vẽ quanh gốc toạ độ vào (x, y, z), xoay ry quanh trục đứng
const DAT = (P, f, x, z, ry = 0, y = 0) => { const Q = []; f(Q); for (const g of Q) { if (ry) g.rotateY(ry); g.translate(x, y, z); P.push(g) } }

// ── MẢNH DÙNG CHUNG CỦA CÁC TIỆM ──
// cửa tiệm áp vào mặt tường z: khung kem, cánh màu chủ đạo, ô kính, tay nắm — 38 tam giác
function cua(P, x, z, M, w = 1.2, h = 2.05) {
  BOX(P, w + 0.24, h + 0.12, 0.12, x, (h + 0.12) / 2, z + 0.03, KEM)
  BOX(P, w, h, 0.08, x, h / 2, z + 0.08, M)
  MATCN(P, w * 0.6, h * 0.4, x, h * 0.68, z + 0.125, KINH)
  BOX(P, 0.08, 0.22, 0.08, x + w * 0.34, h * 0.45, z + 0.13, VANG)
}
// cửa kính hai cánh (siêu thị, rạp): khung màu, hai tấm kính, tay nắm — 40 tam giác
function cuaDoi(P, x, z, M, w = 2.2, h = 2.2) {
  BOX(P, w + 0.24, h + 0.14, 0.12, x, (h + 0.14) / 2, z + 0.03, M)
  for (const s of [-1, 1]) { MATCN(P, w / 2 - 0.08, h - 0.1, x + s * w / 4, h / 2, z + 0.095, KINH); BOX(P, 0.07, 0.5, 0.07, x + s * 0.14, h * 0.5, z + 0.12, KL) }
}
// tủ kính trưng bày: khung, kính, bệ — 26 tam giác; (x, y) = tâm kính
function tuKinh(P, x, y, z, w, h, vien = KEM) { BOX(P, w + 0.2, h + 0.2, 0.1, x, y, z + 0.02, vien); MATCN(P, w, h, x, y, z + 0.075, KINH); BOX(P, w + 0.36, 0.1, 0.24, x, y - h / 2 - 0.13, z + 0.1, vien) }
// cửa sổ nhỏ có đố dọc — 16 tam giác
function cuaSo(P, x, y, z, w = 0.9, h = 1.1, vien = KEM) { BOX(P, w + 0.16, h + 0.16, 0.08, x, y, z + 0.02, vien); MATCN(P, w, h, x, y, z + 0.065, KINH); MATCN(P, 0.07, h, x, y, z + 0.07, vien) }
// mái hiên vải sọc: mép trên sát tường ở (y, z), rộng w, vươn d, dốc xuống ra trước; n sọc — 12 × n + 12 tam giác
function hien(P, w, d, x, y, z, M, n, c2 = KEM, a = 0.4) {
  const sw = w / n, cy = y - Math.sin(a) * d / 2, cz = z + Math.cos(a) * d / 2
  for (let i = 0; i < n; i++) HOPX(P, sw, 0.07, d, x - w / 2 + (i + 0.5) * sw, cy, cz, i % 2 ? c2 : M, a)
  BOX(P, w, 0.2, 0.05, x, y - Math.sin(a) * d - 0.07, z + Math.cos(a) * d, M)
}
const bac = (P, w, x, z) => BOX(P, w, 0.12, 0.5, x, 0.06, z + 0.25, D[3])                                   // bậc cửa
function ban(P, x, z, col = KEM, r = 0.55, h = 0.75) { CYL(P, r, r, 0.07, x, h, z, col, 6); CYL(P, 0.06, 0.1, h, x, h / 2, z, X[0], 4) }   // bàn tròn — 40
const ghe = (P, x, z, col, h = 0.45) => CYL(P, 0.22, 0.18, h, x, h / 2, z, col, 5)                            // ghế đôn — 20
function duBan(P, x, z, M, r = 1.3, h = 2.3) { CYL(P, 0.04, 0.04, h, x, h / 2, z, KL, 4); DU(P, r, 0.55, x, h - 0.2, z, M, KEM, 8); HAT(P, 0.1, x, h + 0.38, z, VANG) }   // dù che bàn — 32
function chau(P, x, z, col = LA[1], s = 1, y = 0) { CYL(P, 0.26 * s, 0.2 * s, 0.4 * s, x, y + 0.2 * s, z, G[3], 5); BALL(P, 0.36 * s, x, y + 0.66 * s, z, col) }   // chậu cây — 40
function bangA(P, x, z) { for (const s of [-1, 1]) HOPX(P, 0.8, 1.1, 0.06, x, 0.55, z + s * 0.17, DEN, -s * 0.28) }   // bảng chữ A để trống — 24
function gheBang(P, x, z, w = 1.6, col = G[3], ry = 0) { DAT(P, (Q) => { BOX(Q, w, 0.1, 0.45, 0, 0.45, 0, col); for (const s of [-1, 1]) BOX(Q, 0.1, 0.42, 0.4, s * (w / 2 - 0.2), 0.21, 0, G[1]) }, x, z, ry) }   // ghế băng — 36

export const DANH_MUC = []
const them = (m) => DANH_MUC.push(m)

// ═════════════════════════ ĂN UỐNG ═════════════════════════

// Tiệm bánh: nhà thấp mái ngói dốc có ống khói nhả khói, ổ bánh mì to nằm trên giá gỗ trước mái.
them({
  ma: 'ch-tiem-banh', ten: 'Tiệm bánh', nhom: 'an-uong', rong: 10, sau: 10,
  chan: [[-3.8, 3.8, -4.5, 0.8], [2.4, 4.4, 2.5, 3.9]],
  diem: [{ x: -2.2, z: 2.4, nhan: 'vao' }, { x: 3.4, z: 4.4, nhan: 'ngoi' }],
  ve: (P, o) => {
    const M = mauCh(o), TG = '#f8e3c0', zf = 0.8, W = 7.4, Ds = 5.2, H = 3.0, zc = zf - Ds / 2
    TAM(P, 9.6, 4.2, 0, 0.07, 2.8, GACH[0])
    BOX(P, W, H, Ds, 0, H / 2, zc, TG); BOX(P, W + 0.12, 0.5, Ds + 0.12, 0, 0.25, zc, G[3])
    MAIX(P, W + 0.7, 2.3, Ds + 0.9, 0, H, zc, NGOI)
    BOX(P, 0.7, 1.7, 0.7, -2.5, H + 1.75, zc - 0.7, G[3]); BOX(P, 0.9, 0.16, 0.9, -2.5, H + 2.66, zc - 0.7, D[0])   // ống khói
    BALL(P, 0.34, -2.4, H + 3.15, zc - 0.7, KEM); BALL(P, 0.25, -2.05, H + 3.7, zc - 0.65, KEM)
    cua(P, -2.2, zf, M); bac(P, 1.6, -2.2, zf)
    tuKinh(P, 1.3, 1.6, zf, 3.6, 1.5)
    const BANH_M = ['#d99a4e', '#f2c79b', '#e8a85c', '#ffd9a0']
    for (let i = 0; i < 4; i++) BOX(P, 0.55, 0.3, 0.22, 0.1 + i * 0.8, 1.05, zf + 0.16, BANH_M[i])       // bánh bày trong tủ
    hien(P, W - 0.4, 0.95, 0, 2.85, zf, M, 7)
    const bx = 0.6, by = 4.25, bz = 0.15                                                                  // biển: ổ bánh mì to trên giá gỗ
    BOX(P, 3.3, 0.14, 1.3, bx, by, bz, G[3]); for (const s of [-1, 1]) BOX(P, 0.14, 0.95, 0.14, bx + s * 1.3, by - 0.5, bz + 0.5, G[1])
    BALL(P, 1, bx, by + 0.72, bz, '#d99a4e', 1.55, 0.72, 0.8)
    for (const dx of [-0.8, 0, 0.8]) BOX(P, 0.2, 0.12, 0.9, bx + dx, by + 0.72 + 0.72 * Math.sqrt(1 - (dx / 1.55) ** 2) - 0.09, bz + 0.12, '#f6dfae', 0.5)
    ban(P, 3.4, 3.2, KEM); ghe(P, 2.7, 3.2, M); ghe(P, 4.1, 3.2, M)
    chau(P, -3.3, 1.25); chau(P, -1.1, 1.25, T[0]); bangA(P, -3.9, 3.1)
  },
})

// Quán trà sữa: khối nhà cao hẹp mái bằng, cánh quầy thấp bên phải bán ra ngoài, cốc trà sữa to có ống hút và trân châu trên mái.
them({
  ma: 'ch-tra-sua', ten: 'Quán trà sữa', nhom: 'an-uong', rong: 10, sau: 10,
  chan: [[-4.25, 1.5, -4.05, 0.6], [1.5, 4.25, -2.65, 1.3], [-1.6, -0.2, 2.6, 4.0]],
  diem: [{ x: -3.0, z: 2.1, nhan: 'vao' }, { x: 2.85, z: 2.5, nhan: 'quay' }, { x: -0.9, z: 4.5, nhan: 'ngoi' }],
  ve: (P, o) => {
    const M = mauCh(o), TG = '#fdf1dc', zf = 0.6, W = 5.7, Ds = 4.6, H = 5.4, cx = -1.35, zc = zf - Ds / 2
    TAM(P, 9.6, 4.4, 0, 0.07, 2.7, GACH[1])
    BOX(P, W, H, Ds, cx, H / 2, zc, TG); BOX(P, W + 0.3, 0.3, Ds + 0.3, cx, H + 0.15, zc, M)             // thân + gờ mái màu
    BOX(P, W, 0.45, 0.08, cx, 2.8, zf + 0.04, M)
    cua(P, -3.0, zf, M); BOX(P, 1.7, 0.1, 0.8, -3.0, 2.35, zf + 0.4, M)
    MATTRON(P, 0.95, -0.4, 1.45, zf + 0.03, KINH, 8); VONG(P, 0.98, 0.09, -0.4, 1.45, zf + 0.03, KEM, 8)  // cửa sổ tròn
    tuKinh(P, cx, 4.05, zf, 4.0, 1.2)
    const wx = 2.85, wW = 2.7, wH = 2.8, wD = 3.2, wz = zf - wD / 2                                       // cánh quầy
    BOX(P, wW, wH, wD, wx, wH / 2, wz, nhat(M, 0.55)); BOX(P, wW + 0.2, 0.18, wD + 0.2, wx, wH + 0.09, wz, KEM)
    MATCN(P, 1.9, 1.1, wx, 1.8, zf + 0.02, TOI); BOX(P, 2.3, 0.12, 0.7, wx, 1.15, zf + 0.33, KEM)
    hien(P, wW, 0.8, wx, 2.75, zf, M, 4)
    for (const [dx, c] of [[-0.6, T[0]], [0, '#f3d9bb'], [0.6, T[3]]]) CYL(P, 0.14, 0.1, 0.34, wx + dx, 1.38, zf + 0.42, c, 5)
    chau(P, wx - 0.6, wz - 0.5, LA[1], 1.2, wH + 0.18); chau(P, wx + 0.6, wz - 0.9, LA[3], 1, wH + 0.18)
    const ux = cx + 0.4, uz = zc + 0.5, y0 = H + 0.3                                                      // biển: cốc trà sữa to
    CYL(P, 1.15, 0.8, 2.3, ux, y0 + 1.15, uz, '#f3d9bb', 8); CYL(P, 1.09, 1.0, 0.6, ux, y0 + 1.35, uz, M, 8)
    VOM(P, 1.18, ux, y0 + 2.3, uz, KEM, 8, 0.5)
    THANH(P, [ux + 0.15, y0 + 2.3, uz], [ux + 0.85, y0 + 4.0, uz + 0.15], 0.2, M)
    for (const a of [-1.0, -0.35, 0.35, 1.0]) HAT(P, 0.19, ux + 0.84 * Math.sin(a), y0 + 0.35, uz + 0.84 * Math.cos(a), DEN)
    for (const a of [-0.65, 0, 0.65]) HAT(P, 0.19, ux + 0.9 * Math.sin(a), y0 + 0.78, uz + 0.9 * Math.cos(a), DEN)
    ban(P, -0.9, 3.3, KEM, 0.5, 1.05); ghe(P, -1.55, 3.3, M, 0.7); ghe(P, -0.25, 3.3, M, 0.7); duBan(P, -0.9, 3.3, M, 1.35, 2.6)
    bangA(P, -4.2, 2.6)
  },
})

// Quán phở: nhà thấp mái lệch dốc ra trước, bếp nấu có nồi nước dùng bốc khói ngoài hiên, bàn ghế thấp, bát phở to có đũa trên mái.
const banDai = (P, x, z, M, w = 1.5) => {
  BOX(P, w, 0.08, 0.75, x, 0.62, z, G[3]); for (const s of [-1, 1]) BOX(P, 0.1, 0.58, 0.6, x + s * (w / 2 - 0.2), 0.29, z, G[1])
  for (const [sx, sz, c] of [[-1, -1, M], [1, -1, T[1]], [-1, 1, T[2]], [1, 1, M]]) BOX(P, 0.32, 0.4, 0.32, x + sx * w * 0.27, 0.2, z + sz * 0.62, c)
  for (const s of [-1, 1]) CYL(P, 0.17, 0.1, 0.13, x + s * w * 0.24, 0.73, z, KEM, 5)
}
them({
  ma: 'ch-quan-pho', ten: 'Quán phở', nhom: 'an-uong', rong: 10, sau: 10,
  chan: [[-4.1, 4.1, -4.7, -0.4], [1.8, 4.0, 1.1, 2.1], [-0.8, 1.2, 2.4, 4.0], [-4.6, -3.2, 2.4, 4.0]],
  diem: [{ x: -2.2, z: 1.0, nhan: 'vao' }, { x: 2.9, z: 2.9, nhan: 'quay' }, { x: 0.2, z: 4.5, nhan: 'ngoi' }],
  ve: (P, o) => {
    const M = mauCh(o), TG = '#f6dcae', zf = -0.4, W = 8.0, Ds = 4.2, H = 3.2, zc = zf - Ds / 2
    TAM(P, 9.6, 5.2, 0, 0.07, 2.3, GACH[0])
    BOX(P, W, H, Ds, 0, H / 2, zc, TG); BOX(P, W + 0.1, 0.6, Ds + 0.1, 0, 0.3, zc, toi(TG, 0.18))
    LECH(P, W + 0.6, Ds + 0.8, 1.5, 0.3, 0, H, zc, NGOI)
    cua(P, -2.2, zf, M)
    MATCN(P, 3.0, 1.2, 1.6, 1.85, zf + 0.02, TOI); BOX(P, 3.3, 0.14, 0.5, 1.6, 1.18, zf + 0.25, G[2])    // ô cửa bếp + bệ
    hien(P, W, 1.2, 0, 3.0, zf, M, 8)
    BOX(P, 2.0, 0.95, 0.9, 2.9, 0.475, 1.6, KL); BOX(P, 2.1, 0.08, 1.0, 2.9, 0.99, 1.6, G[3])            // bếp nấu ngoài hiên
    CYL(P, 0.52, 0.46, 0.7, 2.45, 1.38, 1.6, X[2], 8); DIA(P, 0.46, 2.45, 1.74, 1.6, '#e9c46a', 8)
    BALL(P, 0.22, 2.5, 2.1, 1.55, KEM); BALL(P, 0.16, 2.7, 2.5, 1.6, KEM)
    for (let i = 0; i < 3; i++) CYL(P, 0.2, 0.12, 0.1, 3.45, 1.08 + i * 0.1, 1.6, KEM, 6)
    banDai(P, 0.2, 3.2, M); banDai(P, -3.9, 3.2, M, 1.2)
    const bz = -2.2, by = 4.85                                                                            // biển: bát phở to
    BOX(P, 1.7, 1.3, 1.7, 0, by - 0.65, bz, toi(NGOI, 0.25))
    CYL(P, 1.6, 0.8, 1.0, 0, by + 0.5, bz, KEM, 8); CYL(P, 1.63, 1.43, 0.25, 0, by + 0.8, bz, M, 8)
    DIA(P, 1.5, 0, by + 1.01, bz, '#f6e2a0', 8)
    for (const [dx, dz] of [[-0.6, 0.3], [0.1, 0.5], [0.6, -0.2]]) BOX(P, 0.6, 0.08, 0.4, dx, by + 1.05, bz + dz, '#b5654a', dx)
    for (const [dx, dz] of [[-0.2, -0.5], [0.7, 0.6], [-0.8, -0.3], [0.2, 0.0]]) HAT(P, 0.14, dx, by + 1.08, bz + dz, LA[2])
    THANH(P, [0.5, by + 1.0, bz - 0.1], [2.1, by + 2.3, bz - 0.5], 0.11, G[1]); THANH(P, [0.3, by + 1.0, bz + 0.2], [1.9, by + 2.3, bz - 0.1], 0.11, G[1])
    BALL(P, 0.34, -0.5, by + 1.9, bz, KEM); BALL(P, 0.26, -0.2, by + 2.55, bz, KEM)
  },
})

// Tiệm kem: quầy tám cạnh mái bạt sọc hình nón, cây kem ốc quế to cắm trên đỉnh mái.
them({
  ma: 'ch-tiem-kem', ten: 'Tiệm kem', nhom: 'an-uong', rong: 8, sau: 8,
  chan: [[-2.3, 2.3, -3.3, 1.7], [1.9, 3.3, 1.9, 3.3], [-3.75, -2.05, 2.9, 3.5]],
  diem: [{ x: -2.7, z: 1.7, nhan: 'vao' }, { x: 0, z: 2.7, nhan: 'quay' }, { x: 2.6, z: 3.7, nhan: 'ngoi' }],
  ve: (P, o) => {
    const M = mauCh(o), kz = -1.0, R = 2.3, A = R * Math.cos(PI / 8), H = 2.8, c45 = Math.SQRT1_2
    TAM(P, 7.6, 7.6, 0, 0.07, 0, GACH[1])
    TRUP(P, R, R, H, 0, 0, kz, KEM, 8); TRUP(P, R + 0.05, R + 0.05, 0.7, 0, 0, kz, nhat(M, 0.3), 8)       // thân + chân tường màu
    DU(P, 2.9, 1.3, 0, H, kz, M, KEM, 8, true); TRUP(P, 2.9, 2.9, 0.22, 0, H - 0.2, kz, M, 8)             // mái bạt sọc + diềm
    MATCN(P, 1.5, 1.05, 0, 1.75, kz + A + 0.02, TOI); BOX(P, 1.9, 0.12, 0.6, 0, 1.12, kz + A + 0.28, KEM) // ô quầy
    for (const [dx, c] of [[-0.55, '#ffb7c5'], [0, '#f6e2a0'], [0.55, '#bfe8d2']]) { GAI(P, [dx, 1.5, kz + A + 0.35], [dx, 1.18, kz + A + 0.35], 0.11, '#e0a95f', 5); HAT(P, 0.15, dx, 1.58, kz + A + 0.35, c) }
    DAT(P, (Q) => cua(Q, 0, 0, M, 1.0, 1.95), -A * c45, kz + A * c45, -PI / 4)                            // cửa ở mặt chéo trái
    DAT(P, (Q) => tuKinh(Q, 0, 1.6, 0, 1.2, 1.1), A * c45, kz + A * c45, PI / 4)
    const y1 = H + 1.3                                                                                    // biển: cây kem ốc quế
    GAI(P, [0, y1 + 2.0, kz], [0, y1, kz], 0.85, '#e0a95f', 8)
    BALL(P, 0.98, 0, y1 + 2.35, kz, '#ffb7c5'); BALL(P, 0.78, 0.08, y1 + 3.45, kz, '#bfe8d2'); HAT(P, 0.22, 0.1, y1 + 4.3, kz, '#e5484d')
    THANH(P, [0.5, y1 + 3.5, kz], [1.2, y1 + 4.5, kz + 0.1], 0.14, '#d99a4e')
    ban(P, 2.6, 2.6, KEM); ghe(P, 2.05, 2.2, M); ghe(P, 3.15, 2.95, T[6]); duBan(P, 2.6, 2.6, M, 1.2)
    gheBang(P, -2.9, 3.2, 1.6, G[3]); chau(P, 1.5, 1.75, T[0]); chau(P, -3.3, -0.6)
  },
})

// Quán nước vỉa hè: không có nhà — xe đẩy bán nước có mái bạt, cốc nước chanh to trên nóc xe, hai bộ bàn ghế nhựa thấp dưới dù lớn.
const boBanDu = (P, x, z, M, c2) => {
  BOX(P, 0.7, 0.08, 0.7, x, 0.5, z, KEM); BOX(P, 0.12, 0.48, 0.12, x, 0.24, z, X[2])
  for (const [dx, dz, c] of [[-0.75, 0, M], [0.75, 0, c2], [0, 0.75, c2], [0, -0.75, M]]) BOX(P, 0.3, 0.36, 0.3, x + dx, 0.18, z + dz, c)
  CYL(P, 0.05, 0.05, 2.75, x + 0.42, 1.375, z - 0.42, KL, 4); BOX(P, 0.4, 0.14, 0.4, x + 0.42, 0.07, z - 0.42, X[0])
  DU(P, 1.7, 0.6, x + 0.42, 2.5, z - 0.42, M, KEM, 8); HAT(P, 0.11, x + 0.42, 3.15, z - 0.42, VANG)
  CYL(P, 0.09, 0.07, 0.2, x - 0.15, 0.64, z + 0.1, T[1], 5); CYL(P, 0.09, 0.07, 0.2, x + 0.15, 0.64, z - 0.12, T[3], 5)
}
them({
  ma: 'ch-quan-nuoc', ten: 'Quán nước vỉa hè', nhom: 'an-uong', rong: 8, sau: 8,
  chan: [[-3.4, -0.4, -2.9, -1.3], [0.8, 3.0, -1.7, 0.5], [-2.5, -0.3, 1.2, 3.4], [0.0, 1.0, -3.1, -2.3]],
  diem: [{ x: -1.9, z: -0.5, nhan: 'quay' }, { x: 1.2, z: 3.7, nhan: 'vao' }, { x: 3.4, z: 0.9, nhan: 'ngoi' }],
  ve: (P, o) => {
    const M = mauCh(o), cx = -1.9, cz = -2.1
    TAM(P, 7.6, 7.6, 0, 0.07, 0, GACH[0])
    BOX(P, 2.6, 0.8, 1.2, cx, 0.75, cz, M); BOX(P, 2.8, 0.1, 1.4, cx, 1.2, cz, G[3])                     // thùng xe + mặt quầy
    for (const s of [-1, 1]) BANH(P, 0.34, 0.12, cx + s * 1.38, 0.34, cz + 0.15, DEN, 8)
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) BOX(P, 0.08, 1.75, 0.08, cx + sx * 1.25, 2.1, cz + sz * 0.55, KL)
    for (let i = 0; i < 5; i++) BOX(P, 0.6, 0.08, 1.8, cx - 1.2 + i * 0.6, 3.0, cz, i % 2 ? KEM : M)      // mái bạt sọc
    BOX(P, 3.0, 0.22, 0.05, cx, 2.87, cz + 0.9, M)
    for (let i = 0; i < 3; i++) { CYL(P, 0.2, 0.2, 0.5, cx - 0.85 + i * 0.5, 1.5, cz + 0.25, ['#ffb703', '#7ccf8a', '#ff8fab'][i], 6); HAT(P, 0.16, cx - 0.85 + i * 0.5, 1.8, cz + 0.25, KEM, 1, 0.5, 1) }   // bình nước
    for (let i = 0; i < 3; i++) CYL(P, 0.12, 0.09, 0.1, cx + 0.9, 1.3 + i * 0.1, cz + 0.25, KEM, 5)
    const gy = 3.05                                                                                       // biển: cốc nước chanh to
    CYL(P, 0.66, 0.46, 1.35, cx, gy + 0.675, cz, '#ffe08a', 8); CYL(P, 0.68, 0.64, 0.14, cx, gy + 1.3, cz, KEM, 8)
    TRUN(P, 0.42, 0.09, cx + 0.56, gy + 1.5, cz + 0.2, '#ffd23f', 8, 'z'); MATTRON(P, 0.3, cx + 0.56, gy + 1.5, cz + 0.25, '#fff2b3', 8)   // lát chanh
    THANH(P, [cx - 0.1, gy + 1.2, cz], [cx - 0.6, gy + 2.3, cz + 0.1], 0.12, T[0])
    boBanDu(P, 1.5, -0.2, M, T[2]); boBanDu(P, -1.8, 2.7, M, T[6])
    BOX(P, 0.9, 0.55, 0.6, 0.5, 0.275, -2.7, '#6fb7e9'); BOX(P, 0.96, 0.1, 0.66, 0.5, 0.6, -2.7, KEM)    // thùng đá
    BOX(P, 0.7, 0.35, 0.5, 2.9, 0.175, -2.9, G[2]); for (const [dx, dz] of [[-0.18, -0.1], [0.18, -0.1], [-0.18, 0.12], [0.18, 0.12]]) HAT(P, 0.1, 2.9 + dx, 0.45, -2.9 + dz, LA[1], 1, 1.6, 1)   // két chai
    bangA(P, 3.2, 3.0)
  },
})

// ═════════════════════════ MUA SẮM ═════════════════════════

// quyển sách to: bìa màu, ruột kem. Đứng thì gáy quay ra trước (+z), rz nghiêng sang bên; nam = true thì nằm, gáy ở bên trái — 48 tam giác
function sach(P, x, y0, z, w, h, d, col, rz = 0, nam = false) {
  const Q = []
  if (nam) { BOX(Q, w - 0.08, h - 0.14, d - 0.1, 0.04, h / 2, 0.02, KEM); for (const y of [0.04, h - 0.04]) BOX(Q, w, 0.08, d, 0, y, 0, col); BOX(Q, 0.08, h, d, -w / 2 + 0.04, h / 2, 0, col) }
  else { BOX(Q, w - 0.14, h - 0.12, d - 0.08, 0, h / 2, -0.04, KEM); for (const s of [-1, 1]) BOX(Q, 0.08, h, d, s * (w / 2 - 0.04), h / 2, 0, col); BOX(Q, w, h, 0.08, 0, h / 2, d / 2 - 0.04, col) }
  for (const g of Q) { if (rz) g.rotateZ(rz); g.translate(x, y0 + Math.abs(Math.sin(rz)) * w / 2, z); P.push(g) }
}
// Hiệu sách: nhà hai tầng đầu hồi quay ra phố có ô cửa lồi, chái thấp bên trái, trên nóc chái là hàng sách to dựng như trên giá.
them({
  ma: 'ch-hieu-sach', ten: 'Hiệu sách', nhom: 'mua-sam', rong: 10, sau: 10,
  chan: [[-4.25, 4.25, -4.2, 0.9], [1.5, 3.9, 0.9, 1.6], [2.0, 4.0, 2.5, 3.4], [-3.9, -2.1, 2.3, 2.9]],
  diem: [{ x: 0, z: 2.3, nhan: 'vao' }, { x: -3.0, z: 3.5, nhan: 'ngoi' }],
  ve: (P, o) => {
    const M = mauCh(o), TG = '#f3e6c8', zf = 0.9, cx = 1.4, W = 5.6, Ds = 5.0, H = 5.2, zc = zf - Ds / 2
    TAM(P, 9.6, 4.1, 0, 0.07, 2.9, GACH[1])
    BOX(P, W, H, Ds, cx, H / 2, zc, TG); BOX(P, W + 0.1, 0.5, Ds + 0.1, cx, 0.25, zc, G[1])
    GABLE(P, W + 0.5, 2.0, Ds + 0.5, cx, H, zc, '#58606f')
    MATTRON(P, 0.5, cx, H + 0.75, zf + 0.27, KINH, 8); VONG(P, 0.52, 0.07, cx, H + 0.75, zf + 0.27, KEM, 8)
    BOX(P, W, 0.16, 0.1, cx, 2.75, zf + 0.04, G[1])
    cua(P, 0, zf, M); bac(P, 1.6, 0, zf)
    BOX(P, 2.2, 1.9, 0.6, 2.7, 1.45, zf + 0.3, KEM); MATCN(P, 1.8, 1.4, 2.7, 1.55, zf + 0.61, KINH)       // ô cửa lồi
    for (const s of [-1, 1]) MATCN(P, 0.4, 1.4, 2.7 + s * 1.11, 1.55, zf + 0.3, KINH, s * PI / 2)
    LECH(P, 2.5, 0.85, 0.5, 0.1, 2.7, 2.4, zf + 0.33, M)
    for (let i = 0; i < 5; i++) BOX(P, 0.22, 0.5, 0.06, 2.0 + i * 0.35, 1.2, zf + 0.64, T[(i * 3 + 1) % T.length])
    cuaSo(P, 0.3, 3.95, zf, 1.0, 1.3); cuaSo(P, 2.6, 3.95, zf, 1.0, 1.3)
    const ax = -2.8, aw = 2.8, ah = 3.0, ad = 4.4, az = zf - ad / 2                                       // chái bên trái
    BOX(P, aw, ah, ad, ax, ah / 2, az, nhat(M, 0.6)); BOX(P, aw + 0.2, 0.16, ad + 0.2, ax, ah + 0.08, az, G[1])
    tuKinh(P, ax, 1.55, zf, 2.0, 1.5); hien(P, aw, 0.8, ax, 2.8, zf, M, 4)
    for (let i = 0; i < 4; i++) BOX(P, 0.3, 0.55, 0.1, ax - 0.68 + i * 0.45, 1.1, zf + 0.14, T[(i * 2 + 2) % T.length])
    const sy = ah + 0.16, sz = az + 0.5                                                                   // biển: hàng sách to
    sach(P, -3.7, sy, sz, 0.6, 2.5, 1.9, T[2]); sach(P, -3.05, sy, sz, 0.55, 2.05, 1.8, T[5]); sach(P, -2.4, sy, sz, 0.6, 2.3, 1.9, T[3]); sach(P, -1.9, sy, sz, 0.5, 2.2, 1.8, M, -0.2)
    BOX(P, 1.7, 0.7, 0.7, 3.0, 0.65, 2.95, G[2]); for (const s of [-1, 1]) BANH(P, 0.3, 0.1, 3.0 + s * 0.9, 0.3, 2.95, DEN, 8)   // xe sách
    for (let i = 0; i < 6; i++) BOX(P, 0.2, 0.42, 0.5, 2.35 + i * 0.26, 1.21, 2.95, T[(i * 3) % T.length])
    gheBang(P, -3.0, 2.6); CYL(P, 0.05, 0.07, 2.6, -1.6, 1.3, 2.6, X[0], 4); BALL(P, 0.24, -1.6, 2.75, 2.6, MAU.denVang)
  },
})

// Cửa hàng quần áo: hai cánh thấp kẹp khối giữa cao, áo phông to treo móc dựng trên mái khối giữa; hai ma-nơ-canh trước tủ kính, giá treo áo ngoài hiên.
const AO = [[-0.55, -0.9], [0.55, -0.9], [0.55, 0.25], [0.8, 0.05], [1.1, 0.45], [0.55, 0.9], [0.25, 0.9], [0, 0.72], [-0.25, 0.9], [-0.55, 0.9], [-1.1, 0.45], [-0.8, 0.05], [-0.55, 0.25]]
const maNoCanh = (P, x, z, c, vay) => {
  BOX(P, 1.0, 0.2, 0.7, x, 0.1, z, KEM); CYL(P, 0.04, 0.04, 0.5, x, 0.45, z, KL, 4)
  if (vay) CYL(P, 0.2, 0.44, 0.75, x, 1.0, z, c, 6); else for (const s of [-1, 1]) BOX(P, 0.17, 0.75, 0.2, x + s * 0.11, 1.0, z, '#5a6b8c')
  BOX(P, 0.44, 0.55, 0.26, x, 1.62, z, vay ? c : T[2]); HAT(P, 0.12, x, 2.0, z, KEM)
}
them({
  ma: 'ch-quan-ao', ten: 'Cửa hàng quần áo', nhom: 'mua-sam', rong: 10, sau: 10,
  chan: [[-4.25, 4.25, -4.45, 0.72], [-3.8, -2.6, 0.72, 1.75], [2.6, 3.8, 0.72, 1.75], [-4.6, -2.3, 2.7, 3.45]],
  diem: [{ x: 0, z: 2.3, nhan: 'vao' }],
  ve: (P, o) => {
    const M = mauCh(o), zf = 0.7, W = 8.2, Ds = 5.0, H = 3.5, zc = zf - Ds / 2, HC = 4.6, dg = Ds - 0.8
    TAM(P, 9.6, 4.3, 0, 0.07, 2.8, GACH[1])
    BOX(P, W, H, Ds, 0, H / 2, zc, nhat(M, 0.62)); BOX(P, W + 0.24, 0.26, Ds + 0.24, 0, H + 0.13, zc, KEM)   // hai cánh thấp
    BOX(P, 4.6, HC, dg, 0, HC / 2, zc + 0.42, KEM); BOX(P, 4.8, 0.26, dg + 0.2, 0, HC + 0.13, zc + 0.42, toi(KEM, 0.16))   // khối giữa cao
    tuKinh(P, 0, 3.85, zf + 0.02, 2.6, 1.3, M)
    const ay = HC + 2.3, az = zf - 0.7                                                                    // biển: áo phông to treo trên móc
    DUN(P, AO.map((p) => [p[0] * 1.7, p[1] * 1.7]), 0.3, 0, ay, az, M)
    for (const y of [0.15, -0.4]) BOX(P, 1.78, 0.24, 0.34, 0, ay + y, az, KEM)
    for (const k of [-1, 1]) BOX(P, 0.14, 0.9, 0.14, k * 0.6, HC + 0.6, az, KL)
    CUNG(P, 0.24, 0.07, 0, ay + 1.5, az, KL, 5)
    cua(P, 0, zf + 0.02, M, 1.4, 2.25); BOX(P, 3.0, 0.14, 0.9, 0, 2.6, zf + 0.47, M)
    for (const s of [-1, 1]) { tuKinh(P, s * 3.2, 1.6, zf, 1.5, 2.0); maNoCanh(P, s * 3.2, zf + 0.55, M, s < 0) }
    for (const x of [-4.4, -2.5]) for (const s of [-1, 1]) THANH(P, [x, 0, 3.05 + s * 0.3], [x, 1.6, 3.05], 0.07, KL)   // giá treo áo
    THANH(P, [-4.4, 1.6, 3.05], [-2.5, 1.6, 3.05], 0.07, KL)
    for (let i = 0; i < 4; i++) BOX(P, 0.07, 0.75, 0.42, -4.05 + i * 0.4, 1.15, 3.05, T[(i * 3 + 4) % T.length])
    chau(P, -1.3, 1.2); chau(P, 1.3, 1.2)
  },
})

// Tiệm đồ chơi: ghép như bộ xếp hình — khối vuông, khối tam giác vàng, tháp tròn mái nón sọc gắn sao, cổng vòm xanh; gấu bông to ngồi trên mái.
function gau(P, x, y0, z, s = 1, col = G[3]) {
  const b = (r, dx, dy, dz, c = col, sx = 1, sy = 1, sz = 1) => BALL(P, r * s, x + dx * s, y0 + dy * s, z + dz * s, c, sx, sy, sz)
  b(0.8, 0, 0.75, 0, col, 1, 1.05, 0.9); b(0.62, 0, 1.85, 0.05)
  b(0.22, -0.48, 2.38, 0); b(0.22, 0.48, 2.38, 0); b(0.26, 0, 1.72, 0.52, KEM, 1, 0.8, 0.8)
  b(0.3, -0.82, 1.05, 0.2); b(0.3, 0.82, 1.05, 0.2); b(0.36, -0.5, 0.3, 0.7); b(0.36, 0.5, 0.3, 0.7)
  for (const dx of [-0.24, 0.24]) HAT(P, 0.08 * s, x + dx * s, y0 + 2.0 * s, z + 0.6 * s, DEN)
  HAT(P, 0.09 * s, x, y0 + 1.8 * s, z + 0.76 * s, DEN)
}
them({
  ma: 'ch-do-choi', ten: 'Tiệm đồ chơi', nhom: 'mua-sam', rong: 10, sau: 10,
  chan: [[-4.1, 0.9, -3.8, 0.8], [0.9, 4.3, -2.9, 0.5], [-3.7, -3.0, 0.8, 1.6], [-1.8, -1.1, 0.8, 1.6], [1.6, 4.2, 2.2, 3.7]],
  diem: [{ x: -2.4, z: 2.5, nhan: 'vao' }],
  ve: (P, o) => {
    const M = mauCh(o), zf = 0.8, cx = -1.6, W = 5.0, Ds = 4.6, H = 3.4, zc = zf - Ds / 2, dx = -2.4, XANH = '#7ccf8a', VG = '#ffd23f', LAM = '#8fc7ee'
    TAM(P, 9.6, 4.2, 0, 0.07, 2.8, GACH[0])
    BOX(P, W, H, Ds, cx, H / 2, zc, nhat(M, 0.5)); BOX(P, W + 0.16, 0.2, Ds + 0.16, cx, H + 0.1, zc, KEM)   // khối vuông
    MAIX(P, 3.0, 1.5, 2.4, cx - 0.7, H + 0.2, zc - 0.9, VG)                                               // khối tam giác
    TRUP(P, 1.5, 1.5, 5.2, 2.6, 0, -1.2, LAM, 8); DU(P, 1.95, 2.0, 2.6, 5.2, -1.2, M, nhat(M, 0.45), 8, true)   // tháp tròn
    CYL(P, 0.05, 0.05, 0.6, 2.6, 7.4, -1.2, KL, 4); DUN(P, SAO(0.5), 0.14, 2.6, 7.95, -1.2, VANG)
    for (const y of [1.7, 3.9]) { MATTRON(P, 0.38, 2.6, y, -1.2 + 1.5 * Math.cos(PI / 8) + 0.02, KINH, 8); VONG(P, 0.4, 0.06, 2.6, y, -1.2 + 1.5 * Math.cos(PI / 8) + 0.02, KEM, 8) }
    cua(P, dx, zf, M, 1.2, 2.0)
    for (const s of [-1, 1]) BOX(P, 0.5, 2.2, 0.7, dx + s * 0.95, 1.1, zf + 0.4, XANH)                    // cổng vòm
    CUNG(P, 0.95, 0.3, dx, 2.2, zf + 0.4, XANH, 6)
    MATTRON(P, 0.75, -0.1, 1.9, zf + 0.02, KINH, 8); VONG(P, 0.78, 0.09, -0.1, 1.9, zf + 0.02, KEM, 8)
    gau(P, cx + 1.1, H + 0.2, zc + 1.3, 1.0)                                                              // biển: gấu bông to
    for (const [bx, by, c] of [[2.3, 0.3, T[0]], [2.95, 0.3, T[2]], [2.62, 0.9, T[7]]]) { BOX(P, 0.6, 0.6, 0.6, bx, by, 2.8, c); MATCN(P, 0.38, 0.38, bx, by, 3.105, KEM) }   // khối xếp hình
    BALL(P, 0.45, 3.7, 0.45, 3.2, T[8]); HAT(P, 0.2, 3.7, 0.88, 3.2, KEM, 1, 0.4, 1)
    THANH(P, [-3.9, 0, 2.3], [-3.9, 2.5, 2.3], 0.07, KL)                                                  // chùm bóng bay
    for (const [bx, by, c] of [[-4.15, 2.75, T[0]], [-3.7, 3.0, T[2]], [-3.95, 3.4, T[7]]]) BALL(P, 0.34, bx, by, 2.3, c, 1, 1.2, 1)
  },
})

// Tiệm hoa: nhà nhỏ mái xanh có nhà kính áp bên phải, bậc bày xô hoa trước cửa, bông hoa to mọc trên nóc.
function hoaTo(P, x, y, z, s, M) {   // bông hoa to mặt hướng ra trước, hơi ngửa lên — 128 tam giác
  const Q = []
  TRUN(Q, 0.45 * s, 0.22 * s, 0, 0, 0.05 * s, VANG, 8, 'z')
  for (let i = 0; i < 8; i++) { const a = i * PI / 4; HOPX(Q, 0.46 * s, 0.85 * s, 0.1 * s, Math.sin(a) * 0.82 * s, Math.cos(a) * 0.82 * s, 0, i % 2 ? nhat(M, 0.4) : M, 0, -a) }
  for (const g of Q) { g.rotateX(-0.45); g.translate(x, y, z); P.push(g) }
}
them({
  ma: 'ch-tiem-hoa', ten: 'Tiệm hoa', nhom: 'mua-sam', rong: 10, sau: 10,
  chan: [[-3.95, 1.5, -3.8, 0.4], [1.5, 4.35, -3.0, 0.4], [-1.5, 1.5, 1.3, 2.45]],
  diem: [{ x: -2.6, z: 1.9, nhan: 'vao' }, { x: 0, z: 3.3, nhan: 'quay' }],
  ve: (P, o) => {
    const M = mauCh(o), TG = '#fbf4e6', zf = 0.4, cx = -1.2, W = 5.4, Ds = 4.2, H = 2.8, zc = zf - Ds / 2
    TAM(P, 9.6, 4.5, 0, 0.07, 2.6, GACH[1])
    BOX(P, W, H, Ds, cx, H / 2, zc, TG); BOX(P, W + 0.1, 0.5, Ds + 0.1, cx, 0.25, zc, D[1])
    MAIX(P, W + 0.6, 1.9, Ds + 0.8, cx, H, zc, '#4f7f5a')
    cua(P, -2.6, zf, M); cuaSo(P, -0.3, 1.6, zf, 1.5, 1.2)
    BOX(P, 1.8, 0.25, 0.3, -0.3, 0.85, zf + 0.17, G[2]); for (let i = 0; i < 4; i++) HAT(P, 0.17, -0.9 + i * 0.4, 1.07, zf + 0.17, T[(i * 3) % T.length])   // bồn hoa cửa sổ
    hien(P, W - 0.2, 0.8, cx, 2.65, zf, M, 5)
    const gx = 2.9, gw = 2.8, gd = 3.4, gz = zf - gd / 2                                                  // nhà kính
    BOX(P, gw, 0.7, gd, gx, 0.35, gz, D[3]); BOX(P, gw - 0.1, 1.4, gd - 0.1, gx, 1.4, gz, KINH)
    DUN(P, [[-gw / 2, 0], [gw / 2, 0], [gw / 2, 0.3], [-gw / 2, 1.3]], gd, gx, 2.1, gz, nhat(KINH, 0.35))
    for (const x of [-1.38, -0.46, 0.46, 1.38]) BOX(P, 0.08, 1.45, 0.08, gx + x, 1.4, zf + 0.0, KEM)
    BOX(P, gw, 0.1, 0.1, gx, 2.1, zf, KEM); BALL(P, 0.45, gx - 0.4, 2.75, gz + 0.3, LA[1]); BALL(P, 0.35, gx + 0.5, 2.5, gz - 0.6, LA[3])
    BOX(P, 2.8, 0.35, 0.5, 0, 0.175, 2.15, G[3]); BOX(P, 2.8, 0.7, 0.5, 0, 0.35, 1.6, G[2])                // bậc bày hoa
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const x = -1.05 + i * 0.7, y = j ? 0.7 : 0.35, z = j ? 1.6 : 2.15; BOX(P, 0.36, 0.3, 0.36, x, y + 0.15, z, j ? KL : KEM); BALL(P, 0.27, x, y + 0.5, z, T[(i * 3 + j * 4) % T.length]) }
    THANH(P, [cx, H + 1.6, zc + 0.2], [cx, H + 3.3, zc + 0.55], 0.18, LA[0])                              // biển: bông hoa to
    HAT(P, 0.5, cx - 0.5, H + 2.3, zc + 0.35, LA[2], 1, 0.35, 0.6); HAT(P, 0.5, cx + 0.5, H + 2.7, zc + 0.4, LA[2], 1, 0.35, 0.6)
    hoaTo(P, cx, H + 3.9, zc + 0.75, 1.0, M)
    chau(P, 3.2, 1.2, LA[2], 1.4); chau(P, 4.1, 1.9, T[0]); chau(P, -3.6, 1.2, T[7])
  },
})

// Tiệm nội thất: khối tháp hai tầng bên trái, gian trưng bày thấp bên phải; ghế bành to trên mái gian thấp, đèn cây to trên mái tháp; bày sô-pha, tủ ngoài hiên.
them({
  ma: 'ch-noi-that', ten: 'Tiệm nội thất', nhom: 'mua-sam', rong: 10, sau: 10,
  chan: [[-4.25, 4.25, -4.4, 0.6], [0.6, 2.6, 1.8, 2.9], [3.1, 4.3, 0.6, 1.5]],
  diem: [{ x: -2.9, z: 2.0, nhan: 'vao' }],
  ve: (P, o) => {
    const M = mauCh(o), TG = '#e9dcc9', zf = 0.6, tx = -2.9, tw = 2.6, th = 5.6, Ds = 5.0, zc = zf - Ds / 2
    TAM(P, 9.6, 4.4, 0, 0.07, 2.8, GACH[0])
    BOX(P, tw, th, Ds, tx, th / 2, zc, TG); BOX(P, tw + 0.2, 0.25, Ds + 0.2, tx, th + 0.12, zc, G[1])     // tháp
    cua(P, tx, zf, M); BOX(P, 1.8, 0.12, 0.7, tx, 2.4, zf + 0.35, M)
    cuaSo(P, tx, 4.1, zf, 1.5, 1.4)
    CYL(P, 0.06, 0.08, 1.7, tx, th + 1.1, zc + 0.6, X[0], 4); CYL(P, 0.34, 0.62, 0.65, tx, th + 2.2, zc + 0.6, MAU.denVang, 6); BOX(P, 0.7, 0.1, 0.7, tx, th + 0.3, zc + 0.6, X[0])   // đèn cây to
    const wx = 1.3, ww = 5.8, wh = 3.2, wd = 4.6, wz = zf - wd / 2                                        // gian trưng bày
    BOX(P, ww, wh, wd, wx, wh / 2, wz, KEM); BOX(P, ww + 0.1, 0.5, wd + 0.2, wx + 0.05, wh + 0.05, wz, M)
    tuKinh(P, 0.0, 1.6, zf, 2.3, 2.0); tuKinh(P, 2.7, 1.6, zf, 2.3, 2.0)
    const sx = 1.4, sy = wh + 0.3, sz = wz + 0.2                                                          // biển: ghế bành to
    for (const [lx, lz] of [[-1.2, -0.9], [1.2, -0.9], [-1.2, 0.6], [1.2, 0.6]]) BOX(P, 0.24, 0.3, 0.24, sx + lx, sy + 0.15, sz + lz, G[1])
    BOX(P, 2.5, 0.7, 1.7, sx, sy + 0.6, sz, M); BOX(P, 2.5, 2.0, 0.55, sx, sy + 1.25, sz - 0.85, M)
    for (const s of [-1, 1]) BOX(P, 0.55, 1.2, 1.75, sx + s * 1.25, sy + 0.85, sz + 0.02, toi(M, 0.12))
    BOX(P, 1.5, 0.24, 1.15, sx, sy + 1.05, sz + 0.2, KEM)
    TAM(P, 3.2, 2.2, 1.6, 0.09, 2.6, nhat(M, 0.5))                                                        // thảm + sô-pha + bàn thấp ngoài hiên
    BOX(P, 1.7, 0.42, 0.75, 1.6, 0.3, 2.0, T[6]); BOX(P, 1.7, 0.5, 0.2, 1.6, 0.72, 1.72, T[6]); for (const s of [-1, 1]) BOX(P, 0.2, 0.62, 0.75, 1.6 + s * 0.95, 0.4, 2.0, toi(T[6], 0.12))
    BOX(P, 0.9, 0.08, 0.5, 1.6, 0.4, 3.1, G[3]); for (const s of [-1, 1]) BOX(P, 0.08, 0.36, 0.4, 1.6 + s * 0.35, 0.2, 3.1, G[1])
    CYL(P, 0.04, 0.05, 1.5, 0.1, 0.75, 1.6, X[0], 4); NON(P, 0.28, 0.35, 0.1, 1.45, 1.6, MAU.denVang, 6)
    BOX(P, 1.0, 1.9, 0.5, 3.7, 0.95, 1.0, G[2]); for (const s of [-1, 1]) MATCN(P, 0.4, 1.6, 3.7 + s * 0.23, 1.0, 1.26, G[4])   // tủ áo
    chau(P, -1.3, 1.1, LA[1], 1.3)
  },
})

// Siêu thị nhỏ: hộp dài thấp, băng mái dày màu chủ đạo chạy quanh, cửa kính đôi có mái che, giỏ mua hàng to đầy đồ trên mái; xe đẩy xếp ngoài cửa.
them({
  ma: 'ch-sieu-thi', ten: 'Siêu thị nhỏ', nhom: 'mua-sam', rong: 10, sau: 10,
  chan: [[-4.5, 4.5, -4.6, 0.6], [-4.3, -2.5, 0.8, 1.9], [2.0, 4.1, 0.6, 1.7]],
  diem: [{ x: 0, z: 2.6, nhan: 'vao' }],
  ve: (P, o) => {
    const M = mauCh(o), TG = '#f4f1e6', zf = 0.6, W = 9.0, Ds = 5.2, H = 3.4, zc = zf - Ds / 2
    TAM(P, 9.6, 4.3, 0, 0.07, 2.8, GACH[1])
    BOX(P, W, H, Ds, 0, H / 2, zc, TG); BOX(P, W + 0.3, 0.9, Ds + 0.3, 0, H + 0.25, zc, M); TAM(P, W - 0.3, Ds - 0.3, 0, H + 0.71, zc, toi(TG, 0.12))   // thân + băng mái
    cuaDoi(P, 0, zf, M, 2.4, 2.3)
    BOX(P, 3.2, 0.14, 1.3, 0, 2.65, zf + 0.65, toi(M, 0.15)); for (const s of [-1, 1]) BOX(P, 0.1, 2.6, 0.1, s * 1.5, 1.3, zf + 1.2, KL)
    for (const s of [-1, 1]) { tuKinh(P, s * 2.95, 1.7, zf, 2.6, 1.8); for (const [dx, c] of [[-0.75, T[1]], [0.75, T[s > 0 ? 3 : 0]]]) MATCN(P, 0.8, 1.0, s * 2.95 + dx, 1.75, zf + 0.08, c) }
    const gx = -1.7, gy = H + 0.7, gz = zc + 0.7                                                          // biển: giỏ mua hàng to
    for (const s of [-1, 1]) { BOX(P, 2.5, 1.1, 0.12, gx, gy + 0.55, gz + s * 0.75, KEM); BOX(P, 0.12, 1.1, 1.5, gx + s * 1.25, gy + 0.55, gz, KEM) }
    BOX(P, 2.6, 0.14, 1.64, gx, gy + 1.1, gz, toi(M, 0.2)); BOX(P, 2.36, 0.1, 1.4, gx, gy + 1.12, gz, DEN)
    CUNG(P, 1.1, 0.09, gx, gy + 1.15, gz, toi(M, 0.2), 6)
    THANH(P, [gx - 0.5, gy + 0.9, gz], [gx - 1.0, gy + 2.3, gz + 0.1], 0.3, '#d99a4e')                     // bánh mì
    BOX(P, 0.5, 0.9, 0.5, gx + 0.7, gy + 1.5, gz - 0.2, KEM); GABLE(P, 0.5, 0.25, 0.5, gx + 0.7, gy + 1.95, gz - 0.2, T[2])   // hộp sữa
    BALL(P, 0.36, gx + 0.1, gy + 1.4, gz + 0.3, '#e5484d'); BALL(P, 0.4, gx - 0.1, gy + 1.45, gz - 0.35, LA[1])
    GAI(P, [gx + 0.3, gy + 1.2, gz + 0.1], [gx + 0.45, gy + 2.05, gz + 0.45], 0.16, '#ff8c42', 5)
    for (let i = 0; i < 3; i++) { const x = -3.95 + i * 0.5; BOX(P, 0.6, 0.4, 0.85, x, 0.8, 1.35, KL); BOX(P, 0.5, 0.06, 0.7, x, 0.28, 1.35, X[0]); BOX(P, 0.62, 0.07, 0.07, x, 1.12, 0.92, M) }   // xe đẩy
    BOX(P, 2.0, 0.5, 0.9, 3.05, 0.25, 1.1, G[2])                                                          // kệ trái cây
    for (const [dx, c] of [[-0.5, '#ff8c42'], [0.5, '#e5484d']]) { HOPX(P, 0.9, 0.2, 0.8, 3.05 + dx, 0.66, 1.15, G[4], 0.3); for (const [fx, fz] of [[-0.22, -0.15], [0.22, -0.15], [-0.22, 0.2], [0.22, 0.2]]) HAT(P, 0.17, 3.05 + dx + fx, 0.88 - fz * 0.3, 1.15 + fz, c) }
    CYL(P, 0.25, 0.22, 0.7, -1.9, 0.35, 1.0, T[3], 6); CYL(P, 0.25, 0.22, 0.7, 1.9, 0.35, 1.0, T[2], 6)   // thùng rác hai màu
  },
})

// Chợ: nhà lồng mái hai tầng phía sau, bốn sạp có mái bạt nhiều màu bày hàng phía trước, lối vào giữa có thúng trái cây to trên cổng.
const sap = (P, x, c, loai) => {   // một sạp rộng 2: bàn gỗ, hai cột, mái bạt từ tường ra, hàng bày ở mép trước
  const z0 = -0.1, zb = 1.5
  BOX(P, 1.9, 0.8, 1.1, x, 0.4, zb, G[3])
  for (const s of [-1, 1]) BOX(P, 0.1, 2.0, 0.1, x + s * 0.92, 1.0, zb + 0.6, G[1])
  hien(P, 2.0, 2.4, x, 2.75, z0, c, 3, KEM, 0.32)
  HOPX(P, 1.8, 0.08, 0.75, x, 0.92, zb + 0.2, KEM, 0.22)
  if (loai === 'qua') for (let i = 0; i < 9; i++) HAT(P, 0.17, x - 0.6 + (i % 3) * 0.6, 1.14 - Math.floor(i / 3) * 0.06, zb - 0.02 + Math.floor(i / 3) * 0.27, ['#ff8c42', '#e5484d', '#ffd23f'][(i + Math.floor(i / 3)) % 3])
  if (loai === 'rau') { for (const dx of [-0.6, 0, 0.6]) BALL(P, 0.2, x + dx, 1.12, zb + 0.05, LA[(dx + 1.6) | 0]); for (const dx of [-0.5, -0.2, 0.1]) GAI(P, [x + dx, 1.02, zb + 0.3], [x + dx + 0.1, 0.98, zb + 0.75], 0.09, '#ff8c42', 4); for (const dx of [0.45, 0.7]) HAT(P, 0.13, x + dx, 1.0, zb + 0.5, KEM, 1, 1, 2) }
  if (loai === 'ca') { BOX(P, 1.6, 0.06, 0.55, x, 0.97, zb + 0.3, '#bcdcee', 0); for (const dx of [-0.5, 0, 0.5]) { HAT(P, 0.2, x + dx, 1.03, zb + 0.3, '#8fa9c4', 1, 0.5, 0.55); HAT(P, 0.1, x + dx + 0.24, 1.03, zb + 0.3, '#6d86a3', 0.6, 0.9, 1) } }
  if (loai === 'vai') { for (const [dx, cc] of [[-0.55, T[0]], [-0.05, T[2]], [0.45, T[7]]]) TRUN(P, 0.14, 0.75, x + dx, 1.08, zb + 0.3, cc, 6, 'z'); BALL(P, 0.3, x + 0.6, 1.05, zb - 0.25, '#e8d5a8', 1, 0.9, 1); BALL(P, 0.3, x - 0.2, 1.05, zb - 0.25, '#e8d5a8', 1, 0.9, 1) }
}
them({
  ma: 'ch-cho', ten: 'Chợ', nhom: 'mua-sam', rong: 12, sau: 10,
  chan: [[-5.6, 5.6, -4.8, -0.1], [-5.7, -1.1, -0.1, 2.25], [1.1, 5.7, -0.1, 2.25]],
  diem: [{ x: 0, z: 1.0, nhan: 'vao' }, { x: -3.5, z: 3.2, nhan: 'quay' }, { x: 3.5, z: 3.2, nhan: 'quay' }],
  ve: (P, o) => {
    const M = mauCh(o), TG = '#f9e9b0', zw = -0.1, HW = 11.0, HD = 4.6, HH = 3.4, zc = zw - HD / 2
    TAM(P, 11.6, 5.0, 0, 0.07, 2.4, GACH[0])
    BOX(P, HW, HH, HD, 0, HH / 2, zc, TG)                                                                 // nhà lồng
    MAIX(P, HW + 0.6, 1.5, HD + 0.5, 0, HH, zc, NGOI)
    BOX(P, 6.6, 0.8, 1.5, 0, HH + 1.4, zc, TG); MAIX(P, 7.2, 0.8, 2.3, 0, HH + 1.8, zc, NGOI)
    for (const dx of [-2.1, 0, 2.1]) MATCN(P, 1.7, 0.4, dx, HH + 1.5, zc + 0.76, KINH)
    MATCN(P, 2.0, 2.6, 0, 1.3, zw + 0.02, TOI)                                                            // lối vào
    for (const s of [-1, 1]) BOX(P, 0.4, 3.3, 0.4, s * 1.3, 1.65, 0.3, KEM)
    BOX(P, 3.2, 0.4, 0.6, 0, 3.4, 0.3, M)
    const ty = 3.6                                                                                        // biển: thúng trái cây to
    CYL(P, 1.15, 0.8, 0.75, 0, ty + 0.375, 0.3, G[4], 8); CYL(P, 1.2, 1.2, 0.14, 0, ty + 0.75, 0.3, G[2], 8)
    for (const [dx, dz, c, r] of [[-0.55, 0.2, '#ff8c42', 0.4], [0.5, 0.25, '#e5484d', 0.4], [0, -0.35, '#ffd23f', 0.42], [0.05, 0.1, LA[1], 0.45]]) BALL(P, r, dx, ty + 0.95 + (dx ? 0 : 0.3), 0.3 + dz, c)
    HAT(P, 0.3, -0.7, ty + 1.05, -0.1, LA[3], 1, 0.5, 1)
    sap(P, -4.55, M, 'qua'); sap(P, -2.5, T[1], 'rau'); sap(P, 2.5, T[3], 'ca'); sap(P, 4.55, T[5], 'vai')
    for (const [x, c] of [[-1.75, '#ff8c42'], [1.75, LA[2]]]) { CYL(P, 0.42, 0.32, 0.35, x, 0.175, 2.75, G[4], 6); for (const [fx, fz] of [[-0.15, 0], [0.15, 0.1], [0, -0.15]]) HAT(P, 0.16, x + fx, 0.42, 2.75 + fz, c) }   // thúng dưới đất
  },
})

// ═════════════════════════ DỊCH VỤ ═════════════════════════

// đĩa dày dựng đứng, mặt quay ra trước (biển tròn, cuộn phim, mặt bánh xe) — 4 × seg tam giác
const DIAD = (P, r, t, x, y, z, col, seg = 8) => TRUN(P, r, t, x, y, z, col, seg, 'z')
// chó ngồi nhìn ra trước; loa = true thì đeo loa chống liếm — khoảng 130 tam giác
function cho(P, x, z, s = 1, col = '#d9a066', loa = false) {
  const b = (r, dx, dy, dz, c = col, sx = 1, sy = 1, sz = 1) => BALL(P, r * s, x + dx * s, dy * s, z + dz * s, c, sx, sy, sz)
  b(0.36, 0, 0.38, 0, col, 1, 1.1, 1); b(0.28, 0, 0.95, 0.12); b(0.14, 0, 0.87, 0.38, KEM, 1, 0.8, 1)
  HAT(P, 0.07 * s, x, 0.93 * s, z + 0.52 * s, DEN)
  for (const d of [-1, 1]) { HAT(P, 0.13 * s, x + d * 0.27 * s, 1.02 * s, z + 0.08 * s, toi(col, 0.3), 0.7, 1.5, 0.7); BOX(P, 0.13 * s, 0.3 * s, 0.16 * s, x + d * 0.17 * s, 0.15 * s, z + 0.3 * s, col) }
  GAI(P, [x, 0.15 * s, z - 0.3 * s], [x + 0.15 * s, 0.6 * s, z - 0.52 * s], 0.08 * s, col, 4)
  if (loa) TRUN(P, 0.27 * s, 0.42 * s, x, 0.95 * s, z + 0.3 * s, KEM, 6, 'z', true, 0.55 * s)
}
// mèo ngồi — 64 tam giác
function meo(P, x, y0, z, s = 1, col = '#f2a65a') {
  BALL(P, 0.3 * s, x, y0 + 0.3 * s, z, col, 1, 1.05, 1.1); BALL(P, 0.24 * s, x, y0 + 0.76 * s, z + 0.1 * s, col)
  for (const d of [-1, 1]) GAI(P, [x + d * 0.13 * s, y0 + 0.9 * s, z + 0.1 * s], [x + d * 0.18 * s, y0 + 1.16 * s, z + 0.1 * s], 0.1 * s, col, 4)
  GAI(P, [x + 0.2 * s, y0 + 0.1 * s, z - 0.15 * s], [x + 0.55 * s, y0 + 0.6 * s, z - 0.25 * s], 0.08 * s, toi(col, 0.2), 4)
}

// Tiệm thú cưng: cả ngôi nhà là một cái đầu mèo — hai tai tam giác trên mái, hai cửa sổ tròn làm mắt, cửa ra vào ở giữa; khúc xương to giữa hai tai; chuồng chó và trụ mèo ngoài hiên.
them({
  ma: 'ch-thu-cung', ten: 'Tiệm thú cưng', nhom: 'dich-vu', rong: 10, sau: 10,
  chan: [[-3.4, 3.4, -4.1, 0.8], [2.1, 4.5, 2.1, 3.7], [-4.5, -3.1, 1.6, 2.9]],
  diem: [{ x: 0, z: 2.4, nhan: 'vao' }],
  ve: (P, o) => {
    const M = mauCh(o), TG = nhat(M, 0.62), zf = 0.8, W = 6.6, Ds = 4.8, H = 3.7, zc = zf - Ds / 2, HONG = '#ffb3c6'
    TAM(P, 9.6, 4.2, 0, 0.07, 2.8, GACH[1])
    BOX(P, W, H, Ds, 0, H / 2, zc, TG); NUATRU(P, W / 2, Ds, 0, H, zc, TG, 'z', 6, 0.28)                    // thân: đầu mèo
    for (const s of [-1, 1]) {
      DUN(P, [[-1.0, 0], [1.0, 0], [s * 0.25, 1.8]], 1.3, s * 2.15, H + 0.35, zf - 0.75, M)                 // tai
      DUN(P, [[-0.5, 0], [0.5, 0], [s * 0.12, 0.95]], 0.06, s * 2.15, H + 0.6, zf - 0.07, HONG)
      MATTRON(P, 0.52, s * 1.6, 2.7, zf + 0.02, KINH, 8); VONG(P, 0.54, 0.08, s * 1.6, 2.7, zf + 0.02, KEM, 8)   // mắt là hai cửa sổ tròn
      for (const [dy, a] of [[0.14, 0.14], [-0.14, -0.1]]) HOPX(P, 1.0, 0.1, 0.06, s * 2.55, 2.0 + dy, zf + 0.04, toi(TG, 0.4), 0, s * a)   // râu
    }
    HAT(P, 0.22, 0, 2.42, zf + 0.08, HONG, 1.2, 0.8, 0.5)
    cua(P, 0, zf, M, 1.2, 1.9); bac(P, 1.6, 0, zf)
    const by = H + 1.55, bz = zf - 1.0                                                                     // biển: khúc xương to
    for (const s of [-1, 1]) { BOX(P, 0.14, 0.6, 0.14, s * 0.5, H + 1.1, bz, G[1]); for (const d of [-1, 1]) BALL(P, 0.36, s * 1.05, by + d * 0.24, bz, KEM) }
    TRUN(P, 0.24, 2.1, 0, by, bz, KEM, 6)
    BOX(P, 1.4, 1.0, 1.3, 3.6, 0.5, 2.8, G[4]); GABLE(P, 1.75, 0.7, 1.5, 3.6, 1.0, 2.8, M)                 // chuồng chó
    MATCN(P, 0.6, 0.5, 3.6, 0.3, 3.46, TOI); MATTRON(P, 0.3, 3.6, 0.55, 3.46, TOI, 6)
    cho(P, 2.6, 3.0, 1.0); CYL(P, 0.2, 0.15, 0.12, 2.65, 0.06, 3.55, T[2], 6)
    const tx = -3.8, tz = 2.25                                                                              // trụ mèo
    BOX(P, 1.1, 0.12, 1.1, tx, 0.06, tz, G[3]); CYL(P, 0.13, 0.13, 2.0, tx, 1.1, tz, '#e3d2ab', 6)
    BOX(P, 0.9, 0.1, 0.8, tx + 0.2, 1.05, tz, M); BOX(P, 0.85, 0.1, 0.85, tx, 2.13, tz, M)
    meo(P, tx, 2.18, tz); BALL(P, 0.17, tx + 0.35, 1.27, tz + 0.1, T[0])
    chau(P, -1.5, 1.2); chau(P, 1.5, 1.2, T[7])
  },
})

// Phòng khám thú: nhà kem dải xanh bạc hà mái chóp thấp, hiên bên phải có dốc cho xe đẩy, biển tròn in dấu chân thú trên mái; chó đeo loa chống liếm ngồi chờ, lồng xách trên ghế băng.
them({
  ma: 'ch-kham-thu', ten: 'Phòng khám thú', nhom: 'dich-vu', rong: 10, sau: 10,
  chan: [[-4.4, 4.4, -4.4, 2.0], [2.9, 4.3, 2.5, 3.7]],
  diem: [{ x: 1.6, z: 2.7, nhan: 'vao' }, { x: -3.4, z: 2.5, nhan: 'ngoi' }],
  ve: (P, o) => {
    const M = mauCh(o), TG = '#fbf6ea', BAC = '#9bdcc8', zf = 0.6, W = 8.4, Ds = 4.8, H = 3.3, zc = zf - Ds / 2
    TAM(P, 9.6, 4.3, 0, 0.07, 2.8, GACH[1])
    BOX(P, W, H, Ds, 0, H / 2, zc, TG); BOX(P, W + 0.08, 0.7, Ds + 0.08, 0, 0.95, zc, BAC)                 // thân + dải xanh bạc hà
    HIP(P, W + 0.7, 1.9, Ds + 0.7, 0, H, zc, '#5fae9c')
    BOX(P, 4.2, 0.25, 1.4, 2.1, 0.125, zf + 0.7, D[3])                                                    // hiên
    LECH(P, 4.6, 1.7, 0.55, 0.14, 2.1, 2.65, zf + 0.85, M)
    for (const x of [0.15, 4.05]) BOX(P, 0.14, 2.5, 0.14, x, 1.4, zf + 1.3, KEM)
    DAT(P, (Q) => cua(Q, 0, 0, M), 1.6, zf, 0, 0.25)
    HOPX(P, 2.5, 0.1, 1.2, -1.22, 0.17, zf + 0.7, D[2], 0, 0.08)                                          // dốc cho xe đẩy
    THANH(P, [-2.4, 0.85, zf + 1.25], [0.15, 1.1, zf + 1.25], 0.09, KL); for (const [x, h] of [[-2.4, 0.85], [-1.1, 0.98]]) THANH(P, [x, 0, zf + 1.25], [x, h, zf + 1.25], 0.09, KL)
    THANH(P, [2.7, 1.1, zf + 1.3], [4.05, 1.1, zf + 1.3], 0.09, KL); THANH(P, [2.7, 0.25, zf + 1.3], [2.7, 1.1, zf + 1.3], 0.09, KL)
    cuaSo(P, -3.0, 2.2, zf, 1.2, 1.1); cuaSo(P, -1.2, 2.2, zf, 1.2, 1.1)
    gheBang(P, -3.4, 1.05, 1.5)                                                                           // ghế chờ + lồng xách
    BOX(P, 0.6, 0.45, 0.42, -3.4, 0.73, 1.05, M); MATCN(P, 0.36, 0.28, -3.4, 0.73, 1.27, TOI); BOX(P, 0.3, 0.08, 0.1, -3.4, 1.0, 1.05, KL)
    const sx = -2.0, sy = H + 2.1, sz = zf - 0.5                                                           // biển: dấu chân thú trên đĩa tròn
    for (const s of [-1, 1]) BOX(P, 0.14, 1.0, 0.14, sx + s * 0.7, H + 0.5, sz - 0.05, KEM)
    DIAD(P, 1.4, 0.24, sx, sy, sz, KEM, 10); VONG(P, 1.4, 0.13, sx, sy, sz + 0.1, M, 10)
    MATTRON(P, 0.52, sx, sy - 0.3, sz + 0.13, M, 7)
    for (const [dx, dy] of [[-0.72, 0.2], [-0.27, 0.62], [0.27, 0.62], [0.72, 0.2]]) MATTRON(P, 0.23, sx + dx, sy + dy, sz + 0.13, M, 6)
    cho(P, 3.6, 3.1, 1.15, '#f0e2c4', true)
  },
})

// Tiệm cắt tóc: tiệm hẹp cao, cột xoay sọc cạnh cửa, cái kéo to và cái lược dựng trên mái; bên phải là góc cắt tóc ngoài trời có gương treo tường và ghế cắt tóc.
them({
  ma: 'ch-cat-toc', ten: 'Tiệm cắt tóc', nhom: 'dich-vu', rong: 10, sau: 10,
  chan: [[-4.3, 1.0, -4.0, 0.6], [1.0, 4.3, -1.5, 0.6], [-2.7, -2.05, 0.6, 1.3], [-4.4, -2.8, 2.7, 3.3]],
  diem: [{ x: -3.3, z: 2.0, nhan: 'vao' }, { x: 2.65, z: 1.5, nhan: 'quay' }, { x: -3.6, z: 3.9, nhan: 'ngoi' }],
  ve: (P, o) => {
    const M = mauCh(o), TG = '#fdf3e3', LAM = '#5aa9e6', zf = 0.6, cx = -1.6, W = 5.2, Ds = 4.6, H = 4.2, zc = zf - Ds / 2
    TAM(P, 9.6, 4.4, 0, 0.07, 2.7, GACH[0]); TAM(P, 3.3, 2.0, 2.65, 0.07, -0.5, GACH[0])
    BOX(P, W, H, Ds, cx, H / 2, zc, TG); BOX(P, W + 0.2, 0.3, Ds + 0.2, cx, H + 0.15, zc, toi(TG, 0.18))
    BOX(P, W, 0.9, 0.1, cx, 0.45, zf + 0.03, M)                                                           // chân tường màu
    cua(P, -3.3, zf, M); BOX(P, 1.7, 0.1, 0.7, -3.3, 2.35, zf + 0.35, M)
    tuKinh(P, -0.7, 1.75, zf, 2.4, 1.5); hien(P, 3.0, 0.9, -0.7, 2.95, zf, M, 4)
    const px = -2.38, pz = zf + 0.4                                                                       // cột xoay sọc
    CYL(P, 0.08, 0.1, 1.0, px, 0.5, pz, KL, 5); CYL(P, 0.17, 0.17, 1.3, px, 1.65, pz, KEM, 6)
    for (let i = 0; i < 3; i++) HOPX(P, 0.37, 0.13, 0.37, px, 1.25 + i * 0.4, pz, i % 2 ? LAM : M, 0, 0.5)
    for (const y of [0.98, 2.32]) CYL(P, 0.21, 0.21, 0.1, px, y, pz, KL, 6)
    HAT(P, 0.13, px, 2.5, pz, KL)
    const k = 1.3, kx = cx + 0.75, ky = H + 0.3, kz = zc + 1.0                                             // biển: cái kéo to
    for (const s of [-1, 1]) {
      const z = kz + s * 0.09
      THANH(P, [kx + s * 0.6 * k, ky + 0.75 * k, z], [kx, ky + 1.84 * k, z], 0.24, M)
      GAI(P, [kx, ky + 1.84 * k, z], [kx - s * 0.8 * k, ky + 3.3 * k, z], 0.26, KL, 4)
      VONG(P, 0.42 * k, 0.12 * k, kx + s * 0.8 * k, ky + 0.44 * k, z, M, 8)
    }
    HAT(P, 0.16, kx, ky + 1.84 * k, kz + 0.3, VANG)
    const lx = cx - 1.55, ly = H + 0.3                                                                    // cái lược
    BOX(P, 1.7, 0.4, 0.16, lx, ly + 1.3, kz, VANG); for (let i = 0; i < 7; i++) BOX(P, 0.12, 1.1, 0.14, lx - 0.72 + i * 0.24, ly + 0.55, kz, VANG)
    const nx = 2.65, nz = -1.3                                                                            // góc cắt tóc ngoài trời
    BOX(P, 3.2, 2.8, 0.2, nx, 1.4, nz, nhat(M, 0.55)); BOX(P, 3.4, 0.16, 0.36, nx, 2.88, nz, M)
    BOX(P, 1.4, 1.6, 0.1, nx, 1.85, nz + 0.14, G[2]); MATCN(P, 1.2, 1.4, nx, 1.85, nz + 0.2, KINH)       // gương
    BOX(P, 1.7, 0.1, 0.35, nx, 0.92, nz + 0.27, G[3]); for (const [dx, c] of [[-0.55, T[0]], [-0.25, LAM], [0.5, T[7]]]) CYL(P, 0.1, 0.1, 0.3, nx + dx, 1.12, nz + 0.27, c, 5)
    const hz = 0.0                                                                                        // ghế cắt tóc quay mặt vào gương
    CYL(P, 0.42, 0.46, 0.12, nx, 0.06, hz, KL, 8); CYL(P, 0.1, 0.1, 0.42, nx, 0.33, hz, KL, 5)
    BOX(P, 0.8, 0.18, 0.75, nx, 0.63, hz, M); BOX(P, 0.8, 0.85, 0.16, nx, 1.1, hz + 0.33, M); BOX(P, 0.42, 0.26, 0.14, nx, 1.66, hz + 0.33, toi(M, 0.2))
    for (const s of [-1, 1]) BOX(P, 0.1, 0.1, 0.65, nx + s * 0.43, 0.92, hz, KL)
    BOX(P, 0.6, 0.5, 0.5, 3.85, 0.25, -0.85, G[3]); BOX(P, 0.5, 0.14, 0.4, 3.85, 0.57, -0.85, KEM); BOX(P, 0.5, 0.14, 0.4, 3.85, 0.71, -0.85, LAM)   // tủ khăn
    gheBang(P, -3.6, 3.0, 1.5); chau(P, 0.55, 1.2)
  },
})

// Tiệm sửa xe: xưởng thấp rộng mái tôn lệch gân sóng đua ra có cột, cửa cuốn mở, ô tô mở nắp máy thò mũi ra; bánh xe và cờ lê to dựng trên giá ở mái; chồng lốp, thùng phuy, xe máy đang sửa trước sân.
them({
  ma: 'ch-sua-xe', ten: 'Tiệm sửa xe', nhom: 'dich-vu', rong: 10, sau: 10,
  chan: [[-4.4, 4.4, -4.5, 0.4], [-4.5, -3.4, 0.4, 1.6], [-3.3, -1.1, 0.4, 1.95], [3.0, 4.5, 0.4, 2.3], [-0.9, 1.0, 1.9, 2.5]],
  diem: [{ x: 2.0, z: 1.3, nhan: 'vao' }, { x: -0.3, z: 1.2, nhan: 'quay' }],
  ve: (P, o) => {
    const M = mauCh(o), TG = '#dfe3e6', TON = '#7d8ea3', zf = 0.4, W = 8.6, Ds = 4.8, H = 3.4, zc = zf - Ds / 2
    TAM(P, 9.6, 4.5, 0, 0.07, 2.6, D[2])
    BOX(P, W, H, Ds, 0, H / 2, zc, TG)
    LECH(P, W + 0.5, Ds + 1.3, 1.5, 0.3, 0, H, zc + 0.35, TON); BOX(P, W + 0.5, 0.3, 0.1, 0, H + 0.15, zc + 0.35 + (Ds + 1.3) / 2, M)   // mái tôn lệch
    for (let i = 0; i < 5; i++) HOPX(P, 0.5, 0.08, 6.2, -3.64 + i * 1.82, H + 0.94, zc + 0.35, nhat(TON, 0.28), 0.194)   // gân sóng
    for (const s of [-1, 1]) BOX(P, 0.14, H, 0.14, s * 4.25, H / 2, 1.3, KL)
    MATCN(P, 4.4, 2.7, -1.8, 1.35, zf + 0.02, TOI); BOX(P, 4.7, 0.45, 0.3, -1.8, 2.92, zf + 0.12, KL)     // cửa cuốn mở
    for (const x of [-4.1, 0.5]) BOX(P, 0.2, 2.7, 0.14, x, 1.35, zf + 0.05, M)
    cua(P, 2.0, zf, M); cuaSo(P, 3.5, 2.0, zf, 0.9, 1.0)
    for (let i = 0; i < 3; i++) CYL(P, 0.5, 0.5, 0.28, -3.9, 0.14 + i * 0.28, 1.0, DEN, 8)                 // chồng lốp
    DIA(P, 0.26, -3.9, 0.85, 1.0, X[0], 8)
    CYL(P, 0.38, 0.38, 1.0, 3.5, 0.5, 1.0, toi(M, 0.1), 8); CYL(P, 0.38, 0.38, 1.0, 4.05, 0.5, 1.75, T[3], 8)   // thùng phuy
    BOX(P, 0.75, 0.36, 0.38, 3.4, 0.18, 1.95, '#e5484d'); BOX(P, 0.3, 0.1, 0.1, 3.4, 0.42, 1.95, KL)      // hộp đồ nghề
    const xx = 0.05, xz = 2.2                                                                              // xe máy đang sửa
    for (const s of [-1, 1]) { TRUN(P, 0.32, 0.16, xx + s * 0.68, 0.32, xz, DEN, 8, 'z'); MATTRON(P, 0.14, xx + s * 0.68, 0.32, xz + 0.09, KL, 6) }
    BOX(P, 0.9, 0.12, 0.34, xx, 0.36, xz, X[0]); BOX(P, 0.75, 0.42, 0.36, xx - 0.45, 0.66, xz, M); BOX(P, 0.72, 0.12, 0.34, xx - 0.42, 0.93, xz, DEN)
    HOPX(P, 0.14, 0.85, 0.38, xx + 0.52, 0.75, xz, M, 0, 0.25); BOX(P, 0.1, 0.1, 0.7, xx + 0.42, 1.2, xz, KL); HAT(P, 0.12, xx + 0.7, 0.98, xz, MAU.denVang)
    const ox = -2.2                                                                                        // ô tô mở nắp máy thò mũi ra
    BOX(P, 1.9, 0.55, 1.3, ox, 0.6, zf + 0.65, VANG); BOX(P, 2.0, 0.2, 0.2, ox, 0.38, zf + 1.3, X[0])
    HOPX(P, 1.7, 0.6, 0.1, ox, 1.12, zf + 0.1, KINH, -0.45); HOPX(P, 1.75, 0.08, 1.15, ox, 1.25, zf + 0.75, toi(VANG, 0.12), -0.55)
    for (const s of [-1, 1]) { BANH(P, 0.34, 0.24, ox + s * 0.9, 0.34, zf + 0.85, DEN, 8); HAT(P, 0.14, ox + s * 0.65, 0.68, zf + 1.3, KEM) }
    const bx = 1.6, by = H + 2.9, bz = zc + 1.2                                                           // biển: bánh xe và cờ lê to
    for (const s of [-1, 1]) BOX(P, 0.16, 1.0, 0.16, bx + s * 0.6, H + 1.0, bz, X[0])
    VONG(P, 1.2, 0.42, bx, by, bz, DEN, 10); DIAD(P, 0.62, 0.3, bx, by, bz, M, 8)
    THANH(P, [bx - 1.35, by - 1.15, bz + 0.5], [bx + 1.35, by + 1.15, bz + 0.5], 0.24, KL)
    for (const s of [-1, 1]) VONG(P, 0.3, 0.11, bx + s * 1.55, by + s * 1.32, bz + 0.5, KL, 6)
  },
})

// Bưu điện: nhà vàng hai cánh thấp, gian giữa cao mái chóp ngói, phong bì to gắn trên mặt gian giữa; thùng thư, chồng bưu kiện, cột cờ trước sân.
them({
  ma: 'ch-buu-dien', ten: 'Bưu điện', nhom: 'dich-vu', rong: 10, sau: 10,
  chan: [[-4.4, 4.4, -4.4, 0.6], [-2.7, 2.7, 0.6, 1.95], [2.5, 3.5, 2.1, 3.1], [-4.3, -2.6, 2.0, 3.3], [3.9, 4.6, 2.2, 3.0]],
  diem: [{ x: 0, z: 2.6, nhan: 'vao' }, { x: 3.0, z: 3.7, nhan: 'quay' }],
  ve: (P, o) => {
    const M = mauCh(o), TG = '#f7e3a6', NAU = '#d9a066', zf = 0.6, W = 8.6, Ds = 4.6, H = 3.6, zc = zf - Ds / 2, zt = zf + 0.35, HT = 6.0
    TAM(P, 9.6, 4.3, 0, 0.07, 2.8, GACH[1])
    BOX(P, W, H, Ds, 0, H / 2, zc, TG); BOX(P, W + 0.2, 0.3, Ds + 0.2, 0, H + 0.15, zc, KEM)              // hai cánh
    BOX(P, 3.4, HT, Ds, 0, HT / 2, zc + 0.35, nhat(TG, 0.35)); HIP(P, 4.0, 1.6, Ds + 0.6, 0, HT, zc + 0.35, NGOI)   // gian giữa cao
    for (const s of [-1, 1]) for (const x of [2.45, 3.6]) cuaSo(P, s * x, 2.1, zf, 0.75, 1.4)
    cuaDoi(P, 0, zt, M, 2.0, 2.3); BOX(P, 3.4, 0.15, 1.0, 0, 0.075, zt + 0.5, D[3]); BOX(P, 3.0, 0.14, 1.0, 0, 2.7, zt + 0.5, M)
    const ey = 4.45, ez = zt + 0.16                                                                       // biển: phong bì to
    BOX(P, 2.7, 1.9, 0.2, 0, ey, ez - 0.04, M); BOX(P, 2.45, 1.65, 0.24, 0, ey, ez, KEM)
    for (const s of [-1, 1]) THANH(P, [s * 1.2, ey + 0.8, ez + 0.13], [0, ey - 0.1, ez + 0.13], 0.1, toi(KEM, 0.3))
    DUN(P, TIM(0.55), 0.1, 0, ey - 0.12, ez + 0.17, '#ef5d6b')
    const mx = 3.0, mz = 2.6                                                                              // thùng thư
    CYL(P, 0.44, 0.44, 0.14, mx, 0.07, mz, X[0], 8); TRUP(P, 0.38, 0.38, 1.15, mx, 0.14, mz, M, 8); VOM(P, 0.4, mx, 1.29, mz, toi(M, 0.2), 8, 0.6)
    BOX(P, 0.44, 0.1, 0.06, mx, 1.0, mz + 0.345, DEN)
    BOX(P, 1.1, 0.75, 0.9, -3.7, 0.375, 2.6, NAU); BOX(P, 0.16, 0.77, 0.92, -3.7, 0.375, 2.6, KEM)         // bưu kiện
    BOX(P, 0.75, 0.5, 0.65, -3.75, 1.0, 2.6, toi(NAU, 0.12), 0.3); BOX(P, 0.5, 0.4, 0.5, -2.9, 0.2, 2.75, nhat(NAU, 0.2))
    THANH(P, [4.25, 0, 2.6], [4.25, 4.6, 2.6], 0.12, KL); BOX(P, 1.1, 0.7, 0.06, 3.65, 4.2, 2.6, M); HAT(P, 0.14, 4.25, 4.7, 2.6, VANG)   // cột cờ
    chau(P, -2.3, 1.2); chau(P, 2.3, 1.2)
  },
})

// Thư viện: nền cao có bậc thềm rộng, hàng bốn cột đỡ mái đầu hồi tam giác, quyển sách mở to nghiêng trên nóc; đèn hai bên bậc, ghế đọc và hộp trả sách trước sân.
them({
  ma: 'ch-thu-vien', ten: 'Thư viện', nhom: 'dich-vu', rong: 10, sau: 10,
  chan: [[-4.5, 4.5, -4.75, 1.0], [-3.4, 3.4, 1.0, 2.0], [-4.2, -3.6, 1.2, 1.8], [3.6, 4.2, 1.2, 1.8], [-4.4, -2.8, 2.8, 3.4], [3.1, 4.1, 2.6, 3.4]],
  diem: [{ x: 0, z: 2.7, nhan: 'vao' }, { x: -3.6, z: 3.9, nhan: 'ngoi' }],
  ve: (P, o) => {
    const M = mauCh(o), TG = '#f3ead8', zf = -0.3, zm = -1.85
    TAM(P, 9.6, 4.0, 0, 0.07, 2.95, GACH[1])
    BOX(P, 8.8, 0.4, 5.5, 0, 0.2, zm, D[3]); BOX(P, 8.0, 3.6, 4.2, 0, 2.2, zf - 2.1, TG)                  // nền cao + thân
    for (let i = 0; i < 3; i++) BOX(P, 6.6, 0.3 - i * 0.1, 0.35, 0, (0.3 - i * 0.1) / 2, 1.075 + i * 0.35, D[3])   // bậc thềm
    for (const x of [-3.3, -1.1, 1.1, 3.3]) { CYL(P, 0.26, 0.3, 3.4, x, 2.1, 0.45, KEM, 6); BOX(P, 0.75, 0.2, 0.75, x, 3.9, 0.45, KEM) }
    BOX(P, 8.6, 0.4, 5.5, 0, 4.2, zm, toi(TG, 0.08)); GABLE(P, 9.0, 1.7, 5.8, 0, 4.4, zm, '#6e8fa6')       // mái đầu hồi
    DUN(P, [[-3.9, 0], [3.9, 0], [0, 1.47]], 0.08, 0, 4.45, 1.07, KEM); MATTRON(P, 0.42, 0, 4.95, 1.12, M, 8)
    DAT(P, (Q) => cuaDoi(Q, 0, 0, M, 1.8, 2.5), 0, zf, 0, 0.4)
    for (const s of [-1, 1]) cuaSo(P, s * 2.2, 2.4, zf, 0.9, 1.9)
    const Q = []                                                                                           // biển: quyển sách mở to
    for (const s of [-1, 1]) {
      HOPX(Q, 1.9, 0.12, 1.7, s * 0.93, -0.12, 0, M, 0, s * 0.24)
      HOPX(Q, 1.75, 0.24, 1.5, s * 0.9, 0.05, 0, KEM, 0, s * 0.24)
      for (let i = 0; i < 3; i++) HOPX(Q, 1.2, 0.05, 0.12, s * 0.92, 0.2, -0.4 + i * 0.4, toi(KEM, 0.35), 0, s * 0.24)
    }
    BOX(Q, 0.16, 0.3, 1.7, 0, -0.18, 0, toi(M, 0.2))
    for (const g of Q) { g.rotateX(0.7); g.translate(0, 6.95, 0.25); P.push(g) }
    BOX(P, 0.5, 0.7, 0.5, 0, 6.3, 0.0, G[1])
    for (const s of [-1, 1]) { THANH(P, [s * 3.9, 0, 1.5], [s * 3.9, 2.3, 1.5], 0.12, X[0]); BALL(P, 0.26, s * 3.9, 2.5, 1.5, MAU.denVang) }
    gheBang(P, -3.6, 3.1, 1.5)
    BOX(P, 0.8, 1.1, 0.6, 3.6, 0.55, 3.0, M); BOX(P, 0.5, 0.1, 0.06, 3.6, 0.85, 3.31, DEN); sach(P, 3.6, 1.1, 3.0, 0.6, 0.16, 0.45, T[0], 0, true)   // hộp trả sách
  },
})

// Rạp chiếu phim: khối phòng chiếu cao sẫm màu phía sau gắn sao, sảnh thấp phía trước có mái đón viền bóng đèn; hộp bỏng ngô và cuộn phim to trên mái sảnh; quầy vé riêng ngoài sân, thảm đỏ.
them({
  ma: 'ch-rap-phim', ten: 'Rạp chiếu phim', nhom: 'dich-vu', rong: 10, sau: 10,
  chan: [[-4.4, 4.4, -4.8, 0.6], [2.6, 4.5, 1.8, 3.5], [-1.8, -1.4, 1.4, 3.2]],
  diem: [{ x: 0, z: 2.6, nhan: 'vao' }, { x: 3.55, z: 4.0, nhan: 'quay' }],
  ve: (P, o) => {
    const M = mauCh(o), TG = '#fbefd9', TIMT = '#6d5f96', DO = '#d9534f', zf = 0.6, W = 8.6
    TAM(P, 9.6, 4.3, 0, 0.07, 2.8, GACH[0]); TAM(P, 2.6, 3.0, 0, 0.09, 2.1, DO)                            // thảm đỏ
    BOX(P, W, 6.2, 3.0, 0, 3.1, -3.2, TIMT); BOX(P, W + 0.2, 0.3, 3.2, 0, 6.35, -3.2, toi(TIMT, 0.2))     // khối phòng chiếu
    for (const x of [-3.0, 0, 3.0]) BOX(P, 0.4, 2.5, 0.14, x, 4.9, -1.66, nhat(TIMT, 0.3))
    THANH(P, [0, 6.5, -3.2], [0, 7.1, -3.2], 0.14, KL); DUN(P, SAO(0.9), 0.2, 0, 7.75, -3.2, VANG)
    BOX(P, W, 3.4, 2.4, 0, 1.7, -0.6, TG); BOX(P, W + 0.2, 0.3, 2.6, 0, 3.55, -0.6, M)                    // sảnh
    BOX(P, 4.8, 0.6, 1.5, 0, 2.95, zf + 0.75, M); MATCN(P, 4.3, 0.36, 0, 2.95, zf + 1.51, KEM)            // mái đón
    for (let i = 0; i < 6; i++) for (const y of [2.6, 3.32]) HAT(P, 0.13, -2.0 + i * 0.8, y, zf + 1.4, MAU.denVang)
    cuaDoi(P, 0, zf, M, 2.6, 2.3)
    for (const s of [-1, 1]) { BOX(P, 1.3, 1.8, 0.08, s * 3.0, 1.6, zf + 0.04, VANG); MATCN(P, 1.1, 1.6, s * 3.0, 1.6, zf + 0.09, s < 0 ? T[1] : T[5]); MATTRON(P, 0.32, s * 3.0, 1.85, zf + 0.1, KEM, 6); MATCN(P, 0.7, 0.2, s * 3.0, 1.1, zf + 0.1, KEM) }   // bảng áp phích
    const px = -2.3, py = 3.7, pz = -0.55                                                                 // biển: hộp bỏng ngô
    TRUP(P, 1.05, 0.75, 1.9, px, py, pz, KEM, 4)
    for (const dx of [-0.36, 0.36]) HOPX(P, 0.24, 1.9, 0.06, px + dx, py + 0.95, pz + 0.67, M, 0.11)
    for (const [dx, dy, dz, c] of [[-0.4, 0.1, 0.2, KEM], [0.35, 0.15, 0.25, '#ffe9a8'], [0, 0.3, -0.2, KEM], [-0.35, 0.2, -0.35, '#ffe9a8'], [0.4, 0.1, -0.3, KEM], [0, 0.55, 0.1, '#ffe9a8']]) BALL(P, 0.38, px + dx, py + 1.9 + dy, pz + dz, c)
    const rx = 1.9, ry = py + 1.3, rz = -0.7                                                              // biển: cuộn phim
    DIAD(P, 1.3, 0.34, rx, ry, rz, '#4a4458', 10)
    for (let i = 0; i < 5; i++) { const a = i * PI * 2 / 5 + 0.3; MATTRON(P, 0.33, rx + Math.sin(a) * 0.75, ry + Math.cos(a) * 0.75, rz + 0.18, toi(KEM, 0.25), 6) }
    MATTRON(P, 0.2, rx, ry, rz + 0.18, KL, 6)
    const qx = 3.55, qz = 2.65                                                                             // quầy vé
    BOX(P, 1.4, 2.3, 1.3, qx, 1.15, qz, nhat(M, 0.5)); BOX(P, 1.7, 0.2, 1.6, qx, 2.4, qz, M); HAT(P, 0.2, qx, 2.7, qz, VANG)
    MATCN(P, 1.0, 0.75, qx, 1.55, qz + 0.66, TOI); BOX(P, 1.5, 0.1, 0.3, qx, 1.1, qz + 0.75, KEM)
    for (const z of [1.6, 3.0]) CYL(P, 0.08, 0.1, 0.9, -1.6, 0.45, z, VANG, 5)                             // cọc dây chắn
    THANH(P, [-1.6, 0.85, 1.6], [-1.6, 0.85, 3.0], 0.09, DO)
  },
})

// Trạm y tế: hai cánh thấp mái dốc xanh, gian giữa cao đội biển tròn có trái tim và đường nhịp đập; hiên mái dốc có dốc xe lăn, ghế chờ, xe lăn trước sân. Không vẽ chữ thập.
them({
  ma: 'ch-tram-y-te', ten: 'Trạm y tế', nhom: 'dich-vu', rong: 10, sau: 10,
  chan: [[-4.5, 4.5, -4.5, 0.4], [-1.8, 4.1, 0.4, 2.95], [-4.2, -2.4, 0.4, 1.3], [2.8, 4.0, 3.0, 4.0]],
  diem: [{ x: 0, z: 3.5, nhan: 'vao' }, { x: -3.3, z: 1.9, nhan: 'ngoi' }],
  ve: (P, o) => {
    const M = mauCh(o), TG = '#fbf7ee', LAM = '#8ec5e8', DO = '#ef5d6b', zf = 0.4, W = 8.6, Ds = 4.4, H = 3.0, zc = zf - Ds / 2, zt = zf + 0.5, HT = 4.5
    TAM(P, 9.6, 4.5, 0, 0.07, 2.65, GACH[1])
    BOX(P, W, H, Ds, 0, H / 2, zc, TG); BOX(P, W + 0.08, 0.5, Ds + 0.08, 0, 1.05, zc, LAM)                // hai cánh thấp + dải xanh
    MAIX(P, W + 0.6, 1.2, Ds + 0.7, 0, H, zc, '#6fa8c9')
    BOX(P, 3.2, HT, Ds - 0.4, 0, HT / 2, zc + 0.7, KEM); BOX(P, 3.4, 0.3, Ds - 0.2, 0, HT + 0.15, zc + 0.7, LAM)   // gian giữa cao
    const hy = HT + 2.0, hz = zc + 1.4                                                                    // biển: trái tim có nhịp đập
    for (const s of [-1, 1]) BOX(P, 0.16, 0.7, 0.16, s * 0.7, HT + 0.6, hz - 0.1, KL)
    DIAD(P, 1.6, 0.22, 0, hy, hz - 0.12, KEM, 10); VONG(P, 1.6, 0.13, 0, hy, hz - 0.02, M, 10)
    DUN(P, TIM(2.3), 0.26, 0, hy - 0.05, hz + 0.1, DO)
    const NHIP = [[-0.95, 0], [-0.4, 0], [-0.18, 0.5], [0.1, -0.5], [0.32, 0.22], [0.45, 0], [0.95, 0]]
    for (let i = 0; i < 6; i++) THANH(P, [NHIP[i][0], hy + NHIP[i][1], hz + 0.27], [NHIP[i + 1][0], hy + NHIP[i + 1][1], hz + 0.27], 0.12, KEM)
    BOX(P, 3.4, 0.2, 1.6, 0, 0.1, zt + 0.8, D[3]); BOX(P, 1.8, 0.1, 0.4, 0, 0.05, zt + 1.8, D[3])         // thềm + bậc
    LECH(P, 3.8, 1.8, 0.6, 0.14, 0, 2.6, zt + 0.9, M); for (const s of [-1, 1]) BOX(P, 0.14, 2.5, 0.14, s * 1.6, 1.4, zt + 1.6, KEM)
    DAT(P, (Q) => cuaDoi(Q, 0, 0, M, 1.8, 2.2), 0, zt, 0, 0.2)
    HOPX(P, 2.3, 0.1, 1.2, 2.83, 0.13, zt + 0.7, D[2], 0, -0.055)                                         // dốc xe lăn
    THANH(P, [1.7, 1.1, zt + 1.3], [3.95, 0.9, zt + 1.3], 0.09, KL); for (const [x, h] of [[2.8, 1.0], [3.95, 0.9]]) THANH(P, [x, 0, zt + 1.3], [x, h, zt + 1.3], 0.09, KL)
    for (const s of [-1, 1]) for (const x of [2.5, 3.7]) cuaSo(P, s * x, 2.0, zf, 0.8, 1.0)
    gheBang(P, -3.3, 0.85, 1.6)
    const wx = 3.4, wz = 3.5                                                                              // xe lăn
    for (const s of [-1, 1]) { BANH(P, 0.38, 0.08, wx + s * 0.38, 0.38, wz - 0.05, DEN, 8); BANH(P, 0.12, 0.08, wx + s * 0.3, 0.12, wz + 0.42, DEN, 6); BOX(P, 0.08, 0.08, 0.3, wx + s * 0.33, 1.15, wz - 0.4, KL) }
    BOX(P, 0.6, 0.1, 0.55, wx, 0.55, wz, LAM); BOX(P, 0.6, 0.62, 0.1, wx, 0.9, wz - 0.28, LAM); BOX(P, 0.5, 0.06, 0.2, wx, 0.2, wz + 0.42, KL)
  },
})

// ═════════════════════════ GHÉP (trình diễn, không tính ngân sách) ═════════════════════════

// Dãy phố mua sắm: năm tiệm đứng cạnh nhau, mỗi tiệm một lô 10 × 10, mỗi tiệm một màu. Hộp cản và chỗ đứng lấy từ từng tiệm rồi dời theo vị trí.
const DAY = ['ch-tiem-banh', 'ch-hieu-sach', 'ch-tra-sua', 'ch-tiem-hoa', 'ch-cat-toc']
const monCua = (ma) => DANH_MUC.find((m) => m.ma === ma)
them({
  ma: 'ch-day-pho-mua-sam', ten: 'Dãy phố mua sắm (5 tiệm)', nhom: 'ghep', rong: 50, sau: 10, khongNganSach: true,
  chan: DAY.flatMap((ma, i) => monCua(ma).chan.map((c) => [c[0] + (i - 2) * 10, c[1] + (i - 2) * 10, c[2], c[3]])),
  diem: DAY.flatMap((ma, i) => monCua(ma).diem.map((d) => ({ x: d.x + (i - 2) * 10, z: d.z, nhan: d.nhan }))),
  ve: (P, o) => {
    const k = Math.max(0, T.indexOf(o.pick(T)))
    DAY.forEach((ma, i) => datMon(P, monCua(ma), (i - 2) * 10, 0, { ...o, mau: T[(k + i * 2) % T.length] }))
  },
})
