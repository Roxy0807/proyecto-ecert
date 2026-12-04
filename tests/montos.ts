import { expect, type Locator, type Page } from '@playwright/test';

export function ivaDe(neto: number): number {
  return Math.round(neto * 0.19);
}

export function totalDe(neto: number): number {
  return neto + ivaDe(neto);
}

export function digitoVerificador(cuerpo: string): string {
  let suma = 0;
  let multiplicador = 2;
  for (let indice = cuerpo.length - 1; indice >= 0; indice--) {
    suma += Number(cuerpo[indice]) * multiplicador;
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
  }
  const resto = 11 - (suma % 11);
  if (resto === 11) return '0';
  if (resto === 10) return 'K';
  return String(resto);
}

export function netoEscritoEn(texto: string, opcion: RegExp): number {
  const coincidencia = texto.replace(/\s+/g, ' ').match(opcion);
  if (!coincidencia) {
    throw new Error(`No encontré el precio de ${opcion} en: ${texto.replace(/\s+/g, ' ')}`);
  }
  return Number(coincidencia[1].replace(/\./g, ''));
}

export function leerMontos(texto: string): { subtotal: number; iva: number; total: number } {
  const normalizado = texto.replace(/\s+/g, ' ');
  const subtotal = normalizado.match(/Subtotal(?::|\s*\(Sin IVA\))\s*\$\s*([\d.]+)/);
  const iva = normalizado.match(/IVA:\s*\$\s*([\d.]+)/);
  const totales = [...normalizado.matchAll(/Total:?\s*\$\s*([\d.]+)/g)];
  if (!subtotal || !iva || totales.length === 0) {
    throw new Error(`El resumen no trae subtotal, IVA y total: ${normalizado.slice(-400)}`);
  }
  return {
    subtotal: Number(subtotal[1].replace(/\./g, '')),
    iva: Number(iva[1].replace(/\./g, '')),
    total: Number(totales[totales.length - 1][1].replace(/\./g, '')),
  };
}

export async function exigirMontos(resumen: Locator, subtotal: number) {
  await expect(async () => {
    const leido = leerMontos(await resumen.innerText());
    expect(leido).toEqual({
      subtotal,
      iva: ivaDe(subtotal),
      total: totalDe(subtotal),
    });
  }).toPass({ timeout: 15_000 });
}

export async function exigirLineas(
  resumen: Locator,
  lineas: Array<{ neto: number; cantidad: number }>,
) {
  const subtotal = lineas.reduce((suma, linea) => suma + linea.neto * linea.cantidad, 0);
  const iva = lineas.reduce((suma, linea) => suma + ivaDe(linea.neto) * linea.cantidad, 0);
  await expect(async () => {
    const leido = leerMontos(await resumen.innerText());
    expect(leido).toEqual({ subtotal, iva, total: subtotal + iva });
  }).toPass({ timeout: 15_000 });
}

export async function precioPublicado(page: Page, titulo: string, anios: number) {
  const plan = page.locator('.article--plan').filter({
    has: page.locator('.article__title', { hasText: new RegExp(`^${titulo}$`) }),
  });
  const filas = await plan.locator('.article__pricing').evaluateAll((nodos) =>
    nodos.map((nodo) => ({
      anio: nodo.previousElementSibling?.textContent?.replace(/\s+/g, ' ').trim() ?? '',
      texto: nodo.textContent?.replace(/\s+/g, ' ').trim() ?? '',
    })),
  );
  const etiqueta = anios === 1 ? '1 año' : `${anios} años`;
  const fila = filas.find((item) => item.anio.toLowerCase() === etiqueta);
  if (!fila) {
    throw new Error(`El home no publica ${titulo} a ${etiqueta}`);
  }
  const neto = netoEscritoEn(fila.texto, /\$\s*([\d.]+)/);
  const incluido = netoEscritoEn(fila.texto, /\(\$\s*([\d.]+)\s*IVA incluido\)/);
  expect(incluido).toBe(totalDe(neto));
  return neto;
}
