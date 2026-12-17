import Image from 'next/image';
import { PawPrint } from 'lucide-react';
import { HondenkaartTeaser } from './hondenkaart/teaser';
import Link from 'next/link';
import Nieuwsticker from './latest-news/nieuwsticker';
import { haalLaatsteNieuws } from '../../lib/laatste-nieuws.mjs';
import { PootjesUitgelicht, SpeelEnOntdek } from './voorpagina-rubrieken';
import { Bloem } from './onderdelen';

export const revalidate = 3600;

function VoorpaginaHero() {
  return (
    <header className="voorpagina-hero" aria-labelledby="voorpagina-titel">
      <div className="voorpagina-hero-raster">
        <div className="voorpagina-hero-tekst">
          <p className="voorpagina-bovenregel"><span aria-hidden="true">✦</span> Hondennieuws dat je bijblijft <span aria-hidden="true">✦</span></p>
          <h1 id="voorpagina-titel">Kwispelkrant<span>.</span></h1>
          <p className="voorpagina-slogan">Grote verhalen, kleine pootjes.</p>
          <div className="voorpagina-scheiding" aria-hidden="true"><PawPrint size={17} /></div>
          <p className="voorpagina-welkom">Ontdek het laatste hondennieuws, verrassende verhalen en interactieve onderzoeken.</p>
        </div>
        <div className="voorpagina-mascotte voorpagina-lily">
          <Bloem />
          <Image src="/brand/Lily de Duitse herder met hartje-1.png"
            alt="Lily, een grote zwart-bruine Duitse herder met spitse oren en haar tong uit"
            width={1024} height={1536} sizes="(max-width: 760px) 140px, (max-width: 1200px) 20vw, 270px" loading="eager" />
        </div>
        <div className="voorpagina-mascotte voorpagina-lio">
          <span className="voorpagina-ster" aria-hidden="true">✧</span>
          <Image src="/brand/Lio.png"
            alt="Lio, een kleine abrikooskleurige poedel die een pootje opsteekt"
            width={1220} height={1289} sizes="(max-width: 760px) 115px, (max-width: 1200px) 16vw, 210px" loading="eager" />
        </div>
      </div>
    </header>
  );
}

export default async function Voorpagina() {
  const berichten = (await haalLaatsteNieuws()).slice(0, 6);
  return (
    <>
      <VoorpaginaHero />
      <Nieuwsticker berichten={berichten} />
      <div className="kader voorpagina-inhoud">
        <section className="quizblok" aria-labelledby="quizblok-titel">
          <span className="quizblok-poot" aria-hidden="true">🐾</span>
          <div>
            <h2 id="quizblok-titel">Welke hond past bij jou? <Bloem /></h2>
            <p>Ben jij een avontuurlijke herder, een gezellige knuffelhond of een sociale allemansvriend?</p>
          </div>
          <Link className="knop" href="/quiz">Ontdek jouw hondenmatch!</Link>
        </section>
        <SpeelEnOntdek />
        <HondenkaartTeaser />
        <PootjesUitgelicht />
      </div>
    </>
  );
}
