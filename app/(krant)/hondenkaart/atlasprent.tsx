import grenzen from '../../../lib/hondenkaart/provinciegrenzen.json';

export function Atlasprent() {
  const kleuren = ['#d8973c', '#fd9bb7', '#ad2831', '#e89978', '#f3e6bd'];
  return <svg viewBox="-16 -8 995 425" aria-hidden="true">
    {Object.values(grenzen).map((vorm, i) => <path key={i} d={vorm.pad} fill={kleuren[i]}
      stroke="#640d14" strokeWidth="4" strokeLinejoin="round" fillRule="evenodd" />)}
  </svg>;
}
