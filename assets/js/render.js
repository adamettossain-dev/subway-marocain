// Opening sequence, camera, lighting and rendering.
'use strict';

// Opening stage. The lamp follows the reaching wrist until it drops into the satchel.
let openingClock = 0,
  spotted = false;
const runUpLength = 4.63 * (2.2 - 1.12) ** 2;
const booth = group(scene),
  lamp = group(scene),
  satchel = group(scene);
const brass = new T.MeshStandardMaterial({
  color: 0xffad21,
  metalness: .48,
  emissive: 0x8b3900,
  roughness: .27
});
const clay = 0x8d381d;
box(booth, clay, -3.74, .55, 0, 1.56, 1.12, 4.42);
box(booth, 0xa42335, -3.69, 1.11, 0, 1.66, .09, 4.56);
for (let k = -6; k <= 6; k++) {
  box(booth, k % 2 ? teal : red, -3.9, 3.23, k * .35, 2.31, .14, .35).rotation.z = -.17;
  box(booth, k % 2 ? ivory : gold, -2.79, 2.94, k * .35, .1, .25, .35);
  box(booth, gold, -2.935, .74, k * .35, .034, .194, .194).rotation.x = pi / 4
}
for (const sign of [-1, 1]) {
  tube(booth, clay, -3.34, 1.98, sign * 2.11, .108, 2.85, .108);
  for (const j of [0, 1, 2]) {
    const z = sign * (.93 + j * .448),
      c = [0xffab15, 0xbe2710, 0x80a035, 0xff6821][j + (sign > 0 ? 1 : 0)];
    mesh(booth, cone, clay, -3.274, 1.271, z, .533, .246, .513).rotation.z = pi;
    tube(booth, brass, -3.274, 1.38, z, .55, .065, .55);
    mesh(booth, new T.ConeGeometry(.256, .45, 16), c, -3.274, 1.624, z, 1, 1, 1);
    tube(booth, brass, -4.02, 1.51, z, .395, .74, .395);
    oval(booth, brass, -4.02, 1.91, z, .454, .227, .454);
    tube(booth, brass, -4.02, 2.056, z, .085, .146, .085)
  }
}
for (let i = -2; i <= 2; i++) {
  const z = i * .76;
  tube(booth, brass, -4.28, 2.54, z, .73, .075, .73).rotation.z = pi / 2;
  tube(booth, clay, -4.227, 2.54, z, .49, .027, .49).rotation.z = pi / 2;
  box(booth, brass, -4.198, 2.54, z, .046, .27, .27).rotation.x = .775
}
bake(booth);
oval(lamp, brass, 0, 0, 0, .35, .272, .532);
tube(lamp, brass, 0, -.128, 0, .275, .052, .275);
oval(lamp, brass, 0, .125, 0, .342, .097, .374);
oval(lamp, gold, 0, .203, 0, .102, .13, .106);
mesh(lamp, cone, brass, 0, .065, -.32, .127, .382, .173).rotation.x = -1.09;
mesh(lamp, new T.TorusGeometry(.13, .025, 8, 24), brass, 0, .032, .283, 1, 1, 1).rotation.y = pi / 2;
const shine = new T.Sprite(glowMat.clone());
lamp.add(shine);
shine.scale.set(1.36, 1.36, 1);
const bagBody = mesh(satchel, cone, 0x804327, 0, 0, 0, .516, .562, .627);
tube(satchel, dark, 0, .279, 0, .438, .046, .524);
tube(satchel, 0xc77935, 0, .214, 0, .473, .066, .548);
box(satchel, gold, .212, .145, 0, .052, .125, .145).rotation.x = pi / 4;
const strap = mesh(satchel, new T.TorusGeometry(.225, .026, 6, 18), clay, 0, .335, 0, 1, 1.28, 1);
strap.rotation.y = pi / 2;
const pickupPoint = new T.Vector3(-.864, 1.329, .47),
  focus = new T.Vector3(),
  wrist = new T.Vector3();

