// KHO HÌNH — MẢNG KHU VUI CHƠI VÀ THỂ THAO. Luật: PHONG-CACH.md. Sáu nhóm: vui-choi (mã `vc-…`) · the-thao (mã `tt-…`) · cua-lop (bản ghép theo cấp)
//   · cong-vien-nuoc (mã `vc-…`) · duong-dua (mã `tt-dua-…`) · rap-xiec (mã `vc-xiec-…`) — ba nhóm sau thêm ở đợt 5, nằm cuối file.
// Mỗi mục: { ma, ten, nhom, rong, sau, chan, diem, ve(P, o) } — đặt ở gốc toạ độ, đáy y = 0, lối vào hướng +z.
//   rong × sau : ô đất mục chiếm (x × z), nằm cân quanh gốc toạ độ và đã ôm cả dải em đứng trước mục
//   chan       : hộp cản [[x0, x1, z0, z1], …] — chỗ nhân vật không đi vào được; sàn cao, bục, thảm có chỗ đứng bên trong thì cản bằng bốn dải quanh mép (vien)
//   diem       : điểm đứng để bấm [{ x, z, nhan }]
//   nganSach   : thiết bị lẻ ghi 400 (quầy nhỏ ghi 800); không ghi thì theo NGAN_SACH của mảng
// QUY ƯỚC ĐIỂM ĐỨNG (PHONG-CACH.md mục 5, cả file theo từ đợt 5): diem, choDung và mọi chỗ đứng khác nằm TRONG ô đất (rong × sau) và NGOÀI mọi hộp chan.
//   Điểm nằm trên mặt nước (nuoc) thì phải nằm trong một ô loiDi (bè phao, cầu, chỗ nước nông).
// Trường thêm (như cong-trinh.js): ngoi [[x, y, z]] chỗ ngồi · choDung [{ x, y, z, nhan }] chỗ đứng trên cao · loiDi ô đi được bên trong ·
//   nuoc mặt nước (phố coi là cản) · gom các mục con của bản ghép · cap cấp công trình của lớp · choXe chỗ đặt xe [{ x, y, z, ry }] ·
//   duongDua { be, dau: [[x, z], [x, z]], tam } của các đoạn đường đua: bề rộng mặt đường, hai đầu tim đường nằm trên mép ô đất (để nối đoạn này với đoạn kia), tâm cung của đoạn cua.
// PHẦN CHUYỂN ĐỘNG: mục có phần quay / lắc / chạy tách hình thành ba hàm
//   veTinh(P, o) phần đứng yên · veQuay(P, o) phần quay quanh tâm · ve(P, o) = cả hai (đang ở tư thế nghỉ)
//   quay: [{ x, y, z, truc, kieu }]  tâm quay, trục ('x' | 'y' | 'z'), kieu 'tron' quay tròn | 'lac' lắc qua lại (kèm `bien` = góc lắc tối đa, rad)
//   đu quay lớn còn có treo: { n, banKinh } và veCabin(P, o, i) (một cabin, điểm treo ở gốc) vì cabin phải luôn thẳng đứng khi vành quay
//   tàu lượn có chay: { duong: [[x, y, z], …], kin: true } là tim đường ray để toa chạy theo, và veToa(P, o, i) (một toa, đáy ở gốc, mũi hướng +z)
// Màu của lớp: o.mau, không có thì o.pick(MAU.tuoi). Biển, bảng để TRỐNG chữ.
// CẦN THÊM Ở LÕI: CUNG (một cung vòng xuyến dựng đứng: vòm cổng, cầu vồng) · VACH_TRON (vành / cung phẳng nằm trên mặt sân: vạch tròn, vạch ba điểm, mặt đường chạy cong)
//   · NON_SOC (nón sọc hai màu: mái rạp) · DOAN (hộp dẹt nối hai điểm, bề rộng nằm ngang: đường ray, máng trượt) · datTheo (đặt một cụm hình hướng theo a → b)
//   · ghep / doiHop / doiDiem (gộp hộp cản, điểm đứng của các mục con vào bản ghép — đang chép ở cả cong-trinh.js và file này)
//   · TRU_SOC (vách tròn / mái nón sọc hai màu: lều xiếc, quầy vé, tháp phao) · vien (bốn dải cản quanh một ô — đang chép ở cả cong-trinh.js và file này)
//   · BE (bể chữ nhật bốn thành + mặt nước) · CARO, CO_CARO (dải và cờ ca rô) · LOP_XE (chồng lốp) · CAY_DUA · XE_DAP (xe đạp nhỏ nhìn ngang).
import * as THREE from 'three'
import { BOX, CYL, BALL, GABLE, HIP, BANH, THEM, MAU, rng, datMon, HOPX, THANH, COT, TRUN, NON, HAT, DIA, TAM, VANH, VONG, DUN, SAO, toi, nhat } from './loi.js'

// ── HÀM TẠM (chờ đưa vào lõi) ──
// một cung vòng xuyến dựng đứng trong mặt XY, tâm (x, y, z): mở `goc` rad kể từ góc g0 (0 = hướng +x, ngược kim đồng hồ) — 6 × seg tam giác
const CUNG = (P, R, t, x, y, z, col, seg = 8, goc = Math.PI, g0 = 0, ry = 0) => { const g = new THREE.TorusGeometry(R, t, 3, seg, goc); if (g0) g.rotateZ(g0); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col) }
// vành / cung phẳng nằm ngang nhìn từ trên: bán kính trong r0, ngoài r1, mở `goc` rad kể từ g0 (0 = hướng +x, quay dần về −z) — 2 × seg tam giác
const VACH_TRON = (P, r0, r1, x, y, z, col, seg = 12, g0 = 0, goc = Math.PI * 2) => { const g = new THREE.RingGeometry(r0, r1, seg, 1, g0, goc); g.rotateX(-Math.PI / 2); g.translate(x, y, z); THEM(P, g, col) }
// nón sọc hai màu xen kẽ (mái rạp), đáy ở y0, không có mặt đáy — 2 × seg tam giác
const NON_SOC = (P, r, h, x, y0, z, a, b, seg = 10) => { for (let i = 0; i < seg; i++) { const g = new THREE.ConeGeometry(r, h, 1, 1, true, i * Math.PI * 2 / seg, Math.PI * 2 / seg); g.translate(x, y0 + h / 2, z); THEM(P, g, i % 2 ? b : a) } }
// vách tròn sọc hai màu xen kẽ, hở hai đầu: đáy bán kính rDuoi ở y0, miệng bán kính rTren (0 = chụm thành nón), mặt đầu tiên bắt đầu ở góc g0
//   (0 = hướng +z, quay dần về +x) — 2 × seg tam giác (rTren = 0 thì seg)
const TRU_SOC = (P, rDuoi, rTren, h, x, y0, z, a, b, seg = 10, g0 = 0) => { for (let i = 0; i < seg; i++) { const g = new THREE.CylinderGeometry(rTren, rDuoi, h, 1, 1, true, g0 + i * Math.PI * 2 / seg, Math.PI * 2 / seg); g.translate(x, y0 + h / 2, z); THEM(P, g, i % 2 ? b : a) } }
// hộp dẹt nối a → b ([x, y, z]): rộng w (nằm ngang, vuông góc hướng đi), dày t
const DOAN = (P, a, b, w, t, col) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], Lh = Math.hypot(dx, dz), L = Math.hypot(Lh, dy); HOPX(P, w, t, L + 0.05, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, col, -Math.atan2(dy, Lh), 0, Math.atan2(dx, dz)) }
// đặt một cụm hình (vẽ quanh gốc, mũi hướng +z) vào trung điểm a–b, hướng và dốc theo a → b
const datTheo = (P, veCum, a, b) => {
  const Q = []; veCum(Q); const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], Lh = Math.hypot(dx, dz)
  for (const g of Q) { g.rotateX(-Math.atan2(dy, Lh)); g.rotateY(Math.atan2(dx, dz)); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); P.push(g) }
}
// đặt một cụm hình do hàm vẽ tại (x, z), xoay ry, nâng y (datMon của lõi nhận một mục có .ve)
const dat = (P, veCum, x = 0, z = 0, ry = 0, y = 0, o = null) => datMon(P, { ve: veCum }, x, z, o, ry, 1, y)

// ── màu ──
const G = MAU.go, D = MAU.da, X = MAU.xam, LA = MAU.la, CO = MAU.co, KEM = MAU.kem, DEN = MAU.den, KL = MAU.kimLoai, VANG = MAU.vang, SANG = MAU.denVang, KINH = MAU.kinh, N = MAU.nuoc, T = MAU.tuoi
// màu riêng của mảng vui chơi – thể thao
const VC = {
  do: '#e5484d', doDam: '#b83a3e', cam: '#ff9a3c', hong: '#ff8fab', hongNhat: '#ffd0dc', xanh: '#4aa3df', xanhDam: '#2f6f9f', tim: '#a48be0', la: '#5fc46a',
  vang: '#ffd23f', thep: '#aab6c6', thepDam: '#6a788c', beTong: '#d5d8de', beTongDam: '#b9bec8', caoSu: '#d9654f', caoSuDam: '#c2533f',
  sanGo: '#e9b06f', sanXanh: '#4f9fd0', sanLa: '#58b071', sanDat: '#d98a5f', toi: '#3a3350', nem: '#3f7fd0', gach: '#f2ead8',
}
const mauLop = (o) => (o && o.mau) || (o && o.pick ? o.pick(T) : T[2])
const coMau = (o, mau) => ({ ...(o || {}), mau }) // truyền màu lớp đã chốt xuống mục con

export const NGAN_SACH = 2500 // tam giác tối đa một công trình; thiết bị lẻ ghi nganSach riêng

// ── MẢNH DÙNG CHUNG CỦA MẢNG ──
// biển đứng để TRỐNG chữ: khung + mặt kem
function BIEN(P, w, h, x, y, z, khung = G[1], mat = KEM, day = 0.16) { BOX(P, w, h, day, x, y, z, khung); BOX(P, w - 0.28, h - 0.28, 0.05, x, y, z + day / 2 + 0.01, mat) }
// cờ đuôi nheo trên cột: (x, z) chân cột, y0 đáy cột, h chiều cao cột
function CO_NHEO(P, x, y0, z, h, col, huong = 1) {
  CYL(P, 0.05, 0.06, h, x, y0 + h / 2, z, KL, 4); HAT(P, 0.11, x, y0 + h + 0.05, z, VANG)
  DUN(P, [[0, 0], [0.85 * huong, -0.22], [0, -0.48]], 0.05, x + 0.05 * huong, y0 + h - 0.04, z, col)
}
// dây cờ tam giác nối (x0, y) → (x1, y) trong mặt z, võng xuống `vong`
function DAY_CO(P, x0, x1, y, z, n = 7, vong = 0.4, s = 0.26) { for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, x = x0 + (x1 - x0) * k; DUN(P, [[-s, 0], [s, 0], [0, -s * 1.9]], 0.04, x, y - vong * 4 * k * (1 - k), z, T[(i * 3 + 1) % T.length]) } }
// đèn cột
function DEN_COT(P, x, z, h = 3) { CYL(P, 0.09, 0.12, h, x, h / 2, z, X[1], 5); BALL(P, 0.36, x, h + 0.2, z, SANG) }
// cây tròn nhỏ
function CAY(P, x, z, s = 1, la = LA[1]) { CYL(P, 0.15 * s, 0.22 * s, 1.3 * s, x, 0.65 * s, z, G[0], 5); BALL(P, 0.95 * s, x, 1.85 * s, z, la) }
// ghế băng dài w, lưng quay về −z
function GHE(P, x, z, w = 1.8, ry = 0, col = G[3]) { dat(P, (Q) => { BOX(Q, w, 0.1, 0.5, 0, 0.5, 0, col); for (const s of [-1, 1]) BOX(Q, 0.12, 0.45, 0.4, s * (w / 2 - 0.2), 0.225, 0, G[0]); BOX(Q, w, 0.4, 0.08, 0, 0.9, -0.24, col) }, x, z, ry) }
// chùm bóng bay buộc vào một quả tạ dưới đất
function GHE_GON(P, x, z, w = 1.8, ry = 0, col = G[3]) { BOX(P, w, 0.55, 0.5, x, 0.28, z, col, ry) }
function BONG_BAY(P, x, z, n = 3, h = 2.6) {
  BOX(P, 0.3, 0.2, 0.3, x, 0.1, z, X[0]); THANH(P, [x, 0.2, z], [x, h - 0.3, z], 0.04, KEM)
  for (let i = 0; i < n; i++) { const a = i * 2.1 + 0.4; BALL(P, 0.36, x + Math.cos(a) * 0.3, h + (i % 2) * 0.42, z + Math.sin(a) * 0.3, T[(i * 4 + 2) % T.length], 1, 1.22, 1) }
}
// quầy vé / chòi điều khiển nhỏ: thân hộp, cửa kính, mái chóp
function CHOI(P, x, z, w = 1.6, h = 1.9, col = MAU.tuong[4], mai = VC.do, ry = 0) {
  dat(P, (Q) => { BOX(Q, w, h, w * 0.9, 0, h / 2, 0, col); BOX(Q, w * 0.62, h * 0.34, 0.08, 0, h * 0.62, w * 0.45 + 0.02, KINH); BOX(Q, w * 0.8, 0.1, 0.36, 0, h * 0.42, w * 0.45 + 0.12, G[1]); HIP(Q, w * 1.35, h * 0.42, w * 1.25, 0, h, 0, mai) }, x, z, ry)
}

// ════════ KHU VUI CHƠI ════════
// cổng khu vui chơi: hai tháp tròn sọc mái nón, cầu vồng ba lớp bắc ngang, biển trống treo dưới vòm, sao trên đỉnh, dây cờ, quầy vé bên trái, chong chóng bên phải, bóng bay
function congVuiChoi(P, o, gon = false) {
  const mau = mauLop(o), xt = 3.6
  BOX(P, 5.6, 0.06, 3.8, 0, 0.03, 0, MAU.duong)
  for (const s of [-1, 1]) {
    CYL(P, 0.9, 1.0, 0.5, s * xt, 0.25, 0, D[2], 6)
    for (let i = 0; i < 3; i++) COT(P, 0.72, 1.2, s * xt, 0.5 + i * 1.2, 0, i % 2 ? KEM : mau, 6)
    if (gon !== 2) CYL(P, 0.98, 0.8, 0.3, s * xt, 4.25, 0, VANG, 6); NON(P, 1.1, 1.5, s * xt, gon === 2 ? 4.1 : 4.4, 0, VC.do, 6)
    if (gon !== 2) CO_NHEO(P, s * xt, 5.8, 0, 1.2, s > 0 ? mau : VC.vang, s)
  }
  // cầu vồng: ba cung đồng tâm, chân cắm vào thân tháp
  const lop = gon === 2 ? [[3.05, VC.do]] : gon ? [[3.25, VC.do], [2.75, VC.xanh]] : [[3.3, VC.do], [2.92, VC.vang], [2.54, VC.xanh]]
  for (const [R, c] of lop) CUNG(P, R, gon === 2 ? 0.42 : gon ? 0.3 : 0.24, 0, 3.6, 0, c, gon === 2 ? 6 : gon ? 8 : 10)
  BIEN(P, 3.4, 0.95, 0, 4.55, 0.1, G[1], KEM, 0.18); for (const s of [-1, 1]) BOX(P, 0.08, 0.9, 0.08, s * 1.3, 5.4, 0.1, G[0])
  DUN(P, SAO(0.62), 0.16, 0, 7.5, 0, VANG)
  // quầy vé
  CHOI(P, -5.9, 0, 1.7, 1.9, nhat(mau, 0.55), VC.do)
  // chong chóng lớn
  BOX(P, 0.16, 3.0, 0.16, 5.8, 1.5, 0, KEM); BOX(P, 0.7, 0.3, 0.7, 5.8, 0.15, 0, D[2])
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.3, c = Math.cos(a), sn = Math.sin(a); DUN(P, [[0, 0], [c * 1.0 - sn * 0.1, sn * 1.0 + c * 0.1], [c * 0.55 + sn * 0.5, sn * 0.55 - c * 0.5]], 0.06, 5.8, 3.0, 0.14, T[(i * 2 + 1) % T.length]) }
  HAT(P, 0.16, 5.8, 3.0, 0.22, VANG)
  if (gon) return
  DAY_CO(P, -2.8, 2.8, 3.55, 0.3, 7, 0.3)
  BONG_BAY(P, -4.75, 1.0, 3, 2.7); BONG_BAY(P, 4.75, 1.0, 3, 2.5)
}

// đu quay lớn — DQ: bán kính vành, cao tâm quay, số cabin
const DQ = { R: 4.3, y: 5.9, n: 8, z: 0.55 }
// phần đứng yên: bệ, hai khung chữ A, trục, bậc lên, chòi điều khiển, cọc xếp hàng
function duQuayTinh(P, o, gon = false) {
  const mau = mauLop(o)
  BOX(P, 9.6, 0.3, 4.4, 0, 0.15, 0, D[3]); BOX(P, 3.2, 0.32, 4.42, 0, 0.16, 0, D[2])
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) THANH(P, [t * 3.1, 0.3, s * 1.05], [0, DQ.y, s * 1.05], 0.34, KEM)
    if (!gon) THANH(P, [-1.9, 2.3, s * 1.05], [1.9, 2.3, s * 1.05], 0.2, mau)
  }
  TRUN(P, 0.36, 2.7, 0, DQ.y, 0, VC.thepDam, 6, 'z')
  BOX(P, 2.4, 0.3, 0.6, 0, 0.15, 2.5, D[2]); if (!gon) BOX(P, 2.4, 0.15, 0.6, 0, 0.075, 3.1, D[2])
  CHOI(P, 3.9, 1.4, 1.1, 1.5, nhat(mau, 0.5), VC.do)
  if (gon) return
  for (const x of [-3.9, -2.2]) { CYL(P, 0.08, 0.1, 1.0, x, 0.8, 1.9, VANG, 4); HAT(P, 0.13, x, 1.36, 1.9, VC.do) }
  THANH(P, [-3.9, 1.15, 1.9], [-2.2, 1.15, 1.9], 0.07, VC.do)
}
// phần quay (quanh trục z qua tâm (0, DQ.y, 0)): hai vành, nan hoa, thanh treo cabin, moay-ơ có sao
function duQuayQuay(P, o, gon = false) {
  const mau = mauLop(o), nan = gon ? 3 : 4
  for (const s of [-1, 1]) {
    VONG(P, DQ.R, 0.13, 0, DQ.y, s * DQ.z, KEM, gon ? 10 : 14)
    for (let i = 0; i < nan; i++) HOPX(P, DQ.R * 2, 0.1, 0.1, 0, DQ.y, s * DQ.z, mau, 0, i * Math.PI / nan + (gon ? 0.52 : 0))
  }
  if (!gon) for (let i = 0; i < DQ.n; i++) { const a = i * Math.PI * 2 / DQ.n; BOX(P, 0.1, 0.1, DQ.z * 2, Math.cos(a) * DQ.R, DQ.y + Math.sin(a) * DQ.R, 0, VC.thepDam) }
  TRUN(P, 0.72, 1.36, 0, DQ.y, 0, mau, gon ? 6 : 8, 'z')
  DUN(P, SAO(gon ? 0.95 : 0.85), 0.1, 0, DQ.y, 0.74, VANG)
}
// một cabin, điểm treo ở gốc: tay treo, mái chóp, thân hai màu
function duQuayCabin(P, o, i = 0, gon = false) {
  const c = T[(i * 3) % T.length]
  if (gon) { BOX(P, 0.95, 0.75, 0.8, 0, -0.75, 0, c); HIP(P, 1.15, 0.36, 1.0, 0, -0.38, 0, KEM); return }
  BOX(P, 0.08, 0.3, 0.08, 0, -0.15, 0, VC.thepDam); HIP(P, 1.15, 0.36, 1.0, 0, -0.62, 0, toi(c, 0.18))
  BOX(P, 0.95, 0.34, 0.8, 0, -0.79, 0, KEM); BOX(P, 0.95, 0.42, 0.8, 0, -1.17, 0, c)
}
function duQuay(P, o, gon = false) {
  const o2 = coMau(o, mauLop(o))
  duQuayTinh(P, o2, gon); duQuayQuay(P, o2, gon); duQuayCabinNghi(P, o2, gon)
}
// mọi cabin ở tư thế nghỉ (cabin 0 ở đáy vành)
function duQuayCabinNghi(P, o, gon = false) { for (let i = 0; i < DQ.n; i++) { const a = i * Math.PI * 2 / DQ.n - Math.PI / 2; dat(P, (Q) => duQuayCabin(Q, o, i, gon), Math.cos(a) * DQ.R, 0, 0, DQ.y + Math.sin(a) * DQ.R) } }

// vòng ngựa gỗ — NG: bán kính đặt ngựa, số ngựa
const NG = { R: 2.85, n: 6 }
// một con ngựa gỗ khối hộp, mũi hướng +z, tâm thân ở gốc; cọc xuyên qua thân
function NGUA(P, col, yen, gon = false) {
  if (gon) { BOX(P, 0.36, 0.42, 0.95, 0, 0, 0, col); BOX(P, 0.28, 0.75, 0.3, 0, 0.42, 0.42, col); BOX(P, 0.3, 0.4, 0.7, 0, -0.38, 0, toi(col, 0.2)); return }
  BOX(P, 0.36, 0.42, 0.95, 0, 0, 0, col); BOX(P, 0.28, 0.55, 0.3, 0, 0.38, 0.4, col); BOX(P, 0.26, 0.28, 0.46, 0, 0.68, 0.6, col)
  BOX(P, 0.1, 0.5, 0.1, 0, 0.5, 0.22, toi(col, 0.35)) // bờm
  for (const z of [0.32, -0.32]) BOX(P, 0.32, 0.42, 0.14, 0, -0.4, z, toi(col, 0.2))
  BOX(P, 0.4, 0.1, 0.4, 0, 0.24, -0.08, yen); BOX(P, 0.1, 0.34, 0.1, 0, 0.02, -0.54, toi(col, 0.35))
}
const ngAng = (i) => i * Math.PI * 2 / NG.n + 0.3
const ngCao = (i) => (i % 2 ? 1.42 : 1.08)
// phần đứng yên: bệ đá và bậc lên
function nguaGoTinh(P) { CYL(P, 3.85, 4.0, 0.3, 0, 0.15, 0, D[2], 10); BOX(P, 2.0, 0.16, 0.7, 0, 0.08, 4.15, D[3]) }
// phần quay (quanh trục đứng qua gốc): sàn, trụ giữa, mái rạp sọc, đèn vành mái, ngựa trên cọc
function nguaGoQuay(P, o, gon = false) {
  const mau = mauLop(o)
  CYL(P, 3.65, 3.65, 0.2, 0, 0.4, 0, G[4], 10)
  COT(P, 0.8, 4.0, 0, 0.5, 0, KEM, 8); for (const y of [1.1, 3.6]) COT(P, 0.86, 0.3, 0, y, 0, VANG, 8)
  NON_SOC(P, 3.35, 1.5, 0, 4.5, 0, mau, KEM, 10); COT(P, 3.35, 0.36, 0, 4.16, 0, VANG, 10)
  BALL(P, 0.3, 0, 6.1, 0, VANG); CO_NHEO(P, 0, 6.2, 0, 1.0, VC.do)
  if (!gon) for (let i = 0; i < 10; i++) { const a = (i + 0.5) * Math.PI / 5; HAT(P, 0.16, Math.cos(a) * 3.3, 4.1, Math.sin(a) * 3.3, SANG) }
  const n = gon ? 4 : NG.n
  for (let i = 0; i < n; i++) {
    const a = gon ? i * Math.PI / 2 + 0.3 : ngAng(i), x = Math.cos(a) * NG.R, z = Math.sin(a) * NG.R, y = ngCao(i)
    BOX(P, 0.08, 4.0, 0.08, x, 2.5, z, VANG)
    dat(P, (Q) => NGUA(Q, [KEM, '#f4c9a0', '#d9c7f0', '#bfe3f5', '#ffe08a', '#f7b9c6'][i % 6], T[(i * 3 + 2) % T.length], gon), x, z, -a, y)
  }
}
function vongNguaGo(P, o, gon = false) { const o2 = coMau(o, mauLop(o)); nguaGoTinh(P); nguaGoQuay(P, o2, gon) }

