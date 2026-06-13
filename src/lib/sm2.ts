import type { StudyQuality } from './types';

export interface SM2Card {
  easeFactor: number; // Factor de facilidad, mín 1.3, inicial 2.5
  intervalDays: number; // Días hasta próxima revisión
  repetitions: number; // Veces revisada correctamente seguidas
}

/**
 * Algoritmo SM-2 (SuperMemo 2) para repetición espaciada.
 * quality: 0-5 (0=blackout, 3=correct hard, 5=perfect)
 */
export function sm2Update(card: SM2Card, quality: number): SM2Card {
  // Si la calidad es baja, reiniciamos las repeticiones.
  if (quality < 3) {
    return {
      ...card,
      repetitions: 0,
      intervalDays: 1,
      easeFactor: card.easeFactor, // el ease factor no cambia en errores
    };
  }

  const newEF = Math.max(
    1.3,
    card.easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
  );

  let newInterval: number;
  if (card.repetitions === 0) {
    newInterval = 1;
  } else if (card.repetitions === 1) {
    newInterval = 6;
  } else {
    newInterval = Math.round(card.intervalDays * newEF);
  }

  return {
    easeFactor: newEF,
    intervalDays: newInterval,
    repetitions: card.repetitions + 1,
  };
}

// Traduce la calidad de los botones de la UI a valor SM-2.
export const qualityMap: Record<StudyQuality, number> = {
  hard: 1,
  good: 3,
  easy: 5,
};

/** Calcula la fecha de la próxima revisión en ISO a partir de los días. */
export function nextReviewDate(intervalDays: number): string {
  const date = new Date();
  date.setDate(date.getDate() + intervalDays);
  return date.toISOString();
}
