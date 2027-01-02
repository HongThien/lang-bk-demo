// KHO HÌNH — MẢNG VŨ TRỤ (bộ hình cho một map trên MẶT TRĂNG). Luật: PHONG-CACH.md.
// Chưa có gì của file này được ../main.js nhập. Tinh thần khám phá, vui: không vũ khí, không chữ, không nhãn hãng, không cờ quốc gia.
// Món đặt ở gốc toạ độ, đáy ở y = 0, MẶT TRƯỚC hướng +z. 30 mục trong 4 nhóm, thêm 1 mục ghép:
//   o-dat (4)      : ô đất 6 × 6 (O_DAT của dat.js), `nganSach: 60`, tâm ở gốc, không phần nào thò khỏi ô. Cao độ CÙNG SỐ với dat.js:
//                    mặt trăng = mặt cỏ (0,02) · nền kim loại = mặt gạch (0,05) · đường lát = mặt đường (0,03), viền cao 0,10. `noi` viết như dat.js (T = −x · P = +x · D = +z · X = −z).
//                    Ô có hố ghi `ho` { x, z, r, cao }: bờ hố nhô lên `cao`, đi qua được nhưng nhấp nhô.
//   do-le (10)     : `nganSach` chung 250. Cờ cắm chỉ có MÀU LỚP (`o.mau`), không hình gì trên cờ. Vệ tinh: truyền `o.bay = true` thì bỏ giá trưng bày (để phố treo lên trời).
//   xe (6)         : `nganSach: 400`, khuôn như xe.js { rong, dai, kieu, ngoi, ve }, đầu xe hướng +z. Thêm `kieu: 'tu-di'` cho người máy tự đi (không ai ngồi, `ngoi: []`)
//                    · `bay: true` = lơ lửng, không chạm đất · `quat` [{ x, y, z, truc, r }] tâm quạt nâng · `mat` [x, y, z] tâm màn hình mặt của người máy.
//   cong-trinh (10): `nganSach: 1200`, có `rong`, `sau`, `chan` (hộp cản [[x0, x1, z0, z1], …]), `diem` (chỗ em đứng: TRONG ô rong × sau, NGOÀI mọi hộp cản).
//                    Thêm khi cần: `choXe` [{ x, z, ry, y }] chỗ đậu một tàu · `matSan` cao độ mặt sân đi lên được · `loiQua` [x0, x1, z0, z1] + `caoThong` lối đi xuyên qua
//                    · `tam` [x, y, z] tâm phần phát sáng / phần quay / chỗ ra khói để phố gắn hiệu ứng · `dinh` cao độ đỉnh.
//   ghep (1, ngoài 30): một góc căn cứ mặt trăng, có `xe-ten-lua` và `xe-dia-bay` của xe.js đặt vào bằng datMon; chỉ để soi các mục đứng cạnh nhau, phố không dùng.
// Phần "màu của lớp" lấy `o.mau`, không truyền thì lấy một màu trong MAU.tuoi. Kính là màu đặc (kho không có vật liệu trong suốt): vòm kính để hở ba múi phía trước cho thấy vườn bên trong.
//
// CẦN THÊM Ở LÕI (đang viết tạm trong file này; CUM, TG, HOPM, DIAZ, TAMZ cùng tên và cùng tham số với bản ở giao-thong.js, VAT, LOP, HONG với bản ở xe.js, để sau gom một lượt):
//   · CUM dựng một cụm mảnh rồi phóng / xoay ba trục / dời cả cụm · TG tam giác, tứ giác rời theo toạ độ đỉnh (bản này thêm `haiMat`) · HOPM hộp chỉ vẽ những mặt cần (nền ô đất 10 tam giác)
//   · TRX mặt tròn xoay quanh trục đứng, có `pha` và dời tâm (thân tên lửa, mái vòm, bờ hố, vành phẳng trên mặt sân) · TRU vách trụ có một mặt phẳng hướng +z · ONGN ống nằm có mặt phẳng trên / dưới / trước / sau
//   · MUI các múi của một vòm, chọn múi nào có tấm, có màu mặt trong · HOC hốc lõm mở về +z (lòng xưởng, 10 tam giác) · CHAO chảo thu sóng hai mặt
//   · VAT hộp vát đáy và nóc khác cỡ · LOP bánh có mâm · HONG mặt cắt nhìn ngang hông đùn theo x · DIAZ đĩa dựng đứng · TAMZ tấm dựng đứng
//   · cuaKin cửa kín hơi (20 tam giác) · cuaTron cửa sổ tròn (16 tam giác): hai món dùng lại ở 7 công trình
//   · Cao độ mặt cỏ, mặt đường, mặt gạch, mặt viền của ô đất (dat.js không xuất) — file này đang chép lại số.
import * as THREE from 'three'
import { BOX, CYL, BALL, BANH, THEM, HOPX, THANH, COT, TRUN, NON, VOM, HAT, DIA, TAM, DUN, toi, nhat, datMon, MAU } from './loi.js'
import { O_DAT } from './dat.js'
import { DANH_MUC as KHO_XE } from './xe.js'

export const NGAN_SACH = 250       // đồ lẻ
export const NS_CONG_TRINH = 1200  // công trình
export const NS_XE = 400           // xe và người máy
export const NS_O_DAT = 60         // một ô đất

// ───────────── màu cố định của mảng ─────────────
const DEN = MAU.den, KL = MAU.kimLoai, KEM = MAU.kem, DV = MAU.denVang, KINH = MAU.kinh, XAM = MAU.xam[0], XAM2 = MAU.xam[1], VANG = MAU.vang
const DAT = '#cbc8d8', DAT2 = '#b9b5c9', DAT_TOI = '#9e99b3', DAT_SANG = '#e2dfec' // đất mặt trăng: nền, chỗ sẫm, lòng hố, chỗ sáng
const THIEN = '#5d5673'            // đá thiên thạch
const SAN = '#aeb4c4', THEP = '#7d8498', DUONG = '#6f7690' // nền kim loại, thép sẫm, mặt đường của trạm
const LAM = '#7fe9ff', HG = MAU.tuoi[0], TM = '#a78bfa', CAM = '#ff9f43', DO = '#ff6b6b', LUC = '#58c86a', NGOC = MAU.tuoi[6], PIN = '#35507c'
const TAU = Math.PI * 2, DEG = Math.PI / 180
const E = 0.012 // tấm phẳng nằm trên nền chừng này để không nhấp nháy (cùng số với dat.js)
const Y_CO = 0.02, Y_DUONG = 0.03, Y_GACH = 0.05, Y_VIEN = 0.10 // CÙNG SỐ với dat.js
const mauLop = (o) => o.mau || o.pick(MAU.tuoi)

// ───────────── HÀM TẠM (chờ đưa vào lõi) ─────────────
// dựng vài mảnh bằng ve(Q) rồi phóng s, xoay (rx → rz → ry) và dời cả cụm
function CUM(P, ve, { s = 1, rx = 0, rz = 0, ry = 0, x = 0, y = 0, z = 0 } = {}) {
  const Q = []; ve(Q)
  for (const g of Q) { if (s !== 1) g.scale(s, s, s); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); P.push(g) }
}
// tam giác / tứ giác rời: ds = [[a, b, c] hoặc [a, b, c, d], …], mỗi đỉnh [x, y, z], đi NGƯỢC chiều kim đồng hồ khi nhìn từ phía mặt ngoài.
// ngua = true: tự lật để mặt nào cũng ngửa lên trời · haiMat = true: vẽ cả mặt sau
function TG(P, ds, col, ngua = false, haiMat = false) {
  const v = []
  for (const t of ds) for (let [a, b, c] of (t.length === 4 ? [[t[0], t[1], t[2]], [t[0], t[2], t[3]]] : [t])) {
    if (ngua && (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) < 0) [b, c] = [c, b]
    v.push(...a, ...b, ...c); if (haiMat) v.push(...a, ...c, ...b)
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3)); g.computeVertexNormals(); THEM(P, g, col)
}
// hộp x0..x1 × y0..y1 × z0..z1 chỉ vẽ các mặt ghi trong `mat`: x X (hai mặt bên) · y Y (đáy, nóc) · z Z (sau, trước) — 2 tam giác một mặt
function HOPM(P, x0, x1, y0, y1, z0, z1, col, mat = 'xXYzZ') {
  const q = []
  if (mat.includes('X')) q.push([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]])
  if (mat.includes('x')) q.push([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]])
  if (mat.includes('Y')) q.push([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]])
  if (mat.includes('y')) q.push([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]])
  if (mat.includes('Z')) q.push([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]])
  if (mat.includes('z')) q.push([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]])
  TG(P, q, col)
}
// mặt tròn xoay quanh trục đứng qua (x, z): pts = [[bán kính, y], …]. Đi từ đáy lên theo mặt ngoài thì mặt ngoài hiện; đi ngược lại thì mặt trong hiện — 2 × seg tam giác một đoạn
const TRX = (P, pts, col, seg = 8, x = 0, z = 0, pha = 0) => { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg, pha); if (x || z) g.translate(x, 0, z); THEM(P, g, col) }
// hộp vát: đáy wb × db ở cao độ y, nóc wt × dt ở y + h, nóc lệch dz theo z
function VAT(P, wb, db, wt, dt, h, x, y, z, col, dz = 0) {
  const g = new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), p = g.attributes.position
  for (let i = 0; i < p.count; i++) { const t = p.getY(i) > 0; p.setXYZ(i, p.getX(i) * (t ? wt : wb), t ? h : 0, p.getZ(i) * (t ? dt : db) + (t ? dz : 0)) }
  g.computeVertexNormals(); g.translate(x, y, z); THEM(P, g, col)
}
// bánh (trục theo x): lốp + mâm là đĩa phẳng. ben = +1 mâm phía +x, −1 phía −x, 0 cả hai phía
function LOP(P, r, w, x, y, z, seg = 6, ben = 0, lop = DEN, mam = KL) {
  BANH(P, r, w, x, y, z, lop, seg)
  for (const s of ben ? [ben] : [1, -1]) { const g = new THREE.CircleGeometry(r * 0.55, seg); g.rotateY(s * Math.PI / 2); g.translate(x + s * (w / 2 + 0.01), y, z); THEM(P, g, mam) }
}
// đĩa dựng đứng nhìn từ +z (seg tam giác) · tấm chữ nhật dựng đứng nhìn từ +z (2 tam giác)
const DIAZ = (P, r, x, y, z, col, seg = 8, pha = 0) => { const g = new THREE.CircleGeometry(r, seg); if (pha) g.rotateZ(pha); g.translate(x, y, z); THEM(P, g, col) }
const TAMZ = (P, w, h, x, y, z, col, rz = 0) => { const g = new THREE.PlaneGeometry(w, h); if (rz) g.rotateZ(rz); g.translate(x, y, z); THEM(P, g, col) }
// chảo thu sóng ngửa lên trời, đáy chảo ở (0, 0, 0), miệng bán kính r cao h: lòng chảo 2 đoạn + lưng chảo 1 đoạn (6 × seg tam giác); đặt trong CUM để nghiêng
const CHAO = (P, r, h, col, seg = 8, lung = toi(col, 0.14)) => { TRX(P, [[r, h], [r * 0.6, h * 0.36], [0.02, 0]], col, seg); TRX(P, [[0.02, -0.02], [r, h - 0.02]], lung, seg) }

