'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { ArrowUpLeft } from 'lucide-react';
import provincieVormen from '../../../lib/hondenkaart/provinciegrenzen.json';
import { gemeenten, provincies, getal, schaal, kleurklasse } from '../../../lib/hondenkaart/model';
import type { Dier, Gebied, Gemeente } from '../../../lib/hondenkaart/model';
import { binnenpunt, tekenRoute } from '../../../lib/hondenkaart/route';
import type { Vorm, Vormen } from '../../../lib/hondenkaart/route';
import { Speurtocht, speurIllustratie } from './speurtocht';
import type { Routebeeld } from './speurtocht';
import stijl from './hondenkaart.module.css';

const provinciekaart: Vormen = provincieVormen;
const cache = new Map<string, Vormen>();
const breedte = 1000;
const hoogte = 480;
const labels: Record<string, [number, number, string[]]> = {
  '10000': [602, 146, ['Antwerpen']],
  '70000': [823, 257, ['Limburg']],
  '40000': [380, 234, ['Oost-', 'Vlaanderen']],
  '20001': [602, 311, ['Vlaams-Brabant']],
  '30000': [154, 235, ['West-', 'Vlaanderen']],
};
export const palet = {
  honden: ['#f5d994', '#edae58', '#d9754c', '#ad2831', '#640d14'],
  katten: ['#ffe2e7', '#fd9bb7', '#df648c', '#a42d61', '#67123f'],
};

function camerastand(vorm?: Vorm, gemeente = false) {
  if (!vorm) return 'translate(18px, 33px) scale(1)';
  const [links, boven, rechts, onder] = vorm.grenzen;
  const zoom = Math.min((breedte - 110) / (rechts - links), (hoogte - 90) / (onder - boven), gemeente ? 8 : 3.2);
  return `translate(${breedte / 2 - (links + rechts) * zoom / 2}px, ${hoogte / 2 - (boven + onder) * zoom / 2}px) scale(${zoom})`;
}

async function laadLaag(code: string, signal: AbortSignal) {
  const bestaandeLaag = cache.get(code);
  if (bestaandeLaag) return bestaandeLaag;
  const antwoord = await fetch(`/hondenkaart/${code}.json`, { signal });
  if (!antwoord.ok) throw new Error('Kaartlaag kon niet worden geladen.');
  const laag: Vormen = await antwoord.json();
  if (gemeenten.some(g => g.provincie === code && !laag[g.code]?.pad)) {
    throw new Error('Onvolledige kaartlaag.');
  }
  cache.set(code, laag);
  return laag;
}

export interface Tocht {
  id: number;
  bestemming: Gemeente;
  vertrek?: string;
}

interface KaartProps {
  dier: Dier;
  provincie?: Gebied;
  gemeente?: Gemeente;
  kiesProvincie: (code: string) => void;
  kiesGemeente: (code: string) => void;
  overzicht: () => void;
  tocht?: Tocht;
  klaar: (id: number) => void;
}

