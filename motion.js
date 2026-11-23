const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const hero = document.querySelector('.hero');
const strip = document.querySelector('.discipline-strip');
let scheduled = false;
function updateMotion() {
  scheduled = false;
  const offset = motionPreference.matches ? 0 : Math.min(Math.max(scrollY, 0), hero.offsetHeight * 2);
  hero.style.setProperty('--portrait-offset', Math.min(offset * 0.08, hero.querySelector('figure').offsetHeight * 0.04) + 'px');
  strip.style.setProperty('--strip-offset', -offset * 0.34 + 'px');
}
addEventListener('scroll', () => {
  if (!scheduled) { scheduled = true; requestAnimationFrame(updateMotion); }
}, {passive:true});
motionPreference.addEventListener('change', updateMotion);
updateMotion();
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    }
  });
  document.querySelectorAll('.heading, article, .studies h2, .profile, .qualifications h2').forEach(node => observer.observe(node));
}
