// KHO HÌNH — MẢNG XE CỘ. Luật: PHONG-CACH.md.
// Chưa có gì của file này được ../main.js nhập.
// Xe đặt ở gốc toạ độ, bánh chạm mặt đất y = 0 (xe dưới nước: đáy ở y = 0, coi như mặt nước), ĐẦU XE hướng +z.
//
// CẦN THÊM Ở LÕI: THANH (hộp nối hai điểm), ONG (trụ nối hai điểm), HONG (mặt cắt nhìn ngang đùn theo x),
//   DAY (mặt cắt nhìn từ trên đùn theo y, có lỗ), VAT (hộp vát: đáy và nóc khác cỡ), LOP (bánh có mâm là đĩa phẳng),
//   NHOM (dựng vài mảnh rồi xoay / dời cả cụm). Đang viết tạm ở đầu file này; mảng khác cần thì nên đưa vào loi.js.
//   Đợt 2 thêm: NHOM nhận tỉ lệ s · CHAN_BUN (chắn bùn cong) · TRON_XOAY (mặt tròn xoay quanh trục y, dùng cho thuyền thúng).
//   Đợt 4 thêm (nhóm bay): TRON_XOAY nhận `pha` (xoay nửa cạnh để có mặt phẳng quay về +z) · DUOI_VAT (đuôi thon dần) · CANH (cánh vát góc nhìn từ trên) · CANH_QUAT.
//
// NHÓM (67 xe, thứ tự ở NHOM_XE cuối file): xe-dap 12 · xe-may 13 · truot 3 · tre-em 2 · bon-banh 4 · ban-hang 3 · cong-viec 8 · duoi-nuoc 4 · bien 6 · tren-troi 2 · bay 8 · duong-ray 2.
//   Mã gốc (ma) không đổi khi một xe đổi nhóm. Hai xe đường ray cùng bề rộng, móc nối ở z = ±dai / 2, cao y = 0,55.
//
// Mỗi xe: { ma, ten, nhom, rong, dai, kieu, ngoi, nguoiDay?, ve(P, o) }
//   rong     : bề ngang Ô LƯỚI xe chiếm ở trang xem (xe dài thì lấy lớn hơn bề ngang thật để các hàng không chạm nhau)
//   dai      : chiều dài thật của xe (theo z)
//   kieu     : 'ngoi' em ngồi trên xe · 'dung' em đứng trên xe · 'day' em đi bộ đẩy / kéo, không ai ngồi lái
//   ngoi     : các chỗ trên xe [[x, y, z], …] = toạ độ ĐIỂM HÔNG của người ngồi (kieu 'dung': hông của người đứng); chỗ đầu tiên là người lái
//   nguoiDay : [x, y, z] điểm hông của người đi bộ đẩy / kéo xe (chỉ xe kieu 'day')
//   nhóm bay : thêm `quat` (trục quay của cánh quạt), `dauNuoc`, `cap` — xem đầu khối PHƯƠNG TIỆN BAY
//   Màu thân xe: o.mau (em tự chọn) hoặc một màu trong MAU.tuoi; bánh, kính, đèn màu cố định.
//     Riêng xe cứu hoả (đỏ) và xe cứu thương (trắng kem) có màu mặc định để dễ nhận; truyền o.mau vẫn đổi được.
import * as THREE from 'three'
import { BOX, CYL, BALL, BANH, HIP, THEM, HOPX, TRUN, HAT, DIA, MAU } from './loi.js'

export const NGAN_SACH = 400 // tam giác tối đa một xe

// màu cố định của mảng xe
const DEN = MAU.den, KL = MAU.kimLoai, KINH = MAU.kinh, KEM = MAU.kem, DV = MAU.denVang, GO = MAU.go
const CAM = '#ff9f43', DO = '#ff6b6b', YEN = '#4a3f63', XAM = MAU.xam[1], VANG = '#ffd23f'
const toi = (c, k = 0.78) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString() // cùng màu, sẫm hơn

// ── hàm dựng tạm của mảng xe (xem dòng CẦN THÊM Ở LÕI) ──
const V = (a) => new THREE.Vector3(a[0], a[1], a[2])
const TRUC_Y = new THREE.Vector3(0, 1, 0)
// thanh hộp nối điểm a → b; `day` = bề dày, `ngang` = bề ngang (theo phương nằm ngang vuông góc với thanh; thanh đứng thì theo x)
function THANH(P, a, b, day, col, ngang = day) {
  const va = V(a), vb = V(b)
  const g = new THREE.BoxGeometry(ngang, day, va.distanceTo(vb))
  g.applyMatrix4(new THREE.Matrix4().lookAt(va, vb, TRUC_Y))
  g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2)
  THEM(P, g, col)
}
// ống trụ nối điểm a → b (bán kính r ở a, r2 ở b)
function ONG(P, a, b, r, col, seg = 6, r2 = r) {
  const va = V(a), d = V(b).sub(va), len = d.length()
  const g = new THREE.CylinderGeometry(r2, r, len, seg)
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(TRUC_Y, d.normalize()))
  g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2)
  THEM(P, g, col)
}
// mặt cắt NHÌN NGANG HÔNG: pts = [[z, y], …], đùn theo x, rộng w, tâm ở x
function HONG(P, pts, w, x, col) {
  const s = new THREE.Shape(); pts.forEach(([z, y], i) => (i ? s.lineTo(z, y) : s.moveTo(z, y))); s.closePath()
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false })
  g.rotateY(-Math.PI / 2); g.translate(x + w / 2, 0, 0); THEM(P, g, col)
}
// mặt cắt NHÌN TỪ TRÊN: pts = [[x, z], …], đùn lên từ y, cao h; lo = mặt cắt của lỗ rỗng (nếu có)
function DAY(P, pts, y, h, col, lo) {
  const s = new THREE.Shape(); pts.forEach(([x, z], i) => (i ? s.lineTo(x, z) : s.moveTo(x, z))); s.closePath()
  if (lo) { const p = new THREE.Path(); lo.forEach(([x, z], i) => (i ? p.lineTo(x, z) : p.moveTo(x, z))); p.closePath(); s.holes.push(p) }
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false })
  g.rotateX(Math.PI / 2); g.translate(0, y + h, 0); THEM(P, g, col)
}
// hộp vát: đáy wb × db ở cao độ y, nóc wt × dt ở y + h, nóc lệch dz theo z
function VAT(P, wb, db, wt, dt, h, x, y, z, col, dz = 0) {
  const g = new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), p = g.attributes.position
  for (let i = 0; i < p.count; i++) { const t = p.getY(i) > 0; p.setXYZ(i, p.getX(i) * (t ? wt : wb), t ? h : 0, p.getZ(i) * (t ? dt : db) + (t ? dz : 0)) }
  g.computeVertexNormals(); g.translate(x, y, z); THEM(P, g, col)
}
// bánh: lốp đen + mâm là đĩa phẳng (ít tam giác hơn trụ). ben = +1 mâm phía +x, −1 phía −x, 0 cả hai phía
function LOP(P, r, w, x, y, z, seg = 8, ben = 0, mam = KL, rm = 0.58) {
  BANH(P, r, w, x, y, z, DEN, seg)
  for (const s of ben ? [ben] : [1, -1]) { const g = new THREE.CircleGeometry(r * rm, seg); g.rotateY(s * Math.PI / 2); g.translate(x + s * (w / 2 + 0.01), y, z); THEM(P, g, mam) }
}
// dựng vài mảnh bằng ve(Q) rồi xoay (rx → rz → ry) và dời cả cụm
function NHOM(P, ve, { rx = 0, ry = 0, rz = 0, x = 0, y = 0, z = 0, s = 1 } = {}) {
  const Q = []; ve(Q)
  for (const g of Q) { if (s !== 1) g.scale(s, s, s); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); P.push(g) }
}
// cung chắn bùn quanh bánh tâm (y0, z0): góc đo từ +z ngược lên +y
function CHAN_BUN(P, z0, y0, r, a0, a1, w, col, n = 3) {
  const ngoai = [], trong = []
  for (let i = 0; i < n; i++) { const a = (a0 + (a1 - a0) * i / (n - 1)) * Math.PI / 180; ngoai.push([z0 + (r + 0.04) * Math.cos(a), y0 + (r + 0.04) * Math.sin(a)]); trong.unshift([z0 + r * Math.cos(a), y0 + r * Math.sin(a)]) }
  HONG(P, [...ngoai, ...trong], w, 0, col)
}
const mauXe = (o) => o.mau || o.pick(MAU.tuoi)

// ═════════ ĐỢT 1: xe đạp ba kiểu đầu, đồ trượt, xe điện nhỏ, xe ba bánh của bé ═════════
const HAI_BANH = [
  {
    ma: 'xe-dap', ten: 'Xe đạp', nhom: 'xe-dap', rong: 2, dai: 1.6, kieu: 'ngoi', ngoi: [[0, 0.98, -0.28]],
    ve: (P, o) => {
      const mau = mauXe(o), BB = [0, 0.3, -0.04], S = [0, 0.74, -0.22], RA = [0, 0.32, -0.48], FA = [0, 0.32, 0.48]
      LOP(P, 0.32, 0.1, 0, 0.32, 0.48, 10, 0, KEM, 0.66); LOP(P, 0.32, 0.1, 0, 0.32, -0.48, 10, 0, KEM, 0.66)
      THANH(P, BB, [0, 0.88, -0.27], 0.08, mau)                       // ống yên
      THANH(P, S, [0, 0.78, 0.3], 0.08, mau)                          // ống ngang
      THANH(P, BB, [0, 0.66, 0.34], 0.09, mau)                        // ống chéo
      THANH(P, BB, RA, 0.06, mau, 0.17); THANH(P, S, RA, 0.06, mau, 0.17) // càng sau
      THANH(P, FA, [0, 0.72, 0.33], 0.06, mau, 0.17)                  // càng trước
      THANH(P, [0, 0.64, 0.35], [0, 1.0, 0.24], 0.06, KL)             // cổ lái
      BOX(P, 0.56, 0.05, 0.05, 0, 1.0, 0.24, KL)                      // ghi đông
      for (const s of [-1, 1]) BOX(P, 0.1, 0.07, 0.07, s * 0.3, 1.0, 0.24, DEN)
      BOX(P, 0.2, 0.07, 0.32, 0, 0.92, -0.28, YEN)                    // yên
      BANH(P, 0.1, 0.03, 0.06, 0.3, -0.04, KL, 6)                     // đĩa xích
      BOX(P, 0.12, 0.03, 0.08, 0.14, 0.2, 0, DEN); BOX(P, 0.12, 0.03, 0.08, -0.14, 0.4, -0.08, DEN) // bàn đạp
      BOX(P, 0.08, 0.08, 0.06, 0, 0.84, 0.36, DV)                     // đèn
    },
  },
  {
    ma: 'xe-dap-gio', ten: 'Xe đạp giỏ mây', nhom: 'xe-dap', rong: 2, dai: 1.7, kieu: 'ngoi', ngoi: [[0, 0.97, -0.3], [0, 0.8, -0.58]],
    ve: (P, o) => {
      const mau = mauXe(o), BB = [0, 0.3, -0.06], RA = [0, 0.3, -0.5], FA = [0, 0.3, 0.5]
      LOP(P, 0.3, 0.1, 0, 0.3, 0.5, 10, 0, KEM, 0.66); LOP(P, 0.3, 0.1, 0, 0.3, -0.5, 10, 0, KEM, 0.66)
      THANH(P, BB, [0, 0.62, 0.37], 0.09, mau)                        // ống võng thấp (bước qua được)
      THANH(P, BB, [0, 0.86, -0.3], 0.08, mau)                        // ống yên
      THANH(P, BB, RA, 0.06, mau, 0.17); THANH(P, [0, 0.66, -0.22], RA, 0.06, mau, 0.17)
      THANH(P, FA, [0, 0.7, 0.36], 0.06, mau, 0.17)
      THANH(P, [0, 0.62, 0.37], [0, 1.04, 0.22], 0.06, KL)
      BOX(P, 0.5, 0.05, 0.05, 0, 1.04, 0.22, KL)
      for (const s of [-1, 1]) BOX(P, 0.06, 0.06, 0.2, s * 0.25, 1.04, 0.14, DEN) // tay cầm bẻ về sau
      BOX(P, 0.24, 0.08, 0.3, 0, 0.9, -0.3, YEN)
      CHAN_BUN(P, 0.5, 0.3, 0.31, 15, 150, 0.14, mau, 4); CHAN_BUN(P, -0.5, 0.3, 0.31, 30, 180, 0.14, mau, 4)
      VAT(P, 0.34, 0.26, 0.44, 0.32, 0.27, 0, 0.74, 0.62, GO[4])      // giỏ mây
            BALL(P, 0.1, -0.09, 1.05, 0.62, '#ff8fab'); BALL(P, 0.09, 0.1, 1.03, 0.66, VANG) // bó hoa trong giỏ
      BOX(P, 0.2, 0.04, 0.44, 0, 0.67, -0.58, KL)                     // gác ba ga
      BOX(P, 0.24, 0.07, 0.36, 0, 0.72, -0.58, KEM)                   // đệm ghế sau
      THANH(P, [0, 0.65, -0.76], RA, 0.04, KL, 0.17)
    },
  },
  {
    ma: 'xe-dap-doi', ten: 'Xe đạp đôi', nhom: 'xe-dap', rong: 2.4, dai: 2.5, kieu: 'ngoi', ngoi: [[0, 0.98, 0.12], [0, 0.98, -0.7]],
    ve: (P, o) => {
      const mau = mauXe(o), B1 = [0, 0.3, 0.32], B2 = [0, 0.3, -0.5], RA = [0, 0.32, -0.92], FA = [0, 0.32, 0.92]
      LOP(P, 0.32, 0.1, 0, 0.32, 0.92, 10, 0, KEM, 0.66); LOP(P, 0.32, 0.1, 0, 0.32, -0.92, 10, 0, KEM, 0.66)
      THANH(P, B2, B1, 0.09, mau)
      THANH(P, B1, [0, 0.88, 0.14], 0.08, mau); THANH(P, B2, [0, 0.88, -0.68], 0.08, mau) // hai ống yên
      THANH(P, [0, 0.74, -0.63], [0, 0.76, 0.18], 0.08, mau); THANH(P, [0, 0.76, 0.18], [0, 0.8, 0.74], 0.08, mau)
      THANH(P, B1, [0, 0.66, 0.78], 0.09, mau)
      THANH(P, B2, RA, 0.06, mau, 0.17); THANH(P, [0, 0.74, -0.63], RA, 0.06, mau, 0.17)
      THANH(P, FA, [0, 0.74, 0.76], 0.06, mau, 0.17); THANH(P, [0, 0.66, 0.78], [0, 1.02, 0.67], 0.06, KL)
      BOX(P, 0.56, 0.05, 0.05, 0, 1.02, 0.67, KL)
      for (const s of [-1, 1]) BOX(P, 0.1, 0.07, 0.07, s * 0.3, 1.02, 0.67, DEN)
      BOX(P, 0.2, 0.07, 0.32, 0, 0.92, 0.12, YEN); BOX(P, 0.2, 0.07, 0.32, 0, 0.92, -0.7, YEN)
      THANH(P, [0, 0.84, 0.08], [0, 1.0, -0.16], 0.06, KL)            // ghi đông của người ngồi sau
      BOX(P, 0.46, 0.05, 0.05, 0, 1.0, -0.16, KL)
      for (const [x, y, z] of [[0.14, 0.2, 0.36], [-0.14, 0.4, 0.28], [0.14, 0.4, -0.54], [-0.14, 0.2, -0.46]]) BOX(P, 0.12, 0.03, 0.08, x, y, z, DEN)
    },
  },
  {
    ma: 'xe-van-truot', ten: 'Ván trượt', nhom: 'truot', rong: 1.4, dai: 1.0, kieu: 'dung', ngoi: [[0, 0.62, 0]],
    ve: (P, o) => {
      const mau = mauXe(o)
      HONG(P, [[-0.5, 0.21], [-0.37, 0.125], [0.37, 0.125], [0.5, 0.21], [0.49, 0.245], [0.36, 0.16], [-0.36, 0.16], [-0.49, 0.245]], 0.28, 0, mau) // mặt ván vểnh hai đầu
      BOX(P, 0.07, 0.012, 0.7, 0, 0.165, 0, KEM)                      // sọc giữa
      for (const s of [-1, 1]) {
        BOX(P, 0.22, 0.05, 0.07, 0, 0.1, s * 0.29, KL)
        for (const t of [-1, 1]) BANH(P, 0.06, 0.06, t * 0.13, 0.06, s * 0.29, KEM, 8)
      }
    },
  },
  {
    ma: 'xe-truot-day', ten: 'Xe trượt đẩy chân', nhom: 'truot', rong: 1.4, dai: 0.95, kieu: 'dung', ngoi: [[0, 0.58, -0.08]],
    ve: (P, o) => {
      const mau = mauXe(o)
      LOP(P, 0.11, 0.05, 0, 0.11, 0.38, 10, 0, KL, 0.5); LOP(P, 0.11, 0.05, 0, 0.11, -0.4, 10, 0, KL, 0.5)
      BOX(P, 0.17, 0.04, 0.56, 0, 0.11, -0.04, mau)                   // sàn đứng
      BOX(P, 0.13, 0.012, 0.46, 0, 0.135, -0.06, XAM)                 // miếng chống trượt
      THANH(P, [0, 0.11, 0.38], [0, 0.34, 0.3], 0.05, mau, 0.12)      // càng trước
      THANH(P, [0, 0.13, 0.2], [0, 0.36, 0.3], 0.06, mau, 0.08)
      THANH(P, [0, 0.3, 0.31], [0, 1.02, 0.22], 0.045, KL)            // cọc lái
      BOX(P, 0.46, 0.05, 0.05, 0, 1.02, 0.22, KL)
      for (const s of [-1, 1]) BOX(P, 0.1, 0.065, 0.065, s * 0.24, 1.02, 0.22, mau)
      THANH(P, [0, 0.14, -0.3], [0, 0.25, -0.5], 0.03, mau, 0.09)     // chắn bùn kiêm phanh sau
    },
  },
  {
    ma: 'xe-giay-truot', ten: 'Giày trượt', nhom: 'truot', rong: 2.4, dai: 0.8, kieu: 'dung', ngoi: [[0, 0.7, 0]],
    ve: (P, o) => {
      const mau = mauXe(o)
      const giay = (Q, seg) => { // một chiếc, mũi hướng +z
        BOX(Q, 0.2, 0.04, 0.52, 0, 0.2, 0, KL)                        // đế
        BOX(Q, 0.22, 0.15, 0.54, 0, 0.295, 0, mau)                    // thân giày
        BOX(Q, 0.22, 0.3, 0.3, 0, 0.52, -0.12, mau)                   // cổ giày cao
        BOX(Q, 0.25, 0.07, 0.33, 0, 0.7, -0.12, KEM)                  // viền cổ
        BOX(Q, 0.1, 0.05, 0.2, 0, 0.395, 0.13, KEM); BOX(Q, 0.1, 0.24, 0.05, 0, 0.5, 0.045, KEM) // lưỡi gà và dây
        BOX(Q, 0.12, 0.1, 0.08, 0, 0.14, 0.3, CAM)                    // cục phanh mũi
        for (const s of [-1, 1]) for (const t of [-1, 1]) BANH(Q, 0.09, 0.08, s * 0.11, 0.09, t * 0.16, VANG, seg)
      }
      NHOM(P, (Q) => giay(Q, 8), { s: 1.4, x: -0.52, z: 0.03, ry: 0.2 }) // chiếc dựng, phóng to cho rõ
      NHOM(P, (Q) => giay(Q, 6), { s: 1.4, rz: Math.PI / 2, ry: -0.45, x: 0.98, y: 0.21, z: -0.06 }) // chiếc nằm nghiêng, bánh quay ra ngoài
    },
  },
  {
    ma: 'xe-dien-nho', ten: 'Xe điện nhỏ', nhom: 'xe-may', rong: 2, dai: 1.5, kieu: 'ngoi', ngoi: [[0, 0.76, -0.36]],
    ve: (P, o) => {
      const mau = mauXe(o)
      LOP(P, 0.2, 0.13, 0, 0.2, 0.52, 10, 0, KL, 0.55); LOP(P, 0.2, 0.13, 0, 0.2, -0.5, 10, 0, KL, 0.55)
      BOX(P, 0.32, 0.07, 0.56, 0, 0.27, 0.02, XAM)                    // sàn để chân
      THANH(P, [0, 0.24, 0.34], [0, 0.86, 0.24], 0.12, mau, 0.38)     // yếm trước
      BOX(P, 0.17, 0.06, 0.34, 0, 0.44, 0.52, mau)                    // chắn bùn trước
      BOX(P, 0.3, 0.14, 0.16, 0, 0.93, 0.24, mau)                     // đầu xe
      BOX(P, 0.16, 0.1, 0.04, 0, 0.93, 0.33, DV)
      BOX(P, 0.6, 0.05, 0.05, 0, 0.97, 0.2, DEN)                      // tay lái
      for (const s of [-1, 1]) { THANH(P, [s * 0.2, 0.98, 0.2], [s * 0.27, 1.18, 0.2], 0.03, KL); BOX(P, 0.1, 0.08, 0.03, s * 0.28, 1.2, 0.2, KL) } // gương
      HONG(P, [[-0.78, 0.42], [-0.74, 0.62], [-0.16, 0.62], [-0.1, 0.3], [-0.62, 0.3]], 0.34, 0, mau) // thân sau
      BOX(P, 0.3, 0.08, 0.44, 0, 0.66, -0.36, YEN)                    // yên
      BOX(P, 0.2, 0.08, 0.04, 0, 0.54, -0.78, DO)                     // đèn hậu
      BOX(P, 0.34, 0.24, 0.26, 0, 0.82, -0.7, KEM)                    // thùng đồ sau yên
    },
  },
  {
    ma: 'xe-ba-banh', ten: 'Xe ba bánh trẻ em', nhom: 'tre-em', rong: 1.6, dai: 1.05, kieu: 'ngoi', ngoi: [[0, 0.54, -0.12]],
    ve: (P, o) => {
      const mau = mauXe(o)
      LOP(P, 0.26, 0.09, 0, 0.26, 0.38, 10, 0, KEM, 0.6)
      for (const s of [-1, 1]) LOP(P, 0.15, 0.09, s * 0.3, 0.15, -0.38, 8, s, KEM, 0.6)
      THANH(P, [0, 0.6, 0.32], [0, 0.2, -0.38], 0.08, mau)            // ống chính
      BOX(P, 0.6, 0.05, 0.05, 0, 0.15, -0.38, KL)                     // trục sau
      BOX(P, 0.44, 0.04, 0.16, 0, 0.2, -0.46, mau)                    // bậc đứng sau
      THANH(P, [0, 0.26, 0.38], [0, 0.66, 0.31], 0.05, mau, 0.17)     // càng trước
      THANH(P, [0, 0.6, 0.32], [0, 0.86, 0.27], 0.05, KL)
      BOX(P, 0.52, 0.05, 0.05, 0, 0.86, 0.27, KL)
      for (const s of [-1, 1]) { BOX(P, 0.1, 0.07, 0.07, s * 0.27, 0.86, 0.27, DEN); BOX(P, 0.04, 0.14, 0.04, s * 0.33, 0.78, 0.27, VANG) } // tay cầm có tua
      BOX(P, 0.1, 0.03, 0.08, 0.12, 0.18, 0.4, DEN); BOX(P, 0.1, 0.03, 0.08, -0.12, 0.34, 0.36, DEN) // bàn đạp gắn bánh trước
      BOX(P, 0.28, 0.06, 0.26, 0, 0.46, -0.12, KEM); BOX(P, 0.28, 0.2, 0.05, 0, 0.58, -0.25, KEM) // ghế có tựa
      BOX(P, 0.06, 0.14, 0.06, 0, 0.38, -0.12, mau)
    },
  },
]

