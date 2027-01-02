// SỞ THÚ — khu chung của Làng BK (phiên lang-thu). Luật: khu/CACH-DAT.md. Xem: http://localhost:<cổng>/?khu=so-thu&nhe=0
// Bố cục (một ô = 6; +z là phía dưới bản đồ):
//   · dưới cùng: cổng về phố, tiệm kem + quán nước trước cổng, cổng sở thú, sân trong cổng (quầy thức ăn cho thú, xe nước mía)
//   · đường vòng quanh hồ thú nước (cầu gỗ bắc qua hồ nối hai nửa đường vòng)
//   · bốn vùng chuồng: đồng cỏ (dưới trái) · sa mạc (dưới phải) · rừng cây (trái) · núi đá (phải, tựa vào nền cao) · hồ nước (trong vòng, bên trái hồ)
//   · trên cùng: khu kỳ thú (khủng long), nhà chim, vườn chim lớn, nhà chim, thuỷ cung
//   · trong vòng bên phải hồ: nhà ấp trứng, quầy thức ăn, trạm chăm sóc thú
// Thú đặt đúng chỗ `choThu` của từng chuồng; vườn chim, khu kỳ thú, thuỷ cung chọn con theo `kieu` + `vua` của từng chỗ.
// Sở thú là của lớp hay chung Thùy chưa quyết: đây là một sở thú chung để xem hình. Chưa có cách chơi (D11 chưa duyệt): mọi điểm bấm chỉ mở thẻ chữ.
const PI = Math.PI
const CHUA = 'Bản thử: mới có hình, chưa có cách chơi.'

