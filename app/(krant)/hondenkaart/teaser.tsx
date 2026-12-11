import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Atlasprent } from './atlasprent';
import stijl from './hondenkaart.module.css';

export function HondenkaartTeaser() {
  return (
    <section className={stijl.teaser} aria-labelledby="hondenkaart-teaser">
      <div>
        <p className={stijl.label}>Datareportage · Vlaanderen</p>
        <h2 id="hondenkaart-teaser">De Grote Hondenkaart van Vlaanderen</h2>
        <p>Waar wonen de Vlaamse viervoeters? Ontdek hoe hondengek jouw gemeente is.</p>
        <Link href="/hondenkaart" className="knop">Verken de hondenkaart <ArrowUpRight size={17} aria-hidden="true" /></Link>
      </div>
      <Atlasprent />
    </section>
  );
}
