// KHU TRƯỜNG BK — cổng trường, sân trường có cột cờ, dãy nhà của trung tâm, lớp học ngoài trời, căng tin, góc thể thao. Luật: khu/CACH-DAT.md.
// File của phiên lang-trang-tri. Xem: http://localhost:<cổng>/?khu=truong&nhe=0 · kiểm: node lang-bk-pho-lop/khu/kiem.mjs truong
// Bố cục (z tăng dần = đi xuống phía máy quay):
//   z −45…−33  dãy nhà phía trên: thư viện · dãy phòng học · toà nhà trung tâm · phòng thí nghiệm · phòng nhạc
//   z −33…−27  lối lát chạy ngang trước dãy nhà
//   z −27… 27  giữa là SÂN TRƯỜNG lát gạch (cột cờ, tượng linh vật) · bên trái: sân khấu, lớp học ngoài trời, căng tin · bên phải: nhà thể chất, sân bóng rổ, sân chơi, nhà xe
//   z  30,5    hàng rào và CỔNG TRƯỜNG · z 33…39 đường phố trước cổng · z 39…45 cổng về phố lớp
// Đã thêm ở kho của phiên mình (kho/truong.js): tr-bang-ngoai-troi (bảng có chân; bảng lớn tr-bang-lon là loại treo tường nên không dựng ngoài sân được).
// CẦN THÊM Ở MÁY DỰNG: K.nguoi chỉ có dáng đứng ⇒ chưa cho học sinh ngồi vào bàn (các món đã khai sẵn `ngoi`).
// CẦN THÊM Ở MÁY DỰNG: K.duong chỉ tự nối với họ đường nhựa; lối lát, lối đá bước phải lát tay bằng K.lat và tự cấm rải cây bằng K.cam.
export const KHU = {
  ma: 'truong', ten: 'Trường BK', phu: 'cổng trường, sân trường, lớp học ngoài trời',
  kho: ['truong', 'trang-tri', 'cay', 'cong-trinh', 'vui-choi', 'xe'],
  o: [-8, -7, 8, 7], // 17 × 15 ô = 102 × 90
  troi: 'troi-sang-som',
  nen: ['dat-co', 'dat-co', 'dat-co', 'dat-co-hoa'],
  vao: { x: 0, z: 36.5, huong: Math.PI },
  dung(K) {
    const CHUA = 'Bản thử: chỗ này mới có hình, chưa có cách chơi.'
    const P2 = Math.PI / 2
    const MAU_TRUONG = '#3b82c4' // một màu chủ đạo cho mọi món của kho trường ⇒ cả trường ăn màu nhau
    const tr = (ma, x, z, ry, tuy = {}) => K.dat(ma, x, z, ry, { mau: MAU_TRUONG, ...tuy })

    // ── 1. cổng về phố lớp, đường phố trước cổng trường ──
    K.dat('cong-vung-khac', 0, 42.2, Math.PI, { diem: false })
    K.cong(0, 39.5, 'pho')
    K.bien(-6.4, 4.4, 40.4, 3.4, 'Trường BK', 'cổng trường, sân trường, lớp học', 'vang')
    K.lat('dat-via-he', -1, 7, 1, 7)
    K.duong([[-9, 6], [9, 6]])                  // chạy ra ngoài hai mép khu ⇒ không bị bịt đầu
    K.duong([[0, 6], [0, 6]], 'duong-vach')     // vạch qua đường ngay trước cổng trường
    K.dat('xe-buyt', -22, 34.9, -P2)
    K.dat('bien-chi-duong', 6.2, 40.6, 0); K.dat('den-duong', -9.5, 40.2, 0); K.dat('den-duong', 9.5, 40.2, 0)
    K.dat('ghe-da', 15, 41.2, Math.PI); K.dat('ghe-da', -15, 41.2, Math.PI)

    // ── 2. hàng rào và cổng trường (z = 30,5); dải ngoài rào có biển tên, bảng tin, ghế chờ, trạm xe, xe nước mía ──
    K.lat('dat-via-he', -8, 5, 8, 5)
    tr('tr-cong-trung-tam', 0, 30.5, 0, { nhan: 'Xem cổng trường', the: 'Cổng Trường BK. Qua cổng là sân trường, đi thẳng là toà nhà trung tâm.' })
    for (let k = 0; k < 8; k++) for (const s of [-1, 1]) K.dat('ria-hang-rao', s * (6.9 + k * 6), 30.5 - 2.82, 0) // hàng rào vẽ ở mép dưới của ô ⇒ lùi 2,82
    tr('tr-bien-ten', -8.6, 31.7, 0, { the: 'Biển tên của trường. ' + CHUA })
    tr('tr-bang-tin-phu-huynh', 9, 31.5, 0, { the: 'Bảng tin cho phụ huynh: lịch học, thông báo. ' + CHUA })
    tr('tr-ghe-cho-don', 19.5, 31.9, 0, { the: 'Chỗ phụ huynh ngồi chờ đón con lúc tan học. ' + CHUA })
    K.dat('tram-xe', -22, 31.9, 0); K.dat('hom-thu', -14.6, 31.8, 0)
    K.dat('quay-nuoc-mia', 31, 32, 0, { the: 'Xe nước mía trước cổng trường. ' + CHUA, nhan: 'Xem xe nước mía' })
    K.nguoi('lon-ban-nuoc', 34.2, 32.2, -0.4, { ten: 'Bà bán nước mía', loi: 'Tan học ra đây uống nước mía nhé cháu. Bản thử thì bà mới bày xe thôi.' })
    K.dat('den-duong', -5.6, 32, 0); K.dat('den-duong', 5.6, 32, 0)
    K.nguoi('lon-bao-ve', 5.2, 28.2, -0.5, { ten: 'Bác bảo vệ', loi: 'Chào cháu. Đi thẳng là sân trường và cột cờ, bên trái có lớp học ngoài trời và căng tin, bên phải là khu thể thao.' })
    K.dat('cot-dong-ho', -5.4, 27.6, 0)
    for (const x of [-46, -38, -30, 30, 38, 46]) K.dat('chau-canh', x, 29.5, 0) // chậu cảnh dọc mặt trong hàng rào
    K.dat('cong-bong-bay', 0, 19, 0, { chan: [[-2, -1.6, -0.45, 0.45], [1.6, 2, -0.45, 0.45]] }) // cổng chào bóng bay trên lối giữa: chỉ hai chân cổng là vật cản

    // ── 3. sân trường: lát gạch, cột cờ, trống trường, quầy lễ tân, tượng linh vật, ghế đá, đèn ──
    K.lat((i, j) => (i === 0 && j % 2 === 0 ? 'dat-quang-truong' : 'dat-gach'), -2, -4, 2, 4)
    K.dat('cot-co', 0, -21, 0, { s: 1.7, the: 'Cột cờ giữa sân trường. Sáng thứ Hai cả trường xếp hàng ở đây. ' + CHUA, nhan: 'Xem cột cờ' })
    K.dat('bon-hoa', -3.2, -21, P2); K.dat('bon-hoa', 3.6, -21, P2)
    tr('tr-quay-le-tan', -9.4, -24.9, 0, { the: 'Quầy lễ tân đón học sinh và phụ huynh. ' + CHUA })
    K.dat('trong-truong', 7, -24.6, 0, { the: 'Trống trường báo giờ vào lớp, giờ ra chơi. ' + CHUA, nhan: 'Xem trống trường' })
    K.dat('bang-tin', 11.6, -25.4, 0)
    K.dat('tuong-linh-vat', 0, 3, 0, { the: 'Tượng Bé Mầm, linh vật của BK, đứng giữa sân trường. ' + CHUA })
    for (const [x, z, ry] of [[-13.7, -12, P2], [-13.7, 15, P2], [13.7, -12, -P2], [13.7, 15, -P2]]) K.dat('ghe-da', x, z, ry)
    for (const [x, z] of [[-14.2, -25.6], [14.2, -25.6], [-14.2, 0.6], [14.2, 0.6], [-14.2, 25.6], [14.2, 25.6]]) K.dat('den-duong', x, z, 0)
    K.dat('thung-rac', 13.6, 21, -P2); K.dat('voi-nuoc', -13.4, 21, P2)
    K.nguoi('lon-co-giao', 4.6, -16.6, -0.3, { ten: 'Cô chủ nhiệm', loi: 'Sân trường rộng nên giờ ra chơi các bạn hay ra đây. Em đi một vòng xem trường mình có gì nhé.' })
    K.nguoi('dip-dong-phuc-bk', -4.6, 10.4, 0.5, { ten: 'Bạn Mai', loi: 'Tớ mặc đồng phục BK đấy. Lớp học ngoài trời ở bên tay trái, có bảng với bàn ghế hẳn hoi.' })
    // hàng cây phượng, cây bàng hai bên sân
    for (const [ma, x, z] of [['cay-phuong', -18.2, -21], ['cay-bang', -18.2, -9.5], ['cay-phuong', -18.4, 15.5], ['cay-bang', 18.2, -21], ['cay-phuong', 18.4, -9.5], ['cay-bang', 18.2, 15.5]]) K.dat(ma, x, z, K.giua(0, 6), { s: 1.35 })

    // ── 4. dãy nhà phía trên, lối lát chạy ngang trước dãy nhà ──
    K.lat('dat-via-he', -8, -5, 8, -5)
    tr('tr-thu-vien', -42.5, -36.6, 0, { bien: 'Thư viện', the: 'Thư viện của trường: chỗ đọc sách, mượn sách. ' + CHUA })
    tr('tr-day-phong-hoc', -23, -37.2, 0, { bien: 'Dãy phòng học', the: 'Phòng học một tầng, mỗi phòng một hình trên cửa. ' + CHUA })
    tr('tr-toa-nha-trung-tam', 0, -36.3, 0, { bien: 'Toà nhà trung tâm', bac: 'vang', the: 'Toà nhà chính của Trường BK. ' + CHUA })
    tr('tr-phong-thi-nghiem', 21, -37, 0, { bien: 'Phòng thí nghiệm', the: 'Phòng thí nghiệm khoa học tự nhiên, trước cửa có luống cây thí nghiệm. ' + CHUA })
    tr('tr-phong-nhac', 39.5, -37, 0, { bien: 'Phòng nhạc', the: 'Phòng nhạc của trường. ' + CHUA })
    K.nguoi('lon-thu-thu', -37.6, -30.4, 0.3, { ten: 'Cô thủ thư', loi: 'Thư viện ở ngay sau lưng cô. Bản thử thì sách mới xếp lên giá, chưa cho mượn đâu em.' })
    K.nguoi('nghe-khoa-hoc', 27.6, -31.2, -0.4, { ten: 'Thầy dạy Khoa học', loi: 'Luống cây trước phòng thí nghiệm là của các bạn trồng để quan sát. Em cứ lại xem.' })
    for (const x of [-34.4, -11, 11.4, 30.4]) K.dat('cay-hoa-sua', x, -37.5, K.giua(0, 6), { s: 1.2 })
    for (const x of [-33, 14, 31]) K.dat('ghe-da', x, -32.2, 0)

    // ── 5. bên trái sân: sân khấu khai giảng, lớp học ngoài trời trên sàn gỗ, căng tin ──
    const sk = tr('tr-san-khau-khai-giang', -36, -18.4, 0, { bien: 'Sân khấu', the: 'Sân khấu của lễ khai giảng và các buổi văn nghệ. ' + CHUA })
    const cs = sk.cho('choDung').find((p) => p.nhan === 'Biểu diễn')
    if (cs) K.nguoi('nghe-ca-si', cs.x, cs.z, 0.2, { y: cs.y, chan: false }) // một bạn đang tập văn nghệ trên sân khấu

    K.lat('dat-go', -7, -1, -5, 1)                    // sàn gỗ của lớp học ngoài trời: x −45…−27, z −9…9
    K.lat('dat-via-he', -4, 1, -3, 1)                 // lối lát từ sân trường sang lớp học
    tr('tr-bang-ngoai-troi', -36, -6.6, 0, { bien: 'Lớp học ngoài trời', bac: 'bac', the: 'Lớp học ngoài trời: bảng có mái che, chín bàn đôi kê dưới bóng cây. ' + CHUA })
    tr('tr-ban-giao-vien', -41.6, -4.8, 0)
    for (const x of [-40.5, -36, -31.5]) for (const z of [-0.4, 3.1, 6.6]) tr('tr-ban-doi', x, z, Math.PI) // xoay π: các em ngồi nhìn lên bảng
    tr('tr-gia-de-cap', -44.3, 1.6, P2); tr('tr-may-loc-nuoc', -44.2, 6.6, P2)
    tr('tr-tu-sach-lop', -27.7, 1.8, -P2); tr('tr-thung-do-dung', -27.9, 6.8, -P2)
    K.nguoi('lon-thay-giao', -32.2, -5, 0.2, { ten: 'Thầy dạy Toán', loi: 'Hôm nào trời mát thì lớp mình ra đây học. Bảng có rồi, bàn ghế có rồi, chỉ còn chờ học sinh thôi.' })
    for (const [ma, x, z] of [['cay-bang', -46.8, -10.6], ['cay-bang', -25.4, -10.4], ['cay-xoai', -47.2, 10.6], ['cay-phuong', -25, 11.2]]) K.dat(ma, x, z, K.giua(0, 6), { s: 1.4 })

    K.lat('dat-via-he', -8, 4, -3, 4)                 // sân trước căng tin, nối sang sân trường
    tr('tr-cang-tin', -40, 17, 0, { bien: 'Căng tin', the: 'Căng tin của trường: quầy đồ ăn và mấy bàn ngồi ăn. ' + CHUA })
    for (const [x, z] of [[-29, 23.2], [-22.5, 23.2]]) { K.dat('ban-ghe-vuon', x, z, 0); K.dat('o-che-nang', x, z, 0, { chan: false }) }
    K.dat('may-ban-nuoc', -47.6, 22.6, 0); K.dat('thung-rac', -32.8, 21.7, 0)
    K.nguoi('nghe-dau-bep', -36.6, 24.2, 0.3, { ten: 'Bác đầu bếp', loi: 'Căng tin mới dựng xong bếp. Đồ ăn thì bản thử chưa bán đâu cháu.' })

    // ── 6. bên phải sân: nhà thể chất, sân bóng rổ, sân chơi nền cao su, nhà xe đạp ──
    tr('tr-nha-the-chat', 36, -15.5, 0, { bien: 'Nhà thể chất', the: 'Nhà thể chất: chỗ học thể dục khi trời mưa. ' + CHUA })
    K.lat('dat-via-he', 3, 1, 4, 1)                   // lối lát từ sân trường sang sân bóng rổ
    K.dat('tt-san-bong-ro', 36, 3.5, 0, { the: 'Sân bóng rổ của trường. ' + CHUA })
    K.nguoi('dip-the-thao', 26.2, 10.6, -0.6, { ten: 'Bạn Nam', loi: 'Giờ ra chơi tớ hay ra sân bóng rổ. Bản thử chưa ném được, nhưng sân thì đẹp rồi.' })
    K.lat('dat-cao-su', 5, 3, 7, 4)                   // sân chơi: x 27…45, z 15…27
    K.dat('xich-du-cong-vien', 31.2, 18.2, 0, { the: 'Xích đu ở sân chơi của trường. ' + CHUA, nhan: 'Xem xích đu' })
    K.dat('cau-truot', 39.8, 18, 0, { the: 'Cầu trượt ở sân chơi của trường. ' + CHUA, nhan: 'Xem cầu trượt' })
    K.dat('bap-benh', 31.4, 23.6, 0); K.dat('mam-quay', 40, 23.4, 0)
    const nx = tr('tr-nha-xe-dap', 21, 23.6, 0, { the: 'Nhà để xe đạp của học sinh. ' + CHUA })
    for (const p of nx.cho('choXe')) K.dat('xe-dap', p.x, p.z, p.ry, { chan: false })
    K.dat('xe-dap-mini', 19, 23.7, 2.5, { chan: false }); K.dat('xe-dap-gio', 23, 23.7, 2.6, { chan: false })

    // ── 7. cây và hoa: cấm rải lên sân lát, lối lát, sàn gỗ, sân chơi và trước cửa các nhà ──
    K.cam(-15, 15, -27, 27); K.cam(-51, 51, -33.5, -26.5); K.cam(-51, 51, 26.5, 33.5)
    K.cam(-46, -26, -9.5, 12.5); K.cam(-27, -15, 2.5, 9.5); K.cam(15, 27.5, 2.5, 9.5); K.cam(-51, -15, 20.5, 27)
    K.cam(27, 45, -3, 11.5); K.cam(26.5, 45.5, 14.5, 27); K.cam(-43, -29, -23, -9.5); K.cam(16.5, 26, 21, 27); K.cam(-9, 9, 38.5, 45)
    K.rac(['cay-bang', 'cay-phuong', 'cay-tan-tron', 'cay-tan-tron', 'cay-xoai', 'cay-hoa-sua'], 22, [-51, 51, -45, 26], { s: [1.0, 1.35], cach: 2.4 })
    K.rac(['cay-tan-tron', 'cay-bang', 'cay-anh-dao'], 8, [-51, 51, 39.5, 45], { s: [0.95, 1.25], cach: 2 })
    K.rac(['cay-bui-tron', 'cay-bui-hoa', 'cay-bui-vuong', 'cay-hoa-cuc', 'cay-hoa-hong', 'cay-hoa-tulip', 'cay-hoa-cam-tu-cau', 'cay-hoa-luong'], 44, [-51, 51, -45, 45], { s: [0.85, 1.15], cach: 0.9 })

    // ── 8. trên trời: mây, đàn chim, một con diều ──
    for (const [ma, x, z, y] of [['troi-may-bong', -34, -62, 28], ['troi-may-dai', 8, -70, 33], ['troi-may-bong', 44, -58, 27]]) K.dat(ma, x, z, 0, { y, s: 3.2, chan: false })
    K.dat('troi-dan-chim', 22, -44, 0, { y: 22, s: 1.6, chan: false }); K.dat('troi-dieu-giay', -14, -6, 0.5, { y: 14, s: 1.2, chan: false })
  },
}
