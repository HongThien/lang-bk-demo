// KHO HÌNH — MẢNG LỄ HỘI VÀ SỰ KIỆN: đồ dựng ở quảng trường theo dịp, mỗi tháng phố đổi một kiểu trang trí. Luật: PHONG-CACH.md.
// Chưa có gì của file này được ../main.js nhập.
//
// Mỗi món ghi `dip`: 'tet' · 'trung-thu' · 'giang-sinh' · 'nha-giao' (20/11 và khai giảng) · 'sinh-nhat' (sinh nhật và hội chợ) · 'hoa-trang'.
// nhom 'cong-lon' = cổng bắc qua lối đi rộng 6 (nganSach 1200; khai báo như công trình: rong, sau · chan = hộp cản [[x0, x1, z0, z1], …]
//   · loiDi = lối qua cổng · diem = chỗ em đứng, nằm trong ô đất và ngoài hộp cản) · nhom 'do-le' = đồ lẻ (tối đa 200) · nhom 'ghep' = ghép thử, không tính ngân sách.
// Món đặt ở gốc toạ độ, đáy chạm y = 0, MẶT TRƯỚC hướng +z. Món ngồi được có `ngoi: [[x, y, z], …]` = toạ độ điểm hông của từng chỗ (như trang-tri.js).
// Phần đổi màu được lấy `o.mau`. Không truyền thì: món có màu riêng của dịp (đỏ Tết, cam bí ngô…) giữ màu đó; món vốn nhiều màu (bóng bay, hộp quà, đèn lồng)
//   lấy trong MAU.tuoi qua `o.pick` / `o.R` (số ngẫu nhiên có hạt giống của lõi, cùng hạt giống thì ra cùng hình).
// KHÔNG chữ, không nhãn: băng rôn, liễn, giấy ông đồ, bảng tri ân, biển cổng đều để TRỐNG.
// Không làm lại 16 đồ theo dịp đã có ở trang-tri.js và chậu mai, chậu quất của cay.js. Năm gợi ý trùng tên với món đã có được đổi thành món khác cùng dịp:
//   đầu lân → cả con lân đang múa · mâm cỗ Trung thu → bàn phá cỗ dài · người tuyết → tuần lộc · lẵng hoa → kệ hoa chúc mừng ba chân
//   · cổng bóng bay → cổng chào có băng trống và cờ đuôi nheo · trống trường → thảm đỏ lối vào.
// Máy quay của game nhìn chúc xuống 50°: thứ treo dưới mái hoặc nằm sau một tấm lớn thì bị che, mặt đứng hướng +z bị dẹt và tối. Vì vậy gian hàng không có mái che hàng,
//   mặt trăng giấy ngả về sau 20°, mắt và miệng quả bí ngô nằm ở nửa trên mặt quả.
// Hàm dựng hình: nhập hết từ loi.js, file này KHÔNG có hàm dựng hình tạm. Ba chỗ phải đi vòng vì lõi chưa có:
// CẦN THÊM Ở LÕI: đĩa phẳng quay theo hướng bất kỳ (tâm, pháp tuyến, bán kính, số cạnh; DIA chỉ nằm ngang) — mặt trăng giấy, vết lõm trên trăng, bông hoa ở kệ hoa,
//   mắt bí ngô đang dùng GAI (nón) rất dẹt thay cho đĩa; viet-nam.js cũng ghi cần DIA_DUNG.
// CẦN THÊM Ở LÕI: THANH dẹt (rộng khác dày) hoặc hàm rải hộp theo một đường cong — vòm cổng hội chợ và móc kẹo que đang tự tính góc từng đoạn rồi gọi HOPX / THANH.
// CẦN THÊM Ở LÕI: HAT và BALL xoay được (hiện chỉ kéo giãn theo ba trục) — quả chuối, cánh nơ, viên kẹo gói đang phải nằm thẳng trục.
import { BOX, CYL, BALL, GABLE, BANH, HOPX, THANH, GAI, COT, TRUN, NON, VOM, HAT, DIA, TAM, VONG, DUN, SAO, TIM, toi, nhat, datMon, MAU } from './loi.js'
import { DANH_MUC as KHO_TRANG_TRI } from './trang-tri.js'
import { DANH_MUC as KHO_CAY } from './cay.js'
import { DANH_MUC as KHO_DO_AN } from './do-an.js'

const PI = Math.PI
const G = MAU.go, D = MAU.da, LA = MAU.la, T = MAU.tuoi, KEM = MAU.kem, DEN = MAU.den, VANG = MAU.vang, SANG = MAU.denVang, KL = MAU.kimLoai
// màu riêng của mảng lễ hội (đỏ, cam, hồng, tuyết lấy đúng mã của trang-tri.js để hai mảng đặt cạnh nhau không lệch tông)
const LH = {
  do: '#e2504a', doDam: '#b83b3b', cam: '#ff9a3c', hong: '#ff8fab', hongDao: MAU.hoaAnhDao, mai: '#ffd23f', men: '#4f8fc0', tre: '#c2c96a', rom: '#e3c16f', romDam: '#c9a04e',
  ngoi: '#a5473a', thong: ['#3f8f52', '#4fa35a'], long: '#b07a4a', longDam: '#8a5a34', gach: '#c26a4e', gachDam: '#a9563f', xanhBang: '#2f7d6d', bi: '#ff8a2a', tim: '#8e6bd1', timDam: '#4a3f6b', xanhCot: '#3f7cac', buoi: '#d9d86a', chuoi: '#a9cf5a', banh: '#5d9c4a', bao: '#ecd9a8', trang: '#fff1a0', may: '#e4ecf8', tuyet: '#f1f6fb', nau: '#7a4a32', noi: '#5b5270',
}
const mauCua = (o) => o.mau || o.pick(T)

export const NGAN_SACH = 200 // đồ lẻ; cổng lớn ghi nganSach 1200

// ── mảnh ghép dùng lại trong file (đều dựng từ hàm của lõi) ──
// đèn lồng tròn: tâm (x, y, z), bán kính r — 48 tam giác (36 nếu không tua)
const LONG = (P, x, y, z, r, mau, tua = true) => {
  BALL(P, r, x, y, z, mau, 1, 0.9, 1); HAT(P, r * 0.42, x, y + r * 0.86, z, VANG, 1, 0.5, 1); HAT(P, r * 0.42, x, y - r * 0.86, z, VANG, 1, 0.5, 1)
  if (tua) BOX(P, r * 0.22, r * 0.9, r * 0.22, x, y - r * 1.5, z, LH.do)
}

