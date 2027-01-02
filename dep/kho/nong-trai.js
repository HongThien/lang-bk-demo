// KHO HÌNH — MẢNG NÔNG TRẠI. Luật: PHONG-CACH.md. 3 nhóm: cay-trong (14 loại, mỗi loại ba giai đoạn) · cong-trinh (10) · do-le (6), thêm 1 mục ghép thử.
// Chưa có gì của file này được ../main.js nhập.
// Món đặt ở gốc toạ độ, đáy ở y = 0, MẶT TRƯỚC hướng +z.
// CÂY TRỒNG (nhom 'cay-trong'): mỗi loại MỘT mục. `ve(P, o)` vẽ giai đoạn `o.giaiDoan`: 1 = mầm · 2 = đang lớn · 3 = chín (thu hoạch được),
//   là MỘT khóm đặt ở gốc toạ độ, vừa trong ô đất 1 × 1 (đầu lá chờm khỏi ô không quá 0,07), mỗi giai đoạn ≤ NS_GIAI_DOAN tam giác. KHÔNG truyền `giaiDoan` thì vẽ cả ba
//   giai đoạn cạnh nhau, cách nhau 1,3 theo x (để trang xem thấy đủ). Khóm KHÔNG kèm đất: đất là mục `nt-luong-dat` / `nt-luong-tuoi`
//   (ô 1 × 1, mặt trên cao Y_LUONG) ⇒ trồng lên luống thì nâng khóm lên Y_LUONG (`datMon(…, y = Y_LUONG)`). `caoChin` = chiều cao giai đoạn 3.
//   Khóm không dùng ngẫu nhiên: cùng loại, cùng giai đoạn thì hình giống hệt nhau (phố dựng một hình rồi nhân bản cả ruộng, tự xoay từng khóm).
// CÔNG TRÌNH (nhom 'cong-trinh', `nganSach: 800`): có `rong`, `sau`, `chan` (hộp cản `[[x0, x1, z0, z1], …]`), `diem` (chỗ đứng làm việc, ngoài hộp cản).
//   Chuồng có `choThu: [{ x, z }]` (chỗ phố đặt con thú; thú thuộc mảng khác). Cối xay nước có `quay` (tâm và trục quay của bánh xe nước).
// Mọi biển, bảng để TRỐNG phần chữ (mặt kem). Phần "màu của em / của lớp" lấy `o.mau`, không truyền thì rút trong MAU.tuoi.
// CẦN THÊM Ở LÕI (đang viết tạm ở khối HÀM TẠM): LUOI lá nhọn 3 tam giác nối gốc → ngọn · LA lá dẹt có sống 6 tam giác, uốn cong được
//   · THOI khối thoi nối hai điểm (bắp ngô, quả dài, bông lúa) · QUA khối 8 mặt ngửa một mặt lên (quả tròn rẻ, không nhọn như HAT) · MUI khối cầu múi hai màu
//   · NHOM đặt một cụm hình do hàm vẽ, xoay được ba trục (như datMon nhưng nhận hàm) · rao hàng rào gỗ cọc + thanh ngang nối hai điểm (bỏ được cọc đầu / cuối để nối đoạn).
// ĐỒ LẺ (nhom 'do-le'): luống đất có `matTren` (= Y_LUONG). GHÉP THỬ (nhom 'ghep') chỉ để soi các mục đứng cạnh nhau, phố không dùng.
import * as THREE from 'three'
import { BOX, CYL, BALL, GABLE, HIP, THEM, HOPX, THANH, COT, TRUN, NON, VOM, DIA, TAM, VANH, VONG, DUN, toi, datMon, MAU } from './loi.js'

export const NGAN_SACH = 200
export const NS_GIAI_DOAN = 80   // một giai đoạn của một khóm cây trồng
export const Y_LUONG = 0.1       // mặt trên của ô luống đất
export const CACH_GIAI_DOAN = 1.3

// ── HÀM TẠM (chờ đưa vào lõi) ──
const TAU = Math.PI * 2
const V3 = (p) => new THREE.Vector3(p[0], p[1], p[2])
const _Yv = new THREE.Vector3(0, 1, 0), _Xv = new THREE.Vector3(1, 0, 0)
// khung của một lá / quả nối a → b: d = hướng, s = bề ngang (nằm ngang), n = phía "mặt trên" (ngửa lên trời)
function khung(a, b) {
  const A = V3(a), B = V3(b), d = B.clone().sub(A); d.normalize()
  const s = new THREE.Vector3().crossVectors(d, _Yv); if (s.lengthSq() < 1e-6) s.copy(_Xv); s.normalize()
  const n = new THREE.Vector3().crossVectors(s, d).normalize()
  return { A, B, d, s, n }
}
// khối từ điểm và mặt tam giác (thứ tự đỉnh của mỗi mặt đã xếp cho mặt quay ra ngoài)
function khoi(P, pts, tris, col) {
  const pos = []
  for (const t of tris) for (const i of t) pos.push(pts[i].x, pts[i].y, pts[i].z)
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); THEM(P, g, col)
}
// lá nhọn (lá lúa, lá ngô, lá cà rốt): gốc a rộng w, thu nhọn về ngọn b; mặt rộng ngửa lên — 3 tam giác (hở ở gốc)
function LUOI(P, a, b, w, col, day = 0.35) {
  const { A, B, s, n } = khung(a, b)
  khoi(P, [A.clone().addScaledVector(s, -w / 2), A.clone().addScaledVector(s, w / 2), A.clone().addScaledVector(n, -w * day), B], [[0, 1, 3], [1, 2, 3], [2, 0, 3]], col)
}
// lá dẹt có sống: gốc a, ngọn b, chỗ rộng nhất w ở khoảng t; vong > 0 thì lá vồng lên, < 0 thì khum úp — 6 tam giác
function LA(P, a, b, w, col, vong = 0, t = 0.45, day = 0.22) {
  const { A, B, s, n } = khung(a, b), m = A.clone().lerp(B, t).addScaledVector(n, vong)
  khoi(P, [A, B, m.clone().addScaledVector(s, -w / 2), m.clone().addScaledVector(s, w / 2), m.clone().addScaledVector(n, -w * day)],
    [[0, 3, 2], [1, 2, 3], [0, 4, 3], [0, 2, 4], [1, 3, 4], [1, 4, 2]], col)
}
// khối thoi nối a → b: chỗ phình bán kính r ở khoảng t, seg cạnh; dep < 1 thì ép dẹt — 2 × seg tam giác
function THOI(P, a, b, r, col, seg = 4, t = 0.5, dep = 1) {
  const { A, B, s, n } = khung(a, b), m = A.clone().lerp(B, t), pts = [A, B], tris = []
  for (let i = 0; i < seg; i++) { const g = i / seg * TAU + Math.PI / seg; pts.push(m.clone().addScaledVector(s, Math.cos(g) * r).addScaledVector(n, Math.sin(g) * r * dep)) }
  for (let i = 0; i < seg; i++) { const j = (i + 1) % seg; tris.push([0, 2 + i, 2 + j], [1, 2 + j, 2 + i]) }
  khoi(P, pts, tris, col)
}
// quả tròn rẻ: khối 8 mặt xoay cho một MẶT ngửa lên (nhìn tròn trịa hơn HAT chĩa đỉnh) — 8 tam giác
const _qQua = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 1, 1).normalize(), _Yv)
function QUA(P, r, x, y, z, col, sx = 1, sy = 1, sz = 1, ry = 0) {
  const g = new THREE.OctahedronGeometry(r, 0); g.applyQuaternion(_qQua); g.scale(sx, sy, sz); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col)
}
// đặt một cụm hình do hàm `ve` dựng: phóng s, xoay quanh x (rx) rồi z (rz) rồi trục đứng (ry), dời tới (x, y, z)
function NHOM(P, ve, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1 } = {}) {
  const Q = []; ve(Q)
  for (const g of Q) { if (s !== 1) g.scale(s, s, s); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); P.push(g) }
}
// khối cầu chia n múi, tô màu xen kẽ; trục múi nằm theo x (dưa hấu sọc) — 4 × n tam giác
function MUI(P, r, x, y, z, cols, n = 6, sx = 1, sy = 1, sz = 1, ry = 0) {
  const R = r * 0.87, h = r * 0.5, cy = Math.cos(ry), sn = Math.sin(ry)
  const p = (px, py, pz) => { px *= sx; py *= sy; pz *= sz; return new THREE.Vector3(x + px * cy + pz * sn, y + py, z - px * sn + pz * cy) }
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU, b = (i + 1) / n * TAU
    khoi(P, [p(r, 0, 0), p(-r, 0, 0), p(h, R * Math.cos(a), R * Math.sin(a)), p(h, R * Math.cos(b), R * Math.sin(b)), p(-h, R * Math.cos(a), R * Math.sin(a)), p(-h, R * Math.cos(b), R * Math.sin(b))],
      [[0, 2, 3], [2, 4, 5], [2, 5, 3], [1, 5, 4]], cols[i % cols.length])
  }
}

// ── màu riêng của mảng ──
const GO = MAU.go, LA_ = MAU.la
const NT = {
  dat: '#a0714a', datSang: '#b5855b', datUot: '#70492f', datUotSang: '#85593a',
  mam: '#a9e06b', non: '#8fd163', xanh: '#5fb869', dam: '#3f8f4e', vangLa: '#c8c44e',
  lua: '#f2c230', luaDam: '#dba520', rom: ['#e9c46a', '#f1d488', '#d6ad52'],
  ngo: '#ffd23f', camRot: '#f58a1f', camDam: '#e0741a', do: '#e5484d', doDam: '#c93a40', hong: '#f06292',
  bi: '#f28c28', biDam: '#de7a1c', caiNhat: '#d3eba6', caiSang: '#b9df8a', tim: '#7b4bb0', timDam: '#5e3a8c',
  khoai: '#d9b27c', duaDam: '#2c7a43', duaNhat: '#7cc96a', vang: '#ffd23f', nau: '#6b4a2e', mia: '#8a4a7a', miaNhat: '#b06a96',
  kho: '#c8473c', khoDam: '#a8382f',
}

// ───────────────────────── CÂY TRỒNG ─────────────────────────
// một chùm lá nhọn xoè từ một gốc: n lá cao h, ngọn xoè ra xoe, lá rộng w
function chum(P, x, z, n, h, xoe, w, col, lech = 0, y = 0) {
  for (let i = 0; i < n; i++) { const g = lech + i / n * TAU; LUOI(P, [x, y, z], [x + Math.cos(g) * xoe, y + h, z + Math.sin(g) * xoe], w, Array.isArray(col) ? col[i % col.length] : col) }
}
// vòng lá dẹt xoè quanh một gốc: n lá, gốc cách tâm r0 cao y0, ngọn cách tâm r1 cao y1
function vongLa(P, x, z, n, r0, y0, r1, y1, w, cols, vong = 0, lech = 0, t = 0.45) {
  for (let i = 0; i < n; i++) {
    const g = lech + i / n * TAU, c = Math.cos(g), s = Math.sin(g)
    LA(P, [x + c * r0, y0, z + s * r0], [x + c * r1, y1, z + s * r1], w, Array.isArray(cols) ? cols[i % cols.length] : cols, vong, t)
  }
}
// mầm: cuống ngắn đội hai lá mầm tròn (18 tam giác)
function mam(P, x, z, h, w, col, ry = 0, colCuong = col) {
  const c = Math.cos(ry), s = Math.sin(ry), d = w * 1.2
  THANH(P, [x, 0, z], [x, h * 0.7, z], 0.06, colCuong, 3)
  LA(P, [x, h * 0.62, z], [x + c * d, h, z + s * d], w, col, 0.03, 0.55); LA(P, [x, h * 0.62, z], [x - c * d, h, z - s * d], w, col, 0.03, 0.55)
}
const T5 = [[-0.27, -0.25, 0], [0.27, -0.27, 1], [0, 0.02, 2], [-0.28, 0.28, 3], [0.26, 0.26, 4]]
const BA = (r, lech = 1.57) => [0, 1, 2].map((i) => { const g = lech + i * TAU / 3; return [Math.cos(g) * r, Math.sin(g) * r, g] })