function openingScene(depth) {
  const t = openingClock,
    reach = smoothstep(t, 0, .34),
    lift = smoothstep(t, .32, .634),
    drop = smoothstep(t, .6, .93);
  const turn = smoothstep(t, .99, 1.63),
    swing = smoothstep(t, .87, 2.2);
  const jump = clamp((t - .87) / .56, 0, 1),
    hop = 4 * jump * (1 - jump);
  const sprint = smoothstep(t, 1.35, 1.76),
    look = smoothstep(t, .69, .96) * (1 - turn);
  const runUp = Math.max(0, t - 1.12);
  const traveled = runUp * runUp * 4.63;
  // The spice cart rolls back to the curb before the track begins scrolling.
  booth.scale.z = .73;
  booth.position.set(2.19 - 2.55 * smoothstep(t, 1.015, 1.51), 0, traveled);
  for (let i = 0; i < blocks.length; i++) blocks[i].position.z = 11 - 24 * i + traveled - runUpLength;
  paving.offset.y = (traveled - runUpLength) / 9;
  for (const o of items) o.position.z = o.openZ + traveled - runUpLength;
  hero.root.position.set(0, .63 * hop, 0);
  hero.root.rotation.y = 1.431 * (1 - turn) + .42 * look;
  shade.position.x = 0;
  const recoil = .94 * Math.sin(pi * clamp((t - .70) / .17, 0, 1)) + .8 * Math.sin(pi * clamp((t -
    1.43) / .16, 0, 1));
  animateRig(hero, t * 13, sprint, hop, 0, .052 * lift - .139 * hop, recoil);
  hero.torso.rotation.x -= .18 * reach * (1 - lift);
  hero.head.rotation.y = .78 * look;
  hero.head.rotation.x += .33 * reach * (1 - turn) - .53 * look;
  const {
    arm,
    elbow
  } = hero.arms[0];
  arm.rotation.x = T.MathUtils.lerp(.23 + 1.34 * reach - .715 * lift - .32 * drop, arm.rotation.x,
    smoothstep(t, .83, 1.03));
  elbow.rotation.x = T.MathUtils.lerp(.24 + 1.34 * lift - .594 * drop, elbow.rotation.x, smoothstep(t,
    .83, 1.03));
  elbow.localToWorld(wrist.set(0, -.37, -.02));
  satchel.position.set(-.27, .728 + .63 * hop, .636);
  satchel.scale.setScalar(1 - smoothstep(t, .95, 1.37));
  lamp.position.copy(pickupPoint).lerp(wrist, smoothstep(t, .27, .415));
  lamp.position.y += .207 * Math.sin(pi * lift);
  lamp.position.z += .21 * smoothstep(t, .27, .41);
  lamp.position.lerp(satchel.position, drop);
  lamp.position.y += .255 * Math.sin(drop * pi);
  lamp.scale.setScalar((1 - smoothstep(drop, .25, .92)) * 1.17);
  lamp.rotation.set(-.37 * lift, pi, 0);
  shine.material.opacity = .81 + .18 * Math.sin(19 * t);
  const seller = merchant.root;
  seller.visible = merchantShade.visible = true;
  seller.position.set(-1.6, 0, 2.8);
  seller.rotation.y = -1.04 + .65 * sprint;
  merchantShade.position.set(-1.6, .024, 2.8);
  waddle(t * 12, sprint, smoothstep(t, .43, .81) * (1 - smoothstep(t, 1.16, 1.62)));
  const portrait = 1 - smoothstep(camera.aspect, .45, 1.25);
  const startX = 3.9 - .36 * portrait,
    startZ = 2.18 + portrait * 6.66;
  camera.position.set(startX * Math.cos(swing * pi / 2), T.MathUtils.lerp(2.25 + .55 * portrait, depth *
      .386, swing),
    T.MathUtils.lerp(startZ, depth, swing) + .48 * Math.sin(pi * swing));
  focus.set((-.66 - .58 * portrait) * (1 - swing), T.MathUtils.lerp(1.36 + .27 * hop, depth * (.386 -
    Math.tan(.132)), swing), 1.39 * (1 - swing));
  camera.lookAt(focus);
  camera.rotateZ(-.026 * Math.sin(pi * swing));
  camera.fov = T.MathUtils.lerp(56 + portrait * 14, 60, swing) + 3 * hop;
}

