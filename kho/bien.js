// KHO HÌNH — MẢNG BIỂN VÀ BÃI BIỂN. Luật: PHONG-CACH.md. 4 nhóm: bai-bien (đồ bãi biển) · cong-trinh-bien · thien-nhien · o-bien (ô ghép), thêm 1 mục ghép thử.
// Chưa có gì của file này được ../main.js nhập.
// Món đặt ở gốc toạ độ, đáy ở y = 0, MẶT TRƯỚC hướng +z (hướng ra biển là −z nếu món có hướng).
// Ô BIỂN (nhom 'o-bien'): mảnh ghép vuông cạnh 6 như ô đất của dat.js (cùng quy ước: tâm ở gốc, mặt trên y ≈ 0 — cát 0,08 · nước 0,02 —, ghép khít mép).
//   Món đặt trên ô cát thì nâng lên 0,08 (xem mục ghép thử); món của biển (đá ngầm, cọc hàu, san hô, đảo, vòm đá) đặt ở y = 0 trên ô nước.
// Công trình lớn (hải đăng, cầu tàu…) ghi `nganSach: 800`, ô biển ghi `nganSach: 60`; món thường theo NGAN_SACH.
// Mọi biển, bảng để TRỐNG phần chữ (mặt kem). Phần "màu của em / của lớp" lấy `o.mau`, không truyền thì rút trong MAU.tuoi.
// CẦN THÊM Ở LÕI (đang viết tạm ở khối HÀM TẠM, phần lớn trùng với cay.js, dat.js, cong-trinh.js): CANH trụ nối hai điểm · THANH thanh vuông nối hai điểm
//   · HOPX hộp xoay tự do · NON nón · HAT khối 8 mặt · KHOI / DA8 khối đá cắt phẳng đáy · DAI dải mỏng hai mặt · CO / TU tam giác, tứ giác hai mặt
//   · DIA đĩa phẳng · TAM tấm phẳng · DA_GIAC đa giác phẳng · CHOP khối đùn thu đỉnh · VONG vòng xuyến · VONG_SOC vòng xuyến sọc màu · BONG bóng múi màu
//   · VAN tấm elip đứng · VOM vòm nửa cầu · MANG khối bẹp áp theo một hướng · DUN hình phẳng đùn dày · NAP_VOM nắp vòm có bản lề · VO_QUAT vỏ sò quạt có gân
//   · CUM (như datMon nhưng nhận hàm vẽ và xoay được mọi trục, đặt được độ cao y) · tron (pha hai màu).
// CẦN THÊM Ở LÕI: datMon chưa có tham số y — món đặt trên ô cát (cao 0,08) phải tự nâng, xem datO ở cuối file.
import * as THREE from 'three'
import { BOX, CYL, BALL, HIP, GABLE, THEM, datMon, MAU } from './loi.js'

// ───────────── HÀM TẠM (chờ đưa vào lõi) ─────────────
const V = (a) => new THREE.Vector3(a[0], a[1], a[2])
const TRUC_Y = new THREE.Vector3(0, 1, 0), TAU = Math.PI * 2
const dai = (a, b) => V(a).distanceTo(V(b))
// xoay một hình đang dọc trục y cho nằm dọc a → b rồi đặt vào trung điểm
const huong = (g, a, b) => {
  const A = V(a), B = V(b); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(TRUC_Y, B.clone().sub(A).normalize()))
  g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); return g
}
// trụ / nón nối a → b: bán kính r0 ở a, r1 ở b. Mặc định HỞ hai đầu (2 × seg tam giác), kin = có nắp (4 × seg)
const CANH = (P, r0, r1, a, b, col, seg = 5, kin = false) => THEM(P, huong(new THREE.CylinderGeometry(r1, r0, dai(a, b), seg, 1, !kin), a, b), col)
// thanh hộp nối a → b, tiết diện t × t2 — 12 tam giác
const THANH = (P, a, b, t, col, t2 = t) => THEM(P, huong(new THREE.BoxGeometry(t, dai(a, b), t2), a, b), col)
// hộp xoay tự do: quanh x (rx) rồi z (rz) rồi trục đứng (ry); (x, y, z) là tâm — 12 tam giác
const HOPX = (P, w, h, d, x, y, z, col, rx = 0, rz = 0, ry = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col) }
// nón đứng, y = đáy
const NON = (P, r, h, x, y, z, col, seg = 6, kin = false) => CANH(P, r, 0, [x, y, z], [x, y + h, z], col, seg, kin)
// khối 8 mặt — 8 tam giác
const HAT = (P, r, x, y, z, col, sx = 1, sy = 1, sz = 1, ry = 0) => { const g = new THREE.OctahedronGeometry(r, 0); g.scale(sx, sy, sz); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col) }
const catDay = (g, y0) => { const a = g.attributes.position.array; for (let i = 1; i < a.length; i += 3) if (a[i] < y0) a[i] = y0; g.computeVertexNormals(); return g }
const khoiDa = (g, P, x, y, z, col, sx, sy, sz, rx, ry, y0) => { if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); g.scale(sx, sy, sz); g.translate(x, y, z); THEM(P, catDay(g, y0), col) }
// khối đá: cầu 20 mặt (KHOI, 20 tam giác) hoặc khối 8 mặt (DA8, 8 tam giác) xoay lệch, bóp méo, phần dưới y0 cắt phẳng
const KHOI = (P, r, x, y, z, col, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, y0 = 0) => khoiDa(new THREE.IcosahedronGeometry(r, 0), P, x, y, z, col, sx, sy, sz, rx, ry, y0)
const DA8 = (P, r, x, y, z, col, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, y0 = 0) => khoiDa(new THREE.OctahedronGeometry(r, 0), P, x, y, z, col, sx, sy, sz, rx, ry, y0)
// khối bẹp áp theo hướng n tại điểm p (rêu, hàu bám, nếp san hô) — 8 tam giác
const MANG = (P, r, day, p, n, col, xoay = 0, sx = 1, sz = 1) => {
  const g = new THREE.OctahedronGeometry(r, 0); g.scale(sx, day, sz); if (xoay) g.rotateY(xoay)
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(TRUC_Y, V(n).normalize())); g.translate(p[0], p[1], p[2]); THEM(P, g, col)
}
const tuTamGiac = (v) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3)); g.computeVertexNormals(); return g }
// dải mỏng HAI MẶT đi qua các điểm pts, bề ngang ws[i] (4 tam giác một đoạn). ngang = [x, z] ép hướng bề ngang. Hai mặt cách nhau `day` để bóng đổ không tự rỗ.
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
  for (let i = 0; i + 1 < pts.length; i++) {
    tg(L[i], R[i], R[i + 1]); tg(L[i], R[i + 1], L[i + 1])
    tg(L2[i], R2[i + 1], R2[i]); tg(L2[i], L2[i + 1], R2[i + 1])
  }
  THEM(P, tuTamGiac(v), col)
}
// tứ giác HAI MẶT a → b → c → d (cờ, vạt lưới, buồm) — 4 tam giác; CO = tam giác hai mặt — 2 tam giác
const TU = (P, a, b, c, d, col, day = 0.04) => {
  const A = V(a), n = V(b).sub(A).cross(V(d).sub(A)).normalize().multiplyScalar(day), q = (p) => [p[0] - n.x, p[1] - n.y, p[2] - n.z]
  THEM(P, tuTamGiac([...a, ...b, ...c, ...a, ...c, ...d, ...q(a), ...q(c), ...q(b), ...q(a), ...q(d), ...q(c)]), col)
}
const CO = (P, a, b, c, col, day = 0.04) => {
  const A = V(a), n = V(b).sub(A).cross(V(c).sub(A)).normalize().multiplyScalar(day), q = (p) => [p[0] - n.x, p[1] - n.y, p[2] - n.z]
  THEM(P, tuTamGiac([...a, ...b, ...c, ...q(a), ...q(c), ...q(b)]), col)
}
// đĩa phẳng ngửa lên (n tam giác), khuyet = số múi bỏ trống
const DIA = (P, r, x, y, z, col, n = 8, khuyet = 0, xoay = 0, sx = 1, sz = 1) => {
  const v = []
  for (let i = 0; i < n - khuyet; i++) {
    const a0 = xoay + i / n * TAU, a1 = xoay + (i + 1) / n * TAU
    v.push(x, y, z, x + Math.cos(a0) * r * sx, y, z - Math.sin(a0) * r * sz, x + Math.cos(a1) * r * sx, y, z - Math.sin(a1) * r * sz)
  }
  THEM(P, tuTamGiac(v), col)
}
// tấm phẳng nằm ngang ngửa lên — 2 tam giác
const TAM = (P, w, d, x, y, z, col, ry = 0) => { const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col) }
const hinh = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z))); return s }
// đa giác phẳng nằm ngang ở độ cao y; pts = [[x, z], …] — (số đỉnh − 2) tam giác
const DA_GIAC = (P, pts, y, col) => { const g = new THREE.ShapeGeometry(hinh(pts)); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); THEM(P, g, col) }
// khối đùn từ đa giác pts từ y0 lên y1, mặt trên thu lại (kx, kz) quanh (cx, cz). Có mặt trên + vách, KHÔNG có đáy — (n − 2) + 2n tam giác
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
// các điểm trên cung tròn tâm (cx, cz), bán kính r, từ góc a0 đến a1 (độ; 0° = +x, 90° = +z), chia n đoạn
const cung = (cx, cz, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + r * Math.cos(a), cz + r * Math.sin(a)] })
// vòng xuyến NẰM (trục đứng); rx = π/2 thì dựng đứng quay mặt về +z — rad × tub × 2 tam giác
const VONG = (P, R, r, x, y, z, col, rad = 3, tub = 6, rx = 0, rz = 0, ry = 0) => { const g = new THREE.TorusGeometry(R, r, rad, tub); g.rotateX(Math.PI / 2); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col) }
// vòng xuyến nằm, chia n khúc đổi màu lần lượt theo cols (phao bơi sọc) — n × rad × 2 tam giác
const VONG_SOC = (P, R, r, x, y, z, cols, n = 10, rad = 5, rx = 0, rz = 0) => {
  for (let i = 0; i < n; i++) { const g = new THREE.TorusGeometry(R, r, rad, 1, TAU / n); g.rotateZ(i * TAU / n); g.rotateX(Math.PI / 2); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); g.translate(x, y, z); THEM(P, g, cols[i % cols.length]) }
}
// bóng chia n múi đổi màu lần lượt theo cols — n × 2 × (tang − 1) tam giác
const BONG = (P, r, x, y, z, cols, n = 8, tang = 4, rz = 0) => {
  for (let i = 0; i < n; i++) { const g = new THREE.SphereGeometry(r, 1, tang, i * TAU / n, TAU / n).toNonIndexed(); g.computeVertexNormals(); if (rz) g.rotateZ(rz); g.translate(x, y, z); THEM(P, g, cols[i % cols.length]) }
}
// tấm elip dựng đứng (ván lướt): rộng w, cao h, dày t, ĐÁY ở (x, y, z); nghiêng rz, ngả rx, xoay ry — 4 × seg tam giác
const VAN = (P, w, h, t, x, y, z, col, rz = 0, rx = 0, ry = 0, seg = 8) => {
  const g = new THREE.CylinderGeometry(0.5, 0.5, t, seg); g.rotateX(Math.PI / 2); g.scale(w, h, 1); g.translate(0, h / 2, 0)
  if (rz) g.rotateZ(rz); if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col)
}
// vòm nửa cầu, y = đáy, không có đáy — seg × (2 × tang − 1) tam giác
const VOM = (P, r, x, y, z, col, sx = 1, sy = 1, sz = 1, seg = 8, tang = 2, ry = 0) => {
  const g = new THREE.SphereGeometry(r, seg, tang, 0, TAU, 0, Math.PI / 2).toNonIndexed(); g.scale(sx, sy, sz); g.computeVertexNormals(); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col)
}
// pha hai màu: k = 0 là c1, k = 1 là c2
const tron = (c1, c2, k) => '#' + new THREE.Color(c1).lerp(new THREE.Color(c2), k).getHexString()
// dựng một cụm hình bằng hàm f(Q) quanh gốc toạ độ rồi phóng s, xoay rx → rz → ry, đặt vào (x, y, z) — như datMon nhưng nhận hàm và xoay được mọi trục
const CUM = (P, f, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1) => {
  const Q = []; f(Q)
  for (const g of Q) { if (s !== 1) g.scale(s, s, s); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); P.push(g) }
}
// vỏ sò hình quạt có gân: bản lề ở gốc, xoè lên +y, mặt lồi quay về +z, mặt trong màu `trong`; rồi ngả rx, xoay ry, đặt vào (x, y, z) — 12 × n tam giác
const VO_QUAT = (P, r, x, y, z, col1, col2, trong, rx = 0, ry = 0, n = 7, A = 1.2) => {
  const m = 2 * n, v = [[], [], []], H = [0, 0, 0.04 * r], mid = [], out = [], lui = (p) => [p[0], p[1], p[2] - 0.05 * r]
  for (let k = 0; k <= m; k++) {
    const a = -A + k * 2 * A / m, g = k % 2 // lẻ = sống gân
    mid.push([Math.sin(a) * r * 0.55, Math.cos(a) * r * 0.55, (0.2 + g * 0.06) * r])
    out.push([Math.sin(a) * r * (g ? 1 : 0.92), Math.cos(a) * r * (g ? 1 : 0.92), (0.03 + g * 0.06) * r])
  }
  for (let k = 0; k < m; k++) {
    v[Math.floor(k / 2) % 2].push(...H, ...mid[k + 1], ...mid[k], ...mid[k], ...mid[k + 1], ...out[k + 1], ...mid[k], ...out[k + 1], ...out[k])
    v[2].push(...lui(H), ...lui(mid[k]), ...lui(mid[k + 1]), ...lui(mid[k]), ...lui(out[k + 1]), ...lui(mid[k + 1]), ...lui(mid[k]), ...lui(out[k]), ...lui(out[k + 1]))
  }
  v.forEach((vv, i) => { const g = tuTamGiac(vv); if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, [col1, col2, trong][i]) })
}
// nắp vòm (nửa trụ nằm dọc trục x, mặt cắt vá kín): dài w, bán kính r, bẹp sy; bản lề là mép sau-dưới đặt ở (x, y, z); mo = góc mở — 4 × seg + 2 tam giác
const NAP_VOM = (P, w, r, x, y, z, col, mo = 0, sy = 1, seg = 5) => {
  const a = new THREE.CylinderGeometry(r, r, w, seg, 1, false, 0, Math.PI).toNonIndexed(); a.rotateZ(Math.PI / 2)
  const b = new THREE.PlaneGeometry(w, 2 * r).toNonIndexed(); b.rotateX(Math.PI / 2)
  for (const g of [a, b]) { g.scale(1, sy, 1); g.translate(0, 0, r); if (mo) g.rotateX(-mo); g.translate(x, y, z); g.computeVertexNormals(); THEM(P, g, col) }
}
// hình phẳng đùn dày: pts = [[x, y], …] trong mặt đứng XY, dày d theo trục z (tâm ở z) — 2 × (n − 2) + 2n tam giác
const DUN = (P, pts, d, z, col) => {
  const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)))
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, z - d / 2); THEM(P, g, col)
}

