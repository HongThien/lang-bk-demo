// KHO HÌNH — MẢNG NHÀ (mặt ngoài). Luật: PHONG-CACH.md. 24 kiểu dáng × 4 cỡ + chi tiết thay được (cửa, cửa sổ, hàng rào, cổng).
// ĐANG ĐƯỢC ../main.js NHẬP (không đổi tên, không đổi tham số): buildHouse, TUONG, MAI, KHUNG, KIEU, CO, TEN_NHA.
// CẦN THÊM Ở LÕI: GABLE_X (mái hai dốc nóc dọc x) · LECH (mái lệch một dốc) · NON (nón nhiều cạnh) · PHANG (mảnh phẳng theo đa giác) · TRON (đĩa phẳng) · MAN (thân thuyền: đa giác mặt bằng dựng lên, bóp đáy)
// CẦN THÊM Ở LÕI: LANG (lăng trụ theo mặt cắt, xoay được) · VOM (nửa trụ nằm) · CHOM (nửa cầu) · DIA (trụ nằm, trục theo z)
//   · TRU (trụ có MẶT PHẲNG quay ra trước, y = đáy) · THAP (chóp cụt đáy chữ nhật) · XIEN (hộp nghiêng) · VANH (vành phẳng nằm ngang)
//   · dam (làm đậm một màu). Đang viết tạm ở đầu file này.
import * as THREE from 'three'
import { BOX, CYL, BALL, GABLE, HIP, THEM } from './loi.js'

// Bảng màu: chỉ THÊM vào cuối, không đổi thứ tự (nhà của em lưu theo màu đã chọn).
export const TUONG = ['#f6dcae', '#f0b8bc', '#bcdcee', '#d4ecb9', '#f9e598', '#dcc8f2', '#f7bd8f', '#fbf4e6', '#c9e7e0', '#e3a587', '#9fc3b1', '#c7b8a4']
export const MAI = ['#b5523b', '#6b8fb5', '#4f7f5a', '#8a5a44', '#58606f', '#c9a227', '#a04668', '#d9773c', '#3f9aa0', '#7b5ea7']
export const KHUNG = { go: '#8b5a2b', dong: '#b87333', bac: '#c9ccd6', vang: '#f5c542' }
// `kieu` là MÃ GỐC của kiểu nhà: không đổi tên, không dùng lại cho kiểu khác. Chỉ thêm vào cuối.
export const KIEU = ['mai_ngoi', 'nha_ong', 'biet_thu', 'nha_go', 'nha_cay',
  'nha_san', 'mai_la', 'ba_gian', 'nha_nam', 'nha_tuyet',
  'nha_pho', 'gach_do', 'tiem_banh', 'thung_hang', 'mai_vom',
  'nha_kinh', 'coi_xay', 'lau_dai', 'thap_dong_ho', 'hai_dang',
  'nha_thuyen', 'chu_a', 'nong_trai', 'nha_choi']
export const TEN_KIEU = {
  mai_ngoi: 'Nhà mái ngói', nha_ong: 'Nhà ống', biet_thu: 'Biệt thự', nha_go: 'Nhà gỗ', nha_cay: 'Nhà cây',
  nha_san: 'Nhà sàn', mai_la: 'Nhà mái lá', ba_gian: 'Nhà ba gian', nha_nam: 'Nhà nấm', nha_tuyet: 'Nhà tuyết',
  nha_pho: 'Nhà phố ban công', gach_do: 'Nhà gạch đỏ', tiem_banh: 'Tiệm bánh', thung_hang: 'Nhà thùng hàng', mai_vom: 'Nhà mái vòm',
  nha_kinh: 'Nhà kính trồng cây', coi_xay: 'Cối xay gió', lau_dai: 'Lâu đài nhỏ', thap_dong_ho: 'Tháp đồng hồ', hai_dang: 'Nhà hải đăng',
  nha_thuyen: 'Nhà thuyền', chu_a: 'Nhà chữ A', nong_trai: 'Nhà nông trại', nha_choi: 'Nhà chòi',
}
export const CO = [
  { ten: 'nhỏ', w: 3.2, d: 3.2, tang: 1, lot: 5 },
  { ten: 'vừa', w: 4.4, d: 4.2, tang: 2, lot: 6.2 },
  { ten: 'lớn', w: 6.0, d: 5.2, tang: 3, lot: 8 },
  { ten: 'đại', w: 8.4, d: 6.4, tang: 4, lot: 9.4 }, // mỗi lô của phố rộng 10
]
export const TEN_NHA = ['Tổ Ấm Xanh', 'Nhà Gió', 'Vườn Mây', 'Cánh Diều', 'Hiên Nắng', 'Mái Đỏ', 'Nhà Thỏ', 'Góc Nhỏ', 'Hoa Hướng Dương', 'Bến Cá', 'Đồi Sao', 'Nhà Mèo', 'Khu Vườn Kẹo', 'Lâu Đài Cát', 'Trạm Dừng Gió', 'Nhà Bánh Quy']

// CHI TIẾT THAY ĐƯỢC — trường TUỲ CHỌN của một căn nhà. Thiếu trường nào thì phần đó ra kiểu mặc định của kiểu nhà.
//   h.cua      ∈ CUA      kiểu cửa chính          h.cuaMau  màu cánh cửa (mặc định nâu gỗ)
//   h.cuaSo    ∈ CUA_SO   kiểu cửa sổ
//   h.raoKieu  ∈ RAO      kiểu hàng rào (màu vẫn là h.rao)
//   h.cong     ∈ CONG     kiểu cổng (thiếu = để ngỏ như bản cũ)
// Mã ở đây cũng là MÃ GỐC: không đổi tên, chỉ thêm vào cuối.
export const CUA = ['phang', 'o_kinh', 'vom', 'hai_canh', 'mai_hien', 'tron']
export const CUA_SO = ['vuong', 'o_thap', 'tron', 'vom', 'chop', 'bon_hoa']
export const RAO = ['coc', 'thanh_ngang', 'tuong', 'bui_cay', 'sat', 'da', 'tre', 'day_thung']
export const CONG = ['tru_den', 'canh_go', 'mai_che', 'vom_hoa', 'vom_da', 'xa_ngang']
export const TEN_CUA = { phang: 'Cửa phẳng', o_kinh: 'Cửa ô kính', vom: 'Cửa vòm', hai_canh: 'Cửa hai cánh', mai_hien: 'Cửa có mái hiên', tron: 'Cửa tròn' }
export const TEN_CUA_SO = { vuong: 'Cửa sổ vuông', o_thap: 'Cửa sổ chữ thập', tron: 'Cửa sổ tròn', vom: 'Cửa sổ vòm', chop: 'Cửa sổ cánh chớp', bon_hoa: 'Cửa sổ bồn hoa' }
export const TEN_RAO = { coc: 'Rào cọc', thanh_ngang: 'Rào thanh ngang', tuong: 'Tường thấp', bui_cay: 'Rào cây xanh', sat: 'Rào sắt', da: 'Rào đá', tre: 'Rào tre đan', day_thung: 'Rào dây thừng' }
export const TEN_CONG = { tru_den: 'Cổng trụ đèn', canh_go: 'Cổng cánh gỗ', mai_che: 'Cổng có mái', vom_hoa: 'Cổng vòm hoa', vom_da: 'Cổng vòm đá', xa_ngang: 'Cổng xà ngang' }

// ───────────────────────── hàm dựng hình viết tạm (xem dòng CẦN THÊM Ở LÕI) ─────────────────────────
const PI = Math.PI
// lăng trụ: mặt cắt `pts` (đa giác trong mặt xy) kéo dài `d` theo z, tâm ở (x, z), y = gốc mặt cắt; ry xoay quanh trục đứng (ry = π/2: trục x của mặt cắt quay về −z)
function LANG(P, pts, d, x, y, z, col, ry = 0) {
  const s = new THREE.Shape(); pts.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b))); s.closePath()
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col)
}
const GABLE_X = (P, w, h, d, x, y, z, col) => LANG(P, [[-d / 2, 0], [d / 2, 0], [0, h]], w, x, y, z, col, PI / 2) // mái 2 dốc, nóc dọc theo x (w = chiều dài nóc, d = khẩu độ)
const LECH = (P, w, hTrai, hPhai, d, x, y, z, col, ry = 0) => LANG(P, [[-w / 2, 0], [w / 2, 0], [w / 2, hPhai], [-w / 2, hTrai]], d, x, y, z, col, ry) // mái lệch một dốc
// nửa trụ nằm (vòm), trục theo z, mặt phẳng ở đáy y; sy bóp / kéo chiều cao
function VOM(P, r, len, x, y, z, col, ry = 0, seg = 6, sy = 1) {
  const g = new THREE.CylinderGeometry(r, r, len, seg, 1, false, PI / 2, PI); g.rotateX(PI / 2); if (sy !== 1) g.scale(1, sy, 1); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col)
}
// nửa cầu (chỏm), đáy ở y
function CHOM(P, r, x, y, z, col, sx = 1, sy = 1, sz = 1, ws = 8, hs = 3, phang = false) {
  let g = new THREE.SphereGeometry(r, ws, hs, PI / ws, PI * 2, 0, PI / 2); g.scale(sx, sy, sz)
  if (phang) { g = g.toNonIndexed(); g.computeVertexNormals() }
  g.translate(x, y, z); THEM(P, g, col)
}
// đĩa / trụ nằm, trục theo z, (x, y, z) là tâm; chỉ có vành + mặt trước (mặt sau áp vào tường)
function DIA(P, r, len, x, y, z, col, seg = 8, ry = 0) {
  const a = new THREE.CylinderGeometry(r, r, len, seg, 1, true); a.rotateX(PI / 2)
  const b = new THREE.CircleGeometry(r, seg); b.rotateZ(-PI / 2); b.translate(0, 0, len / 2)
  for (const g of [a, b]) { if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col) }
}
// trụ đứng có một MẶT PHẲNG quay ra trước (+z); y = đáy. rt = 0 là chóp nón.
function TRU(P, rt, rb, h, x, y, z, col, seg = 8) { const g = new THREE.CylinderGeometry(rt, rb, h, seg, 1, false, PI / seg); g.translate(x, y + h / 2, z); THEM(P, g, col) }
const NON = (P, r, h, x, y, z, col, seg = 8) => TRU(P, 0, r, h, x, y, z, col, seg)
// chóp cụt đáy chữ nhật w × d, mặt trên k lần đáy; y = đáy
function THAP(P, w, d, k, h, x, y, z, col) { const g = new THREE.CylinderGeometry(Math.SQRT1_2 * k, Math.SQRT1_2, 1, 4, 1, false, PI / 4); g.scale(w, h, d); g.translate(x, y + h / 2, z); THEM(P, g, col) }
// hộp nghiêng: xoay quanh z, rồi x, rồi y; (x, y, z) là tâm
function XIEN(P, w, h, d, x, y, z, col, rx = 0, ry = 0, rz = 0) { const g = new THREE.BoxGeometry(w, h, d); if (rz) g.rotateZ(rz); if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col) }
// vành phẳng nằm ngang (nhìn từ trên xuống là một cái vòng)
function VANH(P, r0, r1, x, y, z, col, seg = 8) { const g = new THREE.RingGeometry(r0, r1, seg, 1, PI / seg - PI / 2); g.rotateX(-PI / 2); g.translate(x, y, z); THEM(P, g, col) }
// mảnh phẳng quay ra +z (khung cửa, đố kính): đa giác `pts` trong mặt xy, đặt ở z
function PHANG(P, pts, x, y, z, col) { const s = new THREE.Shape(); pts.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b))); s.closePath(); const g = new THREE.ShapeGeometry(s); g.translate(x, y, z); THEM(P, g, col) }
function TRON(P, r, x, y, z, col, seg = 8) { const g = new THREE.CircleGeometry(r, seg); g.rotateZ(-PI / 2); g.translate(x, y, z); THEM(P, g, col) }
const dam = (col, k = 0.85) => '#' + new THREE.Color(col).multiplyScalar(k).getHexString()
const cot = (n, w) => Array.from({ length: n }, (_, i) => -w / 2 + (i + 0.5) * (w / n)) // n vị trí chia đều trên bề ngang w

const KINH = '#7fb4d6', CUA_MAU = '#7a4a2a', VIEN = '#fff8e8', VANG = '#f5c542', DEN = '#444a58', DEN_VANG = '#fff2b3'
const DA = '#a9a4b8', DA2 = '#8d889c', GO = '#a8763f', GO2 = '#8a5a30', GO3 = '#c98b5e', LA = '#4fa35a', LA2 = '#6cc27a'