// hai bánh xe đạp (cùng cỡ) và cụm đĩa xích + hai bàn đạp
function BANH_DAP(P, r, w, zt, zs, mam = KEM, rm = 0.66, seg = 10) { LOP(P, r, w, 0, r, zt, seg, 0, mam, rm); LOP(P, r, w, 0, r, zs, seg, 0, mam, rm) }
function BAN_DAP(P, y, z) { BANH(P, 0.1, 0.03, 0.07, y, z, KL, 6); BOX(P, 0.12, 0.03, 0.08, 0.15, y - 0.1, z + 0.04, DEN); BOX(P, 0.12, 0.03, 0.08, -0.15, y + 0.1, z - 0.04, DEN) }

// ═════════ XE ĐẠP — đợt 2 (9 kiểu; ba kiểu đầu nằm ở HAI_BANH) ═════════
const XE_DAP_2 = [
  {
    ma: 'xe-dap-dia-hinh', ten: 'Xe đạp địa hình', nhom: 'xe-dap', rong: 2, dai: 1.8, kieu: 'ngoi', ngoi: [[0, 1.08, -0.3]],
    ve: (P, o) => {
      const mau = mauXe(o), BB = [0, 0.36, -0.02], S = [0, 0.8, -0.22], RA = [0, 0.37, -0.52], FA = [0, 0.37, 0.56]
      BANH_DAP(P, 0.37, 0.17, 0.56, -0.52, KL, 0.42)                  // bánh to, lốp dày
      THANH(P, BB, [0, 1.0, -0.3], 0.08, mau)
      THANH(P, S, [0, 0.94, 0.36], 0.09, mau)                         // ống ngang dốc lên đầu xe
      THANH(P, BB, [0, 0.8, 0.4], 0.12, mau)                          // ống chéo to
      THANH(P, BB, RA, 0.06, mau, 0.25); THANH(P, S, RA, 0.06, mau, 0.25)
      THANH(P, FA, [0, 0.66, 0.47], 0.1, DEN, 0.27)                   // phuộc nhún: nửa dưới to
      THANH(P, [0, 0.66, 0.47], [0, 0.9, 0.39], 0.07, KL, 0.25)
      THANH(P, [0, 0.9, 0.39], [0, 1.06, 0.36], 0.07, DEN)
      BOX(P, 0.74, 0.05, 0.06, 0, 1.07, 0.35, DEN)                    // ghi đông ngang rộng
      for (const s of [-1, 1]) BOX(P, 0.1, 0.07, 0.08, s * 0.37, 1.07, 0.35, mau)
      BOX(P, 0.17, 0.06, 0.28, 0, 1.03, -0.3, YEN)
      BAN_DAP(P, 0.36, -0.02)
    },
  },
  {
    ma: 'xe-dap-dua', ten: 'Xe đạp đua', nhom: 'xe-dap', rong: 2, dai: 1.72, kieu: 'ngoi', ngoi: [[0, 1.12, -0.27]],
    ve: (P, o) => {
      const mau = mauXe(o), BB = [0, 0.34, -0.02], S = [0, 0.88, -0.2], RA = [0, 0.36, -0.5], FA = [0, 0.36, 0.5]
      BANH_DAP(P, 0.36, 0.06, 0.5, -0.5, mau, 0.8)                    // bánh mỏng, vành cao cùng màu khung
      THANH(P, BB, [0, 1.04, -0.26], 0.06, mau)                       // ống yên cao
      THANH(P, S, [0, 0.9, 0.3], 0.06, mau)                           // ống ngang nằm ngang
      THANH(P, BB, [0, 0.74, 0.34], 0.07, mau)
      THANH(P, BB, RA, 0.05, mau, 0.12); THANH(P, S, RA, 0.05, mau, 0.12)
      THANH(P, FA, [0, 0.76, 0.34], 0.05, mau, 0.12)
      THANH(P, [0, 0.72, 0.35], [0, 0.98, 0.3], 0.05, KL)
      THANH(P, [0, 0.98, 0.3], [0, 0.98, 0.44], 0.05, KL)             // pô tăng vươn ra trước
      BOX(P, 0.42, 0.05, 0.05, 0, 0.98, 0.44, KL)
      for (const s of [-1, 1]) { THANH(P, [s * 0.21, 0.98, 0.44], [s * 0.21, 0.94, 0.57], 0.05, DEN); THANH(P, [s * 0.21, 0.94, 0.57], [s * 0.21, 0.77, 0.5], 0.05, DEN) } // ghi đông cong cụp xuống
      BOX(P, 0.13, 0.05, 0.28, 0, 1.07, -0.27, YEN)
      ONG(P, [0, 0.53, 0.07], [0, 0.67, 0.2], 0.045, KEM, 5)          // bình nước
      BAN_DAP(P, 0.34, -0.02)
    },
  },
  {
    ma: 'xe-dap-mini', ten: 'Xe đạp mini', nhom: 'xe-dap', rong: 2, dai: 1.3, kieu: 'ngoi', ngoi: [[0, 0.98, -0.28]],
    ve: (P, o) => {
      const mau = mauXe(o), BB = [0, 0.26, -0.04], RA = [0, 0.22, -0.42], FA = [0, 0.22, 0.42]
      BANH_DAP(P, 0.22, 0.1, 0.42, -0.42, KEM, 0.6)                   // bánh nhỏ
      THANH(P, [0, 0.52, 0.32], [0, 0.3, 0.1], 0.1, mau); THANH(P, [0, 0.3, 0.1], BB, 0.1, mau) // khung võng chữ U
      THANH(P, BB, [0, 0.84, -0.26], 0.08, mau)
      THANH(P, BB, RA, 0.06, mau, 0.17); THANH(P, [0, 0.56, -0.17], RA, 0.06, mau, 0.17)
      THANH(P, FA, [0, 0.56, 0.31], 0.06, mau, 0.17)
      THANH(P, [0, 0.5, 0.33], [0, 0.98, 0.2], 0.06, KL)              // cổ lái cao
      BOX(P, 0.5, 0.05, 0.05, 0, 0.98, 0.2, KL)
      for (const s of [-1, 1]) BOX(P, 0.06, 0.06, 0.2, s * 0.25, 0.98, 0.12, DEN)
      BOX(P, 0.26, 0.1, 0.3, 0, 0.9, -0.28, YEN)                      // yên to êm
      CHAN_BUN(P, 0.42, 0.22, 0.23, 20, 150, 0.14, mau); CHAN_BUN(P, -0.42, 0.22, 0.23, 30, 175, 0.14, mau)
      BOX(P, 0.07, 0.16, 0.34, 0.1, 0.3, -0.2, mau)                   // hộp che xích
      BOX(P, 0.22, 0.04, 0.36, 0, 0.5, -0.52, KL); THANH(P, [0, 0.48, -0.68], RA, 0.04, KL, 0.17) // gác ba ga
      BOX(P, 0.09, 0.09, 0.06, 0, 0.72, 0.31, DV)
      BAN_DAP(P, 0.26, -0.04)
    },
  },
  {
    ma: 'xe-dap-gap', ten: 'Xe đạp gấp', nhom: 'xe-dap', rong: 2, dai: 1.15, kieu: 'ngoi', ngoi: [[0, 1.07, -0.31]],
    ve: (P, o) => {
      const mau = mauXe(o), BB = [0, 0.22, -0.02], RA = [0, 0.17, -0.38], FA = [0, 0.17, 0.4]
      BANH_DAP(P, 0.17, 0.09, 0.4, -0.38, KL, 0.5)                    // bánh rất nhỏ
      THANH(P, [0, 0.44, 0.32], [0, 0.3, -0.1], 0.11, mau)            // một ống chính to
      BOX(P, 0.15, 0.17, 0.09, 0, 0.375, 0.12, DEN); BOX(P, 0.05, 0.05, 0.14, 0.1, 0.38, 0.12, KL) // khớp gấp giữa khung và cần khoá
      THANH(P, BB, [0, 0.5, -0.16], 0.09, mau)
      THANH(P, [0, 0.5, -0.16], [0, 0.98, -0.3], 0.05, KL)            // cọc yên rút dài
      THANH(P, BB, RA, 0.06, mau, 0.16)
      THANH(P, FA, [0, 0.46, 0.33], 0.06, mau, 0.16)
      THANH(P, [0, 0.42, 0.34], [0, 0.64, 0.3], 0.09, DEN)            // khớp gấp cổ lái
      THANH(P, [0, 0.64, 0.3], [0, 1.04, 0.22], 0.05, KL)             // cổ lái rút dài
      BOX(P, 0.46, 0.05, 0.05, 0, 1.04, 0.22, KL)
      for (const s of [-1, 1]) BOX(P, 0.1, 0.07, 0.07, s * 0.24, 1.04, 0.22, mau)
      BOX(P, 0.16, 0.06, 0.26, 0, 1.01, -0.31, YEN)
      BAN_DAP(P, 0.22, -0.02)
    },
  },
  {
    ma: 'xe-dap-dien', ten: 'Xe đạp điện', nhom: 'xe-dap', rong: 2, dai: 1.75, kieu: 'ngoi', ngoi: [[0, 1.0, -0.3], [0, 0.9, -0.62]],
    ve: (P, o) => {
      const mau = mauXe(o), BB = [0, 0.3, -0.04], RA = [0, 0.3, -0.52], FA = [0, 0.3, 0.52]
      LOP(P, 0.3, 0.13, 0, 0.3, 0.52, 10, 0, KL, 0.5); LOP(P, 0.3, 0.13, 0, 0.3, -0.52, 10, 0, XAM, 0.74) // bánh sau có mô tơ ở trục
      THANH(P, BB, [0, 0.64, 0.38], 0.1, mau)
      THANH(P, [0, 0.47, 0.03], [0, 0.67, 0.27], 0.12, DEN, 0.13)     // pin gắn trên ống chéo
      THANH(P, BB, [0, 0.86, -0.3], 0.08, mau)
      THANH(P, BB, RA, 0.06, mau, 0.2); THANH(P, [0, 0.66, -0.22], RA, 0.06, mau, 0.2)
      THANH(P, FA, [0, 0.72, 0.37], 0.07, mau, 0.2)
      THANH(P, [0, 0.64, 0.39], [0, 1.04, 0.26], 0.06, KL)
      BOX(P, 0.6, 0.06, 0.06, 0, 1.04, 0.26, DEN)
      BOX(P, 0.16, 0.13, 0.08, 0, 0.9, 0.36, DV)                      // đèn to
      BOX(P, 0.26, 0.09, 0.34, 0, 0.91, -0.3, YEN)
      BOX(P, 0.22, 0.12, 0.44, 0, 0.72, -0.62, DEN); BOX(P, 0.23, 0.05, 0.1, 0, 0.72, -0.82, '#7ccf8a') // pin dưới gác sau, vạch báo pin
      BOX(P, 0.26, 0.06, 0.4, 0, 0.81, -0.62, KEM)                    // đệm ngồi sau
      THANH(P, [0, 0.68, -0.8], RA, 0.04, KL, 0.2)
      CHAN_BUN(P, 0.52, 0.3, 0.31, 15, 150, 0.17, mau); CHAN_BUN(P, -0.52, 0.3, 0.31, 30, 180, 0.17, mau)
      BAN_DAP(P, 0.3, -0.04)
    },
  },
  {
    ma: 'xe-dap-banh-phu', ten: 'Xe đạp có bánh phụ', nhom: 'xe-dap', rong: 1.8, dai: 0.95, kieu: 'ngoi', ngoi: [[0, 0.75, -0.2]],
    ve: (P, o) => {
      const mau = mauXe(o), BB = [0, 0.24, -0.02], RA = [0, 0.2, -0.32], FA = [0, 0.2, 0.34]
      BANH_DAP(P, 0.2, 0.1, 0.34, -0.32, KEM, 0.6)
      for (const s of [-1, 1]) { BANH(P, 0.08, 0.06, s * 0.26, 0.08, -0.36, KEM, 6); THANH(P, [s * 0.07, 0.2, -0.32], [s * 0.26, 0.1, -0.36], 0.04, KL) } // hai bánh phụ
      THANH(P, BB, [0, 0.5, 0.26], 0.1, mau)
      THANH(P, BB, [0, 0.62, -0.18], 0.08, mau)
      THANH(P, BB, RA, 0.06, mau, 0.17); THANH(P, [0, 0.46, -0.12], RA, 0.06, mau, 0.17)
      THANH(P, FA, [0, 0.54, 0.26], 0.06, mau, 0.17)
      THANH(P, [0, 0.48, 0.27], [0, 0.8, 0.2], 0.06, KL)
      BOX(P, 0.46, 0.05, 0.05, 0, 0.8, 0.2, KL)
      for (const s of [-1, 1]) { BOX(P, 0.09, 0.07, 0.07, s * 0.25, 0.8, 0.2, DEN); BOX(P, 0.04, 0.14, 0.04, s * 0.3, 0.72, 0.2, VANG) } // tay cầm có tua
      BOX(P, 0.2, 0.08, 0.24, 0, 0.66, -0.2, KEM)
      BOX(P, 0.24, 0.2, 0.04, 0, 0.64, 0.31, KEM)                     // tấm biển trước ghi đông
      BAN_DAP(P, 0.24, -0.02)
    },
  },
  {
    ma: 'xe-dap-nhao-lon', ten: 'Xe đạp nhào lộn', nhom: 'xe-dap', rong: 2, dai: 1.4, kieu: 'ngoi', ngoi: [[0, 0.66, -0.2]],
    ve: (P, o) => {
      const mau = mauXe(o), BB = [0, 0.28, 0], RA = [0, 0.25, -0.4], FA = [0, 0.25, 0.44]
      BANH_DAP(P, 0.25, 0.13, 0.44, -0.4, KL, 0.5)
      THANH(P, BB, [0, 0.52, -0.16], 0.08, mau)                       // ống yên ngắn
      THANH(P, [0, 0.5, -0.15], [0, 0.6, 0.3], 0.08, mau)
      THANH(P, BB, [0, 0.5, 0.32], 0.1, mau)
      THANH(P, BB, RA, 0.06, mau, 0.2); THANH(P, [0, 0.5, -0.15], RA, 0.06, mau, 0.2)
      THANH(P, FA, [0, 0.6, 0.31], 0.06, mau, 0.2)
      THANH(P, [0, 0.58, 0.31], [0, 0.72, 0.27], 0.07, KL)
      for (const s of [-1, 1]) { THANH(P, [s * 0.1, 0.72, 0.27], [s * 0.26, 1.02, 0.2], 0.05, KL); BOX(P, 0.16, 0.07, 0.07, s * 0.33, 1.02, 0.2, DEN) } // ghi đông cao chữ U
      BOX(P, 0.4, 0.04, 0.04, 0, 0.9, 0.23, KL)                       // thanh giằng ghi đông
      BOX(P, 0.14, 0.06, 0.24, 0, 0.58, -0.2, YEN)                    // yên thấp, nhỏ
      for (const z of [0.44, -0.4]) BOX(P, 0.46, 0.06, 0.06, 0, 0.25, z, KL) // chốt đứng ở hai trục bánh
      BAN_DAP(P, 0.28, 0)
    },
  },
  {
    ma: 'xe-dap-mot-banh', ten: 'Xe đạp một bánh', nhom: 'xe-dap', rong: 1.6, dai: 0.6, kieu: 'ngoi', ngoi: [[0, 1.18, 0]],
    ve: (P, o) => {
      const mau = mauXe(o)
      LOP(P, 0.3, 0.1, 0, 0.3, 0, 10, 0, KEM, 0.66)
      for (const s of [-1, 1]) THANH(P, [s * 0.09, 0.3, 0], [s * 0.08, 0.72, 0], 0.06, mau) // càng ôm bánh
      BOX(P, 0.24, 0.08, 0.1, 0, 0.74, 0, mau)
      BOX(P, 0.06, 0.32, 0.06, 0, 0.92, 0, KL)                        // cọc yên
      BOX(P, 0.17, 0.07, 0.3, 0, 1.1, 0, YEN); BOX(P, 0.17, 0.07, 0.08, 0, 1.15, 0.17, YEN); BOX(P, 0.17, 0.07, 0.08, 0, 1.15, -0.17, YEN) // yên cong hai đầu
      BOX(P, 0.34, 0.05, 0.05, 0, 0.3, 0, KL)                         // trục bàn đạp
      THANH(P, [0.16, 0.3, 0], [0.16, 0.19, 0.08], 0.04, KL); THANH(P, [-0.16, 0.3, 0], [-0.16, 0.41, -0.08], 0.04, KL)
      BOX(P, 0.12, 0.03, 0.08, 0.23, 0.19, 0.08, DEN); BOX(P, 0.12, 0.03, 0.08, -0.23, 0.41, -0.08, DEN)
    },
  },
  {
    ma: 'xe-dap-banh-to', ten: 'Xe đạp bánh to kiểu cổ', nhom: 'xe-dap', rong: 2, dai: 1.7, kieu: 'ngoi', ngoi: [[0, 1.46, -0.12]],
    ve: (P, o) => {
      const mau = mauXe(o), xs = [[0, 1.36, 0.26], [0, 1.3, -0.12], [0, 0.95, -0.5], [0, 0.4, -0.66]] // xương sống cong từ đỉnh bánh to xuống bánh nhỏ
      LOP(P, 0.62, 0.08, 0, 0.62, 0.3, 10, 0, KEM, 0.84)              // bánh trước rất to
      LOP(P, 0.17, 0.08, 0, 0.17, -0.62, 8, 0, KEM, 0.6)
      for (let i = 0; i < 3; i++) THANH(P, xs[i], xs[i + 1], 0.08, mau)
      THANH(P, xs[3], [0, 0.17, -0.62], 0.06, mau, 0.17)
      THANH(P, [0, 0.62, 0.3], xs[0], 0.06, mau, 0.17)                // càng trước
      THANH(P, xs[0], [0, 1.54, 0.24], 0.05, KL)
      BOX(P, 0.56, 0.05, 0.05, 0, 1.54, 0.24, KL)
      for (const s of [-1, 1]) BOX(P, 0.1, 0.07, 0.07, s * 0.3, 1.54, 0.24, DEN)
      BOX(P, 0.2, 0.07, 0.28, 0, 1.38, -0.12, YEN)
      BOX(P, 0.36, 0.05, 0.05, 0, 0.62, 0.3, KL)                      // trục bàn đạp gắn thẳng vào bánh to
      BOX(P, 0.12, 0.03, 0.08, 0.22, 0.52, 0.34, DEN); BOX(P, 0.12, 0.03, 0.08, -0.22, 0.72, 0.26, DEN)
      BOX(P, 0.14, 0.04, 0.06, 0.08, 0.6, -0.62, KL)                  // bậc trèo lên xe
    },
  },
]

