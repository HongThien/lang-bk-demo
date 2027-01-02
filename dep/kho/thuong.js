// KHO HÌNH — MẢNG VẬT THƯỞNG (xu, kim cương, hộp quà, rương, cúp, huy chương, vé, tim, sao, chìa khoá, thư…). Luật: PHONG-CACH.md.
// Chưa có gì của file này được ../main.js nhập.
// Vật dùng ở ba chỗ: nằm trên đất chờ em nhặt, bày trong tủ, làm ảnh nhỏ trong túi đồ. Vì vậy vẽ TO hơn thật:
//   mỗi vật nằm gọn trong hộp 0,8 × 0,8 × 0,8, đáy ở y = 0, tâm đáy ở gốc toạ độ, mặt chính hướng +z, nhận ra được ở ảnh 64 điểm ảnh.
// Nghĩa theo app (spec-dao-cua-em.md, chỉ đọc): xu = đồng xu của ví, kim cương = viên đá quý xanh, vé = tấm vé, tim = trái tim.
// Vật có bậc ghi `bac` (thuong · hiem · su-thi) và khác nhau về HÌNH, không chỉ về màu.
// RƯƠNG: nắp là đoạn riêng, xem hàm RUONG.
//
// CẦN THÊM Ở LÕI (đang viết tạm ở đầu file này, giống hệt bản trong suu-tam.js): CUM (dựng một cụm mảnh rồi phóng / xoay ba trục / dời cả cụm),
//   DAT (như CUM nhưng tự đặt đáy cụm chạm đất và tâm về gốc sau khi xoay), TIEN (mặt tròn xoay quanh trục y, phẳng từng múi, bỏ tam giác dẹt),
//   NOI (hình phẳng [[u, v], …] đùn dày, đặt nằm), TAMZ (tấm phẳng dựng đứng nhìn từ +z), VOM_TRU (nửa trụ nằm theo trục x, mặt phẳng ở dưới).
//
// Mỗi vật: { ma, ten, nhom, bac?, rong: 1.4, khongNguoiMau: true, ve(P, o) }
import * as THREE from 'three'
import { BOX, CYL, THEM, HOPX, THANH, GAI, COT, HAT, DIA, VONG, DUN, SAO, TIM, toi, MAU } from './loi.js'

export const NGAN_SACH = 120 // tam giác tối đa một vật

// màu riêng của mảng vật thưởng
const KEM = MAU.kem
const VANG = '#f5c542', VANG_SANG = '#ffe680', VANG_SAM = '#d99a1c'
const BAC = '#d3dbe6', BAC_SAM = '#97a4b6', DONG = '#d2853a', DONG_SAM = '#a05f22'
const DO = '#e5484d', DO_SAM = '#b3202f', XANH = '#3d8bea', KC = '#4fc3f7'

