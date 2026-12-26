// KHO HÌNH — MẢNG HANG VÀ HẦM NGỤC (chỗ ở của quái). Luật: PHONG-CACH.md.
// Chưa có gì của file này được ../main.js nhập. Đây CHỈ LÀ HÌNH: cách đánh boss chưa có luật, file này không chứa luật chơi.
// Tinh thần như quai.js: phiêu lưu, nghịch, không đáng sợ. Không xương người, không máu; bẫy là bẫy kiểu trò chơi (búa bông, chông cao su, bàn đạp lò xo).
// Mọi món đặt ở gốc toạ độ, chân chạm y = 0, MẶT hướng +z (phía máy quay). Bốn nhóm:
//   nhom 'cua'        (7)  cửa hang, mỗi hệ quái một cửa. `he` khớp đúng `he` của quai.js: 'rung' | 'bien' | 'lua' | 'bang' | 'bong-dem' | 'may-moc' | 'sa-mac'.
//                          Có rong, sau, chan, diem (chỗ đứng trước cửa) và `mieng` { x, z, rong, cao } = lòng cửa đi vào được.
//   nhom 'dau-truong' (3)  đấu trường boss. Có rong, sau, chan, diem, choBoss { x, y, z } (chỗ đặt boss, boss quay mặt về +z)
//                          và choDung [{ x, y, z, nhan }] = chỗ đứng CÓ ĐỘ CAO (bậc đá, mặt cầu, đỉnh tháp). `diem` luôn ở mặt đất, ngoài mọi hộp `chan`.
//   nhom 'do-hang'    (15) đồ trong hang, ≤ 250 tam giác. Món có ánh sáng (đuốc, pha lê, cổng, bệ) nhận `o.mau` làm màu sáng.
//   nhom 'o-nen'      (6)  ô nền 6 × 6 theo đúng quy ước của dat.js: tâm ở gốc, không phần nào thò ra ngoài ô, T = −x · P = +x · D = +z · X = −z.
//                          Mặt nền hang ở y = 0,05 (cùng mức gạch và đá núi lửa). `noi` = phía có lối / ray nối sang ô bên, `nuoc` = phía suối chảy qua, `vuc` = phía là vực.
//                          Ray chạy dọc trục x, hai thanh ở z = ±0,5, mặt ray cao 0,18 — `hg-xe-goong` đặt đúng tâm ô là bánh nằm trên ray (truyền o.khongRay = true để khỏi vẽ đoạn ray riêng của xe).
//   nhom 'ghep'       (2)  mục ghép thử, khongNganSach: true. Quái lấy từ quai.js bằng datMon, không chép hình.
// Ngân sách: NGAN_SACH = 250 (đồ trong hang); cửa hang và đấu trường ghi nganSach: 1200; ô nền ghi nganSach: 60.
// CẦN THÊM Ở LÕI: các hàm ở khối "HÀM TẠM" ngay dưới — LUOI lưới tam giác tự do · GO gò đá nhiều tầng · TRU lăng trụ đứng đáy đa giác · DAGIAC đa giác nằm ngang · cung điểm trên cung tròn
//   · BAC bậc đá theo cung tròn · TAMD tấm đứng · HINH hình phẳng đứng (một hoặc hai mặt, nghiêng được) · TRON điểm đa giác đều · vomPts + KHUNG_VOM khung vòm cửa · PHALE tinh thể sáu cạnh chụm nhọn · TRUAB trụ kín nối hai điểm · THUNG thùng loe miệng.
//   (TAMD, HINH, TRON đã viết tạm ở truong.js; LUOI, DAGIAC, cung, TRU đã có bản riêng ở rung-nui.js và dat.js.)
import * as THREE from 'three'
import { BOX, CYL, BALL, THEM, datMon, HOPX, THANH, GAI, COT, TRUN, NON, VOM, HAT, DIA, TAM, VANH, VONG, DUN, SAO, toi, nhat, MAU } from './loi.js'
import { DANH_MUC as QUAI } from './quai.js'

export const NGAN_SACH = 250
export const O_NEN = 6 // cạnh một ô nền, bằng O_DAT của dat.js

// ───────────── HÀM TẠM (chờ đưa vào lõi) ─────────────
const TAU = Math.PI * 2, DO = Math.PI / 180
const rnd = (o, a, b) => a + o.R() * (b - a)
const _va = new THREE.Vector3(), _vb = new THREE.Vector3(), _qq = new THREE.Quaternion(), _YY = new THREE.Vector3(0, 1, 0)
const _dai = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])
const _noi = (g, a, b) => { _va.set(a[0], a[1], a[2]); _vb.set(b[0], b[1], b[2]); _qq.setFromUnitVectors(_YY, _vb.sub(_va).normalize()); g.applyQuaternion(_qq); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); return g }
const _phang = (g) => { g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); return g } // mỗi mặt một hướng sáng ⇒ nhìn ra khối có cạnh
// lưới tam giác tự do: v = [x, y, z, …] cứ 9 số một tam giác, đỉnh ngược chiều kim đồng hồ khi nhìn từ ngoài
const LUOI = (P, v, col) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3)); g.computeVertexNormals(); THEM(P, g, col) }
// gò đá / khối đá: các tầng [bán kính, cao độ, lệch x, lệch z] nối nhau thành vỏ n cạnh, tầng trên so le nửa bước với tầng dưới; k = độ gồ ghề (0…0,15).
// mau = một màu hoặc mảng màu theo tầng. Tầng cuối bán kính 0 thì chụm đỉnh; không thì đậy nắp (t.nap = màu nắp). 2 × n tam giác mỗi tầng, tầng chụm đỉnh n, nắp n − 2.
function GO(P, o, x, z, tang, n, k, mau, t = {}) {
  const sx = t.sx ?? 1, sz = t.sz ?? 1, a0 = t.xoay ?? 0, ds = Array.isArray(mau) ? mau : [mau]
  const V = tang.map(([r, y, dx = 0, dz = 0], i) => {
    if (r === 0) return [[x + dx, y, z + dz]]
    return Array.from({ length: n }, (_, j) => {
      const a = a0 + (j + (i % 2) * 0.5) * TAU / n, rr = r * (1 + (o.R() - 0.5) * 2 * k)
      return [x + dx + Math.cos(a) * rr * sx, i === 0 ? y : y + (o.R() - 0.5) * k * r * 0.5, z + dz + Math.sin(a) * rr * sz]
    })
  })
  for (let i = 0; i < V.length - 1; i++) {
    const A = V[i], B = V[i + 1], v = []
    for (let j = 0; j < n; j++) {
      const j1 = (j + 1) % n
      if (B.length === 1) v.push(...A[j], ...B[0], ...A[j1])
      else v.push(...A[j], ...B[j], ...A[j1], ...A[j1], ...B[j], ...B[j1])
    }
    LUOI(P, v, ds[Math.min(i, ds.length - 1)])
  }
  const N = V[V.length - 1]
  if (N.length > 1) { const v = []; for (let j = 1; j < n - 1; j++) v.push(...N[0], ...N[j + 1], ...N[j]); LUOI(P, v, t.nap ?? ds[ds.length - 1]) }
}
const _hinhXZ = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z))); s.closePath(); return s }
// lăng trụ đứng đáy đa giác [[x, z], …], từ y0 lên y1 (4n − 4 tam giác)
const TRU = (P, pts, y0, y1, col) => { const g = new THREE.ExtrudeGeometry(_hinhXZ(pts), { depth: y1 - y0, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, y0, 0); THEM(P, g, col) }
// đa giác phẳng nằm ngang ở độ cao y, pts = [[x, z], …] (n − 2 tam giác)
const DAGIAC = (P, pts, y, col) => { const g = new THREE.ShapeGeometry(_hinhXZ(pts)); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); THEM(P, g, col) }
// các điểm [x, z] trên cung tròn tâm (cx, cz), bán kính r, từ góc a0 đến a1 (độ; 0° = +x, 90° = +z), chia n đoạn
const cung = (r, a0, a1, n, cx = 0, cz = 0) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * DO; return [cx + r * Math.cos(a), cz + r * Math.sin(a)] })
// bậc đá hình cung: từ bán kính r0 ra r1, từ y0 lên y1, giữa hai góc a0 và a1 (8n + 4 tam giác)
const BAC = (P, r0, r1, y0, y1, a0, a1, n, col) => TRU(P, [...cung(r1, a0, a1, n), ...cung(r0, a1, a0, n)], y0, y1, col)
// tấm đứng nhìn từ +z, rộng w cao h, (x, y, z) là tâm — 2 tam giác
const TAMD = (P, w, h, x, y, z, col, ry = 0) => { const g = new THREE.PlaneGeometry(w, h); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col) }
const _lat = (g) => { const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i]; a[i] = a[i + 2]; a[i + 2] = t } const n = g.attributes.normal.array; for (let i = 0; i < n.length; i++) n[i] = -n[i]; return g }
// hình phẳng dựng đứng nhìn từ +z: pts = [[x, y], …]; haiMat = true thì thấy cả từ sau; rx = −π/2 thì nằm ngửa lên trời (n − 2 tam giác mỗi mặt)
const HINH = (P, pts, x, y, z, col, ry = 0, haiMat = false, rx = 0) => {
  const s = new THREE.Shape(); pts.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]))); s.closePath()
  const g = new THREE.ShapeGeometry(s), ds = haiMat ? [g, _lat(g.clone())] : [g]
  for (const k of ds) { if (rx) k.rotateX(rx); if (ry) k.rotateY(ry); k.translate(x, y, z); THEM(P, k, col) }
}
const NGUA = -Math.PI / 2 // rx của HINH để hình nằm ngửa trên mặt sàn
const TRON = (r, n = 8, sx = 1, sy = 1) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU; return [r * Math.cos(a) * sx, r * Math.sin(a) * sy] })
// đường viền vòm cửa: chân rộng w, cao h (thân thẳng rồi nửa tròn), cung chia n đoạn; đi từ chân phải lên đỉnh sang chân trái
const vomPts = (w, h, n = 6) => { const r = w / 2, y0 = h - r; return [[r, 0], ...Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * i / n; return [r * Math.cos(a), y0 + r * Math.sin(a)] }), [-r, 0]] }
// khung vòm cửa: lòng rộng w cao h, thành dày t, sâu d theo z; (x, y, z) là tâm đáy (8n + 20 tam giác)
const KHUNG_VOM = (P, w, h, t, d, x, y, z, col, n = 6, ry = 0) => DUN(P, [...vomPts(w + 2 * t, h + t, n), ...vomPts(w, h, n).reverse()], d, x, y, z, col, ry)
// tinh thể: lăng trụ seg cạnh từ a, chụm nhọn ở b (3 × seg tam giác)
const PHALE = (P, a, b, r, col, nhon = 0.32, colNhon = col, seg = 6) => {
  const c = a.map((v, i) => v + (b[i] - v) * (1 - nhon))
  THEM(P, _phang(_noi(new THREE.CylinderGeometry(r, r * 0.8, _dai(a, c), seg, 1, true), a, c)), col)
  THEM(P, _phang(_noi(new THREE.ConeGeometry(r, _dai(c, b), seg, 1, true), c, b)), colNhon)
}
// trụ kín nối điểm a → b, bán kính r (4 × seg tam giác)
const TRUAB = (P, a, b, r, col, seg = 8) => THEM(P, _noi(new THREE.CylinderGeometry(r, r, _dai(a, b), seg), a, b), col)
// thùng bốn mặt loe miệng: miệng rộng wT, đáy rộng wB (theo x), sâu = rộng × tiLe, cao h, đáy ở y0 (16 tam giác)
const THUNG = (P, wT, wB, h, tiLe, x, y0, z, col) => { let g = new THREE.CylinderGeometry(wT / Math.SQRT2, wB / Math.SQRT2, h, 4); g.rotateY(Math.PI / 4); g.scale(1, 1, tiLe); g = _phang(g); g.translate(x, y0 + h / 2, z); THEM(P, g, col) }