// hai gương chiếu hậu và hai gác chân của xe máy
function GUONG(P, y, z, x = 0.28) { for (const s of [-1, 1]) BOX(P, 0.05, 0.14, 0.03, s * x, y, z, KL) }
function GAC_CHAN(P, y, z, x = 0.2) { for (const s of [-1, 1]) BOX(P, 0.12, 0.03, 0.1, s * x, y, z, DEN) }
const XANH_PIN = '#7ccf8a'

// ═════════ XE MÁY — 12 kiểu (xe điện nhỏ của đợt 1 cũng thuộc nhóm này) ═════════
const XE_MAY = [
  {
    ma: 'xe-so', ten: 'Xe số', nhom: 'xe-may', rong: 2.2, dai: 1.95, kieu: 'ngoi', ngoi: [[0, 0.9, -0.16], [0, 0.9, -0.56]],
    ve: (P, o) => {
      const mau = mauXe(o)
      LOP(P, 0.3, 0.1, 0, 0.3, 0.66, 10, 0, KL, 0.5); LOP(P, 0.3, 0.11, 0, 0.3, -0.62, 10, 0, KL, 0.5)
      THANH(P, [0, 0.3, 0.66], [0, 0.92, 0.46], 0.06, KL, 0.2)        // càng trước
      CHAN_BUN(P, 0.66, 0.3, 0.32, 30, 150, 0.14, mau)
      HONG(P, [[0.42, 0.5], [0.54, 0.86], [0.42, 1.0], [0.28, 0.98], [0.18, 0.5]], 0.52, 0, mau) // yếm chắn chân
      THANH(P, [0, 0.62, 0.34], [0, 0.42, -0.05], 0.14, mau, 0.16)    // xương sống chéo xuống
      BOX(P, 0.26, 0.2, 0.36, 0, 0.36, -0.08, XAM)                    // máy
      HONG(P, [[0.08, 0.52], [0.1, 0.76], [-0.86, 0.82], [-0.94, 0.72], [-0.6, 0.46]], 0.3, 0, mau) // thân sau
      BOX(P, 0.28, 0.08, 0.84, 0, 0.83, -0.36, YEN)                   // yên dài
      BOX(P, 0.24, 0.04, 0.26, 0, 0.83, -0.92, KL)                    // baga
      ONG(P, [-0.2, 0.3, -0.1], [-0.2, 0.36, -0.88], 0.06, KL, 5)     // ống xả
      BOX(P, 0.3, 0.16, 0.18, 0, 1.06, 0.42, mau); BOX(P, 0.16, 0.1, 0.04, 0, 1.06, 0.52, DV) // cụm đầu và đèn
      BOX(P, 0.62, 0.05, 0.05, 0, 1.12, 0.38, DEN)
      GUONG(P, 1.22, 0.38)
      BOX(P, 0.12, 0.06, 0.04, 0, 0.74, -0.96, DO)
      GAC_CHAN(P, 0.3, -0.05)
    },
  },
  {
    ma: 'xe-tay-ga', ten: 'Xe tay ga', nhom: 'xe-may', rong: 2.2, dai: 1.95, kieu: 'ngoi', ngoi: [[0, 0.88, -0.2], [0, 0.98, -0.6]],
    ve: (P, o) => {
      const mau = mauXe(o)
      LOP(P, 0.26, 0.13, 0, 0.26, 0.66, 10, 0, KL, 0.5); LOP(P, 0.26, 0.15, 0, 0.26, -0.6, 10, 0, KL, 0.5)
      THANH(P, [0, 0.26, 0.66], [0, 0.7, 0.5], 0.07, DEN, 0.22)
      CHAN_BUN(P, 0.66, 0.26, 0.28, 20, 150, 0.17, mau)
      HONG(P, [[0.36, 0.56], [0.62, 0.74], [0.56, 0.98], [0.4, 1.08], [0.26, 1.04], [0.22, 0.4]], 0.5, 0, mau) // mặt nạ nhọn
      BOX(P, 0.3, 0.1, 0.05, 0, 0.84, 0.59, DV)
      BOX(P, 0.46, 0.1, 0.5, 0, 0.36, 0.0, DEN)                       // sàn để chân
      HONG(P, [[-0.2, 0.3], [-0.2, 0.74], [-0.98, 0.98], [-1.04, 0.86], [-0.7, 0.56], [-0.5, 0.3]], 0.44, 0, mau) // thân sau vát lên đuôi
      BOX(P, 0.36, 0.1, 0.44, 0, 0.79, -0.2, YEN); BOX(P, 0.34, 0.1, 0.42, 0, 0.9, -0.6, YEN) // yên hai tầng
      THANH(P, [0, 1.06, 0.36], [0, 1.3, 0.28], 0.03, KINH, 0.36)     // kính chắn gió nhỏ
      BOX(P, 0.64, 0.06, 0.06, 0, 1.1, 0.3, DEN)
      GUONG(P, 1.2, 0.3)
      BOX(P, 0.3, 0.06, 0.05, 0, 0.9, -1.02, DO)
      ONG(P, [-0.25, 0.3, -0.3], [-0.25, 0.38, -0.94], 0.07, KL, 5)
    },
  },
  {
    ma: 'xe-tay-ga-tron', ten: 'Xe tay ga dáng tròn', nhom: 'xe-may', rong: 2.1, dai: 1.75, kieu: 'ngoi', ngoi: [[0, 0.9, -0.14], [0, 0.9, -0.5]],
    ve: (P, o) => {
      const mau = mauXe(o)
      LOP(P, 0.2, 0.12, 0, 0.2, 0.62, 8, 0, KEM, 0.6); LOP(P, 0.2, 0.12, 0, 0.2, -0.52, 8, 0, KEM, 0.6)
      BALL(P, 0.24, 0, 0.36, 0.62, mau, 0.42, 0.6, 1.0)               // chắn bùn tròn ôm bánh trước
      THANH(P, [0.1, 0.2, 0.62], [0.1, 0.56, 0.42], 0.05, KL)         // càng một bên
      HONG(P, [[0.3, 0.28], [0.38, 0.6], [0.4, 0.9], [0.32, 1.02], [0.22, 0.98], [0.2, 0.28]], 0.5, 0, mau) // yếm cong
      BOX(P, 0.44, 0.08, 0.5, 0, 0.26, 0.0, mau)                      // sàn
      BALL(P, 0.36, 0, 0.5, -0.5, mau, 0.72, 0.8, 1.15)               // thân sau bầu
      for (const s of [-1, 1]) BALL(P, 0.22, s * 0.2, 0.42, -0.52, mau, 0.6, 0.9, 1.3) // hai má phồng
      BOX(P, 0.3, 0.1, 0.32, 0, 0.83, -0.12, GO[1]); BOX(P, 0.28, 0.09, 0.3, 0, 0.83, -0.5, GO[1]) // hai yên rời
      THANH(P, [0, 0.95, 0.3], [0, 1.08, 0.26], 0.1, mau)
      BOX(P, 0.24, 0.14, 0.2, 0, 1.1, 0.28, mau)
      ONG(P, [0, 1.1, 0.36], [0, 1.1, 0.43], 0.09, DV, 6)             // đèn tròn trên tay lái
      BOX(P, 0.6, 0.05, 0.05, 0, 1.12, 0.24, KL)
      for (const s of [-1, 1]) BOX(P, 0.12, 0.07, 0.07, s * 0.32, 1.12, 0.24, DEN)
      NHOM(P, (Q) => BANH(Q, 0.17, 0.1, 0, 0, 0, DEN, 8), { ry: Math.PI / 2, y: 0.6, z: -0.96 }) // bánh dự phòng sau đuôi
      BOX(P, 0.14, 0.14, 0.04, 0, 0.6, -1.02, KEM)
      BOX(P, 0.1, 0.06, 0.04, 0, 0.84, -0.9, DO)
    },
  },
  {
    ma: 'xe-may-dien', ten: 'Xe máy điện', nhom: 'xe-may', rong: 2.2, dai: 1.9, kieu: 'ngoi', ngoi: [[0, 0.92, -0.3]],
    ve: (P, o) => {
      const mau = mauXe(o)
      LOP(P, 0.3, 0.12, 0, 0.3, 0.64, 10, 0, KEM, 0.8); LOP(P, 0.3, 0.14, 0, 0.3, -0.62, 10, 0, KEM, 0.8) // bánh đĩa kín
      BANH(P, 0.1, 0.22, 0, 0.3, -0.62, XANH_PIN, 6); BANH(P, 0.07, 0.2, 0, 0.3, 0.64, XANH_PIN, 6)     // mô tơ ở trục bánh
      THANH(P, [0, 0.3, 0.64], [0, 0.98, 0.4], 0.07, DEN, 0.24)
      HONG(P, [[0.46, 0.98], [0.3, 1.04], [-0.1, 0.78], [-0.86, 0.86], [-0.92, 0.76], [-0.3, 0.5], [0.16, 0.3], [0.34, 0.5]], 0.3, 0, mau) // thân liền một khối
      BOX(P, 0.34, 0.26, 0.4, 0, 0.48, 0.02, DEN)                     // khối pin
      for (let i = 0; i < 3; i++) BOX(P, 0.36, 0.14, 0.06, 0, 0.48, -0.1 + i * 0.12, XANH_PIN) // ba vạch báo pin
      THANH(P, [0, 0.82, -0.08], [0, 0.9, -0.8], 0.07, YEN, 0.3)      // yên mỏng
      BOX(P, 0.34, 0.05, 0.05, 0, 0.98, 0.48, DV)                     // dải đèn ngang
      THANH(P, [0, 1.0, 0.38], [0, 1.12, 0.34], 0.06, DEN); BOX(P, 0.62, 0.05, 0.05, 0, 1.12, 0.34, DEN)
      BOX(P, 0.3, 0.05, 0.05, 0, 0.82, -0.92, DO)
      THANH(P, [0.13, 0.42, -0.1], [0.13, 0.3, -0.62], 0.07, KL)      // gắp một bên
    },
  },
  {
    ma: 'xe-yen-dai', ten: 'Xe nhỏ yên dài', nhom: 'xe-may', rong: 2, dai: 1.5, kieu: 'ngoi', ngoi: [[0, 0.84, -0.12], [0, 0.84, -0.48]],
    ve: (P, o) => {
      const mau = mauXe(o)
      LOP(P, 0.23, 0.17, 0, 0.23, 0.52, 8, 0, KL, 0.5); LOP(P, 0.23, 0.17, 0, 0.23, -0.5, 8, 0, KL, 0.5) // bánh nhỏ, lốp béo
      for (const s of [-1, 1]) THANH(P, [s * 0.13, 0.23, 0.52], [s * 0.13, 0.9, 0.34], 0.05, KL)
      CHAN_BUN(P, 0.52, 0.23, 0.26, 40, 140, 0.2, KL)
      BOX(P, 0.2, 0.08, 0.86, 0, 0.5, -0.02, mau)                     // khung ngang thấp
      BOX(P, 0.24, 0.24, 0.3, 0, 0.36, 0.02, XAM)                     // máy
      BALL(P, 0.2, 0, 0.7, 0.16, mau, 0.75, 0.7, 1.1)                 // bình xăng tròn
      BOX(P, 0.3, 0.12, 0.78, 0, 0.72, -0.36, YEN)                    // yên dài phẳng
      for (const s of [-1, 1]) THANH(P, [s * 0.15, 0.23, -0.5], [s * 0.15, 0.64, -0.6], 0.05, KL) // giảm xóc sau
      CHAN_BUN(P, -0.5, 0.23, 0.26, 60, 170, 0.2, KL)
      BOX(P, 0.3, 0.05, 0.05, 0, 0.9, 0.34, KL)
      for (const s of [-1, 1]) { THANH(P, [s * 0.1, 0.9, 0.34], [s * 0.26, 1.18, 0.2], 0.05, KL); BOX(P, 0.14, 0.06, 0.06, s * 0.31, 1.18, 0.2, DEN) } // ghi đông cao
      ONG(P, [0, 0.98, 0.38], [0, 0.98, 0.46], 0.1, DV, 6)            // đèn tròn
      ONG(P, [-0.2, 0.34, 0.1], [-0.2, 0.52, -0.68], 0.06, KL, 5)     // ống xả hếch
      BOX(P, 0.1, 0.07, 0.04, 0, 0.68, -0.77, DO)
    },
  },
  {
    ma: 'xe-may-dia-hinh', ten: 'Xe máy địa hình', nhom: 'xe-may', rong: 2.3, dai: 2.1, kieu: 'ngoi', ngoi: [[0, 1.06, -0.2]],
    ve: (P, o) => {
      const mau = mauXe(o)
      LOP(P, 0.38, 0.13, 0, 0.38, 0.72, 10, 0, KL, 0.36); LOP(P, 0.36, 0.16, 0, 0.36, -0.66, 10, 0, KL, 0.36)
      for (const s of [-1, 1]) THANH(P, [s * 0.12, 0.38, 0.72], [s * 0.12, 1.14, 0.4], 0.06, KL) // phuộc dài
      HONG(P, [[0.98, 0.84], [1.0, 0.9], [0.5, 0.98], [0.36, 0.9]], 0.2, 0, mau)            // chắn bùn trước cao như cái mỏ
      BOX(P, 0.26, 0.24, 0.05, 0, 1.12, 0.46, KEM)                    // biển số trước
      BOX(P, 0.7, 0.05, 0.05, 0, 1.22, 0.38, DEN)
      HONG(P, [[0.36, 0.72], [0.36, 1.04], [0.14, 1.1], [-0.04, 0.98], [0.0, 0.7]], 0.3, 0, mau) // bình xăng
      THANH(P, [0, 1.0, 0.0], [0, 0.96, -0.7], 0.08, YEN, 0.22)       // yên dài mỏng
      HONG(P, [[-0.3, 0.84], [-0.3, 0.94], [-1.04, 1.04], [-1.06, 0.98]], 0.22, 0, mau)     // đuôi hếch
      for (const s of [-1, 1]) BOX(P, 0.04, 0.2, 0.3, s * 0.14, 0.82, -0.44, KEM)           // ốp số hai bên
      BOX(P, 0.24, 0.3, 0.36, 0, 0.56, 0.06, XAM)                     // máy đặt cao
      THANH(P, [0, 0.9, 0.34], [0, 0.42, 0.3], 0.07, DEN); THANH(P, [0, 0.42, 0.3], [0, 0.4, -0.16], 0.07, DEN)
      THANH(P, [0, 0.44, -0.14], [0, 0.36, -0.66], 0.07, KL, 0.26)    // gắp sau
      THANH(P, [0, 0.9, -0.3], [0, 0.46, -0.2], 0.06, DEN)
      ONG(P, [-0.16, 0.6, -0.1], [-0.16, 0.92, -0.84], 0.07, KL, 5)   // ống xả vắt cao
      GAC_CHAN(P, 0.4, -0.08)
    },
  },
  {
    ma: 'xe-ba-banh-cho-hang', ten: 'Xe ba bánh chở hàng', nhom: 'xe-may', rong: 2.7, dai: 2.5, kieu: 'ngoi', ngoi: [[0, 0.95, -0.7]],
    ve: (P, o) => {
      const mau = mauXe(o)
      for (const s of [-1, 1]) LOP(P, 0.28, 0.14, s * 0.62, 0.28, 0.6, 8, s)  // hai bánh trước
      LOP(P, 0.3, 0.14, 0, 0.3, -0.92, 10, 0)
      BOX(P, 1.0, 0.08, 1.1, 0, 0.42, 0.62, toi(mau))                 // thùng hàng nằm phía trước
      for (const z of [1.14, 0.1]) BOX(P, 1.0, 0.44, 0.07, 0, 0.68, z, mau)
      for (const s of [-1, 1]) BOX(P, 0.07, 0.44, 1.1, s * 0.47, 0.68, 0.62, mau)
      BOX(P, 0.4, 0.34, 0.4, -0.2, 0.74, 0.82, GO[2]); BOX(P, 0.36, 0.28, 0.36, 0.22, 0.7, 0.4, KEM) // hàng trong thùng
      for (const s of [-1, 1]) BOX(P, 0.12, 0.1, 0.04, s * 0.34, 0.6, 1.19, DV)
      BOX(P, 0.2, 0.12, 1.0, 0, 0.44, -0.4, XAM)
      HONG(P, [[-0.38, 0.5], [-0.36, 0.8], [-1.14, 0.86], [-1.2, 0.74], [-0.9, 0.5]], 0.3, 0, mau) // thân dưới yên
      BOX(P, 0.3, 0.1, 0.56, 0, 0.87, -0.7, YEN)
      for (const s of [-1, 1]) THANH(P, [s * 0.3, 0.9, 0.08], [s * 0.3, 1.16, -0.12], 0.05, KL)
      BOX(P, 0.8, 0.06, 0.06, 0, 1.16, -0.12, DEN)                    // tay lái ngang sau thùng
      ONG(P, [-0.2, 0.32, -0.5], [-0.2, 0.36, -1.16], 0.06, KL, 5)
      CHAN_BUN(P, -0.92, 0.3, 0.32, 40, 170, 0.18, mau)
      BOX(P, 0.12, 0.06, 0.04, 0, 0.78, -1.2, DO)
    },
  },
  {
    ma: 'xe-thung-ben', ten: 'Xe máy có thùng bên', nhom: 'xe-may', rong: 2.6, dai: 2.0, kieu: 'ngoi', ngoi: [[0.3, 0.92, -0.3], [-0.52, 0.5, -0.2]],
    ve: (P, o) => {
      const mau = mauXe(o), X = 0.3, T = -0.52
      LOP(P, 0.3, 0.12, X, 0.3, 0.66, 10, 1, KL, 0.5); LOP(P, 0.3, 0.13, X, 0.3, -0.62, 10, 1, KL, 0.5)
      for (const s of [-1, 1]) THANH(P, [X + s * 0.11, 0.3, 0.66], [X + s * 0.11, 1.0, 0.42], 0.05, KL)
      ONG(P, [X, 0.94, 0.5], [X, 0.94, 0.58], 0.11, DV, 5)            // đèn tròn
      BOX(P, 0.66, 0.05, 0.05, X, 1.1, 0.38, DEN)
      BALL(P, 0.22, X, 0.8, 0.14, mau, 0.7, 0.62, 1.2)                // bình xăng
      BOX(P, 0.26, 0.3, 0.4, X, 0.46, 0.04, XAM)                      // máy
      BOX(P, 0.3, 0.1, 0.62, X, 0.84, -0.4, YEN)
      NHOM(P, (Q) => CHAN_BUN(Q, -0.62, 0.3, 0.32, 40, 170, 0.16, mau), { x: X })
      ONG(P, [X + 0.2, 0.3, 0.0], [X + 0.2, 0.34, -0.9], 0.06, KL, 5)
      HONG(P, [[0.72, 0.42], [0.62, 0.62], [0.2, 0.72], [-0.6, 0.72], [-0.7, 0.4], [-0.5, 0.26], [0.5, 0.26]], 0.56, T, mau) // thùng bên hình viên đạn
      BOX(P, 0.42, 0.06, 0.5, T, 0.73, -0.24, DEN)                    // khoang ngồi
      THANH(P, [T, 0.72, 0.16], [T, 0.94, 0.08], 0.03, KINH, 0.44)    // kính chắn nhỏ
      BOX(P, 0.44, 0.24, 0.08, T, 0.86, -0.54, YEN)                   // tựa lưng
      LOP(P, 0.24, 0.12, -0.88, 0.24, -0.2, 8, -1)                    // bánh của thùng
      NHOM(P, (Q) => CHAN_BUN(Q, -0.2, 0.24, 0.26, 30, 150, 0.14, mau), { x: -0.88 })
      BOX(P, 0.5, 0.06, 0.06, -0.06, 0.4, 0.1, KL)                    // thanh nối thùng với xe
    },
  },
  {
    ma: 'xe-giao-hang', ten: 'Xe giao hàng', nhom: 'xe-may', rong: 2.2, dai: 1.95, kieu: 'ngoi', ngoi: [[0, 0.88, -0.12]],
    ve: (P, o) => {
      const mau = mauXe(o)
      LOP(P, 0.27, 0.13, 0, 0.27, 0.66, 10, 0, KL, 0.5); LOP(P, 0.27, 0.14, 0, 0.27, -0.62, 10, 0, KL, 0.5)
      THANH(P, [0, 0.27, 0.66], [0, 0.8, 0.46], 0.07, DEN, 0.22)
      CHAN_BUN(P, 0.66, 0.27, 0.29, 20, 150, 0.17, mau)
      HONG(P, [[0.4, 0.5], [0.5, 0.86], [0.42, 1.02], [0.3, 1.0], [0.24, 0.5]], 0.5, 0, mau) // yếm
      BOX(P, 0.2, 0.12, 0.05, 0, 0.86, 0.49, DV)
      BOX(P, 0.46, 0.1, 0.46, 0, 0.38, 0.06, DEN)                     // sàn
      HONG(P, [[-0.16, 0.32], [-0.16, 0.74], [-0.92, 0.74], [-0.96, 0.6], [-0.62, 0.32]], 0.42, 0, mau) // thân sau
      BOX(P, 0.34, 0.1, 0.42, 0, 0.79, -0.14, YEN)                    // yên ngắn một người
      BOX(P, 0.56, 0.52, 0.54, 0, 1.02, -0.68, KEM)                   // thùng giao hàng to
      BOX(P, 0.58, 0.14, 0.56, 0, 1.0, -0.68, mau)                    // đai màu quanh thùng
      BOX(P, 0.6, 0.08, 0.58, 0, 1.3, -0.68, toi(mau))                // nắp
      THANH(P, [0, 1.04, 0.4], [0, 1.46, 0.26], 0.03, KINH, 0.44)     // kính chắn gió cao
      BOX(P, 0.64, 0.06, 0.06, 0, 1.08, 0.32, DEN)
      GUONG(P, 1.18, 0.32, 0.3)
      for (const s of [-1, 1]) BOX(P, 0.1, 0.26, 0.34, s * 0.26, 0.56, -0.62, toi(mau)) // túi hai bên
      BOX(P, 0.2, 0.06, 0.04, 0, 0.66, -0.97, DO)
      ONG(P, [-0.33, 0.3, -0.3], [-0.33, 0.34, -0.96], 0.06, KL, 5)
    },
  },
  {
    ma: 'xe-dang-dai', ten: 'Xe dáng dài', nhom: 'xe-may', rong: 2.5, dai: 2.35, kieu: 'ngoi', ngoi: [[0, 0.7, -0.3], [0, 0.82, -0.64]],
    ve: (P, o) => {
      const mau = mauXe(o)
      LOP(P, 0.32, 0.12, 0, 0.32, 0.98, 8, 0, KL, 0.5); LOP(P, 0.3, 0.24, 0, 0.3, -0.72, 10, 0, KL, 0.5) // bánh trước mảnh, bánh sau béo
      CHAN_BUN(P, 0.98, 0.32, 0.34, 50, 150, 0.18, mau, 2)
      for (const s of [-1, 1]) THANH(P, [s * 0.12, 0.32, 0.98], [s * 0.12, 0.98, 0.42], 0.05, KL)      // càng duỗi dài
      ONG(P, [0, 0.86, 0.58], [0, 0.86, 0.68], 0.11, DV, 5)
      for (const s of [-1, 1]) { THANH(P, [s * 0.12, 0.98, 0.42], [s * 0.3, 1.34, 0.2], 0.05, KL); BOX(P, 0.14, 0.06, 0.06, s * 0.36, 1.34, 0.2, DEN) } // ghi đông cao hai sừng
      BALL(P, 0.3, 0, 0.8, 0.1, mau, 0.6, 0.56, 1.3)                  // bình xăng giọt nước
      BOX(P, 0.12, 0.1, 1.3, 0, 0.42, -0.1, DEN)                      // khung thấp dài
      THANH(P, [0, 0.9, 0.4], [0, 0.42, 0.5], 0.08, DEN)
      BOX(P, 0.34, 0.34, 0.5, 0, 0.5, 0.06, XAM)                      // máy to
      BOX(P, 0.4, 0.14, 0.44, 0, 0.6, -0.32, YEN); BOX(P, 0.32, 0.12, 0.3, 0, 0.73, -0.66, YEN)
      for (const s of [-1, 1]) THANH(P, [s * 0.14, 0.6, -0.76], [s * 0.14, 1.18, -0.9], 0.04, KL)
      BOX(P, 0.26, 0.26, 0.07, 0, 1.02, -0.84, YEN)                   // tựa lưng
      CHAN_BUN(P, -0.72, 0.3, 0.33, 50, 175, 0.28, mau)
      ONG(P, [-0.24, 0.32, 0.1], [-0.24, 0.38, -1.02], 0.07, KL, 5)   // ống xả dài
      BOX(P, 0.12, 0.06, 0.04, 0, 0.5, -1.07, DO)
    },
  },
  {
    ma: 'xe-dien-co-mai', ten: 'Xe điện ba bánh có mái', nhom: 'xe-may', rong: 2.7, dai: 2.3, kieu: 'ngoi', ngoi: [[0, 0.76, 0.2], [-0.3, 0.76, -0.62], [0.3, 0.76, -0.62]],
    ve: (P, o) => {
      const mau = mauXe(o)
      LOP(P, 0.25, 0.13, 0, 0.25, 0.92, 8, 0)
      for (const s of [-1, 1]) LOP(P, 0.25, 0.14, s * 0.56, 0.25, -0.7, 8, s)
      THANH(P, [0, 0.25, 0.92], [0, 0.92, 0.72], 0.07, DEN, 0.2)
      HONG(P, [[0.56, 0.52], [1.0, 0.56], [0.94, 0.86], [0.74, 1.0], [0.56, 1.0]], 0.7, 0, mau) // mũi xe
      BOX(P, 0.24, 0.1, 0.05, 0, 0.74, 0.96, DV)
      BOX(P, 1.2, 0.1, 1.7, 0, 0.36, -0.1, toi(mau))                  // sàn
      for (const s of [-1, 1]) BOX(P, 0.06, 0.34, 0.8, s * 0.6, 0.58, -0.6, mau)
      BOX(P, 1.2, 0.34, 0.06, 0, 0.58, -0.98, mau)
      BOX(P, 0.4, 0.1, 0.36, 0, 0.67, 0.2, YEN); BOX(P, 0.4, 0.3, 0.07, 0, 0.87, 0.0, YEN) // ghế lái
      BOX(P, 0.36, 0.26, 0.3, 0, 0.5, 0.2, XAM)
      BOX(P, 1.1, 0.34, 0.36, 0, 0.55, -0.66, YEN); BOX(P, 1.1, 0.34, 0.07, 0, 0.9, -0.88, YEN) // băng ghế sau
      for (const s of [-1, 1]) for (const z of [0.56, -0.96]) THANH(P, [s * 0.58, 0.4, z], [s * 0.58, 2.06, z], 0.05, KL) // bốn cột
      BOX(P, 1.34, 0.08, 1.8, 0, 2.1, -0.18, mau)                     // mái
      THANH(P, [0, 1.0, 0.62], [0, 2.04, 0.56], 0.03, KINH, 1.1)      // kính trước
      BOX(P, 0.56, 0.05, 0.05, 0, 0.98, 0.7, DEN)
      BOX(P, 1.0, 0.06, 0.04, 0, 0.5, -1.02, DO)
    },
  },
  {
    ma: 'xe-may-mini', ten: 'Xe máy mini', nhom: 'xe-may', rong: 1.8, dai: 1.1, kieu: 'ngoi', ngoi: [[0, 0.52, -0.2]],
    ve: (P, o) => {
      const mau = mauXe(o)
      LOP(P, 0.15, 0.12, 0, 0.15, 0.36, 8, 0, KL, 0.5); LOP(P, 0.15, 0.14, 0, 0.15, -0.34, 8, 0, KL, 0.5)
      HONG(P, [[0.5, 0.4], [0.44, 0.52], [0.26, 0.62], [0.1, 0.5], [-0.14, 0.42], [-0.2, 0.2], [0.2, 0.16]], 0.24, 0, mau) // quây gió liền thân
      THANH(P, [0, 0.56, 0.4], [0, 0.7, 0.28], 0.03, KINH, 0.2)       // kính chắn nhỏ
      HONG(P, [[-0.1, 0.38], [-0.12, 0.48], [-0.56, 0.6], [-0.6, 0.52], [-0.3, 0.36]], 0.2, 0, mau) // đuôi hếch
      THANH(P, [0, 0.48, -0.08], [0, 0.55, -0.34], 0.05, YEN, 0.2)
      BOX(P, 0.44, 0.05, 0.05, 0, 0.56, 0.24, DEN)
      THANH(P, [0, 0.15, 0.36], [0, 0.5, 0.26], 0.05, KL, 0.2)
      BOX(P, 0.26, 0.12, 0.14, 0, 0.36, 0.14, KEM)                    // tem tròn hai bên quây
      ONG(P, [-0.14, 0.2, -0.1], [-0.14, 0.3, -0.52], 0.05, KL, 5)
      BOX(P, 0.1, 0.04, 0.03, 0, 0.56, -0.6, DO)
      GAC_CHAN(P, 0.2, -0.12, 0.17)
      BOX(P, 0.12, 0.06, 0.04, 0, 0.44, 0.48, DV)
    },
  },
]