// Plant the spoon at the animated wrist and swing the bowl out from the face.
function waddle(cycle, run, call) {
  const r = merchant,
    beat = Math.sin(cycle),
    bounce = Math.abs(beat),
    h = r.head;
  animateRig(r, cycle, run, 0, 0, 0, 0);
  r.hips.rotation.z = .15 * run * beat + .026 * Math.sin(time * 5);
  r.hips.position.y += .095 * run * bounce;
  r.torso.rotation.y = -.183 * run * beat;
  r.torso.rotation.x = -.085 * run - .071 * call;
  h.position.y = .914 + .074 * run * Math.sin(2 * cycle - 1.9) + .045 * call;
  h.rotation.z = -.085 * beat * run + .09 * call;
  h.rotation.x = .12 * run * Math.cos(cycle * 2) + .07 * Math.sin(time * 5);
  const stache = r.root.whiskers;
  stache.position.y = -.124 + .029 * Math.sin(cycle * 2 + .72) * (.32 + run + call);
  stache.rotation.z = .118 * Math.sin(cycle + 1.2) * run + .055 * Math.sin(time * 15) * call;
  for (const {
      leg,
      knee,
      s
    }
    of r.legs) {
    leg.rotation.z = s * (.11 + .11 * bounce * run);
    leg.rotation.x = run * (.95 * beat * s + .35);
    knee.rotation.x -= .16 * run * bounce
  }
  const left = r.arms[0],
    right = r.arms[1];
  left.arm.rotation.x = run * (.51 + beat * 1.05) + call * .92;
  left.arm.rotation.z = -.37 - .28 * bounce * run;
  left.elbow.rotation.x = .46 + run * .93 + call * .72;
  right.arm.rotation.x = .73 + call * .46 + run * (.28 - .41 * beat);
  right.arm.rotation.z = .44 + .18 * run * beat;
  right.elbow.rotation.x = 1.12 + .47 * call + .11 * run * beat;
  const spoon = r.root.spoon;
  spoon.position.set(0, -.377, 0);
  right.elbow.localToWorld(spoon.position);
  r.torso.worldToLocal(spoon.position);
  spoon.rotation.set(-.06 + .41 * run * beat, -.48 + .16 * beat, -.12 - .17 * call + .28 * run * beat)
}
const flour = Array.from({
  length: 14
}, () => {
  const puff = new T.Sprite(new T.SpriteMaterial({
    map: dustTexture(),
    transparent: true,
    depthWrite: false
  }));
  puff.visible = false;
  scene.add(puff);
  return puff
});

function dustTexture() {
  return dustTexture.map ??= texture(48, 48, g => {
    const a = g.createRadialGradient(24, 24, 1, 24, 24, 24);
    a.addColorStop(0, '#ffefcd');
    a.addColorStop(.6, '#ffdba5af');
    a.addColorStop(1, '#ffcd8400');
    g.fillStyle = a;
    g.fillRect(0, 0, 48, 48)
  })
}
let dustStep = -1,
  dustIndex = 0;

function merchantDust(dt, active) {
  const r = merchant.root,
    opening = mode === 'opening';
  const cycle = opening ? openingClock * 12 : phase * .86 + time * 1.6;
  const step = Math.floor(cycle / pi);
  if (active && r.visible && (!opening || openingClock > 1.49) && step !== dustStep) {
    dustStep = step;
    for (let j = 0; j < 3; j++) {
      const o = flour[dustIndex++ % flour.length];
      o.visible = true;
      o.age = 0;
      o.drift = (Math.random() - .5) * 1.38;
      o.position.set(r.position.x + (step % 2 ? .26 : -.26) + o.drift * .26, .105, r.position.z + .02)
    }
  }
  for (const o of flour)
    if (o.visible) {
      o.age += dt;
      if (!active || o.age > .39) {
        o.visible = false;
        continue
      }
      o.position.x += o.drift * dt;
      o.position.y += .74 * dt;
      o.position.z += 2.23 * dt;
      o.scale.setScalar(.24 + o.age * 1.65);
      o.material.opacity = .73 * (1 - o.age / .39)
    }
}

function chaseZ(depth) {
  // Keep the cap low in frame even with the higher portrait camera.
  return Math.max(6.24, depth * .49)
}

