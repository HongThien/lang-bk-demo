// KHO HÌNH — MẢNG DƯỚI ĐÁY BIỂN (bộ hình cho một map lặn biển, em đi bộ dưới đáy). Luật: PHONG-CACH.md.
// 3 nhóm: o-dat (6 ô đáy biển) · do-le (16) · cong-trinh (8), thêm 1 mục ghép thử. Mã đầu `db-`.
// Chưa có gì của file này được ../main.js nhập.
// Món đặt ở gốc toạ độ, đáy ở y = 0, MẶT TRƯỚC hướng +z. Phần trên mặt nước (bãi cát, hải đăng, san hô nhỏ, vỏ sò nhỏ, xác thuyền nhỏ) ở `bien.js`; file này là thứ to hơn và thứ chỉ có dưới đáy.
// NGÂN SÁCH: đồ lẻ theo NGAN_SACH (250) · công trình ghi `nganSach: 1200` · ô đất ghi `nganSach: 60`.
// Ô ĐẤT (nhom 'o-dat'): mảnh vuông cạnh O_DB = 6, tâm ở gốc, không phần nào thò ra ngoài ô, ghép khít mép như ô của dat.js. Mặt trên đúng mức chất liệu của dat.js:
//   đáy cát 0,08 (mức cát) · đáy đá 0,05 (mức gạch, đá) · thảm cỏ biển 0,02 (mức cỏ) · lòng vực 0,02 (mức nước). Xoay ô bằng ry của datMon (bội của 90°).
//   `db-o-mep-vuc`: nửa trên (−z) là đáy cát, nửa dưới (+z) là vực, mép vực chạy qua GIỮA ô (cùng quy ước bờ thẳng 'D' của dat.js); ghi `vuc: 'D'`.
//   `db-o-loi-vo-so`: lối chạy dọc trục x, nối hai phía trái, phải; ghi `noi: 'TP'`.
// CÔNG TRÌNH (nhom 'cong-trinh'): có `rong`, `sau` (ô đất công trình chiếm), `chan` (hộp cản `[[x0, x1, z0, z1], …]`), `diem` (chỗ đứng, TRONG ô và NGOÀI mọi hộp cản).
//   Xác tàu lớn, hang đá, cổng san hô, vòm kính có lối đi vào: lối đó không nằm trong hộp cản nào.
// Ghế vỏ sò có `ngoi: [[x, y, z], …]` (chỗ ngồi, như ghế của bien.js). Tàu ngầm: thân TRẮNG TINH là phần nhận màu. Mọi biển, bảng để TRỐNG phần chữ.
// Bong bóng, luồng nước ấm, ánh đèn là hình TĨNH; chuyển động (bong bóng nổi lên, tảo đung đưa) là việc của phố.
// MỤC GHÉP `db-ghep-goc-day-bien` (`khongNganSach: true`): đặt món của file này bằng datDB và thú biển, cá của thu.js bằng datThu (cuối file); cá bơi là nâng `y` của datMon.
//   Mã thú không còn trong thu.js thì bỏ qua con đó, không báo lỗi.
// CẦN THÊM Ở LÕI (đang viết tạm ở khối HÀM TẠM, phần lớn trùng với bien.js, cay.js): CANH ống thuôn nối hai điểm (lõi có THANH ống đều, GAI nón, chưa có ống thuôn)
//   · KHOI khối đá 20 mặt xoay lệch, bóp méo, cắt phẳng đáy · CO tam giác hai mặt · DAI dải mỏng hai mặt (tảo, rong) · CUM dựng một cụm bằng hàm rồi xoay ba trục, phóng, đặt
//   · TIEN tiện tròn theo biên dạng, bỏ tam giác dẹt ở trục (bình gốm, chuông sứa, vòm; thu.js và thuong.js cũng đang viết riêng) · VO_SO vỏ sò hình quạt có gân
//   · QUAT quạt phẳng nằm ngang (nửa đĩa) · NUA_TRU nửa trụ nằm, vá kín mặt phẳng (nắp rương, ống nối, mái vòm) · DA_GIAC đa giác phẳng nằm ngang
//   · CHOP khối đùn từ đa giác, miệng loe hoặc thu (thân tàu) · MAT_TRON đĩa phẳng dựng đứng (mặt kính cửa sổ tròn).
import * as THREE from 'three'
import { BOX, CYL, BALL, THEM, HOPX, THANH, GAI, COT, TRUN, NON, VOM, HAT, DIA, TAM, VANH, VONG, DUN, SAO, toi, nhat, datMon, MAU } from './loi.js'
import { DANH_MUC as THU } from './thu.js'

// ───────────── HÀM TẠM (chờ đưa vào lõi) ─────────────
const V = (a) => new THREE.Vector3(a[0], a[1], a[2])
const TRUC_Y = new THREE.Vector3(0, 1, 0), TAU = Math.PI * 2
const rnd = (o, a, b) => a + o.R() * (b - a)
// ống thuôn nối a → b: bán kính r0 ở a, r1 ở b. Mặc định HỞ hai đầu (2 × seg tam giác), kin = có nắp (4 × seg)
const CANH = (P, r0, r1, a, b, col, seg = 5, kin = false) => {
  const A = V(a), B = V(b), d = B.clone().sub(A), h = d.length(), g = new THREE.CylinderGeometry(r1, r0, h, seg, 1, !kin)
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(TRUC_Y, d.normalize())); g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); THEM(P, g, col)
}
// khối đá 20 mặt: xoay lệch (rx, ry), bóp méo, phần dưới y0 (toạ độ tuyệt đối) cắt phẳng — 20 tam giác
const KHOI = (P, r, x, y, z, col, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, y0 = 0) => {
  const g = new THREE.IcosahedronGeometry(r, 0); if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); g.scale(sx, sy, sz); g.translate(x, y, z)
  const a = g.attributes.position.array; for (let i = 1; i < a.length; i += 3) if (a[i] < y0) a[i] = y0
  g.computeVertexNormals(); THEM(P, g, col)
}
const tuTamGiac = (v) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3)); g.computeVertexNormals(); return g }
// tam giác HAI MẶT (lá cỏ biển, lá tảo, vây) — 2 tam giác
const CO = (P, a, b, c, col, day = 0.04) => {
  const A = V(a), n = V(b).sub(A).cross(V(c).sub(A)).normalize().multiplyScalar(day), q = (p) => [p[0] - n.x, p[1] - n.y, p[2] - n.z]
  THEM(P, tuTamGiac([...a, ...b, ...c, ...q(a), ...q(c), ...q(b)]), col)
}
// dải mỏng HAI MẶT đi qua các điểm pts, bề ngang ws[i] (4 tam giác một đoạn). ngang = [x, z] ép hướng bề ngang
const DAI = (P, pts, ws, col, ngang = null, day = 0.05) => {
  const L = [], R = [], L2 = [], R2 = [], v = []
  for (let i = 0; i < pts.length; i++) {
    const p = V(pts[i]), t = V(pts[Math.min(i + 1, pts.length - 1)]).sub(V(pts[Math.max(i - 1, 0)]))
    const n = ngang ? new THREE.Vector3(ngang[0], 0, ngang[1]) : new THREE.Vector3(t.z, 0, -t.x)
    if (n.lengthSq() < 1e-8) n.set(1, 0, 0)
    n.normalize().multiplyScalar(Math.max(ws[i], 0.02) / 2)
    L.push(p.clone().add(n)); R.push(p.clone().sub(n))
    const lung = t.cross(n).normalize().multiplyScalar(day)
    L2.push(L[i].clone().sub(lung)); R2.push(R[i].clone().sub(lung))
  }
  const tg = (a, b, c) => v.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z)
  for (let i = 0; i + 1 < pts.length; i++) { tg(L[i], R[i], R[i + 1]); tg(L[i], R[i + 1], L[i + 1]); tg(L2[i], R2[i + 1], R2[i]); tg(L2[i], L2[i + 1], R2[i + 1]) }
  THEM(P, tuTamGiac(v), col)
}
// dựng một cụm hình bằng hàm f(Q) quanh gốc toạ độ rồi phóng s, xoay rx → rz → ry, đặt vào (x, y, z)
const CUM = (P, f, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1) => {
  const Q = []; f(Q)
  for (const g of Q) { if (s !== 1) g.scale(s, s, s); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); P.push(g) }
}
// tiện tròn quanh trục đứng theo biên dạng pts = [[bán kính, cao], …] đi từ dưới lên; tam giác dẹt ở trục bị bỏ — nhiều nhất 2 × seg × (số điểm − 1) tam giác
const TIEN = (P, pts, x, y, z, col, seg = 8, xoay = 0) => {
  const a = new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), seg).toNonIndexed().attributes.position.array, v = []
  for (let i = 0; i < a.length; i += 9) {
    const ux = a[i + 3] - a[i], uy = a[i + 4] - a[i + 1], uz = a[i + 5] - a[i + 2], wx = a[i + 6] - a[i], wy = a[i + 7] - a[i + 1], wz = a[i + 8] - a[i + 2]
    const cx = uy * wz - uz * wy, cy = uz * wx - ux * wz, cz = ux * wy - uy * wx
    if (cx * cx + cy * cy + cz * cz > 1e-12) for (let k = 0; k < 9; k++) v.push(a[i + k])
  }
  const g = tuTamGiac(v); if (xoay) g.rotateY(xoay); g.translate(x, y, z); THEM(P, g, col)
}
// vỏ sò hình quạt có n gân: bản lề ở gốc, xoè lên +y, mặt lồi quay về +z (hai màu sọc), mặt trong màu `trong`; A = nửa góc xoè, lom = độ thụt của mép giữa hai gân,
//   phong = độ phồng; rồi ngả rx, xoay ry, đặt vào (x, y, z) — 12 × n tam giác
const VO_SO = (P, r, x, y, z, col1, col2, trong, rx = 0, ry = 0, n = 6, A = 1.2, lom = 0.08, phong = 0.2) => {
  const m = 2 * n, v = [[], [], []], H = [0, 0, 0.04 * r], mid = [], out = [], lui = (p) => [p[0], p[1], p[2] - 0.06 * r]
  for (let k = 0; k <= m; k++) {
    const a = -A + k * 2 * A / m, g = k % 2, ro = r * (g ? 1 : 1 - lom) // lẻ = sống gân
    mid.push([Math.sin(a) * r * 0.55, Math.cos(a) * r * 0.55, (phong + g * 0.07) * r]); out.push([Math.sin(a) * ro, Math.cos(a) * ro, (0.03 + g * 0.07) * r])
  }
  for (let k = 0; k < m; k++) {
    v[Math.floor(k / 2) % 2].push(...H, ...mid[k + 1], ...mid[k], ...mid[k], ...mid[k + 1], ...out[k + 1], ...mid[k], ...out[k + 1], ...out[k])
    v[2].push(...lui(H), ...lui(mid[k]), ...lui(mid[k + 1]), ...lui(mid[k]), ...lui(out[k + 1]), ...lui(mid[k + 1]), ...lui(mid[k]), ...lui(out[k]), ...lui(out[k + 1]))
  }
  v.forEach((vv, i) => { const g = tuTamGiac(vv); if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, [col1, col2, trong][i]) })
}
// quạt phẳng nằm ngang ngửa lên: tâm (bản lề) ở (x, y, z), xoè về −z; xoay = π thì xoè về +z; goc = góc xoè — seg tam giác
const QUAT = (P, r, x, y, z, col, seg = 4, xoay = 0, goc = Math.PI) => { const g = new THREE.CircleGeometry(r, seg, (Math.PI - goc) / 2, goc); g.rotateX(-Math.PI / 2); if (xoay) g.rotateY(xoay); g.translate(x, y, z); THEM(P, g, col) }
// nửa trụ nằm dọc trục x, lưng vòm quay lên, mặt phẳng ở dưới có vá kín: dài w, bán kính r, bẹp sy; tâm mặt phẳng ở (x, y, z); ry xoay quanh trục đứng — 4 × seg + 2 tam giác
const NUA_TRU = (P, w, r, x, y, z, col, seg = 5, sy = 1, ry = 0) => {
  const a = new THREE.CylinderGeometry(r, r, w, seg, 1, false, 0, Math.PI).toNonIndexed(); a.rotateZ(Math.PI / 2)
  const b = new THREE.PlaneGeometry(w, 2 * r).toNonIndexed(); b.rotateX(Math.PI / 2)
  for (const g of [a, b]) { if (sy !== 1) g.scale(1, sy, 1); if (ry) g.rotateY(ry); g.translate(x, y, z); g.computeVertexNormals(); THEM(P, g, col) }
}
const hinh = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z))); return s }
// đa giác phẳng nằm ngang ở độ cao y; pts = [[x, z], …] — (số đỉnh − 2) tam giác
const DA_GIAC = (P, pts, y, col) => { const g = new THREE.ShapeGeometry(hinh(pts)); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); THEM(P, g, col) }
// khối đùn từ đa giác pts từ y0 lên y1, mặt trên co giãn (kx, kz) quanh (cx, cz). Có mặt trên + vách, KHÔNG có đáy — (n − 2) + 2n tam giác
const CHOP = (P, pts, y0, y1, col, kx = 1, kz = 1, cx = 0, cz = 0) => {
  const tren = pts.map(([x, z]) => [cx + (x - cx) * kx, cz + (z - cz) * kz]), n = pts.length, v = []
  DA_GIAC(P, tren, y1, col)
  let A = 0; pts.forEach(([x, z], i) => { const [x2, z2] = pts[(i + 1) % n]; A += x * z2 - x2 * z })
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, a = [pts[i][0], y0, pts[i][1]], b = [pts[j][0], y0, pts[j][1]], c = [tren[j][0], y1, tren[j][1]], d = [tren[i][0], y1, tren[i][1]]
    if (A > 0) v.push(...a, ...c, ...b, ...a, ...d, ...c); else v.push(...a, ...b, ...c, ...a, ...c, ...d)
  }
  THEM(P, tuTamGiac(v), col)
}
// đĩa phẳng dựng đứng, mặt quay về +z (sau = true thì quay về −z) — seg tam giác
const MAT_TRON = (P, r, x, y, z, col, seg = 6, sau = false) => { const g = new THREE.CircleGeometry(r, seg); if (sau) g.rotateY(Math.PI); g.translate(x, y, z); THEM(P, g, col) }

