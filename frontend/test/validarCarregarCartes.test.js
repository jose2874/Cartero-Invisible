import { jest } from '@jest/globals';
import '@testing-library/jest-dom';
import { refrescarLlista } from '../js/app.js';

beforeEach(() => {
    document.body.innerHTML = `
        <div id="contenidorCartes"></div>
        <div id="missatgeError"></div>
    `;
});

afterEach(() => jest.restoreAllMocks());

test('refrescarLlista carrega les cartes i actualitza el DOM', async () => {
    const mockCartes = [
        { id: 1, remitent: 'Maria', contingut: 'Hola' },
        { id: 2, remitent: 'Joan', contingut: 'Adéu' }
    ];
    global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: async () => mockCartes,
    });

    await refrescarLlista();

    expect(global.fetch).toHaveBeenCalledWith(
        'http://127.0.0.1:8000/cartas',
        { credentials: 'include' }
    );
    expect(document.querySelectorAll('.carta')).toHaveLength(2);
});

test('refrescarLlista mostra un error si falla la xarxa', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    global.fetch = jest.fn().mockRejectedValue(new TypeError('Failed to fetch'));

    await refrescarLlista();

    expect(document.querySelector('#missatgeError')).toHaveTextContent(
        "No s'ha pogut connectar al servidor. Comprova que està en marxa."
    );
});