// ───────────────────────── chi tiết: cửa, cửa sổ ─────────────────────────
// Vẽ trong toạ độ riêng: mặt tường là z = 0, nhìn ra +z. Cửa: chân cửa ở y = 0. Cửa sổ: tâm ở gốc.
const VE_CUA = {
  phang: (Q, m) => BOX(Q, 0.9, 1.7, 0.12, 0, 0.85, 0.06, m.cua),
  o_kinh: (Q, m) => { BOX(Q, 1.06, 1.8, 0.08, 0, 0.9, 0.04, VIEN); BOX(Q, 0.9, 1.7, 0.12, 0, 0.85, 0.06, m.cua); BOX(Q, 0.52, 0.52, 0.05, 0, 1.22, 0.13, KINH); BOX(Q, 0.1, 0.1, 0.08, 0.3, 0.78, 0.14, VANG) },
  vom: (Q, m) => { BOX(Q, 1.14, 1.25, 0.08, 0, 0.625, 0.04, VIEN); VOM(Q, 0.57, 0.08, 0, 1.25, 0.04, VIEN, 0, 5); BOX(Q, 0.9, 1.25, 0.12, 0, 0.625, 0.06, m.cua); VOM(Q, 0.45, 0.12, 0, 1.25, 0.06, m.cua, 0, 5); BOX(Q, 0.1, 0.1, 0.08, 0.28, 0.8, 0.14, VANG) },
  hai_canh: (Q, m) => { BOX(Q, 1.5, 1.86, 0.08, 0, 0.93, 0.04, VIEN); for (const s of [-1, 1]) { BOX(Q, 0.64, 1.75, 0.12, s * 0.335, 0.875, 0.06, m.cua); BOX(Q, 0.08, 0.22, 0.08, s * 0.1, 0.9, 0.14, VANG) } },
  mai_hien: (Q, m) => {
    BOX(Q, 1.06, 1.8, 0.08, 0, 0.9, 0.04, VIEN); BOX(Q, 0.9, 1.7, 0.12, 0, 0.85, 0.06, m.cua); BOX(Q, 0.1, 0.1, 0.08, 0.3, 0.8, 0.14, VANG)
    LANG(Q, [[0, 0], [0, 0.3], [-0.62, 0]], 1.36, 0, 1.86, 0, m.mai, PI / 2); BOX(Q, 1.2, 0.12, 0.4, 0, 0.06, 0.2, DA)
  },
  tron: (Q, m) => { DIA(Q, 0.9, 0.08, 0, 0.86, 0.04, VIEN); DIA(Q, 0.76, 0.14, 0, 0.86, 0.07, m.cua); BOX(Q, 0.12, 0.12, 0.08, 0, 0.86, 0.17, VANG); BOX(Q, 1.1, 0.1, 0.36, 0, 0.05, 0.18, DA) },
}
const RONG_CUA = { phang: 0.9, o_kinh: 1.06, vom: 1.14, hai_canh: 1.5, mai_hien: 1.36, tron: 1.8 }
const VOM_SO = (k) => [[-0.4, -0.45], [0.4, -0.45], [0.4, 0.15], [0.28, 0.43], [0, 0.55], [-0.28, 0.43], [-0.4, 0.15]].map(([a, b]) => [a * k, b * k + (k - 1) * 0.02])
const VE_CUA_SO = { // mỗi kiểu không quá 32 tam giác (nhà cỡ đại có tới 16 cửa sổ)
  vuong: (Q) => BOX(Q, 0.8, 0.9, 0.1, 0, 0, 0.05, KINH),
  o_thap: (Q) => { BOX(Q, 0.96, 1.06, 0.07, 0, 0, 0.035, VIEN); PHANG(Q, [[-0.4, -0.45], [0.4, -0.45], [0.4, 0.45], [-0.4, 0.45]], 0, 0, 0.074, KINH); PHANG(Q, [[-0.04, -0.45], [0.04, -0.45], [0.04, -0.04], [0.4, -0.04], [0.4, 0.04], [0.04, 0.04], [0.04, 0.45], [-0.04, 0.45], [-0.04, 0.04], [-0.4, 0.04], [-0.4, -0.04], [-0.04, -0.04]], 0, 0, 0.08, VIEN) },
  tron: (Q) => { DIA(Q, 0.5, 0.08, 0, 0, 0.04, VIEN); TRON(Q, 0.39, 0, 0, 0.084, KINH) },
  vom: (Q) => { PHANG(Q, VOM_SO(1.16), 0, 0, 0.03, VIEN); PHANG(Q, VOM_SO(1), 0, 0, 0.045, KINH); BOX(Q, 1.0, 0.1, 0.16, 0, -0.55, 0.08, VIEN) },
  chop: (Q, m) => { PHANG(Q, [[-0.28, -0.45], [0.28, -0.45], [0.28, 0.45], [-0.28, 0.45]], 0, 0, 0.03, KINH); for (const s of [-1, 1]) BOX(Q, 0.22, 0.9, 0.07, s * 0.38, 0, 0.035, m.mai) },
  bon_hoa: (Q) => { PHANG(Q, [[-0.4, -0.45], [0.4, -0.45], [0.4, 0.45], [-0.4, 0.45]], 0, 0, 0.03, KINH); BOX(Q, 0.92, 0.2, 0.26, 0, -0.52, 0.13, GO); BOX(Q, 0.74, 0.15, 0.2, 0, -0.36, 0.14, '#ff6b8b') },
}
// kiểu cửa / cửa sổ mặc định của từng kiểu nhà (5 kiểu cũ: phẳng + vuông như bản M0)
const MAC_DINH = {
  nha_san: ['phang', 'chop'], mai_la: ['phang', 'o_thap'], ba_gian: ['hai_canh', 'o_thap'], nha_nam: ['tron', 'tron'], nha_tuyet: ['vom', 'tron'],
  nha_pho: ['o_kinh', 'vuong'], gach_do: ['mai_hien', 'o_thap'], tiem_banh: ['o_kinh', 'bon_hoa'], thung_hang: ['o_kinh', 'vuong'], mai_vom: ['vom', 'vom'],
  nha_kinh: ['o_kinh', 'vuong'], coi_xay: ['vom', 'tron'], lau_dai: ['vom', 'vom'], thap_dong_ho: ['vom', 'vom'], hai_dang: ['o_kinh', 'o_thap'],
  nha_thuyen: ['o_kinh', 'tron'], chu_a: ['o_kinh', 'o_thap'], nong_trai: ['hai_canh', 'o_thap'], nha_choi: ['phang', 'vuong'],
}
function chiTiet(P, bang, kieu, mau, x, y, z, ry, s) {
  const Q = []; (bang[kieu] || Object.values(bang)[0])(Q, mau)
  for (const g of Q) { if (s !== 1) g.scale(s, s, s); if (ry) g.rotateY(ry); g.translate(x, y, z); P.push(g) }
}
function nguCanh(h, pick) {
  const c = CO[h.co], P = [], md = MAC_DINH[h.kieu] || ['phang', 'vuong']
  const mau = { cua: h.cuaMau || CUA_MAU, mai: h.mai, tuong: h.tuong }
  const kCua = VE_CUA[h.cua] ? h.cua : md[0], kSo = VE_CUA_SO[h.cuaSo] ? h.cuaSo : md[1]
  const k = { P, h, pick, co: h.co, c, W: c.w, D: c.d, T: c.tang, th: 2.3, H: c.tang * 2.3, tuong: h.tuong, mai: h.mai, gian: Math.max(1, Math.round(c.w / 2.2)), cuaRong: RONG_CUA[kCua] }
  k.cua = (x, z0, y = 0, ry = 0) => chiTiet(P, VE_CUA, kCua, mau, x, y, z0, ry, 1)                 // cửa chính: chân cửa ở (x, y, z0)
  k.cuaso = (x, y, z0, ry = 0, s = 1) => chiTiet(P, VE_CUA_SO, kSo, mau, x, y, z0, ry, s)          // cửa sổ: tâm ở (x, y), áp vào mặt z0
  k.hang = (n, y, z0) => { for (const x of cot(n, k.W)) k.cuaso(x, y, z0) }
  // vị trí cửa sổ tầng trệt trên mặt tiền rộng w: né cửa chính ở giữa
  k.xsTret = (w, n) => {
    const m = k.cuaRong / 2 + 0.6, ra = n < 2 ? [-(w / 2 - 0.62), w / 2 - 0.62] : cot(n, w).filter((x) => Math.abs(x) > 0.3)
    return ra.map((x) => Math.sign(x) * Math.max(Math.abs(x), m)).filter((x, i, a) => Math.abs(x) <= w / 2 - 0.5 && a.indexOf(x) === i)
  }
  return k
}

// ───────────────────────── 5 kiểu của bản thử M0 (giữ nguyên hình) ─────────────────────────
const VE = {}
VE.nha_cay = ({ P, D, T, mai }) => {
  const hh = 3 + T * 1.3
  CYL(P, 0.55, 0.8, hh, 0, hh / 2, -D / 2, '#7a5530', 7)
  BALL(P, 2.2 + T * 0.55, 0, hh + 0.6, -D / 2, '#4fa35a', 1.3, 0.9, 1.3)
  BALL(P, 1.4 + T * 0.3, -1.4, hh - 0.2, -D / 2 + 0.8, '#5fb869')
  BOX(P, 1.8 + T * 0.4, 1.3, 1.8, 0, hh + 0.2, -D / 2 + 0.2, '#d9b88a')
  GABLE(P, 2.2 + T * 0.4, 0.9, 2.0, 0, hh + 0.85, -D / 2 + 0.2, mai)
  BOX(P, 0.5, 2.4, 0.08, 0.9, 1.2, 0.0, '#9b7a4a')
  BOX(P, 1.6, 0.1, 1.0, 0, 0.05, 0.6, '#a8763f')
}
VE.nha_ong = (k) => {
  const { P, W, D, T, th, H, tuong, mai } = k, w2 = W * 0.7
  BOX(P, w2, H, D * 1.25, 0, H / 2, -D * 0.62, tuong)
  BOX(P, w2 + 0.3, 0.25, D * 1.25 + 0.3, 0, H + 0.12, -D * 0.62, '#444a58')
  BOX(P, w2 + 0.3, 0.5, 0.15, 0, H + 0.45, 0.1, tuong)
  for (let t = 0; t < T; t++) { const y = t * th + 1.4; k.cuaso(-w2 / 4, y, 0); k.cuaso(w2 / 4, y, 0); if (t > 0) BOX(P, w2 * 0.9, 0.12, 0.7, 0, t * th + 0.1, 0.35, '#ddd') }
  k.cua(0, 0); BOX(P, 1.4, 0.15, 0.7, 0, 1.9, 0.35, mai)
}
VE.biet_thu = (k) => {
  const { P, W, D, T, th, H, tuong, mai, gian } = k
  BOX(P, W, H, D, 0, H / 2, -D / 2, tuong)
  BOX(P, W * 0.45, H * 0.8, 1.2, W * 0.28, H * 0.4, 0.55, tuong)
  for (let i = 0; i < 2; i++) CYL(P, 0.14, 0.14, th * 0.9, -W * 0.3 + i * 0.9, th * 0.45, 0.9, '#f3f0e8', 6)
  BOX(P, 1.9, 0.18, 1.0, -W * 0.3 + 0.45, th * 0.92, 0.7, '#f3f0e8')
  HIP(P, W + 0.8, 1.7 + T * 0.3, D + 0.8, 0, H, -D / 2, mai)
  for (let t = 0; t < T; t++) k.hang(gian, t * th + 1.4, 0)
  k.cua(-W * 0.3 + 0.45, 0.9)
}
VE.nha_go = (k) => {
  const { P, W, D, T, th, H, gian } = k
  BOX(P, W, H, D, 0, H / 2, -D / 2, '#c28f55')
  for (let i = 0; i < 4; i++) BOX(P, W + 0.05, 0.08, D + 0.05, 0, 0.5 + i * (H / 4), -D / 2, '#a8763f')
  GABLE(P, W + 0.6, 1.7 + T * 0.3, D + 0.6, 0, H, -D / 2, '#7d4f2e')
  BOX(P, W, 0.12, 1.0, 0, 0.5, 0.5, '#9b7a4a')
  for (let i = 0; i < 5; i++) BOX(P, 0.08, 0.8, 0.08, -W / 2 + i * (W / 4), 0.9, 0.95, '#8a5a30')
  for (let t = 0; t < T; t++) k.hang(gian, t * th + 1.4, 0)
  k.cua(0, 0); CYL(P, 0.22, 0.22, 0.5, W / 2 - 0.5, 0.25, 0.7, '#8a5a30')
}
VE.mai_ngoi = (k) => {
  const { P, W, D, T, th, H, tuong, mai, gian } = k
  BOX(P, W, H, D, 0, H / 2, -D / 2, tuong)
  GABLE(P, W + 0.5, 1.5 + T * 0.35, D + 0.5, 0, H, -D / 2, mai)
  BOX(P, 0.55, 1.6, 0.55, W * 0.28, H + 0.9, -D * 0.6, '#9a6a4f')
  for (let t = 0; t < T; t++) k.hang(gian, t * th + 1.4, 0)
  k.cua(0, 0)
}

// ───────────────────────── LÔ 1: nhà sàn · nhà mái lá · nhà ba gian · nhà nấm · nhà tuyết ─────────────────────────
// Kiểu MỚI: thân nằm trong hộp x ∈ [−W/2, W/2], z ∈ [−D, 0,9]; cửa chính ở giữa mặt tiền; mái được đua ra.