// ── hàm dựng tạm (xem dòng CẦN THÊM Ở LÕI) ──
// dựng một cụm mảnh bằng ve(Q), rồi phóng s lần, xoay quanh x, z, trục đứng, dời tới (x, y, z)
function CUM(P, ve, { s = 1, rx = 0, rz = 0, ry = 0, x = 0, y = 0, z = 0 } = {}) {
  const Q = []; ve(Q)
  for (const g of Q) { if (s !== 1) g.scale(s, s, s); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); P.push(g) }
}
// như CUM nhưng TỰ đặt chỗ sau khi xoay: đáy cụm chạm y, tâm cụm về (x, z) — dùng cho vật dựng nghiêng
function DAT(P, ve, { s = 1, rx = 0, rz = 0, ry = 0, x = 0, y = 0, z = 0 } = {}) {
  const Q = []; ve(Q); const b = new THREE.Box3()
  for (const g of Q) { if (s !== 1) g.scale(s, s, s); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.computeBoundingBox(); b.union(g.boundingBox) }
  for (const g of Q) { g.translate(x - (b.min.x + b.max.x) / 2, y - b.min.y, z - (b.min.z + b.max.z) / 2); P.push(g) }
}
// mặt tròn xoay quanh trục y: pts = [[bán kính, y], …] đi từ đáy lên, seg múi; mỗi múi một mặt phẳng; tam giác dẹt ở trục bị bỏ
function TIEN(P, pts, seg, x, y, z, col, xoay = 0, sx = 1, sz = 1) {
  const g0 = new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), seg).toNonIndexed()
  const p = g0.attributes.position.array, giu = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3()
  for (let i = 0; i < p.length; i += 9) {
    a.set(p[i], p[i + 1], p[i + 2]); b.set(p[i + 3], p[i + 4], p[i + 5]); c.set(p[i + 6], p[i + 7], p[i + 8])
    if (b.clone().sub(a).cross(c.clone().sub(a)).lengthSq() > 1e-12) for (let k = 0; k < 9; k++) giu.push(p[i + k])
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(giu, 3)); g.computeVertexNormals()
  if (xoay) g.rotateY(xoay); if (sx !== 1 || sz !== 1) g.scale(sx, 1, sz)
  g.translate(x, y, z); THEM(P, g, col)
}
// hình nổi đặt nằm: pts = [[u, v], …] (u sang phải, v lên trên → điểm (u, y, −v)), dày `day`, mặt dưới ở y
const NOI = (Q, pts, day, y, col) => DUN(Q, pts, day, 0, y + day / 2, 0, col, 0, true)
// tấm phẳng dựng đứng, mặt hướng +z (2 tam giác)
const TAMZ = (P, w, h, x, y, z, col, rz = 0) => { const g = new THREE.PlaneGeometry(w, h); if (rz) g.rotateZ(rz); g.translate(x, y, z); THEM(P, g, col) }
// nửa trụ nằm theo trục x, mặt phẳng ở dưới (y), dài L, tâm (x, z); sy ép dẹt vòm — 4 × seg tam giác, không có mặt dưới
const VOM_TRU = (P, r, L, x, y, z, col, seg = 4, sy = 1) => { const g = new THREE.CylinderGeometry(r, r, L, seg, 1, false, 0, Math.PI); g.rotateZ(Math.PI / 2); if (sy !== 1) g.scale(1, sy, 1); g.translate(x, y, z); THEM(P, g, col) }

// ── mảnh ghép riêng ──
// hình lấp lánh bốn cánh (8 điểm) cho NOI / DUN
const BON_CANH = (R, r) => Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4, q = i % 2 ? r : R; return [q * Math.cos(a), q * Math.sin(a)] })
// tia lấp lánh nhỏ: hai hạt tám mặt kéo dài bắt chéo (16 tam giác)
const LAP_LANH = (P, x, y, z, r, col = KEM) => { HAT(P, r, x, y, z, col, 0.3, 1, 0.3); HAT(P, r, x, y, z, col, 1, 0.3, 0.3) }
// một viên kim cương cắt tám cạnh, đứng trên chóp nhọn, cao 0,64, rộng 0,76 (32 tam giác)
const VIEN_KC = (Q) => {
  TIEN(Q, [[0, 0], [0.38, 0.44]], 8, 0, 0, 0, '#22a7e6', Math.PI / 8)
  TIEN(Q, [[0.38, 0.44], [0.25, 0.64]], 8, 0, 0, 0, '#6fd3fb', Math.PI / 8)
  TIEN(Q, [[0.25, 0.64], [0, 0.64]], 8, 0, 0, 0, '#d6f6ff', Math.PI / 8)
}