// tàu lượn nhỏ — TL: nửa trục của vòng ray, số đoạn ray
const TL = { a: 6.0, b: 3.2, n: 24 }
// tim đường ray: vòng kín hình bầu dục, thấp nhất ở ga (mặt trước), cao nhất phía sau, hai bướu hai bên
const TL_CAO = [0.9, 0.95, 2.3, 3.7, 2.0, 3.6, 5.2, 3.4, 1.7, 3.0, 1.9, 1.0] // độ cao tim ray mỗi 30° kể từ ga, đi về bên trái
const tlCao = (u) => { const k = (((u % 1) + 1) % 1) * 12, i = Math.floor(k) % 12, f = (1 - Math.cos((k - Math.floor(k)) * Math.PI)) / 2; return TL_CAO[i] * (1 - f) + TL_CAO[(i + 1) % 12] * f }
const tlDiem = (t) => [TL.a * Math.cos(t), tlCao((t - Math.PI / 2) / (Math.PI * 2)), TL.b * Math.sin(t)]
const tlNut = (n = TL.n) => Array.from({ length: n }, (_, i) => tlDiem(Math.PI / 2 + i * Math.PI * 2 / n))
// một toa: đáy ở gốc, mũi hướng +z; toa đầu có mũi nhọn
function TOA(P, col, dau = false) {
  BOX(P, 0.86, 0.42, 1.15, 0, 0.33, 0, col); BOX(P, 0.74, 0.36, 0.12, 0, 0.72, -0.5, toi(col, 0.2)); BOX(P, 0.9, 0.1, 0.1, 0, 0.62, 0.2, VC.thepDam)
  if (dau) { HOPX(P, 0.7, 0.3, 0.5, 0, 0.36, 0.72, VANG, 0.5) } else BOX(P, 0.74, 0.3, 0.12, 0, 0.5, 0.56, toi(col, 0.2))
}
// phần đứng yên: nền, vòng ray trên trụ, ga có bậc và cổng biển trống, cờ ở đỉnh dốc
function tauLuonTinh(P, o, gon = false) {
  const mau = mauLop(o), n = gon ? 16 : TL.n, nut = tlNut(n)
  TAM(P, 13.6, 7.8, 0, 0.03, 0, CO[3])
  for (let i = 0; i < n; i++) {
    const a = nut[i], b = nut[(i + 1) % n]
    DOAN(P, a, b, 0.9, 0.1, gon ? VC.do : VC.toi)
    if (!gon) { const dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz), nx = dz / L * 0.36, nz = -dx / L * 0.36; for (const s of [-1, 1]) DOAN(P, [a[0] + s * nx, a[1] + 0.09, a[2] + s * nz], [b[0] + s * nx, b[1] + 0.09, b[2] + s * nz], 0.12, 0.1, VC.do) }
    if (i % 2 === 0 && a[1] > 1.2) { BOX(P, 0.22, a[1], 0.22, a[0], a[1] / 2, a[2], KEM); if (!gon && a[1] > 2.45) THANH(P, [a[0] * 0.86, 0.1, a[2] * 0.86], [a[0], a[1] * 0.7, a[2]], 0.14, KEM) }
  }
  // ga
  BOX(P, 4.2, 0.75, 1.3, 0, 0.375, 4.35, D[3]); BOX(P, 1.6, 0.4, 0.5, 0, 0.2, 5.25, D[2]); BOX(P, 4.2, 0.08, 1.3, 0, 0.79, 4.35, mau)
  for (const s of [-1, 1]) BOX(P, 0.16, 2.3, 0.16, s * 1.2, 1.9, 4.9, KEM)
  BIEN(P, 2.8, 0.7, 0, 3.2, 4.9, G[1], KEM, 0.16)
  if (gon) return
  BOX(P, 0.5, 0.9, 0.4, 1.75, 1.2, 4.3, VC.thepDam); HAT(P, 0.12, 1.75, 1.75, 4.3, VC.do) // hộp điều khiển
  const dinh = tlDiem(Math.PI * 1.5); CO_NHEO(P, dinh[0], dinh[1] + 0.1, dinh[2] - 0.2, 1.4, mau)
}
// chỗ đặt ba toa lúc nghỉ: đang leo dốc bên phải ga
const tlToa = (i) => { const t = Math.PI / 2 - 0.62 - i * 0.215; return [tlDiem(t + 0.09), tlDiem(t - 0.09)] }
function tauLuonToa(P, o, i = 0) { TOA(P, [mauLop(o), VC.vang, VC.xanh][i % 3], i === 0) }
function tauLuon(P, o, gon = false) {
  const o2 = coMau(o, mauLop(o)); tauLuonTinh(P, o2, gon)
  for (let i = 0; i < 3; i++) { const [a, b] = tlToa(i); datTheo(P, (Q) => (gon ? BOX(Q, 0.86, 0.5, 1.1, 0, 0.36, 0, [o2.mau, VC.vang, VC.xanh][i]) : tauLuonToa(Q, o2, i)), [a[0], a[1] + 0.06, a[2]], [b[0], b[1] + 0.06, b[2]]) }
}

// thuyền lắc — TH: cao tâm lắc
const TH = { y: 6.4 }
// phần đứng yên: bệ, hai khung chữ A, trục, chòi điều khiển, bậc lên, rào hai bên
function thuyenLacTinh(P, o, gon = false) {
  const mau = mauLop(o)
  BOX(P, 8.6, 0.25, 3.6, 0, 0.125, 0, D[3])
  for (const s of [-1, 1]) for (const t of [-1, 1]) THANH(P, [t * 3.5, 0.25, s * 1.45], [0, TH.y, s * 1.45], 0.3, KEM)
  TRUN(P, 0.26, 3.3, 0, TH.y, 0, VC.thepDam, 6, 'z'); for (const s of [-1, 1]) HAT(P, 0.34, 0, TH.y, s * 1.7, VANG)
  BOX(P, 2.2, 0.25, 0.6, 0, 0.125, 2.1, D[2])
  if (gon) return
  CHOI(P, 3.5, 1.2, 1.0, 1.4, nhat(mau, 0.5), VC.xanhDam)
  for (const x of [-3.0, -1.4]) BOX(P, 0.12, 0.8, 0.12, x, 0.65, 1.7, KEM)
  THANH(P, [-3.0, 0.95, 1.7], [-1.4, 0.95, 1.7], 0.08, VC.do)
}
// phần lắc (quanh trục z qua (0, TH.y, 0)): hai tay treo, thân thuyền, mạn vàng, ghế, hai đầu mũi cong
function thuyenLacQuay(P, o, gon = false) {
  const mau = mauLop(o)
  for (const s of [-1, 1]) THANH(P, [0, TH.y, 0], [s * 2.1, 1.9, 0], 0.24, KEM)
  DUN(P, [[-3.3, 2.25], [-2.7, 1.1], [-1.4, 0.7], [1.4, 0.7], [2.7, 1.1], [3.3, 2.25], [2.5, 1.75], [-2.5, 1.75]], 1.5, 0, 0, 0, mau)
  for (const s of [-1, 1]) { BOX(P, 5.0, 0.16, 0.1, 0, 1.8, s * 0.78, VANG); HAT(P, 0.3, s * 3.32, 2.42, 0, VANG) }
  if (gon) return
  for (const x of [-1.8, -0.6, 0.6, 1.8]) BOX(P, 0.34, 0.3, 1.3, x, 1.9, 0, G[3])
  for (const x of [-1.2, 0, 1.2]) BOX(P, 0.4, 0.3, 0.06, x, 1.25, 0.76, KEM)
  DUN(P, SAO(0.34), 0.06, 0, TH.y - 1.5, 0.16, VANG)
}
function thuyenLac(P, o, gon = false) { const o2 = coMau(o, mauLop(o)); thuyenLacTinh(P, o2, gon); thuyenLacQuay(P, o2, gon) }


// nhà bóng: bể bóng thành đệm nhiều màu, bốn cột góc đỡ khung, mái bạt sọc nửa sau, cầu trượt nhỏ thả xuống bể, cổng biển trống
function nhaBong(P, o, gon = false) {
  const mau = mauLop(o), W = 6.4, Dp = 5.2, hx = W / 2, hz = Dp / 2, mo = [mau, VC.vang, VC.xanh, VC.hong]
  BOX(P, W + 0.6, 0.12, Dp + 0.6, 0, 0.06, 0, VC.gach)
  if (gon) { BOX(P, W, 0.9, 0.3, 0, 0.57, -hz, mau); for (const s of [-1, 1]) { BOX(P, 0.3, 0.9, Dp, s * hx, 0.57, 0, VC.xanh); BOX(P, hx - 0.9, 0.9, 0.3, s * (hx + 0.9) / 2, 0.57, hz, VC.vang) } } else {
    for (let i = 0; i < 4; i++) BOX(P, W / 4, 0.9, 0.3, -hx + W / 4 * (i + 0.5), 0.57, -hz, mo[i % 4])
    for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) BOX(P, 0.3, 0.9, Dp / 3, s * hx, 0.57, -hz + Dp / 3 * (i + 0.5), mo[(i + (s > 0 ? 1 : 2)) % 4]); BOX(P, hx - 0.9, 0.9, 0.3, s * (hx + 0.9) / 2, 0.57, hz, mo[s > 0 ? 3 : 1]) }
  }
  TAM(P, W - 0.3, Dp - 0.3, 0, 0.44, 0, '#ffcf8a')
  const nx = gon ? 5 : 8, nz = gon ? 4 : 6
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const k = i * 7 + j * 3; HAT(P, 0.27, -hx + 0.45 + (W - 0.9) * i / (nx - 1) + ((j % 2) - 0.5) * 0.22, 0.5 + (k % 3) * 0.05, -hz + 0.45 + (Dp - 0.9) * j / (nz - 1) + ((i % 2) - 0.5) * 0.2, T[k % T.length]) }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { BOX(P, 0.28, 3.0, 0.28, sx * hx, 1.62, sz * hz, KEM); HAT(P, 0.26, sx * hx, 3.3, sz * hz, sx * sz > 0 ? VC.do : VC.vang) }
  for (const s of [-1, 1]) { BOX(P, W, 0.14, 0.14, 0, 3.05, s * hz, KEM); BOX(P, 0.14, 0.14, Dp, s * hx, 3.05, 0, KEM) }
  for (let i = 0; i < 4; i++) BOX(P, W / 4, 0.08, 2.3, -hx + W / 4 * (i + 0.5), 3.16, -hz + 1.15, i % 2 ? KEM : mau) // mái bạt nửa sau
  // cầu trượt nhỏ thả xuống bể
  BOX(P, 1.3, 1.2, 1.3, -hx + 0.95, 0.72, -hz + 0.95, VC.xanh); DOAN(P, [-hx + 0.95, 1.34, -hz + 1.5], [-hx + 0.95, 0.55, -hz + 3.3], 0.95, 0.1, VC.vang)
  if (!gon) for (const s of [-1, 1]) DOAN(P, [-hx + 0.95 + s * 0.5, 1.48, -hz + 1.5], [-hx + 0.95 + s * 0.5, 0.69, -hz + 3.3], 0.1, 0.3, VC.do)
  // cổng trước
  BOX(P, 1.8, 0.14, 0.7, 0, 0.07, hz + 0.6, D[3])
  for (const s of [-1, 1]) BOX(P, 0.2, 2.5, 0.2, s * 1.0, 1.37, hz, KEM)
  BIEN(P, 2.3, 0.62, 0, 2.6, hz, G[1], KEM, 0.14); if (!gon) for (const [dx, c] of [[-0.7, VC.do], [0, VC.vang], [0.7, VC.xanh]]) HAT(P, 0.22, dx, 3.1, hz, c)
}

// nhà hơi: đệm đáy, bốn tháp góc mái nón, thành là ống hơi chồng hai lớp, cổng vòm, dốc hơi phía trước, quạt thổi
function nhaHoi(P, o, gon = false) {
  const mau = mauLop(o), zc = -0.8, zs = zc - 2.6, zt = zc + 2.6, xt = 2.75
  BOX(P, 6.6, 0.7, 6.2, 0, 0.35, zc, mau); BOX(P, 4.7, 0.1, 4.4, 0, 0.72, zc, VC.vang)
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const z = sz < 0 ? zs : zt
    CYL(P, 0.72, 0.8, 3.0, sx * xt, 2.2, z, sx * sz > 0 ? VC.xanh : VC.hong, 6); NON(P, 0.95, 1.15, sx * xt, 3.7, z, VC.do, 6)
  }
  for (const [y, c] of [[1.12, VC.vang], [1.9, VC.do]]) { // ống hơi: mặt sau và hai bên
    TRUN(P, 0.42, 4.3, 0, y, zs, c, 6, 'x', true); for (const s of [-1, 1]) TRUN(P, 0.42, 4.0, s * xt, y, zc, c, 6, 'z', true)
  }
  if (!gon) for (const x of [-1.4, 0, 1.4]) { BOX(P, 0.6, 0.45, 0.6, x, 2.5, zs, KEM); for (const s of [-1, 1]) BOX(P, 0.6, 0.45, 0.6, s * xt, 2.5, zc + x, KEM) }
  CUNG(P, 1.5, 0.36, 0, 0.7, zt, VC.do, 8); for (const s of [-1, 1]) TRUN(P, 0.4, 0.8, s * 2.2, 1.1, zt, VC.vang, 6, 'x', true)
  HOPX(P, 3.0, 0.3, 1.5, 0, 0.36, zt + 1.2, VC.vang, 0.44); for (const s of [-1, 1]) HOPX(P, 0.4, 0.5, 1.6, s * 1.6, 0.42, zt + 1.2, VC.xanh, 0.44)
  CO_NHEO(P, -xt, 4.8, zs, 1.1, VC.vang); CO_NHEO(P, xt, 4.8, zs, 1.1, mau, -1)
  BOX(P, 0.7, 0.6, 0.7, -3.0, 0.3, 3.2, VC.thepDam); if (!gon) TRUN(P, 0.2, 0.9, -3.0, 0.45, 2.6, VC.thep, 5, 'z', true) // quạt thổi
}

// cầu trượt xoắn lớn — CX: bán kính tim máng, số đoạn máng, độ cao đầu và cuối
const CX = { R: 2.05, n: 14, buoc: Math.PI / 5, yTren: 5.0, yDuoi: 0.55 }
function cauTruotXoan(P, o, gon = false) {
  const mau = mauLop(o)
  DIA(P, 3.3, 0, 0.03, 0, MAU.cat, 10)
  CYL(P, 0.95, 1.05, 5.2, 0, 2.6, 0, KEM, 8); for (const y of [1.9, 3.9]) COT(P, 1.03, 0.35, 0, y, 0, mau, 8)
  BOX(P, 0.85, 1.5, 0.12, 0, 0.75, 1.0, VC.toi); CUNG(P, 0.43, 0.1, 0, 1.5, 1.02, G[1], 5)
  CYL(P, 1.8, 1.8, 0.2, 0, 5.2, 0, G[3], 8); VANH(P, 1.8, 1.66, 0.75, 0, 5.3, 0, mau, 8)
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; BOX(P, 0.12, 2.0, 0.12, Math.cos(a) * 1.68, 6.3, Math.sin(a) * 1.68, KEM) }
  NON_SOC(P, 2.25, 1.5, 0, 7.25, 0, VC.do, KEM, 8); HAT(P, 0.22, 0, 8.8, 0, VANG); CO_NHEO(P, 0, 8.85, 0, 0.9, mau)
  // máng xoắn: đi một vòng rưỡi quanh tháp, kết thúc ở bên phải, mũi hướng +z
  const a0 = -CX.n * CX.buoc, pt = (i, r, dy = 0) => { const a = a0 + i * CX.buoc; return [Math.cos(a) * r, CX.yTren - (CX.yTren - CX.yDuoi) * i / CX.n + dy, Math.sin(a) * r] }
  for (let i = 0; i < CX.n; i++) {
    DOAN(P, pt(i, CX.R), pt(i + 1, CX.R), 1.1, 0.12, VC.vang)
    DOAN(P, pt(i, CX.R + 0.56, 0.2), pt(i + 1, CX.R + 0.56, 0.2), 0.12, 0.5, mau)
    if (!gon) DOAN(P, pt(i, CX.R - 0.56, 0.2), pt(i + 1, CX.R - 0.56, 0.2), 0.12, 0.5, mau)
    if (i % 3 === 1 && pt(i, CX.R)[1] > 1.2) { const p = pt(i, CX.R + 0.5); BOX(P, 0.14, p[1], 0.14, p[0], p[1] / 2, p[2], KEM) }
  }
  DOAN(P, [CX.R, CX.yDuoi, 0], [CX.R, 0.36, 1.9], 1.1, 0.12, VC.vang); for (const s of [-1, 1]) DOAN(P, [CX.R + s * 0.56, CX.yDuoi + 0.2, 0], [CX.R + s * 0.56, 0.56, 1.9], 0.12, 0.5, mau)
}

// một xe điện đụng: đáy ở gốc, mũi hướng +z — vành cao su, thân, nắp mũi vát, lưng ghế, vô lăng, cần lấy điện
function XE_DUNG(P, col, gon = false) {
  BOX(P, 1.3, 0.3, 1.75, 0, 0.2, 0, VC.toi); BOX(P, 1.05, 0.42, 1.4, 0, 0.52, 0, col)
  BOX(P, 0.9, 0.5, 0.16, 0, 0.92, -0.56, toi(col, 0.2)); BOX(P, 0.06, 2.3, 0.06, 0, 2.0, -0.62, KL)
  if (gon) return
  HOPX(P, 0.95, 0.16, 0.6, 0, 0.78, 0.42, toi(col, 0.12), 0.35); BOX(P, 0.07, 0.36, 0.07, 0, 0.9, 0.12, DEN); HAT(P, 0.15, 0, 1.1, 0.1, KEM)
  for (const s of [-1, 1]) HAT(P, 0.11, s * 0.36, 0.58, 0.72, SANG)
  HAT(P, 0.1, 0, 3.18, -0.62, VANG)
}
const XD_XE = [{ x: -2.9, z: -1.0, ry: 0.6 }, { x: 0.6, z: 0.9, ry: -1.9 }, { x: 3.1, z: -1.6, ry: 2.6 }]
// sân xe điện đụng: sàn thép, thành cao su viền vàng, sáu cột đỡ giàn đèn, cổng biển trống, chòi điều khiển, ba xe
function sanXeDung(P, o, gon = false) {
  const mau = mauLop(o), W = 10.4, Dp = 7.2, hx = W / 2, hz = Dp / 2
  BOX(P, W + 0.8, 0.25, Dp + 0.8, 0, 0.125, 0, D[2]); BOX(P, W, 0.06, Dp, 0, 0.27, 0, VC.thepDam)
  const thanh = (w, d, x, z) => { BOX(P, w, 0.5, d, x, 0.52, z, VC.toi); BOX(P, w + 0.04, 0.12, d + 0.04, x, 0.83, z, VC.vang) }
  thanh(W + 0.6, 0.3, 0, -hz - 0.15); for (const s of [-1, 1]) { thanh(0.3, Dp, s * (hx + 0.15), 0); thanh(hx - 1.2 + 0.3, 0.3, s * (hx + 1.2 + 0.3) / 2, hz + 0.15) }
  for (const sx of [-1, 0, 1]) for (const sz of [-1, 1]) BOX(P, 0.22, 3.5, 0.22, sx * (hx + 0.15), 2.0, sz * (hz + 0.15), KEM)
  for (const s of [-1, 1]) { BOX(P, W + 0.6, 0.16, 0.16, 0, 3.7, s * (hz + 0.15), mau); BOX(P, 0.16, 0.16, Dp + 0.3, s * (hx + 0.15), 3.7, 0, mau) }
  if (!gon) for (let i = 0; i < 8; i++) for (const s of [-1, 1]) HAT(P, 0.15, -hx + 0.7 + (W - 1.4) * i / 7, 3.52, s * (hz + 0.15), i % 2 ? SANG : VC.do)
  BIEN(P, 3.0, 0.75, 0, 4.2, hz + 0.15, G[1], KEM, 0.16)
  HOPX(P, 2.4, 0.1, 0.9, 0, 0.14, hz + 0.75, D[3], 0.26)
  CHOI(P, hx - 0.4, hz + 1.0, 1.0, 1.5, nhat(mau, 0.5), VC.xanhDam)
  XD_XE.forEach((x, i) => dat(P, (Q) => XE_DUNG(Q, [mau, VC.vang, VC.xanh][i], gon), x.x, x.z, x.ry, 0.3))
}

// quầy ném vòng: quầy ba mặt thấp, bục cọc nón nhiều màu để lộ thiên, vòng đã ném trúng, vách sau có kệ quà dưới mái hiên sọc, biển trống có vòng trên nóc
function quayNemVong(P, o, gon = false) {
  const mau = mauLop(o)
  BOX(P, 4.8, 0.1, 3.8, 0, 0.05, 0, VC.gach)
  BOX(P, 4.6, 0.9, 0.36, 0, 0.55, 1.7, mau); BOX(P, 4.8, 0.1, 0.56, 0, 1.05, 1.7, G[3]); for (const s of [-1, 1]) BOX(P, 0.3, 0.9, 3.3, s * 2.2, 0.55, 0, mau)
  BOX(P, 4.4, 3.0, 0.14, 0, 1.6, -1.75, nhat(mau, 0.55)); for (const s of [-1, 1]) BOX(P, 0.16, 2.9, 0.16, s * 2.2, 1.5, -0.55, KEM)
  for (let i = 0; i < 5; i++) HOPX(P, 0.94, 0.08, 1.5, -1.88 + i * 0.94, 3.08, -1.12, i % 2 ? KEM : VC.do, 0.2)
  if (!gon) for (let i = 0; i < 5; i++) DUN(P, [[-0.47, 0], [0.47, 0], [0, -0.4]], 0.05, -1.88 + i * 0.94, 2.9, -0.4, i % 2 ? VC.do : KEM)
  BOX(P, 3.4, 0.3, 1.9, 0, 0.25, 0.35, G[2])
  const nc = gon ? 3 : 4, px = (i) => -1.2 + 2.4 * i / (nc - 1), pz = (j) => -0.3 + j * 0.65
  for (let i = 0; i < nc; i++) for (let j = 0; j < (gon === 2 ? 2 : 3); j++) NON(P, 0.14, 0.6, px(i), 0.4, pz(j), T[(i * 3 + j * 5) % T.length], 4)
  for (const [i, j, y] of gon ? [[0, 0, 0.5]] : [[0, 0, 0.5], [2, 1, 0.58], [3, 2, 0.48]]) VONG(P, 0.26, 0.06, px(i), y, pz(j), [VC.do, VC.xanh, VC.vang][j], 6, true)
  if (gon !== 2) for (let i = 0; i < 2; i++) VONG(P, 0.26, 0.06, 1.5, 1.15 + i * 0.1, 1.7, i ? VC.xanh : VC.do, 6, true) // chồng vòng trên quầy
  if (!gon) { BOX(P, 3.8, 0.08, 0.45, 0, 1.2, -1.45, G[3]); DUN(P, SAO(0.34), 0.16, -1.2, 1.6, -1.45, VANG); BALL(P, 0.32, 0, 1.56, -1.45, VC.hong); BOX(P, 0.5, 0.5, 0.4, 1.2, 1.49, -1.45, VC.xanh); BOX(P, 0.54, 0.12, 0.44, 1.2, 1.49, -1.45, VC.vang) }
  BIEN(P, 2.6, 0.6, 0, 3.6, -1.75, G[1], KEM, 0.14); VONG(P, 0.42, 0.09, 0, 4.36, -1.75, VC.do, 8)
}

// quầy bắn bóng nước: vách đích cao có ba hàng bóng nước, mái hiên ngắn sọc xanh, hai cột treo dây cờ, ba súng nước đồ chơi trên quầy, máng hứng nước, giọt nước lớn trên nóc
function quayBanBongNuoc(P, o, gon = false) {
  const mau = mauLop(o)
  BOX(P, 4.8, 0.1, 3.8, 0, 0.05, 0, VC.gach)
  BOX(P, 4.6, 3.1, 0.16, 0, 1.65, -1.75, VC.xanhDam); for (const s of [-1, 1]) { BOX(P, 0.15, 1.5, 3.3, s * 2.25, 0.85, 0, nhat(mau, 0.35)); BOX(P, 0.2, 3.9, 0.2, s * 2.3, 2.05, -1.75, KEM); HAT(P, 0.2, s * 2.3, 4.1, -1.75, VC.vang) }
  for (let i = 0; i < 5; i++) HOPX(P, 0.92, 0.08, 0.9, -1.84 + i * 0.92, 3.22, -1.32, i % 2 ? KEM : VC.xanh, 0.25)
  BOX(P, 4.6, 0.9, 0.4, 0, 0.55, 1.7, mau); BOX(P, 4.8, 0.1, 0.6, 0, 1.05, 1.7, G[3]); BOX(P, 2.4, 0.5, 0.05, 0, 0.6, 1.92, KEM)
  ;[-1.4, 0, 1.4].forEach((x, i) => { // súng nước đồ chơi: thân màu tươi, vòi vàng, bình nước trong trên lưng
    const c = [VC.cam, VC.la, VC.hong][i]
    BOX(P, 0.1, 0.3, 0.1, x, 1.25, 1.7, KL); BOX(P, 0.24, 0.26, 0.75, x, 1.5, 1.5, c); BOX(P, 0.12, 0.12, 0.3, x, 1.5, 1.0, VC.vang); if (!gon) BOX(P, 0.26, 0.3, 0.26, x, 1.78, 1.65, N[0])
  })
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) { if (gon && r === 2) continue; const k = r * 5 + c; BALL(P, 0.25, -1.6 + c * 0.8, 1.2 + r * 0.66, -1.48, T[(k * 3 + 1) % T.length], 1, 1.2, 1) }
  BOX(P, 4.2, 0.3, 0.6, 0, 0.5, -1.3, VC.thep); TAM(P, 4.0, 0.42, 0, 0.66, -1.3, N[1])
  DUN(P, [[0, 0.62], [0.3, 0.1], [0.36, -0.2], [0.2, -0.46], [0, -0.54], [-0.2, -0.46], [-0.36, -0.2], [-0.3, 0.1]], 0.18, 0, 4.1, -1.75, N[0])
  if (gon) return
  DAY_CO(P, -2.2, 2.2, 3.95, -1.6, 6, 0.2, 0.2)
  DIA(P, 0.6, 0.9, 0.11, 0.5, N[1], 7); CYL(P, 0.24, 0.18, 0.4, -1.5, 0.3, 0.4, VC.do, 6)
}

