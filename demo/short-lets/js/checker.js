// Osa Court date checker: total = nightly from-price x nights; caution fee shown separately (refundable).
(() => {
  const $ = id => document.getElementById(id);
  const WA = 'https://wa.me/2348000000000?text=';
  const CAUTION = 50000;
  const naira = n => '₦' + n.toLocaleString('en-NG');
  const fmt = d => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
  const parse = v => { const [y, m, d] = v.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };

  // default check-in: tomorrow (local date)
  const t = new Date(); t.setDate(t.getDate() + 1);
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  if (!$('checkin').value) $('checkin').value = iso(t);
  $('checkin').min = iso(new Date());

  function update() {
    const opt = $('unit').selectedOptions[0];
    const price = +opt.dataset.price, cap = +opt.dataset.cap, name = opt.dataset.name;
    const nights = Math.max(1, Math.floor(+$('nights').value) || 1);
    const guests = Math.max(1, Math.floor(+$('guests').value) || 1);
    const total = price * nights;
    $('calc').textContent = `${nights} night${nights > 1 ? 's' : ''}`;
    $('rate').textContent = `${naira(price)} a night`;
    $('total').textContent = naira(total);

    const warns = [];
    let dates = 'my dates';
    if ($('checkin').value) {
      const ci = parse($('checkin').value);
      const co = new Date(ci.getTime() + nights * 86400000);
      $('checkout').textContent = `${fmt(co)} by 12 noon`;
      dates = `${fmt(ci)} to ${fmt(co)}`;
      const day = ci.getUTCDay();
      if ((day === 5 || day === 6) && nights < 2) warns.push('Friday and Saturday check-ins need 2 nights.');
    } else {
      $('checkout').textContent = 'Pick a date';
    }
    if (guests > cap) warns.push(`The ${name.toLowerCase()} sleeps ${cap}. Pick a bigger apartment.`);
    $('warn').textContent = warns.join(' ');
    $('warn').hidden = !warns.length;

    const msg = `Hello Osa Court, is the ${name} free from ${dates} (${nights} night${nights > 1 ? 's' : ''}) for ${guests} guest${guests > 1 ? 's' : ''}? ` +
      `Your site shows ${naira(total)} plus the ${naira(CAUTION)} refundable caution fee.`;
    $('send').href = WA + encodeURIComponent(msg);
  }
  ['unit', 'checkin', 'nights', 'guests'].forEach(id => { $(id).addEventListener('input', update); $(id).addEventListener('change', update); });
  $('check').addEventListener('submit', e => e.preventDefault());

  // "Check dates for this one": set the apartment, then go to the checker
  document.querySelectorAll('[data-unit]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    $('unit').value = a.dataset.unit; update();
    $('check').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    $('checkin').focus({ preventScroll: true });
  }));
  update();

  // gallery arrows
  const g = $('gal'), step = k => g.scrollBy({ left: k * g.clientWidth * 0.8, behavior: 'smooth' });
  $('prev').onclick = () => step(-1); $('next').onclick = () => step(1);
  g.addEventListener('keydown', e => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });

  // one fade-up per section
  const io = 'IntersectionObserver' in window && new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('.reveal').forEach(el => io ? io.observe(el) : el.classList.add('in'));
})();
