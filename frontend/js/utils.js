// --- GESTIÓ DE COOKIES I USUARI ---
export function getCookie(nom) {
  const cookies = document.cookie.split("; ");
  for (const c of cookies) {
    const [clau, valor] = c.split("=");
    if (clau === nom) return decodeURIComponent(valor);
  }
  return null;
}

export function setCookie(nom, valor, dies) {
  const data = new Date();
  data.setTime(data.getTime() + dies * 24 * 60 * 60 * 1000);
  const expires = "expires=" + data.toUTCString();
  document.cookie = `${nom}=${encodeURIComponent(valor)}; ${expires}; path=/`;
}

export function esborrarCookie(nom) {
  document.cookie = `${nom}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/`;
}

export function generarIdUsuari() {
  return "user_" + Math.random().toString(36).substring(2, 10);
}

export function missatgePerCodi(status, detail) {
  if (status === 404) return "La carta que busques no existeix.";
  if (status === 422) return "Les dades enviades no són vàlides. Revisa els camps.";
  if (status >= 500) return "Hi ha hagut un error al servidor. Torna a provar més tard.";
  return detail || `Error HTTP: ${status}`;
}

export async function comprovarResposta(response) {
  if (response.ok) return response;
  let detail = null;
  try {
    detail = (await response.json()).detail;
  } catch {
    // la resposta no tenia cos JSON: no passa res
  }
  const error = new Error(missatgePerCodi(response.status, detail));
  error.status = response.status;
  throw error;
}