const GD = {
  lua: [
    (P) => { for (const [x, z, l] of T5) chum(P, x, z, 3, 0.3, 0.11, 0.14, NT.mam, l) },
    (P) => { for (const [x, z, l] of T5) chum(P, x, z, 4, 0.6, 0.2, 0.16, l % 2 ? NT.xanh : NT.non, l * 0.7) },
    (P) => {
      [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].forEach(([x, z], k) => {
        chum(P, x, z, 3, 0.7, 0.14, 0.16, k % 2 ? NT.vangLa : '#d8cf5a', k * 1.1)
        const g = Math.atan2(z, x), c = Math.cos(g), s = Math.sin(g)
        THOI(P, [x + c * 0.02, 0.86, z + s * 0.02], [x + c * 0.32, 0.5, z + s * 0.32], 0.1, NT.lua, 3, 0.4)         // bông lúa trĩu ra ngoài
      })
      THOI(P, [-0.02, 0.9, 0], [-0.34, 0.62, 0.03], 0.1, NT.luaDam, 3, 0.4); THOI(P, [0.02, 0.9, 0.02], [0.33, 0.64, -0.05], 0.1, NT.luaDam, 3, 0.4)
      THOI(P, [0, 0.9, 0.03], [0.03, 0.62, 0.34], 0.1, NT.lua, 3, 0.4)
    },
  ],
  ngo: [
    (P) => { chum(P, -0.2, 0.1, 3, 0.34, 0.14, 0.16, NT.mam, 0.4); chum(P, 0.2, -0.1, 3, 0.4, 0.15, 0.16, NT.mam, 1.5) },
    (P) => {
      COT(P, 0.07, 0.8, 0, 0, 0, NT.xanh, 4)
      for (let i = 0; i < 6; i++) { const g = i * 2.3, c = Math.cos(g), s = Math.sin(g), y = 0.16 + i * 0.1; LA(P, [c * 0.03, y, s * 0.03], [c * 0.52, y + 0.1, s * 0.52], 0.24, i % 2 ? NT.non : NT.xanh, 0.14, 0.5) }
      chum(P, 0, 0, 2, 0.34, 0.16, 0.17, NT.non, 0.8, 0.72)
    },
    (P) => {
      COT(P, 0.08, 1.4, 0, 0, 0, NT.xanh, 4)
      chum(P, 0, 0, 3, 0.3, 0.16, 0.1, '#ecdca4', 0.3, 1.36)                                                     // cờ ngô
      for (let i = 0; i < 5; i++) { const g = 0.9 + i * 2.4, c = Math.cos(g), s = Math.sin(g), y = 0.2 + i * 0.22; LA(P, [c * 0.03, y, s * 0.03], [c * 0.58, y + 0.04, s * 0.58], 0.28, i % 2 ? NT.xanh : NT.dam, 0.2, 0.5) }
      for (const [g, y] of [[0.6, 0.5], [3.5, 0.78]]) {
        const c = Math.cos(g), s = Math.sin(g)
        THOI(P, [c * 0.05, y, s * 0.05], [c * 0.34, y + 0.46, s * 0.34], 0.14, NT.ngo, 4, 0.42)                    // bắp ngô vàng
        LA(P, [c * 0.06, y - 0.05, s * 0.06], [c * 0.42, y + 0.2, s * 0.42], 0.26, NT.non, -0.05, 0.5)             // lá bẹ đỡ dưới bắp
      }
    },
  ],
  caRot: [
    (P) => { for (const [x, z, g] of BA(0.25)) chum(P, x, z, 2, 0.2, 0.1, 0.13, NT.mam, g) },
    (P) => { for (const [x, z, g] of BA(0.25)) chum(P, x, z, 4, 0.34, 0.18, 0.15, [NT.non, NT.xanh], g) },
    (P) => {
      for (const [x, z, g] of BA(0.26)) {
        COT(P, 0.16, 0.18, x, 0, z, NT.camRot, 4, 0.125); DIA(P, 0.125, x, 0.18, z, NT.camDam, 4)                // vai củ cam nhô khỏi đất
        chum(P, x, z, 4, 0.36, 0.22, 0.16, [NT.xanh, NT.dam], g + 0.4, 0.16)
      }
    },
  ],
  dauTay: [
    (P) => { vongLa(P, 0, 0, 3, 0.02, 0.03, 0.24, 0.12, 0.18, NT.mam, 0.03, 0.5) },
    (P) => {
      vongLa(P, 0, 0, 5, 0.03, 0.05, 0.38, 0.16, 0.28, [NT.xanh, NT.dam], 0.07, 0.3)
      QUA(P, 0.085, 0.1, 0.24, 0.12, MAU.kem); QUA(P, 0.085, -0.14, 0.22, -0.06, MAU.kem)                        // hoa trắng
    },
    (P) => {
      vongLa(P, 0, 0, 6, 0.03, 0.06, 0.36, 0.2, 0.28, [NT.dam, NT.xanh], 0.08, 0.2)
      for (const g of [0.75, 2.85, 4.9]) { const c = Math.cos(g), s = Math.sin(g); THOI(P, [c * 0.24, 0.27, s * 0.24], [c * 0.5, 0.05, s * 0.5], 0.125, NT.do, 4, 0.3) }  // quả đỏ ngả ra mép luống
      QUA(P, 0.07, 0.02, 0.28, -0.04, MAU.kem)
    },
  ],
  caChua: [
    (P) => { mam(P, 0, 0, 0.22, 0.15, NT.mam, 0.5) },
    (P) => {
      THANH(P, [0.04, 0, -0.08], [0.04, 0.72, -0.08], 0.06, GO[2], 3)
      BALL(P, 0.25, 0, 0.3, 0, NT.xanh, 1, 1.15, 1); vongLa(P, 0, 0, 3, 0.1, 0.42, 0.38, 0.5, 0.2, NT.non, 0.04, 0.9)
      QUA(P, 0.085, 0.2, 0.26, 0.15, NT.caiSang); QUA(P, 0.085, -0.17, 0.36, 0.16, NT.caiSang)                   // quả còn xanh
    },
    (P) => {
      THANH(P, [0.04, 0, -0.1], [0.04, 1.02, -0.1], 0.06, GO[2], 3)
      BALL(P, 0.29, 0, 0.42, -0.02, NT.xanh, 1, 1.35, 1)
      vongLa(P, 0, -0.02, 4, 0.12, 0.74, 0.44, 0.86, 0.24, [NT.dam, NT.non], 0.05, 0.5); LA(P, [0, 0.1, 0.1], [-0.36, 0.2, 0.34], 0.22, NT.dam, 0.05)
      for (const [x, y, z, g] of [[0.26, 0.26, 0.2, 0.4], [-0.2, 0.5, 0.26, 1.3], [0.12, 0.62, 0.28, 2.2]]) QUA(P, 0.15, x, y, z, NT.do, 1, 0.9, 1, g)   // cà chua đỏ
    },
  ],
  biNgo: [
    (P) => { mam(P, 0, 0, 0.2, 0.18, NT.mam, 1.0) },
    (P) => {
      THANH(P, [-0.38, 0.04, -0.22], [0.36, 0.04, 0.26], 0.06, NT.dam, 3)
      for (const [x, z, g] of [[-0.26, -0.16, 2.4], [-0.05, 0.1, 1.2], [0.06, -0.12, 5.2], [0.22, 0.14, 0.6]]) LA(P, [x, 0.06, z], [x + Math.cos(g) * 0.34, 0.2, z + Math.sin(g) * 0.34], 0.32, NT.xanh, 0.06, 0.5)
      QUA(P, 0.1, -0.16, 0.2, 0.22, NT.vang); BALL(P, 0.13, 0.24, 0.1, -0.14, NT.caiSang, 1.1, 0.85, 1.1)        // hoa vàng, quả non
    },
    (P) => {
      NHOM(P, (Q) => MUI(Q, 0.33, 0, 0, 0, [NT.bi, NT.biDam], 8, 0.74, 1.12, 1.12), { x: 0.06, y: 0.245, z: 0.1, rz: Math.PI / 2 })   // quả bí chia múi
      THANH(P, [0.06, 0.46, 0.1], [0.1, 0.6, 0.06], 0.09, NT.dam, 3)
      THANH(P, [-0.44, 0.04, -0.34], [0.0, 0.04, -0.24], 0.06, NT.dam, 3)
      for (const [x, z, g] of [[-0.32, -0.3, 2.3], [-0.14, -0.22, 4.4], [0.26, -0.26, 5.6], [-0.32, 0.2, 2.2]]) LA(P, [x, 0.06, z], [x + Math.cos(g) * 0.32, 0.2, z + Math.sin(g) * 0.32], 0.32, NT.xanh, 0.06, 0.5)
    },
  ],
  bapCai: [
    (P) => { vongLa(P, 0, 0, 4, 0.02, 0.03, 0.2, 0.12, 0.17, NT.mam, 0.03, 0.4) },
    (P) => { vongLa(P, 0, 0, 6, 0.04, 0.04, 0.38, 0.16, 0.3, [NT.xanh, NT.non], 0.05, 0.2); QUA(P, 0.12, 0, 0.14, 0, NT.caiSang) },
    (P) => {
      BALL(P, 0.27, 0, 0.25, 0, NT.caiNhat, 1, 0.92, 1)
      vongLa(P, 0, 0, 6, 0.1, 0.03, 0.44, 0.26, 0.4, [NT.xanh, NT.dam], -0.1, 0.3, 0.55)                         // lá ngoài khum ôm bắp
      vongLa(P, 0, 0, 3, 0.2, 0.1, 0.27, 0.46, 0.3, NT.caiSang, -0.08, 0.8, 0.5)
    },
  ],
  khoaiTay: [
    (P) => { mam(P, -0.14, 0.06, 0.2, 0.14, NT.non, 0.3, NT.dam); mam(P, 0.16, -0.08, 0.16, 0.12, NT.non, 1.9, NT.dam) },
    (P) => {
      BALL(P, 0.26, 0, 0.26, 0, NT.dam, 1.1, 0.95, 1.1); vongLa(P, 0, 0, 4, 0.14, 0.26, 0.44, 0.34, 0.24, NT.xanh, 0.04, 0.5)
      QUA(P, 0.08, 0.1, 0.52, 0.1, '#e9d5f5'); QUA(P, 0.08, -0.14, 0.48, -0.06, '#e9d5f5')                       // hoa tím nhạt
    },
    (P) => {
      VOM(P, 0.44, 0, 0, 0, NT.dat, 6, 0.36)                                                                     // ụ đất vun gốc
      BALL(P, 0.27, 0, 0.4, 0, '#8fb85a', 1.05, 0.9, 1.05); vongLa(P, 0, 0, 3, 0.14, 0.4, 0.42, 0.44, 0.24, '#a9c462', 0.03, 1.2)
      for (const [x, z, g] of BA(0.36, 0.6)) QUA(P, 0.14, x, 0.1, z, NT.khoai, 1.15, 0.85, 1, g)                 // củ khoai lộ quanh ụ
    },
  ],
  duaHau: [
    (P) => { mam(P, 0, 0, 0.2, 0.17, NT.mam, 2.2) },
    (P) => {
      THANH(P, [-0.38, 0.04, 0.2], [0.36, 0.04, -0.24], 0.06, NT.dam, 3)
      for (const [x, z, g] of [[-0.22, 0.16, 3.6], [-0.06, -0.08, 5.0], [0.08, 0.1, 1.0], [0.22, -0.16, 5.9]]) LA(P, [x, 0.06, z], [x + Math.cos(g) * 0.32, 0.18, z + Math.sin(g) * 0.32], 0.28, NT.dam, 0.06, 0.4)
      QUA(P, 0.09, 0.2, 0.2, 0.18, NT.vang); MUI(P, 0.12, -0.2, 0.11, -0.16, [NT.duaNhat, NT.duaDam], 4, 1.2, 0.9, 0.9, 0.6)   // hoa vàng, quả non
    },
    (P) => {
      MUI(P, 0.3, 0.04, 0.27, 0.1, [NT.duaDam, NT.duaNhat], 8, 1.3, 0.94, 0.94, 0.5)                           // quả dưa sọc
      THANH(P, [-0.44, 0.04, -0.3], [0.3, 0.04, -0.3], 0.06, NT.dam, 3)
      for (const [x, z, g] of [[-0.3, -0.28, 2.4], [-0.1, -0.24, 4.5], [0.26, -0.3, 5.4], [-0.24, 0.2, 2.9]]) LA(P, [x, 0.06, z], [x + Math.cos(g) * 0.3, 0.18, z + Math.sin(g) * 0.3], 0.28, NT.dam, 0.06, 0.4)
    },
  ],
  huongDuong: [
    (P) => { mam(P, 0, 0, 0.24, 0.17, NT.non, 0) },
    (P) => {
      COT(P, 0.065, 0.78, 0, 0, 0, NT.xanh, 4)
      vongLa(P, 0, 0, 4, 0.04, 0.3, 0.46, 0.42, 0.28, [NT.xanh, NT.dam], 0.08, 0.4); vongLa(P, 0, 0, 2, 0.04, 0.62, 0.3, 0.72, 0.2, NT.non, 0.05, 2.0)
      QUA(P, 0.15, 0, 0.86, 0, NT.non, 1, 0.9, 1)                                                                // nụ
    },
    (P) => {
      COT(P, 0.075, 1.3, 0, 0, 0, NT.xanh, 4)
      vongLa(P, 0, 0, 3, 0.04, 0.5, 0.5, 0.62, 0.3, [NT.xanh, NT.dam], 0.1, 2.6)
      NHOM(P, (Q) => {                                                                                           // bông hoa: hai tấm vàng xoay lệch thành tám cánh, nhuỵ nâu
        BOX(Q, 0.66, 0.05, 0.66, 0, 0, 0, NT.vang); BOX(Q, 0.66, 0.05, 0.66, 0, 0.004, 0, '#ffc21f', Math.PI / 4)
        CYL(Q, 0.2, 0.22, 0.1, 0, 0.06, 0, NT.nau, 6)
      }, { x: 0, y: 1.4, z: 0.1, rx: 0.85 })
    },
  ],
  mia: [
    (P) => { for (const [x, z, g] of BA(0.22, 0.5)) chum(P, x, z, 3, 0.36, 0.16, 0.15, NT.mam, g) },
    (P) => { for (const [x, z, g] of BA(0.22, 0.5)) { THANH(P, [x, 0, z], [x * 1.15, 0.6, z * 1.15], 0.13, '#a8cf6a', 4); chum(P, x * 1.15, z * 1.15, 3, 0.55, 0.3, 0.18, NT.xanh, g, 0.55) } },
    (P) => {
      for (const [x, z, g] of BA(0.2, 0.5)) {
        THANH(P, [x, 0, z], [x * 1.25, 0.62, z * 1.25], 0.15, NT.mia, 4); THANH(P, [x * 1.25, 0.62, z * 1.25], [x * 1.3, 1.22, z * 1.3], 0.13, NT.miaNhat, 4)   // thân mía hai đốt
        chum(P, x * 1.3, z * 1.3, 3, 0.62, 0.3, 0.2, [NT.xanh, NT.dam, NT.non], g, 1.16)
      }
    },
  ],
  cuCai: [
    (P) => { vongLa(P, 0, 0, 3, 0.02, 0.02, 0.16, 0.24, 0.16, NT.mam, 0.02, 1.0) },
    (P) => { VOM(P, 0.13, 0, 0, 0, MAU.kem, 5, 0.8); vongLa(P, 0, 0, 5, 0.04, 0.08, 0.3, 0.4, 0.22, [NT.non, NT.xanh], 0.04, 0.3) },
    (P) => {
      COT(P, 0.2, 0.16, 0, 0, 0, MAU.kem, 6, 0.24); VOM(P, 0.24, 0, 0.16, 0, '#f6f1dc', 6, 0.62)                    // củ trắng tròn vai nhô khỏi đất
      vongLa(P, 0, 0, 5, 0.05, 0.28, 0.46, 0.5, 0.26, [NT.xanh, NT.non], 0.05, 0.3)
      vongLa(P, 0, 0, 3, 0.03, 0.28, 0.16, 0.7, 0.2, NT.non, 0.03, 1.3)
    },
  ],
  ot: [
    (P) => { mam(P, 0, 0, 0.2, 0.13, NT.mam, 2.6) },
    (P) => {
      THANH(P, [0, 0, 0], [0, 0.3, 0], 0.07, NT.dam, 3); BALL(P, 0.23, 0, 0.38, 0, NT.xanh, 1.05, 0.9, 1.05)
      vongLa(P, 0, 0, 4, 0.12, 0.38, 0.4, 0.42, 0.2, NT.dam, 0.04, 0.7); QUA(P, 0.075, 0.1, 0.6, 0.1, MAU.kem); QUA(P, 0.075, -0.12, 0.57, -0.05, MAU.kem)
    },
    (P) => {
      THANH(P, [0, 0, 0], [0, 0.3, 0], 0.08, NT.dam, 3); BALL(P, 0.27, 0, 0.42, 0, NT.dam, 1.08, 0.88, 1.08)
      vongLa(P, 0, 0, 3, 0.14, 0.4, 0.44, 0.42, 0.22, NT.xanh, 0.04, 0.2)
      for (let i = 0; i < 5; i++) { const g = 0.5 + i * TAU / 5, c = Math.cos(g), s = Math.sin(g); THOI(P, [c * 0.12, 0.5, s * 0.12], [c * 0.34, 0.88, s * 0.34], 0.085, i === 3 ? '#ff9f1c' : NT.do, 3, 0.3) }   // ớt chỉ thiên
    },
  ],
  caTim: [
    (P) => { mam(P, 0, 0, 0.22, 0.16, NT.non, 1.4, NT.tim) },
    (P) => {
      THANH(P, [0, 0, 0], [0, 0.4, 0], 0.07, NT.timDam, 3)
      vongLa(P, 0, 0, 5, 0.03, 0.36, 0.42, 0.44, 0.3, [NT.xanh, NT.dam], 0.08, 0.4); QUA(P, 0.085, 0.14, 0.56, 0.12, '#c9a6f0'); QUA(P, 0.085, -0.14, 0.54, 0.02, '#c9a6f0')
    },
    (P) => {
      THANH(P, [0, 0, 0], [0, 0.62, 0], 0.08, NT.timDam, 3)
      vongLa(P, 0, 0, 5, 0.03, 0.6, 0.4, 0.72, 0.32, [NT.xanh, NT.dam], 0.08, 0.9)
      for (const [g, co] of [[0.3, 1], [2.3, 1], [4.4, 0]]) {
        const c = Math.cos(g), s = Math.sin(g)
        THOI(P, [c * 0.14, 0.5, s * 0.14], [c * 0.42, 0.06, s * 0.42], 0.125, NT.tim, 4, 0.66)                     // quả cà tím thõng xuống
        if (co) QUA(P, 0.085, c * 0.16, 0.48, s * 0.16, NT.non)
      }
    },
  ],
}