// quầy kẹo bông: xe đẩy hai bánh, nồi quay kẹo có bông đang lên, giá cắm ba cây kẹo bông, mái dù sọc, một cây kẹo bông lớn trên đỉnh dù
function quayKeoBong(P, o, gon = false) {
  const mau = mauLop(o)
  BOX(P, 2.2, 0.8, 1.1, 0, 0.98, 0, mau); BOX(P, 2.4, 0.08, 1.3, 0, 1.42, 0, KEM)
  for (const s of [-1, 1]) { BANH(P, 0.52, 0.14, s * 1.2, 0.52, -0.1, X[0], gon ? 6 : 8); if (!gon) HAT(P, 0.16, s * 1.3, 0.52, -0.1, VANG) }
  BOX(P, 0.1, 0.58, 0.1, 0, 0.29, 0.45, X[1])
  for (const s of [-1, 1]) THANH(P, [s * 0.9, 1.25, -0.55], [s * 0.9, 1.5, -1.15], 0.08, KL); BOX(P, 1.9, 0.08, 0.08, 0, 1.5, -1.15, G[1])
  if (!gon) VANH(P, 0.52, 0.42, 0.26, -0.55, 1.46, 0.05, VC.thep, 8); BALL(P, 0.36, -0.55, 1.78, 0.05, VC.hongNhat, 1, 0.8, 1)
  ;(gon ? [VC.hong] : [VC.hong, N[1], '#fff0a8']).forEach((c, i) => { const x = (gon ? 0.6 : 0.32) + i * 0.36, z = i % 2 ? 0.25 : -0.05; BOX(P, 0.05, 0.6, 0.05, x, 1.74, z, KEM); BALL(P, 0.26, x, 2.22, z, c, 1, 1.25, 1) })
  BOX(P, 0.08, 1.9, 0.08, 0, 2.4, -0.5, KEM); NON_SOC(P, 1.5, 0.6, 0, 3.3, -0.5, VC.hong, KEM, 8)
  CYL(P, 0.17, 0.03, 0.6, 0, 4.15, -0.5, KEM, 5); BALL(P, 0.48, 0, 4.75, -0.5, VC.hong, 1, 1.15, 1)
}

// mê cung hàng rào thấp — MC: số ô mỗi chiều, cỡ ô, bề dày và chiều cao hàng rào
const MC = { n: 7, o: 1.8, day: 0.44, cao: 0.95 }
// sinh mê cung "hoàn hảo" (mọi ô tới được, một đường duy nhất) bằng đi sâu với hạt giống cố định; ô giữa là đích, cửa vào ở giữa mặt trước.
// Trả về danh sách đoạn hàng rào đã gộp [x0, x1, z0, z1] — dùng cho cả hình vẽ lẫn hộp cản.
function meCungTuong() {
  const n = MC.n, R = rng(7261), H = Array.from({ length: n + 1 }, () => Array(n).fill(true)), V = Array.from({ length: n }, () => Array(n + 1).fill(true))
  const tham = Array.from({ length: n }, () => Array(n).fill(false)), g = (n - 1) / 2, st = [[g, g]]; tham[g][g] = true
  while (st.length) {
    const [r, c] = st[st.length - 1], ke = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n && !tham[a][b])
    if (!ke.length) { st.pop(); continue }
    const [a, b] = ke[Math.floor(R() * ke.length)]
    if (a !== r) H[Math.max(a, r)][c] = false; else V[r][Math.max(b, c)] = false
    tham[a][b] = true; st.push([a, b])
  }
  H[n][g] = false // cửa vào
  const L = n * MC.o / 2, d = MC.day / 2, ds = []
  for (let r = 0; r <= n; r++) for (let c = 0; c < n; c++) if (H[r][c]) { let e = c; while (e + 1 < n && H[r][e + 1]) e++; ds.push([-L + c * MC.o - d, -L + (e + 1) * MC.o + d, -L + r * MC.o - d, -L + r * MC.o + d]); c = e }
  for (let c = 0; c <= n; c++) for (let r = 0; r < n; r++) if (V[r][c]) { let e = r; while (e + 1 < n && V[e + 1][c]) e++; ds.push([-L + c * MC.o - d, -L + c * MC.o + d, -L + r * MC.o - d, -L + (e + 1) * MC.o + d]); r = e }
  return ds.map((h) => h.map((v) => Math.round(v * 100) / 100))
}
const MC_TUONG = meCungTuong()
function meCung(P, o, gon = false) {
  const mau = mauLop(o), L = MC.n * MC.o / 2
  TAM(P, L * 2 + 0.8, L * 2 + 0.8, 0, 0.03, 0, MAU.duong)
  MC_TUONG.forEach(([x0, x1, z0, z1], i) => {
    BOX(P, x1 - x0, MC.cao, z1 - z0, (x0 + x1) / 2, MC.cao / 2, (z0 + z1) / 2, i % 2 ? LA[0] : LA[1])
    if (!gon && i % 3 === 0) HAT(P, 0.2, i % 2 ? x0 + 0.22 : x1 - 0.22, MC.cao + 0.1, i % 2 ? z0 + 0.22 : z1 - 0.22, T[i % T.length])
  })
  // đích ở ô giữa: bệ đá + ngôi sao
  CYL(P, 0.32, 0.38, 0.9, 0, 0.45, 0, D[3], 6); DUN(P, SAO(0.5), 0.14, 0, 1.55, 0, VANG)
  // cổng vào
  for (const s of [-1, 1]) { BOX(P, 0.26, 2.5, 0.26, s * 0.95, 1.25, L, G[1]); HAT(P, 0.2, s * 0.95, 2.65, L, mau) }
  BIEN(P, 2.3, 0.6, 0, 2.3, L, G[1], KEM, 0.14)
}

// sân khấu rối nhỏ: rạp gỗ có ô sân khấu, bệ sọc, màn đỏ, mái đầu hồi, hai con rối đang diễn, hai ghế băng cho khán giả
function sanKhauRoi(P, o) {
  const mau = mauLop(o), z0 = -1.0
  for (const s of [-1, 1]) BOX(P, 0.4, 3.0, 1.2, s * 1.5, 1.5, z0, G[1])
  for (let i = 0; i < 5; i++) BOX(P, 0.52, 1.3, 0.12, -1.04 + i * 0.52, 0.65, z0 + 0.56, i % 2 ? KEM : mau)
  BOX(P, 2.6, 2.9, 0.1, 0, 1.45, z0 - 0.52, VC.xanhDam)
  BOX(P, 3.4, 0.4, 1.3, 0, 3.2, z0, G[1]); GABLE(P, 3.8, 0.9, 1.5, 0, 3.4, z0, VC.do); HAT(P, 0.2, 0, 4.4, z0, VANG)
  BOX(P, 2.8, 0.12, 0.5, 0, 1.36, z0 + 0.45, G[3])
  for (const s of [-1, 1]) BOX(P, 0.42, 1.5, 0.08, s * 1.1, 2.2, z0 + 0.5, VC.do); BOX(P, 2.6, 0.3, 0.1, 0, 2.86, z0 + 0.52, VC.doDam)
  // rối mũ nhọn
  NON(P, 0.27, 0.55, -0.5, 1.42, z0 + 0.2, mau, 5); BOX(P, 0.36, 0.36, 0.32, -0.5, 2.1, z0 + 0.2, '#ffe0b8'); NON(P, 0.22, 0.4, -0.5, 2.28, z0 + 0.2, VC.vang, 4); BOX(P, 0.74, 0.1, 0.1, -0.5, 1.78, z0 + 0.22, mau)
  // rối tai tròn
  NON(P, 0.27, 0.55, 0.5, 1.42, z0 + 0.2, VC.xanh, 5); BALL(P, 0.25, 0.5, 2.08, z0 + 0.2, '#f4c9a0'); for (const s of [-1, 1]) HAT(P, 0.12, 0.5 + s * 0.22, 2.3, z0 + 0.2, '#f4c9a0'); BOX(P, 0.74, 0.1, 0.1, 0.5, 1.78, z0 + 0.22, VC.xanh)
  for (const z of [1.0, 1.9]) { BOX(P, 2.2, 0.1, 0.42, 0, 0.42, z, G[3]); for (const s of [-1, 1]) BOX(P, 0.12, 0.38, 0.36, s * 0.85, 0.19, z, G[0]) }
}

// ════════ THỂ THAO ════════
const _tron2 = (v) => Math.round(v * 100) / 100
// mặt sân: mặt nền ở y = 0,10; ô màu ở 0,115; vạch ở 0,13 (xếp lớp để không nháy)
const Y_O = 0.115, Y_V = 0.13
const VACH = (P, w, d, x, z, col = KEM) => TAM(P, w, d, x, Y_V, z, col)
// khung chữ nhật bằng vạch: tâm (x, z), rộng w × sâu d, nét v
const VACH_KHUNG = (P, w, d, x, z, v = 0.1, col = KEM) => { for (const s of [-1, 1]) { VACH(P, w + v, v, x, z + s * d / 2, col); VACH(P, v, d, x + s * w / 2, z, col) } }
// lưới giữa sân chạy dọc z tại x = 0: hai cột, tấm lưới, băng trên màu col
function LUOI_SAN(P, cao, dai, col, hLuoi = 0.7, cot = X[1]) {
  for (const s of [-1, 1]) BOX(P, 0.14, cao + 0.08, 0.14, 0, (cao + 0.08) / 2, s * (dai / 2 + 0.07), cot)
  BOX(P, 0.05, hLuoi, dai, 0, cao - hLuoi / 2 - 0.05, 0, '#e6edf2'); BOX(P, 0.09, 0.12, dai, 0, cao, 0, col)
}

// sân bóng rổ: sân gỗ trên nền xanh, vạch đủ (biên, giữa sân, vòng giữa, vùng cấm màu lớp, vòng ném phạt, vạch ba điểm), hai trụ rổ có bảng, bóng, hai ghế băng
function sanBongRo(P, o, gon = false) {
  const mau = mauLop(o), L = 14, W = 8
  BOX(P, L + 1.4, 0.1, W + 1.2, 0, 0.05, 0, VC.sanXanh); TAM(P, L, W, 0, 0.105, 0, VC.sanGo)
  VACH_KHUNG(P, L, W, 0, 0); VACH(P, 0.1, W, 0, 0); VACH_TRON(P, 1.1, 1.2, 0, Y_V, 0, KEM, gon ? 8 : 14)
  for (const s of [-1, 1]) {
    TAM(P, 2.9, 2.4, s * 5.55, Y_O, 0, mau); VACH(P, 0.1, 2.4, s * 4.1, 0); for (const t of [-1, 1]) VACH(P, 2.9, 0.1, s * 5.55, t * 1.2)
    VACH_TRON(P, 1.1, 1.2, s * 4.1, Y_V, 0, KEM, gon ? 5 : 8, s < 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI)
    VACH_TRON(P, 3.45, 3.55, s * 6.2, Y_V, 0, KEM, gon ? 7 : 12, s < 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI); for (const t of [-1, 1]) VACH(P, 0.8, 0.1, s * 6.6, t * 3.5)
    // trụ rổ
    BOX(P, 0.22, 3.0, 0.22, s * 7.5, 1.5, 0, X[1]); BOX(P, 0.42, 1.2, 0.42, s * 7.5, 0.7, 0, mau); THANH(P, [s * 7.5, 2.9, 0], [s * 6.78, 3.1, 0], 0.16, X[1])
    BOX(P, 0.1, 1.15, 1.75, s * 6.7, 3.25, 0, KEM); BOX(P, 0.05, 0.45, 0.6, s * 6.63, 3.0, 0, VC.do)
    VONG(P, 0.36, 0.05, s * 6.25, 2.85, 0, VC.cam, gon ? 6 : 8, true); COT(P, 0.2, 0.45, s * 6.25, 2.38, 0, KEM, 6, 0.34)
  }
  BALL(P, 0.24, 1.2, 0.36, 1.4, VC.cam)
  for (const x of [-3.0, 3.0]) (gon ? GHE_GON : GHE)(P, x, -4.25)
}

// một cây vợt cầu lông nằm trên sân: cán hướng +z
function VOT(P, x, z, ry, col) { dat(P, (Q) => { BOX(Q, 0.07, 0.06, 0.6, 0, 0.16, 0.3, col); VONG(Q, 0.22, 0.05, 0, 0.16, -0.2, col, 6, true); DIA(Q, 0.2, 0, 0.16, -0.2, KEM, 6) }, x, z, ry) }
// sân cầu lông: sân xanh lá có vạch đơn – đôi, lưới cao ngang ngực, ghế trọng tài cao, hai cây vợt và quả cầu
function sanCauLong(P, o, gon = false) {
  const mau = mauLop(o), L = 10.4, W = 4.8
  BOX(P, L + 1.0, 0.1, W + 1.4, 0, 0.05, 0, toi(VC.sanLa, 0.2)); TAM(P, L, W, 0, 0.105, 0, VC.sanLa)
  VACH_KHUNG(P, L, W, 0, 0); for (const s of [-1, 1]) { VACH(P, L, 0.08, 0, s * 2.05); VACH(P, 0.08, W, s * 1.5, 0); VACH(P, 0.08, W, s * 4.6, 0); VACH(P, 3.7, 0.08, s * 3.35, 0) }
  LUOI_SAN(P, 1.55, W + 0.3, mau)
  // ghế trọng tài
  for (const s of [-1, 1]) BOX(P, 0.1, 1.7, 0.6, s * 0.3, 0.85, -2.95, KEM); BOX(P, 0.7, 0.1, 0.6, 0, 1.5, -2.95, mau); BOX(P, 0.7, 0.6, 0.1, 0, 1.85, -3.22, mau)
  if (gon) return
  for (const y of [0.5, 1.0]) BOX(P, 0.6, 0.08, 0.08, 0, y, -2.67, KEM)
  VOT(P, -2.6, 0.5, 0.7, VC.do); VOT(P, 3.0, -0.7, -2.3, VC.xanhDam); NON(P, 0.17, 0.32, -2.0, 0.11, 0.2, KEM, 5); HAT(P, 0.09, -2.0, 0.46, 0.2, VC.do)
}

// bàn bóng bàn: mặt bàn xanh có vạch, lưới, chân khung, hai vợt và bóng
function banBongBan(P, o) {
  const mau = mauLop(o)
  TAM(P, 3.8, 2.6, 0, 0.06, 0, '#cfd9e6')
  BOX(P, 2.74, 0.1, 1.52, 0, 0.78, 0, VC.xanhDam)
  for (const s of [-1, 1]) { TAM(P, 2.74, 0.07, 0, 0.835, s * 0.72, KEM); TAM(P, 0.07, 1.52, s * 1.33, 0.835, 0, KEM) } TAM(P, 2.74, 0.06, 0, 0.835, 0, KEM)
  BOX(P, 0.05, 0.17, 1.72, 0, 0.92, 0, KEM); for (const s of [-1, 1]) BOX(P, 0.07, 0.24, 0.07, 0, 0.93, s * 0.86, X[0])
  for (const x of [-0.95, 0.95]) { for (const s of [-1, 1]) BOX(P, 0.09, 0.72, 0.09, x, 0.36, s * 0.55, mau); BOX(P, 0.09, 0.09, 1.1, x, 0.3, 0, mau) }
  BOX(P, 1.9, 0.1, 0.09, 0, 0.66, 0, mau)
  for (const [x, z, c, a] of [[-0.9, 0.35, VC.do, 0.5], [0.85, -0.3, VC.toi, -2.4]]) { CYL(P, 0.16, 0.16, 0.05, x, 0.86, z, c, 6); BOX(P, 0.08, 0.05, 0.22, x + Math.sin(a) * 0.24, 0.86, z + Math.cos(a) * 0.24, G[3], a) }
  HAT(P, 0.08, 0.3, 0.9, 0.2, VC.cam)
}

// bể bơi: thềm gạch quanh bể, mặt nước hai độ sâu, ba dây phao chia làn, bốn bục xuất phát, tháp cầu nhảy có ván nhún, cầu nhảy thấp, tay vịn lên xuống, ghế cứu hộ có dù, ghế nằm, phao
function beBoi(P, o, gon = false) {
  const mau = mauLop(o), bx = 6.5, bz = 3.3
  for (const s of [-1, 1]) { BOX(P, 17, 0.3, 2.2, 0, 0.15, s * (bz + 1.1), VC.gach); BOX(P, 2.0, 0.3, bz * 2, s * (bx + 1.0), 0.15, 0, VC.gach) }
  for (const s of [-1, 1]) { TAM(P, bx * 2 + 0.5, 0.25, 0, 0.305, s * (bz + 0.125), N[2]); TAM(P, 0.25, bz * 2, s * (bx + 0.125), 0.305, 0, N[2]) }
  TAM(P, bx * 2, bz * 2, 0, 0.2, 0, N[0]); TAM(P, 4.2, bz * 2, bx - 2.1, 0.205, 0, '#5fb8e8')
  const nd = gon ? 4 : 8
  for (const z of [-1.65, 0, 1.65]) for (let i = 0; i < nd; i++) TAM(P, bx * 2 / nd, 0.16, -bx + bx * 2 / nd * (i + 0.5), 0.215, z, i % 2 ? VC.do : KEM)
  for (let i = 0; i < 4; i++) { const z = -2.475 + i * 1.65; BOX(P, 0.6, 0.4, 0.6, -bx - 0.5, 0.5, z, KEM); HOPX(P, 0.64, 0.1, 0.64, -bx - 0.5, 0.76, z, mau, 0, -0.16) } // bục xuất phát
  // tháp cầu nhảy ở đầu sâu
  for (const s of [-1, 1]) BOX(P, 0.18, 2.7, 0.18, bx + 1.4, 1.65, s * 0.5, KEM)
  BOX(P, 1.5, 0.14, 1.3, bx + 0.95, 3.0, 0, KEM); BOX(P, 2.7, 0.09, 0.6, bx - 0.4, 3.1, 0, VC.xanh)
  for (const s of [-1, 1]) BOX(P, 0.08, 3.4, 0.08, bx + 1.75, 1.7, s * 0.3, KL)
  for (let i = 0; i < (gon ? 3 : 5); i++) BOX(P, 0.08, 0.08, 0.6, bx + 1.75, 0.7 + i * (gon ? 1.0 : 0.56), 0, KL)
  BOX(P, 0.5, 0.6, 0.6, bx + 0.9, 0.6, 2.2, KEM); BOX(P, 2.1, 0.08, 0.5, bx - 0.1, 0.94, 2.2, VC.cam) // cầu nhảy thấp
  for (const x of [-3, 3]) for (const s of [-1, 1]) CUNG(P, 0.36, 0.05, x + s * 0.28, 0.3, bz + 0.1, KL, 4, Math.PI, 0, Math.PI / 2) // tay vịn lên xuống
  // ghế cứu hộ
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) THANH(P, [sx * 0.55, 0.3, -bz - 1.3 + sz * 0.45], [sx * 0.32, 1.9, -bz - 1.3 + sz * 0.3], 0.1, KEM)
  BOX(P, 0.8, 0.1, 0.75, 0, 1.95, -bz - 1.3, mau); BOX(P, 0.8, 0.6, 0.1, 0, 2.3, -bz - 1.65, mau)
  BOX(P, 0.07, 1.5, 0.07, 0.3, 2.7, -bz - 1.6, KEM); NON_SOC(P, 1.15, 0.4, 0.3, 3.4, -bz - 1.6, VC.do, KEM, 6)
  if (gon) { for (const x of [4.2, 5.6]) BOX(P, 0.7, 0.4, 1.5, x, 0.5, bz + 1.2, KEM); return }
  VONG(P, 0.26, 0.08, -0.62, 1.2, -bz - 1.3, VC.do, 6)
  for (const x of [4.2, 5.6]) { BOX(P, 0.7, 0.12, 1.5, x, 0.6, bz + 1.2, KEM); HOPX(P, 0.7, 0.1, 0.7, x, 0.85, bz + 0.62, [mau, VC.vang][x > 5 ? 1 : 0], -0.7); for (const z of [0.7, 1.7]) BOX(P, 0.6, 0.26, 0.1, x, 0.43, bz + z, KEM) }
  VONG(P, 0.42, 0.15, -2.0, 0.3, 0.9, VC.hong, 8, true); BALL(P, 0.3, 1.6, 0.42, -1.2, VC.vang); BOX(P, 0.32, 0.32, 0.08, 1.6, 0.42, -1.2, VC.do)
}

// đường chạy: một đoạn cong nửa vòng bốn làn có vạch, hai đoạn thẳng ra mặt trước, vạch xuất phát có bàn đạp, vạch đích có băng, hai rào, cỏ trong lòng
const DC = { z: 1.6, r0: 2.6, lan: 4, thang: 3.4 }
function duongChay(P, o, gon = false) {
  const mau = mauLop(o), r1 = DC.r0 + DC.lan, zt = DC.z + DC.thang / 2, seg = gon ? 8 : 14
  VACH_TRON(P, 0, DC.r0 - 0.05, 0, 0.04, DC.z, CO[1], seg, 0, Math.PI); TAM(P, DC.r0 * 2 - 0.1, DC.thang, 0, 0.04, zt, CO[1])
  VACH_TRON(P, DC.r0, r1, 0, 0.05, DC.z, VC.caoSu, seg, 0, Math.PI)
  for (const s of [-1, 1]) TAM(P, DC.lan, DC.thang, s * (DC.r0 + DC.lan / 2), 0.05, zt, VC.caoSu)
  for (let i = 0; i <= DC.lan; i++) { const r = DC.r0 + i; VACH_TRON(P, r - 0.05, r + 0.05, 0, 0.065, DC.z, KEM, seg, 0, Math.PI); for (const s of [-1, 1]) TAM(P, 0.1, DC.thang, s * r, 0.065, zt, KEM) }
  TAM(P, DC.lan, 0.16, DC.r0 + DC.lan / 2, 0.07, DC.z + 2.6, KEM); TAM(P, DC.lan, 0.16, -DC.r0 - DC.lan / 2, 0.07, DC.z + 2.6, KEM)
  for (let i = 0; i < DC.lan; i++) HOPX(P, 0.5, 0.14, 0.4, DC.r0 + 0.5 + i, 0.15, DC.z + 3.0, VC.thepDam, -0.5) // bàn đạp xuất phát
  for (const x of [-DC.r0 + 0.1, -r1 - 0.1]) BOX(P, 0.12, 1.3, 0.12, x, 0.65, DC.z + 2.6, KEM); BOX(P, DC.lan + 0.2, 0.14, 0.05, -DC.r0 - DC.lan / 2, 1.1, DC.z + 2.6, VC.do) // băng đích
  for (const x of [-DC.r0 - 1.5, -DC.r0 - 2.5]) { for (const s of [-1, 1]) BOX(P, 0.08, 0.8, 0.08, x + s * 0.4, 0.4, DC.z + 0.9, KEM); BOX(P, 0.9, 0.14, 0.06, x, 0.78, DC.z + 0.9, mau) } // rào
  if (gon) return
  for (const [x, z] of [[-1.2, 0.6], [0, -0.2], [1.2, 0.6]]) NON(P, 0.16, 0.4, x, 0.04, z, VC.cam, 4)
  CO_NHEO(P, 0, 0, 2.6, 2.2, mau)
}

// tường leo: ba tấm tường (giữa đứng, trái xoay vào, phải ngả ra trước), mấu bám ba màu, hai dây thả, chuông trên đỉnh, đệm rơi, thanh chống sau
function tuongLeo(P, o, gon = false) {
  const mau = mauLop(o), E = new THREE.Euler(), v = new THREE.Vector3()
  BOX(P, 7.2, 0.12, 4.2, 0, 0.06, 0, VC.beTong)
  const tam = [{ w: 2.4, h: 6.0, x: 0, z: -1.2, rx: 0, ry: 0, c: '#d9c7a8', m: VC.do }, { w: 2.2, h: 5.2, x: -2.15, z: -0.95, rx: 0, ry: 0.38, c: '#cdb892', m: VC.xanh }, { w: 2.2, h: 5.6, x: 2.15, z: -0.8, rx: 0.16, ry: -0.38, c: '#e3d3b6', m: VC.vang }]
  for (const t of tam) {
    HOPX(P, t.w, t.h, 0.5, t.x, t.h / 2 + 0.1, t.z, t.c, t.rx, 0, t.ry)
    const tai = (lx, ly, lz) => { v.set(lx, ly, lz).applyEuler(E.set(t.rx, t.ry, 0, 'YXZ')); return [v.x + t.x, v.y + t.h / 2 + 0.1, v.z + t.z] }
    const dinh = tai(0, t.h / 2 + 0.1, 0); HOPX(P, t.w + 0.1, 0.2, 0.6, dinh[0], dinh[1], dinh[2], mau, t.rx, 0, t.ry)
    const n = gon ? 5 : 9
    for (let i = 0; i < n; i++) { const p = tai(((i * 5) % 7 - 3) * t.w / 8, -t.h / 2 + 0.6 + (t.h - 1.0) * i / (n - 1), 0.3); HAT(P, 0.15, p[0], p[1], p[2], i % 3 === 2 ? KEM : t.m) }
  }
  BOX(P, 6.8, 0.3, 1.8, 0, 0.27, 0.45, VC.nem); BOX(P, 6.8, 0.31, 0.3, 0, 0.27, 0.45, VC.do) // đệm rơi
  for (const x of [-0.5, 0.6]) BOX(P, 0.07, 5.0, 0.07, x, 3.5, -0.9, KEM) // dây thả
  HAT(P, 0.2, 0, 6.5, -1.1, VANG); CO_NHEO(P, 2.4, 5.6, -1.5, 1.2, mau)
  for (const x of [-1.0, 1.0]) THANH(P, [x, 5.6, -1.45], [x, 0.1, -2.0], 0.16, VC.thepDam)
}

