'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDownToLine, ArrowRight, Cat, Dog, Shuffle } from 'lucide-react';
import { bronnen, dieren, gemeenten, provincies, getal, peildatum, rangschik, waarde, verrassingen, kattenVoor, hondenVoor, gelijk } from '../../../lib/hondenkaart/model';
import type { Dier, Gebied, Gemeente, Modus } from '../../../lib/hondenkaart/model';
import { Kaart } from './kaart';
import type { Tocht } from './kaart';
import { Vergelijking, ModusKnoppen } from './vergelijking';
import { Zoekgemeente } from './zoekgemeente';
import stijl from './hondenkaart.module.css';

export default function Reportage() {
  const [dier, setDier] = useState<Dier>('honden');
  const [provinciecode, setProvincie] = useState('');
  const [gemeentecode, setGemeente] = useState('');
  const [vondstIndex, setVondstIndex] = useState(-1);
  const [tocht, setTocht] = useState<Tocht>();
  const volgnummer = useRef(0);
  const volgendeVondst = useRef(-1);
  const actief = useRef<{ id: number; index: number } | null>(null);
  const eigenGemeente = useRef<Gemeente | undefined>(undefined);
  const [uitdaging, setUitdaging] = useState<{ gemeente: Gemeente; tegenstander?: Gemeente; zoekTegenstander?: boolean; volgnummer: number }>();
  const [rangmodus, setRangmodus] = useState<Modus>('absoluut');
  const [volledig, setVolledig] = useState(false);
  const titelRef = useRef<HTMLHeadingElement>(null);
  const moetFocussen = useRef(false);
  const kaartTitel = useRef<HTMLHeadingElement>(null);
  const profielRef = useRef<HTMLDivElement>(null);
  const provincie = provincies.find(p => p.code === provinciecode);
  const gemeente = gemeenten.find(g => g.code === gemeentecode);
  const gebied = gemeente ?? provincie;
  const ranglijst = rangschik(dier, rangmodus);
  const rangnummers = new Map<number, number>();
  ranglijst.forEach((g, i) => {
    const resultaat = waarde(g, dier, rangmodus);
    if (!rangnummers.has(resultaat)) rangnummers.set(resultaat, i + 1);
  });
  const vondst = verrassingen[vondstIndex % verrassingen.length];

  useEffect(() => {
    if (uitdaging && moetFocussen.current) {
      titelRef.current?.focus();
      moetFocussen.current = false;
    }
  }, [uitdaging]);

  function stopTocht() {
    actief.current = null;
    setTocht(undefined);
  }

  function kiesProvincie(code: string) {
    stopTocht();
    setProvincie(code);
    setGemeente('');
  }

  function kiesGemeente(code: string) {
    stopTocht();
    const keuze = gemeenten.find(g => g.code === code);
    if (!keuze) return;
    setProvincie(keuze.provincie);
    setGemeente(code);
  }

  const rondTochtAf = useCallback((id: number) => {
    const selectie = actief.current;
    if (!selectie || selectie.id !== id) return;
    actief.current = null;
    const resultaat = verrassingen[selectie.index % verrassingen.length];
    setTocht(undefined);
    setDier(resultaat.dier);
    setProvincie(resultaat.gemeente.provincie);
    setGemeente(resultaat.gemeente.code);
    setVondstIndex(selectie.index);
  }, []);

  function verras() {
    const index = ++volgendeVondst.current;
    const id = ++volgnummer.current;
    const resultaat = verrassingen[index % verrassingen.length];
    actief.current = { id, index };
    setVondstIndex(-1);
    setDier(resultaat.dier);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      rondTochtAf(id);
      return;
    }
    setTocht({ id, bestemming: resultaat.gemeente, vertrek: provinciecode || tocht?.vertrek });
  }

  function daagUit(gemeente: Gemeente, metMijnGemeente = false) {
    moetFocussen.current = true;
    const tegenstander = metMijnGemeente && eigenGemeente.current?.code !== gemeente.code ? eigenGemeente.current : undefined;
    setUitdaging(vorig => ({ gemeente, tegenstander, zoekTegenstander: metMijnGemeente, volgnummer: (vorig?.volgnummer ?? 0) + 1 }));
  }

  function toonOpKaart(code: string) {
    kiesGemeente(code);
    kaartTitel.current?.focus();
  }

  return (
    <>
      <section id="atlas" className={stijl.verkenner} aria-labelledby="atlas-titel">
        <div className={stijl.sectiekop}>
          <div>
            <h2 id="atlas-titel" tabIndex={-1} ref={kaartTitel}>Verken de kaart</h2>
            <p>Kies een provincie of zoek meteen jouw gemeente.</p>
          </div>
          <div className={stijl.segment} role="group" aria-label="Toon registraties van">
            <button type="button" aria-pressed={dier === 'honden'} onClick={() => setDier('honden')}><Dog size={18} aria-hidden="true" /> Honden</button>
            <button type="button" aria-pressed={dier === 'katten'} onClick={() => setDier('katten')}><Cat size={18} aria-hidden="true" /> Katten</button>
          </div>
        </div>
        <div className={stijl.verkenGrid}>
          <Kaart dier={dier} provincie={provincie} gemeente={gemeente} kiesProvincie={kiesProvincie}
            kiesGemeente={kiesGemeente} overzicht={() => kiesProvincie('')} tocht={tocht} klaar={rondTochtAf} />
          <aside className={stijl.zijpaneel} aria-label="Zoeken en selectiedetails">
            <Zoekgemeente kies={code => {
              eigenGemeente.current = gemeenten.find(g => g.code === code);
              kiesGemeente(code);
            }} />
            <div ref={profielRef} tabIndex={-1} className={stijl.profiel} aria-live="polite">
              {gebied ? <Profiel gebied={gebied} gemeente={gemeente} provincie={provincie} dier={dier} daagUit={daagUit} />
                : <>
                  <span className={stijl.stempel} aria-hidden="true">✿</span>
                  <h3>Van kust tot Kempen</h3>
                  <p>Klik op een provincie om de gemeenten en hun registraties te bekijken.</p>
                </>}
            </div>
            <div className={stijl.gidsen}>
              <Image src="/brand/lio-en-lily.png" alt=""
                width={160} height={90} sizes="110px" />
              <button type="button" className={stijl.verras} onClick={verras}>
                <Shuffle size={17} aria-hidden="true" /> Verras mij!
              </button>
            </div>
          </aside>
        </div>
        <div>
          {vondst && <div className={stijl.vondst}>
            <span aria-hidden="true">✦</span>
            <div>
              <div aria-live="polite">
              <p className={stijl.label}>Lily en Lio snuffelden dit uit</p>
              <h3>{vondst.gemeente.naam} heeft {getal(Math.abs(vondst.gemeente.honden - vondst.gemeente.katten))} meer geregistreerde {vondst.dier}</h3>
              <p>{getal(vondst.gemeente[vondst.dier])} {vondst.dier} − {getal(vondst.gemeente[vondst.dier === 'honden' ? 'katten' : 'honden'])} {vondst.dier === 'honden' ? 'katten' : 'honden'}.
                {' '}Selectieregel: {vondst.regel}. <a href={bronnen.dieren}>Dierenwelzijn Vlaanderen, officiële PDF</a>.</p>
              <p className={stijl.noot}>Honden op {peildatum.honden} · katten op {peildatum.katten}.</p>
              </div>
              <div className={stijl.battleActies}>
                <button type="button" onClick={() => { verras(); kaartTitel.current?.focus(); }}>Verras mij opnieuw!</button>
                <button type="button" onClick={() => { kiesGemeente(vondst.gemeente.code); profielRef.current?.focus(); }}>Bekijk deze gemeente</button>
                <button type="button" onClick={() => daagUit(vondst.gemeente, true)}>Vergelijk met mijn gemeente</button>
              </div>
            </div>
          </div>}
        </div>
      </section>

      <Vergelijking key={uitdaging?.volgnummer ?? 0} uitgedaagd={uitdaging?.gemeente} tegenstander={uitdaging?.tegenstander}
        zoekTegenstander={uitdaging?.zoekTegenstander} titelRef={titelRef} />

      <section className={stijl.paneel} aria-labelledby="ranking-titel">
        <div className={stijl.sectiekop}>
          <h2 id="ranking-titel">Gemeenten op een rij</h2>
          <ModusKnoppen modus={rangmodus} wijzig={setRangmodus} />
        </div>
        <p>Ranglijst voor {dier} op {peildatum[dier]}. Kies een gemeente om haar op de kaart te zien. Bij gelijke waarden delen gemeenten een plaats.</p>
        <div className={stijl.tabelvak}>
          <table>
            <caption className="visueel-verborgen">Gemeenten naar geregistreerde {dier}</caption>
            <thead><tr><th scope="col">Plaats</th><th scope="col">Gemeente</th><th scope="col">{rangmodus === 'absoluut' ? 'Registraties' : 'Per 1.000 inwoners'}</th></tr></thead>
            <tbody>{ranglijst.slice(0, volledig ? undefined : 10).map(g => <tr key={g.code}>
              <td>{rangnummers.get(waarde(g, dier, rangmodus))}</td><th scope="row"><button type="button" className={stijl.tekstknop} onClick={() => toonOpKaart(g.code)}>{g.naam}</button></th>
              <td>{getal(waarde(g, dier, rangmodus), rangmodus)}</td>
            </tr>)}</tbody>
          </table>
        </div>
        <button type="button" className={stijl.tekstknop} aria-expanded={volledig} onClick={() => setVolledig(!volledig)}>
          {volledig ? 'Toon de eerste 10 gemeenten' : `Toon alle ${gemeenten.length} gemeenten`}
        </button>
      </section>

      <section className={stijl.paneel} aria-labelledby="contrast-titel">
        <div className={stijl.sectiekop}>
          <h2 id="contrast-titel">Hondenland of kattenland?</h2>
          <div className={stijl.segment} role="group" aria-label="Registraties op de kaart">
            <button type="button" aria-pressed={dier === 'honden'} onClick={() => setDier('honden')}>Honden</button>
            <button type="button" aria-pressed={dier === 'katten'} onClick={() => setDier('katten')}>Katten</button>
          </div>
        </div>
        <p>In {getal(kattenVoor.length)} gemeenten telt CatID meer registraties dan DogID. De peildata verschillen. Honden op {peildatum.honden} en katten op {peildatum.katten}.</p>
        <div className={stijl.contrast}>
          <Contrastlijst groep={kattenVoor} dier="katten" kies={toonOpKaart} />
          <Contrastlijst groep={hondenVoor} dier="honden" kies={toonOpKaart} />
          {gelijk.length > 0 && <p>Gelijke aantallen in {gelijk.map(g => g.naam).join(', ')}.</p>}
        </div>
      </section>
    </>
  );
}

