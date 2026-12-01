const contactForm = document.querySelector('.contact-form');

if (contactForm && typeof fetch === 'function') {
  const button = contactForm.querySelector('.contact-submit');
  const status = contactForm.querySelector('.contact-status');
  const defaultLabel = button.textContent;

  function showStatus(text, state) {
    status.textContent = text;
    status.dataset.state = state;
  }

  contactForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;
    const message = new FormData(contactForm);
    button.disabled = true;
    button.textContent = 'Sending…';
    showStatus('Sending your message…', 'pending');

    try {
      const response = await fetch(contactForm.action, {
        method: 'POST',
        body: message,
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) {
        showStatus('Your message could not be sent. Please try again or use the email link on this page.', 'error');
        return;
      }
      contactForm.reset();
      showStatus('Thanks for reaching out! Your message has been sent.', 'success');
    } catch {
      showStatus('I couldn’t connect to the form service. Please try again or use the email link on this page.', 'error');
    } finally {
      button.disabled = false;
      button.textContent = defaultLabel;
    }
  });
}
