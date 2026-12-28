import { Info } from 'lucide-react';
import stijl from './disclaimer.module.css';
import Image from 'next/image';
import { Bloem } from '../onderdelen';
import { beelden } from '../../../lib/artikelen';

export const metadata = { title: 'Over ons' };

export default function OverOns() {
  return (
    <article className="over-ons">
      <div className="paginakop"><h1>Over ons <Bloem /></h1></div>
      <div className="over-raster">
        <div className="lopende-tekst">
          <p className="intro">Kwispelkrant is een journalistieke website over honden en de mensen met wie ze hun leven delen.</p>
          <p>Van nieuws uit de buurt tot verhalen over gezondheid, gedrag en opvoeding. We willen weten wat er verandert voor honden en hun baasjes, en geven ruimte aan de verhalen die onderweg opduiken.</p>
          <h2>Ontmoet Lily en Lio</h2>
          <p>Lily en Lio zijn de mascottes van Kwispelkrant. Lily speurt naar verhalen die makkelijk over het hoofd worden gezien. Lio is het liefst op pad en duikt met zijn neus als eerste in de krant.</p>
        </div>
        <div className="mascottepaneel">
          <Image
            src={beelden.krant.src}
            alt={beelden.krant.alt}
            width={1082}
            height={773}
            sizes="(max-width: 700px) calc(100vw - 4rem), (max-width: 1288px) 45vw, 565px"
            style={{ display: 'block', width: '100%', height: 'auto', marginInline: 'auto', borderRadius: '0.5rem' }}
          />
        </div>
      </div>
      <section className={stijl.disclaimer} aria-labelledby="disclaimer-titel">
        <div className={stijl.label}>
          <Info size={17} aria-hidden="true" />
          TRANSPARANTIE &amp; AI-GEBRUIK
        </div>
        <h2 id="disclaimer-titel">Een kleine disclaimer, met grote pootafdrukken 🐾</h2>
        <div className={stijl.intro}>
          <p>Kwispelkrant is een experimentele nieuwswebsite, ontwikkeld als schoolopdracht binnen de opleiding Journalistiek aan Thomas More.</p>
          <p>Deze website werd gebouwd met behulp van artificiële intelligentie (AI). Van het programmeren en de interactieve toepassingen tot de illustraties en een deel van de journalistieke teksten: AI speelde een belangrijke rol in de ontwikkeling.</p>
        </div>
        <p className={stijl.nadruk}>
          <Bloem />
          <strong>Maar achter de schermen zit wel degelijk een mens.</strong>
          <Bloem />
        </p>
        <div className={stijl.tekst}>
          <p>Het concept, de creatieve ideeën, de redactionele keuzes en de vormgeving werden door mij bedacht en aangestuurd. Met behulp van AI-tools, waaronder ChatGPT en Codex, zette ik die ideeën om in een werkende website. Daarbij experimenteerde ik met prompts, testte ik verschillende functies en stuurde ik de resultaten voortdurend bij.</p>
          <p>Ook de inhoud van Kwispelkrant vraagt om transparantie. Een deel van de artikelen werd opgesteld met AI-ondersteuning, op basis van externe bronnen. De illustraties zijn grotendeels AI-gegenereerd en dienen als visuele ondersteuning. Ze zijn geen journalistieke foto's van de beschreven gebeurtenissen.</p>
          <p>De rubriek Live nieuws verzamelt automatisch nieuwskoppen van externe websites via RSS-feeds. De oorspronkelijke nieuwsberichten blijven eigendom van hun respectieve uitgevers.</p>
          <p>Kwispelkrant is dus geen professionele nieuwsredactie, maar een journalistiek en technologisch experiment. De website toont wat mogelijk wordt wanneer creativiteit, journalistiek en artificiële intelligentie samenkomen. De informatie wordt met zorg samengesteld, maar kan fouten of onvolledigheden bevatten. Voor belangrijke beslissingen raadpleeg je best de oorspronkelijke bronnen.</p>
        </div>
        <p className={stijl.slot}>En Lily en Lio? Die zijn gelukkig wél helemaal echt. 🐶❤️</p>
      </section>
    </article>
  );
}
