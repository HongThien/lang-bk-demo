// KHO HÌNH — MẢNG VẬT SƯU TẦM (côn trùng, đá quý, hoá thạch, huy hiệu). Luật: PHONG-CACH.md.
// Chưa có gì của file này được ../main.js nhập.
// Vật dùng ở ba chỗ: nằm trên đất chờ em nhặt, bày trong tủ sưu tầm, làm ảnh nhỏ trong túi đồ. Vì vậy vẽ TO hơn thật:
//   mỗi vật nằm gọn trong hộp 0,8 × 0,8 × 0,8, đáy ở y = 0, tâm đáy ở gốc toạ độ, mặt chính hướng +z, nhận ra được ở ảnh 64 điểm ảnh.
// Côn trùng nằm xoè cánh, đầu hướng +z, hoa văn nhìn thấy từ trên. Vỏ sò, vỏ ốc đã có ở bien.js, không làm ở đây.
//
// CẦN THÊM Ở LÕI: CUM (dựng một cụm mảnh rồi phóng / xoay ba trục / dời cả cụm), TIEN (mặt tròn xoay quanh trục y, phẳng từng múi, bỏ tam giác dẹt),
//   DAT (như CUM nhưng tự đặt đáy cụm chạm đất và tâm về gốc sau khi xoay),
//   PHANG (hình phẳng nhìn từ trên [[x, z], …] đùn dày theo y), CAU (cầu trơn ít mặt co giãn ba chiều), DIAZ (đĩa phẳng dựng đứng nhìn từ +z).
//   Đang viết tạm ở đầu file này; thuong.js chép lại đúng các hàm này.
//
// Mỗi vật: { ma, ten, nhom, rong: 1.4, khongNguoiMau: true, ve(P, o) }
import * as THREE from 'three'
import { BOX, CYL, BALL, BANH, THEM, HOPX, THANH, GAI, COT, TRUN, NON, VOM, HAT, DIA, TAM, VONG, DUN, SAO, toi, nhat, MAU } from './loi.js'

export const NGAN_SACH = 120 // tam giác tối đa một vật

// màu riêng của mảng sưu tầm
const DEN = MAU.den, KEM = MAU.kem
const VANG = '#ffd23f', CAM = '#ff9a2e', DO = '#e5484d', XANH = '#3d8bea', LA = '#5fb869', NAU = '#8a5a3c', TIM_NHAT = '#a78bfa', HONG = '#ff8fab'

// ── hàm dựng tạm (xem dòng CẦN THÊM Ở LÕI) ──
// dựng một cụm mảnh bằng ve(Q), rồi phóng s lần, xoay quanh x, z, trục đứng, dời tới (x, y, z)
function CUM(P, ve, { s = 1, rx = 0, rz = 0, ry = 0, x = 0, y = 0, z = 0 } = {}) {
  const Q = []; ve(Q)
  for (const g of Q) { if (s !== 1) g.scale(s, s, s); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); P.push(g) }
}
// mặt tròn xoay quanh trục y: pts = [[bán kính, y], …] đi từ đáy lên, seg múi; mỗi múi một mặt phẳng; tam giác dẹt ở trục bị bỏ
function TIEN(P, pts, seg, x, y, z, col, xoay = 0, sx = 1, sz = 1) {
  const g0 = new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), seg).toNonIndexed()
  const p = g0.attributes.position.array, giu = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3()
  for (let i = 0; i < p.length; i += 9) {
    a.set(p[i], p[i + 1], p[i + 2]); b.set(p[i + 3], p[i + 4], p[i + 5]); c.set(p[i + 6], p[i + 7], p[i + 8])
    if (b.clone().sub(a).cross(c.clone().sub(a)).lengthSq() > 1e-12) for (let k = 0; k < 9; k++) giu.push(p[i + k])
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(giu, 3)); g.computeVertexNormals()
  if (xoay) g.rotateY(xoay); if (sx !== 1 || sz !== 1) g.scale(sx, 1, sz)
  g.translate(x, y, z); THEM(P, g, col)
}
// như CUM nhưng TỰ đặt chỗ sau khi xoay: đáy cụm chạm y, tâm cụm về (x, z) — dùng cho vật nằm nghiêng
function DAT(P, ve, { s = 1, rx = 0, rz = 0, ry = 0, x = 0, y = 0, z = 0 } = {}) {
  const Q = []; ve(Q); const b = new THREE.Box3()
  for (const g of Q) { if (s !== 1) g.scale(s, s, s); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.computeBoundingBox(); b.union(g.boundingBox) }
  for (const g of Q) { g.translate(x - (b.min.x + b.max.x) / 2, y - b.min.y, z - (b.min.z + b.max.z) / 2); P.push(g) }
}
// hình phẳng nhìn từ trên: pts = [[x, z], …], dày `day`, mặt dưới ở y
const PHANG = (P, pts, day, y, col) => DUN(P, pts.map(([x, z]) => [x, -z]), day, 0, y + day / 2, 0, col, 0, true)
// cầu trơn ít mặt (ngang × doc múi), co giãn ba chiều — 2 × ngang × (doc − 1) tam giác
const CAU = (P, r, x, y, z, col, sx = 1, sy = 1, sz = 1, ngang = 7, doc = 4) => { const g = new THREE.SphereGeometry(r, ngang, doc); g.scale(sx, sy, sz); g.translate(x, y, z); THEM(P, g, col) }
// đĩa phẳng dựng đứng, mặt hướng +z (seg tam giác)
const DIAZ = (P, r, x, y, z, col, seg = 8) => { const g = new THREE.CircleGeometry(r, seg); g.translate(x, y, z); THEM(P, g, col) }

// ── mảnh ghép riêng của côn trùng ──
// một đôi cánh phẳng đối xứng: pts = nửa bên phải [[x, z], …]; goc = độ vểnh của cánh; them(Q, s, y) vẽ hoa văn lên mặt cánh (s = 1 phải, −1 trái)
function DOI_CANH(P, pts, col, { y = 0.12, day = 0.03, goc = 0.2, them } = {}) {
  for (const s of [1, -1]) CUM(P, (Q) => { PHANG(Q, pts.map(([x, z]) => [x * s, z]), day, 0, col); if (them) them(Q, s, day + 0.008) }, { rz: s * goc, y })
}
// hai râu: từ (±0,02; y; z) vươn ra (±dx; y + dy; z + dz)
const RAU = (P, y, z, dx = 0.1, dy = 0.08, dz = 0.12, col = DEN) => { for (const s of [1, -1]) THANH(P, [s * 0.02, y, z], [s * dx, y + dy, z + dz], 0.04, col, 3) }
// các đôi chân: mỗi đôi là một thanh nằm sát đất chìa ra hai bên thân
const CHAN = (P, zs, w, col = DEN, y = 0.025) => { for (const z of zs) THANH(P, [-w, y, z], [w, y, z], 0.045, col, 3) }

