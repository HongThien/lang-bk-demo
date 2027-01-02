// Làng BK — BẢN THỬ "PHỐ CỦA MỘT LỚP" (26/12/2026). Nối tiếp M0 `lang-bk-spike/` (spec-lang-bk.md D10d), thêm đúng những thứ bản đó ghi "chưa làm":
//   (1) khu phố của MỘT lớp: 3 dãy nhà, quảng trường, hồ câu, cổng sang phố khác, hang boss
//   (2) nhân vật đầu to có tay chân, đi lại có chuyển động — vẫn instanced (số lượt vẽ không tăng theo số người)
//   (3) "bóng" của bạn cùng lớp: không ai online thì phố vẫn có người đi dạo, câu cá, tưới cây
//   (4) vào trong nhà bạn + sổ khách   (5) câu cá bấm đúng nhịp
// Chưa phải game: không có máy chủ, không đọc DB, tên và việc đang làm là dữ liệu giả.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { rng, BOX, CYL, BALL, gop } from './kho/loi.js'
import { buildHouse as nhaKho, TUONG, MAI, KHUNG, KIEU, CO, TEN_NHA } from './kho/nha.js'
import { CAY as cayKho } from './kho/cay.js'
import { TI_LE, GAN, O_MAU, BO_MAC_DINH, boNgauNhien, oCuaBo, hinhKieu, hinhDoCam, DA_LO } from './kho/nhan-vat.js'
import { taoKhu } from './khu/dung.js'
import { DS_KHU } from './khu/danh-sach.js'
import { PHO_LOP } from './khu/pho-lop.js'

// ───────────── tham số (URL) ─────────────
const Q = new URLSearchParams(location.search)
const UA = navigator.userAgent
// iPad đời mới tự xưng là Macintosh ⇒ phải xét thêm màn cảm ứng (bản M0 bỏ sót ca này)
const MAY_CAM = /iPad|iPhone|Android/i.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1)
const NHE = Q.get('nhe') === '1' || (Q.get('nhe') === null && MAY_CAM)
// BẢN ĐẸP: trang có <html data-dep="1"> hoặc ?dep=1. Hình của bản này ở dep/dep.js; không có cờ thì mọi thứ chạy như cũ.
const BAN_DEP = document.documentElement.dataset.dep === '1' || Q.get('dep') === '1'
const SEED = +(Q.get('seed') || 26)
const R = rng(SEED)
const pick = (a) => a[Math.floor(R() * a.length)]
const between = (a, b) => a + R() * (b - a)
const ngau = (a, b) => a + Math.random() * (b - a)
const $ = (id) => document.getElementById(id)

const CV = $('cv')
const renderer = new THREE.WebGLRenderer({ canvas: CV, antialias: !NHE, powerPreference: 'high-performance' })
renderer.setPixelRatio(NHE ? 1 : Math.min(window.devicePixelRatio || 1, 2))
renderer.shadowMap.enabled = !NHE
renderer.shadowMap.type = THREE.PCFShadowMap
const scene = new THREE.Scene()
const TROI = '#cfeefb', TOI_NHA = '#3b2f4a'
scene.background = new THREE.Color(TROI)
scene.fog = new THREE.Fog(TROI, 80, 190)
const camera = new THREE.PerspectiveCamera(32, 1, 1, 300)
const hemi = new THREE.HemisphereLight('#ffffff', '#9fc48a', 1.7); scene.add(hemi)
const sun = new THREE.DirectionalLight('#fff3dc', 2.0)
scene.add(sun, sun.target)
if (!NHE) {
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.05 // không có thì mép hai ô đất cạnh nhau hiện vệt bóng đứt nét
  const sc = sun.shadow.camera; sc.left = -50; sc.right = 50; sc.top = 50; sc.bottom = -50; sc.near = 10; sc.far = 220
}

if (BAN_DEP) document.documentElement.dataset.dep = '1'
const DEP = BAN_DEP ? await (await import('./dep/dep.js')).taoDep({ NHE, scene, renderer, sun, hemi, R: rng(SEED + 1) }) : null

// ───────────── hình khối: lấy từ KHO HÌNH (kho/*.js — luật ở kho/PHONG-CACH.md). File này chỉ lo bố cục phố và cách chơi. ─────────────
const CAY = (P, x, z, s = 1) => (DEP ? DEP.cayRung(x, z, s) : cayKho(P, x, z, s, pick))
const buildHouse = (h) => nhaKho(h, pick)

// ───────────── biển: atlas canvas, luôn quay mặt về máy quay (như M0) ─────────────
const CELL_W = 256, CELL_H = 96, COLS = 8, ROWS = 6
const atlas = document.createElement('canvas'); atlas.width = CELL_W * COLS; atlas.height = CELL_H * ROWS
const actx = atlas.getContext('2d')
let soBien = 0
const uYaw = { value: 0 }
function bienMat(tex, alpha) {
  const m = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, alphaTest: alpha ? 0.5 : 0 })
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uYaw = uYaw
    sh.vertexShader = 'attribute vec3 aCtr; uniform float uYaw;\n' + sh.vertexShader.replace('#include <begin_vertex>',
      'vec3 lp = position - aCtr; float cy_ = cos(uYaw), sy_ = sin(uYaw);\n' +
      'vec3 transformed = aCtr + vec3(lp.x * cy_ + lp.z * sy_, lp.y, -lp.x * sy_ + lp.z * cy_);')
  }
  return m
}
const signParts = []
function BIEN(P, x, cy, z, w, d1, d2, bac = 'go') {
  const slot = soBien++, cx = (slot % COLS) * CELL_W, cyy = Math.floor(slot / COLS) * CELL_H
  actx.fillStyle = KHUNG[bac]; actx.fillRect(cx, cyy, CELL_W, CELL_H)
  actx.fillStyle = '#fff8e8'; actx.fillRect(cx + 7, cyy + 7, CELL_W - 14, CELL_H - 14)
  actx.fillStyle = '#2a2230'; actx.textBaseline = 'middle'; actx.textAlign = 'center'
  actx.font = '800 29px system-ui,"Segoe UI",sans-serif'
  actx.fillText(d1, cx + CELL_W / 2, cyy + (d2 ? 32 : 48), CELL_W - 30)
  if (d2) { actx.font = '600 22px system-ui,"Segoe UI",sans-serif'; actx.fillStyle = '#5a4a66'; actx.fillText(d2, cx + CELL_W / 2, cyy + 64, CELL_W - 30) }
  const sao = { go: 0, dong: 1, bac: 2, vang: 3 }[bac]
  if (sao) { actx.fillStyle = '#e8a400'; actx.font = '16px system-ui'; actx.fillText('★'.repeat(sao), cx + CELL_W - 36, cyy + 20) }
  const g = new THREE.PlaneGeometry(w, w * CELL_H / CELL_W)
  const u0 = cx / atlas.width, u1 = u0 + CELL_W / atlas.width, v1 = 1 - cyy / atlas.height, v0 = v1 - CELL_H / atlas.height
  const uv = g.attributes.uv; uv.setXY(0, u0, v1); uv.setXY(1, u1, v1); uv.setXY(2, u0, v0); uv.setXY(3, u1, v0)
  g.translate(x, cy, z)
  const n = g.attributes.position.count, ctr = new Float32Array(n * 3)
  for (let k = 0; k < n; k++) { ctr[k * 3] = x; ctr[k * 3 + 1] = cy; ctr[k * 3 + 2] = z }
  g.setAttribute('aCtr', new THREE.BufferAttribute(ctr, 3))
  signParts.push(g)
  CYL(P, 0.07, 0.07, cy - 0.3, x, (cy - 0.3) / 2, z, '#6b4a2b', 5)
}