// một mục cây trồng: không truyền o.giaiDoan thì bày cả ba giai đoạn cạnh nhau
const cayTrong = (ma, ten, caoChin, gd) => ({
  ma: 'nt-' + ma, ten, nhom: 'cay-trong', rong: 5, nganSach: 3 * NS_GIAI_DOAN, caoChin, soGiaiDoan: 3,
  ve: (P, o) => {
    const k = o && o.giaiDoan
    if (k) { gd[Math.min(3, Math.max(1, k)) - 1](P, o); return }
    for (let i = 0; i < 3; i++) { const Q = []; gd[i](Q, o); for (const g of Q) { g.translate((i - 1) * CACH_GIAI_DOAN, 0, 0); P.push(g) } }
  },
})

// ───────────────────────── CÔNG TRÌNH ─────────────────────────
const mauCua = (o) => (o && o.mau) || (o && o.pick ? o.pick(MAU.tuoi) : MAU.tuoi[1])
const GACH = '#d8b08c', TOI = '#4a3526'
// hàng rào gỗ nối (x0, z0) → (x1, z1): cọc cách nhau ~buoc, n thanh ngang; dau / cuoi = false thì bỏ cọc đầu / cọc cuối (đã có cọc của đoạn kề)
function rao(P, x0, z0, x1, z1, { cao = 0.85, buoc = 1.15, col = GO[4], colCoc = GO[2], n = 2, dau = true, cuoi = true } = {}) {
  const L = Math.hypot(x1 - x0, z1 - z0), k = Math.max(1, Math.round(L / buoc))
  for (let i = dau ? 0 : 1; i <= (cuoi ? k : k - 1); i++) { const t = i / k; BOX(P, 0.14, cao, 0.14, x0 + (x1 - x0) * t, cao / 2, z0 + (z1 - z0) * t, colCoc) }
  for (let j = 0; j < n; j++) { const y = cao * (n === 1 ? 0.7 : 0.4 + 0.42 * j / (n - 1)); THANH(P, [x0, y, z0], [x1, y, z1], 0.08, col) }
}
// cánh cổng gỗ: bản lề ở gốc, cánh dài L theo +x, cao h (60 tam giác)
function canhCong(Q, L, h, col = GO[4]) {
  BOX(Q, 0.1, h, 0.1, 0.05, h / 2, 0, GO[2]); BOX(Q, 0.1, h, 0.1, L - 0.05, h / 2, 0, GO[2])
  THANH(Q, [0, h * 0.3, 0], [L, h * 0.3, 0], 0.08, col); THANH(Q, [0, h * 0.82, 0], [L, h * 0.82, 0], 0.08, col); THANH(Q, [0.05, h * 0.3, 0], [L - 0.05, h * 0.82, 0], 0.07, col)
}
// quả bí ngô múi cam (32 tam giác), tâm đáy ở (x, 0, z)
const quaBi = (P, r, x, z, y = 0) => NHOM(P, (Q) => MUI(Q, r, 0, 0, 0, [NT.bi, NT.biDam], 8, 0.74, 1.12, 1.12), { x, y: y + r * 0.74, z, rz: Math.PI / 2 })