// ca bin xe tải đầu bằng: lưng ca bin ở z = zs, mũi ở zs + 1.3 (có kính, đèn, cản trước)
function CA_BIN(P, mau, zs, w = 1.8, h = 2.0) {
  const zm = zs + 1.3
  HONG(P, [[zs, 0.42], [zs, h], [zm - 0.5, h], [zm - 0.1, h - 0.7], [zm, h - 1.1], [zm, 0.42]], w, 0, mau)
  BOX(P, w + 0.04, 0.5, 0.6, 0, h - 0.42, zs + 0.46, KINH)
  THANH(P, [0, h - 0.66, zm - 0.1], [0, h - 0.08, zm - 0.46], 0.05, KINH, w - 0.3)
  for (const s of [-1, 1]) BOX(P, 0.3, 0.18, 0.06, s * (w / 2 - 0.3), 0.72, zm, DV)
  BOX(P, w + 0.06, 0.16, 0.12, 0, 0.44, zm, KL)
}
const BON_BANH_TAI = (P, zt, zs, r = 0.4) => { for (const s of [-1, 1]) for (const z of [zt, zs]) LOP(P, r, 0.3, s * 0.8, r, z, 8, s) }
const DEN_UU_TIEN = '#4fc3f7'

// ═════════ XE CÔNG VIỆC — 8 kiểu ═════════
const CONG_VIEC = [
  {
    ma: 'xe-cuu-hoa', ten: 'Xe cứu hoả', nhom: 'cong-viec', rong: 4.2, dai: 4.4, kieu: 'ngoi', ngoi: [[0.42, 0.75, 1.4], [-0.42, 0.75, 1.4]],
    ve: (P, o) => {
      const mau = o.mau || DO // mặc định đỏ cho dễ nhận, game vẫn đổi được bằng o.mau
      BON_BANH_TAI(P, 1.5, -1.3)
      CA_BIN(P, mau, 0.95)
      BOX(P, 1.8, 1.3, 3.1, 0, 1.07, -0.6, mau)                       // thân sau
      BOX(P, 1.84, 0.2, 4.3, 0, 0.9, 0.02, KEM)                       // sọc trắng suốt thân
      BOX(P, 1.86, 0.44, 1.7, 0, 1.36, -0.8, XAM)                     // cửa cuốn khoang đồ
      BOX(P, 0.9, 0.12, 0.3, 0, 2.06, 1.45, DEN_UU_TIEN)              // đèn ưu tiên
      BOX(P, 0.7, 0.2, 0.7, 0, 1.82, -1.5, XAM)                       // mâm xoay thang
      for (const s of [-1, 1]) THANH(P, [s * 0.26, 1.98, -1.7], [s * 0.26, 2.4, 1.9], 0.07, KL) // thang nằm trên nóc
      for (const t of [0.12, 0.37, 0.62, 0.87]) BOX(P, 0.5, 0.05, 0.07, 0, 1.98 + 0.42 * t, -1.7 + 3.6 * t, KL)
      BOX(P, 1.84, 0.14, 0.1, 0, 0.5, -2.14, KL)
    },
  },
  {
    ma: 'xe-cuu-thuong', ten: 'Xe cứu thương', nhom: 'cong-viec', rong: 3.8, dai: 4.0, kieu: 'ngoi', ngoi: [[0.42, 0.72, 0.5], [-0.42, 0.72, 0.5], [0.42, 0.72, -1.0], [-0.42, 0.72, -1.0]],
    ve: (P, o) => {
      const mau = o.mau || KEM // mặc định trắng kem cho dễ nhận
      for (const s of [-1, 1]) for (const z of [1.3, -1.25]) LOP(P, 0.38, 0.28, s * 0.8, 0.38, z, 8, s)
      HONG(P, [[-2, 0.42], [-2, 2.1], [0.95, 2.1], [1.45, 1.45], [1.9, 1.3], [2.0, 0.9], [2.0, 0.42]], 1.8, 0, mau)
      THANH(P, [0, 1.5, 1.43], [0, 2.02, 1.03], 0.05, KINH, 1.5)      // kính lái
      BOX(P, 1.84, 0.46, 0.6, 0, 1.74, 0.5, KINH)                     // cửa sổ hai bên
      BOX(P, 1.84, 0.2, 3.9, 0, 1.08, -0.02, DO)                      // sọc đỏ
      HONG(P, [[0, -0.2], [0.22, 0.02], [0.22, 0.14], [0.11, 0.22], [0, 0.12], [-0.11, 0.22], [-0.22, 0.14], [-0.22, 0.02]].map(([z, y]) => [z - 0.9, y + 1.62]), 1.86, 0, DO) // trái tim hai bên thùng
      BOX(P, 1.0, 0.14, 0.3, 0, 2.17, 0.5, DEN_UU_TIEN)
      BOX(P, 1.2, 0.4, 0.05, 0, 1.72, -2.0, KINH)                     // kính cửa sau
      for (const s of [-1, 1]) {
        BOX(P, 0.3, 0.16, 0.06, s * 0.55, 0.9, 2.0, DV)
        BOX(P, 0.14, 0.24, 0.05, s * 0.75, 0.72, -2.0, DO)
        BOX(P, 0.1, 0.24, 0.12, s * 0.98, 1.6, 1.05, DEN)            // gương
      }
      BOX(P, 1.86, 0.16, 0.12, 0, 0.44, 2.0, KL)
      BOX(P, 1.5, 0.08, 0.3, 0, 0.42, -2.1, KL)                       // bậc lên cửa sau
    },
  },
  {
    ma: 'xe-rac', ten: 'Xe rác', nhom: 'cong-viec', rong: 4.6, dai: 4.9, kieu: 'ngoi', ngoi: [[0.42, 0.75, 1.4], [-0.42, 0.75, 1.4]],
    ve: (P, o) => {
      const mau = mauXe(o), LA = '#7ccf8a'
      BON_BANH_TAI(P, 1.5, -1.3)
      CA_BIN(P, mau, 0.95)
      BOX(P, 1.5, 0.2, 3.2, 0, 0.5, -0.7, XAM)                        // khung gầm
      HONG(P, [[-2.2, 0.9], [-2.0, 2.2], [-1.4, 2.3], [0.8, 2.3], [0.8, 0.6], [-1.6, 0.6]], 1.8, 0, mau) // thùng ép rác
      for (const z of [0.3, -0.5, -1.3]) BOX(P, 1.86, 1.66, 0.1, 0, 1.45, z, toi(mau)) // gân thùng
      HONG(P, [[-2.2, 0.9], [-2.0, 2.2], [-2.5, 1.9], [-2.62, 1.0]], 1.7, 0, XAM)      // cửa nạp rác phía sau
      BOX(P, 0.5, 0.56, 0.4, 0.4, 0.3, -2.95, LA); BOX(P, 0.56, 0.07, 0.46, 0.4, 0.62, -2.95, toi(LA)) // thùng rác nhỏ chờ đổ
      BOX(P, 0.3, 0.12, 0.3, 0, 2.06, 1.45, CAM)                      // đèn quay
      BOX(P, 1.7, 0.1, 0.1, 0, 0.5, -2.5, KL)
    },
  },
  {
    ma: 'xe-may-keo', ten: 'Máy kéo nông trại', nhom: 'cong-viec', rong: 3.4, dai: 3.0, kieu: 'ngoi', ngoi: [[0, 1.3, -0.55]],
    ve: (P, o) => {
      const mau = mauXe(o)
      for (const s of [-1, 1]) { LOP(P, 0.62, 0.36, s * 0.72, 0.62, -0.6, 10, s, VANG, 0.5); LOP(P, 0.3, 0.2, s * 0.6, 0.3, 1.15, 8, s, VANG, 0.5) } // bánh sau rất to
      BOX(P, 1.2, 0.1, 0.1, 0, 0.3, 1.15, DEN)                        // trục trước
      HONG(P, [[0.05, 0.6], [0.05, 1.36], [1.5, 1.24], [1.62, 0.6]], 0.74, 0, mau)     // nắp máy
      BOX(P, 0.6, 0.44, 0.05, 0, 0.94, 1.6, DEN)                      // lưới tản nhiệt
      BOX(P, 0.66, 0.1, 0.06, 0, 1.22, 1.53, DV)                      // đèn
      ONG(P, [0.22, 1.3, 1.0], [0.22, 1.95, 1.0], 0.05, DEN, 5)       // ống khói
      BOX(P, 0.9, 0.56, 1.3, 0, 0.9, -0.55, mau)                      // thân sau
      for (const s of [-1, 1]) BOX(P, 0.5, 0.08, 1.2, s * 0.72, 1.3, -0.6, mau)        // chắn bùn phẳng trên bánh to
      BOX(P, 0.5, 0.12, 0.46, 0, 1.24, -0.6, YEN); BOX(P, 0.5, 0.4, 0.08, 0, 1.46, -0.86, YEN)
      THANH(P, [0, 1.3, 0.05], [0, 1.62, -0.12], 0.05, DEN); BOX(P, 0.36, 0.06, 0.06, 0, 1.64, -0.14, DEN) // vô lăng
      for (const s of [-1, 1]) for (const z of [0.05, -1.1]) THANH(P, [s * 0.44, 1.2, z], [s * 0.44, 2.62, z], 0.05, DEN) // bốn cột mái
      BOX(P, 1.1, 0.08, 1.4, 0, 2.66, -0.52, mau)                     // mái che
    },
  },
  {
    ma: 'xe-tai-nho', ten: 'Xe tải nhỏ', nhom: 'cong-viec', rong: 4, dai: 4.3, kieu: 'ngoi', ngoi: [[0.42, 0.75, 1.3], [-0.42, 0.75, 1.3]],
    ve: (P, o) => {
      const mau = mauXe(o)
      BON_BANH_TAI(P, 1.4, -1.25, 0.38)
      CA_BIN(P, mau, 0.85)
      BOX(P, 1.5, 0.2, 3.0, 0, 0.5, -0.65, XAM)
      BOX(P, 1.86, 0.12, 2.9, 0, 0.72, -0.65, toi(mau))               // sàn thùng
      for (const s of [-1, 1]) BOX(P, 0.08, 0.4, 2.9, s * 0.89, 0.98, -0.65, GO[2])    // thành gỗ
      BOX(P, 1.86, 0.4, 0.08, 0, 0.98, -2.06, GO[2])
      NHOM(P, (Q) => HONG(Q, [[-0.86, 1.0], [-0.86, 1.8], [-0.5, 2.2], [0.5, 2.2], [0.86, 1.8], [0.86, 1.0]], 2.7, 0, KEM), { ry: Math.PI / 2, z: -0.65 }) // mui bạt vòm
      BOX(P, 1.3, 0.8, 0.04, 0, 1.6, -2.01, toi(KEM, 0.6))            // cửa bạt phía sau
      for (const s of [-1, 1]) BOX(P, 0.14, 0.2, 0.05, s * 0.7, 0.6, -2.12, DO)
    },
  },
  {
    ma: 'xe-cau', ten: 'Xe cẩu', nhom: 'cong-viec', rong: 5.2, dai: 4.5, kieu: 'ngoi', ngoi: [[0.42, 0.75, 1.4], [-0.42, 0.75, 1.4]],
    ve: (P, o) => {
      const mau = mauXe(o)
      BON_BANH_TAI(P, 1.5, -1.3)
      CA_BIN(P, mau, 0.95)
      BOX(P, 1.8, 0.34, 3.2, 0, 0.72, -0.65, XAM)                     // sàn xe
      BOX(P, 1.1, 0.8, 1.0, 0, 1.29, -1.2, mau)                       // buồng cẩu
      BOX(P, 1.14, 0.36, 0.5, 0, 1.4, -1.0, KINH)
      BOX(P, 1.4, 0.5, 0.5, 0, 1.14, -2.0, DEN)                       // đối trọng
      THANH(P, [0, 1.6, -1.5], [0, 3.1, 2.3], 0.24, mau)              // cần cẩu
      THANH(P, [0, 3.1, 2.3], [0, 3.45, 3.1], 0.14, KL)               // đoạn nối dài
      THANH(P, [0, 1.3, -0.5], [0, 2.05, -0.3], 0.1, KL)              // ống nâng cần
      THANH(P, [0, 3.45, 3.1], [0, 2.3, 3.1], 0.03, DEN)              // cáp
      BOX(P, 0.2, 0.2, 0.14, 0, 2.2, 3.1, VANG); BOX(P, 0.06, 0.2, 0.06, 0, 2.02, 3.1, DEN) // khối móc và móc
      BOX(P, 2.2, 0.14, 0.2, 0, 0.5, -0.2, DEN)                       // chân chống
      for (const s of [-1, 1]) BOX(P, 0.3, 0.5, 0.3, s * 1.1, 0.25, -0.2, VANG)
    },
  },
  {
    ma: 'xe-bon-tuoi', ten: 'Xe bồn tưới cây', nhom: 'cong-viec', rong: 4.2, dai: 4.6, kieu: 'ngoi', ngoi: [[0.42, 0.75, 1.4], [-0.42, 0.75, 1.4]],
    ve: (P, o) => {
      const mau = mauXe(o)
      BON_BANH_TAI(P, 1.5, -1.3)
      CA_BIN(P, mau, 0.95)
      BOX(P, 1.5, 0.3, 3.1, 0, 0.62, -0.62, XAM)                      // giá đỡ bồn
      ONG(P, [0, 1.5, -2.1], [0, 1.5, 0.85], 0.8, KEM, 8)             // bồn nước nằm
      ONG(P, [0, 1.5, -0.75], [0, 1.5, -0.5], 0.83, mau, 8)           // đai màu
      ONG(P, [0, 2.26, -0.62], [0, 2.4, -0.62], 0.24, KL, 6)          // nắp bồn
      BOX(P, 2.3, 0.07, 0.07, 0, 0.5, -2.3, KL)                       // giàn phun phía sau
      for (const x of [-1.0, 0, 1.0]) THANH(P, [x, 0.5, -2.3], [x * 1.25, 0.04, -2.75], 0.07, MAU.nuoc[0]) // tia nước
    },
  },
  {
    ma: 'xe-dua-thu', ten: 'Xe đưa thư', nhom: 'cong-viec', rong: 3, dai: 3.0, kieu: 'ngoi', ngoi: [[0.36, 0.55, 0.3], [-0.36, 0.55, 0.3]],
    ve: (P, o) => {
      const mau = mauXe(o)
      for (const s of [-1, 1]) for (const z of [0.95, -0.95]) LOP(P, 0.32, 0.24, s * 0.7, 0.32, z, 8, s)
      HONG(P, [[-1.5, 0.4], [-1.5, 1.8], [0.7, 1.8], [1.15, 1.25], [1.5, 1.1], [1.5, 0.4]], 1.6, 0, mau)
      BOX(P, 1.64, 0.44, 0.6, 0, 1.5, 0.3, KINH)                      // cửa sổ hai bên
      THANH(P, [0, 1.3, 1.12], [0, 1.74, 0.76], 0.05, KINH, 1.3)      // kính lái
      BOX(P, 1.63, 0.44, 0.66, 0, 1.1, -0.75, KEM)                    // phong bì hai bên thùng
      HONG(P, [[-1.08, 1.32], [-0.42, 1.32], [-0.75, 1.04]], 1.66, 0, DO)              // nắp phong bì
      BOX(P, 0.3, 0.06, 0.9, 0, 1.82, -0.5, toi(mau))
      BOX(P, 0.08, 0.5, 0.8, 0, 2.08, -0.5, KEM)                      // phong bì to dựng trên nóc
      HONG(P, [[-0.9, 2.33], [-0.1, 2.33], [-0.5, 2.03]], 0.1, 0, DO)
      for (const s of [-1, 1]) {
        BOX(P, 0.26, 0.16, 0.06, s * 0.5, 0.82, 1.5, DV)
        BOX(P, 0.14, 0.22, 0.05, s * 0.6, 0.8, -1.5, DO)
        BOX(P, 0.1, 0.16, 0.1, s * 0.86, 1.36, 0.78, mau)             // gương
      }
      BOX(P, 1.66, 0.14, 0.1, 0, 0.42, 1.48, KEM); BOX(P, 1.66, 0.14, 0.1, 0, 0.42, -1.48, KEM)
    },
  },
]