// ═════════ CÔN TRÙNG — 16 con (đầu hướng +z, cánh xoè) ═════════
const CON_TRUNG = [
  {
    ma: 'st-buom-canh-tron', ten: 'Bướm vàng cánh tròn', nhom: 'con-trung', rong: 1.4, khongNguoiMau: true,
    ve: (P) => {
      DOI_CANH(P, [[0.03, 0.03], [0.28, 0.0], [0.34, -0.2], [0.2, -0.34], [0.05, -0.2]], CAM, { y: 0.1, them: (Q, s, y) => DIA(Q, 0.05, s * 0.2, y, -0.17, KEM, 5) })
      DOI_CANH(P, [[0.03, 0.06], [0.2, 0.36], [0.36, 0.34], [0.4, 0.14], [0.24, 0.0]], VANG, { them: (Q, s, y) => DIA(Q, 0.06, s * 0.27, y, 0.23, DEN, 5) })
      HAT(P, 0.06, 0, 0.14, -0.04, DEN, 1, 1, 4.2); HAT(P, 0.07, 0, 0.15, 0.24, DEN)
      RAU(P, 0.17, 0.27)
    },
  },
  {
    ma: 'st-buom-duoi-dai', ten: 'Bướm xanh đuôi dài', nhom: 'con-trung', rong: 1.4, khongNguoiMau: true,
    ve: (P) => {
      DOI_CANH(P, [[0.03, 0.04], [0.24, 0.0], [0.3, -0.16], [0.2, -0.2], [0.24, -0.4], [0.13, -0.4], [0.06, -0.16]], '#8fdcf7', { y: 0.1, them: (Q, s, y) => DIA(Q, 0.05, s * 0.18, y, -0.1, VANG, 4) })
      DOI_CANH(P, [[0.03, 0.06], [0.24, 0.36], [0.4, 0.3], [0.36, 0.12], [0.2, 0.0]], '#2f6fd6', { them: (Q, s, y) => TAM(Q, 0.2, 0.06, s * 0.31, y, 0.3, DEN, s * 0.36) })
      HAT(P, 0.06, 0, 0.14, -0.04, DEN, 1, 1, 4.2); HAT(P, 0.07, 0, 0.15, 0.24, DEN)
      RAU(P, 0.17, 0.27)
    },
  },
  {
    ma: 'st-buom-mat-cong', ten: 'Bướm mắt công', nhom: 'con-trung', rong: 1.4, khongNguoiMau: true,
    ve: (P) => {
      DOI_CANH(P, [[0.03, 0.02], [0.3, -0.02], [0.36, -0.2], [0.2, -0.36], [0.05, -0.22]], '#c4472e', { y: 0.1, them: (Q, s, y) => { DIA(Q, 0.07, s * 0.2, y, -0.18, XANH, 4); DIA(Q, 0.03, s * 0.2, y + 0.004, -0.18, DEN, 3) } })
      DOI_CANH(P, [[0.03, 0.06], [0.16, 0.36], [0.34, 0.37], [0.4, 0.2], [0.36, 0.02], [0.2, -0.02]], '#e5633a', { them: (Q, s, y) => { DIA(Q, 0.09, s * 0.27, y, 0.24, VANG, 5); DIA(Q, 0.05, s * 0.27, y + 0.004, 0.24, XANH, 4) } })
      HAT(P, 0.06, 0, 0.14, -0.04, DEN, 1, 1, 4.2); HAT(P, 0.07, 0, 0.15, 0.24, DEN)
    },
  },
  {
    ma: 'st-buom-dem', ten: 'Bướm đêm cánh tam giác', nhom: 'con-trung', rong: 1.4, khongNguoiMau: true,
    ve: (P) => {
      const N = '#c9b8f0', S = '#6b4fa0'
      DOI_CANH(P, [[0.02, -0.12], [0.26, -0.38], [0.05, -0.4]], KEM, { y: 0.06, goc: 0 })
      DOI_CANH(P, [[0.02, 0.2], [0.4, -0.2], [0.3, -0.36], [0.02, -0.14]], N, { y: 0.09, goc: 0.08, them: (Q, s, y) => { TAM(Q, 0.3, 0.06, s * 0.25, y, -0.2, S, s * 0.84); DIA(Q, 0.06, s * 0.15, y, -0.02, CAM, 5) } })
      BALL(P, 0.1, 0, 0.14, 0.04, KEM, 0.9, 0.9, 2.2); HAT(P, 0.08, 0, 0.14, 0.27, S)
      for (const s of [1, -1]) PHANG(P, [[s * 0.02, 0.3], [s * 0.2, 0.4], [s * 0.16, 0.3]], 0.03, 0.14, S) // râu hình lông chim
    },
  },
  {
    ma: 'st-bo-rua', ten: 'Bọ rùa', nhom: 'con-trung', rong: 1.4, khongNguoiMau: true,
    ve: (P) => {
      CHAN(P, [0.12, -0.06, -0.24], 0.36)
      VOM(P, 0.3, 0, 0.04, -0.07, DO, 8, 0.75, 1, 1.1)                // mai đỏ
      VOM(P, 0.15, 0, 0.04, 0.25, DEN, 5, 0.8)                        // đầu
      for (const s of [1, -1]) HAT(P, 0.04, s * 0.07, 0.13, 0.34, KEM)
      THANH(P, [0, 0.21, -0.34], [0, 0.27, -0.07], 0.035, DEN, 3); THANH(P, [0, 0.27, -0.07], [0, 0.2, 0.2], 0.035, DEN, 3) // đường giữa hai cánh
      for (const s of [1, -1]) { HAT(P, 0.065, s * 0.15, 0.21, 0.05, DEN, 1, 0.45, 1); HAT(P, 0.065, s * 0.17, 0.2, -0.2, DEN, 1, 0.45, 1) } // chấm đen
    },
  },
  {
    ma: 'st-bo-sung', ten: 'Bọ sừng', nhom: 'con-trung', rong: 1.4, khongNguoiMau: true,
    ve: (P) => {
      const N = '#c98244', S = '#4f2c1a'
      CHAN(P, [0.12, -0.06, -0.24], 0.34, S)
      VOM(P, 0.25, 0, 0.05, -0.13, N, 7, 0.85, 0.95, 1.05)            // thân cánh cứng
      VOM(P, 0.2, 0, 0.05, 0.12, S, 6, 0.85)                          // ngực
      HAT(P, 0.09, 0, 0.11, 0.27, S)
      THANH(P, [0, 0.12, 0.25], [0, 0.42, 0.34], 0.075, S)            // sừng lớn
      for (const s of [1, -1]) GAI(P, [0, 0.4, 0.33], [s * 0.13, 0.56, 0.3], 0.045, S, 3) // chạc sừng
      GAI(P, [0, 0.18, 0.1], [0, 0.38, 0.2], 0.05, S, 4)              // sừng nhỏ trên ngực
      THANH(P, [0, 0.25, -0.37], [0, 0.27, -0.12], 0.035, S, 3)
    },
  },
  {
    ma: 'st-chuon-chuon', ten: 'Chuồn chuồn', nhom: 'con-trung', rong: 1.4, khongNguoiMau: true,
    ve: (P) => {
      const C = '#cdeffd', T = '#e5484d'
      DOI_CANH(P, [[0.03, 0.04], [0.4, 0.02], [0.4, -0.09], [0.03, -0.03]], C, { goc: 0.1, them: (Q, s, y) => DIA(Q, 0.03, s * 0.35, y, -0.03, T, 4) })
      DOI_CANH(P, [[0.03, 0.15], [0.38, 0.22], [0.4, 0.12], [0.03, 0.07]], C, { goc: 0.16, them: (Q, s, y) => DIA(Q, 0.03, s * 0.34, y, 0.17, T, 4) })
      THANH(P, [0, 0.12, 0.0], [0, 0.1, -0.4], 0.055, T)              // đuôi dài
      BALL(P, 0.09, 0, 0.13, 0.1, toi(T, 0.15), 1, 1, 1.3)
      for (const s of [1, -1]) HAT(P, 0.075, s * 0.06, 0.15, 0.25, '#5fc4c0') // hai mắt to
    },
  },
  {
    ma: 'st-dom-dom', ten: 'Đom đóm', nhom: 'con-trung', rong: 1.4, khongNguoiMau: true,
    ve: (P) => {
      const TOI = '#4a3f63', SANG = '#eaff6b'
      BALL(P, 0.18, 0, 0.17, -0.2, SANG, 1, 0.9, 1.15)                // bụng phát sáng
      BALL(P, 0.13, 0, 0.14, 0.06, TOI)
      HAT(P, 0.1, 0, 0.16, 0.22, '#ff7b54', 1.3, 0.6, 1)              // khiên đầu
      for (const s of [1, -1]) HAT(P, 0.04, s * 0.07, 0.15, 0.31, KEM)
      DOI_CANH(P, [[0.05, 0.1], [0.3, -0.04], [0.38, -0.3], [0.14, -0.14]], TOI, { y: 0.2, goc: 0.4 }) // cánh cứng mở ra
      for (const [x, y, z] of [[0.24, 0.45, -0.3], [-0.2, 0.56, -0.14]]) HAT(P, 0.04, x, y, z, MAU.denVang) // đốm sáng bay quanh
      RAU(P, 0.2, 0.26, 0.1, 0.06, 0.12)
    },
  },
  {
    ma: 'st-ve-sau', ten: 'Ve sầu', nhom: 'con-trung', rong: 1.4, khongNguoiMau: true,
    ve: (P) => {
      const T = '#2f7a78', C = '#e8f7f1'
      CHAN(P, [0.2, 0.06, -0.08], 0.26, toi(T, 0.3))
      BALL(P, 0.15, 0, 0.16, -0.02, T, 1.1, 0.95, 1.9)                // thân mập
      HOPX(P, 0.34, 0.13, 0.13, 0, 0.17, 0.3, toi(T, 0.2))            // đầu bè ngang
      for (const s of [1, -1]) HAT(P, 0.06, s * 0.17, 0.2, 0.33, CAM) // hai mắt xa nhau
      DOI_CANH(P, [[0.03, 0.22], [0.2, 0.1], [0.24, -0.2], [0.14, -0.4], [0.03, -0.34]], C, { y: 0.3, goc: -0.5, them: (Q, s, y) => TAM(Q, 0.035, 0.5, s * 0.11, y, -0.1, CAM, s * -0.12) }) // cánh trong úp mái nhà, có gân
    },
  },
  {
    ma: 'st-chau-chau', ten: 'Châu chấu', nhom: 'con-trung', rong: 1.4, khongNguoiMau: true,
    ve: (P0) => DAT(P0, (P) => {
      const X = '#7ac74f', D = '#4e9a3a'
      HOPX(P, 0.15, 0.14, 0.52, 0, 0.19, -0.06, X, 0.12)              // thân chếch
      HOPX(P, 0.11, 0.05, 0.4, 0, 0.26, -0.14, D, 0.16)               // cánh xếp trên lưng
      BOX(P, 0.16, 0.2, 0.13, 0, 0.25, 0.25, X)                       // đầu
      for (const s of [1, -1]) HAT(P, 0.05, s * 0.08, 0.31, 0.29, DEN)
      for (const s of [1, -1]) { THANH(P, [s * 0.1, 0.16, -0.02], [s * 0.17, 0.5, -0.24], 0.085, '#d4e157'); THANH(P, [s * 0.17, 0.5, -0.24], [s * 0.19, 0.02, -0.36], 0.04, D, 3) } // chân sau gập cao
      for (const s of [1, -1]) THANH(P, [s * 0.05, 0.16, 0.14], [s * 0.2, 0.02, 0.22], 0.04, D, 3) // chân trước
      RAU(P, 0.34, 0.29, 0.1, 0.16, 0.1, D)
    }),
  },
  {
    ma: 'st-ong', ten: 'Ong mật', nhom: 'con-trung', rong: 1.4, khongNguoiMau: true,
    ve: (P) => {
      const Y = 0.2
      TRUN(P, 0.16, 0.11, 0, Y, -0.02, VANG, 6, 'z', true, 0.17)      // ba khoang bụng vàng – đen – vàng
      TRUN(P, 0.17, 0.11, 0, Y, -0.13, DEN, 6, 'z', true, 0.15)
      TRUN(P, 0.15, 0.1, 0, Y, -0.235, VANG, 6, 'z', true, 0.1)
      GAI(P, [0, Y, -0.28], [0, Y, -0.4], 0.1, DEN, 4)                // chóp đuôi và ngòi
      BALL(P, 0.16, 0, Y, 0.1, VANG, 1, 1, 0.9)                       // ngực
      BALL(P, 0.12, 0, Y, 0.27, DEN, 1.1, 1, 0.8)                     // đầu
      DOI_CANH(P, [[0.04, 0.12], [0.3, 0.1], [0.36, -0.08], [0.1, -0.1]], '#cdeffd', { y: 0.34, goc: 0.3 })
      RAU(P, 0.28, 0.31, 0.1, 0.1, 0.07)
    },
  },
  {
    ma: 'st-kien', ten: 'Kiến', nhom: 'con-trung', rong: 1.4, khongNguoiMau: true,
    ve: (P) => {
      const N = '#a8452f', S = '#6e2a1c'
      BALL(P, 0.15, 0, 0.2, -0.24, N, 1, 0.95, 1.1)                   // bụng
      HAT(P, 0.1, 0, 0.19, 0.0, S, 1, 1, 1.5)                         // ngực
      BALL(P, 0.14, 0, 0.24, 0.24, N)                                 // đầu to
      for (const s of [1, -1]) HAT(P, 0.045, s * 0.09, 0.28, 0.33, KEM)
      for (const s of [1, -1]) for (const [z, zc] of [[0.08, 0.26], [0, 0], [-0.08, -0.26]]) THANH(P, [s * 0.04, 0.19, z], [s * 0.3, 0.02, zc], 0.045, S, 3) // sáu chân choãi
      RAU(P, 0.36, 0.28, 0.14, 0.14, 0.1, S)
    },
  },
  {
    ma: 'st-bo-ngua', ten: 'Bọ ngựa', nhom: 'con-trung', rong: 1.4, khongNguoiMau: true,
    ve: (P) => {
      const X = '#7fd36b', D = '#4fa64a'
      HOPX(P, 0.15, 0.12, 0.46, 0, 0.2, -0.16, X, -0.1)               // bụng dài nằm ngang
      HOPX(P, 0.11, 0.04, 0.4, 0, 0.275, -0.18, D, -0.1)              // cánh xếp
      THANH(P, [0, 0.22, 0.04], [0, 0.56, 0.2], 0.1, X)               // ngực vươn đứng
      HAT(P, 0.1, 0, 0.64, 0.24, X, 1.5, 0.9, 0.9)                    // đầu tam giác
      for (const s of [1, -1]) HAT(P, 0.05, s * 0.13, 0.67, 0.26, VANG)
      for (const s of [1, -1]) { THANH(P, [s * 0.07, 0.5, 0.18], [s * 0.1, 0.36, 0.36], 0.07, D); THANH(P, [s * 0.1, 0.36, 0.36], [s * 0.08, 0.56, 0.38], 0.05, D, 3) } // hai càng chắp trước ngực
      for (const s of [1, -1]) for (const z of [0.0, -0.24]) THANH(P, [s * 0.05, 0.18, z], [s * 0.24, 0.02, z - 0.08], 0.04, D, 3)
    },
  },
  {
    ma: 'st-canh-cam', ten: 'Cánh cam', nhom: 'con-trung', rong: 1.4, khongNguoiMau: true,
    ve: (P) => {
      const X = '#22b573', V = '#c6f25c'
      CHAN(P, [0.14, -0.04, -0.2], 0.33)
      VOM(P, 0.25, 0, 0.04, -0.1, X, 8, 0.85, 1, 1.2)                 // cánh cứng xanh ánh kim, thuôn dài
      VOM(P, 0.2, 0, 0.04, 0.16, toi(X, 0.25), 6, 0.8, 1.05, 0.8)     // ngực
      HAT(P, 0.08, 0, 0.09, 0.32, DEN, 1.2, 0.8, 1)
      for (const s of [1, -1]) HAT(P, 0.07, s * 0.11, 0.19, -0.08, V, 0.5, 0.35, 2.4) // vệt ánh sáng dọc cánh
      THANH(P, [0, 0.22, -0.38], [0, 0.26, -0.1], 0.03, toi(X, 0.4), 3)
      for (const s of [1, -1]) PHANG(P, [[s * 0.04, 0.34], [s * 0.2, 0.4], [s * 0.17, 0.31]], 0.03, 0.08, CAM) // râu xoè như quạt
    },
  },
  {
    ma: 'st-oc-sen', ten: 'Ốc sên', nhom: 'con-trung', rong: 1.4, khongNguoiMau: true,
    ve: (P) => {
      const T = '#ffd9a8'
      DUN(P, [[-0.4, 0], [0.34, 0], [0.4, 0.1], [0.37, 0.32], [0.26, 0.32], [0.2, 0.12], [-0.3, 0.1]], 0.2, 0, 0, 0, T, -Math.PI / 2) // thân mềm, đầu ngẩng
      BANH(P, 0.25, 0.2, 0, 0.34, -0.1, '#e5633a', 7)                 // vỏ xoắn: ba đĩa nhỏ dần chồng ngang
      BANH(P, 0.16, 0.28, 0, 0.34, -0.1, CAM, 5)
      BANH(P, 0.08, 0.34, 0, 0.34, -0.1, VANG, 4)
      for (const s of [1, -1]) { THANH(P, [s * 0.05, 0.3, 0.33], [s * 0.1, 0.47, 0.35], 0.04, T, 3); HAT(P, 0.045, s * 0.1, 0.5, 0.35, DEN) } // hai mắt trên cuống
    },
  },
  {
    ma: 'st-sau-buom', ten: 'Sâu bướm', nhom: 'con-trung', rong: 1.4, khongNguoiMau: true,
    ve: (P) => {
      const X = '#8fd94f', D = '#55b84a'
      BALL(P, 0.13, 0, 0.12, -0.27, D); BALL(P, 0.14, 0, 0.2, -0.1, X); BALL(P, 0.13, 0, 0.13, 0.07, D) // thân cong lên như sâu đo
      BALL(P, 0.16, 0, 0.19, 0.24, X)                                 // đầu
      for (const s of [1, -1]) HAT(P, 0.05, s * 0.08, 0.24, 0.35, DEN)
      for (const s of [1, -1]) GAI(P, [s * 0.06, 0.3, 0.26], [s * 0.12, 0.48, 0.3], 0.035, CAM, 3) // hai sừng nhỏ
      GAI(P, [0, 0.2, -0.32], [0, 0.34, -0.39], 0.04, CAM, 3)         // gai đuôi
    },
  },
]

