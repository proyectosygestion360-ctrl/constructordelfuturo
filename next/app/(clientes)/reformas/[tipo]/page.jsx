import PaginaReformas, { metadatos } from '../../../../componentes/PaginaReformas';
import { TIPOS } from '../../../../datos/obras';

const de = async (params) => TIPOS.find((t) => t.slug === params.tipo);
export const dynamicParams = false;
export const generateStaticParams = () => TIPOS.map((t) => ({ tipo: t.slug }));
export async function generateMetadata({ params }) { return metadatos(await de(await params)); }
export default async function Reforma({ params }) { return <PaginaReformas t={await de(await params)} />; }
