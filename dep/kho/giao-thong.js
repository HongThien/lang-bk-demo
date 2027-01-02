// KHO HÌNH — MẢNG GIAO THÔNG (hạ tầng: biển báo, đồ trên đường, ô đường ray, công trình). Luật: PHONG-CACH.md.
// Chưa có gì của file này được ../main.js nhập. Phương tiện nằm ở xe.js, ô đường bộ nằm ở dat.js; file này chỉ nhập hai file đó cho MỤC GHÉP THỬ.
// Món đặt ở gốc toạ độ, đáy ở y = 0, MẶT TRƯỚC hướng +z. 31 mục trong 4 nhóm, thêm 2 mục ghép:
//   bien-bao (8)   : cột + mặt biển, hình vẽ nổi, KHÔNG chữ. Mặt biển quay về +z; người đi tới từ phía +z thì nhìn thấy.
//   tren-duong (8) : đồ lẻ. Đèn tín hiệu nhận `o.sang` ('do' | 'vang' | 'xanh'; đèn đi bộ: 'do' | 'xanh') thì chỉ đèn đó sáng, không truyền thì sáng cả.
//                    Chắn tàu nhận `o.mo` = góc nâng cần (rad, 0 = hạ ngang, π / 2 = dựng đứng); cần là ĐOẠN RIÊNG quay quanh `banLe`.
//   o-ray (4)      : ô đường ray, `nganSach: 60`. Cạnh ô = O_DAT của dat.js (6), tâm ở gốc, không phần nào thò khỏi ô. Nền cỏ cao như ô cỏ của dat.js (0,02);
//                    riêng ô ray cắt đường bộ có nền cao như ô đường (0,03) và viền như ô đường. Hướng viết như dat.js: T = −x · P = +x · D = +z · X = −z.
//                    `ray` = các phía có đường ray nối ra, `noi` = các phía có đường bộ nối ra. Xoay ô bằng ry của datMon (bội của 90°).
//                    Tim đường ray luôn cắt mép ô ở chính giữa. Hai thanh ray cách tim NUA_KHO_RAY (khớp bánh tàu của xe.js), đỉnh ray cao Y_RAY:
//                    đặt đầu tàu, toa tàu lên ray thì nâng y = Y_RAY (`datMon(…, y = Y_RAY)`).
//   cong-trinh (11): `nganSach: 800`, có `rong`, `sau`, `chan` (hộp cản người đi [[x0, x1, z0, z1], …]), `diem` (chỗ em đứng làm việc: TRONG ô rong × sau, NGOÀI mọi hộp cản).
//                    Thêm khi cần: `choXe` [{ x, z, ry, y? }] chỗ đỗ xe / thuyền / trực thăng · `ngoi` [[x, y, z]] điểm hông chỗ ngồi · `choDung` [{ x, y, z, nhan }] chỗ đứng trên cao
//                    · `loiDi` [[x0, x1, z0, z1, y]] phần đi được nằm trên cao hoặc trên mặt nước · `thang` [{ x, z0, y0, z1, y1, rong }] cầu thang (chân → đỉnh)
//                    · `matSan` / `matCau` cao độ mặt đứng được · `doc` [{ x0, y0, x1, y1, z0, z1 }] mặt dốc đi được (cầu dẫn) · `loiQua` [[x0, x1, z0, z1]] + `caoThong` khoảng chui qua bên dưới (hầm, cầu vượt)
//                    · `ray: { z }` chỗ nên đặt tim đường ray cạnh nhà ga, sân ga · `bo: { z }` mép bờ của bến thuyền (phía z nhỏ hơn là nước) · `noi` như ô đường.
//   ghep (2, ngoài 31): nút giao có đường ray · cầu vượt có hai cầu dẫn; chỉ để soi các mục đứng cạnh nhau, phố không dùng.
// Mọi biển, bảng để TRỐNG phần chữ (mặt kem). Màu biển báo cố định (đỏ, xanh, vàng) để dễ nhận, không theo `o.mau`.
//
// CẦN THÊM Ở LÕI (đang viết tạm ở khối HÀM TẠM): CUM dựng một cụm mảnh rồi phóng / xoay ba trục / dời cả cụm (như datMon nhưng nhận hàm)
//   · TG tam giác, tứ giác rời theo toạ độ đỉnh (mặt dốc, thanh ray, mái lệch) · HOPM hộp chỉ vẽ những mặt cần (ô đất 10 tam giác thay cho 12, viền 8)
//   · MAT đa giác phẳng dựng đứng nhìn từ +z (hình vẽ trên biển) · DIAZ đĩa dựng đứng · VANHZ vành / cung vành dựng đứng · TAMZ tấm chữ nhật dựng đứng · VACH nét thẳng trên mặt đứng
//   · VOMZ vòm dẹt nhìn từ +z (mặt gương lồi, bóng đèn tín hiệu) · cuaSo, dongHo, ghe (cửa sổ phẳng, đồng hồ không số, ghế băng: mảng công trình chắc cũng cần).
// CẦN THÊM Ở LÕI (hoặc dat.js xuất ra): cao độ mặt cỏ, mặt đường, mặt viền của ô đất (0,02 · 0,03 · 0,10) — file này đang chép lại số.
// GHI CHO LÕI: `DIA` (đỉnh đầu ở +x) và `CYL` / `COT` / `TRUN` (đỉnh đầu ở +z) cùng số cạnh chỉ khớp đỉnh khi số cạnh chia hết cho 4; DIAZ ở đây có tham số `pha` để bù.
import * as THREE from 'three'
import { BOX, CYL, BALL, HIP, THEM, HOPX, THANH, COT, TRUN, HAT, DIA, TAM, VONG, DUN, toi, nhat, datMon, MAU } from './loi.js'
import { DANH_MUC as KHO_DAT, O_DAT } from './dat.js'
import { DANH_MUC as KHO_XE } from './xe.js'

export const NGAN_SACH = 200      // đồ lẻ, biển báo
export const NS_CONG_TRINH = 800  // công trình
export const NS_O_RAY = 60        // một ô đường ray
export const Y_RAY = 0.17         // đỉnh thanh ray
export const NUA_KHO_RAY = 0.72   // thanh ray cách tim đường ray chừng này (bánh tàu của xe.js ở x = ±0,72)

// ───────────── màu cố định của mảng ─────────────
const DEN = MAU.den, KL = MAU.kimLoai, KEM = MAU.kem, DV = MAU.denVang, GO = MAU.go, KINH = MAU.kinh, DA = MAU.da
const XAM = MAU.xam[0], XAM2 = MAU.xam[1]
const DO = '#e5484d', XANH = '#2f80d8', VANG = MAU.tuoi[7], CAM = '#ff9f43', LUC = '#58c86a', CHANH = '#d6ee52', GUONG = '#cfe8f4'
const SOI = '#c6bda9', TA_VET = '#8a6a4a'
const TAU = Math.PI * 2, DEG = Math.PI / 180
const E = 0.012 // tấm phẳng nằm trên nền chừng này để không nhấp nháy (cùng số với dat.js)
const Y_CO = 0.02, Y_DUONG = 0.03, Y_VIEN = 0.10 // cao độ mặt cỏ, mặt đường, mặt viền: CÙNG SỐ với dat.js (file đó không xuất các số này)

// ───────────── HÀM TẠM (chờ đưa vào lõi) ─────────────
// dựng vài mảnh bằng ve(Q) rồi phóng s, xoay (rx → rz → ry) và dời cả cụm
function CUM(P, ve, { s = 1, rx = 0, rz = 0, ry = 0, x = 0, y = 0, z = 0 } = {}) {
  const Q = []; ve(Q)
  for (const g of Q) { if (s !== 1) g.scale(s, s, s); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); P.push(g) }
}
// tam giác / tứ giác rời: ds = [[a, b, c] hoặc [a, b, c, d], …], mỗi đỉnh [x, y, z], đi NGƯỢC chiều kim đồng hồ khi nhìn từ phía mặt ngoài.
// ngua = true: tự lật để mặt nào cũng ngửa lên trời (dùng cho mặt dốc, mái, thanh ray; không dùng cho mặt đứng)
function TG(P, ds, col, ngua = false) {
  const v = []
  for (const t of ds) for (let [a, b, c] of (t.length === 4 ? [[t[0], t[1], t[2]], [t[0], t[2], t[3]]] : [t])) {
    if (ngua && (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) < 0) [b, c] = [c, b]
    v.push(...a, ...b, ...c)
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3)); g.computeVertexNormals(); THEM(P, g, col)
}
// hộp thẳng trục chỉ vẽ các mặt ghi trong `mat`: x = mặt phía −x · X = +x · y = đáy · Y = nóc · z = −z · Z = +z (mỗi mặt 2 tam giác)
function HOPM(P, x0, x1, y0, y1, z0, z1, col, mat = 'xXYzZ') {
  const q = []
  if (mat.includes('X')) q.push([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]])
  if (mat.includes('x')) q.push([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]])
  if (mat.includes('Y')) q.push([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]])
  if (mat.includes('y')) q.push([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]])
  if (mat.includes('Z')) q.push([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]])
  if (mat.includes('z')) q.push([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]])
  TG(P, q, col)
}
const hinh = (pts) => { const s = new THREE.Shape(); pts.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]))); s.closePath(); return s }
// đa giác phẳng dựng đứng, mặt quay về +z: pts = [[x, y], …] tính từ tâm (x, y, z) — n − 2 tam giác
const MAT = (P, pts, x, y, z, col) => { const g = new THREE.ShapeGeometry(hinh(pts)); g.translate(x, y, z); THEM(P, g, col) }
// đĩa dựng đứng nhìn từ +z (seg tam giác); pha = góc xoay để khớp đỉnh với trụ
const DIAZ = (P, r, x, y, z, col, seg = 8, pha = 0) => { const g = new THREE.CircleGeometry(r, seg); if (pha) g.rotateZ(pha); g.translate(x, y, z); THEM(P, g, col) }
// vành (hoặc cung vành từ góc a0, dài da) dựng đứng nhìn từ +z — 2 × seg tam giác
const VANHZ = (P, rT, rN, x, y, z, col, seg = 8, a0 = 0, da = TAU) => { const g = new THREE.RingGeometry(rT, rN, seg, 1, a0, da); g.translate(x, y, z); THEM(P, g, col) }
// tấm chữ nhật dựng đứng nhìn từ +z, xoay rz trong mặt đứng — 2 tam giác
const TAMZ = (P, w, h, x, y, z, col, rz = 0) => { const g = new THREE.PlaneGeometry(w, h); if (rz) g.rotateZ(rz); g.translate(x, y, z); THEM(P, g, col) }
// nét thẳng dày t nối a → b ([x, y] tính từ tâm (x, y)) trên mặt đứng z — 2 tam giác
const VACH = (P, a, b, t, x, y, z, col) => TAMZ(P, Math.hypot(b[0] - a[0], b[1] - a[1]), t, x + (a[0] + b[0]) / 2, y + (a[1] + b[1]) / 2, z, col, Math.atan2(b[1] - a[1], b[0] - a[0]))
// vòm dẹt nhìn từ +z: bán kính r, nhô cao `cao` (3 × seg tam giác)
const VOMZ = (P, r, cao, x, y, z, col, seg = 8) => { const g = new THREE.SphereGeometry(r, seg, 2, 0, TAU, 0, Math.PI / 2); g.rotateX(Math.PI / 2); g.scale(1, 1, cao / r); g.translate(x, y, z); THEM(P, g, col) }
const daGiac = (n, r, pha = 0) => Array.from({ length: n }, (_, i) => { const a = pha + i * TAU / n; return [r * Math.cos(a), r * Math.sin(a)] })
const TIA_SET = (s) => [[0.12, 0.5], [-0.2, -0.06], [-0.02, -0.06], [-0.12, -0.5], [0.2, 0.08], [0.02, 0.08]].map((p) => [p[0] * s, p[1] * s])

