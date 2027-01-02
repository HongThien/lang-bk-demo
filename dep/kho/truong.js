// KHO HÌNH — MẢNG TRƯỜNG LỚP BK (đồ trong phòng học, đồ ngoài sân, công trình của trung tâm). Luật: PHONG-CACH.md.
// Chưa có gì của file này được ../main.js nhập.
// BK là TRUNG TÂM dạy thêm (Toán, Văn, Anh, KHTN) cho học sinh lớp 3–9, không phải trường phổ thông.
// Không chữ, không logo: mọi biển để TRỐNG phần chữ (mặt kem); dấu nhận ra là HÌNH (quyển sách mở, ngôi sao, bút chì).
// Mã có đầu `tr-`. Món đặt ở gốc toạ độ, đáy ở y = 0, MẶT TRƯỚC hướng +z.
//   nhom 'trong-lop' (10): cùng quy ước với noi-that.js — `dat`: 'san' | 'tuong' (lưng món ở z = 0, vẽ sẵn ở độ cao treo) | 'ban'. Phòng chuẩn 14 × 10, tường cao 5.
//       Bàn ghế: mặt trước = hướng người ngồi nhìn ra; `ngoi` = các điểm hông [x, y, z] (y = mặt ghế). Trong lớp, bàn học sinh xoay π để các em nhìn lên bảng.
//       `rong`, `sau` = khuôn chiếm chỗ tính từ gốc toạ độ (± một nửa); riêng đồ treo tường thì `sau` = độ nhô ra khỏi tường.
//   nhom 'san' (7): đồ ngoài sân trung tâm; có `chan` (hộp cản [[x0, x1, z0, z1], …]) và `diem` (chỗ đứng làm việc [{ x, z, nhan }]).
//   nhom 'cong-trinh' (8): `nganSach: 1500`, có rong, sau, chan, diem — cùng quy ước với cong-trinh.js; `diem` luôn nằm NGOÀI mọi hộp `chan`.
//       Thêm: `ngoi` (chỗ ngồi), `choDung` (chỗ đứng trên sân khấu [{ x, y, z, nhan }]), `choXe` (chỗ dựng xe [{ x, z, ry }]).
//   nhom 'ghep' (2): mục trình diễn, `khongNganSach: true`, ghép bằng datMon từ các mục ở trên.
// MÀU CHỦ ĐẠO của trung tâm: `o.mau` (không truyền thì lấy ngẫu nhiên trong CHU_DAO) — mái hiên, dải tường, khung biển, chân bàn ghế. Truyền cùng một màu cho mọi mục thì cả trung tâm ăn màu nhau.
// Máy quay của phố nhìn chếch 50° từ trên xuống: mái che sâu sẽ che hết mặt tiền ⇒ dấu nhận ra của công trình đặt TRÊN MÁI, mái đua giữ nông.
// CẦN THÊM Ở LÕI: các hàm ở khối "HÀM TẠM" ngay dưới — TAMD (tấm phẳng dựng đứng, 2 tam giác) · HINH (hình phẳng dựng đứng từ bộ điểm, thấy một hoặc hai mặt) ·
//   TRON (bộ điểm đa giác đều cho HINH / DUN) · MAIX (mái hai dốc có đỉnh mái dọc theo x) · VOMTRU (mái vòm nửa trụ nằm).
import * as THREE from 'three'
import { BOX, CYL, BALL, GABLE, THEM, MAU, HOPX, THANH, GAI, COT, TRUN, NON, VOM, HAT, DIA, TAM, VONG, DUN, SAO, TIM, toi, nhat, datMon } from './loi.js'

export const NGAN_SACH = 150 // tam giác tối đa một món trong lớp / ngoài sân (công trình ghi nganSach: 1500)

// ── HÀM TẠM (chờ đưa vào lõi) ──
// tấm phẳng DỰNG ĐỨNG nhìn từ +z (chỉ thấy một mặt), rộng w cao h, (x, y, z) là tâm; ry xoay quanh trục đứng — 2 tam giác
const TAMD = (P, w, h, x, y, z, col, ry = 0) => { const g = new THREE.PlaneGeometry(w, h); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col) }
// hình phẳng dựng đứng từ bộ điểm [[x, y], …], nhìn từ +z (n − 2 tam giác); haiMat = true thì thấy cả từ phía sau (gấp đôi); rx ngả hình ra sau (đặt lên mái dốc)
const _lat = (g) => { const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i]; a[i] = a[i + 2]; a[i + 2] = t } const n = g.attributes.normal.array; for (let i = 0; i < n.length; i++) n[i] = -n[i]; return g }
const HINH = (P, pts, x, y, z, col, ry = 0, haiMat = false, rx = 0) => {
  const s = new THREE.Shape(); pts.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]))); s.closePath()
  const g = new THREE.ShapeGeometry(s), ds = haiMat ? [g, _lat(g.clone())] : [g]
  for (const k of ds) { if (rx) k.rotateX(rx); if (ry) k.rotateY(ry); k.translate(x, y, z); THEM(P, k, col) }
}
// bộ điểm đa giác đều n cạnh bán kính r (hình tròn ít cạnh), co giãn sx, sy
const TRON = (r, n = 8, sx = 1, sy = 1) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [r * Math.cos(a) * sx, r * Math.sin(a) * sy] })
// mái hai dốc có đỉnh mái dọc theo x: sâu d (z), cao h, dài w (x); y = đáy mái — 8 tam giác
const MAIX = (P, d, h, w, x, y, z, col) => {
  const s = new THREE.Shape(); s.moveTo(-d / 2, 0); s.lineTo(d / 2, 0); s.lineTo(0, h); s.closePath()
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }); g.translate(0, 0, -w / 2); g.rotateY(Math.PI / 2); g.translate(x, y, z); THEM(P, g, col)
}
// mái vòm nửa trụ nằm, trục dọc theo z, bán kính r, dài L, đáy vòm ở y0, sy ép dẹt — 4 × seg tam giác (kín hai đầu, hở đáy)
const VOMTRU = (P, r, L, x, y0, z, col, seg = 10, sy = 1) => {
  const g = new THREE.CylinderGeometry(r, r, L, seg, 1, false, Math.PI / 2, Math.PI); g.rotateX(Math.PI / 2); g.scale(1, sy, 1); g.translate(x, y0, z); THEM(P, g, col)
}

// ── màu riêng của mảng ──
const [, G1, G2, G3, G4] = MAU.go // gỗ từ đậm tới nhạt
const KEM = MAU.kem, DEN = MAU.den, KL = MAU.kimLoai, VANG = MAU.vang, KINH = MAU.kinh, X = MAU.xam, D = MAU.da, T = MAU.tuoi, LA = MAU.la
const BANG = '#2f6b55', PHAN = '#f4f1e4', DO = '#e5484d', XANH = '#3b82c4', NGOI = '#c8553d', BAN = '#e2c79a', SANG = '#cfeaff', TOI = '#3a3350', SAN = '#eadfc8', THUY = '#d9f2ff', HONG = '#ff8fab'
const CHU_DAO = ['#3b82c4', '#2f9e8f', '#f08a4b', '#7c6bd6', '#e05a7a'] // màu chủ đạo của trung tâm
const mauCD = (o) => o.mau || o.pick(CHU_DAO)

// ── hình dấu dùng chung (không chữ, không logo) ──
// quyển sách mở, phẳng, nhìn từ trước: bìa màu + hai trang kem; s = nửa bề ngang — 8 tam giác
const SACH = (P, s, x, y, z, bia, ry = 0) => {
  const ex = Math.sin(ry) * 0.012, ez = Math.cos(ry) * 0.012
  HINH(P, [[-s, -0.5 * s], [0, -0.66 * s], [s, -0.5 * s], [s, 0.5 * s], [0, 0.34 * s], [-s, 0.5 * s]], x, y, z, bia, ry)
  HINH(P, [[-0.88 * s, -0.36 * s], [-0.05 * s, -0.52 * s], [-0.05 * s, 0.34 * s], [-0.88 * s, 0.5 * s]], x + ex, y, z + ez, KEM, ry)
  HINH(P, [[0.05 * s, -0.52 * s], [0.88 * s, -0.36 * s], [0.88 * s, 0.5 * s], [0.05 * s, 0.34 * s]], x + ex, y, z + ez, KEM, ry)
}
// quyển sách mở DỰNG ĐỨNG (khối): hai nửa bìa chụm ở gáy, trang kem phía trước; w = bề ngang một nửa, h = cao, (x, y, z) = tâm gáy.
//   khoi = true: trang là khối (48 tam giác) · false: trang là tấm phẳng chỉ thấy từ trước (28)
const SACH3D = (P, w, h, x, y, z, bia, goc = 0.32, khoi = true) => {
  for (const s of [-1, 1]) {
    const ry = -s * goc, cx = x + s * (w / 2) * Math.cos(goc), cz = z + (w / 2) * Math.sin(goc), nx = Math.sin(ry), nz = Math.cos(ry)
    BOX(P, w, h, 0.12, cx, y, cz, bia, ry)
    if (khoi) BOX(P, w * 0.9, h * 0.88, 0.14, cx + nx * 0.1 - s * 0.04, y, cz + nz * 0.1, KEM, ry)
    else TAMD(P, w * 0.9, h * 0.88, cx + nx * 0.062 - s * 0.04, y, cz + nz * 0.062, KEM, ry)
  }
}
// giọt nước (cho HINH) — 4 tam giác
const GIOT = (s) => [[0, 1.3 * s], [0.7 * s, 0.1 * s], [0.5 * s, -0.6 * s], [0, -0.85 * s], [-0.5 * s, -0.6 * s], [-0.7 * s, 0.1 * s]]
// bút chì to: thân nhiều cạnh từ a tới b (hở đáy: đáy phải cắm vào thứ khác), đầu gỗ + ruột chì ở phía b — 4 × seg + 8 tam giác
const BUT_CHI = (P, a, b, r, mau, seg = 5) => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d), toi2 = (k) => [0, 1, 2].map((i) => b[i] + (d[i] / L) * r * k)
  THANH(P, a, b, r * 2, mau, seg); GAI(P, b, toi2(2.4), r, G4, seg); GAI(P, toi2(1.5), toi2(2.7), r * 0.42, DEN, 4)
}
// cửa sổ mặt trước: kính, bệ, hai song — 28 tam giác
const CS = (P, w, h, x, y, z, khung = KEM) => {
  BOX(P, w, h, 0.1, x, y, z, KINH); BOX(P, w + 0.24, 0.12, 0.22, x, y - h / 2 - 0.06, z + 0.04, khung)
  TAMD(P, 0.08, h, x, y, z + 0.056, khung); TAMD(P, w, 0.08, x, y + h * 0.12, z + 0.056, khung)
}
// cửa sổ phẳng cho tường bên / tường sau: một tấm kính + một song — 4 tam giác. ry = hướng mặt (π/2: nhìn về +x · −π/2: về −x · π: về −z)
const CSP = (P, w, h, x, y, z, ry) => { TAMD(P, w, h, x, y, z, KINH, ry); TAMD(P, 0.08, h, x + Math.sin(ry) * 0.012, y, z + Math.cos(ry) * 0.012, KEM, ry) }
// cửa ra vào mặt trước: cánh, ô kính, tay nắm; y0 = chân cửa — 16 tam giác
const CUA = (P, w, h, x, y0, z, col) => { BOX(P, w, h, 0.12, x, y0 + h / 2, z, col); TAMD(P, w * 0.6, h * 0.32, x, y0 + h * 0.68, z + 0.066, KINH); TAMD(P, 0.1, 0.3, x + w * 0.32, y0 + h * 0.42, z + 0.066, VANG) }
// xe đạp gọn dựng tại (x, z), thân xe xoay ry: hai bánh phẳng hai mặt, khung, yên, ghi đông — 50 tam giác
const XE_DAP = (P, x, z, ry, mau) => {
  const c = Math.cos(ry), s = Math.sin(ry), pt = (d, y, n = 0) => [x + d * c + n * s, y, z - d * s + n * c] // d dọc thân xe, n ngang thân xe
  for (const d of [-0.56, 0.56]) { const p = pt(d, 0.4); HINH(P, TRON(0.4, 8), p[0], p[1], p[2], DEN, ry, true) }
  THANH(P, pt(-0.56, 0.4), pt(0.4, 1.02), 0.08, mau, 3); THANH(P, pt(0.4, 1.02), pt(0.56, 0.4), 0.08, mau, 3)
  HAT(P, 0.13, ...pt(-0.2, 0.78), DEN, 1.3, 0.6, 1); THANH(P, pt(0.4, 1.06, -0.3), pt(0.4, 1.06, 0.3), 0.07, KL, 3)
}

