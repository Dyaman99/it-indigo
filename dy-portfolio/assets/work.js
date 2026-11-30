const work = document.querySelector('[data-work]');

if (work) {
  const switcher = work.querySelector('.work-switch');
  const tabs = Array.from(work.querySelectorAll('[data-work-tab]'));
  const panels = Array.from(work.querySelectorAll('[data-work-panel]'));

  function selectTab(selectedIndex) {
    tabs.forEach((tab, index) => {
      const selected = index === selectedIndex;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[index].hidden = !selected;
    });
  }

  function showLinkedSection() {
    const destination = document.getElementById(window.location.hash.slice(1));
    const index = panels.findIndex(panel => panel.contains(destination));
    selectTab(index < 0 ? 0 : index);
    if (destination && index >= 0 && destination !== panels[index]) {
      destination.scrollIntoView();
    }
  }

  switcher.setAttribute('role', 'tablist');
  tabs.forEach((tab, index) => {
    const panel = panels[index];
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panel.id);
    panel.setAttribute('role', 'tabpanel');
    panel.tabIndex = 0;

    tab.addEventListener('click', event => {
      event.preventDefault();
      history.replaceState(null, '', tab.hash);
      selectTab(index);
    });

    tab.addEventListener('keydown', event => {
      let nextIndex = index;
      switch (event.key) {
        case 'ArrowLeft':
          nextIndex = (index + tabs.length - 1) % tabs.length;
          break;
        case 'ArrowRight':
          nextIndex = (index + 1) % tabs.length;
          break;
        case 'Home':
          nextIndex = 0;
          break;
        case 'End':
          nextIndex = tabs.length - 1;
          break;
        default:
          return;
      }

      event.preventDefault();
      tabs[nextIndex].click();
      tabs[nextIndex].focus();
    });
  });

  window.addEventListener('hashchange', showLinkedSection);
  showLinkedSection();
}
