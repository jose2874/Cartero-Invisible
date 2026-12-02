import { jest } from '@jest/globals';

const mockCartes = [{ id: 1, remitent: 'Maria', destinatari: 'Joan', contingut: 'Hola', personatge: 'Einstein' }];

jest.unstable_mockModule('../js/api.js', () => ({
    API_URL: 'http://127.0.0.1:8000',
    carregarCartes: jest.fn().mockResolvedValue(mockCartes),
    obtenirCarta: jest.fn(),
    enviarCarta: jest.fn(),
    obtenirRespostaIA: jest.fn(),
    actualitzarCarta: jest.fn(),
    eliminarCarta: jest.fn(),
}));

const { inicialitzarUsuari, refrescarLlista } = await import('../js/app.js');
const { esborrarCookie, getCookie, setCookie } = await import('../js/utils.js');

test('inicialitzarUsuari mostra al costat del botó el valor de la cookie', () => {
    document.body.insertAdjacentHTML('beforeend', '<code id="idCookie"></code>');
    setCookie('usuari_id', 'user_123', 30);

    expect(inicialitzarUsuari()).toBe('user_123');
    expect(document.querySelector('#idCookie').textContent).toBe(getCookie('usuari_id'));

    esborrarCookie('usuari_id');
});

test('refrescarLlista demana les cartes a api.js i les pinta amb dom.js', async () => {
    await refrescarLlista();

    expect(document.querySelectorAll('.carta')).toHaveLength(1);
});
