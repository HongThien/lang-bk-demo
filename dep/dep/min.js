// LÀM MỊN khối của kho hình cho bản ĐẸP: cạnh hộp được vát bo, khối tròn được chia mịn. Không sửa món nào trong kho:
// kho/loi.js gọi hàm này đúng lúc tô màu một khối (LAM_MIN.f), lúc đó khối đã xoay / dời xong nên hàm đọc lại phép dời từ chính các đỉnh.
import * as THREE from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'

// ── hộp: 24 đỉnh (6 mặt × 4). Thu mỗi mặt vào một đoạn rồi nối các mép bằng dải chéo, góc bằng tam giác. 12 → 44 tam giác.
const B0 = new THREE.BoxGeometry(1, 1, 1), bp = B0.attributes.position, bi = B0.index.array
const GOC = [] // GOC[góc] = 3 đỉnh (mỗi mặt một đỉnh) cùng vị trí
{ const m = new Map(); for (let i = 0; i < 24; i++) { const k = [bp.getX(i), bp.getY(i), bp.getZ(i)].join(); if (!m.has(k)) m.set(k, []); m.get(k).push(i) } GOC.push(...m.values()) }
const mat = (i) => i >> 2
// đỉnh kề trong cùng mặt: PlaneGeometry 2×2 xếp 0 1 / 2 3 ⇒ kề của 0 là 1, 2; của 1 là 0, 3…
const KE = (i) => { const b = i & ~3, k = i & 3; return [b + (k ^ 1), b + (k ^ 2)] }
const TAM = [...bi]
{
  const goc = (i) => GOC.findIndex((g) => g.includes(i)), cung = (i, f) => GOC[goc(i)].find((j) => mat(j) === f), v = (i) => new THREE.Vector3().fromBufferAttribute(bp, i)
  const nm = (i) => new THREE.Vector3().fromBufferAttribute(B0.attributes.normal, i)
  const them = (a, b, c) => { // thêm tam giác, tự quay cho mặt hướng ra ngoài
    const P = [a, b, c].map((i) => v(i).addScaledVector(nm(i), 0.2)), n = P[1].clone().sub(P[0]).cross(P[2].clone().sub(P[0]))
    TAM.push(...(n.dot(P[0].clone().add(P[1]).add(P[2])) > 0 ? [a, b, c] : [a, c, b]))
  }
  for (let i = 0; i < 24; i++) for (const j of KE(i)) if (j > i) for (const q of GOC[goc(i)]) { const f = mat(q); if (f > mat(i) && cung(j, f) !== undefined) { them(i, j, cung(j, f)); them(i, cung(j, f), q) } }
  for (const g of GOC) them(...g)
}
const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3()
function boHop(g) {
  const p = g.attributes.position, n = g.attributes.normal
  a.fromBufferAttribute(p, 0); const [k1, k2] = KE(0)
  e1.fromBufferAttribute(p, k1).sub(a); e2.fromBufferAttribute(p, k2).sub(a)
  const d1 = e1.length(), d2 = e2.length(), khac = GOC.find((x) => x.includes(0)).find((x) => x !== 0)
  let d3 = 0 // cạnh thứ ba: cạnh của mặt bên không song song với hai cạnh trên
  for (const j of KE(khac)) { b.fromBufferAttribute(p, j).sub(a); const l = b.length(); if (Math.abs(b.dot(e1)) < 0.9 * l * d1 && Math.abs(b.dot(e2)) < 0.9 * l * d2) d3 = l }
  const D = [d1, d2, d3].sort((x, y) => x - y)
  if (D[0] < 0.05 || (D[0] < 0.17 && D[1] > 1.5) || (D[0] < 0.45 && D[1] > 3)) return g // tấm mỏng trải nền: để phẳng cho các ô liền nhau
  const r = Math.min(0.17, D[0] * 0.26), q = new Float32Array(72)
  for (let i = 0; i < 24; i++) {
    a.fromBufferAttribute(p, i); const [x, y] = KE(i)
    e1.fromBufferAttribute(p, x).sub(a); e2.fromBufferAttribute(p, y).sub(a)
    const l1 = e1.length(), l2 = e2.length(); a.addScaledVector(e1, Math.min(0.45, r / (l1 || 1))).addScaledVector(e2, Math.min(0.45, r / (l2 || 1)))
    q[i * 3] = a.x; q[i * 3 + 1] = a.y; q[i * 3 + 2] = a.z
  }
  const o = new THREE.BufferGeometry()
  o.setAttribute('position', new THREE.BufferAttribute(q, 3)); o.setAttribute('normal', n.clone()); o.setAttribute('uv', g.attributes.uv.clone()); o.setIndex(TAM)
  return o
}

