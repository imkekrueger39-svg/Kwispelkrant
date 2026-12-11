import gegevens from './registraties.json' with { type: 'json' };

export type Dier = 'honden' | 'katten';
export type Modus = 'absoluut' | 'relatief';

export interface Gebied {
  code: string;
  naam: string;
  honden: number;
  katten: number;
  inwoners: number;
}

export interface Gemeente extends Gebied {
  provincie: string;
}

export const provincies: Gebied[] = gegevens.provincies;
export const gemeenten: Gemeente[] = [...gegevens.gemeenten].sort((a, b) => a.naam.localeCompare(b.naam, 'nl-BE'));

export const bronnen = {
  dieren: 'https://assets.vlaanderen.be/image/upload/v1769172068/repositories-prd/Aantal_honden_en_katten_2025_ceiprc.pdf',
  context: 'https://www.vlaanderen.be/dierenwelzijn/werking-en-beleid/cijfers-dierenwelzijn',
  bevolking: 'https://statbel.fgov.be/en/themes/population/structure-population',
  grenzen: 'https://www.vlaanderen.be/digitaal-vlaanderen/nieuws-0/voorlopig-referentiebestand-gemeentegrenzen-toestand-01-01-2025',
};

export const peildatum = { honden: '31 december 2025', katten: '6 januari 2026' };
export const dieren: Dier[] = ['honden', 'katten'];
export const totaalHonden = provincies.reduce((som, p) => som + p.honden, 0);
const heel = new Intl.NumberFormat('nl-BE', { useGrouping: 'always' });
const decimaal = new Intl.NumberFormat('nl-BE', { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: 'always' });

export function getal(n: number, modus: Modus = 'absoluut') {
  return (modus === 'absoluut' ? heel : decimaal).format(n);
}

export function waarde(gebied: Gebied, dier: Dier, modus: Modus) {
  return modus === 'absoluut' ? gebied[dier] : gebied[dier] * 1000 / gebied.inwoners;
}

export function rangschik(dier: Dier, modus: Modus) {
  return [...gemeenten].sort((a, b) => waarde(b, dier, modus) - waarde(a, dier, modus));
}

export function zoekterm(naam: string) {
  return naam.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('nl-BE').replace(/[^a-z0-9]/g, '');
}

export const kattenVoor = gemeenten.filter(g => g.katten > g.honden);
export const hondenVoor = gemeenten.filter(g => g.honden > g.katten);
export const gelijk = gemeenten.filter(g => g.honden === g.katten);

export const verrassingen = [
  ...[...kattenVoor].sort((a, b) => (b.katten - b.honden) - (a.katten - a.honden)).map(gemeente => ({
    gemeente, dier: 'katten' as const, regel: 'CatID-aantal groter dan DogID-aantal',
  })),
  ...[...hondenVoor].sort((a, b) => (a.honden - a.katten) - (b.honden - b.katten)).slice(0, 3).map(gemeente => ({
    gemeente, dier: 'honden' as const, regel: 'Een van de drie kleinste positieve verschillen (DogID min CatID)',
  })),
];

const schalen = {
  provincie: { honden: [250000, 275000, 300000, 325000], katten: [90000, 115000, 140000, 165000] },
  gemeente: { honden: [2000, 5000, 10000, 20000], katten: [1000, 2500, 5000, 10000] },
};

export function schaal(dier: Dier, gemeente: boolean) {
  return schalen[gemeente ? 'gemeente' : 'provincie'][dier];
}

export function kleurklasse(aantal: number, grenzen: number[]) {
  return grenzen.filter(grens => aantal >= grens).length;
}