// ═════════════ BIỂN BÁO: mặt biển vẽ quanh tâm (0, y, z), dày 0,06; hình vẽ nằm trên mặt trước ═════════════
const cotBien = (P, h = 2.5) => { CYL(P, 0.17, 0.21, 0.1, 0, 0.05, 0, XAM, 6); CYL(P, 0.055, 0.06, h, 0, 0.1 + h / 2, 0, KL, 6) }
// mặt biển tròn: vành kem + lòng màu
const bienTron = (P, y, z, col, r = 0.5) => { TRUN(P, r, 0.06, 0, y, z, KEM, 10, 'z'); DIAZ(P, r - 0.06, 0, y, z + 0.03 + E, col, 10, Math.PI / 10) }
// lưng biển màu kem cho biển không tròn (đa giác đối xứng trái phải), để nhìn từ sau biển nào cũng một màu
const lungBien = (P, pts, y, z) => CUM(P, (Q) => MAT(Q, pts, 0, 0, 0, KEM), { ry: Math.PI, y, z: z - 0.03 - E })
const MAT_BIEN = {
  // dừng lại: bát giác đỏ, bàn tay kem xoè
  dung: (P, y, z) => {
    DUN(P, daGiac(8, 0.5, Math.PI / 8), 0.06, 0, y, z, KEM); MAT(P, daGiac(8, 0.44, Math.PI / 8), 0, y, z + 0.03 + E, DO)
    const zz = z + 0.03 + 2 * E
    TAMZ(P, 0.27, 0.2, 0.02, y - 0.12, zz, KEM); TAMZ(P, 0.17, 0.1, 0.02, y - 0.25, zz, KEM)
    ;[[-0.085, 0.2], [-0.015, 0.26], [0.055, 0.24], [0.125, 0.17]].forEach(([x, h]) => TAMZ(P, 0.058, h, x, y - 0.03 + h / 2, zz, KEM))
    VACH(P, [-0.1, -0.16], [-0.22, -0.02], 0.07, 0, y, zz, KEM)
  },
  // cấm vào: đĩa đỏ, vạch kem nằm ngang
  camVao: (P, y, z) => { bienTron(P, y, z, DO); TAMZ(P, 0.6, 0.16, 0, y, z + 0.03 + 2 * E, KEM) },
  // đi chậm: tam giác vàng viền đỏ, con ốc sên
  diCham: (P, y, z) => {
    DUN(P, daGiac(3, 0.62, Math.PI / 2), 0.06, 0, y, z, DO); MAT(P, daGiac(3, 0.46, Math.PI / 2), 0, y, z + 0.03 + E, VANG); lungBien(P, daGiac(3, 0.62, Math.PI / 2), y, z)
    const zz = z + 0.03 + 2 * E, yy = y - 0.02
    MAT(P, [[-0.3, -0.18], [0.14, -0.18], [0.21, -0.12], [0.21, 0.03], [0.11, 0.03], [0.11, -0.1], [-0.22, -0.1]], 0, yy, zz, DEN) // thân ốc, đầu ngẩng
    VACH(P, [0.13, 0.03], [0.115, 0.12], 0.03, 0, yy, zz, DEN); VACH(P, [0.185, 0.03], [0.185, 0.12], 0.03, 0, yy, zz, DEN)    // hai râu
    DIAZ(P, 0.14, -0.07, yy + 0.035, zz, DEN, 8); VANHZ(P, 0.045, 0.085, -0.07, yy + 0.035, zz + E, VANG, 8)                     // vỏ ốc có vòng xoáy
  },
  // trẻ em qua đường: biển năm cạnh vàng chanh, hai bạn nhỏ dắt tay
  treEm: (P, y, z) => {
    const nam = [[-0.47, -0.46], [0.47, -0.46], [0.47, 0.1], [0, 0.56], [-0.47, 0.1]]
    DUN(P, nam, 0.06, 0, y, z, DEN); lungBien(P, nam, y, z); MAT(P, nam.map((p) => [p[0] * 0.87, p[1] * 0.87 + 0.005]), 0, y, z + 0.03 + E, CHANH)
    const zz = z + 0.03 + 2 * E
    DIAZ(P, 0.065, -0.12, y + 0.2, zz, DEN, 6); MAT(P, [[-0.2, -0.1], [-0.04, -0.1], [-0.08, 0.12], [-0.16, 0.12]], 0, y, zz, DEN)   // bạn lớn
    VACH(P, [-0.15, -0.1], [-0.2, -0.31], 0.045, 0, y, zz, DEN); VACH(P, [-0.09, -0.1], [-0.05, -0.31], 0.045, 0, y, zz, DEN)
    DIAZ(P, 0.055, 0.15, y + 0.06, zz, DEN, 6); MAT(P, [[0.08, -0.17], [0.22, -0.17], [0.18, -0.01], [0.12, -0.01]], 0, y, zz, DEN) // bạn nhỏ
    VACH(P, [0.12, -0.17], [0.09, -0.31], 0.04, 0, y, zz, DEN); VACH(P, [0.18, -0.17], [0.22, -0.31], 0.04, 0, y, zz, DEN)
    VACH(P, [-0.07, 0.07], [0.02, -0.05], 0.04, 0, y, zz, DEN); VACH(P, [0.13, -0.04], [0.02, -0.05], 0.04, 0, y, zz, DEN)       // dắt tay
    VACH(P, [-0.17, 0.08], [-0.26, -0.05], 0.04, 0, y, zz, DEN); VACH(P, [0.19, -0.04], [0.27, -0.13], 0.035, 0, y, zz, DEN)
  },
  // đường cho xe đạp: đĩa xanh, xe đạp kem
  xeDap: (P, y, z) => {
    bienTron(P, y, z, XANH)
    const zz = z + 0.03 + 2 * E, yy = y - 0.01, R = [-0.18, -0.1], F = [0.18, -0.1], B = [-0.01, -0.1], S = [-0.06, 0.09], H = [0.11, 0.09]
    for (const c of [R, F]) VANHZ(P, 0.08, 0.125, c[0], yy + c[1], zz, KEM, 8)
    for (const [a, b] of [[R, B], [B, S], [R, S], [S, H], [B, H], [H, F]]) VACH(P, a, b, 0.034, 0, yy, zz, KEM)
    VACH(P, H, [0.09, 0.16], 0.034, 0, yy, zz, KEM); VACH(P, [0.04, 0.16], [0.16, 0.17], 0.04, 0, yy, zz, KEM)                   // cổ lái, ghi đông
    VACH(P, [-0.12, 0.12], [-0.01, 0.12], 0.05, 0, yy, zz, KEM)                                                                // yên
  },
  // chỗ đỗ xe: biển vuông xanh, ô tô kem nằm trong ô đỗ
  doXe: (P, y, z) => {
    BOX(P, 0.92, 0.92, 0.06, 0, y, z, KEM); TAMZ(P, 0.8, 0.8, 0, y, z + 0.03 + E, XANH)
    const zz = z + 0.03 + 2 * E, yy = y + 0.05
    MAT(P, [[-0.29, -0.08], [0.29, -0.08], [0.29, 0.05], [0.2, 0.07], [0.11, 0.2], [-0.13, 0.2], [-0.21, 0.07], [-0.29, 0.05]], 0, yy, zz, KEM)
    for (const x of [-0.17, 0.17]) DIAZ(P, 0.08, x, yy - 0.1, zz, KEM, 8)
    MAT(P, [[-0.11, 0.08], [-0.02, 0.08], [-0.02, 0.16], [-0.07, 0.16]], 0, yy, zz + E, XANH); MAT(P, [[0.02, 0.08], [0.13, 0.08], [0.08, 0.16], [0.02, 0.16]], 0, yy, zz + E, XANH) // hai kính
    TAMZ(P, 0.72, 0.045, 0, y - 0.25, zz, KEM); for (const x of [-0.34, 0.34]) TAMZ(P, 0.045, 0.2, x, y - 0.17, zz, KEM)             // ô đỗ
  },
  // vòng xuyến: đĩa xanh, ba mũi tên kem chạy vòng ngược chiều kim đồng hồ
  vongXuyen: (P, y, z) => {
    bienTron(P, y, z, XANH)
    const zz = z + 0.03 + 2 * E, c = (r, a) => [r * Math.cos(a), r * Math.sin(a)]
    for (let k = 0; k < 3; k++) {
      const a0 = (k * 120 + 15) * DEG, a1 = a0 + 72 * DEG
      VANHZ(P, 0.2, 0.29, 0, y, zz, KEM, 3, a0, 72 * DEG); MAT(P, [c(0.38, a1), c(0.11, a1), c(0.245, a1 + 32 * DEG)], 0, y, zz, KEM)
    }
  },
  // công trường: tam giác vàng viền đỏ, cái xẻng cắm vào đống đất
  congTruong: (P, y, z) => {
    DUN(P, daGiac(3, 0.62, Math.PI / 2), 0.06, 0, y, z, DO); MAT(P, daGiac(3, 0.46, Math.PI / 2), 0, y, z + 0.03 + E, VANG); lungBien(P, daGiac(3, 0.62, Math.PI / 2), y, z)
    const zz = z + 0.03 + 2 * E, yy = y - 0.02
    MAT(P, [[-0.35, -0.2], [-0.03, -0.2], [-0.08, -0.1], [-0.18, -0.05], [-0.28, -0.1]], 0, yy, zz, DEN)                         // đống đất
    const t = [0.03, -0.19], u = [0.26, 0.966], v = [-0.966, 0.26], d = (a, b) => [t[0] + a * u[0] + b * v[0], t[1] + a * u[1] + b * v[1]] // xẻng dựng chếch: t = mũi lưỡi, u = dọc cán
    MAT(P, [d(0, 0), d(0.06, -0.075), d(0.18, -0.075), d(0.18, 0.075), d(0.06, 0.075)], 0, yy, zz, DEN)                         // lưỡi xẻng nhọn
    VACH(P, d(0.18, 0), d(0.37, 0), 0.04, 0, yy, zz, DEN); VACH(P, d(0.37, -0.05), d(0.37, 0.05), 0.04, 0, yy, zz, DEN)        // cán và tay cầm
  },
}
const bien = (ma, ten, mat, them) => ({ ma, ten, nhom: 'bien-bao', rong: 2.2, ve: (P) => { cotBien(P); MAT_BIEN[mat](P, 2.5, 0.085); if (them) them(P) } })
const BIEN_BAO = [
  bien('gt-bien-dung-lai', 'Biển dừng lại', 'dung'),
  bien('gt-bien-cam-vao', 'Biển cấm vào', 'camVao'),
  bien('gt-bien-di-cham', 'Biển đi chậm', 'diCham'),
  bien('gt-bien-tre-em', 'Biển trẻ em qua đường', 'treEm'),
  bien('gt-bien-xe-dap', 'Biển đường cho xe đạp', 'xeDap'),
  bien('gt-bien-do-xe', 'Biển chỗ đỗ xe', 'doXe'),
  bien('gt-bien-vong-xuyen', 'Biển vòng xuyến', 'vongXuyen'),
  {
    ma: 'gt-bien-cong-truong', ten: 'Biển công trường', nhom: 'bien-bao', rong: 2.2,
    // biển tạm đặt trên giá chữ A, có thanh chắn sọc và bao cát chặn chân
    ve: (P) => {
      for (const s of [-1, 1]) { THANH(P, [s * 0.44, 0, 0.3], [s * 0.36, 1.12, 0], 0.06, KL); THANH(P, [s * 0.44, 0, -0.42], [s * 0.36, 1.12, 0], 0.06, KL) }
      MAT_BIEN.congTruong(P, 1.12, 0.14)
      BOX(P, 1.06, 0.17, 0.05, 0, 0.36, 0.23, KEM); for (const x of [-0.32, 0, 0.32]) MAT(P, [[-0.11, -0.085], [0.03, -0.085], [0.11, 0.085], [-0.03, 0.085]], x, 0.36, 0.256 + E, CAM)
      HAT(P, 0.2, 0, 0.09, -0.3, '#d9c7a3', 1.5, 0.5, 0.9)
    },
  },
]