// ── khối tròn: dựng lại khối cùng loại với nhiều múi hơn, rồi áp đúng phép dời / xoay / co đọc được từ bốn đỉnh của khối gốc.
const kho = new Map()
const M0 = new THREE.Matrix4(), M1 = new THREE.Matrix4(), M = new THREE.Matrix4()
const day = (A, P) => A.makeBasis(P[1].clone().sub(P[0]), P[2].clone().sub(P[0]), P[3].clone().sub(P[0])).setPosition(P[0])
function mau(g, moi) { // khối gốc dựng lại ở vị trí 0 + bốn đỉnh không đồng phẳng của nó + khối mịn
  const k = g.type + JSON.stringify(g.parameters); if (kho.has(k)) return kho.get(k)
  const t = new THREE[g.type](...Object.values(g.parameters)), p = t.attributes.position, V = (i) => new THREE.Vector3().fromBufferAttribute(p, i)
  let out = null
  if (p.count === g.attributes.position.count) {
    const xa = (f) => { let m = -1, k = 0; for (let i = 0; i < p.count; i++) { const d = f(V(i)); if (d > m) { m = d; k = i } } return [k, m] }
    const i0 = 0, [i1] = xa((v) => v.distanceTo(V(0))), u = V(i1).sub(V(i0)).normalize(), [i2] = xa((v) => v.sub(V(i0)).cross(u).length())
    const nn = V(i1).sub(V(i0)).cross(V(i2).sub(V(i0))).normalize(), [i3, d3] = xa((v) => Math.abs(v.sub(V(i0)).dot(nn)))
    if (d3 > 1e-4) out = { ix: [i0, i1, i2, i3], inv: new THREE.Matrix4().copy(day(M0, [i0, i1, i2, i3].map(V))).invert(), goc: t, min: moi() }
  }
  kho.set(k, out); return out
}
const mui = (n, r) => (n < 5 ? n : r < 0.14 ? Math.max(n, 8) : r < 0.5 ? Math.max(n, 14) : Math.max(n, 22))
const LOAI = {
  CylinderGeometry: (q) => () => new THREE.CylinderGeometry(q.radiusTop, q.radiusBottom, q.height, mui(q.radialSegments, Math.max(q.radiusTop, q.radiusBottom)), q.heightSegments, q.openEnded, q.thetaStart, q.thetaLength),
  ConeGeometry: (q) => () => new THREE.ConeGeometry(q.radius, q.height, mui(q.radialSegments, q.radius), q.heightSegments, q.openEnded, q.thetaStart, q.thetaLength),
  SphereGeometry: (q) => () => new THREE.SphereGeometry(q.radius, mui(q.widthSegments, q.radius), Math.max(q.heightSegments, q.radius < 0.2 ? 5 : 9), q.phiStart, q.phiLength, q.thetaStart, q.thetaLength),
  IcosahedronGeometry: (q) => () => new THREE.IcosahedronGeometry(q.radius, Math.max(q.detail, q.radius < 0.16 ? 1 : 2)),
  OctahedronGeometry: (q) => () => new THREE.IcosahedronGeometry(q.radius * 0.96, q.radius < 0.3 ? 1 : 2),
  TorusGeometry: (q) => () => new THREE.TorusGeometry(q.radius, q.tube, Math.max(q.radialSegments, 7), Math.max(q.tubularSegments, 24), q.arc),
}
const t1 = new THREE.Vector3()
export function lamMin(g) {
  if (g.type === 'BoxGeometry') return g.attributes.position.count === 24 && g.index ? boHop(g) : g
  const l = LOAI[g.type]; if (!l || !g.parameters) return g
  const q = g.parameters
  if (q.radialSegments < 5 && g.type !== 'TorusGeometry') return g
  const m = mau(g, l(q)); if (!m) return g
  const p = g.attributes.position
  M.multiplyMatrices(day(M1, m.ix.map((i) => new THREE.Vector3().fromBufferAttribute(p, i))), m.inv)
  for (let i = 0; i < p.count; i += Math.max(1, p.count >> 3)) if (t1.fromBufferAttribute(m.goc.attributes.position, i).applyMatrix4(M).distanceTo(a.fromBufferAttribute(p, i)) > 0.01) return g // khối đã bị nắn tay: giữ nguyên
  if (Math.abs(M.determinant()) < 1e-9) return g
  return m.min.clone().applyMatrix4(M)
}