// ═════════════ Ô ĐẤT (4): mỗi ô không quá NS_O_DAT tam giác ═════════════
const nenO = (P, y, col) => HOPM(P, -3, 3, y - 0.2, y, -3, 3, col) // nền ô: nóc + bốn vách, không đáy (10 tam giác)
const O_DAT_VT = [
  {
    ma: 'vt-o-trang', ten: 'Ô mặt trăng phẳng', nhom: 'o-dat', rong: 6, nganSach: NS_O_DAT, khongNguoiMau: true,
    ve: (P) => {
      nenO(P, Y_CO, DAT)
      TAM(P, 2.2, 1.3, -1.4, Y_CO + E, 1.5, DAT2, 0.5); TAM(P, 1.6, 1.0, 1.7, Y_CO + E, -1.6, DAT2, -0.3); TAM(P, 1.1, 0.7, 1.2, Y_CO + E, 1.9, DAT_SANG, 0.9) // mảng sẫm, mảng sáng
      for (const [x, z, r] of [[-1.7, -1.4, 0.42], [0.9, 0.2, 0.3]]) { DIA(P, r * 1.3, x - 0.04, Y_CO + E, z - 0.04, DAT_SANG, 6); DIA(P, r, x, Y_CO + 2 * E, z, DAT_TOI, 6) } // hai hố li ti có bờ sáng
      HAT(P, 0.13, 2.2, Y_CO + 0.06, 0.6, DAT_TOI, 1.2, 0.8, 1); HAT(P, 0.1, -0.4, Y_CO + 0.05, -2.3, DAT_TOI)   // sỏi
    },
  },
  {
    ma: 'vt-o-trang-ho', ten: 'Ô mặt trăng có hố', nhom: 'o-dat', rong: 6, nganSach: NS_O_DAT, khongNguoiMau: true,
    ho: { x: 0.2, z: -0.1, r: 2.2, cao: 0.32 }, // miệng hố nhô cao 0,32: đi qua được nhưng nhấp nhô
    ve: (P) => {
      nenO(P, Y_CO, DAT)
      TRX(P, [[2.2, Y_CO], [1.6, 0.32], [1.05, 0.07]], DAT2, 8, 0.2, -0.1)            // bờ hố: sườn ngoài, sườn trong
      DIA(P, 1.05, 0.2, 0.07, -0.1, DAT_TOI, 8)                                       // lòng hố
      HAT(P, 0.14, -2.3, Y_CO + 0.07, 2.2, DAT_TOI, 1.2, 0.8, 1)
    },
  },
  {
    ma: 'vt-o-kim-loai', ten: 'Ô nền kim loại của trạm', nhom: 'o-dat', rong: 6, nganSach: NS_O_DAT, khongNguoiMau: true,
    ve: (P) => {
      nenO(P, Y_GACH, SAN)
      TAM(P, 6, 0.08, 0, Y_GACH + E, 0, THEP); TAM(P, 0.08, 6, 0, Y_GACH + E, 0, THEP)                          // khe ghép bốn tấm
      for (const s of [-1, 1]) { TAM(P, 6, 0.16, 0, Y_GACH + E, s * 2.92, THEP); TAM(P, 0.16, 6, s * 2.92, Y_GACH + E, 0, THEP) } // nẹp viền
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { DIA(P, 0.13, sx * 2.45, Y_GACH + E, sz * 2.45, KL, 5); TAM(P, 0.5, 0.12, sx * 0.55, Y_GACH + E, sz * 0.55, LAM, sx * sz * Math.PI / 4) } // đinh tán góc, vạch sáng quanh tâm
    },
  },
  {
    ma: 'vt-o-duong-tram', ten: 'Ô đường lát của trạm', nhom: 'o-dat', rong: 6, nganSach: NS_O_DAT, khongNguoiMau: true, noi: 'TP',
    ve: (P) => {
      nenO(P, Y_DUONG, DUONG)
      for (const s of [-1, 1]) {
        HOPM(P, -3, 3, Y_DUONG, Y_VIEN, s > 0 ? 2.7 : -3, s > 0 ? 3 : -2.7, KEM, s > 0 ? 'xXYz' : 'xXYZ')         // viền: nóc, hai đầu, vách phía lòng đường
        TAM(P, 6, 0.12, 0, Y_DUONG + E, s * 2.48, LAM)                                                          // dải sáng dẫn đường
      }
      for (const x of [-2, 0, 2]) TAM(P, 1.0, 0.16, x, Y_DUONG + E, 0, KEM)                                     // vạch giữa
      for (const x of [-1, 1]) TG(P, [[[x + 0.3, Y_DUONG + E, 1.3], [x - 0.15, Y_DUONG + E, 1.6], [x - 0.15, Y_DUONG + E, 1.0]], [[-x - 0.3, Y_DUONG + E, -1.3], [-x + 0.15, Y_DUONG + E, -1.0], [-x + 0.15, Y_DUONG + E, -1.6]]], LAM, true) // mũi tên chỉ chiều chạy mỗi làn
    },
  },
]

// ═════════════ ĐỒ LẺ (10) ═════════════
const tinhThe = (P, x, z, h, r, rx, rz, col) => CUM(P, (Q) => { COT(Q, r, h * 0.72, 0, 0, 0, col, 5, r * 0.86); NON(Q, r * 0.86, h * 0.28, 0, h * 0.72, 0, nhat(col, 0.25), 5) }, { rx, rz, x, y: 0.08, z }) // một thỏi pha lê năm cạnh, đầu nhọn
const DO_LE = [
  {
    ma: 'vt-ve-tinh', ten: 'Vệ tinh', nhom: 'do-le', rong: 4.4, tam: [0, 2.05, 0],
    // mặc định đứng trên giá trưng bày; truyền `o.bay = true` thì bỏ giá (để phố treo lên trời)
    ve: (P, o) => {
      if (!o.bay) { CYL(P, 0.34, 0.4, 0.1, 0, 0.05, 0, XAM, 6); COT(P, 0.05, 1.6, 0, 0.1, 0, KL, 5) }
      CUM(P, (Q) => {
        BOX(Q, 0.7, 0.8, 0.7, 0, 0, 0, VANG); BOX(Q, 0.74, 0.16, 0.74, 0, 0.12, 0, KEM)                         // thân bọc lá vàng, đai
        for (const s of [-1, 1]) {
          BOX(Q, 0.5, 0.06, 0.06, s * 0.6, 0, 0, KL); BOX(Q, 1.3, 0.04, 0.72, s * 1.5, 0, 0, PIN)               // tay nối, tấm pin
          for (const x of [1.07, 1.5, 1.93]) TAM(Q, 0.035, 0.72, s * x, 0.021 + E, 0, KL)                       // nẹp pin
        }
        CUM(Q, (R) => CHAO(R, 0.5, 0.26, KEM), { y: 0.42 }); THANH(Q, [0, 0.44, 0], [0, 0.86, 0], 0.04, KL); HAT(Q, 0.07, 0, 0.9, 0, DO) // chảo thu sóng, đầu thu
        THANH(Q, [0.2, -0.4, 0.2], [0.34, -0.85, 0.34], 0.03, KL)                                               // cần ăng ten dưới bụng
      }, { rx: 0.2, rz: 0.25, y: 2.05 })
    },
  },
  {
    ma: 'vt-thien-thach', ten: 'Thiên thạch', nhom: 'do-le', rong: 3,
    ve: (P) => {
      DIA(P, 1.1, 0, E, 0, DAT_TOI, 8)                                                                        // vệt sém trên đất
      BALL(P, 0.62, 0, 0.48, 0, THIEN, 1.15, 0.85, 1); BALL(P, 0.42, 0.44, 0.34, 0.26, toi(THIEN, 0.14), 1, 0.9, 1.1); BALL(P, 0.34, -0.42, 0.28, -0.26, nhat(THIEN, 0.12))
      HAT(P, 0.2, 0.1, 0.98, 0.1, CAM, 1, 1.4, 1); HAT(P, 0.14, -0.32, 0.74, 0.3, VANG); HAT(P, 0.12, 0.52, 0.64, -0.2, CAM) // tinh thể nóng lộ ra
      HAT(P, 0.12, 0.98, 0.08, 0.5, THIEN); HAT(P, 0.1, -0.88, 0.07, 0.62, THIEN); HAT(P, 0.09, 0.2, 0.06, -0.98, THIEN) // đá vụn
    },
  },
  {
    ma: 'vt-pha-le', ten: 'Cụm pha lê lạ', nhom: 'do-le', rong: 3, tam: [0, 0.9, 0],
    ve: (P) => {
      BALL(P, 0.6, 0, 0.06, 0, DAT_TOI, 1.3, 0.32, 1.1); BALL(P, 0.34, 0.5, 0.05, -0.3, DAT2, 1.2, 0.4, 1)     // nền đá
      tinhThe(P, 0, 0, 1.7, 0.22, 0.05, -0.04, LAM); tinhThe(P, 0.32, 0.18, 1.15, 0.17, 0.25, -0.4, TM); tinhThe(P, -0.34, 0.1, 1.0, 0.16, 0.2, 0.45, HG)
      tinhThe(P, 0.1, -0.34, 0.85, 0.15, -0.5, -0.1, TM); tinhThe(P, -0.2, -0.24, 0.6, 0.12, -0.4, 0.5, LAM); tinhThe(P, 0.5, -0.18, 0.5, 0.1, -0.2, -0.75, LAM)
    },
  },
  {
    ma: 'vt-co-cam', ten: 'Cờ cắm (màu lớp)', nhom: 'do-le', rong: 2.4,
    ve: (P, o) => {
      const mau = mauLop(o)
      BALL(P, 0.42, 0, 0.02, 0, DAT2, 1.2, 0.36, 1.2)                                                         // ụ đất
      CYL(P, 0.035, 0.045, 2.6, 0, 1.3, 0, KL, 5); BOX(P, 1.3, 0.04, 0.04, 0.63, 2.52, 0, KL); HAT(P, 0.07, 0, 2.66, 0, VANG) // cán, thanh ngang giữ cờ (trên này không có gió), núm
      for (const [x, ry] of [[0.33, 0.14], [0.94, -0.14]]) { HOPX(P, 0.62, 0.8, 0.03, x, 2.1, 0.02, mau, 0, 0, ry); HOPX(P, 0.63, 0.14, 0.04, x, 2.1, 0.02, KEM, 0, 0, ry) } // lá cờ gấp hai nếp, một sọc kem
    },
  },
  {
    ma: 'vt-thung-hang', ten: 'Thùng hàng', nhom: 'do-le', rong: 2.8,
    ve: (P, o) => {
      const mau = mauLop(o)
      for (const s of [-1, 1]) BOX(P, 1.3, 0.1, 0.14, 0, 0.05, s * 0.32, XAM)                                  // chân kê
      BOX(P, 1.3, 0.84, 0.9, 0, 0.52, 0, KEM); BOX(P, 1.34, 0.2, 0.94, 0, 0.56, 0, mau)                        // thùng, đai màu
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) BOX(P, 0.1, 0.88, 0.1, sx * 0.63, 0.52, sz * 0.43, THEP) // bốn nẹp góc
      BOX(P, 1.36, 0.08, 0.96, 0, 0.97, 0, THEP); BOX(P, 0.4, 0.06, 0.1, 0, 1.04, 0, KL); BOX(P, 0.3, 0.08, 0.04, 0, 0.8, 0.46, LAM) // nắp, quai, đèn báo
      BOX(P, 0.6, 0.5, 0.56, 0.2, 1.3, 0.05, mau, 0.3); BOX(P, 0.63, 0.1, 0.59, 0.2, 1.3, 0.05, KEM, 0.3)       // thùng nhỏ chồng lên
    },
  },
  {
    ma: 'vt-den-tin-hieu', ten: 'Đèn tín hiệu', nhom: 'do-le', rong: 2.4, tam: [0, 2.42, 0],
    ve: (P) => {
      for (let k = 0; k < 3; k++) { const a = k * TAU / 3 + 0.5; THANH(P, [0, 0.62, 0], [0.5 * Math.sin(a), 0.03, 0.5 * Math.cos(a)], 0.07, THEP) } // ba chân
      CYL(P, 0.05, 0.06, 1.75, 0, 1.38, 0, KL, 5); CYL(P, 0.2, 0.24, 0.16, 0, 2.3, 0, THEP, 6)                 // cột, đế đèn
      VOM(P, 0.19, 0, 2.38, 0, CAM, 6, 1.5); CYL(P, 0.22, 0.22, 0.04, 0, 2.7, 0, THEP, 6)                      // bóng đèn cam, nắp
      for (let k = 0; k < 3; k++) { const a = k * TAU / 3; BOX(P, 0.03, 0.34, 0.03, 0.21 * Math.sin(a), 2.52, 0.21 * Math.cos(a), THEP) } // ba nẹp lồng đèn
      HOPX(P, 0.5, 0.03, 0.36, 0.38, 1.5, 0, PIN, 0, -0.5); THANH(P, [0, 1.36, 0], [0.3, 1.46, 0], 0.04, KL)    // tấm pin nhỏ nuôi đèn
    },
  },
  {
    ma: 'vt-kinh-vien-vong', ten: 'Kính viễn vọng', nhom: 'do-le', rong: 2.8,
    ve: (P, o) => {
      const mau = mauLop(o)
      for (let k = 0; k < 3; k++) { const a = k * TAU / 3 + Math.PI; THANH(P, [0, 1.05, 0], [0.55 * Math.sin(a), 0.03, 0.55 * Math.cos(a)], 0.07, THEP) } // chân ba càng
      BOX(P, 0.22, 0.24, 0.22, 0, 1.12, 0, THEP)
      CUM(P, (Q) => {
        TRUN(Q, 0.19, 1.5, 0, 0, 0.15, KEM, 8, 'z'); TRUN(Q, 0.24, 0.26, 0, 0, 0.86, mau, 8, 'z'); DIAZ(Q, 0.19, 0, 0, 0.995, DEN, 8) // ống kính, loa che, mặt kính
        TRUN(Q, 0.2, 0.14, 0, 0, -0.3, mau, 8, 'z'); TRUN(Q, 0.07, 0.3, 0, 0, -0.74, DEN, 6, 'z')               // đai màu, thị kính
        TRUN(Q, 0.06, 0.6, 0.2, 0.2, 0.2, THEP, 5, 'z')                                                        // ống ngắm phụ
      }, { rx: -0.6, y: 1.36 })
    },
  },
  {
    ma: 'vt-cay-la', ten: 'Cây ngoài hành tinh', nhom: 'do-le', rong: 2.8, tam: [-0.15, 2.3, 0.05],
    ve: (P) => {
      const than = NGOC, d = 0.28
      for (const [x, z, ry] of [[0.42, 0.1, 0.3], [-0.3, 0.34, 2.2], [-0.2, -0.4, 4.2]]) CUM(P, (Q) => HAT(Q, 0.62, 0, 0, 0, TM, 1, 0.2, 0.55), { rz: 0.55, ry, x, y: 0.3, z }) // ba lá gốc xoè
      const c = [[0, 0, 0], [0.16, 0.7, 0], [0, 1.35, 0.1], [-0.15, 1.95, 0.05]]
      for (let i = 0; i < 3; i++) THANH(P, c[i], c[i + 1], d - i * 0.05, than, 5)                              // thân cong ba đốt
      BALL(P, 0.42, -0.15, 2.3, 0.05, HG, 1, 0.9, 1); HAT(P, 0.14, -0.15, 2.74, 0.05, VANG, 1, 1.3, 1)
      for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + 0.6; CUM(P, (Q) => HAT(Q, 0.3, 0.3, 0, 0, TM, 1, 0.16, 0.5), { rz: 0.5, ry: a, x: -0.15, y: 1.98, z: 0.05 }) } // đài bốn cánh đỡ quả         // quả sáng trên ngọn
      THANH(P, c[1], [0.7, 1.2, 0.15], 0.1, than, 5); BALL(P, 0.24, 0.78, 1.36, 0.17, LAM)                     // hai cành, hai quả nhỏ
      THANH(P, c[2], [-0.62, 1.7, -0.25], 0.09, than, 5); BALL(P, 0.2, -0.7, 1.84, -0.28, LAM)
      for (const [x, y, z] of [[0.3, 0.42, 0.14], [-0.02, 1.02, 0.2], [0.1, 1.6, -0.08]]) HAT(P, 0.07, x, y, z, VANG) // đốm trên thân
    },
  },
  {
    ma: 'vt-ho-thien-thach', ten: 'Hố thiên thạch nhỏ', nhom: 'do-le', rong: 3.6, khongNguoiMau: true,
    ho: { r: 1.5, cao: 0.28 },
    ve: (P) => {
      TRX(P, [[1.5, 0], [1.05, 0.28], [0.68, 0.05]], DAT2, 8); DIA(P, 0.68, 0, 0.05, 0, DAT_TOI, 8)             // bờ hố, lòng hố
      BALL(P, 0.24, 0.05, 0.2, 0, THIEN, 1.1, 0.85, 1); HAT(P, 0.1, 0.1, 0.42, 0.05, CAM)                       // mẩu thiên thạch còn nằm lại
      for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + 0.4; TAM(P, 0.7, 0.12, 1.75 * Math.cos(a), E, 1.75 * Math.sin(a), DAT_SANG, -a) } // tia đất văng
      HAT(P, 0.12, 1.3, 0.07, 1.1, DAT_TOI); HAT(P, 0.1, -1.4, 0.06, -0.7, DAT_TOI); HAT(P, 0.09, -0.6, 0.06, 1.5, DAT_TOI)
    },
  },
  {
    ma: 'vt-binh-duong-khi', ten: 'Bình dưỡng khí', nhom: 'do-le', rong: 2.4,
    ve: (P) => {
      BOX(P, 1.0, 0.12, 0.6, 0, 0.06, 0, THEP)                                                               // đế
      for (const s of [-1, 1]) {
        TRX(P, [[0.25, 0.12], [0.25, 1.2], [0.17, 1.38], [0.07, 1.45]], KEM, 8, s * 0.24)                       // thân bình, vai bình
        TRX(P, [[0.26, 0.74], [0.26, 0.94]], LAM, 8, s * 0.24)                                                 // đai xanh
        BOX(P, 0.12, 0.14, 0.12, s * 0.24, 1.5, 0, KL); HAT(P, 0.09, s * 0.24, 1.62, 0, s > 0 ? DO : LUC, 1.3, 0.5, 1.3) // van, tay vặn
      }
      BOX(P, 1.04, 0.07, 0.56, 0, 0.5, 0, THEP)                                                              // đai giữ hai bình
      BOX(P, 0.3, 0.06, 0.06, 0, 1.5, 0, KL); BOX(P, 0.32, 0.32, 0.2, 0, 1.2, 0.16, THEP); DIAZ(P, 0.13, 0, 1.2, 0.262, KEM, 8); DIAZ(P, 0.1, 0, 1.2, 0.262 + E, DEN, 8); TAMZ(P, 0.03, 0.1, 0.02, 1.22, 0.262 + 2 * E, DO, -0.6) // ống nối, đồng hồ đo không số
    },
  },
]

