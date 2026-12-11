import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { provincies, gemeenten, totaalHonden, waarde, rangschik, zoekterm,
  kattenVoor, hondenVoor, gelijk, verrassingen, schaal, kleurklasse } from '../lib/hondenkaart/model.ts';
import grenzen from '../lib/hondenkaart/provinciegrenzen.json' with { type: 'json' };

const verwacht = {
  '10000': [67, 343259, 177173, 1931891],
  '70000': [38, 229944, 81746, 908582],
  '40000': [55, 318691, 175008, 1611409],
  '20001': [63, 231041, 116173, 1210797],
  '30000': [62, 261828, 122938, 1235671],
};
const som = (rijen, veld) => rijen.reduce((totaal, rij) => totaal + rij[veld], 0);
const opNaam = naam => gemeenten.find(g => g.naam === naam);

test('285 unieke gemeenten en vijf provinciecodes; DogID, CatID en bevolking sluiten afzonderlijk aan', () => {
  assert.equal(gemeenten.length, 285);
  assert.equal(new Set(gemeenten.map(g => g.code)).size, 285);
  assert.equal(new Set(gemeenten.map(g => zoekterm(g.naam))).size, 285);
  assert.deepEqual(provincies.map(p => p.code).sort(), Object.keys(verwacht).sort());
  assert.equal(totaalHonden, 1384763);
  assert.equal(som(provincies, 'katten'), 673038);
  assert.equal(som(provincies, 'inwoners'), 6898350);

  for (const p of provincies) {
    const leden = gemeenten.filter(g => g.provincie === p.code);
    const [aantal, ...totalen] = verwacht[p.code];
    assert.equal(leden.length, aantal, p.naam);
    const velden = ['honden', 'katten', 'inwoners'];
    assert.deepEqual(velden.map(veld => p[veld]), totalen, p.naam);
    assert.deepEqual(velden.map(veld => som(leden, veld)), totalen, p.naam);
  }
  assert.ok(gemeenten.every(g => [g.honden, g.katten, g.inwoners].every(n => Number.isInteger(n) && n > 0)));
});

test('fusienamen, NIS-codes en kolomvolgorde stemmen overeen met de bronnen', () => {
  const selectie = {
    'Beveren-Kruibeke-Zwijndrecht': ['46030', '40000', 13974, 7537],
    'Bilzen-Hoeselt': ['73110', '70000', 11074, 3693],
    'Tessenderlo-Ham': ['71071', '70000', 8402, 3670],
    'Tongeren-Borgloon': ['73111', '70000', 14104, 5068],
    'Merelbeke-Melle': ['44088', '40000', 6883, 4268],
    'Nazareth-De Pinte': ['44086', '40000', 4096, 2629],
    'Pajottegem': ['23106', '20001', 7249, 2466],
  };
  for (const [naam, waarden] of Object.entries(selectie)) {
    const g = opNaam(naam);
    assert.deepEqual([g.code, g.provincie, g.honden, g.katten], waarden, naam);
  }
});

test('kaartlagen hebben exact de betrokken NIS-codes en niet-lege geometrie', async () => {
  assert.deepEqual(Object.keys(grenzen).sort(), Object.keys(verwacht).sort());
  for (const p of provincies) {
    const vormen = JSON.parse(await readFile(new URL(`../public/hondenkaart/${p.code}.json`, import.meta.url), 'utf8'));
    assert.deepEqual(Object.keys(vormen).sort(), gemeenten.filter(g => g.provincie === p.code).map(g => g.code).sort());
    for (const vorm of [grenzen[p.code], ...Object.values(vormen)]) {
      assert.match(vorm.pad, /^M[\d., -]+Z/);
      const [x0, y0, x1, y1] = vorm.grenzen;
      assert.ok([x0, y0, x1, y1].every(Number.isFinite) && x0 < x1 && y0 < y1);
    }
  }
});

