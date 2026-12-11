'use client';

import { ChartNoAxesColumn, ChevronDown, Heart, House, Map, Menu, MessageCircleQuestion, Newspaper, PawPrint, Search, Stamp, Zap } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';

const hoofdlinks = [
  { href: '/', label: 'Voorpagina', icoon: House },
  { href: '/artikelen', label: 'Artikelen', icoon: Newspaper },
  { href: '/latest-news', label: 'Latest News', icoon: Zap },
  { href: '/pootjes-in-cijfers', label: 'Pootjes in cijfers', icoon: ChartNoAxesColumn },
  { href: '/hondenkaart', label: 'Hondenkaart', icoon: Map },
];

const ontdeklinks = [
  { href: '/kwispelpas', label: 'De Kwispelpas', icoon: Stamp },
  { href: '/snuffelzoeker', label: 'De Snuffelzoeker', icoon: Search },
  { href: '/blaf-of-blaat', label: 'Blaf of Blaat?', icoon: MessageCircleQuestion },
];

const overOns = { href: '/over-ons', label: 'Over ons', icoon: Heart };

function huidigeLink(pathname, href) {
  if (pathname === href) return 'page';
  if (href !== '/' && pathname.startsWith(href + '/')) return 'location';
}

function Navigatielink({ link, pathname, onNavigate }) {
  const { href, label, icoon: Icoon, accent } = link;

  return (
    <Link href={href} aria-current={huidigeLink(pathname, href)} onNavigate={onNavigate}>
      <Icoon className={accent ? 'navigatie-accent' : undefined} size={16} aria-hidden="true" />
      <span>{label}</span>
    </Link>
  );
}

function gebruikUitklapper() {
  const [open, zetOpen] = useState(false);
  const groep = useRef(null);
  const knop = useRef(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    function buiten(event) {
      if (!groep.current?.contains(event.target)) zetOpen(false);
    }
    function ontsnap(event) {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        zetOpen(false);
        if (groep.current?.contains(document.activeElement)) {
          event.preventDefault();
          knop.current?.focus();
        }
      }
    }
    document.addEventListener('pointerdown', buiten);
    document.addEventListener('keydown', ontsnap);
    return () => {
      document.removeEventListener('pointerdown', buiten);
      document.removeEventListener('keydown', ontsnap);
    };
  }, [open]);

  function sluit() {
    zetOpen(false);
    if (knop.current?.getClientRects().length) knop.current.focus();
  }

  return { open, groep, knop, id, sluit, wissel: () => zetOpen(vorig => !vorig) };
}

function speelRubriekActief(pathname) {
  return pathname === '/quiz' || ontdeklinks.some(({ href }) => huidigeLink(pathname, href));
}

function Kwispelpoot({ pathname, sluitNavigatie }) {
  const menu = gebruikUitklapper();
  const actief = speelRubriekActief(pathname);

  return (
    <div className="kwispelpoot" ref={menu.groep}
      onKeyDown={event => {
        if (event.key === 'Escape' && menu.open) {
          event.preventDefault();
          menu.sluit();
        }
      }}>
      <button ref={menu.knop} type="button" className="kwispelpoot-knop"
        aria-expanded={menu.open} aria-controls={menu.id} data-actief={actief || undefined} onClick={menu.wissel}>
        <PawPrint className="navigatie-accent" size={18} aria-hidden="true" />
        <span>Speel mee!</span>
        <ChevronDown className="kwispelpoot-pijl" size={14} aria-hidden="true" />
      </button>
      <div id={menu.id} className="kwispelpoot-paneel" hidden={!menu.open}>
        <ul>
          {ontdeklinks.map(link => (
            <li key={link.href}>
              <Navigatielink link={link} pathname={pathname} onNavigate={() => { menu.sluit(); sluitNavigatie(); }} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Hoofdmenu({ pathname }) {
  const menu = gebruikUitklapper();
  const huidig = [...hoofdlinks, overOns].find(link => huidigeLink(pathname, link.href))?.label
    ?? (speelRubriekActief(pathname) ? 'Speel mee!' : undefined);
  return (
    <nav ref={menu.groep} className="hoofdnavigatie" aria-label="Hoofdnavigatie">
      <button ref={menu.knop} type="button" className="compacte-navigatie"
        aria-expanded={menu.open} aria-controls={menu.id} onClick={menu.wissel}>
        <Menu size={19} aria-hidden="true" /> Menu
        {huidig && <span aria-hidden="true">{huidig}</span>}
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      <div className="hoofdlinks" id={menu.id} data-open={menu.open}>
        {hoofdlinks.map(link => <Navigatielink key={link.href} link={link} pathname={pathname} onNavigate={menu.sluit} />)}
        <Kwispelpoot pathname={pathname} sluitNavigatie={menu.sluit} />
        <Navigatielink link={overOns} pathname={pathname} onNavigate={menu.sluit} />
      </div>
    </nav>
  );
}

export default function Navigatie() {
  const pathname = usePathname();
  return <Hoofdmenu key={pathname} pathname={pathname} />;
}
