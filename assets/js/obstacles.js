// Vehicles, obstacles and reusable object pools.
'use strict';

// Route pieces. Vehicle colliders use the same deck and incline dimensions as the meshes.
const items = [],
  pool = {},
  coinGeo = new T.CylinderGeometry(.35, .35, .105, 20).rotateX(pi / 2),
  ring = new T.TorusGeometry(.281, .026, 4, 16);

function vehicle(o, type) {
  const bus = type === 'bus',
    petit = type === 'petit',
    h = o.deck = bus ? 2.82 : 1.55,
    L = o.half = bus ? 5 : 2.65,
    paint = bus ? 0xfff7db : petit ? 0xdb2119 : 0xeacc94;
  o.ramp = bus ? 6.8 : 4.1;
  shadow(o, 3.55, L * 2.65);
  box(o, paint, 0, h * .34 + .12, 0, 2.56, h * .64, L * 2);
  box(o, 0x183f55, 0, h * .787, 0, 2.38, h * .365, L * 2 - .14);
  box(o, paint, 0, h - .085, 0, 2.6, .17, L * 2);
  box(o, bus ? blue : dark, 0, .46, 0, 2.62, .24, L * 2 + .05);
  for (let s of [-1, 1]) {
    for (let a of [-1, 1]) tube(o, ink, s * 1.218, .377, a * (L - 1), .78, .21, .78).rotation.z = pi / 2;
    for (let j = -L + .12; j <= L; j += 1.7) box(o, paint, s * 1.19, h * .792, j, .067, h * .31, .104);
    box(o, 0xff3021, s * 1.066, .72, L + .035, .3, .194, .083, true);
    box(o, paint, s * 1.162, h * .79, L - .049, .12, h * .36, .119);
    if (bus) {
      box(o, blue, s * 1.29, 1.31, 0, .03, .34, L * 2);
      label(o, 'CTM', '#1454b2', 'white', s * 1.315, 1.309, .24, 2.35, .52).rotation.y = s * pi / 2
    } else {
      box(o, paint, s * 1.18, 1.04, 0, .095, .69, .12);
      box(o, gold, s * 1.295, .798, 0, .026, .092, L * 2);
      label(o, petit ? 'PETIT TAXI' : 'GRAND TAXI', '#ffcc36', '#39191a', s * 1.315, .791, 0, 1.4, .356)
        .rotation.y = s * pi / 2
    }
  }
  if (bus) {
    label(o, 'CTM', '#1454b2', 'white', 0, 2.238, L + .01, 1.53, .41);
    box(o, blue, 0, 1.305, L + .01, 2.55, .31, .051)
  } else {
    label(o, petit ? 'PETIT TAXI' : 'GRAND TAXI', '#ffcc36', '#39191a', 0, 1.183, L + .006, 1.71, .323)
  }
  for (const s of [-1, 1]) box(o, bus ? blue : gold, s * 1.174, h + .012, 0, .086, .027, L * 2);
  const slope = group(o, 0, h / 2, L + o.ramp / 2),
    length = Math.hypot(o.ramp, h);
  slope.rotation.x = Math.atan2(h, o.ramp);
  for (let k = 0; k < 13; k++) box(slope, k % 2 ? 0x9b502b : 0xb56b35, 0, -.085, ((k + .5) / 13 - .5) *
    length, 2.54, .16, length / 13 - .018);
  for (let s of [-1, 1]) {
    box(slope, gold, s * 1.195, .025, 0, .085, .08, length);
    for (let k = -1; k <= 1; k++) box(slope, ivory, s * .279, .024, k * length * .24, .75, .044, .14)
      .rotation.y = -s * .52
  }
}

function skateboard(p) {
  const deck = group(p);
  box(deck, teal, 0, .154, 0, .83, .103, 1.63);
  for (let s of [-1, 1]) {
    tube(deck, teal, 0, .157, s * .79, .83, .105, .6);
    box(deck, gold, s * .389, .211, 0, .045, .025, 1.65);
    box(deck, ink, 0, .107, s * .64, .85, .08, .1);
    for (let j of [-1, 1]) tube(deck, 0xff8e22, j * .415, .107, s * .64, .22, .15, .22).rotation.z = pi /
      2
  }
  for (let k = -1; k <= 1; k++) {
    const z = k * .652;
    for (let i = 0; i < 2; i++) box(deck, ivory, 0, .217, z, .441, .021, .441).rotation.y = i * pi / 4;
    box(deck, blue, 0, .233, z, .299, .021, .299).rotation.y = pi / 4;
    box(deck, gold, 0, .25, z, .157, .02, .157)
  }
  return deck
}
const board = skateboard(scene);

