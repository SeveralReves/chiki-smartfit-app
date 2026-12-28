import { expect, test } from 'vitest';
import { cardEdge } from './card-detection';

test('propone el borde largo de una tarjeta frontal horizontal o vertical', () => {
    const horizontal = [{ x: 10, y: 10 }, { x: 181.2, y: 10 }, { x: 181.2, y: 117.96 }, { x: 10, y: 117.96 }];
    expect(cardEdge(horizontal)).toEqual(horizontal.slice(0, 2));
    expect(cardEdge(horizontal.map(({ x, y }) => ({ x: y, y: x })))).not.toBeNull();
});

test('rechaza cuadrados, perspectiva fuerte, puntos ausentes y contornos pequeños', () => {
    expect(cardEdge([{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }, { x: 0, y: 100 }])).toBeNull();
    expect(cardEdge([{ x: 0, y: 0 }, { x: 170, y: 0 }, { x: 130, y: 100 }, { x: 30, y: 100 }])).toBeNull();
    expect(cardEdge([])).toBeNull();
    expect(cardEdge([{ x: 0, y: 0 }, { x: 16, y: 0 }, { x: 16, y: 10 }, { x: 0, y: 10 }])).toBeNull();
});
