// ĐỒ HỌA CỦA "LÀNG BK, BẢN ĐẸP" (02/01/2027). main.js chỉ gọi vào đây khi mở bằng ?dep=1 hoặc trang có <html data-dep="1">;
// không có cờ đó thì phố cũ chạy y như trước. Cách chơi, đường đi, khu chung vẫn là của main.js; file này chỉ lo HÌNH.
//   Đẹp : nhà và cây dựng bằng Blender (design/gac-mam), gần thì bản nhiều chi tiết, xa thì bản nhẹ · khối của kho được bo cạnh (min.js) ·
//         cỏ, đường, mặt nước vẽ bằng shader · bóng đổ mềm, bóng khuất, màu ấm.
//   Nhẹ : cùng bố cục, chỉ dùng bản nhẹ của nhà và cây, không bóng, không bo cạnh.
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { rng, LAM_MIN } from '../kho/loi.js'
import { lamMin, tronDau } from './min.js'

const C = (h) => new THREE.Color(h)
const TEN = ['House_GacMam', 'House_Tret', 'House_HaiTang', 'House_Tron', 'Plot_Grass', 'Tree_Orange', 'Tree_Banana', 'Bush_Round', 'Flowers_Daisy', 'Grass_Tuft', 'Strawberry_02_Leaf', 'Strawberry_03_Bloom', 'Strawberry_04_Ripe',
  'Bed_Wood', 'FlowerBox_Hanging', 'Pot_Sprout', 'Fence_Segment', 'Fence_Post', 'Mailbox', 'PathStone', 'Trellis', 'Table', 'WateringCan', 'Lamp']
