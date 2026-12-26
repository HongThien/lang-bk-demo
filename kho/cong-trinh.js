// KHO HÌNH — MẢNG CÔNG TRÌNH CỦA PHỐ (sở thú, hồ câu, sân bóng, quảng trường, cổng, hang, nhà lớp, cửa hàng). Luật: PHONG-CACH.md.
// Chưa có gì của file này được ../main.js nhập (đài phun, bảng sự kiện, cổng, hang của bản thử còn vẽ tay trong main.js).
// Công trình đặt ở gốc toạ độ, đáy ở y = 0, MẶT TRƯỚC (lối vào) hướng +z. Mỗi công trình khai báo:
//   rong, sau  : bề ngang và bề sâu chiếm đất, ô đất nằm cân quanh gốc toạ độ và đã ôm cả dải em đứng trước công trình
//   chan       : các hộp cản người đi [[x0, x1, z0, z1], …] theo toạ độ của công trình. Chuồng, lồng, sân khấu, bục có chỗ đứng bên trong thì
//                hộp cản là BỐN DẢI mỏng quanh món (hàm `vien`), không phải một hộp đặc
//   diem       : các chỗ em đứng để làm việc [{ x, z, nhan }], ví dụ { x: 0, z: 4, nhan: 'Xem bảng sự kiện' }
// QUY ƯỚC ĐIỂM ĐỨNG (PHONG-CACH.md mục 5, cả 60 mục của file theo từ đợt 5): `diem`, `choThu`, `choDung` của người, `choXe` nằm TRONG ô đất
//   `rong` × `sau` và NGOÀI mọi hộp `chan`. Riêng chỗ đặt vật lên mặt một món (`choDung` nhãn 'cúp', `choBay`, `bui`, `choTrung`) được nằm trong hộp cản của món đó.
//   cap        : (tuỳ chọn) công trình của lớp có nhiều cấp thì mỗi cấp một mục, mã `<tên>-cap-2`, `-cap-3`; cấp 0 là bãi đất "đang xây"
//   choThu     : (chuồng sở thú) chỗ phố đặt con thú [{ x, y, z }] — y là mặt đứng (mỏm đá, đảo giữa hồ thì cao hơn 0)
//   choDung    : (bục, sân khấu, đài) chỗ phố đặt người / cúp [{ x, y, z, nhan }] — y là mặt đứng
//   loiDi      : (cầu, bến) phần đi được nằm trên mặt nước [[x0, x1, z0, z1], …] — phố khoét khỏi hộp cản của hồ
//   ngoi       : (khán đài, ghế) toạ độ điểm hông của từng chỗ ngồi [[x, y, z], …]
//   choXe      : (trạm xe) chỗ xe đỗ [{ x, z, ry }]
//   nuoc       : (hồ câu cấp 3) vùng mặt nước [[x0, x1, z0, z1], …] — phố coi là cản người đi, trừ các ô `loiDi`; không nằm trong `chan`
//   gom        : (công trình của lớp nhiều cấp) các mục con nằm bên trong [{ ma, x, z, ry }] — hình trong mục cấp là bản GỌN của các mục đó;
//                `choThu` của mục cấp có thêm `chuong` = mã chuồng chứa chỗ đó
// Thêm ở đợt 2 (thuỷ cung, vườn chim, khu khủng long, bảo tàng, chợ phiên, khu cắm trại, sáu mục lẻ ở cuối file):
//   choThu     : có thêm `kieu` ('bo' đứng trên đất / đá · 'nuoc' nằm trên mặt nước · 'dau' đậu trên cành, trên tổ · 'bay' lơ lửng · 'tam' trong bồn tắm · 'ban' trên bàn),
//                `vua` = bề dài lớn nhất của con thú đặt vừa chỗ đó, `cao` = chiều cao thoáng phía trên (bãi kỳ thú). Hộp cản của bể, chuồng, lồng là
//                bốn dải mỏng quanh ô nên mọi `choThu` nằm NGOÀI hộp cản.
//   choBay     : (bảo tàng) chỗ bày vật sưu tầm [{ x, y, z }] — y là mặt nệm, mỗi vật nằm gọn trong hộp 0,8; cấp 1 có 8 chỗ, cấp 2 có 20, cấp 3 có 40
//   bui        : (khu cắm trại) chỗ côn trùng đậu trên bụi hoa, trên ao [{ x, y, z }]; em đứng ở `diem` 'Bắt côn trùng' ngay trước bụi
//   choTrung   : (nhà ấp trứng) chỗ đặt trứng trong ổ rơm [{ x, y, z }]
//   choThuyen  : (bến cảng) chỗ neo còn trống trên mặt nước [{ x, z, ry }]
//   khoi       : (sáu công trình của lớp đợt 2) các khối ghép nên mục cấp [{ ten, x, z, ry }] — khối không phải mục của kho; `choThu`, `choBay`, `bui` ghi `khoi` = tên khối chứa nó
// Mọi biển, bảng để TRỐNG phần chữ (mặt kem): chữ do phố vẽ sau. Phần mang "màu của lớp" (cờ, bạt, màn) lấy `o.mau`, không truyền thì lấy ngẫu nhiên trong MAU.tuoi.
// Mã của mảng này KHÔNG có tiền tố mảng (theo hai mã mẫu `bang-su-kien`, `dai-phun-nuoc`); công trình cùng một địa điểm chung đầu mã
//   (`so-thu-…`, `ho-cau-…`, `san-bong-…`) và tránh các đầu `cay-`, `xe-`, `nha-`, `dat-`, `thu-` của mảng khác.
// CẦN THÊM Ở LÕI: các hàm dựng hình ở khối "HÀM TẠM" ngay dưới — trùng với khối cùng tên của trang-tri.js (HOPX hộp xoay tự do · THANH thanh nối
//   hai điểm · TRUN trụ nằm · NON nón · VOM vòm nửa cầu · DIA đĩa phẳng · VONG vòng xuyến · DUN hình phẳng đùn dày), thêm CUNG (nửa vòng xuyến
//   dựng đứng làm vòm cổng) · VANH (vành phẳng nằm: vạch tròn trên sân) · DAT (đặt một cụm hình do hàm vẽ tại (x, z), xoay ry — như datMon nhưng nhận hàm).
// CẦN THÊM Ở LÕI (đợt 2): lap / mucCap (ghép một công trình nhiều cấp từ các KHỐI nội bộ: vẽ bằng datMon, tự dời hộp cản, điểm đứng, chỗ thú, chỗ bày
//   theo đúng chỗ đặt khối) · vien (bốn dải cản mỏng quanh một ô, để chỗ thú bên trong nằm ngoài hộp cản) · phaMau / nhatM / toiM (màu nhạt, màu đậm
//   suy từ o.mau) · doiHop / doiDiem / _quanh (đã ghi ở vui-choi.js) · RAO_GO (rào gỗ tròn to) · DUOI_CA, DAU_CHAN, XUONG_TO (hình trang trí dùng lại được).
import * as THREE from 'three'
import { BOX, CYL, BALL, GABLE, HIP, THEM, MAU, datMon } from './loi.js'

// ── HÀM TẠM (chờ đưa vào lõi) ──
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _q = new THREE.Quaternion(), _Y = new THREE.Vector3(0, 1, 0)
// hộp xoay tự do: xoay quanh x (rx) rồi z (rz) rồi trục đứng (ry); (x, y, z) là tâm — 12 tam giác
const HOPX = (P, w, h, d, x, y, z, col, rx = 0, rz = 0, ry = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col) }
// thanh vuông nối điểm a → b, dày t — 12 tam giác
const THANH = (P, a, b, t, col) => {
  _a.set(a[0], a[1], a[2]); _b.set(b[0], b[1], b[2]); const g = new THREE.BoxGeometry(t, _a.distanceTo(_b), t)
  _q.setFromUnitVectors(_Y, _b.sub(_a).normalize()); g.applyQuaternion(_q)
  g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); THEM(P, g, col)
}
// trụ nằm ngang, trục theo 'x' hoặc 'z'; (x, y, z) là tâm (4 × seg tam giác)
const TRUN = (P, r, L, x, y, z, col, seg = 8, truc = 'x', r2 = r) => { const g = new THREE.CylinderGeometry(r2, r, L, seg); if (truc === 'x') g.rotateZ(-Math.PI / 2); else g.rotateX(Math.PI / 2); g.translate(x, y, z); THEM(P, g, col) }
// nón đứng, đáy ở y0 (3 × seg tam giác)
const NON = (P, r, h, x, y0, z, col, seg = 6) => CYL(P, 0, r, h, x, y0 + h / 2, z, col, seg)
// vòm nửa cầu không đáy, đáy vòm ở y0 (3 × seg tam giác)
const VOM = (P, r, x, y0, z, col, seg = 8, sy = 1, sx = 1, sz = 1) => { const g = new THREE.SphereGeometry(r, seg, 2, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(sx, sy, sz); g.translate(x, y0, z); THEM(P, g, col) }
// đĩa phẳng nằm ngang nhìn từ trên (seg tam giác)
const DIA = (P, r, x, y, z, col, seg = 8) => { const g = new THREE.CircleGeometry(r, seg); g.rotateX(-Math.PI / 2); g.translate(x, y, z); THEM(P, g, col) }
// vành phẳng nằm ngang (vạch tròn trên sân): bán kính trong r1, ngoài r2 (2 × seg tam giác)
const VANH = (P, r1, r2, x, y, z, col, seg = 12, goc0 = 0, goc = Math.PI * 2) => { const g = new THREE.RingGeometry(r1, r2, seg, 1, goc0, goc); g.rotateX(-Math.PI / 2); g.translate(x, y, z); THEM(P, g, col) }
// vòng xuyến nằm ngang, ống 3 cạnh (6 × seg tam giác); dung = true thì dựng đứng nhìn từ +z, ry xoay quanh trục đứng
const VONG = (P, R, t, x, y, z, col, seg = 8, dung = false, ry = 0) => { const g = new THREE.TorusGeometry(R, t, 3, seg); if (!dung) g.rotateX(Math.PI / 2); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col) }
// vòm cổng: nửa vòng xuyến dựng đứng trong mặt XY, hai chân ở cao độ y; sy ép dẹt, ry xoay quanh trục đứng (6 × seg tam giác)
const CUNG = (P, R, t, x, y, z, col, seg = 6, ry = 0, sy = 1) => { const g = new THREE.TorusGeometry(R, t, 3, seg, Math.PI); if (sy !== 1) g.scale(1, sy, 1); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col) }
// hình phẳng đùn dày: pts = [[x, y], …] trong mặt đứng XY, dày `day` theo z; nam = true thì đặt nằm (mặt hình ngửa lên trời)
const DUN = (P, pts, day, x, y, z, col, ry = 0, nam = false) => {
  const s = new THREE.Shape(); pts.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]))); s.closePath()
  const g = new THREE.ExtrudeGeometry(s, { depth: day, bevelEnabled: false }); g.translate(0, 0, -day / 2)
  if (nam) g.rotateX(-Math.PI / 2); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col)
}
// đặt một cụm hình (hàm vẽ fn nhận mảng hình) tại (x, z), xoay ry quanh trục đứng, phóng s lần
const DAT = (P, fn, x = 0, z = 0, ry = 0, s = 1) => { const Q = []; fn(Q); for (const g of Q) { if (s !== 1) g.scale(s, s, s); if (ry) g.rotateY(ry); g.translate(x, 0, z); P.push(g) } }
const SAO = (R) => Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.45 : R; return [r * Math.cos(a), r * Math.sin(a)] })

// ── màu ──
const G = MAU.go, D = MAU.da, X = MAU.xam, LA = MAU.la, CO = MAU.co, KEM = MAU.kem, DEN = MAU.den, KL = MAU.kimLoai, VANG = MAU.vang, SANG = MAU.denVang, KINH = MAU.kinh, N = MAU.nuoc, T = MAU.tuoi
// màu riêng của mảng công trình
const CT = {
  do: '#e2504a', doDam: '#b83b3b', cam: '#ff9a3c', hong: '#ff8fab', xanh: '#4f8fc0', xanhDam: '#33658a', tim: '#a48be0', timNhat: '#cdb4f6',
  rom: '#e9c46a', romDam: '#d4a94a', dat: '#c9a06c', datDam: '#9a7146', soi: '#ddd5c2', gauVang: '#f0b860', gauNau: '#b9783e',
  san: '#74c476', sanNhat: '#86d088', canhBao: '#ffc93c', beTong: '#cfcad8', toi: '#2a2438', longVang: '#e9d18b', ngoi: '#d96b4a',
}
const mauLop = (o) => (o && o.mau) || (o && o.pick ? o.pick(T) : T[2])

export const NGAN_SACH = 2500 // tam giác tối đa một công trình

// ── MẢNH DÙNG CHUNG CỦA MẢNG ──
// hàng rào thấp quanh ô chữ nhật: cọc cách nhau ~buoc, `thanh` thanh ngang; cua = [xa, xb] là khoảng hở ở mặt trước (+z)
function RAO(P, x0, x1, z0, z1, k = {}) {
  const { cao = 0.8, buoc = 1.8, thanh = 2, coc = G[1], ngang = G[3], day = 0.18, cua = null } = k
  const nx = Math.max(1, Math.round((x1 - x0) / buoc)), nz = Math.max(1, Math.round((z1 - z0) / buoc))
  const trongCua = (x) => cua && x > cua[0] - 0.01 && x < cua[1] + 0.01
  for (let i = 0; i <= nx; i++) { const x = x0 + (x1 - x0) * i / nx; BOX(P, day, cao, day, x, cao / 2, z0, coc); if (!trongCua(x)) BOX(P, day, cao, day, x, cao / 2, z1, coc) }
  for (let i = 1; i < nz; i++) { const z = z0 + (z1 - z0) * i / nz; for (const x of [x0, x1]) BOX(P, day, cao, day, x, cao / 2, z, coc) }
  if (cua) for (const x of cua) BOX(P, day * 1.3, cao + 0.15, day * 1.3, x, (cao + 0.15) / 2, z1, coc)
  for (let j = 0; j < thanh; j++) {
    const y = cao * (thanh === 1 ? 0.72 : 0.38 + 0.47 * j / (thanh - 1))
    BOX(P, x1 - x0, 0.1, 0.07, (x0 + x1) / 2, y, z0, ngang)
    if (cua) { BOX(P, cua[0] - x0, 0.1, 0.07, (x0 + cua[0]) / 2, y, z1, ngang); BOX(P, x1 - cua[1], 0.1, 0.07, (x1 + cua[1]) / 2, y, z1, ngang) }
    else BOX(P, x1 - x0, 0.1, 0.07, (x0 + x1) / 2, y, z1, ngang)
    for (const x of [x0, x1]) BOX(P, 0.07, 0.1, z1 - z0, x, y, (z0 + z1) / 2, ngang)
  }
}
// biển đứng TRỐNG chữ: khung + mặt kem ở mặt trước (+z); (x, y, z) là tâm biển
function BIEN(P, w, h, x, y, z, khung = G[1], mat = KEM, day = 0.16) { BOX(P, w, h, day, x, y, z, khung); BOX(P, w - 0.28, h - 0.28, 0.05, x, y, z + day / 2 + 0.01, mat) }
// biển tên đặt nghiêng trên một cọc (kiểu bảng giới thiệu loài ở sở thú), mặt biển để TRỐNG chữ
function BIEN_NGHIENG(P, x, z, w = 1.5, khung = G[1], gon = false) {
  const a = 0.75
  BOX(P, 0.16, 0.95, 0.16, x, 0.47, z, G[0])
  if (gon) { HOPX(P, w, 0.1, 0.9, x, 1.05, z + 0.08, KEM, a); return }
  HOPX(P, w, 0.1, 0.9, x, 1.05, z + 0.08, khung, a)
  HOPX(P, w - 0.22, 0.05, 0.68, x, 1.05 + Math.cos(a) * 0.06, z + 0.08 + Math.sin(a) * 0.06, KEM, a)
}
// cây nhỏ: thân + tán cầu (40–60 tam giác)
function CAY(P, x, z, s = 1, la = LA[1], hai = false) {
  CYL(P, 0.15 * s, 0.22 * s, 1.3 * s, x, 0.65 * s, z, G[0], 5); BALL(P, 0.95 * s, x, 1.85 * s, z, la)
  if (hai) BALL(P, 0.62 * s, x + 0.25 * s, 2.6 * s, z - 0.1 * s, LA[2])
}
// cờ đuôi nheo trên cột: (x, z) chân cột, y0 đáy cột, h chiều cao cột
function CO_NHEO(P, x, y0, z, h, col, huong = 1) {
  CYL(P, 0.05, 0.06, h, x, y0 + h / 2, z, KL, 4); BALL(P, 0.1, x, y0 + h + 0.05, z, VANG)
  DUN(P, [[0, 0], [0.85 * huong, -0.22], [0, -0.48]], 0.05, x + 0.05 * huong, y0 + h - 0.04, z, col)
}
// đèn cột
function DEN_COT(P, x, z, h = 3) { CYL(P, 0.09, 0.12, h, x, h / 2, z, X[1], 5); BALL(P, 0.36, x, h + 0.2, z, SANG) }

// ════════ SỞ THÚ ════════
// cổng sở thú: hai trụ gỗ, xà ngang có biển trống, đầu gấu khối hộp ngồi trên xà, quầy vé bên trái, bờ giậu + cờ bên phải
function congSoThu(P, o, lon = false, gon = false) {
  const mau = mauLop(o)
  BOX(P, 5.4, 0.06, 3.8, 0, 0.03, 0, MAU.duong)
  if (!gon) for (const [x, z] of [[-0.9, 1.1], [0.7, 0.2], [-0.6, -0.8]]) { DIA(P, 0.26, x, 0.07, z, CT.dat, 6); for (const d of [-0.26, 0, 0.26]) DIA(P, 0.1, x + d, 0.07, z - 0.36 + Math.abs(d) * 0.3, CT.dat, 5) } // dấu chân thú
  for (const s of [-1, 1]) {
    BOX(P, 1.6, 0.5, 1.6, s * 3.3, 0.25, 0, D[2])
    BOX(P, 1.2, 3.4, 1.2, s * 3.3, 2.2, 0, G[3])
    for (const y of [1.2, 3.0]) BOX(P, 1.28, 0.3, 1.28, s * 3.3, y, 0, LA[1])
    HIP(P, 1.9, 0.9, 1.9, s * 3.3, 4.8, 0, LA[0])
    CO_NHEO(P, s * 3.3, 5.5, 0, 1.1, mau, s)
  }
  BOX(P, 8.6, 0.9, 1.0, 0, 4.35, 0, G[1])
  BIEN(P, 4.6, 0.72, 0, 4.35, 0.5, G[0], KEM, 0.1)
  if (!gon) for (let i = 0; i < 5; i++) BOX(P, 0.5, 0.34, 0.12, -2.0 + i * 1.0, 3.72, 0.3, i % 2 ? LA[2] : LA[0]) // rèm lá dưới xà
  // đầu gấu khối hộp
  BOX(P, 1.8, 1.45, 1.1, 0, 5.52, 0, CT.gauVang)
  for (const s of [-1, 1]) { BOX(P, 0.55, 0.5, 0.35, s * 0.72, 6.4, 0, CT.gauNau); BOX(P, 0.2, 0.26, 0.06, s * 0.45, 5.78, 0.57, DEN) }
  BOX(P, 0.85, 0.6, 0.22, 0, 5.2, 0.6, KEM); BOX(P, 0.32, 0.2, 0.1, 0, 5.4, 0.74, DEN)
  // quầy vé
  BOX(P, 2.0, 2.0, 1.7, -5.7, 1.0, 0, MAU.tuong[4]); HIP(P, 2.6, 1.0, 2.3, -5.7, 2.0, 0, LA[0])
  BOX(P, 1.2, 0.75, 0.08, -5.7, 1.35, 0.86, KINH); BOX(P, 1.5, 0.1, 0.4, -5.7, 0.9, 0.95, G[1])
  // bờ giậu
  BOX(P, 2.8, 0.95, 0.9, 5.6, 0.48, 0, LA[0]); BOX(P, 2.5, 0.25, 0.7, 5.6, 1.05, 0, LA[2])
  if (!gon) for (const [dx, c] of [[-0.9, T[0]], [0, T[7]], [0.9, T[4]]]) BALL(P, 0.17, 5.6 + dx, 1.22, 0.2, c)
  if (lon) { // bản to: thêm hai trụ đèn và dây cờ
    for (const s of [-1, 1]) { DEN_COT(P, s * 1.9, 1.7, 2.6); for (let i = 0; i < 4; i++) DUN(P, [[-0.2, 0], [0.2, 0], [0, -0.42]], 0.04, s * (0.6 + i * 0.7), 3.86, 0.56, T[(i + (s > 0 ? 3 : 0)) % T.length]) }
  }
}
// nền + rào + biển tên chung của bốn kiểu chuồng (ô 8 × 8, rào ở ±3.6)
function chuongKhung(P, nen, gon, rao = {}) {
  BOX(P, 7.5, 0.08, 7.5, 0, 0.04, 0, nen)
  RAO(P, -3.6, 3.6, -3.6, 3.6, { buoc: gon === 2 ? 7.2 : gon ? 3.6 : 1.8, thanh: gon ? 1 : 2, ...rao })
  BIEN_NGHIENG(P, 2.1, 3.98, 1.5, G[1], gon === 2)
}
function chuongDongCo(P, o, gon = false) {
  chuongKhung(P, CO[2], gon)
  DIA(P, 1.7, 0, 0.09, 0.3, '#e6d59a', 10)
  CYL(P, 0.16, 0.25, 2.0, 2.3, 1.0, -2.3, G[0], 5); BALL(P, 1.35, 2.2, 2.35, -2.3, LA[1], 1.25, 0.42, 1.25); BALL(P, 0.85, 1.6, 2.85, -2.6, LA[2], 1.2, 0.4, 1.2) // cây tán dẹt
  TRUN(P, 0.52, 0.95, -2.3, 0.52, -2.4, CT.rom, 8, 'x'); BOX(P, 1.6, 0.42, 0.62, -2.4, 0.25, 2.2, G[2]); BOX(P, 1.4, 0.06, 0.42, -2.4, 0.47, 2.2, N[0])
  if (gon) return
  TRUN(P, 0.52, 0.95, -1.0, 0.52, -2.7, CT.romDam, 8, 'z')
  for (const [x, z] of [[1.7, 2.4], [2.8, 0.5], [-0.4, -3.0], [-2.9, 0.2]]) { BOX(P, 0.13, 0.5, 0.13, x, 0.3, z, LA[1]); BOX(P, 0.13, 0.68, 0.13, x + 0.2, 0.38, z + 0.08, LA[0]); BOX(P, 0.13, 0.4, 0.13, x - 0.15, 0.25, z + 0.16, LA[2]) }
}
function chuongRungCay(P, o, gon = false) {
  chuongKhung(P, LA[3], gon, { coc: G[0], ngang: G[2] })
  DIA(P, 1.6, 0.2, 0.09, 0.5, '#b9d98f', 10)
  CAY(P, -2.3, -2.2, 1.35, LA[0], gon !== 2); CAY(P, 2.4, -2.0, 1.1, LA[1]); CAY(P, -2.6, 1.6, 0.9, LA[2])
  TRUN(P, 0.34, 2.1, 1.9, 0.34, 2.3, G[1], 6, 'x'); TRUN(P, 0.24, 0.05, 2.97, 0.34, 2.3, G[4], 6, 'x') // khúc gỗ đổ
  if (gon) return
  CAY(P, 0.4, -2.8, 1.5, LA[1], true)
  // xà leo + xích đu lốp
  for (const x of [-0.6, 2.0]) BOX(P, 0.18, 2.3, 0.18, x, 1.15, -0.9, G[0])
  BOX(P, 3.0, 0.16, 0.16, 0.7, 2.3, -0.9, G[1]); BOX(P, 0.05, 1.1, 0.05, 1.2, 1.7, -0.9, G[4]); VONG(P, 0.3, 0.1, 1.2, 1.0, -0.9, X[0], 6)
  for (const [x, z, c] of [[-1.2, 2.9, CT.do], [-0.8, 3.0, CT.cam], [3.0, 0.3, CT.do]]) { CYL(P, 0.06, 0.07, 0.22, x, 0.19, z, KEM, 5); BALL(P, 0.17, x, 0.36, z, c, 1, 0.6, 1) } // nấm
  for (const [x, z] of [[2.9, 2.9], [-3.0, -0.4]]) BALL(P, 0.45, x, 0.3, z, LA[0], 1.2, 0.8, 1)
}
function chuongHoNuoc(P, o, gon = false) {
  chuongKhung(P, MAU.cat, gon, { coc: KEM, ngang: CT.xanh })
  CYL(P, 2.9, 3.0, 0.14, 0, 0.13, 0.1, D[3], 12); DIA(P, 2.65, 0, 0.21, 0.1, N[0], 12); DIA(P, 1.85, 0, 0.22, 0.1, N[1], 10)
  CYL(P, 0.95, 1.1, 0.34, 0, 0.37, 0.1, D[2], 7); BOX(P, 0.6, 0.3, 0.5, 0.75, 0.33, -0.5, D[1], 0.5) // đảo đá giữa hồ
  BOX(P, 1.7, 1.5, 1.3, -2.6, 0.75, -2.7, D[1], 0.2); BOX(P, 1.1, 1.0, 1.0, -1.5, 0.5, -3.0, D[0], -0.3); BOX(P, 0.9, 0.5, 0.8, -2.7, 1.75, -2.8, D[2], 0.5) // núi đá có thác
  HOPX(P, 0.6, 1.5, 0.08, -2.05, 0.85, -2.05, N[2], 0, 0, 0.75)
  if (gon) return
  for (const [x, z] of [[1.5, 1.4], [-1.6, 1.1], [1.2, -1.5]]) DIA(P, 0.36, x, 0.23, z, LA[2], 7)
  BALL(P, 0.14, 1.5, 0.3, 1.4, CT.hong)
  for (let i = 0; i < 5; i++) BOX(P, 0.1, 1.0 + (i % 3) * 0.3, 0.1, 2.6 + (i % 2) * 0.35, 0.6 + (i % 3) * 0.15, -3.1 + i * 0.22, LA[0]) // lau
  BALL(P, 0.32, 2.9, 0.34, 2.9, T[5]); BOX(P, 0.34, 0.12, 0.34, 2.9, 0.34, 2.9, KEM, 0.6) // bóng đồ chơi
}
function chuongNuiDa(P, o, gon = false) {
  chuongKhung(P, CT.soi, gon, { coc: D[0], ngang: KL, day: 0.26 })
  BOX(P, 5.2, 1.5, 3.0, 0.2, 0.75, -1.9, D[1]); BOX(P, 3.4, 1.3, 2.3, -0.5, 2.15, -2.1, D[2], -0.16); BOX(P, 1.8, 1.2, 1.5, -0.3, 3.4, -2.2, D[1], 0.35)
  BOX(P, 1.3, 0.26, 1.1, -0.3, 4.1, -2.2, KEM, 0.35) // chỏm tuyết
  BOX(P, 1.5, 1.15, 0.1, 1.5, 0.58, -0.38, CT.toi); BOX(P, 1.9, 0.3, 0.3, 1.5, 1.28, -0.3, D[0]) // cửa hang
  BOX(P, 2.7, 0.45, 2.1, -0.9, 0.23, 0.6, D[2], -0.12) // mỏm đá phẳng: chỗ thú đứng
  BOX(P, 1.2, 0.9, 1.0, -2.9, 0.45, -0.4, D[0], 0.4)
  BOX(P, 1.5, 0.12, 0.9, 1.7, 1.56, -1.0, LA[2]); BOX(P, 1.0, 0.12, 0.7, -1.6, 2.86, -1.6, LA[1], -0.16) // rêu
  if (gon) return
  NON(P, 0.5, 0.7, -2.9, 0.9, -0.4, LA[0], 6); NON(P, 0.36, 0.6, -2.9, 1.35, -0.4, LA[1], 6); BALL(P, 0.35, 2.9, 0.3, -0.2, LA[1], 1.2, 0.8, 1)
  BOX(P, 0.9, 0.6, 0.8, 2.9, 0.3, 0.9, D[1], 0.7); BOX(P, 0.5, 0.35, 0.5, 2.2, 0.18, 2.6, D[0], 0.3); BOX(P, 0.6, 0.4, 0.5, -2.8, 0.2, 2.7, D[2], 1.0)
  BOX(P, 1.0, 0.22, 0.8, 2.3, 1.6, -2.3, KEM, 0.2); BOX(P, 0.9, 0.9, 0.9, 2.3, 1.95, -2.3, D[2], 0.2)
  THANH(P, [2.6, 0, 2.0], [2.9, 1.7, 1.7], 0.16, G[0]); THANH(P, [2.82, 1.0, 1.8], [2.2, 1.6, 1.9], 0.1, G[0]); THANH(P, [2.86, 1.3, 1.75], [3.3, 1.9, 1.4], 0.1, G[0]) // cây khô
  for (const [x, z] of [[0.9, 2.4], [-1.9, -3.1]]) { BOX(P, 0.12, 0.4, 0.12, x, 0.24, z, LA[1]); BOX(P, 0.12, 0.55, 0.12, x + 0.18, 0.3, z, LA[0]) }
}
// nhà chim: lồng tròn song vàng nhạt, vòm bằng sườn hở để nhìn thấy chim bên trong, chim chỉ gió trên đỉnh
function nhaChim(P, o, gon = false) {
  const R = 3.25, seg = gon === 2 ? 8 : 10, n = gon === 2 ? 8 : gon ? 10 : 20, yT = 3.5
  CYL(P, R + 0.2, R + 0.35, 0.4, 0, 0.2, 0, D[3], seg); CYL(P, R - 0.25, R - 0.25, 0.05, 0, 0.42, 0, CO[1], seg)
  for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * Math.PI * 2; if (Math.abs(Math.sin(a) * R) < 0.7 && Math.cos(a) > 0) continue
    if (gon === 2) { const g = new THREE.CylinderGeometry(0.07, 0.07, yT - 0.4, 3, 1, true); g.translate(Math.sin(a) * R, (yT + 0.4) / 2, Math.cos(a) * R); THEM(P, g, CT.longVang) }
    else BOX(P, 0.09, yT - 0.4, 0.09, Math.sin(a) * R, (yT + 0.4) / 2, Math.cos(a) * R, CT.longVang, a)
  }
  VONG(P, R, 0.1, 0, yT, 0, VANG, seg); if (!gon) VONG(P, R, 0.07, 0, 1.9, 0, CT.longVang, seg)
  for (let i = 0; i < (gon ? 2 : 3); i++) CUNG(P, R, 0.09, 0, yT, 0, CT.longVang, 8, i * Math.PI / (gon ? 2 : 3), 0.62)
  CYL(P, 0.3, 0.45, 0.3, 0, yT + R * 0.62 + 0.1, 0, VANG, 6); CYL(P, 0.04, 0.04, 0.7, 0, yT + R * 0.62 + 0.6, 0, KL, 4)
  // chim chỉ gió
  const yc = yT + R * 0.62 + 1.05
  BOX(P, 0.62, 0.36, 0.28, 0, yc, 0, CT.do); BOX(P, 0.3, 0.3, 0.26, 0.36, yc + 0.22, 0, CT.do); NON(P, 0.09, 0.26, 0.6, yc + 0.18, 0, VANG, 4); HOPX(P, 0.42, 0.1, 0.22, -0.44, yc + 0.16, 0, CT.doDam, 0, -0.6)
  // cửa lồng
  for (const s of [-1, 1]) BOX(P, 0.18, 2.4, 0.18, s * 0.7, 1.6, R, G[1]); BOX(P, 1.9, 0.22, 0.3, 0, 2.9, R, G[1]); GABLE(P, 2.2, 0.5, 0.5, 0, 3.0, R, CT.ngoi)
  // cây đậu ở giữa + tổ chim
  CYL(P, 0.13, 0.2, 2.5, 0, 1.65, 0, G[0], 5)
  THANH(P, [0, 2.3, 0], [1.5, 2.9, 0.4], 0.12, G[0]); THANH(P, [0, 1.8, 0], [-1.4, 2.3, -0.6], 0.12, G[0]); THANH(P, [0, 2.6, 0], [-0.5, 3.3, 1.1], 0.1, G[0])
  if (gon) return
  for (const [x, y, z, c] of [[1.5, 2.3, 0.4, T[2]], [-1.4, 1.7, -0.6, T[7]]]) { BOX(P, 0.05, 0.4, 0.05, x, y + 0.45, z, G[4]); BOX(P, 0.5, 0.5, 0.45, x, y, z, c); HIP(P, 0.72, 0.3, 0.66, x, y + 0.25, z, G[1]); BOX(P, 0.16, 0.16, 0.04, x, y + 0.04, z + 0.23, CT.toi) }
  CYL(P, 0.5, 0.3, 0.2, 1.7, 0.95, -1.3, D[3], 7); CYL(P, 0.14, 0.2, 0.5, 1.7, 0.67, -1.3, D[2], 5); DIA(P, 0.4, 1.7, 1.06, -1.3, N[0], 7) // chậu nước
  BALL(P, 0.5, -1.8, 0.75, 1.2, LA[1], 1.2, 0.8, 1); BALL(P, 0.4, -1.3, 0.7, 1.9, LA[2])
  BIEN_NGHIENG(P, 2.3, 3.75)
}
// quầy thức ăn cho thú: quầy gỗ mái bạt sọc, củ cà rốt to trên nóc, xô và sọt thức ăn trên mặt quầy
function quayThucAn(P, o) {
  const mau = mauLop(o)
  BOX(P, 3.4, 1.0, 1.1, 0, 0.5, 0.45, G[3]); BOX(P, 3.7, 0.12, 1.35, 0, 1.06, 0.45, G[1]); BOX(P, 3.4, 2.5, 0.2, 0, 1.25, -1.1, G[2])
  for (const s of [-1, 1]) for (const z of [-1.1, 1.0]) BOX(P, 0.16, z < 0 ? 3.1 : 2.55, 0.16, s * 1.8, z < 0 ? 1.55 : 1.27, z, G[0])
  for (let i = 0; i < 6; i++) HOPX(P, 0.66, 0.1, 2.75, -1.65 + i * 0.66, 2.86, 0, i % 2 ? KEM : mau, 0.26)
  for (let i = 0; i < 6; i++) BOX(P, 0.66, 0.28, 0.06, -1.65 + i * 0.66, 2.4, 1.33, i % 2 ? mau : KEM)
  BIEN(P, 1.5, 0.62, 0, 0.55, 1.02, G[0], KEM, 0.06)
  // củ cà rốt to trên nóc
  BOX(P, 0.14, 0.8, 0.14, 0, 3.5, -1.1, G[0])
  { const g = new THREE.CylinderGeometry(0.05, 0.5, 1.9, 6); g.rotateZ(Math.PI / 2); g.translate(-0.15, 4.2, -1.1); THEM(P, g, CT.cam) }
  for (const [dy, dz] of [[0.25, 0], [-0.05, 0.2], [-0.05, -0.2]]) HOPX(P, 0.7, 0.16, 0.16, 1.05, 4.2 + dy, -1.1 + dz, LA[1], 0, dy * 1.6)
  // trên mặt quầy: xô hạt, sọt táo, bó cỏ
  CYL(P, 0.3, 0.24, 0.42, -1.2, 1.33, 0.45, KL, 7); DIA(P, 0.27, -1.2, 1.55, 0.45, CT.rom, 7)
  BOX(P, 0.8, 0.3, 0.55, 0, 1.27, 0.45, G[4]); for (const [dx, dz] of [[-0.2, -0.08], [0.18, 0.1], [0, 0.14]]) BALL(P, 0.16, dx, 1.48, 0.45 + dz, CT.do)
  TRUN(P, 0.24, 0.6, 1.2, 1.36, 0.45, LA[2], 6, 'x'); BOX(P, 0.1, 0.5, 0.52, 1.2, 1.36, 0.45, G[1])
  // bao tải và thùng cạnh quầy
  BALL(P, 0.5, -2.4, 0.5, 0.6, '#d9c39a', 0.9, 1.1, 0.8); BOX(P, 0.7, 0.6, 0.7, 2.4, 0.3, 0.5, G[2], 0.3); NON(P, 0.2, 0.5, 2.4, 0.6, 0.5, CT.cam, 5)
}

