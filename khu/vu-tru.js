// KHU TRẠM VŨ TRỤ — Làng BK. File của phiên lang-xe. Luật: khu/CACH-DAT.md. Xem: http://localhost:<cổng>/?khu=vu-tru&nhe=0
// Bố cục (ô = 6; +z là phía dưới, phía máy quay):
//   hàng −7, −6    mặt trăng hoang: hố, đá thiên thạch, pha lê lạ, cờ cắm, một xe tự hành đi thăm dò
//   hàng −5 … −3   BỆ PHÓNG ở giữa (sân kim loại 3 × 3) · trái: đài quan sát sao, tháp liên lạc · phải: trạm năng lượng mặt trời, xưởng người máy
//   hàng −2        đường trên của trạm
//   hàng −1 … 1    nhà trạm chính · VÒM KÍNH trồng cây · quảng trường có vệ tinh trưng bày · BÃI ĐÁP có đĩa bay · nhà ở dạng ống
//   hàng 2         đường lớn chạy ngang; hai đường dọc ở cột −5 và cột 5 nối lên đường trên thành một vòng
//   hàng 3 … 5     bãi xe tự hành (trái) · đại lộ từ cổng (cột 0) · bãi tàu nhỏ (phải); hai góc là bãi đá thiên thạch và vườn cây lạ
//   hàng 6, 7      sân đón và CỔNG DỊCH CHUYỂN về phố lớp
// CẦN THÊM Ở MÁY DỰNG: `K.dat` mới đưa `mau` vào hàm vẽ của món. Vệ tinh của kho vũ trụ cần `bay: true` để bỏ giá trưng bày rồi treo lên trời;
//   hiện vệ tinh trong khu đều đứng trên giá (cùng nhu cầu với `mo`, `sang` của kho giao thông đã ghi ở khu/ben-xe.js).
// CẦN THÊM Ở MÁY DỰNG: máy chưa đọc `matSan` (bệ phóng 0,3 · bãi đáp 0,35 · cổng dịch chuyển 0,4) và `loiQua` của món,
//   nên khu tự khai lại các sân cao bằng `K.san` / `K.doc` ở dưới.
// Ghi cho kho vũ trụ (file của chính phiên này, chưa sửa trong đợt đặt món):
//   · ô đường của trạm mới có ô thẳng (`vt-o-duong-tram`, nối T–P) nên khu không dùng được `K.duong`; chỗ rẽ và chỗ giao lát tấm kim loại `vt-o-kim-loai`.
//   · nhãn điểm bấm của công trình `vt-*` đang là mã không dấu (`cua`, `xem-ten-lua`…) nên khu bỏ điểm của món và tự khai `K.diem` có chữ tiếng Việt.
const CHUA = 'Bản thử: chỗ này mới có hình, chưa có cách chơi.'
export const KHU = {
  ma: 'vu-tru', ten: 'Trạm vũ trụ', phu: 'bãi phóng, nhà vòm, xe tự hành',
  kho: ['vu-tru', 'xe'],
  o: [-9, -7, 9, 7],                       // 19 × 15 ô = 114 × 90
  troi: 'troi-cuc-quang',
  nen: (i, j, R) => ['vt-o-trang', Math.floor(R() * 4)], // mặt trăng phẳng, mỗi ô xoay một kiểu; ô có hố thì đặt tay ở mục 9
  mauNgoai: '#cbc8d8',                     // ngoài khu vẫn là mặt trăng
  vao: { x: 0, z: 32.2, huong: Math.PI },
  dung(K) {
    const PI = Math.PI
    const the = (tieuDe, noiDung) => ({ tieuDe, noiDung: noiDung + ' ' + CHUA })
    const den = (x, z, bien) => K.dat('vt-den-tin-hieu', x, z, 0, bien ? { bien, bac: 'bac' } : {}) // đèn tín hiệu; có `bien` thì đội biển tên chỗ đó

    // 1. cổng về phố lớp: cổng dịch chuyển đứng trên sân đón. Hai bậc nền và dốc lên của cổng khai tay vì máy chưa đọc `matSan`.
    K.lat('vt-o-kim-loai', -1, 6, 1, 7)
    K.dat('vt-cong-dich-chuyen', 0, 39, PI, { diem: false })
    K.doc(-1.2, 1.2, 35, 36.35, 0, 0.4, 'D'); K.san(-3.3, 3.3, 35.7, 42.3, 0.2); K.san(-2.65, 2.65, 36.35, 41.65, 0.4)
    K.cong(0, 38.2, 'pho')
    K.bien(6.6, 3.8, 35.2, 3.4, 'Trạm vũ trụ', 'bãi phóng, nhà vòm, xe tự hành', 'bac')
    den(-7.6, 34.6); den(7.6, 43.4); den(-7.6, 43.4)
    K.nguoi('nghe-phi-hanh-gia', -4.6, 33.6, 0.4, { ten: 'Chị phi hành gia', loi: 'Chào em tới trạm vũ trụ. Cổng dịch chuyển sau lưng em đưa em về phố lớp. Đi thẳng là quảng trường, trong cùng là bệ phóng.' })

    // 2. đường của trạm: ô thẳng lát tay (k = 1 là đường chạy dọc), chỗ rẽ và chỗ giao là tấm kim loại
    K.lat('vt-o-duong-tram', -8, 2, 8, 2)                                              // đường lớn
    K.lat('vt-o-duong-tram', -8, -2, 8, -2)                                            // đường trên
    for (const i of [-5, 5]) K.lat('vt-o-duong-tram', i, -1, i, 1, 1)                  // hai đường dọc khép vòng
    K.lat('vt-o-duong-tram', 0, 3, 0, 5, 1)                                            // đại lộ từ cổng lên quảng trường
    for (const [i, j] of [[-8, 2], [-5, 2], [0, 2], [5, 2], [8, 2], [-8, -2], [-5, -2], [0, -2], [5, -2], [8, -2]]) K.o('vt-o-kim-loai', i, j)

    // 3. các sân kim loại
    K.lat('vt-o-kim-loai', -1, -1, 1, 1)                                               // quảng trường
    K.lat('vt-o-kim-loai', -1, -5, 1, -3)                                              // sân bệ phóng
    K.lat('vt-o-kim-loai', 2, -1, 4, 1)                                                // sân bãi đáp
    K.lat('vt-o-kim-loai', -9, 1, -6, 1); K.lat('vt-o-kim-loai', 6, 1, 9, 1)           // sân trước nhà trạm chính, trước nhà ở
    K.lat('vt-o-kim-loai', -5, 3, -3, 4); K.lat('vt-o-kim-loai', 3, 3, 6, 4)           // bãi xe tự hành, bãi tàu nhỏ

    // 4. BỆ PHÓNG (giữa, phía trên)
    K.dat('vt-be-phong', 0, -24, 0, { diem: false })
    K.san(-3.9, 3.9, -27.9, -20.1, 0.3)
    K.diem(0, -19.5, 'Xem tên lửa', the('Bệ phóng', 'Tên lửa lớn đứng trên bệ, có cửa sổ tròn và bốn vây. Tháp đỡ bên cạnh giữ tên lửa đứng thẳng.'))
    den(-6.2, -17.6, 'Bệ phóng'); den(6.2, -17.6); den(-7.4, -31.4); den(7.4, -31.4)
    K.dat('vt-thung-hang', 6.6, -22.4, 0); K.dat('vt-thung-hang', 6.6, -24.2, PI / 2); K.dat('vt-thung-hang', 8.0, -23.2, 0)
    K.dat('vt-binh-duong-khi', -6.6, -26.8, 0); K.dat('vt-binh-duong-khi', -7.6, -26.8, 0); K.dat('vt-binh-duong-khi', -7.1, -25.8, 0)
    K.dat('vt-xe-tu-hanh', 7, -28.2, PI / 2)                                          // xe tiếp hàng cho bệ phóng
    K.nguoi('nghe-tho-xay', 4.2, -18.2, 0.3, { ten: 'Chú kỹ sư bệ phóng', loi: 'Tên lửa lớn đứng trên bệ, tháp đỡ giữ nó thẳng. Chú kiểm từng con ốc trước mỗi chuyến bay.' })

    // 5. phía trên bên trái: đài quan sát sao, tháp liên lạc
    K.dat('vt-dai-quan-sat', -45, -28, 0, { diem: false, bien: 'Đài quan sát sao', bac: 'bac' })
    K.diem(-45, -24.2, 'Vào đài quan sát', the('Đài quan sát sao', 'Mái vòm mở ra một khe, kính lớn bên trong chĩa lên trời.'))
    K.dat('vt-kinh-vien-vong', -39.6, -24.6, 0); K.dat('vt-kinh-vien-vong', -37.4, -23.4, 0)
    K.diem(-38.5, -21.6, 'Ngắm sao', the('Kính viễn vọng', 'Hai kính nhỏ đặt ngoài trời cho ai cũng ngắm được.'))
    K.nguoi('nghe-khoa-hoc', -42.4, -21.8, 0.5, { ten: 'Bác nhà khoa học', loi: 'Trên này không có mây nên sao hiện rất rõ. Đêm nào bác cũng ghi lại chỗ sao băng bay qua.' })
    K.dat('vt-thap-lien-lac', -24, -27, 0, { diem: false })
    K.diem(-21.1, -24.4, 'Xem tủ máy', the('Tháp liên lạc', 'Tháp cao nhất trạm, trên đỉnh có chảo thu sóng. Tủ máy dưới chân tháp giữ liên lạc với các tàu đang bay.'))
    den(-29.2, -21.4, 'Tháp liên lạc')
    K.dat('vt-ve-tinh', -17.4, -21.2, 0, { nhan: 'Xem vệ tinh cũ', the: 'Vệ tinh cũ đã về hưu, đặt trên giá cạnh tháp liên lạc. ' + CHUA })

    // 6. phía trên bên phải: trạm năng lượng mặt trời, xưởng người máy
    K.dat('vt-tram-mat-troi', 22, -26, 0, { diem: false, bien: 'Trạm năng lượng mặt trời', bac: 'bac' })
    K.diem(22, -21.8, 'Xem tấm pin', the('Trạm năng lượng mặt trời', 'Ba dãy pin hứng nắng, điện chạy về cả trạm.'))
    K.dat('vt-xuong-nguoi-may', 43, -26, 0, { diem: false, bien: 'Xưởng người máy', bac: 'bac' })
    K.diem(41.8, -23.2, 'Vào xưởng', the('Xưởng người máy', 'Người máy của trạm được lắp và sửa ở đây.'))
    K.diem(46.9, -22.7, 'Xem tay máy', the('Tay máy', 'Tay máy trước xưởng nhấc được những món nặng.'))
    K.dat('vt-nguoi-may-giup-viec', 36.4, -20.6, 0); K.dat('vt-nguoi-may-giup-viec', 50.6, -20.2, -PI / 2); K.dat('vt-nguoi-may-bay', 34.4, -24.4, 0)
    K.dat('vt-thung-hang', 50.8, -24.6, 0); K.dat('vt-thung-hang', 52.2, -25.6, PI / 2)
    K.nguoi('lon-sua-xe', 39, -20.2, -0.3, { ten: 'Chú thợ máy', loi: 'Xưởng này lắp và sửa người máy. Bạn người máy giúp việc đi bằng bánh, bạn người máy bay thì có hai cánh quạt.' })

    // 7. dải giữa, từ trái sang phải: nhà trạm chính · vòm kính · quảng trường · bãi đáp · nhà ở
    K.dat('vt-tram-vu-tru', -45, -3, 0, { diem: false, bien: 'Nhà trạm chính', bac: 'bac' })
    K.diem(-45, 1.3, 'Vào nhà trạm chính', the('Nhà trạm chính', 'Chỗ cả đội làm việc: phòng điều khiển ở giữa, hai cánh hai bên.'))
    K.dat('vt-co-cam', -50.6, 5.2, 0); K.dat('vt-co-cam', -39.4, 5.2, 0); den(-53.6, 7.4); den(-36.4, 7.4)
    K.nguoi('nghe-bac-si', -41.4, 4.4, 0.2, { ten: 'Cô bác sĩ của trạm', loi: 'Nhà trạm chính là chỗ cả đội làm việc. Ai mới bay lên cũng ghé phòng cô khám một lượt.' })

    K.dat('vt-vom-kinh', -18, -2, 0, { diem: false, bien: 'Vòm kính trồng cây', bac: 'bac' })
    K.diem(-18, 3.1, 'Vào vòm kính', the('Vòm kính trồng cây', 'Trong vòm có đất, có nước, có đèn nên cây vẫn lớn.'))
    K.diem(-22.5, 0.9, 'Xem bồn nước', the('Bồn nước', 'Bồn nước tưới cho cây trong vòm.'))
    for (const [x, z, s] of [[-25.2, 5.4, 1.1], [-11.2, 5.2, 0.95], [-25.6, -7.2, 1], [-10.8, -7.4, 1.15], [-12.4, -5.4, 0.8]]) K.dat('vt-cay-la', x, z, 0, { s })
    K.dat('vt-pha-le', -24.2, 7.2, 0); K.dat('vt-pha-le', -10.2, 2.4, 0, { s: 0.8 }); K.dat('vt-cay-la', -26.8, -1.2, 0, { s: 0.85 }); K.dat('vt-pha-le', -26.2, 2.2, 0, { s: 0.7 }); K.dat('vt-cay-la', -10.6, -1.8, 0, { s: 0.7 })
    K.nguoi('nghe-nong-dan', -14.4, 4.8, 0.3, { ten: 'Cô trồng cây', loi: 'Trong vòm kính có đất, có nước, có đèn nên cây vẫn lớn. Rau của cả trạm hái từ đây.' })

    K.dat('vt-ve-tinh', 0, -1.2, 0, { nhan: 'Xem vệ tinh', the: 'Vệ tinh đặt trên giá giữa quảng trường để mọi người ngắm: thân bọc lá vàng, hai cánh pin, một chảo thu sóng. ' + CHUA })
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) den(sx * 7.6, sz * 7.6)
    K.dat('vt-co-cam', -3.4, -5.2, 0); K.dat('vt-co-cam', 3.4, -5.2, 0)
    K.dat('vt-ghe-bay', -6, 4.2, 0); K.dat('vt-ghe-bay', -3.6, 4.2, 0); K.dat('vt-nguoi-may-giup-viec', 5.2, -3.6, 0); K.dat('vt-nguoi-may-bay', 6.4, 5.2, 0)
    K.dat('vt-kinh-vien-vong', -5.6, -3.4, 0); K.dat('vt-thung-hang', 6.8, 0.6, 0)
    K.nguoi('dip-sieu-nhan', 3, 3.6, -0.4, { ten: 'Bạn nhỏ thăm trạm', loi: 'Tớ lên đây xem tên lửa. Giữa quảng trường có một cái vệ tinh để mọi người ngắm.' })

    K.dat('vt-bai-dap', 18, -1, 0, { diem: false, bien: 'Bãi đáp', bac: 'bac' })
    K.san(14.1, 21.9, -4.9, 2.9, 0.35)
    K.dat('xe-dia-bay', 18, -1, 0, { y: 0.35 })                                         // đĩa bay vừa đáp
    K.diem(18, 5, 'Lên bãi đáp', the('Bãi đáp', 'Tàu nào về cũng hạ xuống vòng tròn giữa sân. Đĩa bay vừa đáp xong.'))
    K.diem(13.3, -4.1, 'Xem đài điều khiển', the('Đài điều khiển', 'Buồng kính trên cao nhìn được cả bãi đáp.'))
    K.nguoi('he-may-moc', 24.6, 5.4, -0.5, { ten: 'Anh điều khiển bay', loi: 'Tàu nào về cũng hạ đúng vòng tròn giữa sân. Đĩa bay vừa đáp xong, đang chờ tiếp liệu.' })

    K.dat('vt-nha-ong', 45, -3, 0, { diem: false, bien: 'Nhà ở của đội bay', bac: 'bac' })
    K.diem(45, 1, 'Vào nhà ở', the('Nhà ở của đội bay', 'Mấy cái ống nối vào nhau, trong đó có bếp và giường.'))
    K.dat('vt-ghe-bay', 38.4, 5.6, 0); K.dat('vt-binh-duong-khi', 51.6, 1.2, 0); K.dat('vt-binh-duong-khi', 52.6, 1.2, 0); den(36.4, 7.4); den(53.6, 7.4)
    K.dat('vt-cay-la', 37, -6.4, 0, { s: 0.9 }); K.dat('vt-pha-le', 53.2, -6.6, 0)
    K.nguoi('nghe-dau-bep', 49.4, 4.8, -0.3, { ten: 'Chú đầu bếp', loi: 'Nhà ở là mấy cái ống nối vào nhau, trong đó có bếp và giường. Hôm nay bếp trạm nấu canh rau hái từ vòm kính.' })

    // 8. dải dưới: bãi xe tự hành (trái) · đại lộ có cờ (giữa) · bãi tàu nhỏ (phải)
    K.dat('vt-xe-tu-hanh', -30, 19.6, 0); K.dat('vt-xe-tu-hanh', -26.4, 19.6, 0); K.dat('vt-xe-cho-da', -22.2, 19.8, 0)
    K.dat('vt-thung-hang', -17.4, 18.2, 0); K.dat('vt-thung-hang', -17.4, 20, PI / 2); K.dat('vt-nguoi-may-giup-viec', -20.4, 24.8, 0); K.dat('vt-thung-hang', -17.6, 25.2, 0); K.dat('vt-binh-duong-khi', -31.6, 25.4, 0); K.dat('vt-binh-duong-khi', -30.6, 25.4, 0)
    den(-16.2, 16.2, 'Bãi xe tự hành'); den(-31.8, 16.2)
    K.diem(-26.4, 23.8, 'Xem xe tự hành', the('Bãi xe tự hành', 'Xe tự hành sáu bánh chạy được trên mặt đất gồ ghề. Xe chở đá mang đá thiên thạch về trạm.'))
    K.dat('vt-xe-tu-hanh', -24.4, 13.3, PI / 2); K.dat('vt-xe-cho-da', 36, 10.7, -PI / 2)   // hai xe đang chạy trên đường lớn, mỗi xe một làn

    for (const z of [17.4, 23.4, 29.4]) for (const s of [-1, 1]) K.dat('vt-co-cam', s * 4.6, z, 0)
    for (const z of [20.4, 26.4]) for (const s of [-1, 1]) den(s * 4.6, z)

    K.dat('vt-tau-con-thoi', 19.6, 20.4, 0); K.dat('vt-tau-con-thoi', 27.4, 20.4, 0); K.dat('xe-ten-lua', 33.4, 19, 0); K.dat('xe-ten-lua', 36.6, 21.4, 0)
    K.dat('xe-van-bay', 20, 25.4, PI / 2); K.dat('xe-van-bay', 23, 25.4, PI / 2); K.dat('xe-van-bay', 26, 25.4, PI / 2)
    den(16.2, 16.2, 'Bãi tàu nhỏ'); den(37.8, 16.2)
    K.diem(23.5, 23.8, 'Xem tàu con thoi', the('Bãi tàu nhỏ', 'Hai tàu con thoi, hai tên lửa nhỏ và mấy tấm ván bay đỗ ở đây, chờ chuyến đi gần.'))

    // 9. mặt trăng quanh trạm: ô có hố, bãi đá thiên thạch, vườn cây lạ, đồ rải
    const HO = [[-9, -6, 0], [-6, -7, 1], [-3, -6, 2], [3, -7, 3], [6, -7, 0], [9, -6, 1], [-8, 4, 2], [-7, 6, 0], [-9, 7, 3], [-3, 6, 1], [-2, 4, 0], [2, 5, 2], [4, 6, 3], [8, 5, 1], [7, 7, 0], [9, 3, 2], [9, -3, 3]]
    for (const [i, j, k] of HO) { K.o('vt-o-trang-ho', i, j, k); K.cam(i * 6 - 2.6, i * 6 + 2.6, j * 6 - 2.6, j * 6 + 2.6) }
    K.dat('vt-xe-cho-da', -45.4, 27.6, PI / 2); K.dat('vt-thien-thach', -41.2, 26.8, 0); K.dat('vt-thien-thach', -40.2, 29.4, 0, { s: 1.3 }); K.dat('vt-thien-thach', -43.6, 31.2, 0, { s: 0.8 })
    K.diem(-44.4, 23.8, 'Xem bãi đá', the('Bãi đá thiên thạch', 'Đá rơi từ trời xuống nằm rải cả một góc. Xe chở đá đến lấy từng tảng về trạm.'))
    K.dat('vt-xe-tu-hanh', -12.6, -38.6, -PI / 2); K.dat('vt-co-cam', -15.6, -40.6, 0); K.dat('vt-co-cam', 31.4, -39.4, 0); K.dat('xe-ten-lua', 34.6, -38.2, 0)   // một xe đi thăm dò, một tên lửa nhỏ đáp ngoài rìa
    K.cam(-9, 9, 15, 45); K.cam(-36, -14, -34, -16); K.cam(-52, -34, -22, -15)
    K.cam(-51, 51, 9, 15); K.cam(-51, 51, -15, -9); K.cam(-9, 27, -9, 9); K.cam(-9, 9, -33, -15)                  // đồ rải không rơi lên đường và sân kim loại
    K.cam(-57, -33, 3, 9); K.cam(33, 57, 3, 9); K.cam(-33, -15, 15, 27); K.cam(15, 39, 15, 27)
    K.rac(['vt-thien-thach', 'vt-thien-thach', 'vt-pha-le'], 16, [-56, -35, 16, 44], { s: [0.7, 1.4], cach: 1.6 })
    K.rac(['vt-cay-la', 'vt-cay-la', 'vt-pha-le'], 16, [40, 56, 29, 44], { s: [0.8, 1.3], cach: 1.4 })
    K.rac(['vt-thien-thach', 'vt-pha-le', 'vt-cay-la'], 26, [-56, 56, -44, -34], { s: [0.7, 1.4], cach: 1.8 })
    K.rac(['vt-thien-thach', 'vt-pha-le'], 8, [-14, -4, 16, 32], { s: [0.6, 1], cach: 1.6 }); K.rac(['vt-pha-le', 'vt-cay-la'], 8, [5, 14, 16, 32], { s: [0.7, 1.1], cach: 1.6 })
    K.rac(['vt-thien-thach', 'vt-pha-le'], 8, [-56, -34, -20, -11], { s: [0.6, 1.1], cach: 1.8 }); K.rac(['vt-thien-thach', 'vt-pha-le'], 8, [28, 56, -18, -11], { s: [0.6, 1.1], cach: 1.8 })
    K.dat('vt-co-cam', -26.4, 34.6, 0); K.dat('vt-kinh-vien-vong', -24.2, 36.2, 0); K.dat('vt-ve-tinh', 17.6, 36.6, 0, { diem: false })
    K.rac(['vt-thien-thach', 'vt-pha-le', 'vt-cay-la'], 10, [-34, -10, 29, 44], { s: [0.7, 1.2], cach: 1.8 }); K.rac(['vt-pha-le', 'vt-cay-la', 'vt-thien-thach'], 10, [10, 39, 29, 44], { s: [0.7, 1.2], cach: 1.8 })
    K.rac('vt-ho-thien-thach', 14, [-56, 56, -44, 44], { s: [0.7, 1.2], cach: 2.4, chan: false, xoay: false })

    // 10. trên trời: chùm sao, sao băng, một đĩa bay đang lượn
    K.dat('troi-sao', -34, -68, 0, { y: 32, s: 3, chan: false }); K.dat('troi-sao', 30, -72, 0, { y: 38, s: 3.4, chan: false }); K.dat('troi-sao', 70, -60, 0, { y: 30, s: 2.6, chan: false })
    K.dat('troi-sao-bang', -4, -70, 0, { y: 42, s: 3, chan: false }); K.dat('troi-sao-bang', -72, -56, 0, { y: 32, s: 2.4, chan: false })
    K.dat('xe-dia-bay', -50, 43, 0.6, { y: 9, chan: false, diem: false })
  },
}