// ═════════ ĐÁ QUÝ — 12 viên, mỗi viên một kiểu cắt hoặc một kiểu mọc ═════════
const DA_QUY = [
  {
    ma: 'st-hong-ngoc', ten: 'Hồng ngọc', nhom: 'da-quy', rong: 1.4, khongNguoiMau: true,
    ve: (P) => DAT(P, (Q) => { // cắt tròn nhiều mặt, nằm nghiêng trên chóp đáy
      TIEN(Q, [[0, 0], [0.37, 0.4]], 8, 0, 0, 0, '#b3202f')
      TIEN(Q, [[0.37, 0.4], [0.37, 0.46], [0.25, 0.6], [0, 0.6]], 8, 0, 0, 0, '#e5384d')
      DIA(Q, 0.2, 0, 0.603, 0, '#ff9aa8', 8)                          // mặt bàn sáng
    }, { rx: 0.82 }),
  },
  {
    ma: 'st-lam-ngoc', ten: 'Lam ngọc', nhom: 'da-quy', rong: 1.4, khongNguoiMau: true,
    ve: (P) => { // cắt hình giọt nước, dựng đứng
      TIEN(P, [[0, 0], [0.14, 0], [0.28, 0.14], [0.3, 0.32]], 6, 0, 0, 0, '#2548c9')
      TIEN(P, [[0.3, 0.32], [0.19, 0.56], [0, 0.8]], 6, 0, 0, 0, '#3d6ff0')
      HAT(P, 0.07, -0.09, 0.47, 0.17, '#cfe0ff', 0.5, 1.5, 0.5)       // vệt sáng
    },
  },
  {
    ma: 'st-luc-bao', ten: 'Lục bảo', nhom: 'da-quy', rong: 1.4, khongNguoiMau: true,
    ve: (P) => DAT(P, (Q) => { // cắt bậc thang hình chữ nhật vát góc
      TIEN(Q, [[0, 0], [0.1, 0], [0.24, 0.1], [0.29, 0.2], [0.29, 0.27], [0.22, 0.34]], 8, 0, 0, 0, '#12a05c', Math.PI / 8, 1.3, 1)
      TIEN(Q, [[0.22, 0.34], [0.15, 0.38], [0, 0.38]], 8, 0, 0, 0, '#5fe39a', Math.PI / 8, 1.3, 1)
    }, { rx: 0.62 }),
  },
  {
    ma: 'st-thach-anh-tim', ten: 'Thạch anh tím', nhom: 'da-quy', rong: 1.4, khongNguoiMau: true,
    ve: (P) => DAT(P, (Q) => { // nửa hốc đá, tinh thể tím mọc bên trong
      TIEN(Q, [[0, 0], [0.26, 0.07], [0.37, 0.3], [0.3, 0.32]], 7, 0, 0, 0, '#8d8799')
      TIEN(Q, [[0.3, 0.32], [0, 0.2]], 7, 0, 0, 0, '#4c2a85')
      GAI(Q, [0, 0.2, 0], [0, 0.56, 0], 0.1, '#b79cff', 4)
      for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5 + 0.3, c = Math.cos(a), d = Math.sin(a); GAI(Q, [0.15 * c, 0.24, 0.15 * d], [0.27 * c, 0.5 + (i % 2) * 0.06, 0.27 * d], 0.08, i % 2 ? '#8b5cf6' : '#a78bfa', 4) }
    }, { rx: 0.7 }),
  },
  {
    ma: 'st-ho-phach', ten: 'Hổ phách', nhom: 'da-quy', rong: 1.4, khongNguoiMau: true,
    ve: (P) => DAT(P, (Q) => { // viên nhựa cây nhẵn, có con bọ nhỏ kẹt trong
      CAU(Q, 0.3, 0, 0, 0, '#f5a524', 1.15, 0.72, 0.95, 7, 4)
      BALL(Q, 0.17, 0.26, -0.06, 0.1, '#ffbe3d', 1, 0.8, 1)           // giọt nhựa dính bên
      HAT(Q, 0.07, -0.02, 0.205, 0.0, '#5a2a0c', 0.8, 0.3, 1.9)       // thân bọ kẹt bên trong
      for (const s of [1, -1]) HAT(Q, 0.08, -0.02 + s * 0.1, 0.195, -0.02, '#8a4514', 1.3, 0.2, 0.8) // hai cánh
    }, { rx: 0.5, rz: 0.1 }),
  },
  {
    ma: 'st-da-mat-trang', ten: 'Đá mặt trăng', nhom: 'da-quy', rong: 1.4, khongNguoiMau: true,
    ve: (P) => { // viên tròn nhẵn như mặt trăng nhỏ, có vết lõm
      const R = 0.36
      CAU(P, R, 0, R, 0, '#e6ecff', 1, 1, 1, 8, 5)
      for (const [rx, rz, r] of [[0.5, 0.3, 0.1], [0.95, -0.5, 0.08], [0.2, -0.75, 0.07], [1.35, 0.25, 0.09], [-0.5, 0.2, 0.08]])
        CUM(P, (Q) => DIA(Q, r, 0, R * 0.985, 0, '#aab6e8', 5), { rx, rz, y: R })
    },
  },
  {
    ma: 'st-kim-cuong-tho', ten: 'Kim cương thô', nhom: 'da-quy', rong: 1.4, khongNguoiMau: true,
    ve: (P) => { // tinh thể tám mặt còn dính trong đá mẹ
      BALL(P, 0.3, 0, 0.13, 0, '#5d6179', 1.25, 0.5, 1.05); BALL(P, 0.18, -0.2, 0.16, -0.12, '#737892', 1, 0.9, 1)
      CUM(P, (Q) => HAT(Q, 0.27, 0, 0, 0, '#c9f6ff'), { rx: 0.35, rz: 0.3, x: 0.04, y: 0.47, z: 0.02 })
      CUM(P, (Q) => HAT(Q, 0.14, 0, 0, 0, '#8be3f7'), { rx: -0.3, rz: -0.4, x: -0.2, y: 0.34, z: 0.14 })
      HAT(P, 0.09, 0.27, 0.2, 0.16, '#e6fcff')
    },
  },
  {
    ma: 'st-cum-pha-le', ten: 'Cụm pha lê', nhom: 'da-quy', rong: 1.4, khongNguoiMau: true,
    ve: (P0) => DAT(P0, (P) => { // nhiều trụ sáu cạnh nhọn đầu mọc toả ra
      BALL(P, 0.3, 0, 0.08, 0, '#8d8799', 1.2, 0.4, 1.1)
      const tru = (r, h, col, o) => CUM(P, (Q) => TIEN(Q, [[r, 0], [r, h], [0, h + r * 1.5]], 6, 0, 0, 0, col), o)
      tru(0.1, 0.5, '#bdefff', { y: 0.08 })
      tru(0.075, 0.34, '#8fdcf7', { rz: -0.6, x: 0.08, y: 0.1, z: 0.04 })
      tru(0.075, 0.3, '#dff8ff', { rz: 0.65, x: -0.08, y: 0.1, z: -0.02 })
      tru(0.065, 0.26, '#ffc4e6', { rx: 0.7, x: 0, y: 0.1, z: 0.1 })
      tru(0.065, 0.3, '#8fdcf7', { rx: -0.6, rz: 0.2, x: 0.02, y: 0.1, z: -0.1 })
    }),
  },
  {
    ma: 'st-quang-sat', ten: 'Quặng sắt', nhom: 'da-quy', rong: 1.4, khongNguoiMau: true,
    ve: (P0) => DAT(P0, (P) => { // tảng đá góc cạnh, vân gỉ đỏ, hạt kim loại vuông
      const D1 = '#6b5a55', D2 = '#84564a', KL = '#d5dbe8'
      HOPX(P, 0.5, 0.36, 0.42, -0.04, 0.2, 0, D1, 0.1, 0.08, 0.3)
      HOPX(P, 0.3, 0.26, 0.3, 0.2, 0.14, 0.16, D2, -0.1, 0.1, -0.2)
      HOPX(P, 0.26, 0.2, 0.26, -0.24, 0.11, 0.16, D1, 0.15, -0.1, 0.5)
      HOPX(P, 0.54, 0.07, 0.46, -0.04, 0.24, 0, '#c4532e', 0.1, 0.08, 0.3) // vân gỉ
      HOPX(P, 0.17, 0.17, 0.17, 0.02, 0.42, -0.04, KL, 0.3, 0.2, 0.5)
      HOPX(P, 0.13, 0.13, 0.13, 0.26, 0.3, 0.2, KL, 0.2, 0.4, 0.1)
      HOPX(P, 0.11, 0.11, 0.11, -0.26, 0.26, 0.2, KL, 0.5, 0.1, 0.3)
      HOPX(P, 0.1, 0.1, 0.1, -0.2, 0.38, -0.12, KL, 0.1, 0.5, 0.7)
    }, { s: 0.94 }),
  },
  {
    ma: 'st-vang-com', ten: 'Vàng cốm', nhom: 'da-quy', rong: 1.4, khongNguoiMau: true,
    ve: (P) => { // cục vàng sần sùi, nhiều u tròn dính nhau
      const V1 = '#ffcf33', V2 = '#eaa91f'
      BALL(P, 0.24, 0, 0.2, 0, V1, 1.1, 0.85, 1); BALL(P, 0.18, 0.22, 0.15, 0.08, V2); BALL(P, 0.16, -0.22, 0.13, -0.04, V2, 1, 0.85, 1)
      BALL(P, 0.15, 0.03, 0.4, -0.04, V1); BALL(P, 0.13, -0.08, 0.11, 0.21, V1, 1, 0.85, 1)
      HAT(P, 0.06, 0.12, 0.47, 0.08, '#fff6c8'); HAT(P, 0.05, -0.24, 0.26, 0.06, '#fff6c8') // ánh lấp lánh
    },
  },
  {
    ma: 'st-da-sao-bang', ten: 'Đá sao băng', nhom: 'da-quy', rong: 1.4, khongNguoiMau: true,
    ve: (P0) => DAT(P0, (P) => { // đá đen rỗ, còn than hồng và ba lưỡi lửa
      const D = '#3b3552', L = '#ff7a1a'
      BALL(P, 0.29, 0, 0.24, 0.04, D, 1.15, 0.85, 1); HAT(P, 0.2, 0.2, 0.16, -0.08, toi(D, 0.2)); HAT(P, 0.18, -0.22, 0.16, 0.1, toi(D, 0.2))
      for (const [x, y, z] of [[0.1, 0.36, 0.26], [-0.14, 0.24, 0.3], [0.3, 0.26, 0.1], [-0.02, 0.48, 0.06]]) HAT(P, 0.075, x, y, z, L)
      GAI(P, [0.02, 0.36, -0.14], [0.06, 0.78, -0.32], 0.1, L, 4)
      GAI(P, [-0.12, 0.34, -0.12], [-0.22, 0.62, -0.3], 0.07, VANG, 4); GAI(P, [0.16, 0.34, -0.14], [0.28, 0.58, -0.3], 0.07, VANG, 4)
    }, { s: 0.94 }),
  },
  {
    ma: 'st-ngoc-bich', ten: 'Ngọc bích', nhom: 'da-quy', rong: 1.4, khongNguoiMau: true,
    ve: (P) => { // đĩa ngọc có lỗ giữa, dựng trên đế gỗ
      BOX(P, 0.46, 0.08, 0.24, 0, 0.04, 0, MAU.go[3])
      CUM(P, (Q) => {
        TIEN(Q, [[0.13, -0.05], [0.33, -0.05], [0.33, 0.05], [0.13, 0.05], [0.13, -0.05]], 9, 0, 0, 0, '#3fbf8a')
        for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.6; HAT(Q, 0.05, 0.23 * Math.cos(a), 0.05, 0.23 * Math.sin(a), '#b8f2d5', 1, 0.5, 1) } // bốn núm nổi
      }, { rx: Math.PI / 2 - 0.16, y: 0.4, z: -0.02 })
    },
  },
]
// ═════════ HOÁ THẠCH — 6 món ═════════
const XUONG = '#f4ead0', SA_THACH = '#dcc59c', DA_NAU = '#b9a58a', DA_SAM = '#7f776d'
const HOA_THACH = [
  {
    ma: 'st-xuong-khung-long', ten: 'Xương khủng long', nhom: 'hoa-thach', rong: 1.4, khongNguoiMau: true,
    ve: (P) => { // một khúc xương hai đầu loe, gác trên phiến đá
      HOPX(P, 0.66, 0.1, 0.48, 0, 0.05, 0, DA_NAU, 0, 0, 0.15)
      HAT(P, 0.12, 0.2, 0.14, -0.1, DA_SAM)
      CUM(P, (Q) => {
        TRUN(Q, 0.075, 0.4, 0, 0, 0, XUONG, 5, 'x', true)
        for (const s of [1, -1]) for (const t of [1, -1]) BALL(Q, 0.105, s * 0.23, 0, t * 0.075, XUONG)
      }, { rz: 0.2, ry: 0.45, y: 0.26 })
    },
  },
  {
    ma: 'st-oc-xoan-hoa-thach', ten: 'Ốc xoắn hoá thạch', nhom: 'hoa-thach', rong: 1.4, khongNguoiMau: true,
    ve: (P0) => DAT(P0, (P) => { // vỏ xoắn dẹt nhiều vòng, có gân, dựng nghiêng trên đá
      DAT(P, (Q) => {
        CYL(Q, 0.35, 0.35, 0.14, 0, 0.07, 0, '#a98d68', 9)            // vòng ngoài
        COT(Q, 0.23, 0.05, 0.07, 0.14, -0.04, SA_THACH, 8); DIA(Q, 0.23, 0.07, 0.19, -0.04, SA_THACH, 8) // vòng giữa lệch tâm
        COT(Q, 0.11, 0.05, 0.13, 0.19, -0.06, XUONG, 8); DIA(Q, 0.11, 0.13, 0.24, -0.06, XUONG, 8)       // vòng trong
        for (let i = 0; i < 5; i++) { const a = 1.9 + i * 0.6; TAM(Q, 0.12, 0.035, 0.285 * Math.cos(a), 0.142, 0.285 * Math.sin(a), DA_SAM, -a) } // gân
      }, { rx: 1.0, y: 0.04 })
      BALL(P, 0.24, 0, 0.06, -0.1, DA_SAM, 1.3, 0.4, 0.9)
    }),
  },
  {
    ma: 'st-la-hoa-thach', ten: 'Lá in trên đá', nhom: 'hoa-thach', rong: 1.4, khongNguoiMau: true,
    ve: (P) => DAT(P, (Q) => { // phiến đá sẫm tách lớp, in hình chiếc lá
      PHANG(Q, [[-0.36, -0.2], [-0.1, -0.3], [0.3, -0.24], [0.38, 0.06], [0.16, 0.3], [-0.28, 0.26]], 0.12, 0, DA_SAM)
      CUM(Q, (R) => {
        PHANG(R, [[-0.24, 0], [-0.1, 0.11], [0.08, 0.13], [0.27, 0], [0.08, -0.13], [-0.1, -0.11]], 0.025, 0.12, '#ecdcae')
        TAM(R, 0.6, 0.03, -0.02, 0.15, 0, '#8a6f3c')                  // gân giữa và cuống
        for (const x of [-0.08, 0.07]) for (const t of [1, -1]) TAM(R, 0.11, 0.022, x + 0.03, 0.15, t * 0.045, '#8a6f3c', t * 0.9)
      }, { ry: 0.45 })
    }, { rx: 0.55 }),
  },
  {
    ma: 'st-trung-khung-long', ten: 'Trứng khủng long', nhom: 'hoa-thach', rong: 1.4, khongNguoiMau: true,
    ve: (P0) => DAT(P0, (P) => { // trứng đá lốm đốm, nằm nghiêng giữa ba hòn đá
      for (const [x, z, r] of [[-0.26, 0.12, 0.13], [0.26, 0.06, 0.12], [0.02, -0.26, 0.13]]) HAT(P, r, x, r * 0.6, z, DA_SAM, 1, 0.7, 1)
      CUM(P, (Q) => {
        const pr = [[0, 0], [0.19, 0.05], [0.29, 0.24], [0.26, 0.44], [0.15, 0.62], [0, 0.7]]
        TIEN(Q, pr, 7, 0, 0, 0, '#efe2c0')
        for (const [y, r, a] of [[0.2, 0.27, 1.2], [0.36, 0.275, 2.0], [0.5, 0.22, 1.1], [0.3, 0.28, 0.4], [0.56, 0.19, 2.4]]) HAT(Q, 0.055, r * Math.cos(a), y, r * Math.sin(a), '#b08a5a') // đốm nâu
      }, { rz: 0.22, x: 0.06, y: 0.02 })
    }),
  },
  {
    ma: 'st-rang-lon', ten: 'Răng lớn', nhom: 'hoa-thach', rong: 1.4, khongNguoiMau: true,
    ve: (P0) => DAT(P0, (P) => { // răng nanh cong, chân răng sẫm màu, cắm trên đá
      BALL(P, 0.27, 0, 0.07, 0, DA_SAM, 1.15, 0.42, 1)
      COT(P, 0.2, 0.22, 0, 0.07, 0, '#c9a877', 6, 0.17)               // chân răng
      VONG(P, 0.17, 0.035, 0, 0.29, 0, '#a8875a', 6, true)            // gờ lợi
      CUM(P, (Q) => COT(Q, 0.17, 0.3, 0, 0, 0, XUONG, 6, 0.11), { rz: -0.22, y: 0.28 }) // thân răng
      GAI(P, [0.085, 0.56, 0], [0.27, 0.8, 0], 0.11, XUONG, 6)        // mũi cong
    }, { s: 0.95 }),
  },
  {
    ma: 'st-dau-chan-da', ten: 'Dấu chân trên phiến đá', nhom: 'hoa-thach', rong: 1.4, khongNguoiMau: true,
    ve: (P) => DAT(P, (Q) => { // phiến sa thạch, dấu chân ba ngón
      PHANG(Q, [[-0.3, -0.36], [0.2, -0.38], [0.36, -0.1], [0.3, 0.3], [-0.1, 0.38], [-0.36, 0.1]], 0.12, 0, SA_THACH)
      const V = '#8f7753'
      DIA(Q, 0.13, 0, 0.141, 0.19, V, 6)                              // gót
      const ngon = (goc, dai) => { const c = Math.cos(goc), d = Math.sin(goc), q = ([x, z]) => [x * c - z * d, 0.17 + x * d + z * c]; PHANG(Q, [[-0.07, 0.02], [0.07, 0.02], [0.025, -dai], [-0.025, -dai]].map(q), 0.02, 0.12, V) }
      ngon(0, 0.44); ngon(0.62, 0.36); ngon(-0.62, 0.36)
    }, { rx: 0.5 }),
  },
]

