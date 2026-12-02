import { comprovarResposta } from './utils.js';

const hostname = window.location.hostname;
export const API_URL = hostname === 'localhost' || hostname === '127.0.0.1'
  ? 'http://127.0.0.1:8000'
  : window.location.origin;

export async function carregarCartes() {
  const response = await fetch(`${API_URL}/cartas`, { credentials: 'include' });
  await comprovarResposta(response);
  return response.json();
}

export async function obtenirCarta(id) {
  const response = await fetch(`${API_URL}/cartas/${id}`, { credentials: 'include' });
  await comprovarResposta(response);
  return response.json();
}

export async function enviarCarta(dades) {
  const response = await fetch(`${API_URL}/cartas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(dades)
  });
  await comprovarResposta(response);
  return response.json();
}

export async function actualitzarCarta(id, dades) {
  const response = await fetch(`${API_URL}/cartas/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(dades)
  });
  await comprovarResposta(response);
  return response.json();
}

export async function eliminarCarta(id) {
  const response = await fetch(`${API_URL}/cartas/${id}`, {
    method: 'DELETE',
    credentials: 'include'
  });
  await comprovarResposta(response);
  if (response.status === 204) return null;
  return response.json();
}

// Demana les xifres publiques; no necessita cookies.
export async function carregarEstadistiques() {
  const response = await fetch(`${API_URL}/estadistiques`);
  await comprovarResposta(response);
  return response.json();
}

// Obté una resposta IA en el to del personatge indicat.
export async function demanarRespostaIA(personatge, carta) {
  const response = await fetch(`${API_URL}/ia/resposta`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ personatge, carta })
  });
  await comprovarResposta(response);
  return (await response.json()).resposta;
}

// Manté l'antic nom disponible per al codi i els tests actuals.
export async function obtenirRespostaIA(personatge, carta) {
  return demanarRespostaIA(personatge, carta);
}