// ───────────── khu phố của một lớp ─────────────
// 3 dãy nhà, nhà nào cũng quay mặt về phía nam (phía máy quay mặc định); trước mỗi dãy là một lối đi. Phía nam: quảng trường, hồ, cổng, hang.
const LOP = '7A1'
const TEN_BAN = ['An', 'Bình', 'Chi', 'Dũng', 'Giang', 'Hà', 'Hiếu', 'Hoa', 'Khang', 'Khánh', 'Lan', 'Linh', 'Long', 'Mai', 'Minh', 'Nam', 'Ngân', 'Ngọc', 'Phúc', 'Quân', 'Quỳnh', 'Tâm', 'Thảo', 'Tú', 'Vy']
const LAN = [0, -22, -44]          // tim 3 lối đi (trục z)
const NOI = [-58, 0, 58]           // 3 lối nối các dãy (trục x)
const COT = [-49, -39, -29, -19, -9, 9, 19, 29, 39, 49]
const LO_TOI = 5, LO_TRONG = new Set([19, 20, 24, 29])
const lo = []
for (let r = 0; r < 3; r++) for (let c = 0; c < 10; c++) lo.push({ i: r * 10 + c, x: COT[c], lan: LAN[r], zMat: LAN[r] - 6.2, nha: null })
const BIEN_GIOI = { x0: -62, x1: 62, z0: -64, z1: 44 }
const HO = { x0: 25, x1: 47, z0: 12, z1: 30 }, CAU = { x0: 30.7, x1: 33.3, z0: 10.5, z1: 17.5 }
const CHO_CAU = [
  { x: 32, z: 16.9, hx: 0, hz: 1 }, { x: 24, z: 17, hx: 1, hz: 0 }, { x: 24, z: 25, hx: 1, hz: 0 },
  { x: 40, z: 11, hx: 0, hz: 1 }, { x: 44.5, z: 11, hx: 0, hz: 1 },
].map((c) => ({ ...c, ai: null }))
const CHO_CHOI = [{ x: -6, z: 12 }, { x: 6, z: 13 }, { x: -5, z: 24 }, { x: 5, z: 25 }, { x: -9, z: 17 }, { x: 9, z: 19 }]
const chan = []   // vật cản của phố: {x0,x1,z0,z1}
const diem = []   // chỗ làm được việc: {x,z,r,nhan,lam}
const staticParts = []
{
  let k = 0
  for (const o of lo) {
    if (LO_TRONG.has(o.i)) continue
    const laToi = o.i === LO_TOI
    const co = laToi ? 1 : (() => { const r = R(); return r < 0.3 ? 0 : r < 0.65 ? 1 : r < 0.9 ? 2 : 3 })()
    const bac = co === 3 ? 'vang' : co === 2 ? pick(['bac', 'vang']) : co === 1 ? pick(['dong', 'bac']) : pick(['go', 'dong'])
    o.nha = {
      co, bac, kieu: laToi ? 'mai_ngoi' : pick(KIEU), tuong: pick(TUONG), mai: pick(MAI), rao: pick(['#fff', '#d9a066', '#ff9bb3', '#9bd1ff']),
      deco: Math.floor(R() * 8), tenNha: pick(TEN_NHA), chu: laToi ? 'Em' : TEN_BAN[k++], tim: Math.floor(R() * 30), daTim: false,
    }
  }
}
for (const o of lo) {
  const P = []
  if (DEP && o.nha) { // bản đẹp: mảnh vườn có rào, cả lô là vật cản, vào nhà từ cổng
    const d = DEP.lo(o, o.i === LO_TOI); o.nha.mai = d.mai; o.nha.tenNha = o.i === LO_TOI ? 'Gác Mầm' : o.nha.tenNha; o.cua = { x: d.cong, z: o.lan - 2.3 }
    BIEN(P, d.cong + (d.cong > o.x ? -2.5 : 2.5), 1.75, o.lan - 2.95, 2.1, o.nha.tenNha, o.nha.chu + ' · ' + LOP, o.nha.bac); staticParts.push(gop(P))
    DEP.rai(o.x - 4.6, o.x + 4.6, o.lan - 18.4, o.lan - 14, 11, 900 + o.i)
    chan.push({ x0: o.x - 4.9, x1: o.x + 4.9, z0: o.lan - 13.2, z1: o.lan - 3.35 })
    diem.push({ x: d.cong, z: o.lan - 2.5, r: 1.9, nhan: o.i === LO_TOI ? 'Vào nhà của em' : 'Vào nhà ' + o.nha.chu, lam: () => vaoNha(o) })
    continue
  }
  if (DEP) DEP.rai(o.x - 4.4, o.x + 4.4, o.lan - 18, o.lan - 6.5, 16, 900 + o.i)
  // nền lô
  else BOX(P, 9.4, 0.04, 16, o.x, 0.02, o.lan - 11, o.nha ? (o.i % 2 ? '#b4e39a' : '#bfe8a6') : '#dfe6c4')
  if (!o.nha) {
    BIEN(P, o.x, 2.2, o.lan - 5, 2.6, 'Đất trống', 'dành cho bạn mới', 'go')
    for (const [dx, dz] of [[-4, -4], [4, -4], [-4, -18], [4, -18]]) BOX(P, 0.18, 0.9, 0.18, o.x + dx, 0.45, o.lan + dz, '#c98b5e')
    diem.push({ x: o.x, z: o.lan - 4.2, r: 2.2, nhan: 'Xem đất trống', lam: () => moThe('Đất trống', 'Lô này dành cho bạn mới vào lớp. Lô trống là lô chưa có chủ, không phải lô bị bỏ.', []) })
    staticParts.push(gop(P)); continue
  }
  const h = o.nha, c = CO[h.co]
  const g = gop(buildHouse(h)); g.translate(o.x, 0, o.zMat); staticParts.push(g)
  BIEN(P, o.x + 2.3, 2.9 + h.co * 0.15, o.zMat + 3.0, 2.0 + h.co * 0.6, h.tenNha, h.chu + ' · ' + LOP, h.bac)
  staticParts.push(gop(P))
  if (h.kieu === 'nha_cay') chan.push({ x0: o.x - 1, x1: o.x + 1, z0: o.zMat - c.d / 2 - 1, z1: o.zMat - c.d / 2 + 1 })
  else {
    const w = (h.kieu === 'nha_ong' ? c.w * 0.7 : c.w) / 2 + 0.35
    chan.push({ x0: o.x - w, x1: o.x + w, z0: o.zMat - c.d * (h.kieu === 'nha_ong' ? 1.25 : 1) - 0.3, z1: o.zMat + (h.kieu === 'biet_thu' ? 1.35 : 0.3) })
  }
  diem.push({ x: o.x, z: o.zMat + 1.7, r: 2.1, nhan: o.i === LO_TOI ? 'Vào nhà của em' : 'Vào nhà ' + h.chu, lam: () => vaoNha(o) })
}
const cam2 = [] // vùng không trồng cây
{
  const P = []
  if (DEP) DEP.nen({ duong: [...LAN.map((z) => [-62, 62, z - 3, z + 3, 2]), ...NOI.map((x) => [x - 3, x + 3, -47, 3, 2]), [-3, 3, 0, 9, 0.5], [-13.6, 13.6, 7.4, 28.6, 2.2]], ho: HO })
  else {
  BOX(P, 400, 0.2, 400, 0, -0.1, 0, '#a8dd8c')
  for (const z of LAN) {
    BOX(P, 124, 0.1, 6, 0, 0.03, z, '#f3e3c3')
    for (const s of [-1, 1]) BOX(P, 124, 0.12, 0.3, 0, 0.04, z + s * 2.85, '#fff6e0')
  }
  for (const x of NOI) BOX(P, 6, 0.08, 50, x, 0.03, -22, '#f3e3c3')
  BOX(P, 6, 0.08, 6, 0, 0.03, 5.5, '#f3e3c3')
  // quảng trường lát gạch
  BOX(P, 26, 0.1, 20, 0, 0.04, 18, '#fbe9d0')
  }
  if (DEP) for (let ix = 0; ix < 13; ix++) for (let iz = 0; iz < 10; iz++) BOX(P, 1.92, 0.18, 1.92, -12 + ix * 2, 0.02, 9 + iz * 2, (ix + iz) % 2 ? '#f0cfa8' : '#fbe6c8')
  else  for (let ix = 0; ix < 13; ix++) for (let iz = 0; iz < 10; iz++) if ((ix + iz) % 2) BOX(P, 2, 0.1, 2, -12 + ix * 2, 0.05, 9 + iz * 2, '#f3d9bb')
  // đài phun nước, ghế, đèn, bảng sự kiện, cổng, hang boss: nay là món của KHO, đặt ở khu/pho-lop.js (trước 26/12 vẽ tay tại đây)
  // hồ câu
  if (!DEP) BOX(P, 26, 0.1, 22, 36, 0.03, 21, '#f6e7b8'), BOX(P, 22, 0.1, 18, 36, 0.06, 21, '#7fd0f5'), BOX(P, 17, 0.1, 13, 36, 0.07, 21, '#93dbfa')
  BOX(P, 2.6, 0.2, 7, 32, 0.25, 14, '#d9a877'); for (const z of [11, 14, 17]) for (const s of [-1, 1]) BOX(P, 0.22, 0.9, 0.22, 32 + s * 1.2, 0.3, z, '#8a5a3c')
  for (let i = 0; i < 9; i++) { const x = between(27, 45), z = between(19, 28); CYL(P, 0.5, 0.5, 0.05, x, 0.15, z, '#7ccf8a', 7); if (i % 3 === 0) BALL(P, 0.2, x, 0.3, z, '#ffb3c7') }
  for (let i = 0; i < 14; i++) { const x = between(46.2, 47.4), z = between(13, 29); BOX(P, 0.12, between(1.2, 2.2), 0.12, x, 0.8, z, '#6cc27a') }
  chan.push({ ...HO })
  BIEN(P, 28.6, 3.0, 10.2, 2.6, 'Hồ câu cá', 'của phố ' + LOP, 'bac')
  for (const c of CHO_CAU) diem.push({ x: c.x, z: c.z, r: 1.9, nhan: 'Câu cá 🎣', lam: () => batDauCau(c) })
  // cây: phần phía nam + vành rừng quanh phố
  cam2.push({ x0: -15, x1: 15, z0: 3, z1: 30 }, { x0: 21, x1: 51, z0: 7, z1: 34 }, { x0: -38, x1: -26, z0: 9, z1: 21 }, { x0: -45, x1: -27, z0: 23, z1: 39 })
  cam2.push(...PHO_LOP.khongCay) // đất của các công trình đặt ở khu/pho-lop.js
  for (const s of [...CHO_CAU, ...CHO_CHOI]) cam2.push({ x0: s.x - 2, x1: s.x + 2, z0: 3, z1: s.z + 2 })
  const tronCam = (x, z) => cam2.some((r) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1)
  if (DEP) for (let i = 0, n = 0; i < 400 && n < 42; i++) { const x = between(-60, 60), z = between(4.5, 41); if (!tronCam(x, z)) { n++; DEP.rai(x - 2, x + 2, z - 1, z + 1, 3, 2000 + i) } }
  for (let i = 0, n = 0; i < 400 && n < (DEP ? 34 : 70); i++) { const x = between(-60, 60), z = between(5, 41); if (tronCam(x, z)) continue; n++; if (R() < 0.75) CAY(P, x, z, between(0.8, 1.2)); else BALL(P, 0.25, x, 0.25, z, pick(['#ff6b8b', '#ffd23f', '#a78bfa', '#fff'])) }
  for (let x = -76; x <= 76; x += 3.6) { CAY(P, x + between(-1, 1), between(-74, -68), between(1.1, 1.6)); CAY(P, x + between(-1, 1), between(47, 52), between(0.9, 1.2)) }
  for (let z = -66; z <= 46; z += 3.6) for (const s of [-1, 1]) CAY(P, s * between(67, 74), z + between(-1, 1), between(1.1, 1.6))
  if (DEP) { // rừng dày hơn: thêm hai lớp cây phía ngoài
    for (let x = -88; x <= 88; x += 4.2) for (const k of [0, 1]) { CAY(P, x + between(-1.6, 1.6), between(-88, -76) - k * 11, between(1.2, 1.8)); CAY(P, x + between(-1.6, 1.6), between(54, 62) + k * 8, between(0.9, 1.3)) }
    for (let z = -72; z <= 52; z += 4.2) for (const s of [-1, 1]) for (const k of [0, 1]) CAY(P, s * (between(76, 84) + k * 9), z + between(-1.6, 1.6), between(1.2, 1.7))
  }
  staticParts.push(gop(P))
}
if (DEP) DEP.xong()
const levelMat = DEP && !NHE ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.74 }) : new THREE.MeshLambertMaterial({ vertexColors: true })
const staticMesh = new THREE.Mesh(mergeGeometries(staticParts, false), levelMat)
staticMesh.castShadow = !NHE; staticMesh.receiveShadow = !NHE
scene.add(staticMesh)
const atlasTex = new THREE.CanvasTexture(atlas); atlasTex.colorSpace = THREE.SRGBColorSpace; atlasTex.anisotropy = NHE ? 2 : 8
const signMesh = new THREE.Mesh(mergeGeometries(signParts, false), bienMat(atlasTex, false)); signMesh.frustumCulled = false
scene.add(signMesh)
// cột sáng của cổng (thứ duy nhất nhấp nháy)
const cotSang = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 3.2, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#b8f0ff', transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false }))
cotSang.position.set(-32, 1.75, 15); scene.add(cotSang)
// ───────────── món của KHO đặt vào phố lớp: bản mô tả ở khu/pho-lop.js, dựng bằng máy dựng khu (cùng cách với các khu chung) ─────────────
const moCong = () => moThe('Cổng sang khu khác', 'Phố lớp là nơi em có nhà. Qua cổng là các khu chung của cả trung tâm. Bản thử: khu mới có hình, chưa có cách chơi.', DS_KHU.filter((k) => k.xong).map((k) => ({ nhan: k.ten, lam: () => vaoKhu(k.ma) })))
const doPho = await taoKhu({ ...PHO_LOP, dung: (K) => PHO_LOP.dung(K, { lo: DEP ? [] : lo, LAN, LOP, moCong }) }, { nhe: NHE, vatLieu: levelMat, uYaw, moThe, bao: (c) => bao(c), sang: (m) => vaoKhu(m) })
for (const m of doPho.luoi) scene.add(m); if (doPho.bien) scene.add(doPho.bien)
chan.push(...doPho.chan); diem.push(...doPho.diem)
if (doPho.stat.loi.length) console.warn('món của kho đặt vào phố lớp: ' + doPho.stat.loi.length + ' lỗi', doPho.stat.loi)
const hienPho = (b) => { if (DEP) DEP.nhom.visible = b; staticMesh.visible = signMesh.visible = cotSang.visible = b; for (const m of doPho.luoi) m.visible = b; if (doPho.bien) doPho.bien.visible = b }

