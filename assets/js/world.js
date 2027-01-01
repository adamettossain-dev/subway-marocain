// Three.js scene, street geometry and animated scenery.
'use strict';

// Renderer and procedural art
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(60, 1, .1, 165);
const renderer = new T.WebGLRenderer({
  canvas: $('view'),
  antialias: true,
  alpha: true,
  powerPreference: 'high-performance'
});
scene.fog = new T.FogExp2(0xffc181, .018);
const ambient = new T.HemisphereLight(0xfff2dc, 0xffc6bf, 1.85);
scene.add(ambient);
const sun = new T.DirectionalLight(0xffebc0, 2.05);
sun.position.set(-6, 9, 4);
scene.add(sun);
const rim = new T.DirectionalLight(0xffda88, 1.55);
rim.position.set(3, 3, -6);
scene.add(rim);
const cube = new T.BoxGeometry(),
  ball = new T.SphereGeometry(.5, 12, 8),
  cyl = new T.CylinderGeometry(.5, .5, 1, 16),
  cone = new T.CylinderGeometry(.37, .5, 1, 16),
  materials = {};

function group(p, x = 0, y = 0, z = 0) {
  let o = new T.Group();
  o.position.set(x, y, z);
  p.add(o);
  return o
}

function mesh(p, geo, c, x, y, z, w, h, d, flat = false) {
  const k = c + ':' + flat,
    m = c.isMaterial ? c : materials[k] ??= flat ? new T.MeshBasicMaterial({
      color: c
    }) : new T.MeshLambertMaterial({
      color: c
    });
  const o = new T.Mesh(geo, m);
  o.position.set(x, y, z);
  o.scale.set(w, h, d);
  p.add(o);
  return o
}
const box = (p, ...a) => mesh(p, cube, ...a),
  oval = (p, ...a) => mesh(p, ball, ...a),
  tube = (p, ...a) => mesh(p, cyl, ...a);
const red = 0xd02226,
  blue = 0x1343ac,
  teal = 0x008988,
  ink = 0x242034,
  dark = 0x492232,
  gold = 0xffb31b,
  ivory = 0xffedc0,
  skin = 0xba6036;

function texture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const m = new T.CanvasTexture(c);
  m.colorSpace = T.SRGBColorSpace;
  m.anisotropy = 4;
  return m
}

function label(p, str, bg, fg, x, y, z, w, h) {
  const map = texture(256, 64, g => {
    g.fillStyle = bg;
    g.fillRect(0, 0, 256, 64);
    g.fillStyle = fg;
    g.font = '900 49px Arial';
    g.textAlign = 'center';
    g.fillText(str, 128, 50, 234)
  });
  return mesh(p, new T.PlaneGeometry(), new T.MeshBasicMaterial({
    map
  }), x, y, z, w, h, 1)
}

