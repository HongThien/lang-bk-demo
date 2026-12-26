// KHU THỂ THAO — Làng BK. File của phiên lang-cong-trinh. Luật: khu/CACH-DAT.md. Xem: http://localhost:<cổng>/?khu=the-thao&nhe=0
// Chỉ ĐẶT món của kho theo mã; chưa có cách chơi (D11 chưa duyệt) ⇒ mỗi chỗ chỉ có hình và một thẻ chữ.
// BỐ CỤC (nhìn từ trên; +z là mép dưới, phía máy quay):
//   cổng về phố lớp ở giữa mép dưới → sân đón → trục giữa đi lên quảng trường có tượng linh vật → sân bóng lớn (khán đài, bảng tỉ số, cúp) ở cuối trục.
//   Hai đường ngang (z = −12 và z = 18) nối với hai đường dọc hai bên (x = ±60) thành một vòng; sân nào cũng quay mặt XUỐNG con đường nằm dưới nó.
//   · dãy sau bên trái: nhà thể chất, sân bóng chuyền, bể bơi có chòi cứu hộ     · dãy sau giữa: sân bóng lớn     · dãy sau bên phải: nhà thi đấu, đường chạy, bãi xà
//   · dãy giữa bên trái: bóng rổ, cầu lông, đá cầu, ba bàn bóng bàn               · dãy giữa bên phải: sân trượt ván, bàn cờ khổng lồ, thảm võ, tường leo
//   · mép dưới bên trái: vòng đường đua xe đạp, trong lòng vòng có khán đài, bục trao giải, trạm sửa xe · mép dưới bên phải: góc nước uống, sân bóng tập có khán đài nhỏ
// Các đoạn đường đua THẲNG TRƠN là mảng màu phẳng vẽ bằng K.hinh (nhựa, vạch mép, gờ đỏ – kem), nối các món `tt-dua-…` của kho thành một vòng kín.
// Vạch xuất phát và cổng về đích nằm ở hai đoạn chạy DỌC (hai cạnh ngắn của vòng) để giàn đèn và vòm cổng quay mặt về phía máy quay.
import { TAM, MAU } from '../kho/loi.js'
const CHUA = 'Bản thử: chỗ này mới có hình, chưa có cách chơi.'
const NHUA = '#7b8494', DO = '#e5484d' // màu mặt đường đua và gờ đỏ, lấy đúng màu của kho vui-choi
// một đoạn đường đua thẳng từ a0 tới a1, tim đường ở c; doc = true thì chạy dọc z, không thì chạy dọc x. Cùng bề rộng, vạch mép và gờ với các món `tt-dua-…` (đã nhân tỉ lệ DUA).
const DUA = 0.9
function duongDuaThang(P, a0, a1, c, doc) {
  const L = a1 - a0, giua = (a0 + a1) / 2, n = Math.max(1, Math.round(L / (1.25 * DUA)))
  const tam = (dai, rong, a, lech, y, mau) => (doc ? TAM(P, rong, dai, c + lech, y, a, mau) : TAM(P, dai, rong, a, y, c + lech, mau))
  tam(L, 5 * DUA, giua, 0, 0.04, NHUA)
  for (const s of [-1, 1]) {
    tam(L, 0.12, giua, s * 2.2 * DUA, 0.05, MAU.kem)
    for (let i = 0; i < n; i++) tam(L / n, 0.4 * DUA, a0 + L / n * (i + 0.5), s * 2.7 * DUA, 0.045, i % 2 ? MAU.kem : DO)
  }
}
export const KHU = {
  ma: 'the-thao', ten: 'Khu thể thao', phu: 'sân bóng lớn, bóng rổ, bể bơi, đường chạy',
  kho: ['vui-choi', 'cong-trinh', 'trang-tri', 'cay', 'xe', 'thanh-pho', 'truong'],
  o: [-11, -8, 11, 8],                          // 23 × 17 ô = 138 × 102
  troi: 'troi-sang-som',
  nen: 'dat-co',                                // cỏ trơn: cỏ có hoa nhô lên sẽ chọc qua mặt sân và mặt đường đua
  mauNgoai: '#a8dd8c',
  vao: { x: 0, z: 42.5, huong: Math.PI },
  dung(K) {
    // đặt một món rồi giữ trống cả ô đất của nó (rong × sau khai trong kho, nhân với tỉ lệ phóng) ⇒ cây rải không mọc vào sân, vào lối trước mặt món
    const D = (ma, x, z, ry = 0, tuy = {}) => {
      const h = K.dat(ma, x, z, ry, tuy), m = K.mon(ma), s = tuy.s || 1
      if (m && m.rong && m.sau) { const ngang = Math.abs(Math.sin(ry)) > 0.5, w = (ngang ? m.sau : m.rong) * s / 2, d = (ngang ? m.rong : m.sau) * s / 2; K.cam(x - w, x + w, z - d, z + d) }
      return h
    }
    const the = (chu) => ({ the: chu + ' ' + CHUA })

    // cỏ có hoa dại: chỉ lát ở mấy dải chỉ có cây và hàng rào cây
    K.lat('dat-co-hoa', -11, -2, -11, 3); K.lat('dat-co-hoa', 11, -2, 11, 3); K.lat('dat-co-hoa', -4, -8, -4, -5); K.lat('dat-co-hoa', 4, -8, 4, -5)
    K.lat('dat-co-hoa', -1, 0, -1, 2); K.lat('dat-co-hoa', 9, 4, 11, 7)

    // ── 1. đường: trục giữa, hai đường ngang, hai đường dọc hai bên; quảng trường trước sân bóng lớn là một khối 3 × 3 ô đường ──
    K.duong([[0, 9], [0, -2]])
    K.duong([[-10, -2], [10, -2]]); K.duong([[-10, 3], [10, 3]])
    K.duong([[-10, -2], [-10, 3]]); K.duong([[10, -2], [10, 3]])
    K.duong([[-1, -3], [1, -3]]); K.duong([[-1, -1], [1, -1]])

    // ── 2. cổng về phố lớp, sân đón ──
    K.lat((i, j) => ((i + j) % 2 ? 'dat-gach' : 'dat-quang-truong'), -2, 4, 2, 8); K.cam(-15, 15, 21, 51)
    K.dat('cong-vung-khac', 0, 48, Math.PI, { diem: false }); K.cong(0, 45.4, 'pho')
    K.nguoi('lon-bao-ve', 4.8, 44.6, -0.5, { ten: 'Bác bảo vệ', loi: 'Cổng sau lưng bác về phố lớp của cháu. Đi thẳng là tới sân bóng lớn; đường đua ở bên trái, sân bóng tập ở bên phải.' })
    K.bien(-9.5, 4.4, 37, 3.6, 'Khu thể thao', 'sân bóng · bể bơi · đường đua', 'vang')
    K.dat('cong-bong-bay', 0, 23.4, 0, { s: 1.5, chan: false })
    D('cot-dong-ho-lon', 9.6, 27.4, 0, the('Đồng hồ lớn của khu thể thao, chỗ hẹn nhau trước giờ tập.'))
    K.dat('cot-co', -12.5, 31, 0); K.dat('cot-co', -8.6, 26.4, 0)
    K.dat('bang-tin', 10.5, 39, -Math.PI / 2, the('Bảng tin của khu thể thao: lịch mở cửa các sân, sơ đồ khu.'))
    K.dat('bien-chi-duong', 4.9, 32.6, 0)
    for (const x of [-11, 11]) { K.dat('bon-hoa', x, 44.5, 0); K.dat('den-duong', x * 1.2, 22.6, 0) }
    K.dat('ghe-da', -7, 46, Math.PI); K.dat('thung-rac', 7.6, 47.4, Math.PI); K.dat('voi-nuoc', 11, 33.4, -Math.PI / 2)
    K.dat('gia-xe-dap', -9, 41.5, Math.PI / 2); K.dat('xe-dap-dia-hinh', -11.4, 41, 0.2, { chan: false }); K.dat('xe-dap', -11.5, 42.6, -0.15, { chan: false })
    // hàng rào dọc mép dưới, hai bên cổng
    for (let x = -66; x <= 66; x += 6) if (Math.abs(x) > 6) K.dat('ria-hang-rao', x, 47.4, 0)

    // ── 3. quảng trường có tượng linh vật, sân trước và sân bóng lớn ──
    K.lat('dat-quang-truong', -3, -3, 3, -3); K.cam(-21, 21, -21, -15); K.cam(-9, 9, -21, -3)
    D('tuong-linh-vat', 0, -12, 0, the('Tượng linh vật Bé Mầm đứng giữa quảng trường, trước sân bóng lớn.'))
    D('san-bong-cap-3', 0, -34.6, 0, { s: 1.25, ...the('Sân bóng lớn của làng: khán đài ba mặt, bảng tỉ số, đèn sân và bục đặt cúp.') })
    K.bien(-10.6, 4.2, -18.4, 3.4, 'Sân bóng lớn', 'khán đài · bảng tỉ số', 'vang')
    K.dat('cot-co', -15, -17.6, 0); K.dat('cot-co', 14, -17.6, 0)
    for (const x of [-18.4, 18.4]) { K.dat('bon-hoa', x, -16.6, 0); K.dat('den-duong', x * 0.52, -20.2, 0) }
    for (const [x, z, ry] of [[-6.4, -19.4, 0], [6.4, -19.4, 0], [-6.4, -4.4, Math.PI], [6.4, -4.4, Math.PI]]) K.dat('ghe-da', x, z, ry)
    K.dat('thung-rac', 8, -8, -Math.PI / 2); K.dat('bien-chi-duong', -7.8, -7.8, 0)
    K.nguoi('lon-thay-giao', 5.4, -16.2, -0.4, { ten: 'Thầy thể dục', loi: 'Chào em. Sân bóng lớn ở ngay sau lưng thầy. Bể bơi ở bên trái, đường chạy và nhà thi đấu ở bên phải.' })
    K.nguoi('nam-da-bong', -4.6, -30.4, 0.5, { ten: 'Bạn Tí', loi: 'Tớ đang tập sút bóng. Khán đài ở phía sau, bảng tỉ số ở góc bên phải.' })

    // ── 4. dãy sau bên trái: nhà thể chất, sân bóng chuyền, bể bơi trên nền lát ──
    K.lat('dat-via-he', -10, -5, -5, -3); K.lat('dat-via-he', -10, -6, -8, -6); K.cam(-63, -27, -33, -15); K.cam(-63, -45, -39, -33)
    D('tr-nha-the-chat', -55.5, -43, 0, { ...the('Nhà thể chất: chỗ tập trong nhà những hôm trời mưa.'), bien: 'Nhà thể chất', bac: 'bac' })
    D('tt-san-bong-chuyen', -33.5, -42, 0, the('Sân bóng chuyền có lưới giữa sân.'))
    D('tt-be-boi', -50, -25.7, 0, { s: 1.2, ...the('Bể bơi có các làn bơi, bục xuất phát và cầu nhảy.') })
    D('vc-choi-cuu-ho', -35.6, -27.6, -Math.PI / 2, the('Chòi cứu hộ trông cả bể bơi.'))
    for (const z of [-20.4, -31.2]) { K.dat('o-che-nang', -31.2, z, 0, { chan: false }); K.dat('ghe-nam', -32.5, z + 0.6, Math.PI / 2 + 0.2); K.dat('ghe-nam', -29.9, z + 0.6, Math.PI / 2 - 0.2) }
    K.dat('voi-nuoc', -44.6, -16.4, 0); K.dat('chau-canh', -61.4, -16.6, 0); K.dat('chau-canh', -28.4, -16.4, 0); K.dat('ghe-da', -44, -34.6, 0)
    K.nguoi('dip-do-boi', -37.4, -21.4, -0.5, { ten: 'Anh cứu hộ', loi: 'Xuống nước nhớ khởi động trước nhé. Bục xuất phát ở đầu bên trái, cầu nhảy ở đầu bên phải của bể.' })

    // ── 5. dãy sau bên phải: nhà thi đấu, đường chạy, bãi xà ──
    D('tp-nha-thi-dau', 55, -40.6, 0, { ...the('Nhà thi đấu mái vòm, có cúp đặt trước cửa.'), nhan: 'Vào nhà thi đấu', bien: 'Nhà thi đấu', bac: 'vang' })
    D('tt-duong-chay', 37, -27, 0, { s: 1.5, ...the('Đường chạy có vạch xuất phát, khúc cua và vạch đích.') })
    D('tt-xa-don-xa-kep', 57, -23.5, 0, the('Bãi xà đơn, xà kép và vòng treo.'))
    K.dat('ban-ghe-vuon', 31, -42.6, 0); K.dat('ban-ghe-vuon', 37.5, -42.6, 0); K.dat('voi-nuoc', 44.4, -40, 0); K.dat('ghe-da', 50, -18, 0)
    K.nguoi('lon-co-giao', 48.8, -20.4, -0.7, { ten: 'Cô huấn luyện', loi: 'Vạch xuất phát ở đầu bên phải đường chạy, vạch đích ở đầu bên trái. Em khởi động kĩ rồi hãy chạy nhé.' })

    // ── 6. dãy giữa bên trái: bóng rổ, cầu lông, đá cầu; ba bàn bóng bàn trên dải gạch phía sau ──
    K.lat('dat-gach', -9, -1, -5, -1); K.cam(-57, -27, -9, -3)
    D('tt-san-bong-ro', -46, 5.4, 0, the('Sân bóng rổ có hai cột rổ.'))
    D('tt-san-cau-long', -29.5, 6.3, 0, the('Sân cầu lông có lưới giữa sân.'))
    D('tt-san-da-cau', -15, 6.3, 0, the('Sân đá cầu.'))
    for (const x of [-50, -42, -34]) D('tt-ban-bong-ban', x, -6, 0, the('Bàn bóng bàn ngoài trời.'))
    K.dat('may-ban-nuoc', -29, -7.4, 0); K.dat('ghe-da', -21, -6.2, 0); K.dat('ghe-da', -14.6, -6.2, 0); K.dat('thung-rac', -24.6, -7.6, 0)
    K.nguoi('dip-the-thao', -40.6, 12.4, 0.3, { ten: 'Bạn Khoa', loi: 'Tớ chờ bạn tới để ném rổ. Sân cầu lông và sân đá cầu ở ngay bên phải.' })

    // ── 7. dãy giữa bên phải: sân trượt ván, bàn cờ khổng lồ, thảm võ; tường leo phía sau ──
    D('tt-san-truot-van', 15, 5.4, 0, the('Sân trượt ván có ống nửa, dốc và thanh trượt.'))
    D('tt-ban-co', 31.5, 6.4, 0, the('Bàn cờ khổng lồ, quân cờ cao tới ngang người.'))
    D('tt-tham-vo', 47, 6.4, 0, the('Thảm võ có bục, chỗ tập võ.'))
    D('tt-tuong-leo', 47, -4.4, 0, { ...the('Tường leo có các mấu bám nhiều màu và đệm ở dưới.'), bien: 'Tường leo', bac: 'dong' })
    K.dat('ban-co-da', 27.4, -4.8, 0); K.dat('ban-co-da', 33.6, -4.8, 0); K.dat('ghe-da', 11.4, -5.6, 0); K.dat('ghe-da', 18.6, -5.6, 0)
    K.dat('xe-van-truot', 6.2, 12.2, 0.6, { chan: false }); K.dat('xe-truot-day', 24.4, 12, -0.4, { chan: false })
    K.nguoi('pl-ninja', 41.2, 12.2, 0.5, { ten: 'Bạn Khôi', loi: 'Tớ mặc đồ võ rồi, lên thảm là tập ngay. Tường leo ở phía sau, cao lắm đấy.' })

    // ── 8. mép dưới bên trái: vòng đường đua xe đạp (các món đường đua phóng DUA = 0,9 cho vừa dải đất) ──
    //   bốn đoạn cua ở bốn góc; cạnh phải: vạch xuất phát (xe chạy về phía máy quay); cạnh trái: cổng về đích; hai cạnh dài là đường thẳng trơn
    const U = 10 * DUA, xL = -61, xR = -23, zT = 27, zM = 36, zB = 45, dua = (tuy) => ({ s: DUA, ...tuy })
    K.cam(xL - 6, xR + 6, zT - 5.5, zB + 5.5)
    K.hinh((P) => {
      duongDuaThang(P, xL + U / 2, xR - U / 2, zT); duongDuaThang(P, xL + U / 2, xR - U / 2, zB)
      duongDuaThang(P, zM - U / 2, zM - 3 * DUA, xL, true); duongDuaThang(P, zM + 3 * DUA, zM + U / 2, xL, true)
    }, -42, 36)
    K.dat('tt-dua-doan-cua', xL, zT, -Math.PI / 2, dua({ diem: false }))
    K.dat('tt-dua-doan-cua', xR, zT, Math.PI, dua({ diem: false }))
    K.dat('tt-dua-doan-cua', xL, zB, 0, dua(the('Đoạn cua có gờ của đường đua.')))
    K.dat('tt-dua-doan-cua', xR, zB, Math.PI / 2, dua(the('Đoạn cua có gờ của đường đua.')))
    K.dat('tt-dua-cong-ve-dich', xL, zM, 0, dua(the('Cổng về đích của đường đua.')))
    const xp = K.dat('tt-dua-vach-xuat-phat', xR, zM, 0, dua(the('Vạch xuất phát có giàn đèn và bốn ô chờ.')))
    const XE = ['xe-dap-dua', 'xe-dap-dia-hinh', 'xe-dap', 'xe-dap-mini']
    if (xp) xp.cho('choXe').forEach((p, i) => K.dat(XE[i % XE.length], p.x, p.z, p.ry, { y: p.y, chan: false }))
    D('tt-dua-khan-dai', -45, 32.4, 0, the('Khán đài của đường đua, nằm trong lòng vòng đua.'))
    D('tt-dua-buc-trao-giai', -45, 39.2, 0, the('Bục trao giải ba bậc.'))
    D('tt-dua-tram-sua-xe', -32.5, 35.4, 0, the('Trạm sửa xe của đường đua: giá treo xe, tủ đồ nghề, bơm lốp.'))
    for (const z of [31.6, 35.2, 38.8]) K.dat('cay-bui-vuong', -54.6, z, 0)
    K.dat('coc-tieu', -52.6, 41.2, 0); K.dat('coc-tieu', -37.6, 41.2, 0)
    K.nguoi('lon-sua-xe', -38.2, 38.6, 0.3, { ten: 'Chú sửa xe', loi: 'Xe hỏng thì mang vào trạm cho chú. Bốn chiếc xe đang chờ ở vạch xuất phát bên phải là của các bạn lớp cháu.' })
    K.nguoi('nu-nang-dong', -16.8, 38.4, 0.7, { ten: 'Bạn Vy', loi: 'Tớ đứng đây xem vạch xuất phát. Đường đua chạy một vòng, cổng về đích ở cạnh bên kia.' })

    // ── 9. mép dưới bên phải: góc nước uống trên nền gạch, sân bóng tập có khán đài nhỏ ──
    K.lat('dat-gach', 3, 4, 4, 6); K.cam(15, 27, 21, 45)
    K.dat('quay-nuoc-mia', 18.2, 24.4, 0, the('Xe nước mía.')); K.dat('quay-hang', 23.4, 24.6, 0, the('Quầy bán nước và đồ ăn nhẹ.'))
    for (const x of [18.4, 24]) for (const z of [30.8, 36]) { K.dat('ban-ghe-vuon', x, z, 0); K.dat('o-che-nang', x, z, 0, { chan: false }) }
    K.dat('may-ban-nuoc', 26, 24.2, 0); K.dat('thung-rac', 15.9, 27.6, Math.PI / 2)
    K.nguoi('lon-ban-nuoc', 20.8, 27.4, 0.2, { ten: 'Bà bán nước', loi: 'Tập xong thì ra đây uống nước cho mát. Bàn có ô che ở ngay bên cạnh.' })
    D('san-bong-san-nho', 39, 36.4, 0, the('Sân bóng tập, nhỏ hơn sân bóng lớn.'))
    D('san-bong-khan-dai', 39, 25.4, 0, the('Khán đài nhỏ của sân bóng tập.'))
    D('san-bong-khung-thanh', 57.6, 36.4, -Math.PI / 2, the('Khung thành để tập sút.'))
    K.dat('ghe-da', 57.4, 26.4, 0); K.dat('voi-nuoc', 52, 44.6, Math.PI); K.dat('ghe-da', 32, 45.8, Math.PI); K.dat('ghe-da', 46, 45.8, Math.PI)

    // ── 10. dọc các đường: đèn, hàng rào cây, thùng rác ──
    for (const x of [-57, -39, -24, 24, 37, 51]) K.dat('den-duong', x, -15.7, 0)
    for (const x of [-56, -37, -22.2, -6, 6, 25, 38.6, 54]) K.dat('den-duong', x, 14.4, 0)
    for (const z of [3, 9]) { K.dat('den-thap', -3.6, z, 0); K.dat('den-thap', 3.6, z, 0) }
    for (const z of [-6, 0, 6, 12]) { K.dat('cay-hang-rao', -64.6, z, Math.PI / 2); K.dat('cay-hang-rao', 64.6, z, Math.PI / 2) }
    K.dat('thung-rac', -9.8, 13.8, Math.PI); K.dat('thung-rac', 9.8, 13.8, Math.PI); K.dat('thung-rac', -56.4, -8, 0); K.dat('thung-rac', 56.4, 13.6, Math.PI)

    // ── 11. cây, bụi, hoa: rải ở các dải cỏ còn trống (không rải vào sân, lối đi, nền lát) ──
    const CAY = ['cay-tan-tron', 'cay-tan-tron', 'cay-bang', 'cay-thong', 'cay-hoa-sua', 'cay-xoai'], HOA = ['cay-bui-tron', 'cay-bui-hoa', 'cay-hoa-cuc', 'cay-bui-co', 'cay-hoa-cam-tu-cau']
    K.rac(CAY, 6, [-26.5, -21, -49, -22], { s: [1, 1.3], cach: 1.4 }); K.rac(CAY, 6, [21, 26, -49, -37], { s: [1, 1.3], cach: 1.4 }) // hai bên sân bóng lớn
    K.rac(CAY, 6, [-68, -64.5, -50, -16], { s: [1, 1.3], cach: 1.4 }); K.rac(CAY, 6, [64, 68, -50, -16], { s: [1, 1.3], cach: 1.4 })     // hai mép ngoài dãy sau
    K.rac(CAY, 4, [-46, -41, -49.5, -37], { s: [0.95, 1.2], cach: 1.4 }); K.rac(CAY, 5, [27, 46, -50, -45.5], { s: [1, 1.3], cach: 1.5 })
    K.rac(CAY, 4, [-9, -4.5, -1, 13], { s: [0.95, 1.2], cach: 1.5 }); K.rac(CAY, 4, [4.5, 6.6, -8, 13], { s: [0.9, 1.1], cach: 1.2 })     // hai bên trục giữa
    K.rac(CAY, 5, [-26, -10, -8.6, -1], { s: [0.95, 1.2], cach: 1.6 }); K.rac(CAY, 6, [7, 40, -8.6, -1.6], { s: [0.95, 1.2], cach: 1.6 }) // sau các sân dãy giữa
    K.rac(CAY, 3, [52.5, 56.5, -8, 13], { s: [0.9, 1.15], cach: 1.4 })
    K.rac(CAY, 4, [-68, -65, -9, 21], { s: [0.9, 1.2], cach: 1.2 }); K.rac(CAY, 4, [65, 68, -9, 21], { s: [0.9, 1.2], cach: 1.2 })
    K.rac(CAY, 9, [50, 67, 22, 46], { s: [1, 1.3], cach: 1.6 })                                                                              // quanh sân bóng tập
    K.rac(HOA, 56, [-68, 68, -50, 46.5], { s: [0.8, 1.1], cach: 0.9 })

    // ── 12. trên trời ──
    K.dat('troi-khinh-khi-cau', 50, -60, 0, { y: 26, s: 1.6, chan: false }); K.dat('troi-dan-chim', -32, -64, 0, { y: 30, s: 2, chan: false })
    for (const [x, z, y] of [[-56, -68, 30], [6, -72, 34], [62, -54, 28]]) K.dat(K.pick(['troi-may-bong', 'troi-may-dai']), x, z, 0, { y, s: 3, chan: false })
    K.dat('troi-dieu-giay', 58, 22, 0.6, { y: 16, s: 1.2, chan: false })
  },
}
