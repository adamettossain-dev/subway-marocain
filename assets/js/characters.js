// Runner models, character selection and movement.
'use strict';

// Local origin at the hips lets the spine rotate around the tucked body.
// The runners and Moul L-7anout share joint positions but have separate costumes.
function character(role = 'adam') {
  const seller = role === 'seller',
    bent = role === 'salma',
    adam = role === 'adam';
  const root = group(scene),
    hips = group(root, 0, 1),
    torso = group(hips),
    head = group(torso, 0, .79, -.03),
    legs = [],
    arms = [];
  const complexion = adam ? 0xF5D0B5 : seller ? 0xcf7747 : skin;
  const chestnut = 0x8B5A2B,
    honey = 0xB57C3E,
    hazel = 0x9E6B24;
  const cloth = seller ? 0x147266 : bent ? 0xbf2051 : 0x1c44cc,
    trim = seller ? 0xf9cb72 : bent ? 0xffca54 : 0xffc02e;
  mesh(torso, cone, cloth, 0, .056, 0, .8, .81, .56);
  oval(torso, cloth, 0, .34, 0, .85, .39, .56);
  tube(torso, trim, 0, -.265, 0, .808, .102, .575);
  oval(head, complexion, 0, 0, 0, .81, .83, .75);
  oval(head, adam ? chestnut : 0x301829, 0, .115, .084, .848, .76, .73);
  oval(head, complexion, 0, -.056, -.356, .135, .119, .12);
  for (let s of [-1, 1]) {
    oval(head, complexion, s * .397, -.027, 0, .146, .208, .15);
    if (bent) {
      oval(head, 0x261426, s * .148, .004, -.343, .083, .126, .064);
      oval(head, 0xffffff, s * .165, .031, -.369, .027, .036, .02);
      box(head, ink, s * .161, .117, -.339, .167, .039, .048).rotation.z = s * .17
    } else {
      const a = seller ? .156 : .15;
      oval(head, 0xfff9e9, s * a, .033, -.348, seller ? .246 : .167, seller ? .263 : .178, .104);
      oval(head, seller ? 0x4c2417 : hazel, s * a, .025, -.397, seller ? .131 : .115, seller ? .163 :
        .134, .058);
      oval(head, 0x271624, s * a, .025, -.425, .064, seller ? .108 : .086, .028);
      oval(head, 0xffffff, s * a - .019, .063, -.444, .035, .035, .018);
      oval(head, adam ? chestnut : 0x331b18, s * .168, seller ? .197 : .151, -.33, .202, seller ? .066 :
        .043, .068).rotation.z = s * (seller ? -.28 : .11)
    }
  }
  oval(head, 0x622728, 0, -.17, -.322, .165, .049, .035);
  if (seller) {
    head.scale.setScalar(1.18);
    // Woven taqiyah, scalloped hem and spiral handlebar curls.
    const cap = group(head, -.026, .318, .006);
    cap.rotation.z = .195;
    cap.rotation.x = -.085;
    oval(cap, 0xfffdf4, 0, .058, 0, .921, .492, .91);
    tube(cap, 0xfff8e6, 0, -.012, 0, .919, .132, .913);
    for (let j = 0; j < 30; j++) {
      const a = tau * j / 30;
      oval(cap, j % 2 ? 0xfffdf6 : 0xf1e1ce, .454 * Math.sin(a), .008, .454 * Math.cos(a), .075, .152,
        .064)
    }
    tube(cap, 0xe6c992, 0, -.068, 0, .932, .018, .929);
    oval(head, 0x531e1b, 0, -.241, -.312, .302, .19, .121);
    oval(head, 0xff876f, 0, -.285, -.365, .16, .069, .044);
    oval(head, ivory, 0, -.208, -.377, .207, .064, .035);
    const whiskers = group(head, 0, -.124, -.405);
    root.whiskers = whiskers;
    for (let s of [-1, 1]) {
      oval(head, 0xe9905a, .29 * s, -.125, -.233, .233, .171, .177);
      oval(whiskers, 0x351917, .159 * s, 0, 0, .389, .156, .15).rotation.z = -.204 * s;
      const curl = new T.CatmullRomCurve3([
        [.186, -.006],
        [.312, -.038],
        [.432, .016],
        [.422, .103],
        [.368, .072]
      ].map(([a, b]) => new T.Vector3(s * a, b, 0)));
      mesh(whiskers, new T.TubeGeometry(curl, 15, .035, 7, false), 0x351917, 0, 0, 0, 1, 1, 1);
      oval(whiskers, 0x251212, .115 * s, -.038, 0, .221, .099, .132)
    }
    oval(head, 0xef965a, 0, -.063, -.449, .198, .153, .188);
    // Stripes wrap around the belly and stay visible from the chase camera.
    const fabric = texture(512, 256, (g, w, h) => {
      g.fillStyle = '#fff6de';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < w; i += 32) {
        g.fillStyle = '#c45734';
        g.fillRect(i, 0, 15, h);
        g.fillRect(i + 18, 0, 2, h)
      }
    });
    const apron = new T.MeshLambertMaterial({
      map: fabric
    });
    mesh(torso, new T.SphereGeometry(.5, 32, 20), apron, 0, .004, -.051, 1.214, 1.076, 1.099);
    mesh(torso, cone, apron, 0, -.327, -.036, 1.045, .41, .884);
    tube(torso, 0xa84128, 0, -.518, -.036, 1.06, .054, .89);
    tube(torso, ivory, 0, -.152, -.055, 1.187, .099, 1.08);
    for (let s of [-1, 1]) {
      oval(torso, ivory, .126 * s, -.147, .498, .297, .128, .134).rotation.z = .3 * s;
      box(torso, ivory, .082 * s, -.299, .473, .09, .275, .057).rotation.z = .224 * s
    }
    oval(torso, 0xc44622, 0, -.133, .548, .131, .12, .101)
  } else {
    oval(torso, cloth, 0, .334, .231, .78, .44, .4);
    for (let s of [-1, 1]) {
      box(torso, trim, s * .105, .247, .426, .315, .047, .03).rotation.z = s * .64;
      box(torso, trim, s * .071, .24, -.285, .04, .41, .04).rotation.z = -s * .29
    }
    box(torso, trim, 0, -.073, .292, .17, .17, .026).rotation.z = .785;
    box(torso, trim, 0, -.073, -.292, .17, .17, .026).rotation.z = .785;
    if (bent) {
      // Wrapped saffron scarf, jacket embroidery, hoop earrings and a plait.
      oval(head, 0x872351, 0, .126, .09, .94, .929, .845);
      for (let k = 0; k < 3; k++) oval(head, k === 1 ? 0xffb126 : 0xf87120, .034 * k, .307 + k * .086,
        .007, .984 - .063 * k, .356, .883).rotation.z = -.23 + k * .205;
      oval(head, 0xe14635, .069, -.256, .17, .924, .314, .697);
      oval(head, 0xff9835, .19, .545, .216, .468, .342, .498);
      const hoop = new T.TorusGeometry(.091, .023, 6, 18);
      for (let s of [-1, 1]) {
        mesh(head, hoop, 0xffda49, .431 * s, -.12, -.144, 1, 1, 1, true);
        oval(head, gold, .431 * s, -.207, -.143, .063, .093, .063);
        box(head, dark, s * .197, .06, -.348, .124, .024, .027).rotation.z = s * .25;
        box(torso, gold, s * .19, .092, -.263, .028, .595, .026).rotation.z = -s * .147;
        for (let j = 0; j < 3; j++) box(torso, ivory, s * .224, .24 - .133 * j, .27, .073, .073, .035)
          .rotation.z = pi / 4
      }
      for (let i = 0; i < 6; i++) oval(head, i === 5 ? gold : dark, .23 + .039 * (i % 2), .034 - i *
        .137, .481, .219 - .014 * i, .226, .194);
      mesh(torso, cone, 0x922051, 0, -.341, 0, .94, .348, .671);
      tube(torso, gold, 0, -.48, 0, .942, .051, .674);
    } else {
      // Swept fringe and layered waves under a tilted fez.
      for (let j = 0; j < 14; j++) {
        const a = tau * j / 14,
          front = Math.max(0, -Math.cos(a));
        const px = .363 * Math.sin(a),
          pz = .347 * Math.cos(a),
          py = .105 + .17 * front;
        oval(head, chestnut, px, py, pz, .209, .259 - .107 * front, .176).rotation.z = -.32;
        oval(head, honey, px * 1.114, py + .02, pz * 1.105, .152, .126, .121).rotation.z = -.44
      }
      for (let s of [-1, 1]) {
        oval(head, chestnut, .361 * s, .079, -.166, .143, .25, .156).rotation.z = .12 * s;
        oval(head, honey, .341 * s, .141, -.226, .091, .139, .093).rotation.z = .21 * s;
        box(torso, trim, s * .192, .056, -.268, .029, .475, .032).rotation.z = -.17 * s;
        box(torso, trim, s * .138, .123, .422, .279, .04, .032).rotation.z = .59 * s
      }
      oval(head, honey, .093, .262, -.38, .31, .118, .094).rotation.z = .23;
      const fez = group(head, .019, .518, .02);
      fez.rotation.z = -.148;
      fez.rotation.x = -.073;
      mesh(fez, cone, red, 0, 0, 0, .772, .446, .742);
      tube(fez, 0x8b1826, 0, .229, 0, .113, .053, .111);
      box(fez, ink, .221, .242, .033, .46, .044, .044);
      tube(fez, ink, .443, .055, .045, .066, .36, .074);
      mesh(fez, cone, dark, .444, -.136, .045, .121, .202, .124)
    }
  }
  for (let s of [-1, 1]) {
    const arm = group(torso, s * (seller ? .58 : .407), .328),
      elbow = group(arm, 0, -.371),
      leg = group(hips, s * .195, -.18),
      knee = group(leg, 0, -.37);
    oval(arm, cloth, 0, -.155, 0, .305, .552, .332);
    oval(elbow, cloth, 0, -.12, 0, .268, .46, .288);
    tube(elbow, trim, 0, -.257, 0, .265, .077, .269);
    oval(elbow, complexion, 0, -.377, 0, .228, .265, .233);
    if (seller && s === 1) {
      const spoon = group(torso);
      root.spoon = spoon;
      const wood = 0xba6327;
      tube(spoon, wood, 0, .384, 0, .106, 1.25, .109);
      tube(spoon, 0xf1aa4c, 0, .788, 0, .13, .099, .13);
      oval(spoon, 0x88411d, 0, 1.154, 0, .524, .696, .192);
      oval(spoon, 0xe49743, 0, 1.173, -.016, .504, .646, .198);
      oval(spoon, 0x9e5122, 0, 1.18, -.069, .375, .518, .123);
      oval(spoon, 0xd58134, 0, 1.196, -.076, .303, .443, .122);
      oval(spoon, 0xab5523, 0, -.236, 0, .127, .18, .128)
    }
    if (adam) {
      oval(knee, 0x173cb4, 0, -.326, -.035, .36, .239, .481);
      oval(knee, gold, 0, -.354, -.219, .337, .178, .39).rotation.x = .18;
      box(knee, gold, 0, -.318, .199, .213, .071, .033)
    }
    oval(leg, seller ? cloth : ink, 0, -.17, 0, .341, .565, .37);
    oval(knee, seller ? cloth : ink, 0, -.179, 0, .304, .51, .317);
    oval(knee, seller ? 0x6a3014 : bent ? 0xff942e : gold, 0, -.342, -.068, .35, .265, .55);
    box(knee, seller ? dark : ivory, 0, -.427, -.068, .332, .09, .479);
    arms.push({
      arm,
      elbow,
      s
    });
    legs.push({
      leg,
      knee,
      s
    })
  }
  return {
    root,
    hips,
    torso,
    head,
    arms,
    legs
  }
}
const heroes = [character(), character('salma')],
  merchant = character('seller');
