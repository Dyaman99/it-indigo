const scrollTopButton = document.getElementById('scrollToTopBtn');
const portfolioFooter = document.querySelector('.site-footer');
const homeLink = document.querySelector('.site-header .brand');

function updateScrollTopButton() {
  scrollTopButton.hidden = window.scrollY <= 200;
  if (scrollTopButton.hidden) return;

  // Keep the arrow above the footer as it enters the viewport.
  const footerOverlap = Math.max(0, window.innerHeight - portfolioFooter.getBoundingClientRect().top);
  scrollTopButton.style.setProperty('--footer-overlap', footerOverlap + 'px');
}

window.addEventListener('scroll', updateScrollTopButton, { passive: true });
window.addEventListener('resize', updateScrollTopButton);
new ResizeObserver(updateScrollTopButton).observe(document.body);

scrollTopButton.addEventListener('click', function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  homeLink.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
});

updateScrollTopButton();
