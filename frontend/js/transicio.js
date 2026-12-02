const arrel = document.documentElement;
const entradaAmbTelon = window.location.hash === '#telon';

if (entradaAmbTelon) {
  arrel.classList.add('telon-obrir');
  window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);

  document.addEventListener('animationend', (event) => {
    if (event.animationName === 'telon-obrir-esquerra') {
      arrel.classList.remove('telon-obrir');
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const enllac = document.querySelector('a[href="./index.html"]');
  const telon = document.querySelector('.telon-transicio');
  if (!enllac || !telon) return;

  enllac.addEventListener('click', (event) => {
    if (
      event.defaultPrevented
      || event.button !== 0
      || event.metaKey
      || event.ctrlKey
      || event.shiftKey
      || event.altKey
    ) return;

    event.preventDefault();
    arrel.classList.add('telon-tancant');

    let navegant = false;
    const navegarAOficina = () => {
      if (navegant) return;
      navegant = true;
      window.location.assign(`${enllac.href}#telon`);
    };

    const panellEsquerre = telon.querySelector('.telon__panell--esquerre');
    panellEsquerre.addEventListener('animationend', navegarAOficina, { once: true });
    window.setTimeout(navegarAOficina, 950);
  });
});
