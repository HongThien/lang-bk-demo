// KHU BÃI BIỂN — biển ở phía trên bản đồ, bãi cát ở giữa, đường ven biển và cổng về phố ở phía dưới.
// Ba lối ván từ đường ra biển: lối trái ra làng nhà sàn, lối giữa ra cầu tàu, lối phải lên mũi đất có hải đăng.
// Luật: khu/CACH-DAT.md. Xem: http://localhost:<cổng>/?khu=bien&nhe=0
// CẦN THÊM Ở MÁY DỰNG: `loiDi` của món chưa mang độ cao — cầu tàu `bien-cau-tau` mặt ván cao 0,9 nên khu này tự khai K.san + K.doc cho em bước lên ván
//   (không khai thì em đi xuyên dưới mặt ván). Món nào có lối đi trên cao cũng sẽ gặp đúng việc này.
// CẦN THÊM Ở MÁY DỰNG: nền ngoài khu chỉ có MỘT màu. Bãi biển cần biển chạy tiếp ở phía trên, cát chạy tiếp hai bên, cỏ ở phía dưới
//   ⇒ khu này đặt `mauNgoai` màu biển rồi tự trải ba mảng phẳng bằng K.hinh. Có `ngoai: (x, z) => màu` hoặc màu theo bốn phía thì bỏ được đoạn đó.
import { BOX } from '../kho/loi.js'

const CAT = '#f6e7b8', CO = '#a8dd8c', DUONG = '#f3e3c3', BIEN_SAU = '#5bb8ea' // đúng màu ô cát, ô cỏ, ô đường, ô nước sâu của kho
const CHUA = 'Bản thử: chỗ này mới có hình, chưa có cách chơi.'

