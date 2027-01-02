// KHO HÌNH — MẢNG NỘI THẤT (đồ trong nhà). Luật: PHONG-CACH.md.
// Chưa có gì của file này được ../main.js nhập (phòng trong nhà của bản thử còn vẽ tay trong main.js, hàm vaoNha).
// PHÒNG CHUẨN của bản thử: sàn rộng 14 (x từ −7 tới 7), sâu 10 (z từ −5 tới 5), tường cao 5, tường sau ở z = −5, máy quay nhìn từ phía +z.
// Món đặt ở gốc toạ độ, đáy ở y = 0, MẶT TRƯỚC hướng +z. `dat`: 'san' (đặt trên sàn) | 'tuong' (treo tường: lưng món ở z = 0, vẽ ở độ cao treo thật) | 'ban' (đồ nhỏ đặt lên mặt bàn / kệ) | 'tran' (treo trần, có từ đợt 4: tâm món ở x = z = 0, đỉnh món chạm trần y = 5, vẽ ở độ cao thật).
// XUẤT: NGAN_SACH · DANH_MUC (110 mục: ngu 8, hoc 10, khach 12, bep 14, trang-tri 14, cua-so 6, tam 6, dien-tu 6, nhac-cu 6, do-choi 6, den-tham 6, chu-de 6, nen 10) · SAN (4 kiểu sàn) · TUONG_PHONG (4 kiểu tường), mỗi kiểu { ma, ten, ve(P, o) } vẽ cả sàn / cả ba mặt tường.
// Cửa sổ (nhom 'cua-so') không khoét tường: mỗi cửa tự vẽ cảnh ngoài trời sau lớp kính; rem-vai đặt cùng chỗ với một cửa sổ thì trùm ra ngoài cửa đó.
// Tuỳ chọn riêng: ban-hoc nhận o.trong = true để mặt bàn trống (đặt máy tính, đèn bàn lên).
// Ghế, giường: mặt trước = hướng người ngồi nhìn ra; `ngoi` = các điểm hông [x, y, z]. Phần đổi màu: `o.mau` (không có thì lấy ngẫu nhiên trong MAU.tuoi).
// CẦN THÊM Ở LÕI: (1) hộp xoay ba trục — HOPX dưới đây · (2) trụ nằm theo trục z (mặt tròn hướng ra trước) — TRUZ · (3) làm tối / làm nhạt một màu — toi, nhat · (4) vòng xuyến — VONG.
//   Đợt 4 thêm: (5) tấm phẳng dựng đứng nhìn từ trước — TAMZ · (6) mặt tròn / hình quạt dựng đứng — MATZ · (7) vành khuyên phẳng một phần, dựng hoặc nằm — CUNG · (8) dựng một cụm rồi xoay ba trục và đặt vào chỗ — CUM
//   · (9) nắp tròn nằm ngang khớp đỉnh với CYL / COT — NAPY · (10) mảng tứ giác qua bốn điểm — TUGIAC · (11) biên dạng cửa vòm cho DUN — VOMCUA · (12) chỗ đặt 'tran' (treo trần) chưa có trong PHONG-CACH.md.
import * as THREE from 'three'
import { BOX, CYL, BALL, GABLE, THEM, MAU, THANH, COT, TRUN, NON, VOM, HAT, DIA, TAM, DUN, SAO, TIM } from './loi.js'

export const NGAN_SACH = 250 // tam giác tối đa một món (mục bày sàn / tường `khongNganSach: true` không tính)

// ── hàm tạm của mảng (chờ đưa vào lõi) ──
const HOPX = (P, w, h, d, x, y, z, col, rx = 0, ry = 0, rz = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col) }
const TRUZ = (P, rt, rb, dai, x, y, z, col, seg = 8) => { const g = new THREE.CylinderGeometry(rt, rb, dai, seg); g.rotateX(Math.PI / 2); g.translate(x, y, z); THEM(P, g, col) } // rt = bán kính mặt trước
const VONG = (P, r, ong, x, y, z, col, seg = 10, cung = Math.PI * 2, rz = 0) => { const g = new THREE.TorusGeometry(r, ong, 4, seg, cung); if (rz) g.rotateZ(rz); g.translate(x, y, z); THEM(P, g, col) } // vòng đứng, nhìn từ trước
const toi = (m, k = 0.86) => new THREE.Color(m).multiplyScalar(k)
const PHONG = (P, k, ve) => { const Q = []; ve(Q); for (const g of Q) { g.scale(k, k, k); P.push(g) } } // dựng rồi phóng cả cụm k lần quanh gốc
const nhat = (m, k = 0.4) => new THREE.Color(m).lerp(new THREE.Color('#fff8e8'), k)
// hàm tạm thêm ở đợt 4 (các hàm THANH, GAI, COT, TRUN, NON, VOM, HAT, DIA, TAM, DUN, SAO lấy từ lõi; HOPX, VONG, toi, nhat của file này có trước lõi và khác tham số nên giữ bản riêng)
const PI = Math.PI
const TAMZ = (P, w, h, x, y, z, col, rz = 0) => { const g = new THREE.PlaneGeometry(w, h); if (rz) g.rotateZ(rz); g.translate(x, y, z); THEM(P, g, col) } // tấm phẳng dựng đứng nhìn từ +z (2 tam giác)
const MATZ = (P, r, x, y, z, col, seg = 8, a0 = 0, da = PI * 2) => { const g = new THREE.CircleGeometry(r, seg, a0, da); g.translate(x, y, z); THEM(P, g, col) } // đĩa (hoặc hình quạt) dựng đứng nhìn từ +z (seg tam giác)
const CUNG = (P, rT, rN, x, y, z, col, seg = 8, a0 = 0, da = PI, nam = false) => { const g = new THREE.RingGeometry(rT, rN, seg, 1, a0, da); if (nam) g.rotateX(-PI / 2); g.translate(x, y, z); THEM(P, g, col) } // dải cung phẳng (2 × seg): dựng đứng nhìn từ +z; nam = true thì nằm ngửa
const CUM = (P, ve, rx = 0, ry = 0, rz = 0, x = 0, y = 0, z = 0) => { const Q = []; ve(Q); for (const g of Q) { if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); P.push(g) } } // dựng một cụm rồi xoay (x, z, rồi trục đứng) và dời cả cụm
const NAPY = (P, r, x, y, z, col, seg = 8) => { const g = new THREE.CircleGeometry(r, seg, -PI / 2); g.rotateX(-PI / 2); g.translate(x, y, z); THEM(P, g, col) } // nắp tròn nằm ngang, khớp đỉnh với CYL / COT cùng số cạnh (seg tam giác)
const TUGIAC = (P, a, b, c, d, col) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([...a, ...b, ...c, ...a, ...c, ...d]), 3)); g.computeVertexNormals(); THEM(P, g, col) } // mảng tứ giác phẳng qua bốn điểm, xếp ngược chiều kim đồng hồ khi nhìn vào mặt (2 tam giác)
const VOMCUA = (w, hThang, seg = 8) => { const p = [[-w / 2, 0], [w / 2, 0]]; for (let i = 0; i <= seg; i++) { const a = i * PI / seg; p.push([Math.cos(a) * w / 2, hThang + Math.sin(a) * w / 2]) } return p } // điểm của hình cửa vòm (chữ nhật + nửa tròn) cho DUN

// ── màu riêng của mảng ──
const [G0, G1, G2, G3, G4] = MAU.go // gỗ từ đậm tới nhạt
const KEM = MAU.kem, DEN = MAU.den, KL = MAU.kimLoai, VANG = MAU.vang, KINH = MAU.kinh, XAM = MAU.xam
const HONG = '#ffe5ec', NUOC = '#8fd3ff', GUONG = '#d9f2ff', GIAY = '#f3d9bb', CHIEU = '#d8c48a'
const TROI = '#bde0fe', DOI = '#9bd68a', DOI2 = '#7ccf8a' // cảnh sau kính cửa sổ
const SACH = ['#ff8fab', '#ffd23f', '#8fd3ff', '#b9f0a8', '#a48be0', '#ff9f43', '#fff8e8']
const mauCua = (o) => o.mau || o.pick(MAU.tuoi)
const tuoiThu = (o, i, k0) => MAU.tuoi[(k0 + i * 3) % MAU.tuoi.length]
// một hàng sách đứng: n khối từ x0 tới x1, đáy ở y
const hangSach = (P, o, x0, x1, y, z, cao, n, sau = 0.42) => {
  const w = (x1 - x0) / n, k0 = Math.floor(o.R() * SACH.length)
  for (let i = 0; i < n; i++) { const h = cao * (0.68 + 0.32 * o.R()); BOX(P, w * 0.92, h, sau, x0 + (i + 0.5) * w, y + h / 2, z, SACH[(k0 + i * 2) % SACH.length]) }
}

// ───────────── SÀN VÀ TƯỜNG CỦA PHÒNG CHUẨN ─────────────
// Sàn rộng RP × sâu SP, mặt sàn ở y = 0. Tường cao CP: tường sau dày 0,5 nằm sau z = −SP/2, hai tường bên nằm ngoài x = ±RP/2 (tối hơn một chút).
// `ve(P, o)`: o.mau = màu chính của sàn / màu tường (bỏ trống thì lấy màu mặc định của kiểu).
const RP = 14, SP = 10, CP = 5
export const SAN = [
  {
    ma: 'san-go', ten: 'Sàn gỗ',
    ve: (P, o) => {
      const a = o.mau || '#e2b98a', b = o.mau ? toi(o.mau, 0.93) : '#d9ad7c', khe = toi(a, 0.8)
      for (let k = 0; k < SP; k++) {
        const z = -SP / 2 + 0.5 + k
        BOX(P, RP, 0.2, 1, 0, -0.1, z, k % 2 ? a : b)
        for (const x of k % 2 ? [-3.6, 2.4] : [-0.6, 5.2]) BOX(P, 0.07, 0.012, 1, x + ((k * 37) % 5) * 0.3 - 0.6, 0, z, khe) // mối nối ván
      }
    },
  },
  {
    ma: 'san-gach', ten: 'Sàn gạch ô',
    ve: (P, o) => {
      const a = o.mau || '#bde0fe', nx = 10, nz = 7, w = RP / nx, d = SP / nz
      for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) BOX(P, w, 0.2, d, -RP / 2 + (i + 0.5) * w, -0.1, -SP / 2 + (k + 0.5) * d, (i + k) % 2 ? a : KEM)
    },
  },
  {
    ma: 'san-tham', ten: 'Sàn thảm',
    ve: (P, o) => {
      const a = o.mau || '#d9c8f0', b = nhat(a, 0.5), c = toi(a, 0.84)
      BOX(P, RP, 0.2, SP, 0, -0.1, 0, a); BOX(P, RP - 1.2, 0.012, SP - 1.2, 0, 0, 0, c); BOX(P, RP - 1.6, 0.02, SP - 1.6, 0, 0, 0, a) // nền + viền chỉ
      for (let k = 0; k < 4; k++) for (let i = 0; i < (k % 2 ? 5 : 6); i++) HOPX(P, 0.46, 0.03, 0.46, (k % 2 ? -4 : -5) + i * 2, 0, -3 + k * 2, b, 0, Math.PI / 4) // hoa văn ô trám
    },
  },
  {
    ma: 'san-da', ten: 'Sàn đá',
    ve: (P, o) => {
      const a = o.mau || MAU.da[3], tong = [a, toi(a, 0.94), toi(a, 0.88)]
      BOX(P, RP, 0.17, SP, 0, -0.115, 0, MAU.da[0]) // mạch vữa
      ;[[-7, -3.5, 0.5, 3.5, 7], [-7, -4.8, -1.2, 1.8, 4.6, 7], [-7, -2.8, 0.2, 3.9, 7], [-7, -5, -1.6, 2.2, 5.2, 7]].forEach((moc, k) => {
        for (let i = 0; i + 1 < moc.length; i++) BOX(P, moc[i + 1] - moc[i] - 0.1, 0.1, SP / 4 - 0.1, (moc[i] + moc[i + 1]) / 2, -0.05, -SP / 2 + (k + 0.5) * SP / 4, tong[(i + k * 2) % 3])
      })
    },
  },
]
const tuongNen = (P, mau) => { BOX(P, RP + 1, CP, 0.5, 0, CP / 2, -SP / 2 - 0.25, mau); for (const s of [-1, 1]) BOX(P, 0.5, CP, SP, s * (RP / 2 + 0.25), CP / 2, 0, toi(mau, 0.88)) }
const chanTuong = (P, col, cao = 0.35) => { BOX(P, RP, cao, 0.12, 0, cao / 2, -SP / 2 + 0.06, col); for (const s of [-1, 1]) BOX(P, 0.12, cao, SP, s * (RP / 2 - 0.06), cao / 2, 0, toi(col, 0.9)) }
export const TUONG_PHONG = [
  { ma: 'tuong-tron', ten: 'Tường trơn', ve: (P, o) => { tuongNen(P, o.mau || MAU.tuong[0]); chanTuong(P, KEM) } },
  {
    ma: 'tuong-soc', ten: 'Tường sọc',
    ve: (P, o) => {
      const mau = o.mau || MAU.tuong[2], soc = nhat(mau, 0.5), h = CP - 0.35
      tuongNen(P, mau); chanTuong(P, KEM)
      for (let k = 0; k < RP; k++) BOX(P, 0.5, h, 0.04, -RP / 2 + 0.5 + k, 0.35 + h / 2, -SP / 2 + 0.005, soc)
      for (const s of [-1, 1]) for (let k = 0; k < SP; k++) BOX(P, 0.04, h, 0.5, s * (RP / 2 - 0.005), 0.35 + h / 2, -SP / 2 + 0.5 + k, toi(soc, 0.88))
    },
  },
  {
    ma: 'tuong-chan-go', ten: 'Tường chân gỗ',
    ve: (P, o) => {
      const cao = 1.5, g3 = toi(G3, 0.9), g1 = toi(G1, 0.9)
      tuongNen(P, o.mau || MAU.tuong[7])
      BOX(P, RP, cao, 0.1, 0, cao / 2, -SP / 2 + 0.05, G3); BOX(P, RP, 0.12, 0.2, 0, cao + 0.06, -SP / 2 + 0.1, G1) // ván ốp + gờ trên
      for (let k = 0; k <= 10; k++) BOX(P, 0.14, cao, 0.06, -RP / 2 + 0.07 + k * (RP - 0.14) / 10, cao / 2, -SP / 2 + 0.12, G1) // nẹp đứng
      for (const s of [-1, 1]) {
        BOX(P, 0.1, cao, SP, s * (RP / 2 - 0.05), cao / 2, 0, g3); BOX(P, 0.2, 0.12, SP, s * (RP / 2 - 0.1), cao + 0.06, 0, g1)
        for (let k = 1; k <= 7; k++) BOX(P, 0.06, cao, 0.14, s * (RP / 2 - 0.12), cao / 2, -SP / 2 + k * SP / 7 - 0.07, g1)
      }
    },
  },
  {
    ma: 'tuong-gach', ten: 'Tường gạch',
    ve: (P, o) => {
      const mau = o.mau || '#d98f6f', vua = nhat(mau, 0.62), vuaToi = toi(vua, 0.88), hang = 8, hc = CP / hang, dai = 1.75
      tuongNen(P, mau)
      for (let r = 0; r < hang; r++) {
        const y = r * hc, lech = r % 2 ? dai / 2 : 0
        if (r) { BOX(P, RP, 0.06, 0.04, 0, y, -SP / 2 + 0.005, vua); for (const s of [-1, 1]) BOX(P, 0.04, 0.06, SP, s * (RP / 2 - 0.005), y, 0, vuaToi) } // mạch ngang
        for (let x = -RP / 2 + dai - lech; x < RP / 2 - 0.2; x += dai) BOX(P, 0.06, hc, 0.04, x, y + hc / 2, -SP / 2 + 0.005, vua) // mạch đứng so le
        for (const s of [-1, 1]) for (let z = -SP / 2 + dai - lech; z < SP / 2 - 0.2; z += dai) BOX(P, 0.04, hc, 0.06, s * (RP / 2 - 0.005), y + hc / 2, z, vuaToi)
      }
      chanTuong(P, G1, 0.3)
    },
  },
]
// Bày một phòng mẫu: sàn + tường + danh sách món [mã, x, z, xoay, y, màu, tuỳ chọn thêm]. Nâng cả phòng NANG để mặt sàn không trùng mặt cỏ của trang xem.
const NANG = 0.04, TT = -SP / 2 + 0.06, Q4 = Math.PI / 2 // TT = z đặt món treo tường sau
function bayPhong(P, o, san, tuong, mauTuong, doDac) {
  const Q = []
  SAN.find((s) => s.ma === san).ve(Q, { ...o, mau: null }); TUONG_PHONG.find((t) => t.ma === tuong).ve(Q, { ...o, mau: mauTuong })
  for (const [ma, x, z, ry = 0, y = 0, mau = null, them = null] of doDac) {
    const R = []; DANH_MUC.find((m) => m.ma === ma).ve(R, { ...o, mau, ...them })
    for (const g of R) { if (ry) g.rotateY(ry); g.translate(x, y, z); Q.push(g) }
  }
  for (const g of Q) { g.translate(0, NANG, 0); P.push(g) }
}

