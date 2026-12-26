// KHO HÌNH — MẢNG RỪNG, NÚI, CẮM TRẠI. Luật: PHONG-CACH.md.
// Chưa có gì của file này được ../main.js nhập.
//
// (1) KHỐI LỚN (nhom 'khoi-lon', tối đa 800 tam giác): đáy ở y = 0, tâm đáy ở gốc toạ độ, mặt trước (chỗ vào, chỗ đứng ngắm) hướng +z.
//     Khai báo như công trình (cong-trinh.js): rong, sau · chan = các hộp cản người đi [[x0, x1, z0, z1], …] · diem = chỗ em đứng [{ x, z, nhan }]
//     · loiDi = phần đi được nằm trên chỗ vốn bị cản (cầu) · nuoc = vùng mặt nước · cao = độ cao của mặt đi được (cầu treo: hai đầu cầu ở y = 1,
//     bằng nền cao của dat.js, đặt giữa hai ô `cao-nen` là bước thẳng lên cầu) · choDung = chỗ đứng trên cao [{ x, y, z, nhan }] (thềm đá, đỉnh vách, mặt băng).
//     ghep : 'TP' = đoạn ghép nối theo trục x. Vách núi là một đoạn dài 6, chiếm đúng một ô đất, mặt cắt hai đầu giống hệt nhau ⇒ xếp liền nhau thành dãy vách;
//     đỉnh vách là mặt bằng cao 6. Tảng băng trôi đặt trên ô nước hoặc ô băng. rong / sau là hộp bao lớn nhất qua 40 hạt giống.
// (2) ĐỒ CẮM TRẠI (nhom 'cam-trai', tối đa 250; tháp canh 400). Phần mang màu của em (bạt lều, võng, cờ) lấy `o.mau`, không truyền thì lấy ngẫu nhiên trong MAU.tuoi.
//     Biển, bảng để TRỐNG phần chữ (mặt kem): chữ do phố vẽ sau.
// (3) Ô ĐẤT (nhom 'o-dat', tối đa 60): ô vuông cạnh 6 theo ĐÚNG quy ước của dat.js (tâm ở gốc, không thò ra ngoài ô, T / P / D / X, xoay bằng ry bội 90°)
//     và đúng các mức cao của dat.js, ghép lẫn được với ô của dat.js:
//       tuyết, cát sa mạc = mức cát 0,08 · băng = mức nước 0,02 · đất nứt, nền rừng = mức cỏ / đất 0,02 · đá núi lửa = mức gạch 0,05.
//     bang : các phía là BĂNG. Bờ băng 'D' = nửa trên là tuyết, nửa dưới là băng, mép băng chạy qua GIỮA ô như họ ô nước ⇒ nối được với `nuoc-bo`, `nuoc-mat`.
//            Bờ tuyết giáp nước (nuoc 'D') = nửa trên là tuyết, nửa dưới là nước: chỗ băng tan, nối bờ băng với họ ô nước của dat.js.
//     noi  : lối mòn rừng 'TP' rộng 2 ở giữa ô, cùng màu cùng mức với `duong-loi-mon` ⇒ hai ô nối nhau.
//     nuoc : suối 'TP' rộng 1,6 ở giữa ô (hẹp, KHÔNG thuộc họ mép-cắt-giữa-ô); đầu suối đặt sát ô `nuoc-mat` thì thành cửa suối.
//     Thêm lúc đặt món vào khu: `rn-suoi-cua` (khúc cua, nuoc 'PD', xoay như ô cua của dat.js) và `rn-suoi-cau` (lối mòn cắt qua suối bằng cầu ván; noi 'TP', nuoc 'DX', matSan 0,3).
//     Suối đổ vào hồ bờ cỏ qua ô `nuoc-bo-co-suoi` của dat.js.
// (4) Cây thường KHÔNG vẽ lại ở đây: mục ghép lấy cây của cay.js và ô của dat.js rồi đặt bằng datMon.
//
// CẦN THÊM Ở LÕI: KHOI (khối đá nhiều tầng, đỉnh xê dịch có hạt giống, mặt phẳng từng tam giác), LUOI (lưới tam giác tự do), DA_GIAC (đa giác phẳng nằm ngang)
//   — đang viết tạm ở dưới; mảng biển, quái, công trình cũng cần đá và vách kiểu này. cay.js có một KHOI khác tham số (khối đá một cục).
import * as THREE from 'three'
import { BOX, CYL, BALL, GABLE, HIP, THEM, HOPX, THANH, GAI, COT, TRUN, NON, VOM, HAT, DIA, TAM, VANH, VONG, DUN, toi, nhat, datMon, MAU } from './loi.js'
import { DANH_MUC as KHO_DAT } from './dat.js'
import { DANH_MUC as KHO_CAY } from './cay.js'

export const O_DAT = 6       // cạnh một ô đất, bằng dat.js
export const NGAN_SACH = 250 // đồ cắm trại; khối lớn ghi nganSach 800, ô đất ghi nganSach 60

// ───────────── hàm dựng tạm (xem dòng CẦN THÊM Ở LÕI) ─────────────
const TAU = Math.PI * 2
const rnd = (o, a, b) => a + o.R() * (b - a)
// lưới tam giác tự do: v = [x, y, z, …], 9 số một tam giác, mặt ngoài ngược chiều kim đồng hồ; mỗi mặt một pháp tuyến ⇒ ra cạnh đá sắc
const LUOI = (P, v, col) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3)); g.computeVertexNormals(); THEM(P, g, col) }
const hinh = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z))); return s }
// đa giác phẳng nằm ngang ở độ cao y; pts = [[x, z], …] (n − 2 tam giác)
const DA_GIAC = (P, pts, y, col) => { const g = new THREE.ShapeGeometry(hinh(pts)); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); THEM(P, g, col) }
// KHỐI ĐÁ: chồng các vòng n đỉnh từ đáy lên. vong = [[bán kính, y, lệch x, lệch z], …]; đỉnh mỗi vòng xê dịch ngẫu nhiên k (phần của bán kính).
// Vòng cuối bán kính 0 ⇒ chụm thành đỉnh nhọn; không thì đậy nắp. mau là mảng thì mỗi dải giữa hai vòng một màu (hết mảng thì giữ màu cuối).
// t = { sx, sz: bóp theo x / z · xoay: góc đầu · zic: vòng thứ mấy nhấp nhô lên xuống (mép tuyết) · nap: màu nắp }
// Số tam giác: 2n mỗi dải, n cho dải chụm đỉnh, n − 2 cho nắp. Không có đáy.
function KHOI(P, o, x, z, vong, n, k, mau, t = {}) {
  const sx = t.sx ?? 1, sz = t.sz ?? 1, a0 = t.xoay ?? o.R() * TAU, ds = Array.isArray(mau) ? mau : [mau]
  const V = vong.map(([r, y, dx = 0, dz = 0], i) => {
    if (r === 0) return [[x + dx, y, z + dz]]
    return Array.from({ length: n }, (_, j) => {
      const a = a0 + (j + (i % 2) * 0.5 + (o.R() - 0.5) * 0.45) * TAU / n // mỗi tầng so le nửa bước ⇒ mặt đá thành tam giác chéo
      const rr = r * (1 + (o.R() - 0.5) * 2 * k)
      const yy = i === 0 ? y : y + (o.R() - 0.5) * k * r * 0.6 + (t.zic === i ? (j % 2 ? 0.5 : -0.5) * (t.zicCao ?? 0.8) : 0)
      return [x + dx + Math.cos(a) * rr * sx, yy, z + dz + Math.sin(a) * rr * sz]
    })
  })
  for (let i = 0; i < V.length - 1; i++) {
    const A = V[i], B = V[i + 1], v = []
    for (let j = 0; j < n; j++) {
      const j1 = (j + 1) % n
      if (B.length === 1) v.push(...A[j], ...B[0], ...A[j1])
      else v.push(...A[j], ...B[j], ...A[j1], ...A[j1], ...B[j], ...B[j1])
    }
    LUOI(P, v, ds[Math.min(i, ds.length - 1)])
  }
  const N = V[V.length - 1]
  if (N.length > 1) { const v = []; for (let j = 1; j < n - 1; j++) v.push(...N[0], ...N[j + 1], ...N[j]); LUOI(P, v, t.nap ?? ds[ds.length - 1]) }
}
// đường gãy khúc bằng các tấm mảnh (khe nứt, gợn cát): từ (x, z) theo hướng a, mỗi đoạn dài len, rẽ ngẫu nhiên tối đa re; trả về điểm cuối
function gayKhuc(P, o, x, z, a, soDoan, len, w, y, col, re = 0.6, kep = null) {
  for (let i = 0; i < soDoan; i++) {
    const L = len * rnd(o, 0.8, 1.15)
    let nx = x + Math.cos(a) * L, nz = z + Math.sin(a) * L
    if (Math.abs(nx) > 2.5 || Math.abs(nz) > 2.5) { a = Math.atan2(-z, -x); nx = x + Math.cos(a) * L; nz = z + Math.sin(a) * L } // sắp chạm mép ô ⇒ quay vào giữa ô
    TAM(P, L + w * 0.6, w, (x + nx) / 2, y, (z + nz) / 2, col, -a)
    if (kep) TAM(P, L + kep[0] * 0.6, kep[0], (x + nx) / 2, y + E, (z + nz) / 2, kep[1], -a)
    x = nx; z = nz; a += rnd(o, -re, re)
  }
  return [x, z, a]
}
const tim = (kho, ma) => kho.find((m) => m.ma === ma)

// ───────────── màu riêng của mảng + cao độ (các mức cao chép đúng của dat.js) ─────────────
const RN = {
  tuyet: '#f1f7fd', tuyetBong: '#e0ebf6', dauChan: '#c2d5e8', tuyetSang: '#fbfdff',
  bang: '#bfe6f7', bangSang: '#e2f5fd', bangDam: '#95cfee',
  catDam: '#ead698', xuong: '#f8f1de',
  datNut: '#dcb98c', khe: '#a8825a',
  rung: '#93cf7c', rungDam: '#7fbd6c', reu: '#b3e070', laRung: ['#e8963c', '#d9642e', '#f2c14e', '#b5523b', '#c98b5e'],
  loiMon: '#cfa173', loiMonDam: '#bd8c5c', song: '#b6e9ff', bot: '#f1fcff',
  daDen: '#4d4a5c', daDenSang: '#615d73', daDenToi: '#393646', dungNham: '#ff7b3c', dungNhamSang: '#ffd23f',
}
const Y_CO = 0.02, Y_NUOC = 0.02, Y_GACH = 0.05, Y_CAT = 0.08
const Y_TUYET = Y_CAT, Y_BANG = Y_NUOC, Y_DA = Y_GACH
const CAO = 1   // nền cao của dat.js
const E = 0.012 // tấm phẳng nằm trên mặt nền chừng này để không nhấp nháy
const NEN = (P, y, col) => BOX(P, O_DAT, 0.2, O_DAT, 0, y - 0.1, 0, col)
const MAU_EM = (o) => o.mau || o.pick(MAU.tuoi)

const GO = MAU.go
const TRE = ['#c2c96a', '#a9b455'] // tre: thân, đốt
// khúc gỗ nằm dọc trục z: vỏ sẫm hở hai đầu + hai mặt cắt sáng màu (24 tam giác)
function KHUC(P, r, L, x, y, z, vo) {
  TRUN(P, r, L, x, y, z, vo, 6, 'z', true)
  for (const s of [-1, 1]) { const g = new THREE.CircleGeometry(r * 0.94, 6); if (s < 0) g.rotateY(Math.PI); g.translate(x, y, z + s * (L / 2 - 0.001)); THEM(P, g, GO[4]) }
}

