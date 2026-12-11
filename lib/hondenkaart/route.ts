export interface Vorm { pad: string; grenzen: number[] }
export type Vormen = Record<string, Vorm>;
type Punt = [number, number];

function inRing([x, y]: Punt, ring: Punt[]) {
  let binnen = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) binnen = !binnen;
  }
  return binnen;
}

// De bestaande SVG-bestanden bevatten gesloten Lambert-ringen met alleen M en Z.
export function binnenpunt(vorm: Vorm): Punt | undefined {
  const ringen = [...vorm.pad.matchAll(/M([^Z]+)Z/g)].map(match =>
    match[1].trim().split(/\s+/).map(tekst => tekst.split(',').map(Number) as Punt));
  const [x0, y0, x1, y1] = vorm.grenzen;
  for (let afstand = 0; afstand <= 24; afstand++) {
    for (let y = -afstand; y <= afstand; y++) {
      for (let x = -afstand; x <= afstand; x++) {
        if (Math.max(Math.abs(x), Math.abs(y)) !== afstand) continue;
        const punt: Punt = [x0 + (x1 - x0) * (.5 + x / 50), y0 + (y1 - y0) * (.5 + y / 50)];
        if (ringen.reduce((binnen, ring) => binnen !== inRing(punt, ring), false)) return punt;
      }
    }
  }
}

export function tekenRoute([x0, y0]: Punt, [x1, y1]: Punt) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const buiging = Math.min(64, Math.max(25, Math.abs(dx) * .17));
  const middenY = Math.max(72, Math.min(360, y0 + dy / 2 - buiging));
  return `M${x0},${y0} C${x0 + dx * .28},${middenY} ${x1 - dx * .24},${middenY} ${x1},${y1}`;
}