// ═════════ BỐN BÁNH (và xe có thùng) ═════════
const BON_BANH = [
  {
    ma: 'xe-o-to-con', ten: 'Ô tô con', nhom: 'bon-banh', rong: 3, dai: 3.4, kieu: 'ngoi', ngoi: [[0.36, 0.28, -0.05], [-0.36, 0.28, -0.05], [0.36, 0.28, -0.78], [-0.36, 0.28, -0.78]],
    ve: (P, o) => {
      const mau = mauXe(o)
      for (const s of [-1, 1]) for (const z of [1.05, -1.05]) LOP(P, 0.36, 0.26, s * 0.74, 0.36, z, 8, s)
      HONG(P, [[-1.7, 0.5], [-1.66, 0.82], [-1.48, 0.95], [1.0, 0.95], [1.45, 0.86], [1.66, 0.7], [1.7, 0.48], [1.6, 0.3], [-1.6, 0.3]], 1.64, 0, mau) // thân tròn ngắn
      HONG(P, [[-1.3, 0.95], [-1.08, 1.38], [-0.78, 1.52], [0.25, 1.52], [0.62, 1.38], [0.98, 0.95]], 1.46, 0, mau) // khoang ngồi vòm
      BOX(P, 1.49, 0.32, 0.6, 0, 1.2, 0.2, KINH); BOX(P, 1.49, 0.32, 0.6, 0, 1.2, -0.6, KINH) // cửa sổ hai bên
      THANH(P, [0, 1.0, 0.955], [0, 1.36, 0.655], 0.05, KINH, 1.26)   // kính lái
      THANH(P, [0, 1.0, -1.29], [0, 1.34, -1.115], 0.05, KINH, 1.26)  // kính sau
      for (const s of [-1, 1]) {
        ONG(P, [s * 0.5, 0.68, 1.6], [s * 0.5, 0.68, 1.72], 0.15, DV, 6) // đèn tròn
        BOX(P, 0.3, 0.14, 0.06, s * 0.5, 0.7, -1.68, DO)
        BOX(P, 0.12, 0.1, 0.08, s * 0.86, 1.02, 0.72, mau)             // gương
      }
      BOX(P, 1.7, 0.14, 0.1, 0, 0.38, 1.66, KEM); BOX(P, 1.7, 0.14, 0.1, 0, 0.38, -1.66, KEM) // cản
      BOX(P, 0.4, 0.05, 0.04, 0, 0.52, 1.7, DEN)                      // miệng cười
    },
  },
  {
    ma: 'xe-ban-tai', ten: 'Xe bán tải nhỏ', nhom: 'bon-banh', rong: 3.4, dai: 3.8, kieu: 'ngoi', ngoi: [[0.36, 0.36, 0.25], [-0.36, 0.36, 0.25]],
    ve: (P, o) => {
      const mau = mauXe(o)
      for (const s of [-1, 1]) for (const z of [1.2, -1.15]) LOP(P, 0.34, 0.28, s * 0.76, 0.34, z, 8, s)
      HONG(P, [[-1.9, 0.45], [-1.9, 1.0], [0.9, 1.0], [1.6, 0.92], [1.86, 0.76], [1.9, 0.45], [1.8, 0.28], [-1.8, 0.28]], 1.66, 0, mau)
      for (const s of [-1, 1]) BOX(P, 0.1, 0.28, 1.6, s * 0.78, 1.14, -1.1, mau) // thành thùng
      BOX(P, 1.66, 0.28, 0.1, 0, 1.14, -1.85, mau)
      VAT(P, 1.56, 1.2, 1.38, 0.8, 0.5, 0, 1.0, 0.3, KINH, -0.12)     // kính ca bin
      VAT(P, 1.44, 0.9, 1.3, 0.7, 0.09, 0, 1.5, 0.18, mau)
      VAT(P, 1.58, 0.1, 1.4, 0.1, 0.5, 0, 1.0, -0.3, mau, 0.08)       // vách sau ca bin
      for (const s of [-1, 1]) {
        THANH(P, [s * 0.77, 1.0, 0.89], [s * 0.68, 1.5, 0.57], 0.07, mau)
        BOX(P, 0.3, 0.16, 0.06, s * 0.52, 0.72, 1.87, DV)
        BOX(P, 0.14, 0.3, 0.05, s * 0.72, 0.75, -1.91, DO)
      }
      BOX(P, 1.72, 0.14, 0.1, 0, 0.38, 1.86, KL); BOX(P, 1.72, 0.14, 0.1, 0, 0.38, -1.88, KL)
      BOX(P, 0.5, 0.4, 0.5, -0.3, 1.2, -0.75, GO[3])                  // thùng gỗ
      BALL(P, 0.22, 0.32, 1.2, -1.3, '#7ccf8a')                       // quả dưa
    },
  },
  {
    ma: 'xe-buyt', ten: 'Xe buýt của trung tâm', nhom: 'bon-banh', rong: 5, dai: 6, kieu: 'ngoi',
    ngoi: [[0.5, 1.0, 2.2], ...[1.2, 0.4, -0.4, -1.2, -2.0].flatMap((z) => [[0.55, 1.0, z], [-0.55, 1.0, z]]), [0.6, 1.0, -2.6], [0, 1.0, -2.6], [-0.6, 1.0, -2.6]],
    ve: (P, o) => {
      const mau = mauXe(o)
      for (const s of [-1, 1]) for (const z of [1.9, -1.8]) LOP(P, 0.42, 0.3, s * 0.98, 0.42, z, 8, s)
      HONG(P, [[-3, 0.6], [-3, 2.36], [-2.82, 2.56], [2.5, 2.56], [2.88, 2.34], [3, 1.5], [3, 0.6], [2.9, 0.4], [-2.9, 0.4]], 2.2, 0, mau)
      BOX(P, 2.24, 0.18, 5.9, 0, 1.0, 0, KEM)                         // sọc kem quanh thân
      BOX(P, 2.26, 0.72, 4.5, 0, 1.78, -0.5, KINH)                    // dải cửa sổ hai bên
      for (const z of [0.65, -0.5, -1.65]) BOX(P, 2.28, 0.72, 0.12, 0, 1.78, z, mau)
      THANH(P, [0, 1.42, 3.0], [0, 2.26, 2.9], 0.06, KINH, 1.9)       // kính lái
      BOX(P, 0.06, 1.5, 0.8, -1.1, 1.3, 2.25, KEM); BOX(P, 0.07, 0.6, 0.6, -1.1, 1.7, 2.25, KINH) // cửa lên xuống (bên phải)
      BOX(P, 0.05, 0.6, 0.7, 1.1, 1.75, 2.3, KINH)                    // cửa sổ người lái
      for (const s of [-1, 1]) {
        BOX(P, 0.36, 0.2, 0.06, s * 0.7, 0.8, 3.0, DV)
        BOX(P, 0.2, 0.3, 0.06, s * 0.85, 1.3, -3.0, DO)
        BOX(P, 0.08, 0.3, 0.12, s * 1.2, 1.9, 2.8, DEN)               // gương hai bên
      }
      BOX(P, 2.26, 0.16, 0.12, 0, 0.52, 2.98, KL)
      BOX(P, 1.3, 0.14, 2.2, 0, 2.63, -0.6, KEM)                      // hộp máy lạnh trên nóc
    },
  },
  {
    ma: 'xe-kem', ten: 'Xe kem', nhom: 'ban-hang', rong: 3.2, dai: 3.4, kieu: 'ngoi', ngoi: [[0.4, 0.85, 0.45], [0.3, 0.9, -0.7]],
    ve: (P, o) => {
      const mau = mauXe(o)
      for (const s of [-1, 1]) for (const z of [1.1, -1.05]) LOP(P, 0.32, 0.26, s * 0.8, 0.32, z, 8, s)
      HONG(P, [[-1.7, 0.5], [-1.7, 2.1], [-1.55, 2.25], [0.55, 2.25], [0.8, 2.1], [1.05, 1.45], [1.6, 1.3], [1.7, 1.0], [1.7, 0.5], [1.6, 0.34], [-1.6, 0.34]], 1.8, 0, mau)
      BOX(P, 1.83, 0.3, 3.3, 0, 0.62, 0, KEM)                         // nửa dưới màu kem
      THANH(P, [0, 1.5, 1.05], [0, 2.06, 0.83], 0.06, KINH, 1.6)      // kính lái
      BOX(P, 1.84, 0.42, 0.42, 0, 1.75, 0.5, KINH)                    // cửa sổ ca bin
      BOX(P, 0.06, 0.7, 1.4, 0.9, 1.6, -0.7, YEN)                     // ô bán hàng (bên trái xe)
      BOX(P, 0.32, 0.06, 1.5, 1.02, 1.2, -0.7, KEM)                   // bệ đưa kem
      for (let i = 0; i < 3; i++) THANH(P, [0.88, 2.12, -1.2 + i * 0.5], [1.5, 1.9, -1.2 + i * 0.5], 0.05, i % 2 ? KEM : DO, 0.5) // mái hiên sọc
      CYL(P, 0.36, 0.03, 0.8, 0, 2.65, -0.6, '#e2a95c', 6)              // cây kem ốc quế trên nóc
      BALL(P, 0.46, 0, 3.22, -0.6, '#ffb7c5')
      for (const s of [-1, 1]) BOX(P, 0.28, 0.16, 0.06, s * 0.6, 0.86, 1.7, DV)
      BOX(P, 1.2, 0.12, 0.05, 0, 0.9, -1.71, DO)
      BOX(P, 1.84, 0.14, 0.1, 0, 0.42, 1.68, KL)
    },
  },
  {
    ma: 'xe-ban-ca', ten: 'Xe bán cá của thầy', nhom: 'ban-hang', rong: 2.8, dai: 2.8, kieu: 'ngoi', ngoi: [[0, 0.92, -0.08]],
    ve: (P, o) => {
      const mau = mauXe(o)
      LOP(P, 0.3, 0.15, 0, 0.3, 1.08, 8, 0)
      for (const s of [-1, 1]) LOP(P, 0.28, 0.16, s * 0.58, 0.28, -0.7, 8, s)
      THANH(P, [0, 0.3, 1.08], [0, 0.98, 0.82], 0.08, KL, 0.26)       // càng trước
      CHAN_BUN(P, 1.08, 0.3, 0.32, 30, 150, 0.2, mau)                 // chắn bùn cong
      VAT(P, 0.34, 0.22, 0.46, 0.2, 0.32, 0, 0.82, 0.9, mau, 0.03)    // mặt nạ đầu xe
      ONG(P, [0, 0.99, 0.98], [0, 0.99, 1.07], 0.11, DV, 6)           // đèn tròn
      BOX(P, 0.78, 0.07, 0.07, 0, 1.16, 0.8, DEN)                     // tay lái
      HONG(P, [[0.74, 0.42], [0.7, 0.86], [0.4, 0.96], [0.14, 0.78], [0.1, 0.42]], 0.4, 0, mau) // bình xăng
      BOX(P, 0.34, 0.1, 0.5, 0, 0.82, -0.08, YEN)                     // yên
      BOX(P, 0.18, 0.1, 1.2, 0, 0.4, 0.4, XAM)
      BOX(P, 1.24, 0.1, 1.3, 0, 0.5, -0.7, mau)                       // sàn thùng
      BOX(P, 1.08, 0.5, 1.06, 0, 0.8, -0.72, '#bfe6f7')               // bể cá
      BOX(P, 1.14, 0.08, 1.12, 0, 1.03, -0.72, KEM)
      BOX(P, 0.96, 0.1, 0.94, 0, 1.03, -0.72, MAU.nuoc[0])            // mặt nước
      NHOM(P, (Q) => { BALL(Q, 0.15, 0, 0, 0, CAM, 0.55, 0.85, 1.5); BOX(Q, 0.04, 0.2, 0.12, 0, 0, -0.26, CAM) }, { rx: -0.7, x: -0.15, y: 1.42, z: -0.6 }) // cá nhảy
      THANH(P, [0.5, 0.55, -1.2], [0.5, 2.0, -1.2], 0.06, GO[1])      // cột biển hiệu
      NHOM(P, (Q) => { // biển con cá to, thân mập để nhìn từ hướng nào cũng ra con cá
        BALL(Q, 0.34, 0, 0, 0.05, KEM, 0.5, 0.75, 1.25)
        HONG(Q, [[-0.64, 0.27], [-0.64, -0.27], [-0.32, 0]], 0.08, 0, CAM)            // đuôi
        HONG(Q, [[-0.12, 0.2], [0.14, 0.2], [-0.06, 0.4]], 0.06, 0, CAM)              // vây lưng
        BOX(Q, 0.36, 0.08, 0.08, 0, 0.08, 0.26, DEN)                                  // hai mắt
      }, { ry: -Math.PI / 4, x: 0.5, y: 2.2, z: -1.2 })
    },
  },
  {
    ma: 'xe-day-hang-rong', ten: 'Xe đẩy hàng rong', nhom: 'ban-hang', rong: 2.4, dai: 2.0, kieu: 'day', ngoi: [], nguoiDay: [0, 0.45, -1.3],
    ve: (P, o) => {
      const mau = mauXe(o)
      for (const s of [-1, 1]) LOP(P, 0.36, 0.09, s * 0.64, 0.36, 0.25, 10, s, KEM, 0.7)
      BANH(P, 0.1, 0.08, 0, 0.1, -0.5, DEN, 6); BOX(P, 0.06, 0.28, 0.06, 0, 0.33, -0.5, KL) // bánh chống phía tay đẩy
      BOX(P, 1.1, 0.5, 1.4, 0, 0.72, 0.05, mau)                       // thùng xe
      BOX(P, 1.22, 0.07, 1.52, 0, 1.0, 0.05, GO[4])                   // mặt quầy
      for (const s of [-1, 1]) {
        THANH(P, [s * 0.45, 0.9, -0.65], [s * 0.45, 1.05, -1.0], 0.05, KL)
        for (const z of [0.72, -0.62]) BOX(P, 0.06, 0.95, 0.06, s * 0.55, 1.5, z, GO[1]) // cột mái
      }
      BOX(P, 1.0, 0.06, 0.06, 0, 1.05, -1.0, GO[1])                   // tay đẩy
      for (let i = 0; i < 5; i++) BOX(P, 1.4, 0.08, 0.34, 0, 2.0, 0.05 + (i - 2) * 0.34, i % 2 ? KEM : mau) // mái sọc
      BALL(P, 0.14, -0.3, 1.17, 0.42, CAM); BALL(P, 0.14, -0.02, 1.17, 0.44, '#7ccf8a'); BALL(P, 0.13, -0.16, 1.32, 0.42, DO) // hoa quả
      BOX(P, 0.4, 0.22, 0.4, 0.3, 1.14, -0.2, KL)                     // nồi
    },
  },
  {
    ma: 'xe-keo-tay', ten: 'Xe kéo tay', nhom: 'tre-em', rong: 2.2, dai: 1.9, kieu: 'day', ngoi: [[0, 0.42, -0.1]], nguoiDay: [0, 0.45, 1.55],
    ve: (P, o) => {
      const mau = mauXe(o)
      for (const s of [-1, 1]) for (const z of [0.4, -0.4]) LOP(P, 0.17, 0.09, s * 0.42, 0.17, z, 8, s, KEM, 0.55)
      for (const z of [0.4, -0.4]) BOX(P, 0.8, 0.06, 0.06, 0, 0.17, z, KL)
      BOX(P, 0.74, 0.07, 1.2, 0, 0.32, 0, mau)                        // sàn
      for (const s of [-1, 1]) {
        BOX(P, 0.06, 0.24, 1.2, s * 0.37, 0.47, 0, mau); BOX(P, 0.74, 0.24, 0.06, 0, 0.47, s * 0.57, mau) // thành thùng
        BOX(P, 0.05, 0.05, 1.26, s * 0.37, 0.74, 0, GO[3])            // lan can gỗ
        for (const z of [0.5, -0.5]) BOX(P, 0.05, 0.14, 0.05, s * 0.37, 0.66, z, GO[3])
      }
      THANH(P, [0, 0.25, 0.6], [0, 0.8, 1.2], 0.05, KL)               // cần kéo
      BOX(P, 0.26, 0.06, 0.06, 0, 0.8, 1.2, DEN)
    },
  },
  {
    ma: 'xe-san-gon', ten: 'Xe điện sân gôn', nhom: 'bon-banh', rong: 2.6, dai: 2.4, kieu: 'ngoi', ngoi: [[0.3, 0.72, -0.52], [-0.3, 0.72, -0.52]],
    ve: (P, o) => {
      const mau = mauXe(o)
      for (const s of [-1, 1]) for (const z of [0.8, -0.8]) LOP(P, 0.24, 0.18, s * 0.56, 0.24, z, 8, s, KEM)
      HONG(P, [[-1.2, 0.3], [1.2, 0.3], [1.2, 0.6], [0.98, 0.86], [0.64, 0.94], [0.56, 0.44], [-0.28, 0.44], [-0.28, 0.58], [-1.2, 0.58]], 1.2, 0, mau)
      BOX(P, 1.1, 0.1, 0.5, 0, 0.63, -0.52, KEM); BOX(P, 1.1, 0.42, 0.1, 0, 0.86, -0.8, KEM) // ghế băng
      BOX(P, 1.34, 0.07, 1.8, 0, 2.0, -0.1, KEM)                      // mái che
      for (const s of [-1, 1]) {
        THANH(P, [s * 0.56, 0.92, 0.68], [s * 0.6, 1.97, 0.62], 0.06, KL)
        THANH(P, [s * 0.56, 0.58, -0.9], [s * 0.6, 1.97, -0.9], 0.06, KL)
        BOX(P, 0.22, 0.14, 0.05, s * 0.38, 0.48, 1.2, DV)
      }
      THANH(P, [0.3, 0.9, 0.6], [0.3, 1.12, 0.38], 0.04, DEN); ONG(P, [0.3, 1.1, 0.4], [0.3, 1.13, 0.37], 0.14, DEN, 6) // vô lăng
      ONG(P, [-0.3, 0.58, -1.05], [-0.34, 1.3, -1.12], 0.14, '#5fc4c0', 6) // túi gậy
      THANH(P, [-0.36, 1.3, -1.12], [-0.3, 1.62, -1.16], 0.04, KL); THANH(P, [-0.3, 1.3, -1.1], [-0.4, 1.55, -1.08], 0.04, KL)
      BOX(P, 1.24, 0.1, 0.08, 0, 0.34, 1.2, KL)
    },
  },
]

