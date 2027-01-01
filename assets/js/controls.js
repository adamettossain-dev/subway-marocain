// Keyboard, touch controls and optional audio uploads.
'use strict';

function action(key) {
  if (mode === 'opening') return;
  if (mode !== 'run') {
    if (key === 'Enter' || key === 'Space' || (key === 'Escape' && mode === 'paused')) play();
    return
  }
  if (key === 'KeyE') activate();
  let dir = key === 'ArrowLeft' ? -1 : key === 'ArrowRight' ? 1 : 0;
  if (dir && Math.abs(lane + dir) <= 1) {
    lane += dir;
    sound('noise', 450, 3500, .27, .36, 0, .85 * dir)
  }
  if ((key === 'Space' || key === 'ArrowUp') && grounded && !roll) {
    vy = 10.9;
    grounded = false;
    sound('triangle', 285, 1070, .285, .31)
  }
  if (key === 'ArrowDown' && !roll) {
    roll = .55;
    if (!grounded) vy = -17;
    sound('noise', 890, 104, .4, .54);
    sound('noise', 340, 120, .32, .44, .197);
    sound('sine', 142, 61, .39, .23)
  }
  if (key === 'Escape') stop('paused')
}
const defaults = {
  KeyE: ['KeyE'],
  ArrowLeft: ['ArrowLeft', 'KeyA'],
  ArrowRight: ['ArrowRight', 'KeyD'],
  ArrowUp: ['ArrowUp', 'KeyW', 'Space'],
  ArrowDown: ['ArrowDown', 'KeyS']
};
const names = {
  KeyE: 'Activate skateboard',
  ArrowLeft: 'Move left',
  ArrowRight: 'Move right',
  ArrowUp: 'Jump',
  ArrowDown: 'Roll / Duck'
};
const config = $('config'),
  storageKey = 'medina.controls.v1';
let bindings = JSON.parse(JSON.stringify(defaults)),
  capture = null;
try {
  const data = JSON.parse(localStorage.getItem(storageKey));
  const codes = Object.keys(defaults).flatMap(k => data?.[k]);
  if (Object.keys(defaults).every(k => Array.isArray(data?.[k]) && data[k].length === defaults[k]
    .length) &&
    codes.every(c => typeof c === 'string' && /^[a-z0-9]+$/i.test(c)) && new Set(codes).size === codes
    .length) {
    for (const k of Object.keys(defaults)) bindings[k] = data[k]
  }
} catch {}

function keyLabel(code) {
  return ({
    ArrowUp: '↑',
    ArrowLeft: '←',
    ArrowDown: '↓',
    ArrowRight: '→',
    ControlLeft: 'L Ctrl',
    ControlRight: 'R Ctrl',
    ShiftLeft: 'L Shift',
    ShiftRight: 'R Shift',
    AltLeft: 'L Alt',
    AltRight: 'R Alt',
    Backquote: '`',
    Slash: '/',
    Backslash: '\\',
    Minus: '-',
    Equal: '=',
    BracketLeft: '[',
    BracketRight: ']',
    Semicolon: ';',
    Comma: ',',
    Period: '.',
    Quote: "'"
  })[code] || code.replace(/^(Key|Digit)/, '')
}

function drawKeys(message =
  'Select a key, then press its replacement. Assigning a key already in use swaps the two.') {
  capture = null;
  $('hint').textContent = message;
  $('slots').replaceChildren();
  for (const [act, codes] of Object.entries(bindings)) {
    const row = document.createElement('div'),
      keys = document.createElement('div');
    row.className = 'slotRow';
    row.textContent = names[act];
    row.append(keys);
    $('slots').append(row);
    codes.forEach((code, i) => {
      const btn = document.createElement('button');
      keys.append(btn);
      btn.textContent = keyLabel(code);
      btn.setAttribute('aria-label', names[act] + ' · ' + code);
      btn.onclick = () => {
        if (capture) {
          capture.btn.classList.remove('listening');
          capture.btn.textContent = keyLabel(bindings[capture.act][capture.i])
        }
        capture = {
          act,
          i,
          btn
        };
        btn.textContent = '…';
        btn.classList.add('listening');
        $('hint').textContent = 'Press a key for ' + names[act].toLowerCase() +
          '. Click outside the slot to cancel.'
      }
    })
  }
  $('skateKey').textContent = keyLabel(bindings.KeyE[0]);
  const labels = document.querySelectorAll('footer kbd');
  [bindings.ArrowLeft[0], bindings.ArrowRight[0], bindings.ArrowUp[0], bindings.ArrowUp[2], bindings
    .ArrowDown[0]
  ].forEach((key, i) => labels[i].textContent = keyLabel(key))
}

function saveKeys() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(bindings));
    drawKeys('Controls saved on this device. Select another key to change it.')
  } catch {
    drawKeys('Storage is unavailable. Changes apply in this tab only.')
  }
}
drawKeys();
$('defaults').onclick = () => {
  bindings = JSON.parse(JSON.stringify(defaults));
  saveKeys()
};
$('settings').onclick = () => {
  drawKeys();
  config.showModal();
  config.scrollTop = 0
};
$('closeConfig').onclick = $('done').onclick = () => config.close();
config.addEventListener('pointerdown', e => {
  if (capture && !e.target.closest('.slotRow button')) drawKeys();
  if (e.target === config) {
    const r = config.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      config.close()
  }
});
window.onkeydown = e => {
  const code = e.code;
  if (config.open) {
    if (!capture) return;
    e.preventDefault();
    if (!code || code === 'Unidentified' || e.repeat) return;
    const {
      act,
      i
    } = capture, prev = bindings[act][i];
    for (const keys of Object.values(bindings)) {
      const old = keys.indexOf(code);
      if (old >= 0) keys[old] = prev
    }
    bindings[act][i] = code;
    saveKeys();
    return
  }
  if (e.target.tagName === 'BUTTON' && ['Space', 'Enter'].includes(code)) return;
  const mapped = mode === 'run' && Object.keys(bindings).find(k => bindings[k].includes(code));
  if (mapped) {
    e.preventDefault();
    if (!e.repeat) action(mapped);
    return
  }
  if (code === 'KeyM' && !e.repeat) {
    $('mute').click();
    return
  }
  if (code === 'Escape' || (mode !== 'run' && ['Enter', 'Space'].includes(code))) {
    e.preventDefault();
    if (!e.repeat) action(code)
  }
};
// Recordings and decoded files never leave this page.
let recording = null,
  requesting = false,
  recordToken = 0;