// Nhà sàn: sàn trên cột, hiên trước có lan can, cầu thang giữa, mái dốc lớn nóc chạy ngang, hai đầu nóc có sừng gỗ bắt chéo.
VE.nha_san = (k) => {
  const { P, W, D, T, tuong, mai, gian, co } = k
  const s = 1.2 + T * 0.1, F = T >= 3 ? 2 : 1, hw = F * 2.25, zs = -1.1, y0 = s + 0.08
  const nf = Math.max(4, gian + 1 + ((gian + 1) % 2)), xf = Array.from({ length: nf }, (_, i) => -W / 2 + 0.2 + i * (W - 0.4) / (nf - 1))
  for (const x of xf) BOX(P, 0.2, y0 + hw, 0.2, x, (y0 + hw) / 2, -0.2, GO2)                      // cột trước chạy suốt lên mái
  for (let i = 0; i <= gian; i++) BOX(P, 0.22, s, 0.22, -W / 2 + 0.2 + i * (W - 0.4) / gian, s / 2, -D + 0.2, GO2)
  BOX(P, W, 0.16, D, 0, s, -D / 2, GO)
  BOX(P, W - 0.3, hw, D - 1.2, 0, y0 + hw / 2, (zs - D + 0.1) / 2, tuong)
  for (let i = 0; i < nf - 1; i++) if (i !== (nf - 2) / 2) for (const y of [0.4, 0.78]) BOX(P, xf[i + 1] - xf[i], 0.07, 0.07, (xf[i] + xf[i + 1]) / 2, y0 + y, -0.2, GO2)
  const yr = y0 + hw, hr = 1.5 + T * 0.3, zr = -D / 2 + 0.1
  GABLE_X(P, W + 1.0, hr, D + 1.1, 0, yr, zr, mai)
  for (const sx of [-1, 1]) for (const r of [-0.55, 0.55]) XIEN(P, 0.1, 1.1, 0.1, sx * (W / 2 + 0.42), yr + hr + 0.12, zr, GO2, r)
  const sw = Math.min(1.1, xf[nf / 2] - xf[nf / 2 - 1] - 0.3), n = 4
  for (let i = 0; i < n; i++) BOX(P, sw, 0.1, 0.24, 0, y0 - (i + 0.6) * (y0 / n), 0.04 + (i + 0.5) * 0.86 / n, GO3)
  for (const sx of [-1, 1]) XIEN(P, 0.08, 0.16, Math.hypot(y0, 0.9), sx * (sw / 2 + 0.04), y0 / 2 - 0.08, 0.45, GO2, Math.atan2(y0, 0.9))
  k.cua(0, zs, y0)
  for (let f = 0; f < F; f++) for (const x of (f ? cot(Math.max(2, gian), W - 0.3) : k.xsTret(W - 0.3, gian))) k.cuaso(x, y0 + f * 2.25 + 1.3, zs)
  for (let i = 0; i < 2; i++) CYL(P, 0.2, 0.27, 0.55, -W / 2 + 0.75 + i * 0.6, 0.275, -D / 2 - i * 0.4, '#b5704a', 6) // chum dưới sàn
  if (co >= 2) BOX(P, W * 0.5, 0.06, 0.5, 0, y0 + 2.25, zs + 0.25, GO)                           // mái hắt tầng hai
}

// Nhà mái lá: tường thấp, mái rạ hai lớp rất to trùm gần hết nhà, chỏm mái buộc túm.
VE.mai_la = (k) => {
  const { P, W, D, T, tuong, mai, gian, co } = k
  const F = T >= 3 ? 2 : 1, hw = F * 2.2 + 0.1, R1 = '#e0bd62', R2 = '#bd8f38', zc = -D / 2, hr = 2.0 + T * 0.7
  const WM = W + 2 * Math.min(0.85, k.c.lot / 2 - W / 2 - 0.02)                             // mái đua hai bên nhưng không ra khỏi lô
  BOX(P, W, hw, D, 0, hw / 2, zc, tuong)
  BOX(P, W + 0.12, 0.35, D + 0.12, 0, 0.175, zc, '#b9ad9a')
  THAP(P, WM, D + 1.7, 0.66, 1.0, 0, hw - 0.2, zc, R1)
  HIP(P, WM * 0.74, hr, (D + 1.7) * 0.74, 0, hw + 0.55, zc, R2)
  BALL(P, 0.3, 0, hw + 0.5 + hr, zc, mai, 1, 1.2, 1)
  BOX(P, 0.5, 0.12, 0.5, 0, hw + 0.38 + hr, zc, mai)
  for (const sx of [-1, 1]) BOX(P, 0.14, hw - 0.1, 0.14, sx * (WM / 2 - 0.35), (hw - 0.1) / 2, 0.6, GO2)
  if (T % 2 === 0) {                                                                            // cửa sổ mái
    const t0 = 0.12 * hr, yb = hw + 0.55 + t0, zs = zc + 0.37 * (D + 1.7) * (1 - t0 / hr) + 0.5
    BOX(P, 1.0, 0.8, 1.0, 0, yb + 0.3, zs - 0.5, tuong); GABLE(P, 1.4, 0.6, 1.3, 0, yb + 0.7, zs - 0.45, R2); k.cuaso(0, yb + 0.3, zs, 0, 0.62)
  }
  k.cua(0, 0)
  for (let f = 0; f < F; f++) for (const x of (f ? cot(gian, W) : k.xsTret(W, gian))) k.cuaso(x, f * 2.2 + 1.35, 0)
  if (co >= 1) { BOX(P, 0.45, 1.2, 0.45, -W * 0.3, hw + 0.55 + hr * 0.45, zc - D * 0.12, '#b9ad9a'); BOX(P, 0.6, 0.12, 0.6, -W * 0.3, hw + 1.2 + hr * 0.45, zc - D * 0.12, DA2) }
}

// Nhà ba gian: nền cao, hiên cột đỏ, mái ngói nóc ngang có bờ nóc và đầu đao cong; cỡ lớn thêm tầng mái thứ hai (chồng diêm).
VE.ba_gian = (k) => {
  const { P, W, D, tuong, mai, co } = k
  const nen = 0.35, hw = 2.5, zt = -0.9, SON = '#9c3b2e', dw = D - 1.0, yr = nen + hw
  BOX(P, W, nen, D + 0.55, 0, nen / 2, -D / 2 + 0.275, DA)
  BOX(P, 1.8, nen / 2, 0.32, 0, nen / 4, 0.7, DA)
  BOX(P, W - 0.2, hw, dw, 0, nen + hw / 2, zt - dw / 2, tuong)
  const b0 = co === 0 ? 1.5 : 1.9, nb = co >= 2 ? 2 : 1, xc = [b0 / 2]
  for (let i = 1; i <= nb; i++) xc.push(b0 / 2 + i * (W / 2 - 0.22 - b0 / 2) / nb)
  for (const x of xc) for (const s of [-1, 1]) CYL(P, 0.13, 0.15, hw, s * x, nen + hw / 2, 0.25, SON, 6)
  const hr = 1.6 + co * 0.25, zr = -D / 2 + 0.2, span = D + 1.4, LM = W + 2 * Math.min(0.45, k.c.lot / 2 - W / 2 - 0.46)   // mái + đầu đao không ra khỏi lô
  const noc = (len, y, z) => { BOX(P, len, 0.2, 0.26, 0, y + 0.02, z, VIEN); for (const s of [-1, 1]) BOX(P, 0.28, 0.5, 0.3, s * len / 2, y + 0.2, z, VIEN); BALL(P, 0.2, 0, y + 0.28, z, VANG) }
  const dao = (len, y, sp, z) => { for (const sx of [-1, 1]) for (const sz of [-1, 1]) XIEN(P, 0.7, 0.14, 0.32, sx * (len / 2 + 0.1), y + 0.2, z + sz * (sp / 2 - 0.16), mai, 0, 0, sx * 0.45) }
  if (co < 2) { GABLE_X(P, LM, hr, span, 0, yr, zr, mai); noc(LM - 0.4, yr + hr, zr); dao(LM, yr, span, zr) }
  else {
    const wm = W * 0.56, h2 = co === 3 ? 1.5 : 0.9, d2 = dw * 0.62, y2 = yr + hr * 0.42
    GABLE_X(P, LM, hr * 0.9, span, 0, yr, zr, mai); dao(LM, yr, span, zr)
    BOX(P, wm, h2, d2, 0, y2 + h2 / 2, zr, tuong)
    GABLE_X(P, wm + 1.2, hr, d2 + 1.5, 0, y2 + h2, zr, mai); noc(wm + 0.8, y2 + h2 + hr, zr); dao(wm + 1.2, y2 + h2, d2 + 1.5, zr)
    for (const x of cot(co === 3 ? 3 : 2, wm - 0.2)) (co === 3 ? k.cuaso(x, y2 + 0.85, zr + d2 / 2, 0, 0.75) : BOX(P, 0.7, 0.4, 0.06, x, y2 + 0.55, zr + d2 / 2 + 0.03, GO2))
  }
  k.cua(0, zt, nen)
  for (let i = 0; i < nb; i++) for (const s of [-1, 1]) k.cuaso(s * (xc[i] + xc[i + 1]) / 2, nen + 1.35, zt, 0, co === 0 ? 0.8 : 1)
}

// Nhà nấm: thân nấm tròn, mũ nấm to có đốm, cửa tròn trong hốc vòm; cỡ lớn mọc thêm nấm con hai bên.
VE.nha_nam = (k) => {
  const { P, W, T, tuong, mai, co } = k
  const r = [1.2, 1.5, 1.55, 2.0][co], hs = 1.9 + T * 0.85, cz = -0.5 - 0.924 * r
  const DOM = [[0, 0], [0.72, 0.5], [0.78, 2.0], [0.74, 3.5], [0.8, 5.1], [1.12, 1.25], [1.15, 4.3]]
  const mot = (x, z, r, hs, dom) => {
    const R = r * 1.62
    TRU(P, r * 0.88, r, hs, x, 0, z, tuong, 8)
    if (dom > 3) TRU(P, R, R * 0.92, 0.28, x, hs - 0.3, z, mai, 8)
    CHOM(P, R, x, hs - 0.03, z, mai, 1, 0.8, 1, 8, 3)
    for (const [a, b] of DOM.slice(0, dom)) BALL(P, R * 0.17, x + R * Math.sin(a) * Math.sin(b), hs + R * 0.8 * Math.cos(a) - 0.05, z + R * Math.sin(a) * Math.cos(b), VIEN, 1, 0.5, 1)
    return R
  }
  const R = mot(0, cz, r, hs, 6), zf = cz + 0.924 * r
  BOX(P, 1.84, 1.1, 0.5, 0, 0.55, zf + 0.17, tuong); VOM(P, 0.92, 0.5, 0, 1.1, zf + 0.17, mai, 0, 6, 0.95)   // hốc cửa
  k.cua(0, zf + 0.42)
  const rho = (y) => (r - 0.12 * r * y / hs) * 0.924
  for (let j = 0, y = 1.45; y + 0.6 < hs - 0.3; j++, y += 1.9) for (const a of (j ? [-PI / 4, 0, PI / 4] : [-PI / 4, PI / 4])) k.cuaso(rho(y) * Math.sin(a), y, cz + rho(y) * Math.cos(a), a, 0.9)
  if (co >= 1) { BOX(P, 0.3, 0.9, 0.3, -R * 0.45, hs + R * 0.8 * 0.72, cz - R * 0.25, tuong); BOX(P, 0.42, 0.12, 0.42, -R * 0.45, hs + R * 0.8 * 0.72 + 0.5, cz - R * 0.25, mai) }
  if (co >= 2) { const r2 = co === 3 ? 1.1 : 0.8; mot(W / 2 - r2 - 0.1, cz + 0.5, r2, hs * 0.52, 3); mot(-(W / 2 - r2), cz + 0.2, r2 * 0.85, hs * 0.38, 3) }
}

// Nhà tuyết: chỏm băng nhiều mặt, cửa hầm vòm nhô ra trước; cỡ lớn có vành tường băng và chỏm phụ hai bên.
VE.nha_tuyet = (k) => {
  const { P, W, D, tuong, mai, co } = k
  const B0 = '#f1f8fc', B1 = '#d5eaf4', B2 = '#bcdcec'
  const r = [1.5, 1.95, 2.3, 2.8][co], hd = [0, 0.7, 1.4, 2.1][co], cz = -D / 2
  if (hd) TRU(P, r, r * 1.03, hd, 0, 0, cz, B1, 10)
  TRU(P, r * 1.02, r * 1.02, 0.1, 0, hd - 0.02, cz, B2, 10)
  CHOM(P, r, 0, hd, cz, B0, 1, 0.92, 1, 10, 3, true)
  VOM(P, 0.85, 0.72 - (cz + r * 0.55), 0, 0, (0.72 + cz + r * 0.55) / 2, B1, 0, 6, 2.35)        // hầm cửa
  VOM(P, 0.99, 0.32, 0, 0, 0.59, tuong, 0, 6, 2.2)
  k.cua(0, 0.75)
  if (hd >= 1.4) for (const a of [-2, -1, 1, 2]) k.cuaso(r * 0.955 * Math.sin(a * PI / 5), hd * 0.5 + 0.25, cz + r * 0.955 * Math.cos(a * PI / 5), a * PI / 5, 0.85)
  if (co >= 2) { const r2 = co === 3 ? 1.7 : 1.3; for (const sx of [-1, 1]) { CHOM(P, r2, sx * (W / 2 - r2), 0, cz + 0.4, B1, 1, 0.95, 1, 8, 3, true); TRU(P, r2 * 1.02, r2 * 1.04, 0.1, sx * (W / 2 - r2), 0, cz + 0.4, B2, 8) } }
  CYL(P, 0.2, 0.24, 0.5, r * 0.3, hd + r * 0.92 * 0.9, cz - r * 0.2, DEN, 6)                    // ống khói
  CYL(P, 0.035, 0.035, 1.4, 0, hd + r * 0.92 + 0.6, cz, DA2, 4); BOX(P, 0.6, 0.36, 0.04, 0.32, hd + r * 0.92 + 1.1, cz, mai)
}

