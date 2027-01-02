// KHO HÌNH — MẢNG MẶT ĐẤT, NƯỚC, TRỜI. Luật: PHONG-CACH.md.
// Chưa có gì của file này được ../main.js nhập (đường, hồ, nền của bản thử còn vẽ tay trong main.js).
//
// (1) Ô ĐẤT: mảnh ghép vuông cạnh O_DAT, tâm ở gốc toạ độ, không phần nào thò ra ngoài ô. Đặt các ô cách nhau đúng O_DAT là khít mép.
//     Mặt trên ở y ≈ 0, MỖI CHẤT LIỆU MỘT MỨC (cỏ, đất, sỏi, nước 0,02 · đường 0,03 · gạch, cao su 0,05 · cát 0,08 · viền, sàn gỗ, VỈA HÈ, làn xe đạp 0,10):
//     hai ô cùng chất đặt cạnh nhau thì phẳng lì, hai chất khác nhau thì có một gờ mảnh. Nền cao = 1. Cầu gỗ, bến gỗ, bến đá, sàn cầu tàu = 0,30.
//     Vỉa hè cao đúng bằng viền đường ⇒ đặt cạnh ô đường là liền với viền, không lộ khe.
//     Hướng: T = trái (−x) · P = phải (+x) · D = dưới (+z, phía máy quay) · X = trên (−z).
//       noi  : các phía có ĐƯỜNG / LỐI ĐI nối ra (đường thẳng chạy dọc trục x ⇒ noi 'TP'). Phía không nối có viền.
//       nuoc : các phía là NƯỚC. Bờ thẳng 'D' = nửa trên là cát, nửa dưới là nước, mép nước chạy qua GIỮA ô.
//              Mặt nước, bờ thẳng, góc lồi, góc lõm, bến, thác cùng một họ: mép nước luôn cắt mép ô ở chính giữa ⇒ ghép kiểu gì cũng nối.
//              HAI HỌ BỜ (đợt 5): bờ CÁT (`nuoc-bo`, `nuoc-goc-loi`, `nuoc-goc-lom`, `nuoc-ben`, `nuoc-bo-sa-mac`; đất là cát mức 0,08, mép có dải bọt)
//              và bờ CỎ (`nuoc-bo-co`, `nuoc-goc-loi-co`, `nuoc-goc-lom-co`, `nuoc-bo-da`, `nuoc-ben-da`; đất là cỏ mức 0,02, mép có gờ đất rộng 0,3 cao 0,10).
//              Trong một họ thì xếp lẫn thoải mái; hai họ đặt cạnh nhau vẫn khớp mép nước nhưng lộ chỗ đổi cát sang cỏ. Xoay giống hệt nhau (cùng `nuoc`, cùng `goc`).
//       cao  : các phía là NỀN CAO 1 (bậc thang, dốc: thấp ở D, cao ở X).
//       matCau : riêng `cao-doc-cau` — mép X lên tới độ cao này (4 = mặt cầu `matCau` của `gt-cau-vuot` trong giao-thong.js), không phải nền cao 1.
//       matSan : riêng `dat-san-cau-tau` — mặt sàn ở độ cao này, dưới là nước.
//     Xoay ô bằng tham số ry của datMon (bội của 90°). ry = +90° thì T → D → P → X → T (đường thẳng thành đường dọc).
//     Ô RÌA (nhom 'ria'): vật dài 6 nằm dọc mép D của ô, lọt trong dải z từ 2,3 đến 3. Đặt CÙNG TÂM với ô nền rồi xoay ry để sang mép khác.
// (2) BỘ TRỜI: không phải hình, là bộ thông số ánh sáng theo giờ / thời tiết. Xem thử: kho/xem.html?kho=dat&troi=<mã>.
// (3) VẬT TRÊN TRỜI (nhom 'troi'): đáy ở y = 0, tâm ở gốc toạ độ; phố tự nâng lên cao và phóng to.
//
// CẦN THÊM Ở LÕI: TAM (tấm phẳng nằm ngang, 2 tam giác), DA_GIAC (đa giác phẳng), TRU_DG (lăng trụ đáy đa giác), NEM (khối dốc), HAT (khối 8 mặt)
//   — đang viết tạm ở dưới; mảng khác cũng cần (vạch kẻ, thảm, mặt hồ cá).
// CẦN THÊM Ở LÕI (đợt 5): daiCung (dải cong giữa hai cung: gờ bờ cong, viền cua, dải nước nông), tron (đa giác đều), vach (vạch phẳng nối hai điểm),
//   NEM2 (khối dốc đáy cũng dốc: mặt đường, gờ chắn, vạch nằm trên dốc), cungDung (dải cong dựng đứng hai mặt: cầu vồng, cổng chào) — đang viết tạm ở dưới.
// ĐỢT 6 (lúc đặt món vào khu): họ LỐI MÒN đủ năm ô — `duong-loi-mon` (thẳng) + `-cua`, `-nga-ba`, `-nga-tu`, `-cut`; khu gọi K.duong(ds, ['duong-loi-mon', 'duong-loi-mon-cua', 'duong-loi-mon-nga-ba', 'duong-loi-mon-nga-tu', 'duong-loi-mon-cut']).
//   `nuoc-bo-co-suoi` = bờ cỏ có suối chảy vào (nối `rn-suoi`, `rn-suoi-cua` của rung-nui.js với hồ bờ cỏ).
// CẦN THÊM Ở PHỐ (main.js): phố CHƯA nhập file này — chưa đọc `BO_TROI`, chưa lát ô. Ảnh phố của từng bộ trời ở đợt 5 là gán tay nền, sương, hai đèn vào cảnh phố trong trình duyệt.
// CẦN THÊM Ở KHO GIAO THÔNG (giao-thong.js): `cao-doc-cau` lên 4 trong MỘT ô nên dốc 34°, xe đồ chơi trông gắt. Muốn thoải thì cần đoạn cầu dẫn dài hai ô (dốc 18°)
//   hoặc một ô cầu thấp `matCau` 2; mục ghép `gt-ghep-cau-vuot` nếu có thì thêm hai ô dốc này vào hai đầu (xoay 90° và 270°).
// CẦN THÊM Ở KHO LÀNG QUÊ (viet-nam.js): `vn-bo-ao` còn là bờ cát; khi sửa được thì đổi sang họ bờ cỏ (gọi mảng cỏ + gờ đất như `nuoc-bo-co`) để dùng lại trong góc làng.
// CẦN THÊM Ở PHỐ (main.js): khi lát nền bằng ô, đặt sun.shadow.normalBias ≈ 0,05 — không có thì mép hai ô cạnh nhau hiện vệt bóng đứt nét
//   (đã thử trong trang xem: đặt 0,05 là hết; không phải khe hở giữa hai ô).
// CẦN THÊM Ở PHỐ (main.js): mưa rơi, sao lấp lánh, mây trôi, mặt nước gợn là HIỆU ỨNG ĐỘNG, kho chỉ có hình tĩnh (mây mưa, chùm sao, gợn sóng vẽ sẵn).
//   Bộ trời có thêm ô `vat` = các vật trên trời hợp với bộ đó, để phố biết treo gì.
// CẦN THÊM Ở TRANG XEM (xem.js): &troi= chưa đọc `bong` của bộ trời (trời mưa, sương mù ghi bong: false nhưng trang xem vẫn đổ bóng).
import * as THREE from 'three'
import { BOX, CYL, BALL, THEM, HOPX, THANH, GAI, COT, DUN, datMon, MAU } from './loi.js'

export const O_DAT = 6 // cạnh một ô đất = bề rộng lối đi của phố
export const NGAN_SACH = 300 // tam giác tối đa một ô

// ───────────── hàm dựng tạm (xem dòng CẦN THÊM Ở LÕI) ─────────────
// tấm phẳng nằm ngang, mặt ngửa lên: vạch kẻ, ô gạch, gợn sóng — 2 tam giác thay cho hộp mỏng 12 tam giác
const TAM = (P, w, d, x, y, z, col, ry = 0) => { const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); if (ry) g.rotateY(ry); g.translate(x, y, z); THEM(P, g, col) }
const hinh = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z))); return s }
// đa giác phẳng nằm ngang ở độ cao y; pts = [[x, z], …]
const DA_GIAC = (P, pts, y, col) => { const g = new THREE.ShapeGeometry(hinh(pts)); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); THEM(P, g, col) }
// lăng trụ đứng đáy đa giác, từ y0 lên y1
const TRU_DG = (P, pts, y0, y1, col) => { const g = new THREE.ExtrudeGeometry(hinh(pts), { depth: y1 - y0, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, y0, 0); THEM(P, g, col) }
// khối dốc bề ngang w (theo x, tâm x): từ mép zThap (mặt cao yThap) lên mép zCao (mặt cao yCao), đáy ở yDay
const NEM = (P, w, x, zThap, zCao, yThap, yCao, col, yDay = -0.1) => {
  const L = zThap - zCao, s = new THREE.Shape(); s.moveTo(0, yDay); s.lineTo(L, yDay); s.lineTo(L, yCao); s.lineTo(0, yThap); s.closePath()
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.translate(x - w / 2, 0, zThap); THEM(P, g, col)
}
// khối 8 mặt (8 tam giác): hoa dại, sỏi, bọt nước, sao
const HAT = (P, r, x, y, z, col, sx = 1, sy = 1, sz = 1) => { const g = new THREE.OctahedronGeometry(r, 0); g.scale(sx, sy, sz); g.translate(x, y, z); THEM(P, g, col) }
// các điểm trên cung tròn tâm (cx, cz), bán kính r, từ góc a0 đến a1 (độ; 0° = +x, 90° = +z), chia n đoạn
const cung = (cx, cz, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + r * Math.cos(a), cz + r * Math.sin(a)] })
const rnd = (o, a, b) => a + o.R() * (b - a)
// dải cong giữa hai cung cùng tâm (bán kính r0 < r1) từ góc a0 đến a1: đưa cho DA_GIAC thành dải phẳng, đưa cho TRU_DG thành gờ nổi
const daiCung = (cx, cz, r0, r1, a0, a1, n) => [...cung(cx, cz, r1, a0, a1, n), ...cung(cx, cz, r0, a1, a0, n)]
// đa giác đều n cạnh quanh (cx, cz), đỉnh đầu ở góc a0 (độ)
const tron = (cx, cz, r, n, a0 = 0) => cung(cx, cz, r, a0, a0 + 360, n).slice(0, n)
// vạch phẳng nối hai điểm [x, z] trên mặt nền (2 tam giác)
const vach = (P, [x0, z0], [x1, z1], w, y, col) => TAM(P, Math.hypot(x1 - x0, z1 - z0), w, (x0 + x1) / 2, y, (z0 + z1) / 2, col, Math.atan2(-(z1 - z0), x1 - x0))
// khối dốc mà đáy cũng dốc: ở mép zThap mặt cắt đi từ yD0 lên yT0, ở mép zCao đi từ yD1 lên yT1 (mặt đường dốc, gờ chắn dốc, vạch trên dốc)
const NEM2 = (P, w, x, zThap, zCao, yD0, yT0, yD1, yT1, col) => {
  const L = zThap - zCao, s = new THREE.Shape(); s.moveTo(0, yD0); s.lineTo(L, yD1); s.lineTo(L, yT1); s.lineTo(0, yT0); s.closePath()
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.translate(x - w / 2, 0, zThap); THEM(P, g, col)
}
// dải cong DỰNG ĐỨNG trong mặt XY quanh tâm (0, cy), nhìn được cả hai mặt (cầu vồng)
const cungDung = (P, r0, r1, cy, a0, a1, n, col) => {
  const s = new THREE.Shape(); daiCung(0, 0, r0, r1, a0, a1, n).forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)))
  for (const k of [0, 1]) { const g = new THREE.ShapeGeometry(s); if (k) g.rotateY(Math.PI); g.translate(0, cy, 0); THEM(P, g, col) }
}

// ───────────── màu riêng của mảng + cao độ từng chất liệu ─────────────
const DAT = {
  nau: ['#cfa173', '#bd8c5c', '#a87748', '#c8996b'], // đất nâu: nền, mảng sẫm, vách, mảng hơi sẫm
  catDam: '#ead698', bot: '#f1fcff', song: '#b6e9ff', nuocSau: '#6fc6f0',
  hoa: [MAU.tuoi[0], MAU.tuoi[7], MAU.kem, MAU.tuoi[4], MAU.tuoi[8], MAU.tuoi[5]],
  via: ['#efe4d2', '#e5d7c1', '#d2c2a9'], lanXe: '#8fd8c6', choDo: '#ecd8b2', hoaVan: ['#f2b9a2', '#a8dbd5'], // vỉa hè: mặt đá, viên sẫm, mạch · làn xe đạp · hai màu hoa văn quảng trường
  datNen: ['#dcbd92', '#e5c9a1', '#cdaa7c'], soi: ['#ddd6c8', '#cfc6b4', '#ebe5d9', '#c3bbb0'], catUot: '#e3cf98', catSang: '#fbf1cf',
  hoiCho: ['#ffc9d4', '#ffe29a', '#bfe3f5', '#cdeccd'], caoSu: ['#f4a58f', '#ffd56b', '#7fd3c4', '#8fc1f0'],
}
const TROI = { may: '#f7fbff', mayDay: '#dfeaf4', mayMua: '#aab3c6', mayMuaDay: '#8e98ae', matTroi: '#ffd23f', tia: '#ffb703', trang: '#fff2b3', sao: '#fffbe0', chim: '#5b5270',
  cauVong: ['#ff6b6b', '#ffa94d', '#ffe066', '#8ce99a', '#74c0fc', '#b197fc'] }
const Y_CO = 0.02, Y_NUOC = 0.02, Y_DUONG = 0.03, Y_GACH = 0.05, Y_CAT = 0.08, Y_VIEN = 0.10, Y_GO = 0.10
const CAO = 1      // mặt trên của nền cao
const Y_CAU = 0.30 // mặt ván của cầu và bến: bằng nhau để bến nối thẳng vào cầu
const E = 0.012 // tấm phẳng nằm trên mặt nền chừng này để không nhấp nháy
const NEN = (P, y, col) => BOX(P, O_DAT, 0.2, O_DAT, 0, y - 0.1, 0, col)
// vài mảng cỏ đậm nhạt nằm lọt trong ô: mép ô luôn một màu ⇒ ghép không thấy đường nối
const mangCo = (P, o, n = 2, y = Y_CO) => { for (let i = 0; i < n; i++) TAM(P, rnd(o, 1.1, 1.9), rnd(o, 0.7, 1.2), rnd(o, -1.8, 1.8), y + E, rnd(o, -1.8, 1.8), o.pick(MAU.co.slice(1)), rnd(o, 0, 3.1)) }