function sky() {
  const c = $('sky'),
    w = c.width = innerWidth,
    h = c.height = innerHeight,
    g = c.getContext('2d');
  let grad = g.createLinearGradient(0, 0, 0, .46 * h);
  ['#50baca', '#95d7cf', '#ffe5a2', '#ffb466'].forEach((v, i) => grad.addColorStop(i / 3, v));
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);
  let x = w * .5,
    y = h * .357,
    r = h * .07;
  grad = g.createRadialGradient(x, y, r * .83, x, y, r * 3.6);
  grad.addColorStop(0, '#fffad4');
  grad.addColorStop(.1, '#ffe895');
  grad.addColorStop(1, '#ffcb4c00');
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2; i++) {
    g.fillStyle = i ? '#eb9966' : '#f9b575';
    g.beginPath();
    g.moveTo(0, h);
    for (let j = 0; j <= w + 30; j += 28) g.lineTo(j, h * (.385 + i * .045 + .023 * Math.sin(j * .042) +
      Math.random() * .03));
    g.lineTo(w, h);
    g.fill()
  }
}
const paving = texture(1024, 1024, (g, w, h) => {
  g.fillStyle = '#ac6651';
  g.fillRect(0, 0, w, h);
  for (let y = 0; y < 18; y++)
    for (let x = -1; x < 12; x++) {
      let a = x * w / 12 + (y % 2) * w / 24,
        b = y * h / 18;
      g.fillStyle = 'hsl(' + (23 + Math.random() * 5) + ' 62% ' + (66 + Math.random() * 7) + '%)';
      g.fillRect(a + 1, b + 1, w / 12 - 2, h / 18 - 2);
      g.fillStyle = '#fff4be70';
      g.fillRect(a + 1, b + 1, w / 12 - 2, 2)
    }
  for (let x of [27, 341, 683, 997]) {
    let wide = x === 27 || x === 997;
    g.save();
    g.translate(x, 0);
    g.scale(wide ? 1 : .48, 1);
    g.fillStyle = '#824835';
    g.fillRect(-27, 0, 54, h);
    g.fillStyle = '#ffe5a1';
    g.fillRect(-24, 0, 48, h);
    g.fillStyle = wide ? '#197577' : '#bf7946';
    g.fillRect(-20, 0, 40, h);
    for (let i = 0; i < 32; i++) {
      g.save();
      g.translate(0, 16 + 32 * i);
      g.fillStyle = wide ? '#fff1c8' : '#ffe8aa';
      g.fillRect(-10, -10, 20, 20);
      g.rotate(pi / 4);
      g.fillRect(-10, -10, 20, 20);
      g.fillStyle = i % 2 ? '#cd5526' : '#ffa51b';
      g.fillRect(-6, -6, 12, 12);
      g.restore()
    }
    g.restore()
  }
  for (let i = 0; i < 42000; i++) {
    g.fillStyle = Math.random() < .5 ? '#501a1712' : '#ffedc21c';
    g.fillRect(Math.random() * w, Math.random() * h, 2, 2)
  }
});
paving.wrapT = T.RepeatWrapping;
paving.repeat.y = 15;
const streetMat = new T.MeshBasicMaterial({
  map: paving
});
mesh(scene, new T.PlaneGeometry(), streetMat, 0, 0, -49, 9, 135, 1).rotation.x = -pi / 2;
box(scene, 0xb96342, 0, -.18, -48, 52, .31, 140);
const shadowMap = texture(64, 64, g => {
  const a = g.createRadialGradient(32, 32, 2, 32, 32, 32);
  a.addColorStop(0, '#431331bf');
  a.addColorStop(1, '#50192400');
  g.fillStyle = a;
  g.fillRect(0, 0, 64, 64)
});
const shadowMat = new T.MeshBasicMaterial({
  map: shadowMap,
  transparent: true,
  depthWrite: false
});

function shadow(p, w, d, y = .018) {
  let o = mesh(p, new T.PlaneGeometry(), shadowMat, 0, y, 0, w, d, 1);
  o.rotation.x = -pi / 2;
  return o
}
// Static street details share geometry and instance buffers.
const blocks = [],
  fruit = new T.SphereGeometry(.5, 6, 4),
  arch = new T.CylinderGeometry(.5, .5, 1, 9).rotateZ(pi / 2);

