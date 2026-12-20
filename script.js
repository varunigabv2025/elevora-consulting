const $ = selector => document.querySelector(selector);
const form = $('form');
const fields = form.elements;
const statusBox = $('[role=status]');
document.title = content.brand + ' ' + content.specialty;
$('footer .brand').innerHTML = $('header .brand').innerHTML;
document.querySelectorAll('[data-copy]').forEach(el => {
  el.textContent = content[el.dataset.copy];
});
$('#year').textContent = new Date().getFullYear();

const icons = [
  'M4 35V5M4 35H37M9 26L18 16L24 21L36 7M26 7H36V17',
  'M3 4H16V17H3ZM24 23H37V36H24ZM10 17V30H24M30 23V10H16',
  'M18 4A16 16 0 1 0 36 22H18ZM23 3V17H37A16 16 0 0 0 23 3Z',
  'M20 3L38 12L20 21L2 12ZM2 20L20 29L38 20M2 28L20 37L38 28'
];
content.services.forEach(([title,description], index) => {
  const card = document.createElement('a');
  card.href = '#contact';
  card.innerHTML = '<i aria-hidden="true">↗</i><svg aria-hidden="true" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path/></svg><h3></h3><p></p>';
  card.querySelector('path').setAttribute('d',icons[index % icons.length]);
  card.querySelector('h3').textContent = title;
  card.querySelector('p').textContent = description;
  fields.service.add(new Option(title,title));
  card.onclick = () => {
    fields.service.value = title;
    statusBox.textContent = '';
  };
  $('#cards').append(card);
});

function menu(open) {
  $('#links').classList.toggle('open',open);
  $('#menu').setAttribute('aria-expanded',String(open));
  $('#menu').textContent = open ? '×' : '☰';
}
$('#menu').onclick = () => menu(!$('#links').classList.contains('open'));
document.addEventListener('click', event => {
  if (!event.target.closest('#menu')) menu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && $('#links').classList.contains('open')) {
    menu(false);
    $('#menu').focus();
  }
});
function highlight() {
  const sections = [...document.querySelectorAll('main section')];
  const current = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2
    ? sections.at(-1) : sections.filter(s => s.getBoundingClientRect().top <= 125).at(-1) || sections[0];
  document.querySelectorAll('nav a').forEach(a => {
    if (a.hash === '#' + current.id) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll',highlight,{passive:true});
highlight();

const today = () => new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata'}).format(new Date());
function validate() {
  fields.date.min = today();
  for (const field of [fields.namedItem('name'), fields.business, fields.requirements]) {
    field.setCustomValidity(field.value && !field.value.trim() ? 'Please enter more than spaces.' : '');
  }
  const when = Date.parse(fields.date.value + 'T' + fields.time.value + '+05:30');
  fields.time.setCustomValidity(when <= Date.now() ? 'Choose a future date and time in India.' : '');
}
validate();
form.oninput = () => {
  statusBox.textContent = '';
  validate();
};
form.onsubmit = async event => {
  event.preventDefault();
  validate();
  if (!form.reportValidity() || form.getAttribute('aria-busy') === 'true') return;
  statusBox.className = 'wide';
  if (!/^https:\/\/formspree\.io\/f\/[a-z0-9]+$/i.test(content.endpoint)) {
    statusBox.textContent = 'Online booking is not connected yet. No request was sent.';
    return;
  }
  const data = new FormData(form);
  data.append('timezone','Asia/Kolkata (IST)');
  form.setAttribute('aria-busy','true');
  for (const el of fields) el.disabled = true;
  statusBox.textContent = 'Sending your request…';
  try {
    const response = await fetch(content.endpoint,{
      method:'POST',headers:{Accept:'application/json'},body:data,signal:AbortSignal.timeout(20000)
    });
    const result = await response.json();
    if (!response.ok || result.errors || result.error || result.ok === false) throw Error();
    form.reset();
    statusBox.classList.add('success');
    statusBox.textContent = 'Request received. We’ll confirm the consultation time by email.';
  } catch {
    statusBox.textContent = 'We couldn’t confirm delivery. Your details are still here. Please try again.';
  } finally {
    form.removeAttribute('aria-busy');
    for (const el of fields) el.disabled = false;
  }
};
