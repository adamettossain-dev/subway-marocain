// Run state, obstacle placement, score and menu transitions.
'use strict';

let mode = 'start',
  x, lane, y, vy, floor, grounded, roll, hitboxHeight, bank, land, dist, coins, next, phase, time = 0,
  speed, combo, tea, skating, stock, boost, trail, slopeAngle, broken, stumble, chaseTime, bubbleTime,
  shake, overTime, rows, camLift, camX, camBank, fov, best = 0;
try {
  best = Number(localStorage.medinaBest) || 0
} catch {}
let coinPoints = 0;
const score = () => Math.floor(dist) + coinPoints;

function deck(kind, l, z, moving = false) {
  const o = spawn(kind, l, z);
  if (moving) {
    // Extra approach distance keeps the ramp entrance on its intended beat.
    o.travel = kind === 'bus' ? .29 : .41;
    o.position.z -= Math.max(0, -z - o.half - o.ramp) * o.travel;
    if (!o.lamps) {
      o.lamps = group(o);
      for (let s of [-1, 1]) {
        box(o.lamps, 0xfff7af, s * 1.15, o.deck - .208, o.half + .078, .294, .235, .114, true);
        const glow = new T.Sprite(new T.SpriteMaterial({
          map: halo,
          color: 0xffe188,
          transparent: true,
          blending: T.AdditiveBlending,
          depthWrite: false
        }));
        o.lamps.add(glow);
        glow.position.set(s * 1.11, o.deck + .04, o.half + .65);
        glow.scale.set(1.53, 1.53, 1)
      }
    }
    o.lamps.visible = true
  }
  for (let i = 0; i < 4; i++) {
    const coin = spawn('coin', l, o.position.z + o.half * (.75 - i * .5), o.deck + 1);
    coin.travel = o.travel
  }
  return o
}

function crossing(kind, l, z, dir) {
  const o = spawn(kind, l, z, kind === 'cart' ? 0 : .603);
  o.dir = dir;
  o.position.x = -dir * 5.8;
  if (kind === 'cart') o.rotation.y = dir === 1 ? 0 : pi
}
let phrase;

function difficulty(points = score()) {
  // Target speeds at 0, 500, 1500 and 3000 points are 10, 13, 20 and 27.
  return points < 500 ? 3 * points / 8500 : points < 1500 ? (3 + 7 * (points - 500) / 1000) / 17 :
    (10 + 7 * clamp((points - 1500) / 1500, 0, 1)) / 17
}

function row() {
  const a = Math.floor(Math.random() * 3) - 1,
    other = [-1, 0, 1].filter(l => l !== a);
  if (Math.random() < .5) other.reverse();
  const [b, c] = other, dir = Math.random() < .5 ? -1 : 1;
  const level = difficulty(),
    beat = 34 - 14 * level,
    z = -next;
  // Keep a clear coin route during warm-up. Shorter gaps and more
  // simultaneous lane demands arrive independently of the speed increase.
  if (score() < 500 || Math.random() > smoothstep(score(), 500, 3000)) {
    const vehicle = rows % 3 === 0;
    if (vehicle) {
      const kind = Math.random() < .6 ? 'petit' : 'bus';
      deck(kind, b, z - (kind === 'bus' ? 11.8 : 6.75), Math.random() < .04 + .83 * level)
    } else spawn(rows % 2 ? 'jump' : 'roll', b, z);
    if (Math.random() < .32 + level * .68) spawn(rows % 2 ? 'roll' : 'jump', c, z);
    for (let i = 0; i < 5; i++) spawn('coin', a, z + 3 + i * 2.05, 1);
    if (rows % 4 === 1) spawn(rows % 8 === 1 ? 'skate' : 'atay', a, z - 1, 1.18);
    next += beat + (vehicle ? 10 : 0) + Math.random() * 3;
    rows++;
    return
  }
  // Keep one jump / roll pair per phrase, and vary the approach and exit.
  if (rows % 8 === 0) phrase = [
    [0, 1, 2, 3, 4, 5, 6, 7],
    [5, 2, 3, 0, 7, 1, 4, 6],
    [4, 6, 1, 7, 2, 3, 0, 5]
  ][Math.floor(Math.random() * 3)];
  const pattern = phrase[rows % 8];
  if (pattern === 0 || pattern === 4) {
    const kind = pattern === 0 ? 'bus' : Math.random() < .53 + .45 * level ? 'petit' : 'grand';
    deck(kind, a, z - (kind === 'bus' ? 11.8 : 6.75), kind !== 'grand' && Math.random() < .17 + .83 *
      level);
    spawn('jump', b, z - 3);
    spawn('awning', c, z - 3);
    next += beat + 15
  } else {
    if (pattern === 1) {
      crossing('cart', 0, z, dir);
      spawn('roll', a || dir, z)
    } else if (pattern === 2 || pattern === 6) {
      for (let l = -1; l <= 1; l++) spawn('jump', l, z)
    } else if (pattern === 3) {
      for (let l = -1; l <= 1; l++) spawn(l === a ? 'awning' : 'roll', l, z)
    } else if (pattern === 5) {
      crossing(rows % 16 < 8 ? 'tire' : 'barrel', a, z, dir);
      spawn('roll', b, z);
      spawn('jump', c, z)
    } else {
      spawn('awning', b, z);
      spawn('jump', c, z);
      spawn(rows % 16 < 8 ? 'skate' : 'atay', a, z + 3, 1.23)
    }
    if (pattern !== 1 && pattern !== 5)
      for (let j = 0; j < 4; j++) spawn('coin', a, z + 5 + j * 1.87, 1);
    next += beat + Math.random() * 2
  }
  rows++
}