// ───────────────────────── LÔ 2: nhà phố ban công · nhà gạch đỏ · tiệm bánh · nhà thùng hàng · nhà mái vòm ─────────────────────────

// Nhà phố ban công: nhà ống cao và hẹp, mái bằng làm sân thượng có lan can, giàn hoa và tum cầu thang; mỗi tầng trên một ban công lệch bên có bồn cây.
VE.nha_pho = (k) => {
  const { P, W, D, T, th, H, tuong, mai, co } = k
  const w = W * 0.8, zc = -D / 2, dm = dam(tuong, 0.85)
  BOX(P, w, H, D, 0, H / 2, zc, tuong)
  for (const s of [-1, 1]) BOX(P, 0.16, H, 0.1, s * (w / 2 - 0.08), H / 2, 0.03, VIEN)       // trụ viền hai mép
  LANG(P, [[0, 0], [0, 0.36], [-0.85, 0]], w, 0, 2.0, 0, mai, PI / 2)                     // mái hiên tầng trệt
  k.cua(0, 0)
  for (const x of k.xsTret(w, Math.max(1, Math.round(w / 2.2)))) k.cuaso(x, 1.2, 0)
  for (let t = 1; t < T; t++) {                                                           // ban công lệch bên, đổi bên theo tầng
    const y = t * th, s = t % 2 ? -1 : 1, bw = w * 0.62, bx = s * (w / 2 - bw / 2 - 0.02)
    BOX(P, bw, 0.12, 0.8, bx, y + 0.06, 0.4, VIEN)
    BOX(P, bw, 0.6, 0.05, bx, y + 0.42, 0.77, KINH); BOX(P, bw + 0.06, 0.07, 0.1, bx, y + 0.76, 0.77, DEN)
    for (const e of [-1, 1]) BOX(P, 0.05, 0.6, 0.74, bx + e * (bw / 2 - 0.03), y + 0.42, 0.4, KINH)
    BOX(P, bw * 0.5, 0.22, 0.24, bx + s * bw * 0.2, y + 0.9, 0.77, GO2); BOX(P, bw * 0.46, 0.2, 0.3, bx + s * bw * 0.2, y + 1.08, 0.77, t % 2 ? LA : LA2) // bồn cây
    BOX(P, 0.95, 1.8, 0.1, bx, y + 1.02, 0.05, KINH); BOX(P, 0.06, 1.8, 0.04, bx, y + 1.02, 0.11, VIEN) // cửa ra ban công
    k.cuaso(-s * w * 0.28, y + 1.35, 0)
  }
  BOX(P, w + 0.3, 0.16, D + 0.3, 0, H + 0.08, zc, VIEN)                                   // gờ mái
  const yr = H + 0.16, hl = 0.55                                                          // lan can sân thượng
  BOX(P, w, hl, 0.12, 0, yr + hl / 2, -0.06, dm); BOX(P, w, hl, 0.12, 0, yr + hl / 2, -D + 0.06, dm)
  for (const s of [-1, 1]) BOX(P, 0.12, hl, D - 0.24, s * (w / 2 - 0.06), yr + hl / 2, zc, dm)
  const tw = Math.max(1.3, w * 0.45), td = Math.min(2.0, D * 0.42), tx = w / 2 - tw / 2 - 0.12, tz = -D + td / 2 + 0.12, ht = 1.7   // tum cầu thang
  BOX(P, tw, ht, td, tx, yr + ht / 2, tz, tuong); LECH(P, tw + 0.4, 0.2, 0.7, td + 0.4, tx, yr + ht, tz, mai)
  BOX(P, 0.7, 1.4, 0.06, tx - tw * 0.1, yr + 0.7, tz + td / 2 + 0.03, CUA_MAU)
  const pw = Math.min(w - 0.5, 3.4), pcx = -(w / 2 - 0.25 - pw / 2), pz0 = -0.35, pz1 = Math.max(-D * 0.5, -D + td + 0.5), hp = 1.75   // giàn hoa
  for (const s of [-1, 1]) for (const z of [pz0, pz1]) BOX(P, 0.1, hp, 0.1, pcx + s * (pw / 2 - 0.05), yr + hp / 2, z, GO2)
  for (const z of [pz0, pz1]) BOX(P, pw + 0.3, 0.1, 0.12, pcx, yr + hp + 0.05, z, GO2)
  for (const x of cot(Math.max(3, Math.round(pw / 0.9)), pw)) BOX(P, 0.08, 0.08, pz0 - pz1 + 0.5, pcx + x, yr + hp + 0.14, (pz0 + pz1) / 2, GO)
  BOX(P, pw * 0.55, 0.16, (pz0 - pz1) * 0.75, pcx - pw * 0.12, yr + hp + 0.24, (pz0 + pz1) / 2, LA); BOX(P, 0.5, 0.4, 0.4, pcx + pw * 0.3, yr + hp + 0.22, pz0 - 0.1, LA2)
  if (co >= 2) { const x = -w / 2 + 0.85, z = -D + 0.85; BOX(P, 0.9, 0.5, 0.9, x, yr + 0.25, z, DEN); CYL(P, 0.42, 0.42, 0.9, x, yr + 0.95, z, '#c9ccd6', 8) }   // bồn nước
  if (co >= 1) { BOX(P, 0.1, 1.5, 0.55, -w / 2 - 0.02, 3.75, 0.3, mai); BOX(P, 0.12, 0.3, 0.57, -w / 2 - 0.02, 3.75, 0.3, VIEN) } // biển dọc
}

// Nhà gạch đỏ: tường gạch, đầu hồi bậc thang trước sau, mái dốc đôi nằm giữa, hai ống khói, cửa sổ tròn áp mái.
VE.gach_do = (k) => {
  const { P, W, D, T, th, H, tuong, mai, gian, co } = k
  const GACH = '#b9553f', GACH2 = '#9c4533', zc = -D / 2, hr = 1.7 + T * 0.3, n = [3, 4, 4, 4][co], hb = (hr + 0.35) / n
  BOX(P, W, H, D, 0, H / 2, zc, GACH)
  for (let t = 1; t < T; t++) BOX(P, W + 0.08, 0.14, D + 0.08, 0, t * th, zc, tuong)
  BOX(P, W + 0.1, 0.3, D + 0.1, 0, 0.15, zc, GACH2)
  GABLE(P, W - 0.05, hr, D - 0.5, 0, H, zc, mai)
  for (let i = 0; i < n; i++) {
    const w = W * (1 - i / n) + (i ? 0.1 : 0)
    for (const z of [-0.16, -D + 0.16]) BOX(P, w, hb, 0.32, 0, H + (i + 0.5) * hb, z, GACH)
    BOX(P, w + 0.08, 0.08, 0.4, 0, H + (i + 1) * hb + 0.02, -0.16, VIEN)
  }
  DIA(P, 0.5, 0.08, 0, H + hr * 0.36, 0.04, VIEN); TRON(P, 0.38, 0, H + hr * 0.36, 0.084, KINH)
  for (const s of [-1, 1]) { BOX(P, 0.5, 1.5, 0.5, s * W * 0.3, H + hr * 0.4 + 0.6, zc - D * 0.1 * s, GACH2); BOX(P, 0.62, 0.12, 0.62, s * W * 0.3, H + hr * 0.4 + 1.4, zc - D * 0.1 * s, VIEN) }
  k.cua(0, 0)
  for (let t = 0; t < T; t++) for (const x of (t ? cot(gian, W) : k.xsTret(W, gian))) k.cuaso(x, t * th + 1.4, 0)
}

// Tiệm bánh: tủ kính hai bên cửa, mái hiên sọc, mái bằng có gờ, trên nóc là chiếc bánh kem khổng lồ, ống khói lò nướng nhả khói.
VE.tiem_banh = (k) => {
  const { P, W, D, T, th, H, tuong, mai, gian, co } = k
  const zc = -D / 2
  BOX(P, W, H, D, 0, H / 2, zc, tuong)
  BOX(P, W + 0.24, 0.3, D + 0.24, 0, H + 0.15, zc, VIEN)                                  // gờ mái
  for (const s of [-1, 1]) BOX(P, 0.14, 0.4, D + 0.24, s * (W / 2 + 0.05), H + 0.5, zc, VIEN)
  BOX(P, W + 0.24, 0.4, 0.14, 0, H + 0.5, 0.05, VIEN)
  const wk = (W - k.cuaRong - 1.0) / 2                                                    // tủ kính bày bánh
  if (wk > 0.5) for (const s of [-1, 1]) { const x = s * (k.cuaRong / 2 + 0.3 + wk / 2); BOX(P, wk, 1.25, 0.1, x, 1.2, 0.05, KINH); BOX(P, wk + 0.12, 0.14, 0.3, x, 0.5, 0.15, VIEN); BOX(P, wk * 0.5, 0.2, 0.18, x, 0.67, 0.2, '#e8b86b') }
  k.cua(0, 0)
  const ns = Math.round(W / 0.7) | 1, bw = W / ns                                         // mái hiên sọc
  for (let i = 0; i < ns; i++) LANG(P, [[0, 0], [0, 0.42], [-0.9, 0]], bw, -W / 2 + (i + 0.5) * bw, 2.02, 0, i % 2 ? VIEN : mai, PI / 2)
  for (let t = 1; t < T; t++) k.hang(gian, t * th + 1.4, 0)
  const cr = [0.7, 0.85, 1.05, 1.3][co], bx = co ? W * 0.18 : 0.25, bz = zc + D * 0.12, y = H + 0.3   // bánh kem khổng lồ
  TRU(P, cr, cr * 0.72, cr * 0.9, bx, y, bz, '#e6a15c', 8)
  BALL(P, cr * 1.08, bx, y + cr * 1.05, bz, '#fff1f3', 1, 0.5, 1); BALL(P, cr * 0.78, bx, y + cr * 1.45, bz, '#ffc2d1', 1, 0.5, 1); BALL(P, cr * 0.46, bx, y + cr * 1.8, bz, '#fff1f3', 1, 0.55, 1)
  BALL(P, cr * 0.22, bx, y + cr * 2.1, bz, '#e5484d')
  const ox = -W / 2 + 0.6, oz = -D + 0.7                                                  // ống khói + khói
  BOX(P, 0.6, 1.6, 0.6, ox, H + 0.8, oz, '#b9553f'); BOX(P, 0.74, 0.14, 0.74, ox, H + 1.65, oz, DA2)
  BALL(P, 0.28, ox + 0.1, H + 2.15, oz, VIEN); BALL(P, 0.36, ox + 0.3, H + 2.75, oz - 0.1, VIEN)
  if (T >= 2) { BOX(P, 0.08, 0.7, 0.7, W / 2 - 0.25, 2.95, 0.5, mai); BOX(P, 0.1, 0.36, 0.36, W / 2 - 0.25, 2.95, 0.5, VIEN) } // biển treo
}