// ════════ HỒ CÂU ════════
const CA = (s) => [[-1, 0], [-0.6, 0.38], [0, 0.5], [0.55, 0.3], [0.8, 0.06], [1.25, 0.45], [1.25, -0.45], [0.8, -0.06], [0.55, -0.3], [0, -0.5], [-0.6, -0.38]].map((p) => [p[0] * s, p[1] * s])
// sàn ván gỗ nằm trên cọc: ô chữ nhật x0..x1 × z0..z1, ván chạy ngang (dọc trục x), mặt ván ở y ≈ 0.42
function SAN_VAN(P, x0, x1, z0, z1, k = {}) {
  const { van = 0.5, y = 0.36, coc = 2.2, cocCao = 0.5, vuong = false } = k
  const n = Math.max(1, Math.round((z1 - z0) / van)), d = (z1 - z0) / n
  for (let i = 0; i < n; i++) BOX(P, x1 - x0, 0.12, d - 0.04, (x0 + x1) / 2, y, z0 + d * (i + 0.5), i % 2 ? G[4] : G[3])
  for (const x of [x0 + 0.12, x1 - 0.12]) BOX(P, 0.16, 0.16, z1 - z0, x, y - 0.14, (z0 + z1) / 2, G[1])
  const m = Math.max(1, Math.round((z1 - z0) / coc))
  for (let i = 0; i <= m; i++) for (const x of [x0 + 0.02, x1 - 0.02]) {
    if (vuong) BOX(P, 0.26, y + cocCao, 0.26, x, (y + cocCao) / 2 - 0.05, z0 + (z1 - z0) * i / m, G[0])
    else CYL(P, 0.14, 0.16, y + cocCao, x, (y + cocCao) / 2 - 0.05, z0 + (z1 - z0) * i / m, G[0], 5)
  }
}
// thuyền chèo nhỏ: mũi nhọn hướng −z, thân màu `col`, lòng gỗ, hai ghế, hai mái chèo (~80 tam giác)
function THUYEN(P, x, z, ry, col, cheo = true) {
  DAT(P, (Q) => {
    const pts = [[-0.62, -1.3], [0.62, -1.3], [0.74, 0.5], [0, 1.75], [-0.74, 0.5]]
    DUN(Q, pts, 0.5, 0, 0.32, 0, col, 0, true); DUN(Q, pts.map((p) => [p[0] * 0.76, p[1] * 0.82 + 0.02]), 0.06, 0, 0.56, 0, G[3], 0, true)
    for (const dz of [0.75, -0.25]) BOX(Q, 1.02, 0.08, 0.3, 0, 0.62, dz, G[1])
    if (cheo) for (const s of [-1, 1]) { THANH(Q, [s * 0.5, 0.72, 0.3], [s * 1.55, 0.38, -0.5], 0.07, G[4]); HOPX(Q, 0.26, 0.05, 0.5, s * 1.62, 0.36, -0.56, G[4], 0, 0, s * 0.9) }
  }, x, z, ry)
}
// cầu gỗ ra hồ: lối vào ở +z (bờ), chạy ra −z, đầu cầu rộng hình chữ T có đèn, cọc buộc, xô và cần câu gác sẵn
function cauGo(P, o, gon = false) {
  SAN_VAN(P, -1.3, 1.3, -2.6, 5.0, { van: gon ? 0.95 : 0.5, coc: gon ? 3.8 : 2.2, vuong: gon }); SAN_VAN(P, -2.4, 2.4, -5.0, -2.6, { van: gon ? 1.2 : 0.6, coc: 2.4, vuong: gon })
  HOPX(P, 2.6, 0.1, 0.9, 0, 0.24, 5.38, G[2], 0.3) // dốc lên cầu
  for (const z of [4.9, 2.4, -0.2, -2.5]) BOX(P, 0.16, 1.0, 0.16, -1.28, 0.9, z, G[0]) // lan can dây một bên
  for (const [za, zb] of [[4.9, 2.4], [2.4, -0.2], [-0.2, -2.5]]) THANH(P, [-1.28, 1.3, za], [-1.28, 1.3, zb], 0.07, G[4])
  BOX(P, 0.16, 2.3, 0.16, -2.2, 1.5, -4.8, G[0]); BOX(P, 0.6, 0.1, 0.1, -1.95, 2.6, -4.8, G[0]); BOX(P, 0.34, 0.42, 0.34, -1.75, 2.3, -4.8, SANG); BOX(P, 0.42, 0.08, 0.42, -1.75, 2.53, -4.8, CT.doDam) // đèn lồng
  BOX(P, 1.5, 0.1, 0.5, -0.9, 0.82, -4.5, G[1]); for (const dx of [-0.6, 0.6]) BOX(P, 0.12, 0.4, 0.4, -0.9 + dx, 0.6, -4.5, G[0]) // ghế băng
  if (gon) { BOX(P, 0.4, 0.7, 0.4, 2.15, 0.77, -4.75, G[1]); BOX(P, 0.42, 0.42, 0.42, 1.7, 0.63, -3.1, CT.xanh); return }
  CYL(P, 0.2, 0.24, 0.6, 2.15, 0.72, -4.75, G[1], 6); CYL(P, 0.27, 0.27, 0.1, 2.15, 1.05, -4.75, G[0], 6) // cọc buộc thuyền
  CYL(P, 0.27, 0.21, 0.42, 1.7, 0.63, -3.1, CT.xanh, 7); DIA(P, 0.24, 1.7, 0.85, -3.1, N[1], 7) // xô nước
  THANH(P, [0.9, 0.45, -4.5], [1.5, 2.3, -6.6], 0.06, G[0]); THANH(P, [1.5, 2.3, -6.6], [1.5, 0.2, -6.7], 0.03, KEM); BALL(P, 0.13, 1.5, 0.2, -6.7, CT.do) // cần câu gác sẵn + phao
}
// chòi câu có mái: sàn trên cọc, mái tranh hai tầng, lan can ba mặt, ghế, cần câu chĩa ra hồ
function choiCau(P, o, gon = false) {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) CYL(P, 0.15, 0.18, 3.4, sx * 2.0, 1.6, sz * 2.0, G[0], 6)
  BOX(P, 4.5, 0.16, 4.5, 0, 0.5, 0, G[3]); if (!gon) for (let i = 0; i < 4; i++) BOX(P, 4.5, 0.02, 0.07, 0, 0.59, -1.35 + i * 0.9, G[1])
  for (const y of gon ? [1.45] : [1.0, 1.45]) { BOX(P, 4.0, 0.1, 0.1, 0, y, -2.0, G[1]); for (const s of [-1, 1]) BOX(P, 0.1, 0.1, 4.0, s * 2.0, y, 0, G[1]) }
  HIP(P, 5.4, 1.3, 5.4, 0, 3.2, 0, CT.rom); HIP(P, 3.2, 1.2, 3.2, 0, 3.95, 0, CT.romDam); BALL(P, 0.22, 0, 5.15, 0, G[1])
  BOX(P, 2.4, 0.12, 0.6, 0, 1.0, -1.5, G[1]); for (const dx of [-1, 1]) BOX(P, 0.14, 0.42, 0.5, dx, 0.78, -1.5, G[0]) // ghế băng
  THANH(P, [-1.5, 1.5, 0.3], [-3.9, 2.7, 0.9], 0.07, G[0]); THANH(P, [-3.9, 2.7, 0.9], [-3.9, 0.22, 0.9], 0.03, KEM); BALL(P, 0.14, -3.9, 0.22, 0.9, CT.do) // cần câu + phao
  HOPX(P, 1.5, 0.1, 1.9, 0, 0.36, 3.1, G[4], 0.17) // ván lên chòi
  if (gon) return
  BOX(P, 0.05, 0.36, 0.05, 1.5, 3.0, 2.2, G[0]); BOX(P, 0.34, 0.42, 0.34, 1.5, 2.62, 2.2, CT.do); BOX(P, 0.38, 0.06, 0.38, 1.5, 2.42, 2.2, VANG) // đèn lồng
  CYL(P, 0.27, 0.21, 0.42, 1.4, 0.8, 1.2, CT.xanh, 7); DIA(P, 0.24, 1.4, 1.02, 1.2, N[1], 7)
}
// bảng "cá to nhất tuần": bảng trống có thước đo dưới đáy, mái nhỏ, con cá vàng to trên nóc, huy hiệu số một ở góc
function bangCaTo(P) {
  for (const s of [-1, 1]) BOX(P, 0.22, 3.0, 0.22, s * 1.55, 1.5, 0, G[0])
  BIEN(P, 3.0, 1.55, 0, 1.85, 0, G[1], KEM, 0.18)
  BOX(P, 3.0, 0.24, 0.14, 0, 0.9, 0.04, CT.canhBao); for (let i = 0; i < 7; i++) BOX(P, 0.05, i % 2 ? 0.12 : 0.24, 0.03, -1.26 + i * 0.42, i % 2 ? 0.96 : 0.9, 0.12, DEN)
  HOPX(P, 3.7, 0.1, 0.62, 0, 3.02, 0.24, CT.xanhDam, 0.55); HOPX(P, 3.7, 0.1, 0.62, 0, 3.02, -0.24, CT.xanhDam, -0.55)
  DUN(P, CA(0.95), 0.2, 0, 3.85, 0, VANG); BOX(P, 0.12, 0.14, 0.26, -0.55, 3.95, 0, DEN); BOX(P, 0.1, 0.5, 0.1, 0, 3.3, 0, G[0])
  TRUN(P, 0.3, 0.1, -1.5, 2.65, 0.16, CT.do, 8, 'z'); DUN(P, SAO(0.19), 0.04, -1.5, 2.65, 0.23, VANG)
  for (const dx of [-0.12, 0.12]) BOX(P, 0.14, 0.4, 0.04, -1.5 + dx, 2.22, 0.14, CT.xanh)
}
// quầy cho mượn cần câu: chòi nhỏ có quầy, mái nghiêng + bạt sọc, biển trống trên nóc, giá cần câu dựng bên cạnh, phao cứu sinh
function quayCanCau(P, o, gon = false) {
  const mau = mauLop(o)
  BOX(P, 4.0, 0.14, 3.0, 0, 0.07, 0, G[4]); BOX(P, 3.8, 2.5, 0.2, 0, 1.39, -1.3, MAU.tuong[2]); for (const s of [-1, 1]) BOX(P, 0.2, 2.5, 2.4, s * 1.8, 1.39, -0.1, MAU.tuong[2])
  BOX(P, 3.8, 1.0, 0.25, 0, 0.64, 1.2, G[3]); BOX(P, 4.1, 0.12, 0.6, 0, 1.2, 1.3, G[1])
  HOPX(P, 4.7, 0.16, 3.6, 0, 2.85, -0.1, CT.xanhDam, 0.18)
  for (let i = 0; i < 6; i++) HOPX(P, 0.72, 0.08, 1.1, -1.8 + i * 0.72, 2.3, 2.05, i % 2 ? KEM : mau, 0.5)
  for (const s of [-1, 1]) BOX(P, 0.1, 0.7, 0.1, s * 1.0, 3.45, -1.0, G[0]); BIEN(P, 2.8, 0.8, 0, 3.9, -1.0, G[1], KEM, 0.14)
  if (!gon) DUN(P, CA(0.42), 0.1, -1.75, 3.9, -0.9, CT.cam)
  VONG(P, 0.38, 0.13, -1.1, 0.66, 1.4, CT.do, gon ? 6 : 8, true); if (!gon) for (const a of [0, 1, 2, 3]) BOX(P, 0.2, 0.2, 0.3, -1.1 + Math.cos(a * Math.PI / 2 + 0.78) * 0.38, 0.66 + Math.sin(a * Math.PI / 2 + 0.78) * 0.38, 1.4, KEM)
  if (!gon) { BOX(P, 0.6, 0.3, 0.36, 0.9, 1.41, 1.3, CT.do); BOX(P, 0.3, 0.06, 0.08, 0.9, 1.6, 1.3, KL) } // hộp đồ câu trên quầy
  // giá cần câu
  BOX(P, 1.4, 0.3, 0.6, 3.0, 0.15, 0.7, G[1]); for (const s of [-1, 1]) BOX(P, 0.12, 1.7, 0.12, 3.0 + s * 0.64, 0.85, 0.5, G[0]); BOX(P, 1.4, 0.1, 0.1, 3.0, 1.65, 0.5, G[0])
  for (let i = 0; i < 4; i++) { const x = 2.55 + i * 0.3; THANH(P, [x, 0.3, 0.85], [x + 0.04, 3.3, 0.42], 0.06, i % 2 ? G[0] : X[0]); BOX(P, 0.11, 0.5, 0.11, x + 0.005, 0.62, 0.8, T[(i * 3 + 1) % T.length]) }
  if (gon) return
  // vợt và xô
  THANH(P, [-2.5, 0, 1.0], [-2.25, 1.9, 0.5], 0.07, G[4]); VONG(P, 0.3, 0.05, -2.2, 2.15, 0.45, KL, 7, true, 0.3)
  CYL(P, 0.28, 0.22, 0.44, -2.7, 0.22, 1.6, KL, 7); DIA(P, 0.25, -2.7, 0.45, 1.6, N[0], 7)
}
// bến thuyền nhỏ: sàn chữ L, hai thuyền chèo buộc sẵn, cột cờ hiệu, thùng và phao
function benThuyen(P, o, gon = false) {
  const mau = mauLop(o)
  SAN_VAN(P, -1.2, 1.2, -1.0, 4.0, { van: gon ? 1.0 : 0.5, coc: 2.5, vuong: gon }); SAN_VAN(P, -3.8, 1.2, -3.4, -1.0, { van: gon ? 1.2 : 0.6, coc: 2.4, vuong: gon })
  HOPX(P, 2.4, 0.1, 0.8, 0, 0.25, 4.32, G[2], 0.3)
  THUYEN(P, 2.5, 1.4, 0, mau, !gon); THUYEN(P, -2.7, 0.9, 0.12, T[7], !gon)
  for (const [x, z] of [[1.1, 2.6], [-1.1, 0.2]]) { if (gon) { BOX(P, 0.36, 0.7, 0.36, x, 0.77, z, G[1]); continue } CYL(P, 0.18, 0.22, 0.6, x, 0.72, z, G[1], 6); CYL(P, 0.25, 0.25, 0.1, x, 1.04, z, G[0], 6) }
  THANH(P, [1.1, 0.85, 2.6], [2.0, 0.6, 2.3], 0.05, KEM); THANH(P, [-1.1, 0.85, 0.2], [-2.0, 0.6, 0.4], 0.05, KEM)
  // cột cờ hiệu ở đầu bến
  BOX(P, 0.16, 3.4, 0.16, -3.6, 2.1, -3.2, G[0]); BOX(P, 1.5, 0.1, 0.1, -3.6, 3.2, -3.2, G[0])
  for (const [dx, c] of [[-0.55, mau], [0.55, T[1]]]) DUN(P, [[-0.2, 0], [0.2, 0], [0, -0.5]], 0.04, -3.6 + dx, 3.15, -3.2, c)
  BOX(P, 0.3, 0.36, 0.3, -3.6, 3.9, -3.2, SANG); BOX(P, 0.36, 0.06, 0.36, -3.6, 4.1, -3.2, CT.doDam)
  if (gon) { BOX(P, 0.8, 0.7, 0.8, 0.6, 0.77, -2.9, G[2], 0.2); BOX(P, 0.62, 0.8, 0.62, -0.5, 0.82, -3.0, G[1]); BOX(P, 0.14, 1.5, 0.14, 1.1, 1.17, 3.9, G[0]); return }
  BOX(P, 0.8, 0.7, 0.8, 0.6, 0.77, -2.9, G[2], 0.2); BOX(P, 0.6, 0.5, 0.6, 0.5, 1.37, -2.9, G[4], 0.5) // thùng gỗ
  CYL(P, 0.36, 0.32, 0.8, -0.5, 0.82, -3.0, G[1], 8); for (const y of [0.6, 1.05]) CYL(P, 0.38, 0.38, 0.07, -0.5, y, -3.0, KL, 8) // thùng tròn
  BOX(P, 0.14, 1.5, 0.14, 1.1, 1.17, 3.9, G[0]); VONG(P, 0.34, 0.12, 1.1, 1.5, 4.03, CT.do, 8, true) // phao cứu sinh treo cột
}

// ════════ SÂN BÓNG ════════
const LUOI = '#eef3f6'
// khung thành: miệng hướng +z, rộng w, cao h, sâu d; cột kem, lưới là các thanh mảnh (day = số thanh dọc)
function KHUNG_THANH(P, w = 3.2, h = 2.0, d = 1.2, day = 4) {
  const t = 0.15
  for (const s of [-1, 1]) { BOX(P, t, h, t, s * w / 2, h / 2, 0, KEM); THANH(P, [s * w / 2, h, 0], [s * w / 2, 0.05, -d], 0.08, KL); BOX(P, 0.08, 0.08, d, s * w / 2, 0.04, -d / 2, KL) }
  BOX(P, w + t, t, t, 0, h, 0, KEM); BOX(P, w, 0.08, 0.08, 0, 0.04, -d, KL)
  for (let i = 1; i < day; i++) { const x = -w / 2 + w * i / day; THANH(P, [x, h, 0], [x, 0.05, -d], 0.06, LUOI) }
  for (const k of day > 5 ? [0.25, 0.5, 0.75] : [0.33, 0.66]) BOX(P, w, 0.06, 0.06, 0, h * (1 - k), -d * k, LUOI)
  for (const s of [-1, 1]) for (const k of day > 5 ? [0.33, 0.66] : [0.5]) THANH(P, [s * w / 2, h * (1 - k), 0], [s * w / 2, 0.05, -d * (1 - k) * 0.98], 0.06, LUOI)
}
// cờ góc sân
function CO_GOC(P, x, z, col, huong = 1) { CYL(P, 0.04, 0.04, 1.3, x, 0.65, z, KEM, 4); DUN(P, [[0, 0], [0.45 * huong, -0.16], [0, -0.34]], 0.04, x, 1.3, z, col) }
// sân bóng có vạch: chiều dài L theo x, rộng W theo z, hai khung thành ở hai đầu, cờ góc, bóng ở chấm giữa
function sanBong(P, o, L = 20, W = 12, gon = false) {
  const mau = mauLop(o), x1 = L / 2 - 0.8, z1 = W / 2 - 0.7, v = 0.13, y = 0.1
  BOX(P, L, 0.08, W, 0, 0.04, 0, CT.san)
  for (let i = 1; i < 10; i += 2) BOX(P, L / 10, 0.09, W, -L / 2 + L / 10 * (i + 0.5), 0.045, 0, CT.sanNhat) // sọc cắt cỏ
  for (const s of [-1, 1]) { BOX(P, 2 * x1 + v, 0.03, v, 0, y, s * z1, KEM); BOX(P, v, 0.03, 2 * z1, s * x1, y, 0, KEM) }
  BOX(P, v, 0.03, 2 * z1, 0, y, 0, KEM); VANH(P, 1.55, 1.7, 0, y + 0.02, 0, KEM, 16); DIA(P, 0.22, 0, y + 0.02, 0, KEM, 6)
  for (const s of [-1, 1]) { // vòng cấm + chấm phạt đền + khung thành
    BOX(P, v, 0.03, 5.6, s * (x1 - 2.8), y, 0, KEM); for (const t of [-1, 1]) BOX(P, 2.8, 0.03, v, s * (x1 - 1.4), y, t * 2.8, KEM)
    DIA(P, 0.16, s * (x1 - 2.0), y + 0.02, 0, KEM, 6)
    DAT(P, (Q) => KHUNG_THANH(Q, 3.0, 1.9, 0.8, gon ? 3 : 4), s * x1, 0, -s * Math.PI / 2)
    for (const t of [-1, 1]) CO_GOC(P, s * x1, t * z1, t * s > 0 ? mau : CT.canhBao, -s)
  }
  BALL(P, 0.24, 0, 0.34, 0, KEM); BOX(P, 0.2, 0.2, 0.2, 0, 0.36, 0.14, DEN, 0.5)
}
// khán đài: bậc bê tông, dải ghế màu lớp xen kem, lưng cao, mái che nửa sau, cờ hai đầu
function khanDai(P, o, W = 9, bac = 3, mai = true) {
  const mau = mauLop(o), zs = -0.9 * bac / 2 - 0.1
  for (let i = 0; i < bac; i++) {
    const h = 0.5 * (i + 1), z = 0.9 * bac / 2 - 0.45 - i * 0.9
    BOX(P, W, h, 0.9, 0, h / 2, z, CT.beTong); BOX(P, W - 0.5, 0.14, 0.5, 0, h + 0.07, z - 0.08, i % 2 ? KEM : mau)
  }
  const H = 0.5 * bac
  BOX(P, W, H + 1.1, 0.22, 0, (H + 1.1) / 2, zs, X[2]); BOX(P, W + 0.1, 0.14, 0.3, 0, H + 1.15, zs, mau)
  for (const s of [-1, 1]) { BOX(P, 0.2, H + 0.5, 0.9 * bac, s * (W / 2 + 0.1), (H + 0.5) / 2, 0, X[2]); BOX(P, 0.1, 0.1, 0.9 * bac, s * (W / 2 + 0.1), H + 0.9, 0, KL) }
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) BOX(P, 1.0, 0.25 * (2 - i), 0.5, s * (W / 2 - 0.8), 0.125 * (2 - i), 0.9 * bac / 2 + 0.25 + i * 0.5 - 0.5, CT.beTong) // bậc lên hai đầu (nằm trong bậc dưới)
  if (mai) {
    const ym = H + 2.7
    for (const s of [-1, 1]) { BOX(P, 0.2, ym - 0.2, 0.2, s * (W / 2 - 0.3), (ym - 0.2) / 2, zs + 0.05, X[1]); THANH(P, [s * (W / 2 - 0.3), ym - 1.3, zs + 0.1], [s * (W / 2 - 0.3), ym + 0.15, zs + 1.9], 0.12, X[1]) }
    HOPX(P, W + 0.8, 0.14, 2.9, 0, ym + 0.12, zs + 1.2, mau, -0.16); HOPX(P, W + 0.8, 0.16, 0.3, 0, ym + 0.32, zs + 2.6, KEM, -0.16)
  }
  for (const s of [-1, 1]) CO_NHEO(P, s * (W / 2 + 0.1), H + 0.5, zs + 0.3, mai ? 3.6 : 1.6, s > 0 ? mau : CT.canhBao, s)
}
const GHE_KHAN_DAI = (W = 9, bac = 3) => { const n = Math.floor((W - 1) / 1.6) + 1; return Array.from({ length: bac }, (_, i) => Array.from({ length: n }, (_, j) => [(j - (n - 1) / 2) * 1.6, 0.5 * (i + 1) + 0.14, 0.9 * bac / 2 - 0.53 - i * 0.9])).flat() }
// bảng tỉ số: thân tối trên hai chân, hai ô điểm trống có dải màu hai đội, dấu hai chấm, ô đồng hồ trên nóc
function bangTiSo(P, o) {
  for (const s of [-1, 1]) BOX(P, 0.28, 2.3, 0.28, s * 1.5, 1.15, 0, X[1])
  THANH(P, [-1.5, 0.3, 0], [1.5, 2.0, 0], 0.1, X[1]); THANH(P, [1.5, 0.3, 0], [-1.5, 2.0, 0], 0.1, X[1])
  BOX(P, 4.5, 2.3, 0.4, 0, 3.4, 0, X[0]); BOX(P, 4.8, 0.2, 0.55, 0, 4.62, 0, X[1])
  for (const s of [-1, 1]) { BOX(P, 1.4, 1.25, 0.06, s * 1.25, 3.2, 0.22, KEM); BOX(P, 1.4, 0.28, 0.06, s * 1.25, 4.15, 0.22, s < 0 ? CT.do : CT.xanh); BALL(P, 0.22, s * 2.0, 4.9, 0, SANG) }
  for (const y of [2.95, 3.45]) BOX(P, 0.18, 0.18, 0.06, 0, y, 0.22, KEM)
  BOX(P, 1.4, 0.7, 0.34, 0, 5.05, 0, X[0]); BOX(P, 1.1, 0.42, 0.05, 0, 5.05, 0.19, SANG)
}
// cúp vàng (~170 tam giác): đế, thân, bầu, hai quai
function CUP(P, x, y0, z, s = 1, col = VANG) {
  CYL(P, 0.32 * s, 0.4 * s, 0.16 * s, x, y0 + 0.08 * s, z, col, 8); CYL(P, 0.09 * s, 0.13 * s, 0.4 * s, x, y0 + 0.36 * s, z, col, 6)
  CYL(P, 0.5 * s, 0.2 * s, 0.62 * s, x, y0 + 0.87 * s, z, col, 8); DIA(P, 0.42 * s, x, y0 + 1.185 * s, z, '#fff0a8', 8)
  for (const d of [-1, 1]) VONG(P, 0.2 * s, 0.055 * s, x + d * 0.56 * s, y0 + 0.92 * s, z, col, 6, true)
}
// bục để cúp: bệ đá hai tầng, đệm đỏ, cúp vàng, bốn cọc dây chắn, bảng tên trống ở mặt trước; o.khongCup = true thì bục để trống (lớp chưa có cúp)
function bucCup(P, o) {
  CYL(P, 1.15, 1.25, 0.35, 0, 0.175, 0, D[3], 8); BOX(P, 1.3, 0.8, 1.3, 0, 0.75, 0, D[2]); BOX(P, 1.5, 0.12, 1.5, 0, 1.2, 0, D[3]); BOX(P, 1.0, 0.14, 1.0, 0, 1.32, 0, CT.do)
  BOX(P, 0.9, 0.42, 0.05, 0, 0.78, 0.67, KEM)
  if (!(o && o.khongCup)) { CUP(P, 0, 1.39, 0, 1.15); DUN(P, SAO(0.2), 0.05, 0, 2.42, 0.42, CT.do) }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { CYL(P, 0.05, 0.07, 0.85, sx * 1.3, 0.43, sz * 1.3, VANG, 4); BOX(P, 0.16, 0.16, 0.16, sx * 1.3, 0.9, sz * 1.3, VANG, 0.78) }
  for (const s of [-1, 1]) THANH(P, [s * 1.3, 0.78, -1.3], [s * 1.3, 0.78, 1.3], 0.06, CT.do); THANH(P, [-1.3, 0.78, -1.3], [1.3, 0.78, -1.3], 0.06, CT.do)
}

