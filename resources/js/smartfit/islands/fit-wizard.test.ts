import { describe, expect, test } from 'vitest';
import { validatePreparation, validateProfile, type FrameMarkings } from './fit-wizard';

const cities = [{ id: 12, name: 'Ciudad sintética' }];
const blankMarkings: FrameMarkings = { a: '', dbl: '', temple: '', unreadable: false };

describe('datos y navegación del asistente', () => {
    test('requiere alias y ciudad, y admite edad vacía o cero años', () => {
        expect(Object.keys(validateProfile({ alias: '  ', age: '', city: '' }, cities))).toEqual(['alias', 'city']);
        expect(validateProfile({ alias: '  TEST  ', age: '', city: '12' }, cities)).toEqual({});
        expect(validateProfile({ alias: 'TEST', age: '0', city: '12' }, cities)).toEqual({});
    });

    test('rechaza edad decimal, alias largo y una ciudad fuera de las opciones', () => {
        expect(Object.keys(validateProfile({ alias: 'x'.repeat(81), age: '7.5', city: '13' }, cities))).toEqual([
            'alias', 'age', 'city',
        ]);
        expect(validateProfile({ alias: 'TEST', age: '18', city: '' }, [])).toHaveProperty('city');
    });

    test('bloquea la captura de los dos recorridos sin consentimiento explícito', () => {
        expect(validatePreparation('first', blankMarkings, false)).toHaveProperty('consent');
        expect(validatePreparation('renewal', { a: '52', dbl: '18', temple: '', unreadable: false }, false))
            .toHaveProperty('consent');
        expect(validatePreparation('first', blankMarkings, true)).toEqual({});
    });

    test('valida números de montura y admite varilla vacía o lecturas parciales confirmadas', () => {
        expect(Object.keys(validatePreparation('renewal', blankMarkings, true))).toEqual(['a', 'dbl']);
        expect(validatePreparation('renewal', { ...blankMarkings, unreadable: true }, true)).toEqual({});
        expect(validatePreparation('renewal', { a: '52,25', dbl: '18', temple: '', unreadable: false }, true)).toEqual({});
        expect(Object.keys(validatePreparation('renewal', { a: '0', dbl: '-18', temple: '1e3', unreadable: true }, true)))
            .toEqual(['a', 'dbl', 'temple']);
    });
});