function street(index) {
  const b = group(scene),
    parts = new Map(),
    m = new T.Matrix4(),
    rot = new T.Euler(),
    scale = new T.Vector3();

  function add(x, y, z, w, h, d, c, rz = 0, rx = 0, geo = cube) {
    m.makeRotationFromEuler(rot.set(rx, 0, rz)).scale(scale.set(w, h, d)).setPosition(x, y, z);
    if (geo === ball) geo = fruit;
    if (!parts.has(geo)) parts.set(geo, []);
    parts.get(geo).push([m.clone(), new T.Color(c)])
  }
  for (const s of [-1, 1]) {
    add(s * 6, .07, -10, 3, .18, 24, 0xd18b61);
    for (let i = 0; i < 24; i++) add(s * 4.64, .14, 1.5 - i, .29, .28, .98, i % 2 ? 0xefbe85 : 0xeba16d);
    for (let j = 0; j < 4; j++) {
      let z = -1 - j * 6,
        h = 5.8 + Math.random() * 4,
        paint = [0xe5905c, 0xefb477, 0xcb6040, 0xe47c4d, 0xffc68d][Math.floor(Math.random() * 5)];
      let accent = [0x00676f, 0x1d516a, 0x8b2533, 0x126858][(index + j + (s + 1)) % 4];
      const wall = (x, y, d, w, a, l, c, rz = 0, rx = 0, geo) => add(s * x, y, z + d, w, a, l, c, rz * s,
        rx, geo);
      wall(9.2, h / 2, 0, 5.6, h, 6, paint);
      wall(6.31, h - .25, 0, .28, .24, 6, ivory);
      for (let k = -2.6; k < 3; k += .86) wall(6.55, h + .2, k, .52, .47, .55, paint);
      for (let y = 4.35; y < h - 1; y += 2.45)
        for (let a of [-1.52, 1.52]) {
          for (let i = 0; i < 2; i++) {
            let c = i ? accent : ivory,
              u = i ? 1.08 : 1.38;
            wall(6.36 - i * .04, y + .39, a, .18, u, u, c, 0, 0, arch);
            wall(6.36 - i * .04, y - .16, a, .18, 1.15, u, c)
          }
          if (!(j === 1 && a === -1.52 && y === 4.35))
            for (let i = -1; i <= 1; i++) wall(6.19, y, a + i * .26, .09, 1.23, .055, 0x322336);
          wall(6.17, y - .76, a, .52, .16, 1.64, ivory);
        }
      wall(6.38, 1.39, 0, .2, 2.72, 4.18, 0x622b31);
      for (let k = 0; k < 10; k++) {
        let c = k % 2 ? ivory : accent;
        wall(5.53, 3, -2.475 + k * .55, 2.3, .13, .55, c, .28);
        wall(4.45, 2.55, -2.475 + k * .55, .12, .35, .55, c)
      }
      for (let a of [-2.65, 2.65]) wall(4.78, 1.44, a, .105, 2.65, .105, 0x73351e);
      wall(5.52, .56, 0, 1, .85, 4.2, 0x874027);
      for (let i = 0; i < 3; i++) {
        wall(5.47, .96, -1.36 + i * 1.36, 1.18, .23, 1.32, 0xbe7240);
        for (let k = 0; k < 7; k++) wall(5.26 + Math.random() * .42, 1.14 + Math.random() * .14, -1.86 +
          i * 1.36 + k * .17, .33, .32, .32, [0xff7900, 0x7aaf22, 0xeb3220][i], 0, 0, ball)
      }
      wall(4.84, 3.41, 2.65, .3, .55, .3, 0xffce54, 0, 0, cyl);
      for (let y of [3.1, 3.73]) wall(4.84, y, 2.65, .4, .11, .4, dark, 0, 0, cyl);
      if (j === 2 && index % 2 === 0) {
        wall(8.8, 7, 0, 2.6, 14, 2.6, 0xd98548);
        for (let y of [11.1, 13, 13.5]) wall(8.8, y, 0, 2.74, .24, 2.74, ivory);
        for (let a = -1; a <= 1; a++) wall(8.8 + a * .66, 12, 1.33, .33, 1, .08, accent);
        wall(8.8, 14.74, 0, 1.46, 1.52, 1.46, paint);
        wall(8.8, 15.51, 0, 1.65, 1.45, 1.65, 0x00796a, 0, 0, ball);
        wall(8.8, 16.44, 0, .18, 1.05, .18, gold)
      }
    }
    // Date palms
    for (let z of [-4, -16]) {
      let h = 5.35 + Math.random();
      add(s * 5.1, h / 2, z, .33, h, .34, 0x814329, 0, 0, cyl);
      for (let a = 0; a < 9; a++) {
        const angle = a * tau / 9,
          dx = Math.cos(angle),
          dz = Math.sin(angle),
          rise = 1.4 + Math.cos(a * 4) * .62;
        for (let k = 0; k < 5; k++) {
          const t = (k + .5) / 5;
          add(s * 5.1 + dx * t * 2.73, h + rise * t * 2 - 2.7 * t * t, z + dz * t * 2.73, .76 - .36 * t,
            .28, .76 - .36 * t, [0x286839, 0x488128, 0x135237][a % 3], dx * (rise - 2.7 * t) * .52, -
            dz * (rise - 2.7 * t) * .52)
        }
      }
    }
  }
  // Keep bunting above the follow camera during rooftop runs.
  const flags = group(b);
  const staticCount = parts.get(cube).length;
  for (let k = -9; k <= 9; k++) {
    const x = k * .55,
      y = 5.26 + .048 * x * x;
    add(x, y, -11, .61, .03, .03, 0x634432, x * .091);
    const col = [0x00998c, ivory, red, gold][(k + 9) % 4];
    add(x, y - .24, -11, .47, .42, .04, col, x * .09);
    add(x, y - .48, -11, .32, .32, .035, col, .785)
  }
  const flagList = parts.get(cube).splice(staticCount);
  const festoon = new T.InstancedMesh(cube, new T.MeshLambertMaterial(), flagList.length);
  flagList.forEach(([m, c], i) => {
    festoon.setMatrixAt(i, m);
    festoon.setColorAt(i, c)
  });
  flags.add(festoon);
  b.flags = flags;
  b.festoon = festoon;
  b.flagList = flagList;
  for (let [geo, list] of parts) {
    const batch = new T.InstancedMesh(geo, new T.MeshLambertMaterial(), list.length);
    list.forEach(([mat, c], i) => {
      batch.setMatrixAt(i, mat);
      batch.setColorAt(i, c)
    });
    b.add(batch)
  }
  return b
}
const halo = texture(64, 64, g => {
  const glow = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  glow.addColorStop(0, '#fffddd');
  glow.addColorStop(.22, '#ffd771ad');
  glow.addColorStop(1, '#ff8f1400');
  g.fillStyle = glow;
  g.fillRect(0, 0, 64, 64)
});
const glowMat = new T.SpriteMaterial({
  map: halo,
  blending: T.AdditiveBlending,
  transparent: true,
  depthWrite: false
});
const pole = new T.Matrix4(),
  cloth = new T.Matrix4();

