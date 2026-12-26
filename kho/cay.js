// KHO HÌNH — MẢNG CÂY VÀ THIÊN NHIÊN. Luật: PHONG-CACH.md. 4 nhóm: cay (cây) · bui (bụi) · hoa (khóm hoa) · da-co (đá, gỗ, nấm, cỏ); thêm nhóm ghep (mục ghép thử, không tính ngân sách).
// 85 mục + 2 mục ghép. Đợt 26/12 thêm cây THEO VÙNG, mỗi mục có trường `vung` để map chọn: 'tuyet' (8) · 'sa-mac' (8) · 'nhiet-doi' (8) · 'nui-lua' (6) · 'phep' (6, map lễ hội).
//   Mục không có `vung` là cây của làng, vùng nào cũng dùng được. Màu tuyết, băng, cát, đá núi lửa chép ĐÚNG mã màu ô đất trong bảng RN của rung-nui.js.
// Cây có quả ghi `coQua: true` (cay-cam, cay-tao, cay-xoai, cay-dao-qua, cay-buoi, cay-vai, cay-chau-quat): gọi `ve` với o.khongQua = true thì ra cây vừa hái hết quả.
// ĐANG ĐƯỢC ../main.js NHẬP (không đổi tên, không đổi tham số): CAY.
// CẦN THÊM Ở LÕI: CANH (trụ / nón nối hai điểm, có bản hở hai đầu cho nhẹ) · DAI (dải lá mỏng hai mặt) · HAT (khối 8 mặt, 8 tam giác) · MANG (khối 8 mặt bẹp áp theo một hướng)
//   · DIA (đĩa phẳng ngửa lên) · KHOI (khối đá: cầu 20 mặt xoay được, cắt phẳng ở mặt đất) · QUA (khối 8 mặt có một MẶT ngửa lên: quả tròn rẻ, nong-trai.js cũng đang chép một bản)
//   · BEP (cầu 20 mặt bóp dẹt rồi mới xoay: lá dày, phiến xương rồng) · BONG (bông hoa tám cánh) · chau (chậu cảnh có vành và mặt đất). Đang viết tạm ngay dưới đây.
// Hoa sen, hoa súng vẽ với y = 0 là MẶT NƯỚC (đặt lên hồ, không kèm nước). Mã mùa: cay-la-vang (thu), cay-trui-la (đông), cay-thong-trang-tri (Noel).
import * as THREE from 'three'
import { BOX, CYL, BALL, THEM, MAU, VOM, DUN, SAO, toi, nhat, datMon } from './loi.js'

// cây tán tròn; `pick` chọn màu tán (có thể ra hoa anh đào)
export const CAY = (P, x, z, s, pick) => {
  CYL(P, 0.2 * s, 0.28 * s, 2.2 * s, x, 1.1 * s, z, '#7a5530', 6)
  BALL(P, 1.3 * s, x, 2.9 * s, z, pick(['#4fa35a', '#5fb869', '#6cc27a', '#6cc27a', '#ffb7c5']), 1, 1.1, 1)
  BALL(P, 0.8 * s, x + 0.5 * s, 3.7 * s, z - 0.2 * s, '#7fd08a')
}

// ── hàm dựng hình riêng của mảng cây ──
const V = (a) => new THREE.Vector3(a[0], a[1], a[2])
const TRUC_Y = new THREE.Vector3(0, 1, 0)
const TAU = Math.PI * 2
// trụ / nón nối điểm a → b (thân nghiêng, cành, cọng): bán kính r0 ở a, r1 ở b. Mặc định HỞ hai đầu (đầu chìm trong tán / đất), kin = có nắp.
const CANH = (P, r0, r1, a, b, col, seg = 5, kin = false) => {
  const A = V(a), B = V(b), d = B.clone().sub(A), h = d.length()
  const g = new THREE.CylinderGeometry(r1, r0, h, seg, 1, !kin)
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(TRUC_Y, d.normalize()))
  g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2)
  THEM(P, g, col)
}
// nón đứng, y = đáy
const NON = (P, r, h, x, y, z, col, seg = 6, kin = false) => CANH(P, r, 0, [x, y, z], [x, y + h, z], col, seg, kin)
// khối 8 mặt (8 tam giác): quả, nụ, bông hoa nhỏ
const HAT = (P, r, x, y, z, col, sx = 1, sy = 1, sz = 1, ry = 0) => {
  const g = new THREE.OctahedronGeometry(r, 0); g.scale(sx, sy, sz); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col)
}
// mảng dẹt (khối 8 mặt bẹp) nằm ÁP theo hướng n tại điểm p: chùm hoa, mảng rêu bám trên mặt tán
const MANG = (P, r, day, p, n, col, xoay = 0) => {
  const g = new THREE.OctahedronGeometry(r, 0); g.scale(1, day, 1); if (xoay) g.rotateY(xoay)
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(TRUC_Y, V(n).normalize())); g.translate(p[0], p[1], p[2]); THEM(P, g, col)
}
const tuTamGiac = (v) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3)); g.computeVertexNormals(); return g }
// dải lá mỏng HAI MẶT đi qua các điểm pts, bề ngang ws[i] ở từng điểm (4 tam giác một đoạn). ngang = [x, z] ép hướng bề ngang (cho lá mọc thẳng đứng).
const DAI = (P, pts, ws, col, ngang = null, day = 0.05) => {
  const L = [], R = [], L2 = [], R2 = [], v = []
  for (let i = 0; i < pts.length; i++) {
    const p = V(pts[i]), t = V(pts[Math.min(i + 1, pts.length - 1)]).sub(V(pts[Math.max(i - 1, 0)]))
    const n = ngang ? new THREE.Vector3(ngang[0], 0, ngang[1]) : new THREE.Vector3(t.z, 0, -t.x)
    if (n.lengthSq() < 1e-8) n.set(1, 0, 0)
    n.normalize().multiplyScalar(Math.max(ws[i], 0.02) / 2)
    L.push(p.clone().add(n)); R.push(p.clone().sub(n))
    const lung = t.cross(n).normalize().multiplyScalar(day) // mặt lưng lùi lại `day` (hai mặt trùng nhau thì bóng đổ tự rỗ)
    L2.push(L[i].clone().sub(lung)); R2.push(R[i].clone().sub(lung))
  }
  const tg = (a, b, c) => v.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z)
  for (let i = 0; i + 1 < pts.length; i++) {
    tg(L[i], R[i], R[i + 1]); tg(L[i], R[i + 1], L[i + 1])
    tg(L2[i], R2[i + 1], R2[i]); tg(L2[i], L2[i + 1], R2[i + 1])
  }
  THEM(P, tuTamGiac(v), col)
}
// đĩa phẳng ngửa lên (n tam giác), khuyet = số múi bỏ trống (lá sen, lá súng có khe)
const DIA = (P, r, x, y, z, col, n = 7, khuyet = 0, xoay = 0) => {
  const v = []
  for (let i = 0; i < n - khuyet; i++) {
    const a0 = xoay + i / n * TAU, a1 = xoay + (i + 1) / n * TAU
    v.push(x, y, z, x + Math.cos(a0) * r, y, z - Math.sin(a0) * r, x + Math.cos(a1) * r, y, z - Math.sin(a1) * r)
  }
  THEM(P, tuTamGiac(v), col)
}
// khối đá: cầu 20 mặt xoay lệch, bóp méo, phần chìm dưới y0 bị cắt phẳng
const KHOI = (P, r, x, y, z, col, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, y0 = 0) => {
  const g = new THREE.IcosahedronGeometry(r, 0); if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); g.scale(sx, sy, sz); g.translate(x, y, z)
  const a = g.attributes.position.array; for (let i = 1; i < a.length; i += 3) if (a[i] < y0) a[i] = y0
  g.computeVertexNormals(); THEM(P, g, col)
}

// khối 8 mặt xoay cho MỘT MẶT ngửa lên (quả tròn rẻ: nhìn từ trên không nhọn như HAT) — 8 tam giác
const _qQua = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 1, 1).normalize(), TRUC_Y)
const QUA = (P, r, x, y, z, col, sx = 1, sy = 1, sz = 1, ry = 0) => {
  const g = new THREE.OctahedronGeometry(r, 0); g.applyQuaternion(_qQua); g.scale(sx, sy, sz); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col)
}
// khối cầu 20 mặt bóp theo ba trục RỒI MỚI xoay: nghiêng quanh z, xoay quanh trục đứng (lá xương rồng dẹt, cánh hoa dày) — 20 tam giác
const BEP = (P, r, x, y, z, col, sx = 1, sy = 1, sz = 1, nghieng = 0, ry = 0) => {
  const g = new THREE.IcosahedronGeometry(r, 0); g.scale(sx, sy, sz); if (nghieng) g.rotateZ(nghieng); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col)
}
// bông hoa tám cánh nằm ngang: hai khối 8 mặt bẹp lệch nhau 45° + nhuỵ (24 tam giác)
const BONG = (P, r, x, y, z, canh, canh2, nhuy, ry = 0) => {
  HAT(P, r, x, y, z, canh, 1, 0.26, 1, ry); HAT(P, r * 0.9, x, y + 0.02, z, canh2, 1, 0.26, 1, ry + 0.785); QUA(P, r * 0.38, x, y + r * 0.22, z, nhuy)
}
// điểm trên mặt một mảng tán tròn (tâm c, bán kính r, độ dẹt sy): a = góc quanh trục đứng, lat = vĩ độ (âm là nửa dưới)
const tren = (c, r, sy, a, lat) => [c[0] + Math.cos(a) * Math.cos(lat) * r, c[1] + Math.sin(lat) * r * sy, c[2] + Math.sin(a) * Math.cos(lat) * r]
// chậu cảnh đặt ở gốc toạ độ: thân chậu thuôn + vành miệng + mặt đất trong chậu (bán kính miệng r, cao h) — 7 × seg tam giác
const chau = (P, r, h, mau, seg = 6) => {
  CANH(P, r * 0.72, r, [0, 0, 0], [0, h - 0.14, 0], mau, seg)
  CANH(P, r + 0.07, r + 0.07, [0, h - 0.14, 0], [0, h, 0], nhat(mau, 0.22), seg, true)
  DIA(P, r - 0.04, 0, h + 0.012, 0, '#6b4a3a', seg)
}

// ── màu riêng của mảng ──
const LA = MAU.la, GO = MAU.go
const LA_DAM = ['#3c8a52', '#43965a', '#4a9e5c']    // thông, xoài, hoa sữa
const LA_NON = ['#8fd67e', '#9cdc86', '#a6e08f']    // chuối, liễu, lá non
const LA_TRE = ['#9cc866', '#a9d072', '#b7d67e']
const HONG = ['#ffb7c5', '#ffc4d0', '#ffa8bb']      // anh đào
const HONG_DAO = ['#ff8fab', '#ffa3b8', '#ff7a9c']  // hoa đào
const DO_PHUONG = ['#ff5a4d', '#ff6b4a', '#ff7b54']
const VANG_MAI = ['#ffd23f', '#ffdc5e', '#ffc933']
const THU = ['#f2a93b', '#f5c04a', '#e98b3a']
const GO_DAM = '#6b4a3a'
// ── màu theo vùng: tuyết, sa mạc, rừng, núi lửa lấy ĐÚNG mã màu ô đất trong bảng RN của rung-nui.js (đổi bên đó thì đổi theo ở đây) ──
const TUYET = ['#f1f7fd', '#e0ebf6', '#fbfdff']      // tuyết · tuyết trong bóng · tuyết sáng
const BANG = ['#bfe6f7', '#e2f5fd', '#95cfee']       // băng · băng sáng · băng đậm
const LA_TUYET = ['#2f7d5c', '#37896a', '#2a7052']   // lá kim xanh lạnh, nổi trên nền tuyết
const XR = ['#4fa878', '#5db586', '#43996b']         // xương rồng
const CAT = ['#f6e7b8', '#ead698', '#dcb98c']        // cát · cát đậm · đất nứt
const GO_KHO = ['#a98463', '#96724f', '#b8956f']     // gỗ khô bạc màu
const LA_RUNG = ['#2f9160', '#3aa56c', '#27804f']    // lá rừng nhiệt đới, đậm hơn nền rừng #93cf7c
const DA_DEN = ['#4d4a5c', '#615d73', '#393646']     // đá núi lửa
const THAN = ['#2a2630', '#3a3442', '#1f1c26']       // gỗ cháy
const LUA = ['#ff7b3c', '#ffd23f', '#ff5a2e']        // dung nham · lửa vàng · than hồng
const TRO = ['#9a96a6', '#b5b1c0', '#827e90']        // tro

