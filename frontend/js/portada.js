// Cartellera publica: llegeix les dades mitjancant api.js i gestiona el DOM.
import { carregarEstadistiques } from './api.js';
import { aplicarTemaGuardat } from './dom.js';

// Pinta el rànquing sense interpretar els noms com a HTML.
export function pintarRanking(personatges) {
  const llista = document.querySelector('#rankingPersonatges');
  if (!llista) return;
  llista.replaceChildren();

  if (!personatges || personatges.length === 0) {
    const buit = document.createElement('li');
    buit.className = 'ranking__buit';
    buit.textContent = "Encara no hi ha cartes. Entra a l'oficina i escriu la primera!";
    llista.append(buit);
    return;
  }

  const ordenats = [...personatges].sort((a, b) => b.cartes - a.cartes);
  const maxim = Math.max(...ordenats.map(p => p.cartes));
  for (const { nom, cartes } of ordenats) {
    const item = document.createElement('li');
    item.className = 'ranking__item';

    const etiqueta = document.createElement('span');
    etiqueta.className = 'ranking__nom';
    etiqueta.textContent = nom;

    const barra = document.createElement('span');
    barra.className = 'ranking__barra';
    barra.setAttribute('aria-hidden', 'true');
    barra.style.setProperty('--pct', `${cartes && maxim ? Math.round((cartes / maxim) * 100) : 0}%`);

    const total = document.createElement('span');
    total.className = 'ranking__total';
    total.textContent = cartes;
    item.append(etiqueta, barra, total);
    llista.append(item);
  }
}

// Omple totes les xifres i l'estat de la IA.
export function pintarEstadistiques(dades) {
  const camps = {
    '#totalCartes': dades.total_cartes,
    '#totalPersonatges': dades.total_personatges,
    '#totalSocis': dades.total_usuaris,
    '#paraulesMitjanes': dades.paraules_mitjanes
  };
  for (const [selector, valor] of Object.entries(camps)) {
    const element = document.querySelector(selector);
    if (element) element.textContent = valor;
  }

  const insignia = document.querySelector('#estatIA');
  if (insignia) {
    insignia.textContent = dades.ia_configurada ? 'connectat' : 'sense clau';
    insignia.classList.toggle('insignia--ok', dades.ia_configurada);
    insignia.classList.toggle('insignia--error', !dades.ia_configurada);
  }
  pintarRanking(dades.personatges || []);
}

// Inicialitza el tema i carrega la cartellera amb gestio amable dels errors.
export async function inicialitzarPortada() {
  aplicarTemaGuardat();
  const estat = document.querySelector('#estatCartellera');
  try {
    pintarEstadistiques(await carregarEstadistiques());
    if (estat) {
      estat.textContent = '';
      estat.classList.remove('cartellera__estat--error');
    }
  } catch (error) {
    console.error('Error carregant la cartellera:', error);
    if (estat) {
      estat.textContent = error.status
        ? error.message
        : "No s'ha pogut connectar amb l'API. Comprova que el backend (Uvicorn) està en marxa.";
      estat.classList.add('cartellera__estat--error');
    }
  }
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', inicialitzarPortada);
}