// ───────────── màu riêng của mảng ─────────────
const GO = MAU.go
const BIEN = {
  catDam: '#ead698', catSang: '#fbf0cc', catXay: '#e8cd86', catXaySang: '#f2dc9c', // cát ướt · mảng cát khô sáng · cát đắp (đậm hơn nền cho nổi)
  bot: '#f1fcff', song: '#b6e9ff', sau: '#5bb8ea', sauDam: '#4ea9dd', nongSang: '#b4e6f7',
  rom: ['#e0b56a', '#d4a556', '#ecc57e'], tre: '#cdb26a',
  daUot: ['#6f6a80', '#7d7890', '#8d889c'],
  do: '#e5484d', cam: '#ff9a2e', luoi: ['#7fb3a8', '#6aa094'], bac: '#c9d4de', dua: ['#8fcf6a', '#7cc05a'],
  sanHo: ['#ff8fab', '#ff7b54', '#a78bfa', '#ffb703', '#5fc4c0'], rong: ['#3f8f6a', '#4fa35a', '#2f7f72', '#6a9a3a'],
  vang: '#f5c542',
}

// ───────────── cụm hình dùng lại ─────────────
// sao biển năm cánh nằm ngửa, tâm ở gốc, sải chừng 1,6 — 108 tam giác
function saoBien(Q, col) {
  const nhat = tron(col, '#ffffff', 0.55)
  BALL(Q, 0.24, 0, 0.1, 0, col, 1, 0.5, 1); HAT(Q, 0.06, 0, 0.23, 0, nhat)
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.31, c = Math.cos(a), s = Math.sin(a); HAT(Q, 0.32, c * 0.4, 0.09, s * 0.4, col, 1.5, 0.34, 0.62, -a); HAT(Q, 0.05, c * 0.42, 0.2, s * 0.42, nhat) }
}
// khóm cỏ biển năm lá — 10 tam giác
function khomCo(P, x, y, z) {
  for (let i = 0; i < 5; i++) { const a = i * 1.3 + x, c = Math.cos(a) * 0.1, s = Math.sin(a) * 0.1; CO(P, [x + c - s * 0.5, y, z + s + c * 0.5], [x + c + s * 0.5, y, z + s - c * 0.5], [x + c * 4.2, y + 0.55 + (i % 2) * 0.2, z + s * 4.2], i % 2 ? '#b7c96a' : '#9db85a') }
}

// ───────────── ô biển: cạnh O_BIEN, tâm ở gốc; mặt cát cao 0,08, mặt nước cao 0,02 (đúng mức cát, nước của ô đất dat.js ⇒ ghép lẫn được); mép nước luôn cắt mép ô ở CHÍNH GIỮA ─────────────
// Sát mép nước, phía cát có dải cát ướt rộng UOT, phía nước có dải nước nông rộng NONG và dải bọt rộng BOT ⇒ bờ thẳng, góc lồi, góc lõm, bờ đá ghép kiểu gì cũng nối.
// Hướng: bờ thẳng có BIỂN ở −z, cát ở +z. Xoay ô bằng ry của datMon (bội của 90°).
export const O_BIEN = 6
const Y_C = 0.08, Y_N = 0.02, E = 0.012, UOT = 1.1, NONG = 1.1, BOT = 0.35
const oCat = (P) => BOX(P, O_BIEN, 0.2, O_BIEN, 0, Y_C - 0.1, 0, MAU.cat)
const oNuoc = (P, col = MAU.nuoc[0]) => BOX(P, O_BIEN, 0.2, O_BIEN, 0, Y_N - 0.1, 0, col)
function oBo(P) {
  BOX(P, O_BIEN, 0.2, 3, 0, Y_C - 0.1, 1.5, MAU.cat); BOX(P, O_BIEN, 0.2, 3, 0, Y_N - 0.1, -1.5, MAU.nuoc[0])
  TAM(P, O_BIEN, UOT, 0, Y_C + E, UOT / 2, BIEN.catDam); TAM(P, O_BIEN, NONG, 0, Y_N + E, -NONG / 2, MAU.nuoc[1]); TAM(P, O_BIEN, BOT, 0, Y_N + 2 * E, -BOT / 2, BIEN.bot)
}
const quat = (cx, cz, r, a0, a1, n) => [[cx, cz], ...cung(cx, cz, r, a0, a1, n)]                                   // hình quạt
const vanh = (cx, cz, r0, r1, a0, a1, n) => [...cung(cx, cz, r1, a0, a1, n), ...cung(cx, cz, r0, a1, a0, n)]       // vành quạt
const mang = (x, z, r, sz, xoay) => cung(x, z, r, xoay, xoay + 300, 5).map(([px, pz]) => [px, z + (pz - z) * sz]) // mảng sáu cạnh dẹt

