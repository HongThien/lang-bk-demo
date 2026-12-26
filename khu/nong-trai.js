// KHU NÔNG TRẠI — đường làng và cổng về phố ở phía dưới; qua cổng nông trại là lối mòn đi lên sân kho thóc ở giữa.
// Bên trái là ruộng theo luống, nhà kính và vườn rau; bên phải là chuồng gà, chuồng lợn, bãi dê, chuồng bò, bãi ngựa, ao vịt và cối xay nước.
// Luật: khu/CACH-DAT.md. Xem: http://localhost:<cổng>/?khu=nong-trai&nhe=0
// CẦN THÊM Ở MÁY DỰNG: máy dựng chưa đưa tuỳ chọn riêng của món vào hàm vẽ (chỉ có pick, R, mau). Cây trồng của kho nông trại vẽ theo `giaiDoan` 1 · 2 · 3;
//   không có `giaiDoan` thì mỗi lần đặt ra đủ ba khóm mầm, đang lớn, chín cạnh nhau. Khu này dùng luôn cách đó: xoay một góc vuông để mỗi luống có hàng mầm ở gần,
//   hàng chín ở xa. Muốn cả ruộng cùng một giai đoạn thì K.dat cần nhận thêm `o: { giaiDoan: 3 }` rồi đưa vào `mon.ve`.
// CẦN THÊM Ở MÁY DỰNG: bánh xe của cối xay nước đang đứng yên. Món đã khai `quay` (tâm, trục, bán kính) và `veQuay` (hình bánh xe) để máy dựng tách ra cho quay.
// CẦN THÊM Ở MÁY DỰNG: nền ngoài khu chỉ có một màu ⇒ đường làng chạy ra hai mép khu được nối dài bằng hai mảng phẳng trong K.hinh.
import { BOX } from '../kho/loi.js'

const CO = '#a8dd8c', DUONG = '#f3e3c3'                                              // đúng màu ô cỏ, ô đường của kho
const CHUA = 'Bản thử: chỗ này mới có hình, chưa có cách chơi.'
const LOI = ['duong-loi-mon', 'duong-loi-mon-cua', 'duong-loi-mon-nga-ba', 'duong-loi-mon-nga-tu', 'duong-loi-mon-cut']
const RY = { D: 0, P: Math.PI / 2, X: Math.PI, T: -Math.PI / 2 }                     // hàng rào nằm ở mép dưới của ô; xoay để sang mép phải, trên, trái

