// KHU NHÀ TRƯNG BÀY (ngoài trời) — Làng BK. File của phiên lang-noi-that. Chỉ ĐẶT món của kho theo mã gốc (luật: khu/CACH-DAT.md).
// Xem: http://localhost:<cổng>/?khu=bao-tang&nhe=0 · Kiểm: node lang-bk-pho-lop/khu/kiem.mjs bao-tang
//
// Bố cục (một ô = 6; khu 17 × 13 ô; +z là mép dưới, phía máy quay):
//   · Cổng về phố lớp ở giữa mép dưới, hai bên lối vào là hàng huy hiệu phóng to. Đường chính đi thẳng lên SÂN TRƯNG BÀY ở giữa mép trên
//     (bảo tàng cấp 3 của kho cong-trinh: sảnh cột, tám bàn bày, bộ xương): đá quý bên trái, hoá thạch và huy hiệu bên phải.
//   · Đường ngang cắt giữa khu. Phía trên đường ngang: bên TRÁI là hai GÓC CÔN TRÙNG, sau lưng là vườn hoa có mô hình côn trùng phóng to;
//     bên PHẢI là SÂN CÚP (bục vinh danh bày ba cúp, bục để cúp, bục ba bậc bày ba huy chương), sau lưng là BÃI HOÁ THẠCH phóng to.
//   · Phía dưới đường ngang: bên TRÁI là GÓC KHO BÁU (ba rương, rương báu lớn, xu, kim cương, hộp quà); bên PHẢI là GÓC VẬT QUÝ, tượng linh vật và chỗ ngồi nghỉ.
// Vật sưu tầm (suu-tam.js) và phần thưởng (thuong.js) nhỏ cỡ lòng bàn tay (rộng khoảng 0,7): đặt đúng vào chỗ bày `choBay` của bàn bày (mặt nệm cao 0,9),
//   vào `choDung` của bục; món làm "mô hình phóng to" ngoài sân thì phóng 2,2 đến 5 lần.
// Chưa có cách chơi (D11 chưa duyệt): mọi điểm bấm chỉ mở thẻ chữ.
//
// CẦN THÊM Ở MÁY DỰNG: một món có nhiều điểm bấm (bảo tàng cấp 3 có mười điểm) thì `tuy.nhan` / `tuy.the` đổi chữ của TẤT CẢ các điểm như nhau.
//   File này phải tắt điểm của món (`diem: false`) rồi tự đặt lại từng điểm bằng K.diem. Cần `tuy.nhan` / `tuy.the` nhận hàm (d, i) => chữ.
// CẦN THÊM Ở KHO (không phải file của phiên này, chỉ ghi lại): kho chưa có BỤC BÀY TRỐNG đứng riêng (bục đá một chỗ bày, tủ kính ngoài trời);
//   bàn bày chỉ là một khối nằm trong ba mục bảo tàng của cong-trinh.js, bục để cúp thì đã có sẵn cúp. Khu này dùng bảo tàng cấp 1 làm góc bày tám chỗ.
export const KHU = {
  ma: 'bao-tang', ten: 'Nhà trưng bày', phu: 'bộ sưu tầm, cúp và huy chương',
  kho: ['suu-tam', 'thuong', 'cong-trinh', 'vui-choi', 'trang-tri', 'cay', 'co-tich'],
  o: [-8, -6, 8, 6],                      // 17 × 13 ô = 102 × 78
  troi: 'troi-chieu',
  nen: ['dat-co', 'dat-co', 'dat-co-hoa'],
  vao: { x: 0, z: 30.5, huong: Math.PI },
  dung(K) {
    const PI = Math.PI
    const CHUA = 'Bản thử: chỗ này mới có hình, chưa có cách chơi.'
    const the = (tieuDe, noiDung) => ({ tieuDe, noiDung: noiDung + ' ' + CHUA })
    // bày một vật nhỏ lên một chỗ bày / chỗ đứng p = { x, y, z } của món đã đặt
    const bay = (ma, p, s = 1.1, ry = 0) => { if (p) K.dat(ma, p.x, p.z, ry, { y: p.y, s, chan: false, diem: false }) }
    // mô hình phóng to đặt ngoài sân; có `ten` thì có điểm bấm ngay trước mặt
    const moHinh = (ma, x, z, s, ten, moTa, ry = 0) => {
      const h = K.dat(ma, x, z, ry, { s, diem: false })
      if (ten && h) K.diem(x, h.hop.z1 + 1.3, 'Xem ' + ten.toLowerCase(), the(ten, moTa), 2.4)
      return h
    }
    // góc bày tám chỗ (bảo tàng cấp 1: bảng có mái che, hai bàn bày bốn chỗ)
    const gocBay = (x, z, mau, ten, moTa, ds) => {
      const h = K.dat('bao-tang-cap-1', x, z, 0, { mau, bien: ten, nhan: 'Xem ' + ten.toLowerCase(), lam: the(ten, moTa) })
      const cho = h ? h.cho('choBay') : []
      ds.forEach((ma, i) => bay(ma, cho[i]))
    }

    // ── 1. cổng về phố lớp, biển tên khu ──
    K.dat('cong-vung-khac', 0, 36, PI, { diem: false })
    K.cong(0, 33.4, 'pho')
    K.nguoi('lon-bao-ve', 4.9, 33.6, -0.5, { ten: 'Chú bảo vệ', loi: 'Cổng này về phố lớp của cháu. Đi thẳng là tới sân trưng bày; côn trùng và kho báu bên tay trái, cúp và vật quý bên tay phải.' })
    K.bien(-11.5, 4.4, 31.5, 4.2, 'Nhà trưng bày', 'bộ sưu tầm, cúp và huy chương', 'vang')

    // ── 2. đường và nền ──
    K.duong([[0, 7], [0, -1]])                    // đường chính từ cổng lên sân trưng bày
    K.duong([[-9, 1], [9, 1]])                    // đường ngang giữa khu
    K.lat((i, j) => ((i + j) % 2 ? 'dat-gach' : 'dat-quang-truong'), -2, -2, 2, -1) // sân trước sân trưng bày
    K.lat('dat-quang-truong', -1, 0, 1, 2)        // bốn góc ngã tư
    K.lat('dat-gach', -1, 3, 1, 6)                // lối vào từ cổng
    K.lat('dat-quang-truong', 3, -1, 7, 0)        // sân cúp
    K.lat('dat-soi', 3, -5, 7, -3)                // bãi hoá thạch
    K.lat((i, j) => ((i * 3 + j * 5) % 4 === 0 ? 'dat-tham-hoa' : 'dat-co-hoa'), -7, -5, -3, -2) // vườn hoa côn trùng
    K.lat('dat-co-hoa', -7, -1, -3, 0)
    K.lat('dat-san-dat', -7, 3, -3, 5)            // góc kho báu
    K.lat('dat-via-he', 3, 3, 7, 5)               // góc vật quý

    // ── 3. SÂN TRƯNG BÀY (giữa mép trên): đá quý bên trái, hoá thạch và huy hiệu bên phải, mỗi bàn ba vật ──
    const XT = 0, ZT = -22
    const san = K.dat('bao-tang-cap-3', XT, ZT, 0, { diem: false, mau: '#3f8fb5', bien: 'Sân trưng bày', bac: 'vang' })
    const cho = san ? san.cho('choBay') : []
    const DA_QUY = ['st-hong-ngoc', 'st-lam-ngoc', 'st-luc-bao', 'st-thach-anh-tim', 'st-ho-phach', 'st-da-mat-trang', 'st-kim-cuong-tho', 'st-cum-pha-le', 'st-ngoc-bich', 'st-quang-sat', 'st-vang-com', 'st-da-sao-bang']
    const HOA_THACH = ['st-xuong-khung-long', 'st-oc-xoan-hoa-thach', 'st-la-hoa-thach', 'st-trung-khung-long', 'st-rang-lon', 'st-dau-chan-da']
    const HUY_HIEU = ['st-huy-hieu-nha-lop', 'st-huy-hieu-quang-truong', 'st-huy-hieu-so-thu', 'st-huy-hieu-ho-cau', 'st-huy-hieu-san-bong', 'st-huy-hieu-hang-boss']
    // chỗ bày xếp theo hàng: mỗi hàng năm chỗ bàn trái rồi năm chỗ bàn phải; mỗi bàn dùng chỗ 0, 2, 4
    const banBay = (hang, phai, ds) => ds.forEach((ma, k) => bay(ma, cho[hang * 10 + (phai ? 5 : 0) + k * 2], 1.25))
    for (let h = 0; h < 4; h++) banBay(h, false, DA_QUY.slice(h * 3, h * 3 + 3))
    for (let h = 0; h < 2; h++) banBay(h, true, HOA_THACH.slice(h * 3, h * 3 + 3))
    for (let h = 0; h < 2; h++) banBay(h + 2, true, HUY_HIEU.slice(h * 3, h * 3 + 3))
    // điểm bấm của sân: lấy đúng chỗ của món, đặt chữ riêng cho từng bàn
    const dsDiem = K.mon('bao-tang-cap-3')?.diem || []
    dsDiem.forEach((d, i) => {
      const hang = Math.floor((i - 1) / 2), phai = i % 2 === 0
      const [nhan, tieuDe, chu] = i === 0 ? ['Vào sảnh trưng bày', 'Sảnh trưng bày', 'Sảnh có hàng cột và chiếc kính lúp trên trán tường.']
        : i === dsDiem.length - 1 ? ['Xem bộ xương khủng long', 'Bộ xương khủng long', 'Bộ xương khủng long dựng trên bệ giữa sân.']
          : !phai ? ['Xem đá quý', 'Bàn bày đá quý', 'Hồng ngọc, lam ngọc, lục bảo, thạch anh tím, hổ phách và nhiều loại đá khác.']
            : hang < 2 ? ['Xem hoá thạch', 'Bàn bày hoá thạch', 'Xương và trứng khủng long, ốc xoắn, lá in trên đá, răng lớn, dấu chân trên phiến đá.']
              : ['Xem huy hiệu', 'Bàn bày huy hiệu', 'Huy hiệu của các nơi trong làng: nhà lớp, quảng trường, sở thú, hồ câu, sân bóng, hang.']
      K.diem(XT + d.x, ZT + d.z, nhan, the(tieuDe, chu), 2.2)
    })
    moHinh('st-thach-anh-tim', -9.4, -9.6, 3.6, 'Khối thạch anh tím', 'Mô hình phóng to của viên thạch anh tím.')
    moHinh('st-cum-pha-le', 9.4, -9.6, 3.4, 'Cụm pha lê', 'Mô hình phóng to của cụm pha lê.')
    K.nguoi('lon-thu-thu', 4.6, -8.6, 0.3, { ten: 'Cô hướng dẫn', loi: 'Chào em. Trong sân có tám bàn bày: đá quý bên tay trái, hoá thạch và huy hiệu bên tay phải, bộ xương khủng long ở chính giữa.' })
    for (const [x, z] of [[-4.2, -4.2], [4.2, -4.2], [-13.6, -13], [13.6, -13]]) K.dat('den-duong', x, z, 0)
    K.dat('bon-hoa', -13.4, -5.4, PI / 2); K.dat('bon-hoa', 13.4, -5.4, PI / 2)

    // ── 4. GÓC CÔN TRÙNG (bên trái, trên đường ngang) và vườn hoa có mô hình côn trùng ──
    gocBay(-37, -6.4, '#58b368', 'Côn trùng bay lượn', 'Bốn loài bướm, chuồn chuồn, đom đóm, ong mật và ve sầu.',
      ['st-buom-canh-tron', 'st-buom-duoi-dai', 'st-buom-mat-cong', 'st-buom-dem', 'st-chuon-chuon', 'st-dom-dom', 'st-ong', 'st-ve-sau'])
    gocBay(-23, -6.4, '#f2a83b', 'Côn trùng trong cỏ', 'Bọ rùa, bọ sừng, cánh cam, bọ ngựa, châu chấu, kiến, ốc sên và sâu bướm.',
      ['st-bo-rua', 'st-bo-sung', 'st-canh-cam', 'st-bo-ngua', 'st-chau-chau', 'st-kien', 'st-oc-sen', 'st-sau-buom'])
    moHinh('st-buom-mat-cong', -39, -25.5, 4.6, 'Mô hình bướm mắt công', 'Mô hình phóng to của con bướm mắt công đậu giữa vườn hoa.')
    moHinh('st-bo-rua', -26.5, -20.5, 4.4, 'Mô hình bọ rùa', 'Mô hình phóng to của con bọ rùa.', 0.5)
    moHinh('st-oc-sen', -19, -29.5, 3.6, 'Mô hình ốc sên', 'Mô hình phóng to của con ốc sên.', -PI / 2)
    K.nguoi('nu-nang-dong', -30, -1.6, 0.2, { ten: 'Hà', loi: 'Tớ mang vợt đi tìm bướm trong vườn hoa. Hai góc này bày các loài côn trùng: một bên bay lượn, một bên sống trong cỏ.' })
    K.nguoi('lon-lam-vuon', -33, -17.5, 0.6, { ten: 'Bác làm vườn', loi: 'Bác trồng nhiều hoa để bướm và ong kéo về. Mấy con to đùng trong vườn chỉ là mô hình thôi, cháu đừng sợ.' })
    K.dat('ghe-da', -30, -13.4, 0); K.dat('binh-tuoi', -35.6, -18.6, 0.6, { chan: false })
    K.dat('den-duong', -44.6, -2, 0); K.dat('den-duong', -15.6, -2, 0)
    // hoa của vườn côn trùng: rải TRƯỚC khi khoanh vùng cấm rải cây lớn
    K.rac(['cay-hoa-cuc', 'cay-hoa-tulip', 'cay-hoa-luong', 'cay-hoa-hong', 'cay-hoa-cam-tu-cau', 'cay-hoa-oai-huong', 'cay-bui-hoa'], 46, [-48, -15, -35, -11], { s: [0.9, 1.25], cach: 1 })

    // ── 5. SÂN CÚP (bên phải, trên đường ngang) và bãi hoá thạch phía sau ──
    const vd = K.dat('buc-vinh-danh', 21, -5, 0, { nhan: 'Xem ba chiếc cúp', lam: the('Bục vinh danh', 'Ba bậc bày cúp vàng, cúp bạc và cúp đồng.') })
    const cv = vd ? vd.cho('choDung') : []
    bay('th-cup-vang', cv[0], 1.8); bay('th-cup-bac', cv[1], 1.7); bay('th-cup-dong', cv[2], 1.7)
    K.dat('san-bong-buc-cup', 30, -5.6, 0, { nhan: 'Xem cúp trên bục', lam: the('Bục để cúp', 'Chiếc cúp lớn đặt trên bục đá, quanh bục có dây chắn.') })
    const tg = K.dat('tt-dua-buc-trao-giai', 38.6, -5.6, 0, { nhan: 'Xem ba tấm huy chương', lam: the('Bục ba bậc', 'Ba bậc bày huy chương vàng, bạc và đồng.') })
    const ch = tg ? tg.cho('choDung') : []
    bay('th-huy-chuong-vang', ch[0], 1.8); bay('th-huy-chuong-bac', ch[1], 1.7); bay('th-huy-chuong-dong', ch[2], 1.7)
    K.dat('cot-co', 16, -8, 0); K.dat('cot-co', 44.4, -8, 0)
    K.dat('den-duong', 16.2, 1.6, 0); K.dat('den-duong', 44.2, 1.6, 0); K.dat('ghe-da', 30, 1.2, PI)
    K.nguoi('dip-the-thao', 25.6, -1.2, -0.3, { ten: 'Tuấn', loi: 'Tớ thích đứng ngắm mấy chiếc cúp này lắm. Bên kia còn có huy chương nữa đấy.' })
    moHinh('st-xuong-khung-long', 21.5, -27.5, 5.2, 'Khúc xương khủng long', 'Mô hình phóng to của khúc xương khủng long.', 0.3)
    moHinh('st-trung-khung-long', 32.5, -29, 4, 'Quả trứng khủng long', 'Mô hình phóng to của quả trứng khủng long.')
    moHinh('st-dau-chan-da', 41, -22, 5, 'Phiến đá in dấu chân', 'Mô hình phóng to của phiến đá in dấu chân.', -0.3)
    moHinh('st-oc-xoan-hoa-thach', 26.5, -19.5, 4.2, 'Ốc xoắn hoá thạch', 'Mô hình phóng to của ốc xoắn hoá thạch.')
    moHinh('st-rang-lon', 41.5, -30.5, 3.8, 'Chiếc răng lớn', 'Mô hình phóng to của chiếc răng lớn.')
    K.nguoi('nghe-khoa-hoc', 33.5, -21.5, -0.4, { ten: 'Chú khảo cổ', loi: 'Bãi này bày mô hình hoá thạch phóng to cho dễ nhìn. Bản thật nhỏ hơn nhiều, nằm trên bàn trong sân trưng bày kia.' })
    K.dat('bang-tin', 17.6, -16.4, PI / 2); K.dat('den-duong', 16.2, -32, 0)

    // ── 6. GÓC KHO BÁU (bên trái, dưới đường ngang): rương báu lớn, ba rương, xu, kim cương, hộp quà ──
    moHinh('co-ruong-bau', -30, 18.6, 1.7, 'Rương báu', 'Rương báu mở nắp, bên trong đầy vàng và đá quý.')
    moHinh('th-ruong-go', -38.5, 27.6, 3, 'Rương gỗ', 'Rương gỗ đai sắt.')
    moHinh('th-ruong-bac', -30, 27.6, 3, 'Rương bạc', 'Rương bạc.')
    moHinh('th-ruong-vang', -21.5, 27.6, 3, 'Rương vàng', 'Rương vàng nạm đá.')
    for (const [ma, x, z, s, r = 0] of [['th-chong-xu', -34.6, 20.4, 2.4], ['th-tui-xu', -25.2, 20.2, 2.4, -0.3], ['th-xu', -26.2, 22.6, 2.2, 0.4], ['th-kim-cuong', -33.6, 22.8, 2.2], ['th-cum-kim-cuong', -36.8, 17.4, 2.4, 0.5]])
      K.dat(ma, x, z, r, { s, diem: false })
    for (const [ma, x, z, s, r = 0] of [['th-hop-qua-lon', -19.4, 17.6, 2.6, 0.2], ['th-hop-qua-vua', -16.8, 19.4, 2.4, -0.3], ['th-hop-qua-nho', -19, 20.6, 2.4, 0.5]]) K.dat(ma, x, z, r, { s, diem: false })
    K.diem(-18.6, 23, 'Xem hộp quà', the('Hộp quà', 'Ba hộp quà lớn nhỏ thắt nơ.'), 2.4)
    K.nguoi('pl-san-kho-bau', -41, 21.5, 0.7, { ten: 'Chị Mai', loi: 'Chị đi khắp nơi tìm rương kho báu. Ba chiếc rương gỗ, bạc, vàng xếp hàng kia, em thích chiếc nào nhất?' })
    for (const [x, z] of [[-44.4, 15.6], [-15.6, 15.6], [-44.4, 32.4], [-15.6, 32.4]]) K.dat('den-duong', x, z, 0)
    K.dat('ghe-da', -30, 32.6, PI)

    // ── 7. GÓC VẬT QUÝ (bên phải, dưới đường ngang), tượng linh vật, chỗ ngồi nghỉ ──
    gocBay(31, 19, '#d9567b', 'Vật quý', 'Ngôi sao, trái tim, chìa khoá, tấm vé, phong thư, trứng ấp thú, bình năng lượng và tia sét.',
      ['th-ngoi-sao', 'th-trai-tim', 'th-chia-khoa', 'th-ve', 'th-phong-thu', 'th-trung-ap-thu', 'th-binh-nang-luong', 'th-tia-set'])
    moHinh('th-trai-tim', 21, 19, 3.2, 'Trái tim lớn', 'Mô hình phóng to của trái tim.')
    moHinh('th-ngoi-sao', 41, 19, 3.2, 'Ngôi sao lớn', 'Mô hình phóng to của ngôi sao.')
    K.dat('tuong-linh-vat', 21, 28.6, 0, { the: 'Tượng linh vật Bé Mầm đứng giữa sân. ' + CHUA })
    K.nguoi('nghe-hoa-si', 26.6, 31.6, -0.9, { ten: 'Cô hoạ sĩ', loi: 'Cô đang vẽ lại bức tượng Bé Mầm. Nhà trưng bày có nhiều thứ đẹp để vẽ lắm.' })
    K.dat('bon-hoa', 27.4, 25.4, 0); K.dat('bon-hoa', 34.6, 25.4, 0)
    K.dat('ban-ghe-vuon', 34, 30, 0); K.dat('ban-ghe-vuon', 40.4, 31.6, 0); K.dat('ghe-da', 31, 33.4, PI)
    K.dat('may-ban-nuoc', 44.4, 22.6, -PI / 2, { nhan: 'Xem máy bán nước', lam: the('Máy bán nước', 'Máy bán nước tự động cho khách nghỉ chân.') })
    K.dat('thung-rac', 44.4, 26, -PI / 2)
    for (const [x, z] of [[15.6, 15.6], [44.4, 15.6], [15.6, 33.6], [44.4, 34]]) K.dat('den-duong', x, z, 0)

    // ── 8. lối vào từ cổng: hàng huy hiệu phóng to hai bên, ngã tư ──
    HUY_HIEU.forEach((ma, i) => K.dat(ma, i % 2 ? 6.4 : -6.4, 17.8 + Math.floor(i / 2) * 5, i % 2 ? -0.25 : 0.25, { s: 3.2, diem: false }))
    K.diem(-6.4, 30.4, 'Xem hàng huy hiệu', the('Hàng huy hiệu', 'Sáu tấm huy hiệu phóng to của các nơi trong làng dựng hai bên lối vào.'), 2.4)
    for (const [x, z] of [[-4.3, 12.6], [4.3, 12.6], [-4.3, -0.6], [4.3, -0.6]]) K.dat('den-duong', x, z, 0)
    K.dat('bien-chi-duong', 5.2, 10.2, 0); K.dat('bon-hoa', -7.4, 11.4, 0); K.dat('bon-hoa', 7.6, 0.6, 0); K.dat('bon-hoa', -7.4, 0.6, 0)
    K.dat('ghe-da', -10.4, 26, PI / 2); K.dat('ghe-da', 10.4, 22, -PI / 2)

    // ── 9. cây và mây ──
    K.cam(-15.5, 15.5, -34, 15); K.cam(-46, -14, -36, 3); K.cam(14, 46, -34, 3); K.cam(-46, -14, 14.5, 34); K.cam(14, 46, 14.5, 35); K.cam(-12.5, 12.5, 14.5, 39)
    K.rac(['cay-bang', 'cay-phuong', 'cay-hoa-sua', 'cay-tan-tron', 'cay-thong', 'cay-xoai'], 30, [-51, 51, -39, 39], { s: [0.95, 1.3], cach: 2 })
    K.rac(['cay-bui-tron', 'cay-bui-hoa', 'cay-hoa-cuc', 'cay-hoa-luong', 'cay-da-nho'], 36, [-51, 51, -39, 39], { s: [0.8, 1.1], cach: 0.8 })
    for (const [x, z, y] of [[-30, -54, 28], [16, -62, 32], [46, -48, 27]]) K.dat(K.pick(['troi-may-bong', 'troi-may-dai']), x, z, 0, { y, s: 3.2, chan: false })
  },
}
