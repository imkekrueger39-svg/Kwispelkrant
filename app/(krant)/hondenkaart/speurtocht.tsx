'use client';

import { getImageProps } from 'next/image';
import illustratie from '../../../public/brand/lily-lio-quiz.png';
import { useEffect, useId, useRef } from 'react';
import stijl from './hondenkaart.module.css';

export const speurIllustratie = getImageProps({
  src: illustratie, alt: '', width: 490, height: 367,
}).props.src;

export interface Routebeeld { pad: string; doelPad: string; doel: [number, number] }

export function Speurtocht({ route, klaar }: { route: Routebeeld; klaar: () => void }) {
  const id = useId();
  const lijn = useRef<SVGPathElement>(null);
  const lily = useRef<SVGGElement>(null);
  const lio = useRef<SVGGElement>(null);
  const doel = useRef<SVGGElement>(null);
  const spoor = useRef<SVGGElement>(null);

  useEffect(() => {
    const pad = lijn.current;
    const afdrukken = Array.from(spoor.current?.children ?? []);
    if (!pad) return;
    const lengte = pad.getTotalLength();
    const voorkeur = window.matchMedia('(prefers-reduced-motion: reduce)');
    const loopduur = 2050;
    let start: number | undefined;
    let frame = 0;

    afdrukken.forEach((afdruk, i) => {
      const punt = pad.getPointAtLength(lengte * (i + 1) / (afdrukken.length + 1));
      afdruk.setAttribute('transform', `translate(${punt.x} ${punt.y + (i % 2 ? 10 : -10)}) rotate(${i % 2 ? 18 : -18})`);
    });

    function beweeg(hond: SVGGElement | null, aandeel: number, tijd: number, tweede: boolean) {
      if (!pad || !hond) return;
      const positie = pad.getPointAtLength(aandeel * lengte);
      const voor = pad.getPointAtLength(Math.min(lengte, aandeel * lengte + 4));
      const achter = pad.getPointAtLength(Math.max(0, aandeel * lengte - 4));
      const richting = voor.x >= achter.x ? 1 : -1;
      const schuin = Math.max(-14, Math.min(14, (voor.y - achter.y) * 2));
      const stap = Math.abs(Math.sin(tijd / (tweede ? 85 : 103))) * (tweede ? 9 : 5);
      const aankomst = Math.max(0, Math.min(1, (tijd - loopduur) / 400));
      const sprong = Math.sin(aankomst * Math.PI) * (tweede ? 22 : 0);
      const zijwaarts = (tweede ? -richting * 35 : richting * 8) * (1 - aankomst * .65);
      const zwaai = tijd < loopduur ? Math.sin(tijd / 120) * 5 : Math.sin(aankomst * Math.PI) * (tweede ? 10 : 14);
      hond.setAttribute('visibility', 'visible');
      hond.setAttribute('transform', `translate(${positie.x + zijwaarts} ${positie.y - stap - sprong + (tweede ? 13 : 0)}) rotate(${schuin + zwaai}) scale(${richting} 1)`);
    }

    function teken(nu: number) {
      if (voorkeur.matches) { klaar(); return; }
      start ??= nu;
      const tijd = nu - start;
      const voortgang = Math.min(tijd / loopduur, 1);
      const achterop = Math.min(1, Math.max(0, (tijd - 110) / (loopduur - 110)));
      beweeg(lily.current, voortgang, tijd, false);
      beweeg(lio.current, achterop, tijd, true);
      afdrukken.forEach((afdruk, i) => afdruk.setAttribute('opacity', String(Math.max(0, Math.min(.82, (voortgang - (i + 1) / (afdrukken.length + 1)) * 7)))));
      if (tijd >= loopduur) doel.current?.setAttribute('data-aankomst', 'true');
      if (tijd < loopduur + 400) frame = requestAnimationFrame(teken);
      else klaar();
    }

    frame = requestAnimationFrame(teken);
    return () => cancelAnimationFrame(frame);
  }, [route, klaar]);

  return <g className={stijl.speurlaag} aria-hidden="true">
    <g ref={doel} className={stijl.speurdoel}>
      <path d={route.doelPad} fillRule="evenodd" vectorEffect="non-scaling-stroke" />
      <circle cx={route.doel[0]} cy={route.doel[1]} r="10" />
    </g>
    <path d={route.pad} className={stijl.speurlijnRand} />
    <path d={route.pad} ref={lijn} className={stijl.speurlijn} />
    <g ref={spoor} fill="#640d14" stroke="#fff8e9" strokeWidth="1.25" paintOrder="stroke">
      {Array.from({ length: 10 }, (_, i) => <g key={i} opacity="0">
        <ellipse rx="3.8" ry="3" cy="2" />
        <circle cx="-4.2" cy="-2" r="1.7" /><circle cx="0" cy="-3.5" r="1.7" /><circle cx="4.2" cy="-2" r="1.7" />
      </g>)}
    </g>
    <defs>
      <clipPath id={`${id}-lily`}><path d="M118 164 Q116 127 129 103 Q108 40 136 9 Q153 -4 184 58 Q204 51 228 57 Q248 4 263 6 Q289 14 279 102 Q285 124 274 154 Q248 164 248 205 Q223 229 186 213 Q138 202 118 164Z" /></clipPath>
      <clipPath id={`${id}-lio`}><path d="M226 230 Q217 196 243 172 Q257 152 282 156 Q310 145 336 168 Q366 173 368 206 Q380 232 358 248 Q328 272 286 266 Q241 275 226 230Z" /></clipPath>
    </defs>
    <g ref={lily} visibility="hidden"><ellipse cy="2" rx="26" ry="6" fill="#640d14" opacity=".22" />
      <g transform="translate(-33 -82) scale(.38) translate(-112 -4)">
        <image href={speurIllustratie} width="490" height="367" clipPath={`url(#${id}-lily)`} />
      </g>
    </g>
    <g ref={lio} visibility="hidden"><ellipse cy="2" rx="19" ry="5" fill="#640d14" opacity=".22" />
      <g transform="translate(-25 -49) scale(.37) translate(-222 -147)">
        <image href={speurIllustratie} width="490" height="367" clipPath={`url(#${id}-lio)`} />
      </g>
    </g>
  </g>;
}
