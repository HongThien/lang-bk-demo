// KHO HÌNH — MẢNG LÀNG QUÊ VIỆT NAM. Luật: PHONG-CACH.md.
// Chưa có gì của file này được ../main.js nhập.
//
// Chỉ có KIẾN TRÚC và ĐỒ VẬT: không tượng thờ, không chữ, không hoành phi câu đối, không cờ. Dấu nhận ra là mái cong, ngói, gỗ, tre, lá.
// (1) CÔNG TRÌNH (nhom 'cong-trinh', tối đa 1.200 tam giác): đáy ở y = 0, tâm đáy ở gốc toạ độ, mặt trước hướng +z.
//     Khai báo như cong-trinh.js: rong, sau · chan = các hộp cản người đi [[x0, x1, z0, z1], …] · diem = chỗ em đứng [{ x, z, nhan }]
//     · loiDi = phần đi được nằm trên chỗ vốn bị cản (cầu, lối qua cổng) · nuoc = vùng mặt nước · cao = độ cao mặt đi được.
// (2) ĐỒ LẺ (nhom 'do-le', tối đa 250). Luỹ tre là đoạn dài 6 ghép nối theo trục x (ghep 'TP'). Cầu tre chạy dọc trục x, dài 6.
//     Phần mang màu của em (vải, đèn lồng, tua) lấy `o.mau`, không truyền thì lấy ngẫu nhiên trong MAU.tuoi. Biển để TRỐNG phần chữ (mặt kem).
// (3) Ô ĐẤT (nhom 'o-dat', tối đa 60): ô vuông cạnh 6 theo ĐÚNG quy ước của dat.js (tâm ở gốc, không thò ra ngoài ô, T / P / D / X, xoay bằng ry bội 90°)
//     và đúng các mức cao của dat.js: nước ruộng, nước ao = mức nước 0,02 · đất, cỏ = mức cỏ 0,02 · bờ ao = mức cát 0,08 · sân gạch = mức gạch 0,05 · nền cao = 1.
//     ruong: các phía là RUỘNG LÚA NƯỚC (khóm mạ xếp lưới cách nhau 1,5 ⇒ ghép nhiều ô thành cánh đồng liền hàng).
//     noi  : đường đất bờ ruộng 'TP' rộng 2 ở giữa ô, cùng màu cùng mức với `duong-loi-mon` của dat.js ⇒ nối được.
//     nuoc : ao sen 'TPDX' cùng màu cùng mức với `nuoc-mat`; bờ ao 'D' cùng dáng, cùng màu bờ với `nuoc-bo` (mép nước cắt giữa ô) ⇒ ghép vòng ao bằng bờ thẳng và `nuoc-goc-lom` của dat.js.
//     cao  : ruộng bậc thang 'X' thấp ở mép D, cao 1 ở mép X như `cao-bac`; xếp chồng lên sườn thì hàng sau nâng y thêm 1 (đặt trên `cao-nen`).
// (4) Mục ghép lấy cây của cay.js, ô của dat.js, lúa và rơm của nong-trai.js rồi đặt bằng datMon; không vẽ lại.
// (5) Máy quay của game nhìn chúc xuống 50°: thứ gì nằm dưới mái mà lùi sâu hơn chừng 1 thì bị mái che hết. Vì vậy diềm mái chỉ chìa ra 0,7–1 so với hàng cột,
//     hàng hoá của lều chợ và kệ gốm kê sát mép trước mái; chi tiết đặt sâu trong hiên là phí tam giác.
//
// CẦN THÊM Ở LÕI: MAI (mái cong dựng từ các vòng chữ nhật, góc mái vểnh, có diềm và mặt dưới) — đình, chùa, cổng, cầu ngói đều dùng; mảng nhà, cửa hàng cũng cần.
// CẦN THÊM Ở LÕI: GABLE xoay được (hiện bờ nóc chỉ chạy dọc trục z) — đang dùng MAI2 viết tạm cho mái hai dốc có bờ nóc dọc trục x; chop (chóp bốn mặt thẳng cạnh, NON 4 cạnh bị xoay 45°).
// CẦN THÊM Ở LÕI: LUOI (lưới tam giác tự do), DA_GIAC (đa giác phẳng nằm ngang), DIA_DUNG (đĩa phẳng dựng đứng) — đang viết tạm ở dưới; rung-nui.js, dat.js cũng có bản tạm.
import * as THREE from 'three'
import { BOX, CYL, BALL, THEM, HOPX, THANH, GAI, COT, TRUN, NON, VOM, HAT, DIA, TAM, VANH, VONG, toi, nhat, datMon, MAU } from './loi.js'
import { DANH_MUC as KHO_DAT } from './dat.js'
import { DANH_MUC as KHO_CAY } from './cay.js'
import { DANH_MUC as KHO_NONG_TRAI } from './nong-trai.js'

export const O_DAT = 6       // cạnh một ô đất, bằng dat.js
export const NGAN_SACH = 250 // đồ lẻ; công trình ghi nganSach 1200, ô đất ghi nganSach 60

// ───────────── hàm dựng tạm (xem dòng CẦN THÊM Ở LÕI) ─────────────
const TAU = Math.PI * 2
const rnd = (o, a, b) => a + o.R() * (b - a)
// lưới tam giác tự do: v = [x, y, z, …], 9 số một tam giác, mặt ngoài ngược chiều kim đồng hồ; mỗi mặt một pháp tuyến
const LUOI = (P, v, col) => { if (!v.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3)); g.computeVertexNormals(); THEM(P, g, col) }
// thêm một tam giác vào v, tự xoay chiều để mặt ngoài quay RA XA điểm C (dau = −1 thì quay về phía C)
function tg(v, a, b, c, C, dau = 1) {
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = c[0] - a[0], wy = c[1] - a[1], wz = c[2] - a[2]
  const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx
  const d = nx * ((a[0] + b[0] + c[0]) / 3 - C[0]) + ny * ((a[1] + b[1] + c[1]) / 3 - C[1]) + nz * ((a[2] + b[2] + c[2]) / 3 - C[2])
  if (d * dau >= 0) v.push(...a, ...b, ...c); else v.push(...a, ...c, ...b)
}
const hinh = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z))); return s }
// đa giác phẳng nằm ngang ở độ cao y; pts = [[x, z], …] (n − 2 tam giác)
const DA_GIAC = (P, pts, y, col) => { const g = new THREE.ShapeGeometry(hinh(pts)); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); THEM(P, g, col) }
// đĩa phẳng dựng đứng, mặt quay về +z rồi xoay ry (seg tam giác): mặt trống, cửa sổ tròn
const DIA_DUNG = (P, r, x, y, z, col, seg = 8, ry = 0) => { const g = new THREE.CircleGeometry(r, seg); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col) }
// MÁI CONG: mái bốn phía dựng từ các VÒNG chữ nhật chồng lên nhau rồi chụm vào bờ nóc chạy dọc trục x.
//   vong = [[nửa rộng x, nửa sâu z, y, độ vểnh của bốn góc], …] kể từ diềm mái đi lên · noc = [nửa dài bờ nóc, y] (nửa dài 0 ⇒ chóp nhọn)
//   mau  = màu từng dải (dải cuối là dải chụm vào nóc; thiếu thì lấy màu cuối)
//   t = { k: số khúc mỗi nửa cạnh (1 ⇒ vòng 8 điểm, 2 ⇒ 16 điểm, góc cong mềm hơn) · day: bề dày diềm (0 ⇒ không diềm, không mặt dưới)
//         · duoi: màu mặt dưới · diem: màu diềm · ry: xoay cả mái · dao: [dài, màu] ⇒ thêm bốn đầu đao vểnh ở bốn góc diềm }
//   Số tam giác với n = 8k: mỗi dải 2n · dải nóc n + 2 (chóp nhọn: n) · diềm 2n · mặt dưới 2n · đầu đao 4 × 8.
function MAI(P, x, y, z, vong, noc, mau, t = {}) {
  const k = t.k ?? 1, n = 8 * k, ry = t.ry ?? 0, cs = Math.cos(ry), sn = Math.sin(ry), ds = Array.isArray(mau) ? mau : [mau]
  const W = ([px, py, pz]) => [x + px * cs + pz * sn, y + py, z - px * sn + pz * cs]
  const diem = ([hx, hz, yy, vv = 0], i, ha = 0) => {
    const e = Math.floor(i / (2 * k)) % 4, u = (i % (2 * k)) / (2 * k), g = [[-hx, hz], [hx, hz], [hx, -hz], [-hx, -hz]], a = g[e], b = g[(e + 1) % 4]
    return W([a[0] + (b[0] - a[0]) * u, yy + vv * Math.abs(2 * u - 1) ** 2 - ha, a[1] + (b[1] - a[1]) * u])
  }
  const R = vong.map((vg) => Array.from({ length: n }, (_, i) => diem(vg, i)))
  const C = W([0, vong[0][2] - 40, 0]) // điểm rất thấp dưới tâm mái: mặt quay ra xa nó là mặt trên / mặt ngoài
  for (let j = 0; j < R.length - 1; j++) {
    const v = []
    for (let i = 0; i < n; i++) { const i1 = (i + 1) % n; tg(v, R[j][i], R[j][i1], R[j + 1][i1], C); tg(v, R[j][i], R[j + 1][i1], R[j + 1][i], C) }
    LUOI(P, v, ds[Math.min(j, ds.length - 1)])
  }
  const N = R[R.length - 1], nl = noc[0], T = W([-nl, noc[1], 0]), Pp = W([nl, noc[1], 0]), v = []
  for (let i = 0; i < n; i++) {
    const i1 = (i + 1) % n, e = Math.floor(i / (2 * k)), s = i % (2 * k)
    const dinh = e === 1 ? Pp : e === 3 ? T : (e === 0 ? s < k : s >= k) ? T : Pp
    tg(v, N[i], N[i1], dinh, C)
  }
  if (nl > 0) { tg(v, N[k], Pp, T, C); tg(v, N[4 * k + k], T, Pp, C) }
  LUOI(P, v, ds[Math.min(R.length - 1, ds.length - 1)])
  const day = t.day ?? 0.14
  if (day > 0) {
    const A = Array.from({ length: n }, (_, i) => diem(vong[0], i, day)), vd = [], vu = []
    const B = R.length > 1 ? Array.from({ length: n }, (_, i) => diem(vong[1], i, day)) : null
    for (let i = 0; i < n; i++) {
      const i1 = (i + 1) % n
      tg(vd, R[0][i], R[0][i1], A[i1], C); tg(vd, R[0][i], A[i1], A[i], C)
      if (B) { tg(vu, A[i], A[i1], B[i1], C, -1); tg(vu, A[i], B[i1], B[i], C, -1) }
    }
    LUOI(P, vd, t.diem ?? toi(ds[0], 0.18)); LUOI(P, vu, t.duoi ?? MAU.go[1])
  }
  if (t.dao) {
    const [hx, hz, yy, vv = 0] = vong[0], L = t.dao[0]
    for (const [sx, sz] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) GAI(P, W([sx * (hx - L * 0.5), yy + vv - 0.05, sz * (hz - L * 0.5)]), W([sx * (hx + L * 0.45), yy + vv + L * 0.75, sz * (hz + L * 0.45)]), L * 0.26, t.dao[1], 4)
  }
}
const tim = (kho, ma) => kho.find((m) => m.ma === ma)
// ghép thử: tìm một mục trong file này, dat.js, cay.js hoặc nong-trai.js · xếp ô theo lưới [mã, cột, hàng, số góc vuông xoay, nâng y] · đặt món rời [mã, x, z, góc, phóng, nâng y]
const moiKho = (ma) => tim(DANH_MUC, ma) || tim(KHO_DAT, ma) || tim(KHO_CAY, ma) || tim(KHO_NONG_TRAI, ma)
function ghepO(P, o, ds) { for (const [ma, i, j, k = 0, y = 0] of ds) datMon(P, moiKho(ma), i * O_DAT, j * O_DAT, o, k * Math.PI / 2, 1, y) }
function datDs(P, o, ds) { for (const [ma, x, z, ry = 0, s = 1, y = 0] of ds) datMon(P, moiKho(ma), x, z, o, ry, s, y) }

// ───────────── màu riêng của mảng + cao độ (các mức cao chép đúng của dat.js) ─────────────
const GO = MAU.go
const VN = {
  ngoi: '#b5523b', ngoiSang: '#c9674a', ngoiCu: '#9c5140', bo: '#efe6cf',       // ngói đỏ, ngói phai, bờ nóc và bờ chảy quét vôi
  son: '#9a3b2b', lim: '#5e3d26', voi: '#f3ead2', voiVang: '#f0cf7e', voiCu: '#d9cdb4', // gỗ sơn son, gỗ lim, tường vôi, tường vôi vàng, đá vôi cũ
  gach: '#c4694a', gachDam: '#a9543a', gachSan: '#d98b63', gachMach: '#c2714d', gachSang: '#e39a72',
  la: '#d8b56a', laDam: '#b9944e', laToi: '#9c7a3e',                             // mái lá, mái rạ
  tre: '#c2c96a', treDam: '#a9b455', treXanh: '#86b85a', laTre: ['#6cc27a', '#7fd08a', '#5fb869'],
  ma: ['#8fcf5a', '#a3d96a', '#7fc24f'], nuocRuong: '#a6dbd0', bun: '#b98a5a', bunDam: '#a37748',
  sen: '#ffb3c7', senDam: '#ff8fab', laSen: ['#6cc27a', '#7fd08a', '#7ccf8a'],
  gom: '#c0714a', gomDam: '#9f5a3b', gomSang: '#d68a62', sanh: '#6e5a4e', men: '#7d95a3',
  non: '#f2e3b3', nonDam: '#dcc98f', loiMon: '#cfa173', lua: '#f2c230', toi: '#2b2440',
}
const Y_CO = 0.02, Y_NUOC = 0.02, Y_GACH = 0.05, Y_CAT = 0.08
const CAO = 1                 // nền cao của dat.js
const E = 0.012               // tấm phẳng nằm trên mặt nền chừng này để không nhấp nháy
const NONG = 1.1              // dải nước nông sát bờ, bằng dat.js
const NEN = (P, y, col) => BOX(P, O_DAT, 0.2, O_DAT, 0, y - 0.1, 0, col)
const MAU_EM = (o) => o.mau || o.pick(MAU.tuoi)

