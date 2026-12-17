'use client';

import { useState } from 'react';
import { Pause, PawPrint, Play } from 'lucide-react';
import stijl from './nieuwsticker.module.css';

export default function Nieuwsticker({ berichten }) {
  const [pauze, zetPauze] = useState(false);
  if (!berichten.length) return null;

  return (
    <section className={stijl.balk} aria-label="Nieuwskoppen">
      <button
        type="button"
        aria-label={pauze ? 'Nieuwsticker hervatten' : 'Nieuwsticker pauzeren'}
        onClick={() => zetPauze(!pauze)}
      >
        {pauze ? <Play size={18} /> : <Pause size={18} />}
      </button>
      <div className={stijl.venster}>
        <div className={stijl.baan} style={{
          animationDuration: `${berichten.length * 9}s`,
          animationPlayState: pauze ? 'paused' : undefined,
        }}>
          {[false, true].map(kopie => (
            <div key={String(kopie)} className={stijl.reeks} aria-hidden={kopie}>
              {berichten.map(({ sleutel, link, titel }) => (
                <a key={sleutel} href={link} lang="en" tabIndex={kopie ? -1 : 0}>
                  {titel}
                  <PawPrint size={15} aria-hidden="true" />
                </a>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