export const MAI_DEP = ['#7fb52f', '#d8694a', '#4f97c9', '#e2a93a', '#9b6fbe', '#3fa596', '#dd7f97', '#5a74b4', '#b65a3e']
const CUA_DEP = ['#95d88f', '#8fd0e8', '#f7d27a', '#f4a9a0', '#b9a5ea', '#8fdcc8']
const TUONG_DEP = ['#ffebc5', '#fff3e0', '#fde0cf', '#e6f0e0', '#e4eef6', '#fbe3a8']
// mái, cánh cửa, tường nhận màu riêng theo từng nhà: nhận ra phần đó bằng tỉ lệ màu gốc nướng ở đỉnh
const GOC_MAU = [C('#89BF32'), C('#95D88F'), C('#FFEBC5')]
function danhDau(g, co) {
  const c = g.attributes.color, n = c.count, a = new Float32Array(n)
  if (co) for (let i = 0; i < n; i++) { // chỉ nhà và hòm thư: lá cây có dải màu đi ngang đúng tỉ lệ của mái
    const r = c.getX(i), gg = c.getY(i), b = c.getZ(i)
    for (let k = 0; k < 3; k++) { const o = GOC_MAU[k]; if (Math.abs(r * o.g - gg * o.r) < 0.008 * gg && Math.abs(b * o.g - gg * o.b) < 0.006 * gg) a[i] = k + 1 }
  }
  g.setAttribute('aPhan', new THREE.BufferAttribute(a, 1)); return g
}
const nhuomLa = (g, mau) => { // đổi mọi phần xanh lá của một cây sang màu khác, giữ đậm nhạt
  g = g.clone(); const c = g.attributes.color, m = C(mau)
  for (let i = 0; i < c.count; i++) { const r = c.getX(i), gg = c.getY(i), b = c.getZ(i); if (gg > r * 1.15 && gg > b * 1.5) { const s = Math.min(1.15, 0.45 + gg); c.setXYZ(i, m.r * s, m.g * s, m.b * s) } }
  return g
}
const lat = (g) => { // bản soi gương qua trục x (đảo chiều tam giác để mặt vẫn hướng ra ngoài)
  g = g.clone(); const p = g.attributes.position, n = g.attributes.normal, ix = g.index.array
  for (let i = 0; i < p.count; i++) { p.setX(i, -p.getX(i)); n.setX(i, -n.getX(i)) }
  for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t }
  return g
}
async function taiHinh(ban) {
  const L = new GLTFLoader(), H = {}
  await Promise.all(TEN.map(async (t) => {
    const s = (await L.loadAsync(new URL(`./${ban}/${t}.glb`, import.meta.url).href)).scene; s.updateMatrixWorld(true)
    const gom = (loc) => {
      const P = []
      s.traverse((o) => {
        if (!o.isMesh || !loc(o)) return
        const g = new THREE.BufferGeometry(), c0 = o.geometry.attributes.color, n = o.geometry.attributes.position.count, c = new Float32Array(n * 3), sang = /Bulb/.test(o.material.name) ? 2.2 : 1
        const p = new Float32Array(n * 3), q = new Float32Array(n * 3), p0 = o.geometry.attributes.position, q0 = o.geometry.attributes.normal
        for (let i = 0; i < n; i++) { c.set([c0.getX(i) * sang, c0.getY(i) * sang, c0.getZ(i) * sang], i * 3); p.set([p0.getX(i), p0.getY(i), p0.getZ(i)], i * 3); q.set([q0.getX(i), q0.getY(i), q0.getZ(i)], i * 3) }
        g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(q, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3))
        g.setIndex(new THREE.BufferAttribute(new Uint32Array(o.geometry.index.array), 1)); g.applyMatrix4(o.matrixWorld); P.push(g)
      })
      return danhDau(mergeGeometries(P, false), /^House|^Mailbox/.test(t))
    }
    H[t] = gom(() => true)
    if (t === 'Tree_Orange') H.Tree_Xanh = gom((o) => !(/Fruit/.test(o.name) || /Fruit/.test(o.parent?.name || '')))
  }))
  { const c = H.Plot_Grass.attributes.color; for (let i = 0; i < c.count; i++) if (c.getY(i) > c.getX(i) * 1.15) c.setXYZ(i, c.getX(i) * 0.84, c.getY(i) * 0.86, c.getZ(i) * 1.25) } // cỏ trong vườn hạ xuống cho liền màu với cỏ ngoài
  H.Tree_Hoa = nhuomLa(H.Tree_Xanh, '#ffa9c4'); H.Tree_Thu = nhuomLa(H.Tree_Xanh, '#f6b443')
  for (const t of TEN) if (t.startsWith('House_')) H[t + '_G'] = lat(H[t])
  return H
}
// một vật liệu cho mọi hình Blender; iMai / iCua / iTuong = màu riêng của từng bản đặt
function vatLieuNha(NHE) {
  const m = NHE ? new THREE.MeshLambertMaterial({ vertexColors: true }) : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, metalness: 0 })
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = 'attribute float aPhan; attribute vec3 iMai; attribute vec3 iCua; attribute vec3 iTuong;\n' + sh.vertexShader.replace('#include <color_vertex>',
      '#include <color_vertex>\n vColor.rgb *= aPhan > 2.5 ? iTuong : aPhan > 1.5 ? iCua : aPhan > 0.5 ? iMai : vec3(1.0);')
  }
  return m
}