function chuongGa(P) {
  const mai = NT.kho
  TAM(P, 3.5, 4.3, 1.1, 0.02, 0, NT.datSang); DIA(P, 0.75, 1.9, 0.03, -1.15, NT.rom[1], 7)             // nền sân, ổ rơm
  for (const [x, z] of [[-2.45, -1.95], [-0.75, -1.95], [-2.45, -0.45], [-0.75, -0.45]]) BOX(P, 0.16, 0.55, 0.16, x, 0.275, z, GO[1])   // nhà gà trên bốn chân
  BOX(P, 2.1, 0.12, 1.9, -1.6, 0.6, -1.2, GO[2]); BOX(P, 1.9, 1.15, 1.7, -1.6, 1.23, -1.2, MAU.kem)
  GABLE(P, 2.5, 0.9, 2.2, -1.6, 1.8, -1.2, mai); BOX(P, 0.42, 0.34, 0.06, -1.6, 2.12, -0.09, MAU.kem)
  BOX(P, 0.06, 0.62, 0.5, -0.64, 0.97, -1.2, TOI)                                                           // cửa cho gà
  HOPX(P, 1.56, 0.06, 0.5, 0.06, 0.33, -1.2, GO[3], 0, -0.44)                                                // cầu ván có nẹp
  for (const t of [-0.45, 0, 0.45]) HOPX(P, 0.07, 0.05, 0.5, 0.08 + t * 0.9, 0.375 - t * 0.42, -1.2, GO[1], 0, -0.44)
  BOX(P, 1.3, 0.42, 0.46, -1.6, 0.87, -0.12, GO[3]); HOPX(P, 1.42, 0.07, 0.62, -1.6, 1.14, -0.08, mai, 0.3) // ổ đẻ có nắp
  BOX(P, 0.06, 0.6, 0.06, -1.6, 3.0, -1.2, MAU.xam[0]); BOX(P, 0.7, 0.06, 0.04, -1.6, 3.2, -1.2, MAU.xam[0]); BOX(P, 0.22, 0.24, 0.04, -1.9, 3.2, -1.2, mai)   // chong chóng chỉ gió
  rao(P, -0.65, -2.1, 2.8, -2.1); rao(P, 2.8, -2.1, 2.8, 2.1, { dau: false }); rao(P, 2.8, 2.1, -0.65, 2.1, { dau: false }); rao(P, -0.65, 2.1, -0.65, -0.3, { dau: false })
  BOX(P, 1.0, 0.62, 0.05, 0.9, 0.5, 2.17, MAU.kem); HOPX(P, 0.07, 1.1, 0.03, 0.9, 0.5, 2.21, GO[2], 0, 1.0)   // cổng sân
  BOX(P, 0.9, 0.16, 0.32, 1.5, 0.1, 1.2, mai); BOX(P, 0.78, 0.06, 0.2, 1.5, 0.2, 1.2, NT.ngo)                // máng thóc
  CYL(P, 0.24, 0.28, 0.2, 0.3, 0.1, 1.3, MAU.kimLoai, 6); DIA(P, 0.2, 0.3, 0.21, 1.3, MAU.nuoc[0], 6)        // chậu nước
  BOX(P, 0.1, 0.7, 0.1, 1.3, 0.35, -0.2, GO[1]); BOX(P, 0.1, 0.7, 0.1, 2.3, 0.35, -0.2, GO[1]); BOX(P, 1.3, 0.08, 0.08, 1.8, 0.7, -0.2, GO[3])   // sào đậu
  COT(P, 0.22, 0.2, -2.4, 0, 0.45, GO[3], 6, 0.28); DIA(P, 0.26, -2.4, 0.16, 0.45, NT.rom[0], 6)             // giỏ trứng
  for (const [x, z] of [[-2.48, 0.5], [-2.32, 0.38], [-2.36, 0.54]]) QUA(P, 0.09, x, 0.24, z, MAU.kem, 1, 1.25, 1)
}

function chuongBo(P) {
  const mai = MAU.mai[1]
  TAM(P, 7.1, 2.7, 0, 0.02, -1.8, NT.rom[1]); TAM(P, 2.4, 3.4, 0, 0.015, 1.5, NT.datSang)
  for (const x of [-3.6, 0, 3.6]) for (const z of [-0.45, -3.15]) BOX(P, 0.22, 2.3, 0.22, x, 1.15, z, GO[1])
  BOX(P, 7.2, 1.5, 0.12, 0, 0.75, -3.2, GO[3]); for (const k of [-1, 1]) BOX(P, 0.12, 1.5, 2.7, k * 3.6, 0.75, -1.8, GO[3])
  BOX(P, 7.5, 0.16, 0.18, 0, 2.3, -0.45, GO[1]); BOX(P, 7.5, 0.16, 0.18, 0, 2.3, -3.15, GO[1])
  NHOM(P, (Q) => GABLE(Q, 3.8, 1.05, 8.0, 0, 0, 0, mai), { y: 2.38, z: -1.8, ry: Math.PI / 2 })               // mái hai dốc, nóc chạy ngang
  BOX(P, 8.1, 0.12, 0.34, 0, 3.42, -1.8, toi(mai, 0.14)); BOX(P, 0.95, 0.42, 0.95, 0, 3.5, -1.8, MAU.kem); HIP(P, 1.3, 0.5, 1.3, 0, 3.71, -1.8, mai)   // nẹp nóc + chòi thông gió
  THANH(P, [0, 0.5, -0.5], [0, 0.5, -3.1], 0.09, GO[4]); THANH(P, [0, 1.0, -0.5], [0, 1.0, -3.1], 0.09, GO[4])   // vách ngăn hai ô
  BOX(P, 6.6, 0.4, 0.5, 0, 0.3, -2.8, GO[1]); BOX(P, 6.4, 0.14, 0.36, 0, 0.55, -2.8, NT.rom[0])              // máng cỏ
  BOX(P, 0.95, 0.5, 0.65, 2.9, 0.25, -1.3, NT.rom[0]); BOX(P, 0.95, 0.5, 0.65, 2.92, 0.75, -1.35, NT.rom[2], 0.25); BOX(P, 0.65, 0.5, 0.95, 2.1, 0.25, -1.0, NT.rom[1])   // kiện rơm
  BOX(P, 1.9, 0.62, 0.06, 0, 1.92, -0.3, GO[1]); BOX(P, 1.7, 0.46, 0.06, 0, 1.92, -0.27, MAU.kem)            // biển tên (trống)
  rao(P, -3.6, -0.45, -3.6, 3.2, { cao: 1.0, buoc: 1.25, dau: false }); rao(P, -3.6, 3.2, -0.9, 3.2, { cao: 1.0, buoc: 1.25, dau: false })
  rao(P, 0.9, 3.2, 3.6, 3.2, { cao: 1.0, buoc: 1.25 }); rao(P, 3.6, 3.2, 3.6, -0.45, { cao: 1.0, buoc: 1.25, dau: false, cuoi: false })
  NHOM(P, (Q) => canhCong(Q, 1.75, 1.0), { x: -0.9, z: 3.2, ry: 1.05 })                                       // cổng mở vào trong
  BOX(P, 1.2, 0.45, 0.7, 2.6, 0.225, 2.5, MAU.kimLoai); TAM(P, 1.04, 0.54, 2.6, 0.46, 2.5, MAU.nuoc[0])      // máng nước
  BALL(P, 0.3, -2.9, 0.22, 2.6, NT.rom[1], 1.2, 0.75, 1); BALL(P, 0.24, -2.5, 0.18, 2.75, NT.rom[0], 1.1, 0.75, 1)   // đụn cỏ khô
}

function chuongLon(P) {
  const mai = MAU.mai[2], BUN = '#8a6442', BUN2 = '#6b4a30'
  TAM(P, 5.9, 5.1, 0, 0.02, 0, NT.datSang)
  DIA(P, 1.3, -1.35, 0.03, 0.7, BUN, 8); DIA(P, 0.85, -1.25, 0.04, 0.8, BUN2, 7); DIA(P, 0.4, -0.2, 0.03, -0.3, BUN, 6); DIA(P, 0.3, -2.3, 0.03, -1.2, BUN, 5)   // vũng bùn
  // vách ván thấp có nẹp sáng trên mép, mặt trước chừa cổng
  for (const [w, d, x, z] of [[6.0, 0.1, 0, -2.6], [0.1, 5.2, -3.0, 0], [0.1, 5.2, 3.0, 0], [2.3, 0.1, -1.85, 2.6], [2.5, 0.1, 1.75, 2.6]]) {
    BOX(P, w, 0.62, d, x, 0.36, z, GO[3]); BOX(P, w + (w > 1 ? 0.06 : 0.1), 0.1, d + (d > 1 ? 0.06 : 0.1), x, 0.72, z, GO[4])
  }
  for (const [x, z] of [[-3, -2.6], [3, -2.6], [-3, 2.6], [3, 2.6], [-0.7, 2.6], [0.5, 2.6], [-3, 0], [3, 0], [-0.6, -2.6]]) BOX(P, 0.2, 0.98, 0.2, x, 0.49, z, GO[1])
  BOX(P, 1.1, 0.62, 0.08, -0.1, 0.42, 2.62, GO[4]); HOPX(P, 0.08, 1.2, 0.04, -0.1, 0.42, 2.68, GO[1], 0, 1.05)   // cổng
  // chòi lợn góc sau: thân ván, mái hai dốc, cửa tối, rơm tràn ra trước
  BOX(P, 2.7, 1.2, 1.9, 1.55, 0.6, -1.6, GO[2])
  NHOM(P, (Q) => GABLE(Q, 2.4, 0.85, 3.1, 0, 0, 0, mai), { x: 1.55, y: 1.2, z: -1.6, ry: Math.PI / 2 })
  BOX(P, 1.25, 0.95, 0.06, 1.55, 0.475, -0.63, TOI); BOX(P, 1.45, 0.1, 0.1, 1.55, 1.0, -0.62, GO[4])
  for (const k of [-1, 1]) BOX(P, 0.1, 1.0, 0.1, 1.55 + k * 0.68, 0.5, -0.62, GO[4])
  DIA(P, 0.85, 1.55, 0.035, -0.2, NT.rom[1], 7); BALL(P, 0.26, 2.3, 0.16, -0.35, NT.rom[0], 1.2, 0.7, 1)
  BOX(P, 1.9, 0.3, 0.5, 1.5, 0.17, 1.9, GO[1]); BOX(P, 1.7, 0.08, 0.34, 1.5, 0.31, 1.9, '#e8a66c')           // máng cám
  for (const [x, z, c] of [[0.2, 1.3, NT.do], [0.42, 1.48, NT.caiSang], [0.1, 1.6, NT.do]]) QUA(P, 0.1, x, 0.1, z, c)   // táo rơi cạnh máng
  BOX(P, 0.5, 0.34, 1.2, -2.55, 0.17, -1.6, MAU.kimLoai); TAM(P, 0.36, 1.06, -2.55, 0.35, -1.6, MAU.nuoc[0])   // máng nước
  COT(P, 0.2, 0.34, -2.2, 0, 3.0, MAU.kimLoai, 6, 0.26); DIA(P, 0.25, -2.2, 0.3, 3.0, '#e8a66c', 6)          // xô cám để ngoài
  for (const x of [1.5, 2.4]) BOX(P, 0.12, 1.5, 0.12, x, 0.75, 2.6, GO[1])
  BOX(P, 1.25, 0.56, 0.06, 1.95, 1.3, 2.68, GO[1]); BOX(P, 1.08, 0.4, 0.06, 1.95, 1.3, 2.71, MAU.kem)        // biển tên (trống)
}