// ───────────── màu riêng của mảng: ngả xanh lam, xanh ngọc cho ra chất dưới nước ─────────────
const DB = {
  cat: '#cfe6d6', catDam: '#aed3c8', catSang: '#e2f3e4',            // cát đáy biển · gợn, vệt sẫm · mảng sáng
  da: ['#5d7896', '#6f8bab', '#84a0bd', '#a3bdd4'], daToi: '#44607e', // đá ngả lam
  vuc: ['#2f73a0', '#1f5280', '#153b62'],                           // vách vực · lòng vực · chỗ sâu nhất
  co: ['#2f9f86', '#46bd96', '#62d3a8', '#238a78'],                 // cỏ biển: nền, hai màu lá, mảng sẫm
  tao: ['#2e8f6e', '#3da87a', '#56bf86', '#b6e36a'],                // tảo: ba màu thân lá, phao nổi
  sanHo: ['#ff8fab', '#ff7b54', '#a78bfa', '#ffb703', '#5fc4c0', '#ff6b8b'],
  vo: ['#ffe3ec', '#ffd1dc', '#e9d5ff', '#fff1d6', '#d6f0ea'],      // vỏ sò: hồng phấn, tím nhạt, kem, ngọc nhạt
  xaCu: '#f6d9ef', ngoc: '#fbf4ff', ngocSang: '#fffdf6',            // lòng vỏ xà cừ · viên ngọc · đốm sáng
  bong: '#bfeaf8', bongSang: '#f6fdff',                             // bong bóng
  go: ['#6d5a4e', '#806a58', '#55463f', '#958068'],                 // gỗ ngâm nước
  sat: ['#5f7a86', '#7c9ba6', '#44606e'], gi: '#b8704a',            // sắt cũ, gỉ
  gom: ['#d98a5a', '#c7743f', '#eab083', '#4e3a34'],                // gốm: thân, vai sẫm, vệt nhạt, lòng bình
  kinh: '#a9e2f2', kinhSang: '#d9f6fb', khung: '#eef6f8',           // kính vòm, khung
  thep: ['#d7e3ea', '#b4c6d2', '#8ea3b3'],                          // vỏ trạm lặn
  denXanh: '#b8fff0', am: ['#ff9a3c', '#ffc24a', '#ffe3a6'],        // đèn sứa · nước ấm
}

// ───────────── cụm hình dùng lại ─────────────
// bong bóng: quả to là cầu 20 mặt, quả nhỏ là hạt 8 mặt; sang = có đốm sáng
function bongBong(P, r, x, y, z, sang = false) {
  if (r >= 0.15) BALL(P, r, x, y, z, DB.bong); else HAT(P, r, x, y, z, DB.bong)
  if (sang) HAT(P, r * 0.28, x - r * 0.38, y + r * 0.5, z + r * 0.62, DB.bongSang)
}
// san hô quạt xẻ ngón: một tấm dựng đứng trên cuống, năm ngón xoè như bàn tay, mặt quay về +z (xoay ry) — 68 tam giác
function quatSanHo(P, x, y, z, R, ry, col) {
  const pts = [[0.11, 0], [0.11, 0.22 * R]], dai = [0.76, 0.94, 1, 0.92, 0.74]
  for (let j = 4; j >= 0; j--) {
    const a = -0.92 + j * 0.46
    for (const da of [0.11, -0.11]) pts.push([Math.sin(a + da) * R * dai[j], 0.22 * R + Math.cos(a + da) * R * dai[j]])
    if (j) pts.push([Math.sin(a - 0.23) * R * 0.46, 0.22 * R + Math.cos(a - 0.23) * R * 0.46])
  }
  pts.push([-0.11, 0.22 * R], [-0.11, 0])
  DUN(P, pts, 0.12, x, y, z, col, ry)
}