// nón lá (16 tam giác), đáy ở y
const nonLa = (P, x, y, z, r = 0.45, col = VN.non) => NON(P, r, r * 0.6, x, y, z, col, 8)
// chum sành: đáy thon, bụng phình, vai, miệng loe, lòng (nước hoặc tối) — 63 tam giác; s = cỡ, đáy ở y0
function chum(P, x, y0, z, s, col, long = VN.toi) {
  COT(P, 0.3 * s, 0.35 * s, x, y0, z, col, 7, 0.52 * s); COT(P, 0.52 * s, 0.4 * s, x, y0 + 0.35 * s, z, col, 7, 0.5 * s)
  COT(P, 0.5 * s, 0.28 * s, x, y0 + 0.75 * s, z, toi(col, 0.1), 7, 0.32 * s); COT(P, 0.32 * s, 0.09 * s, x, y0 + 1.03 * s, z, col, 7, 0.38 * s)
  DIA(P, 0.34 * s, x, y0 + 1.08 * s, z, long, 7)
}
// thúng tre đựng hàng (35 tam giác): thân loe, vành, mặt hàng màu `hang`
function thung(P, x, y0, z, r, hang) { COT(P, r * 0.7, r * 0.55, x, y0, z, VN.tre, 7, r); COT(P, r * 1.04, 0.07, x, y0 + r * 0.55, z, VN.treDam, 7, r * 1.04); DIA(P, r * 0.95, x, y0 + r * 0.5, z, hang, 7) }

// ───────────── bộ phận dùng chung của công trình ─────────────
// cột gỗ tròn trên chân tảng đá (24 tam giác); y0 = mặt nền
const cot = (P, x, z, h, y0 = 0, r = 0.17, col = VN.lim) => { BOX(P, r * 3, 0.14, r * 3, x, y0 + 0.07, z, MAU.da[2]); COT(P, r, h - 0.14, x, y0 + 0.14, z, col, 6) }
// mái ngói cong kiểu đình chùa: ba vòng (diềm, vai, lưng mái) cho mặt mái võng, bốn góc vểnh có đầu đao, bờ nóc quét vôi có hai đầu kìm.
//   hx, hz = nửa rộng, nửa sâu của diềm mái · cao = chiều cao mái · t = { venh, dao (0 ⇒ không đầu đao), noc (nửa dài bờ nóc), bo: false ⇒ không bờ nóc, k, ry, mau }
function maiCong(P, x, y, z, hx, hz, cao, t = {}) {
  const v = t.venh ?? 0.6, nl = t.noc ?? Math.max(0, hx - hz * 0.92), ry = t.ry ?? 0, cs = Math.cos(ry), sn = Math.sin(ry)
  MAI(P, x, y, z, [[hx, hz, 0, v], [hx - hz * 0.3, hz * 0.7, cao * 0.22, v * 0.3], [Math.max(nl, hx - hz * 0.64), hz * 0.36, cao * 0.62, 0]], [nl, cao], t.mau ?? [VN.ngoi, VN.ngoiSang, VN.ngoi],
    { k: t.k ?? 2, day: t.day ?? 0.16, dao: t.dao === 0 ? null : [t.dao ?? 0.7, t.daoMau ?? VN.ngoiCu], duoi: t.duoi ?? VN.lim, diem: t.diem ?? VN.ngoiCu, ry })
  if (t.bo === false) return
  if (nl > 0) {
    BOX(P, nl * 2 + 0.36, 0.24, 0.28, x, y + cao + 0.08, z, VN.bo, ry)
    for (const s of [-1, 1]) { const ex = x + s * nl * cs, ez = z - s * nl * sn; GAI(P, [ex, y + cao + 0.1, ez], [ex + s * 0.5 * cs, y + cao + 0.75, ez - s * 0.5 * sn], 0.2, VN.bo, 4) }
  } else { HAT(P, 0.26, x, y + cao + 0.12, z, VN.bo); HAT(P, 0.16, x, y + cao + 0.42, z, VN.bo, 1, 1.5, 1) }
}
// mái hai dốc, bờ nóc chạy dọc trục x: hai tấm dày t, hai đầu hồi để hở (24 tam giác)
function MAI2(P, x, y, z, hx, hz, cao, col, t = 0.14) {
  const L = Math.hypot(hz, cao) + 0.02, a = Math.atan2(cao, hz)
  HOPX(P, hx * 2, t, L, x, y + cao / 2, z + hz / 2, col, a); HOPX(P, hx * 2, t, L, x, y + cao / 2, z - hz / 2, col, -a)
}
// tường đầu hồi hình tam giác đứng trong mặt phẳng x (2 tam giác, nhìn được từ hai phía): đáy từ z − hz đến z + hz ở y0, đỉnh ở y1
const hoi = (P, x, y0, y1, z, hz, col) => LUOI(P, [x, y0, z - hz, x, y0, z + hz, x, y1, z, x, y0, z + hz, x, y0, z - hz, x, y1, z], col)
// cửa gỗ hai cánh, mặt quay về +z (24 tam giác)
const cua = (P, x, y0, z, w, h, col = VN.son) => { BOX(P, w, h, 0.08, x, y0 + h / 2, z, col); BOX(P, 0.06, h, 0.1, x, y0 + h / 2, z, toi(col, 0.3)) }
// chóp bốn mặt thẳng cạnh với trục x, z (8 tam giác): nắp trụ, chóp tháp
const chop = (P, x, y, z, r, h, col, rz = r) => MAI(P, x, y, z, [[r, rz, 0, 0]], [0, h], col, { day: 0 })
// cửa vòm: thân chữ nhật + nửa đĩa phía trên (18 tam giác), mặt quay theo ry
const cuaVom = (P, x, y0, z, w, h, col, ry = 0) => { BOX(P, w, h, 0.08, x, y0 + h / 2, z, col, ry); DIA_DUNG(P, w / 2, x + Math.sin(ry) * 0.045, y0 + h, z + Math.cos(ry) * 0.045, col, 6, ry) }
// bình gốm nhỏ (30 tam giác): thân phình, cổ thắt, miệng tối
const binh = (P, x, y0, z, s, col) => { COT(P, 0.2 * s, 0.4 * s, x, y0, z, col, 6, 0.38 * s); COT(P, 0.38 * s, 0.35 * s, x, y0 + 0.4 * s, z, col, 6, 0.16 * s); DIA(P, 0.16 * s, x, y0 + 0.75 * s, z, VN.toi, 6) }
// lều chợ mái lá: bốn cọc tre, mái lá hai dốc có chái, đòn nóc, sạp tre thấp kê lấn ra trước mái để hàng không bị mái che (tâm ở gốc, mặt trước +z) — 92 tam giác
const LEU_CHO = {
  ve: (P) => {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) THANH(P, [sx * 2.1, 0, sz * 1.0], [sx * 2.1, 2.6, sz * 1.0], 0.1, VN.treDam, 3)
    MAI(P, 0, 2.6, 0, [[2.7, 1.5, 0, 0]], [1.9, 1.1], VN.la, { k: 1, day: 0.2, diem: VN.laToi })
    THANH(P, [-2.1, 3.75, 0], [2.1, 3.75, 0], 0.07, VN.laToi, 3)
    BOX(P, 3.6, 0.1, 1.3, 0, 0.55, 0.6, VN.tre); for (const sx of [-1, 1]) BOX(P, 0.12, 0.5, 1.2, sx * 1.6, 0.25, 0.6, VN.treDam)
  },
}

// cửa sổ tròn: vành gỗ + lòng tối (16 tam giác)
const cuaSoTron = (P, x, y, z, r, ry = 0) => { DIA_DUNG(P, r, x, y, z, VN.lim, 8, ry); DIA_DUNG(P, r * 0.76, x + Math.sin(ry) * 0.02, y, z + Math.cos(ry) * 0.02, VN.toi, 8, ry) }