// ───────────── nhân vật: ghép từ các bộ phận của KHO (kho/nhan-vat.js) — cả phố là MỘT lô vẽ ─────────────
const N = 1 + TEN_BAN.length
const nguoi = []
for (let i = 0; i < N; i++) {
  const laToi = i === 0
  nguoi.push({
    i, laToi, ten: laToi ? 'Em' : TEN_BAN[i - 1], lo: laToi ? lo[LO_TOI] : lo.filter((o) => o.nha && o.i !== LO_TOI)[i - 1],
    x: 0, z: 0, yaw: 0, huong: 0, pha: R() * 6, luc: 0, hat: R() * 6, tuThe: 'thuong',
    bo: laToi ? { ...BO_MAC_DINH, mau: { ...BO_MAC_DINH.mau, ao: '#ffd23f' } } : boNgauNhien(R),
  })
}
// Mỗi người có 8 KHỚP. Hình mọi bộ phận của mọi người gộp vào MỘT SkinnedMesh, mỗi đỉnh bám đúng một khớp; mỗi khung hình chỉ ghi ma trận
// của khớp ⇒ cả phố 1 lượt vẽ dù kho có bao nhiêu kiểu tóc, áo (bản 26/12 sáng: mỗi KIỂU một InstancedMesh ⇒ 227 lượt vẽ khi kho đủ 153 kiểu).
// Màu nhuộm sẵn vào đỉnh lúc dựng: đỉnh TRẮNG TINH → màu của ô; đỉnh màu DA_LO → màu da của bộ. Đổi đồ của một người ⇒ gọi lại dungLoNguoi().
const KHOP = { chanT: 0, chanP: 1, than: 2, tayT: 3, tayP: 4, dau: 5, can: 6, phao: 7 }, SO_KHOP = 8
const O_KHOP = { dau: ['dau'], mat: ['dau'], toc: ['dau'], mu: ['dau'], deo: ['dau'], than: ['than'], lung: ['than'], tay: ['tayT', 'tayP'], chan: ['chanT', 'chanP'] }
function dungLoNguoi() {
  const phan = [] // [hình, số khớp, màu của ô | null, màu da | null]
  for (const c of nguoi) {
    const k0 = c.i * SO_KHOP
    for (const o of oCuaBo(c.bo)) for (const kh of O_KHOP[o]) phan.push([DEP ? DEP.tronDau(hinhKieu(o, c.bo[o]), kh === 'dau') : hinhKieu(o, c.bo[o]), k0 + KHOP[kh], O_MAU[o] ? c.bo.mau[O_MAU[o]] : null, c.bo.mau.da])
    phan.push([hinhDoCam('can'), k0 + KHOP.can, null, null], [hinhDoCam('phao'), k0 + KHOP.phao, null, null])
  }
  let n = 0; for (const p of phan) n += p[0].attributes.position.count
  const P = new Float32Array(n * 3), Nn = new Float32Array(n * 3), C = new Float32Array(n * 3), SI = new Uint16Array(n * 4), SW = new Float32Array(n * 4)
  const cDa = new THREE.Color(DA_LO), cO = new THREE.Color(), cDaBo = new THREE.Color()
  let v = 0
  for (const [g, k, mauO, mauDa] of phan) {
    const m = g.attributes.position.count, cc = g.attributes.color.array
    P.set(g.attributes.position.array, v * 3); Nn.set(g.attributes.normal.array, v * 3)
    if (mauO) cO.set(mauO); if (mauDa) cDaBo.set(mauDa)
    for (let j = 0; j < m; j++) {
      const r = cc[j * 3], gg = cc[j * 3 + 1], bb = cc[j * 3 + 2], q = (v + j) * 3
      let nh = null
      if (mauO && r > 0.995 && gg > 0.995 && bb > 0.995) nh = cO
      else if (mauDa && Math.abs(r - cDa.r) < 0.002 && Math.abs(gg - cDa.g) < 0.002 && Math.abs(bb - cDa.b) < 0.002) nh = cDaBo
      C[q] = nh ? nh.r : r; C[q + 1] = nh ? nh.g : gg; C[q + 2] = nh ? nh.b : bb
      SI[(v + j) * 4] = k; SW[(v + j) * 4] = 1
    }
    v += m
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(Nn, 3)); geo.setAttribute('color', new THREE.BufferAttribute(C, 3))
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4))
  return geo
}
// khớp KHÔNG nằm trong cây cảnh: mỗi khung hình ghi thẳng matrixWorld của từng khớp (ma trận gốc là đơn vị ⇒ đỉnh = khớp × đỉnh gốc)
const xuong = Array.from({ length: N * SO_KHOP }, () => new THREE.Bone())
const luoiNguoi = new THREE.SkinnedMesh(dungLoNguoi(), levelMat)
luoiNguoi.bind(new THREE.Skeleton(xuong, xuong.map(() => new THREE.Matrix4())), new THREE.Matrix4())
luoiNguoi.frustumCulled = false; luoiNguoi.castShadow = !NHE; luoiNguoi.receiveShadow = !!DEP && !NHE; scene.add(luoiNguoi)
const G = new THREE.Matrix4(), M1 = new THREE.Matrix4(), Qa = new THREE.Quaternion(), Va = new THREE.Vector3(), Sa = new THREE.Vector3(1, 1, 1), Ea = new THREE.Euler(), S08 = new THREE.Vector3(TI_LE, TI_LE, TI_LE)
const AN = new THREE.Matrix4().makeScale(0, 0, 0)
function dat(k, px, py, pz, rx = 0, rz = 0) { Ea.set(rx, 0, rz); Qa.setFromEuler(Ea); Va.set(px, py, pz); M1.compose(Va, Qa, Sa); xuong[k].matrixWorld.multiplyMatrices(G, M1) }
function veNguoi(c, dt, t, dangDi) {
  c.luc += ((dangDi ? 1 : 0) - c.luc) * Math.min(1, dt * 10)
  if (dangDi) c.pha += dt * 11
  let d = c.huong - c.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); c.yaw += d * Math.min(1, dt * 12)
  Ea.set(0, c.yaw, 0); Qa.setFromEuler(Ea); Va.set(c.x, 0.07 + (c.yVe || 0), c.z); G.compose(Va, Qa, S08)
  const s = Math.sin(c.pha) * 0.85 * c.luc, nhun = Math.abs(Math.sin(c.pha)) * 0.07 * c.luc
  let tT = -s * 0.8, tP = s * 0.8
  if (c.tuThe === 'cau') tP = -1.9 + Math.sin(t * 2 + c.hat) * 0.04
  else if (c.tuThe === 'tuoi') tP = -0.9 + Math.sin(t * 4 + c.hat) * 0.25
  const ng = Math.sin(t * 1.6 + c.hat) * 0.05 * (1 - c.luc)
  const k = c.i * SO_KHOP, [cx, cy] = GAN.chan, [tx, ty] = GAN.tay, yThan = GAN.than[1] + nhun, yDau = GAN.dau[1] + nhun
  dat(k + KHOP.chanT, -cx, cy, 0, s); dat(k + KHOP.chanP, cx, cy, 0, -s)
  dat(k + KHOP.than, 0, yThan, 0)
  dat(k + KHOP.tayT, -tx, ty + nhun, 0, tT); dat(k + KHOP.tayP, tx, ty + nhun, 0, tP)
  dat(k + KHOP.dau, 0, yDau, 0, 0, ng)
  if (c.tuThe === 'cau') { dat(k + KHOP.can, tx, ty, 0, tP); dat(k + KHOP.phao, tx, c.phaoChim ? -0.12 : 0.05 + Math.sin(t * 3 + c.hat) * 0.03, 5.2) }
  else { xuong[k + KHOP.can].matrixWorld.copy(AN); xuong[k + KHOP.phao].matrixWorld.copy(AN) }
}

