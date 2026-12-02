import { jest } from '@jest/globals';
import { pintarEstadistiques, pintarRanking } from '../js/portada.js';
import { carregarEstadistiques } from '../js/api.js';

beforeEach(() => {
  document.body.innerHTML = `
    <div id="totalCartes"></div>
    <div id="totalPersonatges"></div>
    <div id="totalSocis"></div>
    <div id="paraulesMitjanes"></div>
    <div id="estatIA"></div>
    <ol id="rankingPersonatges"></ol>
  `;
});

test('carregarEstadistiques fa una peticio publica a /estadistiques', async () => {
  const dades = { total_cartes: 3 };
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => dades
  });

  await expect(carregarEstadistiques()).resolves.toEqual(dades);
  expect(global.fetch).toHaveBeenCalledWith('http://127.0.0.1:8000/estadistiques');
});

test('pinta les xifres i el rànquing sense interpretar HTML', () => {
  pintarEstadistiques({
    total_cartes: 4,
    total_personatges: 2,
    total_usuaris: 3,
    paraules_mitjanes: 7,
    ia_configurada: true,
    personatges: [
      { nom: '<img src=x onerror=alert(1)>', cartes: 3 },
      { nom: 'Einstein', cartes: 1 }
    ]
  });

  expect(document.querySelector('#totalCartes').textContent).toBe('4');
  expect(document.querySelector('#estatIA').textContent).toBe('connectat');
  expect(document.querySelector('#rankingPersonatges').textContent).toContain('<img');
  expect(document.querySelector('#rankingPersonatges img')).toBeNull();
});

test('un rànquing buit mostra un missatge amable', () => {
  pintarRanking([]);
  expect(document.querySelector('#rankingPersonatges').children).toHaveLength(1);
  expect(document.querySelector('#rankingPersonatges').textContent).toContain('Encara no hi ha cartes');
});
