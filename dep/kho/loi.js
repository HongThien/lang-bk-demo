// KHO HÌNH LÀNG BK — LÕI DÙNG CHUNG. Mọi mảng (nhân vật, nhà, xe, cây, trang trí…) dựng hình bằng các hàm ở đây.
// Luật đầy đủ: PHONG-CACH.md cùng thư mục. File này do phiên điều phối giữ; phiên của từng mảng KHÔNG sửa
// (cần thêm thì ghi một dòng "CẦN THÊM Ở LÕI: …" ở đầu file của mảng mình và tạm viết hàm ngay trong file đó).
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }

// Mọi hình của phố là hình khối tô màu ở ĐỈNH, gộp lại thành ít mesh, dùng chung MỘT vật liệu ⇒ không ảnh, không vật liệu riêng.
// LAM_MIN.f: bản ĐẸP gắn hàm làm mịn khối vào đây (dep/min.js); để trống thì hình giữ nguyên như trước.
export const LAM_MIN = { f: null }
export function colored(g, color) {
  if (LAM_MIN.f) g = LAM_MIN.f(g)
  g = g.index ? g.toNonIndexed() : g
  const n = g.attributes.position.count, c = new THREE.Color(color), a = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3))
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k)
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2))
  return g
}
// P = mảng các mảnh hình của một món. (x, y, z) là TÂM của khối; ry = xoay quanh trục đứng.
export const BOX = (P, w, h, d, x, y, z, col, ry = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (ry) g.rotateY(ry); g.translate(x, y, z); P.push(colored(g, col)) }
export const CYL = (P, rt, rb, h, x, y, z, col, seg = 8) => { const g = new THREE.CylinderGeometry(rt, rb, h, seg); g.translate(x, y, z); P.push(colored(g, col)) }
export const BALL = (P, r, x, y, z, col, sx = 1, sy = 1, sz = 1) => { const g = new THREE.IcosahedronGeometry(r, 0); g.scale(sx, sy, sz); g.translate(x, y, z); P.push(colored(g, col)) }
export function GABLE(P, w, h, d, x, y, z, col) { // mái 2 dốc, đỉnh mái dọc theo z; y = đáy mái
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath()
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(x, y, z - d / 2); P.push(colored(g, col))
}
export function HIP(P, w, h, d, x, y, z, col) { // mái chóp; y = đáy mái
  const g = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4); g.rotateY(Math.PI / 4); g.scale(w, h, d); g.translate(x, y + h / 2, z); P.push(colored(g, col))
}
// bánh xe: trụ nằm ngang, trục theo x
export const BANH = (P, r, w, x, y, z, col, seg = 10) => { const g = new THREE.CylinderGeometry(r, r, w, seg); g.rotateZ(Math.PI / 2); g.translate(x, y, z); P.push(colored(g, col)) }
// hình bất kỳ của three (đã xoay / dời sẵn) → tô màu rồi đưa vào món
export const THEM = (P, g, col) => { P.push(colored(g, col)) }
export const gop = (P) => { if (!P.length) return null; const g = mergeGeometries(P, false); for (const p of P) p.dispose(); return g }
// đặt MỘT món của kho (một mục DANH_MUC) vào mảng hình P tại (x, z), xoay ry quanh trục đứng, phóng s lần, nâng lên y
export function datMon(P, mon, x, z, o, ry = 0, s = 1, y = 0) {
  const Q = []; mon.ve(Q, o)
  for (const g of Q) { if (s !== 1) g.scale(s, s, s); if (ry) g.rotateY(ry); g.translate(x, y, z); P.push(g) }
}
// ── HÀM DỰNG HÌNH DÙNG CHUNG (gom 26/12 từ các mảng; file mới thì nhập từ đây, không chép lại) ──
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _q = new THREE.Quaternion(), _Y = new THREE.Vector3(0, 1, 0)
// hộp xoay tự do: xoay quanh x (rx) rồi z (rz) rồi trục đứng (ry); (x, y, z) là tâm — 12 tam giác
export const HOPX = (P, w, h, d, x, y, z, col, rx = 0, rz = 0, ry = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col) }
// thanh nối điểm a → b ([x, y, z]), dày t. seg = 0: thanh vuông (12 tam giác); seg > 0: ống tròn seg cạnh hở hai đầu (2 × seg)
export const THANH = (P, a, b, t, col, seg = 0) => {
  _a.set(a[0], a[1], a[2]); _b.set(b[0], b[1], b[2]); const L = _a.distanceTo(_b)
  const g = seg ? new THREE.CylinderGeometry(t / 2, t / 2, L, seg, 1, true) : new THREE.BoxGeometry(t, L, t)
  _q.setFromUnitVectors(_Y, _b.sub(_a).normalize()); g.applyQuaternion(_q)
  g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); THEM(P, g, col)
}
// nón / chóp nối điểm đáy a → đỉnh b, bán kính đáy r (sừng, gai, mỏ, móng) — 2 × seg tam giác
export const GAI = (P, a, b, r, col, seg = 4) => {
  _a.set(a[0], a[1], a[2]); _b.set(b[0], b[1], b[2]); const L = _a.distanceTo(_b)
  const g = new THREE.ConeGeometry(r, L, seg); _q.setFromUnitVectors(_Y, _b.sub(_a).normalize()); g.applyQuaternion(_q)
  g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); THEM(P, g, col)
}
// cột đứng hở hai đầu, đáy ở y0 (2 × seg tam giác) — chỉ dùng khi đầu cột có thứ khác che
export const COT = (P, r, h, x, y0, z, col, seg = 6, rTren = r) => { const g = new THREE.CylinderGeometry(rTren, r, h, seg, 1, true); g.translate(x, y0 + h / 2, z); THEM(P, g, col) }
// trụ nằm ngang, trục theo 'x' hoặc 'z'; (x, y, z) là tâm; ho = true thì hở hai đầu
export const TRUN = (P, r, L, x, y, z, col, seg = 6, truc = 'x', ho = false, r2 = r) => { const g = new THREE.CylinderGeometry(r2, r, L, seg, 1, ho); if (truc === 'x') g.rotateZ(-Math.PI / 2); else g.rotateX(Math.PI / 2); g.translate(x, y, z); THEM(P, g, col) }
// nón đứng, đáy ở y0 (2 × seg tam giác)
export const NON = (P, r, h, x, y0, z, col, seg = 6) => CYL(P, 0, r, h, x, y0 + h / 2, z, col, seg)
// vòm nửa cầu không đáy, đáy vòm ở y0 (3 × seg tam giác)
export const VOM = (P, r, x, y0, z, col, seg = 6, sy = 1, sx = 1, sz = 1) => { const g = new THREE.SphereGeometry(r, seg, 2, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(sx, sy, sz); g.translate(x, y0, z); THEM(P, g, col) }
// hạt 8 mặt (hoa nhỏ, quả, núm) — 8 tam giác
export const HAT = (P, r, x, y, z, col, sx = 1, sy = 1, sz = 1) => { const g = new THREE.OctahedronGeometry(r, 0); g.scale(sx, sy, sz); g.translate(x, y, z); THEM(P, g, col) }
// đĩa phẳng nằm ngang nhìn từ trên (seg tam giác)
export const DIA = (P, r, x, y, z, col, seg = 8) => { const g = new THREE.CircleGeometry(r, seg); g.rotateX(-Math.PI / 2); g.translate(x, y, z); THEM(P, g, col) }
// tấm phẳng chữ nhật nằm ngang nhìn từ trên, rộng w (x) sâu d (z) — 2 tam giác
export const TAM = (P, w, d, x, y, z, col, ry = 0) => { const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col) }
// vành rỗng lòng (thành giếng, thành bể): bán kính ngoài rN, trong rT, cao h, đáy ở y0 (6 × seg tam giác)
export const VANH = (P, rN, rT, h, x, y0, z, col, seg = 8) => {
  let g = new THREE.LatheGeometry([new THREE.Vector2(rN, 0), new THREE.Vector2(rN, h), new THREE.Vector2(rT, h), new THREE.Vector2(rT, 0)], seg)
  g = g.toNonIndexed(); g.computeVertexNormals(); g.translate(x, y0, z); THEM(P, g, col)
}
// vòng xuyến: nam = true thì nằm ngang, không thì dựng đứng nhìn từ +z (6 × seg tam giác)
export const VONG = (P, R, t, x, y, z, col, seg = 8, nam = false) => { const g = new THREE.TorusGeometry(R, t, 3, seg); if (nam) g.rotateX(Math.PI / 2); g.translate(x, y, z); THEM(P, g, col) }
// hình phẳng đùn dày: pts = [[x, y], …] trong mặt đứng XY, dày `day` theo z; nam = true thì đặt nằm (mặt hình ngửa lên trời)
export const DUN = (P, pts, day, x, y, z, col, ry = 0, nam = false) => {
  const s = new THREE.Shape(); pts.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]))); s.closePath()
  const g = new THREE.ExtrudeGeometry(s, { depth: day, bevelEnabled: false }); g.translate(0, 0, -day / 2)
  if (nam) g.rotateX(-Math.PI / 2); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col)
}
// hai bộ điểm cho DUN: ngôi sao năm cánh bán kính R, trái tim cỡ s
export const SAO = (R) => Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.45 : R; return [r * Math.cos(a), r * Math.sin(a)] })
export const TIM = (s) => [[0, -0.5], [0.5, 0.05], [0.5, 0.3], [0.28, 0.5], [0, 0.3], [-0.28, 0.5], [-0.5, 0.3], [-0.5, 0.05]].map((p) => [p[0] * s, p[1] * s])
// làm tối / làm nhạt một màu đi k (0…1), trả về mã màu '#rrggbb'
export const toi = (mau, k = 0.2) => '#' + new THREE.Color(mau).multiplyScalar(1 - k).getHexString()
export const nhat = (mau, k = 0.2) => '#' + new THREE.Color(mau).lerp(new THREE.Color('#fffdf6'), k).getHexString()

