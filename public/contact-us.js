const form = document.getElementById('contact');
const status = document.getElementById('status');
const send = form.querySelector('button[type="submit"]');

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (send.disabled) return;
  const payload = Object.fromEntries(new FormData(form));
  for (const field of ['name', 'email', 'message']) {
    payload[field] = payload[field].trim();
    if (!payload[field]) {
      form.elements[field].focus();
      status.textContent = 'Please complete this field.';
      return;
    }
  }

  send.disabled = true;
  send.textContent = 'Sending…';
  status.textContent = '';
  try {
    const response = await fetch(form.action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    if (response.ok && result.ok === true) {
      form.reset();
      form.hidden = true;
      status.textContent = 'Thanks for getting in touch. We’ve received your message.';
      status.focus();
    } else {
      status.textContent = result.error || 'We couldn’t send your message. Please try again.';
    }
  } catch {
    status.textContent = 'We couldn’t confirm delivery. Please check your connection and try again.';
  } finally {
    send.disabled = false;
    send.textContent = 'Send message';
  }
});