function idlePose(r) {
  const beat = time * 2.98,
    breath = Math.sin(beat),
    cycle = time % 5.6;
  const wave = smoothstep(cycle, .12, .64) * (1 - smoothstep(cycle, 1.92, 2.51));
  r.hips.position.y += .016 * breath;
  r.torso.scale.y += .025 * breath;
  r.hips.rotation.z = .026 * Math.sin(beat * .52);
  r.head.rotation.y = .29 * Math.sin(beat * .84) * (1 - wave);
  r.head.rotation.x = .065 * Math.cos(beat) + .052 * wave;
  const {
    arm,
    elbow
  } = r.arms[0];
  arm.rotation.z -= 1.46 * wave;
  arm.rotation.x += .25 * wave;
  elbow.rotation.z = -(1.35 + .51 * Math.sin(beat * 3.83)) * wave;
  elbow.rotation.x = .17 + .12 * wave
}

function display(dt) {
  updateMix();
  const opening = mode === 'opening',
    intro = mode === 'start',
    over = mode === 'over',
    running = mode === 'run';
  const t = roll ? 1 - roll / .55 : 0,
    tuck = smoothstep(Math.min(t, 1 - t), 0, .21);
  const recovery = land ? Math.sin((.24 - land) * 28) * land / .19 : 0;
  const air = grounded || over ? 0 : 1;
  const run = running && !skating ? (1 - tuck) * (1 - air * .68) : 0;
  const offset = over ? Math.min(overTime * 2, 1) : 0;
  if (over) y = damp(y, floor, 9, dt);
  hero.root.position.set(x, y + (skating ? .228 : 0), 0);
  hero.root.rotation.y = intro ? pi + .28 * Math.sin(time * 1.2) : over ? offset * (x < -1 ? -1 : 1) *
    1.58 : bank * .8;
  animateRig(hero, phase, run, air, tuck, bank + (stumble ? .11 * Math.sin(stumble * 24) : 0), recovery);
  hero.hips.rotation.x = rollAngle(t);
  // Keep the tucked center of mass over the contact point as the back turns.
  if (roll) {
    const u = t * 48,
      j = Math.min(47, Math.floor(u));
    hero.hips.position.y += T.MathUtils.lerp(hero.contact[j], hero.contact[j + 1], u - j) * smoothstep(
      Math.min(t, 1 - t), 0, .14)
  }
  if (skating && !roll) {
    hero.hips.rotation.y = .97;
    hero.hips.position.y -= .105;
    hero.torso.rotation.y = -.62;
    hero.head.rotation.y = -.34;
    hero.arms.forEach(({
      arm,
      s,
      elbow
    }) => {
      arm.rotation.z = s * (1.09 + .085 * Math.sin(time * 5));
      elbow.rotation.x = .27
    });
    hero.legs.forEach(({
      leg,
      knee
    }) => {
      leg.rotation.x = .51;
      knee.rotation.x = -.83
    })
  } else {
    hero.hips.rotation.y = 0;
    hero.head.rotation.y = 0
  }
  hero.arms[0].elbow.rotation.z = 0;
  if (intro) idlePose(hero);
  board.visible = !!skating;
  board.position.set(x, y + .013, 0);
  board.rotation.set(slopeAngle, bank * .36, bank * .4);
  shade.position.set(x, floor + .027, 0);
  const side = x > 1 ? -1 : x < -1 ? 1 : -1;
  const seller = merchant.root;
  const closing = stumble > 0;
  const followDepth = Math.max(9.55, 5.95 / (camera.aspect * Math.tan(fov * pi / 360)));
  const gz = over ? .58 : closing ? Math.max(4.3, followDepth * .31) : chaseZ(followDepth) + chaseTime *
    chaseTime * .79;
  const gx = over ? x + side * 1.27 : closing ? side * 3.15 : camX - 2.75;
  seller.position.x = damp(seller.position.x, gx, over ? 6 : 4.7, dt);
  seller.position.z = damp(Math.min(seller.position.z, 24), Math.min(gz, 24), over ? 5.1 : 8, dt);
  seller.position.y = damp(seller.position.y, over ? y : 0, 6, dt);
  seller.rotation.y = damp(seller.rotation.y, over ? side * 2.36 : closing ? side * .27 : -.22, 6, dt);
  seller.visible = merchantShade.visible = !intro && (over || chaseTime < 3.15);
  merchantShade.position.set(seller.position.x, seller.position.y + .02, seller.position.z);
  if (!opening) waddle(phase * .86 + time * 1.6, over ? 1 - offset : 1, offset * .66);
  for (let o of items)
    if (o.kind === 'coin' || o.kind === 'atay' || o.kind === 'skate') {
      o.rotation.y = o.kind === 'coin' ? time * 3 + o.position.z * .133 : Math.sin(time * 3) * .6;
      o.position.y = o.base + .071 * Math.sin(time * 4 + o.position.z)
    }
  for (let o of sparks)
    if (o.visible) {
      o.life -= dt;
      o.visible = o.life > 0;
      o.position.x += o.dx * dt;
      o.position.y += o.dy * dt;
      o.position.z += dt * 2;
      o.dy -= dt * 8;
      o.scale.setScalar(Math.max(0, o.life) * .34);
      o.rotation.z += dt * 9
    }
  const zoom = clamp((speed - 10) / 17, 0, 1);
  fov = damp(fov, 60 + 12 * zoom, 3, dt);
  camX = damp(camX, .35 * x, 7, dt);
  camBank = damp(camBank, -bank * .18, 7, dt);
  camLift = damp(camLift, Math.max(floor, y - 2.18) * .91, 6.8, dt);
  shake *= Math.exp(-12 * dt);
  const depth = followDepth;
  camera.position.set(camX + shake * Math.sin(time * 171), depth * .386 + camLift + shake * Math.cos(
    time * 133), depth);
  camera.rotation.set(-.132, 0, camBank);
  camera.fov = fov;
  lamp.visible = satchel.visible = opening;
  booth.visible = opening || (!intro && dist < depth);
  if (!opening) booth.position.set(-.36, 0, runUpLength + dist);
  if (opening) openingScene(depth);
  merchantDust(dt, opening || running);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  showNeighbor(dt, running);
  bubbleTime -= dt;
  $('bubble').hidden = !((running || opening) && bubbleTime > 0 && seller.visible);
  if (!$('bubble').hidden) {
    seller.updateMatrixWorld(true);
    const pos = new T.Vector3(0, 3.015, 0).applyMatrix4(seller.matrixWorld).project(camera);
    const half = $('bubble').offsetWidth / 2 + 6;
    $('bubble').style.left = clamp((1 + pos.x) * innerWidth / 2, half, innerWidth - half) + 'px';
    $('bubble').style.top = clamp((1 - pos.y) * innerHeight / 2, 76, innerHeight * .87) + 'px'
  }
  $('score').textContent = score();
  $('power').hidden = !(running && (tea || broken));
  if (!$('power').hidden) $('power').textContent = broken ? 'Skate saved you!' : 'Atay magnet  ' + Math
    .ceil(tea) + 's';
  const control = $('skate');
  control.hidden = !running;
  if (running) {
    control.disabled = !!skating || !stock;
    control.classList.toggle('ready', !skating && stock > 0);
    control.classList.toggle('empty', !skating && !stock);
    control.style.setProperty('--timer', (skating ? skating * 12.5 : 100) + '%');
    if ($('skateQty').textContent !== 'x' + stock) $('skateQty').textContent = 'x' + stock;
    control.title = skating ? 'Shield active · ' + Math.ceil(skating) + 's' : 'Activate skateboard · ' +
      $('skateKey').textContent
  }
  for (const block of blocks) {
    block.flags.position.y = Math.max(0, y - 1.4, camLift) + Math.max(0, depth * .386 - 3.85);
    block.visible = block.position.z - 22 < depth;
    if (block.visible) lively(block)
  }
  lighting(dt);
  renderer.render(scene, camera);
  paintEffects(dt)
}

