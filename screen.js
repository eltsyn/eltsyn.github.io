const display = document.querySelector('.computer');
const switchButton = display.querySelector('.crt');
switchButton.hidden = false;

switchButton.addEventListener('click', () => {
  const enabled = switchButton.getAttribute('aria-pressed') !== 'true';
  switchButton.setAttribute('aria-pressed', String(enabled));
  display.classList.toggle('clean-screen', !enabled);
});

const portrait = display.querySelector('.picture img');
const raster = display.querySelector('.raster');

async function prepareSignal() {
  await portrait.decode();
  const context = raster.getContext('2d');
  if (!context) return;
  context.drawImage(portrait, 0, 0, raster.width, raster.height);

  // Start when the screen comes into view, including on a stacked mobile page.
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      display.classList.add('has-signal');
      observer.disconnect();
    }
  }, { threshold: .35 });
  observer.observe(display);
}

prepareSignal().catch(() => { /* The static portrait also works on its own. */ });
