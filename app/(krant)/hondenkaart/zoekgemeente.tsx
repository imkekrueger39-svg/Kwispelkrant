'use client';

import { useId, useState } from 'react';
import { Search } from 'lucide-react';
import { gemeenten, zoekterm } from '../../../lib/hondenkaart/model';
import stijl from './hondenkaart.module.css';

export function Zoekgemeente({ kies, label = 'Hoe hondengek is jouw gemeente?', beginwaarde = '', werkInvoerBij }: {
  kies: (code: string) => void;
  label?: string;
  beginwaarde?: string;
  werkInvoerBij?: () => void;
}) {
  const id = useId();
  const [invoer, setInvoer] = useState(beginwaarde);
  const [open, setOpen] = useState(false);
  const [actief, setActief] = useState(-1);
  const term = zoekterm(invoer);
  const opties = term ? gemeenten.filter(g => zoekterm(g.naam).includes(term)).slice(0, 8) : [];
  const zichtbaar = open && !!term;

  function selecteer(index: number) {
    const gemeente = opties[index];
    if (!gemeente) return;
    setInvoer(gemeente.naam);
    setOpen(false);
    setActief(-1);
    kies(gemeente.code);
  }

  return <div className={stijl.zoek}>
    <label htmlFor={id}>{label}</label>
    <div className={stijl.zoekveld}>
      <Search size={19} aria-hidden="true" />
      <input id={id} role="combobox" aria-autocomplete="list" aria-expanded={zichtbaar && opties.length > 0}
        aria-controls={zichtbaar && opties.length ? `${id}-lijst` : undefined}
        aria-activedescendant={zichtbaar && actief >= 0 ? `${id}-${actief}` : undefined}
        value={invoer} placeholder="Zoek een gemeente" autoComplete="off"
        onChange={e => { werkInvoerBij?.(); setInvoer(e.target.value); setActief(-1); setOpen(true); }}
        onFocus={e => { if (werkInvoerBij) e.currentTarget.select(); setOpen(true); }} onBlur={() => { setOpen(false); setActief(-1); }}
        onKeyDown={e => {
          if (e.key === 'Escape' && open) { setOpen(false); setActief(-1); e.preventDefault(); }
          if (['ArrowDown', 'ArrowUp'].includes(e.key) && opties.length) {
            e.preventDefault();
            setOpen(true);
            setActief(vorig => e.key === 'ArrowDown' ? (vorig + 1) % opties.length : (vorig <= 0 ? opties.length - 1 : vorig - 1));
          }
          if (e.key === 'Enter' && zichtbaar && opties.length) {
            e.preventDefault();
            selecteer(actief < 0 ? 0 : actief);
          }
        }} />
    </div>
    {zichtbaar && (opties.length ? (
      <ul className={stijl.zoeklijst} id={`${id}-lijst`} role="listbox" aria-label="Gevonden gemeenten">
        {opties.map((g, i) => <li key={g.code} id={`${id}-${i}`} role="option" aria-selected={i === actief}
          onPointerDown={e => e.preventDefault()} onClick={() => selecteer(i)}>{g.naam}</li>)}
      </ul>
    ) : <p className={stijl.zoeklijst} role="status">Geen gemeente gevonden.</p>)}
  </div>;
}