// Nhà thùng hàng: các thùng tôn xếp lệch nhau, mỗi tầng một màu, vách kính lớn, sân thượng có lan can và ô che, tấm pin trên nóc.
VE.thung_hang = (k) => {
  const { P, W, D, tuong, mai, co } = k
  const hc = 2.3, MAUS = [tuong, mai, '#f2b134', tuong]
  const TANG = [[0, 1, 0.8], [0.14, 0.72, 0.72], [-0.2, 0.6, 0.66], [0.15, 0.5, 0.58]].slice(0, co + 1) // [lệch x, bề ngang] theo W, [bề sâu] theo D
  TANG.forEach(([ox, kw, kd], lv) => {
    const x = ox * W, w = kw * W, d = kd * D, y0 = lv * hc, col = MAUS[lv], dm = dam(col, 0.8)
    BOX(P, w, hc, d, x, y0 + hc / 2, -d / 2, col)
    for (const y of (lv ? [hc - 0.07] : [0.07, hc - 0.07])) BOX(P, w + 0.06, 0.14, 0.1, x, y0 + y, 0.02, dm)
    for (const s of [-1, 1]) BOX(P, 0.14, hc, 0.1, x + s * (w / 2 - 0.04), y0 + hc / 2, 0.02, dm)
    const gw = Math.min(1.7, w * 0.34), gx = lv ? x - w * 0.2 : -(k.cuaRong / 2 + 0.35 + gw / 2), sx = lv ? x + w * 0.26 : k.cuaRong / 2 + 0.75
    const coKinh = lv > 0 || gx - gw / 2 > -w / 2 + 0.2, coSo = sx + 0.5 < x + w / 2 - 0.1, tranh = []
    if (!lv) { k.cua(0, 0); tranh.push([-k.cuaRong / 2, k.cuaRong / 2]) }
    if (coKinh) { BOX(P, gw, 1.7, 0.08, gx, y0 + 1.05, 0.04, KINH); BOX(P, 0.06, 1.7, 0.04, gx, y0 + 1.05, 0.09, dm); tranh.push([gx - gw / 2, gx + gw / 2]) }
    if (coSo) { k.cuaso(sx, y0 + 1.3, 0); tranh.push([sx - 0.5, sx + 0.5]) }
    const n = Math.floor((w - 0.5) / 0.95)                                                 // gân tôn
    for (let i = 0; i <= n; i++) { const g = x - w / 2 + 0.25 + i * ((w - 0.5) / n); if (!tranh.some(([a, b]) => g > a - 0.14 && g < b + 0.14)) BOX(P, 0.1, hc - 0.3, 0.05, g, y0 + hc / 2, 0.015, dm) }
    const tren = TANG[lv + 1], y1 = y0 + hc                                                // sân thượng trên phần mái lộ ra
    const [a, b] = tren ? (tren[0] > ox ? [x - w / 2, tren[0] * W - tren[1] * W / 2] : [tren[0] * W + tren[1] * W / 2, x + w / 2]) : [x - w / 2, x + w / 2]
    if (b - a > 0.6) {
      BOX(P, b - a, 0.06, 0.06, (a + b) / 2, y1 + 0.75, -0.08, DEN); for (const px of [a + 0.04, b - 0.04]) BOX(P, 0.06, 0.75, 0.06, px, y1 + 0.375, -0.08, DEN)
      if (!tren || lv === 0) { const px = tren ? (a + b) / 2 : x + w * 0.24, pz = -d * 0.5; CYL(P, 0.04, 0.04, 1.7, px, y1 + 0.85, pz, DA2, 5); TRU(P, 0, 0.95, 0.45, px, y1 + 1.5, pz, lv % 2 ? '#ff8fab' : '#5fc4c0', 8); BOX(P, 0.6, 0.3, 0.5, px - 0.1, y1 + 0.15, pz + 0.75, GO3) }
    }
    if (!tren) XIEN(P, w * 0.4, 0.06, d * 0.5, x - w * 0.24, y1 + 0.3, -d * 0.55, '#3a5a8c', 0.3)  // tấm pin mặt trời
  })
}

// Nhà mái vòm: mái cong nửa trụ, mặt tiền là vòm bán nguyệt có cửa sổ rẻ quạt; cỡ lớn thành ba vòm cao thấp.
VE.mai_vom = (k) => {
  const { P, W, D, T, th, tuong, mai, co } = k
  const khoi = (x, w, F, zf, seg, chinh) => {
    const H = F * th, d = D + zf, r = w / 2, sy = chinh ? 0.74 : 0.85, rk = r * 0.55, n = Math.max(1, Math.round(w / 2.2))
    BOX(P, w, H, d, x, H / 2, zf - d / 2, tuong)
    VOM(P, r + 0.25, d + 0.25, x, H - 0.04, zf - d / 2 - 0.125, mai, 0, seg, sy)
    VOM(P, r - 0.03, 0.1, x, H, zf + 0.03, tuong, 0, seg, sy)
    VOM(P, rk, 0.08, x, H + 0.15, zf + 0.08, KINH, 0, 6, sy)
    if (chinh) for (const a of [-0.7, 0, 0.7]) XIEN(P, 0.06, rk * sy, 0.04, x - Math.sin(a) * rk * sy / 2, H + 0.15 + Math.cos(a) * rk * sy / 2, zf + 0.13, VIEN, 0, 0, a)
    for (let t = 0; t < F; t++) for (const xx of (chinh ? (t ? cot(n, w) : k.xsTret(w, n)) : [0])) k.cuaso(x + xx, t * th + 1.4, zf, 0, chinh ? 1 : 0.85)
  }
  const wm = co < 2 ? W : W * 0.56
  khoi(0, wm, T, 0, 8, true)
  if (co >= 2) for (const s of [-1, 1]) khoi(s * (wm + W * 0.22) / 2, W * 0.22, 2, -0.45, 6, false)
  k.cua(0, 0)
  const cx = wm * 0.3, rv = wm / 2 + 0.25
  CYL(P, 0.16, 0.16, 1.2, cx, T * th + 0.74 * Math.sqrt(rv * rv - cx * cx) + 0.3, -D * 0.7, DA2, 6)
}

// ───────────────────────── LÔ 3: nhà kính · cối xay gió · lâu đài nhỏ · tháp đồng hồ · nhà hải đăng ─────────────────────────

// Nhà kính trồng cây: chân tường thấp, vách và mái toàn kính có khung trắng, cây thò ngọn qua mái; cỡ lớn có sảnh giữa, cỡ đại có vòm kính tròn.
VE.nha_kinh = (k) => {
  const { P, W, D, tuong, mai, co, gian } = k
  const KG = '#a9dcea', KG2 = '#8fd0e2', hw = 2.3 + co * 0.15, hr = 1.0 + co * 0.25, zc = -D / 2
  BOX(P, W, 0.5, D, 0, 0.25, zc, tuong)
  BOX(P, W - 0.12, hw - 0.5, D - 0.12, 0, 0.5 + (hw - 0.5) / 2, zc, KG)
  for (const sx of [-1, 1]) for (const z of [-0.07, -D + 0.07]) BOX(P, 0.14, hw, 0.14, sx * (W / 2 - 0.07), hw / 2, z, VIEN)
  BOX(P, W, 0.12, 0.14, 0, hw, -0.07, VIEN)
  const nd = gian * 2; for (let i = 1; i < nd; i++) { const x = -W / 2 + i * W / nd; if (Math.abs(x) > k.cuaRong / 2 + 0.15) BOX(P, 0.07, hw - 0.5, 0.06, x, 0.5 + (hw - 0.5) / 2, -0.02, VIEN) }
  let zCua = 0
  if (co < 2) {
    GABLE(P, W + 0.2, hr, D + 0.2, 0, hw, zc, KG2)
    const L = Math.hypot(W / 2 + 0.1, hr), a = Math.atan2(hr, W / 2 + 0.1)
    for (const sx of [-1, 1]) XIEN(P, L, 0.1, 0.1, sx * (W / 4 + 0.05), hw + hr / 2, 0.1, VIEN, 0, 0, -sx * a)
    BOX(P, 0.14, 0.14, D + 0.36, 0, hw + hr, zc, mai)
    if (co === 1) { const y = hw + hr * 0.62; BOX(P, W * 0.36, 0.45, D * 0.7, 0, y, zc, KG); GABLE(P, W * 0.36 + 0.3, 0.5, D * 0.7 + 0.2, 0, y + 0.22, zc, KG2); BOX(P, 0.12, 0.12, D * 0.7 + 0.3, 0, y + 0.72, zc, mai) }
  } else {
    GABLE_X(P, W + 0.2, hr, D + 0.2, 0, hw, zc, KG2); BOX(P, W + 0.36, 0.14, 0.14, 0, hw + hr, zc, mai)
    if (co === 2) {                                                                       // sảnh giữa, đầu hồi quay ra trước
      const sw = 2.6, sh = hw + 0.5, L = Math.hypot(sw / 2 + 0.1, 1.1), a = Math.atan2(1.1, sw / 2 + 0.1)
      BOX(P, sw, sh, 1.1, 0, sh / 2, 0.3, KG); GABLE(P, sw + 0.2, 1.1, 0.95 - zc, 0, sh, (zc + 0.95) / 2, KG2)
      for (const sx of [-1, 1]) { BOX(P, 0.12, sh, 0.12, sx * (sw / 2 - 0.06), sh / 2, 0.82, VIEN); XIEN(P, L, 0.1, 0.1, sx * (sw / 4 + 0.05), sh + 0.55, 0.96, VIEN, 0, 0, -sx * a) }
      BOX(P, sw, 0.5, 1.12, 0, 0.25, 0.3, tuong); zCua = 0.86
    } else {                                                                              // vòm kính tròn ở giữa
      const r = 2.0, cz = -r * 0.924 - 0.12, hd = hw + 1.3
      TRU(P, r, r, hd, 0, 0, cz, KG, 8); TRU(P, r + 0.04, r + 0.04, 0.5, 0, 0, cz, tuong, 8); TRU(P, r + 0.1, r + 0.1, 0.14, 0, hd - 0.05, cz, VIEN, 8)
      CHOM(P, r, 0, hd + 0.05, cz, KG2, 1, 0.85, 1, 8, 3, true); NON(P, 0.24, 0.6, 0, hd + r * 0.85 - 0.02, cz, mai, 6)
      for (const a of [-3, -1, 1, 3]) BOX(P, 0.1, hd, 0.1, r * Math.sin(a * PI / 8), hd / 2, cz + r * Math.cos(a * PI / 8), VIEN)
      zCua = cz + r * 0.924
    }
  }
  k.cua(0, zCua)
  if (co >= 1) for (const sx of [-1, 1]) BALL(P, 0.55 + co * 0.08, sx * W * 0.3, hw + hr * (co < 2 ? 0.4 : 0.56) + 0.3, co < 2 ? zc : zc + D * 0.22, LA, 1, 0.85, 1)   // ngọn cây thò qua mái
  for (const sx of [-1, 1]) { const x = sx * (W / 2 - 0.6); BOX(P, 0.9, 0.36, 0.42, x, 0.18, 0.3, GO); BALL(P, 0.32, x, 0.52, 0.3, LA2, 1.25, 0.8, 0.9); BOX(P, 0.16, 0.16, 0.16, x + 0.2, 0.74, 0.4, '#ff8fab') }
}

// Cối xay gió: tháp tám cạnh thon dần, chóp nón, bốn cánh quạt gỗ căng vải ở mặt trước; cỡ lớn có nhà phụ và kho bột hai bên.
VE.coi_xay = (k) => {
  const { P, W, D, T, tuong, mai, co } = k
  const rb = [1.25, 1.45, 1.7, 2.0][co], rt = rb * 0.6, ht = 3.3 + T * 1.25, cz = -0.1 - rb * 0.924
  const ro = (y) => (rb + (rt - rb) * y / ht) * 0.924                                    // từ tâm ra mặt phẳng trước ở độ cao y
  TRU(P, rt, rb, ht, 0, 0, cz, tuong, 8); TRU(P, rb, rb * 1.07, 0.5, 0, 0, cz, DA, 8)
  if (co >= 1) {                                                                          // ban công vòng
    const ym = ht * 0.45, rm = rb + (rt - rb) * 0.45
    TRU(P, rm + 0.5, rm + 0.35, 0.14, 0, ym, cz, GO, 8); VANH(P, rm + 0.4, rm + 0.52, 0, ym + 0.72, cz, GO2, 8)
    for (let i = 0; i < 8; i++) { const a = i * PI / 4 + PI / 8; BOX(P, 0.07, 0.6, 0.07, (rm + 0.46) * Math.sin(a), ym + 0.42, cz + (rm + 0.46) * Math.cos(a), GO2) }
  }
  NON(P, rt + 0.38, 1.3 + co * 0.2, 0, ht, cz, mai, 8); BALL(P, 0.16, 0, ht + 1.3 + co * 0.2, cz, VANG)
  const yh = ht - 0.5, zh = cz + ro(yh) + 0.4, L = Math.min((yh - 1.9) / 0.85, rb * 2.1)
  DIA(P, 0.2, 0.5, 0, yh, zh - 0.15, GO2, 6)
  for (let i = 0; i < 4; i++) {                                                           // cánh quạt
    const a = PI / 5 + i * PI / 2, sx = -Math.sin(a), sy = Math.cos(a)
    XIEN(P, 0.1, L, 0.08, sx * L / 2, yh + sy * L / 2, zh, GO2, 0, 0, a); XIEN(P, 0.52, L * 0.7, 0.04, sx * L * 0.6 + sy * 0.3, yh + sy * L * 0.6 - sx * 0.3, zh - 0.02, VIEN, 0, 0, a)
  }
  k.cua(0, cz + rb * 0.924)
  for (let y = 2.7; y < yh - 1.2; y += 1.9) k.cuaso(0, y, cz + ro(y), 0, 0.8)
  for (const a of [-PI / 4, PI / 4]) k.cuaso(ro(1.5) * Math.sin(a), 1.5, cz + ro(1.5) * Math.cos(a), a, 0.8)
  const x0 = rb * 0.55, aw = W / 2 - x0
  if (co >= 2) {                                                                          // nhà phụ bên phải
    const ad = D * 0.55, ah = co === 3 ? 4.4 : 2.3, ax = x0 + aw / 2, az = -0.5 - ad / 2
    BOX(P, aw, ah, ad, ax, ah / 2, az, tuong); GABLE(P, aw + 0.4, 1.1, ad + 0.4, ax, ah, az, mai)
    for (let f = 0; f * 2.2 + 2 < ah + 0.1; f++) k.cuaso(ax + 0.2, f * 2.2 + 1.3, -0.5)
  }
  if (co === 3) {                                                                         // kho bột bên trái
    const ad = D * 0.5, ax = -(x0 + aw / 2), az = -0.6 - ad / 2
    BOX(P, aw, 2.0, ad, ax, 1.0, az, GO3); LECH(P, aw + 0.3, 0.2, 1.0, ad + 0.3, ax, 2.0, az, mai); BOX(P, 1.2, 1.5, 0.08, ax - 0.25, 0.75, -0.56, GO2)
    for (let i = 0; i < 2; i++) BALL(P, 0.3, -W / 2 + 0.5 + i * 0.5, 0.24, -0.2 + i * 0.15, VIEN, 1, 0.8, 0.8)
  }
}