// thẻ tên trên đầu: 1 mesh cho cả phố, cùng cách quay mặt về máy quay với biển nhà
const TW = 256, TH = 64, TCOLS = 4, TROWS = Math.ceil(N / 4)
const tAtlas = document.createElement('canvas'); tAtlas.width = TW * TCOLS; tAtlas.height = TH * TROWS
const tctx = tAtlas.getContext('2d')
const tTex = new THREE.CanvasTexture(tAtlas); tTex.colorSpace = THREE.SRGBColorSpace
const theGeo = new THREE.BufferGeometry()
{
  const pos = new Float32Array(N * 12), ctr = new Float32Array(N * 12), uv = new Float32Array(N * 8), nor = new Float32Array(N * 12), idx = []
  for (let i = 0; i < N; i++) {
    const u0 = (i % TCOLS) / TCOLS, u1 = u0 + 1 / TCOLS, v1 = 1 - Math.floor(i / TCOLS) / TROWS, v0 = v1 - 1 / TROWS
    uv.set([u0, v1, u1, v1, u0, v0, u1, v0], i * 8)
    for (let k = 0; k < 4; k++) nor[i * 12 + k * 3 + 2] = 1
    idx.push(i * 4, i * 4 + 2, i * 4 + 1, i * 4 + 2, i * 4 + 3, i * 4 + 1)
  }
  theGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); theGeo.setAttribute('aCtr', new THREE.BufferAttribute(ctr, 3))
  theGeo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); theGeo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); theGeo.setIndex(idx)
}
const theMesh = new THREE.Mesh(theGeo, bienMat(tTex, true)); theMesh.frustumCulled = false; scene.add(theMesh)
function veThe(c, chu) {
  const x = (c.i % TCOLS) * TW, y = Math.floor(c.i / TCOLS) * TH
  tctx.clearRect(x, y, TW, TH)
  tctx.font = '800 30px system-ui,"Segoe UI",sans-serif'; tctx.textAlign = 'center'; tctx.textBaseline = 'middle'
  const w = Math.min(TW - 8, tctx.measureText(chu).width + 34), x0 = x + (TW - w) / 2
  tctx.fillStyle = c.laToi ? '#ff3d71' : '#ffffff'
  tctx.beginPath(); tctx.moveTo(x0 + 26, y + 6); tctx.arcTo(x0 + w, y + 6, x0 + w, y + TH - 6, 26); tctx.arcTo(x0 + w, y + TH - 6, x0, y + TH - 6, 26); tctx.arcTo(x0, y + TH - 6, x0, y + 6, 26); tctx.arcTo(x0, y + 6, x0 + w, y + 6, 26); tctx.closePath(); tctx.fill()
  tctx.fillStyle = c.laToi ? '#fff' : '#3b3355'; tctx.fillText(chu, x + TW / 2, y + TH / 2 + 2, TW - 30)
  tTex.needsUpdate = true
}
function datThe() {
  const pos = theGeo.attributes.position.array, ctr = theGeo.attributes.aCtr.array, w = 1.5, h = 0.375, gx = DEP && !NHE ? Math.cos(cam.yaw) : 1, gz = DEP && !NHE ? -Math.sin(cam.yaw) : 0
  for (const c of nguoi) {
    const y = khu && !c.laToi ? -99 : 2.5 + (c.yVe || 0) // đang ở khu khác thì thẻ tên của bóng (vẫn ở phố) phải ẩn
    for (let k = 0; k < 4; k++) {
      const o = c.i * 12 + k * 3
      if (y < -50) { pos[o] = pos[o + 1] = pos[o + 2] = ctr[o] = ctr[o + 1] = ctr[o + 2] = -99; continue } // thẻ đang ẩn: thu về một điểm
      pos[o] = c.x + (k % 2 ? w : -w) * gx; pos[o + 1] = y + (k < 2 ? h : -h); pos[o + 2] = c.z + (k % 2 ? w : -w) * gz
      ctr[o] = c.x; ctr[o + 1] = y; ctr[o + 2] = c.z
    }
  }
  theGeo.attributes.position.needsUpdate = true; theGeo.attributes.aCtr.needsUpdate = true
}
const vong = new THREE.Mesh(new THREE.RingGeometry(0.6, 0.8, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ff3d71' }))
scene.add(vong)

// ───────────── "bóng" của bạn cùng lớp ─────────────
// Bạn không online thì nhân vật vẫn ở phố và tự làm những việc bạn hay làm. Bản thử: việc chọn ngẫu nhiên.
// Bản thật: việc lấy từ sổ máy chủ (lần chơi gần nhất của bạn), máy em tự diễn — không cần kênh thời gian thực.
const VIEC = {
  dao: { icon: '🚶', nhan: 'đang đi dạo' }, cau: { icon: '🎣', nhan: 'đang câu cá ở hồ' }, tuoi: { icon: '🌱', nhan: 'đang tưới cây trước nhà' },
  choi: { icon: '⛲', nhan: 'đang chơi ở quảng trường' }, bang: { icon: '📋', nhan: 'đang xem bảng sự kiện' },
}
const toi = nguoi[0], bong = nguoi.slice(1)
function timDuong(a, b, lech) { // đi theo lối: ra lối của mình → lối nối gần nhất → lối của đích → tới đích
  const p = []
  if (Math.abs(a.z - (a.lan + lech)) > 0.01) p.push({ x: a.x, z: a.lan + lech })
  if (a.lan !== b.lan) { let c = NOI[0]; for (const n of NOI) if (Math.abs(a.x - n) + Math.abs(b.x - n) < Math.abs(a.x - c) + Math.abs(b.x - c)) c = n; p.push({ x: c + lech, z: a.lan + lech }, { x: c + lech, z: b.lan + lech }) }
  if (Math.abs(b.z - (b.lan + lech)) > 0.01) p.push({ x: b.x, z: b.lan + lech })
  p.push({ x: b.x, z: b.z })
  return p
}
function chonViec(b, dauTien) {
  if (b.cho) { b.cho.ai = null; b.cho = null }
  const r = Math.random(); let v = r < 0.38 ? 'dao' : r < 0.56 ? 'cau' : r < 0.72 ? 'tuoi' : r < 0.9 ? 'choi' : 'bang', d
  if (v === 'cau') { const tr = CHO_CAU.filter((c) => !c.ai); if (!tr.length) v = 'dao'; else { const c = tr[Math.floor(Math.random() * tr.length)]; c.ai = b; b.cho = c; d = { x: c.x, z: c.z, lan: 0, huong: Math.atan2(c.hx, c.hz), lau: ngau(25, 55) } } }
  if (v === 'tuoi' && DEP) d = { x: b.lo.cua.x + (b.lo.cua.x > b.lo.x ? -1.4 : 1.4), z: b.lo.lan - 2.75, lan: b.lo.lan, huong: Math.PI, lau: ngau(8, 18) } // đứng ngoài rào tưới hoa
  else if (v === 'tuoi') d = { x: b.lo.x - 0.4, z: b.lo.zMat + 1.4, lan: b.lo.lan, huong: -Math.PI / 2, lau: ngau(8, 18) }
  if (v === 'choi') { const s = CHO_CHOI[Math.floor(Math.random() * CHO_CHOI.length)], x = s.x + ngau(-0.8, 0.8), z = s.z + ngau(-0.8, 0.8); d = { x, z, lan: 0, huong: Math.atan2(0 - x, 18 - z), lau: ngau(6, 18) } }
  if (v === 'bang') { const x = ngau(12.6, 13.8), z = ngau(8, 9.4); d = { x, z, lan: 0, huong: Math.atan2(10.5 - x, 6 - z), lau: ngau(5, 11) } }
  if (v === 'dao') { const lan = LAN[Math.floor(Math.random() * 3)]; d = { x: ngau(-54, 54), z: lan + b.lech, lan, huong: null, lau: ngau(1, 3) } }
  b.viec = v; b.dich = d; b.tuThe = 'thuong'
  if (dauTien) { b.x = d.x; b.z = d.z; b.duong = [] } else b.duong = timDuong(b, d, b.lech)
  b.lan = d.lan; b.trang = 'di'
  veThe(b, VIEC[v].icon + ' ' + b.ten)
}
for (const b of bong) {
  b.lech = ngau(-2, 2); b.toc = ngau(2.8, 3.8); b.lan = 0; b.cho = null
  b.lanCuoi = pick(['20 phút trước', '1 giờ trước', '2 giờ trước', 'sáng nay', 'hôm qua'])
  b.diem = { nhan: 'Chào ' + b.ten, lam: () => chao(b) }
  chonViec(b, true)
}
veThe(toi, '⭐ Em')
function capNhatBong(dt, t) {
  if (khu) return // bóng ở lại phố lớp; khu chung hiện chưa có bóng
  for (const b of bong) {
    let di = false
    if (b.trang === 'di') {
      const p = b.duong[0]
      if (!p) { b.trang = 'lam'; b.tLam = b.dich.lau; if (b.dich.huong != null) b.huong = b.dich.huong; b.tuThe = b.viec === 'cau' ? 'cau' : b.viec === 'tuoi' ? 'tuoi' : 'thuong' }
      else {
        const dx = p.x - b.x, dz = p.z - b.z, d = Math.hypot(dx, dz), buoc = b.toc * dt
        if (d <= buoc) { b.x = p.x; b.z = p.z; b.duong.shift() } else { b.x += dx / d * buoc; b.z += dz / d * buoc; b.huong = Math.atan2(dx, dz) }
        di = true
      }
    } else { b.tLam -= dt; if (b.tLam <= 0) chonViec(b, false) }
    veNguoi(b, dt, t, di)
  }
}

// ───────────── em: đi lại, va chạm ─────────────
const phim = new Set()
let dichCham = null, ket = 0
toi.x = lo[LO_TOI].x; toi.z = 0.5
function biChan(x, z) {
  if (trong) { if (x < -6.4 || x > 6.4 || z < ZN - 4.2 || z > ZN + 4.7) return true; return trong.chan.some((r) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1) }
  if (khu) return khu.biChan(x, z, toi.y || 0)
  if (x < BIEN_GIOI.x0 || x > BIEN_GIOI.x1 || z < BIEN_GIOI.z0 || z > BIEN_GIOI.z1) return true
  if (x > CAU.x0 && x < CAU.x1 && z > CAU.z0 && z < CAU.z1) return false
  return chan.some((r) => x > r.x0 - 0.4 && x < r.x1 + 0.4 && z > r.z0 - 0.4 && z < r.z1 + 0.4)
}
function capNhatToi(dt, t) {
  let vx = 0, vz = 0
  const len = (phim.has('KeyW') || phim.has('ArrowUp') ? 1 : 0) - (phim.has('KeyS') || phim.has('ArrowDown') ? 1 : 0)
  const ngang = (phim.has('KeyD') || phim.has('ArrowRight') ? 1 : 0) - (phim.has('KeyA') || phim.has('ArrowLeft') ? 1 : 0)
  if (len || ngang) {
    const y = cam.yawT; vx = -Math.sin(y) * len + Math.cos(y) * ngang; vz = -Math.cos(y) * len - Math.sin(y) * ngang
    const l = Math.hypot(vx, vz); vx /= l; vz /= l; dichCham = null
  } else if (dichCham) {
    const dx = dichCham.x - toi.x, dz = dichCham.z - toi.z, d = Math.hypot(dx, dz)
    if (d < 0.25) dichCham = null; else { vx = dx / d; vz = dz / d }
  }
  const di = vx !== 0 || vz !== 0
  if (di) {
    if (cau) ketThucCau()
    if (theMo) dongThe()
    const sp = 8.5 * dt, x0 = toi.x, z0 = toi.z, soBuoc = Math.max(1, Math.ceil(sp / 0.25)), b1 = sp / soBuoc
    for (let n = 0; n < soBuoc; n++) { // đi từng bước ngắn: máy chậm cũng không nhảy qua vật cản mỏng, lên dốc không bị coi là vách
      const nx = toi.x + vx * b1, nz = toi.z + vz * b1
      if (!biChan(nx, toi.z)) toi.x = nx
      if (!biChan(toi.x, nz)) toi.z = nz
      if (khu) toi.y = khu.caoTai(toi.x, toi.z, toi.y || 0)
    }
    if (Math.hypot(toi.x - x0, toi.z - z0) < sp * 0.2) { ket += dt; if (ket > 0.35) dichCham = null } else ket = 0
    toi.huong = Math.atan2(vx, vz)
  }
  if (cau) {
    cau.t -= dt
    if (cau.buoc === 'cho' && cau.t <= 0) { cau.buoc = 'can'; cau.t = 0.95; toi.phaoChim = true; NUT.textContent = '❗ Giật!'; NUT.className = 'gap' }
    else if (cau.buoc === 'can' && cau.t <= 0) ketThucCau('Cá chạy mất rồi. Thử lại nhé.')
  }
  toi.yVe = (toi.yVe || 0) + ((toi.y || 0) - (toi.yVe || 0)) * Math.min(1, dt * 14)
  veNguoi(toi, dt, t, di)
  vong.position.set(toi.x, 0.16 + toi.yVe, toi.z)
}

// ───────────── nút việc, thẻ, thông báo ─────────────
const NUT = $('nut'), THE = $('the'), BAO = $('bao')
let hienTai = null, theMo = false, baoT = 0
function bao(chu) { BAO.textContent = chu; BAO.style.display = 'block'; clearTimeout(baoT); baoT = setTimeout(() => { BAO.style.display = 'none' }, 2600) }
function moThe(tieuDe, noiDung, nut) {
  THE.querySelector('h3').textContent = tieuDe; THE.querySelector('p').textContent = noiDung
  const hg = THE.querySelector('.hang'); hg.textContent = ''
  for (const n of [...nut, { nhan: 'Đóng', lam: () => {} }]) { const b = document.createElement('button'); b.textContent = n.nhan; if (n.chinh) b.className = 'chinh'; b.onclick = () => { dongThe(); n.lam() }; hg.appendChild(b) }
  THE.style.display = 'block'; theMo = true
}
function dongThe() { THE.style.display = 'none'; theMo = false }
function chao(b) {
  moThe(b.ten + ' · ' + LOP, `${b.ten} ${VIEC[b.viec].nhan}. Bạn ấy không online lúc này (vào game lần cuối ${b.lanCuoi}). Đây là "bóng" của bạn: nhân vật tự đi lại theo những việc bạn hay làm.`, [
    { nhan: 'Thăm nhà ' + b.ten, chinh: true, lam: () => vaoNha(b.lo) },
    { nhan: 'Vẫy tay 👋', lam: () => bao(`${b.ten} sẽ thấy em đã vẫy tay khi bạn ấy vào game.`) },
  ])
}
function capNhatNut() {
  if (cau) return
  let tot = null, dTot = 1e9
  for (const d of (trong ? trong.diem : khu ? khu.diem : diem)) { const k = Math.hypot(d.x - toi.x, d.z - toi.z); if (k < d.r && k < dTot) { tot = d; dTot = k } }
  if (!trong && !khu) for (const b of bong) { const k = Math.hypot(b.x - toi.x, b.z - toi.z); if (k < 2.4 && k < dTot) { tot = b.diem; dTot = k } }
  if (tot !== hienTai) { hienTai = tot; NUT.style.display = tot ? 'block' : 'none'; NUT.className = ''; if (tot) NUT.textContent = tot.nhan }
}
function bamNut() {
  if (cau) {
    if (cau.buoc === 'can') {
      const r = Math.random() * 100, ca = r < 45 ? ['Cá rô', 'Thường'] : r < 75 ? ['Cá chép', 'Thường'] : r < 92 ? ['Cá vàng', 'Hiếm'] : r < 99 ? ['Cá koi', 'Sử thi'] : ['Cá rồng', 'Huyền thoại']
      soCa++; $('gio').textContent = '🎣 Giỏ cá: ' + soCa; ketThucCau(`Câu được ${ca[0]} (${ca[1]})!`)
    } else ketThucCau('Giật sớm quá, cá chạy mất rồi.')
    return
  }
  if (hienTai) hienTai.lam()
}
NUT.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); bamNut() })