function resize() {
  sizeEffects();
  sky();
  stars();
  camera.aspect = innerWidth / innerHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
  renderer.setSize(innerWidth, innerHeight);
  display(0)
}
// The sky is cached at both ends of the transition. Only the blend changes per frame.
function stars() {
  const c = $('night'),
    w = c.width = innerWidth,
    h = c.height = innerHeight,
    g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, h * .51);
  grad.addColorStop(0, '#080c36');
  grad.addColorStop(.64, '#363c95');
  grad.addColorStop(1, '#9371aa');
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);
  for (let j = 0; j < Math.max(400, w * .68); j++) {
    const r = .32 + Math.random() ** 4 * 1.23;
    g.fillStyle = 'rgba(240,245,255,' + (.34 + Math.random() * .66) + ')';
    g.beginPath();
    g.arc(Math.random() * w, Math.random() * h * .43, r, 0, tau);
    g.fill()
  }
}
const moonMap = texture(512, 256, (g, w, h) => {
  g.fillStyle = '#fffde4';
  g.fillRect(0, 0, w, h);
  for (let j = 0; j < 850; j++) {
    g.fillStyle = 'rgba(95,136,189,' + (.03 + Math.random() * .078) + ')';
    g.beginPath();
    g.arc(Math.random() * w, Math.random() * h, .4 + Math.random() ** 6 * 18, 0, tau);
    g.fill()
  }
});
const moon = new T.Mesh(new T.SphereGeometry(7.7, 48, 32), new T.MeshBasicMaterial({
  map: moonMap,
  fog: false,
  transparent: true,
  depthWrite: false
}));
const moonGlow = new T.Sprite(new T.SpriteMaterial({
  map: texture(128, 128, g => {
    const r = g.createRadialGradient(64, 64, 19, 64, 64, 64);
    r.addColorStop(0, '#d4efffc9');
    r.addColorStop(1, '#95c4ff00');
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128)
  }),
  transparent: true,
  depthWrite: false,
  fog: false
}));
moonGlow.scale.set(50, 50, 1);
moon.add(moonGlow);
scene.add(moon);
const windowGlass = new T.MeshBasicMaterial({
  color: 0xffb34e,
  transparent: true,
  opacity: 0,
  depthWrite: false
});

