import { expect, type Locator, type Page } from '@playwright/test';
import { exigirMontos, netoEscritoEn, precioPublicado } from './montos';

export const carritoVacio =
  'https://www.ecertla.com/carrito/?remove=9a49a25d845a483fae4be7e341368e36';

const certificado = 'Certificado Digital SII - 1 año - Protegido';
const firma =
  'Firma Electrónica Avanzada 3 años Notario + Sucursal + Dispositivo e-token + Protegido';

async function continuar(pregunta: Locator) {
  const destacado = pregunta.locator('a.btn.btn--darkblue2', { hasText: 'Continuar' });
  if ((await destacado.count()) > 0) {
    await destacado.click();
    return;
  }
  await pregunta.locator('a.btn', { hasText: 'Continuar' }).click();
}

export async function abrirModal(page: Page) {
  const abrir = page.locator('a[data-modal-addcart]');
  const modal = page.locator('.addcart.addcart--in');
  await expect(async () => {
    if (await modal.isHidden()) {
      await abrir.evaluate((el) => el.scrollIntoView({ block: 'center' }));
      await abrir.click();
    }
    await expect(modal.getByText('Tipo de Producto')).toBeVisible({ timeout: 2_000 });
  }).toPass({ timeout: 15_000 });
  return modal;
}

export async function armarCarrito(page: Page) {
  await page.goto('https://www.ecertla.com/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.article--plan').first()).toBeVisible();
  const netoCertificado = await precioPublicado(page, 'Certificado Digital', 1);
  const netoNotario = await precioPublicado(page, 'Notario', 3);

  await page.goto(carritoVacio, { waitUntil: 'domcontentloaded' });
  const modal = await abrirModal(page);
  await modal.locator('label', { hasText: 'Certificado Digital' }).click();
  await modal.locator('a.btn:visible', { hasText: 'Continuar' }).click();

  const vigenciaCertificado = modal.locator('.addcart__question').filter({
    has: page.locator('input[value="1_ano"]'),
  });
  await expect(vigenciaCertificado.getByText('Vigencia', { exact: true })).toBeVisible();
  expect(netoEscritoEn(await vigenciaCertificado.innerText(), /1\s*Año\s*\$\s*([\d.]+)/i)).toBe(
    netoCertificado,
  );
  await vigenciaCertificado.locator('label', { has: page.locator('input[value="1_ano"]') }).click();
  await continuar(vigenciaCertificado);

  const proteccion = modal.locator('.addcart__question').filter({ hasText: 'Firma Electrónica Protegida' });
  await expect(proteccion.getByText('Firma Electrónica Protegida')).toBeVisible();
  const netoProteccion = netoEscritoEn(await proteccion.innerText(), /Si\s*\$\s*([\d.]+)/);
  await proteccion.locator('label', { has: page.locator('input[value="si"]') }).click();
  await continuar(proteccion);

  const netoLineaCertificado = netoCertificado + netoProteccion;
  await expect(modal.getByText('Ya tienes tu producto seleccionado')).toBeVisible();
  await exigirMontos(modal, netoLineaCertificado);
  await modal.locator('a.btn', { hasText: 'Agregar al carrito' }).click();
  await expect(modal).toBeHidden();
  await exigirMontos(page.locator('.section__result'), netoLineaCertificado);

  const modalFirma = await abrirModal(page);
  await modalFirma.locator('label', { has: page.locator('input[value="firma_electronica_avanzada"]') }).click();
  await modalFirma.locator('a.btn:visible', { hasText: 'Continuar' }).click();

  const modalidad = modalFirma.locator('.addcart__question').filter({ has: page.locator('input[value="token"]') });
  await expect(modalidad.getByText('¿Modalidad de firma?')).toBeVisible();
  await modalidad.locator('label', { has: page.locator('input[value="token"]') }).click();
  await continuar(modalidad);

  const notario = modalFirma.locator('.addcart__question').filter({ hasText: 'notario' });
  await expect(notario.getByText('¿Es usted notario, archivero, o conservador?')).toBeVisible();
  await notario.locator('label', { has: page.locator('input[value="si"]') }).click();
  await continuar(notario);

  const vigenciaFirma = modalFirma.locator('.addcart__question').filter({ has: page.locator('input[value="3_ano"]') });
  await expect(vigenciaFirma.getByText('Vigencia', { exact: true })).toBeVisible();
  expect(netoEscritoEn(await vigenciaFirma.innerText(), /3\s*Años\s*\$\s*([\d.]+)/i)).toBe(netoNotario);
  await vigenciaFirma.locator('label', { has: page.locator('input[value="3_ano"]') }).click();
  await continuar(vigenciaFirma);

  const dispositivo = modalFirma.locator('.addcart__question').filter({ hasText: 'dispositivo e-Token' });
  await expect(dispositivo.getByText('¿Necesita el dispositivo e-Token?')).toBeVisible();
  const netoDispositivo = netoEscritoEn(await dispositivo.innerText(), /Si\s*\$\s*([\d.]+)/);
  await dispositivo.locator('label', { has: page.locator('input[value="si"]') }).click();
  await continuar(dispositivo);

  const enrolamiento = modalFirma.locator('.addcart__question').filter({ has: page.locator('input[value="sucursal"]') });
  await expect(enrolamiento.getByText('Presencial en sucursal RM o Entidad Regional')).toBeVisible();
  const netoSucursal = netoEscritoEn(
    await enrolamiento.innerText(),
    /Presencial en sucursal[^$]*\$\s*([\d.]+)/,
  );
  await enrolamiento.locator('label', { has: page.locator('input[value="sucursal"]') }).click();
  await continuar(enrolamiento);

  const proteccionFirma = modalFirma.locator('.addcart__question').filter({ hasText: 'Firma Electrónica Protegida' });
  await expect(proteccionFirma.getByText('Firma Electrónica Protegida')).toBeVisible();
  const netoProteccionFirma = netoEscritoEn(await proteccionFirma.innerText(), /Si\s*\$\s*([\d.]+)/);
  await proteccionFirma.locator('label', { has: page.locator('input[value="si"]') }).click();
  await continuar(proteccionFirma);

  const netoLineaFirma = netoNotario + netoDispositivo + netoSucursal + netoProteccionFirma;
  await expect(modalFirma.getByText('Ya tienes tu producto seleccionado')).toBeVisible();
  await exigirMontos(modalFirma, netoLineaFirma);
  await modalFirma.locator('a.btn', { hasText: 'Agregar al carrito' }).click();
  await expect(modalFirma).toBeHidden();
  await exigirMontos(page.locator('.section__result'), netoLineaCertificado + netoLineaFirma);

  return {
    certificado,
    firma,
    netoCertificado: netoLineaCertificado,
    netoFirma: netoLineaFirma,
  };
}
