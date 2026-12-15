/* Background effect. Same settings as before; skipped when the visitor asks for less motion. */
addEventListener('DOMContentLoaded', () => {
  const el = document.getElementById('liquid');
  if (!el || typeof LiquidEther === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  setTimeout(() => {
    try { new LiquidEther(el, { colors: ['#5227FF', '#6a9ef5', '#e5eeff'], mouseForce: 12, isBounce: true, cursorSize: 150, autoSpeed: 0.1 }); } catch (e) { console.warn(e); }
  }, 100);
});