// ───────────── màu ─────────────
// bảng màu từng hệ: chép đúng giá trị của quai.js (quai.js không xuất) để cửa hang cùng tông với quái ở trong
const HE = {
  rung: { la: '#5fb869', laDam: '#3f8a4b', laNhat: '#a8dd8c', go: '#8a5a3c', goDam: '#6b4226', goNhat: '#c98b5e', do: '#e5484d' },
  bien: { xanh: '#3f7cac', ngoc: '#5fc4c0', nhat: '#9be0e8', sanHo: '#ff7b54', cat: '#f6e7b8', vo: '#f7b9a0', hong: '#ffb3c7' },
  lua: { do: '#e5484d', doDam: '#b5343a', cam: '#ff8f3f', vang: '#ffd23f', nong: '#ffb703', than: '#4a3b3b', thanNhat: '#6b5555', da: '#7a5148', bung: '#ffe08a' },
  bang: { bang: '#bfe8f5', dam: '#6ec1e4', sau: '#3f8fc4', tuyet: '#f4fbff', tim: '#b9a8f0' },
  dem: { dem: '#3b2f63', tim: '#6a4fb3', nhat: '#a48be0', sao: '#ffe28a', trang: '#f4f1ff', xanh: '#7de3e1', may: '#5d5590', mayDam: '#453c75' },
  may: { thep: '#9aa7b8', dam: '#5c6b80', sang: '#d5dde8', vang: '#ffc533', do: '#e5484d', den: '#7de3e1', cam: '#ff8f3f', xanh: '#3f7cac', man: '#1f3a4d' },
  saMac: { cat: '#f6e7b8', catDam: '#ead698', dat: '#dcb98c', nung: '#c9744a', nungDam: '#9c5433', xr: '#4fa878', xrDam: '#3d8a61', vai: '#f1e6cf', da: '#e2b866', daDam: '#c99a4a', lam: '#2f6fb3', do: '#e5484d', vang: '#ffd23f' },
}
const D = MAU.da // đá xám tím: sẫm → sáng
// nền hang, vách, vực
const H = { nen: '#7d7893', nenToi: '#6c6782', nenSang: '#908ba6', vach: '#5b566f', vachSang: '#a39eb7', vuc: ['#463d6a', '#322a52', '#201a3a'], suoi: '#4fd1c5', suoiSang: '#b5f5ec', uot: '#5d5873', san: '#b4aec6', sanToi: '#948eaa' }
const VANG = '#e9c46a', TOI = '#2b2440', TOI2 = '#1c1730', DAY = '#d9b98a'
const PL = ['#7de3e1', '#b9a8f0', '#ff9ecb', '#ffd76a', '#9be08a'] // màu pha lê
const CO = ['#e5484d', '#3f7cac', '#ffc533', '#5fb869'] // màu cờ đuôi nheo
const Y_HANG = 0.05, E = 0.012

// ───────────── mảnh dùng chung ─────────────
// lòng cửa hang: khung vòm nhô ra trước gò, mặt trước khung ở z; trong là hai lớp màu lòng hang (81 tam giác)
function mieng(P, w, h, z, colKhung, colLong, colSau, t = 0.5, d = 1.5) {
  KHUNG_VOM(P, w, h, t, d, 0, 0, z - d / 2, colKhung, 6)
  HINH(P, vomPts(w, h, 6), 0, 0, z - 0.26, colLong); HINH(P, vomPts(w * 0.62, h * 0.78, 5), 0, 0, z - 0.25, colSau)
}
// cây nấm: thân kem, mũ vòm, hai chấm (44 tam giác)
const nam = (P, x, y, z, r, h, colMu, colCham = MAU.kem) => {
  COT(P, r * 0.34, h, x, y, z, MAU.kem, 5, r * 0.25); VOM(P, r, x, y + h - 0.03, z, colMu, 6, 0.72)
  for (const [dx, dz] of [[0.42, 0.34], [-0.45, 0.25]]) HAT(P, r * 0.17, x + dx * r, y + h + r * 0.5, z + dz * r, colCham, 1, 0.55, 1)
}
// cành san hô (64 tam giác)
const sanHo = (P, x, z, s, col) => {
  for (const [a, b, t] of [[[0, 0, 0], [0, 1.3, 0], 0.32], [[0, 0.7, 0], [-0.7, 1.6, 0.1], 0.22], [[0, 0.9, 0], [0.65, 1.9, -0.1], 0.22], [[0, 1.3, 0], [0.1, 2.3, 0.15], 0.2], [[-0.7, 1.6, 0.1], [-0.9, 2.3, 0], 0.16]])
    THANH(P, [x + a[0] * s, a[1] * s, z + a[2] * s], [x + b[0] * s, b[1] * s, z + b[2] * s], t * s, col, 4)
  for (const b of [[-0.9, 2.3, 0], [0.65, 1.9, -0.1], [0.1, 2.3, 0.15]]) HAT(P, 0.17 * s, x + b[0] * s, b[1] * s, z + b[2] * s, nhat(col, 0.3))
}
// bánh răng dựng đứng nhìn từ +z: đĩa + răng hộp + trục (4 × rang + 12 × rang + 24 tam giác)
const BANH_RANG = (P, R, day, x, y, z, col, rang = 8, colTruc = col, xoay = 0) => {
  TRUN(P, R, day, x, y, z, col, rang, 'z')
  for (let i = 0; i < rang; i++) { const a = xoay + i * TAU / rang; HOPX(P, R * 0.4, R * 0.36, day * 0.9, x + Math.cos(a) * R * 1.06, y + Math.sin(a) * R * 1.06, z, col, 0, a - Math.PI / 2) }
  TRUN(P, R * 0.28, day + 0.18, x, y, z, colTruc, 6, 'z')
}
// trăng khuyết bụng quay sang trái, bán kính R (14 điểm)
const TRANG_KHUYET = (R, n = 7) => [
  ...Array.from({ length: n + 1 }, (_, i) => { const a = (-125 + 250 * i / n) * DO; return [-R * Math.cos(a), R * Math.sin(a)] }),
  ...Array.from({ length: n - 1 }, (_, i) => { const b = (100.7 - 201.4 * (i + 1) / n) * DO; return [R * 0.42 - R * 0.833 * Math.cos(b), R * 0.833 * Math.sin(b)] }),
]
// ngọn lửa: ba lưỡi nhọn, lưỡi to ở giữa, lưỡi sẫm lệch trái, lõi sáng phía trước; (x, y, z) là tâm đáy, s = cỡ (28 tam giác)
const ngonLua = (P, x, y, z, s, col = HE.lua.cam) => {
  GAI(P, [x, y, z], [x + 0.07 * s, y + 1.05 * s, z], 0.34 * s, col, 5)
  GAI(P, [x - 0.2 * s, y, z + 0.04 * s], [x - 0.4 * s, y + 0.66 * s, z + 0.04 * s], 0.2 * s, toi(col, 0.14), 4)
  GAI(P, [x + 0.05 * s, y, z + 0.17 * s], [x + 0.12 * s, y + 0.64 * s, z + 0.22 * s], 0.2 * s, nhat(col, 0.55), 5)
}
// chậu lửa trên trụ đá (64 tam giác)
const chauLua = (P, x, y, z, h, col = HE.lua.cam, ry = 0) => {
  BOX(P, 0.8, h, 0.8, x, y + h / 2, z, D[1], ry); CYL(P, 0.62, 0.38, 0.4, x, y + h + 0.2, z, HE.may.dam, 6); ngonLua(P, x, y + h + 0.3, z, 1.25, col)
}
// nền một ô
const NEN = (P, y, col) => BOX(P, O_NEN, 0.2, O_NEN, 0, y - 0.1, 0, col)
// vài mảng đá đậm nhạt và sỏi nằm lọt trong ô: mép ô luôn một màu ⇒ ghép không thấy đường nối
const mangDa = (P, o, n, y, cols) => { for (let i = 0; i < n; i++) TAM(P, rnd(o, 1.1, 1.9), rnd(o, 0.7, 1.2), rnd(o, -1.7, 1.7), y + E, rnd(o, -1.7, 1.7), cols[i % cols.length], rnd(o, 0, 3.1)) }
// chỗ đứng có độ cao: trên cung tròn bán kính r (góc tính bằng độ; 0° = +x, 90° = +z) hoặc trên lưới
const _lam = (v) => Math.round(v * 100) / 100
const choCung = (r, y, a0, a1, buoc, nhan, cz = 0) => { const out = []; for (let a = a0; a <= a1 + 0.01; a += buoc) out.push({ x: _lam(r * Math.cos(a * DO)), y, z: _lam(cz + r * Math.sin(a * DO)), nhan }); return out }
const choLuoi = (xs, zs, y, nhan) => zs.flatMap((z) => xs.map((x) => ({ x, y, z, nhan })))
const matDat = (ds) => ds.map(({ x, z, nhan }) => ({ x, z, nhan }))