function hazard(o, kind) {
  if (kind === 'tire') {
    const rubber = new T.TorusGeometry(.425, .17, 9, 20);
    mesh(o, rubber, ink, 0, 0, 0, 1, 1, 1.32);
    for (let i = 0; i < 16; i++) {
      const a = i * pi / 8;
      box(o, 0x433448, .587 * Math.cos(a), .587 * Math.sin(a), 0, .038, .136, .27).rotation.z = a
    }
    mesh(o, ring, 0xf1bc54, 0, 0, .18, 1.22, 1.22, .67);
    box(o, ivory, 0, .439, .224, .09, .198, .029)
  } else if (kind === 'barrel') {
    const barrel = group(o);
    barrel.rotation.x = pi / 2;
    for (let j = -2; j <= 2; j++) {
      const w = 1.2 - .045 * j * j;
      tube(barrel, j % 2 ? 0xae5725 : 0xc97c35, 0, j * .234, 0, w, .24, w)
    }
    for (const s of [-1, 1]) {
      tube(barrel, ink, 0, s * .335, 0, 1.196, .114, 1.196);
      box(barrel, 0x814222, 0, s * .59, 0, .1, .018, .94)
    }
  } else if (kind === 'cart') {
    shadow(o, 3.5, 1.66);
    for (let s of [-1, 1]) {
      tube(o, dark, .41, .42, .49 * s, .845, .138, .845).rotation.x = pi / 2;
      tube(o, gold, .41, .42, .575 * s, .29, .071, .29).rotation.x = pi / 2;
      box(o, 0x834022, -.616, 1.026, .303 * s, 1.185, .087, .092);
    }
    box(o, 0x874426, .404, .899, 0, 1.67, .52, 1.096);
    for (let j = 0; j < 3; j++) box(o, 0xc68242, .404, .708 + j * .18, 0, 1.712, .132, 1.12);
    for (let j = 0; j < 5; j++)
      for (let k = 0; k < 3; k++) oval(o, j % 2 ? 0xff8800 : 0x88aa20, j * .303 - .192, 1.232 + (k % 2) *
        .136, (k - 1) * .341, .352, .35, .357);
    mesh(o, cone, 0xb13a24, -1.165, .904, 0, .736, 1.248, .672).rotation.z = -.18;
    oval(o, skin, -1.031, 1.768, 0, .604, .68, .593);
    oval(o, ivory, -1.052, 2.003, 0, .73, .331, .674);
    for (let side of [-1, 1]) {
      oval(o, ink, -.796, 1.803, side * .181, .074, .085, .077);
      oval(o, 0xb13a24, -.85, 1.273, side * .285, .675, .267, .28).rotation.z = -.7;
      oval(o, skin, -.59, 1.085, side * .308, .214, .213, .222)
    }
  } else {
    for (let side of [-1, 1]) box(o, dark, side * 1.293, 1.59, 0, .108, 3.18, .129);
    box(o, gold, 0, 3.106, 0, 2.73, .114, .192);
  }
}

function canopy(o) {
  const a = group(o, 0, 3.08, 0);
  for (let i = -4; i <= 4; i++) {
    box(a, i % 2 ? ivory : blue, i * .287, -.534, 0, .29, 1.1, .118);
    oval(a, i % 2 ? ivory : blue, i * .287, -1.094, 0, .294, .362, .135)
  }
  for (let i of [-1, 1]) box(a, gold, .222 * i, -.624, .086, .634, .146, .065).rotation.z = .645 * i;
  bake(a);
  return a
}
// Bake fixed decorations into vertex colors once. Clones share their buffers.
const bakedMaterials = [new T.MeshLambertMaterial({
  vertexColors: true
}), new T.MeshBasicMaterial({
  vertexColors: true
})];

function bake(root) {
  root.updateMatrixWorld(true);
  for (let flat = 0; flat < 2; flat++) {
    const pos = [],
      norm = [],
      color = [],
      indices = [],
      remove = [];
    const inv = root.matrixWorld.clone().invert(),
      v = new T.Vector3();
    root.traverse(o => {
      if (!o.isMesh || o.material.map || !!o.material.isMeshBasicMaterial !== !!flat) return;
      const m = inv.clone().multiply(o.matrixWorld),
        n = new T.Matrix3().getNormalMatrix(m);
      const {
        position,
        normal
      } = o.geometry.attributes, base = pos.length / 3;
      for (let i = 0; i < position.count; i++) {
        v.fromBufferAttribute(position, i).applyMatrix4(m).toArray(pos, pos.length);
        v.fromBufferAttribute(normal, i).applyNormalMatrix(n).toArray(norm, norm.length);
        o.material.color.toArray(color, color.length)
      }
      for (const j of o.geometry.index.array) indices.push(j + base);
      remove.push(o)
    });
    if (!pos.length) continue;
    for (const o of remove) o.removeFromParent();
    const geo = new T.BufferGeometry();
    for (const [k, a] of [
        ['position', pos],
        ['normal', norm],
        ['color', color]
      ]) geo.setAttribute(k, new T.Float32BufferAttribute(a, 3));
    geo.setIndex(indices);
    root.add(new T.Mesh(geo, bakedMaterials[flat]))
  }
}
const templates = {};

