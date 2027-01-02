// KHO HÌNH — MẢNG TRANG TRÍ: đồ ngoài phố (nhom 'pho') · đồ sân nhà (nhom 'san') · đồ theo dịp (nhom 'le-hoi'). Luật: PHONG-CACH.md.
// Chưa có gì của file này được ../main.js nhập.
// Món đặt ở gốc toạ độ, đáy chạm y=0, MẶT TRƯỚC hướng +z. Món có phần đổi màu được: `o.mau` (không truyền thì lấy ngẫu nhiên trong MAU.tuoi).
// Món ngồi / nằm lên được có thêm `ngoi: [[x, y, z], …]` = toạ độ điểm hông của từng chỗ.
// Mã của mảng này KHÔNG có tiền tố (theo hai mã mẫu `ghe-da`, `den-duong`) và tránh các đầu `cay-`, `xe-`, `nha-` của mảng khác.
// CẦN THÊM Ở LÕI: các hàm dựng hình ở khối "HÀM TẠM" ngay dưới (HOPX hộp xoay tự do · THANH thanh nối hai điểm · COT cột hở đầu ·
//   TRUN trụ nằm · NON nón · VOM vòm nửa cầu · HAT hạt 8 mặt · DIA đĩa phẳng · VANH vành rỗng lòng · VONG vòng xuyến · DUN hình phẳng đùn dày).
//   Mảng khác chắc cũng cần; đưa vào loi.js thì xoá khối này và nhập từ lõi.
import * as THREE from 'three'
import { BOX, CYL, BALL, GABLE, HIP, THEM, MAU } from './loi.js'

// ── HÀM TẠM (chờ đưa vào lõi) ──
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _q = new THREE.Quaternion(), _Y = new THREE.Vector3(0, 1, 0)
// hộp xoay tự do: xoay quanh x (rx) rồi z (rz) rồi trục đứng (ry); (x, y, z) là tâm — 12 tam giác
const HOPX = (P, w, h, d, x, y, z, col, rx = 0, rz = 0, ry = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col) }
// thanh nối điểm a → b, dày t. seg = 0: thanh vuông (12 tam giác); seg > 0: ống tròn seg cạnh hở hai đầu (2 × seg)
const THANH = (P, a, b, t, col, seg = 0) => {
  _a.set(a[0], a[1], a[2]); _b.set(b[0], b[1], b[2]); const L = _a.distanceTo(_b)
  const g = seg ? new THREE.CylinderGeometry(t / 2, t / 2, L, seg, 1, true) : new THREE.BoxGeometry(t, L, t)
  _q.setFromUnitVectors(_Y, _b.sub(_a).normalize()); g.applyQuaternion(_q)
  g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); THEM(P, g, col)
}
// cột đứng hở hai đầu, đáy ở y0 (2 × seg tam giác) — chỉ dùng khi đầu cột có thứ khác che
const COT = (P, r, h, x, y0, z, col, seg = 6, rTren = r) => { const g = new THREE.CylinderGeometry(rTren, r, h, seg, 1, true); g.translate(x, y0 + h / 2, z); THEM(P, g, col) }
// trụ nằm ngang, trục theo 'x' hoặc 'z'; (x, y, z) là tâm; ho = true thì hở hai đầu
const TRUN = (P, r, L, x, y, z, col, seg = 6, truc = 'x', ho = false, r2 = r) => { const g = new THREE.CylinderGeometry(r2, r, L, seg, 1, ho); if (truc === 'x') g.rotateZ(-Math.PI / 2); else g.rotateX(Math.PI / 2); g.translate(x, y, z); THEM(P, g, col) }
// nón đứng, đáy ở y0 (2 × seg tam giác)
const NON = (P, r, h, x, y0, z, col, seg = 6) => CYL(P, 0, r, h, x, y0 + h / 2, z, col, seg)
// vòm nửa cầu không đáy, đáy vòm ở y0 (3 × seg tam giác)
const VOM = (P, r, x, y0, z, col, seg = 6, sy = 1, sx = 1, sz = 1) => { const g = new THREE.SphereGeometry(r, seg, 2, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(sx, sy, sz); g.translate(x, y0, z); THEM(P, g, col) }
// hạt 8 mặt (hoa nhỏ, quả, núm) — 8 tam giác
const HAT = (P, r, x, y, z, col, sx = 1, sy = 1, sz = 1) => { const g = new THREE.OctahedronGeometry(r, 0); g.scale(sx, sy, sz); g.translate(x, y, z); THEM(P, g, col) }
// đĩa phẳng nằm ngang nhìn từ trên (seg tam giác)
const DIA = (P, r, x, y, z, col, seg = 8) => { const g = new THREE.CircleGeometry(r, seg); g.rotateX(-Math.PI / 2); g.translate(x, y, z); THEM(P, g, col) }
// vành rỗng lòng (thành giếng, thành bể): bán kính ngoài rN, trong rT, cao h, đáy ở y0 (6 × seg tam giác)
const VANH = (P, rN, rT, h, x, y0, z, col, seg = 8) => {
  let g = new THREE.LatheGeometry([new THREE.Vector2(rN, 0), new THREE.Vector2(rN, h), new THREE.Vector2(rT, h), new THREE.Vector2(rT, 0)], seg)
  g = g.toNonIndexed(); g.computeVertexNormals(); g.translate(x, y0, z); THEM(P, g, col)
}
// vòng xuyến: nam = true thì nằm ngang, không thì dựng đứng nhìn từ +z (6 × seg tam giác)
const VONG = (P, R, t, x, y, z, col, seg = 8, nam = false) => { const g = new THREE.TorusGeometry(R, t, 3, seg); if (nam) g.rotateX(Math.PI / 2); g.translate(x, y, z); THEM(P, g, col) }
// hình phẳng đùn dày: pts = [[x, y], …] trong mặt đứng XY, dày `day` theo z; nam = true thì đặt nằm (mặt hình ngửa lên trời)
const DUN = (P, pts, day, x, y, z, col, ry = 0, nam = false) => {
  const s = new THREE.Shape(); pts.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]))); s.closePath()
  const g = new THREE.ExtrudeGeometry(s, { depth: day, bevelEnabled: false }); g.translate(0, 0, -day / 2)
  if (nam) g.rotateX(-Math.PI / 2); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col)
}
const SAO = (R) => Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.45 : R; return [r * Math.cos(a), r * Math.sin(a)] })
const TIM = (s) => [[0, -0.5], [0.5, 0.05], [0.5, 0.3], [0.28, 0.5], [0, 0.3], [-0.28, 0.5], [-0.5, 0.3], [-0.5, 0.05]].map((p) => [p[0] * s, p[1] * s])
const MUI_TEN = [[-0.12, -0.16], [0.72, -0.16], [1.0, 0], [0.72, 0.16], [-0.12, 0.16]]

// ── màu ──
const G = MAU.go, D = MAU.da, X = MAU.xam, LA = MAU.la, KEM = MAU.kem, DEN = MAU.den, KL = MAU.kimLoai, VANG = MAU.vang, SANG = MAU.denVang, KINH = MAU.kinh, NUOC = MAU.nuoc[0], T = MAU.tuoi
// màu riêng của mảng trang trí
const ROM = '#e3c16f', BAO = '#ecd9a8'
const HOA_DAO = [MAU.hoaAnhDao, '#ff8fab'], HOA_MAI = '#ffd23f', DAT_NUNG = '#c9774f', LAT = '#e9dfa8'
const TT = { do: '#e2504a', doDam: '#b83b3b', cam: '#ff9a3c', hong: '#ff8fab', xanh: '#3f7cac', xanhLa: '#5fb869', dat: '#7b5a3e', tuyet: '#f1f6fb', mia: '#b7c96a', banh: '#5d9c4a', men: '#4f8fc0' }
const mauCua = (o) => o.mau || o.pick(T)

export const NGAN_SACH = 200 // tam giác tối đa một món