const DA = MAU.da, DA_SAM = toi(MAU.da[0], 0.14)
// tảng đá rời nằm dưới chân núi (20 tam giác) · bụi cây tròn (20) · túm cỏ (8)
const daRoi = (P, o, x, z, r, y = 0) => BALL(P, r, x, y + r * 0.4, z, o.pick(DA.slice(0, 3)), rnd(o, 1.0, 1.3), 0.72, rnd(o, 0.9, 1.2))
// ghép thử: tìm một mục trong file này, dat.js hoặc cay.js · xếp ô theo lưới [mã, cột, hàng, số góc vuông xoay] · đặt món rời [mã, x, z, góc, phóng]
const moiKho = (ma) => tim(DANH_MUC, ma) || tim(KHO_DAT, ma) || tim(KHO_CAY, ma)
function ghepO(P, o, ds) { for (const [ma, i, j, k = 0] of ds) datMon(P, moiKho(ma), i * O_DAT, j * O_DAT, o, k * Math.PI / 2) }
function datDs(P, o, ds) { for (const [ma, x, z, ry = 0, s = 1] of ds) datMon(P, moiKho(ma), x, z, o, ry, s) }
const bui = (P, o, x, y, z, r) => BALL(P, r, x, y + r * 0.6, z, o.pick(MAU.la), 1.15, 0.8, 1.05)
const tumCo = (P, x, y, z, r = 0.3) => HAT(P, r, x, y + r * 0.7, z, MAU.la[2], 0.8, 1.3, 0.8)

