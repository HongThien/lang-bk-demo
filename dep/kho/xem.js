// TRANG XEM KHO HÌNH — bày mọi món của MỘT mảng lên lưới, cùng ánh sáng và góc máy quay với phố, kèm số tam giác từng món.
//   kho/xem.html?kho=<mảng>            mảng = tên file trong thư mục này (nha, cay, xe, trang-tri, nhan-vat…)
//   &ma=a,b      chỉ xem vài món        &trang=2&moi=24  phân trang        &seed=7  đổi màu ngẫu nhiên
//   &troi=<mã>   thử một bộ trời của kho/dat.js (màu trời, sương, ánh sáng)
//   &xoay=2      xoay máy quay 45° × n (mặc định nhìn chéo 3/4; xoay=0 là đúng góc của phố)
//   &gan=1       nhìn ngang hơn để thấy mặt trước   &nhe=1   bản Nhẹ (không bóng đổ)
// Chụp ảnh (khung trình duyệt của Claude không chụp được WebGL): `await __kho.snap('ten')` → file .snap/ten.jpg ở gốc repo.
// File của phiên điều phối — phiên của từng mảng KHÔNG sửa.
import * as THREE from 'three'
import { rng, gop, demTamGiac } from './loi.js'
import { dungNguoi, BO_MAC_DINH } from './nhan-vat.js'

const DS_KHO = ['nhan-vat', 'nha', 'xe', 'cay', 'trang-tri', 'noi-that', 'cong-trinh', 'thu', 'dat', 'quai', 'bien', 'cua-hang', 'do-an', 'vui-choi', 'rung-nui', 'nong-trai', 'truong', 'suu-tam', 'thuong', 'thanh-pho', 'giao-thong', 'hang', 'viet-nam', 'le-hoi', 'co-tich', 'vu-tru', 'day-bien']
const Q = new URLSearchParams(location.search)
const KHO = (Q.get('kho') || 'nha').replace(/[^a-z0-9-]/g, '')
const NHE = Q.get('nhe') === '1', SEED = +(Q.get('seed') || 26), MOI = +(Q.get('moi') || 12), TRANG = Math.max(1, +(Q.get('trang') || 1))
const $ = (id) => document.getElementById(id)
$('kho').innerHTML = DS_KHO.map((k) => `<a class="${k === KHO ? 'dang' : ''}" href="?kho=${k}">${k}</a>`).join('')

const CV = $('cv')
const renderer = new THREE.WebGLRenderer({ canvas: CV, antialias: !NHE, preserveDrawingBuffer: true })
renderer.setPixelRatio(NHE ? 1 : Math.min(devicePixelRatio || 1, 2))
renderer.shadowMap.enabled = !NHE; renderer.shadowMap.type = THREE.PCFShadowMap
const scene = new THREE.Scene(); scene.background = new THREE.Color('#cfeefb')
const camera = new THREE.PerspectiveCamera(32, 1, 0.5, 600)
const hemi = new THREE.HemisphereLight('#ffffff', '#9fc48a', 1.7); scene.add(hemi)
const sun = new THREE.DirectionalLight('#fff3dc', 2.0); scene.add(sun, sun.target)
const mat = new THREE.MeshLambertMaterial({ vertexColors: true })

const loi = []
let mod = null
try { mod = await import(`./${KHO}.js`) } catch (e) { loi.push('Không nạp được kho/' + KHO + '.js: ' + e.message) }
if (Q.get('troi')) { // thử bộ trời
  try {
    const b = (await import('./dat.js')).BO_TROI.find((x) => x.ma === Q.get('troi'))
    if (!b) loi.push('Không có bộ trời ' + Q.get('troi'))
    else { scene.background = new THREE.Color(b.nen); scene.fog = new THREE.Fog(b.suong[0], b.suong[1], b.suong[2]); hemi.color.set(b.hemi[0]); hemi.groundColor.set(b.hemi[1]); hemi.intensity = b.hemi[2]; sun.color.set(b.nang[0]); sun.intensity = b.nang[1] }
  } catch (e) { loi.push('Bộ trời: ' + e.message) }
}
const tatCa = mod?.DANH_MUC || [], NGAN_SACH = mod?.NGAN_SACH || 0
// mã gốc phải duy nhất
{ const thay = new Set(); for (const it of tatCa) { if (!it.ma) loi.push('Có món thiếu mã'); else if (thay.has(it.ma)) loi.push('Trùng mã: ' + it.ma); thay.add(it.ma) } }
const chon = Q.get('ma') ? Q.get('ma').split(',') : null
const loc = chon ? tatCa.filter((it) => chon.includes(it.ma)) : tatCa
const soTrang = Math.max(1, Math.ceil(loc.length / MOI)), trang = Math.min(TRANG, soTrang)
const ds = loc.slice((trang - 1) * MOI, trang * MOI)