// ═════════════ ĐỒ LẺ TRÊN ĐƯỜNG (8) ═════════════
const TREN_DUONG = [
  {
    ma: 'gt-den-tin-hieu', ten: 'Đèn tín hiệu cho xe', nhom: 'tren-duong', rong: 2.4,
    ve: (P, o) => {
      const sang = o && o.sang, den = (k, col) => (sang && sang !== k ? toi(col, 0.62) : col)
      CYL(P, 0.2, 0.25, 0.14, 0, 0.07, 0, XAM, 6); CYL(P, 0.08, 0.1, 2.5, 0, 1.39, 0, XAM, 6)
      BOX(P, 0.78, 1.6, 0.06, 0, 3.24, -0.03, VANG)                            // bảng nền vàng cho nổi
      BOX(P, 0.52, 1.38, 0.36, 0, 3.24, 0.15, XAM)                             // hộp đèn
      for (const [k, col, y] of [['do', '#ff5a52', 3.66], ['vang', '#ffe14a', 3.24], ['xanh', '#5df07a', 2.82]]) {
        VOMZ(P, 0.16, 0.09, 0, y, 0.33, den(k, col), 8); HOPX(P, 0.42, 0.05, 0.2, 0, y + 0.19, 0.41, DEN, 0.25) // mắt đèn lồi và mái che
      }
    },
  },
  {
    ma: 'gt-den-di-bo', ten: 'Đèn cho người đi bộ', nhom: 'tren-duong', rong: 2.2,
    ve: (P, o) => {
      const sang = o && o.sang, do_ = sang === 'xanh' ? toi(DO, 0.62) : DO, xanh = sang === 'do' ? toi(LUC, 0.62) : LUC
      CYL(P, 0.18, 0.22, 0.12, 0, 0.06, 0, XAM, 6); CYL(P, 0.07, 0.08, 2.0, 0, 1.12, 0, XAM, 6)
      BOX(P, 0.6, 1.14, 0.3, 0, 2.66, 0.08, XAM); BOX(P, 0.7, 0.06, 0.44, 0, 3.26, 0.13, DEN)        // hộp đèn và mái
      const z1 = 0.23 + E, z2 = 0.23 + 2 * E
      for (const y of [2.94, 2.38]) TAMZ(P, 0.48, 0.48, 0, y, z1, DEN)
      DIAZ(P, 0.06, 0, 3.1, z2, do_, 6); TAMZ(P, 0.16, 0.19, 0, 2.94, z2, do_); for (const x of [-0.045, 0.045]) TAMZ(P, 0.06, 0.15, x, 2.78, z2, do_)   // người đỏ đứng yên
      DIAZ(P, 0.06, 0.03, 2.54, z2, xanh, 6); VACH(P, [0.03, 0.09], [-0.02, -0.07], 0.11, 0, 2.38, z2, xanh)                                       // người xanh bước
      VACH(P, [-0.02, -0.06], [0.11, -0.2], 0.055, 0, 2.38, z2, xanh); VACH(P, [-0.02, -0.06], [-0.13, -0.19], 0.055, 0, 2.38, z2, xanh)
      VACH(P, [0.02, 0.06], [0.14, -0.02], 0.045, 0, 2.38, z2, xanh); VACH(P, [0.01, 0.06], [-0.12, 0.02], 0.045, 0, 2.38, z2, xanh)
      BOX(P, 0.24, 0.32, 0.16, 0, 1.15, 0.1, VANG); DIAZ(P, 0.06, 0, 1.13, 0.18 + E, DO, 6)                                                       // hộp nút bấm
    },
  },
  {
    ma: 'gt-chan-tau', ten: 'Chắn tàu', nhom: 'tren-duong', rong: 6.2, tru: [-2.2, 0], banLe: [-2.2, 1.0, 0.23],
    // CẦN CHẮN LÀ ĐOẠN RIÊNG: vẽ trong hệ toạ độ có gốc ở bản lề, cần chạy về +x; CUM xoay đoạn đó quanh trục z một góc `o.mo` rồi đặt vào `banLe`.
    ve: (P, o) => {
      const mo = (o && o.mo) || 0, X0 = -2.2
      BOX(P, 0.6, 0.16, 0.6, X0, 0.08, 0, XAM); BOX(P, 0.32, 1.2, 0.32, X0, 0.76, 0, KEM); BOX(P, 0.34, 0.22, 0.34, X0, 0.5, 0, DO) // bệ, trụ, khoang đỏ
      CUM(P, (Q) => { // ĐOẠN CẦN CHẮN
        BOX(Q, 5.5, 0.14, 0.1, 2.15, 0, 0, KEM); for (const x of [0.55, 1.65, 2.75, 3.85]) BOX(Q, 0.55, 0.15, 0.11, x, 0, 0, DO)
        BOX(Q, 0.5, 0.36, 0.2, -0.55, 0, 0, XAM)                               // đối trọng
      }, { rz: mo, x: X0, y: 1.0, z: 0.23 })
      BOX(P, 0.1, 1.3, 0.1, X0, 2.0, -0.02, XAM); BOX(P, 0.9, 0.1, 0.1, X0, 2.02, -0.02, XAM)                                   // cột và xà đèn báo
      for (const s of [-1, 1]) { BOX(P, 0.34, 0.34, 0.12, X0 + s * 0.38, 2.02, 0.03, DEN); DIAZ(P, 0.13, X0 + s * 0.38, 2.02, 0.09 + E, DO, 8) }
      for (const s of [-1, 1]) HOPX(P, 1.0, 0.15, 0.05, X0, 2.62, 0, KEM, 0, s * 0.62)                                        // biển chéo chữ X
    },
  },
  {
    ma: 'gt-coc-tieu-rao', ten: 'Cọc tiêu và rào công trường', nhom: 'tren-duong', rong: 3.6,
    ve: (P) => {
      for (const s of [-1, 1]) { THANH(P, [s * 0.8, 0, 0.3], [s * 0.8, 1.0, 0], 0.07, KL); THANH(P, [s * 0.8, 0, -0.3], [s * 0.8, 1.0, 0], 0.07, KL) }
      BOX(P, 1.9, 0.28, 0.06, 0, 0.82, 0.1, KEM); for (const x of [-0.62, 0, 0.62]) MAT(P, [[-0.2, -0.14], [0.06, -0.14], [0.2, 0.14], [-0.06, 0.14]], x, 0.82, 0.13 + E, DO)
      BOX(P, 1.9, 0.16, 0.05, 0, 0.42, 0.21, KEM); TAMZ(P, 0.5, 0.16, 0, 0.42, 0.235 + E, DO)
      CYL(P, 0.1, 0.1, 0.16, 0, 1.08, 0, VANG, 5)                              // đèn chớp
      for (const [x, z] of [[-1.4, 0.3], [1.4, -0.15]]) { BOX(P, 0.44, 0.05, 0.44, x, 0.025, z, CAM); CYL(P, 0.04, 0.17, 0.6, x, 0.35, z, CAM, 5); COT(P, 0.148, 0.14, x, 0.2, z, KEM, 5, 0.118) }
    },
  },
  {
    ma: 'gt-go-giam-toc', ten: 'Gờ giảm tốc', nhom: 'tren-duong', rong: 5.4, khongNguoiMau: true,
    // gờ chạy dọc trục x, dài 5 (vừa lòng một ô đường), bảy khoang vàng đen
    ve: (P) => {
      const L = 5, n = 7, w0 = 0.42, w1 = 0.17, h = 0.16
      for (let i = 0; i < n; i++) {
        const x0 = -L / 2 + i * L / n, x1 = x0 + L / n
        TG(P, [[[x0, h, w1], [x1, h, w1], [x1, h, -w1], [x0, h, -w1]], [[x0, 0, w0], [x1, 0, w0], [x1, h, w1], [x0, h, w1]], [[x0, h, -w1], [x1, h, -w1], [x1, 0, -w0], [x0, 0, -w0]]], i % 2 ? XAM : VANG, true)
      }
      TG(P, [[[-L / 2, 0, -w0], [-L / 2, 0, w0], [-L / 2, h, w1], [-L / 2, h, -w1]], [[L / 2, 0, w0], [L / 2, 0, -w0], [L / 2, h, -w1], [L / 2, h, w1]]], VANG)
    },
  },
  {
    ma: 'gt-guong-cau-loi', ten: 'Gương cầu lồi', nhom: 'tren-duong', rong: 2.2,
    ve: (P) => {
      CYL(P, 0.2, 0.24, 0.12, 0, 0.06, 0, XAM, 6); CYL(P, 0.06, 0.07, 2.5, 0, 1.37, 0, CAM, 6)
      BOX(P, 0.1, 0.1, 0.34, 0, 2.5, 0.14, XAM)                                // tay đỡ
      CUM(P, (Q) => {
        TRUN(Q, 0.54, 0.08, 0, 0, 0, CAM, 8, 'z'); VOMZ(Q, 0.47, 0.13, 0, 0, 0.04, GUONG, 8)
        DIAZ(Q, 0.09, -0.17, 0.18, 0.165, KEM, 6)                              // vệt sáng
        HOPX(Q, 0.86, 0.05, 0.28, 0, 0.57, 0.1, CAM, 0.2)                      // mái che
      }, { rx: 0.22, y: 2.66, z: 0.34 })
    },
  },
  {
    ma: 'gt-cot-cay-so', ten: 'Cột cây số', nhom: 'tren-duong', rong: 1.8,
    ve: (P) => {
      BOX(P, 0.84, 0.1, 0.52, 0, 0.05, 0, DA[1]); BOX(P, 0.62, 0.5, 0.34, 0, 0.35, 0, KEM)
      DUN(P, [[-0.31, 0], [0.31, 0], [0.31, 0.12], [0.2, 0.3], [0, 0.37], [-0.2, 0.3], [-0.31, 0.12]], 0.34, 0, 0.6, 0, DO)     // đầu cột đỏ, lưng vòm
      BOX(P, 0.4, 0.08, 0.36, 0, 0.32, 0, DO)                                  // vạch đỏ thay cho con số
      HAT(P, 0.2, 0.42, 0.1, 0.22, MAU.la[1], 1, 0.55, 0.8); HAT(P, 0.16, -0.42, 0.1, -0.2, MAU.la[2], 1, 0.55, 0.8)
    },
  },
  {
    ma: 'gt-tru-sac', ten: 'Trụ sạc xe điện', nhom: 'tren-duong', rong: 2.2,
    ve: (P) => {
      BOX(P, 0.9, 0.1, 0.62, 0, 0.05, 0, DA[1]); BOX(P, 0.56, 1.45, 0.38, 0, 0.825, 0, KEM); BOX(P, 0.62, 0.16, 0.44, 0, 1.63, 0, LUC) // bệ, thân, mũ xanh
      TAMZ(P, 0.42, 0.28, 0, 1.3, 0.19 + E, XAM); TAMZ(P, 0.3, 0.06, 0, 1.3, 0.19 + 2 * E, LUC)                                // màn hình
      MAT(P, TIA_SET(0.56), 0, 0.72, 0.19 + E, LUC)                            // tia sét
      BOX(P, 0.14, 0.36, 0.22, 0.35, 1.0, 0.05, XAM); BOX(P, 0.1, 0.18, 0.12, 0.35, 1.2, 0.18, LUC)                            // hộp cắm và tay cầm phích
      THANH(P, [0.35, 0.84, 0.08], [0.5, 0.42, 0.12], 0.05, DEN); THANH(P, [0.5, 0.42, 0.12], [0.3, 0.2, 0.08], 0.05, DEN)        // dây sạc võng
    },
  },
]

