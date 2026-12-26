// KHU LÀNG QUÊ — cổng làng, đình, cây đa giếng nước, chợ quê, ao sen, sông có cầu ngói, cánh đồng lúa. Luật: khu/CACH-DAT.md. Xem: http://localhost:<cổng>/?khu=lang-que&nhe=0
// Bố cục (ô = 6; +z là phía máy quay): cổng làng và luỹ tre ở mép dưới → đường làng chạy thẳng lên, qua ngã tư có cây đa và giếng nước, tới cầu ngói bắc qua sông.
// Bên kia sông là cánh đồng lúa, có bờ ruộng đi ra giữa đồng và cối xay nước sát mép sông. Trong làng: đình và sân đình ở trên bên trái, chợ quê và chùa một cột
// ở trên bên phải; ao sen ở dưới bên trái, có mương dẫn nước từ sông xuống; hai nếp nhà ba gian, chuồng gà và lò gốm ở dưới bên phải.
// Qua cầu tre bắc ngang mương là vườn rau, chuồng bò, chuồng lợn ở rìa trái.
//
// CẦN THÊM Ở MÁY DỰNG (dung.js):
//  1. Ô `vn-ruong-lua` khai `ruong: 'TPDX'` nhưng máy chưa đọc `ruong` ⇒ em lội xuyên ruộng, cây rải mọc giữa ruộng. Ở đây tự khai bằng K.nuoc cho cả cánh đồng.
//     Nên đọc: ô có `ruong` ⇒ nửa ô phía đó là nước ruộng (không đi được, không rải).
//  2. Món khai `cao` là SỐ chưa được đọc: `vn-cau-ngoi` (hai đầu dốc, nhịp giữa cao 1,5), `vn-cau-tre` (mặt cầu vồng 0,25 → 0,9) ⇒ ở đây tự khai K.doc / K.san.
//  3. `chan` của món bị nới 0,4 mỗi phía lúc chơi ⇒ bốn cặp cọc của `vn-cau-tre` (cách tim cầu 0,45) bít lối giữa cầu ⇒ ở đây đặt `chan: false` cho cầu tre.
//  4. K.duong không nối được đường đất vào đầu cầu: ô cuối đường luôn là ô "đầu lối" (đường dừng ở giữa ô). Ở đây lợi dụng đúng điều đó: kéo đường tới ô bờ sông
//     ở hai đầu cầu ngói và một đầu cầu tre ⇒ ô bờ thành một mỏm đất có đầu lối nằm ngay chân cầu.
//  5. Nền ngoài khu chỉ có một màu ⇒ khúc sông chạy ra hai mép khu được nối dài bằng hai mảng phẳng trong K.hinh.
import { BOX } from '../kho/loi.js'

const LOI_MON = ['duong-loi-mon', 'duong-loi-mon-cua', 'duong-loi-mon-nga-ba', 'duong-loi-mon-nga-tu', 'duong-loi-mon-cut']
const CHUA = 'Bản thử: chỗ này mới có hình, chưa có cách chơi.'
const CO = '#a8dd8c', NUOC = '#7fd0f5' // đúng màu ô cỏ và ô mặt nước của kho