// ════════ ĐỒ NGOÀI PHỐ ════════
const PHO = [
  {
    ma: 'ghe-da', ten: 'Ghế đá công viên', nhom: 'pho', rong: 4, ngoi: [[-0.6, 0.68, 0.05], [0.6, 0.68, 0.05]],
    ve: (P) => { BOX(P, 2.2, 0.15, 0.7, 0, 0.6, 0, '#c98b5e'); BOX(P, 2.2, 0.6, 0.12, 0, 1.0, -0.3, '#c98b5e'); BOX(P, 0.15, 0.5, 0.6, -0.9, 0.3, 0, '#8a5a3c'); BOX(P, 0.15, 0.5, 0.6, 0.9, 0.3, 0, '#8a5a3c') },
  },
  {
    ma: 'den-duong', ten: 'Đèn đường', nhom: 'pho', rong: 3,
    ve: (P) => { CYL(P, 0.2, 0.26, 0.3, 0, 0.15, 0, X[1], 6); CYL(P, 0.1, 0.12, 3.2, 0, 1.6, 0, X[1], 6); BALL(P, 0.4, 0, 3.4, 0, SANG); NON(P, 0.34, 0.2, 0, 3.7, 0, X[1], 6) },
  },
  {
    ma: 'den-thap', ten: 'Đèn thấp lối đi', nhom: 'pho', rong: 2,
    ve: (P) => { CYL(P, 0.2, 0.24, 0.2, 0, 0.1, 0, X[1], 6); CYL(P, 0.13, 0.15, 0.6, 0, 0.5, 0, X[1], 6); CYL(P, 0.26, 0.2, 0.4, 0, 1.0, 0, SANG, 6); NON(P, 0.3, 0.16, 0, 1.2, 0, X[1], 6) },
  },
  {
    ma: 'thung-rac', ten: 'Thùng rác phân loại', nhom: 'pho', rong: 3,
    ve: (P) => {
      [[-0.36, TT.xanhLa], [0.36, T[1]]].forEach(([x, c]) => {
        BOX(P, 0.5, 0.1, 0.44, x, 0.05, 0, X[0]); BOX(P, 0.62, 0.8, 0.56, x, 0.5, 0, c)
        HOPX(P, 0.68, 0.1, 0.64, x, 0.98, 0, c, 0.2); BOX(P, 0.64, 0.05, 0.58, x, 0.9, 0, X[0]); BOX(P, 0.34, 0.1, 0.04, x, 0.68, 0.28, DEN)
      })
    },
  },
  {
    ma: 'hom-thu', ten: 'Hòm thư phố', nhom: 'pho', rong: 3,
    ve: (P, o) => {
      const mau = mauCua(o)
      CYL(P, 0.36, 0.4, 0.12, 0, 0.06, 0, DEN, 8); CYL(P, 0.32, 0.32, 0.95, 0, 0.595, 0, mau, 8)
      CYL(P, 0.38, 0.38, 0.08, 0, 1.11, 0, DEN, 8); VOM(P, 0.34, 0, 1.15, 0, mau, 8, 0.75)
      BOX(P, 0.34, 0.07, 0.06, 0, 0.92, 0.31, DEN); BOX(P, 0.26, 0.2, 0.04, 0, 0.62, 0.315, KEM)
    },
  },
  {
    ma: 'bien-chi-duong', ten: 'Biển chỉ đường', nhom: 'pho', rong: 4,
    ve: (P) => {
      BOX(P, 0.4, 0.12, 0.4, 0, 0.06, 0, D[1]); CYL(P, 0.07, 0.09, 2.7, 0, 1.45, 0, G[1], 6); HAT(P, 0.14, 0, 2.88, 0, VANG)
      DUN(P, MUI_TEN, 0.18, 0, 2.5, 0, T[2]); DUN(P, MUI_TEN, 0.18, 0, 2.1, 0, T[1], Math.PI); DUN(P, MUI_TEN, 0.18, 0, 1.7, 0, T[0], -Math.PI / 3)
    },
  },
  {
    ma: 'bien-ten-pho', ten: 'Biển tên phố', nhom: 'pho', rong: 4,
    ve: (P) => {
      CYL(P, 0.16, 0.2, 0.15, 0, 0.075, 0, X[0], 6); CYL(P, 0.06, 0.07, 2.6, 0, 1.4, 0, X[1], 6); HAT(P, 0.12, 0, 2.76, 0, KL)
      BOX(P, 1.4, 0.42, 0.05, 0.75, 2.42, 0, KEM); BOX(P, 1.3, 0.32, 0.08, 0.75, 2.42, 0, TT.xanh); BOX(P, 0.8, 0.08, 0.1, 0.75, 2.42, 0, KEM)
      BOX(P, 0.05, 0.42, 1.4, 0, 1.92, 0.75, KEM); BOX(P, 0.08, 0.32, 1.3, 0, 1.92, 0.75, TT.xanh); BOX(P, 0.1, 0.08, 0.8, 0, 1.92, 0.75, KEM)
    },
  },
  {
    ma: 'tram-xe', ten: 'Trạm chờ xe', nhom: 'pho', rong: 5, ngoi: [[-0.8, 0.66, -0.05], [0, 0.66, -0.05], [0.8, 0.66, -0.05]],
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 3.6, 0.14, 1.6, 0, 2.5, 0.1, mau); BOX(P, 3.7, 0.1, 1.7, 0, 2.4, 0.1, KEM)
      BOX(P, 0.14, 2.4, 0.14, -1.6, 1.2, -0.5, X[1]); BOX(P, 0.14, 2.4, 0.14, 1.6, 1.2, -0.5, X[1])
      BOX(P, 3.06, 1.3, 0.06, 0, 1.45, -0.5, KINH); BOX(P, 3.06, 0.5, 0.08, 0, 0.55, -0.5, KEM)
      BOX(P, 2.4, 0.12, 0.5, 0, 0.6, -0.1, G[3]); BOX(P, 0.12, 0.54, 0.4, -0.9, 0.27, -0.1, X[1]); BOX(P, 0.12, 0.54, 0.4, 0.9, 0.27, -0.1, X[1])
      BOX(P, 0.1, 2.6, 0.1, 2.15, 1.3, 0.6, X[1]); TRUN(P, 0.36, 0.1, 2.15, 2.8, 0.6, TT.xanh, 8, 'z'); TRUN(P, 0.2, 0.13, 2.15, 2.8, 0.6, KEM, 6, 'z')
    },
  },
  {
    ma: 'quay-hang', ten: 'Quầy hàng mái bạt', nhom: 'pho', rong: 4,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 2.4, 0.9, 1.0, 0, 0.45, 0, G[3]); BOX(P, 2.6, 0.1, 1.2, 0, 0.95, 0, KEM)
      for (const x of [-1.15, 1.15]) { COT(P, 0.06, 1.65, x, 1.0, -0.5, G[1], 4); COT(P, 0.06, 1.35, x, 1.0, 0.5, G[1], 4) }
      for (let i = 0; i < 5; i++) HOPX(P, 0.56, 0.08, 1.7, -1.12 + i * 0.56, 2.48, 0.05, i % 2 ? KEM : mau, 0.2)
      BOX(P, 2.8, 0.2, 0.06, 0, 2.24, 0.9, mau)
      BOX(P, 0.6, 0.16, 0.6, -0.7, 1.08, 0.1, TT.cam); BOX(P, 0.6, 0.16, 0.6, 0, 1.08, 0.1, TT.xanhLa); BALL(P, 0.26, 0.75, 1.22, 0.1, TT.do)
    },
  },
  {
    ma: 'quay-nuoc-mia', ten: 'Xe nước mía', nhom: 'pho', rong: 4,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 1.9, 0.75, 0.95, 0, 0.8, 0, mau); BOX(P, 2.0, 0.08, 1.05, 0, 1.2, 0, KL)
      TRUN(P, 0.42, 0.12, -0.45, 0.42, -0.55, DEN, 8, 'z'); TRUN(P, 0.42, 0.12, -0.45, 0.42, 0.55, DEN, 8, 'z')
      THANH(P, [-0.95, 1.0, 0.4], [-1.45, 1.3, 0.4], 0.07, X[0], 3); THANH(P, [-0.95, 1.0, -0.4], [-1.45, 1.3, -0.4], 0.07, X[0], 3); BOX(P, 0.08, 0.08, 0.9, -1.45, 1.3, 0, X[0])
      COT(P, 0.05, 1.3, -0.92, 1.24, 0, X[1], 3); COT(P, 0.05, 1.3, 0.92, 1.24, 0, X[1], 3); BOX(P, 2.3, 0.1, 1.3, 0, 2.58, 0, mau)
      for (let i = 0; i < 3; i++) THANH(P, [1.08 + i * 0.1, 0, -0.25 + i * 0.2], [1.2 + i * 0.16, 3.0 - i * 0.2, -0.35 + i * 0.3], 0.12, TT.mia, 4)
      BOX(P, 0.5, 0.4, 0.5, -0.25, 1.44, 0, KL); TRUN(P, 0.2, 0.06, -0.25, 1.5, 0.28, TT.do, 5, 'z')
    },
  },
  {
    ma: 'cot-co', ten: 'Cột cờ', nhom: 'pho', rong: 3,
    ve: (P) => {
      BOX(P, 1.2, 0.2, 1.2, 0, 0.1, 0, D[1]); BOX(P, 0.8, 0.2, 0.8, 0, 0.3, 0, D[2])
      CYL(P, 0.05, 0.07, 4.8, 0, 2.8, 0, KL, 6); HAT(P, 0.14, 0, 5.3, 0, VANG)
      BOX(P, 1.5, 1.0, 0.05, 0.82, 4.6, 0, TT.do); DUN(P, SAO(0.3), 0.08, 0.82, 4.58, 0, VANG)
    },
  },
  {
    ma: 'bon-hoa', ten: 'Bồn hoa', nhom: 'pho', rong: 4,
    ve: (P, o) => {
      BOX(P, 2.6, 0.5, 1.1, 0, 0.25, 0, MAU.gach[1]); BOX(P, 2.8, 0.12, 1.3, 0, 0.5, 0, KEM); BOX(P, 2.4, 0.1, 0.9, 0, 0.58, 0, TT.dat)
      BALL(P, 0.42, -0.75, 0.85, 0, LA[1], 1.2, 0.8, 1); BALL(P, 0.5, 0, 0.92, 0, LA[0], 1.2, 0.8, 1); BALL(P, 0.42, 0.75, 0.85, 0, LA[2], 1.2, 0.8, 1)
      for (const [x, y, z] of [[-0.95, 1.12, 0.15], [-0.55, 1.2, -0.1], [-0.15, 1.3, 0.2], [0.25, 1.32, -0.12], [0.6, 1.2, 0.18], [0.98, 1.12, -0.05]]) HAT(P, 0.17, x, y, z, o.pick(T))
    },
  },
  {
    ma: 'voi-nuoc', ten: 'Vòi nước công cộng', nhom: 'pho', rong: 3,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 0.5, 1.0, 0.4, 0, 0.5, -0.3, D[1]); BOX(P, 0.6, 0.1, 0.5, 0, 1.05, -0.3, D[2])
      THANH(P, [0, 0.8, -0.12], [0, 0.8, 0.29], 0.08, KL); THANH(P, [0, 0.84, 0.25], [0, 0.62, 0.25], 0.08, KL); BOX(P, 0.24, 0.06, 0.06, 0, 0.9, 0, TT.do)
      BOX(P, 0.9, 0.2, 0.7, 0, 0.1, 0.3, D[0]); BOX(P, 0.7, 0.04, 0.5, 0, 0.21, 0.3, NUOC)
      CYL(P, 0.22, 0.16, 0.32, 0.8, 0.16, 0.3, mau, 6); DIA(P, 0.18, 0.8, 0.325, 0.3, NUOC, 6)
    },
  },
  {
    ma: 'cot-dong-ho', ten: 'Cột đồng hồ', nhom: 'pho', rong: 3,
    ve: (P, o) => {
      const mau = mauCua(o)
      CYL(P, 0.22, 0.28, 0.3, 0, 0.15, 0, X[0], 6); CYL(P, 0.08, 0.1, 2.2, 0, 1.4, 0, X[0], 6)
      TRUN(P, 0.55, 0.3, 0, 3.0, 0, mau, 8, 'z'); TRUN(P, 0.44, 0.34, 0, 3.0, 0, KEM, 8, 'z')
      BOX(P, 0.06, 0.32, 0.38, 0, 3.13, 0, DEN); BOX(P, 0.24, 0.06, 0.38, 0.1, 3.0, 0, DEN); HAT(P, 0.14, 0, 3.62, 0, VANG)
    },
  },
  {
    ma: 'bang-tin', ten: 'Bảng tin', nhom: 'pho', rong: 4,
    ve: (P) => {
      BOX(P, 0.14, 2.0, 0.14, -1.0, 1.0, 0, G[1]); BOX(P, 0.14, 2.0, 0.14, 1.0, 1.0, 0, G[1])
      BOX(P, 2.0, 1.2, 0.08, 0, 1.35, 0, G[3]); GABLE(P, 2.7, 0.45, 0.55, 0, 2.0, 0, TT.doDam)
      BOX(P, 0.5, 0.6, 0.1, -0.6, 1.45, 0, KEM); BOX(P, 0.4, 0.4, 0.1, 0.05, 1.62, 0, T[7]); BOX(P, 0.45, 0.55, 0.1, 0.62, 1.4, 0, T[2]); BOX(P, 0.4, 0.3, 0.1, 0.05, 1.07, 0, T[0])
    },
  },
  {
    ma: 'gia-xe-dap', ten: 'Giá để xe đạp', nhom: 'pho', rong: 4,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 3.0, 0.08, 0.14, 0, 0.04, -0.35, X[0]); BOX(P, 3.0, 0.08, 0.14, 0, 0.04, 0.35, X[0])
      for (const x of [-1.05, -0.35, 0.35, 1.05]) { BOX(P, 0.12, 0.85, 0.12, x, 0.45, -0.35, mau); BOX(P, 0.12, 0.85, 0.12, x, 0.45, 0.35, mau); BOX(P, 0.12, 0.12, 0.82, x, 0.87, 0, mau) }
    },
  },
  {
    ma: 'o-che-nang', ten: 'Ô che nắng', nhom: 'pho', rong: 4,
    ve: (P, o) => {
      const mau = mauCua(o)
      CYL(P, 0.35, 0.4, 0.2, 0, 0.1, 0, D[0], 6); COT(P, 0.05, 2.1, 0, 0.2, 0, G[2], 5); CYL(P, 0.7, 0.7, 0.08, 0, 0.8, 0, KEM, 8)
      CYL(P, 1.7, 1.7, 0.14, 0, 2.2, 0, KEM, 8); NON(P, 1.7, 0.7, 0, 2.27, 0, mau, 8); HAT(P, 0.12, 0, 3.02, 0, KEM)
    },
  },
  {
    ma: 'ban-co-da', ten: 'Bàn cờ đá', nhom: 'pho', rong: 4, ngoi: [[-1.0, 0.58, 0], [1.0, 0.58, 0]],
    ve: (P) => {
      CYL(P, 0.25, 0.35, 0.7, 0, 0.35, 0, D[0], 6); BOX(P, 1.1, 0.12, 1.1, 0, 0.76, 0, D[2]); BOX(P, 0.84, 0.03, 0.84, 0, 0.83, 0, KEM)
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) BOX(P, 0.21, 0.02, 0.21, -0.315 + i * 0.21, 0.85, -0.315 + j * 0.21, X[0])
      CYL(P, 0.26, 0.3, 0.55, -1.0, 0.275, 0, D[1], 6); CYL(P, 0.26, 0.3, 0.55, 1.0, 0.275, 0, D[1], 6)
    },
  },
  {
    ma: 'cau-truot', ten: 'Cầu trượt', nhom: 'pho', rong: 5,
    ve: (P, o) => {
      const mau = mauCua(o), rz = -0.487
      BOX(P, 0.9, 0.1, 0.9, -0.6, 1.5, 0, G[3])
      for (const x of [-1.0, -0.2]) for (const z of [-0.4, 0.4]) BOX(P, 0.1, 2.2, 0.1, x, 1.1, z, KEM)
      BOX(P, 0.9, 0.08, 0.08, -0.6, 2.2, -0.4, KEM); BOX(P, 0.9, 0.08, 0.08, -0.6, 2.2, 0.4, KEM)
      HOPX(P, 2.9, 0.08, 0.7, 1.12, 0.8, 0, mau, 0, rz); HOPX(P, 2.9, 0.24, 0.07, 1.12, 0.9, -0.36, mau, 0, rz); HOPX(P, 2.9, 0.24, 0.07, 1.12, 0.9, 0.36, mau, 0, rz)
      BOX(P, 0.5, 0.08, 0.7, 2.62, 0.12, 0, mau)
      THANH(P, [-1.05, 1.5, -0.3], [-1.7, 0, -0.3], 0.08, G[1]); THANH(P, [-1.05, 1.5, 0.3], [-1.7, 0, 0.3], 0.08, G[1])
      for (const t of [0.25, 0.5, 0.75]) BOX(P, 0.12, 0.06, 0.6, -1.05 - 0.65 * t, 1.5 * (1 - t), 0, G[1])
    },
  },
  {
    ma: 'xich-du-cong-vien', ten: 'Xích đu công viên', nhom: 'pho', rong: 5, ngoi: [[-0.7, 0.66, 0], [0.7, 0.66, 0]],
    ve: (P, o) => {
      const mau = mauCua(o)
      for (const x of [-1.6, 1.6]) for (const z of [-0.85, 0.85]) THANH(P, [x, 2.4, 0], [x, 0, z], 0.12, mau)
      BOX(P, 3.4, 0.12, 0.12, 0, 2.4, 0, mau)
      for (const x of [-0.7, 0.7]) { BOX(P, 0.6, 0.08, 0.3, x, 0.6, 0, G[3]); THANH(P, [x - 0.27, 0.6, 0], [x - 0.27, 2.4, 0], 0.05, X[2], 3); THANH(P, [x + 0.27, 0.6, 0], [x + 0.27, 2.4, 0], 0.05, X[2], 3) }
    },
  },
  {
    ma: 'bap-benh', ten: 'Bập bênh', nhom: 'pho', rong: 5, ngoi: [[-1.4, 0.5, 0], [1.4, 0.96, 0]],
    ve: (P, o) => {
      const mau = mauCua(o), rz = 0.16, s = Math.sin(rz), c = Math.cos(rz)
      GABLE(P, 0.8, 0.6, 0.4, 0, 0, 0, X[1]); HOPX(P, 3.4, 0.1, 0.3, 0, 0.62, 0, mau, 0, rz)
      for (const k of [-1, 1]) {
        const y = 0.62 + k * 1.45 * s
        HOPX(P, 0.5, 0.08, 0.42, k * 1.45 * c, y + 0.09, 0, KEM, 0, rz)
        BOX(P, 0.06, 0.36, 0.06, k * 1.05, 0.62 + k * 1.05 * s + 0.22, 0, X[0]); BOX(P, 0.06, 0.06, 0.42, k * 1.05, 0.62 + k * 1.05 * s + 0.4, 0, X[0])
      }
    },
  },
  {
    ma: 'thung-gop-y', ten: 'Thùng thư góp ý', nhom: 'pho', rong: 3,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 0.4, 0.1, 0.4, 0, 0.05, 0, D[1]); BOX(P, 0.12, 1.1, 0.12, 0, 0.6, 0, G[1])
      BOX(P, 0.7, 0.6, 0.45, 0, 1.4, 0, mau); GABLE(P, 0.9, 0.3, 0.6, 0, 1.7, 0, G[0])
      BOX(P, 0.4, 0.06, 0.04, 0, 1.6, 0.225, DEN); DUN(P, TIM(0.3), 0.05, 0, 1.33, 0.24, KEM)
    },
  },
  {
    ma: 'tru-cuu-hoa', ten: 'Trụ nước cứu hoả', nhom: 'pho', rong: 2,
    ve: (P) => {
      CYL(P, 0.3, 0.32, 0.1, 0, 0.05, 0, X[0], 8); CYL(P, 0.22, 0.24, 0.7, 0, 0.45, 0, TT.do, 8); CYL(P, 0.27, 0.27, 0.08, 0, 0.82, 0, TT.doDam, 8)
      VOM(P, 0.23, 0, 0.86, 0, TT.do, 8, 0.8); HAT(P, 0.08, 0, 1.08, 0, KL)
      TRUN(P, 0.11, 0.74, 0, 0.55, 0, TT.doDam, 6, 'x'); TRUN(P, 0.13, 0.2, 0, 0.5, 0.28, KL, 6, 'z')
    },
  },
  {
    ma: 'tu-sach-pho', ten: 'Tủ sách phố', nhom: 'pho', rong: 3,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 0.5, 0.1, 0.5, 0, 0.05, 0, D[1]); BOX(P, 0.14, 1.0, 0.14, 0, 0.6, 0, G[1])
      BOX(P, 1.0, 0.9, 0.5, 0, 1.55, 0, mau); GABLE(P, 1.3, 0.4, 0.7, 0, 2.0, 0, TT.doDam)
      BOX(P, 0.84, 0.72, 0.04, 0, 1.55, 0.24, KEM); BOX(P, 0.84, 0.05, 0.08, 0, 1.55, 0.24, G[1])
      for (let i = 0; i < 3; i++) { BOX(P, 0.13, 0.28, 0.07, -0.27 + i * 0.15, 1.72, 0.25, o.pick(T)); BOX(P, 0.13, 0.28, 0.07, -0.03 + i * 0.15, 1.36, 0.25, o.pick(T)) }
    },
  },
  {
    ma: 'coc-tieu', ten: 'Cọc tiêu và rào chắn', nhom: 'pho', rong: 3,
    ve: (P) => {
      for (const x of [-0.8, 0.8]) { BOX(P, 0.5, 0.06, 0.5, x, 0.03, 0, TT.cam); NON(P, 0.2, 0.8, x, 0.06, 0, TT.cam, 6); COT(P, 0.15, 0.16, x, 0.3, 0, KEM, 6, 0.11) }
      for (let i = 0; i < 5; i++) BOX(P, 0.32, 0.16, 0.06, -0.64 + i * 0.32, 0.62, 0, i % 2 ? KEM : TT.do)
    },
  },
  {
    ma: 'den-giao-thong', ten: 'Đèn giao thông', nhom: 'pho', rong: 3,
    ve: (P) => {
      CYL(P, 0.2, 0.26, 0.25, 0, 0.125, 0, X[0], 6); CYL(P, 0.08, 0.1, 2.2, 0, 1.35, 0, X[1], 6); BOX(P, 0.5, 1.25, 0.4, 0, 3.05, 0, X[0])
      ;[[3.45, TT.do], [3.05, VANG], [2.65, TT.xanhLa]].forEach(([y, c]) => { BALL(P, 0.17, 0, y, 0.18, c, 1, 1, 0.6); BOX(P, 0.4, 0.05, 0.2, 0, y + 0.19, 0.28, X[0]) })
      BOX(P, 0.2, 0.25, 0.1, 0, 1.2, 0.12, VANG)
    },
  },
  {
    ma: 'may-ban-nuoc', ten: 'Máy bán nước', nhom: 'pho', rong: 3,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 1.1, 0.1, 0.8, 0, 0.05, 0, X[0]); BOX(P, 1.1, 1.85, 0.8, 0, 1.025, 0, mau); BOX(P, 1.2, 0.1, 0.9, 0, 2.0, 0.02, KEM)
      BOX(P, 0.66, 1.05, 0.04, -0.15, 1.3, 0.4, KEM)
      for (let j = 0; j < 3; j++) { BOX(P, 0.13, 0.3, 0.06, -0.37 + j * 0.22, 1.58, 0.41, o.pick(T)); BOX(P, 0.13, 0.3, 0.06, -0.37 + j * 0.22, 1.1, 0.41, o.pick(T)) }
      BOX(P, 0.2, 0.5, 0.04, 0.38, 1.45, 0.4, X[0]); BOX(P, 0.1, 0.1, 0.06, 0.38, 1.55, 0.4, TT.do); BOX(P, 0.7, 0.25, 0.04, -0.15, 0.45, 0.4, DEN)
    },
  },
  {
    ma: 'mam-quay', ten: 'Mâm quay', nhom: 'pho', rong: 4, ngoi: [[0, 0.42, 0.75], [0.75, 0.42, 0], [0, 0.42, -0.75], [-0.75, 0.42, 0]],
    ve: (P, o) => {
      const mau = mauCua(o)
      CYL(P, 0.2, 0.3, 0.23, 0, 0.115, 0, X[0], 6); CYL(P, 1.3, 1.3, 0.14, 0, 0.3, 0, mau, 8); DIA(P, 0.5, 0, 0.375, 0, KEM, 8)
      COT(P, 0.07, 0.9, 0, 0.37, 0, X[1], 5); HAT(P, 0.14, 0, 1.3, 0, VANG)
      for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, x = 1.05 * Math.sin(a), z = 1.05 * Math.cos(a); BOX(P, 0.07, 0.75, 0.07, x, 0.74, z, KEM); THANH(P, [x, 1.1, z], [0, 1.1, 0], 0.07, KEM) }
    },
  },
]