// ───────────── công trình (mỗi cái một hàm; hộp cản và điểm đứng ghi ở mục của nó trong DANH_MUC) ─────────────
// Cung điện vỏ sò: thềm tròn hai bậc, sảnh tròn mái vòm, mảnh vỏ sò quạt khổng lồ dựng trên mặt tiền, hai tháp ốc xoắn hai bên
function cungDien(P, o) {
  const mai = o.mau || o.pick(['#ff8fab', '#a78bfa', '#5fc4c0']), mai2 = nhat(mai, 0.5), tuong = '#ece0f8', tuong2 = '#d9c8f0', toiC = '#3b2a55', cz = -0.8
  CYL(P, 4.7, 4.8, 0.3, 0, 0.15, 0, DB.vo[3], 10); CYL(P, 4.2, 4.3, 0.3, 0, 0.45, 0, '#f6e8f4', 10)
  CYL(P, 2.5, 2.7, 2.4, 0, 1.8, cz, tuong, 10)
  TIEN(P, [[2.9, 0], [2.75, 0.6], [2.0, 1.35], [0.9, 1.8], [0, 1.95]], 0, 3.0, cz, mai, 10)
  BALL(P, 0.3, 0, 5.1, cz, DB.ngoc)
  VO_SO(P, 2.3, 0, 2.95, cz + 2.55, DB.vo[1], DB.vo[3], DB.xaCu, -0.22, 0, 7, 1.25, 0.08, 0.18)
  // cửa: cánh tối, ô sáng hình bán nguyệt, hai cột đội ngọc, sao biển vàng trên cửa
  BOX(P, 1.3, 1.9, 0.12, 0, 1.55, cz + 2.52, toiC); NUA_TRU(P, 0.14, 0.65, 0, 2.5, cz + 2.54, MAU.denVang, 5, 1, Math.PI / 2)
  for (const s of [-1, 1]) { CYL(P, 0.16, 0.19, 2.2, s * 0.92, 1.7, cz + 2.62, MAU.kem, 6); BALL(P, 0.22, s * 0.92, 2.95, cz + 2.62, DB.ngoc) }
  for (const s of [-1, 1]) BOX(P, 0.55, 0.9, 0.1, s * 1.78, 2.0, cz + 1.87, MAU.denVang, s * 0.75)
  // hai tháp ốc xoắn
  for (const s of [-1, 1]) {
    const x = s * 3.2, z = -0.6
    CYL(P, 1.15, 1.25, 1.7, x, 1.45, z, tuong2, 8); CYL(P, 0.95, 1.22, 0.5, x, 2.55, z, mai2, 8); CYL(P, 0.8, 0.9, 1.0, x, 3.3, z, tuong, 8)
    CYL(P, 0.62, 0.86, 0.4, x, 4.0, z, mai2, 8); NON(P, 0.72, 1.3, x, 4.2, z, mai, 8); BALL(P, 0.2, x, 5.6, z, DB.ngoc)
    BOX(P, 0.45, 0.75, 0.1, x, 1.6, z + 1.2, MAU.denVang); BOX(P, 0.34, 0.5, 0.1, x, 3.35, z + 0.86, MAU.denVang)
  }
  // đèn ngọc và san hô quạt trên thềm
  for (const s of [-1, 1]) { COT(P, 0.1, 1.0, s * 1.9, 0.6, 3.5, DB.sanHo[1], 5); BALL(P, 0.24, s * 1.9, 1.75, 3.5, MAU.denVang) }
  quatSanHo(P, -3.45, 0.6, 2.2, 1.05, 0.35, DB.sanHo[4]); quatSanHo(P, 3.45, 0.6, 2.2, 0.95, -0.35, DB.sanHo[3])
  DUN(P, SAO(0.34), 0.08, 0, 3.4, cz + 2.75, MAU.vang, 0.2)
}
// Vòm kính dưới biển: đế tròn, vòm kính hai tầng màu có khung, khoang cửa chìa ra trước, hai vòm con, bình khí cạnh cửa
function vomKinh(P, o) {
  const son = o.mau || o.pick(['#ff9a3c', '#5fc4c0', '#ffd23f']), cz = -0.6, R = 3.6, y0 = 0.6
  const bd = [[R, 0], [R * 0.92, R * 0.38], [R * 0.71, R * 0.71], [R * 0.38, R * 0.92], [0, R]]
  CYL(P, R + 0.25, R + 0.4, 0.5, 0, 0.25, cz, DB.thep[1], 10); CYL(P, R + 0.3, R + 0.3, 0.14, 0, 0.55, cz, son, 10)
  TIEN(P, bd.slice(0, 3), 0, y0, cz, DB.kinh, 10); TIEN(P, bd.slice(2), 0, y0, cz, DB.kinhSang, 10)
  for (let k = 0; k < 10; k++) {
    const q = (i, kk = k) => { const a = kk * TAU / 10; return [Math.sin(a) * bd[i][0] * 1.01, y0 + bd[i][1] * 1.01, cz + Math.cos(a) * bd[i][0] * 1.01] }
    for (let i = 0; i < 4; i++) THANH(P, q(i), q(i + 1), 0.14, DB.khung, 3)
    THANH(P, q(2), q(2, k + 1), 0.14, DB.khung, 3)
  }
  CYL(P, 0.35, 0.45, 0.3, 0, y0 + R + 0.1, cz, DB.thep[1], 6); BALL(P, 0.22, 0, y0 + R + 0.42, cz, MAU.denVang)
  NUA_TRU(P, 1.3, 1.05, 0, 0, cz + R + 0.35, DB.thep[0], 6, 1.95, Math.PI / 2); NUA_TRU(P, 0.18, 1.14, 0, 0, cz + R + 0.94, son, 6, 1.95, Math.PI / 2)
  BOX(P, 1.0, 1.65, 0.08, 0, 0.83, cz + R + 1.04, '#2f4a66'); BOX(P, 0.42, 0.42, 0.1, 0, 1.2, cz + R + 1.05, MAU.denVang)
  for (const s of [-1, 1]) { const x = s * (R + 0.55); CYL(P, 0.8, 0.85, 0.7, x, 0.35, cz - 0.4, DB.thep[1], 8); VOM(P, 0.8, x, 0.7, cz - 0.4, DB.kinh, 8); HAT(P, 0.12, x, 1.55, cz - 0.4, son) }
  for (const k of [-2, -1, 1, 2]) { const a = k * 0.5; BOX(P, 0.4, 0.2, 0.1, Math.sin(a) * (R + 0.36), 0.28, cz + Math.cos(a) * (R + 0.36), MAU.denVang, a) }
  for (const x of [-2.2, -2.75]) { CYL(P, 0.24, 0.24, 1.2, x, 0.6, 3.5, son, 6); HAT(P, 0.2, x, 1.25, 3.5, DB.sat[1], 1, 0.6, 1) }
}
// Trạm lặn có ống nối: khoang trụ đứng trên bốn chân, khoang nằm trên hai thanh đỡ, một ống nối có đai giữa hai khoang, giàn bình khí, phao tín hiệu
function tramLan(P, o) {
  const son = o.mau || o.pick(['#ff9a3c', '#ffd23f', '#5fc4c0']), T = DB.thep, S = DB.sat, ax = -2.8, az = -0.5, bx = 3.0, bz = -0.4, by = 1.75, cua = '#2f4a66'
  BOX(P, 11.4, 0.16, 7.2, 0, 0.08, 0, S[1])
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) BOX(P, 0.4, 0.6, 0.4, ax + sx * 1.3, 0.46, az + sz * 1.3, S[0])
  CYL(P, 2.0, 2.0, 2.4, ax, 1.96, az, T[0], 10); CYL(P, 2.04, 2.04, 0.3, ax, 1.2, az, son, 10); CYL(P, 2.04, 2.04, 0.16, ax, 3.0, az, T[2], 10)
  TIEN(P, [[2.0, 0], [1.6, 0.5], [0.7, 0.8], [0, 0.85]], ax, 3.16, az, T[1], 10); CYL(P, 0.45, 0.5, 0.25, ax, 4.08, az, son, 8)
  for (const a of [-0.75, 0.75]) BOX(P, 0.6, 0.6, 0.1, ax + Math.sin(a) * 2.0, 2.3, az + Math.cos(a) * 2.0, MAU.denVang, a)
  BOX(P, 0.95, 1.7, 0.1, ax, 1.62, az + 2.0, cua); BOX(P, 0.4, 0.4, 0.12, ax, 2.0, az + 2.0, MAU.denVang)
  BOX(P, 1.4, 0.5, 0.6, ax, 0.41, az + 2.3, S[0]); BOX(P, 1.4, 0.25, 0.6, ax, 0.285, az + 2.9, S[0])
  CYL(P, 0.06, 0.06, 1.2, ax + 1.0, 4.4, az - 0.6, S[1], 5); BALL(P, 0.16, ax + 1.0, 5.1, az - 0.6, MAU.denVang)
  // khoang nằm
  TRUN(P, 1.25, 3.0, bx, by, bz, T[0], 8, 'z'); for (const s of [-1, 1]) BALL(P, 1.25, bx, by, bz + s * 1.5, T[1], 1, 1, 0.45)
  TRUN(P, 0.62, 0.1, bx, by, bz + 2.03, son, 8, 'z'); TRUN(P, 0.48, 0.14, bx, by, bz + 2.03, MAU.denVang, 8, 'z')
  for (const s of [-1, 1]) BOX(P, 0.3, 0.5, 3.2, bx + s * 0.8, 0.41, bz, S[0])
  TRUN(P, 1.29, 0.3, bx, by, bz, son, 8, 'z', true); CYL(P, 0.4, 0.45, 0.3, bx, by + 1.3, bz, T[2], 6)
  // ống nối
  TRUN(P, 0.6, 2.7, 0.45, by, -0.45, T[1], 8, 'x', true); for (const x of [-0.4, 0.45, 1.3]) TRUN(P, 0.69, 0.16, x, by, -0.45, x === 0.45 ? son : T[2], 8, 'x')
  BOX(P, 0.25, by - 0.7, 0.25, 0.45, (by - 0.7) / 2 + 0.16, -0.45, S[0])
  // giàn bình khí
  for (let i = 0; i < 3; i++) { CYL(P, 0.24, 0.24, 1.1, 3.75 + i * 0.55, 0.71, 2.7, i % 2 ? T[1] : son, 6); HAT(P, 0.2, 3.75 + i * 0.55, 1.32, 2.7, S[0], 1, 0.6, 1) }
  BOX(P, 2.0, 0.1, 0.12, 4.3, 0.95, 2.97, S[0]); for (const x of [3.35, 5.25]) BOX(P, 0.12, 1.0, 0.12, x, 0.66, 2.97, S[0])
  // phao tín hiệu
  BOX(P, 0.5, 0.4, 0.5, -5.0, 0.36, 2.8, S[0]); THANH(P, [-5.0, 0.5, 2.8], [-4.8, 4.6, 2.7], 0.08, S[1], 3); BALL(P, 0.42, -4.8, 4.9, 2.7, son); HAT(P, 0.14, -4.8, 5.4, 2.7, MAU.denVang)
}
// Xác tàu lớn: tàu buồm gỗ gãy đôi nằm thành hình chữ V, đuôi và mũi vểnh lên kê trên đá, hai nửa hơi ngả về phía trước; giữa hai nửa là lối đi vào khoang.
// Lầu lái còn một ô sáng đèn, cột buồm nghiêng còn mảnh buồm rách, sườn tàu trơ ra ở chỗ gãy
function xacTau(P, o) {
  const G = DB.go, toiC = '#22304a'
  // thân một nửa tàu: hai tầng ván loe dần từ sống tàu lên, mặt boong sáng màu lọt trong mép mạn, hai nẹp mạn chạy dọc
  const nuaTau = (Q, day, kx) => {
    const giua = day.map(([x, z]) => [x * kx, z * 1.7])
    CHOP(Q, day, 0, 1.3, G[0], kx, 1.7); CHOP(Q, giua, 1.3, 2.9, G[1], kx, 1.25)
    DA_GIAC(Q, giua.map(([x, z]) => [x * kx * 0.97, z * 1.25 * 0.88]), 2.92, G[3])
  }
  const matGay = (Q, d) => { BOX(Q, 0.1, 1.2, 1.5, d * 0.02, 0.7, 0, toiC); BOX(Q, 0.1, 1.5, 2.4, d * 0.02, 2.05, 0, toiC); BOX(Q, 0.16, 0.14, 2.5, d * 0.05, 1.35, 0, G[2]) }
  const lanCan = (Q, d) => { for (const s of [-1, 1]) { for (const x of [0.6, 2.0]) BOX(Q, 0.14, 0.6, 0.14, d * x, 3.2, s * 1.44, G[2]); THANH(Q, [d * 0.3, 3.5, s * 1.47], [d * 2.5, 3.5, s * 1.38], 0.12, G[2]) } }
  const suon = (Q, d) => { for (const s of [-1, 1]) THANH(Q, [d * 0.45, 0.1, s * 0.85], [d * 0.6, 3.3, s * 1.75], 0.18, G[2]) }
  const oKhoang = (Q, d) => { for (const s of [-1, 1]) for (const x of [1.3, 2.7]) BOX(Q, 0.42, 0.42, 0.16, d * x, 2.15, s * 1.42, toiC) }
  // nửa đuôi (mặt gãy ở x = 0, đuôi về −x)
  CUM(P, (Q) => {
    nuaTau(Q, [[-4.4, -0.45], [-2.4, -0.72], [0, -0.75], [0, 0.75], [-2.4, 0.72], [-4.4, 0.45]], 1.04)
    matGay(Q, 1)
    for (const s of [-1, 1]) { THANH(Q, [-0.05, 1.3, s * 1.31], [-2.5, 1.3, s * 1.26], 0.16, G[2]); THANH(Q, [-2.5, 1.3, s * 1.26], [-4.62, 1.3, s * 0.8], 0.16, G[2]) }
    BOX(Q, 2.3, 1.3, 2.7, -3.55, 3.55, 0, G[0]); BOX(Q, 2.6, 0.14, 3.0, -3.6, 4.27, 0, G[3])
    for (const s of [-1, 1]) for (const x of [-4.1, -3.0]) BOX(Q, 0.45, 0.5, 0.08, x, 3.6, s * 1.36, x < -4 && s > 0 ? MAU.denVang : toiC)
    for (const z of [-0.8, 0, 0.8]) BOX(Q, 0.08, 0.5, 0.45, -4.71, 3.6, z, z === 0 ? MAU.denVang : toiC)
    BOX(Q, 0.14, 2.2, 0.8, -4.95, 1.2, 0, G[2])
    CANH(Q, 0.24, 0.2, [-1.4, 2.9, 0], [-1.55, 4.7, 0.15], G[0], 6, true); HAT(Q, 0.22, -1.56, 4.75, 0.15, G[3], 1, 0.8, 1)
    lanCan(Q, -1); suon(Q, 1); oKhoang(Q, -1)
    quatSanHo(Q, -3.9, 4.3, -0.4, 0.9, 0.3, DB.sanHo[0])
    for (const [x, z] of [[-1.9, 1.62], [-3.9, 1.42]]) DAI(Q, [[x, 2.9, z], [x - 0.1, 2.2, z + 0.08], [x + 0.05, 1.55, z + 0.05]], [0.28, 0.24, 0.06], DB.tao[1], [1, 0])
    HAT(Q, 0.2, -2.3, 1.0, 1.2, DB.sanHo[1], 1, 1.1, 1); HAT(Q, 0.16, -0.9, 0.7, 1.12, DB.sanHo[4], 1, 1.1, 1)
  }, -1.1, -0.3, 0, 0.06, 0.12, -0.1)
  // nửa mũi (mặt gãy ở x = 0, mũi về +x)
  CUM(P, (Q) => {
    nuaTau(Q, [[0, -0.75], [2.4, -0.68], [3.8, -0.3], [4.4, 0], [3.8, 0.3], [2.4, 0.68], [0, 0.75]], 1.08)
    matGay(Q, -1)
    for (const s of [-1, 1]) { THANH(Q, [0.05, 1.3, s * 1.31], [2.6, 1.3, s * 1.2], 0.16, G[2]); THANH(Q, [2.6, 1.3, s * 1.2], [4.15, 1.3, s * 0.54], 0.16, G[2]) }
    BOX(Q, 1.4, 0.6, 1.5, 3.2, 3.2, 0, G[0]); BOX(Q, 0.8, 0.08, 0.8, 1.1, 2.96, 0.3, toiC)
    CANH(Q, 0.14, 0.06, [4.7, 3.0, 0], [6.1, 3.8, 0], G[2], 5, true)
    CANH(Q, 0.25, 0.15, [1.7, 2.9, 0], [2.4, 7.3, -0.4], G[0], 6, true); CYL(Q, 0.46, 0.36, 0.4, 2.19, 5.98, -0.28, G[2], 6)
    THANH(Q, [0.95, 6.5, -0.3], [3.6, 6.8, -0.42], 0.16, G[2])
    CO(Q, [1.05, 6.45, -0.28], [2.3, 6.6, -0.34], [1.4, 4.9, -0.2], MAU.kem); CO(Q, [2.3, 6.6, -0.34], [3.5, 6.75, -0.4], [3.2, 5.4, -0.3], MAU.kem)
    lanCan(Q, 1); suon(Q, -1); oKhoang(Q, 1)
    for (const [x, z, h] of [[3.4, 0.4, 0.6], [3.7, 0.1, 0.42], [3.2, 0.0, 0.36]]) GAI(Q, [x, 3.5, z], [x + 0.1, 3.5 + h, z], 0.09, DB.sanHo[1], 3)
    DAI(Q, [[2.2, 2.9, 1.5], [2.1, 2.2, 1.56], [2.25, 1.6, 1.5]], [0.28, 0.24, 0.06], DB.tao[2], [1, 0])
    HAT(Q, 0.2, 2.9, 1.5, 1.2, DB.sanHo[2], 1, 1.1, 1); HAT(Q, 0.16, 0.9, 0.8, 1.14, DB.sanHo[3], 1, 1.1, 1)
  }, 1.1, -0.3, 0, -0.08, 0.07, 0.11)
  // đá kê hai đầu, xà boong còn vắt ngang chỗ gãy, thùng, hòm, ván rơi, một đồng vàng
  KHOI(P, 1.0, -5.4, 0.15, 0.1, DB.da[1], 1.2, 0.65, 1.5, 0.3, 0.8); KHOI(P, 0.9, 5.5, 0.15, 0, DB.da[0], 1.2, 0.7, 1.4, 0.5, 2.0)
  THANH(P, [-1.25, 2.5, -1.25], [1.25, 2.62, -1.35], 0.18, G[2])
  TRUN(P, 0.35, 0.8, 0.6, 0.35, -1.4, G[1], 6, 'x'); HOPX(P, 0.6, 0.6, 0.6, -0.55, 0.3, -1.6, G[3], 0, 0, 0.4)
  HOPX(P, 1.4, 0.07, 0.3, 1.2, 0.06, 2.6, G[3], 0, 0, 0.5); HOPX(P, 1.1, 0.07, 0.28, -1.5, 0.06, 2.8, G[3], 0, 0, -0.3); HAT(P, 0.15, 0.55, 0.12, -0.9, MAU.vang, 1, 0.5, 1)
  bongBong(P, 0.16, -5.1, 5.6, 1.0, true); bongBong(P, 0.1, -4.95, 5.1, 1.1)
}
// Hang đá ngầm: ba tảng đá lớn và một tảng vắt ngang làm cửa hang, lòng hang tối có một đôi mắt sáng; nhũ đá, pha lê sáng, san hô não và tảo bám
function hangDa(P, o) {
  const D = DB.da, i = Math.floor(o.R() * 6), m1 = DB.sanHo[i], m2 = DB.sanHo[(i + 3) % 6]
  KHOI(P, 3.3, 0, 1.3, -1.6, D[0], 1.2, 1.0, 0.62, 0.3, 0.4)
  KHOI(P, 1.9, -2.85, 0.9, 0.9, D[1], 0.85, 1.25, 1.0, 0.5, 0.9); KHOI(P, 1.8, 2.85, 0.8, 1.0, D[0], 0.88, 1.2, 1.0, 0.2, 1.7)
  KHOI(P, 1.7, 0, 3.75, 0.55, D[2], 1.55, 0.5, 0.8, 0.4, 0.2)
  KHOI(P, 0.9, -3.6, 0.3, -2.4, D[2], 1, 0.8, 1, 0.3, 0.2); KHOI(P, 0.8, 3.7, 0.3, -2.2, D[1], 1, 0.8, 1, 0.6, 1.1)
  BOX(P, 3.3, 3.1, 0.2, 0, 1.55, 0.5, '#122840')
  for (const s of [-1, 1]) BOX(P, 0.2, 0.28, 0.05, 0.5 + s * 0.3, 1.25, 0.62, MAU.denVang)
  for (const [x, h] of [[-1.0, 0.85], [-0.5, 0.45], [0.95, 0.6]]) GAI(P, [x, 3.25, 1.2], [x, 3.25 - h, 1.25], 0.18, D[3], 4)
  for (const [x, z, h, r] of [[-1.3, 2.75, 0.95, 0.2], [-1.65, 3.0, 0.6, 0.16], [1.35, 2.85, 0.85, 0.19], [1.7, 2.65, 0.5, 0.15], [1.1, 3.1, 0.45, 0.14]]) HAT(P, r, x, h * 0.5, z, DB.denXanh, 1, h / r * 0.5, 1)
  for (const [x, y, z, r] of [[-2.8, 3.2, 1.2, 0.5], [2.9, 2.95, 1.4, 0.45], [1.1, 4.55, 0.5, 0.5]]) BALL(P, r, x, y, z, m1, 1.15, 0.7, 1)
  quatSanHo(P, -1.6, 4.1, -1.3, 1.3, 0.2, m2)
  for (const [x, z, s] of [[-3.9, 2.6, 1], [3.9, 2.9, -1]]) {
    DAI(P, [[x, 0, z], [x + s * 0.2, 0.9, z], [x - s * 0.1, 1.8, z], [x + s * 0.15, 2.6, z]], [0.3, 0.28, 0.22, 0.08], DB.tao[1], [1, 0])
    for (const y of [0.9, 1.8]) CO(P, [x, y - 0.14, z + 0.03], [x, y + 0.2, z + 0.03], [x - s * 0.55, y + 0.42, z + 0.03], DB.tao[2])
  }
  for (const [x, z] of [[2.2, 3.4], [-2.5, 3.5]]) { BALL(P, 0.26, x, 0.2, z, '#5b3f8a', 1, 0.8, 1); for (let k = 0; k < 4; k++) { const a = k * 1.57 + 0.4; GAI(P, [x, 0.3, z], [x + Math.cos(a) * 0.5, 0.62, z + Math.sin(a) * 0.5], 0.06, '#7a59b0', 3) } }
  bongBong(P, 0.12, 0.5, 2.9, 2.6); bongBong(P, 0.2, 0.62, 3.6, 2.7, true); bongBong(P, 0.1, 0.4, 4.2, 2.6)
  for (const [x, z] of [[0.9, 3.5], [-0.8, 3.7], [3.4, 3.2]]) HAT(P, 0.16, x, 0.08, z, D[3], 1.2, 0.6, 1)
}
// Cổng san hô: hai trụ san hô đứng trên đá, vòm sáu đốt nối hai đầu trụ, bốn nhánh sừng chẻ đôi mọc trên vòm, đèn ngọc treo giữa cổng
function congSanHo(P, o) {
  const i = Math.floor(o.R() * 6), m1 = DB.sanHo[i], m2 = DB.sanHo[(i + 2) % 6], m3 = DB.sanHo[(i + 4) % 6], than = nhat(m1, 0.3)
  for (const s of [-1, 1]) {
    const x = s * 2.75
    KHOI(P, 1.0, x, 0.3, 0, DB.da[s > 0 ? 0 : 1], 1.0, 0.6, 0.95, 0.3, 1 + s)
    CANH(P, 0.72, 0.5, [x, 0.3, 0], [x * 0.965, 3.2, 0], than, 7, true)
    for (const [dx, y, dz, r] of [[s * 0.55, 1.0, 0.45, 0.5], [-s * 0.3, 1.8, 0.55, 0.42], [s * 0.5, 2.5, 0.3, 0.4]]) CYL(P, r, r * 0.45, 0.18, x + dx, y, dz, m2, 6)
    for (const [dx, dz, h] of [[s * 0.75, -0.3, 0.9], [s * 0.95, 0.15, 0.6]]) { COT(P, 0.13, h, x + dx, 0.3, dz, m3, 6, 0.18); DIA(P, 0.14, x + dx, 0.3 + h - 0.04, dz, toi(m3, 0.5), 6) }
    DUN(P, SAO(0.36), 0.1, x - s * 0.1, 2.15 - s * 0.5, 0.66, '#ffb703', s * 0.3)
  }
  const cung = Array.from({ length: 7 }, (_, k) => { const a = Math.PI * (1 - k / 6); return [Math.cos(a) * 2.65, 3.1 + Math.sin(a) * 1.5, 0] })
  for (let k = 0; k < 6; k++) CANH(P, 0.47, 0.47, cung[k], cung[k + 1], k % 2 ? m1 : than, 6, true)
  for (let k = 1; k < 6; k++) HAT(P, 0.3, cung[k][0] * 1.08, cung[k][1] + 0.34, 0, nhat(m1, 0.5), 1, 0.8, 1)
  for (const k of [1, 2, 4, 5]) {
    const p = cung[k], d = Math.sign(p[0]), b = [p[0] * 1.12, p[1] + 0.95, 0.05], t1 = [b[0] + d * 0.5, b[1] + 0.6, 0.12], t2 = [b[0] - d * 0.25, b[1] + 0.7, -0.1]
    CANH(P, 0.16, 0.12, [p[0] * 1.03, p[1] + 0.3, 0], b, m2, 5); CANH(P, 0.11, 0.07, b, t1, m2, 4); CANH(P, 0.11, 0.07, b, t2, m2, 4)
    HAT(P, 0.13, t1[0], t1[1], t1[2], nhat(m2, 0.5)); HAT(P, 0.13, t2[0], t2[1], t2[2], nhat(m2, 0.5))
  }
  THANH(P, [0, 4.2, 0], [0, 3.55, 0], 0.07, DB.sat[1]); HAT(P, 0.32, 0, 3.5, 0, DB.vo[1], 1, 0.5, 1); BALL(P, 0.3, 0, 3.2, 0, DB.ngoc)
  quatSanHo(P, -3.72, 0.2, -0.3, 1.05, 0.3, m3); quatSanHo(P, 3.75, 0.2, 0.2, 0.95, -0.3, m2)
}
// Đài phun bong bóng: bể tròn thành thấp, trụ giữa đội hai tầng đĩa vỏ sò, bong bóng nổi lên từ đỉnh và từ bốn phía mép đĩa
function daiPhun(P, o) {
  const k = Math.floor(o.R() * 3), vo = ['#f7b6d2', '#c6b0f2', '#8fd6c8'][k], da = '#dbe9f3', da2 = '#bcd2e2'
  CYL(P, 3.3, 3.4, 0.16, 0, 0.08, 0, da2, 10); VANH(P, 3.0, 2.55, 0.6, 0, 0.16, 0, da, 10); DIA(P, 2.6, 0, 0.36, 0, '#5fc4c0', 10)
  CYL(P, 0.55, 0.7, 1.3, 0, 0.9, 0, da2, 8); CYL(P, 1.7, 0.6, 0.4, 0, 1.75, 0, vo, 8); DIA(P, 1.5, 0, 1.96, 0, DB.xaCu, 8)
  CYL(P, 0.32, 0.42, 0.9, 0, 2.4, 0, da2, 8); CYL(P, 1.0, 0.36, 0.32, 0, 3.0, 0, vo, 8); DIA(P, 0.86, 0, 3.17, 0, DB.xaCu, 8)
  NON(P, 0.3, 0.6, 0, 3.16, 0, DB.sanHo[1], 6); BALL(P, 0.2, 0, 3.85, 0, DB.ngoc)
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; HAT(P, 0.24, Math.cos(a) * 1.68, 1.95, Math.sin(a) * 1.68, nhat(vo, 0.5), 1, 0.7, 1) }
  ;[[0.18, 4.25], [0.24, 4.8], [0.32, 5.5], [0.42, 6.4], [0.26, 7.2]].forEach(([r, y], i) => bongBong(P, r, Math.sin(i * 1.9) * 0.22, y, Math.cos(i * 2.3) * 0.16, r >= 0.2))
  for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.4, c = Math.cos(a), s = Math.sin(a); for (let j = 0; j < 3; j++) bongBong(P, 0.11 + j * 0.05, c * (1.8 + j * 0.22), 2.3 + j * 0.55, s * (1.8 + j * 0.22)) }
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + 0.31, x = Math.cos(a) * 2.78, z = Math.sin(a) * 2.78; if (i % 2) BALL(P, 0.2, x, 0.94, z, DB.ngoc); else HAT(P, 0.2, x, 0.86, z, DB.sanHo[(i / 2 + k) % 6], 1, 0.7, 1) }
  DUN(P, SAO(0.36), 0.08, -1.2, 0.46, 2.82, '#ffb703', -0.4); DUN(P, SAO(0.3), 0.08, 1.5, 0.46, 2.66, '#ff8fab', 0.5)
}
// Tàu ngầm đỗ: tàu con thân tròn nằm trên hai giá đỡ của bến; thân TRẮNG TINH là phần nhận màu; tháp chỉ huy, kính tiềm vọng, cửa sổ tròn hai bên, chân vịt, bánh lái
function tauNgam(P, o) {
  const son = o.pick(['#ff9a3c', '#ffd23f', '#5fc4c0', '#ff6b8b']), TR = MAU.trang, S = DB.sat, y = 2.0, r = 1.45
  BOX(P, 8.6, 0.16, 3.6, -0.3, 0.08, 0, S[1])
  for (const x of [-2.2, 1.6]) { BOX(P, 0.5, 0.5, 3.0, x, 0.41, 0, S[0]); for (const s of [-1, 1]) HOPX(P, 0.5, 0.9, 0.4, x, 0.78, s * 1.12, S[2], s * 0.6) }
  TRUN(P, r, 4.6, 0, y, 0, TR, 10, 'x', true)
  { const g = new THREE.SphereGeometry(r, 10, 3, 0, TAU, 0, Math.PI / 2); g.rotateZ(-Math.PI / 2); g.scale(0.85, 1, 1); g.translate(2.3, y, 0); THEM(P, g, TR) }
  TRUN(P, 0.35, 2.4, -3.5, y, 0, TR, 10, 'x', false, r)
  for (const x of [1.5, -1.6]) TRUN(P, r + 0.03, 0.35, x, y, 0, son, 10, 'x', true)
  CYL(P, 0.7, 0.85, 1.0, 0.2, y + r + 0.35, 0, son, 8); CYL(P, 0.5, 0.5, 0.14, 0.2, y + r + 0.92, 0, S[1], 8)
  CANH(P, 0.07, 0.07, [0.5, y + r + 0.9, 0], [0.5, y + r + 1.9, 0], S[0], 5, true); BOX(P, 0.4, 0.16, 0.16, 0.66, y + r + 1.9, 0, S[0]); BOX(P, 0.05, 0.12, 0.12, 0.87, y + r + 1.9, 0, DB.kinh)
  for (const s of [-1, 1]) for (const x of [-1.3, 0.2, 1.7]) { TRUN(P, 0.42, 0.12, x, y + 0.15, s * (r - 0.02), S[1], 6, 'z'); MAT_TRON(P, 0.3, x, y + 0.15, s * (r + 0.05), MAU.denVang, 6, s < 0) }
  BALL(P, 0.75, 3.3, y + 0.25, 0, DB.kinh, 0.6, 0.8, 1.0); BALL(P, 0.22, 3.25, y - 0.75, 0.6, MAU.denVang)
  HAT(P, 0.2, -4.8, y, 0, S[0], 1.4, 1, 1); for (let k = 0; k < 3; k++) HOPX(P, 0.08, 1.2, 0.32, -4.88, y, 0, MAU.vang, k * TAU / 6)
  DUN(P, [[0, 0], [0.95, 0], [0.15, 0.95]], 0.12, -4.25, y + 0.45, 0, son); DUN(P, [[0, 0], [0.95, 0], [0.15, -0.8]], 0.12, -4.25, y - 0.45, 0, son)
  for (const s of [-1, 1]) { BOX(P, 0.8, 0.1, 0.9, -3.9, y, s * 1.0, son); BOX(P, 0.6, 0.1, 0.7, 2.2, y + 0.2, s * 1.6, son) }
  for (const x of [-3.4, 3.0]) { CYL(P, 0.18, 0.22, 0.6, x, 0.46, 1.5, S[0], 6); HAT(P, 0.2, x, 0.8, 1.5, S[2], 1, 0.5, 1); THANH(P, [x, 0.7, 1.5], [x * 0.75, y - 0.9, 1.05], 0.07, DB.go[3], 3) }
  BOX(P, 1.2, 0.5, 0.6, 0.2, 0.41, 2.1, S[0]); BOX(P, 1.2, 1.0, 0.6, 0.2, 0.66, 1.55, S[0])
  bongBong(P, 0.14, -5.1, y + 0.9, 0.2); bongBong(P, 0.2, -5.2, y + 1.6, 0.1, true); bongBong(P, 0.1, -5.05, y + 2.2, 0.25)
}

