// ĐÁY BIỂN — khu chung của Làng BK (phiên lang-thu). Luật: khu/CACH-DAT.md. Xem: http://localhost:<cổng>/?khu=day-bien&nhe=0
// Bố cục (một ô = 6; +z là phía dưới bản đồ):
//   · dưới cùng: cổng về phố, trạm lặn (trái) và tàu ngầm đỗ (phải), lối vỏ sò chạy thẳng lên quảng trường có đài phun bong bóng
//   · trái: RẠN SAN HÔ — các cụm san hô lớn, rừng tảo, vườn hải quỳ, vỏ sò khổng lồ, hang đá ngầm ở góc trên
//   · trên: THÀNH PHỐ DƯỚI NƯỚC — qua cổng san hô là bốn nhà vòm kính hai bên phố, cung điện vỏ sò ở cuối đường
//   · phải: TÀU ĐẮM — xác tàu lớn, hai xác thuyền nhỏ, mỏ neo, rương chìm, bình gốm; cột ngoài cùng là mép vực sâu
//   · cá và thú biển bơi lơ lửng ở nhiều tầng nước (nâng `y`, không cản đường); tôm, cua, ốc, sao biển nằm trên đáy
// Trời: kho chưa có bộ trời dưới nước, tạm dùng `troi-cuc-quang` (nền xanh thẫm, sương xanh lơ). Ô lối vỏ sò chỉ có đoạn thẳng
// nên chỗ rẽ lát ô đáy đá. Chưa có cách chơi (D11 chưa duyệt): mọi điểm bấm chỉ mở thẻ chữ.
const PI = Math.PI
const CHUA = 'Bản thử: mới có hình, chưa có cách chơi.'
const BIEN_SAU = '#123a5c'