// ───────────── câu cá: chờ → cá cắn → bấm đúng nhịp ─────────────
let cau = null, soCa = 0
function batDauCau(c) {
  const lechNgang = c.ai ? 1.0 : 0 // chỗ đã có bóng của bạn ⇒ đứng cạnh, vẫn trong lòng cầu
  toi.x = c.x + c.hz * lechNgang; toi.z = c.z - c.hx * lechNgang; toi.huong = Math.atan2(c.hx, c.hz); toi.tuThe = 'cau'; toi.phaoChim = false; dichCham = null
  cau = { buoc: 'cho', t: ngau(1.2, 3.8) }
  NUT.style.display = 'block'; NUT.textContent = 'Đang chờ cá cắn…'; NUT.className = 'cho'; hienTai = null
}
function ketThucCau(chu) { cau = null; toi.tuThe = 'thuong'; toi.phaoChim = false; NUT.className = ''; NUT.style.display = 'none'; hienTai = null; if (chu) bao(chu) }

// ───────────── vào trong nhà ─────────────
const ZN = 600 // nhà dựng ở xa phố, ngoài tầm máy quay
let trong = null
function vaoNha(o) {
  const h = o.nha, P = [], r = rng(1000 + o.i * 7), rp = (a) => a[Math.floor(r() * a.length)]
  const toiMau = new THREE.Color(h.tuong).multiplyScalar(0.88)
  for (let k = 0; k < 10; k++) BOX(P, 14, 0.2, 1, 0, -0.1, ZN - 4.5 + k, k % 2 ? '#e2b98a' : '#d9ad7c')
  BOX(P, 15, 5, 0.5, 0, 2.5, ZN - 5.25, h.tuong); BOX(P, 0.5, 5, 10, -7.25, 2.5, ZN, toiMau); BOX(P, 0.5, 5, 10, 7.25, 2.5, ZN, toiMau)
  BOX(P, 14, 0.35, 0.12, 0, 0.17, ZN - 4.95, '#fff')
  BOX(P, 2.8, 2.0, 0.1, -1.6, 3.0, ZN - 4.97, '#fff'); BOX(P, 2.5, 1.7, 0.1, -1.6, 3.0, ZN - 4.93, '#aee3ff'); BOX(P, 0.1, 1.7, 0.1, -1.6, 3.0, ZN - 4.9, '#fff')
  BOX(P, 1.4, 1.1, 0.08, 2.2, 3.2, ZN - 4.96, '#8a5a3c'); BOX(P, 1.15, 0.85, 0.08, 2.2, 3.2, ZN - 4.93, rp(['#ffd23f', '#ff8fab', '#8fd3ff']))
  BOX(P, 4.4, 0.04, 3.2, 0, 0.02, ZN + 0.6, rp(['#ffc2d1', '#bde0fe', '#d8f3dc', '#ffe5a0']))
  // giường
  BOX(P, 2.6, 0.6, 4.2, -5.4, 0.3, ZN - 2.7, '#8a5a3c'); BOX(P, 2.4, 0.3, 4.0, -5.4, 0.75, ZN - 2.7, '#fff'); BOX(P, 2.4, 0.2, 2.6, -5.4, 0.95, ZN - 2.0, h.mai); BOX(P, 1.4, 0.25, 0.8, -5.4, 1.0, ZN - 4.2, '#ffe5ec')
  // bàn ghế
  BOX(P, 2.6, 0.15, 1.6, 3.4, 1.0, ZN + 0.2, '#c98b5e'); for (const [dx, dz] of [[-1.1, -0.6], [1.1, -0.6], [-1.1, 0.6], [1.1, 0.6]]) BOX(P, 0.15, 0.95, 0.15, 3.4 + dx, 0.47, ZN + 0.2 + dz, '#8a5a3c')
  BOX(P, 0.7, 0.12, 0.7, 3.4, 0.6, ZN + 1.6, '#c98b5e'); BOX(P, 0.12, 0.6, 0.12, 3.4, 0.3, ZN + 1.6, '#8a5a3c'); BOX(P, 0.3, 0.3, 0.3, 3.0, 1.22, ZN + 0.1, '#fff'); BOX(P, 0.8, 0.06, 0.6, 3.9, 1.1, ZN + 0.3, '#bde0fe')
  // cây cảnh
  CYL(P, 0.4, 0.3, 0.6, 6.2, 0.3, ZN + 3.6, '#c98b5e', 8); BALL(P, 0.8, 6.2, 1.3, ZN + 3.6, '#5fb869', 1, 1.3, 1)
  const chanN = [{ x0: -6.9, x1: -3.9, z0: ZN - 5, z1: ZN - 0.4 }, { x0: 1.9, x1: 4.9, z0: ZN - 0.8, z1: ZN + 1.2 }]
  if (h.co >= 1) { // kệ sách
    BOX(P, 2.6, 3.2, 0.7, 5.2, 1.6, ZN - 4.6, '#8a5a3c')
    for (let ty = 0; ty < 3; ty++) for (let k = 0; k < 6; k++) BOX(P, 0.3, 0.7, 0.4, 4.2 + k * 0.4, 0.75 + ty, ZN - 4.4, rp(['#ff8fab', '#ffd23f', '#8fd3ff', '#b9f0a8', '#a48be0', '#fff']))
    chanN.push({ x0: 3.7, x1: 6.7, z0: ZN - 5, z1: ZN - 3.9 })
  }
  if (h.co >= 2) { // kệ khoe: bể cá + cúp
    BOX(P, 3.0, 1.0, 0.9, 1.2, 0.5, ZN - 4.5, '#c98b5e'); BOX(P, 1.4, 0.9, 0.7, 0.6, 1.45, ZN - 4.5, '#8fd3ff'); BOX(P, 0.3, 0.2, 0.12, 0.5, 1.45, ZN - 4.2, '#ff9f43'); BOX(P, 0.25, 0.18, 0.12, 0.9, 1.25, ZN - 4.2, '#ffd23f')
    CYL(P, 0.2, 0.1, 0.4, 2.1, 1.3, ZN - 4.5, '#f5c542', 8); CYL(P, 0.12, 0.2, 0.15, 2.1, 1.08, ZN - 4.5, '#f5c542', 8)
    chanN.push({ x0: -0.5, x1: 2.9, z0: ZN - 5, z1: ZN - 3.9 })
  }
  if (h.co >= 3) { BOX(P, 3.2, 0.9, 1.3, 2.5, 0.45, ZN + 3.6, '#a48be0'); BOX(P, 3.2, 0.9, 0.3, 2.5, 1.1, ZN + 3.1, '#8f76d0'); chanN.push({ x0: 0.8, x1: 4.2, z0: ZN + 2.8, z1: ZN + 4.3 }) } // ghế dài
  // thú cưng
  const tx = rp([-2.6, -1.0, 4.9]), tz = ZN + rp([2.0, 2.6]), tm = rp(['#f4a261', '#fff', '#8d99ae', '#e9c46a'])
  BOX(P, 0.9, 0.5, 0.5, tx, 0.45, tz, tm); BOX(P, 0.55, 0.5, 0.5, tx + 0.6, 0.75, tz, tm); for (const s of [-1, 1]) { BOX(P, 0.14, 0.2, 0.1, tx + 0.72, 1.08, tz + s * 0.16, tm); BOX(P, 0.14, 0.2, 0.14, tx - 0.3, 0.1, tz + s * 0.16, tm); BOX(P, 0.14, 0.2, 0.14, tx + 0.3, 0.1, tz + s * 0.16, tm) }
  BOX(P, 0.12, 0.12, 0.4, tx - 0.5, 0.65, tz, tm); BOX(P, 0.06, 0.08, 0.02, tx + 0.88, 0.82, tz + 0.12, '#2b2440'); BOX(P, 0.06, 0.08, 0.02, tx + 0.88, 0.82, tz - 0.12, '#2b2440')
  // sổ khách + thảm cửa
  BOX(P, 0.5, 1.1, 0.5, -3.6, 0.55, ZN + 4.0, '#8a5a3c'); BOX(P, 0.9, 0.1, 0.7, -3.6, 1.15, ZN + 4.0, '#fff'); BOX(P, 0.4, 0.04, 0.5, -3.75, 1.2, ZN + 4.0, '#ff8fab')
  BOX(P, 2.2, 0.05, 0.9, 0, 0.03, ZN + 4.5, '#ff9f43')
  const mesh = new THREE.Mesh(gop(P), levelMat); mesh.castShadow = !NHE; mesh.receiveShadow = !NHE; scene.add(mesh)
  const laNhaToi = o.i === LO_TOI
  trong = { lo: o, mesh, chan: chanN, diem: [{ x: 0, z: ZN + 4.3, r: 1.7, nhan: 'Ra phố', lam: raNha }] }
  if (!laNhaToi) trong.diem.push({ x: -3.6, z: ZN + 3.2, r: 1.8, nhan: 'Ghi sổ khách ♥', lam: () => { if (h.daTim) return bao('Em đã ghi sổ khách nhà này rồi.'); h.daTim = true; h.tim++; veTen(); bao(`Đã để lại một tim. ${h.chu} sẽ thấy em ghé khi bạn ấy vào game.`) } })
  toi.x = 0; toi.z = ZN + 3.4; toi.huong = toi.yaw = Math.PI; dichCham = null
  cam.yawLuu = cam.yawT; cam.yawT = 0; cam.yaw = 0; cam.distT = 25; cam.dist = 25; cam.tx = 0; cam.tz = ZN
  scene.background.set(TOI_NHA); scene.fog.color.set(TOI_NHA); veTen()
}
function raNha() {
  const o = trong.lo
  scene.remove(trong.mesh); trong.mesh.geometry.dispose(); trong = null
  toi.x = o.cua ? o.cua.x : o.x; toi.z = o.cua ? o.cua.z : o.zMat + 2.4; toi.huong = toi.yaw = 0; dichCham = null
  cam.yawT = cam.yaw = cam.yawLuu; cam.distT = cam.dist = 30; cam.tx = toi.x; cam.tz = toi.z
  if (DEP) apTroi(null); else { scene.background.set(TROI); scene.fog.color.set(TROI) }
  veTen()
}
// ───────────── khu chung: dựng từ bản mô tả khu/<mã>.js bằng máy dựng khu (khu/dung.js). Mỗi lúc chỉ có MỘT nơi hiện: phố, trong nhà, hoặc một khu. ─────────────
let khu = null, dangSang = false
const TROI_PHO = DEP ? DEP.TROI : { nen: TROI, suong: [TROI, 80, 190], hemi: ['#ffffff', '#9fc48a', 1.7], nang: ['#fff3dc', 2.0], bong: true }
function apTroi(b) { // bộ trời của kho/dat.js: màu trời, sương, hai đèn, có đổ bóng không
  const kDep = DEP && !NHE && b ? 0.66 : 1 // bộ trời của khu cân cho bản thường; bản đẹp có thêm ánh sáng nền nên giảm bớt
  b = b || TROI_PHO
  scene.background.set(b.nen); scene.fog.color.set(b.suong[0]); scene.fog.near = b.suong[1]; scene.fog.far = b.suong[2]
  hemi.color.set(b.hemi[0]); hemi.groundColor.set(b.hemi[1]); hemi.intensity = b.hemi[2] * kDep
  sun.color.set(b.nang[0]); sun.intensity = b.nang[1] * (kDep < 1 ? 0.9 : 1); if (!NHE) sun.castShadow = b.bong !== false
}
function goKhu() { for (const m of khu.luoi) scene.remove(m); for (const d of khu.dong) scene.remove(d.nhom); if (khu.bien) scene.remove(khu.bien); khu.huy(); khu = null }
async function vaoKhu(ma) {
  if (dangSang) return null
  dangSang = true
  try {
    const ghi = DS_KHU.find((k) => k.ma === ma)
    bao('Đang sang ' + (ghi ? ghi.ten : ma) + '…')
    let moTa
    try { moTa = (await import('./khu/' + ma + '.js')).KHU } catch (e) { console.error('khu ' + ma, e); bao('Khu này chưa dựng xong.'); return null }
    const k = await taoKhu(moTa, { nhe: NHE, vatLieu: levelMat, uYaw, moThe, bao, sang: (toiDau) => (toiDau === 'pho' ? raKhu() : vaoKhu(toiDau)) })
    if (k.stat.loi.length) console.warn('khu ' + ma + ' có ' + k.stat.loi.length + ' lỗi:', k.stat.loi)
    if (trong) raNha()
    if (khu) goKhu()
    khu = k
    for (const m of k.luoi) scene.add(m); for (const d of k.dong) scene.add(d.nhom); if (k.bien) scene.add(k.bien)
    hienPho(false)
    for (const b of bong) for (let j = 0; j < SO_KHOP; j++) xuong[b.i * SO_KHOP + j].matrixWorld.copy(AN)
    if (cau) ketThucCau()
    toi.x = k.vao.x; toi.z = k.vao.z; toi.y = toi.yVe = k.caoTai(toi.x, toi.z, 9); toi.huong = toi.yaw = k.vao.huong ?? Math.PI; dichCham = null
    cam.khoa = null; cam.tx = toi.x; cam.tz = toi.z; cam.distT = cam.dist = 30
    apTroi(k.troi); veTen(); hienTai = null; NUT.style.display = 'none'
    return k
  } finally { dangSang = false }
}
function raKhu() {
  if (!khu) return
  goKhu()
  hienPho(true)
  toi.x = -32; toi.z = 19.6; toi.y = toi.yVe = 0; toi.huong = toi.yaw = 0; dichCham = null
  cam.khoa = null; cam.tx = toi.x; cam.tz = toi.z; cam.pitch = THREE.MathUtils.degToRad(50); camera.far = 300; camera.updateProjectionMatrix()
  apTroi(null); veTen(); hienTai = null; NUT.style.display = 'none'
}
if (DEP) apTroi(null)
// nhìn toàn cảnh khu từ trên xuống (để chụp ảnh kiểm bố cục): máy quay rời khỏi em, tắt sương. Gọi khoaCam(null) để trả máy quay về em.
function toanCanh(chech = 68, xoay = 0) {
  const g = khu ? khu.gioiHan : BIEN_GIOI, w = g.x1 - g.x0, d = g.z1 - g.z0
  cam.khoa = { x: (g.x0 + g.x1) / 2, z: (g.z0 + g.z1) / 2 }; cam.pitch = THREE.MathUtils.degToRad(chech); cam.yawT = cam.yaw = xoay * Math.PI / 2
  const f = Math.tan(THREE.MathUtils.degToRad(16)), k = Math.max(d / 2 / f * Math.sin(cam.pitch) + d / 2, w / 2 / (f * camera.aspect))
  cam.distT = cam.dist = k * 1.08; cam.tx = cam.khoa.x; cam.tz = cam.khoa.z
  camera.far = 1500; camera.updateProjectionMatrix(); scene.fog.near = 5000; scene.fog.far = 9000
}
function khoaCam(v, dist, chech) { cam.khoa = v; if (v) { cam.tx = v.x; cam.tz = v.z } if (dist) cam.distT = cam.dist = dist; if (chech) cam.pitch = THREE.MathUtils.degToRad(chech) }