// ───────────── ô đáy biển ─────────────
export const O_DB = 6
const Y_CAT = 0.08, Y_DA = 0.05, Y_CO = 0.02, Y_VUC = 0.02, E = 0.012
const NEN = (P, y, col) => BOX(P, O_DB, 0.2, O_DB, 0, y - 0.1, 0, col)

export const NGAN_SACH = 250
export const DANH_MUC = [
  // ═════════ Ô ĐÁY BIỂN (6) ═════════
  { ma: 'db-o-cat', ten: 'Ô đáy cát', nhom: 'o-dat', rong: 6, nganSach: 60, khongNguoiMau: true,
    // vài mảng cát sáng tối, một gò cát thấp, hai viên sỏi; mép ô luôn một màu ⇒ ghép không thấy đường nối
    ve: (P, o) => {
      NEN(P, Y_CAT, DB.cat)
      for (let i = 0; i < 4; i++) TAM(P, rnd(o, 1.1, 1.9), rnd(o, 0.7, 1.1), rnd(o, -1.8, 1.8), Y_CAT + E, rnd(o, -1.8, 1.8), i % 2 ? DB.catDam : DB.catSang, rnd(o, 0, 3.1))
      KHOI(P, rnd(o, 0.7, 0.9), rnd(o, -1.6, 1.6), Y_CAT, rnd(o, -1.6, 1.6), DB.catSang, 1.3, 0.2, 1, 0.3, rnd(o, 0, 3), Y_CAT)
      for (let i = 0; i < 2; i++) HAT(P, rnd(o, 0.12, 0.18), rnd(o, -2.4, 2.4), Y_CAT + 0.05, rnd(o, -2.4, 2.4), i ? DB.vo[1] : DB.da[2], 1.2, 0.6, 1)
    } },
  { ma: 'db-o-cat-gon', ten: 'Ô đáy cát có gợn', nhom: 'o-dat', rong: 6, nganSach: 60, khongNguoiMau: true,
    // năm hàng gợn cát uốn lượn do dòng nước, nằm lọt trong ô
    ve: (P, o) => {
      NEN(P, Y_CAT, DB.cat)
      for (let i = 0; i < 5; i++) {
        const z = -2.3 + i * 1.15, x0 = rnd(o, -2.5, -1.9)
        for (let k = 0; k < 4; k++) TAM(P, 1.24, 0.2, x0 + 0.55 + k * 1.1, Y_CAT + E, z + (k % 2 ? 0.12 : -0.12), k % 2 ? DB.catDam : toi(DB.catDam, 0.08), k % 2 ? 0.22 : -0.22)
      }
    } },
  { ma: 'db-o-da', ten: 'Ô đáy đá', nhom: 'o-dat', rong: 6, nganSach: 60, khongNguoiMau: true,
    ve: (P, o) => {
      NEN(P, Y_DA, DB.da[1])
      for (let i = 0; i < 4; i++) TAM(P, rnd(o, 1.2, 2.0), rnd(o, 0.8, 1.3), rnd(o, -1.7, 1.7), Y_DA + E, rnd(o, -1.7, 1.7), i % 2 ? DB.da[2] : DB.da[0], rnd(o, 0, 3.1))
      for (let i = 0; i < 3; i++) TAM(P, rnd(o, 0.9, 1.5), 0.1, rnd(o, -1.8, 1.8), Y_DA + 2 * E, rnd(o, -2, 2), DB.daToi, rnd(o, 0, 3.1))
      for (let i = 0; i < 3; i++) HAT(P, rnd(o, 0.24, 0.4), rnd(o, -2.3, 2.3), Y_DA + 0.08, rnd(o, -2.3, 2.3), i ? DB.da[0] : DB.da[3], 1.2, 0.7, 1)
    } },
  { ma: 'db-o-co-bien', ten: 'Ô thảm cỏ biển', nhom: 'o-dat', rong: 6, nganSach: 60, khongNguoiMau: true,
    // bảy khóm cỏ biển ba lá, lá ngả cùng một chiều theo dòng nước
    ve: (P, o) => {
      NEN(P, Y_CO, DB.co[0])
      for (let i = 0; i < 2; i++) TAM(P, rnd(o, 1.6, 2.4), rnd(o, 1.0, 1.5), rnd(o, -1.5, 1.5), Y_CO + E, rnd(o, -1.5, 1.5), DB.co[3], rnd(o, 0, 3.1))
      for (let i = 0; i < 7; i++) {
        const x = rnd(o, -2.4, 1.9), z = rnd(o, -2.5, 2.4)
        for (let k = 0; k < 3; k++) { const dx = (k - 1) * 0.3, h = 0.75 + k * 0.22 + o.R() * 0.25; CO(P, [x + dx - 0.17, Y_CO, z + k * 0.06], [x + dx + 0.17, Y_CO, z + k * 0.06], [x + dx + 0.3 + k * 0.06, Y_CO + h, z + k * 0.06], DB.co[1 + (i + k) % 2]) }
      }
    } },
  { ma: 'db-o-mep-vuc', ten: 'Ô mép vực sâu', nhom: 'o-dat', rong: 6, nganSach: 60, khongNguoiMau: true, vuc: 'D',
    // nửa trên là đáy cát, nửa dưới là vực: sát mép là vách đá sáng rồi sẫm dần (nhìn từ phía vực thấy vách tụt xuống), ra xa tối hẳn; ba tảng đá gờ nằm trên mép
    ve: (P, o) => {
      BOX(P, O_DB, 0.2, 3, 0, Y_CAT - 0.1, -1.5, DB.cat); BOX(P, O_DB, 0.2, 3, 0, Y_VUC - 0.1, 1.5, DB.vuc[2])
      TAM(P, O_DB, 0.6, 0, Y_CAT + E, -0.3, DB.catDam)
      TAM(P, O_DB, 0.45, 0, Y_VUC + E, 0.225, DB.da[0]); TAM(P, O_DB, 0.55, 0, Y_VUC + E, 0.725, DB.daToi); TAM(P, O_DB, 0.75, 0, Y_VUC + E, 1.375, DB.vuc[1])
      for (let i = 0; i < 3; i++) HAT(P, rnd(o, 0.34, 0.5), -2 + i * 2 + rnd(o, -0.45, 0.45), Y_CAT + 0.04, -0.16, DB.da[1 + i % 2], 1.4, 0.6, 0.8)
    } },
  { ma: 'db-o-loi-vo-so', ten: 'Ô lối lát vỏ sò', nhom: 'o-dat', rong: 6, nganSach: 60, khongNguoiMau: true, noi: 'TP',
    // lối đi dọc trục x: sáu vỏ sò quạt lát so le, cái xoè lên cái xoè xuống, mỗi vỏ có mảng sẫm ở bản lề
    ve: (P) => {
      NEN(P, Y_CAT, DB.cat)
      TAM(P, O_DB, 2.3, 0, Y_CAT + E, 0, DB.catDam)
      for (let i = 0; i < 6; i++) {
        const s = i % 2 ? 1 : -1, x = -2.5 + i, z = s * 0.06, col = DB.vo[i % 3]
        QUAT(P, 0.98, x, Y_CAT + 2 * E, z, col, 4, s > 0 ? Math.PI : 0, 2.5); QUAT(P, 0.46, x, Y_CAT + 3 * E, z, toi(col, 0.16), 3, s > 0 ? Math.PI : 0, 2.5)
      }
    } },

  // ═════════ ĐỒ LẺ (16) ═════════
  { ma: 'db-ran-san-ho-thap', ten: 'Rạn san hô lớn: tháp đá', nhom: 'do-le', rong: 4,
    // ba tảng đá chồng thành tháp, san hô tai nấm bám quanh, chùm san hô sừng trên đỉnh
    ve: (P, o) => {
      const i = Math.floor(o.R() * 6), m1 = DB.sanHo[i], m2 = DB.sanHo[(i + 2) % 6], m3 = DB.sanHo[(i + 4) % 6]
      KHOI(P, 1.25, 0, 0.5, 0, DB.da[0], 1.15, 0.85, 1.0, 0.3, 0.4); KHOI(P, 0.9, 0.12, 1.55, -0.05, DB.da[1], 1, 1.15, 0.95, 0.5, 1.1); KHOI(P, 0.58, -0.05, 2.55, 0, DB.da[2], 1, 1.25, 0.9, 0.2, 2.0)
      for (const [x, y, z, r, k] of [[0.95, 0.95, 0.6, 0.62, 1], [-0.95, 1.45, 0.4, 0.52, 1], [0.6, 2.05, 0.5, 0.44, 1], [-0.5, 0.6, 1.0, 0.5, 0]]) {
        CYL(P, r, r * 0.45, 0.2, x, y, z, m1, 6); if (k) DIA(P, r * 0.7, x, y + 0.11, z, nhat(m1, 0.4), 6)
      }
      for (let k = 0; k < 3; k++) {
        const a = k * 2.1 + 0.5, b = [Math.cos(a) * 0.3, 3.55, Math.sin(a) * 0.25], c = [Math.cos(a) * 0.62, 3.95 + (k % 2) * 0.15, Math.sin(a) * 0.5]
        CANH(P, 0.11, 0.08, [Math.cos(a) * 0.1, 3.05, Math.sin(a) * 0.1], b, m2, 4); CANH(P, 0.08, 0.02, b, c, nhat(m2, 0.4), 4)
      }
      for (const [x, y, z] of [[0.75, 0.3, 1.0], [-1.25, 0.4, 0.5], [0.3, 1.45, 0.85]]) HAT(P, 0.16, x, y, z, m3, 1, 1.2, 1)
    } },
  { ma: 'db-ran-san-ho-nam', ten: 'Rạn san hô lớn: tầng nấm', nhom: 'do-le', rong: 4,
    // bốn tán san hô hình nấm cao thấp so le mọc từ một nền đá
    ve: (P, o) => {
      const i = Math.floor(o.R() * 6), mau = [DB.sanHo[i], DB.sanHo[(i + 1) % 6], DB.sanHo[(i + 3) % 6]]
      KHOI(P, 1.3, 0, 0.25, 0, DB.da[0], 1.3, 0.5, 1.0, 0.3, 0.5); KHOI(P, 0.6, 1.2, 0.2, 0.7, DB.da[1], 1.1, 0.7, 1, 0.4, 1.2)
      ;[[0.0, -0.25, 2.5, 0.78], [-1.0, 0.15, 1.6, 0.95], [1.0, 0.0, 1.25, 0.8], [0.1, 0.85, 0.85, 0.66]].forEach(([x, z, y, r], k) => {
        const m = mau[k % 3]
        CANH(P, 0.24, 0.16, [x * 0.55, 0.3, z * 0.55], [x, y - 0.28, z], toi(m, 0.25), 5)
        CYL(P, r, r * 0.3, 0.3, x, y - 0.15, z, m, 8); DIA(P, r * 0.6, x, y + 0.012, z, nhat(m, 0.45), 8)
      })
      HAT(P, 0.18, -0.6, 0.5, 0.9, mau[2], 1, 1.2, 1)
    } },
  { ma: 'db-ran-san-ho-quat', ten: 'Rạn san hô lớn: quạt', nhom: 'do-le', rong: 4,
    // hai tấm san hô quạt xẻ ngón lớn nhỏ dựng trên tảng đá, một ụ san hô tròn
    ve: (P, o) => {
      const i = Math.floor(o.R() * 6), m1 = DB.sanHo[i], m2 = DB.sanHo[(i + 3) % 6], m3 = DB.sanHo[(i + 4) % 6]
      KHOI(P, 1.1, -0.1, 0.35, -0.25, DB.da[1], 1.5, 0.6, 0.9, 0.3, 0.7); KHOI(P, 0.6, 1.3, 0.25, 0.45, DB.da[0], 1.1, 0.7, 1, 0.5, 0.3)
      quatSanHo(P, -0.4, 0.5, -0.25, 2.3, 0.15, m1); quatSanHo(P, 1.05, 0.4, 0.35, 1.45, -0.3, m2)
      BALL(P, 0.42, -1.3, 0.4, 0.6, m3, 1, 0.85, 1)
      for (const [x, y, z] of [[-1.3, 0.78, 0.6], [0.15, 0.55, 0.85], [1.75, 0.6, 0.55]]) HAT(P, 0.12, x, y, z, nhat(m3, 0.5))
    } },
  { ma: 'db-rung-tao', ten: 'Rừng tảo cao', nhom: 'do-le', rong: 4,
    // năm thân tảo bẹ cao quá đầu người, uốn lượn, lá mọc so le hai bên, ngọn có phao nổi
    ve: (P) => {
      KHOI(P, 0.5, -0.6, 0.1, 0.2, DB.da[0], 1.3, 0.5, 1, 0.3, 0.4); KHOI(P, 0.4, 0.8, 0.08, -0.2, DB.da[1], 1.2, 0.5, 1, 0.5, 1.0)
      ;[[-1.2, -0.3, 3.3], [-0.5, 0.4, 2.6], [0.1, -0.4, 3.7], [0.7, 0.3, 3.0], [1.3, -0.2, 2.4]].forEach(([x, z, h], i) => {
        const col = DB.tao[i % 3], lech = (i % 2 ? 1 : -1) * 0.22, n = 5
        const pts = Array.from({ length: n + 1 }, (_, k) => [x + Math.sin(k * 1.25 + i) * 0.2 + lech * k / n, h * k / n, z])
        DAI(P, pts, [0.3, 0.3, 0.28, 0.26, 0.22, 0.08], col, [1, 0])
        for (let k = 1; k < n; k++) { const s = (k + i) % 2 ? 1 : -1, p = pts[k]; CO(P, [p[0], p[1] - 0.14, z + 0.03], [p[0], p[1] + 0.22, z + 0.03], [p[0] + s * 0.58, p[1] + 0.44, z + 0.03], DB.tao[(i + 1) % 3]) }
        HAT(P, 0.1, pts[n][0], h, z, DB.tao[3])
      })
    } },
  { ma: 'db-hai-quy', ten: 'Hải quỳ', nhom: 'do-le', rong: 3,
    // thân trụ loe, hai vòng xúc tu xoè ra, đầu xúc tu vòng ngoài có hạt sáng
    ve: (P, o) => {
      const than = o.pick(['#ff8fab', '#ff7b54', '#a78bfa']), tua = nhat(than, 0.4)
      KHOI(P, 0.6, 0.95, 0.12, -0.35, DB.da[1], 1.2, 0.6, 1, 0.4, 0.8)
      CUM(P, (Q) => {
        CYL(Q, 0.56, 0.46, 0.64, 0, 0.32, 0, than, 8); DIA(Q, 0.5, 0, 0.645, 0, toi(than, 0.3), 8)
        for (let i = 0; i < 10; i++) {
          const a = i / 10 * TAU, c = Math.cos(a), s = Math.sin(a), d = [c * 0.9, 1.0 + (i % 2) * 0.16, s * 0.9]
          GAI(Q, [c * 0.42, 0.58, s * 0.42], d, 0.13, tua, 3); HAT(Q, 0.085, d[0], d[1], d[2], DB.ngocSang)
        }
        for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.5, c = Math.cos(a), s = Math.sin(a); GAI(Q, [c * 0.2, 0.58, s * 0.2], [c * 0.36, 1.32, s * 0.36], 0.12, tua, 3) }
      }, 0, 0, 0, 0, 0, 0, 1.3)
    } },
  { ma: 'db-vo-so-ngoc', ten: 'Vỏ sò khổng lồ mở có ngọc', nhom: 'do-le', rong: 4,
    // sò tai tượng ngồi bản lề xuống đáy, hai mảnh vỏ gân sâu mép lượn mở hình chữ V: mảnh trước thấp, mảnh sau cao; viên ngọc to nằm trên lớp thịt mềm giữa hai mảnh
    ve: (P, o) => {
      const k = Math.floor(o.R() * 3), vo = ['#f7b6d2', '#c6b0f2', '#8fd6c8'][k], vo2 = nhat(vo, 0.5), thit = ['#2fb8a8', '#ff7b54', '#7a6ff0'][k]
      VO_SO(P, 1.55, 0, 0.1, -0.2, vo, vo2, DB.xaCu, 0.6, Math.PI, 5, 1.2, 0.2, 0.2)
      VO_SO(P, 1.15, 0, 0.1, 0.2, vo, vo2, DB.xaCu, 0.32, 0, 5, 1.2, 0.2, 0.2)
      BALL(P, 0.75, 0, 0.62, 0.05, thit, 1.25, 0.42, 0.62)
      for (let i = 0; i < 4; i++) HAT(P, 0.1, -0.6 + i * 0.4, 0.9 - Math.abs(i - 1.5) * 0.06, 0.2, nhat(thit, 0.55))
      BALL(P, 0.36, 0, 1.08, -0.02, DB.ngoc); HAT(P, 0.09, -0.13, 1.28, 0.18, DB.ngocSang)
      HAT(P, 0.3, -1.1, 0.1, 0.5, DB.da[1], 1.2, 0.7, 1); HAT(P, 0.24, 1.15, 0.08, 0.35, DB.da[2], 1.2, 0.7, 1)
    } },
  { ma: 'db-cot-bong-bong', ten: 'Cột bong bóng', nhom: 'do-le', rong: 3,
    // miệng lỗ phun có gờ đá, bong bóng nổi lên thành cột: nhỏ ở dưới, to dần lên trên
    ve: (P) => {
      VANH(P, 0.66, 0.36, 0.2, 0, 0, 0, DB.da[0], 6); DIA(P, 0.36, 0, 0.1, 0, DB.daToi, 6); HAT(P, 0.24, 0.72, 0.1, 0.35, DB.da[2], 1.2, 0.8, 1)
      ;[[0.08, 0.35], [0.1, 0.58], [0.09, 0.82], [0.13, 1.05], [0.12, 1.35], [0.17, 1.62], [0.2, 2.0], [0.16, 2.32], [0.26, 2.66], [0.3, 3.2], [0.2, 3.66]].forEach(([r, y], i) => {
        bongBong(P, r, Math.sin(i * 1.9) * (0.06 + y * 0.09), y, Math.cos(i * 2.3) * (0.05 + y * 0.06), r >= 0.2)
      })
    } },
  { ma: 'db-ruong-chim', ten: 'Rương chìm', nhom: 'do-le', rong: 4,
    // rương gỗ đai sắt nằm nghiêng, lún một góc xuống cát, nắp vòm mở ngả ra sau, vàng đầy miệng, san hô và hà bám
    ve: (P, o) => {
      KHOI(P, 1.2, 0, 0, 0.1, DB.catSang, 1.3, 0.25, 1.0, 0.3, 0.5)
      CUM(P, (Q) => {
        BOX(Q, 1.5, 0.75, 0.95, 0, 0.375, 0, DB.go[1])
        for (const x of [-0.5, 0.5]) BOX(Q, 0.14, 0.79, 0.99, x, 0.375, 0, DB.sat[1])
        BOX(Q, 0.24, 0.28, 0.06, 0, 0.56, 0.5, MAU.vang)
        CUM(Q, (N) => { NUA_TRU(N, 1.5, 0.475, 0, 0, 0.475, DB.go[0], 4, 0.8); for (const x of [-0.5, 0.5]) NUA_TRU(N, 0.14, 0.5, x, 0, 0.475, DB.sat[1], 4, 0.8) }, 0, 0.75, -0.475, 0, -1.9)
        BALL(Q, 0.55, 0, 0.72, 0, MAU.vang, 1.2, 0.42, 0.75)
        for (const [x, y, z] of [[-0.4, 0.92, 0.1], [0.3, 0.95, -0.1], [0.05, 0.98, 0.2]]) HAT(Q, 0.13, x, y, z, '#ffe27a', 1, 0.5, 1)
        HAT(Q, 0.11, 0.45, 0.93, 0.2, '#ff6b8b'); HAT(Q, 0.1, -0.15, 0.97, -0.15, '#5fc4c0')
        const sh = o.pick(DB.sanHo)
        for (const [x, z, h] of [[0.72, 0.4, 0.5], [0.6, 0.48, 0.36], [0.76, 0.3, 0.3]]) GAI(Q, [x, 0.7, z], [x + 0.08, 0.7 + h, z + 0.05], 0.08, sh, 3)
        HAT(Q, 0.1, -0.76, 0.5, 0.3, DB.vo[3], 0.6, 1, 1); HAT(Q, 0.08, -0.76, 0.28, -0.1, DB.vo[3], 0.6, 1, 1)
      }, 0, 0.1, 0, 0.35, 0, 0.2)
      CO(P, [-1.0, 0.1, 0.5], [-0.8, 0.1, 0.55], [-1.05, 0.75, 0.6], DB.tao[1]); CO(P, [-0.85, 0.1, 0.62], [-0.65, 0.1, 0.6], [-0.6, 0.6, 0.7], DB.tao[2])
      bongBong(P, 0.1, 0.2, 1.75, 0.1); bongBong(P, 0.07, 0.05, 1.5, 0.2)
    } },
  { ma: 'db-mo-neo', ten: 'Mỏ neo cũ', nhom: 'do-le', rong: 4,
    // mỏ neo sắt cắm nghiêng xuống cát: vòng khuyên trên đầu, thanh ngang, hai càng có lưỡi; mảng gỉ, hà bám, khúc xích rơi bên cạnh
    ve: (P) => {
      KHOI(P, 0.9, 0.3, 0, 0.1, DB.catSang, 1.3, 0.2, 1.0, 0.3, 0.5)
      CUM(P, (Q) => {
        const S = DB.sat[0], S2 = DB.sat[2]
        BOX(Q, 0.22, 2.1, 0.22, 0, 1.25, 0, S); BOX(Q, 0.23, 0.32, 0.23, 0, 1.6, 0, DB.gi)
        VONG(Q, 0.25, 0.08, 0, 2.52, 0, S2, 6)
        BOX(Q, 1.3, 0.17, 0.17, 0, 2.05, 0, S2); for (const s of [-1, 1]) HAT(Q, 0.15, s * 0.68, 2.05, 0, S2)
        for (const s of [-1, 1]) {
          THANH(Q, [0, 0.22, 0], [s * 0.62, 0.42, 0], 0.22, S); THANH(Q, [s * 0.56, 0.38, 0], [s * 0.98, 0.95, 0], 0.2, S)
          DUN(Q, [[0, 0.34], [-0.3, -0.22], [0.3, -0.22]], 0.14, s * 1.0, 1.02, 0, S2)
        }
        HAT(Q, 0.22, 0, 0.18, 0, S2)
        HAT(Q, 0.1, 0.1, 1.3, 0.13, DB.vo[3]); HAT(Q, 0.08, -0.08, 0.9, 0.13, DB.vo[3])
      }, 0.1, -0.12, 0, 0.3, 0, -0.4)
      for (let i = 0; i < 4; i++) HOPX(P, 0.32, 0.11, 0.2, -0.9 - i * 0.3, 0.12 + (i % 2) * 0.03, 0.55 + i * 0.12, DB.sat[1 + (i % 2)], 0, 0, 0.4 + (i % 2) * 1.2)
    } },
  { ma: 'db-binh-gom', ten: 'Bình gốm cổ', nhom: 'do-le', rong: 3,
    // một bình hai quai đứng nghiêng lún trong cát, một bình vỡ nằm lăn, hai mảnh gốm
    ve: (P) => {
      KHOI(P, 0.9, 0.1, 0, 0.1, DB.catSang, 1.3, 0.2, 1.0, 0.3, 0.5)
      CUM(P, (Q) => {
        TIEN(Q, [[0, 0], [0.12, 0], [0.22, 0.15], [0.44, 0.6], [0.46, 0.9]], 0, 0, 0, DB.gom[0], 8)
        TIEN(Q, [[0.46, 0.9], [0.3, 1.16], [0.16, 1.3], [0.16, 1.42], [0.25, 1.5]], 0, 0, 0, DB.gom[1], 8)
        DIA(Q, 0.22, 0, 1.47, 0, DB.gom[3], 8)
        for (const s of [-1, 1]) { THANH(Q, [s * 0.17, 1.38, 0], [s * 0.44, 1.3, 0], 0.09, DB.gom[1], 3); THANH(Q, [s * 0.44, 1.3, 0], [s * 0.42, 0.98, 0], 0.09, DB.gom[1], 3) }
      }, -0.35, -0.1, -0.1, 0.3, 0, 0.22)
      CUM(P, (Q) => { TIEN(Q, [[0, 0], [0.3, 0.1], [0.4, 0.45], [0.3, 0.75], [0.2, 0.85]], 0, 0, 0, DB.gom[2], 6); DIA(Q, 0.2, 0, 0.8, 0, DB.gom[3], 6) }, 0.95, 0.36, 0.3, -0.5, 0, -1.4)
      HAT(P, 0.16, 0.45, 0.12, 0.75, DB.gom[0], 1.2, 0.4, 0.8); HAT(P, 0.12, -0.2, 0.1, 0.8, DB.gom[2], 1, 0.4, 1.2)
    } },
  { ma: 'db-den-sua', ten: 'Đèn lồng sứa', nhom: 'do-le', rong: 3,
    // cột san hô uốn cong vươn tay ra, treo một đèn hình sứa: chuông sáng, lõi đèn vàng, tua dài ngắn
    ve: (P, o) => {
      const mau = o.pick(['#b8fff0', '#ffd0e8', '#e3c9ff']), cot = DB.sanHo[5]
      KHOI(P, 0.5, 0, 0.1, 0, DB.da[1], 1.2, 0.55, 1.1, 0.4, 0.3)
      CANH(P, 0.17, 0.13, [0, 0.15, 0], [-0.12, 1.3, 0], cot, 5); CANH(P, 0.13, 0.1, [-0.12, 1.3, 0], [0.05, 2.3, 0], cot, 5)
      CANH(P, 0.1, 0.08, [0.05, 2.3, 0], [0.5, 2.78, 0.1], cot, 5); CANH(P, 0.08, 0.06, [0.5, 2.78, 0.1], [0.95, 2.62, 0.2], cot, 5)
      HAT(P, 0.1, 0.95, 2.62, 0.2, nhat(cot, 0.4))
      GAI(P, [-0.08, 0.8, 0], [-0.5, 1.15, 0.05], 0.07, cot, 3); GAI(P, [0, 1.7, 0], [0.34, 2.0, -0.05], 0.06, cot, 3)
      BOX(P, 0.05, 0.3, 0.05, 0.95, 2.45, 0.2, DB.sat[1])
      TIEN(P, [[0, 1.78], [0.36, 1.8], [0.46, 1.9], [0.42, 2.1], [0.25, 2.26], [0, 2.32]], 0.95, 0, 0.2, mau, 8)
      BALL(P, 0.2, 0.95, 1.8, 0.2, MAU.denVang)
      for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.3, L = i % 2 ? 0.8 : 0.52, x = 0.95 + Math.cos(a) * 0.3, z = 0.2 + Math.sin(a) * 0.3; THANH(P, [x, 1.82, z], [x + Math.cos(a) * 0.08, 1.82 - L, z + Math.sin(a) * 0.08], 0.08, toi(mau, 0.18)) }
    } },
  { ma: 'db-ghe-vo-so', ten: 'Ghế vỏ sò', nhom: 'do-le', rong: 3, ngoi: [[-0.45, 0.58, 0.25], [0.45, 0.58, 0.25]],
    // ghế hai chỗ: lưng tựa là một mảnh vỏ sò quạt dựng hơi ngả, mặt ghế nửa tròn có đệm, ba chân san hô
    ve: (P, o) => {
      const k = Math.floor(o.R() * 3), vo = ['#f7b6d2', '#c6b0f2', '#8fd6c8'][k], dem = ['#5fc4c0', '#ffb703', '#ff8fab'][k]
      VO_SO(P, 1.25, 0, 0.36, -0.42, vo, nhat(vo, 0.5), DB.xaCu, 0.2, Math.PI, 5, 1.15, 0.1, 0.16)
      { const g = new THREE.CylinderGeometry(1.08, 0.92, 0.22, 8); g.scale(1, 1, 0.56); g.translate(0, 0.36, 0.14); THEM(P, g, nhat(vo, 0.25)) }
      BALL(P, 0.6, 0, 0.47, 0.16, dem, 1.5, 0.2, 0.72)
      for (const [x, z] of [[-0.72, 0.3], [0.72, 0.3], [0, -0.2]]) CYL(P, 0.13, 0.2, 0.26, x, 0.13, z, DB.sanHo[1], 5)
      for (const s of [-1, 1]) HAT(P, 0.14, s * 1.02, 0.6, 0.0, DB.ngoc)
    } },
  { ma: 'db-bien-oc', ten: 'Biển chỉ đường bằng vỏ ốc', nhom: 'do-le', rong: 3,
    // cọc gỗ dựng trên đá, ba vỏ ốc xoắn bốn nấc gắn ở ba tầng, đỉnh nhọn mỗi con chỉ một hướng
    ve: (P, o) => {
      const i = Math.floor(o.R() * 6)
      KHOI(P, 0.5, 0, 0.12, 0, DB.da[0], 1.2, 0.6, 1.1, 0.3, 0.6); HAT(P, 0.22, 0.55, 0.1, 0.3, DB.da[2], 1.2, 0.7, 1)
      CANH(P, 0.14, 0.1, [0, 0.2, 0], [0.04, 2.95, 0], DB.go[1], 5, true)
      const oc = (y, huong, mau) => CUM(P, (Q) => {
        const nh = nhat(mau, 0.45)
        CANH(Q, 0.4, 0.32, [0.06, 0, 0], [0.42, 0, 0], mau, 6, true); CANH(Q, 0.29, 0.22, [0.38, 0, 0], [0.72, 0, 0], nh, 6)
        CANH(Q, 0.19, 0.13, [0.68, 0, 0], [1.0, 0, 0], mau, 6); CANH(Q, 0.1, 0, [0.96, 0, 0], [1.35, 0, 0], nh, 6)
        HAT(Q, 0.26, 0.04, -0.08, 0.2, DB.vo[0], 0.5, 1, 1)
      }, 0.03, y, 0, huong)
      oc(2.5, 0, DB.sanHo[i]); oc(1.8, Math.PI, DB.sanHo[(i + 2) % 6]); oc(1.1, -0.9, DB.sanHo[(i + 4) % 6])
      HAT(P, 0.15, 0.04, 3.05, 0, DB.ngoc)
    } },
  { ma: 'db-bot-bien', ten: 'Cụm bọt biển', nhom: 'do-le', rong: 3,
    // một bọt biển thùng to rỗng lòng, bốn ống bọt biển cao thấp, một bọt biển tròn có lỗ
    ve: (P, o) => {
      const thung = o.pick(['#b48be0', '#e07aa8', '#5fb7d6']), ong = o.pick(['#ffd23f', '#ffb04a']), tron = '#ff7b54'
      KHOI(P, 0.55, 0.9, 0.1, -0.3, DB.da[0], 1.3, 0.5, 1, 0.4, 0.9)
      TIEN(P, [[0.3, 0], [0.54, 0.3], [0.62, 0.78], [0.52, 1.08], [0.4, 1.12], [0.32, 0.84]], -0.35, 0, -0.1, thung, 8); DIA(P, 0.33, -0.35, 0.86, -0.1, toi(thung, 0.5), 8)
      for (const [x, z, h, r] of [[0.6, 0.1, 1.5, 0.2], [0.95, 0.35, 1.05, 0.18], [0.4, 0.5, 0.8, 0.17], [1.0, -0.15, 0.7, 0.16]]) { COT(P, r * 0.75, h, x, 0, z, ong, 6, r); DIA(P, r * 0.72, x, h - 0.05, z, toi(ong, 0.55), 6) }
      BALL(P, 0.36, -0.55, 0.3, 0.75, tron, 1, 0.85, 1)
      for (const [x, y, z] of [[-0.6, 0.6, 0.8], [-0.38, 0.4, 1.02], [-0.78, 0.36, 0.96]]) HAT(P, 0.07, x, y, z, toi(tron, 0.5))
    } },
  { ma: 'db-mieng-phun', ten: 'Miệng phun nước ấm', nhom: 'do-le', rong: 4,
    // ba ống khói đá sẫm cao thấp, miệng rực màu nóng, luồng nước ấm cuộn lên; hai con giun ống đầu đỏ bám dưới chân
    ve: (P) => {
      KHOI(P, 1.2, 0, 0.2, 0, DB.daToi, 1.3, 0.45, 1.0, 0.3, 0.5); KHOI(P, 0.6, -1.15, 0.15, 0.5, DB.da[0], 1.1, 0.6, 1, 0.5, 1.1)
      ;[[0, -0.1, 2.0, 0.55, 0.26], [0.85, 0.3, 1.25, 0.42, 0.2], [-0.7, 0.35, 0.9, 0.36, 0.18]].forEach(([x, z, h, r0, r1], i) => {
        CANH(P, r0, r1, [x, 0.2, z], [x, h, z], DB.da[i % 2], 6); CANH(P, r1, r1 + 0.08, [x, h - 0.02, z], [x, h + 0.12, z], DB.am[0], 6); DIA(P, r1 + 0.06, x, h + 0.08, z, DB.am[1], 6)
      })
      BALL(P, 0.26, 0.03, 2.5, -0.1, DB.am[2]); BALL(P, 0.32, 0.12, 3.05, -0.05, DB.am[2]); HAT(P, 0.2, -0.02, 3.55, -0.1, DB.am[2])
      HAT(P, 0.18, 0.88, 1.68, 0.3, DB.am[2]); HAT(P, 0.14, -0.7, 1.28, 0.35, DB.am[2])
      HAT(P, 0.2, 0.45, 0.42, 0.85, DB.am[1], 1.3, 0.5, 1); HAT(P, 0.16, -0.3, 0.5, 0.7, DB.am[0], 1.3, 0.5, 1)
      for (const [x, z, h] of [[1.35, 0.75, 0.6], [1.55, 0.5, 0.45]]) { COT(P, 0.07, h, x, 0, z, MAU.kem, 4); HAT(P, 0.1, x, h + 0.05, z, '#e5484d', 1, 1.3, 1) }
    } },
  { ma: 'db-cau-san-ho', ten: 'Cầu san hô', nhom: 'do-le', rong: 6,
    // cầu vòm một nhịp bằng san hô: thân cầu cong, hai hàng nhánh san hô làm lan can, chân cầu tì lên đá
    ve: (P, o) => {
      const mau = o.pick(['#ff8fab', '#ff7b54', '#a78bfa']), than = nhat(mau, 0.55), N = 6, ngoai = [], trong = []
      const yMat = (x) => 0.25 + Math.sin((x + 2.4) / 4.8 * Math.PI) * 1.0
      for (let k = 0; k <= N; k++) { const x = -2.4 + 4.8 * k / N; ngoai.push([x, yMat(x)]) }
      for (let k = N; k >= 0; k--) { const t = k / N; trong.push([-1.75 + 3.5 * t, Math.sin(t * Math.PI) * 0.72]) }
      DUN(P, [[-2.4, 0], ...ngoai, [2.4, 0], ...trong], 1.4, 0, 0, 0, than)
      for (const s of [-1, 1]) {
        const dinh = [-1.9, -0.95, 0, 0.95, 1.9].map((x) => [x, yMat(x) + 0.55, s * 0.62])
        dinh.forEach((d, k) => { CANH(P, 0.08, 0.05, [d[0], d[1] - 0.6, d[2]], d, mau, 4); if (k) THANH(P, dinh[k - 1], d, 0.07, mau, 3) })
      }
      KHOI(P, 0.5, -2.5, 0.1, 0.5, DB.da[0], 1, 0.6, 1.2, 0.3, 0.5); KHOI(P, 0.5, 2.5, 0.1, -0.4, DB.da[1], 1, 0.6, 1.2, 0.5, 1.2)
      HAT(P, 0.14, -2.45, 0.42, 0.6, DB.vo[1]); HAT(P, 0.14, 2.45, 0.42, -0.5, DB.vo[2])
    } },

  // ═════════ CÔNG TRÌNH (8) ═════════
  { ma: 'db-cung-dien-vo-so', ten: 'Cung điện vỏ sò', nhom: 'cong-trinh', rong: 10, sau: 10, nganSach: 1200,
    chan: [[-4.5, 4.5, -3.6, 1.9]], diem: [{ x: 0, z: 3.2, nhan: 'Vào cung điện' }],
    ve: (P, o) => cungDien(P, o) },
  { ma: 'db-vom-kinh', ten: 'Vòm kính dưới biển', nhom: 'cong-trinh', rong: 10, sau: 10, nganSach: 1200,
    chan: [[-4.98, 4.98, -4.6, 3.0], [-1.15, 1.15, 3.0, 4.05], [-3.1, -1.9, 3.2, 3.8]], diem: [{ x: 0, z: 4.6, nhan: 'Vào vòm kính' }],
    ve: (P, o) => vomKinh(P, o) },
  { ma: 'db-tram-lan', ten: 'Trạm lặn có ống nối', nhom: 'cong-trinh', rong: 12, sau: 8, nganSach: 1200,
    chan: [[-4.9, -0.7, -2.6, 1.6], [-0.8, 1.8, -1.2, 0.3], [1.7, 4.3, -2.5, 1.75], [3.3, 5.3, 2.4, 3.1], [-5.3, -4.7, 2.5, 3.1]],
    diem: [{ x: -2.8, z: 3.5, nhan: 'Vào trạm lặn' }, { x: 2.4, z: 2.75, nhan: 'Lấy bình khí' }],
    ve: (P, o) => tramLan(P, o) },
  { ma: 'db-xac-tau-lon', ten: 'Xác tàu lớn', nhom: 'cong-trinh', rong: 15, sau: 8, nganSach: 1200,
    // lối vào khoang là khe giữa hai nửa tàu (|x| < 1,1): không nằm trong hộp cản nào
    chan: [[-6.6, -1.1, -1.9, 1.9], [1.1, 6.6, -1.9, 1.9]], diem: [{ x: 0, z: 0.3, nhan: 'Vào khoang tàu' }, { x: 0, z: 3.3, nhan: 'Xem xác tàu' }],
    ve: (P, o) => xacTau(P, o) },
  { ma: 'db-hang-da', ten: 'Hang đá ngầm', nhom: 'cong-trinh', rong: 9, sau: 8, nganSach: 1200,
    // cửa hang là hốc giữa hai vai đá (|x| < 1,1, z > 0,6): không nằm trong hộp cản nào
    chan: [[-4.5, -1.1, -3.7, 2.9], [1.1, 4.5, -3.7, 2.9], [-1.1, 1.1, -3.7, 0.6]], diem: [{ x: 0, z: 1.7, nhan: 'Vào hang' }, { x: 0, z: 3.7, nhan: 'Trước cửa hang' }],
    ve: (P, o) => hangDa(P, o) },
  { ma: 'db-cong-san-ho', ten: 'Cổng san hô', nhom: 'cong-trinh', rong: 10, sau: 4, nganSach: 1200,
    chan: [[-4.5, -1.9, -1.0, 1.0], [1.9, 4.5, -1.0, 1.0]], diem: [{ x: 0, z: 0, nhan: 'Qua cổng' }],
    ve: (P, o) => congSanHo(P, o) },
  { ma: 'db-dai-phun-bong-bong', ten: 'Đài phun bong bóng', nhom: 'cong-trinh', rong: 8, sau: 8, nganSach: 1200,
    chan: [[-3.4, 3.4, -3.4, 3.4]], diem: [{ x: 0, z: 3.75, nhan: 'Xem đài phun' }],
    ve: (P, o) => daiPhun(P, o) },
  { ma: 'db-tau-ngam', ten: 'Tàu ngầm đỗ', nhom: 'cong-trinh', rong: 11, sau: 6, nganSach: 1200,
    chan: [[-5.0, 4.0, -1.8, 1.8], [-0.4, 0.8, 1.8, 2.4]], diem: [{ x: 0.2, z: 2.75, nhan: 'Lên tàu ngầm' }],
    ve: (P, o) => tauNgam(P, o) },

  // ═════════ GHÉP THỬ (1) ═════════
  { ma: 'db-ghep-goc-day-bien', ten: 'Ghép thử: một góc đáy biển', nhom: 'ghep', rong: 30, khongNganSach: true, khongNguoiMau: true,
    // 5 × 5 ô đáy biển: cột bên phải là mép vực (ô xoay cho vực quay ra ngoài), lối vỏ sò chạy ngang từ cổng san hô tới mép vực;
    // cung điện và tàu ngầm ở phía sau, đài phun ở phía trước; thú biển và cá của thu.js bơi ở nhiều tầng nước
    ve: (P, o) => {
      ;[
        ['da', 'da', 'cat-gon', 'cat'],
        ['da', 'cat', 'cat', 'cat-gon'],
        ['loi-vo-so', 'loi-vo-so', 'loi-vo-so', 'loi-vo-so'],
        ['co-bien', 'cat-gon', 'cat', 'cat'],
        ['co-bien', 'co-bien', 'cat-gon', 'da'],
      ].forEach((hang, j) => {
        hang.forEach((ma, i) => datDB(P, o, 'o-' + ma, (i - 2) * O_DB, (j - 2) * O_DB))
        datDB(P, o, 'o-mep-vuc', 2 * O_DB, (j - 2) * O_DB, Math.PI / 2)
      })
      for (const [ma, x, z, ry = 0] of [
        ['cung-dien-vo-so', -6, -7], ['tau-ngam', 4.5, -8], ['cong-san-ho', -12.5, 0, Math.PI / 2], ['dai-phun-bong-bong', 0, 7.2],
        ['ran-san-ho-thap', -12, 8, 0.3], ['ran-san-ho-nam', -8, 11.6, -0.2], ['ran-san-ho-quat', -13, 12.6, 0.5],
        ['rung-tao', -10, 5.6], ['rung-tao', -5, 12.8, 1.0], ['hai-quy', -6.5, 6.5], ['hai-quy', 7, 11.2, 0.8],
        ['vo-so-ngoc', 6.6, 5.2, -0.4], ['cot-bong-bong', 9.8, 8.6], ['cot-bong-bong', -13.6, -13.2], ['ruong-chim', 8.6, 12.6, -0.6],
        ['mo-neo', 10, -3.6, 0.5], ['binh-gom', 4.6, 12.6, 0.3], ['den-sua', -8, 2.3], ['den-sua', 6, 2.3], ['den-sua', 8.6, -2.3],
        ['ghe-vo-so', 6.3, 8.2, -Math.PI / 2], ['bien-oc', -10.4, 2.5], ['bot-bien', -2, 12.8], ['bot-bien', 10.2, 4.4, 1.2],
        ['mieng-phun', 9.6, -12.6], ['mieng-phun', -13.4, -9.2, 0.7], ['cau-san-ho', 1.2, 13.2],
      ]) datDB(P, o, ma, x, z, ry, Y_CAT)
      for (const [ma, x, z, ry = 0, y = Y_CAT] of [
        ['thu-rua-bien', -7, 4.6, 1.9, 2.8], ['thu-ca-heo', 5, -2.4, -1.2, 4.6], ['thu-ca-voi-con', 12.6, -9, -0.5, 3.6], ['thu-hai-cau', -12.6, 3.6, 1.5, 4.2],
        ['thu-ca-ngua', -10.9, 6.6, 0.8, 1.3], ['thu-muc', 10.6, 10.6, -2.2, 2.4], ['thu-ca-he', -6.1, 7.4, 2.0, 1.0],
        ['thu-tom-hum', -13.3, -5.4, 0.9], ['thu-oc-muon-hon', 3.4, 11.4, 0.4],
        ['ca-map-con', 13.2, 3, Math.PI, 2.2], ['ca-duoi', 8, -3.6, -1.9, 3.8], ['ca-sua', -3.4, -1.6, 0, 3.6], ['ca-sua', 11.6, 7.6, 0.5, 3.0],
        ['ca-den-long', 13.6, -3, -1.6, 1.0], ['ca-noc', 3.2, 4.2, 0.6, 1.8], ['ca-mat-trang', -13, 9.6, 0.6, 4.0], ['ca-pha-le', 5.6, 3.4, -0.8, 1.5], ['ca-kiem', 9, 13, -Math.PI / 2, 3.2],
        ['ca-ngu', -4, 1, Math.PI / 2, 4.4], ['ca-ngu', -2.9, 0.1, Math.PI / 2, 4.8], ['ca-ngu', -2.4, 1.5, Math.PI / 2, 4.1],
        ['ca-cua-bien', 4.8, 5.4, 0.5], ['ca-sao-bien', -13.4, -12, 0.3], ['ca-bon', 10, 6.2, 1.1],
      ]) datThu(P, o, ma, x, z, ry, y)
    } },
]

// đặt một món của file này (mã bỏ đầu 'db-') hoặc một con của thu.js (mã đủ) vào mục ghép; món không còn trong kho thì bỏ qua
function datDB(P, o, ma, x, z, ry = 0, y = 0) { const m = DANH_MUC.find((t) => t.ma === 'db-' + ma); if (m) datMon(P, m, x, z, o, ry, 1, y) }
function datThu(P, o, ma, x, z, ry = 0, y = 0) { const m = THU.find((t) => t.ma === ma); if (m) datMon(P, m, x, z, o, ry, 1, y) }