// ═════════ XU — 3 ═════════
const XU = [
  {
    ma: 'th-xu', ten: 'Xu', nhom: 'xu', rong: 1.4, khongNguoiMau: true,
    ve: (P) => DAT(P, (Q) => { // một đồng xu dựng nghiêng, mặt có hình lấp lánh
      CYL(Q, 0.37, 0.37, 0.1, 0, 0.05, 0, VANG, 10)
      DIA(Q, 0.29, 0, 0.102, 0, VANG_SAM, 10)
      NOI(Q, BON_CANH(0.23, 0.08), 0.03, 0.1, VANG_SANG)
    }, { rx: Math.PI / 2 - 0.3, ry: 0.3 }),
  },
  {
    ma: 'th-chong-xu', ten: 'Chồng xu', nhom: 'xu', rong: 1.4, khongNguoiMau: true,
    ve: (P0) => DAT(P0, (P) => { // bốn đồng xếp lệch, một đồng dựng tựa bên
      [[0, 0], [0.03, 0.02], [-0.02, 0.03], [0.02, -0.01]].forEach(([x, z], i) => {
        COT(P, 0.27, 0.12, x - 0.07, i * 0.12, z - 0.06, i % 2 ? VANG_SAM : VANG, 8)
        DIA(P, 0.27, x - 0.07, i * 0.12 + 0.12, z - 0.06, i % 2 ? VANG : VANG_SANG, 8)
      })
      CUM(P, (Q) => CYL(Q, 0.2, 0.2, 0.08, 0, 0, 0, VANG, 6), { rx: Math.PI / 2 - 0.4, ry: -0.5, x: 0.19, y: 0.19, z: 0.2 })
    }),
  },
  {
    ma: 'th-tui-xu', ten: 'Túi xu', nhom: 'xu', rong: 1.4, khongNguoiMau: true,
    ve: (P0) => DAT(P0, (P) => { // túi vải buộc dây đỏ, xu đầy tới miệng
      const V = '#b9824a'
      TIEN(P, [[0, 0], [0.26, 0.02], [0.34, 0.2], [0.27, 0.4], [0.13, 0.5]], 6, 0, 0, 0, V, Math.PI / 6)
      COT(P, 0.135, 0.06, 0, 0.5, 0, DO, 6)                           // dây buộc
      TIEN(P, [[0.13, 0.56], [0.23, 0.68], [0.19, 0.68]], 6, 0, 0, 0, toi(V, 0.12), Math.PI / 6) // miệng túi loe
      TIEN(P, [[0.19, 0.68], [0, 0.71]], 6, 0, 0, 0, VANG, Math.PI / 6) // xu trong miệng túi
      HAT(P, 0.1, 0.05, 0.74, 0.02, VANG_SANG, 1, 1, 0.4); HAT(P, 0.09, -0.08, 0.71, -0.03, VANG, 0.4, 1, 1) // hai đồng nhô lên
      HAT(P, 0.11, 0, 0.22, 0.28, VANG, 1, 1, 0.35)                   // dấu xu trước túi
    }, { s: 0.94 }),
  },
]

// ═════════ KIM CƯƠNG — 2 ═════════
const KIM_CUONG = [
  {
    ma: 'th-kim-cuong', ten: 'Kim cương', nhom: 'kim-cuong', rong: 1.4, khongNguoiMau: true,
    ve: (P) => { VIEN_KC(P); LAP_LANH(P, 0.3, 0.71, 0.1, 0.09) },
  },
  {
    ma: 'th-cum-kim-cuong', ten: 'Cụm kim cương', nhom: 'kim-cuong', rong: 1.4, khongNguoiMau: true,
    ve: (P0) => DAT(P0, (P) => { // một viên lớn đứng sau, hai viên nhỏ nằm nghiêng phía trước
      CUM(P, VIEN_KC, { s: 0.82, y: 0.12, z: -0.14 })
      DAT(P, VIEN_KC, { s: 0.52, rx: 0.82, ry: 0.5, x: -0.2, z: 0.2 })
      DAT(P, VIEN_KC, { s: 0.46, rx: 0.82, ry: -0.6, x: 0.22, z: 0.22 })
      LAP_LANH(P, 0.3, 0.7, 0.0, 0.08)
    }, { s: 0.97 }),
  },
]

