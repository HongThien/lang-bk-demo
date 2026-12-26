// KHU "Xứ cổ tích" — vương quốc trong truyện: lâu đài sau tường thành và hào nước, làng nấm, tháp phù thuỷ, nhà kẹo, cối xay gió.
// Luật: khu/CACH-DAT.md. Xem: http://localhost:<cổng>/?khu=co-tich&nhe=0 · Kiểm: node lang-bk-pho-lop/khu/kiem.mjs co-tich
// Bố cục (một ô = 6; +z là phía máy quay). Công trình nào cũng quay mặt xuống dưới (về máy quay); càng gần máy quay càng thấp:
//   z −51…−24  trong tường thành: bãi tập bắn cung, tháp công chúa, lâu đài lớn (giữa), lâu đài nhỏ, chuồng rồng · sân lâu đài có ngai vàng, bàn tiệc, xe bí ngô
//   z −22,7    tường thành chạy ngang, cổng thành có cầu rút ở giữa · z −21…−18 hào nước
//   z −15…−3   trái: làng nấm (hai nhà nấm, nhà gốc cây) · phải: lều tiên tri, vườn cây pha lê, tháp phù thuỷ
//   z −9…9     sân làng có giếng ước (giữa) · lối mòn ngang z = 0, hai đầu nối lối đá bước
//   z 3…15     trái: bãi cỏ có thanh kiếm gỗ, vòng nấm tiên, cây đậu thần · phải: ao rùa vàng có cầu đá cong
//   z 15…27    trái: nhà kẹo, nhà bánh gừng · phải: cối xay gió, ruộng hướng dương, nhà trên cây
//   z 27…33    lối mòn ngang · z 33…45 vườn hoa, vườn cây cầu vồng · z 45…51 cổng về phố lớp
// CẦN THÊM Ở MÁY DỰNG: (1) điểm bấm khai trong kho co-tich mang nhãn là mã ngắn ('vao', 'ngoi'), máy dựng đem nguyên mã đó làm chữ trên nút;
//   file này tạm bỏ điểm bấm của món (diem: false) rồi tự đặt điểm "Vào …" ở đúng cửa bằng h.cho('diem').
//   (2) món có `matCau` đặt bằng K.dat (cầu đá cong) chưa tự thành lối đi qua nước; file này tự khai K.loiDi, K.doc và hai hộp lan can.
//   (3) lối mòn chạm mép một sân lát thì K.duong bịt đầu lối (ô "đầu lối"); file này đặt ô lối mòn bằng K.lat / K.o để lối chạy tới sát mép sân.
export const KHU = {
  ma: 'co-tich', ten: 'Xứ cổ tích', phu: 'lâu đài, tường thành, làng nấm, tháp phù thuỷ',
  kho: ['co-tich', 'cay', 'thu', 'cong-trinh'],
  o: [-10, -8, 10, 8],          // 21 × 17 ô = 126 × 102
  troi: 'troi-sau-mua',
  nen: ['dat-co', 'dat-co', 'dat-co-hoa'],
  mauNgoai: '#a8dd8c',
  vao: { x: 0, z: 42.5, huong: Math.PI },
  dung(K) {
    const PI = Math.PI, CHUA = 'Bản thử: chỗ này mới có hình, chưa có cách chơi.'
    const LM = 'duong-loi-mon', ZT = -22.7   // ZT: tim tường thành và cổng thành
    // công trình có cửa: đặt món, cắm biển tên trên nóc, đặt điểm "Vào …" ở đúng cửa của món
    const nha = (ma, x, z, ten, the, tuy = {}) => {
      const h = K.dat(ma, x, z, 0, { diem: false, bien: ten, bac: 'go', ...tuy })
      if (h) for (const d of h.cho('diem')) if (d.nhan === 'vao') K.diem(d.x, d.z, 'Vào ' + ten.toLowerCase(), { tieuDe: ten, noiDung: the + ' ' + CHUA }, 2.2)
      return h
    }
    const thu = (ma, x, z, ry, tuy = {}) => K.dat(ma, x, z, ry, { chan: false, ...tuy })   // con thú: em đi xuyên qua được

    // 1. cổng về phố lớp
    K.dat('cong-vung-khac', 0, 48, PI, { diem: false })
    K.cong(0, 45.4, 'pho')
    K.bien(-7.5, 4.2, 46.8, 3.8, 'Xứ cổ tích', 'lâu đài · làng nấm · tháp phù thuỷ', 'vang')

    // 2. lối mòn (đặt từng ô để lối chạy tới sát mép sân làng): trục giữa từ cổng lên cổng thành, hai vòng trái phải, hai đầu là lối đá bước
    K.lat(LM, 0, 2, 0, 8, 1); K.lat(LM, 0, -3, 0, -2, 1)
    K.lat(LM, -6, 0, -2, 0); K.lat(LM, 2, 0, 6, 0)
    K.lat(LM, -6, 5, -1, 5); K.lat(LM, 1, 5, 6, 5)
    K.lat(LM, -7, 1, -7, 4, 1); K.lat(LM, 7, 1, 7, 4, 1)
    K.o('duong-loi-mon-nga-tu', 0, 5, 0)
    K.o('duong-loi-mon-nga-ba', -7, 0, 0); K.o('duong-loi-mon-nga-ba', 7, 0, 0)
    K.o('duong-loi-mon-cua', -7, 5, 1); K.o('duong-loi-mon-cua', 7, 5, 2)
    K.lat('duong-da-buoc', -9, 0, -8, 0); K.lat('duong-da-buoc', 8, 0, 9, 0)

    // 3. nền: sân làng đất nện, hào nước trước tường thành (nửa trên của hàng ô là nước), ao rùa vàng
    K.lat('dat-san-dat', -1, -1, 1, 1)
    for (let i = -7; i <= 7; i++) if (i) K.o('nuoc-bo-da', i, -3, 2)
    K.o('nuoc-goc-lom-co', -8, -3, 1); K.o('nuoc-goc-lom-co', 8, -3, 2)
    K.ho(2, 1, 4, 2, { bo: 'co', sen: 0 })
    // vùng không rải cây: trong tường thành, sân làng, sân trước các nhà, ruộng hoa, quanh cổng
    K.cam(-48, 48, -51, -15); K.cam(-10, 10, -10, 10); K.cam(-8, 8, 44, 51)
    K.cam(-36, -8, 17, 27); K.cam(6, 37, 17, 27); K.cam(-40, -8, 34, 44); K.cam(48, 61, 15, 27)

    // 4. tường thành và cổng thành (cầu rút bắc qua hào nước)
    K.dat('co-cong-thanh', 0, ZT, 0, { diem: false })
    K.diem(0, ZT + 6.2, 'Xem cổng thành', { tieuDe: 'Cổng thành', noiDung: 'Cổng thành có cầu rút bắc qua hào nước. Qua cổng là sân lâu đài. ' + CHUA }, 2.2)
    for (const s of [-1, 1]) {
      for (let k = 0; k < 7; k++) K.dat('co-tuong-thanh', s * (8 + 6 * k), ZT, 0, { diem: false })
      for (let k = 0; k < 5; k++) K.dat('co-tuong-thanh', s * 46.4, ZT - 2.4 - 6 * k, s * PI / 2, { diem: false })
      K.dat('co-co-hieu', s * 46.4, ZT, 0, { y: 3.6, chan: false })                                    // cờ trên góc tường
      for (const x of [11, 23, 35]) K.dat('co-duoc-tuong', s * x, ZT + 1.1, 0, { chan: false })
    }
    thu('thu-thien-nga', -19, -19.5, PI / 2, { s: 1.3 }); thu('thu-thien-nga', -15.4, -19.8, PI / 2, { s: 1.1 }); thu('thu-thien-nga', 27, -19.4, -PI / 2, { s: 1.3 })
    for (const x of [-34, -9.5, 15.5, 39.5]) K.dat('cay-hoa-sung', x, -19.6, K.giua(0, 6), { chan: false })

    // 5. trong tường thành: lâu đài lớn ở giữa, hai bên là tháp công chúa, lâu đài nhỏ, chuồng rồng, bãi tập bắn cung
    nha('co-lau-dai-lon', 0, -42.8, 'Lâu đài lớn', 'Lâu đài của nhà vua, nằm chính giữa vòng tường thành.', { bac: 'vang' })
    nha('co-thap-cong-chua', -21.5, -44, 'Tháp công chúa', 'Ngọn tháp cao bên trái lâu đài lớn.')
    nha('co-lau-dai-nho', 21.5, -44.5, 'Lâu đài nhỏ', 'Lâu đài nhỏ dựng trên mỏm đá, bên phải lâu đài lớn.')
    nha('co-chuong-rong', 38.5, -42, 'Chuồng rồng', 'Chỗ ở của rồng con, sát góc tường thành.')
    for (const x of [-42, -38, -34]) K.dat('co-bia-ban-cung', x, -46.5, 0, x === -38 ? { the: 'Bãi tập bắn cung trong sân lâu đài. ' + CHUA } : {})
    K.dat('co-co-hieu', -44, -39.5, 0); K.dat('co-co-hieu', -31.5, -39.5, 0)
    thu('thu-ngua-sat', -31.5, -33, 0.8, { s: 1.1 }); K.dat('cay-khuc-go', -41, -35.5, 0.2); K.dat('co-den-dom-dom', -43.6, -32, 0)
    for (const x of [-6.5, 6.5]) K.dat('co-co-hieu', x, -35.4, 0)
    K.dat('co-ngai-vang', -11, -33.6, 0, { the: 'Ngai vàng bày ra sân lâu đài trong ngày hội. ' + CHUA })
    K.dat('co-ban-tiec', -14.2, -29.8, 0); K.dat('co-ban-tiec', -8.6, -29.8, 0)
    K.dat('co-xe-bi-ngo', 10.5, -31.4, 0, { the: 'Xe bí ngô đỗ trong sân lâu đài. ' + CHUA })
    thu('thu-ngua', 7.2, -31.4, -PI / 2, { s: 1.15 })
    K.dat('co-ruong-bau', 28.2, -37.8, -0.3, { the: 'Rương báu để trước lâu đài nhỏ. ' + CHUA })
    thu('thu-chim-cong', 15.5, -28.6, 0.5, { s: 1.3 }); thu('thu-rong-con', 42.2, -34.6, -0.7, { s: 1.2 })
    thu('thu-than-lan-bay', 36, -44, 0.6, { y: 10, s: 1.5 }); thu('thu-rong-may', -9, -41, 1.1, { y: 20, s: 1.8 })
    for (const [x, z] of [[-27.5, -36.5], [-16, -36.8], [15.5, -36.5], [31.5, -30], [-25, -29.5], [-40, -30.5], [40.5, -29]]) K.dat(K.pick(['cay-bui-hoa', 'cay-hoa-hong', 'cay-bui-tron']), x, z, K.giua(0, 6), { s: 1.15 })

    // 6. sân làng: giếng ước ở giữa
    K.dat('co-gieng-uoc', 0, 0, 0, { the: 'Giếng ước ở giữa sân làng. ' + CHUA })
    K.dat('co-bang-chi-duong', 3, 7.4, -0.3)
    for (const [x, z] of [[-7.6, -7.6], [7.6, -7.6], [-7.6, 7.6], [7.6, 7.6]]) K.dat('co-den-dom-dom', x, z, 0)
    for (const [x, z] of [[-5.2, -5.2], [5.2, -5.2], [-5.2, 5.2], [5.2, 5.2]]) K.dat('cay-hoa-luong-hai-mau', x, z, 0)
    K.dat('cay-khuc-go', 3.6, 2.6, 0.8); K.dat('cay-khuc-go', -3.6, -2.6, 0.8)

    // 7. làng nấm (trên, bên trái): nhà quay mặt xuống lối mòn ngang
    nha('co-nha-nam', -51.5, -8.6, 'Nhà nấm lớn', 'Nhà nấm hai tầng ở đầu làng nấm.', { s: 1.05 })
    nha('co-nha-goc-cay', -37.5, -8.4, 'Nhà gốc cây', 'Nhà của người tí hon trong một gốc cây già.')
    nha('co-nha-nam', -23.5, -8.6, 'Nhà nấm nhỏ', 'Nhà nấm hai tầng sát sân làng.', { s: 0.9, mau: '#b08cff' })
    for (const [x, z, s] of [[-44.5, -11.6, 1.3], [-30.5, -11.8, 1.1], [-15.2, -11.4, 1.4], [-59.5, -4.8, 1], [-44.2, -5.3, 0.8], [-30.6, -5.4, 0.9]]) K.dat('cay-phep-nam-lon', x, z, K.giua(0, 6), { s })
    thu('thu-tho', -29, -4.4, 0.6, { s: 1.3 }); thu('thu-soc', -16.5, -5.2, -0.8, { s: 1.3 })

    // 8. bãi cỏ (giữa, bên trái): thanh kiếm gỗ, vòng nấm tiên, kỳ lân · cây đậu thần ở bìa trái
    K.dat('co-kiem-go', -22.5, 8, 0, { the: 'Thanh kiếm gỗ cắm trên tảng đá giữa bãi cỏ. ' + CHUA })
    K.dat('co-vong-nam-tien', -32, 10.4, 0, { chan: false, the: 'Vòng nấm tiên mọc thành hình tròn trên bãi cỏ. ' + CHUA })
    K.dat('co-vong-nam-tien', -12.8, 11.6, 0.6, { chan: false })
    thu('thu-ky-lan', -35.6, 6.4, 0.9, { s: 1.25 }); thu('thu-huou-hoa', -14.6, 6.2, -0.7, { s: 1.1 })
    K.dat('co-cay-dau-than', -54, 12, 0, { s: 1.4, the: 'Cây đậu thần mọc cao vượt ngọn cây. ' + CHUA })
    thu('thu-ca-voi-may', -56, 41, 0.9, { y: 12, s: 1.4 })

    // 9. nhà kẹo và nhà bánh gừng (dưới, bên trái), quay mặt xuống lối mòn ngang phía dưới
    nha('co-nha-keo', -29.5, 21.6, 'Nhà kẹo', 'Ngôi nhà làm bằng bánh kẹo ở cuối bãi cỏ.')
    nha('co-nha-banh-gung', -14.5, 22.4, 'Nhà bánh gừng', 'Nhà bánh gừng cạnh nhà kẹo.')
    for (const [x, z, s] of [[-37.2, 22.6, 1.1], [-22, 19.6, 1.25], [-6.8, 21.4, 1.1]]) K.dat('cay-phep-keo', x, z, K.giua(0, 6), { s })
    K.dat('co-ban-tiec', -22, 25.2, 0)

    // 10. khu phù thuỷ (trên, bên phải): lều tiên tri, vườn cây pha lê, tháp phù thuỷ ở cuối lối đá bước
    nha('co-leu-tien-tri', 22, -8.6, 'Lều tiên tri', 'Túp lều của bà tiên tri, cạnh sân làng.')
    nha('co-thap-phu-thuy', 55, -8.8, 'Tháp phù thuỷ', 'Ngọn tháp của cô pháp sư ở cuối lối đá bước.')
    K.dat('co-vac-thuoc', 47.6, -6.2, 0, { the: 'Vạc thuốc sủi bọt trước tháp phù thuỷ. ' + CHUA })
    K.dat('co-guong-than', 39, -8.6, 0, { the: 'Gương thần dựng giữa vườn cây pha lê. ' + CHUA })
    for (const [ma, x, z, s] of [['cay-phep-pha-le', 33, -11.4, 1.2], ['cay-phep-pha-le', 44.2, -12, 1.3], ['cay-phep-pha-le', 34.6, -5.2, 0.9], ['cay-phep-sao', 29.2, -6.4, 1.1],
      ['cay-phep-sao', 60.6, -3.8, 1], ['cay-phep-den-long', 13.6, -11.2, 1.2], ['cay-phep-den-long', 61, -13, 1.2]]) K.dat(ma, x, z, K.giua(0, 6), { s })
    thu('thu-meo-den', 51.6, -4.8, 0.5, { s: 1.4 }); thu('thu-cu-meo', 58.6, -5.4, -0.3, { s: 1.5 })

    // 11. ao rùa vàng (giữa, bên phải): cầu đá cong bắc ngang ao theo chiều trên–dưới
    K.dat('co-cau-da-cong', 18, 9, PI / 2, { s: 1.2, chan: false })
    K.chan(16.6, 17, 6, 12); K.chan(19, 19.4, 6, 12); K.loiDi(17, 19, 5.8, 12.2)
    K.doc(17, 19, 6, 9, 0, 1.5, 'D'); K.doc(17, 19, 9, 12, 0, 1.5, 'X')
    K.dat('thu-rua-vang', 25.8, 9, -PI / 2, { s: 1.3, chan: false, the: 'Rùa vàng nằm phơi nắng bên bờ ao. ' + CHUA })
    K.dat('cay-hoa-sen', 14.2, 8, 0.4, { chan: false }); K.dat('cay-hoa-sung', 21.6, 10.2, 0, { chan: false }); K.dat('cay-hoa-sung', 14.6, 10.6, 1.2, { chan: false })
    thu('thu-ech-cay', 21.6, 10.2, -0.6, { y: 0.1, s: 1.6 }); thu('thu-thien-nga', 21.4, 7.6, -PI / 2)
    K.dat('cay-lau-ven-ho', 11, 5, 0); K.dat('cay-lau-ven-ho', 25.2, 13.2, 1); K.dat('cay-lieu', 10.8, 13.6, 0.3, { s: 1.2 })
    thu('thu-ngua-cuc-quang', 33.5, 10.5, -0.9, { s: 1.15 })

    // 12. cối xay gió và ruộng hướng dương (dưới, bên phải) · nhà trên cây ở bìa phải
    nha('co-coi-xay-gio', 12.5, 22.3, 'Cối xay gió', 'Cối xay gió bên ruộng hoa hướng dương.')
    for (let a = 0; a < 5; a++) for (let b = 0; b < 3; b++) K.dat('cay-hoa-huong-duong', 22.4 + a * 2.7, 19.6 + b * 2.3, 0, { s: 1.6, chan: false })
    nha('co-nha-tren-cay', 54.5, 21.5, 'Nhà trên cây', 'Nhà gỗ trên ngọn cây ở bìa rừng.')
    thu('thu-soc', 59, 25.4, -0.6, { s: 1.3 })

    // 13. dải dưới cùng: vườn hoa (trái), vườn cây cầu vồng (phải), đèn đom đóm dọc lối
    for (const x of [-36, -30, -24, -18, -12]) for (const z of [36.6, 41.2]) K.dat(K.pick(['cay-hoa-luong-hai-mau', 'cay-hoa-luong-hai-mau', 'cay-hoa-luong']), x, z, 0, { chan: false })
    thu('thu-tho', -27, 39, 0.8, { s: 1.3 }); thu('thu-tho-tai-cup', -15.2, 38.8, -0.5, { s: 1.4 })
    for (const [ma, x, z, s] of [['cay-phep-cau-vong', 14, 38, 1.2], ['cay-phep-cau-vong', 24.5, 41, 1.05], ['cay-phep-cau-vong', 35, 37.6, 1.25], ['cay-phep-sao', 45.5, 40.6, 1.1]]) K.dat(ma, x, z, K.giua(0, 6), { s })
    K.dat('co-ban-tiec', 20, 37.4, 0); K.dat('cay-khuc-go', 20, 39.6, 0); K.dat('cay-khuc-go', 40.2, 38.4, 0.5); thu('thu-chim-cong', 29.6, 38.6, -0.5, { s: 1.2 })
    for (const [x, z] of [[-3.6, 12.6], [3.6, 12.6], [-3.6, 22], [3.6, 22], [-3.6, 36.5], [3.6, 36.5], [-3.6, -11.6], [3.6, -11.6],
      [-21, 3.6], [-33, -3.6], [21, -3.6], [33, 3.6], [-21, 33.6], [-36, 26.4], [21, 26.4], [36, 33.6], [-45.6, 15], [45.6, 15]]) K.dat('co-den-dom-dom', x, z, 0)
    K.dat('co-bang-chi-duong', 4.4, 26, -0.4)

    // 14. người
    K.nguoi('pl-san-kho-bau', 4.6, 43.6, -0.5, { ten: 'Chị cầm bản đồ', loi: 'Đây là xứ cổ tích. Đi thẳng lên là sân làng có giếng ước, qua cầu rút là lâu đài. Làng nấm ở bên trái, tháp phù thuỷ ở bên phải.' })
    K.nguoi('pl-hiep-si', 4.8, -16.2, -0.2, { ten: 'Hiệp sĩ gác cổng', loi: 'Cổng thành mở cả ngày. Cháu đi qua cầu rút là vào sân lâu đài.' })
    K.nguoi('nu-cong-chua', -18, -38.4, 0.3, { ten: 'Công chúa', loi: 'Ngọn tháp cao này là chỗ ở của ta. Lâu đài lớn của phụ vương ở ngay bên cạnh.' })
    K.nguoi('pl-hoang-tu', 3.4, -33.4, -0.3, { ten: 'Hoàng tử', loi: 'Sân lâu đài hôm nay bày ngai vàng và bàn tiệc. Xe bí ngô đỗ ở bên phải.' })
    K.nguoi('pl-ky-si-rong', 34, -35.8, 0.4, { ten: 'Kỵ sĩ rồng', loi: 'Chuồng rồng ở sát góc tường thành. Rồng con đang chơi ngoài sân, còn một con đang bay trên mái.' })
    K.nguoi('pl-cung-thu', -38, -41, 2.7, { ten: 'Chị cung thủ', loi: 'Ba tấm bia này là bãi tập bắn cung của lâu đài.' })
    K.nguoi('pl-thay-thuoc', -44.6, -3.9, 0.2, { ten: 'Cô hái thuốc', loi: 'Làng nấm có hai nhà nấm và một nhà trong gốc cây. Nấm lớn mọc quanh nhà là nấm có chấm.' })
    K.nguoi('pl-kiem-si-go', -19.4, 9.4, -0.6, { ten: 'Cậu bé kiếm gỗ', loi: 'Thanh kiếm gỗ này cắm trên tảng đá từ lâu lắm rồi. Bên kia bãi cỏ có vòng nấm tiên và một chú kỳ lân.' })
    K.nguoi('nghe-dau-bep', -19, 26.6, 0.2, { ten: 'Bác thợ bánh', loi: 'Nhà kẹo ở bên trái, nhà bánh gừng ở bên phải. Bàn tiệc bác bày ngay giữa hai nhà.' })
    K.nguoi('pl-phap-su', 51.6, -2.6, -0.3, { ten: 'Cô pháp sư', loi: 'Tháp của cô ở cuối lối đá bước. Vạc thuốc đang sủi bọt, còn gương thần thì dựng trong vườn cây pha lê.' })

    // 15. cây: rừng ở hai bìa và mép dưới; hoa và nấm rải trong làng, trên bãi cỏ
    const CAY = ['cay-tan-tron', 'cay-tan-tron', 'cay-thong', 'cay-thong', 'cay-anh-dao', 'cay-lieu', 'cay-hoa-sua', 'cay-la-vang', 'cay-phep-sao']
    const HOA = ['cay-bui-tron', 'cay-bui-hoa', 'cay-hoa-cuc', 'cay-hoa-tulip', 'cay-hoa-cam-tu-cau', 'cay-hoa-oai-huong', 'cay-hoa-loa-ken']
    const NAM = ['cay-nam', 'cay-nam', 'cay-bui-hoa', 'cay-hoa-cuc', 'cay-goc-cay']
    for (const [n, x0, x1, z0, z1] of [[10, -63, -49, -51, -14], [10, 49, 63, -51, -15], [9, -63, -46, 4, 28], [5, 46, 63, 4, 14], [4, 46, 63, 28, 33],
      [5, -63, -42, 34, 44], [4, 48, 63, 34, 44], [9, -63, -9, 45.5, 50.5], [9, 9, 63, 45.5, 50.5]]) K.rac(CAY, n, [x0, x1, z0, z1], { s: [1, 1.35], cach: 1.6 })
    K.rac(NAM, 16, [-62, -10.5, -14.5, -4], { s: [0.9, 1.4], cach: 0.9 })
    K.rac(HOA, 12, [-38.5, -3.5, 3.5, 15], { s: [0.8, 1.15], cach: 0.9 })
    K.rac(HOA, 8, [28, 38.5, 3.5, 15], { s: [0.8, 1.15], cach: 0.9 })
    K.rac(HOA, 8, [11, 46, -14.5, -4], { s: [0.8, 1.15], cach: 0.9 })
    K.rac(HOA, 10, [9, 46, 34, 44], { s: [0.8, 1.15], cach: 0.9 })
    K.rac(HOA, 6, [-63, -46, 4, 44], { s: [0.8, 1.15], cach: 0.9 })
    K.rac(HOA, 6, [46, 63, 4, 44], { s: [0.8, 1.15], cach: 0.9 })

    // 16. trên trời: cầu vồng sau lâu đài, mây, đàn chim
    K.dat('troi-cau-vong', 0, -66, 0, { s: 6.5, chan: false })
    for (const [ma, x, z, y] of [['troi-may-bong', -44, -76, 30], ['troi-may-bong', 50, -70, 27], ['troi-may-dai', 14, -92, 36], ['troi-dan-chim', -24, -60, 27]]) K.dat(ma, x, z, 0, { y, s: 3, chan: false })
  },
}