// ════════ TẾT (8) ════════
const TET = [
  {
    ma: 'lh-cong-chao-tet', ten: 'Cổng chào Tết', nhom: 'cong-lon', dip: 'tet', rong: 11, sau: 3, nganSach: 1200,
    chan: [[-4.3, -3.3, -0.5, 0.5], [3.3, 4.3, -0.5, 0.5]], loiDi: [[-3.3, 3.3, -1.5, 1.5]], diem: [{ x: 0, z: 1.2, nhan: 'Qua cổng chào Tết' }],
    // hai cột đỏ đai vàng trên bệ đá, mái ngói hai lớp vểnh đầu, băng TRỐNG có ba ô trám vàng; cột trái quấn cành đào, cột phải cành mai; hai dây pháo ở đầu mái, hai đèn lồng dưới xà
    ve: (P, o) => {
      const mau = o.mau || LH.do
      for (const s of [-1, 1]) {
        const x = s * 3.8
        BOX(P, 1.0, 0.4, 1.0, x, 0.2, 0, D[2]); BOX(P, 0.7, 4.0, 0.7, x, 2.4, 0, mau)
        BOX(P, 0.82, 0.16, 0.82, x, 0.9, 0, VANG); BOX(P, 0.82, 0.16, 0.82, x, 3.9, 0, VANG)
        BOX(P, 0.42, 2.3, 0.06, x, 2.4, 0.36, VANG); BOX(P, 0.3, 2.14, 0.06, x, 2.4, 0.39, toi(mau, 0.22))            // liễn trống
        for (let i = 0; i < 5; i++) BOX(P, 0.18, 0.28, 0.18, s * 5.0 + (i % 2 ? 0.1 : -0.1), 4.72 - i * 0.3, 0, i % 2 ? LH.doDam : LH.do) // dây pháo
        HAT(P, 0.12, s * 5.0, 3.2, 0, VANG, 1, 1.6, 1)
        const hoa = s < 0 ? [LH.hongDao, LH.hong] : [LH.mai, '#ffe27a']                                                  // đào bên trái, mai bên phải
        THANH(P, [x + s * 0.5, 0.4, 0.3], [x + s * 0.75, 2.7, 0.35], 0.1, G[0], 3)
        ;[[0.6, 1.0, 0.3], [0.88, 1.7, 0.26], [0.7, 2.3, 0.3], [0.95, 2.85, 0.24], [0.55, 3.25, 0.2]].forEach(([dx, y, r], i) => HAT(P, r, x + s * dx, y, 0.38, hoa[i % 2], 1, 0.85, 1))
        LONG(P, s * 2.85, 4.0, 0, 0.36, LH.do)
      }
      BOX(P, 8.6, 0.5, 0.6, 0, 4.65, 0, mau)                                                                            // xà
      BOX(P, 4.6, 1.0, 0.14, 0, 3.85, 0, VANG); BOX(P, 4.3, 0.74, 0.2, 0, 3.85, 0, toi(mau, 0.22))                      // băng TRỐNG
      for (const x of [-1.3, 0, 1.3]) HOPX(P, 0.42, 0.42, 0.26, x, 3.85, 0, VANG, 0, PI / 4)
      BOX(P, 10.0, 0.2, 1.4, 0, 5.0, 0, LH.ngoi); BOX(P, 8.4, 0.2, 1.0, 0, 5.2, 0, toi(LH.ngoi, 0.12)); BOX(P, 6.8, 0.22, 0.34, 0, 5.41, 0, VANG)
      for (const s of [-1, 1]) GAI(P, [s * 4.8, 5.0, 0], [s * 5.5, 5.75, 0], 0.24, LH.ngoi, 4)
    },
  },
  {
    ma: 'lh-canh-dao-lon', ten: 'Cành đào lớn cắm bình', nhom: 'do-le', dip: 'tet', rong: 4,
    // bình gốm cao 1,3 đổi màu được; cành đào cao gần 4, tám chùm hoa hai sắc hồng, hai bao lì xì treo
    ve: (P, o) => {
      const mau = o.mau || LH.men
      CYL(P, 0.56, 0.4, 0.85, 0, 0.425, 0, mau, 6); COT(P, 0.52, 0.14, 0, 0.5, 0, KEM, 6, 0.545); COT(P, 0.56, 0.22, 0, 0.85, 0, mau, 6, 0.3); COT(P, 0.3, 0.2, 0, 1.07, 0, mau, 6, 0.36); DIA(P, 0.36, 0, 1.27, 0, toi(mau, 0.45), 6)
      THANH(P, [0, 1.2, 0], [0.12, 2.25, 0], 0.16, G[0], 4)
      const nhanh = [[[0.12, 2.25, 0], [-0.9, 3.3, 0.1]], [[0.12, 2.25, 0], [1.0, 3.2, -0.1]], [[0.12, 2.25, 0], [0.25, 3.7, 0]], [[0.06, 1.8, 0], [-1.0, 2.4, 0.25]], [[0.1, 2.0, 0], [1.05, 2.45, 0.2]], [[-0.9, 3.3, 0.1], [-1.3, 3.9, 0]]]
      for (const [a, b] of nhanh) THANH(P, a, b, 0.09, G[0], 3)
      ;[[-0.95, 3.4, 0.1, 0.38], [-1.32, 3.98, 0, 0.3], [1.05, 3.3, -0.1, 0.4], [0.25, 3.88, 0, 0.38], [-1.05, 2.46, 0.25, 0.34], [1.1, 2.5, 0.2, 0.34], [-0.4, 2.88, 0.1, 0.3], [0.62, 2.82, 0, 0.3]]
        .forEach(([x, y, z, r], i) => HAT(P, r, x, y, z, i % 2 ? LH.hong : LH.hongDao, 1, 0.85, 1))
      BOX(P, 0.18, 0.3, 0.04, -0.62, 2.1, 0.3, LH.do); BOX(P, 0.18, 0.3, 0.04, 0.72, 2.12, 0.26, LH.do)
    },
  },
  {
    ma: 'lh-mam-ngu-qua', ten: 'Mâm ngũ quả', nhom: 'do-le', dip: 'tet', rong: 3,
    // đôn phủ vải (đổi màu được), mâm vàng; nải chuối xanh năm quả ôm lấy quả bưởi ở giữa, cam, hồng, đào đỏ, hai quả quất trên đỉnh
    ve: (P, o) => {
      const mau = o.mau || LH.do
      CYL(P, 0.46, 0.56, 0.72, 0, 0.36, 0, mau, 6); CYL(P, 0.86, 0.74, 0.12, 0, 0.78, 0, VANG, 6)
      for (const a of [-1.25, -0.62, 0, 0.62, 1.25]) GAI(P, [0.3 * Math.sin(a), 0.9, 0.3 * Math.cos(a)], [0.76 * Math.sin(a), 1.36, 0.76 * Math.cos(a) - 0.04], 0.19, LH.chuoi, 4)
      BALL(P, 0.38, 0, 1.3, -0.15, LH.buoi)
      BALL(P, 0.22, -0.5, 1.04, -0.3, LH.cam); BALL(P, 0.22, 0.52, 1.04, -0.25, '#ff7b54'); BALL(P, 0.2, 0.02, 1.34, 0.3, LH.do)
      HAT(P, 0.14, -0.3, 1.63, -0.1, LH.cam); HAT(P, 0.14, 0.3, 1.61, -0.05, LH.mai); HAT(P, 0.1, 0, 1.73, -0.15, LA[1], 1.6, 0.5, 1)
    },
  },
  {
    ma: 'lh-day-li-xi', ten: 'Dây bao lì xì', nhom: 'do-le', dip: 'tet', rong: 5,
    // hai cọc tre đầu bịt vàng, dây chùng giữa, sáu bao lì xì (đổi màu được) có ô trám vàng, treo hơi nghiêng
    ve: (P, o) => {
      const mau = o.mau || LH.do
      for (const s of [-1, 1]) { BOX(P, 0.14, 2.9, 0.14, s * 2.1, 1.45, 0, LH.tre); HAT(P, 0.16, s * 2.1, 3.0, 0, VANG, 1, 1.4, 1) }
      const dd = [[-2.1, 2.8], [-1.05, 2.42], [0, 2.3], [1.05, 2.42], [2.1, 2.8]]
      for (let i = 0; i < 4; i++) THANH(P, [dd[i][0], dd[i][1], 0], [dd[i + 1][0], dd[i + 1][1], 0], 0.08, VANG, 3)
      ;[[-1.7, 2.655], [-1.05, 2.42], [-0.35, 2.34], [0.35, 2.34], [1.05, 2.42], [1.7, 2.655]].forEach(([x, y], i) => {
        HOPX(P, 0.36, 0.52, 0.04, x, y - 0.32, 0, mau, 0, i % 2 ? 0.14 : -0.14); HAT(P, 0.1, x, y - 0.3, 0, VANG, 1, 1, 0.5)
      })
    },
  },
  {
    ma: 'lh-lan-mua', ten: 'Lân múa', nhom: 'do-le', dip: 'tet', rong: 4,
    // cả con lân đang múa (hai người đội): đầu to mắt tròn, sừng vàng, râu kem; thân vải uốn về sau có sống lưng kem, đuôi bông, bốn chân
    ve: (P, o) => {
      const mau = o.mau || o.pick([LH.do, LH.mai, '#7ccf8a', LH.hong]), dam = toi(mau, 0.18)
      BALL(P, 0.62, 0.25, 1.5, 0.75, mau, 1.1, 0.95, 1)
      BOX(P, 0.86, 0.2, 0.5, 0.25, 1.0, 1.0, mau); BOX(P, 0.74, 0.16, 0.4, 0.25, 1.18, 1.02, '#7a1f2a'); BOX(P, 0.9, 0.2, 0.1, 0.25, 0.84, 1.22, KEM)
      for (const k of [-1, 1]) { HAT(P, 0.2, 0.25 + k * 0.3, 1.68, 1.2, KEM); HAT(P, 0.09, 0.25 + k * 0.3, 1.68, 1.38, DEN) }
      NON(P, 0.15, 0.42, 0.25, 2.02, 0.8, VANG, 4)
      BOX(P, 1.05, 0.55, 1.0, 0.05, 1.15, -0.1, mau, 0.3); BOX(P, 1.0, 0.5, 1.0, -0.32, 1.05, -0.95, dam, 0.55)
      BOX(P, 0.22, 0.14, 0.95, 0.05, 1.46, -0.1, KEM, 0.3); BOX(P, 0.22, 0.14, 0.95, -0.32, 1.34, -0.95, KEM, 0.55)
      HAT(P, 0.24, -0.78, 1.3, -1.55, KEM)
      for (const [x, z] of [[-0.05, 0.45], [0.5, 0.35], [-0.62, -0.75], [-0.1, -1.05]]) BOX(P, 0.26, 0.9, 0.26, x, 0.45, z, dam)
    },
  },
  {
    ma: 'lh-trong-lan', ten: 'Trống lân', nhom: 'do-le', dip: 'tet', rong: 3,
    // trống cái đặt ngửa trên giá thấp: tang phình giữa (đổi màu được), mặt da, đai vàng; hai dùi gác trên mặt trống, đôi chũm choẹ dựng hai bên
    ve: (P, o) => {
      const mau = o.mau || LH.do
      for (const s of [-1, 1]) { BOX(P, 0.12, 0.5, 1.5, s * 0.6, 0.25, 0, G[1]); BOX(P, 1.32, 0.1, 0.12, 0, 0.3, s * 0.6, G[1]) }
      COT(P, 0.62, 0.45, 0, 0.5, 0, mau, 8, 0.8); COT(P, 0.8, 0.45, 0, 0.95, 0, mau, 8, 0.68); DIA(P, 0.68, 0, 1.4, 0, LH.bao, 8)
      COT(P, 0.71, 0.1, 0, 1.31, 0, VANG, 8, 0.7)
      THANH(P, [-0.3, 1.46, 0.35], [0.45, 1.5, -0.15], 0.08, G[3]); HAT(P, 0.1, 0.48, 1.52, -0.17, LH.do)
      THANH(P, [0.3, 1.46, 0.4], [-0.2, 1.52, -0.3], 0.08, G[3]); HAT(P, 0.1, -0.22, 1.54, -0.32, LH.do)
      GAI(P, [1.0, 0.42, 0.3], [1.14, 0.5, 0.3], 0.42, VANG, 8); HAT(P, 0.1, 1.14, 0.5, 0.3, LH.do)
      GAI(P, [-1.0, 0.42, 0.3], [-1.14, 0.5, 0.3], 0.42, VANG, 8); HAT(P, 0.1, -1.14, 0.5, 0.3, LH.do)
    },
  },
  {
    ma: 'lh-gian-ong-do', ten: 'Gian hàng ông đồ', nhom: 'do-le', dip: 'tet', rong: 4,
    // chiếu cói, giàn tre treo ba tờ giấy TRỐNG (đổi màu được) có trục vàng; bàn thấp có tờ giấy đang viết dở (trống), nghiên mực, ống bút và hai cây bút
    ve: (P, o) => {
      const mau = o.mau || LH.do
      BOX(P, 2.7, 0.05, 1.9, 0, 0.025, 0.05, LH.rom)
      for (const s of [-1, 1]) BOX(P, 0.1, 2.5, 0.1, s * 1.25, 1.25, -0.75, LH.tre)
      BOX(P, 2.8, 0.1, 0.1, 0, 2.45, -0.75, LH.tre)
      for (const [x, h] of [[-0.8, 1.5], [0, 1.15], [0.8, 1.5]]) { BOX(P, 0.56, h, 0.04, x, 2.4 - h / 2, -0.75, mau); BOX(P, 0.66, 0.09, 0.09, x, 2.4 - h, -0.75, VANG) }
      BOX(P, 1.5, 0.08, 0.7, 0, 0.42, 0.3, G[2]); for (const s of [-1, 1]) BOX(P, 0.08, 0.38, 0.6, s * 0.65, 0.19, 0.3, G[1])
      TAM(P, 0.7, 0.46, -0.22, 0.47, 0.3, mau)
      BOX(P, 0.26, 0.08, 0.2, 0.42, 0.5, 0.44, DEN); BOX(P, 0.18, 0.24, 0.18, 0.5, 0.58, 0.14, LH.men)
      THANH(P, [0.5, 0.6, 0.14], [0.42, 1.0, 0.1], 0.07, G[3], 3); THANH(P, [0.5, 0.6, 0.14], [0.62, 0.98, 0.16], 0.07, DEN, 3)
    },
  },
  {
    ma: 'lh-choi-banh-chung', ten: 'Chòi luộc bánh chưng', nhom: 'do-le', dip: 'tet', rong: 4,
    // chòi lá thấp ở phía sau; phía trước là nồi lớn bắc trên gạch, lửa cháy, hai thanh củi chìa ra, khói bốc; đống củi bên trái, chồng bánh chưng đã gói bên phải
    ve: (P) => {
      for (const s of [-1, 1]) BOX(P, 0.1, 1.4, 1.3, s * 0.95, 0.7, -1.0, LH.tre)
      GABLE(P, 2.5, 0.85, 1.6, 0, 1.4, -1.0, LH.rom)
      BOX(P, 0.24, 0.24, 1.0, -1.5, 0.12, 0.35, G[1]); BOX(P, 0.24, 0.24, 0.9, -1.45, 0.36, 0.3, G[2], 0.15)
      CYL(P, 0.64, 0.56, 0.8, 0, 0.78, 0.55, LH.noi, 8); DIA(P, 0.52, 0, 1.19, 0.55, toi(LH.noi, 0.3), 8); HAT(P, 0.2, 0.15, 1.75, 0.5, KEM)
      for (const a of [0.9, -0.9]) BOX(P, 0.3, 0.38, 0.3, 0.5 * Math.sin(a), 0.19, 0.55 + 0.5 * Math.cos(a), LH.ngoi, a)
      for (const [x, z, h] of [[0, 0.95, 0.5], [-0.28, 0.85, 0.36], [0.3, 0.9, 0.4]]) GAI(P, [x, 0.02, z], [x, h, z + 0.08], 0.14, x ? LH.cam : LH.mai, 3)
      THANH(P, [0.15, 0.1, 0.8], [0.55, 0.1, 1.55], 0.16, G[1]); THANH(P, [-0.12, 0.1, 0.8], [-0.4, 0.1, 1.5], 0.16, G[0])
      BOX(P, 0.5, 0.22, 0.5, 1.3, 0.11, 0.6, LH.banh, 0.2); BOX(P, 0.46, 0.22, 0.46, 1.28, 0.33, 0.62, LH.banh, 0.7)
    },
  },
]

