const menuBtn = document.querySelector('[data-menu]');
const drawer = document.querySelector('[data-drawer]');
if (menuBtn && drawer) {
  menuBtn.addEventListener('click', () => {
    drawer.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', drawer.classList.contains('open'));
  });
  document.querySelectorAll('[data-drawer] a').forEach(a =>
    a.addEventListener('click', () => drawer.classList.remove('open'))
  );
}

const form = document.querySelector('#leadForm');
const sourceInput = document.querySelector('#sourcePage');

if (sourceInput) {
  const currentUrl = window.location.pathname + window.location.search;
  const ref = document.referrer ? ' | ref: ' + document.referrer : '';
  sourceInput.value = 'workspace.arjtech.ca' + currentUrl + ref;
}

function resetSubmitState() {
  if (!form) return;
  const btn = form.querySelector('button[type="submit"]');
  const status = document.querySelector('#formStatus');
  if (btn) {
    btn.disabled = false;
    btn.textContent = 'Start the Conversation';
  }
  if (status) {
    status.className = 'status';
    status.textContent = '';
  }
}

window.addEventListener('pageshow', resetSubmitState);

if (form) {
  form.addEventListener('submit', (e) => {
    const actionUrl = form.getAttribute('action') || '';
    const btn = form.querySelector('button[type="submit"]');
    const status = document.querySelector('#formStatus');

    if (!actionUrl || actionUrl.includes('YOUR_APPS_SCRIPT_WEB_APP_URL')) {
      e.preventDefault();
      if (status) {
        status.className = 'status show';
        status.textContent = 'Form endpoint is not configured yet. Please email workspace@arjtech.ca directly.';
      }
      return;
    }

    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Sending...';
    }
    if (status) {
      status.className = 'status show';
      status.textContent = 'Submitting your request...';
    }
  });
}