// ════════ ĐỒ SÂN NHÀ ════════
const SAN = [
  {
    ma: 'xich-du-san', ten: 'Xích đu ghế băng', nhom: 'san', rong: 4, ngoi: [[-0.45, 0.74, 0.03], [0.45, 0.74, 0.03]],
    ve: (P, o) => {
      const mau = mauCua(o)
      for (const x of [-1.25, 1.25]) for (const z of [-0.7, 0.7]) THANH(P, [x, 2.2, 0], [x, 0, z], 0.1, KEM)
      BOX(P, 2.7, 0.1, 0.1, 0, 2.2, 0, KEM); HOPX(P, 2.9, 0.06, 0.8, 0, 2.38, 0.36, mau, 0.3); HOPX(P, 2.9, 0.06, 0.8, 0, 2.38, -0.36, mau, -0.3)
      BOX(P, 1.8, 0.1, 0.55, 0, 0.6, 0, G[3]); BOX(P, 1.8, 0.55, 0.08, 0, 0.92, -0.27, G[3]); BOX(P, 1.7, 0.08, 0.45, 0, 0.68, 0.02, mau)
      BOX(P, 0.08, 0.3, 0.55, -0.9, 0.8, 0, G[3]); BOX(P, 0.08, 0.3, 0.55, 0.9, 0.8, 0, G[3])
      THANH(P, [-0.9, 0.9, 0], [-0.9, 2.2, 0], 0.05, X[2], 3); THANH(P, [0.9, 0.9, 0], [0.9, 2.2, 0], 0.05, X[2], 3)
    },
  },
  {
    ma: 'ban-ghe-vuon', ten: 'Bàn ghế vườn', nhom: 'san', rong: 4, ngoi: [[-1.0, 0.64, 0], [1.0, 0.64, 0]],
    ve: (P, o) => {
      const mau = mauCua(o)
      CYL(P, 0.3, 0.36, 0.08, 0, 0.04, 0, KEM, 6); COT(P, 0.06, 0.7, 0, 0.08, 0, KEM, 5); CYL(P, 0.62, 0.62, 0.07, 0, 0.8, 0, KEM, 8)
      for (const k of [-1, 1]) {
        BOX(P, 0.5, 0.08, 0.5, k * 1.0, 0.58, 0, mau); BOX(P, 0.08, 0.6, 0.5, k * 1.23, 0.9, 0, mau)
        BOX(P, 0.06, 0.54, 0.44, k * 0.8, 0.27, 0, KEM); BOX(P, 0.06, 0.54, 0.44, k * 1.2, 0.27, 0, KEM)
      }
      CYL(P, 0.08, 0.1, 0.2, 0, 0.94, 0, TT.men, 5); HAT(P, 0.14, 0, 1.14, 0, o.pick(T))
    },
  },
  {
    ma: 'vong', ten: 'Võng', nhom: 'san', rong: 5, ngoi: [[0, 0.66, 0]],
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 3.4, 0.1, 0.12, 0, 0.05, 0, G[1]); BOX(P, 0.12, 0.1, 1.1, -1.6, 0.05, 0, G[1]); BOX(P, 0.12, 0.1, 1.1, 1.6, 0.05, 0, G[1])
      THANH(P, [-1.2, 0.05, 0], [-1.85, 1.35, 0], 0.12, G[2]); THANH(P, [1.2, 0.05, 0], [1.85, 1.35, 0], 0.12, G[2])
      HOPX(P, 1.25, 0.06, 0.9, -1.225, 0.935, 0, mau, 0, -0.54); BOX(P, 1.45, 0.06, 0.9, 0, 0.62, 0, mau); HOPX(P, 1.25, 0.06, 0.9, 1.225, 0.935, 0, mau, 0, 0.54)
      BOX(P, 0.22, 0.07, 0.92, -0.4, 0.62, 0, KEM); BOX(P, 0.22, 0.07, 0.92, 0.4, 0.62, 0, KEM)
      HOPX(P, 0.4, 0.14, 0.6, -1.05, 0.95, 0, KEM, 0, -0.54)
    },
  },
  {
    ma: 'chuong-cho', ten: 'Chuồng chó', nhom: 'san', rong: 3,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 1.3, 0.1, 1.5, 0, 0.05, 0, G[1]); BOX(P, 1.1, 0.8, 1.3, 0, 0.5, 0, mau); GABLE(P, 1.5, 0.65, 1.6, 0, 0.9, 0, TT.doDam)
      BOX(P, 0.5, 0.36, 0.04, 0, 0.28, 0.65, DEN); TRUN(P, 0.25, 0.04, 0, 0.46, 0.65, DEN, 8, 'z'); BOX(P, 0.36, 0.12, 0.05, 0, 1.1, 0.8, KEM)
      CYL(P, 0.2, 0.15, 0.12, 0.9, 0.06, 0.9, T[2], 6); DIA(P, 0.15, 0.9, 0.125, 0.9, G[0], 6)
    },
  },
  {
    ma: 'ho-ca', ten: 'Hồ cá nhỏ', nhom: 'san', rong: 4,
    ve: (P) => {
      VANH(P, 1.4, 1.1, 0.22, 0, 0, 0, D[1], 8); DIA(P, 1.1, 0, 0.14, 0, NUOC, 8)
      BALL(P, 0.35, -1.15, 0.2, 0.75, D[0], 1.2, 0.8, 1); BALL(P, 0.28, 1.2, 0.18, -0.6, D[2]); BALL(P, 0.4, 0.3, 0.25, -1.3, D[0], 1.3, 0.8, 1)
      DIA(P, 0.3, -0.35, 0.16, 0.3, LA[1], 6); DIA(P, 0.22, 0.45, 0.16, -0.35, LA[2], 6); HAT(P, 0.12, -0.35, 0.22, 0.3, TT.hong)
      HAT(P, 0.14, 0.35, 0.16, 0.45, TT.cam, 1.8, 0.5, 0.8); HAT(P, 0.12, -0.5, 0.16, -0.45, KEM, 0.8, 0.5, 1.8)
      HAT(P, 0.12, 1.15, 0.5, 0.55, LA[0], 1, 4, 1); HAT(P, 0.1, 1.32, 0.4, 0.35, LA[1], 1, 4, 1)
    },
  },
  {
    ma: 'bu-nhin', ten: 'Bù nhìn rơm', nhom: 'san', rong: 3,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 0.1, 1.5, 0.1, 0, 0.75, 0, G[1]); BOX(P, 1.7, 0.1, 0.1, 0, 1.25, 0, G[1])
      BOX(P, 0.6, 0.7, 0.34, 0, 1.05, 0, mau); BOX(P, 0.5, 0.14, 0.3, 0, 0.66, 0, ROM)
      for (const k of [-1, 1]) { BOX(P, 0.45, 0.24, 0.26, k * 0.5, 1.25, 0, mau); BOX(P, 0.16, 0.16, 0.14, k * 0.88, 1.25, 0, ROM); BOX(P, 0.08, 0.08, 0.05, k * 0.12, 1.76, 0.3, DEN) }
      BALL(P, 0.36, 0, 1.72, 0, BAO); CYL(P, 0.58, 0.58, 0.05, 0, 2.0, 0, '#d9a441', 6); NON(P, 0.3, 0.35, 0, 2.02, 0, '#d9a441', 6)
    },
  },
  {
    ma: 'lo-nuong', ten: 'Lò nướng ngoài trời', nhom: 'san', rong: 3,
    ve: (P, o) => {
      const mau = mauCua(o)
      for (let i = 0; i < 3; i++) { const a = Math.PI / 6 + i * Math.PI * 2 / 3, sx = Math.sin(a), cz = Math.cos(a); THANH(P, [0.2 * sx, 0.62, 0.2 * cz], [0.45 * sx, 0, 0.45 * cz], 0.06, X[0]) }
      CYL(P, 0.5, 0.28, 0.3, 0, 0.75, 0, X[0], 8); VOM(P, 0.5, 0, 0.92, 0, mau, 8, 0.7); BOX(P, 0.2, 0.06, 0.08, 0, 1.3, 0, G[1])
      BOX(P, 0.5, 0.05, 0.4, 0.75, 0.88, 0, G[3]); HAT(P, 0.09, 0.68, 0.96, 0.05, TT.doDam); HAT(P, 0.09, 0.85, 0.96, -0.05, TT.xanhLa)
    },
  },
  {
    ma: 'gian-hoa', ten: 'Giàn hoa', nhom: 'san', rong: 4,
    ve: (P, o) => {
      const mau = mauCua(o)
      for (const x of [-1.0, 1.0]) for (const z of [-0.35, 0.35]) BOX(P, 0.12, 2.1, 0.12, x, 1.05, z, KEM)
      HOPX(P, 0.8, 0.1, 0.9, -0.7, 2.325, 0, KEM, 0, 0.64); BOX(P, 0.9, 0.1, 0.9, 0, 2.55, 0, KEM); HOPX(P, 0.8, 0.1, 0.9, 0.7, 2.325, 0, KEM, 0, -0.64)
      BALL(P, 0.4, -0.75, 2.5, 0, LA[1], 1.3, 0.7, 1.2); BALL(P, 0.45, 0.2, 2.72, 0, LA[0], 1.5, 0.6, 1.2); BALL(P, 0.3, 1.02, 1.9, 0, LA[2])
      for (const [x, y, z] of [[-0.95, 2.4, 0.4], [-0.5, 2.8, 0.35], [0, 2.98, -0.3], [0.5, 2.9, 0.4], [0.9, 2.5, -0.3], [1.12, 2.1, 0.28]]) HAT(P, 0.17, x, y, z, mau)
    },
  },
  {
    ma: 'chau-canh', ten: 'Chậu cây cảnh', nhom: 'san', rong: 3,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 0.9, 0.08, 0.6, 0, 0.46, 0, G[1]); BOX(P, 0.08, 0.42, 0.5, -0.35, 0.21, 0, G[1]); BOX(P, 0.08, 0.42, 0.5, 0.35, 0.21, 0, G[1])
      BOX(P, 0.8, 0.22, 0.5, 0, 0.61, 0, mau); BOX(P, 0.86, 0.06, 0.56, 0, 0.72, 0, KEM); BOX(P, 0.7, 0.04, 0.4, 0, 0.76, 0, TT.dat)
      THANH(P, [-0.15, 0.76, 0], [0.1, 1.15, 0], 0.12, G[0]); THANH(P, [0.1, 1.15, 0], [-0.25, 1.5, 0], 0.1, G[0]); THANH(P, [0.1, 1.15, 0], [0.5, 1.3, 0], 0.08, G[0])
      BALL(P, 0.34, -0.3, 1.62, 0, LA[0], 1.4, 0.6, 1.2); BALL(P, 0.26, 0.58, 1.38, 0, LA[1], 1.4, 0.6, 1.2); BALL(P, 0.22, 0.05, 1.85, 0, LA[2], 1.4, 0.6, 1.2)
    },
  },
  {
    ma: 'den-long-san', ten: 'Đèn đá sân vườn', nhom: 'san', rong: 2,
    ve: (P) => {
      BOX(P, 0.6, 0.12, 0.6, 0, 0.06, 0, D[0]); CYL(P, 0.14, 0.18, 0.6, 0, 0.42, 0, D[1], 6); BOX(P, 0.56, 0.1, 0.56, 0, 0.77, 0, D[0])
      BOX(P, 0.34, 0.36, 0.34, 0, 1.0, 0, SANG)
      for (const x of [-0.2, 0.2]) for (const z of [-0.2, 0.2]) BOX(P, 0.07, 0.36, 0.07, x, 1.0, z, D[0])
      HIP(P, 0.9, 0.35, 0.9, 0, 1.18, 0, D[1]); HAT(P, 0.1, 0, 1.58, 0, D[0])
    },
  },
  {
    ma: 'hop-thu-nha', ten: 'Hộp thư nhà', nhom: 'san', rong: 2,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 0.1, 1.0, 0.1, 0, 0.5, 0, G[1]); BOX(P, 0.4, 0.22, 0.7, 0, 1.11, 0, mau); TRUN(P, 0.2, 0.7, 0, 1.22, 0, mau, 8, 'z')
      BOX(P, 0.24, 0.05, 0.04, 0, 1.28, 0.34, DEN); BOX(P, 0.22, 0.14, 0.1, 0, 1.12, 0.36, KEM)
      BOX(P, 0.04, 0.4, 0.05, 0.22, 1.32, 0.1, TT.do); BOX(P, 0.04, 0.16, 0.22, 0.22, 1.46, 0.2, TT.do)
    },
  },
  {
    ma: 'tham-chao', ten: 'Thảm chào', nhom: 'san', rong: 3,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 1.7, 0.04, 1.1, 0, 0.02, 0, KEM); BOX(P, 1.5, 0.06, 0.9, 0, 0.03, 0, mau); DUN(P, TIM(0.5), 0.03, 0, 0.065, 0, KEM, 0, true)
      BOX(P, 0.14, 0.06, 0.32, 1.05, 0.03, 0.2, T[2]); BOX(P, 0.14, 0.06, 0.32, 1.25, 0.03, 0.26, T[2])
    },
  },
  {
    ma: 'gieng-nuoc', ten: 'Giếng nước', nhom: 'san', rong: 3,
    ve: (P) => {
      VANH(P, 0.75, 0.55, 0.7, 0, 0, 0, D[1], 8); DIA(P, 0.55, 0, 0.45, 0, TT.xanh, 8)
      BOX(P, 0.12, 1.6, 0.12, -0.72, 1.2, 0, G[1]); BOX(P, 0.12, 1.6, 0.12, 0.72, 1.2, 0, G[1]); TRUN(P, 0.06, 1.44, 0, 1.75, 0, G[0], 5, 'x', true)
      GABLE(P, 2.0, 0.55, 1.3, 0, 1.95, 0, TT.doDam); BOX(P, 0.06, 0.3, 0.06, 0.85, 1.65, 0, X[0])
      THANH(P, [0.1, 1.75, 0], [0.1, 1.0, 0], 0.03, KEM, 3); CYL(P, 0.16, 0.12, 0.24, 0.1, 0.9, 0, G[2], 6)
    },
  },
  {
    ma: 'chuong-gio', ten: 'Chuông gió', nhom: 'san', rong: 2,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 0.6, 0.08, 0.6, 0, 0.04, 0, G[1]); BOX(P, 0.1, 2.0, 0.1, 0, 1.04, 0, G[1]); BOX(P, 1.5, 0.1, 0.1, 0, 2.0, 0, G[1]); HAT(P, 0.1, 0, 2.14, 0, VANG)
      THANH(P, [-0.55, 1.96, 0], [-0.55, 1.75, 0], 0.03, KEM, 3); CYL(P, 0.24, 0.24, 0.06, -0.55, 1.74, 0, mau, 6)
      ;[[0.15, 0, 0.5], [-0.15, 0, 0.7], [0, 0.15, 0.4], [0, -0.15, 0.6]].forEach(([dx, dz, L]) => THANH(P, [-0.55 + dx, 1.72, dz], [-0.55 + dx, 1.72 - L, dz], 0.07, KL, 4))
      THANH(P, [0.55, 1.96, 0], [0.55, 1.2, 0], 0.03, KEM, 3); VOM(P, 0.22, 0.55, 1.5, 0, o.pick(T), 6); BOX(P, 0.2, 0.34, 0.03, 0.55, 1.05, 0, KEM)
    },
  },
  {
    ma: 'chong-chong', ten: 'Chong chóng gió', nhom: 'san', rong: 2,
    ve: (P, o) => {
      const k0 = Math.floor(o.R() * 10)
      ;[[-0.3, 1.7, 0.46], [0.38, 1.1, 0.34]].forEach(([x, h, R], n) => {
        BOX(P, 0.06, h, 0.06, x, h / 2, 0, KEM); HAT(P, 0.07, x, h, 0.11, VANG)
        for (let k = 0; k < 4; k++) { const c = Math.cos(k * Math.PI / 2), sn = Math.sin(k * Math.PI / 2), q = (p) => [p[0] * c - p[1] * sn, p[0] * sn + p[1] * c]; DUN(P, [q([0, 0]), q([R, 0]), q([R * 0.5, R * 0.55])], 0.04, x, h, 0.07, T[(k0 + k * 3 + n * 5) % 10]) }
      })
    },
  },
  {
    ma: 'leu-trai', ten: 'Lều cắm trại', nhom: 'san', rong: 4,
    ve: (P, o) => {
      const mau = mauCua(o)
      GABLE(P, 2.4, 1.6, 2.6, 0, 0, 0, mau); BOX(P, 0.08, 0.08, 2.8, 0, 1.6, 0, KEM)
      DUN(P, [[-0.6, 0], [0.6, 0], [0, 0.95]], 0.04, 0, 0, 1.3, DEN); DUN(P, [[-0.62, 0], [-0.3, 0], [0, 0.97]], 0.04, 0, 0, 1.33, KEM); DUN(P, [[0.62, 0], [0.3, 0], [0, 0.97]], 0.04, 0, 0, 1.33, KEM)
      BOX(P, 0.05, 0.5, 0.05, 0, 1.85, 1.3, G[1]); DUN(P, [[0, 0], [0.42, 0.12], [0, 0.24]], 0.03, 0.02, 1.86, 1.3, T[7])
      BOX(P, 0.3, 0.08, 0.3, 1.55, 0.04, 1.1, X[0]); CYL(P, 0.12, 0.12, 0.24, 1.55, 0.2, 1.1, SANG, 5); NON(P, 0.17, 0.12, 1.55, 0.32, 1.1, X[0], 5)
    },
  },
  {
    ma: 'be-boi-phao', ten: 'Bể bơi phao', nhom: 'san', rong: 4,
    ve: (P, o) => {
      const mau = mauCua(o)
      VANH(P, 1.4, 1.15, 0.28, 0, 0, 0, mau, 8); VANH(P, 1.4, 1.15, 0.26, 0, 0.28, 0, KEM, 8); DIA(P, 1.15, 0, 0.42, 0, NUOC, 8)
      BALL(P, 0.24, 0.3, 0.55, 0.2, VANG, 1.2, 0.8, 1); HAT(P, 0.15, 0.52, 0.78, 0.2, VANG); HAT(P, 0.07, 0.68, 0.76, 0.2, TT.cam); BALL(P, 0.22, -0.5, 0.58, -0.3, T[0])
    },
  },
  {
    ma: 'cut-kit', ten: 'Xe cút kít chở cây', nhom: 'san', rong: 3,
    ve: (P, o) => {
      const mau = mauCua(o)
      DUN(P, [[-0.55, 0.55], [0.5, 0.55], [0.75, 1.0], [-0.8, 1.0]], 0.75, 0, 0, 0, mau); BOX(P, 1.4, 0.06, 0.65, -0.02, 1.0, 0, TT.dat)
      HAT(P, 0.16, -0.3, 1.15, 0, LA[1]); HAT(P, 0.18, 0.2, 1.17, 0.1, LA[0]); HAT(P, 0.1, 0.2, 1.38, 0.1, T[0])
      TRUN(P, 0.3, 0.14, 0.95, 0.3, 0, DEN, 8, 'z'); TRUN(P, 0.12, 0.16, 0.95, 0.3, 0, KL, 6, 'z')
      for (const z of [-0.3, 0.3]) { THANH(P, [-0.5, 0.7, z], [-1.5, 0.88, z], 0.07, G[1]); THANH(P, [0.4, 0.6, z * 0.7], [0.95, 0.3, z * 0.45], 0.06, X[0]); BOX(P, 0.07, 0.55, 0.07, -0.45, 0.275, z, X[0]) }
    },
  },
  {
    ma: 'gia-phoi', ten: 'Giá phơi đồ', nhom: 'san', rong: 4,
    ve: (P, o) => {
      for (const x of [-1.5, 1.5]) { BOX(P, 0.1, 1.9, 0.1, x, 0.95, 0, KEM); BOX(P, 0.1, 0.1, 0.9, x, 1.9, 0, KEM) }
      THANH(P, [-1.5, 1.92, 0.35], [1.5, 1.92, 0.35], 0.03, X[2], 3); THANH(P, [-1.5, 1.92, -0.35], [1.5, 1.92, -0.35], 0.03, X[2], 3)
      DUN(P, [[-0.3, 0], [0.3, 0], [0.3, 0.4], [0.5, 0.3], [0.6, 0.5], [0.25, 0.7], [-0.25, 0.7], [-0.6, 0.5], [-0.5, 0.3], [-0.3, 0.4]], 0.05, -0.75, 1.22, 0.35, o.pick(T))
      DUN(P, [[-0.3, 0], [-0.05, 0], [0, 0.4], [0.05, 0], [0.3, 0], [0.28, 0.75], [-0.28, 0.75]], 0.05, 0.3, 1.17, 0.35, TT.xanh)
      BOX(P, 0.9, 0.6, 0.05, -0.2, 1.62, -0.35, o.pick(T)); BOX(P, 0.14, 0.34, 0.04, 0.9, 1.75, -0.35, KEM)
      CYL(P, 0.3, 0.24, 0.3, 1.0, 0.15, 0.6, G[4], 6)
    },
  },
  {
    ma: 'tuong-tho', ten: 'Tượng thỏ đá', nhom: 'san', rong: 2,
    ve: (P) => {
      BOX(P, 0.6, 0.2, 0.6, 0, 0.1, 0, D[0]); BALL(P, 0.3, 0, 0.47, -0.02, D[3], 1, 1.1, 1); BALL(P, 0.24, 0, 0.9, 0.05, D[3]); HAT(P, 0.1, 0, 0.36, -0.3, D[2])
      for (const k of [-1, 1]) { BOX(P, 0.09, 0.4, 0.07, k * 0.1, 1.26, 0.02, D[3]); BOX(P, 0.1, 0.12, 0.16, k * 0.12, 0.26, 0.24, D[3]); BOX(P, 0.05, 0.05, 0.04, k * 0.1, 0.94, 0.25, DEN) }
      HAT(P, 0.045, 0, 0.87, 0.28, TT.hong)
    },
  },
  {
    ma: 'binh-tuoi', ten: 'Bình tưới và chậu mầm', nhom: 'san', rong: 3,
    ve: (P, o) => {
      const mau = mauCua(o), Q = []
      CYL(Q, 0.28, 0.32, 0.55, 0, 0.275, 0, mau, 8); THANH(Q, [0.25, 0.15, 0], [0.8, 0.62, 0], 0.09, mau); HAT(Q, 0.13, 0.84, 0.66, 0, KL)
      THANH(Q, [-0.28, 0.5, 0], [-0.58, 0.4, 0], 0.06, mau); THANH(Q, [-0.58, 0.42, 0], [-0.3, 0.1, 0], 0.06, mau)
      BOX(Q, 0.46, 0.05, 0.08, 0, 0.77, 0, mau); BOX(Q, 0.05, 0.22, 0.08, -0.2, 0.66, 0, mau); BOX(Q, 0.05, 0.22, 0.08, 0.2, 0.66, 0, mau)
      CYL(Q, 0.22, 0.15, 0.28, 0.7, 0.14, 0.6, DAT_NUNG, 6); DIA(Q, 0.19, 0.7, 0.285, 0.6, TT.dat, 6)
      BOX(Q, 0.03, 0.2, 0.03, 0.7, 0.38, 0.6, LA[1]); HAT(Q, 0.08, 0.62, 0.5, 0.6, LA[1], 1.4, 0.6, 1); HAT(Q, 0.08, 0.78, 0.46, 0.6, LA[2], 1.4, 0.6, 1)
      for (const g of Q) { g.scale(1.25, 1.25, 1.25); P.push(g) }
    },
  },
  {
    ma: 'ghe-nam', ten: 'Ghế nằm tắm nắng', nhom: 'san', rong: 4, ngoi: [[0.25, 0.56, 0]],
    ve: (P, o) => {
      const mau = mauCua(o)
      for (const z of [-0.32, 0.32]) { BOX(P, 0.08, 0.36, 0.08, -0.2, 0.18, z, G[2]); BOX(P, 0.08, 0.36, 0.08, 0.95, 0.18, z, G[2]); BOX(P, 0.08, 0.6, 0.08, -0.85, 0.6, z, G[2]) }
      BOX(P, 1.3, 0.08, 0.72, 0.4, 0.4, 0, G[2]); BOX(P, 1.25, 0.08, 0.64, 0.42, 0.47, 0, mau); BOX(P, 0.2, 0.09, 0.66, 0.42, 0.47, 0, KEM)
      HOPX(P, 0.98, 0.08, 0.72, -0.625, 0.72, 0, G[2], 0, -0.7); HOPX(P, 0.94, 0.08, 0.64, -0.58, 0.79, 0, mau, 0, -0.7); HOPX(P, 0.3, 0.12, 0.5, -0.76, 1.03, 0, KEM, 0, -0.7)
    },
  },
  {
    ma: 'nha-chim', ten: 'Nhà chim', nhom: 'san', rong: 2,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 0.4, 0.08, 0.4, 0, 0.04, 0, D[1]); BOX(P, 0.1, 1.7, 0.1, 0, 0.93, 0, G[1]); BOX(P, 0.8, 0.06, 0.7, 0, 1.8, 0, G[3])
      BOX(P, 0.56, 0.5, 0.5, 0, 2.08, 0, mau); GABLE(P, 0.84, 0.36, 0.7, 0, 2.33, 0, TT.doDam)
      TRUN(P, 0.11, 0.04, 0, 2.12, 0.25, DEN, 6, 'z'); BOX(P, 0.05, 0.05, 0.2, 0, 1.94, 0.33, G[0])
      HAT(P, 0.12, 0.3, 1.95, 0.25, TT.do, 1, 1, 1.4); HAT(P, 0.08, 0.3, 2.07, 0.36, TT.do); HAT(P, 0.04, 0.3, 2.06, 0.45, VANG)
    },
  },
  {
    ma: 'lua-trai', ten: 'Lửa trại', nhom: 'san', rong: 4, ngoi: [[-1.3, 0.44, 0], [1.3, 0.44, 0]],
    ve: (P) => {
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; HAT(P, 0.16, 0.52 * Math.sin(a), 0.08, 0.52 * Math.cos(a), D[i % 3], 1.2, 0.8, 1.2) }
      for (let i = 0; i < 3; i++) { const a = 0.5 + i * Math.PI * 2 / 3, sx = Math.sin(a), cz = Math.cos(a); THANH(P, [0.38 * sx, 0.05, 0.38 * cz], [-0.1 * sx, 0.55, -0.1 * cz], 0.11, G[0]) }
      NON(P, 0.36, 1.1, 0, 0.12, 0, TT.cam, 5); NON(P, 0.22, 0.62, 0.14, 0.1, 0.18, T[7], 5); NON(P, 0.26, 0.75, -0.16, 0.12, -0.1, TT.do, 5)
      TRUN(P, 0.2, 1.0, -1.3, 0.2, 0, G[2], 6, 'z'); TRUN(P, 0.2, 1.0, 1.3, 0.2, 0, G[2], 6, 'z')
      THANH(P, [0.95, 0.42, 0.3], [0.3, 0.78, 0.1], 0.03, G[0], 3); HAT(P, 0.07, 0.3, 0.78, 0.1, KEM)
    },
  },
  {
    ma: 'bat-nhun', ten: 'Bạt nhún', nhom: 'san', rong: 4,
    ve: (P, o) => {
      const mau = mauCua(o)
      VANH(P, 1.45, 1.2, 0.14, 0, 0.6, 0, mau, 8); DIA(P, 1.2, 0, 0.72, 0, X[0], 8); VONG(P, 1.38, 0.04, 0, 2.2, 0, mau, 8, true)
      for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, sx = Math.sin(a), cz = Math.cos(a); BOX(P, 0.08, 0.62, 0.08, 1.3 * sx, 0.31, 1.3 * cz, X[1]); COT(P, 0.04, 1.5, 1.38 * sx, 0.7, 1.38 * cz, KEM, 3) }
    },
  },
  {
    ma: 'luong-rau', ten: 'Luống rau', nhom: 'san', rong: 4,
    ve: (P) => {
      BOX(P, 2.6, 0.3, 0.1, 0, 0.15, -0.6, G[2]); BOX(P, 2.6, 0.3, 0.1, 0, 0.15, 0.6, G[2]); BOX(P, 0.1, 0.3, 1.1, -1.25, 0.15, 0, G[2]); BOX(P, 0.1, 0.3, 1.1, 1.25, 0.15, 0, G[2])
      BOX(P, 2.4, 0.2, 1.1, 0, 0.14, 0, TT.dat)
      BALL(P, 0.26, -0.85, 0.42, 0.22, LA[3], 1, 0.8, 1); BALL(P, 0.26, -0.3, 0.42, 0.22, LA[2], 1, 0.8, 1)
      for (let i = 0; i < 3; i++) HAT(P, 0.12, -0.95 + i * 0.35, 0.42, -0.28, LA[0], 1, 1.8, 1)
      BOX(P, 0.05, 1.0, 0.05, 0.7, 0.7, -0.1, G[1]); BALL(P, 0.3, 0.7, 0.7, -0.1, LA[1], 1, 1.3, 1)
      HAT(P, 0.09, 0.5, 0.75, 0.12, TT.do); HAT(P, 0.09, 0.88, 0.6, 0.1, TT.do); HAT(P, 0.09, 0.72, 0.97, 0.14, TT.do)
    },
  },
  {
    ma: 'cot-bong-ro', ten: 'Cột bóng rổ', nhom: 'san', rong: 3,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 0.9, 0.25, 0.7, 0, 0.125, -0.5, X[0]); BOX(P, 0.12, 2.5, 0.12, 0, 1.5, -0.5, X[1]); BOX(P, 0.1, 0.1, 0.5, 0, 2.7, -0.28, X[1])
      BOX(P, 1.5, 1.05, 0.04, 0, 2.95, -0.04, mau); BOX(P, 1.4, 0.95, 0.06, 0, 2.95, -0.02, KEM); BOX(P, 0.5, 0.36, 0.04, 0, 2.8, 0.02, mau); BOX(P, 0.4, 0.26, 0.05, 0, 2.8, 0.02, KEM)
      VONG(P, 0.26, 0.035, 0, 2.6, 0.3, TT.cam, 8, true); COT(P, 0.16, 0.34, 0, 2.26, 0.3, KEM, 6, 0.25); BALL(P, 0.2, 0.7, 0.2, 0.4, TT.cam)
    },
  },
  {
    ma: 'bon-tam-chim', ten: 'Chậu nước cho chim', nhom: 'san', rong: 2,
    ve: (P, o) => {
      CYL(P, 0.3, 0.36, 0.12, 0, 0.06, 0, D[1], 6); CYL(P, 0.1, 0.16, 0.7, 0, 0.47, 0, D[2], 6); CYL(P, 0.6, 0.3, 0.2, 0, 0.92, 0, D[1], 8); DIA(P, 0.5, 0, 1.025, 0, NUOC, 8)
      for (const k of [-1, 1]) { const c = o.pick(T); HAT(P, 0.11, k * 0.42, 1.13, k * 0.1, c, 1.3, 1, 1); HAT(P, 0.07, k * 0.52, 1.25, k * 0.1, c); HAT(P, 0.035, k * 0.6, 1.24, k * 0.1, TT.cam) }
    },
  },
]