// ════════ TRUNG THU (6) ════════
const TRUNG_THU = [
  {
    ma: 'lh-den-ong-sao-lon', ten: 'Đèn ông sao lớn', nhom: 'do-le', dip: 'trung-thu', rong: 5,
    // đèn ông sao cao gần 5 dựng giữa quảng trường: sao năm cánh (đổi màu được) lồng trong vành vàng, lõi sáng, hai tua đỏ; chân chữ A bằng tre trên bệ gỗ
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 1.6, 0.22, 1.0, 0, 0.11, 0, G[1])
      THANH(P, [-0.5, 0.22, 0], [-0.1, 2.3, 0], 0.13, LH.tre); THANH(P, [0.5, 0.22, 0], [0.1, 2.3, 0], 0.13, LH.tre)
      VONG(P, 1.55, 0.07, 0, 3.6, 0, VANG, 10); DUN(P, SAO(1.5), 0.3, 0, 3.6, 0, mau); DUN(P, SAO(0.75), 0.42, 0, 3.6, 0, SANG)
      for (const s of [-1, 1]) BOX(P, 0.1, 0.6, 0.08, s * 0.88, 2.08, 0, LH.do)
    },
  },
  {
    ma: 'lh-den-ca-chep', ten: 'Đèn cá chép', nhom: 'do-le', dip: 'trung-thu', rong: 4,
    // đèn cá chép trên cọc: thân bầu (đổi màu được), đuôi xoè và vây lưng vàng, vảy vàng, mắt tròn hai bên, hai tua
    ve: (P, o) => {
      const mau = o.mau || LH.do
      BOX(P, 0.7, 0.12, 0.7, 0, 0.06, 0, G[1]); BOX(P, 0.1, 1.9, 0.1, 0, 1.05, 0, G[3])
      BALL(P, 0.6, 0.1, 2.35, 0, mau, 1.5, 0.9, 0.7)
      DUN(P, [[0, 0], [-0.75, 0.55], [-0.5, 0], [-0.75, -0.55]], 0.1, -0.7, 2.35, 0, VANG); DUN(P, [[-0.45, 0], [0.35, 0], [-0.35, 0.42]], 0.08, 0.1, 2.82, 0, VANG)
      for (const k of [-1, 1]) {
        HAT(P, 0.15, 0.62, 2.45, k * 0.3, KEM); HAT(P, 0.07, 0.68, 2.45, k * 0.41, DEN)
        HAT(P, 0.2, 0.05, 2.38, k * 0.4, VANG, 1, 1, 0.3); HAT(P, 0.17, -0.38, 2.34, k * 0.34, VANG, 1, 1, 0.3)
        HAT(P, 0.16, 0.25, 1.88, k * 0.2, VANG, 1, 1.2, 0.5)
      }
      HAT(P, 0.12, 0.98, 2.3, 0, KEM, 0.6, 1, 1)
      BOX(P, 0.08, 0.5, 0.08, -0.5, 1.72, 0, VANG); BOX(P, 0.08, 0.4, 0.08, 0.6, 1.72, 0, VANG)
    },
  },
  {
    ma: 'lh-ban-pha-co', ten: 'Bàn phá cỗ đêm rằm', nhom: 'do-le', dip: 'trung-thu', rong: 5,
    // bàn dài phủ khăn (đổi màu được): bưởi, hồng và cam, hộp bánh nướng bánh dẻo, nải chuối, ấm trà, đèn ông sao nhỏ cắm đầu bàn
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 3.0, 0.62, 1.1, 0, 0.31, 0, mau); BOX(P, 3.1, 0.08, 1.2, 0, 0.66, 0, KEM)
      BALL(P, 0.32, 0, 1.0, -0.1, LH.buoi)
      for (const [x, z, c] of [[-0.42, 0.1, LH.cam], [0.42, 0.05, '#ff7b54'], [0, 0.36, LH.cam]]) HAT(P, 0.18, x, 0.86, z, c)
      BOX(P, 0.36, 0.15, 0.36, -1.0, 0.775, 0.1, '#c98b3a'); BOX(P, 0.32, 0.15, 0.32, -0.98, 0.925, 0.1, '#f0dfae', 0.5)
      for (const a of [-0.5, 0, 0.5]) GAI(P, [0.85, 0.8, -0.1], [0.95 + 0.4 * Math.cos(a), 0.86, -0.1 + 0.42 * Math.sin(a) + 0.3], 0.13, LH.mai, 4)
      BALL(P, 0.2, 1.1, 0.88, -0.28, LH.nau, 1, 0.85, 1); GAI(P, [1.22, 0.9, -0.28], [1.42, 1.0, -0.28], 0.06, LH.nau, 3)
      BOX(P, 0.08, 1.0, 0.08, -1.35, 1.2, -0.35, G[3]); DUN(P, SAO(0.4), 0.12, -1.35, 1.9, -0.35, LH.do)
    },
  },
  {
    ma: 'lh-cong-den-long', ten: 'Cổng đèn lồng', nhom: 'cong-lon', dip: 'trung-thu', rong: 10, sau: 3, nganSach: 1200,
    chan: [[-4.5, -3.3, -0.5, 0.5], [3.3, 4.5, -0.5, 0.5]], loiDi: [[-3.3, 3.3, -1.5, 1.5]], diem: [{ x: 0, z: 1.2, nhan: 'Qua cổng đèn lồng' }],
    // khung tre cột đôi có giằng, hai xà ngang; hàng đèn trám nhỏ giữa hai xà, năm đèn lồng tròn nhiều màu treo dưới xà, mỗi cột hai đèn; ngôi sao lớn trên đỉnh
    ve: (P, o) => {
      const k0 = Math.floor(o.R() * 10), m = (i) => T[(k0 + i * 3) % 10]
      for (const s of [-1, 1]) {
        const x = s * 3.9
        BOX(P, 1.2, 0.3, 0.9, x, 0.15, 0, D[1])
        for (const dx of [-0.32, 0.32]) BOX(P, 0.16, 4.5, 0.16, x + dx, 2.55, 0, LH.tre)
        for (const y of [1.0, 2.3, 3.6]) BOX(P, 0.95, 0.12, 0.2, x, y, 0, G[1])
        LONG(P, x, 2.95, 0.3, 0.34, m(s + 5)); LONG(P, x, 1.65, 0.3, 0.34, m(s + 8))
      }
      BOX(P, 9.4, 0.18, 0.22, 0, 4.7, 0, LH.tre); BOX(P, 9.4, 0.18, 0.22, 0, 4.0, 0, LH.tre)
      for (let i = 0; i < 8; i++) HAT(P, 0.24, -3.01 + i * 0.86, 4.35, 0, m(i), 0.8, 1.15, 0.8)
      for (let i = 0; i < 5; i++) { const x = -2.6 + i * 1.3, y = i % 2 ? 3.2 : 3.45; THANH(P, [x, 3.95, 0], [x, y + 0.3, 0], 0.07, VANG, 3); LONG(P, x, y, 0, i % 2 ? 0.36 : 0.42, m(i + 2)) }
      DUN(P, SAO(0.75), 0.2, 0, 5.5, 0, LH.mai); DUN(P, SAO(0.36), 0.3, 0, 5.5, 0, SANG)
      for (const s of [-1, 1]) { HAT(P, 0.2, s * 3.58, 4.95, 0, LH.do, 1, 1.5, 1); HAT(P, 0.2, s * 4.22, 4.95, 0, LH.do, 1, 1.5, 1) }
    },
  },
  {
    ma: 'lh-mat-trang-giay', ten: 'Mặt trăng giấy lớn', nhom: 'do-le', dip: 'trung-thu', rong: 5,
    // vầng trăng giấy tròn đường kính 3 ngả nhẹ về sau, đặt trên ba cụm mây; ba vết lõm trên mặt trăng; chú thỏ ngọc ngồi trên mây ngắm trăng
    ve: (P) => {
      const C = [0, 2.3, -0.3], n = [0, 0.342, 0.94], v = [0, 0.94, -0.342], tren = (x, t, d) => [x, C[1] + v[1] * t + n[1] * d, C[2] + v[2] * t + n[2] * d] // điểm trên mặt trăng
      GAI(P, C, tren(0, 0, 0.12), 1.5, LH.trang, 10)
      for (const [x, t, r] of [[-0.55, 0.55, 0.32], [0.55, -0.1, 0.4], [-0.25, -0.65, 0.24]]) { const d = 0.12 * (1 - Math.hypot(x, t) / 1.5) + r * 0.09; GAI(P, tren(x, t, d), tren(x, t, d + 0.05), r, '#f0cf62', 6) }
      BALL(P, 0.55, -1.05, 0.44, 0.15, LH.may, 1.3, 0.8, 1); BALL(P, 0.5, 0.95, 0.4, 0.2, LH.may, 1.4, 0.8, 1); BALL(P, 0.48, -0.05, 0.5, 0.3, LH.may, 1.5, 0.9, 1)
      BALL(P, 0.3, 0.95, 0.98, 0.42, KEM, 1, 1.1, 1); BALL(P, 0.22, 0.88, 1.42, 0.5, KEM)
      HAT(P, 0.08, 0.8, 1.76, 0.48, KEM, 1, 3, 1); HAT(P, 0.08, 0.98, 1.76, 0.46, KEM, 1, 3, 1); HAT(P, 0.1, 1.22, 0.86, 0.3, KEM)
    },
  },
  {
    ma: 'lh-xe-den-keo', ten: 'Xe đèn kéo', nhom: 'do-le', dip: 'trung-thu', rong: 3,
    // xe gỗ bốn bánh có càng kéo; trên xe là đèn lồng sáu cạnh thân sáng, đế và mái đổi màu được; hai lá cờ đuôi nheo ở góc sau
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 0.95, 0.14, 1.7, 0, 0.42, 0, G[3])
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) BANH(P, 0.28, 0.12, sx * 0.56, 0.28, sz * 0.55, G[0], 5)
      THANH(P, [0, 0.45, 0.85], [0, 0.95, 1.7], 0.09, G[1]); BOX(P, 0.5, 0.09, 0.09, 0, 0.95, 1.7, G[1])
      CYL(P, 0.5, 0.5, 0.1, 0, 0.54, 0, mau, 6); COT(P, 0.42, 0.9, 0, 0.59, 0, SANG, 6); NON(P, 0.6, 0.45, 0, 1.49, 0, mau, 6); HAT(P, 0.1, 0, 2.0, 0, VANG)
      for (const s of [-1, 1]) { THANH(P, [s * 0.4, 0.49, -0.75], [s * 0.4, 1.5, -0.75], 0.07, G[3], 3); DUN(P, [[0, 0.18], [0.42, 0], [0, -0.18]], 0.04, s * 0.4, 1.32, -0.75, s < 0 ? LH.do : LH.mai) }
    },
  },
]