// ═════════ HỘP QUÀ — 3 bậc: nhỏ vuông · vừa tròn · lớn có nơ to ═════════
const HOP_QUA = [
  {
    ma: 'th-hop-qua-nho', ten: 'Hộp quà nhỏ', nhom: 'hop-qua', bac: 'thuong', rong: 1.4, khongNguoiMau: true,
    ve: (P) => {
      const H = '#4aa3f0'
      BOX(P, 0.46, 0.34, 0.46, 0, 0.17, 0, H); BOX(P, 0.52, 0.1, 0.52, 0, 0.39, 0, toi(H, 0.15)) // hộp và nắp
      BOX(P, 0.1, 0.445, 0.53, 0, 0.2225, 0, VANG); BOX(P, 0.53, 0.445, 0.1, 0, 0.2225, 0, VANG) // dây chữ thập
      BOX(P, 0.16, 0.08, 0.16, 0, 0.48, 0, VANG_SANG)                 // nút buộc
    },
  },
  {
    ma: 'th-hop-qua-vua', ten: 'Hộp quà vừa', nhom: 'hop-qua', bac: 'hiem', rong: 1.4, khongNguoiMau: true,
    ve: (P) => {
      const H = '#b57bee', N = '#ff8fab'
      CYL(P, 0.3, 0.3, 0.42, 0, 0.21, 0, H, 8); CYL(P, 0.33, 0.33, 0.1, 0, 0.47, 0, toi(H, 0.15), 8) // hộp tròn và nắp
      BOX(P, 0.1, 0.53, 0.67, 0, 0.265, 0, N); BOX(P, 0.67, 0.53, 0.1, 0, 0.265, 0, N)
      for (const s of [1, -1]) HAT(P, 0.11, s * 0.12, 0.6, 0, N, 1.2, 0.9, 0.7) // hai cánh nơ
      HAT(P, 0.07, 0, 0.58, 0, KEM)
    },
  },
  {
    ma: 'th-hop-qua-lon', ten: 'Hộp quà lớn', nhom: 'hop-qua', bac: 'su-thi', rong: 1.4, khongNguoiMau: true,
    ve: (P) => {
      BOX(P, 0.7, 0.36, 0.56, 0, 0.18, 0, DO); BOX(P, 0.76, 0.1, 0.62, 0, 0.41, 0, DO_SAM)
      BOX(P, 0.12, 0.465, 0.63, 0, 0.2325, 0, VANG); BOX(P, 0.77, 0.465, 0.12, 0, 0.2325, 0, VANG)
      for (const s of [1, -1]) DUN(P, [[0, 0], [s * 0.3, 0.18], [s * 0.37, 0.02], [s * 0.28, -0.08]], 0.18, 0, 0.58, 0, VANG_SANG) // hai vòng nơ to
      BOX(P, 0.14, 0.14, 0.22, 0, 0.57, 0, VANG)
      for (const s of [1, -1]) HOPX(P, 0.1, 0.03, 0.3, s * 0.12, 0.48, 0.2, VANG_SANG, 0, 0, s * 0.45) // hai đuôi nơ
    },
  },
]

