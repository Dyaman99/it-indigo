for (const card of document.querySelectorAll('.project-shot-card')) {
  const button = card.querySelector('.project-shot-toggle');
  const title = button.dataset.projectTitle;

  function setExpanded(expanded) {
    card.dataset.expanded = String(expanded);
    button.setAttribute('aria-expanded', String(expanded));
    button.setAttribute('aria-label', (expanded ? 'Hide details for ' : 'Show details for ') + title);
    button.textContent = expanded ? 'Hide details' : 'Project details';
  }

  setExpanded(false);
  button.hidden = false;
  card.classList.add('project-shot-ready');

  button.addEventListener('click', () => {
    setExpanded(button.getAttribute('aria-expanded') === 'false');
  });

  card.addEventListener('keydown', event => {
    if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
      setExpanded(false);
      button.focus();
    }
  });
}