export const KHU = {
  ma: 'nong-trai', ten: 'Nông trại', phu: 'ruộng, chuồng trại, cối xay',
  kho: ['nong-trai', 'thu', 'do-an', 'xe', 'cay', 'trang-tri', 'cong-trinh'],
  o: [-10, -7, 10, 7],                        // 21 × 15 ô = 126 × 90
  troi: 'troi-sang-som',
  nen: ['dat-co', 'dat-co', 'dat-co-hoa'],
  mauNgoai: CO,
  vao: { x: 0, z: 36.5, huong: Math.PI },
  dung(K) {
    const nho = (ma, x, z, ry = 0, s = 1, y = 0) => K.dat(ma, x, z, ry, { s, y, chan: false, diem: false }) // món nhỏ đi xuyên qua được, món nổi trên nước, món trên trời
    const rao = (i, j, phia) => K.dat('ria-hang-rao', i * 6, j * 6, RY[phia], { chan: [[-3, 3, 2.6, 3]] })
    // một luống = một hàng lần đặt cây trồng chạy theo x. Mỗi lần đặt là ba khóm của kho (mầm, đang lớn, chín); xoay một góc vuông ⇒ mầm ở gần, chín ở xa.
    const luong = (ma, x0, n, z, buoc = 1.2) => {
      for (let c = 0; c < n; c++) K.dat(ma, x0 + c * buoc, z, Math.PI / 2, { chan: false, diem: false })
      K.chan(x0 - 0.5, x0 + (n - 1) * buoc + 0.5, z - 1.7, z + 1.7)
    }
    const thu = (tay, ds) => tay && tay.cho('choThu').forEach((p, n) => ds[n] && K.dat(ds[n], p.x, p.z, p.ry + n * 2.1, { y: p.y, chan: false, diem: false })) // thú đứng đúng chỗ `choThu` của chuồng

    // ── 0. ngoài khu: đường làng chạy tiếp ra hai bên ──
    K.hinh((P) => { for (const s of [-1, 1]) BOX(P, 400, 0.2, 6, s * 263, -0.07, 30, DUONG) }, 0, 30)

    // ── 1. ô đất và đường ──
    K.duong([[0, 8], [0, 5]]); K.duong([[-11, 5], [11, 5]])                           // đường từ cổng về phố lên, gặp đường làng chạy ra hai mép khu
    K.duong([[0, 4], [0, -2]], LOI)                                                   // lối mòn từ cổng nông trại lên sân kho
    K.duong([[-9, 1], [9, 1]], LOI); K.duong([[-9, -2], [9, -2]], LOI)                // hai lối ngang
    K.duong([[-9, 1], [-9, -2]], LOI); K.duong([[9, 1], [9, -2]], LOI)                // khép thành hai vòng trái, phải
    K.lat('dat-san-dat', -2, -5, 2, -3)                                               // sân kho thóc
    K.lat('dat-nau', -9, -6, -4, -3)                                                  // ruộng cây cao (xa)
    K.lat('dat-nau', -8, -1, -3, 0)                                                   // ruộng rau (gần)
    K.ho(5, 2, 9, 4, { bo: 'co', sen: 0.34 })                                         // ao vịt
    K.lat('dat-nau', -6, 4, -4, 4)                                                    // luống củ cải sát hàng rào
    for (const [x0, x1, z0, z1] of [[-3, 3, -15, 45], [-57, 57, 3, 9], [-57, 57, -15, -9], [-15, 15, -33, -15], [-8, 8, 27, 45], [-57, -21, -39, -15], [-51, -15, -9, 3], [-39, -21, 9, 27]]) K.cam(x0, x1, z0, z1) // không rải lên lối đi, sân kho, trước cổng, ruộng, vườn rau

    // ── 2. cổng về phố lớp, đường làng ──
    K.dat('cong-vung-khac', 0, 42, Math.PI, { diem: false, bien: 'Về phố lớp' })
    K.cong(0, 39.4, 'pho')
    K.nguoi('lon-bao-ve', 4.6, 38.5, -0.5, { ten: 'Bác gác cổng', loi: 'Cổng này về phố lớp của cháu. Đi thẳng qua cổng gỗ là vào nông trại: ruộng bên trái, chuồng trại bên phải, kho thóc ở giữa.' })
    for (const x of [-48, -24, 24, 48]) K.dat('den-duong', x, 33.4)
    K.dat('xe-tai-nho', -30, 30.6, Math.PI / 2); K.dat('gia-xe-dap', 11, 34.6, 0)
    nho('xe-dap', 10.2, 35.7, 0.2); nho('xe-dap-gio', 12, 35.8, -0.2)
    K.dat('bien-chi-duong', -5.6, 34.2, 0); K.dat('hom-thu', 5.4, 33.6, 0); K.dat('thung-rac', -8.4, 34, Math.PI)

    // ── 3. hàng rào quanh nông trại và cổng nông trại ──
    for (let i = -10; i <= 10; i++) if (Math.abs(i) >= 2) rao(i, 4, 'D')
    for (const s of [-1, 1]) K.dat('ria-hang-rao', s * 8, 24, 0, { chan: [[-3, 3, 2.6, 3]] }) // hai đoạn rào áp sát hai trụ cổng
    for (let j = -7; j <= 4; j++) { rao(-10, j, 'T'); rao(10, j, 'P') }
    K.dat('nt-cong', 0, 26.8, 0, { the: 'Cổng gỗ của nông trại. Vào trong là lối mòn đi giữa ruộng và chuồng trại. ' + CHUA })
    K.bien(0, 5.9, 26.8, 4.4, 'Nông trại', 'ruộng, chuồng trại, cối xay', 'vang', false)
    for (const z of [10.5, 13.5, 16.5, 19.5, 22.5]) for (const s of [-1, 1]) nho('cay-hoa-huong-duong', s * 4.3, z, s * 0.5, 1.5) // hoa hai bên lối vào

    // ── 4. sân kho thóc ở giữa ──
    K.dat('nt-kho-thoc', 0, -27.5, 0, { bien: 'Kho thóc', the: 'Kho thóc đỏ: nông sản thu về được cất ở đây. ' + CHUA })
    K.dat('nt-thap-nuoc', -10.5, -29.5, 0, { the: 'Tháp nước tưới cho cả nông trại. ' + CHUA })
    K.dat('nt-nha-kho', 10.6, -29, 0, { the: 'Nhà kho để cuốc, xẻng, bình tưới. ' + CHUA })
    K.dat('nt-dong-rom', -10.4, -19.6, 0.3); nho('thu-meo-muop', -11, -17.6, 0.6)
    K.dat('xe-may-keo', 9.4, -19.4, -0.7, { nhan: 'Xem máy kéo', the: 'Máy kéo của nông trại. ' + CHUA })
    K.dat('cut-kit', -4.8, -22.4, 0.5); K.dat('nt-dung-cu', 5.6, -24.6, 0); K.dat('nt-thung-sua', 13.2, -24.4, 0.4)
    K.nguoi('nghe-nong-dan', 3.6, -19.2, 0.3, { ten: 'Cô nông dân', loi: 'Kho thóc ở ngay sau lưng cô. Ruộng nào chín thì thu về đây, rồi mang sang cối xay nước xay thành bột.' })
    K.nguoi('lon-sua-xe', 12.2, -17.6, -1.2, { ten: 'Chú lái máy kéo', loi: 'Máy kéo này cày xong cả ruộng trong một buổi sáng. Hôm nay chú cho nó nghỉ.' })

    // ── 5. ruộng cây cao phía xa bên trái: bốn luống, mỗi nửa luống một loại ──
    const CAO = [['nt-ngo', 'nt-mia'], ['nt-huong-duong', 'nt-ngo'], ['nt-lua', 'nt-huong-duong'], ['nt-ca-chua', 'nt-lua']]
    CAO.forEach(([trai, phai], n) => { const z = -36.2 + n * 5.8; luong(trai, -55.4, 13, z); luong(phai, -37, 13, z) })
    K.dat('bu-nhin', -39.1, -27.5, 0.2, { chan: [[-0.25, 0.25, -0.25, 0.25]], nhan: 'Xem bù nhìn', the: 'Bù nhìn rơm đứng giữa ruộng canh chim. ' + CHUA })
    K.diem(-39, -13.4, 'Xem ruộng', { tieuDe: 'Ruộng theo luống', noiDung: 'Ngô, mía, hướng dương, lúa và cà chua. Mỗi luống có ba hàng: hàng gần là mầm, hàng giữa đang lớn, hàng xa đã chín. ' + CHUA }, 2.6)
    K.dat('nt-dung-cu', -19.6, -17.4, 0.4); K.dat('binh-tuoi', -19.4, -31, -0.4)

    // ── 6. ruộng rau trong vòng lối mòn bên trái: hai luống, mỗi luống ba loại ──
    const RAU = [['nt-ca-rot', 'nt-bap-cai', 'nt-khoai-tay'], ['nt-dau-tay', 'nt-bi-ngo', 'nt-dua-hau']]
    RAU.forEach((ds, n) => ds.forEach((ma, c) => luong(ma, -49.4 + c * 12, 9, -6 + n * 6)))
    K.diem(-27, -3, 'Xem ruộng rau', { tieuDe: 'Ruộng rau', noiDung: 'Cà rốt, bắp cải, khoai tây, dâu tây, bí ngô và dưa hấu. ' + CHUA }, 2.4)
    K.dat('gieng-nuoc', -9.6, -5.4, 0, { nhan: 'Xem giếng nước', the: 'Giếng nước ngay cạnh ruộng rau. ' + CHUA })
    K.dat('cay-tao', -8.4, 0.2, 0.4, { s: 1.1 }); K.dat('ghe-da', -11.6, 1.2, 0)
    nho('an-tao', -7, 1.6, 0.4, 1.3); nho('an-tao', -9.4, 2.1, 2, 1.3)
    K.nguoi('nu-di-choi', -12.6, -2.6, 1.4, { cam: null })

    // ── 7. dưới lối ngang bên trái: sạp nông sản cạnh cổng, vườn rau, nhà kính, góc cây ăn quả ──
    K.dat('nt-sap-nong-san', -12, 20.4, 0, { bien: 'Nông sản', the: 'Sạp bán rau quả vừa hái trong nông trại. ' + CHUA })
    K.nguoi('lon-ban-hang', -13.6, 19.3, 0.2, { ten: 'Cô bán nông sản', loi: 'Rau quả ở sạp đều hái trong sáng nay. Cháu thích quả gì nhất?' })
    K.dat('an-ghep-quay-rau-qua', -19.4, 20.8, 0)
    for (const [ma, x, z, ry] of [['an-bi-ngo', -8.2, 22.6, 0.3], ['an-dua-hau', -7.4, 21.2, 1.2], ['an-bap-cai', -16.2, 23, 2], ['an-ngo', -15.4, 22.2, 0.7]]) nho(ma, x, z, ry, 1.8)
    for (let c = 0; c < 4; c++) for (let h = 0; h < 2; h++) K.dat('luong-rau', -35.4 + c * 3.5, 12.4 + h * 2.9, 0)
    luong('nt-cu-cai', -37.2, 13, 23.5)
    K.dat('binh-tuoi', -38.6, 12.6, 0.5); K.dat('cut-kit', -25, 18.8, -0.4)
    K.nguoi('lon-lam-vuon', -21, 13.4, -1.3, { ten: 'Bác làm vườn', loi: 'Rau phải tưới lúc sáng sớm, khi nắng chưa lên. Tưới giữa trưa là lá héo ngay.' })
    K.dat('nt-nha-kinh', -47, 15.4, 0, { bien: 'Nhà kính', the: 'Nhà kính ươm cây con trước khi đem ra ruộng. ' + CHUA })
    K.dat('cay-xoai', -58.4, 12, 0.3); K.dat('cay-chuoi', -57.6, 21, 1.2); K.dat('cay-chuoi', -53, 24.2, 2.6, { s: 0.9 })
    nho('an-xoai', -56.6, 13.8, 0.5, 1.4); nho('an-chuoi', -55.4, 22.6, 1, 1.4)

    // ── 8. vòng lối mòn bên phải: chuồng gà, chuồng lợn, bãi dê ──
    thu(K.dat('nt-chuong-ga', 12, -3.6, 0, { the: 'Chuồng gà: gà mái đẻ trứng trong ổ rơm. ' + CHUA }), ['thu-ga-mai', 'thu-ga-trong', 'thu-ga-mai'])
    for (const [ma, x, z, ry] of [['thu-ga-mai', 16.6, -1.2, 2.2], ['thu-ga-mai', 7.6, -0.8, -1], ['thu-ga-trong', 17.6, -6, 0.6], ['thu-ga-mai', 6.4, -6.4, 3]]) nho(ma, x, z, ry)
    K.nguoi('ht-ga-con', 17.4, -3.4, -1.4, { ten: 'Bé Tí', loi: 'Tớ mặc áo gà con để đàn gà tưởng tớ là bạn. Cậu thử đếm xem có mấy con gà mái?' })
    K.dat('cay-cam', 5.4, -5.2, 0.2); nho('an-cam', 6.6, -3.6, 0.4, 1.3)
    thu(K.dat('nt-chuong-lon', 26.4, -3.6, 0, { the: 'Chuồng lợn có vũng bùn cho lợn đầm. ' + CHUA }), ['thu-lon', 'thu-lon', 'thu-lon'])
    K.dat('ghe-da', 19.6, -7.2, 0); K.dat('cay-tan-tron', 20.6, 0.4, 0, { s: 0.9 })
    for (const i of [6, 7, 8]) rao(i, -1, 'X')
    rao(6, 0, 'D'); rao(8, 0, 'D')                                                   // chừa ô giữa làm cửa bãi
    for (const j of [-1, 0]) { rao(6, j, 'T'); rao(8, j, 'P') }
    K.dat('thu-de', 38, -4.6, 0.8); K.dat('thu-de', 46, -1.4, -2.2); K.dat('thu-lua', 47.6, -5.4, 2.6)
    K.dat('nt-mang-an', 36.4, 0.4, Math.PI / 2); K.dat('nt-dong-rom', 48, 0.6, -0.4, { s: 0.8 })
    K.bien(42, 3.4, -7.6, 2.6, 'Bãi dê')
    K.diem(42, 4.2, 'Xem bãi dê', { tieuDe: 'Bãi dê', noiDung: 'Hai con dê và một chú lừa. Cửa bãi để ngỏ, em vào được. ' + CHUA }, 2.4)

    // ── 9. phía xa bên phải: chuồng bò và bãi chăn, bãi ngựa ──
    thu(K.dat('nt-chuong-bo', 27, -34.6, 0, { bien: 'Chuồng bò', the: 'Chuồng bò sữa. Bãi chăn ở ngay trước chuồng. ' + CHUA }), ['thu-bo-sua', 'thu-bo-sua'])
    for (const j of [-4, -3]) { rao(3, j, 'T'); rao(6, j, 'P') }
    rao(3, -4, 'X'); rao(6, -4, 'X')                                                 // phía chuồng để ngỏ: bò đi từ chuồng ra bãi
    rao(3, -3, 'D'); rao(4, -3, 'D'); rao(6, -3, 'D')                                // chừa một ô làm cửa bãi
    K.dat('thu-bo-sua', 20, -21, 0.7); K.dat('thu-trau', 34, -19.6, -1); K.dat('thu-bo-sua', 25.6, -24.4, 2.5)
    K.dat('nt-mang-an', 17.6, -24.6, Math.PI / 2); K.dat('nt-thung-sua', 33.4, -30.2, 0.3)
    K.nguoi('nam-dao-pho', 30.6, -27.6, 0.6, { ten: 'Anh chăn bò', loi: 'Sáng nào anh cũng vắt sữa rồi mới thả bò ra bãi. Con trâu kia thì chỉ thích đứng một mình.' })
    for (const j of [-5, -4, -3]) { rao(8, j, 'T'); rao(9, j, 'P') }
    rao(8, -5, 'X'); rao(9, -5, 'X'); rao(8, -3, 'D')                                // cửa bãi ngựa ở ô bên phải
    K.dat('thu-ngua', 49, -27, 0.5); K.dat('thu-ngua', 54.6, -21, -2.4); K.dat('nt-mang-an', 47, -31.4, 0)
    K.dat('cay-tan-tron', 55, -30.4, 0, { s: 1.15 }); K.dat('nt-dong-rom', 47.4, -18.4, 0.6, { s: 0.75 })
    K.bien(51, 3.6, -32.6, 2.8, 'Bãi ngựa')
    K.diem(54, -13.4, 'Xem bãi ngựa', { tieuDe: 'Bãi ngựa', noiDung: 'Hai con ngựa đang gặm cỏ. Cửa bãi để ngỏ, em vào được. ' + CHUA }, 2.4)
    K.dat('nt-dong-rom', 42, -20.4, 1.2); K.dat('cay-tan-tron', 42, -31, 0, { s: 1.2 })

    // ── 10. dưới lối ngang bên phải: vườn cây ăn quả, cối xay nước, ao vịt ──
    K.dat('nt-coi-xay-nuoc', 26.4, 16.9, 0, { bien: 'Cối xay nước', the: 'Nước từ máng rót xuống làm bánh xe quay, bánh xe kéo cối xay thóc thành bột. ' + CHUA })
    K.nguoi('nghe-dau-bep', 22.4, 20.4, 0.5, { ten: 'Chú thợ xay', loi: 'Bột xay ở đây đem làm bánh mì thì thơm lắm. Cháu nghe tiếng bánh xe nước không?' })
    K.nguoi('lon-cau-ca', 42, 11.2, 0, { ten: 'Ông câu cá', loi: 'Ao này vịt bơi cả ngày nên cá khôn lắm. Ông đứng từ sáng mới được một con.' })
    K.dat('ghe-da', 45.4, 10.2, 0); nho('nt-thung-sua', 40.2, 10.6, 0.8, 0.8)
    for (const [ma, x, z, ry] of [['thu-vit', 37.4, 18, 0.8], ['thu-vit', 39.6, 19.6, 1.1], ['thu-vit', 47.6, 16.4, -2], ['thu-ngong', 50.4, 20.6, 2.5]]) nho(ma, x, z, ry, 1, -0.12)
    nho('thu-vit', 33.4, 10.6, 2.4); nho('thu-ngong', 57.4, 13, -1); nho('thu-vit', 58.4, 22.6, 0.4)
    for (const [x, z] of [[31.4, 25.4], [56, 10.6], [56.2, 25.2], [35.6, 10.2]]) nho('cay-lau-ven-ho', x, z, x)
    K.diem(51.4, 10.4, 'Xem ao vịt', { tieuDe: 'Ao vịt', noiDung: 'Vịt và ngỗng bơi trong ao. Nước ao chảy qua mương làm quay bánh xe của cối xay. ' + CHUA }, 2.4)
    for (const [ma, x, z, ry] of [['cay-tao', 8.4, 12.6, 0], ['cay-cam', 15, 12.4, 1], ['cay-cam', 8.6, 19, 2], ['cay-xoai', 15.4, 19.4, 0.5]]) K.dat(ma, x, z, ry)
    nho('an-tao', 9.8, 14, 0.3, 1.3); nho('an-cam', 14, 14, 1.4, 1.3); nho('an-xoai', 16.8, 21, 0.6, 1.4)
    K.dat('ban-ghe-vuon', 12, 24, 0); K.dat('chuong-cho', 5.8, 23.8, 0.3); nho('thu-cho-vang', 7.6, 22.4, 0.9)
    K.diem(11.6, 16, 'Xem vườn cây ăn quả', { tieuDe: 'Vườn cây ăn quả', noiDung: 'Táo, cam và xoài. Quả chín rụng ngay dưới gốc. ' + CHUA }, 2.4)

    // ── 11. rải: hàng cây chắn gió phía sau, tre ở góc, bụi và hoa dại ở các khoảng cỏ ──
    K.rac(['cay-tan-tron', 'cay-bang', 'cay-tan-tron', 'cay-tre'], 22, [-62, 62, -44.4, -40], { s: [1, 1.35], cach: 2.4 })
    K.rac(['cay-tan-tron', 'cay-chuoi', 'cay-tre'], 5, [-62, -58.4, -38, 2], { s: [0.9, 1.15], cach: 2.4 })
    K.rac(['cay-bui-tron', 'cay-bui-qua', 'cay-bui-hoa', 'cay-hoa-cuc', 'cay-bui-co', 'cay-co-lau'], 46, [-62, 62, -44, 26], { s: [0.8, 1.1], cach: 1 })
    K.rac(['cay-tan-tron', 'cay-bang', 'cay-tao', 'cay-cam'], 14, [-62, 62, 34.4, 44.4], { s: [0.95, 1.25], cach: 2.4 })
    K.rac(['cay-bui-hoa', 'cay-hoa-cuc', 'cay-hoa-huong-duong', 'cay-bui-co', 'cay-bui-tron'], 30, [-62, 62, 33.6, 44.4], { s: [0.8, 1.1], cach: 0.9 })

    // ── 12. trên trời ──
    nho('troi-mat-troi', -52, -95, 0, 4.5, 44)
    for (const [x, z, y] of [[40, -72, 30], [-8, -88, 36], [-58, -60, 28], [16, -56, 33]]) nho(K.pick(['troi-may-bong', 'troi-may-dai']), x, z, 0, 3.2, y)
    nho('troi-dan-chim', 28, -50, 0, 2, 17); nho('troi-khinh-khi-cau', -30, -66, 0, 2.2, 24)
  },
}
