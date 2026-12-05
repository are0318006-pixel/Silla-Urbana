import { describe, expect, it } from 'vitest';
import {
  detectarConflictosHorario,
  hayChoqueHorario,
  ordenarIntervalos,
} from '../../src/reservas/reserva.schedule.ts';

describe('Detección de choques de horario ordenando intervalos', () => {
  it('ordena intervalos por inicioMin y luego por finMin sin mutar el original', () => {
    const original = [
      { id: 1, inicioMin: 660, finMin: 705 },
      { id: 2, inicioMin: 540, finMin: 585 },
      { id: 3, inicioMin: 540, finMin: 570 },
    ];

    const ordenados = ordenarIntervalos(original);
    expect(ordenados.map((item) => item.id)).toEqual([3, 2, 1]);
    expect(original.map((item) => item.id)).toEqual([1, 2, 3]);
  });

  it('permite intervalos contiguos sin choque', () => {
    const intervalos = [
      { id: 1, inicioMin: 600, finMin: 645 },
      { id: 2, inicioMin: 540, finMin: 600 },
      { id: 3, inicioMin: 645, finMin: 690 },
    ];

    expect(hayChoqueHorario(intervalos)).toBe(false);
    expect(detectarConflictosHorario(intervalos)).toEqual([]);
  });

  it('detecta solapamientos y devuelve los pares en conflicto', () => {
    const intervalos = [
      { id: 10, inicioMin: 540, finMin: 600 },
      { id: 11, inicioMin: 580, finMin: 620 },
      { id: 12, inicioMin: 650, finMin: 680 },
    ];

    expect(hayChoqueHorario(intervalos)).toBe(true);
    const conflictos = detectarConflictosHorario(intervalos);
    expect(conflictos).toHaveLength(1);
    expect(conflictos[0]).toEqual({
      actual: { id: 10, inicioMin: 540, finMin: 600 },
      siguiente: { id: 11, inicioMin: 580, finMin: 620 },
    });
  });

  it('maneja listas vacías o de un solo intervalo', () => {
    expect(hayChoqueHorario([])).toBe(false);
    expect(hayChoqueHorario([{ inicioMin: 540, finMin: 585 }])).toBe(false);
  });
});