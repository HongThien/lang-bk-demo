// KHU BẾN XE VÀ NHÀ GA — Làng BK. File của phiên lang-xe. Luật: khu/CACH-DAT.md. Xem: http://localhost:<cổng>/?khu=ben-xe&nhe=0
// Bố cục (ô = 6; +z là phía dưới, phía máy quay):
//   hàng −7        đường vòng phía trên, nối đầu bắc của cầu vượt (cột −6) với đường qua chắn tàu (cột 6)
//   hàng −6, −5    bãi sửa đường ray (trái) · đường ray nhánh có tàu đỗ chờ (phải)
//   hàng −4        ĐƯỜNG RAY chạy suốt khu: chui hầm ở mép trái, chui gầm cầu vượt ở cột −6, cắt đường bộ có chắn tàu ở cột 6
//   hàng −3 … −1   NHÀ GA ở giữa, hai sân ga hai bên, sân trước nhà ga lát gạch
//   hàng 0, 1      BẾN XE BUÝT (trái) · BÃI XE đạp, xe máy, ô tô (phải)
//   hàng 2         đường lớn chạy ngang; NGÃ TƯ có đèn và biển báo ở cột 0
//   hàng 3 … 5     vỉa hè, tiệm sửa xe, trạm rửa xe, quán nước, sân trực thăng
//   hàng 6, 7      phố dưới và CỔNG về phố lớp
// CẦN THÊM Ở MÁY DỰNG: `K.dat` mới đưa `mau` vào hàm vẽ của món. Chắn tàu (`mo` = góc nâng cần) và đèn tín hiệu (`sang` = đèn nào sáng) của kho giao thông
//   cần một chỗ truyền tuỳ chọn riêng của món (ví dụ `tuy.o = { mo: 1.5 }`); hiện cần chắn luôn hạ ngang và đèn sáng cả ba màu.
// CẦN THÊM Ở MÁY DỰNG: món của kho giao thông khai chỗ cao bằng `matSan` / `matCau`, `loiDi` [x0, x1, z0, z1, y], `thang`, `doc`, `loiQua` + `caoThong`;
//   máy dựng chưa đọc các trường này nên khu phải tự khai lại bằng `K.san` / `K.doc` (sân ga, cầu vượt, cầu dẫn, sân trực thăng ở dưới).
//   `loiDi` có số thứ năm (độ cao) đang bị máy hiểu là lối đi trên mặt nước: vô hại nhưng nên tách.
const CHUA = 'Bản thử: chỗ này mới có hình, chưa có cách chơi.'
export const KHU = {
  ma: 'ben-xe', ten: 'Bến xe và nhà ga', phu: 'xe buýt, tàu hoả, bãi xe',
  kho: ['giao-thong', 'xe', 'cong-trinh', 'cua-hang', 'trang-tri', 'cay'],
  o: [-9, -7, 9, 7],                       // 19 × 15 ô = 114 × 90
  troi: 'troi-sang-som',
  nen: ['dat-co', 'dat-co', 'dat-co', 'dat-co-hoa'],
  vao: { x: 0, z: 36.4, huong: Math.PI },
  dung(K) {
    const PI = Math.PI, YR = K.kho['giao-thong'].Y_RAY // đỉnh thanh ray: tàu đặt lên ray thì nâng chừng này

    // 1. cổng về phố lớp
    K.dat('cong-vung-khac', 0, 42, PI, { diem: false })
    K.cong(0, 39.4, 'pho')
    K.bien(7.2, 4.3, 41.2, 3.4, 'Bến xe và nhà ga', 'xe buýt, tàu hoả, bãi xe', 'vang')
    K.nguoi('lon-bao-ve', 4.5, 38.4, -0.5, { ten: 'Bác bảo vệ', loi: 'Cổng này về phố lớp của cháu. Đi thẳng là ngã tư có đèn, qua ngã tư là bến xe buýt, trong cùng là nhà ga.' })

    // 2. đường bộ (máy tự nối). Ô đường nằm cạnh nhau thành mảng thì ra sân nhựa liền: sân bến xe buýt.
    K.duong([[0, 8], [0, 4]]); K.duong([[0, 3], [0, 3]], 'duong-vach'); K.duong([[0, 2], [0, -1]]) // trục giữa: cổng → ngã tư → bãi quay đầu trước nhà ga
    K.duong([[-10, 2], [-8, 2]]); K.duong([[-7, 2], [-7, 2]], 'duong-vach'); K.duong([[-6, 2], [6, 2]])
    K.duong([[7, 2], [7, 2]], 'duong-vach'); K.duong([[8, 2], [10, 2]])                           // đường lớn, chạy ra ngoài hai mép khu
    K.duong([[-4, 6], [4, 6]])                                                                     // phố dưới
    K.duong([[-6, 1], [-6, -2]])                 // lên cầu vượt; ô (−6, −2) nằm khuất dưới chân cầu dẫn (để ô (−6, −1) ra đường thẳng)
    K.duong([[-6, -6], [-6, -7]]); K.duong([[-6, -7], [6, -7]]); K.duong([[6, -7], [6, -5]])       // xuống cầu, đường vòng phía trên
    K.duong([[6, -4], [6, -4]], 'gt-ray-cat-duong')                                                // đường bộ cắt đường ray
    K.duong([[6, -3], [6, 1]])
    K.duong([[-5, 1], [-1, 1]]); K.duong([[-5, 0], [-1, 0]])                                       // sân bến xe buýt
    K.duong([[1, 1], [5, 1]], 'duong-bai-do')                                                      // dãy ô đỗ ô tô, đầu xe quay lên trên

    // 3. đường ray: tuyến chính hàng −4, một nhánh rẽ lên hàng −5 cho tàu đỗ chờ
    K.lat('gt-ray-thang', -9, -4, 9, -4)
    K.o('gt-ray-re-nhanh', 1, -4, 2); K.o('gt-ray-cong', 1, -5, 0); K.lat('gt-ray-thang', 2, -5, 4, -5)
    K.dat('gt-ham-chui', -54, -24, PI / 2, { diem: false })                                        // tàu chui hầm ở mép trái khu
    K.dat('xe-dau-tau', 26.6, -24, PI / 2, { y: YR }); for (const x of [22.5, 18.4, 14.3, 10.2]) K.dat('xe-toa-tau', x, -24, PI / 2, { y: YR }) // tàu vừa rời sân ga bên phải, đầu tàu sắp tới chỗ chắn
    K.dat('xe-dau-tau', 14.2, -30, -PI / 2, { y: YR }); K.dat('xe-toa-tau', 18.3, -30, -PI / 2, { y: YR }); K.dat('xe-toa-tau', 22.4, -30, -PI / 2, { y: YR })
    K.dat('gt-coc-tieu-rao', 28.2, -30, PI / 2)                                                    // chặn cuối đường ray nhánh
    K.diem(18.3, -27, 'Xem tàu đỗ chờ', { tieuDe: 'Đường ray nhánh', noiDung: 'Đầu tàu và hai toa đỗ chờ ở đường ray nhánh. ' + CHUA })

    // 4. cầu vượt qua đường ray (cột −6): cầu dẫn nam → đoạn cầu → cầu dẫn bắc. Chỗ cao khai tay vì máy chưa đọc `doc`, `matCau` của món.
    K.dat('gt-doc-cau-vuot', -36, -15, PI / 2); K.dat('gt-cau-vuot', -36, -24, PI / 2); K.dat('gt-doc-cau-vuot', -36, -33, -PI / 2)
    K.doc(-38.7, -33.3, -21, -9, 0, 4, 'X'); K.san(-38.7, -33.3, -27, -21, 4, { cau: true }); K.doc(-38.7, -33.3, -39, -27, 0, 4, 'D')
    K.diem(-36, -24, 'Ngắm tàu từ cầu vượt', { tieuDe: 'Cầu vượt', noiDung: 'Đường bộ đi vòng lên cầu, tàu chạy bên dưới. Đứng trên cầu nhìn được cả nhà ga. ' + CHUA }, 2.6)
    K.cam(-40, -32, -40, -8)

    // 5. chỗ đường bộ cắt đường ray (cột 6): hai cần chắn, đèn, gờ giảm tốc
    K.dat('gt-chan-tau', 35.2, -22, 0); K.dat('gt-chan-tau', 36.8, -26, PI)
    K.dat('gt-den-tin-hieu', 39.6, -19.6, 0); K.dat('gt-den-tin-hieu', 32.4, -28.4, PI)
    K.dat('gt-go-giam-toc', 36, -16.5, 0); K.dat('gt-go-giam-toc', 36, -32.5, 0)
    K.dat('gt-bien-dung-lai', 39.5, -13.5, 0); K.dat('gt-bien-dung-lai', 32.5, -35.5, PI)

    // 6. nhà ga và hai sân ga; tim đường ray ở z = −24 theo `ray.z` khai trong món
    K.lat('dat-via-he', -4, -3, 4, -3); K.lat('dat-gach', -4, -2, 4, -1); K.o('dat-quang-truong', -2, -2); K.o('dat-quang-truong', 2, -2)
    K.cam(-27, 27, -21, -3); K.cam(-57, 57, -27.5, -20.5); K.cam(0, 28.5, -33.5, -27)
    K.dat('gt-nha-ga', 0, -18.25, 0, { bien: 'Nhà ga', bac: 'vang', the: 'Nhà ga tàu hoả: phòng vé ở cửa trước, hiên chờ ở phía sau sát đường ray. ' + CHUA })
    for (const s of [-1, 1]) {
      const x = s * 15.5, z = -21.3
      const sg = K.dat('gt-san-ga', x, z, 0, { the: 'Sân ga có mái: lên bằng dốc ở hai đầu, đứng sau vạch vàng mà chờ tàu. ' + CHUA })
      K.san(x - 4.8, x + 4.8, z - 1.6, z + 1.6, 0.6); K.doc(x + 4.8, x + 6, z - 1.6, z + 1.6, 0, 0.6, 'T'); K.doc(x - 6, x - 4.8, z - 1.6, z + 1.6, 0, 0.6, 'P')
      const cho = sg.cho('choDung')[s < 0 ? 0 : 2]
      K.nguoi(s < 0 ? 'nu-di-choi' : 'nam-mua-he', cho.x, cho.z, PI, { y: cho.y })                 // khách chờ tàu trên sân ga
    }
    K.nguoi('lon-ban-hang', -2.6, -12.4, 0.3, { ten: 'Cô bán vé', loi: 'Phòng vé ở ngay cửa này. Tàu đang đỗ sau nhà ga, cháu vòng ra sân ga mà xem.' })
    K.dat('cot-dong-ho', -5.6, -10.4, 0); K.dat('cot-co', 5.6, -10.4, 0)
    K.dat('bang-tin', 10.4, -12.6, 0, { nhan: 'Xem bảng giờ tàu', the: 'Bảng giờ tàu của nhà ga. Bản thử để trống, chưa có chuyến nào.' })
    K.dat('may-ban-nuoc', -10.2, -12.8, 0)
    for (const [x, z, ry] of [[-17, -7.2, 0], [-10.5, -4.2, PI], [10.5, -4.2, PI], [17, -7.2, 0]]) K.dat('ghe-da', x, z, ry)
    for (const [x, z] of [[-22.5, -4.2], [22.5, -4.2], [-22.5, -12.4], [22.5, -12.4]]) K.dat('bon-hoa', x, z, 0)
    for (const [x, z] of [[-26, -3.8], [26, -3.8], [-26, -14.6], [26, -14.6], [-4.2, -3.8], [4.2, -3.8]]) K.dat('den-duong', x, z, 0)
    K.dat('thung-rac', -14.2, -13.6, 0); K.dat('xe-day-hang-rong', 15.6, -9.6, -0.5)

    // 7. bến xe buýt: nhà chờ lớn có xe đang đón khách, bốn xe đỗ chờ hai bên
    const tram = K.dat('tram-xe-buyt-lon', -18, -0.4, 0, { bien: 'Bến xe buýt', bac: 'bac', the: 'Nhà chờ của bến xe buýt. Xe đỗ sát thềm, khách lên ở cửa trước. ' + CHUA })
    for (const p of tram.cho('choXe')) K.dat('xe-buyt', p.x, p.z, p.ry)
    for (const x of [-30.6, -27.2, -8.8, -5.4]) K.dat('xe-buyt', x, 0.4, 0)
    K.nguoi('dip-dong-phuc-bk', -23.2, 1.0, 0.4, { ten: 'Bạn chờ xe buýt', loi: 'Tớ chờ xe về phố lớp. Xe đỗ ngay trước nhà chờ này.' })
    K.nguoi('nam-dao-pho', -24.6, 4.6, 0.9, { ten: 'Bác tài xe buýt', loi: 'Xe của bác đỗ chờ ở dãy bên trái. Tới giờ thì bác đánh xe ra trước nhà chờ đón khách.' })
    K.dat('bien-chi-duong', -3.9, -3.9, 0)

    // 8. bãi xe: dãy ô đỗ ô tô (ô đất có vạch), bãi xe đạp, bãi xe máy, nhà xe có mái
    K.lat('dat-via-he', 1, 0, 5, 0); K.cam(3, 33, -3.5, 3)
    for (const [x, ma] of [[4.5, 'xe-o-to-con'], [7.5, 'xe-ban-tai'], [13.5, 'xe-o-to-con'], [19.5, 'xe-san-gon'], [22.5, 'xe-o-to-con'], [28.5, 'xe-dua-thu'], [31.5, 'xe-ban-tai']]) K.dat(ma, x, 5.7, PI)
    const bxd = K.dat('gt-bai-xe-dap', 8.4, -0.8, 0, { bien: 'Bãi xe đạp', the: 'Bãi gửi xe đạp có mái: dựng xe vào giữa hai vòng khoá. ' + CHUA })
    bxd.cho('choXe').forEach((p, n) => K.dat(['xe-dap', 'xe-dap-gio', 'xe-dap-dia-hinh', 'xe-dap-mini'][n], p.x, p.z, p.ry, { chan: false }))
    const bxm = K.dat('gt-bai-xe-dap', 15.6, -0.8, 0, { bien: 'Bãi xe máy', nhan: 'Gửi xe máy', the: 'Bãi gửi xe máy và xe điện. ' + CHUA })
    bxm.cho('choXe').forEach((p, n) => K.dat(['xe-tay-ga', 'xe-so', 'xe-may-dien', 'xe-dien-nho'][n], p.x, p.z, p.ry, { chan: false }))
    const nx = K.dat('gt-bai-do-xe', 26.6, -0.4, 0, { the: 'Nhà xe có mái pin mặt trời, ba chỗ đỗ. ' + CHUA })
    nx.cho('choXe').forEach((p, n) => { if (n !== 1) K.dat(['xe-cuu-thuong', '', 'xe-o-to-con'][n], p.x, p.z, p.ry, { chan: false }) })
    K.dat('gt-tru-sac', 20.2, -1.6, 0); K.dat('xe-dap-dien', 20.9, 0.2, PI, { chan: false })
    K.dat('gt-bien-do-xe', 33.4, 3.6, PI / 2); K.dat('gt-bien-xe-dap', 4.2, 2.3, -PI / 2)
    K.nguoi('lon-dua-thu', 29.9, 9.2, 2.6, { ten: 'Chú đưa thư', loi: 'Thư của cả làng đi chuyến tàu sáng. Chú chở ra ga bằng chiếc xe đỗ ở kia.' })

    // 9. ngã tư có đèn: bốn đèn cho xe ở bốn góc, hai đèn cho người đi bộ ở vạch qua đường, biển báo dọc trục giữa
    K.dat('gt-den-tin-hieu', 3.6, 15.5, 0); K.dat('gt-den-tin-hieu', -3.6, 8.5, PI); K.dat('gt-den-tin-hieu', -3.6, 15.5, -PI / 2); K.dat('gt-den-tin-hieu', 3.6, 8.5, PI / 2)
    K.dat('gt-den-di-bo', -3.5, 20.2, PI / 2); K.dat('gt-den-di-bo', 3.5, 20.2, -PI / 2)
    K.dat('gt-bien-tre-em', 3.6, 25.5, 0); K.dat('gt-bien-di-cham', -3.6, 31.4, 0); K.dat('gt-go-giam-toc', 0, 23.4, 0)
    K.dat('gt-bien-dung-lai', -3.5, 39.6, -PI / 2); K.dat('gt-bien-dung-lai', 3.5, 32.6, PI / 2)
    K.dat('gt-guong-cau-loi', -36, 15.7, PI); K.dat('gt-cot-cay-so', -51, 15.8, 0); K.dat('gt-cot-cay-so', 51, 15.8, 0)
    K.dat('gt-bien-di-cham', -45.4, 8.3, PI / 2); K.dat('gt-bien-tre-em', 45.4, 15.7, -PI / 2)
    K.diem(5.2, 17.6, 'Xem ngã tư', { tieuDe: 'Ngã tư có đèn', noiDung: 'Bốn đèn cho xe, hai đèn cho người đi bộ. Qua đường thì đi trên vạch trắng. ' + CHUA })

    // 10. dãy phía dưới: vỉa hè có cây, tiệm sửa xe, trạm rửa xe, quán nước, sân trực thăng
    K.lat('dat-via-he', -5, 3, -1, 3); K.lat('dat-via-he', 1, 3, 5, 3); K.cam(-33, 33, 15, 21)
    for (const x of [-30, -24, -18, -12, 12, 18, 24, 30]) K.dat('cay-hoa-sua', x, 19.2, K.giua(0, 6), { s: 0.9 })
    for (const x of [-27, -15, 15, 27]) K.dat('den-duong', x, 16, 0)
    K.dat('tram-xe', -8.4, 16.6, PI, { the: 'Trạm chờ xe buýt bên đường lớn. ' + CHUA, nhan: 'Chờ xe ở trạm' }); K.dat('ghe-da', 21, 17.4, PI); K.dat('thung-rac', 7.4, 16.4, PI)
    K.dat('ch-sua-xe', -13, 27.4, 0, { bien: 'Tiệm sửa xe', bac: 'dong', nhan: 'Vào tiệm sửa xe', the: 'Tiệm sửa xe: bơm lốp, vá săm, thay dầu cho xe đạp, xe máy và ô tô. ' + CHUA })
    K.nguoi('lon-sua-xe', -8.3, 31.4, 0.6, { ten: 'Chú sửa xe', loi: 'Xe đạp, xe máy hay ô tô, hỏng đâu chú xem đấy. Bản thử thì tiệm mới có hình thôi cháu.' })
    const rua = K.dat('gt-tram-rua-xe', -25.4, 28.4, 0, { bien: 'Trạm rửa xe', the: 'Xe chạy vào từ phía trước: qua cổng phun nước, hai chổi lăn, rồi vào khoang sấy. ' + CHUA })
    for (const p of rua.cho('choXe')) K.dat('xe-o-to-con', p.x, p.z, p.ry, { chan: false })
    K.dat('ch-quan-nuoc', 10.6, 27.6, 0, { bien: 'Quán nước', nhan: 'Ghé quán nước', the: 'Quán nước vỉa hè cho khách chờ xe, chờ tàu. ' + CHUA })
    K.nguoi('lon-ban-nuoc', 14.6, 31.6, -0.4, { ten: 'Bà bán nước', loi: 'Chờ xe thì ngồi đây uống cốc nước đã cháu. Tàu về là nghe còi ngay.' })
    const tt = K.dat('gt-san-truc-thang', 26, 26.6, 0, { bien: 'Sân trực thăng', the: 'Sân đỗ trực thăng: lên bằng bậc ở phía trước. ' + CHUA })
    K.san(22.6, 29.4, 23.2, 30, 0.5)
    for (const p of tt.cho('choXe')) K.dat('xe-truc-thang', p.x, p.z, p.ry, { y: p.y })
    K.dat('xe-tay-ga', -6.2, 31.2, 0.4); K.dat('xe-dap', 5.2, 31.4, -0.3); K.dat('xe-giao-hang', 16.2, 34.2, PI / 2 + 0.2)

    // 11. hai bên: làn tập xe đạp (trái), vườn nghỉ (phải), bãi sửa đường ray (trên)
    K.lat('duong-xe-dap', -9, 0, -7, 0); K.cam(-57, -39, -3.2, 3.2)
    K.dat('xe-dap-banh-phu', -47, 0.2, PI / 2); K.dat('xe-ba-banh', -51.5, -0.3, PI / 2); K.dat('xe-truot-day', -43, 0.4, -PI / 2)
    K.dat('coc-tieu', -40.2, -2.2, PI / 2); K.dat('gt-bien-xe-dap', -40.4, 3.5, PI / 2)
    K.dat('gia-xe-dap', -52.6, 5.2, 0); K.dat('xe-dap-mini', -53.3, 5.2, PI, { chan: false }); K.dat('xe-dap-gap', -51.9, 5.2, PI, { chan: false }); K.dat('ghe-da', -46.5, 5.4, PI); K.dat('ghe-da', -46.5, -5.4, 0)
    K.diem(-47, 2.6, 'Xem làn tập xe đạp', { tieuDe: 'Làn tập xe đạp', noiDung: 'Một làn riêng cho các bạn nhỏ tập xe: xe có bánh phụ, xe ba bánh, xe trượt. ' + CHUA })
    K.dat('gian-hoa', 47, -6, 0); K.dat('ghe-da', 44, -2.6, 0); K.dat('ghe-da', 50, -2.6, 0); K.dat('voi-nuoc', 53, -6.4, -PI / 2); K.dat('tram-xe', 46, 7.6, 0)
    K.dat('xe-cau', -20, -33.2, PI / 2); K.dat('xe-tai-nho', -11, -33.6, -PI / 2 + 0.2)
    K.dat('gt-coc-tieu-rao', -25.5, -29.2, 0); K.dat('gt-coc-tieu-rao', -15, -29.2, 0); K.dat('gt-bien-cong-truong', -6.4, -30.2, 0.3); K.dat('gt-bien-cam-vao', -30.4, -36.6, PI)
    K.cam(-31, -4, -38.5, -27)
    K.nguoi('nghe-tho-xay', -15.4, -31.2, 0.2, { ten: 'Chú thợ đường ray', loi: 'Đội chú sửa đường ray đoạn này. Xe cẩu với xe tải của đội đỗ ngay sau lưng chú.' })

    // 12. cây, bụi, hoa, mây
    K.rac(['cay-tan-tron', 'cay-tan-tron', 'cay-bang', 'cay-hoa-sua', 'cay-phuong', 'cay-xoai'], 46, [-57, 57, -45, 45], { s: [0.9, 1.3], cach: 2.2 })
    K.rac(['cay-bui-tron', 'cay-bui-hoa', 'cay-hoa-cuc', 'cay-hoa-tulip', 'cay-da-nho', 'cay-bui-co'], 50, [-57, 57, -45, 45], { s: [0.8, 1.1], cach: 0.9 })
    for (const [x, z, y] of [[-38, -62, 30], [14, -74, 34], [52, -56, 28]]) K.dat(K.pick(['troi-may-bong', 'troi-may-dai']), x, z, 0, { y, s: 3.2, chan: false })
  },
}