function Contrastlijst({ groep, dier, kies }: { groep: Gemeente[]; dier: Dier; kies: (code: string) => void }) {
  return <details className={stijl.contrastlijst}>
    <summary>Meer {dier} · {getal(groep.length)} gemeenten</summary>
    <ul>{groep.map(g => <li key={g.code}>
      <button type="button" className={stijl.tekstknop} onClick={() => kies(g.code)}>{g.naam}</button>
      <span>+{getal(Math.abs(g.honden - g.katten))}</span>
    </li>)}</ul>
  </details>;
}

function Profiel({ gebied, gemeente, provincie, dier, daagUit }: {
  gebied: Gebied; gemeente?: Gemeente; provincie?: Gebied; dier: Dier; daagUit: (gemeente: Gemeente) => void;
}) {
  return (
    <>
      <p className={stijl.label}>{gemeente ? `Gemeente · ${provincie?.naam}` : 'Provincie'}</p>
      <h3>{gebied.naam}</h3>
      <dl className={stijl.cijfers} key={gebied.code}>
        {dieren.map(soort => <div key={soort}>
          <dt>{soort === 'honden' ? 'DogID · Honden' : 'CatID · Katten'}</dt>
          <dd><strong>{getal(gebied[soort])}</strong><small>{peildatum[soort]}</small></dd>
        </div>)}
      </dl>
      {gemeente && provincie && <>
        <p className={stijl.noot}>Per 1.000 inwoners in {gemeente.naam} tegenover de hele provincie</p>
        <ul className={stijl.profielVergelijking}>{dieren.map(soort => <li key={soort}>
          {getal(waarde(gemeente, soort, 'relatief'), 'relatief')} tegenover {getal(waarde(provincie, soort, 'relatief'), 'relatief')} {soort}
        </li>)}</ul>
      </>}
      <p className={stijl.noot}>Bron <a href={bronnen.dieren}>Dierenwelzijn Vlaanderen, PDF</a>. Registraties geven geen exacte telling van levende dieren.</p>
      {gemeente && <div className={stijl.profielActies}>
        <button type="button" onClick={() => daagUit(gemeente)}>Daag een andere gemeente uit <ArrowRight size={16} aria-hidden="true" /></button>
        <Download key={`${gemeente.code}-${dier}`} gemeente={gemeente} dier={dier} />
      </div>}
    </>
  );
}

function Download({ gemeente, dier }: { gemeente: Gemeente; dier: Dier }) {
  const [status, setStatus] = useState('');
  const [url, setUrl] = useState('');
  const naam = `kwispelkrant-${gemeente.naam.toLowerCase().replace(/\s+/g, '-')}-${dier}.png`;
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  async function download() {
    setStatus('Datakaart maken…');
    try {
      const { maakPng } = await import('./gemeentekaart');
      const adres = URL.createObjectURL(await maakPng(gemeente, dier));
      setUrl(adres);
      const link = document.createElement('a');
      link.href = adres;
      link.download = naam;
      document.body.append(link);
      link.click();
      link.remove();
      setStatus('PNG klaar.');
    } catch {
      setStatus('PNG maken is mislukt. Probeer opnieuw.');
    }
  }

  return <>
    <button type="button" onClick={download} disabled={status === 'Datakaart maken…'}>
      <ArrowDownToLine size={17} aria-hidden="true" /> Download gemeentekaart (PNG)
    </button>
    <div role="status" className={stijl.noot}>
      {status} {url && <a href={url} download={naam}>PNG opslaan</a>}
    </div>
  </>;
}