// ═════════ DƯỚI NƯỚC (đáy ở y = 0 = mặt nước) ═════════
const DUOI_NUOC = [
  {
    ma: 'xe-thuyen-cheo', ten: 'Thuyền chèo', nhom: 'duoi-nuoc', rong: 3.4, dai: 2.8, kieu: 'ngoi', ngoi: [[0, 0.46, -0.55], [0, 0.46, 0.35]],
    ve: (P, o) => {
      const mau = mauXe(o)
      const ngoai = [[-0.5, -1.3], [0.5, -1.3], [0.68, -0.4], [0.62, 0.5], [0, 1.5], [-0.62, 0.5], [-0.68, -0.4]] // nhìn từ trên: mũi nhọn ở +z
      const trong = ngoai.map(([x, z]) => [x * 0.84, z * 0.9])
      DAY(P, ngoai.map(([x, z]) => [x * 0.86, z * 0.94]), 0, 0.14, GO[3]) // đáy gỗ
      DAY(P, ngoai, 0.14, 0.38, mau, trong)                           // mạn thuyền (rỗng lòng)
      DAY(P, ngoai.map(([x, z]) => [x * 1.05, z * 1.03]), 0.52, 0.06, KEM, trong) // viền mép
      BOX(P, 1.12, 0.06, 0.26, 0, 0.38, -0.55, GO[4]); BOX(P, 1.04, 0.06, 0.26, 0, 0.38, 0.35, GO[4]) // hai ghế ngang
      DAY(P, [[-0.34, 0.95], [0.34, 0.95], [0, 1.4]], 0.5, 0.05, GO[4]) // mặt mũi thuyền
      for (const s of [-1, 1]) {
        THANH(P, [s * 0.25, 0.82, -0.2], [s * 1.2, 0.34, -0.45], 0.05, GO[2])           // mái chèo
        THANH(P, [s * 1.2, 0.34, -0.45], [s * 1.56, 0.16, -0.54], 0.03, GO[4], 0.2)
        BOX(P, 0.08, 0.12, 0.08, s * 0.7, 0.62, -0.32, KL)                              // cọc chèo
      }
    },
  },
  {
    ma: 'xe-thuyen-dap', ten: 'Thuyền đạp', nhom: 'duoi-nuoc', rong: 3, dai: 2.7, kieu: 'ngoi', ngoi: [[0.38, 0.7, -0.35], [-0.38, 0.7, -0.35]],
    ve: (P, o) => {
      const mau = mauXe(o)
      for (const s of [-1, 1]) HONG(P, [[-1.3, 0], [1.0, 0], [1.32, 0.3], [1.32, 0.42], [-1.3, 0.42]], 0.46, s * 0.6, KEM) // hai phao
      BOX(P, 1.5, 0.1, 2.0, 0, 0.46, -0.1, mau)                       // sàn
      for (const s of [-1, 1]) {
        BOX(P, 0.52, 0.1, 0.46, s * 0.38, 0.6, -0.35, KEM); BOX(P, 0.52, 0.46, 0.1, s * 0.38, 0.82, -0.6, KEM) // ghế
        for (const z of [0.7, -0.75]) BOX(P, 0.06, 1.45, 0.06, s * 0.68, 1.23, z, KL)   // cột mái
      }
      BOX(P, 1.3, 0.3, 0.3, 0, 0.66, 0.62, mau)                       // bệ bàn đạp
      THANH(P, [0, 0.8, 0.6], [0, 1.02, 0.4], 0.05, KL); BOX(P, 0.1, 0.1, 0.1, 0, 1.04, 0.38, DEN) // cần lái
      for (let i = 0; i < 3; i++) BOX(P, 1.56, 0.08, 0.6, 0, 1.98, -0.02 + (i - 1) * 0.6, i % 2 ? KEM : mau) // mái sọc
      for (let i = 0; i < 3; i++) NHOM(P, (Q) => BOX(Q, 0.56, 0.74, 0.05, 0, 0, 0, CAM), { rx: i * Math.PI / 3, y: 0.4, z: -1.08 }) // guồng nước
      { const g = new THREE.TorusGeometry(0.2, 0.07, 5, 8); g.rotateY(Math.PI / 2); g.translate(0.76, 1.05, -0.75); THEM(P, g, DO) } // phao cứu sinh
    },
  },
  {
    ma: 'xe-be-go', ten: 'Bè gỗ', nhom: 'duoi-nuoc', rong: 2.8, dai: 2.7, kieu: 'ngoi', ngoi: [[0.3, 0.38, -0.45], [-0.3, 0.38, -0.1]],
    ve: (P, o) => {
      const mau = mauXe(o)
      const L = [2.4, 2.6, 2.5, 2.6, 2.4, 2.5], dz = [0, 0.05, -0.08, 0.06, -0.04, 0.02] // sáu cây gỗ dài ngắn so le
      L.forEach((l, i) => ONG(P, [-0.75 + i * 0.3, 0.14, dz[i] - l / 2], [-0.75 + i * 0.3, 0.14, dz[i] + l / 2], 0.16, GO[i % 2 ? 3 : 2], 6))
      for (const z of [0.85, -0.85]) BOX(P, 1.86, 0.07, 0.12, 0, 0.31, z, '#e8d7a8') // dây buộc
      ONG(P, [0, 0.25, 0.25], [0, 2.5, 0.25], 0.055, GO[1], 5)        // cột buồm
      for (let i = 0; i < 3; i++) BOX(P, 1.3, 0.4, 0.04, 0, 1.2 + i * 0.4, 0.3, i % 2 ? KEM : mau, 0.3) // buồm ba dải
      BOX(P, 1.42, 0.06, 0.06, 0, 2.23, 0.3, GO[1], 0.3); BOX(P, 1.42, 0.06, 0.06, 0, 0.97, 0.3, GO[1], 0.3)
      BOX(P, 0.3, 0.16, 0.03, 0.17, 2.42, 0.25, DO)                   // cờ đuôi nheo
      THANH(P, [0.45, 0.78, -0.8], [0.6, 0.16, -1.56], 0.05, GO[1])   // sào lái
      THANH(P, [0.6, 0.16, -1.56], [0.66, 0.04, -1.8], 0.03, GO[4], 0.2)
      BOX(P, 0.4, 0.28, 0.3, -0.5, 0.44, -0.75, GO[0]); BOX(P, 0.42, 0.06, 0.32, -0.5, 0.61, -0.75, VANG) // rương
    },
  },
  {
    ma: 'xe-phao-vit', ten: 'Phao bơi vịt', nhom: 'duoi-nuoc', rong: 2.4, dai: 2.0, kieu: 'ngoi', ngoi: [[0, 0.3, 0]],
    ve: (P, o) => {
      const mau = mauXe(o), R = 0.62, r = 0.27
      for (let i = 0; i < 10; i++) { const g = new THREE.TorusGeometry(R, r, 6, 1, Math.PI / 5); g.rotateZ(i * Math.PI / 5); g.rotateX(Math.PI / 2); g.translate(0, r * 0.87, 0); THEM(P, g, i % 2 ? KEM : mau) } // vòng phao sọc
      ONG(P, [0, 0.3, 0.62], [0, 0.98, 0.7], 0.2, mau, 6, 0.17)       // cổ
      BALL(P, 0.34, 0, 1.15, 0.74, mau)                               // đầu
      BOX(P, 0.24, 0.09, 0.26, 0, 1.1, 1.06, CAM)                     // mỏ
      for (const s of [-1, 1]) BOX(P, 0.06, 0.1, 0.08, s * 0.27, 1.24, 0.86, DEN) // mắt
      VAT(P, 0.3, 0.3, 0.06, 0.06, 0.4, 0, 0.36, -0.82, mau, -0.15)   // đuôi vểnh
    },
  },
]

// ═════════ TRÊN TRỜI ═════════
const TREN_TROI = [
  {
    ma: 'xe-khinh-khi-cau', ten: 'Khinh khí cầu', nhom: 'tren-troi', rong: 4.5, dai: 4, kieu: 'dung', ngoi: [[0.36, 0.56, 0], [-0.36, 0.56, 0]],
    ve: (P, o) => {
      const mau = mauXe(o)
      VAT(P, 1.2, 1.2, 1.5, 1.5, 0.8, 0, 0, 0, GO[3])              // giỏ mây
      BOX(P, 1.62, 0.12, 1.62, 0, 0.84, 0, GO[1])
      BOX(P, 1.3, 0.02, 1.3, 0, 0.905, 0, toi(GO[1], 0.55))         // lòng giỏ
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) THANH(P, [sx * 0.72, 0.9, sz * 0.72], [sx * 0.46, 2.42, sz * 0.46], 0.05, KEM) // dây treo
      BOX(P, 0.4, 0.2, 0.4, 0, 2.2, 0, KL); HIP(P, 0.3, 0.4, 0.3, 0, 2.3, 0, CAM) // đầu đốt và lửa
      for (const s of [-1, 1]) BOX(P, 0.18, 0.3, 0.24, s * 0.84, 0.52, s * 0.15, KEM) // bao cát
      const mc = [[0.62, 2.35], [1.05, 2.9], [1.75, 3.9], [2.0, 4.8], [1.8, 5.6], [1.05, 6.25], [0, 6.45]].map(([r, y]) => new THREE.Vector2(r, y))
      for (let i = 0; i < 10; i++) THEM(P, new THREE.LatheGeometry(mc, 1, i * Math.PI / 5, Math.PI / 5), i % 2 ? KEM : mau) // quả cầu mười múi
    },
  },
  {
    ma: 'xe-dieu', ten: 'Diều lớn', nhom: 'tren-troi', rong: 3.4, dai: 3.6, kieu: 'ngoi', ngoi: [[0, 0.8, 0.25]],
    ve: (P, o) => {
      const mau = mauXe(o), T = 1.3, V_ = 0.28 // T: diều ngả mũi về trước, gần nằm ngang (máy quay của phố nhìn từ trên thấy trọn hình thoi) · V_: hai cánh vểnh lên
      const tam = (a, b, c) => { const s = new THREE.Shape(); s.moveTo(...a); s.lineTo(...b); s.lineTo(...c); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }); g.translate(0, 0, -0.025); return g }
      NHOM(P, (Q) => {
        for (const s of [-1, 1]) {
          const tren = tam([0, 0], [s * 1.25, 0], [0, 1.0]), duoi = tam([0, 0], [0, -2.0], [s * 1.25, 0])
          tren.rotateY(s * V_); duoi.rotateY(s * V_); THEM(Q, tren, s > 0 ? mau : KEM); THEM(Q, duoi, s > 0 ? KEM : mau)
          THANH(Q, [0, 0, -0.04], [s * 1.25 * Math.cos(V_), 0, -1.25 * Math.sin(V_) - 0.04], 0.06, GO[1]) // xương ngang
        }
        BOX(Q, 0.07, 3.0, 0.07, 0, -0.5, -0.04, GO[1])                // xương dọc
      }, { rx: T, y: 2.55, z: 0.2 })
      for (const s of [-1, 1]) {
        THANH(P, [s * 0.6, 2.71, 0.15], [s * 0.36, 0.78, 0.25], 0.035, KEM)   // dây treo ghế
        THANH(P, [0, 2.68, 0.68], [s * 0.5, 1.45, 0.6], 0.045, KL)           // khung tay cầm
      }
      BOX(P, 0.8, 0.06, 0.24, 0, 0.75, 0.25, GO[3])                   // ghế treo
      BOX(P, 1.06, 0.05, 0.05, 0, 1.45, 0.6, KL)
      const duoi = [[0, 2.02, -1.73], [0.14, 1.4, -1.95], [-0.12, 0.75, -2.15], [0.06, 0.1, -2.35]], no = [DO, VANG, '#6fb7e9'] // đuôi diều thắt nơ
      for (let i = 0; i < 3; i++) { THANH(P, duoi[i], duoi[i + 1], 0.02, KEM, 0.07); BOX(P, 0.4, 0.16, 0.06, duoi[i + 1][0], duoi[i + 1][1], duoi[i + 1][2], no[i], 0.4) }
    },
  },
]

