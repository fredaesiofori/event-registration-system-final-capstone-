const API_BASE = "https://iuhpgheeee.execute-api.us-east-1.amazonaws.com/Prod";
document.getElementById('api-base-display').textContent = API_BASE;

// ── THEME ───────────────────────────────────────────────────
function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme === 'black' ? '' : theme);
  document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
  document.querySelector(`.theme-btn--${theme}`).classList.add('active');
  localStorage.setItem('tixora-theme', theme);
}

(function() {
  const saved = localStorage.getItem('tixora-theme') || 'black';
  setTheme(saved);
})();

// ── NAV SCROLL ──────────────────────────────────────────────
window.addEventListener('scroll', () => {
  document.getElementById('nav').classList.toggle('scrolled', window.scrollY > 40);
});

// ── SMOOTH SCROLL ───────────────────────────────────────────
function scrollToRegister() {
  document.getElementById('register').scrollIntoView({ behavior: 'smooth' });
}
function scrollToEvents() {
  document.getElementById('events').scrollIntoView({ behavior: 'smooth' });
}

// ── PARTICLES ───────────────────────────────────────────────
(function initParticles() {
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d');
  let particles = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < 60; i++) {
    particles.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 1.5 + 0.5,
      dx: (Math.random() - 0.5) * 0.3,
      dy: (Math.random() - 0.5) * 0.3,
      o: Math.random() * 0.4 + 0.1
    });
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(99,102,241,${p.o})`;
      ctx.fill();
      p.x += p.dx;
      p.y += p.dy;
      if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.dy *= -1;
    });
    requestAnimationFrame(draw);
  }
  draw();
})();

// ── ANIMATED COUNTERS ────────────────────────────────────────
function animateCounter(el, target, duration = 1800) {
  let start = 0;
  const step = timestamp => {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(ease * target).toLocaleString();
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = target.toLocaleString();
  };
  requestAnimationFrame(step);
}

const observer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      const target = parseInt(e.target.dataset.count);
      animateCounter(e.target, target);
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('[data-count]').forEach(el => observer.observe(el));

// ── HERO TICKET MOUSE TILT ───────────────────────────────────
const heroTicket = document.getElementById('hero-ticket');
if (heroTicket) {
  document.addEventListener('mousemove', e => {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const rx = ((e.clientY - cy) / cy) * -8;
    const ry = ((e.clientX - cx) / cx) * 8;
    heroTicket.querySelector('.ticket-3d__inner').style.transform =
      `rotateX(${rx}deg) rotateY(${ry}deg)`;
  });
}

// ── LOAD EVENTS ──────────────────────────────────────────────
async function loadEvents() {
  const grid = document.getElementById('events-grid');
  try {
    const res = await fetch(`${API_BASE}/events`);
    const data = await res.json();

    if (!data.length) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--muted);padding:40px">No events available yet.</div>`;
      return;
    }

    grid.innerHTML = data.map(ev => `
      <div class="event-card" onclick="fillEvent('${ev.eventId}','${escHtml(ev.name || ev.eventId)}')">
        <div class="event-card__badge">Live Event</div>
        <div class="event-card__title">${escHtml(ev.name || ev.eventId)}</div>
        <div class="event-card__id">${ev.eventId}</div>
        <button class="event-card__btn">Register →</button>
      </div>
    `).join('');
  } catch {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--muted);padding:40px">Could not load events.</div>`;
  }
}

function fillEvent(id, name) {
  document.getElementById('reg-eventId').value = id;
  document.getElementById('reg-eventName').value = name;
  scrollToRegister();
}

function escHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

loadEvents();