// ════════ QUẢNG TRƯỜNG ════════
const TIA = (R, n = 8, k = 0.6) => Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n, r = i % 2 ? R * k : R; return [r * Math.cos(a), r * Math.sin(a)] })
const PHONG = '#4a4e8a' // phông sân khấu
// lật mặt một hình (đảo chiều tam giác + đảo pháp tuyến) để nhìn thấy mặt TRONG
const LAT = (g) => {
  g = g.index ? g.toNonIndexed() : g
  for (const k of ['position', 'normal', 'uv']) {
    const at = g.attributes[k]; if (!at) continue
    const a = at.array, s = at.itemSize
    for (let i = 0; i < a.length; i += 3 * s) for (let j = 0; j < s; j++) { const t = a[i + s + j]; a[i + s + j] = a[i + 2 * s + j]; a[i + 2 * s + j] = t }
    if (k === 'normal') for (let i = 0; i < a.length; i++) a[i] = -a[i]
  }
  return g
}
// vỏ sò sân khấu: nửa SAU của một vòm nửa cầu tâm (x, y0, z), thấy cả mặt ngoài lẫn mặt trong (14 × seg tam giác)
function VO_SO(P, r, x, y0, z, colNgoai, colTrong, sy = 1, sz = 1, seg = 10) {
  const tao = () => { const g = new THREE.SphereGeometry(r, seg, 4, Math.PI, Math.PI, 0, Math.PI / 2); g.scale(1, sy, sz); g.translate(x, y0, z); return g }
  THEM(P, tao(), colNgoai); THEM(P, LAT(tao()), colTrong)
}
// sân khấu: sàn gỗ cao, phông sau có sao, khung giàn, màn đỏ hai bên, đèn chiếu, loa, micro; lon = bản cấp 3
function sanKhau(P, o, lon = false) {
  const mau = mauLop(o), W = lon ? 12 : 8, Dd = lon ? 6.4 : 4.6, H = lon ? 1.0 : 0.8, Hk = lon ? 5.2 : 4.3, zf = Dd / 2
  BOX(P, W, H, Dd, 0, H / 2, 0, G[2]); BOX(P, W + 0.3, 0.12, Dd + 0.3, 0, H + 0.02, 0, G[4]); BOX(P, W + 0.1, H - 0.16, 0.08, 0, (H - 0.16) / 2, zf + 0.03, mau)
  for (let i = 0; i < 2; i++) BOX(P, 2.2, H * (2 - i) / 3, 0.5, 0, H * (2 - i) / 6, zf + 0.3 + i * 0.5, G[3]) // bậc lên giữa
  if (lon) { // cấp 3: phông là vỏ sò (nửa vòm) ôm sau sân khấu, viền trước màu lớp
    VO_SO(P, W / 2 + 0.2, 0, H, -0.4, KEM, PHONG, 0.95, 0.5); CUNG(P, W / 2 + 0.2, 0.22, 0, H, -0.4, mau, 10, 0, 0.95)
    DUN(P, SAO(1.1), 0.08, 0, H + 3.0, -2.6, VANG)
    for (const [x, y, r] of [[-2.3, 3.5, 0.24], [2.4, 3.3, 0.28], [-1.7, 1.9, 0.2], [1.9, 1.7, 0.22], [-3.4, 2.2, 0.18], [3.5, 2.4, 0.18]]) BOX(P, r, r, 0.05, x, H + y, -2.1, KEM)
  } else {
    BOX(P, W - 0.5, Hk - 0.4, 0.25, 0, H + (Hk - 0.4) / 2, -zf + 0.3, PHONG) // phông phẳng
    DUN(P, SAO(0.85), 0.08, 0, H + Hk * 0.56, -zf + 0.46, VANG)
    for (const [x, dy, r] of [[-2.4, 0.74, 0.2], [2.5, 0.68, 0.24], [-1.5, 0.36, 0.16], [1.7, 0.3, 0.18], [-2.9, 0.3, 0.14], [3.0, 0.42, 0.14]]) BOX(P, r, r, 0.05, x, H + Hk * dy, -zf + 0.45, KEM)
    for (const s of [-1, 1]) { BOX(P, 0.3, Hk, 0.3, s * (W / 2 - 0.15), H + Hk / 2, -zf + 0.3, X[1]); BOX(P, 0.3, 0.3, Dd - 0.6, s * (W / 2 - 0.15), H + Hk, 0, X[1]) }
  }
  for (const s of [-1, 1]) BOX(P, 0.3, Hk, 0.3, s * (W / 2 - 0.15), H + Hk / 2, zf - 0.3, X[1])
  BOX(P, W, 0.3, 0.3, 0, H + Hk, zf - 0.3, X[1])
  for (const s of [-1, 1]) BOX(P, 1.1, Hk - 0.3, 0.22, s * (W / 2 - 0.85), H + (Hk - 0.3) / 2, zf - 0.55, CT.do) // màn hai bên
  const nd = lon ? 7 : 5; for (let i = 0; i < nd; i++) BOX(P, (W - 0.6) / nd, i % 2 ? 0.5 : 0.75, 0.2, -W / 2 + 0.3 + (W - 0.6) / nd * (i + 0.5), H + Hk - (i % 2 ? 0.4 : 0.52), zf - 0.52, i % 2 ? CT.doDam : CT.do) // diềm màn
  const den = lon ? [-4, -2, 0, 2, 4] : [-2.4, 0, 2.4]
  den.forEach((x, i) => { BOX(P, 0.34, 0.34, 0.44, x, H + Hk - 0.3, zf - 0.02, X[0]); BOX(P, 0.26, 0.26, 0.05, x, H + Hk - 0.3, zf + 0.22, [T[1], T[2], T[0], T[3], T[4]][i % 5]) })
  for (const s of [-1, 1]) { BOX(P, 0.9, 1.5, 0.8, s * (W / 2 + 0.75), 0.75, zf - 0.5, X[0]); TRUN(P, 0.3, 0.06, s * (W / 2 + 0.75), 1.0, zf - 0.08, X[2], 8, 'z'); TRUN(P, 0.16, 0.06, s * (W / 2 + 0.75), 0.42, zf - 0.08, X[2], 6, 'z') } // loa
  CYL(P, 0.035, 0.035, 1.3, 0, H + 0.7, 0.9, KL, 4); BALL(P, 0.12, 0, H + 1.42, 0.9, X[0]); CYL(P, 0.2, 0.22, 0.05, 0, H + 0.1, 0.9, X[0], 6) // micro
  if (!lon) return
  // cấp 3: hai tháp đèn, bậc hai bên, chồng loa, dây cờ, bục nhạc
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) BOX(P, 1.2, H * (3 - i) / 3, 0.6, s * (W / 2 - 1.2), H * (3 - i) / 6, zf + 0.3 + i * 0.6, G[3])
    BOX(P, 0.24, 6.8, 0.24, s * (W / 2 + 1.9), 3.4, -zf + 0.6, X[1]); BOX(P, 1.4, 0.9, 0.3, s * (W / 2 + 1.9), 6.9, -zf + 0.6, X[0]); for (const dx of [-0.4, 0.4]) BOX(P, 0.4, 0.5, 0.06, s * (W / 2 + 1.9) + dx, 6.9, -zf + 0.78, SANG)
    BOX(P, 0.9, 1.0, 0.8, s * (W / 2 + 0.75), 2.0, zf - 0.5, X[0]); TRUN(P, 0.3, 0.06, s * (W / 2 + 0.75), 2.0, zf - 0.08, X[2], 8, 'z')
    for (let i = 0; i < 5; i++) DUN(P, [[-0.22, 0], [0.22, 0], [0, -0.46]], 0.04, s * (0.7 + i * 1.1), H + Hk + 0.05 - i * 0.02, zf - 0.1, T[(i * 2 + (s > 0 ? 1 : 0)) % T.length])
  }
  BOX(P, 2.4, 0.4, 1.6, -2.6, H + 0.2, -1.2, G[1]); BOX(P, 0.9, 0.9, 0.7, 2.8, H + 0.45, -1.4, T[4]); CYL(P, 0.5, 0.5, 0.5, -2.6, H + 0.65, -1.2, CT.do, 8); CYL(P, 0.52, 0.52, 0.08, -2.6, H + 0.92, -1.2, KEM, 8) // bục trống + trống + thùng đàn
}
// bục vinh danh ba bậc: khối nhất – nhì – ba có đai vàng, bạc, đồng và huy hiệu tròn (không vẽ số), cổng vòm vàng có sao phía sau, thảm đỏ
function bucVinhDanh(P) {
  BOX(P, 5.8, 0.2, 2.8, 0, 0.1, 0, D[3]); BOX(P, 1.7, 0.04, 2.2, 0, 0.03, 2.4, CT.do)
  for (const [x, h, dai] of [[0, 1.3, VANG], [-1.8, 0.95, KL], [1.8, 0.65, '#c98b5e']]) {
    BOX(P, 1.7, h, 1.7, x, 0.2 + h / 2, 0, KEM); BOX(P, 1.78, 0.18, 1.78, x, 0.2 + h - 0.07, 0, dai)
    TRUN(P, 0.3, 0.08, x, 0.2 + h * 0.42, 0.87, dai, 8, 'z')
  }
  CUNG(P, 2.9, 0.13, 0, 0.2, -1.15, VANG, 10, 0, 1.4); DUN(P, SAO(0.55), 0.1, 0, 4.55, -1.15, VANG)
  for (const s of [-1, 1]) { DUN(P, SAO(0.28), 0.08, s * 1.9, 3.55, -1.15, CT.canhBao); CYL(P, 0.34, 0.26, 0.5, s * 3.1, 0.25, 1.0, CT.ngoi, 7); BALL(P, 0.4, s * 3.1, 0.72, 1.0, LA[1]); BALL(P, 0.16, s * 3.1 + 0.12, 1.02, 1.1, T[0]) }
}
// bảng "việc hôm nay": bảng xanh ba dòng (ô đánh dấu + dải chữ trống), dòng đầu đã tích, mái nhỏ, mặt trời trên nóc
function bangViec(P) {
  for (const s of [-1, 1]) BOX(P, 0.22, 2.9, 0.22, s * 1.5, 1.45, 0, G[0])
  BOX(P, 3.2, 2.2, 0.2, 0, 1.8, 0, G[1]); BOX(P, 2.9, 1.9, 0.05, 0, 1.8, 0.11, '#4f7f5a')
  for (let i = 0; i < 3; i++) { const y = 2.4 - i * 0.6; BOX(P, 0.38, 0.38, 0.05, -1.05, y, 0.14, KEM); BOX(P, 1.75, 0.22, 0.05, 0.3, y, 0.14, KEM) }
  HOPX(P, 0.34, 0.1, 0.06, -0.98, 2.44, 0.18, '#3fbf5f', 0, 0.9); HOPX(P, 0.18, 0.1, 0.06, -1.14, 2.36, 0.18, '#3fbf5f', 0, -0.8)
  BOX(P, 3.0, 0.1, 0.3, 0, 0.72, 0.2, G[1]); BOX(P, 0.4, 0.08, 0.1, 0.8, 0.8, 0.22, KEM); BOX(P, 0.3, 0.08, 0.1, -0.5, 0.8, 0.22, T[0])
  HOPX(P, 3.8, 0.1, 0.62, 0, 3.02, 0.24, CT.ngoi, 0.55); HOPX(P, 3.8, 0.1, 0.62, 0, 3.02, -0.24, CT.ngoi, -0.55)
  BOX(P, 0.1, 0.4, 0.1, 0, 3.3, 0, G[0]); DUN(P, TIA(0.62), 0.1, 0, 3.95, 0, CT.canhBao); TRUN(P, 0.36, 0.16, 0, 3.95, 0, VANG, 8, 'z')
}
// tượng linh vật của phố — "Bé Mầm": hạt mầm tròn trịa có hai lá trên đầu, giơ cao một ngôi sao (hình tự nghĩ)
function tuongLinhVat(P) {
  const than = '#ffe2a0', dam = '#f2c26b', y0 = 1.2
  CYL(P, 1.75, 1.9, 0.4, 0, 0.2, 0, D[3], 8); BOX(P, 2.3, 0.8, 2.3, 0, 0.8, 0, D[2]); BOX(P, 1.2, 0.46, 0.05, 0, 0.82, 1.17, KEM)
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.39; BOX(P, 0.26, 0.26, 0.26, Math.sin(a) * 1.55, 0.5, Math.cos(a) * 1.55, T[(i * 3) % T.length], a) } // vòng hoa quanh bệ
  for (const s of [-1, 1]) BOX(P, 0.55, 0.28, 0.7, s * 0.45, y0 + 0.14, 0.1, dam)
  BOX(P, 1.8, 1.5, 1.45, 0, y0 + 1.0, 0, than); BOX(P, 1.45, 0.32, 1.15, 0, y0 + 1.9, 0, than); BOX(P, 1.05, 0.75, 0.06, 0, y0 + 0.72, 0.74, KEM)
  for (const s of [-1, 1]) { BOX(P, 0.22, 0.32, 0.06, s * 0.4, y0 + 1.42, 0.74, DEN); BOX(P, 0.24, 0.14, 0.05, s * 0.66, y0 + 1.16, 0.74, CT.hong) }
  BOX(P, 0.3, 0.09, 0.05, 0, y0 + 1.18, 0.75, CT.doDam)
  BOX(P, 0.32, 0.75, 0.4, -1.05, y0 + 0.85, 0, dam); THANH(P, [0.9, y0 + 1.1, 0], [1.5, y0 + 2.1, 0.1], 0.34, dam)
  DUN(P, SAO(0.55), 0.14, 1.6, y0 + 2.65, 0.1, VANG)
  CYL(P, 0.09, 0.12, 0.6, 0, y0 + 2.35, 0, LA[0], 5)
  for (const s of [-1, 1]) { const g = new THREE.IcosahedronGeometry(0.62, 0); g.scale(1.15, 0.3, 0.72); g.rotateZ(s * 0.5); g.translate(s * 0.6, y0 + 2.95, 0); THEM(P, g, s > 0 ? LA[1] : LA[2]) }
}
// cột đồng hồ lớn: tháp vuông, khối đồng hồ bốn mặt, mái chóp, quả cầu vàng trên đỉnh
function cotDongHo(P, o) {
  const mau = mauLop(o), tg = MAU.tuong[7]
  BOX(P, 2.5, 0.4, 2.5, 0, 0.2, 0, D[3]); BOX(P, 2.0, 0.5, 2.0, 0, 0.65, 0, D[2])
  BOX(P, 1.35, 3.6, 1.35, 0, 2.7, 0, tg); for (const y of [1.15, 4.2]) BOX(P, 1.45, 0.22, 1.45, 0, y, 0, mau)
  BOX(P, 0.62, 1.15, 0.06, 0, 1.85, 0.69, G[1]); BOX(P, 0.42, 0.55, 0.06, 0, 3.35, 0.69, KINH)
  BOX(P, 2.1, 0.25, 2.1, 0, 4.62, 0, D[3]); BOX(P, 1.85, 1.85, 1.85, 0, 5.67, 0, tg); BOX(P, 2.15, 0.2, 2.15, 0, 6.7, 0, D[3])
  for (const s of [-1, 1]) {
    TRUN(P, 0.74, 0.1, 0, 5.67, s * 0.95, KEM, 8, 'z'); BOX(P, 0.09, 0.52, 0.04, 0, 5.9, s * 1.02, DEN); BOX(P, 0.4, 0.09, 0.04, s * 0.17, 5.67, s * 1.02, DEN)
    TRUN(P, 0.74, 0.1, s * 0.95, 5.67, 0, KEM, 8, 'x'); BOX(P, 0.04, 0.52, 0.09, s * 1.02, 5.9, 0, DEN); BOX(P, 0.04, 0.09, 0.4, s * 1.02, 5.67, -s * 0.17, DEN)
  }
  HIP(P, 2.5, 1.6, 2.5, 0, 6.8, 0, CT.ngoi); CYL(P, 0.05, 0.05, 0.6, 0, 8.6, 0, KL, 4); BALL(P, 0.2, 0, 8.95, 0, VANG)
}

// ════════ CÔNG TRÌNH KHÁC ════════
const MUI_TEN = [[-0.75, -0.2], [0.45, -0.2], [0.8, 0], [0.45, 0.2], [-0.75, 0.2]]
// cổng sang phố khác: nền tròn có hình sao, bốn trụ tím đội cầu, hai vòm chéo đỡ viên pha lê, cột biển chỉ hướng trống chữ.
// Giữa cổng để trống cho cột sáng nhấp nháy của phố (main.js vẽ riêng).
function congPhoKhac(P) {
  CYL(P, 3.5, 3.7, 0.18, 0, 0.09, 0, D[3], 12); DIA(P, 2.6, 0, 0.19, 0, CT.timNhat, 12); VANH(P, 1.6, 1.85, 0, 0.2, 0, KEM, 12); DUN(P, SAO(1.15), 0.03, 0, 0.205, 0, KEM, 0, true)
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * 2.7, z = sz * 2.7
    BOX(P, 0.85, 0.34, 0.85, x, 0.35, z, D[2]); BOX(P, 0.62, 3.1, 0.62, x, 2.05, z, CT.timNhat); BOX(P, 0.78, 0.18, 0.78, x, 3.65, z, KEM); BALL(P, 0.5, x, 4.2, z, CT.tim)
  }
  for (const s of [-1, 1]) CUNG(P, 3.82, 0.13, 0, 3.7, 0, CT.tim, 10, s * Math.PI / 4, 0.42)
  CYL(P, 0.04, 0.04, 0.5, 0, 5.05, 0, KEM, 4)
  { const g = new THREE.OctahedronGeometry(0.5, 0); g.scale(1, 1.5, 1); g.translate(0, 4.2, 0); THEM(P, g, '#b8f0ff') }
  // cột biển chỉ hướng: ba mũi tên trống chữ chỉ ba ngả
  BOX(P, 0.16, 3.0, 0.16, 3.5, 1.5, 3.3, G[0]); BALL(P, 0.16, 3.5, 3.1, 3.3, VANG)
  DUN(P, MUI_TEN, 0.08, 3.5, 2.65, 3.4, T[0], 0); DUN(P, MUI_TEN, 0.08, 3.5, 2.15, 3.4, T[2], Math.PI); DUN(P, MUI_TEN, 0.08, 3.6, 1.65, 3.3, T[7], Math.PI / 2)
}
// hang boss: núi đá có mặt quái — miệng hang vòm có răng, hai mắt cam dưới hàng mày đá, hai sừng, đuốc hai bên, pha lê tím
function hangBoss(P) {
  BOX(P, 9.5, 4.6, 6.5, 0, 2.3, -1.2, D[1]); BOX(P, 7.2, 1.9, 5.0, 0, 5.5, -1.6, D[2], 0.05); BOX(P, 4.2, 1.2, 3.2, -0.3, 6.95, -2.0, D[1], -0.12)
  BOX(P, 3.2, 2.6, 3.6, -5.3, 1.3, 0.1, D[0], 0.25); BOX(P, 3.4, 3.2, 3.4, 5.2, 1.6, -0.1, D[0], -0.2); BOX(P, 2.2, 1.5, 2.4, -5.9, 0.75, -2.6, D[2], 0.6); BOX(P, 2.4, 1.8, 2.6, 5.6, 0.9, -3.0, D[2], 0.4)
  BOX(P, 4.6, 0.2, 1.6, 0, 0.1, 2.9, D[3]) // thềm đá
  BOX(P, 3.4, 2.6, 0.12, 0, 1.3, 2.08, CT.toi); TRUN(P, 1.7, 0.12, 0, 2.6, 2.08, CT.toi, 10, 'z') // miệng hang
  for (const x of [-1.2, -0.6, 0, 0.6, 1.2]) { const y = 2.6 + Math.sqrt(1.7 * 1.7 - x * x); CYL(P, 0.27, 0, 0.62, x, y - 0.4, 2.22, KEM, 4) } // răng trên
  for (const x of [-1.45, 1.45]) NON(P, 0.24, 0.5, x, 0.2, 2.25, KEM, 4)
  for (const s of [-1, 1]) {
    BOX(P, 1.6, 1.0, 0.1, s * 1.75, 5.3, 0.93, CT.toi); BOX(P, 0.8, 0.75, 0.08, s * 1.55, 5.22, 1.0, '#ffb347'); BOX(P, 0.28, 0.45, 0.06, s * 1.48, 5.22, 1.05, CT.do)
    HOPX(P, 2.1, 0.36, 0.55, s * 1.8, 6.05, 1.08, D[0], 0, -s * 0.32) // mày
    { const g = new THREE.CylinderGeometry(0, 0.55, 2.0, 5); g.rotateZ(-s * 0.55); g.translate(s * 3.4, 7.0, -1.6); THEM(P, g, D[3]) } // sừng
    CYL(P, 0.1, 0.13, 2.3, s * 3.0, 1.15, 3.3, G[0], 5); CYL(P, 0.26, 0.14, 0.3, s * 3.0, 2.4, 3.3, X[0], 6); BALL(P, 0.34, s * 3.0, 2.78, 3.3, CT.cam, 1, 1.3, 1); BALL(P, 0.18, s * 3.0, 2.95, 3.3, CT.canhBao, 1, 1.4, 1) // đuốc
  }
  for (const [x, z, h, c] of [[-3.9, 2.6, 1.3, CT.tim], [-4.5, 2.3, 0.8, CT.timNhat], [4.2, 2.5, 1.0, CT.tim], [4.7, 2.0, 0.6, CT.timNhat], [-3.4, 2.9, 0.6, CT.timNhat]]) NON(P, h * 0.32, h, x, 0, z, c, 4)
  BOX(P, 1.3, 0.14, 0.9, 2.6, 4.67, 1.2, LA[1], 0.2); BOX(P, 1.6, 0.14, 1.0, -2.4, 6.52, -0.4, LA[2], -0.1) // rêu
}
// nhà lớp: nhà chung của cả lớp — sảnh lớn mái ngói đầu hồi quay ra trước, hiên bốn cột, hai cánh mái bằng, tháp chuông trên nóc, cờ lớp hai bên
function nhaLop(P, o) {
  const mau = mauLop(o), tg = MAU.tuong[7], tg2 = MAU.tuong[0]
  BOX(P, 14.6, 0.3, 9.6, 0, 0.15, -0.6, D[3]); for (let i = 0; i < 2; i++) BOX(P, 5.4 - i * 0.6, 0.15, 0.6, 0, 0.075 + 0.0 * i, 4.5 + i * 0.5, D[2])
  BOX(P, 9, 4.2, 6.5, 0, 2.4, -1.0, tg); GABLE(P, 10, 2.7, 7.4, 0, 4.5, -1.0, CT.ngoi); BOX(P, 0.5, 0.3, 7.6, 0, 7.15, -1.0, CT.doDam)
  BIEN(P, 3.6, 0.95, 0, 5.3, 2.72, G[1], KEM, 0.14)
  for (const s of [-1, 1]) { // hai cánh
    BOX(P, 2.7, 3.0, 5.2, s * 5.85, 1.8, -1.2, tg2); BOX(P, 3.0, 0.28, 5.5, s * 5.85, 3.44, -1.2, mau); BOX(P, 2.5, 0.1, 5.0, s * 5.85, 3.62, -1.2, X[2])
    BOX(P, 1.5, 1.3, 0.1, s * 5.85, 1.95, 1.43, KINH); BOX(P, 1.7, 0.14, 0.2, s * 5.85, 1.22, 1.46, KEM); BOX(P, 0.08, 1.3, 0.12, s * 5.85, 1.95, 1.45, KEM)
    BOX(P, 1.3, 1.6, 0.1, s * 3.0, 2.5, 2.28, KINH); BOX(P, 1.5, 0.14, 0.2, s * 3.0, 1.63, 2.31, KEM); BOX(P, 0.08, 1.6, 0.12, s * 3.0, 2.5, 2.3, KEM)
    for (const x of [1.3, 3.5]) CYL(P, 0.2, 0.25, 3.1, s * x, 1.85, 3.7, KEM, 6) // cột hiên
    CO_NHEO(P, s * 5.0, 0.3, 4.0, 4.2, mau, s)
    BOX(P, 1.6, 0.5, 0.8, s * 4.3, 0.55, 2.9, CT.ngoi); BOX(P, 1.4, 0.3, 0.6, s * 4.3, 0.9, 2.9, LA[1]); for (const dx of [-0.4, 0, 0.4]) BALL(P, 0.16, s * 4.3 + dx, 1.12, 2.95, T[(dx > 0 ? 0 : 7)]) // bồn hoa
  }
  BOX(P, 8.0, 0.3, 2.0, 0, 3.55, 3.2, D[3]); GABLE(P, 4.6, 1.0, 2.0, 0, 3.7, 3.2, CT.ngoi) // mái hiên
  BOX(P, 2.2, 2.6, 0.1, 0, 1.6, 2.28, G[1]); BOX(P, 0.08, 2.6, 0.12, 0, 1.6, 2.3, G[0]); for (const s of [-1, 1]) BOX(P, 0.12, 0.3, 0.08, s * 0.2, 1.5, 2.36, VANG)
  // tháp chuông
  BOX(P, 1.7, 2.4, 1.7, 0, 7.5, -1.0, tg); for (const s of [-1, 1]) { BOX(P, 0.9, 0.9, 0.06, 0, 7.9, -1.0 + s * 0.86, CT.toi); BOX(P, 0.06, 0.9, 0.9, s * 0.86, 7.9, -1.0, CT.toi) }
  CYL(P, 0.2, 0.34, 0.4, 0, 7.75, -0.05, VANG, 6); BOX(P, 2.0, 0.2, 2.0, 0, 8.8, -1.0, D[3]); HIP(P, 2.3, 1.5, 2.3, 0, 8.9, -1.0, CT.ngoi); CO_NHEO(P, 0, 10.3, -1.0, 1.2, mau, 1)
}
// cửa hàng: nhà mái bằng có bạt sọc, kính trưng bày, biển hiệu trống trên mái, hộp quà và túi đồ khổng lồ trên nóc
function cuaHang(P, o) {
  const mau = mauLop(o)
  BOX(P, 7.8, 0.2, 5.8, 0, 0.1, -0.2, D[3]); BOX(P, 7, 3.4, 5, 0, 1.9, -0.3, MAU.tuong[8]); BOX(P, 7.4, 0.36, 5.4, 0, 3.76, -0.3, KEM); BOX(P, 6.7, 0.1, 4.7, 0, 3.96, -0.3, X[2])
  for (const s of [-1, 1]) BOX(P, 0.16, 0.8, 0.16, s * 2.0, 4.3, 1.9, G[0]); BIEN(P, 5.2, 1.15, 0, 4.9, 1.9, mau, KEM, 0.2)
  // hộp quà to + túi đồ to trên nóc
  BOX(P, 1.6, 1.4, 1.6, 2.0, 4.7, -1.2, T[0], 0.3); BOX(P, 1.68, 1.44, 0.3, 2.0, 4.7, -1.2, VANG, 0.3); BOX(P, 0.3, 1.44, 1.68, 2.0, 4.7, -1.2, VANG, 0.3)
  for (const s of [-1, 1]) BALL(P, 0.34, 2.0 + s * 0.32, 5.55, -1.2, VANG, 1.2, 0.7, 0.8)
  BOX(P, 1.3, 1.6, 0.8, -1.9, 4.8, -1.4, T[2], -0.25); VONG(P, 0.32, 0.06, -1.9, 5.7, -1.4, KEM, 6, true, -0.25)
  // kính trưng bày + cửa + bạt sọc
  BOX(P, 3.8, 1.9, 0.1, -1.3, 1.75, 2.22, KINH); BOX(P, 4.0, 0.6, 0.16, -1.3, 0.5, 2.22, KEM); BOX(P, 4.0, 0.12, 0.2, -1.3, 2.75, 2.24, KEM)
  for (const [x, w, h, c] of [[-2.6, 0.55, 0.7, T[1]], [-1.9, 0.45, 0.5, T[4]], [-1.1, 0.6, 0.9, T[0]], [-0.3, 0.5, 0.6, T[3]]]) BOX(P, w, h, 0.06, x, 0.8 + h / 2, 2.3, c)
  BOX(P, 1.35, 2.3, 0.1, 2.2, 1.35, 2.22, G[1]); BOX(P, 0.95, 0.95, 0.06, 2.2, 1.85, 2.27, KINH); BOX(P, 0.1, 0.3, 0.1, 1.75, 1.3, 2.3, VANG)
  for (let i = 0; i < 8; i++) HOPX(P, 0.875, 0.1, 1.5, -3.06 + i * 0.875, 3.0, 2.85, i % 2 ? KEM : mau, 0.42)
  // ngoài cửa: sọt cam, chậu cây, bảng chữ A trống
  BOX(P, 0.9, 0.55, 0.9, -3.0, 0.47, 3.4, G[2], 0.15); for (const [dx, dz] of [[-0.2, -0.15], [0.2, 0.1], [0, 0.2], [0.15, -0.2]]) BALL(P, 0.2, -3.0 + dx, 0.85, 3.4 + dz, CT.cam)
  CYL(P, 0.34, 0.26, 0.5, 3.4, 0.45, 3.0, CT.ngoi, 7); BALL(P, 0.48, 3.4, 1.05, 3.0, LA[1]); BALL(P, 0.3, 3.5, 1.5, 3.0, LA[2])
  HOPX(P, 0.9, 1.25, 0.08, 0.6, 0.8, 3.75, G[1], 0.24); HOPX(P, 0.9, 1.25, 0.08, 0.6, 0.8, 3.35, G[1], -0.24); HOPX(P, 0.7, 0.95, 0.04, 0.6, 0.83, 3.81, KEM, 0.24)
}
// trạm xe buýt lớn: sân chờ dài, mái nghiêng màu lớp trên bốn cột, vách kính, hai ghế băng, cột biển tròn trống, máy bán vé, vạch đỗ xe phía trước
function tramXeBuyt(P, o) {
  const mau = mauLop(o), nhua = '#6b6680'
  BOX(P, 12, 0.22, 3.4, 0, 0.11, -0.8, D[3]); BOX(P, 12, 0.24, 0.3, 0, 0.12, 1.05, CT.canhBao)
  BOX(P, 12, 0.05, 1.9, 0, 0.025, 2.15, nhua); for (let i = 0; i < 5; i++) BOX(P, 1.3, 0.06, 0.14, -4.8 + i * 2.4, 0.03, 3.0, KEM)
  for (const x of [-4.8, -1.6, 1.6, 4.8]) { BOX(P, 0.22, 3.1, 0.22, x, 1.75, -2.2, X[1]); THANH(P, [x, 2.5, -2.2], [x, 3.5, -0.4], 0.12, X[1]) }
  HOPX(P, 10.8, 0.16, 3.6, 0, 3.45, -0.9, mau, -0.14); HOPX(P, 10.8, 0.3, 0.16, 0, 3.72, 0.9, KEM, -0.14)
  for (const x of [-2.2, 2.2]) BOX(P, 0.14, 0.7, 0.14, x, 3.75, -1.6, X[1]); BIEN(P, 6.0, 0.9, 0, 4.4, -1.6, CT.xanh, KEM, 0.16); TRUN(P, 0.62, 0.2, -3.5, 4.4, -1.6, CT.xanh, 10, 'z'); TRUN(P, 0.44, 0.24, -3.5, 4.4, -1.6, KEM, 10, 'z') // biển tên trạm trống trên mái
  for (const x of [-3.2, 0, 3.2]) BOX(P, 3.0, 1.9, 0.08, x, 1.6, -2.2, KINH); BOX(P, 9.6, 0.14, 0.14, 0, 0.6, -2.2, X[1])
  for (const x of [-2.6, 1.6]) { BOX(P, 2.6, 0.12, 0.6, x, 0.72, -1.5, G[3]); BOX(P, 2.6, 0.5, 0.1, x, 1.15, -1.82, G[3]); for (const dx of [-1.1, 1.1]) BOX(P, 0.12, 0.5, 0.5, x + dx, 0.47, -1.5, X[1]) } // ghế băng
  BOX(P, 0.85, 1.7, 0.65, 4.0, 1.07, -1.6, T[2]); BOX(P, 0.6, 0.5, 0.05, 4.0, 1.5, -1.26, KEM); BOX(P, 0.5, 0.12, 0.05, 4.0, 0.95, -1.26, DEN) // máy bán vé
  BIEN(P, 1.7, 1.3, -4.75, 1.7, -2.05, X[1], KEM, 0.1) // bảng lộ trình trống
  CYL(P, 0.07, 0.08, 3.5, 5.5, 1.75, 0.5, KL, 5); TRUN(P, 0.58, 0.1, 5.5, 3.45, 0.5, CT.xanh, 10, 'z'); TRUN(P, 0.42, 0.14, 5.5, 3.45, 0.5, KEM, 10, 'z'); BOX(P, 0.95, 0.5, 0.08, 5.5, 2.5, 0.5, KEM) // cột biển trạm
  CYL(P, 0.3, 0.25, 0.8, -5.4, 0.62, -0.2, LA[0], 7); CYL(P, 0.32, 0.32, 0.08, -5.4, 1.06, -0.2, X[0], 7) // thùng rác
}