export const KHU = {
  ma: 'so-thu', ten: 'Sở thú', phu: 'chuồng thú theo vùng, nhà chim, hồ thú nước',
  kho: ['cong-trinh', 'thu', 'cay', 'trang-tri', 'cua-hang'],
  o: [-11, -8, 11, 8], // 23 × 17 ô = 138 × 102
  troi: 'troi-trua',
  // nền theo vùng: sa mạc lát cát, đồng cỏ có mảng đất nện, rừng cây có hoa dại, chân núi có sỏi
  nen: (i, j, R) => {
    if (j >= 5 && i >= 4) return 'dat-cat'
    if (j === 5 && i <= -5) return 'dat-san-dat'
    if (i <= -8 && j >= -3 && j <= 4) return R() < 0.6 ? 'dat-co-hoa' : 'dat-co'
    if (i >= 8 && i <= 9 && j >= -3 && j <= 4) return R() < 0.45 ? 'dat-soi' : 'dat-co'
    return R() < 0.25 ? 'dat-co-hoa' : 'dat-co'
  },
  mauNgoai: '#a8dd8c',
  vao: { x: 0, z: 43.2, huong: PI },
  dung(K) {
    // điểm (lx, lz) trong toạ độ của một món đã đặt → toạ độ khu
    const tai = (c, lx, lz) => { const co = Math.cos(c.ry), si = Math.sin(c.ry); return { x: c.x + lx * co + lz * si, z: c.z - lx * si + lz * co } }
    // thả một con thú: không cản đường, không có điểm bấm riêng
    const thu = (ma, x, z, ry = 0, y = 0, tuy = {}) => K.dat(ma, x, z, ry, { y, chan: false, diem: false, ...tuy })
    // cấm rải cây trong và sát một món đã đặt
    const camQuanh = (c, le = 1.4) => K.cam(c.hop.x0 - le, c.hop.x1 + le, c.hop.z0 - le, c.hop.z1 + le)
    // một chuồng theo vùng: con chính đứng ở chỗ `choThu` của chuồng, con thứ hai (nếu có) ở một góc trong chuồng; biển tên cắm ở góc trước
    //   chinh = [mã thú, góc lệch] · phu = [mã thú, x, z trong chuồng, góc lệch, y]
    function chuong(ma, x, z, ry, ten, loi, chinh, phu) {
      const c = K.dat(ma, x, z, ry, { nhan: 'Xem ' + ten.toLowerCase(), the: loi + ' ' + CHUA })
      camQuanh(c, 2.6)
      const b = tai(c, -3, 4.5); K.bien(b.x, 2.5, b.z, 2.3, ten)
      const p = c.cho('choThu')[0]
      thu(chinh[0], p.x, p.z, ry + (chinh[1] ?? 0.5), p.y, chinh[2])
      if (phu) { const q = tai(c, phu[1], phu[2]); thu(phu[0], q.x, q.z, ry + (phu[3] ?? -0.6), phu[4] ?? 0.09) }
      return c
    }

    // ── 1. cổng về phố lớp, phố nhỏ trước cổng ──
    K.dat('cong-vung-khac', 0, 48, PI, { diem: false })
    K.cong(0, 45.4, 'pho')
    K.nguoi('lon-bao-ve', 4.6, 45.6, -0.5, { ten: 'Chú bảo vệ', loi: 'Cổng sau lưng chú về phố lớp của cháu. Đi thẳng qua cổng có đầu gấu là vào sở thú.' })
    K.lat((i, j) => ((i + j) % 2 ? 'dat-gach' : 'dat-quang-truong'), -3, 5, 3, 8)
    K.cam(-21, 21, 27, 51)
    const kem = K.dat('ch-tiem-kem', -16.5, 42, 0, { diem: false }), quan = K.dat('ch-quan-nuoc', 16.5, 42, 0, { diem: false })
    K.diem(-16.5, 47, 'Ghé tiệm kem', { tieuDe: 'Tiệm kem', noiDung: 'Tiệm kem trước cổng sở thú. ' + CHUA }, 2.4)
    K.diem(16.5, 47, 'Ghé quán nước', { tieuDe: 'Quán nước', noiDung: 'Quán nước cho khách đi sở thú về nghỉ chân. ' + CHUA }, 2.4)
    camQuanh(kem); camQuanh(quan)
    K.dat('cot-co', -11.6, 40.4, 0); K.dat('gia-xe-dap', 8.6, 39.8, 0)
    for (const x of [-4.6, 4.6]) K.dat('bon-hoa', x, 41.2, PI / 2)
    K.dat('ghe-da', -8.2, 47.6, PI); K.dat('ghe-da', 8.2, 47.6, PI)
    for (const x of [-4.2, 4.2]) K.dat('den-duong', x, 49.6, 0)
    K.dat('thung-rac', 11.6, 38.2, 0)

    // ── 2. cổng sở thú, hàng rào cây hai bên, sân trong cổng ──
    K.dat('so-thu-cong', 0, 36, 0, { bien: 'Sở thú', bac: 'vang', the: 'Sở thú chung của Làng BK: chuồng thú theo vùng, vườn chim, thuỷ cung và khu kỳ thú. ' + CHUA })
    K.nguoi('lon-ban-hang', -7.6, 38.8, 0.4, { ten: 'Cô soát vé', loi: 'Sở thú đang mở thử nên chưa bán vé. Cháu cứ vào xem nhé.' })
    for (const s of [-1, 1]) for (const x of [9, 12, 15, 18, 21]) K.dat('cay-hang-rao', s * x, 36, 0)
    K.dat('so-thu-quay-thuc-an', -12, 30.6, 0, { the: 'Rau, quả và cỏ khô cho thú. ' + CHUA })
    K.dat('quay-nuoc-mia', 9.6, 31, 0, { the: 'Xe nước mía trong sân sở thú. ' + CHUA, nhan: 'Mua nước mía' })
    K.nguoi('lon-ban-nuoc', 12.4, 31.2, -0.3, { ten: 'Bà bán nước', loi: 'Nước mía đây cháu. Đi hết một vòng sở thú là khát lắm đấy.' })
    K.dat('may-ban-nuoc', 15.2, 30.6, 0)
    K.dat('o-che-nang', 18.6, 31.4, 0, { chan: false }); K.dat('ban-ghe-vuon', 18.6, 31.4, 0)
    K.dat('bang-tin', 5.4, 33, 0, { the: 'Sơ đồ sở thú: đồng cỏ và sa mạc ở hai bên cổng, rừng cây bên trái, núi đá bên phải, hồ nước ở giữa, phía trên là khu kỳ thú, vườn chim và thuỷ cung.', nhan: 'Xem sơ đồ sở thú' })
    K.dat('bien-chi-duong', -4.4, 28.6, 0); K.dat('tuong-tho', -5.2, 33.2, 0.4); K.dat('voi-nuoc', 3.8, 28.6, 0)
    for (const x of [-3.8, 3.8]) K.dat('den-thap', x, 33.6, 0)

    // ── 3. đường: lối vào, đường vòng, hồ thú nước ở giữa có cầu gỗ bắc qua ──
    K.duong([[0, 9], [0, 4]])
    K.duong([[-7, 4], [7, 4], [7, -3], [-7, -3], [-7, 4]])
    K.ho(-3, -2, 3, 3, { bo: 'co', sen: 0.22 })
    K.o('nuoc-ben', 0, -2, 0); for (const j of [-1, 0, 1, 2]) K.o('nuoc-cau', 0, j, 1); K.o('nuoc-ben', 0, 3, 2)
    K.diem(0, 3, 'Ngắm hồ thú nước', { tieuDe: 'Hồ thú nước', noiDung: 'Thiên nga, vịt, ngỗng và một con rùa đảo sống trong hồ. Bồ nông và sếu đứng trên bờ. ' + CHUA }, 2.6)
    // thú trong hồ: nổi trên mặt nước
    thu('thu-thien-nga', -8.5, 0.5, 0.9, 0.02); thu('thu-thien-nga', -6.2, 2.6, 2.2, 0.02)
    thu('thu-vit', 7, -4.5, -0.8, 0.02); thu('thu-vit', 9.2, -3.2, -1.6, 0.02); thu('thu-ngong', 10.5, 9.5, 0.4, 0.02)
    thu('thu-rua-dao', 8, 4, -0.6, 0.02); thu('thu-vit-troi', -9.5, 10.5, 1.2, 0.02); thu('thu-vit-troi', -11.5, 9, 0.3, 0.02)
    thu('thu-hai-au', 5, -2, 0.6, 5.5); thu('thu-thien-nga', 4.6, 9.6, -0.9, 0.02); thu('thu-vit', -4.4, -5.6, 0.9, 0.02); thu('thu-ngong', -5.2, 12, 2.4, 0.02)
    for (const [ma, x, z] of [['cay-hoa-sen', -11, -5], ['cay-hoa-sung', -4.8, 5.4], ['cay-hoa-sen', 11.5, -1], ['cay-hoa-sung', 4.6, 0.6], ['cay-hoa-sung', 12, 12.6]]) K.dat(ma, x, z, K.R() * 6, { y: 0.03, chan: false })
    // chim đứng trên bờ
    thu('thu-bo-nong', -15.6, 19.2, 0.8); thu('thu-seu-dau-do', 16.5, 19.4, -0.7); thu('thu-co-trang', 16, -13.6, -2.2); thu('thu-hong-hac', -16.4, -13.4, 2.4)
    K.nguoi('nghe-hoa-si', -23.4, 6, PI / 2, { ten: 'Chị hoạ sĩ', loi: 'Chị đang vẽ đôi thiên nga giữa hồ. Con rùa to kia cõng cả một hòn đảo nhỏ trên lưng đấy.' })

    // ── 4. vùng đồng cỏ (dưới trái) và vùng sa mạc (dưới phải): chuồng quay mặt lên đường vòng ──
    K.bien(-50.5, 3.4, 28.4, 3.4, 'Vùng đồng cỏ', 'hươu cao cổ · voi · hươu hoa', 'dong')
    chuong('so-thu-chuong-dong-co', -57, 35.6, PI, 'Hươu cao cổ', 'Hươu cao cổ đứng cao gần gấp đôi người lớn; dưới chân nó là một chú thỏ lá.', ['thu-huou-cao-co', 0.5], ['thu-tho-la', 2.1, 1.3, -0.9])
    chuong('so-thu-chuong-dong-co', -44, 35.6, PI, 'Voi', 'Chuồng voi của vùng đồng cỏ.', ['thu-voi', 0.35])
    chuong('so-thu-chuong-dong-co', -31, 35.6, PI, 'Hươu hoa', 'Hươu hoa và cừu mây ở chung một chuồng.', ['thu-huou-hoa', 0.6], ['thu-cuu-may', 2, 1.2, -0.8])
    K.nguoi('lon-lam-vuon', -37.5, 29.6, 0.3, { ten: 'Bác chăm thú', loi: 'Bác lo vùng đồng cỏ: hươu cao cổ, voi và hươu hoa. Sáng nào bác cũng mang cỏ khô ra cho chúng.' })
    K.bien(50.5, 3.4, 28.4, 3.4, 'Vùng sa mạc', 'lạc đà · đà điểu · cáo tai to', 'dong')
    chuong('so-thu-chuong-dong-co', 31, 35.6, PI, 'Lạc đà', 'Lạc đà một bướu và chồn đất đứng canh bên cạnh.', ['thu-lac-da', 0.5], ['thu-chon-dat', 2.1, 1.7, 0.8])
    chuong('so-thu-chuong-dong-co', 44, 35.6, PI, 'Đà điểu', 'Đà điểu chạy rất nhanh nhưng không biết bay; chuột nhảy thì bé xíu.', ['thu-da-dieu', -0.4], ['thu-chuot-nhay', 2.1, 1.4, -0.7])
    chuong('so-thu-chuong-dong-co', 57, 35.6, PI, 'Cáo tai to', 'Cáo tai to và thằn lằn sa mạc.', ['thu-cao-tai-to', 0.4], ['thu-than-lan', 1.9, 1.6, 1.2])

    // ── 5. vùng rừng cây (trái, chuồng quay mặt sang phải) và vùng núi đá (phải, chuồng quay mặt sang trái, tựa vào nền cao) ──
    K.bien(-46.8, 3.4, -14.6, 3.2, 'Vùng rừng cây', 'khỉ · báo đốm · con lười', 'dong')
    chuong('so-thu-chuong-rung-cay', -51, -8, PI / 2, 'Khỉ', 'Khỉ leo trèo cả ngày; tắc kè hoa nằm im dưới gốc cây.', ['thu-khi', 0.4], ['thu-tac-ke-hoa', -1.8, 2, 1])
    chuong('so-thu-chuong-rung-cay', -51, 4, PI / 2, 'Báo đốm', 'Báo đốm của rừng nhiệt đới.', ['thu-bao-dom', 0.9])
    chuong('so-thu-chuong-rung-cay', -51, 16, PI / 2, 'Con lười', 'Con lười và cu li đều ngủ ngày, thức đêm.', ['thu-con-luoi', 0.3], ['thu-cu-li', -2, 2, 0.6])
    K.nguoi('pl-tham-hiem', -46.6, 10, PI / 2, { ten: 'Anh thám hiểm', loi: 'Vùng rừng cây nóng và ẩm. Nhìn kỹ dưới gốc cây trong chuồng khỉ: tắc kè hoa đổi màu giống hệt lá.' })
    K.bien(46.8, 3.4, -14.6, 3.2, 'Vùng núi đá', 'báo tuyết · gấu trắng · tuần lộc', 'dong')
    chuong('so-thu-chuong-nui-da', 51, -8, -PI / 2, 'Báo tuyết', 'Báo tuyết nằm trên mỏm đá, đuôi quấn ra trước cho ấm.', ['thu-bao-tuyet', 0.2])
    chuong('so-thu-chuong-nui-da', 51, 4, -PI / 2, 'Gấu trắng', 'Gấu trắng và cáo tuyết của vùng lạnh.', ['thu-gau-trang', 0.3], ['thu-cao-tuyet', 2, 2.2, -0.9])
    chuong('so-thu-chuong-nui-da', 51, 16, -PI / 2, 'Tuần lộc', 'Tuần lộc đứng trên đá, thỏ tuyết nấp dưới chân núi.', ['thu-tuan-loc', 0.2], ['thu-tho-tuyet', 2.1, 2.2, -0.5])
    K.nguoi('vung-tuyet', 45.2, -4.4, -PI / 2, { ten: 'Chị hướng dẫn', loi: 'Vùng núi đá dành cho thú xứ lạnh. Trên nền cao sau chuồng còn mấy chú dê núi đang leo.' })
    // nền cao sau các chuồng núi đá: thông, đá và dê núi
    K.lat('cao-nen', 10, -8, 11, 3); K.lat('cao-vach', 10, 4, 11, 4)
    for (const [ma, x, z, s] of [['cay-thong', 60, -44, 1.2], ['cay-tuyet-thong-cao', 65, -38, 1.1], ['cay-thong', 61, -30, 1], ['cay-tuyet-thong-thap', 66, -24, 1], ['cay-thong', 60, -17, 1.3], ['cay-da-lon', 64.5, -12, 1.2], ['cay-thong', 66, -5, 1.1],
      ['cay-tuyet-thong-cao', 60.5, 0, 1.2], ['cay-da-cum', 65, 5, 1.2], ['cay-thong', 61, 11, 1.1], ['cay-tuyet-thong-thap', 66, 15, 1], ['cay-da-lon', 60.5, 18.5, 1], ['cay-thong', 65.5, 20.5, 1.2]]) K.dat(ma, x, z, K.R() * 6, { y: 1, s, chan: false })
    thu('thu-de', 63.5, -8.5, -1.2, 1); thu('thu-de', 62, 7.5, -2, 1); thu('thu-dai-bang', 62, -22, -0.9, 8.5)

    // ── 6. vùng hồ nước (trong vòng, bên trái hồ) ──
    K.bien(-36.6, 3.4, -13.2, 3.2, 'Vùng hồ nước', 'hồng hạc · rái cá · hải mã', 'dong')
    chuong('so-thu-chuong-ho-nuoc', -30, -7.5, PI, 'Hồng hạc', 'Hồng hạc đứng một chân trên hòn đá giữa ao.', ['thu-hong-hac', 0.6], ['thu-hong-hac', 2.2, 2.2, -0.9])
    chuong('so-thu-chuong-ho-nuoc', -30, 3, -PI / 2, 'Hải mã', 'Hải mã có hai chiếc ngà dài, nằm sưởi nắng trên đá.', ['thu-hai-ma', 0.4])
    chuong('so-thu-chuong-ho-nuoc', -30, 13.5, 0, 'Rái cá', 'Rái cá bơi giỏi và rất nghịch; vịt con theo sau.', ['thu-rai-ca', 0.5], ['thu-vit-con', -2.2, 2.2, 0.8])

    // ── 7. trong vòng bên phải hồ: nhà ấp trứng, quầy thức ăn, trạm chăm sóc thú ──
    const ap = K.dat('lo-ap-trung', 30, -9.4, 0, { bien: 'Nhà ấp trứng', the: 'Bốn ổ ấp, mỗi ổ một quả trứng: thường, hiếm, sử thi, huyền thoại. ' + CHUA })
    camQuanh(ap)
    ap.cho('choTrung').forEach((p, n) => thu(['trung-thuong', 'trung-hiem', 'trung-su-thi', 'trung-huyen-thoai'][n], p.x, p.z, 0, p.y, { s: 0.8 }))
    K.dat('so-thu-quay-thuc-an', 30, 2.6, 0, { the: 'Quầy thức ăn thứ hai, cạnh trạm chăm sóc. ' + CHUA })
    const tram = K.dat('tram-cham-soc-thu', 30, 13.4, 0, { bien: 'Trạm chăm sóc thú', bac: 'bac', the: 'Chỗ tắm, chải lông, cho ăn và khám cho thú. ' + CHUA })
    camQuanh(tram)
    for (const p of tram.cho('choThu')) thu(p.kieu === 'tam' ? 'thu-cho-xu' : 'thu-meo-muop', p.x, p.z, 0.3, p.y)
    K.nguoi('nghe-bac-si', 36.6, 17.6, -0.6, { ten: 'Cô bác sĩ thú y', loi: 'Thú tới đây để tắm, chải lông và khám. Hôm nay có một bạn chó xù đang ngồi trong chậu tắm.' })
    thu('thu-cho-vang', 35.6, 19.4, -1.2); thu('thu-cun-dom', 23.6, 18.6, 0.9)

    // ── 8. phía trên: khu kỳ thú, hai nhà chim, vườn chim lớn, thuỷ cung ──
    // khu kỳ thú: bốn bãi (băng, núi lửa, rừng, đầm), mỗi bãi một con to + một con vừa; hai chỗ bay trên đài mây
    const KY = { 'bai-bang': ['thu-voi-ma-mut', 'thu-te-giac-long'], 'bai-nui-lua': ['thu-khung-long-co-dai', 'thu-khung-long-bao-chua'], 'bai-rung': ['thu-khung-long-mo-vit', 'thu-khung-long-ba-sung'], 'bai-dam': ['thu-rua-co-dai', 'thu-khung-long-gai-lung'] }
    const kl = K.dat('khu-khung-long-cap-3', -42, -37, 0, { bien: 'Khu kỳ thú', bac: 'vang', the: 'Thú cổ và khủng long: voi ma mút, khủng long cổ dài, khủng long mỏ vịt, rùa cổ khổng lồ… Trên đài mây có cá voi mây và thằn lằn bay. ' + CHUA })
    camQuanh(kl, 0.6)
    for (const p of kl.cho('choThu')) {
      if (p.kieu === 'bay') thu(p.vua > 4 ? 'thu-ca-voi-may' : 'thu-than-lan-bay', p.x, p.z, p.vua > 4 ? 0.5 : -0.7, p.y)
      else thu(KY[p.khoi][p.vua > 4 ? 0 : 1], p.x, p.z, p.vua > 4 ? 0.5 : -0.5, p.y)
    }
    K.nguoi('nghe-khoa-hoc', -36.4, -23.4, 0.4, { ten: 'Chú nghiên cứu', loi: 'Khu kỳ thú có bốn bãi: băng, núi lửa, rừng và đầm. Con to nhất là khủng long mỏ vịt ở bãi rừng.' })
    K.nguoi('ht-khung-long', -47.6, -23.2, -0.4, { ten: 'Bạn khủng long', loi: 'Tớ mặc bộ này để vào thăm khủng long cho hợp!' })
    // vườn chim lớn: chim đậu trên cành và trên trụ, chim nước trong hồ, chim lớn đứng trên bờ, hai con đang bay
    const DAU = ['thu-vet-duoi-dai', 'thu-chim-sao', 'thu-chao-mao', 'thu-boi-ca', 'thu-chim-se', 'thu-bo-cau', 'thu-go-kien', 'thu-qua', 'thu-vet-nho', 'thu-chim-sao', 'thu-chao-mao', 'thu-chim-se', 'thu-bo-cau']
    const BO = ['thu-ga-loi', 'thu-diec', 'thu-hong-hac', 'thu-co-trang', 'thu-chim-cut'], NUOC = ['thu-vit-troi', 'thu-vit-troi', 'thu-thien-nga', 'thu-ngong'], BAY = ['thu-chim-thien-duong', 'thu-chim-en']
    const vc = K.dat('vuon-chim-cap-3', 0, -37, 0, { bien: 'Vườn chim', bac: 'vang', the: 'Hai lồng lưới, một hồ chim và hai trụ chim lớn: vẹt đuôi dài, chào mào, bói cá, gà lôi, diệc, thiên nga… ' + CHUA })
    camQuanh(vc, 0.6)
    let nDau = 0, nBo = 0, nNuoc = 0, nBay = 0
    for (const p of vc.cho('choThu')) {
      const ma = p.kieu === 'dau' ? DAU[nDau++ % DAU.length] : p.kieu === 'bo' ? BO[nBo++ % BO.length] : p.kieu === 'nuoc' ? NUOC[nNuoc++ % NUOC.length] : BAY[nBay++ % BAY.length]
      thu(ma, p.x, p.z, K.giua(-1, 1), p.y)
    }
    // hai nhà chim ở hai bên vườn chim
    const nhaChim = (x, ten, loi, ds) => {
      const c = K.dat('so-thu-nha-chim', x, -29.6, 0, { bien: ten, the: loi + ' ' + CHUA }); camQuanh(c)
      c.cho('choThu').forEach((p, n) => thu(ds[n], p.x, p.z, K.giua(-0.9, 0.9), p.y))
    }
    nhaChim(-20, 'Nhà chim rừng', 'Vẹt, tu-căng và cú mèo đậu trên ba cành trong lồng.', ['thu-vet', 'thu-tu-cang', 'thu-cu-meo'])
    nhaChim(20.5, 'Nhà chim lạ', 'Chim nắng, cú tuyết và gõ kiến.', ['thu-chim-nang', 'thu-cu-tuyet', 'thu-go-kien'])
    thu('thu-chim-cong', -20.8, -23.2, 0.5); thu('thu-chim-ruoi', 15.6, -24.6, -0.8, 1.5); K.dat('cay-nhiet-doi-hoa-to', 16.4, -24.2, 0)
    K.dat('bon-tam-chim', 16.2, -27, 0); K.dat('nha-chim', -15.4, -24.6, 0)
    // thuỷ cung: bể kính lớn ở giữa, ba bể kính nhỏ, bờ băng, hai bể chạm
    const BE = ['thu-ca-heo', 'ca-map-con', 'thu-rua-bien', 'ca-kiem', 'ca-ngu', 'ca-duoi', 'ca-den-long', 'ca-cau-vong', 'ca-mat-trang'], CHAM_N = ['thu-ca-ngua', 'ca-noc'], CHAM_B = ['thu-oc-muon-hon', 'ca-sao-bien']
    const tc = K.dat('thuy-cung-cap-3', 42, -37, 0, { bien: 'Thuỷ cung', bac: 'vang', the: 'Cá heo, cá mập con và rùa biển trong bể kính lớn; hải cẩu và chim cánh cụt trên bờ băng; cá ngựa, ốc mượn hồn ở bể chạm. ' + CHUA })
    camQuanh(tc, 0.6)
    let nBe = 0, nCn = 0, nCb = 0
    for (const p of tc.cho('choThu')) {
      const ma = p.khoi === 'be-kinh' ? BE[nBe++ % BE.length] : p.khoi === 'bo-bang' ? (p.kieu === 'nuoc' ? 'ca-thu' : p.vua > 1.2 ? 'thu-hai-cau' : 'thu-chim-canh-cut') : p.kieu === 'nuoc' ? CHAM_N[nCn++ % 2] : CHAM_B[nCb++ % 2]
      thu(ma, p.x, p.z, p.khoi === 'be-kinh' ? PI / 2 + K.giua(-0.3, 0.3) : K.giua(-0.8, 0.8), p.y)
    }
    K.dat('may-ban-nuoc', 26, -24.4, 0)

    // ── 9. dọc đường vòng: ghế, đèn, thùng rác, biển chỉ đường ──
    for (const [x, z] of [[-45.8, 27.8], [45.8, 27.8], [-45.8, -21.8], [45.8, -21.8], [-3.7, 27.9], [3.7, -21.8], [-3.7, -21.8], [-38.2, 3], [38.2, 2]]) K.dat('den-duong', x, z, 0)
    K.dat('ghe-da', -24.5, 28.4, PI); K.dat('ghe-da', 24.5, 28.4, PI); K.dat('ghe-da', -29, -22.4, 0); K.dat('ghe-da', 31.5, -22.4, 0)
    K.dat('ghe-da', -37.6, -1.4, -PI / 2); K.dat('ghe-da', 37.6, -2, PI / 2)
    K.dat('thung-rac', -27, 28.4, PI); K.dat('thung-rac', 27.6, -22.4, 0); K.dat('thung-rac', 37.8, 8.6, PI / 2)
    K.dat('bien-chi-duong', -38.4, 20.2, 0); K.dat('bien-chi-duong', 38.4, 20.4, 0)

    // ── 10. cây theo vùng ──
    K.rac(['cay-nhiet-doi-tan-du', 'cay-tan-tron', 'cay-bang'], 12, [-68, -22, 28, 50], { s: [0.9, 1.25], cach: 2 })
    K.rac(['cay-bui-co', 'cay-co-lau', 'cay-da-nho', 'cay-bui-tron', 'cay-bui-co'], 30, [-68, -22, 28, 50], { s: [0.8, 1.2], cach: 0.8 })
    K.rac(['cay-sa-mac-xuong-rong-tru', 'cay-sa-mac-co-cha-la', 'cay-sa-mac-cay-kho', 'cay-sa-mac-xuong-rong-tai'], 12, [22, 68, 28, 50], { s: [0.9, 1.25], cach: 2 })
    K.rac(['cay-sa-mac-xuong-rong-tron', 'cay-sa-mac-bui-gai', 'cay-sa-mac-lo-hoi', 'cay-sa-mac-xuong-rong-hoa', 'cay-da-nho', 'cay-da-cum'], 26, [22, 68, 28, 50], { s: [0.8, 1.2], cach: 0.8 })
    K.rac(['cay-nhiet-doi-tan-du', 'cay-nhiet-doi-chuoi-rung', 'cay-chuoi', 'cay-tre', 'cay-dua', 'cay-nhiet-doi-tan-du'], 26, [-68, -46, -20, 27], { s: [0.9, 1.3], cach: 1.6 })
    K.rac(['cay-nhiet-doi-duong-xi', 'cay-nhiet-doi-la-to', 'cay-nhiet-doi-hoa-to', 'cay-nhiet-doi-bui-truc', 'cay-nhiet-doi-nam'], 30, [-68, -46, -20, 27], { s: [0.8, 1.15], cach: 0.8 })
    K.rac(['cay-thong', 'cay-thong', 'cay-tuyet-thong-thap'], 6, [46, 56.5, -20, 27], { s: [0.9, 1.2], cach: 1.6 })
    K.rac(['cay-da-lon', 'cay-da-cum', 'cay-da-nho', 'cay-bui-co', 'cay-tuyet-bui'], 16, [46, 56.5, -20, 27], { s: [0.8, 1.2], cach: 0.8 })
    K.rac(['cay-tan-tron', 'cay-bang', 'cay-phuong', 'cay-hoa-sua', 'cay-anh-dao', 'cay-thong'], 24, [-68, 56, -50, -22], { s: [0.9, 1.3], cach: 2 })
    K.rac(['cay-hoa-cuc', 'cay-hoa-tulip', 'cay-bui-hoa', 'cay-bui-tron', 'cay-hoa-cam-tu-cau', 'cay-da-nho'], 34, [-68, 56, -50, -22], { s: [0.8, 1.1], cach: 0.8 })
    K.rac(['cay-lieu', 'cay-anh-dao', 'cay-tan-tron', 'cay-hoa-sua'], 12, [-38, 38, -14, 20], { s: [0.9, 1.2], cach: 2 })
    K.rac(['cay-hoa-cuc', 'cay-hoa-tulip', 'cay-bui-hoa', 'cay-lau-ven-ho', 'cay-hoa-cam-tu-cau', 'cay-hoa-hong'], 30, [-38, 38, -14, 20], { s: [0.8, 1.1], cach: 0.8 })

    // ── 11. trên trời ──
    for (const [ma, x, z, y] of [['troi-may-bong', -40, -70, 30], ['troi-may-dai', 20, -84, 34], ['troi-may-bong', 60, -62, 28], ['troi-khinh-khi-cau', -62, -58, 24], ['troi-dan-chim', 8, -60, 22]]) K.dat(ma, x, z, 0, { y, s: 3, chan: false })
  },
}
