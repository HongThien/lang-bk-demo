// KHU MẪU — bãi thử của máy dựng khu (khu/dung.js). Mỗi đoạn dưới đây dùng một hàm của K; khu thật thì chép cách viết từ đây.
// Luật: khu/CACH-DAT.md. Xem: http://localhost:<cổng>/?khu=mau&nhe=0
export const KHU = {
  ma: 'mau', ten: 'Khu mẫu', phu: 'bãi thử của máy dựng khu',
  kho: ['cong-trinh', 'thu', 'cay', 'trang-tri', 'xe', 'vui-choi'], // các file kho/ khu này lấy món (kho/dat.js luôn có sẵn)
  o: [-7, -5, 7, 5],          // khu rộng từ ô (−7, −5) tới ô (7, 5): 15 × 11 ô = 90 × 66
  troi: 'troi-chieu',         // một bộ trời của kho/dat.js
  nen: ['dat-co', 'dat-co', 'dat-co-hoa'], // ô nào không đặt gì thì lấy một trong các ô này
  vao: { x: 0, z: 24.5, huong: Math.PI },  // chỗ em xuất hiện, quay mặt lên phía trên bản đồ
  dung(K) {
    // 1. cổng về phố lớp: hình cổng là một món của kho, điểm bấm do K.cong tạo
    K.dat('cong-vung-khac', 0, 30, Math.PI, { diem: false })
    K.cong(0, 27.4, 'pho')
    K.nguoi('lon-bao-ve', 4.6, 26.5, -0.5, { ten: 'Chú bảo vệ', loi: 'Cổng này về phố lớp của cháu. Trong khu mẫu có hồ, sở thú nhỏ, quảng trường và một cái đồi.' })

    // 2. đường tự nối: chỉ khai các ô gãy khúc; máy tự chọn ô thẳng, cua, ngã ba, ngã tư, cụt
    K.duong([[0, 3], [0, -4]])
    K.duong([[-8, -1], [8, -1]])                // chạy ra ngoài hai mép khu ⇒ không bị bịt đầu
    K.duong([[-4, 3], [0, 3]], 'duong-loi-mon') // lối mòn rẽ vào sở thú
    K.dat('xe-buyt', -15, -1, Math.PI / 2)
    K.dat('xe-dap', 3.9, 9, 0); K.dat('xe-tay-ga', 3.9, 11.4, 0)

    // 3. hồ: một lệnh ra đủ bờ, góc, mặt nước và vật cản; thêm một bến đá ở bờ trên
    K.ho(2, 1, 6, 4, { bo: 'co', sen: 0.3 })
    K.o('nuoc-ben-da', 4, 1, 0)
    K.nguoi('lon-cau-ca', 24, 8.3, 0, { ten: 'Bác câu cá', loi: 'Hồ này mới có hình. Cá thì chưa thả đâu cháu.', y: 0.3 })
    K.dat('ho-cau-bang-ca-to', 15, 3.4, 0)

    // 4. công trình có vật cản và điểm bấm khai sẵn trong kho; thú đặt vào chỗ `choThu` của chuồng
    K.dat('so-thu-cong', -27, 24.5, 0, { bien: 'Sở thú nhỏ', bac: 'bac' })
    const c1 = K.dat('so-thu-chuong-dong-co', -34, 11, 0), c2 = K.dat('so-thu-chuong-ho-nuoc', -20, 11, 0)
    for (const p of c1.cho('choThu')) K.dat('thu-huou-cao-co', p.x, p.z, 0.6, { y: p.y, chan: false })
    for (const p of c2.cho('choThu')) K.dat('thu-hong-hac', p.x, p.z, -0.4, { y: p.y, chan: false })
    K.dat('thu-cho', -24.5, 20.5, 1.2); K.dat('thu-meo', -29.3, 20.8, -0.8)

    // 5. quảng trường: lát ô, đặt đồ, cấm rải cây lên nền gạch
    K.lat((i, j) => ((i + j) % 2 ? 'dat-gach' : 'dat-quang-truong'), -6, -4, -2, -3)
    K.cam(-39, -9, -27, -15)
    K.dat('dai-phun-nuoc', -24, -21, 0)
    K.dat('buc-vinh-danh', -34, -24, 0)
    const ghe = [-37, -31, -17, -11].map((x) => K.dat('ghe-da', x, -16.2, Math.PI))
    // người NGỒI: lấy chỗ ngồi khai trong món ghế (`ngoi`), đặt y = độ cao mặt ghế, quay mặt cùng hướng ghế
    for (const g of [ghe[0], ghe[2]]) { const c = g.cho('ngoi')[0]; if (c) K.nguoi(null, c.x, c.z, g.ry, { dang: 'ngoi', y: c.y, chan: false }) }
    for (const [x, z] of [[-38, -26], [-10, -26], [-38, -15.5], [-10, -15.5]]) K.dat('den-duong', x, z)
    K.bien(-24, 4.2, -26.4, 3.2, 'Khu mẫu', 'bãi thử của máy dựng khu', 'vang')

    // 6. chỗ cao: ô nền cao, vách, bậc thang, dốc — máy tự hiểu chỗ nào lên được, chỗ nào là vách
    K.lat('cao-nen', 3, -4, 6, -3)
    K.lat('cao-vach', 3, -2, 6, -2)
    K.o('cao-bac', 4, -2); K.o('cao-doc', 5, -2)
    K.dat('dai-quan-sat', 33, -21, 0, { y: 1 })
    K.dat('cay-anh-dao', 20, -22, 0, { y: 1, s: 1.3 }); K.dat('ghe-da', 24, -15.4, 0, { y: 1 })

    // 6b. món có phần chuyển động (khai veTinh + veQuay + quay trong kho): máy tự tách phần quay, phố tự xoay
    K.dat('vc-thuyen-lac', 8, -19, 0)

    // 7. rải: máy tự tránh đường, nước, chỗ cao, vật cản, điểm bấm, vùng cấm
    K.rac(['cay-tan-tron', 'cay-tan-tron', 'cay-thong', 'cay-bang', 'cay-phuong'], 46, [-45, 45, -33, 33], { s: [0.9, 1.3], cach: 2 })
    K.rac(['cay-hoa-cuc', 'cay-hoa-tulip', 'cay-bui-hoa', 'cay-bui-tron', 'cay-da-nho'], 50, [-45, 45, -33, 33], { s: [0.8, 1.1], cach: 0.8 })

    // 8. vật trên trời: món thường, nâng lên cao và phóng to, không cản
    K.dat('troi-may-bong', -20, -40, 0, { y: 26, s: 3, chan: false }); K.dat('troi-may-dai', 26, -30, 0, { y: 30, s: 3, chan: false })
  },
}
