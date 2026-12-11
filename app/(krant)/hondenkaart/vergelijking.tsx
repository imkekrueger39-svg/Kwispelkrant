'use client';

import { useEffect, useRef, useState } from 'react';
import { Flower2, PawPrint } from 'lucide-react';
import { gemeenten, provincies, getal, waarde, bronnen, peildatum } from '../../../lib/hondenkaart/model';
import type { Dier, Gebied, Gemeente, Modus } from '../../../lib/hondenkaart/model';
import { berekenBattle } from '../../../lib/hondenkaart/battle';
import { Zoekgemeente } from './zoekgemeente';
import stijl from './hondenkaart.module.css';

export function ModusKnoppen({ modus, wijzig }: { modus: Modus; wijzig: (modus: Modus) => void }) {
  return (
    <div className={stijl.segment} role="group" aria-label="Rekeneenheid">
      <button type="button" aria-pressed={modus === 'absoluut'} onClick={() => wijzig('absoluut')}>Absoluut</button>
      <button type="button" aria-pressed={modus === 'relatief'} onClick={() => wijzig('relatief')}>Per 1.000 inwoners</button>
    </div>
  );
}

interface BattleProps {
  uitgedaagd?: Gemeente;
  tegenstander?: Gemeente;
  zoekTegenstander?: boolean;
  titelRef: React.Ref<HTMLHeadingElement>;
}

const duur = 1850;
const maten: { dier: Dier; modus: Modus; label: string }[] = [
  { dier: 'honden', modus: 'absoluut', label: 'Geregistreerde honden (absoluut)' },
  { dier: 'katten', modus: 'absoluut', label: 'Geregistreerde katten (absoluut)' },
  { dier: 'honden', modus: 'relatief', label: 'Honden per 1.000 inwoners' },
  { dier: 'katten', modus: 'relatief', label: 'Katten per 1.000 inwoners' },
];

