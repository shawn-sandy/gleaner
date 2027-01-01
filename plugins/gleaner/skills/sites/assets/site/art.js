const $ = (s) => document.querySelector(s),
  paths = {
    search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
    folder: 'M2 6q0-2 2-2h5l2 3h9q2 0 2 2v9q0 2-2 2H4q-2 0-2-2Z',
    type: 'M12 2 2 7l10 5 10-5ZM2 12l10 5 10-5M2 17l10 5 10-5',
    star: 'M12 2l3.1 6.5 7.1 1-5.1 5 1.2 7L12 18l-6.3 3.5 1.2-7-5.1-5 7.1-1Z',
    sort: 'M3 6h18M3 12h13M3 18h8',
    grid: 'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
    list: 'M3 5h2M3 12h2M3 19h2M9 5h12M9 12h12M9 19h12',
    Video: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M10 8l6 4-6 4Z',
    Article: 'M5 2h10l4 4v16H5ZM9 10h6M9 14h6M9 18h4',
    Guide: 'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5Q16 3 12 6v15',
    Chat: 'M21 11a9 9 0 0 1-13 8l-6 2 2-6a9 9 0 1 1 17-4Z',
  };
const icon = (k) =>
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
  (paths[k] || paths.Article) +
  '"/></svg>';
document
  .querySelectorAll('[data-i]')
  .forEach((e) => (e.innerHTML = icon(e.dataset.i)));
function paint(canvas, n) {
  const ctx = canvas.getContext('2d'),
    j = n % 9,
    [bg, ink, accent] = [
      ['#d4e7bf', '#195739', '#f6f5cb'],
      ['#b7cff9', '#214cbc', '#edf5ff'],
      ['#ffd4b1', '#d94d20', '#822a15'],
      ['#d9d0fc', '#5948af', '#f9edff'],
      ['#bce5de', '#16675d', '#fcf2c4'],
      ['#ffe49a', '#ad5818', '#fffae2'],
      ['#f5c4d0', '#922f53', '#fff1cf'],
      ['#c6dee8', '#21566f', '#f5f1d6'],
      ['#dfebaa', '#466212', '#fff5b3'],
    ][j];
  canvas.width = 900;
  canvas.height = 334;
  ctx.scale(2, 2);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 450, 167);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.35;
  function shape(x, y, r, c) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    ctx.fill();
  }
  function poly(a, c) {
    ctx.fillStyle = c;
    ctx.beginPath();
    a.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.fill();
  }
  if (Math.floor(n / 9) % 2) {
    ctx.translate(450, 0);
    ctx.scale(-1, 1);
  }
  if (j % 3 === 0) {
    shape(310, 54, 35, accent);
    for (let i = 0; i < 50; i++) {
      ctx.beginPath();
      ctx.moveTo(-15, 55 + i * 3);
      ctx.bezierCurveTo(
        110,
        168 + i * 1.5,
        140,
        -90 + i * 5,
        270,
        68 + i * 2.7,
      );
      ctx.bezierCurveTo(345, 159 + i, 430, 66 + i * 2, 490, 40 + i * 3);
      ctx.stroke();
    }
  } else if (j === 1 || j === 7) {
    for (let i = 0; i < 8; i++) {
      let x = 30 + i * 56,
        y = 151 - i * 24;
      poly(
        [
          [x, y],
          [x + 56, y - 28],
          [x + 112, y],
          [x + 56, y + 28],
        ],
        accent,
      );
      poly(
        [
          [x, y],
          [x + 56, y + 28],
          [x + 56, 200],
          [x, 200],
        ],
        ink,
      );
      for (let k = 0; k < 12; k++) {
        ctx.fillStyle = ink;
        ctx.fillRect(x + 56 + k * 5, y + 28 - k * 2.5, 1.6, 195);
      }
    }
  } else if (j === 2 || j === 5) {
    for (let i = 0; i < 29; i++) {
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(214 + i * 0.9, 105, 153 - i * 4.8, 0, 7);
      ctx.stroke();
    }
    shape(240, 105, 17, accent);
  } else {
    for (let i = -15; i < 35; i++) {
      ctx.beginPath();
      ctx.moveTo(225 + i * 6, 40);
      ctx.lineTo(225 + i * 39, 170);
      ctx.stroke();
    }
    for (let i = 0; i < 19; i++) {
      ctx.fillStyle = ink;
      ctx.fillRect(0, 40 + i * i * 0.4, 450, 1.4);
    }
    shape(224, 72, 60, accent);
    ctx.save();
    ctx.clip();
    for (let i = 0; i < 25; i++) {
      ctx.fillStyle = ink;
      ctx.fillRect(160, 12 + i * 5, 130, 1 + i * 0.13);
    }
    ctx.restore();
  }
  let pix = ctx.getImageData(0, 0, 900, 334),
    a = pix.data;
  for (let i = 0; i < a.length; i += 4) {
    let z = Math.random() * 19 - 9;
    for (let k = 0; k < 3; k++) a[i + k] += z;
  }
  ctx.putImageData(pix, 0, 0);
}