// ════════ CÔNG TRÌNH CỦA TRUNG TÂM ════════
// toà nhà trung tâm 3 tầng: khối chính kem có dải màu giữa các tầng, tháp cầu thang màu chủ đạo có đồng hồ và cây bút chì làm chóp,
// mái hiên lớn trước sảnh kính, biển trống trên mái hiên, quyển sách mở và ngôi sao trên nóc.
function toaNha(P, o) {
  const mau = mauCD(o), dam = toi(mau, 0.28)
  BOX(P, 15, 0.3, 10.2, 0, 0.15, -0.3, D[3]); BOX(P, 6.4, 0.16, 0.8, 1.2, 0.08, 5.2, D[2]) // nền, bậc thềm
  BOX(P, 12.4, 9.0, 6.4, 0, 4.8, -1.4, KEM) // khối chính: x ±6,2 · z −4,6 → 1,8 · y 0,3 → 9,3
  for (const y of [3.45, 6.4]) BOX(P, 12.6, 0.3, 6.6, 0, y, -1.4, mau)
  BOX(P, 12.8, 0.45, 6.8, 0, 9.5, -1.4, mau); TAM(P, 12.2, 6.2, 0, 9.73, -1.4, X[2])
  // tháp cầu thang bên trái: dải kính dọc, đồng hồ, chóp bút chì
  BOX(P, 3.0, 11.0, 5.2, -5.3, 5.8, -0.6, mau); BOX(P, 3.3, 0.3, 5.5, -5.3, 11.45, -0.6, KEM)
  BOX(P, 1.3, 7.2, 0.1, -5.3, 5.1, 2.02, KINH); TAMD(P, 0.08, 7.2, -5.3, 5.1, 2.076, KEM); for (const y of [3.45, 6.4]) TAMD(P, 1.3, 0.12, -5.3, y, 2.076, KEM)
  HINH(P, TRON(0.82, 10), -5.3, 10.1, 2.006, dam); HINH(P, TRON(0.68, 10), -5.3, 10.1, 2.014, KEM)
  TAMD(P, 0.09, 0.5, -5.3, 10.32, 2.022, DEN); TAMD(P, 0.38, 0.09, -5.14, 10.1, 2.022, DEN)
  COT(P, 0.46, 0.3, -5.3, 11.6, -0.6, HONG, 6); COT(P, 0.42, 1.7, -5.3, 11.9, -0.6, VANG, 6); COT(P, 0.42, 0.75, -5.3, 13.6, -0.6, G4, 6, 0.12); NON(P, 0.12, 0.28, -5.3, 14.35, -0.6, DEN, 6)
  // cửa sổ tầng 2, tầng 3
  for (const y of [4.95, 7.9]) for (const x of [-2.5, -0.2, 2.1, 4.4]) CS(P, 1.7, 1.6, x, y, 1.82)
  // sảnh kính tầng trệt + cửa đôi
  BOX(P, 8.6, 2.5, 0.1, 1.2, 1.75, 1.83, KINH); BOX(P, 8.8, 0.3, 0.16, 1.2, 0.45, 1.84, KEM); for (const x of [-1.6, 4.0]) TAMD(P, 0.1, 2.5, x, 1.75, 1.886, KEM)
  BOX(P, 2.4, 2.6, 0.12, 1.2, 1.6, 1.88, mau); for (const s of [-1, 1]) { TAMD(P, 0.9, 1.7, 1.2 + s * 0.56, 1.8, 1.946, KINH); TAMD(P, 0.08, 0.5, 1.2 + s * 0.07, 1.5, 1.95, VANG) }
  // mái hiên lớn + hai cột + biển trống có hình quyển sách
  BOX(P, 9.6, 0.3, 2.8, 1.2, 3.2, 3.2, mau); BOX(P, 9.8, 0.1, 2.9, 1.2, 3.4, 3.25, KEM)
  for (const x of [-3.0, 5.4]) { CYL(P, 0.2, 0.2, 2.75, x, 1.675, 4.2, KEM, 6); BOX(P, 0.6, 0.2, 0.6, x, 0.4, 4.2, D[2]) }
  BOX(P, 6.2, 0.9, 0.16, 0.4, 3.9, 4.5, mau); TAMD(P, 4.2, 0.66, 1.3, 3.9, 4.586, KEM); SACH(P, 0.38, -1.75, 3.9, 4.586, VANG)
  // trên nóc: quyển sách mở to + ngôi sao
  BOX(P, 3.6, 0.3, 1.4, 2.4, 9.88, 0.2, KEM); SACH3D(P, 1.6, 1.9, 2.4, 10.98, -0.1, dam)
  THANH(P, [2.4, 10.1, -0.35], [2.4, 12.3, -0.35], 0.1, KL); DUN(P, SAO(0.6), 0.14, 2.4, 12.8, -0.35, VANG)
  // cửa sổ bên phải, bên trái tháp, phía sau (tấm phẳng)
  for (const y of [1.9, 4.95, 7.9]) { for (const z of [-3.2, -0.4]) CSP(P, 1.6, 1.5, 6.206, y, z, Math.PI / 2); CSP(P, 1.4, 1.2, -6.806, y + 0.6, -0.6, -Math.PI / 2); for (const x of [-3.2, -0.4, 2.4, 5.0]) CSP(P, 1.7, 1.5, x, y, -4.606, Math.PI) }
  // đồ trên mái: hai cục máy lạnh, bồn nước
  for (const x of [-1.8, -0.2]) BOX(P, 1.2, 0.7, 0.9, x, 10.08, -3.4, KL)
  BOX(P, 1.3, 0.25, 1.3, 4.6, 9.86, -3.2, X[1]); CYL(P, 0.7, 0.7, 1.3, 4.6, 10.63, -3.2, X[3], 8)
  // bồn cây trước tháp
  BOX(P, 2.6, 0.5, 0.8, -5.3, 0.55, 2.55, D[2]); BALL(P, 0.5, -6.0, 1.15, 2.55, LA[1]); BALL(P, 0.56, -5.3, 1.25, 2.55, LA[2]); BALL(P, 0.5, -4.6, 1.15, 2.55, LA[1])
}
// dãy phòng học 1 tầng: ba phòng liền nhau tường vàng, mái ngói đỏ hai dốc, mỗi phòng một cửa có mái che + hai cửa sổ,
// trên mái vẽ dấu của từng phòng (tròn, tam giác, vuông), hiên trước có tường thấp bày chậu hoa.
function dayPhongHoc(P, o) {
  const mau = mauCD(o), tg = MAU.tuong[4], a = 0.6, ca = Math.cos(a), sa = Math.sin(a), yD = 3.6 + 2.3 * Math.tan(a), L = 3.2, zG = -1.3
  BOX(P, 17.6, 0.3, 7.4, 0, 0.15, -0.5, D[3]); BOX(P, 3.0, 0.16, 0.7, 0, 0.08, 3.5, D[2]) // nền z −4,2 → 3,2, bậc giữa
  BOX(P, 16.6, 3.3, 4.6, 0, 1.95, zG, tg); BOX(P, 16.7, 0.9, 4.7, 0, 0.75, zG, mau) // tường: z −3,6 → 1,0 · y 0,3 → 3,6
  MAIX(P, 4.6, 2.3 * Math.tan(a), 16.6, 0, 3.6, zG, tg) // hồi nhà
  for (const s of [1, -1]) HOPX(P, 17.6, 0.16, L, 0, yD - (L / 2) * sa + 0.08 * ca, zG + s * ((L / 2) * ca + 0.08 * sa), NGOI, s * a) // hai mái ngói
  BOX(P, 17.7, 0.2, 0.5, 0, yD + 0.12, zG, toi(NGOI, 0.2))
  const dau = [TRON(0.72, 10), [[-0.8, -0.55], [0.8, -0.55], [0, 0.8]], [[-0.62, -0.62], [0.62, -0.62], [0.62, 0.62], [-0.62, 0.62]]]
  ;[-5.5, 0, 5.5].forEach((xc, i) => {
    const xd = xc - 1.7
    CUA(P, 1.3, 2.4, xd, 0.3, 1.02, mau); HOPX(P, 1.7, 0.08, 0.6, xd, 2.95, 1.25, mau, 0.35) // cửa + mái che cửa
    TAMD(P, 0.62, 0.62, xd + 1.05, 2.3, 1.006, KEM); HINH(P, dau[i].map((p) => [p[0] * 0.3, p[1] * 0.3]), xd + 1.05, 2.3, 1.012, mau) // biển phòng bằng hình
    CS(P, 1.3, 1.3, xc + 0.4, 2.2, 1.02); CS(P, 1.3, 1.3, xc + 2.0, 2.2, 1.02)
    HINH(P, dau[i], xc, yD - 1.7 * sa + 0.17 * ca, zG + 1.7 * ca + 0.17 * sa, KEM, 0, false, a - Math.PI / 2) // dấu phòng trên mái
    for (const dx of [-1.3, 1.3]) CSP(P, 1.4, 1.2, xc + dx, 2.3, zG - 2.306, Math.PI)
  })
  // hiên trước: tường thấp hai bên bậc, chậu hoa
  for (const s of [-1, 1]) {
    BOX(P, 6.6, 0.8, 0.24, s * 4.85, 0.7, 3.0, mau); BOX(P, 6.8, 0.1, 0.36, s * 4.85, 1.15, 3.0, KEM)
    ;[2.4, 4.9, 7.4].forEach((x, k) => { COT(P, 0.2, 0.3, s * x, 1.2, 3.0, NGOI, 5, 0.27); HAT(P, 0.26, s * x, 1.66, 3.0, LA[1 + (k % 2)]); HAT(P, 0.14, s * x + 0.08, 1.9, 3.02, T[(k * 3 + (s > 0 ? 0 : 1)) % T.length]) })
  }
  // ghế băng dưới hiên, giữa phòng 2 và phòng 3
  BOX(P, 1.8, 0.1, 0.5, -3.9, 0.85, 1.4, G3); for (const s of [-1, 1]) BOX(P, 0.12, 0.5, 0.46, -3.9 + s * 0.75, 0.55, 1.4, G1)
}
// căng tin: nhà bếp mái bằng có ô bán hàng và mái bạt sọc, biển món ăn bằng hình, cốc nước to có ống hút + bánh kẹp to trên mái,
// hai bàn ăn ngoài trời (một bàn có ô che).
function cangTin(P, o) {
  const mau = mauCD(o), tg = MAU.tuong[7]
  BOX(P, 11, 0.24, 8.4, 0, 0.12, -0.3, D[3]) // nền x ±5,5 · z −4,5 → 3,9
  BOX(P, 6.6, 3.4, 4.2, -1.7, 1.94, -1.8, tg); BOX(P, 6.7, 0.9, 4.3, -1.7, 0.69, -1.8, mau) // nhà bếp: x −5 → 1,6 · z −3,9 → 0,3
  BOX(P, 6.9, 0.4, 4.5, -1.7, 3.84, -1.8, mau); TAM(P, 6.4, 4.0, -1.7, 4.045, -1.8, X[2])
  // ô bán hàng: hốc tối có chai lọ, bệ quầy gỗ, khay bánh, hai cốc
  BOX(P, 4.2, 1.4, 0.1, -1.9, 2.05, 0.31, TOI)
  ;[T[1], T[0], T[3], T[2], T[4]].forEach((m, i) => TAMD(P, 0.3, 0.5 + (i % 2) * 0.2, -3.4 + i * 0.7, 1.62 + (i % 2) * 0.1, 0.366, m))
  BOX(P, 4.6, 0.14, 0.9, -1.9, 1.28, 0.7, G2)
  BOX(P, 1.0, 0.06, 0.5, -3.0, 1.38, 0.78, KL); for (const dx of [-0.28, 0, 0.28]) HAT(P, 0.16, -3.0 + dx, 1.5, 0.78, G4, 1, 0.7, 1)
  for (const [x, m] of [[-1.3, T[0]], [-0.8, T[2]]]) CYL(P, 0.13, 0.1, 0.34, x, 1.52, 0.82, m, 6)
  for (let i = 0; i < 7; i++) HOPX(P, 0.68, 0.08, 1.0, -3.94 + i * 0.68, 3.02, 0.76, i % 2 ? KEM : mau, 0.42) // mái bạt sọc
  // biển món ăn bằng hình: bánh tròn, miếng tam giác, cốc
  TAMD(P, 1.0, 1.9, 0.9, 2.1, 0.306, KEM)
  HINH(P, TRON(0.26, 8), 0.9, 2.7, 0.312, G4); HINH(P, [[-0.28, -0.2], [0.28, -0.2], [0, 0.3]], 0.9, 2.08, 0.312, VANG); HINH(P, [[-0.16, -0.26], [0.16, -0.26], [0.24, 0.26], [-0.24, 0.26]], 0.9, 1.5, 0.312, mau)
  // cửa bên + bậc
  BOX(P, 0.1, 2.4, 1.2, 1.61, 1.44, -2.4, G1); BOX(P, 0.5, 0.12, 1.4, 1.85, 0.3, -2.4, D[2])
  // trên mái: cốc nước to có ống hút
  CYL(P, 0.8, 0.58, 1.7, -3.3, 4.9, -1.6, mau, 8); CYL(P, 0.74, 0.68, 0.4, -3.3, 4.75, -1.6, KEM, 8); CYL(P, 0.86, 0.86, 0.14, -3.3, 5.82, -1.6, KEM, 8); VOM(P, 0.62, -3.3, 5.89, -1.6, KEM, 8, 0.55)
  THANH(P, [-3.3, 6.0, -1.6], [-2.85, 7.3, -1.6], 0.16, DO, 5)
  // bánh kẹp to: hai nửa bánh, nhân, lá rau, lát vàng
  CYL(P, 0.85, 0.75, 0.3, -0.6, 4.2, -1.6, G4, 8); CYL(P, 0.94, 0.94, 0.1, -0.6, 4.4, -1.6, LA[2], 8); CYL(P, 0.88, 0.88, 0.18, -0.6, 4.54, -1.6, '#7a4a2a', 8)
  BOX(P, 1.45, 0.06, 1.45, -0.6, 4.66, -1.6, VANG, 0.5); VOM(P, 0.85, -0.6, 4.69, -1.6, G4, 8, 0.62)
  // ống khói có hơi
  BOX(P, 0.6, 1.0, 0.6, 0.9, 4.54, -3.2, KL); BOX(P, 0.8, 0.12, 0.8, 0.9, 5.1, -3.2, X[1]); BALL(P, 0.28, 1.0, 5.55, -3.1, KEM); BALL(P, 0.2, 1.25, 5.98, -3.0, KEM)
  // hai bàn ăn ngoài trời; bàn sau có ô che, bàn trước có khay và cốc
  for (const z of [-2.4, 1.3]) {
    BOX(P, 2.2, 0.12, 1.0, 3.6, 1.14, z, G3)
    for (const s of [-1, 1]) { BOX(P, 2.2, 0.1, 0.4, 3.6, 0.8, z + s * 0.85, G3); BOX(P, 0.12, 0.84, 2.0, 3.6 + s * 0.85, 0.66, z, G1) }
  }
  COT(P, 0.06, 3.0, 3.6, 0.24, -2.4, KL, 4); NON(P, 1.8, 0.65, 3.6, 2.9, -2.4, mau, 8); HAT(P, 0.12, 3.6, 3.6, -2.4, KEM)
  BOX(P, 0.8, 0.05, 0.5, 3.4, 1.225, 1.3, KL); HAT(P, 0.15, 3.25, 1.34, 1.3, G4, 1, 0.7, 1); CYL(P, 0.11, 0.09, 0.3, 3.65, 1.39, 1.25, T[0], 6); CYL(P, 0.11, 0.09, 0.3, 4.2, 1.35, 1.5, T[3], 6)
  // bảng chữ A để trống trước quầy
  HOPX(P, 0.8, 1.2, 0.07, 0.9, 0.82, 2.1, G1, -0.22); HOPX(P, 0.8, 1.2, 0.07, 0.9, 0.82, 1.72, G1, 0.22); HOPX(P, 0.62, 0.9, 0.03, 0.9, 0.86, 2.14, KEM, -0.22)
}
// phòng thí nghiệm KHTN: nhà mái bằng tường xanh nhạt, trên mái có bình tam giác to đang sủi bọt và giá ba ống nghiệm màu,
// biển bằng hình (giọt nước, chiếc lá, tia chớp), ống hút khí bên hông, chong chóng đo gió, luống cây thí nghiệm.
function phongThiNghiem(P, o) {
  const mau = mauCD(o), tg = '#e6f4f1', y0 = 4.245
  BOX(P, 10.4, 0.24, 8.2, 0, 0.12, -0.4, D[3]) // nền x ±5,2 · z −4,5 → 3,7
  BOX(P, 9.0, 3.6, 6.0, 0, 2.04, -1.2, tg); BOX(P, 9.1, 0.8, 6.1, 0, 0.64, -1.2, mau) // nhà: x ±4,5 · z −4,2 → 1,8
  BOX(P, 9.3, 0.4, 6.3, 0, 4.04, -1.2, mau); TAM(P, 8.8, 5.8, 0, y0, -1.2, X[2])
  // cửa + biển hình, hai cửa sổ có bóng chai lọ
  CUA(P, 1.5, 2.5, -2.9, 0.24, 1.82, mau)
  TAMD(P, 1.7, 0.62, -2.9, 3.25, 1.806, KEM); HINH(P, GIOT(0.14), -3.45, 3.22, 1.812, XANH)
  HINH(P, [[-0.22, -0.16], [0.02, -0.22], [0.24, 0.0], [0.24, 0.2], [0, 0.18], [-0.2, 0.02]], -2.9, 3.25, 1.812, LA[1]); HINH(P, [[0.05, 0.24], [-0.16, -0.04], [0, -0.04], [-0.08, -0.26], [0.16, 0.04], [0.02, 0.04]], -2.35, 3.25, 1.812, VANG)
  for (const x of [-0.4, 2.6]) {
    CS(P, 2.2, 1.5, x, 2.3, 1.82)
    TAMD(P, 0.3, 0.5, x - 0.7, 1.82, 1.878, '#7ccf8a'); TAMD(P, 0.24, 0.36, x - 0.3, 1.75, 1.878, T[0]); HINH(P, [[-0.22, 0], [0.22, 0], [0.07, 0.36], [0.07, 0.56], [-0.07, 0.56], [-0.07, 0.36]], x + 0.6, 1.57, 1.878, XANH)
  }
  // trên mái: bình tam giác to (nửa dưới là nước xanh), cổ bình, miệng bình, bọt sủi
  CYL(P, 0.8, 1.3, 0.9, -2.2, y0 + 0.45, 0.2, '#7ccf8a', 8); CYL(P, 0.32, 0.8, 0.95, -2.2, y0 + 1.375, 0.2, THUY, 8)
  COT(P, 0.32, 0.7, -2.2, y0 + 1.85, 0.2, THUY, 8); CYL(P, 0.4, 0.4, 0.12, -2.2, y0 + 2.6, 0.2, KEM, 8)
  HAT(P, 0.22, -2.1, y0 + 3.05, 0.2, '#b9f0a8'); HAT(P, 0.16, -2.45, y0 + 3.5, 0.2, '#b9f0a8'); HAT(P, 0.11, -2.2, y0 + 3.9, 0.2, '#b9f0a8')
  // giá ba ống nghiệm
  for (const s of [-1, 1]) BOX(P, 0.2, 1.3, 0.9, 2.3 + s * 1.5, y0 + 0.65, 0.3, G2)
  BOX(P, 3.2, 0.14, 0.9, 2.3, y0 + 0.1, 0.3, G2); BOX(P, 3.2, 0.14, 0.9, 2.3, y0 + 1.3, 0.3, G2)
  ;[[DO, 0.9], [VANG, 1.3], [XANH, 0.7]].forEach(([m, h], i) => {
    const x = 1.4 + i * 0.9
    CYL(P, 0.26, 0.26, h, x, y0 + 0.2 + h / 2, 0.3, m, 6); CYL(P, 0.26, 0.26, 2.2 - h, x, y0 + 0.2 + h + (2.2 - h) / 2, 0.3, THUY, 6); CYL(P, 0.31, 0.31, 0.08, x, y0 + 2.44, 0.3, KEM, 6)
  })
  // ống hút khí bên hông + chụp thông gió trên mái
  BOX(P, 0.5, 3.2, 0.5, 4.75, 2.6, -2.8, KL); BOX(P, 1.0, 0.5, 0.5, 4.3, 4.45, -2.8, KL); CYL(P, 0.3, 0.3, 0.7, 3.6, y0 + 0.35, -3.4, KL, 6); NON(P, 0.5, 0.35, 3.6, y0 + 0.78, -3.4, X[1], 6)
  // chong chóng đo gió
  COT(P, 0.06, 1.6, -3.6, y0, -3.2, KL, 4)
  for (let k = 0; k < 3; k++) { const g = (k * Math.PI * 2) / 3 + 0.4, x = -3.6 + Math.cos(g) * 0.6, z = -3.2 + Math.sin(g) * 0.6; THANH(P, [-3.6, y0 + 1.6, -3.2], [x, y0 + 1.6, z], 0.06, KL, 3); HAT(P, 0.16, x, y0 + 1.6, z, DO) }
  // cửa sổ bên, cửa sổ sau
  for (const z of [-2.6, 0.2]) CSP(P, 1.6, 1.4, -4.506, 2.3, z, -Math.PI / 2); CSP(P, 1.6, 1.4, 4.506, 2.3, 0.2, Math.PI / 2)
  for (const x of [-2.8, 0, 2.8]) CSP(P, 1.7, 1.4, x, 2.3, -4.206, Math.PI)
  // luống cây thí nghiệm
  BOX(P, 2.8, 0.3, 1.0, 2.6, 0.39, 2.9, G1); TAM(P, 2.6, 0.8, 2.6, 0.545, 2.9, '#6b4a2e')
  ;[-0.9, -0.3, 0.3, 0.9].forEach((dx, k) => { const h = 0.3 + k * 0.14; GAI(P, [2.6 + dx, 0.54, 2.9], [2.6 + dx, 0.54 + h, 2.9], 0.07, LA[1], 4); HAT(P, 0.14, 2.6 + dx, 0.6 + h, 2.9, LA[2], 1.3, 0.5, 0.8) })
}
// phòng nhạc: cả ngôi nhà là một cây đàn — mái bằng lộ dây đàn vàng, nắp đàn đen chống nghiêng, mái hiên là hàng phím trắng đen,
// hai nốt nhạc to dựng trên mái hiên, cửa sổ tròn như mặt loa.
function phongNhac(P, o) {
  const mau = mauCD(o), tg = MAU.tuong[5], yM = 4.21
  BOX(P, 9.4, 0.24, 8.0, 0, 0.12, -0.3, D[3]) // nền x ±4,7 · z −4,3 → 3,7
  BOX(P, 8.0, 3.6, 5.6, 0, 2.04, -1.2, tg); BOX(P, 8.1, 0.8, 5.7, 0, 0.64, -1.2, mau) // nhà: x ±4 · z −4 → 1,6
  BOX(P, 8.3, 0.36, 5.9, 0, 4.02, -1.2, DEN); TAM(P, 7.7, 5.3, 0, yM, -1.2, G3)
  for (let i = 0; i < 8; i++) TAM(P, 0.06, 4.6 - i * 0.28, -3.1 + i * 0.88, yM + 0.012, -1.2 - i * 0.14, VANG) // dây đàn
  // nắp đàn: bản lề bên trái, chống lên bên phải
  const g = 0.38, W = 7.9
  HOPX(P, W, 0.16, 5.7, -4.0 + (W / 2) * Math.cos(g), yM + 0.12 + (W / 2) * Math.sin(g), -1.2, DEN, 0, g)
  HOPX(P, W - 0.3, 0.04, 5.4, -4.0 + (W / 2) * Math.cos(g) + 0.04, yM + 0.02 + (W / 2) * Math.sin(g), -1.2, G2, 0, g)
  THANH(P, [3.4, yM, 1.2], [3.2, yM + 2.75, 1.0], 0.12, VANG)
  // mái hiên = hàng phím đàn
  BOX(P, 7.0, 0.3, 1.3, 0, 2.95, 2.25, KEM)
  for (let i = 1; i < 14; i++) TAM(P, 0.04, 1.3, -3.5 + i * 0.5, 3.106, 2.25, X[1])
  for (let i = 0; i < 13; i++) if (![2, 6, 9].includes(i)) BOX(P, 0.28, 0.12, 0.8, -3.0 + i * 0.5, 3.16, 2.0, DEN)
  for (const s of [-1, 1]) BOX(P, 0.2, 2.56, 0.2, s * 3.3, 1.52, 2.7, KEM)
  // cửa đôi, cửa sổ tròn như mặt loa, cửa sổ thường
  BOX(P, 2.2, 2.5, 0.12, 0, 1.49, 1.62, mau); for (const s of [-1, 1]) { TAMD(P, 0.8, 1.5, s * 0.52, 1.7, 1.686, KINH); TAMD(P, 0.08, 0.4, s * 0.07, 1.4, 1.69, VANG) }
  HINH(P, TRON(0.85, 10), -2.6, 2.1, 1.606, DEN); HINH(P, TRON(0.66, 10), -2.6, 2.1, 1.612, X[1]); HINH(P, TRON(0.28, 8), -2.6, 2.1, 1.618, DEN)
  CS(P, 1.5, 1.4, 2.6, 2.1, 1.62)
  // hai nốt nhạc to trên mái hiên
  const not = (x, m, doi) => {
    THANH(P, [x, 3.1, 2.5], [x, 3.9, 2.5], 0.08, KL)
    BALL(P, 0.42, x, 4.2, 2.5, m, 1.25, 0.85, 0.9); BOX(P, 0.12, 1.9, 0.12, x + 0.45, 5.1, 2.5, m)
    if (doi) { BALL(P, 0.42, x + 1.3, 4.5, 2.5, m, 1.25, 0.85, 0.9); BOX(P, 0.12, 1.9, 0.12, x + 1.75, 5.4, 2.5, m); HOPX(P, 1.45, 0.32, 0.14, x + 1.1, 6.05, 2.5, m, 0, 0.227); THANH(P, [x + 1.3, 3.1, 2.5], [x + 1.3, 4.2, 2.5], 0.08, KL) } else HOPX(P, 0.7, 0.3, 0.14, x + 0.78, 5.8, 2.5, m, 0, -0.5)
  }
  not(-2.6, T[0], false); not(0.9, T[2], true)
  // cửa sổ bên, cửa sổ sau
  for (const s of [-1, 1]) for (const z of [-2.6, 0]) CSP(P, 1.5, 1.4, s * 4.006, 2.3, z, s * Math.PI / 2)
  for (const x of [-2.4, 0, 2.4]) CSP(P, 1.5, 1.4, x, 2.3, -4.006, Math.PI)
}
// thư viện: mái là một quyển sách mở úp xuống (bìa màu chủ đạo, ruột sách kem, dây đánh dấu đỏ), mặt tiền có bốn trụ là bốn gáy sách,
// chồng ba quyển sách to bên trái bậc thềm, quyển sách mở trên bệ bên phải.
function thuVien(P, o) {
  const mau = mauCD(o), dam = toi(mau, 0.28), a = 0.42, ca = Math.cos(a), sa = Math.sin(a), yD = 4.5 + 4.8 * Math.tan(a), zG = -1.2
  BOX(P, 11.4, 0.4, 8.6, 0, 0.2, -0.6, D[3]); BOX(P, 4.4, 0.2, 0.8, 0, 0.1, 4.0, D[2]) // nền x ±5,7 · z −4,9 → 3,7, bậc
  BOX(P, 9.6, 4.1, 6.0, 0, 2.45, zG, KEM); GABLE(P, 9.6, 4.8 * Math.tan(a), 6.0, 0, 4.5, zG, KEM) // nhà: x ±4,8 · z −4,2 → 1,8 · y 0,4 → 4,5 + hồi
  // mái sách: mỗi bên một tấm ruột sách + một tấm bìa + nhãn kem trên bìa
  const tam = (s, dai, day, sau, cachDinh, nang, col) => HOPX(P, dai, day, sau, s * (cachDinh * ca + nang * sa), yD - cachDinh * sa + nang * ca, zG, col, 0, -s * a)
  for (const s of [-1, 1]) { tam(s, 5.7, 0.42, 7.2, 2.85, 0.21, KEM); tam(s, 6.0, 0.14, 7.7, 3.0, 0.49, mau); tam(s, 2.4, 0.03, 3.4, 3.0, 0.575, KEM) }
  BOX(P, 0.7, 0.34, 7.8, 0, yD + 0.52, zG, dam) // gáy sách
  HINH(P, SAO(0.7), -(3.0 * ca + 0.6 * sa), yD - 3.0 * sa + 0.6 * ca, zG, VANG, -Math.PI / 2, false, a - Math.PI / 2) // ngôi sao nằm trên nhãn bìa trái
  DUN(P, [[-0.3, 0], [0.3, 0], [0.3, -1.6], [0, -1.3], [-0.3, -1.6]], 0.06, 1.7, yD - 1.7 * Math.tan(a) + 0.05, zG + 3.66, DO) // dây đánh dấu
  // mặt tiền: bốn trụ gáy sách, hai cửa sổ cao, cửa đôi, hình quyển sách trên hồi
  ;[[-4.3, T[2]], [-1.9, T[0]], [1.9, T[3]], [4.3, T[4]]].forEach(([x, m]) => {
    BOX(P, 1.0, 3.9, 0.5, x, 2.35, 1.95, m); for (const y of [1.0, 3.5, 3.8]) TAMD(P, 1.0, 0.12, x, y, 2.206, KEM); TAMD(P, 0.6, 0.9, x, 2.3, 2.206, KEM)
  })
  for (const s of [-1, 1]) CS(P, 1.2, 2.4, s * 3.1, 2.4, 1.82)
  BOX(P, 2.2, 2.9, 0.12, 0, 1.85, 1.86, G1); for (const s of [-1, 1]) { TAMD(P, 0.8, 1.8, s * 0.52, 2.2, 1.926, KINH); TAMD(P, 0.08, 0.5, s * 0.07, 1.7, 1.93, VANG) }
  SACH(P, 0.8, 0, 5.2, 1.806, mau)
  // chồng ba quyển sách to
  ;[[0.2, T[0], 1.7], [-0.25, T[2], 1.5], [0.35, T[1], 1.3]].forEach(([ry, m, w], i) => { const y = 0.58 + i * 0.36; BOX(P, w, 0.36, 1.2, -4.0, y, 3.0, m, ry); BOX(P, w - 0.14, 0.24, 1.24, -4.0, y, 3.0, KEM, ry) })
  // quyển sách mở trên bệ
  BOX(P, 1.3, 0.9, 1.0, 4.0, 0.85, 3.0, D[2])
  for (const s of [-1, 1]) { HOPX(P, 0.8, 0.08, 1.0, 4.0 + s * 0.38, 1.42, 3.0, mau, 0, s * 0.22); HOPX(P, 0.72, 0.1, 0.9, 4.0 + s * 0.36, 1.5, 3.0, KEM, 0, s * 0.22) }
  // cửa sổ bên, cửa sổ sau
  for (const s of [-1, 1]) for (const z of [-2.8, 0]) CSP(P, 1.5, 2.0, s * 4.806, 2.6, z, s * Math.PI / 2)
  for (const x of [-3, 0, 3]) CSP(P, 1.6, 2.0, x, 2.6, -4.206, Math.PI)
}
// nhà thể chất: nhà lớn mái vòm có ba gân kem và bốn ô lấy sáng, đầu hồi vòm có hình quả bóng to, cửa đôi lớn, rổ bóng gắn tường, xe đẩy bóng.
function nhaTheChat(P, o) {
  const mau = mauCD(o), mai = '#8fa8c9', yV = 4.64, R = 6.7, EP = 0.48
  BOX(P, 15, 0.24, 11, 0, 0.12, -0.3, D[3]) // nền x ±7,5 · z −5,8 → 5,2
  BOX(P, 13, 4.4, 9, 0, 2.44, -1.0, KEM); BOX(P, 13.1, 1.0, 9.1, 0, 0.74, -1.0, mau) // nhà: x ±6,5 · z −5,5 → 3,5
  VOMTRU(P, R, 9.6, 0, yV, -1.0, mai, 12, EP)
  for (const z of [-5.6, -1.0, 3.6]) VOMTRU(P, R + 0.1, 0.4, 0, yV, z, KEM, 12, EP)
  for (const s of [-1, 1]) for (const z of [-3.3, 1.3]) HOPX(P, 1.2, 0.06, 2.6, s * 4.055, 7.2, z, SANG, 0, -s * 0.3527) // ô lấy sáng nằm trên mặt vòm
  // đầu hồi: nửa vành kem + quả bóng to
  HINH(P, Array.from({ length: 11 }, (_, i) => [6.2 * Math.cos((i * Math.PI) / 10), 6.2 * EP * Math.sin((i * Math.PI) / 10)]), 0, yV, 3.806, KEM)
  HINH(P, TRON(1.15, 10), 0, yV + 1.45, 3.814, '#f08a4b'); TAMD(P, 2.3, 0.09, 0, yV + 1.45, 3.822, DEN); TAMD(P, 0.09, 2.3, 0, yV + 1.45, 3.822, DEN)
  // cửa đôi lớn + mái che nông, hai cửa sổ cao
  BOX(P, 3.4, 3.0, 0.14, 0, 1.74, 3.52, mau); for (const s of [-1, 1]) { TAMD(P, 1.2, 1.3, s * 0.82, 2.3, 3.596, KINH); TAMD(P, 0.6, 0.1, s * 0.5, 1.4, 3.596, KL) }
  BOX(P, 4.2, 0.2, 0.8, 0, 3.45, 3.9, mau)
  for (const s of [-1, 1]) { BOX(P, 3.0, 0.9, 0.1, s * 4.3, 3.7, 3.52, KINH); BOX(P, 3.2, 0.12, 0.22, s * 4.3, 3.19, 3.56, KEM); TAMD(P, 0.08, 0.9, s * 4.3, 3.7, 3.576, KEM) }
  // dải cửa sổ cao hai bên hông
  for (const s of [-1, 1]) { TAMD(P, 7.6, 0.9, s * 6.506, 3.7, -1.0, KINH, s * Math.PI / 2); for (const z of [-2.9, -1.0, 0.9]) TAMD(P, 0.1, 0.9, s * 6.512, 3.7, z, KEM, s * Math.PI / 2) }
  // rổ bóng gắn tường bên trái cửa
  BOX(P, 1.7, 1.2, 0.1, -4.3, 2.55, 3.6, KEM); TAMD(P, 0.7, 0.5, -4.3, 2.4, 3.656, DO); TAMD(P, 0.52, 0.34, -4.3, 2.4, 3.662, KEM)
  VONG(P, 0.36, 0.04, -4.3, 2.15, 4.05, DO, 8, true); COT(P, 0.24, 0.5, -4.3, 1.65, 4.05, KEM, 6, 0.36)
  // xe đẩy bóng bên phải
  BOX(P, 1.7, 0.5, 0.9, 4.4, 0.62, 4.4, X[1]); for (const s of [-1, 1]) HAT(P, 0.14, 4.4 + s * 0.6, 0.38, 4.86, DEN)
  BALL(P, 0.38, 3.9, 1.2, 4.4, '#f08a4b'); BALL(P, 0.36, 4.45, 1.18, 4.5, XANH); BALL(P, 0.36, 4.95, 1.18, 4.35, KEM)
  // cửa sau
  BOX(P, 2.0, 2.6, 0.1, 0, 1.54, -5.52, G1)
}
// sân khấu lễ khai giảng: sàn gỗ có váy màu và thảm đỏ, phông sau có băng rôn trống + hình quyển sách + sao, ngôi sao lớn trên đỉnh phông,
// hai dây cờ đuôi nheo, bục phát biểu có micro, hai lẵng hoa, hai chùm bóng bay, hai loa, hai hàng ghế nhựa phía trước.
function sanKhauKhaiGiang(P, o) {
  const mau = mauCD(o)
  BOX(P, 11, 0.8, 5.0, 0, 0.4, -1.2, G2); BOX(P, 11.1, 0.66, 0.08, 0, 0.36, 1.33, mau) // sàn x ±5,5 · z −3,7 → 1,3 + váy sân khấu
  for (let i = 0; i < 8; i++) HINH(P, [[-0.68, 0], [0.68, 0], [0, -0.36]], -4.8 + i * 1.371, 0.7, 1.376, KEM) // diềm váy
  TAM(P, 2.2, 5.0, 0, 0.806, -1.2, DO)
  BOX(P, 2.6, 0.27, 1.0, 0, 0.135, 1.8, G1); BOX(P, 2.6, 0.27, 0.5, 0, 0.405, 1.55, G1); TAM(P, 2.2, 0.5, 0, 0.276, 2.05, DO); TAM(P, 2.2, 0.5, 0, 0.546, 1.55, DO) // bậc + thảm
  // phông sau: băng rôn trống, quyển sách mở, hai ngôi sao, rèm hai bên, ngôi sao lớn trên đỉnh
  BOX(P, 10.2, 4.4, 0.3, 0, 3.0, -3.5, mau); BOX(P, 5.0, 0.7, 0.3, 0, 5.55, -3.5, mau)
  BOX(P, 7.6, 1.2, 0.08, 0, 4.2, -3.32, KEM); SACH(P, 0.9, 0, 2.5, -3.344, VANG); for (const s of [-1, 1]) HINH(P, SAO(0.45), s * 2.5, 2.5, -3.344, VANG)
  for (const s of [-1, 1]) { BOX(P, 1.0, 4.4, 0.5, s * 5.0, 3.0, -3.3, DO); BOX(P, 1.1, 0.2, 0.56, s * 5.0, 2.2, -3.3, VANG) }
  THANH(P, [0, 5.9, -3.5], [0, 6.4, -3.5], 0.12, KL); DUN(P, SAO(0.85), 0.16, 0, 6.95, -3.5, VANG)
  // hai cột cờ + dây cờ đuôi nheo
  for (const s of [-1, 1]) {
    COT(P, 0.07, 4.6, s * 5.3, 0.8, 1.0, KL, 5); HAT(P, 0.14, s * 5.3, 5.45, 1.0, VANG)
    THANH(P, [s * 5.3, 5.3, 1.0], [s * 0.6, 5.9, -3.4], 0.04, DEN, 3)
    for (let k = 1; k <= 5; k++) { const t = k / 6; HINH(P, [[-0.24, 0], [0.24, 0], [0, -0.55]], s * (5.3 - 4.7 * t), 5.3 + 0.6 * t, 1.0 - 4.4 * t, T[(k * 2 + (s > 0 ? 1 : 0)) % T.length], 0, true) }
  }
  // bục phát biểu có micro
  BOX(P, 0.9, 1.1, 0.6, 3.2, 1.35, -0.2, G1); HOPX(P, 1.0, 0.08, 0.7, 3.2, 1.94, -0.2, G3, 0.2); TAMD(P, 0.7, 0.8, 3.2, 1.35, 0.106, KEM); HINH(P, SAO(0.22), 3.2, 1.38, 0.112, mau)
  THANH(P, [3.2, 1.95, -0.35], [3.2, 2.35, -0.1], 0.05, DEN, 3); HAT(P, 0.09, 3.2, 2.38, -0.08, DEN)
  // hai lẵng hoa, hai loa, hai chùm bóng bay
  for (const s of [-1, 1]) {
    COT(P, 0.1, 0.9, s * 4.5, 0.8, 0.6, G4, 5, 0.42); BALL(P, 0.42, s * 4.5, 1.85, 0.6, T[s > 0 ? 0 : 8], 1, 0.8, 1); for (const [dx, dz, m] of [[-0.3, 0.2, VANG], [0.3, 0.15, KEM], [0, -0.3, T[1]]]) HAT(P, 0.2, s * 4.5 + dx, 2.1, 0.6 + dz, m)
    BOX(P, 0.9, 1.6, 0.8, s * 3.6, 1.6, -2.7, DEN); HINH(P, TRON(0.3, 8), s * 3.6, 1.95, -2.294, X[2]); HINH(P, TRON(0.2, 8), s * 3.6, 1.25, -2.294, X[2])
    ;[[0, 0, T[0]], [0.45, 0.35, T[2]], [-0.3, 0.6, T[1]]].forEach(([dx, dy, m]) => BALL(P, 0.4, s * 5.2 + dx * s, 5.75 + dy, -3.3, m, 1, 1.15, 1))
  }
  // hai hàng ghế nhựa
  for (const z of [3.2, 4.1]) for (const x of [-4.3, -2.9, -1.5, 1.5, 2.9, 4.3]) CYL(P, 0.24, 0.32, 0.5, x, 0.25, z, (Math.round(x * 10) + Math.round(z * 10)) % 2 ? DO : XANH, 5)
}
const GHE_NHUA = [3.2, 4.1].flatMap((z) => [-4.3, -2.9, -1.5, 1.5, 2.9, 4.3].map((x) => [x, 0.5, z]))