// ═════════════ XE VÀ NGƯỜI MÁY (6): mỗi mục không quá NS_XE tam giác, khuôn như xe.js ═════════════
const HONG = (P, pts, w, x, col) => DUN(P, pts, w, x, 0, 0, col, -Math.PI / 2) // mặt cắt NHÌN NGANG HÔNG: pts = [[z, y], …], đùn theo x rộng w, tâm ở x
const XE_VT = [
  {
    ma: 'vt-xe-tu-hanh', ten: 'Xe tự hành sáu bánh', nhom: 'xe', rong: 3.2, dai: 3.3, kieu: 'ngoi', nganSach: NS_XE, ngoi: [[0, 0.98, 0.5]],
    ve: (P, o) => {
      const mau = mauLop(o)
      for (const s of [-1, 1]) {
        for (const z of [-1.15, 0, 1.15]) LOP(P, 0.38, 0.32, s * 0.95, 0.38, z, 6, s, DEN, KEM)                  // sáu bánh to
        BOX(P, 0.1, 0.12, 2.5, s * 0.7, 0.56, 0, THEP)                                                         // đòn treo
        BOX(P, 0.22, 0.12, 0.08, s * 0.42, 0.82, 1.4, DV)                                                      // đèn pha
      }
      BOX(P, 1.3, 0.36, 2.7, 0, 0.76, 0, KEM); BOX(P, 1.34, 0.12, 2.74, 0, 0.72, 0, mau)                        // thân, đai màu
      CYL(P, 0.66, 0.66, 0.1, 0, 0.99, 0.5, THEP, 6); VOM(P, 0.6, 0, 1.04, 0.5, KINH, 6, 0.9)                   // buồng lái vòm kính
      HOPX(P, 1.1, 0.04, 0.9, 0, 1.2, -0.85, PIN, 0.22); BOX(P, 0.1, 0.24, 0.1, 0, 1.05, -0.85, THEP)           // tấm pin trên lưng
      BOX(P, 0.08, 0.95, 0.08, 0.52, 1.4, -0.15, KL); BOX(P, 0.32, 0.18, 0.22, 0.52, 1.92, -0.12, KEM); DIAZ(P, 0.07, 0.52, 1.92, 0, DEN, 6) // cột có mắt nhìn
      CUM(P, (Q) => CHAO(Q, 0.3, 0.15, KEM, 6), { rx: 0.5, x: -0.48, y: 1.02, z: -0.22 })                       // chảo thu sóng
    },
  },
  {
    ma: 'vt-xe-cho-da', ten: 'Xe chở đá', nhom: 'xe', rong: 3.2, dai: 3.7, kieu: 'ngoi', nganSach: NS_XE, ngoi: [[0, 1.08, 1.12]],
    ve: (P, o) => {
      const mau = mauLop(o)
      for (const s of [-1, 1]) {
        for (const z of [-1.05, 1.1]) LOP(P, 0.46, 0.4, s * 0.92, 0.46, z, 6, s, DEN, KEM)                      // bốn bánh lớn
        BOX(P, 0.24, 0.14, 0.08, s * 0.45, 0.82, 1.8, DV)
      }
      BOX(P, 1.44, 0.3, 3.5, 0, 0.72, 0, THEP); BOX(P, 1.6, 0.16, 0.14, 0, 0.6, 1.78, KL)                       // khung, cản trước
      BOX(P, 1.3, 0.76, 0.9, 0, 1.25, 1.2, KEM); BOX(P, 1.32, 0.34, 0.5, 0, 1.36, 1.42, KINH)                   // buồng lái, kính
      BOX(P, 1.36, 0.08, 0.98, 0, 1.67, 1.2, mau); HAT(P, 0.1, 0, 1.78, 1.2, CAM, 1, 0.8, 1)                    // nóc, đèn quay
      VAT(P, 1.3, 1.75, 1.72, 2.15, 0.8, 0, 0.87, -0.65, mau); TAM(P, 1.56, 1.98, 0, 1.68, -0.65, DAT_TOI)      // thùng loe, lòng thùng
      BALL(P, 0.46, -0.28, 1.86, -0.3, DAT2, 1, 0.8, 1); BALL(P, 0.4, 0.34, 1.82, -0.85, DAT_TOI, 1, 0.8, 1.1)  // đá mặt trăng
      BALL(P, 0.34, -0.3, 1.8, -1.2, DAT); BALL(P, 0.3, 0.4, 1.8, -0.1, DAT2)
      HAT(P, 0.16, 0.05, 2.12, -0.62, LAM, 1, 1.5, 1); HAT(P, 0.1, -0.45, 2.02, -0.75, TM)                      // pha lê lẫn trong đá
      BOX(P, 1.5, 0.1, 0.06, 0, 0.9, -1.76, DO)                                                               // đèn đuôi
    },
  },
  {
    ma: 'vt-tau-con-thoi', ten: 'Tàu con thoi nhỏ', nhom: 'xe', rong: 5.6, dai: 4.8, kieu: 'ngoi', nganSach: NS_XE, ngoi: [[0.3, 0.8, 0.9], [-0.3, 0.8, 0.9]],
    ve: (P, o) => {
      const mau = mauLop(o)
      HONG(P, [[-2.0, 0.6], [1.5, 0.6], [2.2, 0.85], [2.35, 1.15], [1.8, 1.7], [1.0, 2.0], [-2.0, 2.0]], 1.4, 0, KEM) // thân mập
      BOX(P, 1.42, 0.14, 3.5, 0, 0.64, -0.25, DEN); HONG(P, [[1.85, 0.74], [2.44, 1.1], [2.02, 1.46]], 1.1, 0, DEN)   // bụng chịu nhiệt, mũi sẫm
      HONG(P, [[1.1, 1.5], [2.02, 1.5], [1.82, 1.72], [1.02, 2.02]], 1.44, 0, KINH)                            // kính buồng lái
      BOX(P, 1.43, 0.16, 2.5, 0, 1.25, -0.65, mau); TAM(P, 0.86, 2.3, 0, 2.0 + E, -0.75, KL); TAM(P, 0.05, 2.3, 0, 2.0 + 2 * E, -0.75, THEP) // sọc màu, cửa khoang hàng
      DUN(P, [[-0.7, -0.7], [-2.6, 1.5], [-2.6, 2.0], [2.6, 2.0], [2.6, 1.5], [0.7, -0.7]], 0.14, 0, 0.74, 0, KEM, 0, true) // cánh tam giác
      for (const s of [-1, 1]) BOX(P, 0.14, 0.6, 0.7, s * 2.6, 1.0, -1.72, mau)                                // chỏm cánh
      HONG(P, [[-2.0, 2.0], [-1.85, 3.1], [-1.4, 3.1], [-0.5, 2.0]], 0.14, 0, mau)                             // đuôi đứng
      for (const [x, y, r] of [[0, 1.5, 0.36], [-0.38, 1.0, 0.3], [0.38, 1.0, 0.3]]) {                         // ba loa phụt, lòng loa sáng
        TRUN(P, r, 0.4, x, y, -2.15, THEP, 6, 'z', false, r * 0.6); CUM(P, (Q) => DIAZ(Q, r * 0.7, -x, y, 2.36, LAM, 6), { ry: Math.PI })
      }
      for (const [x, z] of [[0, 1.5], [-0.85, -1.3], [0.85, -1.3]]) { BANH(P, 0.17, 0.13, x, 0.17, z, DEN, 6); BOX(P, 0.07, 0.36, 0.07, x, 0.44, z, KL) } // ba càng bánh
    },
  },
  {
    ma: 'vt-nguoi-may-giup-viec', ten: 'Người máy giúp việc', nhom: 'xe', rong: 2, dai: 1.3, kieu: 'tu-di', nganSach: NS_XE, ngoi: [],
    mat: [0, 1.52, 0.31], // tâm màn hình mặt, để phố đổi nét mặt nếu cần
    ve: (P, o) => {
      const mau = mauLop(o)
      for (const s of [-1, 1]) {
        BOX(P, 0.2, 0.3, 0.92, s * 0.36, 0.15, 0, DEN)                                                         // hai dải xích
        BOX(P, 0.1, 0.22, 0.22, s * 0.46, 1.52, 0, mau)                                                        // tai
        THANH(P, [s * 0.44, 1.05, 0], [s * 0.42, 0.98, 0.5], 0.1, KL); BOX(P, 0.14, 0.14, 0.14, s * 0.42, 0.98, 0.52, mau) // tay đưa ra đỡ khay
        DIAZ(P, 0.085, s * 0.17, 1.56, 0.31 + 2 * E, LAM, 6)                                                    // mắt
      }
      VAT(P, 0.6, 0.5, 0.82, 0.66, 0.82, 0, 0.3, 0, KEM); BOX(P, 0.84, 0.1, 0.68, 0, 0.72, 0, mau)              // thân loe, đai màu
      TAMZ(P, 0.3, 0.2, 0, 0.94, 0.322, LAM); CYL(P, 0.12, 0.14, 0.14, 0, 1.19, 0, THEP, 5)                     // màn hình ngực, cổ
      BOX(P, 0.82, 0.56, 0.6, 0, 1.52, 0, KEM); TAMZ(P, 0.64, 0.38, 0, 1.52, 0.3 + E, DEN)                      // đầu, màn hình mặt
      TAMZ(P, 0.2, 0.04, 0, 1.42, 0.3 + 2 * E, LAM)                                                           // miệng cười
      THANH(P, [0, 1.8, 0], [0.08, 2.1, 0], 0.04, KL); HAT(P, 0.08, 0.08, 2.14, 0, CAM)                        // râu
      BOX(P, 1.0, 0.05, 0.5, 0, 1.07, 0.62, KL); BOX(P, 0.3, 0.26, 0.3, -0.26, 1.23, 0.62, mau); HAT(P, 0.14, 0.24, 1.26, 0.62, LAM, 1, 1.4, 1) // khay, hộp, pha lê trên khay
    },
  },
  {
    ma: 'vt-nguoi-may-bay', ten: 'Người máy bay', nhom: 'xe', rong: 2.6, dai: 1.2, kieu: 'tu-di', nganSach: NS_XE, ngoi: [], bay: true,
    quat: [{ x: 0.78, y: 1.62, z: 0, truc: 'y', r: 0.28 }, { x: -0.78, y: 1.62, z: 0, truc: 'y', r: 0.28 }],
    ve: (P, o) => {
      const mau = mauLop(o)
      BALL(P, 0.46, 0, 1.5, 0, KEM, 1, 0.88, 1); TRX(P, [[0.47, 1.4], [0.47, 1.52]], mau, 8)                    // thân tròn, đai màu
      BOX(P, 0.56, 0.24, 0.12, 0, 1.56, 0.36, DEN); for (const s of [-1, 1]) DIAZ(P, 0.08, s * 0.14, 1.56, 0.42 + E, LAM, 6) // kính che mắt, hai mắt
      for (const s of [-1, 1]) {
        THANH(P, [s * 0.4, 1.56, 0], [s * 0.7, 1.6, 0], 0.07, THEP)                                            // tay mang quạt
        CYL(P, 0.3, 0.3, 0.1, s * 0.78, 1.62, 0, THEP, 6); DIA(P, 0.23, s * 0.78, 1.672, 0, LAM, 6)             // quạt nâng
        THANH(P, [s * 0.26, 1.18, 0.14], [s * 0.34, 0.88, 0.3], 0.05, KL); HAT(P, 0.08, s * 0.34, 0.84, 0.3, mau) // tay gắp thõng xuống
      }
      CYL(P, 0.18, 0.08, 0.22, 0, 1.03, 0, LAM, 6)                                                            // luồng đẩy dưới bụng
      THANH(P, [0, 1.88, 0], [0, 2.14, 0], 0.035, KL); HAT(P, 0.07, 0, 2.18, 0, CAM)
    },
  },
  {
    ma: 'vt-ghe-bay', ten: 'Ghế bay một người', nhom: 'xe', rong: 2.4, dai: 1.7, kieu: 'ngoi', nganSach: NS_XE, ngoi: [[0, 0.76, 0.02]], bay: true,
    ve: (P, o) => {
      const mau = mauLop(o)
      CYL(P, 0.3, 0.42, 0.14, 0, 0.13, 0, LAM, 6)                                                             // luồng nâng dưới gầm
      VAT(P, 0.62, 0.62, 0.92, 0.9, 0.34, 0, 0.2, 0, KEM); BOX(P, 0.8, 0.14, 0.76, 0, 0.62, 0.02, mau)          // bệ loe, đệm ngồi
      HOPX(P, 0.82, 1.0, 0.14, 0, 1.12, -0.44, KEM, -0.12); BOX(P, 0.5, 0.26, 0.1, 0, 1.5, -0.4, mau)           // tựa lưng, gối đầu
      for (const s of [-1, 1]) {
        BOX(P, 0.14, 0.3, 0.74, s * 0.48, 0.78, 0, KEM)                                                        // tay vịn
        CYL(P, 0.2, 0.24, 0.22, s * 0.68, 0.36, -0.1, THEP, 6); CYL(P, 0.14, 0.2, 0.16, s * 0.68, 0.17, -0.1, LAM, 6) // hai động cơ nâng bên hông
      }
      THANH(P, [0.48, 0.93, 0.26], [0.48, 1.16, 0.3], 0.05, KL); HAT(P, 0.07, 0.48, 1.2, 0.3, DO)               // cần lái
      BOX(P, 0.12, 0.03, 0.3, -0.48, 0.945, 0.12, LAM)                                                        // bảng nút
      HOPX(P, 0.6, 0.06, 0.42, 0, 0.3, 0.62, THEP, 0.3)                                                       // chỗ gác chân
      TRUN(P, 0.2, 0.34, 0, 0.56, -0.66, THEP, 6, 'z', false, 0.14); BOX(P, 0.06, 0.46, 0.4, 0, 1.72, -0.5, mau) // loa đẩy sau lưng, vây
      THANH(P, [-0.34, 1.6, -0.5], [-0.34, 2.0, -0.5], 0.03, KL); HAT(P, 0.06, -0.34, 2.04, -0.5, CAM)
    },
  },
]

