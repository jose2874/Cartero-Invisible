// frontend/js/app.js
import {
  actualitzarCarta,
  carregarCartes,
  eliminarCarta,
  enviarCarta,
  obtenirCarta,
  obtenirRespostaIA
} from './api.js';
import {
  aplicarTemaGuardat,
  canviarTema,
  gestionarError,
  guardarCartaEnProces,
  guardarUltimPersonatge,
  guardarUsuariId,
  mostrarBenvinguda,
  mostrarError,
  mostrarRespostaIA,
  preomplirUltimPersonatge,
  recuperarCartaEnProces,
  renderitzarCartes
} from './dom.js';
import { esborrarCookie, generarIdUsuari, getCookie, setCookie } from './utils.js';

export async function refrescarLlista() {
    try {
        renderitzarCartes(await carregarCartes());
    } catch (error) {
        gestionarError(error, 'Error carregant cartes:');
    }
}

export async function gestionarClicsCartes(event) {
    const botoEliminar = event.target.closest('.btn-eliminar');
    const botoEditar = event.target.closest('.btn-editar');

    if (botoEditar) {
      await obrirModalEditar(botoEditar.dataset.id);
      return;
    }
    if (!botoEliminar) return;

    try {
        await eliminarCarta(Number(botoEliminar.dataset.id));
        await refrescarLlista();
    } catch (error) {
        gestionarError(error, 'Error eliminant la carta:');
    }
}

export function inicialitzarUsuari() {
  const existent = getCookie("usuari_id");
  if (existent) {
    const idCookie = document.querySelector("#idCookie");
    if (idCookie) idCookie.textContent = existent;
    mostrarBenvinguda(existent);
    return existent;
  }
  const nou = generarIdUsuari();
  setCookie("usuari_id", nou, 30);          // cookie de 30 dies
  const idCookie = document.querySelector("#idCookie");
  if (idCookie) idCookie.textContent = nou;
  guardarUsuariId(nou);
  mostrarBenvinguda(nou);
  return nou;
}

async function obrirModalEditar(id) {
  try {
    const carta = await obtenirCarta(id);
    const inputId = document.querySelector("#edit-id");
    if (inputId) {
      inputId.value = carta.id;
      inputId.readOnly = true;
    }

    document.querySelector("#edit-remitent").value = carta.remitent;
    document.querySelector("#edit-destinatari").value = carta.destinatari || "";
    document.querySelector("#edit-contingut").value = carta.contingut;
    document.querySelector("#edit-personatge").value = carta.personatge || "";

    const modal = document.querySelector("#modalEditar");
    if (modal) modal.style.display = "block";
  } catch (error) {
    gestionarError(error, "Error carregant la carta per editar:");
  }
}

export async function gestionarEnviament(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const remitent = document.querySelector("#remitent")?.value.trim();
  const destinatari = document.querySelector("#destinatari")?.value.trim();
  const contingut = document.querySelector("#contingut")?.value.trim();
  const personatge = document.querySelector("#personatge")?.value.trim() || "";

  if (!remitent || !destinatari || !contingut || !personatge) {
    mostrarError("Les dades enviades no són vàlides. Revisa els camps.");
    return;
  }

  try {
    await enviarCarta({
      remitent,
      destinatari,
      contingut,
      personatge,
      usuari_id: getCookie("usuari_id")
    });
    await carregarCartes();
    if (personatge.trim() !== '') {
      try {
        mostrarRespostaIA(personatge, 'El personatge està escrivint...');
        mostrarRespostaIA(personatge, await obtenirRespostaIA(personatge, contingut));
      } catch (error) {
        mostrarRespostaIA(personatge, 'Ara mateix no pot respondre.');
        gestionarError(error, 'Error demanant la resposta de la IA:');
      }
    }
    guardarUltimPersonatge(personatge);
    sessionStorage.removeItem("cartaEnProces");
    form.reset();
    await refrescarLlista();
  } catch (error) {
    gestionarError(error, 'Error enviant la carta:');
  }
}

async function gestionarEdicio(event) {
  event.preventDefault();
  const id = document.querySelector("#edit-id")?.value.trim();
  const remitent = document.querySelector("#edit-remitent")?.value.trim();
  const destinatari = document.querySelector("#edit-destinatari")?.value.trim();
  const contingut = document.querySelector("#edit-contingut")?.value.trim();
  const personatge = document.querySelector("#edit-personatge")?.value.trim() || "";

  if (!id) {
    mostrarError("La carta que busques no existeix.");
    return;
  }
  if (!remitent || !destinatari || !contingut) {
    mostrarError("Les dades enviades no són vàlides. Revisa els camps.");
    return;
  }

  try {
    await actualitzarCarta(id, { remitent, destinatari, contingut, personatge });
    const modal = document.querySelector("#modalEditar");
    if (modal) modal.style.display = "none";
    await refrescarLlista();
  } catch (error) {
    gestionarError(error, 'Error guardant canvis:');
  }
}

function esborrarCarnet() {
  esborrarCookie("usuari_id");
  location.reload();
}

function saluda() {
  mostrarError("Hola, món!");
}

function toggleTaula() {
  const taula = document.getElementById("taulaCartes");
  const boto = document.getElementById("btnMostrarCartes");
  if (!taula || !boto) return;

  if (getComputedStyle(taula).display === "none") {
    taula.style.display = "table";
    boto.textContent = "Ocultar cartes";
  } else {
    taula.style.display = "none";
    boto.textContent = "Mostrar cartes";
  }
}

export function inicialitzar() {
  aplicarTemaGuardat();
  preomplirUltimPersonatge();
  recuperarCartaEnProces();
  inicialitzarUsuari();

  const btnEsborrar = document.querySelector("#btnEsborrarCarnet");
  if (btnEsborrar) btnEsborrar.addEventListener("click", esborrarCarnet);
  const btnTema = document.querySelector("#btnTema");
  if (btnTema) btnTema.addEventListener("click", canviarTema);

  const campContingut = document.querySelector("#contingut");
  if (campContingut) {
    campContingut.addEventListener("input", (event) => guardarCartaEnProces(event.target.value));
  }

  const btnSaluda = document.getElementById("btnSaluda");
  if (btnSaluda) btnSaluda.addEventListener("click", saluda);

  const titol = document.querySelector("#titolPrincipal");
  if (titol) {
    titol.textContent = "📮 El Cartero Invisible";
    titol.setAttribute("data-role", "banner");
  }

  const form = document.getElementById("formCarta");
  if (form) form.addEventListener("submit", gestionarEnviament);

  const formEditar = document.querySelector("#formEditarCarta");
  if (formEditar) formEditar.addEventListener("submit", gestionarEdicio);

  const contenidor = document.querySelector("#contenidorCartes");
  const cosTaula = document.querySelector("#cosTaulaCartes");
  if (contenidor) contenidor.addEventListener("click", gestionarClicsCartes);
  if (cosTaula) cosTaula.addEventListener("click", gestionarClicsCartes);

  const modal = document.querySelector("#modalEditar");
  const btnTancarModal = document.querySelector("#btnTancarModal");
  if (btnTancarModal) {
    btnTancarModal.addEventListener("click", () => { if (modal) modal.style.display = "none"; });
  }
  window.addEventListener("click", (event) => {
    if (event.target === modal && modal) modal.style.display = "none";
  });

  const btnMostrarCartes = document.getElementById("btnMostrarCartes");
  if (btnMostrarCartes) btnMostrarCartes.addEventListener("click", toggleTaula);

  refrescarLlista();
}

if (typeof document !== 'undefined') {
  document.addEventListener("DOMContentLoaded", inicialitzar);
}