// ═════════════ Ô ĐƯỜNG RAY (4): mỗi ô không quá NS_O_RAY tam giác ═════════════
const NEN5 = (P, y, col) => HOPM(P, -O_DAT / 2, O_DAT / 2, y - 0.2, y, -O_DAT / 2, O_DAT / 2, col) // nền ô không vẽ mặt đáy: 10 tam giác
// thanh ray dạng mái hai dốc (4 tam giác một đoạn) chạy qua dãy [[x, z], [nx, nz]] = điểm trên tim thanh + hướng ngang vuông góc với thanh
function RAY(P, ds, yb = Y_CO + 0.005) {
  const q = [], w = 0.075
  for (let i = 0; i + 1 < ds.length; i++) {
    const [[ax, az], [anx, anz]] = ds[i], [[bx, bz], [bnx, bnz]] = ds[i + 1]
    q.push([[ax - anx * w, yb, az - anz * w], [bx - bnx * w, yb, bz - bnz * w], [bx, Y_RAY, bz], [ax, Y_RAY, az]], [[ax, Y_RAY, az], [bx, Y_RAY, bz], [bx + bnx * w, yb, bz + bnz * w], [ax + anx * w, yb, az + anz * w]])
  }
  TG(P, q, KL, true)
}
const rayThang = (z) => [[[-3, z], [0, 1]], [[3, z], [0, 1]]]
// cung tròn tâm (cx, cz), bán kính r, từ góc a0 tới a1 (độ; 0° = +x, 90° = +z), chia n đoạn
const rayCung = (cx, cz, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * DEG, c = Math.cos(a), s = Math.sin(a); return [[cx + r * c, cz + r * s], [c, s]] })
// dải nằm phẳng giữa hai bán kính r0, r1 trên cung a0 → a1 (2 × n tam giác): nền sỏi của khúc cong
function BANG(P, cx, cz, r0, r1, a0, a1, n, y, col) {
  const q = []
  for (let i = 0; i < n; i++) { const a = (a0 + (a1 - a0) * i / n) * DEG, b = (a0 + (a1 - a0) * (i + 1) / n) * DEG; q.push([[cx + r0 * Math.cos(a), y, cz + r0 * Math.sin(a)], [cx + r1 * Math.cos(a), y, cz + r1 * Math.sin(a)], [cx + r1 * Math.cos(b), y, cz + r1 * Math.sin(b)], [cx + r0 * Math.cos(b), y, cz + r0 * Math.sin(b)]]) }
  TG(P, q, col, true)
}
const taVet = (P, x, z = 0, d = 2.0) => TAM(P, 0.36, d, x, Y_CO + 2 * E, z, TA_VET)
const O_RAY = [
  {
    ma: 'gt-ray-thang', ten: 'Ô ray thẳng', nhom: 'o-ray', ray: 'TP', rong: 6, nganSach: NS_O_RAY, khongNguoiMau: true,
    ve: (P) => {
      NEN5(P, Y_CO, MAU.co[0]); TAM(P, O_DAT, 2.6, 0, Y_CO + E, 0, SOI)
      for (const x of [-2.4, -1.2, 0, 1.2, 2.4]) taVet(P, x)
      for (const s of [-1, 1]) RAY(P, rayThang(s * NUA_KHO_RAY))
    },
  },
  {
    ma: 'gt-ray-cong', ten: 'Ô ray cong', nhom: 'o-ray', ray: 'PD', rong: 6, nganSach: NS_O_RAY, khongNguoiMau: true,
    // nối phải và dưới như ô `duong-cua` của dat.js: tim ray là cung bán kính 3 quanh góc (3, 3)
    ve: (P) => {
      NEN5(P, Y_CO, MAU.co[0]); BANG(P, 3, 3, 1.7, 4.3, 180, 270, 4, Y_CO + E, SOI)
      for (const a of [189, 207, 225, 243, 261]) TAM(P, 2.0, 0.36, 3 + 3 * Math.cos(a * DEG), Y_CO + 2 * E, 3 + 3 * Math.sin(a * DEG), TA_VET, -a * DEG)
      for (const s of [-1, 1]) RAY(P, rayCung(3, 3, 3 + s * NUA_KHO_RAY, 180, 270, 4))
    },
  },
  {
    ma: 'gt-ray-re-nhanh', ten: 'Ô ray rẽ nhánh', nhom: 'o-ray', ray: 'TPD', rong: 6, nganSach: NS_O_RAY, khongNguoiMau: true,
    // ray thẳng trái → phải, thêm một nhánh tách từ phía trái cong xuống dưới (cung bán kính 3 quanh góc (−3, 3), chia 3 đoạn); cọc đỏ là cần bẻ ghi
    ve: (P) => {
      HOPM(P, -3, 3, Y_CO - 0.2, Y_CO, -3, 3, MAU.co[0], 'Yz')                // nền chỉ có mặt trên và vách phía X: ba phía kia luôn có ô ray khác áp vào
      TAM(P, O_DAT, 2.6, 0, Y_CO + E, 0, SOI); BANG(P, -3, 3, 1.7, 4.3, 304, 360, 2, Y_CO + E, SOI)                            // nền sỏi của ray thẳng và của nhánh
      for (const x of [-2.4, -1.2, 0, 1.2, 2.4]) taVet(P, x)
      for (const a of [320, 344]) TAM(P, 2.0, 0.36, -3 + 3 * Math.cos(a * DEG), Y_CO + 2 * E, 3 + 3 * Math.sin(a * DEG), TA_VET, -a * DEG)
      for (const s of [-1, 1]) { RAY(P, rayThang(s * NUA_KHO_RAY)); RAY(P, rayCung(-3, 3, 3 + s * NUA_KHO_RAY, 270, 360, 3)) }
      const d = [-2.3, 0.85, -1.9]; TG(P, [[[-2.52, Y_CO, -1.78], [-2.08, Y_CO, -1.78], d], [[-2.08, Y_CO, -1.78], [-2.3, Y_CO, -2.16], d], [[-2.3, Y_CO, -2.16], [-2.52, Y_CO, -1.78], d]], DO, true)
    },
  },
  {
    ma: 'gt-ray-cat-duong', ten: 'Ô ray cắt đường bộ', nhom: 'o-ray', ray: 'TP', noi: 'DX', rong: 6, nganSach: NS_O_RAY, khongNguoiMau: true,
    // đường ray chạy trái → phải, đường bộ chạy trên → dưới. Nền và viền như ô đường của dat.js, viền chừa lối cho ray; ván lát giữa và hai bên ray
    ve: (P) => {
      NEN5(P, Y_DUONG, MAU.duong)
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) HOPM(P, Math.min(sx * 2.7, sx * 3), Math.max(sx * 2.7, sx * 3), Y_DUONG, Y_VIEN, Math.min(sz * 1.3, sz * 3), Math.max(sz * 1.3, sz * 3), MAU.vien, 'xXY' + (sz > 0 ? 'z' : 'Z'))
      TAM(P, 5.4, 1.2, 0, Y_DUONG + E, 0, TA_VET); for (const s of [-1, 1]) TAM(P, 5.4, 0.42, 0, Y_DUONG + E, s * 1.06, TA_VET)
      for (const s of [-1, 1]) { RAY(P, rayThang(s * NUA_KHO_RAY), Y_DUONG); TAM(P, 5.0, 0.26, 0, Y_DUONG + E, s * 2.0, KEM) }     // ray và vạch dừng
    },
  },
]