// Lâu đài nhỏ: tường thành có răng, tháp tròn ở góc đội nón, cổng vòm có cầu gỗ; cỡ lớn thêm tháp sau và vọng lâu giữa cắm cờ.
VE.lau_dai = (k) => {
  const { P, W, D, T, tuong, mai, co } = k
  const hb = 2.5 + T * 0.95, rT = [0.5, 0.65, 0.8, 0.95][co], dm = dam(tuong, 0.87), zc = -D / 2
  const bw = W - 1.8 * rT, bd = D - 0.5, hn = 1.3 + co * 0.2, zt = zc + bd / 2
  BOX(P, bw, hb, bd, 0, hb / 2, zc, tuong)
  for (const x of cot(Math.max(2, Math.round(bw / 1.0)), bw)) BOX(P, 0.42, 0.45, 0.3, x, hb + 0.22, zt - 0.15, tuong)
  for (const z of cot(Math.max(2, Math.round(bd / 1.6)), bd)) for (const s of [-1, 1]) BOX(P, 0.3, 0.45, 0.42, s * (bw / 2 - 0.15), hb + 0.22, zc + z, tuong)
  for (const s of [-1, 1]) {
    const x = s * (W / 2 - rT), z = -rT - 0.05, h = hb + 1.4                              // tháp trước
    TRU(P, rT, rT, h, x, 0, z, dm, 8); TRU(P, rT + 0.13, rT + 0.13, 0.35, x, h - 0.35, z, tuong, 8); NON(P, rT + 0.3, hn, x, h, z, mai, 8)
    CYL(P, 0.03, 0.03, 0.9, x, h + hn + 0.35, z, DEN, 4); BOX(P, 0.42, 0.26, 0.03, x + 0.22, h + hn + 0.62, z, VANG)
    if (co >= 2) { TRU(P, rT, rT, hb + 0.9, x, 0, -D + rT + 0.05, dm, 6); NON(P, rT + 0.3, hn, x, hb + 0.9, -D + rT + 0.05, mai, 6) }   // tháp sau
  }
  const gw = Math.min(2.0, W - 4 * rT + 0.5)                                              // cổng
  BOX(P, gw, 2.5, 0.55, 0, 1.25, -0.03, dm); for (const s of [-1, 1]) BOX(P, 0.4, 0.4, 0.45, s * (gw / 2 - 0.2), 2.7, -0.03, dm)
  k.cua(0, 0.245); BOX(P, 1.2, 0.1, 0.62, 0, 0.09, 0.58, GO)
  if (co >= 1) {                                                                          // vọng lâu
    const kw = bw * 0.5, kd = bd * 0.5, kh = 1.5 + co * 0.6, kz = zc - bd * 0.1, hk = 1.4 + co * 0.3
    BOX(P, kw, kh, kd, 0, hb + kh / 2, kz, tuong); HIP(P, kw + 0.5, hk, kd + 0.5, 0, hb + kh, kz, mai); k.cuaso(0, hb + kh * 0.55, kz + kd / 2, 0, 0.8)
    CYL(P, 0.035, 0.035, 1.1, 0, hb + kh + hk + 0.4, kz, DEN, 4); BOX(P, 0.55, 0.34, 0.03, 0.3, hb + kh + hk + 0.75, kz, mai)
  }
  const nw = Math.max(1, Math.floor((W - 4 * rT) / 1.3))                                  // cửa sổ mặt thành
  for (let y = hb - 1.0; y >= 3.4; y -= 2.1) for (const x of cot(nw, W - 4 * rT - 0.2)) k.cuaso(x, y, zt, 0, 0.85)
  if (co >= 2) for (const s of [-1, 1]) { BOX(P, 0.55, 1.3, 0.05, s * (gw / 2 + 0.45), 2.3, zt + 0.025, mai); BOX(P, 0.55, 0.12, 0.06, s * (gw / 2 + 0.45), 2.98, zt + 0.03, VANG) } // cờ treo
}

// Tháp đồng hồ: tháp vuông cao có mặt đồng hồ ba phía, mái chóp nhọn, sảnh thấp mái dốc ôm phía sau.
VE.thap_dong_ho = (k) => {
  const { P, W, D, T, tuong, mai, co } = k
  const tw = [2.3, 2.5, 2.9, 3.3][co], ht = 4.4 + T * 1.5, tz = -tw / 2 - 0.05, zf = tz + tw / 2
  const hh = co >= 3 ? 4.6 : 2.4, hd = D - 0.5, hz = -0.5 - hd / 2, hm = 2.0 + co * 0.35
  BOX(P, W, hh, hd, 0, hh / 2, hz, dam(tuong, 0.9)); GABLE_X(P, W + 0.5, 1.2 + co * 0.2, hd + 0.5, 0, hh, hz, mai)
  BOX(P, tw, ht, tw, 0, ht / 2, tz, tuong)
  const rc = tw * 0.36, yc = ht - rc - 0.4
  BOX(P, tw + 0.22, 0.2, tw + 0.22, 0, yc - rc - 0.35, tz, VIEN); BOX(P, tw + 0.3, 0.25, tw + 0.3, 0, ht + 0.12, tz, VIEN)
  DIA(P, rc, 0.08, 0, yc, zf + 0.04, DEN, 8); TRON(P, rc * 0.84, 0, yc, zf + 0.085, VIEN, 8)      // mặt đồng hồ trước: 10 giờ 10
  for (const [a, l] of [[PI / 3, 0.45], [-PI / 3, 0.68]]) XIEN(P, 0.08, rc * l, 0.04, -Math.sin(a) * rc * l / 2, yc + Math.cos(a) * rc * l / 2, zf + 0.11, DEN, 0, 0, a)
  for (const s of [-1, 1]) DIA(P, rc * 0.9, 0.08, s * (tw / 2 + 0.04), yc, tz, VIEN, 8, s * PI / 2)
  HIP(P, tw + 0.6, hm, tw + 0.6, 0, ht + 0.24, tz, mai); CYL(P, 0.04, 0.04, 0.7, 0, ht + 0.3 + hm, tz, DEN, 4); BALL(P, 0.17, 0, ht + 0.7 + hm, tz, VANG)
  k.cua(0, zf)
  for (let y = 3.0; y < yc - rc - 1.0; y += 2.1) k.cuaso(0, y, zf, 0, 0.8)
  const ws = (W - tw) / 2                                                                 // bề ngang sảnh lộ ra mỗi bên
  if (ws >= 0.9) for (let f = 0; f * 2.3 + 2.2 <= hh + 0.1; f++) for (const s of [-1, 1]) for (const x of cot(ws >= 2.4 ? 2 : 1, ws - 0.2)) k.cuaso(s * (tw / 2 + ws / 2) + x, f * 2.3 + 1.3, -0.5, 0, ws < 1.3 ? 0.8 : 1)
}

// Nhà hải đăng: tháp tròn thon sọc ngang, ban công vòng, buồng đèn kính đội nón; cỡ vừa trở lên có nhà người gác đèn phía trước.
VE.hai_dang = (k) => {
  const { P, W, D, T, tuong, mai, co, gian } = k
  const rb = [1.0, 1.1, 1.25, 1.45][co], rt = rb * 0.62, ht = 4.4 + T * 1.6, cz = co ? -D + rb + 0.15 : -0.1 - rb * 0.924
  const nb = 3 + co, ro = (y) => rb + (rt - rb) * y / ht
  for (let i = 0; i < nb; i++) TRU(P, ro((i + 1) * ht / nb), ro(i * ht / nb), ht / nb, 0, i * ht / nb, cz, i % 2 ? VIEN : mai, 8)
  TRU(P, rt + 0.5, rt + 0.32, 0.16, 0, ht, cz, DEN, 8); VANH(P, rt + 0.38, rt + 0.5, 0, ht + 0.74, cz, DEN, 8)
  for (let i = 0; i < 8; i++) { const a = i * PI / 4 + PI / 8; BOX(P, 0.06, 0.6, 0.06, (rt + 0.44) * Math.sin(a), ht + 0.44, cz + (rt + 0.44) * Math.cos(a), DEN) }
  TRU(P, rt * 0.72, rt * 0.72, 1.0, 0, ht + 0.16, cz, '#ffe89a', 8); NON(P, rt * 0.98, 0.8, 0, ht + 1.16, cz, mai, 8); BALL(P, 0.14, 0, ht + 2.02, cz, VANG)
  if (!co) { k.cua(0, cz + rb * 0.924); for (let y = 2.8; y < ht - 0.8; y += 1.8) k.cuaso(0, y, cz + ro(y) * 0.924, 0, 0.7) }
  else {
    const hc = co === 3 ? 4.6 : 2.3, dc = D * 0.6
    BOX(P, W, hc, dc, 0, hc / 2, -dc / 2, tuong); GABLE_X(P, W + 0.5, 1.3 + co * 0.15, dc + 0.5, 0, hc, -dc / 2, mai)
    k.cua(0, 0)
    for (let f = 0; f * 2.3 + 2.2 <= hc + 0.1; f++) for (const x of (f ? cot(gian, W) : k.xsTret(W, gian))) k.cuaso(x, f * 2.3 + 1.35, 0)
    for (let y = hc + 3.2; y < ht - 0.8; y += 2.0) k.cuaso(0, y, cz + ro(y) * 0.924, 0, 0.7)
    BOX(P, 0.45, 1.1, 0.45, W * 0.32, hc + 0.9, -dc * 0.3, '#b9553f')
  }
}

// ───────────────────────── LÔ 4: nhà thuyền · nhà chữ A · nhà nông trại · nhà chòi ─────────────────────────