function streetLife(b, index) {
  const balcony = group(b);
  b.people = [];
  b.lights = [];
  const motes = new T.BufferGeometry(),
    xyz = [];
  for (let i = 0; i < 40; i++) xyz.push((i % 8 < 4 ? 1 : -1) * (4.24 + Math.random() * .84), 3.05 + Math
    .random() * .84, 1.63 - (i % 4) * 6 + Math.random() * .58 - .29);
  motes.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
  b.motes = new T.Points(motes, new T.PointsMaterial({
    size: .072,
    color: 0xffea85,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false
  }));
  b.add(b.motes);
  for (const side of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const z = -1 - j * 6;
      const light = new T.Sprite(glowMat);
      light.position.set(side * 4.68, 3.42, z + 2.74);
      b.add(light);
      b.lights.push(light);
      const a = j % 2 ? 1.52 : -1.52;
      const fabric = [0x006e8d, 0xc53132, 0x77428b, 0xf18d22][(index + j + (side + 1)) % 4];
      const perch = group(balcony, side * 5.59, 3.76, z + a);
      if (j !== 1) {
        box(perch, 0x712f21, 0, -.058, 0, 1.34, .136, 1.98);
        for (let k = -4; k <= 4; k++) {
          for (const d of [-1, 1]) box(perch, 0x823c22, -side * .61, .315, k * .182, .06, .649, .062)
            .rotation.x = d * .35
        }
        for (let y of [.09, .61]) box(perch, 0x562522, -side * .61, y, 0, .127, .105, 1.947);
        for (let end of [-1, 1]) box(perch, 0x70321b, 0, .61, end * .907, 1.25, .116, .11);
        if (j === 2) {
          box(perch, dark, 0, 1.33, 0, .039, .039, 2.25);
          for (let i = -1; i <= 1; i++) box(perch, [ivory, fabric, teal][i + 1], 0, .97, i * .7, .07,
            .704, .605).rotation.x = .07 * i;
          continue
        }
      }
      const person = group(b, side * (j === 1 ? 6.26 : 5.35), j === 1 ? 3.41 : 3.91, z + a);
      person.rotation.y = -side * 1.03;
      mesh(person, cone, fabric, 0, .479, 0, .629, 1.02, .5);
      oval(person, skin, 0, 1.171, .08, .602, .654, .584);
      oval(person, j % 2 ? dark : ivory, 0, 1.359, .01, .655, .467, .602);
      if (j % 2) mesh(person, cone, red, 0, 1.575, .035, .509, .328, .504);
      else oval(person, ivory, 0, .951, .04, .686, .206, .582);
      for (let s of [-1, 1]) oval(person, ink, .119 * s, 1.193, .346, .069, .083, .056);
      oval(person, fabric, -.323, .693, .194, .253, .627, .253).rotation.x = -.95;
      bake(person);
      const wave = group(person, .338, .789, .03);
      oval(wave, fabric, 0, .202, 0, .232, .56, .236);
      oval(wave, skin, 0, .52, 0, .197, .238, .194);
      wave.rotation.x = .33;
      b.people.push({
        person,
        wave,
        side,
        seed: index * 3 + j + side,
        watch: j === 1
      })
    }
  }
  bake(balcony);
  const cat = b.cat = group(b);
  const fur = index % 2 ? 0xe78326 : 0x4b3846;
  oval(cat, fur, 0, .34, 0, .794, .366, .313);
  oval(cat, fur, .378, .531, 0, .434, .41, .406);
  for (let s of [-1, 1]) {
    mesh(cat, cone, fur, .37, .716, s * .12, .123, .202, .128);
    oval(cat, ivory, .514, .576, s * .127, .069, .076, .076)
  }
  bake(cat);
  cat.tail = oval(cat, fur, -.453, .547, 0, .105, .626, .104);
  cat.paws = [-1, 1].map(s => oval(cat, fur, s * .243, .173, 0, .141, .376, .222));
  cat.side = index % 2 ? 1 : -1;
}

