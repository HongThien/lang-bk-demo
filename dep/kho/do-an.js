// KHO HÌNH LÀNG BK — ĐỒ ĂN VÀ NÔNG SẢN. Luật chung: PHONG-CACH.md cùng thư mục.
// Mỗi món dùng ở BA chỗ: bày trên bàn / quầy hàng, cầm trên tay nhân vật, ảnh nhỏ trong túi đồ.
// CỠ: mỗi món nằm gọn trong hộp 0,6 × 0,6 × 0,6; đáy ở y = 0, tâm đáy ở gốc, mặt trước hướng +z.
// MÀU: cố định theo món (không nhuộm). Riêng bát / đĩa / cốc / giấy gói / nắp nhận `o.mau`; không truyền thì dùng màu mặc định.
// XUẤT: DANH_MUC (60 món `an-…` + 2 mục ghép `nhom: 'ghep'`), NGAN_SACH = 100 tam giác một món.
// CẦN THÊM Ở LÕI: (1) cầu trơn ít mặt, cắt được theo vĩ tuyến (quả, nửa quả, vỏ dừa) — CAU dưới đây · (2) hạt 8 mặt có xoay (lá, rau, lát mỏng) — LA
//   · (3) ống thon nối hai điểm, hai đầu hai bán kính — ONG · (4) đĩa dựng đứng nhìn từ +z — MAT · (5) hình tiện tròn xoay giữ pháp tuyến trơn — TIEN
//   · (6) dựng một cụm rồi xoay / dời cả cụm — XOAY · (7) nắp tròn khớp đỉnh với trụ 5, 6 cạnh — NAP · (8) tô hai màu xen kẽ theo từng tam giác (múi bí, hàng hạt ngô, lưng bụng cá) — TO2 · (9) bọc hàm vẽ để đáy món chạm đúng y = 0 — CHAM_DAT.
import * as THREE from 'three'
import { BOX, GABLE, THEM, HOPX, THANH, GAI, COT, TRUN, NON, VOM, DIA, TAM, DUN, toi, nhat, datMon } from './loi.js'

export const NGAN_SACH = 100

// ── hàm dựng tạm (chờ đưa vào lõi) ──
const PI = Math.PI
// cầu trơn w múi × h tầng, cắt từ góc cực t0 đến t1 (0 = đỉnh, π = đáy). Tam giác: 2·w·h, mỗi đầu chạm cực thì bớt w.
const CAU = (P, r, x, y, z, col, sx = 1, sy = 1, sz = 1, w = 6, h = 3, t0 = 0, t1 = PI) => { const g = new THREE.SphereGeometry(r, w, h, 0, PI * 2, t0, t1 - t0); g.scale(sx, sy, sz); g.translate(x, y, z); THEM(P, g, col) }
// hạt 8 mặt co giãn rồi xoay (x → z → trục đứng): lá, rau, lát mỏng — 8 tam giác
const LA = (P, r, x, y, z, col, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0, ry = 0) => { const g = new THREE.OctahedronGeometry(r, 0); g.scale(sx, sy, sz); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col) }
// ống thon nối a → b, bán kính ra ở a và rb ở b; kin = true thì có hai nắp (4 × seg), không thì hở (2 × seg)
const _u = new THREE.Vector3(), _v = new THREE.Vector3(), _k = new THREE.Quaternion(), _OY = new THREE.Vector3(0, 1, 0)
const ONG = (P, a, b, ra, rb, col, seg = 5, kin = false) => {
  _u.set(a[0], a[1], a[2]); _v.set(b[0], b[1], b[2]); const L = _u.distanceTo(_v)
  const g = new THREE.CylinderGeometry(rb, ra, L, seg, 1, !kin); _k.setFromUnitVectors(_OY, _v.sub(_u).normalize()); g.applyQuaternion(_k)
  g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); THEM(P, g, col)
}
// đĩa dựng đứng, mặt nhìn về +z (xoay ry quanh trục đứng) — seg tam giác
const MAT = (P, r, x, y, z, col, seg = 8, ry = 0) => { const g = new THREE.CircleGeometry(r, seg); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col) }
// nắp tròn nằm ngang, đỉnh khớp với đỉnh của trụ COT / CYL cùng số cạnh (DIA lệch nửa cạnh khi số cạnh là 5, 6) — seg tam giác
const NAP = (P, r, x, y, z, col, seg = 6) => { const g = new THREE.CircleGeometry(r, seg); g.rotateX(-PI / 2); g.rotateY(-PI / 2); g.translate(x, y, z); THEM(P, g, col) }
// hình tiện: pts = [[bán kính, cao], …] từ dưới lên; 2 × seg × (số điểm − 1) tam giác
const TIEN = (P, pts, x, y0, z, col, seg = 8) => { const g = new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), seg); g.translate(x, y0, z); THEM(P, g, col) }
// hình của three tô HAI màu theo từng tam giác: laHai(tâm x, y, z, số thứ tự tam giác) trả true thì tam giác đó tô màu c2
const TO2 = (P, g, c1, c2, laHai) => {
  THEM(P, g, c1); const q = P[P.length - 1], p = q.attributes.position, c = q.attributes.color, m = new THREE.Color(c2)
  for (let i = 0; i < p.count; i += 3) if (laHai((p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3, i / 3)) for (let k = 0; k < 3; k++) c.setXYZ(i + k, m.r, m.g, m.b)
}
// dựng một cụm ở gốc rồi xoay (x → z → trục đứng) và dời cả cụm
const XOAY = (P, ve, rx = 0, rz = 0, ry = 0, x = 0, y = 0, z = 0) => { const Q = []; ve(Q); for (const g of Q) { if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); P.push(g) } }
// bọc hàm vẽ: dựng xong thì dời cả món cho đáy chạm đúng y = 0 (quả tròn, món nằm nghiêng dễ hở hoặc lún vài mm)
const CHAM_DAT = (ve) => (P, o) => {
  const n = P.length; ve(P, o); let m = Infinity
  for (let i = n; i < P.length; i++) { P[i].computeBoundingBox(); m = Math.min(m, P[i].boundingBox.min.y) }
  if (m && m !== Infinity) for (let i = n; i < P.length; i++) P[i].translate(0, -m, 0)
}

// ── màu ──
const SU = '#fff8e8', SU_XANH = '#bfe3df', SU_HONG = '#f6c9cf', THUY = '#e3f4fb'
const LA_X = '#5fb869', LA_D = '#3f8f4f', LA_N = '#a5d977'
const DO = '#e5484d', CAM = '#ff9a2e', VANG = '#f5c542', HONG = '#ff9bb0'
const NAU = '#9a5a2e', NAU_D = '#5c3a26', VO_BANH = '#e0a04a', GO = '#c98b5e', KL = '#c9ccd6', DEN = '#3a2e2a'
const COM = '#fffaf0', HOI = '#f2f7fc'

// ── đồ đựng dùng chung ──
// bát: thành loe + vành + mặt nước (32 tam giác với seg 8)
const BAT = (P, r, h, x, y0, z, mauBat, mauRuot, seg = 8, day = 0.5) => {
  COT(P, r * day, h, x, y0, z, mauBat, seg, r); DIA(P, r, x, y0 + h, z, mauBat, seg); DIA(P, r * 0.84, x, y0 + h + 0.007, z, mauRuot, seg)
}
// đĩa: 24 tam giác với seg 8; mặt đĩa ở y = h
const DIA_AN = (P, r, x, z, mau, seg = 8, h = 0.03) => { COT(P, r * 0.62, h, x, 0, z, mau, seg, r); DIA(P, r, x, h, z, mau, seg) }
// cốc: thành + vành + mặt nước (32 tam giác với seg 8); thành mang màu nước, vành màu thuỷ tinh
const COC = (P, rD, rM, h, x, z, mauThanh, mauVanh, mauNuoc, seg = 8) => {
  COT(P, rD, h, x, 0, z, mauThanh, seg, rM); DIA(P, rM, x, h, z, mauVanh, seg); DIA(P, rM * 0.84, x, h + 0.007, z, mauNuoc, seg)
}
// hơi nóng: hai cụm nhỏ bốc lên (16 tam giác)
const KHOI = (P, x, y, z, k = 1) => { CAU(P, 0.044 * k, x, y, z, HOI, 1, 0.9, 1, 4, 2); CAU(P, 0.03 * k, x + 0.055 * k, y + 0.085 * k, z - 0.02, HOI, 1, 0.9, 1, 4, 2) }
// nửa hình tròn (mép thẳng nằm trên trục x) cho DUN
const NUA = (r) => [[-r, 0], [r, 0], [r * 0.707, r * 0.707], [0, r], [-r * 0.707, r * 0.707]]

const CO = { rong: 1.2, khongNguoiMau: true }