function nhan(dong1, dong2, mau) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128
  const x = c.getContext('2d')
  x.fillStyle = 'rgba(255,255,255,.93)'; x.beginPath(); x.roundRect(4, 4, 504, 120, 26); x.fill()
  x.textAlign = 'center'; x.textBaseline = 'middle'
  x.fillStyle = '#2a2230'; x.font = '800 38px system-ui,"Segoe UI",sans-serif'; x.fillText(dong1, 256, 42, 480)
  x.fillStyle = mau; x.font = '600 28px system-ui,"Segoe UI",sans-serif'; x.fillText(dong2, 256, 92, 480)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t }))
  return s
}

const GAN_NHIN = Q.get('gan') === '1'
const O = Math.max(3, ...ds.map((it) => it.rong || 4)) + 1.5
const COT = Math.max(1, Math.min(ds.length, Math.ceil(Math.sqrt(ds.length * 1.7))))
const HANG = Math.max(1, Math.ceil(ds.length / COT))
const OZ = O + (GAN_NHIN ? 3 : 1.5) // hàng cách nhau xa hơn cột để nhãn không đè hàng trước
const RX = COT * O, RZ = HANG * OZ
{ const g = new THREE.Mesh(new THREE.BoxGeometry(RX + 40, 0.2, RZ + 40), new THREE.MeshLambertMaterial({ color: '#a8dd8c' })); g.position.y = -0.1; g.receiveShadow = !NHE; scene.add(g) }
const ketQua = []
ds.forEach((it, i) => {
  const cx = -RX / 2 + (i % COT + 0.5) * O, cz = -RZ / 2 + (Math.floor(i / COT) + 0.5) * OZ
  const R = rng(SEED * 1000 + i), pick = (a) => a[Math.floor(R() * a.length)]
  let tam = 0, hong = null
  try {
    const P = []; it.ve(P, { pick, R, mau: null })
    const g = gop(P); if (!g) throw new Error('món không có hình nào')
    tam = demTamGiac(g)
    const m = new THREE.Mesh(g, mat); m.position.set(cx, 0, cz); m.castShadow = !NHE; m.receiveShadow = !NHE; scene.add(m)
  } catch (e) { hong = e.message; loi.push(it.ma + ': ' + e.message) }
  if (!it.khongNguoiMau) { // người mẫu đứng cạnh để thấy tỉ lệ
    const P = []; dungNguoi(P, BO_MAC_DINH, 0, 0)
    const m = new THREE.Mesh(gop(P), mat); m.position.set(cx + (it.rong || 4) / 2 + 0.7, 0, cz + O / 2 - 1.6); m.castShadow = !NHE; scene.add(m)
  }
  const ns = it.khongNganSach ? 0 : (it.nganSach || NGAN_SACH) // món có thể ghi ngân sách riêng
  const qua = ns && tam > ns
  const s = nhan(it.ten || it.ma, hong ? 'LỖI' : `${it.ma} · ${tam} tam giác`, hong || qua ? '#e5484d' : '#5a4a66')
  const w = Math.min(O - 0.5, 7); s.scale.set(w, w / 4, 1); s.position.set(cx, w / 8 + 0.05, cz + OZ / 2 - 0.2); scene.add(s)
  ketQua.push({ ma: it.ma, ten: it.ten, tam, qua, hong })
})