// ════════ CÔNG TRÌNH CỦA LỚP: bãi "đang xây" (cấp 0) và các bản cấp cao ════════
// rào công trường: tấm chắn cam – kem trên cọc vàng quanh ô chữ nhật; cua = [xa, xb] là cổng hở ở mặt trước (+z)
function RAO_CT(P, x0, x1, z0, z1, buoc = 2, cua = null) {
  const doan = (xa, za, xb, zb) => {
    const L = Math.hypot(xb - xa, zb - za); if (L < 0.3) return
    const n = Math.max(1, Math.round(L / buoc)), ngang = Math.abs(xb - xa) > 0.01, d = L / n
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n; BOX(P, ngang ? d - 0.12 : 0.08, 0.5, ngang ? 0.08 : d - 0.12, xa + (xb - xa) * t, 0.75, za + (zb - za) * t, i % 2 ? KEM : CT.cam)
      BOX(P, 0.14, 1.1, 0.14, xa + (xb - xa) * i / n, 0.55, za + (zb - za) * i / n, CT.canhBao)
    }
  }
  doan(x0, z0, x1, z0); doan(x1, z0, x1, z1); doan(x0, z1, x0, z0)
  if (cua) { doan(x1, z1, cua[1], z1); doan(cua[0], z1, x0, z1); for (const x of cua) { BOX(P, 0.22, 1.5, 0.22, x, 0.75, z1, CT.canhBao); BOX(P, 0.32, 0.2, 0.32, x, 1.6, z1, CT.do) } }
  else doan(x1, z1, x0, z1)
}
// biển "đang xây" TRỐNG chữ: khung vàng, dải sọc cảnh báo trên đầu, mũ bảo hộ cam đặt trên góc
function BIEN_DANG_XAY(P, x, z, w = 2.6, h = 1.4, yc = 2.2) {
  for (const s of [-1, 1]) BOX(P, 0.18, yc + h / 2, 0.18, x + s * (w / 2 - 0.25), (yc + h / 2) / 2, z - 0.06, G[0])
  BIEN(P, w, h, x, yc, z + 0.08, CT.canhBao, KEM, 0.14)
  const n = Math.round(w / 0.45); for (let i = 0; i < n; i++) BOX(P, w / n, 0.26, 0.16, x - w / 2 + w / n * (i + 0.5), yc + h / 2 + 0.13, z + 0.08, i % 2 ? DEN : CT.canhBao)
  VOM(P, 0.32, x + w / 2 - 0.35, yc + h / 2 + 0.26, z + 0.08, CT.cam, 6); BOX(P, 0.8, 0.06, 0.5, x + w / 2 - 0.35, yc + h / 2 + 0.29, z + 0.16, CT.cam)
}
function COC_TIEU(P, x, z) { BOX(P, 0.44, 0.06, 0.44, x, 0.11, z, CT.cam); NON(P, 0.18, 0.62, x, 0.12, z, CT.cam, 5); BOX(P, 0.2, 0.1, 0.2, x, 0.4, z, KEM, 0.78) }
function CHONG_GACH(P, x, z, ry = 0) { BOX(P, 1.4, 0.36, 0.8, x, 0.26, z, CT.ngoi, ry); BOX(P, 1.4, 0.36, 0.8, x, 0.62, z, '#c75c3e', ry + 0.1); BOX(P, 0.7, 0.36, 0.8, x - 0.2, 0.98, z, CT.ngoi, ry) }
function DONG_CAT(P, x, z, r = 1.2) { NON(P, r, r * 0.8, x, 0.06, z, MAU.cat, 7); THANH(P, [x + r * 0.4, r * 0.4, z + r * 0.3], [x + r * 0.85, r * 0.4 + 1.2, z + r * 0.45], 0.07, G[1]); BOX(P, 0.3, 0.1, 0.1, x + r * 0.87, r * 0.4 + 1.24, z + r * 0.46, G[1], 0.4) }
function XE_RUA(P, x, z, ry = 0) {
  DAT(P, (Q) => {
    HOPX(Q, 0.82, 0.4, 1.0, 0, 0.62, 0, '#5fb869', -0.12); BOX(Q, 0.68, 0.08, 0.8, 0, 0.84, 0, CT.datDam); TRUN(Q, 0.24, 0.12, 0, 0.24, -0.62, X[0], 6, 'x')
    for (const s of [-1, 1]) { THANH(Q, [s * 0.3, 0.55, 0.3], [s * 0.36, 0.72, 1.2], 0.07, G[0]); BOX(Q, 0.07, 0.42, 0.07, s * 0.3, 0.21, 0.35, X[1]) }
  }, x, z, ry)
}
// khung nhà gỗ đang dựng: móng, bốn cột, xà, vì kèo mái
function KHUNG_NHA(P, x, z, w = 3.2, d = 2.6, h = 2.5) {
  BOX(P, w + 0.4, 0.2, d + 0.4, x, 0.14, z, CT.beTong)
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) BOX(P, 0.18, h, 0.18, x + sx * w / 2, h / 2 + 0.2, z + sz * d / 2, G[3])
  for (const sz of [-1, 1]) { BOX(P, w + 0.3, 0.18, 0.18, x, h + 0.25, z + sz * d / 2, G[4]); for (const sx of [-1, 1]) THANH(P, [x + sx * w / 2, h + 0.3, z + sz * d / 2], [x, h + 1.4, z + sz * d / 2], 0.14, G[3]) }
  for (const sx of [-1, 1]) BOX(P, 0.18, 0.18, d + 0.3, x + sx * w / 2, h + 0.25, z, G[4]); BOX(P, 0.16, 0.16, d + 0.3, x, h + 1.4, z, G[4])
}
// cần cẩu tháp: thân vàng, buồng lái, cần dài treo kiện gạch
function CAN_CAU(P, x, z, ry = 0) {
  DAT(P, (Q) => {
    BOX(Q, 1.7, 0.4, 1.7, 0, 0.26, 0, CT.beTong); BOX(Q, 0.55, 7.6, 0.55, 0, 4.2, 0, CT.canhBao); for (const y of [1.6, 3.1, 4.6, 6.1]) BOX(Q, 0.62, 0.12, 0.62, 0, y, 0, X[0])
    BOX(Q, 0.95, 0.85, 0.95, 0.15, 7.55, 0.3, KEM); BOX(Q, 0.7, 0.45, 0.06, 0.15, 7.65, 0.79, KINH)
    BOX(Q, 9.2, 0.32, 0.36, 2.5, 8.3, 0, CT.canhBao); BOX(Q, 1.3, 0.9, 0.8, -1.6, 7.95, 0, X[1]); BOX(Q, 0.3, 1.4, 0.3, 0, 9.1, 0, CT.canhBao)
    THANH(Q, [0, 9.75, 0], [5.8, 8.45, 0], 0.07, X[0]); THANH(Q, [0, 9.75, 0], [-1.9, 8.45, 0], 0.07, X[0])
    BOX(Q, 0.06, 3.0, 0.06, 5.4, 6.65, 0, X[0]); BOX(Q, 0.3, 0.3, 0.3, 5.4, 5.05, 0, CT.canhBao); BOX(Q, 1.3, 0.14, 0.9, 5.4, 4.35, 0, G[2]); BOX(Q, 1.1, 0.5, 0.7, 5.4, 4.67, 0, CT.ngoi)
  }, x, z, ry)
}
// nhà bê tông đang xây: sàn, sáu cột, sàn tầng hai, cột dở có râu thép, tường gạch xây dở, giàn giáo mặt trước
function NHA_DANG_XAY(P, x, z) {
  BOX(P, 6.4, 0.3, 4.6, x, 0.2, z, CT.beTong); BOX(P, 6.4, 0.26, 4.6, x, 3.08, z, D[3])
  for (const dx of [-2.8, 0, 2.8]) for (const dz of [-1.9, 1.9]) BOX(P, 0.42, 2.6, 0.42, x + dx, 1.65, z + dz, CT.beTong)
  for (const [dx, dz] of [[-2.8, -1.9], [0, -1.9], [2.8, -1.9], [-2.8, 1.9]]) { BOX(P, 0.42, 1.3, 0.42, x + dx, 3.86, z + dz, CT.beTong); BOX(P, 0.07, 0.6, 0.07, x + dx, 4.8, z + dz, X[0]) }
  BOX(P, 2.4, 1.7, 0.26, x - 1.4, 1.2, z - 1.9, CT.ngoi); BOX(P, 2.4, 0.9, 0.26, x + 1.4, 0.8, z - 1.9, '#c75c3e'); BOX(P, 0.26, 1.2, 3.4, x - 2.8, 0.95, z, CT.ngoi)
  for (const dx of [-3.1, 0, 3.1]) BOX(P, 0.1, 4.4, 0.1, x + dx, 2.2, z + 2.75, KL)
  for (const y of [1.6, 3.2]) BOX(P, 6.3, 0.08, 0.08, x, y, z + 2.75, KL); BOX(P, 6.2, 0.08, 0.7, x, 1.7, z + 2.5, G[4])
  THANH(P, [x - 3.1, 0.1, z + 2.75], [x, 1.6, z + 2.75], 0.07, KL); THANH(P, [x + 3.1, 0.1, z + 2.75], [x, 1.6, z + 2.75], 0.07, KL)
}
// bãi đất "đang xây": lon = false cỡ 8 × 8, lon = true cỡ 20 × 12
function baiDangXay(P, o, lon = false) {
  const mau = mauLop(o), W = lon ? 20 : 8, Dd = lon ? 12 : 8, x1 = W / 2 - 0.3, z1 = Dd / 2 - 0.3
  BOX(P, W - 0.2, 0.08, Dd - 0.2, 0, 0.04, 0, CT.dat)
  RAO_CT(P, -x1, x1, -z1, z1, lon ? 2.4 : 1.85, [-1.3, 1.3])
  if (!lon) {
    BOX(P, 3.0, 0.085, 2.2, -1.6, 0.044, 1.6, CT.datDam, 0.2)
    BIEN_DANG_XAY(P, -2.3, 3.0, 2.4, 1.3, 2.3)
    KHUNG_NHA(P, 1.2, -1.3); CO_NHEO(P, 1.2, 3.9, -1.3, 1.1, mau, 1)
    DONG_CAT(P, -2.2, -1.9, 1.15); CHONG_GACH(P, 2.5, 2.3, 0.2)
    for (let i = 0; i < 3; i++) BOX(P, 2.2, 0.12, 0.34, -1.9 + i * 0.05, 0.14 + i * 0.13, 0.9 - i * 0.04, i % 2 ? G[3] : G[4], 0.12 * i) // chồng ván
    XE_RUA(P, 0.3, 1.9, -0.5); COC_TIEU(P, -0.8, 4.3); COC_TIEU(P, 0.9, 4.2)
    return
  }
  BOX(P, 6.0, 0.085, 3.0, 2.0, 0.044, 3.6, CT.datDam, 0.1); BOX(P, 4.0, 0.085, 3.0, -6.0, 0.044, 1.0, CT.datDam, -0.2)
  BIEN_DANG_XAY(P, -4.8, 5.0, 4.4, 2.0, 2.7)
  NHA_DANG_XAY(P, 4.6, -2.0); CAN_CAU(P, -6.6, -3.4, -0.25); CO_NHEO(P, 7.4, 5.5, -3.9, 1.3, mau, 1)
  DONG_CAT(P, -1.4, -3.6, 1.5); CHONG_GACH(P, 0.2, -0.8, 0.3); CHONG_GACH(P, 8.6, 3.4, -0.2)
  for (let i = 0; i < 3; i++) BOX(P, 2.6, 0.12, 0.36, -8.0 + i * 0.05, 0.14 + i * 0.13, 3.2 - i * 0.04, i % 2 ? G[3] : G[4], 0.3 + 0.1 * i)
  // máy trộn bê tông
  BOX(P, 1.3, 0.14, 0.8, -2.6, 0.5, 2.4, X[1]); for (const s of [-1, 1]) TRUN(P, 0.26, 0.14, -2.9, 0.26, 2.4 + s * 0.46, X[0], 6, 'z'); BOX(P, 0.14, 0.75, 0.14, -2.2, 0.9, 2.4, X[1])
  { const g = new THREE.CylinderGeometry(0.34, 0.58, 1.05, 8); g.rotateZ(-0.75); g.translate(-2.55, 1.3, 2.4); THEM(P, g, CT.cam) }
  // chồng ống
  for (const [dz, y] of [[-0.33, 0.38], [0.33, 0.38], [0, 0.94]]) TRUN(P, 0.31, 2.6, 4.2, y, 3.9 + dz, '#7fa7c4', 6, 'x')
  XE_RUA(P, 0.8, 3.4, 0.6); for (const [x, z] of [[-1.0, 6.4], [1.0, 6.3], [-3.6, 4.0], [6.6, 1.6]]) COC_TIEU(P, x, z)
}
// sở thú của lớp — cấp 2 (22 × 18): cổng, hai chuồng (đồng cỏ, hồ nước), quầy thức ăn, lối đi, bờ giậu quanh
function soThuCap2(P, o) {
  BOX(P, 21.6, 0.06, 17.6, 0, 0.03, 0, CO[1]); BOX(P, 3.4, 0.08, 8.7, 0, 0.04, 0.85, MAU.duong); BOX(P, 19.6, 0.08, 2.2, 0, 0.042, 2.5, MAU.duong)
  DAT(P, (Q) => congSoThu(Q, o, false, true), 0, 7); DAT(P, (Q) => chuongDongCo(Q, o, 1), -6.6, -3); DAT(P, (Q) => chuongHoNuoc(Q, o, 1), 6.6, -3); DAT(P, (Q) => quayThucAn(Q, o), 0, -5.8)
  BOX(P, 21.4, 0.8, 0.6, 0, 0.4, -8.6, LA[0]); for (const s of [-1, 1]) BOX(P, 0.6, 0.8, 15.6, s * 10.7, 0.4, -0.8, LA[0]); BOX(P, 3.8, 0.8, 0.6, -8.8, 0.4, 7.0, LA[0]); BOX(P, 3.5, 0.8, 0.6, 8.95, 0.4, 7.0, LA[0])
  for (const s of [-1, 1]) { DEN_COT(P, s * 2.3, 4.2, 2.8); CAY(P, s * 9.0, 5.0, 1.2, s > 0 ? LA[1] : LA[2]); BOX(P, 1.8, 0.12, 0.5, s * 5.6, 0.5, 4.3, G[3]); for (const dx of [-0.7, 0.7]) BOX(P, 0.12, 0.44, 0.4, s * 5.6 + dx, 0.22, 4.3, G[0]) }
}
// sở thú của lớp — cấp 3 (32 × 26): cổng to có đèn và dây cờ, bốn chuồng, nhà chim ở giữa, đài phun nhỏ, hai lối ngang
function soThuCap3(P, o) {
  BOX(P, 31.6, 0.06, 25.6, 0, 0.03, 0, CO[1]); BOX(P, 3.6, 0.08, 12.7, 0, 0.04, 2.85, MAU.duong)
  BOX(P, 29, 0.08, 2.4, 0, 0.042, -2.3, MAU.duong); BOX(P, 29, 0.08, 1.8, 0, 0.042, 8.1, MAU.duong); DIA(P, 3.6, 0, 0.09, 3.0, MAU.gach[1], 12)
  DAT(P, (Q) => congSoThu(Q, o, true, true), 0, 11)
  DAT(P, (Q) => chuongRungCay(Q, o, 2), -10.5, -7.6); DAT(P, (Q) => chuongNuiDa(Q, o, 2), 10.5, -7.6); DAT(P, (Q) => chuongDongCo(Q, o, 2), -10.5, 3.0); DAT(P, (Q) => chuongHoNuoc(Q, o, 2), 10.5, 3.0)
  DAT(P, (Q) => nhaChim(Q, o, 2), 0, -7.6)
  CYL(P, 1.3, 1.45, 0.5, 0, 0.3, 3.0, D[3], 8); DIA(P, 1.1, 0, 0.56, 3.0, N[2], 8); CYL(P, 0.2, 0.26, 1.2, 0, 0.9, 3.0, D[3], 6); BALL(P, 0.36, 0, 1.7, 3.0, N[2]) // đài phun nhỏ
  BOX(P, 31.4, 0.8, 0.6, 0, 0.4, -12.6, LA[0]); for (const s of [-1, 1]) BOX(P, 0.6, 0.8, 23.6, s * 15.7, 0.4, -0.8, LA[0]); BOX(P, 8.8, 0.8, 0.6, -11.3, 0.4, 11.0, LA[0]); BOX(P, 8.5, 0.8, 0.6, 11.45, 0.4, 11.0, LA[0])
  for (const s of [-1, 1]) { DEN_COT(P, s * 5.0, -0.4, 2.8); CAY(P, s * 5.3, -9.6, 1.25, s > 0 ? LA[1] : LA[2]) }
}
// cột đèn sân bóng: (x, z) chân cột, đầu đèn nghiêng về tâm sân
function DEN_SAN(P, x, z, h = 7) {
  CYL(P, 0.12, 0.18, h, x, h / 2, z, X[1], 5); const ry = Math.atan2(-x, -z + 2)
  HOPX(P, 1.7, 1.0, 0.3, x, h + 0.3, z, X[0], 0.35, 0, ry); HOPX(P, 1.4, 0.7, 0.1, x + Math.sin(ry) * 0.16, h + 0.24, z + Math.cos(ry) * 0.16, SANG, 0.35, 0, ry)
}
// sân bóng của lớp — cấp 3 (32 × 22): sân lớn, khán đài chính có mái, hai khán đài nhỏ sau khung thành, bảng tỉ số, bục cúp, bốn cột đèn, biển quanh sân, cổng vào
function sanBongCap3(P, o) {
  const mau = mauLop(o)
  BOX(P, 31.6, 0.06, 21.6, 0, 0.03, 0, CO[0])
  DAT(P, (Q) => sanBong(Q, o, 22, 13, true), 0, 2.0)
  DAT(P, (Q) => khanDai(Q, o, 16, 4, true), 0, -7.9)
  for (const s of [-1, 1]) DAT(P, (Q) => khanDai(Q, o, 7, 2, false), s * 13.6, 2.0, -s * Math.PI / 2)
  DAT(P, (Q) => bangTiSo(Q, o), 12.6, -8.6)
  CYL(P, 1.0, 1.1, 0.3, -12.6, 0.15, -8.4, D[3], 8); BOX(P, 1.1, 0.8, 1.1, -12.6, 0.7, -8.4, D[2]); BOX(P, 0.9, 0.12, 0.9, -12.6, 1.16, -8.4, CT.do); CUP(P, -12.6, 1.22, -8.4, 1.1)
  for (const s of [-1, 1]) { DEN_SAN(P, s * 15.0, -5.4); DEN_SAN(P, s * 15.0, 9.8) }
  for (const [x, c] of [[-8.3, T[0]], [-3.9, T[2]], [3.9, T[7]], [8.3, T[3]]]) { BOX(P, 4.2, 0.7, 0.14, x, 0.4, 9.2, c); BOX(P, 3.4, 0.36, 0.05, x, 0.42, 9.29, KEM) } // biển quanh sân (trống chữ)
  for (const s of [-1, 1]) { BOX(P, 0.4, 3.3, 0.4, s * 2.3, 1.65, 10.3, KEM); CO_NHEO(P, s * 2.3, 3.3, 10.3, 1.3, mau, s) } // cổng vào
  BIEN(P, 5.4, 0.9, 0, 3.2, 10.3, mau, KEM, 0.3); BALL(P, 0.5, 0, 4.15, 10.3, KEM); BOX(P, 0.4, 0.4, 0.4, 0, 4.2, 10.56, DEN, 0.5)
}
// sân khấu của lớp — cấp 3 (18 × 13): sân khấu vỏ sò to, tháp đèn, bốn ghế băng khán giả, thảm đỏ, hai chậu cây
function sanKhauCap3(P, o) {
  DAT(P, (Q) => sanKhau(Q, o, true), 0, -2.6)
  BOX(P, 2.0, 0.04, 4.2, 0, 0.03, 4.2, CT.do)
  for (const z of [3.7, 5.5]) for (const s of [-1, 1]) { BOX(P, 4.0, 0.12, 0.55, s * 3.4, 0.5, z, G[3]); for (const dx of [-1.7, 1.7]) BOX(P, 0.12, 0.44, 0.45, s * 3.4 + dx, 0.22, z, G[0]) }
  for (const s of [-1, 1]) { CYL(P, 0.4, 0.3, 0.6, s * 7.6, 0.3, 5.4, CT.ngoi, 7); BALL(P, 0.55, s * 7.6, 1.0, 5.4, LA[1]); BALL(P, 0.2, s * 7.6 + 0.2, 1.45, 5.5, T[0]) }
}
// hồ câu của lớp — cấp 3 (28 × 24): cả hồ, cầu gỗ chữ T, chòi câu nối với đầu cầu, bến thuyền, đảo nhỏ có cây, quầy cần câu, bảng cá to nhất tuần
function hoCauCap3(P, o) {
  BOX(P, 27.6, 0.1, 23.6, 0, 0.03, 0, MAU.cat); BOX(P, 23, 0.1, 19, 0, 0.06, -2.0, N[0]); BOX(P, 18, 0.1, 14, 0, 0.07, -2.0, N[1])
  DAT(P, (Q) => cauGo(Q, o, true), -3, 3.1); DAT(P, (Q) => choiCau(Q, o, true), -8.6, -0.3, Math.PI / 2); DAT(P, (Q) => benThuyen(Q, o, true), 6.5, 3.5)
  CYL(P, 2.3, 2.6, 0.3, 5.5, 0.2, -7.0, MAU.cat, 8); DIA(P, 1.9, 5.5, 0.36, -7.0, CO[1], 8); CAY(P, 5.1, -7.3, 1.3, LA[1], true); BOX(P, 0.8, 0.5, 0.7, 6.6, 0.6, -6.3, D[1], 0.5) // đảo nhỏ
  for (const [x, z, hoa] of [[-6.5, -7.5, 1], [-4.6, -8.3, 0], [0.6, -5.2, 1], [9.2, -2.6, 0], [-9.6, -5.6, 0], [2.2, -9.6, 1]]) { DIA(P, 0.5, x, 0.13, z, LA[2], 7); if (hoa) BOX(P, 0.26, 0.2, 0.26, x + 0.1, 0.22, z, CT.hong, 0.6) }
  for (let i = 0; i < 6; i++) BOX(P, 0.12, 1.3 + (i % 3) * 0.4, 0.12, 10.6 + (i % 2) * 0.4, 0.75 + (i % 3) * 0.2, -9.6 + i * 0.5, LA[0]) // lau góc hồ
  DAT(P, (Q) => quayCanCau(Q, o, true), -8.6, 9.4); DAT(P, (Q) => bangCaTo(Q), 10.0, 9.8)
  for (const x of [1.2, 12.6]) DEN_COT(P, x, 9.0, 2.8)
}

// dời hộp cản / điểm của một mục con sang toạ độ của công trình lớn (ry chỉ nhận bội của 90°)
const _xoay = (x, z, ry) => { const c = Math.round(Math.cos(ry)), s = Math.round(Math.sin(ry)); return [x * c + z * s, -x * s + z * c] }
const _tron = (v) => Math.round(v * 100) / 100
const doiHop = (ds, x, z, ry = 0) => (ds || []).map(([x0, x1, z0, z1]) => { const [ax, az] = _xoay(x0, z0, ry), [bx, bz] = _xoay(x1, z1, ry); return [Math.min(ax, bx) + x, Math.max(ax, bx) + x, Math.min(az, bz) + z, Math.max(az, bz) + z].map(_tron) })
const doiDiem = (ds, x, z, ry = 0, them = {}) => (ds || []).map((d) => { const [ax, az] = _xoay(d.x, d.z, ry); return { ...d, ...them, x: _tron(ax + x), z: _tron(az + z) } })
// bốn dải cản mỏng quanh một ô (chuồng, bể, lồng): chỗ thú bên trong nằm ngoài mọi hộp cản
const vien = (x0, x1, z0, z1, t = 0.3) => [[x0, x1, z0, z0 + t], [x0, x1, z1 - t, z1], [x0, x0 + t, z0, z1], [x1 - t, x1, z0, z1]].map((h) => h.map(_tron))

