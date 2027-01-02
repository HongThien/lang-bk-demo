// MÁY DỰNG KHU — Làng BK. Đọc MỘT bản mô tả khu (khu/<mã>.js) rồi dựng ra hình, vật cản, mặt nước, chỗ cao thấp, điểm bấm và biển của khu đó.
// Khu chỉ ĐẶT món của kho theo mã gốc; không vẽ hình mới (hình mới thì thêm vào kho/, luật ở kho/PHONG-CACH.md).
// Cách viết một khu: khu/CACH-DAT.md. File này và khu/danh-sach.js do phiên điều phối giữ — phiên dựng khu KHÔNG sửa
// (cần thêm gì thì ghi một dòng `// CẦN THÊM Ở MÁY DỰNG: …` ở đầu file khu của mình).
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { rng, gop, demTamGiac, nhuomTrang, BOX, CYL } from '../kho/loi.js'
import { dungNguoi, BO_MAU, BO_MAC_DINH, boNgauNhien } from '../kho/nhan-vat.js'

export const O = 6          // cạnh một ô đất (bằng O_DAT của kho/dat.js)
const CUM = 36              // khu chia thành cụm vuông cạnh này; mỗi cụm một lưới ⇒ máy tự bỏ cụm ngoài khung nhìn
const BUOC = 0.5            // bước cao tối đa nhân vật tự bước lên / xuống
export const TRAN_TAM_GIAC = 260000 // quá số này thì khu bị ghi vào `stat.loi` (iPad đời cũ phải chạy được)

// Bốn phía của một ô: T = trái (−x) · P = phải (+x) · D = dưới (+z, phía máy quay) · X = trên (−z). Xoay +90° thì T → D → P → X → T.
const PHIA = ['T', 'D', 'P', 'X']
const chuan = (s) => [...s].sort().join('')
export const xoayPhia = (s, k) => chuan([...s].map((c) => PHIA[(PHIA.indexOf(c) + k) & 3]).join(''))
export const xoayDiem = (x, z, ry) => { const c = Math.cos(ry), s = Math.sin(ry); return [x * c + z * s, -x * s + z * c] }
// hộp [x0, x1, z0, z1] khai trong toạ độ của món → hộp thẳng trục trong khu (món xoay lẻ góc thì hộp phình ra: món có vật cản nên xoay bội 90°)
function xoayHop(r, ry, s, px, pz) {
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9
  for (const [x, z] of [[r[0], r[2]], [r[1], r[2]], [r[0], r[3]], [r[1], r[3]]]) { const [a, b] = xoayDiem(x * s, z * s, ry); x0 = Math.min(x0, a); x1 = Math.max(x1, a); z0 = Math.min(z0, b); z1 = Math.max(z1, b) }
  return { x0: x0 + px, x1: x1 + px, z0: z0 + pz, z1: z1 + pz }
}
const trong = (r, x, z) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1
const H2 = O / 2
const NUA = { T: [-H2, 0, -H2, H2], P: [0, H2, -H2, H2], D: [-H2, H2, 0, H2], X: [-H2, H2, -H2, 0] }
const DOI = { T: 'P', P: 'T', D: 'X', X: 'D' }
const TAM_PHIA = { T: [-H2, 0], P: [H2, 0], D: [0, H2], X: [0, -H2] }
// họ đường mặc định của kho/dat.js: thẳng, cua, ngã ba, ngã tư, cụt — máy tự chọn ô và góc xoay theo các ô đường bên cạnh
const HO_DUONG = ['duong-thang', 'duong-cua', 'duong-nga-ba', 'duong-nga-tu', 'duong-cut']
const HO_BO = { cat: ['nuoc-bo', 'nuoc-goc-lom'], co: ['nuoc-bo-co', 'nuoc-goc-lom-co'], da: ['nuoc-bo-da', 'nuoc-goc-lom-co'] }

// chỉ giữ ba thuộc tính đỉnh mà vật liệu của phố dùng ⇒ món nào cũng gộp được với món nào
function chuanHinh(g) {
  if (!g) return null
  if (g.index) g = g.toNonIndexed()
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k)
  if (!g.attributes.normal) g.computeVertexNormals()
  if (!g.attributes.color) throw new Error('hình không có màu ở đỉnh')
  return g
}