function veTen() {
  if (khu) { $('tenPho').textContent = khu.ten; $('tenPhu').textContent = (khu.phu ? khu.phu + ' · ' : '') + `${khu.stat.mon} món · ${khu.stat.o} ô đất · ${(khu.stat.tam / 1000).toFixed(0)} nghìn tam giác · bản thử, mới có hình`; return }
  if (!trong) { $('tenPho').textContent = 'Phố lớp ' + LOP; $('tenPhu').textContent = `${N} bạn · ${LO_TRONG.size} đất trống · bản thử, tên và việc đang làm là dữ liệu giả`; return }
  const h = trong.lo.nha
  $('tenPho').textContent = trong.lo.i === LO_TOI ? 'Nhà của em' : `${h.tenNha} — nhà của ${h.chu}`
  $('tenPhu').textContent = `nhà cỡ ${CO[h.co].ten} · ♥ ${h.tim} lượt ghi sổ khách`
}
veTen()

// ───────────── máy quay: chếch, xoay 4 hướng, zoom (như M0) ─────────────
const cam = { yaw: 0, yawT: 0, yawLuu: 0, dist: 30, distT: 30, pitch: THREE.MathUtils.degToRad(50), tx: toi.x, tz: toi.z, khoa: null }
const angLerp = (a, b, k) => { const d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; return a + d * k }
function placeCam(dt) {
  const k = 1 - Math.exp(-dt * 8)
  cam.yaw = angLerp(cam.yaw, cam.yawT, k); uYaw.value = DEP && !NHE ? 0 : cam.yaw; if (DEP && !NHE) { DEP.xoayBien(signMesh, cam.yaw); DEP.xoayBien(doPho.bien, cam.yaw); if (khu) DEP.xoayBien(khu.bien, cam.yaw) } cam.dist += (cam.distT - cam.dist) * k
  const tx = cam.khoa ? cam.khoa.x : trong ? toi.x * 0.4 : toi.x, tz = cam.khoa ? cam.khoa.z : trong ? ZN + (toi.z - ZN) * 0.4 : toi.z
  cam.tx += (tx - cam.tx) * (1 - Math.exp(-dt * 6)); cam.tz += (tz - cam.tz) * (1 - Math.exp(-dt * 6))
  const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch), ty = cam.khoa ? 0 : (toi.yVe || 0)
  camera.position.set(cam.tx + Math.sin(cam.yaw) * cp * cam.dist, ty + sp * cam.dist, cam.tz + Math.cos(cam.yaw) * cp * cam.dist)
  camera.lookAt(cam.tx, 1.0 + ty, cam.tz)
  sun.position.set(cam.tx + 40, 70, cam.tz + 30); sun.target.position.set(cam.tx, 0, cam.tz)
}
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3()
CV.addEventListener('pointerdown', (e) => {
  ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1)
  ray.setFromCamera(ndc, camera)
  if (ray.ray.intersectPlane(plane, hit)) { dichCham = { x: hit.x, z: hit.z }; ket = 0 }
})
addEventListener('keydown', (e) => { if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); if (!e.repeat) bamNut() } else phim.add(e.code) })
addEventListener('keyup', (e) => phim.delete(e.code))
addEventListener('blur', () => phim.clear())
$('bL').onclick = () => { if (!trong) cam.yawT += Math.PI / 2 }
$('bR').onclick = () => { if (!trong) cam.yawT -= Math.PI / 2 }
$('bIn').onclick = () => { cam.distT = Math.max(14, cam.distT - 6) }
$('bOut').onclick = () => { cam.distT = Math.min(70, cam.distT + 6) }
CV.addEventListener('wheel', (e) => { cam.distT = Math.max(14, Math.min(70, cam.distT + Math.sign(e.deltaY) * 3)); e.preventDefault() }, { passive: false })
$('bNhe').textContent = DEP ? 'Đồ họa: ' + (NHE ? 'Nhẹ' : 'Đẹp') + ' · bấm đổi' : 'Bản ' + (NHE ? 'NHẸ' : 'ĐẸP') + ' (bấm đổi)'
$('bNhe').onclick = () => { Q.set('nhe', NHE ? '0' : '1'); location.search = Q.toString() }
// bản đẹp vẽ qua nhiều lượt (bóng khuất, chỉnh màu); bản khác vẽ thẳng
function veKhung() {
  if (!DEP || !DEP.may) return renderer.render(scene, camera)
  renderer.info.reset(); DEP.ve(camera)
}
async function snap(name) {
  veKhung()
  const url = CV.toDataURL('image/jpeg', 0.85)
  try { return await (await fetch('/_snap?name=' + (name || 'pho-lop'), { method: 'POST', body: url })).text() } catch { return 'no-server' }
}
$('bSnap').onclick = () => snap('pho-lop')