export const KHU = {
  ma: 'lang-que', ten: 'Làng quê', phu: 'cổng làng, đình, ao sen, chợ quê',
  kho: ['viet-nam', 'nong-trai', 'cay', 'thu'],
  o: [-10, -7, 10, 7],                  // 21 × 15 ô = 126 × 90
  troi: 'troi-chieu',
  mauNgoai: CO,
  nen: ['dat-co', 'dat-co', 'dat-co', 'dat-co-hoa'],
  vao: { x: 0, z: 28, huong: Math.PI },
  dung(K) {
    const N = Math.PI / 2 // một góc vuông
    const nho = (ma, x, z, ry = 0, s = 1, y = 0) => K.dat(ma, x, z, ry, { s, y, chan: false, diem: false }) // món nhỏ đi xuyên qua được, món nổi trên nước, món trên trời
    const thu = (tay, ds) => tay && tay.cho('choThu').forEach((p, n) => ds[n] && K.dat(ds[n], p.x, p.z, p.ry + n * 2.1, { y: p.y, chan: false, diem: false })) // thú đứng đúng chỗ `choThu` của chuồng

    // ── 0. ngoài khu: sông chảy tiếp ra hai bên ──
    K.hinh((P) => { for (const s of [-1, 1]) BOX(P, 400, 0.2, 12, s * 263, -0.1, -18, NUOC) }, 0, -18)

    // ── 1. cổng làng ở mép dưới, luỹ tre chạy hai bên ──
    K.dat('vn-cong-lang', 0, 41, 0, { diem: false })
    K.cong(0, 38, 'pho')
    for (let n = 0; n < 8; n++) for (const s of [-1, 1]) K.dat('vn-luy-tre', s * (9.3 + n * 6.8), 42.4, 0)
    K.bien(-6.2, 4.4, 30.2, 3.4, 'Làng quê', 'cổng làng, đình, ao sen, chợ quê', 'vang')
    K.nguoi('nghe-nong-dan', 4.8, 30.4, -0.5, { ten: 'Bác Tám', loi: 'Cháu về chơi làng đấy à? Cứ theo đường làng mà đi: tới gốc đa thì rẽ trái vào đình, rẽ phải ra chợ, đi thẳng là qua cầu ngói ra đồng.' })

    // ── 2. sông chảy ngang khu (nước rộng 12), bờ cỏ hai bên ──
    K.lat('nuoc-bo-co', -10, -4, 10, -4, 0)
    K.lat('nuoc-mat', -10, -3, 10, -3)
    K.lat('nuoc-bo-co', -10, -2, 10, -2, 2)

    // ── 3. mương dẫn nước từ sông xuống ao sen (nước rộng 6), ao sen ở dưới ──
    K.o('nuoc-goc-loi-co', -5, -2, 1); K.o('nuoc-goc-loi-co', -4, -2, 2)        // cửa mương ở bờ dưới của sông
    K.lat('nuoc-bo-co', -5, -1, -5, 3, 1); K.lat('nuoc-bo-co', -4, -1, -4, 3, 3)
    K.ho(-6, 4, -2, 6, { bo: 'co', sen: 0 })
    K.o('nuoc-goc-loi-co', -5, 4, 0); K.o('nuoc-goc-loi-co', -4, 4, 3)          // mương đổ vào bờ trên của ao
    K.lat('vn-ao-sen', -5, 5, -3, 5)

    // ── 4. đường làng (máy tự chọn thẳng, cua, ngã ba, ngã tư, đầu lối) ──
    K.duong([[0, 8], [0, -2]], LOI_MON)                                           // từ cổng lên chân cầu ngói: ô bờ sông (0, −2) thành mỏm đất có đầu lối
    K.duong([[0, -4], [0, -8]], ['vn-duong-bo-ruong', ...LOI_MON])               // bên kia sông: mỏm đất chân cầu rồi bờ ruộng chạy ra giữa đồng
    K.duong([[-4, 2], [9, 2]], LOI_MON)                                           // đường ngang: đầu trái là mỏm đất chân cầu tre, đầu phải dừng trước chùa
    K.duong([[0, 6], [9, 6]], LOI_MON)                                            // ngõ trước hai nếp nhà, tới lò gốm
    K.duong([[-9, 2], [-6, 2]], LOI_MON)                                          // lối trong vườn rau, dừng trước cầu tre

    // ── 5. cầu ngói qua sông: hai đầu dốc, nhịp giữa cao 1,5 (máy chưa đọc `cao` của món ⇒ tự khai) ──
    K.dat('vn-cau-ngoi', 0, -18, N, { the: 'Cầu gỗ lợp ngói bắc qua sông, hai bên có ghế ngồi hóng mát. Bên kia cầu là cánh đồng. ' + CHUA })
    K.doc(-1.3, 1.3, -24.2, -21.2, 0, 1.5, 'D'); K.san(-1.3, 1.3, -21.2, -14.8, 1.5, { cau: true }); K.doc(-1.3, 1.3, -14.8, -11.8, 0, 1.5, 'X')

    // ── 6. cầu tre qua mương: mặt cầu vồng, hai đầu 0,25, giữa 0,9 ──
    K.dat('vn-cau-tre', -28.5, 12, 0, { chan: false, the: 'Cầu tre có tay vịn bắc qua mương. Bên kia là vườn rau và chuồng trại. ' + CHUA })
    K.loiDi(-31.5, -25.5, 11.3, 12.7)
    K.doc(-31.5, -28.5, 11.3, 12.7, 0.25, 0.9, 'P'); K.doc(-28.5, -25.5, 11.3, 12.7, 0.25, 0.9, 'T')

    // ── 7. đình làng và sân đình ──
    K.lat('vn-san-gach', -3, 0, -1, 1)
    K.dat('vn-dinh-lang', -12, -2, 0, { the: 'Đình làng: nơi cả làng họp việc làng và mở hội mỗi mùa xuân. ' + CHUA })
    K.dat('vn-cay-neu', -19.4, 6.6, 0, { the: 'Cây nêu dựng ở sân đình mỗi dịp Tết. ' + CHUA })
    K.dat('vn-trong-hoi', -5.2, 6.4, 0, { the: 'Trống hội: tiếng trống nổi lên là cả làng kéo ra sân đình. ' + CHUA })
    K.nguoi('dip-ao-dai-nam', -15.6, 6.2, 0.4, { ten: 'Cụ Từ', loi: 'Lão trông nom đình làng đã ba chục năm. Đình này có từ đời các cụ, mái cong như con thuyền úp đấy cháu ạ.' })
    nho('cay-mai', -20, 1.6); nho('cay-dao', -4.2, 1.6)

    // ── 8. cây đa, giếng nước, quán nước chè ở ngã tư ──
    K.dat('vn-cay-da-gieng', 10.5, 1, 0, { the: 'Cây đa đầu làng và giếng nước: ai đi làm đồng về cũng ghé ngồi nghỉ. ' + CHUA })
    K.dat('vn-ban-nuoc-che', 17.8, 5, 0, { the: 'Quán nước chè dưới gốc đa: chè xanh, kẹo lạc, bánh đa. ' + CHUA })
    K.nguoi('lon-ban-nuoc', 17.8, 3.6, 0, { ten: 'Bà Năm', loi: 'Vào đây uống bát nước chè cho mát đã cháu. Bà ngồi gốc đa này bán nước từ hồi mẹ cháu còn bé tí.' })
    nho('thu-cho-vang', 14.2, 7.4, 0.8); nho('thu-chim-se', 6.6, 6.8, 2); nho('thu-chim-se', 7.6, 7.6, -1)

    // ── 9. chợ quê ──
    K.lat('dat-san-dat', 4, 0, 6, 1)
    K.dat('vn-cho-que', 31, 0.6, 0, { the: 'Chợ quê họp dưới mái lá: rau quả, đồ gốm, quà bánh. ' + CHUA })
    K.nguoi('lon-ban-hang', 30.4, -0.2, 0.2, { ten: 'Cô Ba', loi: 'Mua gì đi cháu ơi! Rau mới hái sáng nay, cá vừa kéo lưới ngoài sông, còn nồi đất thì của lò gốm cuối làng.' })
    K.dat('vn-ganh-hang-rong', 21.4, 7, 0.3, { the: 'Gánh hàng rong: hai thúng quà quê, đòn gánh và chiếc nón lá. ' + CHUA })
    K.dat('vn-sao-phoi-non', 41.2, 6.2, 0, { the: 'Sào phơi nón lá, mỗi chiếc khâu mất cả buổi. ' + CHUA })
    K.dat('vn-ganh-hang-rong', 43.4, -2.6, -0.4, { the: 'Gánh rau của một bác trong làng mang ra chợ bán. ' + CHUA })
    nho('thu-meo-muop', 38.6, 7.4, -0.7)

    // ── 10. chùa một cột giữa ao sen ở góc trên bên phải ──
    K.dat('vn-chua-mot-cot', 54, -2, 0, { the: 'Ngôi chùa nhỏ dựng trên một cột đá giữa ao sen. ' + CHUA })
    K.nguoi('nu-ao-dai', 50.6, 5, 0.6, { ten: 'Chị Sen', loi: 'Chị ra chùa thắp hương rồi ngắm sen. Mùa này sen nở, đứng đây thơm lắm em ạ.' })
    nho('cay-dao', 47.8, -6.6); nho('cay-phuong', 60, 5.4); nho('cay-mai', 47.6, 2.6)

    // ── 11. hai nếp nhà ba gian, chuồng gà, lò gốm ──
    K.dat('vn-nha-ba-gian', 15, 25, 0, { the: 'Nhà ba gian mái ngói, trước nhà có sân gạch để phơi thóc. ' + CHUA })
    K.dat('vn-nha-ba-gian', 38, 25, 0, { the: 'Nhà ba gian mái ngói, trước nhà có sân gạch để phơi thóc. ' + CHUA })
    thu(K.dat('nt-chuong-ga', 26.2, 21.5, 0, { the: 'Chuồng gà sau nhà: sáng nào gà trống cũng gáy gọi cả xóm dậy. ' + CHUA }), ['thu-ga-mai', 'thu-ga-trong', 'thu-ga-mai'])
    K.dat('vn-chum-vai', 24.4, 28.4, 0, { the: 'Chum và vại hứng nước mưa ở góc sân. ' + CHUA })
    K.dat('vn-coi-gia-gao', 27.4, 31, 0, { the: 'Cối giã gạo đạp bằng chân. ' + CHUA })
    K.dat('nt-dong-rom', 5.8, 21.6, 0.4)
    K.dat('vn-lo-gom', 55, 24, 0, { the: 'Lò gốm của làng: nặn, phơi rồi nung thành nồi đất, chum, vại. ' + CHUA })
    K.nguoi('nghe-hoa-si', 53.4, 28.6, -0.6, { ten: 'Chú Sáu', loi: 'Chú làm gốm ở lò này. Đất sét lấy ngoài bờ sông, nặn xong phơi ba nắng rồi mới cho vào lò.' })
    nho('thu-ga-trong', 10.6, 30.4, 1.1); nho('thu-ga-mai', 12.8, 31.4, -0.6); nho('thu-ga-con', 13.6, 30.6, 0.4); nho('thu-ga-con', 12.2, 30.2, 2.3); nho('thu-ga-con', 13.9, 31.6, -1.6)
    nho('thu-meo-den', 41, 28.6, 0.9); nho('thu-cho', 34.4, 30.8, -0.5)
    for (const [ma, x, z] of [['cay-chuoi', 5.6, 28], ['cay-chuoi', 7.2, 17.6], ['cay-buoi', 25.6, 16.6], ['cay-xoai', 47.6, 18.4], ['cay-cam', 30.6, 17], ['cay-chuoi', 46.8, 30.6], ['cay-chuoi', 60.2, 31.4], ['cay-xoai', 21.6, 17.2]]) K.dat(ma, x, z, K.giua(0, 6))

    // ── 12. ao sen ──
    K.dat('vn-thuyen-nan', -18.6, 26.6, 0.5, { y: 0.02, chan: false, diem: false }) // thuyền nan hái sen, đậu giữa ao
    for (const [x, z, ry] of [[-29, 33.4, 0.8], [-26.6, 34.4, -2.2], [-14.6, 33, 2.6]]) nho('thu-vit', x, z, ry, 1, 0.03)
    nho('thu-vit-con', -27.6, 33, 1.4, 1, 0.03); nho('thu-vit-con', -25.4, 33.4, 0.3, 1, 0.03)
    nho('thu-ngong', -7.2, 30.4, -1.8); nho('thu-ngong', -6.6, 32.2, -1.2)
    for (const [x, z] of [[-37.4, 27], [-10.6, 22.6], [-37.2, 36.6], [-10.4, 37.4], [-20.6, 22.4]]) nho('cay-lau-ven-ho', x, z, K.giua(0, 6))
    K.dat('cay-phuong', -6.4, 21.4, 0.4)
    K.diem(-22, 38.2, 'Ngắm ao sen', { tieuDe: 'Ao sen', noiDung: 'Ao sen giữa làng, nước lấy từ sông theo con mương nhỏ. Mùa hè sen nở kín mặt ao. ' + CHUA }, 2.6)

    // ── 13. rìa trái, bên kia mương: vườn rau, chuồng bò, chuồng lợn ──
    K.lat('dat-nau', -10, -1, -7, 0)
    const luong = (ma, x0, n, z) => { for (let c = 0; c < n; c++) nho(ma, x0 + c * 1.2, z, N) } // một luống: mỗi lần đặt là ba khóm (mầm, đang lớn, chín), xoay để mầm ở gần, chín ở xa
    luong('nt-ngo', -60.4, 8, -6.4); luong('nt-mia', -49.4, 8, -6.4)
    luong('nt-bap-cai', -60.4, 8, -1.2); luong('nt-ca-chua', -49.4, 8, -1.2)
    K.dat('nt-dung-cu', -38.4, 3.6, 0)
    K.nguoi('lon-lam-vuon', -43.6, 5.4, 0.3, { ten: 'Bác Mười', loi: 'Vườn này bác trồng ngô, mía, bắp cải, cà chua. Nước tưới thì gánh ngay ngoài mương, tiện lắm.' })
    thu(K.dat('nt-chuong-bo', -52, 24, 0, { the: 'Chuồng bò của làng, mái lá, có máng ăn và rơm khô. ' + CHUA }), ['thu-bo-sua', 'thu-bo-sua'])
    thu(K.dat('nt-chuong-lon', -45.6, 35.4, 0, { the: 'Chuồng lợn sau vườn. ' + CHUA }), ['thu-lon', 'thu-lon', 'thu-lon'])
    K.dat('nt-dong-rom', -58.4, 34.6, 0.3); K.dat('nt-dong-rom', -58, 17.2, -0.4); K.dat('nt-mang-an', -44.6, 21.4, 0.2)
    nho('thu-de', -56, 38.4, 0.9); nho('thu-ga-mai', -40.2, 22.6, 2.2)

    // ── 14. hai bờ sông: thuyền, vịt, người câu cá, trẻ chăn trâu, cối xay nước ──
    K.dat('nt-coi-xay-nuoc', -15, -24.8, 0, { diem: false })
    K.diem(-9.4, -25.5, 'Xem cối xay nước', { tieuDe: 'Cối xay nước', noiDung: 'Nước sông đẩy bánh xe quay, bánh xe kéo cối giã thóc thành gạo. ' + CHUA }, 2.6)
    K.dat('vn-thuyen-nan', 21, -17.4, 1.3, { y: 0.02, chan: false, diem: false })
    K.dat('vn-thuyen-nan', 9.6, -13.4, N, { y: 0.02, chan: false, the: 'Thuyền nan buộc ở bến sông. ' + CHUA })
    K.nguoi('lon-cau-ca', 26.6, -10.4, Math.PI, { ten: 'Ông Tư', loi: 'Sông làng mình nhiều cá lắm. Ông ngồi một buổi chiều là đủ nồi canh chua cho cả nhà.' })
    for (const [x, z, ry] of [[34, -15.6, 1.2], [36.4, -16.8, 0.6], [38.2, -15, 2], [-46, -19.4, -1], [-43.4, -20.2, -0.4]]) nho('thu-vit', x, z, ry, 1, 0.03)
    nho('thu-trau', 36, -25.4, 1.2); nho('thu-trau', -40, -10.2, -0.8, 0.85)
    K.nguoi('nam-mua-he', 39.4, -25.5, -1.2, { ten: 'Bé Tí', loi: 'Em chăn trâu cho bố. Trâu nhà em hiền lắm, chiều nào em cũng cưỡi nó lội qua chỗ nước nông.' })
    for (const [x, z] of [[14, -24.6], [48.6, -24.4], [-34, -24.6], [44, -11.6], [-12.4, -11.4], [-52, -11.6], [58, -11.4]]) nho('cay-lau-ven-ho', x, z, K.giua(0, 6))
    nho('cay-hoa-sung', -54, -14.4, 0, 1, 0.03); nho('cay-hoa-sung', 50, -21.6, 1, 1, 0.03)

    // ── 15. cánh đồng lúa bên kia sông: bờ ruộng ở giữa, hai bên là ruộng nước (máy chưa đọc `ruong` ⇒ tự khai nước) ──
    K.lat('vn-ruong-lua', -10, -7, -1, -5); K.lat('vn-ruong-lua', 1, -7, 10, -5)
    K.nuoc(-63, -1.3, -45, -27); K.nuoc(1.3, 63, -45, -27)
    K.nguoi('nghe-nong-dan', 3.1, -33.4, -N, { ten: 'Bác Hai', loi: 'Lúa mới cấy được nửa tháng. Trời thuận thì ba tháng nữa cả cánh đồng này vàng rực, cháu nhớ về xem gặt nhé.' })
    nho('thu-trau', -7.4, -37, 0.6)
    for (const [x, z, ry] of [[8.6, -30.6, 0.5], [13, -38.4, -1], [-15.4, -32.4, 2], [-22, -40, 0.3], [30, -34, -2], [-44, -36, 1]]) nho('thu-co-trang', x, z, ry)
    for (const [x, ma] of [[-60, 'cay-tre'], [-51, 'cay-chuoi'], [-41, 'cay-tre'], [-30, 'cay-tre'], [-19, 'cay-dua'], [-8.4, 'cay-tre'], [9, 'cay-tre'], [19, 'cay-chuoi'], [29, 'cay-tre'], [40, 'cay-tre'], [50, 'cay-dua'], [59.6, 'cay-tre']]) nho(ma, x, -43.6 + K.giua(-0.6, 0.6), K.giua(0, 6), K.giua(1, 1.3))

    // ── 16. rải: tre, chuối, cây ăn quả quanh làng; máy tự tránh đường, nước, vật cản, điểm bấm ──
    K.cam(-8, 8, 24, 45)        // khoảng trống trước cổng
    K.cam(-22, -3, -9, 9)       // sân đình
    K.cam(-63, -37, -9.5, 3.6)  // vườn rau
    K.cam(4, 46, -5, 9)         // gốc đa, quán nước, chợ
    K.cam(8, 46.5, 25, 33)      // sân trước hai nếp nhà
    K.cam(47, 62, 2, 8); K.cam(47, 62, 24, 33) // trước chùa, trước lò gốm
    K.cam(-34.5, -22.5, 9, 15)  // hai đầu cầu tre
    K.cam(-57, -40, 27, 33)     // trước chuồng bò
    K.rac(['cay-tre', 'cay-tre', 'cay-chuoi', 'cay-xoai', 'cay-buoi', 'cay-bang', 'cay-tan-tron'], 34, [-63, 63, -9, 40], { s: [0.9, 1.25], cach: 2.4 })
    K.rac(['cay-tre', 'cay-chuoi'], 10, [-63, -40, 3, 40], { s: [0.95, 1.3], cach: 2 })
    K.rac(['cay-bui-tron', 'cay-bui-hoa', 'cay-bui-co', 'cay-bui-co', 'cay-co-lau', 'cay-da-nho', 'cay-bui-qua'], 60, [-63, 63, -9, 40], { s: [0.8, 1.15], cach: 0.8 })
    K.rac(['cay-hoa-cuc', 'cay-hoa-tulip', 'cay-bui-hoa'], 16, [3, 60, 9, 22], { s: [0.85, 1.1], cach: 0.8 })

    // ── 17. trời buổi chiều: mây, đàn cò bay về, hai cánh diều ──
    nho('troi-may-bong', -36, -70, 0, 3, 32); nho('troi-may-dai', 30, -64, 0, 3.2, 30)
    nho('troi-dan-chim', 12, -50, 0, 2.4, 22)
    nho('troi-dieu-giay', -30, -36, 0.4, 1, 12); nho('troi-dieu-giay', 44, -38, -0.5, 0.8, 15)
  },
}
