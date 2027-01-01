// Audio engine, voice playback and sound settings.
'use strict';
const $ = id => document.getElementById(id),
  T = THREE,
  {
    damp,
    clamp,
    smoothstep
  } = T.MathUtils,
  pi = Math.PI,
  tau = 2 * pi;

function favicon(color) {
  $('icon').href = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="10" fill="#ffdb76"/><path d="M5 31 10 10Q20 5 30 10L35 31Q20 36 5 31" fill="' +
    color +
    '"/><path d="M18 10q15 -8 14 9l3 5h-6l3-5" stroke="#321526" stroke-width="3" fill="none"/></svg>')
}
// Effects and custom clips share a Web Audio master. External voices use native media playback.
let ac, master, noise, muted = false,
  callIndex = 0;
// Original 6/8 groove. Two sample-aligned Web Audio loops share a clock.
// Generate each instrument once, then overlap its tails across the loop seam.
let musicOn = true,
  musicBus, backing, drums, customTrack = null,
  theme = null,
  mixState = '';
try {
  musicOn = localStorage.getItem('medina.music') !== 'off'
} catch {}

function makeGroove() {
  const rate = 32000,
    unit = 2880,
    length = unit * 12 * 8,
    bank = new Map();
  const layers = [ac.createBuffer(2, length, rate), ac.createBuffer(2, length, rate)];

  function instrument(kind, n) {
    const id = kind + n;
    if (bank.has(id)) return bank.get(id);
    const bass = kind === 'string',
      metal = kind === 'iron';
    const samples = new Float32Array(Math.round(rate * (bass ? .55 : metal ? .168 : .285)));
    let last = 0;
    for (let j = 0; j < samples.length; j++) {
      const t = j / rate,
        white = Math.random() * 2 - 1,
        hiss = (white - last) * .5;
      last = white;
      let v;
      if (bass) {
        // A short skin attack and a buzzing plucked string with a slight pitch drop.
        const p = tau * n * (t + .0018 * (1 - Math.exp(-t * 39)));
        const note = Math.sin(p) + .54 * Math.sin(2 * p + .22) + Math.exp(-11 * t) * (.44 * Math.sin(
          3.01 * p) + .18 * Math.sin(5.02 * p));
        v = .67 * Math.tanh(note * 1.38) * Math.exp(-7.6 * t) + .16 * white * Math.exp(-114 * t)
      } else if (metal) {
        // Inharmonic resonances of the two qraqeb plates.
        const p = tau * n * t;
        v = (.29 * Math.sin(p) + .23 * Math.sin(1.46 * p) + .14 * Math.sin(2.39 * p) + .11 * Math.sin(
          3.716 * p)) * Math.exp(-39 * t) + .52 * hiss * Math.exp(-95 * t)
      } else {
        const low = kind === 'dum',
          p = tau * (n * t + (low ? 1.25 : .57) * (1 - Math.exp(-t * 85)));
        v = .75 * Math.sin(p) * Math.exp(-(low ? 17 : 33) * t) + .23 * Math.sin(1.59 * p) * Math.exp(-
          36 * t) + (low ? .19 : .54) * white * Math.exp(-76 * t)
      }
      samples[j] = v * Math.min(1, t * 1200, (samples.length - j) / 180)
    }
    bank.set(id, samples);
    return samples
  }

  function hit(layer, beat, kind, n, level, pan = 0) {
    const a = instrument(kind, n),
      start = Math.round(beat * unit);
    for (let ch = 0; ch < 2; ch++) {
      const buf = layers[layer].getChannelData(ch),
        volume = level * (1 + (ch ? pan : -pan) * .64);
      for (let j = 0; j < a.length; j++) buf[(start + j) % length] += volume * a[j]
    }
  }
  const phrases = [
    [
      [0, 0],
      [3, 7],
      [5, 10],
      [6, 7],
      [9, 3]
    ],
    [
      [0, 0],
      [2, 0],
      [4, 3],
      [7, 5],
      [9, 7],
      [11, 3]
    ],
    [
      [0, 5],
      [3, 10],
      [5, 7],
      [6, 5],
      [8, 3],
      [11, -2]
    ],
    [
      [0, 0],
      [3, 3],
      [4, 5],
      [7, 0],
      [9, -2]
    ]
  ];
  for (let bar = 0; bar < 8; bar++) {
    const k = bar * 12;
    const phrase = phrases[[0, 1, 2, 3, 0, 2, 1, 3][bar]];
    for (const [pos, semitone] of phrase) {
      const pitch = 73.416 * 2 ** (semitone / 12);
      hit(0, k + pos, 'string', pitch, pos === 0 ? .77 : .55);
      if (pos === 3 || pos === 9) hit(1, k + pos + .05, 'string', pitch * 2, .29, .21)
    }
    for (const pos of [0, 3, 5, 6, 9, 11]) {
      const accent = pos === 3 || pos === 9,
        pan = pos >= 6 ? .38 : -.38;
      hit(0, k + pos + .048, 'iron', accent ? 1589 : 1346, accent ? .204 : .098, pan);
      hit(0, k + pos + .254, 'iron', 1825, accent ? .115 : .061, pan)
    }
    hit(0, k, 'dum', 91, .61);
    hit(0, k + 6, 'dum', 97, .49);
    hit(0, k + 9.06, 'tak', 261, .28, -.23);
    for (const pos of (bar % 4 === 3 ? [1, 3, 4, 7, 8, 9, 10, 11] : [2, 3, 5, 8, 9])) {
      hit(1, k + pos + .03, 'tak', pos % 2 ? 312 : 228, pos % 3 ? .27 : .47, pos % 2 ? .44 : -.34)
    }
    hit(1, k + 4, 'dum', 123, .36);
    hit(1, k + 10, 'iron', 1181, .24, .32)
  }
  const start = ac.currentTime + .035;
  return layers.map((buffer, i) => {
    const node = ac.createBufferSource();
    node.buffer = buffer;
    node.loop = true;
    node.connect(i ? drums : backing);
    node.start(start);
    return node
  })
}