// ════════ GIÁNG SINH (6) ════════
const GIANG_SINH = [
  {
    ma: 'lh-cay-thong-lon', ten: 'Cây thông lớn quảng trường', nhom: 'do-le', dip: 'giang-sinh', rong: 5,
    // cây thông bốn tầng cao hơn 5, ngôi sao vàng trên ngọn, tám quả châu nhiều màu ở mặt trước và hai bên; chậu đổi màu được
    ve: (P, o) => {
      const mau = o.mau || LH.do
      CYL(P, 0.62, 0.5, 0.5, 0, 0.25, 0, mau, 6); BOX(P, 0.3, 0.5, 0.3, 0, 0.75, 0, G[0])
      ;[[1.75, 1.5, 0.9], [1.42, 1.4, 1.9], [1.08, 1.3, 2.9], [0.72, 1.25, 3.85]].forEach(([r, h, y], i) => NON(P, r, h, 0, y, 0, LH.thong[i % 2], 7))
      DUN(P, SAO(0.42), 0.14, 0, 5.4, 0, VANG)
      ;[[1.2, -0.9, 1.44], [1.2, 0.25, 1.44], [1.2, 1.4, 1.44], [2.2, -0.4, 1.15], [2.2, 0.85, 1.15], [3.2, -0.75, 0.86], [3.2, 0.45, 0.86], [4.15, 0.05, 0.58]]
        .forEach(([y, a, r]) => HAT(P, 0.19, r * Math.sin(a), y, r * Math.cos(a), o.pick(T)))
    },
  },
  {
    ma: 'lh-tuan-loc', ten: 'Tuần lộc mũi đỏ', nhom: 'do-le', dip: 'giang-sinh', rong: 3,
    // tuần lộc đứng: thân nâu, mõm kem, mũi đỏ, gạc hai nhánh, đuôi bông; vòng cổ (đổi màu được) có chuông vàng
    ve: (P, o) => {
      const mau = o.mau || LH.do
      BALL(P, 0.5, 0, 1.05, -0.15, LH.long, 0.85, 0.8, 1.45)
      for (const [x, z] of [[-0.25, 0.35], [0.25, 0.35], [-0.25, -0.6], [0.25, -0.6]]) BOX(P, 0.18, 0.8, 0.18, x, 0.4, z, LH.longDam)
      BOX(P, 0.42, 0.4, 0.4, 0, 1.52, 0.42, mau); HAT(P, 0.11, 0, 1.36, 0.66, VANG)
      BALL(P, 0.36, 0, 1.95, 0.6, LH.long, 1, 0.95, 1.1); BOX(P, 0.32, 0.26, 0.3, 0, 1.82, 0.97, KEM); HAT(P, 0.13, 0, 1.9, 1.15, LH.do)
      for (const k of [-1, 1]) {
        HAT(P, 0.07, k * 0.2, 2.04, 0.88, DEN); HAT(P, 0.13, k * 0.4, 2.12, 0.48, LH.long, 1.6, 0.7, 0.5)
        THANH(P, [k * 0.14, 2.2, 0.5], [k * 0.42, 2.85, 0.4], 0.09, KEM, 3); THANH(P, [k * 0.28, 2.52, 0.46], [k * 0.66, 2.66, 0.56], 0.08, KEM, 3)
      }
      HAT(P, 0.15, 0, 1.25, -0.9, KEM)
    },
  },
  {
    ma: 'lh-xe-truot-qua', ten: 'Xe trượt chở quà', nhom: 'do-le', dip: 'giang-sinh', rong: 4,
    // xe trượt nhìn ngang, mũi hướng sang phải: hai má xe cong (đổi màu được), hai thanh trượt vàng uốn đầu; trong xe có ba hộp quà và một túi quà
    ve: (P, o) => {
      const mau = o.mau || LH.do, ma = [[-1.2, 0], [1.1, 0], [1.5, 0.75], [0.8, 0.45], [-0.75, 0.45], [-1.2, 1.1]]
      for (const s of [-1, 1]) {
        DUN(P, ma, 0.08, 0, 0.08, s * 0.5, mau)
        BOX(P, 3.0, 0.08, 0.1, 0.05, 0.04, s * 0.5, VANG); THANH(P, [1.5, 0.04, s * 0.5], [1.95, 0.55, s * 0.5], 0.1, VANG)
      }
      BOX(P, 2.2, 0.1, 0.94, -0.05, 0.14, 0, toi(mau, 0.25)); BOX(P, 0.1, 1.0, 0.94, -1.15, 0.64, 0, mau)
      BOX(P, 0.6, 0.55, 0.6, -0.5, 0.47, 0.05, T[2]); BOX(P, 0.62, 0.57, 0.14, -0.5, 0.47, 0.05, KEM)
      BOX(P, 0.5, 0.45, 0.5, 0.2, 0.42, -0.12, T[3], 0.3); BOX(P, 0.4, 0.36, 0.4, -0.42, 0.92, 0, T[7], 0.5); BOX(P, 0.12, 0.38, 0.42, -0.42, 0.92, 0, LH.do, 0.5)
      BALL(P, 0.36, 0.72, 0.54, 0.1, LH.rom, 1, 1.1, 1); HAT(P, 0.12, 0.72, 0.98, 0.1, LH.romDam)
    },
  },
  {
    ma: 'lh-cong-keo-que', ten: 'Cổng kẹo que', nhom: 'cong-lon', dip: 'giang-sinh', rong: 10, sau: 3, nganSach: 1200,
    chan: [[-4.8, -3.0, -0.9, 0.9], [3.0, 4.8, -0.9, 0.9]], loiDi: [[-3.0, 3.0, -1.5, 1.5]], diem: [{ x: 0, z: 1.2, nhan: 'Qua cổng kẹo que' }],
    // hai cây kẹo que khổng lồ khoanh đỏ trắng (màu khoanh đổi được), hai đầu móc gặp nhau ở giữa; vòng lá thông có nơ và chuông treo ở chỗ gặp; dây đèn màu, đụn tuyết và hộp quà ở chân
    ve: (P, o) => {
      const mau = o.mau || LH.do, r = 0.28, k0 = Math.floor(o.R() * 10)
      for (const s of [-1, 1]) {
        const p = (a, z = 0) => [s * (1.8 + 1.8 * Math.cos(a)), 3.6 + 1.8 * Math.sin(a), z]
        for (let i = 0; i < 8; i++) COT(P, r, 0.45, s * 3.6, i * 0.45, 0, i % 2 ? KEM : mau, 6)
        for (let i = 0; i < 8; i++) THANH(P, p(i * PI / 8), p((i + 1.12) * PI / 8), r * 2, i % 2 ? KEM : mau, 6)
        for (let i = 0; i < 5; i++) HAT(P, 0.13, ...p((i + 1) * PI / 6.6, 0.34).map((v, j) => (j === 1 ? v - 0.38 : v)), T[(k0 + i * 3 + (s > 0 ? 4 : 0)) % 10])
        BALL(P, 0.75, s * 3.85, 0.1, 0, LH.tuyet, 1.1, 0.5, 1.2)
        BOX(P, 0.5, 0.45, 0.5, s * 4.4, 0.3, 0.4, T[(k0 + (s > 0 ? 2 : 6)) % 10], 0.3); BOX(P, 0.14, 0.47, 0.52, s * 4.4, 0.3, 0.4, KEM, 0.3)
      }
      HAT(P, 0.42, 0, 3.62, 0, VANG)
      VONG(P, 0.6, 0.17, 0, 2.8, 0, LH.thong[0], 8); HAT(P, 0.2, -0.2, 3.38, 0.15, LH.do, 1.2, 0.8, 0.6); HAT(P, 0.2, 0.2, 3.38, 0.15, LH.do, 1.2, 0.8, 0.6)
      NON(P, 0.26, 0.4, 0, 2.6, 0, VANG, 6); HAT(P, 0.09, 0, 2.56, 0, LH.do)
    },
  },
  {
    ma: 'lh-hop-qua-khong-lo', ten: 'Hộp quà khổng lồ', nhom: 'do-le', dip: 'giang-sinh', rong: 4,
    // hộp quà cao hơn người (đổi màu được) thắt ruy băng kem, nắp hé về phía trước, nơ to trên nắp; hai hộp quà nhỏ và hai hạt lấp lánh bên cạnh
    ve: (P, o) => {
      const mau = mauCua(o), nap = toi(mau, 0.12), c2 = o.pick(T), c3 = o.pick(T)
      BOX(P, 2.0, 1.7, 2.0, 0, 0.85, 0, mau); BOX(P, 0.34, 1.72, 2.04, 0, 0.85, 0, KEM); BOX(P, 2.04, 1.72, 0.34, 0, 0.85, 0, KEM)
      HOPX(P, 2.2, 0.36, 2.2, 0, 2.1, -0.02, nap, -0.2); HOPX(P, 0.34, 0.4, 2.24, 0, 2.1, -0.02, KEM, -0.2); HOPX(P, 2.24, 0.4, 0.34, 0, 2.1, -0.02, KEM, -0.2)
      HAT(P, 0.34, -0.38, 2.52, -0.05, KEM, 1.2, 0.8, 0.6); HAT(P, 0.34, 0.38, 2.52, -0.05, KEM, 1.2, 0.8, 0.6); HAT(P, 0.17, 0, 2.46, -0.03, nhat(mau, 0.5))
      BOX(P, 0.6, 0.5, 0.6, 1.5, 0.25, 0.7, c2, 0.4); BOX(P, 0.16, 0.52, 0.62, 1.5, 0.25, 0.7, KEM, 0.4)
      BOX(P, 0.46, 0.4, 0.46, -1.45, 0.2, 0.85, c3, -0.3); BOX(P, 0.48, 0.42, 0.12, -1.45, 0.2, 0.85, VANG, -0.3)
      HAT(P, 0.14, -0.55, 2.2, 1.12, VANG); HAT(P, 0.11, 0.5, 2.38, 1.08, VANG)
    },
  },
  {
    ma: 'lh-lo-suoi-tat', ten: 'Lò sưởi treo tất', nhom: 'do-le', dip: 'giang-sinh', rong: 4,
    // lò sưởi gạch có ống khói phủ tuyết, lửa đang cháy; ba chiếc tất treo ở mép mặt lò, chiếc giữa đổi màu được
    ve: (P, o) => {
      const mau = o.mau || LH.do, tat = [[-0.12, 0], [0.12, 0], [0.12, -0.42], [0.34, -0.5], [0.34, -0.68], [-0.12, -0.68]]
      BOX(P, 2.6, 1.6, 0.9, 0, 0.8, 0, LH.gach); BOX(P, 1.3, 1.0, 0.1, 0, 0.5, 0.42, '#3a2c3a'); BOX(P, 3.0, 0.16, 1.1, 0, 1.68, 0, KEM)
      BOX(P, 1.5, 1.5, 0.7, 0, 2.5, -0.05, LH.gachDam); BOX(P, 1.7, 0.18, 0.9, 0, 3.34, -0.05, LH.tuyet)
      BOX(P, 0.9, 0.16, 0.16, 0, 0.08, 0.56, G[0])
      for (const [x, h] of [[0, 0.62], [-0.26, 0.42], [0.28, 0.46]]) GAI(P, [x, 0.14, 0.54], [x, 0.14 + h, 0.56], 0.15, x ? LH.cam : LH.mai, 3)
      ;[[-0.95, T[3]], [0, mau], [0.95, T[2]]].forEach(([x, c]) => { DUN(P, tat, 0.12, x, 1.6, 0.62, c); BOX(P, 0.32, 0.14, 0.16, x, 1.55, 0.62, KEM) })
    },
  },
]