// ───────────── nước: mép nước luôn cắt mép ô ở chính giữa; sát bờ có dải nước nông 1,1 và dải bọt 0,35 ─────────────
const NONG = 1.1, BOT = 0.35
const nuocNen = (P) => NEN(P, Y_NUOC, MAU.nuoc[0])
const gonSong = (P, o, n, z0 = -2.3, z1 = 2.3) => { for (let i = 0; i < n; i++) TAM(P, rnd(o, 0.8, 1.5), 0.15, rnd(o, -2.1, 2.1), Y_NUOC + 3 * E, rnd(o, z0, z1), DAT.song) }
// bờ thẳng: cát ở nửa trên (z < 0), nước ở nửa dưới
function boThang(P) {
  BOX(P, O_DAT, 0.2, 3, 0, Y_CAT - 0.1, -1.5, MAU.cat)
  BOX(P, O_DAT, 0.2, 3, 0, Y_NUOC - 0.1, 1.5, MAU.nuoc[0])
  TAM(P, O_DAT, NONG, 0, Y_NUOC + E, NONG / 2, MAU.nuoc[1]); TAM(P, O_DAT, BOT, 0, Y_NUOC + 2 * E, BOT / 2, DAT.bot)
}
// lá sen: hình tròn khuyết một múi
const laSen = (P, x, z, r, goc, col) => DA_GIAC(P, [[x, z], ...cung(x, z, r, goc + 25, goc + 335, 7)], Y_NUOC + 4 * E, col)

// ───────────── nền cao 1: thân đất, mặt cỏ ─────────────
const caoThan = (P, zTruoc = 3) => BOX(P, O_DAT, CAO, 3 + zTruoc, 0, CAO / 2 - 0.1, (zTruoc - 3) / 2, DAT.nau[2])
const caoMat = (P) => BOX(P, O_DAT, 0.1, O_DAT, 0, CAO - 0.05, 0, MAU.co[0])
// dải dốc từ mép D (thấp) lên mép X (cao 1): lõi đất, da cỏ hẹp hơn lõi 0,1 mỗi bên để mặt bên vẫn là đất
const docCo = (P, w, x) => { NEM(P, w, x, 3, -3, Y_CO, CAO - 0.03, DAT.nau[2]); NEM(P, w - 0.2, x, 3, -3, Y_CO + 0.03, CAO, MAU.co[0]) }

// ───────────── đường: mặt đường phủ kín ô, phía không nối thì có viền, góc giữa hai phía nối có một trụ viền ─────────────
const CANH = { T: [-1, 0], P: [1, 0], D: [0, 1], X: [0, -1] }
const vienCanh = (P, k) => { const [sx, sz] = CANH[k]; BOX(P, sx ? 0.3 : O_DAT, 0.12, sx ? O_DAT : 0.3, sx * 2.85, Y_VIEN - 0.06, sz * 2.85, MAU.vien) }
function duong(P, noi) {
  NEN(P, Y_DUONG, MAU.duong)
  for (const k of 'TPDX') if (!noi.includes(k)) vienCanh(P, k)
  for (const [a, b] of ['TX', 'PX', 'TD', 'PD']) if (noi.includes(a) && noi.includes(b)) BOX(P, 0.3, 0.12, 0.3, CANH[a][0] * 2.85, Y_VIEN - 0.06, CANH[b][1] * 2.85, MAU.vien)
}

// ───────────── vỉa hè: mặt lát cao bằng viền đường (0,10) ⇒ đặt cạnh ô đường là liền với viền ─────────────
// đá lát dài 3 rộng 1 xếp so le; mạch dọc không chạm mép ô, mạch ngang có nửa mạch ở hai mép ⇒ ghép kiểu gì cũng nối; n viên sẫm màu hơn
function viaHe(P, o, n = 3) {
  NEN(P, Y_VIEN, DAT.via[0])
  for (let k = 1; k < 6; k++) TAM(P, O_DAT, 0.06, 0, Y_VIEN + 2 * E, -3 + k, DAT.via[2])
  for (const s of [-1, 1]) TAM(P, O_DAT, 0.03, 0, Y_VIEN + 2 * E, s * 2.985, DAT.via[2])
  for (let k = 0; k < 6; k++) for (const x of k % 2 ? [-0.75, 2.25] : [-2.25, 0.75]) TAM(P, 0.06, 1, x, Y_VIEN + 2 * E, -2.5 + k, DAT.via[2])
  for (let i = 0; i < n; i++) { const k = Math.floor(o.R() * 6); TAM(P, 2.9, 0.9, k % 2 ? 0.75 : -0.75, Y_VIEN + E, -2.5 + k, DAT.via[1]) }
}

// ───────────── bờ cỏ: cùng họ với bờ cát (mép nước cắt mép ô ở chính giữa, dải nước nông 1,1) nhưng đất là CỎ mức 0,02 ─────────────
// cỏ và nước cùng mức nên mép bờ có một gờ đất rộng 0,3 cao bằng viền (0,10) thay cho dải bọt; ba ô bờ cỏ (thẳng, góc lồi, góc lõm), bờ đá, bến đá dùng chung gờ này
const GO_BO = 0.3
function boCoThang(P) {
  BOX(P, O_DAT, 0.2, 3, 0, Y_CO - 0.1, -1.5, MAU.co[0])
  BOX(P, O_DAT, 0.2, 3, 0, Y_NUOC - 0.1, 1.5, MAU.nuoc[0])
  BOX(P, O_DAT, 0.2, GO_BO, 0, Y_VIEN - 0.1, -GO_BO / 2, DAT.nau[1])
  TAM(P, O_DAT, NONG, 0, Y_NUOC + E, NONG / 2, MAU.nuoc[1])
}
// khóm cỏ cao mọc sát bờ
const khomCo = (P, x, y, z, k = 0) => HAT(P, 0.2, x, y + 0.2, z, MAU.la[2 + k % 2], 0.7, 1.5, 0.7)