export async function taoDep({ NHE, scene, renderer, sun, hemi, R }) {
  const [gan, xa] = await Promise.all([NHE ? null : taiHinh('nha'), taiHinh('pho')])
  if (!NHE) LAM_MIN.f = lamMin
  const vl = vatLieuNha(NHE), dat = new Map() // tên hình → [{ m, x, z, mau }]
  const nhom = new THREE.Group(); scene.add(nhom)
  const Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), S = new THREE.Vector3(), G1 = new THREE.Vector3(1, 1, 1)
  const MAU0 = [G1, G1, G1]
  const dAt = (ten, x, y, z, ry = 0, s = 1, mau = MAU0) => {
    if (!dat.has(ten)) dat.set(ten, [])
    dat.get(ten).push({ m: new THREE.Matrix4().compose(V.set(x, y, z), Q.setFromAxisAngle(Y, ry), S.set(s, s, s)), x, z, mau })
  }
  const tiLe = (hex, k) => { const a = C(hex), b = GOC_MAU[k]; return new THREE.Vector3(a.r / b.r, a.g / b.g, a.b / b.b) }

  // ── một lô nhà: mảnh vườn 10 × 10 có rào, cổng trước, nhà, cây, luống. Trả về chỗ cổng để main.js đặt điểm bấm.
  const KIEU = ['House_GacMam', 'House_Tret', 'House_HaiTang', 'House_Tron'], CONG = [1.27, 1.2, -0.8, 0]
  const CAO = 0.26, thuTu = [1, 2, 0, 3, 2, 0, 1, 3, 1, 2, 3, 1, 2, 0, 3, 1, 2, 3, 0, 1, 2, 3, 1, 0, 2, 1, 3, 2, 0, 1]
  function lo(o, laToi) {
    const r = rng(500 + o.i * 13), chon = (a) => a[Math.floor(r() * a.length)]
    const k = laToi ? 0 : thuTu[o.i % thuTu.length], g = !laToi && r() < 0.5 ? -1 : 1
    const mai = laToi ? MAI_DEP[0] : MAI_DEP[(o.i * 4 + Math.floor(o.i / 10)) % MAI_DEP.length]
    const mau = [tiLe(mai, 0), tiLe(laToi ? CUA_DEP[0] : chon(CUA_DEP), 1), tiLe(laToi ? TUONG_DEP[0] : chon(TUONG_DEP), 2)]
    const x0 = o.x, z0 = o.lan - 8.2, D = (t, x, z, ry = 0, s = 1, y = 0) => dAt(t, x0 + x * g, CAO + y, z0 + z, ry * g, s, mau)
    dAt('Plot_Grass', x0, CAO, z0, 0, 1)
    dAt(KIEU[k] + (g < 0 ? '_G' : ''), x0, CAO, z0 - 1.3, 0, 1, mau)
    const cx = CONG[k], gl = cx - 0.875, gr = cx + 0.875
    for (let x = -4.8, n = Math.round((gl + 4.8) / 0.649), d = (gl + 4.8) / n, i = 0; i < n; i++) D('Fence_Segment', x + d * (i + 0.5), 4.8)
    for (let n = Math.round((4.8 - gr) / 0.649), d = (4.8 - gr) / n, i = 0; i < n; i++) D('Fence_Segment', gr + d * (i + 0.5), 4.8)
    for (const s of [-1, 1]) { for (let i = 0; i < 15; i++) D('Fence_Segment', s * 4.8, 4.8 - 9.6 * (i + 0.5) / 15, Math.PI / 2); for (const z of [-4.8, 4.8]) D('Fence_Post', s * 4.8, z) }
    for (const x of [gl, gr]) D('Fence_Post', x, 4.8)
    for (const z of k === 0 ? [4.3, 4.72] : k === 1 ? [3.0, 3.55, 4.12, 4.7] : k === 2 ? [2.1, 2.75, 3.4, 4.05, 4.7] : [2.5, 3.05, 3.6, 4.15, 4.7]) D('PathStone', cx + (r() - 0.5) * 0.12, z, r() < 0.5 ? Math.PI : 0)
    if (k === 0) { // Gác Mầm giữ đúng đồ đạc của bản thiết kế
      D('Lamp', 0.1, 1.02, 0, 1, 4.405); D('Pot_Sprout', -0.38, 0.36, 0.35, 1, 2.195); D('FlowerBox_Hanging', -1.05, 1.66, 0, 1, 3.02)
      D('Table', -1.04, 0.8); D('Pot_Sprout', -1.12, 0.86, -0.17, 1, 0.78); D('WateringCan', -0.42, 1.46, -0.42)
    } else { D('Pot_Sprout', cx + (cx > 0 ? -0.95 : 0.95), k === 1 ? 1.45 : k === 2 ? 1.35 : 2.3, r() * 3, 1.05, k === 1 ? 0.36 : 0); D('WateringCan', cx + (cx > 0 ? -1.6 : 1.7), k === 1 ? 2.75 : 2.4, r() * 6) }
    D('Mailbox', cx < 0.5 ? cx + 1.35 : cx - 1.3, 4.45)
    const tx = cx < 0 ? 1 : -1 // bên rộng hơn của sân trước
    const cay = k === 0 ? 'Tree_Orange' : chon(['Tree_Orange', 'Tree_Xanh', 'Tree_Hoa', 'Tree_Orange', 'Tree_Thu'])
    D(cay, tx * 3.5, 2.3, r() * 6, 0.95 + r() * 0.15); D(k === 0 ? 'Tree_Banana' : chon(['Tree_Banana', 'Tree_Xanh', 'Tree_Hoa']), tx * (k === 3 ? 3.85 : 3.6), k === 0 ? -1.1 : -3.2, r() * 6, 0.95)
    const bx = -tx * 3.55, luong = chon(['Strawberry_04_Ripe', 'Strawberry_03_Bloom', 'Strawberry_02_Leaf', 'Strawberry_04_Ripe'])
    if (k === 0 || r() < 0.62) { for (const z of [3.05, 0.95]) { D('Bed_Wood', bx, z); D(luong, bx, z, r() * 6, 1, 0.195) } if (r() < 0.6 || k === 0) D('Trellis', bx, -0.35) }
    else { D('Bush_Round', bx, 3.2, r() * 6, 1.05); for (let i = 0; i < 7; i++) D('Flowers_Daisy', bx + (r() - 0.5) * 1.7, 0.4 + r() * 2.2, r() * 6, 0.85 + r() * 0.4) }
    for (const [x, z, s] of [[-tx * 3.8, -1.9, 0.95], [-tx * 3.6, -3.9, 1.12], [0.35, -4.2, 0.98], [tx * 3.0, 4.1, 0.9]]) if (Math.abs(x * 1 - cx) > 1.3 || z < 0) D('Bush_Round', x, z, r() * 6, s)
    for (const [x, z] of [[-4.2, 3.9], [4.25, 4.15], [-2.4, 3.6], [2.5, 3.7], [-4.25, 0.3], [4.25, -0.9], [-2, -4.2], [2.2, -4.25]]) if (Math.abs(x - cx) > 1.1 || z < 0) D('Flowers_Daisy', x, z, r() * 6, 0.9 + r() * 0.3)
    for (let i = 0; i < 8; i++) D('Grass_Tuft', (r() < 0.5 ? -1 : 1) * (3 + r() * 1.5), -4.3 + r() * 8.6, r() * 6, 0.8 + r() * 0.3)
    return { mai, kieu: ['Gác Mầm', 'nhà trệt', 'nhà hai tầng', 'nhà mái nấm'][k], cong: x0 + cx * g, ten: ['Gác Mầm', 'Hiên Nắng', 'Ban Công Hoa', 'Nhà Nấm'][k] }
  }
  // dải đất sau lô và lô trống: cây, bụi, hoa rải tự nhiên
  function rai(x0, x1, z0, z1, n, seed) {
    const r = rng(seed)
    for (let i = 0; i < n; i++) {
      const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0), t = r()
      if (t < 0.16) dAt(['Tree_Xanh', 'Tree_Xanh', 'Tree_Hoa', 'Tree_Orange'][Math.floor(r() * 4)], x, 0, z, r() * 6, 1 + r() * 0.35)
      else if (t < 0.36) dAt('Bush_Round', x, 0, z, r() * 6, 0.9 + r() * 0.6)
      else if (t < 0.66) dAt('Flowers_Daisy', x, 0, z, r() * 6, 0.9 + r() * 0.5)
      else dAt('Grass_Tuft', x, 0, z, r() * 6, 0.9 + r() * 0.6)
    }
  }
  const cayRung = (x, z, s) => { const t = R(); dAt(t < 0.68 ? 'Tree_Xanh' : t < 0.82 ? 'Tree_Hoa' : t < 0.92 ? 'Tree_Orange' : 'Tree_Thu', x, -0.02, z, R() * 6, s * 1.25) }

  // ── nền: cỏ, đường, cát, hồ, tính theo khoảng cách tới từng hình nên phóng to vẫn nét
  const uT = { value: 0 }
  function nen({ duong, ho }) { // duong: [x0, x1, z0, z1, bo góc]
    const m = NHE ? new THREE.MeshLambertMaterial() : new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0 })
    const ds = duong.map((d) => new THREE.Vector4((d[0] + d[1]) / 2, (d[2] + d[3]) / 2, (d[1] - d[0]) / 2, (d[3] - d[2]) / 2)), bo = duong.map((d) => d[4] ?? 1.2)
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, { uD: { value: ds }, uB: { value: bo }, uT, uHo: { value: new THREE.Vector4((ho.x0 + ho.x1) / 2, (ho.z0 + ho.z1) / 2, (ho.x1 - ho.x0) / 2, (ho.z1 - ho.z0) / 2) } })
      sh.vertexShader = 'varying vec3 vW;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vW = (modelMatrix * vec4(position, 1.0)).xyz;')
      sh.fragmentShader = `varying vec3 vW; uniform vec4 uD[${ds.length}]; uniform float uB[${ds.length}]; uniform vec4 uHo; uniform float uT; float gNuoc = 0.0;
        float h1(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        float nz(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
        float hop(vec2 p, vec4 b, float r) { vec2 q = abs(p - b.xy) - b.zw + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
        vec3 s2l(float r, float g, float b) { return pow(vec3(r, g, b) / 255.0, vec3(2.2)); }\n` +
        sh.fragmentShader.replace('#include <color_fragment>', `
        vec2 P = vW.xz; float t1 = nz(P * 0.09), t2 = nz(P * 0.45 + 7.0), t3 = nz(P * 2.1 + 3.0);
        vec3 co = mix(s2l(130., 181., 62.), s2l(160., 206., 82.), smoothstep(0.2, 0.8, t1 * 0.55 + t2 * 0.45)); co *= 0.94 + 0.10 * t3;
        float soi = nz(P * vec2(9.0, 4.0) + t2 * 3.0); co *= 1.0 - 0.16 * smoothstep(0.66, 0.9, soi);
        float d = 1e5; for (int i = 0; i < ${ds.length}; i++) d = min(d, hop(P, uD[i], uB[i]));
        float w = (nz(P * 0.8) - 0.5) * 0.42 + (nz(P * 3.3) - 0.5) * 0.14; d += w;
        vec3 dat_ = mix(s2l(232., 203., 148.), s2l(246., 224., 178.), nz(P * 0.33)); dat_ *= 0.965 + 0.06 * nz(P * 5.0);
        vec2 o = floor(P * 1.15), f = fract(P * 1.15) - 0.5 - (vec2(h1(o), h1(o + 9.1)) - 0.5) * 0.5; float vien = h1(o + 3.7);
        float da = length(f * vec2(1.0, 1.35)) - 0.10 - 0.09 * h1(o + 1.3); if (vien > 0.80) dat_ = mix(dat_, s2l(222., 190., 138.) * (1.0 + 0.16 * h1(o)), smoothstep(0.035, -0.02, da));
        co = mix(co, co * vec3(0.66, 0.74, 0.6), smoothstep(0.55, 0.0, d) * 0.55);
        dat_ = mix(dat_, s2l(252., 236., 200.), smoothstep(-0.55, -0.12, d) * 0.55);
        vec3 mau = mix(dat_, co, smoothstep(-0.03, 0.05, d));
        float hd = hop(P, uHo, 5.0) + (nz(P * 0.35 + 2.0) - 0.5) * 0.7 + (nz(P * 1.6) - 0.5) * 0.18;
        vec3 cat = mix(s2l(246., 224., 168.), s2l(255., 240., 200.), nz(P * 1.1)); cat *= 0.96 + 0.07 * nz(P * 7.0);
        mau = mix(mau, mau * vec3(0.72, 0.78, 0.66), smoothstep(2.6, 1.9, hd) * 0.5); mau = mix(mau, cat, smoothstep(1.95, 1.85, hd));
        mau = mix(mau, s2l(214., 180., 120.), smoothstep(0.55, 0.0, hd) * 0.75);
        if (hd < 0.0) { gNuoc = 1.0; float s = -hd;
          float l1 = nz(P * 0.7 + vec2(uT * 0.22, uT * 0.13)), l2 = nz(P * 1.3 - vec2(uT * 0.18, -uT * 0.11));
          vec3 nc = mix(s2l(150., 232., 226.), s2l(72., 190., 222.), smoothstep(0.0, 2.6, s)); nc = mix(nc, s2l(44., 150., 204.), smoothstep(2.4, 7.0, s + l1));
          float gon = smoothstep(0.06, 0.0, abs(l1 - l2) - 0.012); nc += gon * vec3(0.16, 0.2, 0.2) * smoothstep(0.3, 2.0, s);
          float bot = smoothstep(0.10, 0.0, abs(s - 0.34 - 0.16 * sin(uT * 0.9 + P.x * 0.25 + P.y * 0.2) - 0.1 * l2) - 0.045); nc = mix(nc, vec3(0.95, 1.0, 1.0), bot * 0.8);
          mau = mix(mau * 0.9, nc, smoothstep(0.0, 0.10, s)); }
        diffuseColor.rgb = mau;`)
      if (!NHE) sh.fragmentShader = sh.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, 0.22, gNuoc);')
    }
    const g = new THREE.Mesh(new THREE.PlaneGeometry(520, 520).rotateX(-Math.PI / 2), m); g.position.y = 0.035; g.receiveShadow = !NHE; nhom.add(g)
  }

  // ── dựng lưới: mỗi hình hai lưới (gần, xa); đổi chỗ nhìn thì chia lại. Không có máy quay nào nhìn thì không vẽ.
  const luoi = []
  function xong() {
    for (const [ten, ds] of dat) {
      const lam = (H) => {
        const g = new THREE.BufferGeometry(), h = H[ten]; for (const k in h.attributes) g.setAttribute(k, h.attributes[k]); g.setIndex(h.index)
        for (const k of ['iMai', 'iCua', 'iTuong']) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(ds.length * 3), 3))
        const m = new THREE.InstancedMesh(g, vl, ds.length); m.count = 0; m.frustumCulled = false; m.receiveShadow = !NHE
        m.castShadow = !NHE && !/^(Grass_Tuft|PathStone|Flowers_Daisy|WateringCan|Strawberry|FlowerBox|Lamp|Pot_)/.test(ten); nhom.add(m); return m
      }
      luoi.push({ ds, nho: /^(Flowers|Bush|Fence)/.test(ten),  gan: gan && ten !== 'Grass_Tuft' ? lam(gan) : null, xa: lam(xa) })
    }
    chia(0, 0, 30, 0, true)
  }
  let cu = { x: 1e9, z: 1e9, d: 0, y: 0 }
  function chia(x, z, d, yaw, ep) { // (x, z) = chỗ đang nhìn, d = máy quay xa bao nhiêu
    if (!ep && Math.hypot(x - cu.x, z - cu.z) < 2.5 && Math.abs(d - cu.d) < 3 && Math.abs(yaw - cu.y) < 0.2) return
    cu = { x, z, d, y: yaw }
    const rXa = (13 + d * 0.85) * Math.max(1, innerWidth / innerHeight / 1.5), rGan = d < 46 ? rXa : 0, lx = x - Math.sin(yaw) * d * 0.12, lz = z - Math.cos(yaw) * d * 0.12 // vừa trùm khung nhìn của máy quay chếch 50°; lùi xa thì cả phố dùng bản nhẹ
    for (const l of luoi) {
      const so = [0, 0]
      for (const o of l.ds) {
        const k = Math.hypot(o.x - lx, o.z - lz); if (k > rXa) continue
        const b = l.gan && k < rGan * (l.nho ? 0.72 : 1) ? 0 : 1, m = b ? l.xa : l.gan, n = so[b]++
        m.setMatrixAt(n, o.m); const A = m.geometry.attributes
        A.iMai.setXYZ(n, o.mau[0].x, o.mau[0].y, o.mau[0].z); A.iCua.setXYZ(n, o.mau[1].x, o.mau[1].y, o.mau[1].z); A.iTuong.setXYZ(n, o.mau[2].x, o.mau[2].y, o.mau[2].z)
      }
      for (const [m, n] of [[l.gan, so[0]], [l.xa, so[1]]]) if (m) { m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true; for (const k of ['iMai', 'iCua', 'iTuong']) m.geometry.attributes[k].needsUpdate = true }
    }
  }

  // ── ánh sáng và khâu vẽ cuối
  let may = null // bộ vẽ nhiều lượt (chỉ bản Đẹp)
  const TROI = { nen: '#cdeefa', suong: ['#d8f0f4', 95, 230], hemi: ['#f2f8ff', '#c6d68a', NHE ? 1.7 : 1.05], nang: ['#fff0d2', NHE ? 2.0 : 2.15], bong: true }
  async function khauVe(camera, an) {
    if (NHE) return
    const nap = (f) => import('three/addons/' + f)
    const [{ EffectComposer }, { RenderPass }, { GTAOPass }, { OutputPass }, { RoomEnvironment }] = await Promise.all(['postprocessing/EffectComposer.js', 'postprocessing/RenderPass.js', 'postprocessing/GTAOPass.js', 'postprocessing/OutputPass.js', 'environments/RoomEnvironment.js'].map(nap))
    renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.28
    sun.shadow.mapSize.set(4096, 4096); sun.shadow.radius = 2.5; sun.shadow.bias = -0.0002; sun.shadow.normalBias = 0.04
    const cp = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(4, 4) }))
    const ao = new GTAOPass(scene, camera, 4, 4); ao.blendIntensity = 0.85
    ao.updateGtaoMaterial({ radius: 0.9, distanceExponent: 1.4, thickness: 1.2, scale: 1.1, samples: 12, distanceFallOff: 1, screenSpaceRadius: false })
    const che = ao._overrideVisibility, mo = ao._restoreVisibility, nho = new Map() // vật trong suốt không được tạo bóng khuất
    if (che) { ao._overrideVisibility = function () { for (const o of an) { nho.set(o, o.visible); o.visible = false } che.call(this) }; ao._restoreVisibility = function () { mo.call(this); for (const o of an) o.visible = nho.get(o) } }
    ao.setGBuffer(cp.readBuffer.depthTexture) // lấy chiều sâu của lượt vẽ chính, khỏi vẽ lại cả phố thêm một lần
    cp.addPass(new RenderPass(scene, camera)); cp.addPass(ao); cp.addPass(new OutputPass())
    may = { cp, ao }
  }
  // biển và thẻ tên luôn quay mặt về máy quay: xoay ngay trong đỉnh (khâu bóng khuất vẽ lại cảnh bằng vật liệu khác nên không biết phép xoay của shader)
  const goc = new WeakMap()
  function xoayBien(m, yaw) {
    if (!m) return
    const p = m.geometry.attributes.position, c = m.geometry.attributes.aCtr
    let g = goc.get(m); if (!g) goc.set(m, g = { p: p.array.slice(), yaw: 0 })
    if (Math.abs(g.yaw - yaw) < 1e-4) return
    g.yaw = yaw; const k = Math.cos(yaw), s = Math.sin(yaw)
    for (let i = 0; i < p.count; i++) { const x = g.p[i * 3] - c.getX(i), z = g.p[i * 3 + 2] - c.getZ(i); p.setXYZ(i, c.getX(i) + x * k + z * s, g.p[i * 3 + 1], c.getZ(i) - x * s + z * k) }
    p.needsUpdate = true
  }
  const tren = new THREE.Scene() // lớp vẽ sau cùng: thẻ tên luôn đọc được, không bị bóng khuất đè lên
  const co = (w, h) => { if (may) { may.cp.setPixelRatio(renderer.getPixelRatio()); may.cp.setSize(w, h) } }
  let rong = 0
  function bongDo(d) { // khung bóng đổ nở theo độ xa của máy quay
    const s = Math.min(85, 20 + d * 0.72); if (NHE || Math.abs(s - rong) < 2) return
    rong = s; const c = sun.shadow.camera; c.left = -s; c.right = s; c.top = s; c.bottom = -s; c.updateProjectionMatrix()
  }
  // máy yếu: bỏ dần từng thứ tốn nhất, không bắt người xem tự chỉnh
  let bac = 0, cham = 0
  function tuChinh(fps, bao) {
    if (NHE || document.hidden) return
    cham = fps < 33 ? cham + 1 : 0
    if (cham < 4) return
    cham = 0; bac++
    if (bac === 1) may.ao.enabled = false
    else if (bac === 2 && renderer.getPixelRatio() > 1) { renderer.setPixelRatio(1); co(innerWidth, innerHeight) }
    else if (bac === 3) bao('Máy hơi chậm với bản Đẹp. Em bấm nút đồ họa ở góc trên để sang bản Nhẹ nhé.')
  }
  return { tronDau: NHE ? (g) => g : tronDau, nhom, lo, rai, cayRung, nen, xong, chia, khauVe, co, bongDo, tuChinh, TROI, uT, xoayBien, tren, ve: (camera) => { may.cp.render(); const a = renderer.autoClear; renderer.autoClear = false; renderer.render(tren, camera); renderer.autoClear = a }, get may() { return may } }
}