// ════════ NGÀY NHÀ GIÁO VÀ KHAI GIẢNG (6) ════════
const NHA_GIAO = [
  {
    ma: 'lh-buc-phat-bieu', ten: 'Bục phát biểu', nhom: 'do-le', dip: 'nha-giao', rong: 4,
    // bục thấp trải thảm (đổi màu được); bục đứng nói bằng gỗ có mặt nghiêng, tấm kem TRỐNG gắn ô trám vàng, micrô, bó hoa trên mép bục; hai chậu hoa hai bên
    ve: (P, o) => {
      const mau = o.mau || LH.do
      BOX(P, 2.6, 0.22, 1.7, 0, 0.11, 0, G[2]); BOX(P, 2.3, 0.03, 1.4, 0, 0.235, 0, mau)
      BOX(P, 0.9, 1.05, 0.5, 0, 0.77, 0.1, G[3]); HOPX(P, 1.0, 0.08, 0.62, 0, 1.34, 0.1, G[1], -0.25)
      BOX(P, 0.7, 0.75, 0.04, 0, 0.8, 0.36, KEM); HOPX(P, 0.26, 0.26, 0.05, 0, 0.8, 0.38, VANG, 0, PI / 4)
      THANH(P, [0.22, 1.34, 0.1], [0.12, 1.74, -0.18], 0.07, DEN, 3); HAT(P, 0.09, 0.12, 1.77, -0.2, DEN)
      BOX(P, 0.74, 0.1, 0.1, 0, 1.34, 0.42, LA[1]); HAT(P, 0.15, -0.26, 1.42, 0.44, LH.hong); HAT(P, 0.15, 0, 1.46, 0.46, LH.mai); HAT(P, 0.15, 0.26, 1.42, 0.44, LH.do)
      for (const s of [-1, 1]) { BOX(P, 0.36, 0.34, 0.36, s * 1.05, 0.39, 0.55, KEM); HAT(P, 0.3, s * 1.05, 0.72, 0.55, LA[1], 1, 0.8, 1); HAT(P, 0.14, s * 1.05 - 0.1, 0.96, 0.6, LH.hong); HAT(P, 0.14, s * 1.05 + 0.12, 0.92, 0.5, LH.mai) }
    },
  },
  {
    ma: 'lh-ke-hoa-chuc-mung', ten: 'Kệ hoa chúc mừng', nhom: 'do-le', dip: 'nha-giao', rong: 3,
    // kệ ba chân bắt chéo; bó hoa lớn xếp hình quạt trên đỉnh (bông giữa đổi màu được), bó nhỏ ở lưng chừng; hai dải băng đỏ TRỐNG thả xoè xuống
    ve: (P, o) => {
      const mau = mauCua(o), hoa = [mau, KEM, LH.mai]
      const bong = (x, y, z, r, c, nhuy) => { GAI(P, [x, y, z], [x, y + 0.03, z + 0.09], r, c, 5); if (nhuy) HAT(P, r * 0.36, x, y + 0.03, z + 0.09, LH.cam) }
      for (const a of [0.5, 2.6, 4.7]) THANH(P, [0.6 * Math.sin(a), 0, 0.6 * Math.cos(a)], [-0.15 * Math.sin(a), 1.75, -0.15 * Math.cos(a)], 0.09, G[3], 3)
      BALL(P, 0.66, 0, 2.05, -0.05, LA[1], 1.15, 1, 0.45); bong(0, 2.05, 0.27, 0.32, hoa[0], true)
      for (let i = 0; i < 6; i++) { const a = i * PI / 3 + PI / 6; bong(0.52 * Math.cos(a), 2.05 + 0.52 * Math.sin(a), 0.2, 0.25, hoa[(i + 1) % 3]) }
      for (const s of [-1, 1]) HOPX(P, 0.22, 1.2, 0.03, s * 0.42, 1.0, 0.3, LH.do, 0, s * 0.14)
      BALL(P, 0.32, 0, 0.95, 0.2, LA[0], 1.1, 0.8, 1); bong(-0.2, 0.98, 0.46, 0.2, hoa[1]); bong(0.2, 0.98, 0.46, 0.2, hoa[2]); bong(0, 1.2, 0.36, 0.2, hoa[0], true)
    },
  },
  {
    ma: 'lh-cong-khai-giang', ten: 'Cổng chào khai giảng', nhom: 'cong-lon', dip: 'nha-giao', rong: 10, sau: 3, nganSach: 1200,
    chan: [[-4.4, -3.3, -0.55, 0.55], [3.3, 4.4, -0.55, 0.55]], loiDi: [[-3.3, 3.3, -1.5, 1.5]], diem: [{ x: 0, z: 1.2, nhan: 'Qua cổng khai giảng' }],
    // hai cột (đổi màu được) gắn ngôi sao; xà ngang là cây bút chì khổng lồ; băng kem TRỐNG treo dưới bút chì, dây cờ đuôi nheo; mỗi đầu cột buộc ba quả bóng bay
    ve: (P, o) => {
      const mau = o.mau || LH.xanhCot, k0 = Math.floor(o.R() * 10)
      for (const s of [-1, 1]) {
        const x = s * 3.85
        BOX(P, 1.1, 0.35, 1.1, x, 0.175, 0, D[2]); BOX(P, 0.75, 3.9, 0.75, x, 2.3, 0, mau)
        BOX(P, 0.85, 0.2, 0.85, x, 1.0, 0, KEM); BOX(P, 0.85, 0.2, 0.85, x, 3.6, 0, KEM)
        DUN(P, SAO(0.3), 0.08, x, 2.3, 0.4, VANG)
        ;[[0, 5.95, 0], [-0.5, 5.5, 0.2], [0.5, 5.55, -0.15]].forEach(([dx, y, z], i) => {
          BALL(P, 0.42, x + s * dx, y, z, T[(k0 + i * 3 + (s > 0 ? 5 : 0)) % 10], 1, 1.15, 1); THANH(P, [x, 4.9, 0], [x + s * dx, y - 0.45, z], 0.07, KEM, 3)
        })
        BOX(P, 0.1, 0.34, 0.06, s * 2.4, 4.15, 0, KEM)
      }
      TRUN(P, 0.36, 7.4, -0.3, 4.6, 0, LH.mai, 6, 'x', true); TRUN(P, 0.38, 0.4, -4.2, 4.6, 0, KL, 6, 'x', true); TRUN(P, 0.36, 0.5, -4.65, 4.6, 0, LH.hong, 6, 'x')
      TRUN(P, 0.36, 0.9, 3.85, 4.6, 0, '#e9c9a0', 6, 'x', true, 0.1); TRUN(P, 0.1, 0.3, 4.45, 4.6, 0, DEN, 6, 'x', false, 0)
      BOX(P, 5.6, 0.9, 0.1, 0, 3.55, 0, mau); BOX(P, 5.3, 0.62, 0.14, 0, 3.55, 0, KEM)
      THANH(P, [-3.47, 3.0, 0], [0, 2.72, 0], 0.07, KEM, 3); THANH(P, [0, 2.72, 0], [3.47, 3.0, 0], 0.07, KEM, 3)
      for (let i = 0; i < 10; i++) { const x = -3.06 + i * 0.68; DUN(P, [[-0.2, 0], [0.2, 0], [0, -0.42]], 0.04, x, 2.72 + Math.abs(x) * 0.08, 0, T[(k0 + i * 3) % 10]) }
    },
  },
  {
    ma: 'lh-tham-do', ten: 'Thảm đỏ lối vào', nhom: 'do-le', dip: 'nha-giao', rong: 4,
    // thảm dài 4,6 trải dọc lối đi (đổi màu được) viền vàng; bốn cọc vàng nối hai dây nhung chùng hai bên
    ve: (P, o) => {
      const mau = o.mau || LH.do
      BOX(P, 1.9, 0.05, 4.6, 0, 0.025, 0, mau)
      for (const s of [-1, 1]) {
        BOX(P, 0.12, 0.06, 4.6, s * 0.95, 0.03, 0, VANG)
        for (const z of [-1.8, 1.8]) { HAT(P, 0.26, s * 1.4, 0.05, z, VANG, 1, 0.3, 1); BOX(P, 0.1, 0.95, 0.1, s * 1.4, 0.5, z, VANG); HAT(P, 0.14, s * 1.4, 1.02, z, VANG) }
        THANH(P, [s * 1.4, 0.92, -1.8], [s * 1.4, 0.66, 0], 0.1, toi(mau, 0.2), 3); THANH(P, [s * 1.4, 0.66, 0], [s * 1.4, 0.92, 1.8], 0.1, toi(mau, 0.2), 3)
      }
    },
  },
  {
    ma: 'lh-bang-tri-an', ten: 'Bảng tri ân', nhom: 'do-le', dip: 'nha-giao', rong: 5,
    // bảng lớn hai chân có mái che nhỏ; mặt bảng (đổi màu được) để TRỐNG, giữa là trái tim hồng, quanh đó bảy tấm thiệp màu không chữ dán hơi nghiêng
    ve: (P, o) => {
      const mau = o.mau || LH.xanhBang
      for (const s of [-1, 1]) { BOX(P, 0.14, 2.4, 0.14, s * 1.55, 1.2, -0.06, G[1]); BOX(P, 0.3, 0.12, 0.9, s * 1.55, 0.06, 0, G[1]) }
      BOX(P, 3.3, 1.7, 0.08, 0, 1.55, 0, G[3]); BOX(P, 3.1, 1.5, 0.1, 0, 1.55, 0.02, mau); BOX(P, 3.5, 0.12, 0.44, 0, 2.48, 0, LH.ngoi)
      DUN(P, TIM(0.62), 0.06, 0, 1.58, 0.1, LH.hong)
      ;[[-1.2, 2.0, T[1]], [-0.72, 1.28, T[2]], [-1.25, 1.2, KEM], [0.75, 2.0, KEM], [1.22, 1.62, T[7]], [0.78, 1.14, T[4]], [-0.62, 1.98, T[5]]]
        .forEach(([x, y, c], i) => HOPX(P, 0.32, 0.38, 0.03, x, y, 0.09, c, 0, i % 2 ? 0.12 : -0.1))
    },
  },
  {
    ma: 'lh-hang-ghe-no', ten: 'Hàng ghế có nơ', nhom: 'do-le', dip: 'nha-giao', rong: 4, ngoi: [[-0.85, 0.62, 0.08], [0, 0.62, 0.08], [0.85, 0.62, 0.08]],
    // ba ghế bọc áo kem cho khách mời; mỗi ghế một đai vải quanh tựa và một chiếc nơ to trên đỉnh tựa (đổi màu được)
    ve: (P, o) => {
      const mau = mauCua(o)
      for (const x of [-0.85, 0, 0.85]) {
        BOX(P, 0.62, 0.5, 0.6, x, 0.25, 0.05, KEM); BOX(P, 0.62, 0.75, 0.12, x, 0.875, -0.25, KEM); BOX(P, 0.66, 0.16, 0.16, x, 1.0, -0.25, mau)
        HAT(P, 0.2, x - 0.2, 1.33, -0.25, mau, 1.1, 0.8, 0.6); HAT(P, 0.2, x + 0.2, 1.33, -0.25, mau, 1.1, 0.8, 0.6); HAT(P, 0.1, x, 1.31, -0.25, toi(mau, 0.2))
      }
    },
  },
]