export const DANH_MUC = [
  // ════════ QUẢNG TRƯỜNG ════════ (hai mục mẫu giữ nguyên mã)
  {
    ma: 'bang-su-kien', ten: 'Bảng sự kiện', nhom: 'quang-truong', rong: 5, sau: 5,
    chan: [[-1.8, 1.8, -0.4, 0.5]], diem: [{ x: 0.5, z: 2.2, nhan: 'Xem bảng sự kiện' }],
    ve: (P) => {
      BOX(P, 3.4, 2.2, 0.25, 0, 2.0, 0, '#c98b5e'); BOX(P, 2.9, 1.8, 0.06, 0, 2.0, 0.16, '#fffdf2')
      for (const dx of [-1.5, 1.5]) BOX(P, 0.22, 1.0, 0.22, dx, 0.5, 0, '#8a5a3c')
      for (const [dx, dy, col] of [[-0.8, 0.4, '#ff8fab'], [0.2, 0.3, '#ffd23f'], [0.9, -0.3, '#8fd3ff'], [-0.5, -0.4, '#b9f0a8']]) BOX(P, 0.7, 0.6, 0.04, dx, 2.0 + dy, 0.2, col)
    },
  },
  {
    ma: 'dai-phun-nuoc', ten: 'Đài phun nước', nhom: 'quang-truong', rong: 7, sau: 8,
    chan: [[-2.9, 2.9, -2.9, 2.9]], diem: [{ x: 0, z: 3.6, nhan: 'Ngồi bên đài phun nước' }],
    ve: (P) => {
      CYL(P, 2.6, 2.8, 0.7, 0, 0.4, 0, MAU.da[3], 12); CYL(P, 2.2, 2.2, 0.1, 0, 0.78, 0, MAU.nuoc[2], 12)
      CYL(P, 0.4, 0.5, 2.2, 0, 1.6, 0, MAU.da[3], 8); CYL(P, 1.0, 0.4, 0.3, 0, 2.8, 0, MAU.da[3], 10); BALL(P, 0.55, 0, 3.3, 0, MAU.nuoc[2])
    },
  },

  // ════════ SỞ THÚ ════════
  {
    ma: 'so-thu-cong', ten: 'Cổng sở thú', nhom: 'so-thu', rong: 14, sau: 6,
    chan: [[-4.1, -2.5, -0.8, 0.8], [2.5, 4.1, -0.8, 0.8], [-6.8, -4.6, -1.0, 1.0], [4.2, 7.0, -0.5, 0.5]],
    diem: [{ x: 0, z: 2.6, nhan: 'Vào sở thú' }, { x: -5.7, z: 2.0, nhan: 'Quầy vé' }],
    ve: (P, o) => congSoThu(P, o),
  },
  {
    ma: 'so-thu-chuong-dong-co', ten: 'Chuồng đồng cỏ', nhom: 'so-thu', rong: 8, sau: 10.5,
    chan: vien(-3.75, 3.75, -3.75, 3.75), diem: [{ x: 0, z: 4.9, nhan: 'Xem chuồng đồng cỏ' }], choThu: [{ x: 0, y: 0.09, z: 0.3 }],
    ve: (P, o) => chuongDongCo(P, o),
  },
  {
    ma: 'so-thu-chuong-rung-cay', ten: 'Chuồng rừng cây', nhom: 'so-thu', rong: 8, sau: 10.5,
    chan: vien(-3.75, 3.75, -3.75, 3.75), diem: [{ x: 0, z: 4.9, nhan: 'Xem chuồng rừng cây' }], choThu: [{ x: 0.2, y: 0.09, z: 0.5 }],
    ve: (P, o) => chuongRungCay(P, o),
  },
  {
    ma: 'so-thu-chuong-ho-nuoc', ten: 'Chuồng hồ nước', nhom: 'so-thu', rong: 8, sau: 10.5,
    chan: vien(-3.75, 3.75, -3.75, 3.75), diem: [{ x: 0, z: 4.9, nhan: 'Xem chuồng hồ nước' }], choThu: [{ x: 0, y: 0.54, z: 0.1 }],
    ve: (P, o) => chuongHoNuoc(P, o),
  },
  {
    ma: 'so-thu-chuong-nui-da', ten: 'Chuồng núi đá', nhom: 'so-thu', rong: 8, sau: 10.5,
    chan: vien(-3.75, 3.75, -3.75, 3.75), diem: [{ x: 0, z: 4.9, nhan: 'Xem chuồng núi đá' }], choThu: [{ x: -0.9, y: 0.45, z: 0.6 }],
    ve: (P, o) => chuongNuiDa(P, o),
  },
  {
    ma: 'so-thu-nha-chim', ten: 'Nhà chim', nhom: 'so-thu', rong: 8, sau: 10,
    chan: vien(-3.6, 3.6, -3.6, 3.6), diem: [{ x: 0, z: 4.7, nhan: 'Xem nhà chim' }], choThu: [{ x: 1.5, y: 2.95, z: 0.4 }, { x: -1.4, y: 2.35, z: -0.6 }, { x: -0.5, y: 3.35, z: 1.1 }],
    ve: (P, o) => nhaChim(P, o),
  },
  {
    ma: 'so-thu-quay-thuc-an', ten: 'Quầy thức ăn cho thú', nhom: 'so-thu', rong: 6, sau: 5.5,
    chan: [[-2.0, 2.0, -1.3, 1.2], [-2.9, -2.0, 0.1, 1.1], [2.0, 2.9, 0, 1.0]], diem: [{ x: 0, z: 2.4, nhan: 'Lấy thức ăn cho thú' }],
    ve: (P, o) => quayThucAn(P, o),
  },

  // ════════ HỒ CÂU ════════ (cầu, chòi, bến đặt trên mặt nước: phần đi được khai ở `loiDi`)
  {
    ma: 'ho-cau-cau-go', ten: 'Cầu gỗ ra hồ', nhom: 'ho-cau', rong: 5, sau: 12,
    chan: [[-2.4, -2.0, -5.0, -4.6], [1.9, 2.4, -5.0, -4.5], [-1.65, -0.15, -4.75, -4.25], [1.45, 1.95, -3.35, -2.85]], // cột đèn, cọc buộc, ghế băng, xô
    loiDi: [[-1.3, 1.3, -2.6, 5.8], [-2.4, 2.4, -5.0, -2.6]],
    diem: [{ x: 0, z: -4.4, nhan: 'Câu cá' }, { x: -1.8, z: -3.6, nhan: 'Câu cá' }, { x: 1.8, z: -3.8, nhan: 'Câu cá' }],
    ve: (P, o) => cauGo(P, o),
  },
  {
    ma: 'ho-cau-choi-cau', ten: 'Chòi câu có mái', nhom: 'ho-cau', rong: 7, sau: 8,
    chan: [[-2.25, -1.9, -2.25, 2.25], [1.9, 2.25, -2.25, 2.25], [-2.25, 2.25, -2.25, -1.9]], loiDi: [[-1.9, 1.9, -1.9, 2.25], [-0.75, 0.75, 2.25, 4.0]],
    diem: [{ x: 0, z: 0.4, nhan: 'Ngồi câu trong chòi' }],
    ve: (P, o) => choiCau(P, o),
  },
  {
    ma: 'ho-cau-bang-ca-to', ten: 'Bảng cá to nhất tuần', nhom: 'ho-cau', rong: 4, sau: 4.5,
    chan: [[-1.8, 1.8, -0.35, 0.35]], diem: [{ x: 0, z: 1.8, nhan: 'Xem cá to nhất tuần' }],
    ve: (P) => bangCaTo(P),
  },
  {
    ma: 'ho-cau-quay-can', ten: 'Quầy cho mượn cần câu', nhom: 'ho-cau', rong: 8, sau: 7,
    chan: [[-2.1, 2.1, -1.5, 1.7], [2.2, 3.8, 0.3, 1.1], [-3.0, -2.2, 0.3, 1.9]], diem: [{ x: 0, z: 3.1, nhan: 'Mượn cần câu' }],
    ve: (P, o) => quayCanCau(P, o),
  },
  {
    ma: 'ho-cau-ben-thuyen', ten: 'Bến thuyền nhỏ', nhom: 'ho-cau', rong: 9, sau: 10,
    chan: [[1.75, 3.25, -0.35, 2.7], [-3.6, -1.8, -0.9, 2.3], [-3.8, -3.4, -3.4, -3.0], [0.85, 1.35, 2.35, 2.85], [-1.35, -0.85, -0.05, 0.45], [0.1, 1.1, -3.4, -2.4], [-0.9, -0.1, -3.4, -2.6], [0.95, 1.25, 3.75, 4.15]], // hai thuyền, cột cờ, hai cọc buộc, thùng gỗ, thùng tròn, cột phao
    loiDi: [[-1.2, 1.2, -1.0, 4.7], [-3.8, 1.2, -3.4, -1.0]],
    diem: [{ x: 0.5, z: 1.4, nhan: 'Lên thuyền' }, { x: -2.6, z: -1.6, nhan: 'Lên thuyền' }],
    ve: (P, o) => benThuyen(P, o),
  },

  // ════════ SÂN BÓNG ════════
  {
    ma: 'san-bong-san-nho', ten: 'Sân bóng nhỏ', nhom: 'san-bong', rong: 20, sau: 15,
    chan: [[-10.0, -9.1, -1.7, 1.7], [9.1, 10.0, -1.7, 1.7]],
    diem: [{ x: 0, z: 7.0, nhan: 'Vào sân bóng' }, { x: -6.2, z: 0, nhan: 'Sút phạt đền' }, { x: 6.2, z: 0, nhan: 'Sút phạt đền' }],
    choDung: [{ x: -8.9, y: 0.1, z: 0, nhan: 'thủ môn' }, { x: 8.9, y: 0.1, z: 0, nhan: 'thủ môn' }],
    ve: (P, o) => sanBong(P, o),
  },
  {
    ma: 'san-bong-khung-thanh', ten: 'Khung thành', nhom: 'san-bong', rong: 5, sau: 7,
    chan: [[-1.9, 1.9, -1.5, 0.15]], diem: [{ x: 0, z: 3.0, nhan: 'Sút bóng' }], choDung: [{ x: 0, y: 0.06, z: 0.4, nhan: 'thủ môn' }],
    ve: (P) => {
      BOX(P, 4.6, 0.06, 3.6, 0, 0.03, 0.3, CT.san); BOX(P, 4.6, 0.03, 0.13, 0, 0.07, 0, KEM)
      KHUNG_THANH(P, 3.4, 2.1, 1.3, 7); BALL(P, 0.24, 0.6, 0.3, 1.6, KEM); BOX(P, 0.2, 0.2, 0.2, 0.6, 0.32, 1.74, DEN, 0.5)
    },
  },
  {
    ma: 'san-bong-khan-dai', ten: 'Khán đài', nhom: 'san-bong', rong: 10, sau: 6.5,
    chan: [[-4.8, 4.8, -1.7, 1.9]], diem: [{ x: 0, z: 2.9, nhan: 'Ngồi xem bóng' }], ngoi: GHE_KHAN_DAI(9, 3),
    ve: (P, o) => khanDai(P, o),
  },
  {
    ma: 'san-bong-bang-ti-so', ten: 'Bảng tỉ số', nhom: 'san-bong', rong: 5, sau: 5,
    chan: [[-1.8, 1.8, -0.35, 0.35]], diem: [{ x: 0, z: 2.0, nhan: 'Xem tỉ số' }],
    ve: (P, o) => bangTiSo(P, o),
  },
  {
    ma: 'san-bong-buc-cup', ten: 'Bục để cúp', nhom: 'san-bong', rong: 3, sau: 5.5,
    chan: [[-1.45, 1.45, -1.45, 1.45]], diem: [{ x: 0, z: 2.3, nhan: 'Xem cúp của lớp' }], choDung: [{ x: 0, y: 1.39, z: 0, nhan: 'cúp' }],
    ve: (P, o) => bucCup(P, o),
  },

  // ════════ QUẢNG TRƯỜNG (tiếp) ════════
  {
    ma: 'san-khau', ten: 'Sân khấu', nhom: 'quang-truong', rong: 11, sau: 9.5,
    chan: vien(-5.3, 5.3, -2.5, 3.4), diem: [{ x: 0, z: 4.4, nhan: 'Lên sân khấu' }], choDung: [{ x: 0, y: 0.88, z: 0.2, nhan: 'biểu diễn' }],
    ve: (P, o) => sanKhau(P, o),
  },
  {
    ma: 'buc-vinh-danh', ten: 'Bục vinh danh', nhom: 'quang-truong', rong: 7, sau: 7,
    chan: [...vien(-3.05, 3.05, -1.45, 1.45), [-3.5, -2.7, 0.6, 1.4], [2.7, 3.5, 0.6, 1.4]], diem: [{ x: 0, z: 3.0, nhan: 'Xem bục vinh danh' }],
    choDung: [{ x: 0, y: 1.5, z: 0, nhan: 'hạng nhất' }, { x: -1.8, y: 1.15, z: 0, nhan: 'hạng nhì' }, { x: 1.8, y: 0.85, z: 0, nhan: 'hạng ba' }],
    ve: (P) => bucVinhDanh(P),
  },
  {
    ma: 'bang-viec-hom-nay', ten: 'Bảng việc hôm nay', nhom: 'quang-truong', rong: 4, sau: 4.5,
    chan: [[-1.8, 1.8, -0.4, 0.45]], diem: [{ x: 0, z: 1.9, nhan: 'Xem việc hôm nay' }],
    ve: (P) => bangViec(P),
  },
  {
    ma: 'tuong-linh-vat', ten: 'Tượng linh vật Bé Mầm', nhom: 'quang-truong', rong: 4, sau: 6.5,
    chan: [[-1.95, 1.95, -1.95, 1.95]], diem: [{ x: 0, z: 2.9, nhan: 'Chào Bé Mầm' }],
    ve: (P) => tuongLinhVat(P),
  },
  {
    ma: 'cot-dong-ho-lon', ten: 'Cột đồng hồ lớn', nhom: 'quang-truong', rong: 3, sau: 5.5,
    chan: [[-1.3, 1.3, -1.3, 1.3]], diem: [{ x: 0, z: 2.3, nhan: 'Xem giờ' }],
    ve: (P, o) => cotDongHo(P, o),
  },

  // ════════ CÔNG TRÌNH KHÁC ════════
  {
    ma: 'cong-pho-khac', ten: 'Cổng sang phố khác', nhom: 'khac', rong: 8, sau: 8,
    chan: [[-3.15, -2.25, -3.15, -2.25], [2.25, 3.15, -3.15, -2.25], [-3.15, -2.25, 2.25, 3.15], [2.25, 3.15, 2.25, 3.15], [3.3, 3.7, 3.1, 3.5]],
    diem: [{ x: 0, z: 0, nhan: 'Sang phố khác' }],
    ve: (P) => congPhoKhac(P),
  },
  {
    ma: 'hang-boss', ten: 'Hang boss', nhom: 'khac', rong: 15, sau: 10,
    chan: [[-7.3, 7.3, -4.7, 2.2], [-3.3, -2.7, 3.0, 3.6], [2.7, 3.3, 3.0, 3.6]], diem: [{ x: 0, z: 4.6, nhan: 'Vào hang boss' }],
    ve: (P) => hangBoss(P),
  },
  {
    ma: 'hoi-quan-lop', ten: 'Nhà lớp', nhom: 'khac', rong: 16, sau: 12.5,
    chan: [[-7.3, 7.3, -5.4, 4.2]], diem: [{ x: 0, z: 5.9, nhan: 'Vào nhà lớp' }],
    ve: (P, o) => nhaLop(P, o),
  },
  {
    ma: 'cua-hang', ten: 'Cửa hàng', nhom: 'khac', rong: 9, sau: 9,
    chan: [[-3.9, 3.9, -3.1, 2.7], [-3.6, -2.4, 2.7, 4.0], [3.0, 3.9, 2.6, 3.4], [0.1, 1.1, 3.1, 4.0]], diem: [{ x: 2.2, z: 4.2, nhan: 'Vào cửa hàng' }],
    ve: (P, o) => cuaHang(P, o),
  },
  {
    ma: 'tram-xe-buyt-lon', ten: 'Trạm xe buýt lớn', nhom: 'khac', rong: 13, sau: 7,
    chan: [[-5.6, 5.0, -2.45, -2.0], [-4.0, -1.2, -1.95, -1.2], [0.2, 3.0, -1.95, -1.2], [3.5, 4.5, -2.0, -1.2], [5.3, 5.7, 0.3, 0.7], [-5.75, -5.05, -0.55, 0.15]],
    diem: [{ x: -0.5, z: 0.1, nhan: 'Chờ xe buýt' }], choXe: [{ x: 0, z: 2.3, ry: Math.PI / 2 }],
    ve: (P, o) => tramXeBuyt(P, o),
  },
]

// ════════ CÔNG TRÌNH CỦA LỚP ════════ (bản cấp cao ghép từ các mục ở trên ⇒ khai sau khi DANH_MUC đã có)
const _mon = (ma) => DANH_MUC.find((m) => m.ma === ma)
// gộp hộp cản, chỗ đứng, chỗ thú, lối đi của các mục con (gom) với phần riêng của công trình lớn
const ghep = (gom, rieng = {}) => ({
  gom,
  chan: [...gom.flatMap((g) => doiHop(_mon(g.ma).chan, g.x, g.z, g.ry)), ...(rieng.chan || [])],
  diem: [...gom.flatMap((g) => doiDiem(_mon(g.ma).diem, g.x, g.z, g.ry)), ...(rieng.diem || [])],
  choThu: gom.flatMap((g) => doiDiem(_mon(g.ma).choThu, g.x, g.z, g.ry, { chuong: g.ma })),
  loiDi: gom.flatMap((g) => doiHop(_mon(g.ma).loiDi, g.x, g.z, g.ry)),
})
const _quanh = (x, z, r) => [x - r, x + r, z - r, z + r].map(_tron)
DANH_MUC.push(
  {
    ma: 'bai-dang-xay-nho', ten: 'Bãi đất đang xây (nhỏ)', nhom: 'cua-lop', cap: 0, rong: 8, sau: 11,
    chan: [[-3.85, 3.85, -3.85, 3.85]], diem: [{ x: 0, z: 5.1, nhan: 'Góp cho công trình của lớp' }],
    ve: (P, o) => baiDangXay(P, o, false),
  },
  {
    ma: 'bai-dang-xay-lon', ten: 'Bãi đất đang xây (lớn)', nhom: 'cua-lop', cap: 0, rong: 20, sau: 15.5,
    chan: [[-9.85, 9.85, -5.85, 5.85]], diem: [{ x: 0, z: 7.3, nhan: 'Góp cho công trình của lớp' }],
    ve: (P, o) => baiDangXay(P, o, true),
  },
  {
    ma: 'so-thu-cap-2', ten: 'Sở thú của lớp cấp 2', nhom: 'cua-lop', cap: 2, rong: 22, sau: 20,
    ...ghep([{ ma: 'so-thu-cong', x: 0, z: 7 }, { ma: 'so-thu-chuong-dong-co', x: -6.6, z: -3 }, { ma: 'so-thu-chuong-ho-nuoc', x: 6.6, z: -3 }, { ma: 'so-thu-quay-thuc-an', x: 0, z: -5.8 }], {
      chan: [[-11, 11, -8.9, -8.3], [-11, -10.4, -8.9, 7.3], [10.4, 11, -8.9, 7.3], [-11, -6.8, 6.7, 7.3], [7.0, 11, 6.7, 7.3], // bờ giậu
        _quanh(-9, 5, 0.4), _quanh(9, 5, 0.4), [-6.6, -4.6, 4.0, 4.6], [4.6, 6.6, 4.0, 4.6], _quanh(-2.3, 4.2, 0.2), _quanh(2.3, 4.2, 0.2)],
    }),
    ve: (P, o) => soThuCap2(P, o),
  },
  {
    ma: 'so-thu-cap-3', ten: 'Sở thú của lớp cấp 3', nhom: 'cua-lop', cap: 3, rong: 32, sau: 28,
    ...ghep([{ ma: 'so-thu-cong', x: 0, z: 11 }, { ma: 'so-thu-chuong-rung-cay', x: -10.5, z: -7.6 }, { ma: 'so-thu-chuong-nui-da', x: 10.5, z: -7.6 },
      { ma: 'so-thu-chuong-dong-co', x: -10.5, z: 3 }, { ma: 'so-thu-chuong-ho-nuoc', x: 10.5, z: 3 }, { ma: 'so-thu-nha-chim', x: 0, z: -7.6 }], {
      chan: [[-16, 16, -12.9, -12.3], [-16, -15.4, -12.9, 11.3], [15.4, 16, -12.9, 11.3], [-16, -6.8, 10.7, 11.3], [7.0, 16, 10.7, 11.3], // bờ giậu
        [-1.5, 1.5, 1.5, 4.5], _quanh(-5.3, -9.6, 0.4), _quanh(5.3, -9.6, 0.4), _quanh(-5, -0.4, 0.2), _quanh(5, -0.4, 0.2), _quanh(-1.9, 12.7, 0.2), _quanh(1.9, 12.7, 0.2)],
      diem: [{ x: 0, z: 5.4, nhan: 'Ngồi nghỉ bên đài phun' }],
    }),
    ve: (P, o) => soThuCap3(P, o),
  },
  {
    ma: 'san-bong-cap-3', ten: 'Sân bóng của lớp cấp 3', nhom: 'cua-lop', cap: 3, rong: 32, sau: 24,
    chan: [[-11.6, -10.2, 0.3, 3.7], [10.2, 11.6, 0.3, 3.7], [-8.3, 8.3, -10.0, -6.05], [-14.8, -12.6, -1.8, 5.8], [12.6, 14.8, -1.8, 5.8], [10.8, 14.4, -8.95, -8.25], [-13.75, -11.45, -9.55, -7.25],
      _quanh(-15, -5.4, 0.25), _quanh(15, -5.4, 0.25), _quanh(-15, 9.8, 0.25), _quanh(15, 9.8, 0.25), [-10.4, -6.2, 9.1, 9.35], [-6.0, -1.8, 9.1, 9.35], [1.8, 6.0, 9.1, 9.35], [6.2, 10.4, 9.1, 9.35], _quanh(-2.3, 10.3, 0.25), _quanh(2.3, 10.3, 0.25)],
    diem: [{ x: 0, z: 11.5, nhan: 'Vào sân bóng' }, { x: -6.4, z: 2, nhan: 'Sút phạt đền' }, { x: 6.4, z: 2, nhan: 'Sút phạt đền' }, { x: 0, z: -5.4, nhan: 'Ngồi xem bóng' },
      { x: 12.6, z: -6.6, nhan: 'Xem tỉ số' }, { x: -12.6, z: -6.4, nhan: 'Xem cúp của lớp' }],
    choDung: [{ x: -9.9, y: 0.1, z: 2, nhan: 'thủ môn' }, { x: 9.9, y: 0.1, z: 2, nhan: 'thủ môn' }, { x: -12.6, y: 1.22, z: -8.4, nhan: 'cúp' }],
    ngoi: GHE_KHAN_DAI(16, 4).map(([x, y, z]) => [x, y, _tron(z - 7.9)]),
    ve: (P, o) => sanBongCap3(P, o),
  },
  {
    ma: 'san-khau-cap-3', ten: 'Sân khấu của lớp cấp 3', nhom: 'cua-lop', cap: 3, rong: 18, sau: 13.5,
    chan: [...vien(-7.3, 7.3, -6.1, 2.8), [-8.2, -7.6, -5.5, -4.9], [7.6, 8.2, -5.5, -4.9], [-5.4, -1.4, 3.4, 4.0], [1.4, 5.4, 3.4, 4.0], [-5.4, -1.4, 5.2, 5.8], [1.4, 5.4, 5.2, 5.8], _quanh(-7.6, 5.4, 0.45), _quanh(7.6, 5.4, 0.45)],
    diem: [{ x: 0, z: 3.4, nhan: 'Lên sân khấu' }, { x: 0, z: 6.4, nhan: 'Ngồi xem biểu diễn' }],
    choDung: [{ x: 0, y: 1.08, z: -2.0, nhan: 'biểu diễn' }, { x: -2.6, y: 1.5, z: -4.6, nhan: 'đánh trống' }],
    ngoi: [3.7, 5.5].flatMap((z) => [-1, 1].flatMap((s) => [-1.2, 0, 1.2].map((dx) => [s * 3.4 + dx, 0.62, z]))),
    ve: (P, o) => sanKhauCap3(P, o),
  },
  {
    ma: 'ho-cau-cap-3', ten: 'Hồ câu của lớp cấp 3', nhom: 'cua-lop', cap: 3, rong: 28, sau: 26,
    nuoc: [[-11.5, 11.5, -11.5, 7.5]], // mặt nước: phố coi là cản, trừ các ô `loiDi`
    ...ghep([{ ma: 'ho-cau-cau-go', x: -3, z: 3.1 }, { ma: 'ho-cau-choi-cau', x: -8.6, z: -0.3, ry: Math.PI / 2 }, { ma: 'ho-cau-ben-thuyen', x: 6.5, z: 3.5 },
      { ma: 'ho-cau-quay-can', x: -8.6, z: 9.4 }, { ma: 'ho-cau-bang-ca-to', x: 10, z: 9.8 }], { chan: [_quanh(1.2, 9, 0.2), _quanh(12.6, 9, 0.2)] }),
    ve: (P, o) => hoCauCap3(P, o),
  },
)

// ════════════════════════════════════════════════════════════════════════════════════════════
// ĐỊA ĐIỂM ĐỢT 2 (26/12): chỗ ở cho thú biển · chim · thú nông trại · kỳ thú, và chỗ bày vật sưu tầm.
// Sáu công trình của lớp, mỗi cái ba cấp. Mỗi cấp ghép từ các KHỐI bằng datMon: một khối = { ten, ve(P, o, gon), chan, diem, choThu, choBay… }
// theo toạ độ riêng của khối; `lap` dời tất cả sang toạ độ công trình nên hộp cản, điểm đứng, chỗ thú luôn khớp với hình.
// Hộp cản của bể, chuồng, lồng là BỐN DẢI MỎNG quanh ô (không phải một hộp đặc) để chỗ thú bên trong nằm ngoài mọi hộp cản.
// ════════════════════════════════════════════════════════════════════════════════════════════
const _mc = new THREE.Color(), _mt = new THREE.Color()
const phaMau = (mau, voi, k) => '#' + _mc.set(mau).lerp(_mt.set(voi), k).getHexString()
const nhatM = (m, k = 0.4) => phaMau(m, '#fffdf5', k), toiM = (m, k = 0.25) => phaMau(m, '#1c1830', k)
const BANG = ['#eef8fc', '#cfe8f2', '#dff1f7'] // màu băng tuyết
// đặt các khối vào một công trình: ds = [{ k, x, z, ry, gon }] → hộp cản, điểm, chỗ thú… đã dời + hàm vẽ các khối
function lap(ds, rieng = {}) {
  const diemK = (ten, ghiKhoi) => [...ds.flatMap((g) => doiDiem(g.k[ten], g.x, g.z, g.ry || 0, ghiKhoi ? { khoi: g.k.ten } : {})), ...(rieng[ten] || [])]
  const hopK = (ten) => [...ds.flatMap((g) => doiHop(g.k[ten], g.x, g.z, g.ry || 0)), ...(rieng[ten] || [])]
  const ra = { khoi: ds.map((g) => ({ ten: g.k.ten, x: g.x, z: g.z, ry: g.ry || 0 })), chan: hopK('chan'), diem: diemK('diem') }
  for (const t of ['choThu', 'choBay', 'bui']) { const v = diemK(t, true); if (v.length) ra[t] = v }
  for (const t of ['nuoc', 'loiDi']) { const v = hopK(t); if (v.length) ra[t] = v }
  ra.veKhoi = (P, o) => { for (const g of ds) datMon(P, { ve: (Q, o2) => g.k.ve(Q, o2, g.gon || 0) }, g.x, g.z, o, g.ry || 0) }
  return ra
}
// một mục "công trình của lớp cấp N": nen(P, o) vẽ nền và phần riêng; rieng = hộp cản / điểm của phần riêng
function mucCap(ma, ten, cap, rong, sau, ds, nen, rieng = {}) {
  const { veKhoi, ...L } = lap(ds, rieng)
  return { ma, ten, nhom: 'cua-lop', cap, rong, sau, ...L, ve: (P, o) => { const o2 = { ...(o || {}), mau: mauLop(o) }; nen(P, o2); veKhoi(P, o2) } }
}

// ════════ THUỶ CUNG ════════
// bể kính: bệ đá, mặt nước thấp (thú nằm trên mặt nước nên nhìn thấy từ trên), vách kính thấp ba mặt, vách sau cao màu biển sâu có bong bóng, khung nhôm, đá, san hô, rong
function beKinh(P, o, gon, W = 6, Dd = 3.8, H = 2.2) {
  const hx = W / 2, hz = Dd / 2, yN = 0.8
  BOX(P, W + 0.5, 0.4, Dd + 0.5, 0, 0.2, 0, D[2]); BOX(P, W, yN - 0.4, Dd, 0, (yN + 0.4) / 2, 0, N[0]); BOX(P, W - 1.8, 0.02, Dd - 1.5, 0.2, yN + 0.012, 0.3, N[1])
  BOX(P, W + 0.16, H, 0.14, 0, 0.4 + H / 2, -hz, CT.xanhDam)
  if (!gon) { // viền sóng màu lớp trên đầu vách sau
    const m = Math.max(3, Math.round(W / 1.5)), song = []
    for (let i = 0; i <= m * 4; i++) { const t = i / (m * 4); song.push([-hx + t * W, 0.24 + 0.16 * Math.sin(t * m * Math.PI * 2 - Math.PI / 2)]) }
    DUN(P, [[-hx, 0], ...song, [hx, 0]], 0.2, 0, 0.4 + H, -hz, o.mau)
  }
  for (const s of [-1, 1]) BOX(P, 0.1, 0.5, Dd, s * hx, yN + 0.2, 0, KINH); BOX(P, W, 0.5, 0.1, 0, yN + 0.2, hz, KINH)
  for (const s of [-1, 1]) { BOX(P, 0.14, H, 0.14, s * (hx + 0.02), 0.4 + H / 2, hz, KL); if (!gon) BOX(P, 0.1, 0.1, Dd, s * hx, 0.4 + H, 0, KL) }
  BOX(P, W + 0.16, 0.1, 0.12, 0, 0.4 + H, hz, KL)
  BOX(P, 1.0, 0.7, 0.8, -hx + 0.9, yN + 0.3, -hz + 0.55, D[1], 0.4); NON(P, 0.3, 0.9, -hx + 1.9, yN, -hz + 0.5, CT.hong, 5); NON(P, 0.22, 0.6, -hx + 2.4, yN, -hz + 0.6, CT.cam, 5)
  for (let i = 0; i < (gon ? 2 : 4); i++) BOX(P, 0.1, 0.9 + (i % 2) * 0.4, 0.1, hx - 0.5 - i * 0.3, yN + 0.45 + (i % 2) * 0.2, -hz + 0.35 + (i % 2) * 0.2, LA[1])
  if (!gon) { BALL(P, 0.3, hx - 1.9, yN + 0.1, -hz + 0.6, CT.tim, 1.2, 0.7, 1); for (const [x, y, s] of [[-0.4, 1.9, 0.22], [0.1, 2.25, 0.16], [0.9, 1.7, 0.14]]) BOX(P, s, s, 0.04, x * hx / 3, y * H / 2.2, -hz + 0.09, N[2]) }
  BIEN_NGHIENG(P, hx - 0.6, hz + 0.75, 1.2, G[1], !!gon)
}
const K_BE = (W = 6, Dd = 3.8, H = 2.2, n = 2) => {
  const vua = _tron(Math.min((W - 0.4) / n, Dd - 0.5))
  return {
    ten: 'be-kinh', ve: (P, o, gon) => beKinh(P, o, gon, W, Dd, H),
    chan: [...vien(-W / 2 - 0.25, W / 2 + 0.25, -Dd / 2 - 0.25, Dd / 2 + 0.25, 0.4), _quanh(W / 2 - 0.6, Dd / 2 + 0.75, 0.2)],
    diem: [{ x: -0.6, z: _tron(Dd / 2 + 1.4), nhan: 'Xem bể kính' }],
    choThu: Array.from({ length: n }, (_, i) => ({ x: _tron((i - (n - 1) / 2) * (W - 0.4) / n), y: 0.83, z: 0.4, kieu: 'nuoc', vua })),
  }
}
// bờ băng (4,6 × 4,6): thềm băng hai bậc, chóp băng, vũng nước, lan can trước — cho chim cánh cụt, hải cẩu, rái cá
function boBang(P, o, gon) {
  BOX(P, 4.4, 0.3, 4.4, 0, 0.15, 0, BANG[2]); BOX(P, 2.6, 0.3, 1.9, 0.6, 0.33, 1.0, N[0])
  BOX(P, 4.0, 1.0, 1.6, 0, 0.8, -1.3, BANG[0], -0.06); BOX(P, 2.0, 0.8, 1.3, -0.9, 1.7, -1.4, BANG[1], 0.2); BOX(P, 1.2, 0.5, 1.1, -1.7, 0.55, 0.5, BANG[0], 0.3)
  NON(P, 0.45, 1.1, -0.9, 2.1, -1.5, BANG[1], 4)
  if (!gon) { HOPX(P, 0.8, 0.08, 1.3, 1.5, 0.92, -0.2, BANG[0], 0.62); BALL(P, 0.22, -0.3, 0.62, 1.8, CT.do) }
  for (const s of [-1, 1]) BOX(P, 0.12, 0.7, 0.12, s * 2.1, 0.65, 2.1, KL); BOX(P, 4.2, 0.08, 0.08, 0, 0.9, 2.1, CT.xanh)
}
const K_BANG = { ten: 'bo-bang', ve: boBang, chan: vien(-2.3, 2.3, -2.3, 2.3, 0.35), diem: [{ x: 0, z: 3.1, nhan: 'Xem bờ băng' }],
  choThu: [{ x: 1.0, y: 1.31, z: -1.3, kieu: 'bo', vua: 1.7 }, { x: -1.7, y: 0.81, z: 0.5, kieu: 'bo', vua: 1.0 }, { x: 0.6, y: 0.49, z: 1.0, kieu: 'nuoc', vua: 1.7 }] }
// bể chạm: bồn đá tròn thấp cho thú biển nhỏ (tôm hùm, ốc mượn hồn, cá hề, cá ngựa)
function beCham(P, o, gon) {
  CYL(P, 1.9, 2.0, 0.7, 0, 0.35, 0, D[3], 8); DIA(P, 1.65, 0, 0.71, 0, N[2], 8)
  BOX(P, 0.7, 0.3, 0.6, -0.6, 0.78, -0.7, D[1], 0.5); NON(P, 0.2, 0.5, 0.7, 0.71, -0.8, CT.cam, 5)
  if (!gon) { DUN(P, SAO(0.3), 0.08, 0.9, 0.76, 0.7, CT.do, 0, true); BALL(P, 0.2, -1.0, 0.75, 0.5, CT.hong, 1, 0.5, 1) }
}
const K_CHAM = { ten: 'be-cham', ve: beCham, chan: vien(-2.0, 2.0, -2.0, 2.0, 0.42), diem: [{ x: 0, z: 2.9, nhan: 'Chạm thú biển nhỏ' }],
  choThu: [{ x: 0.2, y: 0.72, z: 0.1, kieu: 'nuoc', vua: 1.2 }, { x: -0.6, y: 0.94, z: -0.7, kieu: 'bo', vua: 0.7 }] }