// ═════════ RƯƠNG — 3 bậc: gỗ nắp vòm · bạc nắp vát · vàng nắp vòm có sừng ═════════
// RƯƠNG = thân + NẮP. NẮP LÀ ĐOẠN RIÊNG: hàm nap(Q) vẽ trong hệ toạ độ có GỐC Ở BẢN LỀ (mép sau, phía trên của thân),
//   z chạy từ 0 (bản lề) tới d (mép trước), y từ 0 đi lên. RUONG đặt đoạn đó vào (0, h, −d / 2) và xoay quanh trục x một góc mo.
// mo = góc mở nắp (rad), 0 = đóng. Muốn rương mở được: gọi ve(P, { mo: 1.2 }), hoặc dựng riêng đoạn nắp thành một lưới rồi xoay quanh trục x tại bản lề.
// Chưa có mặt dưới của nắp và lòng rương; khi làm mở thật thì thêm hai tấm đó.
function RUONG(P, h, d, than, nap, mo = 0) {
  than(P)
  CUM(P, nap, { rx: -mo, y: h, z: -d / 2 }) // ĐOẠN NẮP
}
const GO = '#a9713d', GO_SANG = '#c08a50', SAT = '#5d6179'
const RUONG_3 = [
  {
    ma: 'th-ruong-go', ten: 'Rương gỗ', nhom: 'ruong', bac: 'thuong', rong: 1.4, khongNguoiMau: true,
    ve: (P, o) => RUONG(P, 0.26, 0.38, (Q) => {
      BOX(Q, 0.56, 0.26, 0.38, 0, 0.13, 0, GO)
      for (const s of [1, -1]) BOX(Q, 0.07, 0.265, 0.4, s * 0.17, 0.1325, 0, SAT) // hai đai sắt
      BOX(Q, 0.1, 0.11, 0.04, 0, 0.2, 0.2, VANG)                      // khoá
    }, (Q) => { // NẮP vòm gỗ
      VOM_TRU(Q, 0.19, 0.56, 0, 0, 0.19, GO_SANG, 4, 0.85)
      for (const s of [1, -1]) VOM_TRU(Q, 0.2, 0.07, s * 0.17, 0, 0.19, SAT, 4, 0.85)
    }, (o && o.mo) || 0),
  },
  {
    ma: 'th-ruong-bac', ten: 'Rương bạc', nhom: 'ruong', bac: 'hiem', rong: 1.4, khongNguoiMau: true,
    ve: (P, o) => RUONG(P, 0.36, 0.44, (Q) => {
      for (const s of [1, -1]) BOX(Q, 0.12, 0.06, 0.48, s * 0.22, 0.03, 0, BAC_SAM) // hai chân đế
      BOX(Q, 0.64, 0.3, 0.44, 0, 0.21, 0, '#2f5fc4')
      BOX(Q, 0.68, 0.06, 0.48, 0, 0.33, 0, BAC)                       // đai bạc quanh miệng
      BOX(Q, 0.14, 0.16, 0.05, 0, 0.25, 0.23, BAC)                    // ổ khoá
      HAT(Q, 0.06, 0, 0.25, 0.27, KC)
    }, (Q) => { // NẮP vát bốn mặt
      DUN(Q, [[0, 0], [0.44, 0], [0.34, 0.16], [0.1, 0.16]], 0.64, 0, 0, 0, '#2f5fc4', -Math.PI / 2)
      DUN(Q, [[-0.012, 0], [0.452, 0], [0.346, 0.172], [0.094, 0.172]], 0.13, 0, 0, 0, BAC, -Math.PI / 2) // đai bạc giữa nắp
    }, (o && o.mo) || 0),
  },
  {
    ma: 'th-ruong-vang', ten: 'Rương vàng', nhom: 'ruong', bac: 'su-thi', rong: 1.4, khongNguoiMau: true,
    ve: (P, o) => RUONG(P, 0.37, 0.5, (Q) => {
      for (const s of [1, -1]) BOX(Q, 0.13, 0.05, 0.54, s * 0.25, 0.025, 0, VANG_SAM)
      BOX(Q, 0.72, 0.32, 0.5, 0, 0.21, 0, VANG)
      BOX(Q, 0.5, 0.2, 0.03, 0, 0.2, 0.25, DO_SAM)                    // ô đỏ mặt trước
      HAT(Q, 0.09, 0, 0.3, 0.27, KC, 1, 1.2, 0.7)                     // viên đá khoá
    }, (Q) => { // NẮP vòm vàng, đai đỏ, hai sừng trang trí
      VOM_TRU(Q, 0.25, 0.72, 0, 0, 0.25, VANG, 5, 0.8)
      VOM_TRU(Q, 0.265, 0.16, 0, 0, 0.25, DO_SAM, 5, 0.8)
      for (const s of [1, -1]) GAI(Q, [s * 0.2, 0.15, 0.25], [s * 0.31, 0.33, 0.25], 0.065, VANG_SANG, 4)
      HAT(Q, 0.07, 0, 0.23, 0.25, KC)
    }, (o && o.mo) || 0),
  },
]

// ═════════ CÚP — 3 bậc: đồng không quai · bạc quai mảnh, đế vuông · vàng quai to, đế gỗ ═════════
const CUP = [
  {
    ma: 'th-cup-dong', ten: 'Cúp đồng', nhom: 'cup', bac: 'thuong', rong: 1.4, khongNguoiMau: true,
    ve: (P) => {
      TIEN(P, [[0.2, 0], [0.2, 0.07], [0.06, 0.11], [0.05, 0.24], [0.21, 0.36], [0.27, 0.58], [0.23, 0.58]], 6, 0, 0, 0, DONG, Math.PI / 6)
      TIEN(P, [[0.23, 0.58], [0, 0.46]], 6, 0, 0, 0, DONG_SAM, Math.PI / 6) // lòng cúp
    },
  },
  {
    ma: 'th-cup-bac', ten: 'Cúp bạc', nhom: 'cup', bac: 'hiem', rong: 1.4, khongNguoiMau: true,
    ve: (P) => {
      BOX(P, 0.36, 0.09, 0.36, 0, 0.045, 0, SAT)
      TIEN(P, [[0.15, 0.09], [0.15, 0.13], [0.05, 0.17], [0.05, 0.3], [0.2, 0.4], [0.26, 0.66], [0.22, 0.66]], 6, 0, 0, 0, BAC, Math.PI / 6)
      TIEN(P, [[0.22, 0.66], [0, 0.52]], 6, 0, 0, 0, BAC_SAM, Math.PI / 6)
      for (const s of [1, -1]) { THANH(P, [s * 0.24, 0.62, 0], [s * 0.37, 0.54, 0], 0.05, BAC, 3); THANH(P, [s * 0.37, 0.54, 0], [s * 0.2, 0.42, 0], 0.05, BAC, 3) } // quai mảnh
    },
  },
  {
    ma: 'th-cup-vang', ten: 'Cúp vàng', nhom: 'cup', bac: 'su-thi', rong: 1.4, khongNguoiMau: true,
    ve: (P) => {
      BOX(P, 0.42, 0.1, 0.36, 0, 0.05, 0, '#6b4226'); TAMZ(P, 0.2, 0.05, 0, 0.05, 0.181, VANG) // đế gỗ có biển (không chữ)
      TIEN(P, [[0.17, 0.1], [0.17, 0.15], [0.05, 0.2], [0.05, 0.34], [0.23, 0.46], [0.3, 0.76]], 6, 0, 0, 0, VANG, Math.PI / 6)
      TIEN(P, [[0.3, 0.76], [0, 0.6]], 6, 0, 0, 0, VANG_SAM, Math.PI / 6)
      for (const s of [1, -1]) DUN(P, [[0.27, 0.74], [0.4, 0.62], [0.22, 0.44], [0.22, 0.5], [0.33, 0.62], [0.27, 0.68]].map(([x, y]) => [x * s, y]), 0.07, 0, 0, 0, VANG_SANG) // quai to
    },
  },
]