export function Kaart({ dier, provincie, gemeente, kiesProvincie, kiesGemeente, overzicht, tocht, klaar }: KaartProps) {
  const id = useId();
  const kaartStatus = useRef<HTMLSpanElement>(null);
  const selectie = useRef<HTMLSelectElement>(null);
  const [geladen, setGeladen] = useState<{ code: string; vormen?: Vormen }>();
  const [poging, setPoging] = useState(0);
  const [route, setRoute] = useState<{ id: number; beeld: Routebeeld }>();
  const tochtId = tocht?.id;
  const bestemming = tocht?.bestemming;
  const vertrek = tocht?.vertrek;
  const einde = useCallback(() => { if (tochtId !== undefined) klaar(tochtId); }, [tochtId, klaar]);
  const code = tocht ? undefined : provincie?.code;
  const vormen = code ? cache.get(code) ?? (geladen?.code === code ? geladen.vormen : undefined) : undefined;
  const fout = !!code && geladen?.code === code && !vormen;
  const grenzen = schaal(dier, !!vormen);
  const leden = gemeenten.filter(g => g.provincie === code);
  const kleur = (g: Gebied) => palet[dier][kleurklasse(g[dier], grenzen)];

  useEffect(() => {
    if (!code || cache.has(code)) return;
    const controller = new AbortController();
    laadLaag(code, controller.signal)
      .then(laag => { if (!controller.signal.aborted) setGeladen({ code, vormen: laag }); })
      .catch(() => {
        if (!controller.signal.aborted) setGeladen({ code });
      });
    return () => controller.abort();
  }, [code, poging]);

  useEffect(() => {
    if (tochtId === undefined || !bestemming) return;
    const controller = new AbortController();
    const voorkeur = window.matchMedia('(prefers-reduced-motion: reduce)');
    let wacht: number | undefined;
    function wijzigVoorkeur() { if (voorkeur.matches) einde(); }
    voorkeur.addEventListener('change', wijzigVoorkeur);

    const illustratie = new window.Image();
    illustratie.src = speurIllustratie;
    Promise.all([laadLaag(bestemming.provincie, controller.signal), illustratie.decode()]).then(([laag]) => {
      if (controller.signal.aborted) return;
      const doelVorm = laag[bestemming.code];
      const doel = doelVorm && binnenpunt(doelVorm);
      if (!doel || voorkeur.matches) { einde(); return; }
      const vertrekpunt = vertrek ? binnenpunt(provinciekaart[vertrek]) : undefined;
      const start = vertrekpunt && Math.hypot(vertrekpunt[0] - doel[0], vertrekpunt[1] - doel[1]) > 200
        ? vertrekpunt
        : binnenpunt(provinciekaart[doel[0] > 460 ? '30000' : '70000']);
      if (!start) { einde(); return; }
      wacht = window.setTimeout(() => setRoute({
        id: tochtId, beeld: { pad: tekenRoute(start, doel), doel, doelPad: doelVorm.pad },
      }), vertrek ? 650 : 120);
    }).catch(() => { if (!controller.signal.aborted) einde(); });
    return () => {
      controller.abort();
      window.clearTimeout(wacht);
      voorkeur.removeEventListener('change', wijzigVoorkeur);
    };
  }, [tochtId, bestemming, vertrek, einde]);

  return (
    <div className={stijl.atlas}>
      <div className={stijl.kaartkop}>
        <span ref={kaartStatus} tabIndex={-1} aria-live="polite">{tocht ? 'Lily & Lio gaan op speurtocht…' : gemeente?.naam ?? provincie?.naam ?? 'Vlaams Gewest'}</span>
        {tocht ? <button type="button" onClick={() => { einde(); kaartStatus.current?.focus(); }}>Overslaan</button> : provincie && (
          <button type="button" onClick={() => { overzicht(); selectie.current?.focus(); }}>
            <ArrowUpLeft size={16} aria-hidden="true" /> Heel Vlaanderen
          </button>
        )}
      </div>
      <div className={stijl.kaartveld}>
        <svg viewBox={`0 0 ${breedte} ${hoogte}`} className={stijl.kaart} aria-hidden="true">
          <g className={stijl.camera} style={{ transform: camerastand(gemeente && vormen ? vormen[gemeente.code] : code ? provinciekaart[code] : undefined, !!gemeente) }}>
            {provincies.map(p => (
              <path key={p.code} d={provinciekaart[p.code].pad} fill={vormen ? '#ded3b6' : kleur(p)}
                fillRule="evenodd" vectorEffect="non-scaling-stroke" onClick={() => kiesProvincie(p.code)}>
                <title>{`${p.naam} · ${getal(p[dier])} ${dier}`}</title>
              </path>
            ))}
            {vormen && leden.map(g => (
              <path key={g.code} d={vormen[g.code].pad} fill={kleur(g)} fillRule="evenodd"
                data-geselecteerd={g.code === gemeente?.code} vectorEffect="non-scaling-stroke"
                onClick={() => kiesGemeente(g.code)}>
                <title>{`${g.naam} · ${getal(g[dier])} ${dier}`}</title>
              </path>
            ))}
            {!code && provincies.map(p => {
              const [x, y, regels] = labels[p.code];
              return <text key={p.code} x={x} y={y} textAnchor="middle" data-licht={kleurklasse(p[dier], grenzen) >= 3}>
                {regels.map((regel, i) => <tspan key={regel} x={x} dy={i ? 23 : 0}>{regel}</tspan>)}
              </text>;
            })}
            {route && route.id === tochtId && <Speurtocht key={tochtId} route={route.beeld} klaar={einde} />}
          </g>
          <g className={stijl.kompas} transform="translate(937 50)">
            <text textAnchor="middle" y="-19">N</text>
            <path d="M0 -12L-7 12L0 7L7 12Z" />
          </g>
        </svg>
      </div>
      <div className={stijl.kaartvoet}>
        <div className={stijl.legenda}>
          <strong>Geregistreerde {dier} per {vormen ? 'gemeente' : 'provincie'}</strong>
          <ol aria-label="Kleurklassen">
            {palet[dier].map((kleur, i) => (
              <li key={kleur}><span style={{ backgroundColor: kleur }} />{
                i === 0 ? `< ${getal(grenzen[0])}` : i === grenzen.length
                  ? `≥ ${getal(grenzen[i - 1])}` : `${getal(grenzen[i - 1])}–${getal(grenzen[i] - 1)}`
              }</li>
            ))}
          </ol>
        </div>
        <div className={stijl.kaartkeuzes}>
          <div><label htmlFor={`${id}-provincie`}>Provincie</label>
            <select id={`${id}-provincie`} ref={selectie} value={code ?? ''} onChange={e => e.target.value ? kiesProvincie(e.target.value) : overzicht()}>
              <option value="">Heel Vlaanderen</option>
              {provincies.map(p => <option key={p.code} value={p.code}>{p.naam}</option>)}
            </select>
          </div>
          {code && <div><label htmlFor={`${id}-gemeente`}>Gemeente op de kaart</label>
            <select id={`${id}-gemeente`} value={gemeente?.code ?? ''} onChange={e => e.target.value ? kiesGemeente(e.target.value) : kiesProvincie(code)}>
              <option value="">Alle gemeenten</option>
              {leden.map(g => <option key={g.code} value={g.code}>{g.naam}</option>)}
            </select>
          </div>}
        </div>
        {code && !vormen && (
          <p role="status" className={stijl.status}>
            {fout ? <>Gemeentegrenzen tijdelijk onbeschikbaar. De cijfers blijven beschikbaar. <button type="button" onClick={() => { setGeladen(undefined); setPoging(p => p + 1); }}>Probeer opnieuw</button></> : 'Gemeentegrenzen laden…'}
          </p>
        )}
      </div>
    </div>
  );
}