function khoThoc(P) {
  const mai = MAU.mai[4], K = NT.kho, KD = NT.khoDam, W = MAU.kem
  BOX(P, 6, 2.8, 6, 0, 1.4, 0, K)
  DUN(P, [[-3.35, 0], [3.35, 0], [2.3, 1.45], [0, 2.4], [-2.3, 1.45]], 6.5, 0, 2.8, 0, mai)                   // mái gãy khúc
  DUN(P, [[-3.05, 0], [3.05, 0], [2.1, 1.3], [0, 2.16], [-2.1, 1.3]], 6.56, 0, 2.8, 0, K)                     // hai đầu hồi đỏ
  for (const kx of [-1, 1]) for (const kz of [-1, 1]) BOX(P, 0.18, 2.8, 0.18, kx * 3, 1.4, kz * 3, W)         // nẹp góc trắng
  BOX(P, 2.7, 2.35, 0.1, 0, 1.175, 3.02, W)                                                                  // khung cửa lớn
  for (const k of [-1, 1]) { BOX(P, 1.15, 2.1, 0.1, k * 0.61, 1.05, 3.06, KD); HOPX(P, 0.12, 2.3, 0.04, k * 0.61, 1.05, 3.13, W, 0, 0.5); HOPX(P, 0.12, 2.3, 0.04, k * 0.61, 1.05, 3.13, W, 0, -0.5) }
  BOX(P, 1.3, 1.1, 0.1, 0, 3.55, 3.27, W); BOX(P, 1.02, 0.84, 0.1, 0, 3.55, 3.3, '#5a2a22'); BOX(P, 0.9, 0.34, 0.24, 0, 3.3, 3.36, NT.rom[0])   // cửa gác chứa rơm
  BOX(P, 0.14, 0.14, 0.8, 0, 4.72, 3.5, GO[1]); BOX(P, 0.04, 0.5, 0.04, 0, 4.42, 3.82, MAU.xam[0])           // cần kéo rơm
  for (const kx of [-1, 1]) for (const z of [-1.3, 1.3]) { BOX(P, 0.08, 0.9, 1.0, kx * 3.02, 1.6, z, W); BOX(P, 0.1, 0.66, 0.76, kx * 3.03, 1.6, z, MAU.kinh) }   // cửa sổ hai bên
  BOX(P, 0.85, 0.5, 0.85, 0, 5.38, 0, W); HIP(P, 1.2, 0.55, 1.2, 0, 5.63, 0, mai); BOX(P, 0.05, 0.5, 0.05, 0, 6.4, 0, MAU.xam[0]); BOX(P, 0.6, 0.06, 0.04, 0, 6.6, 0, MAU.xam[0])   // chòi thông gió
  HOPX(P, 2.7, 0.08, 1.0, 0, 0.07, 3.5, GO[3], 0.12)                                                         // dốc vào cửa
  CYL(P, 0.36, 0.36, 0.8, 2.4, 0.4, 3.8, GO[2], 8); COT(P, 0.375, 0.1, 2.4, 0.5, 3.8, MAU.xam[0], 8)          // thùng gỗ
  BOX(P, 0.95, 0.5, 0.65, -2.3, 0.25, 3.75, NT.rom[0]); BOX(P, 0.95, 0.5, 0.65, -2.2, 0.75, 3.7, NT.rom[2], 0.3)   // kiện rơm
  BALL(P, 0.3, 1.7, 0.26, 3.75, MAU.kem, 0.9, 0.95, 0.8)                                                     // bao thóc
}

// bánh xe nước: tâm ở gốc, trục quay theo z, bán kính 1,45 (192 tam giác)
function banhXeNuoc(Q) {
  NHOM(Q, (W) => VANH(W, 1.45, 1.2, 0.56, 0, -0.28, 0, GO[1], 8), { rx: Math.PI / 2 })
  for (let i = 0; i < 8; i++) { const g = i / 8 * TAU + TAU / 16; HOPX(Q, 0.52, 0.07, 0.64, Math.cos(g) * 1.42, Math.sin(g) * 1.42, 0, GO[3], 0, g) }   // cánh hứng nước
  for (let i = 0; i < 2; i++) HOPX(Q, 2.5, 0.13, 0.13, 0, 0, 0, GO[2], 0, i * Math.PI / 2 + 0.39)
  TRUN(Q, 0.2, 0.9, 0, 0, 0, GO[0], 6, 'z')
}
const QUAY_COI = { x: 0.1, y: 1.55, z: 1.08, truc: 'z', r: 1.45 }
function coiXayNuoc(P, o) {
  const mai = MAU.mai[1], DA = MAU.da
  BOX(P, 4.4, 1.4, 3.4, -1.2, 0.7, -1.2, DA[2]); BOX(P, 4.2, 1.3, 3.2, -1.2, 2.05, -1.2, GO[4])              // chân đá, tầng gỗ
  for (const [x, y, w] of [[-3.0, 0.4, 0.6], [-1.5, 0.95, 0.7], [0.4, 0.35, 0.6], [-0.6, 0.55, 0.5]]) BOX(P, w, 0.3, 0.04, x, y, 0.51, DA[1])   // viên đá sẫm
  NHOM(P, (Q) => GABLE(Q, 3.9, 1.3, 4.9, 0, 0, 0, mai), { x: -1.2, y: 2.7, z: -1.2, ry: Math.PI / 2 })
  BOX(P, 0.5, 1.0, 0.5, -2.5, 3.55, -1.7, DA[1]); BOX(P, 0.62, 0.12, 0.62, -2.5, 4.08, -1.7, DA[0])           // ống khói
  BOX(P, 1.0, 1.7, 0.1, -2.25, 0.85, 0.52, GO[1]); BOX(P, 1.3, 0.12, 0.45, -2.25, 0.06, 0.75, DA[3])          // cửa, bậc
  BOX(P, 0.9, 0.8, 0.08, -2.25, 2.1, 0.41, MAU.kem); BOX(P, 0.68, 0.58, 0.1, -2.25, 2.1, 0.42, MAU.kinh)      // cửa sổ tầng gỗ
  BOX(P, 0.08, 0.8, 0.9, -3.31, 2.1, -1.2, MAU.kem); BOX(P, 0.1, 0.58, 0.68, -3.32, 2.1, -1.2, MAU.kinh)
  TRUN(P, 0.13, 0.75, QUAY_COI.x, QUAY_COI.y, 0.82, GO[0], 6, 'z')                                           // trục nối vào tường
  if (!(o && o.khongBanhXe)) NHOM(P, banhXeNuoc, QUAY_COI)
  // mương nước dưới bánh xe + máng dẫn nước trên cao
  TAM(P, 5.0, 0.9, 1.3, 0.09, 1.08, MAU.nuoc[0]); BOX(P, 5.2, 0.22, 0.16, 1.3, 0.11, 0.55, DA[2]); BOX(P, 5.2, 0.22, 0.16, 1.3, 0.11, 1.61, DA[2])
  HOPX(P, 3.3, 0.08, 0.52, 2.35, 3.22, 1.08, GO[3], 0, 0.06); HOPX(P, 3.2, 0.05, 0.36, 2.35, 3.28, 1.08, MAU.nuoc[1], 0, 0.06)
  for (const k of [-1, 1]) HOPX(P, 3.3, 0.24, 0.06, 2.35, 3.32, 1.08 + k * 0.26, GO[2], 0, 0.06)
  BOX(P, 0.3, 0.34, 0.3, 0.72, 3.0, 1.08, MAU.nuoc[1])                                                       // nước rót xuống bánh xe
  for (const x of [2.1, 3.7]) { for (const k of [-1, 1]) BOX(P, 0.16, 3.2, 0.16, x, 1.6, 1.08 + k * 0.62, GO[1]); BOX(P, 0.14, 0.14, 1.5, x, 3.1, 1.08, GO[1]) }   // giá đỡ máng
  BALL(P, 0.3, -3.1, 0.26, 0.9, MAU.kem, 0.9, 0.95, 0.8); BALL(P, 0.28, -3.2, 0.24, 0.92 + 0.02, MAU.kem, 0.9, 0.9, 0.8); BALL(P, 0.26, -3.12, 0.66, 0.88, '#f3e8cc', 0.9, 0.85, 0.8)   // bao bột
  NHOM(P, (Q) => { CYL(Q, 0.55, 0.55, 0.18, 0, 0, 0, DA[1], 8); CYL(Q, 0.12, 0.12, 0.2, 0, 0, 0, DA[0], 5) }, { x: -3.62, y: 0.54, z: -0.4, rz: Math.PI / 2 - 0.25 })   // cối đá tựa tường
}

