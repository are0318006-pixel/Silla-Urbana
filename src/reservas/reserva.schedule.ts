export interface IntervaloHorario {
  id?: number;
  inicioMin: number;
  finMin: number;
}

export interface ConflictoHorario {
  actual: IntervaloHorario;
  siguiente: IntervaloHorario;
}

export function compararIntervalos(a: IntervaloHorario, b: IntervaloHorario): number {
  if (a.inicioMin !== b.inicioMin) {
    return a.inicioMin - b.inicioMin;
  }
  return a.finMin - b.finMin;
}

export function ordenarIntervalos(intervalos: readonly IntervaloHorario[]): IntervaloHorario[] {
  const copia = intervalos.map((item) => ({ ...item }));
  return copia.sort(compararIntervalos);
}

export function hayChoqueHorario(intervalos: readonly IntervaloHorario[]): boolean {
  const ordenados = ordenarIntervalos(intervalos);
  for (let i = 0; i < ordenados.length - 1; i++) {
    const actual = ordenados[i]!;
    const siguiente = ordenados[i + 1]!;
    if (siguiente.inicioMin < actual.finMin) {
      return true;
    }
  }
  return false;
}

export function detectarConflictosHorario(
  intervalos: readonly IntervaloHorario[],
): ConflictoHorario[] {
  const ordenados = ordenarIntervalos(intervalos);
  const conflictos: ConflictoHorario[] = [];
  for (let i = 0; i < ordenados.length - 1; i++) {
    const actual = ordenados[i]!;
    const siguiente = ordenados[i + 1]!;
    if (siguiente.inicioMin < actual.finMin) {
      conflictos.push({ actual, siguiente });
    }
  }
  return conflictos;
}