function lively(b) {
  const near = b.position.z > -32;
  b.motes.visible = near;
  b.motes.position.y = .15 * Math.sin(time * 2.14);
  b.motes.position.x = .075 * Math.sin(time * 3);
  b.motes.material.opacity = .69 + .29 * Math.sin(time * 6.23);
  for (const {
      person,
      wave,
      side,
      seed,
      watch
    }
    of b.people) {
    person.visible = near;
    if (!near) continue;
    const z = b.position.z + person.position.z;
    person.rotation.y = -side * (1.16 + .51 * Math.tanh(z / 5));
    person.rotation.x = .133 + .07 * Math.sin(time * 2 + seed);
    wave.rotation.z = watch ? -2.69 : -.63 + .59 * Math.sin(time * 5 + seed)
  }
  for (const light of b.lights) {
    const r = 1.46 + nightMix * .93 + .18 * Math.sin(5 * time + light.position.z);
    light.scale.set(r, r, 1);
    light.visible = near
  }
  const cat = b.cat,
    step = time * 14 + cat.side;
  cat.visible = near;
  cat.position.set(cat.side * (4.389 + .57 * Math.sin(time * 2.25)), .131 + .063 * Math.abs(Math.cos(
    step)), -9 + Math.sin(time * 1.65) * 3.65);
  cat.rotation.y = -Math.atan2(6.02 * Math.cos(time * 1.65), cat.side * 1.28 * Math.cos(time * 2.25));
  cat.tail.rotation.z = .64 + .38 * Math.sin(time * 4);
  cat.paws[0].rotation.z = .73 * Math.sin(step);
  cat.paws[1].rotation.z = -cat.paws[0].rotation.z;
  if (near) {
    for (let i = 0; i < b.flagList.length; i++) {
      if (i % 3 === 0) continue;
      const m = b.flagList[i][0],
        wave = .49 * Math.sin(time * 4.4 + Math.floor(i / 3) * .71);
      pole.makeRotationX(wave);
      cloth.multiplyMatrices(pole, m);
      const a = m.elements,
        drop = i % 3 === 1 ? .24 : .48;
      cloth.setPosition(a[12], a[13] + drop * (1 - Math.cos(wave)), a[14] - drop * Math.sin(wave));
      b.festoon.setMatrixAt(i, cloth)
    }
    b.festoon.instanceMatrix.needsUpdate = true
  }
}
