import { describe, it, expect } from 'vitest';
import { leerCsv, calcular } from './disponibilidad';

const csv = (...f: string[]) => ['equipo,inicio,fin,causa', ...f].join('\n');

describe('leerCsv', () => {
  it('lee filas válidas', () => {
    const r = leerCsv(csv('A,2026-01-01T00:00,2026-01-01T02:00,Energia'));
    expect(r.fallas).toHaveLength(1);
    expect(r.errores).toEqual([]);
  });
  it('informa filas inválidas con su número de línea', () => {
    const r = leerCsv(csv('A,ayer,hoy,x', 'B,2026-01-02T00:00,2026-01-01T00:00,x', 'C,2026-02-30T00:00,2026-03-03T00:00,x'));
    expect(r.fallas).toHaveLength(0);
    expect(r.errores.map(e => e.linea)).toEqual([2, 3, 4]);
  });
  it('rechaza un encabezado distinto', () => {
    expect(leerCsv('a,b,c\n1,2,3').errores[0].linea).toBe(1);
  });
});

describe('calcular', () => {
  const de = (...f: string[]) => calcular(leerCsv(csv(...f)).fallas, '2026-01');
  it('no cuenta dos veces las fallas superpuestas', () => {
    const [a] = de('A,2026-01-01T00:00,2026-01-01T04:00,x', 'A,2026-01-01T02:00,2026-01-01T06:00,y');
    expect(a.horasFuera).toBe(6);
    expect(a.disponibilidad).toBeCloseTo(100 * (744 - 6) / 744);
  });
  it('recorta las fallas al mes pedido', () => {
    const [a] = de('A,2025-12-31T22:00,2026-01-01T03:00,x');
    expect(a.horasFuera).toBe(3);
  });
  it('mantiene con 100% un equipo sin fallas en el mes y ordena de peor a mejor', () => {
    const r = de('A,2026-02-01T00:00,2026-02-01T01:00,x', 'B,2026-01-01T00:00,2026-01-01T01:00,x');
    expect(r.map(x => x.equipo)).toEqual(['B', 'A']);
    expect(r[1].disponibilidad).toBe(100);
  });
});