// ════════ SINH NHẬT VÀ HỘI CHỢ (6) ════════
const SINH_NHAT = [
  {
    ma: 'lh-banh-sinh-nhat-lon', ten: 'Bánh sinh nhật khổng lồ', nhom: 'do-le', dip: 'sinh-nhat', rong: 4,
    // bánh ba tầng cao hơn người: tầng dưới và tầng trên đổi màu được, tầng giữa kem, hai vành kem viền mép; ba cây nến đang cháy và một quả dâu trên đỉnh
    ve: (P, o) => {
      const mau = o.mau || LH.hong
      CYL(P, 1.3, 1.3, 0.8, 0, 0.4, 0, mau, 8); CYL(P, 0.95, 0.95, 0.7, 0, 1.15, 0, KEM, 8); CYL(P, 0.6, 0.6, 0.6, 0, 1.8, 0, mau, 8)
      COT(P, 1.35, 0.18, 0, 0.64, 0, KEM, 8, 1.35); COT(P, 0.65, 0.16, 0, 1.96, 0, KEM, 8, 0.65)
      ;[[0, -0.28, T[2]], [-0.3, 0.16, T[1]], [0.3, 0.16, T[3]]].forEach(([x, z, c]) => { BOX(P, 0.11, 0.5, 0.11, x, 2.35, z, c); HAT(P, 0.1, x, 2.72, z, LH.cam, 1, 1.6, 1) })
      HAT(P, 0.16, 0, 2.2, 0.36, LH.do)
    },
  },
  {
    ma: 'lh-ban-tiec', ten: 'Bàn tiệc sinh nhật', nhom: 'do-le', dip: 'sinh-nhat', rong: 4,
    // bàn tròn phủ khăn chạm đất (đổi màu được); trên bàn có bánh nhỏ cắm nến, hai mũ chóp, cốc nước, hộp quà; hai quả bóng bay buộc ở mép bàn
    ve: (P, o) => {
      const mau = mauCua(o), k0 = Math.floor(o.R() * 10)
      CYL(P, 1.0, 1.08, 0.78, 0, 0.39, 0, mau, 8); DIA(P, 0.86, 0, 0.785, 0, KEM, 8)
      CYL(P, 0.3, 0.3, 0.26, 0, 0.92, -0.12, LH.hong, 6); BOX(P, 0.07, 0.24, 0.07, 0, 1.17, -0.12, LH.mai); HAT(P, 0.07, 0, 1.36, -0.12, LH.cam, 1, 1.5, 1)
      for (const [x, z, i] of [[-0.56, 0.28, 2], [0.58, 0.22, 5]]) { NON(P, 0.17, 0.42, x, 0.79, z, T[(k0 + i) % 10], 5); HAT(P, 0.07, x, 1.24, z, KEM) }
      COT(P, 0.09, 0.22, -0.18, 0.79, 0.56, T[(k0 + 4) % 10], 5, 0.12); DIA(P, 0.12, -0.18, 1.01, 0.56, LH.cam, 5)
      BOX(P, 0.3, 0.24, 0.3, 0.26, 0.91, 0.5, T[(k0 + 7) % 10], 0.4)
      ;[[-1.25, 2.3, -0.2, 1], [-0.85, 2.75, -0.45, 8]].forEach(([x, y, z, i]) => { THANH(P, [-0.95, 0.75, -0.3], [x, y - 0.4, z], 0.07, KEM, 3); BALL(P, 0.4, x, y, z, T[(k0 + i) % 10], 1, 1.15, 1) })
    },
  },
  {
    ma: 'lh-gian-vong-quay', ten: 'Gian vòng quay may mắn', nhom: 'do-le', dip: 'sinh-nhat', rong: 4,
    // vòng quay tám múi màu trên giá chữ A, kim chỉ đỏ ở đỉnh, núm vàng giữa; quầy thấp phía trước (đổi màu được) bày hai hộp quà
    ve: (P, o) => {
      const mau = mauCua(o), R = 1.1, cy = 2.0
      BOX(P, 1.7, 0.14, 0.9, 0, 0.07, -0.35, G[1]); THANH(P, [-0.7, 0.14, -0.35], [-0.1, cy, -0.35], 0.13, G[2]); THANH(P, [0.7, 0.14, -0.35], [0.1, cy, -0.35], 0.13, G[2])
      TRUN(P, R + 0.08, 0.16, 0, cy, -0.2, KEM, 8, 'z')
      for (let i = 0; i < 8; i++) { const a0 = i * PI / 4 + PI / 8, a1 = a0 + PI / 4; DUN(P, [[0, 0], [R * Math.cos(a0), R * Math.sin(a0)], [R * Math.cos(a1), R * Math.sin(a1)]], 0.06, 0, cy, -0.1, T[(i * 3 + 1) % 10]) }
      HAT(P, 0.16, 0, cy, -0.02, VANG); GAI(P, [0, cy + R + 0.36, -0.06], [0, cy + R - 0.12, -0.06], 0.14, LH.do, 4)
      BOX(P, 2.2, 0.7, 0.5, 0, 0.35, 0.75, mau); BOX(P, 2.3, 0.08, 0.6, 0, 0.74, 0.75, KEM)
      BOX(P, 0.34, 0.3, 0.34, -0.6, 0.93, 0.75, T[2], 0.3); BOX(P, 0.3, 0.26, 0.3, 0.55, 0.91, 0.75, T[7], -0.3)
    },
  },
  {
    ma: 'lh-cong-hoi-cho', ten: 'Cổng hội chợ', nhom: 'cong-lon', dip: 'sinh-nhat', rong: 10, sau: 3, nganSach: 1200,
    chan: [[-4.6, -3.2, -0.7, 0.7], [3.2, 4.6, -0.7, 0.7]], loiDi: [[-3.2, 3.2, -1.5, 1.5]], diem: [{ x: 0, z: 1.2, nhan: 'Qua cổng hội chợ' }],
    // hai tháp sọc (màu sọc đổi được) mái chóp cắm cờ; vòm cong nhiều màu có dãy bóng đèn; tấm biển bầu TRỐNG giữa vòm, hai ngôi sao; hai dây cờ đuôi nheo
    ve: (P, o) => {
      const mau = o.mau || LH.do, k0 = Math.floor(o.R() * 10), e = (a) => [3.5 * Math.cos(a), 3.4 + 1.7 * Math.sin(a)]
      for (const s of [-1, 1]) {
        const x = s * 3.9
        BOX(P, 1.3, 0.3, 1.3, x, 0.15, 0, D[2])
        for (let i = 0; i < 6; i++) BOX(P, 1.0, 0.55, 1.0, x, 0.575 + i * 0.55, 0, i % 2 ? KEM : mau)
        BOX(P, 1.24, 0.14, 1.24, x, 3.67, 0, VANG); NON(P, 0.85, 1.1, x, 3.74, 0, mau, 6)
        THANH(P, [x, 4.8, 0], [x, 5.5, 0], 0.07, G[3], 3); DUN(P, [[0, 0.2], [0.5, 0], [0, -0.2]], 0.04, x, 5.3, 0, LH.mai)
        for (let i = 0; i < 4; i++) { const t = (i + 0.5) / 4.5, px = x + (0 - x) * t * 0.82, py = 4.7 - 1.0 * t + 0.6 * t * t; DUN(P, [[-0.18, 0], [0.18, 0], [0, -0.4]], 0.04, px, py + 0.75, 0.5, T[(k0 + i * 3 + (s > 0 ? 5 : 0)) % 10]) }
      }
      for (let i = 0; i < 9; i++) {
        const p = e(i * PI / 9), q = e((i + 1) * PI / 9), goc = Math.atan2(q[1] - p[1], q[0] - p[0])
        HOPX(P, Math.hypot(q[0] - p[0], q[1] - p[1]) * 1.1, 0.5, 0.34, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0, T[(k0 + i * 3) % 10], 0, goc)
        const d = e((i + 0.5) * PI / 9); HAT(P, 0.13, d[0] * 0.9, 3.4 + (d[1] - 3.4) * 0.84, 0.1, SANG)
      }
      BOX(P, 2.6, 1.1, 0.16, 0, 5.3, 0, VANG); BOX(P, 2.3, 0.82, 0.22, 0, 5.3, 0, KEM)
      DUN(P, SAO(0.34), 0.1, -1.75, 5.45, 0, LH.mai); DUN(P, SAO(0.34), 0.1, 1.75, 5.45, 0, LH.mai)
    },
  },
  {
    ma: 'lh-quay-qua', ten: 'Quầy đổi quà', nhom: 'do-le', dip: 'sinh-nhat', rong: 4,
    // quầy kem có mặt, hai sọc và diềm trên đầu giá đổi màu được (diềm để TRỐNG); trên quầy ngồi một chú gấu bông và hai hộp quà; giá phía sau bày ba món quà nhỏ
    ve: (P, o) => {
      const mau = mauCua(o)
      BOX(P, 2.5, 0.85, 0.8, 0, 0.425, 0.2, KEM); BOX(P, 2.6, 0.1, 0.9, 0, 0.9, 0.2, mau)
      for (const x of [-0.7, 0.7]) BOX(P, 0.42, 0.85, 0.04, x, 0.425, 0.61, mau)
      for (const s of [-1, 1]) BOX(P, 0.1, 2.5, 0.1, s * 1.2, 1.25, -0.3, G[2])
      BOX(P, 2.5, 0.1, 0.3, 0, 1.75, -0.3, G[2]); BOX(P, 2.7, 0.34, 0.1, 0, 2.45, -0.26, mau)
      BOX(P, 0.4, 0.42, 0.34, 0.55, 1.16, 0.15, LH.long); BALL(P, 0.27, 0.55, 1.58, 0.17, LH.long); HAT(P, 0.1, 0.36, 1.82, 0.17, LH.longDam); HAT(P, 0.1, 0.74, 1.82, 0.17, LH.longDam); HAT(P, 0.1, 0.55, 1.52, 0.42, KEM)
      BOX(P, 0.4, 0.34, 0.4, -0.75, 1.12, 0.2, T[2], 0.2); BOX(P, 0.3, 0.28, 0.3, -0.25, 1.09, 0.3, T[7], -0.3)
      HAT(P, 0.2, -0.65, 2.02, -0.3, T[0]); HAT(P, 0.2, 0.05, 2.02, -0.3, LH.mai); HAT(P, 0.2, 0.75, 2.02, -0.3, T[4])
    },
  },
  {
    ma: 'lh-chum-bong-bay-lon', ten: 'Chùm bóng bay lớn', nhom: 'do-le', dip: 'sinh-nhat', rong: 4,
    // chín quả bóng bay chụm thành vòm cao gần 4, buộc vào một hộp quà chặn dưới đất; quả trên đỉnh và hộp chặn đổi màu được
    ve: (P, o) => {
      const mau = mauCua(o), k0 = Math.floor(o.R() * 10)
      BOX(P, 0.6, 0.5, 0.6, 0, 0.25, 0, mau, 0.3); THANH(P, [0, 0.5, 0], [0, 2.2, 0], 0.09, KEM, 3)
      for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.5; BALL(P, 0.5, 0.78 * Math.cos(a), 2.45, 0.78 * Math.sin(a), T[(k0 + i * 3) % 10], 1, 1.15, 1) }
      for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 1.3; BALL(P, 0.5, 0.6 * Math.cos(a), 3.1, 0.6 * Math.sin(a), T[(k0 + i * 3 + 5) % 10], 1, 1.15, 1) }
      BALL(P, 0.52, 0, 3.72, 0, mau, 1, 1.15, 1)
    },
  },
]