// ── đầu nhân vật: kho ghép đầu, tóc, mũ từ các hộp. Chia nhỏ rồi uốn mọi mảnh theo cùng một khối vuông tròn góc ⇒ tóc, mặt, mũ vẫn khít nhau.
const daTron = new WeakMap()
const TAM_DAU = new THREE.Vector3(0, 0.5, 0), NUA_DAU = new THREE.Vector3(0.68, 0.66, 0.64)
export function tronDau(g, la) { // la = mảnh thuộc đầu (uốn); không thì chỉ làm mượt
  if (daTron.has(g)) return daTron.get(g)
  let P = [], K = []; const p = g.attributes.position, c0 = g.attributes.color, ix = g.index, n = ix ? ix.count : p.count
  for (let i = 0; i < n; i++) { const j = ix ? ix.getX(i) : i; P.push(new THREE.Vector3().fromBufferAttribute(p, j)); K.push([c0.getX(j), c0.getY(j), c0.getZ(j)]) }
  if (la) {
    for (let v = 0; v < 4; v++) { // cắt mọi cạnh dài: cạnh chung của hai tam giác luôn bị cắt giống nhau nên không hở
      const P2 = [], K2 = []; let cat = false
      for (let i = 0; i < P.length; i += 3) {
        const T = [P[i], P[i + 1], P[i + 2]], m = [0, 1, 2].map((e) => (T[e].distanceTo(T[(e + 1) % 3]) > 0.21 ? T[e].clone().add(T[(e + 1) % 3]).multiplyScalar(0.5) : null)), so = m.filter(Boolean).length, day = (...t) => { for (const x of t) { P2.push(x); K2.push(K[i]) } }
        if (so) cat = true
        if (!so) day(...T)
        else if (so === 3) day(T[0], m[0], m[2], m[0], T[1], m[1], m[2], m[1], T[2], m[0], m[1], m[2])
        else if (so === 1) { const e = m.findIndex(Boolean), A = T[e], B = T[(e + 1) % 3], D = T[(e + 2) % 3]; day(A, m[e], D, m[e], B, D) }
        else { const e = m.findIndex((x) => !x), A = T[e], B = T[(e + 1) % 3], D = T[(e + 2) % 3], x = m[(e + 1) % 3], y = m[(e + 2) % 3]; day(A, B, x, A, x, y, y, x, D) }
      }
      P = P2; K = K2; if (!cat) break
    }
    P = P.map((v) => { const u = v.clone().sub(TAM_DAU).divide(NUA_DAU), x = Math.abs(u.x), y = Math.abs(u.y), z = Math.abs(u.z), vc = Math.max(x, y, z); if (vc < 1e-4) return v.clone(); const q = 3.1; return u.multiplyScalar(vc / Math.pow(x ** q + y ** q + z ** q, 1 / q)).multiply(NUA_DAU).add(TAM_DAU) })
  }
  let o = new THREE.BufferGeometry()
  o.setAttribute('position', new THREE.Float32BufferAttribute(P.flatMap((v) => [v.x, v.y, v.z]), 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(K.flat(), 3))
  o = mergeVertices(o, 1e-4); o.computeVertexNormals(); o = o.toNonIndexed(); daTron.set(g, o); return o
}
