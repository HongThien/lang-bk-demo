// KHU CHỢ VÀ PHỐ ẨM THỰC — Làng BK. File của phiên lang-noi-that. Chỉ ĐẶT món của kho theo mã gốc (luật: khu/CACH-DAT.md).
// Xem: http://localhost:<cổng>/?khu=cho&nhe=0 · Kiểm: node lang-bk-pho-lop/khu/kiem.mjs cho
//
// Bố cục (một ô = 6; khu 19 × 13 ô; +z là mép dưới, phía máy quay):
//   · Cổng về phố lớp ở giữa mép dưới. Đường chính đi thẳng lên, gặp PHỐ ẨM THỰC chạy ngang ở phía trên: dãy bảy tiệm quay mặt xuống.
//   · Giữa khu, bên TRÁI đường chính là CHỢ RAU QUẢ: ba dãy sạp, hàng bày trên mặt sạp. Bên PHẢI là SÂN ĂN ngoài trời: dãy hàng nấu ở trên, bàn ghế có món ăn ở dưới.
//   · Góc dưới trái: chợ quê mái lá, bàn nước chè, cây đa giếng nước. Góc dưới phải: hàng quà vặt và hàng cây cảnh.
// Món ăn của do-an.js cỡ một cái đĩa (rộng khoảng 0,5): bày lên bàn, lên sạp thì phóng 1,5 đến 2 lần, nâng `y` bằng mặt bàn, `chan: false`.
// Chưa có cách chơi (D11 chưa duyệt): mọi điểm bấm chỉ mở thẻ chữ.
//
// CẦN THÊM Ở MÁY DỰNG: tiệm của kho/cua-hang.js khai điểm bấm bằng MÃ LOẠI (`nhan: 'vao' | 'quay' | 'ngoi'`), máy dựng lấy thẳng mã đó làm chữ trên nút
//   ⇒ nút hiện "vao", "quay", "ngoi". File này phải tắt điểm của tiệm (`diem: false`) rồi tự đặt lại từng điểm bằng K.diem (hàm `tiem` bên dưới).
//   Cần một trong hai: máy dựng tự đổi ba mã loại ra chữ, hoặc `tuy.nhan` / `tuy.the` nhận hàm (d) => chữ để khu đặt chữ riêng cho từng điểm của một món.
// CẦN THÊM Ở KHO (không phải file của phiên này, chỉ ghi lại): kho chưa có sạp trống mặt phẳng (quầy không bày sẵn hàng) và chưa có bàn ăn ngoài trời bốn ghế;
//   khu này dùng `quay-hang` của trang-tri.js (đã có hai thùng hàng) và `ban-an` + `ghe-an` của noi-that.js thu nhỏ 0,85.
export const KHU = {
  ma: 'cho', ten: 'Chợ và phố ẩm thực', phu: 'hàng ăn, sạp rau quả, quán nước',
  kho: ['cua-hang', 'do-an', 'trang-tri', 'xe', 'viet-nam', 'cay', 'nong-trai', 'noi-that', 'cong-trinh', 'vui-choi', 'bien'],
  o: [-9, -6, 9, 6],                      // 19 × 13 ô = 114 × 78
  troi: 'troi-trua',
  nen: ['dat-co', 'dat-co', 'dat-co-hoa'],
  vao: { x: 0, z: 30.5, huong: Math.PI },
  dung(K) {
    const PI = Math.PI
    const CHUA = 'Bản thử: chỗ này mới có hình, chưa có cách chơi.'
    const the = (tieuDe, noiDung) => ({ tieuDe, noiDung: noiDung + ' ' + CHUA })
    // bày món lên mặt một món đã đặt tại (x, z) xoay ry: ds = [[mã, dx, dz, xoay thêm]…] theo toạ độ của món đó; y = độ cao mặt bàn / mặt sạp
    const bay = (x, z, ry, y, ds, s = 2) => {
      const c = Math.cos(ry), n = Math.sin(ry)
      for (const [ma, dx, dz, r = 0] of ds) K.dat(ma, x + dx * c + dz * n, z - dx * n + dz * c, ry + r, { y, s, chan: false, diem: false })
    }
    // một sạp mái bạt, hai món bày trên hai thùng hàng của sạp (mặt thùng cao 1,16), đặt lệch ra mép trước để mái bạt không che; có `ten` thì sạp có điểm bấm
    const sap = (x, z, mon1, mon2, ten, moTa) => {
      K.dat('quay-hang', x, z, 0, ten ? { nhan: 'Xem ' + ten.toLowerCase(), lam: the(ten, moTa) } : {})
      bay(x, z, 0, 1.16, [[mon1, -0.72, 0.36], [mon2, 0.02, 0.36]], 1.6)
    }
    // một đống hàng bày dưới đất cạnh sạp
    const dong = (ma, ds, s = 2.4) => { for (const [x, z, r = 0] of ds) K.dat(ma, x, z, r, { s, chan: false, diem: false }) }
    // bàn ăn bốn ghế (đồ của noi-that.js thu nhỏ 0,85: mặt bàn cao 0,95), hai món ở hai đầu bàn
    const banAn = (x, z, mon1, mon2, mau) => {
      const S = 0.85
      K.dat('ban-an', x, z, 0, { s: S, mau })
      for (const dx of [-0.72, 0.72]) { K.dat('ghe-an', x + dx, z - 1.18, 0, { s: S, mau }); K.dat('ghe-an', x + dx, z + 1.18, PI, { s: S, mau }) }
      bay(x, z, 0, 0.955, [[mon1, -0.88, 0], [mon2, 0.88, 0]], 1.7)
    }
    // bàn tròn hai ghế, một món giữa bàn (mặt bàn cao 0,835)
    const banTron = (x, z, mon, ry = 0) => { K.dat('ban-ghe-vuon', x, z, ry); bay(x, z, ry, 0.835, [[mon, 0, 0]], 1.7) }

    // ── 1. cổng về phố lớp, biển tên khu ──
    K.dat('cong-vung-khac', 0, 36, PI, { diem: false })
    K.cong(0, 33.4, 'pho')
    K.nguoi('lon-bao-ve', 4.8, 32.2, -0.5, { ten: 'Chú bảo vệ', loi: 'Cổng này về phố lớp của cháu. Đi thẳng là tới phố ẩm thực; chợ rau quả bên tay trái, sân ăn bên tay phải.' })
    K.bien(-6.4, 4.4, 27.2, 4.2, 'Chợ và phố ẩm thực', 'hàng ăn, sạp rau quả, quán nước', 'vang')

    // ── 2. đường và nền ──
    K.duong([[0, 7], [0, -3]])                    // đường chính từ cổng lên phố ẩm thực (chạy ra mép dưới ⇒ không bị bịt đầu)
    K.duong([[-10, -3], [10, -3]])                // phố ẩm thực
    K.duong([[-7, 2], [7, 2]]); K.duong([[-7, 2], [-7, -3]]); K.duong([[7, 2], [7, -3]]) // vòng quanh chợ và sân ăn
    K.lat('dat-via-he', -8, -5, 8, -4)            // hè trước dãy tiệm
    K.lat('dat-hoi-cho', -6, -2, -1, 1)           // nền chợ rau quả
    K.lat((i, j) => ((i + j) % 2 ? 'dat-gach' : 'dat-quang-truong'), 1, -2, 6, 1) // nền sân ăn
    K.lat('dat-gach', -2, 3, 2, 6)                // sân trước cổng
    K.lat('dat-san-dat', -7, 3, -4, 5)            // sân đất chợ quê
    K.lat('dat-hoi-cho', 3, 3, 5, 4)              // góc quà vặt
    K.lat('dat-soi', 6, 3, 8, 5)                  // bãi sỏi hàng cây cảnh
    K.cam(-51, 51, -33.5, -21); K.cam(-39.5, -2.5, -15.5, 9.5); K.cam(2.5, 39.5, -15.5, 9.5)
    K.cam(-15.5, 15.5, 14.5, 39); K.cam(-45.5, -15.5, 14.5, 39); K.cam(15.5, 54, 14.5, 34)

    // ── 3. PHỐ ẨM THỰC: bảy tiệm ở mép trên, mặt quay xuống ──
    const ZT = -28
    const tiem = (ma, x, ten, moTa, bac) => {
      K.dat(ma, x, ZT, 0, { diem: false, bien: ten, bac })
      const t = ten.toLowerCase()
      for (const d of K.mon(ma)?.diem || []) {
        const [nhan, chu] = d.nhan === 'vao' ? ['Vào ' + t, moTa] : d.nhan === 'quay' ? ['Mua ở ' + t, 'Quầy bán mang về của ' + t + '.'] : ['Ngồi trước ' + t, 'Bàn ghế ngoài hiên của ' + t + '.']
        K.diem(x + d.x, ZT + d.z, nhan, the(ten, chu), 2.2)
      }
    }
    tiem('ch-quan-pho', -42, 'Quán phở', 'Quán phở đầu phố: nồi nước dùng to đặt ngay trước cửa.')
    tiem('ch-tiem-banh', -30.5, 'Tiệm bánh', 'Tiệm bánh có tủ kính bày bánh mì và bánh ngọt.')
    tiem('ch-tra-sua', -19, 'Quán trà sữa', 'Quán trà sữa có cốc trà sữa lớn trên nóc.')
    tiem('ch-cho', 0, 'Nhà chợ', 'Nhà chợ lớn nằm cuối đường chính, hai bên cửa có quầy bán ra ngoài.', 'vang')
    tiem('ch-tiem-kem', 14.5, 'Tiệm kem', 'Tiệm kem có cây kem ốc quế lớn trên nóc.')
    tiem('ch-quan-nuoc', 25.5, 'Quán nước vỉa hè', 'Quán nước vỉa hè: ghế thấp, ô che, cốc nước bày trên bàn.')
    tiem('ch-tiem-hoa', 39, 'Tiệm hoa', 'Tiệm hoa bày xô hoa ra tận hè.')
    for (const x of [-10, 8.2, 31.8]) K.dat('cay-bang', x, -28.5, 0, { s: 1.1 })
    for (const x of [-36.3, -24.8, -9.4, 8.6, 20, 31.8, 46]) K.dat('den-duong', x, -22, 0)
    K.dat('bon-hoa', -11.5, -23.6, 0); K.dat('bon-hoa', 10.4, -23.6, 0); K.dat('thung-rac', 33.6, -23.2, 0); K.dat('hom-thu', -47.5, -23, 0)
    K.dat('tram-xe', 50.5, -24.5, 0); K.dat('bien-ten-pho', -5.2, -14.2, 0)

    // ── 4. CHỢ RAU QUẢ (bên trái đường chính): ba dãy sạp quay mặt xuống, lối đi trước mỗi dãy ──
    // dãy trên: trái cây
    sap(-35.5, -11, 'an-cam', 'an-tao', 'Sạp cam táo', 'Cam và táo xếp đầy hai thùng.')
    const nongSan = K.dat('nt-sap-nong-san', -28.3, -11.4, 0, { the: 'Sạp nông sản: cà rốt, cà chua, bắp cải vừa hái ở nông trại. ' + CHUA })
    K.dat('an-ghep-quay-rau-qua', -20.6, -11, 0, { nhan: 'Xem quầy rau quả', lam: the('Quầy rau quả', 'Quầy bày đủ loại rau, củ và trái cây.') })
    sap(-14.8, -11, 'an-dua-hau', 'an-xoai')
    sap(-9.3, -11, 'an-nho', 'an-thanh-long', 'Sạp trái cây', 'Nho, thanh long và nhiều trái cây khác.')
    dong('an-dua-hau', [[-12.1, -9.4, 0.4], [-11.6, -8.5, 1.3]], 2.6); dong('an-bi-ngo', [[-17.7, -9.5], [-17.1, -8.6, 0.8]], 2.6)
    // dãy giữa: rau củ
    K.dat('cho-phien-cap-1', -31, -3.4, 0, { the: 'Sạp và chiếu hàng của chợ phiên. ' + CHUA })
    sap(-20.4, -3, 'an-bap-cai', 'an-ca-rot', 'Sạp rau củ', 'Bắp cải, cà rốt và rau củ trong ngày.')
    sap(-14.9, -3, 'an-ca-chua', 'an-ot')
    sap(-9.4, -3, 'an-ngo', 'an-khoai-tay', 'Sạp ngô khoai', 'Ngô và khoai tây chất thành đống.')
    dong('an-bap-cai', [[-23.4, -1.6], [-22.9, -0.7, 0.9]]); dong('an-khoai-tay', [[-6.5, -1.7, 0.3], [-6.1, -0.8, 1.2]])
    // dãy dưới: cá tôm, trứng, đồ khô, nón lá, gánh hàng rong
    sap(-35.5, 5, 'an-trung', 'an-gio-nam', 'Sạp trứng và nấm', 'Rổ trứng và giỏ nấm.')
    sap(-30, 5, 'an-ca-tuoi', 'an-tom', 'Sạp cá tôm', 'Cá và tôm tươi.')
    K.dat('vn-sao-phoi-non', -23.4, 5, 0, { the: 'Sào treo nón lá. ' + CHUA })
    K.dat('vn-ganh-hang-rong', -16.8, 5, 0, { the: 'Gánh hàng rong nghỉ chân trong chợ. ' + CHUA })
    sap(-10.4, 5, 'an-mat-ong', 'an-pho-mai', 'Sạp mật ong', 'Hũ mật ong và phô mai.')
    dong('an-bao-gao', [[-6.6, 6.2], [-5.8, 5.2, 0.5]], 2.2); dong('an-bao-bot', [[-6.9, 4.1, -0.4]], 2.2)
    for (const [x, z] of [[-37.8, -14.2], [-4.2, -14.2], [-37.8, 8.2], [-4.2, 8.2]]) K.dat('den-duong', x, z, 0)
    for (const x of [-30, -20, -10]) K.dat('day-den-long', x, -14.4, 0, { chan: false })
    K.dat('thung-rac', -4.4, 0.6, -PI / 2); K.dat('voi-nuoc', -37.6, -7.2, PI / 2)
    const pBan = nongSan ? nongSan.x - 1.1 : -29.4
    K.nguoi('lon-ban-hang', pBan, -12.3, 0, { ten: 'Cô bán rau', loi: 'Rau củ ở sạp cô lấy từ nông trại về. Cháu cứ đi một vòng: trên là trái cây, giữa là rau củ, dưới là cá tôm và đồ khô.' })
    K.nguoi('nghe-ngu-dan', -32.75, 5.5, 0.2, { ten: 'Chú bán cá', loi: 'Cá tôm chú mang từ bến lên từ sáng sớm đấy.', cam: null })

    // ── 5. SÂN ĂN ngoài trời (bên phải đường chính): dãy hàng nấu ở trên, bàn ghế ở dưới ──
    K.dat('xe-day-do-an', 7.6, -12, 0, { nhan: 'Xem xe đẩy đồ ăn', lam: the('Xe đẩy đồ ăn', 'Xe đẩy mang trà bánh ra các bàn.') })
    K.dat('trang-tri:lo-nuong', 12, -12, 0)
    sap(16.6, -12, 'an-ngo-nuong', 'an-khoai-nuong', 'Hàng ngô khoai nướng', 'Ngô nướng và khoai nướng nóng hổi.')
    sap(22.1, -12, 'an-banh-mi', 'an-banh-bao', 'Hàng bánh mì', 'Bánh mì và bánh bao.')
    sap(27.6, -12, 'an-che-ba-mau', 'an-banh-troi', 'Hàng chè', 'Chè ba màu và bánh trôi.')
    sap(33.1, -12, 'an-nem-ran', 'an-goi-cuon', 'Hàng nem cuốn', 'Nem rán và gỏi cuốn.')
    K.nguoi('nghe-dau-bep', 13.8, -13.3, 0.2, { ten: 'Chú đầu bếp', loi: 'Món nào ở sân ăn cũng nấu ngay tại dãy hàng này. Cháu tìm bàn trống mà ngồi nhé.' })
    banAn(9.6, -4.6, 'an-pho', 'an-bun-cha', '#e2504a'); banAn(17.8, -4.6, 'an-com-tam', 'an-banh-xeo', '#4f8fc0')
    banAn(9.6, 3.6, 'an-banh-cuon', 'an-xoi-gac', '#4fa35a'); banAn(17.8, 3.6, 'an-chao', 'an-banh-chung', '#ff9a3c')
    K.diem(13.7, -0.5, 'Ngồi ăn ở sân', the('Sân ăn ngoài trời', 'Bốn bàn ăn lớn: phở, bún chả, cơm tấm, bánh xèo, bánh cuốn, xôi gấc, cháo, bánh chưng.'), 2.6)
    banTron(26.2, -5.2, 'an-tra-da'); banTron(33.2, -5.2, 'an-nuoc-cam'); banTron(26.2, 0.4, 'an-sinh-to'); banTron(33.2, 0.4, 'an-ca-cao-nong')
    K.dat('o-che-nang', 26.2, 5.8, 0); K.dat('o-che-nang', 33.2, 5.8, 0)
    K.diem(29.7, -2.4, 'Ngồi uống nước', the('Bàn nước ngoài trời', 'Bàn tròn hai ghế: trà đá, nước cam, sinh tố, ca cao nóng.'), 2.6)
    for (const [x, z] of [[4.2, -14.2], [37.8, -14.2], [4.2, 8.2], [37.8, 8.2], [24.85, -9]]) K.dat('den-duong', x, z, 0)
    K.dat('thung-rac', 22, 8.3, PI); K.dat('voi-nuoc', 37.4, 3, -PI / 2)

    // ── 6. sân trước cổng: xe nước mía, xe kem, xe hàng rong, máy bán nước ──
    K.dat('quay-nuoc-mia', -9.6, 19.4, 0, { nhan: 'Mua nước mía', lam: the('Xe nước mía', 'Xe nước mía ép tại chỗ.') })
    K.dat('xe-kem', 9.8, 19.6, PI / 2)
    K.diem(9.8, 22, 'Mua kem', the('Xe kem', 'Xe kem có ô che, đỗ ngay lối vào chợ.'), 2.2)
    K.nguoi('nam-mua-he', 12.6, 22.6, -0.9, { ten: 'Minh', loi: 'Tớ vừa mua kem ở xe này. Trong chợ còn nhiều hàng lắm, cậu đi xem đi!' })
    K.dat('xe-day-hang-rong', -10.4, 26.6, PI / 2)
    K.diem(-8.2, 26.6, 'Xem xe hàng rong', the('Xe đẩy hàng rong', 'Xe đẩy bán quà vặt đi quanh chợ.'), 2.2)
    K.dat('may-ban-nuoc', 13.8, 27.6, -PI / 2, { nhan: 'Xem máy bán nước', lam: the('Máy bán nước', 'Máy bán nước tự động.') })
    K.dat('ghe-da', -10, 32, PI); K.dat('ghe-da', 10.6, 32.4, PI); K.dat('bien-chi-duong', 4.6, 25.4, 0)
    for (const [x, z] of [[-4.3, 16.4], [4.3, 16.4], [-13.8, 31], [13.8, 22.4]]) K.dat('den-duong', x, z, 0)
    K.dat('gia-xe-dap', 10.4, 36.6, 0); K.dat('xe-dap', 9.6, 36.7, 0, { chan: false }); K.dat('xe-dap-gio', 11.2, 36.7, 0, { chan: false })
    K.dat('bon-hoa', -8.6, 36.6, 0); K.dat('bon-hoa', -4.6, 21.6, PI / 2); K.dat('bon-hoa', 4.6, 29.4, PI / 2)

    // ── 7. góc dưới trái: chợ quê ──
    K.dat('vn-cho-que', -32, 25.4, 0, { bien: 'Chợ quê', the: 'Chợ quê mái lá: mẹt rau quả, hàng gốm, hàng quà. ' + CHUA })
    K.dat('vn-ban-nuoc-che', -20.6, 19.8, 0, { the: 'Chõng tre bày ấm tích và chén nước chè. ' + CHUA })
    K.nguoi('lon-ban-nuoc', -20.6, 18.5, 0.15, { ten: 'Bà bán nước', loi: 'Đi chợ mỏi chân thì ngồi xuống đây uống chén nước chè đã cháu.' })
    K.dat('vn-chum-vai', -22, 30, 0, { the: 'Chum và vại hứng nước mưa. ' + CHUA })
    K.dat('vn-coi-gia-gao', -40.6, 17.6, 0, { the: 'Cối giã gạo đạp bằng chân. ' + CHUA })
    K.dat('vn-cay-da-gieng', -50, 24, 0, { the: 'Cây đa và giếng nước đầu chợ. ' + CHUA })
    K.nguoi('nghe-nong-dan', -26.4, 32.4, 0.3, { ten: 'Bác nông dân', loi: 'Bác mang rau quả vườn nhà ra chợ quê bán. Chợ quê họp dưới mái lá kia kìa.' })
    for (const x of [-50.4, -43.4]) K.dat('vn-luy-tre', x, 36.6, 0)
    K.dat('cay-chuoi', -54, 31, 0.4); K.dat('cay-tre', -54, 15.5, 0)

    // ── 8. góc dưới phải: quà vặt và hàng cây cảnh ──
    K.dat('bien-quan-nuoc-dua', 20, 19.2, 0, { nhan: 'Mua nước dừa', lam: the('Quán nước dừa', 'Quán nước dừa mái lá.') })
    K.dat('vc-quay-keo-bong', 27.6, 19.4, 0, { the: 'Quầy kẹo bông. ' + CHUA })
    banTron(19.6, 25.4, 'an-kem-oc-que'); banTron(27, 25.4, 'an-keo-bong')
    K.nguoi('nu-di-choi', 23.4, 23.2, 0.5, { ten: 'Lan', loi: 'Tớ đang chờ kẹo bông. Cậu thích kẹo bông hay nước dừa hơn?' })
    K.dat('den-duong', 31.6, 23, 0)
    // hàng cây cảnh: một sạp bày chậu nhỏ, phía trước là hai hàng chậu
    K.dat('quay-hang', 44, 18.6, 0, { nhan: 'Xem hàng cây cảnh', lam: the('Hàng cây cảnh', 'Chậu quất, chậu mai, chậu sen đá và cây cảnh.') })
    bay(44, 18.6, 0, 1.16, [['cay-chau-sen-da', -0.72, 0.36], ['cay-chau-sen-da', 0.02, 0.36, 1]], 0.42)
    for (const [ma, x] of [['cay-chau-quat', 35.6], ['cay-chau-quat', 38.6], ['cay-dao', 41.6], ['cay-dao', 46.4], ['cay-mai', 49.4], ['cay-mai', 52.4]]) K.dat(ma, x, 23, 0, { s: 0.8 })
    for (const [ma, x] of [['chau-canh', 35.4], ['chau-canh', 38], ['cay-chau-sen-da', 40.6], ['cay-chau-sen-da', 42.8], ['cay-chau-sen-da', 45.2], ['cay-chau-sen-da', 47.4], ['chau-canh', 50], ['chau-canh', 52.6]]) K.dat(ma, x, 26.6, 0)
    for (const [ma, x] of [['cay-hoa-luong', 36.4], ['cay-hoa-hong', 39.4], ['cay-hoa-tulip', 41.6], ['cay-hoa-cam-tu-cau', 46.4], ['cay-hoa-oai-huong', 48.8], ['cay-hoa-luong', 51.6]]) K.dat(ma, x, 29.6, 0, { chan: false })
    K.dat('cay-gio-hoa-treo', 37.4, 18.8, 0); K.dat('cay-gio-hoa-treo', 50.6, 18.8, 0); K.dat('gian-hoa', 44, 31.6, 0); K.dat('binh-tuoi', 48.6, 31.6, 0.4, { chan: false })

    // ── 9. cây và mây ──
    K.rac(['cay-bang', 'cay-phuong', 'cay-hoa-sua', 'cay-xoai', 'cay-buoi', 'cay-cam', 'cay-tan-tron'], 34, [-57, 57, -39, 39], { s: [0.95, 1.3], cach: 2 })
    K.rac(['cay-bui-tron', 'cay-bui-hoa', 'cay-bui-qua', 'cay-hoa-cuc', 'cay-hoa-luong', 'cay-da-nho'], 44, [-57, 57, -39, 39], { s: [0.8, 1.1], cach: 0.8 })
    for (const [x, z, y] of [[-36, -52, 28], [14, -62, 32], [50, -46, 27]]) K.dat(K.pick(['troi-may-bong', 'troi-may-dai']), x, z, 0, { y, s: 3.2, chan: false })
  },
}
