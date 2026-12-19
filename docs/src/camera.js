// 虚构的轿厢监控。门板、门缝、镜面反光与走廊各有独立的景深和运动。
XP.camera = (canvas, s, progress = 0, elapsed = 0) => {
  const c = canvas.getContext('2d', { willReadFrequently: true }),
    w = (canvas.width = 640),
    h = (canvas.height = 480);
  const clamp = (x) => Math.min(1, Math.max(x, 0)),
    smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const open = smooth((progress - 0.35) / 0.38),
    turned = progress > 0.26;
  let seed = 74115 + Math.floor(elapsed * 12);
  function r() {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const rect = (x, y, a, b, f) => {
    c.fillStyle = f;
    c.fillRect(x, y, a, b);
  };
  function poly(coords, f) {
    c.beginPath();
    for (let i = 0; i < coords.length; i += 2) c.lineTo(coords[i], coords[i + 1]);
    c.closePath();
    c.fillStyle = f;
    c.fill();
  }
  const grad = (a, b, colors, vert = false) => {
    const g = c.createLinearGradient(vert ? 0 : a, vert ? a : 0, vert ? 0 : b, vert ? b : 0);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  };
  const txt = (text, x, y, font, f) => {
    c.font = font;
    c.textAlign = 'center';
    c.fillStyle = f;
    c.fillText(text, x, y);
  };
  const metal = ['#1d282a', '#4c5959', '#67726a', '#455552', '#263737', '#343e3b', '#59645b', '#364847'];
  rect(0, 0, w, h, '#1d2526');
  c.save();
  c.transform(1, -0.017, 0.025, 1, -6, 2);
  poly([0, 0, 640, 0, 510, 75, 121, 75], grad(0, 75, ['#212b2c', '#677266', '#253735'], true));
  poly([98, -5, 559, -5, 494, 31, 137, 31], '#a9c6ad');
  poly([125, -5, 541, -5, 486, 25, 145, 25], '#dfffe0');
  rect(0, 64, 640, 416, grad(55, 480, ['#687467', '#1b2f2c', '#0d1617'], true));
  for (let i = 0; i < 7; i++) rect(0, 427 + i * 6, 640, 1, '#94a49750');
  // 门楣、层显和两侧不锈钢墙
  rect(95, 49, 450, 383, grad(95, 545, metal));
  rect(128, 110, 383, 311, '#101c1c');
  rect(281, 59, 80, 42, '#627567');
  rect(282, 60, 78, 39, '#0c1313');
  c.save();
  c.shadowColor = '#fe381e';
  c.shadowBlur = 7;
  txt(turned ? s.floor : '6', 331, 91, 'bold 34px Consolas', '#ff6544');
  txt(progress > 0 && !turned ? '▲' : '•', 303, 87, 'bold 14px Tahoma', '#ff482c');
  c.restore();
  for (const side of [0, 1]) {
    c.save();
    if (side) {
      c.translate(640, 0);
      c.scale(-1, 1);
    }
    poly([-10, -5, 107, 48, 115, 423, -10, 515], grad(-6, 110, side ? metal : metal.slice().reverse()));
    for (let i = 0; i < 4; i++)
      poly(
        [
          15 + i * 25,
          3 + i * 10,
          16 + i * 25,
          3 + i * 10,
          21 + i * 25,
          485 - i * 17,
          20 + i * 25,
          485 - i * 17,
        ],
        '#172d3040',
      );
    poly([0, 327, 109, 318, 109, 324, 0, 339], '#122524');
    poly([0, 321, 109, 314, 109, 318, 0, 328], '#7f9285');
    c.restore();
  }
  c.save();
  c.transform(0.7, 0.21, 0, 1, 11, 89);
  rect(0, 0, 109, 134, '#354440');
  rect(1, 1, 104, 129, '#9fa691');
  rect(7, 7, 92, 18, '#793b34');
  txt('乘 梯 须 知', 53, 20, 'bold 12px SimSun', '#e4d7ba');
  for (let i = 0; i < 12; i++) rect(9, 32 + i * 7, 80 - r() * 15, 2, '#41473f99');
  c.restore();
  c.save();
  c.transform(0.8, -0.2, 0, 1, 555, 155);
  rect(0, 0, 70, 151, '#182926');
  rect(2, 2, 66, 147, grad(0, 70, metal));
  rect(12, 11, 46, 19, '#0e1c1a');
  txt('800 kg', 35, 24, '10px Tahoma', '#cbd0b9');
  for (let i = 0; i < 8; i++) {
    const x = 22 + 26 * (i % 2),
      y = 49 + 26 * Math.floor(i / 2);
    c.beginPath();
    c.arc(x, y, 9, 0, Math.PI * 2);
    c.fillStyle = '#1e2926';
    c.fill();
    c.strokeStyle = i === 1 && !turned ? '#eb6329' : '#91a18c';
    c.stroke();
    txt([5, 6, 3, 4, 1, 2, '◀', '▶'][i], x, y + 4, 'bold 11px Arial', '#bec9ac');
  }
  c.restore();
  c.save();
  c.beginPath();
  c.rect(138, 116, 363, 298);
  c.clip();
  rect(138, 116, 363, 298, grad(116, 416, ['#23332b', '#87907a', '#515c50', '#26332e'], true));
  rect(138, 263, 363, 79, '#213a2d');
  rect(138, 265, 363, 3, '#707e62');
  poly([138, 340, 501, 340, 501, 421, 138, 421], grad(340, 421, ['#1b2924', '#687064'], true));
  for (let i = -5; i < 6; i++)
    poly([320 + i * 40, 343, 321 + i * 40, 343, 322 + i * 75, 416, 320 + i * 75, 416], '#182724');
  for (let i = 0; i < 4; i++) rect(138, 348 + i * i * 7, 363, 1, '#142421');
  rect(244, 130, 155, 214, '#0b1211');
  rect(251, 137, 141, 205, '#2f2620');
  rect(261, 149, 117, 183, '#130f0c');
  rect(263, 152, 113, 178, grad(152, 330, ['#44332a', '#221b1a', '#100f0d'], true));
  rect(276, 178, 86, 35, '#817a57');
  rect(278, 180, 82, 31, '#131915');
  txt(s.plate || '309', 318, 204, 'bold 26px Georgia', '#e2dcb4');
  rect(363, 249, 6, 26, '#837659');
  rect(349, 253, 22, 4, '#b8ac85');
  rect(403, 228, 11, 13, '#b2b69e');
  for (const i of [-1, 1]) {
    const x = 319 + (i < 0 ? -185 : 0) + open * i * 183;
    rect(x, 114, 185, 304, grad(x, x + 185, i < 0 ? metal.slice().reverse() : metal));
    rect(x, 114, 185, 304, grad(114, 418, ['#bcd3b079', '#bcc8b522', '#15232029', '#0b1b17aa'], true));
    for (let j = 0; j < 150; j++) rect(x + r() * 184, 115, 0.45, 298, '#cfd3bb12');
    rect(x, 115, 3, 303, '#1e2b29');
    rect(x + 3, 115, 1, 303, '#98a898aa');
    rect(x + 183, 115, 2, 303, '#101d19');
  }
  c.restore();
  for (let i = 0; i < 4; i++) rect(127, 415 + i * 3, 390, 2, i % 2 ? '#2b3931' : '#7e8879');
  c.restore();
  const g = c.createRadialGradient(320, 204, 90, 320, 220, 380);
  g.addColorStop(0, '#07191500');
  g.addColorStop(0.75, '#03141533');
  g.addColorStop(1, '#051112da');
  rect(0, 0, w, h, g);
  rect(0, 0, w, h, '#14413b24');
  if (progress > 0.56 && progress < 0.592) rect(0, 0, w, h, '#06141482');
  // 摄像机雪花在暂停、回放时保持逐帧一致
  const pixels = c.getImageData(0, 0, w, h),
    px = pixels.data;
  for (let i = 0; i < px.length; i += 4) {
    const n = (r() + r() - 1) * 24 - (((i / 2560) | 0) % 3 === 1 ? 9 : 0);
    px[i] += n;
    px[i + 1] += n;
    px[i + 2] += n;
  }
  c.putImageData(pixels, 0, 0);
  const time = (s.stamp || '').replace(/(\d\d):(\d\d):(\d\d)$/, (_, a, b, d) => {
    const t = Number(a) * 3600 + Number(b) * 60 + Number(d) + Math.floor(elapsed);
    return [(t / 3600) % 24, (t / 60) % 60, t % 60].map((x) => String(x | 0).padStart(2, '0')).join(':');
  });
  c.shadowColor = '#000';
  c.shadowOffsetX = 2;
  c.shadowOffsetY = 2;
  c.shadowBlur = 2;
  txt(time, 172, 43, 'bold 23px Consolas', '#e6f0e8');
  txt('CAM 02', 79, 452, 'bold 22px Consolas', '#e6f0e8');
  if (elapsed % 1 < 0.7 && progress > 0) txt('● REC', 573, 452, 'bold 19px Consolas', '#eef5ed');
};