// ═════════════ CÔNG TRÌNH (10): mỗi công trình không quá NS_CONG_TRINH tam giác ═════════════
// cửa sổ phẳng trên mặt tường quay về +z (ry = π thì sang mặt sau): khung kem, kính, hai nẹp — 8 tam giác
const cuaSo = (P, x, y, z, w = 0.9, h = 1.3, ry = 0) => CUM(P, (Q) => { TAMZ(Q, w + 0.16, h + 0.16, 0, 0, 0, KEM); TAMZ(Q, w, h, 0, 0, E, KINH); TAMZ(Q, 0.06, h, 0, 0, 2 * E, KEM); TAMZ(Q, w, 0.06, 0, 0.12, 2 * E, KEM) }, { ry, x, y, z })
// đồng hồ tròn không số: vành gỗ, mặt kem, bốn vạch, hai kim
const dongHo = (P, x, y, z, r = 0.7, ry = 0) => CUM(P, (Q) => {
  TRUN(Q, r, 0.12, 0, 0, 0, GO[0], 8, 'z'); DIAZ(Q, r - 0.1, 0, 0, 0.06 + E, KEM, 8)
  for (let k = 0; k < 4; k++) TAMZ(Q, 0.08, 0.15, (r - 0.22) * Math.cos(k * Math.PI / 2), (r - 0.22) * Math.sin(k * Math.PI / 2), 0.06 + 2 * E, DEN, (k + 1) * Math.PI / 2)
  VACH(Q, [0, 0], [0, r - 0.26], 0.07, 0, 0, 0.06 + 2 * E, DEN); VACH(Q, [0, 0], [(r - 0.36) * 0.85, (r - 0.36) * 0.5], 0.09, 0, 0, 0.06 + 2 * E, DEN)
}, { ry, x, y, z })
// ghế băng gỗ, mặt ngồi quay về +z (ry = π thì quay về −z); mặt ngồi cao y + 0,5
const ghe = (P, x, y, z, ry = 0, w = 1.6) => CUM(P, (Q) => { BOX(Q, w, 0.1, 0.46, 0, 0.45, 0, GO[3]); BOX(Q, w, 0.46, 0.08, 0, 0.78, -0.21, GO[3]); for (const s of [-1, 1]) BOX(Q, 0.1, 0.45, 0.4, s * (w / 2 - 0.18), 0.2, 0, XAM2) }, { ry, x, y, z })
const vomDiem = (rx, y0, ry) => [180, 150, 120, 90, 60, 30, 0].map((a) => [rx * Math.cos(a * DEG), y0 + ry * Math.sin(a * DEG)]) // nửa vòm bầu dục từ trái sang phải
// mặt cắt cầu thang 8 bậc (cao 0,4 · sâu 0,35) đi xuống theo chiều tăng của trục ngang, có bản đỡ chéo bên dưới
const BAC = (() => { const p = [[0, 3.2]]; for (let i = 0; i < 7; i++) p.push([0.35 * i, 3.2 - 0.4 * (i + 1)], [0.35 * (i + 1), 3.2 - 0.4 * (i + 1)]); p.push([2.45, 0], [2.23, 0], [0, 2.55]); return p })()
const GIOT = [[0, 0.8], [0.3, 0.27], [0.46, -0.1], [0.4, -0.45], [0.18, -0.68], [-0.18, -0.68], [-0.4, -0.45], [-0.46, -0.1], [-0.3, 0.27]]
const PIN = '#35507c', NUOC_NHAT = '#bfe6f7'
const CONG_TRINH = [
  {
    ma: 'gt-nha-ga', ten: 'Nhà ga tàu hoả', nhom: 'cong-trinh', rong: 14, sau: 9.4, nganSach: NS_CONG_TRINH,
    // mặt trước (+z) là lối vào dưới tháp đồng hồ; mặt sau là thềm sân ga có mái che. `ray.z` = chỗ nên đặt tim đường ray (mép thềm ở z = −4,65)
    chan: [[-6.25, 6.25, -2.05, 2.35], [-1.1, 1.1, 2.35, 3.55], [-5.25, -3.55, -2.65, -2.05], [3.55, 5.25, -2.65, -2.05], ...[-5.6, -2.8, 0, 2.8, 5.6].map((x) => [x - 0.1, x + 0.1, -4.15, -3.95])],
    diem: [{ x: 0, z: 4.4, nhan: 'Mua vé tàu' }, { x: 1.5, z: -3.2, nhan: 'Chờ tàu' }],
    ngoi: [[-4.8, 0.9, -2.4], [-4.0, 0.9, -2.4], [4.0, 0.9, -2.4], [4.8, 0.9, -2.4]], ray: { z: -5.75 },
    ve: (P) => CUM(P, (Q) => {
      const tuong = MAU.tuong[0], mai = MAU.mai[0], cua = toi(GO[0], 0.2)
      BOX(Q, 13.2, 0.3, 7.7, 0, 0.15, -1.35, DA[3])                                                          // thềm nhà nối liền thềm sân ga phía sau
      BOX(Q, 3.2, 0.3, 1.1, 0, 0.15, 3.05, DA[3]); BOX(Q, 2.6, 0.15, 0.5, 0, 0.075, 3.85, DA[2])              // thềm và bậc trước tháp
      BOX(Q, 12.4, 3.0, 4.4, 0, 1.8, -0.4, tuong); BOX(Q, 12.5, 0.6, 4.5, 0, 0.6, -0.4, toi(tuong, 0.14))     // sảnh dài, chân tường
      DUN(Q, [[-2.9, 0], [2.9, 0], [0, 1.7]], 13.0, 0, 3.3, -0.4, mai, Math.PI / 2)                           // mái hai dốc, nóc chạy dọc x
      for (const x of [-4.4, 4.4]) BOX(Q, 0.5, 1.2, 0.5, x, 4.75, -0.95, toi(tuong, 0.22))                    // ống khói
      BOX(Q, 2.2, 6.4, 2.0, 0, 3.5, 2.0, nhat(tuong, 0.3)); BOX(Q, 2.5, 0.22, 2.3, 0, 6.7, 2.0, KEM)          // tháp đồng hồ
      HIP(Q, 2.9, 1.7, 2.7, 0, 6.81, 2.0, mai); HAT(Q, 0.18, 0, 8.62, 2.0, MAU.vang, 1, 1.7, 1)
      dongHo(Q, 0, 5.6, 3.0, 0.74); dongHo(Q, 0, 5.6, 1.0, 0.74, Math.PI)
      MAT(Q, [[-0.7, 0], [0.7, 0], [0.7, 1.5], [0.5, 1.95], [0, 2.15], [-0.5, 1.95], [-0.7, 1.5]], 0, 0.3, 3.0 + E, cua); TAMZ(Q, 0.07, 1.95, 0, 1.3, 3.0 + 2 * E, GO[2]) // cửa vòm hai cánh
      BOX(Q, 2.0, 0.62, 0.06, 0, 3.2, 3.02, XANH); BOX(Q, 1.8, 0.44, 0.1, 0, 3.2, 3.02, KEM)                  // biển tên ga để trống
      for (const s of [-1, 1]) BOX(Q, 0.16, 0.34, 0.16, s * 0.95, 2.2, 3.08, DV)                              // đèn hai bên cửa
      for (const x of [-5.3, -3.9, -2.5, 2.5, 3.9, 5.3]) cuaSo(Q, x, 2.05, 1.8 + E, 0.85, 1.35)
      for (const x of [-4.6, -1.6, 1.6, 4.6]) cuaSo(Q, x, 2.05, -2.6 - E, 0.85, 1.35, Math.PI)                // mặt sân ga: cửa sổ và ba cửa ra tàu
      for (const x of [-3.1, 0, 3.1]) CUM(Q, (R) => { TAMZ(R, 1.2, 2.1, 0, 0, 0, KEM); TAMZ(R, 1.0, 2.0, 0, -0.05, E, cua) }, { ry: Math.PI, x, y: 1.35, z: -2.6 - E })
      HOPX(Q, 12.8, 0.12, 2.5, 0, 3.05, -3.75, mai, -0.1); BOX(Q, 12.8, 0.24, 0.06, 0, 2.84, -4.98, KEM)      // mái che sân ga, diềm mái
      for (const x of [-5.6, -2.8, 0, 2.8, 5.6]) BOX(Q, 0.16, 2.62, 0.16, x, 1.61, -4.6, toi(mai, 0.25))
      TAM(Q, 13.0, 0.2, 0, 0.3 + E, -4.95, VANG)                                                             // vạch an toàn mép sân ga
      ghe(Q, -4.4, 0.3, -2.95, Math.PI); ghe(Q, 4.4, 0.3, -2.95, Math.PI)
      for (const x of [-4.2, 4.2]) { BOX(Q, 1.8, 0.4, 0.6, x, 0.5, 2.15, GO[2]); BALL(Q, 0.38, x - 0.4, 0.95, 2.15, MAU.la[1]); BALL(Q, 0.34, x + 0.42, 0.9, 2.15, MAU.la[2]) } // bồn cây
    }, { z: 0.55 }),
  },
  {
    ma: 'gt-san-ga', ten: 'Sân ga có mái', nhom: 'cong-trinh', rong: 13.6, sau: 3.9, nganSach: NS_CONG_TRINH,
    // thềm cao 0,6 dài 9,6, hai đầu có dốc lên; phía đường ray là −z (mép thềm ở z = −1,6), `ray.z` = chỗ nên đặt tim đường ray
    chan: [...[-3.4, 0, 3.4].map((x) => [x - 0.12, x + 0.12, 0.83, 1.07]), [-2.5, -0.9, 0.3, 0.8], [0.9, 2.5, 0.3, 0.8], [3.65, 4.4, 0.4, 0.8]],
    diem: [{ x: 6.5, z: 0, nhan: 'Lên sân ga' }, { x: -6.5, z: 0, nhan: 'Lên sân ga' }],
    choDung: [{ x: -4, y: 0.6, z: -0.5, nhan: 'Chờ tàu' }, { x: 0, y: 0.6, z: -0.6, nhan: 'Chờ tàu' }, { x: 4, y: 0.6, z: -0.5, nhan: 'Chờ tàu' }],
    ngoi: [[-2.1, 1.2, 0.55], [-1.3, 1.2, 0.55], [1.3, 1.2, 0.55], [2.1, 1.2, 0.55]],
    loiDi: [[-4.8, 4.8, -1.6, 1.6, 0.6]], matSan: 0.6, ray: { z: -2.7 },
    ve: (P) => {
      const mai = MAU.mai[1], thep = toi(mai, 0.28)
      BOX(P, 9.6, 0.6, 3.2, 0, 0.3, 0, MAU.gach[0])
      for (const s of [-1, 1]) DUN(P, [[0, 0], [s * 1.2, 0], [0, 0.6]], 3.2, s * 4.8, 0, 0, MAU.gach[1])       // dốc lên ở hai đầu
      TAM(P, 9.6, 0.24, 0, 0.6 + E, -1.3, VANG)                                                              // vạch an toàn
      for (const x of [-3.4, 0, 3.4]) BOX(P, 0.2, 2.7, 0.2, x, 1.95, 0.95, thep)
      DUN(P, [[-1.95, 0], [1.95, 0], [1.95, 0.1], [0, 0.55], [-1.95, 0.1]], 10.6, 0, 3.3, 0, mai, Math.PI / 2) // mái hai dốc thoải
      for (const s of [-1, 1]) BOX(P, 10.64, 0.12, 0.06, 0, 3.35, s * 1.96, KEM)
      ghe(P, -1.7, 0.6, 0.55, Math.PI); ghe(P, 1.7, 0.6, 0.55, Math.PI)                                       // ghế quay ra đường ray
      for (const s of [-1, 1]) BOX(P, 0.05, 0.36, 0.05, s * 0.8, 3.12, -0.3, XAM)                             // biển tên ga treo dưới mái, để trống
      BOX(P, 2.0, 0.5, 0.08, 0, 2.72, -0.3, KEM); BOX(P, 2.04, 0.12, 0.1, 0, 2.55, -0.3, XANH)
      for (const x of [-3.4, 3.4]) BOX(P, 0.5, 0.1, 0.2, x, 3.24, -0.5, DV)                                   // đèn dưới mái
      BOX(P, 0.6, 0.45, 0.3, 4.0, 0.825, 0.6, MAU.tuoi[5]); BOX(P, 0.5, 0.36, 0.26, 4.05, 1.23, 0.6, MAU.tuoi[1]); BOX(P, 0.24, 0.06, 0.06, 4.05, 1.44, 0.6, XAM) // hai chiếc va li
    },
  },
  {
    ma: 'gt-ham-chui', ten: 'Hầm chui', nhom: 'cong-trinh', rong: 10.2, sau: 6.3, nganSach: NS_CONG_TRINH,
    // gò đất phủ kín một ô đường; lòng hầm chạy dọc z, rộng 5,4 (vừa lòng ô đường của dat.js), thông cao `caoThong`
    chan: [[-5, -2.7, -3, 3], [2.7, 5, -3, 3]], diem: [{ x: 0, z: 2.9, nhan: 'Đi qua hầm' }],
    loiQua: [[-2.7, 2.7, -3, 3]], caoThong: 3.3, noi: 'DX',
    ve: (P) => {
      const co = MAU.co[3], da = DA[3], vom = vomDiem(2.7, 2.2, 1.2), vomHep = vomDiem(2.62, 2.2, 1.12), vomNgoai = vomDiem(3.2, 2.2, 1.65)
      DUN(P, [[-5, 0], [-2.7, 0], ...vom, [2.7, 0], [5, 0], [3.7, 4.4], [-3.7, 4.4]], 6, 0, 0, 0, DA[1])        // thân gò có lòng hầm
      BOX(P, 7.7, 0.24, 6.2, 0, 4.5, 0, co)
      TG(P, [[[-5.06, 0, 3.05], [-3.74, 4.44, 3.05], [-3.74, 4.44, -3.05], [-5.06, 0, -3.05]], [[5.06, 0, -3.05], [3.74, 4.44, -3.05], [3.74, 4.44, 3.05], [5.06, 0, 3.05]]], co, true) // cỏ phủ hai sườn
      const khung = [[-3.2, 0], ...vomNgoai, [3.2, 0], [2.62, 0], ...vomHep.slice().reverse(), [-2.62, 0]]
      for (const ry of [0, Math.PI]) CUM(P, (Q) => {
        DUN(Q, khung, 0.4, 0, 0, 2.95, da); BOX(Q, 0.56, 0.75, 0.5, 0, 3.6, 2.95, toi(da, 0.14))              // vòm cửa hầm bằng đá, viên đá khoá
        for (const s of [-1, 1]) {
          BOX(Q, 0.55, 1.6, 0.08, s * 3.75, 0.95, 3.02, VANG); for (const y of [0.45, 0.95, 1.45]) MAT(Q, [[-0.275, -0.2], [0.275, 0.05], [0.275, 0.25], [-0.275, 0]], s * 3.75, y, 3.06 + E, DEN) // bảng sọc cảnh báo
          BOX(Q, 0.4, 0.22, 0.14, s * 2.3, 4.08, 3.04, DV)                                                    // đèn
        }
        BOX(Q, 1.9, 0.5, 0.06, 0, 4.1, 3.02, XANH); BOX(Q, 1.7, 0.36, 0.1, 0, 4.1, 3.02, KEM)                 // biển để trống
        for (const x of [-3.3, -1.1, 1.1, 3.3]) BOX(Q, 0.14, 0.8, 0.14, x, 5.02, 2.9, GO[1])                  // lan can gỗ trên nóc
        BOX(Q, 7.0, 0.1, 0.1, 0, 5.3, 2.9, GO[2]); BOX(Q, 7.0, 0.08, 0.08, 0, 4.95, 2.9, GO[2])
      }, { ry })
      BALL(P, 0.5, -2.2, 4.95, 0.4, MAU.la[1]); BALL(P, 0.4, -1.5, 4.9, -0.7, MAU.la[2]); BALL(P, 0.55, 2.2, 5.0, -0.3, MAU.la[1])
      CYL(P, 0.12, 0.16, 0.9, 0.5, 5.07, 0.7, GO[0], 5); BALL(P, 0.75, 0.5, 5.95, 0.7, MAU.la[0])             // cây nhỏ trên nóc
    },
  },
  {
    ma: 'gt-cau-vuot', ten: 'Đoạn cầu vượt', nhom: 'cong-trinh', rong: 6, sau: 6.1, nganSach: NS_CONG_TRINH,
    // một đoạn dài đúng một ô (6), mặt cầu chạy dọc x ở độ cao `matCau`; xếp nối tiếp nhau thì hai nửa trụ ở hai đầu ghép thành một trụ.
    // Đường bên dưới chạy dọc z, lọt giữa hai nửa trụ (rộng 5,4). Lên cầu bằng `gt-doc-cau-vuot` (thoải, dài hai ô) hoặc ô `cao-doc-cau` của dat.js (gắt, một ô).
    chan: [[-3, -2.7, -1.4, 1.4], [2.7, 3, -1.4, 1.4]], diem: [],
    matCau: 4, loiDi: [[-3, 3, -2.7, 2.7, 4]], noi: 'TP', loiQua: [[-2.7, 2.7, -3, 3]], caoThong: 3,
    ve: (P) => {
      const be = DA[3], H = 4
      BOX(P, 6, 0.4, 6, 0, H - 0.2, 0, be); TAM(P, 6, 5.4, 0, H + E, 0, MAU.duong)                            // bản mặt cầu, mặt đường
      for (const x of [-2, 0, 2]) TAM(P, 1.0, 0.16, x, H + 2 * E, 0, KEM)
      for (const s of [-1, 1]) {
        BOX(P, 6, 0.5, 0.3, 0, H + 0.25, s * 2.85, MAU.vien)                                                  // gờ chắn
        BOX(P, 6, 0.08, 0.1, 0, H + 0.86, s * 2.85, KL); for (const x of [-2.25, -0.75, 0.75, 2.25]) BOX(P, 0.1, 0.36, 0.1, x, H + 0.66, s * 2.85, KL) // lan can
        BOX(P, 5.4, 0.5, 0.5, 0, H - 0.65, s * 1.6, toi(be, 0.12))                                            // dầm dọc
        BOX(P, 0.3, 3.0, 2.2, s * 2.85, 1.5, 0, DA[2]); BOX(P, 0.3, 0.6, 5.2, s * 2.85, 3.3, 0, DA[2]); BOX(P, 0.3, 0.3, 2.8, s * 2.85, 0.15, 0, DA[1]) // nửa trụ, xà mũ, chân trụ
        BOX(P, 0.32, 0.9, 2.24, s * 2.85, 1.15, 0, VANG)                                                      // khoang vàng cảnh báo trên trụ
        CUM(P, (Q) => { for (const x of [-0.7, 0, 0.7]) MAT(Q, [[-0.3, -0.45], [-0.02, -0.45], [0.3, 0.45], [0.02, 0.45]], x, 0, 0.16 + E, DEN) }, { ry: -s * Math.PI / 2, x: s * 2.85, y: 1.15 })
      }
      BOX(P, 0.1, 1.9, 0.1, 0, H + 1.45, -2.85, XAM); BOX(P, 0.1, 0.1, 1.0, 0, H + 2.35, -2.4, XAM); BOX(P, 0.3, 0.1, 0.4, 0, H + 2.28, -1.95, DV) // đèn đường
      BOX(P, 1.7, 0.44, 0.06, 0, H + 0.25, 3.02, XANH); MAT(P, [[-0.5, -0.06], [0.2, -0.06], [0.2, -0.15], [0.5, 0], [0.2, 0.15], [0.2, 0.06], [-0.5, 0.06]], 0, H + 0.25, 3.05 + E, KEM) // bảng mũi tên chỉ hướng
    },
  },
  {
    ma: 'gt-doc-cau-vuot', ten: 'Cầu dẫn lên cầu vượt', nhom: 'cong-trinh', rong: 12, sau: 6.1, nganSach: NS_CONG_TRINH,
    // dài đúng hai ô (12) nên dốc 18°: thấp ở mép −x (mặt đường 0,03, nối thẳng vào ô đường `noi` TP của dat.js), cao ở mép +x = mặt cầu `matCau` 4 của `gt-cau-vuot`;
    // đầu kia của cầu thì xoay 180°. Nửa thấp là mố đặc, nửa cao là bản cầu trên một trụ giữa và một nửa trụ ở đầu (ghép với nửa trụ của đoạn cầu thành một trụ).
    // Dốc gắt gọn trong một ô (34°) đã có ở dat.js: `cao-doc-cau`. `doc` = mặt dốc đi được (x0, y0 → x1, y1, giữa z0 và z1) để phố nâng người và xe theo dốc.
    // `chan`: hai mép của mố đặc (không đi xuyên ngang được), trụ giữa, nửa trụ; gầm nửa cao để trống.
    chan: [[-6, 0.3, -3, -2.7], [-6, 0.3, 2.7, 3], [2.9, 3.5, -1.1, 1.1], [5.7, 6, -1.4, 1.4]], diem: [],
    matCau: 4, doc: [{ x0: -6, y0: Y_DUONG, x1: 6, y1: 4, z0: -2.7, z1: 2.7 }], noi: 'TP',
    ve: (P) => {
      const be = DA[3], H = 4, goc = Math.atan2(H - Y_DUONG, 12)
      const yD = (x) => Y_DUONG + (H - Y_DUONG) * (x + 6) / 12, yG = (x) => Y_VIEN + (H + 0.5 - Y_VIEN) * (x + 6) / 12 // cao độ mặt đường, đỉnh gờ chắn tại x
      DUN(P, [[-6, 0], [0.3, 0], [0.3, yD(0.3) - 0.4], [6, H - 0.4], [6, H], [-6, Y_DUONG]], 6, 0, 0, 0, be)       // mố đặc liền bản cầu
      TG(P, [[[-6, Y_DUONG + E, 2.7], [6, H + E, 2.7], [6, H + E, -2.7], [-6, Y_DUONG + E, -2.7]]], MAU.duong, true) // mặt đường
      for (const x of [-5, -3, -1, 1, 3, 5]) TG(P, [[[x - 0.5, yD(x - 0.5) + 2 * E, 0.08], [x + 0.5, yD(x + 0.5) + 2 * E, 0.08], [x + 0.5, yD(x + 0.5) + 2 * E, -0.08], [x - 0.5, yD(x - 0.5) + 2 * E, -0.08]]], KEM, true) // vạch đứt cùng nhịp với mặt cầu
      for (const s of [-1, 1]) {
        DUN(P, [[-6, Y_DUONG], [6, H], [6, H + 0.5], [-6, Y_VIEN]], 0.3, 0, 0, s * 2.85, MAU.vien)               // gờ chắn cao dần
        THANH(P, [-5.9, yG(-5.9) + 0.36, s * 2.85], [5.95, yG(5.95) + 0.36, s * 2.85], 0.09, KL)                 // lan can
        for (let x = -5.25; x < 6; x += 1.5) BOX(P, 0.1, 0.36, 0.1, x, yG(x) + 0.16, s * 2.85, KL)
        HOPX(P, 5.9, 0.5, 0.5, 3.15, yD(3.15) - 0.65, s * 1.6, toi(be, 0.12), 0, goc)                           // dầm dọc
        BOX(P, 0.16, 0.8, 0.16, -5.8, 0.5, s * 2.85, KEM); BOX(P, 0.18, 0.2, 0.18, -5.8, 0.72, s * 2.85, DO)    // cọc báo đầu dốc
      }
      BOX(P, 0.6, 1.6, 2.2, 3.2, 0.8, 0, DA[2]); BOX(P, 0.6, 0.5, 5.2, 3.2, 1.83, 0, DA[2]); BOX(P, 0.9, 0.3, 2.8, 3.2, 0.15, 0, DA[1]) // trụ giữa, xà mũ, chân trụ
      BOX(P, 0.3, 3.0, 2.2, 5.85, 1.5, 0, DA[2]); BOX(P, 0.3, 0.6, 5.2, 5.85, 3.3, 0, DA[2]); BOX(P, 0.3, 0.3, 2.8, 5.85, 0.15, 0, DA[1]) // nửa trụ ở đầu cao
      BOX(P, 0.32, 0.9, 2.24, 5.85, 1.15, 0, VANG)
      BOX(P, 0.1, 1.9, 0.1, -1, yG(-1) + 0.95, -2.85, XAM); BOX(P, 0.1, 0.1, 1.0, -1, yG(-1) + 1.85, -2.4, XAM); BOX(P, 0.3, 0.1, 0.4, -1, yG(-1) + 1.78, -1.95, DV) // đèn đường
    },
  },
  {
    ma: 'gt-cau-di-bo', ten: 'Cầu đi bộ qua đường', nhom: 'cong-trinh', rong: 9, sau: 6, nganSach: NS_CONG_TRINH,
    // mặt cầu chạy dọc x ở độ cao `matCau`, bắc qua một ô đường chạy dọc z; hai cầu thang ở hai đầu đi xuống về phía +z (dọc vỉa hè).
    // `chan` chỉ có hai trụ; cầu thang khai ở `thang` (chân → đỉnh) để phố cho người đi lên.
    chan: [[-3.0, -2.7, -1.62, -1.18], [2.7, 3.0, -1.62, -1.18]], diem: [{ x: 3.75, z: 2.9, nhan: 'Lên cầu đi bộ' }, { x: -3.75, z: 2.9, nhan: 'Lên cầu đi bộ' }],
    matCau: 3.2, loiDi: [[-4.5, 4.5, -2.15, -0.65, 3.2]],
    thang: [{ x: 3.75, z0: 2.15, y0: 0, z1: -0.65, y1: 3.2, rong: 1.5 }, { x: -3.75, z0: 2.15, y0: 0, z1: -0.65, y1: 3.2, rong: 1.5 }],
    ve: (P, o) => {
      const H = 3.2, mau = (o && o.mau) || MAU.tuoi[2], be = DA[3]
      BOX(P, 9, 0.25, 1.5, 0, H - 0.125, -1.4, be)
      for (const s of [-1, 1]) {
        BOX(P, 0.3, H - 0.25, 0.44, s * 2.85, (H - 0.25) / 2, -1.4, DA[2]); BOX(P, 0.5, 0.2, 0.7, s * 2.85, 0.1, -1.4, DA[1]) // trụ
        DUN(P, BAC, 1.5, s * 3.75, 0, -0.65, be, -Math.PI / 2)                                                // cầu thang
        for (const x of [3.04, 4.46]) HOPX(P, 0.08, 0.62, 4.25, s * x, 1.804, 0.983, mau, 0.853)               // lan can thang
        BOX(P, 0.08, 0.95, 1.5, s * 4.46, H + 0.475, -1.4, mau)                                               // lan can đầu cầu
      }
      BOX(P, 9, 0.95, 0.08, 0, H + 0.475, -2.11, mau); BOX(P, 6.0, 0.95, 0.08, 0, H + 0.475, -0.69, mau)       // lan can hai bên mặt cầu
      BOX(P, 9, 0.08, 0.16, 0, H + 0.99, -2.11, KL); BOX(P, 6.16, 0.08, 0.16, 0, H + 0.99, -0.69, KL)          // tay vịn
      for (const x of [-2.2, 2.2]) { BOX(P, 0.1, 1.5, 0.1, x, H + 1.7, -2.11, XAM); BOX(P, 0.34, 0.14, 0.34, x, H + 2.5, -2.11, DV) }
      BOX(P, 2.6, 0.6, 0.06, 0, H + 0.45, -0.63, XANH); BOX(P, 2.4, 0.42, 0.08, 0, H + 0.45, -0.63, KEM)       // biển để trống
    },
  },
  {
    ma: 'gt-bai-do-xe', ten: 'Bãi đỗ xe có mái', nhom: 'cong-trinh', rong: 10.4, sau: 6.9, nganSach: NS_CONG_TRINH,
    // ba ô đỗ dưới mái lệch có pin mặt trời; xe chúi đầu vào trong (đầu xe hướng −z)
    chan: [...[-4.5, -1.5, 1.5, 4.5].map((x) => [x - 0.15, x + 0.15, -3.15, -2.85]), [-4.9, -3.3, 2.6, 3.2], [4.6, 4.9, 2.85, 3.15]],
    diem: [{ x: 0, z: 3.1, nhan: 'Đỗ xe' }],
    choXe: [{ x: -3, z: -0.5, ry: Math.PI }, { x: 0, z: -0.5, ry: Math.PI }, { x: 3, z: -0.5, ry: Math.PI }],
    ve: (P) => {
      const thep = toi(MAU.mai[1], 0.25)
      BOX(P, 10, 0.1, 6.6, 0, 0.05, 0, MAU.gach[1])
      for (const x of [-4.5, -1.5, 1.5, 4.5]) { TAM(P, 0.14, 4.6, x, 0.1 + E, -0.4, KEM); BOX(P, 0.2, 2.95, 0.2, x, 1.575, -3.0, thep); THANH(P, [x, 2.1, -2.95], [x, 3.2, -1.3], 0.12, thep) }
      for (const x of [-3, 0, 3]) BOX(P, 1.5, 0.16, 0.24, x, 0.18, -2.4, VANG)                                // gờ chặn bánh
      HOPX(P, 10.4, 0.14, 5.4, 0, 3.32, -0.6, MAU.mai[1], -0.1); BOX(P, 10.44, 0.22, 0.1, 0, 3.59, 2.08, KEM)  // mái lệch, cao dần ra phía trước
      for (const x of [-3.3, 0, 3.3]) HOPX(P, 2.7, 0.05, 3.6, x, 3.435, -0.5, PIN, -0.1)                       // pin mặt trời
      for (const x of [-3, 3]) BOX(P, 0.6, 0.08, 0.3, x, 3.26, 0.2, DV)
      CUM(P, (Q) => { cotBien(Q); MAT_BIEN.doXe(Q, 2.5, 0.085) }, { x: 4.75, z: 3.0 })
      BOX(P, 1.6, 0.45, 0.6, -4.1, 0.325, 2.9, GO[2]); BALL(P, 0.36, -4.5, 0.8, 2.9, MAU.la[1]); BALL(P, 0.32, -3.8, 0.76, 2.9, MAU.la[2])
    },
  },
  {
    ma: 'gt-bai-xe-dap', ten: 'Bãi đỗ xe đạp', nhom: 'cong-trinh', rong: 6.4, sau: 3.2, nganSach: NS_CONG_TRINH,
    // mái vòm trên ba cột, năm vòng khoá xe; xe đạp dựng giữa các vòng, đầu xe hướng −z
    chan: [[-3.0, 3.0, -1.5, -1.3], ...[-2.2, -1.1, 0, 1.1, 2.2].map((x) => [x - 0.06, x + 0.06, -0.8, 0.1])],
    diem: [{ x: 0, z: 1.3, nhan: 'Gửi xe đạp' }],
    choXe: [-1.65, -0.55, 0.55, 1.65].map((x) => ({ x, z: -0.3, ry: Math.PI })),
    ve: (P) => {
      const mai = nhat(MAU.tuoi[6], 0.25)
      BOX(P, 6.2, 0.1, 3.2, 0, 0.05, 0, MAU.gach[0])
      const tren = [[-1.5, 2.25], [-1.0, 2.6], [-0.3, 2.84], [0.5, 2.95], [1.35, 2.92]]
      DUN(P, [...tren, ...tren.slice().reverse().map(([z, y]) => [z, y - 0.1])], 6.2, 0, 0, 0, mai, -Math.PI / 2)  // mái vòm
      for (const x of [-2.9, 0, 2.9]) { BOX(P, 0.14, 2.2, 0.14, x, 1.2, -1.4, XAM2); THANH(P, [x, 2.2, -1.4], [x, 2.82, 0.5], 0.1, XAM2) }
      BOX(P, 5.8, 1.1, 0.06, 0, 1.25, -1.42, nhat(MAU.tuoi[6], 0.6))                                          // tấm chắn lưng
      const U = [[-0.42, 0], [-0.42, 0.82], [0.42, 0.82], [0.42, 0], [0.34, 0], [0.34, 0.74], [-0.34, 0.74], [-0.34, 0]]
      for (const x of [-2.2, -1.1, 0, 1.1, 2.2]) DUN(P, U, 0.07, x, 0.1, -0.35, KL, -Math.PI / 2)              // vòng khoá xe
      CUM(P, (Q) => { cotBien(Q, 2.1); MAT_BIEN.xeDap(Q, 2.1, 0.085) }, { x: 2.85, z: 1.25, s: 0.9 })
    },
  },
  {
    ma: 'gt-tram-rua-xe', ten: 'Trạm rửa xe', nhom: 'cong-trinh', rong: 8.4, sau: 7, nganSach: NS_CONG_TRINH,
    // xe chạy vào từ phía +z: qua cổng phun nước, dừng giữa hai chổi lăn (để hở trời cho máy quay của phố thấy), rồi vào khoang sấy có mái ở phía sau
    chan: [[-2.6, -2.3, -2.7, 0.3], [2.3, 2.6, -2.7, -2.4], [2.3, 2.6, 0, 0.3], [-2.3, -1.0, 1.0, 1.8], [1.0, 2.3, 1.0, 1.8], [2.7, 4.2, -2.95, -1.45], [3.0, 4.0, 2.05, 2.65]],
    diem: [{ x: 3.4, z: 0.9, nhan: 'Rửa xe' }], choXe: [{ x: 0, z: 0.9, ry: Math.PI }],
    ve: (P) => {
      const xanh = MAU.tuoi[2], hong = MAU.tuoi[0]
      BOX(P, 5.2, 0.1, 7.0, 0, 0.05, 0, NUOC_NHAT); TAM(P, 1.2, 0.5, 0, 0.1 + E, -0.2, XAM2)                   // sàn ướt, nắp cống
      BOX(P, 0.3, 3.0, 3.0, -2.45, 1.6, -1.2, MAU.tuong[2]); for (const z of [-2.55, 0.15]) BOX(P, 0.3, 3.0, 0.3, 2.45, 1.6, z, MAU.tuong[2]) // khoang sấy: tường trái, hai cột phải
      BOX(P, 5.6, 0.36, 3.4, 0, 3.28, -1.1, XANH); BOX(P, 5.66, 0.12, 3.46, 0, 3.28, -1.1, KEM)                // mái khoang sấy
      for (const s of [-1, 1]) { BOX(P, 0.9, 0.4, 0.6, s * 1.1, 2.9, -1.2, VANG); BOX(P, 0.5, 0.1, 0.62, s * 1.1, 2.66, -1.2, XAM) } // hai quạt sấy
      DUN(P, GIOT, 0.24, 0, 4.3, 0.4, MAU.nuoc[0]); MAT(P, [[-0.26, -0.2], [-0.16, -0.26], [-0.14, 0.12], [-0.22, 0.02]], 0, 4.3, 0.52 + E, KEM) // giọt nước trên mái
      BALL(P, 0.26, 0.9, 3.7, 0.3, KEM)
      for (const s of [-1, 1]) BOX(P, 0.16, 2.95, 0.16, s * 2.2, 1.575, 1.4, XANH)                             // khung cổng mang chổi
      BOX(P, 4.56, 0.2, 0.2, 0, 3.05, 1.4, XANH)
      for (const s of [-1, 1]) { CYL(P, 0.42, 0.42, 1.1, s * 1.42, 0.75, 1.4, xanh, 8); CYL(P, 0.42, 0.42, 1.1, s * 1.42, 1.85, 1.4, hong, 8); BOX(P, 0.12, 0.6, 0.12, s * 1.42, 2.68, 1.4, XAM) } // hai chổi lăn đứng
      TRUN(P, 0.36, 1.9, 0, 2.5, 1.4, hong, 8, 'x'); BOX(P, 0.1, 0.3, 0.1, 0, 2.86, 1.4, XAM)                  // chổi lăn ngang
      for (const s of [-1, 1]) BOX(P, 0.12, 2.75, 0.12, s * 2.05, 1.475, 2.9, KL)                             // cổng phun nước
      BOX(P, 4.22, 0.12, 0.12, 0, 2.85, 2.9, KL)
      for (const x of [-1.4, -0.5, 0.5, 1.4]) { HAT(P, 0.1, x, 2.74, 2.9, XANH); HAT(P, 0.09, x * 0.95, 2.2, 2.8, MAU.nuoc[0], 0.7, 1.6, 0.7); HAT(P, 0.08, x * 0.9, 1.55, 2.7, MAU.nuoc[0], 0.7, 1.6, 0.7) }
      for (const [x, y, z, r] of [[-1.5, 0.3, 0.6, 0.3], [-1.9, 0.24, 2.0, 0.22], [1.3, 0.3, 0.5, 0.3], [0.9, 0.2, 2.2, 0.2], [-0.6, 0.22, 2.4, 0.24]]) BALL(P, r, x, y, z, KEM) // bọt xà phòng
      BOX(P, 1.5, 0.2, 1.5, 3.45, 0.1, -2.2, DA[1]); CYL(P, 0.68, 0.68, 1.7, 3.45, 1.05, -2.2, xanh, 8); CYL(P, 0.3, 0.68, 0.25, 3.45, 2.02, -2.2, KEM, 8); THANH(P, [3.45, 1.6, -2.2], [2.6, 1.6, -2.2], 0.1, KL) // bồn nước
      CYL(P, 0.26, 0.2, 0.4, 3.3, 0.2, 2.3, DO, 6); BOX(P, 0.34, 0.14, 0.22, 3.75, 0.07, 2.5, VANG)             // xô và miếng bọt biển
      const y = 0.1 + E; TG(P, [[[0, y, 2.5], [-0.55, y, 3.0], [0.55, y, 3.0]], [[-0.2, y, 3.0], [0.2, y, 3.0], [0.2, y, 3.42], [-0.2, y, 3.42]]], LUC, true) // mũi tên lối vào
    },
  },
  {
    ma: 'gt-ben-thuyen', ten: 'Bến thuyền có phòng vé', nhom: 'cong-trinh', rong: 8.6, sau: 11.6, nganSach: NS_CONG_TRINH,
    // bờ lát gạch ở phía +z (từ z = 2,2 trở ra), phía z < 2,2 là NƯỚC: cầu gỗ chữ T vươn ra, mặt ván cao 0,3 (bằng cầu và bến của dat.js).
    // `choXe` = chỗ thuyền đậu hai bên cầu. Phần "màu của lớp" (chân phòng vé) lấy `o.mau`.
    chan: [[-3.9, -1.3, 2.6, 4.9], [-0.9, -0.6, 4.75, 5.05], [1.8, 3.4, 4.75, 5.25]],
    diem: [{ x: -2.6, z: 5.4, nhan: 'Mua vé thuyền' }, { x: 0, z: -4.9, nhan: 'Lên thuyền' }],
    loiDi: [[-1.2, 1.2, -4.2, 2.2, 0.3], [-2.5, 2.5, -5.8, -4.2, 0.3]], bo: { z: 2.2 }, ngoi: [[2.2, 0.9, 5.0], [3.0, 0.9, 5.0]],
    choXe: [{ x: 2.7, z: -1.4, ry: Math.PI }, { x: -2.7, z: -1.4, ry: Math.PI }],
    ve: (P, o) => {
      const mau = (o && o.mau) || MAU.tuoi[2], van = GO[3]
      BOX(P, 8.6, 0.3, 3.6, 0, 0.15, 4.0, MAU.gach[0]); BOX(P, 8.6, 0.34, 0.3, 0, 0.17, 2.3, DA[2])             // bờ lát gạch, mép kè đá
      BOX(P, 2.6, 2.3, 2.0, -2.6, 1.45, 3.6, KEM); BOX(P, 2.66, 0.85, 2.06, -2.6, 0.725, 3.6, mau)             // phòng vé
      HIP(P, 3.4, 1.1, 2.8, -2.6, 2.6, 3.6, MAU.mai[1]); BOX(P, 0.06, 0.9, 0.06, -2.6, 4.1, 3.6, KL); DUN(P, [[0, 0], [0.62, -0.18], [0, -0.36]], 0.04, -2.57, 4.52, 3.6, MAU.tuoi[1]) // mái và cờ đuôi nheo
      TAMZ(P, 1.5, 0.8, -2.6, 1.8, 4.6 + E, XAM); BOX(P, 1.8, 0.08, 0.32, -2.6, 1.34, 4.72, GO[2])             // ô bán vé, quầy
      HOPX(P, 2.1, 0.06, 0.8, -2.6, 2.38, 4.95, DO, 0.35); BOX(P, 2.1, 0.16, 0.05, -2.6, 2.19, 5.32, KEM)      // mái hiên
      CUM(P, (Q) => { // biển bến thuyền: chiếc thuyền buồm
        cotBien(Q, 2.3); bienTron(Q, 2.3, 0.085, XANH)
        const zz = 0.085 + 0.03 + 2 * E
        MAT(Q, [[-0.3, -0.1], [0.3, -0.1], [0.2, -0.25], [-0.2, -0.25]], 0, 2.3, zz, KEM); MAT(Q, [[-0.02, -0.05], [0.25, -0.05], [-0.02, 0.29]], 0, 2.3, zz, KEM); MAT(Q, [[-0.08, -0.05], [-0.25, -0.05], [-0.08, 0.18]], 0, 2.3, zz, KEM)
      }, { x: -0.75, z: 4.9, y: 0.3 })
      BOX(P, 2.4, 0.14, 6.4, 0, 0.23, -1.0, van); BOX(P, 5.0, 0.14, 1.6, 0, 0.23, -5.0, van)                   // cầu gỗ chữ T
      for (const z of [-2.6, -1.0, 0.6]) TAM(P, 2.4, 0.07, 0, 0.3 + E, z, GO[1]); TAM(P, 5.0, 0.07, 0, 0.3 + E, -5.0, GO[1])
      const coc = (x, z) => CYL(P, 0.15, 0.15, 0.95, x, 0.475, z, GO[0], 5)
      for (const s of [-1, 1]) { for (const z of [1.4, -1.0, -3.4]) coc(s * 1.2, z); coc(s * 2.5, -5.65); coc(s * 2.5, -4.35) }
      for (const s of [-1, 1]) { THANH(P, [s * 1.2, 0.85, 1.4], [s * 1.2, 0.85, -1.0], 0.05, KEM); THANH(P, [s * 1.2, 0.85, -1.0], [s * 1.2, 0.85, -3.4], 0.05, KEM) } // dây thừng
      THANH(P, [-2.5, 0.85, -5.65], [0, 0.66, -5.65], 0.05, KEM); THANH(P, [0, 0.66, -5.65], [2.5, 0.85, -5.65], 0.05, KEM)
      BOX(P, 0.1, 0.95, 0.1, 2.5, 1.42, -4.35, GO[0]); VONG(P, 0.3, 0.1, 2.5, 1.5, -4.22, DO, 8)               // phao cứu sinh
      BOX(P, 0.1, 1.95, 0.1, -2.5, 1.92, -4.35, XAM); BOX(P, 0.36, 0.3, 0.36, -2.5, 3.0, -4.35, DV); BOX(P, 0.46, 0.06, 0.46, -2.5, 3.18, -4.35, XAM) // đèn đầu cầu
      ghe(P, 2.6, 0.3, 5.0, Math.PI)                                                                         // ghế ngắm hồ
      for (const s of [-1, 1]) CYL(P, 0.16, 0.2, 0.42, s * 3.5, 0.51, 2.55, XAM, 6)                            // cọc buộc thuyền trên bờ
    },
  },
  {
    ma: 'gt-san-truc-thang', ten: 'Sân đỗ trực thăng', nhom: 'cong-trinh', rong: 10.2, sau: 11.2, nganSach: NS_CONG_TRINH,
    // bệ bát giác cao 0,5 có vòng vàng và bia hạ cánh (không chữ), tám đèn mép sân, bậc lên ở phía +z, ống gió, chòi điều khiển
    chan: [[-4.95, -3.05, -4.75, -3.05], [3.75, 4.05, -4.05, -3.75]], diem: [{ x: 0, z: 5.5, nhan: 'Lên trực thăng' }],
    choXe: [{ x: 0, z: 0, y: 0.5, ry: 0 }], matSan: 0.5, loiDi: [[-3.4, 3.4, -3.4, 3.4, 0.5]], thang: [{ x: 0, z0: 4.95, y0: 0, z1: 3.9, y1: 0.5, rong: 1.8 }],
    ve: (P) => {
      { const g = new THREE.CylinderGeometry(4.2, 4.5, 0.5, 8); g.rotateY(Math.PI / 8); g.translate(0, 0.25, 0); THEM(P, g, DA[1]) }
      { const g = new THREE.RingGeometry(2.3, 2.75, 16); g.rotateX(-Math.PI / 2); g.translate(0, 0.5 + E, 0); THEM(P, g, VANG) }
      DIA(P, 0.9, 0, 0.5 + E, 0, KEM, 8)                                                                      // bia hạ cánh: đĩa kem giữa, bốn vạch chữ thập
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; TAM(P, 0.7, 0.3, 1.65 * Math.cos(a), 0.5 + E, 1.65 * Math.sin(a), KEM, -a) }
      for (let k = 0; k < 8; k++) { const a = Math.PI / 8 + k * Math.PI / 4; HAT(P, 0.15, 3.98 * Math.sin(a), 0.56, 3.98 * Math.cos(a), k % 2 ? LUC : DV) }
      BOX(P, 1.8, 0.34, 0.5, 0, 0.17, 4.25, DA[2]); BOX(P, 1.8, 0.17, 0.5, 0, 0.085, 4.7, DA[2])              // bậc lên sân
      CYL(P, 0.06, 0.08, 3.6, 3.9, 1.8, -3.9, KEM, 5)                                                        // ống gió
      CUM(P, (Q) => { TRUN(Q, 0.34, 0.55, 0.3, 0, 0, CAM, 6, 'x', false, 0.28); TRUN(Q, 0.28, 0.55, 0.85, 0, 0, KEM, 6, 'x', false, 0.22); TRUN(Q, 0.22, 0.55, 1.4, 0, 0, CAM, 6, 'x', false, 0.16) }, { rz: -0.18, ry: Math.PI, x: 3.9, y: 3.45, z: -3.9 })
      BOX(P, 1.8, 1.9, 1.6, -4.0, 0.95, -3.9, KEM); BOX(P, 2.1, 0.16, 1.9, -4.0, 1.98, -3.9, XANH)            // chòi điều khiển
      TAMZ(P, 1.1, 0.6, -4.0, 1.3, -3.1 + E, KINH); THANH(P, [-4.6, 2.06, -4.4], [-4.6, 3.2, -4.4], 0.05, KL); HAT(P, 0.09, -4.6, 3.25, -4.4, DO); BALL(P, 0.32, -3.6, 2.32, -4.1, KEM)
      BOX(P, 0.3, 0.6, 0.25, -2.9, 0.3, -3.6, DO)                                                            // bình chữa cháy
    },
  },
]