export const KHU = {
  ma: 'bien', ten: 'Bãi biển', phu: 'bãi cát, cầu tàu, hải đăng',
  kho: ['bien', 'xe', 'thu', 'cay', 'trang-tri', 'cong-trinh'],
  o: [-10, -7, 10, 7],                        // 21 × 15 ô = 126 × 90
  troi: 'troi-trua',
  nen: ['dat-co', 'dat-co', 'dat-co-hoa'],    // dải cỏ sau bãi cát và ba hàng ô dưới cùng
  mauNgoai: BIEN_SAU,
  vao: { x: 0, z: 36.5, huong: Math.PI },
  dung(K) {
    const C = 0.08                                                                    // mặt cát cao hơn mốc 0,08: món đứng trên cát thì nâng lên bằng mặt cát
    const cat = (ma, x, z, ry = 0, tuy = {}) => K.dat(ma, x, z, ry, { y: C, ...tuy })
    const tren = (ma, x, z, ry = 0, s = 1, y = 0) => K.dat(ma, x, z, ry, { s, y, chan: false, diem: false }) // món nổi trên nước, đậu trên cọc, bay trên trời

    // ── 0. ngoài khu: biển chạy tiếp ở phía trên (màu nền ngoài), cát và đường chạy tiếp hai bên, cỏ ở phía dưới ──
    K.hinh((P) => {
      for (const s of [-1, 1]) {
        BOX(P, 400, 0.2, 27, s * 263, -0.05, 1.5, CAT)
        BOX(P, 400, 0.2, 6, s * 263, -0.07, 24, DUONG)
        BOX(P, 400, 0.2, 332, s * 263, -0.12, 181, CO)
      }
      BOX(P, 126, 0.2, 302, 0, -0.12, 196, CO)
    }, 0, 60)

    // ── 1. ô đất: nước sâu → nước nông → mép sóng → bãi cát → dải cỏ có hàng dừa → đường ven biển → cỏ ──
    const daBo = (i, j, k = 0) => {                                                   // ô bờ đá: ba tảng đá nằm ngay mép nước thì cản
      K.o('bien-bo-da', i, j, k)
      if (k % 2) K.chan(i * 6 - 1.1, i * 6 + 1.1, j * 6 - 2.5, j * 6 + 2.5); else K.chan(i * 6 - 2.5, i * 6 + 2.3, j * 6 - 1.1, j * 6 + 1)
    }
    K.lat('bien-nuoc-sau', -10, -7, 10, -6)
    K.lat('bien-nuoc-nong', -10, -5, 10, -3)
    K.lat('bien-cat-uot', -10, -2, 10, -2)
    for (const i of [-10, -9, 4, 5, 9, 10]) daBo(i, -2)
    K.lat(['bien-bai-cat', 'bien-bai-cat', 'bien-cat-vo-so'], -10, -1, 10, 2)
    // mũi đất bên phải (cột 6 → 8, hàng −5 → −2): góc lồi ở hai đầu mũi, góc lõm ở hai chân mũi
    K.o('bien-goc-loi', 6, -5, 0); daBo(7, -5, 0); K.o('bien-goc-loi', 8, -5, 3)
    K.o('bien-cat-uot', 6, -4, 1); K.o('bien-cat-uot', 8, -4, 3); daBo(6, -3, 1); daBo(8, -3, 3)
    K.o('bien-goc-lom', 6, -2, 0); K.o('bien-goc-lom', 8, -2, 3); K.o('bien-bai-cat', 7, -4)
    // ba lối ván trên cát; lối trái đi tiếp ra mặt nước thành lối ván của làng nhà sàn
    K.lat('dat-go', -7, -1, -7, 3); K.lat('dat-go', 0, -1, 0, 3); K.lat('dat-go', 7, -3, 7, 3)
    K.lat('dat-san-cau-tau', -7, -5, -7, -2)
    K.duong([[0, 8], [0, 4]]); K.duong([[-11, 4], [11, 4]])                           // đường từ cổng lên, gặp đường ven biển chạy ra hai mép khu
    for (const [x0, x1, z0, z1] of [[-45, -39, -9, 21], [-3, 3, -12.5, 21], [39, 45, -21, 21], [-8, 8, 27, 45]]) K.cam(x0, x1, z0, z1) // không rải gì lên lối ván và trước cổng

    // ── 2. cổng về phố lớp, đường ven biển ──
    K.dat('cong-vung-khac', 0, 42, Math.PI, { diem: false, bien: 'Về phố lớp' })
    K.cong(0, 39.4, 'pho')
    K.nguoi('lon-bao-ve', 4.6, 38.5, -0.5, { ten: 'Chú bảo vệ', loi: 'Cổng này về phố lớp của cháu. Đi thẳng qua cổng chào là ra bãi cát: cầu tàu ở giữa, làng nhà sàn bên trái, hải đăng bên phải.' })
    for (const x of [-54, -36, -18, 18, 36, 54]) K.dat('den-duong', x, 27.7)
    K.dat('xe-buyt', -33, 25.2, Math.PI / 2); K.dat('xe-o-to-con', 38, 25.4, -Math.PI / 2)
    K.dat('gia-xe-dap', 11, 28.7, 0)
    tren('xe-dap', 10, 29.8, 0.2); tren('xe-dap-gio', 11.6, 29.9, -0.2); tren('xe-tay-ga', 14.4, 29.4, 0.3)
    K.dat('bien-chi-duong', -5.6, 28.2, 0); K.dat('thung-rac', 6, 28, Math.PI)

    // ── 3. cổng chào, dãy quầy và hàng dừa trên dải cỏ sau bãi (mặt quầy quay ra đường) ──
    K.dat('bien-cong-chao', 0, 19.6, 0, { the: 'Qua cổng này là bãi cát. Ba lối ván đưa em ra làng nhà sàn, cầu tàu và hải đăng. ' + CHUA })
    K.bien(0, 6.9, 19.6, 4.4, 'Bãi biển', 'bãi cát, cầu tàu, hải đăng', 'vang', false)
    K.dat('bien-quan-nuoc-dua', 13, 17.6, 0, { bien: 'Nước dừa', nhan: 'Vào quán nước dừa', the: 'Quán nước dừa dưới mái lá. ' + CHUA })
    K.nguoi('lon-ban-nuoc', 16.8, 19.4, -0.3, { ten: 'Bà bán nước dừa', loi: 'Dừa này hái ngay hàng cây sau quán. Trời nắng thế này, cháu nhớ đội mũ nhé.' })
    K.dat('quay-hang', 23, 17.9, 0, { nhan: 'Xem quầy đồ bơi', the: 'Quầy phao, kính bơi và đồ lưu niệm. ' + CHUA })
    K.dat('quay-nuoc-mia', -23, 17.9, 0, { nhan: 'Xem xe nước mía', the: 'Xe nước mía đầu bãi. ' + CHUA })
    K.dat('xe-kem', -12.5, 18.4, Math.PI / 2); K.dat('o-che-nang', -16, 18.2, 0, { chan: false })
    K.diem(-12.5, 20.6, 'Mua kem', { tieuDe: 'Xe kem', noiDung: 'Xe kem đỗ ngay sau bãi. ' + CHUA }, 2.2)
    K.nguoi('nam-mua-he', -9.4, 18.5, -Math.PI / 2)
    for (const x of [-31, 31]) { K.dat('ban-ghe-vuon', x, 17.6, 0); K.dat('o-che-nang', x, 17.6, 0, { chan: false }) }
    for (const x of [-8.5, 8.5, -37, 37]) K.dat('ghe-da', x, 20.2, 0)
    K.dat('voi-nuoc', -5.6, 19.4, 0); K.dat('thung-rac', 6.2, 20.2, 0)
    for (const x of [-54, -18, 18, 54]) K.dat('den-duong', x, 20.4)
    for (const [x, s1, ry] of [[-58, 1.2, 0.4], [-47.5, 1.05, 2.1], [-36.5, 1.3, 4], [-27, 1.1, 1.2], [-7.6, 1.25, 3.3], [7.6, 1.15, 5.1], [18, 1.3, 0.9], [27, 1.05, 2.8], [36.5, 1.25, 4.6], [46.6, 1.1, 0.2], [60.6, 1.3, 3.7]]) K.dat('cay-dua', x, 16 + (x % 2 ? 0.5 : -0.3), ry, { s: s1 })

    // ── 4. giữa bãi: lối ván ra cầu tàu. Mặt ván cầu cao 0,9: dốc ở đầu bờ, sàn dọc thân cầu và sân chữ T cuối cầu ──
    const ZC = -19.5
    K.dat('bien-cau-tau', 0, ZC, 0, { bien: 'Cầu tàu', the: 'Cầu tàu gỗ chạy ra biển; cuối cầu là sân chữ T, tàu thuyền cập hai bên. ' + CHUA })
    K.doc(-1.2, 1.2, ZC + 7, ZC + 8.2, 0, 0.9, 'X')
    K.san(-1.2, 1.2, ZC - 4.4, ZC + 7, 0.9); K.san(-2.6, 2.6, ZC - 7, ZC - 4.4, 0.9)
    K.nguoi('lon-cau-ca', -0.9, -26, Math.PI, { y: 0.9 })                              // ông câu cá ngồi cuối cầu (chỉ là hình)
    tren('xe-tau-khach', -4.7, -24.6, Math.PI, 1.5); tren('xe-ca-no', 4.2, -25.2, Math.PI, 1.3)
    tren('thu-hai-au', -2.45, -24.1, 2, 1.2, 1.35); tren('thu-hai-au', 2.45, -26.3, -1, 1.2, 1.35) // hải âu đậu trên đầu cọc neo
    cat('bien-bien-bao-boi', -5.4, -9.7); cat('bien-bien-bao-boi', 5.4, -9.7)

    // ── 5. bãi tắm bên trái lối giữa: ô che, lâu đài cát, sân bóng chuyền ──
    for (const [x, z, ry] of [[-33, -4.5, 0.15], [-26, -5, -0.1], [-19, -4.5, 0.2], [-12.5, -5, -0.15], [-29.5, 2, 0.1], [-16, 2.5, -0.2]]) cat('bien-o-che', x, z, ry)
    for (const [x, z, ry] of [[-22.5, 1.5, 0.3], [-36, 3.5, -0.4], [-9.5, 1.5, 0.5]]) cat('bien-khan-dep', x, z, ry)
    cat('bien-lau-dai-cat', -8, -6.4, 0, { nhan: 'Xem lâu đài cát', the: 'Lâu đài cát có bốn tháp và một lá cờ. ' + CHUA }); cat('bien-xo-xeng', -5.6, -5, 0.6)
    K.nguoi('dip-bien-nu', -9.8, -8, 0.9, { ten: 'Bé Na', loi: 'Em xây lâu đài cát từ sáng. Sóng mà lên tới đây là em xây lại cái khác to hơn!' })
    cat('bien-luoi-bong-chuyen', -22, 10.5, 0, { chan: [[-3.3, 3.3, -0.2, 0.2]], nhan: 'Vào sân bóng chuyền', the: 'Sân bóng chuyền bãi biển. ' + CHUA })
    K.cam(-26.5, -17.5, 7, 15)
    K.nguoi('dip-bien-nam', -19.6, 12.6, 2.6, { ten: 'Anh Khoa', loi: 'Sân bóng chuyền này lúc nào cũng thiếu người. Hôm nào rảnh em ra đứng lưới với anh.' })
    K.nguoi(null, -23.6, 8.6, 0.3)
    cat('bien-van-luot', -37, -1, 0.2); cat('bien-van-luot', -35.6, 0, -0.5); cat('bien-phao-bong', -30.5, -8, 0.4, { chan: false })

    // ── 6. bãi tắm bên phải lối giữa: chòi cứu hộ, ô che, diều ──
    cat('bien-choi-cuu-ho', 8.5, -5.6, 0, { nhan: 'Xem chòi cứu hộ', the: 'Chòi cứu hộ nhìn ra khu bơi. ' + CHUA })
    K.nguoi('dip-ao-phao', 11.4, -3.6, -0.6, { ten: 'Chị cứu hộ', loi: 'Chị ngồi chòi này trông cả bãi. Hai cái biển hai bên cầu tàu là mốc khu bơi đấy em.' })
    for (const [x, z, ry] of [[16, -5, 0.1], [23, -4.5, -0.15], [30, -5, 0.2], [19.5, 2, -0.1], [27, 2.5, 0.15], [34, 1.5, 0]]) cat('bien-o-che', x, z, ry)
    for (const [x, z, ry] of [[13, 1.5, -0.3], [31, -1, 0.6]]) cat('bien-khan-dep', x, z, ry)
    cat('bien-phao-bong', 12, -8.3, 1, { chan: false }); cat('bien-xo-xeng', 21.5, -8, 2)
    K.nguoi('dip-do-boi', 14.6, -9.4, Math.PI, { ten: 'Bạn Tí', loi: 'Tớ mới tập bơi nên chỉ dám ra chỗ nước tới đầu gối. Phao này tớ mượn của anh trai.' })
    tren('troi-dieu-giay', 30, 8, 0.5, 1.2, 5); K.nguoi('nu-di-choi', 27.5, 10.5, 2.2)
    cat('bien-vo-trai-ngoc', 35, -8.6, -0.5, { nhan: 'Xem vỏ trai', the: 'Một vỏ trai mở, bên trong có hạt ngọc. ' + CHUA })

    // ── 7. làng chài bên trái: bến cá và giá phơi lưới trên cát, ba nhà sàn trên nước nối bằng lối ván ──
    cat('bien-ben-ca', -54.5, -6.3, 0, { bien: 'Bến cá', the: 'Bến cá của làng chài: thùng cá, cân và lưới. ' + CHUA })
    K.nguoi('nghe-ngu-dan', -48.4, -3.2, 0.4, { ten: 'Bác ngư dân', loi: 'Thuyền bác về bến từ tờ mờ sáng. Lưới phơi kia là của cả làng, mỗi nhà một tấm.' })
    cat('bien-gia-phoi-luoi', -56, 3.5, 0); cat('bien-gia-phoi-luoi', -50, 9.5, Math.PI / 2)
    cat('bien-thuyen-up', -53, 12.6, 0.4); cat('xe-thuyen-thung', -49.5, 2, 0.7); cat('xe-thuyen-thung', -60, -0.5, 2.1)
    tren('thu-bo-nong', -57.6, -7.6, 0.5, 1.2, 0.6 + C)
    K.dat('bien-xac-thuyen', -57, -13.4, 0.3, { chan: false })
    const NHA = 'Nhà sàn dựng trên cọc gỗ giữa mặt nước, lên bằng thang từ lối ván. ' + CHUA
    K.dat('bien-nha-san', -49.2, -24, Math.PI / 2, { the: NHA, bien: 'Làng nhà sàn', bac: 'dong' })
    K.dat('bien-nha-san', -34.8, -18, -Math.PI / 2, { the: NHA }); K.dat('bien-nha-san', -42, -37.2, 0, { the: NHA })
    K.nguoi('nghe-thuy-thu', -40.3, -28.6, 0.5, { y: 0.3, ten: 'Chú thuỷ thủ', loi: 'Làng nhà sàn này dựng trên cọc gỗ, đi lại bằng lối ván. Nhà cuối lối ván nhìn ra được tận hòn đảo nhỏ.' })
    tren('xe-tau-ca', -27.5, -29, 0.8, 1.7); tren('xe-thuyen-thung', -36.4, -27.6, 1.2, 1.2); tren('xe-thuyen-cheo', -53, -16, 1.2, 1.2)
    for (const [x, z] of [[-47.6, -16.4], [-36.6, -31.6], [-55, -33]]) tren('bien-coc-hau', x, z, x)
    K.dat('bien-vong', -53, 18.2, 0); cat('bien-con-cat', -59.4, 11.6, 0.2)

    // ── 8. mũi đất bên phải: hải đăng, bờ đá, chỗ ngắm vòm đá ngoài khơi ──
    cat('bien-hai-dang', 42, -23.5, 0, { bien: 'Hải đăng', bac: 'bac', the: 'Hải đăng đứng ở đầu mũi đất, đêm bật đèn cho thuyền biết đường về. ' + CHUA })
    K.nguoi('pl-tham-hiem', 45.6, -18.4, -0.4, { ten: 'Chú gác đèn', loi: 'Đèn này bật lúc trời tối cho thuyền biết đường về. Ra sau hải đăng là thấy vòm đá ngoài khơi.' })
    cat('ghe-da', 38.3, -17.6, -Math.PI / 2)
    cat('cay-da-lon', 38.2, -28.6, 0.5); cat('cay-da-cum', 45.9, -28.8, 2); cat('cay-da-nho', 46.4, -13.6, 1)
    tren('thu-hai-cau', 45.4, -27, -2.2, 1.3, C)
    K.dat('bien-vom-da', 41, -39.6, 0, { diem: false })
    K.diem(42, -27.4, 'Ngắm vòm đá', { tieuDe: 'Vòm đá ngoài khơi', noiDung: 'Từ đầu mũi đất nhìn ra thấy vòm đá sóng khoét thủng giữa biển. ' + CHUA }, 2.4)

    // ── 9. góc phải của bãi: chòi canh, lửa trại, lều, võng, hòm kho báu ──
    cat('bien-choi-canh', 57, -4, 0, { the: 'Chòi canh cao nhất bãi, nhìn được cả vịnh nhỏ sau mũi đất. ' + CHUA })
    cat('bien-lua-trai', 52, 8.5, 0, { nhan: 'Ngồi bên lửa trại', the: 'Đống củi lửa trại và hai khúc gỗ để ngồi. ' + CHUA }); K.cam(46, 58, 4, 16.4)
    cat('leu-trai', 58.6, 9.4, 0); K.dat('bien-vong', 53, 18.2, 0); cat('bien-con-cat', 49.6, 0.4, -0.2)
    cat('bien-hom-kho-bau', 59.4, 3.4, -0.4, { nhan: 'Xem hòm kho báu', the: 'Một cái hòm vùi nửa trong cát. ' + CHUA })
    K.nguoi('pl-san-kho-bau', 56.6, 5.8, 1.9, { ten: 'Cô săn kho báu', loi: 'Bản đồ ghi là có một cái hòm ở bãi này. Cô đào ba chỗ rồi, hoá ra nó nằm ngay đây.' })

    // ── 10. ngoài khơi: đảo nhỏ, đá ngầm, san hô, tàu thuyền, thú biển ──
    const dao = K.dat('bien-dao-nho', -15, -37, 0, { diem: false })
    for (const p of dao.cho('choCay')) tren('cay-dua', p.x, p.z, 0.6, 1, p.y)
    for (const [x, z, ry] of [[31, -27, 0.4], [52.5, -34, 2], [-60, -22, 1], [18, -41, 3]]) K.dat('bien-da-ngam', x, z, ry)
    tren('bien-san-ho-ban', 9.5, -21); tren('bien-san-ho-canh', 12.4, -23.6, 1); tren('bien-san-ho-nao', -10, -22, 2); tren('bien-rong-bien', -13, -24.6); tren('bien-rong-bien', 7.6, -29, 1)
    for (const [x, ry] of [[-30, 0.05], [-14, -0.06], [12, 0.04], [27, -0.05], [56, 0.03]]) tren('bien-bot-song', x, -13.5, ry)
    tren('xe-thuyen-buom', 17, -33, -0.6, 1.8); tren('xe-thuyen-buom', -33, -41, 0.9, 1.6); tren('xe-mo-to-nuoc', 24, -21.5, 2.3, 1.3)
    tren('xe-thuyen-cheo', 27, -15.6, 1.3, 1.2); tren('xe-thuyen-dap', -17, -19, -0.7, 1.3); tren('xe-phao-vit', 11, -16, 0.5, 1.2); tren('xe-phao-vit', -11.5, -15.6, -0.8, 1.1)
    tren('xe-be-go', 56, -19.5, 0.4, 1.3); tren('xe-thuy-phi-co', 57, -38, -0.7, 1.4)
    tren('thu-ca-heo', 4.5, -36.5, 1.5, 1.8, 0.2); tren('thu-ca-heo', 8, -38.5, 1.2, 1.8, 0.6); tren('thu-ca-heo', 11.5, -40, 1, 1.8, 0.3)
    tren('thu-ca-voi-con', 30, -40.5, -1, 2.4, -2.2)                                   // cá voi con: chỉ phần lưng nhô khỏi mặt nước
    tren('thu-rua-bien', 34.5, -6.6, 2.4, 1.4, C); tren('thu-rua-bien', 21, -14.6, 1, 1.3, -0.25)
    for (const [x, z, ry] of [[-13, -10.3, 0.4], [19.5, -10.5, 2], [-29, -10.6, 4]]) tren('ca-cua-bien', x, z, ry, 1.5, C)
    tren('thu-oc-muon-hon', -6.6, -9.9, 1, 1.5, C); tren('thu-oc-muon-hon', 31.5, -10.4, 3, 1.5, C)
    tren('ca-sao-bien', -24, -10.8, 0, 1.8, C); tren('ca-sao-bien', 9, -10.9, 1, 1.8, C)

    // ── 11. rải: vài cây dừa cuối bãi, cỏ lau và bụi trên dải cỏ, vỏ sò vỏ ốc trên cát, cây nhiệt đới sau đường ──
    K.rac(['cay-dua'], 6, [-62, 62, 8, 13.6], { s: [0.95, 1.2], cach: 1.6 })
    K.rac(['cay-co-lau', 'cay-bui-co', 'cay-bui-hoa', 'cay-nhiet-doi-duong-xi'], 22, [-62, 62, 13, 20.4], { s: [0.8, 1.1], cach: 0.8 })
    K.rac(['bien-vo-oc', 'bien-vo-so-quat', 'bien-sao-bien'], 12, [-62, 62, -8.5, 8], { s: [0.45, 0.7], cach: 1, chan: false })
    K.rac(['cay-dua', 'cay-dua', 'cay-nhiet-doi-tan-du', 'cay-nhiet-doi-chuoi-rung', 'cay-chuoi'], 26, [-62, 62, 29, 44.4], { s: [0.9, 1.3], cach: 2 })
    K.rac(['cay-nhiet-doi-duong-xi', 'cay-nhiet-doi-la-to', 'cay-nhiet-doi-hoa-to', 'cay-bui-hoa', 'cay-hoa-cam-tu-cau', 'cay-bui-tron'], 40, [-62, 62, 28.4, 44.4], { s: [0.8, 1.1], cach: 0.8 })

    // ── 12. trên trời ──
    tren('troi-mat-troi', 50, -95, 0, 4.5, 46)
    for (const [x, z, y] of [[-48, -70, 30], [5, -88, 36], [58, -62, 28], [-15, -55, 33]]) tren(K.pick(['troi-may-bong', 'troi-may-dai']), x, z, 0, 3.2, y)
    tren('troi-dan-chim', -25, -48, 0, 2, 17)
  },
}