// ════════ HOÁ TRANG (4): vui, không đáng sợ ════════
const HOA_TRANG = [
  {
    ma: 'lh-den-bi-ngo', ten: 'Đèn bí ngô cười', nhom: 'do-le', dip: 'hoa-trang', rong: 3,
    // quả bí ngô ba múi (đổi màu được), mắt tam giác và miệng cười sáng đèn nằm ở nửa trên mặt quả để máy quay nhìn thấy; cuống xanh, lá; bên cạnh là quả bí con cũng có mắt
    ve: (P, o) => {
      const mau = o.mau || LH.bi, dam = toi(mau, 0.1)
      BALL(P, 0.8, 0, 0.74, 0.05, mau, 1.15, 0.92, 1); BALL(P, 0.72, -0.58, 0.72, -0.12, dam, 0.8, 0.9, 1); BALL(P, 0.72, 0.58, 0.72, -0.12, dam, 0.8, 0.9, 1)
      const mat = (th, ph, k = 0.95) => [0.92 * k * Math.cos(ph) * Math.sin(th), 0.74 + 0.736 * k * Math.sin(ph), 0.05 + 0.8 * k * Math.cos(ph) * Math.cos(th)] // điểm trên mặt múi giữa
      for (const s of [-1, 1]) GAI(P, mat(s * 0.44, 0.66, 0.86), mat(s * 0.44, 0.66, 1.0), 0.19, SANG, 3)
      const mieng = [mat(-0.66, 0.34), mat(-0.24, 0.1), mat(0.24, 0.1), mat(0.66, 0.34)]
      for (let i = 0; i < 3; i++) THANH(P, mieng[i], mieng[i + 1], 0.15, SANG)
      THANH(P, [0, 1.38, 0], [0.12, 1.72, 0.04], 0.16, LA[0]); HAT(P, 0.16, 0.3, 1.5, 0.05, LA[1], 1.5, 0.4, 1)
      BALL(P, 0.36, 1.15, 0.33, 0.35, mau, 1.15, 0.9, 1.1); THANH(P, [1.15, 0.62, 0.35], [1.2, 0.82, 0.37], 0.1, LA[0])
      for (const s of [-1, 1]) HAT(P, 0.08, 1.15 + s * 0.15, 0.5, 0.66, SANG, 1, 1.2, 0.8)
    },
  },
  {
    ma: 'lh-ma-vai', ten: 'Con ma vải dễ thương', nhom: 'do-le', dip: 'hoa-trang', rong: 3,
    // tấm vải trắng trùm kín chạm đất, gấu vải xoè; hai tay tròn giơ ngang, mắt đen tròn, má hồng, miệng cười nhỏ; thắt một chiếc nơ (đổi màu được)
    ve: (P, o) => {
      const mau = o.mau || LH.tim
      COT(P, 1.12, 0.3, 0, 0, 0, KEM, 8, 0.86); COT(P, 0.86, 1.0, 0, 0.3, 0, KEM, 8, 0.6); VOM(P, 0.6, 0, 1.3, 0, KEM, 8)
      for (const s of [-1, 1]) {
        BALL(P, 0.24, s * 0.84, 1.3, 0.12, KEM, 1.5, 0.85, 0.9)
        BALL(P, 0.12, s * 0.24, 1.55, 0.5, DEN, 0.9, 1.35, 0.5); HAT(P, 0.1, s * 0.42, 1.3, 0.56, LH.hong, 1, 0.7, 0.4)
        HAT(P, 0.16, s * 0.2, 0.92, 0.74, mau, 1.2, 0.8, 0.5)
      }
      HAT(P, 0.08, 0, 1.3, 0.6, DEN, 1.4, 0.7, 0.5); HAT(P, 0.09, 0, 0.92, 0.76, toi(mau, 0.2))
    },
  },
  {
    ma: 'lh-mang-nhen-giay', ten: 'Mạng nhện giấy', nhom: 'do-le', dip: 'hoa-trang', rong: 4,
    // mạng nhện cắt giấy sáu cạnh căng giữa hai cọc đầu cam; chú nhện tròn (đổi màu được) mắt to bám trên mạng
    ve: (P, o) => {
      const mau = o.mau || LH.tim, cy = 1.75, q = (r, i) => [r * Math.cos(i * PI / 3), cy + r * Math.sin(i * PI / 3), 0]
      for (const s of [-1, 1]) { BOX(P, 0.12, 3.2, 0.12, s * 1.62, 1.6, 0, G[1]); HAT(P, 0.18, s * 1.62, 3.3, 0, LH.bi) }
      for (let i = 0; i < 3; i++) THANH(P, q(1.6, i), q(1.6, i + 3), 0.09, KEM, 3)
      for (const r of [0.75, 1.35]) for (let i = 0; i < 6; i++) THANH(P, q(r, i), q(r, i + 1), 0.09, KEM, 3)
      BALL(P, 0.3, 0.5, cy - 0.6, 0.2, mau); HAT(P, 0.18, 0.5, cy - 0.86, 0.3, mau)
      for (const s of [-1, 1]) { HAT(P, 0.09, 0.5 + s * 0.1, cy - 0.82, 0.44, KEM); THANH(P, [0.5 + s * 0.2, cy - 0.55, 0.2], [0.5 + s * 0.62, cy - 0.3, 0.2], 0.07, mau, 3); THANH(P, [0.5 + s * 0.2, cy - 0.7, 0.2], [0.5 + s * 0.6, cy - 0.95, 0.2], 0.07, mau, 3) }
    },
  },
  {
    ma: 'lh-noi-keo', ten: 'Nồi kẹo', nhom: 'do-le', dip: 'hoa-trang', rong: 3,
    // nồi ba chân (đổi màu được) vành rộng, đầy kẹo: ba que kẹo mút, bốn viên kẹo gói, một cây kẹo que móc ở vành
    ve: (P, o) => {
      const mau = o.mau || LH.timDam
      for (const a of [0.6, 2.7, 4.8]) HAT(P, 0.16, 0.42 * Math.sin(a), 0.1, 0.42 * Math.cos(a), mau, 1, 1.2, 1)
      CYL(P, 0.74, 0.5, 0.75, 0, 0.55, 0, mau, 8); CYL(P, 0.84, 0.84, 0.1, 0, 0.95, 0, toi(mau, 0.2), 8); DIA(P, 0.7, 0, 1.005, 0, LH.tim, 8)
      ;[[-0.3, -0.2, T[0]], [0.3, -0.25, T[6]], [0, -0.45, T[1]]].forEach(([x, z, c], i) => { THANH(P, [x, 1.0, z], [x * 1.5, 1.55 + i * 0.1, z * 1.3], 0.07, KEM, 3); HAT(P, 0.2, x * 1.5, 1.62 + i * 0.1, z * 1.3, c, 1, 1, 0.4) })
      ;[[-0.35, 0.25, T[3]], [0.05, 0.38, T[7]], [0.4, 0.15, T[5]], [0, 0, T[2]]].forEach(([x, z, c]) => HAT(P, 0.15, x, 1.08, z, c, 1.5, 0.8, 0.9))
      THANH(P, [0.82, 0.7, 0.3], [0.82, 1.3, 0.3], 0.1, LH.do); THANH(P, [0.82, 1.3, 0.3], [0.6, 1.5, 0.3], 0.1, KEM)
    },
  },
]