function stopMic(discard = false) {
  const r = recording;
  if (!r) return;
  r.discard = discard;
  clearTimeout(r.timer);
  if (r.rec.state !== 'inactive') r.rec.stop();
  r.stream.getTracks().forEach(track => track.stop());
  r.btn.textContent = 'Mic';
  r.btn.removeAttribute('id');
  recording = null;
  updateMix()
}

function note(text) {
  $('clipNote').textContent = text
}
config.onclose = () => {
  note('Preview either voice with the play buttons.');
  capture = null;
  recordToken++;
  stopMic(true);
  silence();
  $('settings').blur()
};
for (const role of ['seller', 'neighbors']) {
  const title = role === 'seller' ? 'Moul L-7anout' : 'Neighbors',
    row = document.createElement('div');
  row.className = 'clipRow';
  row.innerHTML = '<label>' + title +
    '<small>External MP3s</small></label><input hidden type="file" accept=".mp3,.wav,audio/mpeg,audio/wav"><button>Upload</button><button>Mic</button><button><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 2 18 10 4 18Z"/></svg></button><button hidden>×</button>';
  $('clipRows').append(row);
  const file = row.querySelector('input'),
    status = row.querySelector('small'),
    [upload, mic, preview, clear] = row.querySelectorAll('button');
  for (const [i, b] of [upload, mic, preview, clear].entries()) b.setAttribute('aria-label', ['Upload',
    'Record', 'Preview', 'Remove'
  ][i] + ' ' + title + ' clip');
  let version = 0,
    previewIndex = 0;
  async function loadClip(blob, name) {
    unlock();
    const token = ++version;
    try {
      if (!ac || blob.size > 20 * 1024 * 1024) throw Error();
      const buffer = await ac.decodeAudioData(await blob.arrayBuffer());
      if (token !== version) return;
      clips[role] = buffer;
      status.textContent = name;
      clear.hidden = false;
      note(title + ' clip ready. Press play to preview.')
    } catch {
      if (token === version) note('Could not read this clip. Try an MP3 or WAV under 20 MB.')
    }
  }
  upload.onclick = () => {
    if (!recording) {
      unlock();
      file.click()
    }
  };
  file.onchange = () => {
    const f = file.files[0];
    if (f) loadClip(f, f.name);
    file.value = ''
  };
  preview.onclick = () => {
    if (recording || requesting) return;
    unlock();
    if (muted) {
      note('Sound is muted. Unmute on the home screen to preview.');
      return
    }
    const list = role === 'seller' ? calls : crowd,
      line = list[previewIndex++ % list.length];
    note(clips[role] ? 'Playing your ' + title + ' clip.' : title + ' — ' + line[0]);
    speak(role, line)
  };
  clear.onclick = () => {
    version++;
    silence();
    clips[role] = null;
    clear.hidden = true;
    status.textContent = 'External MP3s';
    note('External MP3 selection restored.')
  };
  mic.hidden = !(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
  mic.onclick = async () => {
    if (recording) {
      if (recording.btn === mic) stopMic();
      return
    }
    if (requesting) return;
    silence();
    unlock();
    requesting = true;
    updateMix();
    const id = ++recordToken;
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: true
      });
      if (!config.open || recordToken !== id) {
        stream.getTracks().forEach(track => track.stop());
        return
      }
      const rec = new MediaRecorder(stream),
        parts = [],
        session = {
          stream,
          rec,
          btn: mic
        };
      rec.ondataavailable = e => parts.push(e.data);
      rec.onstop = () => {
        if (!session.discard) loadClip(new Blob(parts, {
          type: rec.mimeType
        }), 'Mic recording')
      };
      rec.start();
      recording = session;
      mic.id = 'recording';
      mic.textContent = 'Stop';
      note('Recording ' + title + '… Press Stop when finished.');
      session.timer = setTimeout(() => stopMic(), 8000)
    } catch {
      stream?.getTracks().forEach(track => track.stop());
      note('Microphone unavailable. You can still upload a voice clip.')
    } finally {
      requesting = false;
      updateMix()
    }
  }
}
let touch, lastTap;
$('view').onpointerdown = e => {
  touch = [e.clientX, e.clientY];
  e.target.setPointerCapture(e.pointerId)
};
$('view').onpointermove = e => {
  if (!touch) return;
  let dx = e.clientX - touch[0],
    dy = e.clientY - touch[1];
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
  lastTap = null;
  action('Arrow' + (Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 'Right' : 'Left' : dy > 0 ? 'Down' : 'Up'));
  touch = null
};
$('view').onpointerup = e => {
  if (touch && mode === 'run') {
    const now = performance.now();
    if (lastTap && now - lastTap.t < 330 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) <
      65) {
      activate();
      lastTap = null
    } else lastTap = {
      t: now,
      x: e.clientX,
      y: e.clientY
    }
  }
  touch = null
};
window.onpointercancel = () => {
  touch = lastTap = null
};