// ── REGISTER ─────────────────────────────────────────────────
async function register(e) {
  if (e) e.preventDefault();

  const eventId   = document.getElementById('reg-eventId').value.trim();
  const eventName = document.getElementById('reg-eventName').value.trim();
  const email     = document.getElementById('reg-email').value.trim();
  const statusEl  = document.getElementById('reg-status');
  const btn       = document.getElementById('reg-btn');

  hideStatus(statusEl);

  if (!eventId || !eventName || !email) {
    showStatus(statusEl, '⚠️ Please fill in all fields.', 'err');
    return;
  }

  setLoading(btn, true);

  try {
    const res  = await fetch(`${API_BASE}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventId, eventName, email })
    });
    const data = await res.json();

    if (res.ok) {
      showTicket(eventName, email, data.registrationId);
      launchConfetti();
      document.getElementById('lookup-email').value = email;
    } else {
      showStatus(statusEl, `❌ ${data.message || 'Registration failed.'}`, 'err');
    }
  } catch {
    showStatus(statusEl, '❌ Could not reach the API.', 'err');
  } finally {
    setLoading(btn, false);
  }
}

// ── TICKET REVEAL ────────────────────────────────────────────
function showTicket(eventName, email, registrationId) {
  document.getElementById('register-card').hidden = true;
  const reveal = document.getElementById('ticket-reveal');
  reveal.hidden = false;

  document.getElementById('tp-event').textContent = eventName;
  document.getElementById('tp-email').textContent = email;
  document.getElementById('tp-id').textContent = `ID: ${registrationId}`;
  document.getElementById('tp-date').textContent = `Registered: ${new Date().toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' })}`;

  // Simple QR placeholder
  document.getElementById('tp-qr').innerHTML = `
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
      <rect x="2" y="2" width="18" height="18" rx="2" stroke="#312e81" stroke-width="2"/>
      <rect x="7" y="7" width="8" height="8" fill="#312e81"/>
      <rect x="28" y="2" width="18" height="18" rx="2" stroke="#312e81" stroke-width="2"/>
      <rect x="33" y="7" width="8" height="8" fill="#312e81"/>
      <rect x="2" y="28" width="18" height="18" rx="2" stroke="#312e81" stroke-width="2"/>
      <rect x="7" y="33" width="8" height="8" fill="#312e81"/>
      <rect x="28" y="28" width="4" height="4" fill="#312e81"/>
      <rect x="36" y="28" width="4" height="4" fill="#312e81"/>
      <rect x="28" y="36" width="4" height="4" fill="#312e81"/>
      <rect x="36" y="36" width="4" height="4" fill="#312e81"/>
      <rect x="32" y="32" width="4" height="4" fill="#312e81"/>
    </svg>`;

  reveal.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function resetForm() {
  document.getElementById('register-card').hidden = false;
  document.getElementById('ticket-reveal').hidden = true;
  document.getElementById('reg-form').reset();
  hideStatus(document.getElementById('reg-status'));
}

// ── LOOKUP ───────────────────────────────────────────────────
async function lookupRegistrations() {
  const email  = document.getElementById('lookup-email').value.trim();
  const listEl = document.getElementById('registrations-list');
  const btn    = document.getElementById('lookup-btn');

  if (!email) {
    listEl.innerHTML = `<div class="empty-state"><div class="empty-state__icon">📭</div><div class="empty-state__text">Enter an email to search</div></div>`;
    return;
  }

  setLoading(btn, true);
  listEl.innerHTML = `<div class="empty-state"><div class="empty-state__icon">🔍</div><div class="empty-state__text">Searching…</div></div>`;

  try {
    const res  = await fetch(`${API_BASE}/registrations/${encodeURIComponent(email)}`);
    const data = await res.json();

    if (!res.ok) {
      listEl.innerHTML = `<div class="empty-state"><div class="empty-state__icon">⚠️</div><div class="empty-state__text">Error fetching registrations.</div></div>`;
      return;
    }

    if (!data.length) {
      listEl.innerHTML = `<div class="empty-state"><div class="empty-state__icon">🎫</div><div class="empty-state__text">No registrations found for this email.</div></div>`;
      return;
    }

    listEl.innerHTML = data.map(r => `
      <div class="reg-ticket" id="row-${r.registrationId}">
        <div class="reg-ticket__icon">🎟️</div>
        <div class="reg-ticket__info">
          <div class="reg-ticket__name">${escHtml(r.eventName)}</div>
          <div class="reg-ticket__meta">${r.registrationId} · ${new Date(r.registeredAt).toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'})}</div>
        </div>
        <button class="reg-ticket__cancel" onclick="cancelRegistration('${r.registrationId}')">Cancel</button>
      </div>
    `).join('');
  } catch {
    listEl.innerHTML = `<div class="empty-state"><div class="empty-state__icon">⚠️</div><div class="empty-state__text">Could not reach the API.</div></div>`;
  } finally {
    setLoading(btn, false);
  }
}

// ── CANCEL ───────────────────────────────────────────────────
async function cancelRegistration(id) {
  const row = document.getElementById(`row-${id}`);
  if (!confirm('Cancel this registration?')) return;

  row.style.opacity = '0.4';
  row.style.pointerEvents = 'none';

  try {
    const res  = await fetch(`${API_BASE}/registration/${id}`, { method: 'DELETE' });
    const data = await res.json();

    if (res.ok) {
      row.style.transition = 'all 0.4s ease';
      row.style.transform = 'translateX(100%)';
      row.style.opacity = '0';
      setTimeout(() => row.remove(), 400);
    } else {
      row.style.opacity = '1';
      row.style.pointerEvents = 'auto';
      alert(data.message || 'Could not cancel registration.');
    }
  } catch {
    row.style.opacity = '1';
    row.style.pointerEvents = 'auto';
    alert('Could not reach the API.');
  }
}

// ── HELPERS ──────────────────────────────────────────────────
function setLoading(btn, loading) {
  btn.disabled = loading;
  const text   = btn.querySelector('.btn__text');
  const loader = btn.querySelector('.btn__loader');
  if (text)   text.hidden = loading;
  if (loader) loader.hidden = !loading;
}

function showStatus(el, msg, type) {
  el.textContent = msg;
  el.className = `form-status ${type}`;
  el.hidden = false;
}

function hideStatus(el) {
  el.hidden = true;
  el.className = 'form-status';
}

// ── CONFETTI ─────────────────────────────────────────────────
function launchConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  const ctx    = canvas.getContext('2d');
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ['#6366f1','#8b5cf6','#06b6d4','#10b981','#f59e0b','#ef4444','#ec4899'];
  const pieces = Array.from({ length: 120 }, () => ({
    x: Math.random() * canvas.width,
    y: -10,
    w: Math.random() * 10 + 4,
    h: Math.random() * 6 + 3,
    color: colors[Math.floor(Math.random() * colors.length)],
    rot: Math.random() * 360,
    drot: (Math.random() - 0.5) * 6,
    dy: Math.random() * 3 + 2,
    dx: (Math.random() - 0.5) * 2
  }));

  let frame;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;
    pieces.forEach(p => {
      if (p.y > canvas.height + 20) return;
      alive = true;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot * Math.PI / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
      p.y += p.dy;
      p.x += p.dx;
      p.rot += p.drot;
    });
    if (alive) frame = requestAnimationFrame(draw);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  if (frame) cancelAnimationFrame(frame);
  draw();
}
