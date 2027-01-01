// Build the street and start the animation loop.
'use strict';

for (let i = 0; i < 5; i++) {
  const b = street(i);
  streetLife(b, i);
  windows(b);
  blocks.push(b)
}
for (const runner of heroes) runner.contact = sampleRoll(runner);
reset();
resize();
window.onresize = resize;
let last = performance.now(),
  loadTime = 0;
// Reduce internal resolution on slower GPUs while retaining crisp HTML controls.
function adapt(seconds) {
  if (seconds > .25 || mode === 'paused') return;
  loadTime = clamp(loadTime + (seconds > .031 ? seconds : -.04), 0, 1);
  if (loadTime > .85 && renderer.getPixelRatio() > .72) {
    renderer.setPixelRatio(Math.max(.72, renderer.getPixelRatio() * .8));
    loadTime = 0
  }
}

function frame(now) {
  const elapsed = (now - last) / 1000;
  adapt(elapsed);
  let dt = clamp(elapsed, 0, .1);
  last = now;
  if (mode !== 'paused') {
    time += dt;
    if (mode === 'opening' && !document.hidden) {
      openingClock += Math.max(0, elapsed);
      if (openingClock >= .69 && !spotted) {
        spotted = true;
        callMerchant()
      }
      if (openingClock >= .87 && openingClock - elapsed < .87) sound('triangle', 310, 820, .21, .144);
      if (openingClock >= 2.2 - 1e-8) {
        mode = 'run';
        bubbleTime = 0;
        phase = 2.2 * 13;
        for (const o of items) o.position.z = o.openZ;
        for (let i = 0; i < blocks.length; i++) blocks[i].position.z = 11 - 24 * i;
        paving.offset.y = 0;
        merchant.root.position.set(-1.6, 0, 2.8);
        $('hud').hidden = $('pause').hidden = false;
        dt = 0
      }
    }
    if (mode === 'over') overTime += dt;
    for (let left = dt; left > 0 && mode === 'run';) {
      let sub = Math.min(left, 1 / 120);
      advance(sub);
      left -= sub
    }
    display(dt)
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame);
