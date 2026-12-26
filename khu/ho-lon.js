// HỒ LỚN — khu chung của Làng BK. File của phiên lang-nhan-vat. Luật đặt món: khu/CACH-DAT.md. Xem: http://localhost:<cổng>/?khu=ho-lon&nhe=0
// Bố cục: cổng về phố ở mép dưới → đường dạo ven hồ (một vòng quanh hồ) → hồ 13 × 8 ô ở giữa khu.
//   bờ dưới (gần máy quay): bến thuyền, cầu ngói sang đảo, cầu gỗ câu cá, chòi câu; trên bờ có quầy cho mượn cần, bảng cá, chòi cứu hộ.
//   giữa hồ: đảo nhỏ có tháp, liễu, ghế đá · bờ trái: nhà sàn trên mặt nước · bờ phải: đài quan sát · mặt hồ: thuyền, vịt, thiên nga, sen, súng.
// CẦN THÊM Ở MÁY DỰNG: `loiDi` của món chưa mang độ cao (cầu ngói mặt cầu cao 1,5; cầu gỗ, bến thuyền mặt ván cao 0,42; sàn chòi câu cao 0,58)
//   nên khu này tự khai K.san + K.doc cho em bước lên ván, lên cầu (hàm `van` ở dưới).
// Chưa có cách chơi (D11 chưa duyệt): mọi điểm bấm chỉ mở thẻ chữ.
export const KHU = {
  ma: 'ho-lon', ten: 'Hồ lớn', phu: 'bến thuyền, chòi câu, đảo nhỏ giữa hồ',
  kho: ['cong-trinh', 'viet-nam', 'bien', 'xe', 'thu', 'cay', 'trang-tri'],
  o: [-9, -7, 9, 7],                 // 19 × 15 ô = 114 × 90
  troi: 'troi-sang-som',
  nen: ['dat-co', 'dat-co', 'dat-co-hoa'],
  mauNgoai: '#a8dd8c',
  vao: { x: 0, z: 36.5, huong: Math.PI },
  dung(K) {
    const CHUA = 'Bản thử: chỗ này mới có hình, chưa có cách chơi.'
    const P2 = Math.PI / 2
    // mặt ván của cầu, bến, chòi: sàn cao y trên các hộp [x0, x1, z0, z1], kèm một dốc ngắn ở đầu nối với bờ dưới (phía +z)
    const van = (y, hop, doc) => { for (const [x0, x1, z0, z1] of hop) K.san(x0, x1, z0, z1, y); if (doc) K.doc(doc[0], doc[1], doc[2], doc[3], 0, y, 'X') }

    // ── 1. cổng về phố lớp, đường dạo một vòng quanh hồ ──
    K.dat('cong-vung-khac', 0, 42, Math.PI, { diem: false })
    K.cong(0, 39.4, 'pho')
    K.duong([[0, 8], [0, 3]])
    K.duong([[-8, 4], [8, 4], [8, -6], [-8, -6], [-8, 4]])

    // ── 2. hồ và đảo: hồ từ ô (−6, −5) tới (6, 2); đảo là vòng bờ cỏ (−2, −3) → (2, 0), giữa là đất ──
    K.ho(-6, -5, 6, 2, { bo: 'co', sen: 0.2 })
    K.lat('dat-co', -1, -2, 1, -1)
    for (const i of [-1, 0, 1]) { K.o('nuoc-bo-co', i, -3, 2); K.o('nuoc-bo-co', i, 0, 0) }
    for (const j of [-2, -1]) { K.o('nuoc-bo-co', -2, j, 3); K.o('nuoc-bo-co', 2, j, 1) }
    K.o('nuoc-goc-loi-co', -2, -3, 2); K.o('nuoc-goc-loi-co', 2, -3, 1); K.o('nuoc-goc-loi-co', 2, 0, 0); K.o('nuoc-goc-loi-co', -2, 0, 3)

    // ── 3. cầu ngói sang đảo: chạy dọc, nhịp giữa cao 1,5, hai đầu dốc ──
    K.dat('vn-cau-ngoi', 0, 6, P2)
    K.doc(-1.3, 1.3, 9.2, 12.2, 0, 1.5, 'X'); K.san(-1.3, 1.3, 2.8, 9.2, 1.5); K.doc(-1.3, 1.3, -0.2, 2.8, 0, 1.5, 'D')

    // ── 4. đảo nhỏ: tháp giữa hồ, liễu, đèn đá, ghế, rùa ──
    K.dat('vn-thap-giua-ho', 0, -10.5, 0, { bien: 'Đảo tháp', the: 'Tháp nhỏ trên đảo giữa hồ. Đi qua cầu ngói là tới.' })
    for (const [x, z] of [[-10, -15.5], [10, -15.5], [-10.4, -2.6], [10.4, -2.6]]) K.dat('cay-lieu', x, z, 0, { s: 1.15 })
    for (const s of [-1, 1]) K.dat('den-long-san', s * 2.8, -1.6, 0)
    K.dat('ghe-da', -6.2, -3, 0); K.dat('ghe-da', 6.2, -3, 0)
    K.dat('thu-rua', 5.6, -6.4, 0.7, { s: 1.4 }); K.dat('thu-rua-tai-do', -5.4, -5.8, -0.9, { s: 1.3 })
    K.nguoi('lon-lam-vuon', 4, -3.8, -0.4, { ten: 'Bác trông đảo', loi: 'Tháp này đứng giữa hồ lâu lắm rồi. Sáng nào bác cũng qua cầu sang tưới cây.' })
    K.nguoi('nghe-ngu-dan', 10.8, -9, P2, { ten: 'Chú ngư dân', loi: 'Ngồi ở mép đảo này yên nhất hồ. Cá có cắn hay không thì cũng mát.' })

    // ── 5. bờ dưới: bến thuyền, cầu gỗ câu cá, chòi câu (đều nhô từ bờ ra hồ) ──
    K.dat('ho-cau-ben-thuyen', -18, 8, 0, { bien: 'Bến thuyền', the: 'Bến thuyền nhỏ của hồ. ' + CHUA })
    van(0.42, [[-19.2, -16.8, 7, 12], [-21.8, -16.8, 4.6, 7]], [-19.2, -16.8, 12, 12.7])
    K.dat('ho-cau-cau-go', 12, 6.6, 0, { bien: 'Cầu câu', the: 'Cầu gỗ ra hồ, chỗ ngồi câu. ' + CHUA })
    van(0.42, [[10.7, 13.3, 4, 11.6], [9.6, 14.4, 1.6, 4]], [10.7, 13.3, 11.6, 12.4])
    K.dat('ho-cau-choi-cau', 30, 8.4, 0, { bien: 'Chòi câu', the: 'Chòi câu có mái, ngồi câu không sợ nắng. ' + CHUA })
    van(0.58, [[28.1, 31.9, 6.5, 10.65]], [29.25, 30.75, 10.65, 12.4])
    // lối đá bước từ đường dạo ra từng đầu cầu
    for (const i of [-3, 2, 5]) K.o('duong-da-buoc', i, 3, 1)

    // trên bờ: quầy cho mượn cần, bảng cá, chòi cứu hộ, thuyền úp, giá phơi lưới
    K.dat('ho-cau-quay-can', 21, 17.6, 0, { the: 'Quầy cho mượn cần câu. ' + CHUA })
    K.dat('ho-cau-bang-ca-to', 6.6, 17.2, 0, { nhan: 'Xem bảng cá', the: 'Bảng treo hình các loài cá của hồ. ' + CHUA })
    K.dat('bien-choi-cuu-ho', -11.4, 16.6, 0)
    K.dat('bien-phao-bong', -24.6, 16.2, 0.3); K.dat('bien-thuyen-up', -30, 16.4, 0.2)
    K.dat('bien-gia-phoi-luoi', 38, 16.6, 0)
    K.nguoi('nghe-thuy-thu', -14.4, 14.2, 0.3, { ten: 'Chú thuỷ thủ', loi: 'Thuyền chèo, thuyền đạp đều buộc ở bến. Hôm nào hồ lặng gió chú cho thuyền ra.' })
    K.nguoi('dip-ao-phao', -22.6, 14.4, -0.3, { ten: 'Bạn áo phao', loi: 'Tớ mặc áo phao sẵn rồi, chỉ chờ thuyền thôi.' })
    K.nguoi('lon-cau-ca', 12.5, 2.9, Math.PI, { ten: 'Ông câu cá', y: 0.42, loi: 'Suỵt, khẽ thôi cháu. Cá hồ này tinh lắm.' })
    K.nguoi('nu-nang-dong', 16.2, 13.3, 0.2, { ten: 'Bạn tập câu', cam: 'can', loi: 'Tớ mới mượn được cần ở quầy kia. Ông bảo phải ngồi thật yên.' })

    // ── 6. bờ trái: nhà sàn trên mặt nước, ghế nhìn ra hồ · bờ phải: đài quan sát ──
    K.dat('bien-nha-san', -31.9, -14, -P2, { bien: 'Nhà sàn', the: 'Nhà sàn trên mặt nước, chỗ nghỉ chân ngắm hồ. ' + CHUA })
    for (const z of [-24, -4, 6]) K.dat('ghe-da', -41, z, P2)
    K.nguoi('nghe-hoa-si', -38.6, 1, P2, { ten: 'Cô hoạ sĩ', loi: 'Cô đang vẽ cái tháp giữa hồ. Sáng sớm mặt nước phẳng như gương.' })
    const dai = K.dat('dai-quan-sat', 41.4, -24, 0, { the: 'Đài quan sát, đứng trên này nhìn được cả hồ. ' + CHUA })
    for (const p of dai.cho('choDung').slice(0, 1)) K.nguoi('pl-tham-hiem', p.x, p.z, -2.3, { ten: 'Bạn ngắm hồ', y: p.y, chan: false })
    for (const z of [-10, 0]) K.dat('ghe-da', 41, z, -P2)
    K.dat('thu-co-trang', 37.4, -14, -P2, { chan: false, s: 1.5 }); K.dat('thu-co-trang', 37.8, -16.4, -2, { chan: false, s: 1.4 }); K.dat('thu-diec', -37.2, -29, 0.8, { chan: false, s: 1.5 })

    // ── 7. bờ trên: hàng liễu rủ sát mép nước ──
    for (const x of [-33, -22, -11, 0, 11, 22, 33]) K.dat('cay-lieu', x, -31.4, 0, { s: 1.2 })

    // ── 8. mặt hồ: thuyền, bè, vịt, thiên nga, sen, súng, cá (không cản, không có điểm bấm) ──
    const NOI = { chan: false, diem: false }
    K.dat('xe-thuyen-cheo', -26.5, 5, 0.5, NOI); K.dat('xe-thuyen-dap', -22, -4, 1.1, NOI); K.dat('xe-phao-vit', -9, 6.6, -0.6, NOI)
    K.dat('xe-be-go', 22, -15, -0.5, NOI); K.dat('vn-thuyen-nan', 20, -24.6, 0.15, NOI); K.dat('vn-thuyen-thung', 21.6, -3.4, 0, NOI)
    for (const [m, x, z, r] of [['thu-thien-nga', -18, -23, 1.2], ['thu-thien-nga', -15.4, -24.4, 1.7], ['thu-vit', 7, -24, -1], ['thu-vit', 8.8, -23, -1.3], ['thu-vit-con', 10, -24.2, -1.1],
      ['thu-vit-troi', -6, 5, 0.6], ['thu-vit-troi', 26, 1, -2], ['thu-ngong', 31, -20, -2.4]]) K.dat(m, x, z, r, { ...NOI, y: -0.14, s: 1.3 })
    for (const [x, z] of [[-30, -22], [-27.6, -23.6], [-31.4, -25.6], [28, -9], [30.4, -10.4], [26, -27], [-29, 9.6], [33, 3.6], [16, -9.6], [-16, -11], [-4.6, -26.6]]) K.dat('cay-hoa-sen', x, z, K.R() * 6, { ...NOI, s: 1.2 })
    for (const [x, z] of [[-33, -8], [-24, 9], [5, 7.6], [18, 8.6], [34, -22], [-12, -27], [13, -27.6], [24, 7.4]]) K.dat('cay-hoa-sung', x, z, K.R() * 6, NOI)
    for (const [m, x, z, r] of [['ca-chep', 8, 2.6, 0.9], ['ca-koi', 15.6, 0.4, -0.7], ['ca-vang', -13.6, 3, 2.2], ['ca-koi', -4.4, 9.4, 1.6], ['ca-chep', 26.4, 5.6, -2]]) K.dat(m, x, z, r, { ...NOI, y: -0.1, s: 1.5 })

    // ── 9. lối vào và bãi cỏ dưới đường dạo: biển tên khu, bác bảo vệ, bàn nước chè, ghế, xích đu ──
    K.bien(-9.4, 4.4, 31, 3.6, 'Hồ lớn', 'bến thuyền, chòi câu, đảo giữa hồ', 'vang')
    for (const s of [-1, 1]) { K.dat('bon-hoa', s * 7.4, 41.4, 0); K.dat('den-duong', s * 4.4, 29.4, 0) }
    K.nguoi('lon-bao-ve', 5.4, 33.6, -0.5, { ten: 'Bác bảo vệ', loi: 'Hồ rộng, cháu cứ đi một vòng đường dạo. Muốn sang đảo thì qua cầu ngói ở giữa.' })
    K.dat('vn-ban-nuoc-che', 16, 31.4, 0, { the: 'Bàn nước chè, ngồi nghỉ chân nhìn ra hồ. ' + CHUA })
    K.nguoi('lon-ban-nuoc', 13.2, 31, 0.3, { ten: 'Bà bán nước', loi: 'Đi một vòng hồ mỏi chân thì vào đây ngồi, cháu ạ.' })
    K.dat('xich-du-san', -20, 31.6, 0); K.dat('ban-ghe-vuon', 27, 32, 0); K.dat('bang-tin', -30, 29.6, 0)
    K.dat('o-che-nang', -40, 31, 0, { chan: false }); K.dat('ban-ghe-vuon', -40, 32.6, 0); K.dat('xe-dap-gio', -34.4, 30.6, 0.5); K.dat('xe-dap-mini', -33, 31, 0.3); K.dat('thung-rac', 34, 29.4, 0)
    for (const x of [-36, -22, -8, 8, 22, 36]) K.dat('den-duong', x, 28.2, 0)
    for (const x of [-29, -15, 15, 29]) K.dat('ghe-da', x, 28.6, Math.PI)

    // ── 10. cây, lau, hoa: lau sát mép nước, cây to ở vành ngoài và bãi cỏ dưới ──
    K.cam(-36, 36, 12, 21); K.cam(-13, 13, 21, 45); K.cam(-44, -28, 28, 35); K.cam(10, 31, 28, 35); K.cam(-12, 12, -18, 0); K.cam(-45, -36, -30, 12); K.cam(36, 45, -30, 12)
    for (const [x, z] of [[-35, 13.2], [-33.6, 13.6], [-27, 13.4], [-7, 13.4], [-5.6, 13.8], [4.4, 13.4], [17.6, 13.2], [24, 13.6], [35, 13.4], [36.6, 8], [36.8, -4], [36.6, -18], [-36.6, 10], [-36.8, -2], [-36.6, -24],
      [-11, -8], [11.2, -13], [-8, -17.2], [7, -17]]) K.dat('cay-lau-ven-ho', x, z, K.R() * 6, { chan: false, s: K.giua(1, 1.35) })
    K.rac(['cay-tre', 'cay-tan-tron', 'cay-lieu', 'cay-tan-tron'], 22, [-57, 57, -45, -39.5], { s: [1, 1.3], cach: 3 })
    K.rac(['cay-tan-tron', 'cay-lieu', 'cay-hoa-sua', 'cay-tre'], 16, [-57, 57, 28, 45], { s: [0.95, 1.25], cach: 3.4 })
    K.rac(['cay-tan-tron', 'cay-tre'], 10, [-57, -52, -39, 27], { s: [1, 1.25], cach: 3 }); K.rac(['cay-tan-tron', 'cay-tre'], 10, [52, 57, -39, 27], { s: [1, 1.25], cach: 3 })
    K.rac(['cay-hoa-luong', 'cay-bui-hoa', 'cay-hoa-cuc', 'cay-co-lau', 'cay-bui-tron', 'cay-da-nho'], 46, [-57, 57, -45, 45], { s: [0.8, 1.1], cach: 0.9 })

    // ── 11. trên trời: mây, một cánh diều ──
    K.dat('troi-may-bong', -26, -60, 0, { y: 26, s: 3, chan: false }); K.dat('troi-may-dai', 24, -64, 0, { y: 30, s: 3.2, chan: false })
    K.dat('troi-dieu-giay', 46, -50, 0, { y: 20, s: 2.4, chan: false })
  },
}
