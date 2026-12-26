// KHU THUNG LŨNG QUÁI — đấu trường nằm giữa, bảy cửa hang theo hệ vòng quanh, quái đứng canh cửa, sạp bày đồ đánh quái ở phía cổng. Luật: khu/CACH-DAT.md.
// File của phiên lang-trang-tri. Xem: http://localhost:<cổng>/?khu=thung-lung-quai&nhe=0 · kiểm: node lang-bk-pho-lop/khu/kiem.mjs thung-lung-quai
// CHỈ LÀ HÌNH: không có đánh nhau, không luật chơi, không điểm, không quà. Quái ở đây là quái nghịch, đứng canh cho vui mắt.
// Bố cục (z tăng dần = đi xuống phía máy quay):
//   z −51…−33  ba cửa hang phía trên: băng (trái, tựa núi tuyết) · bóng đêm (giữa) · lửa (phải)
//   z −33… 15  lối sỏi chạy thành một vòng; trong vòng là ĐẤU TRƯỜNG sân tròn; sườn trái: hang rừng, hang biển · sườn phải: hang máy móc, hang sa mạc
//   z  15… 36  lối sỏi từ cổng đá vào: tháp canh, bia đá, hàng cột đá
//   z  36… 51  ngoài cổng đá: trại nghỉ chân (trái), sạp bày đồ đánh quái (phải), cổng về phố lớp
// Mỗi cửa hang có nền đất, cây, đèn và ba con quái cùng hệ (một con vừa, hai con nhỏ) đứng hai bên, chừa lối giữa vào điểm bấm.
// CẦN THÊM Ở MÁY DỰNG: tay cầm của K.dat chỉ đọc được chỗ đứng khai dạng DANH SÁCH; `choBoss` của đấu trường khai dạng một điểm nên file này phải tự đọc qua K.mon.
// CẦN THÊM Ở MÁY DỰNG: chưa có lệnh lát lối mòn tự nối (K.duong chỉ nối họ đường nhựa) ⇒ lối trong thung lũng lát bằng ô sỏi `dat-soi`.
// CẦN THÊM Ở KHO: hệ biển và hệ máy móc chưa có cây cỏ, đồ rải riêng (vỏ sò, san hô, bánh răng, ống khói…) ⇒ hai góc này đang mượn đá và cọ.
export const KHU = {
  ma: 'thung-lung-quai', ten: 'Thung lũng quái', phu: 'cửa hang, đấu trường, quái nghịch',
  kho: ['hang', 'quai', 'rung-nui', 'cay', 'trang-tri', 'cong-trinh'],
  o: [-10, -8, 10, 8], // 21 × 17 ô = 126 × 102
  troi: 'troi-chieu',
  nen: ['dat-co', 'dat-co', 'dat-co', 'dat-co-hoa'],
  vao: { x: 0, z: 42.5, huong: Math.PI },
  dung(K) {
    const CHUA = 'Bản thử: chỗ này mới có hình, chưa có cách chơi.'
    const P2 = Math.PI / 2
    const ten = (ma) => (K.mon(ma) || {}).ten || ma
    // toạ độ tính từ một món đã xoay ry (lx = sang phải của món, lz = ra trước mặt món) → toạ độ của khu
    const tu = (cx, cz, ry) => (lx, lz) => [cx + lx * Math.cos(ry) + lz * Math.sin(ry), cz - lx * Math.sin(ry) + lz * Math.cos(ry)]

    // ── 1. cổng về phố lớp, lối sỏi: một trục từ cổng vào và một vòng quanh đấu trường ──
    K.dat('cong-vung-khac', 0, 48.2, Math.PI, { diem: false })
    K.cong(0, 45.5, 'pho')
    K.bien(-6.4, 4.4, 46.4, 3.4, 'Thung lũng quái', 'cửa hang, đấu trường, quái nghịch', 'vang')
    K.lat('dat-soi', 0, 2, 0, 8)
    K.lat('dat-soi', -7, 2, 7, 2); K.lat('dat-soi', -7, -5, 7, -5)
    K.lat('dat-soi', -7, -4, -7, 3); K.lat('dat-soi', 7, -4, 7, 3)

    // ── 2. nền đất của từng góc hang ──
    K.lat((i, j) => ((i + j) % 3 === 0 ? 'rn-tuyet-dau-chan' : 'rn-tuyet'), -10, -8, -3, -6)             // băng
    K.lat('hg-nen-da', -2, -8, 2, -6)                                                                   // bóng đêm
    K.lat((i, j) => ((i * 2 + j) % 3 === 0 ? 'rn-dung-nham' : 'rn-da-den'), 3, -8, 10, -6)               // lửa
    K.lat(['rn-tham-la', 'rn-tham-la', 'rn-tham-reu'], -10, -5, -8, 0)                                  // rừng
    K.lat('dat-cat', -10, 1, -8, 4); K.ho(-10, 5, -8, 6, { bo: 'cat', sen: 0 })                         // biển: bãi cát và một vũng nước
    K.lat((i, j) => (j === -4 && i < 10 ? ['hg-nen-ray', 0] : 'hg-nen-da'), 8, -5, 10, 0)               // máy móc: nền đá có một đoạn ray
    K.lat((i, j) => (i === 8 && j === 5 ? 'rn-oc-dao' : (i + j) % 4 === 0 ? 'rn-cat-xuong' : 'rn-cat-gon'), 8, 1, 10, 5) // sa mạc

    // ── 3. núi đá viền thung lũng ──
    K.dat('rn-nui-tuyet', -54, -43, 0, { diem: false })
    K.dat('rn-nui-da-vua', 54, -44, 0, { diem: false }); K.dat('rn-nui-da-nho', 58.5, -34.5, 0)
    K.dat('rn-nui-da-nho', -15, -46.5, 0); K.dat('rn-nui-da-nho', 15, -46.5, Math.PI)
    for (const z of [-30, -24, 0, 6]) K.dat('rn-vach-nui', -59.5, z, P2)
    for (const z of [-24, 0, 6, 30]) K.dat('rn-vach-nui', 59.5, z, -P2)
    K.dat('rn-nui-da-vua', -54, 45, 0, { diem: false }); K.dat('rn-nui-da-nho', 51, 46, 0); K.dat('rn-nui-da-nho', 58, 40, P2)

    // ── 4. đấu trường sân tròn ở giữa: một con boss bụng bự nằm giữa sân, hai bạn đứng xem trên bậc đá ──
    K.lat('hg-nen-dau-truong', -2, -3, 2, 1)
    const dt = K.dat('hg-dau-truong-tron', 0, -4, 0, { diem: false, bien: 'Đấu trường', bac: 'vang' })
    K.diem(0, 6.4, 'Xem đấu trường', { tieuDe: 'Đấu trường sân tròn', noiDung: 'Đấu trường nằm giữa thung lũng, hai bên có bậc đá để đứng xem. ' + CHUA })
    const cb = K.mon('hg-dau-truong-tron').choBoss
    K.dat('boss-rong-bung-bu', cb.x, -4 + cb.z, 0, { y: cb.y, nhan: 'Xem ' + ten('boss-rong-bung-bu'), the: ten('boss-rong-bung-bu') + ' nằm giữa đấu trường. Trông to vậy thôi chứ chỉ thích phơi bụng. ' + CHUA })
    const xem = dt.cho('choDung')
    if (xem[2]) K.nguoi('pl-ninja', xem[2].x, xem[2].z, P2, { y: xem[2].y, chan: false })
    if (xem[10]) K.nguoi('pl-ky-si-rong', xem[10].x, xem[10].z, -P2, { y: xem[10].y, chan: false })
    K.dat('hg-tuong-ho-ve', -8.6, 4, 0); K.dat('hg-tuong-ho-ve', 8.6, 4, 0)
    K.dat('hg-duoc', -5.6, 7.6, 0); K.dat('hg-duoc', 5.6, 7.6, 0)

    // ── 5. bảy cửa hang theo hệ: cửa hang, hai đèn, ba con quái cùng hệ đứng canh (chừa lối giữa rộng 7) ──
    const hang = (ma, cx, cz, ry, chu, den, [vua, nho1, nho2]) => {
      K.dat(ma, cx, cz, ry, { bien: chu, the: ten(ma) + ' của thung lũng. ' + CHUA })
      const t = tu(cx, cz, ry)
      for (const s of [-1, 1]) K.dat(den, ...t(s * 4.5, 4.9), ry)
      K.dat(vua, ...t(-6.7, 5.6), ry, { nhan: 'Xem ' + ten(vua), the: ten(vua) + ' đứng canh cửa ' + chu.toLowerCase() + '. Quái nghịch thôi, không đáng sợ. ' + CHUA })
      K.dat(nho1, ...t(6.1, 5.8), ry - 0.35); K.dat(nho2, ...t(7.9, 4.2), ry + 0.3)
    }
    hang('hg-cua-bang', -30, -40, 0, 'Hang hệ băng', 'hg-den-pha-le', ['quai-ong-tuyet', 'quai-kem-que', 'quai-tuyet-lan'])
    hang('hg-cua-bong-dem', 0, -40, 0, 'Hang hệ bóng đêm', 'hg-den-pha-le', ['quai-may-den', 'quai-doi-ngu-gat', 'quai-mu-chop'])
    hang('hg-cua-lua', 30, -40, 0, 'Hang hệ lửa', 'hg-duoc', ['quai-nui-lua', 'quai-dom-lua', 'quai-ot-cay'])
    hang('hg-cua-rung', -52, -12, P2, 'Hang hệ rừng', 'hg-duoc', ['quai-goc-cau', 'quai-nam-quay', 'quai-huong-duong'])
    hang('hg-cua-bien', -52, 18, P2, 'Hang hệ biển', 'hg-duoc', ['quai-bach-tuoc', 'quai-cua-kep', 'quai-so-dop'])
    hang('hg-cua-may-moc', 52, -12, -P2, 'Hang hệ máy móc', 'hg-duoc', ['quai-may-ban-nuoc', 'quai-bao-thuc', 'quai-lo-xo'])
    hang('hg-cua-sa-mac', 52, 18, -P2, 'Hang hệ sa mạc', 'hg-duoc', ['quai-xac-uop', 'quai-xuong-rong', 'quai-bo-hung'])
    // đồ riêng của góc máy móc: xe goòng trên đoạn ray, búa bông, hàng chông cao su
    K.dat('hg-xe-goong', 51, -24, 0, { the: 'Xe goòng đỗ trên đoạn ray trước hang máy móc. ' + CHUA })
    K.dat('hg-bua-bong', 50, -30.5, 0); K.dat('hg-chong-cao-su', 52, -1.2, 0)

    // ── 6. bãi cỏ trong vòng lối sỏi: cổng dịch chuyển, bệ triệu hồi, mấy con quái đi lạc khỏi hang ──
    K.dat('hg-cong-dich-chuyen', -25, -14, 0, { the: 'Cổng dịch chuyển bằng đá đứng giữa bãi cỏ. ' + CHUA })
    K.dat('hg-be-trieu-hoi', 25, -14, 0, { the: 'Bệ triệu hồi giữa bãi cỏ. ' + CHUA })
    K.dat('quai-goi-mong-du', -30.5, 2.5, 0.4); K.dat('quai-la-luon', 20, -22.5, -0.4); K.dat('quai-cat-loc', 30.5, 4, 0.3); K.dat('quai-sau-bong', -14, 21, 0.5)
    K.dat('hg-ban-dap', 33, -20, 0)

    // ── 7. từ cổng đá vào: cổng đá tự nhiên, tháp canh có bạn đứng gác, bia đá, hàng cột đá hai bên lối ──
    K.dat('rn-cong-da', 0, 33, 0, { the: 'Cổng đá tự nhiên. Qua cổng là vào thung lũng. ' + CHUA })
    K.dat('rn-nui-da-nho', -10.6, 33, 0); K.dat('rn-nui-da-nho', 10.6, 33, Math.PI)
    const tc = K.dat('rn-thap-canh', -9.5, 25, 0, { the: 'Tháp canh gỗ nhìn ra cả thung lũng. ' + CHUA })
    for (const p of tc.cho('choDung')) K.nguoi('pl-cung-thu', p.x, p.z, 0.4, { y: p.y, chan: false })
    K.dat('hg-bia-da', 6, 27.5, 0, { the: 'Bia đá khắc hình bảy hệ quái: rừng, biển, lửa, băng, bóng đêm, máy móc, sa mạc. ' + CHUA })
    for (const z of [18, 24]) for (const s of [-1, 1]) K.dat('hg-cot-da', s * 5.4, z, 0)
    K.dat('rn-bien-duong-mon', 9.4, 16.6, 0, { the: 'Biển chỉ đường ở ngã rẽ: đi thẳng là đấu trường, hai bên là lối vòng tới bảy cửa hang. ' + CHUA })

    // ── 8. ngoài cổng đá: sạp bày đồ đánh quái (phải), trại nghỉ chân (trái) ──
    K.lat('dat-go', 2, 7, 5, 7) // sàn gỗ của sạp: x 9…33, z 39…45
    K.dat('quay-hang', 12.5, 40.8, 0, { nhan: 'Xem sạp đồ đánh quái', the: 'Sạp bày đồ đánh quái: kiếm gỗ, gậy phép gắn sao, súng nước, búa bơm hơi, ná cao su, khiên nắp nồi. ' + CHUA })
    K.dat('quay-hang', 18, 40.8, 0, { mau: '#d9793b' })
    ;['danh-kiem-go', 'danh-gay-phep', 'danh-sung-nuoc', 'danh-bua-hoi', 'danh-na-cao-su', 'danh-khien-nap-noi'].forEach((ma, k) => K.dat(ma, 22.4 + k * 1.9, 41.2, 0, { s: 1.8 }))
    K.dat('rn-leu-tam-giac', -12.5, 39.2, 0); K.dat('rn-leu-vom', -25, 39.4, 0)
    K.dat('rn-bep-lua', -18.8, 40.6, 0); K.dat('rn-dong-cui', -21.5, 36.6, 0); K.dat('rn-ghe-khuc-go', -32.5, 41.5, 0)

    // ── 9. người trong khu (mười người: bảy bạn có tên, một bạn gác tháp, hai bạn đứng xem) ──
    K.nguoi('pl-tham-hiem', 4.6, 40.6, -0.5, { ten: 'Bạn thám hiểm', loi: 'Tớ mang đèn pin đi xem hang. Qua cổng đá là vào thung lũng, bảy cửa hang nằm vòng quanh đấu trường.' })
    K.nguoi('pl-tho-ren', 21.2, 43.6, 0.3, { ten: 'Bác thợ rèn', loi: 'Đồ đánh quái bác bày cả ra sạp rồi đấy. Bản thử thì mới để ngắm thôi cháu.' })
    K.nguoi('pl-thay-thuoc', -15.4, 43.2, 0.3, { ten: 'Thầy thuốc', loi: 'Đây là trại nghỉ chân của mấy bạn đi xem hang. Ngồi sưởi lửa một lúc rồi hẵng đi.' })
    K.nguoi('pl-hiep-si', 7.4, 12, -0.4, { ten: 'Bạn hiệp sĩ', loi: 'Đấu trường ở ngay sau lưng tớ. Con rồng nằm giữa sân chỉ thích phơi bụng thôi, không đáng sợ đâu.' })
    K.nguoi('pl-phap-su', 12.5, -29.5, -0.3, { ten: 'Bạn pháp sư', loi: 'Hang bóng đêm tối lắm nên tớ mang gậy phép cho sáng. Bạn dơi ở cửa hang thì toàn ngủ gật.' })
    K.nguoi('vung-tuyet', -19, -29.5, 0.4, { ten: 'Bạn vùng tuyết', loi: 'Góc này lạnh ghê. Ông tuyết đứng canh cửa hang băng mà cứ vẫy tay chào suốt.' })
    K.nguoi('pl-san-kho-bau', 37, 24.5, -0.6, { ten: 'Bạn săn kho báu', loi: 'Bản đồ của tớ đánh dấu cửa hang sa mạc ở ngay đây. Xác ướp canh cửa cứ loay hoay quấn lại băng.' })

    // ── 10. cây và đá: cấm rải lên lối sỏi, sân đấu trường, khu trại và lối giữa trước mỗi cửa hang; mỗi góc hang rải cây của vùng mình ──
    K.cam(-3.6, 3.6, 9, 51); K.cam(-45, 45, 9, 15); K.cam(-45, 45, -33, -27); K.cam(-45, -39, -33, 21); K.cam(39, 45, -33, 21)
    K.cam(-15, 15, -21, 9); K.cam(-36, 36, 36, 47)
    for (const cx of [-30, 0, 30]) K.cam(cx - 6.5, cx + 6.5, -38, -33)
    for (const cz of [-12, 18]) { K.cam(-50, -45, cz - 6.5, cz + 6.5); K.cam(45, 50, cz - 6.5, cz + 6.5) }
    K.cam(45, 51, 27, 33) // ô ốc đảo: không cho cây mọc lên vũng nước
    K.rac(['cay-tuyet-thong-cao', 'cay-tuyet-thong-thap', 'cay-tuyet-bach-duong', 'cay-tuyet-cay-kho'], 9, [-45, -16, -51, -34], { s: [0.95, 1.25], cach: 2 })
    K.rac(['cay-tuyet-bui', 'cay-tuyet-bui-qua', 'cay-tuyet-goc-cay', 'cay-tuyet-hoa'], 9, [-63, -16, -51, -34], { s: [0.9, 1.15], cach: 1 })
    K.rac(['cay-phep-pha-le', 'cay-phep-sao', 'cay-phep-den-long', 'cay-phep-nam-lon'], 5, [-14, 14, -51, -34], { s: [0.9, 1.15], cach: 2 })
    K.rac(['hg-cum-pha-le', 'hg-thach-nhu'], 4, [-14, 14, -51, -34], { s: [0.8, 1], cach: 1.5 })
    K.rac(['cay-nui-lua-chay-den', 'cay-nui-lua-gai-do'], 7, [16, 48, -51, -34], { s: [0.95, 1.25], cach: 2 })
    K.rac(['cay-nui-lua-bui-tro', 'cay-nui-lua-nam-sang', 'cay-nui-lua-reu-da', 'cay-nui-lua-hoa-lua'], 10, [16, 63, -51, -34], { s: [0.9, 1.15], cach: 1 })
    K.rac(['cay-nhiet-doi-tan-du', 'cay-nhiet-doi-chuoi-rung', 'cay-nhiet-doi-la-to', 'cay-nhiet-doi-bui-truc'], 8, [-63, -46, -33, 3], { s: [0.95, 1.2], cach: 2 })
    K.rac(['cay-nhiet-doi-duong-xi', 'cay-nhiet-doi-hoa-to', 'cay-nhiet-doi-nam', 'cay-nam'], 9, [-63, -46, -33, 3], { s: [0.9, 1.15], cach: 1 })
    K.rac(['cay-sa-mac-co-cha-la'], 4, [-63, -46, 3, 27], { s: [1, 1.3], cach: 2 })
    K.rac(['cay-da-nho', 'cay-da-cum', 'cay-bui-co'], 6, [-63, -46, 3, 27], { s: [0.9, 1.15], cach: 1 })
    K.rac(['cay-da-nho', 'cay-da-lon', 'cay-da-cum', 'hg-thach-nhu'], 6, [46, 63, -33, 3], { s: [0.85, 1.1], cach: 1.5 })
    K.rac(['cay-sa-mac-xuong-rong-tru', 'cay-sa-mac-xuong-rong-tai', 'cay-sa-mac-co-cha-la', 'cay-sa-mac-cay-kho'], 7, [46, 63, 3, 33], { s: [0.95, 1.25], cach: 2 })
    K.rac(['cay-sa-mac-xuong-rong-tron', 'cay-sa-mac-bui-gai', 'cay-sa-mac-lo-hoi', 'cay-sa-mac-xuong-rong-hoa'], 9, [46, 63, 3, 33], { s: [0.9, 1.15], cach: 1 })
    K.rac(['cay-thong', 'cay-thong', 'cay-tan-tron', 'cay-da-lon', 'cay-goc-cay'], 22, [-38, 38, -26, 8], { s: [0.95, 1.3], cach: 2.2 })
    K.rac(['cay-thong', 'cay-tan-tron', 'cay-tan-tron', 'cay-da-lon'], 18, [-44, 44, 16, 51], { s: [0.95, 1.3], cach: 2.2 })
    K.rac(['cay-bui-tron', 'cay-bui-co', 'cay-nam', 'cay-hoa-cuc', 'cay-da-nho', 'cay-da-cum', 'cay-khuc-go'], 40, [-38, 38, -26, 51], { s: [0.85, 1.15], cach: 0.9 })

    // ── 11. trên trời: mây và một đàn chim ──
    for (const [ma, x, z, y] of [['troi-may-bong', -40, -70, 30], ['troi-may-dai', 6, -78, 35], ['troi-may-bong', 48, -66, 29]]) K.dat(ma, x, z, 0, { y, s: 3.4, chan: false })
    K.dat('troi-dan-chim', -24, -50, 0, { y: 24, s: 1.6, chan: false })
  },
}