// một tấm ván trượt: mũi hướng +z, bánh chạm y = 0
function VAN(P, x, y, z, ry, col) { dat(P, (Q) => { BOX(Q, 0.28, 0.06, 0.95, 0, 0.16, 0, col); for (const s of [-1, 1]) BOX(Q, 0.34, 0.12, 0.14, 0, 0.07, s * 0.3, VC.toi) }, x, z, ry, y) }
// sân trượt ván: nền bê tông, ống nửa (hai vách cong đối nhau, đáy phẳng, mép sắt, lan can), bục dốc hai đầu, thanh trượt, bục thấp, bậc thang có tay vịn, hai ván
function sanTruotVan(P, o, gon = false) {
  const mau = mauLop(o), go = '#e3c9a0'
  BOX(P, 15.2, 0.1, 9.2, 0, 0.05, 0, VC.beTong)
  // ống nửa: mặt cắt một vách = sàn đứng trên cao + cung cong xuống đáy
  const mc = [[0, 0], [2.9, 0], [2.9, 0.1], [2.135, 0.252], [1.486, 0.686], [1.052, 1.335], [0.9, 2.1], [0, 2.1]], zo = -2.2
  DUN(P, mc, 4.0, -7.2, 0.1, zo, go); DUN(P, mc.map(([x, y]) => [-x, y]), 4.0, 0, 0.1, zo, go); BOX(P, 1.4, 0.1, 4.0, -3.6, 0.15, zo, go)
  for (const s of [-1, 1]) { TRUN(P, 0.08, 4.0, -3.6 + s * 2.7, 2.22, zo, KL, 4, 'z'); BOX(P, 0.1, 0.9, 4.0, -3.6 + s * 3.55, 2.65, zo, mau) }
  // bục dốc hai đầu
  DUN(P, [[0, 0], [1.6, 0], [1.6, 0.8]], 2.4, 2.4, 0.1, -2.6, VC.beTongDam); BOX(P, 1.4, 0.8, 2.4, 4.7, 0.5, -2.6, VC.beTongDam); DUN(P, [[0, 0], [-1.6, 0], [-1.6, 0.8]], 2.4, 7.0, 0.1, -2.6, VC.beTongDam)
  BOX(P, 1.4, 0.06, 0.2, 4.7, 0.92, -1.5, mau)
  // thanh trượt + bục thấp
  THANH(P, [-1.5, 0.55, 2.6], [2.5, 0.55, 2.6], 0.1, VC.do); for (const x of [-1.2, 2.2]) BOX(P, 0.1, 0.45, 0.1, x, 0.32, 2.6, VC.do)
  BOX(P, 2.4, 0.3, 1.2, 5.0, 0.25, 2.2, VC.beTongDam); BOX(P, 2.44, 0.08, 0.14, 5.0, 0.37, 2.76, mau)
  // bậc thang có tay vịn
  for (let i = 0; i < 3; i++) BOX(P, 2.0, 0.24 * (3 - i), 0.6, -5.6, 0.1 + 0.12 * (3 - i), 1.9 + i * 0.6, VC.beTongDam)
  THANH(P, [-5.6, 1.3, 1.7], [-5.6, 0.75, 3.4], 0.09, mau); BOX(P, 0.09, 0.5, 0.09, -5.6, 1.05, 1.75, mau); BOX(P, 0.09, 0.5, 0.09, -5.6, 0.55, 3.3, mau)
  VAN(P, -3.6, 0.2, -1.6, 0.5, mau); VAN(P, 1.0, 0.1, 1.2, -1.1, VC.vang)
  if (gon) { GHE_GON(P, 6.3, -4.2); return }
  for (const [x, z] of [[3.0, 0.6], [-0.6, -0.9]]) NON(P, 0.16, 0.4, x, 0.1, z, VC.cam, 4)
  GHE(P, 6.3, -4.2, 1.8)
}

// sân bóng chuyền: sân cát viền dây xanh, lưới cao có cột bọc đệm và hai cần giới hạn, bục trọng tài, bóng, cào cát, ụ cát
function sanBongChuyen(P, o, gon = false) {
  const mau = mauLop(o)
  BOX(P, 11.4, 0.12, 7.6, 0, 0.06, 0, MAU.cat); VACH_KHUNG(P, 10, 5, 0, 0, 0.12, VC.xanh)
  LUOI_SAN(P, 2.5, 5.9, KEM, 0.95); for (const s of [-1, 1]) { BOX(P, 0.42, 1.3, 0.42, 0, 0.77, s * 3.02, mau); BOX(P, 0.07, 0.9, 0.07, 0, 2.85, s * 2.5, VC.do) }
  BOX(P, 0.09, 0.1, 5.9, 0, 1.52, 0, KEM)
  // bục trọng tài
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) BOX(P, 0.1, 1.5, 0.1, sx * 0.35, 0.87, -3.55 + sz * 0.3, KEM)
  BOX(P, 0.9, 0.1, 0.8, 0, 1.6, -3.55, mau); for (const s of [-1, 1]) BOX(P, 0.08, 0.6, 0.8, s * 0.42, 1.95, -3.55, KEM)
  BALL(P, 0.28, 2.2, 0.4, 1.0, VC.vang)
  if (gon) { GHE_GON(P, 3.0, 3.35); return }
  BOX(P, 0.3, 0.3, 0.08, 2.2, 0.4, 1.0, VC.xanh)
  for (const [x, z, s] of [[-4.6, 3.1, 1], [4.4, -3.0, 0.8], [-3.6, -3.2, 0.7]]) BALL(P, 0.7 * s, x, 0.1, z, toi(MAU.cat, 0.08), 1.3, 0.35, 1)
  THANH(P, [3.6, 0.16, 3.3], [5.0, 0.16, 2.7], 0.08, G[1]); BOX(P, 0.7, 0.08, 0.14, 5.0, 0.16, 2.7, G[0], 1.17)
  GHE(P, 3.0, 3.35, 1.8, Math.PI)
}

// thảm võ có bục: bục gỗ vuông, thảm viền đỏ lòng màu lớp, bậc lên, bao cát treo, giá treo đai năm màu, cồng, hai cờ
function thamVo(P, o, gon = false) {
  const mau = mauLop(o), zc = -0.4
  BOX(P, 7.0, 0.5, 7.0, 0, 0.25, zc, G[2]); TAM(P, 6.8, 6.8, 0, 0.51, zc, VC.do); TAM(P, 5.6, 5.6, 0, 0.52, zc, mau); TAM(P, 2.2, 2.2, 0, 0.53, zc, nhat(mau, 0.35))
  for (const s of [-1, 1]) TAM(P, 0.14, 0.8, s * 0.6, 0.54, zc, KEM)
  BOX(P, 2.2, 0.25, 0.6, 0, 0.125, 3.4, G[1])
  // bao cát
  BOX(P, 0.18, 2.7, 0.18, -2.9, 1.85, zc - 3.0, G[0]); BOX(P, 1.1, 0.14, 0.14, -2.4, 3.1, zc - 3.0, G[0]); BOX(P, 0.07, 0.5, 0.07, -2.0, 2.8, zc - 3.0, KL); CYL(P, 0.3, 0.3, 1.2, -2.0, 1.95, zc - 3.0, VC.do, 6)
  // giá treo đai
  for (const x of [1.5, 3.1]) BOX(P, 0.12, 1.5, 0.12, x, 1.25, zc - 3.1, G[0]); BOX(P, 1.8, 0.1, 0.1, 2.3, 1.95, zc - 3.1, G[1])
  ;[KEM, VC.vang, VC.la, VC.xanh, '#6b4a34'].forEach((c, i) => BOX(P, 0.18, 0.8, 0.06, 1.74 + i * 0.28, 1.5, zc - 3.1, c))
  // cồng
  for (const s of [-1, 1]) BOX(P, 0.12, 2.0, 0.12, s * 0.6, 1.5, zc - 3.15, G[0]); BOX(P, 1.5, 0.12, 0.12, 0, 2.5, zc - 3.15, G[1]); TRUN(P, 0.48, 0.1, 0, 1.85, zc - 3.15, VANG, 8, 'z'); HAT(P, 0.14, 0, 1.85, zc - 3.06, '#d9a400')
  if (gon) return
  CO_NHEO(P, -3.3, 0.5, zc + 3.3, 1.8, mau); CO_NHEO(P, 3.3, 0.5, zc + 3.3, 1.8, VC.vang, -1)
}

// quả cầu đá: đế tròn + ba lông cầu chụm, đáy đế ở (x, y, z), cỡ s
function QUA_CAU(P, x, y, z, s = 1) { CYL(P, 0.2 * s, 0.2 * s, 0.1 * s, x, y + 0.05 * s, z, VC.vang, 6); [VC.do, VC.xanh, KEM].forEach((c, i) => { const a = i * 2.1; THEM(P, new THREE.ConeGeometry(0.09 * s, 0.55 * s, 4).rotateZ(Math.PI).translate(0, 0.33 * s, 0).rotateZ(0.32).rotateY(a).translate(x, y + 0.06 * s, z), c) }) }
// sân đá cầu: sân màu đất nung, vùng hai mét sát lưới tô màu lớp, lưới thấp, cột biểu tượng quả cầu lớn, giá gỗ bày ba quả cầu, quả cầu trên sân, ghế băng
function sanDaCau(P, o, gon = false) {
  const mau = mauLop(o), L = 9.6, W = 4.8
  BOX(P, L + 1.0, 0.1, W + 1.2, 0, 0.05, 0, toi(VC.sanDat, 0.16)); TAM(P, L, W, 0, 0.105, 0, VC.sanDat); TAM(P, 3.2, W, 0, Y_O, 0, nhat(mau, 0.25))
  VACH_KHUNG(P, L, W, 0, 0); for (const s of [-1, 1]) VACH(P, 0.09, W, s * 1.6, 0)
  LUOI_SAN(P, 1.55, W + 0.3, mau, 0.6)
  BOX(P, 0.16, 3.0, 0.16, -4.95, 1.5, -2.7, KEM); BOX(P, 0.5, 0.3, 0.5, -4.95, 0.25, -2.7, D[2]); QUA_CAU(P, -4.95, 3.0, -2.7, 2.6)
  QUA_CAU(P, 2.2, 0.11, 0.6, 1.3)
  BOX(P, 1.5, 0.5, 0.44, 3.3, 0.35, -2.75, G[2]); for (let i = 0; i < (gon ? 1 : 3); i++) QUA_CAU(P, 2.85 + i * 0.45, 0.6, -2.75, 0.8) // giá để cầu
  ;(gon ? GHE_GON : GHE)(P, 3.2, 2.75, 1.8, Math.PI)
  if (!gon) BOX(P, 0.16, 0.34, 0.16, 2.7, 0.72, 2.75, VC.xanh)
}

// bãi xà đơn xà kép: nền cao su, xà đơn ba bậc cao dần, xà kép, khung vòng treo, ghế tập bụng
function baiXa(P, o) {
  const mau = mauLop(o)
  BOX(P, 8.4, 0.1, 4.2, 0, 0.05, 0, VC.caoSu)
  ;[1.6, 2.0, 2.4, 2.4].forEach((h, i) => BOX(P, 0.14, h, 0.14, -3.8 + i, h / 2 + 0.1, -0.6, mau))
  ;[1.5, 1.9, 2.3].forEach((y, i) => BOX(P, 1.0, 0.09, 0.09, -3.3 + i, y + 0.1, -0.6, KL))
  for (const z of [-0.95, -0.3]) { BOX(P, 2.5, 0.09, 0.09, 2.2, 1.4, z, KL); for (const x of [1.3, 3.1]) BOX(P, 0.12, 1.3, 0.12, x, 0.75, z, mau) }
  for (const x of [-3.4, -1.6]) BOX(P, 0.14, 2.8, 0.14, x, 1.5, 1.1, mau); BOX(P, 2.0, 0.12, 0.12, -2.5, 2.9, 1.1, mau)
  for (const s of [-1, 1]) { BOX(P, 0.08, 1.1, 0.08, -2.5 + s * 0.3, 2.3, 1.1, KEM); VONG(P, 0.17, 0.05, -2.5 + s * 0.3, 1.6, 1.1, VC.vang, 6) }
  HOPX(P, 1.7, 0.1, 0.5, 2.4, 0.55, 1.1, VC.nem, 0, 0.3); BOX(P, 0.1, 0.9, 0.5, 3.15, 0.55, 1.1, KL); BOX(P, 0.1, 0.3, 0.5, 1.7, 0.25, 1.1, KL); BOX(P, 0.1, 0.1, 0.7, 3.15, 1.05, 1.1, mau)
}

// bàn cờ khổng lồ: nền đá, 64 ô (ô sẫm màu lớp), thế cờ giữa ván — quân cao ngang hông tự nghĩ dáng khối, hai ghế băng hai bên
const CO_O = 0.8
// [loại, bên (0 = sáng ở mặt trước, 1 = tối), cột 0–7, hàng 0–7 tính từ mặt trước]
const CO_QUAN = [
  ['V', 0, 6, 0], ['X', 0, 5, 0], ['X', 0, 0, 0], ['H', 0, 3, 1], ['T', 0, 4, 2], ['M', 0, 5, 2], ['C', 0, 0, 1], ['C', 0, 1, 1], ['C', 0, 2, 2], ['C', 0, 4, 3], ['C', 0, 6, 1], ['C', 0, 7, 1],
  ['V', 1, 6, 7], ['X', 1, 5, 7], ['X', 1, 0, 7], ['H', 1, 3, 6], ['T', 1, 6, 6], ['M', 1, 2, 5], ['C', 1, 0, 6], ['C', 1, 1, 6], ['C', 1, 3, 4], ['C', 1, 4, 5], ['C', 1, 5, 6], ['C', 1, 7, 6],
]
const coXZ = (c, r) => [_tron2(-2.8 + c * CO_O), _tron2(2.8 - r * CO_O)]
function QUAN_CO(P, loai, col, x, z, huong) {
  const y = 0.15
  if (loai === 'C') { CYL(P, 0.1, 0.25, 0.5, x, y + 0.25, z, col, 5); HAT(P, 0.17, x, y + 0.62, z, col); return }
  CYL(P, 0.2, 0.3, 0.2, x, y + 0.1, z, col, 6)
  if (loai === 'X') { CYL(P, 0.2, 0.24, 0.6, x, y + 0.5, z, col, 6); BOX(P, 0.52, 0.22, 0.52, x, y + 0.9, z, col) }
  if (loai === 'M') { HOPX(P, 0.28, 0.7, 0.3, x, y + 0.5, z, col, huong * 0.25); BOX(P, 0.28, 0.3, 0.55, x, y + 0.92, z + huong * 0.2, col) }
  if (loai === 'T') { CYL(P, 0.06, 0.22, 0.85, x, y + 0.62, z, col, 5); HAT(P, 0.16, x, y + 1.08, z, col, 1, 1.3, 1) }
  if (loai === 'H') { CYL(P, 0.14, 0.24, 0.85, x, y + 0.62, z, col, 6); BALL(P, 0.22, x, y + 1.15, z, col); HAT(P, 0.1, x, y + 1.42, z, VANG) }
  if (loai === 'V') { CYL(P, 0.16, 0.26, 0.95, x, y + 0.67, z, col, 6); BOX(P, 0.42, 0.16, 0.42, x, y + 1.2, z, col); BOX(P, 0.1, 0.4, 0.1, x, y + 1.45, z, VANG); BOX(P, 0.3, 0.1, 0.1, x, y + 1.48, z, VANG) }
}
function banCo(P, o, gon = false) {
  const mau = mauLop(o), toiMau = toi(mau, 0.15)
  BOX(P, 7.6, 0.14, 7.6, 0, 0.07, 0, D[2]); TAM(P, 6.4, 6.4, 0, 0.145, 0, KEM)
  for (let c = 0; c < 8; c++) for (let r = 0; r < 8; r++) if ((c + r) % 2 === 0) { const [x, z] = coXZ(c, r); TAM(P, CO_O, CO_O, x, 0.152, z, toiMau) }
  for (const [loai, ben, c, r] of CO_QUAN) { const [x, z] = coXZ(c, r); QUAN_CO(P, loai, ben ? '#4a4458' : KEM, x, z, ben ? 1 : -1) }
  for (const s of [-1, 1]) (gon ? GHE_GON : GHE)(P, s * 4.15, 0, 1.8, -s * Math.PI / 2)
}

// ════════ DANH MỤC ════════
const _tron = (v) => Math.round(v * 100) / 100
const _quanh = (x, z, r) => [x - r, x + r, z - r, z + r].map(_tron)
// bốn dải cản mỏng quanh một ô (sàn cao, bục, thảm, bể): chỗ đứng bên trong nằm ngoài mọi hộp cản
const vien = (x0, x1, z0, z1, t = 0.3) => [[x0, x1, z0, z0 + t], [x0, x1, z1 - t, z1], [x0, x0 + t, z0, z1], [x1 - t, x1, z0, z1]].map((h) => h.map(_tron))