export const KHU = {
  ma: 'day-bien', ten: 'Đáy biển', phu: 'rạn san hô, tàu đắm, thành phố dưới nước',
  kho: ['day-bien', 'thu', 'bien', 'cong-trinh'],
  o: [-10, -7, 10, 7], // 21 × 15 ô = 126 × 90
  troi: 'troi-cuc-quang',
  // nền theo vùng: cột ngoài cùng bên phải là mép vực (vực quay ra ngoài) · rạn san hô có các mảng thảm cỏ biển và đáy đá liền nhau
  // · xác tàu nằm trên một mảng đáy đá · còn lại là cát phẳng xen cát gợn
  nen: (i, j, R) => {
    if (i === 10) return ['db-o-mep-vuc', 1]
    const cat = R() < 0.5 ? 'db-o-cat-gon' : 'db-o-cat'
    if (i <= -4) { const g = Math.sin(i * 1.1 + 0.6) + Math.cos(j * 0.9 - 0.3) + Math.sin((i + j) * 0.6); return g > 0.45 ? 'db-o-co-bien' : g < -1.5 ? 'db-o-da' : cat }
    if (i >= 5 && i <= 7 && j >= 4 && j <= 5) return 'db-o-da'
    if (i >= 7 && i <= 9 && j >= -6 && j <= -5) return 'db-o-da'
    return cat
  },
  mauNgoai: BIEN_SAU,
  vao: { x: 0, z: 35.4, huong: PI },
  dung(K) {
    // đồ đặt trên đáy (nhích lên bằng mặt cát) · con vật lơ lửng hoặc nằm trên đáy: không cản đường, không có điểm bấm riêng
    const day = (ma, x, z, ry = 0, tuy = {}) => K.dat(ma, x, z, ry, { y: 0.05, ...tuy })
    const boi = (ma, x, z, ry = 0, y = 0.08, s = 1) => K.dat(ma, x, z, ry, { y, s, chan: false, diem: false })
    // một đàn cá: n con quanh (x, z), cùng bơi về một hướng, lệch nhau một chút về chỗ và độ cao
    const dan = (ma, x, z, y, n, huong, s = 1.6, toa = 3.2) => { for (let k = 0; k < n; k++) boi(ma, x + K.giua(-toa, toa), z + K.giua(-toa, toa), huong + K.giua(-0.35, 0.35), y + K.giua(-0.7, 0.7), s * K.giua(0.85, 1.15)) }
    const camQuanh = (c, le = 1.2) => K.cam(c.hop.x0 - le, c.hop.x1 + le, c.hop.z0 - le, c.hop.z1 + le)

    // ── 1. lối vỏ sò (chỉ có ô thẳng: chỗ rẽ và quảng trường lát đáy đá) ──
    K.lat('db-o-da', -1, -1, 1, 1)                    // quảng trường giữa
    K.lat('db-o-loi-vo-so', 0, 2, 0, 6, 1)            // cổng về phố → quảng trường
    K.lat('db-o-loi-vo-so', -8, 0, -2, 0, 0)          // quảng trường → rạn san hô
    K.lat('db-o-loi-vo-so', 2, 0, 9, 0, 0)            // quảng trường → mép vực
    K.lat('db-o-loi-vo-so', 0, -4, 0, -2, 1)          // quảng trường → thành phố
    K.lat('db-o-da', -6, 0, -6, 0); K.lat('db-o-loi-vo-so', -6, 1, -6, 4, 1); K.lat('db-o-loi-vo-so', -6, -4, -6, -1, 1) // nhánh trong rạn: xuống vườn hải quỳ, lên hang đá
    K.lat('db-o-da', 6, 0, 6, 0); K.lat('db-o-loi-vo-so', 6, 1, 6, 3, 1) // nhánh xuống xác tàu
    K.lat('db-o-da', -4, -7, 4, -6); K.lat('db-o-da', 0, -5, 0, -5); K.lat('db-o-loi-vo-so', -4, -5, -1, -5, 0); K.lat('db-o-loi-vo-so', 1, -5, 4, -5, 0) // sân cung điện, phố ngang
    K.cam(-9, 9, -9, 9); K.cam(-3, 3, -33, -27); K.cam(-39, -33, -3, 3); K.cam(33, 39, -3, 3); K.cam(-27, 27, -45, -33)

    // ── 2. cổng về phố lớp, trạm lặn, tàu ngầm ──
    K.dat('cong-vung-khac', 0, 41, PI, { diem: false, bien: 'Về phố lớp' })
    K.cong(0, 38.4, 'pho')
    K.bien(-6.4, 3.6, 31, 3.8, 'Đáy biển', 'rạn san hô · tàu đắm · thành phố dưới nước', 'vang')
    const tram = day('db-tram-lan', -17, 33, 0, { bien: 'Trạm lặn', the: 'Trạm lặn có ống nối: chỗ nghỉ và lấy bình khí trước khi đi xa. ' + CHUA })
    const tauNgam = day('db-tau-ngam', 17, 33.4, 0, { bien: 'Tàu ngầm', the: 'Tàu ngầm đỗ cạnh lối vào, cửa tàu mở sẵn. ' + CHUA })
    camQuanh(tram); camQuanh(tauNgam)
    K.nguoi('nghe-phi-hanh-gia', -9.4, 36.8, 0.5, { ten: 'Cô thợ lặn', loi: 'Rạn san hô ở bên trái, xác tàu đắm ở bên phải, thành phố dưới nước ở phía trước. Em cứ đi theo lối vỏ sò.' })
    K.nguoi('nghe-thuy-thu', 10.6, 37.2, -0.5, { ten: 'Bác thuỷ thủ', loi: 'Tàu ngầm của bác đỗ ở đây. Ra tới mép vực thì đứng xa xa mà nhìn thôi nhé.' })
    for (const z of [30, 21, 12]) { day('db-den-sua', -4.3, z, 0); day('db-den-sua', 4.3, z, 0) }
    day('db-cot-bong-bong', -8.6, 30.6, 0); day('db-cot-bong-bong', 8.8, 29.6, 0)
    day('db-ghe-vo-so', -5.2, 25.5, PI / 2); day('db-ghe-vo-so', 5.2, 16.5, -PI / 2)

    // ── 3. quảng trường giữa: đài phun bong bóng ──
    day('db-dai-phun-bong-bong', 0, 0, 0, { the: 'Đài phun bong bóng ở giữa quảng trường; bốn lối vỏ sò toả ra bốn phía. ' + CHUA })
    for (const [x, z, ry] of [[-6.6, -6.6, PI / 4], [6.6, -6.6, -PI / 4], [-6.6, 6.6, PI * 3 / 4], [6.6, 6.6, -PI * 3 / 4]]) day('db-ghe-vo-so', x, z, ry, { chan: false })
    for (const [x, z] of [[-7.6, -3.6], [7.6, -3.6], [-7.6, 3.6], [7.6, 3.6]]) day('db-den-sua', x, z, 0)
    day('db-bien-oc', 4.6, 7.8, 0)
    K.nguoi('ht-ca-map', -4.8, 6.4, 0.6, { ten: 'Bạn cá mập', loi: 'Tớ mặc đồ cá mập để đi cùng đàn cá cho vui!' })

    // ── 4. THÀNH PHỐ DƯỚI NƯỚC (phía trên): cổng san hô, bốn nhà vòm kính, cung điện vỏ sò ──
    day('db-cong-san-ho', 0, -13.5, 0, { bien: 'Thành phố dưới nước', bac: 'vang', the: 'Cổng san hô mở vào thành phố dưới nước. ' + CHUA })
    K.nguoi('he-bien', 5.4, -10.4, -0.4, { ten: 'Chị dẫn đường', loi: 'Qua cổng san hô là thành phố dưới nước: bốn nhà vòm kính hai bên phố, cung điện vỏ sò ở cuối đường.' })
    const cung = day('db-cung-dien-vo-so', 0, -38.4, 0, { bien: 'Cung điện vỏ sò', bac: 'vang', the: 'Cung điện xây bằng vỏ sò lớn, mái xoắn như vỏ ốc. ' + CHUA })
    K.nguoi('nu-cong-chua', 4.2, -33.6, -0.3, { ten: 'Công chúa', loi: 'Chào mừng em tới cung điện vỏ sò.' })
    for (const sx of [-1, 1]) {
      const a = day('db-vom-kinh', sx * 17, -38.6, 0, { the: 'Nhà vòm kính: bên trong khô ráo, nhìn ra thấy cá bơi quanh. ' + CHUA })
      const b = day('db-vom-kinh', sx * 17.5, -19.6, PI, { the: 'Nhà vòm kính quay mặt ra phố ngang. ' + CHUA })
      camQuanh(a); camQuanh(b)
      day('db-vo-so-ngoc', sx * 8.2, -34.6, -sx * 0.5); day('db-cot-bong-bong', sx * 9.6, -42.4, 0)
      for (const x of [9, 26]) day('db-den-sua', sx * x, -26.4, 0)
      day('db-den-sua', sx * 4.2, -20, 0)
      day('db-ghe-vo-so', sx * 8.6, -33.2, 0, { chan: false })
      day('db-hai-quy', sx * 27.2, -31.5, sx * 0.7); day('db-bot-bien', sx * 6.6, -22.6, sx * 0.9, { chan: false })
      day('db-ran-san-ho-quat', sx * 28.6, -40.6, sx * 0.4); day('db-rung-tao', sx * 26.4, -13.6, 0.3)
    }
    camQuanh(cung)
    day('db-bien-oc', -3.8, -26.2, 0)
    // sứa trôi trên phố như đèn lồng, cá mặt trăng, đàn cá heo lượn trên quảng trường
    for (const [x, z, y] of [[-8, -30, 4.2], [-3, -22, 5.4], [6, -27, 4.8], [11, -33, 6.2], [-12, -24, 6.6], [2, -16, 6], [-6, -40, 7], [14, -22, 5.2], [-15, -30, 4.6], [8, -40, 5.6]]) boi('ca-sua', x, z, K.R() * 6, y, 2.2)
    boi('ca-mat-trang', -11, -14, 1.2, 4.4, 1.8); boi('ca-mat-trang', 12.5, -12.5, -1.4, 5, 1.6)
    boi('thu-ca-heo', -4, -4, 1.9, 6.4, 1.3); boi('thu-ca-heo', 1.5, -7, 2.1, 7.2, 1.3); boi('thu-ca-heo', -8.5, -8.5, 1.8, 5.8, 1.15)
    dan('ca-chuon', 16, 6, 5.5, 5, -1.9, 1.5)

    // ── 5. RẠN SAN HÔ (bên trái) ──
    K.bien(-27, 3.4, -3.9, 3.4, 'Rạn san hô', 'san hô · rừng tảo · vườn hải quỳ', 'dong')
    // hang đá ngầm ở cuối nhánh trên
    const hang = day('db-hang-da', -36, -34.6, 0, { bien: 'Hang đá ngầm', the: 'Hang đá ngầm ở góc rạn; trong hang tối, cá đèn lồng tự thắp sáng. ' + CHUA })
    camQuanh(hang, 2)
    boi('ca-den-long', -36, -34.4, 0, 1.2, 1.5); boi('ca-den-long', -31.6, -28.6, -0.8, 2.4, 1.4); boi('ca-luon', -40.6, -29.6, 0.9, 0.1, 1.6)
    K.nguoi('pl-tham-hiem', -32, -27.6, -0.7, { ten: 'Anh thám hiểm', loi: 'Trong hang tối lắm, phải có đèn pin. Con cá kia thì khỏi cần: nó tự mang đèn trên đầu.' })
    // vỏ sò khổng lồ ở cuối lối ngang
    day('db-vo-so-ngoc', -55.4, 0, PI / 2, { s: 1.5, the: 'Vỏ sò khổng lồ mở sẵn, bên trong có một viên ngọc. ' + CHUA, nhan: 'Xem vỏ sò khổng lồ' })
    K.cam(-60, -50, -4, 4)
    // vườn hải quỳ ở cuối nhánh dưới: một vòng hải quỳ, cá hề bơi giữa
    for (const [x, z, ry] of [[-40.6, 30.6, 0.4], [-39.4, 34.6, 1.3], [-36, 36.4, 2.1], [-32.4, 34.8, 2.9], [-31.2, 30.8, 3.6], [-36, 32.4, 0]]) day('db-hai-quy', x, z, ry, { chan: false })
    K.cam(-43, -29, 27, 39)
    K.diem(-36, 28.2, 'Ngắm vườn hải quỳ', { tieuDe: 'Vườn hải quỳ', noiDung: 'Hải quỳ mọc thành vòng, cá hề sống ngay giữa các tua. ' + CHUA }, 2.6)
    for (const [x, z, y] of [[-37.4, 32, 1.6], [-34.6, 33.4, 2.1], [-36.4, 34.6, 1.3], [-33.6, 31.2, 2.6], [-38.8, 33.8, 2.4]]) boi('thu-ca-he', x, z, K.R() * 6, y, 1.7)
    K.nguoi('dip-ao-phao', -31.4, 26.8, -0.6, { ten: 'Bạn nhỏ áo phao', loi: 'Cậu nhìn kìa, cá hề chui ra chui vào giữa mấy bông hải quỳ!' })
    // cầu san hô và miệng phun nước ấm ở góc dưới
    day('db-cau-san-ho', -52, 22.6, 0.5, { chan: false })
    for (const [x, z, ry] of [[-55.6, 38.6, 0.3], [-50.4, 40.2, 2], [-57, 33.6, 4]]) day('db-mieng-phun', x, z, ry, { chan: false })
    K.cam(-60, -47, 31, 43)
    K.diem(-52, 36.2, 'Xem miệng phun nước ấm', { tieuDe: 'Miệng phun nước ấm', noiDung: 'Nước ấm phun lên từ kẽ đá dưới đáy biển. ' + CHUA }, 2.6)
    // các cụm san hô lớn, tảo, hải quỳ, bọt biển; xen san hô nhỏ, rong, sao biển, vỏ ốc
    const LON = ['db-ran-san-ho-thap', 'db-ran-san-ho-nam', 'db-ran-san-ho-quat', 'db-rung-tao', 'db-hai-quy', 'db-bot-bien', 'db-ran-san-ho-nam', 'db-ran-san-ho-quat']
    const NHO = ['bien-san-ho-canh', 'bien-san-ho-ban', 'bien-san-ho-nao', 'bien-rong-bien', 'bien-rong-bien', 'bien-sao-bien', 'bien-vo-oc', 'bien-vo-so-quat']
    K.rac(LON, 15, [-62, -43, -28, -5], { s: [0.9, 1.3], cach: 0.5 }); K.rac(NHO, 16, [-62, -41, -28, -5], { s: [0.9, 1.3], cach: 0.3, chan: false })
    K.rac(LON, 22, [-62, -41, 5, 44], { s: [0.9, 1.35], cach: 0.5 }); K.rac(NHO, 24, [-62, -41, 5, 44], { s: [0.9, 1.3], cach: 0.3, chan: false })
    K.rac(LON, 14, [-31, -11, 5, 26], { s: [0.9, 1.3], cach: 0.5 }); K.rac(NHO, 16, [-31, -11, 5, 26], { s: [0.9, 1.3], cach: 0.3, chan: false })
    K.rac(LON, 6, [-31, -27, -27, -5], { s: [0.9, 1.2], cach: 0.5 }); K.rac(NHO, 8, [-32, -26, -44, -5], { s: [0.9, 1.3], cach: 0.3, chan: false })
    // cá của rạn: đàn cá cầu vồng, cá thần tiên, cá pha lê, cá nóc, cá ngựa giữa tảo, rùa biển, mực
    dan('ca-cau-vong', -50, -16, 3.6, 6, 1.2, 1.5); dan('ca-than-tien', -48, 14, 2.8, 6, -1.9, 1.8); dan('ca-pha-le', -22, 16, 3.4, 5, 1.6, 1.4)
    dan('ca-cau-vong', -54, 28, 4.2, 4, 2.2, 1.4); dan('ca-than-tien', -24, -18, 3, 4, 0.6, 1.7)
    boi('ca-noc', -44, -8, 0.8, 1.9, 1.8); boi('ca-noc', -27, 9, -1.2, 2.3, 1.7); boi('ca-noc', -57, 16, 2.2, 1.7, 1.6)
    for (const [x, z] of [[-45.6, -21.4], [-58, -10], [-44, 18.6], [-56.4, 9.4], [-20, 22]]) boi('thu-ca-ngua', x, z, K.R() * 6, K.giua(1, 1.8), 1.8)
    boi('thu-rua-bien', -47, 3.6, 1.4, 4.6, 1.5); boi('thu-rua-bien', -22, -6, -2, 5.6, 1.3); boi('thu-muc', -58, 22, 0.7, 3, 1.5); boi('thu-muc', -27, 30.5, -1, 2.4, 1.4)

    // ── 6. TÀU ĐẮM (bên phải) ──
    K.bien(27, 3.4, 3.9, 3.4, 'Bãi tàu đắm', 'xác tàu lớn · rương chìm · mỏ neo', 'dong')
    const tau = day('db-xac-tau-lon', 36, 27.6, PI, { bien: 'Xác tàu đắm', bac: 'bac', the: 'Con tàu gỗ gãy làm đôi, nằm dưới đáy đã lâu; đi được vào khoang giữa. ' + CHUA })
    camQuanh(tau, 2.2)
    K.nguoi('pl-san-kho-bau', 41.6, 22.4, -0.9, { ten: 'Cô săn kho báu', loi: 'Bản đồ của cô vẽ đúng chỗ này. Mấy cái rương quanh xác tàu vẫn còn đóng kín.' })
    day('db-mo-neo', 47.4, 22, 0.5, { chan: false }); day('db-ruong-chim', 27.2, 33.4, 0.5, { chan: false }); day('db-ruong-chim', 46.6, 33.8, -0.7, { chan: false })
    day('bien-hom-kho-bau', 39.6, 34.4, 0.3, { chan: false }); day('bien-hom-kho-bau', 30.4, 20.8, -0.4, { chan: false })
    for (const [x, z, ry] of [[32.2, 34.6, 0.4], [43, 36.6, 1.6], [26, 26.2, -0.5], [50, 28.4, 2.2]]) day('db-binh-gom', x, z, ry, { chan: false })
    const t2 = day('bien-xac-thuyen', 51, 39.4, 0, { s: 1.5, the: 'Một chiếc thuyền nhỏ chìm cạnh con tàu lớn. ' + CHUA, nhan: 'Xem xác thuyền nhỏ' })
    day('bien-xac-thuyen', 25, 40.6, PI / 2, { s: 1.3 }); camQuanh(t2, 1.6)
    for (const [x, z, ry] of [[55, 24, 0.4], [53.6, 14.2, 1.8], [23.4, 13.4, 3]]) day('db-rung-tao', x, z, ry, { chan: false })
    K.rac(['db-ran-san-ho-thap', 'db-rung-tao', 'db-bot-bien', 'db-rung-tao'], 10, [22, 58, 6, 44], { s: [0.9, 1.3], cach: 0.6 })
    K.rac(['bien-rong-bien', 'bien-vo-oc', 'bien-sao-bien', 'bien-vo-so-quat', 'bien-san-ho-canh', 'bien-vo-trai-ngoc'], 20, [10, 58, 6, 44], { s: [0.9, 1.3], cach: 0.3, chan: false })
    // cá quanh xác tàu: cá mập con lượn vòng, đàn cá thu, cá ngừ, cá kiếm, cá đuối, mực
    boi('ca-map-con', 30, 24.6, 2.4, 4.4, 2); boi('ca-map-con', 43.6, 30.6, -0.6, 5.6, 2.2); boi('ca-map-con', 38, 17.6, 1.2, 3.6, 1.8)
    dan('ca-thu', 46, 12, 4.4, 7, -1.5, 1.5); dan('ca-ngu', 24, 16, 5.2, 5, 1.4, 1.5)
    boi('ca-kiem', 53, 34, -2.4, 3.8, 1.8); boi('ca-kiem', 20, 30, 2, 4.8, 1.7); boi('ca-duoi', 34, 38.6, 1.8, 2.6, 1.8); boi('ca-duoi', 48, 17.4, -1, 3.4, 1.6)
    boi('thu-muc', 36.6, 27.4, 0.4, 4.8, 1.5)

    // ── 7. mép vực sâu (cột ngoài cùng bên phải) và bãi đá phía trên bên phải ──
    K.nuoc(60.2, 63, -45, 45) // lòng vực: không đi xuống được
    K.diem(53.4, 0, 'Nhìn xuống vực sâu', { tieuDe: 'Mép vực sâu', noiDung: 'Đáy cát dừng ở đây; bên kia mép là vực sâu, nước tối dần. Cá voi con hay bơi ngang qua. ' + CHUA }, 2.8)
    K.bien(51.6, 3.2, -4, 3, 'Mép vực sâu', 'đứng xa mép', 'bac')
    K.nguoi('nghe-khoa-hoc', 49.6, 3.8, 0.9, { ten: 'Chú nghiên cứu biển', loi: 'Chú đang ghi lại những loài bơi ngang mép vực: cá voi con, cá đuối và cả cá đèn lồng.' })
    for (const z of [-3.4, 3.4]) day('db-den-sua', 56.4, z, 0)
    for (const x of [15, 27, 45]) { day('db-den-sua', x, -3.7, 0); day('db-den-sua', -x, 3.7, 0) }
    for (const [x, z, ry] of [[52, -30, 0.6], [46.4, -36.4, 2.4], [55.6, -38, 4.4]]) day('db-mieng-phun', x, z, ry, { chan: false })
    K.cam(43, 59, -42, -26)
    K.rac(['db-ran-san-ho-thap', 'db-rung-tao', 'db-ran-san-ho-thap', 'db-bot-bien', 'db-hai-quy'], 12, [30, 58, -44, -6], { s: [0.9, 1.4], cach: 0.6 })
    K.rac(['bien-rong-bien', 'bien-sao-bien', 'bien-vo-oc', 'bien-san-ho-nao', 'db-cot-bong-bong'], 16, [30, 58, -44, -6], { s: [0.9, 1.3], cach: 0.3, chan: false })
    boi('thu-ca-voi-con', 61, -18, PI, 8.5, 1.7); boi('thu-ca-voi-con', 70, 14, PI * 0.9, 5, 1.4); boi('thu-ca-voi-con', -8, -62, PI / 2, 10, 2.2)
    boi('ca-den-long', 58.6, -8.6, -1.2, 2.2, 1.6); boi('ca-den-long', 60.4, 9, -2, 1.4, 1.5); boi('ca-duoi', 57, -24, -0.4, 6, 2)
    dan('ca-ngu', 42, -18, 5.6, 5, 1.3, 1.6); boi('ca-mat-trang', 36, -34, 0.6, 4.4, 1.8); boi('thu-rua-bien', 40, -10, -1.7, 6.4, 1.4)
    boi('thu-hai-cau', 33, -24, 2.2, 5, 1.3); boi('thu-hai-cau', 36.6, -27, 2.5, 4.2, 1.15)

    // ── 8. con nằm trên đáy: tôm hùm, cua biển, ốc mượn hồn, sao biển, cá bơn ──
    for (const [ma, x, z, s] of [['thu-tom-hum', -41.6, -12, 1.6], ['thu-tom-hum', 44.4, 26.6, 1.6], ['thu-tom-hum', 13, -31, 1.5], ['ca-cua-bien', -12, 28.4, 1.6], ['ca-cua-bien', 22, 6.6, 1.6], ['ca-cua-bien', -45, 8, 1.5], ['ca-cua-bien', 48.6, -8, 1.6],
      ['thu-oc-muon-hon', 7.4, 22, 1.7], ['thu-oc-muon-hon', -29, -8, 1.7], ['thu-oc-muon-hon', 31, 12, 1.6], ['thu-oc-muon-hon', -8.6, -17, 1.6], ['ca-sao-bien', -10, 14, 2], ['ca-sao-bien', 12, 24.6, 2], ['ca-sao-bien', -20.4, -9, 1.8],
      ['ca-sao-bien', 18, -8, 2], ['ca-sao-bien', -6.4, 33.4, 1.8], ['ca-bon', 14.6, 12, 1.8], ['ca-bon', -15, 6.6, 1.8], ['ca-bon', 26, -9, 1.7]]) boi(ma, x, z, K.R() * 6, 0.09, s)
    // cột bong bóng rải thưa khắp khu
    K.rac(['db-cot-bong-bong'], 10, [-58, 56, -44, 44], { s: [0.9, 1.3], cach: 1.5, chan: false })
  },
}