export const DANH_MUC = [
  // ═════════════ KHỐI LỚN (12) ═════════════
  {
    ma: 'rn-nui-da-nho', ten: 'Núi đá nhỏ', nhom: 'khoi-lon', rong: 9, sau: 7, nganSach: 800,
    chan: [[-3.6, 3.6, -3.0, 3.0]],
    // một mỏm chính cao gần 5 nghiêng về bên phải, hai vai đá thấp, đá rời và bụi cỏ quanh chân
    ve: (P, o) => {
      KHOI(P, o, 0.2, -0.3, [[3.3, 0], [2.9, 1.3], [2.1, 2.8, 0.2, 0], [1.1, 4.0, 0.45, -0.1], [0, 4.8, 0.6, -0.1]], 7, 0.16, [DA[0], DA[1], DA[1], DA[2]], { sz: 0.82 })
      KHOI(P, o, -2.3, 1.0, [[1.7, 0], [1.35, 1.1], [0.7, 2.0, 0.1], [0, 2.5, 0.15]], 6, 0.18, [DA[1], DA[2], DA[2]])
      KHOI(P, o, 2.5, 1.3, [[1.3, 0], [0.95, 0.8], [0, 1.5]], 5, 0.2, [DA[0], DA[1]])
      daRoi(P, o, -0.4, 2.6, 0.5); daRoi(P, o, 1.2, 2.7, 0.34); daRoi(P, o, -3.4, -0.9, 0.42)
      bui(P, o, 0.6, 0, 2.5, 0.5); tumCo(P, -1.2, 0, 2.7); tumCo(P, 3.5, 0, 0.3); tumCo(P, -3.3, 0, 2.0)
      HAT(P, 0.7, -2.3, 2.2, 1.1, MAU.la[2], 1.1, 0.25, 0.9); HAT(P, 0.55, 0.9, 4.25, -0.5, MAU.la[3], 1.1, 0.25, 0.9)
    },
  },
  {
    ma: 'rn-nui-da-vua', ten: 'Núi đá vừa', nhom: 'khoi-lon', rong: 14, sau: 12, nganSach: 800,
    chan: [[-5.6, 6.0, -5.0, 3.0], [-5.6, -1.6, 3.0, 4.6]], diem: [{ x: -3.4, z: 5.4, nhan: 'Leo lên thềm đá' }], choDung: [{ x: -3.4, y: 2.0, z: 2.7, nhan: 'Đứng ngắm' }],
    // hai đỉnh cao 8,6 và 5,2; phía trước bên trái có một thềm đá phẳng mặt cỏ cao 2 để đứng ngắm, có bậc đá leo lên
    ve: (P, o) => {
      KHOI(P, o, -0.8, -0.8, [[4.9, 0], [4.4, 2.0], [3.3, 4.2, 0.2], [2.0, 6.3, 0.5], [0.9, 7.8, 0.8], [0, 8.7, 0.9]], 8, 0.15, [DA_SAM, DA[0], DA[1], DA[1], DA[2]], { sz: 0.85 })
      KHOI(P, o, 3.3, 0.5, [[2.9, 0], [2.4, 1.6], [1.5, 3.4, -0.2], [0.6, 4.6, -0.3], [0, 5.3, -0.3]], 7, 0.16, [DA[0], DA[1], DA[2], DA[2]])
      KHOI(P, o, -3.4, 2.7, [[2.1, 0], [1.9, 1.5], [1.6, 2.0]], 7, 0.08, [DA[0], DA[1]], { nap: MAU.co[3] })
      BOX(P, 1.3, 0.55, 0.9, -3.4, 0.27, 4.95, DA[2], 0.15); BOX(P, 1.2, 1.1, 0.9, -3.3, 0.55, 4.35, DA[1], -0.1)
      for (const [x, z, r] of [[1.0, 3.3, 0.6], [2.2, 3.5, 0.4], [5.9, 2.4, 0.5], [-5.4, -2.0, 0.55]]) daRoi(P, o, x, z, r)
      bui(P, o, -4.1, 2.0, 2.3, 0.55); bui(P, o, 0.2, 0, 3.6, 0.6); bui(P, o, 5.2, 0, 3.2, 0.5)
      tumCo(P, -2.6, 2.0, 3.3); tumCo(P, 3.4, 0, 3.6); tumCo(P, -1.2, 0, 3.9)
      HAT(P, 0.9, 3.0, 3.5, 0.9, MAU.la[2], 1.1, 0.22, 0.9); HAT(P, 0.8, -0.2, 6.5, -0.2, MAU.la[3], 1.1, 0.22, 0.9); HAT(P, 0.7, -2.4, 4.2, 0.9, MAU.la[2], 1.1, 0.22, 0.9)
    },
  },
  {
    ma: 'rn-nui-tuyet', ten: 'Núi đá lớn có đỉnh tuyết', nhom: 'khoi-lon', rong: 20, sau: 17, nganSach: 800,
    chan: [[-8.6, 8.6, -7.4, 4.6]], diem: [{ x: 0.5, z: 6.6, nhan: 'Lên núi tuyết' }],
    // đỉnh chính cao 14,8 phủ tuyết từ độ cao 10,4 (mép tuyết nhấp nhô), đỉnh phụ bên trái cao 9, đỉnh thấp bên phải cao 6,9 đều có chóp tuyết, đồi đá dưới chân
    ve: (P, o) => {
      KHOI(P, o, 0.4, -1.4, [[7.4, 0], [6.6, 2.4], [5.2, 5.2, 0.2, 0], [3.7, 8.0, 0.5, -0.1], [2.4, 10.4, 0.8, -0.2], [1.05, 12.9, 1.0, -0.2], [0, 14.8, 1.1, -0.2]], 9, 0.13,
        [DA_SAM, DA[0], DA[1], DA[2], RN.tuyet, RN.tuyetSang], { sz: 0.82, zic: 4, zicCao: 1.7 })
      KHOI(P, o, -5.3, 1.0, [[3.9, 0], [3.4, 2.2], [2.3, 4.8, 0.2], [1.1, 7.2, 0.3], [0, 9.0, 0.4]], 8, 0.15, [DA[0], DA[1], DA[2], RN.tuyet], { zic: 3, zicCao: 1.1 })
      KHOI(P, o, 5.6, 1.2, [[3.5, 0], [2.9, 2.0], [1.8, 4.2], [0.75, 5.8], [0, 6.9]], 7, 0.16, [DA[0], DA[1], DA[2], RN.tuyet], { zic: 3, zicCao: 0.7 })
      KHOI(P, o, 1.2, 3.6, [[2.4, 0], [1.9, 1.3], [1.0, 2.4], [0, 3.0]], 6, 0.18, [DA[1], DA[2], DA[2]], { sx: 1.3 })
      KHOI(P, o, -1.9, 3.9, [[1.5, 0], [1.1, 0.9], [0, 1.7]], 5, 0.2, [DA[0], DA[1]])
      for (const [x, z, r] of [[4.2, 4.2, 0.6], [-4.2, 4.5, 0.5], [7.8, 3.6, 0.55], [-8.2, -2.6, 0.6], [-0.2, 5.4, 0.4]]) daRoi(P, o, x, z, r)
      bui(P, o, 3.0, 0, 5.0, 0.6); bui(P, o, -6.6, 0, 4.6, 0.6); tumCo(P, 6.2, 0, 4.6, 0.35); tumCo(P, -3.2, 0, 5.2, 0.35)
    },
  },
  {
    ma: 'rn-cua-hang', ten: 'Cửa hang', nhom: 'khoi-lon', rong: 11, sau: 13, nganSach: 800,
    chan: [[-4.8, 4.8, -5.8, 2.0], [-3.5, -1.4, 2.0, 4.0], [1.4, 3.5, 2.0, 4.0]], diem: [{ x: 0, z: 5.0, nhan: 'Vào hang' }],
    // gò đá cao 6,4; miệng hang tối rộng 2,8 cao 3,3 lùi sau hai trụ đá và một phiến đá gác ngang, nhũ đá treo trên miệng, dây leo rủ, cọc biển và đèn bão bên phải
    ve: (P, o) => {
      KHOI(P, o, 0, -1.8, [[4.8, 0], [4.4, 2.2], [3.4, 4.2, 0, 0.2], [1.8, 5.6, 0.2, 0], [0, 6.4, 0.3, 0]], 8, 0.13, [DA_SAM, DA[0], DA[1], DA[2]], { sz: 0.78 })
      for (const s of [-1, 1]) KHOI(P, o, s * 2.4, 2.9, [[1.05, 0], [0.92, 1.8], [0.8, 3.5]], 5, 0.1, [DA[1], DA[2]], { nap: DA[2] })
      HOPX(P, 6.0, 1.1, 2.0, 0, 3.9, 2.85, DA[2], 0, 0.05); HOPX(P, 2.8, 0.7, 1.5, -0.8, 4.75, 2.6, DA[1], 0, -0.08, 0.2)
      BOX(P, 3.4, 3.4, 0.2, 0, 1.7, 2.6, '#2b2440'); BOX(P, 2.2, 2.5, 0.06, 0, 1.25, 2.72, '#1c1730')
      TAM(P, 2.5, 2.6, 0, 0.02, 3.6, RN.loiMon); TAM(P, 1.7, 0.9, 0.2, 0.03, 4.9, RN.loiMon, 0.2)
      for (const [x, d, z] of [[-0.8, 0.8, 3.3], [0.1, 0.5, 3.5], [0.85, 0.95, 3.2]]) GAI(P, [x, 3.36, z], [x, 3.36 - d, z], 0.22, DA[3], 4)
      for (const [x, d] of [[-2.3, 1.3], [-1.8, 0.7], [2.2, 1.0]]) BOX(P, 0.16, d, 0.08, x, 4.45 - d / 2, 3.9, MAU.la[1])
      BOX(P, 0.14, 1.5, 0.14, 4.0, 0.75, 3.9, GO[1]); BOX(P, 0.9, 0.5, 0.08, 4.0, 1.45, 3.98, GO[3]); BOX(P, 0.7, 0.32, 0.02, 4.0, 1.45, 4.03, MAU.kem)
      HAT(P, 0.22, 3.5, 0.95, 4.0, MAU.denVang, 0.8, 1.2, 0.8)
      bui(P, o, -4.2, 0, 2.9, 0.6); bui(P, o, 4.5, 0, 2.5, 0.5); daRoi(P, o, -3.2, 4.4, 0.42); daRoi(P, o, 2.7, 4.6, 0.3); tumCo(P, -1.9, 0, 4.5); tumCo(P, 1.8, 0, 4.3)
      HAT(P, 0.9, 0.4, 5.75, -1.4, MAU.la[2], 1.1, 0.22, 0.9)
    },
  },
  {
    ma: 'rn-thac-lon', ten: 'Thác lớn đổ vào hồ', nhom: 'khoi-lon', rong: 17, sau: 13, nganSach: 800,
    chan: [[-6.6, 6.6, -6.0, -0.4], [-7.0, -3.4, -0.4, 2.2], [3.4, 7.0, -0.4, 2.2]], nuoc: [[-3.3, 3.3, -0.4, 5.0]],
    diem: [{ x: 0, z: 6.2, nhan: 'Ngắm thác' }, { x: -4.6, z: 4.6, nhan: 'Nghịch nước' }],
    // vách đá cao 8,2 mặt cỏ, suối trên đỉnh đổ xuống hai tầng (tầng trên rơi vào thềm đá cao 4, tầng dưới rơi vào hồ); hai mỏm đá ôm lấy hồ, bọt trắng dưới chân thác
    ve: (P, o) => {
      KHOI(P, o, 0, -3.3, [[4.0, 0], [3.85, 3.6], [3.6, 6.6], [3.4, 8.2]], 8, 0.08, [DA_SAM, DA[0], DA[1]], { sx: 1.62, sz: 0.62, nap: MAU.co[3], xoay: 0.39 })
      for (const s of [-1, 1]) KHOI(P, o, s * 5.2, 0.3, [[2.5, 0], [2.1, 2.4], [1.3, 4.6, -s * 0.3, -0.4], [0, 5.8, -s * 0.5, -0.6]], 7, 0.16, [DA[0], DA[1], DA[2]])
      // thềm đá giữa thác
      KHOI(P, o, 0, -0.6, [[2.3, 0], [2.1, 2.6], [1.9, 4.0]], 7, 0.08, [DA[0], DA[1]], { sx: 1.1, sz: 0.55, nap: DA[2] })
      // nước: suối trên đỉnh, hai tầng thác, vệt bọt
      TAM(P, 2.0, 3.4, 0, 8.27, -2.4, MAU.nuoc[0]); BOX(P, 2.0, 4.4, 0.3, 0, 6.08, -0.85, MAU.nuoc[1]); TAM(P, 1.9, 2.0, 0, 4.06, -0.1, MAU.nuoc[0]); BOX(P, 1.9, 4.06, 0.3, 0, 2.03, 0.78, MAU.nuoc[1])
      for (const [x, y, h, z] of [[-0.55, 6.3, 3.2, -0.69], [0.5, 5.6, 2.4, -0.69], [-0.4, 1.8, 2.6, 0.94], [0.55, 2.4, 2.2, 0.94]]) BOX(P, 0.22, h, 0.04, x, y, z, RN.bot)
      // hồ: bãi sỏi, mặt nước, vùng nông, bọt và hơi nước dưới chân thác
      const ho = (k) => [[-3.3, 0.2], [-3.6, 1.8], [-3.1, 3.6], [-1.6, 4.8], [0.4, 5.1], [2.3, 4.5], [3.5, 3.0], [3.6, 1.2], [3.2, 0.2]].map(([x, z]) => [x * k, 0.2 + (z - 0.2) * k])
      DA_GIAC(P, ho(1.14), 0.03, MAU.cat); DA_GIAC(P, ho(1), 0.05, MAU.nuoc[0]); DA_GIAC(P, ho(0.62), 0.062, MAU.nuoc[1])
      DIA(P, 1.5, 0, 0.075, 1.5, RN.bot, 8)
      for (const [x, y, z, r] of [[-0.8, 0.35, 1.3, 0.5], [0.7, 0.4, 1.4, 0.55], [0, 0.75, 1.15, 0.42]]) BALL(P, r, x, y, z, RN.bot, 1.1, 0.8, 1)
      for (const [x, z, r] of [[-3.9, 3.9, 0.5], [-2.3, 5.4, 0.4], [1.5, 5.7, 0.45], [3.6, 4.4, 0.55], [4.2, 2.6, 0.4], [-4.3, 2.4, 0.36]]) daRoi(P, o, x, z, r)
      bui(P, o, -4.4, 8.2, -3.4, 0.7); bui(P, o, 4.2, 8.2, -3.0, 0.6); bui(P, o, -5.6, 0, 2.9, 0.55); bui(P, o, 5.4, 0, 3.2, 0.5); tumCo(P, -2.6, 8.2, -2.6); tumCo(P, 2.4, 8.2, -3.6)
    },
  },
  {
    ma: 'rn-cau-treo', ten: 'Cầu treo dây', nhom: 'khoi-lon', rong: 13, sau: 4, nganSach: 800, cao: 1,
    chan: [[-6, -4.4, -1.3, 1.3], [4.4, 6, -1.3, 1.3]], loiDi: [[-6, 6, -0.75, 0.75]],
    diem: [{ x: -6.7, z: 0, nhan: 'Qua cầu treo' }, { x: 6.7, z: 0, nhan: 'Qua cầu treo' }],
    // cầu dài 12 chạy dọc trục x. Hai đầu cầu là hai mố đá, mặt ván ở đúng y = 1 (bằng nền cao của dat.js); giữa cầu võng xuống 0,42.
    // Ván so le hai màu gỗ, hai dây tay vịn võng theo cầu, dây treo đứng, dây neo, một dây cờ đuôi nheo.
    ve: (P, o) => {
      const yv = (x) => 1 - 0.42 * (1 - (x / 4.4) ** 2), yd = (x) => yv(x) + 1.05 + 1.05 * (x / 4.4) ** 2
      for (const s of [-1, 1]) {
        BOX(P, 1.6, 1.12, 2.4, s * 5.2, 0.36, 0, DA[1]); BOX(P, 1.6, 0.08, 1.7, s * 5.2, 0.96, 0, GO[3])
        HAT(P, 0.5, s * 5.0, 0.25, 1.25, DA[0], 1.2, 0.8, 1); HAT(P, 0.42, s * 5.5, 0.2, -1.3, DA[2], 1.2, 0.8, 1)
        for (const z of [-0.95, 0.95]) { BOX(P, 0.26, 2.3, 0.26, s * 4.55, 2.05, z, GO[1]); THANH(P, [s * 4.55, 3.1, z], [s * 5.95, 1.0, z], 0.05, MAU.kem, 3) }
      }
      for (let i = 0; i < 11; i++) { const x = -4 + i * 0.8, d = 0.05; HOPX(P, 0.64, 0.07, 1.5, x, yv(x) - 0.035, 0, i % 2 ? GO[3] : GO[4], 0, Math.atan2(yv(x + d) - yv(x - d), 2 * d)) }
      for (const z of [-0.95, 0.95]) for (let i = 0; i < 6; i++) {
        const x0 = -4.4 + i * 8.8 / 6, x1 = x0 + 8.8 / 6
        THANH(P, [x0, yd(x0), z], [x1, yd(x1), z], 0.06, MAU.kem, 3)
        if (i) THANH(P, [x0, yd(x0), z], [x0, yv(x0), z * 0.8], 0.04, MAU.kem, 3)
      }
      for (let i = 0; i < 3; i++) { const x = -2.2 + i * 2.2; DUN(P, [[-0.2, 0], [0.2, 0], [0, -0.42]], 0.03, x, yd(x) - 0.04, 0.97, MAU.tuoi[[0, 7, 2][i]]) }
    },
  },
  {
    ma: 'rn-co-thu', ten: 'Cây cổ thụ khổng lồ có hốc', nhom: 'khoi-lon', rong: 13, sau: 13, nganSach: 800,
    chan: [[-2.7, 2.7, -2.7, 2.5]], diem: [{ x: 0, z: 4.6, nhan: 'Vào hốc cây' }],
    // thân to bè gốc cao 6, bảy rễ nổi toả ra (chừa lối vào phía trước), hốc cây tối có gờ vỏ bao quanh, ba cành lớn đỡ tán lá bảy cụm cao tới 12; nấm tai mọc trên thân, đèn treo cạnh hốc
    ve: (P, o) => {
      KHOI(P, o, 0, 0, [[2.9, 0], [2.25, 1.2], [1.85, 3.0], [1.75, 5.0], [2.1, 6.3]], 8, 0.08, [GO[0], GO[1], GO[0], GO[1]], { nap: GO[1], xoay: 0.39 })
      for (const a of [0.15, 1.0, 2.14, 2.95, 3.9, 4.75, 5.6]) { const c = Math.cos(a), s = Math.sin(a); GAI(P, [c * 2.0, 0.9, s * 2.0], [c * 4.5, 0, s * 4.5], 0.62, GO[0], 4) }
      const hoc = [[-0.95, 0], [0.95, 0], [0.95, 1.6], [0.66, 2.3], [0, 2.65], [-0.66, 2.3], [-0.95, 1.6]]
      DUN(P, hoc.map(([x, y]) => [x * 1.3, y * 1.14]), 1.0, 0, 0, 2.5, GO[1]); DUN(P, hoc, 0.06, 0, 0, 3.02, '#2b2440')
      BOX(P, 0.08, 0.5, 0.08, 1.55, 2.45, 3.0, GO[0]); HAT(P, 0.24, 1.55, 2.05, 3.0, MAU.denVang, 0.8, 1.2, 0.8)
      for (const [x, y, z] of [[-1.9, 3.3, 1.0], [-1.85, 3.9, 0.6], [2.0, 2.6, 0.4]]) HAT(P, 0.5, x, y, z, '#ff8f3d', 1, 0.3, 1)
      for (const [x, z] of [[-3.6, -0.6], [3.4, -1.2], [0.3, 3.2]]) GAI(P, [x * 0.3, 5.6, z * 0.3], [x, 8.4, z], 0.75, GO[1], 5)
      for (const [x, y, z, r] of [[0, 8.9, 0, 3.4], [-3.7, 8.0, -0.4, 2.6], [3.6, 8.1, -1.0, 2.6], [0.4, 7.8, 3.3, 2.5], [-0.6, 8.2, -3.4, 2.6], [2.6, 7.6, 2.3, 2.0], [-2.7, 7.5, 2.5, 2.0], [0.3, 11.0, -0.2, 2.2]]) BALL(P, r, x, y, z, o.pick(MAU.la), 1.15, 0.78, 1.1)
      for (const [x, z, d] of [[-2.4, 3.6, 1.5], [2.9, 3.2, 1.1], [-4.6, 0.6, 1.3]]) BOX(P, 0.12, d, 0.12, x, 6.6 - d / 2, z, MAU.la[1])
      tumCo(P, -1.7, 0, 3.6, 0.35); tumCo(P, 1.9, 0, 3.9, 0.35); bui(P, o, -4.6, 0, 2.6, 0.55); daRoi(P, o, 3.9, 3.4, 0.42)
    },
  },
  {
    ma: 'rn-nam-lon', ten: 'Nấm lớn', nhom: 'khoi-lon', rong: 9, sau: 9, nganSach: 800,
    chan: [[-1.4, 1.4, -1.4, 1.4]], diem: [{ x: 0, z: 2.7, nhan: 'Trú dưới nấm' }],
    // nấm khổng lồ cao 6,5: chân kem có vành, mũ đỏ rộng 6,4 lốm đốm kem che được cả nhóm bạn; hai cây nấm con và cỏ dưới gốc
    ve: (P, o) => {
      const mu = o.pick(['#e5484d', '#ff6b5a', '#e0537f']), kem = '#f8eed6', R = 3.2, SY = 0.7, Y0 = 4.3
      CYL(P, 0.85, 1.4, 4.5, 0, 2.25, 0, kem, 8); CYL(P, 1.35, 1.0, 0.3, 0, 3.2, 0, toi(kem, 0.12), 8)
      CYL(P, R - 0.05, 0.95, 0.5, 0, Y0 - 0.2, 0, toi(kem, 0.1), 10); VOM(P, R, 0, Y0, 0, mu, 10, SY)
      for (const [a, f, r] of [[0.4, 0.35, 0.62], [1.7, 0.62, 0.55], [2.9, 0.4, 0.5], [4.0, 0.68, 0.6], [5.2, 0.5, 0.55], [0.9, 0.82, 0.42], [3.3, 0.85, 0.42], [5.9, 0.85, 0.4], [2.2, 0.1, 0.5]]) {
        const ph = f * Math.PI / 2, x = R * Math.sin(ph) * Math.cos(a), z = R * Math.sin(ph) * Math.sin(a), y = Y0 + SY * R * Math.cos(ph)
        HAT(P, r, x * 0.97, y - 0.03, z * 0.97, kem, 1, 0.5, 1)
      }
      for (const [x, z, c] of [[2.6, 1.9, 1], [-2.9, 1.2, 0.75]]) { COT(P, 0.22 * c, 0.95 * c, x, 0, z, kem, 6); VOM(P, 0.8 * c, x, 0.85 * c, z, mu, 6, 0.7); DIA(P, 0.2 * c, x, 0.85 * c + 0.565 * c, z, kem, 5) }
      tumCo(P, -1.9, 0, 2.4, 0.35); tumCo(P, 1.5, 0, -2.2, 0.35); tumCo(P, 3.4, 0, 0.4, 0.3); bui(P, o, -3.2, 0, -1.6, 0.5)
    },
  },
  {
    ma: 'rn-vach-nui', ten: 'Vách núi (đoạn ghép)', nhom: 'khoi-lon', rong: 6, sau: 6, nganSach: 800, ghep: 'TP', cao: 6,
    chan: [[-3, 3, -3, 2.5]], choDung: [{ x: 0, y: 6, z: -1.3, nhan: 'Đứng trên vách' }],
    // đoạn vách dài 6 ghép nối theo trục x: mặt cắt ở hai đầu x = ±3 GIỐNG HỆT nhau (chỉ ba cột ở giữa xê dịch) ⇒ đặt nhiều đoạn cạnh nhau là liền.
    // Mặt vách nhìn về +z, có một thềm cỏ ở độ cao 1,5–2 và một thềm đá ở 3,9–4,3; đỉnh là mặt bằng cỏ cao 6 lùi về sau tới mép z = −3. Chiếm đúng một ô đất 6 × 6.
    ve: (P, o) => {
      const MC = [[2.5, 0], [2.2, 1.5], [1.55, 2.0], [1.3, 3.9], [0.75, 4.3], [0.5, 6.0]], X = [-3, -1.5, 0, 1.5, 3] // mặt cắt [z, y] từ chân lên mép đỉnh
      const C = X.map((x, i) => MC.map(([z, y], j) => { const g = i > 0 && i < 4; return [x + (g ? rnd(o, -0.3, 0.3) : 0), y + (g && j > 0 && j < 5 ? rnd(o, -0.3, 0.3) : 0), z + (g ? rnd(o, -0.45, 0.45) : 0)] }))
      const mau = [DA_SAM, MAU.co[3], DA[0], DA[2], DA[1]]
      for (let j = 0; j < 5; j++) {
        const v = []
        for (let i = 0; i < 4; i++) { const a = C[i][j], b = C[i + 1][j], c = C[i][j + 1], d = C[i + 1][j + 1]; v.push(...a, ...b, ...c, ...b, ...d, ...c) }
        LUOI(P, v, mau[j])
      }
      const dinh = []
      for (let i = 0; i < 4; i++) { const a = C[i][5], b = C[i + 1][5], c = [X[i], 6, -3], d = [X[i + 1], 6, -3]; dinh.push(...a, ...b, ...c, ...b, ...d, ...c) }
      LUOI(P, dinh, MAU.co[3])
      const hong = [3, 0, -3, -3, 0, -3, -3, 6, -3, 3, 0, -3, -3, 6, -3, 3, 6, -3] // mặt sau
      for (let j = 0; j < 5; j++) { hong.push(-3, 0, -3, ...C[0][j], ...C[0][j + 1]); hong.push(3, 0, -3, ...C[4][j + 1], ...C[4][j]) }
      hong.push(-3, 0, -3, ...C[0][5], -3, 6, -3, 3, 0, -3, 3, 6, -3, ...C[4][5])
      LUOI(P, hong, DA[0])
      bui(P, o, -1.5, 1.75, 1.85, 0.45); bui(P, o, 1.3, 4.1, 1.0, 0.42); bui(P, o, 0.6, 6, -0.8, 0.5)
      daRoi(P, o, 0.9, 2.45, 0.28); daRoi(P, o, -2.0, 2.45, 0.24); tumCo(P, -1.6, 6, -1.2); tumCo(P, 1.9, 6, -2.1); tumCo(P, 2.0, 1.75, 1.85, 0.25)
    },
  },
  {
    ma: 'rn-bang-troi', ten: 'Tảng băng trôi', nhom: 'khoi-lon', rong: 10, sau: 9, nganSach: 800,
    chan: [[-3.6, 3.6, -3.0, 3.0]], choDung: [{ x: 2.2, y: 0.6, z: 1.5, nhan: 'Đứng trên băng' }],
    // đặt trên ô nước hoặc ô băng: quầng băng chìm màu sẫm quanh chân, khối băng chính cao 5,6 nghiêng, một mỏm phụ, một thềm băng phẳng thấp để đứng, ba mảnh băng vỡ trôi cạnh
    ve: (P, o) => {
      const quang = (k) => Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU; return [Math.cos(a) * 4.4 * k * (1 + ((i * 7) % 3 - 1) * 0.08), Math.sin(a) * 3.7 * k * (1 + ((i * 5) % 3 - 1) * 0.08)] })
      DA_GIAC(P, quang(1), 0.03, RN.bangDam); DA_GIAC(P, quang(0.84), 0.045, RN.bang)
      KHOI(P, o, -0.3, -0.3, [[3.2, 0.03], [2.9, 1.2], [2.1, 2.7, 0.3], [1.1, 4.4, 0.6], [0, 5.7, 0.8]], 7, 0.17, [RN.bang, RN.bangSang, RN.tuyet, RN.tuyetSang], { sz: 0.8 })
      KHOI(P, o, -2.3, 1.0, [[1.6, 0.03], [1.3, 1.0], [0.65, 2.2], [0, 3.0]], 6, 0.2, [RN.bang, RN.bangSang, RN.tuyet])
      KHOI(P, o, 2.2, 1.5, [[1.7, 0.03], [1.55, 0.6]], 6, 0.12, [RN.bang], { nap: RN.tuyetSang })
      for (const [x, z, r] of [[4.1, -1.6, 0.55], [-4.0, -2.2, 0.45], [0.6, 3.6, 0.5]]) HAT(P, r, x, 0.06, z, RN.bangSang, 1.4, 0.3, 1.1)
      GAI(P, [1.6, 1.0, -1.6], [2.4, 2.6, -1.9], 0.5, RN.bangSang, 4); GAI(P, [-1.2, 2.0, 1.2], [-1.5, 3.3, 1.7], 0.4, RN.bang, 4)
    },
  },
  {
    ma: 'rn-suoi-nong', ten: 'Suối nước nóng có hơi', nhom: 'khoi-lon', rong: 9, sau: 9, nganSach: 800,
    chan: [[-3.2, 3.2, -3.2, 2.6], [-1.4, 1.4, -4.4, -3.2]], nuoc: [[-2.5, 2.5, -2.5, 2.5]],
    diem: [{ x: 0, z: 4.2, nhan: 'Ngâm chân suối nước nóng' }], ngoi: [[-0.5, 0.3, 3.0], [0.5, 0.3, 3.0]],
    // hồ nước xanh ngọc quây bằng vòng đá, nước chảy ra từ mỏm đá phía sau; ba cột hơi nước bốc lên; phía trước có bậc gỗ để ngồi, xô gỗ và giá phơi khăn
    ve: (P, o) => {
      const ngoc = '#8fe3dc', hoi = '#f4fbff'
      VANH(P, 3.05, 2.5, 0.24, 0, 0, 0, DA[1], 10)
      DIA(P, 2.52, 0, 0.17, 0, ngoc, 10); DIA(P, 1.5, 0.2, 0.18, -0.2, nhat(ngoc, 0.45), 8)
      for (let i = 0; i < 11; i++) { if (i === 2 || i === 3) continue; const a = i / 11 * TAU + 0.35; BALL(P, rnd(o, 0.5, 0.68), Math.cos(a) * 2.9, 0.26, Math.sin(a) * 2.9, o.pick(DA.slice(0, 3)), 1.15, 0.72, 1.15) }
      KHOI(P, o, 0, -3.0, [[1.25, 0], [1.1, 1.3], [0.55, 2.3], [0, 2.8]], 6, 0.16, [DA[0], DA[1], DA[2]])
      HOPX(P, 0.5, 0.08, 1.5, 0, 0.95, -2.3, ngoc, 0.55); DIA(P, 0.55, 0, 0.19, -1.6, hoi, 6)
      for (const [x, z] of [[-1.0, 0.5], [0.9, -0.7], [0.1, 1.3]]) { BALL(P, 0.46, x, 0.75, z, hoi, 1.1, 0.85, 1); BALL(P, 0.36, x + 0.2, 1.55, z - 0.1, hoi, 1.1, 0.85, 1); BALL(P, 0.25, x + 0.05, 2.25, z + 0.1, hoi, 1.1, 0.85, 1) }
      BOX(P, 2.2, 0.16, 1.0, 0, 0.2, 3.05, GO[3]); BOX(P, 2.2, 0.12, 0.5, 0, 0.06, 3.7, GO[2])
      CYL(P, 0.3, 0.24, 0.42, 1.6, 0.21, 3.5, GO[2], 6); DIA(P, 0.25, 1.6, 0.4, 3.5, ngoc, 6)
      for (const x of [-3.7, -2.5]) BOX(P, 0.12, 1.3, 0.12, x, 0.65, 3.2, GO[1])
      BOX(P, 1.4, 0.1, 0.1, -3.1, 1.3, 3.2, GO[1]); BOX(P, 0.55, 0.7, 0.16, -3.2, 1.0, 3.2, MAU_EM(o)); BOX(P, 0.4, 0.5, 0.16, -2.75, 1.1, 3.2, MAU.kem)
      tumCo(P, 3.4, 0, 1.6, 0.3); tumCo(P, -3.5, 0, -1.2, 0.3); bui(P, o, 3.0, 0, -3.0, 0.5)
    },
  },
  {
    ma: 'rn-cong-da', ten: 'Cổng đá tự nhiên', nhom: 'khoi-lon', rong: 12, sau: 7, nganSach: 800,
    chan: [[-5.4, -1.9, -1.7, 1.7], [1.9, 5.4, -1.7, 1.7]], diem: [{ x: 0, z: 3.4, nhan: 'Đi qua cổng đá' }],
    // hai trụ đá cao 5 đỡ ba phiến đá gác thành vòm, lối đi rộng 3,8 cao 4,5 xuyên qua; dây leo rủ dưới vòm, rêu trên đỉnh
    ve: (P, o) => {
      for (const s of [-1, 1]) KHOI(P, o, s * 3.5, 0, [[1.9, 0], [1.6, 1.8], [1.45, 3.6], [1.7, 5.0]], 6, 0.12, [DA_SAM, DA[0], DA[1]], { sz: 0.85, nap: DA[1] })
      HOPX(P, 3.4, 1.5, 2.3, -2.3, 5.35, 0, DA[1], 0, 0.36); HOPX(P, 3.4, 1.5, 2.3, 2.3, 5.35, 0, DA[1], 0, -0.36); HOPX(P, 3.2, 1.5, 2.5, 0, 5.95, 0, DA[2], 0.04, 0.03)
      KHOI(P, o, 0.3, 0, [[1.5, 6.6], [0.9, 7.2], [0, 7.5]], 6, 0.16, [DA[1], DA[2]], { sz: 0.75 })
      TAM(P, 2.6, 5.4, 0, 0.02, 0.3, RN.loiMon)
      for (const [x, d, z] of [[-1.3, 1.2, 0.9], [-0.4, 0.7, 1.0], [1.1, 1.0, 0.9], [0.5, 0.8, -1.0]]) BOX(P, 0.14, d, 0.1, x, 5.1 - d / 2, z, MAU.la[1])
      HAT(P, 1.0, -0.6, 6.72, 0.2, MAU.la[2], 1.2, 0.2, 0.9); HAT(P, 0.7, 3.4, 5.05, 0.1, MAU.la[3], 1.2, 0.2, 0.9)
      bui(P, o, -5.2, 0, 1.6, 0.55); bui(P, o, 5.3, 0, 1.2, 0.5); bui(P, o, -3.2, 0, -1.9, 0.5)
      daRoi(P, o, 2.2, 2.1, 0.4); daRoi(P, o, -2.3, 2.2, 0.3); daRoi(P, o, 5.4, -1.4, 0.45); tumCo(P, 2.0, 0, -1.9); tumCo(P, -1.9, 0, 1.9)
    },
  },

  // ═════════════ ĐỒ CẮM TRẠI (10) ═════════════
  {
    ma: 'rn-leu-tam-giac', ten: 'Lều tam giác', nhom: 'cam-trai', rong: 5, sau: 5,
    chan: [[-1.4, 1.4, -1.6, 1.6]], diem: [{ x: 0, z: 2.7, nhan: 'Chui vào lều' }],
    // lều chữ A: bạt màu của em, cửa mở vén hai vạt, sào nóc thò hai đầu, bốn cọc có dây chằng
    ve: (P, o) => {
      const m = MAU_EM(o)
      TAM(P, 3.3, 3.7, 0, 0.02, 0, toi(m, 0.3))
      GABLE(P, 2.8, 2.0, 3.2, 0, 0, 0, m)
      DUN(P, [[-0.78, 0], [0.78, 0], [0, 1.5]], 0.06, 0, 0, 1.62, toi(m, 0.62))
      for (const s of [-1, 1]) DUN(P, [[s * 0.82, 0], [s * 0.36, 0], [s * 0.05, 1.42]], 0.06, 0, 0, 1.66, nhat(m, 0.5))
      THANH(P, [0, 2.0, -1.95], [0, 2.0, 1.95], 0.11, GO[1])
      for (const s of [-1, 1]) HOPX(P, 0.05, 0.34, 3.22, s * 1.2, 0.33, 0, MAU.kem, 0, s * 0.61)
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        BOX(P, 0.11, 0.3, 0.11, sx * 2.0, 0.15, sz * 1.25, GO[1])
        THANH(P, [sx * 0.85, 0.8, sz * 1.25], [sx * 2.0, 0.26, sz * 1.25], 0.04, MAU.kem, 3)
      }
    },
  },
  {
    ma: 'rn-leu-vom', ten: 'Lều vòm', nhom: 'cam-trai', rong: 5, sau: 6,
    chan: [[-1.7, 1.7, -1.7, 1.5]], diem: [{ x: 0, z: 3.0, nhan: 'Chui vào lều' }],
    // lều tròn hai sào chéo nhau, cửa vòm nhô ra phía trước, cờ đuôi nheo trên chóp
    ve: (P, o) => {
      const m = MAU_EM(o), vom = [[-0.6, 0], [0.6, 0], [0.6, 0.62], [0.42, 0.98], [0, 1.14], [-0.42, 0.98], [-0.6, 0.62]]
      DIA(P, 2.15, 0, 0.02, 0, toi(m, 0.3), 8)
      VOM(P, 1.9, 0, 0, 0, m, 8, 0.82)
      for (const s of [-1, 1]) { const g = new THREE.TorusGeometry(1.93, 0.055, 3, 6, Math.PI); g.scale(1, 0.83, 1); g.rotateY(s * Math.PI / 4); THEM(P, g, MAU.kem) }
      DUN(P, vom, 0.95, 0, 0, 1.63, nhat(m, 0.3))
      DUN(P, vom.map(([x, y]) => [x * 0.76, y * 0.82]), 0.05, 0, 0, 2.11, toi(m, 0.62))
      TAM(P, 1.3, 0.8, 0, 0.03, 2.6, GO[4])
      for (const [x, z] of [[-1.75, 1.75], [1.75, 1.75], [-1.75, -1.75], [1.75, -1.75]]) BOX(P, 0.11, 0.28, 0.11, x, 0.14, z, GO[1])
      THANH(P, [0, 1.5, 0], [0, 2.3, 0], 0.05, GO[1], 3)
      DUN(P, [[0, 0], [0.55, 0.17], [0, 0.34]], 0.04, 0, 1.95, 0, MAU.vang)
    },
  },
  {
    ma: 'rn-thap-canh', ten: 'Tháp canh gỗ', nhom: 'cam-trai', rong: 6, sau: 6, nganSach: 400,
    chan: [[-1.6, 1.6, -1.6, 1.6]], diem: [{ x: 0, z: 3.3, nhan: 'Leo tháp canh' }], choDung: [{ x: 0, y: 4.2, z: 0, nhan: 'Đứng canh' }],
    // bốn chân choãi, giằng ngang và giằng chéo, sàn cao 4,2 có lan can ván ba mặt, mái chóp, thang ở mặt trước
    ve: (P, o) => {
      const m = MAU_EM(o), L = [[-1, -1], [1, -1], [1, 1], [-1, 1]]
      for (const [sx, sz] of L) THANH(P, [sx * 1.55, 0, sz * 1.55], [sx * 1.15, 4.0, sz * 1.15], 0.24, GO[1])
      for (let i = 0; i < 4; i++) {
        const [ax, az] = L[i], [bx, bz] = L[(i + 1) % 4]
        THANH(P, [ax * 1.35, 2.0, az * 1.35], [bx * 1.35, 2.0, bz * 1.35], 0.14, GO[2])
        THANH(P, [ax * 1.53, 0.2, az * 1.53], [bx * 1.37, 1.9, bz * 1.37], 0.12, GO[2])
        THANH(P, [ax * 1.4, 5.0, az * 1.4], [bx * 1.4, 5.0, bz * 1.4], 0.12, GO[2], 3)
      }
      BOX(P, 3.1, 0.2, 3.1, 0, 4.1, 0, GO[3])
      for (const [sx, sz] of L) BOX(P, 0.16, 1.9, 0.16, sx * 1.4, 5.15, sz * 1.4, GO[1])
      BOX(P, 2.7, 0.55, 0.06, 0, 4.55, -1.4, GO[4]); for (const s of [-1, 1]) BOX(P, 0.06, 0.55, 2.7, s * 1.4, 4.55, 0, GO[4])
      HIP(P, 3.9, 1.3, 3.9, 0, 6.1, 0, MAU.mai[2])
      for (const s of [-1, 1]) THANH(P, [s * 0.34, 0, 2.6], [s * 0.34, 4.35, 1.62], 0.1, GO[2])
      for (let i = 0; i < 5; i++) { const t = 0.14 + i * 0.185; BOX(P, 0.7, 0.08, 0.09, 0, 4.35 * t, 2.6 - 0.98 * t, GO[3]) }
      THANH(P, [0, 7.3, 0], [0, 8.4, 0], 0.07, GO[1], 3)
      DUN(P, [[0, 0], [0.8, 0.22], [0, 0.44]], 0.04, 0, 7.92, 0, m)
    },
  },
  {
    ma: 'rn-bep-lua', ten: 'Bếp lửa có nồi treo', nhom: 'cam-trai', rong: 4, sau: 4,
    chan: [[-1.0, 1.0, -1.0, 1.0]], diem: [{ x: 0, z: 2.0, nhan: 'Sưởi lửa' }, { x: 2.0, z: 0, nhan: 'Nấu ăn' }],
    // vòng đá, ba khúc củi chụm đầu, ngọn lửa hai lớp, giá ba chân treo nồi
    ve: (P, o) => {
      DIA(P, 0.8, 0, 0.03, 0, MAU.xam[1], 8)
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + rnd(o, -0.1, 0.1); HAT(P, rnd(o, 0.25, 0.33), Math.cos(a) * 0.9, 0.14, Math.sin(a) * 0.9, o.pick(MAU.da.slice(0, 3)), 1.1, 0.75, 1.1) }
      for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5; THANH(P, [Math.cos(a) * 0.62, 0.1, Math.sin(a) * 0.62], [-Math.cos(a) * 0.1, 0.5, -Math.sin(a) * 0.1], 0.19, GO[i % 2]) }
      GAI(P, [0, 0.2, 0], [0.05, 1.3, 0], 0.42, MAU.tuoi[5], 5); GAI(P, [0.04, 0.22, 0.06], [0, 0.95, 0.05], 0.27, MAU.vang, 5); GAI(P, [-0.25, 0.2, -0.1], [-0.32, 0.8, -0.12], 0.2, MAU.tuoi[1], 4)
      for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 1.55; THANH(P, [Math.cos(a) * 1.3, 0, Math.sin(a) * 1.3], [-Math.cos(a) * 0.06, 2.45, -Math.sin(a) * 0.06], 0.09, GO[0]) }
      THANH(P, [0, 2.3, 0], [0, 1.85, 0], 0.05, MAU.xam[0], 3)
      CYL(P, 0.4, 0.3, 0.45, 0, 1.62, 0, MAU.xam[0], 6); DIA(P, 0.34, 0, 1.851, 0, '#f2c14e', 6)
    },
  },
  {
    ma: 'rn-ghe-khuc-go', ten: 'Ghế khúc gỗ quanh bàn gốc cây', nhom: 'cam-trai', rong: 5, sau: 5,
    chan: [[-0.95, 0.95, -0.95, 0.95]], diem: [{ x: 0, z: 3.0, nhan: 'Ngồi quanh bàn gốc cây' }],
    ngoi: [[0, 0.5, 1.8], [1.8, 0.5, 0], [0, 0.5, -1.8], [-1.8, 0.5, 0]],
    // bàn là một gốc cây to cưa phẳng còn ba rễ, bốn khúc gỗ dựng làm ghế, trên bàn có ca và đĩa
    ve: (P, o) => {
      CYL(P, 0.85, 0.98, 0.8, 0, 0.4, 0, GO[1], 8); DIA(P, 0.74, 0, 0.802, 0, GO[4], 8); DIA(P, 0.36, 0.05, 0.81, 0.03, GO[3], 6)
      for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.8, c = Math.cos(a), s = Math.sin(a); GAI(P, [c * 0.8, 0.22, s * 0.8], [c * 1.5, 0, s * 1.5], 0.26, GO[1], 3) }
      for (let i = 0; i < 4; i++) {
        const a = i / 4 * TAU + Math.PI / 2, x = Math.cos(a) * 1.8, z = Math.sin(a) * 1.8, r = rnd(o, 0.34, 0.4)
        CYL(P, r, r + 0.05, 0.5, x, 0.25, z, GO[i % 2], 6); DIA(P, r * 0.86, x, 0.502, z, GO[4], 6)
      }
      CYL(P, 0.12, 0.1, 0.22, -0.3, 0.92, 0.2, MAU.tuoi[2], 5); DIA(P, 0.2, 0.32, 0.815, -0.18, MAU.kem, 6)
    },
  },
  {
    ma: 'rn-bien-duong-mon', ten: 'Biển chỉ đường mòn', nhom: 'cam-trai', rong: 4, sau: 3,
    chan: [[-0.25, 0.25, -0.25, 0.25]], diem: [{ x: 0, z: 1.5, nhan: 'Xem biển chỉ đường' }],
    // cọc gỗ ba tấm mũi tên chỉ ba hướng, mặt kem để trống cho phố viết tên nơi đến
    ve: (P, o) => {
      const ten = [[-0.78, -0.21], [0.5, -0.21], [0.86, 0], [0.5, 0.21], [-0.78, 0.21]]
      BOX(P, 0.2, 2.75, 0.2, 0, 1.375, 0, GO[1]); NON(P, 0.2, 0.22, 0, 2.75, 0, GO[0], 4)
      // tấm trên chỉ sang phải, tấm giữa chỉ sang trái (lật hình, mặt kem vẫn ở phía trước), tấm dưới chỉ chéo ra phía trước
      DUN(P, ten, 0.09, 0.3, 2.3, 0.145, GO[3]); BOX(P, 0.95, 0.24, 0.02, 0.16, 2.3, 0.2, MAU.kem)
      DUN(P, ten.map(([x, y]) => [-x, y]), 0.09, -0.3, 1.82, 0.145, GO[3]); BOX(P, 0.95, 0.24, 0.02, -0.16, 1.82, 0.2, MAU.kem)
      DUN(P, ten, 0.09, 0.25, 1.34, 0.31, GO[3], -0.6); HOPX(P, 0.95, 0.24, 0.02, 0.103, 1.34, 0.277, MAU.kem, 0, 0, -0.6)
      HAT(P, 0.3, 0.3, 0.12, 0.15, MAU.da[1], 1.2, 0.7, 1); HAT(P, 0.22, -0.3, 0.09, -0.1, MAU.da[2], 1.2, 0.7, 1); HAT(P, 0.24, -0.2, 0.2, 0.3, MAU.la[2], 0.8, 1.3, 0.8)
    },
  },
  {
    ma: 'rn-dong-cui', ten: 'Đống củi và rìu', nhom: 'cam-trai', rong: 5, sau: 3,
    chan: [[-0.9, 0.9, -0.85, 0.85], [1.0, 2.0, -0.3, 0.75]], diem: [{ x: 1.5, z: 1.7, nhan: 'Lấy củi' }],
    // sáu khúc củi xếp chồng 3-2-1 lộ mặt cắt sáng, bên cạnh là gốc cây bổ củi cắm chiếc rìu
    ve: (P, o) => {
      const cho = [[-0.54, 0.27], [0, 0.27], [0.54, 0.27], [-0.27, 0.73], [0.27, 0.73], [0, 1.19]]
      cho.forEach(([x, y], i) => KHUC(P, 0.27, 1.6 + rnd(o, -0.12, 0.1), x, y, rnd(o, -0.05, 0.05), GO[i % 2]))
      CYL(P, 0.42, 0.48, 0.5, 1.5, 0.25, 0.2, GO[1], 6); DIA(P, 0.36, 1.5, 0.502, 0.2, GO[4], 6)
      THANH(P, [1.42, 0.62, 0.22], [2.05, 1.3, 0.12], 0.09, GO[3])
      HOPX(P, 0.34, 0.26, 0.07, 1.36, 0.62, 0.23, MAU.kimLoai, 0, 0.82)
      HOPX(P, 0.22, 0.2, 0.7, 1.1, 0.1, 1.0, GO[4], 0, 0.3, 0.5); HOPX(P, 0.2, 0.18, 0.62, 1.95, 0.09, 0.95, GO[3], 0, -0.2, -0.4)
    },
  },
  {
    ma: 'rn-ba-lo', ten: 'Ba lô với đèn bão', nhom: 'cam-trai', rong: 3, sau: 2,
    chan: [[-0.9, 0.15, -0.35, 0.4]], diem: [{ x: 0, z: 1.4, nhan: 'Mở ba lô' }],
    // ba lô màu của em có túi trước, hai túi hông, cuộn chiếu buộc trên nắp; cạnh đó là đèn bão thắp sáng và một ca nước
    ve: (P, o) => {
      const m = MAU_EM(o), x = -0.38
      BOX(P, 0.9, 1.05, 0.5, x, 0.525, 0, m); BOX(P, 0.96, 0.22, 0.58, x, 1.1, 0.02, toi(m, 0.2))
      BOX(P, 0.6, 0.46, 0.14, x, 0.4, 0.31, nhat(m, 0.3)); BOX(P, 0.16, 0.1, 0.05, x, 1.02, 0.31, MAU.vang)
      for (const s of [-1, 1]) BOX(P, 0.14, 0.42, 0.32, x + s * 0.51, 0.33, 0, toi(m, 0.2))
      TRUN(P, 0.2, 1.05, x, 1.4, 0, MAU.tuoi[3], 6, 'x'); for (const s of [-1, 1]) BOX(P, 0.07, 0.44, 0.44, x + s * 0.3, 1.4, 0, MAU.kem)
      const lx = 0.8, lz = 0.25
      CYL(P, 0.27, 0.31, 0.14, lx, 0.07, lz, MAU.mai[0], 6); CYL(P, 0.2, 0.2, 0.46, lx, 0.37, lz, MAU.denVang, 6); NON(P, 0.31, 0.22, lx, 0.6, lz, MAU.mai[0], 6)
      THANH(P, [lx - 0.27, 0.58, lz], [lx - 0.2, 1.1, lz], 0.04, MAU.kimLoai, 3); THANH(P, [lx + 0.27, 0.58, lz], [lx + 0.2, 1.1, lz], 0.04, MAU.kimLoai, 3); THANH(P, [lx - 0.21, 1.1, lz], [lx + 0.21, 1.1, lz], 0.04, MAU.kimLoai, 3)
      CYL(P, 0.12, 0.11, 0.26, 0.5, 0.13, -0.3, MAU.tuoi[2], 5)
    },
  },
  {
    ma: 'rn-cau-khi', ten: 'Cầu khỉ qua suối', nhom: 'cam-trai', rong: 7, sau: 3, cao: 0.9,
    chan: [[-2.3, -2.1, -0.75, -0.3], [-2.3, -2.1, 0.3, 0.75], [-0.1, 0.1, -0.75, -0.3], [-0.1, 0.1, 0.3, 0.75], [2.1, 2.3, -0.75, -0.3], [2.1, 2.3, 0.3, 0.75]],
    loiDi: [[-3, 3, -0.3, 0.3]], diem: [{ x: -3.7, z: 0, nhan: 'Qua cầu khỉ' }, { x: 3.7, z: 0, nhan: 'Qua cầu khỉ' }],
    // cầu tre dài 6 chạy dọc trục x: hai thân tre ghép làm lối đi cao 0,9, ba cặp cọc bắt chéo đỡ cầu, một tay vịn, mỗi đầu hai khúc gỗ làm bậc
    ve: (P) => {
      for (const s of [-1, 1]) TRUN(P, 0.11, 5.3, 0, 0.79, s * 0.1, TRE[0], 5, 'x')
      for (const x of [-2.2, 0, 2.2]) {
        THANH(P, [x, 0, -0.55], [x, 1.72, 0.84], 0.11, TRE[1], 4); THANH(P, [x, 0, 0.55], [x, 1.72, -0.84], 0.11, TRE[1], 4)
        BOX(P, 0.2, 0.2, 0.3, x, 0.68, 0, MAU.kem)
      }
      THANH(P, [-2.75, 1.64, -0.8], [2.75, 1.64, -0.8], 0.09, TRE[0], 4)
      for (const s of [-1, 1]) { TRUN(P, 0.17, 0.85, s * 2.95, 0.17, 0, GO[1], 5, 'z'); TRUN(P, 0.17, 0.85, s * 2.72, 0.47, 0, GO[0], 5, 'z') }
    },
  },
  {
    ma: 'rn-vong', ten: 'Võng rừng có màn', nhom: 'cam-trai', rong: 6, sau: 3,
    chan: [[-2.45, -2.0, -0.25, 0.25], [2.0, 2.45, -0.25, 0.25]], diem: [{ x: 0, z: 1.5, nhan: 'Nằm võng' }], nam: [[0, 0.95, 0]],
    // võng vải sọc màu của em mắc giữa hai cọc, có gối; màn chống muỗi vén lên phía sau, cuộn trên dây nóc
    ve: (P, o) => {
      const m = MAU_EM(o), yv = (x) => 0.78 + 0.62 * (x / 1.9) ** 2
      for (const s of [-1, 1]) { CYL(P, 0.15, 0.2, 2.7, s * 2.22, 1.35, 0, GO[0], 6); THANH(P, [s * 2.22, 2.0, 0], [s * 1.9, yv(1.9), 0.42], 0.04, MAU.kem, 3); THANH(P, [s * 2.22, 2.0, 0], [s * 1.9, yv(1.9), -0.42], 0.04, MAU.kem, 3) }
      for (let i = 0; i < 6; i++) {
        const x0 = -1.9 + i * 3.8 / 6, x1 = x0 + 3.8 / 6, y0 = yv(x0), y1 = yv(x1)
        HOPX(P, Math.hypot(x1 - x0, y1 - y0) + 0.02, 0.06, 1.0, (x0 + x1) / 2, (y0 + y1) / 2, 0, i % 2 ? nhat(m, 0.55) : m, 0, Math.atan2(y1 - y0, x1 - x0))
      }
      BOX(P, 0.5, 0.14, 0.62, -1.15, yv(1.15) + 0.1, 0, MAU.kem)
      THANH(P, [-2.22, 2.55, 0], [2.22, 2.55, 0], 0.04, MAU.kem, 3)
      // màn: một tấm buông gần thẳng đứng phía sau võng (mặt hướng ra trước nên luôn sáng), mép dưới có nẹp, phần còn lại cuộn trên dây nóc
      TRUN(P, 0.13, 3.5, 0, 2.5, 0.05, '#f3f8f5', 4, 'x')
      HOPX(P, 3.5, 1.1, 0.04, 0, 1.98, -0.29, '#e9f3ee', 0.38); HOPX(P, 3.5, 0.1, 0.06, 0, 1.5, -0.47, MAU.tuoi[6], 0.38)
    },
  },

  // ═════════════ Ô ĐẤT (15): tuyết 5 · sa mạc 4 · rừng 4 · núi lửa 2 ═════════════
  {
    ma: 'rn-tuyet', ten: 'Nền tuyết', nhom: 'o-dat', rong: 6, nganSach: 60, khongNguoiMau: true,
    ve: (P, o) => {
      NEN(P, Y_TUYET, RN.tuyet)
      for (let i = 0; i < 3; i++) TAM(P, rnd(o, 1.2, 2.0), rnd(o, 0.7, 1.1), rnd(o, -1.7, 1.7), Y_TUYET + E, rnd(o, -1.7, 1.7), i ? RN.tuyetBong : RN.tuyetSang, rnd(o, 0, 3.1))
      for (let i = 0; i < 2; i++) HAT(P, rnd(o, 0.5, 0.75), rnd(o, -2, 2), Y_TUYET, rnd(o, -2, 2), RN.tuyetSang, 1.3, 0.32, 1)
    },
  },
  {
    ma: 'rn-tuyet-dau-chan', ten: 'Tuyết có dấu chân', nhom: 'o-dat', rong: 6, nganSach: 60, khongNguoiMau: true,
    // một hàng dấu chân đi chéo qua ô, bước trái bước phải so le
    ve: (P, o) => {
      NEN(P, Y_TUYET, RN.tuyet)
      TAM(P, rnd(o, 1.3, 1.9), rnd(o, 0.8, 1.1), rnd(o, 1.2, 1.8), Y_TUYET + E, rnd(o, -1.8, -0.6), RN.tuyetSang, rnd(o, 0, 3.1))
      HAT(P, 0.6, rnd(o, -2.1, -1.5), Y_TUYET, rnd(o, 0.6, 2), RN.tuyetSang, 1.3, 0.32, 1)
      for (let i = 0; i < 9; i++) {
        const t = i / 8, z = 2.5 - 5 * t, x = -0.7 + 1.4 * t + Math.sin(t * Math.PI) * 0.6, a = Math.atan2(-5, 1.4 + Math.cos(t * Math.PI) * 0.6 * Math.PI)
        const s = i % 2 ? 0.2 : -0.2
        TAM(P, 0.46, 0.25, x - Math.sin(a) * s, Y_TUYET + E, z + Math.cos(a) * s, RN.dauChan, -a)
      }
    },
  },
  {
    ma: 'rn-bang', ten: 'Mặt băng', nhom: 'o-dat', bang: 'TPDX', rong: 6, nganSach: 60, khongNguoiMau: true,
    // vệt sáng chéo và hai đường rạn
    ve: (P, o) => {
      NEN(P, Y_BANG, RN.bang)
      for (let i = 0; i < 5; i++) TAM(P, rnd(o, 0.9, 1.7), 0.13, rnd(o, -1.9, 1.9), Y_BANG + E, rnd(o, -2.1, 2.1), RN.bangSang, 0.7)
      gayKhuc(P, o, rnd(o, -2.2, -1.4), rnd(o, -1.8, -0.6), rnd(o, 0.1, 0.7), 3, 0.9, 0.07, Y_BANG + 2 * E, RN.bangDam)
      gayKhuc(P, o, rnd(o, 0.2, 0.9), rnd(o, 0.6, 1.6), rnd(o, -0.9, -0.3), 2, 0.8, 0.07, Y_BANG + 2 * E, RN.bangDam)
    },
  },
  {
    ma: 'rn-bo-bang', ten: 'Bờ băng', nhom: 'o-dat', bang: 'D', rong: 6, nganSach: 60,
    // cùng dáng với bờ thẳng của dat.js: nửa trên là tuyết, nửa dưới là băng; sát bờ có dải băng phủ tuyết 1,1 và mép tuyết 0,35
    ve: (P, o) => {
      BOX(P, O_DAT, 0.2, 3, 0, Y_TUYET - 0.1, -1.5, RN.tuyet)
      BOX(P, O_DAT, 0.2, 3, 0, Y_BANG - 0.1, 1.5, RN.bang)
      TAM(P, O_DAT, 1.1, 0, Y_BANG + E, 0.55, RN.bangSang); TAM(P, O_DAT, 0.35, 0, Y_BANG + 2 * E, 0.175, RN.tuyetSang)
      HAT(P, 0.6, rnd(o, -2, 2), Y_TUYET, rnd(o, -2.2, -1.0), RN.tuyetSang, 1.3, 0.32, 1)
      TAM(P, rnd(o, 1.1, 1.6), 0.13, rnd(o, -1.6, 1.6), Y_BANG + E, rnd(o, 1.7, 2.3), RN.bangSang, 0.7)
    },
  },
  {
    ma: 'rn-bo-tuyet-nuoc', ten: 'Bờ tuyết giáp nước', nhom: 'o-dat', nuoc: 'D', rong: 6, nganSach: 60,
    // cùng dáng với bờ thẳng `nuoc-bo` của dat.js và với bờ băng: nửa trên là tuyết, nửa dưới là nước; sát bờ có dải nước nông 1,1 và mép băng mỏng 0,35, hai mảnh băng trôi
    // ⇒ đặt cạnh `rn-bo-bang` thì tuyết liền tuyết, băng liền nước cùng mức; đặt cạnh `nuoc-bo` thì hai dải sát bờ chạy thẳng hàng.
    ve: (P, o) => {
      BOX(P, O_DAT, 0.2, 3, 0, Y_TUYET - 0.1, -1.5, RN.tuyet)
      BOX(P, O_DAT, 0.2, 3, 0, Y_NUOC - 0.1, 1.5, MAU.nuoc[0])
      TAM(P, O_DAT, 1.1, 0, Y_NUOC + E, 0.55, MAU.nuoc[1]); TAM(P, O_DAT, 0.35, 0, Y_NUOC + 2 * E, 0.175, RN.tuyetSang)
      HAT(P, 0.6, rnd(o, -2, 2), Y_TUYET, rnd(o, -2.2, -1.0), RN.tuyetSang, 1.3, 0.32, 1)
      for (let i = 0; i < 2; i++) TAM(P, rnd(o, 0.5, 0.8), rnd(o, 0.35, 0.55), rnd(o, -2.2, 2.2), Y_NUOC + 3 * E, rnd(o, 1.3, 2.4), RN.bangSang, rnd(o, 0, 3.1))
    },
  },
  {
    ma: 'rn-cat-gon', ten: 'Cát gợn sóng', nhom: 'o-dat', rong: 6, nganSach: 60, khongNguoiMau: true,
    // sáu hàng gợn cát uốn lượn nằm lọt trong ô, cùng màu cát với `dat-cat`
    ve: (P, o) => {
      NEN(P, Y_CAT, MAU.cat)
      for (let i = 0; i < 6; i++) {
        const z = -2.35 + i * 0.94, x0 = rnd(o, -2.5, -1.9)
        for (let k = 0; k < 4; k++) TAM(P, 1.22, 0.15, x0 + 0.55 + k * 1.1, Y_CAT + E, z + (k % 2 ? 0.1 : -0.1), RN.catDam, k % 2 ? 0.2 : -0.2)
      }
    },
  },
  {
    ma: 'rn-cat-xuong', ten: 'Cát có đá và xương thú', nhom: 'o-dat', rong: 6, nganSach: 60,
    // bộ xương sườn bạc màu nằm nửa chìm trong cát, hai tảng đá
    ve: (P, o) => {
      NEN(P, Y_CAT, MAU.cat)
      const y = Y_CAT, x0 = rnd(o, -1.5, -1.1), z0 = rnd(o, -0.5, 0.1)
      TAM(P, 2.5, 0.2, x0 + 1.15, y + E, z0, RN.xuong) // sống lưng nằm sát mặt cát
      for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const bx = x0 + 0.35 + i * 0.72, c = 1 - i * 0.14; GAI(P, [bx, y, z0 + s * 0.12], [bx + 0.1, y + 0.8 * c, z0 + s * 0.62 * c], 0.13, RN.xuong, 3) }
      HAT(P, 0.62, rnd(o, 1.5, 2.1), y + 0.18, rnd(o, 1.3, 2.0), MAU.da[1], 1.2, 0.75, 1)
    },
  },
  {
    ma: 'rn-oc-dao', ten: 'Ốc đảo', nhom: 'o-dat', rong: 6, nganSach: 60,
    // vũng nước tròn giữa ô cát: vành cát ướt, vành cỏ, mặt nước; cây dừa do phố đặt thêm
    ve: (P, o) => {
      NEN(P, Y_CAT, MAU.cat)
      DIA(P, 2.35, 0, Y_CAT + E, 0, RN.catDam, 8); DIA(P, 2.0, 0, Y_CAT + 2 * E, 0, MAU.co[3], 8); DIA(P, 1.5, 0, Y_CAT + 3 * E, 0, MAU.nuoc[0], 8)
      TAM(P, 0.9, 0.13, -0.2, Y_CAT + 4 * E, -0.3, RN.song); TAM(P, 0.7, 0.13, 0.4, Y_CAT + 4 * E, 0.5, RN.song)
      for (let i = 0; i < 2; i++) { const a = rnd(o, 0, TAU); HAT(P, 0.3, Math.cos(a) * 1.78, Y_CAT + 0.2, Math.sin(a) * 1.78, MAU.la[2], 0.8, 1.3, 0.8) }
    },
  },
  {
    ma: 'rn-dat-nut', ten: 'Đất nứt nẻ', nhom: 'o-dat', rong: 6, nganSach: 60, khongNguoiMau: true,
    // lưới khe nứt nối chín điểm xê dịch thành các mảng đất nhiều cạnh; khe dừng trước mép ô
    ve: (P, o) => {
      NEN(P, Y_CO, RN.datNut)
      const G = Array.from({ length: 9 }, (_, i) => [-1.9 + (i % 3) * 1.9 + rnd(o, -0.5, 0.5), -1.9 + Math.floor(i / 3) * 1.9 + rnd(o, -0.5, 0.5)])
      const noi = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1]; TAM(P, Math.hypot(dx, dz) + 0.06, 0.1, (a[0] + b[0]) / 2, Y_CO + E, (a[1] + b[1]) / 2, RN.khe, -Math.atan2(dz, dx)) }
      for (let i = 0; i < 9; i++) { if (i % 3 < 2) noi(G[i], G[i + 1]); if (i < 6) noi(G[i], G[i + 3]) }
      for (const [i, dx, dz] of [[0, -0.6, -0.5], [2, 0.6, -0.4], [6, -0.5, 0.6], [8, 0.6, 0.5], [1, 0.1, -0.7], [7, -0.1, 0.7]]) noi(G[i], [Math.max(-2.8, Math.min(2.8, G[i][0] + dx)), Math.max(-2.8, Math.min(2.8, G[i][1] + dz))])
    },
  },
  {
    ma: 'rn-tham-la', ten: 'Thảm lá rừng', nhom: 'o-dat', rong: 6, nganSach: 60, khongNguoiMau: true,
    ve: (P, o) => {
      NEN(P, Y_CO, RN.rung)
      for (let i = 0; i < 2; i++) TAM(P, rnd(o, 1.3, 2.0), rnd(o, 0.9, 1.3), rnd(o, -1.6, 1.6), Y_CO + E, rnd(o, -1.6, 1.6), RN.rungDam, rnd(o, 0, 3.1))
      for (let i = 0; i < 17; i++) TAM(P, 0.5, 0.28, rnd(o, -2.6, 2.6), Y_CO + 2 * E, rnd(o, -2.6, 2.6), o.pick(RN.laRung), rnd(o, 0, 3.1))
      TAM(P, 1.0, 0.09, rnd(o, -1.8, 1.8), Y_CO + 3 * E, rnd(o, -1.8, 1.8), MAU.go[0], rnd(o, 0, 3.1))
    },
  },
  {
    ma: 'rn-tham-reu', ten: 'Thảm rêu có nấm nhỏ', nhom: 'o-dat', rong: 6, nganSach: 60, khongNguoiMau: true,
    ve: (P, o) => {
      NEN(P, Y_CO, RN.rung)
      // ba đám rêu tròn (hai sáng, một sẫm) và hai cây nấm mũ đỏ / cam mọc trên rêu
      const dam = [[rnd(o, -1.5, -0.7), rnd(o, -1.4, -0.4), 1.35], [rnd(o, 0.6, 1.5), rnd(o, 0.3, 1.4), 1.25], [rnd(o, -0.4, 0.6), rnd(o, -0.3, 0.5), 1.0]]
      DIA(P, dam[2][2], dam[2][0], Y_CO + E, dam[2][1], RN.rungDam, 5)
      for (let i = 0; i < 2; i++) DIA(P, dam[i][2], dam[i][0], Y_CO + 2 * E, dam[i][1], RN.reu, 6)
      for (let i = 0; i < 2; i++) {
        const x = dam[i][0] + rnd(o, -0.5, 0.5), z = dam[i][1] + rnd(o, -0.4, 0.5), c = i ? 0.8 : 1
        COT(P, 0.11 * c, 0.36 * c, x, Y_CO, z, MAU.kem, 3)
        HAT(P, 0.4 * c, x, Y_CO + 0.4 * c, z, i ? '#ff8f3d' : '#e5484d', 1, 0.5, 1)
      }
      TAM(P, 0.5, 0.28, rnd(o, -2.4, 2.4), Y_CO + 3 * E, rnd(o, 1.9, 2.5), o.pick(RN.laRung), rnd(o, 0, 3.1))
    },
  },
  {
    ma: 'rn-loi-mon', ten: 'Lối mòn rừng', nhom: 'o-dat', noi: 'TP', rong: 6, nganSach: 60,
    // lối đất rộng 2 chạy giữa ô, cùng màu cùng mức với `duong-loi-mon`; hai rễ cây vắt ngang, lá rụng hai bên
    ve: (P, o) => {
      NEN(P, Y_CO, RN.rung)
      TAM(P, O_DAT, 2, 0, Y_CO + 2 * E, 0, RN.loiMon)
      for (const s of [-1, 1]) for (const x of [-1.4, 1.2]) TAM(P, rnd(o, 1.0, 1.6), 0.7, x + rnd(o, -0.4, 0.4), Y_CO + 2 * E, s * 1.05, RN.loiMon, rnd(o, -0.3, 0.3))
      for (const x of [rnd(o, -2, -0.8), rnd(o, 0.6, 2)]) TAM(P, 0.14, 2.5, x, Y_CO + 3 * E, rnd(o, -0.2, 0.2), MAU.go[1], rnd(o, -0.35, 0.35))
      for (let i = 0; i < 5; i++) TAM(P, 0.5, 0.28, rnd(o, -2.6, 2.6), Y_CO + 3 * E, o.pick([-1, 1]) * rnd(o, 1.7, 2.6), o.pick(RN.laRung), rnd(o, 0, 3.1))
      for (let i = 0; i < 2; i++) HAT(P, 0.2, rnd(o, -2.5, 2.5), Y_CO + 0.08, o.pick([-1, 1]) * rnd(o, 1.4, 1.7), o.pick(MAU.da), 1.2, 0.6, 1)
    },
  },
  {
    ma: 'rn-suoi', ten: 'Suối nhỏ chảy qua ô', nhom: 'o-dat', nuoc: 'TP', suoi: 1.6, rong: 6, nganSach: 60,
    // suối uốn nhẹ chạy dọc trục x; ở hai mép ô lòng suối luôn rộng 1,6 nằm giữa (z từ −0,8 đến 0,8), bờ ướt rộng thêm 0,25 mỗi bên
    ve: (P, o) => {
      NEN(P, Y_CO, RN.rung)
      const u = rnd(o, 0.35, 0.6) * o.pick([-1, 1])
      const long = (d) => [[-3, -0.8 - d], [-1, -0.8 - d - u], [1, -0.8 - d + u], [3, -0.8 - d], [3, 0.8 + d], [1, 0.8 + d + u], [-1, 0.8 + d - u], [-3, 0.8 + d]]
      DA_GIAC(P, long(0.25), Y_CO + E, RN.loiMonDam); DA_GIAC(P, long(0), Y_CO + 2 * E, MAU.nuoc[0])
      TAM(P, 0.9, 0.12, -1.9, Y_CO + 3 * E, -u * 0.5, RN.song, u * 0.25); TAM(P, 1.0, 0.12, 0, Y_CO + 3 * E, 0.15, RN.song, -u * 0.5); TAM(P, 0.9, 0.12, 1.9, Y_CO + 3 * E, u * 0.5, RN.song, u * 0.25)
      HAT(P, 0.34, -1 + rnd(o, -0.2, 0.2), Y_CO + 0.1, -u + 0.25, MAU.da[1], 1.2, 0.7, 1)
      HAT(P, 0.26, 1.1, Y_CO + 0.08, u - 0.3, MAU.da[2], 1.2, 0.7, 1)
      HAT(P, 0.3, rnd(o, -2.3, 2.3), Y_CO + 0.1, o.pick([-1, 1]) * rnd(o, 1.8, 2.4), MAU.da[0], 1.2, 0.7, 1)
    },
  },
  {
    ma: 'rn-suoi-cua', ten: 'Suối nhỏ: khúc cua', nhom: 'o-dat', nuoc: 'PD', suoi: 1.6, rong: 6, nganSach: 60,
    // thêm lúc đặt món vào khu (suối chỉ có ô thẳng thì không rẽ được). Suối cong quanh góc (3, 3), tim suối bán kính 3: cắt mép P và mép D ở chính giữa,
    // lòng suối rộng 1,6 và bờ ướt 0,25 đúng như `rn-suoi` ⇒ nối liền với ô suối thẳng ở hai đầu. Xoay như ô cua của dat.js (P, D → D, T → …).
    ve: (P, o) => {
      NEN(P, Y_CO, RN.rung)
      const cong = (r0, r1) => { const a = (i) => Math.PI + i * Math.PI / 12, p = []; for (let i = 0; i <= 6; i++) p.push([3 + r1 * Math.cos(a(i)), 3 + r1 * Math.sin(a(i))]); for (let i = 6; i >= 0; i--) p.push([3 + r0 * Math.cos(a(i)), 3 + r0 * Math.sin(a(i))]); return p }
      DA_GIAC(P, cong(1.95, 4.05), Y_CO + E, RN.loiMonDam); DA_GIAC(P, cong(2.2, 3.8), Y_CO + 2 * E, MAU.nuoc[0])
      for (const g of [205, 245]) { const a = g * Math.PI / 180; TAM(P, 0.9, 0.12, 3 + 3 * Math.cos(a), Y_CO + 3 * E, 3 + 3 * Math.sin(a), RN.song, -a + Math.PI / 2) }
      HAT(P, rnd(o, 0.28, 0.36), 3 + 4.3 * Math.cos(3.9), Y_CO + 0.1, 3 + 4.3 * Math.sin(3.9), MAU.da[1], 1.2, 0.7, 1)
      HAT(P, 0.26, 3 + 1.7 * Math.cos(4.1), Y_CO + 0.08, 3 + 1.7 * Math.sin(4.1), MAU.da[2], 1.2, 0.7, 1)
    },
  },
  {
    ma: 'rn-suoi-cau', ten: 'Suối nhỏ có cầu ván', nhom: 'o-dat', noi: 'TP', nuoc: 'DX', matSan: 0.3, rong: 6, nganSach: 60,
    // thêm lúc đặt món vào khu: chỗ lối mòn cắt qua suối. Suối chảy dọc trục z (cắt mép D và mép X ở giữa, lòng 1,6 như `rn-suoi`); lối đi chạy dọc trục x:
    // hai tấm ván dốc từ mép ô lên một mặt cầu ván cao 0,3 (bằng cầu gỗ của dat.js), rộng 2. Khai noi + nuoc + matSan như `nuoc-cau` ⇒ máy dựng khu tự hiểu là cầu đi được,
    // và K.duong([[i, j]], ['rn-suoi-cau']) tự xoay ô theo hai ô lối mòn hai bên.
    ve: (P, o) => {
      NEN(P, Y_CO, RN.rung)
      TAM(P, 2.1, O_DAT, 0, Y_CO + E, 0, RN.loiMonDam); TAM(P, 1.6, O_DAT, 0, Y_CO + 2 * E, 0, MAU.nuoc[0])
      BOX(P, 3.0, 0.1, 2.0, 0, 0.25, 0, GO[4])
      const a = Math.atan2(0.26, 1.5)
      for (const s of [-1, 1]) HOPX(P, 1.5, 0.08, 2.0, s * 2.25, 0.13, 0, GO[3], 0, -s * a)
      HAT(P, rnd(o, 0.26, 0.34), o.pick([-1, 1]) * rnd(o, 1.5, 2.3), Y_CO + 0.1, o.pick([-1, 1]) * rnd(o, 1.9, 2.5), MAU.da[1], 1.2, 0.7, 1)
    },
  },
  {
    ma: 'rn-da-den', ten: 'Đá đen núi lửa', nhom: 'o-dat', rong: 6, nganSach: 60, khongNguoiMau: true,
    ve: (P, o) => {
      NEN(P, Y_DA, RN.daDen)
      for (let i = 0; i < 4; i++) TAM(P, rnd(o, 1.2, 2.0), rnd(o, 0.8, 1.3), rnd(o, -1.7, 1.7), Y_DA + E, rnd(o, -1.7, 1.7), i % 2 ? RN.daDenSang : RN.daDenToi, rnd(o, 0, 3.1))
      for (let i = 0; i < 3; i++) HAT(P, rnd(o, 0.22, 0.38), rnd(o, -2.3, 2.3), Y_DA + 0.08, rnd(o, -2.3, 2.3), i ? RN.daDenToi : RN.daDenSang, 1.2, 0.7, 1)
      gayKhuc(P, o, rnd(o, -2, -1), rnd(o, 0.8, 1.8), rnd(o, -0.7, -0.2), 2, 0.9, 0.08, Y_DA + 2 * E, RN.daDenToi)
    },
  },
  {
    ma: 'rn-dung-nham', ten: 'Đá có khe dung nham', nhom: 'o-dat', rong: 6, nganSach: 60, khongNguoiMau: true,
    // khe dung nham hai lớp màu (cam ngoài, vàng trong) chạy chéo trong ô, có một nhánh rẽ; khe dừng trước mép ô
    ve: (P, o) => {
      NEN(P, Y_DA, RN.daDen)
      const [x, z, a] = gayKhuc(P, o, rnd(o, -2.2, -1.8), rnd(o, -1.6, -0.8), rnd(o, 0.15, 0.45), 2, 1.05, 0.36, Y_DA + E, RN.dungNham, 0.5, [0.14, RN.dungNhamSang])
      gayKhuc(P, o, x, z, a + 0.2, 2, 1.0, 0.36, Y_DA + E, RN.dungNham, 0.4, [0.14, RN.dungNhamSang])
      gayKhuc(P, o, x, z, a - 1.25, 2, 0.75, 0.28, Y_DA + E, RN.dungNham, 0.4, [0.11, RN.dungNhamSang])
      for (let i = 0; i < 2; i++) HAT(P, rnd(o, 0.3, 0.42), rnd(o, -2.2, 2.2), Y_DA + 0.1, i ? rnd(o, 1.6, 2.3) : rnd(o, -2.4, -2.0), RN.daDenToi, 1.2, 0.7, 1)
      TAM(P, rnd(o, 1.2, 1.8), rnd(o, 0.8, 1.2), rnd(o, 0.8, 1.6), Y_DA + E, rnd(o, -1.9, -1.3), RN.daDenSang, rnd(o, 0, 3.1))
    },
  },

  // ═════════════ GHÉP THỬ (2, ngoài 36 mục): lưới 5 × 5 ô, ô của file này xếp lẫn ô của dat.js, cây lấy ở cay.js ═════════════
  {
    ma: 'rn-ghep-cam-trai', ten: 'Ghép thử: bãi cắm trại ven rừng', nhom: 'ghep', rong: 30, khongNganSach: true, khongNguoiMau: true,
    // lối mòn rừng nối lối mòn của dat.js qua cầu khỉ bắc ngang suối; cuối lối là cửa hang, bên phải hang là hai đoạn vách núi ghép liền, bên trái là cây cổ thụ
    ve: (P, o) => {
      ghepO(P, o, [
        ['rn-tham-la', -2, -2], ['rn-tham-reu', -1, -2], ['rn-tham-la', 0, -2], ['rn-tham-reu', 1, -2], ['rn-tham-la', 2, -2],
        ['rn-tham-reu', -2, -1], ['rn-tham-la', -1, -1], ['rn-loi-mon', 0, -1, 1], ['rn-tham-reu', 1, -1], ['rn-tham-la', 2, -1],
        ['dat-co', -2, 0], ['dat-co-hoa', -1, 0], ['rn-loi-mon', 0, 0, 1], ['dat-co', 1, 0], ['dat-co-hoa', 2, 0],
        ['rn-suoi', -2, 1], ['rn-suoi', -1, 1], ['rn-suoi', 0, 1], ['rn-suoi', 1, 1], ['rn-suoi', 2, 1],
        ['rn-tham-la', -2, 2], ['dat-co', -1, 2], ['duong-loi-mon', 0, 2, 1], ['dat-co-hoa', 1, 2], ['rn-tham-reu', 2, 2],
      ])
      datDs(P, o, [
        ['rn-cua-hang', 0, -9.5], ['rn-vach-nui', 6, -12], ['rn-vach-nui', 12, -12], ['rn-co-thu', -10.4, -10.4],
        ['rn-cau-khi', 0, 6, Math.PI / 2], ['rn-thap-canh', -11.8, 0.4, 0.3],
        ['rn-leu-tam-giac', -6.2, -3.6, 0.5], ['rn-leu-vom', 7.2, -4.2, -0.5], ['rn-bep-lua', 4.8, 0.4], ['rn-ghe-khuc-go', -5.0, 1.2],
        ['rn-dong-cui', 10.8, 0.6, -0.5], ['rn-ba-lo', 9.4, -2.2, -0.4], ['rn-bien-duong-mon', 2.1, 2.0], ['rn-vong', 9.2, 12.2, -0.3],
        ['cay-thong', 12.6, -6.4], ['cay-tan-tron', 13.2, 3.6, 0, 0.8], ['cay-thong', 4.6, 13.2], ['cay-tan-tron', -12.6, 12.6], ['cay-thong', -8.2, 11.2, 0, 0.85],
        ['cay-nam', -4.0, 10.6], ['cay-khuc-go', 3.6, -6.2, 0.6], ['cay-da-nho', -13.2, 8.0], ['cay-bui-tron', 13.4, 9.8], ['cay-bui-co', 3.2, 9.9], ['cay-goc-cay', -2.6, -5.2],
      ])
    },
  },
  {
    ma: 'rn-ghep-nui-tuyet', ten: 'Ghép thử: góc núi tuyết', nhom: 'ghep', rong: 30, khongNganSach: true, khongNguoiMau: true,
    // bờ băng nối thẳng vào bờ tuyết giáp nước (cùng mép giữa ô), mặt băng nối mặt nước của dat.js; núi tuyết, cổng đá, suối nước nóng, tảng băng trôi và một chỗ dựng lều
    ve: (P, o) => {
      ghepO(P, o, [
        ['rn-tuyet', -2, -2], ['rn-tuyet', -1, -2], ['rn-tuyet', 0, -2], ['rn-tuyet', 1, -2], ['rn-tuyet', 2, -2],
        ['rn-tuyet', -2, -1], ['rn-tuyet-dau-chan', -1, -1], ['rn-tuyet', 0, -1], ['rn-tuyet', 1, -1], ['rn-tuyet', 2, -1],
        ['rn-tuyet-dau-chan', -2, 0], ['rn-tuyet', -1, 0], ['rn-tuyet-dau-chan', 0, 0, 1], ['rn-tuyet', 1, 0], ['rn-tuyet', 2, 0],
        ['rn-bo-bang', -2, 1], ['rn-bo-bang', -1, 1], ['rn-bo-bang', 0, 1], ['rn-bo-tuyet-nuoc', 1, 1], ['rn-bo-tuyet-nuoc', 2, 1],
        ['rn-bang', -2, 2], ['rn-bang', -1, 2], ['rn-bang', 0, 2], ['nuoc-mat', 1, 2], ['nuoc-mat', 2, 2],
      ])
      datDs(P, o, [
        ['rn-nui-tuyet', -4, -7.8], ['rn-cong-da', 9.6, -10, -0.25, 0.9], ['rn-suoi-nong', 8.6, -1.4], ['rn-bang-troi', 10.4, 10.9, 0.4, 0.85],
        ['rn-leu-vom', -8.2, 1.2, 0.5], ['rn-bep-lua', -3.2, 2.4], ['rn-ba-lo', -11.2, 3.6, 0.5], ['rn-bien-duong-mon', 1.6, -2.4, -0.3], ['rn-dong-cui', -1.6, -1.6, 0.4, 0.8],
        ['cay-thong', -13.4, -1.6], ['cay-thong', 4.6, -13.6], ['cay-thong', 14, -5.2, 0, 0.85], ['cay-trui-la', 3.0, 2.2, 0, 0.8], ['cay-thong', 13.8, -13.8, 0, 0.9],
      ])
    },
  },
]
