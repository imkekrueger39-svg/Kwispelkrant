import { getal, peildatum } from '../../../lib/hondenkaart/model';
import type { Dier, Gemeente } from '../../../lib/hondenkaart/model';

export async function maakPng(gemeente: Gemeente, dier: Dier): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 760;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is onbeschikbaar.');

  const fonts = await Promise.allSettled([document.fonts.load('68px "Young Serif"')]);
  const display = fonts[0].status === 'fulfilled' && fonts[0].value.length ? '"Young Serif", Georgia' : 'Georgia';
  ctx.fillStyle = '#f3e6bd';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#640d14';
  ctx.lineWidth = 3;
  ctx.strokeRect(26, 26, 1148, 708);
  ctx.strokeRect(37, 37, 1126, 686);
  ctx.fillStyle = '#640d14';
  ctx.fillRect(53, 53, 1094, 78);
  ctx.fillStyle = '#fff8e9';
  ctx.font = 'bold 25px system-ui';
  ctx.fillText('KWISPELKRANT  /  DE GROTE HONDENKAART', 82, 102, 1030);

  ctx.fillStyle = '#640d14';
  ctx.font = `68px ${display}`;
  ctx.fillText(gemeente.naam, 82, 237, 1030);
  ctx.fillStyle = '#ad2831';
  ctx.font = `144px ${display}`;
  ctx.fillText(getal(gemeente[dier]), 75, 397, 1030);
  ctx.fillStyle = '#640d14';
  ctx.font = 'bold 33px system-ui';
  ctx.fillText(`Geregistreerde ${dier} · ${peildatum[dier]}`, 82, 460, 1030);
  ctx.fillStyle = '#fd9bb7';
  ctx.fillRect(53, 523, 1094, 176);
  ctx.fillStyle = '#640d14';
  ctx.font = 'bold 24px system-ui';
  ctx.fillText(`Bron  Dierenwelzijn Vlaanderen / ${dier === 'honden' ? 'DogID' : 'CatID'}`, 82, 572, 1030);
  ctx.font = '26px Georgia';
  ctx.fillText(dier === 'honden' ? 'DogID telt registraties van honden jonger dan 20 jaar.' : 'CatID telt kattenregistraties op de vermelde peildatum.', 82, 616, 1030);
  ctx.fillText('Registraties geven geen exacte telling van levende dieren.', 82, 653, 1030);

  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG exporteren is mislukt.')), 'image/png');
  });
}