// ═════════ HUY CHƯƠNG — 3 bậc: đồng tròn · bạc sáu cạnh có thanh treo · vàng tám cánh có sao ═════════
// vẽ nằm (u sang phải, v lên trên → điểm (u, y, −v)) rồi dựng nghiêng; dây đeo chữ V ở phía trên
const DAY_DEO = (Q, col) => { for (const s of [1, -1]) NOI(Q, [[s * 0.04, -0.02], [s * 0.15, -0.02], [s * 0.31, 0.4], [s * 0.2, 0.4]], 0.03, 0, col) }
const HUY_CHUONG = [
  {
    ma: 'th-huy-chuong-dong', ten: 'Huy chương đồng', nhom: 'huy-chuong', bac: 'thuong', rong: 1.4, khongNguoiMau: true,
    ve: (P) => DAT(P, (Q) => {
      DAY_DEO(Q, XANH)
      CYL(Q, 0.25, 0.25, 0.08, 0, 0.04, 0.16, DONG, 8)
      DIA(Q, 0.18, 0, 0.082, 0.16, DONG_SAM, 8)
      HAT(Q, 0.08, 0, 0.085, 0.16, '#f0b27a', 1, 0.5, 1)              // núm giữa
    }, { rx: Math.PI / 2 - 0.35 }),
  },
  {
    ma: 'th-huy-chuong-bac', ten: 'Huy chương bạc', nhom: 'huy-chuong', bac: 'hiem', rong: 1.4, khongNguoiMau: true,
    ve: (P) => DAT(P, (Q) => {
      DAY_DEO(Q, DO)
      BOX(Q, 0.56, 0.05, 0.08, 0, 0.025, -0.4, BAC_SAM)               // thanh treo
      CYL(Q, 0.27, 0.27, 0.08, 0, 0.04, 0.16, BAC, 6)                 // vành sáu cạnh
      COT(Q, 0.19, 0.03, 0, 0.08, 0.16, KEM, 8); DIA(Q, 0.19, 0, 0.11, 0.16, KEM, 8)
      NOI(Q, [[0, -0.05], [0.1, -0.16], [0, -0.27], [-0.1, -0.16]], 0.03, 0.11, BAC_SAM) // hình thoi nổi
    }, { rx: Math.PI / 2 - 0.35, s: 0.95 }),
  },
  {
    ma: 'th-huy-chuong-vang', ten: 'Huy chương vàng', nhom: 'huy-chuong', bac: 'su-thi', rong: 1.4, khongNguoiMau: true,
    ve: (P) => DAT(P, (Q) => {
      DAY_DEO(Q, '#8b5cf6')
      BOX(Q, 0.56, 0.05, 0.08, 0, 0.025, -0.4, VANG_SAM)
      const tam = -0.16, vuong = (r, a0) => [0, 1, 2, 3].map((i) => [r * Math.cos(a0 + i * Math.PI / 2), tam + r * Math.sin(a0 + i * Math.PI / 2)])
      NOI(Q, vuong(0.31, 0), 0.06, 0, VANG); NOI(Q, vuong(0.31, Math.PI / 4), 0.06, 0, VANG) // vành tám cánh
      COT(Q, 0.2, 0.03, 0, 0.06, -tam, VANG_SAM, 8); DIA(Q, 0.2, 0, 0.09, -tam, VANG_SAM, 8)
      NOI(Q, SAO(0.16).map(([u, v]) => [u, v + tam]), 0.03, 0.09, VANG_SANG) // sao nổi
    }, { rx: Math.PI / 2 - 0.35, s: 0.91 }),
  },
]

