// DANH SÁCH KHU của Làng BK. Phố lớp (../main.js) là nơi em có nhà; các khu dưới đây là chỗ chung, vào từ cổng của phố.
// File của phiên điều phối — phiên dựng khu KHÔNG sửa file này.
// Mỗi khu là một file khu/<mã>.js xuất `KHU` (cách viết: khu/CACH-DAT.md). Mã khu là mã gốc: đặt một lần, không đổi (cũng là tên file).
// xong: true ⇒ khu đã qua `node lang-bk-pho-lop/khu/kiem.mjs <mã>` và phiên điều phối đã xem; chỉ khu xong mới hiện ở cổng của phố lớp.
// (Chưa xong vẫn mở thẳng được bằng địa chỉ ?khu=<mã> để phiên đang dựng xem.)
// D11 của spec-lang-bk.md (cách chơi) Thùy chưa duyệt ⇒ mọi khu hiện chỉ là HÌNH + thẻ chữ, chưa có cách chơi.
export const DS_KHU = [
  { ma: 'mau', ten: 'Khu mẫu', phu: 'bãi thử của máy dựng khu', phien: 'điều phối', xong: true },
  // — thành phố —
  { ma: 'trung-tam', ten: 'Quảng trường trung tâm', phu: 'toà thị chính, tháp đồng hồ, phố cửa hàng', phien: 'lang-nha', xong: true },
  { ma: 'ben-xe', ten: 'Bến xe và nhà ga', phu: 'xe buýt, tàu hoả, bãi xe', phien: 'lang-xe', xong: true },
  { ma: 'cho', ten: 'Chợ và phố ẩm thực', phu: 'hàng ăn, sạp rau quả, quán nước', phien: 'lang-noi-that', xong: true },
  { ma: 'truong', ten: 'Trường BK', phu: 'cổng trường, sân trường, lớp học ngoài trời', phien: 'lang-trang-tri', xong: true },
  { ma: 'bao-tang', ten: 'Nhà trưng bày', phu: 'bộ sưu tầm, cúp và huy chương', phien: 'lang-noi-that', xong: true },
  // — đi chơi —
  { ma: 'so-thu', ten: 'Sở thú', phu: 'chuồng thú theo vùng, nhà chim, hồ thú nước', phien: 'lang-thu', xong: true },
  { ma: 'cong-vien', ten: 'Công viên vui chơi', phu: 'đu quay, ngựa gỗ, tàu lượn, công viên nước', phien: 'lang-cong-trinh', xong: true },
  { ma: 'the-thao', ten: 'Khu thể thao', phu: 'sân bóng lớn, bóng rổ, bể bơi, đường chạy', phien: 'lang-cong-trinh', xong: true },
  { ma: 'ho-lon', ten: 'Hồ lớn', phu: 'bến thuyền, chòi câu, đảo nhỏ giữa hồ', phien: 'lang-nhan-vat', xong: true },
  { ma: 'le-hoi', ten: 'Phố lễ hội', phu: 'cổng chào, sạp trò chơi, đèn lồng', phien: 'lang-nhan-vat', xong: true },
  // — thiên nhiên —
  { ma: 'bien', ten: 'Bãi biển', phu: 'bãi cát, cầu tàu, hải đăng', phien: 'lang-cay', xong: true },
  { ma: 'nong-trai', ten: 'Nông trại', phu: 'ruộng, chuồng trại, cối xay', phien: 'lang-cay', xong: true },
  { ma: 'rung-nui', ten: 'Rừng núi', phu: 'bãi cắm trại, thác nước, cầu treo', phien: 'lang-dat-troi', xong: true },
  { ma: 'lang-que', ten: 'Làng quê', phu: 'cổng làng, đình, ao sen, chợ quê', phien: 'lang-dat-troi', xong: true },
  // — xa hơn —
  { ma: 'day-bien', ten: 'Đáy biển', phu: 'rạn san hô, tàu đắm, thành phố dưới nước', phien: 'lang-thu', xong: true },
  { ma: 'co-tich', ten: 'Xứ cổ tích', phu: 'lâu đài, làng nấm, tháp phù thuỷ', phien: 'lang-nha', xong: true },
  { ma: 'vu-tru', ten: 'Trạm vũ trụ', phu: 'bãi phóng, nhà vòm, xe tự hành', phien: 'lang-xe', xong: true },
  { ma: 'thung-lung-quai', ten: 'Thung lũng quái', phu: 'cửa hang, đấu trường, quái nghịch', phien: 'lang-trang-tri', xong: true },
]
