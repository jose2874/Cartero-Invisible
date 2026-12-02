// tests/api.test.js
import { jest } from '@jest/globals';
import { carregarCartes, eliminarCarta } from '../js/api.js';

test('carregarCartes fa un GET i retorna les dades (sense tocar el DOM)', async () => {
    const mockCartes = [{ id: 1, remitent: 'Maria', contingut: 'Hola' }];
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => mockCartes });

    const cartes = await carregarCartes();

    expect(cartes).toEqual(mockCartes);
    expect(global.fetch).toHaveBeenCalledWith(
        'http://127.0.0.1:8000/cartas', expect.objectContaining({ credentials: 'include' }));
});

test('eliminarCarta llança un error amb el missatge del servidor si falla', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 404, json: async () => ({ detail: 'Carta no trobada' }) });

    await expect(eliminarCarta(999)).rejects.toThrow('La carta que busques no existeix.');
});
