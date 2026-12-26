// KHU CÔNG VIÊN VUI CHƠI — Làng BK. File của phiên lang-cong-trinh. Luật: khu/CACH-DAT.md. Xem: http://localhost:<cổng>/?khu=cong-vien&nhe=0
// Chỉ ĐẶT món của kho theo mã; chưa có cách chơi (D11 chưa duyệt) ⇒ mỗi chỗ chỉ có hình và một thẻ chữ.
// BỐ CỤC (nhìn từ trên; +z là mép dưới, phía máy quay):
//   cổng về phố lớp ở giữa mép dưới → sân đón → cổng công viên → trục giữa đi lên quảng trường đài phun nước → đu quay lớn ở cuối trục.
//   Ba đường ngang (z = −24, 0, 24) nối với hai đường dọc hai bên (x = ±54) thành một vòng. Mỗi dãy trò chơi quay mặt XUỐNG con đường nằm dưới nó,
//   nên đứng ở đường nào em cũng thấy mặt trước của dãy phía trên.
//   · dãy sau, bên trái: rạp xiếc (lều lớn, quầy vé, sân diễn tròn, xe kéo)        · dãy sau, giữa: đu quay lớn
//   · dãy sau bên phải + dãy giữa bên phải: góc công viên nước (bãi cát có dừa ở sau, sàn gỗ quanh các bể ở trước)
//   · dãy giữa bên trái: tàu lượn, thuyền lắc, xe điện đụng                         · dãy trước bên trái: ngựa gỗ, nhà bóng, nhà hơi, cầu trượt xoắn, sân khấu rối
//   · dãy trước bên phải: phố quầy trò chơi, chỗ ăn vặt, mê cung                    · mép dưới: sân chơi nhỏ (trái), vườn hoa (phải)
const CHUA = 'Bản thử: chỗ này mới có hình, chưa có cách chơi.'
export const KHU = {
  ma: 'cong-vien', ten: 'Công viên vui chơi', phu: 'đu quay, ngựa gỗ, tàu lượn, công viên nước',
  kho: ['vui-choi', 'trang-tri', 'cay', 'xe', 'cong-trinh', 'le-hoi'],
  o: [-10, -8, 10, 8],                          // 21 × 17 ô = 126 × 102
  troi: 'troi-sau-mua',
  nen: ['dat-co', 'dat-co', 'dat-co', 'dat-co-hoa'],
  mauNgoai: '#a8dd8c',
  vao: { x: 0, z: 42.5, huong: Math.PI },
  dung(K) {
    // đặt một món rồi giữ trống cả ô đất của nó (rong × sau khai trong kho) ⇒ cây rải không mọc vào sân, vào lối trước mặt món
    const D = (ma, x, z, ry = 0, tuy) => {
      const h = K.dat(ma, x, z, ry, tuy), m = K.mon(ma)
      if (m && m.rong && m.sau) { const ngang = Math.abs(Math.sin(ry)) > 0.5, w = (ngang ? m.sau : m.rong) / 2, d = (ngang ? m.rong : m.sau) / 2; K.cam(x - w, x + w, z - d, z + d) }
      return h
    }
    const the = (chu) => ({ the: chu + ' ' + CHUA })

    // ── 1. đường: trục giữa, ba đường ngang, hai đường dọc hai bên; quảng trường giữa là một khối 3 × 3 ô đường ──
    K.duong([[0, 9], [0, -4]])
    K.duong([[-9, -4], [9, -4]]); K.duong([[-9, 0], [9, 0]]); K.duong([[-9, 4], [9, 4]])
    K.duong([[-9, -4], [-9, 4]]); K.duong([[9, -4], [9, 4]])
    K.duong([[-1, -1], [1, -1]]); K.duong([[-1, 1], [1, 1]])

    // ── 2. cổng về phố lớp, sân đón, cổng công viên ──
    K.lat((i, j) => ((i + j) % 2 ? 'dat-gach' : 'dat-quang-truong'), -2, 5, 2, 8); K.cam(-15, 15, 27, 51)
    K.dat('cong-vung-khac', 0, 48, Math.PI, { diem: false }); K.cong(0, 45.4, 'pho')
    K.nguoi('lon-bao-ve', 4.8, 44.6, -0.5, { ten: 'Chú bảo vệ', loi: 'Cổng sau lưng chú về phố lớp của cháu. Đi thẳng qua cổng công viên là tới đài phun nước, đu quay lớn ở cuối đường.' })
    D('vc-cong', 0, 30, 0, the('Cổng công viên vui chơi, quầy vé ở bên trái cổng.'))
    K.nguoi('lon-ban-hang', 6.4, 32.6, -0.3, { ten: 'Cô soát vé', loi: 'Mời cháu vào. Bên trái là khu trẻ nhỏ và rạp xiếc, bên phải là phố quầy trò chơi và công viên nước.' })
    K.bien(-9.5, 4.4, 37, 3.6, 'Công viên vui chơi', 'đu quay · rạp xiếc · công viên nước', 'vang')
    K.dat('cot-co', -12.5, 33, 0); K.dat('cot-co', 11.3, 33, 0)
    K.dat('bang-tin', 10.5, 39, -Math.PI / 2, the('Bảng tin của công viên: giờ mở cửa, sơ đồ các khu.'))
    for (const x of [-11, 11]) { K.dat('bon-hoa', x, 44.5, 0); K.dat('den-duong', x * 1.2, 28.4, 0) }
    K.dat('ghe-da', -7, 46, Math.PI); K.dat('thung-rac', 7.6, 47.4, Math.PI)
    K.dat('gia-xe-dap', -9, 41.5, Math.PI / 2); K.dat('xe-dap', -11.4, 41, 0.2, { chan: false }); K.dat('xe-dap-mini', -11.5, 42.6, -0.15, { chan: false })
    K.dat('lh-chum-bong-bay-lon', -9.6, 28.4, 0); K.dat('lh-chum-bong-bay-lon', 8.6, 28.6, 0.8)
    // hàng rào dọc mép dưới, hai bên cổng
    for (let x = -60; x <= 60; x += 6) if (Math.abs(x) > 6) K.dat('ria-hang-rao', x, 47.4, 0)

    // ── 3. quảng trường giữa ──
    K.cam(-9, 9, -9, 9)
    D('dai-phun-nuoc', 0, 0, 0, the('Đài phun nước giữa công viên, chỗ hẹn nhau trước khi đi chơi.'))
    for (const [x, z, ry] of [[-6.4, -7.9, 0], [6.4, -7.9, 0], [-6.4, 7.9, Math.PI], [6.4, 7.9, Math.PI]]) K.dat('ghe-da', x, z, ry)
    for (const [x, z] of [[-8.3, -8.3], [8.3, -8.3], [-8.3, 8.3], [8.3, 8.3]]) K.dat('den-duong', x, z, 0)
    for (const [x, z] of [[-5.2, -5.2], [5.2, -5.2], [-5.2, 5.2], [5.2, 5.2]]) K.dat('bon-hoa', x, z, x * z > 0 ? -Math.PI / 4 : Math.PI / 4, { chan: [[-1, 1, -1, 1]] })
    K.dat('cot-dong-ho', -7.9, 4.2, Math.PI / 2); K.dat('bien-chi-duong', 7.8, 4.4, 0); K.dat('thung-rac', 8, -4.4, -Math.PI / 2)

    // ── 4. dãy sau, giữa: đu quay lớn trên nền lát ──
    K.lat('dat-hoi-cho', -1, -7, 1, -5); K.cam(-9, 9, -45, -27)
    D('vc-du-quay-lon', 0, -36.5, 0, { ...the('Đu quay lớn tám cabin, lên tới đỉnh thì thấy cả công viên.'), bien: 'Đu quay lớn', bac: 'vang' })
    K.dat('bon-hoa', -7, -29.2, 0); K.dat('bon-hoa', 7, -29.2, 0); K.dat('ghe-da', -6.8, -33.2, Math.PI / 2); K.dat('ghe-da', 6.8, -33.2, -Math.PI / 2)

    // ── 5. dãy sau, bên trái: rạp xiếc trên sân đất nện ──
    K.lat('dat-san-dat', -9, -7, -2, -5)
    D('vc-xiec-leu-lon', -27, -33.4, 0, { ...the('Lều lớn của đoàn xiếc. Buổi diễn ở trong lều.'), bien: 'Rạp xiếc', bac: 'vang' })
    D('vc-xiec-quay-ve', -15.6, -30.2, 0, the('Quầy vé của rạp xiếc.'))
    D('vc-xiec-san-dien', -42, -32, 0, the('Sân diễn tròn ngoài trời của đoàn xiếc, có dây thăng bằng và bục đứng.'))
    D('vc-xiec-xe-keo', -53.5, -30.2, 0, the('Xe kéo của đoàn xiếc, nơi các nghệ sĩ nghỉ giữa hai buổi diễn.'))
    K.dat('vc-xiec-xe-keo', -50, -41.5, Math.PI / 2, { diem: false, mau: '#4aa8d8' })
    K.nguoi('pl-phap-su', -35.2, -28.4, 0.3, { ten: 'Cô ảo thuật', loi: 'Chào cháu! Đoàn xiếc mới dựng lều xong. Sân diễn tròn bên cạnh là chỗ tập đi trên dây.' })
    K.dat('lh-chum-bong-bay-lon', -19.6, -28.6, 0); K.dat('lh-chum-bong-bay-lon', -48.6, -36.4, 0.5)
    for (const [x, z] of [[-36, -44], [-20, -45.5], [-58, -45]]) K.dat('lh-hop-qua-khong-lo', x, z, K.giua(-0.5, 0.5))

    // ── 6. góc công viên nước: bãi cát có dừa ở dãy sau, sàn gỗ quanh các bể ở dãy giữa ──
    K.lat('dat-cat', 2, -8, 10, -5)
    K.lat('dat-go', 2, -3, 8, -1); K.cam(9, 51, -21, -3)
    D('vc-mang-truot-xoan-nuoc', 16, -32.2, 0, { ...the('Máng trượt xoắn từ tháp cao xuống bể đón.'), bien: 'Công viên nước', bac: 'bac' })
    D('vc-mang-truot-ba-lan', 28.5, -32.7, 0, the('Máng trượt thẳng ba làn, ba bạn trượt cùng lúc.'))
    D('vc-nha-phao-nuoc', 41.5, -31.6, 0, the('Nhà phao nổi trên mặt nước: núi phao, ống lăn, phao nhún.'))
    D('vc-choi-cuu-ho', 52, -30.2, 0, the('Chòi cứu hộ trông cả góc công viên nước.'))
    D('vc-thung-nuoc-doi', 58.6, -31, 0, the('Thùng nước đầy thì lật, dội xuống người đứng dưới.'))
    D('vc-be-tao-song', 17, -8.4, 0, the('Bể tạo sóng, chỗ nước nông ở phía trước.'))
    D('vc-song-luoi', 31.5, -8.3, 0, the('Sông lười chảy quanh một hòn đảo nhỏ, có phao để nằm trôi.'))
    D('vc-san-voi-phun', 44.5, -7.9, 0, the('Sân vòi phun: nấm nước, vòm phun, tia nước từ dưới sân.'))
    K.nguoi('dip-do-boi', 49.3, -27.9, -0.4, { ten: 'Anh cứu hộ', loi: 'Xuống nước nhớ khởi động trước nhé. Bể tạo sóng và sông lười ở dãy phía dưới, bên kia đường.' })
    K.nguoi('dip-ao-phao', 23.6, -4.2, 0.5, { ten: 'Bạn Sóc', loi: 'Tớ mặc áo phao rồi. Tớ thích nhất là nằm phao trôi quanh sông lười.' })
    // ghế nằm, ô che và bể phao trên bãi cát phía sau
    for (const [x, z] of [[14, -45], [24, -46], [36, -45.5], [47, -46]]) { K.dat('o-che-nang', x, z, 0, { chan: false }); K.dat('ghe-nam', x - 1.3, z + 0.6, Math.PI / 2 + 0.2); K.dat('ghe-nam', x + 1.3, z + 0.6, Math.PI / 2 - 0.2) }
    K.dat('be-boi-phao', 56, -44, 0); K.dat('be-boi-phao', 30.5, -42.6, 0)
    K.rac(['cay-dua'], 11, [10, 62, -50, -39], { s: [0.95, 1.25], cach: 1.6 })
    K.rac(['cay-dua'], 4, [52, 62, -39, -27], { s: [0.9, 1.1], cach: 1.4 })
    // chậu cây và ghế trên sàn gỗ (đặt tay vì sàn gỗ là vùng không rải)
    for (const [x, z] of [[10.2, -19.4], [24, -19.6], [38.8, -19.4], [50, -19.4]]) K.dat('chau-canh', x, z, 0)
    K.dat('ghe-da', 17, -19.6, 0); K.dat('ghe-da', 31.5, -19.6, 0); K.dat('ghe-nam', 45, -18.6, Math.PI / 2); K.dat('ghe-nam', 47.4, -18.6, Math.PI / 2)
    K.dat('voi-nuoc', 38.8, -5, 0); K.dat('may-ban-nuoc', 24.2, -15.5, Math.PI / 2)

    // ── 7. dãy giữa bên trái: tàu lượn, thuyền lắc, xe điện đụng ──
    K.lat('dat-via-he', -8, -1, -2, -1)
    D('vc-tau-luon', -17, -9.6, 0, { ...the('Tàu lượn nhỏ: toa leo dốc chậm rồi lao một vòng quanh đường ray.'), bien: 'Tàu lượn', bac: 'bac' })
    D('vc-thuyen-lac', -31, -6.7, 0, the('Thuyền lắc đung đưa qua lại như một quả lắc lớn.'))
    D('vc-xe-dung', -44, -8.8, 0, the('Sân xe điện đụng có ba chiếc xe.'))
    K.nguoi('lon-sua-xe', -25.4, -4.4, 0.4, { ten: 'Chú thợ máy', loi: 'Chú đang tra dầu cho tàu lượn. Đường ray và toa đã lắp xong, máy thì chưa chạy đâu cháu.' })
    K.cam(-51, -9, -9, -3)

    // ── 8. dãy trước bên trái: khu trẻ nhỏ ──
    K.lat('dat-cao-su', -7, 2, -4, 3)
    D('vc-vong-ngua-go', -16, 15.4, 0, { ...the('Vòng ngựa gỗ sáu chú ngựa, quay tròn và nhấp nhô lên xuống.'), bien: 'Ngựa gỗ', bac: 'dong' })
    D('vc-nha-bong', -27, 16.6, 0, the('Nhà bóng đầy bóng nhựa nhiều màu.'))
    D('vc-nha-hoi', -37, 15.9, 0, the('Nhà hơi để nhảy nhún.'))
    D('vc-cau-truot-xoan', -46.6, 16.9, 0, the('Cầu trượt xoắn lớn: leo thang lên tháp rồi trượt vòng xuống.'))
    K.nguoi('nu-di-choi', -10.6, 19.6, -0.6, { ten: 'Bạn Na', loi: 'Tớ đang chọn xem cưỡi chú ngựa nào. Chú màu hồng nhé!' })
    K.dat('cong-bong-bay', -21.65, 10.6, 0, { chan: false }); K.dat('lh-chum-bong-bay-lon', -50.6, 21.6, 0)
    K.dat('ban-co-da', -27, 6.4, 0); K.dat('ban-co-da', -33.5, 6.4, 0); K.dat('xe-day-hang-rong', -19.4, 6.4, Math.PI / 2, the('Xe hàng rong bán đồ chơi nhỏ.'))
    for (const [x, z] of [[-13, 6.2], [-40.5, 6.2], [-47.5, 6.4]]) K.dat('ghe-da', x, z, Math.PI); K.cam(-37, -15, 3.5, 10)

    // ── 9. dãy trước bên phải: phố quầy trò chơi, chỗ ăn vặt, mê cung ──
    K.lat('dat-hoi-cho', 2, 1, 5, 3); K.cam(9, 33, 3, 21)
    D('vc-quay-nem-vong', 12.8, 17.6, 0, the('Quầy ném vòng vào cọc.'))
    D('vc-quay-ban-bong-nuoc', 19.4, 17.6, 0, the('Quầy bắn bóng nước.'))
    D('vc-quay-keo-bong', 25, 18.7, 0, the('Quầy kẹo bông.'))
    D('vc-san-khau-roi', 30.6, 17.5, 0, the('Sân khấu rối nhỏ, có hai hàng ghế cho khán giả.'))
    K.dat('lh-gian-vong-quay', 31, 7.4, -Math.PI / 2, the('Gian vòng quay.')); K.dat('lh-quay-qua', 31.2, 11.6, -Math.PI / 2, the('Quầy đổi quà của phố trò chơi.'))
    K.dat('xe-kem', 11.6, 6.4, Math.PI / 2, the('Xe kem.')); K.dat('quay-nuoc-mia', 12, 11.2, Math.PI / 2, the('Xe nước mía.'))
    for (const [x, z] of [[18, 7.2], [23.4, 7.2], [18, 11.8], [23.4, 11.8]]) { K.dat('ban-ghe-vuon', x, z, 0); K.dat('o-che-nang', x, z, 0, { chan: false }) }
    K.dat('may-ban-nuoc', 26.6, 4.6, 0); K.dat('thung-rac', 27.4, 9.6, -Math.PI / 2)
    K.nguoi('lon-ban-nuoc', 14.4, 9, Math.PI / 2, { ten: 'Bà bán nước', loi: 'Nước mía, kem, kẹo bông đều ở dãy này. Cháu ngồi bàn có ô che cho mát.' })
    K.nguoi('nam-mua-he', 20.7, 9.6, -0.8, { ten: 'Bạn Bin', loi: 'Tớ vừa ăn kem vừa nghỉ chân. Mê cung ở ngay bên phải, giữa mê cung có một ngôi sao.' })
    D('vc-me-cung', 42.5, 13.1, 0, { ...the('Mê cung hàng rào, giữa mê cung có một ngôi sao.'), bien: 'Mê cung', bac: 'dong' })

    // ── 10. mép dưới: sân chơi nhỏ (trái) và vườn hoa (phải) ──
    K.lat('dat-cat-choi', -8, 6, -5, 7); K.cam(-51, -27, 33, 45)
    K.dat('cau-truot', -45, 36, 0); K.dat('xich-du-cong-vien', -37, 35.6, 0); K.dat('bap-benh', -31, 36.4, 0.3)
    K.dat('mam-quay', -44, 42, 0); K.dat('bat-nhun', -36.5, 42, 0); K.dat('ghe-da', -30, 43.6, Math.PI)
    K.diem(-39.5, 39.2, 'Chơi ở sân cát', { tieuDe: 'Sân chơi nhỏ', noiDung: 'Cầu trượt, xích đu, bập bênh, mâm quay và bạt nhún trên sân cát. ' + CHUA })
    K.lat('dat-tham-hoa', 5, 6, 8, 6); K.lat('dat-tham-hoa', 5, 7, 6, 7); K.cam(27, 52, 33, 48)
    K.dat('ho-ca', 45, 42, 0); K.dat('gian-hoa', 40.2, 45.6, 0, { chan: false }); K.dat('ghe-da', 49.6, 45.4, Math.PI); K.dat('tuong-tho', 42.2, 40.6, 0.4)
    K.nguoi('lon-lam-vuon', 41.4, 43.2, -0.9, { ten: 'Bác làm vườn', loi: 'Thảm hoa này bác mới trồng. Cháu ngồi ghế bên hồ cá mà ngắm.' })
    K.diem(45, 39.4, 'Ngắm vườn hoa', { tieuDe: 'Vườn hoa', noiDung: 'Thảm hoa, hồ cá nhỏ và giàn hoa ở góc yên tĩnh của công viên. ' + CHUA })

    // ── 11. dọc các đường: đèn, ghế, thùng rác, bồn hoa ──
    for (const z of [-24, 24]) for (const x of [-45, -27, -9, 9, 27, 45]) K.dat('den-duong', x, z + 3.5, 0)
    for (const x of [-36, -18, 18, 36]) K.dat('den-duong', x, 3.5, 0)
    for (const z of [-12, 12]) { K.dat('den-duong', -57.6, z, 0); K.dat('den-duong', 57.6, z, 0) }
    for (const [x, z] of [[-33, 27.9], [-21, 27.9], [21, 27.9], [33, 27.9]]) K.dat('ghe-da', x, z, Math.PI)
    K.dat('thung-rac', -27, 27.8, Math.PI); K.dat('thung-rac', 27, 27.8, Math.PI); K.dat('thung-rac', -51, -20.4, Math.PI); K.dat('thung-rac', 3.9, -20.2, Math.PI / 2)
    for (const [x, z] of [[-39, -19.9], [-21, -19.9]]) K.dat('ghe-da', x, z, 0)
    for (const z of [-18, -6, 6, 18]) { K.dat('cay-hang-rao', -59.6, z, Math.PI / 2); K.dat('cay-hang-rao', 59.6, z, Math.PI / 2) }

    // ── 12. cây, bụi, hoa: rải ở các dải cỏ còn trống (không rải vào sân, lối đi, nền lát) ──
    const CAY = ['cay-tan-tron', 'cay-tan-tron', 'cay-bang', 'cay-phuong', 'cay-hoa-sua', 'cay-anh-dao'], HOA = ['cay-hoa-cuc', 'cay-hoa-tulip', 'cay-bui-hoa', 'cay-bui-tron', 'cay-hoa-hong', 'cay-hoa-cam-tu-cau']
    K.rac(CAY, 9, [-62, -10, -50.5, -41], { s: [1, 1.35], cach: 1.6 })      // sau rạp xiếc
    K.rac(CAY, 6, [-51, -9, -21, -15.5], { s: [0.9, 1.2], cach: 1.4 })       // sau dãy tàu lượn
    K.rac(CAY, 5, [-51, -10, 3.5, 9.5], { s: [0.9, 1.15], cach: 1.5 })       // sau khu trẻ nhỏ
    K.rac(CAY, 12, [-62, -16, 28, 46], { s: [1, 1.3], cach: 1.6 })           // quanh sân chơi nhỏ
    K.rac(CAY, 12, [16, 62, 28, 46], { s: [1, 1.3], cach: 1.6 })             // quanh vườn hoa
    K.rac(CAY, 6, [-63, -57.5, -50, 46], { s: [0.9, 1.2], cach: 1.2 }); K.rac(CAY, 6, [57.5, 63, -26, 46], { s: [0.9, 1.2], cach: 1.2 })
    K.rac(HOA, 60, [-62, 62, -50, 46], { s: [0.8, 1.1], cach: 0.9 })

    // ── 13. trên trời ──
    K.dat('troi-cau-vong', -34, -62, 0, { y: 20, s: 5, chan: false }); K.dat('troi-khinh-khi-cau', 44, -58, 0, { y: 24, s: 1.6, chan: false })
    for (const [x, z, y] of [[-10, -70, 30], [30, -66, 34], [58, -52, 28]]) K.dat(K.pick(['troi-may-bong', 'troi-may-dai']), x, z, 0, { y, s: 3, chan: false })
    K.dat('troi-dieu-giay', -52, 20, 0.6, { y: 16, s: 1.2, chan: false })
  },
}