export function Vergelijking({ uitgedaagd, tegenstander, zoekTegenstander, titelRef }: BattleProps) {
  const [niveau, setNiveau] = useState<'provincies' | 'gemeenten'>('gemeenten');
  const [maat, setMaat] = useState(0);
  const [keuzes, setKeuzes] = useState({
    provincies: ['10000', '70000'],
    gemeenten: [uitgedaagd?.code ?? '44021', tegenstander?.code ?? (zoekTegenstander ? '' : uitgedaagd?.code === '11002' ? '44021' : '11002')],
  });
  const [status, zetStatus] = useState<'idle' | 'counting' | 'finished'>('idle');
  const [stand, zetStand] = useState(0);
  const cyclus = useRef(0);
  const opties = niveau === 'provincies' ? provincies : gemeenten;
  const [links, rechts] = keuzes[niveau].map(code => opties.find(g => g.code === code));
  const { dier, modus } = maten[maat];
  const zelfde = !!links && links.code === rechts?.code;
  const klaar = !!links && !!rechts && !zelfde;
  const resultaat = klaar ? berekenBattle(links, rechts, dier, modus) : undefined;
  const winnaar = resultaat?.winnaar === 1 ? links : resultaat?.winnaar === -1 ? rechts : undefined;
  const verliezer = winnaar === links ? rechts : links;
  const aantallen = [links, rechts].map(gebied => gebied ? waarde(gebied, dier, modus) : 0);
  const max = Math.max(...aantallen, 1);
  const eenheid = modus === 'relatief' ? `${dier} per 1.000 inwoners` : `geregistreerde ${dier}`;

  function reset() {
    cyclus.current++;
    zetStatus('idle');
    zetStand(0);
  }

  function kies(kant: number, code: string) {
    reset();
    setKeuzes(vorig => ({ ...vorig, [niveau]: vorig[niveau].map((waarde, i) => i === kant ? code : waarde) }));
  }

  function onthul() {
    if (!klaar) return;
    cyclus.current++;
    zetStand(1);
    zetStatus('finished');
  }

  function start() {
    if (!klaar) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onthul();
      return;
    }
    cyclus.current++;
    zetStand(0);
    zetStatus('counting');
  }

  useEffect(() => {
    if (status !== 'counting') return;
    const generatie = cyclus.current;
    let frame = 0;
    let begin: number | undefined;
    function teken(nu: number) {
      if (generatie !== cyclus.current) return;
      begin ??= nu;
      const tijd = Math.min((nu - begin) / duur, 1);
      const race = Math.max(0, (tijd - .15) / .85);
      zetStand(1 - (1 - race) ** 2);
      if (tijd < 1) frame = requestAnimationFrame(teken);
      else zetStatus('finished');
    }
    const voorkeur = window.matchMedia('(prefers-reduced-motion: reduce)');
    function bijVoorkeur() {
      if (voorkeur.matches) {
        cancelAnimationFrame(frame);
        zetStand(1);
        zetStatus('finished');
      }
    }
    voorkeur.addEventListener('change', bijVoorkeur);
    frame = requestAnimationFrame(teken);
    return () => {
      cancelAnimationFrame(frame);
      voorkeur.removeEventListener('change', bijVoorkeur);
    };
  }, [status]);

  return (
    <section className={`${stijl.paneel} ${stijl.wedstrijd}`} id="battle" aria-labelledby="battle-titel">
      <header className={stijl.wedstrijdKop}>
        <Flower2 aria-hidden="true" size={28} />
        <div><h2 tabIndex={-1} ref={titelRef} id="battle-titel">De Grote Gemeentebattle</h2>
          <p>Twee gemeenten. Eén hondenkampioen. Wie wint?</p></div>
        <PawPrint aria-hidden="true" size={28} />
      </header>
      <div className={stijl.battleBediening}>
        <div className={stijl.segment} role="group" aria-label="Gebiedstype">
          {(['gemeenten', 'provincies'] as const).map(type => <button key={type} type="button" aria-pressed={niveau === type}
            onClick={() => { if (niveau !== type) { reset(); setNiveau(type); } }}>
            {type === 'gemeenten' ? 'Gemeenten' : 'Provincies'}
          </button>)}
        </div>
        <label className={stijl.battleMaat}>Maatstaf
          <select value={maat} onChange={event => { reset(); setMaat(Number(event.target.value)); }}>
            {maten.map(({ label }, i) => <option value={i} key={label}>{label}</option>)}
          </select>
        </label>
      </div>
      <div className={stijl.arena}>
        {[links, rechts].map((gebied, i) => {
          const label = `${i === 0 ? 'Eerste' : 'Tweede'} ${niveau === 'provincies' ? 'provincie' : 'gemeente'}`;
          return <div key={i} className={stijl.deelnemer}>
            {niveau === 'gemeenten'
              ? <Zoekgemeente label={label} beginwaarde={gebied?.naam} kies={code => kies(i, code)} werkInvoerBij={() => kies(i, '')} />
              : <label>{label}<select value={gebied?.code} onChange={event => kies(i, event.target.value)}>
                {opties.map(optie => <option key={optie.code} value={optie.code}>{optie.naam}</option>)}
              </select></label>}
          </div>;
        })}
        <span className={stijl.versus} aria-hidden="true">VS.</span>
      </div>
      {zelfde && <p role="status">Kies twee verschillende {niveau} om te starten.</p>}
      <div className={stijl.banen} aria-hidden={status !== 'finished'}>
        {[links, rechts].map((gebied, i) => <Baan key={i} gebied={gebied} aantal={aantallen[i]} max={max} modus={modus}
          stand={stand} toonCijfer={status !== 'idle'} tweede={i === 1} />)}
      </div>
      <div className={stijl.battleActies}>
        <button type="button" className={stijl.verras} disabled={!klaar || status === 'counting'} onClick={start}>
          {status === 'finished' ? 'Rematch!' : 'Start de battle!'}
        </button>
        {status !== 'finished' && <button type="button" disabled={!klaar} onClick={onthul}>
          {status === 'counting' ? 'Animatie overslaan' : 'Onthul direct'}
        </button>}
        {status === 'counting' && <span aria-hidden="true">{stand === 0 ? 'Klaar voor de start…' : 'De race loopt!'}</span>}
      </div>
      <div aria-live="polite" aria-atomic="true">
        {status === 'finished' && resultaat && links && rechts && <div className={stijl.uitslag}>
          <div className={stijl.kampioen}><PawPrint size={26} aria-hidden="true" />
            <strong>{winnaar ? (dier === 'honden' ? 'Hondenkampioen!' : 'Kattenkampioen!') : 'Gelijkspel'}</strong>
            {winnaar && <span>{winnaar.naam}</span>}
          </div>
          <div>
            <p className={stijl.noot}>{links.naam} {getal(aantallen[0], modus)} · {rechts.naam} {getal(aantallen[1], modus)}. Maatstaf: {eenheid}.</p>
            {winnaar && verliezer
              ? <p>{winnaar.naam} telt {modus === 'relatief' && resultaat.verschil < .1 ? 'minder dan 0,1' : getal(resultaat.verschil, modus)} meer {eenheid} dan {verliezer.naam}.</p>
              : <p>{links.naam} en {rechts.naam} komen uit op hetzelfde cijfer.</p>}
            {resultaat.omgekeerd && <p>Per 1.000 inwoners ligt het cijfer in {winnaar?.naam} hoger, ondanks een lager absoluut aantal.</p>}
            {modus === 'relatief' && <p className={stijl.noot}>
              Exacte berekening vóór afronding: |{getal(links[dier])} ÷ {getal(links.inwoners)} − {getal(rechts[dier])} ÷ {getal(rechts.inwoners)}| × 1.000.
            </p>}
          </div>
        </div>}
      </div>
      <p className={stijl.noot}>Peildatum {dier}: {peildatum[dier]}. DogID-registraties stemmen niet noodzakelijk overeen met het exacte aantal levende honden. Een groter gebied kan absoluut hoger eindigen en per 1.000 inwoners lager. Bevolking op 1 januari 2026 volgens <a href={bronnen.bevolking}>Statbel</a>.</p>
    </section>
  );
}

function Baan({ gebied, aantal, max, modus, stand, toonCijfer, tweede }: {
  gebied?: Gebied; aantal: number; max: number; modus: Modus; stand: number; toonCijfer: boolean; tweede: boolean;
}) {
  const tussenwaarde = modus === 'absoluut' ? Math.floor(aantal * stand) : aantal * stand;
  return <div data-tweede={tweede} className={`${stijl.balk} ${stijl.racebaan}`}>
    <span>{gebied?.naam ?? 'Kies een gemeente'} <strong>{toonCijfer ? getal(tussenwaarde, modus) : '—'}</strong></span>
    <div aria-hidden="true"><i style={{ transform: `scaleX(${stand * aantal / max})` }} /></div>
  </div>;
}