// Nhà thuyền: thân thuyền gỗ mũi nhọn kê trên bờ, cabin nhiều tầng thu nhỏ dần, cột cờ ở mũi, ống khói, cầu ván lên boong.
// thân thuyền: đa giác mặt bằng `pts` (x, z) dựng từ y0 lên y1, đáy bóp k0 và miệng bóp k1 quanh tâm (cx, cz)
function MAN(P, pts, y0, y1, k0, k1, cx, cz, col) {
  const s = new THREE.Shape(); pts.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z))); s.closePath()
  const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.rotateX(-PI / 2)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) { const tren = p.getY(i) > 0.5, [kx, kz] = tren ? k1 : k0; p.setXYZ(i, cx + (p.getX(i) - cx) * kx, tren ? y1 : y0, cz + (p.getZ(i) - cz) * kz) }
  g.computeVertexNormals(); THEM(P, g, col)
}
VE.nha_thuyen = (k) => {
  const { P, W, D, tuong, mai, co } = k
  const L = W - 0.1, hh = 1.15 + co * 0.15, B = D * 0.62, zf = -0.55, zc = zf - B / 2, yk = 0.12, yw = 0.5
  const xs = -L / 2 + 0.35, xb = L / 2 - (0.8 + co * 0.25)
  const pts = [[-L / 2, zc - B * 0.36], [xs, zc - B / 2], [xb, zc - B / 2], [L / 2, zc], [xb, zc + B / 2], [xs, zc + B / 2], [-L / 2, zc + B * 0.36]]
  const bop = (y) => { const t = (y - yk) / (hh - yk); return [0.9 + 0.1 * t, 0.74 + 0.26 * t] }
  MAN(P, pts, yk, yw, bop(yk), bop(yw), 0, zc, '#b5523b')                                  // đáy thuyền sơn đỏ
  MAN(P, pts, yw, hh, bop(yw), [1, 1], 0, zc, tuong)                                       // mạn thuyền
  MAN(P, pts, hh, hh + 0.12, [1.02, 1.03], [1.02, 1.03], 0, zc, GO2)                       // viền mạn
  MAN(P, pts, hh + 0.1, hh + 0.17, [0.95, 0.9], [0.95, 0.9], 0, zc, GO3)                   // sàn boong
  MAN(P, [[xb + 0.1, zc - B * 0.47], [L / 2 + 0.05, zc], [xb + 0.1, zc + B * 0.47]], hh + 0.12, hh + 0.42, [1, 1], [1.1, 1.1], xb, zc, dam(tuong, 0.9))   // mũi thuyền nhô cao
  for (const x of [xs + 0.5, xb - 0.5]) BOX(P, 0.3, yk + 0.3, B + 0.3, x, (yk + 0.3) / 2, zc, GO2)                // giá kê
  let y = hh + 0.17, wc = Math.min(L * 0.55, xb - xs - 0.3), dc = B - 0.7, lv = [1, 2, 2, 3][co]
  const cx = (xs + xb) / 2
  for (let i = 0; i < lv; i++) {                                                          // cabin
    const h = i ? 1.6 : 1.9, zt = zc + dc / 2
    BOX(P, wc, h, dc, cx, y + h / 2, zc, i % 2 ? tuong : VIEN); BOX(P, wc + 0.3, 0.12, dc + 0.3, cx, y + h + 0.06, zc, mai)
    if (i === 0) {
      k.cua(0, zt, y - 0.04)
      for (let x = -k.cuaRong / 2 - 0.6; x - 0.45 > cx - wc / 2; x -= 1.1) k.cuaso(x, y + 1.15, zt, 0, 0.8)
      const xp = cx + wc / 2 - 0.42; if (xp - 0.3 > k.cuaRong / 2) { DIA(P, 0.3, 0.08, xp, y + 1.15, zt + 0.04, '#e5484d', 8); TRON(P, 0.15, xp, y + 1.15, zt + 0.085, VIEN) }   // phao cứu sinh
    } else for (const x of cot(Math.max(1, Math.round(wc / 1.3)), wc - 0.2)) k.cuaso(cx + x, y + 0.85, zt, 0, 0.8)
    y += h + 0.12; if (i < lv - 1) { wc *= 0.7; dc *= 0.8 }
  }
  const yo = yw + (hh - yw) * 0.55, zo = zc + B / 2 * bop(yo)[1]                           // ô tròn mạn thuyền
  for (const x of cot(2 + co, xb - xs - 0.2)) if (Math.abs(cx + x) > 0.6) DIA(P, 0.17, 0.12, cx + x, yo, zo - 0.03, DEN, 6)
  const gy = hh + 0.2, run = 0.88 - (zf - 0.15)
  XIEN(P, 0.85, 0.08, Math.hypot(gy, run), 0, gy / 2, (0.88 + zf - 0.15) / 2, GO, Math.atan2(gy, run))   // cầu ván
  const mx = xb + 0.15, mh = 2.6 + co * 0.6                                                // cột cờ ở mũi
  CYL(P, 0.05, 0.07, mh, mx, hh + 0.15 + mh / 2, zc, GO2, 5); BOX(P, 0.7, 0.42, 0.04, mx - 0.4, hh + mh - 0.1, zc, mai)
  if (co >= 2) for (let i = 0; i < co - 1; i++) { const fx = cx - wc * 0.12 + i * 0.85; CYL(P, 0.3, 0.36, 1.2, fx, y + 0.5, zc, mai, 8); CYL(P, 0.33, 0.33, 0.25, fx, y + 1.15, zc, DEN, 8) }   // ống khói
}

// Nhà chữ A: mái dốc chạm đất thành hình tam giác, mặt tiền lùi trong khung mái, đỉnh là ô kính tam giác; cỡ lớn có ban công và cửa sổ mái hai bên.
VE.chu_a = (k) => {
  const { P, W, D, T, tuong, mai, co } = k
  const ha = 2.7 + T * 1.4, w0 = W + 0.3, wi = W - 0.5, hi = (ha + 0.1) * wi / w0, zc = -D / 2
  GABLE(P, w0, ha + 0.1, D, 0, 0, zc, mai)
  LANG(P, [[-wi / 2, 0], [wi / 2, 0], [0, hi]], 0.08, 0, 0, 0.03, tuong)
  const nua = (y) => wi / 2 * (1 - y / hi)                                                // nửa bề ngang mặt tiền ở độ cao y
  BOX(P, Math.min(W * 0.8, 4.2), 0.14, 0.85, 0, 0.07, 0.47, GO)
  k.cua(0, 0.07, 0.1)
  let yTop = 2.1
  for (let f = 0; f * 2.3 + 2.0 < hi - 0.6; f++) {
    const y = f * 2.3 + 1.4, a = nua(y + 0.55) - 0.15, xs = []
    if (f === 0) for (let x = k.cuaRong / 2 + 0.65; x + 0.5 <= a; x += 1.15) xs.push(-x, x)
    else { const n = Math.floor(2 * a / 1.15); if (n > 0) xs.push(...cot(n, n * 1.15)) }
    if (f && xs.length) { BOX(P, 2 * nua(f * 2.3) - 0.05, 0.14, 0.5, 0, f * 2.3, 0.3, GO2); BOX(P, 2 * nua(f * 2.3) - 0.5, 0.5, 0.05, 0, f * 2.3 + 0.32, 0.52, KINH) }   // ban công
    for (const x of xs) k.cuaso(x, y, 0.07)
    if (xs.length) yTop = y + 0.85
  }
  const b = nua(yTop) - 0.22, hb = b * 2 * hi / wi                                         // ô kính tam giác trên đỉnh
  if (b > 0.25) { LANG(P, [[-b, 0], [b, 0], [0, hb]], 0.06, 0, yTop, 0.09, KINH); BOX(P, 0.06, hb - 0.1, 0.03, 0, yTop + hb / 2 - 0.05, 0.13, VIEN); BOX(P, 2 * b + 0.16, 0.08, 0.12, 0, yTop - 0.04, 0.1, VIEN) }
  if (co >= 2) for (const s of [-1, 1]) { const x = s * W * 0.27, ys = (ha + 0.1) * (1 - Math.abs(x) / (w0 / 2)); BOX(P, 1.3, 1.0, 1.3, x + s * 0.35, ys - 0.2, zc, tuong); GABLE_X(P, 1.7, 0.6, 1.6, x + s * 0.25, ys + 0.3, zc, mai) }   // cửa sổ mái
  const ox = W * 0.16, oy = (ha + 0.1) * (1 - ox / (w0 / 2))
  CYL(P, 0.15, 0.15, 1.5, ox, oy + 0.45, zc - D * 0.25, DEN, 6); BOX(P, 0.44, 0.08, 0.44, ox, oy + 1.24, zc - D * 0.25, DEN)
}

// Nhà nông trại: kho lúa mái gãy khúc, cửa kho hai cánh có nẹp chữ X, cửa gác rơm có xà kéo, sau nhà là tháp ủ tròn, trên nóc có chong chóng gió.
VE.nong_trai = (k) => {
  const { P, W, D, T, tuong, mai, gian, co, h } = k
  const rs = [0, 0.7, 0.9, 1.05][co], bd = co ? D - 2 * rs - 0.15 : D, hw = 1.9 + T * 0.85, hr = Math.min(W * 0.36, 3.0)
  const gam = (w, hh) => [[-w / 2, 0], [w / 2, 0], [w * 0.3, hh * 0.62], [0, hh], [-w * 0.3, hh * 0.62]]
  BOX(P, W, hw, bd, 0, hw / 2, -bd / 2, tuong)
  LANG(P, gam(W + 0.5, hr + 0.15), bd + 0.3, 0, hw - 0.1, -bd / 2 - 0.15, mai)
  LANG(P, gam(W - 0.1, hr - 0.12), 0.08, 0, hw, 0.03, tuong)
  for (const s of [-1, 1]) BOX(P, 0.16, hw, 0.1, s * (W / 2 - 0.08), hw / 2, 0.03, VIEN)
  BOX(P, W, 0.14, 0.1, 0, hw, 0.04, VIEN)
  if (VE_CUA[h.cua]) k.cua(0, 0)
  else {                                                                                  // cửa kho
    const dw = Math.min(2.0, W * 0.5), dh = Math.min(2.2, hw - 0.45), ln = Math.hypot(dw / 2 - 0.12, dh - 0.1), an = Math.atan2(dw / 2 - 0.12, dh - 0.1)
    BOX(P, dw + 0.2, dh + 0.1, 0.08, 0, (dh + 0.1) / 2, 0.04, VIEN)
    for (const s of [-1, 1]) { BOX(P, dw / 2 - 0.04, dh, 0.1, s * dw / 4, dh / 2, 0.07, mai); for (const r of [-1, 1]) XIEN(P, 0.08, ln, 0.04, s * dw / 4, dh / 2, 0.13, VIEN, 0, 0, r * an) }
    k.cuaRong = dw + 0.2
  }
  if (T >= 2) { BOX(P, 1.06, 1.16, 0.06, 0, hw + hr * 0.3, 0.1, VIEN); BOX(P, 0.9, 1.0, 0.1, 0, hw + hr * 0.3, 0.12, GO2); BOX(P, 0.14, 0.14, 0.9, 0, hw + hr * 0.84, 0.42, GO2) }   // cửa gác rơm + xà kéo
  else { DIA(P, 0.4, 0.08, 0, hw + hr * 0.4, 0.11, VIEN, 8); TRON(P, 0.3, 0, hw + hr * 0.4, 0.155, KINH) }
  for (let f = 0; f * 2.1 + 2.0 < hw; f++) for (const x of (f ? cot(gian, W) : k.xsTret(W, gian))) k.cuaso(x, f * 2.1 + 1.35, 0)
  const silo = (x, hs) => { const z = -D + rs + 0.05; TRU(P, rs, rs, hs, x, 0, z, '#d9dce4', 8); for (const t of [0.35, 0.7]) TRU(P, rs + 0.03, rs + 0.03, 0.1, x, hs * t, z, '#9aa0ad', 8); CHOM(P, rs + 0.06, x, hs, z, mai, 1, 0.75, 1, 8, 2) }
  if (co >= 1) silo(W / 2 - rs, hw + hr + 0.5)
  if (co === 3) silo(-(W / 2 - rs), hw + hr * 0.5)
  CYL(P, 0.03, 0.03, 0.9, 0, hw + hr + 0.45, -0.6, DEN, 4); BOX(P, 0.7, 0.07, 0.04, 0, hw + hr + 0.8, -0.6, DEN); BOX(P, 0.2, 0.2, 0.04, -0.3, hw + hr + 0.8, -0.6, VANG)   // chong chóng gió
  if (co >= 2) { BOX(P, 0.9, 0.5, 0.5, -W / 2 + 0.6, 0.25, 0.4, '#dcb75c'); BOX(P, 0.5, 0.45, 0.5, -W / 2 + 0.75, 0.72, 0.4, '#cfa648') }   // rơm
}

// Nhà chòi: chòi lục giác trên sáu chân cao, sàn vòng có lan can, mái nón, thang gỗ dựng phía trước; cỡ lớn chồng thêm tầng chòi nhỏ.
VE.nha_choi = (k) => {
  const { P, D, T, tuong, mai, co } = k
  const rd = [1.55, 1.9, 2.3, 2.7][co], r = rd - 0.55, hp = 2.0 + T * 0.75, cz = co ? -D / 2 : -1.6, C = Math.cos(PI / 6), yd = hp + 0.16
  const dinh = (i, R) => [R * Math.sin(i * PI / 3 + PI / 6), cz + R * Math.cos(i * PI / 3 + PI / 6)]
  const thanh = (i, R, y, t, col) => { const [x1, z1] = dinh(i, R), [x2, z2] = dinh(i + 1, R); BOX(P, Math.hypot(x2 - x1, z2 - z1), t, t, (x1 + x2) / 2, y, (z1 + z2) / 2, col, Math.atan2(-(z2 - z1), x2 - x1)) }
  for (let i = 0; i < 6; i++) { const [x, z] = dinh(i, rd - 0.25); BOX(P, 0.2, hp, 0.2, x, hp / 2, z, GO2); if (i !== 5) thanh(i, rd - 0.25, hp * 0.5, 0.12, GO2) }
  TRU(P, rd, rd, 0.16, 0, hp, cz, GO, 6)
  for (let i = 0; i < 6; i++) { const [x, z] = dinh(i, rd - 0.06); BOX(P, 0.08, 0.8, 0.08, x, yd + 0.4, z, GO2); if (i !== 5) thanh(i, rd - 0.06, yd + 0.78, 0.07, GO2) }
  TRU(P, r, r, 2.0, 0, yd, cz, tuong, 6)
  let yn = yd + 2.0, rn = r
  if (co >= 2) { TRU(P, r * 0.62 + 0.15, r + 0.8, 0.8, 0, yn, cz, mai, 6); TRU(P, r * 0.62, r * 0.62, 1.5, 0, yn + 0.8, cz, tuong, 6); k.cuaso(0, yn + 1.6, cz + r * 0.62 * C, 0, 0.7); yn += 2.3; rn = r * 0.62 }
  const hn = 1.3 + co * 0.25
  NON(P, rn + 0.62, hn, 0, yn, cz, mai, 6); BALL(P, 0.16, 0, yn + hn + 0.05, cz, VANG)
  CYL(P, 0.03, 0.03, 1.0, 0, yn + hn + 0.6, cz, DEN, 4); BOX(P, 0.5, 0.3, 0.03, 0.27, yn + hn + 0.92, cz, mai)
  k.cua(0, cz + r * C, yd)
  for (const s of [-1, 1]) k.cuaso(s * r * C * Math.sin(PI / 3), yd + 1.15, cz + r * C * Math.cos(PI / 3), s * PI / 3, 0.85)
  const z1 = cz + rd * C, run = 0.88 - z1, n = Math.round(yd / 0.48)                       // thang
  for (const s of [-1, 1]) XIEN(P, 0.08, 0.1, Math.hypot(yd, run), s * 0.38, yd / 2, (z1 + 0.88) / 2, GO2, Math.atan2(yd, run))
  for (let j = 1; j < n; j++) BOX(P, 0.7, 0.06, 0.1, 0, yd * (1 - j / n), z1 + run * j / n, GO3)
}