test('contrast, verrassingen en relatieve rangschikking volgen de bronwaarden', () => {
  assert.deepEqual(kattenVoor.map(g => [g.naam, g.katten - g.honden]), [['Bertem', 16], ['Gent', 3292]]);
  assert.equal(hondenVoor.length, 283);
  assert.equal(gelijk.length, 0);
  assert.equal(verrassingen[0].gemeente.naam, 'Gent');
  assert.equal(verrassingen[1].gemeente.naam, 'Bertem');
  const kleinste = [...hondenVoor].map(g => g.honden - g.katten).sort((a, b) => a - b).slice(0, 3);
  assert.deepEqual(verrassingen.slice(2).map(({ gemeente: g }) => g.honden - g.katten), kleinste);
  const gent = opNaam('Gent');
  assert.equal(waarde(gent, 'honden', 'absoluut'), 27601);
  assert.equal(waarde(gent, 'honden', 'relatief'), 27601 * 1000 / 274042);
  assert.equal(rangschik('honden', 'absoluut')[0].naam, 'Antwerpen');
  assert.equal(rangschik('katten', 'absoluut')[0].katten, 44733);
  for (const dier of ['honden', 'katten']) {
    const ranglijst = rangschik(dier, 'relatief');
    assert.equal(ranglijst.length, 285);
    assert.ok(ranglijst.every((g, i) => i === 0 || waarde(g, dier, 'relatief') <= waarde(ranglijst[i - 1], dier, 'relatief')));
  }
  assert.equal(zoekterm('Beveren Kruibeke-Zwijndrecht'), zoekterm('Beveren-Kruibeke-Zwijndrecht'));
  assert.equal(zoekterm('Sint-Génesius-Rode'), zoekterm('Sint Genesius Rode'));
});

test('legenda en kaart gebruiken dezelfde kleurklassen met inclusieve ondergrens', () => {
  for (const dier of ['honden', 'katten']) {
    for (const gemeente of [true, false]) {
      const drempels = schaal(dier, gemeente);
      assert.equal(kleurklasse(0, drempels), 0);
      drempels.forEach((getal, i) => {
        assert.equal(kleurklasse(getal - 1, drempels), i);
        assert.equal(kleurklasse(getal, drempels), i + 1);
      });
    }
  }
});

test('de battle vergelijkt exact, inclusief een echt gelijkspel en een omgekeerde rangorde', async () => {
  const { berekenBattle } = await import('../lib/hondenkaart/battle.ts');
  const boom = opNaam('Boom');
  const sintLievens = opNaam('Sint-Lievens-Houtem');
  assert.deepEqual(berekenBattle(boom, sintLievens, 'honden', 'absoluut'), { winnaar: 0, verschil: 0, omgekeerd: false });
  assert.equal(berekenBattle(boom, sintLievens, 'honden', 'relatief').winnaar,
    Math.sign(waarde(boom, 'honden', 'relatief') - waarde(sintLievens, 'honden', 'relatief')));
  const gent = opNaam('Gent');
  const bertem = opNaam('Bertem');
  assert.deepEqual(berekenBattle(gent, bertem, 'honden', 'absoluut'), { winnaar: 1, verschil: 25751, omgekeerd: false });
  assert.equal(berekenBattle(gent, bertem, 'honden', 'relatief').omgekeerd, true);
  assert.equal(berekenBattle(gent, bertem, 'katten', 'absoluut').verschil, 29027);
});

test('alle doelgemeenten voor de speurtocht hebben een geprojecteerd binnenpunt', async () => {
  const { binnenpunt, tekenRoute } = await import('../lib/hondenkaart/route.ts');
  for (const { gemeente } of verrassingen) {
    const vormen = JSON.parse(await readFile(new URL(`../public/hondenkaart/${gemeente.provincie}.json`, import.meta.url), 'utf8'));
    const vorm = vormen[gemeente.code];
    const doel = binnenpunt(vorm);
    assert.ok(doel, gemeente.naam);
    const [x0, y0, x1, y1] = vorm.grenzen;
    assert.ok(doel[0] > x0 && doel[0] < x1 && doel[1] > y0 && doel[1] < y1);
    const start = binnenpunt(grenzen['30000']);
    const route = tekenRoute(start, doel);
    assert.ok(route.startsWith(`M${start.join(',')} C`));
    assert.ok(route.endsWith(doel.join(',')));
  }
});