export const DANH_MUC = [
  // ════════ MÓN VIỆT (16) ════════
  { ma: 'an-pho', ten: 'Phở', nhom: 'mon-viet', ...CO,
    ve: (P, o) => {
      BAT(P, 0.22, 0.14, 0, 0, 0, o.mau || SU, '#e6b566')
      VOM(P, 0.11, -0.03, 0.147, 0, '#fff3d6', 6, 0.4)                                  // bánh phở
      HOPX(P, 0.11, 0.02, 0.07, 0.08, 0.17, 0.05, '#a8563c', 0, 0.25, 0.5)               // thịt bò
      LA(P, 0.035, -0.07, 0.19, -0.03, LA_X, 1.2, 0.45, 1)                              // hành
      THANH(P, [-0.05, 0.158, -0.06], [0.285, 0.172, -0.2], 0.018, GO)                    // đôi đũa gác miệng bát
      THANH(P, [-0.03, 0.158, -0.02], [0.285, 0.172, -0.13], 0.018, GO)
    } },
  { ma: 'an-banh-mi', ten: 'Bánh mì', nhom: 'mon-viet', ...CO,
    ve: (P, o) => {
      CAU(P, 0.105, 0.03, 0.07, 0, toi(VO_BANH, 0.12), 2.5, 0.66, 1)                     // nửa dưới
      XOAY(P, (Q) => CAU(Q, 0.105, 0, 0, 0, VO_BANH, 2.5, 0.7, 1), -0.22, 0, 0, 0.03, 0.185, -0.012) // nửa trên hé mở ra trước
      HOPX(P, 0.42, 0.03, 0.2, 0.03, 0.128, 0.02, LA_X, 0.08)                            // xà lách
      HOPX(P, 0.36, 0.028, 0.17, 0.03, 0.15, 0.03, HONG, 0.08)                           // chả
      LA(P, 0.03, -0.05, 0.166, 0.11, DO, 1.5, 0.6, 0.8)                                // ớt
      LA(P, 0.03, 0.13, 0.166, 0.11, CAM, 1.5, 0.6, 0.8)                                // cà rốt muối
      TRUN(P, 0.125, 0.16, -0.17, 0.125, 0, o.mau || '#f3d9bb', 6, 'x', true)            // giấy gói một đầu
    } },
  { ma: 'an-bun-cha', ten: 'Bún chả', nhom: 'mon-viet', ...CO,
    ve: (P, o) => {
      BAT(P, 0.15, 0.1, -0.13, 0, 0.1, o.mau || SU, '#c9853a')                           // bát nước chấm
      LA(P, 0.045, -0.17, 0.118, 0.07, '#7a4a2a', 1, 0.5, 1)                            // chả viên
      LA(P, 0.045, -0.08, 0.118, 0.13, '#8a5530', 1, 0.5, 1)
      LA(P, 0.03, -0.14, 0.116, 0.17, CAM, 1, 0.4, 1)                                   // cà rốt
      DIA(P, 0.17, 0.12, 0.012, -0.1, LA_D)                                             // lá lót
      VOM(P, 0.125, 0.12, 0.012, -0.1, COM, 6, 0.6)                                     // bún
      LA(P, 0.045, 0.21, 0.06, 0.0, LA_X, 1.3, 0.5, 0.9, 0, 0, 0.5)                     // rau sống
      LA(P, 0.04, 0.02, 0.05, -0.2, LA_N, 1.3, 0.5, 0.9, 0, 0, -0.6)
    } },
  { ma: 'an-xoi-gac', ten: 'Xôi gấc', nhom: 'mon-viet', ...CO,
    ve: (P, o) => {
      DIA_AN(P, 0.24, 0, 0, o.mau || SU)
      TAM(P, 0.3, 0.3, 0, 0.037, 0, LA_D, PI / 4)                                       // lá chuối
      VOM(P, 0.16, 0, 0.038, 0, '#ea4f2c', 8, 0.75)                                     // xôi
      LA(P, 0.03, 0, 0.158, 0, '#fff3d6', 1, 0.5, 1)                                    // đậu xanh, dừa nạo
      LA(P, 0.026, -0.07, 0.13, 0.05, '#fff3d6', 1, 0.5, 1)
      LA(P, 0.026, 0.07, 0.125, -0.05, '#fff3d6', 1, 0.5, 1)
      KHOI(P, 0.05, 0.27, -0.02)
    } },
  { ma: 'an-com-tam', ten: 'Cơm tấm', nhom: 'mon-viet', ...CO,
    ve: (P, o) => {
      DIA_AN(P, 0.27, 0, 0, o.mau || SU_XANH)
      VOM(P, 0.12, -0.09, 0.03, -0.07, COM, 6, 0.8)                                     // cơm
      HOPX(P, 0.2, 0.035, 0.13, 0.09, 0.052, 0.07, NAU, 0, 0, -0.5)                      // sườn nướng
      HOPX(P, 0.15, 0.012, 0.025, 0.09, 0.074, 0.07, NAU_D, 0, 0, -0.5)                  // vệt nướng
      DIA(P, 0.07, 0.1, 0.037, -0.14, COM, 6)                                           // trứng ốp
      LA(P, 0.03, 0.1, 0.046, -0.14, VANG, 1, 0.5, 1)
      DIA(P, 0.042, -0.15, 0.037, 0.12, LA_X, 6)                                        // dưa chuột
      DIA(P, 0.042, -0.07, 0.04, 0.17, LA_X, 6)
      DIA(P, 0.042, -0.21, 0.038, 0.04, DO, 6)                                          // cà chua
    } },
  { ma: 'an-banh-cuon', ten: 'Bánh cuốn', nhom: 'mon-viet', ...CO,
    ve: (P, o) => {
      DIA_AN(P, 0.26, 0, 0, o.mau || SU_XANH)
      for (let i = 0; i < 3; i++) HOPX(P, 0.3, 0.04, 0.075, -0.01, 0.052, -0.11 + i * 0.085, '#f7f1e3', 0, 0, 0.1 * (i - 1))
      LA(P, 0.024, -0.07, 0.08, -0.1, NAU, 1.2, 0.5, 1)                                 // hành phi
      LA(P, 0.024, 0.05, 0.08, -0.02, NAU, 1.2, 0.5, 1)
      HOPX(P, 0.13, 0.03, 0.05, 0.06, 0.047, 0.17, '#eab79c', 0, 0, 0.3)                 // chả lụa
      LA(P, 0.04, -0.13, 0.048, 0.16, LA_X, 1.3, 0.4, 0.8, 0, 0, 0.6)                   // rau thơm
    } },
  { ma: 'an-goi-cuon', ten: 'Gỏi cuốn', nhom: 'mon-viet', ...CO,
    ve: (P, o) => {
      DIA(P, 0.28, 0, 0.005, 0, o.mau || SU_XANH)
      for (const [z, lech] of [[-0.075, -0.02], [0.075, 0.02]]) {
        TRUN(P, 0.058, 0.36, lech - 0.02, 0.063, z, '#f4eddc', 5, 'x')                   // bánh tráng cuốn
        HOPX(P, 0.11, 0.02, 0.055, lech - 0.07, 0.116, z, '#ff9a76')                    // tôm hiện qua lớp bánh
        THANH(P, [lech + 0.13, 0.063, z], [lech + 0.26, 0.098, z + 0.02], 0.022, LA_X)   // cọng hẹ thò ra
      }
    } },
  { ma: 'an-nem-ran', ten: 'Nem rán', nhom: 'mon-viet', ...CO,
    ve: (P, o) => {
      DIA_AN(P, 0.26, 0, 0, o.mau || SU)
      TRUN(P, 0.056, 0.3, -0.01, 0.086, -0.06, '#d9902f', 5, 'x')
      TRUN(P, 0.056, 0.3, 0.02, 0.086, 0.06, '#e0a04a', 5, 'x')
      TRUN(P, 0.056, 0.28, 0, 0.178, 0, '#cf8526', 5, 'x')                              // cuốn chồng lên trên
      LA(P, 0.06, -0.13, 0.045, 0.18, LA_X, 1.3, 0.3, 0.8, 0, 0, 0.5)                   // xà lách
      LA(P, 0.026, 0.15, 0.05, 0.17, DO, 1.7, 0.6, 0.6, 0, 0, -0.4)                     // ớt
    } },
  { ma: 'an-banh-xeo', ten: 'Bánh xèo', nhom: 'mon-viet', ...CO,
    ve: (P, o) => {
      DIA_AN(P, 0.27, 0, 0, o.mau || SU_XANH)
      DUN(P, NUA(0.22), 0.02, 0, 0.042, 0.08, '#eab52c', 0, true)                        // nửa vỏ dưới
      XOAY(P, (Q) => DUN(Q, NUA(0.22), 0.022, 0, 0, 0, '#f6c840', 0, true), -0.3, 0, 0, 0, 0.125, 0.08) // nửa vỏ trên, mép trước hé lên
      THANH(P, [-0.11, 0.07, 0.07], [-0.15, 0.05, 0.19], 0.02, SU)                      // giá đỗ
      THANH(P, [-0.04, 0.07, 0.07], [-0.05, 0.05, 0.2], 0.02, SU)
      LA(P, 0.04, 0.05, 0.08, 0.1, '#ff9a76', 1.4, 0.7, 0.9)                            // tôm
      LA(P, 0.05, 0.15, 0.07, 0.11, LA_X, 1.3, 0.5, 0.9, 0, 0, 0.4)                     // rau
    } },
  { ma: 'an-chao', ten: 'Cháo', nhom: 'mon-viet', ...CO,
    ve: (P, o) => {
      BAT(P, 0.21, 0.15, 0, 0, 0, o.mau || '#9fd0ea', COM)
      LA(P, 0.03, -0.07, 0.165, 0.05, LA_X, 1.2, 0.4, 1)                                // hành
      LA(P, 0.026, 0.04, 0.165, -0.08, LA_X, 1.2, 0.4, 1)
      HOPX(P, 0.075, 0.03, 0.04, -0.03, 0.17, -0.03, '#d9902f', 0, 0, 0.5)               // quẩy
      THANH(P, [0.06, 0.16, 0.04], [0.27, 0.3, 0.13], 0.03, KL)                         // thìa
      KHOI(P, -0.05, 0.3, -0.03)
    } },
  { ma: 'an-banh-chung', ten: 'Bánh chưng', nhom: 'mon-viet', ...CO,
    ve: (P, o) => {
      DIA_AN(P, 0.29, 0, 0, o.mau || SU)
      BOX(P, 0.36, 0.13, 0.36, 0, 0.095, 0, '#4f8f4a')
      for (const s of [-0.07, 0.07]) { BOX(P, 0.024, 0.137, 0.368, s, 0.095, 0, '#ecdfa6'); BOX(P, 0.368, 0.137, 0.024, 0, 0.095, s, '#ecdfa6') } // lạt buộc
    } },
  { ma: 'an-banh-bao', ten: 'Bánh bao', nhom: 'mon-viet', ...CO,
    ve: (P, o) => {
      COT(P, 0.25, 0.08, 0, 0, 0, o.mau || '#d8b46a', 8); DIA(P, 0.25, 0, 0.08, 0, '#efd9a0')   // lồng hấp tre
      CAU(P, 0.2, 0, 0.196, 0, COM, 1, 0.72, 1, 6, 3, 0, PI * 0.8)                      // bánh
      NON(P, 0.075, 0.05, 0, 0.322, 0, '#f1e6cf', 6)                                    // chóp xoắn
      LA(P, 0.028, 0, 0.375, 0, '#f1e6cf')
      KHOI(P, 0.13, 0.42, 0.02)
    } },
  { ma: 'an-che-ba-mau', ten: 'Chè ba màu', nhom: 'mon-viet', ...CO,
    ve: (P) => {
      COT(P, 0.1, 0.11, 0, 0, 0, '#b3423a', 8, 0.115)                                   // đậu đỏ
      COT(P, 0.115, 0.11, 0, 0.11, 0, '#f6d04d', 8, 0.13)                               // đậu xanh
      COT(P, 0.13, 0.11, 0, 0.22, 0, '#7ccf8a', 8, 0.145)                               // thạch lá dứa
      DIA(P, 0.145, 0, 0.33, 0, THUY)                                                   // miệng cốc
      VOM(P, 0.12, 0, 0.333, 0, COM, 6, 0.6)                                            // nước cốt dừa, đá bào
      THANH(P, [0.03, 0.35, 0], [0.2, 0.57, -0.06], 0.028, KL)                          // thìa
    } },
  { ma: 'an-banh-troi', ten: 'Bánh trôi', nhom: 'mon-viet', ...CO,
    ve: (P, o) => {
      DIA_AN(P, 0.25, 0, 0, o.mau || SU_HONG)
      for (const [x, z] of [[-0.1, 0.07], [0.1, 0.07], [0, -0.1]]) { VOM(P, 0.095, x, 0.03, z, COM, 5, 0.85); LA(P, 0.02, x, 0.113, z, DEN, 1, 0.5, 1) } // viên bánh + vừng
    } },
  { ma: 'an-ngo-nuong', ten: 'Ngô nướng', nhom: 'mon-viet', ...CO,
    ve: CHAM_DAT((P) => {
      TRUN(P, 0.085, 0.36, 0.07, 0.085, 0, '#f0b93a', 6, 'x', false, 0.05)              // bắp ngô, đầu nhỏ ở +x
      HOPX(P, 0.07, 0.02, 0.05, 0.0, 0.166, 0, '#7a4a2a', 0, -0.1)                       // vệt cháy
      HOPX(P, 0.06, 0.02, 0.04, 0.14, 0.146, 0.02, '#7a4a2a', 0, -0.1)
      HOPX(P, 0.05, 0.02, 0.05, 0.07, 0.125, 0.066, NAU_D, 0.9)
      THANH(P, [-0.1, 0.085, 0], [-0.3, 0.085, 0], 0.03, GO)                            // que cầm
      GAI(P, [-0.09, 0.1, 0.03], [-0.23, 0.21, 0.11], 0.04, '#d8c48a', 4)                // bẹ khô
      GAI(P, [-0.09, 0.1, -0.03], [-0.23, 0.2, -0.11], 0.04, '#cdb673', 4)
      CAU(P, 0.04, 0.1, 0.28, 0, HOI, 1, 0.9, 1, 4, 2)                                     // hơi nóng
    }) },
  { ma: 'an-khoai-nuong', ten: 'Khoai nướng', nhom: 'mon-viet', ...CO,
    ve: (P) => {
      const nua = (rz, ry, x, z) => XOAY(P, (Q) => { // một nửa củ bẻ đôi: vỏ thuôn + ruột vàng phồng ra ở mặt bẻ
        CAU(Q, 0.09, 0, 0, 0, '#7a4a5a', 1, 2.4, 1, 6, 2, 0, PI / 2); CAU(Q, 0.078, 0, 0, 0, '#f6a821', 1, 0.5, 1, 6, 2, PI / 2, PI)
      }, 0, rz, ry, x, 0.09, z)
      nua(PI / 2, 0.5, -0.05, 0.07); nua(-PI / 2, -0.45, 0.07, 0.05)
      TAM(P, 0.5, 0.36, 0, 0.006, 0, '#f3d9bb', 0.2)                                    // giấy lót
      KHOI(P, 0.01, 0.25, 0.08)
    } },
  // ════════ ĐỒ UỐNG (8) ════════
  { ma: 'an-tra-sua', ten: 'Trà sữa trân châu', nhom: 'do-uong', ...CO,
    ve: (P, o) => {
      COT(P, 0.085, 0.36, 0, 0, 0, '#d9a877', 8, 0.125)                                 // cốc trà sữa
      for (const [x, y, z] of [[-0.045, 0.04, 0.078], [0.04, 0.075, 0.084], [0.092, 0.035, 0.02], [-0.094, 0.07, 0.01]]) LA(P, 0.03, x, y, z, '#2e1c1a') // trân châu
      DIA(P, 0.133, 0, 0.36, 0, THUY); VOM(P, 0.12, 0, 0.36, 0, THUY, 8, 0.5)             // nắp vòm
      THANH(P, [0.01, 0.3, 0], [0.078, 0.58, -0.03], 0.04, o.mau || HONG)                 // ống hút to
    } },
  { ma: 'an-nuoc-mia', ten: 'Nước mía', nhom: 'do-uong', ...CO,
    ve: (P, o) => {
      COC(P, 0.09, 0.115, 0.3, -0.07, 0.03, '#cfe07a', THUY, '#dbe98f')
      HOPX(P, 0.06, 0.05, 0.06, -0.09, 0.31, 0.02, '#f3fbff', 0.3, 0.2, 0.4)              // viên đá
      THANH(P, [-0.04, 0.2, 0.03], [0.03, 0.5, -0.03], 0.028, o.mau || DO)              // ống hút
      COT(P, 0.04, 0.46, 0.2, 0, -0.06, '#b7c95a', 5); NAP(P, 0.04, 0.2, 0.46, -0.06, '#eef2b0', 5) // khúc mía dựng cạnh
      COT(P, 0.047, 0.022, 0.2, 0.14, -0.06, '#7d8f3a', 5); COT(P, 0.047, 0.022, 0.2, 0.3, -0.06, '#7d8f3a', 5) // đốt mía
    } },
  { ma: 'an-nuoc-dua', ten: 'Nước dừa', nhom: 'do-uong', ...CO,
    ve: (P, o) => {
      CAU(P, 0.2, 0, 0.19, 0, '#6cc27a', 1, 1, 1, 8, 3, 0.5, PI - 0.35)                 // quả dừa xanh vạt đầu
      DIA(P, 0.096, 0, 0.3655, 0, COM); DIA(P, 0.07, 0, 0.372, 0, '#c9ece3')             // cùi dừa, nước dừa
      THANH(P, [0.01, 0.3, 0], [0.1, 0.58, -0.04], 0.03, o.mau || DO)                   // ống hút
      LA(P, 0.045, -0.07, 0.385, 0.05, HONG, 1, 0.45, 1); LA(P, 0.02, -0.07, 0.4, 0.05, VANG) // bông hoa cài
    } },
  { ma: 'an-sinh-to', ten: 'Sinh tố', nhom: 'do-uong', ...CO,
    ve: (P, o) => {
      COT(P, 0.075, 0.34, 0, 0, 0, '#ff8fab', 8, 0.12); DIA(P, 0.12, 0, 0.34, 0, THUY)     // cốc cao loe
      VOM(P, 0.1, 0, 0.345, 0, COM, 6, 0.7)                                             // kem tươi
      CAU(P, 0.035, 0.01, 0.435, 0, DO, 1, 1, 1, 4, 2)                                   // quả anh đào
      THANH(P, [-0.03, 0.3, 0.02], [-0.13, 0.58, 0.05], 0.028, o.mau || '#6fb7e9')      // ống hút
      TRUN(P, 0.06, 0.016, 0.115, 0.36, 0.02, VANG, 6, 'z')                              // lát quả gài miệng cốc
      LA(P, 0.035, 0.07, 0.38, -0.05, LA_X, 1.3, 0.4, 0.8, 0, 0.5, 0.4)                 // lá bạc hà
    } },
  { ma: 'an-nuoc-cam', ten: 'Nước cam', nhom: 'do-uong', ...CO,
    ve: (P, o) => {
      COC(P, 0.1, 0.12, 0.24, -0.07, -0.02, '#ffa62b', THUY, '#ffb84a')
      TRUN(P, 0.065, 0.016, 0.05, 0.26, -0.02, CAM, 6, 'z')                              // lát cam gài miệng cốc
      THANH(P, [-0.09, 0.15, -0.02], [-0.16, 0.46, -0.06], 0.026, o.mau || LA_X)        // ống hút
      XOAY(P, (Q) => { CAU(Q, 0.1, 0, 0, 0, CAM, 1, 1, 1, 6, 2, PI / 2, PI); DIA(Q, 0.1, 0, 0, 0, '#ffe2a8', 6); DIA(Q, 0.082, 0, 0.005, 0, '#ffb84a', 6) }, 0.7, 0, 0, 0.17, 0.1, 0.14) // nửa quả cam
    } },
  { ma: 'an-sua-hop', ten: 'Sữa hộp', nhom: 'do-uong', ...CO,
    ve: (P, o) => {
      const mau = o.mau || '#6fb7e9'
      BOX(P, 0.22, 0.34, 0.22, 0, 0.17, 0, SU); BOX(P, 0.227, 0.1, 0.227, 0, 0.08, 0, mau)  // thân hộp, dải màu
      XOAY(P, (Q) => GABLE(Q, 0.22, 0.1, 0.22, 0, 0, 0, SU), 0, 0, PI / 2, 0, 0.34, 0)     // nóc gập
      BOX(P, 0.22, 0.05, 0.03, 0, 0.455, 0, mau)                                         // gờ dán
      MAT(P, 0.042, -0.045, 0.255, 0.112, DEN, 5); MAT(P, 0.03, 0.05, 0.2, 0.112, DEN, 5)  // đốm bò sữa
      THANH(P, [0.06, 0.38, 0.06], [0.135, 0.585, 0.08], 0.026, DO)                        // ống hút
    } },
  { ma: 'an-tra-da', ten: 'Trà đá', nhom: 'do-uong', ...CO,
    ve: (P, o) => {
      DIA(P, 0.2, 0, 0.01, 0, o.mau || SU)                                              // đĩa lót
      COC(P, 0.105, 0.115, 0.34, 0, 0, '#c98a3c', THUY, '#d99a4a')                       // cốc thuỷ tinh cao, thẳng
      HOPX(P, 0.075, 0.065, 0.075, -0.04, 0.355, 0.03, '#f3fbff', 0.3, 0.2, 0.3)          // đá viên đầy miệng cốc
      HOPX(P, 0.075, 0.065, 0.075, 0.05, 0.35, -0.03, '#e3f4fb', 0.2, -0.3, 0.9)
      HOPX(P, 0.07, 0.06, 0.07, 0.0, 0.41, 0.0, '#f3fbff', 0.5, 0.4, 0.2)
    } },
  { ma: 'an-ca-cao-nong', ten: 'Ca cao nóng', nhom: 'do-uong', ...CO,
    ve: (P, o) => {
      const mau = o.mau || DO
      COT(P, 0.13, 0.22, -0.03, 0, 0, mau, 8, 0.14); DIA(P, 0.14, -0.03, 0.22, 0, mau); DIA(P, 0.118, -0.03, 0.227, 0, '#6b4226') // cốc sứ
      THANH(P, [0.1, 0.175, 0], [0.22, 0.115, 0], 0.036, mau); THANH(P, [0.22, 0.115, 0], [0.1, 0.05, 0], 0.036, mau) // quai
      HOPX(P, 0.055, 0.04, 0.055, -0.07, 0.24, 0.03, COM, 0, 0.2, 0.4); HOPX(P, 0.05, 0.04, 0.05, 0.0, 0.24, -0.04, COM, 0, -0.2, 1) // kẹo dẻo
      KHOI(P, -0.06, 0.36, 0)
    } },

  // ════════ BÁNH KẸO (10) ════════
  { ma: 'an-banh-kem', ten: 'Bánh kem sinh nhật', nhom: 'banh-keo', ...CO,
    ve: (P, o) => {
      COT(P, 0.22, 0.18, 0, 0, 0, o.mau || HONG, 8); DIA(P, 0.22, 0, 0.18, 0, COM)        // thân bánh, mặt kem
      const nen = [[-0.1, 0.03, '#6fb7e9'], [0, -0.07, '#ffd23f'], [0.1, 0.03, '#7ccf8a']]
      for (const [x, z, c] of nen) { THANH(P, [x, 0.18, z], [x, 0.31, z], 0.032, c); LA(P, 0.026, x, 0.35, z, '#ffb703', 1, 1.6, 1) } // nến + lửa
      CAU(P, 0.04, 0, 0.21, 0.11, DO, 1, 1, 1, 4, 2)                                     // quả dâu
    } },
  { ma: 'an-banh-quy', ten: 'Bánh quy', nhom: 'banh-keo', ...CO,
    ve: (P) => {
      const BQ = '#d9a05a', SC = '#5c3a26'
      COT(P, 0.15, 0.04, -0.07, 0, -0.03, toi(BQ, 0.08), 8); DIA(P, 0.15, -0.07, 0.04, -0.03, toi(BQ, 0.08))
      COT(P, 0.15, 0.04, -0.05, 0.04, -0.01, BQ, 8); DIA(P, 0.15, -0.05, 0.08, -0.01, nhat(BQ, 0.12))
      LA(P, 0.028, -0.1, 0.085, 0.03, SC, 1, 0.5, 1); LA(P, 0.028, 0.0, 0.085, -0.06, SC, 1, 0.5, 1)   // sô-cô-la hạt
      TRUN(P, 0.12, 0.04, 0.17, 0.12, 0.1, BQ, 6, 'z')                                   // một chiếc dựng nghiêng bên cạnh
      MAT(P, 0.026, 0.14, 0.15, 0.121, SC, 5); MAT(P, 0.022, 0.2, 0.09, 0.121, SC, 5)
    } },
  { ma: 'an-banh-ran-vong', ten: 'Bánh rán vòng', nhom: 'banh-keo', ...CO,
    ve: (P, o) => {
      const mau = o.mau || HONG
      TIEN(P, [[0.15, 0], [0.22, 0.065]], 0, 0, 0, '#d9a05a', 8)                         // nửa dưới: vỏ bánh
      TIEN(P, [[0.22, 0.065], [0.145, 0.125], [0.07, 0.065]], 0, 0, 0, mau, 8)           // nửa trên: lớp kem phủ
      const com = [[0.18, 0.4, '#6fb7e9'], [0.12, 1.6, '#ffd23f'], [0.17, 2.9, COM], [0.13, 4.1, '#7ccf8a'], [0.18, 5.3, '#a48be0']]
      for (const [r, a, c] of com) LA(P, 0.024, r * Math.cos(a), 0.108 + (r < 0.15 ? 0.014 : 0), r * Math.sin(a), c, 1.8, 0.5, 0.6, 0, 0, a * 2) // cốm màu
    } },
  { ma: 'an-kem-oc-que', ten: 'Kem ốc quế', nhom: 'banh-keo', ...CO,
    ve: (P) => {
      COT(P, 0.012, 0.26, 0, 0, 0, '#d9a05a', 8, 0.105)                                 // ốc quế
      COT(P, 0.1, 0.035, 0, 0.235, 0, '#c2853f', 8, 0.115)                              // vành ốc quế
      CAU(P, 0.125, 0, 0.33, 0, HONG, 1, 0.88, 1)                                       // viên kem dâu
      CAU(P, 0.1, 0.01, 0.45, 0, '#bfe8c8', 1, 0.9, 1)                                  // viên kem bạc hà
      CAU(P, 0.032, 0.02, 0.555, 0, DO, 1, 1, 1, 4, 2)                                   // quả anh đào
    } },
  { ma: 'an-kem-que', ten: 'Kem que', nhom: 'banh-keo', ...CO,
    ve: (P) => {
      BOX(P, 0.05, 0.2, 0.022, 0, 0.1, 0, '#e8c79a')                                    // que gỗ
      BOX(P, 0.24, 0.14, 0.1, 0, 0.25, 0, COM)                                          // nửa dưới vị sữa
      BOX(P, 0.24, 0.12, 0.1, 0, 0.38, 0, HONG)                                         // nửa trên vị dâu
      TRUN(P, 0.12, 0.1, 0, 0.44, 0, HONG, 8, 'z')                                       // đầu tròn
      BOX(P, 0.035, 0.24, 0.012, -0.055, 0.33, 0.053, '#ffe9ee'); BOX(P, 0.035, 0.24, 0.012, 0.055, 0.33, 0.053, '#ffe9ee') // hai gờ nổi
    } },
  { ma: 'an-keo-mut', ten: 'Kẹo mút', nhom: 'banh-keo', ...CO,
    ve: (P, o) => {
      const mau = o.mau || '#6fb7e9', K1 = '#ff6b8b'
      BOX(P, 0.028, 0.3, 0.028, 0, 0.15, 0, SU)                                         // que
      TRUN(P, 0.15, 0.05, 0, 0.44, 0, K1, 8, 'z')                                        // viên kẹo dẹt
      MAT(P, 0.105, 0, 0.44, 0.027, SU); MAT(P, 0.06, 0, 0.44, 0.031, K1)                // vòng xoáy mặt trước
      MAT(P, 0.105, 0, 0.44, -0.027, SU, 8, PI); MAT(P, 0.06, 0, 0.44, -0.031, K1, 8, PI) // và mặt sau
      LA(P, 0.045, -0.05, 0.26, 0, mau, 1.2, 0.8, 0.5, 0, 0.3); LA(P, 0.045, 0.05, 0.26, 0, mau, 1.2, 0.8, 0.5, 0, -0.3) // nơ
    } },
  { ma: 'an-keo-bong', ten: 'Kẹo bông', nhom: 'banh-keo', ...CO,
    ve: (P) => {
      COT(P, 0.008, 0.3, 0, 0, 0, SU, 5, 0.045)                                          // que giấy cuộn
      CAU(P, 0.15, 0, 0.4, 0, '#ffb7d5', 1, 0.95, 1)
      CAU(P, 0.11, -0.11, 0.34, 0.04, '#ffc6de'); CAU(P, 0.11, 0.11, 0.36, -0.03, '#f9a8cc')
      CAU(P, 0.075, 0.03, 0.51, 0.03, '#ffd0e4', 1, 0.85, 1, 4, 2)
    } },
  { ma: 'an-so-co-la', ten: 'Sô-cô-la thanh', nhom: 'banh-keo', ...CO,
    ve: (P, o) => {
      BOX(P, 0.46, 0.04, 0.26, 0, 0.02, 0, '#6b4226')                                   // thanh sô-cô-la
      for (const x of [0.105, 0.19]) for (const z of [-0.06, 0.06]) BOX(P, 0.075, 0.025, 0.1, x, 0.05, z, '#80522f') // ô nổi
      BOX(P, 0.25, 0.054, 0.274, -0.105, 0.027, 0, o.mau || DO)                          // giấy gói còn một nửa
      BOX(P, 0.03, 0.047, 0.267, 0.035, 0.0235, 0, KL)                                   // mép giấy bạc
    } },
  { ma: 'an-banh-trung-thu', ten: 'Bánh trung thu', nhom: 'banh-keo', ...CO,
    ve: (P) => {
      const V1 = '#c9832e', V2 = '#b8742a', NOI = '#e3a64c'
      COT(P, 0.2, 0.11, 0, 0, 0, V1, 8); DIA(P, 0.2, 0, 0.11, 0, V1)
      XOAY(P, (Q) => { COT(Q, 0.2, 0.1, 0, 0, 0, V2, 8); DIA(Q, 0.2, 0, 0.1, 0, V2) }, 0, 0, PI / 8) // khối xoay lệch làm mép khía
      for (let i = 0; i < 4; i++) { const a = i * PI / 2; LA(P, 0.05, 0.075 * Math.cos(a), 0.117, 0.075 * Math.sin(a), NOI, 1.25, 0.3, 0.7, 0, 0, -a) } // hoa nổi bốn cánh
      LA(P, 0.035, 0, 0.12, 0, NOI, 1, 0.4, 1)
    } },
  { ma: 'an-mut-tet', ten: 'Mứt Tết', nhom: 'banh-keo', ...CO,
    ve: (P, o) => {
      const mau = o.mau || '#d43d3d'
      COT(P, 0.2, 0.07, 0, 0, 0, mau, 8, 0.27); DIA(P, 0.27, 0, 0.07, 0, VANG); DIA(P, 0.245, 0, 0.077, 0, toi(mau, 0.15)) // khay mứt
      const o6 = [CAM, COM, '#7ccf8a', VANG, '#b3423a', HONG]
      o6.forEach((c, i) => { const a = i * PI / 3; LA(P, 0.065, 0.155 * Math.cos(a), 0.092, 0.155 * Math.sin(a), c, 1, 0.5, 1) }) // sáu ô mứt
      LA(P, 0.055, 0, 0.095, 0, '#7a2230', 1, 0.5, 1)                                   // hạt dưa ở giữa
    } },

  // ════════ RAU QUẢ (16) ════════
  { ma: 'an-ca-rot', ten: 'Cà rốt', nhom: 'rau-qua', ...CO,
    ve: (P) => {
      GAI(P, [-0.1, 0.085, 0], [0.3, 0.04, 0.02], 0.085, CAM, 6)                         // củ, đầu nhọn về +x
      LA(P, 0.085, -0.1, 0.085, 0, CAM, 0.45, 1, 1)                                     // vai củ bo tròn
      HOPX(P, 0.014, 0.014, 0.075, 0.02, 0.129, 0.006, toi(CAM, 0.2)); HOPX(P, 0.014, 0.014, 0.05, 0.12, 0.096, 0.011, toi(CAM, 0.2)) // vân ngang
      GAI(P, [-0.12, 0.09, 0], [-0.3, 0.21, 0], 0.036, LA_X, 4)                          // chùm lá
      GAI(P, [-0.12, 0.09, 0.01], [-0.28, 0.13, 0.13], 0.032, LA_D, 4); GAI(P, [-0.12, 0.09, -0.01], [-0.28, 0.14, -0.13], 0.032, LA_N, 4)
    } },
  { ma: 'an-ca-chua', ten: 'Cà chua', nhom: 'rau-qua', ...CO,
    ve: (P) => {
      CAU(P, 0.2, 0, 0.165, 0, '#f2452f', 1, 0.82, 1, 8, 4)
      for (let i = 0; i < 5; i++) { const a = i * PI * 0.4 + 0.3, c = Math.cos(a), s = Math.sin(a); GAI(P, [0.015 * c, 0.33, 0.015 * s], [0.115 * c, 0.305, 0.115 * s], 0.032, LA_D, 3) } // đài lá năm cánh
      THANH(P, [0, 0.32, 0], [0.02, 0.4, 0.01], 0.03, LA_D)                              // cuống
    } },
  { ma: 'an-bap-cai', ten: 'Bắp cải', nhom: 'rau-qua', ...CO,
    ve: CHAM_DAT((P) => {
      CAU(P, 0.19, 0, 0.185, 0, '#c4e693', 1, 0.95, 1, 8, 4)                             // lõi cuộn
      for (const [a, c] of [[0.9, LA_X], [2.7, LA_N], [4.3, LA_X], [5.6, LA_D]]) LA(P, 0.17, 0.175 * Math.cos(a), 0.14, 0.175 * Math.sin(a), c, 1, 0.95, 0.2, 0.3, 0, PI / 2 - a) // lá ngoài bung ra
    }) },
  { ma: 'an-bi-ngo', ten: 'Bí ngô', nhom: 'rau-qua', ...CO,
    ve: (P) => {
      const g = new THREE.SphereGeometry(0.22, 8, 4); g.scale(1, 0.72, 1); g.translate(0, 0.16, 0)
      TO2(P, g, '#ff9a2e', '#ee7d16', (x, y, z) => Math.floor((Math.atan2(z, x) + PI) / (PI / 4)) % 2 === 1) // tám múi xen hai sắc cam
      ONG(P, [0, 0.3, 0], [0.035, 0.41, 0.01], 0.038, 0.026, '#6b8f3a', 5, true)          // cuống
      LA(P, 0.075, 0.11, 0.315, 0.04, LA_X, 1.2, 0.3, 0.8, 0, 0.3, 0.4)                  // lá
    } },
  { ma: 'an-ngo', ten: 'Ngô', nhom: 'rau-qua', ...CO,
    ve: CHAM_DAT((P) => {
      const g = new THREE.CylinderGeometry(0.058, 0.084, 0.37, 6, 4, true); g.translate(0, 0.185, 0)
      TO2(P, g, '#f8d85a', '#e9b730', (x, y, z, t) => ((t >> 3) + ((t >> 1) & 3)) % 2 === 1) // bắp ngô: ô xen kẽ hai sắc vàng làm hàng hạt
      NON(P, 0.058, 0.07, 0, 0.37, 0, '#f8d85a', 6)
      for (const [a, c, k] of [[PI / 2 + 0.9, LA_X, 1], [PI / 2 + 3.1, LA_D, 1.1], [PI / 2 - 1.1, LA_N, 1.05]]) LA(P, 0.15 * k, 0.095 * Math.cos(a), 0.15 * k, 0.095 * Math.sin(a), c, 0.7, 1.1, 0.2, 0.32, 0, PI / 2 - a) // bẹ lá bóc dở
      GAI(P, [0, 0.42, 0], [0.09, 0.5, 0.03], 0.03, '#b8742a', 3); GAI(P, [0, 0.42, 0], [-0.07, 0.52, -0.02], 0.03, '#c98b4a', 3) // râu ngô
    }) },
  { ma: 'an-khoai-tay', ten: 'Khoai tây', nhom: 'rau-qua', ...CO,
    ve: (P) => {
      const KT = '#c9a36b', MAT_K = toi('#c9a36b', 0.45)
      CAU(P, 0.13, -0.1, 0.104, 0.04, KT, 1.25, 0.8, 1); CAU(P, 0.12, 0.13, 0.096, 0, toi(KT, 0.08), 1.2, 0.8, 0.95)
      CAU(P, 0.11, 0.01, 0.215, 0, nhat(KT, 0.15), 1.25, 0.78, 1)                        // củ chồng lên trên
      LA(P, 0.017, -0.14, 0.175, 0.09, MAT_K); LA(P, 0.017, 0.17, 0.165, 0.05, MAT_K); LA(P, 0.017, 0.04, 0.295, 0.04, MAT_K) // mắt khoai
    } },
  { ma: 'an-cu-cai', ten: 'Củ cải', nhom: 'rau-qua', ...CO,
    ve: (P) => {
      const TR = '#f8f4e8'
      TRUN(P, 0.062, 0.28, -0.02, 0.09, 0, TR, 8, 'x', true, 0.09)                       // thân củ, đầu to ở +x
      XOAY(P, (Q) => CAU(Q, 0.062, 0, 0, 0, TR, 1, 1.5, 1, 8, 2, 0, PI / 2), 0, PI / 2, 0, -0.16, 0.09, 0)   // đuôi củ bo tròn
      XOAY(P, (Q) => CAU(Q, 0.09, 0, 0, 0, '#cfe8a8', 1, 0.5, 1, 8, 2, 0, PI / 2), 0, -PI / 2, 0, 0.12, 0.09, 0) // vai củ xanh nhạt
      GAI(P, [0.13, 0.09, 0], [0.3, 0.24, 0], 0.04, LA_X, 4)                             // lá
      GAI(P, [0.13, 0.09, 0.01], [0.29, 0.15, 0.14], 0.036, LA_D, 4); GAI(P, [0.13, 0.09, -0.01], [0.29, 0.16, -0.14], 0.036, LA_N, 4)
    } },
  { ma: 'an-ot', ten: 'Ớt', nhom: 'rau-qua', ...CO,
    ve: CHAM_DAT((P) => {
      const ot = (m, p0, p1, p2, cu) => { ONG(P, p0, p1, 0.052, 0.044, m, 5); GAI(P, p1, p2, 0.044, m, 5); LA(P, 0.05, p0[0], p0[1], p0[2], LA_D, 1, 1, 1); THANH(P, p0, cu, 0.024, LA_D) }
      ot(DO, [-0.13, 0.062, -0.07], [0.07, 0.056, -0.02], [0.28, 0.03, -0.09], [-0.24, 0.14, -0.1])
      ot('#6cc27a', [-0.06, 0.062, 0.12], [0.1, 0.056, 0.1], [0.27, 0.03, 0.17], [-0.17, 0.13, 0.17])
    }) },
  { ma: 'an-dua-hau', ten: 'Dưa hấu', nhom: 'rau-qua', ...CO,
    ve: (P) => {
      BOX(P, 0.52, 0.045, 0.15, 0, 0.0225, 0, '#3f8f4f')                                 // vỏ xanh
      BOX(P, 0.5, 0.03, 0.143, 0, 0.058, 0, '#e6f2c8')                                   // cùi trắng
      GABLE(P, 0.48, 0.31, 0.136, 0, 0.07, 0, '#f2455a')                                 // miếng ruột đỏ
      for (const [x, y] of [[-0.09, 0.13], [0.08, 0.125], [0, 0.22]]) { MAT(P, 0.022, x, y, 0.07, DEN, 4); MAT(P, 0.022, -x, y, -0.07, DEN, 4, PI) } // hạt đen hai mặt
    } },
  { ma: 'an-chuoi', ten: 'Chuối', nhom: 'rau-qua', ...CO,
    ve: CHAM_DAT((P) => {
      const CH = '#ffd84a'
      for (const x of [-0.17, 0, 0.17]) {
        const p1 = [x * 0.5, 0.35, -0.05], p2 = [x, 0.13, 0.13]
        ONG(P, [0, 0.37, -0.15], p1, 0.03, 0.052, CH, 4); ONG(P, p1, p2, 0.052, 0.05, x ? CH : nhat(CH, 0.22), 4); GAI(P, p2, [x * 1.06, 0.03, 0.17], 0.05, '#c9a52e', 4) // quả cong, đầu tù
      }
      HOPX(P, 0.07, 0.06, 0.06, 0, 0.375, -0.16, NAU_D, 0.5)                             // cuống nải
    }) },
  { ma: 'an-xoai', ten: 'Xoài', nhom: 'rau-qua', ...CO,
    ve: CHAM_DAT((P) => {
      XOAY(P, (Q) => { CAU(Q, 0.15, 0, 0, 0, '#ffc233', 1.45, 1, 0.9, 8, 4); CAU(Q, 0.11, -0.1, 0.05, 0.02, '#ff8a3d', 1.2, 0.9, 0.9) }, 0, -0.3, 0, 0.02, 0.157, 0) // quả + má đỏ
      THANH(P, [-0.18, 0.22, 0], [-0.23, 0.31, 0], 0.026, NAU_D)                         // cuống
      LA(P, 0.075, -0.16, 0.32, 0.03, LA_X, 1.3, 0.25, 0.7, 0, -0.3, 0.3)                // lá
    }) },
  { ma: 'an-cam', ten: 'Cam', nhom: 'rau-qua', ...CO,
    ve: (P) => {
      CAU(P, 0.16, -0.09, 0.152, -0.06, CAM, 1, 0.95, 1, 8, 4)
      LA(P, 0.022, -0.09, 0.305, -0.06, LA_D); LA(P, 0.065, -0.03, 0.315, -0.04, LA_X, 1.3, 0.25, 0.7, 0, 0.3, 0.5) // núm + lá
      XOAY(P, (Q) => { CAU(Q, 0.12, 0, 0, 0, CAM, 1, 1, 1, 6, 2, PI / 2, PI); DIA(Q, 0.12, 0, 0, 0, '#ffe2a8', 6); DIA(Q, 0.098, 0, 0.005, 0, '#ffb84a', 6) }, 0.8, 0, 0, 0.16, 0.115, 0.13) // nửa quả bổ đôi
    } },
  { ma: 'an-dau-tay', ten: 'Dâu tây', nhom: 'rau-qua', ...CO,
    ve: (P, o) => {
      const mau = o.mau || '#bfe3df', D = '#e8323f'
      COT(P, 0.15, 0.1, 0, 0, 0, mau, 8, 0.21); DIA(P, 0.21, 0, 0.1, 0, toi(mau, 0.15))   // rổ nông
      for (const [bx, bz, tx, tz, h] of [[-0.105, 0.07, -0.06, 0.04, 0.25], [0.115, 0.06, 0.07, 0.03, 0.24], [0, -0.1, 0, -0.06, 0.31]]) { // ba quả dựng, chóp cắm xuống rổ
        GAI(P, [bx, h, bz], [tx, 0.03, tz], 0.105, D, 6); LA(P, 0.09, bx, h + 0.012, bz, LA_D, 1, 0.22, 1, 0, 0, bx)
      }
      THANH(P, [0, 0.32, -0.1], [0.02, 0.41, -0.12], 0.024, LA_D)                        // cuống quả sau
    } },
  { ma: 'an-tao', ten: 'Táo', nhom: 'rau-qua', ...CO,
    ve: (P) => {
      const g = new THREE.SphereGeometry(0.19, 8, 4), p = g.attributes.position
      for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 + 0.17 * (y / 0.19); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); if (y > 0.18) p.setY(i, y - 0.045) } // vai nở, đáy thon, hõm đỉnh
      g.computeVertexNormals(); g.translate(0, 0.19, 0); THEM(P, g, '#d92f3a')
      THANH(P, [0, 0.32, 0], [0.03, 0.43, 0.01], 0.028, NAU_D)                           // cuống
      LA(P, 0.08, 0.09, 0.4, 0.02, LA_X, 1.3, 0.25, 0.7, 0, 0.5, 0.2)                    // lá
    } },
  { ma: 'an-nho', ten: 'Nho', nhom: 'rau-qua', ...CO,
    ve: (P) => {
      const N = ['#7b4fc4', '#9a6bd0', '#6a3fb0'], hat = (x, y, z, i) => CAU(P, 0.064, x, y, z, N[i], 1, 1, 1, 4, 2)
      hat(-0.11, 0.064, -0.1, 0); hat(0, 0.064, -0.1, 1); hat(0.11, 0.064, -0.1, 0); hat(-0.055, 0.064, 0, 1); hat(0.055, 0.064, 0, 2); hat(0, 0.064, 0.1, 0) // tầng dưới 3 − 2 − 1
      hat(-0.055, 0.15, -0.07, 2); hat(0.055, 0.15, -0.07, 1); hat(0, 0.15, 0.02, 0)      // tầng trên
      THANH(P, [0, 0.15, -0.12], [0.02, 0.25, -0.22], 0.026, NAU_D)                      // cuống
      LA(P, 0.09, 0.09, 0.21, -0.2, LA_X, 1.2, 0.2, 0.9, 0.3, 0, 0.4)                    // lá
    } },
  { ma: 'an-thanh-long', ten: 'Thanh long', nhom: 'rau-qua', ...CO,
    ve: (P) => {
      CAU(P, 0.17, 0, 0.21, 0, '#e6398a', 1, 1.22, 1, 8, 4)
      for (const [a, y] of [[0.5, 0.12], [2.3, 0.15], [4.2, 0.11], [1.4, 0.27], [3.3, 0.29], [5.3, 0.26]]) { // vảy xanh
        const r = 0.17 * Math.sqrt(Math.max(0, 1 - ((y - 0.21) / 0.2074) ** 2)), c = Math.cos(a), s = Math.sin(a)
        GAI(P, [(r - 0.02) * c, y, (r - 0.02) * s], [(r + 0.075) * c, y + 0.1, (r + 0.075) * s], 0.042, LA_N, 3)
      }
      GAI(P, [-0.02, 0.39, 0], [-0.07, 0.52, 0.02], 0.04, LA_N, 3); GAI(P, [0.02, 0.39, 0], [0.07, 0.5, -0.02], 0.04, LA_X, 3) // chỏm vảy trên đỉnh
    } },

  // ════════ NGUYÊN LIỆU (10) ════════
  { ma: 'an-ca-tuoi', ten: 'Cá tươi', nhom: 'nguyen-lieu', ...CO,
    ve: (P) => {
      TAM(P, 0.56, 0.36, 0, 0.006, 0, LA_D, 0.12)                                       // lá chuối lót
      const g = new THREE.SphereGeometry(0.1, 6, 4); g.scale(2.1, 0.5, 1); g.translate(-0.04, 0.062, 0)
      TO2(P, g, '#5f9fd0', '#e4eef5', (x, y, z) => z > 0.02)                             // thân cá nằm nghiêng: lưng xanh, bụng bạc
      DUN(P, [[0, 0], [0.13, 0.1], [0.09, 0], [0.13, -0.1]], 0.02, 0.14, 0.06, 0, '#3f7fb5', 0, true) // đuôi
      DUN(P, [[-0.1, 0], [0.06, 0], [0.02, 0.075]], 0.016, -0.04, 0.06, -0.085, '#3f7fb5', 0, true)   // vây lưng
      LA(P, 0.045, -0.06, 0.1, 0.05, '#3f7fb5', 1.3, 0.25, 0.7, 0, 0, -0.5)              // vây ngực
      CAU(P, 0.024, -0.17, 0.105, 0.015, DEN, 1, 0.6, 1, 4, 2)                           // mắt
      HOPX(P, 0.012, 0.012, 0.1, -0.115, 0.108, 0.0, '#3f7fb5', 0, 0, 0.25)               // nắp mang
    } },
  { ma: 'an-tom', ten: 'Tôm', nhom: 'nguyen-lieu', ...CO,
    ve: (P) => {
      const R = 0.15, cx = 0.03, T1 = '#ff8f6b', T2 = '#ffb49c', T3 = '#ff7448'
      const diem = (a, y) => [cx + R * Math.cos(a * PI / 180), y, R * Math.sin(a * PI / 180)]
      const goc = [150, 95, 40, -15], bk = [0.064, 0.056, 0.044, 0.03]                     // thân cong chữ C nằm nghiêng, nhỏ dần về đuôi
      for (let i = 0; i < 3; i++) {
        const a = diem(goc[i], bk[i]), b = diem(goc[i + 1], bk[i + 1]), dx = b[0] - a[0], dz = b[2] - a[2], k = 0.028 / Math.hypot(dx, dz)
        const a2 = [a[0] - dx * k, a[1], a[2] - dz * k]                                    // lùi đầu khúc cho các đốt gối lên nhau
        if (i < 2) ONG(P, a2, [b[0] + dx * k, b[1], b[2] + dz * k], bk[i], bk[i + 1], i % 2 ? T2 : T1, 5); else GAI(P, a2, b, bk[i], T1, 5)
      }
      const h = diem(158, 0.066); CAU(P, 0.07, h[0], h[1], h[2], T3, 1.15, 0.94, 1, 5, 3)   // đầu
      { const r = -34 * PI / 180; DUN(P, [[0, 0], [0.1, 0.065], [0.1, -0.065]], 0.022, cx + R * Math.cos(r), 0.03, R * Math.sin(r), T3, PI / 2 - r, true) } // quạt đuôi
      THANH(P, [-0.14, 0.09, 0.04], [-0.26, 0.15, -0.12], 0.014, T3); THANH(P, [-0.16, 0.09, 0.06], [-0.285, 0.11, -0.03], 0.014, T3) // râu
      CAU(P, 0.022, -0.155, 0.125, 0.09, DEN, 1, 1, 1, 4, 2)                              // mắt
    } },
  { ma: 'an-trung', ten: 'Rổ trứng', nhom: 'nguyen-lieu', ...CO,
    ve: (P, o) => {
      const mau = o.mau || '#d8b46a'
      COT(P, 0.16, 0.13, 0, 0, 0, mau, 8, 0.24); DIA(P, 0.24, 0, 0.13, 0, '#efd9a0')      // rổ + rơm lót
      VOM(P, 0.088, -0.095, 0.13, 0.06, '#f6e3c5', 6, 1.3); VOM(P, 0.088, 0.095, 0.13, 0.06, '#f0c9a0', 6, 1.3); VOM(P, 0.088, 0, 0.13, -0.11, '#fff3e0', 6, 1.3)
      VOM(P, 0.085, 0, 0.19, 0.01, '#f3d3ae', 6, 1.5)                                    // quả nằm trên cùng
    } },
  { ma: 'an-binh-sua', ten: 'Bình sữa', nhom: 'nguyen-lieu', ...CO,
    ve: (P, o) => {
      const mau = o.mau || DO
      COT(P, 0.12, 0.27, 0, 0, 0, COM, 8); COT(P, 0.12, 0.1, 0, 0.27, 0, COM, 8, 0.065)    // thân và vai chai đầy sữa
      COT(P, 0.065, 0.1, 0, 0.37, 0, '#dff1fa', 8)                                       // cổ chai thuỷ tinh
      COT(P, 0.078, 0.05, 0, 0.45, 0, mau, 8); DIA(P, 0.078, 0, 0.5, 0, mau)              // nắp
      COT(P, 0.124, 0.08, 0, 0.1, 0, '#6fb7e9', 8)                                       // nhãn trơn
    } },
  { ma: 'an-bao-gao', ten: 'Bao gạo', nhom: 'nguyen-lieu', ...CO,
    ve: (P, o) => {
      const BAO = '#e2cfa3'
      TIEN(P, [[0.15, 0], [0.22, 0.14], [0.16, 0.37]], 0, 0, 0, BAO, 8)                  // thân bao phồng
      COT(P, 0.16, 0.05, 0, 0.37, 0, toi(BAO, 0.1), 8, 0.195)                            // miệng bao xắn xuống
      VOM(P, 0.175, 0, 0.4, 0, COM, 8, 0.36)                                            // gạo vun đầy
      COT(P, 0.211, 0.035, 0, 0.185, 0, o.mau || '#6fb7e9', 8, 0.203)                    // sọc màu
      THANH(P, [0.03, 0.43, 0.02], [0.17, 0.58, -0.02], 0.035, GO)                       // cán gáo xúc gạo
    } },
  { ma: 'an-bao-bot', ten: 'Bao bột', nhom: 'nguyen-lieu', ...CO,
    ve: (P, o) => {
      const GIAY = '#f1e7d2'
      BOX(P, 0.32, 0.34, 0.2, 0, 0.17, 0, GIAY)                                          // túi giấy
      XOAY(P, (Q) => GABLE(Q, 0.2, 0.08, 0.32, 0, 0, 0, GIAY), 0, 0, PI / 2, 0, 0.34, 0)   // nóc gập
      BOX(P, 0.32, 0.045, 0.035, 0, 0.435, 0, toi(GIAY, 0.12))                           // mép gập
      BOX(P, 0.326, 0.07, 0.206, 0, 0.075, 0, o.mau || '#6fb7e9')                        // dải màu
      LA(P, 0.03, 0, 0.19, 0.102, VANG, 0.7, 1.3, 0.3); LA(P, 0.03, -0.035, 0.245, 0.102, VANG, 0.7, 1.3, 0.3, 0, 0.5); LA(P, 0.03, 0.035, 0.245, 0.102, VANG, 0.7, 1.3, 0.3, 0, -0.5) // bông lúa mì
      VOM(P, 0.09, 0.19, 0, 0.14, COM, 6, 0.45)                                          // bột vương cạnh túi
    } },
  { ma: 'an-mat-ong', ten: 'Hũ mật ong', nhom: 'nguyen-lieu', ...CO,
    ve: (P) => {
      TIEN(P, [[0.12, 0], [0.18, 0.09], [0.18, 0.24], [0.12, 0.31]], 0, 0, 0, '#f2a51f', 8) // hũ mật
      DIA(P, 0.12, 0, 0.31, 0, THUY); DIA(P, 0.1, 0, 0.317, 0, '#f6b93a')                 // miệng hũ, mặt mật
      THANH(P, [0.02, 0.3, 0], [0.13, 0.56, -0.05], 0.03, GO)                           // que lấy mật
      COT(P, 0.184, 0.09, 0, 0.12, 0, SU, 8)                                             // nhãn trơn
      MAT(P, 0.034, 0, 0.165, 0.171, '#f2a51f', 6)                                       // ô tổ ong sáu cạnh
    } },
  { ma: 'an-pho-mai', ten: 'Miếng phô mai', nhom: 'nguyen-lieu', ...CO,
    ve: (P) => {
      const PM = '#ffd23f', LO = '#e9a820'
      DUN(P, [[-0.27, 0], [0.22, -0.17], [0.22, 0.17]], 0.2, 0, 0.1, 0, PM, 0, true)      // miếng tam giác
      BOX(P, 0.025, 0.2, 0.34, 0.23, 0.1, 0, '#f0a92a')                                  // vỏ ngoài
      DIA(P, 0.04, 0.1, 0.202, 0.04, LO, 6); DIA(P, 0.028, -0.04, 0.202, -0.02, LO, 6); DIA(P, 0.03, 0.13, 0.202, -0.08, LO, 6) // lỗ trên mặt
      MAT(P, 0.036, -0.03, 0.1, 0.088, LO, 6, -0.334); MAT(P, 0.025, 0.1, 0.14, 0.133, LO, 6, -0.334); MAT(P, 0.022, 0.12, 0.055, 0.14, LO, 6, -0.334) // lỗ ở mặt cắt
    } },
  { ma: 'an-thit', ten: 'Miếng thịt', nhom: 'nguyen-lieu', ...CO,
    ve: (P, o) => {
      const TH = '#e0605a', MO = '#fbe9e2', v = [[-0.2, -0.08], [-0.05, -0.15], [0.16, -0.12], [0.23, 0.02], [0.12, 0.14], [-0.12, 0.13]]
      TAM(P, 0.55, 0.44, 0, 0.004, 0, o.mau || '#f3d9bb', 0.1)                           // giấy gói
      DUN(P, v.map((p) => [p[0] * 1.14, p[1] * 1.16]), 0.06, 0, 0.036, 0, MO, 0, true)   // viền mỡ
      DUN(P, v, 0.075, 0, 0.0435, 0, TH, 0, true)                                        // thịt nạc
      DIA(P, 0.045, 0.1, 0.083, 0, MO, 6); DIA(P, 0.022, 0.1, 0.086, 0, '#d9c2b0', 6)     // khoanh xương
      TAM(P, 0.13, 0.02, -0.05, 0.083, 0.04, MO, 0.5); TAM(P, 0.09, 0.018, 0, 0.083, -0.08, MO, -0.3) // vân mỡ
    } },
  { ma: 'an-gio-nam', ten: 'Giỏ nấm', nhom: 'nguyen-lieu', ...CO,
    ve: (P, o) => {
      const mau = o.mau || GO
      COT(P, 0.16, 0.14, 0, 0, 0, mau, 8, 0.23); DIA(P, 0.23, 0, 0.14, 0, toi(mau, 0.22)) // giỏ
      const nam = (x, z, h, r, c) => { COT(P, r * 0.36, h, x, 0.14, z, COM, 4, r * 0.3); VOM(P, r, x, 0.14 + h, z, c, 5, 0.75) }
      nam(0.02, -0.04, 0.17, 0.125, '#b8703a'); nam(-0.11, 0.07, 0.1, 0.095, '#d9a05a'); nam(0.12, 0.08, 0.08, 0.085, '#8a5a3c')
    } },

  // ════════ MỤC GHÉP ĐỂ TRÌNH DIỄN (ngoài 60 món, không tính ngân sách) ════════
  { ma: 'an-ghep-mam-com', ten: 'Mâm cơm gia đình', nhom: 'ghep', rong: 3, khongNganSach: true,
    ve: (P, o) => {
      const M = (ma) => DANH_MUC.find((m) => m.ma === ma), Y = 0.78
      BOX(P, 2.1, 0.08, 1.25, 0, 0.74, 0, GO); BOX(P, 1.9, 0.012, 0.5, 0, 0.786, 0, o.mau || '#f0b8bc')    // mặt bàn + khăn trải dọc
      for (const x of [-0.95, 0.95]) for (const z of [-0.52, 0.52]) BOX(P, 0.1, 0.7, 0.1, x, 0.35, z, toi(GO, 0.18))
      const bay = [['an-banh-chung', 0, 0], ['an-nem-ran', -0.58, -0.02], ['an-xoi-gac', 0.58, -0.02],
        ['an-goi-cuon', -0.5, -0.42, 0.3], ['an-banh-xeo', 0.05, -0.43], ['an-com-tam', 0.6, -0.42, -0.3],
        ['an-pho', -0.75, 0.38], ['an-chao', 0.75, 0.38], ['an-bun-cha', 0, 0.4],
        ['an-tra-da', -0.38, 0.38], ['an-nuoc-cam', 0.4, 0.4], ['an-dua-hau', -0.92, -0.2, 0.9], ['an-che-ba-mau', 0.93, -0.12]]
      for (const [ma, x, z, ry = 0] of bay) datMon(P, M(ma), x, z, o, ry, 1, Y + (z > -0.25 && z < 0.25 ? 0.012 : 0))
    } },
  { ma: 'an-ghep-quay-rau-qua', ten: 'Quầy hàng rau quả', nhom: 'ghep', rong: 4, khongNganSach: true,
    ve: (P, o) => {
      const M = (ma) => DANH_MUC.find((m) => m.ma === ma), mau = o.mau || '#ff8fab'
      BOX(P, 2.7, 0.7, 0.75, 0, 0.35, 0.33, GO); BOX(P, 2.7, 1.02, 0.7, 0, 0.51, -0.4, toi(GO, 0.1))      // quầy gỗ hai bậc
      for (const x of [-1.39, 1.39]) { BOX(P, 0.08, 2.34, 0.08, x, 1.17, -0.78, toi(GO, 0.25)); BOX(P, 0.08, 2.12, 0.08, x, 1.06, 0.2, toi(GO, 0.25)) } // cột
      for (let i = 0; i < 8; i++) HOPX(P, 0.36, 0.05, 1.25, -1.26 + i * 0.36, 2.22, -0.3, i % 2 ? SU : mau, 0.2) // mái bạt sọc, dốc về trước; chỉ che nửa sau để góc máy quay của phố vẫn thấy hàng bày
      const truoc = ['an-ca-rot', 'an-ca-chua', 'an-bi-ngo', 'an-dua-hau', 'an-chuoi'], sau = ['an-bap-cai', 'an-ngo', 'an-tao', 'an-cam', 'an-thanh-long']
      truoc.forEach((ma, i) => datMon(P, M(ma), -1.08 + i * 0.54, 0.36, o, 0, 1, 0.7)); sau.forEach((ma, i) => datMon(P, M(ma), -1.08 + i * 0.54, -0.38, o, 0, 1, 1.02))
      datMon(P, M('an-xoai'), -0.8, 0.02, o, 0.4, 1, 1.02); datMon(P, M('an-nho'), 0.82, 0.0, o, -0.3, 1, 1.02) // chen thêm ở mép bậc sau
      datMon(P, M('an-bao-gao'), -1.0, 1.05, o); datMon(P, M('an-gio-nam'), -0.35, 1.1, o); datMon(P, M('an-trung'), 0.35, 1.1, o); datMon(P, M('an-dau-tay'), 1.0, 1.05, o) // bày dưới đất trước quầy
    } },
]