let selected = 0,
  hero = heroes[0];
heroes[1].root.visible = false;
merchant.root.scale.setScalar(1.06);
merchant.root.name = 'Moul L-7anout';
const shade = shadow(scene, 2.25, 1.3),
  merchantShade = shadow(scene, 2.4, 1.5);
$('select').onclick = () => {
  hero.root.visible = false;
  selected = 1 - selected;
  hero = heroes[selected];
  hero.root.visible = true;
  $('name').textContent = selected ? 'Salma' : 'Adam';
  $('select').classList.toggle('bent', !!selected);
  favicon(selected ? '#bb1750' : '#c42028');
  $('select').blur()
};
favicon('#c42028');

function animateRig(r, cycle, run, air, tuck, bank, land) {
  const stride = Math.sin(cycle),
    up = Math.abs(stride);
  r.hips.position.y = 1.02 + run * up * .074 + (1 - run) * .022 * Math.sin(time * 3) - tuck * .21 -
    land * .078;
  r.torso.rotation.x = -.15 * run - 1.14 * tuck;
  r.hips.rotation.z = bank + .035 * run * stride;
  r.torso.rotation.y = -stride * .14 * run;
  r.torso.scale.set(1 + land * .05, 1 - land * .09, 1 + land * .05);
  r.head.rotation.x = .09 * run - .55 * tuck;
  r.head.position.set(0, .79 - .245 * tuck, -.03 + .15 * tuck);
  for (let {
      arm,
      elbow,
      s
    }
    of r.arms) {
    arm.rotation.x = T.MathUtils.lerp(-s * stride * .87 * run + .05 + s * air * .55, 1.21, tuck);
    arm.rotation.z = s * (.16 + air * .8 * (1 - tuck));
    elbow.rotation.x = .13 + run * .9 + tuck * .73
  }
  for (let {
      leg,
      knee,
      s
    }
    of r.legs) {
    const swing = s * stride;
    leg.rotation.x = T.MathUtils.lerp(run * (.83 * swing + .32) + air * (.55 + s * .51), 2.12, tuck);
    knee.rotation.x = T.MathUtils.lerp(-.08 - run * (.27 + .96 * Math.max(0, -s * Math.cos(cycle))) -
      air * .7, -2.38, tuck)
  }
}
// Measure contact once per outfit. Runtime interpolation keeps the hat and
// shoulders on the track without rescaling any limb or recomputing mesh bounds.
const rollAngle = t => -tau * (t - Math.sin(t * tau) * .54 / tau);

function sampleRoll(r) {
  const bounds = new T.Box3(),
    curve = [];
  for (let i = 0; i <= 48; i++) {
    const t = i / 48,
      fold = smoothstep(Math.min(t, 1 - t), 0, .21);
    animateRig(r, 0, 1 - fold, 0, fold, 0, 0);
    r.hips.rotation.x = rollAngle(t);
    bounds.setFromObject(r.root, true);
    curve.push(.012 - bounds.min.y)
  }
  return curve
}
