/**
 * Répartit les éléments du menu pied de page en 2 colonnes.
 * Un élément sans `column` (anciennes données) est placé automatiquement :
 * première moitié en colonne 1, seconde moitié en colonne 2.
 */
export function splitFooterColumns(items) {
  const sorted = items.slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const half = Math.ceil(sorted.length / 2);
  const withCol = sorted.map((it, i) => ({
    ...it,
    column: it.column === 1 || it.column === 2 ? it.column : (i < half ? 1 : 2),
  }));
  return [withCol.filter((i) => i.column === 1), withCol.filter((i) => i.column === 2)];
}