// ═════════ TÀU THUYỀN BIỂN — 6 kiểu (đáy ở y = 0, mũi hướng +z) ═════════
const TRON_XOAY = (P, pts, col, seg = 10, pha = 0) => THEM(P, new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg, pha), col) // pts = [[bán kính, y]] đi từ đáy lên; pha = góc xoay quanh trục
const BIEN = [
  {
    ma: 'xe-thuyen-buom', ten: 'Thuyền buồm', nhom: 'bien', rong: 4, dai: 3.4, kieu: 'ngoi', ngoi: [[0.22, 0.46, -1.05], [-0.22, 0.46, -0.5]],
    ve: (P, o) => {
      const mau = mauXe(o)
      const vo = [[-0.45, -1.6], [0.45, -1.6], [0.72, -0.9], [0.68, 0.5], [0, 1.8], [-0.68, 0.5], [-0.72, -0.9]]
      const long = [[-0.4, -1.35], [0.4, -1.35], [0.52, -0.9], [0.52, -0.2], [-0.52, -0.2], [-0.52, -0.9]] // khoang ngồi phía sau
      DAY(P, vo.map(([x, z]) => [x * 0.8, z * 0.94]), 0, 0.22, KEM)
      DAY(P, vo, 0.22, 0.4, mau, long)
      DAY(P, vo.map(([x, z]) => [x * 1.04, z * 1.02]), 0.62, 0.06, KEM, long)        // viền mép
      BOX(P, 1.0, 0.06, 0.28, 0, 0.38, -1.05, GO[4]); BOX(P, 1.0, 0.06, 0.28, 0, 0.38, -0.5, GO[4])
      BOX(P, 0.7, 0.3, 0.8, 0, 0.8, 0.5, KEM); BOX(P, 0.74, 0.12, 0.5, 0, 0.82, 0.5, KINH) // ca bin thấp
      ONG(P, [0, 0.62, 0.02], [0, 3.5, 0.02], 0.05, GO[2], 5)                         // cột buồm
      HONG(P, [[-0.04, 1.0], [-0.04, 3.35], [-1.5, 1.0]], 0.04, 0, KEM)               // buồm chính
      HONG(P, [[-0.04, 1.6], [-0.04, 1.9], [-0.94, 1.9], [-1.13, 1.6]], 0.06, 0, mau) // sọc màu trên buồm
      HONG(P, [[0.12, 0.9], [0.12, 3.0], [1.65, 0.75]], 0.04, 0, mau)                 // buồm mũi
      THANH(P, [0, 0.98, 0.02], [0, 0.98, -1.55], 0.05, GO[2])                        // cần buồm
      HONG(P, [[-0.03, 3.5], [-0.03, 3.28], [-0.45, 3.39]], 0.03, 0, DO)              // cờ đuôi nheo
      BOX(P, 0.06, 0.5, 0.3, 0, 0.3, -1.72, GO[3])                                    // bánh lái
      THANH(P, [0, 0.74, -1.62], [0, 0.82, -1.05], 0.04, GO[3])
    },
  },
  {
    ma: 'xe-ca-no', ten: 'Ca nô', nhom: 'bien', rong: 3.8, dai: 3.9, kieu: 'ngoi', ngoi: [[0.32, 0.62, 0.0], [-0.32, 0.62, 0.0], [0.32, 0.62, -0.9], [-0.32, 0.62, -0.9]],
    ve: (P, o) => {
      const mau = mauXe(o)
      const vo = [[-0.6, -1.7], [0.6, -1.7], [0.8, -1.2], [0.72, 0.7], [0, 2.0], [-0.72, 0.7], [-0.8, -1.2]]
      const long = [[-0.62, -1.4], [0.62, -1.4], [0.62, 0.35], [-0.62, 0.35]]
      DAY(P, vo.map(([x, z]) => [x * 0.75, z * 0.92]), 0, 0.2, KEM)
      DAY(P, vo, 0.2, 0.44, mau, long)
      DAY(P, vo.map(([x, z]) => [x * 1.04, z * 1.02]), 0.36, 0.09, KEM, long)        // sọc trắng quanh thân
      DAY(P, [[-0.72, 0.36], [0.72, 0.36], [0.68, 0.74], [0, 1.92], [-0.68, 0.74]], 0.64, 0.05, KEM) // boong mũi
      THANH(P, [0, 0.66, 0.5], [0, 1.04, 0.28], 0.04, KINH, 1.3)                      // kính chắn gió
      for (const s of [-1, 1]) { BOX(P, 0.44, 0.1, 0.4, s * 0.32, 0.52, 0.0, KEM); BOX(P, 0.44, 0.36, 0.08, s * 0.32, 0.72, -0.22, KEM) } // hai ghế trước
      BOX(P, 1.2, 0.1, 0.4, 0, 0.52, -0.9, KEM); BOX(P, 1.2, 0.36, 0.08, 0, 0.72, -1.14, KEM) // băng ghế sau
      BOX(P, 0.3, 0.05, 0.05, 0.32, 0.8, 0.34, DEN)                                   // vô lăng
      BOX(P, 0.36, 0.5, 0.36, 0, 0.72, -1.86, DEN); BOX(P, 0.38, 0.1, 0.38, 0, 0.8, -1.86, mau); BOX(P, 0.12, 0.5, 0.14, 0, 0.24, -1.9, KL) // máy gắn đuôi
    },
  },
  {
    ma: 'xe-tau-ca', ten: 'Tàu cá', nhom: 'bien', rong: 4.4, dai: 4.6, kieu: 'ngoi', ngoi: [[0, 0.98, -1.15], [-0.3, 0.95, 0.95]],
    ve: (P, o) => {
      const mau = mauXe(o)
      const vo = [[-0.6, -2.0], [0.6, -2.0], [0.85, -1.4], [0.8, 1.0], [0, 2.3], [-0.8, 1.0], [-0.85, -1.4]]
      DAY(P, vo.map(([x, z]) => [x * 0.8, z * 0.94]), 0, 0.25, DO)                    // đáy sơn đỏ
      DAY(P, vo, 0.25, 0.55, mau)
      DAY(P, vo.map(([x, z]) => [x * 1.04, z * 1.02]), 0.8, 0.1, KEM, vo.map(([x, z]) => [x * 0.9, z * 0.94])) // be thuyền
      DAY(P, vo.map(([x, z]) => [x * 0.9, z * 0.94]), 0.8, 0.02, GO[4])               // mặt boong gỗ
      DAY(P, [[-0.64, 1.2], [0.64, 1.2], [0, 2.4]], 0.8, 0.3, mau); DAY(P, [[-0.38, 1.62], [0.38, 1.62], [0, 2.48]], 1.1, 0.24, mau) // mũi vểnh hai bậc, ôm theo mũi nhọn
      for (const s of [-1, 1]) { BOX(P, 0.04, 0.22, 0.3, s * 0.5, 0.56, 1.5, KEM, -s * 0.55); BOX(P, 0.08, 0.1, 0.1, s * 0.5, 0.56, 1.5, DEN, -s * 0.55) } // mắt thuyền
      BOX(P, 1.0, 1.4, 1.0, 0, 1.5, -1.15, KEM)                                       // buồng lái
      BOX(P, 1.04, 0.5, 0.8, 0, 1.75, -1.1, KINH); BOX(P, 0.8, 0.5, 0.05, 0, 1.75, -0.64, KINH)
      BOX(P, 1.2, 0.1, 1.2, 0, 2.25, -1.15, mau)
      ONG(P, [0, 0.8, 0.5], [0, 3.1, 0.5], 0.05, GO[2], 5)                            // cột
      THANH(P, [0, 2.4, 0.5], [0, 1.5, 1.6], 0.05, GO[2])                             // cần kéo lưới
      BALL(P, 0.34, 0.28, 0.92, 0.0, '#7ccf8a', 1, 0.5, 1.1)                          // đống lưới
      BOX(P, 0.4, 0.26, 0.4, 0.3, 0.95, 1.0, GO[3]); BOX(P, 0.3, 0.06, 0.3, 0.3, 1.09, 1.0, CAM) // sọt cá
      HONG(P, [[0.45, 3.06], [0.45, 2.84], [0.02, 2.95]], 0.03, 0, DO)                // cờ
      for (const s of [-1, 1]) BANH(P, 0.2, 0.1, s * 0.9, 0.55, -0.4, DEN, 8)         // lốp chắn mạn
    },
  },
  {
    ma: 'xe-thuyen-thung', ten: 'Thuyền thúng', nhom: 'bien', rong: 2.6, dai: 1.9, kieu: 'ngoi', ngoi: [[0, 0.42, -0.25]],
    ve: (P, o) => {
      const mau = mauXe(o)
      TRON_XOAY(P, [[0, 0], [0.6, 0], [0.95, 0.56]], mau)                             // vỏ thúng tròn
      TRON_XOAY(P, [[0.95, 0.56], [0.84, 0.56], [0.55, 0.1], [0, 0.1]], toi(mau, 0.72)) // lòng thúng
      TRON_XOAY(P, [[0.98, 0.46], [0.98, 0.6], [0.82, 0.6]], GO[1])                   // vành nẹp tre
      BOX(P, 1.38, 0.06, 0.26, 0, 0.36, -0.25, GO[3])                                 // ván ngồi
      THANH(P, [0.25, 0.2, 0.1], [0.72, 1.0, 0.9], 0.05, GO[2])                       // mái chèo gác lên vành
      THANH(P, [0.72, 1.0, 0.9], [0.88, 1.28, 1.17], 0.04, GO[2], 0.22)
      CYL(P, 0.2, 0.15, 0.28, -0.32, 0.25, 0.3, GO[4], 6)                             // giỏ cá
      BALL(P, 0.12, -0.32, 0.42, 0.3, CAM, 0.6, 0.5, 1.3)
    },
  },
  {
    ma: 'xe-mo-to-nuoc', ten: 'Mô tô nước', nhom: 'bien', rong: 2.8, dai: 2.8, kieu: 'ngoi', ngoi: [[0, 0.86, -0.25], [0, 0.86, -0.7]],
    ve: (P, o) => {
      const mau = mauXe(o)
      const vo = [[-0.42, -1.3], [0.42, -1.3], [0.58, -0.9], [0.52, 0.6], [0, 1.5], [-0.52, 0.6], [-0.58, -0.9]]
      DAY(P, vo.map(([x, z]) => [x * 0.8, z * 0.94]), 0, 0.16, KEM)
      DAY(P, vo, 0.16, 0.26, mau)
      DAY(P, vo.map(([x, z]) => [x * 1.05, z * 1.02]), 0.32, 0.1, DEN)                // đai cao su
      HONG(P, [[-1.0, 0.42], [-0.92, 0.66], [0.1, 0.72], [0.5, 1.02], [0.78, 0.96], [1.32, 0.42]], 0.56, 0, mau) // thân trên
      BOX(P, 0.4, 0.14, 1.0, 0, 0.76, -0.42, YEN)                                     // yên dài
      BOX(P, 0.22, 0.12, 0.22, 0, 1.06, 0.52, DEN); BOX(P, 0.76, 0.06, 0.06, 0, 1.12, 0.5, DEN) // tay lái
      THANH(P, [0, 1.0, 0.72], [0, 1.24, 0.6], 0.03, KINH, 0.44)
      BOX(P, 0.5, 0.04, 0.5, 0, 0.44, -1.02, DEN)                                     // bệ sau
      for (const s of [-1, 1]) BOX(P, 0.16, 0.03, 0.9, s * 0.38, 0.435, -0.3, toi(mau)) // chỗ để chân
      BOX(P, 0.3, 0.1, 0.06, 0, 0.6, 1.15, DV)
      THANH(P, [0, 0.3, -1.3], [0, 0.6, -1.95], 0.12, MAU.nuoc[0])                    // tia nước phụt sau đuôi
    },
  },
  {
    ma: 'xe-tau-khach', ten: 'Tàu chở khách nhỏ', nhom: 'bien', rong: 5.2, dai: 5.6, kieu: 'ngoi',
    ngoi: [[0.4, 0.98, 0.75], ...[0.0, -0.75, -1.5].flatMap((z) => [[0.42, 0.98, z], [-0.42, 0.98, z]])],
    ve: (P, o) => {
      const mau = mauXe(o)
      const vo = [[-0.8, -2.7], [0.8, -2.7], [1.0, -2.1], [0.95, 1.5], [0, 2.9], [-0.95, 1.5], [-1.0, -2.1]]
      DAY(P, vo.map(([x, z]) => [x * 0.8, z * 0.95]), 0, 0.25, DO)
      DAY(P, vo, 0.25, 0.5, mau)
      DAY(P, vo.map(([x, z]) => [x * 1.03, z * 1.015]), 0.75, 0.08, KEM)              // mặt boong và viền
      BOX(P, 1.6, 1.4, 3.3, 0, 1.53, -0.6, KEM)                                       // ca bin
      BOX(P, 1.64, 0.56, 2.9, 0, 1.75, -0.6, KINH)                                    // dải cửa sổ
      for (const z of [-1.35, -0.6, 0.15]) BOX(P, 1.66, 0.56, 0.12, 0, 1.75, z, KEM)
      BOX(P, 1.3, 0.56, 0.05, 0, 1.75, 1.06, KINH)                                    // kính lái
      BOX(P, 1.64, 0.16, 3.34, 0, 1.2, -0.6, mau)                                     // sọc màu
      BOX(P, 1.8, 0.1, 3.6, 0, 2.28, -0.6, mau)                                       // mái
      CYL(P, 0.2, 0.24, 0.6, 0, 2.63, -1.4, DO, 6); CYL(P, 0.22, 0.22, 0.14, 0, 2.94, -1.4, DEN, 6) // ống khói
      for (const s of [-1, 1]) { BANH(P, 0.2, 0.08, s * 0.82, 1.18, 0.62, DO, 8); BANH(P, 0.09, 0.1, s * 0.82, 1.18, 0.62, KEM, 6) } // phao cứu sinh
      BOX(P, 1.7, 0.06, 0.06, 0, 1.3, -2.62, KL)                                      // lan can đuôi
      for (const s of [-1, 1]) BOX(P, 0.06, 0.5, 0.06, s * 0.78, 1.06, -2.62, KL)
      THANH(P, [0, 0.83, 2.5], [0, 1.6, 2.5], 0.05, KL)                               // cột cờ mũi
      HONG(P, [[2.48, 1.6], [2.48, 1.36], [2.06, 1.48]], 0.03, 0, DO)
    },
  },
]

// ═════════ ĐƯỜNG RAY — 2 kiểu ═════════
// Hai xe cùng bề rộng 1,7 và cùng dài 3,9. Móc nối nằm ở hai đầu z = ±dai / 2, cao y = 0,55: xếp nối đuôi nhau, cách nhau đúng "dai", là khớp.
const MAI_VOM = (P, dai, z, col) => NHOM(P, (Q) => HONG(Q, [[-0.95, 2.27], [-0.95, 2.37], [-0.5, 2.56], [0.5, 2.56], [0.95, 2.37], [0.95, 2.27]], dai, 0, col), { ry: Math.PI / 2, z })
const DUONG_RAY = [
  {
    ma: 'xe-dau-tau', ten: 'Đầu tàu hoả nhỏ', nhom: 'duong-ray', rong: 4.2, dai: 3.9, kieu: 'ngoi', ngoi: [[0.3, 1.0, -1.15]],
    ve: (P, o) => {
      const mau = mauXe(o)
      for (const s of [-1, 1]) for (const z of [0.8, -0.85]) BANH(P, 0.42, 0.16, s * 0.72, 0.42, z, DO, 8)
      for (const s of [-1, 1]) BOX(P, 0.06, 0.08, 1.7, s * 0.83, 0.42, -0.02, KL)     // thanh truyền
      BOX(P, 1.5, 0.3, 3.5, 0, 0.62, -0.05, DEN)                                      // khung
      ONG(P, [0, 1.37, -0.5], [0, 1.37, 1.6], 0.6, mau, 8)                            // nồi hơi
      ONG(P, [0, 1.37, 1.6], [0, 1.37, 1.67], 0.44, DEN, 6)                           // cửa buồng khói
      CYL(P, 0.15, 0.15, 0.5, 0, 2.2, 1.15, DEN, 6); CYL(P, 0.26, 0.15, 0.2, 0, 2.52, 1.15, DEN, 6) // ống khói loe
      BALL(P, 0.26, 0, 1.98, 0.2, VANG)                                               // vòm hơi
      BOX(P, 1.7, 1.5, 1.3, 0, 1.52, -1.15, mau)                                      // buồng lái
      BOX(P, 1.74, 0.5, 0.7, 0, 1.9, -1.15, KINH)
      MAI_VOM(P, 1.6, -1.15, toi(mau))
      ONG(P, [0, 2.1, 1.45], [0, 2.1, 1.62], 0.13, DV, 5)                             // đèn pha
      VAT(P, 1.5, 0.5, 1.5, 0.12, 0.4, 0, 0.08, 1.7, DO, -0.19)                       // tấm gạt trước mũi
      BOX(P, 0.2, 0.14, 0.3, 0, 0.55, -1.8, KL)                                       // móc nối sau
    },
  },
  {
    ma: 'xe-toa-tau', ten: 'Toa tàu', nhom: 'duong-ray', rong: 4.2, dai: 3.9, kieu: 'ngoi',
    ngoi: [1.05, 0.35, -0.35, -1.05].flatMap((z) => [[0.42, 0.98, z], [-0.42, 0.98, z]]),
    ve: (P, o) => {
      const mau = mauXe(o)
      for (const s of [-1, 1]) for (const z of [1.1, -1.1]) BANH(P, 0.34, 0.16, s * 0.72, 0.34, z, DO, 8)
      BOX(P, 1.5, 0.3, 3.5, 0, 0.62, 0, DEN)
      BOX(P, 1.7, 1.5, 3.4, 0, 1.52, 0, mau)                                          // thân toa
      BOX(P, 1.74, 0.6, 3.0, 0, 1.78, 0, KINH)                                        // dải cửa sổ
      for (const z of [-0.75, 0, 0.75]) BOX(P, 1.76, 0.6, 0.12, 0, 1.78, z, mau)
      BOX(P, 1.74, 0.14, 3.42, 0, 1.3, 0, KEM)                                        // sọc
      MAI_VOM(P, 3.6, 0, toi(mau))
      for (const z of [1.8, -1.8]) BOX(P, 0.2, 0.14, 0.3, 0, 0.55, z, KL)             // móc nối hai đầu
      for (const z of [1.71, -1.71]) BOX(P, 0.6, 1.1, 0.04, 0, 1.4, z, toi(mau))      // cửa hai đầu
    },
  },
]