export const DANH_MUC = [
  // ════════ KHU VUI CHƠI ════════
  {
    ma: 'vc-cong', ten: 'Cổng khu vui chơi', nhom: 'vui-choi', rong: 14, sau: 6,
    chan: [[-4.6, -2.6, -1.0, 1.0], [2.6, 4.6, -1.0, 1.0], [-6.8, -5.0, -0.9, 0.9], [5.4, 6.2, -0.4, 0.4], _quanh(-4.75, 1.0, 0.2), _quanh(4.75, 1.0, 0.2)],
    diem: [{ x: 0, z: 2.6, nhan: 'Vào khu vui chơi' }, { x: -5.9, z: 2.0, nhan: 'Mua vé' }],
    ve: (P, o) => congVuiChoi(P, o),
  },
  {
    ma: 'vc-du-quay-lon', ten: 'Đu quay lớn', nhom: 'vui-choi', rong: 11, sau: 8.5,
    chan: [[-4.8, 4.8, -2.2, 2.2]], diem: [{ x: 0, z: 3.9, nhan: 'Lên đu quay' }],
    ngoi: [[0, 0.75, 0]],
    quay: [{ x: 0, y: DQ.y, z: 0, truc: 'z', kieu: 'tron' }], treo: { n: DQ.n, banKinh: DQ.R },
    veTinh: (P, o) => duQuayTinh(P, o), veQuay: (P, o) => duQuayQuay(P, o), veCabin: (P, o, i) => duQuayCabin(P, o, i),
    ve: (P, o) => duQuay(P, o),
  },
  {
    ma: 'vc-vong-ngua-go', ten: 'Vòng ngựa gỗ', nhom: 'vui-choi', rong: 9, sau: 11,
    chan: [[-4.0, 4.0, -4.0, 4.0]], diem: [{ x: 0, z: 5.2, nhan: 'Cưỡi ngựa gỗ' }],
    ngoi: Array.from({ length: NG.n }, (_, i) => [_tron(Math.cos(ngAng(i)) * NG.R), _tron(ngCao(i) + 0.3), _tron(Math.sin(ngAng(i)) * NG.R)]),
    quay: [{ x: 0, y: 0, z: 0, truc: 'y', kieu: 'tron' }],
    veTinh: (P) => nguaGoTinh(P), veQuay: (P, o) => nguaGoQuay(P, o),
    ve: (P, o) => vongNguaGo(P, o),
  },
  {
    ma: 'vc-tau-luon', ten: 'Tàu lượn nhỏ', nhom: 'vui-choi', rong: 14, sau: 13,
    chan: [[-6.7, 6.7, -3.9, 3.7], [-2.1, 2.1, 3.7, 5.0]], diem: [{ x: 0, z: 6.2, nhan: 'Lên tàu lượn' }],
    chay: { duong: tlNut().map((p) => p.map(_tron)), kin: true },
    veTinh: (P, o) => tauLuonTinh(P, o), veToa: (P, o, i) => tauLuonToa(P, o, i),
    ve: (P, o) => tauLuon(P, o),
  },
  {
    ma: 'vc-thuyen-lac', ten: 'Thuyền lắc', nhom: 'vui-choi', rong: 10, sau: 7.5,
    chan: [[-4.4, 4.4, -1.9, 1.9]], diem: [{ x: 0, z: 3.3, nhan: 'Lên thuyền lắc' }],
    quay: [{ x: 0, y: TH.y, z: 0, truc: 'z', kieu: 'lac', bien: 0.87 }],
    veTinh: (P, o) => thuyenLacTinh(P, o), veQuay: (P, o) => thuyenLacQuay(P, o),
    ve: (P, o) => thuyenLac(P, o),
  },
  {
    ma: 'vc-nha-bong', ten: 'Nhà bóng', nhom: 'vui-choi', rong: 8, sau: 9,
    chan: [[-3.35, 3.35, -2.75, -2.45], [-3.35, -3.05, -2.75, 2.75], [3.05, 3.35, -2.75, 2.75], [-3.35, -0.9, 2.45, 2.75], [0.9, 3.35, 2.45, 2.75], [-2.9, -1.6, -2.3, 0.75]],
    loiDi: [[-3.05, 3.05, -2.45, 2.45]],
    diem: [{ x: 0, z: 4.0, nhan: 'Vào nhà bóng' }, { x: 0.8, z: 0.3, nhan: 'Nghịch bóng' }],
    ve: (P, o) => nhaBong(P, o),
  },
  {
    ma: 'vc-nha-hoi', ten: 'Nhà hơi', nhom: 'vui-choi', rong: 8, sau: 10,
    chan: [[-3.55, 3.55, -4.0, -2.9], [-3.55, -2.3, -4.0, 2.4], [2.3, 3.55, -4.0, 2.4], [-3.55, -1.3, 1.3, 2.4], [1.3, 3.55, 1.3, 2.4], _quanh(-3.0, 3.2, 0.45)],
    loiDi: [[-2.3, 2.3, -2.9, 1.3], [-1.3, 1.3, 1.3, 3.7]],
    diem: [{ x: 0, z: 4.7, nhan: 'Vào nhà hơi' }, { x: 0, z: -0.8, nhan: 'Nhảy nhún' }],
    ve: (P, o) => nhaHoi(P, o),
  },
  {
    ma: 'vc-cau-truot-xoan', ten: 'Cầu trượt xoắn lớn', nhom: 'vui-choi', rong: 7, sau: 8,
    chan: vien(-2.9, 2.9, -2.9, 2.9), diem: [{ x: 0, z: 3.7, nhan: 'Leo lên cầu trượt xoắn' }, { x: 2.05, z: 3.5, nhan: 'Chờ ở chân cầu trượt' }],
    choDung: [{ x: 0, y: 5.3, z: 1.2, nhan: 'đầu máng' }],
    ve: (P, o) => cauTruotXoan(P, o),
  },
  {
    ma: 'vc-xe-dung', ten: 'Sân xe điện đụng', nhom: 'vui-choi', rong: 12, sau: 11.5,
    chan: [[-5.6, 5.6, -4.1, -3.55], [-5.65, -5.15, -4.1, 4.1], [5.15, 5.65, -4.1, 4.1], [-5.6, -1.2, 3.55, 4.1], [1.2, 5.6, 3.55, 4.1], [4.2, 5.4, 4.1, 5.0]],
    loiDi: [[-5.15, 5.15, -3.55, 3.55]],
    diem: [{ x: 0, z: 5.4, nhan: 'Vào sân xe đụng' }, ...XD_XE.map((x) => ({ x: _tron(x.x), z: _tron(x.z + 1.5), nhan: 'Lái xe điện đụng' }))],
    choXe: XD_XE.map((x) => ({ x: x.x, y: 0.3, z: x.z, ry: x.ry })),
    ve: (P, o) => sanXeDung(P, o),
  },
  {
    ma: 'vc-quay-nem-vong', ten: 'Quầy ném vòng', nhom: 'vui-choi', rong: 6, sau: 7, nganSach: 800,
    chan: [[-2.45, 2.45, -1.9, 2.0]], diem: [{ x: 0, z: 3.0, nhan: 'Ném vòng' }],
    ve: (P, o) => quayNemVong(P, o),
  },
  {
    ma: 'vc-quay-ban-bong-nuoc', ten: 'Quầy bắn bóng nước', nhom: 'vui-choi', rong: 6, sau: 7, nganSach: 800,
    chan: [[-2.45, 2.45, -1.9, 2.05]], diem: [{ x: 0, z: 3.0, nhan: 'Bắn bóng nước' }],
    ve: (P, o) => quayBanBongNuoc(P, o),
  },
  {
    ma: 'vc-quay-keo-bong', ten: 'Quầy kẹo bông', nhom: 'vui-choi', rong: 4, sau: 4.5, nganSach: 400,
    chan: [[-1.5, 1.5, -1.3, 0.8]], diem: [{ x: 0, z: 1.9, nhan: 'Mua kẹo bông' }],
    ve: (P, o) => quayKeoBong(P, o),
  },
  {
    ma: 'vc-me-cung', ten: 'Mê cung hàng rào', nhom: 'vui-choi', rong: 14, sau: 16,
    chan: [...MC_TUONG, _quanh(0, 0, 0.4)],
    diem: [{ x: 0, z: 7.5, nhan: 'Vào mê cung' }, { x: 0, z: -0.62, nhan: 'Chạm ngôi sao giữa mê cung' }],
    ve: (P, o) => meCung(P, o),
  },
  {
    ma: 'vc-san-khau-roi', ten: 'Sân khấu rối nhỏ', nhom: 'vui-choi', rong: 5, sau: 7, nganSach: 400,
    chan: [[-1.75, 1.75, -1.7, -0.3], [-1.15, 1.15, 0.75, 1.25], [-1.15, 1.15, 1.65, 2.15]],
    diem: [{ x: 0, z: 3.1, nhan: 'Xem múa rối' }, { x: 0, z: -2.3, nhan: 'Điều khiển rối' }],
    ngoi: [[-0.6, 0.5, 1.0], [0.6, 0.5, 1.0], [-0.6, 0.5, 1.9], [0.6, 0.5, 1.9]],
    ve: (P, o) => sanKhauRoi(P, o),
  },
  // ════════ THỂ THAO ════════
  {
    ma: 'tt-san-bong-ro', ten: 'Sân bóng rổ', nhom: 'the-thao', rong: 16, sau: 12,
    chan: [[-7.75, -7.25, -0.25, 0.25], [7.25, 7.75, -0.25, 0.25], [-3.95, -2.05, -4.55, -3.95], [2.05, 3.95, -4.55, -3.95]],
    diem: [{ x: 0, z: 5.5, nhan: 'Vào sân bóng rổ' }, { x: -4.4, z: 0, nhan: 'Ném rổ' }, { x: 4.4, z: 0, nhan: 'Ném rổ' }],
    ngoi: [[-3.0, 0.6, -4.25], [3.0, 0.6, -4.25]],
    ve: (P, o) => sanBongRo(P, o),
  },
  {
    ma: 'tt-san-cau-long', ten: 'Sân cầu lông', nhom: 'the-thao', rong: 12, sau: 9,
    chan: [[-0.15, 0.15, -2.65, 2.65], [-0.45, 0.45, -3.3, -2.65]],
    diem: [{ x: 0, z: 4.0, nhan: 'Vào sân cầu lông' }, { x: -2.6, z: 0, nhan: 'Đánh cầu lông' }, { x: 2.6, z: 0, nhan: 'Đánh cầu lông' }],
    ve: (P, o) => sanCauLong(P, o),
  },
  {
    ma: 'tt-ban-bong-ban', ten: 'Bàn bóng bàn', nhom: 'the-thao', rong: 5, sau: 3, nganSach: 400,
    chan: [[-1.4, 1.4, -0.9, 0.9]], diem: [{ x: -2.2, z: 0, nhan: 'Đánh bóng bàn' }, { x: 2.2, z: 0, nhan: 'Đánh bóng bàn' }],
    ve: (P, o) => banBongBan(P, o),
  },
  {
    ma: 'tt-be-boi', ten: 'Bể bơi', nhom: 'the-thao', rong: 18, sau: 13.5,
    nuoc: [[-6.5, 6.5, -3.3, 3.3]], // mặt nước: phố coi là cản (hoặc cho bơi)
    chan: [...vien(-7.35, -6.65, -2.85, 2.85, 0.2), [7.0, 8.4, -0.8, 0.8], [7.1, 7.7, 1.85, 2.55], [-0.7, 0.7, -5.2, -4.1], [3.8, 6.0, 3.8, 5.3]],
    diem: [{ x: 0, z: 6.3, nhan: 'Vào bể bơi' }, { x: -7.9, z: 0, nhan: 'Xuất phát bơi' }, { x: 7.8, z: -1.6, nhan: 'Lên cầu nhảy' }],
    choDung: [{ x: 5.0, y: 3.15, z: 0, nhan: 'đầu ván nhảy' }, ...[0, 1, 2, 3].map((i) => ({ x: -7.0, y: 0.8, z: _tron(-2.475 + i * 1.65), nhan: 'bục xuất phát' }))],
    ve: (P, o) => beBoi(P, o),
  },
  {
    ma: 'tt-duong-chay', ten: 'Đường chạy', nhom: 'the-thao', rong: 14, sau: 12,
    chan: [[-5.65, -3.55, 2.35, 2.65], _quanh(-2.5, 4.2, 0.12), _quanh(-6.7, 4.2, 0.12)],
    diem: [{ x: 4.6, z: 5.5, nhan: 'Vào vạch xuất phát' }, { x: -4.6, z: 5.5, nhan: 'Về đích' }],
    ve: (P, o) => duongChay(P, o),
  },
  {
    ma: 'tt-tuong-leo', ten: 'Tường leo', nhom: 'the-thao', rong: 8, sau: 5,
    chan: [[-3.45, 3.45, -2.1, -0.4]], diem: [{ x: 0, z: 0.5, nhan: 'Leo tường' }, { x: -2.1, z: 0.6, nhan: 'Leo tường' }, { x: 2.1, z: 0.6, nhan: 'Leo tường' }],
    ve: (P, o) => tuongLeo(P, o),
  },
  {
    ma: 'tt-san-truot-van', ten: 'Sân trượt ván', nhom: 'the-thao', rong: 16, sau: 12,
    chan: [[-7.25, -5.3, -4.2, -0.2], [-1.9, 0.05, -4.2, -0.2], [2.4, 7.0, -3.8, -1.4], [-1.55, 2.55, 2.5, 2.7], [3.8, 6.2, 1.6, 2.8], [-6.6, -4.6, 1.6, 3.7], [5.4, 7.2, -4.5, -3.95]],
    loiDi: [[-5.3, -1.9, -4.2, -0.2]],
    diem: [{ x: 0, z: 5.5, nhan: 'Vào sân trượt ván' }, { x: -3.6, z: 0.6, nhan: 'Trượt ống nửa' }, { x: 1.0, z: 3.4, nhan: 'Trượt thanh' }],
    ve: (P, o) => sanTruotVan(P, o),
  },
  {
    ma: 'tt-san-bong-chuyen', ten: 'Sân bóng chuyền', nhom: 'the-thao', rong: 12, sau: 10,
    chan: [[-0.22, 0.22, -3.25, 3.25], [-0.5, 0.5, -3.98, -3.25], [2.05, 3.95, 3.05, 3.65]],
    diem: [{ x: -1.6, z: 4.7, nhan: 'Vào sân bóng chuyền' }, { x: -2.8, z: 0, nhan: 'Đánh bóng chuyền' }, { x: 2.8, z: 0, nhan: 'Đánh bóng chuyền' }],
    ve: (P, o) => sanBongChuyen(P, o),
  },
  {
    ma: 'tt-tham-vo', ten: 'Thảm võ có bục', nhom: 'the-thao', rong: 9, sau: 10,
    chan: [...vien(-3.5, 3.5, -3.9, 3.1), [-1.1, 1.1, 3.1, 3.7]], diem: [{ x: 0, z: 4.7, nhan: 'Lên thảm võ' }],
    choDung: [{ x: -1.2, y: 0.55, z: -0.4, nhan: 'võ sĩ' }, { x: 1.2, y: 0.55, z: -0.4, nhan: 'võ sĩ' }],
    ve: (P, o) => thamVo(P, o),
  },
  {
    ma: 'tt-san-da-cau', ten: 'Sân đá cầu', nhom: 'the-thao', rong: 11, sau: 8.5,
    chan: [[-0.15, 0.15, -2.65, 2.65], _quanh(-4.95, -2.7, 0.3), [2.25, 4.15, 2.45, 3.05], [2.5, 4.1, -3.0, -2.5]],
    diem: [{ x: 0, z: 3.9, nhan: 'Vào sân đá cầu' }, { x: -2.4, z: 0, nhan: 'Đá cầu' }, { x: 2.4, z: 0, nhan: 'Đá cầu' }],
    ve: (P, o) => sanDaCau(P, o),
  },
  {
    ma: 'tt-xa-don-xa-kep', ten: 'Bãi xà đơn xà kép', nhom: 'the-thao', rong: 9, sau: 5, nganSach: 400,
    chan: [[-3.9, -0.7, -0.72, -0.48], [1.2, 3.2, -1.05, -0.2], _quanh(-3.4, 1.1, 0.12), _quanh(-1.6, 1.1, 0.12), [1.6, 3.25, 0.8, 1.45]],
    diem: [{ x: -2.3, z: 0.2, nhan: 'Tập xà đơn' }, { x: 2.2, z: 0.3, nhan: 'Tập xà kép' }, { x: -2.5, z: 1.9, nhan: 'Đu vòng treo' }],
    ve: (P, o) => baiXa(P, o),
  },
  {
    ma: 'tt-ban-co', ten: 'Bàn cờ khổng lồ', nhom: 'the-thao', rong: 9, sau: 10,
    chan: [...CO_QUAN.map(([, , c, r]) => _quanh(...coXZ(c, r), 0.28)), [-4.45, -3.85, -0.95, 0.95], [3.85, 4.45, -0.95, 0.95]],
    diem: [{ x: 0, z: 4.6, nhan: 'Chơi cờ (quân sáng)' }, { x: 0, z: -4.6, nhan: 'Chơi cờ (quân tối)' }],
    ngoi: [[-4.15, 0.6, 0], [4.15, 0.6, 0]],
    ve: (P, o) => banCo(P, o),
  },
]

// ════════ BẢN GHÉP THEO CẤP (nhom 'cua-lop') ════════
// Một bản ghép = nền khu + rào ba mặt + cổng + các mục lẻ đặt bằng datMon (bản gọn khi cần cho vừa ngân sách).
// Hộp cản, điểm đứng, lối đi, mặt nước, chỗ ngồi của mục con được dời theo chỗ đặt (ghep) nên luôn khớp với mục lẻ.
// Phần chuyển động: veTinh(P, o) = mọi thứ đứng yên · quay[i] = { ma, x, y, z, truc, kieu, bien, goc: { x, z }, ve(P, o) [, treo, veCabin] }
//   quay[i].ve vẽ riêng phần động của mục con thứ i TRONG TOẠ ĐỘ CỦA BẢN GHÉP (đã dời tới goc); truyền o.mau để mọi phần cùng một màu lớp.
const _mon = (ma) => DANH_MUC.find((m) => m.ma === ma)
const _xoay = (x, z, ry) => { const c = Math.round(Math.cos(ry)), s = Math.round(Math.sin(ry)); return [x * c + z * s, -x * s + z * c] } // chỉ xoay bội của 90°
const doiHop = (ds, x, z, ry = 0) => (ds || []).map(([x0, x1, z0, z1]) => { const [ax, az] = _xoay(x0, z0, ry), [bx, bz] = _xoay(x1, z1, ry); return [Math.min(ax, bx) + x, Math.max(ax, bx) + x, Math.min(az, bz) + z, Math.max(az, bz) + z].map(_tron) })
const doiDiem = (ds, x, z, ry = 0) => (ds || []).map((d) => { const [ax, az] = _xoay(d.x, d.z, ry); return { ...d, x: _tron(ax + x), z: _tron(az + z) } })
const doiCho = (ds, x, z, ry = 0) => (ds || []).map(([px, py, pz]) => { const [ax, az] = _xoay(px, pz, ry); return [_tron(ax + x), py, _tron(az + z)] })
// hình của từng mục con: tinh(P, o, gon) phần đứng yên · dong phần quay / lắc · treoNghi thứ treo ở tư thế nghỉ · cabin một cabin
const HINH = {
  'vc-cong': { tinh: congVuiChoi },
  'vc-du-quay-lon': { tinh: duQuayTinh, dong: duQuayQuay, treoNghi: duQuayCabinNghi, cabin: duQuayCabin },
  'vc-vong-ngua-go': { tinh: (P) => nguaGoTinh(P), dong: nguaGoQuay },
  'vc-thuyen-lac': { tinh: thuyenLacTinh, dong: thuyenLacQuay },
  'vc-nha-bong': { tinh: nhaBong }, 'vc-nha-hoi': { tinh: nhaHoi }, 'vc-cau-truot-xoan': { tinh: cauTruotXoan }, 'vc-xe-dung': { tinh: sanXeDung },
  'vc-quay-nem-vong': { tinh: quayNemVong }, 'vc-quay-ban-bong-nuoc': { tinh: quayBanBongNuoc }, 'vc-quay-keo-bong': { tinh: quayKeoBong }, 'vc-san-khau-roi': { tinh: sanKhauRoi },
  'tt-san-bong-ro': { tinh: sanBongRo }, 'tt-san-cau-long': { tinh: sanCauLong }, 'tt-ban-bong-ban': { tinh: banBongBan }, 'tt-be-boi': { tinh: beBoi }, 'tt-duong-chay': { tinh: duongChay },
  'tt-tuong-leo': { tinh: tuongLeo }, 'tt-san-truot-van': { tinh: sanTruotVan }, 'tt-san-bong-chuyen': { tinh: sanBongChuyen }, 'tt-tham-vo': { tinh: thamVo }, 'tt-san-da-cau': { tinh: sanDaCau },
  'tt-xa-don-xa-kep': { tinh: baiXa }, 'tt-ban-co': { tinh: banCo },
}
// vẽ các mục con: phan = 'ca' (tất cả, tư thế nghỉ) | 'tinh' | 'dong'
function veGom(P, o, gom, gon, phan = 'ca') {
  for (const g of gom) {
    const h = HINH[g.ma], gg = g.day ? false : (g.gon ?? gon)
    dat(P, (Q, o2) => { if (phan !== 'dong') h.tinh(Q, o2, gg); if (phan !== 'tinh' && h.dong) h.dong(Q, o2, gg); if (phan === 'ca' && h.treoNghi) h.treoNghi(Q, o2, gg) }, g.x, g.z, g.ry || 0, 0, o)
  }
}
// nền khu, rào thấp ba mặt (sau, trái, phải) + hai đoạn rào trước hai bên cổng (cổng rộng 2 × cua), bốn trụ góc
function khuNen(P, o, rong, sau, matNen, mauRao, cua) {
  const hx = rong / 2, hz = sau / 2, dt = hx - 0.3 - cua
  TAM(P, rong - 0.6, sau - 0.6, 0, 0.02, 0, matNen)
  BOX(P, rong - 0.6, 0.7, 0.2, 0, 0.35, -hz + 0.3, mauRao); for (const s of [-1, 1]) { BOX(P, 0.2, 0.7, sau - 0.6, s * (hx - 0.3), 0.35, 0, mauRao); if (dt > 0.5) BOX(P, dt, 0.7, 0.2, s * (cua + dt / 2), 0.35, hz - 0.3, mauRao) }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { BOX(P, 0.44, 1.1, 0.44, sx * (hx - 0.3), 0.55, sz * (hz - 0.3), KEM); HAT(P, 0.28, sx * (hx - 0.3), 1.2, sz * (hz - 0.3), o.mau) }
}
const khuRao = (rong, sau, cua) => { const hx = rong / 2, hz = sau / 2, r = [[-hx + 0.08, hx - 0.08, -hz + 0.08, -hz + 0.52], [-hx + 0.08, -hx + 0.52, -hz + 0.08, hz - 0.08], [hx - 0.52, hx - 0.08, -hz + 0.08, hz - 0.08]]; if (hx - 0.3 - cua > 0.5) r.push([-hx + 0.08, -cua, hz - 0.52, hz - 0.08], [cua, hx - 0.08, hz - 0.52, hz - 0.08]); return r.map((h) => h.map(_tron)) }
// cổng khu thể thao: hai trụ có đai màu lớp, biển trống bắc ngang, ngôi sao trên nóc, dây cờ
function congTheThao(P, o, z, w = 6) {
  for (const s of [-1, 1]) { BOX(P, 0.6, 4.2, 0.6, s * w / 2, 2.1, z, KEM); for (const y of [1.2, 3.0]) BOX(P, 0.68, 0.5, 0.68, s * w / 2, y, z, o.mau); HAT(P, 0.34, s * w / 2, 4.35, z, VANG) }
  BIEN(P, w + 0.3, 0.9, 0, 4.0, z, o.mau, KEM, 0.3); DUN(P, SAO(0.55), 0.14, 0, 5.0, z, VANG); DAY_CO(P, -w / 2 + 0.4, w / 2 - 0.4, 3.5, z + 0.12, 6, 0.25, 0.24)
}
// dựng một mục bản ghép từ danh sách mục con
function banGhep({ ma, ten, cap, rong, sau, gom, gon = true, nen, rieng = {} }) {
  const mauO = (o) => coMau(o, mauLop(o))
  const dong = gom.filter((g) => HINH[g.ma].dong)
  return {
    ma, ten, nhom: 'cua-lop', cap, rong, sau, gom,
    chan: [...gom.flatMap((g) => doiHop(_mon(g.ma).chan, g.x, g.z, g.ry)), ...(rieng.chan || [])],
    diem: [...gom.flatMap((g) => doiDiem(_mon(g.ma).diem, g.x, g.z, g.ry)), ...(rieng.diem || [])],
    loiDi: gom.flatMap((g) => doiHop(_mon(g.ma).loiDi, g.x, g.z, g.ry)),
    nuoc: gom.flatMap((g) => doiHop(_mon(g.ma).nuoc, g.x, g.z, g.ry)),
    ngoi: [...gom.flatMap((g) => doiCho(_mon(g.ma).ngoi, g.x, g.z, g.ry)), ...(rieng.ngoi || [])],
    choDung: gom.flatMap((g) => doiDiem(_mon(g.ma).choDung, g.x, g.z, g.ry)),
    quay: dong.map((g) => { const m = _mon(g.ma), q = m.quay[0], gg = g.day ? false : gon; return { ...q, ma: g.ma, x: _tron(g.x + q.x), z: _tron(g.z + q.z), goc: { x: g.x, z: g.z }, ve: (P, o) => veGom(P, mauO(o), [g], gon, 'dong'), ...(m.treo ? { treo: m.treo, veCabin: (P, o, i) => HINH[g.ma].cabin(P, mauO(o), i, gg) } : {}) } }),
    veTinh: (P, o) => { const o2 = mauO(o); nen(P, o2); veGom(P, o2, gom, gon, 'tinh') },
    ve: (P, o) => { const o2 = mauO(o); nen(P, o2); veGom(P, o2, gom, gon, 'ca') },
  }
}

const NEN_VC = '#f6dfc4', NEN_TT = '#dfe6ee'
const GOM = {
  vc2: [{ ma: 'vc-cong', x: 0, z: 8.5 }, { ma: 'vc-vong-ngua-go', x: -7.5, z: -4.5 }, { ma: 'vc-nha-hoi', x: 7.0, z: -5.5 }, { ma: 'vc-quay-keo-bong', x: 9.5, z: 2.0 }, { ma: 'vc-quay-nem-vong', x: -10.4, z: 3.5, ry: Math.PI / 2 }],
  vc3: [{ ma: 'vc-cong', x: 0, z: 11.5, gon: 2 }, { ma: 'vc-du-quay-lon', x: 0, z: -9.0 }, { ma: 'vc-vong-ngua-go', x: -11.5, z: -1.0 }, { ma: 'vc-thuyen-lac', x: 11.5, z: -3.0 },
    { ma: 'vc-quay-keo-bong', x: -9.5, z: 7.5 }, { ma: 'vc-quay-nem-vong', x: 14.6, z: 5.5, ry: -Math.PI / 2, gon: 2 }],
  tt2: [{ ma: 'tt-san-bong-ro', x: -5, z: -4.5 }, { ma: 'tt-san-cau-long', x: -6.5, z: 5.0 }, { ma: 'tt-ban-bong-ban', x: 5.9, z: 5.5 }, { ma: 'tt-ban-bong-ban', x: 11, z: 5.5 }, { ma: 'tt-xa-don-xa-kep', x: 8.5, z: -6.0 }],
  tt3: [{ ma: 'tt-be-boi', x: -10, z: -8.0 }, { ma: 'tt-san-bong-ro', x: 10.5, z: -8.5 }, { ma: 'tt-duong-chay', x: -12, z: 6.0 }, { ma: 'tt-san-bong-chuyen', x: 2.5, z: 6.0 }, { ma: 'tt-tuong-leo', x: 14.5, z: 1.8 }, { ma: 'tt-xa-don-xa-kep', x: 14.5, z: 9.0 }],
}
const _den = (ds) => ({ ve: (P) => { for (const [x, z] of ds) DEN_COT(P, x, z, 3) }, chan: ds.map(([x, z]) => _quanh(x, z, 0.2)) })
// hai góc sau của khu vui chơi cấp 3: mỗi góc một lều trò chơi sọc (cửa tối, núm vàng) và hai cây tròn
const GOC_VC3 = {
  leu: [[-12.5, -10.2, VC.xanh], [12.5, -10.2, VC.cam]], cay: [[-16.0, -7.3], [-8.0, -12.3], [16.0, -7.5], [8.0, -12.3]],
  ve(P) {
    for (const [x, z, c] of this.leu) { TRU_SOC(P, 2.2, 2.2, 1.7, x, 0, z, c, KEM, 6, -Math.PI / 6); TRU_SOC(P, 2.65, 0, 1.8, x, 1.7, z, c, KEM, 6, -Math.PI / 6); HAT(P, 0.26, x, 3.6, z, VANG); BOX(P, 1.0, 1.35, 0.1, x, 0.675, z + 1.9, VC.toi) }
    for (const [x, z] of this.cay) { COT(P, 0.16, 1.1, x, 0, z, G[0], 4); HAT(P, 0.95, x, 1.95, z, LA[1], 1, 1.15, 1) }
  },
}
GOC_VC3.chan = [...GOC_VC3.leu.map(([x, z]) => _quanh(x, z, 2.2)), ...GOC_VC3.cay.map(([x, z]) => _quanh(x, z, 0.3))]
const DEN_VC2 = _den([[-3.4, 2.5], [3.4, 2.5]]), DEN_VC3 = _den([[-4.5, 4.5], [4.5, 4.5]]), DEN_TT2 = _den([[4.2, 0.5], [13.0, 0.5]]), DEN_TT3 = _den([[0.5, -0.5]])

DANH_MUC.push(
  banGhep({
    ma: 'vc-khu-cap-2', ten: 'Khu vui chơi cấp 2', cap: 2, rong: 26, sau: 23, gom: GOM.vc2,
    nen: (P, o) => { khuNen(P, o, 26, 22, NEN_VC, nhat(o.mau, 0.3), 7.2); DEN_VC2.ve(P); BONG_BAY(P, 3.6, 5.6, 3, 2.4) },
    rieng: { chan: [...khuRao(26, 22, 7.2), ...DEN_VC2.chan, _quanh(3.6, 5.6, 0.2)] },
  }),
  banGhep({
    ma: 'vc-khu-cap-3', ten: 'Khu vui chơi cấp 3', cap: 3, rong: 36, sau: 29, gom: GOM.vc3,
    nen: (P, o) => { khuNen(P, o, 36, 28, NEN_VC, nhat(o.mau, 0.3), 7.2); DEN_VC3.ve(P); GOC_VC3.ve(P) },
    rieng: { chan: [...khuRao(36, 28, 7.2), ...DEN_VC3.chan, ...GOC_VC3.chan] },
  }),
  banGhep({
    ma: 'tt-khu-cap-2', ten: 'Khu thể thao cấp 2', cap: 2, rong: 28, sau: 24, gom: GOM.tt2, gon: false,
    nen: (P, o) => { khuNen(P, o, 28, 22, NEN_TT, nhat(o.mau, 0.3), 3.6); congTheThao(P, o, 10.4, 6); DEN_TT2.ve(P) },
    rieng: { chan: [...khuRao(28, 22, 3.6), _quanh(-3, 10.4, 0.36), _quanh(3, 10.4, 0.36), ...DEN_TT2.chan], diem: [{ x: 0, z: 11.6, nhan: 'Vào khu thể thao' }] },
  }),
  banGhep({
    ma: 'tt-khu-cap-3', ten: 'Khu thể thao cấp 3', cap: 3, rong: 40, sau: 32, gom: GOM.tt3,
    nen: (P, o) => { khuNen(P, o, 40, 30, NEN_TT, nhat(o.mau, 0.3), 3.6); congTheThao(P, o, 14.4, 6); DEN_TT3.ve(P) },
    rieng: { chan: [...khuRao(40, 30, 3.6), _quanh(-3, 14.4, 0.36), _quanh(3, 14.4, 0.36), ...DEN_TT3.chan], diem: [{ x: 0, z: 15.6, nhan: 'Vào khu thể thao' }] },
  }),
)