export const DANH_MUC = [
  // ═════════════ CỬA HANG (7): mỗi hệ một cửa, nhìn hình bóng và màu từ xa là biết hang của hệ nào ═════════════
  {
    ma: 'hg-cua-rung', ten: 'Cửa hang hệ rừng', nhom: 'cua', he: 'rung', rong: 12, sau: 12.6, nganSach: 1200,
    chan: [[-4.9, 4.9, -5.0, 2.6], [-2.0, -1.25, 2.6, 4.1], [1.25, 2.0, 2.6, 4.1]], diem: [{ x: 0, z: 5.4, nhan: 'Vào hang hệ rừng' }], mieng: { x: 0, z: 3.4, rong: 2.5, cao: 3.0 },
    // gốc cây khổng lồ bị cưa ngang: mặt cắt có vân gỗ, rễ to xoè ra ôm lấy cửa, chồi non mọc lại trên đỉnh, nấm đỏ, dây leo rủ trước cửa, đom đóm
    ve: (P, o) => {
      const R = HE.rung, zc = -0.8
      GO(P, o, 0, zc, [[4.5, 0], [3.5, 1.0], [3.0, 3.0], [3.2, 4.7]], 9, 0.07, [R.goDam, R.go, R.go], { sz: 0.85, nap: R.goNhat })
      DIA(P, 2.2, 0, 4.83, zc, nhat(R.goNhat, 0.4), 9); DIA(P, 1.5, 0.1, 4.845, zc, R.goNhat, 8); DIA(P, 0.8, 0.15, 4.86, zc + 0.05, nhat(R.goNhat, 0.4), 7); DIA(P, 0.28, 0.18, 4.875, zc + 0.05, R.go, 6)
      // rễ
      for (const [ax, ay, az, bx, bz, r] of [[-2.0, 2.4, 1.5, -3.0, 5.0, 0.8], [2.0, 2.4, 1.5, 3.0, 5.0, 0.8], [-3.0, 1.8, 0.2, -5.6, 1.6, 0.7], [3.0, 1.8, 0.2, 5.6, 1.4, 0.7], [-1.8, 1.6, -2.8, -3.6, -5.0, 0.6], [2.2, 1.6, -2.6, 4.4, -4.7, 0.6]])
        GAI(P, [ax, ay, az], [bx, 0.05, bz], r, R.go, 5)
      mieng(P, 2.5, 3.0, 4.0, R.go, '#3b2a1e', '#221610', 0.45, 1.5)
      // chồi non trên mặt cắt
      THANH(P, [-1.5, 4.7, zc - 0.9], [-1.9, 6.3, zc - 1.2], 0.34, R.go)
      BALL(P, 1.3, -2.0, 6.9, zc - 1.2, R.laDam, 1.2, 0.85, 1); BALL(P, 1.0, -0.9, 7.5, zc - 1.4, R.la, 1.2, 0.85, 1); BALL(P, 0.8, -2.7, 7.6, zc - 0.9, R.laNhat, 1.1, 0.85, 1)
      // nấm
      nam(P, 4.3, 0, 3.4, 0.95, 1.2, R.do); nam(P, 3.3, 0, 4.6, 0.55, 0.65, R.do); nam(P, 1.9, 4.8, zc + 0.9, 0.62, 0.6, R.do); nam(P, -4.2, 0, 3.7, 0.6, 0.8, '#ff8f3f')
      // dây leo rủ trước cửa, rêu
      for (const [x, d] of [[-1.35, 1.2], [-0.7, 0.65], [0.5, 0.8], [1.3, 1.3]]) BOX(P, 0.15, d, 0.06, x, 3.5 - d / 2, 4.04, R.laDam)
      HAT(P, 0.2, -1.35, 2.25, 4.06, R.laNhat, 1, 1.3, 0.5); HAT(P, 0.2, 1.3, 2.15, 4.06, R.laNhat, 1, 1.3, 0.5)
      VOM(P, 1.2, 2.3, 4.72, zc - 1.5, R.la, 6, 0.3); VOM(P, 1.0, 0.5, 3.4, 3.3, R.laNhat, 6, 0.32, 1.3, 0.6)
      for (const [x, y, z] of [[-1.9, 2.2, 4.7], [1.7, 3.0, 4.9], [0.6, 1.3, 5.3]]) HAT(P, 0.1, x, y, z, '#ffe28a')
      DIA(P, 1.3, 0, 0.02, 4.9, '#cfa173', 8)
    },
  },
  {
    ma: 'hg-cua-bien', ten: 'Cửa hang hệ biển', nhom: 'cua', he: 'bien', rong: 12, sau: 12.6, nganSach: 1200,
    chan: [[-4.8, 4.8, -5.0, 2.6], [-2.1, -1.3, 2.6, 4.0], [1.3, 2.1, 2.6, 4.0]], diem: [{ x: 0, z: 5.4, nhan: 'Vào hang hệ biển' }], mieng: { x: 0, z: 3.3, rong: 2.6, cao: 3.0 },
    // vỏ ốc xoắn khổng lồ dựng trên bãi cát: các vòng xoắn hồng nhạt xen kem, gai ốc quanh vai, san hô, sao biển, vũng nước, viên ngọc trai trên vỏ sò
    ve: (P, o) => {
      const B = HE.bien, zc = -0.9, sang = nhat(B.vo, 0.55)
      DIA(P, 5.6, 0, 0.03, 0, B.cat, 12)
      GO(P, o, 0, zc, [[4.0, 0], [4.5, 1.1], [3.5, 2.1], [3.8, 2.7, -0.1, -0.1], [2.7, 3.7, -0.2, -0.2], [2.9, 4.2, -0.3, -0.3], [1.8, 5.1, -0.5, -0.4], [1.9, 5.5, -0.6, -0.5], [0.9, 6.3, -0.8, -0.6], [0, 7.2, -1.0, -0.7]], 10, 0.02,
        [B.vo, B.vo, sang, sang, B.vo, B.vo, sang, sang, B.vo], { sz: 0.85 })
      for (const a of [0, 35, 145, 180, 215, 250, 290, 325]) { const c = Math.cos(a * DO), s = Math.sin(a * DO); GAI(P, [c * 4.2, 1.15, zc + s * 4.2 * 0.85], [c * 5.3, 1.95, zc + s * 5.3 * 0.85], 0.45, B.cat, 4) }
      mieng(P, 2.6, 3.0, 3.9, sang, '#2a4f73', '#1b3554', 0.5, 1.5)
      // vỏ sò mở, trong có ngọc trai
      VOM(P, 0.8, 3.7, 0.04, 4.0, B.hong, 6, 0.35); BALL(P, 0.38, 3.7, 0.62, 4.0, '#fff5fb')
      DUN(P, [[-0.75, 0], [-0.88, 0.5], [-0.52, 0.98], [0, 1.14], [0.52, 0.98], [0.88, 0.5], [0.75, 0]], 0.12, 3.7, 0.3, 3.5, B.hong, -0.25)
      sanHo(P, -4.4, 2.7, 1.2, B.sanHo); sanHo(P, 4.7, 0.9, 0.9, B.hong)
      DUN(P, SAO(0.62), 0.14, -2.7, 0.1, 4.7, B.sanHo, 0.4, true)
      DIA(P, 1.5, 0.5, 0.045, 4.6, B.ngoc, 9); DIA(P, 0.9, 0.7, 0.06, 4.7, B.nhat, 7)
      for (const [x, y, z, r] of [[-1.7, 1.2, 4.3, 0.16], [-2.0, 2.1, 4.2, 0.12], [1.9, 2.6, 4.2, 0.14], [1.6, 3.6, 4.0, 0.1]]) HAT(P, r, x, y, z, B.nhat)
      for (const [x, z, h, l] of [[-3.5, 3.9, 1.7, -0.3], [-3.1, 4.3, 1.2, 0.2], [2.6, 4.9, 1.0, 0.2]]) GAI(P, [x, 0.05, z], [x + l, h, z], 0.2, B.ngoc, 4)
    },
  },
  {
    ma: 'hg-cua-lua', ten: 'Cửa hang hệ lửa', nhom: 'cua', he: 'lua', rong: 12, sau: 11, nganSach: 1200,
    chan: [[-5.2, 5.2, -5.2, 2.7], [-2.1, -1.3, 2.7, 4.2], [1.3, 2.1, 2.7, 4.2], [-3.2, -2.3, 3.9, 4.9], [2.3, 3.2, 3.9, 4.9]], diem: [{ x: 0, z: 5.4, nhan: 'Vào hang hệ lửa' }], mieng: { x: 0, z: 3.5, rong: 2.6, cao: 3.0 },
    // núi lửa con: miệng núi đầy dung nham, ba dòng dung nham chảy xuống sườn, lòng cửa hang rực cam vàng, khói bốc lên từng cụm, hai chậu lửa hai bên
    ve: (P, o) => {
      const L = HE.lua, zc = -0.8, sz = 0.85, S = (a, r, y) => [Math.cos(a * DO) * r, y, zc + Math.sin(a * DO) * r * sz]
      GO(P, o, 0, zc, [[4.9, 0], [4.0, 1.6], [3.0, 3.4], [2.2, 5.0]], 10, 0.06, [L.than, L.thanNhat, L.da], { sz, nap: L.da })
      VANH(P, 2.2, 1.5, 0.85, 0, 4.8, zc, L.da, 10); DIA(P, 1.55, 0, 5.4, zc, L.cam, 10); DIA(P, 0.95, 0.1, 5.415, zc, L.vang, 8)
      // dung nham chảy: lớp cam ngoài, lõi vàng ở dòng trước
      const d1 = [S(52, 2.2, 5.6), S(50, 3.15, 3.45), S(42, 4.15, 1.65), S(38, 4.85, 0.42)]
      for (let i = 0; i < 3; i++) { THANH(P, d1[i], d1[i + 1], 0.6, L.cam); THANH(P, d1[i].map((v, k) => v + (k === 1 ? 0.16 : 0)), d1[i + 1].map((v, k) => v + (k === 1 ? 0.16 : 0)), 0.3, L.vang) }
      const d2 = [S(160, 2.2, 5.6), S(168, 3.15, 3.45), S(175, 4.15, 1.65)]
      for (let i = 0; i < 2; i++) THANH(P, d2[i], d2[i + 1], 0.55, L.cam)
      THANH(P, S(120, 2.2, 5.6), S(124, 3.05, 3.7), 0.45, L.cam); HAT(P, 0.28, ...S(125, 3.25, 3.35), L.nong, 1, 1.4, 1)
      DIA(P, 1.25, 4.3, 0.04, 2.3, L.cam, 8); DIA(P, 0.75, 4.3, 0.055, 2.3, L.vang, 6)
      for (const [a, b] of [[S(100, 4.45, 1.2), S(104, 3.85, 2.3)], [S(104, 3.85, 2.3), S(97, 3.3, 3.1)]]) THANH(P, a, b, 0.14, L.cam)
      mieng(P, 2.6, 3.0, 4.1, L.thanNhat, L.cam, L.vang, 0.5, 1.5)
      // khói
      BALL(P, 0.7, 0.3, 6.7, zc, '#cfc6c2', 1.25, 0.75, 1); BALL(P, 0.9, -0.5, 7.9, zc - 0.2, '#ddd6d2', 1.25, 0.75, 1); BALL(P, 1.1, 0.4, 9.2, zc - 0.4, '#ebe6e2', 1.25, 0.75, 1)
      for (const [x, y, z, c] of [[-2.6, 3.9, 3.2, L.vang], [2.4, 4.6, 2.6, L.cam], [-1.2, 6.4, 0.8, L.cam], [3.4, 2.4, 3.6, L.vang]]) HAT(P, 0.11, x, y, z, c)
      for (const s of [-1, 1]) { CYL(P, 0.36, 0.46, 1.0, s * 2.75, 0.5, 4.4, L.thanNhat, 6); ngonLua(P, s * 2.75, 0.95, 4.4, 1.05, L.cam) }
      for (const [x, z, r] of [[-4.6, 3.3, 0.45], [-3.9, 4.2, 0.3], [4.9, 0.4, 0.4]]) HAT(P, r, x, r * 0.75, z, L.than, 1.2, 0.8, 1)
    },
  },
  {
    ma: 'hg-cua-bang', ten: 'Cửa hang hệ băng', nhom: 'cua', he: 'bang', rong: 12, sau: 13, nganSach: 1200,
    chan: [[-5.3, 5.3, -5.2, 2.7], [-2.1, -1.3, 2.7, 4.1], [1.3, 2.1, 2.7, 4.1]], diem: [{ x: 0, z: 5.6, nhan: 'Vào hang hệ băng' }], mieng: { x: 0, z: 3.4, rong: 2.6, cao: 3.0 },
    // gò tuyết đội một vương miện tinh thể băng xoè ra, nhũ băng treo trên cửa, lòng hang xanh thẳm, mặt ao đóng băng trước cửa
    ve: (P, o) => {
      const G = HE.bang, zc = -0.8
      GO(P, o, 0, zc, [[5.0, 0], [4.4, 1.3], [3.1, 2.7], [1.5, 3.5], [0, 3.8]], 9, 0.06, [G.bang, G.tuyet, G.tuyet, G.tuyet], { sz: 0.82 })
      for (const [x0, z0, x1, y1, z1, r, col] of [
        [0, -1.0, 0.2, 8.4, -1.6, 0.9, G.bang], [-1.3, -0.9, -2.8, 7.0, -1.6, 0.72, G.dam], [1.3, -0.9, 3.0, 6.7, -1.5, 0.72, G.dam],
        [-2.4, -0.6, -4.7, 5.0, -1.0, 0.56, G.bang], [2.4, -0.6, 4.8, 4.8, -0.9, 0.56, G.tim], [-0.7, -1.9, -1.4, 6.4, -3.5, 0.6, G.tim], [0.8, -2.0, 1.7, 6.1, -3.6, 0.6, G.bang],
      ]) PHALE(P, [x0, 1.6, z0], [x1, y1, z1], r, col, 0.3, nhat(col, 0.4))
      mieng(P, 2.6, 3.0, 4.0, G.dam, '#2f6ea3', '#1f4d78', 0.5, 1.5)
      VOM(P, 1.9, 0, 3.42, 3.2, G.tuyet, 6, 0.3, 1, 0.5)
      for (const [x, len] of [[-1.55, 1.0], [-0.95, 0.7], [-0.3, 0.42], [0.35, 0.5], [0.95, 0.75], [1.5, 0.95]]) GAI(P, [x, 3.46, 4.06], [x, 3.46 - len, 4.06], 0.15, G.tuyet, 4)
      for (const [a, b, r, c] of [[[-4.4, 0, 2.7], [-5.0, 1.9, 3.0], 0.36, G.dam], [[-3.7, 0, 3.4], [-3.6, 1.3, 3.7], 0.3, G.bang], [[4.3, 0, 2.5], [5.0, 2.1, 2.8], 0.36, G.bang], [[3.6, 0, 3.4], [3.4, 1.2, 3.7], 0.3, G.tim]]) PHALE(P, a, b, r, c, 0.35, nhat(c, 0.4))
      BOX(P, 0.7, 0.7, 0.7, -2.7, 0.35, 4.7, G.bang, 0.4); BOX(P, 0.5, 0.5, 0.5, -2.1, 0.25, 5.4, G.dam, 0.9)
      DIA(P, 1.4, 1.3, 0.03, 5.0, G.dam, 8); TAM(P, 0.9, 0.12, 1.1, 0.045, 4.8, G.tuyet, 0.5); TAM(P, 0.5, 0.1, 1.6, 0.045, 5.4, G.tuyet, 0.5)
      for (const [x, y, z] of [[-2.2, 4.6, 2.2], [2.6, 3.9, 2.6], [0.9, 5.6, 1.2]]) HAT(P, 0.11, x, y, z, G.tuyet)
      VOM(P, 0.9, -4.2, 0, 4.4, G.tuyet, 6, 0.5); VOM(P, 0.7, 3.2, 0, 4.9, G.tuyet, 6, 0.5)
    },
  },
  {
    ma: 'hg-cua-bong-dem', ten: 'Cửa hang hệ bóng đêm', nhom: 'cua', he: 'bong-dem', rong: 12, sau: 11.4, nganSach: 1200,
    chan: [[-4.9, 4.9, -5.0, 2.7], [-2.1, -1.3, 2.7, 4.1], [1.3, 2.1, 2.7, 4.1]], diem: [{ x: 0, z: 5.4, nhan: 'Vào hang hệ bóng đêm' }], mieng: { x: 0, z: 3.4, rong: 2.6, cao: 3.0 },
    // núi đá tím chóp nghiêng, trăng khuyết vàng ngồi trên đỉnh, sao lấm tấm trên thân và bay cạnh trăng, mây tím quấn chân núi, hai đèn lồng xanh
    ve: (P, o) => {
      const N = HE.dem, MAY = ['#9d94d2', '#8379bd'], zc = -0.8, sz = 0.85, S = (a, r, y, dx = 0) => [dx + Math.cos(a * DO) * r, y, zc + Math.sin(a * DO) * r * sz]
      GO(P, o, 0, zc, [[4.5, 0], [3.7, 1.6], [2.7, 3.3, -0.1], [1.8, 4.8, -0.3], [1.0, 6.0, -0.5], [0.75, 6.5, -0.55]], 8, 0.06, [N.dem, N.dem, N.tim, N.tim, N.nhat], { sz, nap: N.nhat })
      DUN(P, TRANG_KHUYET(1.55), 0.42, -0.5, 7.95, zc, N.sao)
      DUN(P, SAO(0.5), 0.14, 1.5, 7.7, zc + 0.2, N.sao); DUN(P, SAO(0.34), 0.12, 2.5, 6.3, zc + 0.5, N.trang)
      for (const [a, r, y, dx, c] of [[60, 3.3, 2.5, 0, N.sao], [125, 3.2, 2.6, 0, N.trang], [100, 2.35, 4.1, -0.2, N.xanh], [40, 2.4, 4.0, -0.2, N.trang], [150, 3.9, 1.3, 0, N.sao], [80, 1.5, 5.4, -0.4, N.sao]]) HAT(P, 0.14, ...S(a, r, y, dx), c)
      mieng(P, 2.6, 3.0, 4.0, N.tim, '#231a45', '#150f2e', 0.5, 1.5)
      HINH(P, SAO(0.3), 0.35, 1.75, 3.77, N.sao); HINH(P, TRON(0.07, 4), -0.45, 1.1, 3.77, N.trang); HINH(P, TRON(0.06, 4), -0.2, 2.3, 3.77, N.xanh)
      for (const [x, y, z, r, c] of [[-4.3, 0.6, 2.7, 1.1, MAY[0]], [3.7, 0.55, 2.4, 1.0, MAY[1]], [-4.6, 0.55, -0.9, 0.95, MAY[1]], [3.9, 0.6, -1.7, 0.95, MAY[0]], [2.6, 0.42, 4.4, 0.7, MAY[0]]]) { BALL(P, r, x, y, z, c, 1.35, 0.55, 1); BALL(P, r * 0.62, x + r * 0.9, y + r * 0.22, z - 0.2, c, 1.3, 0.6, 1) }
      for (const s of [-1, 1]) { THANH(P, [s * 2.6, 0, 4.5], [s * 2.6, 2.5, 4.5], 0.14, N.mayDam); THANH(P, [s * 2.6, 2.5, 4.5], [s * 2.05, 2.8, 4.55], 0.12, N.mayDam); HAT(P, 0.25, s * 2.05, 2.42, 4.55, N.xanh, 0.8, 1.25, 0.8) }
      for (const [a, b, r, c] of [[[-3.4, 0, 3.6], [-3.9, 1.7, 3.9], 0.32, N.nhat], [[-2.9, 0, 4.2], [-2.8, 1.1, 4.5], 0.26, N.tim], [[3.7, 0, 3.4], [4.0, 1.3, 3.7], 0.28, N.nhat]]) PHALE(P, a, b, r, c, 0.35, nhat(c, 0.4))
    },
  },
  {
    ma: 'hg-cua-may-moc', ten: 'Cửa hang hệ máy móc', nhom: 'cua', he: 'may-moc', rong: 12, sau: 12.6, nganSach: 1200,
    chan: [[-5.9, 5.9, -4.9, 2.3], [-2.3, -1.5, 2.3, 3.9], [1.5, 2.3, 2.3, 3.9]], diem: [{ x: 0, z: 5.4, nhan: 'Vào hang hệ máy móc' }], mieng: { x: 0, z: 3.3, rong: 3.0, cao: 3.2 },
    // hầm thép hai tầng: bánh răng vàng khổng lồ ăn khớp bánh răng cam trên nóc, cổng vuông có vạch vàng đen, đèn báo đỏ, ống khói, ống dẫn, ray chạy vào cửa
    ve: (P, o) => {
      const M = HE.may
      BOX(P, 10.4, 2.8, 7.0, 0, 1.4, -1.2, M.dam); BOX(P, 10.8, 0.25, 7.4, 0, 2.92, -1.2, M.sang); BOX(P, 7.6, 1.5, 5.2, 0, 3.8, -1.6, M.thep)
      for (const s of [-1, 1]) HOPX(P, 0.3, 3.3, 6.0, s * 5.45, 1.55, -1.2, M.thep, 0, s * 0.2)
      // cổng vuông
      for (const s of [-1, 1]) BOX(P, 0.8, 3.3, 1.6, s * 1.9, 1.65, 3.05, M.thep)
      BOX(P, 4.9, 0.8, 1.7, 0, 3.7, 3.05, M.sang)
      TAMD(P, 3.0, 3.3, 0, 1.65, 3.5, M.man); TAMD(P, 2.0, 2.5, 0, 1.25, 3.51, '#15293a'); BOX(P, 2.6, 0.12, 0.1, 0, 3.18, 3.72, M.den)
      TAMD(P, 4.7, 0.6, 0, 3.7, 3.91, '#2b2f3a')
      for (let i = 0; i < 5; i++) HINH(P, [[0, 0], [0.45, 0], [0.75, 0.6], [0.3, 0.6]], -2.3 + i * 0.94, 3.4, 3.92, M.vang)
      // hai bánh răng trên nóc
      BANH_RANG(P, 1.9, 0.5, -1.7, 5.0, -0.2, M.vang, 8, M.dam); BANH_RANG(P, 1.1, 0.4, 1.55, 4.95, 0.35, M.cam, 6, M.dam, 0.3)
      // ống khói, khói
      CYL(P, 0.45, 0.52, 3.0, 3.1, 6.0, -3.0, M.dam, 6); CYL(P, 0.6, 0.6, 0.25, 3.1, 7.5, -3.0, M.vang, 6); CYL(P, 0.35, 0.4, 2.0, 2.0, 5.5, -3.7, M.thep, 6); CYL(P, 0.48, 0.48, 0.2, 2.0, 6.5, -3.7, M.do, 6)
      BALL(P, 0.6, 3.2, 8.4, -3.0, '#c9d1dc', 1.2, 0.8, 1); BALL(P, 0.8, 3.6, 9.5, -3.2, '#dbe2ea', 1.2, 0.8, 1)
      // đèn báo trên cổng, ống dẫn, van, đinh tán, ăng ten, ray
      for (const s of [-1, 1]) { COT(P, 0.24, 0.25, s * 2.0, 4.1, 3.3, M.dam, 6); VOM(P, 0.27, s * 2.0, 4.35, 3.3, M.do, 6) }
      TRUN(P, 0.22, 2.7, -3.75, 0.9, 2.5, M.cam, 6, 'x'); TRUN(P, 0.3, 0.16, -4.6, 0.9, 2.5, M.sang, 6, 'x'); TRUN(P, 0.3, 0.16, -3.0, 0.9, 2.5, M.sang, 6, 'x')
      VONG(P, 0.45, 0.08, 3.8, 1.5, 2.38, M.do, 8); HAT(P, 0.14, 3.8, 1.5, 2.4, M.sang)
      for (const [x, y] of [[-4.6, 2.3], [-3.0, 2.3], [3.0, 2.4], [4.7, 2.4], [4.7, 0.5], [2.9, 0.5]]) HAT(P, 0.1, x, y, 2.32, M.sang)
      THANH(P, [-3.2, 4.55, -2.8], [-3.2, 6.7, -2.8], 0.1, M.dam); HAT(P, 0.2, -3.2, 6.85, -2.8, M.den)
      for (const s of [-1, 1]) BOX(P, 0.1, 0.13, 2.6, s * 0.5, 0.065, 5.0, M.dam)
      for (const z of [4.2, 5.0, 5.8]) TAM(P, 1.5, 0.3, 0, 0.02, z, MAU.go[3])
    },
  },
  {
    ma: 'hg-cua-sa-mac', ten: 'Cửa hang hệ sa mạc', nhom: 'cua', he: 'sa-mac', rong: 12, sau: 12, nganSach: 1200,
    chan: [[-4.8, 4.8, -5.6, 2.0], [-3.1, -1.3, 2.0, 4.1], [1.3, 3.1, 2.0, 4.1], [-3.55, -2.95, 4.25, 4.85], [2.95, 3.55, 4.25, 4.85]], diem: [{ x: 0, z: 5.4, nhan: 'Vào hang hệ sa mạc' }], mieng: { x: 0, z: 3.5, rong: 2.6, cao: 3.0 },
    // kim tự tháp bậc thang bằng sa thạch, chóp vàng; cổng tháp vát nhô ra trước, khung cửa vàng, đĩa mặt trời có cánh, hai bên khắc dấu phép tính; hai cột nhọn, xương rồng, cây cọ, chum đất, cuộn băng của xác ướp lăn ra cửa
    ve: (P) => {
      const S = HE.saMac, zc = -1.8, zp = 2.4
      DIA(P, 5.9, 0, 0.03, 0, S.cat, 12)
      // bốn bậc tháp, chóp vàng
      BOX(P, 9.6, 1.3, 7.6, 0, 0.65, zc, S.dat); BOX(P, 7.6, 1.3, 6.0, 0, 1.95, zc, S.daDam); BOX(P, 5.6, 1.3, 4.4, 0, 3.25, zc, S.da); BOX(P, 3.6, 1.2, 2.8, 0, 4.5, zc, S.catDam)
      THUNG(P, 0.04, 2.4, 1.6, 0.8, 0, 5.1, zc, S.vang)
      // cổng tháp vát, gờ mái lam viền vàng
      THUNG(P, 5.2, 6.2, 4.4, 0.39, 0, 0, zp, S.da); BOX(P, 5.6, 0.3, 2.4, 0, 4.55, zp, S.lam); BOX(P, 5.3, 0.14, 2.2, 0, 4.77, zp, S.vang)
      mieng(P, 2.6, 3.0, 4.1, S.vang, '#8a5a2c', '#4a2c14', 0.5, 1.5)
      // đĩa mặt trời có cánh trên cửa
      HINH(P, TRON(0.4, 8), 0, 3.95, 3.48, S.do)
      for (const s of [-1, 1]) HINH(P, [[s * 0.45, 0.12], [s * 1.7, 0.3], [s * 1.55, -0.02], [s * 0.5, -0.2]], 0, 3.95, 3.47, S.lam, 0, true)
      // dấu phép tính khắc hai bên cửa: cộng, bằng, nhân, chia
      BOX(P, 0.5, 0.12, 0.06, -2.3, 2.9, 3.5, S.lam); BOX(P, 0.12, 0.5, 0.06, -2.3, 2.9, 3.5, S.lam)
      for (const y of [1.78, 2.0]) BOX(P, 0.5, 0.11, 0.06, -2.38, y, 3.545, S.lam)
      for (const rz of [0.785, -0.785]) HOPX(P, 0.58, 0.12, 0.06, 2.3, 2.9, 3.5, S.lam, 0, rz)
      BOX(P, 0.5, 0.11, 0.06, 2.38, 1.9, 3.545, S.lam); for (const y of [1.68, 2.12]) BOX(P, 0.13, 0.13, 0.06, 2.38, y, 3.545, S.lam)
      // hai cột nhọn chóp vàng, đai lam
      for (const s of [-1, 1]) { THUNG(P, 0.36, 0.58, 2.7, 1, s * 3.25, 0, 4.55, S.daDam); THUNG(P, 0.03, 0.36, 0.55, 1, s * 3.25, 2.7, 4.55, S.vang); BOX(P, 0.56, 0.14, 0.56, s * 3.25, 1.1, 4.55, S.lam) }
      // xương rồng ba nhánh, xương rồng tròn nở hoa
      COT(P, 0.34, 2.3, -5.0, 0, 3.4, S.xr, 6); VOM(P, 0.34, -5.0, 2.3, 3.4, S.xr, 6, 0.8)
      THANH(P, [-5.0, 1.15, 3.4], [-5.55, 1.15, 3.4], 0.3, S.xrDam); THANH(P, [-5.55, 1.05, 3.4], [-5.55, 1.85, 3.4], 0.3, S.xrDam); THANH(P, [-5.0, 1.55, 3.4], [-4.45, 1.55, 3.4], 0.3, S.xrDam); THANH(P, [-4.45, 1.45, 3.4], [-4.45, 2.35, 3.4], 0.3, S.xrDam)
      HAT(P, 0.16, -5.0, 2.62, 3.4, '#ff8fab', 1.2, 0.6, 1.2)
      BALL(P, 0.55, 4.5, 0.45, 4.5, S.xrDam, 1, 0.85, 1); HAT(P, 0.15, 4.5, 0.95, 4.5, S.vang, 1.2, 0.6, 1.2)
      // cây cọ nghiêng, chùm quả
      THANH(P, [4.7, 0.04, 3.0], [4.95, 1.7, 3.0], 0.36, '#a8763f'); THANH(P, [4.95, 1.6, 3.0], [4.7, 3.3, 3.1], 0.3, '#b98a52')
      for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.4; GAI(P, [4.7, 3.3, 3.1], [4.7 + Math.cos(a) * 1.15, 2.9, 3.1 + Math.sin(a) * 1.15], 0.3, i % 2 ? S.xr : S.xrDam, 4) }
      HAT(P, 0.14, 4.58, 3.08, 3.3, S.nung); HAT(P, 0.12, 4.86, 3.04, 3.22, S.nung)
      // chum đất nung
      CYL(P, 0.24, 0.34, 0.75, -4.0, 0.375, 4.75, S.nung, 6); CYL(P, 0.28, 0.24, 0.12, -4.0, 0.8, 4.75, S.nungDam, 6); CYL(P, 0.18, 0.25, 0.5, -4.6, 0.25, 5.0, S.nungDam, 6)
      // cuộn băng của xác ướp lăn ra khỏi cửa
      TAM(P, 0.3, 1.5, 0.9, 0.045, 4.55, S.vai, 0.43); TRUN(P, 0.2, 0.32, 1.25, 0.2, 5.3, S.vai, 6, 'x')
      // cát dồn chân tháp
      VOM(P, 1.2, -4.2, 0, 2.3, S.catDam, 6, 0.4, 1.2, 0.8); VOM(P, 1.0, 4.2, 0, 2.2, S.catDam, 6, 0.4, 1.2, 0.8)
    },
  },

  // ═════════════ ĐẤU TRƯỜNG BOSS (3) ═════════════
  {
    ma: 'hg-dau-truong-tron', ten: 'Đấu trường sân tròn', nhom: 'dau-truong', rong: 21, sau: 21, nganSach: 1200,
    chan: [[-10.3, -6.9, -6.9, 5.2], [6.9, 10.3, -6.9, 5.2], [-6.9, -1.6, -10.3, -7.1], [1.6, 6.9, -10.3, -7.1], [-1.6, 1.6, -10.3, -8.7], [-6.9, -4.8, -7.1, -5.4], [4.8, 6.9, -7.1, -5.4], [-4.1, -3.3, 6.6, 7.4], [3.3, 4.1, 6.6, 7.4]],
    // chỗ các em đứng đánh: nửa vòng trước của sân; chỗ cả lớp đứng xem: ba bậc đá hai bên (choDung có độ cao)
    diem: matDat(choCung(6.0, 0, 15, 165, 25, 'Đứng đánh boss')),
    choBoss: { x: 0, y: 0.1, z: -0.5 },
    choDung: [
      ...choCung(7.8, 0.6, 158, 248, 15, 'Đứng xem'), ...choCung(7.8, 0.6, 292, 382, 15, 'Đứng xem'), ...choCung(8.8, 1.2, 158, 248, 15, 'Đứng xem'), ...choCung(8.8, 1.2, 292, 382, 15, 'Đứng xem'),
      ...choCung(9.8, 1.8, 173, 233, 15, 'Đứng xem'), ...choCung(9.8, 1.8, 307, 367, 15, 'Đứng xem'),
    ],
    // sân đá tròn có ngôi sao vàng đánh dấu chỗ boss, ba bậc đá ôm hai bên và phía sau, hở phía trước cho máy quay; cổng vòm phía sau là lối boss ra, bốn chậu lửa trên bậc cao nhất
    ve: (P, o) => {
      DIA(P, 7.3, 0, 0.062, 0, D[1], 16); DIA(P, 6.3, 0, 0.074, 0, D[2], 16); DIA(P, 4.7, 0, 0.086, -0.5, D[0], 12); DIA(P, 4.3, 0, 0.098, -0.5, D[2], 12)
      HINH(P, SAO(2.2), 0, 0.11, -0.5, VANG, 0, false, NGUA)
      for (const [a0, a1] of [[150, 255], [285, 390]]) { BAC(P, 7.3, 10.3, 0, 0.6, a0, a1, 5, D[0]); BAC(P, 8.3, 10.3, 0.6, 1.2, a0, a1, 5, D[1]); BAC(P, 9.3, 10.3, 1.2, 1.8, a0, a1, 5, D[0]) }
      // cổng boss
      BOX(P, 5.4, 5.0, 1.6, 0, 2.5, -9.5, D[0])
      KHUNG_VOM(P, 3.0, 3.6, 0.55, 1.0, 0, 0, -8.4, D[2], 6); HINH(P, vomPts(3.0, 3.6, 6), 0, 0, -8.15, TOI); HINH(P, vomPts(1.9, 2.8, 5), 0, 0, -8.14, TOI2)
      HINH(P, SAO(0.4), 0, 4.55, -8.68, VANG)
      for (const s of [-1, 1]) { THANH(P, [s * 2.2, 5.0, -9.5], [s * 2.2, 7.0, -9.5], 0.1, MAU.go[2]); HINH(P, [[0, 0], [1.1, -0.32], [0, -0.64]], s * 2.2, 7.0, -9.5, CO[s > 0 ? 0 : 1], 0, true) }
      for (const a of [160, 245, 295, 380]) chauLua(P, 9.8 * Math.cos(a * DO), 1.8, 9.8 * Math.sin(a * DO), 2.2, HE.lua.cam, -a * DO)
      for (const s of [-1, 1]) { BOX(P, 0.7, 1.2, 0.7, s * 3.7, 0.6, 7.0, D[1]); HAT(P, 0.3, s * 3.7, 1.58, 7.0, PL[0], 0.8, 1.3, 0.8) }
      TAM(P, 3.2, 2.6, 0, 0.066, 8.4, D[2]); TAM(P, 2.6, 0.3, 0, 0.078, 7.6, VANG)
      for (const [x, z, r] of [[-5.6, 3.6, 0.3], [5.9, 2.2, 0.26], [-3.2, -5.6, 0.28]]) HAT(P, r, x, 0.2, z, D[0], 1.2, 0.7, 1)
    },
  },
  {
    ma: 'hg-dau-truong-cau', ten: 'Đấu trường cầu đá qua vực', nhom: 'dau-truong', rong: 14, sau: 22, nganSach: 1200,
    chan: [[-6.7, 6.7, -9.7, 8.2], [-2.0, 2.0, 8.2, 10.2]],
    diem: [{ x: 0, z: 10.4 + 0.5, nhan: 'Lên cầu đá' }],
    choBoss: { x: 0, y: 2.25, z: -5.6 },
    // các em đứng trên mỏm đá phía trước (ba hàng) và trên mặt cầu
    choDung: [...choLuoi([-5.2, -3.9, -2.6, -1.3, 0, 1.3, 2.6, 3.9, 5.2], [5.2, 6.4, 7.6], 2.22, 'Đứng trên mỏm đá'), ...choLuoi([-0.7, 0.7], [0.2, 1.3, 2.4, 3.4], 2.5, 'Đứng trên cầu')],
    // hai mỏm đá cao 2,2 cách nhau một cái vực: boss ở mỏm sau, cả lớp ở mỏm trước, cầu đá vòm nối hai bên; đáy vực tối có dòng sông sáng tít bên dưới, bậc thang lên ở phía trước
    ve: (P, o) => {
      const Y = 2.2
      TAM(P, 13.2, 6.6, 0, 0.03, 1.3, H.vuc[1]); TAM(P, 13.2, 3.4, 0, 0.042, 1.3, H.vuc[2])
      DAGIAC(P, [[-6.6, 1.0], [-3, 1.5], [0, 1.1], [3, 1.6], [6.6, 1.2], [6.6, 1.6], [3, 2.0], [0, 1.5], [-3, 1.9], [-6.6, 1.4]], 0.054, '#3fb7c9')
      for (const [x, z, h, r] of [[-4.6, 2.7, 1.5, 0.5], [-3.5, 0.3, 1.0, 0.4], [4.2, 3.0, 1.6, 0.5], [5.3, 0.5, 1.1, 0.4], [3.3, -0.2, 0.8, 0.35]]) GAI(P, [x, 0, z], [x + 0.1, h, z], r, H.vuc[0], 4)
      for (const [x, z, r] of [[-5.3, 1.6, 0.8], [5.7, 2.0, 0.7], [-2.6, 3.2, 0.6]]) BALL(P, r, x, 0.45, z, HE.dem.may, 1.5, 0.45, 1)
      const SAU = [[-6.4, -9.6], [6.4, -9.6], [6.7, -6], [6.1, -1.9], [2.4, -1.4], [-2.4, -1.4], [-6.1, -1.9], [-6.7, -6]]
      TRU(P, SAU, 0, Y, D[0]); DAGIAC(P, SAU.map(([x, z]) => [x * 0.96, -5.5 + (z + 5.5) * 0.95]), Y + E, D[2])
      const TRUOC = [[-6.2, 4.4], [-2.4, 4.0], [2.4, 4.0], [6.2, 4.4], [6.5, 8.2], [-6.5, 8.2]]
      TRU(P, TRUOC, 0, Y, D[0]); DAGIAC(P, TRUOC.map(([x, z]) => [x * 0.96, 6.1 + (z - 6.1) * 0.93]), Y + E, D[2])
      // cầu vòm: hình cắt dọc đùn ngang 3
      DUN(P, [[-3.0, 2.2], [-1.3, 2.5], [1.3, 2.5], [3.0, 2.2], [3.0, 1.3], [1.6, 1.85], [0, 2.05], [-1.6, 1.85], [-3.0, 1.3]], 3.0, 0, 0, 1.3, D[1], Math.PI / 2)
      TAM(P, 1.6, 2.6, 0, 2.512, 1.3, D[2])
      for (const s of [-1, 1]) {
        for (const [z, y] of [[-0.5, 2.66], [0.7, 2.74], [1.9, 2.74], [3.1, 2.66]]) BOX(P, 0.36, 0.45, 0.8, s * 1.4, y, z, D[0])
        for (const z of [-1.95, 4.55]) { BOX(P, 0.5, 1.3, 0.5, s * 1.8, Y + 0.65, z, D[1]); HAT(P, 0.26, s * 1.8, Y + 1.62, z, PL[0], 0.8, 1.3, 0.8) }
        chauLua(P, s * 5.3, Y, -2.7, 0.9)
      }
      for (let i = 0; i < 4; i++) { const h = 0.55 * (4 - i); BOX(P, 4.0, h, 0.5, 0, h / 2, 8.45 + i * 0.5, D[1]) }
      TAM(P, 3.0, 4.0, 0, Y + 2 * E, 6.15, D[1]); TAM(P, 2.2, 0.3, 0, Y + 3 * E, 7.6, VANG)
      for (const s of [-1, 1]) {
        BOX(P, 0.5, 0.5, 3.0, s * 5.95, Y + 0.25, 6.3, D[0]); HAT(P, 0.28, s * 4.6, Y + 0.14, 5.0, D[1], 1.2, 0.7, 1)
        THANH(P, [s * 2.4, Y, 7.9], [s * 2.4, Y + 2.4, 7.9], 0.1, MAU.go[2]); HINH(P, [[0, 0], [1.0, -0.3], [0, -0.6]], s * 2.4, Y + 2.4, 7.9, CO[s > 0 ? 0 : 1], 0, true)
      }
      // vòng đá và ngôi sao đánh dấu chỗ boss, hàng đá nhọn sau lưng boss
      DIA(P, 3.6, 0, Y + 2 * E, -5.6, D[1], 12); DIA(P, 3.2, 0, Y + 3 * E, -5.6, D[2], 12); HINH(P, SAO(1.7), 0, Y + 4 * E, -5.6, VANG, 0, false, NGUA)
      for (const [x, h, r, c] of [[-5.2, 3.2, 0.9, 1], [-2.8, 4.4, 1.0, 0], [0, 5.2, 1.1, 1], [2.8, 4.2, 1.0, 0], [5.2, 3.0, 0.9, 1]]) GAI(P, [x, Y - 0.3, -8.7], [x * 1.08, Y + h, -9.1], r, D[c], 5)
    },
  },
  {
    ma: 'hg-dau-truong-thap', ten: 'Đấu trường đỉnh tháp', nhom: 'dau-truong', rong: 20, sau: 20, nganSach: 1200,
    chan: [[-8.2, 8.2, -8.2, 8.2]],
    diem: [{ x: 0, z: 9.0, nhan: 'Lên đỉnh tháp' }],
    choBoss: { x: 0, y: 6.06, z: -0.6 },
    // các em đứng hai vòng ở nửa trước của đỉnh tháp (cao 6); lên bằng cửa ở chân tháp, ra ở nắp gỗ trên sân
    choDung: [...choCung(6.4, 6.03, 0, 180, 15, 'Đứng trên đỉnh tháp'), ...choCung(7.2, 6.03, 7.5, 172.5, 15, 'Đứng trên đỉnh tháp')],
    // một ngọn tháp tròn nhô lên khỏi biển mây: thân tháp cao 6 có cửa vòm ở chân và cửa sổ tối, đầu tháp loe ra đỡ sân tròn có tường răng cưa, bốn chòi mái nhọn cắm cờ, mây quấn quanh chân tháp
    ve: (P, o) => {
      const Y = 6.0, n = 16
      CYL(P, 7.2, 7.0, 4.8, 0, 2.4, 0, D[0], n); CYL(P, 8.2, 7.2, 1.2, 0, 5.4, 0, D[1], n)
      DIA(P, 7.9, 0, Y + E, 0, D[2], n); DIA(P, 5.2, 0, Y + 2 * E, -0.6, D[0], 12); DIA(P, 4.8, 0, Y + 3 * E, -0.6, D[2], 12); HINH(P, SAO(2.3), 0, Y + 4 * E, -0.6, VANG, 0, false, NGUA)
      // tường răng cưa: mỗi mặt tháp một mấu, chừa hai mặt trước cho máy quay
      for (let k = 1; k < n - 1; k++) { const t = (k + 0.5) * TAU / n; BOX(P, 1.5, 0.75, 0.55, Math.sin(t) * 7.75, Y + 0.375, Math.cos(t) * 7.75, D[1], t) }
      // cửa sổ tối trên thân tháp
      for (const k of [1, 3, 12, 14]) { const t = (k + 0.5) * TAU / n; HOPX(P, 0.8, 1.5, 0.06, Math.sin(t) * 7.04, k % 2 ? 3.2 : 2.4, Math.cos(t) * 7.04, TOI, 0.04, 0, t) }
      // cửa vòm ở chân tháp, lối vào, nắp gỗ trên sân
      KHUNG_VOM(P, 2.2, 2.8, 0.45, 1.0, 0, 0, 7.05, D[2], 6); HINH(P, vomPts(2.2, 2.8, 6), 0, 0, 7.3, TOI); HINH(P, vomPts(1.4, 2.2, 5), 0, 0, 7.31, TOI2)
      TAM(P, 2.4, 1.5, 0, 0.02, 8.3, D[2]); TAM(P, 1.6, 1.6, 0, Y + 2 * E, 6.3, MAU.go[2]); TAM(P, 1.3, 0.12, 0, Y + 3 * E, 6.3, MAU.go[4])
      // bốn chòi
      for (let i = 0; i < 4; i++) {
        const t = (i + 0.5) * TAU / 4, x = Math.sin(t) * 8.0, z = Math.cos(t) * 8.0
        CYL(P, 1.0, 0.85, 2.6, x, Y - 0.6 + 1.3, z, D[1], 6); NON(P, 1.3, 1.5, x, Y + 2.0, z, CO[i % 2], 6)
        THANH(P, [x, Y + 3.4, z], [x, Y + 4.7, z], 0.08, MAU.go[2]); HINH(P, [[0, 0], [0.9, -0.28], [0, -0.56]], x, Y + 4.7, z, CO[2], 0, true)
      }
      // biển mây quanh chân tháp: mỗi cụm hai múi dẹt, chừa phía trước cho cửa
      for (const [a, r, c] of [[18, 1.5, 0], [50, 1.3, 1], [128, 1.35, 0], [160, 1.5, 1], [196, 1.35, 0], [232, 1.45, 1], [268, 1.35, 0], [304, 1.45, 1], [340, 1.35, 0]]) {
        const m = c ? '#e3eaf3' : '#f4f7fb'
        BALL(P, r, Math.cos(a * DO) * 8.1, 0.75, Math.sin(a * DO) * 8.1, m, 1.3, 0.55, 1.3); BALL(P, r * 0.68, Math.cos((a + 17) * DO) * 8.5, 1.25, Math.sin((a + 17) * DO) * 8.5, m, 1.3, 0.6, 1.3)
      }
      for (const [a, y] of [[35, 2.5], [150, 2.9], [250, 2.6]]) BALL(P, 0.95, Math.cos(a * DO) * 7.7, y, Math.sin(a * DO) * 7.7, '#f4f7fb', 1.5, 0.5, 1.5)
      CYL(P, 0.6, 0.75, 0.5, 0, Y + 0.25, -6.3, D[1], 6); PHALE(P, [0, Y + 0.5, -6.3], [0, Y + 2.7, -6.3], 0.45, PL[0], 0.35, nhat(PL[0], 0.5))
    },
  },

  // ═════════════ ĐỒ TRONG HANG (15) ═════════════
  {
    ma: 'hg-duoc', ten: 'Đuốc', nhom: 'do-hang', rong: 1.2,
    // màu lửa theo o.mau (không truyền thì lửa cam)
    ve: (P, o) => {
      const lua = o.mau || HE.lua.cam
      CYL(P, 0.3, 0.44, 0.32, 0, 0.16, 0, D[1], 6)
      COT(P, 0.1, 1.5, 0, 0.32, 0, MAU.go[2], 5, 0.085); COT(P, 0.14, 0.14, 0, 1.25, 0, MAU.kimLoai, 5)
      CYL(P, 0.38, 0.17, 0.4, 0, 2.0, 0, toi(MAU.kimLoai, 0.35), 6)
      ngonLua(P, 0, 2.1, 0, 1, lua); HAT(P, 0.06, 0.14, 3.34, 0, nhat(lua, 0.4))
    },
  },
  {
    ma: 'hg-den-pha-le', ten: 'Đèn pha lê', nhom: 'do-hang', rong: 1.4,
    // viên pha lê to ngồi trên ba càng kim loại; màu theo o.mau
    ve: (P, o) => {
      const m = o.mau || o.pick(PL)
      CYL(P, 0.42, 0.56, 0.3, 0, 0.15, 0, D[0], 6); CYL(P, 0.2, 0.3, 0.6, 0, 0.6, 0, D[1], 6)
      for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + 0.5; THANH(P, [Math.cos(a) * 0.16, 0.85, Math.sin(a) * 0.16], [Math.cos(a) * 0.42, 1.32, Math.sin(a) * 0.42], 0.09, MAU.kimLoai) }
      HAT(P, 0.44, 0, 1.66, 0, m, 0.85, 1.7, 0.85)
      HAT(P, 0.1, 0.52, 2.15, 0.1, nhat(m, 0.5)); HAT(P, 0.08, -0.46, 1.35, 0.22, nhat(m, 0.5)); HAT(P, 0.07, 0.1, 2.62, -0.2, nhat(m, 0.5))
    },
  },
  {
    ma: 'hg-cot-da', ten: 'Cột đá', nhom: 'do-hang', rong: 2.2,
    // cột đá: chân loe, đầu cột phình rồi thu lại gồ ghề, hai đai đá, ba vạch khắc phát sáng, rêu bám chân
    ve: (P, o) => {
      GO(P, o, 0, 0, [[0.95, 0], [0.82, 0.35], [0.6, 0.62], [0.56, 3.35], [0.76, 3.75], [0.8, 4.1], [0.42, 4.42, 0.06, -0.04]], 7, 0.06, [D[0], D[1], D[2], D[1], D[0], D[1]], { nap: D[2] })
      CYL(P, 0.68, 0.68, 0.16, 0, 1.3, 0, D[0], 7); CYL(P, 0.68, 0.68, 0.16, 0, 2.7, 0, D[0], 7)
      for (const y of [1.72, 2.0, 2.28]) TAMD(P, 0.24, 0.13, 0, y, 0.63, PL[0])
      VOM(P, 0.55, 0.55, 0, 0.6, MAU.la[1], 6, 0.4); HAT(P, 0.22, -0.85, 0.12, 0.5, D[1], 1.2, 0.7, 1); HAT(P, 0.16, -0.55, 0.09, 0.85, D[0], 1.2, 0.7, 1)
    },
  },
  {
    ma: 'hg-thach-nhu', ten: 'Cụm măng đá', nhom: 'do-hang', rong: 3.4,
    // năm măng đá cao thấp mọc từ nền hang, đầu nhọn sáng màu, vũng nước đọng và một giọt nước đang rơi
    ve: (P, o) => {
      for (const [x, z, r, h, c] of [[0, -0.2, 0.62, 2.7, 0], [-0.85, 0.25, 0.45, 1.7, 1], [0.8, 0.35, 0.42, 1.4, 1], [0.25, 0.9, 0.3, 0.8, 2], [-0.5, -0.8, 0.36, 1.2, 0]])
        GO(P, o, x, z, [[r, 0], [r * 0.66, h * 0.36], [r * 0.34, h * 0.72], [0, h]], 5, 0.08, [D[c], D[Math.min(3, c + 1)], D[3]])
      DIA(P, 0.6, 0.95, 0.02, -0.55, H.suoi, 7); HAT(P, 0.07, 0, 3.2, -0.2, H.suoiSang, 1, 1.7, 1)
      HAT(P, 0.16, -1.2, 0.09, -0.3, D[1], 1.2, 0.7, 1); HAT(P, 0.13, 1.25, 0.07, 0.75, D[0], 1.2, 0.7, 1)
    },
  },
  {
    ma: 'hg-cum-pha-le', ten: 'Cụm pha lê', nhom: 'do-hang', rong: 2.8,
    // sáu tinh thể sáu cạnh xoè ra từ một ụ đá; màu theo o.mau
    ve: (P, o) => {
      const m = o.mau || o.pick(PL), ms = [m, toi(m, 0.16), nhat(m, 0.25)]
      GO(P, o, 0, 0, [[1.25, 0], [0.95, 0.32], [0, 0.56]], 6, 0.1, [D[0], D[1]])
      for (const [x0, z0, x1, y1, z1, r, k] of [[0, 0, 0.15, 2.5, -0.1, 0.36, 0], [-0.4, 0.1, -1.1, 1.8, 0.2, 0.28, 1], [0.4, 0.05, 1.15, 1.6, 0.3, 0.26, 2], [0.05, -0.4, 0.3, 1.5, -1.0, 0.24, 1], [-0.1, 0.45, -0.3, 1.1, 1.0, 0.22, 2], [0.55, -0.3, 0.95, 0.95, -0.75, 0.18, 0]])
        PHALE(P, [x0, 0.2, z0], [x1, y1, z1], r, ms[k], 0.34, nhat(ms[k], 0.45))
      HAT(P, 0.08, -0.7, 2.3, 0.3, nhat(m, 0.6)); HAT(P, 0.07, 0.8, 2.1, -0.2, nhat(m, 0.6))
    },
  },
  {
    ma: 'hg-cau-da', ten: 'Cầu đá', nhom: 'do-hang', rong: 7.2, sau: 2.6, matCau: 1.05,
    // cầu vòm chạy dọc trục x, dài 7 rộng 2,2, mặt cầu cao nhất 1,05; hai dốc lên thoải, lan can đá thấp
    ve: (P, o) => {
      DUN(P, [[-3.5, 0], [-2.2, 0.75], [-0.9, 1.05], [0.9, 1.05], [2.2, 0.75], [3.5, 0], [2.5, 0], [1.6, 0.5], [0, 0.72], [-1.6, 0.5], [-2.5, 0]], 2.2, 0, 0, 0, D[1])
      TAM(P, 1.8, 1.5, 0, 1.062, 0, D[2])
      for (const s of [-1, 1]) HOPX(P, 1.34, 0.04, 1.5, s * 1.55, 0.915, 0, D[2], 0, -s * 0.227)
      for (const z of [-0.98, 0.98]) {
        BOX(P, 1.9, 0.34, 0.26, 0, 1.22, z, D[0])
        for (const s of [-1, 1]) { HOPX(P, 1.42, 0.34, 0.26, s * 1.56, 1.07, z, D[0], 0, -s * 0.227); BOX(P, 0.42, 0.62, 0.42, s * 2.55, 0.72, z, D[2]) }
      }
      VOM(P, 0.5, -0.5, 1.37, -0.98, MAU.la[1], 6, 0.3, 1.4, 0.5)
    },
  },
  {
    ma: 'hg-cong-dich-chuyen', ten: 'Cổng dịch chuyển', nhom: 'do-hang', rong: 3.8,
    // vòng đá dựng trên bệ hai bậc, trong vòng là ba lớp sáng xoáy vào tâm (thấy từ cả hai phía), bốn viên đá phát sáng trên vòng; màu theo o.mau
    ve: (P, o) => {
      const m = o.mau || PL[0]
      CYL(P, 1.75, 1.85, 0.25, 0, 0.125, 0, D[0], 8); CYL(P, 1.3, 1.4, 0.25, 0, 0.375, 0, D[1], 8)
      VONG(P, 1.45, 0.3, 0, 2.2, 0, D[2], 10)
      HINH(P, TRON(1.28, 10), 0, 2.2, 0, toi(m, 0.3), 0, true)
      for (const s of [1, -1]) { const ry = s > 0 ? 0 : Math.PI; HINH(P, TRON(0.9, 8), 0.06 * s, 2.2, s * 0.03, m, ry); HINH(P, TRON(0.48, 6), s * 0.14, 2.28, s * 0.05, nhat(m, 0.65), ry) }
      for (const a of [35, 145, 215, 325]) HAT(P, 0.11, Math.cos(a * DO) * 1.5, 2.2 + Math.sin(a * DO) * 1.5, 0.15, m)
      HAT(P, 0.26, 0, 4.05, 0, m, 0.8, 1.4, 0.8)
      PHALE(P, [-1.45, 0.25, 0.5], [-1.6, 1.05, 0.6], 0.16, m, 0.4, nhat(m, 0.45)); PHALE(P, [1.45, 0.25, 0.5], [1.62, 0.85, 0.62], 0.14, m, 0.4, nhat(m, 0.45))
    },
  },
  {
    ma: 'hg-be-trieu-hoi', ten: 'Bệ triệu hồi', nhom: 'do-hang', rong: 4.4,
    // bệ đá tròn hai bậc, mặt bệ có vòng sáng và ngôi sao, bốn trụ nhỏ cắm đá sáng, quả cầu lơ lửng có vành; màu theo o.mau
    ve: (P, o) => {
      const m = o.mau || PL[1]
      CYL(P, 2.0, 2.1, 0.3, 0, 0.15, 0, D[0], 8); CYL(P, 1.6, 1.7, 0.3, 0, 0.45, 0, D[1], 8)
      DIA(P, 1.4, 0, 0.612, 0, m, 10); DIA(P, 1.2, 0, 0.624, 0, D[2], 10); HINH(P, SAO(1.05), 0, 0.636, 0, m, 0, false, NGUA)
      for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + TAU / 8, x = Math.cos(a) * 1.8, z = Math.sin(a) * 1.8; BOX(P, 0.26, 0.55, 0.26, x, 0.575, z, D[2], -a); HAT(P, 0.17, x, 1.05, z, m, 0.8, 1.4, 0.8) }
      BALL(P, 0.36, 0, 2.05, 0, nhat(m, 0.45)); VONG(P, 0.62, 0.05, 0, 2.05, 0, m, 6, true)
    },
  },
  {
    ma: 'hg-ban-dap', ten: 'Bàn đạp bật nhảy', nhom: 'do-hang', rong: 2.2,
    // bẫy kiểu trò chơi: đế thép, lò xo ba vòng, mặt đạp tròn có hai mũi tên; màu mặt đạp theo o.mau
    ve: (P, o) => {
      const m = o.mau || '#e5484d'
      CYL(P, 0.95, 1.05, 0.2, 0, 0.1, 0, HE.may.dam, 8)
      for (const y of [0.34, 0.58, 0.82]) VONG(P, 0.5, 0.085, 0, y, 0, HE.may.sang, 6, true)
      CYL(P, 1.02, 0.92, 0.22, 0, 1.05, 0, m, 8); DIA(P, 0.8, 0, 1.172, 0, '#ffd23f', 8)
      for (const z of [0.22, -0.24]) HINH(P, [[-0.42, -0.1], [0, 0.22], [0.42, -0.1], [0.42, -0.27], [0, 0.05], [-0.42, -0.27]], 0, 1.184, z, m, 0, false, NGUA)
      HAT(P, 0.09, 0.8, 0.24, 0.45, '#ffd23f'); HAT(P, 0.09, -0.8, 0.24, 0.45, '#ffd23f')
    },
  },
  {
    ma: 'hg-bua-bong', ten: 'Búa bông đung đưa', nhom: 'do-hang', rong: 5.8, sau: 1.4,
    // bẫy kiểu trò chơi: khung gỗ, cây búa đầu bông to đang vung lệch sang phải; lối đi xuyên qua khung theo trục z. Màu đầu búa theo o.mau
    ve: (P, o) => {
      const m = o.mau || '#ffb3c7', go = MAU.go[2], g = 28 * DO
      for (const s of [-1, 1]) { BOX(P, 0.32, 3.9, 0.32, s * 2.4, 1.95, 0, go); BOX(P, 0.9, 0.22, 1.2, s * 2.4, 0.11, 0, D[0]) }
      BOX(P, 5.4, 0.34, 0.44, 0, 4.0, 0, go); TRUN(P, 0.2, 0.7, 0, 3.75, 0, MAU.kimLoai, 6, 'z')
      const tam = [Math.sin(g) * 2.3, 3.75 - Math.cos(g) * 2.3, 0], d = [Math.cos(g), Math.sin(g), 0], ra = (k) => [tam[0] + d[0] * k, tam[1] + d[1] * k, 0]
      THANH(P, [0, 3.75, 0], tam, 0.14, MAU.go[3])
      TRUAB(P, ra(-0.85), ra(0.85), 0.55, m, 8); TRUAB(P, ra(-0.22), ra(0.22), 0.6, MAU.kem, 8)
      HAT(P, 0.3, ...ra(-0.9), MAU.kem, 0.7, 1.2, 1.2); HAT(P, 0.3, ...ra(0.9), MAU.kem, 0.7, 1.2, 1.2)
    },
  },
  {
    ma: 'hg-chong-cao-su', ten: 'Hàng chông cao su', nhom: 'do-hang', rong: 3.8, sau: 1.5,
    // bẫy kiểu trò chơi: mười chiếc nón cao su nhiều màu ngả nghiêng trên một tấm đế có viền vàng, đầu nón tròn
    ve: (P, o) => {
      BOX(P, 3.6, 0.16, 1.3, 0, 0.08, 0, HE.may.dam); TAM(P, 3.6, 0.14, 0, 0.165, 0.58, HE.may.vang); TAM(P, 3.6, 0.14, 0, 0.165, -0.58, HE.may.vang)
      const ms = ['#ff8f3f', '#ffd23f', '#5fc4c0', '#ff7aa8', '#8fd36a']
      for (let i = 0; i < 5; i++) for (const z of [-0.26, 0.26]) {
        const x = -1.4 + i * 0.7, lx = rnd(o, -0.13, 0.13), lz = rnd(o, -0.08, 0.08), h = rnd(o, 0.6, 0.8), c = ms[(i + (z > 0 ? 0 : 2)) % 5]
        GAI(P, [x, 0.16, z], [x + lx, 0.16 + h, z + lz], 0.24, c, 5); HAT(P, 0.075, x + lx, 0.16 + h, z + lz, nhat(c, 0.45))
      }
    },
  },
  {
    ma: 'hg-xe-goong', ten: 'Xe goòng trên ray', nhom: 'do-hang', rong: 4, sau: 1.6,
    // xe chạy dọc trục x, khổ ray 1,0 (hai thanh ở z = ±0,5, mặt ray cao 0,18) khớp ô `hg-nen-ray`; thùng gỗ loe miệng chở đá và pha lê. o.khongRay = true thì không vẽ đoạn ray và ụ chắn
    ve: (P, o) => {
      if (!o.khongRay) {
        for (const z of [-0.5, 0.5]) BOX(P, 3.8, 0.13, 0.1, 0, 0.115, z, MAU.kimLoai)
        for (const x of [-1.5, -0.5, 0.5, 1.5]) TAM(P, 0.34, 1.5, x, 0.03, 0, MAU.go[3])
        BOX(P, 0.28, 0.6, 1.4, 1.76, 0.3, 0, MAU.go[2]); HAT(P, 0.13, 1.58, 0.42, -0.4, '#e5484d'); HAT(P, 0.13, 1.58, 0.42, 0.4, '#e5484d')
      }
      const x0 = -0.35, thep = toi(MAU.kimLoai, 0.3)
      for (const dx of [-0.48, 0.48]) for (const z of [-0.5, 0.5]) TRUN(P, 0.28, 0.14, x0 + dx, 0.46, z, '#3a3f4a', 6, 'z')
      THUNG(P, 1.8, 1.2, 0.8, 0.62, x0, 0.66, 0, MAU.go[1]); BOX(P, 1.9, 0.1, 1.22, x0, 1.48, 0, thep)
      VOM(P, 0.6, x0, 1.52, 0, D[0], 6, 0.6, 1.25, 0.8)
      HAT(P, 0.2, x0 - 0.3, 1.85, 0.1, PL[0], 0.8, 1.4, 0.8); HAT(P, 0.16, x0 + 0.35, 1.75, -0.12, PL[2], 0.8, 1.4, 0.8); HAT(P, 0.14, x0 + 0.05, 1.8, 0.35, PL[3], 0.8, 1.4, 0.8)
      HAT(P, 0.13, x0 + 1.0, 1.05, 0, '#ffd76a')
    },
  },
  {
    ma: 'hg-thang-day', ten: 'Thang dây', nhom: 'do-hang', rong: 3.6, sau: 4,
    // thang dây bảy nấc gỗ buông từ một mỏm đá cao 3,9
    ve: (P, o) => {
      GO(P, o, 0, -1.1, [[1.7, 0], [1.45, 1.5], [1.5, 3.0], [1.75, 3.6]], 6, 0.07, [D[0], D[1], D[0]], { sz: 0.45, nap: D[1] })
      BOX(P, 2.6, 0.3, 1.0, 0, 3.75, -0.35, D[2])
      for (const s of [-1, 1]) { BOX(P, 0.16, 0.5, 0.16, s * 0.5, 4.1, 0, MAU.go[2]); THANH(P, [s * 0.5, 4.0, 0.1], [s * 0.5, 0.12, 0.56], 0.07, DAY) }
      for (let i = 0; i < 7; i++) { const y = 0.5 + i * 0.5; BOX(P, 1.14, 0.08, 0.12, i % 2 ? 0.03 : -0.03, y, 0.1 + (4.0 - y) / 3.88 * 0.46, MAU.go[1], i % 2 ? 0.05 : -0.05) }
      HAT(P, 0.2, -1.2, 0.12, 0.2, D[1], 1.2, 0.7, 1); VOM(P, 0.5, 0.9, 3.9, -0.5, MAU.la[1], 5, 0.3)
    },
  },
  {
    ma: 'hg-bia-da', ten: 'Bia đá khắc hình', nhom: 'do-hang', rong: 3, sau: 1.4,
    // bia đá đầu tròn khắc hình kể chuyện: ngôi sao sáng, một con quái tai nhọn, ba bạn nhỏ, dãy núi; một mảnh bia vỡ dựa bên cạnh
    ve: (P, o) => {
      const K = toi(D[2], 0.4), Z = 0.222
      BOX(P, 2.0, 0.3, 0.95, 0, 0.15, 0, D[0]); DUN(P, vomPts(1.6, 2.5, 5), 0.42, 0, 0.3, 0, D[2])
      HINH(P, SAO(0.2), 0, 2.42, Z, PL[0])
      HINH(P, TRON(0.24, 7), 0, 1.85, Z, K); HINH(P, [[-0.2, 0.12], [-0.14, 0.4], [-0.02, 0.2]], 0, 1.85, Z, K); HINH(P, [[0.2, 0.12], [0.14, 0.4], [0.02, 0.2]], 0, 1.85, Z, K)
      for (const x of [-0.42, 0, 0.42]) { HINH(P, TRON(0.09, 5), x, 1.32, Z, K); HINH(P, [[-0.1, 0], [0.1, 0], [0, 0.2]], x, 1.02, Z, K) }
      for (const x of [-0.42, -0.1, 0.25]) HINH(P, [[0, 0], [0.34, 0], [0.17, 0.22]], x - 0.08, 0.5, Z, K)
      VOM(P, 0.5, -0.3, 2.72, 0, MAU.la[1], 5, 0.3, 1.2, 0.5)
      HOPX(P, 0.7, 0.9, 0.3, 1.0, 0.56, 0.35, D[1], -0.25, 0.3); HAT(P, 0.16, -1.0, 0.1, 0.5, D[1], 1.2, 0.7, 1)
    },
  },
  {
    ma: 'hg-tuong-ho-ve', ten: 'Tượng đá hộ vệ', nhom: 'do-hang', rong: 2,
    // tượng cú đá mập ngồi trên bệ: mắt tròn to phát sáng, hai chỏm tai, dấu thoi trên ngực, rêu trên đầu; màu mắt theo o.mau
    ve: (P, o) => {
      const S = o.mau || PL[0]
      BOX(P, 1.7, 0.4, 1.5, 0, 0.2, 0, D[0]); BOX(P, 1.4, 0.2, 1.2, 0, 0.5, 0, D[1])
      BALL(P, 0.78, 0, 1.5, 0, D[2], 1, 1.2, 0.9); BALL(P, 0.62, 0, 2.62, 0.05, D[2], 1.12, 0.9, 0.95)
      for (const s of [-1, 1]) {
        GAI(P, [s * 0.42, 3.0, 0.05], [s * 0.62, 3.5, 0], 0.2, D[1], 4)
        HAT(P, 0.5, s * 0.72, 1.55, -0.05, D[1], 0.45, 1.5, 0.9); HAT(P, 0.2, s * 0.3, 0.68, 0.5, D[1], 1, 0.6, 1.3)
        HINH(P, TRON(0.24, 8), s * 0.3, 2.68, 0.66, D[3]); HINH(P, TRON(0.12, 6), s * 0.3, 2.68, 0.672, S)
      }
      GAI(P, [0, 2.5, 0.6], [0, 2.3, 0.86], 0.12, DAY, 4)
      HINH(P, [[0, 0.22], [0.16, 0], [0, -0.22], [-0.16, 0]], 0, 1.6, 0.74, S)
      VOM(P, 0.4, -0.2, 3.1, -0.1, MAU.la[1], 5, 0.35)
    },
  },

  // ═════════════ Ô NỀN (6): ô vuông cạnh 6, mặt nền hang ở y = 0,05 ═════════════
  {
    ma: 'hg-nen-da', ten: 'Nền đá hang', nhom: 'o-nen', rong: 6, nganSach: 60, khongNguoiMau: true,
    ve: (P, o) => {
      NEN(P, Y_HANG, H.nen); mangDa(P, o, 4, Y_HANG, [H.nenToi, H.nenSang])
      for (let i = 0; i < 3; i++) HAT(P, rnd(o, 0.2, 0.34), rnd(o, -2.3, 2.3), Y_HANG + 0.07, rnd(o, -2.3, 2.3), i ? H.nenToi : H.nenSang, 1.2, 0.7, 1)
      TAM(P, rnd(o, 1.0, 1.6), 0.07, rnd(o, -1.6, 1.6), Y_HANG + 2 * E, rnd(o, -1.6, 1.6), H.vach, rnd(o, 0, 3.1))
    },
  },
  {
    ma: 'hg-nen-ray', ten: 'Nền có ray', nhom: 'o-nen', noi: 'TP', rong: 6, nganSach: 60, khongNguoiMau: true,
    // ray chạy dọc trục x qua giữa ô: hai thanh ở z = ±0,5, mặt ray cao 0,18; sáu tà vẹt gỗ cách nhau 1 ⇒ ô đặt cạnh nhau tà vẹt vẫn đều
    ve: (P, o) => {
      NEN(P, Y_HANG, H.nen); TAM(P, O_NEN, 2.0, 0, Y_HANG + E, 0, H.nenToi)
      for (let i = 0; i < 6; i++) TAM(P, 0.34, 1.5, -2.5 + i, Y_HANG + 2 * E, 0, MAU.go[3])
      for (const z of [-0.5, 0.5]) BOX(P, O_NEN, 0.13, 0.1, 0, Y_HANG + 0.065, z, MAU.kimLoai)
      HAT(P, 0.24, rnd(o, -2.2, 2.2), Y_HANG + 0.06, o.pick([-1, 1]) * rnd(o, 1.7, 2.4), H.nenSang, 1.2, 0.7, 1)
    },
  },
  {
    ma: 'hg-mep-vuc', ten: 'Mép vực', nhom: 'o-nen', vuc: 'D', rong: 6, nganSach: 60, khongNguoiMau: true,
    // nền hang ở nửa sau (z < 0), vực ở nửa trước: mép vực cắt mép ô ở chính giữa, vực tối dần theo ba dải ⇒ nhìn từ trên thấy sâu
    ve: (P, o) => {
      BOX(P, O_NEN, 0.2, 3, 0, Y_HANG - 0.1, -1.5, H.nen); BOX(P, O_NEN, 0.2, 3, 0, 0.02 - 0.1, 1.5, H.vuc[2])
      TAM(P, O_NEN, 0.55, 0, 0.02 + E, 0.275, H.vuc[0]); TAM(P, O_NEN, 0.7, 0, 0.02 + E, 0.9, H.vuc[1]); TAM(P, O_NEN, 0.24, 0, Y_HANG + E, -0.12, H.nenSang)
      for (let i = 0; i < 3; i++) HAT(P, rnd(o, 0.22, 0.34), -2 + i * 2 + rnd(o, -0.5, 0.5), Y_HANG + 0.06, -0.3, H.nenToi, 1.3, 0.7, 0.8)
      TAM(P, rnd(o, 1.2, 1.8), 0.9, rnd(o, -1.6, 1.6), Y_HANG + E, -1.9, H.nenToi, rnd(o, -0.3, 0.3)); TAM(P, 0.5, 0.1, rnd(o, -2, 2), 0.02 + 2 * E, 2.3, H.suoi)
    },
  },
  {
    ma: 'hg-suoi-ngam', ten: 'Suối ngầm', nhom: 'o-nen', nuoc: 'TP', rong: 6, nganSach: 60, khongNguoiMau: true,
    // suối phát sáng chảy dọc trục x; ở hai mép ô lòng suối luôn rộng 1,6 nằm giữa (z từ −0,8 đến 0,8) như `rn-suoi`, bờ ướt rộng thêm 0,25 mỗi bên
    ve: (P, o) => {
      NEN(P, Y_HANG, H.nen)
      const u = rnd(o, 0.3, 0.5) * o.pick([-1, 1])
      const long = (d) => [[-3, -0.8 - d], [-1, -0.8 - d - u], [1, -0.8 - d + u], [3, -0.8 - d], [3, 0.8 + d], [1, 0.8 + d + u], [-1, 0.8 + d - u], [-3, 0.8 + d]]
      DAGIAC(P, long(0.25), Y_HANG + E, H.uot); DAGIAC(P, long(0), Y_HANG + 2 * E, H.suoi)
      TAM(P, 0.9, 0.12, -1.9, Y_HANG + 3 * E, -u * 0.5, H.suoiSang, u * 0.25); TAM(P, 1.0, 0.12, 0, Y_HANG + 3 * E, 0.15, H.suoiSang, -u * 0.5); TAM(P, 0.9, 0.12, 1.9, Y_HANG + 3 * E, u * 0.5, H.suoiSang, u * 0.25)
      HAT(P, 0.32, -1 + rnd(o, -0.2, 0.2), Y_HANG + 0.08, -u + 0.25, H.nenSang, 1.2, 0.7, 1); HAT(P, 0.26, 1.1, Y_HANG + 0.07, u - 0.3, H.nenToi, 1.2, 0.7, 1)
      HAT(P, 0.3, rnd(o, -2.3, 2.3), Y_HANG + 0.08, o.pick([-1, 1]) * rnd(o, 1.9, 2.4), H.nenToi, 1.2, 0.7, 1)
    },
  },
  {
    ma: 'hg-loi-hep', ten: 'Lối hẹp giữa hai vách', nhom: 'o-nen', noi: 'TP', rong: 6, nganSach: 60, khongNguoiMau: true,
    // lối đi rộng 2,6 chạy dọc trục x giữa hai vách đá: vách sau cao 1,5, vách trước thấp 0,55 để máy quay vẫn thấy lối
    ve: (P, o) => {
      NEN(P, Y_HANG, H.nen)
      BOX(P, O_NEN, 1.5, 1.7, 0, 0.75, -2.15, H.vach); TAM(P, O_NEN, 1.7, 0, 1.5 + E, -2.15, H.vachSang)
      BOX(P, O_NEN, 0.55, 1.7, 0, 0.275, 2.15, H.vach); TAM(P, O_NEN, 1.7, 0, 0.55 + E, 2.15, H.vachSang)
      TAM(P, rnd(o, 1.2, 1.8), 0.9, rnd(o, -1.8, 1.8), Y_HANG + E, rnd(o, -0.5, 0.5), H.nenToi, rnd(o, -0.3, 0.3))
      HAT(P, 0.3, rnd(o, -2.2, 2.2), 1.56, -2.2, H.vach, 1.3, 0.7, 1); HAT(P, 0.22, rnd(o, -2.3, 2.3), Y_HANG + 0.06, -1.05, H.nenSang, 1.2, 0.7, 1)
    },
  },
  {
    ma: 'hg-nen-dau-truong', ten: 'Nền đấu trường', nhom: 'o-nen', rong: 6, nganSach: 60, khongNguoiMau: true,
    // đá lát sáng màu: viền sẫm quanh mép (hai ô cạnh nhau thành một đường kẻ ô), hình thoi ở giữa có núm vàng, bốn viên đá vuông ở bốn góc
    ve: (P) => {
      NEN(P, Y_HANG, H.san)
      for (const s of [-1, 1]) { TAM(P, O_NEN, 0.25, 0, Y_HANG + E, s * 2.875, H.sanToi); TAM(P, 0.25, O_NEN, s * 2.875, Y_HANG + E, 0, H.sanToi) }
      TAM(P, 2.6, 2.6, 0, Y_HANG + E, 0, H.sanToi, Math.PI / 4); TAM(P, 1.8, 1.8, 0, Y_HANG + 2 * E, 0, H.san, Math.PI / 4); DIA(P, 0.36, 0, Y_HANG + 3 * E, 0, VANG, 6)
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) TAM(P, 0.5, 0.5, sx * 2.05, Y_HANG + E, sz * 2.05, H.sanToi)
    },
  },
]

