// ===== اختصارات =====
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const root = document.documentElement;
root.classList.add('js');

// ===== حفظ واسترجاع الإعدادات =====
const save = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const load = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };

// ===== الوضع الداكن =====
const cord = $('.cord'), string = $('.string');
function setTheme(dark) {
  root.classList.toggle('dark', dark);
  cord.setAttribute('aria-pressed', dark);
  save('theme', dark ? 'dark' : 'light');
}
setTheme(load('theme') === 'dark');
function toggleTheme() {
  const next = !root.classList.contains('dark');
  // انتقال دائري من مكان الحبل (لو المتصفح بيدعمه)
  if (!document.startViewTransition) return setTheme(next);
  const r = $('.knob').getBoundingClientRect();
  document.startViewTransition(() => setTheme(next)).ready.then(() => root.animate(
    { clipPath: [`circle(0 at ${r.x}px ${r.y}px)`, `circle(150% at ${r.x}px ${r.y}px)`] },
    { duration: 700, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' }
  ));
}

// ===== سحب الحبل =====
let startY = null, pulled = 0, base = 0;
cord.addEventListener('pointerdown', e => {
  startY = e.clientY; pulled = 0; base = string.offsetHeight;
  cord.setPointerCapture(e.pointerId);
});
cord.addEventListener('pointermove', e => {
  if (startY === null) return;
  pulled = Math.max(0, Math.min(e.clientY - startY, 80));
  string.style.height = base + pulled + 'px';
});
function release() {
  if (startY === null) return;
  startY = null;
  // ارتداد الحبل زي الزنبرك
  string.animate([{ height: base + pulled + 'px' }, { height: base - 15 + 'px' }, { height: base + 8 + 'px' }, { height: base + 'px' }], 500);
  string.style.height = '';
  if (pulled > 30) toggleTheme();
}
cord.addEventListener('pointerup', release);
cord.addEventListener('pointercancel', release);
// الضغطة العادية (أو Enter من الكيبورد) بتقلب الوضع برضه
cord.addEventListener('click', () => {
  if (pulled > 5) { pulled = 0; return; }
  string.animate({ height: [string.offsetHeight + 'px', string.offsetHeight + 40 + 'px', string.offsetHeight + 'px'] }, 350);
  toggleTheme();
});

// ===== تغيير اللغة (عربي / إنجليزي) =====
let lang = load('lang') || 'en';
function setLang(l) {
  lang = l;
  root.lang = l;
  root.dir = l === 'ar' ? 'rtl' : 'ltr';
  $$('[data-ar]').forEach(el => {
    el.dataset.en ??= el.textContent;           // احفظ النص الإنجليزي
    el.textContent = el.dataset[l];
  });
  $$('[data-ar-ph]').forEach(el => {
    el.dataset.enPh ??= el.placeholder;
    el.placeholder = l === 'ar' ? el.dataset.arPh : el.dataset.enPh;
  });
  $('.lang').textContent = l === 'ar' ? 'English' : 'عربي';
  save('lang', l);
}
setLang(lang);
$('.lang').onclick = () => setLang(lang === 'en' ? 'ar' : 'en');

// ===== النص المتحرك (Typing) =====
const words = {
  en: ['Web Developer', 'Software Engineer', 'ERP System Manager'],
  ar: ['مطور ويب', 'مهندس برمجيات', 'مدير نظام ERP']
};
let w = 0, c = 0, step = 1;
(function type() {
  const word = words[lang][w % 3];
  c += step;
  $('#typed').textContent = word.slice(0, c);
  let wait = step > 0 ? 90 : 45;
  if (c >= word.length) { step = -1; wait = 1500; }
  else if (c <= 0) { step = 1; w++; }
  setTimeout(type, wait);
})();

// ===== قائمة الموبايل =====
const nav = $('.nav nav'), burger = $('.burger');
burger.onclick = () => burger.setAttribute('aria-expanded', nav.classList.toggle('open'));
nav.onclick = () => nav.classList.remove('open');

// ===== شريط التقدم وتحديد القسم الحالي =====
addEventListener('scroll', () => {
  $('.progress').style.width = scrollY / (root.scrollHeight - innerHeight) * 100 + '%';
  let id = 'home';
  $$('section').forEach(s => { if (scrollY >= s.offsetTop - 200) id = s.id; });
  $$('.nav nav a').forEach(a => a.classList.toggle('active', a.hash === '#' + id));
}, { passive: true });

// ===== ظهور العناصر عند التمرير =====
const io = new IntersectionObserver(list => list.forEach(x => x.isIntersecting && x.target.classList.add('show')), { threshold: .15 });
$$('.reveal').forEach(el => io.observe(el));

// ===== تأثير 3D على الكروت والأزرار المغناطيسية (للماوس فقط) =====
if (matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) {
  const follow = (selector, apply, reset) => $$(selector).forEach(el => {
    el.onmousemove = e => {
      const r = el.getBoundingClientRect();
      apply(el, (e.clientX - r.left) / r.width - .5, (e.clientY - r.top) / r.height - .5);
    };
    el.onmouseleave = () => reset(el);
  });
  follow('.tilt', (el, x, y) => el.style.transform = `perspective(700px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg)`, el => el.style.transform = '');
  follow('.magnetic', (el, x, y) => el.style.translate = `${x * 12}px ${y * 10}px`, el => el.style.translate = '');
}

// ===== إرسال الفورم عن طريق الإيميل =====
$('form').onsubmit = e => {
  e.preventDefault();
  const f = new FormData(e.target);
  location.href = `mailto:abdomohamedabdo4444@gmail.com?subject=${encodeURIComponent('Message from ' + f.get('name'))}&body=${encodeURIComponent(f.get('msg'))}`;
};

// ===== الخلفية الحية: خيوط ضوء متحركة بألوان التدريج =====
const canvas = $('#bg'), ctx = canvas.getContext('2d');
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
let W, H;
function resize() {
  const d = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  canvas.width = W * d; canvas.height = H * d;
  ctx.setTransform(d, 0, 0, d, 0, 0);
}
addEventListener('resize', () => { resize(); if (still) draw(0); });
resize();

function draw(time) {
  const t = time / 1000, dark = root.classList.contains('dark');
  ctx.clearRect(0, 0, W, H);
  const g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, dark ? '#d61f38' : '#970e1d');
  g.addColorStop(1, dark ? '#4fae8e' : '#397764');
  ctx.strokeStyle = ctx.fillStyle = g;
  const lines = W < 700 ? 9 : 16;
  for (let i = 0; i < lines; i++) {
    // معادلة شكل الخيط: موجتين فوق بعض
    const y = x => H * (i + .5) / lines
      + Math.sin(x * .004 + t * .5 + i * .45) * 70
      + Math.sin(x * .009 - t * .3 + i) * 25;
    ctx.globalAlpha = dark ? .35 : .2;
    ctx.beginPath();
    for (let x = 0; x <= W + 12; x += 12) ctx.lineTo(x, y(x));
    ctx.stroke();
    // نقط منورة ماشية على الخيط
    ctx.globalAlpha = dark ? .9 : .55;
    for (let k = 0; k < 3; k++) {
      const x = (t * (30 + i * 4) + k * W / 3 + i * 97) % W;
      ctx.beginPath();
      ctx.arc(x, y(x), 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (!still) requestAnimationFrame(draw);
}
draw(0);
// لو الحركة متوقفة، أعد الرسم لما الوضع يتغير
if (still) new MutationObserver(() => draw(0)).observe(root, { attributeFilter: ['class'] });