// sảnh thuỷ cung: nhà kính thấp mái lượn sóng màu lớp, cửa giữa, biển trống, đuôi cá voi trên nóc
const DUOI_CA = (s = 1) => [[-0.22, 0], [0.22, 0], [0.16, 0.9], [1.1, 1.5], [0.9, 1.75], [0, 1.35], [-0.9, 1.75], [-1.1, 1.5], [-0.16, 0.9]].map(([x, y]) => [x * s, y * s])
function sanhThuyCung(P, o, gon, W = 7) {
  const mau = o.mau, hx = W / 2, n = Math.round(W / 2.4), song = []
  BOX(P, W, 3.0, 2.6, 0, 1.5, 0, '#eaf4fb'); BOX(P, W + 0.3, 0.3, 2.9, 0, 0.15, 0, D[2])
  for (let i = 0; i <= n * 4; i++) { const t = i / (n * 4); song.push([-hx - 0.2 + t * (W + 0.4), 0.5 + 0.38 * Math.sin(t * n * Math.PI * 2 - Math.PI / 2)]) }
  DUN(P, [[-hx - 0.2, 0], ...song, [hx + 0.2, 0]], 2.9, 0, 3.0, 0, mau)
  BOX(P, 1.6, 2.1, 0.1, 0, 1.2, 1.32, CT.xanhDam); BOX(P, 0.08, 2.1, 0.12, 0, 1.2, 1.34, KEM)
  for (const s of [-1, 1]) BOX(P, (W - 3) / 2, 1.3, 0.08, s * (hx / 2 + 0.6), 1.5, 1.32, KINH)
  BIEN(P, 2.6, 0.56, 0, 2.62, 1.36, G[1], KEM, 0.1)
  DUN(P, DUOI_CA(1), 0.3, 0, 3.4 + 0.38 * Math.sin(n * Math.PI - Math.PI / 2), 0, toiM(mau, 0.2))
}
const K_SANH_TC = (W = 7) => ({ ten: 'sanh-thuy-cung', ve: (P, o, gon) => sanhThuyCung(P, o, gon, W), chan: [[-W / 2 - 0.15, W / 2 + 0.15, -1.45, 1.45]], diem: [{ x: 0, z: 2.3, nhan: 'Vào thuỷ cung' }] })
function COT_DUOI_CA(P, o, x, z) { BOX(P, 0.24, 2.6, 0.24, x, 1.3, z, KEM); BOX(P, 0.6, 0.3, 0.6, x, 0.15, z, D[2]); DUN(P, DUOI_CA(0.75), 0.22, x, 2.6, z, o.mau) }
function congSong(P, o, z, w = 6) {
  for (const s of [-1, 1]) { BOX(P, 0.5, 3.6, 0.5, s * w / 2, 1.8, z, KEM); for (const y of [1.0, 2.6]) BOX(P, 0.58, 0.4, 0.58, s * w / 2, y, z, o.mau); BALL(P, 0.34, s * w / 2, 3.85, z, N[2]) }
  BIEN(P, w + 0.2, 0.8, 0, 3.4, z, CT.xanhDam, KEM, 0.24); DUN(P, DUOI_CA(0.8), 0.24, 0, 3.8, z, o.mau)
}
const NEN_TC = '#cfe6f2'

// ════════ VƯỜN CHIM ════════
// cây đậu trong lồng: thân khô, ba cành vươn ra, chùm lá trên ngọn; _CANH = [dx, cao gốc cành, cao đầu cành, dz]
const _CANH = [[1.6, 1.9, 2.4, 0.5], [-1.2, 1.4, 1.8, 0.8], [0.3, 2.4, 2.9, -1.1]]
function CAY_DAU(P, x, z, s = 1) {
  CYL(P, 0.14 * s, 0.22 * s, 2.6 * s, x, 0.3 + 1.3 * s, z, G[0], 5)
  for (const [dx, h0, h1, dz] of _CANH) THANH(P, [x, 0.3 + h0 * s, z], [x + dx * s, 0.3 + h1 * s, z + dz * s], 0.12 * s, G[0])
  BALL(P, 0.55 * s, x, 0.3 + 2.95 * s, z, LA[1], 1.2, 0.7, 1.2)
}
const DAU_CAY = (x, z, s = 1) => _CANH.map(([dx, , h1, dz]) => ({ x: _tron(x + dx * s), y: _tron(0.37 + h1 * s), z: _tron(z + dz * s), kieu: 'dau', vua: 0.8 }))
const cayLong = (W, Dd) => (W >= 9 ? [[-W * 0.2, -Dd * 0.15, 1.35], [W * 0.225, -Dd * 0.225, 1]] : [[-W * 0.175, -Dd * 0.15, 1]])
// lồng lưới vòm: bờ gạch thấp, sườn vòm ngang + dây dọc (lưới thưa để nhìn thấy chim), khung cửa mặt trước, cây đậu, chậu tắm, máng ăn
function longLuoi(P, o, gon, W = 7, Dd = 6, H = 4.4) {
  const hx = W / 2, hz = Dd / 2, yV = 1.3, sy = (H - yV) / hx, n = gon ? 3 : Math.max(4, Math.round(Dd / 1.6) + 1)
  BOX(P, W + 0.3, 0.3, Dd + 0.3, 0, 0.15, 0, D[2]); BOX(P, W - 0.2, 0.06, Dd - 0.2, 0, 0.33, 0, CO[1])
  for (let i = 0; i < n; i++) { const z = -hz + Dd * i / (n - 1); CUNG(P, hx, 0.07, 0, yV, z, CT.longVang, gon ? 6 : 8, 0, sy); for (const s of [-1, 1]) BOX(P, 0.1, yV - 0.3, 0.1, s * hx, (yV + 0.3) / 2, z, CT.longVang) }
  for (const a of gon ? [0.5, 1.5708, 2.64] : [0.35, 0.96, 1.5708, 2.18, 2.79]) BOX(P, 0.06, 0.06, Dd, Math.cos(a) * hx, yV + Math.sin(a) * hx * sy, 0, CT.longVang)
  for (const s of [-1, 1]) BOX(P, 0.06, 0.06, Dd, s * hx, yV - 0.5, 0, CT.longVang)
  for (const s of [-1, 1]) BOX(P, 0.16, 2.3, 0.16, s * 0.7, 1.45, hz, G[1]); BOX(P, 1.7, 0.2, 0.22, 0, 2.6, hz, G[1])
  for (const [x, z, s] of cayLong(W, Dd)) CAY_DAU(P, x, z, s)
  CYL(P, 0.55, 0.4, 0.22, hx * 0.5, 0.47, hz * 0.4, D[3], 7); DIA(P, 0.45, hx * 0.5, 0.59, hz * 0.4, N[0], 7)
  if (gon) return
  BOX(P, 0.08, 1.1, 0.08, hx * 0.72, 0.9, -hz * 0.05, G[0]); BOX(P, 0.8, 0.06, 0.6, hx * 0.72, 1.46, -hz * 0.05, G[3]); BOX(P, 0.4, 0.1, 0.3, hx * 0.72, 1.52, -hz * 0.05, CT.rom)
  BALL(P, 0.45, -hx * 0.7, 0.65, -hz * 0.7, LA[2], 1.2, 0.8, 1)
}
const K_LONG = (W = 7, Dd = 6, H = 4.4) => {
  const hx = W / 2, hz = Dd / 2
  return {
    ten: 'long-luoi', ve: (P, o, gon) => longLuoi(P, o, gon, W, Dd, H), chan: vien(-hx - 0.15, hx + 0.15, -hz - 0.15, hz + 0.15, 0.3), diem: [{ x: 0, z: _tron(hz + 1.3), nhan: 'Xem lồng chim' }],
    choThu: [...cayLong(W, Dd).flatMap(([x, z, s]) => DAU_CAY(x, z, s)), { x: _tron(hx * 0.5), y: 0.6, z: _tron(hz * 0.4), kieu: 'nuoc', vua: 0.7 }, { x: _tron(-hx * 0.45), y: 0.37, z: _tron(hz * 0.55), kieu: 'bo', vua: 1.5 }],
  }
}
// hồ chim (6,6 × 6,6): bãi cát, hồ nông lệch về góc sau trái, đảo lau, đá, lá súng — cho thiên nga, hồng hạc, cò
function hoChim(P, o, gon) {
  CYL(P, 3.2, 3.3, 0.2, 0, 0.1, 0, MAU.cat, 10); DIA(P, 2.5, -0.3, 0.21, -0.3, N[0], 10); DIA(P, 1.6, -0.2, 0.22, -0.4, N[1], 8)
  CYL(P, 0.8, 0.95, 0.3, -1.3, 0.3, -1.2, CO[2], 6); for (let i = 0; i < 4; i++) BOX(P, 0.09, 1.0 + (i % 2) * 0.4, 0.09, -1.7 + i * 0.2, 0.9 + (i % 2) * 0.2, -1.55 + (i % 2) * 0.2, LA[0])
  BOX(P, 0.9, 0.4, 0.7, 1.3, 0.35, -2.1, D[1], 0.5)
  if (gon) return
  for (const [x, z] of [[0.9, 1.2], [-1.2, 1.5], [1.3, -0.7]]) DIA(P, 0.34, x, 0.23, z, LA[2], 6); BALL(P, 0.13, 0.9, 0.3, 1.2, CT.hong)
  for (let i = 0; i < 3; i++) BOX(P, 0.09, 0.9 + i * 0.2, 0.09, 2.5 + (i % 2) * 0.2, 0.6 + i * 0.1, -1.0 + i * 0.25, LA[1])
}
const K_HO = { ten: 'ho-chim', ve: hoChim, chan: [], nuoc: [[-2.4, 1.8, -2.4, 1.8]], diem: [{ x: 0, z: 3.7, nhan: 'Xem hồ chim' }],
  choThu: [{ x: 0.2, y: 0.23, z: 0.5, kieu: 'nuoc', vua: 1.5 }, { x: -1.6, y: 0.23, z: 0.8, kieu: 'nuoc', vua: 1.2 }, { x: 2.0, y: 0.2, z: 1.9, kieu: 'bo', vua: 1.1 }, { x: 2.6, y: 0.2, z: 0.2, kieu: 'bo', vua: 1.0 }, { x: -1.3, y: 0.46, z: -1.2, kieu: 'bo', vua: 0.9 }] }
// trụ cho chim lớn: thân cây khô cao, tổ trên một nhánh vươn ra, cành đậu thấp hơn; chỗ `bay` lơ lửng phía trước
function truDaiBang(P, o, gon) {
  BOX(P, 1.0, 0.3, 1.0, 0, 0.15, 0, D[2]); CYL(P, 0.16, 0.26, 5.2, 0, 2.9, 0, G[0], 6)
  THANH(P, [0, 4.9, 0], [1.2, 5.5, 0], 0.16, G[0]); CYL(P, 0.7, 0.45, 0.3, 1.25, 5.7, 0, CT.rom, 7); DIA(P, 0.55, 1.25, 5.86, 0, CT.romDam, 7)
  THANH(P, [0, 3.6, 0], [-1.2, 4.1, 0.3], 0.13, G[0]); if (!gon) THANH(P, [0, 4.3, 0], [-0.4, 4.9, -0.9], 0.1, G[0])
}
const K_TRU = { ten: 'tru-chim-lon', ve: truDaiBang, chan: [_quanh(0, 0, 0.5)], diem: [{ x: 0, z: 1.7, nhan: 'Xem chim trên trụ' }],
  choThu: [{ x: 1.25, y: 5.87, z: 0, kieu: 'dau', vua: 1.0 }, { x: -1.2, y: 4.17, z: 0.3, kieu: 'dau', vua: 0.7 }, { x: 0.4, y: 7.6, z: 1.2, kieu: 'bay', vua: 2.0 }] }
// cổng vườn chim: hai cột gỗ đội nhà chim, biển trống, dây lông vũ màu lớp
function congChim(P, o, z, w = 5) {
  for (const s of [-1, 1]) { BOX(P, 0.3, 3.4, 0.3, s * w / 2, 1.7, z, G[1]); BOX(P, 0.8, 0.7, 0.7, s * w / 2, 3.75, z, s > 0 ? o.mau : KEM); HIP(P, 1.2, 0.5, 1.1, s * w / 2, 4.1, z, CT.ngoi); BOX(P, 0.24, 0.24, 0.06, s * w / 2, 3.78, z + 0.36, CT.toi) }
  BIEN(P, w - 0.6, 0.7, 0, 3.0, z, G[0], KEM, 0.12)
  for (let i = 0; i < 5; i++) DUN(P, [[-0.14, 0], [0.14, 0], [0.05, -0.6], [-0.05, -0.6]], 0.04, -w / 2 + 0.8 + i * (w - 1.6) / 4, 2.6, z + 0.04, i % 2 ? KEM : o.mau)
}

// ════════ KHU KHỦNG LONG ════════
// rào gỗ tròn to: cọc cách nhau ~buoc, `thanh` thanh ngang
function RAO_GO(P, x0, x1, z0, z1, buoc = 3, thanh = 2) {
  const nx = Math.max(1, Math.round((x1 - x0) / buoc)), nz = Math.max(1, Math.round((z1 - z0) / buoc))
  for (let i = 0; i <= nx; i++) for (const z of [z0, z1]) CYL(P, 0.2, 0.24, 1.5, x0 + (x1 - x0) * i / nx, 0.75, z, G[0], 5)
  for (let i = 1; i < nz; i++) for (const x of [x0, x1]) CYL(P, 0.2, 0.24, 1.5, x, 0.75, z0 + (z1 - z0) * i / nz, G[0], 5)
  for (let j = 0; j < thanh; j++) { const y = thanh === 1 ? 0.95 : 0.6 + j * 0.6; for (const z of [z0, z1]) BOX(P, x1 - x0, 0.16, 0.16, (x0 + x1) / 2, y, z, G[2]); for (const x of [x0, x1]) BOX(P, 0.16, 0.16, z1 - z0, x, y, (z0 + z1) / 2, G[2]) }
}
// cây dương xỉ cổ: thân sần + chùm lá xoè rủ
function DUONG_XI(P, x, z, s = 1, n = 5) { CYL(P, 0.22 * s, 0.3 * s, 1.6 * s, x, 0.8 * s, z, G[0], 5); for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n; HOPX(P, 0.4 * s, 0.08, 1.5 * s, x + Math.sin(a) * 0.65 * s, 1.75 * s, z + Math.cos(a) * 0.65 * s, i % 2 ? LA[0] : LA[1], 0.45, 0, a) } }
const DA_LUA = '#6b5a52'
// bãi thả kỳ thú (9 × 8, rào ở ±4,3 × ±3,8), giữa bãi để trống cho con dài hơn 4 m, cao 3,4 m; kieu: 'rung' | 'dam' | 'bang' | 'nui-lua'
function baiKyThu(P, o, gon, kieu = 'rung') {
  BOX(P, 8.9, 0.08, 7.9, 0, 0.04, 0, { rung: '#9fcf7a', dam: '#b7c98a', bang: '#e8f3f7', 'nui-lua': '#c2ad92' }[kieu])
  RAO_GO(P, -4.3, 4.3, -3.8, 3.8, gon ? 4.4 : 3, gon ? 1 : 2)
  BIEN_NGHIENG(P, 2.6, 4.25, 1.5, G[1], !!gon)
  if (kieu === 'rung') {
    DUONG_XI(P, -3.4, -2.9, 1.15, gon ? 4 : 6); DUONG_XI(P, 3.4, -2.9, 1.0, 4); BOX(P, 1.4, 1.0, 1.1, -3.4, 0.5, 2.8, D[1], 0.4)
    if (!gon) { CYL(P, 0.7, 0.55, 0.25, 3.4, 0.2, 2.9, CT.rom, 7); for (const [dx, dz] of [[-0.2, 0], [0.25, 0.1], [0, -0.25]]) BALL(P, 0.24, 3.4 + dx, 0.5, 2.9 + dz, KEM, 1, 1.3, 1); DUONG_XI(P, 0.6, -3.3, 0.8, 4) }
  } else if (kieu === 'dam') {
    DIA(P, 2.6, 0.4, 0.09, 0.3, N[0], 9); DIA(P, 1.6, 0.6, 0.1, 0.4, N[1], 7)
    for (const [x, z, h] of [[-3.6, -3.1, 2.2], [-3.0, -3.3, 1.6], [3.6, -3.1, 1.9]]) { CYL(P, 0.1, 0.13, h, x, h / 2, z, LA[0], 4); NON(P, 0.26, 0.5, x, h, z, LA[2], 4) }
    BOX(P, 1.2, 0.6, 1.0, 3.5, 0.3, 2.9, D[0], 0.6)
    if (!gon) for (let i = 0; i < 3; i++) CUNG(P, 0.7 - i * 0.1, 0.08, -3.5 + i * 0.45, 0.1, 2.7 + i * 0.25, KEM, 4, 0.5)
  } else if (kieu === 'bang') {
    DIA(P, 2.4, 0, 0.09, 0.2, KEM, 8)
    BOX(P, 1.8, 1.4, 1.3, -3.2, 0.7, -2.9, BANG[1], 0.3); BOX(P, 1.0, 2.2, 0.9, -3.6, 1.1, -1.7, BANG[0], -0.2); NON(P, 0.5, 1.2, 3.5, 0.08, -3.1, BANG[1], 4)
    CYL(P, 0.14, 0.2, 1.4, 3.5, 0.7, 2.9, G[0], 5); NON(P, 0.8, 1.2, 3.5, 1.1, 2.9, '#7fb28a', 5); NON(P, 0.6, 1.0, 3.5, 1.9, 2.9, KEM, 5)
    if (!gon) BOX(P, 1.1, 0.5, 0.9, -3.4, 0.25, 2.9, BANG[0], 0.5)
  } else {
    CYL(P, 0.6, 1.5, 1.9, -3.0, 0.95, -2.6, DA_LUA, 7); DIA(P, 0.5, -3.0, 1.91, -2.6, CT.cam, 7); if (!gon) BALL(P, 0.3, -3.0, 2.2, -2.6, CT.canhBao)
    for (const [x, z, ry] of [[2.4, -3.2, 0.4], [3.5, 2.2, 1.2], [-3.3, 2.4, -0.5]]) BOX(P, 1.6, 0.03, 0.22, x, 0.095, z, CT.cam, ry)
    BOX(P, 1.3, 0.9, 1.1, 3.5, 0.45, -2.8, DA_LUA, 0.5); if (!gon) BOX(P, 0.8, 0.5, 0.7, -3.5, 0.25, 3.1, '#857268', 0.3)
  }
}
const K_BAI = (kieu) => ({ ten: 'bai-' + kieu, ve: (P, o, gon) => baiKyThu(P, o, gon, kieu), chan: [...vien(-4.5, 4.5, -4.0, 4.0, 0.4), _quanh(2.6, 4.25, 0.2)], diem: [{ x: 0, z: 5.1, nhan: 'Xem kỳ thú' }],
  choThu: [{ x: -0.9, y: 0.1, z: 0, kieu: 'bo', vua: 4.4, cao: 3.6 }, { x: 2.8, y: 0.1, z: 0.6, kieu: 'bo', vua: 2.8, cao: 2.4 }] })
// dấu chân ba ngón in trên lối đi (48 tam giác) · khúc xương to nằm trên đất (60 tam giác)
function DAU_CHAN(P, x, z, ry = 0, s = 1) { DAT(P, (Q) => { BOX(Q, 0.5, 0.03, 0.5, 0, 0.1, 0, CT.datDam); for (const [dx, a] of [[-0.3, 0.5], [0, 0], [0.3, -0.5]]) BOX(Q, 0.2, 0.03, 0.5, dx * 1.2, 0.1, 0.5, CT.datDam, a) }, x, z, ry, s) }
function XUONG_TO(P, x, z, ry = 0, L = 2.4) { const X0 = '#f2ead6'; DAT(P, (Q) => { TRUN(Q, 0.16, L, 0, 0.3, 0, X0, 6, 'x'); for (const sx of [-1, 1]) for (const sz of [-1, 1]) BOX(Q, 0.36, 0.34, 0.34, sx * L / 2, 0.3, sz * 0.2, X0, 0.5) }, x, z, ry) }
// cổng khu khủng long: hai chiếc ngà cong chụm đầu, biển trống treo giữa, dây cờ màu lớp
function congNga(P, o) {
  for (const s of [-1, 1]) { BOX(P, 1.3, 0.5, 1.3, s * 2.6, 0.25, 0, D[1]); THANH(P, [s * 2.6, 0.4, 0], [s * 2.9, 2.4, 0], 0.5, KEM); THANH(P, [s * 2.9, 2.3, 0], [s * 2.2, 4.2, 0], 0.4, KEM); THANH(P, [s * 2.25, 4.1, 0], [s * 0.7, 5.2, 0], 0.28, KEM); BOX(P, 0.07, 1.0, 0.07, s * 1.3, 4.25, 0, G[4]) }
  BIEN(P, 3.2, 0.9, 0, 3.3, 0, G[0], KEM, 0.16)
  for (let i = 0; i < 4; i++) DUN(P, [[-0.26, 0], [0.26, 0], [0, -0.5]], 0.04, -1.2 + i * 0.8, 2.85, 0.06, i % 2 ? KEM : o.mau)
}
const K_CONG_NGA = { ten: 'cong-nga', ve: congNga, chan: [_quanh(-2.6, 0, 0.7), _quanh(2.6, 0, 0.7)], diem: [{ x: 0, z: 1.6, nhan: 'Vào khu khủng long' }] }
// đài mây: mỏm đá cao có mây vờn quanh đỉnh — chỗ cho loài bay (cá voi mây, thằn lằn bay) lơ lửng phía trước
function daiMay(P, o, gon) {
  BOX(P, 2.6, 1.6, 2.4, 0, 0.8, 0, D[1], 0.3); BOX(P, 1.8, 1.8, 1.7, 0.2, 2.4, -0.1, D[2], -0.2); BOX(P, 1.1, 1.6, 1.0, 0, 4.0, 0, D[1], 0.5); BOX(P, 1.4, 0.14, 1.0, 0.3, 3.35, 0.3, LA[2], -0.2)
  for (const [x, y, z, s] of gon ? [[0.9, 5.3, 0.3, 1.1], [-0.8, 5.0, -0.2, 0.9]] : [[0.9, 5.3, 0.3, 1.1], [-0.8, 5.0, -0.2, 0.9], [0.1, 5.7, -0.6, 0.8], [-0.3, 5.2, 0.8, 0.7]]) BALL(P, s, x, y, z, KEM, 1.3, 0.6, 1)
}
const K_MAY = { ten: 'dai-may', ve: daiMay, chan: [_quanh(0, 0, 1.6)], diem: [{ x: 0, z: 3.0, nhan: 'Ngắm loài bay' }],
  choThu: [{ x: 0, y: 6.4, z: 2.4, kieu: 'bay', vua: 4.5 }, { x: -2.6, y: 5.0, z: 0.6, kieu: 'bay', vua: 2.4 }] }

// ════════ BẢO TÀNG SƯU TẦM ════════
const NEM = ['#b7e4c7', '#ffd6a5', '#cdb4f6', '#ffe08a', '#a8dadc', '#ffc2d1']
// bàn bày n ô: bệ gỗ, mặt bàn, mỗi ô một tấm nệm màu (vật sưu tầm nằm gọn trong hộp 0,8), biển tên nhỏ để trống ở mặt trước
function banBay(P, o, gon, n = 4, k = 0) {
  const W = n * 0.95 + 0.25
  BOX(P, W - 0.3, 0.75, 0.7, 0, 0.375, 0, G[2]); BOX(P, W, 0.12, 1.1, 0, 0.81, 0, G[4])
  for (let i = 0; i < n; i++) BOX(P, 0.8, 0.03, 0.8, (i - (n - 1) / 2) * 0.95, 0.885, -0.05, NEM[(i + k) % NEM.length])
  if (!gon) BOX(P, W * 0.5, 0.2, 0.04, 0, 0.5, 0.37, KEM)
}
const K_BAN = (n = 4, k = 0) => { const hw = _tron((n * 0.95 + 0.25) / 2); return { ten: 'ban-bay', ve: (P, o, gon) => banBay(P, o, gon, n, k), chan: [[-hw, hw, -0.55, 0.55]], diem: [{ x: 0, z: 1.5, nhan: 'Xem đồ sưu tầm' }],
  choBay: Array.from({ length: n }, (_, i) => ({ x: _tron((i - (n - 1) / 2) * 0.95), y: 0.9, z: -0.05 })) } }
// sảnh bảo tàng: bậc thềm, hàng cột, trán tường tam giác màu lớp, kính lúp trên trán tường, biển trống, hai bệ đá quý hai bên
function sanhBaoTang(P, o, gon, W = 8) {
  const mau = o.mau, hx = W / 2, nc = Math.round(W / 2)
  BOX(P, W + 1.0, 0.25, 3.6, 0, 0.125, 0.3, D[3]); BOX(P, W + 0.4, 0.25, 3.0, 0, 0.375, 0.1, D[2]); BOX(P, W - 0.6, 3.0, 2.0, 0, 2.0, -0.4, '#f4ecd8')
  for (let i = 0; i <= nc; i++) { const x = -hx + 0.4 + (W - 0.8) * i / nc; if (Math.abs(x) < 0.5) continue; CYL(P, 0.2, 0.24, 3.0, x, 2.0, 0.95, KEM, 6) }
  BOX(P, W + 0.2, 0.45, 2.9, 0, 3.72, 0.05, KEM); GABLE(P, W + 0.4, 1.3, 2.9, 0, 3.95, 0.05, mau)
  BIEN(P, 3.0, 0.36, 0, 3.72, 1.52, G[1], KEM, 0.06); BOX(P, 1.3, 2.2, 0.1, 0, 1.6, 0.62, CT.toi)
  VONG(P, 0.34, 0.07, 0.1, 4.5, 1.56, VANG, 8, true); TRUN(P, 0.3, 0.04, 0.1, 4.5, 1.53, KINH, 8, 'z'); THANH(P, [-0.14, 4.26, 1.56], [-0.46, 3.98, 1.56], 0.09, G[0])
  for (const s of [-1, 1]) { BOX(P, 0.8, 0.9, 0.8, s * (hx + 0.1), 0.95, 1.6, D[2]); BALL(P, 0.3, s * (hx + 0.1), 1.72, 1.6, s > 0 ? mau : VANG, 1, 1.25, 1) }
}
const K_SANH_BT = (W = 8) => ({ ten: 'sanh-bao-tang', ve: (P, o, gon) => sanhBaoTang(P, o, gon, W), chan: [[-W / 2 - 0.6, W / 2 + 0.6, -1.5, 2.1]], diem: [{ x: 0, z: 3.0, nhan: 'Vào bảo tàng' }] })
// vật trưng bày giữa sân: 0 = cụm pha lê trên bệ tròn · 1 = bộ xương khủng long nhỏ trên bệ dài
function vatGiuaSan(P, o, gon, kieu = 0) {
  if (!kieu) { CYL(P, 0.8, 0.9, 0.5, 0, 0.25, 0, D[3], 7); NON(P, 0.3, 1.5, 0, 0.5, 0, o.mau, 5); NON(P, 0.2, 1.0, 0.36, 0.5, 0.1, nhatM(o.mau, 0.4), 5); NON(P, 0.18, 0.8, -0.3, 0.5, -0.15, CT.timNhat, 5); return }
  BOX(P, 5.0, 0.6, 2.2, 0, 0.3, 0, D[3]); BOX(P, 1.6, 0.3, 0.05, 0, 0.3, 1.11, KEM); const X0 = '#f2ead6'
  DAT(P, (Q) => {
    THANH(Q, [-1.6, 0.9, 0], [-0.7, 1.5, 0], 0.12, X0); THANH(Q, [-0.7, 1.5, 0], [0.5, 1.6, 0], 0.16, X0); THANH(Q, [0.5, 1.6, 0], [1.1, 2.3, 0], 0.13, X0); BOX(Q, 0.6, 0.34, 0.36, 1.4, 2.4, 0, X0); BOX(Q, 0.4, 0.1, 0.3, 1.5, 2.2, 0, X0)
    for (let i = 0; i < 3; i++) VONG(Q, 0.34 - i * 0.03, 0.045, -0.4 + i * 0.4, 1.3, 0, X0, 6, true, Math.PI / 2)
    for (const s of [-1, 1]) { THANH(Q, [-0.5, 1.4, s * 0.3], [-0.6, 0.4, s * 0.36], 0.1, X0); THANH(Q, [0.4, 1.5, s * 0.28], [0.5, 0.4, s * 0.34], 0.09, X0) }
  }, 0, 0, 0, 1.5)
}
const K_VAT = (kieu) => ({ ten: kieu ? 'bo-xuong' : 'cum-pha-le', ve: (P, o, gon) => vatGiuaSan(P, o, gon, kieu), chan: [kieu ? [-2.6, 2.6, -1.2, 1.2] : _quanh(0, 0, 0.9)], diem: [{ x: 0, z: kieu ? 2.2 : 1.8, nhan: kieu ? 'Xem bộ xương' : 'Xem cụm pha lê' }] })
// góc sưu tầm (cấp 1): bảng lớn trống có mái che màu lớp, kính lúp trên nóc
function bangSuuTam(P, o) {
  for (const s of [-1, 1]) BOX(P, 0.2, 2.9, 0.2, s * 2.9, 1.45, 0, G[0]); BIEN(P, 6.0, 1.7, 0, 1.9, 0.02, G[2], KEM, 0.16)
  HOPX(P, 6.6, 0.1, 1.1, 0, 3.0, 0.25, o.mau, 0.35); VONG(P, 0.36, 0.07, 0.1, 3.75, 0, VANG, 8, true); TRUN(P, 0.32, 0.04, 0.1, 3.75, 0, KINH, 8, 'z'); THANH(P, [-0.16, 3.5, 0], [-0.5, 3.18, 0], 0.09, G[0])
}
const K_BANG_ST = { ten: 'bang-suu-tam', ve: bangSuuTam, chan: [[-3.1, 3.1, -0.25, 0.3]], diem: [] }