// ═════════════ GHÉP THỬ (1, ngoài 30): chỗ soi ô ray có khít ô đường của dat.js không, tàu có vừa ray không ═════════════
const mon = (kho, ma) => kho.find((m) => m.ma === ma)
const GHEP = [
  {
    ma: 'gt-ghep-nut-giao', ten: 'Ghép thử: nút giao có đường ray', nhom: 'ghep', rong: 30, khongNganSach: true, khongNguoiMau: true,
    ve: (P, o) => {
      const o_ = (ma, i, j, k = 0) => datMon(P, mon(ma.startsWith('gt-') ? TAT_CA : KHO_DAT, ma), i * O_DAT, j * O_DAT, o, k * Math.PI / 2)
      const gt = (ma, x, z, ry = 0) => datMon(P, mon(TAT_CA, ma), x, z, o, ry)
      ;[['dat-co', -2, -1], ['dat-co-hoa', -1, -1], ['duong-thang', 0, -1, 1], ['dat-co', 1, -1], ['dat-co-hoa', 2, -1],
        ['gt-ray-thang', -2, 0], ['gt-ray-re-nhanh', -1, 0], ['gt-ray-cat-duong', 0, 0], ['gt-ray-thang', 1, 0], ['gt-ray-thang', 2, 0],
        ['gt-ray-thang', -2, 1], ['gt-ray-cong', -1, 1, 2], ['duong-thang', 0, 1, 1], ['dat-co', 1, 1], ['dat-co', 2, 1]].forEach((a) => o_(...a))
      gt('gt-chan-tau', -0.8, 2.0); gt('gt-chan-tau', 0.8, -2.0, Math.PI)
      gt('gt-den-tin-hieu', 3.4, 2.9); gt('gt-den-tin-hieu', -3.4, -2.9, Math.PI); gt('gt-den-di-bo', -3.4, 3.7)
      gt('gt-bien-dung-lai', 3.4, 5.0); gt('gt-bien-di-cham', 3.4, 8.2); gt('gt-bien-dung-lai', -3.4, -5.0, Math.PI); gt('gt-bien-tre-em', -3.4, -8.0, Math.PI)
      gt('gt-go-giam-toc', 0, 6.8); gt('gt-go-giam-toc', 0, -6.8)
      gt('gt-cot-cay-so', 4.2, -3.6); gt('gt-guong-cau-loi', -3.5, 8.3, Math.PI / 2); gt('gt-coc-tieu-rao', -14.3, 6, Math.PI / 2)
      datMon(P, mon(KHO_XE, 'xe-dau-tau'), 8.8, 0, o, -Math.PI / 2, 1, Y_RAY); datMon(P, mon(KHO_XE, 'xe-toa-tau'), 12.7, 0, o, -Math.PI / 2, 1, Y_RAY)
    },
  },
  {
    ma: 'gt-ghep-cau-vuot', ten: 'Ghép thử: cầu vượt có hai cầu dẫn', nhom: 'ghep', rong: 42, khongNganSach: true, khongNguoiMau: true,
    ve: (P, o) => {
      const o_ = (ma, i, j, k = 0) => datMon(P, mon(KHO_DAT, ma), i * O_DAT, j * O_DAT, o, k * Math.PI / 2)
      const gt = (ma, x, z, ry = 0) => datMon(P, mon(TAT_CA, ma), x, z, o, ry)
      // 7 × 3 ô. Đường dưới chạy dọc z ở cột giữa. Đường trên chạy dọc x: ô đường → cầu dẫn (2 ô) → đoạn cầu → cầu dẫn (2 ô, xoay 180°) → ô đường
      for (const j of [-1, 1]) for (let i = -3; i <= 3; i++) o_(i === 0 ? 'duong-thang' : (i + j) % 2 ? 'dat-co' : 'dat-co-hoa', i, j, i === 0 ? 1 : 0)
      o_('duong-thang', -3, 0); o_('duong-thang', 3, 0); o_('duong-thang', 0, 0, 1); for (const i of [-2, -1, 1, 2]) o_('dat-co', i, 0)
      gt('gt-cau-vuot', 0, 0); gt('gt-doc-cau-vuot', -9, 0); gt('gt-doc-cau-vuot', 9, 0, Math.PI)
      datMon(P, mon(KHO_XE, 'xe-o-to-con'), 0.6, -1.3, o, Math.PI / 2, 1, 4)                                    // một xe trên mặt cầu
      datMon(P, mon(KHO_XE, 'xe-ban-tai'), 1.3, 5.5, o, Math.PI, 1, Y_DUONG); datMon(P, mon(KHO_XE, 'xe-san-gon'), -18.2, 1.3, o, -Math.PI / 2, 1, Y_DUONG) // xe chui gầm cầu, xe sắp lên dốc
      gt('gt-bien-di-cham', -15.6, 3.3, -Math.PI / 2); gt('gt-coc-tieu-rao', 15.4, 3.6, Math.PI / 2)
    },
  },
]

const TAT_CA = [...BIEN_BAO, ...TREN_DUONG, ...O_RAY, ...CONG_TRINH]
export const DANH_MUC = [...TAT_CA, ...GHEP]