// ───────────────────────── sân trước, hàng rào, cổng ─────────────────────────
// Rào chạy dọc z = fz, chừa lối |x| < 0,7. L = bề ngang rào.
function veRao(P, kieu, L, fz, mau) {
  const x0 = 0.7, x1 = L / 2, ls = x1 - x0, xm = (x0 + x1) / 2
  const dem = (buoc) => Math.max(2, Math.round(ls / buoc) + 1), vi = (i, n) => x0 + i * ls / (n - 1)
  if (kieu === 'thanh_ngang') {
    for (const s of [-1, 1]) { const n = dem(1.3); for (let i = 0; i < n; i++) BOX(P, 0.14, 0.9, 0.14, s * vi(i, n), 0.45, fz, mau); for (const y of [0.34, 0.7]) BOX(P, ls, 0.1, 0.06, s * xm, y, fz, mau) }
  } else if (kieu === 'tuong') {
    for (const s of [-1, 1]) {
      BOX(P, ls, 0.5, 0.24, s * xm, 0.25, fz, mau); BOX(P, ls + 0.04, 0.08, 0.32, s * xm, 0.54, fz, VIEN)
      const n = ls > 3 ? 3 : 2; for (let i = 0; i < n; i++) { BOX(P, 0.34, 0.82, 0.34, s * vi(i, n), 0.41, fz, mau); BOX(P, 0.44, 0.1, 0.44, s * vi(i, n), 0.87, fz, VIEN) }
    }
  } else if (kieu === 'bui_cay') {
    for (const s of [-1, 1]) {
      BOX(P, ls, 0.6, 0.5, s * xm, 0.3, fz, LA)
      const n = Math.max(2, Math.round(ls / 1.25)); for (let i = 0; i < n; i++) { const x = s * (x0 + (i + 0.5) * ls / n); BALL(P, 0.4, x, 0.6, fz, i % 2 ? LA : LA2, 1.6, 0.7, 0.85); if (i % 2 === 0) BOX(P, 0.15, 0.15, 0.15, x + 0.12, 0.8, fz + 0.2, mau) }
    }
  } else if (kieu === 'sat') {
    for (const s of [-1, 1]) {
      const n = Math.max(3, Math.round(ls / 0.6) + 1); for (let i = 1; i < n - 1; i++) BOX(P, 0.05, 0.95, 0.05, s * vi(i, n), 0.5, fz, DEN)
      for (const y of [0.2, 0.82]) BOX(P, ls, 0.05, 0.05, s * xm, y, fz, DEN)
      BOX(P, 0.16, 1.1, 0.16, s * x1, 0.55, fz, DEN); BOX(P, 0.2, 1.2, 0.2, s * x0, 0.6, fz, mau)
    }
  } else if (kieu === 'da') {
    const cao = [0.95, 1.3, 1.05, 1.45], xam = [DA, DA2, '#bdb8c9']
    for (const s of [-1, 1]) { const n = Math.max(2, Math.min(4, Math.round(ls / 0.8))); for (let i = 0; i < n; i++) BALL(P, 0.42, s * (x0 + 0.1 + (i + 0.5) * (ls - 0.1) / n), 0.18 + 0.12 * cao[i % 4], fz + (i % 2 ? 0.05 : -0.05), xam[(i + (s > 0 ? 1 : 0)) % 3], ls / n / 0.8, cao[i % 4], 0.9) }
  } else if (kieu === 'tre') {
    const TRE = '#cdc56a', TRE2 = '#9aa84a'
    for (const s of [-1, 1]) {
      const n = Math.max(2, Math.min(3, Math.round(ls / 1.1))), b = ls / n, a = Math.atan2(b, 0.8)
      for (let i = 0; i < n; i++) for (const r of [-1, 1]) XIEN(P, 0.07, Math.hypot(b, 0.8), 0.05, s * (x0 + (i + 0.5) * b), 0.42, fz + r * 0.03, r > 0 ? TRE : TRE2, 0, 0, r * a)
      BOX(P, ls, 0.08, 0.1, s * xm, 0.84, fz, mau); BOX(P, 0.12, 0.95, 0.12, s * x1, 0.475, fz, TRE2)
    }
  } else if (kieu === 'day_thung') {
    for (const s of [-1, 1]) {
      const n = Math.max(2, Math.min(3, Math.round(ls / 1.9) + 1)), dx = ls / (n - 1), len = Math.hypot(dx / 2, 0.2), a = Math.atan2(0.2, dx / 2)
      for (let i = 0; i < n; i++) { BOX(P, 0.16, 0.75, 0.16, s * vi(i, n), 0.375, fz, GO); BOX(P, 0.22, 0.14, 0.22, s * vi(i, n), 0.82, fz, mau) }
      for (let i = 0; i < n - 1; i++) for (const r of [-1, 1]) XIEN(P, len, 0.06, 0.06, s * (vi(i, n) + dx / 2) + r * dx / 4, 0.5, fz, '#e9dcc0', 0, 0, -r * a)
    }
  } else { // 'coc' — rào cọc của bản M0, giữ nguyên
    const n = Math.floor(L / 0.6)
    for (let i = 0; i <= n; i++) { const x = -L / 2 + i * (L / n); if (Math.abs(x) < 0.7) continue; BOX(P, 0.1, 0.7, 0.1, x, 0.35, fz, mau) }
    BOX(P, L / 2 - 0.6, 0.08, 0.08, -(L / 4 + 0.35), 0.55, fz, mau)
    BOX(P, L / 2 - 0.6, 0.08, 0.08, (L / 4 + 0.35), 0.55, fz, mau)
  }
}
const VE_CONG = { // mỗi kiểu không quá 84 tam giác; lọt người cao 1,6
  tru_den: (P, z) => { for (const s of [-1, 1]) { BOX(P, 0.32, 1.25, 0.32, s * 0.86, 0.625, z, DA); BOX(P, 0.42, 0.1, 0.42, s * 0.86, 1.3, z, VIEN); BOX(P, 0.24, 0.3, 0.24, s * 0.86, 1.5, z, DEN_VANG) } },
  canh_go: (P, z, h) => { for (const s of [-1, 1]) { BOX(P, 0.18, 1.05, 0.18, s * 0.8, 0.525, z, GO2); BOX(P, 0.62, 0.62, 0.06, s * (0.8 - 0.31 * Math.cos(0.7)), 0.45, z + 0.31 * Math.sin(0.7), h.rao, s * 0.7); BOX(P, 0.62, 0.08, 0.09, s * (0.8 - 0.31 * Math.cos(0.7)), 0.72, z + 0.31 * Math.sin(0.7), GO2, s * 0.7) } },
  mai_che: (P, z, h) => { for (const s of [-1, 1]) BOX(P, 0.16, 2.3, 0.16, s * 0.82, 1.15, z, GO2); BOX(P, 2.1, 0.14, 0.2, 0, 2.3, z, GO2); GABLE_X(P, 2.5, 0.55, 1.2, 0, 2.37, z, h.mai) },
  vom_hoa: (P, z) => { for (const s of [-1, 1]) BOX(P, 0.12, 2.1, 0.12, s * 0.82, 1.05, z, '#7fae6a'); for (let i = 0; i < 3; i++) { const t = (i + 1) * PI / 4; BALL(P, i === 1 ? 0.4 : 0.36, 0.86 * Math.cos(t), 2.05 + 0.5 * Math.sin(t), z, i === 1 ? '#ff8fab' : LA) } },
  vom_da: (P, z) => { for (const s of [-1, 1]) BOX(P, 0.4, 1.9, 0.45, s * 0.9, 0.95, z, DA); VOM(P, 1.1, 0.45, 0, 1.9, z, DA2, 0, 6, 0.72); BOX(P, 0.3, 0.36, 0.5, 0, 2.56, z, VIEN) },
  xa_ngang: (P, z, h) => { for (const s of [-1, 1]) BOX(P, 0.2, 2.7, 0.2, s * 0.86, 1.35, z, GO2); BOX(P, 2.5, 0.2, 0.22, 0, 2.6, z, GO2); BOX(P, 1.0, 0.5, 0.06, 0, 2.25, z, h.rao) },
}
function san(k) {
  const { P, h, c, pick } = k, lot = c.lot, fz = 2.6
  BOX(P, lot - 0.4, 0.06, fz + 0.2, 0, 0.05, fz / 2, '#9fd67e')
  BOX(P, 1.0, 0.07, fz, 0, 0.06, fz / 2, '#d8d0bd')
  veRao(P, RAO.includes(h.raoKieu) ? h.raoKieu : 'coc', lot - 0.4, fz, h.rao)
  const coCong = !!VE_CONG[h.cong]; if (coCong) VE_CONG[h.cong](P, fz, h)
  if (h.deco & 1) for (let i = 0; i < 4; i++) BALL(P, 0.2, -lot / 2 + 0.7 + i * 0.5, 0.25, 1.2, pick(['#ff6b8b', '#ffd23f', '#ff9f43', '#a78bfa']))
  if (h.deco & 2) { CYL(P, 0.05, 0.05, 3.2, lot / 2 - 0.5, 1.6, 1.8, '#999', 5); BOX(P, 0.9, 0.55, 0.04, lot / 2 - 0.05, 2.9, 1.8, pick(['#ff595e', '#1982c4', '#6a4c93'])) }
  if (h.deco & 4) { const dx = coCong ? 1.6 : 0.9; for (let i = -1; i <= 1; i += 2) { CYL(P, 0.05, 0.05, 1.3, i * dx, 0.65, fz, '#555', 5); BALL(P, 0.18, i * dx, 1.4, fz, '#ffdf6b') } } // có cổng thì đèn dịch ra ngoài trụ cổng
  if (h.co >= 2) { BALL(P, 0.55, -lot / 2 + 0.6, 0.55, 0.6, '#58b368'); BALL(P, 0.45, lot / 2 - 0.6, 0.45, 0.7, '#4fa35a') }
}

// Một căn nhà = { kieu, co, tuong, mai, rao, deco } + trường tuỳ chọn { cua, cuaMau, cuaSo, raoKieu, cong }.
// Toạ độ cục bộ: mặt tiền ở z=0 hướng +z; thân nhà lùi về z âm; sân ở z dương tới 2,6.
// `pick` = hàm chọn ngẫu nhiên có hạt giống của nơi gọi (để cùng hạt giống thì cùng nhà).
export function buildHouse(h, pick) {
  const k = nguCanh(h, pick)
  ;(VE[h.kieu] || VE.mai_ngoi)(k)
  san(k) // sân trước + hàng rào + cổng + trang trí mặt tiền
  return k.P
}

// ── cho trang xem kho (kho/xem.html?kho=nha) ──
export const NGAN_SACH = 1500 // tam giác tối đa một căn, tính cả sân
const dat = (P, g) => { for (const p of g) { p.translate(0, 0, 2); P.push(p) } }
const nhaMau = (o, them) => buildHouse({ kieu: 'mai_ngoi', co: 1, tuong: o.pick(TUONG), mai: o.pick(MAI), rao: '#ffffff', deco: 0, ...them }, o.pick) // căn chuẩn để bày chi tiết
export const DANH_MUC = [
  ...KIEU.flatMap((kieu) => CO.map((c, co) => ({
    ma: `nha-${kieu}-${co}`, ten: `${TEN_KIEU[kieu]} cỡ ${c.ten}`, nhom: 'kiểu dáng', rong: 12,
    ve: (P, o) => dat(P, buildHouse({ kieu, co, tuong: o.pick(TUONG), mai: o.pick(MAI), rao: '#ffffff', deco: 7 }, o.pick)),
  }))),
  ...CUA.map((m) => ({ ma: `nha-cua-${m}`, ten: TEN_CUA[m], nhom: 'cửa', rong: 12, ve: (P, o) => dat(P, nhaMau(o, { cua: m })) })),
  ...CUA_SO.map((m) => ({ ma: `nha-cua-so-${m}`, ten: TEN_CUA_SO[m], nhom: 'cửa sổ', rong: 12, ve: (P, o) => dat(P, nhaMau(o, { cuaSo: m })) })),
  ...RAO.map((m) => ({ ma: `nha-rao-${m}`, ten: TEN_RAO[m], nhom: 'hàng rào', rong: 12, ve: (P, o) => dat(P, nhaMau(o, { raoKieu: m, rao: o.pick(['#ffffff', '#d9a066', '#ff9bb3', '#9bd1ff']) })) })),
  ...CONG.map((m) => ({ ma: `nha-cong-${m}`, ten: TEN_CONG[m], nhom: 'cổng', rong: 12, ve: (P, o) => dat(P, nhaMau(o, { cong: m, deco: 4 })) })),
]
