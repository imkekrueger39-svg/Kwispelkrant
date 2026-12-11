import type { Dier, Gebied, Modus } from './model';

export function berekenBattle(a: Gebied, b: Gebied, dier: Dier, modus: Modus) {
  const links = a[dier];
  const rechts = b[dier];
  const teller = modus === 'absoluut' ? links - rechts : links * b.inwoners - rechts * a.inwoners;
  const noemer = modus === 'absoluut' ? 1 : a.inwoners * b.inwoners;
  const verschil = Math.abs(teller) * (modus === 'relatief' ? 1000 : 1) / noemer;
  return { winnaar: Math.sign(teller), verschil, omgekeerd: teller * (links - rechts) < 0 };
}