// ── cho trang xem kho (kho/xem.html?kho=cay) ──
export const NGAN_SACH = 150 // tam giác tối đa một món
export const DANH_MUC = [
  // ═════════ CÂY (cao 3–6) ═════════
  { ma: 'cay-tan-tron', ten: 'Cây tán tròn', nhom: 'cay', rong: 5, ve: (P, o) => CAY(P, 0, 0, 1, o.pick) },

  { ma: 'cay-thong', ten: 'Cây thông', nhom: 'cay', rong: 4,
    ve: (P, o) => {
      CANH(P, 0.26, 0.2, [0, 0, 0], [0, 1.1, 0], GO[0], 5)
      NON(P, 1.5, 2.0, 0, 0.8, 0, o.pick(LA_DAM), 8, true)
      NON(P, 1.2, 1.8, 0, 1.95, 0, o.pick(LA_DAM), 8)
      NON(P, 0.85, 1.7, 0, 3.1, 0, o.pick(LA_DAM), 8)
    } },

  { ma: 'cay-dua', ten: 'Cây dừa', nhom: 'cay', rong: 6,
    ve: (P, o) => {
      const go = o.pick(['#a8763f', '#b08050', '#9c6e3c']), la = o.pick(LA)
      const d = [[0, 0, 0], [0.18, 1.3, 0], [0.42, 2.5, 0], [0.75, 3.6, 0], [1.15, 4.6, 0]]
      for (let i = 0; i < 4; i++) CANH(P, 0.27 - 0.03 * i, 0.24 - 0.03 * i, d[i], [d[i + 1][0], d[i + 1][1] + 0.06, 0], go, 5)
      const T = d[4]
      for (let i = 0; i < 7; i++) {
        const a = i / 7 * TAU + 0.2, cx = Math.cos(a), cz = Math.sin(a), len = 2.0 + o.R() * 0.4
        DAI(P, [[T[0], T[1], 0], [T[0] + cx * len * 0.5, T[1] + 0.45, cz * len * 0.5], [T[0] + cx * len, T[1] - 0.55, cz * len]], [0.4, 0.7, 0.12], i % 2 ? la : LA[3])
      }
      for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5; HAT(P, 0.22, T[0] + Math.cos(a) * 0.24, T[1] - 0.22, Math.sin(a) * 0.24, '#8a5a3c') }
    } },

  { ma: 'cay-anh-dao', ten: 'Cây anh đào', nhom: 'cay', rong: 6,
    ve: (P, o) => {
      CANH(P, 0.28, 0.2, [0, 0, 0], [0.05, 1.5, 0], GO_DAM, 6)
      CANH(P, 0.16, 0.09, [0.05, 1.4, 0], [-1.0, 2.6, 0.3], GO_DAM, 4)
      CANH(P, 0.16, 0.09, [0.05, 1.4, 0], [1.05, 2.7, -0.2], GO_DAM, 4)
      BALL(P, 1.25, 0.05, 3.2, 0, o.pick(HONG), 1, 0.9, 1)
      BALL(P, 0.95, -1.15, 2.85, 0.3, o.pick(HONG), 1, 0.85, 1)
      BALL(P, 0.95, 1.2, 2.95, -0.2, o.pick(HONG), 1, 0.85, 1)
      BALL(P, 0.75, 0.2, 4.0, -0.1, '#ffd3dc')
    } },

  { ma: 'cay-phuong', ten: 'Cây phượng', nhom: 'cay', rong: 6,
    ve: (P, o) => {
      CANH(P, 0.36, 0.24, [0, 0, 0], [0, 1.9, 0], GO[1], 6)
      CANH(P, 0.2, 0.1, [0, 1.6, 0], [-1.4, 3.1, 0.3], GO[1], 4)
      CANH(P, 0.2, 0.1, [0, 1.6, 0], [1.4, 3.2, -0.3], GO[1], 4)
      // tán dẹt xoè rộng như cái ô: ba mảng lá xanh, MỖI mảng đội một chỏm hoa đỏ ⇒ nhìn từ trên là đỏ rực, viền lá xanh ló ra quanh mép
      const la = o.pick([LA[1], LA[2]])
      for (const [x, y, z, r] of [[-1.45, 3.35, 0.2, 1.25], [1.4, 3.45, -0.15, 1.3], [0, 3.75, 0.1, 1.35]]) {
        KHOI(P, r, x, y, z, la, 1.1, 0.45, 1, o.R() * 3, o.R() * 3)
        VOM(P, r * 0.86, x, y + 0.2, z, o.pick(DO_PHUONG), 5, 0.42, 1.1, 1)
      }
      MANG(P, 0.26, 0.12, [1.5, 0.03, 1.3], [0, 1, 0], DO_PHUONG[0], 0.5); MANG(P, 0.2, 0.12, [-1.2, 0.03, 1.6], [0, 1, 0], DO_PHUONG[2], 1.2)   // cánh hoa rụng dưới gốc
    } },

  { ma: 'cay-bang', ten: 'Cây bàng', nhom: 'cay', rong: 5,
    ve: (P, o) => {
      CANH(P, 0.28, 0.12, [0, 0, 0], [0, 5.3, 0], GO[0], 6)
      CYL(P, 1.5, 1.85, 0.38, 0, 2.75, 0, o.pick(LA), 7)
      CYL(P, 1.15, 1.4, 0.36, 0, 3.75, 0, o.pick(LA), 7)
      CYL(P, 0.75, 0.95, 0.34, 0, 4.65, 0, o.pick(LA), 7)
      BALL(P, 0.55, 0, 5.4, 0, LA[3], 1, 0.6, 1)
    } },

  { ma: 'cay-tre', ten: 'Khóm tre', nhom: 'cay', rong: 5,
    ve: (P, o) => {
      for (let i = 0; i < 5; i++) {
        const a = i / 5 * TAU + o.R() * 0.6, cx = Math.cos(a), cz = Math.sin(a), rb = 0.22 + o.R() * 0.15, ng = 0.5 + o.R() * 0.5, h = 4.2 + o.R() * 1.4
        const b = [cx * rb, 0, cz * rb], m = [cx * (rb + ng * 0.3), h * 0.55, cz * (rb + ng * 0.3)], t = [cx * (rb + ng * 1.3), h, cz * (rb + ng * 1.3)]
        const mau = o.pick(LA_TRE)
        CANH(P, 0.11, 0.09, b, m, mau, 3); CANH(P, 0.09, 0.04, m, t, mau, 3)
        for (let j = 0; j < 2; j++) {
          const k = j ? 1 : 0.6, s = [m[0] + (t[0] - m[0]) * k, m[1] + (t[1] - m[1]) * k, m[2] + (t[2] - m[2]) * k]
          const a2 = a + (j ? 0.5 : -0.9), dx = Math.cos(a2), dz = Math.sin(a2)
          DAI(P, [s, [s[0] + dx * 0.55, s[1] + 0.05, s[2] + dz * 0.55], [s[0] + dx * 1.1, s[1] - 0.4, s[2] + dz * 1.1]], [0.1, 0.42, 0.06], o.pick(LA))
        }
      }
    } },

  { ma: 'cay-chuoi', ten: 'Cây chuối', nhom: 'cay', rong: 5,
    ve: (P, o) => {
      CANH(P, 0.32, 0.22, [0, 0, 0], [0, 1.9, 0], '#a5cf74', 6)
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * TAU + 0.3, cx = Math.cos(a), cz = Math.sin(a), len = 1.9 + o.R() * 0.5, cao = 1.9
        DAI(P, [[0, cao - 0.1, 0], [cx * len * 0.35, cao + 0.95, cz * len * 0.35], [cx * len * 0.75, cao + 0.85, cz * len * 0.75], [cx * len, cao + 0.1, cz * len]],
          [0.3, 0.8, 0.75, 0.2], o.pick(LA_NON))
      }
      DAI(P, [[0, 1.8, 0], [0.05, 2.9, 0.05], [0.12, 3.5, 0.1]], [0.25, 0.5, 0.1], LA_NON[2], [1, 0.4])
      BOX(P, 0.3, 0.42, 0.3, 0.42, 1.35, 0.2, '#ffd23f', 0.4); BOX(P, 0.22, 0.3, 0.22, 0.48, 1.02, 0.22, '#f5c542', 0.9)
      HAT(P, 0.13, 0.52, 0.72, 0.24, '#a04668', 1, 1.5, 1)
    } },

  { ma: 'cay-hoa-sua', ten: 'Cây hoa sữa', nhom: 'cay', rong: 5,
    ve: (P, o) => {
      // thân thẳng cao, tán BẦU DỤC đứng (không nhọn như thông), phủ từng chùm hoa trắng kem
      CANH(P, 0.26, 0.17, [0, 0, 0], [0, 2.9, 0], GO[0], 6)
      const C = [0, 3.95, 0], rx = 1.25, ry = 1.7
      KHOI(P, 1.25, C[0], C[1], C[2], o.pick(LA_DAM), 1, ry / rx, 1, 0.3, o.R() * 3)
      KHOI(P, 0.85, 0.55, 3.35, 0.25, o.pick(LA_DAM), 1, 1, 1, 0.9, o.R() * 3)
      KHOI(P, 0.8, -0.5, 4.45, -0.3, o.pick(LA_DAM), 1, 1, 1, 0.5, o.R() * 3)
      const cum = [[1.25, 0.4], [0.6, 0.2], [0.65, 2.3], [0.6, 4.4], [0, 1.3], [-0.05, 3.4], [0.05, 5.5], [-0.55, 3.9]] // [độ cao trên tán, góc quanh thân]
      for (const [p, t] of cum) {
        const n = [Math.cos(p) * Math.cos(t) / rx, Math.sin(p) / ry, Math.cos(p) * Math.sin(t) / rx], k = 1.03
        MANG(P, 0.44, 0.3, [C[0] + rx * Math.cos(p) * Math.cos(t) * k, C[1] + ry * Math.sin(p) * k, C[2] + rx * Math.cos(p) * Math.sin(t) * k], n, o.pick(['#f6f2cf', '#fbf8e0']), o.R() * 3)
      }
    } },

  { ma: 'cay-dao', ten: 'Cây đào Tết', nhom: 'cay', rong: 5,
    ve: (P, o) => {
      CANH(P, 0.2, 0.15, [0, 0, 0], [0, 1.0, 0], GO_DAM, 6)
      for (let i = 0; i < 4; i++) {
        const a = i / 4 * TAU + 0.5, cx = Math.cos(a), cz = Math.sin(a), cao = 3.0 + o.R() * 0.4
        const t = [cx * 1.15, cao, cz * 1.0]
        CANH(P, 0.1, 0.03, [0, 0.9, 0], t, GO_DAM, 4)
        for (const k of [0.45, 0.72, 1]) HAT(P, 0.3 - k * 0.06, cx * 1.15 * k + (o.R() - 0.5) * 0.25, 0.9 + (cao - 0.9) * k, cz * k + (o.R() - 0.5) * 0.25, o.pick(HONG_DAO), 1, 0.85, 1, o.R() * 3)
      }
    } },

  { ma: 'cay-mai', ten: 'Chậu mai vàng', nhom: 'cay', rong: 4,
    ve: (P, o) => {
      chau(P, 0.6, 0.62, o.pick(['#4f86c6', '#5b93d0', '#c9703f']))
      CANH(P, 0.15, 0.1, [0, 0.6, 0], [0.12, 1.9, 0], GO_DAM, 4); CANH(P, 0.1, 0.04, [0.12, 1.9, 0], [0, 3.1, 0], GO_DAM, 4)
      const tang = [[1.35, 0.78, 4, 0.42], [2.0, 0.58, 4, 0.38], [2.6, 0.36, 2, 0.33], [3.15, 0, 1, 0.32]] // [cao, bán kính, số chùm, cỡ chùm]
      tang.forEach(([y, r, n, c], t) => {
        for (let i = 0; i < n; i++) { const a = i / n * TAU + t * 0.8 + 0.3; HAT(P, c, Math.cos(a) * r, y + (o.R() - 0.5) * 0.12, Math.sin(a) * r, o.pick(VANG_MAI), 1, 0.7, 1, o.R() * 3) }
      })
    } },

  { ma: 'cay-cam', ten: 'Cây cam', nhom: 'cay', rong: 4, coQua: true,
    ve: (P, o) => {
      CANH(P, 0.24, 0.17, [0, 0, 0], [0, 1.5, 0], GO[1], 6)
      KHOI(P, 1.25, 0, 2.5, 0, o.pick(LA_DAM), 1, 0.95, 1, o.R() * 3, o.R() * 3)
      KHOI(P, 0.78, -0.4, 3.4, 0.15, LA[1], 1, 0.9, 1, o.R() * 3, o.R() * 3)
      KHOI(P, 0.72, 0.8, 2.95, -0.2, LA[0], 1, 0.9, 1, o.R() * 3, o.R() * 3)
      if (o.khongQua) return
      const cam = ['#ff9a2e', '#ffa63d']
      for (let i = 0; i < 9; i++) { const p = tren([0, 2.5, 0], 1.2, 0.95, i / 9 * TAU + o.R() * 0.3, [-0.45, 0.15, 0.6][i % 3]); QUA(P, 0.23, p[0], p[1], p[2], o.pick(cam), 1, 1, 1, o.R() * 3) }
    } },

  { ma: 'cay-tao', ten: 'Cây táo', nhom: 'cay', rong: 6, coQua: true,
    ve: (P, o) => {
      CANH(P, 0.28, 0.2, [0, 0, 0], [0, 1.3, 0], GO[0], 6)
      CANH(P, 0.16, 0.1, [0, 1.1, 0], [-0.95, 2.2, 0.1], GO[0], 4)
      CANH(P, 0.16, 0.1, [0, 1.1, 0], [0.95, 2.3, -0.1], GO[0], 4)
      const la = o.pick(LA), T = [[[-1.0, 2.75, 0.1], 1.15], [[1.0, 2.85, -0.1], 1.2], [[0, 3.45, 0], 1.0]]
      T.forEach(([c, r], i) => KHOI(P, r, c[0], c[1], c[2], i === 1 ? o.pick(LA) : la, 1, 0.85, 1, o.R() * 3, o.R() * 3))
      if (o.khongQua) return
      const tao = ['#e5484d', '#ff5a5f']
      for (const [t, a, lat] of [[0, 2.0, -0.35], [0, 3.3, 0.15], [1, 0.9, -0.35], [1, -0.2, 0.2], [1, 1.5, 0.35], [2, 1.2, 0.45]]) {
        const p = tren(T[t][0], T[t][1] * 0.97, 0.85, a, lat); QUA(P, 0.22, p[0], p[1], p[2], o.pick(tao), 1, 1, 1, o.R() * 3)
      }
      QUA(P, 0.2, 1.3, 0.16, 1.1, tao[0])                                                  // một quả rụng dưới gốc
    } },

  { ma: 'cay-xoai', ten: 'Cây xoài', nhom: 'cay', rong: 5, coQua: true,
    ve: (P, o) => {
      CANH(P, 0.32, 0.22, [0, 0, 0], [0, 2.6, 0], GO[0], 6)
      KHOI(P, 1.7, 0, 3.85, 0, o.pick(LA_DAM), 1, 0.85, 1, o.R() * 3, o.R() * 3)
      KHOI(P, 1.0, 0.3, 5.0, -0.1, LA[0], 1, 0.9, 1, o.R() * 3, o.R() * 3)
      KHOI(P, 0.9, -1.1, 4.35, 0.3, LA_DAM[1], 1, 0.85, 1, o.R() * 3, o.R() * 3)
      if (o.khongQua) return
      const xoai = ['#ffc233', '#ffd23f', '#ffb703', '#c4dc54']
      for (let i = 0; i < 5; i++) {                                                        // xoài treo lủng lẳng trên cuống dài dưới mép tán
        const a = i / 5 * TAU + 0.3 + o.R() * 0.3, r = 1.3 + o.R() * 0.15, x = Math.cos(a) * r, z = Math.sin(a) * r, d = 0.4 + o.R() * 0.3
        CANH(P, 0.03, 0.03, [x, 3.05, z], [x, 3.0 - d, z], '#6f8f3a', 3)
        QUA(P, 0.25, x, 3.0 - d - 0.3, z, xoai[i % 4], 0.85, 1.45, 0.85, o.R() * 3)
      }
    } },

  { ma: 'cay-lieu', ten: 'Cây liễu', nhom: 'cay', rong: 5,
    ve: (P, o) => {
      CANH(P, 0.3, 0.2, [0, 0, 0], [0.15, 2.9, 0], GO[1], 6)
      BALL(P, 1.25, 0.15, 3.5, 0, o.pick(LA_NON), 1, 0.55, 1)
      BALL(P, 0.7, -0.1, 3.95, 0.1, LA_NON[2], 1, 0.6, 1)
      for (let i = 0; i < 9; i++) {
        const a = i / 9 * TAU + 0.2, cx = Math.cos(a), cz = Math.sin(a), day = 0.9 + o.R() * 0.7
        DAI(P, [[0.15 + cx * 0.85, 3.6, cz * 0.85], [0.15 + cx * 1.45, 3.05, cz * 1.45], [0.15 + cx * 1.6, day, cz * 1.6]], [0.55, 0.6, 0.3], o.pick(LA_NON))
      }
    } },

  { ma: 'cay-la-vang', ten: 'Cây mùa thu', nhom: 'cay', rong: 5,
    ve: (P, o) => {
      CANH(P, 0.28, 0.2, [0, 0, 0], [0, 2.3, 0], GO[0], 6)
      BALL(P, 1.25, 0, 2.95, 0, o.pick(THU), 1, 1.05, 1)
      BALL(P, 0.8, -0.7, 3.75, 0.1, o.pick(THU))
      BALL(P, 0.7, 0.85, 2.55, 0.35, o.pick(THU))
      for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + o.R(), r = 1.0 + o.R() * 0.9; HAT(P, 0.24, Math.cos(a) * r, 0.04, Math.sin(a) * r, o.pick(THU), 1, 0.15, 0.7, o.R() * 3) }
    } },

  { ma: 'cay-trui-la', ten: 'Cây mùa đông', nhom: 'cay', rong: 5,
    ve: (P, o) => {
      const go = '#7b6557'
      CANH(P, 0.3, 0.19, [0, 0, 0], [0, 1.9, 0], go, 6)
      for (let i = 0; i < 3; i++) {
        const a = i / 3 * TAU + 0.4, cx = Math.cos(a), cz = Math.sin(a), cao = 3.5 + o.R() * 0.5
        const g = [0, 1.75, 0], t = [cx * 1.25, cao, cz * 1.25], m = [cx * 0.75, 1.75 + (cao - 1.75) * 0.6, cz * 0.75]
        CANH(P, 0.15, 0.07, g, t, go, 4)
        CANH(P, 0.07, 0, t, [t[0] + cx * 0.35, cao + 0.85, t[2] + cz * 0.35], go, 3)
        CANH(P, 0.07, 0, m, [m[0] + Math.cos(a + 1.3) * 0.9, m[1] + 0.9, m[2] + Math.sin(a + 1.3) * 0.9], go, 3)
        CANH(P, 0.07, 0, m, [m[0] + Math.cos(a - 1.2) * 0.8, m[1] + 0.6, m[2] + Math.sin(a - 1.2) * 0.8], go, 3)
      }
      CANH(P, 0.1, 0, [0, 1.8, 0], [-0.25, 3.9, -0.3], go, 4)
      // tổ chim màu rơm nằm ở chạc cây phía trước, có hai quả trứng
      const T = [0.12, 2.2, 0.42]
      CANH(P, 0.2, 0.4, T, [T[0], T[1] + 0.2, T[2]], '#e0b56a', 6, true)
      HAT(P, 0.11, T[0] - 0.1, T[1] + 0.24, T[2] + 0.02, '#d5eef7', 1, 1.2, 1); HAT(P, 0.11, T[0] + 0.12, T[1] + 0.24, T[2] - 0.04, MAU.kem, 1, 1.2, 1)
      HAT(P, 0.2, 0.6, 0.04, 0.9, THU[2], 1, 0.15, 0.7, 0.8)    // hai chiếc lá cuối cùng đã rụng
      HAT(P, 0.2, -0.9, 0.04, 0.5, THU[0], 1, 0.15, 0.7, 2.1)
    } },

  { ma: 'cay-thong-trang-tri', ten: 'Cây thông trang trí', nhom: 'cay', rong: 4,
    ve: (P, o) => {
      BOX(P, 0.8, 0.45, 0.8, 0, 0.225, 0, '#c8453c')
      CANH(P, 0.2, 0.18, [0, 0.4, 0], [0, 1.0, 0], GO[0], 5)
      const la = LA_DAM[1], tang = [[1.4, 1.9, 0.85], [1.1, 1.7, 1.95], [0.78, 1.55, 3.0]] // [bán kính, cao, đáy]
      tang.forEach(([r, h, y], t) => {
        NON(P, r, h, 0, y, 0, la, 8, t === 0)
        const n = 3 - (t > 1 ? 1 : 0)
        for (let i = 0; i < n; i++) { const a = i / n * TAU + t * 1.1 + 0.4, k = 0.82; HAT(P, 0.22, Math.cos(a) * r * k, y + h * (1 - k) + 0.02, Math.sin(a) * r * k, o.pick(MAU.tuoi)) }
      })
      HAT(P, 0.3, 0, 4.75, 0, MAU.vang, 1, 1.25, 0.5)
      BOX(P, 0.5, 0.4, 0.5, 1.0, 0.2, 0.7, o.pick(MAU.tuoi), 0.4); BOX(P, 0.4, 0.3, 0.4, -0.9, 0.15, 0.85, o.pick(MAU.tuoi), -0.3)
    } },

  // ═════════ BỤI (cao không quá 1,2) ═════════
  { ma: 'cay-bui-tron', ten: 'Bụi tròn', nhom: 'bui', rong: 3,
    ve: (P, o) => {
      KHOI(P, 0.64, 0, 0.42, 0, o.pick(LA), 1, 0.9, 1, 0.3, o.R() * 3)
      KHOI(P, 0.44, 0.52, 0.28, 0.18, o.pick(LA), 1, 0.9, 1, 0.8, o.R() * 3)
      KHOI(P, 0.4, -0.46, 0.26, 0.28, o.pick(LA), 1, 0.9, 1, 0.5, o.R() * 3)
    } },

  { ma: 'cay-bui-vuong', ten: 'Bụi cắt vuông', nhom: 'bui', rong: 3,
    ve: (P, o) => {
      BOX(P, 1.3, 0.86, 1.3, 0, 0.43, 0, o.pick(LA.slice(0, 3)))
      BOX(P, 1.12, 0.16, 1.12, 0, 0.93, 0, LA[3])
    } },

  { ma: 'cay-hang-rao', ten: 'Hàng rào cây', nhom: 'bui', rong: 3.5,
    ve: (P, o) => {
      for (let i = 0; i < 3; i++) {
        const x = (i - 1) * 1.0, h = 0.84 + o.R() * 0.16
        BOX(P, 1.02, h, 0.72, x, h / 2, 0, o.pick(LA.slice(0, 3)))
        BOX(P, 0.86, 0.14, 0.54, x, h + 0.06, 0, LA[3])
      }
    } },

  { ma: 'cay-bui-qua', ten: 'Bụi có quả', nhom: 'bui', rong: 3,
    ve: (P, o) => {
      KHOI(P, 0.62, -0.1, 0.5, 0, o.pick(LA_DAM), 1, 1.05, 1, 0.4, o.R() * 3)
      KHOI(P, 0.42, 0.5, 0.3, 0.2, o.pick(LA_DAM), 1, 0.95, 1, 0.9, o.R() * 3)
      const qua = o.pick(['#e5484d', '#ff5a5f', '#7a5bd0'])
      for (const q of [[-0.5, 0.75, 0.42], [0.1, 0.95, 0.42], [-0.05, 0.5, 0.62], [0.62, 0.52, 0.5]]) HAT(P, 0.13, q[0], q[1], q[2], qua, 1, 1, 1, o.R() * 3)
    } },

  { ma: 'cay-bui-hoa', ten: 'Bụi hoa', nhom: 'bui', rong: 3,
    ve: (P, o) => {
      KHOI(P, 0.7, 0, 0.3, 0, o.pick(LA), 1.15, 0.8, 1, 0.3, o.R() * 3)
      KHOI(P, 0.45, 0.25, 0.55, -0.1, o.pick(LA), 1, 0.8, 1, 0.7, o.R() * 3)
      const hoa = o.pick([['#ff8fab', '#ffc4d0'], ['#a78bfa', '#dcc8f2'], ['#ffd23f', '#fff2b3'], ['#ff7b54', '#ffb703']])
      for (const q of [[-0.55, 0.5, 0.3], [0.6, 0.48, 0.35], [0.05, 0.62, 0.55], [0.3, 0.92, -0.05]]) HAT(P, 0.2, q[0], q[1], q[2], o.pick(hoa), 1, 0.55, 1, o.R() * 3)
    } },

  { ma: 'cay-co-lau', ten: 'Cỏ lau', nhom: 'bui', rong: 3,
    ve: (P, o) => {
      for (let i = 0; i < 7; i++) {
        const a = i / 7 * TAU + o.R() * 0.5, c = Math.cos(a), s = Math.sin(a), h = 0.55 + o.R() * 0.3, n = 0.35 + o.R() * 0.3
        CANH(P, 0.07, 0, [c * 0.12, 0, s * 0.12], [c * (0.12 + n), h, s * (0.12 + n)], o.pick(LA_NON), 3)
      }
      for (let i = 0; i < 4; i++) {
        const a = i / 4 * TAU + 0.6 + o.R() * 0.5, c = Math.cos(a), s = Math.sin(a), n = 0.1 + o.R() * 0.22, h = 0.72 + o.R() * 0.16
        CANH(P, 0.04, 0.03, [c * 0.05, 0, s * 0.05], [c * n, h, s * n], '#c9b87a', 3)
        HAT(P, 0.1, c * n * 1.1, h + 0.08, s * n * 1.1, o.pick(['#f6efd8', '#efe4c2']), 1, 2.6, 1)
      }
    } },

  // ═════════ ĐÁ, GỖ, NẤM, CỎ ═════════
  { ma: 'cay-da-nho', ten: 'Đá nhỏ', nhom: 'da-co', rong: 3,
    ve: (P, o) => {
      KHOI(P, 0.4, 0, 0.14, 0, o.pick(MAU.da.slice(0, 3)), 1.2, 0.8, 1, 0.5, o.R() * 3)
      KHOI(P, 0.2, 0.5, 0.06, 0.22, MAU.da[2], 1.1, 0.8, 1, 1.1, o.R() * 3)
    } },

  { ma: 'cay-da-lon', ten: 'Đá lớn', nhom: 'da-co', rong: 3,
    ve: (P, o) => {
      KHOI(P, 1.0, 0, 0.5, 0, o.pick(MAU.da.slice(0, 2)), 1.05, 1.0, 0.9, 0.55, o.R() * 3)
      KHOI(P, 0.6, 0.85, 0.2, 0.35, MAU.da[2], 1, 0.9, 1, 1.2, o.R() * 3)
      HAT(P, 0.45, -0.15, 1.38, 0, LA[2], 1, 0.25, 0.9, 0.4) // mảng rêu trên đỉnh
    } },

  { ma: 'cay-da-cum', ten: 'Cụm đá', nhom: 'da-co', rong: 3,
    ve: (P, o) => {
      KHOI(P, 0.6, -0.35, 0.3, -0.1, MAU.da[0], 1, 1.1, 0.9, 0.6, o.R() * 3)
      KHOI(P, 0.45, 0.45, 0.2, 0.1, MAU.da[1], 1.2, 0.9, 1, 1.0, o.R() * 3)
      KHOI(P, 0.3, 0.05, 0.12, 0.6, MAU.da[2], 1, 0.9, 1.2, 0.3, o.R() * 3)
      KHOI(P, 0.18, -0.8, 0.06, 0.45, MAU.da[1], 1, 0.8, 1, 0.9, o.R() * 3)
      for (let i = 0; i < 3; i++) CANH(P, 0.06, 0, [0.85 + i * 0.07, 0, 0.5], [0.8 + i * 0.22, 0.4 + (i % 2) * 0.12, 0.5 + (i - 1) * 0.14], LA[2], 3)
    } },

  { ma: 'cay-goc-cay', ten: 'Gốc cây', nhom: 'da-co', rong: 3,
    ve: (P, o) => {
      const go = o.pick([GO[0], GO[1]])
      CYL(P, 0.42, 0.52, 0.52, 0, 0.26, 0, go, 8)
      DIA(P, 0.34, 0, 0.525, 0, GO[4], 8)
      DIA(P, 0.15, 0.03, 0.53, 0.02, GO[3], 6)
      for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5 + o.R() * 0.4, c = Math.cos(a), s = Math.sin(a); CANH(P, 0.15, 0.04, [c * 0.4, 0.2, s * 0.4], [c * 0.95, 0, s * 0.95], go, 3) }
      DAI(P, [[0.3, 0.5, 0.25], [0.42, 0.78, 0.35], [0.62, 0.8, 0.5]], [0.06, 0.22, 0.05], LA_NON[1]) // chồi non
    } },

  { ma: 'cay-khuc-go', ten: 'Khúc gỗ', nhom: 'da-co', rong: 3,
    ve: (P, o) => {
      const go = o.pick([GO[0], GO[1]])
      CANH(P, 0.3, 0.3, [-0.9, 0.3, 0], [0.9, 0.3, 0], go, 8, true)
      CANH(P, 0.22, 0.22, [-0.915, 0.3, 0], [0.915, 0.3, 0], GO[4], 6, true) // lõi gỗ sáng lộ ở hai đầu
      CANH(P, 0.1, 0.08, [0.3, 0.5, -0.05], [0.42, 0.82, -0.25], go, 4, true)
      HAT(P, 0.3, -0.35, 0.58, 0.02, LA[2], 1.3, 0.2, 0.8)               // rêu
    } },

  { ma: 'cay-nam', ten: 'Cụm nấm', nhom: 'da-co', rong: 3,
    ve: (P, o) => {
      const mu = o.pick(['#e5484d', '#ff6b5a', '#ff8f3d'])
      const nam = (x, z, h, r) => { CANH(P, r * 0.4, r * 0.3, [x, 0, z], [x, h + 0.04, z], MAU.kem, 5); KHOI(P, r, x, h, z, mu, 1, 0.8, 1, 0, o.R() * 3, h) }
      nam(0, 0, 0.52, 0.36); nam(0.5, 0.25, 0.32, 0.25); nam(-0.42, 0.3, 0.2, 0.19)
      HAT(P, 0.07, 0.12, 0.76, 0.14, MAU.kem); HAT(P, 0.07, -0.16, 0.72, -0.04, MAU.kem); HAT(P, 0.06, 0.55, 0.49, 0.36, MAU.kem)
    } },

  { ma: 'cay-bui-co', ten: 'Bụi cỏ', nhom: 'da-co', rong: 3,
    ve: (P, o) => {
      for (let i = 0; i < 11; i++) {
        const a = i / 11 * TAU + o.R() * 0.5, c = Math.cos(a), s = Math.sin(a), rb = i < 4 ? 0.05 : 0.2, h = (i < 4 ? 0.6 : 0.4) + o.R() * 0.2, n = (i < 4 ? 0.1 : 0.3) + o.R() * 0.15
        CANH(P, 0.08, 0, [c * rb, 0, s * rb], [c * (rb + n), h, s * (rb + n)], o.pick([LA[1], LA[2], LA[3], LA_NON[0]]), 3)
      }
    } },

  { ma: 'cay-lau-ven-ho', ten: 'Cây lau ven hồ', nhom: 'da-co', rong: 3,
    ve: (P, o) => {
      for (let i = 0; i < 5; i++) {
        const a = i / 5 * TAU + o.R() * 0.8, c = Math.cos(a), s = Math.sin(a), rb = 0.1 + o.R() * 0.2, n = o.R() * 0.2, h = 0.95 + o.R() * 0.45
        const b = [c * rb, 0, s * rb], t = [c * (rb + n), h, s * (rb + n)], k = (h - 0.36) / h
        CANH(P, 0.045, 0.035, b, t, LA[1], 3)
        CANH(P, 0.085, 0.085, [b[0] + (t[0] - b[0]) * k, h - 0.36, b[2] + (t[2] - b[2]) * k], [b[0] + (t[0] - b[0]) * 0.94, h * 0.94, b[2] + (t[2] - b[2]) * 0.94], '#7a4a2a', 4, true)
        CANH(P, 0.07, 0, [c * (rb + 0.1), 0, s * (rb + 0.1)], [Math.cos(a + 0.9) * (rb + 0.45), 0.7 + o.R() * 0.3, Math.sin(a + 0.9) * (rb + 0.45)], o.pick(LA_NON), 3)
      }
    } },

  // ═════════ HOA — vẽ theo KHÓM (cao không quá 0,7) ═════════
  { ma: 'cay-hoa-huong-duong', ten: 'Hoa hướng dương', nhom: 'hoa', rong: 3,
    ve: (P, o) => {
      for (const [x, z, h, r, lech] of [[0, -0.15, 0.45, 0.26, 0], [-0.55, 0.15, 0.36, 0.22, -0.35], [0.55, 0.2, 0.32, 0.22, 0.4]]) {
        const d = [Math.sin(lech) * 0.8, 0.6, Math.cos(lech) * 0.8], H = [x + d[0] * 0.1, h, z + d[2] * 0.1], T = (k) => [H[0] + d[0] * k, H[1] + d[1] * k, H[2] + d[2] * k]
        CANH(P, 0.045, 0.04, [x, 0, z], H, LA[1], 3)
        CANH(P, r, r, T(-0.02), T(0.03), o.pick(['#ffd23f', '#ffc933']), 6, true)
        HAT(P, r * 0.5, T(0.04)[0], T(0.04)[1], T(0.04)[2], '#7a4a2a', 1, 0.8, 1)
        DAI(P, [[x, h * 0.45, z], [x + (lech >= 0 ? 0.26 : -0.26), h * 0.6, z + 0.08]], [0.06, 0.2], LA[2])
      }
    } },

  { ma: 'cay-hoa-hong', ten: 'Khóm hoa hồng', nhom: 'hoa', rong: 3,
    ve: (P, o) => {
      KHOI(P, 0.48, 0, 0.12, 0, o.pick(LA_DAM), 1.15, 0.62, 1, 0.4, o.R() * 3)
      // bông hồng = bông tròn dẹt + lõi sẫm hơn xoay lệch ở giữa (cánh cuộn), không nhọn như viên đá
      const mau = o.pick([['#f0565c', '#c9353c'], ['#ff8fab', '#f0607f'], ['#ffd23f', '#f0a92e'], ['#ff7b54', '#e5484d']])
      for (const [x, z, y, r] of [[0, -0.05, 0.5, 0.19], [-0.42, 0.14, 0.36, 0.16], [0.42, 0.12, 0.38, 0.17], [0.03, 0.42, 0.3, 0.15]]) {
        BALL(P, r, x, y, z, mau[0], 1, 0.72, 1)
        HAT(P, r * 0.62, x, y + r * 0.52, z, mau[1], 1, 0.6, 1, o.R() * 3)
      }
      CANH(P, 0.045, 0.04, [0, 0.3, -0.05], [0, 0.42, -0.05], LA[0], 3)
    } },

  { ma: 'cay-hoa-tulip', ten: 'Khóm tulip', nhom: 'hoa', rong: 3,
    ve: (P, o) => {
      const mau = ['#ff5a5f', '#ffd23f', '#ff8fab', '#a78bfa', '#ff7b54']
      for (let i = 0; i < 6; i++) {
        const x = (i % 3 - 1) * 0.42 + (o.R() - 0.5) * 0.1, z = (i < 3 ? -0.2 : 0.22) + (o.R() - 0.5) * 0.1, h = 0.38 + o.R() * 0.1
        CANH(P, 0.04, 0.035, [x, 0, z], [x, h, z], LA[1], 3)
        HAT(P, 0.115, x, h + 0.13, z, o.pick(mau), 1, 1.45, 1, o.R() * 3)
        CANH(P, 0.06, 0, [x + 0.03, 0, z], [x + 0.2, 0.3, z + 0.05], LA[2], 3)
        CANH(P, 0.06, 0, [x - 0.03, 0, z], [x - 0.18, 0.26, z - 0.04], LA[2], 3)
      }
    } },

  { ma: 'cay-hoa-cuc', ten: 'Khóm hoa cúc', nhom: 'hoa', rong: 3,
    ve: (P, o) => {
      KHOI(P, 0.52, 0, 0.12, 0, o.pick(LA), 1.15, 0.6, 1, 0.4, o.R() * 3)
      const canh = o.pick([MAU.kem, MAU.kem, '#ffe27a', '#ffc4d0']), nhuy = canh === '#ffe27a' ? '#ff9a2e' : '#ffd23f'
      for (let i = 0; i < 7; i++) {
        const a = i / 6 * TAU + o.R() * 0.4, p = i === 6 ? 0 : 0.36, x = Math.cos(a) * p * 1.15, z = Math.sin(a) * p, y = 0.12 + 0.31 * Math.sqrt(1 - (p / 0.52) ** 2) + 0.06
        DIA(P, 0.15, x, y, z, canh, 6, 0, o.R() * 3)
        HAT(P, 0.06, x, y + 0.02, z, nhuy, 1, 0.7, 1)
      }
    } },

  { ma: 'cay-hoa-sen', ten: 'Hoa sen', nhom: 'hoa', rong: 3,
    ve: (P, o) => {
      const la = [LA[1], LA[2], LA[0]], hong = o.pick([['#ffa3b8', '#ff7a9c'], ['#ffc4d0', '#ff8fab'], ['#fff8e8', '#ffc4d0']])
      DIA(P, 0.44, -0.45, 0.025, 0.35, la[0], 8, 1, 0.6); DIA(P, 0.36, 0.55, 0.025, 0.45, la[1], 8, 1, 2.4); DIA(P, 0.3, 0.1, 0.025, -0.55, la[2], 8, 1, 4.1)
      CANH(P, 0.04, 0.035, [-0.6, 0, -0.35], [-0.6, 0.32, -0.35], LA[0], 3); DIA(P, 0.36, -0.6, 0.33, -0.35, la[1], 8) // lá vươn khỏi mặt nước
      const sen = (x, z, h) => {
        CANH(P, 0.04, 0.035, [x, 0, z], [x, h, z], LA[0], 3)
        CANH(P, 0.05, 0.21, [x, h, z], [x, h + 0.15, z], hong[0], 6, true)
        HAT(P, 0.1, x, h + 0.2, z, hong[1], 1, 1.5, 1)
      }
      sen(0.05, 0.05, 0.36); sen(0.6, -0.3, 0.24)
      CANH(P, 0.04, 0.035, [-0.1, 0, 0.6], [-0.05, 0.42, 0.62], LA[0], 3); CANH(P, 0.04, 0.12, [-0.05, 0.42, 0.62], [-0.05, 0.54, 0.62], '#8fbf5a', 6, true) // đài sen
    } },

  { ma: 'cay-hoa-sung', ten: 'Hoa súng', nhom: 'hoa', rong: 3,
    ve: (P, o) => {
      DIA(P, 0.45, -0.4, 0.025, 0.1, LA[1], 8, 1, 1.0); DIA(P, 0.36, 0.5, 0.025, -0.25, LA[2], 8, 1, 3.2)
      DIA(P, 0.3, 0.3, 0.025, 0.55, LA[0], 8, 1, 5.0); DIA(P, 0.24, -0.35, 0.025, -0.6, LA[2], 8, 1, 0.2)
      const mau = o.pick([['#a78bfa', '#dcc8f2'], ['#ff8fab', '#ffd3dc'], ['#fff8e8', '#ffe27a']])
      for (const [x, z, s] of [[-0.3, 0.2, 1], [0.5, -0.15, 0.85], [0.1, 0.62, 0.7]]) {
        HAT(P, 0.24 * s, x, 0.07, z, mau[0], 1, 0.4, 1, o.R() * 3)
        HAT(P, 0.17 * s, x, 0.12, z, mau[1], 1, 0.7, 1, 0.78)
        HAT(P, 0.07 * s, x, 0.25 * s, z, '#ffd23f')
      }
    } },

  { ma: 'cay-hoa-oai-huong', ten: 'Khóm oải hương', nhom: 'hoa', rong: 3,
    ve: (P, o) => {
      KHOI(P, 0.42, 0, 0.1, 0, '#8fb38a', 1.1, 0.6, 1, 0.4, o.R() * 3)
      const tim = ['#a78bfa', '#9675f0', '#b79cf7']
      for (let i = 0; i < 8; i++) {
        const a = i / 7 * TAU + o.R() * 0.4, p = i === 7 ? 0 : 1, c = Math.cos(a) * p, s = Math.sin(a) * p, h = 0.56 + o.R() * 0.12
        const g = [c * 0.22, 0.2, s * 0.22], m = [c * 0.34, h * 0.62, s * 0.34], t = [c * 0.42, h, s * 0.42]
        CANH(P, 0.04, 0.035, g, m, '#7fa67a', 3)
        CANH(P, 0.075, 0.03, m, t, o.pick(tim), 4)
      }
    } },

  { ma: 'cay-hoa-cam-tu-cau', ten: 'Cẩm tú cầu', nhom: 'hoa', rong: 3,
    ve: (P, o) => {
      KHOI(P, 0.5, 0, 0.14, 0, o.pick(LA_DAM), 1.1, 0.7, 1, 0.4, o.R() * 3)
      const mau = ['#8fb8f0', '#b49cf0', '#f5a3c7', '#9ccdf5']
      for (const [x, y, z, r] of [[-0.3, 0.42, 0.18, 0.22], [0.32, 0.4, 0.2, 0.21], [0, 0.5, -0.2, 0.2], [0.02, 0.36, 0.48, 0.17]]) BALL(P, r, x, y, z, o.pick(mau))
      DAI(P, [[0.35, 0.2, -0.2], [0.72, 0.3, -0.3]], [0.2, 0.06], LA[2]); DAI(P, [[-0.4, 0.2, -0.15], [-0.75, 0.28, -0.2]], [0.2, 0.06], LA[2])
    } },

  { ma: 'cay-hoa-luong', ten: 'Luống hoa nhiều màu', nhom: 'hoa', rong: 3.5,
    ve: (P, o) => {
      BOX(P, 2.2, 0.18, 1.2, 0, 0.09, 0, GO[3])
      BOX(P, 2.0, 0.06, 1.0, 0, 0.2, 0, '#7a5530')
      BOX(P, 1.9, 0.12, 0.9, 0, 0.27, 0, LA[2])
      const hang = [o.pick(['#ff8fab', '#ff5a5f']), o.pick(['#ffd23f', '#ffb703']), o.pick(['#a78bfa', '#6fb7e9'])]
      for (let h = 0; h < 3; h++) for (let i = 0; i < 4; i++) HAT(P, 0.14, (i - 1.5) * 0.46 + (o.R() - 0.5) * 0.08, 0.42 + o.R() * 0.06, (h - 1) * 0.3, hang[h], 1, 0.9, 1, o.R() * 3)
    } },

  { ma: 'cay-hoa-loa-ken', ten: 'Hoa loa kèn', nhom: 'hoa', rong: 3,
    ve: (P, o) => {
      for (let i = 0; i < 4; i++) {
        const a = i / 4 * TAU + 0.6 + o.R() * 0.4, c = Math.cos(a), s = Math.sin(a), h = 0.4 + o.R() * 0.12, g = [c * 0.1, 0, s * 0.1], t = [c * 0.22, h, s * 0.22]
        CANH(P, 0.045, 0.04, g, t, LA[1], 3)
        CANH(P, 0.035, 0.15, t, [t[0] + c * 0.2, h + 0.16, t[2] + s * 0.2], MAU.kem, 5, true)
      }
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + o.R() * 0.5, n = 0.3 + o.R() * 0.15; CANH(P, 0.07, 0, [Math.cos(a) * 0.08, 0, Math.sin(a) * 0.08], [Math.cos(a) * n, 0.28 + o.R() * 0.12, Math.sin(a) * n], o.pick(LA), 3) }
    } },

  // ═════════ VÙNG TUYẾT (vung 'tuyet') — tuyết trên cây cùng màu với ô `rn-tuyet` ═════════
  { ma: 'cay-tuyet-thong-cao', ten: 'Thông phủ tuyết (dáng cao)', nhom: 'cay', vung: 'tuyet', rong: 4,
    ve: (P, o) => {
      CANH(P, 0.24, 0.18, [0, 0, 0], [0, 1.1, 0], GO_DAM, 5)
      const la = o.pick(LA_TUYET)
      ;[[1.25, 1.6, 0.8], [1.0, 1.5, 1.85], [0.76, 1.4, 2.85], [0.52, 1.3, 3.8]].forEach(([r, h, y], t) => {
        NON(P, r, h, 0, y, 0, la, 7, t === 0)
        NON(P, r * 0.74, h * 0.64 + 0.1, 0, y + h * 0.36, 0, t % 2 ? TUYET[2] : TUYET[0], 6)   // chỏm tuyết trùm phần trên của mỗi tầng lá
      })
      HAT(P, 0.8, 0.1, 0, 0.1, TUYET[1], 1.2, 0.2, 1)
    } },

  { ma: 'cay-tuyet-thong-thap', ten: 'Thông phủ tuyết (dáng thấp)', nhom: 'cay', vung: 'tuyet', rong: 5,
    ve: (P, o) => {
      CANH(P, 0.3, 0.24, [0, 0, 0], [0, 0.8, 0], GO_DAM, 5)
      const la = o.pick(LA_TUYET)
      ;[[1.7, 1.3, 0.5], [1.3, 1.25, 1.35], [0.9, 1.2, 2.15]].forEach(([r, h, y], t) => {
        NON(P, r, h, 0, y, 0, la, 8, t === 0)
        NON(P, r * 0.68, h * 0.58 + 0.1, 0, y + h * 0.42, 0, t === 1 ? TUYET[2] : TUYET[0], 8)
      })
      for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.6 + o.R() * 0.5; HAT(P, 0.36, Math.cos(a) * 1.4, 0.72, Math.sin(a) * 1.4, TUYET[0], 1, 0.45, 1, o.R() * 3) }   // tuyết đọng đầu cành
    } },

  { ma: 'cay-tuyet-bach-duong', ten: 'Bạch dương trụi lá', nhom: 'cay', vung: 'tuyet', rong: 4,
    ve: (P, o) => {
      const vo = '#e9e6dc', vet = '#4a4552', canh = '#8b7f7a'
      const T = (y) => y < 2 ? [0.04 * y, y, 0] : [0.08 - 0.06 * (y - 2), y, 0.02 * (y - 2)]   // tâm thân ở độ cao y (thân hơi cong)
      CANH(P, 0.22, 0.17, T(0), T(2), vo, 6); CANH(P, 0.17, 0.09, T(2), T(4.3), vo, 6)
      for (const [y, r] of [[0.55, 0.222], [1.35, 0.2], [2.5, 0.168]]) CANH(P, r, r - 0.004, T(y), T(y + 0.1), vet, 6)   // vệt sẫm quanh thân
      for (let i = 0; i < 5; i++) {
        const a = i / 5 * TAU + 0.4 + o.R() * 0.4, c = Math.cos(a), s = Math.sin(a), y0 = 2.2 + i * 0.42, g = T(y0), len = 1.15 - i * 0.12
        const d = [g[0] + c * len, y0 + 1.0, g[2] + s * len], m = [g[0] + c * len * 0.55, y0 + 0.55, g[2] + s * len * 0.55]
        CANH(P, 0.075, 0.035, g, d, canh, 3)
        CANH(P, 0.045, 0, m, [m[0] + Math.cos(a + 1.2) * 0.5, m[1] + 0.55, m[2] + Math.sin(a + 1.2) * 0.5], canh, 3)
        if (i < 3) HAT(P, 0.2, m[0], m[1] + 0.1, m[2], TUYET[0], 1.2, 0.4, 0.9, a)        // tuyết đọng trên cành
      }
      HAT(P, 0.7, 0, 0, 0.1, TUYET[1], 1.2, 0.2, 1)
    } },

  { ma: 'cay-tuyet-cay-kho', ten: 'Cây khô đóng băng', nhom: 'cay', vung: 'tuyet', rong: 4,
    ve: (P, o) => {
      const go = '#7d8ea3', goToi = '#66778c'
      CANH(P, 0.3, 0.22, [0, 0, 0], [0.15, 1.5, 0], go, 5); CANH(P, 0.22, 0.14, [0.15, 1.5, 0], [-0.1, 2.7, 0.1], go, 5)
      KHOI(P, 0.3, -0.1, 2.75, 0.1, BANG[0], 1, 0.6, 1, 0.4, o.R() * 3)                    // băng bọc chỗ thân gãy
      for (const [a, b] of [[[0.12, 1.3, 0], [1.25, 1.9, 0.3]], [[0.1, 1.9, 0], [-1.15, 2.4, -0.2]], [[0, 2.4, 0.05], [0.75, 3.05, -0.4]]]) {
        CANH(P, 0.15, 0.06, a, b, goToi, 4)
        for (const k of [0.45, 0.8]) {                                                     // nhũ băng treo dưới cành
          const p = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - 0.03, a[2] + (b[2] - a[2]) * k]
          CANH(P, 0.11, 0, p, [p[0], p[1] - 0.42 - o.R() * 0.25, p[2]], BANG[1], 3)
        }
      }
      HAT(P, 0.3, 0.62, 0.2, 0.5, BANG[0], 0.7, 1.5, 0.7, 0.5); HAT(P, 0.22, 0.92, 0.14, 0.28, BANG[2], 0.7, 1.4, 0.7, 1.2)   // tinh thể băng dưới gốc
      HAT(P, 0.75, -0.2, 0, 0, TUYET[1], 1.2, 0.2, 1)
    } },

  { ma: 'cay-tuyet-bui-qua', ten: 'Bụi quả đỏ phủ tuyết', nhom: 'bui', vung: 'tuyet', rong: 3,
    ve: (P, o) => {
      KHOI(P, 0.62, -0.1, 0.46, 0, o.pick(LA_TUYET), 1, 1, 1, 0.4, o.R() * 3)
      KHOI(P, 0.44, 0.52, 0.3, 0.18, o.pick(LA_TUYET), 1, 0.95, 1, 0.9, o.R() * 3)
      VOM(P, 0.6, -0.1, 0.62, 0, TUYET[0], 6, 0.85); VOM(P, 0.43, 0.52, 0.4, 0.18, TUYET[2], 5, 0.9)      // tuyết đọng trên đỉnh bụi
      const qua = ['#e5484d', '#ff5a5f']
      for (const q of [[-0.66, 0.5, 0.32], [-0.2, 0.4, 0.62], [0.18, 0.56, 0.5], [0.66, 0.34, 0.56], [-0.5, 0.26, 0.56]]) QUA(P, 0.13, q[0], q[1], q[2], o.pick(qua))
    } },

  { ma: 'cay-tuyet-bui', ten: 'Bụi tuyết', nhom: 'bui', vung: 'tuyet', rong: 3,
    ve: (P, o) => {
      KHOI(P, 0.72, 0, 0.1, 0, TUYET[1], 1.2, 0.5, 1, 0.3, o.R() * 3, 0)                   // ụ tuyết vùi gốc bụi
      const canh = '#6b5a55'
      for (let i = 0; i < 8; i++) {                                                        // chùm cành trụi xoè ra, đầu cành đội một nắm tuyết
        const a = i / 8 * TAU + o.R() * 0.4, ng = i % 3 === 0 ? 0.15 : 0.5 + (i % 2) * 0.25, h = 1.0 + o.R() * 0.35
        const d = [Math.cos(a) * ng * h, h * (1 - ng * 0.4), Math.sin(a) * ng * h]
        CANH(P, 0.075, 0.04, [Math.cos(a) * 0.12, 0.15, Math.sin(a) * 0.12], d, canh, 3)
        QUA(P, 0.21, d[0], d[1] + 0.06, d[2], i % 2 ? TUYET[0] : TUYET[2], 1, 0.75, 1, o.R() * 3)
      }
    } },

  { ma: 'cay-tuyet-goc-cay', ten: 'Gốc cây phủ tuyết', nhom: 'da-co', vung: 'tuyet', rong: 3,
    ve: (P, o) => {
      const go = o.pick([GO[0], GO_DAM])
      CYL(P, 0.42, 0.54, 0.6, 0, 0.3, 0, go, 7)
      for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5 + o.R() * 0.4, c = Math.cos(a), s = Math.sin(a); CANH(P, 0.16, 0.04, [c * 0.42, 0.2, s * 0.42], [c * 1.0, 0, s * 1.0], go, 3) }
      VOM(P, 0.52, 0, 0.56, 0, TUYET[0], 7, 0.55)                                          // chỏm tuyết phủ mặt gốc
      HAT(P, 0.5, 0.75, 0, -0.35, TUYET[1], 1.2, 0.25, 1); HAT(P, 0.4, -0.7, 0, 0.45, TUYET[2], 1.2, 0.25, 1)
      for (const a of [0.5, 1.6, 2.8]) CANH(P, 0.07, 0, [Math.cos(a) * 0.47, 0.57, Math.sin(a) * 0.47], [Math.cos(a) * 0.47, 0.27, Math.sin(a) * 0.47], BANG[1], 3)   // nhũ băng quanh mép
    } },

  { ma: 'cay-tuyet-hoa', ten: 'Hoa tuyết', nhom: 'hoa', vung: 'tuyet', rong: 3,
    ve: (P, o) => {
      DIA(P, 0.8, 0, 0.012, 0.05, TUYET[1], 7, 0, o.R() * 3)
      const canh = o.pick(['#8fd3ff', '#7cc4f2', '#a9c8ff'])
      for (const [x, z, h, r] of [[0, -0.14, 0.62, 0.29], [-0.48, 0.22, 0.42, 0.23], [0.48, 0.24, 0.5, 0.24]]) {
        CANH(P, 0.045, 0.04, [x, 0, z], [x, h, z], LA_TUYET[1], 3)
        BONG(P, r, x, h, z, canh, BANG[1], '#ffe27a', o.R() * 3)                           // bông tám cánh như tinh thể tuyết
        CANH(P, 0.065, 0, [x + 0.03, 0.02, z], [x + 0.2, 0.26, z + 0.08], LA_TUYET[0], 3); CANH(P, 0.065, 0, [x - 0.03, 0.02, z], [x - 0.19, 0.22, z + 0.06], LA_TUYET[0], 3)
      }
    } },

  // ═════════ VÙNG SA MẠC (vung 'sa-mac') ═════════
  { ma: 'cay-sa-mac-xuong-rong-tru', ten: 'Xương rồng trụ', nhom: 'cay', vung: 'sa-mac', rong: 4,
    ve: (P, o) => {
      const xr = o.pick(XR), r = 0.36
      CANH(P, r, r * 0.92, [0, 0, 0], [0, 3.0, 0], xr, 6); VOM(P, r * 0.92, 0, 3.0, 0, xr, 6, 0.9)
      const tay = (dau, y, vuon, cao, rr) => {                                             // một tay: đoạn ngang, khuỷu, đoạn đứng đầu tròn
        const x1 = dau * (r + vuon)
        CANH(P, rr, rr, [dau * r * 0.5, y, 0], [x1, y + 0.12, 0], xr, 5); HAT(P, rr * 1.25, x1, y + 0.1, 0, xr)
        CANH(P, rr, rr * 0.9, [x1, y + 0.1, 0], [x1, y + cao, 0], xr, 5); VOM(P, rr * 0.9, x1, y + cao, 0, xr, 5, 0.9)
      }
      tay(1, 1.3, 0.55, 1.5, 0.24); tay(-1, 1.8, 0.5, 1.0, 0.22)
      KHOI(P, 0.24, 0.7, 0.08, 0.5, CAT[2], 1.2, 0.8, 1, 0.5, o.R() * 3)
    } },

  { ma: 'cay-sa-mac-xuong-rong-tron', ten: 'Xương rồng tròn', nhom: 'bui', vung: 'sa-mac', rong: 3,
    ve: (P, o) => {
      const mau = [o.pick(XR), XR[1], XR[2]], hoa = ['#ffd23f', '#ff8fab', '#ff7b54']
      DIA(P, 0.95, 0.05, 0.012, 0.15, CAT[1], 7)
      ;[[0, 0, 0.5], [0.64, 0.3, 0.34], [-0.56, 0.38, 0.28]].forEach(([x, z, r], i) => {
        BALL(P, r, x, r * 0.82, z, mau[i], 1, 0.92, 1)
        QUA(P, r * 0.36, x, r * 1.72, z, o.pick(hoa), 1, 0.7, 1)                           // hoa trên đỉnh
      })
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; CANH(P, 0.045, 0, [Math.cos(a) * 0.42, 0.5, Math.sin(a) * 0.42], [Math.cos(a) * 0.68, 0.62, Math.sin(a) * 0.68], '#f3e3a8', 3) }   // gai
    } },

  { ma: 'cay-sa-mac-xuong-rong-tai', ten: 'Xương rồng tai thỏ', nhom: 'bui', vung: 'sa-mac', rong: 4,
    ve: (P, o) => {
      const xr = o.pick(XR), do_ = ['#e5484d', '#f06292']
      BEP(P, 0.64, 0, 0.72, 0, xr, 0.95, 1.42, 0.3, 0, 0.2)
      BEP(P, 0.52, 0.52, 1.62, 0.05, XR[1], 0.95, 1.42, 0.3, -0.5, -0.3)
      BEP(P, 0.48, -0.54, 1.56, -0.05, XR[2], 0.95, 1.42, 0.3, 0.55, 0.5)
      BEP(P, 0.37, 0.98, 2.38, 0.1, XR[0], 0.95, 1.42, 0.3, -0.7, -0.3)
      BEP(P, 0.35, -0.46, 2.42, -0.1, XR[1], 0.95, 1.42, 0.3, 0.15, 0.9)
      for (const q of [[1.3, 2.76, 0.1], [-0.5, 2.88, -0.1], [-1.0, 2.02, -0.05], [0.36, 2.24, 0.1]]) QUA(P, 0.15, q[0], q[1], q[2], o.pick(do_), 0.9, 1.2, 0.9)   // quả đỏ trên mép lá
    } },

  { ma: 'cay-sa-mac-co-cha-la', ten: 'Cọ chà là', nhom: 'cay', vung: 'sa-mac', rong: 5,
    ve: (P, o) => {
      const go = o.pick(['#9c7a52', '#a8845a']), la = o.pick(['#5f9e62', '#6aa86a']), T = 3.25
      for (let i = 0; i < 4; i++) CANH(P, 0.3 - i * 0.02, 0.37 - i * 0.02, [0, i * 0.8, 0], [0, i * 0.8 + 0.85, 0], i % 2 ? toi(go, 0.1) : go, 6)   // thân bốn đốt loe lên như vảy
      QUA(P, 0.42, 0, T, 0, go, 1, 0.8, 1)
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * TAU + 0.2, cx = Math.cos(a), cz = Math.sin(a), len = 1.7 + o.R() * 0.3
        DAI(P, [[0, T, 0], [cx * len * 0.55, T + 0.7, cz * len * 0.55], [cx * len, T - 0.15, cz * len]], [0.3, 0.5, 0.08], i % 2 ? la : toi(la, 0.12))
      }
      for (const a of [0.9, 3.6]) QUA(P, 0.26, Math.cos(a) * 0.42, T - 0.5, Math.sin(a) * 0.42, '#e8963c', 0.8, 1.4, 0.8)   // chùm chà là
    } },

  { ma: 'cay-sa-mac-cay-kho', ten: 'Cây khô sa mạc', nhom: 'cay', vung: 'sa-mac', rong: 5,
    ve: (P, o) => {
      const go = o.pick(GO_KHO)
      CANH(P, 0.3, 0.2, [0, 0, 0], [0.3, 1.1, 0.05], go, 5); CANH(P, 0.2, 0.13, [0.3, 1.1, 0.05], [0.05, 2.0, -0.1], go, 5)
      for (const [a, b, c] of [[[0.28, 1.0, 0.05], [1.3, 1.7, 0.35], [1.75, 2.5, 0.2]], [[0.2, 1.5, 0], [-0.9, 2.0, 0.3], [-1.5, 1.85, 0.55]],
        [[0.05, 1.95, -0.1], [0.5, 2.7, -0.5], [0.3, 3.3, -0.8]], [[0.05, 1.95, -0.1], [-0.5, 2.8, -0.2], [-0.95, 3.1, 0.1]]]) { CANH(P, 0.11, 0.06, a, b, go, 3); CANH(P, 0.06, 0, b, c, go, 3) }
      for (const a of [0.8, 2.6, 4.4]) CANH(P, 0.15, 0.03, [Math.cos(a) * 0.2, 0.25, Math.sin(a) * 0.2], [Math.cos(a) * 0.9, 0, Math.sin(a) * 0.9], go, 3)   // rễ nổi
      KHOI(P, 0.28, -0.85, 0.1, 0.7, CAT[2], 1.2, 0.8, 1, 0.5, o.R() * 3)
    } },

  { ma: 'cay-sa-mac-bui-gai', ten: 'Bụi gai khô', nhom: 'bui', vung: 'sa-mac', rong: 3,
    ve: (P, o) => {
      const mau = ['#c9a66b', '#b8935a', '#d6b67c']
      const bui = (x, z, r, n) => {
        KHOI(P, r, x, r * 0.8, z, o.pick(mau), 1, 0.85, 1, o.R() * 3, o.R() * 3)
        for (let i = 0; i < n; i++) {
          const a = i / n * TAU + o.R() * 0.5, e = 0.15 + (i % 3) * 0.45, c = Math.cos(e), s = Math.sin(e)
          CANH(P, 0.06, 0, [x + Math.cos(a) * c * r * 0.7, r * 0.8 + s * r * 0.6, z + Math.sin(a) * c * r * 0.7], [x + Math.cos(a) * c * r * 1.6, r * 0.8 + s * r * 1.45, z + Math.sin(a) * c * r * 1.6], mau[1], 3)
        }
      }
      bui(0, 0, 0.55, 12); bui(0.85, 0.35, 0.32, 7)
    } },

  { ma: 'cay-sa-mac-lo-hoi', ten: 'Lô hội', nhom: 'bui', vung: 'sa-mac', rong: 3,
    ve: (P, o) => {
      const la = o.pick(['#6fb59a', '#7cc0a4']), laSang = '#a3d9c0'
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + o.R() * 0.2, c = Math.cos(a), s = Math.sin(a), len = 0.75 + o.R() * 0.2; CANH(P, 0.14, 0, [c * 0.12, 0.02, s * 0.12], [c * len, 0.55 + o.R() * 0.2, s * len], la, 4) }
      for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.3, c = Math.cos(a), s = Math.sin(a); CANH(P, 0.12, 0, [c * 0.05, 0.05, s * 0.05], [c * 0.3, 0.95, s * 0.3], laSang, 4) }
      CANH(P, 0.04, 0.035, [0, 0.3, 0], [0.08, 1.3, 0.05], '#8a9a5b', 3); QUA(P, 0.13, 0.09, 1.42, 0.05, '#ff7b54', 0.8, 1.8, 0.8)   // cuống và chùm hoa cam
    } },

  { ma: 'cay-sa-mac-xuong-rong-hoa', ten: 'Xương rồng có hoa', nhom: 'bui', vung: 'sa-mac', rong: 3,
    ve: (P, o) => {
      const xr = o.pick(XR), hoa = o.pick([['#ff8fab', '#ffd23f'], ['#ff7b54', '#ffd23f'], ['#f06292', '#fff2b3']])
      CANH(P, 0.34, 0.3, [0, 0, 0], [0, 1.3, 0], xr, 6); VOM(P, 0.3, 0, 1.3, 0, xr, 6, 0.9)
      BALL(P, 0.3, 0.52, 0.55, 0.1, XR[1], 1, 1.25, 1); BALL(P, 0.26, -0.48, 0.75, 0.12, XR[2], 1, 1.25, 1)
      BONG(P, 0.3, 0, 1.6, 0, hoa[0], nhat(hoa[0], 0.25), hoa[1], 0.3); BONG(P, 0.22, 0.52, 0.96, 0.1, hoa[0], nhat(hoa[0], 0.25), hoa[1], 1.1); BONG(P, 0.2, -0.48, 1.1, 0.12, hoa[0], nhat(hoa[0], 0.25), hoa[1], 0.7)
    } },

  // ═════════ RỪNG NHIỆT ĐỚI (vung 'nhiet-doi') — lá đậm hơn nền ô `rn-rung` cho nổi ═════════
  { ma: 'cay-nhiet-doi-tan-du', ten: 'Cây thân to tán dù', nhom: 'cay', vung: 'nhiet-doi', rong: 6,
    ve: (P, o) => {
      const go = o.pick(['#7a5a3c', '#84603f']), la = o.pick(LA_RUNG)
      CANH(P, 0.52, 0.36, [0, 0, 0], [0, 2.6, 0], go, 6); CANH(P, 0.36, 0.26, [0, 2.6, 0], [0.15, 4.2, 0], go, 6)
      for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.5 + o.R() * 0.3, c = Math.cos(a), s = Math.sin(a); CANH(P, 0.24, 0.05, [c * 0.36, 1.0, s * 0.36], [c * 1.25, 0, s * 1.25], go, 3) }   // rễ bạnh
      KHOI(P, 2.3, 0.1, 4.75, 0, la, 1, 0.34, 1, 0.2, o.R() * 3)                           // tán dẹt xoè như cái dù
      KHOI(P, 1.5, 1.0, 5.25, 0.3, LA_RUNG[1], 1, 0.36, 1, 0.5, o.R() * 3)
      KHOI(P, 1.35, -1.1, 5.2, -0.4, LA_RUNG[1], 1, 0.36, 1, 0.9, o.R() * 3)
      KHOI(P, 1.2, -0.2, 5.15, 1.2, LA_RUNG[0], 1, 0.36, 1, 0.3, o.R() * 3)
      for (const [x, z, d] of [[1.7, 0.9, 1.5], [-1.6, 0.8, 1.1], [0.3, 1.9, 1.8]]) CANH(P, 0.05, 0.035, [x, 4.6, z], [x + 0.08, 4.6 - d, z + 0.05], '#5f9e4a', 3)   // dây leo buông dưới tán
    } },

  { ma: 'cay-nhiet-doi-duong-xi', ten: 'Dương xỉ', nhom: 'bui', vung: 'nhiet-doi', rong: 4,
    ve: (P, o) => {
      const la = o.pick(LA_RUNG)
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * TAU + o.R() * 0.25, c = Math.cos(a), s = Math.sin(a), len = 1.25 + o.R() * 0.3
        DAI(P, [[c * 0.1, 0.08, s * 0.1], [c * len * 0.5, 0.85, s * len * 0.5], [c * len, 0.3, s * len]], [0.2, 0.44, 0.05], i % 2 ? la : LA_RUNG[1])
      }
      for (let i = 0; i < 5; i++) {
        const a = i / 5 * TAU + 0.4, c = Math.cos(a), s = Math.sin(a)
        DAI(P, [[c * 0.05, 0.1, s * 0.05], [c * 0.3, 0.95, s * 0.3], [c * 0.7, 1.25, s * 0.7]], [0.16, 0.34, 0.05], '#5cc27e')
      }
      for (const [x, z] of [[0.08, 0.05], [-0.1, -0.06]]) { CANH(P, 0.05, 0.04, [x, 0.1, z], [x * 2, 1.2, z * 2], '#8fd67e', 3); QUA(P, 0.11, x * 2 + 0.06, 1.26, z * 2, '#a6e08f') }   // chồi non cuộn tròn
    } },

  { ma: 'cay-nhiet-doi-chuoi-rung', ten: 'Chuối rừng', nhom: 'cay', vung: 'nhiet-doi', rong: 5,
    ve: (P, o) => {
      const than = '#7fae5a', la = o.pick(LA_RUNG)
      CANH(P, 0.3, 0.2, [0, 0, 0], [0.1, 2.3, 0], than, 6)
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * TAU + 0.5, c = Math.cos(a), s = Math.sin(a), len = 1.7 + o.R() * 0.4
        DAI(P, [[0.1, 2.2, 0], [0.1 + c * len * 0.45, 3.15, s * len * 0.45], [0.1 + c * len, 2.6 - (i % 2) * 0.5, s * len]], [0.3, 0.72, 0.16], i % 2 ? la : LA_RUNG[1])
      }
      CANH(P, 0.07, 0.06, [0.1, 2.3, 0], [0.2, 3.3, 0.25], '#9a6a4a', 3)                    // cuống hoa vươn thẳng lên
      QUA(P, 0.26, 0.22, 3.55, 0.28, '#e5484d', 0.85, 1.7, 0.85); HAT(P, 0.2, 0.2, 3.22, 0.26, '#ff8f6b', 1.5, 0.5, 1.5, 0.6)   // bắp hoa đỏ dựng đứng và lá bắc
      CANH(P, 0.16, 0.11, [0.95, 0, 0.6], [1.0, 0.9, 0.62], than, 4)                        // cây con mọc bên gốc
      for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 1.1, c = Math.cos(a), s = Math.sin(a); DAI(P, [[1.0, 0.85, 0.62], [1.0 + c * 0.4, 1.5, 0.62 + s * 0.4], [1.0 + c * 0.85, 1.25, 0.62 + s * 0.85]], [0.16, 0.4, 0.08], LA_RUNG[1]) }
    } },

  { ma: 'cay-nhiet-doi-day-leo', ten: 'Cổng dây leo', nhom: 'cay', vung: 'nhiet-doi', rong: 5,
    ve: (P, o) => {
      const go = o.pick(['#6f5238', '#7a5a3c']), la = o.pick(LA_RUNG)
      const K = [[-1.5, 0, 0], [-1.3, 2.4, 0.05], [-0.3, 3.3, 0], [0.9, 3.1, -0.05], [1.55, 1.6, 0], [1.6, 0, 0.05]], R = [0.3, 0.24, 0.2, 0.2, 0.24, 0.3]
      for (let i = 0; i < 5; i++) CANH(P, R[i], R[i + 1], K[i], K[i + 1], go, 4)             // thân cây uốn thành vòm, đi chui qua được
      ;[[-0.9, 2.75, 1.5], [-0.3, 3.1, 0.9], [0.3, 3.05, 1.7], [0.85, 2.95, 1.1]].forEach(([x, y, d], i) => {
        const z = (i % 2 ? 1 : -1) * 0.08
        CANH(P, 0.05, 0.035, [x, y, z], [x + 0.05, y - d, z], '#5f9e4a', 3)                 // dây buông
        for (const k of [0.5, 1]) HAT(P, 0.2, x + 0.05 * k + (k === 1 ? 0.05 : -0.13), y - d * k, z + 0.04, k === 1 ? '#8fd67e' : la, 1, 0.45, 0.8, o.R() * 3)
      })
      KHOI(P, 0.56, 0.1, 3.42, 0, la, 1.9, 0.45, 1, 0.3, o.R() * 3)                         // lá phủ trên vòm
    } },

  { ma: 'cay-nhiet-doi-hoa-to', ten: 'Hoa to rừng nhiệt đới', nhom: 'hoa', vung: 'nhiet-doi', rong: 4,
    ve: (P, o) => {
      const canh = o.pick(['#ff5a6e', '#ff7b54', '#f06292', '#c86bff']), la = o.pick(LA_RUNG), Y = 1.15
      CANH(P, 0.13, 0.1, [0, 0, 0], [0, Y, 0], '#4a9e5c', 4)
      for (const a of [0.6, 3.5]) DAI(P, [[0, 0.1, 0], [Math.cos(a) * 0.6, 0.6, Math.sin(a) * 0.6], [Math.cos(a) * 1.15, 0.2, Math.sin(a) * 1.15]], [0.2, 0.55, 0.08], la)
      for (let i = 0; i < 6; i++) {                                                        // sáu cánh lớn ngả ra
        const a = i / 6 * TAU, c = Math.cos(a), s = Math.sin(a)
        DAI(P, [[c * 0.12, Y, s * 0.12], [c * 0.7, Y + 0.38, s * 0.7], [c * 1.2, Y + 0.12, s * 1.2]], [0.3, 0.66, 0.12], i % 2 ? canh : toi(canh, 0.1))
      }
      for (let i = 0; i < 5; i++) {                                                        // năm cánh trong dựng lên
        const a = i / 5 * TAU + 0.3, c = Math.cos(a), s = Math.sin(a)
        DAI(P, [[c * 0.1, Y + 0.05, s * 0.1], [c * 0.4, Y + 0.5, s * 0.4], [c * 0.62, Y + 0.75, s * 0.62]], [0.24, 0.42, 0.08], nhat(canh, 0.3))
      }
      QUA(P, 0.26, 0, Y + 0.3, 0, '#ffd23f', 1, 1.2, 1)
    } },

  { ma: 'cay-nhiet-doi-bui-truc', ten: 'Bụi trúc vàng', nhom: 'bui', vung: 'nhiet-doi', rong: 4,
    ve: (P, o) => {
      const than = ['#d9c24a', '#c9b540', '#e3cf62']
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * TAU + o.R() * 0.5, c = Math.cos(a), s = Math.sin(a), rb = 0.15 + o.R() * 0.2, h = 2.0 + o.R() * 0.9, ng = 0.25 + o.R() * 0.35
        const t = [c * (rb + ng), h, s * (rb + ng)]
        CANH(P, 0.1, 0.06, [c * rb, 0, s * rb], t, than[i % 3], 4)
        for (const k of [0.62, 1]) {
          const p = [c * (rb + ng * k), h * k, s * (rb + ng * k)], a2 = a + (k === 1 ? 0.4 : -1.0)
          HAT(P, 0.34, p[0] + Math.cos(a2) * 0.26, p[1] + 0.02, p[2] + Math.sin(a2) * 0.26, o.pick(LA_RUNG), 1.25, 0.3, 0.55, -a2)
        }
      }
    } },

  { ma: 'cay-nhiet-doi-la-to', ten: 'Cây lá to', nhom: 'bui', vung: 'nhiet-doi', rong: 4,
    ve: (P, o) => {
      const cuong = '#4a9e5c'
      for (let i = 0; i < 7; i++) {
        const a = i / 7 * TAU + o.R() * 0.3, c = Math.cos(a), s = Math.sin(a), h = 0.9 + (i % 3) * 0.55 + o.R() * 0.2, d = 0.5 + (i % 2) * 0.25
        const g = [c * d, h, s * d]
        CANH(P, 0.06, 0.045, [c * 0.08, 0, s * 0.08], g, cuong, 3)
        DAI(P, [g, [g[0] + c * 0.55, h + 0.1, g[2] + s * 0.55], [g[0] + c * 1.15, h - 0.4, g[2] + s * 1.15]], [0.34, 0.92, 0.08], LA_RUNG[i % 3])   // phiến lá hình tim
      }
      for (const [a, h] of [[0.9, 1.9], [3.9, 1.5]]) {                                      // hai bông mo đỏ
        const c = Math.cos(a), s = Math.sin(a)
        CANH(P, 0.045, 0.04, [0, 0, 0], [c * 0.25, h, s * 0.25], cuong, 3); HAT(P, 0.24, c * 0.3, h + 0.12, s * 0.3, '#ff5a6e', 0.9, 1.3, 0.45, -a); QUA(P, 0.07, c * 0.34, h + 0.2, s * 0.34, '#ffd23f', 1, 2, 1)
      }
    } },

  { ma: 'cay-nhiet-doi-nam', ten: 'Nấm trên khúc gỗ mục', nhom: 'da-co', vung: 'nhiet-doi', rong: 4,
    ve: (P, o) => {
      const go = '#6b4f3a', mu = o.pick([['#ff9f43', '#ffd23f'], ['#ff7b54', '#ffb703'], ['#c86bff', '#ff8fab']])
      CANH(P, 0.34, 0.3, [-0.95, 0.3, 0.1], [0.95, 0.28, -0.1], go, 6, true)                // khúc gỗ nằm
      KHOI(P, 0.3, -0.35, 0.56, 0.02, '#7fbd6c', 1.5, 0.4, 0.9, 0.3, o.R() * 3); MANG(P, 0.24, 0.05, [0.5, 0.58, -0.05], [0, 1, 0.1], '#b3e070')   // rêu
      for (const [x, y, r] of [[-0.55, 0.36, 0.3], [0.05, 0.3, 0.26], [0.6, 0.38, 0.22]]) VOM(P, r, x, y, 0.3, mu[0], 5, 0.4, 1, 0.9)   // nấm tai mọc ngang hông gỗ
      for (const [x, z, h, r] of [[-0.7, -0.05, 0.6, 0.22], [0.1, -0.08, 0.85, 0.26], [0.75, -0.12, 0.5, 0.18]]) {
        CANH(P, 0.055, 0.045, [x, 0.5, z], [x + 0.03, 0.5 + h, z], '#fff3d6', 3)
        NON(P, r, r * 1.1, x + 0.03, 0.5 + h - 0.04, z, mu[1], 5, true)                     // nấm mũ nhọn mọc trên lưng gỗ
      }
    } },

  // ═════════ NÚI LỬA VÀ HANG (vung 'nui-lua') — nền ô là đá đen #4d4a5c nên cây phải có chỗ SÁNG: than hồng, tro, màu nấm ═════════
  { ma: 'cay-nui-lua-chay-den', ten: 'Cây cháy đen', nhom: 'cay', vung: 'nui-lua', rong: 4,
    ve: (P, o) => {
      const T = (y) => [0.1 * y - 0.02 * y * y, y, 0.03 * y]
      CANH(P, 0.3, 0.22, T(0), T(1.6), THAN[1], 5); CANH(P, 0.22, 0.12, T(1.6), T(3.0), THAN[0], 5)
      for (const [y, r] of [[0.5, 0.29], [1.2, 0.25], [2.1, 0.2]]) CANH(P, r, r - 0.01, T(y), T(y + 0.13), LUA[y === 1.2 ? 1 : 0], 5)   // vết nứt còn đỏ lửa
      ;[[1.5, 0.4, 1.3, 1.1], [2.0, 2.6, 1.1, 0.9], [2.5, 4.4, 0.9, 0.9], [2.9, 1.5, 0.6, 0.9]].forEach(([y, a, len, cao], i) => {
        const g = T(y), d = [g[0] + Math.cos(a) * len, y + cao, g[2] + Math.sin(a) * len]
        CANH(P, 0.11, 0.05, g, d, THAN[i % 2], 3); QUA(P, 0.13, d[0], d[1] + 0.05, d[2], LUA[i % 2 ? 0 : 2])   // đầu cành còn than hồng
      })
      KHOI(P, 0.55, 0.1, 0.05, 0.1, TRO[1], 1.3, 0.3, 1, 0.3, o.R() * 3, 0)                 // đống tro dưới gốc
      QUA(P, 0.1, 0.55, 0.16, 0.3, LUA[1]); QUA(P, 0.08, -0.4, 0.14, 0.35, LUA[0])
    } },

  { ma: 'cay-nui-lua-bui-tro', ten: 'Bụi tro', nhom: 'bui', vung: 'nui-lua', rong: 3,
    ve: (P, o) => {
      KHOI(P, 0.6, 0, 0.45, 0, TRO[0], 1, 0.9, 1, 0.4, o.R() * 3)
      KHOI(P, 0.42, 0.55, 0.3, 0.2, TRO[1], 1, 0.9, 1, 0.8, o.R() * 3)
      KHOI(P, 0.36, -0.5, 0.26, 0.25, TRO[2], 1, 0.9, 1, 0.5, o.R() * 3)
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + o.R() * 0.5, c = Math.cos(a), s = Math.sin(a), e = 0.5 + (i % 2) * 0.4; CANH(P, 0.055, 0, [c * 0.3, 0.6, s * 0.3], [c * (0.5 + e * 0.5), 0.75 + e * 0.6, s * (0.5 + e * 0.5)], THAN[0], 3) }   // cành cháy trụi
      for (const q of [[0.25, 0.92, 0.3], [-0.35, 0.72, 0.42], [0.7, 0.52, 0.5], [-0.05, 0.4, 0.62]]) QUA(P, 0.09, q[0], q[1], q[2], o.pick(LUA))   // tàn lửa
    } },

  { ma: 'cay-nui-lua-nam-sang', ten: 'Nấm phát sáng', nhom: 'da-co', vung: 'nui-lua', rong: 3,
    ve: (P, o) => {
      const mu = o.pick([['#5ef2e0', '#b8fff5'], ['#7dd8ff', '#d6f4ff'], ['#b28cff', '#e6d9ff']])
      DIA(P, 0.95, 0, 0.012, 0.1, '#3f6f7a', 7, 0, o.R() * 3)                               // quầng sáng hắt xuống nền đá
      for (const [x, z, h, r] of [[0, -0.1, 0.85, 0.42], [-0.5, 0.25, 0.5, 0.3], [0.5, 0.2, 0.62, 0.32]]) {
        CANH(P, 0.085, 0.065, [x, 0, z], [x + 0.03, h, z], mu[1], 3)
        VOM(P, r, x + 0.03, h - 0.02, z, mu[0], 6, 0.75); CANH(P, 0.07, r * 0.98, [x + 0.03, h - 0.16, z], [x + 0.03, h - 0.02, z], mu[1], 6)   // mũ nấm và mặt dưới mũ sáng hơn
      }
      for (const [x, z, h] of [[0.2, 0.55, 0.26], [-0.15, 0.6, 0.18]]) { CANH(P, 0.045, 0.04, [x, 0, z], [x, h, z], mu[1], 3); QUA(P, 0.12, x, h + 0.05, z, mu[0], 1, 0.8, 1) }
    } },

  { ma: 'cay-nui-lua-reu-da', ten: 'Rêu bám đá', nhom: 'da-co', vung: 'nui-lua', rong: 3,
    ve: (P, o) => {
      const reu = o.pick([['#8fd67e', '#b3e070'], ['#5cc27e', '#8fd67e'], ['#5fc4c0', '#9be8d8']])
      KHOI(P, 0.72, 0, 0.42, 0, DA_DEN[1], 1.1, 0.85, 1, 0.5, o.R() * 3, 0); KHOI(P, 0.45, 0.85, 0.24, 0.3, '#746f88', 1, 0.8, 1, 0.9, o.R() * 3, 0)
      KHOI(P, 0.6, -0.05, 0.86, -0.02, reu[0], 1.1, 0.45, 1, 0.4, o.R() * 3)               // lớp rêu trùm lên đỉnh đá
      MANG(P, 0.3, 0.3, [0.85, 0.5, 0.3], [0, 1, 0.1], reu[1], o.R() * 3)
      MANG(P, 0.24, 0.25, [-0.25, 0.48, 0.7], [-0.2, 0.3, 1], reu[1], o.R() * 3); MANG(P, 0.2, 0.25, [0.4, 0.36, 0.68], [0.3, 0.3, 1], reu[0], o.R() * 3)   // rêu chảy xuống mặt trước
      for (const [x, z] of [[-0.2, 0.12], [0.15, -0.05], [-0.35, -0.15]]) { CANH(P, 0.035, 0.03, [x, 1.05, z], [x + 0.04, 1.36, z], reu[1], 3); QUA(P, 0.075, x + 0.04, 1.4, z, '#fff2b3') }   // mầm rêu có bào tử
    } },

  { ma: 'cay-nui-lua-gai-do', ten: 'Cây gai đỏ', nhom: 'bui', vung: 'nui-lua', rong: 4,
    ve: (P, o) => {
      const than = '#6a3246', gai = ['#ff4d5a', '#ff7b54']
      for (const [K, r] of [[[[0, 0, 0], [0.25, 1.0, 0.1], [-0.1, 2.1, 0]], 0.2], [[[0.1, 0, 0.1], [0.9, 0.8, 0.3], [1.3, 1.7, 0.1]], 0.16], [[[-0.1, 0, 0], [-0.8, 0.7, 0.25], [-1.0, 1.5, 0.5]], 0.15]]) {
        CANH(P, r, r * 0.75, K[0], K[1], than, 4); CANH(P, r * 0.75, r * 0.4, K[1], K[2], than, 4)
        for (let i = 0; i < 5; i++) {                                                      // gai đỏ tua tủa dọc thân
          const k = 0.18 + i * 0.2, A = k < 0.5 ? K[0] : K[1], B = k < 0.5 ? K[1] : K[2], u = k < 0.5 ? k * 2 : (k - 0.5) * 2
          const p = [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, A[2] + (B[2] - A[2]) * u], a = i * 2.4 + K[1][0] * 3
          CANH(P, 0.075, 0, p, [p[0] + Math.cos(a) * 0.42, p[1] + 0.22, p[2] + Math.sin(a) * 0.42], gai[i % 2], 3)
        }
        QUA(P, 0.15, K[2][0], K[2][1] + 0.1, K[2][2], gai[0], 0.8, 1.5, 0.8)                // nụ đỏ đầu cành
      }
    } },

  { ma: 'cay-nui-lua-hoa-lua', ten: 'Hoa lửa', nhom: 'hoa', vung: 'nui-lua', rong: 3,
    ve: (P, o) => {
      for (const [x, z, h, s] of [[0, -0.1, 0.9, 1], [-0.5, 0.25, 0.55, 0.75], [0.52, 0.22, 0.68, 0.8]]) {
        CANH(P, 0.05, 0.045, [x, 0, z], [x, h, z], '#7a3b3b', 3)
        for (let i = 0; i < 5; i++) {                                                      // cánh hoa là năm lưỡi lửa cong lên
          const a = i / 5 * TAU + x * 2, c = Math.cos(a), sn = Math.sin(a)
          CANH(P, 0.11 * s, 0, [x + c * 0.1 * s, h, z + sn * 0.1 * s], [x + c * 0.34 * s, h + 0.48 * s, z + sn * 0.34 * s], LUA[i % 2 ? 0 : 2], 3)
        }
        NON(P, 0.13 * s, 0.62 * s, x, h - 0.02, z, LUA[1], 4)                               // lõi lửa vàng
      }
      HAT(P, 0.28, 0.2, 0.06, 0.5, '#8a3b3b', 1.3, 0.3, 0.7, 0.4); HAT(P, 0.24, -0.25, 0.06, -0.3, '#a04646', 1.3, 0.3, 0.7, 2.2)   // lá đỏ sẫm sát đất
    } },

  // ═════════ CÂY PHÉP (vung 'phep') — cho map lễ hội ═════════
  { ma: 'cay-phep-keo', ten: 'Cây kẹo', nhom: 'cay', vung: 'phep', rong: 4,
    ve: (P, o) => {
      for (let i = 0; i < 4; i++) CANH(P, 0.24 - i * 0.015, 0.225 - i * 0.015, [0, i * 0.5, 0], [0, i * 0.5 + 0.5, 0], i % 2 ? '#fff8e8' : '#ff5a6e', 5)   // thân sọc đỏ trắng như kẹo que
      const bong = o.pick([['#ffb7d5', '#ffd1e3'], ['#b8ecff', '#d9f6ff'], ['#d9c2ff', '#ecdfff']])
      KHOI(P, 1.2, 0, 3.0, 0, bong[0], 1, 0.9, 1, 0.3, o.R() * 3)                           // tán là bông kẹo
      KHOI(P, 0.8, 0.75, 3.55, 0.1, bong[1], 1, 0.9, 1, 0.8, o.R() * 3)
      KHOI(P, 0.7, -0.75, 3.5, -0.15, bong[1], 1, 0.9, 1, 0.5, o.R() * 3)
      const keo = ['#ff5a6e', '#ffd23f', '#5fc4c0', '#a78bfa', '#7ccf8a', '#ff9f43']
      for (let i = 0; i < 6; i++) { const p = tren([0, 3.0, 0], 1.17, 0.9, i / 6 * TAU + 0.4, [-0.3, 0.25, 0.55, -0.1, 0.4, -0.45][i]); QUA(P, 0.18, p[0], p[1], p[2], keo[i], 1, 1, 1, o.R() * 3) }   // viên kẹo đủ màu găm trên tán
    } },

  { ma: 'cay-phep-pha-le', ten: 'Cây pha lê', nhom: 'cay', vung: 'phep', rong: 4,
    ve: (P, o) => {
      const than = '#b9b3e6', pl = o.pick([['#8fe9ff', '#c6f6ff', '#b8a8ff'], ['#ff9fd6', '#ffd0ec', '#b8a8ff'], ['#9dffcf', '#d4ffe9', '#8fe9ff']])
      CANH(P, 0.24, 0.15, [0, 0, 0], [0.05, 1.7, 0], than, 5)
      for (const [a, b] of [[[0.05, 1.4, 0], [1.0, 2.2, 0.25]], [[0.05, 1.5, 0], [-0.95, 2.3, 0.1]], [[0.05, 1.6, 0], [0.12, 2.5, -0.55]]]) CANH(P, 0.1, 0.06, a, b, than, 3)
      // tinh thể = khối 8 mặt kéo dài, chĩa theo hướng n: [tâm, hướng, bán kính, độ dài, màu]
      for (const [p, n, r, dai, m] of [[[0.05, 2.9, 0], [0, 1, 0], 0.34, 3.0, 0], [[1.3, 2.75, 0.3], [0.55, 1, 0.1], 0.26, 2.8, 1], [[-1.25, 2.85, 0.12], [-0.55, 1, 0.05], 0.26, 2.8, 2],
        [[0.15, 3.05, -0.8], [0.05, 1, -0.45], 0.22, 2.6, 1], [[0.6, 2.25, 0.6], [0.5, 0.8, 0.6], 0.18, 2.4, 2], [[-0.6, 2.3, 0.55], [-0.5, 0.8, 0.6], 0.18, 2.4, 0],
        [[0.62, 0.3, 0.42], [0.3, 1, 0.2], 0.17, 2.2, 0], [[-0.55, 0.26, 0.3], [-0.3, 1, 0.3], 0.15, 2.0, 1], [[0.15, 0.2, -0.6], [0, 1, -0.3], 0.13, 1.9, 2]])
        MANG(P, r, dai, p, n, pl[m], o.R() * 3)
      for (const q of [[0.55, 3.75, 0.2], [-0.7, 3.6, 0.5], [1.5, 3.55, 0.6]]) HAT(P, 0.09, q[0], q[1], q[2], '#fffbe0', 1, 1.6, 1, 0.4)   // tia lấp lánh
    } },

  { ma: 'cay-phep-sao', ten: 'Cây sao', nhom: 'cay', vung: 'phep', rong: 4,
    ve: (P, o) => {
      const tan = o.pick([['#4b4fa8', '#5a5fc0'], ['#5a3f9e', '#6d50b8'], ['#2f5f9e', '#3d72b5']])
      CANH(P, 0.25, 0.17, [0, 0, 0], [0, 1.7, 0], '#9a86d6', 5)
      const C = [0, 2.75, 0]
      KHOI(P, 1.3, 0, 2.75, 0, tan[0], 1, 0.9, 1, 0.3, o.R() * 3)                           // tán màu trời đêm
      KHOI(P, 0.85, 0.7, 3.4, -0.1, tan[1], 1, 0.9, 1, 0.8, o.R() * 3); KHOI(P, 0.8, -0.75, 3.3, 0.1, tan[1], 1, 0.9, 1, 0.5, o.R() * 3)
      DUN(P, SAO(0.62), 0.2, 0, 4.5, 0.05, '#ffd23f')                                       // ngôi sao lớn trên ngọn, quay mặt ra phố
      for (let i = 0; i < 5; i++) { const p = tren(C, 1.27, 0.9, i / 5 * TAU + 0.7, [-0.3, 0.2, 0.5, -0.05, 0.3][i]); QUA(P, 0.15, p[0], p[1], p[2], i % 2 ? '#fff2b3' : '#ffd23f', 1, 1, 1, o.R() * 3) }   // sao nhỏ lấm tấm
    } },

  { ma: 'cay-phep-den-long', ten: 'Cây đèn lồng', nhom: 'cay', vung: 'phep', rong: 5,
    ve: (P, o) => {
      CANH(P, 0.27, 0.19, [0, 0, 0], [0, 2.3, 0], GO_DAM, 4)
      KHOI(P, 1.05, 0, 3.55, 0, o.pick(LA_DAM), 1.15, 0.6, 1, 0.3, o.R() * 3)
      const den = ['#ff5a4d', '#ffd23f', '#ff8fab', '#ff9f43'], k0 = Math.floor(o.R() * 4)
      ;[[0.5, 1.5], [2.6, 1.4], [4.6, 1.25]].forEach(([a, len], i) => {
        const d = [Math.cos(a) * len, 3.15 + i * 0.12, Math.sin(a) * len]
        CANH(P, 0.12, 0.05, [0, 2.1, 0], d, GO_DAM, 3)                                      // cành vươn ra
        CANH(P, 0.03, 0.03, d, [d[0], d[1] - 0.4, d[2]], '#5a4a3a', 3)                       // dây treo
        BALL(P, 0.38, d[0], d[1] - 0.82, d[2], den[(k0 + i) % 4], 1, 1.12, 1)               // đèn lồng giấy
        QUA(P, 0.11, d[0], d[1] - 1.36, d[2], '#f5c542', 1, 1.7, 1)                         // tua vàng
      })
    } },

  { ma: 'cay-phep-cau-vong', ten: 'Cây cầu vồng', nhom: 'cay', vung: 'phep', rong: 4,
    ve: (P, o) => {
      CANH(P, 0.25, 0.18, [0, 0, 0], [0, 1.9, 0], '#fff8e8', 5)
      const mau = ['#a78bfa', '#6fb7e9', '#7ccf8a', '#ffd23f', '#ff9f43', '#ff6b8b'], Y = [1.7, 2.15, 2.65, 3.15, 3.65, 4.1, 4.5], R = [0.65, 1.25, 1.5, 1.45, 1.15, 0.7, 0]
      for (let i = 0; i < 6; i++) CANH(P, R[i], R[i + 1], [0, Y[i], 0], [0, Y[i + 1], 0], mau[i], 7, i === 0)   // tán sáu tầng màu: tím dưới cùng, đỏ trên ngọn
      KHOI(P, 0.5, 0.8, 0.3, 0.5, '#fff8e8', 1.3, 0.8, 1, 0.3, o.R() * 3, 0); KHOI(P, 0.4, -0.75, 0.24, 0.55, '#f1f7fd', 1.3, 0.8, 1, 0.6, o.R() * 3, 0)   // hai cụm mây dưới gốc
    } },

  { ma: 'cay-phep-nam-lon', ten: 'Nấm lớn có chấm', nhom: 'cay', vung: 'phep', rong: 4,
    ve: (P, o) => {
      const mu = o.pick(['#ff5a5f', '#ff7eb6', '#a78bfa', '#5fc4c0']), kem = '#fff3d6', cham = '#fff8e8'
      const nam = (x, z, h, r, rt, sy, ch, seg) => {                                        // một cây nấm: thân, mặt dưới mũ, mũ, chấm
        CANH(P, rt * 1.35, rt, [x, 0, z], [x, h, z], kem, seg > 6 ? 6 : 4)
        CANH(P, rt, r * 0.98, [x, h - r * 0.22, z], [x, h, z], nhat(mu, 0.6), seg)
        VOM(P, r, x, h, z, mu, seg, sy)
        for (const [a, phi, rc] of ch) MANG(P, rc, 0.22, [x + Math.sin(phi) * Math.cos(a) * r * 0.99, h + Math.cos(phi) * r * sy * 0.99, z + Math.sin(phi) * Math.sin(a) * r * 0.99], [Math.sin(phi) * Math.cos(a), Math.cos(phi) / sy, Math.sin(phi) * Math.sin(a)], cham)
      }
      nam(0, 0, 1.7, 1.4, 0.3, 0.72, [[0, 0.12, 0.3], [0.5, 0.85, 0.26], [1.75, 0.8, 0.24], [3.0, 0.9, 0.26], [4.2, 0.8, 0.22], [5.4, 0.9, 0.24]], 8)
      nam(1.4, 0.8, 0.62, 0.46, 0.12, 0.8, [[0.9, 0.35, 0.12]], 5)                          // cây nấm con mọc bên
    } },

  // ═════════ CÂY ĂN QUẢ CÓ QUẢ (cùng họ với cay-cam, cay-tao, cay-xoai ở trên; o.khongQua = true thì vẽ cây vừa hái hết quả) ═════════
  { ma: 'cay-dao-qua', ten: 'Cây đào có quả', nhom: 'cay', rong: 5, coQua: true,
    ve: (P, o) => {
      CANH(P, 0.22, 0.17, [0, 0, 0], [0, 0.95, 0], GO_DAM, 6)
      const la = ['#7fc36b', '#8ccf78', '#74b862'], dao = ['#ff9a8b', '#ff8a7a', '#ffab94']
      for (let i = 0; i < 3; i++) {
        const a = i / 3 * TAU + 0.6, c = [Math.cos(a) * 1.05, 2.5 + (i % 2) * 0.35, Math.sin(a) * 0.95]
        CANH(P, 0.13, 0.07, [0, 0.85, 0], [c[0] * 0.8, c[1] - 0.5, c[2] * 0.8], GO_DAM, 4)
        KHOI(P, 0.9, c[0], c[1], c[2], la[i], 1, 0.85, 1, o.R() * 3, o.R() * 3)
        if (!o.khongQua) for (const [da, lat] of [[-0.7, -0.5], [0.7, -0.1]]) { const p = tren(c, 0.88, 0.85, a + da, lat); QUA(P, 0.23, p[0], p[1], p[2], o.pick(dao), 1, 1.05, 1, o.R() * 3) }
      }
    } },

  { ma: 'cay-buoi', ten: 'Cây bưởi', nhom: 'cay', rong: 5, coQua: true,
    ve: (P, o) => {
      CANH(P, 0.26, 0.19, [0, 0, 0], [0, 2.1, 0], GO[1], 5)
      KHOI(P, 1.45, 0, 3.3, 0, o.pick(LA_DAM), 1, 0.9, 1, o.R() * 3, o.R() * 3)
      KHOI(P, 0.95, 0.5, 4.3, -0.1, LA[0], 1, 0.9, 1, o.R() * 3, o.R() * 3)
      KHOI(P, 0.85, -0.9, 3.75, 0.3, LA_DAM[2], 1, 0.9, 1, o.R() * 3, o.R() * 3)
      if (o.khongQua) return
      for (const [a, r] of [[0.9, 1.28], [2.6, 1.3], [4.9, 1.2]]) {                         // ba quả bưởi to treo dưới mép tán
        const x = Math.cos(a) * r, z = Math.sin(a) * r
        CANH(P, 0.035, 0.035, [x, 2.85, z], [x, 2.4, z], GO[1], 3)
        BALL(P, 0.34, x, 2.12, z, o.pick(['#dfe067', '#d2d957', '#e8e27a']), 1, 0.95, 1)
      }
    } },

  { ma: 'cay-vai', ten: 'Cây vải', nhom: 'cay', rong: 6, coQua: true,
    ve: (P, o) => {
      CANH(P, 0.3, 0.22, [0, 0, 0], [0, 1.5, 0], GO[0], 6)
      KHOI(P, 1.85, 0, 2.6, 0, o.pick(LA_DAM), 1, 0.68, 1, o.R() * 3, o.R() * 3)            // tán rộng mà thấp
      KHOI(P, 1.1, 0.2, 3.45, -0.1, LA[0], 1, 0.75, 1, o.R() * 3, o.R() * 3)
      if (o.khongQua) return
      const vai = ['#e23d5a', '#f0566e', '#d4304e']
      for (let i = 0; i < 6; i++) {                                                        // sáu chùm vải đỏ, mỗi chùm hai quả
        const p = tren([0, 2.6, 0], 1.8, 0.68, i / 6 * TAU + 0.5 + o.R() * 0.2, i % 2 ? -0.25 : 0.4)
        QUA(P, 0.17, p[0], p[1], p[2], o.pick(vai), 1, 1, 1, o.R() * 3); QUA(P, 0.15, p[0] + 0.08, p[1] - 0.25, p[2] + 0.06, o.pick(vai), 1, 1, 1, o.R() * 3)
      }
    } },

  // ═════════ CHẬU CẢNH VÀ HOA (cùng nhóm với cay-mai, cay-hoa-luong ở trên) ═════════
  { ma: 'cay-chau-quat', ten: 'Chậu quất', nhom: 'cay', rong: 4, coQua: true,
    ve: (P, o) => {
      chau(P, 0.62, 0.62, o.pick(['#c9703f', '#b85f35', '#4f86c6']))
      CANH(P, 0.13, 0.1, [0, 0.6, 0], [0, 1.3, 0], GO[0], 4)
      KHOI(P, 0.98, 0, 1.85, 0, o.pick(LA_DAM), 1, 0.85, 1, o.R() * 3, o.R() * 3)           // tán hình tháp: mảng to dưới, mảng nhỏ trên
      KHOI(P, 0.66, 0.05, 2.65, 0, LA[0], 1, 0.95, 1, o.R() * 3, o.R() * 3)
      if (o.khongQua) return
      const quat = ['#ff9a2e', '#ffa63d', '#ffb347']
      for (let i = 0; i < 5; i++) { const p = tren([0, 1.85, 0], 0.95, 0.85, i / 5 * TAU + 0.5, [-0.35, 0.25, -0.1, 0.45, -0.4][i]); QUA(P, 0.16, p[0], p[1], p[2], o.pick(quat), 1, 1.1, 1, o.R() * 3) }
      for (const [a, lat] of [[1.3, 0.1], [4.0, 0.3]]) { const p = tren([0.05, 2.65, 0], 0.64, 0.95, a, lat); QUA(P, 0.15, p[0], p[1], p[2], o.pick(quat), 1, 1.1, 1, o.R() * 3) }
    } },

  { ma: 'cay-chau-sen-da', ten: 'Chậu sen đá', nhom: 'hoa', rong: 3,
    ve: (P, o) => {
      chau(P, 0.72, 0.4, o.pick(['#fff3d6', '#f0b8bc', '#bcdcee', '#c9703f']), 7)
      const sd = (x, z, r, c) => {                                                         // một bông sen đá: hai lớp cánh lệch nhau 45° + nhuỵ
        const ry = o.R() * 3
        HAT(P, r, x, 0.48, z, c[0], 1, 0.45, 1, ry); HAT(P, r * 0.72, x, 0.48 + r * 0.24, z, c[1], 1, 0.55, 1, ry + 0.785); QUA(P, r * 0.3, x, 0.48 + r * 0.52, z, c[2])
      }
      sd(-0.24, 0.14, 0.38, ['#6fb59a', '#9ad6bb', '#ffb7c5']); sd(0.32, -0.14, 0.28, ['#8fb4d9', '#b9d3ec', '#e6d9ff']); sd(0.24, 0.38, 0.2, ['#c58fb8', '#e0b3d3', '#ffe0f0'])
      BALL(P, 0.17, -0.3, 0.6, -0.34, XR[1], 1, 1.25, 1); QUA(P, 0.07, -0.3, 0.84, -0.34, '#ffd23f')   // một cây xương rồng tròn bé
    } },

  { ma: 'cay-gio-hoa-treo', ten: 'Giỏ hoa treo', nhom: 'hoa', rong: 3,
    ve: (P, o) => {
      const go = GO[0], hoa = o.pick([['#ff8fab', '#fff8e8'], ['#ffd23f', '#ff7b54'], ['#a78bfa', '#ff8fab'], ['#ff5a5f', '#ffd23f']]), X = 0.38
      BOX(P, 0.16, 2.9, 0.16, -0.7, 1.45, 0, go); BOX(P, 1.3, 0.12, 0.12, -0.13, 2.78, 0, go)   // cột và tay đòn
      CANH(P, 0.03, 0.03, [X, 2.72, 0], [X, 2.15, 0], '#5a4a3a', 3)                         // dây treo
      CANH(P, 0.26, 0.46, [X, 1.5, 0], [X, 1.95, 0], '#c98b5e', 6, true)                    // giỏ đan
      KHOI(P, 0.52, X, 2.02, 0, LA[1], 1, 0.5, 1, 0.3, o.R() * 3)                           // lá trùm miệng giỏ
      for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.6; QUA(P, 0.17, X + Math.cos(a) * 0.36, 2.16, Math.sin(a) * 0.36, hoa[i % 2], 1, 0.85, 1, o.R() * 3) }
      QUA(P, 0.18, X, 2.32, 0, hoa[0], 1, 0.85, 1)
      for (const [a, d] of [[1.2, 0.75], [3.6, 0.6]]) {                                     // hai nhánh hoa rủ xuống
        const x = X + Math.cos(a) * 0.44, z = Math.sin(a) * 0.44
        CANH(P, 0.035, 0.03, [x, 1.95, z], [x + Math.cos(a) * 0.1, 1.95 - d, z + Math.sin(a) * 0.1], LA[0], 3)
        QUA(P, 0.14, x + Math.cos(a) * 0.1, 1.9 - d, z + Math.sin(a) * 0.1, hoa[1])
      }
    } },

  { ma: 'cay-hoa-luong-hai-mau', ten: 'Luống hoa hai màu', nhom: 'hoa', rong: 3.5,
    ve: (P, o) => {
      const m = o.pick([['#ff8fab', '#fff8e8'], ['#ffd23f', '#a78bfa'], ['#ff5a5f', '#ffd23f'], ['#6fb7e9', '#fff8e8']])
      CYL(P, 1.2, 1.25, 0.22, 0, 0.11, 0, '#d9c9b0', 8)                                     // bờ đá tròn
      KHOI(P, 1.05, 0, 0.2, 0, LA[1], 1, 0.3, 1, 0.3, o.R() * 3)                            // thảm lá vồng lên
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; QUA(P, 0.16, Math.cos(a) * 0.78, 0.43, Math.sin(a) * 0.78, m[0], 1, 0.8, 1, o.R() * 3) }        // vòng ngoài một màu
      for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.4; QUA(P, 0.17, Math.cos(a) * 0.36, 0.53, Math.sin(a) * 0.36, m[1], 1, 0.8, 1, o.R() * 3) }   // vòng trong màu kia
    } },

  // ═════════ GHÉP THỬ: hai góc map theo vùng, nền lấy màu ô đất của rung-nui.js (không tính ngân sách) ═════════
  { ma: 'cay-ghep-goc-sa-mac', ten: 'Ghép thử: góc sa mạc', nhom: 'ghep', vung: 'sa-mac', rong: 10, khongNganSach: true,
    ve: (P, o) => {
      BOX(P, 9.6, 0.1, 7.2, 0, 0, 0, CAT[0])
      DIA(P, 1.9, -1.0, 0.056, -0.2, CAT[1], 7, 0, 0.4); DIA(P, 1.3, 2.9, 0.056, 2.0, CAT[1], 6, 0, 1.0); DIA(P, 0.9, 3.4, 0.056, -2.4, CAT[2], 6, 0, 0.2)   // mảng cát đậm và đất nứt
      const dat = (ma, x, z, ry = 0) => datMon(P, DANH_MUC.find((it) => it.ma === ma), x, z, o, ry, 1, 0.05)
      dat('cay-sa-mac-co-cha-la', -3.3, -1.8); dat('cay-sa-mac-cay-kho', 0.3, -2.3, 0.6); dat('cay-sa-mac-xuong-rong-tru', 3.0, -1.6)
      dat('cay-sa-mac-xuong-rong-tai', -0.9, 0.3); dat('cay-sa-mac-lo-hoi', 3.7, 1.0); dat('cay-sa-mac-bui-gai', -3.4, 1.7)
      dat('cay-sa-mac-xuong-rong-tron', 1.5, 1.9); dat('cay-sa-mac-xuong-rong-hoa', -1.7, 2.5)
    } },

  { ma: 'cay-ghep-goc-tuyet', ten: 'Ghép thử: góc tuyết', nhom: 'ghep', vung: 'tuyet', rong: 10, khongNganSach: true,
    ve: (P, o) => {
      BOX(P, 9.6, 0.1, 7.2, 0, 0, 0, TUYET[0])
      DIA(P, 1.5, 1.0, 0.06, 0.2, BANG[0], 7, 0, 0.3); DIA(P, 0.9, 1.3, 0.065, 0.1, BANG[1], 6, 0, 1.1)   // vũng băng
      DIA(P, 1.6, -2.4, 0.056, 0.4, TUYET[1], 7, 0, 0.5); DIA(P, 1.0, 3.3, 0.056, 2.6, TUYET[1], 6, 0, 0.2)   // mảng tuyết trong bóng
      const dat = (ma, x, z, ry = 0) => datMon(P, DANH_MUC.find((it) => it.ma === ma), x, z, o, ry, 1, 0.05)
      dat('cay-tuyet-thong-cao', -3.2, -1.9); dat('cay-tuyet-bach-duong', 0.2, -2.4); dat('cay-tuyet-thong-thap', 3.0, -1.7)
      dat('cay-tuyet-cay-kho', -1.3, 0.2, 0.5); dat('cay-tuyet-goc-cay', 3.6, 0.9); dat('cay-tuyet-bui', -3.5, 1.6)
      dat('cay-tuyet-bui-qua', 2.2, 2.4); dat('cay-tuyet-hoa', -1.4, 2.5)
    } },
]