// ════════════════════════════════════════════════════════════════════════════════════════════════
// ĐỢT 5 (26/12): CÔNG VIÊN NƯỚC (8, nhóm 'cong-vien-nuoc') · ĐƯỜNG ĐUA (6, nhóm 'duong-dua') · RẠP XIẾC (4, nhóm 'rap-xiec').
// Chỉ là hình: luật chơi của từng chỗ chưa duyệt. Mọi điểm đứng nằm trong ô đất và ngoài hộp cản (PHONG-CACH.md mục 5).
// ════════════════════════════════════════════════════════════════════════════════════════════════
const NUOC_SAU = '#5fb8e8', NHUA = '#7b8494'

// ── mảnh dùng chung của đợt 5 ──
// bể chữ nhật tâm (x, z), lòng w × d: bốn thành dày t cao h, mặt nước thấp hơn mép thành
function BE(P, x, z, w, d, h = 0.4, t = 0.35, thanh = VC.gach, nuoc = N[0]) {
  for (const s of [-1, 1]) { BOX(P, w + t * 2, h, t, x, h / 2, z + s * (d + t) / 2, thanh); BOX(P, t, h, d, x + s * (w + t) / 2, h / 2, z, thanh) }
  TAM(P, w, d, x, h - 0.12, z, nuoc)
}
// vài giọt nước bắn lên quanh (x, y, z)
function TOE(P, x, y, z, r = 0.32) { for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.5; HAT(P, 0.13, x + Math.cos(a) * r, y + (i % 2) * 0.16, z + Math.sin(a) * r, KEM) } }
// cây dừa nhỏ: thân nghiêng, năm tàu lá dẹt rủ xuống, quả
function CAY_DUA(P, x, z, y0 = 0, h = 2.6, nghieng = 0.5) {
  const tx = x + nghieng, ty = y0 + h
  THANH(P, [x, y0, z], [tx, ty, z], 0.2, G[1])
  for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5 + 0.3; DOAN(P, [tx, ty, z], [tx + Math.cos(a) * 1.15, ty - 0.4, z + Math.sin(a) * 1.15], 0.5, 0.07, i % 2 ? LA[1] : LA[0]) }
  HAT(P, 0.15, tx + 0.12, ty - 0.22, z + 0.1, G[0])
}
// cầu thang thẳng dọc z từ (x, yTren, za) xuống (x, 0, zb): tấm dốc, hai tay vịn, `bac` bậc
function THANG(P, x, yTren, za, zb, mau, bac = 5) {
  DOAN(P, [x, yTren, za], [x, 0.08, zb], 1.1, 0.14, G[2])
  for (const s of [-1, 1]) THANH(P, [x + s * 0.6, yTren + 0.8, za], [x + s * 0.6, 0.9, zb], 0.08, mau)
  for (let i = 1; i <= bac; i++) { const k = i / (bac + 1); BOX(P, 1.1, 0.1, 0.36, x, yTren * (1 - k) + 0.12, za + (zb - za) * k, KEM) }
}

// ════════ CÔNG VIÊN NƯỚC ════════
// máng trượt xoắn xuống bể: tháp leo bốn cột có cầu thang phía trước, máng xoắn một vòng rưỡi quanh một cột riêng, đổ xuống bể đón
const MX = { tx: -3.0, tz: -2.7, yS: 4.8, hx: 1.3, hz: -2.1, R: 2.1, n: 15, y0: 4.55, y1: 0.75 }
const mxDiem = (i, r, dy = 0) => { const a = -Math.PI + i * Math.PI * 3 / MX.n; return [MX.hx + Math.cos(a) * r, MX.y0 - (MX.y0 - MX.y1) * i / MX.n + dy, MX.hz + Math.sin(a) * r] }
function mangXoanNuoc(P, o) {
  const mau = mauLop(o), { tx, tz, yS, hx, hz, R, n } = MX
  TAM(P, 10.4, 10.4, 0, 0.02, 0, VC.gach)
  BE(P, 2.6, 2.4, 4.4, 3.4)
  // tháp leo: bốn cột, sàn, lan can sau và trái, giằng, mái chóp có cờ
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) BOX(P, 0.2, yS + 2.0, 0.2, tx + sx * 1.1, (yS + 2.0) / 2, tz + sz * 1.1, KEM)
  BOX(P, 2.6, 0.16, 2.6, tx, yS, tz, G[3])
  BOX(P, 2.6, 0.5, 0.1, tx, yS + 0.55, tz - 1.25, mau); BOX(P, 0.1, 0.5, 2.6, tx - 1.25, yS + 0.55, tz, mau)
  for (const y of [1.7, 3.3]) { BOX(P, 2.2, 0.1, 0.1, tx, y, tz - 1.1, KEM); BOX(P, 0.1, 0.1, 2.2, tx - 1.1, y, tz, KEM) }
  HIP(P, 3.4, 1.1, 3.4, tx, yS + 2.0, tz, VC.do); CO_NHEO(P, tx, yS + 3.05, tz, 0.9, mau)
  THANG(P, tx, yS, tz + 1.3, tz + 5.7, mau)
  // cột giữa của vòng xoắn
  CYL(P, 0.2, 0.26, 5.2, hx, 2.6, hz, KEM, 6); HAT(P, 0.3, hx, 5.4, hz, VANG)
  // máng: cầu nối từ sàn tháp, 15 đoạn xoắn (lòng máng màu nước, thành ngoài màu lớp), đoạn thẳng đổ xuống bể
  DOAN(P, [tx + 1.3, yS, hz], mxDiem(0, R), 1.0, 0.1, N[1])
  for (let i = 0; i < n; i++) {
    DOAN(P, mxDiem(i, R), mxDiem(i + 1, R), 1.0, 0.1, N[1])
    DOAN(P, mxDiem(i, R + 0.52, 0.22), mxDiem(i + 1, R + 0.52, 0.22), 0.1, 0.52, mau)
    DOAN(P, mxDiem(i, R - 0.52, 0.22), mxDiem(i + 1, R - 0.52, 0.22), 0.1, 0.52, KEM)
    if (i % 3 === 1) { const p = mxDiem(i, R); THANH(P, [hx, p[1] - 0.1, hz], [p[0], p[1] - 0.08, p[2]], 0.1, VC.thep) }
  }
  const c = mxDiem(n, R)
  DOAN(P, c, [c[0], 0.42, 1.1], 1.0, 0.1, N[1]); for (const s of [-1, 1]) DOAN(P, [c[0] + s * 0.52, c[1] + 0.22, c[2]], [c[0] + s * 0.52, 0.64, 1.1], 0.1, 0.52, s > 0 ? mau : KEM)
  TOE(P, c[0], 0.4, 1.5, 0.4)
}

// máng trượt thẳng ba làn: sàn cao có mái che, cầu thang bên trái, ba làn máng ba màu có một quãng gợn, đổ xuống bể đón dài
const BL = { x: [-0.6, 0.8, 2.2], yS: 3.6, zs: -4.25, duong: [[-3.35, 3.6], [-1.6, 2.45], [-0.2, 2.25], [1.6, 0.8], [2.6, 0.5]] }
function mangBaLan(P, o) {
  const mau = mauLop(o), { yS, zs } = BL
  TAM(P, 7.6, 10.6, 0, 0.02, 0, VC.gach)
  BE(P, 0.8, 3.65, 4.6, 2.0)
  // sàn cao, cột, lan can, mái che có dây cờ
  BOX(P, 6.05, 0.16, 1.8, 0.025, yS, zs, G[3])
  for (const x of [-2.85, 0.05, 2.9]) for (const s of [-1, 1]) BOX(P, 0.2, yS, 0.2, x, yS / 2, zs + s * 0.75, KEM)
  BOX(P, 6.05, 0.5, 0.1, 0.025, yS + 0.55, zs - 0.85, mau); BOX(P, 0.1, 0.5, 1.8, 3.0, yS + 0.55, zs, mau)
  for (const x of [-2.85, 2.9]) for (const s of [-1, 1]) BOX(P, 0.12, 2.3, 0.12, x, yS + 1.15, zs + s * 0.75, KEM)
  BOX(P, 6.5, 0.14, 2.3, 0.025, yS + 2.35, zs, mau); DAY_CO(P, -2.9, 2.95, yS + 2.25, zs + 1.17, 7, 0.12, 0.24)
  CO_NHEO(P, 0.025, yS + 2.42, zs, 1.0, VC.vang)
  // ba làn máng + bốn vách ngăn
  const mauLan = [VC.vang, VC.do, VC.xanh], d = BL.duong
  for (let k = 0; k < d.length - 1; k++) {
    BL.x.forEach((x, i) => DOAN(P, [x, d[k][1], d[k][0]], [x, d[k + 1][1], d[k + 1][0]], 1.3, 0.1, mauLan[i]))
    for (let j = 0; j < 4; j++) { const x = BL.x[0] - 0.7 + j * 1.4; DOAN(P, [x, d[k][1] + 0.2, d[k][0]], [x, d[k + 1][1] + 0.2, d[k + 1][0]], 0.1, 0.46, KEM) }
  }
  BL.x.forEach((x) => TOE(P, x, 0.42, 2.95, 0.3))
  THANG(P, -2.3, yS, -3.35, 0.45, mau)
}

// bể tạo sóng: nhà máy tạo sóng ở sau có bốn cửa gió, nước sâu → nước nông → bãi cát, ba con sóng nhỏ dần có bọt, phao, dù và ghế nằm
function beTaoSong(P, o) {
  const mau = mauLop(o), hx = 5.4, y = 0.31
  BOX(P, 12.0, 0.3, 9.4, 0, 0.15, 0.3, VC.gach)
  TAM(P, hx * 2, 5.4, 0, y, -0.6, N[0]); TAM(P, hx * 2, 2.0, 0, y + 0.004, -2.3, NUOC_SAU)
  TAM(P, hx * 2, 1.7, 0, y, 2.95, N[1]); TAM(P, 12.0, 1.2, 0, y, 4.4, MAU.cat)
  for (const s of [-1, 1]) { BOX(P, 0.5, 0.5, 7.3, s * (hx + 0.3), 0.55, 0.25, KEM); BOX(P, 0.54, 0.12, 7.3, s * (hx + 0.3), 0.86, 0.25, mau) }
  // nhà máy tạo sóng
  BOX(P, 12.0, 1.9, 1.1, 0, 1.25, -3.85, KEM); BOX(P, 12.04, 0.36, 1.14, 0, 1.75, -3.85, mau); BOX(P, 12.3, 0.14, 1.4, 0, 2.27, -3.85, VC.xanhDam)
  for (const x of [-3.9, -1.3, 1.3, 3.9]) BOX(P, 1.9, 0.6, 0.1, x, 0.9, -3.29, VC.toi)
  for (const s of [-1, 1]) { CYL(P, 0.3, 0.3, 0.7, s * 4.6, 2.69, -3.85, VC.thep, 6); CO_NHEO(P, s * 2.4, 2.34, -3.85, 1.3, s < 0 ? mau : VC.vang, s) }
  // ba con sóng nhỏ dần: lưng sóng xanh đậm nhô khỏi mặt nước, dải bọt trắng trên đỉnh, bọt vỡ ở sườn trước; hai vệt bọt ở chỗ nước nông
  ;[[-2.0, 0.85], [-0.35, 0.66], [1.1, 0.46]].forEach(([z, r], k) => {
    TRUN(P, r, hx * 2, 0, y - 0.42 * r, z, k ? VC.xanh : VC.xanhDam, 6, 'x', true); TAM(P, hx * 2, r * 0.5, 0, y + 0.446 * r + 0.006, z + r * 0.2, KEM)
    for (let i = 0; i < 4; i++) HAT(P, 0.2 - k * 0.03, -4.0 + i * 2.7 + k * 0.7, y + 0.1, z + r * 0.92, KEM, 1.5, 0.6, 1)
  })
  for (const z of [2.5, 3.3]) TAM(P, hx * 2 - 1.4, 0.1, z > 3 ? 0.5 : -0.5, y + 0.006, z, KEM)
  // phao, bóng
  VONG(P, 0.42, 0.15, -2.8, y + 0.12, 0.2, VC.hong, 6, true); VONG(P, 0.42, 0.15, 3.1, y + 0.12, -1.5, VC.vang, 6, true)
  BALL(P, 0.32, 2.6, y + 0.28, 3.0, VC.do)
  // dù, ghế nằm, lâu đài cát trên bãi
  BOX(P, 0.08, 2.2, 0.08, -4.3, 1.4, 4.4, KEM); NON_SOC(P, 1.25, 0.5, -4.3, 2.4, 4.4, VC.do, KEM, 6)
  BOX(P, 0.7, 0.12, 1.2, -2.9, 0.55, 4.4, KEM); HOPX(P, 0.7, 0.1, 0.6, -2.9, 0.78, 3.95, mau, 0.75)
  NON(P, 0.22, 0.32, 4.0, 0.3, 4.5, VC.sanGo, 5); BOX(P, 0.34, 0.26, 0.34, 4.5, 0.43, 4.3, VC.sanGo)
}

// sông lười: lòng sông vòng quanh một đảo cỏ có dừa và dù, bờ kè khối kem – màu lớp, bốn phao tròn trôi, cầu gỗ ra đảo, bậc xuống nước
const SL = { a: 2.6, rN: 3.6, rD: 1.9, z: -0.7 }
const SL_PHAO = [[-2.0, 2.05], [1.2, -3.45], [5.3, -0.3], [-5.2, -1.6]]
function songLuoi(P, o) {
  const mau = mauLop(o), { a, rN, rD, z: cz } = SL, yN = 0.06, yD = 0.6
  // mặt nước: hai nửa vành + hai dải thẳng
  VACH_TRON(P, rD - 0.1, rN, a, yN, cz, N[0], 8, -Math.PI / 2, Math.PI); VACH_TRON(P, rD - 0.1, rN, -a, yN, cz, N[0], 8, Math.PI / 2, Math.PI)
  for (const s of [-1, 1]) TAM(P, a * 2, rN - rD + 0.1, 0, yN, cz + s * (rN + rD - 0.1) / 2, N[0])
  // đảo giữa
  for (const s of [-1, 1]) CYL(P, rD - 0.12, rD, yD, s * a, yD / 2, cz, CO[1], 10); BOX(P, a * 2, yD, rD * 2 - 0.2, 0, yD / 2, cz, CO[1])
  // bờ kè ngoài
  const rK = rN + 0.22, wK = 2 * rK * Math.tan(Math.PI / 12) + 0.06
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const g = -Math.PI / 2 + (i + 0.5) * Math.PI / 6; BOX(P, wK, 0.42, 0.44, s * (a + Math.cos(g) * rK), 0.21, cz + Math.sin(g) * rK, i % 2 ? KEM : mau, s > 0 ? Math.PI / 2 - g : g - Math.PI / 2) }
  BOX(P, a * 2, 0.42, 0.44, 0, 0.21, cz - rK, KEM); BOX(P, 1.9, 0.42, 0.44, -1.65, 0.21, cz + rK, KEM); BOX(P, 0.6, 0.42, 0.44, 1.0, 0.21, cz + rK, KEM)
  // dừa, dù, hoa trên đảo
  CAY_DUA(P, -1.9, cz - 0.2, yD, 2.7, 0.5); CAY_DUA(P, 2.1, cz + 0.3, yD, 2.3, -0.4)
  BOX(P, 0.08, 1.9, 0.08, 0.3, yD + 0.95, cz + 0.2, KEM); NON_SOC(P, 1.1, 0.45, 0.3, yD + 1.75, cz + 0.2, mau, KEM, 6)
  for (const [x, z, c] of [[-0.6, 0.7, VC.hong], [0.9, -0.8, VC.vang], [-3.2, 0.5, VC.do], [3.4, -0.5, KEM]]) HAT(P, 0.16, x, yD + 0.12, cz + z, c)
  // phao tròn trôi trên sông
  SL_PHAO.forEach(([x, z], i) => VONG(P, 0.44, 0.16, x, yN + 0.14, z, T[(i * 2 + 1) % T.length], 6, true))
  // cầu gỗ ra đảo
  const z0 = cz + rD - 0.15, z1 = cz + rK + 0.3
  BOX(P, 1.3, 0.12, z1 - z0, 0, yD + 0.06, (z0 + z1) / 2, G[3]); DOAN(P, [0, yD + 0.06, z1], [0, 0.03, z1 + 0.9], 1.3, 0.12, G[3])
  for (const s of [-1, 1]) { THANH(P, [s * 0.6, yD + 0.75, z0 + 0.2], [s * 0.6, yD + 0.75, z1], 0.07, G[1]); for (const z of [z0 + 0.2, z1]) BOX(P, 0.08, 0.75, 0.08, s * 0.6, yD + 0.4, z, G[1]) }
  // bậc xuống nước có tay vịn
  BOX(P, 1.2, 0.3, 0.9, 1.9, 0.15, cz + rK - 0.1, VC.gach); for (const s of [-1, 1]) CUNG(P, 0.34, 0.05, 1.9 + s * 0.45, 0.3, cz + rK - 0.35, KL, 4, Math.PI, 0, Math.PI / 2)
}

// sân vòi phun: mặt sân tròn, nấm nước giữa sân, năm tia phun cao thấp, hai vòm phun hai bên lối vào, cá voi nhỏ phun nước
const VP_VOM = [-1, 1].map((s) => ({ x: s * 2.75, z: 1.9, ry: s * 0.6 }))
function sanVoiPhun(P, o) {
  const mau = mauLop(o)
  DIA(P, 4.3, 0, 0.04, 0, VC.gach, 12); VACH_TRON(P, 3.3, 3.8, 0, 0.05, 0, mau, 12); DIA(P, 2.4, 0, 0.052, 0, N[1], 10)
  // nấm nước: chân, mũ đỏ chấm kem, sáu dòng nước rơi từ vành mũ
  CYL(P, 0.2, 0.28, 2.3, 0, 1.15, 0, KEM, 6); BALL(P, 1.5, 0, 2.45, 0, VC.do, 1, 0.42, 1)
  for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.3; HAT(P, 0.2, Math.cos(a) * 0.9, 2.86, Math.sin(a) * 0.9, KEM, 1, 0.45, 1) }
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.2, c = Math.cos(a), s = Math.sin(a); THANH(P, [c * 1.35, 2.35, s * 1.35], [c * 1.75, 0.08, s * 1.75], 0.07, N[2]) }
  // năm tia nước phun từ mặt sân ở nửa sau
  ;[1.9, 1.1, 2.3, 1.3, 1.7].forEach((h, i) => { const a = Math.PI * (1.12 + i * 0.19), x = Math.cos(a) * 3.0, z = Math.sin(a) * 3.0; CYL(P, 0.05, 0.1, h, x, h / 2 + 0.05, z, N[2], 4); HAT(P, 0.17, x, h + 0.16, z, KEM) })
  // hai vòm phun
  VP_VOM.forEach(({ x, z, ry }, k) => { CUNG(P, 1.0, 0.13, x, 0.05, z, k ? VC.xanh : VC.vang, 6, Math.PI, 0, ry); for (let i = 0; i < 3; i++) HAT(P, 0.12, x + (i - 1) * 0.35 * Math.cos(ry), 0.7 + (i % 2) * 0.22, z - (i - 1) * 0.35 * Math.sin(ry), N[2]) })
  // cá voi nhỏ phun nước
  BALL(P, 0.62, -2.0, 0.42, -1.3, VC.xanh, 1.25, 0.7, 0.9); DUN(P, [[0, 0], [-0.5, 0.36], [-0.5, -0.16]], 0.1, -2.7, 0.5, -1.3, VC.xanh)
  HAT(P, 0.07, -1.5, 0.55, -0.82, DEN); CYL(P, 0.04, 0.07, 0.8, -1.9, 1.2, -1.3, N[2], 4); HAT(P, 0.16, -1.9, 1.7, -1.3, KEM)
}

// nhà phao trên nước: bể rộng, bè phao vàng viền đỏ; trên bè có núi phao để leo (máng trượt xuống nước), cổng lâu đài hai tháp phao, ống phao lăn;
//   hai phao tròn làm lối từ bờ ra bè, phao nhún tròn nối bè bằng một tấm phao có vòm chui, dây phao tiêu, phao tiêu có cờ
const NP = { zb: -0.3, yN: 0.28, bx: -0.9, bz: -0.6, yT: 0.68, mx: -2.3, px: 3.5, pz: -1.0, cx: 0.4, zc: 0.35, dem: [1.5, 2.55] }
function nhaPhaoNuoc(P, o) {
  const mau = mauLop(o), { zb, yN, bx, bz, yT, mx, px, pz, cx, zc } = NP
  BE(P, 0, zb, 10, 6.6)
  // bè phao: thân vàng, bốn ống viền đỏ
  BOX(P, 5.2, 0.5, 3.0, bx, yT - 0.25, bz, VC.vang)
  for (const s of [-1, 1]) { TRUN(P, 0.3, 5.2, bx, yT - 0.08, bz + s * 1.5, VC.do, 6, 'x'); TRUN(P, 0.3, 3.6, bx + s * 2.6, yT - 0.08, bz, VC.do, 6, 'z') }
  // núi phao: chóp bốn mặt màu lớp, chỏm kem, mấu bám hai mặt, cờ; máng trượt bên trái đổ xuống nước
  HIP(P, 2.4, 2.9, 2.4, mx, yT, bz, mau); HIP(P, 0.92, 1.1, 0.92, mx, yT + 1.85, bz, KEM); CO_NHEO(P, mx, yT + 2.85, bz, 0.8, VC.vang)
  ;[[-0.5, 0.45], [0.35, 0.9], [-0.15, 1.35], [0.45, 0.3]].forEach(([dx, h], i) => { const w = 1.2 * (1 - h / 2.9) + 0.03; HAT(P, 0.13, mx + dx, yT + h, bz + w, T[(i * 3 + 1) % T.length]); HAT(P, 0.13, mx + w, yT + h, bz - dx, T[(i * 3 + 4) % T.length]) })
  DOAN(P, [mx - 0.55, yT + 1.45, bz], [mx - 2.55, yN + 0.12, bz], 0.95, 0.14, VC.xanh)
  for (const s of [-1, 1]) DOAN(P, [mx - 0.55, yT + 1.65, bz + s * 0.5], [mx - 2.55, yN + 0.32, bz + s * 0.5], 0.14, 0.36, KEM)
  TOE(P, mx - 2.6, yN + 0.05, bz, 0.3)
  // cổng lâu đài phao ở mép trước bè: hai tháp sọc mái nón, vòm nối hai tháp, cờ
  for (const s of [-1, 1]) { TRU_SOC(P, 0.5, 0.42, 1.8, cx + s * 0.95, yT, zc, VC.hong, KEM, 6); NON(P, 0.62, 0.8, cx + s * 0.95, yT + 1.8, zc, VC.do, 6); HAT(P, 0.12, cx + s * 0.95, yT + 2.68, zc, VANG) }
  CUNG(P, 0.95, 0.2, cx, yT + 0.85, zc, VC.vang, 6)
  // ống phao lăn ở góc sau bè
  TRUN(P, 0.42, 1.7, 0.55, yT + 0.4, bz - 0.85, VC.xanh, 6, 'x'); for (const s of [-1, 1]) VONG(P, 0.43, 0.07, 0.55 + s * 0.5, yT + 0.4, bz - 0.85, KEM, 6)
  // hai phao tròn làm lối từ bờ ra bè
  NP.dem.forEach((z, i) => { CYL(P, 0.55, 0.6, 0.26, cx, yN + 0.09, z, i ? VC.la : VC.xanh, 8); DIA(P, 0.34, cx, yN + 0.23, z, KEM, 6) })
  // phao nhún tròn bên phải, tấm phao nối, vòm chui
  VONG(P, 1.05, 0.32, px, yN + 0.22, pz, VC.do, 8, true); DIA(P, 0.95, px, yN + 0.4, pz, VC.toi, 8); DUN(P, SAO(0.45), 0.02, px, yN + 0.41, pz, VANG, 0, true)
  BOX(P, 0.95, 0.3, 0.9, 2.1, yN + 0.12, pz, VC.vang); CUNG(P, 0.62, 0.15, 2.1, yN + 0.25, pz, mau, 5, Math.PI, 0, Math.PI / 2)
  // dây phao tiêu ngang bể ở phía sau, hai phao tiêu có cờ, một vòng phao trôi
  for (let i = 0; i < 6; i++) HAT(P, 0.15, -4.4 + i * 1.76, yN + 0.04, zb - 2.95, i % 2 ? KEM : VC.do)
  for (const [x, z] of [[-4.2, 2.3], [4.4, 2.2]]) { BALL(P, 0.26, x, yN + 0.12, z, VC.cam); BOX(P, 0.05, 0.5, 0.05, x, yN + 0.5, z, KEM); HAT(P, 0.1, x, yN + 0.8, z, VC.do) }
  VONG(P, 0.4, 0.14, -3.6, yN + 0.12, 1.9, VC.hong, 6, true)
}

