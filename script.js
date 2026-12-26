const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const candles = document.getElementById('candles');
for (let i = 0; i < 16; i++) {
  const candle = document.createElement('span');
  candle.className = 'candle';
  candle.style.setProperty('--x', (i < 8 ? 2 : 8) + (i % 8) * 12.5);
  candle.style.setProperty('--y', i < 8 ? 0 : 17);
  candle.style.zIndex = i < 8 ? '1' : '2';
  candle.style.setProperty('--blow-delay', `${(i % 8) * .045 + (i >= 8 ? .06 : 0)}s`);
  candle.innerHTML = '<span class="flame"></span><span class="smoke"></span>';
  candles.append(candle);
}
const candleElements = [...candles.children];
const scene = document.getElementById('cake-scene');
const candleStatus = document.getElementById('candle-status');
const message = document.getElementById('birthday-message');
let litCount = 0, messageShown = false, scrollPending = false, wishMade = false;
function lightCandles(count) {
  if (wishMade || count <= litCount) return;
  litCount = Math.max(litCount, count);
  candleElements.forEach((candle, i) => candle.classList.toggle('lit', i < litCount));
  if (litCount === 16) candleStatus.textContent = 'Все 16 горят. Желание уже можно загадывать ♡';
  else if (litCount) candleStatus.textContent = `Уже горят ${litCount} из 16 свечей. Листай ещё чуть-чуть…`;
}
function showMessage() {
  lightCandles(16);
  if (!messageShown) { messageShown = true; message.classList.add('visible'); }
}
function updateScroll() {
  scrollPending = false;
  const height = window.innerHeight;
  const rect = scene.getBoundingClientRect();
  const amount = Math.max(0, Math.min(1, (height * .87 - rect.top) / (height * .36)));
  lightCandles(Math.floor(amount * 16));
  if (amount >= 1) showMessage();
  const distance = document.documentElement.scrollHeight - height;
  document.getElementById('progress').style.width = `${distance > 0 ? Math.min(100, window.scrollY / distance * 100) : 0}%`;
}
window.addEventListener('scroll', () => { if (!scrollPending) { scrollPending = true; requestAnimationFrame(updateScroll); } }, { passive: true });
window.addEventListener('resize', updateScroll);
document.getElementById('wish-button').addEventListener('click', () => {
  if (wishMade) { burst('rain'); return; }
  // Keep the cake in view: no scrolling or focus changes during the wish.
  lightCandles(16);
  wishMade = true;
  candleElements.forEach(candle => candle.classList.add('blown'));
  candleStatus.textContent = 'Отправляем твоё желание во Вселенную…';
  burst('rain');
  window.setTimeout(() => {
    candleStatus.textContent = 'Свечи погасли. Пусть всё обязательно сбудется ♡';
    document.getElementById('cake').setAttribute('aria-label', 'Торт с шестнадцатью погасшими свечами');
    showMessage();
  }, reducedMotion ? 0 : 1250);
});
const canvas = document.getElementById('confetti');
const ctx = canvas.getContext('2d');
let particles = [], frame = null, previousTime = 0;
function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = window.innerWidth * dpr; canvas.height = window.innerHeight * dpr;
  if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
function burst(mode = 'burst') {
  if (reducedMotion || !ctx) return;
  const colors = ['#f8dce6', '#e798b5', '#ffffff', '#b95e80', '#171315'];
  for (let i = 0; i < 115; i++) {
    const side = i % 2;
    const angle = side ? Math.PI * 1.15 + Math.random() * 1.1 : -Math.PI * .5 + Math.random() * 1.1;
    const velocity = 5 + Math.random() * 8;
    const rain = mode === 'rain';
    particles.push({x: rain ? Math.random() * window.innerWidth : (side ? window.innerWidth : 0), y: rain ? -12 - Math.random() * window.innerHeight * .7 : window.innerHeight * .65, vx: rain ? (Math.random() - .5) * 1.6 : Math.cos(angle) * velocity, vy: rain ? 2 + Math.random() * 2 : Math.sin(angle) * velocity, gravity: rain ? .018 : .14, maxLife: rain ? 380 : 180, r: Math.random() * 6, spin: (Math.random() - .5) * .2, size: 4 + Math.random() * 6, color: colors[i % colors.length], life: 0});
  }
  particles = particles.slice(-345);
  if (!frame) { previousTime = performance.now(); frame = requestAnimationFrame(drawConfetti); }
}
function drawConfetti(time) {
  const delta = Math.min((time - previousTime) / 16.67, 2); previousTime = time;
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  particles = particles.filter(p => p.life < p.maxLife && p.y < window.innerHeight + 20);
  for (const p of particles) {
    p.x += p.vx * delta; p.y += p.vy * delta; p.vy += p.gravity * delta; p.vx *= .994; p.r += p.spin * delta; p.life += delta;
    ctx.save(); ctx.globalAlpha = Math.min(1, (p.maxLife - p.life) / 45); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.color; ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * .55); ctx.restore();
  }
  frame = particles.length ? requestAnimationFrame(drawConfetti) : null;
}
resizeCanvas(); window.addEventListener('resize', resizeCanvas);
document.getElementById('bless-button').addEventListener('click', () => {
  document.getElementById('bless-note').textContent = 'Благословение получено. Счастье, любовь и Ваня — при тебе ♡'; burst();
});
document.getElementById('final-confetti').addEventListener('click', burst);
const videos = [...document.querySelectorAll('video')];
document.querySelectorAll('.video-play').forEach(button => {
  const video = document.getElementById(button.dataset.video);
  button.addEventListener('click', async () => {
    videos.forEach(other => { if (other !== video) other.pause(); }); video.muted = false;
    try { await video.play(); button.hidden = true; }
    catch { button.querySelector('span:last-child').textContent = 'Нажми ▶ на панели видео'; button.style.pointerEvents = 'none'; }
  });
  video.addEventListener('play', () => { button.hidden = true; videos.forEach(other => { if (other !== video) other.pause(); }); });
  video.addEventListener('ended', () => { button.hidden = false; });
});
const videoObserver = new IntersectionObserver(entries => { entries.forEach(entry => { if (!entry.isIntersecting) entry.target.pause(); }); });
videos.forEach(video => videoObserver.observe(video));
document.addEventListener('visibilitychange', () => { if (document.hidden) videos.forEach(video => video.pause()); });
updateScroll();