function spawn(kind, l, z, y = 0) {
  let o = (pool[kind] ??= []).pop();
  if (!o && templates[kind]) {
    const model = templates[kind];
    o = model.clone();
    scene.add(o);
    o.kind = kind;
    o.half = model.half;
    o.deck = model.deck;
    o.ramp = model.ramp
  }
  if (!o) {
    o = group(scene);
    o.kind = kind;
    if (kind === 'coin') {
      mesh(o, coinGeo, gold, 0, 0, 0, 1, 1, 1);
      for (let s of [-1, 1]) {
        mesh(o, ring, 0xfff082, 0, 0, s * .061, 1, 1, 1, true);
        for (let i = 0; i < 2; i++) box(o, 0xffff9a, 0, 0, s * .062, .238, .238, .02, true).rotation.z =
          i * .785
      }
    } else if (kind === 'atay') {
      mesh(o, cone, 0x00944e, 0, 0, 0, .73, .94, .73).rotation.z = pi;
      for (let a of [-.416, .296, .47]) tube(o, gold, 0, a, 0, .707 + a * .32, .077, .707 + a * .32);
      for (let s of [-1, 1]) oval(o, 0x73df27, s * .14, .602, 0, .293, .51, .155).rotation.z = -s * .77;
      mesh(o, ring, 0xffee83, 0, .074, -.19, 2.9, 2.9, 2.9, true)
    } else if (['barrel', 'tire', 'cart', 'awning'].includes(kind)) {
      hazard(o, kind)
    } else if (kind === 'skate') {
      const m = skateboard(o);
      m.scale.setScalar(.84);
      m.rotation.x = 1.25;
      m.rotation.y = .45;
      mesh(o, ring, 0xffee83, 0, 0, -.19, 3.27, 3.27, 3.27, true)
    } else if (kind === 'jump' || kind === 'roll') {
      const low = kind === 'jump',
        h = low ? .641 : 2.115;
      shadow(o, 3.5, 1.1);
      for (let s of [-1, 1]) box(o, dark, s * 1.175, h / 2, 0, .17, h, .33);
      box(o, low ? red : 0x10469a, 0, h, 0, 2.59, .763, .42);
      for (let s of [-1, 1]) {
        box(o, gold, 0, h + s * .35, 0, 2.63, .075, .46);
        for (let k = -1; k <= 1; k++) box(o, 0xfff6da, k * .78 + s * .14, h, .235, .42, .128, .052, true)
          .rotation.z = s * (low ? -.73 : .73)
      }
    } else vehicle(o, kind)
    bake(o);
    templates[kind] = o.clone();
    Object.assign(templates[kind], {
      half: o.half,
      deck: o.deck,
      ramp: o.ramp
    })
  }
  if (kind === 'awning' && !o.canopy) o.canopy = canopy(o);
  if (kind === 'cart' && !o.feet) {
    o.feet = [-1, 1].map(s => oval(o, ink, -1.22, .18, s * .158, .277, .381, .239))
  }
  o.rotation.set(0, 0, 0);
  o.position.set(l * 3, y, z);
  Object.assign(o, {
    base: y,
    visible: true,
    passed: false,
    covered: false,
    boosted: false,
    travel: 0,
    honked: false,
    dir: 1,
    target: l * 3
  });
  if (o.lamps) o.lamps.visible = false;
  items.push(o);
  return o
}

function recycle(i) {
  const o = items.splice(i, 1)[0];
  o.visible = false;
  pool[o.kind].push(o)
}
const sparks = Array.from({
  length: 38
}, () => {
  let o = box(scene, 0xffef80, 0, 0, 0, .072, .072, .072, true);
  o.visible = false;
  return o
});
let sparkIndex = 0;

function burst(x, y, z, n = 7) {
  for (let i = 0; i < n; i++) {
    let o = sparks[sparkIndex++ % sparks.length];
    o.position.set(x, y, z);
    o.visible = true;
    o.life = .32;
    o.dx = Math.random() * 5 - 2.5;
    o.dy = Math.random() * 5 - .7
  }
}