// ════════ ĐỒ THEO DỊP ════════
const LE_HOI = [
  // ── Tết ──
  {
    ma: 'chau-dao', ten: 'Chậu đào Tết', nhom: 'le-hoi', rong: 3,
    ve: (P) => {
      CYL(P, 0.42, 0.3, 0.45, 0, 0.225, 0, TT.men, 8); DIA(P, 0.38, 0, 0.455, 0, TT.dat, 8); THANH(P, [0, 0.45, 0], [0.05, 1.1, 0], 0.12, G[0])
      THANH(P, [0.05, 1.05, 0], [-0.5, 1.7, 0], 0.07, G[0], 3); THANH(P, [0.05, 1.05, 0], [0.55, 1.6, 0.1], 0.07, G[0], 3); THANH(P, [0.05, 1.1, 0], [0.05, 2.0, -0.05], 0.07, G[0], 3)
      BALL(P, 0.36, -0.55, 1.8, 0, HOA_DAO[0]); BALL(P, 0.34, 0.6, 1.72, 0.1, HOA_DAO[1]); BALL(P, 0.4, 0.05, 2.2, -0.05, HOA_DAO[0]); BALL(P, 0.28, -0.15, 1.6, 0.3, HOA_DAO[1]); BALL(P, 0.26, 0.3, 2.0, -0.3, HOA_DAO[1])
      BOX(P, 0.1, 0.16, 0.03, -0.3, 1.32, 0.35, TT.do); BOX(P, 0.1, 0.16, 0.03, 0.5, 1.34, 0.3, TT.do)
    },
  },
  {
    ma: 'chau-mai', ten: 'Chậu mai Tết', nhom: 'le-hoi', rong: 3,
    ve: (P) => {
      BOX(P, 0.7, 0.4, 0.7, 0, 0.2, 0, DAT_NUNG); BOX(P, 0.78, 0.08, 0.78, 0, 0.4, 0, KEM); BOX(P, 0.62, 0.04, 0.62, 0, 0.45, 0, TT.dat); BOX(P, 0.1, 1.9, 0.1, 0, 1.4, 0, G[0])
      CYL(P, 0.6, 0.85, 0.2, 0, 1.0, 0, HOA_MAI, 6); CYL(P, 0.42, 0.62, 0.2, 0, 1.55, 0, HOA_MAI, 6); CYL(P, 0.25, 0.42, 0.2, 0, 2.05, 0, HOA_MAI, 6); HAT(P, 0.2, 0, 2.45, 0, HOA_MAI)
      HAT(P, 0.12, 0.6, 1.2, 0.3, LA[1]); HAT(P, 0.12, -0.45, 1.74, 0.2, LA[1]); HAT(P, 0.1, 0.25, 2.24, -0.2, LA[1])
      BOX(P, 0.1, 0.18, 0.03, -0.5, 0.78, 0.5, TT.do); BOX(P, 0.1, 0.18, 0.03, 0.42, 1.32, 0.36, TT.do); BOX(P, 0.1, 0.18, 0.03, -0.2, 1.84, 0.3, TT.do)
    },
  },
  {
    ma: 'cau-doi', ten: 'Cổng câu đối Tết', nhom: 'le-hoi', rong: 4,
    ve: (P) => {
      BOX(P, 0.14, 2.6, 0.14, -1.1, 1.3, 0, G[0]); BOX(P, 0.14, 2.6, 0.14, 1.1, 1.3, 0, G[0]); BOX(P, 2.7, 0.14, 0.2, 0, 2.6, 0, G[0])
      BOX(P, 1.6, 0.42, 0.08, 0, 2.28, 0, TT.do)
      for (let i = 0; i < 3; i++) { HOPX(P, 0.2, 0.2, 0.1, -0.5 + i * 0.5, 2.28, 0, VANG, 0, Math.PI / 4); for (const k of [-1, 1]) HOPX(P, 0.2, 0.2, 0.08, k * 0.78, 1.7 - i * 0.5, 0, VANG, 0, Math.PI / 4) }
      BOX(P, 0.42, 1.7, 0.06, -0.78, 1.15, 0, TT.do); BOX(P, 0.42, 1.7, 0.06, 0.78, 1.15, 0, TT.do)
    },
  },
  {
    ma: 'banh-chung', ten: 'Mâm bánh chưng', nhom: 'le-hoi', rong: 3,
    ve: (P) => {
      BOX(P, 1.3, 0.08, 0.9, 0, 0.5, 0, TT.doDam); BOX(P, 0.08, 0.46, 0.8, -0.55, 0.23, 0, TT.doDam); BOX(P, 0.08, 0.46, 0.8, 0.55, 0.23, 0, TT.doDam)
      CYL(P, 0.55, 0.5, 0.06, 0, 0.57, 0, VANG, 8)
      BOX(P, 0.5, 0.2, 0.5, -0.05, 0.7, 0, TT.banh); BOX(P, 0.52, 0.22, 0.06, -0.05, 0.7, 0, LAT); BOX(P, 0.06, 0.22, 0.52, -0.05, 0.7, 0, LAT)
      BOX(P, 0.46, 0.2, 0.46, 0.05, 0.9, 0.02, TT.banh, 0.5); BOX(P, 0.48, 0.22, 0.06, 0.05, 0.9, 0.02, LAT, 0.5); BOX(P, 0.06, 0.22, 0.48, 0.05, 0.9, 0.02, LAT, 0.5)
      HAT(P, 0.12, 0.42, 0.72, 0.25, TT.cam)
    },
  },
  {
    ma: 'day-den-long', ten: 'Dây đèn lồng đỏ', nhom: 'le-hoi', rong: 5,
    ve: (P) => {
      BOX(P, 0.12, 2.8, 0.12, -2.0, 1.4, 0, G[2]); BOX(P, 0.12, 2.8, 0.12, 2.0, 1.4, 0, G[2])
      THANH(P, [-2, 2.75, 0], [-0.7, 2.4, 0], 0.04, KEM, 3); THANH(P, [-0.7, 2.4, 0], [0.7, 2.4, 0], 0.04, KEM, 3); THANH(P, [0.7, 2.4, 0], [2, 2.75, 0], 0.04, KEM, 3)
      for (const [x, y] of [[-1.4, 2.59], [-0.7, 2.4], [0, 2.4], [0.7, 2.4], [1.4, 2.59]]) { BALL(P, 0.3, x, y - 0.32, 0, TT.do, 1, 0.9, 1); HAT(P, 0.07, x, y - 0.72, 0, VANG, 1, 2.5, 1) }
    },
  },
  // ── Trung thu ──
  {
    ma: 'den-ong-sao', ten: 'Đèn ông sao', nhom: 'le-hoi', rong: 3,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 0.5, 0.1, 0.5, 0, 0.05, 0, G[1]); BOX(P, 0.07, 1.5, 0.07, 0, 0.8, 0, G[3])
      VONG(P, 0.75, 0.05, 0, 2.25, 0, VANG, 10); DUN(P, SAO(0.72), 0.14, 0, 2.25, 0, mau); DUN(P, SAO(0.36), 0.2, 0, 2.25, 0, SANG)
      BOX(P, 0.07, 0.4, 0.05, -0.35, 1.38, 0, TT.do); BOX(P, 0.07, 0.4, 0.05, 0.35, 1.38, 0, TT.do)
    },
  },
  {
    ma: 'den-keo-quan', ten: 'Đèn kéo quân', nhom: 'le-hoi', rong: 3,
    ve: (P) => {
      BOX(P, 0.9, 0.1, 0.9, 0, 0.05, 0, G[1]); CYL(P, 0.12, 0.2, 0.3, 0, 0.25, 0, G[1], 6); CYL(P, 0.6, 0.6, 0.1, 0, 0.45, 0, TT.do, 6)
      COT(P, 0.5, 1.0, 0, 0.5, 0, SANG, 6); CYL(P, 0.62, 0.62, 0.1, 0, 1.55, 0, TT.do, 6); NON(P, 0.62, 0.4, 0, 1.6, 0, TT.doDam, 6); HAT(P, 0.1, 0, 2.05, 0, VANG)
      for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3, ngua = i % 2; BOX(P, ngua ? 0.3 : 0.14, ngua ? 0.2 : 0.38, 0.03, 0.44 * Math.sin(a), ngua ? 0.82 : 0.9, 0.44 * Math.cos(a), DEN, a) }
    },
  },
  {
    ma: 'mam-co', ten: 'Mâm cỗ Trung thu', nhom: 'le-hoi', rong: 3,
    ve: (P) => {
      CYL(P, 0.25, 0.32, 0.4, 0, 0.2, 0, TT.doDam, 6); CYL(P, 0.85, 0.75, 0.1, 0, 0.45, 0, TT.do, 8)
      BALL(P, 0.32, -0.15, 0.8, -0.2, '#b9d36a'); CYL(P, 0.18, 0.18, 0.1, 0.4, 0.55, 0.3, '#c98b3a', 6); CYL(P, 0.18, 0.18, 0.1, 0.02, 0.55, 0.5, '#f0dfae', 6)
      for (const [x, z] of [[0.2, -0.55], [0.22, -0.3], [0.32, -0.08]]) THANH(P, [0.62, 0.62, -0.38], [x, 0.56, z], 0.1, HOA_MAI, 4)
      HAT(P, 0.13, -0.5, 0.62, 0.3, TT.cam); HAT(P, 0.13, -0.62, 0.62, 0.02, TT.do)
    },
  },
  {
    ma: 'dau-lan', ten: 'Đầu lân', nhom: 'le-hoi', rong: 3,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 0.7, 0.08, 0.7, 0, 0.04, 0, G[1]); BOX(P, 0.1, 0.9, 0.1, 0, 0.5, 0, G[1])
      BALL(P, 0.62, 0, 1.45, 0, mau, 1.15, 0.95, 1); BOX(P, 0.8, 0.16, 0.5, 0, 1.0, 0.3, mau); BOX(P, 0.7, 0.18, 0.4, 0, 1.14, 0.38, '#7a1f2a'); BOX(P, 0.7, 0.2, 0.08, 0, 0.84, 0.5, KEM)
      for (const k of [-1, 1]) { HAT(P, 0.2, k * 0.3, 1.6, 0.5, KEM); BOX(P, 0.1, 0.1, 0.06, k * 0.3, 1.6, 0.68, DEN); BOX(P, 0.34, 0.1, 0.12, k * 0.3, 1.84, 0.5, VANG); HAT(P, 0.2, k * 0.72, 1.7, -0.05, VANG, 0.5, 1, 1) }
      NON(P, 0.14, 0.4, 0, 1.98, 0.1, VANG, 5); HAT(P, 0.12, 0, 1.38, 0.62, VANG); HOPX(P, 0.9, 0.7, 0.08, 0, 1.2, -0.6, VANG, 0.35)
    },
  },
  // ── Giáng sinh ──
  {
    ma: 'thong-noel', ten: 'Cây thông Giáng sinh', nhom: 'le-hoi', rong: 3,
    ve: (P, o) => {
      CYL(P, 0.3, 0.24, 0.3, 0, 0.15, 0, TT.do, 6); BOX(P, 0.16, 0.3, 0.16, 0, 0.45, 0, G[0])
      NON(P, 0.95, 0.9, 0, 0.55, 0, LA[0], 7); NON(P, 0.75, 0.8, 0, 1.1, 0, LA[1], 7); NON(P, 0.55, 0.75, 0, 1.6, 0, LA[0], 7); DUN(P, SAO(0.24), 0.08, 0, 2.5, 0, VANG)
      ;[[0.72, 0.4, 0.75], [0.72, 2.5, 0.75], [0.72, 4.6, 0.75], [1.28, 1.4, 0.56], [1.28, 3.5, 0.56], [1.28, 5.6, 0.56], [1.8, 0.2, 0.4], [1.8, 2.3, 0.4]].forEach(([y, a, r]) => HAT(P, 0.09, r * Math.sin(a), y, r * Math.cos(a), o.pick(T)))
    },
  },
  {
    ma: 'hop-qua', ten: 'Chồng hộp quà', nhom: 'le-hoi', rong: 3,
    ve: (P, o) => {
      const mau = mauCua(o), c2 = o.pick(T), c3 = o.pick(T)
      BOX(P, 0.9, 0.6, 0.9, -0.15, 0.3, 0, mau); BOX(P, 0.16, 0.62, 0.92, -0.15, 0.3, 0, KEM); BOX(P, 0.92, 0.62, 0.16, -0.15, 0.3, 0, KEM)
      BOX(P, 0.6, 0.45, 0.6, -0.2, 0.825, 0.05, c2, 0.3); BOX(P, 0.12, 0.47, 0.62, -0.2, 0.825, 0.05, VANG, 0.3); BOX(P, 0.62, 0.47, 0.12, -0.2, 0.825, 0.05, VANG, 0.3)
      BOX(P, 0.5, 0.4, 0.5, 0.65, 0.2, 0.3, c3); BOX(P, 0.1, 0.42, 0.52, 0.65, 0.2, 0.3, KEM); BOX(P, 0.52, 0.42, 0.1, 0.65, 0.2, 0.3, KEM)
      HAT(P, 0.14, -0.33, 1.13, 0.05, VANG, 1.3, 0.8, 0.6); HAT(P, 0.14, -0.07, 1.13, 0.05, VANG, 1.3, 0.8, 0.6); HAT(P, 0.11, 0.55, 0.48, 0.3, KEM, 1.3, 0.8, 0.6); HAT(P, 0.11, 0.75, 0.48, 0.3, KEM, 1.3, 0.8, 0.6)
    },
  },
  {
    ma: 'nguoi-tuyet', ten: 'Người tuyết đội mũ', nhom: 'le-hoi', rong: 3,
    ve: (P, o) => {
      const mau = mauCua(o)
      BALL(P, 0.55, 0, 0.52, 0, TT.tuyet, 1, 0.95, 1); BALL(P, 0.4, 0, 1.2, 0, TT.tuyet)
      CYL(P, 0.36, 0.38, 0.14, 0, 0.92, 0, mau, 6); BOX(P, 0.14, 0.4, 0.08, 0.2, 0.72, 0.36, mau)
      CYL(P, 0.32, 0.32, 0.12, 0, 1.52, 0, KEM, 6); NON(P, 0.28, 0.5, 0, 1.58, 0, TT.do, 6); HAT(P, 0.09, 0, 2.1, 0, KEM)
      HAT(P, 0.08, 0, 1.2, 0.42, TT.cam, 1, 1, 2.5); HAT(P, 0.06, 0, 0.6, 0.5, DEN)
      for (const k of [-1, 1]) { BOX(P, 0.07, 0.07, 0.05, k * 0.14, 1.32, 0.33, DEN); THANH(P, [k * 0.45, 0.75, 0], [k * 0.95, 1.15, 0], 0.06, G[0]) }
    },
  },
  // ── 20/11 ──
  {
    ma: 'lang-hoa', ten: 'Lẵng hoa tặng thầy cô', nhom: 'le-hoi', rong: 3,
    ve: (P, o) => {
      CYL(P, 0.55, 0.4, 0.45, 0, 0.225, 0, G[4], 8); BALL(P, 0.5, 0, 0.6, 0, LA[1], 1.1, 0.6, 1.1)
      THANH(P, [-0.5, 0.45, 0], [-0.4, 1.3, 0], 0.06, G[3], 3); THANH(P, [-0.4, 1.3, 0], [0.4, 1.3, 0], 0.06, G[3], 3); THANH(P, [0.4, 1.3, 0], [0.5, 0.45, 0], 0.06, G[3], 3)
      BALL(P, 0.24, -0.25, 0.85, 0.15, o.pick(T)); BALL(P, 0.24, 0.28, 0.88, 0.1, o.pick(T)); BALL(P, 0.22, 0, 1.0, -0.2, o.pick(T))
      for (const [x, y, z] of [[-0.45, 0.72, -0.15], [0.5, 0.72, -0.2], [0.02, 0.84, 0.42], [-0.05, 0.78, -0.5]]) HAT(P, 0.13, x, y, z, o.pick(T))
      BOX(P, 0.3, 0.12, 0.05, 0, 0.3, 0.5, TT.do); BOX(P, 0.08, 0.25, 0.04, -0.1, 0.14, 0.5, TT.do); BOX(P, 0.08, 0.25, 0.04, 0.1, 0.14, 0.5, TT.do)
    },
  },
  {
    ma: 'bang-chuc-mung', ten: 'Bảng chúc mừng thầy cô', nhom: 'le-hoi', rong: 3,
    ve: (P) => {
      THANH(P, [-0.6, 0, 0.25], [-0.25, 2.0, -0.05], 0.08, G[2]); THANH(P, [0.6, 0, 0.25], [0.25, 2.0, -0.05], 0.08, G[2]); THANH(P, [0, 0, -0.6], [0, 1.95, -0.08], 0.08, G[2])
      BOX(P, 1.4, 0.06, 0.16, 0, 0.75, 0.2, G[2]); HOPX(P, 1.5, 1.1, 0.04, 0, 1.3, 0.1, G[3], -0.14); HOPX(P, 1.4, 1.0, 0.06, 0, 1.3, 0.12, '#2f5d50', -0.14)
      HOPX(P, 0.9, 0.07, 0.03, 0, 1.554, 0.13, KEM, -0.14); HOPX(P, 0.6, 0.07, 0.03, 0, 1.356, 0.158, KEM, -0.14); DUN(P, TIM(0.3), 0.03, 0, 1.06, 0.2, TT.hong)
      HAT(P, 0.1, 0.5, 0.86, 0.2, TT.do); HAT(P, 0.1, 0.35, 0.84, 0.22, HOA_MAI); HAT(P, 0.1, -0.68, 1.82, 0.08, TT.do, 1.4, 0.8, 0.6); HAT(P, 0.1, -0.5, 1.82, 0.08, TT.do, 1.4, 0.8, 0.6)
    },
  },
  // ── Khai giảng ──
  {
    ma: 'trong-truong', ten: 'Trống trường', nhom: 'le-hoi', rong: 3,
    ve: (P) => {
      for (const z of [-0.3, 0.3]) { BOX(P, 1.3, 0.1, 0.12, 0, 0.05, z, G[1]); THANH(P, [-0.6, 0.05, z], [-0.3, 0.75, z], 0.1, G[1]); THANH(P, [0.6, 0.05, z], [0.3, 0.75, z], 0.1, G[1]) }
      TRUN(P, 0.62, 0.9, 0, 1.25, 0, TT.do, 8, 'z'); TRUN(P, 0.55, 0.94, 0, 1.25, 0, BAO, 8, 'z')
      TRUN(P, 0.65, 0.1, 0, 1.25, -0.3, VANG, 8, 'z', true); TRUN(P, 0.65, 0.1, 0, 1.25, 0.3, VANG, 8, 'z', true)
      THANH(P, [0.78, 0, 0.5], [0.98, 1.2, 0.35], 0.07, G[3]); HAT(P, 0.1, 0.98, 1.22, 0.35, TT.do)
    },
  },
  {
    ma: 'cong-bong-bay', ten: 'Cổng chào bóng bay', nhom: 'le-hoi', rong: 5,
    ve: (P, o) => {
      const k0 = Math.floor(o.R() * 10)
      BOX(P, 0.5, 0.5, 0.5, -1.6, 0.25, 0, KEM); BOX(P, 0.5, 0.5, 0.5, 1.6, 0.25, 0, KEM)
      for (let i = 0; i < 8; i++) { const a = (i + 0.5) * Math.PI / 8; BALL(P, 0.52, 1.6 * Math.cos(a), 0.55 + 2.0 * Math.sin(a), 0, T[(k0 + i * 3) % 10]) }
    },
  },
]

export const DANH_MUC = [...PHO, ...SAN, ...LE_HOI]
