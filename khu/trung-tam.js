// KHU "Quảng trường trung tâm" — giữa của cả trung tâm BK: toà thị chính, tháp đồng hồ, quảng trường lớn, hai dãy phố cửa hàng, nhà dân xen kẽ.
// Luật: khu/CACH-DAT.md. Xem: http://localhost:<cổng>/?khu=trung-tam&nhe=0 · Kiểm: node lang-bk-pho-lop/khu/kiem.mjs trung-tam
// Bố cục (một ô = 6; +z là phía máy quay). Công trình nào cũng quay mặt xuống dưới (về máy quay) và có một con phố ngay trước mặt;
// dãy càng gần máy quay càng thấp, sau lưng mỗi dãy chừa một khoảng để dãy đó không che con phố phía trên:
//   z −51…−39  dãy trên cùng: mười toà nhà lớn (chung cư, bệnh viện, khách sạn, tháp truyền hình, trung tâm mua sắm, trạm cứu hoả…)
//   z −39…−33  phố Trên
//   z −33…−21  dải cây: bãi đỗ xe sau thư viện, sân chơi sau rạp phim
//   z −27…−9   toà thị chính (giữa) · bưu điện, bảo tàng, thư viện (trái) · nhà hát, rạp phim, cung thiếu nhi (phải)
//   z −15…15   quảng trường (giữa): đài phun nước, tháp đồng hồ, sân khấu, tượng Bé Mầm · hai bên là phố Giữa (z −9…−3)
//   z 3…15     hai dãy cửa hàng: tiệm bánh, hiệu sách, trà sữa (trái) · đồ chơi, quần áo, tiệm hoa (phải)
//   z 15…21    phố Cửa Hàng, hai bùng binh ở hai góc quảng trường
//   z 21…39    nhà dân xen cửa hàng nhỏ · z 39…45 phố Dưới · z 45…51 cổng về phố lớp
// CẦN THÊM Ở MÁY DỰNG: điểm bấm khai trong kho thanh-pho, cua-hang, co-tich mang nhãn là mã ngắn ('vao', 'ngoi', 'quay'), máy dựng đem
//   nguyên mã đó làm chữ trên nút. File này tạm bỏ điểm bấm của món (diem: false) rồi tự đặt điểm "Vào …" ở đúng cửa bằng h.cho('diem').
export const KHU = {
  ma: 'trung-tam', ten: 'Quảng trường trung tâm', phu: 'toà thị chính, tháp đồng hồ, phố cửa hàng',
  kho: ['thanh-pho', 'cua-hang', 'nha', 'cong-trinh', 'trang-tri', 'giao-thong', 'xe', 'cay', 'thu'],
  o: [-10, -8, 10, 8],          // 21 × 17 ô = 126 × 102
  troi: 'troi-trua',
  nen: ['dat-co', 'dat-co', 'dat-co-hoa'],
  mauNgoai: '#a8dd8c',
  vao: { x: 0, z: 42.5, huong: Math.PI },
  dung(K) {
    const PI = Math.PI, CHUA = 'Bản thử: chỗ này mới có hình, chưa có cách chơi.'
    // công trình có cửa: đặt món, cắm biển tên trên nóc, đặt điểm "Vào …" ở đúng cửa của món.
    // lui: lùi biển về phía sau mái (món có dấu nhận ra nằm ở mép trước mái thì biển không đè lên)
    const nha = (ma, x, z, ten, the, bac = 'go', lui = 0) => {
      const h = K.dat(ma, x, z, 0, { diem: false, bien: lui ? undefined : ten, bac })
      if (!h) return h
      if (lui) K.bien(x, h.cao + 0.9, z - lui, 2.6, ten, '', bac, false)
      for (const d of h.cho('diem')) if (d.nhan === 'vao') K.diem(d.x, d.z, 'Vào ' + ten.toLowerCase(), { tieuDe: ten, noiDung: the + ' ' + CHUA }, 2.2)
      return h
    }
    // một dãy công trình thẳng hàng mép trước tại z = truoc
    const day = (truoc, ds, bac) => { for (const [ma, x, ten, the, lui] of ds) nha(ma, x, truoc - K.mon(ma).sau / 2, ten, the, bac, lui) }

    // 1. cổng về phố lớp
    K.dat('cong-vung-khac', 0, 48, PI, { diem: false })
    K.cong(0, 45.4, 'pho')
    K.bien(-7.5, 4.2, 46.8, 3.8, 'Quảng trường trung tâm', 'toà thị chính · tháp đồng hồ · phố cửa hàng', 'vang')

    // 2. đường: bốn phố ngang, hai phố dọc ôm quảng trường, một đại lộ từ cổng lên
    K.duong([[-11, -6], [11, -6]], 'duong-hai-lan')                 // phố Trên
    K.duong([[-11, 3], [11, 3]], 'duong-hai-lan')                   // phố Cửa Hàng
    K.duong([[-11, 7], [11, 7]])                                    // phố Dưới
    K.duong([[-11, -1], [-4, -1]]); K.duong([[4, -1], [11, -1]])    // phố Giữa, hai bên quảng trường
    K.duong([[-4, -6], [-4, 7]]); K.duong([[4, -6], [4, 7]])        // hai phố dọc
    K.duong([[0, 3], [0, 9]], 'duong-hai-lan')                      // đại lộ từ cổng lên quảng trường
    for (const i of [-4, 4]) K.duong([[i, 3]], 'duong-bung-binh')
    for (const [i, j] of [[-7, -6], [5, -6], [-7, -1], [7, -1], [-1, 3], [1, 3], [-2, 7], [2, 7]]) K.duong([[i, j]], 'duong-vach')

    // 3. nền: vỉa hè dưới các dãy công trình, gạch hoa văn ở quảng trường, thảm hoa hai bên toà thị chính
    K.lat('dat-via-he', -10, -8, 10, -7)
    for (const [a, c] of [[-10, -5], [5, 10]]) { K.lat('dat-via-he', a, -3, c, -2); K.lat('dat-via-he', a, 1, c, 2) }
    K.lat((i, j) => ((i + j) % 2 ? 'dat-gach' : 'dat-quang-truong'), -3, -2, 3, 2)
    K.lat('dat-gach', -1, -4, 1, -3)
    K.lat('dat-tham-hoa', -3, -4, -2, -3); K.lat('dat-tham-hoa', 2, -4, 3, -3)
    K.o('duong-bai-do', -6, -5, 2); K.o('duong-bai-do', -5, -5, 2)  // bãi đỗ xe sau thư viện, mở ra phố Trên
    K.lat('dat-cao-su', 7, -5, 8, -5)                               // sân chơi sau rạp phim
    // vùng không rải cây: nền lát, sân chơi, sân trước nhà dân, quanh cổng
    K.cam(-63, 63, -51, -39); K.cam(-21, 21, -27, 15)
    K.cam(-63, -27, -21, -9); K.cam(27, 63, -21, -9); K.cam(-63, -27, 3, 15); K.cam(27, 63, 3, 15)
    K.cam(39, 51, -33, -27); K.cam(-63, 63, 30, 39); K.cam(-13, 8, 45, 51)

    // 4. dãy trên cùng: mười toà nhà lớn nhìn xuống phố Trên
    day(-39.3, [
      ['tp-chung-cu-thap', -56.5, 'Chung cư thấp', 'Khu nhà ở thấp tầng ở đầu phố Trên.'],
      ['tp-benh-vien', -42, 'Bệnh viện', 'Bệnh viện của trung tâm, xe cứu thương đỗ ngay trước cửa.'],
      ['tp-van-phong-kinh', -28.5, 'Toà văn phòng', 'Toà nhà kính ở phố Trên.'],
      ['tp-khach-san', -17, 'Khách sạn', 'Khách sạn ở phố Trên.'],
      ['tp-thap-truyen-hinh', -6.5, 'Tháp truyền hình', 'Ngọn tháp cao sau lưng toà thị chính.'],
      ['tp-dai-phat-thanh', 3.5, 'Đài phát thanh', 'Đài phát thanh của trung tâm.'],
      ['tp-chung-cu-cao', 14, 'Chung cư cao', 'Toà nhà ở cao tầng, cạnh trạm xe buýt.'],
      ['tp-trung-tam-mua-sam', 27.5, 'Trung tâm mua sắm', 'Toà nhà mua sắm lớn nhất khu.'],
      ['tp-nha-giu-xu', 42, 'Nhà giữ xu', 'Toà nhà có két lớn ở phố Trên.'],
      ['tp-tram-cuu-hoa', 54.5, 'Trạm cứu hoả', 'Trạm cứu hoả ở cuối phố Trên, xe đỏ đỗ trước cửa.'],
    ], 'bac')
    K.dat('thung-rac', -33.75, -39.9, 0); K.dat('may-ban-nuoc', 9, -40.1, 0); K.dat('tru-cuu-hoa', 47.9, -39.9, 0)

    // 5. dãy thứ hai: toà thị chính ở giữa, hai bên là công trình văn hoá nhìn xuống phố Giữa
    nha('tp-toa-thi-chinh', 0, -21, 'Toà thị chính', 'Toà nhà lớn nhất quảng trường, nhìn thẳng ra đài phun nước.', 'vang')
    day(-9.3, [
      ['ch-buu-dien', -57.5, 'Bưu điện', 'Bưu điện của trung tâm, xe thư đỗ trước cửa.'],
      ['tp-bao-tang', -45, 'Bảo tàng', 'Bảo tàng ở phố Giữa.'],
      ['ch-thu-vien', -32.5, 'Thư viện', 'Thư viện ở góc phố Giữa, sau lưng là bãi đỗ xe.'],
      ['tp-nha-hat', 33, 'Nhà hát', 'Nhà hát ở góc phố Giữa, sát quảng trường.', 3.4],
      ['ch-rap-phim', 44, 'Rạp chiếu phim', 'Rạp chiếu phim ở phố Giữa, sau lưng là sân chơi.'],
      ['tp-cung-thieu-nhi', 56, 'Cung thiếu nhi', 'Cung thiếu nhi ở cuối phố Giữa.'],
    ], 'bac')
    K.dat('hom-thu', -52, -10, 0)
    for (const x of [-10, 10]) K.dat('cot-co', x, -16.6, 0)
    for (const [x, z] of [[-17.5, -24], [-11.5, -19.5], [17.5, -24], [11.5, -19.5]]) K.dat('cay-anh-dao', x, z, K.giua(0, 6), { s: 1.15 })
    for (const [x, z] of [[-18, -17.5], [-13, -25.5], [18, -17.5], [13, -25.5]]) K.dat('den-thap', x, z, 0)

    // 6. quảng trường
    K.dat('dai-phun-nuoc', 0, 0, 0, { the: 'Đài phun nước giữa quảng trường trung tâm. ' + CHUA })
    nha('tp-thap-dong-ho', -13.5, -7, 'Tháp đồng hồ', 'Tháp đồng hồ của quảng trường, đứng bên trái toà thị chính.', 'vang')
    const sk = K.dat('san-khau', 13, -8.5, 0, { bien: 'Sân khấu', bac: 'dong', the: 'Sân khấu ngoài trời của quảng trường. ' + CHUA })
    K.dat('tuong-linh-vat', 0, 10.5, 0, { the: 'Tượng Bé Mầm đón em ở lối vào quảng trường. ' + CHUA })
    K.dat('buc-vinh-danh', 13.5, 6, 0, { the: 'Bục vinh danh của cả trung tâm. ' + CHUA })
    K.dat('bang-su-kien', -13.5, 6.5, 0, { bien: 'Bảng sự kiện', bac: 'dong', the: 'Chỗ báo sự kiện của cả trung tâm. Bản thử chưa có sự kiện nào.' })
    K.dat('ghe-da', -6.2, 0, PI / 2); K.dat('ghe-da', 6.2, 0, -PI / 2); K.dat('ghe-da', -19.6, -1, PI / 2); K.dat('ghe-da', 19.6, 1.5, -PI / 2)
    for (const [x, z] of [[-19.8, -14.2], [19.8, -14.2], [-19.8, 14.2], [19.8, 14.2], [-4.6, 14.2], [4.6, 14.2]]) K.dat('den-duong', x, z, 0)
    for (const x of [-8, 8]) K.dat('bon-hoa', x, 14.1, 0)
    for (const x of [7, 19]) K.dat('chau-canh', x, -4.6, 0)
    K.dat('thung-rac', 19.5, -3, -PI / 2); K.dat('thung-rac', -19.5, 7.6, PI / 2)
    K.dat('xe-kem', -17.2, 12, PI / 2); K.dat('o-che-nang', -17.1, 9.2, 0, { chan: false })
    K.dat('quay-nuoc-mia', 17.8, 11.8, -PI / 2)
    K.dat('gia-xe-dap', -19.5, 3.6, PI / 2); K.dat('xe-dap', -19.2, 3, PI / 2, { chan: false }); K.dat('xe-dap-gio', -19.2, 4.2, PI / 2, { chan: false })
    for (const [x, z] of [[2.6, 4.6], [3.5, 5.4], [4.4, 4.2], [-2.8, 4.9], [-3.9, 5.8], [-4.6, 4.4]]) K.dat('thu-bo-cau', x, z, K.giua(0, 6), { s: 1.5, chan: false })

    // 7. hai dãy cửa hàng nhìn xuống phố Cửa Hàng
    day(14.7, [
      ['ch-tiem-banh', -57, 'Tiệm bánh', 'Tiệm bánh ở đầu dãy cửa hàng bên trái.'],
      ['ch-hieu-sach', -45.5, 'Hiệu sách', 'Hiệu sách giữa dãy cửa hàng bên trái.'],
      ['ch-tra-sua', -34, 'Quán trà sữa', 'Quán trà sữa sát góc quảng trường.'],
      ['ch-do-choi', 34, 'Tiệm đồ chơi', 'Tiệm đồ chơi sát góc quảng trường.'],
      ['ch-quan-ao', 45.5, 'Cửa hàng quần áo', 'Cửa hàng quần áo giữa dãy cửa hàng bên phải.'],
      ['ch-tiem-hoa', 57, 'Tiệm hoa', 'Tiệm hoa ở cuối dãy cửa hàng bên phải.'],
    ], 'dong')
    K.dat('xe-tay-ga', -37.4, 16, PI, { chan: false }); K.dat('xe-tay-ga-tron', -36.2, 16, PI, { chan: false }); K.dat('xe-may-dien', 49.6, 16, PI, { chan: false })

    // 8. dãy nhà dân xen cửa hàng nhỏ, nhìn xuống phố Dưới (nhà của kho có sân trước, mép sân ở z + 4,75)
    day(38.6, [
      ['ch-sieu-thi', -57.7, 'Siêu thị nhỏ', 'Siêu thị nhỏ ở đầu phố Dưới.'],
      ['ch-tiem-kem', -6.9, 'Tiệm kem', 'Tiệm kem ngay cạnh đại lộ từ cổng lên.'],
      ['ch-quan-nuoc', 7.3, 'Quán nước vỉa hè', 'Quán nước vỉa hè ngay cạnh đại lộ từ cổng lên.'],
      ['ch-cat-toc', 58.1, 'Tiệm cắt tóc', 'Tiệm cắt tóc ở cuối phố Dưới.'],
    ], 'dong')
    for (const [ma, x, rao] of [['nha-nha_pho-2', -48.6, '#d9a066'], ['nha-gach_do-1', -40.3, '#ff9bb3'], ['nha-biet_thu-2', -32, '#9bd1ff'], ['nha-mai_vom-2', -16, '#d9a066'],
      ['nha-thung_hang-2', 16, '#9bd1ff'], ['nha-mai_ngoi-2', 31.7, '#d9a066'], ['nha-nha_ong-1', 40, '#ff9bb3'], ['nha-gach_do-2', 48.6, '#9bd1ff']]) K.dat(ma, x, 33.85, 0, { nhuom: rao })

    // 9. đồ trên phố: đèn, ghế, bồn cây, biển báo
    for (const x of [-60, -48, -16.5, 0, 16.5, 33, 57]) K.dat('den-duong', x, -32.3, 0)                 // phố Trên, mép dưới
    K.dat('tram-xe', 12, -32.1, PI); K.dat('gt-bien-do-xe', -39.8, -32.4, 0); K.dat('gt-bien-tre-em', 52, -32.4, 0)
    K.dat('gt-den-tin-hieu', -27.8, -32.5, 0); K.dat('gt-den-tin-hieu', 27.8, -32.5, 0)
    for (const x of [-57, -45, -33, 33, 45, 57]) K.dat('den-duong', x, -2.3, 0)                          // phố Giữa, mép dưới
    K.dat('thung-rac', -39, -2.4, PI); K.dat('thung-rac', 39, -2.4, PI)
    for (const x of [-57, -45, -33, -18.6, 18.6, 33, 45, 57]) K.dat('den-duong', x, 21.7, 0)             // phố Cửa Hàng, mép dưới
    for (const x of [-51, -39, 39, 51]) K.dat('ghe-da', x, 21.8, PI)
    for (const x of [-13.2, 13.2]) K.dat('ria-bon-cay', x, 21.9, 0)
    for (const x of [-9.4, 9.4]) K.dat('gt-den-di-bo', x, 21.6, 0)
    K.dat('bien-ten-pho', -28.6, 21.7, 0); K.dat('gt-bien-vong-xuyen', 28.5, 21.7, 0)
    for (const x of [-54, -42, -30, -18, 18, 30, 42, 54]) K.dat('den-duong', x, 45.7, 0)                 // phố Dưới, mép dưới
    for (const x of [-48, -36, -12, 12, 36, 48]) K.dat('cay-hang-rao', x, 46.1, 0)
    for (const [x, z] of [[-3.8, 24], [3.8, 24], [-3.8, 29.5], [3.8, 29.5], [-20.3, 26], [20.3, 26]]) K.dat('den-duong', x, z, 0)
    K.dat('gt-bien-di-cham', -4.4, 38.9, 0)

    // 10. bãi đỗ xe, sân chơi, xe trên phố
    K.dat('xe-o-to-con', -37.5, -29.6, 0); K.dat('xe-ban-tai', -31.5, -29.6, 0); K.dat('xe-o-to-con', -28.5, -29.6, 0); K.dat('gt-tru-sac', -34.5, -27.5, 0)
    K.dat('cau-truot', 41.5, -30, 0, { the: 'Sân chơi nhỏ sau rạp chiếu phim: cầu trượt, xích đu, mâm quay, bập bênh. ' + CHUA })
    K.dat('xich-du-cong-vien', 46.5, -30.7, 0); K.dat('mam-quay', 49.3, -28.7, 0); K.dat('bap-benh', 45, -27.9, 0)
    K.dat('xe-buyt', 12, -37, PI / 2); K.dat('xe-tai-nho', 30, -37.1, -PI / 2); K.dat('xe-cuu-hoa', 55.5, -37.1, -PI / 2)
    K.dat('xe-dua-thu', -57.5, -7.2, PI / 2); K.dat('xe-rac', -45, 43.4, PI / 2); K.dat('xe-o-to-con', 38, 16.6, -PI / 2)

    // 11. người
    K.nguoi('lon-bao-ve', 4.6, 44.4, -0.5, { ten: 'Chú bảo vệ', loi: 'Cổng này về phố lớp của cháu. Đi thẳng lên là phố Cửa Hàng, qua đó là quảng trường và toà thị chính.' })
    K.nguoi('lon-co-giao', -4.4, 12, 0, { ten: 'Cô hướng dẫn', loi: 'Đây là quảng trường trung tâm. Bên trái có tháp đồng hồ, bên phải có sân khấu, đi thẳng là toà thị chính.' })
    K.nguoi('nghe-hoa-si', 5.6, 3.2, -2.2, { ten: 'Chị hoạ sĩ', loi: 'Chị đang vẽ đài phun nước. Đứng ở đây thấy cả tháp đồng hồ lẫn toà thị chính.' })
    K.nguoi('lon-lam-vuon', -12.5, -16.6, 0.4, { ten: 'Bác làm vườn', loi: 'Hai vườn hoa hai bên toà thị chính do bác chăm. Cột cờ ở ngay trước bậc thềm.' })
    K.nguoi('lon-dua-thu', -55.6, -9.9, 0.3, { ten: 'Chú đưa thư', loi: 'Thư của cả trung tâm đều qua bưu điện này. Bên cạnh là bảo tàng, rồi tới thư viện.' })
    K.nguoi('nghe-bac-si', -46, -40.4, 0.2, { ten: 'Cô bác sĩ', loi: 'Bệnh viện ở dãy phố trên cùng, cạnh chung cư. Xe cứu thương đỗ ngay trước cửa.' })
    K.nguoi('nghe-cuu-hoa', 57.8, -40.5, -0.3, { ten: 'Chú lính cứu hoả', loi: 'Trạm cứu hoả ở cuối phố Trên. Xe đỏ lúc nào cũng đỗ sẵn trước cửa.' })
    K.nguoi('lon-ban-hang', -51.2, 13.9, 0, { ten: 'Cô bán hàng', loi: 'Dãy bên này có tiệm bánh, hiệu sách, quán trà sữa. Bên kia quảng trường còn tiệm đồ chơi, quần áo và tiệm hoa.' })
    K.nguoi('lon-ban-nuoc', 9.7, 37.2, 0.3, { ten: 'Bà bán nước', loi: 'Quán nước vỉa hè ngay cạnh lối vào. Ngồi đây nhìn được cả dãy nhà dân của phố Dưới.' })
    if (sk) for (const p of sk.cho('choDung')) K.nguoi('nghe-ca-si', p.x, p.z, 0, { ten: 'Chị ca sĩ', y: p.y })
    K.dat('thu-cho', -29, 40.2, 1.2, { chan: false }); K.dat('thu-meo', 36.6, 39.6, -0.8, { chan: false }); K.dat('thu-cun-bong', 11.6, 39.8, 0.6, { chan: false })

    // 12. cây: chỉ rải ở dải cây, sân sau các dãy nhà và mép dưới; lùi khỏi mép phố để tán cây không che lối đi
    const CAY = ['cay-tan-tron', 'cay-tan-tron', 'cay-bang', 'cay-hoa-sua', 'cay-phuong', 'cay-anh-dao', 'cay-lieu']
    const HOA = ['cay-bui-tron', 'cay-bui-hoa', 'cay-hoa-cuc', 'cay-hoa-tulip', 'cay-hoa-cam-tu-cau', 'cay-bui-vuong']
    for (const [n, x0, x1, z0, z1] of [[8, -63, -40, -29.5, -22], [10, -20.5, 20.5, -32, -27.8], [4, 27.5, 38.5, -29.5, -22], [4, 51.5, 63, -29.5, -22],
      [7, -63, -27.5, -0.5, 4], [7, 27.5, 63, -0.5, 4], [8, -63, -27.5, 23.5, 29.5], [4, -20.5, -3.6, 23.5, 29.5], [4, 3.6, 20.5, 23.5, 29.5], [8, 27.5, 63, 23.5, 29.5],
      [7, -63, -13, 47, 50.5], [7, 8, 63, 47, 50.5]]) {
      K.rac(CAY, n, [x0, x1, z0, z1], { s: [1, 1.3], cach: 1.6 })
      K.rac(HOA, n, [x0, x1, z0, z1], { s: [0.8, 1.1], cach: 0.8 })
    }

    // 13. trên trời
    for (const [ma, x, z, y] of [['troi-may-bong', -40, -75, 30], ['troi-may-dai', 12, -90, 34], ['troi-may-bong', 55, -68, 28], ['troi-khinh-khi-cau', -62, -60, 24], ['troi-dan-chim', 30, -58, 26]]) K.dat(ma, x, z, 0, { y, s: 3, chan: false })
  },
}