// ═════════════ CÔNG TRÌNH (10): mỗi mục không quá NS_CONG_TRINH tam giác ═════════════
const NOI = (seg) => Math.cos(Math.PI / seg) // bán kính nội tiếp của đa giác đều seg cạnh có bán kính 1
const VI = 0.8                               // vĩ độ (rad) của vành giữa một vòm chia múi
// vách trụ đứng có MỘT MẶT PHẲNG hướng +z (để gắn cửa, cửa sổ): bán kính r ở y0 → r1 ở y1, hở hai đầu — 2 × seg tam giác
const TRU = (P, r, y0, y1, col, seg = 8, x = 0, z = 0, r1 = r) => TRX(P, [[r, y0], [r1, y1]], col, seg, x, z, Math.PI / seg)
// ống nằm theo trục x hoặc z, có mặt phẳng ở trên, dưới, trước, sau; hở hai đầu — 2 × seg tam giác
function ONGN(P, r, L, x, y, z, col, truc = 'x', seg = 8) {
  CUM(P, (Q) => TRX(Q, [[r, -L / 2], [r, L / 2]], col, seg, 0, 0, Math.PI / seg), truc === 'x' ? { rz: -Math.PI / 2, x, y, z } : { rx: Math.PI / 2, x, y, z })
}
// các múi của một vòm (tâm đáy x, y0, z · bán kính r · cao r × sy): múi k nằm giữa góc pha + k × 2π/seg và góc kế, tính từ +z quay về +x.
// duoi = các múi có tấm dưới (tứ giác) · tren = các múi có tấm trên (tam giác chụm về đỉnh) · trong = màu mặt trong (bỏ trống thì không vẽ). Trả về hàm tính điểm trên vòm.
function MUI(P, r, x, y0, z, seg, pha, sy, duoi, tren, col, trong = null) {
  const pt = (k, lat) => { const a = pha + k * TAU / seg, c = Math.cos(lat) * r; return [x + c * Math.sin(a), y0 + sy * r * Math.sin(lat), z + c * Math.cos(a)] }
  const q = [], dinh = [x, y0 + sy * r, z]
  for (const k of duoi) q.push([pt(k, 0), pt(k + 1, 0), pt(k + 1, VI), pt(k, VI)])
  for (const k of tren) q.push([pt(k, VI), pt(k + 1, VI), dinh])
  TG(P, q, col); if (trong) TG(P, q.map((t) => [...t].reverse()), trong)
  return pt
}
// hốc lõm mở về +z (lòng xưởng): vách sau ở z0, miệng ở z1 — 10 tam giác
function HOC(P, x0, x1, y0, y1, z0, z1, col, san = col) {
  TG(P, [
    [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]],
    [[x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1]],
    [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]],
    [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]],
  ], col)
  TG(P, [[[x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0]]], san)
}
// cửa kín hơi: khung, cánh, khe giữa, ô kính, đèn báo — 20 tam giác. (x, z) là chân cửa, mặt cửa quay theo ry
function cuaKin(P, x, z, ry = 0, w = 1.3, h = 2.1, y = 0) {
  CUM(P, (Q) => {
    BOX(Q, w + 0.36, h + 0.2, 0.16, 0, (h + 0.2) / 2, 0, THEP)
    TAMZ(Q, w, h, 0, h / 2, 0.08 + E, XAM); TAMZ(Q, 0.05, h, 0, h / 2, 0.08 + 2 * E, DEN)
    TAMZ(Q, w * 0.56, h * 0.16, 0, h * 0.7, 0.08 + 2 * E, KINH); TAMZ(Q, w * 0.4, 0.1, 0, h + 0.1, 0.08 + E, LAM)
  }, { ry, x, y, z })
}
// cửa sổ tròn: vành thép + mặt kính — 16 tam giác
const cuaTron = (P, x, y, z, r = 0.42, ry = 0) => CUM(P, (Q) => { DIAZ(Q, r, 0, 0, 0, THEP, 8); DIAZ(Q, r * 0.72, 0, 0, E, KINH, 8) }, { ry, x, y, z })
const p8 = Math.PI / 8, p10 = Math.PI / 10, p12 = Math.PI / 12