export const DANH_MUC = [
  // ───────────── TRONG LỚP ─────────────
  {
    ma: 'tr-ban-doi', ten: 'Bàn học sinh đôi', nhom: 'trong-lop', dat: 'san', rong: 3.2, sau: 2.6, ngoi: [[-0.65, 0.71, -0.7], [0.65, 0.71, -0.7]],
    ve: (P, o) => {
      const mau = mauCD(o)
      // bàn: mặt bàn, ngăn bàn, tấm chắn trước (phía bảng), hai chân tấm
      BOX(P, 2.7, 0.12, 1.05, 0, 1.0, 0.55, G3); BOX(P, 2.5, 0.06, 0.85, 0, 0.78, 0.5, G1)
      BOX(P, 2.5, 0.42, 0.07, 0, 0.72, 1.0, mau)
      for (const s of [-1, 1]) BOX(P, 0.1, 0.94, 0.95, s * 1.25, 0.47, 0.55, mau)
      // ghế băng liền: mặt ngồi, tựa lưng, hai chân tấm, hai trụ đỡ tựa
      BOX(P, 2.6, 0.1, 0.6, 0, 0.66, -0.7, G3); BOX(P, 2.6, 0.36, 0.08, 0, 1.3, -1.02, G3)
      for (const s of [-1, 1]) { BOX(P, 0.1, 0.61, 0.56, s * 1.2, 0.305, -0.7, mau); COT(P, 0.06, 0.8, s * 1.2, 0.68, -1.02, mau, 4) }
      // trên bàn: vở mở, hộp bút
      BOX(P, 0.62, 0.04, 0.44, -0.62, 1.08, 0.5, KEM); BOX(P, 0.5, 0.1, 0.2, 0.68, 1.11, 0.62, o.pick(T))
    },
  },
  {
    ma: 'tr-ban-giao-vien', ten: 'Bàn giáo viên', nhom: 'trong-lop', dat: 'san', rong: 3.4, sau: 3.2, ngoi: [[0, 0.79, -1.05]],
    ve: (P, o) => {
      const mau = mauCD(o)
      // bàn: mặt bàn, tấm chắn trước có dải kem, hai chân tấm
      BOX(P, 3.0, 0.14, 1.4, 0, 1.07, 0.2, G2)
      BOX(P, 2.8, 0.8, 0.08, 0, 0.6, 0.84, mau); TAMD(P, 2.8, 0.16, 0, 0.78, 0.886, KEM)
      for (const s of [-1, 1]) BOX(P, 0.12, 1.0, 1.3, s * 1.4, 0.5, 0.2, G1)
      // máy tính xách tay (màn hình quay về phía cô), chồng vở, quả táo, ống bút
      BOX(P, 0.9, 0.05, 0.6, -0.15, 1.165, 0.05, X[0]); HOPX(P, 0.9, 0.6, 0.05, -0.15, 1.47, 0.42, X[0], 0.25)
      BOX(P, 0.6, 0.18, 0.45, -1.0, 1.23, 0.3, KEM)
      HAT(P, 0.15, 0.6, 1.28, 0.55, DO)
      COT(P, 0.11, 0.26, 1.1, 1.14, 0.45, mau, 5); DIA(P, 0.11, 1.1, 1.4, 0.45, TOI, 5)
      // ghế: mặt ngồi, tựa, chân trụ
      BOX(P, 0.95, 0.14, 0.9, 0, 0.72, -1.05, mau); BOX(P, 0.95, 1.0, 0.12, 0, 1.29, -1.48, mau); BOX(P, 0.5, 0.65, 0.5, 0, 0.325, -1.05, X[0])
    },
  },
  {
    ma: 'tr-bang-lon', ten: 'Bảng lớn có khay phấn', nhom: 'trong-lop', dat: 'tuong', rong: 7, sau: 0.5,
    ve: (P) => {
      const z = 0.115
      BOX(P, 6.6, 2.4, 0.1, 0, 2.95, 0.05, G1); TAMD(P, 6.3, 2.1, 0, 2.95, 0.105, BANG)
      // khay phấn: ba viên phấn, bông lau, thước gỗ
      BOX(P, 5.8, 0.08, 0.28, 0, 1.71, 0.2, G1)
      ;[[PHAN, -1.7], [VANG, -1.25], [HONG, -0.85]].forEach(([m, x]) => THANH(P, [x, 1.79, 0.2], [x + 0.3, 1.79, 0.24], 0.08, m, 4))
      BOX(P, 0.46, 0.14, 0.2, 1.7, 1.82, 0.2, X[1]); BOX(P, 1.4, 0.05, 0.14, 0.45, 1.775, 0.22, G4)
      // nét phấn (không chữ): tam giác vuông có dấu góc vuông, mấy dòng kẻ, hình tròn chia phần, ngôi sao khen
      HINH(P, [[-0.8, -0.5], [0.8, -0.5], [-0.8, 0.6]], -2.1, 2.8, z, PHAN); HINH(P, [[-0.7, -0.4], [0.5, -0.4], [-0.7, 0.42]], -2.1, 2.8, z + 0.006, BANG)
      TAMD(P, 0.24, 0.24, -2.68, 2.52, z + 0.012, PHAN); TAMD(P, 0.16, 0.16, -2.7, 2.5, z + 0.018, BANG)
      ;[[1.9, PHAN], [1.5, PHAN], [1.7, VANG], [1.1, PHAN]].forEach(([w, m], i) => TAMD(P, w, 0.08, -0.75 + w / 2, 3.55 - i * 0.32, z, m))
      HINH(P, TRON(0.5, 8), 2.15, 2.7, z, PHAN); HINH(P, TRON(0.42, 8), 2.15, 2.7, z + 0.006, BANG); HINH(P, [[0, 0], [0.42, 0], [0.297, 0.297], [0, 0.42]], 2.15, 2.7, z + 0.012, VANG)
      HINH(P, SAO(0.26), 2.6, 3.6, z, VANG)
    },
  },
  {
    ma: 'tr-tivi-chan-day', ten: 'Tivi lớn trên chân đẩy', nhom: 'trong-lop', dat: 'san', rong: 3.8, sau: 1.6,
    ve: (P, o) => {
      const mau = mauCD(o), z = 0.145
      // chân đẩy: hai thanh chân có bốn bánh, thanh ngang, cột, kệ để đầu phát
      for (const s of [-1, 1]) { BOX(P, 0.16, 0.1, 1.3, s * 1.0, 0.25, 0, X[0]); for (const zz of [-0.55, 0.55]) HAT(P, 0.12, s * 1.0, 0.11, zz, DEN) }
      BOX(P, 2.0, 0.1, 0.16, 0, 0.25, 0, X[0]); BOX(P, 0.24, 2.2, 0.16, 0, 1.4, -0.06, X[0])
      BOX(P, 1.5, 0.08, 0.7, 0, 1.0, 0.1, X[0]); BOX(P, 0.7, 0.14, 0.45, -0.2, 1.11, 0.12, KL)
      // tivi + bài giảng trên màn hình: hình tròn chia phần, ba cột, thanh tiến độ
      BOX(P, 3.4, 2.0, 0.14, 0, 2.8, 0.06, DEN); TAMD(P, 3.2, 1.8, 0, 2.8, 0.135, SANG)
      HINH(P, TRON(0.5, 8), -0.85, 2.95, z, mau); HINH(P, [[0, 0], [0.5, 0], [0.354, 0.354], [0, 0.5]], -0.85, 2.95, z + 0.006, VANG)
      ;[[0.5, T[0]], [0.9, T[3]], [0.7, T[4]]].forEach(([h, m], i) => TAMD(P, 0.3, h, 0.45 + i * 0.42, 2.5 + h / 2, z, m))
      TAMD(P, 2.6, 0.1, 0, 2.15, z, KEM); TAMD(P, 1.5, 0.1, -0.55, 2.15, z + 0.006, mau)
    },
  },
  {
    ma: 'tr-tu-sach-lop', ten: 'Tủ sách lớp', nhom: 'trong-lop', dat: 'san', rong: 3.6, sau: 1.0,
    ve: (P, o) => {
      const mau = mauCD(o)
      // khung: lưng, hai hông, nóc, đợt giữa
      BOX(P, 3.0, 2.8, 0.08, 0, 1.4, -0.36, G1)
      for (const s of [-1, 1]) BOX(P, 0.12, 2.8, 0.8, s * 1.5, 1.4, 0, G2)
      BOX(P, 3.2, 0.12, 0.9, 0, 2.86, 0, G2); BOX(P, 2.9, 0.08, 0.74, 0, 1.98, 0, G2)
      // tủ dưới hai cánh có ngôi sao
      BOX(P, 2.9, 1.14, 0.78, 0, 0.57, 0.02, mau); TAMD(P, 0.05, 1.0, 0, 0.57, 0.416, toi(mau, 0.35))
      for (const s of [-1, 1]) TAMD(P, 0.1, 0.26, s * 0.18, 0.68, 0.416, KEM)
      HINH(P, SAO(0.22), -0.95, 0.6, 0.416, VANG)
      // sách: tầng dưới ba chồng, tầng trên một chồng + một quyển ngả
      ;[[-0.95, 0.8, 0.66, T[0]], [-0.2, 0.6, 0.5, T[2]], [0.78, 1.0, 0.7, T[1]]].forEach(([x, w, h, m]) => BOX(P, w, h, 0.5, x, 1.14 + h / 2, 0.05, m))
      BOX(P, 1.1, 0.62, 0.5, -0.8, 2.33, 0.05, T[3]); HOPX(P, 0.18, 0.62, 0.5, 0.05, 2.31, 0.05, T[4], 0, -0.32)
    },
  },
  {
    ma: 'tr-gia-de-cap', ten: 'Giá để cặp', nhom: 'trong-lop', dat: 'san', rong: 3.4, sau: 1.1,
    ve: (P, o) => {
      // khung sáu ô: lưng, hai hông, ba tấm ngang, hai vách đứng
      BOX(P, 3.0, 1.6, 0.08, 0, 0.85, -0.42, G1)
      for (const s of [-1, 1]) BOX(P, 0.1, 1.66, 0.9, s * 1.5, 0.83, 0, G2)
      for (const y of [0.06, 0.82, 1.62]) BOX(P, 3.1, 0.1, 0.92, 0, y, 0, G2)
      for (const x of [-0.5, 0.5]) BOX(P, 0.08, 1.5, 0.86, x, 0.85, 0, G2)
      // ba chiếc cặp (thân + túi trước), một hộp cơm
      const cap = (x, y0, m) => { BOX(P, 0.7, 0.56, 0.5, x, y0 + 0.28, 0.14, m); TAMD(P, 0.44, 0.26, x, y0 + 0.2, 0.396, nhat(m, 0.5)) }
      cap(-1.0, 0.11, T[0]); cap(1.0, 0.11, T[2]); cap(0, 0.87, o.pick(CHU_DAO))
      BOX(P, 0.56, 0.3, 0.42, 1.0, 1.02, 0.14, T[1])
    },
  },
  {
    ma: 'tr-bang-thi-dua', ten: 'Bảng thi đua', nhom: 'trong-lop', dat: 'tuong', rong: 3.4, sau: 0.3,
    ve: (P, o) => {
      const mau = mauCD(o)
      BOX(P, 3.1, 2.6, 0.08, 0, 2.95, 0.04, mau); TAMD(P, 2.8, 1.78, 0, 2.69, 0.085, KEM)
      HINH(P, SAO(0.3), 0, 3.9, 0.09, VANG)
      // bốn hàng: ô màu của tổ + dãy sao
      ;[4, 2, 5, 3].forEach((n, r) => {
        const y = 3.36 - r * 0.44
        TAMD(P, 0.3, 0.3, -1.15, y, 0.09, T[(r * 2) % T.length])
        for (let i = 0; i < n; i++) HINH(P, SAO(0.15), -0.7 + i * 0.4, y, 0.09, VANG)
        if (r) TAMD(P, 2.6, 0.03, 0, y + 0.22, 0.088, G4)
      })
    },
  },
  {
    ma: 'tr-goc-doc-sach', ten: 'Góc đọc sách', nhom: 'trong-lop', dat: 'san', rong: 4.2, sau: 4.8, ngoi: [[-0.9, 0.27, -0.5], [0.3, 0.27, 1.2]],
    ve: (P, o) => {
      const mau = mauCD(o)
      DIA(P, 1.9, 0, 0.03, 0.5, mau, 10); DIA(P, 1.45, 0, 0.045, 0.5, nhat(mau, 0.65), 10) // thảm tròn hai vòng
      // lều đọc sách chữ A: hai tấm vải, tấm lưng, gối trong lều
      for (const s of [-1, 1]) HOPX(P, 1.95, 0.06, 1.7, -0.9 + s * 0.52, 0.84, -0.7, s < 0 ? mau : KEM, 0, -s * 1.0)
      HINH(P, [[-1.03, 0], [1.03, 0], [0, 1.6]], -0.9, 0.02, -1.5, nhat(mau, 0.4), 0, true)
      HOPX(P, 0.8, 0.22, 0.8, -0.9, 0.16, -0.5, T[0], 0, 0, 0.3)
      // kệ bày sách quay bìa ra: lưng, gờ, hai quyển
      BOX(P, 1.8, 1.3, 0.12, 1.15, 0.65, -1.5, G1); BOX(P, 1.8, 0.08, 0.3, 1.15, 0.4, -1.32, G2)
      ;[[0.75, T[2]], [1.55, T[1]]].forEach(([x, m]) => HOPX(P, 0.5, 0.56, 0.06, x, 0.72, -1.36, m, -0.2))
      // gối ngồi, ghế lười, quyển sách mở trên thảm
      HOPX(P, 0.76, 0.22, 0.76, 0.3, 0.16, 1.2, T[2], 0, 0, -0.5)
      BALL(P, 0.6, 1.25, 0.42, 0.2, T[3], 1.1, 0.7, 1)
      TAM(P, 0.76, 0.5, -0.75, 0.06, 1.5, mau, 0.2); TAM(P, 0.33, 0.44, -0.92, 0.07, 1.47, KEM, 0.2); TAM(P, 0.33, 0.44, -0.58, 0.07, 1.53, KEM, 0.2)
    },
  },
  {
    ma: 'tr-thung-do-dung', ten: 'Thùng đồ dùng học tập', nhom: 'trong-lop', dat: 'san', rong: 2.2, sau: 1.6,
    ve: (P, o) => {
      const mau = mauCD(o), dam = toi(mau, 0.4)
      // thùng: thân, lòng thùng, khe tay cầm, nhãn trống
      BOX(P, 1.6, 0.8, 1.1, 0, 0.4, 0, mau); TAM(P, 1.44, 0.94, 0, 0.806, 0, dam)
      TAMD(P, 0.6, 0.14, 0, 0.62, 0.556, dam); TAMD(P, 0.9, 0.28, 0, 0.3, 0.556, KEM)
      // ba cây bút chì to, thước kẻ, ê ke
      BUT_CHI(P, [-0.45, 0.5, 0.1], [-0.7, 1.75, 0.2], 0.11, VANG); BUT_CHI(P, [-0.05, 0.5, -0.15], [-0.05, 2.0, -0.25], 0.11, DO); BUT_CHI(P, [0.3, 0.5, 0.15], [0.5, 1.6, 0.3], 0.11, XANH)
      HOPX(P, 0.16, 1.5, 0.04, 0.55, 1.15, -0.25, G4, 0.1, -0.25)
      DUN(P, [[0, 0], [0.7, 0], [0, 0.9]], 0.05, -0.62, 0.72, -0.3, T[3])
    },
  },
  {
    ma: 'tr-may-loc-nuoc', ten: 'Máy lọc nước', nhom: 'trong-lop', dat: 'san', rong: 2.6, sau: 1.6,
    ve: (P, o) => {
      const mau = mauCD(o)
      BOX(P, 1.3, 2.1, 0.95, 0, 1.05, 0, KEM); BOX(P, 1.38, 0.16, 1.02, 0, 2.18, 0, mau)
      // cửa kính xem ba lõi lọc
      TAMD(P, 1.02, 0.8, 0, 0.55, 0.48, KINH); [XANH, KEM, '#7ccf8a'].forEach((m, i) => TAMD(P, 0.2, 0.62, -0.32 + i * 0.32, 0.55, 0.486, m))
      // hốc vòi: vòi nóng, vòi lạnh, khay hứng
      TAMD(P, 1.02, 0.6, 0, 1.45, 0.48, TOI)
      BOX(P, 0.14, 0.2, 0.18, -0.24, 1.56, 0.52, DO); BOX(P, 0.14, 0.2, 0.18, 0.24, 1.56, 0.52, XANH)
      BOX(P, 1.1, 0.07, 0.32, 0, 1.1, 0.6, KL)
      // giọt nước + hai đèn báo
      HINH(P, GIOT(0.11), -0.36, 1.9, 0.48, XANH); TAMD(P, 0.1, 0.1, 0.22, 1.92, 0.48, '#7ccf8a'); TAMD(P, 0.1, 0.1, 0.4, 1.92, 0.48, VANG)
      // chồng cốc giấy trên nóc, ghế kê chân cho em nhỏ
      CYL(P, 0.15, 0.11, 0.5, 0.3, 2.51, 0.05, KEM, 6)
      BOX(P, 0.56, 0.3, 0.6, 0.98, 0.15, 0.1, G3)
    },
  },

  // ───────────── NGOÀI SÂN ─────────────
  {
    ma: 'tr-cong-trung-tam', ten: 'Cổng trung tâm', nhom: 'san', rong: 8, sau: 2.4,
    chan: [[-3.9, -2.7, -0.6, 0.6], [2.7, 3.9, -0.6, 0.6]], diem: [{ x: 0, z: 1.8, nhan: 'Vào trung tâm' }],
    ve: (P, o) => {
      const mau = mauCD(o)
      // hai trụ cổng là hai cây bút chì to: thân, đầu gỗ, ruột chì
      ;[[-3.3, VANG], [3.3, mau]].forEach(([x, m]) => { COT(P, 0.56, 3.7, x, 0, 0, m, 6); COT(P, 0.56, 0.9, x, 3.7, 0, G4, 6, 0.16); NON(P, 0.16, 0.32, x, 4.6, 0, DEN, 6) })
      // xà ngang + biển trống hai mặt, hình quyển sách bên trái biển
      BOX(P, 6.2, 0.36, 0.36, 0, 3.0, 0, KL)
      BOX(P, 4.6, 1.2, 0.22, 0, 3.78, 0, mau); TAMD(P, 3.0, 0.92, 0.65, 3.78, 0.116, KEM); TAMD(P, 4.3, 0.92, 0, 3.78, -0.116, KEM, Math.PI)
      SACH(P, 0.4, -1.55, 3.78, 0.116, VANG)
      // quyển sách mở to trên đỉnh cổng
      SACH3D(P, 1.15, 1.15, 0, 4.96, -0.1, toi(mau, 0.25), 0.34, false)
    },
  },
  {
    ma: 'tr-bien-ten', ten: 'Biển tên trung tâm', nhom: 'san', rong: 4.4, sau: 1.8,
    chan: [[-1.95, 1.95, -0.55, 0.55]], diem: [{ x: 0, z: 1.6, nhan: 'Xem biển trung tâm' }],
    ve: (P, o) => {
      const mau = mauCD(o)
      // bệ đá, thân biển, mặt biển trống (trước và sau), hình quyển sách + ngôi sao
      BOX(P, 3.9, 0.4, 1.1, 0, 0.2, 0, D[2]); BOX(P, 3.5, 1.5, 0.3, 0, 1.15, -0.1, mau)
      TAMD(P, 2.2, 1.14, 0.5, 1.15, 0.056, KEM); TAMD(P, 3.2, 1.14, 0, 1.15, -0.256, KEM, Math.PI)
      SACH(P, 0.44, -1.1, 1.04, 0.056, VANG); HINH(P, SAO(0.17), -1.1, 1.62, 0.056, VANG)
      // cây bút chì to nằm trên nóc biển: thân, đầu gỗ, ruột chì, cục tẩy
      TRUN(P, 0.15, 2.3, -0.25, 2.05, -0.1, VANG, 6, 'x', true); GAI(P, [0.9, 2.05, -0.1], [1.32, 2.05, -0.1], 0.15, G4, 6); GAI(P, [1.18, 2.05, -0.1], [1.38, 2.05, -0.1], 0.06, DEN, 4)
      BOX(P, 0.28, 0.3, 0.3, -1.5, 2.05, -0.1, HONG)
      // bồn hoa trước biển
      BOX(P, 3.2, 0.24, 0.34, 0, 0.52, 0.36, LA[1]); for (const [x, m] of [[-1.1, T[0]], [0, T[1]], [1.1, T[8]]]) HAT(P, 0.16, x, 0.74, 0.36, m)
    },
  },
  {
    ma: 'tr-nha-xe-dap', ten: 'Nhà để xe đạp', nhom: 'san', rong: 7, sau: 3.6,
    chan: [[-3.2, -2.8, -1.6, -1.2], [2.8, 3.2, -1.6, -1.2], [-3.2, -2.8, 0.4, 0.8], [2.8, 3.2, 0.4, 0.8], [-2.9, 2.9, -0.7, -0.5]],
    diem: [{ x: 0, z: 2.0, nhan: 'Cất xe đạp' }], choXe: [{ x: 0, z: 0.1, ry: 2.54 }],
    ve: (P, o) => {
      const mau = mauCD(o), a = 0.2
      // bốn cột, mái nông dốc về trước (máy quay chếch 50° vẫn thấy xe), thanh dựa xe
      for (const x of [-3, 3]) { COT(P, 0.1, 2.8, x, 0, -1.4, X[1], 4); COT(P, 0.1, 2.4, x, 0, 0.6, X[1], 4) }
      HOPX(P, 6.8, 0.12, 2.6, 0, 2.63, -0.45, mau, a)
      THANH(P, [-2.9, 0.75, -0.6], [2.9, 0.75, -0.6], 0.1, KL, 3)
      // hai chiếc xe đạp dựng chéo, đầu xe quay vào thanh dựa (để trống một chỗ ở giữa)
      XE_DAP(P, -1.5, 0.1, 2.54, DO); XE_DAP(P, 1.6, 0.1, 2.54, XANH)
    },
  },
  {
    ma: 'tr-bang-tin-phu-huynh', ten: 'Bảng tin phụ huynh', nhom: 'san', rong: 4, sau: 1.6,
    chan: [[-1.75, 1.75, -0.15, 0.4]], diem: [{ x: 0, z: 1.4, nhan: 'Xem bảng tin' }],
    ve: (P, o) => {
      const mau = mauCD(o)
      // hai chân, thân bảng, mặt bần, mái che nghiêng
      for (const s of [-1, 1]) BOX(P, 0.16, 2.7, 0.16, s * 1.6, 1.35, 0, G1)
      BOX(P, 3.2, 1.7, 0.14, 0, 1.8, 0, G2); TAMD(P, 2.9, 1.4, 0, 1.8, 0.075, BAN)
      HOPX(P, 3.8, 0.1, 0.9, 0, 2.82, 0.12, mau, 0.3)
      // thời khoá biểu: lưới 3 × 2 ô màu
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) TAMD(P, 0.3, 0.26, -1.15 + i * 0.36, 2.2 - j * 0.32, 0.085, T[(i * 2 + j * 3) % T.length])
      // tờ thông báo trống có dải màu, ảnh lớp, ngôi sao, tờ giấy ngang
      TAMD(P, 0.8, 1.0, 0.25, 1.85, 0.085, KEM); TAMD(P, 0.62, 0.12, 0.25, 2.2, 0.09, mau)
      TAMD(P, 0.6, 0.48, 1.05, 2.12, 0.085, SANG); HINH(P, SAO(0.2), 1.05, 1.52, 0.085, VANG)
      TAMD(P, 0.96, 0.4, -0.8, 1.42, 0.085, KEM)
      // hòm thư góp ý có khe và hình trái tim
      BOX(P, 0.7, 0.5, 0.34, 1.3, 0.75, 0.2, DO); TAMD(P, 0.44, 0.06, 1.3, 0.9, 0.376, DEN); HINH(P, TIM(0.2), 1.3, 0.72, 0.376, KEM)
    },
  },
  {
    ma: 'tr-ghe-cho-don', ten: 'Ghế chờ đón con', nhom: 'san', rong: 5, sau: 2.6, ngoi: [[-1.3, 0.78, 0.15], [0, 0.78, 0.15], [1.3, 0.78, 0.15]],
    chan: [[-2.2, 2.2, -0.7, 0.5]], diem: [{ x: 0, z: 1.5, nhan: 'Ngồi chờ' }],
    ve: (P, o) => {
      const mau = mauCD(o), a = 0.14
      // ghế băng: mặt ngồi, tựa, hai chân tấm, hai trụ tựa
      BOX(P, 4.0, 0.12, 0.75, 0, 0.72, 0.1, G3); BOX(P, 4.0, 0.5, 0.1, 0, 1.32, -0.3, G3)
      for (const s of [-1, 1]) { BOX(P, 0.14, 0.66, 0.7, s * 1.7, 0.33, 0.1, X[1]); COT(P, 0.06, 0.6, s * 1.7, 0.74, -0.3, X[1], 4) }
      // mái che nông dốc về trước trên hai cột (máy quay chếch 50° vẫn thấy ghế) + diềm kem + hai thanh chống
      for (const s of [-1, 1]) { COT(P, 0.09, 3.0, s * 2.1, 0, -0.55, X[1], 4); THANH(P, [s * 2.1, 2.2, -0.55], [s * 2.1, 2.8, 0.55], 0.1, X[1], 3) }
      HOPX(P, 4.8, 0.14, 1.7, 0, 2.98, -0.05, mau, a); HOPX(P, 4.8, 0.26, 0.08, 0, 2.98 - 0.85 * Math.sin(a) - 0.06, -0.05 + 0.85 * Math.cos(a), KEM, a)
      // đồng hồ tròn trên mái (hai mặt) để canh giờ tan học
      BOX(P, 0.14, 0.5, 0.14, 0, 3.4, -0.5, X[1]); HINH(P, TRON(0.52, 8), 0, 4.1, -0.5, KEM, 0, true)
      TAMD(P, 0.08, 0.36, 0, 4.26, -0.49, DEN); TAMD(P, 0.28, 0.08, 0.12, 4.1, -0.49, DEN)
    },
  },
  {
    ma: 'tr-quay-le-tan', ten: 'Quầy lễ tân', nhom: 'san', rong: 4.8, sau: 3.2,
    chan: [[-2.1, 2.1, -0.05, 0.95], [-2.1, -1.15, -1.5, -0.05]], diem: [{ x: 0.4, z: 1.9, nhan: 'Hỏi lễ tân' }],
    ve: (P, o) => {
      const mau = mauCD(o)
      // thân quầy + mặt quầy, cánh quầy bên trái, dải màu chân quầy, biển trống + hình quyển sách
      BOX(P, 4.0, 1.2, 0.8, 0, 0.6, 0.45, KEM); BOX(P, 4.2, 0.12, 1.0, 0, 1.26, 0.45, G2)
      BOX(P, 0.8, 1.2, 1.5, -1.6, 0.6, -0.7, KEM); BOX(P, 0.9, 0.12, 1.5, -1.6, 1.26, -0.75, G2)
      TAMD(P, 4.0, 0.3, 0, 0.15, 0.856, mau)
      TAMD(P, 1.7, 0.62, 0.85, 0.78, 0.856, mau); TAMD(P, 1.5, 0.46, 0.85, 0.78, 0.862, KEM)
      SACH(P, 0.36, -1.1, 0.78, 0.856, mau)
      // trên quầy: màn hình (lưng quay ra), chuông gọi, lọ hoa, giá tờ rơi
      BOX(P, 0.9, 0.6, 0.08, 1.2, 1.78, 0.2, X[0]); BOX(P, 0.3, 0.2, 0.2, 1.2, 1.42, 0.2, X[0])
      VOM(P, 0.16, 0.2, 1.32, 0.65, VANG, 5)
      COT(P, 0.1, 0.34, -1.0, 1.32, 0.5, mau, 5, 0.14); HAT(P, 0.15, -1.08, 1.8, 0.5, T[0]); HAT(P, 0.15, -0.9, 1.88, 0.52, T[1])
      HOPX(P, 0.5, 0.5, 0.06, -0.3, 1.55, 0.6, KEM, -0.3)
    },
  },
  {
    ma: 'tr-bang-ngoai-troi', ten: 'Bảng đứng ngoài trời', nhom: 'san', rong: 6, sau: 1.8,
    chan: [[-2.75, 2.75, -0.3, 0.3]], diem: [{ x: 0, z: 1.6, nhan: 'Xem bảng' }],
    ve: (P, o) => {
      const mau = mauCD(o), z = 0.085
      // hai chân gỗ có đế ngang
      for (const s of [-1, 1]) { BOX(P, 0.18, 3.3, 0.18, s * 2.6, 1.65, 0, G1); BOX(P, 0.3, 0.14, 1.1, s * 2.6, 0.07, 0, G1) }
      // thân bảng, mặt bảng xanh, khay phấn có hai viên phấn và bông lau
      BOX(P, 5.2, 2.3, 0.14, 0, 2.05, 0, G2); TAMD(P, 4.9, 2.0, 0, 2.05, 0.075, BANG)
      BOX(P, 4.6, 0.08, 0.3, 0, 0.86, 0.16, G1)
      THANH(P, [-1.5, 0.94, 0.16], [-1.2, 0.94, 0.2], 0.08, PHAN, 4); THANH(P, [-0.95, 0.94, 0.18], [-0.65, 0.94, 0.14], 0.08, VANG, 4); BOX(P, 0.46, 0.14, 0.2, 1.4, 0.97, 0.16, X[1])
      // mái che nghiêng màu chủ đạo
      HOPX(P, 5.8, 0.1, 1.0, 0, 3.42, 0.1, mau, 0.3)
      // nét phấn (không chữ): tam giác vuông, mấy dòng kẻ, hình tròn chia phần, ngôi sao khen
      HINH(P, [[-0.7, -0.45], [0.7, -0.45], [-0.7, 0.5]], -1.6, 2.0, z, PHAN); HINH(P, [[-0.6, -0.36], [0.42, -0.36], [-0.6, 0.34]], -1.6, 2.0, z + 0.006, BANG)
      ;[[1.5, PHAN], [1.1, PHAN], [1.3, VANG]].forEach(([w, m], i) => TAMD(P, w, 0.08, -0.55 + w / 2, 2.6 - i * 0.3, z, m))
      HINH(P, TRON(0.42, 8), 1.65, 1.85, z, PHAN); HINH(P, TRON(0.35, 8), 1.65, 1.85, z + 0.006, BANG); HINH(P, [[0, 0], [0.35, 0], [0.247, 0.247], [0, 0.35]], 1.65, 1.85, z + 0.012, VANG)
      HINH(P, SAO(0.22), 1.75, 2.72, z, VANG)
    },
  },

  // ───────────── CÔNG TRÌNH ─────────────
  {
    ma: 'tr-toa-nha-trung-tam', ten: 'Toà nhà trung tâm BK', nhom: 'cong-trinh', nganSach: 1500, rong: 16, sau: 12,
    chan: [[-6.9, 6.3, -4.7, 2.1], [-3.3, -2.7, 3.9, 4.5], [5.1, 5.7, 3.9, 4.5], [-6.7, -3.9, 2.1, 3.0]], diem: [{ x: 1.2, z: 5.9, nhan: 'Vào trung tâm' }],
    ve: (P, o) => toaNha(P, o),
  },
  {
    ma: 'tr-day-phong-hoc', ten: 'Dãy phòng học một tầng', nhom: 'cong-trinh', nganSach: 1500, rong: 18, sau: 9,
    chan: [[-8.4, 8.4, -3.7, 1.1], [-8.3, -1.5, 2.8, 3.2], [1.5, 8.3, 2.8, 3.2], [-4.9, -2.9, 1.1, 1.7]],
    diem: [{ x: -7.2, z: 2.1, nhan: 'Vào phòng học hình tròn' }, { x: -1.7, z: 2.1, nhan: 'Vào phòng học hình tam giác' }, { x: 3.8, z: 2.1, nhan: 'Vào phòng học hình vuông' }],
    ngoi: [[-4.3, 0.9, 1.45], [-3.5, 0.9, 1.45]],
    ve: (P, o) => dayPhongHoc(P, o),
  },
  {
    ma: 'tr-cang-tin', ten: 'Căng tin', nhom: 'cong-trinh', nganSach: 1500, rong: 12, sau: 9,
    chan: [[-5.1, 1.7, -4.0, 0.4], [-4.3, 0.5, 0.4, 1.2], [2.4, 4.8, -3.5, -1.3], [2.4, 4.8, 0.2, 2.4], [0.4, 1.4, 1.5, 2.4]],
    diem: [{ x: -1.9, z: 2.1, nhan: 'Mua đồ ăn' }],
    ngoi: [[3.1, 0.85, -3.25], [4.1, 0.85, -3.25], [3.1, 0.85, -1.55], [4.1, 0.85, -1.55], [3.1, 0.85, 0.45], [4.1, 0.85, 0.45], [3.1, 0.85, 2.15], [4.1, 0.85, 2.15]],
    ve: (P, o) => cangTin(P, o),
  },
  {
    ma: 'tr-phong-thi-nghiem', ten: 'Phòng thí nghiệm KHTN', nhom: 'cong-trinh', nganSach: 1500, rong: 11, sau: 9,
    chan: [[-4.7, 5.1, -4.3, 1.9], [1.1, 4.1, 2.3, 3.5]], diem: [{ x: -2.9, z: 3.2, nhan: 'Vào phòng thí nghiệm' }, { x: 2.6, z: 4.1, nhan: 'Chăm luống cây thí nghiệm' }],
    ve: (P, o) => phongThiNghiem(P, o),
  },
  {
    ma: 'tr-phong-nhac', ten: 'Phòng nhạc', nhom: 'cong-trinh', nganSach: 1500, rong: 10, sau: 9,
    chan: [[-4.2, 4.2, -4.1, 1.7], [-3.5, -3.1, 2.5, 2.9], [3.1, 3.5, 2.5, 2.9]], diem: [{ x: 0, z: 3.9, nhan: 'Vào phòng nhạc' }],
    ve: (P, o) => phongNhac(P, o),
  },
  {
    ma: 'tr-thu-vien', ten: 'Thư viện', nhom: 'cong-trinh', nganSach: 1500, rong: 12, sau: 10.4,
    chan: [[-5.0, 5.0, -4.4, 2.3], [-5.0, -3.0, 2.3, 3.8], [3.2, 4.8, 2.4, 3.6]], diem: [{ x: 0, z: 4.7, nhan: 'Vào thư viện' }],
    ve: (P, o) => thuVien(P, o),
  },
  {
    ma: 'tr-nha-the-chat', ten: 'Nhà thể chất', nhom: 'cong-trinh', nganSach: 1500, rong: 16, sau: 12,
    chan: [[-6.7, 6.7, -5.7, 3.7], [3.4, 5.4, 3.8, 5.0]], diem: [{ x: 0, z: 5.6, nhan: 'Vào nhà thể chất' }, { x: -4.3, z: 5.4, nhan: 'Ném bóng rổ' }],
    ve: (P, o) => nhaTheChat(P, o),
  },
  {
    ma: 'tr-san-khau-khai-giang', ten: 'Sân khấu lễ khai giảng', nhom: 'cong-trinh', nganSach: 1500, rong: 14, sau: 9,
    chan: [[-5.6, 5.6, -3.8, 1.4], [-1.3, 1.3, 1.4, 2.3]], diem: [{ x: 0, z: 2.8, nhan: 'Lên sân khấu' }],
    choDung: [{ x: 3.2, y: 0.8, z: -0.95, nhan: 'Phát biểu' }, { x: -1.6, y: 0.8, z: -1.0, nhan: 'Biểu diễn' }], ngoi: GHE_NHUA,
    ve: (P, o) => sanKhauKhaiGiang(P, o),
  },
]