// Biển chữ và thẻ tên của khu: một lưới, một ảnh ghép; luôn quay mặt về máy quay (cùng cách với biển nhà của phố).
export function luoiBien(ds, uYaw) {
  if (!ds.length || typeof document === 'undefined') return null
  const CW = 256, CH = 96, COT = 8, HANG = Math.ceil(ds.length / COT)
  const cv = document.createElement('canvas'); cv.width = CW * COT; cv.height = CH * HANG
  const c = cv.getContext('2d'), KHUNG = { go: '#a8763f', dong: '#c98b5e', bac: '#b9c2cf', vang: '#f5c542' }, phan = []
  ds.forEach((b, n) => {
    const cx = (n % COT) * CW, cy = Math.floor(n / COT) * CH
    c.textBaseline = 'middle'; c.textAlign = 'center'
    if (b.kieu === 'ten') { // thẻ tên trên đầu người
      c.font = '800 34px system-ui,"Segoe UI",sans-serif'
      const w = Math.min(CW - 8, c.measureText(b.d1).width + 40), x0 = cx + (CW - w) / 2
      c.fillStyle = '#fff6d8'; c.beginPath(); c.roundRect(x0, cy + 20, w, 56, 28); c.fill()
      c.fillStyle = '#5a4320'; c.fillText(b.d1, cx + CW / 2, cy + 50, CW - 30)
    } else {
      c.fillStyle = KHUNG[b.bac] || KHUNG.go; c.fillRect(cx, cy, CW, CH)
      c.fillStyle = '#fff8e8'; c.fillRect(cx + 7, cy + 7, CW - 14, CH - 14)
      c.fillStyle = '#2a2230'; c.font = '800 29px system-ui,"Segoe UI",sans-serif'
      c.fillText(b.d1, cx + CW / 2, cy + (b.d2 ? 32 : 48), CW - 30)
      if (b.d2) { c.font = '600 22px system-ui,"Segoe UI",sans-serif'; c.fillStyle = '#5a4a66'; c.fillText(b.d2, cx + CW / 2, cy + 64, CW - 30) }
    }
    const g = new THREE.PlaneGeometry(b.w, b.w * CH / CW)
    const u0 = cx / cv.width, u1 = u0 + CW / cv.width, v1 = 1 - cy / cv.height, v0 = v1 - CH / cv.height
    const uv = g.attributes.uv; uv.setXY(0, u0, v1); uv.setXY(1, u1, v1); uv.setXY(2, u0, v0); uv.setXY(3, u1, v0)
    g.translate(b.x, b.y, b.z)
    const ctr = new Float32Array(12); for (let k = 0; k < 4; k++) { ctr[k * 3] = b.x; ctr[k * 3 + 1] = b.y; ctr[k * 3 + 2] = b.z }
    g.setAttribute('aCtr', new THREE.BufferAttribute(ctr, 3)); phan.push(g)
  })
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4
  const m = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, alphaTest: 0.5 })
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uYaw = uYaw
    sh.vertexShader = 'attribute vec3 aCtr; uniform float uYaw;\n' + sh.vertexShader.replace('#include <begin_vertex>',
      'vec3 lp = position - aCtr; float cy_ = cos(uYaw), sy_ = sin(uYaw);\n' +
      'vec3 transformed = aCtr + vec3(lp.x * cy_ + lp.z * sy_, lp.y, -lp.x * sy_ + lp.z * cy_);')
  }
  const luoi = new THREE.Mesh(mergeGeometries(phan, false), m); luoi.frustumCulled = false
  return luoi
}