function nhaKinh(P) {
  const W = 5.0, D = 4.0, KH = MAU.kem, K = MAU.kinh, K2 = '#a6d2e6', CAY = '#6dbb8a'
  BOX(P, W + 0.2, 0.45, D + 0.2, 0, 0.225, 0, GACH); BOX(P, W, 1.55, D, 0, 1.22, 0, K)                       // chân tường gạch, vách kính
  GABLE(P, W + 0.3, 1.3, D + 0.3, 0, 2.0, 0, K2)                                                             // mái kính
  for (const kx of [-1, 1]) for (const kz of [-1, 1]) BOX(P, 0.14, 1.6, 0.14, kx * W / 2, 1.22, kz * D / 2, KH)
  for (const kz of [-1, 1]) BOX(P, W + 0.36, 0.12, 0.14, 0, 2.0, kz * D / 2, KH)
  for (const kx of [-1, 1]) BOX(P, 0.14, 0.12, D + 0.3, kx * W / 2, 2.0, 0, KH)
  BOX(P, 0.16, 0.16, D + 0.5, 0, 3.3, 0, KH)                                                                 // xà nóc
  const nua = (W + 0.3) / 2, doc = Math.atan2(1.3, nua), dai = Math.hypot(1.3, nua)
  for (const z of [-(D + 0.3) / 2, 0, (D + 0.3) / 2]) for (const k of [-1, 1]) HOPX(P, dai, 0.1, 0.12, k * nua / 2, 2.69, z, KH, 0, -k * doc)   // kèo mái
  for (const kx of [-1, 1]) for (const z of [-0.67, 0.67]) BOX(P, 0.1, 1.55, 0.1, kx * W / 2, 1.22, z, KH)     // song dọc hai bên
  for (const kx of [-1, 1]) BOX(P, 0.08, 0.08, D, kx * (W / 2 + 0.01), 1.25, 0, KH)
  for (const k of [-1, 1]) { BOX(P, 0.12, 1.55, 0.12, k * 0.56, 1.22, D / 2, KH); BOX(P, 1.6, 0.08, 0.08, k * 1.5, 1.25, D / 2 + 0.01, KH) }
  BOX(P, 0.98, 1.42, 0.06, 0, 1.16, D / 2 + 0.04, '#c9e6f2'); BOX(P, 0.08, 0.2, 0.06, 0.36, 1.15, D / 2 + 0.08, MAU.xam[0])   // cửa
  for (const x of [-2.0, -1.2, 1.2, 2.0]) BOX(P, 0.56, 0.5 + (Math.abs(x) > 1.5 ? 0.14 : 0), 0.03, x, 0.74, D / 2 + 0.012, CAY)        // cây thấp thoáng sau kính
  for (const z of [-1.3, 0, 1.3]) BOX(P, 0.03, 0.56, 0.7, W / 2 + 0.012, 0.76, z, CAY)
  HOPX(P, 1.3, 0.06, 1.1, 1.45, 3.0, 0.1, K, 0, -0.1); BOX(P, 0.06, 0.5, 0.06, 2.0, 2.7, 0.1, KH)            // ô mái mở thông gió
  BOX(P, 1.5, 0.1, 0.55, 1.75, 0.52, D / 2 + 0.5, GO[3]); for (const x of [1.1, 2.4]) BOX(P, 0.1, 0.5, 0.5, x, 0.25, D / 2 + 0.5, GO[1])   // kệ chậu cây con
  for (const [x, c] of [[1.25, NT.mam], [1.75, NT.do], [2.25, NT.non]]) { COT(P, 0.14, 0.24, x, 0.57, D / 2 + 0.5, '#c8704a', 5, 0.19); DIA(P, 0.19, x, 0.81, D / 2 + 0.5, NT.dat, 5); QUA(P, 0.14, x, 0.95, D / 2 + 0.5, c) }
}

function thapNuoc(P) {
  const yS = 3.2, yG = 1.6, rG = 1.16
  for (const kx of [-1, 1]) for (const kz of [-1, 1]) THANH(P, [kx * 1.35, 0, kz * 1.35], [kx * 0.95, yS, kz * 0.95], 0.2, GO[1])
  for (const [a, b] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) {   // giằng ngang + giằng chéo bốn mặt
    THANH(P, [a[0] * rG, yG, a[1] * rG], [b[0] * rG, yG, b[1] * rG], 0.12, GO[2])
    THANH(P, [a[0] * 1.33, 0.15, a[1] * 1.33], [b[0] * rG, yG, b[1] * rG], 0.09, GO[3]); THANH(P, [a[0] * rG, yG, a[1] * rG], [b[0] * 0.97, yS - 0.1, b[1] * 0.97], 0.09, GO[3])
  }
  BOX(P, 2.7, 0.14, 2.7, 0, yS + 0.07, 0, GO[2])
  CYL(P, 1.15, 1.05, 1.7, 0, yS + 0.99, 0, GO[4], 10)                                                        // bồn gỗ có hai đai sắt
  COT(P, 1.09, 0.14, 0, yS + 0.5, 0, MAU.xam[0], 10, 1.1); COT(P, 1.14, 0.14, 0, yS + 1.3, 0, MAU.xam[0], 10, 1.15)
  NON(P, 1.42, 0.85, 0, yS + 1.84, 0, NT.kho, 10); QUA(P, 0.12, 0, yS + 2.74, 0, MAU.vang)
  BOX(P, 1.2, 0.5, 0.06, 0, yS + 1.0, 1.12, MAU.kem)                                                         // biển tên (trống)
  for (const k of [-1, 1]) THANH(P, [k * 0.26, 0, 1.62], [k * 0.26, yS + 0.3, 1.42], 0.07, GO[2])             // thang
  for (let i = 0; i < 5; i++) { const t = (i + 0.7) / 5.6; BOX(P, 0.52, 0.06, 0.06, 0, t * (yS + 0.3), 1.62 - t * 0.2, GO[3]) }
  CYL(P, 0.07, 0.07, 2.7, 0.75, 1.85, 0.75, MAU.kimLoai, 5); TRUN(P, 0.07, 0.5, 0.98, 0.56, 0.75, MAU.kimLoai, 5, 'x')   // ống dẫn xuống vòi
  COT(P, 0.2, 0.34, 1.22, 0, 0.75, MAU.kimLoai, 6, 0.26); DIA(P, 0.25, 1.22, 0.3, 0.75, MAU.nuoc[0], 6)       // xô hứng nước
}

function sapNongSan(P, o) {
  const mau = mauCua(o)
  // quầy ở phía trước, mái bạt lùi về sau: hàng trên quầy lộ ra từ góc máy quay của phố
  BOX(P, 4.2, 0.8, 1.2, 0, 0.4, 0.45, GO[3]); BOX(P, 4.4, 0.08, 1.36, 0, 0.84, 0.45, GO[1])
  for (const x of [-1.4, 0, 1.4]) BOX(P, 0.08, 0.68, 0.04, x, 0.4, 1.07, GO[1])
  for (const kx of [-1, 1]) { BOX(P, 0.14, 3.0, 0.14, kx * 2.15, 1.5, -1.0, GO[1]); THANH(P, [kx * 2.15, 2.0, -1.0], [kx * 2.15, 2.6, 0.2], 0.1, GO[2]) }   // cột sau + thanh chống mái
  for (let i = 0; i < 7; i++) HOPX(P, 0.67, 0.06, 1.7, -2.01 + i * 0.67, 2.8, -0.35, i % 2 ? MAU.kem : mau, 0.3)   // mái bạt sọc dốc về trước
  BOX(P, 4.7, 0.2, 0.05, 0, 2.46, 0.47, mau)
  BOX(P, 2.4, 0.66, 0.08, 0, 3.42, -1.0, GO[1]); BOX(P, 2.2, 0.48, 0.1, 0, 3.42, -1.0, MAU.kem)               // biển tên (trống)
  const sot = (x, hang) => NHOM(P, (Q) => { BOX(Q, 0.9, 0.26, 0.76, 0, 0, 0, GO[4]); hang(Q) }, { x, y: 1.05, z: 0.5, rx: 0.3 })   // sọt gỗ nghiêng về phía khách
  sot(-1.56, (Q) => { for (const [x, z] of [[-0.24, -0.1], [0.02, 0.1], [0.26, -0.08]]) THOI(Q, [x, 0.21, z - 0.26], [x + 0.05, 0.21, z + 0.32], 0.12, NT.camRot, 4, 0.25) })
  sot(-0.52, (Q) => { for (const [x, z] of [[-0.22, -0.16], [0.2, -0.18], [-0.04, 0.14], [0.26, 0.16]]) QUA(Q, 0.18, x, 0.25, z, NT.do, 1, 0.9, 1) })
  sot(0.52, (Q) => { BALL(Q, 0.26, -0.19, 0.29, 0, NT.caiNhat); BALL(Q, 0.24, 0.21, 0.27, 0.04, NT.caiSang) })
  sot(1.56, (Q) => { for (const x of [-0.26, 0, 0.26]) THOI(Q, [x, 0.23, -0.3], [x + 0.03, 0.23, 0.32], 0.13, NT.ngo, 4, 0.45) })
  quaBi(P, 0.36, -2.8, 0.7); quaBi(P, 0.24, -2.62, 1.25)
  NHOM(P, (Q) => MUI(Q, 0.32, 0, 0, 0, [NT.duaDam, NT.duaNhat], 8, 1.3, 0.94, 0.94), { x: 2.8, y: 0.3, z: 1.1, ry: 0.4 })
  BOX(P, 0.7, 0.36, 0.56, 2.75, 0.18, 0.35, GO[4]); for (const [x, z] of [[2.6, 0.25], [2.9, 0.27], [2.74, 0.47]]) QUA(P, 0.13, x, 0.44, z, NT.khoai, 1.2, 0.85, 1)   // thùng khoai
  HOPX(P, 0.7, 0.9, 0.05, -2.75, 0.44, 1.85, GO[1], -0.22); HOPX(P, 0.56, 0.74, 0.05, -2.75, 0.45, 1.87, '#3d4a45', -0.22)   // bảng giá (trống) dựng trước sạp
}

function congNongTrai(P, o) {
  const mau = mauCua(o)
  for (const k of [-1, 1]) {
    BOX(P, 0.74, 0.5, 0.74, k * 2.6, 0.25, 0, MAU.da[2]); BOX(P, 0.42, 3.3, 0.42, k * 2.6, 2.05, 0, GO[1])    // trụ gỗ trên bệ đá
    THANH(P, [k * 2.42, 2.75, 0], [k * 1.8, 3.42, 0], 0.14, GO[2])                                           // thanh chống
    BOX(P, 0.05, 0.42, 0.05, k * 1.2, 3.18, 0, MAU.xam[0])                                                   // dây treo biển
    BOX(P, 0.05, 0.75, 0.05, k * 2.6, 4.2, 0, GO[0]); HOPX(P, 0.5, 0.3, 0.03, k * 2.6 + 0.27, 4.4, 0, mau)   // cờ đuôi nheo màu của lớp
  }
  BOX(P, 6.6, 0.34, 0.4, 0, 3.55, 0, GO[2])                                                                  // xà ngang
  NHOM(P, (Q) => GABLE(Q, 0.95, 0.42, 7.0, 0, 0, 0, NT.kho), { y: 3.72, ry: Math.PI / 2 })                    // mái che xà
  BOX(P, 3.2, 0.9, 0.12, 0, 2.55, 0, GO[1]); BOX(P, 2.9, 0.62, 0.16, 0, 2.55, 0, MAU.kem)                     // biển tên (trống), đọc được hai mặt
  VONG(P, 0.55, 0.06, -2.6, 0.62, 0.36, GO[2], 8); HOPX(P, 1.05, 0.06, 0.05, -2.6, 0.62, 0.36, GO[3], 0, 0.4); HOPX(P, 1.05, 0.06, 0.05, -2.6, 0.62, 0.36, GO[3], 0, 0.4 + Math.PI / 2); QUA(P, 0.1, -2.6, 0.62, 0.38, GO[0])   // bánh xe gỗ tựa trụ
  BOX(P, 0.9, 0.5, 0.62, 2.75, 0.25, 0.62, NT.rom[0], 0.2); quaBi(P, 0.26, 2.5, 0.58, 0.5)                    // kiện rơm, quả bí
  BOX(P, 0.5, 0.06, 0.06, 2.6 - 0.44, 2.6, 0, GO[0]); BOX(P, 0.04, 0.2, 0.04, 2.0, 2.5, 0, MAU.xam[0]); BOX(P, 0.26, 0.32, 0.26, 2.0, 2.26, 0, MAU.denVang); HIP(P, 0.36, 0.14, 0.36, 2.0, 2.42, 0, MAU.xam[0])   // đèn treo
  rao(P, -4.8, 0, -2.95, 0, { cuoi: false }); rao(P, 2.95, 0, 4.8, 0, { dau: false })
}