// ═════════ HUY HIỆU — 6 chiếc tròn có hình nổi của sáu địa điểm, không chữ ═════════
// nen: màu mặt; hinh(Q, y): vẽ hình nổi nằm trên mặt y; toạ độ trên mặt: u sang phải, v lên trên → điểm (u, y, −v)
function HUY_HIEU_TRON(P, nen, hinh, vien = MAU.vang) {
  DAT(P, (Q) => {
    CYL(Q, 0.37, 0.37, 0.08, 0, 0.04, 0, vien, 10)
    DIA(Q, 0.31, 0, 0.082, 0, nen, 10)
    hinh(Q, 0.082)
  }, { rx: Math.PI / 2 - 0.45 })
}
const NOI = (Q, pts, day, y, col) => DUN(Q, pts, day, 0, y + day / 2, 0, col, 0, true) // hình nổi: pts = [[u, v], …]
const HUY_HIEU = [
  {
    ma: 'st-huy-hieu-so-thu', ten: 'Huy hiệu Sở thú', nhom: 'huy-hieu', rong: 1.4, khongNguoiMau: true,
    ve: (P) => HUY_HIEU_TRON(P, '#ffc04d', (Q, y) => { // dấu chân thú
      NOI(Q, [[-0.12, -0.19], [0.12, -0.19], [0.17, -0.07], [0.08, 0.03], [-0.08, 0.03], [-0.17, -0.07]], 0.04, y, NAU)
      for (const [u, v] of [[-0.19, 0.07], [-0.07, 0.17], [0.07, 0.17], [0.19, 0.07]]) HAT(Q, 0.06, u, y + 0.01, -v, NAU, 1, 0.6, 1.25)
    }),
  },
  {
    ma: 'st-huy-hieu-ho-cau', ten: 'Huy hiệu Hồ câu', nhom: 'huy-hieu', rong: 1.4, khongNguoiMau: true,
    ve: (P) => HUY_HIEU_TRON(P, XANH, (Q, y) => { // con cá
      NOI(Q, [[0.21, 0.02], [0.1, 0.12], [-0.04, 0.12], [-0.12, 0.04], [-0.23, 0.14], [-0.23, -0.1], [-0.12, 0.0], [-0.04, -0.08], [0.1, -0.08]], 0.04, y, CAM)
      DIA(Q, 0.03, 0.1, y + 0.042, -0.05, DEN, 4)
      for (const [u, v, r] of [[0.2, 0.19, 0.035], [0.12, 0.24, 0.025]]) DIA(Q, r, u, y + 0.003, -v, KEM, 5) // bong bóng
      for (const u of [-0.12, 0.08]) TAM(Q, 0.14, 0.03, u, y + 0.003, 0.19, '#bfe3ff')                        // gợn nước
    }),
  },
  {
    ma: 'st-huy-hieu-san-bong', ten: 'Huy hiệu Sân bóng', nhom: 'huy-hieu', rong: 1.4, khongNguoiMau: true,
    ve: (P) => HUY_HIEU_TRON(P, LA, (Q, y) => { // quả bóng
      CYL(Q, 0.22, 0.22, 0.04, 0, y + 0.02, 0, KEM, 8)
      DIA(Q, 0.085, 0, y + 0.042, 0, DEN, 5)
      for (let i = 0; i < 5; i++) { const a = Math.PI / 2 + i * Math.PI * 2 / 5 + Math.PI / 5; DIA(Q, 0.055, 0.18 * Math.cos(a), y + 0.042, 0.18 * Math.sin(a), DEN, 3) }
    }),
  },
  {
    ma: 'st-huy-hieu-quang-truong', ten: 'Huy hiệu Quảng trường', nhom: 'huy-hieu', rong: 1.4, khongNguoiMau: true,
    ve: (P) => HUY_HIEU_TRON(P, DO, (Q, y) => NOI(Q, SAO(0.27), 0.05, y, VANG)), // ngôi sao
  },
  {
    ma: 'st-huy-hieu-hang-boss', ten: 'Huy hiệu Hang boss', nhom: 'huy-hieu', rong: 1.4, khongNguoiMau: true,
    ve: (P) => HUY_HIEU_TRON(P, '#4c2a85', (Q, y) => { // cặp sừng cong
      for (const s of [1, -1]) NOI(Q, [[0.03, -0.14], [0.14, -0.16], [0.25, -0.03], [0.22, 0.2], [0.14, 0.02], [0.06, -0.03]].map(([u, v]) => [u * s, v]), 0.045, y, KEM)
      HAT(Q, 0.06, 0, y + 0.01, 0.17, DO, 1, 0.7, 1)
    }, '#6b6f85'),
  },
  {
    ma: 'st-huy-hieu-nha-lop', ten: 'Huy hiệu Nhà lớp', nhom: 'huy-hieu', rong: 1.4, khongNguoiMau: true,
    ve: (P) => HUY_HIEU_TRON(P, '#8fdcf7', (Q, y) => { // ngôi nhà
      NOI(Q, [[-0.15, -0.2], [0.15, -0.2], [0.15, 0.02], [-0.15, 0.02]], 0.04, y, KEM)
      NOI(Q, [[-0.23, 0.0], [0.23, 0.0], [0, 0.21]], 0.055, y, DO)
      TAM(Q, 0.08, 0.13, -0.05, y + 0.042, 0.135, NAU)                // cửa
      DIA(Q, 0.04, 0.08, y + 0.042, 0.08, XANH, 4)                    // cửa sổ
    }),
  },
]

export const DANH_MUC = [...CON_TRUNG, ...DA_QUY, ...HOA_THACH, ...HUY_HIEU]
