// Particles, floating damage numbers and screen shake — pure juice, no rules.
export const fx = { particles: [], floaters: [], shakeUntil: 0, shakeMag: 0 };

export function burst(x, y, colour, n = 16, speed = 220) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.3 + Math.random() * 0.7);
    fx.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
      life: 0.55 + Math.random() * 0.4, age: 0, colour,
      size: 2.5 + Math.random() * 4,
    });
  }
}

export function floater(x, y, text, colour = '#ffffff', size = 34) {
  fx.floaters.push({ x, y, text, colour, size, age: 0, life: 1.05 });
}

export function shake(now, mag = 8) {
  fx.shakeUntil = now + 0.32;
  fx.shakeMag = mag;
}

export function updateFx(dt) {
  for (const p of fx.particles) {
    p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt;
  }
  fx.particles = fx.particles.filter((p) => p.age < p.life);
  for (const f of fx.floaters) { f.age += dt; f.y -= 52 * dt; }
  fx.floaters = fx.floaters.filter((f) => f.age < f.life);
}

export function drawFx(ctx, now) {
  for (const p of fx.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.colour;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const f of fx.floaters) {
    const t = f.age / f.life;
    ctx.globalAlpha = t < 0.15 ? t / 0.15 : 1 - Math.max(0, (t - 0.6) / 0.4);
    ctx.font = `900 ${f.size}px "Trebuchet MS", sans-serif`;
    ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(10,6,20,0.85)';
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.colour;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
  void now;
}

export function shakeOffset(now) {
  if (now >= fx.shakeUntil) return [0, 0];
  const k = (fx.shakeUntil - now) / 0.32;
  return [(Math.random() - 0.5) * 2 * fx.shakeMag * k,
          (Math.random() - 0.5) * 2 * fx.shakeMag * k];
}
