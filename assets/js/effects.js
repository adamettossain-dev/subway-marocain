// Canvas overlays and particle effects.
'use strict';

// Draw the overlays independently of the 3D renderer's adaptive resolution.
const effects = $('effects'),
  ctx = effects.getContext('2d'),
  confetti = [],
  popups = [];
const rays = Array.from({
  length: 46
}, (_, i) => ({
  side: i % 2 ? 1 : -1,
  dy: Math.random() - .47,
  seed: Math.random(),
  speed: 1.5 + Math.random() * 1.8,
  width: .6 + Math.random() * 2.4
}));

function sizeEffects() {
  const ratio = Math.min(1.6, devicePixelRatio);
  effects.width = innerWidth * ratio;
  effects.height = innerHeight * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
}

function celebrate() {
  const colors = ['#ffc629', '#ff7f25', '#3ce0cb', '#ff4f7f', '#fff2ba'];
  for (let i = 0; i < 145; i++) {
    const s = i % 2 ? 1 : -1;
    confetti.push({
      x: .5 + s * .5,
      y: .48 + Math.random() * .37,
      vx: -s * (.12 + Math.random() * .47),
      vy: -.61 - Math.random() * 1.01,
      spin: Math.random() * 6,
      angle: Math.random() * 6,
      delay: Math.random() * .52,
      color: colors[i % colors.length]
    })
  }
}

function paintEffects(dt) {
  const w = innerWidth,
    h = innerHeight;
  ctx.clearRect(0, 0, w, h);
  if (mode === 'run') {
    const rush = skating ? 1 : smoothstep(speed, 18, 27);
    if (rush > 0) {
      ctx.fillStyle = '#fff';
      for (const r of rays) {
        const t = (r.seed + time * r.speed) % 1,
          start = .30 + .205 * t,
          end = start + .043 + .072 * t;
        const sx = w * (.5 + r.side * start),
          sy = h * (.415 + r.dy * start * 2);
        const ex = w * (.5 + r.side * end),
          ey = h * (.415 + r.dy * end * 2);
        ctx.globalAlpha = rush * Math.sin(t * pi) * .33;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(ex, ey - r.width);
        ctx.lineTo(ex, ey + r.width);
        ctx.fill()
      }
      ctx.globalAlpha = 1
    }
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    const size = clamp(Math.min(h * .04, w * .053), 19, 35);
    for (let i = popups.length - 1; i >= 0; i--) {
      const p = popups[i],
        u = (p.life += dt) / .62;
      if (u >= 1) {
        popups.splice(i, 1);
        continue
      }
      const px = clamp(w * (1 + p.at.x) / 2 + p.side * size * (2.5 + u), size * 1.45, w - size * 1.45);
      const py = h * (1 - p.at.y) / 2 - size * (.5 + 3.5 * u);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(.09 * p.side);
      ctx.globalAlpha = 1 - smoothstep(u, .55, 1);
      ctx.font = 'normal ' + size * (1 + .19 * Math.sin(Math.min(1, u * 3) * pi)) + 'px Racing,Arial';
      ctx.strokeStyle = '#4b1d2b';
      ctx.lineWidth = 5;
      ctx.fillStyle = '#fff5b1';
      ctx.strokeText('+' + p.value, 0, 0);
      ctx.fillText('+' + p.value, 0, 0);
      if (p.multiplier > 1) {
        const label = 'x' + p.multiplier + '!';
        ctx.fillStyle = '#ffbf24';
        ctx.strokeText(label, 0, size);
        ctx.fillText(label, 0, size)
      }
      ctx.restore()
    }
  }
  if (mode === 'over')
    for (let i = confetti.length - 1; i >= 0; i--) {
      const p = confetti[i];
      if ((p.delay -= dt) > 0) continue;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 1.51 * dt;
      p.angle += (5 + p.spin) * dt;
      if (p.y > 1.1) {
        confetti.splice(i, 1);
        continue
      }
      ctx.save();
      ctx.translate(p.x * w, p.y * h);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      ctx.fillRect(-4, -2, 9, 2 + 3 * Math.sin(p.angle) ** 2);
      ctx.restore()
    }
}