function setupMusic() {
  musicBus = ac.createGain();
  backing = ac.createGain();
  drums = ac.createGain();
  backing.connect(musicBus);
  drums.connect(musicBus);
  musicBus.connect(master);
  musicBus.gain.value = backing.gain.value = drums.gain.value = 0;
  updateMix()
}

function updateMix() {
  if (!musicBus) return;
  const enabled = musicOn && !muted && !document.hidden && !recording && !requesting && mode !==
  'paused';
  const chase = mode === 'run',
    speaking = !!currentVoice || voiceUntil > ac.currentTime;
  const key = [enabled, mode, speaking, !!customTrack].join('/');
  if (key === mixState) return;
  mixState = key;
  if (enabled && !customTrack && !theme) theme = makeGroove();
  const t = ac.currentTime;
  const level = chase ? .39 : mode === 'opening' ? .17 : .245;
  musicBus.gain.setTargetAtTime(enabled ? level * (speaking ? .31 : 1) : 0, t, enabled ? .085 : .024);
  backing.gain.setTargetAtTime(customTrack ? 0 : 1, t, .05);
  drums.gain.setTargetAtTime(chase && !customTrack ? .94 : 0, t, .13);
  if (theme)
    for (const source of theme) source.playbackRate.setTargetAtTime(chase ? 1.075 : .945, t, .29);
  if (customTrack) {
    const audio = customTrack.audio;
    if (!enabled) audio.pause();
    else if (audio.paused) audio.play().catch(() => {
      if (customTrack?.audio === audio && musicOn && !muted && !document.hidden && mode !==
        'paused' && !recording && !requesting) {
        clearMusic();
        $('musicNote').textContent = 'Could not play this file. Please choose a playable MP3.'
      }
    })
  }
}

function musicUI() {
  const btn = $('musicSwitch');
  btn.setAttribute('aria-checked', String(musicOn));
  btn.textContent = musicOn ? 'ON' : 'OFF';
  $('musicName').textContent = customTrack ? customTrack.name : 'Medina groove';
  $('useTheme').hidden = !customTrack;
  $('musicNote').textContent = customTrack ? 'Your MP3 stays in this tab until you reload.' :
    'Your music preference is saved on this device.'
}

function clearMusic() {
  if (customTrack) {
    customTrack.audio.pause();
    customTrack.node.disconnect();
    URL.revokeObjectURL(customTrack.url);
    customTrack = null
  }
  musicUI();
  updateMix()
}
$('musicSwitch').onclick = () => {
  musicOn = !musicOn;
  try {
    localStorage.setItem('medina.music', musicOn ? 'on' : 'off')
  } catch {}
  unlock();
  musicUI();
  updateMix()
};
$('uploadMusic').onclick = () => $('musicFile').click();
$('useTheme').onclick = clearMusic;
$('musicFile').onchange = () => {
  const f = $('musicFile').files[0];
  $('musicFile').value = '';
  if (!f) return;
  if (!/\.mp3$/i.test(f.name) && f.type !== 'audio/mpeg') {
    $('musicNote').textContent = 'Please choose an MP3 file.';
    return
  }
  unlock();
  if (!ac) return;
  const audio = new Audio(),
    url = URL.createObjectURL(f);
  audio.loop = true;
  audio.preload = 'auto';
  const node = ac.createMediaElementSource(audio);
  node.connect(musicBus);
  clearMusic();
  customTrack = {
    audio,
    node,
    url,
    name: f.name
  };
  audio.onerror = () => {
    if (customTrack?.audio === audio) {
      clearMusic();
      $('musicNote').textContent = 'Could not read this file. Please choose a playable MP3.'
    }
  };
  audio.src = url;
  musicUI();
  mixState = '';
  updateMix()
};
musicUI();