function nhaKhoDungCu(P) {
  const mai = MAU.mai[2], X0 = -0.3, ZT = 1.25
  DUN(P, [[-1.25, 0], [1.25, 0], [1.25, 2.6], [-1.25, 2.0]], 3.2, X0, 0, 0, GO[3], Math.PI / 2)               // thân: mặt sau cao hơn mặt trước
  HOPX(P, 3.7, 0.14, 3.1, X0, 2.4, 0, mai, 0.235)                                                            // mái một dốc, dốc về trước
  BOX(P, 1.12, 1.78, 0.06, -1.1, 0.89, ZT + 0.01, MAU.kem); BOX(P, 0.94, 1.62, 0.06, -1.1, 0.83, ZT + 0.03, TOI)   // khung cửa, lòng nhà tối
  NHOM(P, (Q) => { BOX(Q, 0.94, 1.62, 0.07, 0.47, 0.81, 0, GO[1]); HOPX(Q, 0.09, 1.7, 0.03, 0.47, 0.81, 0.05, GO[3], 0, 0.5) }, { x: -1.57, z: ZT + 0.06, ry: -0.6 })   // cánh cửa hé mở
  BOX(P, 0.9, 0.8, 0.06, 0.55, 1.2, ZT + 0.01, MAU.kem); BOX(P, 0.7, 0.6, 0.06, 0.55, 1.2, ZT + 0.03, MAU.kinh)
  BOX(P, 0.06, 0.6, 0.04, 0.55, 1.2, ZT + 0.06, MAU.kem); BOX(P, 0.7, 0.06, 0.04, 0.55, 1.2, ZT + 0.06, MAU.kem)
  BOX(P, 1.0, 0.2, 0.26, 0.55, 0.7, ZT + 0.14, NT.kho); for (const [x, c] of [[0.25, MAU.tuoi[0]], [0.55, MAU.tuoi[7]], [0.85, MAU.tuoi[0]]]) QUA(P, 0.1, x, 0.88, ZT + 0.14, c)   // bồn hoa dưới cửa sổ
  BOX(P, 0.2, 0.26, 0.2, -1.1, 1.98, ZT + 0.12, MAU.denVang)                                                 // đèn trên cửa
  VONG(P, 0.28, 0.06, -0.3, 1.3, ZT + 0.07, '#4f9d5d', 8)                                                    // cuộn ống nước treo tường
  // dụng cụ dựa tường bên phải: cào, cuốc, xẻng
  const XT = X0 + 1.6
  THANH(P, [XT + 0.34, 0, -0.6], [XT + 0.06, 1.75, -0.6], 0.06, GO[4]); BOX(P, 0.07, 0.07, 0.6, XT + 0.05, 1.78, -0.6, MAU.xam[0]); for (const z of [-0.84, -0.68, -0.52, -0.36]) BOX(P, 0.16, 0.05, 0.05, XT + 0.12, 1.78, z, MAU.xam[0])
  THANH(P, [XT + 0.34, 0, 0], [XT + 0.06, 1.6, 0], 0.06, GO[4]); BOX(P, 0.3, 0.06, 0.24, XT + 0.2, 1.58, 0, MAU.xam[0])
  THANH(P, [XT + 0.3, 0.3, 0.55], [XT + 0.06, 1.7, 0.55], 0.06, GO[4]); HOPX(P, 0.05, 0.42, 0.3, XT + 0.33, 0.19, 0.55, MAU.kimLoai, 0, 0.17)
  CYL(P, 0.36, 0.36, 0.85, 1.75, 0.425, 1.7, GO[2], 8); COT(P, 0.375, 0.1, 1.75, 0.55, 1.7, MAU.xam[0], 8); DIA(P, 0.3, 1.75, 0.86, 1.7, MAU.nuoc[0], 8)   // thùng hứng nước mưa
  for (const [x, z, r] of [[-2.35, 1.0, 0.24], [-2.3, 1.5, 0.2]]) { COT(P, r * 0.72, r * 1.5, x, 0, z, '#c8704a', 5, r); DIA(P, r, x, r * 1.5, z, NT.dat, 5) }   // chậu đất nung
  QUA(P, 0.16, -2.35, 0.5, 1.0, NT.non, 1, 1.1, 1)
  BOX(P, 0.6, 0.42, 0.44, -2.3, 0.21, 0.2, MAU.kem); BOX(P, 0.6, 0.4, 0.44, -2.32, 0.62, 0.16, '#f3e8cc', 0.2)   // bao phân bón
}

// ───────────────────────── ĐỒ LẺ ─────────────────────────
// luống đất 1 × 1, mặt trên cao Y_LUONG; uot = đã tưới (đất sẫm, có vệt nước) — 30 / 40 tam giác vì một ruộng có hàng chục ô
function luong(P, uot) {
  const d = uot ? NT.datUot : NT.dat, s = uot ? NT.datUotSang : NT.datSang
  BOX(P, 0.96, 0.06, 0.96, 0, 0.03, 0, toi(d, 0.14)); BOX(P, 0.88, 0.04, 0.88, 0, 0.08, 0, d)
  for (const x of [-0.29, 0, 0.29]) TAM(P, 0.14, 0.78, x, Y_LUONG + 0.012, 0, s)                              // ba vồng đất
  if (uot) { DIA(P, 0.1, -0.15, Y_LUONG + 0.014, 0.22, MAU.nuoc[0], 5); DIA(P, 0.075, 0.17, Y_LUONG + 0.014, -0.2, MAU.nuoc[0], 5) }
}

function mangAn(P) {
  const L = 1.7
  DUN(P, [[-0.2, 0], [0.2, 0], [0.37, 0.36], [-0.37, 0.36]], L, 0, 0.22, 0, GO[3], Math.PI / 2)                 // thân máng: đáy hẹp, miệng rộng
  for (const k of [-1, 1]) { BOX(P, L + 0.08, 0.07, 0.09, 0, 0.6, k * 0.35, GO[4]); BOX(P, 0.09, 0.07, 0.79, k * (L / 2), 0.6, 0, GO[4]) }   // nẹp miệng máng
  for (const k of [-1, 1]) { BOX(P, 0.13, 0.26, 0.5, k * 0.58, 0.13, 0, GO[1]); BOX(P, 0.15, 0.08, 0.86, k * 0.58, 0.04, 0, GO[1]) }           // hai chân đế
  BOX(P, L - 0.12, 0.08, 0.62, 0, 0.61, 0, NT.rom[0])                                                         // cỏ khô đầy máng
  BALL(P, 0.26, -0.38, 0.68, 0.03, NT.rom[1], 1.5, 0.7, 1.05); BALL(P, 0.23, 0.42, 0.67, -0.03, NT.rom[2], 1.4, 0.7, 1.05)
  LUOI(P, [-0.1, 0.62, 0.2], [0.02, 0.86, 0.42], 0.1, NT.rom[1]); LUOI(P, [0.7, 0.62, 0.1], [0.98, 0.8, 0.22], 0.1, NT.rom[0]); LUOI(P, [-0.7, 0.62, -0.1], [-0.98, 0.84, -0.2], 0.1, NT.rom[0])   // cọng cỏ chìa ra
}

function dongRom(P) {
  // đống rơm quanh cọc
  VOM(P, 1.0, -0.95, 0, -0.15, NT.rom[1], 8, 1.1); VOM(P, 0.64, -0.95, 0.72, -0.15, NT.rom[0], 7, 1.15)
  BOX(P, 0.08, 0.55, 0.08, -0.95, 1.62, -0.15, GO[1]); DIA(P, 1.2, -0.95, 0.02, -0.15, NT.rom[2], 8)
  // cuộn rơm tròn nằm, mặt tròn quay ra trước
  TRUN(P, 0.52, 0.8, 0.85, 0.52, 0.35, NT.rom[0], 8, 'z'); TRUN(P, 0.3, 0.83, 0.85, 0.52, 0.35, NT.rom[2], 6, 'z')
  for (const k of [-1, 1]) TRUN(P, 0.54, 0.07, 0.85, 0.52, 0.35 + k * 0.22, GO[2], 8, 'z', true)              // hai vòng dây
  // kiện rơm vuông
  BOX(P, 0.95, 0.5, 0.62, 0.75, 0.25, -0.75, NT.rom[1], 0.3); BOX(P, 0.06, 0.52, 0.64, 0.75, 0.25, -0.75, GO[2], 0.3)
}

function thungSua(P) {
  const K = MAU.kimLoai, KD = toi(K, 0.18), X = -0.42
  CYL(P, 0.3, 0.3, 0.62, X, 0.31, 0, K, 7); COT(P, 0.3, 0.2, X, 0.62, 0, K, 7, 0.17); COT(P, 0.17, 0.16, X, 0.82, 0, K, 7)   // thân, vai, cổ
  VOM(P, 0.23, X, 0.98, 0, KD, 7, 0.5)                                                                       // nắp
  for (const k of [-1, 1]) BOX(P, 0.06, 0.2, 0.13, X + k * 0.31, 0.62, 0, KD)                                 // hai quai
  // xô sữa
  COT(P, 0.2, 0.36, 0.36, 0, 0.3, K, 7, 0.27); DIA(P, 0.25, 0.36, 0.31, 0.3, MAU.kem, 7)
  THANH(P, [0.1, 0.36, 0.3], [0.36, 0.6, 0.3], 0.04, KD); THANH(P, [0.36, 0.6, 0.3], [0.62, 0.36, 0.3], 0.04, KD)   // quai xô
  // ghế vắt sữa ba chân
  CYL(P, 0.24, 0.24, 0.07, 0.3, 0.37, -0.55, GO[3], 6)
  for (let i = 0; i < 3; i++) { const g = i / 3 * TAU + 0.5; COT(P, 0.045, 0.34, 0.3 + Math.cos(g) * 0.15, 0, -0.55 + Math.sin(g) * 0.15, GO[1], 3) }
}

function dungCu(P) {
  const mau = MAU.tuoi[6], K = MAU.kimLoai
  BOX(P, 0.1, 0.92, 0.1, -0.75, 0.46, -0.2, GO[1]); BOX(P, 0.1, 0.92, 0.1, 0.3, 0.46, -0.2, GO[1]); BOX(P, 1.25, 0.08, 0.08, -0.22, 0.82, -0.2, GO[2])   // giá gỗ
  THANH(P, [-0.5, 0, 0.26], [-0.5, 1.45, -0.2], 0.06, GO[4]); BOX(P, 0.26, 0.05, 0.32, -0.5, 1.44, -0.06, K)   // cuốc dựa giá
  THANH(P, [0.02, 0.26, 0.2], [0.02, 1.4, -0.18], 0.06, GO[4]); HOPX(P, 0.27, 0.42, 0.04, 0.02, 0.14, 0.245, K, -0.33); BOX(P, 0.22, 0.06, 0.06, 0.02, 1.42, -0.19, GO[1])   // xẻng
  // bình tưới
  CYL(P, 0.22, 0.24, 0.36, 0.85, 0.18, 0.3, mau, 7); DIA(P, 0.18, 0.85, 0.365, 0.3, MAU.nuoc[0], 7)
  THANH(P, [1.04, 0.12, 0.3], [1.42, 0.46, 0.3], 0.075, mau); QUA(P, 0.09, 1.44, 0.48, 0.3, toi(mau, 0.2))    // vòi + gương sen
  THANH(P, [0.66, 0.32, 0.3], [0.5, 0.24, 0.3], 0.05, toi(mau, 0.2)); THANH(P, [0.5, 0.24, 0.3], [0.62, 0.08, 0.3], 0.05, toi(mau, 0.2))   // quai
}