// ───────────── bản đồ nhỏ ─────────────
const BD = $('banDo').getContext('2d'), BS = 1.2, bx = (x) => (x + 64) * BS, bz = (z) => (z + 66) * BS
function veBanDoKhu() { // bản đồ nhỏ của một khu: co cả khu vừa khung; xám = vật cản, xanh = nước, vàng = điểm bấm
  const g = khu.gioiHan, s = Math.min(154 / (g.x1 - g.x0), 132 / (g.z1 - g.z0)), ox = (154 - (g.x1 - g.x0) * s) / 2, oz = (132 - (g.z1 - g.z0) * s) / 2
  const X = (x) => ox + (x - g.x0) * s, Z = (z) => oz + (z - g.z0) * s
  BD.fillStyle = '#dfe9d2'; BD.fillRect(0, 0, 154, 132); BD.fillStyle = '#bfe6a6'; BD.fillRect(X(g.x0), Z(g.z0), (g.x1 - g.x0) * s, (g.z1 - g.z0) * s)
  BD.fillStyle = '#7fd0f5'; for (const r of khu.nuoc) BD.fillRect(X(r.x0), Z(r.z0), (r.x1 - r.x0) * s, (r.z1 - r.z0) * s)
  BD.fillStyle = '#d9a877'; for (const r of khu.loiDi) BD.fillRect(X(r.x0), Z(r.z0), (r.x1 - r.x0) * s, (r.z1 - r.z0) * s)
  BD.fillStyle = '#8d889c'; for (const r of khu.chan) BD.fillRect(X(r.x0), Z(r.z0), Math.max(1, (r.x1 - r.x0) * s), Math.max(1, (r.z1 - r.z0) * s))
  BD.fillStyle = '#f5a623'; for (const d of khu.diem) BD.fillRect(X(d.x) - 1, Z(d.z) - 1, 2, 2)
  BD.fillStyle = '#ff3d71'; BD.beginPath(); BD.arc(X(toi.x), Z(toi.z), 3.5, 0, 7); BD.fill()
}
function veBanDo() {
  if (khu) return veBanDoKhu()
  BD.fillStyle = '#bfe6a6'; BD.fillRect(0, 0, 154, 132)
  BD.fillStyle = '#f3e3c3'; for (const z of LAN) BD.fillRect(bx(-62), bz(z - 3), 124 * BS, 6 * BS); for (const x of NOI) BD.fillRect(bx(x - 3), bz(-47), 6 * BS, 50 * BS)
  BD.fillStyle = '#fbe9d0'; BD.fillRect(bx(-13), bz(8), 26 * BS, 20 * BS)
  BD.fillStyle = '#7fd0f5'; BD.fillRect(bx(HO.x0), bz(HO.z0), 22 * BS, 18 * BS)
  BD.fillStyle = '#a48be0'; BD.fillRect(bx(-34), bz(13), 4 * BS, 4 * BS)
  BD.fillStyle = '#8d889c'; for (const r of doPho.chan) if (r.x1 - r.x0 > 3 || r.z1 - r.z0 > 3) BD.fillRect(bx(r.x0), bz(r.z0), (r.x1 - r.x0) * BS, (r.z1 - r.z0) * BS)
  for (const o of lo) { BD.fillStyle = o.nha ? o.nha.mai : '#e9e9d8'; BD.fillRect(bx(o.x - 3.5), bz(o.zMat - 6), 7 * BS, 6 * BS); if (o.i === LO_TOI) { BD.strokeStyle = '#ff3d71'; BD.lineWidth = 2; BD.strokeRect(bx(o.x - 3.5), bz(o.zMat - 6), 7 * BS, 6 * BS) } }
  BD.fillStyle = '#fff'; for (const b of bong) { BD.beginPath(); BD.arc(bx(b.x), bz(b.z), 2, 0, 7); BD.fill() }
  if (!trong) { BD.fillStyle = '#ff3d71'; BD.beginPath(); BD.arc(bx(toi.x), bz(toi.z), 3.5, 0, 7); BD.fill() }
}