// thùng nước dội: hai cột có đai màu lớp, trục ngang, thùng lớn lật quanh trục (phần lắc), mặt sân ướt
const TD = { y: 4.3 }
function thungDoiTinh(P, o) {
  const mau = mauLop(o)
  DIA(P, 2.4, 0, 0.04, 0, N[1], 8); VACH_TRON(P, 1.9, 2.3, 0, 0.05, 0, mau, 8)
  for (const s of [-1, 1]) { BOX(P, 0.24, TD.y + 0.5, 0.24, s * 1.6, (TD.y + 0.5) / 2, 0, KEM); BOX(P, 0.6, 0.3, 0.9, s * 1.6, 0.15, 0, D[2]); for (const y of [1.3, 2.9]) BOX(P, 0.32, 0.45, 0.32, s * 1.6, y, 0, mau); HAT(P, 0.22, s * 1.6, TD.y + 0.75, 0, VANG) }
  TRUN(P, 0.09, 3.2, 0, TD.y, 0, VC.thepDam, 5, 'x')
}
// thùng (vẽ quanh trục rồi lật rx rad về phía trước): thân loe, vành kem, đai, mặt nước
function thungDoiThung(P, o, rx = 0) {
  const mau = mauLop(o), Q = []
  { const g = new THREE.CylinderGeometry(1.0, 0.68, 1.5, 8); g.translate(0, -0.25, 0); THEM(Q, g, mau) }
  { const g = new THREE.TorusGeometry(1.0, 0.09, 3, 8); g.rotateX(Math.PI / 2); g.translate(0, 0.5, 0); THEM(Q, g, KEM) }
  { const g = new THREE.CylinderGeometry(0.86, 0.8, 0.3, 8, 1, true); g.translate(0, -0.45, 0); THEM(Q, g, KEM) }
  { const g = new THREE.CircleGeometry(0.93, 8); g.rotateX(-Math.PI / 2); g.translate(0, 0.42, 0); THEM(Q, g, N[0]) }
  for (const g of Q) { if (rx) g.rotateX(rx); g.translate(0, TD.y, 0); P.push(g) }
}
// dòng nước đang đổ (chỉ có trong hình của kho)
function thungDoiNuoc(P) {
  const d = [[0, TD.y + 0.2, 0.95], [0, 3.3, 1.5], [0, 1.7, 1.75], [0, 0.1, 1.8]]
  for (let i = 0; i < 3; i++) DOAN(P, d[i], d[i + 1], 0.5 + i * 0.12, 0.12, i === 1 ? N[1] : N[0])
  DIA(P, 0.75, 0, 0.06, 1.8, KEM, 6); TOE(P, 0, 0.14, 1.8, 0.6)
}
function thungNuocDoi(P, o) { const o2 = coMau(o, mauLop(o)); thungDoiTinh(P, o2); thungDoiThung(P, o2, 1.0); thungDoiNuoc(P) }

// chòi cứu hộ: bốn chân choãi, sàn cao, chòi nhỏ có cửa kính và mái chóp, lan can, thang, phao cứu sinh, ván cứu hộ dựng cạnh chân
function choiCuuHo(P, o) {
  const mau = mauLop(o), z0 = -0.6, yS = 2.0
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) THANH(P, [sx * 1.05, 0, z0 + sz * 1.05], [sx * 0.85, yS, z0 + sz * 0.85], 0.16, KEM)
  BOX(P, 2.5, 0.14, 2.5, 0, yS, z0, G[3])
  BOX(P, 1.7, 1.35, 1.3, 0, yS + 0.75, z0 - 0.5, KEM); BOX(P, 1.72, 0.3, 1.32, 0, yS + 0.3, z0 - 0.5, mau)
  BOX(P, 0.85, 0.55, 0.06, -0.3, yS + 1.0, z0 + 0.16, KINH); VONG(P, 0.26, 0.09, 0.5, yS + 0.95, z0 + 0.2, VC.do, 6)
  HIP(P, 2.5, 0.75, 2.1, 0, yS + 1.42, z0 - 0.5, VC.do); CO_NHEO(P, 0, yS + 2.1, z0 - 0.5, 0.9, mau)
  for (const s of [-1, 1]) { BOX(P, 0.08, 0.7, 0.08, s * 1.17, yS + 0.4, z0 + 1.17, KEM); BOX(P, 0.08, 0.08, 1.0, s * 1.17, yS + 0.72, z0 + 0.7, KEM); BOX(P, 0.72, 0.08, 0.08, s * 0.8, yS + 0.72, z0 + 1.17, KEM) }
  for (const s of [-1, 1]) THANH(P, [s * 0.36, 0, z0 + 2.3], [s * 0.36, yS, z0 + 1.2], 0.09, G[1])
  for (let i = 1; i < 5; i++) { const k = i / 5; BOX(P, 0.72, 0.07, 0.12, 0, yS * (1 - k), z0 + 1.2 + 1.1 * k, G[2]) }
  HOPX(P, 0.5, 2.3, 0.1, -1.5, 1.15, z0 + 0.3, VC.cam, 0, 0.14)
}

// ════════ ĐƯỜNG ĐUA (xe đạp, xe trượt) ════════
// Mặt đường rộng DD.be chạy DỌC z (xe chạy về phía +z, tức về phía người xem); mỗi mục có `duongDua` = { be, dau: [[x, z], [x, z]] } là hai đầu tim đường
// nằm trên mép ô đất, để phố nối các đoạn với nhau. Đoạn cua: vào từ mép sau, ra ở mép phải, tâm cung ở `tam`.
const DD = { be: 5 }
const DUA_O = [[-1.2, 0.0], [1.2, -1.3], [-1.2, -2.6], [1.2, -3.9]] // bốn ô xuất phát so le
// một đoạn mặt đường thẳng dọc z dài L: nhựa, hai vạch mép, gờ đỏ – kem hai bên
function DUONG_THANG(P, L, z = 0) {
  TAM(P, DD.be, L, 0, 0.04, z, NHUA)
  const n = Math.round(L / 1.25)
  for (const s of [-1, 1]) { TAM(P, 0.12, L, s * (DD.be / 2 - 0.3), 0.05, z, KEM); for (let i = 0; i < n; i++) TAM(P, 0.4, L / n, s * (DD.be / 2 + 0.2), 0.045, z - L / 2 + L / n * (i + 0.5), i % 2 ? KEM : VC.do) }
}
// dải ca rô nằm trên mặt đường: n ô ngang, 2 hàng, ô cạnh c
function CARO(P, x, z, n, c = 0.5) { TAM(P, n * c, c * 2, x, 0.055, z, KEM); for (let i = 0; i < n; i++) TAM(P, c, c, x - n * c / 2 + c * (i + 0.5), 0.067, z + (i % 2 ? c / 2 : -c / 2), DEN) }
// lá cờ ca rô gắn ở (x, y, z), bay về phía `huong`
function CO_CARO(P, x, y, z, huong = 1) { BOX(P, 0.72, 0.5, 0.04, x + huong * 0.38, y, z, KEM); for (const [i, j] of [[0, 0], [1, 1]]) BOX(P, 0.36, 0.25, 0.06, x + huong * (0.2 + i * 0.36), y + 0.125 - j * 0.25, z, DEN) }
// chồng n lốp xe
function LOP_XE(P, x, z, n = 3) { CYL(P, 0.4, 0.4, 0.3 * n, x, 0.15 * n, z, VC.toi, 6); for (let i = 1; i < n; i++) COT(P, 0.41, 0.04, x, 0.3 * i - 0.02, z, VC.thep, 6) }

// vạch xuất phát có cổng: đoạn đường thẳng, dải ca rô, bốn ô xuất phát so le, giàn đèn năm bóng bắc ngang có biển trống, cờ ca rô, lốp xe
function duaXuatPhat(P, o) {
  const mau = mauLop(o), zv = 1.6, xc = 3.2, yD = 4.5
  DUONG_THANG(P, 10); CARO(P, 0, zv, 9)
  for (const [x, z] of DUA_O) { TAM(P, 1.6, 0.1, x, 0.052, z + 0.95, KEM); for (const s of [-1, 1]) TAM(P, 0.1, 0.7, x + s * 0.75, 0.052, z + 0.6, KEM) }
  for (const s of [-1, 1]) { BOX(P, 0.8, 0.3, 0.8, s * xc, 0.15, zv, D[2]); BOX(P, 0.36, yD, 0.36, s * xc, yD / 2 + 0.3, zv, KEM); for (const y of [1.4, 3.2]) BOX(P, 0.44, 0.5, 0.44, s * xc, y, zv, mau); CO_NHEO(P, s * xc, yD + 0.55, zv, 1.1, s > 0 ? mau : VC.vang, s) }
  BOX(P, xc * 2 + 0.5, 0.5, 0.5, 0, yD + 0.3, zv, VC.thepDam); BIEN(P, 3.0, 0.8, 0, yD + 0.95, zv)
  BOX(P, 2.9, 0.55, 0.3, 0, yD - 0.3, zv + 0.12, VC.toi); for (let i = 0; i < 5; i++) HAT(P, 0.19, -1.1 + i * 0.55, yD - 0.3, zv + 0.3, VC.do, 1, 1, 0.5)
  CYL(P, 0.05, 0.06, 2.3, 4.0, 1.15, 0.3, KL, 4); CO_CARO(P, 4.0, 2.0, 0.3, -1)
  LOP_XE(P, -3.7, -1.2, 3); LOP_XE(P, -4.1, -2.2, 2)
  for (const z of [-3.6, 3.6]) NON(P, 0.2, 0.5, -3.3, 0.02, z, VC.cam, 5)
}

// khán đài đường đua: ba bậc bê tông có ghế băng màu lớp, lối lên giữa, tường sau, mái che vươn ra có thanh chống, dây cờ, ba cờ trên mái
function duaKhanDai(P, o) {
  const mau = mauLop(o), W = 11, ghe = [mau, nhat(mau, 0.5), mau]
  for (let i = 0; i < 3; i++) {
    const h = 0.5 + i * 0.5, z = 1.0 - i
    BOX(P, W, h, 1.0, 0, h / 2, z, VC.beTong)
    for (const s of [-1, 1]) BOX(P, 4.7, 0.3, 0.5, s * 3.05, h + 0.15, z - 0.2, ghe[i])
    BOX(P, 1.3, 0.25, 0.5, 0, h - 0.375, z + 0.75, KEM)
  }
  BOX(P, W, 3.6, 0.2, 0, 1.8, -1.6, KEM)
  HOPX(P, W + 0.8, 0.14, 3.7, 0, 4.2, 0.0, mau, -0.13)
  for (const x of [-5.2, 0, 5.2]) THANH(P, [x, 3.5, -1.5], [x, 4.33, 1.4], 0.1, VC.thepDam)
  BOX(P, W + 0.8, 0.32, 0.08, 0, 4.36, 1.86, KEM); DAY_CO(P, -5.6, 5.6, 4.2, 1.9, 9, 0.12, 0.24)
  for (const x of [-4.5, 0, 4.5]) CO_NHEO(P, x, 4.06, -1.2, 1.2, x ? VC.vang : mau)
  for (const s of [-1, 1]) { BOX(P, 4.7, 0.6, 0.12, s * 3.05, 0.3, 1.62, mau); BOX(P, 0.16, 2.0, 3.2, s * (W / 2 + 0.08), 1.0, 0, KEM) }
}

// đoạn cua có gờ: cung một phần tư (vào từ mép sau, ra ở mép phải), gờ trong đỏ – kem, gờ ngoài nổi, bãi cát ngoài cua, ba biển mũi tên, chồng lốp ở mép trong, đống rơm và cờ vàng
const CUA = { cx: 5, cz: -5, r0: 2.5, r1: 7.5 }
const cuaDiem = (r, k) => { const t = Math.PI * (1 + k / 2); return [CUA.cx + Math.cos(t) * r, CUA.cz - Math.sin(t) * r, t] }
const CUA_GO = Array.from({ length: 10 }, (_, i) => cuaDiem(CUA.r1 + 0.35, (i + 0.5) / 10))
const CUA_BIEN = [0.2, 0.5, 0.8].map((k) => cuaDiem(CUA.r1 + 2.4, k))
const CUA_LOP = [[4.0, -4.2, 3], [4.45, -3.75, 2], [3.7, -4.45, 2]]
function duaDoanCua(P, o) {
  const { cx, cz, r0, r1 } = CUA, g0 = Math.PI, goc = Math.PI / 2
  VACH_TRON(P, r0, r1, cx, 0.04, cz, NHUA, 8, g0, goc)
  for (const r of [r0 + 0.3, r1 - 0.3]) VACH_TRON(P, r - 0.06, r + 0.06, cx, 0.05, cz, KEM, 8, g0, goc)
  for (let i = 0; i < 6; i++) VACH_TRON(P, r0 - 0.45, r0, cx, 0.045, cz, i % 2 ? KEM : VC.do, 1, g0 + goc / 6 * i, goc / 6)
  VACH_TRON(P, 0, r0 - 0.45, cx, 0.03, cz, CO[1], 4, g0, goc)
  VACH_TRON(P, r1 + 0.75, r1 + 1.9, cx, 0.03, cz, MAU.cat, 6, g0, goc)
  CUA_GO.forEach(([x, z, t], i) => BOX(P, 1.28, 0.45, 0.42, x, 0.225, z, i % 2 ? KEM : VC.do, t + Math.PI / 2))
  for (const r of [4.2, 5.6]) VACH_TRON(P, r - 0.07, r + 0.07, cx, 0.047, cz, toi(NHUA, 0.25), 5, g0 + 0.25, goc - 0.6)
  for (const [x, z] of CUA_BIEN) dat(P, (Q) => { for (const s of [-1, 1]) BOX(Q, 0.1, 1.1, 0.1, s * 0.5, 0.55, 0, KEM); BOX(Q, 1.4, 0.75, 0.08, 0, 1.3, 0, VC.vang); DUN(Q, [[0.4, 0.28], [0.12, 0.28], [-0.22, 0], [0.12, -0.28], [0.4, -0.28], [0.06, 0]], 0.03, 0, 1.3, 0.05, VC.toi) }, x, z, Math.atan2(cx - x, cz - z))
  for (const [x, z, n] of CUA_LOP) LOP_XE(P, x, z, n)
  BOX(P, 1.0, 0.5, 0.6, -4.0, 0.25, 4.2, VC.sanGo); BOX(P, 0.6, 0.5, 1.0, -3.0, 0.25, 4.3, VC.sanGo); CO_NHEO(P, -4.3, 0, 3.4, 2.0, VC.vang)
}

// cổng về đích: vòm hơi sọc màu lớp bắc ngang đường, biển trống trên đỉnh, đồng hồ dưới vòm, dải ca rô, băng đích, hai cờ ca rô
function duaVeDich(P, o) {
  const mau = mauLop(o), R = 3.3
  TAM(P, DD.be, 6, 0, 0.04, 0, NHUA); for (const s of [-1, 1]) TAM(P, 0.12, 6, s * (DD.be / 2 - 0.3), 0.05, 0, KEM)
  CARO(P, 0, 0.7, 9)
  for (let i = 0; i < 6; i++) CUNG(P, R, 0.42, 0, 0.3, 0, i % 2 ? KEM : mau, 2, Math.PI / 6, i * Math.PI / 6)
  for (const s of [-1, 1]) BOX(P, 1.2, 0.3, 1.3, s * R, 0.15, 0, D[2])
  BIEN(P, 2.6, 0.8, 0, R + 1.12, 0)
  BOX(P, 1.5, 0.5, 0.3, 0, R - 0.42, 0, VC.toi); BOX(P, 1.2, 0.3, 0.05, 0, R - 0.42, 0.17, SANG)
  for (const s of [-1, 1]) { CYL(P, 0.05, 0.06, 2.6, s * 4.1, 1.3, 0.9, KL, 4); CO_CARO(P, s * 4.1, 2.3, 0.9, s); BOX(P, 0.1, 1.1, 0.1, s * 2.42, 0.55, 0.7, KEM) }
  BOX(P, 4.84, 0.12, 0.04, 0, 1.0, 0.7, VC.do)
}

// một xe đạp nhỏ nhìn ngang (quanh gốc, đáy bánh ở y = 0)
function XE_DAP(P, col) {
  for (const s of [-1, 1]) VONG(P, 0.4, 0.05, s * 0.55, 0.45, 0, VC.toi, 6)
  const bb = [0, 0.5, 0], yen = [-0.3, 0.95, 0], co = [0.38, 0.95, 0]
  THANH(P, [-0.55, 0.45, 0], bb, 0.07, col); THANH(P, bb, co, 0.07, col); THANH(P, co, yen, 0.07, col); THANH(P, yen, bb, 0.07, col); THANH(P, [0.55, 0.45, 0], [0.38, 1.1, 0], 0.06, col)
  BOX(P, 0.3, 0.07, 0.14, -0.32, 1.06, 0, VC.toi); BOX(P, 0.08, 0.08, 0.5, 0.36, 1.14, 0, VC.toi)
}
// trạm sửa xe: nhà kho thấp ở sau (nửa trái là tường có bảng treo dụng cụ và bàn đồ nghề, nửa phải là khoang mở có cửa cuốn kéo lên nửa chừng), mái phẳng có diềm
//   màu lớp, biển trống và một chiếc lốp trên mái; mọi việc làm ở ngoài sân để nhìn từ trên vẫn thấy: xe đạp trên giá sửa, bình bơm, chồng lốp, thùng dầu, ô sơn vàng để đỗ xe chờ sửa
const TS = { W: 7.2, D: 2.4, H: 2.9, zb: -3.6, gia: [-1.5, 1.4], o: [1.75, 0.5], bom: [-3.1, 2.5], lop: [[3.3, 1.9, 3], [2.9, 2.75, 2]], thung: [3.5, -0.6] }
function duaTramSua(P, o) {
  const mau = mauLop(o), { W, D, H, zb } = TS, zf = zb + D
  BOX(P, W + 0.8, 0.12, 7.4, 0, 0.06, 0, VC.beTong)
  // nhà kho: tường sau, hai hồi, nửa tường trước bên trái, khoang tối bên phải có cửa cuốn kéo nửa chừng
  BOX(P, W, H, 0.2, 0, H / 2, zb + 0.1, KEM); for (const s of [-1, 1]) BOX(P, 0.2, H, D, s * (W / 2 - 0.1), H / 2, zb + D / 2, KEM)
  BOX(P, 3.5, H, 0.2, -1.85, H / 2, zf - 0.1, KEM); BOX(P, 3.3, H - 0.2, 0.2, 1.75, (H - 0.2) / 2, zf - 0.5, VC.toi)
  BOX(P, 3.3, 0.95, 0.12, 1.75, H - 0.6, zf - 0.1, VC.thep); for (const y of [H - 0.85, H - 0.5]) BOX(P, 3.3, 0.06, 0.14, 1.75, y, zf - 0.09, VC.thepDam)
  BOX(P, W + 0.5, 0.22, D + 0.6, 0, H + 0.11, zb + D / 2 + 0.1, VC.thepDam); BOX(P, W + 0.52, 0.45, 0.14, 0, H - 0.08, zf + 0.35, mau)
  BIEN(P, 3.0, 0.8, -1.3, H + 0.62, zf + 0.1); VONG(P, 0.5, 0.17, 2.0, H + 0.89, zf + 0.1, VC.toi, 8); HAT(P, 0.2, 2.0, H + 0.89, zf + 0.1, VANG, 1, 1, 0.5)
  // bảng treo dụng cụ trên tường, bàn đồ nghề có hộp đồ, bánh xe dựa tường
  BOX(P, 2.6, 1.1, 0.06, -1.9, 1.8, zf + 0.03, VC.thep)
  BOX(P, 0.12, 0.6, 0.06, -2.8, 1.8, zf + 0.08, VC.do); BOX(P, 0.55, 0.12, 0.06, -2.1, 1.98, zf + 0.08, VC.xanh); BOX(P, 0.12, 0.5, 0.06, -1.5, 1.75, zf + 0.08, VC.vang); VONG(P, 0.17, 0.04, -1.05, 1.85, zf + 0.08, VC.toi, 6)
  BOX(P, 2.6, 0.12, 0.8, -1.9, 0.95, zf + 0.45, G[2]); for (const s of [-1, 1]) BOX(P, 0.12, 0.9, 0.7, -1.9 + s * 1.15, 0.5, zf + 0.45, G[0])
  BOX(P, 0.8, 0.4, 0.45, -2.5, 1.21, zf + 0.45, VC.do); BOX(P, 0.5, 0.08, 0.1, -2.5, 1.45, zf + 0.45, KL)
  VONG(P, 0.4, 0.06, -0.35, 0.52, zf + 0.1, VC.toi, 6)
  // xe đạp trên giá sửa
  const [gx, gz] = TS.gia
  BOX(P, 0.9, 0.08, 0.7, gx, 0.16, gz, VC.thepDam); BOX(P, 0.1, 1.6, 0.1, gx, 0.92, gz + 0.2, VC.thepDam); BOX(P, 0.1, 0.1, 0.45, gx, 1.6, gz, VC.do)
  dat(P, (Q) => XE_DAP(Q, mau), gx, gz - 0.15, 0, 0.55)
  // ô sơn vàng để đỗ xe chờ sửa (trước khoang mở)
  const [ox, oz] = TS.o
  for (const s of [-1, 1]) { TAM(P, 0.1, 2.3, ox + s * 0.85, 0.13, oz, VC.vang); TAM(P, 1.8, 0.1, ox, 0.13, oz + s * 1.15, VC.vang) }
  // bình bơm, chồng lốp, thùng dầu, cọc tiêu
  const [bx, bz] = TS.bom
  TRUN(P, 0.32, 0.9, bx, 0.52, bz, VC.do, 6, 'x'); BOX(P, 0.8, 0.14, 0.5, bx, 0.19, bz, VC.toi); THANH(P, [bx + 0.3, 0.8, bz], [bx + 0.8, 0.14, bz + 0.5], 0.06, VC.toi)
  for (const [x, z, n] of TS.lop) LOP_XE(P, x, z, n)
  CYL(P, 0.3, 0.3, 0.8, TS.thung[0], 0.52, TS.thung[1], VC.xanh, 6); COT(P, 0.31, 0.1, TS.thung[0], 0.6, TS.thung[1], VC.vang, 6)
  NON(P, 0.2, 0.5, 0.2, 0.12, 2.9, VC.cam, 5)
}

// bục trao giải ba bậc: ba bục cao thấp có đai màu lớp và huy chương vàng – bạc – đồng, thảm, phông sau có biển trống và dải ca rô, hai cờ ca rô
const BUC = [[0, 1.2], [-1.7, 0.8], [1.7, 0.5]]
function duaBucGiai(P, o) {
  const mau = mauLop(o), huyChuong = [VANG, KL, VC.sanDat]
  TAM(P, 6.2, 2.6, 0, 0.03, 0.6, nhat(mau, 0.35))
  BUC.forEach(([x, h], i) => { BOX(P, 1.7, h, 1.5, x, h / 2, -0.2, KEM); BOX(P, 1.72, 0.2, 1.52, x, h - 0.18, -0.2, mau); TRUN(P, 0.26, 0.08, x, h * 0.42, 0.58, huyChuong[i], 6, 'z'); TAM(P, 1.3, 1.1, x, h + 0.01, -0.2, huyChuong[i]) })
  for (const s of [-1, 1]) { BOX(P, 0.2, 3.9, 0.2, s * 2.9, 1.95, -1.3, KEM); CO_CARO(P, s * 2.9, 3.6, -1.2, -s) }
  BOX(P, 5.6, 1.9, 0.1, 0, 2.75, -1.3, nhat(mau, 0.55)); BIEN(P, 2.8, 0.8, 0, 3.1, -1.22)
  for (let i = 0; i < 4; i++) BOX(P, 0.34, 0.34, 0.04, -1.87 + i * 1.02, 2.1, -1.23, DEN)
}