function soundIcon() {
  $('mute').setAttribute('aria-label', muted ? 'Unmute sound' : 'Mute sound');
  $('mute').innerHTML =
    '<svg viewBox="0 0 24 24"><path d="M1 9h5l6-5v16l-6-5H1Z"/><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="' +
    (muted ? 'M16 9l6 6m0-6-6 6' : 'M16 8q4 4 0 8m3-11q7 7 0 14') + '"/></svg>'
}
soundIcon();

function unlock() {
  if (!ac) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    ac = new Audio();
    master = ac.createGain();
    master.gain.value = muted ? 0 : .52;
    const limiter = ac.createDynamicsCompressor();
    master.connect(limiter).connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    setupMusic();
    let buf = noise.getChannelData(0);
    for (let i = 0; i < buf.length; i++) buf[i] = Math.random() * 2 - 1
  }
  if (ac.state === 'suspended') ac.resume().catch(() => {})
}

$('mute').onclick = () => {
  muted = !muted;
  unlock();
  if (master) master.gain.setTargetAtTime(muted ? 0 : .52, ac.currentTime, .008);
  if (muted) silence();
  updateMix();
  soundIcon();
  $('mute').blur()
};

function sound(type, a, b, len, vol, delay = 0, pan = 0) {
  if (!ac || muted) return;
  const t = ac.currentTime + delay,
    g = ac.createGain(),
    n = type === 'noise',
    src = n ? ac.createBufferSource() : ac.createOscillator();
  let out = src;
  if (n) src.buffer = noise;
  else src.type = type;
  if (n) {
    out = ac.createBiquadFilter();
    out.type = 'bandpass';
    out.Q.value = 1;
    src.connect(out);

  }
  const f = n ? out.frequency : src.frequency;
  f.setValueAtTime(a, t);
  f.exponentialRampToValueAtTime(b, t + len);
  g.gain.setValueAtTime(.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + Math.min(.025, len * .19));
  g.gain.exponentialRampToValueAtTime(.0001, t + len);
  out.connect(g);
  if (pan && ac.createStereoPanner) {
    let p = ac.createStereoPanner();
    p.pan.setValueAtTime(-pan, t);
    p.pan.linearRampToValueAtTime(pan, t + len * .6);
    g.connect(p).connect(master)
  } else g.connect(master);
  src.start(t);
  src.stop(t + len + .01)
}

function spoonKnock() {
  for (const delay of [0, .107]) {
    sound('sine', 543, 409, .078, .31, delay);
    sound('triangle', 957, 784, .06, .14, delay)
  }
}
// Native media elements work with sibling MP3 files under both file: and http:.
const calls = [
  ['W9eef fin ghaadi !', './3essas1.mp3'],
  ['Ajiii lhnaa !', './3essas2.mp3'],
  ['Naari wanchaadak !', './3essas3.mp3']
];
const crowd = [
  ['Chad chafar !', './jiran1.mp3'],
  ['Chdoo !', './jiran2.mp3']
];
const clips = {
    seller: null,
    neighbors: null
  },
  sources = new Set();
const recordings = new Map([...calls, ...crowd].map(([, url]) => {
  const el = new Audio();
  el.preload = 'auto';
  el.src = url;
  el.load();
  return [url, el]
}));
let voiceUntil = 0,
  neighborTime = 0,
  neighborTarget = null,
  neighborIndex = 0,
  neighborAt = 0;
let currentVoice = null,
  voiceDelay, voiceToken = 0;

function trackVoice(node) {
  sources.add(node);
  node.onended = () => sources.delete(node);
  return node
}

function silence() {
  voiceToken++;
  clearTimeout(voiceDelay);
  if (currentVoice) {
    currentVoice.pause();
    currentVoice = null
  }
  for (const node of sources) {
    try {
      node.stop()
    } catch {}
  }
  sources.clear();
  voiceUntil = 0
}

function primeSound() {
  unlock();
  for (const el of recordings.values()) {
    if (el.error) continue;
    el.muted = true;
    const attempt = el.play();
    el.pause();
    attempt?.catch(() => {})
  }
  window.removeEventListener('pointerdown', primeSound, true);
  window.removeEventListener('keydown', primeSound, true);
  window.removeEventListener('click', primeSound, true)
}
for (const type of ['pointerdown', 'keydown', 'click']) window.addEventListener(type, primeSound, true);