export const DANH_MUC = [
  // ───────────── PHÒNG NGỦ ─────────────
  {
    ma: 'giuong-don', ten: 'Giường đơn', nhom: 'ngu', dat: 'san', rong: 3, sau: 4.4, ngoi: [[0, 0.95, 0.3]],
    ve: (P, o) => {
      const chan = o.mau || o.pick(MAU.tuoi)
      BOX(P, 2.6, 0.6, 4.2, 0, 0.3, 0, '#8a5a3c'); BOX(P, 2.4, 0.3, 4.0, 0, 0.75, 0, MAU.kem)
      BOX(P, 2.4, 0.2, 2.6, 0, 0.95, 0.7, chan); BOX(P, 1.4, 0.25, 0.8, 0, 1.0, -1.5, '#ffe5ec'); BOX(P, 2.6, 1.3, 0.2, 0, 0.95, -2.1, '#7a5530')
      BOX(P, 2.42, 0.22, 0.4, 0, 0.96, -0.5, nhat(chan, 0.65)) // mép chăn gấp
    },
  },
  {
    ma: 'giuong-doi', ten: 'Giường đôi', nhom: 'ngu', dat: 'san', rong: 4.6, sau: 4.8, ngoi: [[-1, 0.97, 0.4], [1, 0.97, 0.4]],
    ve: (P, o) => {
      const chan = mauCua(o)
      BOX(P, 4.2, 0.6, 4.4, 0, 0.3, 0, G1); BOX(P, 4.0, 0.3, 4.2, 0, 0.75, 0, KEM)
      BOX(P, 4.04, 0.22, 2.5, 0, 0.97, 0.87, chan); BOX(P, 4.04, 0.24, 0.5, 0, 0.98, -0.6, nhat(chan, 0.65))
      for (const s of [-1, 1]) BOX(P, 1.5, 0.25, 0.8, s * 1.0, 1.0, -1.55, HONG)
      BOX(P, 4.4, 1.7, 0.25, 0, 0.85, -2.3, G0); BOX(P, 3.4, 0.35, 0.25, 0, 1.85, -2.3, G0) // đầu giường hai bậc
      BOX(P, 4.4, 0.95, 0.2, 0, 0.475, 2.28, G0) // chân giường
    },
  },
  {
    ma: 'giuong-tang', ten: 'Giường tầng', nhom: 'ngu', dat: 'san', rong: 3.2, sau: 4.8, ngoi: [[0, 0.95, 0.3], [0, 2.75, 0.3]],
    ve: (P, o) => {
      const chan = mauCua(o), chan2 = nhat(chan, 0.5)
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) BOX(P, 0.24, 3.4, 0.24, sx * 1.3, 1.7, sz * 2.1, G1)
      for (const [y, m] of [[0.5, chan], [2.3, chan2]]) {
        BOX(P, 2.6, 0.3, 4.2, 0, y, 0, G3); BOX(P, 2.4, 0.25, 4.0, 0, y + 0.27, 0, KEM)
        BOX(P, 2.44, 0.16, 2.4, 0, y + 0.46, 0.8, m); BOX(P, 1.3, 0.2, 0.7, 0, y + 0.48, -1.5, HONG)
      }
      BOX(P, 2.6, 0.9, 0.14, 0, 3.0, -2.1, G1) // đầu giường tầng trên
      for (const sx of [-1, 1]) BOX(P, 0.12, 0.14, 4.0, sx * 1.3, 3.15, 0, G1) // lan can
      for (const x of [0.45, 1.05]) BOX(P, 0.1, 2.45, 0.1, x, 1.225, 2.27, G0) // thang ở chân giường
      for (const y of [0.6, 1.25, 1.9]) BOX(P, 0.6, 0.1, 0.1, 0.75, y, 2.27, G0)
    },
  },
  {
    ma: 'tu-dau-giuong', ten: 'Tủ đầu giường', nhom: 'ngu', dat: 'san', rong: 1.6, sau: 1.2,
    ve: (P, o) => {
      const mau = mauCua(o)
      for (const s of [-1, 1]) BOX(P, 0.14, 0.14, 0.9, s * 0.5, 0.07, 0, G0)
      BOX(P, 1.3, 1.0, 1.0, 0, 0.64, 0, G3); BOX(P, 1.46, 0.1, 1.1, 0, 1.19, 0, G1)
      for (const y of [0.42, 0.88]) { BOX(P, 1.1, 0.38, 0.06, 0, y, 0.51, G4); BOX(P, 0.22, 0.1, 0.08, 0, y, 0.57, mau) }
      BOX(P, 0.4, 0.36, 0.2, -0.36, 1.42, 0.15, mau); BOX(P, 0.28, 0.24, 0.04, -0.36, 1.42, 0.26, KEM) // đồng hồ báo thức
      CYL(P, 0.07, 0.12, 0.3, 0.32, 1.39, -0.1, G0, 6); CYL(P, 0.16, 0.3, 0.36, 0.32, 1.7, -0.1, MAU.denVang, 6) // đèn ngủ
    },
  },
  {
    ma: 'tu-quan-ao', ten: 'Tủ quần áo', nhom: 'ngu', dat: 'san', rong: 3.2, sau: 1.4,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 2.6, 0.16, 1.1, 0, 0.08, 0, G0); BOX(P, 2.8, 3.5, 1.2, 0, 1.91, 0, G3); BOX(P, 3.0, 0.18, 1.32, 0, 3.75, 0, G1)
      for (const s of [-1, 1]) BOX(P, 1.28, 2.4, 0.06, s * 0.67, 2.32, 0.62, mau)
      BOX(P, 1.0, 2.1, 0.03, -0.67, 2.32, 0.655, KEM); BOX(P, 0.86, 1.96, 0.04, -0.67, 2.32, 0.665, GUONG) // gương ở cánh trái
      BOX(P, 0.1, 0.5, 0.1, 0.2, 2.3, 0.68, KEM) // tay nắm cánh phải
      BOX(P, 2.62, 0.72, 0.06, 0, 0.62, 0.62, G4); for (const s of [-1, 1]) BOX(P, 0.34, 0.1, 0.08, s * 0.7, 0.62, 0.68, KEM)
      BOX(P, 1.3, 0.5, 0.85, 0.55, 4.09, 0, GIAY); BOX(P, 1.34, 0.12, 0.89, 0.55, 4.2, 0, mau) // hộp đồ trên nóc tủ
    },
  },
  {
    ma: 'ban-trang-diem', ten: 'Bàn trang điểm', nhom: 'ngu', dat: 'san', rong: 2.6, sau: 2.4, ngoi: [[0, 0.72, 0.75]],
    ve: (P, o) => {
      const mau = mauCua(o)
      for (const s of [-1, 1]) BOX(P, 0.12, 0.9, 0.9, s * 1.0, 0.45, -0.4, KEM)
      BOX(P, 2.3, 0.12, 1.0, 0, 0.96, -0.4, G4); BOX(P, 1.88, 0.3, 0.86, 0, 0.75, -0.4, KEM)
      for (const s of [-1, 1]) BOX(P, 0.16, 0.08, 0.06, s * 0.5, 0.75, 0.06, mau)
      BOX(P, 0.2, 0.5, 0.1, 0, 1.25, -0.8, KEM); TRUZ(P, 0.72, 0.72, 0.1, 0, 2.05, -0.8, mau, 8); TRUZ(P, 0.58, 0.58, 0.04, 0, 2.05, -0.74, GUONG, 8) // gương tròn
      BOX(P, 0.16, 0.3, 0.16, -0.75, 1.17, -0.45, '#ff8fab'); BOX(P, 0.2, 0.18, 0.2, 0.7, 1.11, -0.5, '#a48be0')
      CYL(P, 0.4, 0.4, 0.2, 0, 0.62, 0.75, mau, 8); CYL(P, 0.12, 0.28, 0.52, 0, 0.26, 0.75, KEM, 6) // ghế đôn
    },
  },
  {
    ma: 'gia-treo-do', ten: 'Giá treo đồ', nhom: 'ngu', dat: 'san', rong: 2.8, sau: 1.2,
    ve: (P, o) => {
      const k0 = Math.floor(o.R() * 10)
      for (const s of [-1, 1]) { BOX(P, 0.16, 0.12, 1.0, s * 1.1, 0.06, 0, G0); BOX(P, 0.12, 2.6, 0.12, s * 1.1, 1.4, 0, G1) }
      BOX(P, 2.5, 0.1, 0.1, 0, 2.62, 0, G1); BOX(P, 2.1, 0.08, 0.7, 0, 0.35, 0, G3)
      ;[1.3, 0.9, 1.5, 1.0, 1.2].forEach((d, i) => BOX(P, 0.26, d, 0.8, -0.72 + i * 0.36, 2.5 - d / 2, 0, i === 2 && o.mau ? o.mau : tuoiThu(o, i, k0)))
      BOX(P, 0.5, 0.2, 0.3, -0.5, 0.49, 0.1, '#ff8fab'); BOX(P, 0.5, 0.2, 0.3, 0.3, 0.49, 0.1, '#6fb7e9') // giày
      CYL(P, 0.36, 0.36, 0.05, 1.1, 2.72, 0, MAU.cat, 6); CYL(P, 0.2, 0.22, 0.22, 1.1, 2.85, 0, MAU.cat, 6) // mũ vắt đầu cột
    },
  },
  {
    ma: 'nem-ngu', ten: 'Nệm ngủ dưới sàn', nhom: 'ngu', dat: 'san', rong: 3.2, sau: 5.4, ngoi: [[0, 0.45, 0.4]],
    ve: (P, o) => {
      const chan = mauCua(o)
      BOX(P, 2.9, 0.06, 4.3, 0, 0.03, 0, CHIEU); BOX(P, 2.5, 0.24, 3.9, 0, 0.18, 0, KEM)
      BOX(P, 2.56, 0.18, 2.3, 0, 0.36, 0.8, chan)
      for (const z of [0.25, 1.35]) BOX(P, 2.58, 0.19, 0.22, 0, 0.36, z, nhat(chan, 0.6))
      BOX(P, 2.56, 0.2, 0.4, 0, 0.38, -0.5, KEM) // mép chăn gấp
      BOX(P, 1.3, 0.22, 0.75, -0.3, 0.41, -1.4, HONG)
      TRUZ(P, 0.2, 0.2, 1.5, 0.95, 0.5, -1.0, NUOC, 6) // gối ôm
      for (const s of [-1, 1]) BOX(P, 0.24, 0.08, 0.5, -0.9 + s * 0.17, 0.04, 2.5, chan) // dép để cuối nệm
    },
  },

  // ───────────── GÓC HỌC ─────────────
  {
    ma: 'ban-hoc', ten: 'Bàn học', nhom: 'hoc', dat: 'san', rong: 3.2, sau: 1.7,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 2.9, 0.14, 1.5, 0, 1.03, 0, G3)
      BOX(P, 0.14, 0.96, 1.36, -1.3, 0.48, 0, G1); BOX(P, 0.85, 0.96, 1.36, 0.95, 0.48, 0, G1)
      for (let k = 0; k < 3; k++) { BOX(P, 0.7, 0.26, 0.05, 0.95, 0.18 + k * 0.3, 0.69, G4); BOX(P, 0.2, 0.07, 0.06, 0.95, 0.18 + k * 0.3, 0.73, mau) }
      BOX(P, 2.9, 1.2, 0.1, 0, 1.7, -0.7, G1); BOX(P, 2.9, 0.1, 0.55, 0, 1.75, -0.45, G3) // giá trên mặt bàn
      for (const s of [-1, 1]) BOX(P, 0.1, 1.2, 0.55, s * 1.4, 1.7, -0.45, G1)
      hangSach(P, o, -1.3, 0.2, 1.8, -0.42, 0.46, 3, 0.36)
      if (!o.trong) { BOX(P, 0.8, 0.04, 0.55, -0.4, 1.12, 0.25, KEM); CYL(P, 0.1, 0.1, 0.26, 0.3, 1.23, -0.1, mau, 6) } // vở mở, ống bút (o.trong = để mặt bàn trống)
    },
  },
  {
    ma: 'ghe-hoc', ten: 'Ghế học', nhom: 'hoc', dat: 'san', rong: 1.4, sau: 1.4, ngoi: [[0, 0.78, 0.05]],
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 1.1, 0.08, 0.14, 0, 0.16, 0, DEN); BOX(P, 0.14, 0.08, 1.1, 0, 0.16, 0, DEN)
      for (const [x, z] of [[-0.5, 0], [0.5, 0], [0, -0.5], [0, 0.5]]) BOX(P, 0.16, 0.12, 0.16, x, 0.06, z, XAM[0])
      CYL(P, 0.07, 0.07, 0.45, 0, 0.4, 0, KL, 6)
      BOX(P, 0.95, 0.16, 0.95, 0, 0.7, 0.02, mau)
      BOX(P, 0.14, 0.6, 0.1, 0, 1.05, -0.47, DEN); BOX(P, 0.9, 0.8, 0.14, 0, 1.5, -0.5, mau)
      for (const s of [-1, 1]) { BOX(P, 0.08, 0.3, 0.08, s * 0.5, 0.9, -0.1, DEN); BOX(P, 0.12, 0.08, 0.6, s * 0.5, 1.08, 0, DEN) }
    },
  },
  {
    ma: 'ke-sach-thap', ten: 'Kệ sách thấp', nhom: 'hoc', dat: 'san', rong: 3, sau: 0.9,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 2.6, 0.14, 0.7, 0, 0.07, 0, G0); BOX(P, 2.6, 1.6, 0.08, 0, 0.94, -0.31, G0)
      for (const s of [-1, 1]) BOX(P, 0.12, 1.6, 0.7, s * 1.3, 0.94, 0, G1)
      BOX(P, 2.5, 0.08, 0.66, 0, 0.94, 0, G1); BOX(P, 2.8, 0.12, 0.8, 0, 1.8, 0, G1)
      hangSach(P, o, -1.2, 1.2, 0.14, 0.05, 0.7, 5); hangSach(P, o, -1.2, 0.4, 0.98, 0.05, 0.7, 4)
      BOX(P, 0.6, 0.3, 0.42, 0.82, 1.13, 0.05, mau) // hộp nằm
      CYL(P, 0.16, 0.12, 0.22, 0.8, 1.97, 0, G3, 6); BALL(P, 0.24, 0.8, 2.26, 0, MAU.la[1]) // chậu cây nhỏ trên nóc
    },
  },
  {
    ma: 'ke-sach-cao', ten: 'Kệ sách cao', nhom: 'hoc', dat: 'san', rong: 3, sau: 0.9,
    ve: (P, o) => { // làm lại ở đợt 4: gáy sách mảnh, cao thấp khác nhau, có chậu cây, khung ảnh, hộp đựng đồ; lưng kệ theo o.mau
      const mau = mauCua(o), k0 = Math.floor(o.R() * SACH.length), yT = (t) => 0.12 + t * 0.84 // yT = mặt trên của đợt thứ t
      BOX(P, 2.6, 3.4, 0.08, 0, 1.7, -0.31, nhat(mau, 0.45)) // lưng kệ
      for (const s of [-1, 1]) BOX(P, 0.12, 3.4, 0.7, s * 1.3, 1.7, 0, G1) // hai má
      BOX(P, 2.8, 0.12, 0.8, 0, 3.46, 0, G1); BOX(P, 2.5, 0.12, 0.66, 0, 0.06, 0, G1) // nóc, đáy
      for (let t = 1; t < 4; t++) BOX(P, 2.5, 0.08, 0.66, 0, yT(t) - 0.04, 0, G1) // ba đợt
      const day = (t, x0, x1, n) => { // một dãy sách: khối ruột giấy + n gáy sách ở mặt trước
        const w = (x1 - x0) / n; BOX(P, x1 - x0, 0.42, 0.44, (x0 + x1) / 2, yT(t) + 0.21, -0.02, GIAY)
        for (let i = 0; i < n; i++) { const h = 0.44 + 0.2 * o.R(); TAMZ(P, w * 0.9, h, x0 + (i + 0.5) * w, yT(t) + h / 2, 0.205, SACH[(k0 + t + i * 2) % SACH.length]) }
      }
      day(3, -1.2, 0.3, 6); COT(P, 0.14, 0.2, 0.8, yT(3), 0.05, G0, 5, 0.18); BALL(P, 0.24, 0.8, yT(3) + 0.38, 0.05, '#7ccf8a') // dãy sách, chậu cây nhỏ
      day(2, 0.0, 1.2, 5); HOPX(P, 0.16, 0.56, 0.42, -0.2, yT(2) + 0.27, 0, SACH[(k0 + 5) % SACH.length], 0, 0, -0.3); BOX(P, 0.5, 0.42, 0.06, -0.85, yT(2) + 0.21, 0.1, mau) // dãy sách, quyển dựa nghiêng, khung ảnh
      day(1, -1.2, 1.2, 8) // đợt đầy sách
      for (const s of [-1, 1]) BOX(P, 1.05, 0.5, 0.5, s * 0.6, yT(0) + 0.25, 0.02, s < 0 ? mau : nhat(mau, 0.4)) // hai hộp đựng đồ
    },
  },
  {
    ma: 'den-ban', ten: 'Đèn bàn', nhom: 'hoc', dat: 'ban', rong: 1.4, sau: 0.9,
    ve: (P, o) => {
      const mau = mauCua(o)
      PHONG(P, 1.35, (Q) => {
        CYL(Q, 0.22, 0.26, 0.08, -0.15, 0.04, 0, mau, 8)
        HOPX(Q, 0.08, 0.6, 0.08, -0.22, 0.34, 0, KL, 0, 0, 0.25); HOPX(Q, 0.08, 0.55, 0.08, -0.107, 0.83, 0, KL, 0, 0, -0.75) // hai đoạn tay đèn
        const g = new THREE.CylinderGeometry(0.09, 0.28, 0.3, 8); g.rotateZ(0.7); g.translate(0.16, 0.94, 0); THEM(Q, g, mau) // chụp đèn chúc xuống
        BALL(Q, 0.11, 0.26, 0.83, 0, MAU.denVang)
      })
    },
  },
  {
    ma: 'may-tinh-de-ban', ten: 'Máy tính để bàn', nhom: 'hoc', dat: 'ban', rong: 2.4, sau: 1.1,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 0.55, 0.06, 0.38, -0.25, 0.03, -0.25, XAM[0]); BOX(P, 0.14, 0.3, 0.1, -0.25, 0.2, -0.3, XAM[0])
      BOX(P, 1.4, 0.86, 0.1, -0.25, 0.76, -0.25, DEN); BOX(P, 1.26, 0.72, 0.04, -0.25, 0.77, -0.2, NUOC)
      BOX(P, 0.6, 0.36, 0.03, -0.45, 0.85, -0.18, KEM); BOX(P, 0.34, 0.2, 0.03, 0.12, 0.62, -0.18, mau) // hai cửa sổ trên màn hình
      BOX(P, 1.0, 0.06, 0.34, -0.3, 0.03, 0.3, XAM[3]); BOX(P, 0.9, 0.03, 0.24, -0.3, 0.07, 0.3, XAM[1]) // bàn phím
      BOX(P, 0.16, 0.07, 0.24, 0.45, 0.035, 0.32, mau) // chuột
      BOX(P, 0.42, 0.9, 0.85, 0.9, 0.45, -0.05, XAM[0]); BOX(P, 0.3, 0.06, 0.02, 0.9, 0.75, 0.385, mau); BOX(P, 0.08, 0.08, 0.02, 0.9, 0.55, 0.385, '#7ccf8a') // thùng máy
    },
  },
  {
    ma: 'bang-trang', ten: 'Bảng trắng', nhom: 'hoc', dat: 'tuong', rong: 3.6, sau: 0.4,
    ve: (P) => {
      BOX(P, 3.3, 2.1, 0.1, 0, 2.7, 0.05, KL); BOX(P, 3.1, 1.9, 0.04, 0, 2.7, 0.1, KEM)
      BOX(P, 2.4, 0.08, 0.22, 0, 1.63, 0.16, KL)
      ;['#ff6b8b', '#6fb7e9', '#7ccf8a'].forEach((m, i) => BOX(P, 0.34, 0.08, 0.08, -0.8 + i * 0.45, 1.71, 0.18, m)) // bút
      BOX(P, 0.36, 0.12, 0.16, 0.8, 1.73, 0.18, XAM[1]) // bông lau
      for (const [w, x, y] of [[1.1, -0.75, 3.35], [0.8, -0.9, 3.1], [1.0, -0.8, 2.85]]) BOX(P, w, 0.09, 0.02, x, y, 0.125, '#6fb7e9') // ba dòng chữ
      ;[[0.5, '#ff6b8b'], [0.9, '#ffb703'], [0.65, '#7ccf8a']].forEach(([h, m], i) => BOX(P, 0.26, h, 0.02, 0.5 + i * 0.36, 2.25 + h / 2, 0.125, m)) // biểu đồ cột
      BOX(P, 1.3, 0.05, 0.02, 0.86, 2.23, 0.125, DEN)
      HOPX(P, 0.3, 0.3, 0.03, -1.0, 2.25, 0.125, VANG, 0, 0, Math.PI / 4) // nam châm
    },
  },
  {
    ma: 'qua-dia-cau', ten: 'Quả địa cầu', nhom: 'hoc', dat: 'ban', rong: 1.5, sau: 1.4,
    ve: (P) => { // làm lại ở đợt 4: quả cầu 80 mặt, trục nghiêng, chỏm băng
      PHONG(P, 1.3, (Q) => {
        CYL(Q, 0.28, 0.34, 0.08, 0, 0.04, 0, G0, 6); COT(Q, 0.05, 0.16, 0, 0.08, 0, VANG, 5) // đế, trụ
        CUM(Q, (R) => { // cả quả cầu nghiêng theo trục
          THEM(R, new THREE.IcosahedronGeometry(0.42, 1), '#6fb7e9')
          BALL(R, 0.19, -0.1, 0.16, 0.2, '#7ccf8a'); BALL(R, 0.18, 0.2, -0.08, 0.17, '#7ccf8a'); BALL(R, 0.19, -0.05, 0.05, -0.27, '#7ccf8a') // ba mảng lục địa nhô nhẹ khỏi mặt cầu
          VOM(R, 0.2, 0, 0.33, 0, KEM, 6, 0.55) // chỏm băng
          VONG(R, 0.52, 0.035, 0, 0, 0, VANG, 6, PI, -PI / 2); HAT(R, 0.06, 0, 0.5, 0, VANG) // cung đỡ nửa vòng, chốt trục
        }, 0, 0, -0.4, 0, 0.76, 0)
      })
    },
  },
  {
    ma: 'gia-ve', ten: 'Giá vẽ', nhom: 'hoc', dat: 'san', rong: 2, sau: 1.8,
    ve: (P, o) => {
      const mau = mauCua(o)
      for (const s of [-1, 1]) HOPX(P, 0.1, 2.7, 0.1, s * 0.6, 1.3, 0.2, G3, -0.14, 0, s * 0.16)
      HOPX(P, 0.1, 2.6, 0.1, 0, 1.25, -0.4, G1, 0.3); BOX(P, 0.5, 0.1, 0.1, 0, 2.5, 0.02, G1)
      BOX(P, 1.6, 0.1, 0.28, 0, 0.95, 0.4, G1) // gờ đỡ
      HOPX(P, 1.5, 1.3, 0.08, 0, 1.66, 0.3, KEM, -0.14) // khung tranh
      const tr = (w, h, u, v, col, n = 0.05) => HOPX(P, w, h, 0.03, u, 1.66 + v * 0.99 + n * 0.14, 0.3 - v * 0.14 + n * 0.99, col, -0.14)
      tr(1.3, 0.6, 0, 0.26, '#bde0fe'); tr(1.3, 0.5, 0, -0.3, '#b9f0a8'); tr(0.26, 0.26, 0.35, 0.34, '#ffd23f', 0.07); tr(0.34, 0.42, -0.3, -0.08, mau, 0.07)
      BOX(P, 0.22, 0.1, 0.1, 0.5, 1.05, 0.46, '#ff6b8b'); BOX(P, 0.22, 0.1, 0.1, -0.45, 1.05, 0.46, '#6fb7e9') // tuýp màu
    },
  },
  {
    ma: 'cap-sach', ten: 'Cặp sách', nhom: 'hoc', dat: 'san', rong: 1.4, sau: 1,
    ve: (P, o) => {
      const mau = mauCua(o), dam = toi(mau, 0.72)
      BOX(P, 0.9, 0.9, 0.5, 0, 0.45, 0, mau); BOX(P, 0.74, 0.12, 0.4, 0, 0.96, 0, mau)
      BOX(P, 0.92, 0.34, 0.08, 0, 0.78, 0.26, dam); BOX(P, 0.14, 0.14, 0.05, 0, 0.62, 0.3, VANG) // nắp và khoá
      BOX(P, 0.66, 0.42, 0.12, 0, 0.27, 0.3, dam); BOX(P, 0.5, 0.05, 0.03, 0, 0.4, 0.37, KEM) // túi trước
      BOX(P, 0.34, 0.12, 0.1, 0, 1.08, 0, DEN) // quai xách
      for (const s of [-1, 1]) BOX(P, 0.16, 0.74, 0.08, s * 0.24, 0.5, -0.29, DEN) // dây đeo
      BOX(P, 0.12, 0.34, 0.34, 0.51, 0.2, 0, dam); CYL(P, 0.09, 0.09, 0.4, 0.53, 0.5, 0, NUOC, 6); CYL(P, 0.06, 0.06, 0.08, 0.53, 0.74, 0, KEM, 6) // bình nước bên hông
    },
  },

  // ───────────── PHÒNG KHÁCH ─────────────
  {
    ma: 'ghe-dai', ten: 'Ghế dài', nhom: 'khach', dat: 'san', rong: 4.2, sau: 1.8, ngoi: [[-1.05, 0.85, 0.2], [0, 0.85, 0.2], [1.05, 0.85, 0.2]],
    ve: (P, o) => {
      const mau = mauCua(o), dam = toi(mau, 0.8), sang = nhat(mau, 0.3)
      for (const z of [-0.55, 0.55]) BOX(P, 3.4, 0.15, 0.15, 0, 0.075, z, G0)
      BOX(P, 3.3, 0.5, 1.5, 0, 0.4, 0, mau); BOX(P, 3.3, 1.05, 0.4, 0, 1.17, -0.55, dam)
      for (const s of [-1, 1]) BOX(P, 0.4, 0.8, 1.5, s * 1.85, 0.55, 0, dam)
      for (let i = -1; i <= 1; i++) BOX(P, 1.04, 0.2, 1.06, i * 1.08, 0.75, 0.2, sang)
      HOPX(P, 0.55, 0.55, 0.2, -1.2, 1.15, -0.2, KEM, -0.3); HOPX(P, 0.55, 0.55, 0.2, 1.15, 1.15, -0.2, VANG, -0.3) // gối tựa
    },
  },
  {
    ma: 'ghe-don', ten: 'Ghế đơn', nhom: 'khach', dat: 'san', rong: 2, sau: 1.7, ngoi: [[0, 0.84, 0.15]],
    ve: (P, o) => {
      const mau = mauCua(o), dam = toi(mau, 0.8), sang = nhat(mau, 0.3)
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) BOX(P, 0.14, 0.22, 0.14, sx * 0.62, 0.11, sz * 0.5, G0)
      BOX(P, 1.3, 0.42, 1.3, 0, 0.43, 0, mau)
      BOX(P, 1.6, 1.5, 0.36, 0, 1.2, -0.6, dam); BOX(P, 1.1, 0.22, 0.36, 0, 2.06, -0.6, dam) // lưng cao hai bậc
      for (const s of [-1, 1]) BOX(P, 0.34, 0.62, 1.2, s * 0.8, 0.75, 0.05, dam)
      BOX(P, 1.2, 0.18, 1.05, 0, 0.73, 0.12, sang)
      HOPX(P, 0.5, 0.5, 0.18, 0, 1.15, -0.28, KEM, -0.3)
    },
  },
  {
    ma: 'ban-tra', ten: 'Bàn trà', nhom: 'khach', dat: 'san', rong: 2.8, sau: 1.6,
    ve: (P, o) => {
      const mau = mauCua(o)
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) BOX(P, 0.14, 0.5, 0.14, sx * 1.0, 0.25, sz * 0.45, G0)
      BOX(P, 2.4, 0.12, 1.3, 0, 0.56, 0, G3); BOX(P, 2.0, 0.08, 0.9, 0, 0.2, 0, G1)
      BOX(P, 1.0, 0.04, 0.66, -0.45, 0.64, 0, G0) // khay
      BALL(P, 0.2, -0.62, 0.83, 0, mau, 1, 0.85, 1); BOX(P, 0.2, 0.06, 0.06, -0.4, 0.86, 0, mau); BOX(P, 0.08, 0.07, 0.08, -0.62, 1.02, 0, KEM) // ấm trà
      for (const z of [-0.17, 0.17]) CYL(P, 0.085, 0.06, 0.11, -0.15, 0.715, z, KEM, 6)
      CYL(P, 0.28, 0.18, 0.07, 0.65, 0.655, 0, KEM, 8); BALL(P, 0.13, 0.6, 0.78, 0.05, '#ff9f43') // đĩa quả
    },
  },
  {
    ma: 'ke-tivi', ten: 'Kệ tivi', nhom: 'khach', dat: 'san', rong: 4.2, sau: 1.2,
    ve: (P, o) => {
      const mau = mauCua(o)
      for (const s of [-1, 1]) BOX(P, 0.16, 0.16, 0.9, s * 1.7, 0.08, 0, G0)
      BOX(P, 3.8, 0.62, 1.0, 0, 0.47, 0, G3); BOX(P, 4.0, 0.1, 1.08, 0, 0.83, 0, G1)
      for (const s of [-1, 1]) { BOX(P, 1.14, 0.48, 0.05, s * 1.25, 0.47, 0.51, mau); BOX(P, 0.08, 0.2, 0.06, s * 0.82, 0.47, 0.55, KEM) }
      BOX(P, 1.24, 0.48, 0.04, 0, 0.47, 0.5, G0) // hốc giữa
      BOX(P, 0.8, 0.14, 0.05, 0, 0.36, 0.53, DEN); BOX(P, 0.1, 0.05, 0.02, 0.28, 0.36, 0.56, '#7ccf8a') // đầu thu
      BOX(P, 0.7, 0.1, 0.05, 0, 0.58, 0.53, SACH[1])
    },
  },
  {
    ma: 'tivi', ten: 'Tivi', nhom: 'khach', dat: 'ban', rong: 3, sau: 0.6,
    ve: (P) => {
      BOX(P, 1.2, 0.06, 0.46, 0, 0.03, 0, XAM[0]); BOX(P, 0.3, 0.2, 0.1, 0, 0.15, 0, XAM[0])
      BOX(P, 2.7, 1.56, 0.12, 0, 1.02, 0, DEN); BOX(P, 2.52, 1.38, 0.04, 0, 1.03, 0.05, NUOC)
      BOX(P, 2.52, 0.42, 0.03, 0, 0.55, 0.07, '#7ccf8a') // đồi cỏ
      BOX(P, 0.34, 0.34, 0.03, 0.8, 1.38, 0.07, '#ffd23f') // mặt trời
      BOX(P, 0.7, 0.2, 0.03, -0.6, 1.3, 0.07, KEM); BOX(P, 0.4, 0.16, 0.03, -0.45, 1.44, 0.07, KEM) // mây
      BOX(P, 0.08, 0.05, 0.03, 1.2, 0.29, 0.065, '#ff6b8b') // đèn nguồn
    },
  },
  {
    ma: 'tham-tron', ten: 'Thảm tròn', nhom: 'khach', dat: 'san', rong: 4.2, sau: 4.2,
    ve: (P, o) => {
      const mau = mauCua(o)
      CYL(P, 2.0, 2.0, 0.04, 0, 0.02, 0, mau, 10); CYL(P, 1.6, 1.6, 0.05, 0, 0.025, 0, KEM, 10)
      CYL(P, 1.25, 1.25, 0.06, 0, 0.03, 0, nhat(mau, 0.45), 10); CYL(P, 0.55, 0.55, 0.07, 0, 0.035, 0, mau, 10)
    },
  },
  {
    ma: 'tham-chu-nhat', ten: 'Thảm chữ nhật', nhom: 'khach', dat: 'san', rong: 5, sau: 3.2,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 4.4, 0.04, 3.0, 0, 0.02, 0, mau); BOX(P, 4.0, 0.05, 2.6, 0, 0.025, 0, KEM); BOX(P, 3.7, 0.06, 2.3, 0, 0.03, 0, nhat(mau, 0.5))
      for (let i = -1; i <= 1; i++) HOPX(P, 0.7, 0.07, 0.7, i * 1.15, 0.035, 0, mau, 0, Math.PI / 4) // ba ô trám
      for (const s of [-1, 1]) for (let k = 0; k < 5; k++) BOX(P, 0.22, 0.03, 0.3, s * 2.31, 0.015, -1.2 + k * 0.6, KEM) // tua hai đầu
    },
  },
  {
    ma: 'dan-dien', ten: 'Đàn điện', nhom: 'khach', dat: 'san', rong: 3.2, sau: 2.6, ngoi: [[0, 0.72, 0.85]],
    ve: (P, o) => {
      const mau = mauCua(o)
      for (const s of [-1, 1]) HOPX(P, 0.1, 1.5, 0.1, 0, 0.55, -0.3, KL, 0, 0, s * 0.85) // chân chữ X
      for (const s of [-1, 1]) BOX(P, 0.12, 0.08, 0.9, s * 0.58, 0.04, -0.3, XAM[0])
      BOX(P, 2.7, 0.22, 0.8, 0, 1.11, -0.3, DEN); BOX(P, 2.4, 0.06, 0.42, 0, 1.24, -0.14, KEM) // thân đàn, phím trắng
      ;[-0.95, -0.5, 0, 0.5, 0.95].forEach((x, i) => BOX(P, i % 2 ? 0.34 : 0.22, 0.07, 0.24, x, 1.26, -0.23, DEN)) // phím đen
      BOX(P, 0.6, 0.04, 0.14, -0.8, 1.23, -0.56, mau); BOX(P, 0.9, 0.04, 0.1, 0.5, 1.23, -0.56, XAM[2]) // màn hình, dãy nút
      HOPX(P, 1.0, 0.6, 0.04, 0, 1.52, -0.72, KEM, -0.25) // bản nhạc
      HOPX(P, 0.7, 0.06, 0.03, 0, 1.626, -0.711, DEN, -0.25); HOPX(P, 0.7, 0.06, 0.03, 0, 1.451, -0.666, DEN, -0.25)
      BOX(P, 1.0, 0.16, 0.6, 0, 0.64, 0.85, mau); for (const s of [-1, 1]) BOX(P, 0.1, 0.56, 0.5, s * 0.38, 0.28, 0.85, DEN) // ghế đàn
    },
  },
  {
    ma: 'loa', ten: 'Loa', nhom: 'khach', dat: 'san', rong: 1.5, sau: 1.2,
    ve: (P, o) => {
      const mau = mauCua(o)
      for (const s of [-1, 1]) BOX(P, 0.16, 0.12, 0.9, s * 0.38, 0.06, 0, DEN)
      BOX(P, 1.1, 2.3, 0.95, 0, 1.27, 0, G0); BOX(P, 0.94, 2.14, 0.04, 0, 1.27, 0.485, XAM[0])
      TRUZ(P, 0.34, 0.38, 0.06, 0, 0.78, 0.53, DEN, 8); TRUZ(P, 0.13, 0.13, 0.05, 0, 0.78, 0.57, KL, 6) // loa trầm
      TRUZ(P, 0.24, 0.27, 0.06, 0, 1.58, 0.53, DEN, 8); TRUZ(P, 0.1, 0.1, 0.05, 0, 1.58, 0.57, KL, 6) // loa giữa
      TRUZ(P, 0.11, 0.11, 0.06, 0, 2.08, 0.53, mau, 6); BOX(P, 0.94, 0.07, 0.05, 0, 0.27, 0.5, mau)
    },
  },
  {
    ma: 'ghe-luoi', ten: 'Ghế lười', nhom: 'khach', dat: 'san', rong: 2.2, sau: 2.2, ngoi: [[0, 0.8, 0.2]],
    ve: (P, o) => {
      const mau = mauCua(o), dam = toi(mau, 0.8)
      const cuc = (r, x, y, z, col, sx, sy, sz) => { const g = new THREE.IcosahedronGeometry(r, 1); g.scale(sx, sy, sz); g.translate(x, y, z); THEM(P, g, col) } // cục tròn 80 mặt
      cuc(1.0, 0, 0.5, 0.1, mau, 1, 0.5, 1); cuc(0.85, 0, 0.95, -0.45, dam, 1, 0.95, 0.6)
      BALL(P, 0.55, 0, 0.88, 0.3, nhat(mau, 0.3), 1.1, 0.25, 0.9) // chỗ lõm ngồi
      BOX(P, 0.24, 0.14, 0.2, 0, 1.8, -0.45, dam) // quai xách
    },
  },
  {
    ma: 'tu-trung-bay', ten: 'Tủ trưng bày', nhom: 'khach', dat: 'san', rong: 2.8, sau: 1.1,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 2.4, 0.9, 0.9, 0, 0.45, 0, G1)
      for (const s of [-1, 1]) { BOX(P, 1.06, 0.66, 0.05, s * 0.58, 0.45, 0.46, G4); BOX(P, 0.08, 0.2, 0.06, s * 0.14, 0.45, 0.5, KEM) }
      BOX(P, 2.4, 2.3, 0.08, 0, 2.05, -0.41, MAU.duong)
      for (const s of [-1, 1]) BOX(P, 0.1, 2.3, 0.9, s * 1.15, 2.05, 0, G1)
      BOX(P, 2.6, 0.12, 1.0, 0, 3.26, 0, G1); BOX(P, 2.2, 0.06, 0.8, 0, 2.05, 0, G3)
      CYL(P, 0.2, 0.08, 0.34, -0.6, 1.2, 0.1, VANG, 6); BOX(P, 0.26, 0.12, 0.26, -0.6, 0.96, 0.1, G0) // cúp nhỏ
      BOX(P, 0.5, 0.4, 0.06, 0.5, 1.1, 0.1, mau); BOX(P, 0.4, 0.3, 0.02, 0.5, 1.1, 0.135, KEM) // khung ảnh
      CYL(P, 0.14, 0.2, 0.42, -0.55, 2.29, 0.1, mau, 6); BALL(P, 0.2, 0.2, 2.26, 0.1, '#ff9f43'); BOX(P, 0.36, 0.3, 0.36, 0.72, 2.23, 0.1, NUOC) // lọ, quả cầu, hộp
    },
  },
  {
    ma: 'quat-cay', ten: 'Quạt cây', nhom: 'khach', dat: 'san', rong: 1.8, sau: 1.4,
    ve: (P, o) => {
      const mau = mauCua(o)
      CYL(P, 0.5, 0.56, 0.12, 0, 0.06, 0, KEM, 8); CYL(P, 0.07, 0.07, 1.7, 0, 0.95, 0, KL, 6)
      BOX(P, 0.24, 0.34, 0.24, 0, 1.15, 0, KEM); TRUZ(P, 0.2, 0.26, 0.4, 0, 2.1, -0.2, KEM, 6) // hộp nút, mô tơ
      TRUZ(P, 0.74, 0.74, 0.06, 0, 2.1, 0.03, KL, 10); TRUZ(P, 0.64, 0.64, 0.04, 0, 2.1, 0.07, nhat(mau, 0.75), 10) // vành lồng, mặt lồng
      for (let k = 0; k < 3; k++) { const a = k * Math.PI * 2 / 3 + 0.3; HOPX(P, 0.3, 0.52, 0.04, -Math.sin(a) * 0.3, 2.1 + Math.cos(a) * 0.3, 0.1, mau, 0, 0, a) } // ba cánh
      TRUZ(P, 0.12, 0.12, 0.1, 0, 2.1, 0.13, VANG, 6)
    },
  },

  // ───────────── BẾP VÀ BÀN ĂN ─────────────
  {
    ma: 'bep', ten: 'Bếp', nhom: 'bep', dat: 'san', rong: 2.8, sau: 1.6,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 2.3, 1.05, 1.2, 0, 0.525, 0, KEM); BOX(P, 2.3, 0.06, 1.2, 0, 1.08, 0, XAM[0]); BOX(P, 2.3, 0.5, 0.12, 0, 1.3, -0.54, KEM)
      BOX(P, 1.8, 0.6, 0.05, 0, 0.42, 0.61, XAM[1]); BOX(P, 1.3, 0.32, 0.03, 0, 0.42, 0.635, '#ffb703'); BOX(P, 1.6, 0.07, 0.1, 0, 0.8, 0.67, KL) // cửa lò, kính, tay nắm
      for (let k = 0; k < 3; k++) BOX(P, 0.16, 0.12, 0.06, -0.6 + k * 0.6, 0.95, 0.62, mau) // núm
      CYL(P, 0.24, 0.24, 0.04, -0.55, 1.13, 0.28, XAM[2], 6) // bếp trống
      CYL(P, 0.32, 0.3, 0.32, -0.55, 1.27, -0.22, mau, 6); BOX(P, 0.84, 0.06, 0.1, -0.55, 1.36, -0.22, DEN); BOX(P, 0.14, 0.1, 0.14, -0.55, 1.48, -0.22, DEN) // nồi, quai, núm vung
      CYL(P, 0.3, 0.24, 0.1, 0.55, 1.16, 0.2, DEN, 6); BOX(P, 0.1, 0.06, 0.4, 0.55, 1.18, 0.62, G0) // chảo, cán
      BOX(P, 0.26, 0.02, 0.26, 0.55, 1.22, 0.2, KEM); BOX(P, 0.1, 0.03, 0.1, 0.55, 1.235, 0.2, '#ffb703') // trứng ốp
    },
  },
  {
    ma: 'tu-lanh', ten: 'Tủ lạnh', nhom: 'bep', dat: 'san', rong: 2, sau: 1.5,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 1.5, 0.1, 1.1, 0, 0.05, 0, DEN); BOX(P, 1.6, 2.9, 1.2, 0, 1.55, 0, XAM[3])
      BOX(P, 1.6, 0.95, 0.1, 0, 2.5, 0.64, mau); BOX(P, 1.6, 1.8, 0.1, 0, 1.05, 0.64, mau) // ngăn đá, ngăn mát
      BOX(P, 0.1, 0.5, 0.12, -0.6, 2.4, 0.73, KL); BOX(P, 0.1, 0.8, 0.12, -0.6, 1.45, 0.73, KL)
      BOX(P, 0.34, 0.4, 0.02, 0.3, 1.5, 0.7, KEM) // tờ giấy nhớ
      BOX(P, 0.14, 0.14, 0.04, 0.3, 1.74, 0.71, '#ff6b8b'); BOX(P, 0.16, 0.12, 0.04, 0.1, 1.05, 0.71, '#ffd23f'); BOX(P, 0.12, 0.16, 0.04, 0.5, 0.95, 0.71, '#7ccf8a') // nam châm
    },
  },
  {
    ma: 'bon-rua', ten: 'Bồn rửa', nhom: 'bep', dat: 'san', rong: 2.8, sau: 1.5,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 2.3, 1.0, 1.2, 0, 0.5, 0, G3); BOX(P, 2.4, 0.1, 1.3, 0, 1.05, 0, MAU.da[3]); BOX(P, 2.4, 0.5, 0.1, 0, 1.35, -0.6, '#bde0fe')
      for (const s of [-1, 1]) { BOX(P, 1.0, 0.76, 0.05, s * 0.55, 0.5, 0.61, G4); BOX(P, 0.08, 0.2, 0.06, s * 0.14, 0.6, 0.65, KEM) }
      BOX(P, 1.2, 0.03, 0.78, -0.4, 1.11, 0.05, KL); BOX(P, 1.0, 0.03, 0.58, -0.4, 1.125, 0.05, NUOC) // lòng bồn, nước
      BOX(P, 0.1, 0.5, 0.1, -0.4, 1.35, -0.45, KL); BOX(P, 0.1, 0.08, 0.4, -0.4, 1.6, -0.3, KL) // vòi
      BOX(P, 0.12, 0.1, 0.12, -0.65, 1.15, -0.45, '#ff6b8b'); BOX(P, 0.12, 0.1, 0.12, -0.15, 1.15, -0.45, '#6fb7e9')
      BOX(P, 0.6, 0.08, 0.8, 0.8, 1.14, 0, mau) // khay úp bát
      for (let k = 0; k < 3; k++) BOX(P, 0.42, 0.34, 0.05, 0.8, 1.35, -0.22 + k * 0.2, KEM) // đĩa dựng
    },
  },
  {
    ma: 'ban-an', ten: 'Bàn ăn', nhom: 'bep', dat: 'san', rong: 3.8, sau: 2.2,
    ve: (P, o) => {
      const mau = mauCua(o)
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) BOX(P, 0.18, 0.96, 0.18, sx * 1.4, 0.48, sz * 0.75, G1)
      BOX(P, 3.3, 0.14, 1.9, 0, 1.03, 0, G3)
      BOX(P, 3.34, 0.02, 0.7, 0, 1.11, 0, mau); for (const s of [-1, 1]) BOX(P, 0.02, 0.26, 0.7, s * 1.66, 0.99, 0, mau) // khăn trải dọc bàn
      CYL(P, 0.34, 0.22, 0.2, 0, 1.22, 0, KEM, 8); BOX(P, 0.4, 0.02, 0.4, 0, 1.33, 0, '#ff9f43', Math.PI / 4) // tô canh
      for (const [x, z] of [[-0.9, 0.6], [0.9, 0.6], [-0.9, -0.6], [0.9, -0.6]]) CYL(P, 0.24, 0.16, 0.05, x, 1.125, z, KEM, 6) // bốn đĩa
    },
  },
  {
    ma: 'ghe-an', ten: 'Ghế ăn', nhom: 'bep', dat: 'san', rong: 1.2, sau: 1.2, ngoi: [[0, 0.8, 0.02]],
    ve: (P, o) => {
      const mau = mauCua(o)
      for (const s of [-1, 1]) { BOX(P, 0.1, 0.62, 0.1, s * 0.38, 0.31, 0.38, G1); BOX(P, 0.1, 1.9, 0.1, s * 0.38, 0.95, -0.38, G1) }
      BOX(P, 0.95, 0.1, 0.95, 0, 0.67, 0, G3); BOX(P, 0.8, 0.08, 0.8, 0, 0.76, 0.03, mau)
      BOX(P, 0.7, 0.22, 0.06, 0, 1.75, -0.38, G3); BOX(P, 0.7, 0.14, 0.06, 0, 1.3, -0.38, G3) // hai thanh tựa
    },
  },
  {
    ma: 'ke-bat-dia', ten: 'Kệ bát đĩa', nhom: 'bep', dat: 'tuong', rong: 3, sau: 0.7,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 2.7, 1.5, 0.06, 0, 2.75, 0.03, G4)
      for (const s of [-1, 1]) BOX(P, 0.08, 1.0, 0.5, s * 1.31, 2.5, 0.28, G1)
      BOX(P, 2.7, 0.08, 0.56, 0, 2.04, 0.3, G1); BOX(P, 2.7, 0.08, 0.5, 0, 2.96, 0.28, G1) // hai tầng, không có nóc để thấy đĩa
      BOX(P, 2.7, 0.05, 0.05, 0, 3.12, 0.5, G1) // thanh chắn đĩa
      for (let k = 0; k < 3; k++) TRUZ(P, 0.33, 0.33, 0.05, -0.8 + k * 0.8, 3.33, 0.2, k === 1 ? mau : KEM, 8) // đĩa dựng tầng trên
      CYL(P, 0.24, 0.14, 0.16, -0.8, 2.16, 0.28, KEM, 6); CYL(P, 0.24, 0.14, 0.16, -0.8, 2.28, 0.28, mau, 6) // chồng bát
      BOX(P, 0.22, 0.24, 0.22, 0.1, 2.2, 0.3, '#ff8fab'); BOX(P, 0.22, 0.24, 0.22, 0.7, 2.2, 0.3, '#ffd23f') // cốc
    },
  },
  {
    ma: 'lo-vi-song', ten: 'Lò vi sóng', nhom: 'bep', dat: 'ban', rong: 1.8, sau: 1.1,
    ve: (P, o) => {
      const mau = mauCua(o)
      for (const s of [-1, 1]) BOX(P, 0.14, 0.06, 0.8, s * 0.55, 0.03, 0, DEN)
      BOX(P, 1.5, 0.84, 0.95, 0, 0.48, 0, mau)
      BOX(P, 0.96, 0.6, 0.04, -0.2, 0.48, 0.48, XAM[0]); BOX(P, 0.74, 0.4, 0.03, -0.2, 0.48, 0.5, '#ffd98a') // cửa kính đang sáng đèn
      BOX(P, 0.3, 0.14, 0.03, -0.2, 0.36, 0.52, '#ff9f43') // món đang hâm
      BOX(P, 0.07, 0.56, 0.08, 0.34, 0.48, 0.52, KL) // tay nắm
      BOX(P, 0.3, 0.66, 0.04, 0.56, 0.48, 0.48, KEM); BOX(P, 0.22, 0.12, 0.03, 0.56, 0.7, 0.5, '#7ccf8a'); TRUZ(P, 0.09, 0.09, 0.06, 0.56, 0.36, 0.52, XAM[1], 6) // bảng nút
      BOX(P, 0.08, 0.06, 0.03, 0.5, 0.54, 0.5, '#ff6b8b'); BOX(P, 0.08, 0.06, 0.03, 0.62, 0.54, 0.5, XAM[2])
    },
  },
  {
    ma: 'binh-nuoc', ten: 'Bình nước', nhom: 'bep', dat: 'san', rong: 1.3, sau: 1.1,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 0.95, 1.5, 0.85, 0, 0.75, 0, KEM)
      BOX(P, 0.7, 0.5, 0.04, 0, 0.32, 0.43, mau); BOX(P, 0.7, 0.44, 0.04, 0, 1.08, 0.42, XAM[3]) // cửa ngăn dưới, hốc vòi
      BOX(P, 0.12, 0.14, 0.14, -0.16, 1.16, 0.48, '#ff6b8b'); BOX(P, 0.12, 0.14, 0.14, 0.16, 1.16, 0.48, '#6fb7e9') // vòi nóng, vòi lạnh
      BOX(P, 0.66, 0.06, 0.24, 0, 0.86, 0.5, KL); CYL(P, 0.07, 0.055, 0.12, 0.16, 0.95, 0.5, mau, 6) // khay hứng, cốc
      CYL(P, 0.2, 0.32, 0.14, 0, 1.57, 0, NUOC, 8); CYL(P, 0.38, 0.38, 0.72, 0, 2.0, 0, NUOC, 8); CYL(P, 0.2, 0.38, 0.14, 0, 2.43, 0, '#bfe6ff', 8) // bình úp ngược
    },
  },

  // ───────────── ĐỒ TRANG TRÍ VÀ ĐỒ KHOE ─────────────
  {
    ma: 'chau-cay-canh', ten: 'Chậu cây cảnh', nhom: 'trang-tri', dat: 'san', rong: 2, sau: 1.2,
    ve: (P) => {
      CYL(P, 0.42, 0.3, 0.6, 0, 0.3, 0, G3, 8); CYL(P, 0.47, 0.47, 0.1, 0, 0.6, 0, G2, 8); CYL(P, 0.07, 0.07, 0.5, 0, 0.9, 0, G0, 6) // chậu, vành, thân
      BALL(P, 0.62, 0, 1.45, 0, MAU.la[1], 1, 1.1, 1); BALL(P, 0.42, -0.42, 1.2, 0.15, MAU.la[0]); BALL(P, 0.4, 0.42, 1.3, -0.1, MAU.la[2]); BALL(P, 0.36, 0.05, 1.95, 0.05, MAU.la[3]) // bốn cụm lá
    },
  },
  {
    ma: 'tranh-phong-canh', ten: 'Tranh phong cảnh', nhom: 'trang-tri', dat: 'tuong', rong: 2.8, sau: 0.3,
    ve: (P) => {
      BOX(P, 2.5, 1.7, 0.08, 0, 3.0, 0.04, G1); BOX(P, 2.2, 1.4, 0.04, 0, 3.0, 0.08, '#bde0fe')
      GABLE(P, 1.3, 0.85, 0.03, -0.4, 2.75, 0.115, '#8fa8d0'); GABLE(P, 1.0, 0.6, 0.03, 0.45, 2.75, 0.115, '#a9bfe0') // hai ngọn núi
      GABLE(P, 0.43, 0.28, 0.03, -0.4, 3.32, 0.13, KEM) // tuyết trên đỉnh
      BOX(P, 2.2, 0.45, 0.04, 0, 2.525, 0.12, '#7ccf8a') // đồng cỏ
      BOX(P, 0.3, 0.22, 0.03, 0.7, 2.6, 0.15, KEM); GABLE(P, 0.4, 0.18, 0.03, 0.7, 2.71, 0.15, '#ff7b54') // căn nhà nhỏ
      TRUZ(P, 0.2, 0.2, 0.03, 0.75, 3.42, 0.115, '#ffd23f', 8); BOX(P, 0.5, 0.14, 0.03, -0.1, 3.52, 0.115, KEM) // mặt trời, mây
    },
  },
  {
    ma: 'tranh-hoa', ten: 'Tranh hoa', nhom: 'trang-tri', dat: 'tuong', rong: 1.8, sau: 0.3,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 1.4, 1.9, 0.08, 0, 3.0, 0.04, VANG); BOX(P, 1.14, 1.64, 0.04, 0, 3.0, 0.08, KEM)
      BOX(P, 1.14, 0.3, 0.03, 0, 2.33, 0.105, GIAY); BOX(P, 0.4, 0.46, 0.03, 0, 2.62, 0.12, '#6fb7e9') // mặt bàn, lọ
      HOPX(P, 0.06, 0.5, 0.02, 0, 3.1, 0.105, MAU.la[0]); for (const s of [-1, 1]) HOPX(P, 0.06, 0.5, 0.02, s * 0.17, 3.025, 0.105, MAU.la[0], 0, 0, -s * 0.77) // ba cuống
      BALL(P, 0.2, 0, 3.42, 0.12, mau, 1, 1, 0.25); BALL(P, 0.18, -0.34, 3.2, 0.12, '#ffd23f', 1, 1, 0.25); BALL(P, 0.18, 0.34, 3.2, 0.12, '#ff8fab', 1, 1, 0.25)
    },
  },
  {
    ma: 'tranh-bo-ba', ten: 'Bộ ba tranh nhỏ', nhom: 'trang-tri', dat: 'tuong', rong: 3.4, sau: 0.3,
    ve: (P, o) => {
      const k0 = Math.floor(o.R() * 10), m = (i) => (i === 1 && o.mau) || tuoiThu(o, i, k0)
      ;[[-1.1, 3.25], [0, 2.95], [1.1, 3.25]].forEach(([x, y], i) => { BOX(P, 0.95, 0.95, 0.08, x, y, 0.04, i === 1 ? G0 : KEM); BOX(P, 0.75, 0.75, 0.04, x, y, 0.08, nhat(m(i), 0.75)) })
      GABLE(P, 0.5, 0.42, 0.03, -1.1, 3.04, 0.115, m(0)); TRUZ(P, 0.22, 0.22, 0.03, 0, 2.95, 0.115, m(1), 8); HOPX(P, 0.34, 0.34, 0.03, 1.1, 3.25, 0.115, m(2), 0, 0, Math.PI / 4) // tam giác, tròn, trám
    },
  },
  {
    ma: 'dong-ho-treo-tuong', ten: 'Đồng hồ treo tường', nhom: 'trang-tri', dat: 'tuong', rong: 1.6, sau: 0.3,
    ve: (P, o) => {
      const mau = mauCua(o), kim = (dai, rong, a) => HOPX(P, rong, dai, 0.02, -Math.sin(a) * dai / 2, 3.3 + Math.cos(a) * dai / 2, 0.13, DEN, 0, 0, a)
      TRUZ(P, 0.62, 0.62, 0.1, 0, 3.3, 0.05, mau, 10); TRUZ(P, 0.5, 0.5, 0.04, 0, 3.3, 0.1, KEM, 10)
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; BOX(P, k % 2 ? 0.12 : 0.06, k % 2 ? 0.06 : 0.12, 0.02, Math.sin(a) * 0.4, 3.3 + Math.cos(a) * 0.4, 0.125, XAM[1]) } // vạch 12, 3, 6, 9
      kim(0.28, 0.08, Math.PI / 3); kim(0.42, 0.06, -Math.PI / 3); BOX(P, 0.1, 0.1, 0.03, 0, 3.3, 0.14, '#ff6b8b') // kim chỉ 10 giờ 10
      BOX(P, 0.06, 0.55, 0.04, 0, 2.45, 0.04, G0); TRUZ(P, 0.14, 0.14, 0.05, 0, 2.15, 0.05, VANG, 6) // quả lắc
    },
  },
  {
    ma: 'be-ca', ten: 'Bể cá', nhom: 'trang-tri', dat: 'san', rong: 2.6, sau: 1.2,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 2.1, 0.9, 0.9, 0, 0.45, 0, G1); for (const s of [-1, 1]) BOX(P, 0.92, 0.66, 0.05, s * 0.5, 0.45, 0.46, G4)
      BOX(P, 2.2, 0.1, 1.0, 0, 0.95, 0, DEN); BOX(P, 2.0, 0.95, 0.85, 0, 1.475, 0, NUOC) // đế bể, nước
      BOX(P, 2.2, 0.12, 0.5, 0, 2.0, -0.25, mau) // nắp che nửa sau
      BOX(P, 2.0, 0.16, 0.03, 0, 1.08, 0.43, MAU.cat) // sỏi
      for (const [x, h] of [[-0.75, 0.5], [0.8, 0.36]]) BOX(P, 0.12, h, 0.03, x, 1.16 + h / 2, 0.435, MAU.la[0]) // rong
      for (const [x, y, m, s] of [[-0.3, 1.6, '#ff9f43', 1], [0.35, 1.35, '#ffd23f', -1], [0.5, 1.75, '#ff6b8b', 1]]) { BOX(P, 0.3, 0.2, 0.04, x, y, 0.44, m); BOX(P, 0.1, 0.24, 0.04, x - s * 0.2, y, 0.44, m) } // ba con cá
      BOX(P, 0.34, 0.03, 0.18, 0.3, 1.96, 0.2, '#ff9f43') // con cá nhìn từ trên xuống
      BOX(P, 0.08, 0.08, 0.03, -0.55, 1.7, 0.435, KEM); BOX(P, 0.06, 0.06, 0.03, -0.5, 1.84, 0.435, KEM) // bọt
    },
  },
  {
    ma: 'ke-cup', ten: 'Kệ cúp ba bậc', nhom: 'trang-tri', dat: 'san', rong: 2.8, sau: 1.1,
    ve: (P, o) => {
      const mau = mauCua(o), DONG = '#d98a4e'
      BOX(P, 2.75, 0.08, 1.05, 0, 0.04, 0, mau) // thảm đế
      BOX(P, 0.85, 1.4, 0.85, 0, 0.74, 0, KEM); BOX(P, 0.85, 1.05, 0.85, -0.85, 0.565, 0, toi(KEM, 0.95)); BOX(P, 0.85, 0.75, 0.85, 0.85, 0.415, 0, toi(KEM, 0.9)) // ba bậc
      BOX(P, 0.6, 0.5, 0.03, 0, 1.0, 0.435, VANG); BOX(P, 0.6, 0.44, 0.03, -0.85, 0.7, 0.435, KL); BOX(P, 0.6, 0.38, 0.03, 0.85, 0.46, 0.435, DONG) // biển hạng vàng, bạc, đồng
      BOX(P, 0.34, 0.1, 0.34, 0, 1.49, 0, G0); CYL(P, 0.05, 0.08, 0.18, 0, 1.63, 0, VANG, 6); CYL(P, 0.26, 0.1, 0.36, 0, 1.9, 0, VANG, 6) // cúp vàng
      for (const s of [-1, 1]) BOX(P, 0.1, 0.22, 0.06, s * 0.3, 1.92, 0, VANG)
      BOX(P, 0.28, 0.1, 0.28, -0.85, 1.14, 0, G0); CYL(P, 0.2, 0.07, 0.34, -0.85, 1.36, 0, KL, 6) // cúp bạc
      BOX(P, 0.28, 0.14, 0.28, 0.85, 0.86, 0, G0); TRUZ(P, 0.19, 0.19, 0.07, 0.85, 1.12, 0, DONG, 6) // huy chương đồng
    },
  },
  {
    ma: 'cup', ten: 'Cúp', nhom: 'trang-tri', dat: 'ban', rong: 1.1, sau: 0.7,
    ve: (P) => {
      BOX(P, 0.5, 0.14, 0.5, 0, 0.07, 0, G0); BOX(P, 0.38, 0.16, 0.38, 0, 0.22, 0, G1); BOX(P, 0.26, 0.1, 0.02, 0, 0.22, 0.2, VANG) // đế, biển tên
      CYL(P, 0.06, 0.1, 0.22, 0, 0.41, 0, VANG, 6); CYL(P, 0.32, 0.12, 0.46, 0, 0.75, 0, VANG, 8); CYL(P, 0.36, 0.36, 0.05, 0, 1.0, 0, VANG, 8)
      for (const s of [-1, 1]) { BOX(P, 0.16, 0.07, 0.07, s * 0.38, 0.9, 0, VANG); BOX(P, 0.07, 0.3, 0.07, s * 0.44, 0.76, 0, VANG); BOX(P, 0.14, 0.07, 0.07, s * 0.36, 0.62, 0, VANG) } // hai quai
      HOPX(P, 0.16, 0.16, 0.03, 0, 0.8, 0.26, KEM, 0, 0, Math.PI / 4)
    },
  },
  {
    ma: 'gau-bong', ten: 'Gấu bông', nhom: 'trang-tri', dat: 'san', rong: 1.3, sau: 1.3,
    ve: (P, o) => {
      const mau = mauCua(o), LONG = '#c98b5e', BUNG = '#f3d9bb'
      BOX(P, 0.66, 0.62, 0.52, 0, 0.37, 0, LONG); BOX(P, 0.38, 0.36, 0.04, 0, 0.33, 0.27, BUNG); BOX(P, 0.78, 0.64, 0.62, 0, 0.98, 0.02, LONG) // thân, bụng, đầu
      for (const s of [-1, 1]) {
        BOX(P, 0.24, 0.22, 0.14, s * 0.33, 1.36, 0, LONG); BOX(P, 0.08, 0.1, 0.03, s * 0.19, 1.06, 0.34, DEN) // tai, mắt
        BOX(P, 0.26, 0.26, 0.46, s * 0.22, 0.13, 0.42, LONG); BOX(P, 0.16, 0.16, 0.03, s * 0.22, 0.13, 0.66, BUNG) // chân duỗi, đệm chân
        BOX(P, 0.2, 0.42, 0.22, s * 0.43, 0.46, 0.1, LONG) // tay
      }
      BOX(P, 0.32, 0.22, 0.1, 0, 0.88, 0.36, BUNG); BOX(P, 0.12, 0.08, 0.04, 0, 0.94, 0.42, DEN); BOX(P, 0.4, 0.14, 0.06, 0, 0.67, 0.29, mau) // mõm, mũi, nơ
    },
  },
  {
    ma: 'den-cay', ten: 'Đèn cây', nhom: 'trang-tri', dat: 'san', rong: 1.6, sau: 1.6,
    ve: (P, o) => {
      const mau = mauCua(o)
      CYL(P, 0.42, 0.48, 0.1, 0, 0.05, 0, G0, 8); CYL(P, 0.06, 0.06, 2.3, 0, 1.25, 0, KL, 6)
      CYL(P, 0.42, 0.7, 0.75, 0, 2.7, 0, mau, 8); CYL(P, 0.44, 0.44, 0.04, 0, 3.09, 0, KEM, 8) // chụp đèn
      CYL(P, 0.5, 0.5, 0.05, 0, 2.31, 0, MAU.denVang, 8) // ánh sáng dưới chụp
      BOX(P, 0.04, 0.4, 0.04, 0.3, 2.1, 0, KEM); BOX(P, 0.1, 0.1, 0.1, 0.3, 1.88, 0, VANG) // dây giật
    },
  },
  {
    ma: 'den-day', ten: 'Đèn dây', nhom: 'trang-tri', dat: 'tuong', rong: 4.6, sau: 0.3,
    ve: (P, o) => {
      const k0 = Math.floor(o.R() * 10), diem = [[-2.1, 4.3], [-1.4, 3.95], [-0.7, 3.95], [0, 4.3], [0.7, 3.95], [1.4, 3.95], [2.1, 4.3]]
      for (let i = 0; i < 6; i++) { const [x0, y0] = diem[i], [x1, y1] = diem[i + 1], dx = x1 - x0, dy = y1 - y0; HOPX(P, Math.hypot(dx, dy) + 0.04, 0.05, 0.05, (x0 + x1) / 2, (y0 + y1) / 2, 0.06, DEN, 0, 0, Math.atan2(dy, dx)) } // dây võng hai nhịp
      diem.forEach(([x, y], i) => BALL(P, 0.16, x, y - 0.17, 0.1, o.mau && i % 2 ? o.mau : tuoiThu(o, i, k0), 0.85, 1.1, 0.85)) // bảy bóng
      for (const x of [-2.1, 0, 2.1]) BOX(P, 0.1, 0.1, 0.1, x, 4.34, 0.05, KEM) // đinh treo
    },
  },
  {
    ma: 'khung-anh-lop', ten: 'Khung ảnh lớp', nhom: 'trang-tri', dat: 'tuong', rong: 3.2, sau: 0.3,
    ve: (P, o) => {
      const mau = mauCua(o), k0 = Math.floor(o.R() * 10), DA = ['#ffe0c2', '#f6cfa8', '#ffd9b8']
      BOX(P, 2.9, 1.9, 0.08, 0, 3.0, 0.04, mau); BOX(P, 2.6, 1.6, 0.04, 0, 3.0, 0.08, '#bde0fe'); BOX(P, 2.6, 0.3, 0.03, 0, 2.35, 0.105, '#b9f0a8') // khung, nền trời, sân cỏ
      ;[-0.9, -0.3, 0.3, 0.9].forEach((x, i) => { BOX(P, 0.42, 0.4, 0.03, x, 2.98, 0.105, tuoiThu(o, i, k0)); BOX(P, 0.3, 0.3, 0.04, x, 3.32, 0.11, DA[i % 3]) }) // hàng sau bốn bạn
      ;[-0.6, 0, 0.6].forEach((x, i) => { BOX(P, 0.46, 0.4, 0.04, x, 2.56, 0.13, tuoiThu(o, i + 4, k0)); BOX(P, 0.33, 0.33, 0.05, x, 2.92, 0.135, DA[(i + 1) % 3]) }) // hàng trước ba bạn
      BOX(P, 1.1, 0.12, 0.03, 0, 2.125, 0.095, KEM) // biển tên lớp
    },
  },
  {
    ma: 'long-chim', ten: 'Lồng chim', nhom: 'trang-tri', dat: 'san', rong: 1.5, sau: 1.5,
    ve: (P, o) => {
      const mau = mauCua(o)
      CYL(P, 0.4, 0.46, 0.08, 0, 0.04, 0, G0, 6); CYL(P, 0.05, 0.05, 1.3, 0, 0.72, 0, G1, 6) // chân đứng
      CYL(P, 0.55, 0.5, 0.12, 0, 1.42, 0, mau, 8) // khay đáy
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6; BOX(P, 0.07, 0.95, 0.07, Math.sin(a) * 0.48, 1.95, Math.cos(a) * 0.48, KEM) } // nan lồng
      CYL(P, 0.08, 0.55, 0.34, 0, 2.59, 0, mau, 8); BOX(P, 0.14, 0.14, 0.05, 0, 2.82, 0, VANG) // nóc, móc
      BOX(P, 0.9, 0.05, 0.05, 0, 1.78, 0, G3) // cầu đậu
      BOX(P, 0.32, 0.3, 0.4, 0, 1.95, 0.02, '#ffd23f'); BOX(P, 0.12, 0.1, 0.12, 0, 1.97, 0.26, '#ff7b54') // chim, mỏ
    },
  },
  {
    ma: 'bong-bay', ten: 'Chùm bóng bay', nhom: 'trang-tri', dat: 'san', rong: 1.9, sau: 1.4,
    ve: (P, o) => {
      const k0 = Math.floor(o.R() * 10)
      BOX(P, 0.4, 0.34, 0.4, 0, 0.17, 0, GIAY); BOX(P, 0.44, 0.08, 0.12, 0, 0.3, 0, '#ff6b8b'); BOX(P, 0.12, 0.08, 0.44, 0, 0.3, 0, '#ff6b8b') // hộp quà giữ bóng
      ;[[-0.5, 2.5, 0], [0.05, 2.95, -0.1], [0.55, 2.4, 0.1]].forEach(([x, y, z], i) => {
        const m = i === 1 && o.mau ? o.mau : tuoiThu(o, i, k0), dy = y - 0.84, d = Math.hypot(x, dy)
        HOPX(P, 0.05, d, 0.05, x / 2, 0.34 + dy / 2, z / 2, KEM, 0, 0, -Math.atan2(x, dy)) // dây
        BALL(P, 0.46, x, y, z, m, 1, 1.15, 1); BOX(P, 0.12, 0.1, 0.12, x, y - 0.5, z, m) // bóng, nút buộc
      })
    },
  },

  // ───────────── CỬA SỔ VÀ RÈM (treo tường; cửa không khoét tường nên mỗi cửa tự vẽ cảnh ngoài trời sau lớp kính) ─────────────
  {
    ma: 'cua-so-vuong', ten: 'Cửa sổ vuông', nhom: 'cua-so', dat: 'tuong', rong: 2.8, sau: 0.5,
    ve: (P, o) => {
      const mau = o.mau || KEM
      BOX(P, 2.4, 2.4, 0.12, 0, 3.0, 0.06, mau); TAMZ(P, 2.04, 2.04, 0, 3.0, 0.125, TROI) // khung, trời sau kính
      MATZ(P, 0.26, 0.55, 3.62, 0.13, '#ffd23f', 8); BOX(P, 0.7, 0.2, 0.02, -0.42, 3.42, 0.135, KEM); BOX(P, 0.4, 0.16, 0.02, -0.3, 3.58, 0.135, KEM) // mặt trời, mây
      GABLE(P, 1.5, 0.8, 0.012, -0.27, 1.98, 0.135, DOI); GABLE(P, 1.1, 0.56, 0.012, 0.47, 1.98, 0.142, DOI2) // hai quả đồi
      BOX(P, 0.1, 2.04, 0.06, 0, 3.0, 0.16, mau); BOX(P, 2.04, 0.1, 0.06, 0, 3.0, 0.16, mau) // đố chữ thập
      BOX(P, 2.7, 0.12, 0.44, 0, 1.76, 0.22, mau) // bệ cửa
      CYL(P, 0.17, 0.12, 0.22, 0.85, 1.93, 0.27, G3, 6); BALL(P, 0.2, 0.85, 2.2, 0.27, MAU.la[1]); HAT(P, 0.09, 0.92, 2.38, 0.32, '#ff8fab') // chậu hoa trên bệ
    },
  },
  {
    ma: 'cua-so-vom', ten: 'Cửa sổ vòm', nhom: 'cua-so', dat: 'tuong', rong: 2.6, sau: 0.5,
    ve: (P, o) => {
      const mau = o.mau || KEM
      DUN(P, VOMCUA(2.2, 1.5), 0.12, 0, 1.9, 0.06, mau) // khung: thân thẳng cao 1,5 + vòm bán kính 1,1
      TAMZ(P, 1.86, 1.36, 0, 2.72, 0.125, TROI); MATZ(P, 0.93, 0, 3.4, 0.125, TROI, 8, 0, PI) // trời sau kính
      BOX(P, 0.12, 0.5, 0.012, 0.5, 2.29, 0.133, G1); MATZ(P, 0.42, 0.5, 2.82, 0.14, DOI2, 8); MATZ(P, 0.28, 0.6, 3.14, 0.145, DOI, 7) // cây ngoài sân
      BOX(P, 0.6, 0.18, 0.02, -0.45, 3.72, 0.135, KEM); BOX(P, 0.34, 0.14, 0.02, -0.33, 3.86, 0.135, KEM) // mây
      BOX(P, 0.09, 2.26, 0.06, 0, 3.17, 0.16, mau); BOX(P, 1.86, 0.09, 0.06, 0, 3.4, 0.16, mau) // đố dọc, đố ngang ở chân vòm
      for (const s of [-1, 1]) HOPX(P, 0.07, 0.9, 0.05, s * 0.32, 3.72, 0.16, mau, 0, 0, -s * PI / 4) // hai nan xoè trong vòm
      BOX(P, 2.5, 0.12, 0.42, 0, 1.86, 0.21, mau); BOX(P, 0.3, 0.26, 0.16, 0, 4.47, 0.1, toi(mau, 0.9)) // bệ cửa, đá khoá đỉnh vòm
    },
  },
  {
    ma: 'cua-so-tron', ten: 'Cửa sổ tròn', nhom: 'cua-so', dat: 'tuong', rong: 2.4, sau: 0.4,
    ve: (P, o) => {
      const mau = o.mau || G3
      TRUZ(P, 1.05, 1.05, 0.14, 0, 3.1, 0.07, mau, 12); MATZ(P, 0.86, 0, 3.1, 0.145, TROI, 12) // khung, trời
      MATZ(P, 0.86, 0, 3.1, 0.15, '#6fb7e9', 12, PI, PI) // biển ở nửa dưới
      MATZ(P, 0.2, -0.38, 3.5, 0.15, '#ffd23f', 8); BOX(P, 0.46, 0.14, 0.02, 0.32, 3.62, 0.155, KEM) // mặt trời, mây
      BOX(P, 0.42, 0.1, 0.02, 0.4, 3.2, 0.16, '#ff7b54'); GABLE(P, 0.3, 0.34, 0.012, 0.4, 3.25, 0.16, KEM) // thuyền buồm
      BOX(P, 0.09, 1.72, 0.06, 0, 3.1, 0.17, mau); BOX(P, 1.72, 0.09, 0.06, 0, 3.1, 0.17, mau) // đố chữ thập
      for (let k = 0; k < 4; k++) { const a = PI / 4 + k * PI / 2; HAT(P, 0.09, Math.cos(a) * 0.95, 3.1 + Math.sin(a) * 0.95, 0.15, VANG, 1, 1, 0.6) } // bốn đinh tán
    },
  },
  {
    ma: 'rem-vai', ten: 'Rèm vải', nhom: 'cua-so', dat: 'tuong', rong: 3.8, sau: 0.5,
    ve: (P, o) => {
      const mau = mauCua(o), dam = toi(mau, 0.84), nh = nhat(mau, 0.3)
      TRUN(P, 0.06, 3.5, 0, 4.5, 0.24, G1, 5); for (const s of [-1, 1]) HAT(P, 0.14, s * 1.8, 4.5, 0.24, VANG) // thanh treo, hai núm
      for (const s of [-1, 1]) {
        for (let i = 0; i < 3; i++) BOX(P, 0.28, 1.55, 0.14 + (i % 2) * 0.1, s * (1.54 - i * 0.26), 3.7, 0.2, i % 2 ? nh : mau) // phần trên dây buộc: ba nếp xoè
        BOX(P, 0.56, 0.14, 0.32, s * 1.42, 2.86, 0.2, VANG) // dây buộc
        for (let i = 0; i < 2; i++) BOX(P, 0.25, 1.3, 0.14 + (i % 2) * 0.1, s * (1.56 - i * 0.22), 2.14, 0.2, i % 2 ? nh : mau) // phần dưới bó sát mép
      }
      for (let i = 0; i < 5; i++) BOX(P, 0.74, 0.3 + (i % 2) * 0.1, 0.1, -1.48 + i * 0.74, 4.34 - (i % 2) * 0.05, 0.36, i % 2 ? mau : dam) // diềm trên năm múi
    },
  },
  {
    ma: 'rem-sao', ten: 'Rèm sáo', nhom: 'cua-so', dat: 'tuong', rong: 2.8, sau: 0.5,
    ve: (P, o) => {
      const mau = o.mau || '#ffe9a8', dam = toi(mau, 0.88)
      BOX(P, 2.4, 2.4, 0.1, 0, 3.0, 0.05, KEM); TAMZ(P, 2.1, 2.1, 0, 3.0, 0.105, TROI); GABLE(P, 1.6, 0.5, 0.012, 0.1, 1.95, 0.115, DOI2) // khung cửa, trời, đồi
      BOX(P, 2.5, 0.2, 0.24, 0, 4.2, 0.16, dam) // hộp rèm
      for (let k = 0; k < 8; k++) HOPX(P, 2.3, 0.03, 0.2, 0, 4.0 - k * 0.19, 0.2, k % 2 ? mau : toi(mau, 0.94), 0.55) // tám lá sáo nghiêng, kéo lên hai phần ba cửa
      for (const s of [-1, 1]) BOX(P, 0.03, 1.55, 0.03, s * 0.8, 3.32, 0.3, KEM) // dây thang
      BOX(P, 2.34, 0.1, 0.12, 0, 2.5, 0.2, dam) // thanh đáy
      BOX(P, 0.03, 1.0, 0.03, 1.1, 3.6, 0.3, KEM); BOX(P, 0.1, 0.16, 0.1, 1.1, 3.05, 0.3, VANG) // dây kéo, núm
      BOX(P, 2.7, 0.1, 0.4, 0, 1.76, 0.2, KEM) // bệ cửa
    },
  },
  {
    ma: 'cua-ban-cong', ten: 'Cửa kính ra ban công', nhom: 'cua-so', dat: 'tuong', rong: 3.6, sau: 0.5,
    ve: (P, o) => {
      const mau = o.mau || KEM, H = 3.9
      BOX(P, 3.3, H, 0.1, 0, H / 2, 0.05, mau); TAMZ(P, 3.0, H - 0.3, 0, H / 2, 0.105, TROI) // khung ngoài, trời
      GABLE(P, 2.4, 1.5, 0.012, -0.5, 0.45, 0.112, DOI); GABLE(P, 2.0, 1.15, 0.012, 0.7, 0.45, 0.119, DOI2); MATZ(P, 0.3, 0.85, 3.1, 0.11, '#ffd23f', 8) // đồi xa, mặt trời
      TAMZ(P, 3.0, 0.3, 0, 0.3, 0.127, XAM[3]) // sàn ban công
      for (let k = 0; k < 7; k++) TAMZ(P, 0.07, 0.85, -1.26 + k * 0.42, 0.875, 0.131, KEM) // chấn song
      TAMZ(P, 3.0, 0.1, 0, 1.33, 0.133, KEM) // tay vịn
      BOX(P, 0.3, 0.26, 0.012, 1.02, 0.58, 0.14, '#ff7b54'); MATZ(P, 0.3, 1.02, 0.95, 0.148, MAU.la[1], 7) // chậu cây ngoài ban công
      BOX(P, 0.14, H - 0.3, 0.08, 0, H / 2, 0.17, mau) // đố giữa hai cánh
      for (const s of [-1, 1]) { BOX(P, 0.1, H - 0.3, 0.06, s * 1.45, H / 2, 0.16, mau); BOX(P, 0.06, 0.5, 0.08, s * 0.17, 1.9, 0.24, VANG) } // nẹp cánh, tay nắm
      BOX(P, 3.0, 0.12, 0.06, 0, H - 0.21, 0.16, mau); BOX(P, 3.0, 0.16, 0.06, 0, 0.23, 0.16, mau) // nẹp trên, nẹp dưới
      BOX(P, 3.5, 0.08, 0.44, 0, 0.04, 0.22, G1) // ngưỡng cửa
    },
  },

  // ───────────── PHÒNG TẮM ─────────────
  {
    ma: 'bon-tam', ten: 'Bồn tắm', nhom: 'tam', dat: 'san', rong: 4, sau: 2,
    ve: (P, o) => {
      const mau = mauCua(o)
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) BOX(P, 0.24, 0.2, 0.24, sx * 1.4, 0.1, sz * 0.52, VANG) // bốn chân
      BOX(P, 3.3, 0.85, 1.5, 0, 0.6, 0, KEM); BOX(P, 3.32, 0.22, 1.52, 0, 0.42, 0, mau) // thân, dải màu
      for (const s of [-1, 1]) { BOX(P, 3.6, 0.12, 0.22, 0, 1.08, s * 0.74, KEM); BOX(P, 0.22, 0.12, 1.3, s * 1.69, 1.08, 0, KEM) } // vành
      TAM(P, 3.2, 1.3, 0, 1.07, 0, NUOC) // mặt nước
      BALL(P, 0.28, -0.95, 1.14, 0.18, KEM); BALL(P, 0.2, -0.55, 1.11, -0.28, KEM); BALL(P, 0.23, -1.25, 1.12, -0.22, KEM) // bọt xà phòng
      BOX(P, 0.32, 0.2, 0.24, 0.35, 1.15, 0.12, '#ffd23f'); BOX(P, 0.2, 0.2, 0.2, 0.46, 1.34, 0.12, '#ffd23f'); BOX(P, 0.12, 0.06, 0.12, 0.6, 1.32, 0.12, '#ff7b54') // vịt cao su
      BOX(P, 0.12, 0.5, 0.12, 1.7, 1.38, 0, KL); BOX(P, 0.42, 0.1, 0.1, 1.5, 1.58, 0, KL) // vòi
    },
  },
  {
    ma: 'voi-sen', ten: 'Vòi sen', nhom: 'tam', dat: 'san', rong: 2.4, sau: 2.2,
    ve: (P, o) => {
      const mau = mauCua(o), gach = nhat(mau, 0.6)
      BOX(P, 2.0, 0.14, 1.8, 0, 0.07, 0, KEM); TAM(P, 1.7, 1.5, 0, 0.145, 0, gach); DIA(P, 0.14, 0.2, 0.15, 0.2, XAM[1], 6) // khay sàn, lòng khay, lỗ thoát nước
      BOX(P, 2.0, 3.7, 0.1, 0, 1.99, -0.85, gach); BOX(P, 2.0, 0.34, 0.02, 0, 2.7, -0.79, mau) // mảng tường ốp gạch, hàng gạch màu
      for (const y of [1.2, 3.4]) BOX(P, 2.0, 0.04, 0.02, 0, y, -0.79, KEM) // mạch gạch
      THANH(P, [-0.5, 1.2, -0.74], [-0.5, 3.55, -0.74], 0.08, KL); THANH(P, [-0.5, 3.55, -0.74], [-0.5, 3.62, -0.2], 0.08, KL) // ống đứng, cần sen
      CYL(P, 0.14, 0.42, 0.16, -0.5, 3.54, -0.12, KL, 8) // bát sen
      for (const [x, z, d] of [[-0.74, -0.14, 2.3], [-0.5, 0.14, 2.8], [-0.26, -0.14, 2.5], [-0.62, -0.36, 2.7], [-0.38, -0.34, 2.2]]) THANH(P, [x, 3.44, z], [x, 3.44 - d, z], 0.06, NUOC, 3) // tia nước
      BOX(P, 0.3, 0.3, 0.12, -0.5, 1.3, -0.76, KL); HAT(P, 0.08, -0.5, 1.3, -0.68, '#ff6b8b') // củ sen, núm
      BOX(P, 0.7, 0.06, 0.3, 0.52, 1.9, -0.66, KEM); BOX(P, 0.18, 0.4, 0.16, 0.42, 2.13, -0.66, '#ff8fab') // kệ, chai dầu gội
      THANH(P, [-1.0, 3.75, 0.8], [1.0, 3.75, 0.8], 0.06, KL); THANH(P, [0.97, 3.75, 0.8], [0.97, 3.75, -0.8], 0.06, KL) // thanh treo rèm
      for (let i = 0; i < 2; i++) BOX(P, 0.2, 3.25, 0.1 + i * 0.08, 0.66 + i * 0.21, 2.1, 0.8, i ? nhat(mau, 0.3) : mau) // rèm tắm kéo gọn một bên
    },
  },
  {
    ma: 'bon-rua-mat', ten: 'Bồn rửa có gương', nhom: 'tam', dat: 'san', rong: 2.6, sau: 1.4,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 2.0, 1.0, 1.0, 0, 0.5, 0, KEM) // tủ dưới bồn
      for (const s of [-1, 1]) { BOX(P, 0.88, 0.74, 0.05, s * 0.48, 0.52, 0.51, mau); BOX(P, 0.07, 0.24, 0.06, s * 0.12, 0.62, 0.56, KL) } // hai cánh, tay nắm
      BOX(P, 2.2, 0.1, 1.15, 0, 1.05, 0.02, MAU.da[3]) // mặt đá
      CYL(P, 0.5, 0.32, 0.26, 0, 1.23, 0.1, KEM, 8); DIA(P, 0.42, 0, 1.365, 0.1, NUOC, 8) // chậu đặt nổi, nước
      BOX(P, 0.1, 0.44, 0.1, 0, 1.32, -0.42, KL); BOX(P, 0.1, 0.08, 0.36, 0, 1.52, -0.28, KL) // vòi
      BOX(P, 1.7, 1.7, 0.08, 0, 2.95, -0.46, mau); BOX(P, 1.46, 1.46, 0.04, 0, 2.95, -0.43, GUONG); HOPX(P, 0.1, 0.9, 0.02, -0.35, 3.05, -0.4, KEM, 0, 0, -0.5) // gương, vệt sáng
      CYL(P, 0.12, 0.1, 0.24, 0.78, 1.22, 0.15, '#ff8fab', 6); BOX(P, 0.04, 0.36, 0.04, 0.74, 1.45, 0.15, '#6fb7e9'); BOX(P, 0.04, 0.32, 0.04, 0.83, 1.43, 0.17, '#ffd23f') // cốc, hai bàn chải
      BOX(P, 0.3, 0.1, 0.2, -0.78, 1.15, 0.2, '#b9f0a8') // bánh xà phòng
    },
  },
  {
    ma: 'bon-cau', ten: 'Bồn cầu', nhom: 'tam', dat: 'san', rong: 2.2, sau: 2.4, ngoi: [[0, 0.92, 0.1]],
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 1.1, 1.0, 0.5, 0, 1.3, -0.72, KEM); BOX(P, 1.2, 0.1, 0.6, 0, 1.85, -0.72, toi(KEM, 0.93)); BOX(P, 0.3, 0.06, 0.2, 0, 1.92, -0.72, KL) // két nước, nắp két, nút xả
      CYL(P, 0.55, 0.34, 0.8, 0, 0.4, 0.05, KEM, 8) // thân bồn
      CYL(P, 0.6, 0.6, 0.1, 0, 0.85, 0.05, mau, 8) // bệ ngồi
      TRUZ(P, 0.58, 0.58, 0.1, 0, 1.47, -0.42, mau, 8) // nắp dựng tựa vào két
      BOX(P, 0.4, 0.06, 0.4, 0.92, 0.03, 0.4, KL); BOX(P, 0.07, 1.0, 0.07, 0.92, 0.53, 0.4, KL); BOX(P, 0.34, 0.06, 0.06, 0.78, 1.0, 0.4, KL) // giá giấy
      TRUN(P, 0.2, 0.3, 0.74, 1.0, 0.4, KEM, 8) // cuộn giấy
      BOX(P, 1.3, 0.04, 0.7, 0, 0.02, 0.98, nhat(mau, 0.45)) // thảm chân
    },
  },
  {
    ma: 'gia-khan', ten: 'Giá khăn', nhom: 'tam', dat: 'san', rong: 2.4, sau: 1.2,
    ve: (P, o) => {
      const mau = mauCua(o)
      for (const s of [-1, 1]) { BOX(P, 0.1, 0.1, 0.9, s * 0.95, 0.05, 0, G1); BOX(P, 0.1, 2.5, 0.1, s * 0.95, 1.3, 0, G1) } // chân, trụ
      for (const y of [2.5, 1.8, 1.1]) BOX(P, 1.9, 0.07, 0.07, 0, y, 0, G3) // ba thanh vắt
      BOX(P, 0.8, 0.95, 0.05, -0.45, 2.06, 0.06, mau); BOX(P, 0.8, 0.5, 0.05, -0.45, 2.29, -0.06, mau); BOX(P, 0.82, 0.12, 0.06, -0.45, 1.74, 0.06, KEM) // khăn lớn vắt thanh trên, viền trắng
      BOX(P, 0.6, 0.6, 0.05, 0.5, 1.54, 0.06, '#ffd23f'); BOX(P, 0.6, 0.35, 0.05, 0.5, 1.66, -0.06, '#ffd23f') // khăn nhỏ vắt thanh giữa
      BOX(P, 1.0, 0.36, 0.6, 0, 0.18, 0, CHIEU) // giỏ dưới chân giá
      for (const [x, m] of [[-0.3, KEM], [0, nhat(mau, 0.4)], [0.3, '#8fd3ff']]) TRUN(P, 0.14, 0.5, x, 0.47, 0, m, 6, 'z') // ba khăn cuộn
    },
  },
  {
    ma: 'may-giat', ten: 'Máy giặt', nhom: 'tam', dat: 'san', rong: 2, sau: 1.6,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 1.6, 1.9, 1.3, 0, 1.05, 0, KEM); for (const s of [-1, 1]) BOX(P, 0.3, 0.1, 1.1, s * 0.55, 0.05, 0, DEN) // thân, chân
      BOX(P, 1.6, 0.34, 0.04, 0, 1.8, 0.66, XAM[3]) // bảng điều khiển
      TRUZ(P, 0.12, 0.12, 0.08, 0.5, 1.8, 0.7, mau, 6); BOX(P, 0.42, 0.14, 0.03, -0.42, 1.8, 0.69, '#7ccf8a') // núm xoay, màn hình
      TRUZ(P, 0.58, 0.58, 0.08, 0, 0.95, 0.68, KL, 10); MATZ(P, 0.44, 0, 0.95, 0.725, NUOC, 10) // vành cửa, kính
      BOX(P, 0.34, 0.2, 0.012, -0.08, 0.84, 0.735, '#ff8fab'); BOX(P, 0.26, 0.2, 0.012, 0.12, 1.0, 0.735, '#ffd23f') // quần áo đang quay
      BOX(P, 0.9, 0.36, 0.7, -0.22, 2.18, 0, mau); BALL(P, 0.26, -0.38, 2.4, 0.05, '#6fb7e9'); BALL(P, 0.24, -0.02, 2.38, -0.05, KEM) // giỏ đồ chờ giặt trên nóc
      BOX(P, 0.22, 0.4, 0.22, 0.55, 2.2, -0.2, '#a48be0'); BOX(P, 0.1, 0.1, 0.1, 0.55, 2.45, -0.2, KEM) // chai nước giặt
    },
  },

  // ───────────── BẾP (đợt 4) ─────────────
  {
    ma: 'lo-nuong', ten: 'Lò nướng', nhom: 'bep', dat: 'san', rong: 2.2, sau: 1.6,
    ve: (P, o) => {
      const mau = mauCua(o)
      for (const s of [-1, 1]) BOX(P, 0.16, 0.2, 1.0, s * 0.7, 0.1, 0, DEN) // hai chân
      BOX(P, 1.7, 1.5, 1.1, 0, 0.95, 0, mau); BOX(P, 1.8, 0.08, 1.2, 0, 1.74, 0, XAM[3]) // thân lò, mặt lò
      BOX(P, 1.4, 0.8, 0.05, 0, 0.76, 0.56, XAM[0]); BOX(P, 1.1, 0.5, 0.03, 0, 0.76, 0.58, '#ffb703'); BOX(P, 0.56, 0.18, 0.02, 0, 0.66, 0.6, G2) // cửa lò, kính sáng lửa, ổ bánh đang nướng
      BOX(P, 1.3, 0.07, 0.1, 0, 1.24, 0.62, KL) // tay nắm
      BOX(P, 1.7, 0.28, 0.05, 0, 1.5, 0.56, KEM); for (let k = 0; k < 4; k++) BOX(P, 0.13, 0.13, 0.06, -0.54 + k * 0.36, 1.5, 0.6, k === 3 ? '#ff6b8b' : DEN) // bảng núm
      BOX(P, 1.0, 0.06, 0.7, -0.25, 1.81, 0, KL) // khay bánh vừa ra lò
      for (const [x, z] of [[-0.52, 0.12], [-0.25, -0.12], [0.02, 0.12]]) VOM(P, 0.17, x, 1.84, z, G3, 6, 0.8)
      BOX(P, 0.3, 0.44, 0.08, 0.5, 1.02, 0.68, '#ff6b8b'); BOX(P, 0.12, 0.18, 0.08, 0.68, 0.94, 0.68, '#ff6b8b') // găng bắc nồi vắt ở tay nắm
    },
  },
  {
    ma: 'ke-gia-vi', ten: 'Kệ gia vị', nhom: 'bep', dat: 'tuong', rong: 2.8, sau: 0.6,
    ve: (P, o) => {
      const mau = mauCua(o), k0 = Math.floor(o.R() * 10)
      BOX(P, 2.5, 0.08, 0.5, 0, 3.3, 0.25, G1); BOX(P, 2.5, 0.08, 0.5, 0, 2.55, 0.25, G1) // hai tầng kệ
      for (const s of [-1, 1]) BOX(P, 0.08, 1.15, 0.5, s * 1.25, 2.9, 0.25, G1) // hai má kệ
      for (let i = 0; i < 4; i++) { const x = -0.9 + i * 0.6, m = tuoiThu(o, i, k0); COT(P, 0.17, 0.36, x, 3.34, 0.26, nhat(m, 0.5), 6); BOX(P, 0.36, 0.1, 0.36, x, 3.75, 0.26, m) } // bốn hũ, nắp màu
      BOX(P, 0.4, 0.5, 0.34, -0.85, 2.84, 0.26, mau); BOX(P, 0.34, 0.36, 0.3, -0.35, 2.77, 0.26, KEM) // hai hộp thiếc
      COT(P, 0.13, 0.4, 0.4, 2.59, 0.26, '#ffd23f', 6); BOX(P, 0.1, 0.2, 0.1, 0.4, 3.07, 0.26, G0) // chai dầu ăn, nút
      BOX(P, 2.2, 0.05, 0.05, 0, 2.3, 0.12, KL) // thanh móc dưới kệ
      BOX(P, 0.06, 0.6, 0.04, 0.75, 2.0, 0.12, G3); HAT(P, 0.13, 0.75, 1.64, 0.14, KL, 1, 1, 0.5) // muôi
      BOX(P, 0.06, 0.5, 0.04, 1.0, 2.05, 0.12, G3); BOX(P, 0.2, 0.26, 0.03, 1.0, 1.7, 0.12, mau) // xẻng lật
    },
  },
  {
    ma: 'ban-dao-bep', ten: 'Bàn đảo bếp', nhom: 'bep', dat: 'san', rong: 3.8, sau: 2.6,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 2.8, 0.1, 0.9, 0, 0.05, -0.3, XAM[1]); BOX(P, 2.9, 1.0, 1.0, 0, 0.6, -0.3, mau); BOX(P, 3.3, 0.12, 1.5, 0, 1.16, -0.2, MAU.da[3]) // chân đế, thân tủ, mặt đá chìa ra phía ghế
      for (let i = 0; i < 3; i++) BOX(P, 0.86, 0.72, 0.04, -0.95 + i * 0.95, 0.62, 0.22, nhat(mau, 0.4)) // ba cánh tủ
      BOX(P, 2.5, 0.06, 0.06, 0, 0.9, 0.27, KL) // tay nắm dài
      CYL(P, 0.36, 0.2, 0.16, 0.95, 1.3, -0.3, KEM, 6); BALL(P, 0.16, 0.85, 1.44, -0.3, '#ff7b54'); BALL(P, 0.15, 1.1, 1.43, -0.24, '#ffd23f') // tô quả
      BOX(P, 0.8, 0.05, 0.5, -0.7, 1.245, -0.2, G3); BOX(P, 0.44, 0.2, 0.22, -0.78, 1.37, -0.2, G2) // thớt, ổ bánh mì
      for (const x of [-0.75, 0.75]) { CYL(P, 0.3, 0.3, 0.1, x, 1.0, 0.95, mau, 6); THANH(P, [x, 0, 0.95], [x, 0.95, 0.95], 0.1, KL) } // hai ghế quầy
    },
  },
  {
    ma: 'may-hut-mui', ten: 'Máy hút mùi', nhom: 'bep', dat: 'tuong', rong: 4.6, sau: 1.5,
    ve: (P, o) => {
      const mau = mauCua(o)
      { const g = new THREE.CylinderGeometry(0.55, 1.6, 0.7, 4); g.rotateY(PI / 4); g.scale(1, 1, 0.62); g.translate(0, 3.1, 0.7); THEM(P, g, KL) } // chụp hút hình thang
      BOX(P, 0.7, 1.45, 0.5, 0, 4.17, 0.27, KL) // ống khói lên trần
      BOX(P, 2.3, 0.14, 1.42, 0, 2.7, 0.71, mau) // vành dưới
      BOX(P, 0.7, 0.06, 0.02, -0.5, 2.7, 1.43, MAU.denVang); for (let k = 0; k < 2; k++) BOX(P, 0.12, 0.08, 0.03, 0.5 + k * 0.3, 2.7, 1.43, DEN) // đèn, hai nút
      BOX(P, 0.74, 0.16, 0.54, 0, 3.72, 0.27, mau) // đai màu trên ống khói
      for (const s of [-1, 1]) BOX(P, 0.9, 0.06, 0.06, s * 1.72, 2.62, 0.1, KL) // hai thanh treo đồ nấu hai bên chụp (treo dưới chụp thì bị chụp che mất)
      TRUZ(P, 0.28, 0.28, 0.06, -1.9, 2.08, 0.12, DEN, 8); BOX(P, 0.08, 0.3, 0.04, -1.9, 2.46, 0.12, G0) // chảo treo
      BOX(P, 0.06, 0.55, 0.04, -1.48, 2.32, 0.12, G3); HAT(P, 0.13, -1.48, 2.0, 0.14, KL, 1, 1, 0.5) // muôi
      BOX(P, 0.06, 0.45, 0.04, 1.5, 2.37, 0.12, G3); BOX(P, 0.2, 0.26, 0.03, 1.5, 2.04, 0.12, KL) // xẻng lật
      BOX(P, 0.3, 0.44, 0.08, 1.92, 2.36, 0.12, '#ff6b8b'); BOX(P, 0.12, 0.18, 0.08, 2.1, 2.28, 0.12, '#ff6b8b') // găng bắc nồi
    },
  },
  {
    ma: 'noi-com-dien', ten: 'Nồi cơm điện', nhom: 'bep', dat: 'ban', rong: 1.8, sau: 1.2,
    ve: (P, o) => {
      const mau = mauCua(o)
      CYL(P, 0.5, 0.46, 0.52, -0.15, 0.26, 0, KEM, 8); CYL(P, 0.3, 0.5, 0.18, -0.15, 0.61, 0, mau, 8) // thân nồi, nắp
      BOX(P, 0.3, 0.08, 0.12, -0.15, 0.73, 0, DEN) // quai nắp
      for (const s of [-1, 1]) BOX(P, 0.1, 0.1, 0.3, -0.15 + s * 0.52, 0.42, 0, DEN) // hai tai
      BOX(P, 0.36, 0.28, 0.04, -0.15, 0.27, 0.47, XAM[3]); BOX(P, 0.1, 0.08, 0.03, -0.24, 0.33, 0.49, '#ff6b8b'); BOX(P, 0.18, 0.08, 0.05, -0.15, 0.19, 0.49, mau) // bảng nút, đèn, cần gạt
      BALL(P, 0.13, -0.1, 0.98, 0, KEM); BALL(P, 0.09, 0.02, 1.2, 0.02, KEM) // hơi nước
      CYL(P, 0.2, 0.12, 0.16, 0.62, 0.08, 0.25, '#bde0fe', 6); VOM(P, 0.17, 0.62, 0.15, 0.25, KEM, 6, 0.6) // bát cơm
      BOX(P, 0.07, 0.02, 0.36, 0.62, 0.02, -0.25, KEM); BOX(P, 0.16, 0.02, 0.2, 0.62, 0.02, -0.5, KEM) // muôi xới cơm
    },
  },
  {
    ma: 'xe-day-do-an', ten: 'Xe đẩy đồ ăn', nhom: 'bep', dat: 'san', rong: 2.6, sau: 1.6,
    ve: (P, o) => {
      const mau = mauCua(o)
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { BOX(P, 0.08, 1.5, 0.08, sx * 0.85, 0.95, sz * 0.45, KL); BOX(P, 0.1, 0.24, 0.24, sx * 0.85, 0.12, sz * 0.45, DEN) } // bốn trụ, bốn bánh
      BOX(P, 1.9, 0.08, 1.1, 0, 0.62, 0, mau); BOX(P, 1.9, 0.08, 1.1, 0, 1.52, 0, mau) // hai tầng khay
      BOX(P, 0.08, 0.08, 1.0, -1.2, 1.86, 0, G1); for (const s of [-1, 1]) HOPX(P, 0.46, 0.07, 0.07, -1.02, 1.74, s * 0.45, KL, 0, 0, -0.6) // tay đẩy
      BALL(P, 0.26, -0.3, 1.78, 0, KEM, 1, 0.85, 1); BOX(P, 0.3, 0.08, 0.08, -0.02, 1.82, 0, KEM); HAT(P, 0.08, -0.3, 2.02, 0, mau) // ấm trà: thân, vòi, núm
      BOX(P, 0.22, 0.18, 0.22, 0.5, 1.65, 0.15, '#8fd3ff') // tách
      CYL(P, 0.4, 0.34, 0.06, 0.15, 0.69, 0, KEM, 6); BOX(P, 0.34, 0.22, 0.34, 0.15, 0.83, 0, '#ffb7c5') // đĩa bánh ở tầng dưới
    },
  },

  // ───────────── ĐỒ ĐIỆN TỬ ─────────────
  {
    ma: 'tivi-lon', ten: 'Tivi lớn treo tường', nhom: 'dien-tu', dat: 'tuong', rong: 4.8, sau: 0.5,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 4.4, 2.5, 0.12, 0, 3.15, 0.06, DEN); TAMZ(P, 4.16, 2.26, 0, 3.15, 0.125, TROI); TAMZ(P, 4.16, 0.7, 0, 2.37, 0.13, DOI2) // thân, màn hình đang chiếu phim hoạt hình: trời, đồng cỏ
      GABLE(P, 1.6, 1.0, 0.01, -1.1, 2.72, 0.135, '#a9bfe0'); GABLE(P, 1.2, 0.7, 0.01, -0.1, 2.72, 0.14, '#8fa8d0'); MATZ(P, 0.3, 1.45, 3.8, 0.132, '#ffd23f', 8) // núi, mặt trời
      MATZ(P, 0.28, 0.9, 2.95, 0.146, mau, 8); TAMZ(P, 0.36, 0.42, 0.9, 2.5, 0.146, mau); for (const s of [-1, 1]) TAMZ(P, 0.1, 0.34, 0.9 + s * 0.13, 3.32, 0.146, mau) // nhân vật tai dài
      for (const s of [-1, 1]) TAMZ(P, 0.06, 0.08, 0.9 + s * 0.1, 3.0, 0.15, DEN) // mắt
      BOX(P, 0.1, 0.05, 0.02, 1.95, 1.97, 0.125, '#ff6b8b') // đèn chờ
      BOX(P, 3.0, 0.28, 0.24, 0, 1.5, 0.12, XAM[0]); TAMZ(P, 2.5, 0.14, 0, 1.5, 0.245, XAM[1]); for (const s of [-1, 1]) MATZ(P, 0.09, s * 1.38, 1.5, 0.246, mau, 6) // loa thanh dưới tivi
    },
  },
  {
    ma: 'may-choi-game', ten: 'Máy chơi game', nhom: 'dien-tu', dat: 'ban', rong: 2.2, sau: 1.4,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 1.0, 0.24, 0.8, -0.45, 0.12, -0.2, KEM); BOX(P, 1.02, 0.06, 0.82, -0.45, 0.12, -0.2, DEN); BOX(P, 0.5, 0.03, 0.02, -0.45, 0.2, 0.21, mau) // máy: thân trắng, khe giữa, vạch đèn
      const tay = (x, z, ry, m) => CUM(P, (Q) => {
        BOX(Q, 0.5, 0.12, 0.26, 0, 0.1, 0, m); for (const s of [-1, 1]) HOPX(Q, 0.16, 0.14, 0.3, s * 0.24, 0.08, 0.12, m, 0, -s * 0.35) // thân, hai tay cầm
        HAT(Q, 0.055, -0.12, 0.18, 0.0, DEN); HAT(Q, 0.055, 0.1, 0.18, 0.06, DEN); HAT(Q, 0.04, 0.17, 0.17, -0.05, '#ffd23f') // hai cần, nút
      }, 0, ry, 0, x, 0, z)
      tay(0.5, 0.35, -0.35, mau); tay(-0.25, 0.48, 0.25, '#6fb7e9') // hai tay cầm
      BOX(P, 0.5, 0.06, 0.6, 0.62, 0.03, -0.3, '#ff6b8b'); BOX(P, 0.5, 0.06, 0.6, 0.65, 0.09, -0.27, '#7ccf8a'); BOX(P, 0.5, 0.06, 0.6, 0.6, 0.15, -0.3, '#ffd23f') // chồng hộp đĩa
    },
  },
  {
    ma: 'may-tinh-xach-tay', ten: 'Máy tính xách tay', nhom: 'dien-tu', dat: 'ban', rong: 2.2, sau: 1.3,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 1.2, 0.06, 0.8, 0, 0.03, 0.1, XAM[3]); TAM(P, 1.0, 0.36, 0, 0.065, 0.0, XAM[1]); TAM(P, 0.34, 0.2, 0, 0.065, 0.36, XAM[2]) // thân, bàn phím, bàn rê
      HOPX(P, 1.2, 0.8, 0.05, 0, 0.44, -0.4, mau, -0.25); HOPX(P, 1.06, 0.66, 0.02, 0, 0.447, -0.371, TROI, -0.25) // nắp ngả ra sau, màn hình
      HOPX(P, 0.5, 0.3, 0.02, -0.2, 0.5, -0.38, KEM, -0.25); HOPX(P, 0.3, 0.12, 0.02, 0.3, 0.33, -0.33, '#ffd23f', -0.25) // cửa sổ đang mở trên màn hình
      BOX(P, 0.16, 0.08, 0.26, 0.85, 0.04, 0.25, mau) // chuột
      CYL(P, 0.13, 0.11, 0.26, -0.85, 0.13, 0.1, KEM, 6); BOX(P, 0.05, 0.14, 0.1, -1.0, 0.13, 0.1, KEM); DIA(P, 0.1, -0.85, 0.262, 0.1, G1, 6) // cốc ca cao
    },
  },
  {
    ma: 'robot-hut-bui', ten: 'Rô-bốt hút bụi', nhom: 'dien-tu', dat: 'san', rong: 2.2, sau: 2.2,
    ve: (P, o) => {
      const mau = mauCua(o)
      CYL(P, 0.62, 0.66, 0.16, 0, 0.1, 0.35, DEN, 10); CYL(P, 0.56, 0.6, 0.06, 0, 0.21, 0.35, mau, 10) // thân, nắp màu
      CYL(P, 0.16, 0.18, 0.08, 0, 0.28, 0.22, XAM[1], 6) // mắt quét
      for (const s of [-1, 1]) BOX(P, 0.12, 0.02, 0.16, s * 0.2, 0.245, 0.62, KEM) // hai "mắt"
      BOX(P, 0.24, 0.02, 0.06, 0, 0.245, 0.8, '#7ccf8a') // đèn báo
      BOX(P, 0.9, 0.7, 0.2, 0, 0.35, -0.75, KEM); BOX(P, 0.9, 0.06, 0.5, 0, 0.03, -0.55, XAM[1]); BOX(P, 0.2, 0.08, 0.02, 0, 0.5, -0.64, '#7ccf8a') // đế sạc sát tường
      HAT(P, 0.07, 0.55, 0.07, 1.0, XAM[2]); HAT(P, 0.05, 0.75, 0.05, 0.8, XAM[2]) // bụi phía trước
    },
  },
  {
    ma: 'dieu-hoa', ten: 'Điều hoà', nhom: 'dien-tu', dat: 'tuong', rong: 3.2, sau: 1,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 2.8, 0.8, 0.5, 0, 4.2, 0.25, KEM); BOX(P, 2.84, 0.12, 0.54, 0, 4.58, 0.27, toi(KEM, 0.93)) // thân, nắp trên
      BOX(P, 2.5, 0.1, 0.06, 0, 3.92, 0.5, DEN); HOPX(P, 2.5, 0.04, 0.26, 0, 3.84, 0.58, KEM, 0.6) // khe gió, cánh đảo gió
      BOX(P, 2.82, 0.07, 0.02, 0, 4.32, 0.51, mau); BOX(P, 0.2, 0.08, 0.02, 1.1, 4.12, 0.51, '#7ccf8a') // vạch màu, đèn báo
      for (const [x, d] of [[-0.8, 0.8], [0, 1.1], [0.8, 0.8]]) HOPX(P, 0.08, d, 0.03, x, 3.75 - d * 0.42, 0.62 + d * 0.22, GUONG, -0.5) // luồng gió mát
      BOX(P, 0.34, 0.56, 0.08, 1.1, 2.5, 0.04, KEM); BOX(P, 0.24, 0.16, 0.02, 1.1, 2.64, 0.09, '#b9f0a8'); BOX(P, 0.1, 0.1, 0.03, 1.1, 2.4, 0.09, mau) // điều khiển gắn tường
    },
  },
  {
    ma: 'quat-tran', ten: 'Quạt trần', nhom: 'dien-tu', dat: 'tran', rong: 3.6, sau: 3.6,
    ve: (P, o) => {
      const mau = mauCua(o)
      CYL(P, 0.2, 0.3, 0.14, 0, CP - 0.07, 0, KEM, 6); CYL(P, 0.05, 0.05, 0.7, 0, CP - 0.49, 0, KL, 5) // đế trần, ti treo
      CYL(P, 0.34, 0.3, 0.24, 0, CP - 0.92, 0, KEM, 8) // bầu mô tơ
      for (let k = 0; k < 4; k++) {
        const a = k * PI / 2 + 0.4, c = Math.cos(a), s = -Math.sin(a)
        HOPX(P, 1.25, 0.04, 0.36, c * 0.95, CP - 0.9, s * 0.95, mau, 0.12, a); HOPX(P, 0.3, 0.05, 0.12, c * 0.38, CP - 0.9, s * 0.38, KL, 0, a) // cánh, tay đỡ
      }
      BALL(P, 0.22, 0, CP - 1.12, 0, MAU.denVang, 1, 0.7, 1) // đèn
      BOX(P, 0.02, 0.4, 0.02, 0.2, CP - 1.3, 0.1, KL); HAT(P, 0.05, 0.2, CP - 1.52, 0.1, VANG) // dây giật
    },
  },

  // ───────────── NHẠC CỤ ─────────────
  {
    ma: 'piano-dung', ten: 'Piano đứng', nhom: 'nhac-cu', dat: 'san', rong: 3.4, sau: 2.6, ngoi: [[0, 0.82, 1.1]],
    ve: (P, o) => {
      const mau = mauCua(o), GD = '#4a3426'
      BOX(P, 3.0, 2.3, 0.7, 0, 1.15, -0.5, GD); BOX(P, 3.1, 0.1, 0.8, 0, 2.35, -0.5, G0) // thân đàn, nắp trên
      BOX(P, 3.0, 0.2, 0.7, 0, 1.2, 0.15, GD); BOX(P, 2.7, 0.06, 0.5, 0, 1.33, 0.2, KEM) // bệ phím, dải phím trắng
      for (let k = 0; k < 7; k++) BOX(P, k % 3 === 2 ? 0.14 : 0.2, 0.05, 0.3, -1.14 + k * 0.38, 1.38, 0.1, DEN) // các cụm phím đen
      for (const s of [-1, 1]) BOX(P, 0.16, 1.1, 0.16, s * 1.38, 0.55, 0.38, GD) // hai chân trước
      HOPX(P, 1.3, 0.6, 0.05, 0, 1.95, -0.1, G0, -0.2); HOPX(P, 0.8, 0.5, 0.02, 0, 1.97, -0.06, KEM, -0.2) // giá nhạc, bản nhạc
      for (const x of [-0.2, 0.2]) BOX(P, 0.14, 0.05, 0.3, x, 0.03, 0, VANG) // bàn đạp
      BOX(P, 1.2, 0.68, 0.5, 0, 0.34, 1.1, GD); BOX(P, 1.3, 0.14, 0.6, 0, 0.75, 1.1, mau) // ghế đàn, nệm
    },
  },
  {
    ma: 'ghi-ta', ten: 'Ghi ta trên giá', nhom: 'nhac-cu', dat: 'san', rong: 1.8, sau: 1.4,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 0.9, 0.06, 0.08, 0, 0.03, 0.25, KL); BOX(P, 0.08, 0.06, 0.8, 0, 0.03, -0.1, KL); HOPX(P, 0.08, 1.7, 0.08, 0, 0.88, -0.3, KL, -0.16) // chân giá, trụ ngả
      for (const s of [-1, 1]) BOX(P, 0.07, 0.07, 0.42, s * 0.3, 0.3, -0.02, KL) // hai tay đỡ
      CUM(P, (Q) => {
        TRUZ(Q, 0.44, 0.44, 0.18, 0, 0.44, 0, mau, 8); TRUZ(Q, 0.33, 0.33, 0.18, 0, 0.98, 0, mau, 8) // bầu dưới, bầu trên
        MATZ(Q, 0.14, 0, 0.8, 0.095, DEN, 8); BOX(Q, 0.28, 0.06, 0.05, 0, 0.36, 0.11, G0) // lỗ thoát âm, ngựa đàn
        BOX(Q, 0.14, 1.2, 0.07, 0, 1.78, 0.07, G0); BOX(Q, 0.05, 1.9, 0.02, 0, 1.3, 0.115, KEM) // cần đàn, dây
        BOX(Q, 0.24, 0.36, 0.07, 0, 2.54, 0.05, G1) // đầu đàn
        for (const s of [-1, 1]) for (const y of [2.46, 2.62]) BOX(Q, 0.09, 0.06, 0.06, s * 0.16, y, 0.05, KL) // khoá lên dây
      }, -0.16, 0, 0, 0, 0.36, 0.06)
    },
  },
  {
    ma: 'bo-trong', ten: 'Bộ trống', nhom: 'nhac-cu', dat: 'san', rong: 3.8, sau: 3, ngoi: [[0, 0.96, -1.15]],
    ve: (P, o) => {
      const mau = mauCua(o)
      const trong = (r, h, x, y0, z, m) => { COT(P, r, h, x, y0, z, m, 8); NAPY(P, r, x, y0 + h, z, KEM, 8) } // thân trống + mặt trống
      TRUZ(P, 0.75, 0.75, 0.7, 0, 0.75, 0.3, mau, 10); MATZ(P, 0.62, 0, 0.75, 0.655, KEM, 10) // trống cái, mặt trống
      for (const s of [-1, 1]) trong(0.3, 0.28, s * 0.42, 1.52, 0.25, mau) // hai trống tom gác trên trống cái
      trong(0.36, 0.22, -1.05, 1.0, -0.3, KL); THANH(P, [-1.05, 0, -0.3], [-1.05, 1.0, -0.3], 0.08, KL, 3) // trống lẫy, chân
      trong(0.42, 0.95, 1.1, 0, -0.35, mau) // trống tom sàn
      NON(P, 0.36, 0.08, -1.5, 1.45, 0.4, VANG, 8); THANH(P, [-1.5, 0, 0.4], [-1.5, 1.45, 0.4], 0.07, KL, 3) // chũm choẹ đôi
      NON(P, 0.46, 0.1, 1.45, 2.1, 0.25, VANG, 8); THANH(P, [1.45, 0, 0.25], [1.45, 2.1, 0.25], 0.07, KL, 3) // chũm choẹ lớn
      trong(0.34, 0.12, 0, 0.84, -1.15, DEN); THANH(P, [0, 0, -1.15], [0, 0.84, -1.15], 0.1, KL, 3) // ghế
      THANH(P, [-1.3, 1.25, -0.2], [-0.75, 1.25, -0.45], 0.05, G3, 3); THANH(P, [-1.3, 1.25, -0.42], [-0.8, 1.25, -0.15], 0.05, G3, 3) // đôi dùi gác trên trống lẫy
    },
  },
  {
    ma: 'dan-tranh', ten: 'Đàn tranh', nhom: 'nhac-cu', dat: 'san', rong: 4, sau: 2.4, ngoi: [[0, 0.3, 0.8]],
    ve: (P, o) => {
      const mau = mauCua(o)
      for (const x of [-1.2, 1.2]) { BOX(P, 0.12, 0.6, 0.7, x, 0.3, -0.3, G0); BOX(P, 0.5, 0.08, 0.8, x, 0.04, -0.3, G0) } // hai chân giá
      BOX(P, 3.4, 0.2, 0.72, 0, 0.7, -0.3, G3); BOX(P, 3.3, 0.06, 0.62, 0, 0.82, -0.3, G4) // thân đàn, mặt đàn
      BOX(P, 0.24, 0.12, 0.74, -1.62, 0.84, -0.3, G0); BOX(P, 0.3, 0.1, 0.74, 1.5, 0.83, -0.3, G0) // cầu đàn hai đầu
      for (let k = 0; k < 5; k++) { TAM(P, 3.0, 0.03, -0.05, 0.9, -0.54 + k * 0.12, KEM); HAT(P, 0.07, -0.8 + k * 0.4, 0.88, -0.54 + k * 0.12, DEN, 1, 1.2, 1) } // năm dây, hàng nhạn đỡ dây xếp chéo
      BOX(P, 0.1, 0.5, 0.06, 1.74, 0.5, 0.0, mau); BOX(P, 0.18, 0.18, 0.1, 1.74, 0.82, 0.0, VANG) // tua trang trí
      CYL(P, 0.6, 0.6, 0.18, 0, 0.09, 0.8, mau, 8) // nệm ngồi
    },
  },
  {
    ma: 'dan-go', ten: 'Đàn gõ nhiều màu', nhom: 'nhac-cu', dat: 'san', rong: 3.2, sau: 1.6,
    ve: (P, o) => {
      const mau = mauCua(o), BAY = ['#ff6b8b', '#ff9f43', '#ffd23f', '#7ccf8a', '#5fc4c0', '#6fb7e9', '#a48be0', '#ff8fab']
      for (const x of [-1.0, 1.0]) { HOPX(P, 0.1, 1.25, 0.1, x, 0.55, 0, G1, 0.45); HOPX(P, 0.1, 1.25, 0.1, x, 0.55, 0, G1, -0.45) } // hai chân chữ X
      for (const s of [-1, 1]) HOPX(P, 2.62, 0.12, 0.1, 0, 1.12, s * 0.39, mau, 0, s * 0.085) // hai thanh khung chụm dần
      for (let k = 0; k < 8; k++) BOX(P, 0.24, 0.07, 1.2 - k * 0.075, -1.12 + k * 0.32, 1.22, 0, BAY[k]) // tám thanh gõ ngắn dần
      THANH(P, [-0.7, 1.29, 0.3], [0.1, 1.29, -0.2], 0.05, G3); HAT(P, 0.1, 0.12, 1.31, -0.21, '#ff6b8b') // hai dùi gác trên đàn
      THANH(P, [0.2, 1.29, 0.35], [0.9, 1.29, 0.0], 0.05, G3); HAT(P, 0.1, 0.92, 1.31, -0.01, '#6fb7e9')
    },
  },
  {
    ma: 'ken', ten: 'Kèn trên giá', nhom: 'nhac-cu', dat: 'san', rong: 2.8, sau: 1.2,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 1.6, 0.1, 0.7, 0, 0.05, 0, G0); BOX(P, 1.4, 0.06, 0.5, 0, 0.13, 0, mau) // đế gỗ, tấm lót màu
      for (const x of [-0.6, 0.5]) { BOX(P, 0.1, 1.2, 0.1, x, 0.75, 0, G1); BOX(P, 0.1, 0.1, 0.44, x, 1.38, 0, G1) } // hai trụ đỡ
      TRUN(P, 0.07, 1.9, -0.1, 1.5, 0, VANG, 6, 'x', true); TRUN(P, 0.09, 0.5, 1.05, 1.5, 0, VANG, 8, 'x', false, 0.42) // ống chính, loa kèn
      TRUN(P, 0.1, 0.16, -1.12, 1.5, 0, KL, 6, 'x', false, 0.05) // ống ngậm
      for (let k = 0; k < 3; k++) { BOX(P, 0.12, 0.42, 0.12, -0.25 + k * 0.2, 1.54, 0, VANG); HAT(P, 0.06, -0.25 + k * 0.2, 1.8, 0, KEM) } // ba pít-tông, núm bấm
      TRUN(P, 0.05, 0.9, -0.05, 1.28, 0, VANG, 5, 'x', true); for (const x of [-0.5, 0.4]) BOX(P, 0.1, 0.26, 0.1, x, 1.39, 0, VANG) // vòng ống dưới
    },
  },

  // ───────────── ĐỒ CHƠI ─────────────
  {
    ma: 'nha-bup-be', ten: 'Nhà búp bê', nhom: 'do-choi', dat: 'san', rong: 3, sau: 1.4,
    ve: (P, o) => {
      const mau = mauCua(o), nh = nhat(mau, 0.6)
      BOX(P, 2.4, 2.4, 0.08, 0, 1.2, -0.46, nh); for (const s of [-1, 1]) BOX(P, 0.08, 2.4, 1.0, s * 1.2, 1.2, 0, mau) // tường sau, hai tường bên (mặt trước để trống)
      BOX(P, 2.48, 0.1, 1.0, 0, 0.05, 0, G3); BOX(P, 2.4, 0.08, 1.0, 0, 1.2, 0, G3); BOX(P, 0.08, 1.12, 1.0, 0.15, 0.62, 0, mau) // sàn, sàn tầng hai, vách ngăn tầng trệt
      GABLE(P, 2.9, 1.0, 1.16, 0, 2.4, 0, '#ff7b54'); BOX(P, 0.3, 0.6, 0.3, 0.75, 2.95, -0.2, KEM); MATZ(P, 0.22, 0, 2.78, 0.585, KEM, 8) // mái, ống khói, cửa sổ áp mái
      BOX(P, 0.8, 0.2, 0.44, -0.62, 1.34, -0.15, KEM); BOX(P, 0.5, 0.06, 0.44, -0.47, 1.47, -0.15, '#ff8fab'); BOX(P, 0.08, 0.5, 0.44, -1.06, 1.5, -0.15, G1) // giường ở tầng hai
      BOX(P, 0.3, 0.3, 0.02, 0.62, 1.9, -0.41, '#ffd23f') // tranh
      BOX(P, 0.5, 0.3, 0.4, 0.72, 0.25, -0.1, G2) // bàn
      BOX(P, 0.24, 0.36, 0.18, -0.55, 0.28, 0.15, '#ff8fab'); BOX(P, 0.22, 0.22, 0.2, -0.55, 0.57, 0.15, '#ffe0c2'); BOX(P, 0.26, 0.1, 0.24, -0.55, 0.7, 0.15, G0) // búp bê: váy, mặt, tóc
    },
  },
  {
    ma: 'duong-ray-tau', ten: 'Đường ray tàu đồ chơi', nhom: 'do-choi', dat: 'san', rong: 4, sau: 4,
    ve: (P, o) => {
      const mau = mauCua(o), R = 1.5
      CUNG(P, R - 0.2, R - 0.12, 0, 0.05, 0, G1, 14, 0, PI * 2, true); CUNG(P, R + 0.12, R + 0.2, 0, 0.05, 0, G1, 14, 0, PI * 2, true) // hai ray
      for (let k = 0; k < 12; k++) { const a = k * PI / 6; TAM(P, 0.56, 0.14, Math.cos(a) * R, 0.03, Math.sin(a) * R, G3, -a) } // tà vẹt
      const toa = (a, ve) => CUM(P, ve, 0, PI / 2 - a, 0, Math.cos(a) * R, 0.06, Math.sin(a) * R) // đặt một toa lên vòng ray ở góc a, đầu toa hướng theo chiều chạy
      toa(PI / 2 - 0.42, (Q) => { BOX(Q, 0.84, 0.14, 0.5, 0, 0.1, 0, DEN); BOX(Q, 0.8, 0.3, 0.42, 0, 0.32, 0, mau); BOX(Q, 0.36, 0.34, 0.44, -0.2, 0.62, 0, nhat(mau, 0.45)); CYL(Q, 0.1, 0.08, 0.26, 0.22, 0.6, 0, DEN, 5); BALL(Q, 0.14, 0.3, 0.92, 0, KEM) }) // đầu tàu: bánh, thân, buồng lái, ống khói, khói
      toa(PI / 2 + 0.14, (Q) => { BOX(Q, 0.7, 0.14, 0.5, 0, 0.1, 0, DEN); BOX(Q, 0.66, 0.26, 0.42, 0, 0.3, 0, '#ffd23f'); BOX(Q, 0.4, 0.14, 0.3, 0, 0.5, 0, G2) }) // toa chở gỗ
      toa(PI / 2 + 0.66, (Q) => { BOX(Q, 0.7, 0.14, 0.5, 0, 0.1, 0, DEN); BOX(Q, 0.66, 0.26, 0.42, 0, 0.3, 0, '#7ccf8a'); BOX(Q, 0.3, 0.2, 0.3, 0, 0.53, 0, '#6fb7e9') }) // toa chở thùng
      BOX(P, 0.7, 0.5, 0.5, 0, 0.25, -0.2, KEM); GABLE(P, 0.9, 0.36, 0.66, 0, 0.5, -0.2, '#ff7b54') // nhà ga giữa vòng ray
    },
  },
  {
    ma: 'ngua-go', ten: 'Ngựa gỗ bập bênh', nhom: 'do-choi', dat: 'san', rong: 1.6, sau: 3, ngoi: [[0, 1.5, -0.05]],
    ve: (P, o) => {
      const mau = mauCua(o)
      CUM(P, (Q) => { // dựng ngựa nhìn về +x rồi xoay cả cụm cho đầu ngựa hướng +z
        for (const s of [-1, 1]) { BOX(Q, 1.2, 0.12, 0.1, 0, 0.06, s * 0.34, G1); HOPX(Q, 0.7, 0.12, 0.1, 0.9, 0.2, s * 0.34, G1, 0, 0, 0.42); HOPX(Q, 0.7, 0.12, 0.1, -0.9, 0.2, s * 0.34, G1, 0, 0, -0.42) } // hai thanh bập bênh, mỗi thanh ba khúc cong
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) HOPX(Q, 0.14, 0.95, 0.14, sx * 0.5, 0.55, sz * 0.3, G3, 0, 0, sx * 0.25) // bốn chân choãi
        BOX(Q, 1.3, 0.5, 0.5, 0, 1.15, 0, G3); HOPX(Q, 0.4, 0.8, 0.4, 0.62, 1.65, 0, G3, 0, 0, -0.5); HOPX(Q, 0.62, 0.34, 0.36, 0.98, 2.02, 0, G3, 0, 0, -0.2) // thân, cổ, đầu
        BOX(Q, 0.1, 0.18, 0.34, 0.78, 2.28, 0, G3); HOPX(Q, 0.14, 0.8, 0.14, 0.42, 1.8, 0, G0, 0, 0, -0.5); HOPX(Q, 0.14, 0.6, 0.14, -0.74, 1.18, 0, G0, 0, 0, -0.4) // tai, bờm, đuôi
        BOX(Q, 0.5, 0.1, 0.56, -0.05, 1.45, 0, mau); BOX(Q, 0.08, 0.08, 0.9, 0.7, 1.85, 0, KEM) // yên, tay cầm
        for (const s of [-1, 1]) BOX(Q, 0.08, 0.08, 0.02, 1.1, 2.08, s * 0.185, DEN) // mắt
      }, 0, -PI / 2, 0)
    },
  },
  {
    ma: 'thung-xep-hinh', ten: 'Thùng xếp hình', nhom: 'do-choi', dat: 'san', rong: 2.8, sau: 2.2,
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 1.2, 0.08, 0.9, -0.4, 0.04, -0.3, mau); for (const s of [-1, 1]) { BOX(P, 1.2, 0.7, 0.08, -0.4, 0.43, -0.3 + s * 0.41, mau); BOX(P, 0.08, 0.7, 0.74, -0.4 + s * 0.56, 0.43, -0.3, toi(mau, 0.9)) } // thùng
      BOX(P, 1.04, 0.1, 0.74, -0.4, 0.62, -0.3, '#ffd23f'); BOX(P, 0.4, 0.3, 0.4, -0.7, 0.78, -0.35, '#ff6b8b', 0.3); BOX(P, 0.36, 0.36, 0.36, -0.15, 0.8, -0.25, '#6fb7e9', -0.4); GABLE(P, 0.4, 0.3, 0.3, -0.45, 0.76, -0.08, '#7ccf8a') // khối đầy trong thùng
      BOX(P, 0.44, 0.4, 0.44, 0.75, 0.2, 0.2, '#ff9f43'); BOX(P, 0.4, 0.36, 0.4, 0.77, 0.58, 0.2, '#6fb7e9', 0.3); BOX(P, 0.36, 0.32, 0.36, 0.74, 0.92, 0.2, '#ffd23f'); GABLE(P, 0.44, 0.3, 0.36, 0.74, 1.08, 0.2, '#ff6b8b') // tháp đang xếp
      CYL(P, 0.18, 0.18, 0.4, 0.1, 0.2, 0.75, '#7ccf8a', 6); BOX(P, 0.36, 0.2, 0.36, -0.75, 0.1, 0.62, '#a48be0', 0.5); BALL(P, 0.2, 1.0, 0.2, 0.85, '#ff8fab') // khối rơi trên sàn
    },
  },
  {
    ma: 'leu-choi', ten: 'Lều chơi trong nhà', nhom: 'do-choi', dat: 'san', rong: 3.2, sau: 3.2,
    ve: (P, o) => {
      const mau = mauCua(o), nh = nhat(mau, 0.6), R = 1.35, H = 2.7, rY = (y) => R - (R - 0.12) * y / H, C30 = Math.cos(PI / 6)
      DIA(P, R + 0.2, 0, 0.03, 0, nh, 8) // thảm lót
      for (const [y0, y1, m] of [[0, 0.9, nh], [0.9, H, mau]]) { const g = new THREE.CylinderGeometry(rY(y1), rY(y0), y1 - y0, 5, 1, true, PI / 6, PI * 5 / 3); g.translate(0, (y0 + y1) / 2, 0); THEM(P, g, m) } // vải lều sáu mặt, bỏ mặt trước làm cửa; chân lều một dải nhạt
      const mat = (y0, y1, m, lui) => TUGIAC(P, [-rY(y0) / 2, y0, rY(y0) * C30 - lui], [rY(y0) / 2, y0, rY(y0) * C30 - lui], [rY(y1) / 2, y1, rY(y1) * C30 - lui], [-rY(y1) / 2, y1, rY(y1) * C30 - lui], m)
      mat(0, 1.55, toi(mau, 0.42), 0.04); mat(1.55, H, mau, 0) // cửa lều tối bên trong, mảng vải phía trên cửa
      for (const [x, z] of [[-0.3, -0.18], [0.28, -0.16], [0.02, 0.3]]) THANH(P, [-x * 0.4, 2.5, -z * 0.4], [x, 3.25, z], 0.07, G1) // ba đầu cọc ló trên đỉnh
      for (let k = 0; k < 4; k++) DUN(P, [[-0.09, 0], [0.09, 0], [0, -0.22]], 0.02, -0.27 + k * 0.18, 1.55, rY(1.55) * C30 + 0.03, MAU.tuoi[(k * 3 + 1) % 10]) // dây cờ trên cửa
      BOX(P, 0.6, 0.16, 0.5, 0.25, 0.11, 1.0, '#ffd23f', 0.3); BOX(P, 0.4, 0.14, 0.36, -0.55, 0.1, 1.3, '#ff8fab', -0.4) // hai gối
      COT(P, 0.1, 0.24, 0.78, 0.03, 1.42, G0, 5, 0.07); HAT(P, 0.11, 0.78, 0.36, 1.42, MAU.denVang, 1, 1.4, 1) // đèn bão trước cửa lều
      DUN(P, [[0, 0], [0.42, 0.13], [0, 0.26]], 0.03, 0.28, 2.98, -0.16, '#ffd23f') // cờ đuôi nheo trên đầu cọc
      for (const [s, y] of [[1, 1.7], [-1, 1.15]]) { const ap = rY(y) * C30 + 0.03; CUM(P, (Q) => DUN(Q, SAO(0.19), 0.03, 0, 0, 0, '#ffd23f'), -0.376, s * PI / 3, 0, s * Math.sin(PI / 3) * ap, y, Math.cos(PI / 3) * ap) } // sao đính trên hai mặt vải cạnh cửa
    },
  },
  {
    ma: 'ro-bot-do-choi', ten: 'Rô-bốt đồ chơi', nhom: 'do-choi', dat: 'san', rong: 1.6, sau: 1.2,
    ve: (P, o) => {
      const mau = mauCua(o)
      PHONG(P, 0.72, (Q) => {
        for (const s of [-1, 1]) { BOX(Q, 0.3, 0.14, 0.44, s * 0.22, 0.07, 0.04, XAM[1]); BOX(Q, 0.2, 0.4, 0.22, s * 0.22, 0.34, 0, KL) } // bàn chân, chân
        BOX(Q, 0.8, 0.7, 0.5, 0, 0.89, 0, mau) // thân
        BOX(Q, 0.46, 0.34, 0.03, 0, 0.93, 0.26, KEM); HAT(Q, 0.06, -0.12, 0.98, 0.29, '#ff6b8b'); HAT(Q, 0.06, 0.12, 0.98, 0.29, '#ffd23f'); BOX(Q, 0.3, 0.05, 0.02, 0, 0.84, 0.28, '#7ccf8a') // bảng ngực, hai nút, vạch đèn
        for (const s of [-1, 1]) { BOX(Q, 0.16, 0.56, 0.2, s * 0.5, 0.92, 0, KL); BOX(Q, 0.22, 0.16, 0.26, s * 0.5, 0.58, 0.02, XAM[1]) } // tay, càng
        BOX(Q, 0.2, 0.1, 0.2, 0, 1.29, 0, KL); BOX(Q, 0.7, 0.52, 0.5, 0, 1.6, 0, nhat(mau, 0.4)) // cổ, đầu
        for (const s of [-1, 1]) BOX(Q, 0.16, 0.16, 0.03, s * 0.17, 1.66, 0.26, MAU.denVang) // mắt
        BOX(Q, 0.3, 0.06, 0.03, 0, 1.46, 0.26, DEN) // miệng
        BOX(Q, 0.04, 0.26, 0.04, 0, 1.99, 0, KL); HAT(Q, 0.08, 0, 2.16, 0, '#ff6b8b') // ăng-ten
      })
    },
  },

  // ───────────── ĐÈN VÀ THẢM (`dat: 'tran'` = treo trần: đỉnh món ở y = 5, vẽ ở độ cao thật) ─────────────
  {
    ma: 'den-chum', ten: 'Đèn chùm', nhom: 'den-tham', dat: 'tran', rong: 2.6, sau: 2.6,
    ve: (P, o) => {
      const mau = mauCua(o)
      CYL(P, 0.2, 0.3, 0.12, 0, CP - 0.06, 0, VANG, 6); THANH(P, [0, CP - 0.1, 0], [0, CP - 0.95, 0], 0.07, VANG) // đế trần, dây treo
      CYL(P, 0.16, 0.3, 0.4, 0, CP - 1.15, 0, mau, 6); HAT(P, 0.22, 0, CP - 1.5, 0, VANG, 1, 1.3, 1) // bầu giữa, núm dưới
      for (let k = 0; k < 6; k++) {
        const a = k * PI / 3, c = Math.cos(a), s = Math.sin(a)
        THANH(P, [c * 0.2, CP - 1.3, s * 0.2], [c * 1.0, CP - 1.12, s * 1.0], 0.07, VANG) // tay đèn
        COT(P, 0.08, 0.16, c * 1.0, CP - 1.1, s * 1.0, KEM, 5, 0.13); HAT(P, 0.1, c * 1.0, CP - 0.82, s * 1.0, MAU.denVang, 1, 1.6, 1) // chén, bóng hình ngọn lửa
      }
    },
  },
  {
    ma: 'den-long-giay', ten: 'Chùm đèn lồng giấy', nhom: 'den-tham', dat: 'tran', rong: 2.6, sau: 1.8,
    ve: (P, o) => {
      const mau = mauCua(o), k0 = Math.floor(o.R() * 10)
      BOX(P, 2.0, 0.08, 0.5, 0, CP - 0.04, 0, G1) // thanh gỗ áp trần
      ;[[0, 0.1, 0.58, 1.75], [-0.82, -0.05, 0.42, 1.1], [0.8, 0, 0.36, 0.85]].forEach(([x, z, r, day], i) => {
        const y = CP - day - r, m = i ? tuoiThu(o, i, k0) : mau
        BOX(P, 0.03, day, 0.03, x, CP - day / 2, z, DEN) // dây
        BALL(P, r, x, y, z, m, 1, 0.86, 1) // thân đèn giấy
        COT(P, r * 0.36, 0.1, x, y + r * 0.72, z, G0, 5); COT(P, r * 0.36, 0.1, x, y - r * 0.72 - 0.1, z, G0, 5) // hai vành gỗ
        BOX(P, 0.07, 0.3, 0.07, x, y - r * 0.82 - 0.24, z, VANG) // tua
      })
    },
  },
  {
    ma: 'den-ngu-trang', ten: 'Đèn ngủ hình trăng', nhom: 'den-tham', dat: 'ban', rong: 1.4, sau: 0.9,
    ve: (P, o) => {
      const mau = mauCua(o), R = 0.5, t0 = 50 * PI / 180, pts = []
      for (let k = 0; k <= 6; k++) { const a = t0 + k * (2 * PI - 2 * t0) / 6; pts.push([R * Math.cos(a), R * Math.sin(a)]) } // cung ngoài: từ mũi trên vòng qua trái xuống mũi dưới
      for (let k = 1; k <= 4; k++) { const a = (280.5 - k * 201 / 5) * PI / 180; pts.push([0.25 + 0.39 * Math.cos(a), 0.39 * Math.sin(a)]) } // cung trong quay về mũi trên
      CYL(P, 0.42, 0.48, 0.12, 0, 0.06, 0, G1, 8) // đế gỗ
      for (const [x, z, r] of [[-0.2, 0.05, 0.2], [0.12, 0.1, 0.24], [0.02, -0.12, 0.2]]) BALL(P, r, x, 0.24, z, KEM, 1, 0.8, 1) // đám mây đỡ trăng
      DUN(P, pts, 0.2, -0.05, 0.86, 0, MAU.denVang) // trăng khuyết
      BOX(P, 0.02, 0.26, 0.02, 0.27, 1.11, 0, DEN); DUN(P, SAO(0.13), 0.06, 0.27, 0.9, 0, mau) // ngôi sao treo ở mũi trăng
    },
  },
  {
    ma: 'den-tuong-sao', ten: 'Đèn tường ngôi sao', nhom: 'den-tham', dat: 'tuong', rong: 3.4, sau: 0.4,
    ve: (P, o) => {
      const mau = mauCua(o)
      MATZ(P, 1.0, 0, 3.2, 0.02, '#fff0a6', 10); TRUZ(P, 0.5, 0.5, 0.1, 0, 3.2, 0.05, KEM, 8) // quầng sáng trên tường, đế đèn
      DUN(P, SAO(0.78), 0.14, 0, 3.2, 0.17, '#ffd23f') // sao lớn
      for (const [x, y, r, m] of [[-1.25, 3.95, 0.36, mau], [1.2, 2.5, 0.3, nhat(mau, 0.35)]]) { MATZ(P, r * 1.35, x, y, 0.02, nhat(m, 0.5), 8); DUN(P, SAO(r), 0.1, x, y, 0.07, m) } // hai sao nhỏ
      BOX(P, 0.03, 0.7, 0.03, 0.4, 2.35, 0.08, KEM); HAT(P, 0.07, 0.4, 1.96, 0.08, VANG) // dây giật
    },
  },
  {
    ma: 'tham-cau-vong', ten: 'Thảm cầu vồng', nhom: 'den-tham', dat: 'san', rong: 4.6, sau: 2.8,
    ve: (P, o) => {
      const mau = mauCua(o), BAY = ['#ff6b8b', '#ff9f43', '#ffd23f', '#7ccf8a', '#6fb7e9'], Z = 0.85
      CUNG(P, 1.98, 2.14, 0, 0.03, Z, mau, 10, 0, PI, true) // viền ngoài theo màu em chọn
      BAY.forEach((m, k) => CUNG(P, 1.98 - (k + 1) * 0.26, 1.98 - k * 0.26, 0, 0.03, Z, m, 10, 0, PI, true)) // năm dải màu
      for (const s of [-1, 1]) for (const [dx, dz, r] of [[0, 0, 0.46], [-0.4, 0.1, 0.32], [0.4, 0.12, 0.34]]) DIA(P, r, s * 1.4 + dx, 0.04, Z + dz, KEM, 8) // hai đám mây ở hai chân cầu vồng
    },
  },
  {
    ma: 'tham-con-vat', ten: 'Thảm hình gấu', nhom: 'den-tham', dat: 'san', rong: 4, sau: 3.8,
    ve: (P, o) => {
      const mau = mauCua(o)
      for (const s of [-1, 1]) { CYL(P, 0.62, 0.62, 0.03, s * 1.25, 0.015, -1.05, mau, 8); DIA(P, 0.34, s * 1.25, 0.035, -1.05, nhat(mau, 0.55), 8) } // hai tai
      CYL(P, 1.6, 1.6, 0.04, 0, 0.02, 0.2, mau, 12) // mặt
      DIA(P, 0.68, 0, 0.045, 0.75, KEM, 10); DIA(P, 0.2, 0, 0.05, 0.5, DEN, 6); TAM(P, 0.06, 0.3, 0, 0.05, 0.8, DEN); TAM(P, 0.44, 0.06, 0, 0.05, 0.96, DEN) // mõm, mũi, miệng
      for (const s of [-1, 1]) { DIA(P, 0.15, s * 0.6, 0.045, -0.15, DEN, 6); DIA(P, 0.24, s * 1.05, 0.045, 0.5, '#ff8fab', 8) } // mắt, má hồng
    },
  },

  // ───────────── GIƯỜNG VÀ BÀN THEO CHỦ ĐỀ ─────────────
  {
    ma: 'giuong-tau-vu-tru', ten: 'Giường tàu vũ trụ', nhom: 'chu-de', dat: 'san', rong: 3.4, sau: 5, ngoi: [[0, 0.97, 0.4]],
    ve: (P, o) => {
      const mau = mauCua(o), DEM = '#34437f'
      BOX(P, 2.6, 0.6, 4.2, 0, 0.3, 0, KEM); BOX(P, 2.4, 0.3, 4.0, 0, 0.75, 0, '#e8eefb') // thân tàu làm khung giường, nệm
      BOX(P, 2.44, 0.2, 2.6, 0, 0.95, 0.7, DEM); BOX(P, 2.46, 0.22, 0.4, 0, 0.96, -0.5, nhat(DEM, 0.5)); BOX(P, 1.4, 0.25, 0.8, 0, 1.0, -1.5, KEM) // chăn trời đêm, mép chăn, gối
      for (const [x, z] of [[-0.7, 0.3], [0.5, 0.05], [-0.2, 1.1], [0.8, 1.3], [-0.85, 1.6]]) TAM(P, 0.2, 0.2, x, 1.055, z, '#ffd23f', PI / 4) // sao trên chăn
      BOX(P, 1.5, 2.6, 0.3, 0, 1.3, -2.25, KEM); GABLE(P, 1.5, 1.1, 0.3, 0, 2.6, -2.25, mau); BOX(P, 1.54, 0.2, 0.34, 0, 2.4, -2.25, mau) // đầu giường là tên lửa dựng đứng: thân, mũi, đai màu
      TRUZ(P, 0.38, 0.38, 0.08, 0, 1.75, -2.08, mau, 8); MATZ(P, 0.27, 0, 1.75, -2.035, TROI, 8) // cửa sổ tròn
      DUN(P, [[0, 0], [0.75, 0], [0, 1.4]], 0.2, 0.75, 0, -2.25, mau); DUN(P, [[0, 0], [0, 1.4], [-0.75, 0]], 0.2, -0.75, 0, -2.25, mau) // hai cánh đuôi
      BOX(P, 2.6, 0.95, 0.2, 0, 0.475, 2.2, mau) // chân giường
      for (const s of [-1, 1]) { TRUZ(P, 0.34, 0.22, 0.24, s * 0.65, 0.5, 2.4, KL, 6); MATZ(P, 0.26, s * 0.65, 0.5, 2.525, '#ff9f43', 6) } // hai ống phụt, lửa
    },
  },
  {
    ma: 'giuong-cong-chua', ten: 'Giường công chúa có màn', nhom: 'chu-de', dat: 'san', rong: 3.4, sau: 5, ngoi: [[0, 0.97, 0.4]],
    ve: (P, o) => {
      const mau = mauCua(o), nh = nhat(mau, 0.55)
      BOX(P, 2.6, 0.6, 4.2, 0, 0.3, 0, KEM); BOX(P, 2.4, 0.3, 4.0, 0, 0.75, 0, HONG); BOX(P, 2.44, 0.2, 2.6, 0, 0.95, 0.7, mau) // khung, nệm, chăn
      BOX(P, 1.4, 0.25, 0.8, 0, 1.0, -1.5, KEM); DUN(P, TIM(0.7), 0.2, 0, 1.42, -1.0, '#ff6b8b') // gối, gối hình tim dựng trước gối
      BOX(P, 2.6, 2.0, 0.2, 0, 1.0, -2.2, KEM); DUN(P, [[-0.55, 0], [0.55, 0], [0.65, 0.5], [0.28, 0.24], [0, 0.62], [-0.28, 0.24], [-0.65, 0.5]], 0.14, 0, 2.0, -2.2, VANG) // đầu giường, vương miện
      CYL(P, 0.12, 0.85, 0.7, 0, 3.85, -1.95, mau, 5); HAT(P, 0.14, 0, 4.3, -1.95, VANG, 1, 1.4, 1) // chóp màn treo phía trên đầu giường, núm vàng
      BOX(P, 1.5, 1.6, 0.05, 0, 2.75, -2.32, nh) // lớp màn mỏng sau đầu giường
      for (const s of [-1, 1]) {
        HOPX(P, 0.14, 1.68, 0.6, s * 1.1, 2.75, -2.0, nh, 0, 0, s * 0.437); BOX(P, 0.2, 1.5, 0.6, s * 1.45, 1.25, -2.0, nh) // màn xoè từ chóp ra hai bên rồi rủ thẳng xuống
        BOX(P, 0.3, 0.12, 0.7, s * 1.45, 2.0, -2.0, VANG) // dây buộc màn
      }
      BOX(P, 2.6, 0.95, 0.16, 0, 0.475, 2.18, KEM); BOX(P, 2.46, 0.22, 0.4, 0, 0.96, -0.5, nh) // chân giường, mép chăn gấp
    },
  },
  {
    ma: 'giuong-tang-cau-truot', ten: 'Giường tầng có cầu trượt', nhom: 'chu-de', dat: 'san', rong: 6.8, sau: 4.8, ngoi: [[-1.8, 0.95, 0.3], [-1.8, 2.75, 0.3]],
    ve: (P, o) => {
      const mau = mauCua(o), X = -1.8 // giường lệch trái, cầu trượt đổ sang phải
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) BOX(P, 0.24, 3.4, 0.24, X + sx * 1.3, 1.7, sz * 2.1, G1) // bốn cột
      BOX(P, 2.6, 0.3, 4.2, X, 0.5, 0, G3); BOX(P, 2.4, 0.25, 4.0, X, 0.77, 0, KEM) // tầng dưới
      BOX(P, 2.6, 0.3, 4.2, X, 2.3, 0, G3); BOX(P, 2.4, 0.25, 4.0, X, 2.57, 0, KEM); BOX(P, 2.44, 0.16, 2.2, X, 2.76, 0.7, mau); BOX(P, 1.3, 0.2, 0.7, X, 2.78, -1.5, HONG) // tầng trên: giát, nệm, chăn, gối
      BOX(P, 2.6, 0.9, 0.14, X, 3.0, -2.1, G1); BOX(P, 0.12, 0.5, 4.0, X - 1.3, 3.05, 0, G1); BOX(P, 0.12, 0.5, 2.7, X + 1.3, 3.05, -0.65, G1) // đầu giường, lan can sau, lan can trước chừa lối ra cầu trượt
      for (const y of [0.9, 1.5, 2.0]) BOX(P, 2.36, 0.1, 0.1, X, y, 2.1, G0) // thang ở chân giường
      const dx = 3.0, dy = 2.25, L = Math.hypot(dx, dy), a = -Math.atan2(dy, dx), cx = X + 1.3 + dx / 2, cz = 1.4
      HOPX(P, L, 0.1, 1.1, cx, 2.45 - dy / 2, cz, mau, 0, 0, a) // máng trượt
      for (const s of [-1, 1]) HOPX(P, L, 0.34, 0.08, cx, 2.6 - dy / 2, cz + s * 0.55, nhat(mau, 0.4), 0, 0, a) // hai thành máng
      BOX(P, 0.7, 0.1, 1.1, X + 1.3 + dx + 0.3, 0.2, cz, mau) // đoạn hãm cuối máng
    },
  },
  {
    ma: 'giuong-xe-dua', ten: 'Giường xe đua', nhom: 'chu-de', dat: 'san', rong: 3.8, sau: 5.4, ngoi: [[0, 1.1, -0.3]],
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 2.8, 0.7, 4.8, 0, 0.45, 0, mau) // thân xe làm khung giường
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) TRUN(P, 0.5, 0.34, sx * 1.42, 0.5, sz * 1.55, DEN, 6, 'x') // bốn bánh
      BOX(P, 2.4, 0.25, 3.1, 0, 0.92, -0.55, KEM); BOX(P, 2.44, 0.18, 1.8, 0, 1.06, 0.05, nhat(mau, 0.5)); BOX(P, 1.4, 0.25, 0.8, 0, 1.12, -1.6, KEM) // nệm, chăn, gối
      BOX(P, 2.8, 0.5, 1.1, 0, 1.05, 1.85, mau); TAM(P, 0.5, 1.1, 0, 1.305, 1.85, KEM) // nắp ca-pô, sọc đua
      HOPX(P, 2.4, 0.6, 0.06, 0, 1.52, 1.25, TROI, -0.5) // kính chắn gió
      for (const s of [-1, 1]) MATZ(P, 0.24, s * 0.95, 0.85, 2.405, MAU.denVang, 8) // đèn pha
      BOX(P, 1.0, 0.22, 0.04, 0, 0.5, 2.41, DEN); BOX(P, 2.96, 0.16, 0.14, 0, 0.2, 2.44, KL) // lưới tản nhiệt, cản trước
      for (const s of [-1, 1]) BOX(P, 0.14, 1.3, 0.14, s * 0.95, 1.45, -2.3, DEN) // hai trụ cánh gió
      BOX(P, 3.0, 0.14, 0.7, 0, 2.15, -2.3, mau) // cánh gió làm đầu giường
    },
  },
  {
    ma: 'ban-choi-game', ten: 'Bàn chơi game', nhom: 'chu-de', dat: 'san', rong: 3.8, sau: 1.9,
    ve: (P, o) => {
      const mau = mauCua(o), TOI = '#2f3142'
      BOX(P, 3.4, 0.12, 1.6, 0, 1.04, 0, TOI); BOX(P, 3.4, 0.06, 0.05, 0, 1.0, 0.8, mau) // mặt bàn, dải đèn mép bàn
      for (const s of [-1, 1]) { BOX(P, 0.14, 0.98, 1.4, s * 1.55, 0.49, 0, TOI); BOX(P, 0.04, 0.9, 0.1, s * 1.64, 0.5, 0.66, mau) } // hai chân bàn, vạch đèn màu
      BOX(P, 2.2, 1.2, 0.1, -0.35, 1.95, -0.45, DEN); TAMZ(P, 2.04, 1.04, -0.35, 1.95, -0.395, '#3b4a8c'); TAMZ(P, 2.04, 0.3, -0.35, 1.58, -0.39, '#7ccf8a') // màn hình: trời đêm, mặt đất
      for (const [x, y, w, h, m] of [[-0.95, 1.88, 0.3, 0.3, '#ffd23f'], [-0.25, 2.14, 0.5, 0.14, KEM], [0.25, 1.85, 0.24, 0.24, '#ff6b8b']]) TAMZ(P, w, h, x, y, -0.385, m) // nhân vật, mây, quái
      BOX(P, 0.16, 0.3, 0.12, -0.35, 1.24, -0.5, DEN); BOX(P, 0.8, 0.05, 0.4, -0.35, 1.125, -0.45, DEN) // chân màn hình
      BOX(P, 1.1, 0.06, 0.4, -0.45, 1.13, 0.3, DEN); for (let k = 0; k < 3; k++) TAM(P, 0.98, 0.07, -0.45, 1.165, 0.19 + k * 0.11, k === 1 ? mau : nhat(mau, 0.5)) // bàn phím có đèn
      TAM(P, 0.6, 0.5, 0.6, 1.105, 0.3, mau); BOX(P, 0.16, 0.08, 0.26, 0.6, 1.14, 0.3, DEN) // tấm lót, chuột
      BOX(P, 0.5, 1.1, 1.0, 1.35, 1.65, -0.2, DEN); MATZ(P, 0.17, 1.35, 1.85, 0.305, mau, 8); BOX(P, 0.3, 0.05, 0.02, 1.35, 1.4, 0.31, mau) // thùng máy, quạt sáng, vạch đèn
      for (const s of [-1, 1]) { BOX(P, 0.12, 0.3, 0.26, -1.4 + s * 0.24, 1.25, 0.35, mau); BOX(P, 0.06, 0.3, 0.1, -1.4 + s * 0.27, 1.5, 0.35, DEN) } // tai nghe dựng trên bàn: hai chụp tai, hai càng
      BOX(P, 0.6, 0.06, 0.1, -1.4, 1.66, 0.35, DEN) // quai tai nghe
    },
  },
  {
    ma: 'vong', ten: 'Võng trong nhà', nhom: 'chu-de', dat: 'san', rong: 5, sau: 2, ngoi: [[0, 0.9, 0]],
    ve: (P, o) => {
      const mau = mauCua(o), nh = nhat(mau, 0.5)
      BOX(P, 3.7, 0.12, 0.16, 0, 0.06, 0, G1) // thanh đế
      for (const s of [-1, 1]) { BOX(P, 0.16, 0.12, 1.5, s * 1.72, 0.06, 0, G1); HOPX(P, 0.16, 2.25, 0.16, s * 1.98, 1.1, 0, G1, 0, 0, -s * 0.25) } // hai chân ngang, hai trụ choãi
      const xs = [-1.6, -1.0, -0.35, 0.35, 1.0, 1.6], ys = [1.5, 1.02, 0.8, 0.8, 1.02, 1.5]
      for (let i = 0; i < 5; i++) { const dx = xs[i + 1] - xs[i], dy = ys[i + 1] - ys[i]; HOPX(P, Math.hypot(dx, dy) + 0.03, 0.06, 1.3, (xs[i] + xs[i + 1]) / 2, (ys[i] + ys[i + 1]) / 2, 0, i % 2 ? nh : mau, 0, 0, Math.atan2(dy, dx)) } // tấm vải võng năm khúc, sọc hai màu
      for (const s of [-1, 1]) for (const z of [-0.6, 0.6]) THANH(P, [s * 1.6, 1.5, z], [s * 2.24, 2.12, 0], 0.04, KEM) // dây võng
      HOPX(P, 0.6, 0.18, 0.9, -1.2, 1.3, 0, KEM, 0, 0, -0.675) // gối
      BALL(P, 0.2, 0.75, 1.08, 0.1, '#ffd23f', 1, 0.9, 1); for (const s of [-1, 1]) HAT(P, 0.08, 0.75 + s * 0.12, 1.28, 0.1, '#ffd23f') // thú bông nằm trên võng
      HOPX(P, 0.4, 0.06, 0.5, 0.1, 0.87, -0.15, '#6fb7e9', 0, 0.3) // quyển truyện
    },
  },

  // ───────────── SÀN VÀ TƯỜNG: mỗi mục bày một kiểu sàn / tường kèm vài món để thấy tổng thể (không tính ngân sách) ─────────────
  {
    ma: 'nen-san-go', ten: 'Sàn gỗ (phòng ngủ)', nhom: 'nen', dat: 'san', rong: 16, sau: 11, khongNganSach: true,
    ve: (P, o) => bayPhong(P, o, 'san-go', 'tuong-tron', MAU.tuong[0], [
      ['giuong-doi', -4.3, -2.5, 0, 0, '#ff8fab'], ['gau-bong', -3.4, -1.0, 0, 1.08, '#6fb7e9'], ['tu-dau-giuong', -1.2, -4.3, 0, 0, '#ffb703'],
      ['tu-quan-ao', 1.6, -4.3, 0, 0, '#6fb7e9'], ['ban-trang-diem', 5.0, -4.1, 0, 0, '#a48be0'], ['tranh-phong-canh', -4.3, TT],
      ['tham-tron', 1.0, 1.2, 0, 0, '#ffb703'], ['gia-treo-do', -6.2, 2.6, Q4], ['den-cay', 6.1, 0.4, 0, 0, '#7ccf8a'], ['cap-sach', 3.4, -0.3, -0.4, 0, '#ff7b54'],
    ]),
  },
  {
    ma: 'nen-san-gach', ten: 'Sàn gạch ô (bếp)', nhom: 'nen', dat: 'san', rong: 16, sau: 11, khongNganSach: true,
    ve: (P, o) => bayPhong(P, o, 'san-gach', 'tuong-tron', MAU.tuong[8], [
      ['tu-lanh', -6.0, -4.3, 0, 0, '#ff8fab'], ['bep', -3.9, -4.3, 0, 0, '#ff7b54'], ['bon-rua', -1.3, -4.3, 0, 0, '#ffd23f'], ['ke-bat-dia', -1.3, TT, 0, 0, '#6fb7e9'],
      ['binh-nuoc', 0.9, -4.4, 0, 0, '#6fb7e9'], ['ke-tivi', 4.0, -4.4, 0, 0, '#7ccf8a'], ['lo-vi-song', 3.2, -4.4, 0, 0.88, '#ff8fab'], ['dong-ho-treo-tuong', 4.9, TT, 0, 0, '#ff7b54'],
      ['ban-an', 1.0, 0.6, 0, 0, '#6fb7e9'], ['ghe-an', 0.1, -0.85, 0, 0, '#ffb703'], ['ghe-an', 1.9, -0.85, 0, 0, '#ffb703'],
      ['ghe-an', 0.1, 2.05, Math.PI, 0, '#ffb703'], ['ghe-an', 1.9, 2.05, Math.PI, 0, '#ffb703'], ['chau-cay-canh', -6.0, 2.6],
    ]),
  },
  {
    ma: 'nen-san-tham', ten: 'Sàn thảm (phòng khách)', nhom: 'nen', dat: 'san', rong: 16, sau: 11, khongNganSach: true,
    ve: (P, o) => bayPhong(P, o, 'san-tham', 'tuong-tron', MAU.tuong[7], [
      ['ke-tivi', 0, -4.4, 0, 0, '#6fb7e9'], ['tivi', 0, -4.4, 0, 0.88], ['loa', -3.0, -4.4, 0, 0, '#ffb703'], ['loa', 3.0, -4.4, 0, 0, '#ffb703'], ['den-day', 0, TT],
      ['tranh-bo-ba', -5.2, TT], ['quat-cay', 5.8, -3.6, -0.5, 0, '#6fb7e9'],
      ['tham-chu-nhat', -0.6, 0.6, 0, 0, '#ff8fab'], ['ghe-dai', -4.6, 0.6, Q4, 0, '#5fc4c0'], ['ban-tra', -0.8, 0.6, Q4, 0.06, '#ff7b54'],
      ['ghe-don', 3.6, 0.4, -Q4, 0, '#ffb703'], ['ghe-luoi', 1.4, 3.6, 2.6, 0, '#a48be0'],
    ]),
  },
  {
    ma: 'nen-san-da', ten: 'Sàn đá (góc khoe)', nhom: 'nen', dat: 'san', rong: 16, sau: 11, khongNganSach: true,
    ve: (P, o) => bayPhong(P, o, 'san-da', 'tuong-tron', MAU.tuong[3], [
      ['tu-trung-bay', -5.0, -4.4, 0, 0, '#ff8fab'], ['ke-cup', -1.9, -4.3, 0, 0, '#ff6b8b'], ['khung-anh-lop', -1.9, TT, 0, 0.4, '#ffb703'],
      ['be-ca', 1.3, -4.4, 0, 0, '#5fc4c0'], ['long-chim', 4.0, -3.9, 0, 0, '#ffd23f'], ['chau-cay-canh', 6.0, -4.0], ['bong-bay', -5.8, 0.8],
      ['tham-tron', 0.2, 1.2, 0, 0, '#6fb7e9'], ['gau-bong', 0.2, 1.2, 0.3, 0.07, '#ff6b8b'], ['ghe-luoi', 3.6, 1.6, -0.5, 0, '#ff7b54'],
    ]),
  },
  {
    ma: 'nen-tuong-tron', ten: 'Tường trơn (góc học)', nhom: 'nen', dat: 'san', rong: 16, sau: 11, khongNganSach: true,
    ve: (P, o) => bayPhong(P, o, 'san-go', 'tuong-tron', MAU.tuong[1], [
      ['ban-hoc', -4.9, -4.2, 0, 0, '#6fb7e9', { trong: true }], ['may-tinh-de-ban', -4.55, -3.9, 0, 1.1, '#6fb7e9'], ['den-ban', -5.95, -3.7, 0, 1.1, '#ffb703'],
      ['ghe-hoc', -4.7, -2.5, Math.PI, 0, '#ff7b54'], ['ke-sach-cao', -1.6, -4.5], ['bang-trang', 1.9, TT],
      ['ke-sach-thap', 5.3, -4.5, 0, 0, '#ffb703'], ['qua-dia-cau', 4.7, -4.45, 0, 1.86], ['gia-ve', 3.2, -0.6, -0.5, 0, '#ff8fab'],
      ['cap-sach', -2.6, -2.2, 0.3, 0, '#7ccf8a'], ['tham-chu-nhat', -0.6, 1.8, 0, 0, '#7ccf8a'], ['ghe-luoi', -0.6, 1.8, 0.2, 0.06, '#ffb703'],
    ]),
  },
  {
    ma: 'nen-tuong-soc', ten: 'Tường sọc (phòng ngủ hai bạn)', nhom: 'nen', dat: 'san', rong: 16, sau: 11, khongNganSach: true,
    ve: (P, o) => bayPhong(P, o, 'san-go', 'tuong-soc', MAU.tuong[2], [
      ['giuong-tang', -5.3, -2.5, 0, 0, '#ff7b54'], ['tu-dau-giuong', -3.0, -4.3, 0, 0, '#ffb703'], ['tranh-hoa', -1.0, TT, 0, 0, '#ff6b8b'],
      ['ke-sach-thap', 1.6, -4.5, 0, 0, '#ff8fab'], ['cup', 1.0, -4.45, 0, 1.86], ['den-day', 2.0, TT], ['giuong-don', 5.3, -2.7, 0, 0, '#a48be0'],
      ['nem-ngu', 0.4, 1.4, Q4, 0, '#6fb7e9'], ['gau-bong', -3.2, 1.0, 0.4, 0, '#ffd23f'], ['bong-bay', 3.4, -0.6],
    ]),
  },
  {
    ma: 'nen-tuong-chan-go', ten: 'Tường chân gỗ (phòng nhạc)', nhom: 'nen', dat: 'san', rong: 16, sau: 11, khongNganSach: true,
    ve: (P, o) => bayPhong(P, o, 'san-go', 'tuong-chan-go', MAU.tuong[7], [
      ['dan-dien', -4.6, -3.5, 0, 0, '#ff8fab'], ['tranh-phong-canh', -4.6, TT, 0, 0.3], ['loa', -1.9, -4.3, 0, 0, '#5fc4c0'],
      ['ke-sach-thap', 1.0, -4.45, 0, 0, '#6fb7e9'], ['cup', 0.4, -4.4, 0, 1.86], ['dong-ho-treo-tuong', 3.3, TT, 0, 0.3, '#ffb703'],
      ['ghe-don', 4.9, -3.6, -0.35, 0, '#ff7b54'], ['den-cay', 6.3, -4.3, 0, 0, '#ffd23f'],
      ['tham-tron', -0.4, 1.0, 0, 0, '#a48be0'], ['ban-tra', -0.4, 1.0, 0, 0.07, '#ffd23f'], ['ghe-luoi', -3.6, 1.8, 0.9, 0, '#7ccf8a'],
    ]),
  },
  {
    ma: 'nen-tuong-gach', ten: 'Tường gạch (góc vẽ)', nhom: 'nen', dat: 'san', rong: 16, sau: 11, khongNganSach: true,
    ve: (P, o) => bayPhong(P, o, 'san-go', 'tuong-gach', null, [
      ['ghe-dai', 1.2, -4.1, 0, 0, '#ffb703'], ['khung-anh-lop', 1.2, TT, 0, 0.2, '#6fb7e9'], ['tranh-bo-ba', -4.4, TT], ['chau-cay-canh', -6.2, -4.1],
      ['gia-ve', -4.0, -2.4, 0.35, 0, '#ff8fab'], ['cap-sach', -1.7, -3.9, 0.2, 0, '#a48be0'], ['quat-cay', 5.6, -3.6, -0.5, 0, '#ff7b54'],
      ['tham-chu-nhat', 1.2, -1.5, 0, 0, '#5fc4c0'], ['ban-tra', 1.2, -1.7, 0, 0.06, '#6fb7e9'], ['bong-bay', 4.8, 1.0],
    ]),
  },
  {
    ma: 'nen-phong-tam', ten: 'Phòng tắm (ghép thử đợt 4)', nhom: 'nen', dat: 'san', rong: 16, sau: 11, khongNganSach: true,
    ve: (P, o) => bayPhong(P, o, 'san-gach', 'tuong-tron', MAU.tuong[2], [
      ['bon-tam', -4.6, -3.9, 0, 0, '#a48be0'], ['cua-so-tron', -4.6, TT, 0, 0.5], ['may-giat', -1.5, -4.2, 0, 0, '#5fc4c0'],
      ['bon-rua-mat', 1.0, -4.3, 0, 0, '#ff8fab'], ['bon-cau', 3.4, -3.8, 0, 0, '#7ccf8a'], ['rem-sao', 3.4, TT, 0, 0.3], ['voi-sen', 5.7, -3.9, 0, 0, '#6fb7e9'],
      ['gia-khan', -6.3, 1.2, Q4, 0, '#ffb703'], ['tham-tron', 0.6, 0.6, 0, 0, '#5fc4c0'], ['robot-hut-bui', 4.2, 2.4, -0.6, 0, '#ffd23f'], ['chau-cay-canh', 6.2, 3.4],
    ]),
  },
  {
    ma: 'nen-phong-chu-de', ten: 'Phòng ngủ chủ đề vũ trụ (ghép thử đợt 4)', nhom: 'nen', dat: 'san', rong: 16, sau: 11, khongNganSach: true,
    ve: (P, o) => bayPhong(P, o, 'san-tham', 'tuong-soc', MAU.tuong[5], [
      ['giuong-tau-vu-tru', -4.9, -2.55, 0, 0, '#ff7b54'], ['cua-so-vom', -1.2, TT], ['rem-vai', -1.2, TT, 0, 0, '#6fb7e9'],
      ['ban-choi-game', 3.4, -4.1, 0, 0, '#5fc4c0'], ['ghe-hoc', 3.2, -2.5, Math.PI, 0, '#ff7b54'], ['den-tuong-sao', 3.2, TT, 0, 0.75, '#ff8fab'],
      ['den-long-giay', 1.05, 0.4, Q4, 0, '#ffd23f'], ['tham-cau-vong', 0.4, 0.6, 0, 0, '#a48be0'], ['ro-bot-do-choi', 0.4, 1.0, 0.3, 0.05, '#6fb7e9'],
      ['duong-ray-tau', -4.4, 2.6, 0, 0, '#ff6b8b'], ['leu-choi', 5.0, 2.4, -0.5, 0, '#ffb703'],
    ]),
  },
]