function activate() {
  if (mode !== 'run' || !stock || skating > 0) return;
  stock--;
  skating = 8;
  broken = 0;
  burst(x, y + .25, 0, 15);
  pickup('skate')
}
$('skate').onclick = () => {
  activate();
  $('skate').blur()
};

function reset() {
  $('record').hidden = $('mult').hidden = true;
  $('mute').hidden = $('restart').hidden = false;
  $('menu').classList.remove('lost');
  confetti.length = popups.length = 0;
  coinPoints = 0;
  silence();
  neighborTime = neighborIndex = 0;
  neighborTarget = null;
  touch = null;
  $('neighbor').hidden = $('bubble').hidden = true;
  paving.offset.y = 0;
  while (items.length) recycle(0);
  x = lane = y = vy = floor = roll = bank = land = dist = coins = phase = combo = tea = skating = stock =
    boost = trail = slopeAngle = broken = stumble = chaseTime = bubbleTime = shake = overTime = camLift =
    camX = camBank = 0;
  fov = 60;
  grounded = true;
  speed = 10;
  hitboxHeight = 2.32;
  for (let s of sparks) s.visible = false;
  blocks.forEach((b, i) => b.position.z = 11 - 24 * i);
  deck('petit', -1, -17);
  deck('bus', 1, -24);
  for (let i = 0; i < 7; i++) spawn('coin', 0, -4.5 - i * 2, 1);
  spawn('skate', 0, -18.54, 1.22);
  spawn('jump', 0, -40);
  for (let j = 0; j < 5; j++) spawn('coin', -1, -34 - j * 2, 1);
  spawn('roll', 0, -74);
  spawn('jump', 1, -74);
  spawn('atay', 0, -82, 1.2);
  next = 111;
  rows = 2;
  phrase = [0, 1, 2, 3, 4, 5, 6, 7];
  lastTap = null;
  $('score').textContent = $('count').textContent = 0;
  merchant.root.position.set(-1.6, 0, 2.8);
  merchant.root.rotation.y = 0
}

function play(restart = false) {
  unlock();
  if (restart || mode === 'start' || mode === 'over') {
    reset();
    for (const o of items) o.openZ = o.position.z;
    openingClock = 0;
    spotted = false;
    mode = 'opening';
    $('settings').hidden = $('menu').hidden = $('hud').hidden = $('pause').hidden = true;
    document.activeElement?.blur();
    last = performance.now();
    display(0);
    return
  }
  if (mode !== 'paused') return;
  mode = 'run';
  updateMix();
  $('menu').hidden = $('settings').hidden = true;
  $('hud').hidden = $('pause').hidden = false;
  document.activeElement?.blur();
  last = performance.now()
}

function home() {
  mode = 'start';
  reset();
  for (const id of ['power', 'skate', 'hud', 'pause', 'result', 'nav']) $(id).hidden = true;
  for (const id of ['menu', 'title', 'select', 'credit', 'settings']) $(id).hidden = false;
  $('menu').classList.remove('end');
  $('go').textContent = 'START RUN';
  document.activeElement?.blur();
  display(0)
}
$('home').onclick = home;
$('restart').onclick = () => play(true);

function stop(state) {
  if (mode !== 'run') return;
  mode = state;
  silence();
  updateMix();
  neighborTime = 0;
  $('neighbor').hidden = true;
  bubbleTime = 0;
  $('bubble').hidden = true;
  if (state === 'over') {
    shake = .22;
    overTime = 0;
    roll = skating = tea = bank = 0;
    sound('sine', 170, 32, .66, .8);
    sound('sine', 82, 37, .45, .26);
    spoonKnock();
    burst(x, y + 1, 0, 24);
    if (score() > best) {
      best = score();
      $('record').hidden = false;
      celebrate();
      try {
        localStorage.medinaBest = best
      } catch {}
    }
  }
  $('hud').hidden = $('pause').hidden = $('power').hidden = $('skate').hidden = true;
  $('menu').hidden = false;
  $('title').hidden = $('select').hidden = true;
  $('credit').hidden = state !== 'over';
  $('result').hidden = false;
  $('heading').textContent = state === 'over' ? 'GAME OVER' : 'PAUSED';
  const lost = state === 'over';
  $('finalScore').textContent = score();
  $('finalCoins').textContent = coins;
  $('finalBest').textContent = best;
  $('menu').classList.add('end');
  $('menu').classList.toggle('lost', lost);
  $('nav').hidden = false;
  $('restart').hidden = $('mute').hidden = lost;
  $('go').textContent = lost ? 'PLAY AGAIN' : 'RESUME';
  popups.length = 0;
  paintEffects(0)
}
$('go').onclick = () => play();
$('pause').onclick = () => {
  stop('paused');
  $('pause').blur()
};
document.addEventListener('visibilitychange', () => {
  updateMix();
  if (document.hidden && mode === 'run') stop('paused');
  if (mode === 'opening') {
    last = performance.now();
    if (document.hidden) silence()
  }
});