// ───────────────────────── GHÉP THỬ ─────────────────────────
function gocNongTrai(P, o) {
  const M = (ma) => DANH_MUC.find((it) => it.ma === 'nt-' + ma)
  const dat = (ma, x, z, ry = 0, oo = o, y = 0) => datMon(P, M(ma), x, z, oo, ry, 1, y)
  // ruộng 6 × 8 ô: mỗi loại hai hàng; cột 1–2 mầm, 3–4 đang lớn, 5–6 chín; nửa trái vừa tưới
  const loai = ['ngo', 'ca-chua', 'bap-cai', 'bi-ngo']
  for (let j = 0; j < 8; j++) for (let i = 0; i < 6; i++) {
    const x = -8.5 + i, z = -0.5 + j
    dat(i < 3 ? 'luong-tuoi' : 'luong-dat', x, z)
    dat(loai[j >> 1], x, z, (i * 7 + j * 3) % 4 * Math.PI / 2, { ...o, giaiDoan: (i >> 1) + 1 }, Y_LUONG)
  }
  TAM(P, 2.4, 7.2, 4.6, 0.02, 4.5, NT.datSang); TAM(P, 6.5, 2.2, 5.5, 0.021, 1.2, NT.datSang)                  // lối đất từ cổng vào kho
  dat('chuong-ga', -6.5, -5.2); dat('thap-nuoc', -0.6, -5.4); dat('kho-thoc', 5.5, -3.2); dat('cong', 4, 8)
  dat('dong-rom', 8.3, 5.3, -0.5); dat('thung-sua', 1.9, 1.6, 0.4); dat('dung-cu', -1.9, 5.2, -0.3); dat('mang-an', 9.0, 2.3, 1.35)
  // hàng rào quanh nông trại, chừa chỗ cổng
  const R = { cao: 0.9, buoc: 1.2 }
  rao(P, -10.5, 8, -10.5, -8, R); rao(P, -10.5, -8, 10.5, -8, { ...R, dau: false }); rao(P, 10.5, -8, 10.5, 8, { ...R, dau: false })
  rao(P, 10.5, 8, 8.8, 8, { ...R, dau: false, cuoi: false }); rao(P, -0.8, 8, -10.5, 8, { ...R, dau: false, cuoi: false })
}

export const DANH_MUC = [
  cayTrong('lua', 'Lúa', 0.9, GD.lua),
  cayTrong('ngo', 'Ngô', 1.66, GD.ngo),
  cayTrong('ca-rot', 'Cà rốt', 0.52, GD.caRot),
  cayTrong('dau-tay', 'Dâu tây', 0.32, GD.dauTay),
  cayTrong('ca-chua', 'Cà chua', 1.02, GD.caChua),
  cayTrong('bi-ngo', 'Bí ngô', 0.61, GD.biNgo),
  cayTrong('bap-cai', 'Bắp cải', 0.46, GD.bapCai),
  cayTrong('khoai-tay', 'Khoai tây', 0.61, GD.khoaiTay),
  cayTrong('dua-hau', 'Dưa hấu', 0.52, GD.duaHau),
  cayTrong('huong-duong', 'Hướng dương', 1.77, GD.huongDuong),
  cayTrong('mia', 'Mía', 1.78, GD.mia),
  cayTrong('cu-cai', 'Củ cải', 0.7, GD.cuCai),
  cayTrong('ot', 'Ớt', 0.88, GD.ot),
  cayTrong('ca-tim', 'Cà tím', 0.73, GD.caTim),
  // ───── công trình ─────
  { ma: 'nt-chuong-ga', ten: 'Chuồng gà', nhom: 'cong-trinh', rong: 7, sau: 5.5, nganSach: 800,
    chan: [[-2.85, -0.5, -2.25, 0.8], [-0.75, 2.95, -2.25, 2.3]], diem: [{ x: 1.0, z: 3.2, nhan: 'Cho gà ăn' }, { x: -1.6, z: 1.6, nhan: 'Nhặt trứng' }],
    choThu: [{ x: 1.9, z: -1.1 }, { x: 0.5, z: 0.3 }, { x: 2.0, z: 0.4 }],
    ve: (P) => chuongGa(P) },
  { ma: 'nt-chuong-bo', ten: 'Chuồng bò', nhom: 'cong-trinh', rong: 9, sau: 8, nganSach: 800,
    chan: [[-4.1, 4.1, -3.8, 3.35]], diem: [{ x: 0, z: 4.3, nhan: 'Cho bò ăn' }, { x: 5.0, z: 1.2, nhan: 'Vắt sữa' }],
    choThu: [{ x: -1.8, z: -1.6 }, { x: 1.6, z: 1.3 }, { x: -1.6, z: 1.6 }],
    ve: (P) => chuongBo(P) },
  { ma: 'nt-chuong-lon', ten: 'Chuồng lợn', nhom: 'cong-trinh', rong: 8, sau: 7, nganSach: 800,
    chan: [[-3.15, 3.15, -2.8, 2.78], [-2.6, -1.8, 2.78, 3.35]], diem: [{ x: -0.1, z: 3.7, nhan: 'Cho lợn ăn' }],
    choThu: [{ x: -1.3, z: 0.8 }, { x: 0.6, z: 0.6 }, { x: -0.6, z: -1.5 }],
    ve: (P) => chuongLon(P) },
  { ma: 'nt-kho-thoc', ten: 'Kho thóc đỏ', nhom: 'cong-trinh', rong: 9, sau: 9, nganSach: 800,
    chan: [[-3.45, 3.45, -3.35, 3.4], [-2.9, -1.6, 3.4, 4.15], [1.3, 2.85, 3.4, 4.25]], diem: [{ x: 0, z: 4.9, nhan: 'Cất nông sản vào kho' }],
    ve: (P) => khoThoc(P) },
  { ma: 'nt-coi-xay-nuoc', ten: 'Cối xay nước', nhom: 'cong-trinh', rong: 10, sau: 7, nganSach: 800,
    chan: [[-4.0, 1.1, -3.3, 0.65], [-3.6, -2.8, 0.65, 1.3], [-1.5, 3.95, 0.4, 1.85]], diem: [{ x: -2.2, z: 1.8, nhan: 'Xay bột' }],
    quay: QUAY_COI, veQuay: (P) => banhXeNuoc(P),     // phố muốn bánh xe quay: vẽ nhà với o.khongBanhXe = true, dựng bánh xe riêng bằng veQuay rồi đặt ở `quay`, xoay quanh trục z
    ve: (P, o) => coiXayNuoc(P, o) },
  { ma: 'nt-nha-kinh', ten: 'Nhà kính', nhom: 'cong-trinh', rong: 8, sau: 6, nganSach: 800,
    chan: [[-2.75, 2.75, -2.3, 2.2], [0.95, 2.6, 2.2, 2.85]], diem: [{ x: 0, z: 3.2, nhan: 'Chăm cây trong nhà kính' }],
    ve: (P) => nhaKinh(P) },
  { ma: 'nt-thap-nuoc', ten: 'Tháp nước', nhom: 'cong-trinh', rong: 5, sau: 5, nganSach: 800,
    chan: [[-1.6, 1.6, -1.6, 1.75]], diem: [{ x: 0.9, z: 2.7, nhan: 'Lấy nước tưới' }],
    ve: (P) => thapNuoc(P) },
  { ma: 'nt-sap-nong-san', ten: 'Sạp bán nông sản', nhom: 'cong-trinh', rong: 8, sau: 4, nganSach: 800,
    chan: [[-2.25, 2.25, -0.25, 1.15], [-2.3, -2.0, -1.15, -0.85], [2.0, 2.3, -1.15, -0.85], [-3.25, -2.3, 0.3, 2.1], [2.3, 3.3, 0, 1.6]], diem: [{ x: 0, z: 2.2, nhan: 'Mua nông sản' }, { x: 0, z: -0.8, nhan: 'Đứng bán hàng' }],
    ve: (P, o) => sapNongSan(P, o) },
  { ma: 'nt-cong', ten: 'Cổng nông trại', nhom: 'cong-trinh', rong: 10, sau: 3, nganSach: 800,
    chan: [[-3.25, -2.2, -0.4, 0.75], [2.2, 3.35, -0.4, 1.0], [-4.9, -2.95, -0.15, 0.15], [2.95, 4.9, -0.15, 0.15]], diem: [{ x: 0, z: 1.8, nhan: 'Vào nông trại' }],
    ve: (P, o) => congNongTrai(P, o) },
  { ma: 'nt-nha-kho', ten: 'Nhà kho dụng cụ', nhom: 'cong-trinh', rong: 7, sau: 5, nganSach: 800,
    chan: [[-2.7, 2.2, -1.6, 2.1]], diem: [{ x: -1.0, z: 2.9, nhan: 'Lấy dụng cụ' }],
    ve: (P) => nhaKhoDungCu(P) },
  // ───── đồ lẻ ─────
  { ma: 'nt-luong-dat', ten: 'Luống đất trống', nhom: 'do-le', rong: 1.4, sau: 1, matTren: Y_LUONG, ve: (P) => luong(P, false) },
  { ma: 'nt-luong-tuoi', ten: 'Luống đã tưới', nhom: 'do-le', rong: 1.4, sau: 1, matTren: Y_LUONG, ve: (P) => luong(P, true) },
  { ma: 'nt-mang-an', ten: 'Máng ăn', nhom: 'do-le', rong: 2.2, sau: 1, chan: [[-0.92, 0.92, -0.45, 0.45]], ve: (P) => mangAn(P) },
  { ma: 'nt-dong-rom', ten: 'Đống rơm và cuộn rơm', nhom: 'do-le', rong: 3.6, sau: 2.6, chan: [[-1.95, 0.05, -1.15, 0.85], [0.2, 1.4, -1.25, 0.8]], ve: (P) => dongRom(P) },
  { ma: 'nt-thung-sua', ten: 'Thùng sữa và xô', nhom: 'do-le', rong: 1.8, sau: 1.4, chan: [[-0.75, 0.65, -0.8, 0.6]], ve: (P) => thungSua(P) },
  { ma: 'nt-dung-cu', ten: 'Bộ cuốc, xẻng, bình tưới', nhom: 'do-le', rong: 2.6, sau: 1, chan: [[-0.85, 1.5, -0.3, 0.55]], ve: (P) => dungCu(P) },
  // ───── ghép thử ─────
  { ma: 'nt-ghep-goc-nong-trai', ten: 'Ghép thử: một góc nông trại', nhom: 'ghep', rong: 23, sau: 18, khongNganSach: true, khongNguoiMau: true,
    ve: (P, o) => gocNongTrai(P, o) },
]
