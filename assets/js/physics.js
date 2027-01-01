// Movement and collision checks.
'use strict';

// Run physics in small time steps so fast vehicles cannot skip a collision.
function rampHeight(o, playerZ = 0) {
  const rampStartZ = -(o.position.z + o.half + o.ramp);
  return o.deck * clamp((playerZ - rampStartZ) / o.ramp, 0, 1)
}

function moveEvent(o, step) {
  const z = o.position.z += step * (1 + o.travel);
  if (o.travel && o.deck) {
    const near = z + o.half + o.ramp;
    if (!o.honked && near > -27) {
      o.honked = true;
      honk(o.kind === 'bus')
    }
    o.lamps.visible = near < 4 && Math.sin(time * 17) > -.22
  } else if (o.kind === 'barrel' || o.kind === 'tire' || o.kind === 'cart') {
    const f = clamp(z / (o.kind === 'cart' ? 32 : 24), -1, 1);
    o.position.x = T.MathUtils.lerp(o.target, (f < 0 ? -6 : 6) * o.dir, Math.abs(f));
    if (o.kind !== 'cart') o.rotation.z = -o.position.x / .6;
    else o.feet.forEach((foot, i) => foot.position.x = -1.22 + .21 * Math.sin(phase * .8 + i * pi))
  } else if (o.kind === 'awning') {
    // Swing toward the runner, settling low as the lane reaches the player.
    o.canopy.rotation.x = .91 * Math.sin(z * .195)
  }
  return z
}

function bump(o, dx) {
  if (o.passed) return;
  if (skating > 0) {
    skating = 0;
    broken = 1.15;
    shake = .116;
    o.passed = true;
    o.visible = false;
    burst(x, y + .31, 0, 29);
    sound('triangle', 480, 74, .29, .46);
    sound('sine', 180, 48, .34, .38);
    return
  }
  if (dx > 1.16 && stumble <= 0) {
    o.passed = true;
    stumble = 1.05;
    merchant.root.position.set(x < 0 ? 2.9 : -2.9, 0, 4.4)
    chaseTime = 0;
    shake = .095;
    burst(x, y + .7, 0);
    lane = clamp(Math.round(o.position.x / 3) + Math.sign(x - o.position.x), -1, 1);
    callMerchant()
  } else stop('over')
}

function advance(dt) {
  boost = Math.max(0, boost - dt);
  broken = Math.max(0, broken - dt);
  skating = skating <= dt + 1e-8 ? 0 : skating - dt;
  if (skating && grounded) {
    trail -= dt;
    if (trail <= 0) {
      for (let s of [-1, 1]) burst(x + s * .392, y + .112, .677, 1);
      trail = .042
    }
  }
  for (const b of blocks)
    if (b.position.z >= 35) b.position.z -= 120;
  roll = roll <= dt + 1e-8 ? 0 : roll - dt;
  land = Math.max(0, land - dt);
  stumble = Math.max(0, stumble - dt);
  tea = Math.max(0, tea - dt);
  const tuck = smoothstep(Math.min(roll, .55 - roll), 0, .105);
  hitboxHeight = 2.32 - .8 * tuck;
  const cruise = 10 + 17 * difficulty();
  speed = damp(speed, cruise * (skating ? 1.19 : 1) * (stumble ? .68 : 1) + boost * 8, 8, dt);
  const step = speed * dt;
  dist += step;
  chaseTime += dt;
  x = damp(x, lane * 3, 17, dt);
  bank = damp(bank, (x - lane * 3) * .114, 14, dt);
  const prevPhase = phase;
  phase += dt * (9 + speed * .33);
  for (let b of blocks) b.position.z += step;
  paving.offset.y = (paving.offset.y + step / 9) % 1;
  floor = 0;
  let support = null;
  for (const o of items) {
    const z = moveEvent(o, step);
    if (!o.deck || o.passed || Math.abs(x - o.position.x) > 1.39 || z < -o.half - o.ramp || z > o.half)
      continue;
    const top = rampHeight(o);
    // Use the identical height for the support and side-impact decision.
    // The entry allowance covers lateral approaches and a full high-speed step.
    if (y < top - .58) {
      bump(o, Math.abs(x - o.position.x));
      if (mode !== 'run') return;
      continue
    }
    if (top >= floor) {
      floor = top;
      support = o
    }
  }
  vy -= 27 * dt;
  y += vy * dt;
  if (y <= floor + .001) {
    if (!grounded && vy < -3) {
      land = .24;
      shake = .053;
      sound('sine', 127, 57, .17, .23);
      stepSound(floor > 0)
    }
    y = floor;
    vy = 0;
    grounded = true;
    if (support && floor >= support.deck && !support.boosted) {
      support.boosted = true;
      boost = .36;
      burst(x, y + .08, .5, 5)
    }
  } else grounded = false;
  const climbing = grounded && support && floor < support.deck;
  slopeAngle = damp(slopeAngle, climbing ? Math.atan2(support.deck, support.ramp) : 0, 25, dt);
  if (grounded && !roll && !skating && Math.floor(prevPhase / pi) !== Math.floor(phase / pi)) stepSound(
    floor > .05);
  for (let i = items.length - 1; i >= 0; i--) {
    let o = items[i],
      z = o.position.z,
      dx = Math.abs(o.position.x - x);
    if (z > (o.deck ? 20 : 14)) {
      recycle(i);
      continue
    }
    if (o.deck || o.passed) continue;
    if (o.kind === 'barrel' || o.kind === 'tire' || o.kind === 'cart') {
      const cart = o.kind === 'cart';
      if (dx < (cart ? 1.66 : .87) && Math.abs(z) < .795 && y < (cart ? 2.12 : 1.16)) bump(o, cart ? 0 :
        dx)
    } else if (o.kind === 'jump' || o.kind === 'roll' || o.kind === 'awning') {
      const bottom = o.kind === 'awning' ? 3.08 - 1.275 * Math.cos(o.canopy.rotation.x) : 1.73;
      if (dx < 1.45 && Math.abs(z) < .51 && (o.kind === 'jump' ? y < 1.02 : y < 3.15 && y +
          hitboxHeight > bottom)) bump(o, dx)
    } else {
      // Count a missed pickup exactly once, after the entire pickup window has passed.
      if (o.kind === 'coin' && z >= .7) {
        o.passed = true;
        if (!o.covered) {
          combo = 0;
          $('mult').hidden = true
        }
        continue
      }
      if (o.kind === 'coin' && tea && z > -8 && z < 1) {
        o.position.x = damp(o.position.x, x, 14, dt);
        o.base = damp(o.base, y + 1, 14, dt);
        dx = Math.abs(o.position.x - x)
      }
      if (dx < .8 && Math.abs(z) < .7 && o.base > y - .27 && o.base < y + hitboxHeight + .22) {
        // Parallel alternatives in the same row count as a single opportunity.
        if (o.kind === 'coin')
          for (const other of items) {
            if (other.kind === 'coin' && Math.abs(other.position.x - o.position.x) > 1.5 && Math.abs(
                other.position.z - z) < 1.1) other.covered = true
          }
        pickup(o.kind);
        if (o.kind === 'atay') tea = 8;
        else if (o.kind === 'skate') stock++
        burst(o.position.x, o.base, z, o.kind === 'coin' ? 7 : 20);
        recycle(i)
      }
    }
    if (mode !== 'run') return
  }
  next -= step;
  if (next < 98) row();
  neighborCall()
}