// ═════════════ GHÉP THỬ (2): chỉ để trình diễn cách các món ăn khớp, không tính ngân sách ═════════════
const _mon = (ma) => { const m = DANH_MUC.find((x) => x.ma === ma) || QUAI.find((x) => x.ma === ma); if (!m) throw new Error('thiếu món ' + ma); return m }
// ds = [[mã, x, z, ry = 0, tỉ lệ = 1, y = 0, thêm vào o], …]
const ghep = (P, o, ds) => { for (const [ma, x, z, ry = 0, s = 1, y = 0, them] of ds) datMon(P, _mon(ma), x, z, them ? { ...o, ...them } : o, ry, s, y) }
const luoiO = (P, o, ma, xs, zs) => { for (const z of zs) for (const x of xs) datMon(P, _mon(typeof ma === 'function' ? ma(x, z) : ma), x, z, o) }
// vũng dung nham vẽ thẳng trong mục ghép (kho chưa có ô nền dung nham riêng cho hang)
const vungLua = (P, x, z, r) => { DIA(P, r, x, Y_HANG + E, z, HE.lua.cam, 9); DIA(P, r * 0.6, x + r * 0.1, Y_HANG + 2 * E, z, HE.lua.vang, 7) }

DANH_MUC.push(
  {
    ma: 'hg-ghep-phong-boss-lua', ten: 'Ghép thử: phòng boss hệ lửa', nhom: 'ghep', rong: 30, khongNganSach: true, khongNguoiMau: true,
    // 5 × 5 ô nền (9 ô giữa là nền đấu trường); đấu trường sân tròn ở giữa, Rồng Bụng Bự ngồi ở choBoss, hai Núi Lửa Hắt Xì và ba quái nhỏ hệ lửa đứng chắn phía trước; đuốc, cột đá, pha lê màu lửa, hai tượng hộ vệ gác lối vào
    ve: (P, o) => {
      const L = HE.lua, lua = { mau: L.cam }, c5 = [-12, -6, 0, 6, 12], YD = 0.05 // YD: đấu trường kê cao hơn hoa văn của ô nền
      luoiO(P, o, (x, z) => ((Math.abs(x) <= 6 && Math.abs(z) <= 6) || (x === 0 && z === 12) ? 'hg-nen-dau-truong' : 'hg-nen-da'), c5, c5)
      for (const [x, z, r] of [[-12.6, -8.6, 1.3], [12.2, -9.4, 1.5], [-12.4, 4.6, 1.1], [12.8, 3.6, 1.2], [8.6, 13.2, 0.9]]) vungLua(P, x, z, r)
      ghep(P, o, [
        ['hg-dau-truong-tron', 0, 0, 0, 1, YD],
        ['boss-rong-bung-bu', 0, -0.5, 0, 1, YD + 0.12],
        ['quai-nui-lua', -4.4, 3.0, 0.4, 1, YD + 0.1], ['quai-nui-lua', 4.4, 2.8, -0.4, 1, YD + 0.1],
        ['quai-dom-lua', -2.3, 5.2, 0.2, 1, YD + 0.1], ['quai-ot-cay', 2.2, 5.3, -0.2, 1, YD + 0.1], ['quai-than-hong', 0, 4.6, 0, 1, YD + 0.1],
        ['hg-cot-da', -13.2, -13.2], ['hg-cot-da', 13.2, -13.2], ['hg-cot-da', -13.4, 12.6], ['hg-cot-da', 13.4, 12.6],
        ['hg-cum-pha-le', -10.6, -12.6, 0.4, 1, 0, lua], ['hg-thach-nhu', 10.4, -12.8, 1.2], ['hg-thach-nhu', -13.2, 0.6, 2.2, 0.8], ['hg-cum-pha-le', 13.4, -0.4, 2.0, 0.9, 0, { mau: L.vang }],
        ['hg-tuong-ho-ve', -4.4, 12.4, 0.35, 1, 0, lua], ['hg-tuong-ho-ve', 4.4, 12.4, -0.35, 1, 0, lua],
        ['hg-duoc', -2.4, 13.6], ['hg-duoc', 2.4, 13.6], ['hg-duoc', -10.4, 9.8], ['hg-duoc', 10.4, 9.8],
        ['hg-den-pha-le', -8.2, 12.9, 0, 1, 0, lua], ['hg-bia-da', 8.4, 12.2, -0.3],
      ])
    },
  },
  {
    ma: 'hg-ghep-doan-ray', ten: 'Ghép thử: đoạn hang có ray', nhom: 'ghep', rong: 30, khongNganSach: true, khongNguoiMau: true,
    // 5 hàng ô: nền đá (đồ trang trí) · ray (xe goòng chạy tới cổng dịch chuyển) · lối đi có bẫy trò chơi, hai đầu là lối hẹp giữa hai vách · suối ngầm (cầu đá bắc qua, búa bông gác đầu cầu) · mép vực
    ve: (P, o) => {
      const c5 = [-12, -6, 0, 6, 12]
      luoiO(P, o, 'hg-nen-da', c5, [-12]); luoiO(P, o, 'hg-nen-ray', c5, [-6]); luoiO(P, o, (x) => (Math.abs(x) === 12 ? 'hg-loi-hep' : 'hg-nen-da'), c5, [0]); luoiO(P, o, 'hg-suoi-ngam', c5, [6]); luoiO(P, o, 'hg-mep-vuc', c5, [12])
      ghep(P, o, [
        ['hg-xe-goong', -5.6, -6, 0, 1, Y_HANG, { khongRay: true }], ['hg-xe-goong', 3.2, -6, 0, 1, Y_HANG, { khongRay: true }],
        ['hg-cong-dich-chuyen', 12.9, -6, -Math.PI / 2],
        ['hg-cau-da', 0, 6, Math.PI / 2],
        ['hg-thang-day', -9.6, -12.6], ['hg-cot-da', -13.4, -13.2], ['hg-cot-da', 5.2, -13.4], ['hg-thach-nhu', -3.8, -12.8], ['hg-cum-pha-le', 0.6, -13.0], ['hg-bia-da', 9.4, -12.6, -0.2], ['hg-tuong-ho-ve', 13.2, -12.4, -0.5],
        ['hg-duoc', -8.4, -3.3], ['hg-duoc', 8.4, -3.3], ['hg-den-pha-le', -2.4, -9.2], ['hg-den-pha-le', 8.2, 2.3],
        ['hg-bua-bong', 0, 1.0], ['hg-chong-cao-su', -6.0, 0.2, Math.PI / 2], ['hg-ban-dap', 5.4, 0.1],
        ['hg-be-trieu-hoi', 8.6, 10.6, 0, 0.8], ['hg-tuong-ho-ve', -9.2, 10.4, 0.3], ['hg-cum-pha-le', -13.2, 10.2, 1.0, 0.8], ['hg-duoc', -3.4, 10.4], ['hg-duoc', 3.4, 10.4], ['hg-thach-nhu', 13.2, 9.8, 2.0, 0.7],
      ])
    },
  },
)
