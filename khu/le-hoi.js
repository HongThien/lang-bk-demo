// PHỐ LỄ HỘI — khu chung của Làng BK. File của phiên lang-nhan-vat. Luật đặt món: khu/CACH-DAT.md. Xem: http://localhost:<cổng>/?khu=le-hoi&nhe=0
// Bố cục: cổng về phố ở mép dưới → cổng hội chợ (cổng chào) → ba dãy phố ngang nối bằng một trục dọc, mỗi dãy một nhóm dịp:
//   dãy dưới (z = 18): sạp trò chơi bên trái, hàng ăn và tiệc sinh nhật bên phải · dãy giữa (z = 0): Tết bên trái, Trung thu bên phải
//   dãy trên (z = −18): sân khấu nhỏ ở giữa (kèm đồ ngày Nhà giáo), sân Giáng sinh bên trái, sân hoá trang bên phải.
// Món quay mặt xuống dưới (về máy quay) và đứng ở mép TRÊN của mỗi dãy phố; mép dưới chỉ để ghế, đèn, cây.
// Mười người đứng, mỗi người mặc đồ theo dịp của chỗ mình. Chưa có cách chơi (D11 chưa duyệt): mọi điểm bấm chỉ mở thẻ chữ.
export const KHU = {
  ma: 'le-hoi', ten: 'Phố lễ hội', phu: 'cổng chào, sạp trò chơi, đèn lồng, sân khấu nhỏ',
  kho: ['le-hoi', 'trang-tri', 'cong-trinh', 'vui-choi', 'viet-nam', 'rung-nui', 'cay', 'xe'],
  o: [-9, -6, 9, 6],                 // 19 × 13 ô = 114 × 78
  troi: 'troi-ngay-le',
  nen: ['dat-co', 'dat-co', 'dat-co-hoa'],
  mauNgoai: '#a8dd8c',
  vao: { x: 0, z: 30.5, huong: Math.PI },
  dung(K) {
    const CHUA = 'Bản thử: chỗ này mới có hình, chưa có cách chơi.'
    const P2 = Math.PI / 2
    const COT_DAY = [[-2.05, -1.75, -0.25, 0.25], [1.75, 2.05, -0.25, 0.25]]   // dây đèn lồng: chỉ hai cột cản, em đi qua dưới dây được

    // ── 1. cổng về phố lớp, đường đi: một trục dọc và ba dãy phố ngang ──
    K.dat('cong-vung-khac', 0, 36, Math.PI, { diem: false })
    K.cong(0, 33.4, 'pho')
    K.duong([[0, 7], [0, -3]])
    for (const j of [3, 0, -3]) K.duong([[-8, j], [8, j]])

    // ── 2. lối vào: cổng chào, biển tên khu, người đón khách ──
    K.dat('lh-cong-hoi-cho', 0, 24.5, 0, { the: 'Cổng chào của Phố lễ hội. Qua cổng là dãy sạp trò chơi và hàng ăn, đi tiếp lên là Tết, Trung thu rồi tới sân khấu.' })
    K.bien(-11.6, 4.4, 24.6, 3.6, 'Phố lễ hội', 'quanh năm có hội', 'vang')
    for (const s of [-1, 1]) { K.dat('lh-chum-bong-bay-lon', s * 7.6, 25.6, 0); K.dat('bon-hoa', s * 7.4, 35.4, 0); K.dat('day-den-long', s * 4.3, 29.6, P2, { chan: COT_DAY }) }
    K.nguoi('nu-di-choi', 6.4, 27.4, -0.5, { ten: 'Bạn đón khách', loi: 'Chào mừng tới Phố lễ hội! Đi thẳng là cổng hội chợ, trong cùng là sân khấu.' })

    // ── 3. dãy dưới: sạp trò chơi (trái), hàng ăn và tiệc sinh nhật (phải) ──
    K.lat('dat-hoi-cho', -8, 2, -1, 2); K.lat('dat-hoi-cho', 1, 2, 8, 2)
    K.dat('vc-san-khau-roi', -45, 11.6, 0, { the: 'Sân khấu rối nhỏ, có hai hàng ghế con. ' + CHUA })
    K.dat('vc-quay-nem-vong', -36, 12, 0, { bien: 'Sạp trò chơi', the: 'Sạp ném vòng. ' + CHUA })
    K.dat('vc-quay-ban-bong-nuoc', -27, 12, 0, { the: 'Sạp bắn bóng nước. ' + CHUA })
    K.dat('lh-gian-vong-quay', -18.8, 12.8, 0, { nhan: 'Xem vòng quay', the: 'Gian vòng quay của hội chợ. ' + CHUA })
    K.dat('lh-quay-qua', -13.6, 13, 0, { nhan: 'Xem quầy quà', the: 'Quầy bày gấu bông và đồ chơi của hội chợ. ' + CHUA })
    K.dat('hop-qua', -10.2, 13.3, 0.3)
    K.nguoi('lon-ban-hang', -31.5, 14.6, 0.2, { ten: 'Cô chủ sạp', loi: 'Ném vòng, bắn bóng nước, vòng quay: sạp nào cũng mới dựng xong hình. Cháu cứ xem thoải mái.' })

    K.dat('vc-quay-keo-bong', 9, 12.6, 0, { bien: 'Hàng ăn', the: 'Quầy kẹo bông. ' + CHUA })
    K.dat('quay-hang', 15.2, 13, 0, { nhan: 'Xem quầy hàng', the: 'Quầy hàng mái bạt bán đồ ăn vặt ngày hội. ' + CHUA })
    K.dat('quay-nuoc-mia', 20.6, 13.2, 0)
    K.dat('xe-kem', 26.4, 12.8, P2)
    K.dat('o-che-nang', 31.4, 11.4, 0, { chan: false }); K.dat('ban-ghe-vuon', 31.4, 13, 0)
    K.dat('cong-bong-bay', 37.5, 10.2, 0)
    K.dat('lh-banh-sinh-nhat-lon', 37.5, 12.4, 0, { nhan: 'Xem bánh sinh nhật', the: 'Bánh sinh nhật khổng lồ của cả phố. ' + CHUA })
    K.dat('lh-ban-tiec', 43.4, 12.6, 0)
    K.nguoi('nam-du-tiec', 40.6, 14.6, -0.3, { ten: 'Bạn dự tiệc', loi: 'Bánh to thế này thì cả phố ăn mới hết. Tớ giữ bóng bay cho bạn có sinh nhật.' })

    // mép dưới của dãy dưới: ghế, đèn, thùng rác
    for (const x of [-38, -22, -8, 8, 22, 38]) K.dat('den-duong', x, 22, 0)
    for (const x of [-30, -15, 15, 30]) K.dat('ghe-da', x, 22.4, Math.PI)
    K.dat('thung-rac', -45, 22.3, Math.PI); K.dat('may-ban-nuoc', 48.8, 12.6, 0)

    // ── 4. dãy giữa: Tết (trái), Trung thu (phải) ──
    K.dat('lh-cong-chao-tet', 0, 12, 0, { the: 'Cổng chào Tết. Qua cổng, bên trái là góc Tết, bên phải là góc Trung thu.' })
    K.lat('vn-san-gach', -8, -1, -1, -1); K.lat('dat-gach', 1, -1, 8, -1)
    K.dat('chau-dao', -6, -7.2, 0)
    K.dat('lh-gian-ong-do', -9.4, -6.6, 0, { nhan: 'Xem gian ông đồ', the: 'Gian ông đồ cho chữ đầu năm. ' + CHUA })
    K.dat('lh-canh-dao-lon', -14.6, -7, 0)
    K.dat('lh-mam-ngu-qua', -19, -6.2, 0)
    K.dat('chau-mai', -22.6, -7.2, 0)
    K.dat('lh-choi-banh-chung', -27.6, -6.6, 0, { bien: 'Góc Tết', nhan: 'Xem nồi bánh chưng', the: 'Chòi luộc bánh chưng, cả xóm ngồi canh nồi. ' + CHUA })
    K.dat('banh-chung', -31.8, -5.6, 0.3)
    K.dat('lh-day-li-xi', -36, -7, 0)
    K.dat('lh-lan-mua', -41, -6, 0.3, { nhan: 'Xem múa lân', the: 'Lân múa mở hội. ' + CHUA })
    K.dat('lh-trong-lan', -45.4, -6.6, 0)
    K.dat('vn-cay-neu', -50, -7, 0)
    K.nguoi('dip-ao-dai-nam', -12, -4.4, 0.3, { ten: 'Ông đồ', loi: 'Giấy đỏ đã trải, bút đã bày. Hôm nào mài xong mực thì ông cho chữ.' })
    K.nguoi('dip-tet', -17, -4.4, -0.2, { ten: 'Chị bán đào', loi: 'Năm mới vui vẻ nhé! Cành đào này cắm ở đây suốt mùa hội.' })

    K.dat('den-ong-sao', 6, -7.2, 0)
    K.dat('lh-ban-pha-co', 9.6, -6.4, 0, { nhan: 'Xem bàn phá cỗ', the: 'Bàn phá cỗ đêm rằm. ' + CHUA })
    K.dat('mam-co', 14, -6, 0)
    K.dat('lh-den-ong-sao-lon', 18.6, -7.2, 0)
    K.dat('den-keo-quan', 23.2, -6.4, 0)
    K.dat('lh-den-ca-chep', 27.6, -7, 0)
    K.dat('dau-lan', 32, -6, 0)
    K.dat('lh-mat-trang-giay', 36.6, -7.2, 0, { bien: 'Góc Trung thu' })
    K.dat('lh-xe-den-keo', 41.2, -6.2, P2, { nhan: 'Xem xe đèn kéo', the: 'Xe đèn kéo đi rước đêm Trung thu. ' + CHUA })
    K.dat('den-ong-sao', 45.4, -7, 0)
    K.dat('day-den-long', 49.4, -6.8, 0)
    K.nguoi('nu-ao-dai', 11.8, -3.9, -0.3, { ten: 'Bạn rước đèn', loi: 'Đêm rằm cả phố cầm đèn đi qua cổng đèn lồng kia. Đèn ông sao này tớ tự dán đấy.' })

    // mép dưới của dãy giữa: đèn đá, ghế, dây đèn lồng dọc trục giữa
    for (const x of [-46, -34, -22, -10, 10, 22, 34, 46]) K.dat('den-long-san', x, 4.3, 0)
    for (const x of [-28, -16, 16, 28]) K.dat('ghe-da', x, 4.4, Math.PI)
    for (const s of [-1, 1]) for (const z of [6.4, -12.2]) K.dat('day-den-long', s * 4.3, z, P2)

    // ── 5. dãy trên: sân khấu nhỏ ở giữa, hàng ghế xem, đồ ngày Nhà giáo ──
    K.dat('lh-cong-den-long', 0, -6, 0, { the: 'Cổng đèn lồng. Qua cổng là sân khấu nhỏ của phố.' })
    K.lat((i, j) => ((i + j) % 2 ? 'dat-gach' : 'dat-quang-truong'), -2, -5, 2, -4)
    const sk = K.dat('san-khau', 0, -27.5, 0, { bien: 'Sân khấu nhỏ', bac: 'vang', the: 'Sân khấu nhỏ của Phố lễ hội: văn nghệ, múa lân, lễ tri ân thầy cô đều diễn ở đây. ' + CHUA })
    for (const p of sk.cho('choDung')) K.nguoi('nghe-ca-si', p.x + 1.3, p.z, 0, { ten: 'Chị ca sĩ', y: p.y })
    K.dat('lh-buc-phat-bieu', -2.7, -27.9, 0, { y: 0.88, chan: false })
    K.dat('lh-tham-do', 0, -21, 0, { chan: false })
    for (const s of [-1, 1]) K.dat('lh-ke-hoa-chuc-mung', s * 7.3, -24.5, 0)
    K.dat('lh-bang-tri-an', -11.6, -25.6, 0, { nhan: 'Xem bảng tri ân', the: 'Bảng tri ân thầy cô ngày Nhà giáo. ' + CHUA })
    K.dat('trong-truong', 10.8, -25.4, 0)
    for (const x of [-9.4, -6.2, 6.2, 9.4]) for (const z of [-13.4, -11.4]) K.dat('lh-hang-ghe-no', x, z, Math.PI)

    // ── 6. sân Giáng sinh (trái sân khấu) ──
    K.lat(['rn-tuyet', 'rn-tuyet', 'rn-tuyet-dau-chan'], -8, -5, -3, -4)
    K.dat('lh-cong-keo-que', -33, -22.2, 0, { the: 'Cổng kẹo que vào sân Giáng sinh.' })
    K.dat('lh-cay-thong-lon', -33, -30.6, 0, { bien: 'Sân Giáng sinh', nhan: 'Xem cây thông', the: 'Cây thông lớn của phố. ' + CHUA })
    K.dat('hop-qua', -30.4, -28.6, 0.4); K.dat('hop-qua', -35.8, -28.4, -0.5)
    K.dat('lh-xe-truot-qua', -45.2, -27.4, 0); K.dat('lh-tuan-loc', -41.2, -27.2, P2)
    K.dat('lh-lo-suoi-tat', -46.4, -31.6, 0)
    K.dat('nguoi-tuyet', -24.6, -27, 0.2)
    K.dat('lh-hop-qua-khong-lo', -20.4, -30.6, 0)
    K.dat('thong-noel', -18.6, -24.2, 0); K.dat('thong-noel', -47.6, -23.6, 0)
    for (const [x, m] of [[-50, 'cay-tuyet-thong-cao'], [-41, 'cay-tuyet-thong-thap'], [-27, 'cay-tuyet-thong-cao'], [-16.5, 'cay-tuyet-thong-thap']]) K.dat(m, x, -36, 0)
    K.nguoi('dip-noel', -38.2, -25, 0.3, { ten: 'Ông già Noel', loi: 'Hô hô hô! Xe trượt đỗ kia rồi, tuần lộc đang nghỉ chân.' })

    // ── 7. sân hoá trang (phải sân khấu) ──
    K.lat('rn-tham-la', 3, -5, 8, -4)
    K.dat('lh-mang-nhen-giay', 33, -31.6, 0, { bien: 'Sân hoá trang' })
    K.dat('lh-den-bi-ngo', 20, -24.6, 0.2); K.dat('lh-den-bi-ngo', 28.6, -27.4, -0.2); K.dat('lh-den-bi-ngo', 42, -24.8, 0.1)
    K.dat('lh-ma-vai', 24.4, -29.6, 0.3); K.dat('lh-ma-vai', 38, -28.6, -0.3)
    K.dat('lh-noi-keo', 33.4, -25.6, 0, { nhan: 'Xem nồi kẹo', the: 'Nồi kẹo của đêm hoá trang. ' + CHUA })
    K.dat('bu-nhin', 46.6, -30.6, -0.2)
    for (const [x, m] of [[18, 'cay-trui-la'], [26, 'cay-la-vang'], [40.5, 'cay-la-vang'], [49.5, 'cay-trui-la']]) K.dat(m, x, -36, 0)
    K.nguoi('dip-bi-ngo', 30.4, -23.4, 0.2, { ten: 'Bạn Bí Ngô', loi: 'Tớ hoá trang bí ngô từ chiều. Nồi kẹo kia là của cả phố đấy.' })
    K.nguoi('dip-ma', 39.6, -25.2, -0.4, { ten: 'Bạn Ma Trắng', loi: 'Hù! Đừng sợ, tớ chỉ trùm tấm vải thôi.' })

    // ── 8. hai bãi cỏ hai bên lối vào: rạp xiếc của hội chợ (trái), bãi ngồi ăn (phải); lối đá bước từ trục giữa rẽ sang ──
    K.lat('duong-da-buoc', -3, 5, -1, 5); K.lat('duong-da-buoc', 1, 5, 2, 5)
    K.dat('vc-xiec-leu-lon', -33, 30, 0, { bien: 'Rạp xiếc', the: 'Lều xiếc của hội chợ. ' + CHUA })
    K.dat('vc-xiec-quay-ve', -21.5, 31, 0, { nhan: 'Xem quầy vé', the: 'Quầy vé của rạp xiếc. ' + CHUA })
    K.dat('vc-xiec-xe-keo', -46.5, 30.4, 0, { the: 'Xe kéo của đoàn xiếc, đỗ sau lều. ' + CHUA })
    for (const [x, z] of [[19, 29.4], [27.4, 33], [35.6, 28.8]]) { K.dat('o-che-nang', x, z - 1.5, 0, { chan: false }); K.dat('ban-ghe-vuon', x, z, 0) }
    K.dat('xe-day-hang-rong', 12.6, 26.4, 0)
    K.dat('vn-ganh-hang-rong', 43.4, 32, 0, { nhan: 'Xem gánh hàng rong', the: 'Gánh hàng rong ghé hội. ' + CHUA })
    K.dat('vn-ban-nuoc-che', 49, 27.6, 0, { nhan: 'Ngồi bàn nước chè', the: 'Bàn nước chè, ngồi nghỉ chân sau khi đi hết phố. ' + CHUA })
    K.dat('thung-rac', 25, 26.2, 0)

    // ── 9. cây và hoa: không rải lên nền lát, dãy trên cùng, hàng ghế xem, lối vào và hai bãi cỏ vừa bày ──
    K.cam(-51, 51, 9, 15); K.cam(-51, 51, -11.5, -3); K.cam(-57, 57, -39, -21); K.cam(-13, 13, -15, -9); K.cam(-13, 13, 21, 39)
    K.cam(-52, -17, 23, 38.5); K.cam(9, 53, 24.5, 36); K.cam(-51, 51, 21, 23.8); K.cam(-51, 51, 3, 5.8)
    for (const x of [-11, -5, 5, 11]) K.dat('cay-phep-den-long', x, -36, 0)
    K.rac(['cay-anh-dao', 'cay-dao', 'cay-tan-tron', 'cay-hoa-sua', 'cay-phep-den-long'], 30, [-57, 57, -39, 39], { s: [0.9, 1.25], cach: 2 })
    K.rac(['cay-hoa-luong', 'cay-bui-hoa', 'cay-hoa-cuc', 'cay-hoa-tulip', 'cay-bui-tron'], 44, [-57, 57, -39, 39], { s: [0.8, 1.1], cach: 0.9 })

    // ── 10. trên trời: pháo hoa sau sân khấu, khinh khí cầu, diều ──
    K.dat('troi-chum-phao-hoa', -24, -56, 0, { y: 26, s: 3, chan: false }); K.dat('troi-chum-phao-hoa', 22, -62, 0, { y: 32, s: 3.4, chan: false })
    K.dat('troi-khinh-khi-cau', 52, -52, 0, { y: 22, s: 2.6, chan: false }); K.dat('troi-dieu-giay', -52, -48, 0, { y: 20, s: 2.4, chan: false })
  },
}