const CONG_TRINH = [
  {
    ma: 'vt-tram-vu-tru', ten: 'Trạm vũ trụ', nhom: 'cong-trinh', rong: 15, sau: 9, nganSach: NS_CONG_TRINH,
    chan: [[-3, 3, -3.7, 2.3], [-1.15, 1.15, 2.3, 3.3], [-7.3, -3, -2.4, 1.0], [3, 7.3, -2.4, 1.0]],
    diem: [{ x: 0, z: 3.95, nhan: 'cua' }, { x: 5.6, z: 1.8, nhan: 'cua-so' }],
    tam: [0, 6.6, -0.7], // đèn đầu cột thu sóng
    ve: (P, o) => CUM(P, (Q) => {
      const mau = mauLop(o)
      CYL(Q, 2.9, 3.0, 0.3, 0, 0.15, 0, THEP, 10)                                                             // đế
      TRU(Q, 2.7, 0.3, 2.6, KEM, 10); TRU(Q, 2.73, 0.55, 0.85, mau, 10); TRU(Q, 2.72, 1.3, 2.0, KINH, 10)       // thân tròn, đai màu, băng kính
      for (let k = 0; k < 10; k++) { if (k === 2 || k === 7) continue; const a = p10 + k * TAU / 10; HOPX(Q, 0.16, 0.74, 0.12, 2.72 * Math.sin(a), 1.65, 2.72 * Math.cos(a), KEM, 0, 0, a) } // đố kính
      TRX(Q, [[2.75, 2.6], [2.3, 3.25], [1.2, 3.7]], KEM, 10, 0, 0, p10)                                       // mái vòm
      TRU(Q, 1.2, 3.7, 4.35, KINH, 10); TRX(Q, [[1.22, 4.35], [0.95, 4.75], [0.02, 4.9]], mau, 10, 0, 0, p10)   // buồng quan sát trên nóc
      THANH(Q, [0, 4.85, 0], [0, 6.5, 0], 0.07, KL); HAT(Q, 0.13, 0, 6.6, 0, DO); BOX(Q, 0.8, 0.05, 0.05, 0, 5.6, 0, KL); BOX(Q, 0.5, 0.05, 0.05, 0, 6.05, 0, KL) // cột thu sóng
      BOX(Q, 0.2, 0.5, 0.2, -1.7, 3.3, -1.2, THEP)
      CUM(Q, (Q) => { CHAO(Q, 0.7, 0.32, KEM, 8); THANH(Q, [0, 0, 0], [0, 0.6, 0], 0.04, KL) }, { rx: -0.5, rz: 0.4, x: -1.7, y: 3.55, z: -1.2 }) // chảo
      for (const s of [-1, 1]) {
        ONGN(Q, 0.95, 1.7, s * 3.5, 1.3, 0, KL); ONGN(Q, 1.03, 0.2, s * 3.05, 1.3, 0, THEP); ONGN(Q, 1.03, 0.2, s * 4.0, 1.3, 0, THEP) // ống nối, hai đai
        BOX(Q, 0.6, 0.42, 1.3, s * 3.5, 0.21, 0, THEP)
        CYL(Q, 1.6, 1.7, 0.25, s * 5.6, 0.125, 0, THEP, 8); TRU(Q, 1.5, 0.25, 2.2, KEM, 8, s * 5.6); TRU(Q, 1.53, 0.5, 0.72, LAM, 8, s * 5.6) // khoang bên, dải sáng
        TRX(Q, [[1.52, 2.2], [1.1, 2.75], [0.02, 2.95]], mau, 8, s * 5.6, 0, p8)
        cuaTron(Q, s * 5.6, 1.4, 1.5 * NOI(8) + 0.012, 0.5); cuaTron(Q, s * (5.6 + 1.5 * NOI(8) + 0.012), 1.4, 0, 0.5, s * Math.PI / 2)
      }
      BOX(Q, 2.0, 2.5, 1.4, 0, 1.25, 3.2, KEM); BOX(Q, 2.2, 0.16, 1.5, 0, 2.58, 3.2, mau); cuaKin(Q, 0, 3.9)    // khoang cửa
      for (const s of [-1, 1]) BOX(Q, 0.1, 0.6, 0.08, s * 0.92, 1.5, 3.93, LAM)
      BOX(Q, 2.2, 0.1, 0.5, 0, 0.05, 4.2, THEP)                                                               // bậc cửa
    }, { z: -0.7 }),
  },
  {
    ma: 'vt-be-phong', ten: 'Bệ phóng có tên lửa lớn', nhom: 'cong-trinh', rong: 11, sau: 11, nganSach: NS_CONG_TRINH, matSan: 0.3,
    chan: [[-2.1, 2.1, -2.1, 2.1], [-4.1, -2.5, -1.3, 0.3], [1.7, 3.5, -3.5, -1.7], [-3.2, -2.8, 2.4, 2.8], [2.8, 3.2, 2.4, 2.8]],
    diem: [{ x: 0, z: 3.6, nhan: 'xem-ten-lua' }, { x: -3.3, z: 1.3, nhan: 'chan-thap' }],
    tam: [0, 1.1, 0], dinh: 9.3, // miệng loa phụt (chỗ ra khói), đỉnh tên lửa
    ve: (P, o) => {
      const mau = mauLop(o)
      TRX(P, [[4.6, 0], [4.3, 0.3], [0.02, 0.3]], SAN, 8, 0, 0, p8); TRX(P, [[3.7, 0.3 + E], [3.4, 0.3 + E]], CAM, 8, 0, 0, p8) // sân bệ, vành cảnh báo
      CYL(P, 1.9, 2.1, 0.8, 0, 0.7, 0, THEP, 8)                                                               // bệ đỡ
      // tên lửa: tròn, mập, có cửa sổ — để các em ngắm
      TRX(P, [[0.95, 1.05], [0.6, 1.5]], XAM, 10, 0, 0, p10)
      TRX(P, [[0.6, 1.5], [1.2, 1.9], [1.2, 6.6], [0.98, 7.6]], KEM, 10, 0, 0, p10); TRX(P, [[0.98, 7.6], [0.52, 8.6], [0.02, 9.3]], mau, 10, 0, 0, p10)
      TRU(P, 1.22, 2.3, 3.0, mau, 10); TRU(P, 1.22, 6.2, 6.45, THEP, 10)
      cuaTron(P, 0, 5.2, 1.2 * NOI(10) + 0.014, 0.44); cuaTron(P, 0, 4.1, 1.2 * NOI(10) + 0.014, 0.28)
      for (let k = 0; k < 4; k++) DUN(P, [[1.1, 1.6], [2.35, 1.15], [2.35, 1.9], [1.1, 3.9]], 0.16, 0, 0, 0, mau, Math.PI / 4 + k * Math.PI / 2) // bốn vây
      for (const s of [-1, 1]) {                                                                              // hai tầng đẩy phụ
        const x = s * 1.62
        TRX(P, [[0.5, 1.15], [0.3, 1.5]], XAM, 6, x); TRX(P, [[0.42, 1.5], [0.42, 4.7]], KEM, 6, x); TRX(P, [[0.42, 4.7], [0.02, 5.6]], mau, 6, x)
        BOX(P, 0.3, 0.12, 0.2, s * 1.3, 2.4, 0, THEP); BOX(P, 0.3, 0.12, 0.2, s * 1.3, 4.2, 0, THEP)
      }
      // tháp phục vụ
      const tx = -3.3, tz = -0.5
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) BOX(P, 0.14, 8.0, 0.14, tx + sx * 0.7, 4.3, tz + sz * 0.7, CAM)
      for (const y of [2.3, 4.3, 6.3, 8.3]) for (const s of [-1, 1]) { BOX(P, 1.54, 0.12, 0.12, tx, y, tz + s * 0.7, CAM); BOX(P, 0.12, 0.12, 1.54, tx + s * 0.7, y, tz, CAM) }
      for (let i = 0; i < 4; i++) {
        const y0 = 0.3 + i * 2, y1 = y0 + 2, d = i % 2 ? 0.7 : -0.7
        THANH(P, [tx + d, y0, tz + 0.7], [tx - d, y1, tz + 0.7], 0.08, KL); THANH(P, [tx + 0.7, y0, tz + d], [tx + 0.7, y1, tz - d], 0.08, KL)
      }
      BOX(P, 1.7, 0.12, 1.7, tx, 8.42, tz, THEP); THANH(P, [tx, 8.48, tz], [tx, 9.5, tz], 0.06, KL); HAT(P, 0.13, tx, 9.6, tz, DO)
      BOX(P, 1.0, 1.3, 1.0, tx, 3.3, tz, mau); TAMZ(P, 0.6, 0.5, tx, 3.5, tz + 0.5 + E, KINH)                    // buồng thang máy
      BOX(P, 1.5, 0.14, 0.7, -1.9, 6.3, -0.25, THEP); BOX(P, 1.5, 0.06, 0.06, -1.9, 6.9, 0.07, KL)              // cầu sang tên lửa
      for (const x of [-2.55, -1.25]) BOX(P, 0.06, 0.6, 0.06, x, 6.6, 0.07, KL)
      THANH(P, [-2.6, 4.3, -0.5], [-1.2, 3.6, -0.2], 0.1, DEN)                                                // ống tiếp liệu
      // bồn chứa
      BALL(P, 0.85, 2.6, 1.5, -2.6, KEM); TRX(P, [[0.87, 1.36], [0.87, 1.64]], LAM, 6, 2.6, -2.6)
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) BOX(P, 0.1, 1.0, 0.1, 2.6 + sx * 0.5, 0.8, -2.6 + sz * 0.5, THEP)
      THANH(P, [2.0, 1.2, -2.2], [1.5, 0.8, -1.5], 0.1, DEN)
      for (const s of [-1, 1]) {                                                                              // hai đèn rọi
        const x = s * 3.0, z = 2.6, ry = Math.atan2(x, z)
        COT(P, 0.06, 2.7, x, 0.3, z, KL, 5); BOX(P, 0.3, 0.08, 0.3, x, 0.34, z, THEP)
        HOPX(P, 0.56, 0.34, 0.26, x, 3.1, z, THEP, 0.35, 0, ry); HOPX(P, 0.44, 0.24, 0.06, x - 0.14 * Math.sin(ry), 3.05, z - 0.14 * Math.cos(ry), DV, 0.35, 0, ry)
      }
    },
  },
  {
    ma: 'vt-vom-kinh', ten: 'Vòm kính trồng cây', nhom: 'cong-trinh', rong: 10, sau: 10, nganSach: NS_CONG_TRINH,
    chan: [[-3.75, 3.75, -3.75, 3.75], [-1.0, 1.0, 3.75, 4.55], [-4.95, -3.75, 0.5, 1.9]],
    diem: [{ x: 0, z: 4.8, nhan: 'cua' }, { x: 4.4, z: 1.2, nhan: 'ngam-cay' }, { x: -4.35, z: 2.6, nhan: 'bon-nuoc' }],
    ve: (P, o) => {
      const mau = mauLop(o), R = 3.45, Y0 = 0.6, SY = 0.86, DINH = Y0 + SY * R
      TRX(P, [[3.75, 0], [3.75, 0.6], [3.3, 0.6], [3.3, 0.14]], KEM, 8, 0, 0, p8); TRX(P, [[3.76, 0.2], [3.76, 0.42]], mau, 8, 0, 0, p8) // chân tường, đai màu
      TRX(P, [[3.32, 0.14], [0.02, 0.14]], '#8a6a4f', 8, 0, 0, p8)                                             // đất trồng
      // vòm: chỏm kính kín, ba múi phía trước để hở cho thấy vườn bên trong
      const pt = MUI(P, R, 0, Y0, 0, 8, -p8, SY, [2, 3, 4, 5, 6], [0, 1, 2, 3, 4, 5, 6, 7], KINH, nhat(KINH, 0.35))
      for (let k = 0; k < 8; k++) { THANH(P, pt(k, 0), pt(k, VI), 0.13, KEM); THANH(P, pt(k, VI), [0, DINH, 0], 0.11, KEM); THANH(P, pt(k, VI), pt(k + 1, VI), 0.1, KEM) }
      CYL(P, 0.45, 0.5, 0.3, 0, DINH, 0, mau, 6); HAT(P, 0.14, 0, DINH - 0.3, 0, DV)                            // chóp, đèn sưởi
      BOX(P, 1.8, 2.3, 1.0, 0, 1.15, 3.95, KEM); BOX(P, 2.0, 0.14, 1.1, 0, 2.37, 3.95, mau); cuaKin(P, 0, 4.45) // khoang cửa
      // vườn
      CYL(P, 0.14, 0.2, 1.3, -1.3, 0.79, -0.9, MAU.go[1], 5); BALL(P, 0.85, -1.3, 1.9, -0.9, LUC); BALL(P, 0.55, -0.75, 1.5, -0.55, nhat(LUC, 0.25))
      CYL(P, 0.12, 0.17, 1.0, 1.5, 0.64, -1.2, MAU.go[1], 5); BALL(P, 0.7, 1.5, 1.6, -1.2, HG); BALL(P, 0.42, 1.95, 1.3, -0.9, nhat(HG, 0.3))
      for (const s of [-1, 1]) {
        BOX(P, 1.5, 0.22, 0.7, s * 1.25, 0.25, 1.5, MAU.go[2])                                                 // luống
        for (const dx of [-0.45, 0, 0.45]) HAT(P, 0.15, s * 1.25 + dx, 0.5, 1.5, LUC, 1, 1.5, 1)
        HAT(P, 0.09, s * 1.25, 0.72, 1.5, s > 0 ? DO : VANG)
      }
      BALL(P, 0.5, 0.2, 0.5, -2.2, toi(LUC, 0.15)); for (const [x, y, z] of [[0.5, 0.8, -1.95], [-0.1, 0.9, -2.0], [0.3, 0.55, -1.75]]) HAT(P, 0.1, x, y, z, DO)
      THANH(P, [0, 0.14, 0], [0.1, 1.0, 0], 0.1, NGOC, 5); BALL(P, 0.26, 0.1, 1.2, 0, TM); HAT(P, 0.1, 0.1, 1.5, 0, VANG) // cây lạ giữa vườn
      // bồn nước bên ngoài
      BOX(P, 1.2, 0.1, 1.3, -4.35, 0.05, 1.2, THEP); CYL(P, 0.55, 0.55, 1.5, -4.35, 0.85, 1.2, KEM, 6); TRX(P, [[0.57, 0.7], [0.57, 1.05]], LAM, 6, -4.35, 1.2)
      THANH(P, [-4.35, 1.45, 1.2], [-3.7, 0.4, 1.0], 0.1, KL)
    },
  },
  {
    ma: 'vt-nha-ong', ten: 'Nhà ở dạng ống nối', nhom: 'cong-trinh', rong: 11.6, sau: 8.4, nganSach: NS_CONG_TRINH,
    chan: [[-5.4, 5.4, -2.55, 0.15], [-2.05, 2.05, -3.3, 0.9], [-1.2, 1.2, 0.9, 2.65]],
    diem: [{ x: 0, z: 3.75, nhan: 'cua' }, { x: -3, z: 0.9, nhan: 'cua-so' }],
    ve: (P, o) => CUM(P, (Q) => {
      const mau = mauLop(o), ZT = -0.5 // trục hai ống ngang và tâm khoang nối
      for (const s of [-1, 1]) {
        ONGN(Q, 1.3, 3.3, s * 3.05, 1.4, ZT, KEM)                                                              // hai ống ở
        ONGN(Q, 1.38, 0.2, s * 1.9, 1.4, ZT, THEP); ONGN(Q, 1.38, 0.2, s * 4.6, 1.4, ZT, THEP); ONGN(Q, 1.33, 0.4, s * 4.15, 1.4, ZT, mau)
        CUM(Q, (R) => TRX(R, [[1.3, 0], [0.95, 0.45], [0.02, 0.62]], mau, 8, 0, 0, p8), { rz: -s * Math.PI / 2, x: s * 4.7, y: 1.4, z: ZT }) // chỏm đầu ống
        for (const x of [2.5, 3.45]) cuaTron(Q, s * x, 1.45, ZT + 1.3 * NOI(8) + 0.012, 0.4)
        for (const x of [2.2, 4.1]) BOX(Q, 0.5, 0.3, 2.2, s * x, 0.15, ZT, THEP)                                // gối đỡ
      }
      CYL(Q, 1.95, 2.05, 0.25, 0, 0.125, ZT, THEP, 8); TRU(Q, 1.75, 0.25, 3.0, KEM, 8, 0, ZT); TRU(Q, 1.77, 2.0, 2.6, KINH, 8, 0, ZT) // khoang nối đứng
      TRX(Q, [[1.77, 3.0], [1.25, 3.55], [0.02, 3.8]], mau, 8, 0, ZT, p8); CYL(Q, 0.4, 0.4, 0.15, 0, 3.8, ZT, THEP, 6)
      THANH(Q, [0.6, 3.5, ZT], [0.6, 4.7, ZT], 0.05, KL); HAT(Q, 0.1, 0.6, 4.78, ZT, DO)
      ONGN(Q, 1.15, 2.2, 0, 1.3, 2.2, KEM, 'z'); ONGN(Q, 1.22, 0.2, 0, 1.3, 3.2, mau, 'z')                       // ống cửa
      DIAZ(Q, 1.15, 0, 1.3, 3.3, KEM, 8, p8); cuaKin(Q, 0, 3.3, 0, 0.9, 1.6, 0.3)
      BOX(Q, 1.8, 0.26, 0.5, 0, 0.13, 2.2, THEP); BOX(Q, 1.3, 0.28, 0.6, 0, 0.14, 3.65, THEP)                   // gối đỡ, bậc cửa
      HOPX(Q, 1.6, 0.05, 1.0, -3.0, 2.95, ZT, PIN, 0.3); BOX(Q, 0.12, 0.36, 0.12, -3.0, 2.76, ZT, THEP)         // tấm pin trên nóc
      VOM(Q, 0.5, 3.0, 2.58, ZT, KINH, 6, 0.8)                                                                // ô kính trời
      BOX(Q, 0.5, 0.4, 0.5, -1.3, 0.2, 3.6, mau); BALL(Q, 0.36, -1.3, 0.66, 3.6, LUC)                           // chậu cây cạnh cửa
    }, { z: -0.7 }),
  },
  {
    ma: 'vt-dai-quan-sat', ten: 'Đài quan sát sao', nhom: 'cong-trinh', rong: 8, sau: 8, nganSach: NS_CONG_TRINH,
    chan: [[-2.7, 2.7, -2.7, 2.7]],
    diem: [{ x: 0, z: 3.5, nhan: 'cua' }, { x: -3.3, z: 3.0, nhan: 'ngam-sao' }],
    tam: [0, 5.75, 1.4], // miệng ống kính
    ve: (P, o) => {
      const mau = mauLop(o)
      CYL(P, 2.6, 2.7, 0.25, 0, 0.125, 0, THEP, 8); TRU(P, 2.45, 0.25, 3.2, KEM, 8); TRU(P, 2.47, 1.0, 1.35, mau, 8) // đế, thân, đai màu
      TRX(P, [[2.45, 3.0], [3.0, 3.2], [3.0, 3.75], [2.86, 3.75], [2.86, 3.3], [2.3, 3.3]], KEM, 8, 0, 0, p8)   // ban công liền lan can
      TRU(P, 2.3, 3.3, 3.5, mau, 8); TRX(P, [[2.3, 3.5 + E], [0.02, 3.5 + E]], XAM, 8, 0, 0, p8)                // vành xoay, sàn trong vòm
      const pt = MUI(P, 2.3, 0, 3.5, 0, 8, -p8, 1, [1, 2, 3, 4, 5, 6, 7], [1, 2, 3, 4, 5, 6, 7], KL, XAM)       // vòm bạc, chừa một khe mở phía trước
      for (const k of [0, 1]) { THANH(P, pt(k, 0), pt(k, VI), 0.14, mau); THANH(P, pt(k, VI), [0, 5.8, 0], 0.12, mau) }
      for (const s of [-1, 1]) BOX(P, 0.2, 0.8, 0.4, s * 0.62, 3.9, 0, THEP)                                   // càng đỡ ống kính
      CUM(P, (Q) => {
        TRUN(Q, 0.4, 2.6, 0, 0, 0.9, KEM, 8, 'z'); TRUN(Q, 0.48, 0.5, 0, 0, 2.0, mau, 8, 'z'); DIAZ(Q, 0.4, 0, 0, 2.26, DEN, 8); DIAZ(Q, 0.14, 0.12, 0.12, 2.27, KINH, 6)
        TRUN(Q, 0.26, 0.4, 0, 0, -0.55, THEP, 6, 'z'); BOX(Q, 1.1, 0.26, 0.36, 0, 0, 0.1, THEP)
      }, { rx: -0.87, y: 4.1 })
      cuaKin(P, 0, 2.45 * NOI(8) + 0.06); BOX(P, 1.8, 0.14, 0.6, 0, 0.07, 2.72, THEP)
      for (const s of [-1, 1]) cuaTron(P, s * 2.28 * Math.SQRT1_2, 2.0, 2.28 * Math.SQRT1_2, 0.4, s * Math.PI / 4)
      CUM(P, (Q) => { CHAO(Q, 0.45, 0.2, KEM, 6); THANH(Q, [0, 0, 0], [0, 0.34, 0], 0.03, KL) }, { rx: -0.6, rz: -0.5, x: 2.1, y: 4.05, z: -2.0 }); BOX(P, 0.1, 0.34, 0.1, 2.1, 3.9, -2.0, THEP) // chảo nhỏ trên lan can
    },
  },
  {
    ma: 'vt-tram-mat-troi', ten: 'Trạm năng lượng mặt trời', nhom: 'cong-trinh', rong: 12, sau: 9, nganSach: NS_CONG_TRINH,
    chan: [[-5.1, -2.1, 1.3, 3.1], [-1.5, 1.5, 1.3, 3.1], [2.1, 5.1, 1.3, 3.1], [-0.95, 0.95, -2.55, -0.65], [-5.6, -3.2, -2.7, -0.7], [3.3, 5.5, -2.5, -0.9]],
    diem: [{ x: 0, z: 4.0, nhan: 'lau-pin' }, { x: -4.4, z: 0, nhan: 'tu-dien' }],
    tam: [0, 4.9, -1.45], // tâm bông pin xoay theo mặt trời
    ve: (P, o) => CUM(P, (Q) => {
      const mau = mauLop(o)
      const banPin = (x, z) => {                                                                              // một bàn pin nghiêng
        for (const s of [-1, 1]) { BOX(Q, 0.14, 1.2, 0.14, x + s * 0.9, 0.6, z, THEP); BOX(Q, 0.5, 0.08, 0.7, x + s * 0.9, 0.04, z, XAM) }
        CUM(Q, (Q) => {
          BOX(Q, 2.8, 0.1, 1.9, 0, 0, 0, KL); BOX(Q, 2.6, 0.04, 1.7, 0, 0.06, 0, PIN)
          for (const zz of [-0.28, 0.28]) TAM(Q, 2.6, 0.04, 0, 0.08 + E, zz, KL)
          for (const xx of [-0.65, 0, 0.65]) TAM(Q, 0.04, 1.7, xx, 0.08 + E, 0, KL)
        }, { rx: 0.55, x, y: 1.3, z })
      }
      banPin(-3.6, 1.5); banPin(0, 1.5); banPin(3.6, 1.5)
      // bông pin trên cột cao
      CYL(Q, 0.8, 0.95, 0.4, 0, 0.2, -2.3, THEP, 6); COT(Q, 0.26, 4.2, 0, 0.4, -2.3, KL, 6, 0.18); BOX(Q, 0.5, 0.5, 0.5, 0, 4.6, -2.3, mau)
      CUM(Q, (Q) => {
        CYL(Q, 0.6, 0.6, 0.2, 0, 0, 0, KEM, 6); HAT(Q, 0.3, 0, 0.2, 0, VANG, 1, 0.6, 1)
        for (let k = 0; k < 6; k++) { const a = k * TAU / 6, x = 1.5 * Math.sin(a), z = 1.5 * Math.cos(a); HOPX(Q, 0.9, 0.06, 1.4, x, 0.02, z, PIN, 0, 0, a); HOPX(Q, 1.0, 0.04, 1.5, x, -0.02, z, KL, 0, 0, a) }
      }, { rx: 0.7, y: 4.9, z: -2.15 })
      // nhà ắc quy
      BOX(Q, 2.2, 1.7, 1.8, -4.4, 0.85, -2.4, KEM); BOX(Q, 2.4, 0.14, 2.0, -4.4, 1.77, -2.4, THEP); BOX(Q, 2.24, 0.3, 1.84, -4.4, 0.4, -2.4, mau)
      TAMZ(Q, 1.3, 0.56, -4.4, 1.15, -1.5 + E, DEN)
      for (let i = 0; i < 4; i++) TAMZ(Q, 0.22, 0.38, -4.4 + (i - 1.5) * 0.29, 1.15, -1.5 + 2 * E, i < 3 ? LUC : XAM2) // vạch báo mức điện (không chữ)
      BOX(Q, 0.24, 0.24, 0.1, -5.2, 1.2, -1.48, LAM)
      // hai bình tích điện
      BOX(Q, 2.2, 0.16, 1.5, 4.4, 0.08, -2.4, THEP)
      for (const s of [-1, 1]) { const x = 4.4 + s * 0.55; CYL(Q, 0.5, 0.5, 1.5, x, 0.91, -2.4, KEM, 6); TRX(Q, [[0.52, 0.8], [0.52, 1.25]], LAM, 6, x, -2.4); HAT(Q, 0.13, x, 1.72, -2.4, VANG) }
      BOX(Q, 1.2, 0.08, 0.12, 4.4, 1.7, -2.4, KL)
      // dây dẫn trên mặt đất
      TAM(Q, 7.3, 0.1, 0, E, 0.45, DEN); TAM(Q, 0.1, 1.8, 0, E, -0.45, DEN); TAM(Q, 2.4, 0.1, -2.1, E, -2.4, DEN); TAM(Q, 2.4, 0.1, 2.1, E, -2.4, DEN)
    }, { z: 0.7 }),
  },
  {
    ma: 'vt-xuong-nguoi-may', ten: 'Xưởng người máy', nhom: 'cong-trinh', rong: 11.4, sau: 9, nganSach: NS_CONG_TRINH,
    chan: [[-4.75, 2.35, -3.45, 1.5], [3.05, 4.75, 0.25, 1.95], [3.6, 5.6, -2.0, -0.5]],
    diem: [{ x: -1.2, z: 2.7, nhan: 'cua-xuong' }, { x: 3.9, z: 3.1, nhan: 'tay-may' }],
    ve: (P, o) => CUM(P, (Q) => {
      const mau = mauLop(o)
      BOX(Q, 6.8, 3.6, 3.4, -1.2, 1.8, -2.1, KEM)                                                             // thân sau
      BOX(Q, 1.1, 3.6, 1.4, -4.05, 1.8, 0.3, KEM); BOX(Q, 1.1, 3.6, 1.4, 1.65, 1.8, 0.3, KEM); BOX(Q, 4.6, 0.8, 1.4, -1.2, 3.2, 0.3, KEM) // hai trụ cửa, lanh tô
      HOC(Q, -3.5, 1.1, 0.03, 2.8, -0.4 + E, 1.0, XAM2, THEP)                                                  // lòng xưởng
      BOX(Q, 7.1, 0.22, 5.1, -1.2, 3.71, -1.4, THEP); BOX(Q, 4.6, 0.26, 0.06, -1.2, 3.25, 1.03, mau); BOX(Q, 4.6, 0.4, 0.12, -1.2, 2.6, 0.9, KL) // mái, dải màu, cửa cuốn đang kéo lên
      // bánh răng lớn trên nóc (dấu hiệu của xưởng, không chữ)
      TRUN(Q, 0.78, 0.28, -1.2, 5.1, 0.6, mau, 8, 'z'); for (let k = 0; k < 4; k++) HOPX(Q, 2.2, 0.4, 0.26, -1.2, 5.1, 0.6, mau, 0, k * Math.PI / 4)
      TRUN(Q, 0.32, 0.34, -1.2, 5.1, 0.6, KEM, 6, 'z'); for (const s of [-1, 1]) BOX(Q, 0.16, 0.5, 0.16, -1.2 + s * 0.45, 4.0, 0.6, THEP)
      CYL(Q, 0.3, 0.36, 0.9, 1.2, 4.27, -2.6, THEP, 6); CYL(Q, 0.42, 0.42, 0.1, 1.2, 4.77, -2.6, XAM, 6)        // ống thông hơi
      // người máy đang lắp dở trên bệ: còn thiếu một tay
      CYL(Q, 0.6, 0.66, 0.16, -2.3, 0.11, 0.3, THEP, 6)
      for (const s of [-1, 1]) BOX(Q, 0.2, 0.5, 0.24, -2.3 + s * 0.18, 0.44, 0.3, XAM)
      BOX(Q, 0.7, 0.75, 0.5, -2.3, 1.07, 0.3, KEM); BOX(Q, 0.72, 0.14, 0.52, -2.3, 0.95, 0.3, mau); BOX(Q, 0.62, 0.48, 0.5, -2.3, 1.75, 0.3, KEM)
      TAMZ(Q, 0.46, 0.3, -2.3, 1.75, 0.55 + E, DEN); for (const s of [-1, 1]) DIAZ(Q, 0.07, -2.3 + s * 0.11, 1.77, 0.55 + 2 * E, LAM, 6)
      BOX(Q, 0.16, 0.6, 0.18, -2.75, 1.08, 0.3, KL)
      BOX(Q, 3.0, 0.12, 0.2, -1.4, 2.72, 0.3, CAM); THANH(Q, [-1.55, 2.66, 0.3], [-1.55, 1.95, 0.3], 0.1, KL); BOX(Q, 0.4, 0.12, 0.3, -1.55, 1.9, 0.3, CAM) // tời treo đang đưa cánh tay tới
      BOX(Q, 0.16, 0.6, 0.18, -1.55, 1.54, 0.3, KL); HAT(Q, 0.1, -1.55, 1.2, 0.3, mau)
      // bàn thợ
      BOX(Q, 1.5, 0.12, 0.8, 0.1, 0.9, 0.2, KL); for (const s of [-1, 1]) BOX(Q, 0.1, 0.84, 0.7, 0.1 + s * 0.65, 0.42, 0.2, THEP)
      BOX(Q, 0.5, 0.4, 0.42, 0.45, 1.16, 0.2, KEM); TAMZ(Q, 0.38, 0.24, 0.45, 1.16, 0.41 + E, DEN); for (const s of [-1, 1]) DIAZ(Q, 0.055, 0.45 + s * 0.09, 1.17, 0.41 + 2 * E, LAM, 6)
      BOX(Q, 0.4, 0.26, 0.3, -0.35, 1.09, 0.2, DO); BOX(Q, 0.2, 0.05, 0.06, -0.35, 1.25, 0.2, KL)
      // tay máy lớn ngoài sân đang nâng một cái đầu người máy
      CYL(Q, 0.75, 0.85, 0.4, 3.9, 0.2, 0.6, THEP, 6); BOX(Q, 0.9, 0.5, 0.9, 3.9, 0.65, 0.6, CAM)
      THANH(Q, [3.9, 0.9, 0.6], [3.5, 2.7, 0.2], 0.4, CAM); BALL(Q, 0.32, 3.5, 2.7, 0.2, XAM); THANH(Q, [3.5, 2.7, 0.2], [4.0, 3.3, 1.5], 0.3, CAM)
      BOX(Q, 0.36, 0.36, 0.36, 4.0, 3.3, 1.5, XAM); for (const s of [-1, 1]) THANH(Q, [4.0 + s * 0.15, 3.25, 1.55], [4.0 + s * 0.3, 2.72, 1.7], 0.1, KL)
      BOX(Q, 0.46, 0.38, 0.4, 4.0, 2.5, 1.7, KEM); TAMZ(Q, 0.34, 0.22, 4.0, 2.5, 1.9 + E, DEN); for (const s of [-1, 1]) DIAZ(Q, 0.05, 4.0 + s * 0.08, 2.51, 1.9 + 2 * E, LAM, 6)
      // thùng linh kiện, người máy mới ra lò đứng chào
      BOX(Q, 0.9, 0.7, 0.9, 4.2, 0.35, -1.7, mau); BOX(Q, 0.6, 0.5, 0.6, 5.0, 0.25, -1.4, KEM); BOX(Q, 0.5, 0.4, 0.5, 4.25, 0.9, -1.75, KEM)
      datMon(Q, XE_VT.find((m) => m.ma === 'vt-nguoi-may-giup-viec'), 0.9, 2.1, o, -0.25, 0.85)
      for (const z of [-3.0, -1.2]) cuaTron(Q, 2.2 + 0.012, 2.2, z, 0.45, Math.PI / 2)
    }, { z: 0.5 }),
  },
  {
    ma: 'vt-cong-dich-chuyen', ten: 'Cổng dịch chuyển', nhom: 'cong-trinh', rong: 9, sau: 9, nganSach: NS_CONG_TRINH, matSan: 0.4,
    chan: [[-2.8, -1.7, -0.6, 0.6], [1.7, 2.8, -0.6, 0.6], [-3.1, -2.5, 1.2, 1.8], [2.5, 3.1, 1.2, 1.8], [-2.45, -1.45, 3.4, 4.05]],
    loiQua: [-1.6, 1.6, -0.4, 0.4], caoThong: 4.2, // đi xuyên qua lòng cổng được
    diem: [{ x: 0, z: 4.25, nhan: 'truoc-cong' }, { x: -1.95, z: 4.3, nhan: 'ban-dieu-khien' }, { x: 0, z: -3.9, nhan: 'sau-cong' }],
    tam: [0, 2.8, 0], // tâm lòng cổng
    ve: (P, o) => {
      const mau = mauLop(o), CY = 2.8
      TRX(P, [[3.6, 0], [3.6, 0.2], [0.02, 0.2]], THEP, 8, 0, 0, p8); TRX(P, [[2.9, 0.2], [2.9, 0.4], [0.02, 0.4]], SAN, 8, 0, 0, p8) // hai bậc nền
      TRX(P, [[2.62, 0.4 + E], [2.42, 0.4 + E]], LAM, 8, 0, 0, p8)
      CUM(P, (Q) => TRX(Q, [[1.95, -0.32], [2.5, -0.32], [2.5, 0.32], [1.95, 0.32], [1.95, -0.32]], KEM, 12, 0, 0, p12), { rx: Math.PI / 2, y: CY }) // vòng cổng
      for (let k = 0; k < 6; k++) { const a = (k + 0.5) * TAU / 6, x = 2.42 * Math.sin(a), y = CY + 2.42 * Math.cos(a); HOPX(P, 0.56, 0.3, 0.74, x, y, 0, mau, 0, -a); for (const s of [-1, 1]) HAT(P, 0.1, x, y, s * 0.4, LAM) } // sáu khối đèn
      for (const s of [-1, 1]) VAT(P, 1.0, 1.1, 0.6, 1.1, 1.0, s * 2.25, 0.4, 0, THEP)                          // hai chân đỡ
      TRUN(P, 2.1, 0.08, 0, CY, 0, LAM, 12, 'z')                                                              // lòng cổng sáng
      for (const s of [1, -1]) CUM(P, (Q) => {
        DIAZ(Q, 1.35, 0, 0, 0.05, nhat(LAM, 0.5), 12); DIAZ(Q, 0.7, 0.12, 0.08, 0.06, KEM, 8)
        HAT(Q, 0.14, 0.95, 0.75, 0.12, TM, 1, 1, 0.5); HAT(Q, 0.11, -1.05, -0.3, 0.12, HG, 1, 1, 0.5); HAT(Q, 0.1, 0.25, -1.25, 0.12, VANG, 1, 1, 0.5)
      }, { ry: s > 0 ? 0 : Math.PI, y: CY })
      TG(P, [[[-1.2, 0.4, 2.68], [1.2, 0.4, 2.68], [1.2, 0, 4.0], [-1.2, 0, 4.0]]], SAN, true)                 // dốc lên
      for (const s of [-1, 1]) { TG(P, [[[s * 1.2, 0.4, 2.68], [s * 1.2, 0, 2.68], [s * 1.2, 0, 4.0]]], THEP, false, true); TG(P, [[[s * 1.2, 0.4 + E, 2.68], [s * 1.0, 0.4 + E, 2.68], [s * 1.0, E, 4.0], [s * 1.2, E, 4.0]]], LAM, true) }
      for (const s of [-1, 1]) { VAT(P, 0.56, 0.56, 0.34, 0.34, 1.9, s * 2.8, 0.2, 1.5, XAM2); BOX(P, 0.6, 0.12, 0.6, s * 2.8, 0.95, 1.5, mau); HAT(P, 0.24, s * 2.8, 2.5, 1.5, LAM, 1, 1.5, 1) } // hai trụ pha lê
      VAT(P, 0.9, 0.5, 0.9, 0.6, 0.95, -1.95, 0, 3.75, KEM); HOPX(P, 0.9, 0.06, 0.62, -1.95, 1.0, 3.78, DEN, 0.35); HOPX(P, 0.6, 0.02, 0.34, -1.95, 1.05, 3.8, LAM, 0.35) // bàn điều khiển, màn hình trống
      HAT(P, 0.07, -2.25, 0.95, 4.05, DO); HAT(P, 0.07, -1.95, 0.95, 4.05, VANG); HAT(P, 0.07, -1.65, 0.95, 4.05, LUC)
    },
  },
  {
    ma: 'vt-thap-lien-lac', ten: 'Tháp liên lạc', nhom: 'cong-trinh', rong: 8, sau: 8, nganSach: NS_CONG_TRINH,
    chan: [[-1.75, 1.75, -1.75, 1.75], [2.1, 3.7, 0.2, 1.8], [-3.75, -3.25, 3.25, 3.75], [-3.75, -3.25, -3.75, -3.25]],
    diem: [{ x: 2.9, z: 2.5, nhan: 'tu-may' }, { x: 0, z: 2.6, nhan: 'chan-thap' }],
    tam: [0, 11.15, 1.25], dinh: 11.6, // đèn ở đầu thu của chảo lớn
    ve: (P, o) => {
      const mau = mauLop(o), Y0 = 0.3, H = 9.2
      const nua = (t) => 1.5 - 1.15 * t, cao = (t) => Y0 + H * t
      BOX(P, 4.2, 0.3, 4.2, 0, 0.15, 0, SAN)                                                                  // đế
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) THANH(P, [sx * 1.5, Y0, sz * 1.5], [sx * 0.35, Y0 + H, sz * 0.35], 0.17, KEM) // bốn chân
      for (let i = 1; i <= 5; i++) { const a = nua(i / 5), y = cao(i / 5), c = i === 5 ? mau : KEM; for (const s of [-1, 1]) { BOX(P, 2 * a + 0.1, 0.1, 0.1, 0, y, s * a, c); BOX(P, 0.1, 0.1, 2 * a + 0.1, s * a, y, 0, c) } } // năm tầng giằng ngang
      for (let i = 0; i < 5; i++) {                                                                           // giằng chéo
        const a0 = nua(i / 5), a1 = nua((i + 1) / 5), y0 = cao(i / 5), y1 = cao((i + 1) / 5), d = i % 2 ? 1 : -1
        THANH(P, [d * a0, y0, a0], [-d * a1, y1, a1], 0.08, KL); THANH(P, [d * a0, y0, -a0], [-d * a1, y1, -a1], 0.08, KL)
        THANH(P, [a0, y0, d * a0], [a1, y1, -d * a1], 0.08, KL); THANH(P, [-a0, y0, d * a0], [-a1, y1, -d * a1], 0.08, KL)
      }
      BOX(P, 2.5, 0.1, 2.5, 0, 5.9, 0, THEP)                                                                  // sàn giữa tháp
      for (const s of [-1, 1]) CUM(P, (Q) => { CHAO(Q, 0.62, 0.26, KEM, 6); THANH(Q, [0, 0, 0], [0, 0.4, 0], 0.04, KL) }, { rz: -s * 1.25, x: s * 1.0, y: 6.7 }) // hai chảo nhỏ
      TRUN(P, 0.4, 0.3, 0, 7.7, 0.75, KEM, 8, 'z')                                                            // trống thu
      BOX(P, 0.9, 0.2, 0.9, 0, 9.6, 0, THEP); BOX(P, 0.3, 0.4, 0.3, 0, 9.85, 0.1, KL)
      CUM(P, (Q) => {                                                                                         // chảo lớn
        CHAO(Q, 1.6, 0.6, KEM, 10)
        for (let k = 0; k < 3; k++) { const a = k * TAU / 3; THANH(Q, [1.2 * Math.sin(a), 0.42, 1.2 * Math.cos(a)], [0, 1.5, 0], 0.05, KL) }
        HAT(Q, 0.15, 0, 1.56, 0, DO)
      }, { rx: 0.75, y: 10.0, z: 0.2 })
      BOX(P, 1.6, 1.7, 1.5, 2.9, 0.85, 1.0, KEM); BOX(P, 1.8, 0.14, 1.7, 2.9, 1.77, 1.0, mau)                   // tủ máy
      TAMZ(P, 0.8, 1.3, 2.9, 0.7, 1.75 + E, XAM); TAMZ(P, 0.4, 0.1, 2.9, 1.5, 1.75 + E, LAM); THANH(P, [2.1, 1.5, 1.0], [1.15, 2.3, 0.7], 0.06, DEN)
      for (const s of [-1, 1]) { THANH(P, [-0.58, 7.66, s * 0.58], [-3.5, 0.2, s * 3.5], 0.04, XAM); BOX(P, 0.5, 0.3, 0.5, -3.5, 0.15, s * 3.5, THEP) } // dây neo
    },
  },
  {
    ma: 'vt-bai-dap', ten: 'Bãi đáp', nhom: 'cong-trinh', rong: 12, sau: 12, nganSach: NS_CONG_TRINH, matSan: 0.35,
    choXe: [{ x: 0, z: 0, ry: 0, y: 0.35 }], // chỗ đậu một tàu (đĩa bay, tên lửa, tàu con thoi)
    chan: [[-5.3, -4.1, -5.3, -4.0], [-3.5, 3.5, -5.85, -4.6], [-2.45, -1.95, 5.05, 5.55], [1.95, 2.45, 5.05, 5.55], [4.2, 5.5, 2.2, 4.2], [-5.8, -4.1, 0.55, 1.65], [4.1, 5.6, -4.9, -3.3]],
    diem: [{ x: 0, z: 5.7, nhan: 'loi-len' }, { x: -4.7, z: -3.3, nhan: 'dai-dieu-khien' }, { x: 4.85, z: 4.9, nhan: 'xe-tiep-lieu' }],
    ve: (P, o) => {
      const mau = mauLop(o), YS = 0.35
      TRX(P, [[4.6, 0], [4.3, YS], [0.02, YS]], SAN, 8, 0, 0, p8)                                              // sân
      TRX(P, [[4.1, YS + E], [3.9, YS + E]], THEP, 8, 0, 0, p8); TRX(P, [[3.2, YS + E], [2.9, YS + E]], VANG, 8, 0, 0, p8); TRX(P, [[1.1, YS + E], [0.85, YS + E]], KEM, 8, 0, 0, p8) // vòng đích
      for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + TAU / 8, s = Math.sin(a), c = Math.cos(a); TG(P, [[[1.5 * s, YS + E, 1.5 * c], [2.3 * s + 0.4 * c, YS + E, 2.3 * c - 0.4 * s], [2.3 * s - 0.4 * c, YS + E, 2.3 * c + 0.4 * s]]], KEM, true) } // bốn mũi chỉ vào tâm
      for (let k = 0; k < 8; k++) { const a = p8 + k * TAU / 8; HAT(P, 0.14, 4.2 * Math.sin(a), YS + 0.06, 4.2 * Math.cos(a), k % 2 ? LAM : CAM, 1, 0.6, 1) } // đèn mép sân
      TG(P, [[[-1.3, YS, 3.95], [1.3, YS, 3.95], [1.3, 0, 5.2], [-1.3, 0, 5.2]]], SAN, true)                   // dốc lên
      for (const s of [-1, 1]) TG(P, [[[s * 1.3, YS, 3.95], [s * 1.3, 0, 3.95], [s * 1.3, 0, 5.2]]], THEP, false, true)
      for (const s of [-1, 1]) {                                                                              // hai cột đèn dẫn
        const x = s * 2.2, z = 5.3
        COT(P, 0.07, 3.4, x, 0, z, KL, 5, 0.05); BOX(P, 0.3, 0.1, 0.3, x, 0.05, z, THEP)
        for (let i = 0; i < 3; i++) BOX(P, 0.7, 0.16, 0.16, x, 3.3 - i * 0.45, z, i ? CAM : LAM)
      }
      // đài điều khiển
      BOX(P, 1.2, 2.4, 1.2, -4.7, 1.2, -4.7, KEM); cuaKin(P, -4.7, -4.1, 0, 0.7, 1.5)                          // thân đài, cửa
      BOX(P, 2.2, 0.16, 2.2, -4.7, 2.48, -4.7, THEP); BOX(P, 2.0, 0.9, 2.0, -4.7, 3.0, -4.7, KINH); BOX(P, 2.3, 0.18, 2.3, -4.7, 3.54, -4.7, mau) // buồng kính trên cao
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) BOX(P, 0.12, 0.9, 0.12, -4.7 + sx * 1.0, 3.0, -4.7 + sz * 1.0, KEM)
      COT(P, 0.06, 0.5, -4.7, 3.63, -4.7, KL, 5)
      CUM(P, (Q) => { CHAO(Q, 0.7, 0.3, KEM, 6); THANH(Q, [0, 0, 0], [0, 0.45, 0], 0.04, KL) }, { rx: 0.9, ry: 0.8, x: -4.7, y: 4.15, z: -4.7 })
      // tường chắn luồng phụt phía sau
      for (const [x, z, ry] of [[0, -5.35, 0], [-2.35, -4.95, 0.35], [2.35, -4.95, -0.35]]) CUM(P, (Q) => {
        BOX(Q, 2.2, 1.7, 0.2, 0, 0.85, 0, THEP); BOX(Q, 2.24, 0.3, 0.24, 0, 1.35, 0, CAM)
        for (const s of [-1, 1]) BOX(Q, 0.2, 0.5, 0.5, s * 0.8, 0.38, -0.3, XAM)
      }, { rx: -0.2, ry, x, z })
      // xe tiếp liệu
      BOX(P, 1.0, 0.14, 1.8, 4.85, 0.42, 3.2, THEP)
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) BANH(P, 0.24, 0.16, 4.85 + sx * 0.56, 0.24, 3.2 + sz * 0.6, DEN, 6)
      TRUN(P, 0.46, 1.4, 4.85, 0.98, 3.2, KEM, 6, 'z'); TRUN(P, 0.48, 0.3, 4.85, 0.98, 3.2, mau, 6, 'z', true); BOX(P, 0.2, 0.2, 0.1, 4.85, 1.0, 3.92, LAM)
      THANH(P, [4.85, 1.3, 2.6], [4.4, 0.9, 2.2], 0.07, DEN); THANH(P, [4.4, 0.9, 2.2], [3.9, 0.4, 2.3], 0.07, DEN); THANH(P, [4.85, 0.6, 4.1], [4.85, 0.95, 4.5], 0.05, KL)
      // thang lên tàu
      DUN(P, [[0, 0], [1.6, 0], [1.6, 1.4], [1.2, 1.4], [1.2, 1.05], [0.8, 1.05], [0.8, 0.7], [0.4, 0.7], [0.4, 0.35], [0, 0.35]], 1.0, -5.75, 0, 1.1, KEM)
      THANH(P, [-5.7, 1.2, 1.62], [-4.2, 2.25, 1.62], 0.06, mau); for (const [x, y] of [[-5.55, 0.35], [-4.25, 1.4]]) BOX(P, 0.06, 0.9, 0.06, x, y + 0.45, 1.62, mau)
      BOX(P, 0.8, 0.7, 0.8, 4.6, 0.35, -4.4, mau); BOX(P, 0.6, 0.5, 0.6, 5.2, 0.25, -3.7, KEM)                  // thùng hàng chờ bốc
    },
  },
]