// máy quay: cùng góc chếch với phố (chếch 50°), xoay từng 90°, lăn chuột để lại gần, kéo để dời
const cam = { yaw: Q.get('xoay') === null ? Math.PI / 5 : +Q.get('xoay') * Math.PI / 4, dist: 0, tx: 0, tz: 0 }
const PITCH = (GAN_NHIN ? 24 : 50) * Math.PI / 180
function vua() { const a = innerWidth / innerHeight, f = Math.tan(16 * Math.PI / 180); const k = Math.hypot(RX, RZ) / 2; cam.dist = Math.max(6, Math.max((k * Math.sin(PITCH) + 1.5) / f, k / (f * a)) * 1.02) }
function datCam() {
  const d = cam.dist, y = Math.sin(PITCH) * d, r = Math.cos(PITCH) * d
  camera.position.set(cam.tx + Math.sin(cam.yaw) * r, y, cam.tz + Math.cos(cam.yaw) * r); camera.lookAt(cam.tx, 1, cam.tz)
  sun.position.set(cam.tx + 40, 70, cam.tz + 30); sun.target.position.set(cam.tx, 0, cam.tz)
  if (!NHE) { const sc = sun.shadow.camera, k = Math.max(RX, RZ) / 2 + 12; sc.left = -k; sc.right = k; sc.top = k; sc.bottom = -k; sc.near = 10; sc.far = 260; sc.updateProjectionMatrix() }
}
if (!NHE) { sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048) }
function ve() { datCam(); renderer.render(scene, camera) }
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); vua(); ve() }
addEventListener('resize', resize); resize()
$('bL').onclick = () => { cam.yaw += Math.PI / 4; ve() }
$('bR').onclick = () => { cam.yaw -= Math.PI / 4; ve() }
const sang = (n) => { Q.set('trang', n); location.search = Q.toString() }
$('bTruoc').onclick = () => trang > 1 && sang(trang - 1)
$('bSau').onclick = () => trang < soTrang && sang(trang + 1)
CV.addEventListener('wheel', (e) => { cam.dist = Math.max(6, Math.min(400, cam.dist * (e.deltaY > 0 ? 1.12 : 0.89))); ve(); e.preventDefault() }, { passive: false })
{ let k = null
  CV.addEventListener('pointerdown', (e) => { k = [e.clientX, e.clientY]; CV.setPointerCapture(e.pointerId) })
  CV.addEventListener('pointermove', (e) => { if (!k) return; const s = cam.dist / innerHeight * 1.2, dx = (e.clientX - k[0]) * s, dz = (e.clientY - k[1]) * s; k = [e.clientX, e.clientY]; cam.tx -= dx * Math.cos(cam.yaw) + dz * Math.sin(cam.yaw); cam.tz -= -dx * Math.sin(cam.yaw) + dz * Math.cos(cam.yaw); ve() })
  CV.addEventListener('pointerup', () => { k = null }) }
async function snap(name) {
  ve()
  try { return await (await fetch('/_snap?name=' + (name || 'kho-' + KHO), { method: 'POST', body: CV.toDataURL('image/jpeg', 0.88) })).text() } catch { return 'no-server' }
}
$('bSnap').onclick = () => snap()

const quaNS = ketQua.filter((k) => k.qua)
$('hud').innerHTML = `<b>Kho ${KHO}</b> · ${tatCa.length} món` + (soTrang > 1 ? ` · trang ${trang}/${soTrang}` : '') +
  `<br>ngân sách ${NGAN_SACH || '—'} tam giác một món · trang này tổng ${ketQua.reduce((a, k) => a + k.tam, 0)} tam giác` +
  (quaNS.length ? `<br><span class="do">Vượt ngân sách: ${quaNS.map((k) => k.ma + ' (' + k.tam + ')').join(', ')}</span>` : '') +
  (loi.length ? `<br><span class="do">Lỗi: ${loi.join(' · ')}</span>` : '')
window.__kho = { snap, ve, cam, ketQua, loi, tatCa: tatCa.map((it) => it.ma), soTrang, trang, renderer, scene, camera }
