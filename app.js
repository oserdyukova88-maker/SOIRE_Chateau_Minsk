const config = window.SOIREE_CONFIG || {};

// Transparent nav after scroll
const nav = document.querySelector('.nav');
const updateNav = () => nav.classList.toggle('scrolled', window.scrollY > 50);
updateNav();
window.addEventListener('scroll', updateNav, { passive: true });

// Preserve UTM tags
const qs = new URLSearchParams(location.search);
['utm_source','utm_medium','utm_campaign','utm_content','utm_term'].forEach(k => {
  const input = document.querySelector(`[name="${k}"]`);
  if (input) input.value = qs.get(k) || '';
});

const form = document.getElementById('leadForm');
const status = document.getElementById('formStatus');
const submit = document.getElementById('submitBtn');

function showStatus(text, isError = false) {
  status.textContent = text;
  status.classList.add('show');
  status.classList.toggle('error', isError);
}

function saveLocal(record) {
  const leads = JSON.parse(localStorage.getItem('soireeLeads') || '[]');
  leads.push(record);
  localStorage.setItem('soireeLeads', JSON.stringify(leads));
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  submit.disabled = true;
  submit.textContent = 'Отправляем…';

  const data = Object.fromEntries(new FormData(form).entries());
  data.created_at = new Date().toISOString();
  data.page_url = location.href;

  try {
    if (config.formEndpoint) {
      await fetch(config.formEndpoint, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(data)
      });
    } else {
      // Demo fallback: data stays in this browser and can be exported from admin.html.
      saveLocal(data);
    }
    form.reset();
    showStatus('Спасибо. Заявка принята — мы свяжемся с вами лично и пришлём детали.');
  } catch (error) {
    saveLocal(data);
    showStatus('Заявка сохранена. Мы свяжемся с вами после проверки контакта.');
  } finally {
    submit.disabled = false;
    submit.textContent = 'Оставить заявку';
  }
});
