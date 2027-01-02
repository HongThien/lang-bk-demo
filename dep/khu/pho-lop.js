// PHỐ LỚP — các món của KHO đặt vào khu phố của một lớp. Nền, đường, hồ, nhà và cách chơi vẫn ở ../main.js;
// file này chỉ ĐẶT món (cùng máy dựng với các khu chung, khu/dung.js). File của phiên điều phối.
// `pho` do main.js đưa vào: lo (30 lô đất), LAN (tim ba lối đi), LOP (tên lớp), moCong (mở thẻ chọn khu).
// Toạ độ phố: lối đi chạy dọc trục x tại z = 0, −22, −44; nhà ở phía trên mỗi lối; quảng trường (0, 18); hồ (36, 21); cổng (−32, 15).
export const PHO_LOP = {
  ma: 'pho-lop', ten: 'Phố lớp', kho: ['cong-trinh', 'trang-tri', 'xe', 'thu'],
  o: [-10, -11, 10, 7], nen: null, ngoai: false, seed: 26,
  // đất của các công trình dưới đây: main.js không trồng cây ngẫu nhiên vào các ô này
  khongCay: [{ x0: -59.5, x1: -44.5, z0: 9.5, z1: 34.5 }, { x0: 48.5, x1: 59.5, z0: 4, z1: 42 }, { x0: -19, x1: -1, z0: 29, z1: 43 }, { x0: 8, x1: 23, z0: 30, z1: 42 }, { x0: -20, x1: -13, z0: 9, z1: 17 }, { x0: 17, x1: 26, z0: 28, z1: 34 }, { x0: -15, x1: 15, z0: 28, z1: 33.5 }],
  dung(K, pho) {
    const { lo, LAN, LOP } = pho
    const CHUA = 'Bản thử: chỗ này mới có hình, chưa có cách chơi.'

    // 1. thay các hình trước đây vẽ tay — giữ nguyên chỗ, vì đường đi của "bóng" bám theo các chỗ này
    K.dat('dai-phun-nuoc', 0, 18, 0, { the: 'Đài phun nước giữa quảng trường của phố ' + LOP + '. ' + CHUA })
    K.dat('bang-su-kien', 10.5, 6, 0, { bien: 'Bảng sự kiện', bac: 'dong', the: 'Chỗ báo sự kiện của phố và của cả trung tâm: đêm câu cá, chợ phiên, boss tuần. Bản thử chưa có sự kiện nào.' })
    K.dat('cong-pho-khac', -32, 15, 0, { bien: 'Cổng sang khu khác', bac: 'vang', diem: false })
    K.diem(-32, 15, 'Sang khu khác', pho.moCong, 3)
    K.dat('hang-boss', -36, 30, 0, { bien: 'Hang boss', bac: 'vang', the: 'Mỗi tuần một boss, cả lớp cùng đánh, không cần online cùng lúc: mỗi em góp phần của mình. Bản thử chưa có.' })
    for (const [x, z] of [[-11.5, 12], [11.5, 24], [-11.5, 24]]) K.dat('ghe-da', x, z, 0)
    for (const [x, z] of [[-14.6, 7.2], [14.6, 7.2], [-14.6, 28.8], [14.6, 28.8]]) K.dat('den-duong', x, z, 0)

    // 2. quảng trường và hồ: thêm các món mà D11 của spec nhắc tới (mới có hình)
    K.dat('bang-viec-hom-nay', -10.5, 6, 0, { bien: 'Việc hôm nay', the: 'Mỗi ngày ba việc nhỏ, làm việc nào cũng được. ' + CHUA })
    K.dat('buc-vinh-danh', 0, 26, 0, { the: 'Ba bạn có kết quả tuần tốt nhất lớp. ' + CHUA })
    K.dat('ho-cau-bang-ca-to', 36.4, 9.3, 0, { the: 'Cá to nhất tuần của phố ' + LOP + '. ' + CHUA })
    K.dat('xe-kem', -16.5, 13, Math.PI / 2); K.dat('o-che-nang', -16.4, 10.2, 0, { chan: false })
    K.dat('xe-ban-ca', 21.5, 31, Math.PI / 2, { bien: 'Xe cá', nhan: 'Bán cá', the: 'Xe mua cá của thầy cô. ' + CHUA })
    for (const [x, z] of [[-9.5, 29.3], [9.5, 29.3], [-14.3, 18], [14.3, 18]]) K.dat('bon-hoa', x, z, x < -12 || x > 12 ? Math.PI / 2 : 0)
    K.dat('thung-rac', 14.4, 12, -Math.PI / 2); K.dat('voi-nuoc', -13.6, 22.5, Math.PI / 2)

    // 3. công trình của lớp (D11.2: của cả lớp, lúc đầu là bãi đất đang xây). Bản thử bày mỗi loại một chỗ để thấy phố khi có đủ.
    K.dat('hoi-quan-lop', -10, 35.3, 0, { bien: 'Nhà lớp ' + LOP, bac: 'vang', the: 'Ngôi nhà chung của lớp: thành tích lớp, mục tiêu tuần. ' + CHUA })
    K.dat('san-khau', 15.5, 35.5, 0, { bien: 'Sân khấu', the: 'Sân khấu của lớp. ' + CHUA })
    K.dat('san-bong-san-nho', -52, 22, Math.PI / 2, { bien: 'Sân bóng', bac: 'bac', nhan: 'Vào sân bóng', the: 'Sút phạt đền lệch giờ với bạn. ' + CHUA })
    K.dat('bai-dang-xay-nho', 54, 12, 0, { bien: 'Sở thú của lớp', the: 'Đang xây. Cả lớp góp thì công trình mở. ' + CHUA })
    K.dat('cua-hang', 54, 30, 0, { bien: 'Cửa hàng', nhan: 'Vào cửa hàng', the: 'Cửa hàng của phố. ' + CHUA })

    // 4. dọc ba lối đi: đèn đường, ghế, thùng rác ở mép dưới của lối
    for (const z of LAN) {
      for (const x of [-44, -24, 24, 44]) K.dat('den-duong', x, z + 3.5, 0)
      for (const x of [-34, 34]) K.dat('ghe-da', x, z + 3.7, Math.PI)
      K.dat('thung-rac', -14, z + 3.6, Math.PI); K.dat('hom-thu', 14, z + 3.6, Math.PI)
      K.dat('bien-ten-pho', 4.2, z + 3.6, 0)
    }
    // 5. trước mỗi nhà: hộp thư ở góc lô; một số nhà có xe dựng trước cửa và thú cưng ngoài sân
    const XE = ['xe-dap', 'xe-dap-mini', 'xe-dap-gio', 'xe-dap-dia-hinh', 'xe-tay-ga', 'xe-may-dien', 'xe-van-truot', 'xe-truot-day']
    const THU = ['thu-cho', 'thu-meo', 'thu-tho', 'thu-ga-con', 'thu-vit-con', 'thu-cun-bong', 'thu-heo-con', 'thu-soc']
    for (const o of lo) {
      if (!o.nha) continue
      K.dat('hop-thu-nha', o.x + 4.1, o.lan - 3.6, 0)
      if (K.R() < 0.5) K.dat(K.pick(XE), o.x - 3.9, o.lan - 4.0, Math.PI / 2 + K.giua(-0.25, 0.25), { chan: false })
      if (K.R() < 0.4) K.dat(K.pick(THU), o.x + K.giua(1.8, 3.4), o.lan - K.giua(3.6, 4.6), K.giua(-1.5, 1.5), { chan: false })
    }
    // 6. mây
    for (const [x, z, y] of [[-40, -70, 30], [10, -85, 34], [55, -60, 28]]) K.dat(K.pick(['troi-may-bong', 'troi-may-dai']), x, z, 0, { y, s: 3.2, chan: false })
  },
}