// ════════ MỤC GHÉP TRÌNH DIỄN ════════ (ghép từ các mục ở trên ⇒ khai sau khi DANH_MUC đã có)
const _mon = (ma) => DANH_MUC.find((m) => m.ma === ma)
const YS = 0.06 // mặt sàn / mặt sân của mục ghép nằm trên mặt đất một chút cho khỏi trùng mặt
const dat = (P, o, ma, x, z, ry = 0) => datMon(P, _mon(ma), x, z, o, ry, 1, YS)
DANH_MUC.push(
  {
    // phòng học 14 × 10, tường cao 5, bỏ tường trước: bốn dãy bàn (mỗi dãy hai bàn) nhìn lên bảng, bàn giáo viên, tivi, tủ sách, giá để cặp, bảng thi đua, máy lọc nước, thùng đồ dùng
    ma: 'tr-ghep-phong-hoc', ten: 'Phòng học bày đủ', nhom: 'ghep', rong: 16, sau: 11, khongNganSach: true,
    ve: (P, o) => {
      const mau = mauCD(o), o2 = { ...o, mau }, tg = '#fdf3d7', ct = nhat(mau, 0.55)
      // sàn gạch hai màu
      BOX(P, 14, YS, 10, 0, YS / 2, 0, SAN)
      for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) TAM(P, 2, 2, -6 + i * 2, YS + 0.006, -4 + j * 2, toi(SAN, 0.07))
      // tường sau + hai tường bên, chân tường màu
      BOX(P, 15, 5, 0.5, 0, 2.5, -5.25, tg); BOX(P, 14, 0.9, 0.06, 0, 0.45, -4.97, ct)
      for (const s of [-1, 1]) { BOX(P, 0.5, 5, 10, s * 7.25, 2.5, 0, toi(tg, 0.07)); BOX(P, 0.06, 0.9, 10, s * 6.97, 0.45, 0, toi(ct, 0.07)) }
      // tường trái: cửa ra vào phía bảng, hai cửa sổ
      BOX(P, 0.08, 3.1, 1.7, -6.96, 1.55, -2.6, G1); BOX(P, 0.1, 0.3, 0.12, -6.9, 1.5, -1.95, VANG)
      for (const z of [0.6, 3.4]) { BOX(P, 0.06, 1.9, 2.2, -6.97, 2.9, z, KINH); BOX(P, 0.16, 0.12, 2.4, -6.92, 1.9, z, KEM); BOX(P, 0.08, 1.9, 0.08, -6.94, 2.9, z, KEM) }
      // đồng hồ trên bảng
      HINH(P, TRON(0.36, 10), 0, 4.6, -4.99, DEN); HINH(P, TRON(0.3, 10), 0, 4.6, -4.984, KEM); TAMD(P, 0.05, 0.22, 0, 4.7, -4.978, DEN); TAMD(P, 0.18, 0.05, 0.07, 4.6, -4.978, DEN)
      // đồ treo tường, đồ đặt sát tường
      dat(P, o2, 'tr-bang-lon', 0, -4.99); dat(P, o2, 'tr-tu-sach-lop', -5.3, -4.5)
      dat(P, o2, 'tr-bang-thi-dua', 6.99, 1.4, -Math.PI / 2); dat(P, o2, 'tr-gia-de-cap', 6.5, 1.4, -Math.PI / 2)
      dat(P, o2, 'tr-may-loc-nuoc', 6.45, 3.7, -Math.PI / 2); dat(P, o2, 'tr-thung-do-dung', 6.3, -1.7, -Math.PI / 2)
      dat(P, o2, 'tr-tivi-chan-day', 5.0, -3.5, -0.4)
      dat(P, o2, 'tr-ban-giao-vien', -3.9, -2.9)
      // bốn dãy bàn, mỗi dãy hai bàn, xoay π để nhìn lên bảng
      for (const x of [-4.9, -1.8, 1.3, 4.4]) for (const z of [0.2, 3.1]) dat(P, o2, 'tr-ban-doi', x, z, Math.PI)
    },
  },
  {
    // sân trung tâm 30 × 28: hàng rào thấp + cổng ở phía trước, biển tên ngoài cổng, toà nhà ở cuối sân, nhà xe bên trái, ghế chờ bên phải, bảng tin phụ huynh, quầy lễ tân
    ma: 'tr-ghep-san-trung-tam', ten: 'Sân trung tâm', nhom: 'ghep', rong: 32, sau: 30, khongNganSach: true,
    ve: (P, o) => {
      const mau = mauCD(o), o2 = { ...o, mau }
      // sân lát, lối vào giữa, hai thảm cỏ
      BOX(P, 30, YS, 28, 0, YS / 2, 0, SAN); TAM(P, 6, 15.5, 0, YS + 0.006, 5.8, nhat(SAN, 0.5))
      for (const s of [-1, 1]) TAM(P, 6, 6, s * 7.2, YS + 0.006, 7.0, MAU.co[1])
      // hàng rào trước hai bên cổng: tường thấp, nẹp màu, trụ, thanh ngang
      for (const s of [-1, 1]) {
        BOX(P, 10.8, 0.6, 0.5, s * 9.6, 0.3 + YS, 11.5, KEM); BOX(P, 10.8, 0.12, 0.6, s * 9.6, 0.66 + YS, 11.5, mau)
        for (let k = 0; k < 5; k++) { BOX(P, 0.4, 1.7, 0.4, s * (4.4 + k * 2.6), 0.85 + YS, 11.5, KEM); HAT(P, 0.24, s * (4.4 + k * 2.6), 1.86 + YS, 11.5, mau) }
        BOX(P, 10.4, 0.1, 0.1, s * 9.6, 1.3 + YS, 11.5, mau)
        // bồn cây hai bên lối vào
        for (const z of [3.2, 8.2]) { BOX(P, 1.1, 0.5, 1.1, s * 4.0, 0.25 + YS, z, D[2]); COT(P, 0.12, 0.9, s * 4.0, 0.5 + YS, z, G1, 5); BALL(P, 0.85, s * 4.0, 2.0 + YS, z, LA[1 + (z > 5 ? 1 : 0)]) }
      }
      dat(P, o2, 'tr-toa-nha-trung-tam', 0, -7.5); dat(P, o2, 'tr-cong-trung-tam', 0, 11.5); dat(P, o2, 'tr-bien-ten', -7.4, 13.0)
      dat(P, o2, 'tr-nha-xe-dap', -12.4, 3.0, Math.PI / 2); dat(P, o2, 'tr-ghe-cho-don', 12.6, 5.0, -Math.PI / 2)
      dat(P, o2, 'tr-bang-tin-phu-huynh', 9.2, 8.8); dat(P, o2, 'tr-quay-le-tan', -6.6, -0.9)
    },
  },
)
