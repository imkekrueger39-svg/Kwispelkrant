import { ArrowDown, PawPrint } from 'lucide-react';
import { bronnen, getal, totaalHonden } from '../../../lib/hondenkaart/model';
import { Atlasprent } from './atlasprent';
import Reportage from './reportage';
import stijl from './hondenkaart.module.css';

export const metadata = {
  title: 'De Grote Hondenkaart van Vlaanderen',
  description: 'Waar wonen de Vlaamse viervoeters? Ontdek hoe hondengek jouw gemeente is.',
};

export default function Hondenkaart() {
  return (
    <article className={stijl.reportage}>
      <header className={stijl.hero}>
        <div className={stijl.heroTekst}>
          <div className={stijl.heroRubriek}><PawPrint size={17} aria-hidden="true" /> Pootjes in cijfers <span aria-hidden="true">✦</span> Datareportage</div>
          <h1>De Grote Hondenkaart <em>van Vlaanderen</em></h1>
          <p>Waar wonen de Vlaamse viervoeters? Ontdek hoe hondengek jouw gemeente is.</p>
          <a className="knop" href="#atlas">Open de atlas <ArrowDown size={16} aria-hidden="true" /></a>
        </div>
        <div className={stijl.heroKaart}>
          <div className={stijl.heroPapier}>
            <span className={stijl.kaartnummer}>Vlaams Gewest <span aria-hidden="true">✿</span></span>
            <Atlasprent />
            <strong>{getal(totaalHonden)}</strong>
            <span>DogID-registraties · 31 december 2025</span>
          </div>
        </div>
      </header>

      <Reportage />

      <details className={stijl.methodiek}>
        <summary>Wat vertellen deze cijfers niet?</summary>
        <div>
          <p>DogID telt geregistreerde honden jonger dan 20 jaar. Overlijdens worden niet altijd gemeld, waardoor registraties geen exacte telling van levende honden geven. De kattencijfers komen uit CatID. Honden zijn geteld op 31 december 2025 en katten op 6 januari 2026.</p>
          <p>Absolute aantallen hangen onder meer af van het aantal inwoners. Ook registraties per 1.000 inwoners meten geen populariteit of aandeel huishoudens met huisdieren.</p>
          <h3>Hoe we dit controleerden</h3>
          <p>We namen beide kolommen van de officiële PDF over. Alle 285 gemeenterecords zijn gekoppeld aan unieke NIS-codes, inclusief de fusiegemeenten. De som van de gemeentecijfers komt voor beide diersoorten exact overeen met het gepubliceerde totaal van elke provincie.</p>
          <p>Voor de kaart gebruiken we de gegeneraliseerde grenzen van Digitaal Vlaanderen na de fusies van 1 januari 2025. Statbel levert het inwonertal op 1 januari 2026. De som van de gemeentelijke inwonertallen sluit aan op het overeenkomstige provincietotaal. We berekenen verschillen en rangschikkingen vóór afronding.</p>
          <ul>
            <li><a href={bronnen.dieren}>Dierenwelzijn Vlaanderen · Officiële PDF met de aantallen</a> · <a href={bronnen.context}>Overzicht van cijfers dierenwelzijn</a></li>
            <li><a href={bronnen.bevolking}>Statbel · Bevolking per gemeente op 1 januari 2026</a></li>
            <li><a href={bronnen.grenzen}>Digitaal Vlaanderen · Referentiebestand gemeentegrenzen 2025</a></li>
          </ul>
          <p className={stijl.noot}>De reportage gebruikt lokale bronkopieën. Als de originele PDF tijdelijk onbereikbaar is, vind je de publicatie ook via het overzicht van Dierenwelzijn Vlaanderen.</p>
        </div>
      </details>
    </article>
  );
}