// ════════ CHỢ PHIÊN ════════
// sạp mái bạt: quầy gỗ để lộ thiên phía trước, bốn cọc, mái bạt sọc che phía sau quầy, biển trống treo dưới mép mái;
//   hàng bày theo kieu: 0 rau quả · 1 vải · 2 gốm · 3 đồ chơi · 4 bánh. Màu bạt: o.mau (hoặc truyền riêng).
function sapBat(P, o, gon, kieu = 0, bat = null) {
  const mau = bat || o.mau, y = 1.0, z = 0.5
  BOX(P, 2.8, 0.9, 1.0, 0, 0.45, z, G[3]); BOX(P, 3.0, 0.1, 1.2, 0, 0.95, z, G[1])
  for (const s of [-1, 1]) { BOX(P, 0.12, 3.0, 0.12, s * 1.45, 1.5, -1.0, G[0]); BOX(P, 0.12, 2.6, 0.12, s * 1.45, 1.3, -0.05, G[0]) }
  const ns = gon ? 2 : 4; for (let i = 0; i < ns; i++) HOPX(P, 3.3 / ns, 0.08, 1.5, -1.65 + 3.3 / ns * (i + 0.5), 2.86, -0.5, i % 2 ? KEM : mau, 0.28)
  BOX(P, 1.2, 0.34, 0.06, 0, 2.32, 0.2, KEM)
  if (kieu === 0) for (const [x, c] of [[-0.9, CT.do], [0, CT.cam], [0.9, LA[1]]]) { BOX(P, 0.75, 0.22, 0.7, x, y + 0.11, z, G[4]); BOX(P, 0.55, 0.2, 0.5, x, y + 0.3, z, c, 0.3) }
  else if (kieu === 1) { for (const [x, c] of [[-0.9, CT.hong], [-0.4, CT.xanh], [0.1, CT.canhBao]]) TRUN(P, 0.16, 0.95, x, y + 0.16, z, c, 5, 'z'); BOX(P, 0.7, 0.3, 0.7, 0.9, y + 0.15, z, CT.tim); BOX(P, 0.7, 0.12, 0.7, 0.9, y + 0.36, z, KEM) }
  else if (kieu === 2) { for (const [x, r, h, c] of [[-0.9, 0.3, 0.55, CT.ngoi], [-0.1, 0.24, 0.4, '#c98b5e'], [0.6, 0.34, 0.65, CT.datDam]]) CYL(P, r * 0.6, r, h, x, y + h / 2, z, c, 6); BOX(P, 0.4, 0.14, 0.4, 1.15, y + 0.07, z, KEM) }
  else if (kieu === 3) { BALL(P, 0.24, -0.9, y + 0.24, z, CT.do); BOX(P, 0.5, 0.5, 0.5, -0.2, y + 0.25, z, CT.canhBao, 0.4); NON(P, 0.26, 0.6, 0.55, y, z, CT.xanh, 5); BOX(P, 0.06, 0.9, 0.06, 1.1, y + 0.45, z, G[0]); HOPX(P, 0.5, 0.5, 0.05, 1.1, y + 0.9, z, CT.hong, 0, 0.78) }
  else { BOX(P, 2.2, 0.08, 0.8, 0, y + 0.04, z, KEM); for (let i = 0; i < 4; i++) BOX(P, 0.36, 0.2, 0.5, -0.8 + i * 0.54, y + 0.18, z, i % 2 ? '#e9b872' : '#c98b5e') }
}
const K_SAP = (kieu, bat = null) => ({ ten: 'sap-' + ['rau-qua', 'vai', 'gom', 'do-choi', 'banh'][kieu], ve: (P, o, gon) => sapBat(P, o, gon, kieu, bat), chan: [[-1.55, 1.55, -1.1, 1.15]], diem: [{ x: 0, z: 2.0, nhan: 'Mua ở sạp' }] })
// cổng chợ: hai cột tre treo đèn lồng, biển trống (bien = false thì chỉ còn dây cờ), dây cờ đuôi nheo
function congCho(P, o, z, w = 6, bien = true) {
  for (const s of [-1, 1]) { CYL(P, 0.14, 0.18, 4.4, s * w / 2, 2.2, z, '#d9b36a', 5); CYL(P, 0.28, 0.2, 0.5, s * w / 2 - s * 0.45, 3.2, z, CT.do, 6); BOX(P, 0.5, 0.06, 0.06, s * w / 2 - s * 0.25, 3.55, z, G[0]) }
  if (bien) BIEN(P, w - 0.6, 0.8, 0, 4.0, z, G[1], KEM, 0.14)
  const n = Math.max(5, Math.round(w / 1.1)); for (let i = 0; i < n; i++) DUN(P, [[-0.26, 0], [0.26, 0], [0, -0.5]], 0.04, -w / 2 + 0.8 + i * (w - 1.6) / (n - 1), bien ? 3.55 : 4.2 - 0.5 * Math.sin((i + 0.5) / n * Math.PI), z + 0.05, i % 2 ? o.mau : T[(i * 3) % T.length])
}
// cột đèn lồng giữa chợ: cột cao, bốn tay đòn treo đèn lồng, cờ lớp trên đỉnh
function cotDenLong(P, o) {
  CYL(P, 0.7, 0.8, 0.4, 0, 0.2, 0, D[3], 7); CYL(P, 0.12, 0.16, 4.6, 0, 2.7, 0, G[0], 5)
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4, c = Math.cos(a), s = Math.sin(a); THANH(P, [0, 4.2, 0], [c * 1.2, 4.0, s * 1.2], 0.08, G[1]); CYL(P, 0.26, 0.18, 0.46, c * 1.2, 3.55, s * 1.2, i % 2 ? CT.do : CT.canhBao, 6) }
  CO_NHEO(P, 0, 5.0, 0, 1.1, o.mau)
}
const K_DEN_LONG = { ten: 'cot-den-long', ve: cotDenLong, chan: [_quanh(0, 0, 0.8)], diem: [] }
// chiếu hàng: tấm chiếu trải đất, ba cái thúng
function chieuHang(P, o) {
  BOX(P, 2.6, 0.05, 1.8, 0, 0.085, 0, '#e6cf8f'); BOX(P, 2.6, 0.052, 0.2, 0, 0.086, 0.7, CT.do)
  for (const [x, z, c] of [[-0.8, -0.2, CT.cam], [0, 0.1, LA[1]], [0.8, -0.3, CT.canhBao]]) { CYL(P, 0.36, 0.26, 0.3, x, 0.26, z, '#c9a06c', 6); DIA(P, 0.32, x, 0.42, z, c, 6) }
}
const K_CHIEU = { ten: 'chieu-hang', ve: chieuHang, chan: [[-1.3, 1.3, -0.9, 0.9]], diem: [{ x: 0, z: 1.7, nhan: 'Xem hàng trên chiếu' }] }

// ════════ KHU CẮM TRẠI BẮT CÔN TRÙNG ════════
// lều chữ A: vải (màu lớp hoặc màu truyền vào), cửa lều vén một bên, sào nóc, tấm lót, cọc
function leuA(P, o, gon, mau = null) {
  const m = mau || o.mau
  BOX(P, 3.0, 0.05, 3.0, 0, 0.085, 0, G[4]); DUN(P, [[-1.4, 0], [1.4, 0], [0, 1.9]], 2.8, 0, 0.1, 0, m)
  DUN(P, [[-0.55, 0], [0.55, 0], [0, 1.3]], 0.04, 0, 0.1, 1.41, CT.toi); HOPX(P, 0.5, 1.3, 0.05, 0.42, 0.74, 1.46, nhatM(m, 0.45), 0, -0.38)
  BOX(P, 0.08, 0.08, 3.2, 0, 1.98, 0, G[1])
  if (!gon) for (const sx of [-1, 1]) for (const sz of [-1, 1]) BOX(P, 0.08, 0.3, 0.08, sx * 1.6, 0.19, sz * 1.2, G[0])
}
const K_LEU = (mau = null) => ({ ten: 'leu', ve: (P, o, gon) => leuA(P, o, gon, mau), chan: [[-1.45, 1.45, -1.45, 1.45]], diem: [{ x: 0, z: 2.3, nhan: 'Vào lều' }] })
// bảng ghi côn trùng đã bắt: bảng gỗ có các ô trống, con bướm màu lớp trên nóc
function bangConTrung(P, o, gon) {
  for (const s of [-1, 1]) BOX(P, 0.16, 2.6, 0.16, s * 1.5, 1.3, 0, G[0]); BIEN(P, 3.4, 1.9, 0, 1.75, 0.02, G[2], KEM, 0.14)
  const nc = gon ? 3 : 4, nr = gon ? 2 : 3
  for (let i = 0; i < nc; i++) for (let j = 0; j < nr; j++) BOX(P, 0.56, 0.4, 0.03, (i - (nc - 1) / 2) * 0.74, 1.75 + (j - (nr - 1) / 2) * 0.52, 0.125, (i + j) % 2 ? '#e6efd2' : '#d3e3bd')
  for (const s of [-1, 1]) { DUN(P, [[0, 0], [s * 0.75, 0.45], [s * 0.6, -0.05]], 0.06, 0, 3.1, 0, o.mau); DUN(P, [[0, 0], [s * 0.5, -0.12], [s * 0.32, -0.42]], 0.06, 0, 3.05, 0, nhatM(o.mau, 0.4)) }
  BOX(P, 0.1, 0.7, 0.1, 0, 3.0, 0, G[0])
}
const K_BANG_CT = { ten: 'bang-con-trung', ve: bangConTrung, chan: [[-1.7, 1.7, -0.2, 0.3]], diem: [{ x: 0, z: 1.5, nhan: 'Xem côn trùng đã bắt' }] }
// bụi hoa: chỗ côn trùng đậu (`bui`), em đứng trước bụi để bắt
function buiHoa(P, o, gon, k = 0) {
  const c = [CT.hong, CT.canhBao, CT.tim, CT.do, KEM][k % 5]
  BALL(P, 0.75, 0, 0.5, 0, k % 2 ? LA[1] : LA[2], 1.25, 0.85, 1.1)
  for (const [x, y, z] of gon ? [[0.3, 1.05, 0.35]] : [[0.3, 1.05, 0.35], [-0.45, 0.95, 0.25], [0.05, 1.12, -0.25]]) BOX(P, 0.24, 0.2, 0.24, x, y, z, c, 0.6)
}
const K_BUI = (k = 0) => ({ ten: 'bui-hoa', ve: (P, o, gon) => buiHoa(P, o, gon, k), chan: [_quanh(0, 0, 0.55)], diem: [{ x: 0, z: 1.35, nhan: 'Bắt côn trùng' }], bui: [{ x: 0, y: 1.2, z: 0.2 }] })
// lửa trại: vòng đá, ba khúc củi chụm, ngọn lửa, ba khúc gỗ ngồi
function luaTrai(P) {
  CYL(P, 0.75, 0.85, 0.22, 0, 0.15, 0, D[1], 7); DIA(P, 0.6, 0, 0.27, 0, CT.toi, 7)
  for (let i = 0; i < 3; i++) { const a = i * 2.1; THANH(P, [Math.cos(a) * 0.5, 0.29, Math.sin(a) * 0.5], [-Math.cos(a) * 0.2, 0.89, -Math.sin(a) * 0.2], 0.14, G[0]) }
  NON(P, 0.3, 0.9, 0, 0.34, 0, CT.cam, 5); NON(P, 0.16, 0.6, 0.05, 0.49, 0.05, CT.canhBao, 4)
  for (const [x, z, t] of [[-1.9, 0.3, 'z'], [1.9, 0.3, 'z'], [0, -1.9, 'x']]) TRUN(P, 0.28, 1.5, x, 0.32, z, G[1], 6, t)
}
const K_LUA = { ten: 'lua-trai', ve: luaTrai, chan: [_quanh(0, 0, 0.85), [-2.2, -1.6, -0.45, 1.05], [1.6, 2.2, -0.45, 1.05], [-0.75, 0.75, -2.2, -1.6]], diem: [{ x: 0, z: 1.6, nhan: 'Ngồi bên lửa trại' }] }
// giá vợt bắt côn trùng: giá gỗ dựng hai cây vợt lưới
function giaVot(P, o, gon) {
  for (const s of [-1, 1]) BOX(P, 0.12, 1.3, 0.12, s * 0.9, 0.65, 0, G[0]); BOX(P, 2.1, 0.12, 0.12, 0, 1.3, 0, G[1])
  for (const [x, c] of gon ? [[-0.4, o.mau]] : [[-0.4, o.mau], [0.4, KEM]]) { THANH(P, [x, 0.1, 0.3], [x, 2.3, -0.1], 0.07, G[3]); VONG(P, 0.32, 0.04, x, 2.62, -0.16, KL, 6, true); TRUN(P, 0.04, 0.6, x, 2.62, -0.47, c, 5, 'z', 0.3) }
}
const K_VOT = { ten: 'gia-vot', ve: giaVot, chan: [[-1.05, 1.05, -0.3, 0.45]], diem: [{ x: 0, z: 1.4, nhan: 'Lấy vợt bắt côn trùng' }] }
// ao nhỏ có lau và lá súng: chỗ chuồn chuồn đậu
function aoNho(P, o, gon) {
  CYL(P, 2.0, 2.1, 0.12, 0, 0.1, 0, MAU.cat, 9); DIA(P, 1.75, 0, 0.17, 0, N[0], 9); DIA(P, 1.0, 0.2, 0.18, -0.1, N[1], 7)
  for (let i = 0; i < (gon ? 3 : 5); i++) BOX(P, 0.09, 0.9 + (i % 3) * 0.3, 0.09, -1.3 + (i % 2) * 0.25, 0.5 + (i % 3) * 0.15, -0.9 + i * 0.22, LA[0])
  DIA(P, 0.32, 0.8, 0.19, 0.7, LA[2], 6); if (!gon) { DIA(P, 0.26, -0.3, 0.19, 1.0, LA[2], 6); BALL(P, 0.12, 0.8, 0.26, 0.7, CT.hong) }
}
const K_AO = { ten: 'ao-nho', ve: aoNho, chan: [], nuoc: [[-1.75, 1.75, -1.75, 1.75]], diem: [{ x: 0, z: 2.6, nhan: 'Bắt chuồn chuồn' }], bui: [{ x: 0.8, y: 0.3, z: 0.7 }, { x: -1.2, y: 1.3, z: -0.6 }] }
// nhà bạt: bốn cọc, tấm bạt nghiêng che phía sau, bàn có ba lọ đựng côn trùng, đèn bão
function nhaBat(P, o) {
  for (const s of [-1, 1]) { BOX(P, 0.14, 3.0, 0.14, s * 2.0, 1.5, -1.4, G[0]); BOX(P, 0.14, 2.5, 0.14, s * 2.0, 1.25, 0.2, G[0]) }
  HOPX(P, 4.6, 0.08, 2.0, 0, 2.86, -0.6, o.mau, 0.3)
  BOX(P, 2.6, 0.1, 1.0, 0, 0.9, 0.9, G[3]); for (const s of [-1, 1]) BOX(P, 0.12, 0.85, 0.8, s * 1.1, 0.43, 0.9, G[0])
  for (const [x, c] of [[-0.8, LA[2]], [0, CT.canhBao], [0.8, CT.timNhat]]) { CYL(P, 0.2, 0.2, 0.42, x, 1.16, 0.9, KINH, 6); CYL(P, 0.21, 0.21, 0.08, x, 1.41, 0.9, c, 6) }
  BOX(P, 0.06, 0.5, 0.06, 1.6, 2.3, 0.2, KL); BOX(P, 0.3, 0.36, 0.3, 1.6, 1.95, 0.2, SANG)
}
const K_NHA_BAT = { ten: 'nha-bat', ve: nhaBat, chan: [[-1.35, 1.35, 0.35, 1.45], _quanh(-2.0, -1.4, 0.15), _quanh(2.0, -1.4, 0.15), _quanh(-2.0, 0.2, 0.15), _quanh(2.0, 0.2, 0.15)], diem: [{ x: 0, z: 2.3, nhan: 'Xem lọ côn trùng' }] }

// ════════ SÁU MỤC LẺ ════════
// nhà ấp trứng: nhà tròn mái hình nửa quả trứng màu lớp, quả trứng trong tổ trên nóc, bốn ổ rơm lộ thiên phía trước (`choTrung`), hai đèn sưởi, kiện rơm
const O_TRUNG = [-2.55, -0.85, 0.85, 2.55]
function nhaApTrung(P, o) {
  const mau = mauLop(o), zN = -1.3
  BOX(P, 7.4, 0.08, 7.4, 0, 0.04, 0, '#f1dfae')
  CYL(P, 2.3, 2.4, 2.3, 0, 1.2, zN, '#f6ecd4', 8); VOM(P, 2.6, 0, 2.3, zN, mau, 8, 1.1); CYL(P, 0.5, 0.36, 0.2, 0, 5.2, zN, CT.rom, 6); BALL(P, 0.42, 0, 5.72, zN, KEM, 1, 1.35, 1)
  for (const [t, f] of [[0.5, 0.5], [-0.6, 0.85], [1.4, 0.4], [-1.5, 0.6], [0.1, 1.15], [2.5, 0.65]]) BALL(P, 0.3, 2.56 * Math.cos(f) * Math.sin(t), 2.3 + 2.82 * Math.sin(f), zN + 2.56 * Math.cos(f) * Math.cos(t), nhatM(mau, 0.55), 1, 0.9, 1) // đốm trên vỏ trứng
  BOX(P, 1.5, 1.9, 0.5, 0, 0.95, 0.92, G[2]); BOX(P, 1.1, 1.6, 0.06, 0, 0.84, 1.19, CT.toi); HOPX(P, 1.9, 0.08, 0.7, 0, 2.0, 1.2, nhatM(mau, 0.35), 0.3)
  BOX(P, 0.5, 1.4, 0.5, -1.9, 3.9, zN - 1.0, CT.ngoi); BOX(P, 0.62, 0.16, 0.62, -1.9, 4.68, zN - 1.0, D[1])
  for (const x of O_TRUNG) { CYL(P, 0.55, 0.4, 0.28, x, 0.2, 2.1, CT.rom, 7); DIA(P, 0.42, x, 0.35, 2.1, CT.romDam, 7) }
  for (const s of [-1, 1]) { BOX(P, 0.1, 1.9, 0.1, s * 1.7, 0.95, 1.5, KL); THANH(P, [s * 1.7, 1.85, 1.5], [s * 1.7, 1.95, 2.1], 0.08, KL); NON(P, 0.34, 0.3, s * 1.7, 1.62, 2.1, CT.cam, 6); BALL(P, 0.14, s * 1.7, 1.58, 2.1, SANG) }
  BOX(P, 0.9, 0.6, 1.0, 3.15, 0.38, -0.6, CT.rom, 0.2); BOX(P, 0.9, 0.5, 0.9, 3.1, 0.92, -0.65, CT.romDam, -0.1)
  CO_NHEO(P, 3.0, 0.08, -3.2, 3.6, mau, -1)
}
// bến cảng nhỏ: kè đá, cầu tàu gỗ, tàu hàng nhỏ neo cạnh cầu, cần cẩu treo kiện hàng, nhà kho mái dốc, chồng thùng, cọc neo, đèn hiệu sọc trên mỏm đá, phao
function benCang(P, o) {
  const mau = mauLop(o)
  BOX(P, 15.6, 0.1, 6.9, 0, 0.03, -2.35, N[0]); BOX(P, 11, 0.1, 4.4, 0.6, 0.04, -2.7, N[1])
  BOX(P, 15.6, 0.12, 4.8, 0, 0.06, 3.4, D[3]); BOX(P, 15.6, 0.22, 0.5, 0, 0.11, 1.25, D[1])
  // cầu tàu
  BOX(P, 2.4, 0.14, 5.6, -3.6, 0.19, -1.8, G[3]); for (const z of [-4.4, -2.4, -0.4]) for (const s of [-1, 1]) CYL(P, 0.14, 0.14, 0.7, -3.6 + s * 1.15, 0.3, z, G[0], 5)
  // tàu hàng
  const tx = -0.9, tz = -2.1
  BOX(P, 1.8, 0.6, 3.4, tx, 0.38, tz, CT.xanhDam); BOX(P, 1.28, 0.6, 1.28, tx, 0.38, tz - 1.7, CT.xanhDam, Math.PI / 4); BOX(P, 1.9, 0.14, 3.5, tx, 0.72, tz, mau)
  BOX(P, 1.2, 0.9, 1.2, tx, 1.24, tz + 0.9, KEM); BOX(P, 1.4, 0.1, 1.4, tx, 1.74, tz + 0.9, mau); BOX(P, 0.9, 0.36, 0.06, tx, 1.36, tz + 0.28, KINH); CYL(P, 0.16, 0.2, 0.6, tx + 0.3, 2.05, tz + 1.1, CT.do, 6)
  BOX(P, 0.6, 0.5, 0.6, tx - 0.3, 1.04, tz - 0.7, G[2], 0.2); BOX(P, 0.5, 0.4, 0.5, tx + 0.4, 0.99, tz - 0.9, G[4], -0.3)
  // cần cẩu
  BOX(P, 1.2, 0.5, 1.2, 3.2, 0.37, 2.6, X[1]); BOX(P, 0.3, 3.6, 0.3, 3.2, 2.4, 2.6, CT.canhBao); BOX(P, 0.8, 0.7, 0.7, 3.2, 1.2, 3.1, KEM)
  THANH(P, [3.2, 3.9, 2.6], [3.2, 4.7, -1.2], 0.22, CT.canhBao); THANH(P, [3.2, 4.25, 2.6], [3.2, 4.6, -0.6], 0.06, X[0]); BOX(P, 0.3, 0.9, 0.3, 3.2, 4.4, 2.6, CT.canhBao)
  BOX(P, 0.05, 2.1, 0.05, 3.2, 3.55, -1.0, X[0]); BOX(P, 0.8, 0.6, 0.8, 3.2, 2.2, -1.0, G[2]); BOX(P, 0.84, 0.1, 0.84, 3.2, 2.2, -1.0, CT.do)
  // nhà kho
  BOX(P, 3.0, 2.2, 2.2, -5.8, 1.22, 4.0, '#e8d9b8'); GABLE(P, 3.5, 1.0, 2.6, -5.8, 2.32, 4.0, mau); BOX(P, 1.2, 1.5, 0.08, -5.8, 0.87, 5.12, G[1]); BIEN(P, 1.4, 0.4, -5.8, 2.0, 5.12, G[0], KEM, 0.06)
  // chồng thùng, thùng tròn, cuộn dây
  BOX(P, 0.9, 0.7, 0.9, 0.2, 0.47, 3.3, G[2]); BOX(P, 0.8, 0.6, 0.8, 1.1, 0.42, 3.5, G[4], 0.2); BOX(P, 0.7, 0.6, 0.7, 0.4, 1.12, 3.35, G[3], 0.3); CYL(P, 0.32, 0.32, 0.8, 1.0, 0.52, 2.6, CT.ngoi, 6)
  VONG(P, 0.3, 0.09, -1.6, 0.2, 2.2, '#d9c39a', 6)
  for (const x of [-7.0, -1.8, 5.6, 7.2]) { CYL(P, 0.16, 0.22, 0.5, x, 0.37, 1.5, X[0], 5); BOX(P, 0.44, 0.1, 0.44, x, 0.66, 1.5, X[1]) }
  // đèn hiệu
  CYL(P, 1.0, 1.3, 0.5, 5.6, 0.3, -4.2, D[1], 7)
  for (let i = 0; i < 3; i++) CYL(P, 0.5 - i * 0.06, 0.56 - i * 0.06, 1.0, 5.6, 1.05 + i, -4.2, i % 2 ? KEM : CT.do, 6)
  CYL(P, 0.62, 0.62, 0.12, 5.6, 3.6, -4.2, X[1], 6); BOX(P, 0.5, 0.5, 0.5, 5.6, 3.9, -4.2, SANG); NON(P, 0.5, 0.6, 5.6, 4.15, -4.2, mau, 6)
  BALL(P, 0.4, 1.6, 0.25, -4.4, CT.do, 1, 0.8, 1); BOX(P, 0.06, 0.9, 0.06, 1.6, 0.9, -4.4, KEM); BOX(P, 0.3, 0.22, 0.04, 1.75, 1.2, -4.4, CT.canhBao)
  DEN_COT(P, 6.9, 4.8, 2.8); CO_NHEO(P, -7.2, 0.12, 2.4, 3.2, mau)
}
// chuồng thú nông trại của lớp: nhà kho đỏ mái màu lớp, bãi thả rào trắng có máng ăn và rơm, sân gà có chuồng gà, ao vịt
function chuongNongTrai(P, o) {
  const mau = mauLop(o)
  BOX(P, 17.6, 0.06, 13.6, 0, 0.03, 0, CO[1]); BOX(P, 9.4, 0.07, 6.6, 3.6, 0.036, -3.0, CT.dat)
  // nhà kho
  BOX(P, 5.6, 3.2, 4.4, -5.2, 1.66, -3.6, CT.do); BOX(P, 5.72, 0.22, 4.52, -5.2, 3.2, -3.6, KEM)
  DUN(P, [[-3.1, 0], [3.1, 0], [2.2, 1.2], [0, 2.0], [-2.2, 1.2]], 4.9, -5.2, 3.3, -3.6, mau)
  BOX(P, 2.4, 2.4, 0.1, -5.2, 1.26, -1.36, CT.toi); for (const s of [-1, 1]) { BOX(P, 1.1, 2.4, 0.1, -5.2 + s * 1.9, 1.26, -1.3, KEM); BOX(P, 0.9, 2.2, 0.06, -5.2 + s * 1.9, 1.26, -1.24, CT.doDam) }
  BOX(P, 1.0, 0.8, 0.08, -5.2, 4.1, -1.14, KEM); BOX(P, 0.08, 1.2, 0.08, -5.2, 5.9, -3.6, KL); DUN(P, [[-0.5, 0], [0.5, 0], [0.5, 0.2], [0.1, 0.5], [-0.3, 0.3]], 0.06, -5.2, 6.4, -3.6, CT.toi)
  // bãi thả
  RAO(P, -1.2, 8.4, -6.4, 0.4, { buoc: 2.4, coc: KEM, ngang: KEM })
  BOX(P, 3.0, 0.5, 0.6, 3.6, 0.31, -5.85, G[2]); BOX(P, 2.8, 0.06, 0.4, 3.6, 0.57, -5.85, CT.rom)
  TRUN(P, 0.5, 0.9, 7.5, 0.56, -5.6, CT.rom, 7, 'x'); TRUN(P, 0.5, 0.9, 6.4, 0.56, -5.75, CT.romDam, 7, 'z'); CYL(P, 0.5, 0.42, 0.5, -0.4, 0.31, -5.7, G[1], 7); DIA(P, 0.42, -0.4, 0.57, -5.7, N[0], 7)
  // sân gà
  RAO(P, -8.4, -3.4, 1.6, 6.2, { cao: 0.6, buoc: 2.5, thanh: 1 })
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) BOX(P, 0.1, 0.5, 0.1, -7.3 + sx * 0.6, 0.31, 2.6 + sz * 0.45, G[0])
  BOX(P, 1.6, 1.0, 1.3, -7.3, 1.06, 2.6, G[3]); GABLE(P, 1.9, 0.6, 1.5, -7.3, 1.56, 2.6, mau); BOX(P, 0.4, 0.44, 0.06, -7.3, 0.9, 3.26, CT.toi); HOPX(P, 0.4, 0.06, 1.0, -7.3, 0.36, 3.7, G[4], 0.55)
  BOX(P, 0.8, 0.14, 0.4, -4.6, 0.13, 2.4, G[1]); BOX(P, 0.7, 0.04, 0.3, -4.6, 0.2, 2.4, CT.rom)
  // ao vịt
  CYL(P, 2.3, 2.4, 0.12, 3.6, 0.06, 3.6, MAU.cat, 9); DIA(P, 2.0, 3.6, 0.13, 3.6, N[0], 9); DIA(P, 1.2, 3.8, 0.14, 3.5, N[1], 7)
  for (let i = 0; i < 4; i++) BOX(P, 0.09, 0.8 + (i % 2) * 0.3, 0.09, 5.2 + (i % 2) * 0.2, 0.5 + (i % 2) * 0.15, 2.6 + i * 0.2, LA[0])
  BIEN_NGHIENG(P, 7.6, 4.4); CAY(P, -1.4, 5.0, 1.2, LA[1]); CO_NHEO(P, -8.2, 0.06, -0.6, 3.4, mau)
}
// trạm chăm sóc thú: nhà nhỏ mái chóp màu lớp có biển dấu chân, bồn tắm gỗ có bọt, bàn chải lông, giá khăn, ba bát thức ăn
function tramChamSoc(P, o) {
  const mau = mauLop(o)
  BOX(P, 9.6, 0.06, 7.6, 0, 0.03, 0, '#f3e6d0')
  BOX(P, 5.0, 2.8, 2.8, 0, 1.46, -1.9, '#fdf3e3'); HIP(P, 5.9, 1.4, 3.7, 0, 2.86, -1.9, mau)
  BOX(P, 1.1, 1.9, 0.08, -1.2, 1.01, -0.48, G[2]); BOX(P, 1.6, 1.0, 0.08, 1.1, 1.66, -0.48, KINH); BOX(P, 1.8, 0.1, 0.24, 1.1, 1.1, -0.42, KEM)
  // biển dấu chân trên nóc
  BOX(P, 0.12, 0.9, 0.12, 0, 4.4, -1.9, G[0]); TRUN(P, 0.75, 0.14, 0, 5.3, -1.9, KEM, 8, 'z')
  BOX(P, 0.56, 0.44, 0.06, 0, 5.12, -1.8, mau); for (const [x, y] of [[-0.36, 5.5], [0, 5.66], [0.36, 5.5]]) BOX(P, 0.22, 0.22, 0.06, x, y, -1.8, mau, 0)
  DUN(P, [[0, -0.3], [0.32, 0.04], [0.26, 0.26], [0.09, 0.28], [0, 0.17], [-0.09, 0.28], [-0.26, 0.26], [-0.32, 0.04]], 0.06, -1.2, 2.3, -0.46, CT.hong)
  // bồn tắm
  CYL(P, 1.0, 0.85, 0.7, -3.1, 0.41, 1.6, G[3], 8); DIA(P, 0.86, -3.1, 0.77, 1.6, N[2], 8); for (const [x, y, z, r] of [[-3.5, 0.9, 1.9, 0.2], [-2.75, 0.86, 1.3, 0.16]]) BALL(P, r, x, y, z, KEM)
  for (const s of [-1, 1]) BOX(P, 0.1, 1.3, 0.1, -4.5, 0.71, 0.2 + s * 0.5, G[0]); BOX(P, 0.1, 0.1, 1.2, -4.5, 1.36, 0.2, G[1]); BOX(P, 0.08, 0.7, 0.6, -4.5, 1.02, 0.2, mau)
  // bàn chải lông
  BOX(P, 2.2, 0.1, 1.2, 3.0, 0.9, 1.4, '#cfe3ee'); for (const s of [-1, 1]) BOX(P, 0.12, 0.85, 1.0, 3.0 + s * 0.95, 0.46, 1.4, KL)
  BOX(P, 1.3, 0.03, 0.9, 2.7, 0.965, 1.4, nhatM(mau, 0.45)); BOX(P, 0.4, 0.14, 0.18, 3.8, 1.02, 1.1, G[1]); CYL(P, 0.1, 0.12, 0.34, 3.8, 1.12, 1.7, CT.xanh, 5)
  // bát thức ăn
  for (const [x, c, f] of [[-0.3, CT.do, CT.gauNau], [0.4, CT.xanh, N[0]], [1.1, CT.canhBao, CT.gauNau]]) { CYL(P, 0.28, 0.2, 0.16, x, 0.14, 2.4, c, 6); DIA(P, 0.22, x, 0.23, 2.4, f, 6) }
}
// đài quan sát: tháp gỗ bốn chân choãi, giằng chéo, sàn có lan can, mái chóp màu lớp, cờ, ống nhòm trên chân đứng, thang bên phải
function daiQuanSat(P, o) {
  const mau = mauLop(o), yS = 5.2
  BOX(P, 5.0, 0.2, 5.0, 0, 0.1, 0, D[2])
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) THANH(P, [sx * 1.9, 0.2, sz * 1.9], [sx * 1.3, yS, sz * 1.3], 0.26, G[1])
  for (const s of [-1, 1]) { THANH(P, [-1.8, 0.7, s * 1.82], [1.5, 2.9, s * 1.6], 0.12, G[3]); THANH(P, [1.8, 0.7, s * 1.82], [-1.5, 2.9, s * 1.6], 0.12, G[3]); BOX(P, 3.3, 0.14, 0.14, 0, 3.0, s * 1.56, G[2]); BOX(P, 0.14, 0.14, 3.3, s * 1.56, 3.0, 0, G[2]) }
  BOX(P, 3.6, 0.2, 3.6, 0, yS + 0.1, 0, G[4])
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) BOX(P, 0.14, 2.4, 0.14, sx * 1.65, yS + 1.4, sz * 1.65, G[1])
  for (const s of [-1, 1]) { BOX(P, 3.4, 0.1, 0.1, 0, yS + 1.1, s * 1.65, G[2]); BOX(P, 0.1, 0.1, 3.4, s * 1.65, yS + 1.1, 0, G[2]); BOX(P, 3.4, 0.5, 0.06, 0, yS + 0.5, s * 1.68, s > 0 ? mau : G[3]); BOX(P, 0.06, 0.5, 3.4, s * 1.68, yS + 0.5, 0, G[3]) }
  HIP(P, 4.5, 1.3, 4.5, 0, yS + 2.6, 0, mau); CO_NHEO(P, 0, yS + 3.85, 0, 1.2, mau)
  BOX(P, 0.1, 0.9, 0.1, 0.7, yS + 0.65, 1.2, KL); HOPX(P, 0.22, 0.22, 0.9, 0.7, yS + 1.2, 1.35, CT.xanhDam, 0.25); HOPX(P, 0.3, 0.3, 0.16, 0.7, yS + 1.09, 1.78, VANG, 0.25)
  for (const s of [-1, 1]) THANH(P, [2.75, 0.2, -0.6 + s * 0.3], [1.9, yS + 0.3, -0.6 + s * 0.3], 0.1, G[0])
  for (let i = 1; i < 9; i++) BOX(P, 0.08, 0.08, 0.6, 2.75 - 0.85 * i / 9, 0.2 + (yS + 0.1) * i / 9, -0.6, G[4])
}
// cổng sang vùng khác (biển, rừng, tuyết… — màu vùng lấy từ o.mau): vòng đá dựng đứng ghép từ 15 phiến hình nêm khít nhau (phiến khoá ở đỉnh to hơn, có ngọc màu vùng; bốn phiến có dấu khắc),
//   màn sáng màu vùng có xoáy, bậc đá, hai trụ pha lê, cột biển ba mũi tên trống, đá lơ lửng
function congVungKhac(P, o) {
  const mau = mauLop(o), R = 2.3, yT = 3.1
  BOX(P, 6.4, 0.2, 3.4, 0, 0.1, 0, D[3]); BOX(P, 5.2, 0.2, 2.4, 0, 0.3, 0, D[2]); BOX(P, 4.2, 0.2, 1.6, 0, 0.5, 0, D[3])
  // mỗi phiến mở 20°, chừa 60° ở đáy cho bậc đá; phiến so le dày mỏng, nhô ra thụt vào một chút để thấy mạch đá
  for (let i = 0; i < 15; i++) {
    const a0 = (-60 + i * 20) * Math.PI / 180, a1 = a0 + Math.PI / 9, am = (a0 + a1) / 2, khoa = i === 7, r0 = 1.85, r1 = khoa ? 3.05 : 2.78 + (i % 3 === 1 ? 0.1 : 0), day = khoa ? 1.2 : i % 2 ? 1.0 : 0.9
    DUN(P, [[r0 * Math.cos(a0), r0 * Math.sin(a0)], [r1 * Math.cos(a0), r1 * Math.sin(a0)], [r1 * Math.cos(a1), r1 * Math.sin(a1)], [r0 * Math.cos(a1), r0 * Math.sin(a1)]], day, 0, yT, 0, khoa ? D[1] : i % 2 ? D[2] : D[0])
    if (i === 2 || i === 5 || i === 9 || i === 12) HOPX(P, 0.3, 0.3, 0.06, Math.cos(am) * R, yT + Math.sin(am) * R, day / 2 + 0.01, nhatM(mau, 0.3), 0, am + Math.PI / 4)
  }
  BALL(P, 0.2, 0, yT + 2.45, 0.62, mau, 1, 1.3, 0.6)
  VONG(P, 1.9, 0.14, 0, yT, 0, mau, 10, true)
  TRUN(P, 1.85, 0.1, 0, yT, 0, nhatM(mau, 0.6), 10, 'z'); VONG(P, 1.2, 0.09, 0, yT, 0.09, KEM, 8, true); VONG(P, 0.6, 0.09, 0.14, yT + 0.1, 0.1, mau, 6, true); BALL(P, 0.22, 0.2, yT + 0.14, 0.12, KEM)
  for (const s of [-1, 1]) { BOX(P, 0.6, 1.8, 0.6, s * 2.9, 0.9, 1.0, D[2]); BALL(P, 0.3, s * 2.9, 2.3, 1.0, mau, 1, 1.6, 1) }
  BOX(P, 0.14, 2.9, 0.14, 3.4, 1.45, 2.7, G[0]); DUN(P, MUI_TEN, 0.08, 3.4, 2.6, 2.75, mau, 0); DUN(P, MUI_TEN, 0.08, 3.4, 2.1, 2.75, KEM, Math.PI); DUN(P, MUI_TEN, 0.08, 3.45, 1.6, 2.7, nhatM(mau, 0.5), Math.PI / 2)
  for (const [x, y, s] of [[-1.7, 6.1, 0.36], [0.2, 6.5, 0.3], [1.8, 6.0, 0.26]]) BOX(P, s, s * 1.3, s, x, y, 0, D[1], 0.6)
}