export const demTamGiac = (g) => (g ? (g.index ? g.index.count : g.attributes.position.count) / 3 : 0)

// Bảng màu chung. Món nào cũng lấy màu từ đây (hoặc nhận màu qua tham số); màu riêng của một mảng thì khai báo ở đầu file mảng đó.
export const MAU = {
  co: ['#a8dd8c', '#b4e39a', '#bfe8a6', '#9fd67e'], la: ['#4fa35a', '#5fb869', '#6cc27a', '#7fd08a'], hoaAnhDao: '#ffb7c5',
  go: ['#7a5530', '#8a5a3c', '#a8763f', '#c98b5e', '#d9a877'], da: ['#8d889c', '#9a95a8', '#a9a4b8', '#e8e4f0'],
  duong: '#f3e3c3', vien: '#fff6e0', gach: ['#fbe9d0', '#f3d9bb'], cat: '#f6e7b8', nuoc: ['#7fd0f5', '#93dbfa', '#8fd3ff'],
  tuong: ['#f6dcae', '#f0b8bc', '#bcdcee', '#d4ecb9', '#f9e598', '#dcc8f2', '#f7bd8f', '#fbf4e6', '#c9e7e0'],
  mai: ['#b5523b', '#6b8fb5', '#4f7f5a', '#8a5a44', '#58606f', '#c9a227', '#a04668'],
  tuoi: ['#ff8fab', '#ffb703', '#6fb7e9', '#7ccf8a', '#a48be0', '#ff7b54', '#5fc4c0', '#ffd23f', '#ff6b8b', '#a78bfa'],
  trang: '#ffffff', kem: '#fff8e8', den: '#2b2440', xam: ['#444a58', '#5b5270', '#999999', '#dddddd'], kinh: '#7fb4d6', denVang: '#fff2b3', kimLoai: '#c9ccd6', vang: '#f5c542',
}

// ── NHUỘM: phần TRẮNG TINH (#fff) của một hình là phần "nhận màu" (áo, tóc, thân xe…); màu khác thì giữ nguyên. ──
// Bản tĩnh (trang xem kho, ảnh đại diện): đổi thẳng màu đỉnh trắng thành `mau`.
export function nhuomTrang(g, mau) {
  const a = g.attributes.color.array, c = new THREE.Color(mau)
  for (let i = 0; i < a.length; i += 3) if (a[i] > 0.995 && a[i + 1] > 0.995 && a[i + 2] > 0.995) { a[i] = c.r; a[i + 1] = c.g; a[i + 2] = c.b }
  return g
}
// Bản động (InstancedMesh trong phố): mỗi bản một màu qua setColorAt; shader chỉ nhuộm đỉnh trắng tinh.
export function vatLieuNhuom() {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true })
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <color_vertex>',
      '#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\n  if (min(color.r, min(color.g, color.b)) < 0.995) vColor.rgb = color.rgb;\n#endif')
  }
  return m
}
