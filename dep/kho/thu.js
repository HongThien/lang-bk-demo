// KHO HÌNH — MẢNG THÚ (thú cưng đi theo em, thú trong sở thú của lớp, cá của hồ câu, thú biển, chim, thú nông trại, kỳ thú, thú theo vùng, trứng theo bậc). Luật: PHONG-CACH.md.
// Chưa có gì của file này được ../main.js nhập.
// Thú đặt ở gốc toạ độ, chân chạm y = 0, ĐẦU hướng +z. Cá: bụng ở y = 0, đầu hướng +z.
// Mỗi con khai báo: nhom ('cung' thú cưng | 'so-thu' | 'ca' | 'bien' | 'chim' | 'nong-trai' | 'ky-thu' | 'vung' thú theo vùng | 'trung' trứng ấp), bac ('thuong' | 'hiem' | 'su-thi' | 'huyen-thoai'), cao, dai,
//   rong (bề ngang ô lưới ở trang xem), loaiDao: mã loài tương ứng bên game Bắt thú của Đảo của em nếu là cùng một loài (không có thì bỏ trống).
// Cá (nhom 'ca') ghi thêm noi = chỗ câu được: 'ho' (ao hồ) | 'song' | 'bien'. Thú theo vùng (nhom 'vung') ghi thêm vung: 'tuyet' | 'sa-mac' | 'nhiet-doi' (đúng tên vùng của kho cây) | 'dem' (thú đêm).
// `bay: true` = con vẽ ở DÁNG BAY (cánh dang): điểm thấp nhất vẫn ở y = 0, nơi dùng tự nâng lên độ cao muốn bay. Không ghi `bay` = dáng đứng / đậu trên mặt đất.
// Trong `ve`, mỗi phần cơ thể là MỘT đoạn riêng có ghi chú (thân · chân · đầu · tai · mặt · đuôi · cánh) để sau này tách ra làm chuyển động.
// Màu lông đổi được: `o.mau` (không có thì `o.pick` trong vài màu lông của loài).
//
// CẦN THÊM Ở LÕI: HOPX (hộp xoay đủ ba trục) · THANH (hộp nối hai điểm) · NON (chóp / nón xoay được: sừng, mỏ, gai) · MANH (tấm đa giác có bề dày: tai nhọn, vây, cánh, đuôi)
//   · DIA (đĩa tròn dựng đứng, mặt hướng +z) · toi / nhat (làm đậm / nhạt một màu) · TIEN (tiện tròn theo biên dạng, bỏ tam giác dẹt ở trục; kho thưởng cũng đang viết riêng một bản)
//   · NGOC (hạt tám mặt co giãn được). Lõi đã có HOPX / THANH / NON / DIA / toi / nhat nhưng khác chữ ký với bản ở đây nên file này chưa nhập. Đang viết tạm ngay dưới đây.
//   · NGHIENG (xoay cả một cụm hình quanh trục x rồi nâng lên, cùng kiểu với `co`): ca-sua (sứa bơi chếch) đang tự xoay ngay trong `ve`.
import * as THREE from 'three'
import { BOX, CYL, BALL, THEM, MAU } from './loi.js'

export const NGAN_SACH = 300 // tam giác tối đa một con

// ── hàm dựng tạm của mảng thú ──
const HOPX = (P, w, h, d, x, y, z, col, rx = 0, ry = 0, rz = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col) }
const _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _z = new THREE.Vector3(0, 0, 1)
// hộp nối hai điểm a → b (mặt cắt w × h): cổ, khúc thân, lông đuôi, râu
const THANH = (P, a, b, w, h, col) => { _v.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const g = new THREE.BoxGeometry(w, h, _v.length()); _q.setFromUnitVectors(_z, _v.normalize()); g.applyQuaternion(_q); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); THEM(P, g, col) }
// chóp: (x, y, z) là TÂM ĐÁY, đỉnh hướng +y rồi xoay rx (π/2 = chĩa về +z, −π/2 = chĩa về −z), rz (>0 = ngả sang −x)
const NON = (P, r, h, x, y, z, col, seg = 4, rx = 0, rz = 0) => { const g = new THREE.ConeGeometry(r, h, seg); if (seg === 4) g.rotateY(Math.PI / 4); g.translate(0, h / 2, 0); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); g.translate(x, y, z); THEM(P, g, col) }
// tấm đa giác dày `day`: tam giác = 8 tam giác, tứ giác = 12
const manh = (pts, day) => { const s = new THREE.Shape(); pts.forEach(([u, v], i) => (i ? s.lineTo(u, v) : s.moveTo(u, v))); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: day, bevelEnabled: false }); g.translate(0, 0, -day / 2); return g }
const MXY = (P, pts, day, z, col, ry = 0, x = 0) => { const g = manh(pts, day); if (ry) g.rotateY(ry); g.translate(x, 0, z); THEM(P, g, col) } // nhìn từ TRƯỚC: điểm [x, y], dày theo z
const MZY = (P, pts, day, x, col) => { const g = manh(pts, day); g.rotateY(-Math.PI / 2); g.translate(x, 0, 0); THEM(P, g, col) }               // nhìn từ HÔNG: điểm [z, y], dày theo x
const MXZ = (P, pts, day, y, col) => { const g = manh(pts, day); g.rotateX(Math.PI / 2); g.translate(0, y, 0); THEM(P, g, col) }                // nhìn từ TRÊN: điểm [x, z], dày theo y
const DIA = (P, r, day, x, y, z, col, seg = 8) => { const g = new THREE.CylinderGeometry(r, r, day, seg); g.rotateX(Math.PI / 2); g.translate(x, y, z); THEM(P, g, col) }
const _c = new THREE.Color(), _t = new THREE.Color('#ffffff')
const toi = (c, k = 0.78) => '#' + _c.set(c).multiplyScalar(k).getHexString()
const nhat = (c, k = 0.45) => '#' + _c.set(c).lerp(_t, k).getHexString()
// thu / phóng cả con (vẽ ở cỡ dễ tính rồi chỉnh về đúng chiều cao)
const co = (k, f) => (P, o) => { const Q = []; f(Q, o); for (const g of Q) { g.scale(k, k, k); P.push(g) } }

const DEN = MAU.den, KEM = MAU.kem, HONG = '#ff9fb0', CAM = '#ff9f1c', LUOI = '#ff7b8f'
// mặt kiểu nhân vật của phố: hai mắt đen to, hai má hồng (z = mặt trước của đầu)
const MAT = (P, dx, y, z, w = 0.1, h = 0.14) => { for (const s of [-1, 1]) BOX(P, w, h, 0.04, s * dx, y, z, DEN) }
const MA = (P, dx, y, z, w = 0.1, h = 0.06) => { for (const s of [-1, 1]) BOX(P, w, h, 0.03, s * dx, y, z, HONG) }

// ═════════ 1. THÚ CƯNG đi theo em (12) — cao 0,5–0,9 ═════════
const CUNG = [
  {
    ma: 'thu-meo', ten: 'Mèo', nhom: 'cung', bac: 'thuong', cao: 0.86, dai: 1, rong: 2,
    ve: co(0.8, (P, o) => {
      const long = o.mau || o.pick(['#f4a259', '#9a95a8', '#fff8e8', '#5b5270']), dam = toi(long, 0.78)
      // thân
      BOX(P, 0.44, 0.34, 0.6, 0, 0.37, -0.14, long)
      for (const z of [-0.06, -0.3]) BOX(P, 0.45, 0.06, 0.1, 0, 0.52, z, dam)             // hai sọc lưng
      // bốn chân (bàn chân trắng)
      for (const sx of [-0.14, 0.14]) for (const sz of [0.06, -0.34]) { BOX(P, 0.13, 0.16, 0.13, sx, 0.13, sz, long); BOX(P, 0.14, 0.06, 0.15, sx, 0.03, sz + 0.01, KEM) }
      // đầu
      BOX(P, 0.6, 0.48, 0.46, 0, 0.64, 0.32, long)
      // tai nhọn
      for (const s of [-1, 1]) { MXY(P, [[s * 0.3, 0.86], [s * 0.07, 0.86], [s * 0.23, 1.08]], 0.12, 0.3, long); MXY(P, [[s * 0.26, 0.87], [s * 0.13, 0.87], [s * 0.22, 1.0]], 0.02, 0.37, HONG) }
      // mặt
      MAT(P, 0.15, 0.69, 0.56)
      BOX(P, 0.26, 0.14, 0.04, 0, 0.52, 0.555, KEM)                                        // mõm trắng
      BOX(P, 0.07, 0.05, 0.04, 0, 0.56, 0.575, HONG)                                       // mũi
      // đuôi dựng, chóp đậm
      BOX(P, 0.1, 0.1, 0.2, 0, 0.46, -0.52, long); BOX(P, 0.1, 0.36, 0.1, 0, 0.68, -0.6, long); BOX(P, 0.11, 0.1, 0.11, 0, 0.9, -0.6, dam)
    }),
  },
  {
    ma: 'thu-cho', ten: 'Chó', nhom: 'cung', bac: 'thuong', cao: 0.85, dai: 1.23, rong: 2,
    ve: co(0.88, (P, o) => {
      const long = o.mau || o.pick(['#d9a877', '#c98b5e', '#fff8e8', '#f3d9b1']), dam = '#7a5530'
      // thân + vòng cổ
      BOX(P, 0.46, 0.36, 0.66, 0, 0.4, -0.16, long)
      BOX(P, 0.5, 0.08, 0.12, 0, 0.5, 0.12, '#e5484d'); BOX(P, 0.09, 0.09, 0.03, 0, 0.42, 0.185, MAU.vang)
      // bốn chân
      for (const sx of [-0.15, 0.15]) for (const sz of [0.06, -0.4]) BOX(P, 0.14, 0.24, 0.14, sx, 0.12, sz, long)
      // đầu
      BOX(P, 0.56, 0.46, 0.46, 0, 0.74, 0.3, long)
      // tai cụp
      for (const s of [-1, 1]) BOX(P, 0.1, 0.32, 0.24, s * 0.33, 0.76, 0.28, dam)
      // mặt: mõm, mũi, lưỡi, đốm quanh một mắt
      BOX(P, 0.3, 0.2, 0.18, 0, 0.62, 0.6, KEM); BOX(P, 0.12, 0.08, 0.06, 0, 0.7, 0.7, DEN); BOX(P, 0.09, 0.12, 0.03, 0, 0.5, 0.67, LUOI)
      BOX(P, 0.2, 0.2, 0.02, 0.16, 0.83, 0.53, dam)
      MAT(P, 0.15, 0.83, 0.54, 0.09, 0.12)
      // đuôi vểnh
      HOPX(P, 0.1, 0.34, 0.1, 0, 0.7, -0.54, long, -0.5)
    }),
  },
  {
    ma: 'thu-tho', ten: 'Thỏ', nhom: 'cung', bac: 'thuong', cao: 0.9, dai: 0.72, rong: 2,
    ve: co(0.86, (P, o) => {
      const long = o.mau || o.pick(['#fff8e8', '#e8e4f0', '#d9a877', '#a9a4b8'])
      // thân (ngồi)
      BOX(P, 0.42, 0.34, 0.46, 0, 0.23, -0.1, long)
      // chân: hai chân trước nhỏ, hai bàn chân sau dài
      for (const s of [-1, 1]) { BOX(P, 0.11, 0.12, 0.14, s * 0.12, 0.06, 0.18, long); BOX(P, 0.14, 0.1, 0.3, s * 0.22, 0.05, -0.06, long) }
      // đầu
      BOX(P, 0.5, 0.4, 0.42, 0, 0.52, 0.14, long)
      // tai dài: một tai dựng, một tai gập
      BOX(P, 0.12, 0.34, 0.08, -0.13, 0.88, 0.06, long); BOX(P, 0.06, 0.26, 0.02, -0.13, 0.87, 0.105, HONG)
      BOX(P, 0.12, 0.2, 0.08, 0.13, 0.81, 0.06, long); BOX(P, 0.12, 0.08, 0.2, 0.13, 0.94, 0.12, long); BOX(P, 0.06, 0.14, 0.02, 0.13, 0.8, 0.105, HONG)
      // mặt
      MAT(P, 0.13, 0.56, 0.36, 0.09, 0.12); BOX(P, 0.07, 0.05, 0.04, 0, 0.47, 0.36, HONG); MA(P, 0.2, 0.46, 0.355)
      // đuôi bông
      BALL(P, 0.11, 0, 0.26, -0.36, KEM)
    }),
  },
  {
    ma: 'thu-hamster', ten: 'Chuột hamster', nhom: 'cung', bac: 'thuong', cao: 0.53, dai: 0.77, rong: 2,
    ve: (P, o) => {
      const long = o.mau || o.pick(['#f2b872', '#e0a060', '#c9ccd6', '#f7d9a0'])
      // thân nhỏ + sọc lưng
      BOX(P, 0.42, 0.3, 0.4, 0, 0.19, -0.12, long)
      BOX(P, 0.14, 0.03, 0.41, 0, 0.34, -0.12, toi(long, 0.68))
      // hai chân
      for (const s of [-1, 1]) BOX(P, 0.12, 0.05, 0.16, s * 0.15, 0.025, -0.04, HONG)
      // đầu to hơn thân
      BOX(P, 0.5, 0.36, 0.3, 0, 0.26, 0.16, long)
      // tai tròn
      for (const s of [-1, 1]) { BOX(P, 0.12, 0.1, 0.06, s * 0.17, 0.48, 0.12, long); BOX(P, 0.07, 0.06, 0.02, s * 0.17, 0.475, 0.155, HONG) }
      // mặt: mảng trắng, má phính, mắt, mũi
      BOX(P, 0.3, 0.2, 0.04, 0, 0.19, 0.3, KEM)
      for (const s of [-1, 1]) BOX(P, 0.14, 0.15, 0.12, s * 0.22, 0.2, 0.25, KEM)
      MAT(P, 0.11, 0.34, 0.31, 0.07, 0.09); BOX(P, 0.05, 0.04, 0.03, 0, 0.27, 0.325, HONG)
      // hai tay ôm hạt hướng dương
      for (const s of [-1, 1]) BOX(P, 0.07, 0.06, 0.08, s * 0.08, 0.13, 0.34, long)
      BOX(P, 0.07, 0.12, 0.04, 0, 0.17, 0.38, MAU.xam[0])
      // đuôi
      BOX(P, 0.06, 0.06, 0.06, 0, 0.1, -0.34, HONG)
    },
  },
  {
    ma: 'thu-vet', ten: 'Vẹt', nhom: 'cung', bac: 'thuong', cao: 0.84, dai: 0.72, rong: 2,
    ve: co(0.82, (P, o) => {
      const bo = o.pick([['#e5484d', '#3a8fd9'], ['#3fa55b', '#f5c542'], ['#3a8fd9', '#f5c542'], ['#f5c542', '#3fa55b']])
      const long = o.mau || bo[0], canh = o.mau ? toi(long, 0.7) : bo[1]
      // thân
      BOX(P, 0.32, 0.36, 0.3, 0, 0.36, 0, long)
      BOX(P, 0.2, 0.22, 0.03, 0, 0.33, 0.155, nhat(long, 0.4))                             // ngực nhạt
      // hai chân
      for (const s of [-1, 1]) { BOX(P, 0.07, 0.18, 0.07, s * 0.08, 0.09, 0.02, MAU.da[0]); BOX(P, 0.1, 0.04, 0.16, s * 0.08, 0.02, 0.05, MAU.da[0]) }
      // đầu
      BOX(P, 0.36, 0.3, 0.32, 0, 0.67, 0.04, long)
      MZY(P, [[-0.1, 0.8], [0.1, 0.8], [-0.16, 1.02]], 0.08, 0, canh)                      // mào
      // mặt: mảng trắng, mắt, mỏ khoằm
      BOX(P, 0.3, 0.13, 0.03, 0, 0.73, 0.2, KEM); MAT(P, 0.1, 0.73, 0.21, 0.07, 0.09)
      BOX(P, 0.12, 0.08, 0.14, 0, 0.63, 0.26, '#ffd23f'); BOX(P, 0.08, 0.1, 0.05, 0, 0.57, 0.31, MAU.xam[0])
      // cánh
      for (const s of [-1, 1]) { BOX(P, 0.06, 0.3, 0.26, s * 0.19, 0.37, -0.03, canh); BOX(P, 0.065, 0.1, 0.27, s * 0.19, 0.25, -0.04, '#ffd23f') }
      // đuôi dài
      HOPX(P, 0.14, 0.46, 0.06, 0, 0.15, -0.32, canh, 1.1)
    }),
  },
  {
    ma: 'thu-rua', ten: 'Rùa', nhom: 'cung', bac: 'thuong', cao: 0.51, dai: 1.27, rong: 2,
    ve: (P, o) => {
      const mai = o.mau || o.pick(['#4f7f5a', '#6b8fb5', '#8a5a44', '#58a6a0']), da = '#a8d672'
      // thân: yếm + mai hai tầng
      BOX(P, 0.62, 0.08, 0.72, 0, 0.14, -0.05, '#f3e3a3')
      BOX(P, 0.66, 0.16, 0.76, 0, 0.26, -0.05, mai)
      BOX(P, 0.5, 0.12, 0.6, 0, 0.4, -0.05, mai)
      BOX(P, 0.3, 0.06, 0.4, 0, 0.48, -0.05, nhat(mai, 0.35))
      // bốn chân
      for (const sx of [-0.34, 0.34]) for (const sz of [0.22, -0.32]) BOX(P, 0.16, 0.14, 0.18, sx, 0.07, sz, da)
      // đầu (cổ vươn ra)
      BOX(P, 0.16, 0.14, 0.14, 0, 0.26, 0.36, da)
      BOX(P, 0.3, 0.28, 0.28, 0, 0.36, 0.5, da)
      MAT(P, 0.08, 0.4, 0.645, 0.07, 0.09); MA(P, 0.11, 0.3, 0.64, 0.06, 0.04)
      // đuôi
      MZY(P, [[-0.42, 0.22], [-0.42, 0.1], [-0.6, 0.12]], 0.1, 0, da)
    },
  },
  {
    ma: 'thu-ga-con', ten: 'Gà con', nhom: 'cung', bac: 'thuong', cao: 0.57, dai: 0.55, rong: 2,
    ve: co(0.76, (P, o) => {
      const long = o.mau || o.pick(['#ffd23f', '#ffe27a', '#fff2b3'])
      // thân
      BOX(P, 0.4, 0.3, 0.42, 0, 0.25, -0.04, long)
      // hai chân
      for (const s of [-1, 1]) { BOX(P, 0.05, 0.1, 0.05, s * 0.09, 0.05, 0, CAM); BOX(P, 0.1, 0.03, 0.14, s * 0.09, 0.015, 0.03, CAM) }
      // đầu + mào
      BOX(P, 0.38, 0.32, 0.34, 0, 0.52, 0.06, long)
      BOX(P, 0.06, 0.08, 0.16, 0, 0.71, 0.04, '#ff5a5a')
      // mặt
      MAT(P, 0.1, 0.55, 0.235, 0.07, 0.09); MA(P, 0.15, 0.47, 0.23, 0.07, 0.045)
      NON(P, 0.07, 0.12, 0, 0.5, 0.22, CAM, 4, Math.PI / 2)                                // mỏ nhọn
      // cánh
      for (const s of [-1, 1]) BOX(P, 0.06, 0.16, 0.22, s * 0.22, 0.27, -0.04, toi(long, 0.9))
      // đuôi
      MZY(P, [[-0.25, 0.4], [-0.25, 0.26], [-0.38, 0.44]], 0.2, 0, long)
    }),
  },
  {
    ma: 'thu-vit-con', ten: 'Vịt con', nhom: 'cung', bac: 'thuong', cao: 0.58, dai: 0.81, rong: 2,
    ve: co(0.8, (P, o) => {
      const long = o.mau || o.pick(['#ffe27a', '#fff8e8', '#ffd23f'])
      // thân dài, thấp
      BOX(P, 0.4, 0.26, 0.54, 0, 0.22, -0.08, long)
      // hai chân có màng
      for (const s of [-1, 1]) { BOX(P, 0.05, 0.1, 0.05, s * 0.1, 0.05, -0.04, CAM); BOX(P, 0.14, 0.03, 0.18, s * 0.1, 0.015, 0, CAM) }
      // đầu + chỏm lông
      BOX(P, 0.36, 0.32, 0.32, 0, 0.5, 0.16, long)
      BOX(P, 0.08, 0.08, 0.08, 0, 0.69, 0.1, long)
      // mặt: mỏ bẹt
      MAT(P, 0.1, 0.55, 0.325, 0.07, 0.09); MA(P, 0.15, 0.47, 0.32, 0.07, 0.045)
      BOX(P, 0.24, 0.07, 0.18, 0, 0.43, 0.4, CAM)
      // cánh
      for (const s of [-1, 1]) BOX(P, 0.06, 0.14, 0.3, s * 0.22, 0.24, -0.1, toi(long, 0.9))
      // đuôi vểnh
      MZY(P, [[-0.35, 0.35], [-0.35, 0.2], [-0.52, 0.42]], 0.24, 0, long)
    }),
  },
  {
    ma: 'thu-heo-con', ten: 'Heo con', nhom: 'cung', bac: 'thuong', cao: 0.7, dai: 0.99, rong: 2,
    ve: co(0.8, (P, o) => {
      const long = o.mau || o.pick(['#ffb7c5', '#ffc9b0', '#f7a8b8']), dam = toi(long, 0.8)
      // thân
      BOX(P, 0.56, 0.42, 0.66, 0, 0.36, -0.14, long)
      // bốn chân (móng đậm)
      for (const sx of [-0.17, 0.17]) for (const sz of [0.06, -0.36]) { BOX(P, 0.15, 0.12, 0.15, sx, 0.11, sz, long); BOX(P, 0.16, 0.05, 0.16, sx, 0.025, sz, dam) }
      // đầu
      BOX(P, 0.58, 0.46, 0.4, 0, 0.46, 0.34, long)
      // tai
      for (const s of [-1, 1]) MXY(P, [[s * 0.31, 0.64], [s * 0.1, 0.68], [s * 0.27, 0.88]], 0.08, 0.36, dam)
      // mặt: mõm có hai lỗ mũi
      BOX(P, 0.24, 0.16, 0.1, 0, 0.4, 0.58, dam)
      for (const s of [-1, 1]) BOX(P, 0.05, 0.07, 0.02, s * 0.055, 0.4, 0.635, toi(long, 0.5))
      MAT(P, 0.17, 0.53, 0.55, 0.08, 0.11); MA(P, 0.23, 0.41, 0.545)
      // đuôi xoắn
      BOX(P, 0.07, 0.07, 0.1, 0, 0.48, -0.5, dam); BOX(P, 0.07, 0.14, 0.07, 0.04, 0.55, -0.56, dam); BOX(P, 0.12, 0.07, 0.07, 0, 0.62, -0.56, dam)
    }),
  },
  {
    ma: 'thu-cao-nho', ten: 'Cáo nhỏ', nhom: 'cung', bac: 'thuong', cao: 0.85, dai: 1.32, rong: 2,
    ve: co(0.76, (P, o) => {
      const long = o.mau || o.pick(['#f08a3c', '#e8703a', '#c9ccd6', '#f4a259']), tat = '#5a3a2e'
      // thân + ngực trắng
      BOX(P, 0.4, 0.32, 0.62, 0, 0.38, -0.16, long)
      BOX(P, 0.28, 0.2, 0.04, 0, 0.34, 0.155, KEM)
      // bốn chân (tất nâu)
      for (const sx of [-0.13, 0.13]) for (const sz of [0.04, -0.38]) BOX(P, 0.12, 0.24, 0.12, sx, 0.12, sz, tat)
      // đầu
      BOX(P, 0.56, 0.42, 0.42, 0, 0.64, 0.3, long)
      // tai nhọn to, chóp nâu
      for (const s of [-1, 1]) { MXY(P, [[s * 0.28, 0.83], [s * 0.06, 0.83], [s * 0.22, 1.12]], 0.1, 0.26, long); MXY(P, [[s * 0.25, 0.99], [s * 0.15, 0.99], [s * 0.22, 1.12]], 0.11, 0.26, tat) }
      // mặt: mõm nhọn trắng, má trắng
      BOX(P, 0.3, 0.18, 0.2, 0, 0.53, 0.56, KEM); BOX(P, 0.08, 0.06, 0.05, 0, 0.6, 0.67, DEN)
      for (const s of [-1, 1]) BOX(P, 0.13, 0.16, 0.03, s * 0.21, 0.53, 0.515, KEM)
      MAT(P, 0.15, 0.71, 0.52, 0.08, 0.11)
      // đuôi to xù, chóp trắng
      HOPX(P, 0.24, 0.24, 0.46, 0, 0.46, -0.66, long, 0.45); HOPX(P, 0.2, 0.2, 0.16, 0, 0.59, -0.93, KEM, 0.45)
    }),
  },
  {
    ma: 'thu-soc', ten: 'Sóc', nhom: 'cung', bac: 'thuong', cao: 0.87, dai: 0.67, rong: 2,
    ve: co(0.78, (P, o) => {
      const long = o.mau || o.pick(['#c0703a', '#a8763f', '#8d889c', '#d98a4e'])
      // thân (ngồi thẳng) + bụng
      BOX(P, 0.3, 0.34, 0.28, 0, 0.23, 0, long)
      BOX(P, 0.2, 0.26, 0.03, 0, 0.22, 0.145, KEM)
      // hai bàn chân sau
      for (const s of [-1, 1]) BOX(P, 0.11, 0.08, 0.24, s * 0.14, 0.04, 0.04, long)
      // hai tay ôm hạt dẻ
      for (const s of [-1, 1]) BOX(P, 0.07, 0.07, 0.14, s * 0.1, 0.3, 0.18, long)
      BOX(P, 0.13, 0.13, 0.1, 0, 0.3, 0.26, '#8a5a3c'); BOX(P, 0.15, 0.05, 0.12, 0, 0.385, 0.26, '#5a3a2e')
      // đầu
      BOX(P, 0.42, 0.34, 0.36, 0, 0.56, 0.06, long)
      // tai nhọn
      for (const s of [-1, 1]) MXY(P, [[s * 0.2, 0.72], [s * 0.06, 0.72], [s * 0.17, 0.94]], 0.08, 0, long)
      // mặt
      BOX(P, 0.18, 0.12, 0.03, 0, 0.48, 0.245, KEM); BOX(P, 0.06, 0.04, 0.03, 0, 0.52, 0.26, DEN)
      MAT(P, 0.12, 0.62, 0.25, 0.08, 0.1); MA(P, 0.17, 0.5, 0.245, 0.06, 0.05)
      // đuôi cuộn to, cao hơn đầu, chóp nhạt
      BOX(P, 0.28, 0.72, 0.22, 0, 0.48, -0.3, toi(long, 0.88))
      BOX(P, 0.28, 0.28, 0.36, 0, 0.98, -0.36, nhat(long, 0.35))
      BOX(P, 0.12, 0.6, 0.03, 0, 0.5, -0.42, nhat(long, 0.35))
    }),
  },
  {
    ma: 'thu-cun-bong', ten: 'Cún bông', nhom: 'cung', bac: 'thuong', cao: 0.78, dai: 0.91, rong: 2,
    ve: co(0.78, (P, o) => {
      const long = o.mau || o.pick(['#fff8e8', '#f3d9b1', '#e8c9a0', '#dcd7e8'])
      // thân bông
      BALL(P, 0.3, 0, 0.34, -0.14, long, 1, 0.9, 1.15)
      // bốn chân
      for (const sx of [-0.14, 0.14]) for (const sz of [0.04, -0.3]) BOX(P, 0.13, 0.16, 0.13, sx, 0.08, sz, long)
      // đầu bông to + hai tai bông
      BALL(P, 0.34, 0, 0.62, 0.2, long)
      for (const s of [-1, 1]) BALL(P, 0.15, s * 0.32, 0.6, 0.14, toi(long, 0.86), 0.75, 1.25, 0.8)
      // nơ trên đầu
      for (const s of [-1, 1]) BOX(P, 0.11, 0.1, 0.06, s * 0.09, 0.95, 0.2, '#ff8fab')
      BOX(P, 0.06, 0.06, 0.07, 0, 0.95, 0.2, '#ff5a8a')
      // mặt
      BOX(P, 0.2, 0.14, 0.14, 0, 0.55, 0.47, nhat(long, 0.5)); BOX(P, 0.09, 0.06, 0.04, 0, 0.6, 0.55, DEN); BOX(P, 0.07, 0.08, 0.03, 0, 0.47, 0.53, LUOI)
      for (const s of [-1, 1]) BOX(P, 0.08, 0.1, 0.1, s * 0.13, 0.7, 0.45, DEN)
      // đuôi bông
      BALL(P, 0.13, 0, 0.5, -0.48, long)
    }),
  },
]

// trăng khuyết (ngửa lên; quay = độ, xoay ngược chiều kim đồng hồ): 8 điểm cho MXY / MZY
const khuyet = (cx, cy, r, quay = 0) => {
  const q = quay * Math.PI / 180, cq = Math.cos(q), sq = Math.sin(q), p = []
  const them = (x, y) => p.push([cx + x * cq - y * sq, cy + x * sq + y * cq])
  for (const a of [160, 215, 270, 325, 20]) them(r * Math.cos(a * Math.PI / 180), r * Math.sin(a * Math.PI / 180))
  for (const a of [330, 270, 210]) them(0.7 * r * Math.cos(a * Math.PI / 180), 0.45 * r + 0.7 * r * Math.sin(a * Math.PI / 180))
  return p
}
// cánh phẳng: đa giác nhìn từ trên [x, z], đặt ở độ cao y rồi nghiêng quanh trục z (nghieng > 0: mép +x vểnh lên)
// tiện tròn: biên dạng pts = [[bán kính, y], …] quay quanh trục đứng, seg múi phẳng, bỏ tam giác dẹt ở trục (cùng cách dựng với trứng của kho thưởng).
// Mỗi đoạn biên dạng = 2 × seg tam giác, đoạn chạm trục = seg tam giác.
function TIEN(P, pts, seg, x, y, z, col, xoay = 0) {
  const p = new THREE.LatheGeometry(pts.map(([r, v]) => new THREE.Vector2(r, v)), seg).toNonIndexed().attributes.position.array, giu = []
  for (let i = 0; i < p.length; i += 9) {
    const ux = p[i + 3] - p[i], uy = p[i + 4] - p[i + 1], uz = p[i + 5] - p[i + 2], vx = p[i + 6] - p[i], vy = p[i + 7] - p[i + 1], vz = p[i + 8] - p[i + 2]
    const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx
    if (cx * cx + cy * cy + cz * cz > 1e-12) for (let k = 0; k < 9; k++) giu.push(p[i + k])
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(giu, 3)); g.computeVertexNormals()
  if (xoay) g.rotateY(xoay)
  g.translate(x, y, z); THEM(P, g, col)
}
// hạt tám mặt (8 tam giác): đốm, viên ngọc, tia lấp lánh
const NGOC = (P, r, x, y, z, col, sx = 1, sy = 1, sz = 1) => { const g = new THREE.OctahedronGeometry(r, 0); g.scale(sx, sy, sz); g.translate(x, y, z); THEM(P, g, col) }
const CANH = (P, pts, day, y, col, nghieng = 0) => { const g = manh(pts, day); g.rotateX(Math.PI / 2); if (nghieng) g.rotateZ(nghieng); g.translate(0, y, 0); THEM(P, g, col) }

// ═════════ 2. THÚ SỞ THÚ (24) — loaiDao = mã loài của Bắt thú bên Đảo của em ═════════
// Bên Đảo: 16 loài thường (mỗi loài có hai màu Thường và Hiếm) + 4 linh thú Sử thi + 2 linh thú Huyền thoại.
// Ở Làng mỗi loài một chuồng nên mỗi loài xếp MỘT bậc: loài hiền, quen xếp Thường; loài lạ, nổi bật xếp Hiếm. Voi và hươu cao cổ là loài thêm.
const SO_THU_THUONG = [
  {
    ma: 'thu-tho-la', ten: 'Thỏ Lá', nhom: 'so-thu', bac: 'thuong', cao: 1.22, dai: 0.95, rong: 2.5, loaiDao: 'tho',
    ve: co(0.7, (P) => {
      const than = '#f6f4dc', la = '#5fb869', la2 = '#8fdc8a'
      // thân + tấm lá trên lưng
      BOX(P, 0.5, 0.42, 0.7, 0, 0.42, -0.15, than)
      MXZ(P, [[0, -0.5], [0.22, -0.18], [0, 0.16], [-0.22, -0.18]], 0.04, 0.645, la)
      // bốn chân
      for (const sx of [-0.16, 0.16]) for (const sz of [0.08, -0.38]) BOX(P, 0.15, 0.22, 0.16, sx, 0.11, sz, than)
      // đầu
      BOX(P, 0.66, 0.54, 0.5, 0, 0.78, 0.34, than)
      // tai là hai chiếc lá to (có gân)
      for (const s of [-1, 1]) {
        MXY(P, [[s * 0.1, 1.02], [s * 0.4, 1.3], [s * 0.34, 1.74], [s * 0.04, 1.4]], 0.08, 0.3, la)
        MXY(P, [[s * 0.11, 1.06], [s * 0.16, 1.06], [s * 0.33, 1.66], [s * 0.3, 1.66]], 0.1, 0.3, la2)
      }
      // mặt
      MAT(P, 0.17, 0.82, 0.6, 0.11, 0.15); BOX(P, 0.08, 0.06, 0.04, 0, 0.7, 0.6, HONG); MA(P, 0.26, 0.69, 0.595, 0.11, 0.07)
      // đuôi: chồi lá
      MZY(P, [[-0.5, 0.5], [-0.74, 0.6], [-0.66, 0.88], [-0.5, 0.66]], 0.2, 0, la)
    }),
  },
  {
    ma: 'thu-cuu-may', ten: 'Cừu Mây', nhom: 'so-thu', bac: 'thuong', cao: 1.35, dai: 1.64, rong: 2.5, loaiDao: 'cuu',
    ve: (P) => {
      const bong = KEM, da = '#f3d9bb', chan = '#6b6480'
      // thân: đám mây (bốn cụm bông)
      BALL(P, 0.48, 0, 0.72, -0.2, bong, 1, 0.85, 1.2)
      BALL(P, 0.3, 0.2, 0.98, -0.42, bong); BALL(P, 0.3, -0.2, 0.98, 0, bong); BALL(P, 0.26, 0.05, 1.06, -0.2, bong)
      // bốn chân
      for (const sx of [-0.2, 0.2]) for (const sz of [0.1, -0.5]) BOX(P, 0.13, 0.4, 0.13, sx, 0.2, sz, chan)
      // đầu + chỏm bông
      BOX(P, 0.5, 0.46, 0.42, 0, 0.92, 0.44, da)
      BALL(P, 0.26, 0, 1.2, 0.38, bong, 1.2, 0.7, 1)
      // tai cụp ngang
      for (const s of [-1, 1]) BOX(P, 0.2, 0.09, 0.12, s * 0.34, 0.98, 0.4, da)
      // mặt
      MAT(P, 0.13, 0.95, 0.66, 0.09, 0.13); BOX(P, 0.08, 0.05, 0.04, 0, 0.84, 0.655, HONG); MA(P, 0.19, 0.83, 0.65)
      // đuôi bông
      BALL(P, 0.16, 0, 0.78, -0.82, bong)
    },
  },
  {
    ma: 'thu-huou-hoa', ten: 'Hươu Hoa', nhom: 'so-thu', bac: 'thuong', cao: 1.81, dai: 1.27, rong: 2.5, loaiDao: 'huou',
    ve: co(0.76, (P) => {
      const long = '#dba066', gac = '#8a5a3c'
      // thân + đốm trắng
      BOX(P, 0.5, 0.46, 0.9, 0, 0.92, -0.2, long)
      BOX(P, 0.12, 0.03, 0.12, 0.12, 1.155, -0.02, KEM); BOX(P, 0.12, 0.03, 0.12, -0.1, 1.155, -0.36, KEM)
      // bốn chân dài
      for (const sx of [-0.17, 0.17]) for (const sz of [0.14, -0.54]) BOX(P, 0.13, 0.7, 0.13, sx, 0.35, sz, long)
      // cổ
      HOPX(P, 0.24, 0.5, 0.24, 0, 1.3, 0.3, long, 0.3)
      // đầu
      BOX(P, 0.54, 0.46, 0.5, 0, 1.68, 0.52, long)
      // tai ngang
      for (const s of [-1, 1]) BOX(P, 0.2, 0.1, 0.08, s * 0.36, 1.78, 0.44, long)
      // gạc có hoa nở ở đầu nhánh
      for (const s of [-1, 1]) {
        BOX(P, 0.06, 0.4, 0.06, s * 0.16, 2.08, 0.46, gac); BOX(P, 0.24, 0.06, 0.06, s * 0.28, 2.08, 0.46, gac)
        BOX(P, 0.13, 0.13, 0.13, s * 0.16, 2.32, 0.46, '#ff8fab'); BOX(P, 0.13, 0.13, 0.13, s * 0.42, 2.12, 0.46, '#ffd23f')
      }
      // mặt
      BOX(P, 0.28, 0.2, 0.16, 0, 1.56, 0.83, KEM); BOX(P, 0.1, 0.07, 0.05, 0, 1.63, 0.92, DEN)
      MAT(P, 0.16, 1.75, 0.78, 0.1, 0.13)
      // đuôi
      BOX(P, 0.14, 0.16, 0.1, 0, 1.08, -0.68, KEM)
    }),
  },
  {
    ma: 'thu-chim-nang', ten: 'Chim Nắng', nhom: 'so-thu', bac: 'thuong', cao: 1.05, dai: 0.83, rong: 2, loaiDao: 'chim',
    ve: co(0.78, (P) => {
      const vang = '#ffd23f', tia = '#ff9f1c'
      // thân tròn + bụng nhạt
      BOX(P, 0.5, 0.42, 0.5, 0, 0.4, -0.04, vang)
      BOX(P, 0.34, 0.26, 0.03, 0, 0.36, 0.215, '#fff2b3')
      // hai chân
      for (const s of [-1, 1]) { BOX(P, 0.06, 0.2, 0.06, s * 0.12, 0.1, 0, tia); BOX(P, 0.14, 0.04, 0.2, s * 0.12, 0.02, 0.04, tia) }
      // đầu
      BOX(P, 0.56, 0.46, 0.48, 0, 0.82, 0.04, vang)
      // mào: năm tia nắng toả quanh đầu như mặt trời
      NON(P, 0.1, 0.3, 0, 1.04, 0, tia)
      for (const s of [-1, 1]) { NON(P, 0.1, 0.28, s * 0.2, 1.02, 0, tia, 4, 0, -s * 0.7); NON(P, 0.1, 0.26, s * 0.27, 0.86, 0, tia, 4, 0, -s * 1.4) }
      // mặt
      MAT(P, 0.15, 0.87, 0.29, 0.1, 0.13); MA(P, 0.22, 0.76, 0.285)
      NON(P, 0.09, 0.14, 0, 0.78, 0.27, tia, 4, Math.PI / 2)
      // cánh
      for (const s of [-1, 1]) BOX(P, 0.08, 0.26, 0.36, s * 0.28, 0.42, -0.06, '#ffb703')
      // đuôi: ba tia nắng xoè
      MZY(P, [[-0.28, 0.52], [-0.28, 0.32], [-0.66, 0.66]], 0.12, 0, tia)
      for (const s of [-1, 1]) MZY(P, [[-0.28, 0.46], [-0.28, 0.3], [-0.58, 0.44]], 0.1, s * 0.16, '#ffb703')
    }),
  },
  {
    ma: 'thu-rua-dao', ten: 'Rùa Đảo', nhom: 'so-thu', bac: 'thuong', cao: 1.58, dai: 2.34, rong: 3.5, loaiDao: 'rua',
    ve: (P) => {
      const da = '#8fd0a0', mai = '#4f9a74', la = MAU.la[1]
      // thân: yếm + mai + hòn đảo trên lưng (bãi cát, thảm cỏ)
      BOX(P, 1.1, 0.14, 1.3, 0, 0.3, -0.1, '#f3e3a3')
      BOX(P, 1.2, 0.3, 1.4, 0, 0.52, -0.1, mai)
      BOX(P, 0.96, 0.16, 1.14, 0, 0.75, -0.1, MAU.cat)
      BOX(P, 0.7, 0.1, 0.84, 0, 0.88, -0.1, MAU.co[0])
      // cây dừa trên đảo
      CYL(P, 0.05, 0.08, 0.6, 0.1, 1.23, -0.2, MAU.go[1], 5)
      HOPX(P, 0.46, 0.05, 0.16, 0.32, 1.47, -0.2, la, 0, 0, -0.4); HOPX(P, 0.46, 0.05, 0.16, -0.12, 1.47, -0.2, la, 0, 0, 0.4)
      HOPX(P, 0.16, 0.05, 0.46, 0.1, 1.47, 0.02, la, 0.4); HOPX(P, 0.16, 0.05, 0.46, 0.1, 1.47, -0.42, la, -0.4)
      BALL(P, 0.13, -0.2, 0.98, 0.14, MAU.da[1])
      // bốn chân chèo
      for (const sx of [-0.62, 0.62]) for (const sz of [0.4, -0.6]) BOX(P, 0.3, 0.18, 0.34, sx, 0.09, sz, da)
      // đầu (cổ vươn ra)
      BOX(P, 0.3, 0.26, 0.3, 0, 0.5, 0.68, da)
      BOX(P, 0.56, 0.5, 0.5, 0, 0.72, 0.98, da)
      MAT(P, 0.15, 0.78, 1.24, 0.1, 0.14); MA(P, 0.22, 0.64, 1.235)
      // đuôi
      MZY(P, [[-0.8, 0.46], [-0.8, 0.26], [-1.08, 0.3]], 0.16, 0, da)
    },
  },
  {
    ma: 'thu-ca-lua', ten: 'Cá Lụa', nhom: 'so-thu', bac: 'thuong', cao: 1.2, dai: 1.74, rong: 2.5, loaiDao: 'ca',
    ve: (P) => {
      const than = '#7d8ff5', lua = '#ff9fd2', lua2 = '#ffd0ec'
      // thân (lơ lửng, vây chạm đất)
      BOX(P, 0.32, 0.42, 0.6, 0, 0.62, 0.1, than)
      BOX(P, 0.3, 0.2, 0.03, 0, 0.5, 0.405, nhat(than, 0.5))
      // đầu
      BOX(P, 0.4, 0.44, 0.34, 0, 0.64, 0.5, than)
      MAT(P, 0.11, 0.7, 0.68, 0.09, 0.12); MA(P, 0.15, 0.57, 0.675, 0.08, 0.05)
      // vây lưng (dải lụa)
      MZY(P, [[0.34, 0.82], [-0.2, 0.8], [-0.56, 1.2], [0.04, 1.14]], 0.06, 0, lua)
      // hai vây bụng dài chạm đất
      for (const s of [-1, 1]) MZY(P, [[0.3, 0.44], [0.02, 0.44], [-0.34, 0], [0.06, 0.1]], 0.05, s * 0.1, lua)
      // hai vây ngực
      for (const s of [-1, 1]) CANH(P, [[s * 0.16, 0.36], [s * 0.5, 0.2], [s * 0.42, -0.06], [s * 0.16, 0.14]], 0.05, 0.52, lua2, s * 0.5)
      // đuôi lụa ba dải
      MZY(P, [[-0.2, 0.8], [-0.2, 0.6], [-0.86, 0.78], [-0.74, 1.12]], 0.06, 0, lua)
      MZY(P, [[-0.2, 0.72], [-0.2, 0.5], [-1.04, 0.34], [-1.04, 0.62]], 0.08, 0, lua2)
      MZY(P, [[-0.2, 0.62], [-0.2, 0.44], [-0.72, 0], [-0.9, 0.16]], 0.06, 0, lua)
    },
  },
  {
    ma: 'thu-meo-trang', ten: 'Mèo Trăng', nhom: 'so-thu', bac: 'thuong', cao: 1.19, dai: 1.06, rong: 2, loaiDao: 'meo',
    ve: co(0.9, (P) => {
      const long = '#6f68bd', trang = '#ffe27a'
      // thân (ngồi) + ngực nhạt
      BOX(P, 0.5, 0.56, 0.46, 0, 0.3, -0.1, long)
      BOX(P, 0.3, 0.3, 0.03, 0, 0.3, 0.135, nhat(long, 0.6))
      // hai chân trước thẳng + hai bàn chân sau
      for (const s of [-1, 1]) { BOX(P, 0.13, 0.36, 0.13, s * 0.14, 0.18, 0.17, long); BOX(P, 0.16, 0.12, 0.26, s * 0.26, 0.06, 0.02, long) }
      // đầu
      BOX(P, 0.66, 0.52, 0.5, 0, 0.82, 0.1, long)
      // tai nhọn
      for (const s of [-1, 1]) MXY(P, [[s * 0.33, 1.06], [s * 0.08, 1.06], [s * 0.26, 1.32]], 0.12, 0.08, long)
      // mặt + trăng khuyết trên trán
      MAT(P, 0.17, 0.8, 0.36, 0.11, 0.15); BOX(P, 0.07, 0.05, 0.04, 0, 0.69, 0.36, HONG); MA(P, 0.26, 0.68, 0.355)
      MXY(P, khuyet(0, 0.96, 0.1), 0.03, 0.355, trang)
      // đuôi vươn lên, chóp là vầng trăng khuyết
      BOX(P, 0.1, 0.1, 0.24, 0, 0.1, -0.42, long); BOX(P, 0.1, 0.62, 0.1, 0, 0.36, -0.54, long)
      MZY(P, khuyet(-0.54, 0.86, 0.26, 20), 0.1, 0, trang)
    }),
  },
  {
    ma: 'thu-cao-lua', ten: 'Cáo Lửa', nhom: 'so-thu', bac: 'thuong', cao: 1.28, dai: 1.78, rong: 3, loaiDao: 'cao',
    ve: co(0.8, (P) => {
      const long = '#f2683a', tat = '#7a2e2e', lua1 = '#ff4d3a', lua2 = '#ffb703', lua3 = '#fff2b3'
      // thân + ngực trắng
      BOX(P, 0.5, 0.42, 0.8, 0, 0.6, -0.2, long)
      BOX(P, 0.34, 0.26, 0.04, 0, 0.54, 0.205, KEM)
      // bốn chân
      for (const sx of [-0.17, 0.17]) for (const sz of [0.06, -0.46]) BOX(P, 0.14, 0.4, 0.14, sx, 0.2, sz, tat)
      // đầu
      BOX(P, 0.7, 0.52, 0.52, 0, 0.98, 0.4, long)
      // tai nhọn, lòng tai vàng lửa
      for (const s of [-1, 1]) { MXY(P, [[s * 0.35, 1.22], [s * 0.08, 1.22], [s * 0.28, 1.56]], 0.12, 0.36, long); MXY(P, [[s * 0.3, 1.23], [s * 0.14, 1.23], [s * 0.26, 1.44]], 0.02, 0.43, lua2) }
      // mặt: mõm trắng, má trắng, chỏm lửa trên trán
      BOX(P, 0.36, 0.22, 0.22, 0, 0.84, 0.74, KEM); BOX(P, 0.1, 0.07, 0.05, 0, 0.93, 0.86, DEN)
      for (const s of [-1, 1]) BOX(P, 0.16, 0.2, 0.03, s * 0.26, 0.84, 0.665, KEM)
      MAT(P, 0.19, 1.07, 0.67, 0.1, 0.14)
      MZY(P, [[0.28, 1.24], [0.52, 1.24], [0.34, 1.5]], 0.14, 0, lua2)
      // đuôi là ngọn lửa ba lớp
      MZY(P, [[-0.55, 0.58], [-0.6, 0.92], [-0.98, 1.6], [-1.34, 0.96], [-1.06, 0.48]], 0.3, 0, lua1)
      MZY(P, [[-0.7, 0.66], [-0.78, 0.92], [-0.99, 1.32], [-1.2, 0.92], [-1.0, 0.58]], 0.33, 0, lua2)
      MZY(P, [[-0.84, 0.72], [-0.99, 1.08], [-1.1, 0.74]], 0.36, 0, lua3)
    }),
  },
  {
    ma: 'thu-buom-nhung', ten: 'Bướm Nhung', nhom: 'so-thu', bac: 'thuong', cao: 1.01, dai: 1.22, rong: 3, loaiDao: 'buom',
    ve: (P) => {
      const than = '#5b3a7a', canh1 = '#a06be0', canh2 = '#ff8fc8', dom = '#ffe27a'
      // thân
      BOX(P, 0.2, 0.22, 0.6, 0, 0.3, -0.1, than)
      // bốn chân
      for (const sx of [-0.12, 0.12]) for (const sz of [0.1, -0.26]) BOX(P, 0.05, 0.2, 0.05, sx, 0.1, sz, than)
      // đầu + hai râu
      BOX(P, 0.38, 0.34, 0.3, 0, 0.42, 0.32, '#7a55a8')
      for (const s of [-1, 1]) { HOPX(P, 0.04, 0.3, 0.04, s * 0.14, 0.72, 0.38, than, 0.3, 0, -s * 0.3); BOX(P, 0.08, 0.08, 0.08, s * 0.18, 0.88, 0.42, dom) }
      MAT(P, 0.1, 0.45, 0.48, 0.08, 0.11); MA(P, 0.15, 0.36, 0.475, 0.07, 0.045)
      // bốn cánh nhung xoè chữ V (cánh trước tím, cánh sau hồng) + đốm vàng
      for (const s of [-1, 1]) {
        CANH(P, [[s * 0.08, 0.16], [s * 0.5, 0.56], [s * 1.0, 0.5], [s * 0.96, 0.02], [s * 0.08, -0.08]], 0.06, 0.42, canh1, s * 0.6)
        CANH(P, [[s * 0.08, -0.1], [s * 0.86, -0.04], [s * 0.8, -0.56], [s * 0.4, -0.66], [s * 0.08, -0.36]], 0.06, 0.4, canh2, s * 0.6)
        HOPX(P, 0.2, 0.08, 0.2, s * 0.6, 0.83, 0.28, dom, 0, 0, s * 0.6); HOPX(P, 0.16, 0.08, 0.16, s * 0.45, 0.71, -0.32, KEM, 0, 0, s * 0.6)
      }
    },
  },
  {
    ma: 'thu-voi', ten: 'Voi', nhom: 'so-thu', bac: 'thuong', cao: 2.6, dai: 3.25, rong: 4.5,
    ve: (P) => {
      const da = '#9fb0c8'
      // thân
      BOX(P, 1.4, 1.2, 1.7, 0, 1.4, -0.45, da)
      // bốn chân to (hai chân trước có móng)
      for (const sx of [-0.44, 0.44]) for (const sz of [0.12, -1.02]) BOX(P, 0.48, 0.9, 0.48, sx, 0.45, sz, da)
      for (const sx of [-0.44, 0.44]) BOX(P, 0.36, 0.12, 0.06, sx, 0.08, 0.37, KEM)
      // đầu to
      BOX(P, 1.36, 1.24, 1.0, 0, 1.98, 0.8, da)
      // hai tai to bản xoè chéo ra sau, lòng tai hồng
      for (const s of [-1, 1]) { HOPX(P, 0.8, 1.0, 0.12, s * 1.0, 1.95, 0.6, da, 0, s * 0.35); HOPX(P, 0.58, 0.76, 0.03, s * 1.022, 1.93, 0.661, '#f4b6c2', 0, s * 0.35) }
      // vòi ba khúc, chóp cong ra trước
      BOX(P, 0.38, 0.7, 0.36, 0, 1.3, 1.42, da); BOX(P, 0.32, 0.5, 0.3, 0, 0.74, 1.46, da); BOX(P, 0.28, 0.24, 0.42, 0, 0.4, 1.62, da)
      // hai ngà
      for (const s of [-1, 1]) BOX(P, 0.12, 0.12, 0.5, s * 0.36, 1.46, 1.5, KEM)
      // mặt
      MAT(P, 0.38, 2.1, 1.31, 0.17, 0.22); MA(P, 0.52, 1.86, 1.305, 0.18, 0.1)
      // đuôi có chỏm
      BOX(P, 0.1, 0.6, 0.1, 0, 1.45, -1.34, da); BOX(P, 0.16, 0.16, 0.16, 0, 1.1, -1.34, toi(da, 0.7))
    },
  },
]

const SO_THU_HIEM = [
  {
    ma: 'thu-ky-giong-ngoc', ten: 'Kỳ Giông Ngọc', nhom: 'so-thu', bac: 'hiem', cao: 0.99, dai: 2.34, rong: 3, loaiDao: 'ky',
    ve: (P) => {
      const da = '#9be8d4', mang = '#ff7fa8', ngoc = '#1fb597'
      // thân dài, thấp + hai đốm ngọc trên lưng
      BOX(P, 0.5, 0.36, 0.9, 0, 0.38, -0.25, da)
      BOX(P, 0.16, 0.04, 0.16, 0, 0.57, -0.08, ngoc); BOX(P, 0.13, 0.04, 0.13, 0, 0.57, -0.42, ngoc)
      // bốn chân choãi ngang
      for (const sx of [-0.33, 0.33]) for (const sz of [0.04, -0.54]) BOX(P, 0.22, 0.2, 0.16, sx, 0.1, sz, da)
      // đầu bẹt, rộng
      BOX(P, 0.8, 0.46, 0.5, 0, 0.5, 0.44, da)
      // mang: ba nhánh hồng mỗi bên
      for (const s of [-1, 1]) {
        HOPX(P, 0.36, 0.09, 0.09, s * 0.54, 0.65, 0.36, mang, 0, 0, s * 0.175)
        HOPX(P, 0.36, 0.09, 0.09, s * 0.49, 0.75, 0.3, mang, 0, 0, s * 0.785)
        HOPX(P, 0.36, 0.09, 0.09, s * 0.39, 0.8, 0.24, mang, 0, 0, s * 1.396)
      }
      // mặt: viên ngọc trên trán, mắt, miệng cười
      HOPX(P, 0.14, 0.14, 0.06, 0, 0.64, 0.68, ngoc, 0, 0, Math.PI / 4)
      MAT(P, 0.22, 0.52, 0.7, 0.1, 0.14); MA(P, 0.31, 0.4, 0.695)
      BOX(P, 0.26, 0.04, 0.03, 0, 0.36, 0.7, '#d9577f')
      // đuôi dài có vây hồng
      BOX(P, 0.3, 0.26, 0.5, 0, 0.34, -0.9, da)
      MZY(P, [[-1.1, 0.47], [-1.1, 0.21], [-1.62, 0.3]], 0.14, 0, da)
      MZY(P, [[-0.6, 0.5], [-1.56, 0.34], [-1.1, 0.74]], 0.05, 0, mang)
    },
  },
  {
    ma: 'thu-te-pha-le', ten: 'Tê Pha Lê', nhom: 'so-thu', bac: 'hiem', cao: 1.99, dai: 2.7, rong: 3.5, loaiDao: 'te',
    ve: (P) => {
      const da = '#a9a6c6', pl = '#6fdcf5', pl2 = '#c5f4ff'
      // thân to
      BOX(P, 1.0, 0.9, 1.5, 0, 0.9, -0.3, da)
      // bốn chân ngắn to
      for (const sx of [-0.32, 0.32]) for (const sz of [0.2, -0.8]) BOX(P, 0.34, 0.5, 0.36, sx, 0.25, sz, da)
      // đầu to + mõm
      BOX(P, 0.9, 0.8, 0.8, 0, 0.95, 0.8, da)
      BOX(P, 0.6, 0.44, 0.3, 0, 0.78, 1.32, toi(da, 0.88))
      // tai
      for (const s of [-1, 1]) BOX(P, 0.16, 0.22, 0.1, s * 0.36, 1.44, 0.5, da)
      // sừng pha lê: một to trên mõm, một nhỏ trên trán
      NON(P, 0.2, 0.62, 0, 0.98, 1.34, pl, 4, 0.3); NON(P, 0.13, 0.32, 0, 1.33, 1.02, pl2, 4, 0.2)
      // mặt
      MAT(P, 0.3, 1.1, 1.21, 0.12, 0.16); MA(P, 0.39, 0.92, 1.205)
      // cụm pha lê mọc trên lưng
      NON(P, 0.26, 0.66, 0, 1.33, -0.2, pl); NON(P, 0.18, 0.44, 0.26, 1.33, -0.55, pl2, 4, 0, -0.35); NON(P, 0.18, 0.44, -0.26, 1.33, 0.08, pl2, 4, 0, 0.35); NON(P, 0.16, 0.38, 0, 1.33, -0.82, pl, 4, -0.3)
      // đuôi, chóp pha lê
      BOX(P, 0.1, 0.4, 0.1, 0, 1.0, -1.1, da); BOX(P, 0.16, 0.16, 0.16, 0, 0.76, -1.1, pl)
    },
  },
  {
    ma: 'thu-ngua-cuc-quang', ten: 'Ngựa Cực Quang', nhom: 'so-thu', bac: 'hiem', cao: 2.3, dai: 2.28, rong: 3, loaiDao: 'ngua',
    ve: co(0.9, (P) => {
      const long = '#40458f', aq = ['#6ff2b4', '#5fd6ff', '#9f9bff', '#d08cff']
      // thân
      BOX(P, 0.64, 0.6, 1.1, 0, 1.0, -0.2, long)
      // bốn chân, móng sáng
      for (const sx of [-0.21, 0.21]) for (const sz of [0.18, -0.58]) { BOX(P, 0.2, 0.6, 0.2, sx, 0.42, sz, long); BOX(P, 0.22, 0.14, 0.22, sx, 0.07, sz, aq[1]) }
      // cổ
      HOPX(P, 0.36, 0.66, 0.42, 0, 1.45, 0.42, long, 0.35)
      // đầu to + mõm
      BOX(P, 0.64, 0.6, 0.66, 0, 1.92, 0.68, long)
      BOX(P, 0.46, 0.36, 0.3, 0, 1.8, 1.12, nhat(long, 0.3))
      // tai
      for (const s of [-1, 1]) MXY(P, [[s * 0.28, 2.2], [s * 0.1, 2.2], [s * 0.24, 2.48]], 0.1, 0.5, long)
      // mặt: mắt + ngôi sao trên trán
      MAT(P, 0.22, 2.06, 1.02, 0.11, 0.14)
      HOPX(P, 0.13, 0.13, 0.04, 0, 2.1, 1.015, '#fff2b3', 0, 0, Math.PI / 4)
      // bờm cực quang: bốn dải màu chạy từ đỉnh đầu xuống vai
      BOX(P, 0.22, 0.4, 0.3, 0, 2.36, 0.5, aq[0]); BOX(P, 0.22, 0.4, 0.3, 0, 2.08, 0.24, aq[1]); BOX(P, 0.22, 0.4, 0.3, 0, 1.76, 0.08, aq[2]); BOX(P, 0.22, 0.36, 0.3, 0, 1.46, -0.04, aq[3])
      // đuôi cực quang: bốn khúc chảy xuống
      BOX(P, 0.22, 0.24, 0.3, 0, 1.24, -0.86, aq[0]); BOX(P, 0.26, 0.5, 0.24, 0, 0.95, -1.02, aq[1]); BOX(P, 0.26, 0.4, 0.24, 0, 0.56, -1.1, aq[2]); BOX(P, 0.2, 0.3, 0.2, 0, 0.28, -1.16, aq[3])
    }),
  },
  {
    ma: 'thu-lan-chop', ten: 'Lân Chớp', nhom: 'so-thu', bac: 'hiem', cao: 1.88, dai: 2.01, rong: 3, loaiDao: 'lan',
    ve: (P) => {
      const long = '#ffcf3a', bom = '#3d9bff', chop = '#fff07a'
      // thân + ba cụm bờm dọc sống lưng
      BOX(P, 0.6, 0.5, 0.9, 0, 0.65, -0.3, long)
      for (const z of [-0.08, -0.36, -0.64]) BOX(P, 0.16, 0.14, 0.2, 0, 0.96, z, bom)
      // bốn chân, cổ chân có túm lông
      for (const sx of [-0.2, 0.2]) for (const sz of [0.02, -0.6]) { BOX(P, 0.2, 0.4, 0.2, sx, 0.2, sz, long); BOX(P, 0.25, 0.1, 0.25, sx, 0.15, sz, bom) }
      // đầu to
      BOX(P, 0.84, 0.7, 0.6, 0, 1.12, 0.42, long)
      // bờm xanh viền quanh đầu
      BOX(P, 1.06, 0.88, 0.26, 0, 1.14, 0.2, bom); BOX(P, 0.7, 0.16, 0.3, 0, 1.64, 0.2, bom)
      // sừng một chiếc
      NON(P, 0.12, 0.44, 0, 1.45, 0.5, chop, 4, 0.25)
      // mặt: mắt to, mũi đỏ, râu trắng
      BOX(P, 0.64, 0.26, 0.03, 0, 1.22, 0.715, KEM)
      MAT(P, 0.2, 1.22, 0.73, 0.13, 0.17); BOX(P, 0.16, 0.1, 0.06, 0, 1.04, 0.74, '#ff7b54')
      BOX(P, 0.4, 0.14, 0.06, 0, 0.84, 0.72, KEM)
      // đuôi hình tia chớp
      MZY(P, [[-0.72, 0.72], [-1.16, 1.08], [-1.06, 1.14], [-1.24, 1.76], [-0.9, 1.26], [-1.0, 1.2], [-0.72, 0.9]], 0.14, 0, chop)
    },
  },
  {
    ma: 'thu-rong-con', ten: 'Rồng Con', nhom: 'so-thu', bac: 'hiem', cao: 1.68, dai: 2.13, rong: 3, loaiDao: 'rong',
    ve: (P) => {
      const da = '#f06a4a', bung = '#ffe8b8', canh = '#ffb347', sung = '#fff2b3'
      // thân ngồi, bụng tròn
      BOX(P, 0.7, 0.7, 0.6, 0, 0.42, -0.05, da)
      BOX(P, 0.46, 0.5, 0.04, 0, 0.38, 0.255, bung)
      // hai bàn chân sau to + hai tay nhỏ
      for (const s of [-1, 1]) { BOX(P, 0.24, 0.16, 0.4, s * 0.34, 0.08, 0.14, da); BOX(P, 0.14, 0.14, 0.2, s * 0.37, 0.52, 0.26, da) }
      // đầu to + mõm
      BOX(P, 0.8, 0.64, 0.66, 0, 1.06, 0.1, da)
      BOX(P, 0.5, 0.3, 0.22, 0, 0.92, 0.5, da)
      for (const s of [-1, 1]) BOX(P, 0.07, 0.07, 0.03, s * 0.12, 0.99, 0.615, toi(da, 0.5))
      // hai sừng
      for (const s of [-1, 1]) NON(P, 0.1, 0.34, s * 0.24, 1.36, -0.02, sung, 4, -0.35)
      // mặt
      MAT(P, 0.24, 1.18, 0.44, 0.13, 0.17); MA(P, 0.33, 0.98, 0.435)
      // gai dọc lưng
      NON(P, 0.1, 0.22, 0, 1.2, -0.22, canh, 4, -0.8); NON(P, 0.1, 0.22, 0, 0.72, -0.34, canh, 4, -1.2); NON(P, 0.1, 0.22, 0, 0.42, -0.34, canh, 4, -1.3)
      // hai cánh nhỏ
      for (const s of [-1, 1]) MXY(P, [[s * 0.3, 0.62], [s * 0.62, 1.0], [s * 1.0, 1.06], [s * 0.92, 0.6], [s * 0.66, 0.66], [s * 0.6, 0.42]], 0.06, -0.3, canh)
      // đuôi có chóp mũi tên
      BOX(P, 0.3, 0.26, 0.5, 0, 0.14, -0.56, da); BOX(P, 0.2, 0.18, 0.4, 0, 0.1, -0.96, da)
      MXZ(P, [[0, -1.5], [0.22, -1.14], [-0.22, -1.14]], 0.1, 0.1, canh)
    },
  },
  {
    ma: 'thu-rong-may', ten: 'Rồng Mây', nhom: 'so-thu', bac: 'hiem', cao: 2.01, dai: 3.87, rong: 4, loaiDao: 'rongMay',
    ve: (P) => {
      const da = '#3fc9b0', vang = '#ffc23d'
      const d = [[1.15, 0.75], [0.55, 0.45], [1.05, 0], [0.5, -0.5], [1.0, -1.0], [0.55, -1.45], [0.9, -1.82]]   // sống lưng: [y, z]
      // thân uốn lượn sáu khúc
      const w = [0.42, 0.42, 0.4, 0.36, 0.3, 0.22]
      for (let i = 0; i < 6; i++) THANH(P, [0, d[i][0], d[i][1]], [0, d[i + 1][0], d[i + 1][1]], w[i], w[i], da)
      // vây vàng trên ba đỉnh sống lưng
      MZY(P, [[0.16, 1.22], [-0.16, 1.22], [-0.06, 1.5]], 0.08, 0, vang); MZY(P, [[-0.86, 1.15], [-1.14, 1.15], [-1.08, 1.4]], 0.08, 0, vang); MZY(P, [[-1.74, 0.98], [-1.9, 0.86], [-2.06, 1.2]], 0.08, 0, vang)
      // bốn chân nhỏ thò hai bên
      BOX(P, 0.74, 0.12, 0.16, 0, 0.7, 0.26, toi(da, 0.8)); BOX(P, 0.66, 0.12, 0.16, 0, 0.68, -0.74, toi(da, 0.8))
      // ba cụm mây đỡ dưới thân
      BALL(P, 0.36, 0, 0.23, 0.45, KEM, 1.3, 0.75, 1.1); BALL(P, 0.34, 0, 0.22, -0.5, KEM, 1.3, 0.75, 1.1); BALL(P, 0.3, 0, 0.2, -1.45, KEM, 1.2, 0.75, 1.1)
      // đầu + mõm + bờm mây sau gáy
      BOX(P, 0.6, 0.5, 0.6, 0, 1.4, 0.95, da)
      BOX(P, 0.4, 0.26, 0.3, 0, 1.3, 1.36, nhat(da, 0.35))
      BALL(P, 0.26, 0, 1.5, 0.6, KEM)
      // hai sừng + hai râu dài
      for (const s of [-1, 1]) { NON(P, 0.08, 0.44, s * 0.18, 1.62, 0.84, vang, 4, -0.5); THANH(P, [s * 0.2, 1.26, 1.46], [s * 0.56, 1.5, 1.78], 0.05, 0.05, vang) }
      // mặt
      MAT(P, 0.19, 1.48, 1.26, 0.11, 0.14)
    },
  },
  {
    ma: 'thu-phuong-lua', ten: 'Phượng Lửa', nhom: 'so-thu', bac: 'hiem', cao: 2.12, dai: 2.46, rong: 3.5, loaiDao: 'phuong',
    ve: (P) => {
      const doo = '#f0453a', cam = '#ff8a2a', vang = '#ffd23f'
      // thân + ngực vàng
      BOX(P, 0.5, 0.56, 0.6, 0, 0.72, -0.05, doo)
      BOX(P, 0.34, 0.36, 0.04, 0, 0.66, 0.255, vang)
      // hai chân dài
      for (const s of [-1, 1]) { BOX(P, 0.07, 0.44, 0.07, s * 0.13, 0.22, 0, vang); BOX(P, 0.16, 0.05, 0.24, s * 0.13, 0.025, 0.05, vang) }
      // cổ + đầu
      BOX(P, 0.26, 0.4, 0.26, 0, 1.12, 0.14, doo)
      BOX(P, 0.5, 0.44, 0.46, 0, 1.5, 0.2, doo)
      // mào lửa ba ngọn
      NON(P, 0.09, 0.42, 0, 1.7, 0.26, vang, 4, -0.1); NON(P, 0.09, 0.38, 0, 1.7, 0.12, cam, 4, -0.6); NON(P, 0.09, 0.32, 0, 1.66, 0.02, vang, 4, -1.1)
      // mặt
      MAT(P, 0.14, 1.56, 0.44, 0.1, 0.13); NON(P, 0.1, 0.22, 0, 1.42, 0.42, vang, 4, Math.PI / 2)
      // hai cánh xoè, chóp vàng
      for (const s of [-1, 1]) {
        MXY(P, [[s * 0.24, 0.98], [s * 0.95, 1.55], [s * 1.05, 1.05], [s * 0.8, 0.66], [s * 0.24, 0.6]], 0.08, -0.08, doo)
        MXY(P, [[s * 0.95, 1.55], [s * 1.05, 1.05], [s * 1.32, 1.42]], 0.08, -0.08, vang)
      }
      // đuôi: ba lông dài, chóp có "mắt lửa"
      THANH(P, [0, 0.85, -0.3], [0, 1.6, -1.0], 0.14, 0.06, cam); THANH(P, [0, 1.6, -1.0], [0, 1.3, -1.6], 0.14, 0.06, cam); BOX(P, 0.28, 0.1, 0.28, 0, 1.28, -1.68, vang)
      for (const s of [-1, 1]) { THANH(P, [s * 0.15, 0.8, -0.3], [s * 0.62, 1.15, -1.2], 0.12, 0.06, cam); BOX(P, 0.24, 0.1, 0.24, s * 0.65, 1.17, -1.27, vang) }
    },
  },
  {
    ma: 'thu-huou-cao-co', ten: 'Hươu cao cổ', nhom: 'so-thu', bac: 'hiem', cao: 3.52, dai: 2, rong: 3,
    ve: (P) => {
      const long = '#f5cf6a', dom = '#b8743a'
      // thân + hai mảng đốm nâu
      BOX(P, 0.7, 0.7, 1.2, 0, 1.5, -0.2, long)
      BOX(P, 0.72, 0.3, 0.32, 0, 1.62, -0.5, dom); BOX(P, 0.72, 0.26, 0.26, 0, 1.4, 0.04, dom)
      // bốn chân dài
      for (const sx of [-0.24, 0.24]) for (const sz of [0.22, -0.62]) BOX(P, 0.18, 1.2, 0.18, sx, 0.6, sz, long)
      // cổ rất dài + hai khoang đốm + bờm
      BOX(P, 0.34, 1.3, 0.34, 0, 2.3, 0.4, long)
      BOX(P, 0.36, 0.22, 0.36, 0, 2.12, 0.4, dom); BOX(P, 0.36, 0.2, 0.36, 0, 2.58, 0.4, dom)
      BOX(P, 0.08, 1.1, 0.08, 0, 2.34, 0.2, dom)
      // đầu + mõm
      BOX(P, 0.56, 0.5, 0.6, 0, 3.0, 0.56, long)
      BOX(P, 0.4, 0.3, 0.26, 0, 2.9, 0.96, nhat(long, 0.45))
      // hai sừng ngắn có cục tròn
      for (const s of [-1, 1]) { BOX(P, 0.07, 0.2, 0.07, s * 0.13, 3.34, 0.44, long); BOX(P, 0.12, 0.1, 0.12, s * 0.13, 3.47, 0.44, dom) }
      // tai ngang
      for (const s of [-1, 1]) BOX(P, 0.2, 0.1, 0.08, s * 0.36, 3.12, 0.4, long)
      // mặt
      MAT(P, 0.18, 3.1, 0.87, 0.1, 0.14)
      // đuôi có chỏm
      BOX(P, 0.08, 0.6, 0.08, 0, 1.5, -0.84, long); BOX(P, 0.14, 0.18, 0.14, 0, 1.14, -0.84, dom)
    },
  },
]

const SO_THU_SU_THI = [
  {
    ma: 'thu-ho-chin-duoi', ten: 'Hồ Chín Đuôi', nhom: 'so-thu', bac: 'su-thi', cao: 1.98, dai: 1.75, rong: 4, loaiDao: 'hoChin',
    ve: (P) => {
      const long = '#fff3ec', doo = '#e23a63'
      // thân (ngồi)
      BOX(P, 0.56, 0.7, 0.5, 0, 0.4, -0.05, long)
      // hai chân trước thẳng + hai bàn chân sau (một khối ngang)
      for (const s of [-1, 1]) BOX(P, 0.15, 0.44, 0.15, s * 0.16, 0.22, 0.24, long)
      BOX(P, 0.8, 0.14, 0.3, 0, 0.07, 0.04, long)
      // đầu
      BOX(P, 0.74, 0.56, 0.54, 0, 1.02, 0.14, long)
      // tai nhọn, chóp đỏ
      for (const s of [-1, 1]) { MXY(P, [[s * 0.37, 1.28], [s * 0.1, 1.28], [s * 0.3, 1.66]], 0.12, 0.1, long); MXY(P, [[s * 0.335, 1.47], [s * 0.2, 1.47], [s * 0.3, 1.66]], 0.13, 0.1, doo) }
      // mặt: mõm, mũi, mắt, dấu đỏ trên trán
      BOX(P, 0.3, 0.2, 0.2, 0, 0.88, 0.5, long); BOX(P, 0.09, 0.06, 0.05, 0, 0.95, 0.61, DEN)
      MAT(P, 0.2, 1.08, 0.42, 0.1, 0.15)
      HOPX(P, 0.15, 0.15, 0.04, 0, 1.22, 0.41, doo, 0, 0, Math.PI / 4)
      // chín đuôi xoè hình quạt sau lưng (trắng, chóp đỏ)
      for (let i = 0; i < 9; i++) {
        const a = (i - 4) * 0.34, dx = Math.sin(a), dy = Math.cos(a), L = i % 2 ? 1.36 : 1.6, yb = 0.45
        const s1 = [dx * L * 0.68 + dy * 0.18, yb + dy * L * 0.68 - dx * 0.18], s2 = [dx * L * 0.68 - dy * 0.18, yb + dy * L * 0.68 + dx * 0.18]
        const g1 = manh([[dx * 0.2, yb + dy * 0.2], s1, s2], 0.14), g2 = manh([s1, [dx * L, yb + dy * L], s2], 0.14)
        for (const [g, c] of [[g1, long], [g2, doo]]) { g.rotateX(-0.3); g.translate(0, 0, -0.44 - (i % 2) * 0.08); THEM(P, g, c) }
      }
    },
  },
  {
    ma: 'thu-ho-suong', ten: 'Hổ Sương', nhom: 'so-thu', bac: 'su-thi', cao: 2.15, dai: 2.88, rong: 4, loaiDao: 'hoSuong',
    ve: (P) => {
      const long = '#eef7ff', soc = '#4f74c0', bang = '#8fdcff', bang2 = '#dff7ff'
      // thân + ba khoang sọc
      BOX(P, 0.9, 0.8, 1.5, 0, 0.95, -0.3, long)
      for (const z of [-0.14, -0.52, -0.9]) BOX(P, 0.92, 0.5, 0.12, 0, 1.11, z, soc)
      // bốn chân to
      for (const sx of [-0.28, 0.28]) for (const sz of [0.2, -0.8]) BOX(P, 0.3, 0.6, 0.32, sx, 0.3, sz, long)
      // đầu to
      BOX(P, 1.0, 0.8, 0.7, 0, 1.4, 0.75, long)
      // tai tròn
      for (const s of [-1, 1]) BOX(P, 0.24, 0.2, 0.12, s * 0.36, 1.88, 0.6, long)
      // mặt: mõm, mũi hồng, mắt, ba sọc trán
      BOX(P, 0.44, 0.3, 0.16, 0, 1.2, 1.16, '#d3e6fa'); BOX(P, 0.14, 0.1, 0.06, 0, 1.3, 1.25, HONG)
      MAT(P, 0.27, 1.48, 1.11, 0.13, 0.17)
      for (const s of [-1, 1]) MXY(P, [[s * 0.5, 1.52], [s * 0.5, 1.1], [s * 0.78, 1.18]], 0.3, 0.8, long)                // lông má xoè
      for (const x of [-0.14, 0, 0.14]) BOX(P, 0.08, x ? 0.16 : 0.22, 0.03, x, x ? 1.71 : 1.68, 1.105, soc)
      // dãy núi băng mọc trên vai và lưng
      NON(P, 0.32, 0.82, 0, 1.33, 0.12, bang); NON(P, 0.22, 0.56, 0.3, 1.33, -0.2, bang2, 4, 0, -0.3); NON(P, 0.22, 0.56, -0.3, 1.33, -0.2, bang2, 4, 0, 0.3); NON(P, 0.2, 0.46, 0, 1.33, -0.62, bang, 4, -0.2)
      // đuôi vểnh có khoang, chóp băng
      BOX(P, 0.16, 0.16, 0.5, 0, 1.0, -1.28, long); BOX(P, 0.16, 0.5, 0.16, 0, 1.3, -1.5, long)
      NON(P, 0.14, 0.3, 0, 1.55, -1.5, bang)
    },
  },
  {
    ma: 'thu-ngua-sat', ten: 'Ngựa Sắt', nhom: 'so-thu', bac: 'su-thi', cao: 2.7, dai: 2.98, rong: 4, loaiDao: 'nguaSat',
    ve: co(0.9, (P) => {
      const sat = '#4d546e', sat2 = '#8790ab', vang = MAU.vang, lua1 = '#ff4d3a', lua2 = '#ffb703'
      // thân + yên giáp viền vàng
      BOX(P, 0.76, 0.7, 1.2, 0, 1.15, -0.2, sat)
      BOX(P, 0.8, 0.3, 0.56, 0, 1.38, -0.25, sat2); BOX(P, 0.82, 0.08, 0.6, 0, 1.22, -0.25, vang)
      // bốn chân, móng vàng
      for (const sx of [-0.24, 0.24]) for (const sz of [0.16, -0.6]) { BOX(P, 0.24, 0.7, 0.24, sx, 0.47, sz, sat); BOX(P, 0.28, 0.16, 0.28, sx, 0.08, sz, vang) }
      // cổ
      HOPX(P, 0.42, 0.7, 0.46, 0, 1.62, 0.44, sat, 0.35)
      // đầu to + mõm giáp + tấm giáp trán vàng
      BOX(P, 0.7, 0.64, 0.7, 0, 2.1, 0.72, sat)
      BOX(P, 0.5, 0.38, 0.3, 0, 1.97, 1.18, sat2)
      BOX(P, 0.2, 0.26, 0.04, 0, 2.28, 1.08, vang)
      // tai
      for (const s of [-1, 1]) MXY(P, [[s * 0.32, 2.4], [s * 0.14, 2.4], [s * 0.27, 2.7]], 0.1, 0.5, sat)
      // mặt: mắt rực lửa, hai luồng lửa phì ra ở mũi
      for (const s of [-1, 1]) { BOX(P, 0.13, 0.15, 0.04, s * 0.24, 2.26, 1.075, '#ffd23f'); NON(P, 0.07, 0.26, s * 0.14, 1.9, 1.32, lua1, 4, 1.9) }
      // bờm lửa ba ngọn dọc gáy
      MZY(P, [[0.66, 2.4], [0.36, 2.36], [0.3, 3.0]], 0.2, 0, lua1); MZY(P, [[0.4, 2.2], [0.1, 1.95], [-0.04, 2.68]], 0.2, 0, lua2); MZY(P, [[0.16, 1.8], [-0.1, 1.52], [-0.32, 2.22]], 0.2, 0, lua1)
      // đuôi lửa hai lớp
      MZY(P, [[-0.75, 1.45], [-0.8, 1.05], [-1.45, 0.5], [-1.75, 1.2], [-1.25, 1.9]], 0.28, 0, lua1)
      MZY(P, [[-0.9, 1.36], [-0.95, 1.1], [-1.37, 0.8], [-1.52, 1.2], [-1.25, 1.6]], 0.32, 0, lua2)
    }),
  },
  {
    ma: 'thu-nghe-sam', ten: 'Nghê Sấm', nhom: 'so-thu', bac: 'su-thi', cao: 2.16, dai: 1.73, rong: 3.5, loaiDao: 'ngheSam',
    ve: (P) => {
      const da = '#93a7bd', dam = '#5d748c', sett = '#ffe14a'
      // thân ngồi kiểu tượng đá + lục lạc vàng ở ngực
      BOX(P, 0.8, 0.9, 0.7, 0, 0.5, -0.15, da)
      BOX(P, 0.22, 0.22, 0.1, 0, 0.8, 0.24, sett)
      // hai chân trước thẳng + hai chân sau gập
      for (const s of [-1, 1]) { BOX(P, 0.22, 0.6, 0.22, s * 0.24, 0.3, 0.32, da); BOX(P, 0.26, 0.2, 0.44, s * 0.42, 0.1, 0, da) }
      // đầu vuông to
      BOX(P, 1.0, 0.8, 0.76, 0, 1.36, 0.2, da)
      // bờm xoăn: mảng sau gáy, dải dọc lưng, ba búi trên đỉnh
      BOX(P, 1.16, 0.62, 0.3, 0, 1.5, -0.1, dam); BOX(P, 0.5, 0.7, 0.16, 0, 0.8, -0.55, dam)
      for (const x of [-0.32, 0, 0.32]) BOX(P, 0.22, 0.16, 0.22, x, 1.84, 0.12, dam)
      // sừng sấm
      NON(P, 0.11, 0.34, 0, 1.76, 0.4, sett)
      // mặt: lông mày chớp, mắt to, mũi bè, miệng cười có nanh
      for (const s of [-1, 1]) BOX(P, 0.26, 0.07, 0.05, s * 0.26, 1.66, 0.59, sett)
      MAT(P, 0.26, 1.5, 0.59, 0.14, 0.18)
      BOX(P, 0.3, 0.16, 0.1, 0, 1.3, 0.62, dam)
      BOX(P, 0.56, 0.1, 0.04, 0, 1.1, 0.585, DEN)
      for (const s of [-1, 1]) BOX(P, 0.08, 0.1, 0.05, s * 0.2, 1.12, 0.6, KEM)
      // đuôi xù dựng như đám mây, trên có tia sét
      BOX(P, 0.36, 0.6, 0.22, 0, 0.6, -0.72, dam); BOX(P, 0.52, 0.4, 0.28, 0, 1.06, -0.8, dam)
      MZY(P, [[-0.72, 1.24], [-1.0, 1.58], [-0.9, 1.62], [-1.06, 2.16], [-0.74, 1.72], [-0.84, 1.68], [-0.62, 1.26]], 0.14, 0, sett)
    },
  },
]

const SO_THU_HUYEN_THOAI = [
  {
    ma: 'thu-chim-lac', ten: 'Chim Lạc', nhom: 'so-thu', bac: 'huyen-thoai', cao: 3.19, dai: 3.53, rong: 4.5, loaiDao: 'chimLac',
    ve: (P) => {
      const than = '#19b79f', dam = '#0c7f86', nguc = '#fff6d8', vang = '#ffb21f', vang2 = '#ffe27a'
      // mặt trời sau lưng: ngôi sao tám cánh của mặt trống đồng, ngả ra sau
      const sao = []; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 0.66 : 1.3; sao.push([Math.sin(a) * r, Math.cos(a) * r]) }
      { const g = manh(sao, 0.1); g.rotateX(-0.35); g.translate(0, 1.95, -1.0); THEM(P, g, '#ffd84a') }
      // thân dày + ngực sáng
      BOX(P, 0.74, 0.7, 1.1, 0, 1.3, -0.1, than)
      BOX(P, 0.5, 0.46, 0.04, 0, 1.26, 0.455, nguc)
      // hai chân dài
      for (const s of [-1, 1]) { BOX(P, 0.08, 1.0, 0.08, s * 0.15, 0.5, 0, vang); BOX(P, 0.2, 0.06, 0.3, s * 0.15, 0.03, 0.06, vang) }
      // cổ dài có đai vàng + đầu
      HOPX(P, 0.3, 0.8, 0.3, 0, 1.95, 0.5, than, 0.3)
      HOPX(P, 0.34, 0.1, 0.34, 0, 1.82, 0.46, vang2, 0.3)
      BOX(P, 0.5, 0.46, 0.54, 0, 2.42, 0.7, than)
      // mỏ dài
      NON(P, 0.13, 0.62, 0, 2.36, 0.96, vang, 4, Math.PI / 2)
      // mào dài vuốt ra sau (hai dải)
      MZY(P, [[0.58, 2.64], [0.34, 2.64], [-0.42, 3.1], [-0.16, 2.76]], 0.1, 0, vang); MZY(P, [[0.44, 2.58], [-0.36, 2.64], [0.04, 2.44]], 0.08, 0, dam)
      // mặt
      MAT(P, 0.15, 2.48, 0.98, 0.1, 0.13)
      // hai cánh dang, hai tầng lông, xoè chếch về sau
      for (const s of [-1, 1]) {
        MXY(P, [[s * 0.3, 1.55], [s * 1.6, 2.3], [s * 1.75, 1.85], [s * 1.4, 1.45], [s * 0.3, 1.1]], 0.1, -0.1, than, s * 0.45)
        MXY(P, [[s * 0.5, 1.2], [s * 1.4, 1.45], [s * 1.58, 1.05], [s * 0.95, 0.92]], 0.1, -0.16, dam, s * 0.45)
      }
      // đuôi dài: hai lông
      MZY(P, [[-0.6, 1.6], [-0.6, 1.2], [-1.75, 0.86], [-1.45, 1.36]], 0.36, 0, dam); MZY(P, [[-0.6, 1.66], [-0.6, 1.46], [-1.95, 1.56], [-1.55, 1.7]], 0.14, 0, vang)
    },
  },
  {
    ma: 'thu-rong-lac', ten: 'Rồng Lạc', nhom: 'so-thu', bac: 'huyen-thoai', cao: 3.37, dai: 4.99, rong: 5.5, loaiDao: 'rongLac',
    ve: (P) => {
      const da = '#2f4bc0', vang = '#ffc23d', canh = '#8a3df0', sao = '#fff2b3'
      // thân to + đai bụng vàng
      BOX(P, 1.3, 1.1, 1.8, 0, 1.2, -0.35, da)
      BOX(P, 1.34, 0.22, 1.5, 0, 0.84, -0.35, vang)
      // bốn chân
      for (const sx of [-0.44, 0.44]) for (const sz of [0.25, -0.95]) BOX(P, 0.4, 0.7, 0.44, sx, 0.35, sz, da)
      // cổ ngắn, dày
      THANH(P, [0, 1.5, 0.3], [0, 2.1, 0.75], 0.7, 0.7, da)
      // đầu to + mõm
      BOX(P, 1.0, 0.8, 0.9, 0, 2.4, 0.9, da)
      BOX(P, 0.7, 0.4, 0.4, 0, 2.2, 1.5, nhat(da, 0.3))
      // hai sừng vàng + hai râu dài
      for (const s of [-1, 1]) { NON(P, 0.13, 0.7, s * 0.3, 2.76, 0.7, vang, 4, -0.5); THANH(P, [s * 0.36, 2.15, 1.65], [s * 0.9, 1.7, 2.0], 0.07, 0.07, vang) }
      // mặt: mắt to + viên ngọc trán
      MAT(P, 0.3, 2.56, 1.36, 0.16, 0.2)
      MXY(P, [[-0.13, 2.76], [0.13, 2.76], [0, 2.54]], 0.04, 1.36, vang)
      // gai vàng dọc sống lưng (một dải ba gai)
      MZY(P, [[0.3, 1.72], [0.1, 2.14], [-0.1, 1.74], [-0.4, 2.14], [-0.6, 1.74], [-0.86, 2.08], [-1.0, 1.72]], 0.12, 0, vang)
      // đôi cánh chứa trời sao, gọn hơn thân, xoè chếch về sau
      for (const s of [-1, 1]) {
        MXY(P, [[s * 0.55, 1.6], [s * 0.8, 2.7], [s * 1.9, 2.95], [s * 1.75, 2.3], [s * 1.45, 2.15], [s * 1.3, 1.65]], 0.08, -0.1, canh, s * 0.5)
        HOPX(P, 0.28, 0.28, 0.14, s * 1.3 * Math.cos(0.5), 2.4, -0.1 - 1.3 * Math.sin(0.5), sao, 0, s * 0.5, Math.PI / 4)
      }
      // đuôi dày hai khúc, chóp có vây vàng
      THANH(P, [0, 1.2, -1.1], [0, 0.6, -1.85], 0.62, 0.62, da); THANH(P, [0, 0.6, -1.8], [0, 0.9, -2.4], 0.38, 0.38, da)
      MZY(P, [[-2.3, 1.1], [-2.45, 0.7], [-2.95, 1.25]], 0.1, 0, vang)
    },
  },
]

// vây / đuôi nhìn từ hông [z, y] rồi xoè một góc quanh trục đứng đi qua z = zTruc
const VAYXOE = (P, pts, day, col, goc, zTruc) => { const g = manh(pts, day); g.rotateY(-Math.PI / 2); g.translate(0, 0, -zTruc); g.rotateY(goc); g.translate(0, 0, zTruc); THEM(P, g, col) }
// mắt cá: hai bên đầu
const MATCA = (P, x, y, z, r = 0.12) => { for (const s of [-1, 1]) BOX(P, 0.04, r, r, s * x, y, z, DEN) }

// ═════════ 3. CÁ của hồ câu (12) — bụng ở y = 0, đầu hướng +z, dài 0,5–1,6 ═════════
const CA = [
  {
    ma: 'ca-ro', ten: 'Cá rô', nhom: 'ca', bac: 'thuong', cao: 0.43, dai: 0.68, rong: 2, noi: 'ho',
    ve: co(0.5, (P, o) => {
      const than = o.mau || o.pick(['#8aa24e', '#9a9a52', '#7f9a6a']), vay = '#e0903a'
      // thân + bụng nhạt + hai khoang sậm
      BOX(P, 0.4, 0.6, 0.8, 0, 0.3, -0.05, than)
      BOX(P, 0.42, 0.16, 0.72, 0, 0.08, -0.05, '#f3e3a3')
      for (const z of [0, -0.26]) BOX(P, 0.42, 0.4, 0.1, 0, 0.4, z, toi(than, 0.72))
      // đầu
      BOX(P, 0.36, 0.46, 0.24, 0, 0.29, 0.46, than)
      BOX(P, 0.2, 0.06, 0.04, 0, 0.16, 0.585, toi(than, 0.5))
      MATCA(P, 0.185, 0.38, 0.46, 0.13)
      // vây lưng có gai
      MZY(P, [[0.3, 0.6], [0.2, 0.84], [0.1, 0.64], [0, 0.86], [-0.12, 0.64], [-0.24, 0.84], [-0.36, 0.6]], 0.06, 0, vay)
      // hai vây ngực
      for (const s of [-1, 1]) CANH(P, [[s * 0.2, 0.2], [s * 0.48, 0.04], [s * 0.2, -0.06]], 0.05, 0.24, vay, -s * 0.3)
      // đuôi
      MZY(P, [[-0.45, 0.4], [-0.45, 0.2], [-0.76, 0.02], [-0.66, 0.3], [-0.76, 0.58]], 0.06, 0, vay)
    }),
  },
  {
    ma: 'ca-chep', ten: 'Cá chép', nhom: 'ca', bac: 'thuong', cao: 0.5, dai: 1.07, rong: 2, noi: 'ho',
    ve: co(0.52, (P, o) => {
      const than = o.mau || o.pick(['#e8963a', '#d9a23f', '#c98b3e']), vay = toi(than, 0.8)
      // thân: lưng gù, thon dần về đuôi (một tấm nhìn từ hông) + bụng nhạt
      MZY(P, [[0.72, 0.3], [0.56, 0.56], [0.1, 0.74], [-0.5, 0.6], [-0.84, 0.42], [-0.84, 0.24], [-0.4, 0.04], [0.3, 0], [0.62, 0.1]], 0.46, 0, than)
      MZY(P, [[0.62, 0.1], [0.3, 0], [-0.4, 0.04], [-0.7, 0.2], [0.6, 0.22]], 0.47, 0, '#fff1cf')
      // ba mảng vảy sáng
      BOX(P, 0.48, 0.14, 0.14, 0, 0.5, 0.12, nhat(than, 0.4)); BOX(P, 0.48, 0.14, 0.14, 0, 0.4, -0.16, nhat(than, 0.4)); BOX(P, 0.44, 0.12, 0.12, 0, 0.46, -0.46, nhat(than, 0.4))
      // đầu: mang, mắt, môi dày, hai râu
      BOX(P, 0.47, 0.34, 0.04, 0, 0.33, 0.36, vay)
      MATCA(P, 0.235, 0.42, 0.52, 0.14)
      BOX(P, 0.26, 0.1, 0.08, 0, 0.25, 0.7, '#ffd9a0')
      for (const s of [-1, 1]) THANH(P, [s * 0.12, 0.2, 0.7], [s * 0.24, 0.06, 0.84], 0.04, 0.04, vay)
      // vây lưng dài
      MZY(P, [[0.2, 0.7], [0.08, 0.96], [-0.5, 0.82], [-0.56, 0.58]], 0.06, 0, vay)
      // hai vây ngực
      for (const s of [-1, 1]) CANH(P, [[s * 0.23, 0.3], [s * 0.54, 0.12], [s * 0.23, 0]], 0.05, 0.23, vay, -s * 0.35)
      // đuôi xoè
      MZY(P, [[-0.8, 0.42], [-0.8, 0.24], [-1.2, 0], [-1.04, 0.33], [-1.2, 0.72]], 0.06, 0, vay)
    }),
  },
  {
    ma: 'ca-tre', ten: 'Cá trê', nhom: 'ca', bac: 'thuong', cao: 0.3, dai: 1.36, rong: 2, noi: 'song',
    ve: co(0.6, (P, o) => {
      const than = o.mau || o.pick(['#8e93a6', '#a08e7c', '#86999a']), dam = toi(than, 0.8), sang = nhat(than, 0.4)
      // đầu bẹt rộng: cằm nhạt, miệng rộng, mắt trên đỉnh
      BOX(P, 0.6, 0.3, 0.44, 0, 0.16, 0.48, than)
      BOX(P, 0.5, 0.06, 0.4, 0, 0.03, 0.48, KEM)
      BOX(P, 0.36, 0.05, 0.04, 0, 0.12, 0.705, DEN)
      for (const s of [-1, 1]) BOX(P, 0.1, 0.05, 0.1, s * 0.2, 0.32, 0.56, DEN)
      // bốn sợi râu dài
      for (const s of [-1, 1]) { THANH(P, [s * 0.26, 0.14, 0.7], [s * 0.66, 0.1, 0.92], 0.04, 0.04, dam); THANH(P, [s * 0.14, 0.06, 0.7], [s * 0.32, 0.03, 1.04], 0.04, 0.04, dam) }
      // thân dài thon dần (ba khúc)
      BOX(P, 0.44, 0.34, 0.5, 0, 0.18, 0.02, than); BOX(P, 0.32, 0.3, 0.44, 0, 0.17, -0.42, than); BOX(P, 0.2, 0.24, 0.36, 0, 0.15, -0.8, than)
      // dải sáng dọc hai bên hông
      BOX(P, 0.45, 0.07, 0.4, 0, 0.16, 0.02, sang); BOX(P, 0.33, 0.06, 0.34, 0, 0.15, -0.42, sang)
      // vây lưng thấp chạy dài
      MZY(P, [[0.1, 0.34], [-0.9, 0.26], [-0.9, 0.42], [0, 0.5]], 0.05, 0, dam)
      // hai vây ngực
      for (const s of [-1, 1]) CANH(P, [[s * 0.22, 0.26], [s * 0.52, 0.1], [s * 0.22, 0]], 0.05, 0.1, dam, 0)
      // đuôi tròn
      MZY(P, [[-0.96, 0.26], [-0.96, 0.06], [-1.14, 0], [-1.22, 0.16], [-1.14, 0.34]], 0.06, 0, dam)
    }),
  },
  {
    ma: 'ca-diec', ten: 'Cá diếc', nhom: 'ca', bac: 'thuong', cao: 0.46, dai: 0.76, rong: 2, noi: 'ho',
    ve: co(0.5, (P, o) => {
      const than = o.mau || o.pick(['#c9ccd6', '#b9c8d2', '#d6d0b8']), vay = '#ff8a6a'
      // thân cao hình thoi + lưng sậm + bụng nhạt
      MZY(P, [[0.52, 0.34], [0.2, 0.74], [-0.3, 0.7], [-0.62, 0.4], [-0.3, 0.06], [0.2, 0]], 0.3, 0, than)
      MZY(P, [[0.2, 0.74], [-0.3, 0.7], [-0.42, 0.58], [0.32, 0.6]], 0.31, 0, toi(than, 0.78))
      MZY(P, [[0.2, 0], [-0.3, 0.06], [-0.4, 0.16], [0.32, 0.12]], 0.31, 0, KEM)
      // mặt: mắt, môi, nắp mang
      MATCA(P, 0.14, 0.42, 0.3, 0.14)
      BOX(P, 0.14, 0.1, 0.08, 0, 0.33, 0.5, '#ffb3a0')
      BOX(P, 0.32, 0.26, 0.04, 0, 0.36, 0.16, toi(than, 0.86))
      // bốn vảy sáng hai bên hông
      for (const [z, y] of [[0.02, 0.46], [-0.14, 0.36], [-0.14, 0.56], [-0.3, 0.46]]) BOX(P, 0.32, 0.09, 0.09, 0, y, z, nhat(than, 0.6))
      // vây lưng
      MZY(P, [[0.1, 0.72], [-0.3, 0.7], [-0.24, 0.92]], 0.05, 0, vay)
      // hai vây ngực
      for (const s of [-1, 1]) CANH(P, [[s * 0.15, 0.2], [s * 0.4, 0.04], [s * 0.15, -0.04]], 0.05, 0.26, vay, -s * 0.3)
      // đuôi chẻ đôi
      MZY(P, [[-0.58, 0.46], [-0.58, 0.34], [-0.98, 0.1], [-0.8, 0.4], [-0.98, 0.74]], 0.05, 0, vay)
    }),
  },
  {
    ma: 'ca-bong', ten: 'Cá bống', nhom: 'ca', bac: 'thuong', cao: 0.26, dai: 0.72, rong: 2, noi: 'song',
    ve: co(0.46, (P, o) => {
      const than = o.mau || o.pick(['#d2b77c', '#c2ad8a', '#b9a66f']), dom = toi(than, 0.62), vay = '#f3deaa'
      // đầu to dẹt + cằm nhạt
      BOX(P, 0.52, 0.36, 0.42, 0, 0.18, 0.36, than)
      BOX(P, 0.44, 0.06, 0.36, 0, 0.03, 0.38, KEM)
      // hai mắt lồi trên đỉnh đầu
      for (const s of [-1, 1]) { BOX(P, 0.17, 0.17, 0.17, s * 0.15, 0.42, 0.4, KEM); BOX(P, 0.1, 0.11, 0.04, s * 0.15, 0.43, 0.49, DEN) }
      // miệng rộng
      BOX(P, 0.34, 0.05, 0.04, 0, 0.14, 0.575, dom)
      // thân thon dần + ba khoang sậm vắt qua lưng
      BOX(P, 0.38, 0.3, 0.46, 0, 0.16, -0.06, than); BOX(P, 0.26, 0.24, 0.4, 0, 0.14, -0.46, than)
      BOX(P, 0.39, 0.12, 0.12, 0, 0.26, 0.02, dom); BOX(P, 0.39, 0.12, 0.1, 0, 0.26, -0.2, dom); BOX(P, 0.27, 0.1, 0.1, 0, 0.22, -0.5, dom)
      // hai vây lưng
      MZY(P, [[0.1, 0.31], [-0.24, 0.31], [-0.12, 0.56], [0.04, 0.52]], 0.05, 0, vay); MZY(P, [[-0.3, 0.26], [-0.62, 0.26], [-0.56, 0.46], [-0.36, 0.48]], 0.05, 0, vay)
      // hai vây ngực tròn xoè tựa xuống đáy
      for (const s of [-1, 1]) CANH(P, [[s * 0.24, 0.2], [s * 0.5, 0.24], [s * 0.62, 0.04], [s * 0.48, -0.14], [s * 0.22, -0.06]], 0.05, 0.19, vay, -s * 0.25)
      // đuôi quạt tròn
      MZY(P, [[-0.64, 0.24], [-0.64, 0.06], [-0.86, 0], [-0.98, 0.16], [-0.86, 0.34]], 0.05, 0, vay)
    }),
  },
  {
    ma: 'ca-vang', ten: 'Cá vàng', nhom: 'ca', bac: 'hiem', cao: 0.51, dai: 0.76, rong: 2, noi: 'ho',
    ve: co(0.55, (P, o) => {
      const than = o.mau || o.pick(['#ff9a2e', '#ff7b3a', '#ffb347']), vay = nhat(than, 0.35)
      // thân tròn
      BALL(P, 0.38, 0, 0.36, 0.1, than, 0.9, 1, 1.15)
      // mặt: hai mắt lồi to, môi
      for (const s of [-1, 1]) { BOX(P, 0.12, 0.18, 0.18, s * 0.28, 0.46, 0.34, KEM); BOX(P, 0.04, 0.1, 0.1, s * 0.345, 0.46, 0.36, DEN) }
      BOX(P, 0.14, 0.08, 0.08, 0, 0.3, 0.5, '#ff6a5a')
      // vây lưng
      MZY(P, [[0.14, 0.66], [-0.24, 0.6], [-0.2, 0.92], [0.04, 0.86]], 0.06, 0, vay)
      // hai vây ngực
      for (const s of [-1, 1]) CANH(P, [[s * 0.24, 0.2], [s * 0.58, 0.06], [s * 0.3, -0.06]], 0.05, 0.26, vay, -s * 0.3)
      // đuôi xoè đôi (hai dải chữ V)
      for (const s of [-1, 1]) VAYXOE(P, [[-0.2, 0.5], [-0.2, 0.26], [-0.84, 0], [-0.72, 0.36], [-0.9, 0.8]], 0.06, vay, -s * 0.45, -0.2)
    }),
  },
  {
    ma: 'ca-koi', ten: 'Cá koi', nhom: 'ca', bac: 'hiem', cao: 0.48, dai: 1.59, rong: 2.5, noi: 'ho',
    ve: co(0.71, (P, o) => {
      const nen = KEM, dom = o.mau || o.pick(['#ff6a3a', '#ff8a2a', '#e5484d']), den = '#3b3340', vay = nhat(dom, 0.45)
      // thân dài thuôn + khúc đuôi
      BOX(P, 0.4, 0.44, 1.0, 0, 0.24, -0.05, nen)
      BOX(P, 0.3, 0.34, 0.34, 0, 0.22, -0.68, nen)
      // các mảng màu ôm qua lưng (đỏ cam + một mảng đen)
      BOX(P, 0.42, 0.24, 0.3, 0, 0.36, 0.2, dom); BOX(P, 0.42, 0.2, 0.26, 0, 0.38, -0.32, dom); BOX(P, 0.32, 0.16, 0.14, 0, 0.34, -0.72, dom)
      BOX(P, 0.22, 0.04, 0.2, 0.07, 0.47, -0.05, den)
      // đầu: mảng đỏ trên đỉnh, mắt, hai râu
      BOX(P, 0.38, 0.4, 0.3, 0, 0.23, 0.58, nen)
      BOX(P, 0.3, 0.06, 0.24, 0, 0.44, 0.58, dom)
      MATCA(P, 0.195, 0.3, 0.62, 0.12)
      for (const s of [-1, 1]) THANH(P, [s * 0.1, 0.12, 0.73], [s * 0.22, 0.05, 0.86], 0.04, 0.04, dom)
      // vây lưng
      MZY(P, [[0.2, 0.46], [-0.4, 0.46], [-0.3, 0.66], [0.1, 0.68]], 0.05, 0, vay)
      // hai vây ngực dài
      for (const s of [-1, 1]) CANH(P, [[s * 0.2, 0.36], [s * 0.62, 0.2], [s * 0.58, -0.04], [s * 0.2, 0.1]], 0.05, 0.2, vay, -s * 0.25)
      // đuôi dài mềm
      MZY(P, [[-0.84, 0.36], [-0.84, 0.1], [-1.32, 0], [-1.16, 0.26], [-1.36, 0.62]], 0.05, 0, vay)
    }),
  },
  {
    ma: 'ca-than-tien', ten: 'Cá thần tiên', nhom: 'ca', bac: 'hiem', cao: 0.9, dai: 0.71, rong: 2, noi: 'song',
    ve: co(0.6, (P, o) => {
      const than = o.mau || o.pick(['#f3ead0', '#ffe9a8', '#dfe6ee']), vay = '#ffd23f', den = '#3b3340'
      // thân dẹt hình thoi cao + ba sọc đen dọc
      MZY(P, [[0.42, 0.7], [0.1, 1.0], [-0.3, 0.9], [-0.42, 0.7], [-0.3, 0.46], [0.1, 0.36]], 0.16, 0, than)
      BOX(P, 0.17, 0.42, 0.07, 0, 0.69, 0.16, den); BOX(P, 0.17, 0.5, 0.07, 0, 0.68, -0.08, den); BOX(P, 0.17, 0.4, 0.07, 0, 0.68, -0.3, den)
      // mặt
      MATCA(P, 0.085, 0.74, 0.3, 0.1)
      // vây lưng vuốt lên ra sau + vây hậu môn vuốt xuống chạm đáy
      MZY(P, [[0.1, 1.0], [-0.3, 0.9], [-0.58, 1.5]], 0.05, 0, vay)
      MZY(P, [[0.1, 0.36], [-0.3, 0.46], [-0.54, 0]], 0.05, 0, vay)
      // hai sợi vây bụng dài
      for (const s of [-1, 1]) THANH(P, [s * 0.05, 0.4, 0.14], [s * 0.14, 0.03, -0.1], 0.04, 0.04, vay)
      // đuôi
      MZY(P, [[-0.4, 0.76], [-0.4, 0.64], [-0.76, 0.44], [-0.66, 0.7], [-0.76, 0.96]], 0.05, 0, vay)
    }),
  },
  {
    ma: 'ca-noc', ten: 'Cá nóc', nhom: 'ca', bac: 'hiem', cao: 0.52, dai: 0.6, rong: 2, noi: 'bien',
    ve: co(0.6, (P, o) => {
      const than = o.mau || o.pick(['#e8c84a', '#c9d66a', '#f0b84a']), vay = toi(than, 0.8)
      // thân tròn phồng
      BALL(P, 0.42, 0, 0.36, 0, than)
      // gai quanh thân (tám chiếc)
      NON(P, 0.07, 0.18, 0, 0.68, 0, KEM); NON(P, 0.07, 0.18, 0, 0.6, 0.22, KEM, 4, 0.7); NON(P, 0.07, 0.18, 0, 0.6, -0.22, KEM, 4, -0.7); NON(P, 0.07, 0.18, 0, 0.38, -0.34, KEM, 4, -Math.PI / 2)
      for (const s of [-1, 1]) { NON(P, 0.07, 0.18, s * 0.34, 0.38, 0, KEM, 4, 0, -s * Math.PI / 2); NON(P, 0.07, 0.18, s * 0.26, 0.58, 0, KEM, 4, 0, -s * 0.8) }
      // mặt: mắt to, môi
      for (const s of [-1, 1]) { BOX(P, 0.13, 0.17, 0.06, s * 0.17, 0.46, 0.34, KEM); BOX(P, 0.07, 0.1, 0.04, s * 0.17, 0.46, 0.375, DEN) }
      BOX(P, 0.16, 0.1, 0.08, 0, 0.28, 0.38, '#ff8fab')
      // hai vây ngực nhỏ
      for (const s of [-1, 1]) BOX(P, 0.16, 0.14, 0.04, s * 0.42, 0.26, 0.06, vay)
      // đuôi nhỏ
      MZY(P, [[-0.32, 0.44], [-0.32, 0.3], [-0.58, 0.2], [-0.58, 0.54]], 0.05, 0, vay)
    }),
  },
  {
    ma: 'ca-map-con', ten: 'Cá mập con', nhom: 'ca', bac: 'su-thi', cao: 0.69, dai: 1.59, rong: 2.5, noi: 'bien',
    ve: co(0.77, (P, o) => {
      const lung = o.mau || '#6f8fb5'
      // thân + bụng trắng + khúc đuôi
      BOX(P, 0.44, 0.4, 0.9, 0, 0.26, 0, lung)
      BOX(P, 0.4, 0.14, 0.86, 0, 0.07, 0, KEM)
      BOX(P, 0.3, 0.3, 0.36, 0, 0.24, -0.6, lung)
      // đầu: mõm nhọn, hàm dưới, răng, mắt, má hồng
      BOX(P, 0.4, 0.34, 0.26, 0, 0.25, 0.56, lung)
      MZY(P, [[0.68, 0.42], [0.68, 0.12], [0.92, 0.2]], 0.34, 0, lung)
      BOX(P, 0.3, 0.06, 0.2, 0, 0.05, 0.58, KEM)
      BOX(P, 0.28, 0.06, 0.04, 0, 0.115, 0.7, KEM)
      MATCA(P, 0.205, 0.32, 0.58, 0.1)
      for (const s of [-1, 1]) BOX(P, 0.03, 0.06, 0.1, s * 0.205, 0.2, 0.52, HONG)
      // vây lưng tam giác to + vây lưng nhỏ
      MZY(P, [[0.14, 0.46], [-0.26, 0.46], [-0.22, 0.9]], 0.07, 0, lung); MZY(P, [[-0.5, 0.39], [-0.7, 0.39], [-0.7, 0.54]], 0.06, 0, lung)
      // hai vây ngực
      for (const s of [-1, 1]) CANH(P, [[s * 0.2, 0.3], [s * 0.64, 0], [s * 0.2, -0.02]], 0.06, 0.18, lung, -s * 0.2)
      // đuôi lưỡi liềm (thuỳ trên dài)
      MZY(P, [[-0.74, 0.34], [-0.74, 0.16], [-1.0, 0], [-0.92, 0.24], [-1.14, 0.82]], 0.07, 0, lung)
    }),
  },
  {
    ma: 'ca-duoi', ten: 'Cá đuối', nhom: 'ca', bac: 'su-thi', cao: 0.23, dai: 1.53, rong: 2.5, noi: 'bien',
    ve: co(0.72, (P, o) => {
      const lung = o.mau || '#5a7fc0', dom = '#bcd8ff'
      // thân dẹt hình thoi (hai cánh)
      MXZ(P, [[0, 0.6], [0.36, 0.3], [0.8, -0.05], [0.3, -0.4], [0, -0.5], [-0.3, -0.4], [-0.8, -0.05], [-0.36, 0.3]], 0.12, 0.08, lung)
      MXZ(P, [[0, 0.5], [0.3, 0.24], [0.6, -0.04], [0.24, -0.32], [0, -0.4], [-0.24, -0.32], [-0.6, -0.04], [-0.3, 0.24]], 0.03, 0.015, KEM)
      // gồ lưng
      BOX(P, 0.34, 0.14, 0.7, 0, 0.2, 0, lung)
      // đầu: hai vây đầu, hai mắt trên lưng
      for (const s of [-1, 1]) { BOX(P, 0.1, 0.08, 0.2, s * 0.16, 0.1, 0.66, lung); BOX(P, 0.08, 0.06, 0.1, s * 0.14, 0.29, 0.22, DEN) }
      // đốm sáng trên cánh
      for (const s of [-1, 1]) { BOX(P, 0.14, 0.02, 0.14, s * 0.42, 0.145, 0.04, dom); BOX(P, 0.1, 0.02, 0.1, s * 0.26, 0.145, -0.24, dom) }
      // đuôi dài mảnh
      BOX(P, 0.06, 0.06, 0.9, 0, 0.1, -0.92, lung)
    }),
  },
  {
    ma: 'ca-chep-rong', ten: 'Cá chép hoá rồng', nhom: 'ca', bac: 'huyen-thoai', cao: 0.6, dai: 1.59, rong: 3, noi: 'song',
    ve: co(0.565, (P) => {
      const vang = '#ffc93a', doo = '#e5484d', cam = '#ff8a2a'
      // thân + bụng + khúc đuôi + hai mảng vảy cam
      BOX(P, 0.5, 0.64, 1.0, 0, 0.36, -0.05, vang)
      BOX(P, 0.52, 0.2, 0.9, 0, 0.1, -0.05, KEM)
      BOX(P, 0.38, 0.46, 0.4, 0, 0.36, -0.7, vang)
      BOX(P, 0.52, 0.18, 0.18, 0, 0.5, 0.12, cam); BOX(P, 0.52, 0.18, 0.18, 0, 0.42, -0.26, cam)
      // đầu rồng + mõm
      BOX(P, 0.5, 0.56, 0.4, 0, 0.36, 0.62, vang)
      BOX(P, 0.36, 0.26, 0.2, 0, 0.24, 0.9, nhat(vang, 0.45))
      MATCA(P, 0.255, 0.44, 0.68, 0.16)
      // hai sừng + hai râu rồng dài
      for (const s of [-1, 1]) { NON(P, 0.08, 0.44, s * 0.16, 0.62, 0.52, doo, 4, -0.5, -s * 0.25); THANH(P, [s * 0.18, 0.2, 1.0], [s * 0.54, 0.52, 1.24], 0.05, 0.05, doo) }
      // bờm lửa dọc lưng
      MZY(P, [[0.4, 0.64], [0.3, 1.0], [0.1, 0.74], [-0.06, 1.06], [-0.3, 0.74], [-0.5, 1.0], [-0.6, 0.66]], 0.08, 0, doo)
      // hai vây ngực
      for (const s of [-1, 1]) CANH(P, [[s * 0.25, 0.4], [s * 0.72, 0.2], [s * 0.66, -0.1], [s * 0.25, 0.06]], 0.05, 0.26, doo, -s * 0.3)
      // đuôi lửa xoè, lõi vàng
      MZY(P, [[-0.88, 0.56], [-0.88, 0.2], [-1.32, 0], [-1.2, 0.4], [-1.52, 0.5], [-1.24, 0.66], [-1.42, 1.02]], 0.08, 0, doo)
      MZY(P, [[-0.9, 0.46], [-0.9, 0.3], [-1.16, 0.26], [-1.2, 0.52]], 0.1, 0, vang)
      // viên ngọc trước miệng
      BALL(P, 0.12, 0, 0.3, 1.2, '#bff3ff')
    }),
  },
]

// ═════════ 4. THÚ BIỂN (12) — nằm trên cạn, bụng / chân chạm y = 0, mặt hướng +z ═════════
const BIEN = [
  {
    ma: 'thu-ca-heo', ten: 'Cá heo', nhom: 'bien', bac: 'su-thi', cao: 0.86, dai: 2.37, rong: 3.5,
    ve: co(0.8, (P, o) => {
      const lung = o.mau || o.pick(['#4aa3df', '#5b8fd9', '#52b3c9']), vay = toi(lung, 0.82)
      // thân + bụng sáng
      BOX(P, 0.7, 0.56, 1.0, 0, 0.4, 0, lung)
      BOX(P, 0.56, 0.12, 1.5, 0, 0.06, 0.3, KEM)
      // khúc đuôi vểnh lên
      THANH(P, [0, 0.36, -0.4], [0, 0.66, -1.2], 0.42, 0.36, lung)
      // đầu tròn + mỏ (hàm dưới sáng)
      BOX(P, 0.72, 0.6, 0.6, 0, 0.42, 0.78, lung)
      BOX(P, 0.3, 0.14, 0.36, 0, 0.24, 1.22, lung)
      BOX(P, 0.26, 0.05, 0.3, 0, 0.15, 1.2, KEM)
      // mặt
      MAT(P, 0.24, 0.5, 1.09, 0.1, 0.14); MA(P, 0.27, 0.34, 1.09)
      // vây lưng cong về sau
      MZY(P, [[0.14, 0.68], [-0.34, 0.68], [-0.5, 1.08], [-0.16, 0.94]], 0.08, 0, vay)
      // hai vây ngực
      for (const s of [-1, 1]) CANH(P, [[s * 0.34, 0.5], [s * 0.82, 0.16], [s * 0.72, 0], [s * 0.34, 0.16]], 0.06, 0.24, vay, -s * 0.25)
      // đuôi nằm ngang
      MXZ(P, [[0, -1.05], [0.56, -1.56], [0.2, -1.4], [0, -1.46], [-0.2, -1.4], [-0.56, -1.56]], 0.08, 0.68, vay)
    }),
  },
  {
    ma: 'thu-rua-bien', ten: 'Rùa biển', nhom: 'bien', bac: 'hiem', cao: 0.41, dai: 1.54, rong: 3,
    ve: co(0.75, (P, o) => {
      const mai = o.mau || o.pick(['#3f9d7a', '#4a8fb0', '#6f9a4a']), da = '#a8dba8'
      // yếm + mai dẹt hình giọt nước + gồ mai
      BOX(P, 0.7, 0.18, 1.0, 0, 0.09, -0.06, '#f3e9b8')
      MXZ(P, [[0, 0.62], [0.46, 0.36], [0.58, -0.1], [0.38, -0.58], [0, -0.76], [-0.38, -0.58], [-0.58, -0.1], [-0.46, 0.36]], 0.22, 0.28, mai)
      MXZ(P, [[0, 0.42], [0.3, 0.22], [0.38, -0.1], [0.24, -0.42], [0, -0.54], [-0.24, -0.42], [-0.38, -0.1], [-0.3, 0.22]], 0.12, 0.45, nhat(mai, 0.3))
      BOX(P, 0.26, 0.04, 0.36, 0, 0.52, -0.06, toi(mai, 0.8))
      // đầu
      BOX(P, 0.42, 0.38, 0.44, 0, 0.36, 0.84, da)
      // mặt
      MAT(P, 0.13, 0.42, 1.07, 0.09, 0.12); MA(P, 0.15, 0.3, 1.07, 0.08, 0.05)
      // hai chèo trước dài
      for (const s of [-1, 1]) CANH(P, [[s * 0.4, 0.42], [s * 1.1, 0.5], [s * 1.26, 0.2], [s * 0.9, -0.1], [s * 0.4, 0.12]], 0.07, 0.2, da, -s * 0.1)
      // hai chèo sau
      for (const s of [-1, 1]) CANH(P, [[s * 0.3, -0.5], [s * 0.62, -0.86], [s * 0.4, -0.96], [s * 0.2, -0.7]], 0.07, 0.1, da)
      // đuôi
      NON(P, 0.08, 0.22, 0, 0.16, -0.74, da, 4, -Math.PI / 2)
    }),
  },
  {
    ma: 'thu-hai-cau', ten: 'Hải cẩu', nhom: 'bien', bac: 'thuong', cao: 0.83, dai: 1.64, rong: 3,
    ve: co(0.7, (P, o) => {
      const long = o.mau || o.pick(['#a9b4c2', '#c9c2b4', '#8f9aad']), bung = nhat(long, 0.55), dam = toi(long, 0.8)
      // thân mập + bụng sáng
      BALL(P, 0.5, 0, 0.46, -0.1, long, 1, 0.84, 1.5)
      BOX(P, 0.6, 0.14, 1.0, 0, 0.07, -0.1, bung)
      // đốm lưng
      BOX(P, 0.2, 0.06, 0.2, 0.1, 0.8, -0.1, dam); BOX(P, 0.14, 0.08, 0.14, -0.1, 0.74, -0.36, dam)
      // cổ ngẩng + đầu
      THANH(P, [0, 0.5, 0.3], [0, 0.78, 0.6], 0.5, 0.46, long)
      BOX(P, 0.6, 0.52, 0.5, 0, 0.92, 0.66, long)
      // mặt: mõm sáng, mũi, mắt, hai sợi ria
      BOX(P, 0.34, 0.2, 0.1, 0, 0.8, 0.94, bung); BOX(P, 0.1, 0.07, 0.04, 0, 0.87, 1.0, DEN)
      MAT(P, 0.17, 0.98, 0.92)
      for (const s of [-1, 1]) THANH(P, [s * 0.16, 0.8, 0.98], [s * 0.42, 0.72, 1.02], 0.03, 0.03, DEN)
      // hai chân chèo trước
      for (const s of [-1, 1]) CANH(P, [[s * 0.36, 0.36], [s * 0.84, 0.16], [s * 0.76, -0.06], [s * 0.36, 0.04]], 0.07, 0.16, dam, -s * 0.12)
      // khúc đuôi + chèo đuôi
      BOX(P, 0.36, 0.28, 0.4, 0, 0.2, -0.84, long)
      MXZ(P, [[0, -0.9], [0.32, -1.3], [0.1, -1.16], [0, -1.24], [-0.1, -1.16], [-0.32, -1.3]], 0.08, 0.14, dam)
    }),
  },
  {
    ma: 'thu-chim-canh-cut', ten: 'Chim cánh cụt', nhom: 'bien', bac: 'thuong', cao: 0.89, dai: 0.6, rong: 2,
    ve: co(0.62, (P, o) => {
      const lung = o.mau || o.pick(['#2d3250', '#3b4a6b', '#3a3550'])
      // thân + bụng trắng
      BOX(P, 0.62, 0.72, 0.5, 0, 0.44, 0, lung)
      BOX(P, 0.44, 0.58, 0.04, 0, 0.42, 0.26, KEM)
      // hai bàn chân
      for (const s of [-1, 1]) BOX(P, 0.22, 0.08, 0.3, s * 0.16, 0.04, 0.1, CAM)
      // đầu + mặt trắng
      BOX(P, 0.64, 0.5, 0.52, 0, 1.03, 0.02, lung)
      BOX(P, 0.46, 0.3, 0.04, 0, 0.98, 0.29, KEM)
      MAT(P, 0.13, 1.04, 0.315); MA(P, 0.2, 0.92, 0.315)
      // mỏ
      NON(P, 0.09, 0.2, 0, 0.94, 0.3, CAM, 4, Math.PI / 2)
      // chỏm lông vàng
      MZY(P, [[0.16, 1.28], [-0.06, 1.28], [-0.14, 1.44]], 0.1, 0, MAU.vang)
      // hai cánh chèo
      for (const s of [-1, 1]) HOPX(P, 0.1, 0.5, 0.3, s * 0.38, 0.52, 0, lung, 0, 0, s * 0.3)
      // đuôi
      MZY(P, [[-0.25, 0.24], [-0.25, 0.06], [-0.46, 0.02]], 0.24, 0, lung)
    }),
  },
  {
    ma: 'thu-ca-voi-con', ten: 'Cá voi con', nhom: 'bien', bac: 'huyen-thoai', cao: 2.46, dai: 3.37, rong: 4.5,
    ve: (P, o) => {
      const lung = o.mau || '#4a7fd0', vay = toi(lung, 0.85)
      // thân bầu tròn: hai lớp dày mỏng lồng nhau (lớp giữa cao, lớp ngoài rộng) nên nhìn từ phía nào cũng vát tròn
      MZY(P, [[1.3, 0.5], [1.3, 1.0], [1.0, 1.36], [0.5, 1.52], [-0.3, 1.52], [-0.8, 1.3], [-1.0, 0.9], [-0.9, 0.5], [-0.5, 0.17], [0.4, 0.01], [1.0, 0.15]], 1.1, 0, lung)
      MZY(P, [[1.1, 0.5], [1.1, 0.95], [0.85, 1.2], [0.4, 1.32], [-0.3, 1.32], [-0.65, 1.15], [-0.8, 0.85], [-0.74, 0.56], [-0.4, 0.31], [0.4, 0.17], [0.9, 0.29]], 1.6, 0, lung)
      // bụng trắng ôm nửa dưới của cả hai lớp
      MZY(P, [[1.31, 0.58], [1.31, 0.5], [1.01, 0.14], [0.4, 0], [-0.5, 0.16], [-0.9, 0.5], [-0.93, 0.58]], 1.12, 0, KEM)
      MZY(P, [[1.11, 0.58], [1.11, 0.5], [0.9, 0.28], [0.4, 0.16], [-0.4, 0.3], [-0.74, 0.55], [-0.76, 0.58]], 1.62, 0, KEM)
      // khúc đuôi vểnh + đuôi nằm ngang
      THANH(P, [0, 0.8, -0.7], [0, 1.1, -1.6], 0.7, 0.5, lung)
      MXZ(P, [[0, -1.5], [0.74, -2.04], [0.26, -1.86], [0, -1.94], [-0.26, -1.86], [-0.74, -2.04]], 0.12, 1.16, vay)
      // mặt
      MAT(P, 0.34, 0.86, 1.31, 0.14, 0.18); MA(P, 0.42, 0.67, 1.31, 0.14, 0.08)
      // hai vây ngực
      for (const s of [-1, 1]) CANH(P, [[s * 0.78, 0.7], [s * 1.36, 0.3], [s * 1.26, 0.04], [s * 0.78, 0.2]], 0.1, 0.42, vay, -s * 0.25)
      // vòi nước phun
      MXY(P, [[-0.08, 1.5], [0.08, 1.5], [0.5, 2.26], [0.16, 2.06], [0, 2.46], [-0.16, 2.06], [-0.5, 2.26]], 0.12, 0.4, '#bfe9ff')
      // sao biển bám trên lưng
      const sb = []; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? 0.11 : 0.26; sb.push([0.22 + Math.sin(a) * r, -0.04 + Math.cos(a) * r]) }
      MXZ(P, sb, 0.06, 1.55, '#ff9a6a')
    },
  },
  {
    ma: 'thu-ca-ngua', ten: 'Cá ngựa', nhom: 'bien', bac: 'hiem', cao: 0.84, dai: 0.6, rong: 2,
    ve: co(0.54, (P, o) => {
      const than = o.mau || o.pick(['#ffb347', '#ff8fab', '#7ad0c0']), bung = nhat(than, 0.5)
      // cả thân nhìn từ hông: mõm ống, mào, bụng phệ, đuôi cuộn về trước
      MZY(P, [[0.66, 1.3], [0.66, 1.2], [0.3, 1.16], [0.22, 0.98], [0.3, 0.7], [0.26, 0.42], [0.1, 0.3], [0.14, 0.16], [0.26, 0.14], [0.3, 0.24], [0.4, 0.22], [0.38, 0.04], [0.16, 0], [-0.04, 0.1], [-0.16, 0.36], [-0.28, 0.72], [-0.2, 1.06], [-0.16, 1.34], [0, 1.56], [0.12, 1.4], [0.3, 1.36]], 0.3, 0, than)
      // bụng sáng
      MZY(P, [[0.22, 0.98], [0.3, 0.7], [0.26, 0.42], [0.12, 0.46], [0.1, 0.9]], 0.32, 0, bung)
      // mặt (mắt hai bên)
      MATCA(P, 0.155, 1.3, 0.14, 0.13)
      for (const s of [-1, 1]) BOX(P, 0.03, 0.06, 0.1, s * 0.155, 1.19, 0.2, HONG)
      // vây lưng + hai vây má
      MZY(P, [[-0.26, 0.9], [-0.22, 0.56], [-0.46, 0.72]], 0.06, 0, bung)
      for (const s of [-1, 1]) HOPX(P, 0.14, 0.12, 0.03, s * 0.2, 1.1, -0.06, bung, 0, s * 0.5)
    }),
  },
  {
    ma: 'thu-tom-hum', ten: 'Tôm hùm', nhom: 'bien', bac: 'thuong', cao: 0.43, dai: 1.2, rong: 2.5,
    ve: co(0.6, (P, o) => {
      const vo = o.mau || o.pick(['#e5484d', '#d9622b', '#3f6fb5']), dam = toi(vo, 0.78)
      // đầu ngực
      BOX(P, 0.4, 0.3, 0.5, 0, 0.21, 0.2, vo)
      // ba đốt đuôi nhỏ dần + quạt đuôi
      BOX(P, 0.36, 0.26, 0.2, 0, 0.19, -0.15, dam); BOX(P, 0.3, 0.22, 0.2, 0, 0.17, -0.35, vo); BOX(P, 0.24, 0.18, 0.18, 0, 0.14, -0.53, dam)
      MXZ(P, [[0, -0.58], [0.3, -0.86], [0.1, -0.92], [0, -0.84], [-0.1, -0.92], [-0.3, -0.86]], 0.06, 0.1, vo)
      // ba đôi chân bò
      for (const z of [0.36, 0.22, 0.08]) BOX(P, 0.8, 0.06, 0.06, 0, 0.03, z, dam)
      // hai càng to
      for (const s of [-1, 1]) {
        THANH(P, [s * 0.18, 0.18, 0.4], [s * 0.42, 0.16, 0.7], 0.1, 0.1, vo)
        MXZ(P, [[s * 0.32, 0.66], [s * 0.6, 0.72], [s * 0.64, 1.06], [s * 0.5, 0.9], [s * 0.42, 1.08], [s * 0.3, 0.88]], 0.16, 0.16, vo)
      }
      // hai mắt cuống
      for (const s of [-1, 1]) { BOX(P, 0.05, 0.14, 0.05, s * 0.1, 0.4, 0.4, vo); BOX(P, 0.1, 0.1, 0.1, s * 0.1, 0.5, 0.4, DEN) }
      // hai râu dài
      for (const s of [-1, 1]) THANH(P, [s * 0.06, 0.34, 0.44], [s * 0.34, 0.7, 1.0], 0.03, 0.03, dam)
    }),
  },
  {
    ma: 'thu-muc', ten: 'Mực', nhom: 'bien', bac: 'hiem', cao: 1.04, dai: 0.41, rong: 2,
    ve: co(0.62, (P, o) => {
      const ao = o.mau || o.pick(['#ff9e6d', '#ffb38a', '#f7a8b8']), sang = nhat(ao, 0.5), dam = toi(ao, 0.82)
      // áo dài thon + vành áo sáng + hai vây chóp tạo hình mũi tên
      CYL(P, 0.1, 0.3, 0.92, 0, 1.04, 0, ao, 6)
      CYL(P, 0.3, 0.33, 0.08, 0, 0.6, 0, sang, 6)
      MXY(P, [[0, 1.68], [0.58, 1.06], [-0.58, 1.06]], 0.06, -0.04, dam)
      // đầu (rộng hơn vành áo để mắt không bị che)
      BOX(P, 0.56, 0.34, 0.5, 0, 0.42, 0, sang)
      // mặt: mắt to
      MAT(P, 0.15, 0.45, 0.26, 0.14, 0.18); MA(P, 0.2, 0.32, 0.26, 0.08, 0.05)
      // sáu xúc tu ngắn
      for (const [x, z] of [[-0.18, 0.14], [0.18, 0.14], [-0.2, 0], [0.2, 0], [-0.18, -0.14], [0.18, -0.14]]) BOX(P, 0.09, 0.27, 0.09, x, 0.135, z, ao)
      // hai tua dài vòng ra hai bên, cuối có mái chèo
      for (const s of [-1, 1]) { THANH(P, [s * 0.26, 0.3, 0], [s * 0.6, 0.06, 0.08], 0.06, 0.06, ao); BOX(P, 0.2, 0.06, 0.16, s * 0.66, 0.03, 0.1, dam) }
    }),
  },
  {
    ma: 'thu-oc-muon-hon', ten: 'Ốc mượn hồn', nhom: 'bien', bac: 'thuong', cao: 0.5, dai: 0.7, rong: 2,
    ve: co(0.62, (P, o) => {
      const vo = o.mau || o.pick(['#e8c9a0', '#f0b8a0', '#c9d6c0']), soc = toi(vo, 0.72), cua = '#f0703a', dam = toi(cua, 0.8)
      // vỏ ốc ba tầng xoắn, chóp ngả về sau
      CYL(P, 0.3, 0.4, 0.34, 0, 0.17, -0.08, vo, 6)
      CYL(P, 0.2, 0.3, 0.24, 0, 0.46, -0.14, soc, 6)
      CYL(P, 0.04, 0.2, 0.22, 0, 0.69, -0.2, vo, 6)
      // thân cua ló ra
      BOX(P, 0.36, 0.2, 0.24, 0, 0.14, 0.36, cua)
      // hai mắt cuống
      for (const s of [-1, 1]) { BOX(P, 0.06, 0.2, 0.06, s * 0.09, 0.32, 0.42, cua); BOX(P, 0.1, 0.1, 0.06, s * 0.09, 0.44, 0.44, DEN) }
      // càng to một bên, càng nhỏ một bên
      BOX(P, 0.2, 0.16, 0.26, 0.3, 0.1, 0.52, cua); BOX(P, 0.2, 0.04, 0.1, 0.3, 0.2, 0.6, dam)
      BOX(P, 0.14, 0.12, 0.18, -0.26, 0.08, 0.5, cua)
      // hai đôi chân bò
      BOX(P, 0.74, 0.06, 0.08, 0, 0.03, 0.34, dam); BOX(P, 0.64, 0.06, 0.08, 0, 0.03, 0.2, dam)
    }),
  },
  {
    ma: 'thu-hai-ma', ten: 'Hải mã', nhom: 'bien', bac: 'su-thi', cao: 1.2, dai: 2.31, rong: 3.5,
    ve: co(0.8, (P, o) => {
      const da = o.mau || o.pick(['#b5835a', '#a8765a', '#c29070']), sang = nhat(da, 0.45), dam = toi(da, 0.82)
      // thân đồ sộ + hai nếp da + khúc sau
      BOX(P, 1.2, 1.0, 1.4, 0, 0.5, -0.1, da)
      BOX(P, 1.24, 0.1, 1.44, 0, 0.36, -0.1, dam); BOX(P, 1.24, 0.08, 1.44, 0, 0.7, -0.1, dam)
      BOX(P, 0.86, 0.6, 0.6, 0, 0.3, -1.06, da)
      // chèo đuôi
      MXZ(P, [[0, -1.3], [0.44, -1.8], [0.14, -1.64], [0, -1.72], [-0.14, -1.64], [-0.44, -1.8]], 0.1, 0.1, dam)
      // đầu
      BOX(P, 0.96, 0.8, 0.7, 0, 1.1, 0.6, da)
      // hai đệm ria + mũi
      for (const s of [-1, 1]) BOX(P, 0.38, 0.32, 0.18, s * 0.21, 0.9, 1.0, sang)
      BOX(P, 0.14, 0.1, 0.06, 0, 1.11, 0.97, DEN)
      // hai ngà dài
      for (const s of [-1, 1]) NON(P, 0.08, 0.66, s * 0.22, 0.8, 1.02, KEM, 4, Math.PI)
      // mặt
      MAT(P, 0.3, 1.3, 0.96, 0.11, 0.14)
      // hai chân chèo trước
      for (const s of [-1, 1]) BOX(P, 0.44, 0.14, 0.6, s * 0.74, 0.07, 0.4, dam, -s * 0.4)
    }),
  },
  {
    ma: 'thu-ca-he', ten: 'Cá hề', nhom: 'bien', bac: 'thuong', cao: 0.31, dai: 0.56, rong: 2,
    ve: co(0.42, (P, o) => {
      const than = o.mau || o.pick(['#ff7b1c', '#ff9a2e', '#e8552a']), vay = toi(than, 0.85)
      // thân + đầu + khúc đuôi
      BOX(P, 0.34, 0.5, 0.6, 0, 0.3, -0.02, than)
      BOX(P, 0.36, 0.46, 0.24, 0, 0.3, 0.38, than)
      BOX(P, 0.24, 0.3, 0.2, 0, 0.3, -0.4, than)
      // ba khoang trắng
      BOX(P, 0.37, 0.52, 0.1, 0, 0.3, 0.2, KEM); BOX(P, 0.36, 0.52, 0.12, 0, 0.3, -0.12, KEM); BOX(P, 0.26, 0.32, 0.07, 0, 0.3, -0.42, KEM)
      // mặt (mắt hai bên) + miệng
      MATCA(P, 0.185, 0.38, 0.4, 0.12)
      BOX(P, 0.14, 0.05, 0.04, 0, 0.2, 0.505, toi(than, 0.6))
      // vây lưng, vây bụng
      MZY(P, [[0.2, 0.55], [0.08, 0.74], [-0.3, 0.7], [-0.34, 0.55]], 0.06, 0, vay)
      MZY(P, [[0, 0.06], [-0.24, 0.06], [-0.2, 0], [-0.04, 0]], 0.06, 0, vay)
      // hai vây ngực tròn
      for (const s of [-1, 1]) CANH(P, [[s * 0.17, 0.2], [s * 0.4, 0.22], [s * 0.46, 0.04], [s * 0.17, -0.04]], 0.05, 0.2, vay, -s * 0.3)
      // đuôi tròn
      MZY(P, [[-0.48, 0.42], [-0.48, 0.18], [-0.7, 0.08], [-0.8, 0.3], [-0.7, 0.52]], 0.06, 0, vay)
    }),
  },
  {
    ma: 'thu-rai-ca', ten: 'Rái cá', nhom: 'bien', bac: 'hiem', cao: 0.94, dai: 1.02, rong: 2,
    ve: co(0.6, (P, o) => {
      const long = o.mau || o.pick(['#7a5238', '#6f5444', '#8a6040']), sang = '#ecd3ac', dam = toi(long, 0.75)
      // thân dài đứng thẳng + dải ngực sáng từ cổ xuống bụng
      BOX(P, 0.42, 0.9, 0.38, 0, 0.7, 0, long)
      BOX(P, 0.28, 0.7, 0.04, 0, 0.74, 0.2, sang)
      // hai chân sau có màng
      for (const s of [-1, 1]) { BOX(P, 0.2, 0.25, 0.26, s * 0.14, 0.125, 0.02, long); BOX(P, 0.22, 0.05, 0.2, s * 0.14, 0.025, 0.22, dam) }
      // đầu dẹt, rộng
      BOX(P, 0.66, 0.42, 0.5, 0, 1.36, 0.04, long)
      // hai tai nhỏ ở hai bên
      for (const s of [-1, 1]) BOX(P, 0.08, 0.1, 0.1, s * 0.35, 1.5, -0.04, dam)
      // mặt: mõm sáng, mũi to, mắt, hai sợi ria
      BOX(P, 0.46, 0.22, 0.08, 0, 1.26, 0.31, sang); BOX(P, 0.14, 0.1, 0.05, 0, 1.36, 0.345, DEN)
      MAT(P, 0.2, 1.45, 0.3, 0.08, 0.1)
      for (const s of [-1, 1]) THANH(P, [s * 0.2, 1.24, 0.34], [s * 0.46, 1.18, 0.36], 0.03, 0.03, DEN)
      // hai tay ôm con sò
      for (const s of [-1, 1]) BOX(P, 0.13, 0.13, 0.3, s * 0.18, 0.86, 0.28, long)
      BOX(P, 0.24, 0.18, 0.1, 0, 0.88, 0.44, '#fff1cf'); BOX(P, 0.25, 0.04, 0.11, 0, 0.88, 0.44, '#e3c9a0')
      // đuôi dày, dài, chống xuống đất (hai khúc)
      THANH(P, [0, 0.4, -0.14], [0, 0.1, -0.7], 0.28, 0.18, long); THANH(P, [0, 0.1, -0.7], [0, 0.06, -1.2], 0.2, 0.12, long)
    }),
  },
]

// ═════════ 5. CHIM (10) — dáng đậu là chính; con có `bay: true` vẽ dáng bay (cánh dang), điểm thấp nhất vẫn ở y = 0, nơi dùng tự nâng độ cao ═════════
const CHIM = [
  {
    ma: 'thu-chim-se', ten: 'Chim sẻ', nhom: 'chim', bac: 'thuong', cao: 0.47, dai: 0.52, rong: 2,
    ve: co(0.5, (P, o) => {
      const nau = o.mau || o.pick(['#9a6238', '#8a6a4a', '#a8703a']), bung = '#ecdcbc', dam = toi(nau, 0.7)
      // thân tròn mập + lưng nâu
      BOX(P, 0.46, 0.4, 0.5, 0, 0.38, -0.02, bung)
      BOX(P, 0.48, 0.2, 0.52, 0, 0.5, -0.04, nau)
      // hai chân
      for (const s of [-1, 1]) BOX(P, 0.05, 0.18, 0.05, s * 0.1, 0.09, 0, '#c98b5e')
      // đầu + mũ nâu
      BOX(P, 0.48, 0.38, 0.42, 0, 0.74, 0.14, bung)
      BOX(P, 0.5, 0.14, 0.44, 0, 0.88, 0.14, nau)
      // mặt: mắt, má, yếm đen, mỏ ngắn; hai đốm đen bên tai
      MAT(P, 0.13, 0.74, 0.355, 0.08, 0.1); MA(P, 0.18, 0.64, 0.355, 0.07, 0.05)
      BOX(P, 0.14, 0.1, 0.03, 0, 0.6, 0.355, DEN)
      NON(P, 0.07, 0.12, 0, 0.69, 0.35, '#5a4632', 4, Math.PI / 2)
      for (const s of [-1, 1]) BOX(P, 0.03, 0.09, 0.09, s * 0.245, 0.68, 0.06, '#3b2a20')
      // hai cánh khép có vạch trắng
      for (const s of [-1, 1]) { BOX(P, 0.06, 0.24, 0.4, s * 0.26, 0.42, -0.06, dam); BOX(P, 0.07, 0.05, 0.3, s * 0.26, 0.47, -0.06, KEM) }
      // đuôi vểnh
      HOPX(P, 0.2, 0.06, 0.34, 0, 0.5, -0.4, nau, 0.5)
    }),
  },
  {
    ma: 'thu-bo-cau', ten: 'Bồ câu', nhom: 'chim', bac: 'thuong', cao: 0.52, dai: 0.62, rong: 2,
    ve: co(0.42, (P, o) => {
      const long = o.mau || o.pick(['#a9b4c2', '#c9c2b4', '#8f9aad']), dam = toi(long, 0.72), chan = '#ff8fa3'
      // thân + ngực phồng
      BOX(P, 0.5, 0.46, 0.7, 0, 0.45, -0.06, long)
      BOX(P, 0.44, 0.42, 0.2, 0, 0.5, 0.36, nhat(long, 0.3))
      // hai chân hồng
      for (const s of [-1, 1]) { BOX(P, 0.06, 0.22, 0.06, s * 0.12, 0.11, 0, chan); BOX(P, 0.14, 0.04, 0.2, s * 0.12, 0.02, 0.06, chan) }
      // cổ óng ánh + đầu
      BOX(P, 0.3, 0.26, 0.28, 0, 0.8, 0.3, '#4fb39a')
      BOX(P, 0.4, 0.34, 0.4, 0, 1.08, 0.34, toi(long, 0.84))
      // mặt: mắt, mỏ, sáp mũi trắng
      MAT(P, 0.12, 1.1, 0.545, 0.08, 0.1)
      NON(P, 0.06, 0.14, 0, 1.02, 0.54, '#5a5a6a', 4, Math.PI / 2); BOX(P, 0.1, 0.05, 0.05, 0, 1.06, 0.56, KEM)
      // hai cánh có vạch đen
      for (const s of [-1, 1]) { BOX(P, 0.06, 0.3, 0.56, s * 0.28, 0.5, -0.1, dam); BOX(P, 0.07, 0.3, 0.07, s * 0.28, 0.5, -0.2, DEN) }
      // đuôi quạt
      MXZ(P, [[-0.16, -0.38], [0.16, -0.38], [0.28, -0.8], [-0.28, -0.8]], 0.06, 0.42, dam)
    }),
  },
  {
    ma: 'thu-cu-meo', ten: 'Cú mèo', nhom: 'chim', bac: 'hiem', cao: 0.7, dai: 0.39, rong: 2,
    ve: co(0.46, (P, o) => {
      const long = o.mau || o.pick(['#8b6b4a', '#9a8a78', '#a8774a']), dam = toi(long, 0.75), bung = '#f0e2c0'
      // thân + bụng có vằn
      BOX(P, 0.6, 0.6, 0.5, 0, 0.4, 0, long)
      BOX(P, 0.4, 0.44, 0.04, 0, 0.38, 0.26, bung)
      BOX(P, 0.24, 0.05, 0.03, 0, 0.46, 0.285, dam); BOX(P, 0.16, 0.05, 0.03, 0, 0.32, 0.285, dam)
      // hai bàn chân
      for (const s of [-1, 1]) BOX(P, 0.18, 0.1, 0.26, s * 0.15, 0.05, 0.1, CAM)
      // đầu to
      BOX(P, 0.76, 0.56, 0.56, 0, 0.96, 0.02, long)
      // hai chùm lông tai
      for (const s of [-1, 1]) MXY(P, [[s * 0.38, 1.24], [s * 0.14, 1.24], [s * 0.36, 1.52]], 0.14, 0.1, dam)
      // mặt: hai đĩa mắt to + mỏ khoằm
      for (const s of [-1, 1]) { BOX(P, 0.3, 0.3, 0.04, s * 0.18, 1.0, 0.31, '#ffe9a8'); BOX(P, 0.14, 0.16, 0.04, s * 0.18, 1.0, 0.335, DEN) }
      NON(P, 0.07, 0.14, 0, 0.9, 0.32, CAM, 4, Math.PI / 2 + 0.7)
      // hai cánh khép
      for (const s of [-1, 1]) BOX(P, 0.08, 0.5, 0.4, s * 0.34, 0.42, -0.02, dam)
      // đuôi
      BOX(P, 0.3, 0.1, 0.2, 0, 0.16, -0.32, dam)
    }),
  },
  {
    ma: 'thu-chim-cong', ten: 'Chim công', nhom: 'chim', bac: 'huyen-thoai', cao: 1.38, dai: 0.67, rong: 3,
    ve: co(0.75, (P) => {
      const than = '#1f5fd0', xanh = '#1f9d6b', ngoc = '#22c7a9', vang = '#ffd23f', chan = '#c9a26a'
      // đuôi xoè hình quạt (hai lớp) + năm mắt lông
      MXY(P, [[-1.1, 0.5], [-1.02, 1.1], [-0.66, 1.62], [0, 1.84], [0.66, 1.62], [1.02, 1.1], [1.1, 0.5], [0, 0.34]], 0.06, -0.3, xanh)
      MXY(P, [[-0.76, 0.56], [-0.7, 0.98], [-0.44, 1.32], [0, 1.46], [0.44, 1.32], [0.7, 0.98], [0.76, 0.56], [0, 0.42]], 0.06, -0.26, ngoc)
      for (const [x, y] of [[-0.86, 0.9], [-0.56, 1.4], [0, 1.62], [0.56, 1.4], [0.86, 0.9]]) HOPX(P, 0.18, 0.18, 0.05, x, y, -0.22, vang, 0, 0, Math.PI / 4)
      // thân
      BOX(P, 0.4, 0.4, 0.6, 0, 0.62, 0, than)
      // hai chân
      for (const s of [-1, 1]) BOX(P, 0.05, 0.42, 0.05, s * 0.1, 0.21, 0, chan)
      // cổ + đầu
      BOX(P, 0.2, 0.44, 0.2, 0, 1.0, 0.24, than)
      BOX(P, 0.34, 0.3, 0.34, 0, 1.32, 0.26, than)
      // mào ba nhánh
      MXY(P, [[-0.1, 1.46], [0.1, 1.46], [0.2, 1.74], [0.07, 1.58], [0, 1.78], [-0.07, 1.58], [-0.2, 1.74]], 0.04, 0.24, vang)
      // mặt
      MAT(P, 0.1, 1.36, 0.44, 0.07, 0.09)
      NON(P, 0.06, 0.14, 0, 1.28, 0.42, '#e8dcc0', 4, Math.PI / 2)
      // hai cánh khép
      for (const s of [-1, 1]) BOX(P, 0.06, 0.26, 0.44, s * 0.23, 0.64, -0.04, chan)
    }),
  },
  {
    ma: 'thu-hong-hac', ten: 'Hồng hạc', nhom: 'chim', bac: 'hiem', cao: 1.57, dai: 1.07, rong: 2.5,
    ve: co(0.75, (P, o) => {
      const long = o.mau || o.pick(['#ff8fab', '#ff9e8a', '#ffb3c6']), dam = toi(long, 0.85)
      // chân trụ + bàn chân
      BOX(P, 0.05, 0.84, 0.05, 0.08, 0.42, 0, dam); BOX(P, 0.16, 0.04, 0.24, 0.08, 0.02, 0.06, dam)
      // chân co
      THANH(P, [-0.08, 0.84, 0], [-0.08, 0.5, 0.2], 0.05, 0.05, dam); THANH(P, [-0.08, 0.5, 0.2], [-0.08, 0.66, -0.12], 0.05, 0.05, dam)
      // thân + đuôi
      BOX(P, 0.4, 0.38, 0.62, 0, 1.02, -0.05, long)
      MZY(P, [[-0.36, 1.2], [-0.36, 0.9], [-0.66, 0.96]], 0.24, 0, dam)
      // hai cánh khép
      for (const s of [-1, 1]) BOX(P, 0.06, 0.26, 0.5, s * 0.23, 1.06, -0.1, dam)
      // cổ chữ S
      THANH(P, [0, 1.1, 0.2], [0, 1.5, 0.52], 0.13, 0.13, long); THANH(P, [0, 1.5, 0.52], [0, 1.86, 0.3], 0.13, 0.13, long)
      // đầu
      BOX(P, 0.28, 0.26, 0.32, 0, 1.96, 0.36, long)
      // mỏ cong chóp đen
      THANH(P, [0, 1.94, 0.5], [0, 1.8, 0.68], 0.12, 0.12, KEM); BOX(P, 0.11, 0.12, 0.1, 0, 1.75, 0.72, DEN)
      // mặt
      MAT(P, 0.09, 2.0, 0.525, 0.06, 0.08)
    }),
  },
  {
    ma: 'thu-dai-bang', ten: 'Đại bàng', nhom: 'chim', bac: 'su-thi', bay: true, cao: 0.89, dai: 1.46, rong: 3.5,
    ve: co(0.8, (P, o) => {
      const nau = o.mau || '#6b4a2f', dam = toi(nau, 0.72), vang = '#ffc23d'
      // thân
      BOX(P, 0.46, 0.4, 0.8, 0, 0.5, 0, nau)
      // hai chân móng vàng đang thả
      for (const s of [-1, 1]) BOX(P, 0.1, 0.3, 0.1, s * 0.12, 0.15, 0.08, vang)
      // đầu trắng
      BOX(P, 0.44, 0.4, 0.42, 0, 0.64, 0.56, KEM)
      // mỏ khoằm
      NON(P, 0.1, 0.24, 0, 0.6, 0.76, vang, 4, Math.PI / 2 + 0.5)
      // mặt
      MAT(P, 0.12, 0.7, 0.775, 0.08, 0.09)
      // hai cánh dang rộng, hai lớp lông
      for (const s of [-1, 1]) {
        CANH(P, [[s * 0.22, 0.3], [s * 1.3, 0.4], [s * 1.5, 0.1], [s * 1.3, -0.2], [s * 0.9, -0.3], [s * 0.22, -0.3]], 0.08, 0.62, nau, s * 0.3)
        CANH(P, [[s * 0.9, -0.28], [s * 1.3, -0.18], [s * 1.5, 0.12], [s * 1.64, -0.1], [s * 1.42, -0.42], [s * 1.0, -0.5]], 0.06, 0.6, dam, s * 0.3)
      }
      // đuôi trắng xoè
      MXZ(P, [[-0.18, -0.38], [0.18, -0.38], [0.34, -0.86], [-0.34, -0.86]], 0.06, 0.5, KEM)
    }),
  },
  {
    ma: 'thu-go-kien', ten: 'Gõ kiến', nhom: 'chim', bac: 'thuong', cao: 0.51, dai: 0.37, rong: 2,
    ve: co(0.36, (P) => {
      const den = '#2b2440', doo = '#e5484d'
      // thân đứng + bụng trắng
      BOX(P, 0.38, 0.56, 0.36, 0, 0.5, 0, den)
      BOX(P, 0.26, 0.44, 0.04, 0, 0.48, 0.19, KEM)
      // hai chân
      for (const s of [-1, 1]) BOX(P, 0.06, 0.22, 0.06, s * 0.1, 0.11, 0.02, '#8a8a9a')
      // đầu trắng
      BOX(P, 0.42, 0.36, 0.4, 0, 0.96, 0.06, KEM)
      // mào đỏ vuốt ra sau
      MZY(P, [[0.26, 1.14], [0.2, 1.3], [-0.1, 1.26], [-0.4, 1.42], [-0.16, 1.14]], 0.3, 0, doo)
      // mặt + mỏ dài thẳng
      MAT(P, 0.12, 0.98, 0.27, 0.08, 0.1)
      NON(P, 0.07, 0.36, 0, 0.92, 0.26, '#6b6b7a', 4, Math.PI / 2)
      // hai cánh đen đốm trắng
      for (const s of [-1, 1]) { BOX(P, 0.06, 0.44, 0.3, s * 0.21, 0.5, -0.04, den); BOX(P, 0.07, 0.08, 0.2, s * 0.21, 0.56, -0.04, KEM) }
      // đuôi cứng chống ra sau
      HOPX(P, 0.16, 0.34, 0.06, 0, 0.2, -0.22, den, 0.4)
    }),
  },
  {
    ma: 'thu-co-trang', ten: 'Cò trắng', nhom: 'chim', bac: 'thuong', cao: 1.29, dai: 0.99, rong: 2.5,
    ve: co(0.66, (P) => {
      const bong = '#e9e4d4', chan = '#4a4a55'
      // hai chân dài + bàn chân
      for (const s of [-1, 1]) { BOX(P, 0.04, 0.72, 0.04, s * 0.08, 0.36, 0, chan); BOX(P, 0.1, 0.03, 0.2, s * 0.08, 0.015, 0.06, chan) }
      // thân + đuôi
      BOX(P, 0.34, 0.3, 0.6, 0, 0.86, -0.08, KEM)
      MZY(P, [[-0.38, 1.0], [-0.38, 0.76], [-0.64, 0.8]], 0.2, 0, bong)
      // hai cánh khép
      for (const s of [-1, 1]) BOX(P, 0.05, 0.22, 0.48, s * 0.19, 0.88, -0.12, bong)
      // cổ dài
      THANH(P, [0, 0.92, 0.18], [0, 1.34, 0.36], 0.1, 0.1, KEM); THANH(P, [0, 1.34, 0.36], [0, 1.66, 0.26], 0.1, 0.1, KEM)
      // đầu + lông gáy
      BOX(P, 0.26, 0.24, 0.32, 0, 1.76, 0.3, KEM)
      MZY(P, [[0.14, 1.86], [-0.42, 1.96], [0.12, 1.76]], 0.04, 0, bong)
      // mỏ dài nhọn
      NON(P, 0.07, 0.42, 0, 1.73, 0.44, '#ffc23d', 4, Math.PI / 2)
      // mặt
      MAT(P, 0.09, 1.8, 0.465, 0.06, 0.08)
    }),
  },
  {
    ma: 'thu-hai-au', ten: 'Hải âu', nhom: 'chim', bac: 'hiem', bay: true, cao: 0.4, dai: 0.9, rong: 2.5,
    ve: co(0.65, (P) => {
      const xam = '#b9c2cc'
      // thân
      BOX(P, 0.32, 0.28, 0.62, 0, 0.32, 0, KEM)
      // hai chân màng đang thả
      for (const s of [-1, 1]) BOX(P, 0.07, 0.18, 0.07, s * 0.08, 0.09, -0.1, CAM)
      // đầu
      BOX(P, 0.32, 0.3, 0.32, 0, 0.42, 0.4, KEM)
      // mặt + mỏ vàng
      MAT(P, 0.1, 0.46, 0.565, 0.07, 0.09)
      NON(P, 0.07, 0.2, 0, 0.38, 0.56, '#ffc23d', 4, Math.PI / 2)
      // hai cánh gập chữ M, chóp đen
      for (const s of [-1, 1]) {
        HOPX(P, 0.5, 0.05, 0.3, s * 0.39, 0.5, 0, xam, 0, 0, s * 0.4)
        HOPX(P, 0.6, 0.05, 0.26, s * 0.91, 0.52, -0.04, xam, 0, 0, -s * 0.25)
        HOPX(P, 0.22, 0.055, 0.22, s * 1.31, 0.42, -0.06, DEN, 0, 0, -s * 0.25)
      }
      // đuôi xoè
      MXZ(P, [[-0.12, -0.3], [0.12, -0.3], [0.22, -0.62], [-0.22, -0.62]], 0.05, 0.34, KEM)
    }),
  },
  {
    ma: 'thu-thien-nga', ten: 'Thiên nga', nhom: 'chim', bac: 'su-thi', cao: 1.14, dai: 1.36, rong: 2.5,
    ve: co(0.7, (P) => {
      const bong = '#efe9d9'
      // thân thuyền + ngực
      BOX(P, 0.6, 0.4, 1.0, 0, 0.2, -0.1, KEM)
      BOX(P, 0.5, 0.36, 0.2, 0, 0.26, 0.46, KEM)
      // hai cánh vồng lên
      for (const s of [-1, 1]) MZY(P, [[0.3, 0.3], [0.1, 0.72], [-0.5, 0.9], [-0.84, 0.62], [-0.6, 0.3]], 0.1, s * 0.32, bong)
      // đuôi vểnh
      MZY(P, [[-0.6, 0.4], [-0.6, 0.2], [-0.9, 0.56]], 0.3, 0, KEM)
      // cổ cong chữ S
      THANH(P, [0, 0.36, 0.5], [0, 0.86, 0.74], 0.16, 0.16, KEM); THANH(P, [0, 0.86, 0.74], [0, 1.3, 0.54], 0.16, 0.16, KEM); THANH(P, [0, 1.3, 0.54], [0, 1.46, 0.62], 0.16, 0.16, KEM)
      // đầu
      BOX(P, 0.28, 0.26, 0.32, 0, 1.5, 0.66, KEM)
      // mỏ cam + bướu đen
      NON(P, 0.08, 0.26, 0, 1.44, 0.8, CAM, 4, Math.PI / 2 + 0.3); BOX(P, 0.1, 0.08, 0.06, 0, 1.53, 0.84, DEN)
      // mặt
      MAT(P, 0.1, 1.56, 0.825, 0.06, 0.08)
    }),
  },
]

// ═════════ 6. THÚ NÔNG TRẠI (10) — đều bậc thường ═════════
const NONG_TRAI = [
  {
    ma: 'thu-bo-sua', ten: 'Bò sữa', nhom: 'nong-trai', bac: 'thuong', cao: 1.59, dai: 1.66, rong: 3.5,
    ve: co(0.75, (P, o) => {
      const dom = o.mau || o.pick(['#2b2440', '#7a4a2a', '#4a4150'])
      // thân + hai mảng đốm
      BOX(P, 0.9, 0.8, 1.5, 0, 1.0, -0.2, KEM)
      BOX(P, 0.92, 0.5, 0.5, 0, 1.16, -0.5, dom); BOX(P, 0.5, 0.42, 0.4, 0.22, 1.2, 0.3, dom)
      // bốn chân
      for (const sx of [-0.3, 0.3]) for (const sz of [0.36, -0.76]) BOX(P, 0.26, 0.62, 0.26, sx, 0.31, sz, KEM)
      // bầu sữa
      BOX(P, 0.4, 0.16, 0.4, 0, 0.54, -0.5, HONG)
      // đầu
      BOX(P, 0.8, 0.7, 0.6, 0, 1.56, 0.72, KEM)
      // hai sừng + hai tai
      for (const s of [-1, 1]) { NON(P, 0.07, 0.22, s * 0.3, 1.9, 0.62, '#e8dcc0'); BOX(P, 0.26, 0.14, 0.1, s * 0.52, 1.7, 0.6, dom) }
      // mặt: mõm hồng, hai lỗ mũi, mắt
      BOX(P, 0.62, 0.3, 0.14, 0, 1.34, 1.06, '#ffc2c9')
      for (const s of [-1, 1]) BOX(P, 0.07, 0.1, 0.03, s * 0.14, 1.36, 1.135, '#b5727c')
      MAT(P, 0.22, 1.68, 1.03, 0.1, 0.14)
      // chuông cổ
      BOX(P, 0.16, 0.16, 0.1, 0, 1.12, 0.6, MAU.vang)
      // đuôi có chùm lông
      BOX(P, 0.08, 0.6, 0.08, 0, 1.0, -0.99, KEM); BOX(P, 0.14, 0.2, 0.14, 0, 0.62, -0.99, dom)
    }),
  },
  {
    ma: 'thu-trau', ten: 'Trâu', nhom: 'nong-trai', bac: 'thuong', cao: 1.87, dai: 1.74, rong: 3.5,
    ve: co(0.75, (P, o) => {
      const da = o.mau || o.pick(['#5f6470', '#6b6470', '#4f5560']), sang = nhat(da, 0.3)
      // thân + u vai
      BOX(P, 1.0, 0.86, 1.6, 0, 1.03, -0.2, da)
      BOX(P, 0.6, 0.16, 0.5, 0, 1.52, 0.2, da)
      // bốn chân
      for (const sx of [-0.33, 0.33]) for (const sz of [0.38, -0.8]) BOX(P, 0.28, 0.62, 0.28, sx, 0.31, sz, da)
      // đầu
      BOX(P, 0.8, 0.66, 0.66, 0, 1.5, 0.74, da)
      // hai sừng dày cong hình trăng khuyết: vươn ngang, vòng ra sau rồi chĩa mũi vào trong; có bệ sừng trên trán
      BOX(P, 0.56, 0.14, 0.22, 0, 1.86, 0.6, '#b8ad94')
      for (const s of [-1, 1]) { THANH(P, [s * 0.26, 1.86, 0.6], [s * 0.86, 1.92, 0.48], 0.22, 0.2, '#d9cfb8'); THANH(P, [s * 0.86, 1.92, 0.48], [s * 1.16, 2.22, 0.34], 0.18, 0.16, '#d9cfb8'); NON(P, 0.09, 0.3, s * 1.15, 2.26, 0.32, '#f0e8d4', 4, -0.3, s * 0.6) }
      // hai tai
      for (const s of [-1, 1]) BOX(P, 0.24, 0.12, 0.1, s * 0.5, 1.6, 0.5, da)
      // mặt: mõm rộng sáng màu, hai lỗ mũi, mắt
      BOX(P, 0.64, 0.3, 0.14, 0, 1.3, 1.12, sang)
      for (const s of [-1, 1]) BOX(P, 0.08, 0.1, 0.03, s * 0.15, 1.32, 1.195, DEN)
      MAT(P, 0.24, 1.6, 1.075, 0.1, 0.13)
      // đuôi có chùm lông
      BOX(P, 0.08, 0.6, 0.08, 0, 1.05, -1.04, da); BOX(P, 0.14, 0.2, 0.14, 0, 0.68, -1.04, DEN)
    }),
  },
  {
    ma: 'thu-lon', ten: 'Lợn', nhom: 'nong-trai', bac: 'thuong', cao: 0.85, dai: 1.61, rong: 3,
    ve: co(0.8, (P, o) => {
      const da = o.mau || o.pick(['#ffb3c0', '#f7c6b8', '#f0a8a0']), mang = '#4a4150'
      // thân tròn + mảng đen trên lưng
      BOX(P, 0.8, 0.7, 1.2, 0, 0.62, -0.1, da)
      BOX(P, 0.82, 0.4, 0.5, 0, 0.78, -0.36, mang)
      // bốn chân ngắn
      for (const sx of [-0.26, 0.26]) for (const sz of [0.32, -0.52]) BOX(P, 0.22, 0.3, 0.22, sx, 0.15, sz, da)
      // đầu
      BOX(P, 0.7, 0.6, 0.5, 0, 0.74, 0.72, da)
      // hai tai cụp về trước
      for (const s of [-1, 1]) MXY(P, [[s * 0.36, 1.06], [s * 0.1, 1.06], [s * 0.36, 0.78]], 0.1, 0.94, mang)
      // mặt: mõm to, hai lỗ mũi, mắt
      BOX(P, 0.36, 0.26, 0.16, 0, 0.64, 1.03, toi(da, 0.86))
      for (const s of [-1, 1]) BOX(P, 0.06, 0.1, 0.03, s * 0.08, 0.64, 1.115, toi(da, 0.55))
      MAT(P, 0.22, 0.84, 0.98, 0.09, 0.12)
      // đuôi xoắn
      BOX(P, 0.08, 0.08, 0.16, 0, 0.8, -0.76, da); BOX(P, 0.08, 0.18, 0.08, 0, 0.9, -0.84, da); BOX(P, 0.08, 0.08, 0.14, 0, 0.99, -0.78, da)
    }),
  },
  {
    ma: 'thu-ga-trong', ten: 'Gà trống', nhom: 'nong-trai', bac: 'thuong', cao: 0.83, dai: 0.86, rong: 2,
    ve: co(0.52, (P, o) => {
      const long = o.mau || o.pick(['#c8501e', '#b5651d', '#8a3a14']), doo = '#e5484d', vang = '#ffc23d'
      // thân + ngực ưỡn
      BOX(P, 0.42, 0.44, 0.56, 0, 0.52, -0.04, long)
      BOX(P, 0.36, 0.4, 0.16, 0, 0.6, 0.28, long)
      // hai chân + bàn chân
      for (const s of [-1, 1]) { BOX(P, 0.06, 0.3, 0.06, s * 0.1, 0.15, 0, vang); BOX(P, 0.14, 0.04, 0.22, s * 0.1, 0.02, 0.06, vang) }
      // cổ lông vàng + đầu
      BOX(P, 0.32, 0.4, 0.3, 0, 0.92, 0.26, '#f0a030')
      BOX(P, 0.34, 0.3, 0.34, 0, 1.2, 0.28, long)
      // mào đỏ răng cưa + tích
      MZY(P, [[0.44, 1.34], [0.36, 1.56], [0.26, 1.4], [0.16, 1.6], [0.06, 1.42], [-0.02, 1.54], [-0.06, 1.34]], 0.08, 0, doo)
      BOX(P, 0.08, 0.18, 0.08, 0, 1.02, 0.46, doo)
      // mặt
      MAT(P, 0.1, 1.24, 0.455, 0.07, 0.09)
      NON(P, 0.07, 0.16, 0, 1.16, 0.45, vang, 4, Math.PI / 2)
      // hai cánh khép
      for (const s of [-1, 1]) BOX(P, 0.06, 0.3, 0.44, s * 0.24, 0.52, -0.06, toi(long, 0.75))
      // đuôi cong hai lông dài
      MZY(P, [[-0.3, 0.62], [-0.5, 1.24], [-0.92, 1.36], [-1.04, 1.04], [-0.76, 1.14], [-0.5, 0.5]], 0.1, 0.06, '#1f6b4f')
      MZY(P, [[-0.3, 0.52], [-0.58, 0.98], [-0.96, 0.9], [-0.72, 0.82], [-0.5, 0.42]], 0.1, -0.06, '#2a8a6a')
    }),
  },
  {
    ma: 'thu-ga-mai', ten: 'Gà mái', nhom: 'nong-trai', bac: 'thuong', cao: 0.59, dai: 0.6, rong: 2,
    ve: co(0.5, (P, o) => {
      const long = o.mau || o.pick(['#d9a066', '#f3e3c8', '#b5753a']), dam = toi(long, 0.8), doo = '#e5484d', vang = '#ffc23d'
      // thân tròn + ngực
      BOX(P, 0.52, 0.46, 0.62, 0, 0.42, -0.04, long)
      BOX(P, 0.44, 0.4, 0.16, 0, 0.48, 0.32, long)
      // hai chân ngắn
      for (const s of [-1, 1]) BOX(P, 0.06, 0.2, 0.06, s * 0.12, 0.1, 0.02, vang)
      // đầu
      BOX(P, 0.34, 0.36, 0.32, 0, 0.88, 0.28, long)
      // mào nhỏ + tích
      MZY(P, [[0.4, 1.04], [0.32, 1.18], [0.22, 1.06], [0.14, 1.16], [0.08, 1.04]], 0.08, 0, doo)
      BOX(P, 0.07, 0.1, 0.06, 0, 0.74, 0.45, doo)
      // mặt
      MAT(P, 0.1, 0.92, 0.445, 0.07, 0.09)
      NON(P, 0.07, 0.14, 0, 0.84, 0.44, vang, 4, Math.PI / 2)
      // hai cánh khép
      for (const s of [-1, 1]) BOX(P, 0.06, 0.28, 0.44, s * 0.29, 0.44, -0.06, dam)
      // đuôi ngắn dựng
      MZY(P, [[-0.3, 0.62], [-0.34, 0.3], [-0.6, 0.5], [-0.62, 0.86]], 0.3, 0, dam)
      // quả trứng bên cạnh
      BALL(P, 0.11, 0.44, 0.117, 0.2, KEM, 1, 1.25, 1)
    }),
  },
  {
    ma: 'thu-vit', ten: 'Vịt', nhom: 'nong-trai', bac: 'thuong', cao: 0.63, dai: 0.78, rong: 2,
    ve: co(0.55, (P, o) => {
      const than = '#b9b3a6', dau = o.mau || o.pick(['#1f7a55', '#2a6a8a']), vang = '#ffc23d'
      // thân + ngực nâu
      BOX(P, 0.46, 0.4, 0.76, 0, 0.36, -0.08, than)
      BOX(P, 0.42, 0.38, 0.16, 0, 0.4, 0.36, '#8a5a3c')
      // hai chân màng
      for (const s of [-1, 1]) BOX(P, 0.16, 0.16, 0.22, s * 0.12, 0.08, 0.02, CAM)
      // cổ có vòng trắng + đầu xanh
      BOX(P, 0.22, 0.24, 0.22, 0, 0.7, 0.3, dau); BOX(P, 0.25, 0.07, 0.25, 0, 0.64, 0.3, KEM)
      BOX(P, 0.38, 0.34, 0.4, 0, 0.98, 0.34, dau)
      // mỏ dẹt
      BOX(P, 0.22, 0.08, 0.24, 0, 0.9, 0.64, vang)
      // mặt
      MAT(P, 0.12, 1.02, 0.545, 0.08, 0.1)
      // hai cánh có vệt xanh lam
      for (const s of [-1, 1]) { BOX(P, 0.06, 0.26, 0.56, s * 0.26, 0.42, -0.1, toi(than, 0.8)); BOX(P, 0.07, 0.1, 0.16, s * 0.26, 0.42, -0.2, '#3f6fd0') }
      // đuôi vểnh
      HOPX(P, 0.24, 0.06, 0.3, 0, 0.5, -0.52, KEM, 0.5)
    }),
  },
  {
    ma: 'thu-ngong', ten: 'Ngỗng', nhom: 'nong-trai', bac: 'thuong', cao: 0.96, dai: 1.02, rong: 2.5,
    ve: co(0.6, (P) => {
      // thân + ngực
      BOX(P, 0.52, 0.48, 0.86, 0, 0.56, -0.1, KEM)
      BOX(P, 0.44, 0.42, 0.18, 0, 0.6, 0.4, KEM)
      // hai chân + bàn chân màng
      for (const s of [-1, 1]) { BOX(P, 0.07, 0.32, 0.07, s * 0.13, 0.16, 0, CAM); BOX(P, 0.18, 0.04, 0.24, s * 0.13, 0.02, 0.06, CAM) }
      // cổ dài vươn thẳng
      THANH(P, [0, 0.7, 0.34], [0, 1.36, 0.5], 0.2, 0.2, KEM)
      // đầu
      BOX(P, 0.3, 0.28, 0.36, 0, 1.46, 0.56, KEM)
      // mỏ cam + bướu trán
      BOX(P, 0.16, 0.1, 0.24, 0, 1.4, 0.84, CAM); BOX(P, 0.12, 0.1, 0.1, 0, 1.5, 0.76, CAM)
      // mặt
      MAT(P, 0.11, 1.52, 0.745, 0.07, 0.09)
      // hai cánh khép
      for (const s of [-1, 1]) BOX(P, 0.06, 0.3, 0.64, s * 0.29, 0.6, -0.14, '#e9e4d4')
      // đuôi vểnh
      HOPX(P, 0.26, 0.06, 0.3, 0, 0.72, -0.6, KEM, 0.5)
    }),
  },
  {
    ma: 'thu-de', ten: 'Dê', nhom: 'nong-trai', bac: 'thuong', cao: 1.16, dai: 1.02, rong: 2.5,
    ve: co(0.65, (P, o) => {
      const long = o.mau || o.pick(['#f3ead8', '#d9b88a', '#bfb6a8']), dam = toi(long, 0.75)
      // thân + mảng lưng
      BOX(P, 0.5, 0.5, 0.9, 0, 0.8, -0.1, long)
      BOX(P, 0.52, 0.2, 0.4, 0, 0.96, -0.3, dam)
      // bốn chân mảnh
      for (const sx of [-0.16, 0.16]) for (const sz of [0.24, -0.44]) BOX(P, 0.14, 0.56, 0.14, sx, 0.28, sz, long)
      // đầu
      BOX(P, 0.5, 0.46, 0.46, 0, 1.24, 0.5, long)
      // hai sừng cong về sau + hai tai ngang
      for (const s of [-1, 1]) { NON(P, 0.07, 0.44, s * 0.14, 1.45, 0.42, '#9a8f7a', 4, -0.7); BOX(P, 0.22, 0.1, 0.12, s * 0.36, 1.32, 0.44, dam) }
      // mặt: mõm, mũi, mắt, chòm râu
      BOX(P, 0.3, 0.2, 0.12, 0, 1.1, 0.78, nhat(long, 0.4)); BOX(P, 0.1, 0.06, 0.03, 0, 1.16, 0.845, HONG)
      MAT(P, 0.15, 1.3, 0.735, 0.08, 0.11)
      MXY(P, [[-0.08, 1.02], [0.08, 1.02], [0, 0.74]], 0.08, 0.72, dam)
      // đuôi ngắn vểnh
      HOPX(P, 0.12, 0.08, 0.2, 0, 1.08, -0.6, long, 0.6)
    }),
  },
  {
    ma: 'thu-ngua', ten: 'Ngựa', nhom: 'nong-trai', bac: 'thuong', cao: 1.9, dai: 1.98, rong: 3.5,
    ve: co(0.72, (P, o) => {
      const long = o.mau || o.pick(['#a5643a', '#8a5a3c', '#c9a26a']), bom = '#3b2a20'
      // thân
      BOX(P, 0.7, 0.7, 1.4, 0, 1.25, -0.2, long)
      // bốn chân, hai chân trước đi tất trắng
      for (const sx of [-0.23, 0.23]) { BOX(P, 0.2, 0.9, 0.2, sx, 0.45, 0.34, long); BOX(P, 0.2, 0.9, 0.2, sx, 0.45, -0.74, long); BOX(P, 0.22, 0.24, 0.22, sx, 0.12, 0.34, KEM) }
      // cổ
      THANH(P, [0, 1.4, 0.36], [0, 1.98, 0.74], 0.42, 0.46, long)
      // đầu + mõm
      BOX(P, 0.56, 0.56, 0.6, 0, 2.14, 0.9, long)
      BOX(P, 0.42, 0.34, 0.3, 0, 1.98, 1.32, nhat(long, 0.4))
      // hai tai nhọn
      for (const s of [-1, 1]) MXY(P, [[s * 0.26, 2.4], [s * 0.1, 2.4], [s * 0.2, 2.64]], 0.1, 0.72, long)
      // mặt + sọc trắng trên trán
      MAT(P, 0.2, 2.24, 1.205, 0.1, 0.13)
      BOX(P, 0.12, 0.3, 0.03, 0, 2.26, 1.205, KEM)
      // bờm
      MZY(P, [[0.74, 2.44], [0.5, 2.5], [0.06, 1.66], [0.3, 1.6]], 0.14, 0, bom)
      // đuôi dài
      THANH(P, [0, 1.5, -0.9], [0, 0.6, -1.2], 0.18, 0.18, bom)
    }),
  },
  {
    ma: 'thu-lua', ten: 'Lừa', nhom: 'nong-trai', bac: 'thuong', cao: 1.47, dai: 1.18, rong: 3,
    ve: co(0.6, (P, o) => {
      const long = o.mau || o.pick(['#9a95a0', '#a89a8a', '#8a8794']), dam = toi(long, 0.6)
      // thân + bụng sáng + sọc lưng
      BOX(P, 0.62, 0.62, 1.1, 0, 1.0, -0.15, long)
      BOX(P, 0.5, 0.08, 0.9, 0, 0.67, -0.15, KEM)
      BOX(P, 0.1, 0.03, 1.0, 0, 1.32, -0.15, dam)
      // bốn chân
      for (const sx of [-0.2, 0.2]) for (const sz of [0.26, -0.56]) BOX(P, 0.18, 0.7, 0.18, sx, 0.35, sz, long)
      // cổ ngắn
      THANH(P, [0, 1.14, 0.3], [0, 1.44, 0.56], 0.4, 0.42, long)
      // đầu to + mõm trắng
      BOX(P, 0.58, 0.58, 0.6, 0, 1.6, 0.66, long)
      BOX(P, 0.46, 0.36, 0.26, 0, 1.44, 1.06, KEM)
      // hai tai rất dài (lòng tai hồng)
      for (const s of [-1, 1]) { HOPX(P, 0.14, 0.6, 0.1, s * 0.22, 2.14, 0.52, long, 0, 0, -s * 0.2); HOPX(P, 0.07, 0.4, 0.03, s * 0.22, 2.14, 0.58, HONG, 0, 0, -s * 0.2) }
      // mặt
      MAT(P, 0.2, 1.72, 0.965, 0.1, 0.13)
      // bờm dựng
      BOX(P, 0.1, 0.16, 0.5, 0, 1.42, 0.2, dam)
      // đuôi có chùm lông
      BOX(P, 0.07, 0.5, 0.07, 0, 1.0, -0.72, long); BOX(P, 0.12, 0.2, 0.12, 0, 0.7, -0.72, dam)
    }),
  },
]

// ═════════ 7. KỲ THÚ (8) — thú tiền sử và thú tưởng tượng ═════════
const MAY = '#f4f8ff' // mây (không dùng trắng tinh: đó là phần nhận màu)
const KY_THU = [
  {
    ma: 'thu-khung-long-co-dai', ten: 'Khủng long cổ dài', nhom: 'ky-thu', bac: 'thuong', cao: 3.38, dai: 4.12, rong: 5,
    ve: co(0.8, (P, o) => {
      const da = o.mau || o.pick(['#6fb5d0', '#8fa8e0', '#7cc2b0']), dom = toi(da, 0.75)
      // thân bự + bụng sáng
      BOX(P, 1.2, 1.1, 1.9, 0, 1.5, -0.2, da)
      BOX(P, 1.0, 0.14, 1.6, 0, 0.93, -0.2, nhat(da, 0.5))
      // bốn chân cột
      for (const sx of [-0.38, 0.38]) for (const sz of [0.4, -0.8]) BOX(P, 0.44, 1.0, 0.46, sx, 0.5, sz, da)
      // cổ dài hai khúc
      THANH(P, [0, 1.8, 0.6], [0, 2.9, 1.3], 0.56, 0.56, da); THANH(P, [0, 2.9, 1.3], [0, 3.7, 1.5], 0.44, 0.44, da)
      // đầu
      BOX(P, 0.72, 0.56, 0.8, 0, 3.94, 1.72, da)
      // mặt
      MAT(P, 0.2, 4.02, 2.13, 0.12, 0.16); MA(P, 0.25, 3.84, 2.13, 0.12, 0.07)
      // đuôi dài thon dần
      THANH(P, [0, 1.5, -1.0], [0, 0.9, -2.0], 0.6, 0.6, da); THANH(P, [0, 0.9, -2.0], [0, 0.2, -2.9], 0.34, 0.34, da)
      // ba đốm lưng
      for (const z of [0.3, -0.3, -0.9]) BOX(P, 0.4, 0.05, 0.3, 0, 2.06, z, dom)
    }),
  },
  {
    ma: 'thu-khung-long-ba-sung', ten: 'Khủng long ba sừng', nhom: 'ky-thu', bac: 'thuong', cao: 1.75, dai: 2.82, rong: 4,
    ve: co(0.75, (P, o) => {
      const da = o.mau || o.pick(['#e0a050', '#d98a6a', '#e8b860']), sang = nhat(da, 0.45)
      // thân
      BOX(P, 1.1, 1.0, 1.7, 0, 1.0, -0.4, da)
      // bốn chân
      for (const sx of [-0.36, 0.36]) for (const sz of [0.2, -1.0]) BOX(P, 0.36, 0.52, 0.4, sx, 0.26, sz, da)
      // diềm cổ hai lớp
      MXY(P, [[-0.5, 0.9], [-0.96, 1.36], [-0.86, 1.96], [-0.38, 2.28], [0, 2.34], [0.38, 2.28], [0.86, 1.96], [0.96, 1.36], [0.5, 0.9]], 0.14, 0.44, toi(da, 0.7))
      MXY(P, [[-0.66, 1.4], [-0.6, 1.84], [-0.26, 2.06], [0, 2.1], [0.26, 2.06], [0.6, 1.84], [0.66, 1.4]], 0.04, 0.53, sang)
      // đầu + mỏ
      BOX(P, 0.9, 0.8, 0.8, 0, 1.14, 0.84, da)
      BOX(P, 0.5, 0.44, 0.3, 0, 0.98, 1.38, sang)
      // ba sừng
      for (const s of [-1, 1]) NON(P, 0.1, 0.62, s * 0.26, 1.5, 1.0, KEM, 4, 0.8)
      NON(P, 0.09, 0.28, 0, 1.2, 1.4, KEM, 4, 0.5)
      // mặt
      MAT(P, 0.32, 1.26, 1.25, 0.11, 0.14); MA(P, 0.36, 1.08, 1.25, 0.11, 0.07)
      // đuôi
      THANH(P, [0, 1.0, -1.2], [0, 0.4, -2.1], 0.46, 0.46, da)
    }),
  },
  {
    ma: 'thu-khung-long-bao-chua', ten: 'Khủng long bạo chúa nhí', nhom: 'ky-thu', bac: 'hiem', cao: 1.77, dai: 2.41, rong: 4,
    ve: co(0.8, (P, o) => {
      const da = o.mau || o.pick(['#5fb08a', '#6aa86a', '#4fa07a']), bung = '#f6e3a1', dam = toi(da, 0.72)
      // thân đứng + bụng vàng
      BOX(P, 0.72, 0.8, 0.9, 0, 0.98, -0.05, da)
      BOX(P, 0.5, 0.6, 0.04, 0, 0.94, 0.42, bung)
      // hai chân khoẻ: đùi, ống chân, bàn chân
      for (const s of [-1, 1]) { BOX(P, 0.3, 0.5, 0.46, s * 0.38, 0.62, -0.1, da); BOX(P, 0.2, 0.4, 0.2, s * 0.38, 0.2, -0.04, da); BOX(P, 0.28, 0.1, 0.46, s * 0.38, 0.05, 0.08, dam) }
      // đầu rất to + hàm dưới + hàm răng
      BOX(P, 0.92, 0.74, 1.0, 0, 1.84, 0.46, da)
      BOX(P, 0.76, 0.2, 0.84, 0, 1.38, 0.5, bung)
      BOX(P, 0.66, 0.1, 0.04, 0, 1.43, 0.94, KEM)
      // mặt
      MAT(P, 0.28, 1.96, 0.97, 0.12, 0.16); MA(P, 0.34, 1.76, 0.97, 0.12, 0.07)
      // hai tay tí hon
      for (const s of [-1, 1]) BOX(P, 0.1, 0.1, 0.3, s * 0.3, 1.08, 0.5, da)
      // đuôi dày hai khúc
      THANH(P, [0, 0.95, -0.4], [0, 0.6, -1.4], 0.5, 0.5, da); THANH(P, [0, 0.6, -1.4], [0, 0.5, -2.0], 0.28, 0.28, da)
      // gai lưng
      MZY(P, [[-0.1, 1.38], [-0.24, 1.62], [-0.38, 1.38], [-0.56, 1.5], [-0.7, 1.2], [-0.9, 1.26], [-1.0, 1.0]], 0.08, 0, dam)
    }),
  },
  {
    ma: 'thu-than-lan-bay', ten: 'Thằn lằn bay', nhom: 'ky-thu', bac: 'hiem', bay: true, cao: 1.03, dai: 2.14, rong: 4,
    ve: co(0.9, (P, o) => {
      const da = o.mau || o.pick(['#d98a4a', '#b58a6a', '#8a9a6a'])
      // thân
      BOX(P, 0.4, 0.36, 0.8, 0, 0.4, 0, da)
      // hai chân nhỏ thả sau
      for (const s of [-1, 1]) BOX(P, 0.08, 0.22, 0.08, s * 0.12, 0.11, -0.3, da)
      // đầu + mỏ dài nhọn
      BOX(P, 0.38, 0.36, 0.5, 0, 0.58, 0.6, da)
      NON(P, 0.13, 0.84, 0, 0.54, 0.84, '#ffd27a', 4, Math.PI / 2)
      // mào dài vuốt ra sau
      MZY(P, [[0.5, 0.76], [0.2, 0.76], [-0.56, 1.14]], 0.08, 0, '#e5484d')
      // mặt
      MAT(P, 0.13, 0.66, 0.855, 0.08, 0.1)
      // hai cánh màng + xương cánh
      for (const s of [-1, 1]) {
        CANH(P, [[s * 0.2, 0.4], [s * 1.6, 0.5], [s * 1.2, 0.1], [s * 0.9, -0.1], [s * 0.5, -0.4], [s * 0.2, -0.4]], 0.05, 0.52, nhat(da, 0.5), s * 0.14)
        THANH(P, [s * 0.2, 0.56, 0.38], [s * 1.58, 0.75, 0.48], 0.08, 0.08, da)
      }
      // đuôi ngắn
      NON(P, 0.08, 0.3, 0, 0.42, -0.4, da, 4, -Math.PI / 2)
    }),
  },
  {
    ma: 'thu-voi-ma-mut', ten: 'Voi ma mút', nhom: 'ky-thu', bac: 'hiem', cao: 3.01, dai: 3.79, rong: 5,
    ve: co(0.9, (P, o) => {
      const long = o.mau || o.pick(['#8a5a3c', '#7a5a48', '#9a6a44']), dam = toi(long, 0.72)
      // thân + váy lông
      BOX(P, 1.5, 1.4, 2.0, 0, 1.6, -0.3, long)
      BOX(P, 1.56, 0.36, 2.06, 0, 0.98, -0.3, dam)
      // bốn chân cột
      for (const sx of [-0.46, 0.46]) for (const sz of [0.3, -0.9]) BOX(P, 0.5, 0.86, 0.5, sx, 0.43, sz, long)
      // đầu vòm cao + chỏm lông
      BOX(P, 1.2, 1.3, 1.0, 0, 2.4, 1.0, long)
      BOX(P, 0.7, 0.3, 0.6, 0, 3.2, 0.9, dam)
      // vòi hai khúc
      THANH(P, [0, 2.1, 1.5], [0, 1.1, 1.8], 0.36, 0.36, long); THANH(P, [0, 1.1, 1.8], [0, 0.5, 2.14], 0.26, 0.26, long)
      // hai ngà cong dài
      for (const s of [-1, 1]) { THANH(P, [s * 0.42, 1.96, 1.5], [s * 0.76, 1.1, 2.1], 0.24, 0.24, KEM); THANH(P, [s * 0.76, 1.1, 2.1], [s * 0.54, 1.6, 2.74], 0.18, 0.18, KEM) }
      // hai tai nhỏ
      for (const s of [-1, 1]) BOX(P, 0.1, 0.44, 0.34, s * 0.65, 2.5, 0.8, dam)
      // mặt
      MAT(P, 0.36, 2.5, 1.51, 0.12, 0.16)
      // đuôi
      BOX(P, 0.1, 0.6, 0.1, 0, 1.7, -1.34, dam)
    }),
  },
  {
    ma: 'thu-ky-lan', ten: 'Kỳ lân', nhom: 'ky-thu', bac: 'su-thi', cao: 2.29, dai: 2.07, rong: 3.5,
    ve: co(0.75, (P) => {
      const long = KEM, bom1 = '#ff9fd0', bom2 = '#b79cf0', vang = '#ffd23f'
      // thân
      BOX(P, 0.7, 0.7, 1.4, 0, 1.25, -0.2, long)
      // bốn chân, móng vàng
      for (const sx of [-0.23, 0.23]) for (const sz of [0.34, -0.74]) { BOX(P, 0.2, 0.74, 0.2, sx, 0.53, sz, long); BOX(P, 0.22, 0.16, 0.22, sx, 0.08, sz, vang) }
      // cổ
      THANH(P, [0, 1.4, 0.36], [0, 1.98, 0.74], 0.42, 0.46, long)
      // đầu + mõm
      BOX(P, 0.56, 0.56, 0.6, 0, 2.14, 0.9, long)
      BOX(P, 0.42, 0.34, 0.3, 0, 1.98, 1.32, '#ffe3ec')
      // sừng vàng
      NON(P, 0.1, 0.7, 0, 2.4, 1.06, vang, 4, 0.35)
      // hai tai
      for (const s of [-1, 1]) MXY(P, [[s * 0.26, 2.4], [s * 0.1, 2.4], [s * 0.2, 2.64]], 0.1, 0.72, long)
      // mặt
      MAT(P, 0.2, 2.24, 1.205, 0.1, 0.13)
      // bờm hai màu
      MZY(P, [[0.74, 2.44], [0.5, 2.56], [0, 1.7], [0.3, 1.6]], 0.16, 0, bom1)
      MZY(P, [[0.5, 2.1], [0.2, 2.2], [-0.2, 1.62], [0.1, 1.56]], 0.1, 0, bom2)
      // đuôi dài hai màu
      THANH(P, [0, 1.5, -0.9], [0, 0.9, -1.2], 0.2, 0.2, bom1); THANH(P, [0, 0.9, -1.2], [0, 0.3, -1.1], 0.16, 0.16, bom2)
      // ngôi sao trên hai bên hông
      for (const s of [-1, 1]) HOPX(P, 0.04, 0.2, 0.2, s * 0.36, 1.3, -0.6, vang, Math.PI / 4)
    }),
  },
  {
    ma: 'thu-rua-vang', ten: 'Rùa vàng', nhom: 'ky-thu', bac: 'su-thi', cao: 1.11, dai: 2.26, rong: 3.5,
    ve: co(0.85, (P) => {
      const mai = '#f0b429', sang = '#ffd257', vien = '#c98a14', da = '#6fbf8f'
      // yếm + viền mai + mai vàng hai tầng
      BOX(P, 1.1, 0.2, 1.3, 0, 0.34, -0.1, '#f6e3a1')
      BOX(P, 1.44, 0.16, 1.64, 0, 0.5, -0.1, vien)
      BOX(P, 1.3, 0.46, 1.5, 0, 0.8, -0.1, mai)
      BOX(P, 0.9, 0.24, 1.1, 0, 1.14, -0.1, sang)
      // ba ô mai nổi
      for (const z of [0.26, -0.1, -0.46]) BOX(P, 0.5, 0.06, 0.26, 0, 1.28, z, vien)
      // bốn chân
      for (const sx of [-0.56, 0.56]) for (const sz of [0.46, -0.66]) BOX(P, 0.36, 0.42, 0.4, sx, 0.21, sz, da)
      // đầu
      BOX(P, 0.6, 0.56, 0.6, 0, 0.84, 1.0, da)
      // mặt
      MAT(P, 0.17, 0.96, 1.31, 0.1, 0.14); MA(P, 0.22, 0.8, 1.31)
      // thanh gươm ngậm ngang miệng: lưỡi, chắn tay, chuôi
      BOX(P, 1.2, 0.07, 0.12, 0.2, 0.68, 1.36, '#dfe6ee'); BOX(P, 0.08, 0.26, 0.2, -0.44, 0.68, 1.36, '#ffd23f'); BOX(P, 0.26, 0.1, 0.12, -0.6, 0.68, 1.36, '#b5372f')
      // đuôi
      NON(P, 0.1, 0.3, 0, 0.44, -0.9, da, 4, -Math.PI / 2)
    }),
  },
  {
    ma: 'thu-ca-voi-may', ten: 'Cá voi mây', nhom: 'ky-thu', bac: 'huyen-thoai', bay: true, cao: 2.2, dai: 4.06, rong: 5.5,
    ve: (P) => {
      const lung = '#8fc7ff', vay = '#6fa8f0', sao = '#ffd84a'
      // thân + bụng trắng
      BOX(P, 1.2, 1.0, 2.2, 0, 1.3, 0.3, lung)
      BOX(P, 1.1, 0.3, 2.0, 0, 0.86, 0.36, KEM)
      // khúc đuôi vểnh + đuôi nằm ngang
      THANH(P, [0, 1.3, -0.8], [0, 1.75, -2.0], 0.7, 0.6, lung)
      MXZ(P, [[0, -1.9], [0.8, -2.5], [0.28, -2.3], [0, -2.4], [-0.28, -2.3], [-0.8, -2.5]], 0.12, 1.84, vay)
      // mặt
      MAT(P, 0.42, 1.36, 1.41, 0.14, 0.18); MA(P, 0.48, 1.14, 1.41, 0.14, 0.08)
      // hai vây to như cánh
      for (const s of [-1, 1]) CANH(P, [[s * 0.6, 0.9], [s * 2.0, 0.5], [s * 2.3, 0], [s * 1.4, -0.2], [s * 0.6, 0.2]], 0.1, 1.1, vay, s * 0.22)
      // vây lưng
      MZY(P, [[0.1, 1.8], [-0.5, 1.8], [-0.6, 2.2]], 0.1, 0, vay)
      // bốn cụm mây bẹt đỡ dưới bụng + một cụm trên lưng
      BALL(P, 0.6, -0.5, 0.36, 1.0, MAY, 1.3, 0.7, 1.1); BALL(P, 0.66, 0.5, 0.4, 0.2, MAY, 1.3, 0.7, 1.1); BALL(P, 0.56, -0.35, 0.34, -0.6, MAY, 1.3, 0.7, 1.1); BALL(P, 0.5, 0.3, 0.3, -1.1, MAY, 1.3, 0.7, 1.1)
      BALL(P, 0.34, 0.3, 1.9, -0.2, MAY, 1.2, 0.8, 1)
      // hai ngôi sao trên lưng
      HOPX(P, 0.24, 0.05, 0.24, -0.3, 1.82, 0.7, sao, 0, Math.PI / 4); HOPX(P, 0.18, 0.05, 0.18, 0.34, 1.82, 0.9, sao, 0, Math.PI / 4)
    },
  },
]

// ═════════ 8. CÁ ĐỢT 2 (24) — nhom 'ca', thêm noi = chỗ câu được: 'ho' (ao hồ) | 'song' | 'bien' ═════════
// bầu dục n cạnh nhìn từ trên: điểm [x, z]
const ovan = (rx, rz, n = 8) => Array.from({ length: n }, (_, i) => { const a = (i + 0.5) * 2 * Math.PI / n; return [Math.sin(a) * rx, Math.cos(a) * rz] })
const BAC = '#e6edf2' // bụng bạc của cá biển

// ── sông hồ (8) ──
const CA_SONG_HO = [
  {
    ma: 'ca-loc', ten: 'Cá lóc', nhom: 'ca', bac: 'hiem', cao: 0.35, dai: 1.57, rong: 2.5, noi: 'ho',
    ve: co(0.6, (P, o) => {
      const than = o.mau || o.pick(['#6f7a4e', '#7a7458', '#5f7a66']), dom = toi(than, 0.6), vay = toi(than, 0.8)
      // thân dài tròn (ba khúc) + bụng nhạt
      BOX(P, 0.4, 0.4, 0.7, 0, 0.22, 0.2, than); BOX(P, 0.36, 0.36, 0.7, 0, 0.21, -0.45, than); BOX(P, 0.26, 0.28, 0.5, 0, 0.2, -1.0, than)
      BOX(P, 0.3, 0.06, 1.7, 0, 0.03, -0.3, KEM)
      // năm khoang sẫm vắt qua lưng
      for (const [z, w, y] of [[0.3, 0.42, 0.36], [-0.02, 0.42, 0.36], [-0.36, 0.38, 0.33], [-0.68, 0.38, 0.33], [-1.0, 0.28, 0.28]]) BOX(P, w, 0.14, 0.16, 0, y, z, dom)
      // đầu dẹt như đầu rắn + miệng rộng
      BOX(P, 0.44, 0.3, 0.5, 0, 0.19, 0.78, than)
      BOX(P, 0.34, 0.05, 0.04, 0, 0.12, 1.035, DEN)
      MATCA(P, 0.21, 0.26, 0.86, 0.1)
      // vây lưng chạy dài
      MZY(P, [[0.3, 0.4], [-1.2, 0.32], [-1.2, 0.48], [0.2, 0.58]], 0.05, 0, vay)
      // hai vây ngực
      for (const s of [-1, 1]) CANH(P, [[s * 0.2, 0.5], [s * 0.5, 0.36], [s * 0.2, 0.26]], 0.05, 0.14, vay, 0)
      // đuôi tròn
      MZY(P, [[-1.22, 0.3], [-1.22, 0.1], [-1.44, 0.02], [-1.56, 0.2], [-1.44, 0.4]], 0.06, 0, vay)
    }),
  },
  {
    ma: 'ca-chach', ten: 'Cá chạch', nhom: 'ca', bac: 'thuong', cao: 0.16, dai: 0.84, rong: 2, noi: 'song',
    ve: co(0.4, (P, o) => {
      const than = o.mau || o.pick(['#c9a86a', '#b89a70', '#d6b87a']), dom = toi(than, 0.62)
      // thân mảnh uốn lượn (ba khúc)
      THANH(P, [0, 0.13, 0.5], [0.12, 0.13, 0], 0.22, 0.26, than); THANH(P, [0.12, 0.13, 0.02], [-0.12, 0.13, -0.5], 0.2, 0.26, than); THANH(P, [-0.12, 0.13, -0.48], [0.04, 0.13, -0.95], 0.14, 0.26, than)
      // đầu nhỏ + bốn râu ngắn
      BOX(P, 0.24, 0.26, 0.28, 0, 0.13, 0.6, than)
      for (const s of [-1, 1]) { THANH(P, [s * 0.08, 0.06, 0.74], [s * 0.2, 0.03, 0.9], 0.03, 0.03, dom); THANH(P, [s * 0.1, 0.12, 0.74], [s * 0.26, 0.12, 0.84], 0.03, 0.03, dom) }
      MATCA(P, 0.11, 0.2, 0.66, 0.07)
      // năm đốm sẫm dọc lưng
      for (const [x, z] of [[0.05, 0.3], [0.1, 0.06], [0, -0.24], [-0.1, -0.46], [-0.04, -0.72]]) BOX(P, 0.1, 0.03, 0.1, x, 0.26, z, dom)
      // vây lưng nhỏ
      MZY(P, [[-0.1, 0.25], [-0.4, 0.25], [-0.32, 0.4]], 0.04, 0, dom)
      // đuôi tròn
      MZY(P, [[-0.92, 0.24], [-0.92, 0.04], [-1.08, 0], [-1.18, 0.13], [-1.08, 0.28]], 0.05, 0.04, dom)
    }),
  },
  {
    ma: 'ca-luon', ten: 'Lươn', nhom: 'ca', bac: 'thuong', cao: 0.16, dai: 1.57, rong: 2.5, noi: 'ho',
    ve: co(0.55, (P, o) => {
      const lung = o.mau || o.pick(['#8a6a3a', '#7a6a4a', '#96703a']), bung = '#f0c84a'
      // thân dài lượn sóng (bảy khúc nhỏ dần), bụng vàng lộ hai bên
      const K = Array.from({ length: 8 }, (_, i) => [Math.sin(i * 1.05) * 0.24, 0.9 - i * 0.33])
      for (let i = 0; i < 7; i++) {
        const w = 0.26 - i * 0.022, h = 0.26 - i * 0.018, a = K[i], b = K[i + 1]
        THANH(P, [a[0], h / 2, a[1]], [b[0], h / 2, b[1]], w, h, lung)
        THANH(P, [a[0], 0.04, a[1]], [b[0], 0.04, b[1]], w + 0.03, 0.08, bung)
      }
      // đầu ngẩng + hàm vàng
      BOX(P, 0.3, 0.26, 0.38, 0, 0.17, 1.02, lung)
      BOX(P, 0.26, 0.07, 0.34, 0, 0.035, 1.02, bung)
      MATCA(P, 0.14, 0.24, 1.08, 0.08)
      // chóp đuôi dẹt
      MZY(P, [[-1.38, 0.12], [-1.64, 0.06], [-1.38, 0.02]], 0.04, K[7][0], lung)
    }),
  },
  {
    ma: 'ca-tom-cang', ten: 'Tôm càng', nhom: 'ca', bac: 'hiem', cao: 0.36, dai: 1.29, rong: 2.5, noi: 'song',
    ve: co(0.5, (P, o) => {
      const than = o.mau || o.pick(['#8fb8c9', '#9ac0b0', '#a8b4d0']), cang = '#2f6fd0', dam = toi(than, 0.75)
      // đầu ngực + chuỳ nhọn
      BOX(P, 0.34, 0.34, 0.5, 0, 0.33, 0.2, than)
      NON(P, 0.06, 0.4, 0, 0.44, 0.45, dam, 4, Math.PI / 2)
      // bụng ba đốt cong xuống
      BOX(P, 0.3, 0.3, 0.26, 0, 0.33, -0.18, than); BOX(P, 0.26, 0.26, 0.24, 0, 0.28, -0.42, dam); BOX(P, 0.22, 0.22, 0.22, 0, 0.2, -0.62, than)
      // quạt đuôi
      MXZ(P, [[-0.08, -0.7], [0.08, -0.7], [0.24, -1.0], [0, -0.92], [-0.24, -1.0]], 0.05, 0.12, dam)
      // mắt lồi
      for (const s of [-1, 1]) BOX(P, 0.08, 0.08, 0.08, s * 0.16, 0.5, 0.42, DEN)
      // hai râu dài vuốt ra sau
      for (const s of [-1, 1]) THANH(P, [s * 0.1, 0.5, 0.44], [s * 0.4, 0.7, -0.3], 0.025, 0.025, dam)
      // hai càng dài mảnh màu lam
      for (const s of [-1, 1]) { THANH(P, [s * 0.16, 0.24, 0.4], [s * 0.4, 0.12, 0.9], 0.07, 0.07, cang); THANH(P, [s * 0.4, 0.12, 0.9], [s * 0.3, 0.1, 1.4], 0.07, 0.07, cang); BOX(P, 0.1, 0.1, 0.2, s * 0.3, 0.1, 1.48, toi(cang, 0.7)) }
      // sáu chân bò
      for (const s of [-1, 1]) for (const z of [0.3, 0.14, -0.02]) BOX(P, 0.04, 0.2, 0.04, s * 0.14, 0.1, z, dam)
    }),
  },
  {
    ma: 'ca-cua-dong', ten: 'Cua đồng', nhom: 'ca', bac: 'thuong', cao: 0.33, dai: 0.63, rong: 2, noi: 'ho',
    ve: co(0.45, (P, o) => {
      const mai = o.mau || o.pick(['#8a6a44', '#7a7048', '#96724a']), dam = toi(mai, 0.72)
      // mai hình thang dẹt + yếm nhạt
      MXZ(P, [[-0.5, 0.3], [0.5, 0.3], [0.4, -0.3], [-0.4, -0.3]], 0.3, 0.37, mai)
      BOX(P, 0.7, 0.06, 0.5, 0, 0.2, 0, '#e8d6a8')
      // hai mắt trên cuống
      for (const s of [-1, 1]) { BOX(P, 0.05, 0.14, 0.05, s * 0.2, 0.58, 0.26, dam); BOX(P, 0.09, 0.09, 0.09, s * 0.2, 0.68, 0.26, DEN) }
      // hai càng, càng phải to hơn
      THANH(P, [0.44, 0.3, 0.2], [0.6, 0.24, 0.6], 0.14, 0.14, mai); BOX(P, 0.24, 0.22, 0.3, 0.52, 0.24, 0.76, dam)
      THANH(P, [-0.44, 0.3, 0.2], [-0.56, 0.22, 0.52], 0.12, 0.12, mai); BOX(P, 0.16, 0.16, 0.22, -0.5, 0.2, 0.64, dam)
      // tám chân chống xuống đất
      for (const s of [-1, 1]) for (const [z, dz] of [[0.12, 0.1], [-0.02, 0.02], [-0.14, -0.08], [-0.24, -0.2]]) THANH(P, [s * 0.42, 0.34, z], [s * 0.82, 0.03, z + dz], 0.07, 0.07, dam)
    }),
  },
  {
    ma: 'ca-oc-buou', ten: 'Ốc bươu', nhom: 'ca', bac: 'thuong', cao: 0.49, dai: 0.58, rong: 2, noi: 'ho',
    ve: co(0.45, (P, o) => {
      const vo = o.mau || o.pick(['#6a7a3e', '#8a6a3a', '#5f6f52']), sang = nhat(vo, 0.4), thit = '#e8cfa0'
      // chân bò (thân mềm)
      BOX(P, 0.4, 0.14, 1.0, 0, 0.07, 0.05, thit)
      // vỏ xoắn ba tầng nhỏ dần về sau, chóp nhọn
      BALL(P, 0.44, 0, 0.5, -0.02, vo); BALL(P, 0.3, 0, 0.74, -0.3, sang); BALL(P, 0.18, 0, 0.9, -0.5, vo)
      NON(P, 0.08, 0.16, 0, 0.98, -0.56, sang, 4, -0.9)
      // vành miệng vỏ
      BOX(P, 0.36, 0.3, 0.06, 0, 0.3, 0.36, sang)
      // đầu + hai râu có mắt
      BOX(P, 0.3, 0.2, 0.2, 0, 0.2, 0.5, thit)
      for (const s of [-1, 1]) { BOX(P, 0.05, 0.3, 0.05, s * 0.1, 0.42, 0.56, thit); BOX(P, 0.08, 0.08, 0.08, s * 0.1, 0.6, 0.56, DEN) }
    }),
  },
  {
    ma: 'ca-tram', ten: 'Cá trắm', nhom: 'ca', bac: 'thuong', cao: 0.53, dai: 1.55, rong: 2.5, noi: 'song',
    ve: co(0.62, (P, o) => {
      const than = o.mau || o.pick(['#7f8a78', '#8a8f86', '#6f8a8a']), lung = toi(than, 0.7), vay = toi(than, 0.55)
      // thân thuôn dài + lưng sậm + bụng trắng
      MZY(P, [[1.0, 0.3], [0.6, 0.6], [-0.5, 0.62], [-1.1, 0.4], [-1.1, 0.24], [-0.5, 0.04], [0.6, 0]], 0.4, 0, than)
      MZY(P, [[0.6, 0.6], [-0.5, 0.62], [-1.1, 0.4], [-0.5, 0.48], [0.7, 0.46]], 0.41, 0, lung)
      MZY(P, [[0.6, 0], [-0.5, 0.04], [-0.9, 0.18], [0.76, 0.14]], 0.41, 0, KEM)
      // vảy to: kẻ ô
      for (const z of [0.2, -0.1, -0.4]) BOX(P, 0.42, 0.3, 0.03, 0, 0.3, z, lung)
      BOX(P, 0.42, 0.03, 0.9, 0, 0.3, -0.1, lung)
      // mặt
      MATCA(P, 0.19, 0.36, 0.72, 0.12)
      BOX(P, 0.16, 0.05, 0.05, 0, 0.26, 0.98, vay)
      // vây lưng
      MZY(P, [[0.1, 0.62], [-0.3, 0.62], [-0.2, 0.86]], 0.05, 0, vay)
      // hai vây ngực
      for (const s of [-1, 1]) CANH(P, [[s * 0.2, 0.5], [s * 0.5, 0.3], [s * 0.2, 0.24]], 0.05, 0.2, vay, -s * 0.3)
      // đuôi chẻ
      MZY(P, [[-1.06, 0.4], [-1.06, 0.24], [-1.5, 0.02], [-1.34, 0.32], [-1.5, 0.66]], 0.06, 0, vay)
    }),
  },
  {
    ma: 'ca-that-lat', ten: 'Cá thát lát', nhom: 'ca', bac: 'hiem', cao: 0.55, dai: 1.3, rong: 2.5, noi: 'song',
    ve: co(0.6, (P, o) => {
      const than = o.mau || o.pick(['#c9d0d8', '#b8c4cc', '#d0ccc0']), vay = toi(than, 0.7)
      // thân dẹt hình lưỡi dao: lưng gù, thon nhọn về đuôi
      MZY(P, [[0.7, 0.3], [0.5, 0.5], [0.2, 0.78], [-0.2, 0.74], [-1.3, 0.26], [-1.3, 0.18], [0.3, 0.12]], 0.24, 0, than)
      // vây bụng dài chạy suốt tới đuôi
      MZY(P, [[0.3, 0.12], [-1.3, 0.18], [-1.46, 0.1], [-1.2, 0], [0.2, 0]], 0.08, 0, vay)
      // vây lưng nhỏ như lông chim
      MZY(P, [[-0.2, 0.74], [-0.4, 0.66], [-0.36, 0.92]], 0.04, 0, vay)
      // mặt
      MATCA(P, 0.11, 0.38, 0.48, 0.1)
      BOX(P, 0.12, 0.04, 0.05, 0, 0.27, 0.68, vay)
      // bốn chấm tròn sẫm dọc thân
      for (const [z, y] of [[-0.3, 0.4], [-0.6, 0.36], [-0.88, 0.32], [-1.12, 0.26]]) BOX(P, 0.26, 0.09, 0.09, 0, y, z, toi(than, 0.4))
      // hai vây ngực
      for (const s of [-1, 1]) CANH(P, [[s * 0.12, 0.3], [s * 0.36, 0.16], [s * 0.12, 0.1]], 0.04, 0.3, vay, -s * 0.3)
    }),
  },
]

// ── biển (8) ──
const CA_BIEN = [
  {
    ma: 'ca-thu', ten: 'Cá thu', nhom: 'ca', bac: 'thuong', cao: 0.42, dai: 1.5, rong: 2.5, noi: 'bien',
    ve: co(0.6, (P, o) => {
      const lung = o.mau || o.pick(['#2f8fa8', '#3a7fb8', '#2a9a90']), vay = toi(lung, 0.7)
      // thân thon + nửa dưới bạc
      MZY(P, [[1.0, 0.28], [0.6, 0.5], [-0.4, 0.5], [-1.1, 0.32], [-1.1, 0.22], [-0.4, 0.04], [0.6, 0.02]], 0.32, 0, lung)
      MZY(P, [[1.0, 0.28], [-1.1, 0.26], [-1.1, 0.22], [-0.4, 0.04], [0.6, 0.02]], 0.33, 0, BAC)
      // năm sọc sẫm vắt chéo trên lưng
      for (const z of [0.4, 0.15, -0.1, -0.35, -0.6]) HOPX(P, 0.34, 0.18, 0.05, 0, 0.4, z, toi(lung, 0.5), 0.5)
      // mặt
      MATCA(P, 0.15, 0.34, 0.74, 0.1)
      // hai vây lưng
      MZY(P, [[0.3, 0.5], [0, 0.5], [0.06, 0.7]], 0.04, 0, vay); MZY(P, [[-0.3, 0.5], [-0.6, 0.44], [-0.5, 0.64]], 0.04, 0, vay)
      // hai vây ngực
      for (const s of [-1, 1]) CANH(P, [[s * 0.16, 0.5], [s * 0.4, 0.34], [s * 0.16, 0.3]], 0.04, 0.2, vay, -s * 0.2)
      // đuôi chẻ sâu
      MZY(P, [[-1.06, 0.32], [-1.06, 0.22], [-1.5, 0], [-1.3, 0.27], [-1.5, 0.56]], 0.05, 0, vay)
    }),
  },
  {
    ma: 'ca-ngu', ten: 'Cá ngừ', nhom: 'ca', bac: 'hiem', cao: 0.66, dai: 1.51, rong: 2.5, noi: 'bien',
    ve: co(0.62, (P, o) => {
      const lung = o.mau || o.pick(['#23427a', '#1f4a6e', '#2a3f8a']), vang = '#ffd23f', vay = toi(lung, 0.7)
      // thân bầu dày + nửa dưới bạc
      MZY(P, [[1.0, 0.36], [0.5, 0.74], [-0.3, 0.74], [-1.1, 0.42], [-1.1, 0.32], [-0.3, 0], [0.5, 0]], 0.56, 0, lung)
      MZY(P, [[1.0, 0.36], [-1.1, 0.36], [-1.1, 0.32], [-0.3, 0], [0.5, 0]], 0.57, 0, BAC)
      // mặt
      MATCA(P, 0.27, 0.44, 0.66, 0.12)
      // vây lưng lưỡi liềm vàng + vây hậu môn
      MZY(P, [[0.1, 0.74], [-0.2, 0.74], [-0.34, 1.06]], 0.05, 0, vang)
      MZY(P, [[-0.4, 0.05], [-0.66, 0.15], [-0.8, 0]], 0.05, 0, vang)
      // hàng vây nhỏ vàng trên lưng và dưới bụng phía đuôi
      for (const [z, yt, yd] of [[-0.5, 0.69, 0.05], [-0.68, 0.62, 0.12], [-0.86, 0.55, 0.19]]) { BOX(P, 0.04, 0.08, 0.08, 0, yt, z, vang); BOX(P, 0.04, 0.08, 0.08, 0, yd, z, vang) }
      // hai vây ngực dài
      for (const s of [-1, 1]) CANH(P, [[s * 0.28, 0.4], [s * 0.7, 0.1], [s * 0.28, 0.2]], 0.04, 0.3, vay, -s * 0.25)
      // đuôi lưỡi liềm
      MZY(P, [[-1.06, 0.42], [-1.06, 0.32], [-1.44, 0], [-1.26, 0.37], [-1.44, 0.78]], 0.05, 0, vay)
    }),
  },
  {
    ma: 'ca-kiem', ten: 'Cá kiếm', nhom: 'ca', bac: 'hiem', cao: 0.57, dai: 1.58, rong: 2.5, noi: 'bien',
    ve: co(0.56, (P, o) => {
      const lung = o.mau || o.pick(['#3a4f8a', '#44507a', '#2f5a8a']), vay = toi(lung, 0.7)
      // thân + nửa dưới bạc + đường bên
      MZY(P, [[0.6, 0.3], [0.3, 0.54], [-0.4, 0.5], [-1.0, 0.34], [-1.0, 0.26], [-0.4, 0.06], [0.3, 0.04]], 0.3, 0, lung)
      MZY(P, [[0.6, 0.3], [-1.0, 0.3], [-1.0, 0.26], [-0.4, 0.06], [0.3, 0.04]], 0.31, 0, BAC)
      // mũi kiếm dài
      NON(P, 0.07, 0.9, 0, 0.32, 0.56, '#aab6c6', 4, Math.PI / 2)
      // mặt
      MATCA(P, 0.14, 0.38, 0.34, 0.11)
      // vây lưng cao hình lưỡi liềm
      MZY(P, [[0.2, 0.52], [-0.25, 0.5], [-0.2, 0.62], [-0.12, 1.02]], 0.05, 0, vay)
      // hai vây ngực
      for (const s of [-1, 1]) CANH(P, [[s * 0.15, 0.3], [s * 0.4, 0], [s * 0.15, 0.1]], 0.04, 0.22, vay, -s * 0.3)
      // đuôi lưỡi liềm
      MZY(P, [[-0.96, 0.34], [-0.96, 0.26], [-1.36, 0], [-1.18, 0.3], [-1.36, 0.68]], 0.05, 0, vay)
    }),
  },
  {
    ma: 'ca-sao-bien', ten: 'Sao biển', nhom: 'ca', bac: 'thuong', cao: 0.13, dai: 0.63, rong: 2, noi: 'bien',
    ve: co(0.5, (P, o) => {
      const mau = o.mau || o.pick(['#ff8a5a', '#ff7b9c', '#f0a030']), sang = nhat(mau, 0.55)
      const sao = (R, r) => Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, k = i % 2 ? r : R; return [Math.sin(a) * k, Math.cos(a) * k] })
      // năm cánh, hai lớp cho dày ở giữa
      MXZ(P, sao(0.7, 0.28), 0.14, 0.07, mau)
      MXZ(P, sao(0.46, 0.2), 0.1, 0.19, toi(mau, 0.88))
      // mặt nhìn lên: hai mắt, hai má
      for (const s of [-1, 1]) { BOX(P, 0.08, 0.03, 0.1, s * 0.09, 0.25, 0.04, DEN); BOX(P, 0.08, 0.03, 0.05, s * 0.19, 0.25, -0.04, HONG) }
      // chấm sáng trên năm cánh
      for (let i = 0; i < 5; i++) { const a = i * 2 * Math.PI / 5; BOX(P, 0.08, 0.03, 0.08, Math.sin(a) * 0.5, 0.15, Math.cos(a) * 0.5, sang) }
    }),
  },
  {
    ma: 'ca-sua', ten: 'Sứa', nhom: 'ca', bac: 'thuong', cao: 0.6, dai: 0.49, rong: 2, noi: 'bien',
    ve: co(0.36, (P, o) => {
      const mau = o.mau || o.pick(['#c9b8ff', '#ffc4de', '#a8e0f0']), dam = toi(mau, 0.82), nhe = nhat(mau, 0.55), Q = []
      // chuông mỏng tám múi (một múi phẳng quay về trước) + mặt dưới chuông
      TIEN(Q, [[0, 0.5], [0.26, 0.46], [0.46, 0.3], [0.54, 0.06]], 8, 0, 0, 0, mau, G8)
      TIEN(Q, [[0.54, 0.06], [0.44, 0], [0, 0.04]], 8, 0, 0, 0, nhe, G8)
      // bốn hạt sáng xếp hình hoa trên đỉnh chuông
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) NGOC(Q, 0.09, sx * 0.15, 0.47, sz * 0.15, nhe, 1, 0.35, 1)
      // mặt
      MAT(Q, 0.13, 0.2, 0.46, 0.08, 0.1)
      // bốn dải tua dài uốn lượn mọc từ vành chuông
      for (const a of [1, 3, -1, -3]) MXY(Q, [[0.46, 0.04], [0.56, -0.36], [0.42, -0.74], [0.5, -1.1], [0.42, -1.08], [0.34, -0.74], [0.48, -0.36], [0.38, 0.04]], 0.03, 0, dam, a * Math.PI / 4)
      // chùm tay miệng bèo nhún ở giữa (hai tấm bắt chéo)
      for (const a of [0, Math.PI / 2]) MXY(Q, [[-0.14, 0.04], [0.14, 0.04], [0.2, -0.2], [0.08, -0.4], [0.16, -0.62], [0, -0.8], [-0.16, -0.62], [-0.08, -0.4], [-0.2, -0.2]], 0.03, 0, nhe, a)
      // cả con chếch về trước như đang bơi: chuông đi trước, tua kéo theo sau
      for (const g of Q) { g.rotateX(0.45); g.translate(0, 1.149, 0); P.push(g) }
    }),
  },
  {
    ma: 'ca-cua-bien', ten: 'Cua biển', nhom: 'ca', bac: 'thuong', cao: 0.28, dai: 0.91, rong: 2, noi: 'bien',
    ve: co(0.5, (P, o) => {
      const mai = o.mau || o.pick(['#5f7fa8', '#6a8a8a', '#7a7fb0']), cang = '#3f6fd0'
      // mai hình thoi ngang, hai gai nhọn hai bên + yếm
      MXZ(P, [[-0.8, 0.02], [-0.4, 0.3], [0.4, 0.3], [0.8, 0.02], [0.36, -0.3], [-0.36, -0.3]], 0.24, 0.34, mai)
      BOX(P, 0.6, 0.05, 0.44, 0, 0.2, 0, '#f3ead8')
      // ba chấm trắng trên mai
      for (const [x, z] of [[-0.3, 0.04], [0, 0.12], [0.3, 0.04]]) BOX(P, 0.09, 0.03, 0.09, x, 0.465, z, KEM)
      // mắt
      for (const s of [-1, 1]) BOX(P, 0.08, 0.12, 0.08, s * 0.16, 0.5, 0.28, DEN)
      // hai càng dài màu lam
      for (const s of [-1, 1]) { THANH(P, [s * 0.5, 0.3, 0.24], [s * 0.7, 0.26, 0.7], 0.12, 0.12, cang); BOX(P, 0.14, 0.12, 0.34, s * 0.6, 0.26, 0.9, toi(cang, 0.7)) }
      // sáu chân bò
      for (const s of [-1, 1]) for (const z of [0.1, -0.04, -0.18]) THANH(P, [s * 0.5, 0.3, z], [s * 0.9, 0.03, z - 0.04], 0.06, 0.06, mai)
      // hai chân bơi hình mái chèo phía sau
      for (const s of [-1, 1]) { THANH(P, [s * 0.36, 0.3, -0.28], [s * 0.6, 0.2, -0.5], 0.07, 0.07, mai); BOX(P, 0.2, 0.04, 0.24, s * 0.66, 0.16, -0.62, cang) }
    }),
  },
  {
    ma: 'ca-chuon', ten: 'Cá chuồn', nhom: 'ca', bac: 'hiem', cao: 0.36, dai: 1.26, rong: 2.5, noi: 'bien',
    ve: co(0.6, (P, o) => {
      const lung = o.mau || o.pick(['#3f7fd0', '#3a8fc0', '#4a6fd0']), canh = nhat(lung, 0.55), vay = toi(lung, 0.7)
      // thân thon + nửa dưới bạc
      MZY(P, [[0.8, 0.26], [0.5, 0.44], [-0.4, 0.42], [-0.9, 0.28], [-0.9, 0.2], [-0.4, 0.04], [0.5, 0.02]], 0.28, 0, lung)
      MZY(P, [[0.8, 0.26], [-0.9, 0.24], [-0.9, 0.2], [-0.4, 0.04], [0.5, 0.02]], 0.29, 0, BAC)
      // mặt: mắt to
      MATCA(P, 0.13, 0.32, 0.56, 0.12)
      // hai vây ngực xoè rộng như cánh, mép trước sậm
      for (const s of [-1, 1]) {
        CANH(P, [[s * 0.14, 0.4], [s * 0.5, 0.5], [s * 1.1, 0.1], [s * 1.0, -0.3], [s * 0.14, 0]], 0.04, 0.3, canh, s * 0.25)
        CANH(P, [[s * 0.14, 0.4], [s * 0.5, 0.5], [s * 1.1, 0.1], [s * 0.5, 0.36]], 0.05, 0.3, vay, s * 0.25)
      }
      // hai vây bụng nhỏ xoè
      for (const s of [-1, 1]) CANH(P, [[s * 0.12, -0.3], [s * 0.5, -0.5], [s * 0.12, -0.6]], 0.04, 0.14, canh, s * 0.15)
      // vây lưng nhỏ
      MZY(P, [[-0.5, 0.42], [-0.8, 0.32], [-0.74, 0.5]], 0.04, 0, vay)
      // đuôi chẻ, thuỳ dưới dài
      MZY(P, [[-0.86, 0.28], [-0.86, 0.2], [-1.3, 0], [-1.08, 0.25], [-1.2, 0.56]], 0.05, 0, vay)
    }),
  },
  {
    ma: 'ca-bon', ten: 'Cá bơn', nhom: 'ca', bac: 'thuong', cao: 0.13, dai: 0.92, rong: 2, noi: 'bien',
    ve: co(0.5, (P, o) => {
      const than = o.mau || o.pick(['#c9a878', '#b89a6a', '#a8a07a']), vien = toi(than, 0.75), dom = toi(than, 0.6)
      // viền vây quanh thân + thân bầu dục nằm bẹp
      MXZ(P, ovan(0.62, 0.8), 0.06, 0.03, vien)
      MXZ(P, ovan(0.46, 0.68), 0.14, 0.07, than)
      // hai mắt cùng nằm phía trên, lệch một bên
      for (const [x, z] of [[0.04, 0.48], [0.24, 0.36]]) { BOX(P, 0.12, 0.1, 0.12, x, 0.18, z, KEM); BOX(P, 0.07, 0.04, 0.07, x, 0.24, z, DEN) }
      // miệng lệch
      BOX(P, 0.04, 0.04, 0.14, -0.12, 0.13, 0.58, dom)
      // năm đốm
      for (const [x, z] of [[-0.2, 0.2], [0.15, 0], [-0.1, -0.2], [0.2, -0.35], [-0.2, -0.42]]) BOX(P, 0.1, 0.03, 0.1, x, 0.145, z, dom)
      // đuôi quạt
      MXZ(P, [[-0.1, -0.66], [0.1, -0.66], [0.3, -1.1], [-0.3, -1.1]], 0.06, 0.05, vien)
    }),
  },
]

// ── cá hiếm (8): sử thi và huyền thoại ──
const CA_HIEM = [
  {
    ma: 'ca-chep-vang', ten: 'Cá chép vàng', nhom: 'ca', bac: 'su-thi', cao: 0.63, dai: 1.6, rong: 2.5, noi: 'ho',
    ve: co(0.62, (P) => {
      const vang = '#ffc83d', sang = '#ffe680', dam = '#e09a1a', vay = '#ff6a3d'
      // thân bầu + lưng sậm
      MZY(P, [[0.9, 0.34], [0.5, 0.7], [-0.3, 0.72], [-1.0, 0.44], [-1.0, 0.3], [-0.3, 0.02], [0.5, 0]], 0.44, 0, vang)
      MZY(P, [[0.5, 0.7], [-0.3, 0.72], [-1.0, 0.44], [-0.3, 0.56], [0.6, 0.54]], 0.45, 0, dam)
      // sáu vảy to lấp lánh hình ô trám
      for (const [z, y] of [[0.2, 0.4], [-0.1, 0.4], [-0.4, 0.4], [0.05, 0.22], [-0.25, 0.22], [-0.56, 0.3]]) HOPX(P, 0.46, 0.13, 0.13, 0, y, z, sang, Math.PI / 4)
      // mặt: mắt, môi, hai râu
      MATCA(P, 0.21, 0.44, 0.6, 0.13)
      BOX(P, 0.18, 0.1, 0.08, 0, 0.32, 0.88, '#ff9f7a')
      for (const s of [-1, 1]) THANH(P, [s * 0.1, 0.28, 0.88], [s * 0.26, 0.08, 1.0], 0.035, 0.035, vay)
      // vây lưng cao như mào
      MZY(P, [[0.3, 0.7], [0.1, 1.0], [-0.05, 0.8], [-0.25, 1.02], [-0.4, 0.8], [-0.6, 0.9], [-0.7, 0.6]], 0.06, 0, vay)
      // hai vây ngực
      for (const s of [-1, 1]) CANH(P, [[s * 0.22, 0.36], [s * 0.6, 0.1], [s * 0.22, 0.06]], 0.05, 0.24, vay, -s * 0.3)
      // đuôi xoè hai thuỳ dài
      MZY(P, [[-0.96, 0.44], [-0.96, 0.3], [-1.5, 0], [-1.26, 0.36], [-1.56, 0.84]], 0.06, 0, vay)
    }),
  },
  {
    ma: 'ca-rong', ten: 'Cá rồng', nhom: 'ca', bac: 'huyen-thoai', cao: 0.46, dai: 1.59, rong: 3, noi: 'song',
    ve: co(0.58, (P) => {
      const than = '#e23d3d', vay = '#ffb21f', vien = '#ffd84a'
      // thân dài, lưng thẳng, cằm hếch
      MZY(P, [[1.0, 0.56], [0.9, 0.66], [-0.9, 0.62], [-1.2, 0.46], [-1.2, 0.34], [-0.6, 0.06], [0.5, 0], [0.95, 0.3]], 0.34, 0, than)
      // chín vảy to viền vàng (hai hàng ô trám)
      for (const z of [0.5, 0.2, -0.1, -0.4, -0.7]) HOPX(P, 0.36, 0.15, 0.15, 0, 0.46, z, vien, Math.PI / 4)
      for (const z of [0.35, 0.05, -0.25, -0.55]) HOPX(P, 0.36, 0.15, 0.15, 0, 0.26, z, vien, Math.PI / 4)
      // hai râu chĩa về trước
      for (const s of [-1, 1]) THANH(P, [s * 0.08, 0.34, 0.95], [s * 0.14, 0.52, 1.2], 0.04, 0.04, vay)
      // mặt
      MATCA(P, 0.16, 0.52, 0.8, 0.12)
      // vây lưng và vây hậu môn lùi sát đuôi
      MZY(P, [[-0.5, 0.62], [-1.16, 0.48], [-1.2, 0.74], [-0.8, 0.8]], 0.05, 0, vay)
      MZY(P, [[-0.5, 0.08], [-1.16, 0.32], [-1.2, 0.06], [-0.8, 0]], 0.05, 0, vay)
      // hai vây ngực dài
      for (const s of [-1, 1]) CANH(P, [[s * 0.17, 0.5], [s * 0.56, 0.2], [s * 0.3, 0], [s * 0.17, 0.3]], 0.05, 0.2, vay, -s * 0.3)
      // đuôi tròn nhỏ
      MZY(P, [[-1.16, 0.46], [-1.16, 0.34], [-1.42, 0.2], [-1.52, 0.4], [-1.42, 0.6]], 0.06, 0, vay)
    }),
  },
  {
    ma: 'ca-mat-trang', ten: 'Cá mặt trăng', nhom: 'ca', bac: 'su-thi', cao: 1.21, dai: 0.83, rong: 2.5, noi: 'bien',
    ve: co(0.55, (P, o) => {
      const than = o.mau || o.pick(['#b9c6d6', '#c6c0d6', '#aebfd0']), dam = toi(than, 0.72), sang = nhat(than, 0.5)
      // thân đĩa tròn dẹt (tám cạnh) + nửa dưới sáng
      MZY(P, Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) * Math.PI / 4; return [0.1 + Math.cos(a) * 0.66, 1.1 + Math.sin(a) * 0.66] }), 0.3, 0, than)
      MZY(P, [[0.71, 0.84], [0.35, 0.49], [-0.15, 0.49], [-0.51, 0.84]], 0.31, 0, sang)
      // vây lưng cao và vây bụng dài, dựng đứng
      MZY(P, [[-0.1, 1.7], [-0.5, 1.5], [-0.56, 2.2], [-0.34, 2.1]], 0.08, 0, dam)
      MZY(P, [[-0.1, 0.5], [-0.5, 0.7], [-0.56, 0], [-0.34, 0.1]], 0.08, 0, dam)
      // vành đuôi lượn sóng
      MZY(P, [[-0.46, 1.56], [-0.72, 1.4], [-0.62, 1.25], [-0.76, 1.1], [-0.62, 0.95], [-0.72, 0.8], [-0.46, 0.64]], 0.1, 0, sang)
      // mặt: mắt, miệng tròn bé
      MATCA(P, 0.14, 1.26, 0.44, 0.13)
      BOX(P, 0.12, 0.12, 0.06, 0, 1.0, 0.72, '#ffb3a0')
      // hai vây ngực nhỏ
      for (const s of [-1, 1]) CANH(P, [[s * 0.15, 0.2], [s * 0.36, 0.06], [s * 0.15, 0]], 0.04, 1.1, dam, 0)
      // ba đốm sáng
      for (const [z, y] of [[0.1, 1.5], [-0.2, 1.24], [0.2, 1.1]]) BOX(P, 0.32, 0.1, 0.1, 0, y, z, sang)
    }),
  },
  {
    ma: 'ca-den-long', ten: 'Cá đèn lồng', nhom: 'ca', bac: 'su-thi', cao: 0.85, dai: 1.1, rong: 2.5, noi: 'bien',
    ve: co(0.6, (P, o) => {
      const than = o.mau || o.pick(['#4a3f7a', '#3f4a7a', '#5a3f6a']), dam = toi(than, 0.7), den = '#ffe066'
      // thân tròn bự
      BALL(P, 0.6, 0, 0.52, 0, than)
      // hàm dưới trề + bốn răng
      BOX(P, 0.7, 0.2, 0.3, 0, 0.26, 0.42, dam)
      for (const x of [-0.24, -0.08, 0.08, 0.24]) NON(P, 0.05, 0.14, x, 0.36, 0.52, KEM)
      // mặt: hai mắt to
      for (const s of [-1, 1]) { BOX(P, 0.16, 0.18, 0.06, s * 0.22, 0.68, 0.45, KEM); BOX(P, 0.08, 0.1, 0.04, s * 0.22, 0.68, 0.485, DEN) }
      // cần câu cong + đèn lồng sáng
      THANH(P, [0, 0.98, 0.1], [0, 1.4, 0.4], 0.05, 0.05, dam); THANH(P, [0, 1.4, 0.4], [0, 1.2, 0.86], 0.05, 0.05, dam)
      BALL(P, 0.14, 0, 1.1, 0.9, den)
      HOPX(P, 0.36, 0.36, 0.02, 0, 1.1, 0.9, '#fff6b0', 0, 0, Math.PI / 4)
      // vây lưng gai
      MZY(P, [[-0.1, 0.98], [-0.2, 1.24], [-0.3, 1.0], [-0.42, 1.16], [-0.48, 0.86]], 0.06, 0, dam)
      // hai vây ngực
      for (const s of [-1, 1]) BOX(P, 0.2, 0.16, 0.05, s * 0.58, 0.4, -0.05, dam)
      // đuôi
      MZY(P, [[-0.46, 0.62], [-0.46, 0.42], [-0.82, 0.24], [-0.72, 0.52], [-0.82, 0.8]], 0.06, 0, dam)
    }),
  },
  {
    ma: 'ca-cau-vong', ten: 'Cá cầu vồng', nhom: 'ca', bac: 'su-thi', cao: 0.58, dai: 1.34, rong: 2.5, noi: 'song',
    ve: co(0.6, (P) => {
      const M = ['#ff5a5a', '#ff9f1c', '#ffd23f', '#5fd068', '#3fa9f5', '#9b6bf0']
      const H = [0.44, 0.62, 0.7, 0.66, 0.52, 0.34], W = [0.3, 0.36, 0.38, 0.36, 0.3, 0.22]
      // thân sáu khoang màu cầu vồng (cao ở giữa, thon hai đầu)
      for (let i = 0; i < 6; i++) BOX(P, W[i], H[i], 0.26, 0, 0.35, 0.55 - i * 0.26, M[i])
      // mặt: mắt, môi
      MATCA(P, 0.14, 0.42, 0.58, 0.12)
      BOX(P, 0.14, 0.08, 0.06, 0, 0.3, 0.7, '#ffd0d0')
      // vây lưng hai mảnh
      MZY(P, [[0.3, 0.66], [-0.1, 0.7], [0, 0.96], [0.2, 0.86]], 0.05, 0, '#ffe680'); MZY(P, [[-0.1, 0.7], [-0.5, 0.6], [-0.44, 0.86], [-0.2, 0.94]], 0.05, 0, '#9be0ff')
      // hai vây ngực
      for (const s of [-1, 1]) CANH(P, [[s * 0.18, 0.3], [s * 0.5, 0.1], [s * 0.18, 0]], 0.05, 0.26, '#ff9fd0', -s * 0.3)
      // đuôi ba dải màu
      MZY(P, [[-0.86, 0.44], [-1.4, 0.86], [-1.2, 0.5]], 0.05, 0, M[0]); MZY(P, [[-0.86, 0.4], [-1.5, 0.4], [-0.86, 0.3]], 0.05, 0, M[2]); MZY(P, [[-0.86, 0.28], [-1.2, 0.2], [-1.4, 0]], 0.05, 0, M[4])
      // hai ô lấp lánh bên hông
      HOPX(P, 0.4, 0.1, 0.1, 0, 0.5, 0.1, KEM, Math.PI / 4)
    }),
  },
  {
    ma: 'ca-pha-le', ten: 'Cá pha lê', nhom: 'ca', bac: 'huyen-thoai', cao: 0.84, dai: 1.39, rong: 3, noi: 'bien',
    ve: co(0.7, (P) => {
      const c1 = '#bff4ff', c2 = '#8fd4ff', tim = '#d9c2ff', hong = '#ffc9ee'
      // thân là viên ngọc hai chóp + đai ngọc quanh bụng
      NON(P, 0.42, 0.7, 0, 0.5, 0.1, c1, 4, Math.PI / 2)
      NON(P, 0.42, 0.9, 0, 0.5, 0.1, c2, 4, -Math.PI / 2)
      BOX(P, 0.64, 0.64, 0.06, 0, 0.5, 0.1, KEM)
      // mặt
      MATCA(P, 0.19, 0.56, 0.36, 0.12)
      // ba mảnh pha lê trên lưng
      NON(P, 0.12, 0.5, 0, 0.72, 0.1, tim, 4, -0.3); NON(P, 0.1, 0.4, 0, 0.66, -0.2, hong, 4, -0.6); NON(P, 0.08, 0.3, 0, 0.6, -0.46, tim, 4, -0.8)
      // hai mảnh pha lê chống dưới bụng
      NON(P, 0.1, 0.24, 0, 0.24, 0.16, hong, 4, Math.PI); NON(P, 0.08, 0.3, 0, 0.3, -0.2, tim, 4, Math.PI)
      // hai vây pha lê chĩa ngang
      for (const s of [-1, 1]) NON(P, 0.1, 0.5, s * 0.24, 0.46, 0.1, tim, 4, 0, -s * 1.9)
      // đuôi hai mảnh xoè
      NON(P, 0.16, 0.6, 0, 0.5, -0.66, hong, 4, -Math.PI / 2 + 0.5); NON(P, 0.16, 0.6, 0, 0.5, -0.66, c1, 4, -Math.PI / 2 - 0.5)
      // hai tia lấp lánh bay quanh
      HOPX(P, 0.14, 0.14, 0.03, 0.3, 1.06, 0.3, KEM, 0, 0, Math.PI / 4); HOPX(P, 0.1, 0.1, 0.03, -0.34, 0.96, -0.3, KEM, 0, 0, Math.PI / 4)
    }),
  },
  {
    ma: 'ca-rua-ho', ten: 'Rùa hồ', nhom: 'ca', bac: 'su-thi', cao: 0.35, dai: 1.58, rong: 3, noi: 'ho',
    ve: co(0.54, (P) => {
      const mai = '#6f7a52', vien = '#c9b86a', da = '#b9b07a'
      // mai dẹt nhẵn hình bầu dục (ba tầng), viền vàng nhạt
      MXZ(P, ovan(0.72, 0.9), 0.1, 0.25, vien)
      MXZ(P, ovan(0.62, 0.8), 0.16, 0.36, mai)
      MXZ(P, ovan(0.36, 0.5), 0.06, 0.46, toi(mai, 0.85))
      // yếm
      BOX(P, 0.8, 0.12, 1.1, 0, 0.16, 0, '#e8dcb0')
      // bốn chân chèo
      for (const sx of [-0.7, 0.7]) for (const sz of [0.5, -0.56]) BOX(P, 0.4, 0.1, 0.34, sx, 0.05, sz, da)
      // cổ dài vươn + đầu vàng, mõm nhọn
      THANH(P, [0, 0.24, 0.8], [0, 0.44, 1.3], 0.24, 0.22, da)
      BOX(P, 0.34, 0.3, 0.4, 0, 0.5, 1.46, '#d6c46a')
      NON(P, 0.1, 0.16, 0, 0.46, 1.66, da, 4, Math.PI / 2)
      // mặt
      MAT(P, 0.1, 0.56, 1.67, 0.07, 0.09)
      // đuôi ngắn
      NON(P, 0.08, 0.24, 0, 0.2, -0.86, da, 4, -Math.PI / 2)
      // hai vệt rêu trên mai
      BOX(P, 0.3, 0.02, 0.1, 0.1, 0.495, 0.1, '#8fae5a'); BOX(P, 0.2, 0.02, 0.1, -0.1, 0.495, -0.2, '#8fae5a')
    }),
  },
  {
    ma: 'ca-hoa-sen', ten: 'Cá hoa sen', nhom: 'ca', bac: 'huyen-thoai', cao: 0.81, dai: 1.13, rong: 2.5, noi: 'ho',
    ve: co(0.62, (P) => {
      const than = '#fff0f3', canh1 = '#ff9fc0', canh2 = '#ffc6da', nhuy = '#ffd84a', la = '#5fbf6a'
      // thân tròn trắng hồng
      BALL(P, 0.5, 0, 0.44, 0.1, than, 0.8, 1, 1.15)
      // hai cánh sen dựng trên lưng (vây lưng)
      MZY(P, [[0.2, 0.8], [0.26, 1.1], [0.1, 1.3], [-0.04, 1.08], [0, 0.8]], 0.08, 0, canh1)
      MZY(P, [[-0.02, 0.8], [-0.1, 1.1], [-0.3, 1.24], [-0.36, 1.0], [-0.24, 0.76]], 0.08, 0, canh2)
      // hai cánh sen hai bên (vây ngực)
      for (const s of [-1, 1]) CANH(P, [[s * 0.3, 0.2], [s * 0.6, 0.3], [s * 0.86, 0.1], [s * 0.6, -0.1], [s * 0.3, 0]], 0.06, 0.4, canh1, s * 0.3)
      // đuôi ba cánh sen xoè
      MZY(P, [[-0.36, 0.5], [-0.7, 0.86], [-1.1, 0.96], [-0.9, 0.6]], 0.07, 0, canh1); MZY(P, [[-0.36, 0.44], [-0.8, 0.56], [-1.2, 0.44], [-0.8, 0.32]], 0.07, 0, canh2); MZY(P, [[-0.36, 0.38], [-0.9, 0.26], [-1.1, 0], [-0.7, 0.1]], 0.07, 0, canh1)
      // gương sen trên trán: đài xanh, ba hạt vàng
      CYL(P, 0.16, 0.1, 0.14, 0, 0.9, 0.3, la, 6)
      for (const [x, z] of [[0, 0.36], [-0.07, 0.25], [0.07, 0.25]]) BOX(P, 0.05, 0.03, 0.05, x, 0.975, z, nhuy)
      // mặt
      MAT(P, 0.14, 0.5, 0.52, 0.1, 0.13); MA(P, 0.2, 0.38, 0.5)
      BOX(P, 0.1, 0.06, 0.05, 0, 0.36, 0.59, '#ff8fab')
    }),
  },
]

// ═════════ 9. THÚ THEO VÙNG (24) — nhom 'vung', vung = 'tuyet' | 'sa-mac' | 'nhiet-doi' (đúng tên vùng của kho cây) | 'dem' (thú đêm) ═════════
const NAU_DEN = '#3b2a20'
const VUNG = [
  // ── vùng tuyết (6) ──
  {
    ma: 'thu-tho-tuyet', ten: 'Thỏ tuyết', nhom: 'vung', bac: 'thuong', cao: 1.17, dai: 0.43, rong: 2, vung: 'tuyet',
    ve: co(0.55, (P) => {
      const long = KEM, bong = '#dcd8c8'
      // thân đứng thẳng
      BOX(P, 0.5, 0.7, 0.44, 0, 0.6, 0, long)
      // hai chân sau to, bàn chân dài
      for (const s of [-1, 1]) { BOX(P, 0.2, 0.3, 0.3, s * 0.2, 0.15, -0.04, long); BOX(P, 0.18, 0.1, 0.5, s * 0.2, 0.05, 0.14, bong) }
      // hai tay nhỏ co trước ngực
      for (const s of [-1, 1]) BOX(P, 0.12, 0.26, 0.14, s * 0.17, 0.66, 0.26, long)
      // đầu
      BOX(P, 0.6, 0.5, 0.5, 0, 1.18, 0.04, long)
      // tai dài dựng, chóp đen
      for (const s of [-1, 1]) { BOX(P, 0.14, 0.6, 0.1, s * 0.16, 1.72, -0.02, long); BOX(P, 0.15, 0.14, 0.11, s * 0.16, 2.06, -0.02, '#3a3a44'); BOX(P, 0.07, 0.4, 0.03, s * 0.16, 1.68, 0.035, HONG) }
      // mặt
      MAT(P, 0.16, 1.22, 0.3); MA(P, 0.23, 1.1, 0.3)
      BOX(P, 0.08, 0.06, 0.04, 0, 1.12, 0.3, HONG)
      // đuôi bông
      BALL(P, 0.14, 0, 0.36, -0.28, long)
    }),
  },
  {
    ma: 'thu-cao-tuyet', ten: 'Cáo tuyết', nhom: 'vung', bac: 'thuong', cao: 0.75, dai: 0.69, rong: 2, vung: 'tuyet',
    ve: co(0.6, (P) => {
      const long = KEM, xam = '#cfd6e0'
      // thân ngồi
      BOX(P, 0.56, 0.6, 0.6, 0, 0.3, -0.1, long)
      // hai chân trước chống
      for (const s of [-1, 1]) BOX(P, 0.16, 0.4, 0.16, s * 0.16, 0.2, 0.24, long)
      // đầu
      BOX(P, 0.66, 0.5, 0.5, 0, 0.84, 0.14, long)
      // tai ngắn tròn (lòng tai xám)
      for (const s of [-1, 1]) { BOX(P, 0.18, 0.18, 0.1, s * 0.22, 1.16, 0.08, long); BOX(P, 0.1, 0.1, 0.03, s * 0.22, 1.15, 0.135, xam) }
      // mặt: mõm nhỏ, mũi đen, mắt, má
      BOX(P, 0.24, 0.18, 0.16, 0, 0.74, 0.46, long); BOX(P, 0.09, 0.07, 0.04, 0, 0.8, 0.55, DEN)
      MAT(P, 0.17, 0.9, 0.4); MA(P, 0.25, 0.78, 0.4)
      // đuôi bông rất to quấn vòng ra trước, chóp xám
      THANH(P, [0, 0.2, -0.4], [0.5, 0.2, -0.3], 0.36, 0.36, long); THANH(P, [0.5, 0.2, -0.3], [0.56, 0.2, 0.3], 0.34, 0.34, long)
      BOX(P, 0.3, 0.3, 0.2, 0.56, 0.2, 0.4, xam)
    }),
  },
  {
    ma: 'thu-cu-tuyet', ten: 'Cú tuyết', nhom: 'vung', bac: 'hiem', cao: 0.63, dai: 0.4, rong: 2, vung: 'tuyet',
    ve: co(0.48, (P) => {
      const long = KEM, dom = '#4a4a55', vang = '#ffd23f'
      // thân + ba vằn đen trên ngực
      BOX(P, 0.62, 0.66, 0.5, 0, 0.45, 0, long)
      for (const [y, w] of [[0.6, 0.3], [0.46, 0.4], [0.32, 0.3]]) BOX(P, w, 0.04, 0.03, 0, y, 0.255, dom)
      // hai bàn chân lông
      for (const s of [-1, 1]) BOX(P, 0.2, 0.12, 0.28, s * 0.16, 0.06, 0.08, long)
      // đầu tròn không có chùm tai (hai tầng)
      BOX(P, 0.7, 0.44, 0.52, 0, 0.98, 0.02, long)
      BOX(P, 0.5, 0.1, 0.4, 0, 1.25, 0.02, long)
      // mặt: mắt vàng to, mỏ đen
      for (const s of [-1, 1]) { BOX(P, 0.2, 0.2, 0.04, s * 0.17, 1.0, 0.29, vang); BOX(P, 0.1, 0.12, 0.04, s * 0.17, 1.0, 0.31, DEN) }
      NON(P, 0.06, 0.12, 0, 0.92, 0.28, dom, 4, Math.PI / 2 + 0.7)
      // hai cánh hơi xoè, có vạch đen
      for (const s of [-1, 1]) { HOPX(P, 0.1, 0.56, 0.44, s * 0.4, 0.46, -0.02, long, 0, 0, s * 0.25); HOPX(P, 0.12, 0.05, 0.3, s * 0.4, 0.52, -0.02, dom, 0, 0, s * 0.25); HOPX(P, 0.12, 0.05, 0.3, s * 0.44, 0.36, -0.02, dom, 0, 0, s * 0.25) }
      // đuôi
      BOX(P, 0.34, 0.1, 0.24, 0, 0.18, -0.34, long)
      // ba đốm trên chỏm đầu
      for (const [x, z] of [[-0.14, 0.06], [0.14, 0.06], [0, -0.08]]) BOX(P, 0.07, 0.03, 0.07, x, 1.305, z, dom)
    }),
  },
  {
    ma: 'thu-tuan-loc', ten: 'Tuần lộc', nhom: 'vung', bac: 'hiem', cao: 2.05, dai: 1.47, rong: 3, vung: 'tuyet',
    ve: co(0.62, (P, o) => {
      const long = o.mau || o.pick(['#8a6a4e', '#7a6250', '#96735a']), sung = '#d9cfb8'
      // thân + bờm ngực trắng
      BOX(P, 0.7, 0.7, 1.3, 0, 1.25, -0.2, long)
      BOX(P, 0.56, 0.6, 0.3, 0, 1.2, 0.5, KEM)
      // bốn chân, móng sẫm
      for (const sx of [-0.22, 0.22]) for (const sz of [0.3, -0.7]) { BOX(P, 0.18, 0.9, 0.18, sx, 0.45, sz, long); BOX(P, 0.2, 0.14, 0.2, sx, 0.07, sz, NAU_DEN) }
      // cổ
      THANH(P, [0, 1.5, 0.4], [0, 2.0, 0.7], 0.4, 0.44, long)
      // đầu + mõm sáng
      BOX(P, 0.52, 0.5, 0.56, 0, 2.14, 0.86, long)
      BOX(P, 0.36, 0.3, 0.26, 0, 2.02, 1.26, KEM)
      // hai tai
      for (const s of [-1, 1]) BOX(P, 0.2, 0.12, 0.1, s * 0.34, 2.3, 0.68, long)
      // cặp gạc nhiều nhánh
      for (const s of [-1, 1]) MXY(P, [[s * 0.16, 2.38], [s * 0.3, 2.38], [s * 0.5, 2.8], [s * 0.8, 2.9], [s * 0.56, 2.96], [s * 0.7, 3.3], [s * 0.44, 3.06], [s * 0.36, 3.3], [s * 0.3, 2.9]], 0.08, 0.74, sung)
      // mặt
      BOX(P, 0.14, 0.1, 0.04, 0, 2.1, 1.395, DEN)
      MAT(P, 0.17, 2.24, 1.15, 0.09, 0.12)
      // đuôi ngắn trắng
      BOX(P, 0.16, 0.2, 0.12, 0, 1.5, -0.9, KEM)
    }),
  },
  {
    ma: 'thu-gau-trang', ten: 'Gấu trắng', nhom: 'vung', bac: 'su-thi', cao: 1.42, dai: 2.37, rong: 3.5, vung: 'tuyet',
    ve: co(0.72, (P) => {
      const long = '#f4f1e6', bong = '#dcd8c8'
      // thân to + u vai
      BOX(P, 1.1, 1.0, 1.9, 0, 1.05, -0.3, long)
      BOX(P, 0.9, 0.2, 0.8, 0, 1.62, 0.1, long)
      // bốn chân to, bàn chân sậm hơn
      for (const sx of [-0.36, 0.36]) for (const sz of [0.36, -0.96]) { BOX(P, 0.4, 0.6, 0.46, sx, 0.3, sz, long); BOX(P, 0.42, 0.1, 0.5, sx, 0.05, sz + 0.03, bong) }
      // cổ dài vươn
      THANH(P, [0, 1.3, 0.5], [0, 1.5, 1.1], 0.66, 0.6, long)
      // đầu thuôn + mõm
      BOX(P, 0.66, 0.56, 0.6, 0, 1.56, 1.3, long)
      BOX(P, 0.4, 0.3, 0.34, 0, 1.44, 1.72, long)
      // tai tròn nhỏ
      for (const s of [-1, 1]) BOX(P, 0.16, 0.14, 0.1, s * 0.28, 1.9, 1.14, long)
      // mặt: mũi đen, mắt nhỏ
      BOX(P, 0.16, 0.12, 0.05, 0, 1.52, 1.895, DEN)
      MAT(P, 0.2, 1.68, 1.61, 0.08, 0.1)
      // con cá vừa bắt được, ngậm ngang miệng
      BOX(P, 0.6, 0.14, 0.12, 0, 1.3, 1.8, '#5fb8e8'); MXY(P, [[0.3, 1.3], [0.46, 1.44], [0.46, 1.16]], 0.06, 1.8, '#3f8fd0')
      // đuôi cụt
      BOX(P, 0.2, 0.2, 0.14, 0, 1.2, -1.3, long)
    }),
  },
  {
    ma: 'thu-bao-tuyet', ten: 'Báo tuyết', nhom: 'vung', bac: 'huyen-thoai', cao: 1.09, dai: 1.8, rong: 3.5, vung: 'tuyet',
    ve: co(0.8, (P, o) => {
      const long = o.mau || '#dde4ec', dom = '#566078', bang = '#9fdcff'
      // bệ băng sáu cạnh + một tinh thể băng mọc sau lưng
      MXZ(P, ovan(0.95, 1.3, 6), 0.16, 0.08, '#d4f0ff')
      NON(P, 0.13, 0.6, -0.62, 0.16, -0.8, bang, 4, 0, 0.25)
      // thân NẰM phủ phục trên bệ băng
      BOX(P, 0.7, 0.5, 1.2, 0, 0.41, -0.25, long)
      // hai chân trước duỗi dài, bàn chân to trắng
      for (const s of [-1, 1]) { BOX(P, 0.2, 0.18, 0.5, s * 0.22, 0.25, 0.56, long); BOX(P, 0.24, 0.2, 0.2, s * 0.22, 0.26, 0.86, MAY) }
      // đầu
      BOX(P, 0.66, 0.54, 0.52, 0, 0.96, 0.36, long)
      // tai tròn
      for (const s of [-1, 1]) BOX(P, 0.18, 0.14, 0.1, s * 0.24, 1.29, 0.28, long)
      // mặt: mắt lam băng có con ngươi dọc, mõm trắng, mũi
      for (const s of [-1, 1]) { BOX(P, 0.12, 0.12, 0.04, s * 0.17, 1.02, 0.62, '#7fd8ff'); BOX(P, 0.045, 0.1, 0.03, s * 0.17, 1.02, 0.635, DEN) }
      BOX(P, 0.3, 0.2, 0.1, 0, 0.84, 0.65, MAY); BOX(P, 0.1, 0.06, 0.04, 0, 0.91, 0.71, '#c98b9b')
      // ba đốm sẫm trên lưng
      for (const [x, z] of [[0.17, 0], [-0.17, -0.3], [0.17, -0.6]]) BOX(P, 0.2, 0.03, 0.2, x, 0.665, z, dom)
      // hàng gai băng dọc sống lưng
      for (const z of [-0.1, -0.4, -0.7]) NON(P, 0.08, 0.28, 0, 0.66, z, bang, 4, -0.25)
      // đuôi rất dày vòng ra trước, chóp sẫm ngậm trong miệng
      THANH(P, [0.2, 0.36, -0.82], [0.6, 0.34, -0.3], 0.26, 0.26, long); THANH(P, [0.6, 0.34, -0.3], [0.58, 0.4, 0.5], 0.24, 0.24, long); THANH(P, [0.58, 0.4, 0.5], [0.12, 0.8, 0.74], 0.2, 0.2, dom)
    }),
  },
  // ── sa mạc (6) ──
  {
    ma: 'thu-than-lan', ten: 'Thằn lằn', nhom: 'vung', bac: 'thuong', cao: 0.42, dai: 1.46, rong: 2.5, vung: 'sa-mac',
    ve: co(0.55, (P, o) => {
      const da = o.mau || o.pick(['#d9a05a', '#c9b06a', '#e0885a']), dom = toi(da, 0.65)
      // thân dẹt + bụng nhạt
      BOX(P, 0.44, 0.24, 0.9, 0, 0.24, -0.1, da)
      BOX(P, 0.36, 0.05, 0.8, 0, 0.11, -0.1, '#f6e3a1')
      // ba khoang sẫm trên lưng
      for (const z of [0.2, -0.1, -0.4]) BOX(P, 0.46, 0.07, 0.12, 0, 0.33, z, dom)
      // bốn chân choãi
      for (const s of [-1, 1]) for (const sz of [0.2, -0.4]) { THANH(P, [s * 0.2, 0.22, sz], [s * 0.46, 0.16, sz + 0.1], 0.1, 0.1, da); BOX(P, 0.14, 0.14, 0.2, s * 0.5, 0.07, sz + 0.16, da) }
      // cổ + đầu ngẩng
      THANH(P, [0, 0.28, 0.3], [0, 0.44, 0.56], 0.3, 0.22, da)
      BOX(P, 0.36, 0.24, 0.4, 0, 0.5, 0.72, da)
      // mặt: mắt, lưỡi thè
      MAT(P, 0.12, 0.54, 0.93, 0.07, 0.08)
      BOX(P, 0.06, 0.02, 0.14, 0, 0.42, 0.98, LUOI)
      // hàng gai gáy
      MZY(P, [[0.54, 0.62], [0.44, 0.76], [0.36, 0.62], [0.3, 0.7], [0.24, 0.5]], 0.05, 0, dom)
      // đuôi dài cong (ba khúc)
      THANH(P, [0, 0.24, -0.5], [0.1, 0.2, -1.0], 0.26, 0.2, da); THANH(P, [0.1, 0.2, -1.0], [0.36, 0.14, -1.4], 0.18, 0.14, da); THANH(P, [0.36, 0.14, -1.4], [0.7, 0.08, -1.56], 0.1, 0.1, dom)
    }),
  },
  {
    ma: 'thu-chuot-nhay', ten: 'Chuột nhảy', nhom: 'vung', bac: 'thuong', cao: 0.7, dai: 0.88, rong: 2, vung: 'sa-mac',
    ve: co(0.45, (P, o) => {
      const long = o.mau || o.pick(['#e3c08a', '#d9b27a', '#ecd0a0'])
      // thân tròn
      BALL(P, 0.36, 0, 0.62, -0.04, long, 1, 1, 1.1)
      // hai chân sau dài gập, bàn chân rất dài
      for (const s of [-1, 1]) { THANH(P, [s * 0.2, 0.5, -0.1], [s * 0.24, 0.2, 0.06], 0.12, 0.12, long); BOX(P, 0.12, 0.08, 0.5, s * 0.24, 0.04, 0.16, KEM) }
      // hai tay tí hon
      for (const s of [-1, 1]) BOX(P, 0.07, 0.07, 0.16, s * 0.12, 0.6, 0.36, long)
      // đầu
      BOX(P, 0.46, 0.4, 0.4, 0, 0.98, 0.2, long)
      // tai to dựng (lòng tai hồng)
      for (const s of [-1, 1]) { BOX(P, 0.16, 0.4, 0.06, s * 0.17, 1.36, 0.12, long); BOX(P, 0.09, 0.28, 0.02, s * 0.17, 1.34, 0.155, HONG) }
      // mặt: mắt to, mũi, má
      MAT(P, 0.13, 1.02, 0.41, 0.1, 0.13); MA(P, 0.19, 0.9, 0.41)
      BOX(P, 0.07, 0.05, 0.04, 0, 0.92, 0.42, HONG)
      // đuôi rất dài cong lên, chóp có chùm lông đen trắng
      THANH(P, [0, 0.5, -0.36], [0, 0.3, -1.0], 0.07, 0.07, long); THANH(P, [0, 0.3, -1.0], [0, 0.8, -1.4], 0.07, 0.07, long)
      BOX(P, 0.16, 0.22, 0.16, 0, 0.9, -1.44, NAU_DEN); BOX(P, 0.12, 0.1, 0.12, 0, 1.06, -1.46, KEM)
    }),
  },
  {
    ma: 'thu-chon-dat', ten: 'Chồn đất', nhom: 'vung', bac: 'thuong', cao: 0.78, dai: 0.57, rong: 2, vung: 'sa-mac',
    ve: co(0.5, (P, o) => {
      const long = o.mau || o.pick(['#d9b88a', '#cfae80', '#e0c49a']), dam = toi(long, 0.7)
      // thân cao mảnh đứng thẳng + bụng nhạt
      BOX(P, 0.38, 0.9, 0.34, 0, 0.75, 0, long)
      BOX(P, 0.26, 0.6, 0.03, 0, 0.74, 0.175, KEM)
      // ba sọc ngang trên lưng
      for (const y of [0.5, 0.7, 0.9]) BOX(P, 0.4, 0.06, 0.04, 0, y, -0.16, dam)
      // hai chân sau
      for (const s of [-1, 1]) { BOX(P, 0.14, 0.32, 0.2, s * 0.12, 0.16, 0, long); BOX(P, 0.14, 0.06, 0.3, s * 0.12, 0.03, 0.08, dam) }
      // hai tay buông trước bụng
      for (const s of [-1, 1]) BOX(P, 0.09, 0.36, 0.1, s * 0.2, 0.86, 0.14, long)
      // đầu nhỏ + mõm nhọn
      BOX(P, 0.42, 0.36, 0.38, 0, 1.38, 0.04, long)
      BOX(P, 0.2, 0.16, 0.16, 0, 1.3, 0.3, KEM); BOX(P, 0.08, 0.06, 0.04, 0, 1.34, 0.39, DEN)
      // tai nhỏ sẫm
      for (const s of [-1, 1]) BOX(P, 0.08, 0.1, 0.1, s * 0.23, 1.42, -0.04, dam)
      // mặt: quầng mắt sẫm + mắt
      for (const s of [-1, 1]) BOX(P, 0.14, 0.16, 0.03, s * 0.11, 1.44, 0.235, dam)
      MAT(P, 0.11, 1.44, 0.25, 0.07, 0.09)
      // đuôi dài chống đất
      THANH(P, [0, 0.4, -0.16], [0, 0.03, -0.7], 0.1, 0.1, dam)
    }),
  },
  {
    ma: 'thu-cao-tai-to', ten: 'Cáo tai to', nhom: 'vung', bac: 'hiem', cao: 0.78, dai: 0.87, rong: 2, vung: 'sa-mac',
    ve: co(0.5, (P, o) => {
      const long = o.mau || o.pick(['#f0d9a8', '#ecd0a0', '#f3e0b8'])
      // thân nhỏ
      BOX(P, 0.4, 0.34, 0.6, 0, 0.42, -0.12, long)
      // bốn chân mảnh
      for (const sx of [-0.13, 0.13]) for (const sz of [0.08, -0.32]) BOX(P, 0.1, 0.26, 0.1, sx, 0.13, sz, long)
      // đầu
      BOX(P, 0.56, 0.44, 0.44, 0, 0.72, 0.3, long)
      // hai tai khổng lồ (lòng tai hồng)
      for (const s of [-1, 1]) { MXY(P, [[s * 0.06, 0.9], [s * 0.3, 0.9], [s * 0.5, 1.56], [s * 0.2, 1.4]], 0.1, 0.26, long); MXY(P, [[s * 0.12, 0.94], [s * 0.27, 0.94], [s * 0.42, 1.42], [s * 0.22, 1.32]], 0.02, 0.32, HONG) }
      // mặt: mõm nhọn, mũi, mắt to, má
      BOX(P, 0.2, 0.16, 0.14, 0, 0.62, 0.58, KEM); BOX(P, 0.08, 0.06, 0.04, 0, 0.67, 0.66, DEN)
      MAT(P, 0.15, 0.76, 0.53, 0.1, 0.13); MA(P, 0.22, 0.64, 0.53)
      // đuôi bông chóp đen
      THANH(P, [0, 0.44, -0.4], [0, 0.3, -0.9], 0.22, 0.22, long)
      BOX(P, 0.2, 0.2, 0.16, 0, 0.28, -0.98, NAU_DEN)
    }),
  },
  {
    ma: 'thu-da-dieu', ten: 'Đà điểu', nhom: 'vung', bac: 'hiem', cao: 2.18, dai: 1.42, rong: 3, vung: 'sa-mac',
    ve: co(0.75, (P) => {
      const than = '#2b2440', da = '#f0b8a8'
      // thân tròn to
      BOX(P, 0.8, 0.7, 1.0, 0, 1.5, -0.1, than)
      // hai cánh nhỏ viền lông trắng
      for (const s of [-1, 1]) { BOX(P, 0.1, 0.4, 0.7, s * 0.44, 1.5, -0.1, than); BOX(P, 0.11, 0.14, 0.5, s * 0.44, 1.26, -0.16, KEM) }
      // chùm đuôi lông trắng
      MZY(P, [[-0.56, 1.8], [-0.56, 1.3], [-0.96, 1.36], [-1.0, 1.9]], 0.5, 0, KEM)
      // hai chân dài: đùi, ống chân, bàn chân
      for (const s of [-1, 1]) { BOX(P, 0.2, 0.3, 0.24, s * 0.2, 1.06, 0, da); BOX(P, 0.09, 0.94, 0.09, s * 0.2, 0.47, 0, da); BOX(P, 0.16, 0.06, 0.34, s * 0.2, 0.03, 0.08, da) }
      // cổ dài
      THANH(P, [0, 1.7, 0.3], [0, 2.6, 0.5], 0.16, 0.16, da)
      // đầu nhỏ + chỏm lông tơ
      BOX(P, 0.3, 0.26, 0.34, 0, 2.72, 0.56, da)
      BOX(P, 0.14, 0.06, 0.14, 0, 2.88, 0.52, than)
      // mặt: mỏ dẹt, mắt to
      BOX(P, 0.2, 0.07, 0.2, 0, 2.66, 0.8, '#e0a050')
      MAT(P, 0.1, 2.78, 0.74, 0.08, 0.1)
    }),
  },
  {
    ma: 'thu-lac-da', ten: 'Lạc đà', nhom: 'vung', bac: 'su-thi', cao: 2.22, dai: 2.13, rong: 3.5, vung: 'sa-mac',
    ve: co(0.75, (P, o) => {
      const long = o.mau || o.pick(['#d9a866', '#c99a5a', '#e0b878']), dam = toi(long, 0.78)
      // thân + hai bướu
      BOX(P, 0.7, 0.7, 1.5, 0, 1.55, -0.2, long)
      BOX(P, 0.44, 0.44, 0.44, 0, 2.08, 0.14, long); BOX(P, 0.44, 0.5, 0.44, 0, 2.1, -0.5, long)
      // tấm thảm yên nhiều màu vắt giữa hai bướu
      BOX(P, 0.74, 0.5, 0.3, 0, 1.7, -0.18, '#e5484d'); BOX(P, 0.76, 0.08, 0.32, 0, 1.52, -0.18, '#ffd23f')
      // bốn chân dài, móng sậm
      for (const sx of [-0.22, 0.22]) for (const sz of [0.36, -0.76]) { BOX(P, 0.18, 1.2, 0.18, sx, 0.6, sz, long); BOX(P, 0.22, 0.12, 0.24, sx, 0.06, sz, dam) }
      // cổ cong hai khúc
      THANH(P, [0, 1.5, 0.5], [0, 1.7, 1.0], 0.36, 0.36, long); THANH(P, [0, 1.7, 1.0], [0, 2.5, 1.1], 0.32, 0.32, long)
      // đầu + mõm
      BOX(P, 0.4, 0.4, 0.6, 0, 2.66, 1.3, long)
      BOX(P, 0.3, 0.22, 0.2, 0, 2.56, 1.68, dam)
      // tai
      for (const s of [-1, 1]) BOX(P, 0.12, 0.12, 0.08, s * 0.2, 2.9, 1.06, long)
      // mặt
      MAT(P, 0.13, 2.74, 1.61, 0.08, 0.1)
      // đuôi có chùm lông
      BOX(P, 0.08, 0.6, 0.08, 0, 1.5, -0.99, long); BOX(P, 0.14, 0.2, 0.14, 0, 1.14, -0.99, dam)
    }),
  },
  // ── rừng nhiệt đới (6) ──
  {
    ma: 'thu-ech-cay', ten: 'Ếch cây', nhom: 'vung', bac: 'thuong', cao: 0.36, dai: 0.41, rong: 2, vung: 'nhiet-doi',
    ve: co(0.4, (P, o) => {
      const da = o.mau || o.pick(['#5fcf5a', '#4fc77a', '#8fd94a']), cam = '#ff8a3a'
      // thân ngồi + bụng nhạt
      BOX(P, 0.6, 0.4, 0.7, 0, 0.34, -0.06, da)
      BOX(P, 0.5, 0.06, 0.6, 0, 0.13, -0.06, '#f6f0c0')
      // đầu bẹt rộng + miệng
      BOX(P, 0.7, 0.34, 0.46, 0, 0.56, 0.36, da)
      BOX(P, 0.6, 0.05, 0.03, 0, 0.46, 0.6, toi(da, 0.6))
      // hai mắt đỏ lồi trên đỉnh đầu
      for (const s of [-1, 1]) { BOX(P, 0.22, 0.22, 0.22, s * 0.22, 0.8, 0.3, da); BOX(P, 0.14, 0.14, 0.03, s * 0.22, 0.8, 0.415, '#e5484d'); BOX(P, 0.06, 0.1, 0.03, s * 0.22, 0.8, 0.43, DEN) }
      // hai chân trước, bàn chân dẹt màu cam
      for (const s of [-1, 1]) { BOX(P, 0.12, 0.3, 0.12, s * 0.3, 0.15, 0.4, da); BOX(P, 0.22, 0.05, 0.2, s * 0.32, 0.025, 0.5, cam) }
      // hai chân sau gập to
      for (const s of [-1, 1]) { THANH(P, [s * 0.28, 0.3, -0.3], [s * 0.5, 0.14, 0], 0.18, 0.18, da); BOX(P, 0.24, 0.05, 0.26, s * 0.52, 0.025, 0.1, cam) }
      // sọc xanh lam bên hông
      for (const s of [-1, 1]) BOX(P, 0.03, 0.14, 0.4, s * 0.305, 0.36, -0.06, '#3fa9f5')
    }),
  },
  {
    ma: 'thu-khi', ten: 'Khỉ', nhom: 'vung', bac: 'thuong', cao: 0.67, dai: 0.87, rong: 2, vung: 'nhiet-doi',
    ve: co(0.6, (P, o) => {
      const long = o.mau || o.pick(['#8a5a3c', '#9a6a44', '#7a5540']), mat = '#f0cfa0'
      // thân ngồi + bụng sáng
      BOX(P, 0.5, 0.6, 0.44, 0, 0.3, 0, long)
      BOX(P, 0.3, 0.36, 0.03, 0, 0.3, 0.235, mat)
      // hai chân co phía trước
      for (const s of [-1, 1]) { BOX(P, 0.16, 0.16, 0.36, s * 0.2, 0.08, 0.26, long); BOX(P, 0.16, 0.1, 0.12, s * 0.2, 0.05, 0.48, mat) }
      // hai tay: một tay chống đất, một tay cầm quả chuối
      BOX(P, 0.12, 0.5, 0.12, -0.32, 0.3, 0.06, long)
      THANH(P, [0.3, 0.46, 0.04], [0.34, 0.56, 0.36], 0.12, 0.12, long)
      THANH(P, [0.34, 0.54, 0.4], [0.3, 0.8, 0.5], 0.08, 0.08, '#ffd23f')
      // đầu + mặt sáng
      BOX(P, 0.6, 0.5, 0.46, 0, 0.86, 0.04, long)
      BOX(P, 0.42, 0.34, 0.04, 0, 0.82, 0.28, mat)
      // hai tai to hai bên
      for (const s of [-1, 1]) BOX(P, 0.1, 0.2, 0.14, s * 0.35, 0.88, 0.02, mat)
      // mặt: mắt, mũi, má
      MAT(P, 0.12, 0.88, 0.305, 0.08, 0.1); MA(P, 0.17, 0.76, 0.305, 0.07, 0.05)
      BOX(P, 0.1, 0.05, 0.03, 0, 0.76, 0.305, toi(mat, 0.7))
      // đuôi dài cuộn
      THANH(P, [0, 0.14, -0.2], [0, 0.1, -0.7], 0.1, 0.1, long); THANH(P, [0, 0.1, -0.7], [0, 0.6, -0.86], 0.1, 0.1, long); THANH(P, [0, 0.6, -0.86], [0, 0.7, -0.56], 0.1, 0.1, long)
    }),
  },
  {
    ma: 'thu-tu-cang', ten: 'Chim tu-căng', nhom: 'vung', bac: 'hiem', cao: 0.59, dai: 0.74, rong: 2, vung: 'nhiet-doi',
    ve: co(0.5, (P) => {
      const den = '#22202e'
      // thân đen + ngực vàng nhạt
      BOX(P, 0.46, 0.6, 0.5, 0, 0.5, 0, den)
      BOX(P, 0.34, 0.36, 0.04, 0, 0.56, 0.255, '#fff3b0')
      // hai chân xanh lam
      for (const s of [-1, 1]) BOX(P, 0.07, 0.22, 0.07, s * 0.11, 0.11, 0.02, '#5a8fd0')
      // đầu
      BOX(P, 0.44, 0.4, 0.42, 0, 0.98, 0.06, den)
      // mỏ khổng lồ: sống mỏ cam, hàm dưới vàng, chóp đỏ
      BOX(P, 0.2, 0.22, 0.5, 0, 1.0, 0.5, '#ff9f1c'); BOX(P, 0.18, 0.08, 0.44, 0, 0.86, 0.47, '#ffd23f'); BOX(P, 0.19, 0.24, 0.1, 0, 0.96, 0.79, '#e5484d')
      // mặt: mắt hai bên có vành xanh
      for (const s of [-1, 1]) { BOX(P, 0.04, 0.16, 0.16, s * 0.215, 1.04, 0.12, '#5fd0e0'); BOX(P, 0.04, 0.08, 0.08, s * 0.23, 1.04, 0.12, DEN) }
      // hai cánh khép
      for (const s of [-1, 1]) BOX(P, 0.06, 0.44, 0.44, s * 0.25, 0.5, -0.04, '#33304a')
      // đuôi dài chúc xuống
      HOPX(P, 0.26, 0.06, 0.5, 0, 0.3, -0.4, den, -0.5)
    }),
  },
  {
    ma: 'thu-con-luoi', ten: 'Con lười', nhom: 'vung', bac: 'hiem', cao: 0.77, dai: 0.55, rong: 2, vung: 'nhiet-doi',
    ve: co(0.6, (P, o) => {
      const long = o.mau || o.pick(['#9a8a70', '#8f8578', '#a89478']), mat = '#f0e2c0', dam = '#5a4a3a'
      // thân ngồi tròn + ngực nhạt + mảng rêu trên lưng
      BOX(P, 0.6, 0.7, 0.5, 0, 0.35, 0, long)
      BOX(P, 0.4, 0.4, 0.03, 0, 0.36, 0.265, nhat(long, 0.3))
      BOX(P, 0.5, 0.3, 0.04, 0, 0.44, -0.27, '#8fae5a')
      // hai chân ngắn duỗi trước, vuốt sáng
      for (const s of [-1, 1]) { BOX(P, 0.18, 0.16, 0.34, s * 0.2, 0.08, 0.36, long); BOX(P, 0.14, 0.05, 0.1, s * 0.2, 0.06, 0.58, KEM) }
      // hai tay dài giơ lên, vuốt dài
      for (const s of [-1, 1]) { THANH(P, [s * 0.3, 0.56, 0.04], [s * 0.62, 1.0, 0.1], 0.16, 0.16, long); THANH(P, [s * 0.62, 1.0, 0.1], [s * 0.56, 1.26, 0.14], 0.1, 0.06, KEM) }
      // đầu tròn + mặt sáng
      BOX(P, 0.56, 0.46, 0.44, 0, 0.92, 0.06, long)
      BOX(P, 0.42, 0.34, 0.04, 0, 0.9, 0.29, mat)
      // mặt: vệt sẫm quanh mắt chếch xuống, mắt, mũi, miệng cười
      for (const s of [-1, 1]) HOPX(P, 0.18, 0.08, 0.03, s * 0.14, 0.94, 0.315, dam, 0, 0, -s * 0.5)
      MAT(P, 0.12, 0.95, 0.325, 0.06, 0.07)
      BOX(P, 0.1, 0.07, 0.04, 0, 0.86, 0.315, dam); BOX(P, 0.16, 0.03, 0.03, 0, 0.79, 0.315, dam)
    }),
  },
  {
    ma: 'thu-bao-dom', ten: 'Báo đốm', nhom: 'vung', bac: 'su-thi', cao: 1.12, dai: 2.22, rong: 3.5, vung: 'nhiet-doi',
    ve: co(0.72, (P, o) => {
      const long = o.mau || o.pick(['#f0b03a', '#e8a030', '#f3bc50'])
      // thân dài
      BOX(P, 0.62, 0.56, 1.4, 0, 0.84, -0.2, long)
      // bốn chân
      for (const sx of [-0.2, 0.2]) for (const sz of [0.3, -0.72]) BOX(P, 0.2, 0.56, 0.22, sx, 0.28, sz, long)
      // đầu
      BOX(P, 0.64, 0.52, 0.52, 0, 1.16, 0.68, long)
      // tai tròn
      for (const s of [-1, 1]) BOX(P, 0.16, 0.14, 0.1, s * 0.24, 1.48, 0.6, long)
      // mặt: mõm trắng, mũi, mắt
      BOX(P, 0.34, 0.2, 0.1, 0, 1.02, 0.97, KEM); BOX(P, 0.1, 0.07, 0.04, 0, 1.09, 1.03, DEN)
      MAT(P, 0.17, 1.24, 0.95, 0.1, 0.12)
      // đốm đen trên lưng và hai bên hông
      for (const [x, z] of [[-0.15, 0.3], [0.15, 0.08], [-0.15, -0.15], [0.15, -0.38], [-0.15, -0.6]]) BOX(P, 0.15, 0.03, 0.15, x, 1.125, z, NAU_DEN)
      for (const s of [-1, 1]) for (const z of [0.15, -0.5]) BOX(P, 0.03, 0.15, 0.15, s * 0.315, 0.9, z, NAU_DEN)
      // đuôi dài mảnh, chóp đen
      THANH(P, [0, 0.9, -0.86], [0, 0.5, -1.5], 0.14, 0.14, long); THANH(P, [0, 0.5, -1.5], [0, 0.8, -1.9], 0.14, 0.14, long)
      BOX(P, 0.16, 0.16, 0.16, 0, 0.86, -1.96, NAU_DEN)
    }),
  },
  {
    ma: 'thu-tac-ke-hoa', ten: 'Tắc kè hoa', nhom: 'vung', bac: 'huyen-thoai', cao: 0.66, dai: 1.65, rong: 2.5, vung: 'nhiet-doi',
    ve: co(0.6, (P) => {
      const M = ['#5fd068', '#3fc0b0', '#ffd23f', '#ff8a5a']
      // thân cong cao + ba dải màu
      MZY(P, [[0.5, 0.3], [0.4, 0.7], [0, 0.86], [-0.5, 0.7], [-0.7, 0.4], [-0.5, 0.22], [0.3, 0.2]], 0.36, 0, M[0])
      for (const [z, c] of [[0.2, M[2]], [-0.05, M[3]], [-0.3, M[1]]]) BOX(P, 0.38, 0.5, 0.08, 0, 0.52, z, c)
      // bốn chân kẹp
      for (const s of [-1, 1]) for (const sz of [0.3, -0.4]) BOX(P, 0.1, 0.26, 0.12, s * 0.16, 0.13, sz, M[1])
      // đầu + mào nhọn
      BOX(P, 0.36, 0.4, 0.44, 0, 0.6, 0.66, M[0])
      MZY(P, [[0.84, 0.78], [0.5, 0.78], [0.4, 1.1]], 0.2, 0, M[1])
      // hai mắt lồi như tháp nhỏ ở hai bên
      for (const s of [-1, 1]) { BOX(P, 0.1, 0.2, 0.2, s * 0.2, 0.66, 0.72, M[2]); BOX(P, 0.04, 0.09, 0.09, s * 0.26, 0.66, 0.72, DEN) }
      // lưỡi dài thè ra, đầu lưỡi tròn
      THANH(P, [0, 0.5, 0.88], [0, 0.56, 1.4], 0.05, 0.05, LUOI)
      BOX(P, 0.12, 0.12, 0.12, 0, 0.57, 1.44, '#ff5a7a')
      // gai lưng
      MZY(P, [[0.3, 0.76], [0.2, 0.92], [0.1, 0.84], [0, 1.0], [-0.12, 0.84], [-0.24, 0.92], [-0.36, 0.74]], 0.06, 0, M[1])
      // đuôi cuộn xoắn ốc, mỗi khúc một màu
      THANH(P, [0, 0.4, -0.6], [0, 0.5, -1.0], 0.16, 0.16, M[0]); THANH(P, [0, 0.5, -1.0], [0, 0.2, -1.2], 0.14, 0.14, M[1]); THANH(P, [0, 0.2, -1.2], [0, 0.1, -0.94], 0.12, 0.12, M[2]); THANH(P, [0, 0.1, -0.94], [0, 0.3, -0.86], 0.1, 0.1, M[3])
    }),
  },
  // ── thú đêm (6) ──
  {
    ma: 'thu-nhim', ten: 'Nhím', nhom: 'vung', bac: 'thuong', cao: 0.41, dai: 0.71, rong: 2, vung: 'dem',
    ve: co(0.5, (P, o) => {
      const gai = o.mau || o.pick(['#6a5240', '#5a4a44', '#7a5a3a']), mat = '#f3dcb8', nhon = nhat(gai, 0.45)
      // thân tròn phủ gai + bụng sáng
      BOX(P, 0.66, 0.5, 0.8, 0, 0.37, -0.1, gai)
      BOX(P, 0.5, 0.1, 0.7, 0, 0.12, -0.06, mat)
      // bốn chân ngắn
      for (const sx of [-0.2, 0.2]) for (const sz of [0.16, -0.34]) BOX(P, 0.12, 0.12, 0.14, sx, 0.06, sz, mat)
      // đầu + mõm nhọn, mũi đen
      BOX(P, 0.46, 0.38, 0.3, 0, 0.34, 0.42, mat)
      NON(P, 0.13, 0.14, 0, 0.3, 0.57, mat, 4, Math.PI / 2)
      BOX(P, 0.09, 0.08, 0.06, 0, 0.3, 0.71, DEN)
      // tai tròn nhỏ
      for (const s of [-1, 1]) BOX(P, 0.12, 0.12, 0.06, s * 0.2, 0.56, 0.36, mat)
      // mặt
      MAT(P, 0.12, 0.4, 0.58, 0.07, 0.09); MA(P, 0.18, 0.3, 0.58, 0.07, 0.05)
      // mười hai gai nhọn dựng khắp lưng
      for (const z of [0.14, -0.1, -0.34]) for (const x of [-0.22, 0, 0.22]) NON(P, 0.09, 0.22, x, 0.6, z, nhon, 4, -0.3)
      for (const x of [-0.18, 0, 0.18]) NON(P, 0.09, 0.2, x, 0.42, -0.5, nhon, 4, -1.2)
    }),
  },
  {
    ma: 'thu-doi', ten: 'Dơi', nhom: 'vung', bac: 'thuong', bay: true, cao: 0.65, dai: 0.35, rong: 2.5, vung: 'dem',
    ve: co(0.5, (P, o) => {
      const long = o.mau || o.pick(['#6a5a8a', '#5a5f80', '#7a5a70']), canh = toi(long, 0.7)
      // thân nhỏ + bụng nhạt
      BOX(P, 0.4, 0.44, 0.36, 0, 0.34, 0, long)
      BOX(P, 0.26, 0.26, 0.03, 0, 0.3, 0.185, nhat(long, 0.4))
      // hai chân nhỏ thả
      for (const s of [-1, 1]) BOX(P, 0.07, 0.14, 0.07, s * 0.1, 0.07, 0, canh)
      // đầu to
      BOX(P, 0.56, 0.44, 0.42, 0, 0.76, 0.04, long)
      // tai to nhọn (lòng tai hồng)
      for (const s of [-1, 1]) { MXY(P, [[s * 0.28, 0.94], [s * 0.08, 0.94], [s * 0.26, 1.3]], 0.1, 0.02, long); MXY(P, [[s * 0.24, 0.96], [s * 0.13, 0.96], [s * 0.23, 1.18]], 0.02, 0.08, HONG) }
      // mặt: mắt to, mũi, hai răng nanh
      MAT(P, 0.14, 0.8, 0.26, 0.1, 0.13)
      BOX(P, 0.08, 0.06, 0.04, 0, 0.7, 0.26, HONG)
      for (const s of [-1, 1]) BOX(P, 0.04, 0.07, 0.03, s * 0.06, 0.6, 0.26, KEM)
      // hai cánh màng xoè, mép dưới lượn sóng
      for (const s of [-1, 1]) MXY(P, [[s * 0.2, 0.56], [s * 0.7, 0.86], [s * 1.3, 0.7], [s * 1.1, 0.46], [s * 0.9, 0.56], [s * 0.66, 0.3], [s * 0.44, 0.46], [s * 0.2, 0.24]], 0.05, -0.02, canh, s * 0.3)
    }),
  },
  {
    ma: 'thu-chon-hoi', ten: 'Chồn hôi', nhom: 'vung', bac: 'thuong', cao: 0.83, dai: 0.77, rong: 2, vung: 'dem',
    ve: co(0.5, (P) => {
      const den = '#2b2836'
      // thân đen + sọc trắng dọc lưng
      BOX(P, 0.48, 0.4, 0.76, 0, 0.42, -0.12, den)
      BOX(P, 0.16, 0.03, 0.78, 0, 0.63, -0.12, KEM)
      // bốn chân
      for (const sx of [-0.15, 0.15]) for (const sz of [0.1, -0.36]) BOX(P, 0.13, 0.24, 0.13, sx, 0.12, sz, den)
      // đầu + sọc trắng trên trán
      BOX(P, 0.52, 0.42, 0.42, 0, 0.62, 0.36, den)
      BOX(P, 0.12, 0.03, 0.42, 0, 0.845, 0.36, KEM); BOX(P, 0.1, 0.3, 0.03, 0, 0.7, 0.585, KEM)
      // tai
      for (const s of [-1, 1]) BOX(P, 0.12, 0.1, 0.08, s * 0.2, 0.88, 0.3, den)
      // mặt: mắt có tròng trắng, mũi hồng
      for (const s of [-1, 1]) { BOX(P, 0.11, 0.12, 0.03, s * 0.15, 0.66, 0.585, KEM); BOX(P, 0.06, 0.08, 0.03, s * 0.15, 0.66, 0.6, DEN) }
      BOX(P, 0.09, 0.07, 0.05, 0, 0.52, 0.59, HONG)
      // đuôi bông khổng lồ vểnh cong lên lưng, chóp trắng
      THANH(P, [0, 0.5, -0.46], [0, 1.0, -0.8], 0.34, 0.3, den); THANH(P, [0, 1.0, -0.8], [0, 1.4, -0.5], 0.38, 0.32, den)
      THANH(P, [0, 1.36, -0.56], [0, 1.52, -0.18], 0.36, 0.3, KEM)
    }),
  },
  {
    ma: 'thu-gau-meo', ten: 'Gấu mèo', nhom: 'vung', bac: 'hiem', cao: 0.71, dai: 0.86, rong: 2, vung: 'dem',
    ve: co(0.55, (P, o) => {
      const long = o.mau || o.pick(['#8f8f9a', '#9a9288', '#858a96']), den = '#33303c'
      // thân
      BOX(P, 0.5, 0.44, 0.76, 0, 0.46, -0.14, long)
      // bốn chân đen
      for (const sx of [-0.16, 0.16]) for (const sz of [0.12, -0.4]) BOX(P, 0.14, 0.26, 0.14, sx, 0.13, sz, den)
      // đầu
      BOX(P, 0.62, 0.48, 0.46, 0, 0.76, 0.34, long)
      // tai tròn, lòng tai trắng
      for (const s of [-1, 1]) { BOX(P, 0.16, 0.16, 0.1, s * 0.24, 1.06, 0.28, long); BOX(P, 0.09, 0.09, 0.03, s * 0.24, 1.05, 0.335, KEM) }
      // mặt: mặt nạ đen quanh mắt, mắt, mõm trắng, mũi
      BOX(P, 0.6, 0.16, 0.03, 0, 0.8, 0.585, den)
      for (const s of [-1, 1]) { BOX(P, 0.1, 0.1, 0.03, s * 0.16, 0.8, 0.6, KEM); BOX(P, 0.05, 0.06, 0.03, s * 0.16, 0.8, 0.615, DEN) }
      BOX(P, 0.26, 0.18, 0.12, 0, 0.64, 0.6, KEM); BOX(P, 0.09, 0.07, 0.04, 0, 0.69, 0.67, DEN)
      // đuôi to dựng, khoang đen xám xen kẽ
      BOX(P, 0.24, 0.2, 0.24, 0, 0.6, -0.62, long); BOX(P, 0.26, 0.14, 0.26, 0, 0.77, -0.7, den); BOX(P, 0.26, 0.18, 0.26, 0, 0.93, -0.74, long); BOX(P, 0.24, 0.14, 0.24, 0, 1.09, -0.74, den); BOX(P, 0.2, 0.14, 0.2, 0, 1.23, -0.72, long)
    }),
  },
  {
    ma: 'thu-cu-li', ten: 'Cu li', nhom: 'vung', bac: 'hiem', cao: 0.7, dai: 0.38, rong: 2, vung: 'dem',
    ve: co(0.45, (P, o) => {
      const long = o.mau || o.pick(['#c98a4e', '#b8804a', '#d99a5a']), dam = toi(long, 0.58), mat = '#f6e6c8', tre = '#8fbf5a'
      // thân tre dựng đứng em đang ôm: hai đốt, một chiếc lá
      BOX(P, 0.16, 1.5, 0.16, 0, 0.75, -0.3, tre)
      for (const y of [0.3, 1.02]) BOX(P, 0.2, 0.05, 0.2, 0, y, -0.3, toi(tre, 0.75))
      MXY(P, [[0.08, 1.4], [0.5, 1.56], [0.3, 1.34]], 0.03, -0.3, '#6fbf5a')
      // thân tròn như cục bông
      BALL(P, 0.34, 0, 0.62, 0.02, long, 1, 1.15, 0.95)
      // hai tay, hai chân vòng ra sau ôm thân tre
      for (const s of [-1, 1]) { THANH(P, [s * 0.3, 0.8, 0], [s * 0.1, 0.9, -0.4], 0.12, 0.12, long); THANH(P, [s * 0.28, 0.46, 0], [s * 0.1, 0.4, -0.4], 0.13, 0.13, long) }
      // đầu to
      BOX(P, 0.64, 0.5, 0.46, 0, 1.14, 0.1, long)
      // tai nhỏ
      for (const s of [-1, 1]) BOX(P, 0.12, 0.12, 0.08, s * 0.3, 1.42, 0.06, dam)
      // mặt: hai quầng sẫm hình giọt nước, mắt hổ phách rất to có đốm sáng, sọc sáng giữa trán, mõm, mũi
      for (const s of [-1, 1]) {
        MXY(P, [[s * 0.05, 1.0], [s * 0.3, 1.0], [s * 0.32, 1.2], [s * 0.2, 1.33], [s * 0.06, 1.24]], 0.03, 0.335, dam)
        BOX(P, 0.17, 0.19, 0.03, s * 0.17, 1.13, 0.35, '#ffb24a'); BOX(P, 0.09, 0.12, 0.03, s * 0.17, 1.12, 0.365, DEN); BOX(P, 0.04, 0.04, 0.03, s * 0.19, 1.17, 0.38, MAY)
      }
      BOX(P, 0.05, 0.3, 0.03, 0, 1.21, 0.335, mat)
      BOX(P, 0.14, 0.1, 0.06, 0, 0.97, 0.35, mat); BOX(P, 0.07, 0.05, 0.03, 0, 0.99, 0.39, '#6b4a3a')
    }),
  },
  {
    ma: 'thu-soc-bay', ten: 'Sóc bay', nhom: 'vung', bac: 'su-thi', bay: true, cao: 0.28, dai: 1.02, rong: 2.5, vung: 'dem',
    ve: co(0.5, (P, o) => {
      const long = o.mau || o.pick(['#b98a5a', '#a88060', '#c99866'])
      const mang = [[-0.8, 0.4], [-0.2, 0.3], [0.2, 0.3], [0.8, 0.4], [0.7, -0.5], [0.2, -0.36], [-0.2, -0.36], [-0.7, -0.5]]
      // thân dẹt
      BOX(P, 0.36, 0.22, 0.8, 0, 0.11, -0.06, long)
      // màng lượn căng giữa bốn chân: mặt dưới sáng, mặt trên màu lông
      MXZ(P, mang, 0.05, 0.08, '#f3e3c8')
      MXZ(P, mang, 0.03, 0.12, toi(long, 0.9))
      // bốn bàn chân ở bốn góc màng
      for (const [x, z] of [[-0.8, 0.42], [0.8, 0.42], [-0.7, -0.5], [0.7, -0.5]]) BOX(P, 0.14, 0.1, 0.16, x, 0.09, z, toi(long, 0.7))
      // đầu
      BOX(P, 0.5, 0.4, 0.4, 0, 0.22, 0.52, long)
      // tai
      for (const s of [-1, 1]) BOX(P, 0.12, 0.14, 0.08, s * 0.18, 0.48, 0.44, long)
      // mặt: mắt rất to, mũi, má
      MAT(P, 0.13, 0.26, 0.73, 0.11, 0.14); MA(P, 0.2, 0.14, 0.73, 0.07, 0.05)
      BOX(P, 0.07, 0.05, 0.04, 0, 0.14, 0.73, HONG)
      // đuôi dẹt dài làm bánh lái
      MXZ(P, [[-0.1, -0.44], [0.1, -0.44], [0.2, -0.9], [0.14, -1.3], [-0.14, -1.3], [-0.2, -0.9]], 0.08, 0.12, toi(long, 0.8))
    }),
  },
]

// ═════════ 10. TRỨNG THEO BẬC (4) — nhom 'trung'; cùng họ hình với th-trung-ap-thu của kho thưởng: trứng tiện tròn tám múi, có đai, nằm trên ổ ═════════
const G8 = Math.PI / 8 // xoay để một múi phẳng quay về phía trước
const quay = (pts, a) => pts.map(([x, z]) => [x * Math.cos(a) + z * Math.sin(a), -x * Math.sin(a) + z * Math.cos(a)])
const TRUNG = [
  {
    ma: 'trung-thuong', ten: 'Trứng thường', nhom: 'trung', bac: 'thuong', cao: 0.6, dai: 0.8, rong: 2,
    ve: co(0.85, (P, o) => {
      const vo = o.mau || o.pick(['#f6ecd2', '#f0dcc0', '#e6e8d6']), dom = toi(vo, 0.62)
      // ổ rơm: vành ổ + lòng ổ + ba cọng rơm chìa ra
      CYL(P, 0.4, 0.3, 0.14, 0, 0.07, 0, '#c9a05a', 8)
      CYL(P, 0.3, 0.3, 0.02, 0, 0.145, 0, '#e8c57c', 8)
      THANH(P, [0.2, 0.1, 0.2], [0.52, 0.2, 0.3], 0.04, 0.04, '#e8c57c'); THANH(P, [-0.26, 0.1, 0.1], [-0.54, 0.22, -0.02], 0.04, 0.04, '#e8c57c'); THANH(P, [0.05, 0.1, -0.26], [0.2, 0.2, -0.52], 0.04, 0.04, '#e8c57c')
      // quả trứng tròn trịa + đai nhạt
      TIEN(P, [[0, 0.1], [0.17, 0.13], [0.26, 0.27], [0.27, 0.36]], 8, 0, 0, 0, vo, G8)
      TIEN(P, [[0.27, 0.36], [0.27, 0.43]], 8, 0, 0, 0, nhat(vo, 0.6), G8)
      TIEN(P, [[0.27, 0.43], [0.22, 0.58], [0.11, 0.68], [0, 0.71]], 8, 0, 0, 0, vo, G8)
      // năm đốm nâu
      for (const [x, y, z, r] of [[0.07, 0.28, 0.23, 0.045], [-0.1, 0.52, 0.2, 0.05], [0.12, 0.56, 0.17, 0.035], [-0.2, 0.3, 0.14, 0.04], [0.21, 0.4, 0.13, 0.04]]) NGOC(P, r, x, y, z, dom)
    }),
  },
  {
    ma: 'trung-hiem', ten: 'Trứng hiếm', nhom: 'trung', bac: 'hiem', cao: 0.93, dai: 0.75, rong: 2.5,
    ve: co(0.8, (P, o) => {
      const vo = o.mau || o.pick(['#6fc3f0', '#7fd6c0', '#8fb8f5']), la = '#5fbf6a'
      // ổ lá: bốn chiếc lá xoè bốn phía + ụ rêu
      for (let k = 0; k < 4; k++) MXZ(P, quay([[0, 0.1], [0.2, 0.32], [0.12, 0.54], [0, 0.66], [-0.12, 0.54], [-0.2, 0.32]], k * Math.PI / 2 + Math.PI / 4), 0.05, 0.025, k % 2 ? la : toi(la, 0.85))
      CYL(P, 0.26, 0.34, 0.1, 0, 0.05, 0, '#8fae5a', 8)
      // quả trứng hình giọt nước, bầu ở dưới + đai trắng
      TIEN(P, [[0, 0.08], [0.22, 0.12], [0.33, 0.28], [0.34, 0.4]], 8, 0, 0, 0, vo, G8)
      TIEN(P, [[0.34, 0.4], [0.32, 0.5]], 8, 0, 0, 0, KEM, G8)
      TIEN(P, [[0.32, 0.5], [0.22, 0.74], [0.1, 0.88], [0, 0.92]], 8, 0, 0, 0, vo, G8)
      // bốn răng cưa trắng mọc lên từ đai
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; NON(P, 0.08, 0.16, Math.sin(a) * 0.26, 0.5, Math.cos(a) * 0.26, KEM) }
      // mầm cây hai lá trên đỉnh
      BOX(P, 0.04, 0.16, 0.04, 0, 0.98, 0, la)
      for (const s of [-1, 1]) MXY(P, [[0, 1.04], [s * 0.1, 1.16], [s * 0.26, 1.14], [s * 0.14, 1.02]], 0.04, 0, la)
    }),
  },
  {
    ma: 'trung-su-thi', ten: 'Trứng sử thi', nhom: 'trung', bac: 'su-thi', cao: 1.03, dai: 0.64, rong: 2.5,
    ve: co(0.78, (P) => {
      const tim = '#9b6bf0', sang = '#c9a8ff', vang = '#ffd23f', ngoc = '#5fe0f0'
      // bệ đá + ba cụm tinh thể mọc quanh
      { const g = new THREE.CylinderGeometry(0.34, 0.42, 0.14, 8); g.rotateY(G8); g.translate(0, 0.07, 0); THEM(P, g, '#8d93a6') }
      for (const [a, h] of [[0.6, 0.3], [2.6, 0.24], [4.4, 0.34]]) NON(P, 0.08, h, Math.sin(a) * 0.36, 0.1, Math.cos(a) * 0.36, sang, 4, Math.cos(a) * 0.5, -Math.sin(a) * 0.5)
      // quả trứng pha lê góc cạnh: đáy nhọn, vai gãy, chóp nhọn + đai vàng
      TIEN(P, [[0, 0.12], [0.3, 0.42]], 8, 0, 0, 0, tim, G8)
      TIEN(P, [[0.3, 0.42], [0.31, 0.52]], 8, 0, 0, 0, vang, G8)
      TIEN(P, [[0.31, 0.52], [0.28, 0.7], [0.14, 0.96], [0, 1.04]], 8, 0, 0, 0, sang, G8)
      // bốn viên ngọc đính trên đai
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; NGOC(P, 0.07, Math.sin(a) * 0.29, 0.47, Math.cos(a) * 0.29, ngoc) }
      // bốn lưỡi pha lê chĩa xiên lên từ vai trứng
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; NON(P, 0.07, 0.3, Math.sin(a) * 0.24, 0.62, Math.cos(a) * 0.24, tim, 4, Math.cos(a) * 0.8, -Math.sin(a) * 0.8) }
      // viên pha lê lơ lửng trên chóp
      NGOC(P, 0.08, 0, 1.2, 0, ngoc, 1, 1.5, 1)
    }),
  },
  {
    ma: 'trung-huyen-thoai', ten: 'Trứng huyền thoại', nhom: 'trung', bac: 'huyen-thoai', cao: 1.1, dai: 0.5, rong: 3,
    ve: co(0.75, (P) => {
      const vang = '#ffc83d', dam = '#e09a1a', vo = '#fff3d6', lua = '#ff8a3a'
      // đài vàng: chân đế, thân thắt, miệng loe đỡ trứng
      TIEN(P, [[0.3, 0], [0.1, 0.1], [0.1, 0.22], [0.31, 0.4]], 8, 0, 0, 0, vang, G8)
      // quả trứng ngà + đai vàng
      TIEN(P, [[0.24, 0.36], [0.34, 0.56], [0.34, 0.7]], 8, 0, 0, 0, vo, G8)
      TIEN(P, [[0.34, 0.7], [0.32, 0.8]], 8, 0, 0, 0, dam, G8)
      TIEN(P, [[0.32, 0.8], [0.22, 1.02], [0.1, 1.16], [0, 1.2]], 8, 0, 0, 0, vo, G8)
      // ngôi sao vàng ở mặt trước
      MXY(P, Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, r = i % 2 ? 0.06 : 0.14; return [Math.sin(a) * r, 0.58 + Math.cos(a) * r] }), 0.04, 0.33, vang)
      // đôi cánh nhỏ hai bên
      for (const s of [-1, 1]) MXY(P, [[s * 0.28, 0.66], [s * 0.5, 0.96], [s * 0.86, 1.1], [s * 0.7, 0.86], [s * 0.78, 0.7], [s * 0.56, 0.62]], 0.05, -0.04, KEM, s * 0.3)
      // ngọn lửa ba lưỡi trên chóp
      NON(P, 0.09, 0.3, 0, 1.16, 0, lua); NON(P, 0.06, 0.2, -0.1, 1.12, 0, vang, 4, 0, 0.5); NON(P, 0.06, 0.2, 0.1, 1.12, 0, vang, 4, 0, -0.5)
      // hai tia lấp lánh bay quanh
      NGOC(P, 0.06, 0.46, 1.3, 0.1, vang, 1, 1.6, 0.4); NGOC(P, 0.05, -0.42, 0.34, 0.2, vang, 1, 1.6, 0.4)
    }),
  },
]

// ═════════ 11. CHIM ĐỢT 5 (14) — nhom 'chim'; lấp vườn chim: chỗ đậu vừa con dài 0,7–1,0, chỗ bay vừa sải 2,0, hồ nhỏ vừa con dài 0,7, bãi đất vừa con dài 1,5 ═════════
const CHIM_2 = [
  {
    ma: 'thu-vet-duoi-dai', ten: 'Vẹt đuôi dài', nhom: 'chim', bac: 'hiem', cao: 0.77, dai: 0.76, rong: 2,
    ve: co(0.58, (P, o) => {
      const [than, vach, chop] = o.pick([['#e5484d', '#ffcf3d', '#2f7fe0'], ['#2f8fe0', '#ffcf3d', '#1f5fb0'], ['#2fae6a', '#ffcf3d', '#e5484d']])
      const long = o.mau || than, dam = toi(long, 0.8)
      // thân đứng thẳng
      BOX(P, 0.5, 0.7, 0.46, 0, 0.55, 0, long)
      // hai chân + bàn chân bám
      for (const s of [-1, 1]) { BOX(P, 0.08, 0.22, 0.08, s * 0.12, 0.11, 0.02, '#6b6470'); BOX(P, 0.18, 0.05, 0.26, s * 0.12, 0.025, 0.06, '#6b6470') }
      // đầu
      BOX(P, 0.5, 0.44, 0.46, 0, 1.1, 0.08, long)
      // mặt: mảng da trắng quanh mắt, mỏ trên khoằm, mỏ dưới đen
      BOX(P, 0.42, 0.24, 0.04, 0, 1.13, 0.31, KEM)
      MAT(P, 0.13, 1.15, 0.325, 0.08, 0.1)
      BOX(P, 0.2, 0.16, 0.16, 0, 1.03, 0.37, '#f3ead2'); NON(P, 0.11, 0.2, 0, 0.97, 0.42, '#f3ead2', 4, Math.PI)
      BOX(P, 0.14, 0.07, 0.1, 0, 0.92, 0.33, DEN)
      // hai cánh khép ba màu
      for (const s of [-1, 1]) { BOX(P, 0.08, 0.5, 0.4, s * 0.29, 0.58, -0.04, dam); BOX(P, 0.09, 0.12, 0.36, s * 0.29, 0.62, -0.04, vach); BOX(P, 0.09, 0.2, 0.3, s * 0.29, 0.38, -0.1, chop) }
      // đuôi rất dài chấm đất
      THANH(P, [0, 0.4, -0.2], [0, 0.06, -0.8], 0.2, 0.08, long)
      for (const s of [-1, 1]) THANH(P, [s * 0.08, 0.38, -0.2], [s * 0.15, 0.05, -0.68], 0.1, 0.06, chop)
    }),
  },
  {
    ma: 'thu-chim-sao', ten: 'Chim sáo', nhom: 'chim', bac: 'thuong', cao: 0.54, dai: 0.67, rong: 2,
    ve: co(0.5, (P, o) => {
      const long = o.mau || o.pick(['#3a3040', '#4a3a36', '#2f3448']), dam = toi(long, 0.75), vang = '#ffc23d'
      // thân thon + ngực
      BOX(P, 0.4, 0.38, 0.62, 0, 0.42, -0.04, long)
      BOX(P, 0.34, 0.3, 0.14, 0, 0.44, 0.3, nhat(long, 0.12))
      // hai chân vàng
      for (const s of [-1, 1]) { BOX(P, 0.06, 0.24, 0.06, s * 0.1, 0.12, 0.02, vang); BOX(P, 0.14, 0.04, 0.2, s * 0.1, 0.02, 0.07, vang) }
      // đầu
      BOX(P, 0.4, 0.36, 0.4, 0, 0.78, 0.26, dam)
      // túm lông dựng ở trán
      MZY(P, [[0.46, 0.92], [0.34, 1.08], [0.2, 0.94]], 0.12, 0, dam)
      // mặt: mảng da vàng quanh mắt, mỏ vàng
      BOX(P, 0.34, 0.14, 0.03, 0, 0.82, 0.465, vang)
      MAT(P, 0.11, 0.82, 0.475, 0.07, 0.09)
      NON(P, 0.07, 0.2, 0, 0.71, 0.46, CAM, 4, Math.PI / 2)
      // hai cánh khép có ô trắng
      for (const s of [-1, 1]) { BOX(P, 0.06, 0.26, 0.5, s * 0.22, 0.46, -0.08, dam); BOX(P, 0.07, 0.1, 0.2, s * 0.22, 0.44, 0, KEM) }
      // đuôi chóp trắng
      HOPX(P, 0.26, 0.06, 0.34, 0, 0.4, -0.48, dam, -0.15); HOPX(P, 0.27, 0.065, 0.1, 0, 0.378, -0.62, KEM, -0.15)
    }),
  },
  {
    ma: 'thu-chao-mao', ten: 'Chào mào', nhom: 'chim', bac: 'thuong', cao: 0.68, dai: 0.61, rong: 2,
    ve: co(0.5, (P, o) => {
      const nau = o.mau || o.pick(['#8a6a4a', '#7a6658', '#96744a']), dam = toi(nau, 0.75), den = '#2b2430', doo = '#e5484d', bung = '#f3ead8'
      // thân: bụng trắng, lưng nâu
      BOX(P, 0.42, 0.46, 0.5, 0, 0.45, -0.02, bung)
      BOX(P, 0.44, 0.47, 0.3, 0, 0.455, -0.13, nau)
      BOX(P, 0.3, 0.05, 0.03, 0, 0.6, 0.24, den)                                           // vòng cổ đen
      // hai chân
      for (const s of [-1, 1]) { BOX(P, 0.05, 0.22, 0.05, s * 0.1, 0.11, 0, '#6b5a4a'); BOX(P, 0.12, 0.03, 0.16, s * 0.1, 0.015, 0.04, '#6b5a4a') }
      // đầu đen
      BOX(P, 0.42, 0.36, 0.4, 0, 0.84, 0.1, den)
      // mào nhọn dựng cao
      MZY(P, [[0.2, 1.0], [0.08, 1.36], [-0.1, 1.0]], 0.14, 0, den)
      // mặt: má trắng, đốm đỏ dưới mắt, mỏ đen
      BOX(P, 0.36, 0.26, 0.03, 0, 0.8, 0.305, KEM)
      MAT(P, 0.11, 0.86, 0.315, 0.07, 0.09)
      for (const s of [-1, 1]) BOX(P, 0.09, 0.06, 0.03, s * 0.13, 0.76, 0.32, doo)
      NON(P, 0.055, 0.14, 0, 0.8, 0.31, den, 4, Math.PI / 2)
      // hai cánh khép
      for (const s of [-1, 1]) BOX(P, 0.06, 0.34, 0.4, s * 0.23, 0.46, -0.08, dam)
      // đuôi dài chóp trắng, lông đỏ dưới gốc đuôi
      HOPX(P, 0.2, 0.06, 0.5, 0, 0.34, -0.5, dam, -0.25); HOPX(P, 0.21, 0.065, 0.1, 0, 0.285, -0.71, KEM, -0.25)
      BOX(P, 0.2, 0.1, 0.16, 0, 0.24, -0.26, doo)
    }),
  },
  {
    ma: 'thu-boi-ca', ten: 'Chim bói cá', nhom: 'chim', bac: 'hiem', cao: 0.54, dai: 0.64, rong: 2,
    ve: co(0.5, (P, o) => {
      const lam = o.mau || o.pick(['#2f8fd0', '#1fa0b8', '#3a78d8']), dam = toi(lam, 0.75), ngoc = '#7fe0e8', cam = '#ff9a3d'
      // thân: bụng cam, lưng lam
      BOX(P, 0.46, 0.44, 0.46, 0, 0.42, -0.04, cam)
      BOX(P, 0.48, 0.3, 0.3, 0, 0.52, -0.14, lam)
      // hai chân đỏ ngắn
      for (const s of [-1, 1]) { BOX(P, 0.06, 0.2, 0.06, s * 0.11, 0.1, 0.02, '#e5584d'); BOX(P, 0.14, 0.04, 0.18, s * 0.11, 0.02, 0.06, '#e5584d') }
      // đầu to, hai vệt đốm sáng trên đỉnh
      BOX(P, 0.52, 0.42, 0.48, 0, 0.84, 0.1, lam)
      BOX(P, 0.3, 0.03, 0.1, 0, 1.06, 0.14, ngoc); BOX(P, 0.2, 0.03, 0.08, 0, 1.06, -0.04, ngoc)
      // mặt: má cam, cổ trắng, mỏ dài
      BOX(P, 0.44, 0.1, 0.03, 0, 0.78, 0.345, cam); BOX(P, 0.3, 0.1, 0.03, 0, 0.68, 0.345, KEM)
      MAT(P, 0.15, 0.92, 0.345, 0.08, 0.1)
      NON(P, 0.08, 0.46, 0, 0.82, 0.34, '#3b3440', 4, Math.PI / 2)
      // con cá nhỏ ngậm ngang mỏ
      BOX(P, 0.26, 0.08, 0.06, 0, 0.82, 0.62, '#c9d6e0'); MXY(P, [[0.13, 0.82], [0.23, 0.9], [0.23, 0.74]], 0.04, 0.62, '#c9d6e0')
      // hai cánh khép có vạch ngọc
      for (const s of [-1, 1]) { BOX(P, 0.07, 0.3, 0.4, s * 0.25, 0.46, -0.08, dam); BOX(P, 0.08, 0.06, 0.3, s * 0.25, 0.5, -0.08, ngoc) }
      // đuôi ngắn
      HOPX(P, 0.22, 0.06, 0.22, 0, 0.34, -0.36, dam, -0.2)
    }),
  },
  {
    ma: 'thu-chim-ruoi', ten: 'Chim ruồi', nhom: 'chim', bac: 'hiem', bay: true, cao: 0.48, dai: 0.58, rong: 2,
    ve: co(0.4, (P, o) => {
      const xanh = o.mau || o.pick(['#1fb37a', '#18a5a0', '#5fbf3a']), dam = toi(xanh, 0.72), hong = o.pick(['#e0306a', '#b04ae0', '#ff7a2f'])
      // thân chếch: đầu ngẩng, đuôi chúi
      HOPX(P, 0.34, 0.36, 0.6, 0, 0.5, 0, xanh, -0.6)
      HOPX(P, 0.28, 0.06, 0.5, 0, 0.36, 0.1, '#eef2e0', -0.6)
      // hai chân tí hon co dưới bụng
      for (const s of [-1, 1]) BOX(P, 0.04, 0.1, 0.04, s * 0.07, 0.3, 0.06, DEN)
      // đầu
      BOX(P, 0.36, 0.34, 0.36, 0, 0.84, 0.3, xanh)
      // yếm họng óng ánh
      BOX(P, 0.3, 0.14, 0.04, 0, 0.72, 0.49, hong); HOPX(P, 0.26, 0.12, 0.18, 0, 0.62, 0.36, hong, -0.6)
      // mặt + mỏ kim rất dài
      MAT(P, 0.11, 0.88, 0.485, 0.07, 0.09)
      NON(P, 0.04, 0.5, 0, 0.82, 0.48, DEN, 4, Math.PI / 2)
      // hai cánh giương chữ V (đang vỗ đứng yên một chỗ), hai lớp lông
      for (const s of [-1, 1]) {
        CANH(P, [[s * 0.14, 0.14], [s * 0.74, 0], [s * 0.7, -0.14], [s * 0.14, -0.12]], 0.04, 0.62, dam, s * 0.8)
        CANH(P, [[s * 0.3, 0.1], [s * 0.82, -0.04], [s * 0.74, -0.2], [s * 0.3, -0.14]], 0.03, 0.6, nhat(xanh, 0.5), s * 0.8)
      }
      // đuôi xoè chúi xuống
      HOPX(P, 0.3, 0.05, 0.34, 0, 0.16, -0.36, dam, -1.0)
    }),
  },
  {
    ma: 'thu-bo-nong', ten: 'Bồ nông', nhom: 'chim', bac: 'hiem', cao: 0.99, dai: 1.14, rong: 2.5,
    ve: co(0.56, (P) => {
      const bong = '#efe6d0', vang = '#ffc23d', tui = '#ffab5e'
      // thân bầu
      BOX(P, 0.7, 0.6, 0.9, 0, 0.6, -0.1, KEM)
      // hai chân ngắn + bàn chân màng
      for (const s of [-1, 1]) { BOX(P, 0.1, 0.3, 0.1, s * 0.18, 0.15, 0, CAM); BOX(P, 0.26, 0.04, 0.3, s * 0.18, 0.02, 0.1, CAM) }
      // cổ
      THANH(P, [0, 0.8, 0.3], [0, 1.3, 0.42], 0.24, 0.24, KEM)
      // đầu + chỏm lông gáy
      BOX(P, 0.4, 0.36, 0.42, 0, 1.42, 0.42, KEM)
      MZY(P, [[0.3, 1.58], [0.12, 1.76], [0.2, 1.58]], 0.1, 0, bong)
      // mỏ trên dài, móc ở đầu mỏ, túi mỏ trĩu xuống
      BOX(P, 0.2, 0.08, 0.6, 0, 1.36, 0.92, vang); BOX(P, 0.12, 0.1, 0.06, 0, 1.33, 1.23, CAM)
      MZY(P, [[0.64, 1.32], [1.2, 1.32], [1.0, 1.02], [0.72, 0.96]], 0.18, 0, tui)
      // mặt
      MAT(P, 0.13, 1.48, 0.635, 0.08, 0.1)
      // hai cánh khép, chóp cánh đen
      for (const s of [-1, 1]) { BOX(P, 0.08, 0.4, 0.7, s * 0.36, 0.64, -0.14, bong); BOX(P, 0.09, 0.2, 0.26, s * 0.36, 0.52, -0.44, '#3b3440') }
      // đuôi ngắn
      MZY(P, [[-0.55, 0.86], [-0.55, 0.56], [-0.78, 0.7]], 0.4, 0, bong)
    }),
  },
  {
    ma: 'thu-seu-dau-do', ten: 'Sếu đầu đỏ', nhom: 'chim', bac: 'su-thi', cao: 1.62, dai: 1.12, rong: 2.5,
    ve: co(0.66, (P) => {
      const xam = '#b8c0c8', sang = '#d5dbe0', den = '#3b3f4a', doo = '#d8323c', chan = '#d98a8a'
      // hai chân rất dài + bàn chân
      for (const s of [-1, 1]) { BOX(P, 0.05, 0.9, 0.05, s * 0.1, 0.45, 0, chan); BOX(P, 0.12, 0.03, 0.24, s * 0.1, 0.015, 0.07, chan) }
      // thân
      BOX(P, 0.42, 0.4, 0.74, 0, 1.08, -0.06, xam)
      // chùm lông đuôi rũ
      MZY(P, [[-0.3, 1.3], [-0.62, 1.22], [-0.8, 0.86], [-0.56, 0.92], [-0.4, 1.0]], 0.3, 0, sang)
      // hai cánh nâng nửa chừng (đang múa), chóp cánh sẫm
      for (const s of [-1, 1]) {
        CANH(P, [[s * 0.2, 0.26], [s * 0.86, 0.16], [s * 0.94, -0.1], [s * 0.6, -0.3], [s * 0.2, -0.3]], 0.06, 1.2, xam, s * 0.5)
        CANH(P, [[s * 0.74, 0.18], [s * 1.0, 0.08], [s * 1.04, -0.14], [s * 0.78, -0.24]], 0.07, 1.2, den, s * 0.5)
      }
      // cổ dài: khúc dưới xám, khúc trên đỏ
      THANH(P, [0, 1.2, 0.24], [0, 1.75, 0.42], 0.13, 0.13, xam); THANH(P, [0, 1.75, 0.42], [0, 2.2, 0.36], 0.12, 0.12, doo)
      // đầu đỏ, chỏm xám nhạt
      BOX(P, 0.24, 0.22, 0.3, 0, 2.3, 0.4, doo); BOX(P, 0.2, 0.05, 0.2, 0, 2.43, 0.38, sang)
      // mặt + mỏ
      MAT(P, 0.08, 2.33, 0.555, 0.055, 0.07)
      NON(P, 0.06, 0.36, 0, 2.28, 0.54, '#8a8f7a', 4, Math.PI / 2)
    }),
  },
  {
    ma: 'thu-qua', ten: 'Quạ', nhom: 'chim', bac: 'thuong', cao: 0.57, dai: 0.76, rong: 2,
    ve: co(0.5, (P, o) => {
      const den = o.mau || '#2a2a3c', den2 = nhat(den, 0.1), anh = o.pick(['#4a5a9a', '#5a4a9a', '#3a6a8a'])
      // thân + lông ngực xù
      BOX(P, 0.46, 0.42, 0.66, 0, 0.46, -0.06, den)
      MZY(P, [[0.27, 0.62], [0.4, 0.5], [0.3, 0.44], [0.38, 0.34], [0.27, 0.3]], 0.3, 0, den2)
      // hai chân
      for (const s of [-1, 1]) { BOX(P, 0.06, 0.26, 0.06, s * 0.11, 0.13, 0, '#4a4a55'); BOX(P, 0.16, 0.04, 0.24, s * 0.11, 0.02, 0.06, '#4a4a55') }
      // đầu + lông gáy dựng
      BOX(P, 0.42, 0.38, 0.42, 0, 0.84, 0.22, den)
      MZY(P, [[0.2, 1.03], [0.08, 1.14], [0, 1.03], [-0.1, 1.1], [-0.14, 0.96]], 0.2, 0, den2)
      // mặt: mắt có tròng sáng (lông đen), mỏ dày
      for (const s of [-1, 1]) { BOX(P, 0.13, 0.15, 0.03, s * 0.12, 0.9, 0.435, '#dfe6f2'); BOX(P, 0.07, 0.09, 0.03, s * 0.11, 0.89, 0.45, DEN) }
      NON(P, 0.1, 0.34, 0, 0.78, 0.43, '#15151f', 4, Math.PI / 2)
      // viên ngọc lấp lánh ngậm ở đầu mỏ
      NGOC(P, 0.08, 0, 0.76, 0.76, '#6fe0ff')
      // hai cánh khép ánh lam
      for (const s of [-1, 1]) { BOX(P, 0.07, 0.3, 0.56, s * 0.25, 0.5, -0.1, den2); BOX(P, 0.08, 0.06, 0.4, s * 0.25, 0.56, -0.1, anh) }
      // đuôi
      HOPX(P, 0.3, 0.06, 0.34, 0, 0.4, -0.5, den2, -0.15)
    }),
  },
  {
    ma: 'thu-ga-loi', ten: 'Gà lôi', nhom: 'chim', bac: 'su-thi', cao: 0.88, dai: 1.38, rong: 2.5,
    ve: co(0.58, (P) => {
      const doo = '#d8432f', vang = '#ffd23f', cam = '#ff9a3d', lam = '#2f5fb0', duoi = '#c9963a', soc = '#5a3a20'
      // thân đỏ, lưng vàng
      BOX(P, 0.44, 0.44, 0.7, 0, 0.6, 0, doo)
      BOX(P, 0.36, 0.06, 0.4, 0, 0.84, -0.1, vang)
      // hai chân
      for (const s of [-1, 1]) { BOX(P, 0.06, 0.4, 0.06, s * 0.12, 0.2, 0, '#d9b45a'); BOX(P, 0.16, 0.04, 0.26, s * 0.12, 0.02, 0.08, '#d9b45a') }
      // khăn cổ cam có sọc đen
      BOX(P, 0.34, 0.3, 0.3, 0, 0.94, 0.3, cam)
      BOX(P, 0.36, 0.05, 0.32, 0, 0.94, 0.3, DEN)
      // đầu + mào vàng vuốt ra sau
      BOX(P, 0.32, 0.28, 0.34, 0, 1.22, 0.36, '#f2b04a')
      MZY(P, [[0.52, 1.36], [0.2, 1.52], [-0.24, 1.3], [-0.06, 1.2], [0.2, 1.36]], 0.3, 0, vang)
      // mặt + mỏ
      MAT(P, 0.1, 1.24, 0.535, 0.07, 0.09)
      NON(P, 0.06, 0.14, 0, 1.16, 0.53, '#e8dcc0', 4, Math.PI / 2)
      // hai cánh lam
      for (const s of [-1, 1]) BOX(P, 0.07, 0.3, 0.5, s * 0.24, 0.62, -0.04, lam)
      // đuôi rất dài vồng lên rồi rũ, có ba khoang sẫm
      THANH(P, [0, 0.7, -0.3], [0, 0.9, -1.0], 0.2, 0.06, duoi); THANH(P, [0, 0.9, -1.0], [0, 0.5, -1.7], 0.16, 0.06, duoi)
      THANH(P, [0, 0.77, -0.545], [0, 0.8, -0.65], 0.21, 0.07, soc); THANH(P, [0, 0.85, -0.825], [0, 0.88, -0.93], 0.21, 0.07, soc); THANH(P, [0, 0.74, -1.28], [0, 0.68, -1.385], 0.17, 0.07, soc)
      // hai lông đuôi bên ngắn
      for (const s of [-1, 1]) THANH(P, [s * 0.1, 0.66, -0.3], [s * 0.22, 0.6, -0.9], 0.12, 0.05, toi(doo, 0.75))
    }),
  },
  {
    ma: 'thu-chim-cut', ten: 'Chim cút', nhom: 'chim', bac: 'thuong', cao: 0.46, dai: 0.4, rong: 2,
    ve: co(0.42, (P, o) => {
      const nau = o.mau || o.pick(['#a07a52', '#8f7a66', '#b08a5a']), dam = toi(nau, 0.7), xam = '#7d8194', bung = '#f0e2c0'
      // thân tròn lùn (ba tầng bo góc) + bụng kem lốm đốm
      BOX(P, 0.56, 0.3, 0.62, 0, 0.36, -0.04, nau)
      BOX(P, 0.44, 0.1, 0.5, 0, 0.17, -0.04, nau); BOX(P, 0.44, 0.1, 0.5, 0, 0.55, -0.06, nau)
      BOX(P, 0.3, 0.26, 0.04, 0, 0.34, 0.275, bung)
      for (const [x, y] of [[-0.07, 0.4], [0.07, 0.34], [-0.05, 0.27]]) BOX(P, 0.07, 0.04, 0.03, x, y, 0.3, dam)
      // hai chân rất ngắn
      for (const s of [-1, 1]) { BOX(P, 0.05, 0.12, 0.05, s * 0.12, 0.06, 0.04, '#c98b5e'); BOX(P, 0.12, 0.03, 0.16, s * 0.12, 0.015, 0.08, '#c98b5e') }
      // đầu nhỏ
      BOX(P, 0.38, 0.3, 0.34, 0, 0.74, 0.18, xam)
      // chỏm lông dấu phẩy cong ra trước
      THANH(P, [0, 0.88, 0.22], [0, 1.02, 0.32], 0.045, 0.045, DEN); BOX(P, 0.08, 0.09, 0.11, 0, 1.04, 0.38, DEN)
      // mặt: vệt mày trắng, mắt, má, mỏ
      BOX(P, 0.34, 0.04, 0.03, 0, 0.85, 0.355, KEM)
      MAT(P, 0.1, 0.77, 0.355, 0.07, 0.09); MA(P, 0.15, 0.68, 0.355, 0.06, 0.04)
      NON(P, 0.05, 0.1, 0, 0.69, 0.35, '#e8d6a8', 4, Math.PI / 2)
      // hai cánh khép có vệt sáng
      for (const s of [-1, 1]) { BOX(P, 0.06, 0.24, 0.4, s * 0.3, 0.38, -0.08, dam); BOX(P, 0.07, 0.035, 0.24, s * 0.3, 0.42, -0.08, bung) }
      // đuôi cụt
      MZY(P, [[-0.34, 0.5], [-0.34, 0.28], [-0.5, 0.36]], 0.3, 0, dam)
    }),
  },
  {
    ma: 'thu-vit-troi', ten: 'Vịt trời', nhom: 'chim', bac: 'thuong', cao: 0.44, dai: 0.68, rong: 2,
    ve: co(0.45, (P, o) => {
      const luc = o.mau || o.pick(['#2aa06a', '#2a8fa0', '#3a9a4a']), xam = '#c9c2b4', dam = '#9a9284', nau = '#8a4a2f', den = '#3b3440'
      // thân nổi trên mặt nước (không thấy chân) + ức nâu
      BOX(P, 0.56, 0.36, 0.9, 0, 0.18, -0.1, xam)
      BOX(P, 0.5, 0.36, 0.2, 0, 0.2, 0.4, nau)
      // hai bàn chân màng khoả nhẹ phía sau
      for (const s of [-1, 1]) BOX(P, 0.14, 0.04, 0.16, s * 0.16, 0.02, -0.6, CAM)
      // cổ: vòng trắng + cổ xanh
      BOX(P, 0.26, 0.08, 0.26, 0, 0.42, 0.34, KEM); BOX(P, 0.24, 0.22, 0.24, 0, 0.56, 0.34, luc)
      // đầu xanh óng
      BOX(P, 0.38, 0.34, 0.4, 0, 0.8, 0.38, luc)
      // mặt + mỏ dẹt vàng
      MAT(P, 0.11, 0.84, 0.585, 0.07, 0.09)
      BOX(P, 0.22, 0.08, 0.2, 0, 0.72, 0.66, '#ffc23d')
      // hai cánh khép, ô lam viền trắng
      for (const s of [-1, 1]) { BOX(P, 0.06, 0.24, 0.6, s * 0.3, 0.26, -0.16, dam); BOX(P, 0.07, 0.1, 0.2, s * 0.3, 0.26, -0.22, '#2f6fd0'); BOX(P, 0.07, 0.1, 0.04, s * 0.3, 0.26, -0.1, KEM) }
      // đuôi đen vểnh + lông đuôi xoăn
      MZY(P, [[-0.55, 0.36], [-0.55, 0.14], [-0.74, 0.4]], 0.3, 0, den)
      THANH(P, [0, 0.38, -0.6], [0, 0.54, -0.56], 0.08, 0.08, den)
    }),
  },
  {
    ma: 'thu-diec', ten: 'Diệc', nhom: 'chim', bac: 'hiem', cao: 1.03, dai: 1.3, rong: 2.5,
    ve: co(0.62, (P, o) => {
      const xam = o.mau || o.pick(['#8fa0b4', '#9aa0a8', '#8a9ab8']), dam = toi(xam, 0.72), sang = '#dfe4ea', den = '#2f3440', chan = '#b8a050'
      // một chân trụ, một chân đang bước
      BOX(P, 0.05, 0.7, 0.05, 0.09, 0.35, 0.04, chan); BOX(P, 0.12, 0.03, 0.22, 0.09, 0.015, 0.1, chan)
      THANH(P, [-0.09, 0.74, -0.05], [-0.09, 0.4, 0.22], 0.05, 0.05, chan); THANH(P, [-0.09, 0.4, 0.22], [-0.09, 0.04, 0.16], 0.05, 0.05, chan); BOX(P, 0.12, 0.03, 0.22, -0.09, 0.015, 0.22, chan)
      // thân chúi về trước
      HOPX(P, 0.36, 0.34, 0.74, 0, 0.9, -0.1, xam, -0.2)
      // hai cánh khép + chùm lông đuôi
      for (const s of [-1, 1]) HOPX(P, 0.06, 0.26, 0.6, s * 0.2, 0.9, -0.16, dam, -0.2)
      MZY(P, [[-0.4, 0.92], [-0.4, 0.72], [-0.72, 0.68]], 0.24, 0, dam)
      // cổ gập chữ S vươn tới
      THANH(P, [0, 0.98, 0.22], [0, 1.3, 0.3], 0.12, 0.12, sang); THANH(P, [0, 1.3, 0.3], [0, 1.2, 0.56], 0.11, 0.11, sang); THANH(P, [0, 1.2, 0.56], [0, 1.46, 0.72], 0.1, 0.1, sang)
      // đầu + mũ đen kéo thành lông mào dài sau gáy
      BOX(P, 0.22, 0.2, 0.3, 0, 1.52, 0.8, sang)
      MZY(P, [[0.92, 1.63], [0.7, 1.66], [0.28, 1.5], [0.66, 1.57]], 0.24, 0, den)
      // mặt + mỏ dài nhọn
      MAT(P, 0.08, 1.52, 0.955, 0.05, 0.07)
      NON(P, 0.06, 0.44, 0, 1.5, 0.94, '#ffc23d', 4, Math.PI / 2)
    }),
  },
  {
    ma: 'thu-chim-en', ten: 'Chim én', nhom: 'chim', bac: 'thuong', bay: true, cao: 0.24, dai: 0.89, rong: 2.5,
    ve: co(0.52, (P, o) => {
      const lam = o.mau || o.pick(['#3558a8', '#2f4a8a', '#3a6ab0']), dam = toi(lam, 0.75), hung = '#d9653f'
      // thân thon + bụng trắng
      BOX(P, 0.3, 0.26, 0.7, 0, 0.2, 0, lam)
      BOX(P, 0.26, 0.08, 0.6, 0, 0.04, 0, KEM)
      // hai chân tí hon co sát bụng
      for (const s of [-1, 1]) BOX(P, 0.04, 0.06, 0.08, s * 0.07, 0.03, -0.32, DEN)
      // đầu
      BOX(P, 0.32, 0.28, 0.3, 0, 0.26, 0.46, lam)
      // mặt: trán và họng nâu hung, mỏ nhỏ
      BOX(P, 0.28, 0.2, 0.03, 0, 0.23, 0.615, hung)
      MAT(P, 0.09, 0.27, 0.625, 0.06, 0.08)
      NON(P, 0.04, 0.1, 0, 0.2, 0.62, DEN, 4, Math.PI / 2)
      // hai cánh nhọn vuốt ra sau như lưỡi liềm
      for (const s of [-1, 1]) CANH(P, [[s * 0.14, 0.26], [s * 0.5, 0.2], [s * 1.0, -0.3], [s * 0.94, -0.4], [s * 0.4, -0.1], [s * 0.14, -0.12]], 0.05, 0.26, dam, s * 0.18)
      // đuôi chẻ sâu
      MXZ(P, [[-0.12, -0.3], [0.12, -0.3], [0.3, -1.0], [0.2, -0.98], [0, -0.5], [-0.2, -0.98], [-0.3, -1.0]], 0.04, 0.2, dam)
    }),
  },
  {
    ma: 'thu-chim-thien-duong', ten: 'Chim thiên đường', nhom: 'chim', bac: 'huyen-thoai', bay: true, cao: 0.79, dai: 1.97, rong: 3,
    ve: co(0.66, (P) => {
      const than = '#8a3a2a', vang = '#ffd23f', cam = '#ff9a3d', luc = '#16a06a', day = '#3b2a30'
      // thân
      BOX(P, 0.36, 0.32, 0.7, 0, 0.5, 0, than)
      // đầu vàng, họng lục óng
      BOX(P, 0.34, 0.32, 0.34, 0, 0.6, 0.5, vang)
      BOX(P, 0.3, 0.14, 0.04, 0, 0.5, 0.675, luc); BOX(P, 0.3, 0.1, 0.2, 0, 0.42, 0.5, luc)
      // mặt + mỏ
      MAT(P, 0.1, 0.65, 0.675, 0.07, 0.09)
      NON(P, 0.06, 0.2, 0, 0.58, 0.67, '#9ab8d0', 4, Math.PI / 2)
      // hai cánh dang, lớp lông ngoài cam
      for (const s of [-1, 1]) {
        CANH(P, [[s * 0.18, 0.3], [s * 0.9, 0.36], [s * 1.2, 0.1], [s * 1.0, -0.2], [s * 0.5, -0.3], [s * 0.18, -0.3]], 0.06, 0.6, than, s * 0.3)
        CANH(P, [[s * 0.6, -0.26], [s * 1.0, -0.16], [s * 1.2, 0.12], [s * 1.3, -0.1], [s * 1.1, -0.4], [s * 0.7, -0.46]], 0.05, 0.58, cam, s * 0.3)
      }
      // hai chùm lông sườn vàng vồng lên rồi rũ ra sau
      for (const s of [-1, 1]) MZY(P, [[-0.1, 0.6], [-0.6, 1.1], [-1.3, 1.2], [-1.9, 0.8], [-1.5, 0.86], [-1.2, 0.76], [-0.7, 0.74], [-0.3, 0.44]], 0.06, s * 0.2, vang)
      // hai sợi lông đuôi dài, chóp là một phiến lục
      for (const s of [-1, 1]) {
        THANH(P, [s * 0.06, 0.44, -0.34], [s * 0.2, 0.2, -1.3], 0.03, 0.03, day); THANH(P, [s * 0.2, 0.2, -1.3], [s * 0.3, 0.06, -1.9], 0.03, 0.03, day)
        NGOC(P, 0.1, s * 0.3, 0.04, -1.98, luc, 1, 0.4, 1.4)
      }
    }),
  },
]

// ═════════ 12. KỲ THÚ ĐỢT 5 (8) — khủng long và thú cổ; bãi lớn của khu khủng long vừa con dài 4,4 cao 3,6, bãi nhỏ vừa con dài 2,8 cao 2,4 ═════════
const KY_THU_2 = [
  {
    ma: 'thu-khung-long-gai-lung', ten: 'Khủng long gai lưng', nhom: 'ky-thu', bac: 'thuong', cao: 1.52, dai: 2.71, rong: 4,
    ve: co(0.66, (P, o) => {
      const da = o.mau || o.pick(['#a08ad8', '#b08ac0', '#8a90d8']), sang = nhat(da, 0.45), tam = o.pick(['#ff9a6a', '#ffb84a', '#f07a8a'])
      // thân vồng + bướu lưng + bụng sáng
      BOX(P, 1.0, 0.9, 1.6, 0, 1.0, -0.2, da)
      BOX(P, 0.8, 0.3, 1.0, 0, 1.55, -0.3, da)
      BOX(P, 0.84, 0.12, 1.4, 0, 0.56, -0.2, sang)
      // bốn chân: hai chân trước ngắn hơn
      for (const s of [-1, 1]) { BOX(P, 0.32, 0.5, 0.34, s * 0.34, 0.25, 0.36, da); BOX(P, 0.36, 0.62, 0.4, s * 0.34, 0.31, -0.76, da) }
      // cổ chúc xuống + đầu nhỏ sát đất + mỏ
      THANH(P, [0, 1.0, 0.5], [0, 0.74, 1.1], 0.5, 0.46, da)
      BOX(P, 0.5, 0.42, 0.6, 0, 0.66, 1.34, da)
      BOX(P, 0.36, 0.22, 0.14, 0, 0.56, 1.7, sang)
      // mặt
      MAT(P, 0.17, 0.74, 1.645, 0.1, 0.13); MA(P, 0.22, 0.62, 1.645, 0.07, 0.05)
      // hai hàng tấm gai hình thoi mọc so le trên sống lưng
      for (const [x, z, y, h] of [[-0.16, 0.3, 1.45, 0.4], [0.16, 0, 1.62, 0.5], [-0.16, -0.3, 1.7, 0.6], [0.16, -0.6, 1.68, 0.56], [-0.16, -0.9, 1.5, 0.44], [0.16, -1.24, 1.14, 0.34]])
        MZY(P, [[z - 0.2, y], [z, y + h], [z + 0.2, y], [z, y - 0.12]], 0.07, x, tam)
      // đuôi hai khúc
      THANH(P, [0, 1.0, -0.9], [0, 0.7, -1.7], 0.5, 0.44, da); THANH(P, [0, 0.7, -1.7], [0, 0.56, -2.3], 0.28, 0.26, da)
      // bốn gai nhọn ở chóp đuôi
      for (const s of [-1, 1]) for (const z of [-2.0, -2.22]) NON(P, 0.07, 0.4, s * 0.1, 0.6, z, KEM, 4, 0, -s * 0.9)
    }),
  },
  {
    ma: 'thu-khung-long-mo-vit', ten: 'Khủng long mỏ vịt', nhom: 'ky-thu', bac: 'thuong', cao: 3.25, dai: 4.26, rong: 5,
    ve: co(0.9, (P, o) => {
      const da = o.mau || o.pick(['#c9b84a', '#d8a85a', '#b8c060']), sang = nhat(da, 0.5), dam = toi(da, 0.7), mao = o.pick(['#e5583d', '#d8437a', '#f07a2f'])
      // thân chếch: ngực cao, hông thấp + bụng sáng
      HOPX(P, 0.9, 1.0, 1.7, 0, 1.6, 0, da, -0.35)
      HOPX(P, 0.7, 0.12, 1.4, 0, 1.13, 0.17, sang, -0.35)
      // ba khoang sẫm vắt ngang lưng
      for (const [y, z] of [[2.24, 0.3], [2.07, -0.17], [1.9, -0.64]]) HOPX(P, 0.92, 0.06, 0.2, 0, y, z, dam, -0.35)
      // hai chân sau to: đùi, ống chân, bàn chân
      for (const s of [-1, 1]) { BOX(P, 0.4, 0.7, 0.6, s * 0.5, 1.1, -0.3, da); BOX(P, 0.24, 0.6, 0.26, s * 0.5, 0.42, -0.2, da); BOX(P, 0.34, 0.12, 0.6, s * 0.5, 0.06, 0, dam) }
      // hai tay nhỏ thõng trước ngực
      for (const s of [-1, 1]) THANH(P, [s * 0.4, 1.7, 0.6], [s * 0.4, 1.2, 0.86], 0.16, 0.16, da)
      // cổ
      THANH(P, [0, 1.9, 0.7], [0, 2.7, 1.1], 0.5, 0.5, da)
      // đầu + mỏ dẹt như mỏ vịt
      BOX(P, 0.5, 0.5, 0.7, 0, 2.86, 1.3, da)
      BOX(P, 0.56, 0.16, 0.4, 0, 2.68, 1.8, '#f2dc9a')
      // mào ống dài vuốt ra sau gáy
      THANH(P, [0, 3.0, 1.2], [0, 3.5, 0.2], 0.2, 0.24, mao)
      // mặt
      MAT(P, 0.17, 2.94, 1.655, 0.1, 0.14); MA(P, 0.2, 2.8, 1.655, 0.08, 0.05)
      // đuôi dày hai khúc
      THANH(P, [0, 1.35, -0.7], [0, 1.1, -1.9], 0.6, 0.6, da); THANH(P, [0, 1.1, -1.9], [0, 0.9, -2.7], 0.32, 0.32, da)
    }),
  },
  {
    ma: 'thu-khung-long-dau-bua', ten: 'Khủng long đầu búa', nhom: 'ky-thu', bac: 'thuong', cao: 1.37, dai: 2.68, rong: 4,
    ve: co(0.72, (P, o) => {
      const da = o.mau || o.pick(['#c9604a', '#b8705a', '#c0507a']), sang = nhat(da, 0.5), dam = toi(da, 0.7), vom = '#f2dc9a'
      // thân nằm ngang (đang lấy đà húc) + bụng sáng
      BOX(P, 0.7, 0.7, 1.1, 0, 1.15, -0.1, da)
      BOX(P, 0.5, 0.1, 0.9, 0, 0.8, -0.06, sang)
      for (const z of [0.1, -0.4]) BOX(P, 0.3, 0.04, 0.2, 0, 1.51, z, dam)                  // hai đốm lưng
      // hai chân sau: đùi, ống chân, bàn chân
      for (const s of [-1, 1]) { BOX(P, 0.3, 0.5, 0.44, s * 0.38, 0.86, -0.2, da); BOX(P, 0.18, 0.5, 0.2, s * 0.38, 0.36, -0.16, da); BOX(P, 0.26, 0.1, 0.46, s * 0.38, 0.05, 0, dam) }
      // hai tay nhỏ
      for (const s of [-1, 1]) BOX(P, 0.1, 0.1, 0.3, s * 0.3, 1.0, 0.56, da)
      // cổ ngắn chúi tới + đầu + mõm
      THANH(P, [0, 1.3, 0.4], [0, 1.4, 0.9], 0.44, 0.44, da)
      BOX(P, 0.56, 0.44, 0.6, 0, 1.36, 1.14, da)
      BOX(P, 0.36, 0.26, 0.2, 0, 1.24, 1.52, sang)
      // vòm sọ dày như đầu búa (hai tầng) + hàng u sừng sau gáy
      BOX(P, 0.52, 0.2, 0.56, 0, 1.68, 1.12, vom); BOX(P, 0.36, 0.12, 0.38, 0, 1.84, 1.12, vom)
      BOX(P, 0.6, 0.1, 0.1, 0, 1.6, 0.82, KEM)
      // mặt
      MAT(P, 0.19, 1.42, 1.445, 0.1, 0.13); MA(P, 0.23, 1.27, 1.445, 0.08, 0.05)
      // đuôi cứng duỗi thẳng giữ thăng bằng
      THANH(P, [0, 1.2, -0.6], [0, 1.1, -1.5], 0.44, 0.44, da); THANH(P, [0, 1.1, -1.5], [0, 1.06, -2.1], 0.24, 0.24, da)
    }),
  },
  {
    ma: 'thu-than-lan-ca', ten: 'Thằn lằn cá', nhom: 'ky-thu', bac: 'hiem', cao: 0.82, dai: 2.72, rong: 4,
    ve: co(0.66, (P, o) => {
      const lung = o.mau || o.pick(['#2f7f8a', '#3a6a9a', '#4a7a70']), dam = toi(lung, 0.72), sang = nhat(lung, 0.3)
      // thân thuôn như cá heo + bụng kem
      BOX(P, 0.8, 0.7, 1.6, 0, 0.45, 0, lung)
      BOX(P, 0.7, 0.14, 1.5, 0, 0.07, 0, KEM)
      for (const z of [0.3, -0.3]) BOX(P, 0.5, 0.03, 0.3, 0, 0.81, z, sang)                 // hai đốm lưng
      // đầu + mõm rất dài, hàm răng nhỏ
      BOX(P, 0.66, 0.56, 0.6, 0, 0.44, 1.08, lung)
      BOX(P, 0.26, 0.2, 0.8, 0, 0.4, 1.76, lung)
      BOX(P, 0.22, 0.08, 0.76, 0, 0.25, 1.74, KEM); BOX(P, 0.29, 0.05, 0.6, 0, 0.3, 1.8, MAY)
      // hai mắt rất to ở hai bên đầu (vòng mắt vàng)
      for (const s of [-1, 1]) { BOX(P, 0.04, 0.28, 0.28, s * 0.335, 0.52, 1.12, '#ffe9a8'); BOX(P, 0.04, 0.15, 0.15, s * 0.352, 0.52, 1.12, DEN) }
      // vây lưng
      MZY(P, [[0.2, 0.8], [-0.3, 0.8], [-0.4, 1.24]], 0.1, 0, dam)
      // bốn chân chèo
      for (const s of [-1, 1]) {
        CANH(P, [[s * 0.36, 0.5], [s * 1.0, 0.1], [s * 0.9, -0.1], [s * 0.36, 0.1]], 0.08, 0.2, dam, -s * 0.15)
        CANH(P, [[s * 0.34, -0.4], [s * 0.7, -0.7], [s * 0.6, -0.8], [s * 0.34, -0.6]], 0.07, 0.16, dam, -s * 0.1)
      }
      // khúc đuôi + vây đuôi lưỡi liềm dựng đứng
      THANH(P, [0, 0.45, -0.8], [0, 0.42, -1.6], 0.44, 0.44, lung)
      MZY(P, [[-1.5, 0.52], [-1.9, 1.2], [-1.78, 0.44], [-1.96, 0.04], [-1.5, 0.3]], 0.1, 0, dam)
    }),
  },
  {
    ma: 'thu-ho-rang-kiem', ten: 'Hổ răng kiếm', nhom: 'ky-thu', bac: 'su-thi', cao: 1.3, dai: 1.85, rong: 3.5,
    ve: co(0.8, (P, o) => {
      const long = o.mau || o.pick(['#d9a05a', '#c9905a', '#e0b070']), dam = toi(long, 0.74), kem = '#f6e6c4', soc = '#7a4a2a'
      // thân lùn chắc + u vai + bụng sáng
      BOX(P, 0.7, 0.66, 1.3, 0, 0.86, -0.2, long)
      BOX(P, 0.76, 0.3, 0.6, 0, 1.24, 0.14, dam)
      BOX(P, 0.5, 0.08, 1.0, 0, 0.53, -0.2, kem)
      for (const z of [-0.3, -0.55, -0.8]) BOX(P, 0.72, 0.05, 0.1, 0, 1.2, z, soc)          // ba sọc lưng
      // bốn chân, bàn chân trắng (chân trước to hơn)
      for (const s of [-1, 1]) {
        BOX(P, 0.26, 0.6, 0.3, s * 0.24, 0.3, 0.26, long); BOX(P, 0.28, 0.1, 0.36, s * 0.24, 0.05, 0.3, kem)
        BOX(P, 0.22, 0.56, 0.28, s * 0.24, 0.28, -0.7, long); BOX(P, 0.24, 0.1, 0.32, s * 0.24, 0.05, -0.67, kem)
      }
      // đầu to + hai chùm lông má
      BOX(P, 0.72, 0.6, 0.56, 0, 1.2, 0.72, long)
      for (const s of [-1, 1]) MXY(P, [[s * 0.34, 1.16], [s * 0.56, 0.96], [s * 0.34, 0.9]], 0.3, 0.66, kem)
      // hai tai tròn nhỏ
      for (const s of [-1, 1]) BOX(P, 0.16, 0.14, 0.1, s * 0.26, 1.56, 0.62, dam)
      // mặt: mắt, mõm trắng, mũi
      MAT(P, 0.2, 1.32, 1.005, 0.1, 0.13)
      BOX(P, 0.4, 0.26, 0.16, 0, 1.06, 1.06, kem); BOX(P, 0.12, 0.08, 0.04, 0, 1.15, 1.15, NAU_DEN)
      // hai răng kiếm dài chĩa xuống
      for (const s of [-1, 1]) NON(P, 0.06, 0.44, s * 0.13, 0.95, 1.08, MAY, 4, Math.PI)
      // đuôi cộc
      THANH(P, [0, 1.0, -0.84], [0, 1.14, -1.1], 0.16, 0.16, dam)
    }),
  },
  {
    ma: 'thu-te-giac-long', ten: 'Tê giác lông', nhom: 'ky-thu', bac: 'hiem', cao: 1.48, dai: 2.74, rong: 4,
    ve: co(0.8, (P, o) => {
      const long = o.mau || o.pick(['#a0603a', '#8a5a48', '#b07040']), dam = toi(long, 0.72), sang = nhat(long, 0.18)
      // thân đồ sộ + váy lông rũ + bướu vai
      BOX(P, 1.1, 1.0, 1.9, 0, 1.1, -0.2, long)
      BOX(P, 1.16, 0.2, 1.96, 0, 0.7, -0.2, dam)
      for (const s of [-1, 1]) MZY(P, [[0.78, 0.76], [0.52, 0.42], [0.3, 0.62], [0, 0.4], [-0.3, 0.62], [-0.6, 0.4], [-0.9, 0.62], [-1.18, 0.42], [-1.18, 0.76]], 0.05, s * 0.57, dam) // tua lông rũ hai bên sườn
      BOX(P, 0.9, 0.3, 0.7, 0, 1.7, 0.3, dam)
      BOX(P, 0.6, 0.06, 0.5, 0, 1.63, -0.5, MAY)                                           // mảng tuyết bám trên lưng
      // bốn chân ngắn
      for (const sx of [-0.34, 0.34]) for (const sz of [0.4, -0.84]) BOX(P, 0.36, 0.5, 0.4, sx, 0.25, sz, long)
      // đầu thấp + mõm + chỏm lông trán
      BOX(P, 0.8, 0.8, 0.9, 0, 1.0, 1.1, long)
      BOX(P, 0.6, 0.5, 0.36, 0, 0.82, 1.7, sang)
      BOX(P, 0.5, 0.14, 0.3, 0, 1.46, 1.0, dam)
      // sừng trước dài chĩa tới, sừng sau nhỏ
      NON(P, 0.16, 0.9, 0, 1.0, 1.74, KEM, 4, 0.5); NON(P, 0.12, 0.36, 0, 1.36, 1.3, KEM, 4, 0.3)
      // hai tai
      for (const s of [-1, 1]) BOX(P, 0.14, 0.24, 0.1, s * 0.34, 1.5, 0.74, dam)
      // mặt
      MAT(P, 0.3, 1.2, 1.555, 0.1, 0.13)
      // đuôi
      BOX(P, 0.1, 0.5, 0.1, 0, 1.2, -1.2, dam)
    }),
  },
  {
    ma: 'thu-rua-co-dai', ten: 'Rùa cổ khổng lồ', nhom: 'ky-thu', bac: 'hiem', cao: 0.75, dai: 3.73, rong: 5,
    ve: co(0.85, (P, o) => {
      const mai = o.mau || o.pick(['#4a6a7a', '#5a6a5a', '#6a5a7a']), vien = toi(mai, 0.75), go = nhat(mai, 0.35), da = '#9ab8a0'
      // yếm + mai da ba tầng bầu dục + ba gờ dọc
      BOX(P, 1.5, 0.16, 2.2, 0, 0.08, 0, '#e8dcb8')
      MXZ(P, ovan(1.1, 1.4), 0.3, 0.27, vien); MXZ(P, ovan(0.95, 1.22), 0.3, 0.54, mai); MXZ(P, ovan(0.6, 0.85), 0.16, 0.74, mai)
      BOX(P, 0.1, 0.08, 1.5, 0, 0.84, 0, go)
      for (const s of [-1, 1]) BOX(P, 0.08, 0.06, 1.1, s * 0.4, 0.72, 0, go)
      // hai chân chèo trước rất to, hai chân chèo sau nhỏ
      for (const s of [-1, 1]) {
        CANH(P, [[s * 0.8, 0.9], [s * 2.1, 0.5], [s * 2.2, 0.1], [s * 1.3, 0.2], [s * 0.8, 0.4]], 0.14, 0.08, da)
        CANH(P, [[s * 0.6, -1.0], [s * 1.1, -1.6], [s * 0.8, -1.8], [s * 0.5, -1.3]], 0.12, 0.07, da)
      }
      // cổ + đầu to
      THANH(P, [0, 0.3, 1.2], [0, 0.44, 1.7], 0.5, 0.4, da)
      BOX(P, 0.66, 0.56, 0.7, 0, 0.5, 2.0, da)
      // mặt + mỏ khoằm
      MAT(P, 0.2, 0.6, 2.355, 0.1, 0.14); MA(P, 0.26, 0.42, 2.355)
      NON(P, 0.2, 0.3, 0, 0.46, 2.33, '#e8dcc0', 4, Math.PI / 2 + 0.5)
      // đuôi nhỏ
      NON(P, 0.1, 0.3, 0, 0.14, -1.4, da, 4, -Math.PI / 2)
    }),
  },
  {
    ma: 'thu-chim-co', ten: 'Chim cổ có răng', nhom: 'ky-thu', bac: 'su-thi', cao: 1.22, dai: 2.02, rong: 3.5,
    ve: co(0.7, (P, o) => {
      const long = o.mau || o.pick(['#5a4ab0', '#3a5aa8', '#7a4a9a']), dam = toi(long, 0.75), ngoc = o.pick(['#3fd0c0', '#7fd84a', '#ffc23d']), doo = '#e5484d', vang = '#d9b45a'
      // thân
      BOX(P, 0.44, 0.44, 0.7, 0, 0.8, 0, long)
      // hai chân: đùi lông, ống chân, bàn chân móng
      for (const s of [-1, 1]) { BOX(P, 0.16, 0.3, 0.2, s * 0.14, 0.5, -0.04, long); BOX(P, 0.06, 0.36, 0.06, s * 0.14, 0.2, 0, vang); BOX(P, 0.18, 0.05, 0.3, s * 0.14, 0.025, 0.08, vang) }
      // cổ + đầu
      THANH(P, [0, 0.94, 0.26], [0, 1.3, 0.5], 0.24, 0.24, long)
      BOX(P, 0.34, 0.3, 0.36, 0, 1.4, 0.56, long)
      // mào lông đỏ
      MZY(P, [[0.7, 1.55], [0.5, 1.74], [0.4, 1.58], [0.28, 1.7], [0.2, 1.5]], 0.1, 0, doo)
      // mặt: mõm dài (không phải mỏ), hàm răng nhỏ
      MAT(P, 0.12, 1.45, 0.745, 0.07, 0.09)
      BOX(P, 0.2, 0.12, 0.36, 0, 1.36, 0.9, '#e8c86a'); BOX(P, 0.22, 0.05, 0.3, 0, 1.285, 0.9, MAY)
      // hai cánh xoè nửa chừng, mép lông sáng, mỗi cánh một móng ở khuỷu
      for (const s of [-1, 1]) {
        CANH(P, [[s * 0.2, 0.2], [s * 0.9, 0.3], [s * 1.1, 0], [s * 0.9, -0.3], [s * 0.5, -0.4], [s * 0.2, -0.3]], 0.06, 0.9, dam, s * 0.15)
        CANH(P, [[s * 0.52, -0.38], [s * 0.92, -0.28], [s * 1.16, -0.1], [s * 0.7, -0.56]], 0.05, 0.88, ngoc, s * 0.15)
        NON(P, 0.05, 0.2, s * 0.9, 1.03, 0.28, MAY, 4, Math.PI / 2)
      }
      // đuôi xương dài, lông mọc hai bên, chóp đỏ
      THANH(P, [0, 0.8, -0.34], [0, 0.6, -1.5], 0.1, 0.1, long)
      THANH(P, [0, 0.78, -0.4], [0, 0.6, -1.5], 0.5, 0.04, ngoc); THANH(P, [0, 0.6, -1.5], [0, 0.55, -1.8], 0.3, 0.04, doo)
    }),
  },
]

// ═════════ 13. THÚ CƯNG ĐỢT 5 (12) — nhom 'cung', đi theo em như 12 con đầu; mỗi con một dáng riêng, khác dáng con cùng loài đã có; dài không quá 1,3 (vừa bồn tắm và bàn của nhà thú cưng) ═════════
const CUNG_2 = [
  {
    ma: 'thu-cho-vang', ten: 'Chó cỏ vàng', nhom: 'cung', bac: 'thuong', cao: 0.86, dai: 0.76, rong: 2,
    ve: co(0.62, (P, o) => {
      const long = o.mau || o.pick(['#e0a84a', '#d9963a', '#e8b860']), dam = toi(long, 0.72), sang = nhat(long, 0.5)
      // thân NGỒI: ngực dựng, hông thấp, yếm ngực sáng
      BOX(P, 0.44, 0.5, 0.4, 0, 0.42, -0.02, long)
      BOX(P, 0.48, 0.3, 0.4, 0, 0.17, -0.3, long)
      BOX(P, 0.26, 0.3, 0.03, 0, 0.44, 0.19, sang)
      // dây cổ đỏ + lục lạc
      BOX(P, 0.46, 0.06, 0.42, 0, 0.67, 0.02, '#e5484d'); BOX(P, 0.08, 0.08, 0.03, 0, 0.61, 0.215, MAU.vang)
      // chân: hai chân trước chống thẳng (bàn chân sáng), hai bàn chân sau chìa hai bên
      for (const s of [-1, 1]) { BOX(P, 0.12, 0.36, 0.12, s * 0.13, 0.18, 0.16, long); BOX(P, 0.13, 0.06, 0.16, s * 0.13, 0.03, 0.19, sang); BOX(P, 0.14, 0.1, 0.26, s * 0.27, 0.05, -0.2, long) }
      // đầu
      BOX(P, 0.52, 0.44, 0.44, 0, 0.9, 0.1, long)
      // tai: một tai dựng, một tai gập chóp
      MXY(P, [[-0.26, 1.1], [-0.08, 1.1], [-0.2, 1.38]], 0.1, 0.06, dam)
      MXY(P, [[0.26, 1.1], [0.08, 1.1], [0.18, 1.26]], 0.1, 0.06, dam); BOX(P, 0.14, 0.06, 0.12, 0.19, 1.25, 0.14, dam)
      // mặt: mõm sẫm, mũi, lưỡi thè, hai chấm lông mày
      BOX(P, 0.26, 0.2, 0.18, 0, 0.8, 0.4, '#5a4030'); BOX(P, 0.1, 0.07, 0.04, 0, 0.87, 0.5, DEN); BOX(P, 0.08, 0.12, 0.03, 0, 0.68, 0.46, LUOI)
      MAT(P, 0.14, 0.96, 0.325, 0.09, 0.12)
      for (const s of [-1, 1]) BOX(P, 0.07, 0.05, 0.03, s * 0.14, 1.07, 0.325, sang)
      // đuôi cuộn tròn trên lưng, chóp sáng
      THANH(P, [0, 0.3, -0.5], [0, 0.6, -0.66], 0.1, 0.1, long); THANH(P, [0, 0.6, -0.66], [0, 0.82, -0.5], 0.1, 0.1, long); THANH(P, [0, 0.82, -0.5], [0, 0.7, -0.34], 0.1, 0.1, sang)
    }),
  },
  {
    ma: 'thu-cho-xu', ten: 'Chó xù', nhom: 'cung', bac: 'thuong', cao: 0.87, dai: 0.75, rong: 2,
    ve: co(0.6, (P, o) => {
      const long = o.mau || o.pick(['#fff8e8', '#d9a877', '#ffc9d6', '#c9ccd6']), bong = nhat(long, 0.25)
      // thân mảnh + bờm bông quanh cổ
      BOX(P, 0.32, 0.3, 0.6, 0, 0.56, -0.1, long)
      BALL(P, 0.26, 0, 0.72, 0.16, bong)
      // bốn chân mảnh, mỗi cổ chân một quả bông
      for (const sx of [-0.11, 0.11]) for (const sz of [0.1, -0.32]) { BOX(P, 0.08, 0.42, 0.08, sx, 0.21, sz, long); BALL(P, 0.12, sx, 0.11, sz, bong) }
      // đầu + mõm dài
      BOX(P, 0.32, 0.28, 0.34, 0, 1.02, 0.3, long)
      BOX(P, 0.16, 0.14, 0.2, 0, 0.96, 0.56, long); BOX(P, 0.08, 0.06, 0.04, 0, 1.0, 0.67, DEN)
      // chỏm bông trên đỉnh đầu + hai tai bông dài
      BALL(P, 0.22, 0, 1.26, 0.26, bong)
      for (const s of [-1, 1]) BALL(P, 0.15, s * 0.22, 0.94, 0.24, bong, 0.7, 1.5, 0.9)
      // mặt
      MAT(P, 0.1, 1.05, 0.475, 0.07, 0.09)
      // đuôi: một quả bông
      BALL(P, 0.14, 0, 0.82, -0.44, bong)
    }),
  },
  {
    ma: 'thu-meo-muop', ten: 'Mèo mướp', nhom: 'cung', bac: 'thuong', cao: 0.67, dai: 0.83, rong: 2,
    ve: co(0.75, (P, o) => {
      const long = o.mau || o.pick(['#b8a48a', '#a8a8b0', '#d0a870']), soc = toi(long, 0.55)
      // thân NẰM kiểu ổ bánh mì (chân thu dưới bụng) + ba sọc vắt ngang lưng
      BOX(P, 0.5, 0.36, 0.7, 0, 0.18, -0.12, long)
      for (const z of [0.06, -0.14, -0.34]) BOX(P, 0.52, 0.2, 0.07, 0, 0.27, z, soc)
      // hai bàn chân trước ló ra
      for (const s of [-1, 1]) BOX(P, 0.14, 0.1, 0.12, s * 0.13, 0.05, 0.26, KEM)
      // đầu
      BOX(P, 0.54, 0.44, 0.42, 0, 0.5, 0.3, long)
      // tai nhọn
      for (const s of [-1, 1]) { MXY(P, [[s * 0.27, 0.7], [s * 0.06, 0.7], [s * 0.21, 0.9]], 0.1, 0.28, long); MXY(P, [[s * 0.23, 0.71], [s * 0.12, 0.71], [s * 0.2, 0.83]], 0.02, 0.335, HONG) }
      // mặt: ba vạch chữ M trên trán, mắt nhắm cười, mõm trắng, mũi
      for (const x of [-0.08, 0, 0.08]) BOX(P, 0.04, 0.1, 0.02, x, 0.66, 0.515, soc)
      for (const s of [-1, 1]) { HOPX(P, 0.08, 0.03, 0.03, s * 0.14 - 0.028, 0.54, 0.52, DEN, 0, 0, 0.5); HOPX(P, 0.08, 0.03, 0.03, s * 0.14 + 0.028, 0.54, 0.52, DEN, 0, 0, -0.5) }
      for (const s of [-1, 1]) MXY(P, [[s * 0.27, 0.46], [s * 0.36, 0.36], [s * 0.27, 0.32]], 0.2, 0.36, long)          // lông má
      BOX(P, 0.22, 0.12, 0.04, 0, 0.42, 0.51, KEM); BOX(P, 0.06, 0.04, 0.04, 0, 0.46, 0.53, HONG)
      // đuôi quấn dọc sườn ra phía trước, chóp sẫm
      BOX(P, 0.3, 0.12, 0.1, 0.16, 0.06, -0.5, long); BOX(P, 0.1, 0.12, 0.5, 0.3, 0.06, -0.2, long); BOX(P, 0.11, 0.13, 0.12, 0.3, 0.065, 0.1, soc); BOX(P, 0.11, 0.13, 0.07, 0.3, 0.065, -0.22, soc)
    }),
  },
  {
    ma: 'thu-meo-mat-hai-mau', ten: 'Mèo trắng mắt hai màu', nhom: 'cung', bac: 'thuong', cao: 0.85, dai: 0.45, rong: 2,
    ve: co(0.72, (P, o) => {
      const long = o.mau || MAY, bong = toi(long, 0.92), day = o.pick(['#4aa8ff', '#ff7aa8', '#7a5af0'])
      // thân NGỒI thẳng: hông rộng, ngực cao, chùm lông ngực
      BOX(P, 0.46, 0.26, 0.42, 0, 0.13, -0.1, long)
      BOX(P, 0.4, 0.5, 0.36, 0, 0.3, -0.04, long)
      MXY(P, [[-0.16, 0.5], [0.16, 0.5], [0.1, 0.36], [0, 0.28], [-0.1, 0.36]], 0.06, 0.16, bong)
      // vòng cổ + chuông
      BOX(P, 0.42, 0.06, 0.38, 0, 0.55, -0.02, day); BOX(P, 0.08, 0.09, 0.05, 0, 0.49, 0.19, '#ffd23f')
      // hai chân trước khép
      for (const s of [-1, 1]) BOX(P, 0.1, 0.3, 0.1, s * 0.1, 0.15, 0.14, long)
      // đầu
      BOX(P, 0.52, 0.42, 0.42, 0, 0.78, 0.04, long)
      // tai nhọn
      for (const s of [-1, 1]) { MXY(P, [[s * 0.26, 0.97], [s * 0.06, 0.97], [s * 0.21, 1.18]], 0.1, 0.04, long); MXY(P, [[s * 0.22, 0.98], [s * 0.12, 0.98], [s * 0.2, 1.1]], 0.02, 0.095, HONG) }
      // mặt: một mắt lam, một mắt hổ phách, mũi, má
      BOX(P, 0.11, 0.13, 0.04, -0.14, 0.82, 0.25, '#4aa8ff'); BOX(P, 0.11, 0.13, 0.04, 0.14, 0.82, 0.25, '#f0a020')
      for (const s of [-1, 1]) BOX(P, 0.04, 0.11, 0.03, s * 0.14, 0.82, 0.265, DEN)
      BOX(P, 0.06, 0.04, 0.04, 0, 0.72, 0.25, HONG); MA(P, 0.2, 0.7, 0.25)
      // đuôi bông dài quấn vòng ra trước chân
      BOX(P, 0.14, 0.14, 0.14, 0.2, 0.07, -0.26, bong); BOX(P, 0.14, 0.14, 0.36, 0.27, 0.07, -0.02, bong); BOX(P, 0.34, 0.14, 0.14, 0.12, 0.07, 0.23, bong)
    }),
  },
  {
    ma: 'thu-tho-tai-cup', ten: 'Thỏ tai cụp', nhom: 'cung', bac: 'thuong', cao: 0.61, dai: 0.78, rong: 2,
    ve: co(0.8, (P, o) => {
      const dom = o.mau || o.pick(['#c9905a', '#9a95a8', '#e0b070', '#6b5a50']), long = '#fbf3e0'
      // thân tròn thấp + mảng màu trên lưng
      BOX(P, 0.5, 0.36, 0.56, 0, 0.18, -0.1, long)
      BOX(P, 0.52, 0.2, 0.3, 0, 0.27, -0.22, dom)
      // chân: hai chân trước nhỏ, hai bàn chân sau dài
      for (const s of [-1, 1]) { BOX(P, 0.12, 0.1, 0.14, s * 0.13, 0.05, 0.24, long); BOX(P, 0.14, 0.1, 0.26, s * 0.24, 0.05, -0.12, long) }
      // đầu to
      BOX(P, 0.52, 0.42, 0.42, 0, 0.5, 0.18, long)
      // hai tai to cụp rũ xuống hai bên má
      for (const s of [-1, 1]) { BOX(P, 0.16, 0.08, 0.2, s * 0.24, 0.72, 0.16, dom); BOX(P, 0.12, 0.5, 0.2, s * 0.32, 0.44, 0.16, dom) }
      // mặt: mảng màu quanh một mắt, mắt, hai má phính, mũi, răng thỏ
      BOX(P, 0.2, 0.2, 0.02, 0.14, 0.56, 0.385, dom)
      MAT(P, 0.13, 0.55, 0.395, 0.09, 0.12)
      for (const s of [-1, 1]) BOX(P, 0.16, 0.14, 0.06, s * 0.1, 0.4, 0.4, KEM)
      BOX(P, 0.07, 0.05, 0.04, 0, 0.47, 0.43, HONG); BOX(P, 0.06, 0.06, 0.03, 0, 0.34, 0.435, MAY)
      // đuôi bông
      BALL(P, 0.12, 0, 0.24, -0.42, KEM)
    }),
  },
  {
    ma: 'thu-chuot-lang', ten: 'Chuột lang', nhom: 'cung', bac: 'thuong', cao: 0.41, dai: 0.86, rong: 2,
    ve: co(0.75, (P, o) => {
      const cam = o.mau || o.pick(['#e89a4a', '#d9a05a', '#f0b060']), nau = '#7a4a30', trang = '#fbf3e0'
      // thân củ khoai ba màu: trước trắng, giữa nâu, sau cam
      BOX(P, 0.5, 0.4, 0.8, 0, 0.24, -0.14, trang)
      BOX(P, 0.52, 0.3, 0.2, 0, 0.3, -0.08, nau)
      BOX(P, 0.52, 0.42, 0.34, 0, 0.24, -0.38, cam)
      // bốn bàn chân tí hon
      for (const sx of [-0.16, 0.16]) for (const sz of [0.14, -0.4]) BOX(P, 0.1, 0.06, 0.12, sx, 0.03, sz, HONG)
      // đầu liền thân, một nửa đầu màu cam
      BOX(P, 0.46, 0.38, 0.3, 0, 0.27, 0.4, trang)
      BOX(P, 0.24, 0.39, 0.31, 0.115, 0.275, 0.4, cam)
      // xoáy lông dựng trên trán + hai tai rũ
      BOX(P, 0.2, 0.08, 0.16, 0, 0.5, 0.36, nau)
      for (const s of [-1, 1]) BOX(P, 0.12, 0.1, 0.05, s * 0.23, 0.43, 0.34, '#e8a0a0')
      // mặt
      MAT(P, 0.12, 0.33, 0.565, 0.07, 0.09); MA(P, 0.17, 0.23, 0.565, 0.07, 0.05)
      BOX(P, 0.08, 0.05, 0.03, 0, 0.25, 0.57, HONG)
      // cọng rau đang gặm
      BOX(P, 0.22, 0.03, 0.03, 0.08, 0.17, 0.585, '#5fbf5a'); MXY(P, [[0.16, 0.17], [0.26, 0.26], [0.3, 0.14]], 0.03, 0.585, '#5fbf5a')
    }),
  },
  {
    ma: 'thu-rua-tai-do', ten: 'Rùa tai đỏ', nhom: 'cung', bac: 'thuong', cao: 0.52, dai: 1.1, rong: 2,
    ve: co(0.7, (P, o) => {
      const mai = o.mau || o.pick(['#4f8f4a', '#5a8a6a', '#6a8a3a']), dam = toi(mai, 0.72), da = '#7fae5a', vang = '#f3e08a'
      // yếm vàng + mai vòm bầu dục ba tầng + vân chữ thập
      MXZ(P, ovan(0.36, 0.46), 0.08, 0.16, vang)
      MXZ(P, ovan(0.42, 0.52), 0.12, 0.26, dam); MXZ(P, ovan(0.34, 0.44), 0.12, 0.37, mai); MXZ(P, ovan(0.2, 0.28), 0.08, 0.46, nhat(mai, 0.12))
      BOX(P, 0.3, 0.02, 0.04, 0, 0.505, 0, vang); BOX(P, 0.04, 0.02, 0.42, 0, 0.505, 0, vang)
      // bốn chân (hai chân trước có sọc vàng)
      for (const s of [-1, 1]) { BOX(P, 0.14, 0.2, 0.16, s * 0.34, 0.1, 0.3, da); BOX(P, 0.15, 0.04, 0.17, s * 0.34, 0.14, 0.3, vang); BOX(P, 0.14, 0.16, 0.16, s * 0.32, 0.08, -0.36, da) }
      // cổ vươn cao + đầu
      THANH(P, [0, 0.24, 0.44], [0, 0.52, 0.66], 0.16, 0.16, da)
      BOX(P, 0.28, 0.24, 0.28, 0, 0.62, 0.74, da)
      // hai vệt đỏ sau mắt (cái "tai đỏ")
      for (const s of [-1, 1]) BOX(P, 0.03, 0.08, 0.16, s * 0.145, 0.64, 0.7, '#e5484d')
      // mặt
      MAT(P, 0.08, 0.65, 0.885, 0.06, 0.08)
      // đuôi
      NON(P, 0.05, 0.16, 0, 0.2, -0.5, da, 4, -Math.PI / 2)
    }),
  },
  {
    ma: 'thu-vet-nho', ten: 'Vẹt nhỏ', nhom: 'cung', bac: 'thuong', cao: 0.55, dai: 0.5, rong: 2,
    ve: co(0.5, (P, o) => {
      const [than, dau] = o.pick([['#7fd84a', '#ffe27a'], ['#6fc0ff', '#f4f8ff'], ['#ffe27a', '#fff2b3'], ['#b79cf0', '#f4f8ff']])
      const long = o.mau || than, van = '#3b3440'
      // thân đứng
      BOX(P, 0.36, 0.5, 0.36, 0, 0.5, 0, long)
      // hai chân
      for (const s of [-1, 1]) { BOX(P, 0.05, 0.24, 0.05, s * 0.09, 0.12, 0.02, '#c9a0a0'); BOX(P, 0.12, 0.04, 0.16, s * 0.09, 0.02, 0.05, '#c9a0a0') }
      // đầu tròn + ba vằn sau gáy
      BOX(P, 0.4, 0.36, 0.38, 0, 0.92, 0.04, dau)
      for (const y of [1.0, 0.92, 0.84]) BOX(P, 0.42, 0.03, 0.2, 0, y, -0.06, van)
      // mặt: mắt, sáp mũi lam, mỏ nhỏ khoằm, hai đốm má tím, hai chấm họng
      MAT(P, 0.11, 0.97, 0.235, 0.07, 0.09)
      BOX(P, 0.12, 0.05, 0.05, 0, 0.92, 0.24, '#5aa0f0'); NON(P, 0.05, 0.1, 0, 0.9, 0.25, '#f0c860', 4, Math.PI)
      for (const s of [-1, 1]) { BOX(P, 0.05, 0.05, 0.03, s * 0.14, 0.83, 0.235, '#7a5af0'); BOX(P, 0.04, 0.04, 0.03, s * 0.05, 0.78, 0.235, van) }
      // hai cánh khép có vằn vảy sò
      for (const s of [-1, 1]) { BOX(P, 0.06, 0.4, 0.3, s * 0.2, 0.52, -0.04, toi(long, 0.8)); BOX(P, 0.07, 0.03, 0.26, s * 0.2, 0.6, -0.04, van); BOX(P, 0.07, 0.03, 0.26, s * 0.2, 0.48, -0.04, van) }
      // đuôi dài nhọn
      THANH(P, [0, 0.3, -0.16], [0, 0.04, -0.7], 0.12, 0.05, '#2f5fb0')
    }),
  },
  {
    ma: 'thu-nhim-canh', ten: 'Nhím cảnh', nhom: 'cung', bac: 'thuong', cao: 0.59, dai: 0.54, rong: 2,
    ve: co(0.55, (P, o) => {
      const gai = o.mau || o.pick(['#b8a890', '#8a7a6a', '#d0c0a8']), mat = '#fbead0', nhon = nhat(gai, 0.5)
      // thân NGỒI bệt, bụng kem ngửa ra trước + áo gai phủ lưng và đầu
      BOX(P, 0.5, 0.5, 0.4, 0, 0.3, 0.02, mat)
      BOX(P, 0.62, 0.66, 0.4, 0, 0.4, -0.16, gai)
      BOX(P, 0.56, 0.2, 0.36, 0, 0.82, -0.06, gai)
      // hai tay nhỏ + hai bàn chân hồng chìa ra
      for (const s of [-1, 1]) { BOX(P, 0.08, 0.08, 0.1, s * 0.2, 0.36, 0.24, mat); BOX(P, 0.12, 0.1, 0.14, s * 0.14, 0.05, 0.26, '#f0a8a8') }
      // đầu + mõm nhọn, mũi hồng
      BOX(P, 0.46, 0.34, 0.3, 0, 0.66, 0.14, mat)
      NON(P, 0.1, 0.12, 0, 0.6, 0.29, mat, 4, Math.PI / 2); BOX(P, 0.07, 0.06, 0.05, 0, 0.6, 0.42, '#e8788a')
      // hai tai tròn
      for (const s of [-1, 1]) BOX(P, 0.12, 0.1, 0.06, s * 0.2, 0.84, 0.12, mat)
      // mặt
      MAT(P, 0.12, 0.71, 0.295, 0.07, 0.09); MA(P, 0.17, 0.61, 0.295, 0.07, 0.05)
      // gai chóp sáng: ba trên đỉnh đầu, sáu sau lưng, hai bên sườn
      for (const x of [-0.18, 0, 0.18]) NON(P, 0.07, 0.16, x, 0.92, -0.06, nhon, 4, -0.3)
      for (const y of [0.6, 0.34]) for (const x of [-0.2, 0, 0.2]) NON(P, 0.07, 0.18, x, y, -0.36, nhon, 4, -1.3)
      for (const s of [-1, 1]) NON(P, 0.07, 0.16, s * 0.31, 0.5, -0.16, nhon, 4, 0, -s * 1.3)
      // quả dâu ôm trước bụng
      NON(P, 0.09, 0.16, 0, 0.42, 0.28, '#e5484d', 4, Math.PI); BOX(P, 0.12, 0.03, 0.12, 0, 0.435, 0.28, '#5fbf5a')
    }),
  },
  {
    ma: 'thu-cun-dom', ten: 'Cún đốm', nhom: 'cung', bac: 'thuong', cao: 0.69, dai: 1.05, rong: 2,
    ve: co(0.7, (P, o) => {
      const long = o.mau || '#fbf6ea', den = '#2b2b33'
      // thân CHÚI mời chơi: ngực sát đất, mông chổng cao
      HOPX(P, 0.42, 0.34, 0.66, 0, 0.42, -0.12, long, 0.35)
      // đốm đen: hai trên lưng, ba hai bên sườn
      HOPX(P, 0.14, 0.03, 0.14, -0.08, 0.53, 0.08, den, 0.35); HOPX(P, 0.16, 0.03, 0.16, 0.1, 0.63, -0.2, den, 0.35)
      HOPX(P, 0.03, 0.12, 0.14, -0.215, 0.46, -0.16, den, 0.35); HOPX(P, 0.03, 0.1, 0.12, 0.215, 0.4, 0.04, den, 0.35); HOPX(P, 0.03, 0.12, 0.12, 0.215, 0.52, -0.32, den, 0.35)
      // chân: hai chân trước duỗi dài sát đất, hai chân sau đứng thẳng
      for (const s of [-1, 1]) { BOX(P, 0.12, 0.1, 0.4, s * 0.13, 0.05, 0.36, long); BOX(P, 0.13, 0.44, 0.14, s * 0.14, 0.22, -0.4, long) }
      // đầu ngẩng
      BOX(P, 0.5, 0.42, 0.42, 0, 0.5, 0.46, long)
      // tai cụp: một tai đen, một tai trắng
      BOX(P, 0.1, 0.28, 0.22, -0.3, 0.54, 0.44, den); BOX(P, 0.1, 0.28, 0.22, 0.3, 0.54, 0.44, toi(long, 0.88))
      // mặt: mõm, mũi, lưỡi thè, đốm quanh một mắt
      BOX(P, 0.26, 0.18, 0.16, 0, 0.4, 0.74, long); BOX(P, 0.1, 0.07, 0.04, 0, 0.47, 0.83, DEN); BOX(P, 0.08, 0.1, 0.03, 0, 0.3, 0.8, LUOI)
      BOX(P, 0.2, 0.2, 0.02, 0.15, 0.58, 0.665, den)
      MAT(P, 0.14, 0.58, 0.675, 0.09, 0.12)
      // đuôi vểnh cao đang vẫy, chóp đen
      THANH(P, [0, 0.58, -0.44], [0, 0.92, -0.6], 0.08, 0.08, long); BOX(P, 0.09, 0.1, 0.09, 0, 0.94, -0.61, den)
    }),
  },
  {
    ma: 'thu-meo-den', ten: 'Mèo đen', nhom: 'cung', bac: 'thuong', cao: 0.83, dai: 0.76, rong: 2,
    ve: co(0.68, (P, o) => {
      const den = o.mau || '#2e2a3a', den2 = nhat(den, 0.14), mat = o.pick(['#d8e04a', '#7fe0a0', '#ffc23d'])
      // thân CONG vồng lưng (ba khúc) + lông sống lưng dựng
      BOX(P, 0.36, 0.3, 0.26, 0, 0.5, 0.12, den); BOX(P, 0.36, 0.3, 0.3, 0, 0.62, -0.12, den); BOX(P, 0.36, 0.3, 0.26, 0, 0.5, -0.36, den)
      MZY(P, [[0.1, 0.77], [0, 0.9], [-0.08, 0.77], [-0.16, 0.88], [-0.26, 0.77]], 0.08, 0, den2)
      BOX(P, 0.16, 0.14, 0.03, 0, 0.46, 0.255, KEM)                                        // túm lông trắng ở ngực
      // bốn chân dài nhón thẳng, bàn chân trắng
      for (const sx of [-0.12, 0.12]) for (const sz of [0.16, -0.4]) { BOX(P, 0.1, 0.38, 0.1, sx, 0.19, sz, den); BOX(P, 0.11, 0.06, 0.12, sx, 0.03, sz + 0.01, KEM) }
      // đầu
      BOX(P, 0.5, 0.4, 0.4, 0, 0.78, 0.36, den)
      // tai nhọn to
      for (const s of [-1, 1]) { MXY(P, [[s * 0.25, 0.96], [s * 0.05, 0.96], [s * 0.21, 1.2]], 0.1, 0.34, den); MXY(P, [[s * 0.21, 0.97], [s * 0.11, 0.97], [s * 0.19, 1.1]], 0.02, 0.395, HONG) }
      // mặt: mắt sáng có con ngươi dọc, mũi hồng
      for (const s of [-1, 1]) { BOX(P, 0.13, 0.13, 0.04, s * 0.13, 0.8, 0.56, mat); BOX(P, 0.04, 0.09, 0.03, s * 0.13, 0.8, 0.57, DEN) }
      BOX(P, 0.06, 0.04, 0.04, 0, 0.7, 0.565, HONG)
      // đuôi dựng đứng, chóp xù
      BOX(P, 0.12, 0.5, 0.12, 0, 0.86, -0.46, den); BOX(P, 0.15, 0.18, 0.15, 0, 1.13, -0.46, den)
    }),
  },
  {
    ma: 'thu-soc-chuot', ten: 'Sóc chuột', nhom: 'cung', bac: 'thuong', cao: 0.61, dai: 0.64, rong: 2,
    ve: co(0.6, (P, o) => {
      const long = o.mau || o.pick(['#c98a4a', '#b8804a', '#d9a05a']), soc = '#4a3020', sang = nhat(long, 0.5)
      // thân BỐN CHÂN chạm đất + bụng kem
      BOX(P, 0.4, 0.34, 0.6, 0, 0.3, -0.1, long)
      BOX(P, 0.3, 0.06, 0.5, 0, 0.13, -0.1, KEM)
      // năm sọc dọc lưng: sẫm – kem – sẫm – kem – sẫm
      BOX(P, 0.06, 0.03, 0.62, 0, 0.48, -0.1, soc)
      for (const s of [-1, 1]) { BOX(P, 0.05, 0.03, 0.62, s * 0.07, 0.48, -0.1, KEM); BOX(P, 0.05, 0.03, 0.62, s * 0.13, 0.475, -0.1, soc) }
      // bốn chân ngắn
      for (const sx of [-0.14, 0.14]) for (const sz of [0.1, -0.3]) BOX(P, 0.1, 0.14, 0.12, sx, 0.07, sz, long)
      // đầu + hai má phồng đầy hạt
      BOX(P, 0.44, 0.36, 0.36, 0, 0.44, 0.36, long)
      for (const s of [-1, 1]) BOX(P, 0.16, 0.18, 0.2, s * 0.25, 0.36, 0.4, sang)
      // hai tai tròn nhỏ
      for (const s of [-1, 1]) BOX(P, 0.1, 0.1, 0.05, s * 0.15, 0.66, 0.3, long)
      // mặt
      MAT(P, 0.12, 0.49, 0.545, 0.08, 0.1)
      BOX(P, 0.06, 0.04, 0.03, 0, 0.4, 0.55, DEN)
      // đuôi dựng thẳng có sọc giữa, chóp nhạt
      BOX(P, 0.16, 0.5, 0.12, 0, 0.66, -0.44, long); BOX(P, 0.06, 0.5, 0.13, 0, 0.66, -0.44, soc); BOX(P, 0.17, 0.12, 0.13, 0, 0.95, -0.44, sang)
    }),
  },
]

export const DANH_MUC = [...CUNG, ...SO_THU_THUONG, ...SO_THU_HIEM, ...SO_THU_SU_THI, ...SO_THU_HUYEN_THOAI, ...CA, ...BIEN, ...CHIM, ...NONG_TRAI, ...KY_THU, ...CA_SONG_HO, ...CA_BIEN, ...CA_HIEM, ...VUNG, ...TRUNG, ...CHIM_2, ...KY_THU_2, ...CUNG_2]