// ═════════ VẬT LẺ — 8 ═════════
const VE_GIAY = [[-0.37, -0.2], [0.37, -0.2], [0.37, -0.06], [0.31, 0], [0.37, 0.06], [0.37, 0.2], [-0.37, 0.2], [-0.37, 0.06], [-0.31, 0], [-0.37, -0.06]]
const KHAC = [
  {
    ma: 'th-ve', ten: 'Vé', nhom: 'khac', rong: 1.4, khongNguoiMau: true,
    ve: (P) => DAT(P, (Q) => { // hai tấm vé xoè, có khía hai đầu và đường xé
      CUM(Q, (R) => DUN(R, VE_GIAY, 0.05, 0, 0, 0, '#ff7b54'), { rz: -0.3, x: 0.03, y: 0.02, z: -0.06 })
      CUM(Q, (R) => {
        DUN(R, VE_GIAY, 0.05, 0, 0, 0, '#ffc233')
        for (const y of [-0.13, 0, 0.13]) TAMZ(R, 0.025, 0.07, 0.17, y, 0.027, '#a85d00') // đường xé
        DUN(R, [[-0.08, 0.13], [-0.19, -0.06], [0.03, -0.06]], 0.02, 0, 0, 0.035, DO); DUN(R, [[-0.08, -0.13], [0.03, 0.06], [-0.19, 0.06]], 0.02, 0, 0, 0.035, DO) // sao sáu cánh
      }, { rz: 0.25 })
    }, { rx: -0.3, s: 0.93 }),
  },
  {
    ma: 'th-trai-tim', ten: 'Trái tim', nhom: 'khac', rong: 1.4, khongNguoiMau: true,
    ve: (P) => DAT(P, (Q) => {
      DUN(Q, TIM(0.74), 0.28, 0, 0, 0, '#ff3d5e')
      DUN(Q, TIM(0.46), 0.06, 0, 0.03, 0.15, '#ff8fa3')               // mặt nổi sáng
      HAT(Q, 0.07, -0.13, 0.17, 0.19, KEM, 1.3, 0.7, 0.4)             // vệt sáng
    }, { rx: -0.2 }),
  },
  {
    ma: 'th-ngoi-sao', ten: 'Ngôi sao', nhom: 'khac', rong: 1.4, khongNguoiMau: true,
    ve: (P) => DAT(P, (Q) => {
      DUN(Q, SAO(0.4), 0.22, 0, 0, 0, VANG)
      DUN(Q, SAO(0.24), 0.05, 0, 0, 0.125, VANG_SANG)
    }, { rx: -0.2 }),
  },
  {
    ma: 'th-chia-khoa', ten: 'Chìa khoá', nhom: 'khac', rong: 1.4, khongNguoiMau: true,
    ve: (P) => DAT(P, (Q) => { // chìa vàng nằm chéo, đầu vòng có viên đá đỏ
      VONG(Q, 0.15, 0.055, 0, 0.62, 0, VANG, 8)
      BOX(Q, 0.09, 0.46, 0.09, 0, 0.23, 0, VANG)
      BOX(Q, 0.16, 0.07, 0.08, 0.1, 0.045, 0, VANG); BOX(Q, 0.12, 0.07, 0.08, 0.08, 0.17, 0, VANG) // hai răng
      BOX(Q, 0.16, 0.05, 0.13, 0, 0.44, 0, VANG_SAM)                  // vòng cổ
      HAT(Q, 0.07, 0, 0.62, 0, DO)
    }, { rz: -0.5, rx: -0.15, s: 0.96 }),
  },
  {
    ma: 'th-phong-thu', ten: 'Phong thư', nhom: 'khac', rong: 1.4, khongNguoiMau: true,
    ve: (P) => DAT(P, (Q) => { // phong bì kem, nắp tam giác, dấu niêm hình tim
      BOX(Q, 0.74, 0.5, 0.07, 0, 0.25, 0, KEM)
      DUN(Q, [[-0.37, 0.5], [0.37, 0.5], [0, 0.2]], 0.02, 0, 0, 0.04, '#f1dcae')
      for (const s of [1, -1]) TAMZ(Q, 0.4, 0.02, s * 0.2, 0.11, 0.036, '#dcc590', s * 0.52) // hai nếp gấp dưới
      DUN(Q, TIM(0.17), 0.03, 0, 0.21, 0.055, DO)
    }, { rx: -0.35, ry: 0.2 }),
  },
  {
    ma: 'th-trung-ap-thu', ten: 'Trứng ấp thú', nhom: 'khac', rong: 1.4, khongNguoiMau: true,
    ve: (P) => { // trứng xanh ngọc có dải vàng và chấm hồng, nằm trong ổ rơm
      const X = '#7fe0d0'
      COT(P, 0.3, 0.12, 0, 0, 0, '#c9a05a', 8, 0.36); DIA(P, 0.36, 0, 0.12, 0, '#e8c57c', 8)
      TIEN(P, [[0, 0.06], [0.2, 0.1], [0.27, 0.26]], 8, 0, 0, 0, X, Math.PI / 8)
      TIEN(P, [[0.27, 0.26], [0.28, 0.37]], 8, 0, 0, 0, VANG, Math.PI / 8)
      TIEN(P, [[0.28, 0.37], [0.22, 0.58], [0.1, 0.72], [0, 0.76]], 8, 0, 0, 0, X, Math.PI / 8)
      HAT(P, 0.06, 0.1, 0.52, 0.2, '#ff8fab'); HAT(P, 0.05, -0.12, 0.6, 0.12, '#ff8fab')
    },
  },
  {
    ma: 'th-binh-nang-luong', ten: 'Bình năng lượng', nhom: 'khac', rong: 1.4, khongNguoiMau: true,
    ve: (P) => { // bình thuỷ tinh bầu, nước xanh chanh, nút gỗ, dấu tia sét
      TIEN(P, [[0, 0], [0.22, 0], [0.3, 0.12], [0.3, 0.3]], 6, 0, 0, 0, '#a6ec3c', Math.PI / 6)
      TIEN(P, [[0.3, 0.3], [0.12, 0.48], [0.11, 0.6]], 6, 0, 0, 0, '#dff6ff', Math.PI / 6)
      COT(P, 0.15, 0.05, 0, 0.6, 0, '#bfe9f7', 6)                     // vành miệng
      CYL(P, 0.1, 0.11, 0.13, 0, 0.705, 0, '#b9824a', 6)              // nút gỗ
      DUN(P, [[0.04, 0.3], [-0.09, 0.13], [-0.01, 0.13], [-0.05, 0.02], [0.09, 0.18], [0.01, 0.18]], 0.04, 0, 0, 0.265, '#fff06a') // tia sét trước bình
      HAT(P, 0.045, 0.17, 0.4, 0.14, KEM)                             // bọt
    },
  },
  {
    ma: 'th-tia-set', ten: 'Tia sét', nhom: 'khac', rong: 1.4, khongNguoiMau: true,
    ve: (P) => DAT(P, (Q) => {
      const S = [[0.1, 0.4], [-0.26, -0.04], [-0.04, -0.04], [-0.16, -0.4], [0.26, 0.08], [0.04, 0.08], [0.2, 0.4]]
      DUN(Q, S, 0.2, 0, 0, 0, '#ffb300')
      DUN(Q, S.map(([x, y]) => [x * 0.66 + 0.005, y * 0.72]), 0.05, 0, 0, 0.115, '#fff06a') // lõi sáng
      LAP_LANH(Q, -0.27, 0.27, 0.05, 0.08, '#bff3ff')
    }, { rx: -0.15, s: 0.96 }),
  },
]

export const DANH_MUC = [...XU, ...KIM_CUONG, ...HOP_QUA, ...RUONG_3, ...CUP, ...HUY_CHUONG, ...KHAC]