// ctx = { nhe, vatLieu, uYaw, moThe(tieuDe, noiDung, nut), sang(mã khu | 'pho'), bao(chu) } — do phố (main.js) đưa vào
export async function taoKhu(moTa, ctx = {}) {
  const NHE = !!ctx.nhe, seed = moTa.seed ?? 26, loi = []
  const MON = new Map(), MANG = new Map(), MOD = {}
  for (const k of new Set(['dat', ...(moTa.kho || [])])) {
    try {
      const m = await import(`../kho/${k}.js`); MOD[k] = m
      for (const it of m.DANH_MUC || []) { MON.set(k + ':' + it.ma, it); if (!MON.has(it.ma)) MON.set(it.ma, it); MANG.set(it, k) }
    } catch (e) { loi.push(`không nạp được kho/${k}.js: ${e.message}`) }
  }
  const [i0, j0, i1, j1] = moTa.o || [-6, -5, 6, 5]
  const gioiHan = { x0: (i0 - 0.5) * O, x1: (i1 + 0.5) * O, z0: (j0 - 0.5) * O, z1: (j1 + 0.5) * O }
  const R = rng(seed), pick = (a) => a[Math.floor(R() * a.length)], giua = (a, b) => a + R() * (b - a)
  const cum = new Map(), chan = [], nuoc = [], loiDi = [], san = [], diem = [], bien = [], cam = [], qua = [], dong = [], noiThem = new Set()
  const oDat = new Map(), oDuong = new Map(), racCho = []
  const stat = { mon: 0, o: 0, nguoi: 0, tam: 0, luoi: 0, theoMang: {}, loi }
  let so = 0, coCongVe = false
  const khoa = (i, j) => i + ',' + j
  const ngoai = (i, j) => i < i0 || i > i1 || j < j0 || j > j1
  const tim = (ma) => { const m = MON.get(ma); if (!m) loi.push(`không có món "${ma}" trong các kho đã khai (${Object.keys(MOD).join(', ')})`); return m || null }
  function vao(g, x, z, mang) {
    const k = Math.floor(x / CUM) + ',' + Math.floor(z / CUM); if (!cum.has(k)) cum.set(k, []); cum.get(k).push(g)
    const t = demTamGiac(g); stat.tam += t; if (mang) stat.theoMang[mang] = (stat.theoMang[mang] || 0) + t
  }
  function hinh(mon, mau, them, ve = mon.ve) { // dựng hình một món; mỗi lần đặt một hạt giống riêng ⇒ lần nào mở khu cũng ra đúng hình đó
    const r = rng(seed * 1000 + ++so * 7919), Q = []
    ve.call(mon, Q, { pick: (a) => a[Math.floor(r() * a.length)], R: r, mau: mau ?? null, ...(them || {}) }) // them = tuỳ chọn riêng của món (giaiDoan, mo, sang…)
    return chuanHinh(gop(Q))
  }
  const lamGi = (v, ten) => typeof v === 'function' ? v
    : v && v.toi ? () => ctx.sang?.(v.toi)
      : () => ctx.moThe?.((v && v.tieuDe) || ten, (v && v.noiDung) || 'Bản thử: chỗ này mới có hình, chưa có cách chơi.', [])
  // nhãn điểm bấm khai trong kho: chữ có dấu thì dùng nguyên; mã ngắn không dấu ('vao', 'ngoi', 'quay'…) thì đổi ra chữ
  const thuong = (t) => t.charAt(0).toLowerCase() + t.slice(1)
  const NHAN_MA = { vao: (m) => 'Vào ' + thuong(m.ten), ngoi: () => 'Ngồi nghỉ', quay: () => 'Xem quầy', cua: (m) => 'Vào ' + thuong(m.ten) }
  const nhanDiem = (d, mon) => !d.nhan ? mon.ten : !/^[a-z0-9-]+$/.test(d.nhan) ? d.nhan : NHAN_MA[d.nhan] ? NHAN_MA[d.nhan](mon) : 'Xem ' + thuong(mon.ten)
  const chu = (v, d, n) => (typeof v === 'function' ? v(d, n) : v)
  function themDiem(x, z, nhan, lam, r = 2.2, cuaNguoi = false) { const d = { x, z, r, nhan, lam: lamGi(lam, nhan), cuaNguoi }; diem.push(d); return d }

  // ── đặt MỘT món của kho tại (x, z), mặt trước quay theo ry (0 = quay về +z, phía máy quay). Trả về tay cầm để hỏi chỗ đứng của món. ──
  // tuy: s (phóng) · y (nâng) · mau (màu em chọn / màu của lớp, đưa vào o.mau) · nhuom (nhuộm phần trắng tinh)
  //      chan: false (đi xuyên qua được) | [[x0, x1, z0, z1]…] (hộp cản riêng, toạ độ của món) · diem: false (bỏ điểm bấm của món)
  //      the: 'chữ hiện trong thẻ khi bấm' · lam: () => {…} (việc riêng khi bấm) · nhan: 'chữ trên nút' · bien: true | 'chữ' (cắm biển tên trên nóc)
  //      món không khai điểm bấm mà có `the` / `lam` ⇒ máy tự đặt một điểm bấm ngay trước mặt món
  //      nhan, the nhận cả hàm (d, i) => chữ để đặt riêng cho từng điểm bấm của món (d = điểm khai trong kho, i = thứ tự)
  //      o: { … } tuỳ chọn riêng đưa vào hàm vẽ của món (giaiDoan của cây trồng, mo của cần chắn…) · dong: false (không cho phần quay chuyển động)
  // Máy tự đọc chỗ cao của món: loiDi có số thứ năm / matSan (sàn) · matCau không kèm loiDi (cầu vồng: lên dốc tới giữa cầu rồi xuống) ·
  // thang, doc (lối lên) · loiQua + caoThong (chui qua được, bỏ vật cản trong lòng). Món khai độ cao kiểu khác thì khu tự khai K.san / K.doc.
  function dat(ma, x, z, ry = 0, tuy = {}) {
    const mon = typeof ma === 'string' ? tim(ma) : ma; if (!mon) return null
    const s = tuy.s ?? 1, y = tuy.y ?? 0, mang = MANG.get(mon)
    const quayDuoc = tuy.dong !== false && typeof mon.veTinh === 'function' && typeof mon.veQuay === 'function' && Array.isArray(mon.quay) && mon.quay.length === 1 && !mon.treo
    let g; try { g = hinh(mon, tuy.mau, tuy.o, quayDuoc ? mon.veTinh : mon.ve) } catch (e) { loi.push(`${mon.ma}: ${e.message}`); return null }
    if (!g) { loi.push(`${mon.ma}: món không có hình`); return null }
    if (tuy.nhuom) nhuomTrang(g, tuy.nhuom)
    g.computeBoundingBox(); const b = g.boundingBox, cao = b.max.y
    const dx = Math.min(0.15, (b.max.x - b.min.x) * 0.1), dz = Math.min(0.15, (b.max.z - b.min.z) * 0.1)
    const hb = [b.min.x, b.max.x, b.min.z, b.max.z]
    if (s !== 1) g.scale(s, s, s); if (ry) g.rotateY(ry); g.translate(x, y, z)
    vao(g, x, z, mang); stat.mon++
    if (quayDuoc) try { // phần quay (ngựa gỗ, thuyền lắc…) thành một lưới riêng, phố tự xoay quanh tâm khai trong `quay`
      const q = mon.quay[0], Q = [], r2 = rng(seed * 31 + so)
      mon.veQuay(Q, { pick: (a) => a[Math.floor(r2() * a.length)], R: r2, mau: tuy.mau ?? null, ...(tuy.o || {}) })
      const gq = chuanHinh(gop(Q)); gq.translate(-(q.x || 0), -(q.y || 0), -(q.z || 0)); dong.push({ g: gq, x, y, z, ry, s, q })
      const t = demTamGiac(gq); stat.tam += t; stat.theoMang[mang] = (stat.theoMang[mang] || 0) + t
    } catch (e) { loi.push(`${mon.ma} (phần quay): ${e.message}`) }
    const H = (r) => xoayHop(r, ry, s, x, z), len = (v) => v * s + y
    const docMon = (r, tu, den, y0, y1) => { const a = xoayDiem(tu[0] * s, tu[1] * s, ry), b = xoayDiem(den[0] * s, den[1] * s, ry); san.push({ ...H(r), tu: [x + a[0], z + a[1]], den: [x + b[0], z + b[1]], y0: len(y0), y1: len(y1), cau: true }) }
    const cauVong = mon.matCau != null && !Array.isArray(mon.loiDi) && !mon.doc && typeof mon.noi !== 'string'
    const c = tuy.chan
    if (c === false || y > 2) { /* không cản */ }
    else if (Array.isArray(c)) for (const r of c) chan.push(H(r))
    else if (Array.isArray(mon.chan)) for (const r of mon.chan) chan.push(H(r))
    else if (cao * s > 0.5 && !cauVong) { // món không khai hộp cản: lấy bóng của hình; cây thì chỉ cản ở gốc
      if (mang === 'cay') { if (cao * s > 1.6) chan.push(H([-0.35, 0.35, -0.35, 0.35])) }
      else chan.push(H([hb[0] + dx, hb[1] - dx, hb[2] + dz, hb[3] - dz]))
    }
    if (Array.isArray(mon.nuoc)) for (const r of mon.nuoc) nuoc.push(H(r))
    if (Array.isArray(mon.loiDi)) for (const r of mon.loiDi) { const h = H(r); loiDi.push(h); const c = r[4] ?? mon.matSan; if (c != null) san.push({ ...h, y: len(c), cau: true }) }
    else if (mon.matSan != null && typeof mon.nuoc !== 'string') san.push({ ...H(hb), y: len(mon.matSan), cau: true })
    else if (cauVong) { // cầu vồng: hai dốc từ hai đầu lên giữa cầu, theo chiều dài của món
      loiDi.push(H(hb))
      if (hb[1] - hb[0] >= hb[3] - hb[2]) { docMon([hb[0], 0, hb[2], hb[3]], [hb[0], 0], [0, 0], 0, mon.matCau); docMon([0, hb[1], hb[2], hb[3]], [hb[1], 0], [0, 0], 0, mon.matCau) }
      else { docMon([hb[0], hb[1], hb[2], 0], [0, hb[2]], [0, 0], 0, mon.matCau); docMon([hb[0], hb[1], 0, hb[3]], [0, hb[3]], [0, 0], 0, mon.matCau) }
    }
    for (const t of Array.isArray(mon.thang) ? mon.thang : []) docMon([t.x - t.rong / 2, t.x + t.rong / 2, Math.min(t.z0, t.z1), Math.max(t.z0, t.z1)], [t.x, t.z0], [t.x, t.z1], t.y0, t.y1)
    for (const d of Array.isArray(mon.doc) ? mon.doc : []) docMon([Math.min(d.x0, d.x1), Math.max(d.x0, d.x1), d.z0, d.z1], [d.x0, (d.z0 + d.z1) / 2], [d.x1, (d.z0 + d.z1) / 2], d.y0, d.y1)
    if (Array.isArray(mon.loiQua)) for (const r of (typeof mon.loiQua[0] === 'number' ? [mon.loiQua] : mon.loiQua)) qua.push({ ...H(r), cao: len(mon.caoThong ?? 3) })
    if (tuy.diem !== false && Array.isArray(mon.diem)) mon.diem.forEach((d, n) => {
      const [a, bz] = xoayDiem(d.x * s, d.z * s, ry)
      themDiem(x + a, z + bz, chu(tuy.nhan, d, n) || nhanDiem(d, mon), tuy.lam || { tieuDe: mon.ten, noiDung: chu(tuy.the, d, n) }, d.r)
    })
    else if (tuy.diem !== false && (tuy.the || tuy.lam)) { // món không khai điểm bấm mà khu muốn bấm được: điểm nằm ngay trước mặt món
      const [a, bz] = xoayDiem(0, (hb[3] + 1.1) * s, ry)
      themDiem(x + a, z + bz, tuy.nhan || 'Xem ' + mon.ten.toLowerCase(), tuy.lam || { tieuDe: mon.ten, noiDung: tuy.the }, tuy.r || 2.4)
    }
    if (tuy.bien) bien.push({ x, y: cao * s + y + 0.9, z, w: 2.6, d1: tuy.bien === true ? mon.ten : tuy.bien, bac: tuy.bac || 'go' })
    return {
      mon, x, z, ry, s, y, cao: cao * s + y, hop: H(hb),
      // chỗ đứng khai trong món (choThu, choDung, ngoi, choXe, choBay…) đổi sang toạ độ của khu
      cho: (ten) => (mon[ten] == null ? [] : !Array.isArray(mon[ten]) || typeof mon[ten][0] === 'number' ? [mon[ten]] : mon[ten]).map((p) => { // khai một điểm lẻ cũng đọc được
        const q = Array.isArray(p) ? { x: p[0], y: p[1], z: p[2] } : p, [a, bz] = xoayDiem((q.x || 0) * s, (q.z || 0) * s, ry)
        return { ...q, x: x + a, y: (q.y || 0) * s + y, z: z + bz, ry: (q.ry || 0) + ry }
      }),
    }
  }

  // ── ô đất: lưới ô vuông cạnh 6, ô (i, j) có tâm ở (i × 6, j × 6); k = số góc vuông xoay ──
  const datO = (ma, i, j, k = 0) => { oDat.set(khoa(i, j), { ma, k: ((k % 4) + 4) % 4 }) }
  function lat(ma, a, b, c, d, k = 0) { // lát cả vùng ô (a, b) → (c, d); ma = mã | [mã…] (chọn ngẫu nhiên có hạt giống) | (i, j) => mã hoặc [mã, k]
    for (let i = Math.min(a, c); i <= Math.max(a, c); i++) for (let j = Math.min(b, d); j <= Math.max(b, d); j++) {
      const v = typeof ma === 'function' ? ma(i, j) : Array.isArray(ma) ? pick(ma) : ma
      if (Array.isArray(v)) datO(v[0], i, j, v[1] || 0); else if (v) datO(v, i, j, k)
    }
  }
  // đường tự nối: ds = các ô gãy khúc [[i, j], …], hai ô liền nhau phải cùng hàng hoặc cùng cột. Ô nằm ngoài khu vẫn tính là "có đường" (đường chạy ra mép khu).
  // ho = mã một ô đường khác: máy lấy cả họ cùng tiền tố ('duong-loi-mon' ⇒ thêm 'duong-loi-mon-cua', '-nga-ba'…), thiếu kiểu nào mới dùng họ mặc định.
  // tuy.noiVoi = [[i, j]…]: các ô (sân, nhà…) mà đường phải nối vào chứ không bịt đầu. Ô bên cạnh là bậc, dốc, cầu, bến có phía nối quay về đường thì máy tự nối.
  // Ô bậc / dốc / cầu / bến đã đặt bằng K.o nằm trên tuyến đường thì được giữ nguyên.
  function duong(ds, ho, tuy = {}) {
    const rieng = typeof ho === 'string' ? [...new Set([...MON.values()].filter((m) => typeof m.noi === 'string' && m.ma.startsWith(ho + '-')).map((m) => m.ma))] : []
    const h = !ho ? HO_DUONG : typeof ho === 'string' ? [ho, ...rieng, ...HO_DUONG] : [...ho, ...HO_DUONG]
    for (const c of tuy.noiVoi || []) noiThem.add(khoa(c[0], c[1]))
    for (let n = 0; n < ds.length; n++) {
      const [a, b] = ds[n], [c, d] = ds[n + 1] || ds[n]
      if (a !== c && b !== d) { loi.push(`đường: ô (${a}, ${b}) → (${c}, ${d}) không cùng hàng, không cùng cột`); continue }
      for (let i = Math.min(a, c); i <= Math.max(a, c); i++) for (let j = Math.min(b, d); j <= Math.max(b, d); j++) oDuong.set(khoa(i, j), h)
    }
  }
  // hồ chữ nhật từ ô (a, b) tới ô (c, d): vòng ngoài là bờ, trong là mặt nước. bo = 'co' | 'cat' | 'da'; sen = phần ô có lá sen (0…1)
  function ho(a, b, c, d, tuy = {}) {
    const [bo, goc] = HO_BO[tuy.bo || 'co'], sen = tuy.sen ?? 0.15
    for (let i = a; i <= c; i++) for (let j = b; j <= d; j++) {
      const T = i === a, P = i === c, X = j === b, D = j === d
      if ((T || P) && (X || D)) datO(goc, i, j, T && X ? 0 : P && X ? 3 : P && D ? 2 : 1)
      else if (X) datO(bo, i, j, 0); else if (D) datO(bo, i, j, 2); else if (T) datO(bo, i, j, 1); else if (P) datO(bo, i, j, 3)
      else datO(R() < sen ? 'nuoc-sen' : 'nuoc-mat', i, j, 0)
    }
  }
  // chỗ cao: sàn phẳng cao y (cau: true = chui qua bên dưới được, như cầu vượt) và dốc (phiaCao = phía cao của hộp: 'T' | 'P' | 'D' | 'X')
  const themSan = (x0, x1, z0, z1, y, tuy = {}) => { san.push({ x0, x1, z0, z1, y, cau: !!tuy.cau }) }
  function themDoc(x0, x1, z0, z1, yThap, yCao, phiaCao, tuy = {}) {
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2
    const dau = { T: [x0, cz], P: [x1, cz], D: [cx, z1], X: [cx, z0] }
    san.push({ x0, x1, z0, z1, tu: dau[DOI[phiaCao]], den: dau[phiaCao], y0: yThap, y1: yCao, cau: !!tuy.cau })
  }
  // địa hình suy từ chính ô đất: phía nước (`nuoc`), phía cao (`cao`), phía nối (`noi`) khai dạng chữ T P D X như kho/dat.js
  function diaHinhO(mon, k, cx, cz) {
    const ry = k * Math.PI / 2, Hh = (r) => xoayHop(r, ry, 1, cx, cz)
    const n = typeof mon.nuoc === 'string' ? mon.nuoc : '', c = typeof mon.cao === 'string' ? mon.cao : '', noi = typeof mon.noi === 'string' ? mon.noi : ''
    for (const p of typeof mon.vuc === 'string' ? mon.vuc : '') nuoc.push(Hh(NUA[p])) // mép vực: phía vực không đi được
    if (typeof mon.ruong === 'string') { // ruộng: không lội, không rải cây; ô có bờ đi được (noi) thì chừa dải bờ rộng 2,4 ở giữa
      if (mon.ruong.length === 4) nuoc.push(Hh([-H2, H2, -H2, H2]))
      else for (const p of mon.ruong) { const r = [...NUA[p]]; if (noi) { if (p === 'T') r[1] = -1.2; if (p === 'P') r[0] = 1.2; if (p === 'D') r[2] = 1.2; if (p === 'X') r[3] = -1.2 } nuoc.push(Hh(r)) }
    }
    if (n) {
      if (mon.suoi) { // suối hẹp chảy qua giữa ô: chỉ chặn dải nước rộng `suoi`
        const w = mon.suoi / 2; nuoc.push(Hh([-w, w, -w, w]))
        for (const p of n) nuoc.push(Hh(p === 'T' ? [-H2, -w, -w, w] : p === 'P' ? [w, H2, -w, w] : p === 'D' ? [-w, w, w, H2] : [-w, w, -H2, -w]))
      } else if (n.length === 4) nuoc.push(Hh([-H2, H2, -H2, H2]))
      else if (n.length === 2 && mon.goc === 'lom') nuoc.push(Hh([n.includes('T') ? -H2 : 0, n.includes('T') ? 0 : H2, n.includes('X') ? -H2 : 0, n.includes('X') ? 0 : H2]))
      else for (const p of n) nuoc.push(Hh(NUA[p]))
      if (noi || mon.matSan != null) { // cầu, bến, sàn cầu tàu: đi được trên mặt nước
        const y = mon.matSan ?? 0.3; let ds
        if (!noi) ds = [[-H2, H2, -H2, H2]]
        else if (noi.length === 2) ds = [noi.includes('T') ? [-H2, H2, -1.2, 1.2] : [-1.2, 1.2, -H2, H2]]
        else { // bến: ván từ phía nối (đất) nhô ra nước; khai theo bến chuẩn nối ở X rồi quay sang phía nối thật
          const kk = (PHIA.indexOf(noi[0]) + 1) & 3
          ds = (mon.ma === 'nuoc-ben-da' ? [[-1.3, 1.3, -1.3, 2.95]] : [[-1.2, 1.2, -1.3, 2.95], [-2.1, 2.1, 1.5, 2.95]]).map((r) => { const h = xoayHop(r, kk * Math.PI / 2, 1, 0, 0); return [h.x0, h.x1, h.z0, h.z1] })
        }
        for (const r of ds) { const h = Hh(r); loiDi.push(h); san.push({ ...h, y, cau: true }) }
      }
    }
    if (c) {
      const yCao = mon.matCau ?? 1
      if (c.length === 4) san.push({ ...Hh([-H2, H2, -H2, H2]), y: yCao, cau: false })
      else if (noi.includes(c) && noi.includes(DOI[c])) { // bậc thang, dốc: thấp ở phía đối diện, cao ở phía `cao`
        const a = xoayDiem(...TAM_PHIA[DOI[c]], ry), b = xoayDiem(...TAM_PHIA[c], ry)
        san.push({ ...Hh([-H2, H2, -H2, H2]), tu: [cx + a[0], cz + a[1]], den: [cx + b[0], cz + b[1]], y0: 0, y1: yCao, cau: false })
      } else for (const p of c) san.push({ ...Hh(NUA[p]), y: yCao, cau: false })
    }
  }

  // ── người đứng trong khu (tĩnh, gộp chung lưới). bo = mã bộ mẫu ('nghe-bac-si' hoặc 'bo-mau-nghe-bac-si') | bộ tự ghép | null (ngẫu nhiên) ──
  // tuy: ten (hiện thẻ tên + điểm "Chào …") · loi (câu trong thẻ) · cam (đồ cầm tay; mặc định theo bộ mẫu) · y · chan: false · lam
  //      dang: 'ngoi' (ngồi: hông ở độ cao y, hai chân duỗi ra trước — đặt y = độ cao mặt ghế) · chao: true (người đứng cao từ 0,6 vẫn có điểm "Chào …")
  function nguoi(bo, x, z, huong = 0, tuy = {}) {
    let b = bo, camTay = tuy.cam ?? null
    if (typeof bo === 'string') {
      const m = BO_MAU.find((v) => v.ma === bo || v.ma === 'bo-mau-' + bo)
      if (!m) { loi.push(`không có bộ mẫu "${bo}"`); b = BO_MAC_DINH } else { b = m.bo; if (tuy.cam === undefined) camTay = m.cam }
    } else if (!bo) b = boNgauNhien(rng(seed * 77 + ++so))
    let g; try { const Q = []; dungNguoi(Q, b, 0, 0, undefined, camTay, tuy.dang); g = chuanHinh(gop(Q)) } catch (e) { loi.push(`người ${tuy.ten || ''}: ${e.message}`); return null }
    const y = tuy.y || 0
    if (huong) g.rotateY(huong); g.translate(x, y, z); vao(g, x, z, 'nhan-vat'); stat.nguoi++
    if (tuy.chan !== false && y < 0.6) chan.push({ x0: x - 0.3, x1: x + 0.3, z0: z - 0.3, z1: z + 0.3 })
    if (tuy.ten) {
      bien.push({ x, y: y + 2.3, z, w: 1.6, d1: tuy.ten, kieu: 'ten' })
      if (y < 0.6 || tuy.chao) themDiem(x, z, 'Chào ' + tuy.ten, tuy.lam || { tieuDe: tuy.ten, noiDung: tuy.loi || 'Xin chào! Bản thử: người trong phố mới đứng yên một chỗ.' }, 2.3, true)
    }
    return { x, z, y }
  }
  // biển chữ đứng: d1 dòng to, d2 dòng nhỏ; bac = 'go' | 'dong' | 'bac' | 'vang' (màu khung); cot: false thì không vẽ cột
  function themBien(x, y, z, w, d1, d2 = '', bac = 'go', cot = true) {
    bien.push({ x, y, z, w, d1, d2, bac })
    if (cot) { const P = []; CYL(P, 0.07, 0.07, y - 0.3, x, (y - 0.3) / 2, z, '#6b4a2b', 5); vao(chuanHinh(gop(P)), x, z) }
  }
  // rải ngẫu nhiên n món trong vùng [x0, x1, z0, z1]; tự tránh đường, nước, chỗ cao, vật cản, điểm bấm, vùng cấm (K.cam)
  // tuy: s: [nhỏ nhất, lớn nhất] · cach (khoảng tránh vật cản, mặc định 1,2) · xoay: false (không xoay ngẫu nhiên) · chan: false
  const rac = (ds, n, vung, tuy = {}) => { racCho.push({ ds: Array.isArray(ds) ? ds : [ds], n, vung, tuy }) }

  const K = {
    O, R, pick, giua, gioiHan, loi,
    dat, o: datO, lat, duong, ho, rac, nguoi, bien: themBien, san: themSan, doc: themDoc,
    chan: (x0, x1, z0, z1) => { chan.push({ x0, x1, z0, z1 }) },
    nuoc: (x0, x1, z0, z1) => { nuoc.push({ x0, x1, z0, z1 }) },
    loiDi: (x0, x1, z0, z1) => { loiDi.push({ x0, x1, z0, z1 }) },
    cam: (x0, x1, z0, z1) => { cam.push({ x0, x1, z0, z1 }) },
    diem: (x, z, nhan, lam, r) => themDiem(x, z, nhan, lam, r),
    // cổng: điểm bấm đưa em sang khu khác (toi = mã khu) hoặc về phố lớp (toi = 'pho'). Hình cổng thì tự đặt bằng K.dat.
    cong: (x, z, toi, nhan, r = 3) => (toi === 'pho' && (coCongVe = true), themDiem)(x, z, nhan || (toi === 'pho' ? 'Về phố lớp' : 'Sang khu khác'), { toi }, r),
    hinh: (ve, x = 0, z = 0) => { const P = []; ve(P); const g = chuanHinh(gop(P)); if (g) vao(g, x, z) }, // hình tự vẽ bằng hàm của kho/loi.js — chỉ cho nền, vạch, mảng màu
    // mảng màu phẳng (biển, cát, sông chạy ra ngoài khu…): nằm ngay trên tấm nền ngoài khu, dưới mặt ô đất
    nen: (x0, x1, z0, z1, mau, yy = -0.2) => { const P = []; BOX(P, x1 - x0, 0.02, z1 - z0, (x0 + x1) / 2, yy, (z0 + z1) / 2, mau); vao(chuanHinh(gop(P)), (x0 + x1) / 2, (z0 + z1) / 2) },
    mon: (ma) => MON.get(ma) || null, kho: MOD,
  }
  try { await moTa.dung(K) } catch (e) { loi.push('dung(): ' + (e.stack || e.message).split('\n').slice(0, 2).join(' ← ')) }

  // 1. đường tự nối: chọn ô và góc xoay theo các ô đường bên cạnh
  for (const [key, h] of oDuong) {
    const [i, j] = key.split(',').map(Number); if (ngoai(i, j)) continue
    const san0 = oDat.get(key), mon0 = san0 && MON.get(san0.ma)
    if (mon0 && (typeof mon0.cao === 'string' || (typeof mon0.nuoc === 'string' && typeof mon0.noi === 'string'))) continue // bậc, dốc, cầu, bến đặt sẵn: giữ
    const coNoi = (a, b, phia) => { // ô (a, b) có nối về phía `phia` của nó không
      const kk = khoa(a, b); if (oDuong.has(kk) || noiThem.has(kk)) return true
      const t = oDat.get(kk), m = t && MON.get(t.ma); return !!(m && typeof m.noi === 'string' && xoayPhia(m.noi, t.k).includes(phia))
    }
    const can = chuan((coNoi(i - 1, j, 'P') ? 'T' : '') + (coNoi(i + 1, j, 'T') ? 'P' : '') + (coNoi(i, j + 1, 'X') ? 'D' : '') + (coNoi(i, j - 1, 'D') ? 'X' : ''))
    let chon = null
    for (const ma of h) { const m = MON.get(ma); if (!m || typeof m.noi !== 'string') continue; for (let k = 0; k < 4 && !chon; k++) if (xoayPhia(m.noi, k) === can) chon = { ma, k }; if (chon) break }
    oDat.set(key, chon || { ma: h[0], k: 0 })
  }
  // 2. lát ô: ô nào chưa đặt thì lấy nền của khu
  const nen = moTa.nen === undefined ? 'dat-co' : moTa.nen, duongO = new Set() // nen: null ⇒ không lát nền (phố lớp tự có nền)
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
    let t = oDat.get(khoa(i, j))
    if (!t) { const v = typeof nen === 'function' ? nen(i, j, R) : Array.isArray(nen) ? pick(nen) : nen; if (!v) continue; t = Array.isArray(v) ? { ma: v[0], k: v[1] || 0 } : { ma: v, k: 0 } }
    const mon = tim(t.ma); if (!mon) continue
    let g; try { g = hinh(mon) } catch (e) { loi.push(`${mon.ma}: ${e.message}`); continue }
    if (!g) continue
    if (t.k) g.rotateY(t.k * Math.PI / 2); g.translate(i * O, 0, j * O); vao(g, i * O, j * O, MANG.get(mon)); stat.o++
    if (typeof mon.noi === 'string' || typeof mon.nuoc === 'string' || typeof mon.cao === 'string' || typeof mon.ruong === 'string' || typeof mon.vuc === 'string') { duongO.add(khoa(i, j)); diaHinhO(mon, t.k, i * O, j * O) }
  }
  // 3. rải
  for (const q of racCho) {
    const [x0, x1, z0, z1] = q.vung, cach = q.tuy.cach ?? 1.2, s = q.tuy.s || [0.85, 1.2]
    let dem = 0
    for (let t = 0; t < q.n * 14 && dem < q.n; t++) {
      const x = giua(x0, x1), z = giua(z0, z1)
      if (x < gioiHan.x0 + 0.8 || x > gioiHan.x1 - 0.8 || z < gioiHan.z0 + 0.8 || z > gioiHan.z1 - 0.8) continue
      if (duongO.has(khoa(Math.round(x / O), Math.round(z / O)))) continue
      if (cam.some((r) => trong(r, x, z)) || nuoc.some((r) => trong(r, x, z)) || loiDi.some((r) => trong(r, x, z))) continue
      if (chan.some((r) => x > r.x0 - cach && x < r.x1 + cach && z > r.z0 - cach && z < r.z1 + cach)) continue
      if (diem.some((d) => Math.hypot(d.x - x, d.z - z) < 2.2)) continue
      if (dat(pick(q.ds), x, z, q.tuy.xoay === false ? 0 : R() * Math.PI * 2, { s: giua(s[0], s[1]), chan: q.tuy.chan, diem: false })) dem++
    }
  }
  // 4. nền ngoài khu (một tấm lớn nằm dưới mặt ô)
  if (moTa.ngoai !== false) { const P = []; BOX(P, 900, 0.2, 900, 0, -0.32, 0, moTa.mauNgoai || '#a8dd8c'); cum.set('ngoai', [chuanHinh(gop(P))]) }
  // 5. gộp từng cụm thành một lưới
  const vatLieu = ctx.vatLieu || new THREE.MeshLambertMaterial({ vertexColors: true }), luoi = []
  for (const [, ds] of cum) {
    const g = mergeGeometries(ds, false); for (const p of ds) p.dispose()
    if (!g) { loi.push('không gộp được một cụm hình (thuộc tính đỉnh không khớp)'); continue }
    const m = new THREE.Mesh(g, vatLieu); m.castShadow = !NHE; m.receiveShadow = !NHE; luoi.push(m)
  }
  // phần quay của món: mỗi phần một lưới riêng đặt tại tâm quay; phố xoay `luoi.rotation[truc]` mỗi khung hình
  const dongVat = dong.map((d) => {
    const [a, b] = xoayDiem((d.q.x || 0) * d.s, (d.q.z || 0) * d.s, d.ry), nhom = new THREE.Group(), m = new THREE.Mesh(d.g, vatLieu)
    nhom.position.set(d.x + a, (d.q.y || 0) * d.s + d.y, d.z + b); nhom.rotation.y = d.ry; nhom.scale.setScalar(d.s); m.castShadow = !NHE; nhom.add(m)
    return { nhom, luoi: m, truc: d.q.truc || 'y', kieu: d.q.kieu || 'tron', bien: d.q.bien ?? 0.6 }
  })
  stat.luoi = luoi.length + dongVat.length
  if (stat.tam > TRAN_TAM_GIAC) loi.push(`khu có ${stat.tam} tam giác, quá trần ${TRAN_TAM_GIAC}`)
  const v = moTa.vao || { x: 0, z: gioiHan.z1 - 4, huong: Math.PI }
  if (!coCongVe && moTa.ngoai !== false) themDiem(v.x, v.z, 'Về phố lớp', { toi: 'pho' }, 2.6) // khu nào cũng phải có đường về: khu không tự đặt cổng thì chỗ vào là chỗ về
  stat.diemKet = diem.filter((d) => !d.cuaNguoi && !coChoDung(d)).map((d) => d.nhan) // điểm bấm mà em không đứng được vào tầm bấm (bị vật cản bọc kín)

  // quanh điểm bấm có chỗ nào đứng được trong tầm r không (thử 16 hướng × 3 khoảng)
  function coChoDung(d) { for (let a = 0; a < 16; a++) for (const k of [0, 0.5, 0.75, 0.95]) { const x = d.x + Math.cos(a * Math.PI / 8) * d.r * k, z = d.z + Math.sin(a * Math.PI / 8) * d.r * k; if (!chan.some((r) => x > r.x0 - 0.4 && x < r.x1 + 0.4 && z > r.z0 - 0.4 && z < r.z1 + 0.4)) return true } return false }
  const caoCua = (s, x, z) => {
    if (!s.tu) return s.y
    const dx = s.den[0] - s.tu[0], dz = s.den[1] - s.tu[1], t = Math.max(0, Math.min(1, ((x - s.tu[0]) * dx + (z - s.tu[1]) * dz) / (dx * dx + dz * dz)))
    return s.y0 + (s.y1 - s.y0) * t
  }
  // độ cao em đứng được tại (x, z) khi đang ở độ cao y: mặt cao nhất không quá một bước chân so với chỗ đang đứng
  function caoTai(x, z, y = 0) { let tot = 0; for (const s of san) if (trong(s, x, z)) { const c = caoCua(s, x, z); if (c <= y + BUOC && c > tot) tot = c } return tot }
  function biChan(x, z, y = 0, m = 0.4) {
    if (x < gioiHan.x0 + 0.4 || x > gioiHan.x1 - 0.4 || z < gioiHan.z0 + 0.4 || z > gioiHan.z1 - 0.4) return true
    const trenLoi = loiDi.some((r) => trong(r, x, z)), mm = trenLoi ? 0 : m // đang trên cầu / ván hẹp thì không nới hộp cản (cọc, lan can của chính cây cầu)
    if (y < 2 && !qua.some((r) => y < r.cao && trong(r, x, z))) for (const r of chan) if (x > r.x0 - mm && x < r.x1 + mm && z > r.z0 - mm && z < r.z1 + mm) return true
    if (!trenLoi && nuoc.some((r) => x >= r.x0 && x < r.x1 && z >= r.z0 && z < r.z1)) return true // nửa mở: đứng đúng đường nối hai ô nước vẫn bị chặn
    if (y - caoTai(x, z, y) > BUOC) return true                                                  // mép vực: không nhảy xuống
    for (const s of san) if (!s.cau && trong(s, x, z) && caoCua(s, x, z) > y + BUOC) return true // vách: không đi xuyên
    return false
  }
  const troi = (MOD.dat?.BO_TROI || []).find((b) => b.ma === (moTa.troi || 'troi-trua')) || null
  if (moTa.troi && !troi) loi.push(`không có bộ trời "${moTa.troi}"`)
  return {
    ma: moTa.ma, ten: moTa.ten || moTa.ma, phu: moTa.phu || '', luoi, bien: luoiBien(bien, ctx.uYaw || { value: 0 }), soBien: bien.length,
    chan, nuoc, loiDi, san, diem, gioiHan, vao: v, troi, stat, biChan, caoTai, dong: dongVat,
    huy() { for (const m of luoi) m.geometry.dispose(); for (const d of dongVat) d.luoi.geometry.dispose(); if (this.bien) { this.bien.geometry.dispose(); this.bien.material.map.dispose(); this.bien.material.dispose() } },
  }
}