// ═════════ PHƯƠNG TIỆN BAY — 8 kiểu (đậu trên mặt đất, đáy ở y = 0, mũi hướng +z; cất cánh thì phố nâng cả xe lên) ═════════
// `quat` = các trục quay [{ x, y, z, truc, r }] (tâm, trục, bán kính vòng quay) để phố gắn hiệu ứng quay · `o.quay` = góc cánh quạt lúc đứng yên (rad)
// `dauNuoc: true` = đậu được trên mặt nước · `cap: { y }` = cao độ tim dây cáp của cabin cáp treo (dây chạy dọc z).
const SANG_XANH = '#7fe9ff'
const DUOI_VAT = (P, w, h, w2, h2, L, y, z, col, len = 0.18) => NHOM(P, (Q) => VAT(Q, w, h, w2, h2, L, 0, 0, 0, col, len), { rx: -Math.PI / 2, y, z }) // đuôi thon dần về −z: mặt cắt w × h (tâm cao y, ở z) thu về w2 × h2 sau L, ngóc lên `len`
const CANH = (rx, z0, z1, vat = 0.25) => [[-rx, z0 + vat], [-rx, z1 - vat], [-rx + vat, z1], [rx - vat, z1], [rx, z1 - vat], [rx, z0 + vat], [rx - vat, z0], [-rx + vat, z0]] // cánh nhìn từ trên, bốn góc vát
const CANH_QUAT = (P, y, z, r, quay, col = GO[1]) => NHOM(P, (Q) => BOX(Q, 0.16, 2 * r, 0.05, 0, 0, 0, col), { rz: quay, y, z }) // cánh quạt hai lá ở mũi
const BAY = [
  {
    ma: 'xe-may-bay-canh-quat', ten: 'Máy bay cánh quạt', nhom: 'bay', rong: 5.6, dai: 4.7, kieu: 'ngoi', ngoi: [[0, 1.0, 0.14], [0, 1.0, -0.51]],
    quat: [{ x: 0, y: 1.1, z: 2.16, truc: 'z', r: 0.95 }],
    ve: (P, o) => NHOM(P, (Q) => {
      const mau = mauXe(o), canh = CANH(2.5, -0.1, 0.95)
      HONG(Q, [[-1.2, 0.72], [1.0, 0.72], [1.3, 0.85], [1.3, 1.4], [1.0, 1.5], [-1.2, 1.5]], 0.9, 0, mau)    // thân
      DUOI_VAT(Q, 0.9, 0.78, 0.26, 0.36, 1.5, 1.11, -1.2, mau, 0.17)
      ONG(Q, [0, 1.1, 1.3], [0, 1.1, 1.62], 0.4, KL, 8, 0.33); ONG(Q, [0, 1.1, 1.62], [0, 1.1, 1.9], 0.13, VANG, 6, 0.02) // nắp máy, chóp mũi
      CANH_QUAT(Q, 1.1, 1.72, 0.95, o.quay ?? 0.6)
      DAY(Q, canh, 0.76, 0.1, KEM); DAY(Q, canh.map(([x, z]) => [x, z + 0.25]), 2.05, 0.1, KEM)              // hai tầng cánh, tầng trên nhô ra trước
      for (const s of [-1, 1]) {
        THANH(Q, [s * 1.7, 0.86, 0.75], [s * 1.7, 2.05, 1.0], 0.07, GO[1]); THANH(Q, [s * 1.7, 0.86, 0.1], [s * 1.7, 2.05, 0.35], 0.07, GO[1]) // thanh chống giữa hai tầng cánh
        LOP(Q, 0.3, 0.16, s * 0.78, 0.3, 0.75, 8, s); THANH(Q, [s * 0.78, 0.3, 0.75], [s * 0.4, 0.8, 0.6], 0.08, KL) // bánh và càng
      }
      DAY(Q, [[-1.1, -2.75], [-1.1, -2.35], [-0.5, -2.05], [0.5, -2.05], [1.1, -2.35], [1.1, -2.75]], 1.3, 0.08, KEM) // cánh đuôi ngang
      HONG(Q, [[-2.78, 1.4], [-2.72, 2.15], [-2.4, 2.2], [-1.95, 1.42]], 0.08, 0, mau)                        // đuôi đứng
      THANH(Q, [0, 1.05, -2.45], [0, 0.04, -2.72], 0.07, KL)                                                  // chống đuôi
      for (const z of [-0.3, -0.95]) BOX(Q, 0.56, 0.02, 0.5, 0, 1.505, z, toi(mau, 0.5))                       // hai khoang lái hở
      HOPX(Q, 0.5, 0.26, 0.04, 0, 1.6, 0.02, KINH, -0.35)                                                     // kính chắn gió
    }, { z: 0.44 }),
  },
  {
    ma: 'xe-truc-thang', ten: 'Trực thăng', nhom: 'bay', rong: 6, dai: 6.2, kieu: 'ngoi', ngoi: [[0.36, 0.95, 1.38], [-0.36, 0.95, 1.38], [0, 0.95, 0.53]],
    quat: [{ x: 0, y: 2.84, z: 0.68, truc: 'y', r: 2.7 }, { x: 0.16, y: 2.1, z: -2.62, truc: 'x', r: 0.5 }],
    ve: (P, o) => NHOM(P, (Q) => {
      const mau = mauXe(o), quay = o.quay ?? 0.5
      HONG(Q, [[-1.0, 0.45], [0.9, 0.45], [1.4, 0.8], [1.45, 1.25], [1.05, 1.95], [0.3, 2.15], [-0.7, 2.15], [-1.1, 1.7]], 1.5, 0, mau) // buồng lái
      HONG(Q, [[0.45, 1.0], [1.46, 1.0], [1.49, 1.26], [1.08, 1.985], [0.45, 2.14]], 1.54, 0, KINH)            // kính bầu phía trước
      BOX(Q, 1.54, 0.5, 0.55, 0, 1.6, -0.2, KINH); BOX(Q, 1.53, 0.12, 1.3, 0, 0.82, -0.25, KEM)                // cửa sổ sau, sọc thân
      BOX(Q, 0.8, 0.3, 1.1, 0, 2.28, -0.35, toi(mau))                                                         // nắp máy
      CYL(Q, 0.09, 0.11, 0.42, 0, 2.6, -0.2, KL, 6); CYL(Q, 0.2, 0.2, 0.1, 0, 2.84, -0.2, DEN, 6)
      for (const k of [0, 1]) BOX(Q, 5.4, 0.05, 0.26, 0, 2.84, -0.2, YEN, quay + k * Math.PI / 2)              // cánh quạt chính bốn lá
      DUOI_VAT(Q, 0.5, 0.6, 0.2, 0.26, 2.5, 1.6, -1.0, mau, 0.2)                                              // cần đuôi
      HONG(Q, [[-3.55, 1.5], [-3.7, 2.55], [-3.4, 2.55], [-3.1, 1.85]], 0.1, 0, mau); BOX(Q, 1.2, 0.06, 0.4, 0, 1.8, -2.9, KEM)
      NHOM(Q, (R) => { BOX(R, 0.04, 1.0, 0.14, 0, 0, 0, YEN); BOX(R, 0.04, 0.14, 1.0, 0, 0, 0, YEN) }, { rx: 0.4, x: 0.16, y: 2.1, z: -3.5 }) // cánh quạt đuôi
      BOX(Q, 0.14, 0.14, 0.14, 0.1, 2.1, -3.5, KL)
      for (const s of [-1, 1]) {
        THANH(Q, [s * 0.8, 0.05, -1.1], [s * 0.8, 0.05, 1.2], 0.1, KL); THANH(Q, [s * 0.8, 0.05, 1.2], [s * 0.8, 0.28, 1.55], 0.1, KL) // càng trượt
        for (const z of [-0.6, 0.7]) THANH(Q, [s * 0.8, 0.08, z], [s * 0.55, 0.55, z], 0.08, KL)
      }
      BOX(Q, 0.24, 0.12, 0.1, 0, 0.72, 1.31, DV)
    }, { z: 0.88 }),
  },
  {
    ma: 'xe-thuy-phi-co', ten: 'Thuỷ phi cơ', nhom: 'bay', rong: 6.6, dai: 5.5, kieu: 'ngoi', dauNuoc: true,
    ngoi: [[0.27, 1.25, 0.85], [-0.27, 1.25, 0.85], [0.27, 1.25, 0.05], [-0.27, 1.25, 0.05]], quat: [{ x: 0, y: 1.5, z: 2.42, truc: 'z', r: 0.85 }],
    ve: (P, o) => NHOM(P, (Q) => {
      const mau = mauXe(o)
      for (const s of [-1, 1]) {
        HONG(Q, [[-2.0, 0.28], [-1.75, 0], [1.55, 0], [2.15, 0.42], [1.95, 0.55], [-2.0, 0.55]], 0.52, s * 1.0, KEM) // hai phao
        BOX(Q, 0.3, 0.02, 2.6, s * 1.0, 0.56, -0.1, mau)
        for (const z of [-0.6, 0.8]) THANH(Q, [s * 1.0, 0.55, z], [s * 0.5, 1.12, z], 0.08, KL)
        THANH(Q, [s * 0.55, 1.15, 0.15], [s * 2.0, 2.42, 0.15], 0.07, KL)                                      // thanh chống cánh
      }
      THANH(Q, [-1.0, 0.48, 0.8], [1.0, 0.48, 0.8], 0.07, KL)
      HONG(Q, [[-1.3, 1.05], [1.0, 1.05], [1.45, 1.25], [1.45, 1.8], [1.0, 1.95], [0.55, 2.4], [-0.9, 2.4], [-1.3, 2.0]], 1.1, 0, mau) // thân có buồng kín
      DUOI_VAT(Q, 1.1, 0.95, 0.26, 0.36, 1.9, 1.525, -1.3, mau, 0.2)
      HONG(Q, [[-0.8, 1.82], [1.02, 1.82], [1.021, 1.971], [0.571, 2.421], [0.5, 2.3], [-0.8, 2.3]], 1.14, 0, KINH) // kính chắn gió và cửa sổ
      BOX(Q, 1.16, 0.5, 0.08, 0, 2.06, 0.1, mau); BOX(Q, 1.12, 0.1, 2.3, 0, 1.6, -0.15, KEM)
      DAY(Q, CANH(3.0, -0.5, 0.72, 0.28), 2.4, 0.12, KEM)                                                     // một tầng cánh trên nóc
      ONG(Q, [0, 1.5, 1.45], [0, 1.5, 1.75], 0.4, KL, 8, 0.33); ONG(Q, [0, 1.5, 1.75], [0, 1.5, 2.0], 0.13, VANG, 6, 0.02)
      CANH_QUAT(Q, 1.5, 1.87, 0.85, o.quay ?? 0.6)
      DAY(Q, [[-1.15, -3.2], [-1.15, -2.8], [-0.5, -2.5], [0.5, -2.5], [1.15, -2.8], [1.15, -3.2]], 1.75, 0.08, KEM)
      HONG(Q, [[-3.25, 1.85], [-3.2, 2.75], [-2.85, 2.8], [-2.35, 1.9]], 0.08, 0, mau)
    }, { z: 0.55 }),
  },
  {
    ma: 'xe-du-luon', ten: 'Dù lượn', nhom: 'bay', rong: 6, dai: 1.7, kieu: 'ngoi', ngoi: [[0, 0.82, 0.1]],
    ve: (P, o) => {
      const mau = mauXe(o), R = 3.3, YC = 2.0 // vòm dù là cung tròn bán kính R, tâm cao YC, chia 7 ô xen màu
      const oDu = (i) => { const a = i * 16 * Math.PI / 180; return [R * Math.sin(a), YC + R * Math.cos(a), a] }
      for (let i = -3; i <= 3; i++) {
        const [x, y, a] = oDu(i), col = i % 2 ? KEM : mau
        NHOM(P, (Q) => { BOX(Q, 0.95, 0.16, 1.5, 0, 0, 0, col); BOX(Q, 0.95, 0.22, 0.2, 0, -0.01, 0.72, toi(col)) }, { rz: -a, x, y, z: 0.15 }) // ô dù, mép trước dày
      }
      for (const s of [-1, 1]) {
        for (const i of [1, 2, 3]) { const [x, y] = oDu(s * i); THANH(P, [s * 0.32, 1.85, 0.1], [x * 0.97, y - 0.1, 0.15], 0.04, KEM) } // dây dù
        THANH(P, [s * 0.3, 0.9, -0.1], [s * 0.32, 1.85, 0.1], 0.05, DEN)                                        // đai vai
        BOX(P, 0.1, 0.14, 0.06, s * 0.32, 1.6, 0.32, DO)                                                       // tay lái
      }
      HONG(P, [[-0.42, 0.5], [0.45, 0.5], [0.62, 0.68], [0.45, 0.78], [-0.2, 0.78], [-0.3, 1.45], [-0.48, 1.45], [-0.55, 0.62]], 0.56, 0, YEN) // ghế đai có tựa lưng
      BOX(P, 0.5, 0.05, 0.6, 0, 0.8, 0.12, mau); BOX(P, 0.5, 0.6, 0.22, 0, 1.05, -0.62, mau)                    // đệm ngồi, ba lô
    },
  },
  {
    ma: 'xe-ten-lua', ten: 'Tên lửa nhỏ', nhom: 'bay', rong: 3.2, dai: 2.2, kieu: 'ngoi', ngoi: [[0, 1.6, 0.1]],
    ve: (P, o) => {
      const mau = mauXe(o), PHA = Math.PI / 8 // xoay nửa cạnh để thân có mặt phẳng quay về +z (gắn cửa sổ tròn)
      TRON_XOAY(P, [[0.36, 0.3], [0.5, 0.6]], DEN, 8, PHA)                                                    // loa phụt
      TRON_XOAY(P, [[0.5, 0.6], [0.84, 1.35], [0.88, 2.3], [0.74, 3.15]], KEM, 8, PHA)                         // thân
      TRON_XOAY(P, [[0.87, 1.5], [0.88, 1.74]], mau, 8, PHA)                                                  // đai màu
      TRON_XOAY(P, [[0.74, 3.15], [0.5, 3.75], [0.2, 4.2], [0, 4.32]], mau, 8, PHA)                            // chóp mũi
      for (let k = 0; k < 4; k++) NHOM(P, (Q) => HONG(Q, [[0.5, 1.6], [1.45, 0.6], [1.45, 0], [1.2, 0], [0.45, 0.7]], 0.1, 0, mau), { ry: Math.PI / 4 + k * Math.PI / 2 }) // bốn vây cũng là chân đứng
      TRUN(P, 0.36, 0.12, 0, 2.35, 0.79, KL, 8, 'z'); { const g = new THREE.CircleGeometry(0.27, 8); g.translate(0, 2.35, 0.86); THEM(P, g, KINH) } // cửa sổ tròn
      for (const [x, y] of [[0.6, 0.85], [0.74, 1.2], [0.81, 1.55]]) BOX(P, 0.08, 0.05, 0.36, x, y, 0, KL)     // bậc thang
      BOX(P, 0.04, 0.85, 0.5, 0.815, 2.35, 0, mau)                                                            // cửa
      BOX(P, 0.04, 0.4, 0.04, 0, 4.5, 0, KL); HAT(P, 0.09, 0, 4.74, 0, VANG)                                  // cần thu sóng
    },
  },
  {
    ma: 'xe-dia-bay', ten: 'Đĩa bay', nhom: 'bay', rong: 4.8, dai: 4.1, kieu: 'ngoi', ngoi: [[0, 1.15, 0]],
    ve: (P, o) => {
      const mau = mauXe(o)
      TRON_XOAY(P, [[0, 0.62], [0.6, 0.62], [1.95, 1.0], [2.05, 1.1]], toi(mau), 10)                           // bụng đĩa
      TRON_XOAY(P, [[2.05, 1.1], [2.05, 1.2]], KEM, 10)                                                       // vành
      TRON_XOAY(P, [[2.05, 1.2], [1.25, 1.5], [0.85, 1.56]], mau, 10)                                         // lưng đĩa
      TRON_XOAY(P, [[0.85, 1.56], [0.8, 1.95], [0.5, 2.3], [0, 2.42]], KINH, 10)                              // vòm kính
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; HAT(P, 0.13, 1.65 * Math.sin(a), 1.4, 1.65 * Math.cos(a), k % 2 ? SANG_XANH : VANG) } // đèn quanh lưng
      for (let k = 0; k < 3; k++) { const a = k * 2 * Math.PI / 3, c = Math.sin(a), d = Math.cos(a); THANH(P, [0.9 * c, 0.8, 0.9 * d], [1.4 * c, 0.06, 1.4 * d], 0.08, KL); BOX(P, 0.3, 0.06, 0.3, 1.4 * c, 0.03, 1.4 * d, KL, a) } // ba chân
      BOX(P, 0.04, 0.4, 0.04, 0, 2.6, 0, KL); HAT(P, 0.09, 0, 2.84, 0, DO)
    },
  },
  {
    ma: 'xe-van-bay', ten: 'Ván bay', nhom: 'bay', rong: 1.8, dai: 1.95, kieu: 'dung', ngoi: [[0, 0.88, 0]],
    ve: (P, o) => {
      const mau = mauXe(o)
      BOX(P, 0.52, 0.1, 1.0, 0, 0.37, 0, mau)                                                                 // tấm ván nối hai vòng nâng
      for (const s of [-1, 1]) {
        CYL(P, 0.34, 0.3, 0.16, 0, 0.3, s * 0.62, KL, 8); DIA(P, 0.21, 0, 0.392, s * 0.62, SANG_XANH, 8)         // vòng nâng, lõi sáng nhìn từ trên
        CYL(P, 0.2, 0.28, 0.14, 0, 0.07, s * 0.62, SANG_XANH, 6)                                               // luồng sáng đẩy xuống đất
        BOX(P, 0.42, 0.02, 0.3, 0, 0.43, s * 0.25, YEN)                                                       // chỗ đặt chân
        BOX(P, 0.04, 0.11, 1.0, s * 0.27, 0.37, 0, KEM)                                                       // nẹp hai bên
      }
      BOX(P, 0.3, 0.06, 0.05, 0, 0.3, -0.97, DO); BOX(P, 0.2, 0.06, 0.05, 0, 0.3, 0.97, DV)                    // đèn đuôi, đèn mũi
    },
  },
  {
    ma: 'xe-cabin-cap-treo', ten: 'Cabin cáp treo', nhom: 'bay', rong: 3.2, dai: 3.8, kieu: 'ngoi', ngoi: [[0.38, 0.62, 0], [-0.38, 0.62, 0]], cap: { y: 3.475 },
    ve: (P, o) => {
      const mau = mauXe(o)
      BOX(P, 1.1, 0.1, 1.4, 0, 0.05, 0, XAM); VAT(P, 1.3, 1.7, 1.7, 2.1, 0.9, 0, 0.1, 0, mau)                  // đế, thân dưới loe
      BOX(P, 1.76, 0.1, 2.16, 0, 1.05, 0, KEM); BOX(P, 1.62, 0.8, 2.02, 0, 1.5, 0, KINH)                       // nẹp, vòng kính
      for (const sx of [-1, 1]) { for (const sz of [-1, 1]) BOX(P, 0.14, 0.8, 0.14, sx * 0.78, 1.5, sz * 0.98, mau); BOX(P, 0.1, 0.8, 0.1, sx * 0.8, 1.5, 0, mau) }
      VAT(P, 1.76, 2.16, 1.3, 1.6, 0.28, 0, 1.9, 0, mau); BOX(P, 1.0, 0.06, 1.2, 0, 2.21, 0, KEM)              // mái
      BOX(P, 0.16, 0.8, 0.16, 0, 2.6, 0, KL); THANH(P, [0, 2.95, 0], [0.13, 3.4, 0], 0.12, KL); BOX(P, 0.08, 0.4, 1.0, 0.13, 3.55, 0, KL) // tay treo
      for (const s of [-1, 1]) BANH(P, 0.2, 0.12, 0, 3.72, s * 0.34, DEN, 8)                                   // hai bánh lăn trên dây
      ONG(P, [0, 3.475, -1.9], [0, 3.475, 1.9], 0.045, DEN, 5)                                                // một đoạn dây cáp
      BOX(P, 0.4, 0.1, 0.1, 0, 0.75, 1.0, DV)
    },
  },
]

// Thứ tự nhóm ở trang xem và ở tủ xe. Mã gốc không đổi khi một xe đổi nhóm.
export const NHOM_XE = [
  ['xe-dap', 'Xe đạp'], ['xe-may', 'Xe máy'], ['truot', 'Đồ trượt'], ['tre-em', 'Xe của bé'], ['bon-banh', 'Ô tô'], ['ban-hang', 'Xe bán hàng'],
  ['cong-viec', 'Xe công việc'], ['duoi-nuoc', 'Thuyền ao hồ'], ['bien', 'Tàu thuyền biển'], ['tren-troi', 'Trên trời'], ['bay', 'Phương tiện bay'], ['duong-ray', 'Đường ray'],
]
const TAT_CA = [...HAI_BANH, ...XE_DAP_2, ...XE_MAY, ...BON_BANH, ...CONG_VIEC, ...DUOI_NUOC, ...BIEN, ...TREN_TROI, ...BAY, ...DUONG_RAY]
export const DANH_MUC = [...NHOM_XE.flatMap(([n]) => TAT_CA.filter((it) => it.nhom === n)), ...TAT_CA.filter((it) => !NHOM_XE.some(([n]) => n === it.nhom))]