function speak(role, line) {
  if (muted || !ac) return;
  silence();
  const seller = role === 'seller',
    delay = seller ? .18 : 0;
  if (seller) spoonKnock();
  const custom = clips[role];
  if (custom) {
    const src = trackVoice(ac.createBufferSource());
    src.buffer = custom;
    src.connect(master);
    src.start(ac.currentTime + delay);
    voiceUntil = ac.currentTime + delay + custom.duration;
    return
  }
  const el = recordings.get(line[1]),
    id = voiceToken;
  if (el.error) {
    if ($('config').open) note('Missing ' + line[1] + ' — place it beside index.html.');
    return
  }
  currentVoice = el;
  const done = () => {
    if (id === voiceToken) currentVoice = null
  };
  el.onended = el.onerror = done;
  voiceDelay = setTimeout(() => {
    if (id !== voiceToken || muted) return;
    el.currentTime = 0;
    el.volume = .9;
    el.muted = false;
    el.play().catch(done)
  }, delay * 1000)
}

function callMerchant() {
  const line = calls[callIndex++ % calls.length];
  $('bubble').hidden = true;
  $('bubble').textContent = line[0];
  bubbleTime = 1.85;
  neighborTime = 0;
  neighborAt = dist + Math.max(54, speed * 2.9);
  speak('seller', line)
}

function neighborCall() {
  if (currentVoice || dist < neighborAt || bubbleTime > 0 || neighborTime > 0 || (ac && ac.currentTime <
      voiceUntil)) return;
  const side = neighborIndex % 2 ? 1 : -1;
  let target = null,
    nearest = Infinity;
  for (const b of blocks)
    for (const {
        person,
        side: s
      }
      of b.people) {
      const z = b.position.z + person.position.z;
      if (s === side && z < -9 && z > -36 && Math.abs(z + 23) < nearest) {
        target = person;
        nearest = Math.abs(z + 23)
      }
    }
  if (!target) return;
  const line = crowd[neighborIndex++ % crowd.length];
  neighborTarget = target;
  neighborTime = 1.8;
  neighborAt = dist + speed * (6 + Math.random() * 4);
  $('neighbor').textContent = line[0];
  speak('neighbors', line)
}

function showNeighbor(dt, running) {
  const el = $('neighbor');
  neighborTime = Math.max(0, neighborTime - dt);
  if (!running || !neighborTime || !neighborTarget) {
    el.hidden = true;
    return
  }
  const pt = neighborTarget.localToWorld(new T.Vector3(0, 1.93, 0)).project(camera);
  el.hidden = pt.z > 1 || Math.abs(pt.x) > 1.1 || pt.y > .88;
  if (el.hidden) return;
  const half = el.offsetWidth / 2 + 7;
  el.style.left = clamp((1 + pt.x) * innerWidth / 2, half, innerWidth - half) + 'px';
  el.style.top = Math.max(90, (1 - pt.y) * innerHeight / 2) + 'px'
}

function honk(bus) {
  const base = bus ? 262 : 395;
  for (const t of [0, .175])
    for (const ratio of [1, 1.255]) sound('triangle', base * ratio, base * ratio * .98, .23, .19, t)
}

function pickup(kind) {
  if (kind === 'coin') {
    combo++;
    coins++;
    const multiplier = Math.min(4, combo),
      value = 10 * multiplier;
    coinPoints += value;
    $('count').textContent = coins;
    $('mult').hidden = multiplier === 1;
    $('mult').textContent = 'x' + multiplier;
    const side = coins % 2 ? 1 : -1;
    const old = popups.findIndex(p => p.side === side);
    if (old !== -1) popups.splice(old, 1);
    popups.push({
      at: new T.Vector3(x, y + 1.65, 0).project(camera),
      life: 0,
      value,
      multiplier,
      side
    });
    const f = 860 * 2 ** (Math.min(12, combo - 1) / 12);
    sound('sine', f, f, .25, .32);
    sound('sine', f * 1.5, f * 1.51, .37, .23, .045);
    sound('sine', f * 2.8, f * 2.8, .13, .07)
  } else [523, 659, 784, 1046, 1568].forEach((f, i) => sound('sine', f, f * 1.008, .62, .22, i * .056))
}

function stepSound(metal) {
  sound('noise', metal ? 4200 : 1450, 300, .125, .24);
  sound('sine', metal ? 330 : 136, metal ? 190 : 70, .094, .16);
  if (metal) sound('triangle', 850, 842, .18, .052)
}