// ───────────── vòng lặp + đo FPS ─────────────
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); if (DEP) DEP.co(w, h); camera.aspect = w / h; camera.updateProjectionMatrix() }
addEventListener('resize', resize); resize()
if (DEP) { await DEP.khauVe(camera, [cotSang]); if (DEP.may) { renderer.info.autoReset = false; theMesh.material.toneMapped = false; theMesh.material.depthTest = false; theMesh.material.transparent = true; DEP.tren.add(theMesh) } resize() }
const stat = { fps: 0, worst: 0, calls: 0, tris: 0, samples: [] }
let last = performance.now(), acc = 0, accN = 0, accMax = 0, lastHud = last, lastBD = 0
const hud = $('hud')
function buoc(dt, t) {
  capNhatToi(dt, t); capNhatBong(dt, t); capNhatNut(); datThe(); placeCam(dt)
  if (DEP && !trong) { DEP.uT.value = t; DEP.bongDo(cam.dist); if (!khu) DEP.chia(cam.tx, cam.tz, cam.dist, cam.yaw) }
  cotSang.material.opacity = 0.22 + Math.sin(t * 2.5) * 0.1
  if (khu) for (const d of khu.dong) d.luoi.rotation[d.truc] = d.kieu === 'lac' ? Math.sin(t * 1.3) * d.bien * 0.55 : t * 0.5 // ngựa gỗ quay tròn, thuyền lắc qua lại
}
function loop(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now
  buoc(dt, now / 1000)
  veKhung()
  acc += dt; accN++; accMax = Math.max(accMax, dt)
  if (now - lastBD > 250) { veBanDo(); lastBD = now }
  if (now - lastHud >= 1000) {
    stat.fps = accN / acc; stat.worst = 1 / accMax; stat.calls = renderer.info.render.calls; stat.tris = renderer.info.render.triangles
    if (DEP) DEP.tuChinh(stat.fps, bao)
    stat.samples.push(stat.fps); acc = 0; accN = 0; accMax = 0; lastHud = now
    const warm = stat.samples.slice(2), avg = warm.length ? warm.reduce((a, b) => a + b, 0) / warm.length : stat.fps, ok = avg >= 30
    if (DEP) hud.textContent = `${stat.fps.toFixed(0)} hình / giây · ${(stat.tris / 1000).toFixed(0)} nghìn tam giác`
    else hud.innerHTML = `<b>${stat.fps.toFixed(0)} FPS</b> <span id="ok" style="background:${warm.length < 4 ? '#777' : ok ? '#2fb86a' : '#e5484d'}">${warm.length < 4 ? 'đang đo…' : ok ? 'ĐẠT ≥30' : 'TRƯỢT <30'}</span><br>` +
      `TB ${avg.toFixed(1)} · thấp nhất 1 khung ${stat.worst.toFixed(0)}<br>lượt vẽ ${stat.calls} · tam giác ${(stat.tris / 1000).toFixed(1)}k<br>` +
      `${lo.filter((o) => o.nha).length} nhà · ${N} người · ${khu ? khu.stat.mon : doPho.stat.mon} món của kho · bản ${NHE ? 'NHẸ' : 'ĐẸP'} · px ${renderer.getPixelRatio().toFixed(1)}`
  }
  requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
window.__pho = { DEP, veKhung, buoc, stat, lo, nguoi, toi, bong, cam, snap, scene, renderer, camera, vaoNha, raNha, batDauCau, bamNut, CHO_CAU, diem, chan, vaoKhu, raKhu, toanCanh, khoaCam, DS_KHU, doPho, get trong() { return trong }, get cau() { return cau }, get khu() { return khu } }
// ?khu=<mã> vào thẳng một khu (để dựng và kiểm khu); xong thì __pho.sanSang = true
if (Q.get('khu')) vaoKhu(Q.get('khu').replace(/[^a-z0-9-]/g, '')).finally(() => { window.__pho.sanSang = true }); else window.__pho.sanSang = true