export const NGAN_SACH = 250
export const DANH_MUC = [
  // ═════════ ĐỒ BÃI BIỂN (14) ═════════
  {
    ma: 'bien-o-che', ten: 'Ô che và ghế nằm', nhom: 'bai-bien', rong: 4, ngoi: [[0.9, 0.45, 0.2]],
    ve: (P, o) => {
      const mau = o.mau || o.pick(MAU.tuoi)
      CYL(P, 0.05, 0.05, 2.6, -0.4, 1.3, 0, MAU.kem, 6)                                   // cán ô
      CYL(P, 0.1, 1.5, 0.5, -0.4, 2.55, 0, mau, 8)                                        // tán ô
      BOX(P, 0.7, 0.12, 1.5, 0.9, 0.35, 0.3, MAU.kem); BOX(P, 0.7, 0.6, 0.12, 0.9, 0.6, -0.5, mau) // ghế nằm
      for (const [x, z] of [[0.62, -0.3], [1.18, -0.3], [0.62, 0.9], [1.18, 0.9]]) BOX(P, 0.08, 0.3, 0.08, x, 0.15, z, MAU.go[1])
    },
  },
  {
    ma: 'bien-lau-dai-cat', ten: 'Lâu đài cát', nhom: 'bai-bien', rong: 3,
    ve: (P, o) => {
      const c = BIEN.catXay, s = BIEN.catXaySang
      CYL(P, 1.0, 1.15, 0.22, 0, 0.11, 0, c, 8)                                            // nền đắp
      BOX(P, 1.1, 0.55, 1.1, 0, 0.49, 0, s)                                                // khối thành
      for (const [x, z] of [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]]) { CYL(P, 0.2, 0.24, 0.85, x, 0.645, z, c, 5); NON(P, 0.28, 0.34, x, 1.07, z, s, 5) }
      for (const [x, z] of [[0, 0.5], [0, -0.5], [0.5, 0], [-0.5, 0]]) BOX(P, 0.22, 0.14, 0.22, x, 0.84, z, c) // răng thành
      CYL(P, 0.26, 0.3, 0.75, 0, 1.145, 0, c, 6); NON(P, 0.35, 0.42, 0, 1.52, 0, s, 6)     // tháp giữa
      CANH(P, 0.03, 0.03, [0, 1.9, 0], [0, 2.4, 0], GO[0], 3); CO(P, [0, 2.4, 0], [0, 2.16, 0], [0.36, 2.28, 0], o.mau || o.pick(MAU.tuoi))
      BOX(P, 0.3, 0.36, 0.06, 0, 0.4, 0.56, '#b8964e')                                     // cửa
    },
  },
  {
    ma: 'bien-xo-xeng', ten: 'Xô và xẻng', nhom: 'bai-bien', rong: 3,
    ve: (P, o) => {
      const mau = o.mau || o.pick(MAU.tuoi), mau2 = o.pick(MAU.tuoi)
      CYL(P, 0.32, 0.23, 0.46, 0, 0.23, 0, mau, 8); DIA(P, 0.29, 0, 0.465, 0, BIEN.catXay, 8)                    // xô đầy cát
      const q = [[-0.33, 0.42, 0], [-0.22, 0.76, 0], [0.22, 0.76, 0], [0.33, 0.42, 0]]; for (let i = 0; i < 3; i++) THANH(P, q[i], q[i + 1], 0.06, MAU.kem) // quai xô
      THANH(P, [0.62, 0.1, 0.25], [0.95, 0.8, 0.05], 0.07, MAU.kem)                                               // xẻng cắm nghiêng
      HOPX(P, 0.28, 0.32, 0.05, 0.57, 0.0, 0.28, mau2, -0.25, -0.42); HOPX(P, 0.22, 0.07, 0.07, 0.96, 0.82, 0.045, mau2, 0, -0.42)
      CYL(P, 0.15, 0.22, 0.2, -0.65, 0.1, 0.35, BIEN.catXay, 6)                                                   // bánh cát vừa úp khuôn
    },
  },
  {
    ma: 'bien-van-luot', ten: 'Ván lướt cắm trên cát', nhom: 'bai-bien', rong: 3,
    ve: (P, o) => {
      const mau = o.mau || o.pick(MAU.tuoi), mau2 = o.pick(MAU.tuoi)
      const van = (x, z, h, col, rz, rx, ry) => {
        VAN(P, 0.58, h, 0.09, x, -0.15, z, col, rz, rx, ry); VAN(P, 0.17, h * 0.9, 0.12, x, -0.15 + h * 0.05, z, MAU.kem, rz, rx, ry) // thân ván + sọc giữa
      }
      van(-0.35, 0, 2.2, mau, 0.1, -0.16, 0.15); van(0.5, 0.1, 1.9, mau2, -0.13, -0.2, -0.3)
      KHOI(P, 0.5, 0.05, 0, 0.1, BIEN.catXay, 1.5, 0.3, 0.9, 0.4, 0.3)                    // ụ cát ở chân ván
    },
  },
  {
    ma: 'bien-luoi-bong-chuyen', ten: 'Lưới bóng chuyền', nhom: 'bai-bien', rong: 7,
    ve: (P, o) => {
      const mau = o.mau || o.pick(MAU.tuoi)
      for (const x of [-2.6, 2.6]) BOX(P, 0.14, 2.5, 0.14, x, 1.25, 0, GO[2])
      BOX(P, 5.06, 0.1, 0.08, 0, 2.38, 0, mau); BOX(P, 5.06, 0.08, 0.08, 0, 1.45, 0, MAU.kem); BOX(P, 5.06, 0.06, 0.06, 0, 1.91, 0, MAU.kem)
      for (let i = 0; i < 6; i++) BOX(P, 0.07, 0.86, 0.06, -2.17 + i * 0.868, 1.9, 0, MAU.kem)
      TAM(P, 6.6, 0.1, 0, 0.03, -2.4, mau); TAM(P, 6.6, 0.1, 0, 0.03, 2.4, mau); TAM(P, 0.1, 4.9, -3.3, 0.03, 0, mau); TAM(P, 0.1, 4.9, 3.3, 0.03, 0, mau) // vạch sân
      BONG(P, 0.24, 1.3, 0.24, 1.2, [MAU.kem, mau, MAU.kem, MAU.tuoi[7]], 8, 3)
    },
  },
  {
    ma: 'bien-choi-cuu-ho', ten: 'Chòi cứu hộ', nhom: 'bai-bien', rong: 4,
    ve: (P, o) => {
      const mau = o.mau || BIEN.do
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) THANH(P, [sx * 0.95, 0, sz * 0.85], [sx * 0.7, 1.7, sz * 0.65], 0.13, MAU.kem) // bốn chân choãi
      BOX(P, 1.7, 0.12, 1.6, 0, 1.76, 0, GO[3])                                           // sàn
      BOX(P, 1.3, 1.0, 1.0, 0, 2.32, -0.2, MAU.kem); BOX(P, 1.34, 0.26, 1.04, 0, 2.0, -0.2, mau) // buồng + dải màu
      BOX(P, 0.8, 0.36, 0.05, 0, 2.5, 0.31, '#5b5270')                                    // ô cửa nhìn ra
      HOPX(P, 1.75, 0.1, 1.5, 0, 2.93, -0.12, mau, 0.2)                                   // mái dốc về trước
      for (const x of [-0.3, 0.3]) THANH(P, [x, 0, 1.55], [x, 1.76, 0.85], 0.08, GO[2])   // thang
      for (let i = 1; i <= 3; i++) BOX(P, 0.6, 0.06, 0.07, 0, i * 0.44, 1.55 - i * 0.175, GO[2])
      for (const x of [-0.8, 0.8]) BOX(P, 0.08, 0.5, 0.08, x, 2.07, 0.74, MAU.kem); BOX(P, 1.7, 0.07, 0.07, 0, 2.32, 0.74, MAU.kem) // lan can trước
      CANH(P, 0.035, 0.035, [0.75, 2.8, -0.6], [0.75, 3.8, -0.6], GO[0], 3); CO(P, [0.75, 3.8, -0.6], [0.75, 3.4, -0.6], [1.25, 3.6, -0.6], BIEN.vang)
      VONG(P, 0.26, 0.09, 0.69, 2.3, -0.2, BIEN.cam, 3, 6, 0, Math.PI / 2)                // phao cứu sinh treo hông
    },
  },
  {
    ma: 'bien-quan-nuoc-dua', ten: 'Quán nước dừa', nhom: 'bai-bien', rong: 5,
    ve: (P, o) => {
      const mau = o.mau || o.pick(MAU.tuoi)
      for (const [x, z] of [[-1.2, -0.7], [1.2, -0.7], [-1.2, 0.7], [1.2, 0.7]]) BOX(P, 0.12, 2.3, 0.12, x, 1.15, z, BIEN.tre)
      HIP(P, 3.3, 0.85, 2.4, 0, 2.25, 0, BIEN.rom[0]); HIP(P, 2.0, 0.6, 1.4, 0, 2.78, 0, BIEN.rom[1]) // mái lá hai lớp
      BOX(P, 2.4, 0.9, 0.6, 0, 0.45, 0.75, GO[2]); BOX(P, 2.6, 0.08, 0.8, 0, 0.94, 0.75, GO[4]); BOX(P, 2.42, 0.3, 0.04, 0, 0.6, 1.06, mau) // quầy
      BALL(P, 0.2, -0.75, 1.17, 0.75, BIEN.dua[0]); BALL(P, 0.2, -0.3, 1.17, 0.82, BIEN.dua[1])
      BALL(P, 0.2, 0.55, 1.17, 0.78, BIEN.dua[0]); CANH(P, 0.035, 0.035, [0.55, 1.3, 0.78], [0.68, 1.6, 0.85], mau, 3)   // quả đã chặt, cắm ống hút
      BALL(P, 0.22, 1.75, 0.2, 0.9, BIEN.dua[1]); BALL(P, 0.22, 2.15, 0.2, 0.75, BIEN.dua[0]); BALL(P, 0.22, 1.95, 0.52, 0.82, BIEN.dua[0]) // đống dừa
      BOX(P, 1.0, 0.4, 0.05, 0, 1.95, 0.72, MAU.kem)                                       // bảng trống
    },
  },
  {
    ma: 'bien-vong', ten: 'Võng mắc hai cọc', nhom: 'bai-bien', rong: 5, ngoi: [[0, 0.62, 0]],
    ve: (P, o) => {
      const mau = o.mau || o.pick(MAU.tuoi)
      CANH(P, 0.11, 0.08, [-2.15, 0, 0], [-1.8, 1.95, 0], GO[1], 5, true); CANH(P, 0.11, 0.08, [2.15, 0, 0], [1.8, 1.95, 0], GO[1], 5, true)
      const xs = [-1.78, -1.2, -0.6, 0, 0.6, 1.2, 1.78], thu = (x) => 1 - 0.9 * (x / 1.78) ** 2  // dải võng: giữa rộng, hai đầu túm lại
      for (const k of [-1, 0, 1]) DAI(P, xs.map((x) => [x, 0.62 + 1.2 * (x / 1.78) ** 2 + Math.abs(k) * 0.12 * thu(x), k * 0.3 * thu(x)]), xs.map((x) => 0.31 * thu(x)), k ? mau : MAU.kem, [0, 1])
      HOPX(P, 0.5, 0.14, 0.42, -1.0, 1.13, 0, MAU.kem, 0, -0.55)                           // gối
    },
  },
  {
    ma: 'bien-khan-dep', ten: 'Khăn trải và dép', nhom: 'bai-bien', rong: 3, ngoi: [[0, 0.1, 0.2]],
    ve: (P, o) => {
      const mau = o.mau || o.pick(MAU.tuoi), mau2 = o.pick(MAU.tuoi), g = 0.15
      BOX(P, 1.1, 0.05, 2.0, 0, 0.025, 0, mau, g)
      for (const d of [-0.7, 0, 0.7]) TAM(P, 1.1, 0.2, d * Math.sin(g), 0.056, d * Math.cos(g), MAU.kem, g)
      for (const [x, z, r] of [[0.95, 0.75, 0.3], [1.22, 0.62, 0.45]]) { BOX(P, 0.24, 0.06, 0.52, x, 0.03, z, mau2, r); BOX(P, 0.26, 0.07, 0.08, x - Math.sin(r) * 0.1, 0.09, z - Math.cos(r) * 0.1, MAU.kem, r) } // đôi dép
      CYL(P, 0.55, 0.55, 0.04, -0.15, 0.09, -0.45, BIEN.rom[2], 8); CYL(P, 0.22, 0.27, 0.2, -0.15, 0.2, -0.45, BIEN.rom[0], 6); CYL(P, 0.28, 0.28, 0.06, -0.15, 0.14, -0.45, mau2, 6) // mũ rộng vành
      CYL(P, 0.09, 0.1, 0.3, 0.3, 0.2, 0.55, BIEN.cam, 5)                                 // bình nước
    },
  },
  {
    ma: 'bien-bien-bao-boi', ten: 'Biển báo khu bơi', nhom: 'bai-bien', rong: 3,
    ve: (P) => {
      BOX(P, 0.14, 2.2, 0.14, 0, 1.1, 0, GO[2]); KHOI(P, 0.4, 0, 0, 0, BIEN.catXay, 1.2, 0.4, 1.2, 0.4, 0.2)
      BOX(P, 1.3, 0.8, 0.08, 0, 1.75, 0.1, MAU.kem)                                        // mặt bảng trống
      BOX(P, 1.4, 0.1, 0.11, 0, 2.2, 0.1, BIEN.do); BOX(P, 1.3, 0.2, 0.1, 0, 1.45, 0.11, MAU.tuoi[2]) // nẹp đỏ + dải sóng xanh
      CANH(P, 0.035, 0.035, [0, 2.2, 0], [0, 3.05, 0], GO[2], 3)                           // cờ khu bơi: nửa đỏ nửa vàng
      TU(P, [0, 3.05, 0], [0.6, 3.05, 0], [0.6, 2.82, 0], [0, 2.82, 0], BIEN.do); TU(P, [0, 2.82, 0], [0.6, 2.82, 0], [0.6, 2.6, 0], [0, 2.6, 0], BIEN.vang)
      VONG(P, 0.28, 0.1, 0, 0.85, 0.14, BIEN.cam, 3, 6, Math.PI / 2)                       // phao cứu sinh treo cột
    },
  },
  {
    ma: 'bien-gia-phoi-luoi', ten: 'Giá phơi lưới cá', nhom: 'bai-bien', rong: 5,
    ve: (P, o) => {
      for (const x of [-1.6, 1.6]) { THANH(P, [x, 0, -0.65], [x, 1.75, 0], 0.1, GO[1]); THANH(P, [x, 0, 0.65], [x, 1.75, 0], 0.1, GO[1]) }
      THANH(P, [-1.95, 1.72, 0], [1.95, 1.72, 0], 0.1, GO[2])
      for (let i = 0; i < 3; i++) {                                                         // lưới vắt qua xà: ba khổ, mỗi khổ hai vạt
        const x0 = -1.45 + i * 0.97, x1 = x0 + 0.95, zt = 0.72 + (i % 2) * 0.12, yt = 0.32 + (i % 2) * 0.1, col = BIEN.luoi[i % 2]
        TU(P, [x0, 1.8, 0.02], [x1, 1.8, 0.02], [x1, yt, zt], [x0, yt, zt], col); TU(P, [x1, 1.8, -0.02], [x0, 1.8, -0.02], [x0, 0.95, -0.38], [x1, 0.95, -0.38], col)
      }
      for (let i = 0; i < 5; i++) HAT(P, 0.11, -1.3 + i * 0.65, 0.36 + (i % 2) * 0.08, 0.76 + (i % 2) * 0.1, BIEN.cam) // phao lưới
      for (let i = 0; i < 3; i++) HAT(P, 0.13, 2.05 + (i % 2) * 0.12, 1.25 - i * 0.3, 0, BIEN.bac, 0.5, 1.6, 0.9, o.R())   // cá phơi treo đầu xà
    },
  },
  {
    ma: 'bien-thuyen-up', ten: 'Thuyền gỗ úp trên cát', nhom: 'bai-bien', rong: 4,
    ve: (P, o) => {
      const mau = o.mau || o.pick(MAU.tuoi)
      const man = [[-1.7, 0], [-1.15, 0.58], [0.6, 0.64], [1.55, 0.3], [1.55, -0.3], [0.6, -0.64], [-1.15, -0.58]] // mép thuyền nằm trên cát, mũi về −x
      CHOP(P, man, 0, 0.2, mau, 0.97, 0.84)                                                // viền màu
      CHOP(P, man.map(([x, z]) => [x * 0.97, z * 0.84]), 0.2, 0.5, GO[3], 0.93, 0.72)      // thân gỗ phình
      CHOP(P, man.map(([x, z]) => [x * 0.9, z * 0.6]), 0.5, 0.68, GO[2], 0.9, 0.22)        // đáy thuyền thu về sống thuyền
      THANH(P, [-1.42, 0.7, 0], [1.28, 0.7, 0], 0.1, GO[1])                                // sống thuyền
      for (const s of [-1, 1]) { THANH(P, [0.2, 0.06, s * 1.05], [-0.9, 0.5, s * 0.55], 0.07, GO[4]); HOPX(P, 0.5, 0.05, 0.2, 0.42, 0.06, s * 1.12, GO[4], 0, 0, s * 0.42) } // hai mái chèo gác bên
      VONG(P, 0.24, 0.08, 1.95, 0.08, 0.55, BIEN.rom[2], 3, 6)                            // cuộn dây thừng
    },
  },
  {
    ma: 'bien-lua-trai', ten: 'Đống củi lửa trại', nhom: 'bai-bien', rong: 5, ngoi: [[0, 0.5, 1.6], [-1.7, 0.5, 0]],
    ve: (P, o) => {
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; BOX(P, 0.4, 0.24, 0.28, Math.cos(a) * 0.8, 0.11, Math.sin(a) * 0.8, o.pick(MAU.da.slice(0, 3)), Math.PI / 2 - a + (o.R() - 0.5) * 0.5) } // vòng đá
      DIA(P, 0.6, 0, 0.03, 0, '#5b5270', 7)                                                // tro
      for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.5; CANH(P, 0.09, 0.07, [Math.cos(a) * 0.5, 0.05, Math.sin(a) * 0.5], [-Math.cos(a) * 0.12, 0.78, -Math.sin(a) * 0.12], GO[i % 2], 4, true) } // củi chụm đầu
      HAT(P, 0.28, 0, 0.6, 0, '#ff7b2e', 1, 1.75, 1, 0.4); HAT(P, 0.17, 0.06, 0.45, 0.14, '#ffd23f', 1, 1.6, 1); HAT(P, 0.15, -0.14, 0.42, -0.06, '#ff5a3c', 1, 1.5, 1, 0.8) // lửa
      CANH(P, 0.24, 0.24, [-0.75, 0.24, 1.6], [0.75, 0.24, 1.6], GO[1], 6, true); CANH(P, 0.24, 0.24, [-1.7, 0.24, -0.7], [-1.7, 0.24, 0.7], GO[0], 6, true) // hai khúc gỗ ngồi
      THANH(P, [0.9, 0.3, 0.9], [0.3, 0.95, 0.3], 0.05, GO[4]); BOX(P, 0.14, 0.14, 0.14, 0.27, 0.99, 0.27, MAU.kem, 0.7)  // xiên kẹo nướng
    },
  },
  {
    ma: 'bien-phao-bong', ten: 'Phao tròn và bóng hơi', nhom: 'bai-bien', rong: 3,
    ve: (P, o) => {
      const mau = o.mau || o.pick(MAU.tuoi)
      VONG_SOC(P, 0.5, 0.17, -0.35, 0.2, 0.1, [mau, MAU.kem], 10, 5, 0, 0.08)
      BONG(P, 0.42, 0.75, 0.42, -0.2, [MAU.kem, MAU.tuoi[2], MAU.kem, MAU.tuoi[7], MAU.kem, MAU.tuoi[8], MAU.kem, MAU.tuoi[3]], 8, 4, 0.25)
    },
  },

  // ═════════ CÔNG TRÌNH BIỂN (8) — nganSach 800, có chan + diem ═════════
  // rong, sau = bề ngang, bề sâu chiếm chỗ · chan = hộp cản [[x0, x1, z0, z1]] · diem = chỗ em đứng làm việc (nằm ngoài mọi hộp cản)
  // loiDi = phần đi được nằm trên mặt nước (cầu tàu) · choCay = chỗ phố trồng cây của cay.js (đảo nhỏ)
  {
    ma: 'bien-hai-dang', ten: 'Hải đăng', nhom: 'cong-trinh-bien', rong: 6, sau: 6, nganSach: 800,
    chan: [[-2.7, 2.7, -2.4, 2.4]], diem: [{ x: 0, z: 3.7, nhan: 'Lên hải đăng' }],
    ve: (P, o) => {
      const mau = o.mau || BIEN.do, d = BIEN.daUot, R = (y) => 1.3 - (y - 0.7) * 0.085
      KHOI(P, 1.5, -1.5, 0.1, -0.9, d[1], 1.1, 0.8, 1, 0.4, 0.3); KHOI(P, 1.3, 1.5, 0.1, -1.1, d[0], 1.1, 0.7, 1, 1.0, 0.9)   // mỏm đá
      KHOI(P, 1.1, -1.75, 0, 1.2, d[2], 1.1, 0.6, 1, 0.7, 1.9); KHOI(P, 1.0, 1.85, 0, 1.1, d[1], 1.1, 0.6, 1, 1.3, 0.2)
      CYL(P, 1.9, 2.1, 0.7, 0, 0.35, 0, MAU.da[1], 8)                                                                       // bệ
      for (let i = 0; i < 5; i++) { const y0 = 0.7 + i * 1.12; CANH(P, R(y0), R(y0 + 1.12), [0, y0, 0], [0, y0 + 1.12, 0], i % 2 ? mau : MAU.kem, 8) } // thân tháp năm khoang
      BOX(P, 0.7, 1.2, 0.2, 0, 1.3, 1.22, GO[1]); BOX(P, 0.9, 0.14, 0.26, 0, 1.97, 1.18, MAU.kem)                            // cửa
      BOX(P, 1.2, 0.48, 0.5, 0, 0.24, 2.25, MAU.da[2]); BOX(P, 1.2, 0.24, 0.5, 0, 0.12, 2.75, MAU.da[2])                     // bậc lên
      BOX(P, 0.34, 0.5, 0.14, 0, 3.5, R(3.5) - 0.03, '#5b5270'); BOX(P, 0.34, 0.5, 0.14, 0, 5.15, R(5.15) - 0.03, '#5b5270') // hai ô cửa sổ
      CYL(P, 1.3, 1.05, 0.24, 0, 6.42, 0, MAU.xam[1], 8)                                                                    // ban công
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; BOX(P, 0.07, 0.55, 0.07, Math.cos(a) * 1.2, 6.8, Math.sin(a) * 1.2, MAU.kem) }
      VONG(P, 1.2, 0.045, 0, 7.08, 0, MAU.kem, 3, 8)                                                                        // tay vịn
      CYL(P, 0.62, 0.62, 1.0, 0, 7.04, 0, MAU.denVang, 8)                                                                   // buồng đèn sáng
      for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.39; BOX(P, 0.09, 1.0, 0.09, Math.cos(a) * 0.63, 7.04, Math.sin(a) * 0.63, MAU.xam[1], -a) }
      CYL(P, 0.1, 0.9, 0.6, 0, 7.84, 0, mau, 8); BALL(P, 0.16, 0, 8.26, 0, MAU.vang)                                         // chóp + quả cầu
    },
  },
  {
    ma: 'bien-cau-tau', ten: 'Cầu tàu gỗ dài', nhom: 'cong-trinh-bien', rong: 6, sau: 16, nganSach: 800,
    // cầu chạy dọc trục z: đầu bờ ở z = +7 (có dốc xuống đất tới z = 8,2), sân chữ T ngoài khơi ở z = −7; mặt ván cao 0,9
    loiDi: [[-1.2, 1.2, -4.4, 8.2], [-2.6, 2.6, -7, -4.4]],
    chan: [[1.6, 2.4, -6.9, -5.9], [-2.6, -1.6, -6.9, -5.9]],
    diem: [{ x: 0, z: 9.0, nhan: 'Lên cầu tàu' }, { x: 0, z: -5.3, nhan: 'Câu cá cuối cầu' }],
    ve: (P, o) => {
      const mau = o.mau || o.pick(MAU.tuoi), Y = 0.9
      for (let i = 0; i < 5; i++) BOX(P, 2.4, 0.14, 2.28, 0, Y - 0.07, 5.86 - i * 2.28, GO[3 + (i % 2)])                    // năm nhịp ván
      HOPX(P, 2.4, 0.12, 1.5, 0, Y / 2 - 0.04, 7.6, GO[3], 0.64)                                                             // dốc xuống bờ
      for (const x of [-1.05, 1.05]) BOX(P, 0.16, 0.2, 11.4, x, Y - 0.24, 1.3, GO[1])                                        // dầm dọc
      for (let i = 0; i < 6; i++) for (const x of [-1.05, 1.05]) CANH(P, 0.13, 0.13, [x, -0.3, 6.6 - i * 2.2], [x, Y - 0.14, 6.6 - i * 2.2], GO[0], 5) // cọc
      BOX(P, 5.2, 0.14, 2.6, 0, Y - 0.07, -5.7, GO[4]); for (const z of [-4.6, -6.8]) BOX(P, 5.2, 0.2, 0.16, 0, Y - 0.24, z, GO[1]) // sân chữ T
      for (const x of [-2.45, 2.45]) for (const z of [-4.6, -6.8]) CYL(P, 0.15, 0.16, Y + 0.75, x, (Y + 0.15) / 2, z, GO[0], 6) // bốn cọc neo nhô cao
      for (let i = 0; i < 6; i++) BOX(P, 0.1, 0.9, 0.1, -1.15, Y + 0.45, 6.6 - i * 2.2, GO[1])                               // lan can một bên
      BOX(P, 0.08, 0.08, 11.1, -1.15, Y + 0.88, 1.1, GO[2]); BOX(P, 0.06, 0.06, 11.1, -1.15, Y + 0.48, 1.1, GO[2])
      BOX(P, 0.14, 2.6, 0.14, 2.0, Y + 1.3, -6.4, GO[0]); BOX(P, 0.7, 0.1, 0.1, 1.7, Y + 2.5, -6.4, GO[0])                    // cột đèn
      BOX(P, 0.26, 0.34, 0.26, 1.4, Y + 2.25, -6.4, MAU.denVang); HIP(P, 0.4, 0.16, 0.4, 1.4, Y + 2.42, -6.4, mau)
      BOX(P, 0.7, 0.6, 0.7, -2.1, Y + 0.3, -6.4, GO[2]); BOX(P, 0.45, 0.4, 0.45, -2.1, Y + 0.8, -6.4, GO[4], 0.4)            // thùng gỗ
      VONG_SOC(P, 0.3, 0.1, -1.24, Y + 0.55, 2.2, [mau, MAU.kem], 8, 4, 0, Math.PI / 2)                                      // phao cứu sinh treo lan can
      for (const z of [-5.4, -5.9]) THANH(P, [2.66, -0.3, z], [2.66, Y + 0.5, z], 0.07, GO[1])                               // thang xuống nước
      for (let i = 0; i < 3; i++) BOX(P, 0.06, 0.06, 0.5, 2.66, 0.1 + i * 0.4, -5.65, GO[1])
      VONG(P, 0.25, 0.08, 0.9, Y + 0.08, -6.5, BIEN.rom[2], 3, 6)                                                           // cuộn dây
      THANH(P, [-0.6, Y, -6.85], [-0.9, Y + 1.9, -7.6], 0.05, BIEN.tre); BOX(P, 0.2, 0.3, 0.2, -0.3, Y + 0.15, -6.6, mau)   // cần câu gác đó + xô mồi
    },
  },
  {
    ma: 'bien-nha-san', ten: 'Nhà sàn trên mặt nước', nhom: 'cong-trinh-bien', rong: 8, sau: 8, nganSach: 800,
    chan: [[-3.3, 3.3, -2.8, 2.8], [-0.7, 0.7, 2.8, 4.4]], diem: [{ x: 0, z: 5.1, nhan: 'Vào nhà sàn' }],
    ve: (P, o) => {
      const mau = o.mau || o.pick(MAU.tuoi), Y = 1.5
      for (const x of [-2.8, 0, 2.8]) for (const z of [-2.3, 0, 2.3]) CANH(P, 0.14, 0.14, [x, -0.3, z], [x, Y - 0.2, z], GO[0], 5) // chín cọc
      for (const z of [-2.3, 2.3]) for (const s of [-1, 1]) THANH(P, [s * 2.8, 0.2, z], [0, Y - 0.3, z], 0.08, GO[1])       // giằng chéo
      BOX(P, 6.4, 0.2, 5.4, 0, Y - 0.1, 0, GO[3]); BOX(P, 6.5, 0.12, 0.2, 0, Y - 0.12, 2.7, GO[1])                          // sàn
      BOX(P, 4.4, 2.0, 3.0, -0.6, Y + 1.0, -0.9, '#ecd9a8'); BOX(P, 4.5, 0.3, 3.1, -0.6, Y + 0.15, -0.9, mau)               // nhà vách tre + chân tường màu
      BOX(P, 0.8, 1.5, 0.1, -0.6, Y + 0.75, 0.62, GO[1]); BOX(P, 1.0, 0.3, 0.06, -0.6, Y + 1.72, 0.64, MAU.kem)             // cửa + bảng trống
      for (const x of [-2.0, 0.8]) { BOX(P, 0.8, 0.7, 0.1, x, Y + 1.15, 0.62, '#5b5270'); BOX(P, 0.96, 0.1, 0.18, x, Y + 0.76, 0.64, mau) } // cửa sổ + bậu
      HIP(P, 5.6, 1.3, 4.2, -0.6, Y + 2.0, -0.9, BIEN.rom[0]); HIP(P, 3.4, 0.9, 2.4, -0.6, Y + 2.85, -0.9, BIEN.rom[1])     // mái lá hai tầng
      for (const x of [-3.1, -1.9, -0.75, 0.75, 1.9, 3.1]) BOX(P, 0.1, 0.9, 0.1, x, Y + 0.45, 2.6, GO[1])                    // lan can hiên
      for (const z of [0.9, -0.8, -2.6]) BOX(P, 0.1, 0.9, 0.1, 3.1, Y + 0.45, z, GO[1])
      for (const s of [-1, 1]) BOX(P, 2.4, 0.08, 0.08, s * 1.92, Y + 0.86, 2.6, GO[2]); BOX(P, 0.08, 0.08, 5.3, 3.1, Y + 0.86, 0, GO[2])
      for (const s of [-1, 1]) THANH(P, [s * 0.55, Y - 0.1, 2.7], [s * 0.55, 0, 4.3], 0.1, GO[1])                            // cầu thang
      for (let i = 0; i < 4; i++) BOX(P, 1.1, 0.07, 0.3, 0, Y - 0.25 - i * 0.33, 3.0 + i * 0.36, GO[3])
      CYL(P, 0.32, 0.32, 0.7, 2.4, Y + 0.35, 1.7, GO[2], 6); CYL(P, 0.22, 0.16, 0.26, 2.3, Y + 0.13, -1.5, mau, 6); BALL(P, 0.24, 2.3, Y + 0.44, -1.5, MAU.la[1]) // thùng nước + chậu cây
      THANH(P, [1.7, Y + 1.7, 0.7], [3.1, Y + 0.95, 0.9], 0.04, BIEN.rom[2]); for (let i = 0; i < 3; i++) HAT(P, 0.14, 2.0 + i * 0.38, Y + 1.3 - i * 0.2, 0.76 + i * 0.05, BIEN.bac, 0.5, 1.5, 0.9) // dây phơi cá
      BOX(P, 0.2, 0.26, 0.2, -1.3, Y + 1.5, 0.75, MAU.denVang); BOX(P, 0.06, 0.2, 0.06, -1.3, Y + 1.72, 0.75, GO[0])        // đèn lồng hiên
    },
  },
  {
    ma: 'bien-choi-canh', ten: 'Chòi canh', nhom: 'cong-trinh-bien', rong: 5, sau: 5, nganSach: 800,
    chan: [[-1.5, 1.5, -1.5, 1.5], [-0.5, 0.5, 1.5, 2.7]], diem: [{ x: 0, z: 3.4, nhan: 'Lên chòi canh' }],
    ve: (P, o) => {
      const mau = o.mau || o.pick(MAU.tuoi), Y = 3.8, w = (y) => 1.4 - 0.4 * y / Y
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) THANH(P, [sx * 1.4, 0, sz * 1.4], [sx * 1.0, Y, sz * 1.0], 0.16, GO[1]) // bốn chân choãi
      for (const [ax, az] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {                                                             // mỗi mặt một chữ X + một xà ngang
        const p = (s, y) => (ax ? [ax * w(y), y, s * w(y)] : [s * w(y), y, az * w(y)])
        THANH(P, p(-1, 0.3), p(1, 2.0), 0.08, GO[2]); THANH(P, p(1, 0.3), p(-1, 2.0), 0.08, GO[2]); THANH(P, p(-1, 2.2), p(1, 2.2), 0.1, GO[1])
      }
      BOX(P, 2.9, 0.16, 2.9, 0, Y + 0.08, 0, GO[3])                                                                          // sàn
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) BOX(P, 0.12, 2.1, 0.12, sx * 1.3, Y + 1.2, sz * 1.3, GO[1])          // cột mái
      for (const s of [-1, 1]) { BOX(P, 2.6, 0.09, 0.09, 0, Y + 1.0, s * 1.3, GO[2]); BOX(P, 0.09, 0.09, 2.6, s * 1.3, Y + 1.0, 0, GO[2]) } // tay vịn
      BOX(P, 2.5, 0.55, 0.06, 0, Y + 0.45, -1.3, mau); for (const s of [-1, 1]) { BOX(P, 0.06, 0.55, 2.5, s * 1.3, Y + 0.45, 0, mau); BOX(P, 0.8, 0.55, 0.06, s * 0.85, Y + 0.45, 1.3, mau) } // vách thấp màu
      HIP(P, 3.7, 1.1, 3.7, 0, Y + 2.2, 0, BIEN.rom[0]); HAT(P, 0.16, 0, Y + 3.32, 0, BIEN.rom[1])                           // mái lá
      for (const s of [-1, 1]) THANH(P, [s * 0.35, 0, 2.6], [s * 0.35, Y + 0.1, 1.45], 0.08, GO[1])                           // thang
      for (let i = 1; i <= 7; i++) BOX(P, 0.7, 0.06, 0.07, 0, i * 0.48, 2.6 - i * 0.145, GO[2])
      BOX(P, 0.07, 1.15, 0.07, 0.75, Y + 0.72, 0.9, GO[0]); CANH(P, 0.07, 0.11, [0.6, Y + 1.3, 0.75], [1.0, Y + 1.48, 1.35], MAU.vang, 5, true) // ống nhòm
      BOX(P, 0.04, 0.3, 0.04, -0.8, Y + 2.05, 0.9, GO[0]); CYL(P, 0.1, 0.22, 0.3, -0.8, Y + 1.78, 0.9, MAU.vang, 6)          // chuông
      CANH(P, 0.035, 0.035, [0, Y + 3.3, 0], [0, Y + 4.5, 0], GO[0], 3); TU(P, [0, Y + 4.5, 0], [0.7, Y + 4.35, 0], [0.7, Y + 4.0, 0], [0, Y + 4.1, 0], mau) // cờ
    },
  },
  {
    ma: 'bien-ben-ca', ten: 'Bến cá có thùng và lưới', nhom: 'cong-trinh-bien', rong: 9, sau: 6, nganSach: 800,
    chan: [[-4.1, 4.1, -2.3, 2.3], [-0.9, 0.9, 2.3, 3.0]],
    diem: [{ x: 0, z: 3.7, nhan: 'Lên bến cá' }, { x: -2.6, z: 3.1, nhan: 'Mua cá' }, { x: 3.2, z: 3.1, nhan: 'Xem lưới' }],
    ve: (P, o) => {
      const mau = o.mau || o.pick(MAU.tuoi), Y = 0.6, ca = [BIEN.bac, '#ffb07a', '#8fc7e8']
      BOX(P, 8, 0.16, 4.4, 0, Y - 0.08, 0, GO[3]); for (const z of [-2.1, 0, 2.1]) BOX(P, 8, 0.18, 0.16, 0, Y - 0.25, z, GO[1]) // sàn bến
      for (const x of [-3.7, -1.2, 1.2, 3.7]) for (const z of [-2.0, 2.0]) CANH(P, 0.14, 0.14, [x, -0.3, z], [x, Y - 0.16, z], GO[0], 5)
      BOX(P, 1.8, 0.2, 0.4, 0, 0.1, 2.8, GO[2]); BOX(P, 1.8, 0.4, 0.4, 0, 0.2, 2.4, GO[2])                                   // bậc lên
      // sạp cá có mái bạt (bên trái)
      for (const [x, z] of [[-3.6, -1.7], [-1.4, -1.7], [-3.6, 0.7], [-1.4, 0.7]]) BOX(P, 0.1, z < 0 ? 2.5 : 2.06, 0.1, x, Y + (z < 0 ? 1.25 : 1.03), z, GO[1])
      HOPX(P, 2.8, 0.08, 2.9, -2.5, Y + 2.3, -0.5, mau, 0.18); for (const x of [-3.2, -1.8]) HOPX(P, 0.4, 0.085, 2.92, x, Y + 2.305, -0.5, MAU.kem, 0.18) // mái bạt sọc
      BOX(P, 1.8, 0.8, 0.8, -2.5, Y + 0.4, 0.1, GO[2]); BOX(P, 2.0, 0.1, 1.0, -2.5, Y + 0.85, 0.1, '#e6f6ff')                // quầy + lớp đá lạnh
      for (let i = 0; i < 4; i++) HAT(P, 0.2, -3.1 + i * 0.4, Y + 0.96, 0.05 + (i % 2) * 0.25, ca[i % 3], 1.6, 0.45, 0.6, 0.5 + i) // cá bày trên quầy
      BOX(P, 1.2, 0.35, 0.05, -2.5, Y + 1.8, 0.72, MAU.kem)                                                                   // bảng giá trống
      // thùng, sọt, thùng đá ở giữa bến
      BOX(P, 0.9, 0.5, 0.7, 0.2, Y + 0.25, -1.3, GO[2]); HAT(P, 0.2, 0.05, Y + 0.55, -1.3, ca[0], 1.6, 0.45, 0.6, 0.3); HAT(P, 0.2, 0.4, Y + 0.56, -1.2, ca[2], 1.6, 0.45, 0.6, 2.0)
      BOX(P, 0.9, 0.5, 0.7, 1.25, Y + 0.25, -1.4, GO[4], 0.2); BOX(P, 0.8, 0.45, 0.6, 0.75, Y + 0.73, -1.35, GO[3], -0.15)
      BOX(P, 1.0, 0.55, 0.7, 0.3, Y + 0.275, 0.9, '#6fb7e9'); BOX(P, 1.06, 0.1, 0.76, 0.3, Y + 0.6, 0.9, MAU.kem)            // thùng đá xanh
      CYL(P, 0.36, 0.32, 0.8, 1.6, Y + 0.4, 0.7, GO[1], 6); DIA(P, 0.3, 1.6, Y + 0.76, 0.7, MAU.nuoc[0], 6)                   // thùng nước
      CYL(P, 0.4, 0.28, 0.4, -0.7, Y + 0.2, 1.5, BIEN.rom[0], 6); HAT(P, 0.19, -0.75, Y + 0.44, 1.5, ca[1], 1.6, 0.45, 0.6, 1.0); HAT(P, 0.17, -0.6, Y + 0.48, 1.4, ca[0], 1.6, 0.45, 0.6, 2.4) // sọt cá
      // giá phơi lưới (bên phải)
      for (const x of [2.3, 3.85]) BOX(P, 0.1, 2.2, 0.1, x, Y + 1.1, -1.7, GO[1]); BOX(P, 1.9, 0.1, 0.1, 3.08, Y + 2.15, -1.7, GO[2])
      for (let i = 0; i < 3; i++) { const x0 = 2.4 + i * 0.47; TU(P, [x0, Y + 2.15, -1.66], [x0 + 0.45, Y + 2.15, -1.66], [x0 + 0.45, Y + 0.5 + (i % 2) * 0.2, -1.2], [x0, Y + 0.5 + (i % 2) * 0.2, -1.2], BIEN.luoi[i % 2]) }
      for (let i = 0; i < 4; i++) HAT(P, 0.1, 2.45 + i * 0.44, Y + 0.52 + (i % 2) * 0.16, -1.16, BIEN.cam)
      for (const x of [-3.7, 3.7]) CYL(P, 0.16, 0.18, 0.7, x, Y + 0.35, 1.9, GO[0], 6)                                        // cọc neo + cuộn dây
      VONG(P, 0.28, 0.08, 3.1, Y + 0.08, 1.5, BIEN.rom[2], 3, 6)
    },
  },
  {
    ma: 'bien-cong-chao', ten: 'Cổng chào bãi biển', nhom: 'cong-trinh-bien', rong: 9, sau: 3, nganSach: 800,
    chan: [[-4.3, -2.7, -0.6, 0.6], [2.7, 4.3, -0.6, 0.6]], diem: [{ x: 0, z: 1.8, nhan: 'Ra bãi biển' }],
    ve: (P, o) => {
      const mau = o.mau || o.pick(MAU.tuoi), mau2 = o.pick(MAU.tuoi)
      for (const s of [-1, 1]) {
        CYL(P, 0.55, 0.65, 0.5, s * 3.2, 0.25, 0, MAU.da[1], 6); BOX(P, 0.36, 4.0, 0.36, s * 3.2, 2.5, 0, GO[1])              // bệ đá + trụ gỗ
        for (const y of [1.3, 2.5]) BOX(P, 0.44, 0.16, 0.44, s * 3.2, y, 0, BIEN.rom[2])                                      // đai thừng
        const c = s > 0 ? mau : mau2
        VAN(P, 0.62, 2.7, 0.09, s * 3.95, 0, 0.22, c, s * -0.13, -0.1); VAN(P, 0.18, 2.4, 0.12, s * 3.93, 0.14, 0.22, MAU.kem, s * -0.13, -0.1) // ván lướt dựng bên trụ
      }
      BOX(P, 7.4, 0.3, 0.3, 0, 4.3, 0, GO[0]); BOX(P, 7.0, 0.22, 0.26, 0, 3.15, 0, GO[1])                                    // hai xà
      BOX(P, 4.6, 0.82, 0.12, 0, 3.72, 0.3, MAU.kem); for (const y of [3.28, 4.16]) BOX(P, 4.8, 0.08, 0.16, 0, y, 0.3, mau) // bảng chào để trống
      CUM(P, (Q) => { GABLE(Q, 1.0, 0.75, 8.0, 0, 0, 0, BIEN.rom[0]); GABLE(Q, 0.5, 0.42, 8.2, 0, 0.46, 0, BIEN.rom[1]) }, 0, 4.45, 0, Math.PI / 2)                                  // mái lá dọc theo xà
      const day = [[-3.0, 3.04], [-1.5, 2.55], [0, 2.4], [1.5, 2.55], [3.0, 3.04]]                                              // dây cờ võng xuống
      for (let i = 0; i < 4; i++) THANH(P, [day[i][0], day[i][1], 0.06], [day[i + 1][0], day[i + 1][1], 0.06], 0.04, BIEN.rom[2])
      for (let i = 0; i < 8; i++) { const t = (i + 0.5) / 8 * 4, k = Math.floor(t), f = t - k, x = day[k][0] + (day[k + 1][0] - day[k][0]) * f, y = day[k][1] + (day[k + 1][1] - day[k][1]) * f; CO(P, [x - 0.2, y, 0.06], [x + 0.2, y, 0.06], [x, y - 0.42, 0.06], MAU.tuoi[(i * 3) % 10]) }
      VO_QUAT(P, 0.75, 0, 5.15, 0.05, mau, MAU.kem, MAU.kem, -0.12, 0, 6)                                                       // vỏ sò lớn trên nóc
      CUM(P, (Q) => saoBien(Q, BIEN.cam), -2.75, 3.72, 0.4, 0, Math.PI / 2, 0, 0.6); CUM(P, (Q) => saoBien(Q, mau2), 2.75, 3.72, 0.4, 0, Math.PI / 2, 0.6, 0.6) // hai sao biển hai đầu bảng
    },
  },
  {
    ma: 'bien-dao-nho', ten: 'Đảo nhỏ có một cây dừa', nhom: 'cong-trinh-bien', rong: 10, sau: 10, nganSach: 800,
    // cây dừa KHÔNG vẽ ở đây: phố trồng cây của cay.js vào `choCay` (y = mặt cát chỗ trồng)
    choCay: [{ x: 0.4, y: 0.95, z: -0.3 }],
    chan: [[0.1, 0.7, -0.6, 0], [-2.6, -1.1, -1.6, -0.3]],
    diem: [{ x: 1.3, z: 0.6, nhan: 'Nghỉ dưới gốc dừa' }, { x: -0.8, z: 1.5, nhan: 'Nhặt chai thư' }],
    ve: (P, o) => {
      const vong = (r, n, sz, xoay) => cung(0, 0, r, xoay, xoay + 360 - 360 / n, n - 1).map(([x, z], i) => [x * (1 + (i % 2) * 0.07), z * sz * (1 - (i % 3) * 0.05)])
      DIA(P, 4.7, 0, 0.02, 0, MAU.nuoc[1], 10, 0, 0, 1, 0.9); DIA(P, 4.2, 0, 0.035, 0, BIEN.bot, 10, 0, 0.2, 1, 0.9)          // nước nông + vành bọt
      CHOP(P, vong(3.8, 9, 0.9, 0), 0, 0.22, BIEN.catDam, 0.9, 0.9); CHOP(P, vong(3.2, 8, 0.88, 20), 0.22, 0.6, MAU.cat, 0.72, 0.72) // cát ướt, cát khô
      KHOI(P, 1.9, 0.2, 0.55, -0.2, BIEN.catSang, 1.15, 0.26, 0.95, 0.3, 0.4, 0.5)                                            // ụ cát trên đỉnh
      const d = BIEN.daUot
      KHOI(P, 0.8, -1.85, 0.7, -0.95, d[0], 1.1, 0.95, 1, 0.5, 0.3, 0.3); KHOI(P, 0.5, -1.2, 0.6, -1.4, d[1], 1.2, 0.8, 1, 1.1, 0.9, 0.3); KHOI(P, 0.4, -2.3, 0.4, -0.3, d[2], 1.2, 0.8, 1, 0.3, 2.0, 0.2)
      khomCo(P, -1.2, 0.62, -0.5); khomCo(P, 1.6, 0.6, -1.2); khomCo(P, -0.4, 0.8, -1.0)
      CANH(P, 0.15, 0.11, [-1.9, 0.72, 1.2], [-0.2, 0.75, 1.9], GO[4], 5, true); CANH(P, 0.07, 0.05, [-1.0, 0.75, 1.55], [-0.85, 1.15, 1.35], GO[4], 4, true) // khúc gỗ trôi dạt
      CANH(P, 0.11, 0.11, [-0.95, 0.7, 1.05], [-0.6, 0.78, 1.25], '#9fe0d0', 5, true); CANH(P, 0.05, 0.05, [-0.6, 0.78, 1.25], [-0.42, 0.82, 1.35], '#9fe0d0', 4); HAT(P, 0.06, -0.4, 0.83, 1.36, GO[2]) // chai thư
      BOX(P, 0.1, 1.2, 0.1, 2.0, 1.1, 0.3, GO[1], 0.3); BOX(P, 0.9, 0.45, 0.07, 2.0, 1.5, 0.36, MAU.kem, 0.3)                 // biển gỗ trống
      BALL(P, 0.2, 0.95, 0.98, 0.25, GO[1]); BALL(P, 0.2, 1.25, 0.9, -0.1, GO[0])                                             // hai quả dừa rụng
      CUM(P, (Q) => saoBien(Q, BIEN.cam), 1.1, 0.6, 1.55, 0.5, -0.1, 0, 0.75)
      for (const [x, z, c] of [[2.3, -0.6, '#ffd3c4'], [-2.6, 1.0, '#f7c9d8'], [0.3, 2.3, '#ffe2b0']]) HAT(P, 0.15, x, 0.3 + (Math.abs(x) < 1 ? 0 : 0.02), z, c, 1.2, 0.6, 0.9, x)
    },
  },
  {
    ma: 'bien-vom-da', ten: 'Vòm đá ngoài khơi', nhom: 'cong-trinh-bien', rong: 10, sau: 4, nganSach: 800,
    chan: [[-4.7, -1.9, -1.6, 1.6], [1.6, 4.0, -1.6, 1.6]], diem: [{ x: 0, z: 3.2, nhan: 'Ngắm vòm đá' }],
    ve: (P, o) => {
      const da = ['#c9b59c', '#b8a188', '#a58f78', '#d6c4ac'], d = BIEN.daUot, K = (r, x, y, z, c, sx, sy, sz, rx, ry) => KHOI(P, r, x, y, z, da[c], sx, sy, sz, rx, ry, y < 1.2 ? 0 : -9)
      DUN(P, [[-4.0, 0], [-4.2, 1.6], [-3.8, 3.3], [-2.9, 4.4], [-1.2, 5.0], [0.8, 4.9], [2.3, 4.2], [3.2, 2.9], [3.4, 1.4], [3.3, 0], [1.9, 0], [1.8, 1.5], [1.2, 2.7], [0, 3.3], [-1.2, 3.0], [-1.9, 2.0], [-2.1, 0]], 1.9, 0, da[1]) // lõi vòm
      // các tảng đá ôm quanh lõi cho hết phẳng: chân trái ba tảng, chân phải hai tảng, nhịp trên ba tảng
      K(1.4, -3.45, 0.9, 0.1, 2, 1.0, 1.0, 1.15, 0.4, 0.3); K(1.2, -3.5, 2.55, -0.1, 1, 1.0, 1.0, 1.1, 1.1, 0.9); K(1.05, -2.75, 3.95, 0.1, 0, 1.15, 0.9, 1.15, 0.3, 1.7)
      K(1.25, 2.95, 0.8, 0, 2, 1.0, 1.0, 1.2, 0.8, 0.5); K(1.05, 2.9, 2.5, 0.1, 1, 1.0, 1.05, 1.15, 0.2, 2.2)
      K(0.95, -1.15, 4.65, 0, 3, 1.5, 0.75, 1.2, 0.6, 0.2); K(0.95, 0.75, 4.65, -0.05, 1, 1.45, 0.72, 1.2, 1.3, 1.0); K(0.95, 2.15, 3.85, 0.05, 0, 1.2, 0.85, 1.15, 0.9, 2.6)
      KHOI(P, 1.1, -0.9, 5.2, 0, MAU.la[1], 1.5, 0.22, 0.85, 0.4, 0.3, -9); KHOI(P, 0.8, 0.9, 5.15, 0.1, MAU.la[2], 1.4, 0.2, 0.85, 1.0, 1.4, -9); KHOI(P, 0.6, -3.0, 4.72, 0.1, MAU.la[1], 1.3, 0.22, 1, 0.2, 2.0, -9) // thảm cỏ trên nóc
      DAI(P, [[0.6, 3.3, 1.0], [0.66, 2.7, 1.1], [0.55, 2.15, 1.08]], [0.26, 0.2, 0.05], MAU.la[0], [1, 0]); DAI(P, [[-0.9, 3.15, 1.0], [-0.96, 2.6, 1.1], [-0.88, 2.25, 1.08]], [0.22, 0.16, 0.05], MAU.la[1], [1, 0]) // dây leo rủ
      DIA(P, 2.3, -3.3, 0.03, 0, BIEN.bot, 8, 0, 0.2); DIA(P, 2.1, 2.9, 0.03, 0, BIEN.bot, 8, 0, 0.5)                          // bọt quanh chân
      KHOI(P, 0.7, -4.9, 0.15, 1.3, d[0], 1.2, 0.8, 1, 0.5, 0.3); KHOI(P, 0.55, 4.35, 0.1, 1.3, d[1], 1.2, 0.8, 1, 1.1, 0.8); KHOI(P, 0.5, 0.2, 0.05, -1.5, d[2], 1.3, 0.6, 1, 0.3, 1.9) // đá lẻ dưới nước
    },
  },

  // ═════════ THIÊN NHIÊN BIỂN (14) ═════════
  {
    ma: 'bien-san-ho-canh', ten: 'San hô cành', nhom: 'thien-nhien', rong: 3,
    ve: (P, o) => {
      const mau = o.pick(BIEN.sanHo), ngon = tron(mau, '#ffffff', 0.45)
      KHOI(P, 0.5, 0, 0.02, 0, BIEN.daUot[1], 1.3, 0.45, 1.1, 0.4, 0.6)
      // g = hướng quanh trục đứng, doc = độ ngả khỏi phương đứng; cap 0 = ngọn (nón, màu nhạt)
      const nhanh = (a, g, doc, len, r, cap) => {
        const L = cap ? len : len * 0.62, b = [a[0] + Math.cos(g) * Math.sin(doc) * L, a[1] + Math.cos(doc) * L, a[2] + Math.sin(g) * Math.sin(doc) * L]
        if (!cap) { CANH(P, r * 1.15, 0, a, b, ngon, 4); return }
        CANH(P, r, r * 0.74, a, b, mau, 5)
        nhanh(b, g + 0.8 + o.R() * 0.6, doc + 0.42 + o.R() * 0.2, len * 0.74, r * 0.78, cap - 1)
        nhanh(b, g - 0.8 - o.R() * 0.6, Math.max(0.12, doc - 0.2), len * 0.8, r * 0.78, cap - 1)
      }
      for (let i = 0; i < 3; i++) nhanh([Math.cos(i * 2.1) * 0.22, 0.12, Math.sin(i * 2.1) * 0.22], i * 2.1 + 0.3, 0.42, 0.62 + (i % 2) * 0.16, 0.15, 2)
      for (let i = 0; i < 4; i++) { const a = i * 1.6 + 0.4; HAT(P, 0.1, Math.cos(a) * 0.5, 0.2, Math.sin(a) * 0.45, ngon, 1, 1.3, 1) } // mầm non quanh gốc
    },
  },
  {
    ma: 'bien-san-ho-ban', ten: 'San hô bàn', nhom: 'thien-nhien', rong: 3,
    ve: (P, o) => {
      const mau = o.pick(BIEN.sanHo), dam = tron(mau, '#5b3a5a', 0.4), nhat = tron(mau, '#ffffff', 0.4)
      KHOI(P, 0.5, 0, 0.02, 0, BIEN.daUot[0], 1.4, 0.4, 1.2, 0.3, 0.5)
      const ban = (x, z, r, h) => {
        CANH(P, r * 0.16, r * 0.3, [x, 0.08, z], [x, h, z], dam, 6)                        // cuống loe
        CYL(P, r, r * 0.66, 0.15, x, h + 0.075, z, mau, 8); DIA(P, r * 0.7, x, h + 0.156, z, nhat, 8) // tán bàn + lòng tán nhạt
      }
      ban(0.05, -0.1, 0.9, 0.62); ban(-0.6, 0.5, 0.55, 0.34); ban(0.55, 0.3, 0.6, 1.05)
    },
  },
  {
    ma: 'bien-san-ho-nao', ten: 'San hô não', nhom: 'thien-nhien', rong: 3,
    ve: (P, o) => {
      const mau = o.pick(BIEN.sanHo), nhat = tron(mau, '#ffffff', 0.5)
      // vòm + các "con sâu" nhạt bò ngoằn ngoèo từ chân lên đỉnh = nếp gấp của san hô não
      const u = (cx, cz, r, soNep, seg, tang) => {
        const a = r * 1.12, b = r * 0.86, diem = (th, ph) => [cx + Math.sin(ph) * Math.cos(th) * a * 0.97, Math.cos(ph) * b * 0.97, cz + Math.sin(ph) * Math.sin(th) * r * 0.97]
        VOM(P, r, cx, 0, cz, mau, 1.12, 0.86, 1, seg, tang)
        for (let j = 0; j < soNep; j++) {
          const th = j / soNep * TAU + 0.2, lech = 0.34 * (j % 2 ? 1 : -1), pts = [diem(th, 1.52), diem(th + lech, 1.08), diem(th - lech * 0.6, 0.66), diem(th + lech * 0.7, 0.24)]
          for (let k = 0; k < 3; k++) CANH(P, r * 0.1, r * 0.1, pts[k], pts[k + 1], nhat, 4)
        }
        BALL(P, r * 0.22, cx, b * 0.96, cz, nhat, 1.2, 0.5, 1)
      }
      u(-0.15, 0, 0.8, 6, 8, 3)
      VOM(P, 0.4, 0.85, 0, 0.5, mau, 1.1, 0.85, 1, 6, 2); MANG(P, 0.14, 0.4, [0.85, 0.33, 0.5], [0, 1, 0], nhat, 0.4, 1.6, 0.6); MANG(P, 0.11, 0.4, [1.05, 0.22, 0.72], [0.5, 0.7, 0.5], nhat, 1.2, 1.5, 0.6)
    },
  },
  {
    ma: 'bien-rong-bien', ten: 'Rong biển', nhom: 'thien-nhien', rong: 3,
    ve: (P, o) => {
      DA8(P, 0.4, 0, 0, 0, BIEN.daUot[1], 1.5, 0.45, 1.2, 0.3, 0.4)
      for (let i = 0; i < 7; i++) {
        const a = i / 7 * TAU + o.R() * 0.5, d = 0.1 + o.R() * 0.32, x = Math.cos(a) * d, z = Math.sin(a) * d
        const h = 1.0 + o.R() * 1.1, b = i * 0.9 + o.R(), ux = Math.cos(b), uz = Math.sin(b), ph = o.R() * TAU, lech = 0.14 + o.R() * 0.1
        const pts = [], ws = []
        for (let k = 0; k <= 5; k++) { const t = k / 5, s = Math.sin(ph + t * 5.2) * lech * (0.3 + t); pts.push([x + ux * s, t * h, z + uz * s]); ws.push(0.3 * (1 - t * 0.7)) }
        DAI(P, pts, ws, BIEN.rong[i % 4], [ux, uz])                                         // dải rong uốn lượn ngay trong mặt phẳng của nó
      }
    },
  },
  {
    ma: 'bien-vo-oc', ten: 'Vỏ ốc xoắn', nhom: 'thien-nhien', rong: 3,
    ve: (P, o) => {
      const mau = o.pick(['#ffd3c4', '#ffe2b0', '#f7c9d8', '#e8d5f5']), soc = tron(mau, '#c9705a', 0.5)
      KHOI(P, 0.6, 0, 0, 0.1, BIEN.catXay, 1.5, 0.22, 1.1, 0.3, 0.7)
      const truc = (t) => [0.4 - t * 1.2, 0.42 + t * 0.4, 0.1 - t * 0.2]                     // miệng ốc ở +x, chóp chếch lên về −x
      ;[[0, 0.44], [0.3, 0.34], [0.54, 0.25], [0.73, 0.17]].forEach(([t, r], i) => { const p = truc(t); BALL(P, r, p[0], p[1], p[2], i % 2 ? soc : mau, 0.82, 1, 1) })
      CANH(P, 0.13, 0, truc(0.8), truc(1.1), soc, 5)                                        // chóp nhọn
      MANG(P, 0.34, 0.25, [0.62, 0.36, 0.38], [0.6, 0.15, 0.8], '#ff9db0', 0.3, 1, 1.25)    // miệng ốc hồng
      for (let i = 0; i < 5; i++) { const a = -0.5 + i * 0.75, p = truc(0.08); NON(P, 0.08, 0.16, p[0], p[1] + Math.cos(a) * 0.4, p[2] - Math.sin(a) * 0.36, mau, 4) } // gai vai ốc
    },
  },
  {
    ma: 'bien-vo-so-quat', ten: 'Vỏ sò quạt', nhom: 'thien-nhien', rong: 3,
    ve: (P, o) => {
      const mau = o.pick(['#ff9db0', '#ffb37a', '#f6a6d8', '#ffcf6a']), nhat = tron(mau, '#ffffff', 0.55)
      KHOI(P, 0.6, 0, 0, -0.1, BIEN.catXay, 1.5, 0.22, 1, 0.3, 0.7)
      VO_QUAT(P, 0.95, 0, 0.12, 0, mau, nhat, MAU.kem, -0.55, 0.2); BOX(P, 0.42, 0.14, 0.1, 0, 0.14, 0.03, nhat, 0.2)   // vỏ lớn dựng nghiêng + tai bản lề
      VO_QUAT(P, 0.55, 0.85, 0.07, 0.6, nhat, tron(mau, '#c9705a', 0.3), MAU.kem, -Math.PI / 2 + 0.12, 2.5, 5)        // vỏ nhỏ nằm úp
    },
  },
  {
    ma: 'bien-vo-trai-ngoc', ten: 'Vỏ trai mở có ngọc', nhom: 'thien-nhien', rong: 3,
    ve: (P, o) => {
      const mau = o.pick(['#8fa8f0', '#b99cf0', '#6fcfd8', '#f0a0c0']), dam = tron(mau, '#4f5a8a', 0.35), trong = '#fdf4f7'
      KHOI(P, 0.6, 0, 0, 0.3, BIEN.catXay, 1.5, 0.2, 1.2, 0.3, 0.7)
      VO_QUAT(P, 0.9, 0, 0.34, -0.25, mau, dam, trong, Math.PI / 2 - 0.12, 0)               // mảnh dưới: lòng ngửa lên, xoè về phía trước
      VO_QUAT(P, 0.9, 0, 0.34, -0.25, mau, dam, trong, -Math.PI / 2 + 1.05, Math.PI)        // mảnh trên: mở ngả ra sau
      BALL(P, 0.2, 0, 0.42, 0.22, '#fbfbff'); HAT(P, 0.07, 0.32, 0.75, 0.3, '#fffbe0', 1, 1.5, 1) // viên ngọc + tia lấp lánh
    },
  },
  {
    ma: 'bien-sao-bien', ten: 'Sao biển', nhom: 'thien-nhien', rong: 3,
    ve: (P, o) => {
      const c1 = o.pick(['#ff8a3d', '#ff6b6b', '#ffb703']), c2 = o.pick(['#ff9db0', '#c9a0f0', '#7fd0c8'])
      CUM(P, (Q) => saoBien(Q, c1), -0.25, 0.02, 0.15, 0.4, 0, 0, 1.15)                          // con lớn nằm trên cát
      KHOI(P, 0.34, 0.75, 0.05, -0.45, MAU.da[1], 1.2, 0.9, 1, 0.5, 0.9)
      CUM(P, (Q) => saoBien(Q, c2), 0.72, 0.28, -0.16, 0.2, 0.95, 0, 0.72)                       // con nhỏ tựa vào hòn đá
    },
  },
  {
    ma: 'bien-da-ngam', ten: 'Cụm đá ngầm', nhom: 'thien-nhien', rong: 5,
    ve: (P, o) => {
      const d = BIEN.daUot
      DIA(P, 2.2, 0, 0.03, 0, BIEN.bot, 9, 0, 0.3, 1, 0.8); DIA(P, 1.85, 0, 0.045, 0, MAU.nuoc[1], 9, 0, 0.6, 1, 0.8) // vành bọt quanh chân đá
      KHOI(P, 0.95, -0.3, 0.35, 0, d[0], 1.2, 1.15, 1, 0.5, 0.3); KHOI(P, 0.7, 0.8, 0.2, 0.3, d[1], 1.15, 0.9, 1, 1.1, 0.8)
      KHOI(P, 0.5, -1.2, 0.1, 0.5, d[1], 1.2, 0.8, 1, 0.2, 1.5); KHOI(P, 0.45, 0.2, 0.1, -0.85, d[2], 1.3, 0.7, 1, 0.9, 2.2); KHOI(P, 0.36, 1.35, 0.05, -0.5, d[0], 1, 0.8, 1, 1.4, 0.5)
      MANG(P, 0.4, 0.25, [-0.3, 1.36, 0.05], [0, 1, 0.15], BIEN.rong[1], 0.5, 1.3, 0.9); MANG(P, 0.28, 0.25, [0.85, 0.8, 0.35], [0.2, 1, 0.1], BIEN.rong[0], 1.2, 1.2, 0.9) // rêu trên đỉnh
      for (const [x, y, z, nx, nz] of [[-0.55, 0.5, 0.82, -0.3, 1], [0.1, 0.35, 0.86, 0.2, 1], [1.05, 0.3, 0.9, 0.3, 1], [-1.25, 0.25, 0.92, -0.2, 1]]) MANG(P, 0.14, 0.5, [x, y, z], [nx, 0.3, nz], MAU.kem, x) // hàu bám
      DAI(P, [[-0.9, 0.5, 0.6], [-1.0, 0.85, 0.7], [-0.85, 1.2, 0.75]], [0.2, 0.16, 0.05], BIEN.rong[2], [1, 0])
    },
  },
  {
    ma: 'bien-con-cat', ten: 'Cồn cát', nhom: 'thien-nhien', rong: 6,
    ve: (P, o) => {
      KHOI(P, 1.6, -0.5, 0, 0, BIEN.catXaySang, 1.5, 0.5, 0.95, 0.3, 0.2); KHOI(P, 1.2, 1.3, 0, 0.4, BIEN.catSang, 1.3, 0.42, 0.9, 0.7, 1.1); KHOI(P, 0.8, -2.0, 0, 0.7, BIEN.catXay, 1.3, 0.36, 1, 1.2, 0.4)
      khomCo(P, -0.6, 0.7, 0.1); khomCo(P, 0.35, 0.5, -0.45); khomCo(P, 1.5, 0.42, 0.5)                          // ba khóm cỏ biển
      for (let i = 0; i < 4; i++) BOX(P, 0.09, 0.75 - (i % 2) * 0.12, 0.09, -2.2 + i * 0.75, 0.3 + (i === 1 || i === 2 ? 0.25 : 0), 0.95, GO[1])  // hàng rào chắn cát xiêu vẹo
      THANH(P, [-2.3, 0.42, 0.97], [0.15, 0.62, 0.97], 0.06, GO[4]); THANH(P, [-2.3, 0.2, 0.97], [0.15, 0.4, 0.97], 0.06, GO[4])
    },
  },
  {
    ma: 'bien-bot-song', ten: 'Dải bọt sóng', nhom: 'thien-nhien', rong: 6,
    ve: (P, o) => {
      // dài 6 theo trục x (đặt nối nhau được), sóng lăn từ −z vào bờ +z. Đặt CÙNG TÂM với ô cát ướt / ô bờ đá: mép nước của ô nằm ở z = 0, vạt bọt trườn lên dải cát ướt.
      TAM(P, 6, 1.5, 0, Y_N + 4 * E, -0.75, MAU.nuoc[1])
      CANH(P, 0.3, 0.3, [-3, 0.1, -0.75], [3, 0.1, -0.75], MAU.nuoc[0], 6, true)            // lưng sóng
      for (let i = 0; i < 8; i++) HAT(P, 0.3, -2.63 + i * 0.75, 0.34, -0.62 + (i % 2) * 0.1, BIEN.bot, 1.35, 0.42, 0.7)  // bọt trên ngọn sóng
      const mep = (z0, bien) => { const p = [[-3, -0.6], [3, -0.6]]; for (let k = 12; k >= 0; k--) p.push([-3 + k * 0.5, z0 + (k % 2 ? bien : 0) + (k % 3 ? 0 : 0.06)]); return p }
      DA_GIAC(P, mep(0.3, 0.3), Y_C + 2 * E, BIEN.bot); DA_GIAC(P, mep(0.0, 0.22), Y_C + 3 * E, BIEN.song) // vạt bọt lượn sóng trườn lên cát
      for (let i = 0; i < 4; i++) DIA(P, 0.13 + (i % 2) * 0.05, -2.2 + i * 1.5, Y_C + 2 * E, 0.85 + (i % 2) * 0.12, BIEN.bot, 6)
    },
  },
  {
    ma: 'bien-coc-hau', ten: 'Cọc gỗ bám hàu', nhom: 'thien-nhien', rong: 3,
    ve: (P, o) => {
      DIA(P, 1.1, 0, 0.03, 0, BIEN.bot, 8, 0, 0.2, 1, 0.8)
      const coc = [[-0.5, 0.1, 1.9, 0.17], [0.12, -0.22, 2.5, 0.19], [0.6, 0.3, 1.4, 0.16]]
      coc.forEach(([x, z, h, r], i) => {
        CYL(P, r * 0.88, r, h, x, h / 2, z, GO[i], 6)
        CANH(P, r * 1.06, r * 1.04, [x, 0, z], [x, 0.42, z], '#5d7252', 6)                   // vạch rêu ngang mực nước
        for (let k = 0; k < 3; k++) { const a = i * 1.7 + k * 2.1 + 0.6, c = Math.cos(a), s = Math.sin(a); MANG(P, 0.14, 0.55, [x + c * r, 0.5 + k * 0.17 + (i % 2) * 0.1, z + s * r], [c, 0.25, s], k % 2 ? MAU.kem : BIEN.bac, a) } // hàu
      })
      THANH(P, [-0.5, 1.55, 0.1], [0.12, 1.75, -0.22], 0.06, BIEN.rom[2]); THANH(P, [0.12, 1.75, -0.22], [0.6, 1.2, 0.3], 0.06, BIEN.rom[2]) // dây thừng
      VONG(P, 0.21, 0.05, 0.12, 1.78, -0.22, BIEN.rom[2], 3, 6)
    },
  },
  {
    ma: 'bien-xac-thuyen', ten: 'Xác thuyền đắm nhỏ', nhom: 'thien-nhien', rong: 5,
    ve: (P, o) => {
      KHOI(P, 1.4, -0.2, 0, 0.1, BIEN.catXay, 1.5, 0.22, 0.95, 0.3, 0.5)
      // dựng thuyền đứng thẳng (mũi về +x) rồi lật nghiêng, vùi một phần xuống cát: nửa mũi còn thân, nửa lái chỉ còn sống thuyền và xương sườn
      CUM(P, (Q) => {
        const day = [[-0.3, -0.12], [1.1, -0.1], [1.45, 0], [1.1, 0.1], [-0.3, 0.12]]
        CHOP(Q, day, 0, 0.78, GO[2], 1.12, 5.2, 0.4, 0)                                        // thân phần mũi: đáy hẹp, miệng loe
        DA_GIAC(Q, day.map(([x, z]) => [0.4 + (x - 0.4) * 0.98, z * 4.1]), 0.795, '#4a3526')   // lòng thuyền tối
        for (const s of [-1, 1]) THANH(Q, [-0.4, 0.8, s * 0.63], [1.2, 0.8, s * 0.52], 0.09, GO[0]) // mép mạn
        THANH(Q, [-1.75, 0.04, 0], [-0.3, 0.04, 0], 0.12, GO[0])                              // sống thuyền lộ ra ở phía lái
        for (let i = 0; i < 3; i++) { const x = -0.72 - i * 0.42, b = 0.6 - i * 0.1; for (const s of [-1, 1]) THANH(Q, [x, 0.04, 0], [x, 0.72 - i * 0.08, s * b], 0.08, GO[1]) } // xương sườn
        THANH(Q, [-1.5, 0.42, -0.3], [-0.4, 0.5, -0.5], 0.05, GO[3], 0.2); THANH(Q, [-1.0, 0.3, 0.22], [-0.4, 0.34, 0.38], 0.05, GO[3], 0.2) // hai tấm ván sót lại
        CANH(Q, 0.09, 0.07, [0.45, 0.3, 0], [0.3, 2.1, 0], GO[4], 5, true)                    // cột buồm gãy
        THANH(Q, [-0.25, 1.75, 0.02], [0.75, 1.5, 0.02], 0.06, GO[4])                         // xà buồm lệch
        TU(Q, [-0.2, 1.72, 0.05], [0.4, 1.57, 0.05], [0.32, 1.02, 0.05], [-0.1, 1.2, 0.05], MAU.kem) // mảnh buồm rách
      }, 0, 0.02, 0, 0.2, 0.36, 0.1)
      MANG(P, 0.2, 0.4, [1.0, 0.55, 0.5], [0, 0.6, 1], BIEN.rong[1], 0.4); DAI(P, [[-1.2, 0.55, 0.15], [-1.25, 0.28, 0.2], [-1.15, 0.05, 0.3]], [0.2, 0.16, 0.06], BIEN.rong[0], [1, 0]) // rêu, rong
    },
  },
  {
    ma: 'bien-hom-kho-bau', ten: 'Hòm kho báu vùi cát', nhom: 'thien-nhien', rong: 3,
    ve: (P, o) => {
      KHOI(P, 0.95, 0.05, 0, 0, BIEN.catXay, 1.35, 0.28, 1.1, 0.4, 0.2)
      CUM(P, (Q) => {
        BOX(Q, 1.2, 0.66, 0.8, 0, 0.33, 0, GO[2]); BOX(Q, 1.26, 0.1, 0.86, 0, 0.62, 0, GO[0])       // thân + vành miệng
        for (const x of [-0.45, 0.45]) BOX(Q, 0.13, 0.6, 0.84, x, 0.3, 0, BIEN.vang)               // đai vàng
        BOX(Q, 0.2, 0.24, 0.08, 0, 0.5, 0.42, BIEN.vang)                                            // khoá
        NAP_VOM(Q, 1.24, 0.42, 0, 0.67, -0.42, GO[1], 1.75, 0.7)                                    // nắp vòm mở ngả ra sau
        BOX(Q, 1.06, 0.1, 0.66, 0, 0.66, 0, BIEN.vang)                                              // lớp vàng đầy miệng hòm
        for (const [x, z, c] of [[-0.3, 0.1, '#ffe27a'], [0.1, -0.12, '#ffd23f'], [0.36, 0.14, '#ffe27a'], [-0.05, 0.2, '#fff0a8']]) HAT(Q, 0.15, x, 0.75, z, c, 1, 0.45, 1, x * 3)
        HAT(Q, 0.13, 0.26, 0.82, -0.12, '#ff5a7a', 1, 1.2, 1); HAT(Q, 0.11, -0.34, 0.8, -0.14, '#4fc3f7', 1, 1.2, 1) // hai viên ngọc
      }, 0, 0.02, 0, 0.3, -0.12, 0.2)
      for (const [x, z] of [[0.95, 0.75], [1.15, 0.45], [0.7, 0.95]]) HAT(P, 0.13, x, 0.08, z, BIEN.vang, 1, 0.35, 1, x * 2)   // đồng vàng rơi ra cát
    },
  },

  // ═════════ Ô BIỂN (8) ═════════
  {
    ma: 'bien-bai-cat', ten: 'Ô bãi cát', nhom: 'o-bien', rong: 6, nganSach: 60, khongNguoiMau: true,
    ve: (P) => oCat(P),
  },
  {
    ma: 'bien-cat-vo-so', ten: 'Ô cát có vỏ sò và vệt sóng', nhom: 'o-bien', rong: 6, nganSach: 60, khongNguoiMau: true,
    ve: (P, o) => {
      oCat(P)
      for (let i = 0; i < 3; i++) TAM(P, 3.4 - i * 0.6, 0.16, -0.5 + i * 0.4 + (o.R() - 0.5), Y_C + E, -1.9 + i * 1.2, BIEN.catDam, 0.14 - i * 0.12) // vệt sóng để lại
      TAM(P, 1.6, 0.5, 1.3, Y_C + E, 2.0, BIEN.catSang, 0.4); TAM(P, 1.2, 0.4, -1.7, Y_C + E, 1.6, BIEN.catSang, -0.3)                                      // mảng cát khô sáng
      const vo = ['#ffb9a8', '#f3a9c8', '#ffd08a', '#cdb4f0'], k = Math.floor(o.R() * 4)
      for (let i = 0; i < 3; i++) HAT(P, 0.22, -1.9 + i * 1.7 + o.R() * 0.5, Y_C + 0.05, 1.3 - i * 1.3 + o.R() * 0.5, vo[(i + k) % 4], 1.25, 0.5, 0.9, o.R() * 3)
    },
  },
  {
    ma: 'bien-cat-uot', ten: 'Ô cát ướt mép sóng', nhom: 'o-bien', rong: 6, nganSach: 60, khongNguoiMau: true, nuoc: 'X',
    // nửa cát (+z) nửa nước (−z), mép nước chạy dọc trục x qua giữa ô
    ve: (P, o) => {
      oBo(P)
      TAM(P, 1.3, 0.13, -1.6 + o.R(), Y_N + 3 * E, -1.9, BIEN.song); TAM(P, 1.0, 0.13, 0.8 + o.R(), Y_N + 3 * E, -2.45, BIEN.song); TAM(P, 0.9, 0.1, -0.8 + o.R() * 1.6, Y_C + 2 * E, 0.45, BIEN.bot)
    },
  },
  {
    ma: 'bien-nuoc-nong', ten: 'Ô nước nông', nhom: 'o-bien', rong: 6, nganSach: 60, khongNguoiMau: true, nuoc: 'TPDX',
    ve: (P, o) => {
      oNuoc(P)
      DA_GIAC(P, mang(-0.9, 0.7, 1.5, 0.7, 10), Y_N + E, MAU.nuoc[1]); DA_GIAC(P, mang(1.5, -1.5, 1.0, 0.75, 40), Y_N + E, MAU.nuoc[1])       // vùng cạn sáng màu
      for (let i = 0; i < 4; i++) TAM(P, 0.9 + o.R() * 0.6, 0.13, -2 + o.R() * 4, Y_N + 3 * E, -2.3 + i * 1.5 + o.R() * 0.3, BIEN.song)       // gợn sóng
    },
  },
  {
    ma: 'bien-nuoc-sau', ten: 'Ô nước sâu', nhom: 'o-bien', rong: 6, nganSach: 60, khongNguoiMau: true, nuoc: 'TPDX',
    ve: (P, o) => {
      oNuoc(P, BIEN.sau)
      DA_GIAC(P, mang(0.8, 0.9, 1.6, 0.7, 20), Y_N + E, BIEN.sauDam); DA_GIAC(P, mang(-1.5, -1.4, 1.1, 0.75, 50), Y_N + E, BIEN.sauDam)       // vùng sâu sẫm màu
      for (let i = 0; i < 3; i++) { const x = -1.9 + o.R() * 3.6, z = -2.1 + i * 1.9 + o.R() * 0.4; TAM(P, 1.3, 0.16, x, Y_N + 3 * E, z, BIEN.song); TAM(P, 0.6, 0.1, x + 0.2, Y_N + 4 * E, z + 0.14, BIEN.bot) } // ngọn sóng
    },
  },
  {
    ma: 'bien-bo-da', ten: 'Ô bờ đá', nhom: 'o-bien', rong: 6, nganSach: 60, khongNguoiMau: true, nuoc: 'X',
    // bờ thẳng như ô cát ướt (thay được cho nhau), thêm ba tảng đá nằm ngay mép nước
    ve: (P, o) => {
      oBo(P)
      const d = BIEN.daUot
      DA8(P, 0.85, -1.6, 0.16, -0.25, d[0], 1.2, 0.95, 1, 0.955, 0.3, Y_N); DA8(P, 0.6, -0.2, 0.1, 0.35, d[1], 1.3, 0.85, 1, 0.955, 1.4, Y_N); DA8(P, 0.95, 1.3, 0.18, -0.35, d[2], 1.1, 0.95, 1.1, 0.955, 2.6, Y_N) // mỗi tảng ngửa một mặt lên
    },
  },
  {
    ma: 'bien-goc-loi', ten: 'Ô góc bãi lồi', nhom: 'o-bien', rong: 6, nganSach: 60, khongNguoiMau: true, nuoc: 'TX',
    // cát chỉ còn một phần tư hình tròn ở góc (+x, +z); biển ôm quanh
    ve: (P) => {
      oNuoc(P)
      DA_GIAC(P, quat(3, 3, 3 + NONG, 180, 270, 5), Y_N + E, MAU.nuoc[1]); DA_GIAC(P, quat(3, 3, 3 + BOT, 180, 270, 5), Y_N + 2 * E, BIEN.bot)
      CHOP(P, quat(3, 3, 3, 180, 270, 5), Y_N - 0.02, Y_C, MAU.cat); DA_GIAC(P, vanh(3, 3, 3 - UOT, 3, 180, 270, 5), Y_C + E, BIEN.catDam)
    },
  },
  {
    ma: 'bien-goc-lom', ten: 'Ô góc bãi lõm', nhom: 'o-bien', rong: 6, nganSach: 60, khongNguoiMau: true, nuoc: 'TX', goc: 'lom',
    // biển chỉ là một phần tư hình tròn ở góc (−x, −z); còn lại là cát
    ve: (P) => {
      oNuoc(P)
      DA_GIAC(P, quat(-3, -3, 3, 0, 90, 4), Y_N + E, MAU.nuoc[1]); DA_GIAC(P, quat(-3, -3, 3 - NONG, 0, 90, 4), Y_N + 2 * E, MAU.nuoc[0]); DA_GIAC(P, vanh(-3, -3, 3 - BOT, 3, 0, 90, 4), Y_N + 3 * E, BIEN.bot)
      CHOP(P, [[-3, 3], [3, 3], [3, -3], ...cung(-3, -3, 3, 0, 90, 4)], Y_N - 0.02, Y_C, MAU.cat); DA_GIAC(P, vanh(-3, -3, 3, 3 + UOT, 0, 90, 4), Y_C + E, BIEN.catDam)
    },
  },

  // ═════════ GHÉP THỬ ═════════
  {
    ma: 'bien-ghep-goc-bai', ten: 'Ghép thử: một góc bãi biển', nhom: 'ghep', rong: 30, khongNganSach: true, khongNguoiMau: true,
    ve: (P, o) => {
      const S = 'nuoc-sau', N = 'nuoc-nong', B = 'cat-uot', C = 'bai-cat', V = 'cat-vo-so'
      // lưới 5 × 5 ô, hàng trên cùng là ngoài khơi (−z). Mũi đất bên phải: góc lồi nằm trên góc lõm.
      ;[
        [S, S, S, S, S],
        [N, N, N, 'goc-loi', B],
        [B, 'bo-da', B, 'goc-lom', C],
        [C, V, C, V, C],
        [V, C, C, C, V],
      ].forEach((hang, j) => hang.forEach((ma, i) => datO(P, o, ma, (i - 2) * O_BIEN, (j - 2) * O_BIEN)))
      const tren = new Set(['vom-da', 'dao-nho', 'da-ngam', 'cau-tau', 'san-ho-ban', 'san-ho-canh', 'san-ho-nao', 'rong-bien', 'coc-hau', 'bot-song']) // món nằm trên mặt nước / tự theo mức ô: không nâng
      for (const [ma, x, z, ry] of [
        // ngoài khơi
        ['vom-da', 7.2, -13.2], ['dao-nho', -8.6, -9], ['da-ngam', 13, -9.6], ['cau-tau', 0, -5], ['xac-thuyen', -12.6, -2.1, 0.5],
        ['san-ho-ban', 4.5, -8.4], ['san-ho-canh', 6.6, -10.3], ['san-ho-nao', 3.6, -5.6], ['rong-bien', -3.2, -4.4], ['coc-hau', -4.6, -1.7],
        ['bot-song', -12, 0], ['bot-song', 12, -6],
        // mũi đất
        ['hai-dang', 12, -3.4], ['gia-phoi-luoi', 11.6, 1.3], ['thuyen-up', 6.6, 0.6, 0.4],
        // bãi cát
        ['o-che', -9, 4.6], ['khan-dep', -6.3, 5.6], ['lau-dai-cat', -3.5, 4.4], ['xo-xeng', -2.2, 6.2], ['phao-bong', -12.2, 3.1], ['bien-bao-boi', 2.6, 2.6],
        ['choi-cuu-ho', 5.6, 5.6], ['lua-trai', 12, 6], ['luoi-bong-chuyen', -7.2, 10.5], ['vong', 4, 11.4], ['quan-nuoc-dua', 9.6, 10.8], ['van-luot', -13.2, 8.8],
        ['cong-chao', 0, 14.2], ['hom-kho-bau', -12.6, 13.3, -0.4], ['con-cat', 11.6, 13.9], ['vo-oc', 1.8, 7.6], ['vo-so-quat', -13.2, 6], ['sao-bien', -7.4, 2.2], ['vo-trai-ngoc', 13.6, 9],
      ]) datO(P, o, ma, x, z, ry, tren.has(ma) ? 0 : Y_C)
    },
  },
]
// đặt một mục của chính file này (mã bỏ đầu `bien-`) vào mục ghép thử; y = nâng lên (món nằm trên cát thì nâng bằng mặt cát)
function datO(P, o, ma, x, z, ry = 0, y = 0) { const Q = []; datMon(Q, DANH_MUC.find((m) => m.ma === 'bien-' + ma), x, z, o, ry); for (const g of Q) { if (y) g.translate(0, y, 0); P.push(g) } }
