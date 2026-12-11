import Nieuwsfeed from './nieuwsfeed';

export const revalidate = 3600;

export const metadata = {
  title: 'Live nieuws',
  description: 'Recente externe nieuwsberichten van hondenpublicaties, verzameld door Kwispelkrant.',
};

export default function LiveNieuwsPagina() {
  return <Nieuwsfeed overzicht />;
}