// ════════ RẠP XIẾC ════════
// lều xiếc lớn: tường tròn sọc đỏ – kem, mái hai tầng sọc, diềm tam giác màu lớp, cột giữa có cờ dài và bốn cột nhỏ quanh đỉnh, cửa vén rèm có mái hiên và biển trống,
//   hai bảng áp phích trống hai bên cửa, dây chằng có bóng đèn màu
const LX = { r: 5.0, z: -0.5, hT: 2.6, bang: [[-2.75, 5.45], [2.75, 5.45]] }
function xiecLeuLon(P, o) {
  const mau = mauLop(o), { r, z, hT } = LX, seg = 12, g0 = -Math.PI / seg, y1 = hT + 2.6, y2 = y1 + 1.9
  TRU_SOC(P, r, r, hT, 0, 0, z, VC.do, KEM, seg, g0)
  TRU_SOC(P, r + 0.25, 2.4, 2.6, 0, hT, z, VC.do, KEM, seg, g0)
  TRU_SOC(P, 2.4, 0, 1.9, 0, y1, z, VC.do, KEM, seg, g0)
  const rD = (r + 0.25) * Math.cos(Math.PI / seg) + 0.03
  for (let i = 0; i < seg; i++) { const a = i * Math.PI * 2 / seg; DUN(P, [[-0.7, 0], [0.7, 0], [0, -0.95]], 0.05, Math.cos(a) * rD, hT + 0.02, z + Math.sin(a) * rD, i % 2 ? VC.vang : mau, Math.PI / 2 - a) }
  // cờ dài trên đỉnh, bốn cột nhỏ có cờ quanh chỗ nối hai tầng mái
  CYL(P, 0.07, 0.09, 2.2, 0, y2 + 0.9, z, KL, 4); HAT(P, 0.16, 0, y2 + 2.1, z, VANG); DUN(P, [[0, 0], [1.7, -0.3], [0, -0.75]], 0.05, 0.06, y2 + 1.95, z, mau)
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; CO_NHEO(P, Math.cos(a) * 2.3, y1 - 0.1, z + Math.sin(a) * 2.3, 1.2, i % 2 ? VC.vang : mau, i < 2 ? 1 : -1) }
  // cửa: khoang tối, hai rèm vén, mái hiên, hai cột, dây cờ, biển trống có sao
  const zc = z + r * Math.cos(Math.PI / seg)
  BOX(P, 2.2, 2.3, 0.2, 0, 1.15, zc, VC.toi)
  for (const s of [-1, 1]) DUN(P, [[s * 1.15, 0], [s * 1.15, 2.3], [s * 0.15, 2.3]], 0.06, 0, 0, zc + 0.12, mau)
  HOPX(P, 3.2, 0.12, 1.3, 0, 2.75, zc + 0.6, mau, 0.22); for (const s of [-1, 1]) { BOX(P, 0.12, 2.6, 0.12, s * 1.4, 1.3, zc + 1.1, KEM); HAT(P, 0.14, s * 1.4, 2.72, zc + 1.1, VANG) }
  DAY_CO(P, -1.4, 1.4, 2.45, zc + 1.12, 5, 0.12, 0.2)
  BIEN(P, 2.8, 0.8, 0, 3.6, zc + 0.3, VC.vang, KEM, 0.18); DUN(P, SAO(0.42), 0.08, 0, 4.45, zc + 0.3, VANG)
  // hai bảng áp phích trống hai bên cửa
  LX.bang.forEach(([x, zz], k) => dat(P, (Q) => { BIEN(Q, 1.3, 1.7, 0, 1.45, 0, k ? VC.xanh : VC.vang, KEM, 0.12); for (const s of [-1, 1]) BOX(Q, 0.1, 0.62, 0.1, s * 0.5, 0.31, 0, G[1]); DUN(Q, SAO(0.3), 0.03, 0, 1.5, 0.1, k ? VC.vang : VC.do) }, x, zz, k ? -0.35 : 0.35))
  // sáu dây chằng, mỗi dây hai bóng đèn màu
  ;[0, 45, 135, 180, 225, 315].forEach((g, k) => {
    const a = g * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), p0 = [c * (r + 0.2), hT, z + s * (r + 0.2)], p1 = [c * (r + 1.3), 0.05, z + s * (r + 1.3)]
    THANH(P, p0, p1, 0.05, KEM); for (const t of [0.3, 0.65]) HAT(P, 0.13, p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t - 0.12, p0[2] + (p1[2] - p0[2]) * t, T[(k * 3 + (t > 0.5 ? 4 : 1)) % T.length])
  })
}

// sân diễn tròn: nền mùn cưa có sao, vành sân đỏ – kem chừa cửa phía trước, hai bục cho thú diễn, vòng nhảy, bóng lớn, hai cột căng dây đi thăng bằng có xà đu
const XD_VANH = Array.from({ length: 12 }, (_, i) => i).filter((i) => i !== 3).map((i) => { const a = i * Math.PI / 6; return [Math.cos(a) * 3.75, Math.sin(a) * 3.75, a, i] })
function xiecSanDien(P, o) {
  const mau = mauLop(o), R = 3.5
  DIA(P, R, 0, 0.05, 0, MAU.cat, 12); VACH_TRON(P, 1.25, 1.55, 0, 0.06, 0, mau, 10); DUN(P, SAO(0.9), 0.02, 0, 0.07, 0, VANG, 0, true)
  for (const [x, z, a, i] of XD_VANH) BOX(P, 1.95, 0.45, 0.5, x, 0.225, z, i % 2 ? KEM : VC.do, Math.PI / 2 - a)
  // hai bục, vòng nhảy, bóng lớn, hai gậy tung hứng
  CYL(P, 0.55, 0.75, 0.75, -1.5, 0.42, -0.6, mau, 8); COT(P, 0.68, 0.16, -1.5, 0.3, -0.6, KEM, 8, 0.63)
  CYL(P, 0.45, 0.6, 0.5, -0.3, 0.3, -1.8, VC.xanh, 6)
  BOX(P, 0.5, 0.1, 0.5, 1.6, 0.1, -0.9, D[2]); BOX(P, 0.1, 1.3, 0.1, 1.6, 0.7, -0.9, KEM); VONG(P, 0.6, 0.07, 1.6, 1.95, -0.9, VC.cam, 8)
  BALL(P, 0.55, 1.3, 0.6, 1.1, VC.vang); COT(P, 0.5, 0.16, 1.3, 0.52, 1.1, VC.do, 6)
  for (const [x, z] of [[-1.9, 1.3], [-2.2, 0.9]]) CYL(P, 0.05, 0.13, 0.5, x, 0.3, z, VC.do, 4)
  // hai cột căng dây, sàn đứng đầu dây, bậc trèo, đèn chiếu, xà đu
  for (const s of [-1, 1]) {
    BOX(P, 0.22, 4.4, 0.22, s * 4.6, 2.2, 0, KEM); for (const y of [1.2, 2.6]) BOX(P, 0.3, 0.4, 0.3, s * 4.6, y, 0, mau)
    BOX(P, 0.9, 0.1, 0.9, s * 4.45, 3.6, 0, G[3]); for (let i = 0; i < 3; i++) BOX(P, 0.5, 0.07, 0.12, s * 4.6, 0.7 + i * 0.9, 0.16, G[1])
    HAT(P, 0.2, s * 4.6, 4.55, 0, VANG); BOX(P, 0.3, 0.3, 0.4, s * 4.45, 4.15, 0.25, VC.toi); BOX(P, 0.22, 0.22, 0.05, s * 4.45, 4.15, 0.47, SANG)
  }
  THANH(P, [-4.6, 3.72, 0], [4.6, 3.72, 0], 0.05, G[1])
  for (const s of [-1, 1]) THANH(P, [1.9 + s * 0.35, 3.7, 0], [1.9 + s * 0.35, 2.5, 0], 0.04, KEM); BOX(P, 0.9, 0.07, 0.07, 1.9, 2.5, 0, VC.do)
}

// xe kéo của đoàn xiếc: thùng xe màu lớp có đai vàng, mái hai lớp, cửa sổ có cánh chớp, cửa và bậc lên, ngôi sao, ống khói, bốn bánh nan đỏ, càng kéo
function xiecXeKeo(P, o) {
  const mau = mauLop(o), L = 4.2, yS = 0.95
  dat(P, (Q) => {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { TRUN(Q, 0.62, 0.16, sx * 1.35, 0.62, sz * 0.92, VC.do, 8, 'z'); HAT(Q, 0.2, sx * 1.35, 0.62, sz * 1.02, VANG, 1, 1, 0.6) }
    BOX(Q, L, 0.2, 1.7, 0, yS, 0, G[1]); BOX(Q, L - 0.2, 1.7, 1.5, 0, yS + 0.95, 0, mau); BOX(Q, L - 0.18, 0.2, 1.52, 0, yS + 0.3, 0, VANG)
    BOX(Q, L + 0.3, 0.16, 1.9, 0, yS + 1.88, 0, VC.do); BOX(Q, L - 0.6, 0.3, 1.2, 0, yS + 2.1, 0, VC.do)
    BOX(Q, 1.0, 0.8, 0.06, 0.8, yS + 1.15, 0.77, KINH); for (const s of [-1, 1]) BOX(Q, 0.3, 0.8, 0.07, 0.8 + s * 0.68, yS + 1.15, 0.78, KEM)
    BOX(Q, 0.8, 1.35, 0.06, -1.2, yS + 0.78, 0.77, G[2]); HAT(Q, 0.07, -0.95, yS + 0.75, 0.83, VANG)
    for (let i = 0; i < 2; i++) BOX(Q, 0.8, 0.14, 0.4, -1.2, 0.3 + i * 0.38, 1.3 - i * 0.3, G[3])
    DUN(Q, SAO(0.32), 0.05, -0.2, yS + 1.3, 0.78, VANG)
    CYL(Q, 0.1, 0.1, 0.6, 1.4, yS + 2.5, -0.3, VC.toi, 4)
    THANH(Q, [L / 2, yS - 0.1, 0], [L / 2 + 1.5, 0.45, 0], 0.12, G[0]); BOX(Q, 0.14, 0.14, 1.0, L / 2 + 1.5, 0.45, 0, G[0])
  }, -0.7, 0)
}

// quầy vé rạp xiếc: chòi tám mặt sọc màu lớp, ô bán vé có quầy, mái nón sọc, biển trống có sao, lối xếp hàng bốn cọc căng dây, chùm bóng bay
const QV = { z: -0.7, r: 1.15 }
function xiecQuayVe(P, o) {
  const mau = mauLop(o), { z: z0, r } = QV, zm = z0 + r * Math.cos(Math.PI / 8)
  CYL(P, r + 0.15, r + 0.2, 0.25, 0, 0.125, z0, D[2], 8)
  TRU_SOC(P, r, r, 2.1, 0, 0.25, z0, mau, KEM, 8, -Math.PI / 8)
  BOX(P, 0.8, 0.7, 0.1, 0, 1.55, zm, VC.toi); BOX(P, 1.3, 0.1, 0.45, 0, 1.13, zm + 0.12, G[2])
  CYL(P, r + 0.3, r + 0.3, 0.12, 0, 2.41, z0, VANG, 8)
  TRU_SOC(P, r + 0.45, 0, 1.3, 0, 2.47, z0, VC.do, KEM, 8, -Math.PI / 8); HAT(P, 0.2, 0, 3.85, z0, VANG)
  BIEN(P, 1.5, 0.55, 0, 2.85, zm + 0.42, VC.vang); DUN(P, SAO(0.3), 0.06, 0, 3.4, zm + 0.42, VANG)
  for (const s of [-1, 1]) { for (const z of [1.35, 2.75]) { CYL(P, 0.07, 0.09, 0.95, s * 0.95, 0.475, z, VANG, 4); HAT(P, 0.11, s * 0.95, 1.0, z, VC.do) } THANH(P, [s * 0.95, 0.85, 1.35], [s * 0.95, 0.85, 2.75], 0.06, VC.do) }
  BONG_BAY(P, -2.0, -0.4, 2, 2.4)
}

DANH_MUC.push(
  // ════════ CÔNG VIÊN NƯỚC ════════
  {
    ma: 'vc-mang-truot-xoan-nuoc', ten: 'Máng trượt xoắn xuống bể', nhom: 'cong-vien-nuoc', rong: 11, sau: 11,
    nuoc: [[0.05, 5.15, 0.35, 4.45]],
    chan: [...vien(-4.3, -1.7, -4.0, -1.4), [-3.6, -2.4, -1.4, 3.0], [-1.4, 4.0, -4.8, 0.35]],
    diem: [{ x: -3.0, z: 3.9, nhan: 'Leo lên máng trượt xoắn' }, { x: -1.0, z: 2.4, nhan: 'Chờ ở bể đón' }],
    choDung: [{ x: -3.0, y: 4.9, z: -2.7, nhan: 'đầu máng' }],
    ve: (P, o) => mangXoanNuoc(P, o),
  },
  {
    ma: 'vc-mang-truot-ba-lan', ten: 'Máng trượt thẳng ba làn', nhom: 'cong-vien-nuoc', rong: 8, sau: 11,
    nuoc: [[-1.85, 3.45, 2.3, 5.0]],
    chan: [...vien(-3.0, 3.05, -5.15, -3.35), [-1.35, 2.95, -3.35, 2.3], [-2.85, -1.75, -3.35, 0.45]],
    diem: [{ x: -2.3, z: 1.2, nhan: 'Leo lên máng trượt ba làn' }, { x: -2.9, z: 3.7, nhan: 'Chờ ở bể đón' }],
    choDung: BL.x.map((x) => ({ x, y: 3.7, z: BL.zs, nhan: 'đầu làn' })),
    ve: (P, o) => mangBaLan(P, o),
  },
  {
    ma: 'vc-be-tao-song', ten: 'Bể tạo sóng', nhom: 'cong-vien-nuoc', rong: 13, sau: 11,
    nuoc: [[-5.45, 5.45, -3.3, 3.8]], loiDi: [[-5.45, 5.45, 2.1, 3.8]],
    chan: [[-6.15, 6.15, -4.55, -3.3], [-5.95, -5.45, -3.3, 3.9], [5.45, 5.95, -3.3, 3.9], _quanh(-4.3, 4.4, 0.2), [-3.3, -2.5, 3.8, 5.0]],
    diem: [{ x: 0, z: 4.5, nhan: 'Xuống bể tạo sóng' }, { x: -0.8, z: 2.9, nhan: 'Lội nước nông' }],
    ve: (P, o) => beTaoSong(P, o),
  },
  {
    ma: 'vc-song-luoi', ten: 'Sông lười có phao', nhom: 'cong-vien-nuoc', rong: 14, sau: 11,
    nuoc: [[-6.2, 6.2, 1.05, 2.9], [-6.2, 6.2, -4.3, -2.45], [-6.2, -4.3, -2.45, 1.05], [4.3, 6.2, -2.45, 1.05]],
    loiDi: [[-0.65, 0.65, 1.05, 2.9], [1.3, 2.5, 2.3, 2.9]],
    chan: [_quanh(-1.9, -0.9, 0.25), _quanh(2.1, -0.4, 0.25), _quanh(0.3, -0.5, 0.15)],
    diem: [{ x: 0, z: 4.9, nhan: 'Qua cầu ra đảo' }, { x: 1.9, z: 4.2, nhan: 'Xuống sông lười' }, { x: -0.7, z: 0.3, nhan: 'Nghỉ trên đảo' }],
    ngoi: SL_PHAO.map(([x, z]) => [x, 0.32, z]),
    ve: (P, o) => songLuoi(P, o),
  },
  {
    ma: 'vc-san-voi-phun', ten: 'Sân vòi phun', nhom: 'cong-vien-nuoc', rong: 10, sau: 10,
    chan: [_quanh(0, 0, 0.35), ...VP_VOM.flatMap(({ x, z, ry }) => [-1, 1].map((s) => _quanh(x + s * Math.cos(ry), z - s * Math.sin(ry), 0.16))), [-2.9, -1.3, -1.8, -0.8]],
    diem: [{ x: 0, z: 4.45, nhan: 'Vào sân vòi phun' }, { x: 0.85, z: 0.9, nhan: 'Đứng dưới nấm nước' }, ...VP_VOM.map(({ x, z }) => ({ x, z, nhan: 'Chạy qua vòm phun' }))],
    ve: (P, o) => sanVoiPhun(P, o),
  },
  {
    ma: 'vc-nha-phao-nuoc', ten: 'Nhà phao trên nước', nhom: 'cong-vien-nuoc', rong: 12, sau: 9,
    nuoc: [[-5.35, 5.35, -3.95, 3.35]],
    loiDi: [[-3.5, 1.7, -2.1, 0.9], [-0.2, 1.0, 0.9, 3.35], [1.7, 2.45, -1.45, -0.55], [2.45, 4.55, -2.05, 0.05]],
    chan: [...vien(-3.5, -1.1, -1.8, 0.6), _quanh(-0.55, 0.35, 0.5), _quanh(1.35, 0.35, 0.5), [-0.3, 1.4, -1.9, -1.0]],
    diem: [{ x: 0.4, z: 4.0, nhan: 'Lên nhà phao' }, { x: 0.4, z: -0.4, nhan: 'Chơi trên bè phao' }],
    choDung: [{ x: NP.px, y: 0.7, z: NP.pz, nhan: 'nhún trên phao tròn' }, { x: NP.mx, y: 2.55, z: NP.bz, nhan: 'đỉnh núi phao' }],
    ve: (P, o) => nhaPhaoNuoc(P, o),
  },
  {
    // `ve` vẽ lúc thùng đang dội (thùng lật, có dòng nước); phố dựng hình động từ veTinh + veQuay (thùng thẳng đứng) rồi tự lắc quanh trục
    ma: 'vc-thung-nuoc-doi', ten: 'Thùng nước dội', nhom: 'cong-vien-nuoc', rong: 6, sau: 6.5, nganSach: 400,
    chan: [[-1.9, -1.3, -0.45, 0.45], [1.3, 1.9, -0.45, 0.45]],
    diem: [{ x: 0, z: 1.7, nhan: 'Đứng dưới thùng nước' }, { x: 0, z: 2.8, nhan: 'Chờ nước dội' }],
    quay: [{ x: 0, y: TD.y, z: 0, truc: 'x', kieu: 'lac', bien: 1.1 }],
    veTinh: (P, o) => thungDoiTinh(P, o), veQuay: (P, o) => thungDoiThung(P, o, 0),
    ve: (P, o) => thungNuocDoi(P, o),
  },
  {
    ma: 'vc-choi-cuu-ho', ten: 'Chòi cứu hộ', nhom: 'cong-vien-nuoc', rong: 5, sau: 6, nganSach: 400,
    chan: [...vien(-1.25, 1.25, -1.85, 0.65), [-0.5, 0.5, 0.65, 1.7], _quanh(-1.5, -0.3, 0.25)],
    diem: [{ x: 0, z: 2.35, nhan: 'Gọi cứu hộ' }],
    choDung: [{ x: 0, y: 2.08, z: 0.1, nhan: 'trông bể' }],
    ve: (P, o) => choiCuuHo(P, o),
  },
  // ════════ ĐƯỜNG ĐUA ════════
  {
    ma: 'tt-dua-vach-xuat-phat', ten: 'Vạch xuất phát có cổng', nhom: 'duong-dua', rong: 10, sau: 10,
    duongDua: { be: DD.be, dau: [[0, -5], [0, 5]] },
    chan: [_quanh(-3.2, 1.6, 0.42), _quanh(3.2, 1.6, 0.42), _quanh(4.0, 0.3, 0.15), _quanh(-3.7, -1.2, 0.42), _quanh(-4.1, -2.2, 0.42)],
    diem: [{ x: 3.6, z: -3.0, nhan: 'Vào vạch xuất phát' }, { x: 4.0, z: -0.6, nhan: 'Phất cờ xuất phát' }],
    choXe: DUA_O.map(([x, z]) => ({ x, y: 0.05, z, ry: 0 })),
    ve: (P, o) => duaXuatPhat(P, o),
  },
  {
    ma: 'tt-dua-khan-dai', ten: 'Khán đài đường đua', nhom: 'duong-dua', rong: 13, sau: 7,
    chan: [[-5.7, 5.7, -1.75, 1.7], [-0.65, 0.65, 1.7, 2.0]], diem: [{ x: 0, z: 2.75, nhan: 'Lên khán đài đường đua' }],
    ngoi: [0, 1, 2].flatMap((i) => [-1, 1].flatMap((s) => [1.3, 2.5, 3.7, 4.9].map((x) => [s * x, _tron(0.8 + i * 0.5), _tron(0.8 - i)]))),
    ve: (P, o) => duaKhanDai(P, o),
  },
  {
    ma: 'tt-dua-doan-cua', ten: 'Đoạn cua có gờ', nhom: 'duong-dua', rong: 10, sau: 10,
    duongDua: { be: DD.be, dau: [[0, -5], [5, 0]], tam: [CUA.cx, CUA.cz] },
    chan: [...CUA_GO.map(([x, z]) => _quanh(x, z, 0.5)), ...CUA_BIEN.map(([x, z]) => _quanh(x, z, 0.5)), ...CUA_LOP.map(([x, z]) => _quanh(x, z, 0.42)), [-4.5, -2.7, 3.8, 4.8], _quanh(-4.3, 3.4, 0.12)],
    diem: [{ x: -3.3, z: 2.9, nhan: 'Xem đoạn cua' }, { x: 1.46, z: -1.46, nhan: 'Ôm cua' }],
    ve: (P, o) => duaDoanCua(P, o),
  },
  {
    ma: 'tt-dua-cong-ve-dich', ten: 'Cổng về đích', nhom: 'duong-dua', rong: 10, sau: 6, nganSach: 400,
    duongDua: { be: DD.be, dau: [[0, -3], [0, 3]] },
    chan: [[-3.9, -2.7, -0.65, 0.65], [2.7, 3.9, -0.65, 0.65], _quanh(-4.1, 0.9, 0.12), _quanh(4.1, 0.9, 0.12), _quanh(-2.42, 0.7, 0.1), _quanh(2.42, 0.7, 0.1)],
    diem: [{ x: 0, z: 1.8, nhan: 'Về đích' }, { x: 4.1, z: 2.1, nhan: 'Bấm giờ' }],
    ve: (P, o) => duaVeDich(P, o),
  },
  {
    ma: 'tt-dua-tram-sua-xe', ten: 'Trạm sửa xe', nhom: 'duong-dua', rong: 9, sau: 8,
    chan: [[-3.6, 3.6, -3.6, -1.2], [-3.2, -0.6, -1.2, -0.3], _quanh(TS.gia[0], TS.gia[1], 0.55), [-3.55, -2.65, 2.1, 3.0], ...TS.lop.map(([x, z]) => _quanh(x, z, 0.42)), _quanh(TS.thung[0], TS.thung[1], 0.32), _quanh(0.2, 2.9, 0.2)],
    diem: [{ x: -1.5, z: 0.4, nhan: 'Sửa xe' }, { x: -2.9, z: 0.35, nhan: 'Lấy đồ nghề' }, { x: -2.2, z: 2.6, nhan: 'Bơm lốp' }],
    choXe: [{ x: TS.o[0], y: 0.12, z: TS.o[1], ry: 0 }],
    ve: (P, o) => duaTramSua(P, o),
  },
  {
    ma: 'tt-dua-buc-trao-giai', ten: 'Bục trao giải ba bậc', nhom: 'duong-dua', rong: 7, sau: 6, nganSach: 400,
    chan: [...vien(-2.6, 2.6, -1.0, 0.6, 0.25), [-3.05, 3.05, -1.45, -1.15]],
    diem: [{ x: 0, z: 1.9, nhan: 'Lên bục nhận giải' }],
    choDung: BUC.map(([x, h], i) => ({ x, y: h, z: -0.2, nhan: ['hạng nhất', 'hạng nhì', 'hạng ba'][i] })),
    ve: (P, o) => duaBucGiai(P, o),
  },
  // ════════ RẠP XIẾC ════════
  {
    ma: 'vc-xiec-leu-lon', ten: 'Lều xiếc lớn', nhom: 'rap-xiec', rong: 13, sau: 13,
    chan: [[-5.3, 5.3, -5.8, 4.8], _quanh(-1.4, 5.43, 0.15), _quanh(1.4, 5.43, 0.15), ...LX.bang.map(([x, z]) => _quanh(x, z, 0.65))],
    diem: [{ x: 0, z: 5.9, nhan: 'Vào rạp xiếc' }],
    ve: (P, o) => xiecLeuLon(P, o),
  },
  {
    ma: 'vc-xiec-san-dien', ten: 'Sân diễn tròn', nhom: 'rap-xiec', rong: 11, sau: 10,
    chan: [...XD_VANH.map(([x, z]) => _quanh(x, z, 0.55)), _quanh(-4.6, 0, 0.5), _quanh(4.6, 0, 0.5), _quanh(1.6, -0.9, 0.3), _quanh(1.3, 1.1, 0.55)],
    diem: [{ x: 0, z: 4.5, nhan: 'Vào sân diễn xiếc' }, { x: -0.2, z: 1.7, nhan: 'Biểu diễn' }],
    choDung: [{ x: 0, y: 3.75, z: 0, nhan: 'đi trên dây' }, { x: -1.5, y: 0.8, z: -0.6, nhan: 'đứng trên bục' }, { x: -0.3, y: 0.55, z: -1.8, nhan: 'đứng trên bục' }],
    ve: (P, o) => xiecSanDien(P, o),
  },
  {
    ma: 'vc-xiec-xe-keo', ten: 'Xe kéo của đoàn xiếc', nhom: 'rap-xiec', rong: 8, sau: 5.5, nganSach: 400,
    chan: [[-2.95, 1.55, -1.1, 1.1], [1.4, 3.1, -0.55, 0.55], [-2.35, -1.45, 1.1, 1.6]],
    diem: [{ x: -1.9, z: 2.3, nhan: 'Gõ cửa xe đoàn xiếc' }],
    ve: (P, o) => xiecXeKeo(P, o),
  },
  {
    ma: 'vc-xiec-quay-ve', ten: 'Quầy vé rạp xiếc', nhom: 'rap-xiec', rong: 5.5, sau: 7, nganSach: 400,
    chan: [[-1.4, 1.4, -2.1, 0.75], ...[[-0.95, 1.35], [0.95, 1.35], [-0.95, 2.75], [0.95, 2.75]].map(([x, z]) => _quanh(x, z, 0.12)), _quanh(-2.0, -0.4, 0.2)],
    diem: [{ x: 0, z: 1.55, nhan: 'Mua vé xem xiếc' }],
    ve: (P, o) => xiecQuayVe(P, o),
  },
)