function windows(b) {
  const panes = new T.InstancedMesh(cube, windowGlass, 16),
    m = new T.Matrix4();
  let i = 0;
  for (const s of [-1, 1])
    for (let j = 0; j < 4; j++)
      for (const dz of [-1.52, 1.52]) {
        panes.setMatrixAt(i++, m.makeScale(.033, 1.26, .998).setPosition(s * 6.205, 4.253, -1 - j * 6 +
          dz))
      }
  b.add(panes)
}
// A fixed pool keeps the nearest brass lanterns and upper windows lit.
const amber = Array.from({
  length: 4
}, () => {
  const l = new T.PointLight(0xff882b, 0, 6.5, 1.65);
  scene.add(l);
  return l
});
const palettes = [
  [scene.fog.color, 0xffc181, 0x474891],
  [ambient.color, 0xfff2dc, 0x788dec],
  [ambient.groundColor, 0xffc6bf, 0x9269bb],
  [sun.color, 0xffebc0, 0x9cbaff],
  [rim.color, 0xffda88, 0x6287ff],
  [streetMat.color, 0xffffff, 0x7376bd]
].map(([dest, a, b]) => [dest, new T.Color(a), new T.Color(b)]);
let nightMix = 0;

function lighting(dt) {
  const target = .5 - .5 * Math.cos(pi * score() / 1500);
  nightMix = mode === 'start' || mode === 'opening' ? 0 : damp(nightMix, target, 3.8, dt);
  const n = nightMix;
  $('night').style.opacity = n;
  for (const [dest, a, b] of palettes) dest.copy(a).lerp(b, n);
  ambient.intensity = 1.85 - .84 * n;
  sun.intensity = 2.05 - 1.05 * n;
  rim.intensity = 1.55 - .38 * n;
  scene.fog.density = .018 - .003 * n;
  moon.visible = n > .001;
  moon.material.opacity = moonGlow.material.opacity = n;
  moon.position.set(0, 6 + Math.tan(camera.fov * pi / 360) * 44 + camLift, -102);
  moon.rotation.y = time * .007;
  windowGlass.opacity = .88 * n;
  glowMat.opacity = .65 + .35 * n;
  for (let i = 0; i < amber.length; i++) {
    const l = amber[i],
      side = i % 2 ? 1 : -1,
      upper = i > 1;
    const z = ((dist + .65 + (upper ? 2.83 : 0)) % 6) - 5;
    l.position.set(side * (upper ? 5.78 : 4.61), upper ? 4.72 : 3.36, z - (upper ? 6 : 0));
    l.intensity = n * (upper ? 7 : 12) * (1 + .05 * Math.sin(time * 6 + i)) * smoothstep(z, -5, -3.7) * (
      1 - smoothstep(z, -.35, 1))
  }
}