// đồ bày thêm của thuỷ cung cấp 1: lối lát trước bể, ba sao biển trên nền, cụm san hô trên đế đá, ghế băng nhìn vào bể, xô cá, đèn, rong biển, con trai ngậm ngọc
const TC1 = { sanHo: [6.1, 3.5], ghe: [-1.3, 3.95], xo: [1.5, 2.3], den: [-6.4, 3.75], rong: [6.2, -3.85], trai: [2.9, 3.8] }
function tc1TrangTri(P) {
  BOX(P, 12.8, 0.08, 1.5, 0, 0.04, 3.0, MAU.duong)
  for (const [x, z, c, ry] of [[-5.2, 3.98, CT.cam, 0.4], [0.5, 3.98, CT.hong, 1.1], [4.6, 3.98, CT.canhBao, 2.0]]) DUN(P, SAO(0.34), 0.05, x, 0.09, z, c, ry, true)
  const [sx, sz] = TC1.sanHo
  CYL(P, 0.5, 0.6, 0.22, sx, 0.17, sz, D[2], 6)
  for (const [dx, dz, h, c] of [[-0.15, 0.05, 0.95, CT.hong], [0.2, -0.1, 0.7, CT.cam], [0.05, 0.25, 0.55, CT.tim]]) { CYL(P, 0.07, 0.13, h, sx + dx, 0.28 + h / 2, sz + dz, c, 5); BALL(P, 0.17, sx + dx, 0.3 + h, sz + dz, c) }
  const [gx, gz] = TC1.ghe
  BOX(P, 1.7, 0.1, 0.5, gx, 0.52, gz, G[3]); for (const s of [-1, 1]) BOX(P, 0.12, 0.46, 0.4, gx + s * 0.65, 0.29, gz, G[0]); BOX(P, 1.7, 0.36, 0.08, gx, 0.86, gz + 0.24, G[3])
  const [xx, xz] = TC1.xo
  CYL(P, 0.3, 0.24, 0.46, xx, 0.29, xz, CT.xanh, 6); DIA(P, 0.27, xx, 0.53, xz, N[0], 6); BALL(P, 0.14, xx - 0.03, 0.56, xz, CT.cam, 1.5, 0.5, 0.8); DUN(P, [[0, 0], [0.16, 0.12], [0.16, -0.12]], 0.03, xx + 0.14, 0.58, xz, CT.cam, 0, true)
  DEN_COT(P, TC1.den[0], TC1.den[1], 2.8)
  for (let i = 0; i < 3; i++) BOX(P, 0.1, 0.7 + (i % 2) * 0.35, 0.1, TC1.rong[0] + (i - 1) * 0.22, 0.4 + (i % 2) * 0.17, TC1.rong[1] + (i % 2) * 0.12, LA[0])
  const [tx, tz] = TC1.trai
  BALL(P, 0.5, tx, 0.2, tz, nhatM(CT.hong, 0.45), 1, 0.36, 0.9); HOPX(P, 0.9, 0.08, 0.8, tx, 0.52, tz - 0.3, CT.hong, -0.85); BALL(P, 0.17, tx, 0.42, tz + 0.05, KEM)
}
const TC1_CHAN = [_quanh(TC1.sanHo[0], TC1.sanHo[1], 0.5), [-2.15, -0.45, 3.7, 4.25], _quanh(TC1.xo[0], TC1.xo[1], 0.3), _quanh(TC1.den[0], TC1.den[1], 0.2), _quanh(TC1.rong[0], TC1.rong[1], 0.3), _quanh(TC1.trai[0], TC1.trai[1], 0.5)]

DANH_MUC.push(
  // ── thuỷ cung ──
  mucCap('thuy-cung-cap-1', 'Thuỷ cung của lớp cấp 1', 1, 14, 9, [{ k: K_BE(7.4, 4.6, 2.6), x: -3.0, z: -0.6 }, { k: K_BANG, x: 4.4, z: -0.9 }],
    (P, o) => { BOX(P, 13.6, 0.06, 8.6, 0, 0.03, 0, NEN_TC); COT_DUOI_CA(P, o, 1.52, -3.5); tc1TrangTri(P) }, { chan: [_quanh(1.52, -3.5, 0.3), ...TC1_CHAN] }),
  mucCap('thuy-cung-cap-2', 'Thuỷ cung của lớp cấp 2', 2, 20, 15, [{ k: K_SANH_TC(7), x: 0, z: -5.0 }, { k: K_BE(7.4, 4.6, 2.6), x: -5.4, z: 1.6 }, { k: K_BE(), x: 6.0, z: 1.2 }, { k: K_BANG, x: -6.6, z: -4.7 }, { k: K_CHAM, x: 6.6, z: -4.6 }],
    (P, o) => { BOX(P, 19.6, 0.06, 14.6, 0, 0.03, 0, NEN_TC); BOX(P, 2.6, 0.08, 10.6, 0, 0.04, 1.9, MAU.duong); for (const s of [-1, 1]) COT_DUOI_CA(P, o, s * 2.2, 6.6) },
    { chan: [_quanh(-2.2, 6.6, 0.3), _quanh(2.2, 6.6, 0.3)] }),
  mucCap('thuy-cung-cap-3', 'Thuỷ cung của lớp cấp 3', 3, 30, 22,
    [{ k: K_SANH_TC(10), x: 0, z: -8.6 }, { k: K_BE(10.4, 6, 3.0, 3), x: 0, z: -0.8 }, { k: K_BE(), x: -10.6, z: 3.0 }, { k: K_BE(), x: 10.6, z: 3.0 }, { k: K_BE(), x: -10.6, z: -4.6, gon: 1 }, { k: K_BANG, x: 10.4, z: -5.0 },
      { k: K_CHAM, x: -6.2, z: 7.4 }, { k: K_CHAM, x: 6.2, z: 7.4, gon: 1 }],
    (P, o) => { BOX(P, 29.6, 0.06, 21.6, 0, 0.03, 0, NEN_TC); BOX(P, 14, 0.08, 10.4, 0, 0.04, -0.8, MAU.duong); BOX(P, 3.0, 0.08, 6.6, 0, 0.042, 7.6, MAU.duong); congSong(P, o, 9.9, 6); for (const s of [-1, 1]) DEN_COT(P, s * 10.6, 8.6, 2.8) },
    { chan: [_quanh(-3, 9.9, 0.35), _quanh(3, 9.9, 0.35), _quanh(-10.6, 8.6, 0.2), _quanh(10.6, 8.6, 0.2)], diem: [{ x: 0, z: 10.6, nhan: 'Vào thuỷ cung' }] }),
  // ── vườn chim ──
  mucCap('vuon-chim-cap-1', 'Vườn chim của lớp cấp 1', 1, 9, 8, [{ k: K_LONG(), x: 0, z: -0.7 }],
    (P, o) => { BOX(P, 8.6, 0.06, 7.6, 0, 0.03, 0, CO[1]); BIEN_NGHIENG(P, -2.7, 3.2); CO_NHEO(P, 3.4, 0.06, 3.0, 3.0, o.mau) }, { chan: [_quanh(-2.7, 3.2, 0.2), _quanh(3.4, 3.0, 0.15)] }),
  mucCap('vuon-chim-cap-2', 'Vườn chim của lớp cấp 2', 2, 20, 14, [{ k: K_LONG(8, 6.5, 4.8), x: -5.2, z: -2.4 }, { k: K_HO, x: 5.6, z: -2.9 }, { k: K_TRU, x: 8.3, z: 3.2 }],
    (P, o) => { BOX(P, 19.6, 0.06, 13.6, 0, 0.03, 0, CO[1]); BOX(P, 2.6, 0.08, 5.4, 0, 0.04, 4.1, MAU.duong); BOX(P, 16, 0.08, 1.8, 0, 0.042, 2.2, MAU.duong); congChim(P, o, 5.8, 5); CAY(P, -8.6, 4.6, 1.2, LA[1]) },
    { chan: [_quanh(-2.5, 5.8, 0.3), _quanh(2.5, 5.8, 0.3), _quanh(-8.6, 4.6, 0.4)], diem: [{ x: 0, z: 6.5, nhan: 'Vào vườn chim' }] }),
  mucCap('vuon-chim-cap-3', 'Vườn chim của lớp cấp 3', 3, 28, 20, [{ k: K_LONG(10, 8, 6), x: -7.6, z: -4.4 }, { k: K_LONG(), x: 7.9, z: -5.8, gon: 1 }, { k: K_HO, x: 6.6, z: 3.0 }, { k: K_TRU, x: -11.6, z: 4.6 }, { k: K_TRU, x: -3.4, z: 5.4 }],
    (P, o) => { BOX(P, 27.6, 0.06, 19.6, 0, 0.03, 0, CO[1]); BOX(P, 2.8, 0.08, 9.0, 0, 0.04, 5.3, MAU.duong); BOX(P, 24, 0.08, 1.9, 0, 0.042, 1.2, MAU.duong); congChim(P, o, 8.8, 6); CAY(P, 12.2, 7.4, 1.3, LA[1]); CAY(P, -12.4, 8.4, 1.1, LA[2]); CAY(P, 12.9, 0.6, 1.1, LA[2]) },
    { chan: [_quanh(-3, 8.8, 0.3), _quanh(3, 8.8, 0.3), _quanh(12.2, 7.4, 0.4), _quanh(-12.4, 8.4, 0.4), _quanh(12.9, 0.6, 0.4)], diem: [{ x: 0, z: 9.5, nhan: 'Vào vườn chim' }] }),
  // ── khu khủng long ──
  mucCap('khu-khung-long-cap-1', 'Khu khủng long của lớp cấp 1', 1, 11, 10, [{ k: K_BAI('rung'), x: 0, z: -0.7 }],
    (P, o) => { BOX(P, 10.6, 0.06, 9.6, 0, 0.03, 0, '#cfe3a8'); CO_NHEO(P, -4.3, 1.5, 3.1, 1.3, o.mau); XUONG_TO(P, -3.3, 4.2, 0.2) }, { chan: [[-4.7, -1.9, 3.8, 4.6]] }),
  mucCap('khu-khung-long-cap-2', 'Khu khủng long của lớp cấp 2', 2, 22, 15, [{ k: K_BAI('rung'), x: -5.6, z: -2.6 }, { k: K_BAI('dam'), x: 5.6, z: -2.6 }, { k: K_CONG_NGA, x: 0, z: 5.6 }],
    (P, o) => {
      BOX(P, 21.6, 0.06, 14.6, 0, 0.03, 0, '#cfe3a8'); BOX(P, 3.0, 0.08, 4.4, 0, 0.04, 5.0, CT.dat); BOX(P, 19, 0.08, 1.8, 0, 0.042, 2.7, CT.dat); for (const s of [-1, 1]) DUONG_XI(P, s * 9.4, 5.6, 1.0, 5)
      DAU_CHAN(P, -6.4, 2.6, 1.3); DAU_CHAN(P, -4.6, 3.0, 1.5); DAU_CHAN(P, 4.4, 2.5, -1.4); XUONG_TO(P, 6.2, 5.6, -0.3)
    }, { chan: [_quanh(-9.4, 5.6, 0.4), _quanh(9.4, 5.6, 0.4), [4.8, 7.6, 5.0, 6.2]] }),
  mucCap('khu-khung-long-cap-3', 'Khu khủng long của lớp cấp 3', 3, 32, 24,
    [{ k: K_BAI('bang'), x: -8.6, z: -7.4, gon: 1 }, { k: K_BAI('nui-lua'), x: 8.6, z: -7.4, gon: 1 }, { k: K_BAI('rung'), x: -8.6, z: 2.6, gon: 1 }, { k: K_BAI('dam'), x: 8.6, z: 2.6, gon: 1 }, { k: K_MAY, x: 0, z: -7.0 }, { k: K_CONG_NGA, x: 0, z: 10.2 }],
    (P, o) => {
      BOX(P, 31.6, 0.06, 23.6, 0, 0.03, 0, '#cfe3a8'); BOX(P, 3.4, 0.08, 15.4, 0, 0.04, 3.6, CT.dat); BOX(P, 28, 0.08, 1.9, 0, 0.042, -2.4, CT.dat); BOX(P, 28, 0.08, 1.6, 0, 0.042, 7.7, CT.dat); for (const s of [-1, 1]) DUONG_XI(P, s * 14.2, 10.0, 1.0, 5)
      DAU_CHAN(P, 0.4, 6.0, 3.0); DAU_CHAN(P, -0.5, 4.4, 3.3); DAU_CHAN(P, 0.4, 2.8, 3.0); DAU_CHAN(P, -9.0, -2.5, 1.4); DAU_CHAN(P, 9.4, 7.6, -1.5); XUONG_TO(P, 8.6, 10.2, 0.2); XUONG_TO(P, -8.6, 10.2, -0.2)
    }, { chan: [_quanh(-14.2, 10.0, 0.4), _quanh(14.2, 10.0, 0.4), [7.2, 10.0, 9.6, 10.8], [-10.0, -7.2, 9.6, 10.8]] }),
  // ── bảo tàng sưu tầm ──
  mucCap('bao-tang-cap-1', 'Bảo tàng sưu tầm của lớp cấp 1', 1, 9, 7, [{ k: K_BANG_ST, x: 0, z: -2.6 }, { k: K_BAN(4, 0), x: -2.2, z: 0 }, { k: K_BAN(4, 2), x: 2.2, z: 0 }],
    (P) => { BOX(P, 8.6, 0.06, 6.6, 0, 0.03, 0, MAU.gach[0]) }),
  mucCap('bao-tang-cap-2', 'Bảo tàng sưu tầm của lớp cấp 2', 2, 17, 12,
    [{ k: K_SANH_BT(8), x: 0, z: -3.6 }, { k: K_BAN(5, 0), x: -5.3, z: 1.2 }, { k: K_BAN(5, 1), x: 5.3, z: 1.2 }, { k: K_BAN(5, 2), x: -5.3, z: 3.8 }, { k: K_BAN(5, 3), x: 5.3, z: 3.8 }, { k: K_VAT(0), x: 0, z: 2.4 }],
    (P) => { BOX(P, 16.6, 0.06, 11.6, 0, 0.03, 0, MAU.gach[0]); BOX(P, 4.6, 0.08, 6.6, 0, 0.04, 2.5, MAU.gach[1]) }),
  mucCap('bao-tang-cap-3', 'Bảo tàng sưu tầm của lớp cấp 3', 3, 24, 17,
    [{ k: K_SANH_BT(12), x: 0, z: -6.2 }, ...[-1.6, 0.9, 3.4, 5.9].flatMap((z, i) => [{ k: K_BAN(5, i), x: -7.2, z }, { k: K_BAN(5, i + 3), x: 7.2, z }]), { k: K_VAT(1), x: 0, z: 1.2 }],
    (P, o) => { BOX(P, 23.6, 0.06, 16.6, 0, 0.03, 0, MAU.gach[0]); BOX(P, 7.6, 0.08, 12.4, 0, 0.04, 2.0, MAU.gach[1]); for (const s of [-1, 1]) CO_NHEO(P, s * 10.9, 0.06, -5.0, 3.6, o.mau, -s) },
    { chan: [_quanh(-10.9, -5.0, 0.15), _quanh(10.9, -5.0, 0.15)] }),
  // ── chợ phiên ──
  mucCap('cho-phien-cap-1', 'Chợ phiên của lớp cấp 1', 1, 10, 7, [{ k: K_SAP(0), x: -2.5, z: -0.9 }, { k: K_SAP(4, CT.canhBao), x: 2.5, z: -0.9 }, { k: K_CHIEU, x: 0, z: 1.4 }],
    (P, o) => { BOX(P, 9.6, 0.06, 6.6, 0, 0.03, 0, MAU.duong); congCho(P, o, 2.7, 9, false) }, { chan: [_quanh(-4.5, 2.7, 0.2), _quanh(4.5, 2.7, 0.2)] }),
  mucCap('cho-phien-cap-2', 'Chợ phiên của lớp cấp 2', 2, 18, 12,
    [{ k: K_SAP(0), x: -5.6, z: -3.7 }, { k: K_SAP(2, CT.xanh), x: 0, z: -3.7 }, { k: K_SAP(4, CT.canhBao), x: 5.6, z: -3.7 }, { k: K_SAP(1, CT.hong), x: -6.9, z: 1.6, ry: Math.PI / 2 }, { k: K_SAP(3, CT.tim), x: 6.9, z: 1.6, ry: -Math.PI / 2 }, { k: K_DEN_LONG, x: 0, z: 1.0 }],
    (P, o) => { BOX(P, 17.6, 0.06, 11.6, 0, 0.03, 0, MAU.duong); congCho(P, o, 5.0, 6) }, { chan: [_quanh(-3, 5.0, 0.2), _quanh(3, 5.0, 0.2)], diem: [{ x: 0, z: 5.6, nhan: 'Vào chợ phiên' }] }),
  mucCap('cho-phien-cap-3', 'Chợ phiên của lớp cấp 3', 3, 28, 18,
    [...[0, 1, 2, 3, 4].map((i) => ({ k: K_SAP(i, [null, CT.hong, CT.xanh, CT.tim, CT.canhBao][i]), x: -11.2 + i * 5.6, z: -6.7 })),
      { k: K_SAP(2, CT.cam), x: -11.9, z: -1.4, ry: Math.PI / 2, gon: 1 }, { k: K_SAP(0, CT.xanh), x: -11.9, z: 3.0, ry: Math.PI / 2, gon: 1 }, { k: K_SAP(4), x: 11.9, z: -1.4, ry: -Math.PI / 2, gon: 1 }, { k: K_SAP(1, CT.hong), x: 11.9, z: 3.0, ry: -Math.PI / 2, gon: 1 },
      { k: K_DEN_LONG, x: 0, z: -0.6 }, { k: K_CHIEU, x: -4.8, z: 1.4 }, { k: K_CHIEU, x: 4.8, z: 1.4 }],
    (P, o) => { BOX(P, 27.6, 0.06, 17.6, 0, 0.03, 0, MAU.duong); DIA(P, 3.0, 0, 0.07, -0.6, MAU.gach[1], 10); congCho(P, o, 7.8, 7) }, { chan: [_quanh(-3.5, 7.8, 0.2), _quanh(3.5, 7.8, 0.2)], diem: [{ x: 0, z: 8.5, nhan: 'Vào chợ phiên' }] }),
  // ── khu cắm trại bắt côn trùng ──
  mucCap('cam-trai-con-trung-cap-1', 'Khu cắm trại bắt côn trùng cấp 1', 1, 10, 8,
    [{ k: K_LEU(), x: -2.9, z: -2.0 }, { k: K_BANG_CT, x: 2.6, z: -3.2 }, { k: K_VOT, x: 0.4, z: -0.9 }, { k: K_BUI(0), x: 3.9, z: 0.3 }, { k: K_BUI(1), x: 0.6, z: 1.7 }, { k: K_BUI(2), x: -3.9, z: 1.9 }],
    (P) => { BOX(P, 9.6, 0.06, 7.6, 0, 0.03, 0, CO[2]) }),
  mucCap('cam-trai-con-trung-cap-2', 'Khu cắm trại bắt côn trùng cấp 2', 2, 18, 13,
    [{ k: K_LEU(), x: -6.0, z: -4.2 }, { k: K_LEU(CT.cam), x: -2.2, z: -4.6 }, { k: K_BANG_CT, x: 4.6, z: -5.4 }, { k: K_LUA, x: 0.6, z: 0.2 }, { k: K_AO, x: 6.3, z: 0.6 }, { k: K_VOT, x: -6.6, z: 0.2 },
      { k: K_BUI(0), x: -7.8, z: 3.4 }, { k: K_BUI(1), x: -3.6, z: 3.0 }, { k: K_BUI(2), x: 3.0, z: 3.9 }, { k: K_BUI(3), x: 8.2, z: -4.2 }, { k: K_BUI(4), x: 2.2, z: -3.4 }],
    (P, o) => { BOX(P, 17.6, 0.06, 12.6, 0, 0.03, 0, CO[2]); CO_NHEO(P, 8.2, 0.06, 5.6, 3.4, o.mau, -1) }, { chan: [_quanh(8.2, 5.6, 0.15)] }),
  mucCap('cam-trai-con-trung-cap-3', 'Khu cắm trại bắt côn trùng cấp 3', 3, 26, 18,
    [{ k: K_LEU(), x: -10.2, z: -6.2 }, { k: K_LEU(CT.cam), x: -6.2, z: -6.8 }, { k: K_LEU(CT.xanh), x: -2.2, z: -6.2 }, { k: K_NHA_BAT, x: 4.4, z: -6.4 }, { k: K_BANG_CT, x: 10.2, z: -7.4 }, { k: K_LUA, x: -4.4, z: 0.2 }, { k: K_AO, x: 6.4, z: 1.0 }, { k: K_VOT, x: -10.8, z: 0.2 },
      { k: K_BUI(0), x: -11.4, z: 5.4 }, { k: K_BUI(1), x: -7.4, z: 4.6 }, { k: K_BUI(2), x: -2.6, z: 5.8 }, { k: K_BUI(3), x: 1.6, z: 3.4 }, { k: K_BUI(4), x: 10.8, z: 4.6 }, { k: K_BUI(0), x: 11.6, z: -2.6 }, { k: K_BUI(1), x: 0.6, z: -2.6 }, { k: K_BUI(2), x: 8.6, z: 6.4 }],
    (P, o) => { BOX(P, 25.6, 0.06, 17.6, 0, 0.03, 0, CO[2]); CO_NHEO(P, 0, 0.06, 7.6, 4.2, o.mau); for (const s of [-1, 1]) DEN_COT(P, s * 3.6, 7.8, 2.4) }, { chan: [_quanh(0, 7.6, 0.15), _quanh(-3.6, 7.8, 0.2), _quanh(3.6, 7.8, 0.2)] }),
  // ── sáu mục lẻ ──
  {
    ma: 'lo-ap-trung', ten: 'Nhà ấp trứng', nhom: 'khac', rong: 8, sau: 8,
    chan: [[-2.45, 2.45, -3.75, 1.2], ...O_TRUNG.map((x) => _quanh(x, 2.1, 0.55)), [2.6, 3.7, -1.2, 0], _quanh(-1.7, 1.5, 0.12), _quanh(1.7, 1.5, 0.12), _quanh(3.0, -3.2, 0.15)],
    diem: O_TRUNG.map((x) => ({ x, z: 3.3, nhan: 'Ấp trứng' })),
    choTrung: O_TRUNG.map((x) => ({ x, y: 0.36, z: 2.1 })),
    ve: (P, o) => nhaApTrung(P, o),
  },
  {
    ma: 'ben-cang-nho', ten: 'Bến cảng nhỏ', nhom: 'khac', rong: 16, sau: 12,
    nuoc: [[-7.8, 7.8, -5.8, 1.0]], loiDi: [[-4.8, -2.4, -4.6, 1.0]],
    chan: [[-7.4, -4.2, 2.8, 5.2], _quanh(3.2, 2.75, 0.7), [-0.3, 1.6, 2.2, 4.0], _quanh(-7.0, 1.5, 0.25), _quanh(-1.8, 1.5, 0.25), _quanh(5.6, 1.5, 0.25), _quanh(7.2, 1.5, 0.25), _quanh(6.9, 4.8, 0.2), _quanh(-7.2, 2.4, 0.15)],
    diem: [{ x: -3.6, z: -3.8, nhan: 'Lên tàu' }, { x: 0.6, z: 4.8, nhan: 'Xem hàng về bến' }, { x: 3.2, z: 4.3, nhan: 'Xem cần cẩu' }],
    choThuyen: [{ x: -6.3, z: -2.0, ry: 0 }],
    ve: (P, o) => benCang(P, o),
  },
  {
    ma: 'chuong-nong-trai', ten: 'Chuồng thú nông trại của lớp', nhom: 'khac', rong: 18, sau: 14,
    nuoc: [[2.1, 5.1, 2.1, 5.1]],
    chan: [[-8.1, -2.3, -5.9, -1.25], ...vien(-1.35, 8.55, -6.55, 0.55, 0.3), ...vien(-8.55, -3.25, 1.45, 6.35, 0.3), _quanh(7.6, 4.4, 0.2), _quanh(-1.4, 5.0, 0.4), _quanh(-8.2, -0.6, 0.15)],
    diem: [{ x: 3.6, z: 1.1, nhan: 'Xem thú nông trại' }, { x: -5.9, z: 6.8, nhan: 'Xem sân gà' }, { x: 3.6, z: 6.2, nhan: 'Xem ao vịt' }, { x: -5.2, z: -0.5, nhan: 'Vào kho rơm' }],
    choThu: [...[-3.9, -1.2].flatMap((z) => [1.0, 3.7, 6.4].map((x) => ({ x, y: 0.08, z, kieu: 'bo', vua: 2.4 }))), { x: -5.2, y: 0.07, z: 4.6, kieu: 'bo', vua: 1.1 }, { x: -6.9, y: 0.07, z: 5.0, kieu: 'bo', vua: 1.1 },
      { x: 3.1, y: 0.14, z: 3.4, kieu: 'nuoc', vua: 1.2 }, { x: 4.5, y: 0.14, z: 4.3, kieu: 'nuoc', vua: 1.2 }],
    ve: (P, o) => chuongNongTrai(P, o),
  },
  {
    ma: 'tram-cham-soc-thu', ten: 'Trạm chăm sóc thú', nhom: 'khac', rong: 10, sau: 8,
    chan: [[-2.6, 2.6, -3.4, -0.4], ...vien(-4.15, -2.05, 0.55, 2.65, 0.3), ...vien(1.8, 4.2, 0.7, 2.1, 0.25), [-0.65, 1.45, 2.1, 2.7], [-4.65, -4.35, -0.4, 0.8]],
    diem: [{ x: -3.1, z: 3.3, nhan: 'Tắm cho thú' }, { x: 3.0, z: 2.9, nhan: 'Chải lông cho thú' }, { x: 0.4, z: 3.4, nhan: 'Cho thú ăn' }, { x: -1.2, z: 0.3, nhan: 'Khám cho thú' }],
    choThu: [{ x: -3.1, y: 0.78, z: 1.6, kieu: 'tam', vua: 1.3 }, { x: 2.7, y: 0.98, z: 1.4, kieu: 'ban', vua: 1.3 }],
    ve: (P, o) => tramChamSoc(P, o),
  },
  {
    ma: 'dai-quan-sat', ten: 'Đài quan sát', nhom: 'khac', rong: 7, sau: 7,
    chan: [...vien(-2.5, 2.5, -2.5, 2.5), [2.5, 2.95, -1.0, -0.2]], diem: [{ x: 0, z: 3.2, nhan: 'Lên đài quan sát' }],
    choDung: [{ x: -0.3, y: 5.4, z: 0.2, nhan: 'ngắm cảnh' }, { x: 0.7, y: 5.4, z: 0.6, nhan: 'nhìn ống nhòm' }],
    ve: (P, o) => daiQuanSat(P, o),
  },
  {
    ma: 'cong-vung-khac', ten: 'Cổng sang vùng khác', nhom: 'khac', rong: 8, sau: 8,
    chan: [[-2.95, 2.95, -0.8, 0.8], _quanh(-2.9, 1.0, 0.35), _quanh(2.9, 1.0, 0.35), _quanh(3.4, 2.7, 0.2)], diem: [{ x: 0, z: 2.2, nhan: 'Sang vùng khác' }],
    ve: (P, o) => congVungKhac(P, o),
  },
)
