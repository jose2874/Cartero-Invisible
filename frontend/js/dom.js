let timeoutError = null;

export function renderitzarCartes(cartes) {
  const contenidor = document.querySelector("#contenidorCartes");
  const cosTaula = document.querySelector("#cosTaulaCartes");

  if (contenidor) contenidor.replaceChildren();
  if (cosTaula) cosTaula.replaceChildren();

  if (!cartes || cartes.length === 0) {
    if (contenidor) {
      const buit = document.createElement("p");
      buit.textContent = "No hi ha cartes per mostrar.";
      contenidor.append(buit);
    }
    return;
  }

  cartes.forEach(carta => {
    // --- Targetes (Vista Taulell) ---
    if (contenidor) {
      const divCarta = document.createElement("div");
      divCarta.className = "carta";

      const titol = document.createElement("h3");
      titol.textContent = `De: ${carta.remitent}`;

      const paragraf = document.createElement("p");
      paragraf.textContent = carta.contingut;

      const divAccions = document.createElement("div");
      divAccions.className = "accions-carta";

      const botoEditar = document.createElement("button");
      botoEditar.type = "button";
      botoEditar.textContent = "Editar";
      botoEditar.className = "btn-editar";
      botoEditar.setAttribute("data-id", carta.id);

      const botoEliminar = document.createElement("button");
      botoEliminar.type = "button";
      botoEliminar.textContent = "Eliminar";
      botoEliminar.className = "btn-eliminar";
      botoEliminar.setAttribute("data-id", carta.id);

      divAccions.appendChild(botoEditar);
      divAccions.appendChild(botoEliminar);

      divCarta.appendChild(titol);
      divCarta.appendChild(paragraf);
      divCarta.appendChild(divAccions);

      contenidor.appendChild(divCarta);
    }

    // --- Taula ---
    if (cosTaula) {
      const fila = document.createElement("tr");

      const cel·laId = document.createElement("td");
      cel·laId.textContent = carta.id;

      const cel·laRemitent = document.createElement("td");
      cel·laRemitent.textContent = carta.remitent;

      const cel·laDestinatari = document.createElement("td");
      cel·laDestinatari.textContent = carta.destinatari || "Sense destinatari";

      const cel·laContingut = document.createElement("td");
      cel·laContingut.className = "contingut-cell";
      cel·laContingut.textContent = carta.contingut;

      const cel·laAccions = document.createElement("td");

      const botoEditarTaula = document.createElement("button");
      botoEditarTaula.type = "button";
      botoEditarTaula.textContent = "Editar";
      botoEditarTaula.className = "btn-editar";
      botoEditarTaula.setAttribute("data-id", carta.id);

      const botoEliminarTaula = document.createElement("button");
      botoEliminarTaula.type = "button";
      botoEliminarTaula.textContent = "Eliminar";
      botoEliminarTaula.className = "btn-eliminar";
      botoEliminarTaula.setAttribute("data-id", carta.id);

      cel·laAccions.appendChild(botoEditarTaula);
      cel·laAccions.appendChild(botoEliminarTaula);

      fila.appendChild(cel·laId);
      fila.appendChild(cel·laRemitent);
      fila.appendChild(cel·laDestinatari);
      fila.appendChild(cel·laContingut);
      fila.appendChild(cel·laAccions);

      cosTaula.appendChild(fila);
    }
  });
}

export function mostrarError(missatge) {
  const contenidor = document.querySelector('#missatgeError');
  if (!contenidor) return;
  contenidor.textContent = missatge;
  contenidor.classList.add('visible');

  // Reinicia el temporitzador si arriba un error nou abans dels 5 segons
  clearTimeout(timeoutError);
  timeoutError = setTimeout(() => contenidor.classList.remove('visible'), 5000);
}

export function gestionarError(error, contexte) {
  console.error(contexte, error);
  mostrarError(error.status
    ? error.message
    : "No s'ha pogut connectar al servidor. Comprova que està en marxa.");
}

export function mostrarBenvinguda(usuariId) {
  const el = document.querySelector("#benvinguda");
  if (el) {
    el.textContent = `Benvingut de nou, ${usuariId}!`;
  }
}

export function mostrarRespostaIA(personatge, text) {
  const contenidor = document.querySelector('#respostaIA');
  if (!contenidor) return;
  contenidor.replaceChildren();
  const titol = document.createElement('h3');
  titol.textContent = `${personatge} et respon:`;
  const paragraf = document.createElement('p');
  paragraf.textContent = text;
  contenidor.append(titol, paragraf);
  contenidor.classList.add('visible');
}

export function aplicarTemaGuardat() {
  if (localStorage.getItem("tema") === "fosc") {
    document.body.classList.add("tema-fosc");
  }
}

export function canviarTema() {
  document.body.classList.toggle("tema-fosc");
  const esFosc = document.body.classList.contains("tema-fosc");
  localStorage.setItem("tema", esFosc ? "fosc" : "clar");
}

export function guardarUltimPersonatge(personatge) {
  localStorage.setItem("ultimPersonatge", personatge);
}

export function guardarUsuariId(usuariId) {
  localStorage.setItem("usuariId", usuariId);
}

export function preomplirUltimPersonatge() {
  const ultim = localStorage.getItem("ultimPersonatge");
  const camp = document.querySelector("#personatge");
  if (ultim && camp) camp.value = ultim;
}

export function guardarCartaEnProces(text) {
  sessionStorage.setItem("cartaEnProces", text);
}

export function recuperarCartaEnProces() {
  const text = sessionStorage.getItem("cartaEnProces");
  const camp = document.querySelector("#contingut");
  if (text && camp) camp.value = text;
}