export const DANH_MUC = [
  // ═════════════ CÔNG TRÌNH (12) ═════════════
  {
    ma: 'vn-cong-lang', ten: 'Cổng làng', nhom: 'cong-trinh', rong: 13, sau: 5, nganSach: 1200,
    chan: [[-2.9, -1.3, -0.9, 0.9], [1.3, 2.9, -0.9, 0.9], [-5.9, -2.9, -0.45, 0.45], [2.9, 5.9, -0.45, 0.45]],
    loiDi: [[-1.3, 1.3, -2.5, 2.5]], diem: [{ x: 0, z: 2.6, nhan: 'Qua cổng làng' }, { x: 3.6, z: 1.6, nhan: 'Đứng chờ ở cổng làng' }],
    // cổng gạch quét vôi vàng: hai trụ lớn, lối đi giữa có nách vòm, mái ngói cong hai tầng (tầng trên là lầu nhỏ có cửa sổ tròn), ô biển TRỐNG; hai bên là tường cánh có mái che và trụ biên đội búp sen
    ve: (P) => {
      TAM(P, 2.6, 5, 0, 0.03, 0, VN.gachSan)
      for (const s of [-1, 1]) {
        BOX(P, 1.9, 0.4, 2.1, s * 2.1, 0.2, 0, VN.gachDam); BOX(P, 1.6, 3.4, 1.8, s * 2.1, 2.1, 0, VN.voiVang)
        HOPX(P, 0.7, 0.7, 1.78, s * 1.3, 3.8, 0, VN.voiVang, 0, Math.PI / 4)
        BOX(P, 2.4, 2.2, 0.6, s * 4.1, 1.1, 0, VN.voi); BOX(P, 2.6, 0.16, 1.0, s * 4.1, 2.28, 0, VN.ngoi); BOX(P, 2.6, 0.16, 0.5, s * 4.1, 2.44, 0, VN.ngoiSang)
        BOX(P, 1.3, 1.0, 0.06, s * 4.1, 1.2, 0.31, VN.voiVang)
        BOX(P, 0.9, 3.0, 0.9, s * 5.45, 1.5, 0, VN.voiVang); BOX(P, 1.1, 0.16, 1.1, s * 5.45, 3.08, 0, VN.bo)
        chop(P, s * 5.45, 3.16, 0, 0.5, 0.55, VN.ngoi); HAT(P, 0.2, s * 5.45, 3.8, 0, VN.bo, 1, 1.4, 1)
      }
      BOX(P, 5.8, 1.0, 1.8, 0, 4.3, 0, VN.voiVang); BOX(P, 6.1, 0.18, 2.1, 0, 4.89, 0, VN.bo)
      BOX(P, 2.3, 0.72, 0.05, 0, 4.3, 0.91, VN.son); BOX(P, 2.0, 0.5, 0.05, 0, 4.3, 0.94, VN.voi)
      maiCong(P, 0, 4.98, 0, 3.9, 1.7, 1.0, { venh: 0.7, dao: 0.6, noc: 1.2, bo: false })
      BOX(P, 2.6, 1.2, 1.3, 0, 6.2, 0, VN.voiVang)
      cuaSoTron(P, 0, 6.25, 0.66, 0.4); cuaSoTron(P, 0, 6.25, -0.66, 0.4, Math.PI)
      maiCong(P, 0, 6.8, 0, 2.3, 1.35, 1.0, { venh: 0.7, dao: 0.55 })
    },
  },
  {
    ma: 'vn-dinh-lang', ten: 'Đình làng', nhom: 'cong-trinh', rong: 17, sau: 13, nganSach: 1200,
    chan: [[-6.6, 6.6, -5.2, 3.2], [-4.6, -3.8, 5.0, 5.8], [3.8, 4.6, 5.0, 5.8]],
    diem: [{ x: 0, z: 5.4, nhan: 'Vào sân đình' }, { x: -2.2, z: 4.9, nhan: 'Ngồi ở thềm đình' }, { x: 2.2, z: 4.9, nhan: 'Xem hội làng' }],
    // nền đá cao, sáu cột gỗ lim ở hiên, ba gian cửa bức bàn sơn son và hai gian cửa sổ, mái ngói bốn phía rất lớn võng xuống rồi vểnh cao ở bốn góc, bờ nóc có mặt nguyệt (đĩa tròn, không hình rồng);
    // trước sân có hai trụ biểu và hai chậu cây
    ve: (P, o) => {
      const zc = -1.05
      BOX(P, 13.2, 0.6, 8.4, 0, 0.3, -1, MAU.da[1])
      BOX(P, 5.2, 0.4, 0.6, 0, 0.2, 3.5, MAU.da[2]); BOX(P, 5.2, 0.2, 0.6, 0, 0.1, 4.1, MAU.da[2])
      BOX(P, 12, 3.1, 6.3, 0, 2.15, -1.55, VN.lim)
      for (const x of [-2.4, 0, 2.4]) cua(P, x, 0.6, 1.62, 2.0, 2.6)
      for (const s of [-1, 1]) { BOX(P, 1.9, 1.3, 0.08, s * 4.8, 2.3, 1.62, GO[3]); BOX(P, 1.5, 0.9, 0.1, s * 4.8, 2.3, 1.63, VN.toi) }
      for (const x of [-6, -3.6, -1.2, 1.2, 3.6, 6]) cot(P, x, 2.6, 3.1, 0.6, 0.2)
      BOX(P, 12.6, 0.28, 0.3, 0, 3.56, 2.6, VN.son)
      maiCong(P, 0, 3.7, zc, 7.4, 4.6, 3.6, { venh: 1.5, dao: 1.2, k: 3 })
      DIA_DUNG(P, 0.5, 0, 3.7 + 3.6 + 0.62, zc, MAU.vang, 8); DIA_DUNG(P, 0.5, 0, 3.7 + 3.6 + 0.62, zc, MAU.vang, 8, Math.PI); BOX(P, 0.5, 0.2, 0.3, 0, 3.7 + 3.6 + 0.26, zc, VN.bo)
      for (const s of [-1, 1]) {
        BOX(P, 0.6, 2.6, 0.6, s * 4.2, 1.3, 5.4, VN.voiCu); BOX(P, 0.8, 0.14, 0.8, s * 4.2, 2.67, 5.4, VN.bo); chop(P, s * 4.2, 2.74, 5.4, 0.36, 0.45, VN.ngoi); HAT(P, 0.17, s * 4.2, 3.26, 5.4, VN.bo, 1, 1.4, 1)
        COT(P, 0.3, 0.5, s * 3.1, 0, 4.3, VN.men, 6, 0.42); COT(P, 0.08, 0.6, s * 3.1, 0.5, 4.3, GO[1], 3); BALL(P, 0.5, s * 3.1, 1.4, 4.3, o.pick(MAU.la), 1, 0.85, 1)
      }
    },
  },
  {
    ma: 'vn-chua-mai-cong', ten: 'Chùa mái cong', nhom: 'cong-trinh', rong: 15, sau: 12, nganSach: 1200,
    chan: [[-5.6, 5.6, -4.8, 2.9]],
    diem: [{ x: 0, z: 4.8, nhan: 'Vãn cảnh chùa' }, { x: 3.2, z: 4.2, nhan: 'Ngồi ở thềm chùa' }],
    // nền đá, thân tường vôi vàng, cửa gỗ sơn son, hai cửa sổ tròn, bốn cột hiên; mái ngói hai tầng chồng diêm (tám mái), giữa hai tầng là cổ diêm có dãy cửa sổ; nóc có bầu hồ lô; trước thềm hai cây đèn đá
    ve: (P) => {
      const zc = -1
      BOX(P, 11.2, 0.5, 7.7, 0, 0.25, -0.95, MAU.da[1])
      BOX(P, 3.6, 0.34, 0.6, 0, 0.17, 3.2, MAU.da[2]); BOX(P, 3.6, 0.17, 0.6, 0, 0.085, 3.8, MAU.da[2])
      BOX(P, 9.6, 3.0, 5.6, 0, 2.0, -1.5, VN.voiVang)
      cua(P, 0, 0.5, 1.32, 2.4, 2.5)
      for (const s of [-1, 1]) { cuaSoTron(P, s * 3.1, 2.1, 1.31, 0.75); BOX(P, 1.14, 0.08, 0.04, s * 3.1, 2.1, 1.35, VN.lim); BOX(P, 0.08, 1.14, 0.04, s * 3.1, 2.1, 1.35, VN.lim) }
      for (const x of [-4.6, -1.7, 1.7, 4.6]) cot(P, x, 2.3, 3.0, 0.5, 0.18, VN.son)
      BOX(P, 9.8, 0.26, 0.28, 0, 3.4, 2.3, VN.son)
      maiCong(P, 0, 3.55, zc, 6.3, 4.3, 1.5, { venh: 1.1, dao: 0.9, noc: 3.4, bo: false })
      BOX(P, 6.4, 1.5, 3.2, 0, 5.2, zc, VN.voiVang)
      for (let i = 0; i < 5; i++) BOX(P, 0.8, 0.7, 0.06, -2.4 + i * 1.2, 5.45, zc + 1.61, VN.lim)
      maiCong(P, 0, 5.95, zc, 4.6, 2.8, 1.9, { venh: 1.1, dao: 0.9 })
      HAT(P, 0.3, 0, 5.95 + 1.9 + 0.42, zc, MAU.vang); HAT(P, 0.2, 0, 5.95 + 1.9 + 0.8, zc, MAU.vang, 1, 1.4, 1)
      for (const s of [-1, 1]) {
        const x = s * 2.9, z = 4.4
        BOX(P, 0.6, 0.2, 0.6, x, 0.1, z, MAU.da[1]); COT(P, 0.14, 0.9, x, 0.2, z, MAU.da[2], 5); BOX(P, 0.5, 0.45, 0.5, x, 1.32, z, MAU.da[2]); BOX(P, 0.3, 0.26, 0.52, x, 1.32, z, MAU.denVang); chop(P, x, 1.55, z, 0.38, 0.4, MAU.da[1])
      }
    },
  },
  {
    ma: 'vn-chua-mot-cot', ten: 'Chùa nhỏ một cột giữa ao sen', nhom: 'cong-trinh', rong: 10, sau: 11, nganSach: 1200,
    chan: [[-4.3, 4.3, -4.3, 4.3]], nuoc: [[-3.7, 3.7, -3.7, 3.7]],
    diem: [{ x: 0, z: 5.0, nhan: 'Ngắm chùa giữa ao sen' }, { x: 4.9, z: 0, nhan: 'Ngắm sen' }],
    // ao vuông kè đá đầy sen; giữa ao một cột đá, tám thanh chống gỗ xoè ra như đài sen đỡ sàn gỗ có lan can; trên sàn là gian gỗ sơn son, mái ngói cong bốn góc vểnh; cầu thang đá bắc từ bờ ao lên sàn
    ve: (P, o) => {
      for (const s of [-1, 1]) { BOX(P, 8.6, 0.5, 0.6, 0, 0.25, s * 4.0, MAU.da[2]); BOX(P, 0.6, 0.5, 7.4, s * 4.0, 0.25, 0, MAU.da[2]) }
      TAM(P, 7.4, 7.4, 0, 0.3, 0, MAU.nuoc[0])
      for (const [x, z] of [[-2.5, -2.4], [2.4, -2.6], [-2.7, 0.6], [2.6, 0.9], [-2.2, 2.7], [2.3, 2.8], [0.2, -2.9]]) DIA(P, rnd(o, 0.5, 0.72), x + rnd(o, -0.3, 0.3), 0.32, z + rnd(o, -0.3, 0.3), o.pick(VN.laSen), 6)
      for (const [x, z] of [[-2.9, -1.2], [2.9, -0.8], [-1.6, 2.9], [3.0, 2.2]]) HAT(P, 0.27, x, 0.55, z, o.pick([VN.sen, VN.senDam]), 1, 0.9, 1)
      COT(P, 0.72, 2.85, 0, 0.3, 0, MAU.da[2], 8, 0.6)
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + TAU / 16, c = Math.cos(a), s = Math.sin(a); THANH(P, [c * 0.55, 1.6, s * 0.55], [c * 2.15, 3.12, s * 2.15], 0.16, VN.lim) }
      BOX(P, 4.4, 0.22, 4.4, 0, 3.21, 0, VN.lim)
      for (const s of [-1, 1]) { BOX(P, 0.1, 0.1, 4.3, s * 2.1, 3.95, 0, VN.son); BOX(P, 1.45, 0.1, 0.1, s * 1.4, 3.95, 2.1, VN.son); for (const q of [-1, 1]) BOX(P, 0.14, 0.75, 0.14, s * 2.1, 3.69, q * 2.1, VN.son); BOX(P, 0.14, 0.75, 0.14, s * 0.7, 3.69, 2.1, VN.son) }
      BOX(P, 4.3, 0.1, 0.1, 0, 3.95, -2.1, VN.son)
      BOX(P, 2.7, 1.9, 2.7, 0, 4.27, 0, VN.son); BOX(P, 1.2, 1.45, 0.06, 0, 4.06, 1.36, VN.toi)
      cuaSoTron(P, 1.36, 4.4, 0, 0.45, Math.PI / 2); cuaSoTron(P, -1.36, 4.4, 0, 0.45, -Math.PI / 2)
      maiCong(P, 0, 5.22, 0, 3.0, 3.0, 1.7, { venh: 1.2, dao: 0.9, noc: 0.7 })
      const a = Math.atan2(2.8, 2.3), L = Math.hypot(2.8, 2.3)
      HOPX(P, 1.3, 0.2, L, 0, 1.8, 3.25, VN.voiCu, a)
      for (const s of [-1, 1]) HOPX(P, 0.16, 0.5, L, s * 0.65, 2.0, 3.25, MAU.da[1], a)
      for (let i = 0; i < 5; i++) { const t = (i + 0.5) / 5; BOX(P, 1.14, 0.14, 0.34, 0, 0.62 + t * 2.75, 4.4 - t * 2.3, MAU.da[3]) }
      BOX(P, 1.5, 1.5, 0.5, 0, 0.75, 3.1, MAU.da[1])
    },
  },
  {
    ma: 'vn-cau-ngoi', ten: 'Cầu ngói', nhom: 'cong-trinh', rong: 15, sau: 6, nganSach: 1200, cao: 1.5,
    chan: [[-6.1, 6.1, -1.6, -1.3], [-6.1, 6.1, 1.3, 1.6]], loiDi: [[-6.2, 6.2, -1.3, 1.3]],
    diem: [{ x: -6.9, z: 0, nhan: 'Qua cầu ngói' }, { x: 6.9, z: 0, nhan: 'Qua cầu ngói' }, { x: 0, z: 0.6, nhan: 'Ngồi hóng mát trên cầu' }],
    // cầu gỗ có mái ngói chạy dọc trục x, dài 12: nhịp giữa phẳng cao 1,5 trên hai trụ đá, hai đầu dốc xuống; hai hàng cột gỗ, ghế ngồi dọc hai bên; mái giữa cao, hai mái đầu cầu thấp hơn
    ve: (P) => {
      for (const x of [-2.2, 2.2]) BOX(P, 0.9, 1.3, 3.0, x, 0.65, 0, MAU.da[1])
      for (const s of [-1, 1]) BOX(P, 1.0, 0.8, 3.2, s * 5.0, 0.3, 0, MAU.da[1])
      BOX(P, 6.4, 0.3, 2.8, 0, 1.35, 0, GO[2])
      for (const s of [-1, 1]) {
        HOPX(P, 3.3, 0.3, 2.8, s * 4.65, 0.675, 0, GO[2], 0, -s * 0.435)
        for (const q of [-1, 1]) {
          HOPX(P, 3.1, 0.1, 0.1, s * 4.65, 1.6, q * 1.35, VN.son, 0, -s * 0.435)
          COT(P, 0.11, 2.75, s * 5.6, 0.35, q * 1.35, VN.lim, 5); COT(P, 0.11, 2.3, s * 3.05, 1.5, q * 1.35, VN.lim, 5); COT(P, 0.11, 2.3, s * 1.0, 1.5, q * 1.35, VN.lim, 5)
        }
        BOX(P, 6.2, 0.12, 0.42, 0, 2.0, s * 1.22, GO[3]); BOX(P, 6.2, 0.1, 0.08, 0, 2.5, s * 1.4, VN.son); BOX(P, 6.5, 0.2, 0.2, 0, 3.8, s * 1.35, VN.son)
        maiCong(P, s * 4.9, 3.05, 0, 1.9, 1.8, 1.0, { venh: 0.55, dao: 0.6, k: 1, noc: 0.9 })
      }
      maiCong(P, 0, 3.9, 0, 3.9, 2.0, 1.3, { venh: 0.7, dao: 0.7, noc: 2.6 })
    },
  },
  {
    ma: 'vn-nha-san', ten: 'Nhà sàn', nhom: 'cong-trinh', rong: 12, sau: 12, nganSach: 1200, cao: 2,
    chan: [[-4.2, 4.2, -3.4, 2.1], [-3.7, -0.3, 2.1, 3.6]],
    diem: [{ x: -2.0, z: 5.9, nhan: 'Lên nhà sàn' }, { x: 2.8, z: 3.2, nhan: 'Ngồi dưới gầm sàn' }],
    // nhà gỗ trên mười hai cột, sàn cao 2: vách ván, cửa và hai cửa sổ có cánh chống, mái lá lớn bốn phía rất dốc, hai đầu nóc có sừng gỗ bắt chéo; sàn hiên có lan can tre và cầu thang gỗ; gầm sàn để củi, thúng, chum
    ve: (P, o) => {
      const zc = -0.6, YS = 2.0
      for (const x of [-3.9, -1.3, 1.3, 3.9]) for (const z of [-3.0, -0.6, 1.8]) COT(P, 0.15, YS - 0.2, x, 0, z, GO[0], 5)
      BOX(P, 8.4, 0.2, 5.4, 0, YS - 0.1, zc, GO[1])
      BOX(P, 3.4, 0.16, 1.5, -2.0, YS - 0.08, 2.85, VN.tre)
      for (const x of [-3.6, -0.4]) COT(P, 0.1, YS, x, 0, 3.5, GO[0], 4)
      BOX(P, 7.8, 2.0, 4.6, 0, YS + 1.0, zc - 0.1, GO[3])
      for (const y of [YS + 0.65, YS + 1.3]) BOX(P, 7.84, 0.05, 4.64, 0, y, zc - 0.1, GO[2])
      BOX(P, 1.0, 1.6, 0.06, -2.0, YS + 0.8, 1.63, VN.toi)
      for (const x of [0.7, 2.7]) { BOX(P, 1.0, 0.7, 0.06, x, YS + 1.1, 1.63, VN.toi); HOPX(P, 1.0, 0.05, 0.75, x, YS + 1.6, 1.9, GO[1], -0.7) }
      MAI(P, 0, YS + 2.0, zc, [[4.7, 3.0, 0, 0.12], [4.25, 2.3, 0.75, 0], [3.8, 1.5, 1.8, 0]], [3.0, 3.0], [VN.laDam, VN.la, VN.laDam], { k: 1, day: 0.24, diem: VN.laToi, duoi: VN.laToi })
      BOX(P, 6.3, 0.16, 0.34, 0, YS + 5.05, zc, VN.laToi)
      for (const s of [-1, 1]) { THANH(P, [s * 3.05, YS + 4.7, zc - 0.35], [s * 3.3, YS + 6.0, zc + 0.45], 0.1, GO[0]); THANH(P, [s * 3.05, YS + 4.7, zc + 0.35], [s * 3.3, YS + 6.0, zc - 0.45], 0.1, GO[0]) }
      for (const x of [-3.6, -0.4]) THANH(P, [x, YS, 3.52], [x, YS + 0.95, 3.52], 0.08, VN.treDam, 3)
      THANH(P, [-0.4, YS + 0.9, 3.52], [-1.4, YS + 0.9, 3.52], 0.07, VN.tre, 3); THANH(P, [-3.6, YS + 0.9, 3.52], [-2.6, YS + 0.9, 3.52], 0.07, VN.tre, 3); THANH(P, [-0.4, YS + 0.9, 3.52], [-0.4, YS + 0.9, 2.1], 0.07, VN.tre, 3)
      const a = Math.atan2(YS, 1.9), L = Math.hypot(YS, 1.9)
      for (const x of [-2.5, -1.5]) HOPX(P, 0.1, 0.18, L, x, YS / 2, 4.55, GO[1], a)
      for (let i = 0; i < 5; i++) { const t = (i + 0.5) / 5; BOX(P, 0.95, 0.07, 0.26, -2.0, t * YS + 0.05, 5.5 - t * 1.9, GO[3]) }
      for (let i = 0; i < 5; i++) TRUN(P, 0.16, 1.3, 2.7 + (i % 3) * 0.34 - (i > 2 ? 0.17 : 0), 0.16 + (i > 2 ? 0.29 : 0), -1.6, o.pick([GO[1], GO[2], GO[3]]), 5, 'z')
      thung(P, 0.2, 0, 0.6, 0.5, VN.lua); chum(P, 3.2, 0, 0.9, 0.8, VN.gom)
    },
  },
  {
    ma: 'vn-nha-rong', ten: 'Nhà rông', nhom: 'cong-trinh', rong: 12, sau: 11, nganSach: 1200, cao: 1.6,
    chan: [[-3.7, 3.7, -2.5, 2.0], [-1.1, 1.1, 2.0, 3.3]],
    diem: [{ x: 0, z: 5.6, nhan: 'Lên nhà rông' }, { x: 2.9, z: 3.6, nhan: 'Ngồi quanh bếp lửa' }],
    // nhà chung của buôn làng dựng trên cột: sàn cao 1,6, vách phên tre thấp, mái lá cao vút hình lưỡi rìu (nóc cao hơn 10), hai đầu nóc xoè rộng hơn chân mái, dải phên sẫm màu chạy ngang mái;
    // bờ nóc có hàng chóp gỗ và hai sừng gỗ; sàn hiên và thang gỗ khúc; ngoài sân một bếp lửa quây đá và hai khúc gỗ làm ghế
    ve: (P, o) => {
      const YS = 1.6, zc = -0.2, YM = YS + 1.25, CN = 7.6
      for (const x of [-3.2, -1.1, 1.1, 3.2]) for (const z of [-2.0, 1.6]) COT(P, 0.17, YS - 0.2, x, 0, z, GO[0], 5)
      BOX(P, 7.2, 0.22, 4.4, 0, YS - 0.11, zc, GO[1]); BOX(P, 2.2, 0.18, 1.3, 0, YS - 0.09, 2.65, GO[2])
      BOX(P, 6.6, 1.3, 3.8, 0, YS + 0.65, zc, VN.tre); BOX(P, 6.64, 0.1, 3.84, 0, YS + 0.45, zc, VN.treDam); BOX(P, 6.64, 0.1, 3.84, 0, YS + 0.95, zc, VN.treDam)
      BOX(P, 1.0, 1.15, 0.06, 0, YS + 0.58, zc + 1.92, VN.toi)
      MAI(P, 0, YM, zc, [[4.0, 2.8, 0, 0.15], [3.8, 2.0, 1.6, 0], [3.78, 1.86, 1.95, 0], [3.9, 0.85, 5.2, 0]], [4.3, CN], [VN.la, VN.laToi, VN.la, VN.laDam], { k: 1, day: 0.26, diem: VN.laToi, duoi: VN.laToi })
      BOX(P, 8.9, 0.2, 0.32, 0, YM + CN + 0.06, zc, VN.laToi)
      for (let i = 0; i < 7; i++) GAI(P, [-3.6 + i * 1.2, YM + CN + 0.1, zc], [-3.6 + i * 1.2, YM + CN + 0.8, zc], 0.17, GO[1], 4)
      for (const s of [-1, 1]) GAI(P, [s * 4.35, YM + CN, zc], [s * 5.0, YM + CN + 1.1, zc], 0.2, GO[0], 4)
      const a = Math.atan2(YS, 1.9), L = Math.hypot(YS, 1.9)
      HOPX(P, 0.5, 0.3, L, 0, YS / 2 - 0.12, 4.25, GO[1], a)
      for (let i = 0; i < 4; i++) { const t = (i + 0.5) / 4; BOX(P, 0.56, 0.1, 0.3, 0, t * YS + 0.1, 5.2 - t * 1.9, GO[3]) }
      for (let i = 0; i < 6; i++) { const b = i / 6 * TAU; HAT(P, 0.22, 4.0 + Math.cos(b) * 0.7, 0.1, 2.6 + Math.sin(b) * 0.7, o.pick(MAU.da), 1, 0.7, 1) }
      for (let i = 0; i < 3; i++) { const b = i / 3 * TAU + 0.4; THANH(P, [4.0 + Math.cos(b) * 0.55, 0.08, 2.6 + Math.sin(b) * 0.55], [4.0, 0.35, 2.6], 0.12, GO[i]) }
      TRUN(P, 0.24, 1.8, 4.0, 0.24, 4.2, GO[2], 6, 'x'); TRUN(P, 0.24, 1.6, 5.4, 0.24, 2.6, GO[1], 6, 'z')
    },
  },
  {
    ma: 'vn-nha-ba-gian', ten: 'Nhà ba gian mái ngói có sân gạch', nhom: 'cong-trinh', rong: 15, sau: 14, nganSach: 1200,
    chan: [[-5.6, 5.6, -6.3, 0.0], [4.4, 7.0, 0.8, 4.8], [-6.6, -4.6, 0.3, 1.8]],
    diem: [{ x: 0, z: 1.4, nhan: 'Vào nhà' }, { x: -2.8, z: 3.4, nhan: 'Chơi ở sân gạch' }, { x: 1.6, z: 5.6, nhan: 'Phơi thóc' }],
    // nhà ba gian tường vôi, mái ngói hai dốc, hai đầu hồi bít đốc xây cao hơn mái có trụ đấu, hiên bốn cột gỗ, ba gian cửa bức bàn; sân gạch đỏ phía trước có mảng thóc đang phơi,
    // bể nước, hai cây cau, chum nước mưa; bên phải sân là nhà ngang (bếp) mái ngói cũ
    ve: (P, o) => {
      BOX(P, 13.6, 0.1, 6.4, 0, 0.05, 3.0, VN.gachSan)
      for (let i = 0; i < 5; i++) TAM(P, 13.6, 0.06, 0, 0.11, 0.8 + i * 1.2, VN.gachMach)
      for (let i = 0; i < 8; i++) TAM(P, 0.06, 6.4, -5.6 + i * 1.6, 0.11, 3.0, VN.gachMach)
      BOX(P, 11.0, 0.4, 6.2, 0, 0.2, -3.1, VN.gachDam); BOX(P, 4.0, 0.2, 0.5, 0, 0.1, 0.2, VN.gachDam)
      BOX(P, 10, 2.7, 4.2, 0, 1.75, -3.8, VN.voi)
      for (const x of [-3.2, 0, 3.2]) cua(P, x, 0.4, -1.68, 2.5, 2.3, GO[1])
      for (const x of [-4.6, -1.6, 1.6, 4.6]) cot(P, x, -0.55, 2.7, 0.4, 0.15)
      BOX(P, 9.8, 0.22, 0.22, 0, 3.0, -0.55, VN.lim)
      MAI2(P, 0, 3.1, -3.1, 5.1, 3.15, 2.0, VN.ngoi); MAI2(P, 0, 3.81, -3.1, 5.1, 2.1, 1.333, VN.ngoiSang); BOX(P, 10.5, 0.26, 0.34, 0, 5.2, -3.1, VN.bo)
      for (const s of [-1, 1]) {
        BOX(P, 0.3, 2.7, 6.2, s * 5.0, 1.75, -3.1, VN.voi); hoi(P, s * 5.14, 3.1, 5.5, -3.1, 3.3, VN.voi)
        BOX(P, 0.5, 3.3, 0.5, s * 5.1, 2.05, 0.0, VN.voi); BOX(P, 0.66, 0.14, 0.66, s * 5.1, 3.77, 0.0, VN.bo); chop(P, s * 5.1, 3.84, 0.0, 0.3, 0.42, VN.ngoi)
      }
      TAM(P, 3.4, 2.2, 1.6, 0.125, 4.4, nhat(VN.lua, 0.2)); THANH(P, [3.6, 0.15, 3.6], [4.2, 0.9, 5.2], 0.07, VN.tre)
      BOX(P, 1.8, 1.0, 1.4, -5.6, 0.6, 1.05, VN.voiCu); TAM(P, 1.5, 1.1, -5.6, 1.112, 1.05, MAU.nuoc[0]); HAT(P, 0.14, -5.2, 1.2, 1.5, GO[1], 1, 0.7, 1)
      for (const [x, z, h] of [[-5.9, 3.3, 6.4], [-5.3, 5.3, 5.6]]) {
        THANH(P, [x, 0.1, z], [x + 0.12, h, z], 0.17, '#9aa08a', 4)
        for (let i = 0; i < 6; i++) { const b = i / 6 * TAU + o.R(); GAI(P, [x + 0.12, h - 0.15, z], [x + 0.12 + Math.cos(b) * 1.35, h + 0.3, z + Math.sin(b) * 1.35], 0.32, o.pick(MAU.la), 3) }
        HAT(P, 0.24, x + 0.12, h - 0.4, z + 0.18, MAU.vang, 1, 1.2, 1)
      }
      BOX(P, 2.6, 2.2, 4.0, 5.7, 1.2, 2.8, VN.voi); BOX(P, 0.06, 1.7, 0.9, 4.38, 0.95, 2.4, GO[1])
      MAI(P, 5.7, 2.3, 2.8, [[2.3, 1.65, 0, 0]], [2.3, 1.1], VN.ngoiCu, { ry: Math.PI / 2, day: 0.12, k: 1 })
      chum(P, 3.7, 0.1, 0.9, 0.85, VN.gom, MAU.nuoc[0])
    },
  },
  {
    ma: 'vn-thap-gach-co', ten: 'Tháp gạch cổ', nhom: 'cong-trinh', rong: 8, sau: 9, nganSach: 1200,
    chan: [[-2.9, 2.9, -2.9, 2.9], [-1.2, 1.2, 2.9, 4.2]],
    diem: [{ x: 0, z: 5.0, nhan: 'Thăm tháp cổ' }, { x: 3.9, z: 2.8, nhan: 'Vẽ tháp cổ' }],
    // tháp gạch nung xây trên đế hai bậc: thân vuông có trụ ốp bốn góc, cửa chính nhô ra có vòm nhọn, ba mặt còn lại là cửa giả; ba tầng mái thu nhỏ dần, mỗi tầng có bốn tháp con ở góc, đỉnh là chóp đá. Không tượng.
    ve: (P, o) => {
      BOX(P, 5.8, 0.5, 5.8, 0, 0.25, 0, VN.gachDam); BOX(P, 5.0, 0.5, 5.0, 0, 0.75, 0, VN.gach)
      BOX(P, 4.0, 4.2, 4.0, 0, 3.1, 0, VN.gach)
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) BOX(P, 0.7, 4.2, 0.7, sx * 1.8, 3.1, sz * 1.8, VN.gachDam)
      BOX(P, 4.8, 0.3, 4.8, 0, 5.35, 0, VN.gachDam); BOX(P, 4.4, 0.25, 4.4, 0, 5.62, 0, VN.gachSang)
      let w = 3.3, y = 5.75
      for (const [i, h] of [1.5, 1.2, 0.9].entries()) {
        BOX(P, w, h, w, 0, y + h / 2, 0, i % 2 ? VN.gachSang : VN.gach); BOX(P, w + 0.5, 0.22, w + 0.5, 0, y + h + 0.11, 0, VN.gachDam)
        if (i < 2) for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const r = w / 2 + 0.28; BOX(P, 0.45, 0.6, 0.45, sx * r, y + 0.3, sz * r, VN.gach); chop(P, sx * r, y + 0.6, sz * r, 0.28, 0.5, VN.gachDam) }
        y += h + 0.22; w *= 0.72
      }
      chop(P, 0, y, 0, w / 2 + 0.05, 1.5, MAU.da[2]); HAT(P, 0.18, 0, y + 1.6, 0, MAU.da[3], 1, 1.6, 1)
      BOX(P, 2.3, 1.0, 1.0, 0, 0.5, 2.9, VN.gachDam); BOX(P, 1.6, 0.66, 0.4, 0, 0.33, 3.6, VN.gach); BOX(P, 1.6, 0.33, 0.4, 0, 0.165, 4.0, VN.gach)
      BOX(P, 1.9, 3.0, 1.1, 0, 2.5, 2.5, VN.gachSang); chop(P, 0, 4.0, 2.5, 1.05, 1.5, VN.gachDam, 0.6); cuaVom(P, 0, 1.0, 3.06, 0.9, 1.6, VN.toi)
      for (const [ry, x, z] of [[Math.PI / 2, 2.06, 0], [-Math.PI / 2, -2.06, 0], [Math.PI, 0, -2.06]]) {
        const sx = Math.sin(ry), cz = Math.cos(ry), ngang = Math.abs(sx) > 0.5
        BOX(P, 1.5, 2.6, 0.3, x, 2.3, z, VN.gachSang, ry); cuaVom(P, x + sx * 0.16, 1.0, z + cz * 0.16, 0.8, 1.5, toi(VN.gach, 0.3), ry)
        chop(P, x, 3.6, z, ngang ? 0.2 : 0.8, 1.0, VN.gachDam, ngang ? 0.8 : 0.2)
      }
      for (const [x, yy, z] of [[1.9, 5.76, -1.6], [-1.5, 5.76, 1.9], [1.2, 7.48, 1.5], [-2.3, 1.02, -2.2]]) HAT(P, 0.24, x, yy + 0.1, z, o.pick(MAU.la), 1, 1.1, 1)
      for (const [x, z, r] of [[3.4, 1.2, 0.5], [-3.5, 2.0, 1.1], [3.2, -2.6, 2.0]]) BOX(P, 0.5, 0.22, 0.26, x, 0.11, z, VN.gach, r)
    },
  },
  {
    ma: 'vn-thap-giua-ho', ten: 'Tháp nhỏ giữa hồ', nhom: 'cong-trinh', rong: 9, sau: 9, nganSach: 1200,
    chan: [[-4.0, 4.0, -4.0, 4.0]],
    diem: [{ x: 0, z: 5.0, nhan: 'Ngắm tháp giữa hồ' }],
    // gò đất cỏ tròn kè đá nổi giữa hồ (đặt trên ô mặt nước); trên gò là tháp ba tầng xây gạch quét vôi đã ngả màu: tầng dưới có dãy cửa vòm, tầng giữa nhỏ hơn, tầng trên có cửa sổ tròn và mái đá bốn góc vểnh; quanh tháp có bụi cây
    ve: (P, o) => {
      const V = VN.voiCu, T = '#4a4458'
      CYL(P, 3.8, 4.1, 0.45, 0, 0.225, 0, MAU.da[1], 10); CYL(P, 3.5, 3.75, 0.22, 0, 0.56, 0, MAU.co[0], 10)
      BOX(P, 4.2, 0.3, 3.3, 0, 0.82, 0, MAU.da[2])
      BOX(P, 3.5, 1.9, 2.6, 0, 1.92, 0, V)
      for (const x of [-1.1, 0, 1.1]) for (const s of [-1, 1]) cuaVom(P, x, 1.05, s * 1.31, 0.6, 1.0, T, s > 0 ? 0 : Math.PI)
      for (const z of [-0.6, 0.6]) for (const s of [-1, 1]) cuaVom(P, s * 1.76, 1.05, z, 0.6, 1.0, T, s * Math.PI / 2)
      BOX(P, 3.9, 0.2, 3.0, 0, 2.97, 0, MAU.da[2])
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) BOX(P, 0.3, 0.45, 0.3, sx * 1.75, 3.29, sz * 1.3, V)
      BOX(P, 2.5, 1.5, 1.8, 0, 3.82, 0, V)
      for (const x of [-0.55, 0.55]) for (const s of [-1, 1]) cuaVom(P, x, 3.2, s * 0.91, 0.5, 0.75, T, s > 0 ? 0 : Math.PI)
      for (const s of [-1, 1]) cuaVom(P, s * 1.26, 3.2, 0, 0.5, 0.75, T, s * Math.PI / 2)
      BOX(P, 2.9, 0.18, 2.2, 0, 4.66, 0, MAU.da[2])
      BOX(P, 1.5, 1.0, 1.1, 0, 5.25, 0, V)
      DIA_DUNG(P, 0.28, 0, 5.3, 0.56, T, 8); DIA_DUNG(P, 0.28, 0, 5.3, -0.56, T, 8, Math.PI)
      maiCong(P, 0, 5.75, 0, 1.3, 1.05, 0.7, { venh: 0.4, dao: 0.4, k: 1, noc: 0.4, mau: [MAU.da[1], MAU.da[2], MAU.da[1]], diem: MAU.da[0], duoi: MAU.da[0], daoMau: MAU.da[0] })
      for (const [x, z, r] of [[-2.9, 1.2, 0.6], [2.8, -1.4, 0.7], [2.6, 1.9, 0.5]]) BALL(P, r, x, 0.67 + r * 0.6, z, o.pick(MAU.la), 1.1, 0.8, 1)
      THANH(P, [-2.6, 0.6, -1.7], [-3.0, 2.3, -2.0], 0.16, GO[1]); BALL(P, 0.9, -3.05, 2.8, -2.05, MAU.la[1], 1.1, 0.8, 1); BALL(P, 0.6, -2.3, 2.5, -1.5, MAU.la[2], 1.1, 0.8, 1)
      for (const [x, z] of [[1.2, 3.0], [-0.8, -3.1]]) HAT(P, 0.3, x, 0.7, z, MAU.da[2], 1.2, 0.7, 1)
    },
  },
  {
    ma: 'vn-cho-que', ten: 'Chợ quê mái lá', nhom: 'cong-trinh', rong: 15, sau: 11, nganSach: 1200,
    chan: [[-5.9, -1.3, -3.5, -0.9], [1.1, 5.7, -3.9, -1.2], [-3.0, 1.6, 2.0, 4.4]],
    diem: [{ x: -3.6, z: 0.2, nhan: 'Mua rau quả' }, { x: 3.4, z: -0.2, nhan: 'Mua đồ gốm' }, { x: -0.7, z: 5.4, nhan: 'Ăn quà chợ' }, { x: 4.8, z: 3.6, nhan: 'Dạo chợ quê' }],
    // ba lều chợ mái lá trên cọc tre quây quanh một khoảng sân đất: sạp rau quả (thúng, mẹt), sạp đồ gốm (bình, chum, chồng nón lá), hàng quà (nồi, bát, ghế đẩu); ngoài sân có lồng gà đan tre, bó mía, mẹt hàng
    ve: (P, o) => {
      DA_GIAC(P, [[-7.0, -4.4], [-2.0, -4.9], [6.6, -4.6], [7.2, 0.5], [6.4, 4.8], [-1.0, 5.2], [-6.8, 4.2]], 0.03, '#dcbf94')
      const L = [[-3.6, -2.3, 0.1], [3.4, -2.6, -0.14], [-0.7, 3.1, 0.04]]
      for (const [x, z, ry] of L) datMon(P, LEU_CHO, x, z, o, ry)
      const dat = (k, lx, lz) => { const [x, z, ry] = L[k], c = Math.cos(ry), s = Math.sin(ry); return [x + lx * c + lz * s, z - lx * s + lz * c] }
      let p = dat(0, -1.0, 0.7); thung(P, p[0], 0.6, p[1], 0.5, MAU.la[2])
      for (const [dx, dz, c] of [[-0.15, 0.1, MAU.la[1]], [0.15, -0.1, MAU.la[3]], [0, 0.2, MAU.tuoi[8]]]) HAT(P, 0.17, p[0] + dx, 0.92, p[1] + dz, c, 1, 0.8, 1)
      p = dat(0, 0.25, 0.7); thung(P, p[0], 0.6, p[1], 0.5, MAU.kem)
      for (const [dx, dz, c] of [[-0.15, 0.1, MAU.tuoi[5]], [0.15, -0.1, MAU.tuoi[1]], [0, 0.2, MAU.tuoi[5]]]) HAT(P, 0.17, p[0] + dx, 0.92, p[1] + dz, c)
      p = dat(0, 1.3, 0.7); for (const [dx, dz, dy] of [[-0.16, 0, 0], [0.16, 0, 0], [0, 0.26, 0], [0, 0.08, 0.24]]) HAT(P, 0.19, p[0] + dx, 0.76 + dy, p[1] + dz, o.pick([MAU.tuoi[1], MAU.tuoi[7], MAU.vang]))
      for (const [lx, lz, s, c] of [[-1.15, 0.6, 1.0, VN.gom], [-0.35, 0.85, 0.8, VN.gomSang], [0.5, 0.55, 1.1, VN.sanh], [1.3, 0.75, 0.9, VN.men]]) { p = dat(1, lx, lz); binh(P, p[0], 0.6, p[1], s, c) }
      p = dat(1, -1.7, 2.3); chum(P, p[0], 0.03, p[1], 0.75, VN.gom)
      p = dat(1, 1.5, 2.3); for (let i = 0; i < 3; i++) nonLa(P, p[0], 0.03 + i * 0.11, p[1], 0.45, i % 2 ? VN.nonDam : VN.non)
      p = dat(2, -0.9, 0.65); CYL(P, 0.38, 0.3, 0.42, p[0], 0.81, p[1], VN.sanh, 7); DIA(P, 0.34, p[0], 1.03, p[1], MAU.kem, 7)
      for (const lx of [0, 0.4, 0.8]) { p = dat(2, lx, 0.8); COT(P, 0.07, 0.1, p[0], 0.6, p[1], MAU.kem, 5, 0.13) }
      for (const lx of [-0.9, 0.5]) { p = dat(2, lx, 1.95); BOX(P, 0.42, 0.07, 0.42, p[0], 0.3, p[1], GO[3]); BOX(P, 0.28, 0.27, 0.28, p[0], 0.135, p[1], GO[1]) }
      VOM(P, 0.62, 4.9, 0.03, 2.4, VN.tre, 6, 1.0); DIA(P, 0.2, 4.9, 0.66, 2.4, VN.treDam, 6)
      for (let i = 0; i < 4; i++) THANH(P, [5.6 + i * 0.12, 0, -0.6 + i * 0.1], [5.25 + i * 0.1, 2.3, -1.3], 0.07, i % 2 ? '#8a6a9a' : '#9b7aa8', 3)
      for (const [x, z, c] of [[1.9, 0.9, MAU.tuoi[5]], [0.6, 0.2, MAU.la[2]]]) { DIA(P, 0.55, x, 0.05, z, VN.tre, 8); for (let i = 0; i < 3; i++) HAT(P, 0.16, x + Math.cos(i * 2.1) * 0.22, 0.17, z + Math.sin(i * 2.1) * 0.22, c) }
    },
  },
  {
    ma: 'vn-lo-gom', ten: 'Lò gốm', nhom: 'cong-trinh', rong: 13, sau: 10, nganSach: 1200,
    chan: [[-5.6, 5.3, -4.4, -0.7], [1.6, 5.6, 0.7, 3.3]],
    diem: [{ x: -6.3, z: -2.5, nhan: 'Đốt lò gốm' }, { x: 0.9, z: 4.9, nhan: 'Nặn gốm' }, { x: -3.2, z: 3.6, nhan: 'Xem đồ gốm' }],
    // lò bầu xây gạch: ba bầu lò nối nhau to dần về phía ống khói, cửa lò vòm có lửa hồng ở đầu thấp, ống khói gạch ở đầu cao; lán mái lá che kệ phơi gốm mộc; ngoài sân là bàn xoay có bình đang nặn, chum, bình đã nung và đống củi
    ve: (P, o) => {
      const z0 = -2.5, dat = '#b9a48e'
      BOX(P, 9.2, 0.4, 3.6, -1.0, 0.2, z0, VN.gachDam)
      VOM(P, 1.5, -3.7, 0.4, z0, VN.gach, 8, 0.95, 1.12, 1); VOM(P, 1.75, -1.1, 0.4, z0, VN.gachSang, 8, 1.0, 1.1, 0.98); VOM(P, 1.95, 1.7, 0.4, z0, VN.gach, 8, 1.05, 1.08, 0.9)
      BOX(P, 0.7, 1.7, 2.2, -5.25, 1.25, z0, VN.gachDam)
      cuaVom(P, -5.62, 0.4, z0, 0.9, 0.7, VN.toi, -Math.PI / 2); DIA_DUNG(P, 0.3, -5.68, 0.85, z0, '#ff9a3c', 6, -Math.PI / 2); DIA_DUNG(P, 0.16, -5.7, 0.8, z0, MAU.denVang, 6, -Math.PI / 2)
      BOX(P, 1.7, 1.3, 1.7, 4.4, 0.65, z0, VN.gach); COT(P, 0.7, 4.2, 4.4, 1.3, z0, VN.gachDam, 6, 0.48); COT(P, 0.56, 0.3, 4.4, 5.5, z0, VN.toi, 6, 0.5); DIA(P, 0.42, 4.4, 5.7, z0, VN.toi, 6)
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) THANH(P, [3.6 + sx * 1.9, 0, 1.9 + sz * 1.1], [3.6 + sx * 1.9, 2.6, 1.9 + sz * 1.1], 0.1, GO[1], 3)
      MAI(P, 3.6, 2.6, 1.9, [[2.4, 1.45, 0, 0]], [1.7, 1.1], VN.la, { k: 1, day: 0.2, diem: VN.laToi })
      CYL(P, 0.5, 0.5, 0.12, 0.9, 0.5, 3.5, GO[2], 8); CYL(P, 0.12, 0.2, 0.44, 0.9, 0.22, 3.5, GO[0], 5); binh(P, 0.9, 0.56, 3.5, 0.8, dat)
      BOX(P, 0.4, 0.3, 0.4, 0.9, 0.15, 4.3, GO[1]); HAT(P, 0.34, 1.75, 0.16, 3.9, dat, 1.2, 0.6, 1)
      BOX(P, 2.4, 0.08, 0.6, 3.6, 0.7, 2.95, GO[3]); BOX(P, 2.4, 0.08, 0.6, 3.6, 1.4, 2.95, GO[3]); for (const sx of [-1, 1]) BOX(P, 0.1, 1.5, 0.6, 3.6 + sx * 1.2, 0.75, 2.95, GO[1])
      for (let i = 0; i < 4; i++) { binh(P, 2.7 + i * 0.6, 0.74, 2.95, 0.55, dat); if (i < 3) binh(P, 3.0 + i * 0.6, 1.44, 2.95, 0.5, dat) }
      for (const x of [-2.4, 0.3]) BOX(P, 0.5, 1.0, 0.5, x, 0.9, z0 + 1.7, VN.gachDam)
      chum(P, -3.6, 0, 1.4, 1.0, VN.gom); chum(P, -2.2, 0, 2.4, 0.8, VN.sanh); binh(P, -1.0, 0, 1.5, 1.3, VN.gomSang); binh(P, -0.3, 0, 2.7, 1.1, VN.gom); binh(P, -4.7, 0, 2.6, 1.2, VN.men)
      for (let i = 0; i < 6; i++) TRUN(P, 0.17, 1.5, -4.4, 0.17 + (i > 2 ? 0.3 : 0), -0.45 + (i % 3) * 0.35 + (i > 2 ? 0.17 : 0), o.pick([GO[1], GO[2], GO[3]]), 5, 'x')
    },
  },

  // ═════════════ ĐỒ LẺ (12) ═════════════
  {
    ma: 'vn-cay-da-gieng', ten: 'Cây đa bên giếng nước', nhom: 'do-le', rong: 12, sau: 9,
    chan: [[-2.9, 0.1, -1.8, 1.2], [2.4, 4.8, 0, 2.4]], diem: [{ x: 3.6, z: 3.6, nhan: 'Múc nước giếng' }, { x: -1.4, z: 2.4, nhan: 'Ngồi dưới gốc đa' }],
    // cây đa: gốc bè, thân to, hai cành lớn, ba rễ phụ thả từ cành xuống đất, tán rộng năm cụm; giếng gạch tròn có nước, gàu gỗ trên thành giếng, bậc đá
    ve: (P, o) => {
      const tx = -1.4, tz = -0.3, gx = 3.6, gz = 1.2
      COT(P, 1.5, 1.0, tx, 0, tz, GO[0], 7, 0.85); COT(P, 0.85, 3.0, tx, 1.0, tz, GO[1], 7, 0.7)
      GAI(P, [tx + 0.3, 3.5, tz], [tx + 3.0, 5.6, tz + 0.4], 0.5, GO[1], 4); GAI(P, [tx - 0.3, 3.5, tz], [tx - 2.6, 5.4, tz + 0.2], 0.45, GO[1], 4)
      for (const [x, z] of [[tx + 1.9, tz + 0.5], [tx - 1.7, tz + 0.6], [tx + 0.9, tz - 1.1]]) THANH(P, [x, 0, z], [x + 0.1, 4.5, z], 0.13, GO[2], 3)
      for (const [x, y, z, r] of [[tx, 6.2, tz, 2.5], [tx + 2.3, 5.6, tz + 0.4, 1.9], [tx - 2.2, 5.5, tz + 0.3, 1.9], [tx + 0.5, 5.4, tz - 1.8, 1.8], [tx + 0.3, 5.2, tz + 1.9, 1.7]]) BALL(P, r, x, y, z, o.pick(MAU.la), 1.15, 0.72, 1.1)
      VANH(P, 1.15, 0.85, 0.8, gx, 0, gz, VN.gach, 8); DIA(P, 0.86, gx, 0.5, gz, MAU.nuoc[0], 8)
      COT(P, 0.2, 0.36, gx, 0.8, gz + 1.0, GO[3], 5, 0.27); BOX(P, 1.3, 0.16, 0.7, gx, 0.08, gz + 1.55, MAU.da[2])
    },
  },
  {
    ma: 'vn-luy-tre', ten: 'Luỹ tre', nhom: 'do-le', rong: 9, sau: 5, ghep: 'TP',
    chan: [[-3, 3, -0.5, 0.5]],
    // đoạn luỹ tre dài 6 ghép nối theo trục x: bảy thân tre cao 4,4–5,8 mọc trên bờ đất cỏ, mỗi thân hai đốt gãy khúc cho ngọn ngả ra, ba chùm lá nhọn chĩa ngang. Gốc tre nằm trong x từ −3 đến 3, lá chờm sang đoạn bên cạnh.
    ve: (P, o) => {
      BOX(P, O_DAT, 0.3, 1.0, 0, 0.15, 0, MAU.co[3])
      for (let i = 0; i < 7; i++) {
        const x = -2.5 + i * 0.83 + rnd(o, -0.1, 0.1), z = rnd(o, -0.3, 0.3), h = rnd(o, 4.4, 5.8), nx = rnd(o, -0.35, 0.35), nz = rnd(o, -0.45, 0.45)
        const m = [x + nx * 0.4, h * 0.6, z + nz * 0.4], d = [x + nx * 1.9, h, z + nz * 1.9], col = [VN.tre, VN.treDam, VN.treXanh][i % 3]
        THANH(P, [x, 0.2, z], m, 0.14, col, 3); THANH(P, m, d, 0.1, col, 3)
        for (let j = 0; j < 3; j++) {
          const t = 0.12 + j * 0.42, px = m[0] + (d[0] - m[0]) * t, py = m[1] + (d[1] - m[1]) * t, pz = m[2] + (d[2] - m[2]) * t, s = (i + j) % 2 ? 1 : -1
          GAI(P, [px, py, pz], [px + s * rnd(o, 0.8, 1.2), py + (j === 2 ? rnd(o, 0.3, 0.7) : -rnd(o, 0.1, 0.5)), pz + rnd(o, -0.6, 0.6)], 0.22, o.pick(VN.laTre), 3)
        }
      }
    },
  },
  {
    ma: 'vn-cau-tre', ten: 'Cầu tre có tay vịn', nhom: 'do-le', rong: 7, sau: 3, cao: 0.9,
    chan: [[-2.6, -2.4, -0.8, -0.45], [-2.6, -2.4, 0.45, 0.8], [2.4, 2.6, -0.8, -0.45], [2.4, 2.6, 0.45, 0.8]],
    loiDi: [[-3, 3, -0.45, 0.45]], diem: [{ x: -3.7, z: 0, nhan: 'Qua cầu tre' }, { x: 3.7, z: 0, nhan: 'Qua cầu tre' }],
    // cầu tre dài 6 chạy dọc trục x: mặt cầu là giát tre cong vồng (hai đầu cao 0,25, giữa cao 0,9), hai bên có tay vịn, bốn cặp cọc tre cắm xiên
    ve: (P) => {
      const yc = (x) => 0.25 + 0.65 * (1 - (x / 3) ** 2), C = [-2.5, -0.85, 0.85, 2.5]
      for (let i = 0; i < 6; i++) { const x0 = -3 + i, x1 = x0 + 1; HOPX(P, 1.04, 0.08, 0.9, x0 + 0.5, (yc(x0) + yc(x1)) / 2 - 0.04, 0, i % 2 ? VN.tre : VN.treDam, 0, Math.atan2(yc(x1) - yc(x0), 1)) }
      for (const x of C) for (const s of [-1, 1]) THANH(P, [x, 0, s * 0.78], [x, yc(x) + 1.0, s * 0.5], 0.1, VN.treDam, 3)
      for (const s of [-1, 1]) {
        for (let i = 0; i < 3; i++) THANH(P, [C[i], yc(C[i]) + 0.92, s * 0.5], [C[i + 1], yc(C[i + 1]) + 0.92, s * 0.5], 0.08, VN.tre, 3)
        for (const d of [-1, 1]) THANH(P, [d * 2.5, yc(2.5) + 0.92, s * 0.5], [d * 3, yc(3) + 0.8, s * 0.5], 0.08, VN.tre, 3)
      }
    },
  },
  {
    ma: 'vn-coi-gia-gao', ten: 'Cối giã gạo', nhom: 'do-le', rong: 5, sau: 4,
    chan: [[-2.1, 2.1, -0.7, 0.7]], diem: [{ x: -2.0, z: 1.4, nhan: 'Đạp cối giã gạo' }],
    // cối đá, chày gỗ gắn ở đầu một cần dài bập bênh trên hai trụ, đầu kia là chỗ đạp chân có thanh vịn; cạnh cối có nia thóc
    ve: (P) => {
      COT(P, 0.48, 0.5, 1.4, 0, 0, MAU.da[1], 7, 0.62); DIA(P, 0.62, 1.4, 0.5, 0, MAU.da[2], 7); DIA(P, 0.44, 1.4, 0.51, 0, MAU.da[0], 7); DIA(P, 0.3, 1.4, 0.52, 0, MAU.kem, 6)
      for (const s of [-1, 1]) BOX(P, 0.16, 0.9, 0.16, -0.3, 0.45, s * 0.28, GO[1])
      BOX(P, 0.1, 0.1, 0.8, -0.3, 0.8, 0, GO[0])
      HOPX(P, 3.4, 0.16, 0.22, -0.25, 0.86, 0, GO[2], 0, 0.209); CYL(P, 0.12, 0.16, 0.75, 1.4, 0.85, 0, GO[1], 5)
      BOX(P, 0.5, 0.1, 0.5, -1.95, 0.05, 0, GO[3])
      for (const s of [-1, 1]) THANH(P, [-1.3, 0, s * 0.62], [-1.3, 1.5, s * 0.62], 0.09, VN.treDam, 3)
      THANH(P, [-1.3, 1.45, -0.7], [-1.3, 1.45, 0.7], 0.08, VN.tre, 3)
      COT(P, 0.55, 0.07, 0.4, 0, 1.25, VN.treDam, 8, 0.58); DIA(P, 0.54, 0.4, 0.06, 1.25, nhat(VN.lua, 0.25), 8)
    },
  },
  {
    ma: 'vn-chum-vai', ten: 'Chum và vại', nhom: 'do-le', rong: 4, sau: 3,
    chan: [[-1.5, 1.5, -0.8, 0.7]], diem: [{ x: 0, z: 1.5, nhan: 'Múc nước mưa' }],
    // chum sành to hứng nước mưa có gáo dừa gác trên miệng, vại thấp đậy nắp gỗ, một hũ nhỏ; kê trên nền gạch
    ve: (P) => {
      BOX(P, 3.0, 0.1, 1.5, 0, 0.05, -0.05, VN.gachSan)
      chum(P, -0.75, 0.1, -0.15, 1.15, VN.gom, MAU.nuoc[0])
      COT(P, 0.34, 0.3, 0.55, 0.1, -0.2, VN.sanh, 7, 0.5); COT(P, 0.5, 0.4, 0.55, 0.4, -0.2, VN.sanh, 7, 0.46); DIA(P, 0.5, 0.55, 0.81, -0.2, GO[3], 7); HAT(P, 0.09, 0.55, 0.87, -0.2, GO[1])
      COT(P, 0.16, 0.22, 1.25, 0.1, 0.35, VN.gomDam, 6, 0.26); COT(P, 0.26, 0.2, 1.25, 0.32, 0.35, VN.gomDam, 6, 0.14); DIA(P, 0.14, 1.25, 0.52, 0.35, VN.toi, 6)
      HAT(P, 0.15, -0.55, 1.4, 0.1, GO[1], 1, 0.7, 1); THANH(P, [-0.55, 1.4, 0.1], [0.05, 1.5, 0.35], 0.04, GO[3], 3)
    },
  },
  {
    ma: 'vn-thuyen-thung', ten: 'Thuyền thúng', nhom: 'do-le', rong: 4, sau: 4,
    chan: [[-1.25, 1.25, -1.25, 1.25]], diem: [{ x: 0, z: 2.0, nhan: 'Ngồi thuyền thúng' }],
    // thúng tre tròn đường kính 2,5 đặt trên bãi cát hoặc trên mặt nước: thành dày, lòng thúng, ván ngồi, mái chèo, cuộn dây, nón lá
    ve: (P) => {
      COT(P, 0.7, 0.24, 0, 0, 0, VN.treDam, 8, 1.2); VANH(P, 1.25, 1.1, 0.4, 0, 0.24, 0, VN.tre, 8); DIA(P, 1.11, 0, 0.3, 0, nhat(VN.tre, 0.3), 8)
      BOX(P, 0.26, 0.05, 2.1, 0.35, 0.52, 0, GO[3])
      THANH(P, [-0.95, 0.45, -0.4], [0.95, 0.9, 0.85], 0.07, GO[2]); HOPX(P, 0.5, 0.04, 0.22, -1.0, 0.44, -0.43, GO[3], 0, 0.2, -0.55)
      VONG(P, 0.28, 0.07, -0.45, 0.37, 0.5, MAU.kem, 6, true); nonLa(P, -0.4, 0.31, -0.5, 0.4)
    },
  },
  {
    ma: 'vn-thuyen-nan', ten: 'Thuyền nan', nhom: 'do-le', rong: 6, sau: 3,
    chan: [[-2.4, 2.4, -0.65, 0.65]], diem: [{ x: 0, z: 1.5, nhan: 'Lên thuyền' }],
    // thuyền đan nan tre dài 5, hai mũi vểnh, lòng thuyền sáng màu; giữa thuyền có mui lá cong, hai ván ngồi, mái chèo, sào tre, giỏ cá, nón lá ở mũi
    ve: (P) => {
      const X = [-1.5, 0, 1.5], HW = [0.48, 0.64, 0.48], GY = [0.52, 0.42, 0.52], KY = [0.1, 0, 0.1], T0 = [-2.5, 0.85, 0], T4 = [2.5, 0.85, 0]
      const L = X.map((x, i) => [x, GY[i], -HW[i]]), K = X.map((x, i) => [x, KY[i], 0]), R = X.map((x, i) => [x, GY[i], HW[i]])
      const C = [0, 0.7, 0], ngoai = [], trong = [], them = (a, b, c) => { tg(ngoai, a, b, c, C); tg(trong, a, b, c, C, -1) }
      them(T0, L[0], K[0]); them(T0, K[0], R[0]); them(L[2], T4, K[2]); them(K[2], T4, R[2])
      for (let i = 0; i < 2; i++) { them(L[i], L[i + 1], K[i + 1]); them(L[i], K[i + 1], K[i]); them(K[i], K[i + 1], R[i + 1]); them(K[i], R[i + 1], R[i]) }
      LUOI(P, ngoai, VN.treDam); LUOI(P, trong, VN.tre)
      BOX(P, 0.22, 0.05, 0.95, -1.05, 0.38, 0, GO[3]); BOX(P, 0.22, 0.05, 0.95, 1.15, 0.38, 0, GO[3])
      const cg = [[-0.62, 0.42], [-0.5, 0.95], [0, 1.2], [0.5, 0.95], [0.62, 0.42]], vm = [], vt = [], Cm = [0.1, 0.4, 0]
      for (let i = 0; i < 4; i++) {
        const [z0, y0] = cg[i], [z1, y1] = cg[i + 1], a = [-0.6, y0, z0], b = [0.75, y0, z0], c = [0.75, y1, z1], d = [-0.6, y1, z1]
        tg(vm, a, b, c, Cm); tg(vm, a, c, d, Cm); tg(vt, a, b, c, Cm, -1); tg(vt, a, c, d, Cm, -1)
      }
      LUOI(P, vm, VN.la); LUOI(P, vt, VN.laDam)
      THANH(P, [0.5, 0.56, 0.56], [2.2, 0.98, 0.74], 0.06, GO[2]); HOPX(P, 0.5, 0.03, 0.2, 2.35, 1.02, 0.76, GO[3], 0, 0.24)
      THANH(P, [-2.3, 0.86, -0.15], [0.3, 0.6, -0.56], 0.05, VN.tre, 3)
      COT(P, 0.16, 0.26, 1.6, 0.16, 0, VN.treDam, 5, 0.1); nonLa(P, -1.75, 0.6, 0, 0.34)
    },
  },
  {
    ma: 'vn-sao-phoi-non', ten: 'Sào phơi nón lá', nhom: 'do-le', rong: 5, sau: 4,
    chan: [[-1.8, 1.8, -0.5, 0.5]], diem: [{ x: 0, z: 2.2, nhan: 'Chọn nón lá' }],
    // sào tre gác trên hai chạc bắt chéo, bốn chiếc nón lá treo nghiêng trên sào; dưới đất có chồng ba chiếc nón, mấy tàu lá nón đang phơi và một ghế đẩu
    ve: (P) => {
      for (const x of [-1.7, 1.7]) { THANH(P, [x, 0, -0.5], [x, 1.75, 0.35], 0.09, VN.treDam, 3); THANH(P, [x, 0, 0.5], [x, 1.75, -0.35], 0.09, VN.treDam, 3) }
      THANH(P, [-2.05, 1.12, 0], [2.05, 1.12, 0], 0.08, VN.tre, 3)
      for (const [i, x] of [-1.1, -0.35, 0.4, 1.15].entries()) GAI(P, [x, 0.98, 0.1], [x, 1.18, 0.3], 0.45, i % 2 ? VN.nonDam : VN.non, 8)
      for (let i = 0; i < 3; i++) nonLa(P, 0.95, i * 0.11, 1.25, 0.45, i % 2 ? VN.nonDam : VN.non)
      for (let i = 0; i < 3; i++) TAM(P, 1.1, 0.17, -1.0, 0.02, 0.95 + i * 0.27, VN.non, 0.25 * (i - 1))
      BOX(P, 0.42, 0.07, 0.42, -0.1, 0.3, 1.5, GO[3]); BOX(P, 0.28, 0.27, 0.28, -0.1, 0.135, 1.5, GO[1])
    },
  },
  {
    ma: 'vn-cay-neu', ten: 'Cây nêu', nhom: 'do-le', rong: 3, sau: 3,
    chan: [[-0.6, 0.6, -0.6, 0.6]], diem: [{ x: 0, z: 1.6, nhan: 'Ngắm cây nêu' }],
    // thân tre cao 7,6 dựng trên bệ gạch, ngọn còn chùm lá; dưới ngọn treo một vòng tre, quanh vòng treo khánh đất và đèn lồng nhỏ. Không cờ, không chữ.
    ve: (P, o) => {
      const em = MAU_EM(o), vx = 0.2, vy = 6.3
      CYL(P, 0.5, 0.62, 0.36, 0, 0.18, 0, VN.gach, 7)
      THANH(P, [0, 0.3, 0], [0.25, 7.6, 0], 0.16, VN.tre, 5)
      for (const [dx, dz] of [[0.9, 0.2], [-0.6, 0.5], [0.3, -0.8], [-0.2, 0.9]]) GAI(P, [0.25, 7.5, 0], [0.25 + dx, 7.95, dz], 0.16, o.pick(VN.laTre), 3)
      HAT(P, 0.3, 0.25, 7.75, 0, VN.treXanh, 1, 1.4, 1)
      VONG(P, 0.8, 0.045, vx, vy, 0, VN.treDam, 8, true)
      for (const a of [0.5, 2.6, 4.7]) THANH(P, [vx + Math.cos(a) * 0.8, vy, Math.sin(a) * 0.8], [vx + 0.03, vy + 0.75, 0], 0.035, MAU.kem, 3)
      for (let i = 0; i < 5; i++) {
        const a = i / 5 * TAU + 0.3, x = vx + Math.cos(a) * 0.8, z = Math.sin(a) * 0.8
        THANH(P, [x, vy, z], [x, vy - 0.4, z], 0.03, MAU.kem, 3); HAT(P, 0.17, x, vy - 0.55, z, i % 2 ? em : MAU.vang, 1, 1.2, 1)
      }
    },
  },
  {
    ma: 'vn-trong-hoi', ten: 'Trống hội trên giá', nhom: 'do-le', rong: 4, sau: 3,
    chan: [[-1.2, 1.2, -0.8, 0.8]], diem: [{ x: 0, z: 1.7, nhan: 'Đánh trống hội' }],
    // trống cái thân đỏ, mặt da quay về phía trước, treo trên giá gỗ hai chân chữ A; hai dùi trống gác bên giá
    ve: (P, o) => {
      const y = 1.5
      TRUN(P, 0.9, 0.5, 0, y, 0.25, VN.son, 8, 'z', true, 0.78); TRUN(P, 0.78, 0.5, 0, y, -0.25, VN.son, 8, 'z', true, 0.9)
      DIA_DUNG(P, 0.77, 0, y, 0.5, VN.voi, 8); DIA_DUNG(P, 0.77, 0, y, -0.5, VN.voi, 8, Math.PI)
      for (const s of [-1, 1]) {
        THANH(P, [s * 1.1, 0, -0.7], [s * 1.02, 2.7, 0], 0.13, GO[1]); THANH(P, [s * 1.1, 0, 0.7], [s * 1.02, 2.7, 0], 0.13, GO[1])
        BOX(P, 0.14, 0.12, 1.6, s * 1.1, 0.06, 0, GO[0]); THANH(P, [s * 0.45, 2.66, 0], [s * 0.45, y + 0.8, 0], 0.04, MAU.kem, 3)
      }
      BOX(P, 2.5, 0.14, 0.16, 0, 2.7, 0, GO[1]); HAT(P, 0.16, 0, 2.86, 0, MAU_EM(o), 1.6, 0.8, 0.8)
      for (const s of [-1, 1]) { THANH(P, [s * 1.3, 0, 0.55], [s * 1.18, 1.0, 0.2], 0.05, GO[3]); HAT(P, 0.1, s * 1.18, 1.05, 0.2, VN.son) }
    },
  },
  {
    ma: 'vn-ban-nuoc-che', ten: 'Bàn nước chè', nhom: 'do-le', rong: 4, sau: 4,
    chan: [[-1.1, 1.1, -0.6, 0.6]], ngoi: [[-0.6, 0.36, 1.2], [0.8, 0.36, 1.25]], diem: [{ x: 0, z: 2.0, nhan: 'Uống nước chè' }],
    // chõng tre thấp, trên có khay gỗ, ấm tích có quai xách, ba chén, một phích nước; hai ghế đẩu phía trước, điếu cày dựng cạnh chõng
    ve: (P, o) => {
      BOX(P, 2.2, 0.1, 1.2, 0, 0.5, 0, VN.tre)
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) BOX(P, 0.1, 0.45, 0.1, sx * 1.0, 0.225, sz * 0.5, VN.treDam)
      BOX(P, 0.9, 0.04, 0.55, -0.35, 0.57, 0, GO[2])
      BALL(P, 0.2, -0.55, 0.78, -0.02, MAU.kem, 1, 0.95, 1); GAI(P, [-0.4, 0.8, -0.02], [-0.2, 0.93, -0.02], 0.05, MAU.kem, 3); HAT(P, 0.06, -0.55, 0.99, -0.02, VN.men)
      VONG(P, 0.15, 0.02, -0.55, 1.0, -0.02, VN.treDam, 4)
      for (const [x, z] of [[-0.2, 0.15], [0, -0.1], [-0.15, -0.2]]) COT(P, 0.06, 0.09, x, 0.59, z, MAU.kem, 5, 0.09)
      CYL(P, 0.13, 0.13, 0.42, 0.7, 0.76, -0.25, MAU_EM(o), 6)
      BOX(P, 0.45, 0.08, 0.45, -0.6, 0.32, 1.2, GO[3]); BOX(P, 0.3, 0.28, 0.3, -0.6, 0.14, 1.2, GO[1])
      BOX(P, 0.45, 0.08, 0.45, 0.8, 0.32, 1.25, GO[3]); BOX(P, 0.3, 0.28, 0.3, 0.8, 0.14, 1.25, GO[1])
      THANH(P, [1.3, 0, 0.5], [1.14, 0.95, 0.6], 0.09, VN.tre, 4)
    },
  },
  {
    ma: 'vn-ganh-hang-rong', ten: 'Gánh hàng rong', nhom: 'do-le', rong: 4, sau: 3,
    chan: [[-1.7, 1.7, -0.6, 0.6]], diem: [{ x: 0, z: 1.5, nhan: 'Mua hàng rong' }],
    // đôi quang gánh đặt xuống đất: hai thúng tre đầy quả và rau, mỗi thúng bốn dây quang mây chụm lên đầu đòn gánh, đòn gánh cong, nón lá móc giữa đòn
    ve: (P, o) => {
      thung(P, -1.1, 0.05, 0, 0.6, MAU.kem); thung(P, 1.1, 0.05, 0, 0.6, MAU_EM(o))
      for (const [x, z, c] of [[-1.3, 0.1, MAU.tuoi[5]], [-0.95, -0.15, MAU.tuoi[1]], [-1.05, 0.25, MAU.tuoi[5]], [-1.2, -0.2, MAU.tuoi[7]]]) HAT(P, 0.17, x, 0.5, z, c)
      for (const [x, z, c] of [[1.0, 0.15, MAU.la[2]], [1.3, -0.1, MAU.la[1]], [1.1, -0.25, MAU.tuoi[8]]]) HAT(P, 0.19, x, 0.5, z, c, 1, 0.8, 1)
      for (const s of [-1, 1]) for (const [dx, dz] of [[0.44, 0.44], [-0.44, 0.44], [0.44, -0.44], [-0.44, -0.44]]) THANH(P, [s * 1.1 + dx, 0.4, dz], [s * 1.12, 1.55, 0], 0.03, VN.treDam, 3)
      THANH(P, [-1.3, 1.52, 0], [-0.45, 1.68, 0], 0.07, VN.tre, 4); THANH(P, [-0.45, 1.68, 0], [0.45, 1.68, 0], 0.07, VN.tre, 4); THANH(P, [0.45, 1.68, 0], [1.3, 1.52, 0], 0.07, VN.tre, 4)
      nonLa(P, 0, 1.7, 0, 0.45)
    },
  },

  // ═════════════ Ô ĐẤT (6): cạnh 6, mức cao và mép khớp ô của dat.js ═════════════
  {
    ma: 'vn-ruong-lua', ten: 'Ruộng lúa nước', nhom: 'o-dat', ruong: 'TPDX', rong: 6, nganSach: 60, khongNguoiMau: true,
    // mặt nước ruộng, 16 khóm mạ xếp lưới 4 × 4 cách nhau 1,5 (ô bên cạnh nối tiếp đúng hàng), hai khóm đã lên cao
    ve: (P, o) => {
      NEN(P, Y_NUOC, VN.nuocRuong)
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) TAM(P, 0.72, 0.32, -2.25 + i * 1.5 + rnd(o, -0.1, 0.1), Y_NUOC + E, -2.25 + j * 1.5 + rnd(o, -0.1, 0.1), o.pick(VN.ma), rnd(o, -0.3, 0.3))
      for (let i = 0; i < 2; i++) { const x = -2.25 + Math.floor(o.R() * 4) * 1.5, z = -2.25 + Math.floor(o.R() * 4) * 1.5; GAI(P, [x, Y_NUOC, z], [x + 0.08, Y_NUOC + 0.5, z], 0.2, VN.ma[2], 3) }
    },
  },
  {
    ma: 'vn-ruong-bac-thang', ten: 'Ruộng bậc thang (hai mức)', nhom: 'o-dat', cao: 'X', ruong: 'TP', rong: 6, nganSach: 60,
    // thấp ở mép D, cao 1 ở mép X như ô bậc thang của dat.js. Dải z từ 2,1 đến 3 là đất mức cỏ; thửa dưới cao 0,5 (z từ −0,2 đến 2,1), thửa trên cao 1 (z từ −3 đến −0,2).
    // Mỗi thửa có bờ đất rộng 0,35 ở mép trước, trong là nước ruộng và khóm mạ. Mặt cắt hai bên (T, P) giống nhau ⇒ xếp ngang thành dải ruộng liền.
    ve: (P, o) => {
      BOX(P, O_DAT, 0.2, 0.9, 0, Y_CO - 0.1, 2.55, MAU.co[0])
      BOX(P, O_DAT, 0.6, 2.3, 0, 0.2, 0.95, VN.bun); BOX(P, O_DAT, 1.1, 2.8, 0, 0.45, -1.6, VN.bun)
      TAM(P, O_DAT, 1.95, 0, 0.5 + E, 0.775, VN.nuocRuong); TAM(P, O_DAT, 2.45, 0, CAO + E, -1.775, VN.nuocRuong)
      for (const [x, y, z] of [[-2, 0.5, 0.25], [0, 0.5, 0.25], [2, 0.5, 0.25], [-1, 0.5, 1.15], [1, 0.5, 1.15], [-2, CAO, -2.3], [0, CAO, -2.3], [2, CAO, -2.3], [-1, CAO, -1.25], [1, CAO, -1.25]])
        TAM(P, 0.72, 0.32, x + rnd(o, -0.15, 0.15), y + 2 * E, z, o.pick(VN.ma), rnd(o, -0.3, 0.3))
    },
  },
  {
    ma: 'vn-ao-sen', ten: 'Ao sen', nhom: 'o-dat', nuoc: 'TPDX', rong: 6, nganSach: 60, khongNguoiMau: true,
    // cùng màu cùng mức với `nuoc-mat`: ba lá sen nổi, một lá dựng trên cuống, hai bông sen hồng
    ve: (P, o) => {
      NEN(P, Y_NUOC, MAU.nuoc[0])
      const cho = [[-1.6, -1.5], [1.5, -1.0], [-0.3, 1.6], [1.6, 1.7], [-1.7, 0.4]].map(([x, z]) => [x + rnd(o, -0.3, 0.3), z + rnd(o, -0.3, 0.3)])
      for (let i = 0; i < 3; i++) DIA(P, rnd(o, 0.62, 0.85), cho[i][0], Y_NUOC + (2 + i) * E, cho[i][1], o.pick(VN.laSen), 6)
      const [lx, lz] = cho[3]; THANH(P, [lx, 0, lz], [lx + 0.1, 0.55, lz], 0.07, MAU.la[0], 3); DIA(P, 0.6, lx + 0.1, 0.56, lz, VN.laSen[1], 6)
      HAT(P, 0.36, cho[0][0] + 0.25, Y_NUOC + 0.3, cho[0][1] + 0.1, VN.sen, 1, 0.85, 1); HAT(P, 0.32, cho[4][0], Y_NUOC + 0.28, cho[4][1], VN.senDam, 1, 0.9, 1)
    },
  },
  {
    ma: 'vn-duong-bo-ruong', ten: 'Đường đất bờ ruộng', nhom: 'o-dat', noi: 'TP', ruong: 'DX', rong: 6, nganSach: 60,
    // bờ đất rộng 2 chạy giữa ô, cùng màu cùng mức với `duong-loi-mon` của dat.js; mép cỏ 0,3 mỗi bên; hai bên là ruộng lúa nước (hàng mạ khớp lưới của ô ruộng)
    ve: (P, o) => {
      NEN(P, Y_NUOC, VN.nuocRuong)
      TAM(P, O_DAT, 2.6, 0, Y_CO + E, 0, MAU.co[3]); TAM(P, O_DAT, 2, 0, Y_CO + 2 * E, 0, VN.loiMon)
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) TAM(P, 0.72, 0.32, -2.25 + i * 1.5 + rnd(o, -0.1, 0.1), Y_NUOC + E, s * 2.25, o.pick(VN.ma), rnd(o, -0.3, 0.3))
      for (let i = 0; i < 2; i++) TAM(P, rnd(o, 0.6, 1.0), rnd(o, 0.35, 0.55), rnd(o, -2.2, 2.2), Y_CO + 3 * E, rnd(o, -0.5, 0.5), '#bd8c5c', rnd(o, 0, 3.1))
      for (let i = 0; i < 2; i++) HAT(P, 0.22, rnd(o, -2.5, 2.5), Y_CO + 0.14, (i ? 1 : -1) * 1.16, MAU.la[2], 0.8, 1.3, 0.8)
    },
  },
  {
    ma: 'vn-san-gach', ten: 'Sân gạch', nhom: 'o-dat', rong: 6, nganSach: 60, khongNguoiMau: true,
    // gạch đỏ lát vuông cạnh 1, mạch gạch đặt ở các vị trí lẻ nửa (…, −0,5, 0,5, …) ⇒ ghép nhiều ô thì mạch chạy liền; mức gạch 0,05 bằng `dat-gach`
    ve: (P, o) => {
      NEN(P, Y_GACH, VN.gachSan)
      for (let i = 0; i < 6; i++) { TAM(P, 0.07, O_DAT, -2.5 + i, Y_GACH + 2 * E, 0, VN.gachMach); TAM(P, O_DAT, 0.07, 0, Y_GACH + 2 * E, -2.5 + i, VN.gachMach) }
      for (let i = 0; i < 6; i++) TAM(P, 0.93, 0.93, Math.floor(o.R() * 5) - 2, Y_GACH + E, Math.floor(o.R() * 5) - 2, o.pick([VN.gachSang, VN.gachMach, VN.gachSang]))
    },
  },
  {
    ma: 'vn-bo-ao', ten: 'Bờ ao', nhom: 'o-dat', nuoc: 'D', rong: 6, nganSach: 60,
    // cùng dáng, cùng màu, cùng mức với bờ thẳng `nuoc-bo` của dat.js (nửa trên là bờ đất mức cát 0,08, mép nước cắt giữa ô, dải nước nông 1,1) ⇒ ghép liền với bờ thẳng và góc bờ của dat.js;
    // riêng của ô này: mép bờ có kè gạch, một cầu ao lát gạch bước xuống nước, một khóm cỏ
    ve: (P, o) => {
      BOX(P, O_DAT, 0.2, 3, 0, Y_CAT - 0.1, -1.5, MAU.cat); BOX(P, O_DAT, 0.2, 3, 0, Y_NUOC - 0.1, 1.5, MAU.nuoc[0])
      TAM(P, O_DAT, NONG, 0, Y_NUOC + E, NONG / 2, MAU.nuoc[1])
      BOX(P, O_DAT, 0.2, 0.3, 0, 0.06, -0.15, VN.gach)
      const x = rnd(o, -1.6, 1.6)
      BOX(P, 1.4, 0.1, 1.0, x, 0.12, 0.45, VN.gachSan); TAM(P, 1.4, 0.5, x, Y_NUOC + 2 * E, 1.2, VN.gachMach)
      HAT(P, 0.24, x + (x > 0 ? -1.6 : 1.6), Y_CAT + 0.15, -0.6, MAU.la[2], 0.8, 1.3, 0.8)
    },
  },

  // ═════════════ GHÉP THỬ (2): không tính ngân sách ═════════════
  {
    ma: 'vn-ghep-goc-lang', ten: 'Ghép thử: một góc làng', nhom: 'ghep', rong: 42, khongNganSach: true, khongNguoiMau: true,
    // lưới 7 × 7 ô. Ngoài cổng là cánh đồng lúa nước, đường bờ ruộng nối thẳng vào lối mòn của dat.js rồi chui qua cổng làng; sau luỹ tre là cây đa bên giếng, ao sen 3 × 3 ô,
    // sân gạch và đình làng, hai nếp nhà ba gian. Cây lấy của cay.js, đống rơm của nong-trai.js.
    // Vòng ao (đợt 5) dùng HỌ BỜ CỎ của dat.js: bờ cỏ thẳng, bốn góc lõm bờ cỏ, phía đình là bến đá ra thuyền, phía cây đa kè bờ đá. Ô `vn-bo-ao` (bờ cát) không còn nằm trong mục ghép này.
    ve: (P, o) => {
      const d = []
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) {
        if (j === 3) d.push(i === 1 ? ['vn-duong-bo-ruong', i, j, 1] : ['vn-ruong-lua', i, j])
        else if (i === 1 && j >= 0) d.push(['duong-loi-mon', i, j, 1])
        else if (i >= 0 && i <= 2 && j <= -1) d.push(['vn-san-gach', i, j])
        else if (i <= -1 && j >= -1 && j <= 1) {
          const c = i + 2 // −1, 0, 1 = cột trái, giữa, phải của ao
          if (c === 0 && j === 0) d.push(['vn-ao-sen', i, j])
          else if (c === 0) d.push(j < 0 ? ['nuoc-ben-da', i, j, 0] : ['nuoc-bo-co', i, j, 2])
          else if (j === 0) d.push(c < 0 ? ['nuoc-bo-co', i, j, 1] : ['nuoc-bo-da', i, j, 3])
          else d.push(['nuoc-goc-lom-co', i, j, c < 0 ? (j < 0 ? 0 : 1) : (j < 0 ? 3 : 2)])
        } else d.push([(i * 3 + j * 5 + 40) % 4 === 0 ? 'dat-co-hoa' : 'dat-co', i, j])
      }
      ghepO(P, o, d)
      datDs(P, o, [
        ['vn-cong-lang', 6, 12], ['vn-dinh-lang', 6, -14], ['vn-cay-da-gieng', -0.5, 5.5],
        ['vn-nha-ba-gian', 13.8, 2.5, 0, 0.9], ['vn-nha-ba-gian', -13.2, -14.2, 0, 0.85],
        ['vn-luy-tre', -17.5, 12.3], ['vn-luy-tre', -11.5, 12.3], ['vn-luy-tre', -5.5, 12.3], ['vn-luy-tre', 15.4, 12.3],
        ['vn-luy-tre', -17.5, -20.3], ['vn-luy-tre', -11.5, -20.3], ['vn-luy-tre', -5.5, -20.3], ['vn-luy-tre', 18.2, -20.3],
        ['vn-trong-hoi', 0.0, -5.2, 0.4], ['vn-cay-neu', 12.2, -5.4], ['vn-ban-nuoc-che', -3.0, 9.3, 0.3], ['vn-ganh-hang-rong', 3.3, 9.4, -0.4],
        ['vn-thuyen-nan', -12.6, 2.4, 0.5], ['vn-coi-gia-gao', -17.3, -7.4, 0.3], ['vn-sao-phoi-non', -7.4, -7.3, -0.2], ['vn-chum-vai', 19.0, -6.0, -0.5],
        ['cay-hoa-sen', -9.6, -3.4], ['cay-hoa-sen', -15.2, 3.8], ['cay-hoa-sung', -8.6, 3.4], ['cay-hoa-sung', -15.4, -3.2],
        ['nt-dong-rom', 19.0, 10.2, 0.4], ['cay-chuoi', 18.6, -3.6], ['cay-chuoi', -4.2, -10.6], ['cay-bang', -4.4, -17.0], ['cay-xoai', 18.4, -12.5],
        ['cay-tre', 19.6, 13.4], ['cay-tre', -19.4, 9.6], ['cay-bui-co', -1.6, 12.6], ['cay-bui-tron', -1.2, 13.0, 0, 0.8], ['cay-lau-ven-ho', -19.6, -4.6], ['cay-lau-ven-ho', -6.4, 6.2],
      ])
    },
  },
  {
    ma: 'vn-ghep-ruong-bac-thang', ten: 'Ghép thử: sườn ruộng bậc thang có nhà sàn', nhom: 'ghep', rong: 30, khongNganSach: true, khongNguoiMau: true,
    // lưới 5 × 5 ô. Hàng trước là thung lũng (ruộng lúa nước, một thửa lúa chín của nong-trai.js). Hàng kế là ruộng bậc thang đặt trên mặt đất (lên cao 1), hàng sau nữa là cùng ô đó
    // kê trên `cao-nen` của dat.js (lên cao 2); cột giữa là bậc đất hẹp `cao-bac-hep` của dat.js (đợt 5, thay cho `cao-bac` rộng cả ô): cùng mặt cắt hai thửa với ruộng bậc thang nên bờ thửa chạy liền qua lối đi.
    // Hai hàng sau cùng là đỉnh đồi cao 2 (hai lớp `cao-nen`) có nhà sàn, luỹ tre, cối giã gạo, đống rơm.
    ve: (P, o) => {
      const d = [], NANG = CAO + 0.015
      for (let i = -2; i <= 2; i++) {
        d.push(i === 0 ? ['duong-loi-mon', i, 2, 1] : i === 1 ? ['dat-nau', i, 2] : ['vn-ruong-lua', i, 2])
        d.push([i === 0 ? 'cao-bac-hep' : 'vn-ruong-bac-thang', i, 1])
        d.push(['cao-nen', i, 0], [i === 0 ? 'cao-bac-hep' : 'vn-ruong-bac-thang', i, 0, 0, NANG])
        for (const j of [-1, -2]) d.push(['cao-nen', i, j], ['cao-nen', i, j, 0, CAO])
      }
      ghepO(P, o, d)
      const Y = 2 * CAO + 0.02
      datDs(P, o, [
        ['vn-nha-san', 5.2, -9.4, 0, 1, Y], ['vn-luy-tre', -12, -14.2, 0, 1, Y], ['vn-luy-tre', -6, -14.2, 0, 1, Y],
        ['nt-dong-rom', -10.4, -6.2, 0.3, 1, Y], ['vn-coi-gia-gao', -8.4, -10.4, 0.5, 1, Y], ['vn-chum-vai', -2.6, -5.2, 0.2, 1, Y],
        ['cay-chuoi', -13.2, -9.4, 0, 1, Y], ['cay-tan-tron', 12.6, -12.4, 0, 1, Y], ['cay-bui-co', 12.4, -5.0, 0, 1, Y], ['cay-da-nho', -4.4, -8.0, 0, 1, Y],
        ['vn-ganh-hang-rong', 2.4, 11.4, 0.5], ['vn-sao-phoi-non', 12.2, -7.6, -0.5, 1, Y], ['cay-da-nho', -2.2, 8.4], ['cay-bui-co', 1.9, 13.6],
      ])
      const lua = moiKho('nt-lua'), chin = { ...o, giaiDoan: 3 }
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) datMon(P, lua, 3.9 + c * 1.4, 10.0 + r * 1.3, chin)
    },
  },
]