// ════════ GHÉP THỬ (2): không tính ngân sách ════════
// Món lấy từ file này, trang-tri.js (đồ theo dịp đã có), cay.js (cây đào, chậu mai, chậu quất) và do-an.js (mứt, bánh chưng, bánh trung thu), đặt bằng datMon; không vẽ lại.
const NEN = 0.07 // mặt gạch quảng trường; mọi món đặt lên mức này
const tim = (kho, ma) => kho.find((m) => m.ma === ma)
const moiKho = (ma) => { const m = tim(DANH_MUC, ma) || tim(KHO_TRANG_TRI, ma) || tim(KHO_CAY, ma) || tim(KHO_DO_AN, ma); if (!m) throw new Error('không có món ' + ma); return m }
// đặt món rời [mã, x, z, góc, phóng, nâng thêm y, màu]
function datDs(P, o, ds) { for (const [ma, x, z, ry = 0, s = 1, y = 0, mau] of ds) datMon(P, moiKho(ma), x, z, mau ? { ...o, mau } : o, ry, s, NEN + y) }
// nền quảng trường lát gạch rộng w sâu d: viền sáng, lối đi rộng 6 chạy dọc trục z qua cổng
function nenQuangTruong(P, w, d, lat, vien, loi) { BOX(P, w, 0.06, d, 0, 0.03, 0, vien); TAM(P, w - 1.2, d - 1.2, 0, 0.065, 0, lat); TAM(P, 6, d - 1.2, 0, NEN, 0, loi) }
// bàn thấp phủ khăn để bày đồ ăn của do-an.js (phóng to 2,2 lần cho vừa mắt ở quảng trường)
function banBay(P, o, x, z, ry, mau, mon) {
  BOX(P, 1.9, 0.6, 1.0, x, NEN + 0.3, z, mau, ry); BOX(P, 2.0, 0.06, 1.1, x, NEN + 0.63, z, KEM, ry)
  mon.forEach((ma, i) => { const dx = (i - (mon.length - 1) / 2) * 0.85; datMon(P, moiKho(ma), x + dx * Math.cos(ry), z - dx * Math.sin(ry), o, ry, 2.2, NEN + 0.66) })
}

const GHEP = [
  {
    ma: 'lh-ghep-quang-truong-tet', ten: 'Ghép thử: quảng trường ngày Tết', nhom: 'ghep', dip: 'tet', rong: 28, khongNganSach: true, khongNguoiMau: true,
    // quảng trường 26 × 20, cổng chào Tết ở mép trước. Giữa là cây đào lớn và mâm ngũ quả; bên trái gian ông đồ, dây lì xì, bàn mứt và bánh chưng;
    // bên phải chòi luộc bánh chưng, đội lân hai con với trống; cành đào, chậu mai, chậu quất, chậu đào quanh sân; cổng câu đối và hai dây đèn lồng ở cuối sân
    ve: (P, o) => {
      nenQuangTruong(P, 26, 20, MAU.gach[0], MAU.vien, MAU.gach[1])
      datDs(P, o, [
        ['lh-cong-chao-tet', 0, 8.0],
        ['cay-dao', 0, -2.2, 0, 1.3], ['lh-mam-ngu-qua', 0, 1.2],
        ['lh-canh-dao-lon', -6.4, 4.8], ['cay-mai', 6.4, 5.2, 0, 0.9],
        ['lh-gian-ong-do', -8.6, 0.2, 0.55], ['lh-day-li-xi', -8.6, -4.8, 0.25], ['lh-day-li-xi', 9.6, -1.6, -0.25],
        ['lh-choi-banh-chung', 8.8, -5.0, -0.55], ['banh-chung', 5.4, -3.2, -0.3],
        ['lh-lan-mua', 4.2, 2.2, -0.5, 1, 0, LH.do], ['lh-lan-mua', 6.6, 0.2, -1.1, 1, 0, LH.mai], ['lh-trong-lan', 9.2, 3.4, -0.8], ['dau-lan', 11.2, 5.4, -1.0],
        ['cay-chau-quat', -11.3, 7.6, 0, 0.9], ['cay-chau-quat', 11.3, 7.6, 0, 0.9], ['chau-dao', -11.4, -1.6], ['chau-mai', 11.4, -8.4], ['chau-dao', -11.4, -8.4],
        ['cau-doi', 0, -8.6], ['day-den-long', -6.2, -8.7], ['day-den-long', 6.2, -8.7],
      ])
      banBay(P, o, -4.2, 0.4, 0.35, LH.do, ['an-mut-tet', 'an-banh-chung'])
    },
  },
  {
    ma: 'lh-ghep-quang-truong-trung-thu', ten: 'Ghép thử: quảng trường đêm Trung thu', nhom: 'ghep', dip: 'trung-thu', rong: 28, khongNganSach: true, khongNguoiMau: true,
    // quảng trường 26 × 20 lát gạch màu chiều tối (xem thêm với &troi=troi-toi để có trời đêm), cổng đèn lồng ở mép trước. Giữa là đèn ông sao lớn, cuối sân là mặt trăng giấy;
    // bên trái bàn phá cỗ, mâm cỗ, bàn bánh trung thu; bên phải đoàn ba xe đèn kéo, lân và trống; đèn cá chép, đèn kéo quân, đèn ông sao nhỏ và dây đèn lồng quanh sân
    ve: (P, o) => {
      nenQuangTruong(P, 26, 20, '#8f9cc4', '#c9d0ea', '#a6b1d6')
      datDs(P, o, [
        ['lh-cong-den-long', 0, 8.0],
        ['lh-mat-trang-giay', 0, -7.2, 0, 1.5], ['lh-den-ong-sao-lon', 0, -1.0],
        ['lh-ban-pha-co', -6.6, 1.6, 0.4], ['mam-co', -3.9, 4.4, 0.2],
        ['lh-den-ca-chep', -9.8, -3.6, 0.4], ['lh-den-ca-chep', 9.8, -3.6, PI - 0.4, 1, 0, LH.mai],
        ['lh-xe-den-keo', 3.6, 5.4, -0.95], ['lh-xe-den-keo', 5.8, 3.8, -0.95, 1, 0, T[2]], ['lh-xe-den-keo', 8.0, 2.2, -0.95, 1, 0, T[3]],
        ['den-keo-quan', -11.2, 7.4], ['den-keo-quan', 11.2, 7.4],
        ['den-ong-sao', -4.6, -4.4, 0.3, 1, 0, T[2]], ['den-ong-sao', 4.6, -4.4, -0.3, 1, 0, T[0]], ['den-ong-sao', -7.0, -7.8, 0.2, 1, 0, T[7]], ['den-ong-sao', 7.0, -7.8, -0.2, 1, 0, T[3]],
        ['day-den-long', -10.2, -8.9], ['day-den-long', 10.2, -8.9],
        ['lh-lan-mua', 6.4, -1.6, -0.7, 1, 0, LH.do], ['lh-trong-lan', 9.4, -0.2, -0.9],
      ])
      banBay(P, o, -9.6, 5.2, 0.6, T[4], ['an-banh-trung-thu', 'an-banh-trung-thu'])
    },
  },
]

export const DANH_MUC = [...TET, ...TRUNG_THU, ...GIANG_SINH, ...NHA_GIAO, ...SINH_NHAT, ...HOA_TRANG, ...GHEP]