export const DANH_MUC = [
  // ═════════════ NỀN (6) ═════════════
  {
    ma: 'dat-co', ten: 'Ô cỏ', nhom: 'nen', rong: 6, khongNguoiMau: true,
    ve: (P, o) => { NEN(P, Y_CO, MAU.co[0]); mangCo(P, o, 3) },
  },
  {
    ma: 'dat-co-hoa', ten: 'Cỏ có hoa dại', nhom: 'nen', rong: 6, khongNguoiMau: true,
    ve: (P, o) => {
      NEN(P, Y_CO, MAU.co[0]); mangCo(P, o, 1)
      for (let i = 0; i < 5; i++) HAT(P, 0.27, rnd(o, -2.5, 2.5), Y_CO + 0.2, rnd(o, -2.5, 2.5), o.pick(DAT.hoa), 1, 0.8, 1)
    },
  },
  {
    ma: 'dat-cat', ten: 'Ô cát', nhom: 'nen', rong: 6, khongNguoiMau: true,
    ve: (P, o) => {
      NEN(P, Y_CAT, MAU.cat)
      for (let i = 0; i < 4; i++) TAM(P, rnd(o, 1.2, 2.2), 0.16, rnd(o, -1.7, 1.7), Y_CAT + E, -2.2 + i * 1.45 + rnd(o, -0.2, 0.2), DAT.catDam, rnd(o, -0.25, 0.25))
      HAT(P, 0.17, rnd(o, -2, 2), Y_CAT + 0.06, rnd(o, -2, 2), '#ffd3c4', 1, 0.6, 0.8)
    },
  },
  {
    ma: 'dat-nau', ten: 'Đất nâu', nhom: 'nen', rong: 6, khongNguoiMau: true,
    ve: (P, o) => {
      NEN(P, Y_CO, DAT.nau[0])
      for (let i = 0; i < 3; i++) TAM(P, rnd(o, 1.2, 2.0), rnd(o, 0.8, 1.3), rnd(o, -1.7, 1.7), Y_CO + E, rnd(o, -1.7, 1.7), DAT.nau[3], rnd(o, 0, 3.1))
      for (let i = 0; i < 2; i++) HAT(P, 0.2, rnd(o, -2.4, 2.4), Y_CO + 0.07, rnd(o, -2.4, 2.4), o.pick(MAU.da), 1.2, 0.6, 1)
      HAT(P, 0.2, rnd(o, -2.3, 2.3), Y_CO + 0.12, rnd(o, -2.3, 2.3), MAU.la[2], 1, 1.1, 1)
    },
  },
  {
    ma: 'dat-gach', ten: 'Gạch lát quảng trường', nhom: 'nen', rong: 6, khongNguoiMau: true,
    // ô cờ cạnh 1,5: mỗi ô đất 4 × 4 viên ⇒ đặt cạnh nhau hoa văn nối tiếp không lệch
    ve: (P) => {
      NEN(P, Y_GACH, MAU.gach[0])
      for (let ix = 0; ix < 4; ix++) for (let iz = 0; iz < 4; iz++) if ((ix + iz) % 2) TAM(P, 1.5, 1.5, -2.25 + ix * 1.5, Y_GACH + E, -2.25 + iz * 1.5, MAU.gach[1])
    },
  },
  {
    ma: 'dat-go', ten: 'Sàn gỗ', nhom: 'nen', rong: 6, khongNguoiMau: true,
    // ván chạy dọc trục x, mỗi tấm rộng 1
    ve: (P, o) => {
      NEN(P, Y_GO, MAU.go[4])
      for (let k = 1; k < 6; k += 2) TAM(P, O_DAT, 1, 0, Y_GO + E, -2.5 + k, MAU.go[3])
      for (let k = 1; k < 6; k++) TAM(P, O_DAT, 0.06, 0, Y_GO + 2 * E, -3 + k, MAU.go[2])
      for (let k = 0; k < 6; k++) TAM(P, 0.06, 1, rnd(o, -2.6, 2.6), Y_GO + 2 * E, -2.5 + k, MAU.go[2])
    },
  },

  // ═════════════ ĐƯỜNG (8) ═════════════
  {
    ma: 'duong-thang', ten: 'Đường thẳng', nhom: 'duong', noi: 'TP', rong: 6,
    ve: (P) => duong(P, 'TP'),
  },
  {
    ma: 'duong-cua', ten: 'Khúc cua', nhom: 'duong', noi: 'PD', rong: 6,
    // nối phải và dưới; mép ngoài lượn tròn quanh góc trong (3, 3), góc ngoài trả lại cho cỏ
    ve: (P) => {
      NEN(P, Y_DUONG, MAU.duong)
      DA_GIAC(P, [[-3, -3], ...cung(3, 3, 6, 270, 180, 6)], Y_DUONG + E, MAU.co[0])
      TRU_DG(P, daiCung(3, 3, 5.7, 6, 270, 180, 6), Y_VIEN - 0.12, Y_VIEN, MAU.vien) // viền cong: một gờ liền nằm gọn trong ô (bản cũ ghép sáu thanh hộp, hai đầu thò ra ngoài ô 0,05)
      BOX(P, 0.3, 0.12, 0.3, 2.85, Y_VIEN - 0.06, 2.85, MAU.vien)
    },
  },
  {
    ma: 'duong-nga-ba', ten: 'Ngã ba', nhom: 'duong', noi: 'TPD', rong: 6,
    ve: (P) => duong(P, 'TPD'),
  },
  {
    ma: 'duong-nga-tu', ten: 'Ngã tư', nhom: 'duong', noi: 'TPDX', rong: 6,
    ve: (P) => { duong(P, 'TPDX'); TAM(P, 1.7, 1.7, 0, Y_DUONG + E, 0, MAU.gach[1], Math.PI / 4); TAM(P, 0.9, 0.9, 0, Y_DUONG + 2 * E, 0, MAU.vien, Math.PI / 4) },
  },
  {
    ma: 'duong-cut', ten: 'Đường cụt', nhom: 'duong', noi: 'T', rong: 6,
    // nối bên trái; đầu bên phải là bãi quay đầu tròn có ba cọc chắn
    ve: (P) => {
      duong(P, 'T')
      DA_GIAC(P, cung(0.7, 0, 1.7, 0, 360, 10).slice(0, 10), Y_DUONG + E, MAU.gach[1])
      for (const z of [-1.5, 0, 1.5]) { CYL(P, 0.15, 0.18, 0.6, 2.4, 0.33, z, MAU.tuoi[5], 6); BOX(P, 0.34, 0.1, 0.34, 2.4, 0.66, z, MAU.kem) }
    },
  },
  {
    ma: 'duong-vach', ten: 'Vạch qua đường', nhom: 'duong', noi: 'TP', rong: 6,
    ve: (P) => {
      duong(P, 'TP')
      TAM(P, 2.6, 5.4, 0, Y_DUONG + E, 0, MAU.da[1])
      for (let i = 0; i < 5; i++) TAM(P, 2.2, 0.58, 0, Y_DUONG + 2 * E, -2.16 + i * 1.08, MAU.kem)
    },
  },
  {
    ma: 'duong-bai-xe', ten: 'Đường có bãi đỗ xe đạp', nhom: 'duong', noi: 'TP', rong: 6,
    // bãi đỗ nằm trên dải lát phía trên (X), rộng 1,3: bốn vòng khoá xe và một biển xanh
    ve: (P) => {
      NEN(P, Y_DUONG, MAU.duong); vienCanh(P, 'D')
      BOX(P, O_DAT, 0.12, 1.3, 0, Y_VIEN - 0.06, -2.35, MAU.vien)
      TAM(P, 5.5, 0.95, 0, Y_VIEN + E, -2.4, MAU.gach[1])
      for (const x of [-2.0, -0.8, 0.4, 1.6]) {
        for (const z of [-2.75, -2.05]) BOX(P, 0.09, 0.62, 0.09, x, Y_VIEN + 0.31, z, MAU.kimLoai)
        BOX(P, 0.09, 0.09, 0.79, x, Y_VIEN + 0.63, -2.4, MAU.kimLoai)
      }
      BOX(P, 0.1, 1.5, 0.1, 2.6, Y_VIEN + 0.75, -2.7, MAU.xam[1]); BOX(P, 0.62, 0.62, 0.08, 2.6, Y_VIEN + 1.75, -2.7, MAU.tuoi[2]); BOX(P, 0.34, 0.34, 0.1, 2.6, Y_VIEN + 1.75, -2.7, MAU.kem)
    },
  },
  {
    ma: 'duong-loi-mon', ten: 'Lối mòn đất qua cỏ', nhom: 'duong', noi: 'TP', rong: 6,
    // lối đất rộng 2 chạy giữa ô, mép lồi lõm; hai đầu luôn rộng đúng 2 để nối ô sau
    ve: (P, o) => {
      NEN(P, Y_CO, MAU.co[0]); mangCo(P, o, 1)
      TAM(P, O_DAT, 2, 0, Y_CO + 2 * E, 0, DAT.nau[0])
      for (const s of [-1, 1]) for (const x of [-1.4, 1.2]) TAM(P, rnd(o, 1.0, 1.6), 0.7, x + rnd(o, -0.4, 0.4), Y_CO + 2 * E, s * 1.05, DAT.nau[0], rnd(o, -0.3, 0.3))
      for (let i = 0; i < 2; i++) TAM(P, rnd(o, 0.7, 1.2), rnd(o, 0.4, 0.7), rnd(o, -2.2, 2.2), Y_CO + 3 * E, rnd(o, -0.5, 0.5), DAT.nau[1], rnd(o, 0, 3.1))
      for (let i = 0; i < 3; i++) HAT(P, 0.16, rnd(o, -2.6, 2.6), Y_CO + 0.07, o.pick([-1, 1]) * rnd(o, 1.3, 1.7), o.pick(MAU.da), 1.2, 0.6, 1)
    },
  },

  // ═════════════ NƯỚC (8) ═════════════
  {
    ma: 'nuoc-mat', ten: 'Mặt nước', nhom: 'nuoc', nuoc: 'TPDX', rong: 6, khongNguoiMau: true,
    ve: (P, o) => { nuocNen(P); gonSong(P, o, 4) },
  },
  {
    ma: 'nuoc-bo', ten: 'Bờ thẳng', nhom: 'nuoc', nuoc: 'D', rong: 6,
    ve: (P, o) => { boThang(P); HAT(P, 0.17, rnd(o, -2.3, 2.3), Y_CAT + 0.06, rnd(o, -2.4, -0.8), '#ffd3c4', 1, 0.6, 0.8) },
  },
  {
    ma: 'nuoc-goc-loi', ten: 'Góc bờ lồi', nhom: 'nuoc', nuoc: 'PD', rong: 6,
    // đất chỉ còn một phần tư hình tròn ở góc trên trái (T, X); nước ôm quanh
    ve: (P, o) => {
      nuocNen(P)
      DA_GIAC(P, [[-3, -3], ...cung(-3, -3, 3 + NONG, 0, 90, 6)], Y_NUOC + E, MAU.nuoc[1])
      DA_GIAC(P, [[-3, -3], ...cung(-3, -3, 3 + BOT, 0, 90, 6)], Y_NUOC + 2 * E, DAT.bot)
      TRU_DG(P, [[-3, -3], ...cung(-3, -3, 3, 0, 90, 6)], Y_CAT - 0.2, Y_CAT, MAU.cat)
    },
  },
  {
    ma: 'nuoc-goc-lom', ten: 'Góc bờ lõm', nhom: 'nuoc', nuoc: 'PD', goc: 'lom', rong: 6,
    // nước chỉ là một phần tư hình tròn ở góc dưới phải (P, D); còn lại là cát
    ve: (P) => {
      nuocNen(P)
      const L = (r) => [[-3, -3], [3, -3], ...cung(3, 3, r, 270, 180, 6), [-3, 3]]
      DA_GIAC(P, L(3 - NONG), Y_NUOC + E, MAU.nuoc[1])
      DA_GIAC(P, L(3 - BOT), Y_NUOC + 2 * E, DAT.bot)
      TRU_DG(P, L(3), Y_CAT - 0.2, Y_CAT, MAU.cat)
    },
  },
  {
    ma: 'nuoc-cau', ten: 'Cầu gỗ', nhom: 'nuoc', noi: 'TP', nuoc: 'TPDX', rong: 6,
    // ô nước có nhịp cầu chạy dọc trục x, mặt ván cao 0,3; nối nhiều ô thành cầu dài, đầu cầu nối vào bến (nuoc-ben) hoặc ô đất
    ve: (P) => {
      nuocNen(P)
      BOX(P, O_DAT, 0.12, 2.4, 0, Y_CAU - 0.06, 0, MAU.go[4])
      for (let k = 0; k < 6; k++) TAM(P, 0.06, 2.4, -2.5 + k, Y_CAU + E, 0, MAU.go[2])
      for (const s of [-1, 1]) {
        for (const x of [-2, 0, 2]) BOX(P, 0.2, 1.1, 0.2, x, 0.45, s * 1.28, MAU.go[1])
        BOX(P, O_DAT, 0.1, 0.16, 0, 0.99, s * 1.28, MAU.go[3]); BOX(P, O_DAT, 0.07, 0.08, 0, 0.64, s * 1.28, MAU.go[3])
      }
    },
  },
  {
    ma: 'nuoc-ben', ten: 'Bến gỗ', nhom: 'nuoc', noi: 'X', nuoc: 'D', rong: 6,
    // bờ thẳng + cầu ván từ bãi cát nhô ra tới mép D; đứng riêng là bến câu, đặt trước ô cầu là đầu cầu
    ve: (P, o) => {
      boThang(P)
      BOX(P, 2.4, 0.12, 4.3, 0, Y_CAU - 0.06, 0.85, MAU.go[4])
      BOX(P, 4.2, 0.12, 1.5, 0, Y_CAU - 0.06, 2.25, MAU.go[4])
      BOX(P, 2.0, 0.11, 0.45, 0, Y_CAT + 0.055, -1.5, MAU.go[3])
      for (const z of [-0.5, 0.5, 1.5]) TAM(P, 2.4, 0.06, 0, Y_CAU + E, z, MAU.go[2])
      TAM(P, 4.2, 0.06, 0, Y_CAU + E, 2.25, MAU.go[2])
      for (const s of [-1, 1]) {
        BOX(P, 0.2, 0.8, 0.2, s * 1.28, 0.4, -1.1, MAU.go[1])
        for (const z of [1.62, 2.88]) BOX(P, 0.2, 0.9, 0.2, s * 2.0, 0.35, z, MAU.go[1])
      }
      CYL(P, 0.22, 0.17, 0.34, -1.45, Y_CAU + 0.17, 2.3, MAU.tuoi[2], 6)
    },
  },
  {
    ma: 'nuoc-sen', ten: 'Nước có lá sen', nhom: 'nuoc', nuoc: 'TPDX', rong: 6, khongNguoiMau: true,
    ve: (P, o) => {
      nuocNen(P); gonSong(P, o, 2)
      const cho = [[-1.7, -1.5], [1.3, -1.8], [0.1, 0.1], [-1.8, 1.6], [1.7, 1.3]]
      cho.forEach(([x, z], i) => {
        const px = x + rnd(o, -0.3, 0.3), pz = z + rnd(o, -0.3, 0.3), r = rnd(o, 0.55, 0.8)
        laSen(P, px, pz, r, rnd(o, 0, 360), o.pick([MAU.la[2], MAU.la[3], MAU.tuoi[3]]))
        if (i % 2 === 0) { BALL(P, 0.26, px, Y_NUOC + 0.2, pz, '#ffb3c7', 1, 0.8, 1); HAT(P, 0.13, px, Y_NUOC + 0.38, pz, MAU.vang) }
      })
    },
  },
  {
    ma: 'nuoc-thac', ten: 'Thác nhỏ', nhom: 'nuoc', nuoc: 'D', cao: 'X', rong: 6,
    // cùng dáng với bờ thẳng: nửa trên là mỏm đá cao 1 có suối chảy trên mặt, đổ xuống nửa dưới là nước
    ve: (P, o) => {
      BOX(P, O_DAT, 0.2, 3, 0, Y_NUOC - 0.1, 1.5, MAU.nuoc[0])
      BOX(P, O_DAT, CAO, 3, 0, CAO / 2 - 0.1, -1.5, MAU.da[1])
      for (const s of [-1, 1]) BOX(P, 2.1, 0.1, 3, s * 1.95, CAO - 0.05, -1.5, MAU.co[0])
      BOX(P, 1.8, 0.06, 3, 0, CAO - 0.07, -1.5, MAU.nuoc[0])
      BOX(P, 1.8, 0.98, 0.16, 0, 0.47, 0.08, MAU.nuoc[2])
      for (const x of [-0.5, 0.35]) BOX(P, 0.22, 0.9, 0.05, x, 0.5, 0.18, DAT.bot)
      TAM(P, O_DAT, NONG, 0, Y_NUOC + E, NONG / 2, MAU.nuoc[1]); TAM(P, O_DAT, BOT, 0, Y_NUOC + 2 * E, BOT / 2, DAT.bot)
      DA_GIAC(P, cung(0, 0.16, 1.5, 0, 180, 6), Y_NUOC + 3 * E, DAT.bot)
      for (const [r, x, z] of [[0.28, -0.5, 0.5], [0.34, 0.2, 0.65], [0.26, 0.78, 0.45]]) HAT(P, r, x, 0.13, z, DAT.bot, 1, 0.7, 1)
      BOX(P, 0.8, 0.55, 0.7, -1.5, 0.25, 0.42, MAU.da[0], 0.3); BOX(P, 0.6, 0.4, 0.6, 1.55, 0.18, 0.38, MAU.da[2], -0.4); BOX(P, 0.5, 0.3, 0.5, 2.3, 0.13, 0.9, MAU.da[0], 0.2)
      BOX(P, 1.2, 0.3, 0.1, -2.2, 0.55, 0.03, MAU.da[2]); BOX(P, 0.9, 0.25, 0.1, 2.3, 0.4, 0.03, MAU.da[0])
    },
  },

  // ═════════════ CAO – THẤP (4): nền cao 1; bậc và dốc thấp ở mép D, cao ở mép X ═════════════
  {
    ma: 'cao-bac', ten: 'Bậc thang', nhom: 'cao-thap', noi: 'DX', cao: 'X', rong: 6,
    // năm bậc đá, mỗi bậc cao 0,2 sâu 1,2; hai bên là dải dốc cỏ cùng độ dốc với ô dốc thoải
    ve: (P) => {
      for (let i = 0; i < 5; i++) { const h = 0.2 * (i + 1); BOX(P, 4.8, h + 0.1, 1.2, 0, (h - 0.1) / 2, 2.4 - i * 1.2, MAU.da[3]) }
      for (const s of [-1, 1]) docCo(P, 0.6, s * 2.7)
    },
  },
  {
    ma: 'cao-doc', ten: 'Dốc thoải', nhom: 'cao-thap', noi: 'DX', cao: 'X', rong: 6,
    // lối đất lên dốc có bốn thanh gỗ chặn ngang làm bậc: nhìn từ trên xuống vẫn thấy đây là dốc
    ve: (P) => {
      docCo(P, O_DAT, 0); NEM(P, 2.2, 0, 3, -3, Y_CO + 0.05, CAO + 0.02, DAT.nau[0])
      for (let i = 0; i < 4; i++) { const z = 2.1 - i * 1.4; BOX(P, 2.5, 0.16, 0.2, 0, Y_CO + 0.05 + (3 - z) / 6 * (CAO - 0.03 - Y_CO), z, MAU.go[1]) }
    },
  },
  {
    ma: 'cao-vach', ten: 'Vách đất', nhom: 'cao-thap', cao: 'TPDX', mat: 'D', rong: 6,
    // ô nền cao có MẶT ĐỨNG trang trí quay về phía D: đá lộ, vỉa đất nhạt, cỏ rủ. Dùng cho hàng ngoài cùng của vùng cao.
    ve: (P, o) => {
      caoThan(P, 2.88); caoMat(P); mangCo(P, o, 1, CAO)
      BOX(P, O_DAT, 0.1, 0.08, 0, 0.45, 2.92, DAT.nau[1])
      BOX(P, 0.9, 0.42, 0.12, -1.7, 0.2, 2.94, MAU.da[1]); BOX(P, 0.6, 0.3, 0.12, 0.5, 0.66, 2.94, MAU.da[2]); BOX(P, 1.1, 0.34, 0.12, 2.0, 0.16, 2.94, MAU.da[0])
      for (const x of [-2.4, -0.5, 1.4]) BOX(P, 0.36, rnd(o, 0.16, 0.3), 0.1, x + rnd(o, -0.2, 0.2), 0.8, 2.95, MAU.co[3])
    },
  },
  {
    ma: 'cao-nen', ten: 'Ô nền cao', nhom: 'cao-thap', cao: 'TPDX', rong: 6,
    ve: (P, o) => { caoThan(P); caoMat(P); mangCo(P, o, 2, CAO) },
  },

  // ═════════════ RÌA (4): vật dài 6 nằm dọc mép D của ô (z từ 2,3 đến 3) ═════════════
  {
    ma: 'ria-hang-rao', ten: 'Hàng rào phố', nhom: 'ria', rong: 6,
    // hàng rào cọc trắng (phần trắng nhận màu); cọc cách nhau 0,5 nên nối ô sau vẫn đều nhịp
    ve: (P) => {
      for (const y of [0.32, 0.68]) BOX(P, O_DAT, 0.09, 0.07, 0, y, 2.78, MAU.trang)
      for (let i = 0; i < 12; i++) { const h = i % 2 ? 0.8 : 0.95; BOX(P, 0.24, h, 0.07, -2.75 + i * 0.5, h / 2, 2.85, MAU.trang) }
    },
  },
  {
    ma: 'ria-ke-da', ten: 'Bờ kè đá', nhom: 'ria', rong: 6,
    ve: (P, o) => {
      // sáu tảng đá cao thấp, mỗi tảng dài 1; tảng thứ hai một lượt có viên đá nhỏ đội đầu, hai búi rêu
      for (let i = 0; i < 6; i++) {
        const h = rnd(o, 0.42, 0.78), d = rnd(o, 0.5, 0.66)
        BOX(P, 1, h, d, -2.5 + i, h / 2, 3 - d / 2 - 0.02, MAU.da[(i * 2) % 3])
        if (i % 2 === 0) BOX(P, rnd(o, 0.45, 0.7), 0.2, 0.4, -2.5 + i + rnd(o, -0.15, 0.15), h + 0.1, 2.7, MAU.da[3])
        else if (i !== 3) HAT(P, 0.2, -2.5 + i + rnd(o, -0.2, 0.2), h + 0.04, 2.7, MAU.la[3], 1.3, 0.6, 1)
      }
    },
  },
  {
    ma: 'ria-bon-cay', ten: 'Bồn cây dọc vỉa hè', nhom: 'ria', rong: 6,
    ve: (P, o) => {
      BOX(P, 5.8, 0.42, 0.7, 0, 0.21, 2.62, MAU.da[3])
      BOX(P, 5.5, 0.06, 0.44, 0, 0.44, 2.62, DAT.nau[1])
      for (const x of [-2.1, -0.7, 0.7, 2.1]) BALL(P, 0.42, x + rnd(o, -0.1, 0.1), 0.72, 2.62, o.pick(MAU.la), 1, 0.85, 0.8)
      for (const x of [-1.4, 0, 1.4]) HAT(P, 0.17, x, 0.64, 2.62, o.pick(DAT.hoa))
    },
  },
  {
    ma: 'ria-lan-can', ten: 'Lan can cầu', nhom: 'ria', rong: 6,
    // ba trụ gỗ đầu tròn cách nhau 2, hai thanh ngang; nối ô sau vẫn đều nhịp
    ve: (P) => {
      for (const x of [-2, 0, 2]) { BOX(P, 0.22, 0.95, 0.22, x, 0.475, 2.82, MAU.go[1]); BALL(P, 0.17, x, 1.08, 2.82, MAU.vang) }
      BOX(P, O_DAT, 0.1, 0.16, 0, 0.88, 2.82, MAU.go[3]); BOX(P, O_DAT, 0.07, 0.1, 0, 0.5, 2.82, MAU.go[3])
    },
  },

  // ═════════════ THÀNH PHỐ (8, đợt 5): đường, vỉa hè, quảng trường. Vỉa hè và làn xe đạp cao bằng viền đường ═════════════
  {
    ma: 'duong-hai-lan', ten: 'Đường hai làn có vạch giữa', nhom: 'duong', noi: 'TP', rong: 6,
    // như đường thẳng; vạch đứt giữa đường dài 1 cách 1 (ô sau nối đúng nhịp, cùng nhịp với mặt cầu vượt của giao-thong.js), hai vạch liền sát viền
    ve: (P) => {
      duong(P, 'TP')
      for (const x of [-2, 0, 2]) TAM(P, 1.0, 0.18, x, Y_DUONG + E, 0, MAU.vang)
      for (const s of [-1, 1]) TAM(P, O_DAT, 0.1, 0, Y_DUONG + E, s * 2.45, MAU.kem)
    },
  },
  {
    ma: 'dat-via-he', ten: 'Vỉa hè lát', nhom: 'nen', rong: 6, khongNguoiMau: true,
    ve: (P, o) => viaHe(P, o),
  },
  {
    ma: 'dat-via-he-bon-cay', ten: 'Vỉa hè có bồn cây', nhom: 'nen', rong: 6,
    // giữa ô là bồn đất vuông cạnh 2,2 có gờ đá, trong bồn một bụi cây thấp và ba khóm hoa; cây to thì phố trồng thêm vào giữa bồn
    ve: (P, o) => {
      viaHe(P, o, 1)
      BOX(P, 2.2, 0.16, 2.2, 0, Y_VIEN + 0.08, 0, MAU.da[3]); BOX(P, 1.8, 0.06, 1.8, 0, Y_VIEN + 0.17, 0, DAT.nau[1])
      BALL(P, 0.6, 0, Y_VIEN + 0.52, 0, o.pick(MAU.la), 1, 0.75, 1)
      for (const [x, z] of [[-0.62, 0.58], [0.64, -0.5], [0.52, 0.62]]) HAT(P, 0.16, x, Y_VIEN + 0.32, z, o.pick(DAT.hoa))
    },
  },
  {
    ma: 'duong-xe-dap', ten: 'Làn xe đạp', nhom: 'duong', noi: 'TP', rong: 6,
    // nền cao bằng vỉa hè; làn xanh rộng 2,4 chạy giữa ô dọc trục x, hai vạch mép liền, vạch đứt giữa làn cùng nhịp với đường hai làn; giữa ô vẽ hình chiếc xe đạp (hai bánh, khung, ghi đông, yên)
    ve: (P) => {
      NEN(P, Y_VIEN, DAT.via[0])
      TAM(P, O_DAT, 2.4, 0, Y_VIEN + E, 0, DAT.lanXe)
      for (const s of [-1, 1]) { TAM(P, O_DAT, 0.06, 0, Y_VIEN + E, s * 2.1, DAT.via[2]); TAM(P, O_DAT, 0.1, 0, Y_VIEN + 2 * E, s * 1.15, MAU.kem) }
      for (const x of [-2, 2]) TAM(P, 1.0, 0.1, x, Y_VIEN + 2 * E, 0, MAU.kem)
      const y = Y_VIEN + 2 * E, sau = [-0.5, 0.28], truoc = [0.5, 0.28], dia = [-0.08, 0.28], yen = [-0.21, -0.26], co = [0.35, -0.22]
      for (const [x, z] of [sau, truoc]) { DA_GIAC(P, tron(x, z, 0.3, 8), y, MAU.kem); DA_GIAC(P, tron(x, z, 0.19, 8), y + E, DAT.lanXe) }
      for (const [a, b] of [[sau, dia], [dia, yen], [sau, yen], [yen, co], [dia, co], [truoc, [0.3, -0.4]], [[0.18, -0.42], [0.42, -0.38]], [[-0.34, -0.3], [-0.1, -0.3]]]) vach(P, a, b, 0.07, y + 2 * E, MAU.kem)
    },
  },
  {
    ma: 'duong-bung-binh', ten: 'Bùng binh', nhom: 'duong', noi: 'TPDX', rong: 6,
    // ngã tư có đảo tròn ở giữa: gờ đá bán kính 1,25, trong là cỏ, một bụi cây và ba khóm hoa; quanh đảo một vòng vạch đứt và bốn mũi tên chỉ chiều đi vòng (ngược chiều kim đồng hồ khi nhìn từ trên)
    ve: (P, o) => {
      duong(P, 'TPDX')
      TRU_DG(P, tron(0, 0, 1.25, 10), Y_DUONG, Y_VIEN + 0.1, MAU.vien); DA_GIAC(P, tron(0, 0, 1.0, 10), Y_VIEN + 0.1 + E, MAU.co[1])
      BALL(P, 0.5, 0, Y_VIEN + 0.52, 0, o.pick(MAU.la), 1, 0.9, 1)
      for (let i = 0; i < 3; i++) { const a = i * 2.1 + rnd(o, 0, 0.6); HAT(P, 0.15, 0.7 * Math.cos(a), Y_VIEN + 0.24, 0.7 * Math.sin(a), o.pick(DAT.hoa)) }
      for (let i = 0; i < 8; i++) { const a = (i + 0.5) * Math.PI / 4; TAM(P, 0.5, 0.1, 1.6 * Math.cos(a), Y_DUONG + E, 1.6 * Math.sin(a), MAU.kem, Math.PI / 2 - a) }
      for (let i = 0; i < 4; i++) {
        const a = (i + 0.5) * Math.PI / 2, cx = 2.15 * Math.cos(a), cz = 2.15 * Math.sin(a), tx = Math.sin(a), tz = -Math.cos(a), nx = Math.cos(a), nz = Math.sin(a)
        DA_GIAC(P, [[cx + tx * 0.36, cz + tz * 0.36], [cx - tx * 0.2 + nx * 0.24, cz - tz * 0.2 + nz * 0.24], [cx - tx * 0.2 - nx * 0.24, cz - tz * 0.2 - nz * 0.24]], Y_DUONG + E, MAU.kem)
      }
    },
  },
  {
    ma: 'dat-quang-truong', ten: 'Quảng trường lát hoa văn', nhom: 'nen', rong: 6, khongNguoiMau: true,
    // cùng màu cùng mức với `dat-gach`: khung viền, giữa ô là sao tám cánh lồng hai lớp, bốn góc bốn viên trám. Đặt xen giữa các ô gạch làm điểm nhấn hoặc lát liền cả mảng
    ve: (P) => {
      NEN(P, Y_GACH, MAU.gach[0])
      for (const s of [-1, 1]) { TAM(P, 5.3, 0.16, 0, Y_GACH + E, s * 2.57, MAU.gach[1]); TAM(P, 0.16, 4.98, s * 2.57, Y_GACH + E, 0, MAU.gach[1]) }
      TAM(P, 3.0, 3.0, 0, Y_GACH + E, 0, DAT.hoaVan[0]); TAM(P, 3.0, 3.0, 0, Y_GACH + 1.5 * E, 0, DAT.hoaVan[0], Math.PI / 4)
      DA_GIAC(P, tron(0, 0, 1.25, 8, 22.5), Y_GACH + 3 * E, MAU.gach[0])
      TAM(P, 1.1, 1.1, 0, Y_GACH + 4 * E, 0, DAT.hoaVan[1]); TAM(P, 1.1, 1.1, 0, Y_GACH + 4.5 * E, 0, DAT.hoaVan[1], Math.PI / 4)
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) TAM(P, 0.6, 0.6, sx * 2.0, Y_GACH + E, sz * 2.0, DAT.hoaVan[1], Math.PI / 4)
    },
  },
  {
    ma: 'duong-bai-do', ten: 'Bãi đỗ xe có vạch', nhom: 'duong', noi: 'TPD', rong: 6,
    // mặt đường phủ kín ô, viền ở mép X. Hai chỗ đỗ rộng 3 quay đầu vào mép X: một vạch giữa ô và hai nửa vạch ở mép T, P (ô bên cạnh ghép thành vạch đủ), mỗi chỗ một gờ chặn bánh.
    // Dải z từ 1,5 đến 3 để trống làm lối xe ra vào: đặt sát một ô đường có lối rẽ, hoặc xếp nhiều ô thành dãy.
    ve: (P) => {
      NEN(P, Y_DUONG, MAU.duong); vienCanh(P, 'X')
      TAM(P, 0.16, 4.2, 0, Y_DUONG + 2 * E, -0.6, MAU.kem)
      for (const s of [-1, 1]) {
        TAM(P, 2.76, 4.2, s * 1.46, Y_DUONG + E, -0.6, DAT.choDo)                                               // mặt chỗ đỗ sẫm hơn mặt đường một chút
        TAM(P, 0.08, 4.2, s * 2.96, Y_DUONG + 2 * E, -0.6, MAU.kem); BOX(P, 1.6, 0.14, 0.3, s * 1.5, Y_DUONG + 0.07, -2.15, MAU.vang)
      }
      TAM(P, 1.1, 0.14, -0.25, Y_DUONG + E, 2.25, MAU.kem); DA_GIAC(P, [[0.75, 2.25], [0.25, 1.97], [0.25, 2.53]], Y_DUONG + E, MAU.kem)   // mũi tên chỉ chiều chạy ở lối ra vào
    },
  },
  {
    ma: 'duong-phan-cach', ten: 'Đường có dải phân cách', nhom: 'duong', noi: 'TP', rong: 6,
    // đường thẳng, giữa đường là dải phân cách rộng 0,9 chạy suốt ô (ô sau nối liền): gờ đá, trong trồng cỏ, ba bụi cây thấp và hai khóm hoa; mỗi bên còn một làn rộng 2,25
    ve: (P, o) => {
      duong(P, 'TP')
      BOX(P, O_DAT, 0.2, 0.9, 0, Y_DUONG + 0.1, 0, MAU.vien); TAM(P, O_DAT, 0.56, 0, Y_DUONG + 0.2 + E, 0, MAU.co[1])
      for (const x of [-2, 0, 2]) BALL(P, 0.36, x + rnd(o, -0.15, 0.15), Y_DUONG + 0.42, 0, o.pick(MAU.la), 1.1, 0.75, 0.8)
      for (const x of [-1, 1]) HAT(P, 0.14, x, Y_DUONG + 0.32, 0, o.pick(DAT.hoa))
      for (const s of [-1, 1]) TAM(P, O_DAT, 0.1, 0, Y_DUONG + E, s * 2.45, MAU.kem)
    },
  },

  // ═════════════ BỜ VÀ BẬC (8, đợt 5) ═════════════
  {
    ma: 'nuoc-bo-co', ten: 'Bờ cỏ giáp nước', nhom: 'nuoc', nuoc: 'D', rong: 6,
    // cùng dáng với bờ thẳng: nửa trên là cỏ, nửa dưới là nước, mép bờ là gờ đất; ao làng, hồ trong công viên
    ve: (P, o) => {
      boCoThang(P)
      TAM(P, rnd(o, 1.2, 1.9), rnd(o, 0.7, 1.1), rnd(o, -1.8, 1.8), Y_CO + E, rnd(o, -2.0, -1.3), o.pick(MAU.co.slice(1)), rnd(o, -0.4, 0.4))
      for (let i = 0; i < 2; i++) khomCo(P, rnd(o, -2.6, 2.6), Y_CO, rnd(o, -0.9, -0.55), i)
      TAM(P, rnd(o, 0.8, 1.4), 0.15, rnd(o, -2.0, 2.0), Y_NUOC + 3 * E, rnd(o, 1.6, 2.6), DAT.song)
    },
  },
  {
    ma: 'nuoc-goc-loi-co', ten: 'Góc lồi bờ cỏ', nhom: 'nuoc', nuoc: 'PD', rong: 6,
    // như góc bờ lồi: cỏ chỉ còn một phần tư hình tròn ở góc trên trái (T, X), nước ôm quanh; gờ đất chạy theo cung
    ve: (P, o) => {
      TRU_DG(P, [[3, -3], [3, 3], [-3, 3], ...cung(-3, -3, 3, 90, 0, 6)], Y_NUOC - 0.2, Y_NUOC, MAU.nuoc[0])
      TRU_DG(P, [[-3, -3], ...cung(-3, -3, 3, 0, 90, 6)], Y_CO - 0.2, Y_CO, MAU.co[0])
      DA_GIAC(P, daiCung(-3, -3, 3, 3 + NONG, 0, 90, 6), Y_NUOC + E, MAU.nuoc[1])
      TRU_DG(P, daiCung(-3, -3, 3 - GO_BO, 3, 0, 90, 6), Y_CO - 0.1, Y_VIEN, DAT.nau[1])
      khomCo(P, rnd(o, -2.5, -1.9), Y_CO, rnd(o, -2.5, -1.9))
      gonSong(P, o, 2, 1.7, 2.5)
    },
  },
  {
    ma: 'nuoc-goc-lom-co', ten: 'Góc lõm bờ cỏ', nhom: 'nuoc', nuoc: 'PD', goc: 'lom', rong: 6,
    // như góc bờ lõm: nước chỉ là một phần tư hình tròn ở góc dưới phải (P, D), còn lại là cỏ; gờ đất chạy theo cung
    ve: (P, o) => {
      TRU_DG(P, [[3, 3], ...cung(3, 3, 3, 180, 270, 6)], Y_NUOC - 0.2, Y_NUOC, MAU.nuoc[0])
      TRU_DG(P, [[-3, -3], [3, -3], ...cung(3, 3, 3, 270, 180, 6), [-3, 3]], Y_CO - 0.2, Y_CO, MAU.co[0])
      DA_GIAC(P, daiCung(3, 3, 3 - NONG, 3, 180, 270, 6), Y_NUOC + E, MAU.nuoc[1])
      TRU_DG(P, daiCung(3, 3, 3, 3 + GO_BO, 180, 270, 6), Y_CO - 0.1, Y_VIEN, DAT.nau[1])
      TAM(P, rnd(o, 1.1, 1.7), rnd(o, 0.7, 1.0), rnd(o, -1.8, -1.0), Y_CO + E, rnd(o, -1.8, -1.0), o.pick(MAU.co.slice(1)), rnd(o, 0, 3.1))
      khomCo(P, rnd(o, -0.9, -0.3), Y_CO, rnd(o, -0.9, -0.3), 1)
    },
  },
  {
    ma: 'cao-bac-hep', ten: 'Bậc đất hẹp lên nương', nhom: 'cao-thap', noi: 'DX', cao: 'X', rong: 6,
    // sườn hai thửa: dải z từ 2,1 đến 3 là cỏ mức đất, thửa dưới cao 0,5 (z từ −0,2 đến 2,1), thửa trên cao 1 (z từ −3 đến −0,2) — ĐÚNG mặt cắt của ô ruộng bậc thang (viet-nam.js)
    // ⇒ xếp cạnh ruộng bậc thang thì các thửa chạy liền. Giữa ô là lối đất rộng 1,4: trước mỗi vách ba bậc đất, mũi bậc chặn bằng thanh gỗ.
    ve: (P, o) => {
      BOX(P, O_DAT, 0.2, 0.9, 0, Y_CO - 0.1, 2.55, MAU.co[0])
      BOX(P, O_DAT, 0.5, 2.3, 0, 0.15, 0.95, DAT.nau[1]); BOX(P, O_DAT, 0.1, 2.3, 0, 0.45, 0.95, MAU.co[0])
      BOX(P, O_DAT, 1.0, 2.8, 0, 0.4, -1.6, DAT.nau[1]); BOX(P, O_DAT, 0.1, 2.8, 0, CAO - 0.05, -1.6, MAU.co[0])
      TAM(P, 1.3, 1.4, 0, 0.5 + E, 1.4, DAT.nau[0]); TAM(P, 1.3, 2.8, 0, CAO + E, -1.6, DAT.nau[0])
      for (const [z0, y0] of [[2.1, 0], [-0.2, 0.5]]) for (let i = 0; i < 3; i++) {
        const dinh = y0 + (i + 1) / 6, zTruoc = z0 + 0.9 - 0.3 * i
        BOX(P, 1.4, dinh - y0 + 0.05, 0.3, 0, (dinh + y0 - 0.05) / 2, zTruoc - 0.15, DAT.nau[0])
        BOX(P, 1.52, 0.09, 0.09, 0, dinh - 0.015, zTruoc - 0.05, MAU.go[1])
      }
      for (const [x, y, z] of [[rnd(o, 1.2, 2.6), 0.5, 1.95], [rnd(o, -2.6, -1.2), CAO, -0.4]]) khomCo(P, x, y, z)
    },
  },
  {
    ma: 'cao-doc-cau', ten: 'Dốc lên cầu vượt', nhom: 'cao-thap', noi: 'DX', cao: 'X', matCau: 4, rong: 6,
    // thấp ở mép D (mặt đường 0,03), lên tới 4 ở mép X = mặt cầu `matCau` của `gt-cau-vuot` (giao-thong.js). Cầu vượt chạy dọc trục x nên dốc phải xoay 90° rồi đặt sát đầu cầu.
    // Mặt đường rộng 5,4 như mặt cầu; gờ chắn rộng 0,3 hai bên cao dần từ mức viền đường lên bằng gờ cầu (trên mặt cầu 0,5); lan can và vạch đứt cùng nhịp với cầu. Thân dốc đặc.
    ve: (P) => {
      const H = 4, yD = (z) => Y_DUONG + (H - Y_DUONG) * (3 - z) / 6, yG = (z) => Y_VIEN + (H + 0.5 - Y_VIEN) * (3 - z) / 6
      NEM(P, O_DAT, 0, 3, -3, Y_DUONG - 0.02, H - 0.02, MAU.da[3])
      NEM2(P, 5.4, 0, 3, -3, Y_DUONG - 0.02, Y_DUONG, H - 0.02, H, MAU.duong)
      for (const z of [2, 0, -2]) NEM2(P, 0.16, 0, z + 0.5, z - 0.5, yD(z + 0.5), yD(z + 0.5) + E, yD(z - 0.5), yD(z - 0.5) + E, MAU.kem)
      for (const s of [-1, 1]) {
        NEM2(P, 0.3, s * 2.85, 3, -3, Y_DUONG - 0.02, Y_VIEN, H - 0.02, H + 0.5, MAU.vien)
        THANH(P, [s * 2.85, yG(2.9) + 0.36, 2.9], [s * 2.85, yG(-2.9) + 0.36, -2.9], 0.08, MAU.kimLoai)
        for (const z of [2, 0, -2]) BOX(P, 0.1, 0.4, 0.1, s * 2.85, yG(z) + 0.18, z, MAU.kimLoai)
      }
    },
  },
  {
    ma: 'nuoc-bo-sa-mac', ten: 'Bờ cát sa mạc giáp nước', nhom: 'nuoc', nuoc: 'D', rong: 6,
    // bờ ốc đảo: cùng dáng, cùng màu cát, cùng mức với bờ thẳng `nuoc-bo` nhưng nước lặng không có bọt sóng; sát mép là dải cát ướt sẫm màu, trên bờ có gợn cát, một khóm sậy và hai hòn đá
    ve: (P, o) => {
      BOX(P, O_DAT, 0.2, 3, 0, Y_CAT - 0.1, -1.5, MAU.cat); BOX(P, O_DAT, 0.2, 3, 0, Y_NUOC - 0.1, 1.5, MAU.nuoc[0])
      TAM(P, O_DAT, NONG, 0, Y_NUOC + E, NONG / 2, MAU.nuoc[1])
      TAM(P, O_DAT, 0.5, 0, Y_CAT + E, -0.25, DAT.catUot)
      for (let i = 0; i < 3; i++) TAM(P, rnd(o, 1.3, 2.2), 0.15, rnd(o, -1.7, 1.7), Y_CAT + E, -2.5 + i * 0.75 + rnd(o, -0.1, 0.1), DAT.catDam, rnd(o, -0.2, 0.2))
      const x = rnd(o, -2.2, 2.2)
      for (let i = 0; i < 3; i++) GAI(P, [x + (i - 1) * 0.16, Y_CAT, -0.45], [x + (i - 1) * 0.26, Y_CAT + rnd(o, 0.55, 0.85), -0.5], 0.09, MAU.la[1 + i % 2], 3)
      for (let i = 0; i < 2; i++) HAT(P, rnd(o, 0.18, 0.26), rnd(o, -2.5, 2.5), Y_CAT + 0.05, rnd(o, -1.6, -0.8), o.pick(MAU.da), 1.2, 0.6, 1)
    },
  },
  {
    ma: 'nuoc-bo-da', ten: 'Bờ đá giáp nước', nhom: 'nuoc', nuoc: 'D', rong: 6,
    // cùng họ bờ cỏ; mép nước kè sáu tảng đá cao thấp (mỗi tảng dài chừng 1), ba tảng có viên đá nhỏ đội đầu, hai búi rêu, hai hòn đá nằm dưới nước nông
    ve: (P, o) => {
      boCoThang(P)
      for (let i = 0; i < 6; i++) {
        const x = -2.5 + i, h = rnd(o, 0.3, 0.62)
        BOX(P, rnd(o, 0.78, 0.86), h + 0.1, rnd(o, 0.6, 0.72), x, (h - 0.1) / 2, rnd(o, -0.12, 0.06), MAU.da[(i * 2) % 3], rnd(o, -0.14, 0.14))
        if (i % 2) BOX(P, rnd(o, 0.36, 0.5), 0.18, 0.36, x + rnd(o, -0.12, 0.12), h + 0.09, -0.05, MAU.da[3], rnd(o, -0.5, 0.5))
        else if (i) HAT(P, 0.2, x + rnd(o, -0.15, 0.15), h + 0.04, -0.1, MAU.la[3], 1.3, 0.6, 1)
      }
      for (let i = 0; i < 2; i++) HAT(P, rnd(o, 0.26, 0.36), rnd(o, -2.4, 2.4), Y_NUOC + 0.04, rnd(o, 0.6, 0.95), MAU.da[i], 1.2, 0.55, 1)
    },
  },
  {
    ma: 'nuoc-ben-da', ten: 'Bến đá ra thuyền', nhom: 'nuoc', noi: 'X', nuoc: 'D', rong: 6,
    // cùng họ bờ cỏ. Lối đá lát từ mép X ra bến; bến là khối đá rộng 2,6 nhô ra nước, mặt cao 0,3 (bằng cầu gỗ), cuối bến một bậc thấp sát mặt nước để bước xuống thuyền, hai cọc buộc thuyền
    ve: (P) => {
      boCoThang(P)
      TAM(P, 1.8, 1.9, 0, Y_CO + E, -2.05, MAU.da[3]); for (const z of [-2.4, -1.75]) TAM(P, 1.8, 0.06, 0, Y_CO + 2 * E, z, MAU.da[2])
      BOX(P, 2.2, 0.26, 0.5, 0, 0.03, -0.9, MAU.da[2])                          // bậc lên bến, mặt cao 0,16
      BOX(P, 2.6, 0.5, 3.3, 0, Y_CAU - 0.25, 1.0, MAU.da[1])                    // thân bến, z từ −0,65 đến 2,65
      TAM(P, 2.3, 3.0, 0, Y_CAU + E, 1.0, MAU.da[2]); for (const z of [0.1, 1.0, 1.9]) TAM(P, 2.3, 0.06, 0, Y_CAU + 2 * E, z, MAU.da[0])
      BOX(P, 2.6, 0.3, 0.35, 0, 0, 2.825, MAU.da[0])                            // bậc thấp cuối bến, mặt cao 0,15
      for (const s of [-1, 1]) { CYL(P, 0.14, 0.18, 0.42, s * 1.0, Y_CAU + 0.21, 2.2, MAU.go[1], 6); CYL(P, 0.2, 0.2, 0.08, s * 1.0, Y_CAU + 0.3, 2.2, MAU.kem, 6) }
    },
  },

  // ═════════════ NỀN THEO CHỖ (8, đợt 5) ═════════════
  {
    ma: 'dat-san-dat', ten: 'Sân đất nện', nhom: 'nen', rong: 6, khongNguoiMau: true,
    // đất nện phẳng, sáng và sạch hơn đất nâu: ba mảng đất nhạt, bốn vệt chổi quét, một hòn sỏi; mức đất 0,02
    ve: (P, o) => {
      NEN(P, Y_CO, DAT.datNen[0])
      for (let i = 0; i < 3; i++) TAM(P, rnd(o, 1.4, 2.2), rnd(o, 0.9, 1.4), rnd(o, -1.6, 1.6), Y_CO + E, rnd(o, -1.6, 1.6), DAT.datNen[1], rnd(o, 0, 3.1))
      for (let i = 0; i < 4; i++) TAM(P, rnd(o, 0.9, 1.6), 0.07, rnd(o, -2.0, 2.0), Y_CO + 2 * E, rnd(o, -2.4, 2.4), DAT.datNen[2], rnd(o, -0.3, 0.3))
      HAT(P, 0.14, rnd(o, -2.4, 2.4), Y_CO + 0.04, rnd(o, -2.4, 2.4), MAU.da[1], 1.2, 0.5, 1)
    },
  },
  {
    ma: 'dat-tham-hoa', ten: 'Thảm hoa', nhom: 'nen', rong: 6, khongNguoiMau: true,
    // bốn luống hoa chạy dọc trục x cách nhau 1,5 (ô sau nối đúng luống), mỗi luống một màu: bốn bông to so le và ba cánh hoa nhỏ nằm sát lá
    ve: (P, o) => {
      NEN(P, Y_CO, MAU.co[0])
      const b = Math.floor(o.R() * 6)
      for (let k = 0; k < 4; k++) {
        const z = -2.25 + k * 1.5, c = DAT.hoa[(b + k) % 6], le = k % 2 ? 0.38 : -0.38
        TAM(P, O_DAT, 1.0, 0, Y_CO + E, z, MAU.la[3])
        for (let i = 0; i < 4; i++) HAT(P, 0.25, -2.25 + i * 1.5 + le, Y_CO + 0.17, z + rnd(o, -0.18, 0.18), c, 1, 0.7, 1)
        for (let i = 0; i < 3; i++) TAM(P, 0.3, 0.3, -1.5 + i * 1.5 + le + rnd(o, -0.15, 0.15), Y_CO + 2 * E, z + rnd(o, -0.25, 0.25), c, Math.PI / 4)
      }
    },
  },
  {
    ma: 'dat-soi', ten: 'Bãi sỏi', nhom: 'nen', rong: 6, khongNguoiMau: true,
    // nền sỏi xám ngà: ba mảng sỏi nhạt, mười hai viên sỏi dẹt đậm nhạt nằm sát mặt và năm viên nổi; mức đất 0,02
    ve: (P, o) => {
      NEN(P, Y_CO, DAT.soi[0])
      for (let i = 0; i < 3; i++) TAM(P, rnd(o, 1.2, 1.9), rnd(o, 0.8, 1.2), rnd(o, -1.7, 1.7), Y_CO + E, rnd(o, -1.7, 1.7), DAT.soi[2], rnd(o, 0, 3.1))
      for (let i = 0; i < 12; i++) TAM(P, rnd(o, 0.3, 0.55), rnd(o, 0.24, 0.4), rnd(o, -2.6, 2.6), Y_CO + 2 * E, rnd(o, -2.6, 2.6), o.pick([DAT.soi[1], DAT.soi[3], DAT.soi[3]]), rnd(o, 0, 3.1))
      for (let i = 0; i < 5; i++) HAT(P, rnd(o, 0.16, 0.26), rnd(o, -2.5, 2.5), Y_CO + 0.05, rnd(o, -2.5, 2.5), o.pick(MAU.da), 1.3, 0.5, 1)
    },
  },
  {
    ma: 'dat-san-cau-tau', ten: 'Sàn gỗ cầu tàu', nhom: 'nen', nuoc: 'TPDX', matSan: 0.3, rong: 6, khongNguoiMau: true,
    // sàn ván phủ kín ô ở độ cao 0,3 (bằng cầu gỗ và bến gỗ ⇒ nối thẳng), dưới là nước. Ván chạy dọc trục z, mỗi tấm rộng 1 như ván cầu gỗ; bốn cọc ở bốn góc nằm dưới sàn, ô ở rìa mảng sàn thì lộ cọc
    ve: (P, o) => {
      nuocNen(P)
      BOX(P, O_DAT, 0.12, O_DAT, 0, Y_CAU - 0.06, 0, MAU.go[4])
      for (let k = 1; k < 6; k += 2) TAM(P, 1, O_DAT, -2.5 + k, Y_CAU + E, 0, MAU.go[3])
      for (let k = 1; k < 6; k++) TAM(P, 0.06, O_DAT, -3 + k, Y_CAU + 2 * E, 0, MAU.go[2])
      for (let k = 0; k < 6; k++) TAM(P, 1, 0.06, -2.5 + k, Y_CAU + 2 * E, rnd(o, -2.6, 2.6), MAU.go[2])
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) BOX(P, 0.3, 0.34, 0.3, sx * 2.6, 0.07, sz * 2.6, MAU.go[1])
    },
  },
  {
    ma: 'dat-hoi-cho', ten: 'Nền lát hội chợ', nhom: 'nen', rong: 6, khongNguoiMau: true,
    // cùng màu cùng mức với `dat-gach`; bốn viên trám to bốn màu kẹo cách nhau 3 (ô sau nối đúng nhịp), lòng trám để màu nền, giữa ô một viên trám nhỏ
    ve: (P, o) => {
      NEN(P, Y_GACH, MAU.gach[0])
      const b = Math.floor(o.R() * 4)
      for (let ix = 0; ix < 2; ix++) for (let iz = 0; iz < 2; iz++) {
        const x = -1.5 + ix * 3, z = -1.5 + iz * 3
        TAM(P, 1.9, 1.9, x, Y_GACH + E, z, DAT.hoiCho[(ix + iz * 2 + b) % 4], Math.PI / 4); TAM(P, 0.85, 0.85, x, Y_GACH + 2 * E, z, MAU.gach[0], Math.PI / 4)
      }
      TAM(P, 0.7, 0.7, 0, Y_GACH + E, 0, MAU.gach[1], Math.PI / 4)
    },
  },
  {
    ma: 'duong-da-buoc', ten: 'Cỏ có lối đá bước', nhom: 'duong', noi: 'TP', rong: 6,
    // bốn phiến đá dẹt cách nhau 1,5 chạy giữa ô, so le hai bên tim lối (ô sau nối đúng nhịp); nối được với lối mòn đất
    ve: (P, o) => {
      NEN(P, Y_CO, MAU.co[0]); mangCo(P, o, 1)
      for (let i = 0; i < 4; i++) {
        const x = -2.25 + i * 1.5, z = (i % 2 ? 0.28 : -0.28) + rnd(o, -0.08, 0.08), r = rnd(o, 0.5, 0.6)
        TRU_DG(P, tron(x, z, r, 6, rnd(o, 0, 60)).map(([px, pz], k) => [x + (px - x) * (k % 2 ? 1 : 0.86), z + (pz - z) * 0.82]), Y_CO, Y_CO + 0.07, o.pick([MAU.da[3], MAU.da[2], MAU.da[3]]))
      }
      for (let i = 0; i < 2; i++) khomCo(P, rnd(o, -2.4, 2.4), Y_CO - 0.08, (i ? 1 : -1) * rnd(o, 1.3, 2.3), i)
    },
  },
  {
    ma: 'dat-cat-choi', ten: 'Cát bãi chơi', nhom: 'nen', rong: 6, khongNguoiMau: true,
    // cùng màu cùng mức với `dat-cat` ⇒ lát lẫn được; mặt cát có hai vòng cát mịn sáng màu, một lâu đài cát nhỏ, một cái xô và năm dấu chân
    ve: (P, o) => {
      NEN(P, Y_CAT, MAU.cat)
      for (let i = 0; i < 2; i++) DA_GIAC(P, tron(rnd(o, -1.5, 1.5), rnd(o, -1.5, 1.5), rnd(o, 0.9, 1.3), 8), Y_CAT + E, DAT.catSang)
      const lx = rnd(o, -1.9, 1.9), lz = rnd(o, -2.0, -0.2), bx = lx + (lx > 0 ? -0.85 : 0.85)
      CYL(P, 0.3, 0.4, 0.3, lx, Y_CAT + 0.15, lz, DAT.catDam, 6); CYL(P, 0, 0.2, 0.26, lx, Y_CAT + 0.43, lz, DAT.catDam, 4)
      CYL(P, 0.2, 0.15, 0.3, bx, Y_CAT + 0.15, lz + 0.5, o.pick(MAU.tuoi), 6)
      const x0 = rnd(o, -2.3, 0.4), z0 = rnd(o, 1.3, 2.4)
      for (let k = 0; k < 5; k++) TAM(P, 0.26, 0.13, x0 + k * 0.42, Y_CAT + 2 * E, z0 + (k % 2 ? 0.12 : -0.12), DAT.catDam)
    },
  },
  {
    ma: 'dat-cao-su', ten: 'Nền cao su sân chơi', nhom: 'nen', rong: 6, khongNguoiMau: true,
    // tấm cao su êm màu san hô, mức gạch 0,05; trên mặt ba hình tròn lồng hai màu (vàng, ngọc, xanh). Mép ô một màu ⇒ ghép không thấy đường nối
    ve: (P, o) => {
      NEN(P, Y_GACH, DAT.caoSu[0])
      const cho = [[-1.5, -1.3, 1.1], [1.4, 0.2, 1.3], [-0.9, 1.6, 0.9]], b = Math.floor(o.R() * 3)
      cho.forEach(([x, z, r], i) => {
        const px = x + rnd(o, -0.15, 0.15), pz = z + rnd(o, -0.15, 0.15)
        DA_GIAC(P, tron(px, pz, r, 10), Y_GACH + (1 + i) * E, DAT.caoSu[1 + (i + b) % 3]); DA_GIAC(P, tron(px, pz, r * 0.5, 8), Y_GACH + (4 + i) * E, DAT.caoSu[1 + (i + b + 1) % 3])
      })
    },
  },

  // ═════════════ Ô NỐI CHO KHU (5, đợt 6): thiếu khi ĐẶT món vào khu — lối mòn chỉ có ô thẳng, hồ bờ cỏ không có chỗ cho suối chảy vào ═════════════
  // Bốn ô cùng họ với `duong-loi-mon` (lối đất rộng 2, cùng màu, cùng mức; mép ô luôn cắt lối ở chính giữa) ⇒ khu gọi K.duong(…, HO_LOI_MON) là máy tự chọn thẳng, cua, ngã ba, ngã tư, cụt.
  {
    ma: 'duong-loi-mon-cua', ten: 'Lối mòn: khúc cua', nhom: 'duong', noi: 'PD', rong: 6,
    // nối phải và dưới như `duong-cua`: dải đất cong quanh góc (3, 3), tim lối bán kính 3
    ve: (P, o) => {
      NEN(P, Y_CO, MAU.co[0]); mangCo(P, o, 1)
      DA_GIAC(P, daiCung(3, 3, 2, 4, 180, 270, 6), Y_CO + 2 * E, DAT.nau[0])
      for (const a of [200, 225, 250]) { const g = (a + rnd(o, -6, 6)) * Math.PI / 180; TAM(P, rnd(o, 1.0, 1.5), 0.7, 3 + 4.05 * Math.cos(g), Y_CO + 2 * E, 3 + 4.05 * Math.sin(g), DAT.nau[0], -g + Math.PI / 2) }
      for (let i = 0; i < 2; i++) { const g = rnd(o, 195, 255) * Math.PI / 180, r = rnd(o, 2.6, 3.4); TAM(P, rnd(o, 0.7, 1.1), rnd(o, 0.4, 0.6), 3 + r * Math.cos(g), Y_CO + 3 * E, 3 + r * Math.sin(g), DAT.nau[1], rnd(o, 0, 3.1)) }
      for (const [a, r] of [[rnd(o, 190, 260), 4.6], [rnd(o, 200, 250), 1.5]]) HAT(P, 0.16, 3 + r * Math.cos(a * Math.PI / 180), Y_CO + 0.07, 3 + r * Math.sin(a * Math.PI / 180), o.pick(MAU.da), 1.2, 0.6, 1)
    },
  },
  {
    ma: 'duong-loi-mon-nga-ba', ten: 'Lối mòn: ngã ba', nhom: 'duong', noi: 'TPD', rong: 6,
    // lối chạy ngang, một nhánh rẽ xuống dưới; hai góc trong vát cho mềm
    ve: (P, o) => {
      NEN(P, Y_CO, MAU.co[0]); mangCo(P, o, 1)
      TAM(P, O_DAT, 2, 0, Y_CO + 2 * E, 0, DAT.nau[0]); TAM(P, 2, 2, 0, Y_CO + 2 * E, 2, DAT.nau[0])
      for (const s of [-1, 1]) DA_GIAC(P, [[s, 1], [s * 1.8, 1], [s, 1.8]], Y_CO + 2 * E, DAT.nau[0])
      for (const x of [-1.4, 1.2]) TAM(P, rnd(o, 1.0, 1.6), 0.7, x + rnd(o, -0.4, 0.4), Y_CO + 2 * E, -1.05, DAT.nau[0], rnd(o, -0.3, 0.3))
      TAM(P, rnd(o, 1.0, 1.5), rnd(o, 0.8, 1.2), rnd(o, -0.3, 0.3), Y_CO + 3 * E, rnd(o, 0, 0.6), DAT.nau[1], rnd(o, 0, 3.1))
      for (const [x, z] of [[rnd(o, -2.6, -1.6), 1.5], [rnd(o, 1.6, 2.6), rnd(o, 1.4, 2.6)], [rnd(o, -2.6, 2.6), -1.6]]) HAT(P, 0.16, x, Y_CO + 0.07, z, o.pick(MAU.da), 1.2, 0.6, 1)
    },
  },
  {
    ma: 'duong-loi-mon-nga-tu', ten: 'Lối mòn: ngã tư', nhom: 'duong', noi: 'TPDX', rong: 6,
    // hai lối cắt nhau, bốn góc trong vát, giữa là một khoảng đất bị dẫm nhẵn
    ve: (P, o) => {
      NEN(P, Y_CO, MAU.co[0])
      TAM(P, O_DAT, 2, 0, Y_CO + 2 * E, 0, DAT.nau[0]); for (const s of [-1, 1]) TAM(P, 2, 2, 0, Y_CO + 2 * E, s * 2, DAT.nau[0])
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) DA_GIAC(P, [[sx, sz], [sx * 1.8, sz], [sx, sz * 1.8]], Y_CO + 2 * E, DAT.nau[0])
      DA_GIAC(P, tron(rnd(o, -0.2, 0.2), rnd(o, -0.2, 0.2), 1.1, 6, rnd(o, 0, 60)), Y_CO + 3 * E, DAT.nau[3])
      for (const [sx, sz] of [[-1, -1], [1, 1], [1, -1]]) HAT(P, 0.16, sx * rnd(o, 1.7, 2.6), Y_CO + 0.07, sz * rnd(o, 1.7, 2.6), o.pick(MAU.da), 1.2, 0.6, 1)
    },
  },
  {
    ma: 'duong-loi-mon-cut', ten: 'Lối mòn: đầu lối', nhom: 'duong', noi: 'T', rong: 6,
    // lối từ mép trái vào tới giữa ô thì hết, loe thành một khoảng đất tròn; quanh đầu lối ba hòn đá và hai khóm cỏ
    ve: (P, o) => {
      NEN(P, Y_CO, MAU.co[0]); mangCo(P, o, 1)
      TAM(P, 3.2, 2, -1.4, Y_CO + 2 * E, 0, DAT.nau[0])
      DA_GIAC(P, tron(0.5, 0, 1.6, 8, 22.5), Y_CO + 2 * E, DAT.nau[0])
      TAM(P, rnd(o, 0.9, 1.3), rnd(o, 0.6, 0.9), 0.5 + rnd(o, -0.3, 0.3), Y_CO + 3 * E, rnd(o, -0.3, 0.3), DAT.nau[1], rnd(o, 0, 3.1))
      for (const a of [-50, 10, 65]) { const g = (a + rnd(o, -10, 10)) * Math.PI / 180; HAT(P, rnd(o, 0.16, 0.24), 0.5 + 2.0 * Math.cos(g), Y_CO + 0.08, 2.0 * Math.sin(g), o.pick(MAU.da), 1.2, 0.6, 1) }
      for (let i = 0; i < 2; i++) khomCo(P, rnd(o, 1.6, 2.5), Y_CO - 0.08, (i ? 1 : -1) * rnd(o, 0.6, 2.2), i)
    },
  },
  {
    ma: 'nuoc-bo-co-suoi', ten: 'Bờ cỏ có cửa suối', nhom: 'nuoc', nuoc: 'D', rong: 6,
    // cùng họ bờ cỏ, xoay như `nuoc-bo-co`. Một con suối rộng 1,6 (đúng lòng suối của `rn-suoi` trong rung-nui.js, bờ ướt rộng thêm 0,25 mỗi bên) từ giữa mép X chảy vào hồ:
    // gờ đất của bờ hở ra ở chỗ suối, dải nước nông có một luồng nước sẫm chạy tiếp ra hồ. Đặt ô `rn-suoi` xoay dọc ở phía X là suối nối liền.
    ve: (P, o) => {
      BOX(P, O_DAT, 0.2, 3, 0, Y_CO - 0.1, -1.5, MAU.co[0]); BOX(P, O_DAT, 0.2, 3, 0, Y_NUOC - 0.1, 1.5, MAU.nuoc[0])
      for (const s of [-1, 1]) BOX(P, 1.95, 0.2, GO_BO, s * 2.025, Y_VIEN - 0.1, -GO_BO / 2, DAT.nau[1])
      TAM(P, O_DAT, NONG, 0, Y_NUOC + E, NONG / 2, MAU.nuoc[1])
      TAM(P, 2.1, 3, 0, Y_CO + E, -1.5, DAT.nau[1]); TAM(P, 1.6, 3, 0, Y_CO + 2 * E, -1.5, MAU.nuoc[0]); TAM(P, 1.6, NONG, 0, Y_NUOC + 2 * E, NONG / 2, MAU.nuoc[0])
      TAM(P, 0.9, 0.12, rnd(o, -0.2, 0.2), Y_CO + 3 * E, rnd(o, -2.3, -1.2), DAT.song); TAM(P, 1.0, 0.12, rnd(o, -0.2, 0.2), Y_NUOC + 3 * E, rnd(o, 0.3, 0.9), DAT.song)
      for (const s of [-1, 1]) HAT(P, rnd(o, 0.24, 0.32), s * rnd(o, 1.15, 1.35), Y_CO + 0.1, rnd(o, -0.5, -0.2), MAU.da[s > 0 ? 0 : 2], 1.2, 0.7, 1)
      khomCo(P, rnd(o, -2.6, -1.7), Y_CO, rnd(o, -0.9, -0.55), 0); khomCo(P, rnd(o, 1.7, 2.6), Y_CO, rnd(o, -0.9, -0.55), 1)
    },
  },

  // ═════════════ GHÉP THỬ (5, ngoài 59 ô): chỗ kiểm các ô có khít nhau không ═════════════
  {
    ma: 'ghep-nga-tu', ten: 'Ghép thử: ngã tư có vỉa hè', nhom: 'ghep', rong: 30, khongNganSach: true, khongNguoiMau: true,
    ve: (P, o) => ghep(P, o, [
      ['dat-co-hoa', -2, -2], ['dat-gach', -1, -2], ['duong-thang', 0, -2, 1], ['dat-gach', 1, -2], ['dat-co', 2, -2],
      ['dat-gach', -2, -1], ['dat-gach', -1, -1], ['duong-vach', 0, -1, 1], ['dat-gach', 1, -1], ['dat-gach', 2, -1],
      ['duong-thang', -2, 0], ['duong-vach', -1, 0], ['duong-nga-tu', 0, 0], ['duong-vach', 1, 0], ['duong-bai-xe', 2, 0],
      ['dat-gach', -2, 1], ['dat-gach', -1, 1], ['duong-vach', 0, 1, 1], ['dat-gach', 1, 1], ['dat-gach', 2, 1],
      ['dat-co', -2, 2], ['duong-cua', -1, 2], ['duong-nga-ba', 0, 2, 2], ['duong-thang', 1, 2], ['duong-cut', 2, 2],
      // vật rìa: đặt cùng tâm với ô nền, xoay để chọn mép
      ['ria-bon-cay', -1, -1], ['ria-bon-cay', 1, -1], ['ria-bon-cay', -1, 1, 2], ['ria-bon-cay', 1, 1, 2],
      ['ria-hang-rao', -2, -2], ['ria-hang-rao', -2, -2, 1], ['ria-ke-da', -2, 2, 2], ['ria-ke-da', -2, 2, 1],
    ]),
  },
  {
    ma: 'ghep-goc-ho', ten: 'Ghép thử: góc hồ có bờ, cầu, bến', nhom: 'ghep', rong: 30, khongNganSach: true, khongNguoiMau: true,
    ve: (P, o) => ghep(P, o, [
      ['dat-co', -2, -2], ['duong-loi-mon', -1, -2, 1], ['dat-co-hoa', 0, -2], ['cao-bac', 1, -2, -1], ['cao-nen', 2, -2],
      ['nuoc-goc-lom', -2, -1], ['nuoc-ben', -1, -1], ['nuoc-bo', 0, -1], ['nuoc-ben', 1, -1], ['nuoc-thac', 2, -1],
      ['nuoc-bo', -2, 0, 1], ['nuoc-cau', -1, 0, 1], ['nuoc-sen', 0, 0], ['nuoc-mat', 1, 0], ['nuoc-mat', 2, 0],
      ['nuoc-goc-lom', -2, 1, 1], ['nuoc-ben', -1, 1, 2], ['nuoc-bo', 0, 1, 2], ['nuoc-goc-loi', 1, 1, 1], ['nuoc-mat', 2, 1],
      ['dat-co-hoa', -2, 2], ['duong-loi-mon', -1, 2, 1], ['dat-co', 0, 2], ['nuoc-bo', 1, 2, 1], ['nuoc-sen', 2, 2],
      ['ria-hang-rao', 0, -2], ['ria-ke-da', 0, 2, 2],
    ]),
  },
  // ── ghép thử đợt 5 (3): ô mới xếp lẫn ô cũ ──
  {
    ma: 'ghep-pho-moi', ten: 'Ghép thử: phố có bùng binh, vỉa hè, bãi đỗ', nhom: 'ghep', rong: 30, khongNganSach: true, khongNguoiMau: true,
    // đường hai làn và đường có dải phân cách gặp nhau ở bùng binh; vỉa hè liền với viền đường; bãi đỗ mở ra ngã ba; làn xe đạp chạy song song; quảng trường hoa văn xen ô gạch cũ
    ve: (P, o) => ghep(P, o, [
      ['dat-quang-truong', -2, -2], ['dat-gach', -1, -2], ['duong-hai-lan', 0, -2, 1], ['dat-via-he-bon-cay', 1, -2], ['dat-via-he', 2, -2],
      ['dat-gach', -2, -1], ['dat-quang-truong', -1, -1], ['duong-phan-cach', 0, -1, 1], ['dat-via-he', 1, -1], ['duong-bai-do', 2, -1],
      ['duong-hai-lan', -2, 0], ['duong-phan-cach', -1, 0], ['duong-bung-binh', 0, 0], ['duong-hai-lan', 1, 0], ['duong-nga-ba', 2, 0, 2],
      ['duong-xe-dap', -2, 1], ['duong-xe-dap', -1, 1], ['duong-vach', 0, 1, 1], ['duong-xe-dap', 1, 1], ['dat-via-he-bon-cay', 2, 1],
      ['dat-hoi-cho', -2, 2], ['dat-hoi-cho', -1, 2], ['duong-hai-lan', 0, 2, 1], ['dat-cao-su', 1, 2], ['dat-cao-su', 2, 2],
    ]),
  },
  {
    ma: 'ghep-ao-bo-co', ten: 'Ghép thử: ao bờ cỏ, bến đá, bậc đất hẹp', nhom: 'ghep', rong: 30, khongNganSach: true, khongNguoiMau: true,
    // ao bờ cỏ có một mũi đất lồi (đủ ba ô bờ cỏ ở cả bốn hướng xoay), bờ đá và bến đá nằm cùng hàng với bờ cỏ; bậc đất hẹp từ bến đi lên nền cao; thảm hoa, sân đất, lối đá bước, bãi sỏi
    ve: (P, o) => ghep(P, o, [
      ['cao-nen', -2, -2], ['cao-bac-hep', -1, -2], ['cao-vach', 0, -2], ['dat-tham-hoa', 1, -2], ['dat-san-dat', 2, -2],
      ['nuoc-goc-lom-co', -2, -1], ['nuoc-ben-da', -1, -1], ['nuoc-bo-da', 0, -1], ['nuoc-bo-co', 1, -1], ['nuoc-goc-lom-co', 2, -1, 3],
      ['nuoc-bo-co', -2, 0, 1], ['nuoc-sen', -1, 0], ['nuoc-mat', 0, 0], ['nuoc-mat', 1, 0], ['nuoc-bo-co', 2, 0, 3],
      ['nuoc-bo-co', -2, 1, 1], ['nuoc-mat', -1, 1], ['nuoc-goc-loi-co', 0, 1, 2], ['nuoc-bo-co', 1, 1, 2], ['nuoc-goc-lom-co', 2, 1, 2],
      ['nuoc-goc-lom-co', -2, 2, 1], ['nuoc-bo-co', -1, 2, 2], ['nuoc-goc-lom-co', 0, 2, 2], ['duong-da-buoc', 1, 2], ['dat-soi', 2, 2],
    ]),
  },
  {
    ma: 'ghep-bo-cat', ten: 'Ghép thử: bờ cát ốc đảo, sàn cầu tàu, cát bãi chơi', nhom: 'ghep', rong: 30, khongNganSach: true, khongNguoiMau: true,
    // bờ cát sa mạc nối bờ thẳng cũ (cùng màu cát, cùng mép nước); bến gỗ cũ đi thẳng ra sàn cầu tàu, sàn nối cầu gỗ cũ; cát bãi chơi lát lẫn ô cát cũ
    ve: (P, o) => ghep(P, o, [
      ['dat-cat-choi', -2, -1], ['dat-cat', -1, -1], ['dat-cat', 0, -1], ['dat-cat', 1, -1], ['dat-cat-choi', 2, -1],
      ['nuoc-bo-sa-mac', -2, 0], ['nuoc-bo-sa-mac', -1, 0], ['nuoc-bo', 0, 0], ['nuoc-ben', 1, 0], ['nuoc-bo', 2, 0],
      ['nuoc-mat', -2, 1], ['nuoc-cau', -1, 1], ['nuoc-cau', 0, 1], ['dat-san-cau-tau', 1, 1], ['dat-san-cau-tau', 2, 1],
    ]),
  },

  // ═════════════ VẬT TRÊN TRỜI (6): đáy ở y = 0, tâm ở gốc; mặt chính quay về +z; phố tự nâng lên cao và phóng to ═════════════
  {
    ma: 'troi-may-bong', ten: 'Mây bông', nhom: 'troi', rong: 7, khongNguoiMau: true,
    // ba cục tròn dính nhau trên một đáy phẳng
    ve: (P) => {
      BOX(P, 5.8, 0.55, 2.0, 0.1, 0.28, 0, TROI.mayDay)
      BALL(P, 1.5, -1.75, 1.1, 0, TROI.may, 1.15, 0.85, 1); BALL(P, 2.0, -0.1, 1.75, 0.1, TROI.may, 1.1, 0.9, 1); BALL(P, 1.55, 1.75, 1.2, -0.1, TROI.may, 1.15, 0.85, 1)
    },
  },
  {
    ma: 'troi-may-dai', ten: 'Mây dài', nhom: 'troi', rong: 10, khongNguoiMau: true,
    // mây tầng: ba lớp hộp dẹt dài ngắn so le và một vệt mây rời
    ve: (P) => {
      BOX(P, 8.4, 0.55, 1.7, -0.4, 0.28, 0, TROI.mayDay); BOX(P, 5.6, 0.6, 1.5, -1.1, 0.85, 0, TROI.may); BOX(P, 2.8, 0.5, 1.2, -0.2, 1.4, 0, TROI.may)
      BOX(P, 2.2, 0.4, 1.0, 3.6, 1.15, 0.2, TROI.may)
    },
  },
  {
    ma: 'troi-may-mua', ten: 'Mây mưa', nhom: 'troi', rong: 8, khongNguoiMau: true,
    // mây xám đáy bằng, dưới có sáu giọt mưa
    ve: (P, o) => {
      BOX(P, 6.4, 0.7, 2.2, 0, 1.95, 0, TROI.mayMuaDay)
      BALL(P, 1.6, -1.9, 2.8, 0, TROI.mayMua, 1.1, 0.8, 0.95); BALL(P, 2.1, 0.1, 3.3, 0.1, TROI.mayMua, 1.1, 0.85, 0.95); BALL(P, 1.5, 2.0, 2.75, -0.1, TROI.mayMua, 1.1, 0.8, 0.95)
      for (let i = 0; i < 6; i++) HAT(P, 0.17, -2.5 + i, rnd(o, 0.4, 1.2), rnd(o, -0.5, 0.5), MAU.nuoc[0], 1, 2.3, 1)
    },
  },
  {
    ma: 'troi-mat-troi', ten: 'Mặt trời', nhom: 'troi', rong: 6, khongNguoiMau: true,
    // quả cầu vàng, mười hai tia chĩa đều ra mọi phía nên nhìn từ góc nào cũng ra mặt trời
    ve: (P) => {
      const R0 = 1.6, cy = 2.75, g = new THREE.IcosahedronGeometry(R0, 1); g.translate(0, cy, 0); THEM(P, g, TROI.matTroi)
      const f = (1 + Math.sqrt(5)) / 2, up = new THREE.Vector3(0, 1, 0)
      for (const a of [-1, 1]) for (const b of [-1, 1]) for (const [x, y, z] of [[0, a, b * f], [a, b * f, 0], [a * f, 0, b]]) {
        const d = new THREE.Vector3(x, y, z).normalize(), t = new THREE.ConeGeometry(0.36, 0.85, 4)
        t.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, d)); t.translate(d.x * (R0 + 0.62), cy + d.y * (R0 + 0.62), d.z * (R0 + 0.62)); THEM(P, t, TROI.tia)
      }
    },
  },
  {
    ma: 'troi-trang', ten: 'Trăng khuyết', nhom: 'troi', rong: 5, khongNguoiMau: true,
    // lưỡi liềm dày 0,8: hình tròn bán kính 2 khoét bởi hình tròn bán kính 1,7 lệch tâm 0,9, nghiêng 25°
    ve: (P) => {
      const s = new THREE.Shape(), ngoai = cung(0, 0, 2, 57.77, 302.23, 12), trong = cung(0.9, 0, 1.7, 275.63, 84.37, 8)
      ;[...ngoai, ...trong.slice(1, -1)].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)))
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.8, bevelEnabled: false }); g.translate(0, 0, -0.4); g.rotateZ(-25 * Math.PI / 180); g.translate(0, 2.05, 0); THEM(P, g, TROI.trang)
    },
  },
  {
    ma: 'troi-sao', ten: 'Chùm sao', nhom: 'troi', rong: 9, khongNguoiMau: true,
    // bảy ngôi sao bốn cánh to nhỏ (mỗi ngôi là hai khối 8 mặt dẹt bắt chéo)
    ve: (P, o) => {
      const cho = [[-3.6, 1.6], [-2.2, 3.6], [-0.9, 1.0], [0.3, 2.9], [1.6, 4.3], [2.4, 1.5], [3.7, 3.1]]
      for (const [x, y] of cho) {
        const r = rnd(o, 0.42, 0.8), z = rnd(o, -0.4, 0.4), col = o.pick([TROI.sao, TROI.sao, TROI.trang])
        HAT(P, r, x, y, z, col, 0.3, 1, 0.3); HAT(P, r, x, y, z, col, 1, 0.3, 0.3)
      }
    },
  },

  // ═════════════ VẬT TRÊN TRỜI (6, đợt 5) ═════════════
  {
    ma: 'troi-cau-vong', ten: 'Cầu vồng', nhom: 'troi', rong: 11, khongNguoiMau: true,
    // nửa vòng tròn sáu dải màu dựng đứng, nhìn được cả hai mặt (mỏng như tờ giấy: nhìn ngang thì mất); hai chân cắm vào hai cụm mây nhỏ
    ve: (P) => {
      TROI.cauVong.forEach((c, i) => cungDung(P, 4.6 - (i + 1) * 0.3, 4.6 - i * 0.3, 0.35, 0, 180, 8, c))
      for (const s of [-1, 1]) { BALL(P, 0.95, s * 4.0, 0.78, 0.15, TROI.may, 1.15, 0.8, 1); BALL(P, 0.7, s * 2.95, 0.56, 0.25, TROI.may, 1.1, 0.75, 1) }
    },
  },
  {
    ma: 'troi-sao-bang', ten: 'Sao băng', nhom: 'troi', rong: 7, khongNguoiMau: true,
    // ngôi sao sáu cánh rơi chếch xuống trái, đuôi sáng ba vệt thuôn dần về phía sau, năm đốm sáng rơi lại
    ve: (P) => {
      const x = -2.2, y = 1.0
      for (const [sx, sy, sz] of [[0.3, 1, 0.3], [1, 0.3, 0.3], [0.3, 0.3, 1]]) HAT(P, 1.0, x, y, 0, TROI.sao, sx, sy, sz)
      HAT(P, 0.5, x, y, 0, TROI.trang)
      GAI(P, [x + 0.3, y + 0.14, 0], [x + 5.1, y + 2.5, 0], 0.44, TROI.trang, 4)
      GAI(P, [x + 0.2, y + 0.45, 0.14], [x + 3.4, y + 2.5, 0.14], 0.22, TROI.sao, 3); GAI(P, [x + 0.5, y - 0.1, -0.14], [x + 3.9, y + 1.4, -0.14], 0.22, TROI.sao, 3)
      for (const [dx, dy, r] of [[2.7, 0.75, 0.2], [4.0, 1.5, 0.15], [1.6, 1.6, 0.13], [4.7, 2.8, 0.12], [3.0, 2.4, 0.1]]) HAT(P, r, x + dx, y + dy, 0.2, TROI.sao)
    },
  },
  {
    ma: 'troi-dan-chim', ten: 'Đàn chim bay', nhom: 'troi', rong: 7, khongNguoiMau: true,
    // bảy con chim xếp hình mũi tên, con đầu đàn ở bên phải: mỗi con là hai cánh dẹt gập lên (con dang rộng, con gập nhiều) và một thân nhỏ
    ve: (P, o) => {
      for (const [x, y] of [[2.1, 2.1], [0.8, 2.85], [0.8, 1.35], [-0.6, 3.5], [-0.6, 0.75], [-2.0, 4.1], [-2.0, 0.3]]) {
        const k = rnd(o, 0.8, 1.1), a = rnd(o, 0.2, 0.6), L = 0.85 * k, z = rnd(o, -0.5, 0.5), dx = L / 2 * Math.cos(a), dy = L / 2 * Math.sin(a)
        HAT(P, 0.15 * k, x, y, z, TROI.chim, 0.9, 0.8, 1.8)
        for (const s of [-1, 1]) HOPX(P, L, 0.07, 0.3 * k, x + s * dx, y + dy, z, TROI.chim, 0, s * a)
      }
    },
  },
  {
    ma: 'troi-chum-phao-hoa', ten: 'Chùm pháo hoa', nhom: 'troi', rong: 9, khongNguoiMau: true,
    // hai chùm nổ: chùm to mười hai tia toả đều mọi phía, chùm nhỏ sáu tia; mỗi tia đầu to đuôi nhọn chĩa về tâm, ngoài đầu tia một đốm sáng. Màu chùm to lấy `o.mau`, không có thì ngẫu nhiên
    ve: (P, o) => {
      const f = (1 + Math.sqrt(5)) / 2, to = [], nho = [[1, 0.25, 0], [-1, -0.25, 0], [0.25, -1, 0], [-0.25, 1, 0], [0, 0, 1], [0, 0, -1]]
      for (const a of [-1, 1]) for (const b of [-1, 1]) to.push([0, a, b * f], [a, b * f, 0], [a * f, 0, b])
      const no = (cx, cy, R, huong, c1, c2) => {
        for (const h of huong) {
          const n = Math.hypot(...h), [x, y, z] = h.map((v) => v / n)
          GAI(P, [cx + x * R, cy + y * R, z * R], [cx + x * R * 0.28, cy + y * R * 0.28, z * R * 0.28], R * 0.085, c1, 3)
          HAT(P, R * 0.1, cx + x * R * 1.14, cy + y * R * 1.14, z * R * 1.14, c2)
        }
        HAT(P, R * 0.16, cx, cy, 0, TROI.sao)
      }
      const c1 = o.mau || o.pick(MAU.tuoi), c2 = o.pick(MAU.tuoi.filter((c) => c !== c1))
      no(-0.9, 3.5, 2.6, to, c1, TROI.trang); no(2.75, 1.75, 1.35, nho, c2, TROI.sao)
    },
  },
  {
    ma: 'troi-khinh-khi-cau', ten: 'Khinh khí cầu ở xa', nhom: 'troi', rong: 5, khongNguoiMau: true,
    // quả bóng năm khoanh xen màu (khoanh màu lấy `o.mau`, không có thì ngẫu nhiên), dưới là bốn dây treo và giỏ mây
    ve: (P, o) => {
      const c = o.mau || o.pick(MAU.tuoi), k = MAU.kem
      CYL(P, 0.55, 0.45, 0.25, 0, 1.325, 0, c, 8)
      COT(P, 0.55, 1.55, 0, 1.45, 0, k, 8, 1.9); COT(P, 1.9, 1.3, 0, 3.0, 0, c, 8, 2.2); COT(P, 2.2, 1.1, 0, 4.3, 0, k, 8, 1.7)
      CYL(P, 0.5, 1.7, 0.7, 0, 5.75, 0, c, 8)
      BOX(P, 0.8, 0.55, 0.8, 0, 0.275, 0, MAU.go[3]); BOX(P, 0.92, 0.1, 0.92, 0, 0.56, 0, MAU.go[1])
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) THANH(P, [sx * 0.38, 0.6, sz * 0.38], [sx * 0.4, 1.25, sz * 0.4], 0.05, MAU.go[0])
    },
  },
  {
    ma: 'troi-dieu-giay', ten: 'Diều giấy', nhom: 'troi', rong: 6, khongNguoiMau: true,
    // diều hình thoi nghiêng 20°, nửa trên mang màu (`o.mau`, không có thì ngẫu nhiên), nửa dưới màu kem; hai nan tre bắt chéo, đuôi ba nơ, sợi dây thả chéo xuống trái
    ve: (P, o) => {
      const c = o.mau || o.pick(MAU.tuoi), ng = -20 * Math.PI / 180, cx = 1.4, cy = 4.6
      const q = (x, y) => [cx + x * Math.cos(ng) - y * Math.sin(ng), cy + x * Math.sin(ng) + y * Math.cos(ng)]
      const dinh = q(0, 1.3), day = q(0, -2.0), tr = q(-1.15, 0.35), ph = q(1.15, 0.35), tam = q(0, 0.35)
      DUN(P, [tr, ph, dinh], 0.08, 0, 0, 0, c); DUN(P, [tr, day, ph], 0.08, 0, 0, 0, MAU.kem)
      THANH(P, [...dinh, 0.07], [...day, 0.07], 0.06, MAU.go[2]); THANH(P, [...tr, 0.07], [...ph, 0.07], 0.06, MAU.go[2])
      let p = day
      for (const [dx, dy] of [[-0.5, -0.8], [0.35, -0.8], [-0.45, -0.7]]) {
        const n = [p[0] + dx, p[1] + dy]; THANH(P, [...p, 0], [...n, 0], 0.05, MAU.go[3]); p = n
        const cn = o.pick(MAU.tuoi); for (const s of [-1, 1]) HAT(P, 0.2, p[0] + s * 0.17, p[1], 0, cn, 1, 0.6, 0.3)
      }
      THANH(P, [...tam, -0.06], [-2.9, 0.15, 0.4], 0.035, MAU.kem)
    },
  },
]
// xếp các ô theo lưới để ghép thử: mỗi phần tử [mã, cột, hàng, số góc vuông xoay]
function ghep(P, o, ds) { for (const [ma, i, j, k = 0] of ds) datMon(P, DANH_MUC.find((m) => m.ma === ma), i * O_DAT, j * O_DAT, o, k * Math.PI / 2) }
// nen = màu trời · suong = [màu, gần, xa] · hemi = [màu trên, màu dưới, cường độ] · nang = [màu, cường độ] · bong = có đổ bóng không
// vat (thêm, không bắt buộc) = mã các vật trên trời hợp với bộ này. Buổi tối vẫn đủ sáng để thấy rõ nhân vật và nhà.
export const BO_TROI = [
  { ma: 'troi-sang-som', ten: 'Sáng sớm', nen: '#ffe9d6', suong: ['#ffe9d6', 60, 170], hemi: ['#fff6ec', '#b5d6a0', 1.6], nang: ['#ffe0b8', 1.65], bong: true, vat: ['troi-mat-troi', 'troi-may-dai'] },
  { ma: 'troi-trua', ten: 'Buổi trưa', nen: '#cfeefb', suong: ['#cfeefb', 80, 190], hemi: ['#ffffff', '#9fc48a', 1.7], nang: ['#fff3dc', 2.0], bong: true, vat: ['troi-mat-troi', 'troi-may-bong'] },
  { ma: 'troi-chieu', ten: 'Buổi chiều', nen: '#c9e9f2', suong: ['#d8eef0', 80, 190], hemi: ['#fff9ee', '#a8c486', 1.6], nang: ['#ffe7bb', 2.05], bong: true, vat: ['troi-mat-troi', 'troi-may-bong', 'troi-may-dai'] },
  { ma: 'troi-hoang-hon', ten: 'Hoàng hôn', nen: '#ffc09a', suong: ['#ffc3a0', 55, 165], hemi: ['#ffeee2', '#a9b89a', 1.55], nang: ['#ffc49c', 1.7], bong: true, vat: ['troi-mat-troi', 'troi-may-dai'] },
  { ma: 'troi-toi', ten: 'Tối có trăng', nen: '#33427a', suong: ['#33427a', 55, 165], hemi: ['#c4ccff', '#6470a8', 1.7], nang: ['#e6ebff', 1.1], bong: true, vat: ['troi-trang', 'troi-sao'] },
  { ma: 'troi-mua', ten: 'Trời mưa', nen: '#b3c2cf', suong: ['#b3c2cf', 30, 120], hemi: ['#eef3f7', '#93a898', 1.75], nang: ['#e3ebf2', 0.6], bong: false, vat: ['troi-may-mua'] },
  { ma: 'troi-suong-mu', ten: 'Sương mù', nen: '#e9eef0', suong: ['#e9eef0', 14, 85], hemi: ['#ffffff', '#c3d1bd', 1.8], nang: ['#fff4e0', 0.8], bong: false, vat: [] },
  { ma: 'troi-ngay-le', ten: 'Ngày lễ', nen: '#f1c9f2', suong: ['#f1c9f2', 70, 185], hemi: ['#fff4fd', '#cdb0e6', 1.7], nang: ['#ffe3f1', 1.9], bong: true, vat: ['troi-may-bong', 'troi-sao'] },
  // đợt 5 (6): thời tiết theo vùng và đêm hội. Mã bộ trời không trùng mã vật trên trời (bộ 'troi-dem-phao-hoa' treo vật 'troi-chum-phao-hoa', bộ 'troi-sau-mua' treo vật 'troi-cau-vong')
  { ma: 'troi-tuyet-roi', ten: 'Tuyết rơi', nen: '#dde7f1', suong: ['#e6edf4', 22, 110], hemi: ['#ffffff', '#c7d3e3', 1.85], nang: ['#eef3ff', 0.75], bong: false, vat: ['troi-may-dai'] },
  { ma: 'troi-bao-cat', ten: 'Bão cát', nen: '#e6c58f', suong: ['#e6c58f', 10, 70], hemi: ['#fff1d6', '#c9a56c', 1.75], nang: ['#ffdca8', 0.85], bong: false, vat: [] },
  { ma: 'troi-cuc-quang', ten: 'Cực quang', nen: '#23406b', suong: ['#2a5a78', 55, 165], hemi: ['#c9f1ea', '#6072ae', 1.7], nang: ['#e2f6f1', 1.05], bong: true, vat: ['troi-sao', 'troi-sao-bang'] },
  { ma: 'troi-dem-phao-hoa', ten: 'Đêm pháo hoa', nen: '#2f2a6b', suong: ['#3a2f78', 55, 165], hemi: ['#e3d4ff', '#7a62b8', 1.75], nang: ['#ffe4f3', 1.15], bong: true, vat: ['troi-chum-phao-hoa', 'troi-sao'] },
  { ma: 'troi-sau-mua', ten: 'Sau mưa có cầu vồng', nen: '#bfe6f5', suong: ['#d5eef5', 70, 180], hemi: ['#ffffff', '#a4d6a0', 1.75], nang: ['#fff6d8', 1.8], bong: true, vat: ['troi-cau-vong', 'troi-may-bong', 'troi-dan-chim'] },
  { ma: 'troi-trang-ram', ten: 'Đêm trăng rằm', nen: '#3b4f93', suong: ['#3b4f93', 60, 175], hemi: ['#e2e8ff', '#7785c0', 1.85], nang: ['#f6f7ff', 1.4], bong: true, vat: ['troi-sao', 'troi-sao-bang'] },
]
