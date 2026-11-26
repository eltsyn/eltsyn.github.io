const sectionSwitch = document.querySelector('.section-switch');
const sectionLinks = sectionSwitch.querySelectorAll('a');
const sections = Array.from(sectionLinks, link => document.getElementById(link.hash.slice(1)));
const masthead = sectionSwitch.closest('header');
let currentSection;

function updateSection() {
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const requested = sections.find(section => '#' + section.id === location.hash);
  const boundary = masthead.offsetHeight + 12;
  let visible = sections[0];
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= boundary) visible = section;
  }
  if (maxScroll <= 1) {
    visible = requested || sections[0];
  } else if (window.scrollY >= maxScroll - 1) {
    // Short final sections can share the last possible anchor position.
    visible = requested && requested.getBoundingClientRect().top >= masthead.offsetHeight - 1
      ? requested : sections[sections.length - 1];
  }
  const selected = '#' + visible.id;
  if (selected === currentSection) return;
  currentSection = selected;
  for (const link of sectionLinks) {
    if (link.hash === selected) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

updateSection();
window.addEventListener('scroll', updateSection, { passive: true });
window.addEventListener('resize', updateSection);
window.addEventListener('hashchange', updateSection);
window.addEventListener('pageshow', updateSection);
