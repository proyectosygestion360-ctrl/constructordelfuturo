'use client';
import { useEffect } from 'react';

/** Arranca en el navegador el código de cada página, una sola vez, cuando React ya la ha pintado. */
const PIEZAS = {
  club: () => import('../club/app.js'),
  reformas: () => import('../club/reformas.js'),
  empresa: () => import('../club/empresa.js'),
  contrato: () => import('../club/contrato-cliente.js'),
};
export default function Motor({ pieza }) {
  useEffect(() => { PIEZAS[pieza]().catch((e) => console.error('No ha arrancado', pieza, e)); }, [pieza]);
  return null;
}