// ═════════════ GHÉP THỬ (ngoài 30 mục) ═════════════
const mon = (kho, ma) => kho.find((m) => m.ma === ma)
const TAT_CA = [...O_DAT_VT, ...DO_LE, ...XE_VT, ...CONG_TRINH]
const GHEP = [
  {
    ma: 'vt-ghep-can-cu', ten: 'Ghép thử: một góc căn cứ mặt trăng', nhom: 'ghep', rong: 30, sau: 24, khongNganSach: true, khongNguoiMau: true,
    ve: (P, o) => {
      const dat = (ma, x, z, ry = 0, y = 0, oo = o) => datMon(P, mon(TAT_CA, ma), x, z, oo, ry, 1, y)
      const xe = (ma, x, z, ry = 0, y = 0) => datMon(P, mon(KHO_XE, ma), x, z, o, ry, 1, y)
      // 5 × 4 ô: hàng z = 3 là đường của trạm · phía sau là nền kim loại (nhà ống, bãi đáp) và một dải mặt trăng · phía trước là mặt trăng
      const X = [-2, -1, 0, 1, 2].map((i) => i * O_DAT)
      for (const x of X) dat('vt-o-duong-tram', x, 3)
      for (const z of [-9, -3]) { for (const x of X.slice(0, 4)) dat('vt-o-kim-loai', x, z); dat('vt-o-trang', 12, z) }
      X.forEach((x, i) => dat(i === 1 || i === 4 ? 'vt-o-trang-ho' : 'vt-o-trang', x, 9, i * Math.PI / 2))
      const YK = Y_GACH, YT = Y_CO, YD = Y_DUONG
      dat('vt-nha-ong', -7.5, -6.5, 0, YK); dat('vt-bai-dap', 4.5, -6, 0, YK)
      xe('xe-dia-bay', 4.5, -6, 0.5, YK + 0.35)                                                               // đĩa bay của xe.js đậu trên bãi đáp
      xe('xe-ten-lua', 12.4, -3.6, 0, YT); dat('vt-tau-con-thoi', 12.2, -9.2, -0.5, YT)                         // tên lửa nhỏ của xe.js, tàu con thoi
      dat('vt-den-tin-hieu', 10.3, -0.8, 0, YT); dat('vt-thung-hang', 14, -1.4, 0.3, YT); dat('vt-den-tin-hieu', -1.6, -0.8, 0, YK)
      dat('vt-nguoi-may-giup-viec', -5.4, -1.6, 0.3, YK); dat('vt-binh-duong-khi', -10, -2.2, 0, YK); dat('vt-ghe-bay', -3.3, -1.3, 0.6, YK); dat('vt-nguoi-may-bay', 0.6, -0.9, -0.4, YK)
      dat('vt-xe-tu-hanh', -7, 4.3, Math.PI / 2, YD); dat('vt-xe-cho-da', 6.5, 1.7, -Math.PI / 2, YD)
      dat('vt-pha-le', -13, 10, 0, YT); dat('vt-co-cam', -10.5, 7.3, 0, YT); dat('vt-cay-la', -1.8, 8, 0, YT); dat('vt-cay-la', 0.2, 10.3, 2, YT)
      dat('vt-kinh-vien-vong', 2.9, 7.3, 0.4, YT); dat('vt-ho-thien-thach', 6.6, 9.4, 0, YT); dat('vt-thien-thach', 9.3, 6.9, 1, YT)
      dat('vt-ve-tinh', -12.5, -10.5, 0.5, 7, { ...o, bay: true })                                             // vệ tinh bay ngang trời
    },
  },
]
export const DANH_MUC = [...TAT_CA, ...GHEP]
