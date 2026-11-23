const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const hero = document.querySelector('.hero');
const strip = document.querySelector('.discipline-strip');
let scheduled = false;
function updateMotion() {
  scheduled = false;
  const offset = motionPreference.matches ? 0 : Math.min(Math.max(scrollY, 0), hero.offsetHeight * 2);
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

const companyName = hero.querySelector('h1');
if (companyName && !motionPreference.matches && Element.prototype.animate) {
  // Reserve the full title's space while revealing the letters in place.
  const original = [...companyName.childNodes].map(node => node.cloneNode(true));
  const walker = document.createTreeWalker(companyName, NodeFilter.SHOW_TEXT);
  const runs = [];
  while (walker.nextNode()) runs.push(walker.currentNode);
  companyName.setAttribute('aria-label', companyName.textContent.trim());
  const animations = [];
  function finishTitle() {
    animations.forEach(animation => animation.cancel());
    companyName.replaceChildren(...original);
    companyName.removeAttribute('aria-label');
    motionPreference.removeEventListener('change', finishTitle);
  }
  for (const run of runs) {
    const fragment = document.createDocumentFragment();
    for (const character of run.textContent) {
      const letter = document.createElement('span');
      letter.textContent = character;
      letter.setAttribute('aria-hidden', 'true');
      fragment.append(letter);
    }
    const letters = [...fragment.children];
    run.replaceWith(fragment);
    for (const letter of letters) {
      animations.push(letter.animate([{opacity:0},{opacity:1}], {
        duration:90, delay:200 + animations.length * 175, fill:'backwards'
      }));
    }
  }
  motionPreference.addEventListener('change', finishTitle);
  if (animations.length) animations.at(-1).onfinish = finishTitle;
}
