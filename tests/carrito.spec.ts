import { test, expect } from '@playwright/test';
import * as allure from 'allure-js-commons';
import { leerTitulares } from './leer-datos';

const carritoUrl =
  'https://www.ecertla.com/carrito/?remove=9a49a25d845a483fae4be7e341368e36';

test('escenario 1: carrito, titulares y facturación', async ({ page }) => {
  test.setTimeout(90_000);
  await allure.epic('Compra en ecert');
  await allure.feature('Carrito, titulares y facturación');
  await allure.story('Agregar dos productos, completar titulares y facturar');
  await allure.link('https://www.ecertla.com/carrito/', 'Carrito');
  await page.goto(carritoUrl);

  await page.locator('a.btn', { hasText: 'Agregar nuevo producto' }).click();

  const modal = page.locator('.addcart.addcart--in');
  await expect(modal.getByText('Tipo de Producto')).toBeVisible();

  await modal.locator('label', { hasText: 'Certificado Digital' }).click();
  await modal.locator('a.btn:visible', { hasText: 'Continuar' }).click();

  await expect(modal.getByText('Vigencia', { exact: true })).toBeVisible();
  await modal.locator('label', { has: page.locator('input[value="1_ano"]') }).click();
  await modal.locator('a.btn:visible', { hasText: 'Continuar' }).click();

  const proteccion = modal.locator('.addcart__question').filter({ has: page.locator('input[value="si"]') });
  await expect(proteccion.getByText('Firma Electrónica Protegida')).toBeVisible();
  await proteccion.locator('label', { has: page.locator('input[value="si"]') }).click();
  await proteccion.locator('a.btn', { hasText: 'Continuar' }).click();

  await expect(modal.getByText('Ya tienes tu producto seleccionado')).toBeVisible();
  await expect(modal.getByText('Certificado Digital SII - 1 año - Protegido')).toBeVisible();

  await modal.locator('a.btn', { hasText: 'Agregar al carrito' }).click();
  await expect(modal).toBeHidden();

  const productoEnCarrito = page.locator('article').getByRole('heading', {
    name: 'Certificado Digital SII - 1 año - Protegido',
  });
  await expect(productoEnCarrito).toBeVisible();
  await expect(page.getByText('Total:', { exact: true })).toBeVisible();

  const agregarProducto = page.locator('a[data-modal-addcart]');
  const modalFirma = page.locator('.addcart.addcart--in');
  await expect(async () => {
    if (await modalFirma.isHidden()) {
      await agregarProducto.evaluate((el) => el.scrollIntoView({ block: 'center' }));
      await agregarProducto.click();
    }
    await expect(modalFirma.getByText('Tipo de Producto')).toBeVisible({ timeout: 2_000 });
  }).toPass({ timeout: 15_000 });
  await modalFirma.locator('label', { has: page.locator('input[value="firma_electronica_avanzada"]') }).click();
  await modalFirma.locator('a.btn:visible', { hasText: 'Continuar' }).click();

  const modalidad = modalFirma.locator('.addcart__question').filter({ has: page.locator('input[value="token"]') });
  await expect(modalidad.getByText('¿Modalidad de firma?')).toBeVisible();
  await modalidad.locator('label', { has: page.locator('input[value="token"]') }).click();
  await modalidad.locator('a.btn', { hasText: 'Continuar' }).click();

  const notario = modalFirma.locator('.addcart__question').filter({ hasText: 'notario' });
  await expect(notario.getByText('¿Es usted notario, archivero, o conservador?')).toBeVisible();
  await notario.locator('label', { has: page.locator('input[value="si"]') }).click();
  await notario.locator('a.btn', { hasText: 'Continuar' }).click();

  const vigenciaFirma = modalFirma.locator('.addcart__question').filter({ has: page.locator('input[value="3_ano"]') });
  await expect(vigenciaFirma.getByText('Vigencia', { exact: true })).toBeVisible();
  await vigenciaFirma.locator('label', { has: page.locator('input[value="3_ano"]') }).click();
  await vigenciaFirma.locator('a.btn.btn--darkblue2', { hasText: 'Continuar' }).click();

  const dispositivo = modalFirma.locator('.addcart__question').filter({ hasText: 'dispositivo e-Token' });
  await expect(dispositivo.getByText('¿Necesita el dispositivo e-Token?')).toBeVisible();
  await dispositivo.locator('label', { has: page.locator('input[value="si"]') }).click();
  await dispositivo.locator('a.btn.btn--darkblue2', { hasText: 'Continuar' }).click();

  const enrolamiento = modalFirma.locator('.addcart__question').filter({ has: page.locator('input[value="sucursal"]') });
  await expect(enrolamiento.getByText('Presencial en sucursal RM o Entidad Regional')).toBeVisible();
  await enrolamiento.locator('label', { has: page.locator('input[value="sucursal"]') }).click();
  await enrolamiento.locator('a.btn.btn--darkblue2', { hasText: 'Continuar' }).click();

  const proteccionFirma = modalFirma.locator('.addcart__question').filter({ hasText: 'Firma Electrónica Protegida' });
  await expect(proteccionFirma.getByText('Firma Electrónica Protegida')).toBeVisible();
  await proteccionFirma.locator('label', { has: page.locator('input[value="si"]') }).click();
  await proteccionFirma.locator('a.btn.btn--darkblue2', { hasText: 'Continuar' }).click();

  await expect(modalFirma.getByText('Ya tienes tu producto seleccionado')).toBeVisible();
  await expect(modalFirma.getByText('Firma Electrónica Avanzada 3 años Notario + Sucursal + Dispositivo e-token + Protegido')).toBeVisible();

  await modalFirma.locator('a.btn', { hasText: 'Agregar al carrito' }).click();
  await expect(modalFirma).toBeHidden();

  await expect(
    page.locator('article').getByRole('heading', {
      name: 'Firma Electrónica Avanzada 3 años Notario + Sucursal + Dispositivo e-token + Protegido',
    }),
  ).toBeVisible();

  await page.getByRole('link', { name: 'Continuar' }).click();
  await page.waitForURL(/checkout/);
  await expect(page.getByText('Complete la información para cada producto')).toBeVisible();

  const datos = leerTitulares();
  const titulares = datos.titulares;
  const titularFactura = titulares[datos.facturarCon - 1];

  for (const titular of titulares) {
    const formulario = page
      .locator('.section__form__product')
      .filter({ hasText: titular.producto })
      .locator('form.form--newvalidapersona');

    await formulario.getByPlaceholder('Ej: correo@dominio.cl').nth(0).fill(titular.correo);
    await formulario.getByPlaceholder('Ej: correo@dominio.cl').nth(1).fill(titular.correo);
    await formulario.getByPlaceholder('Ej: Juan Ignacio').fill(titular.nombres);
    await formulario.locator('input[type="text"][placeholder=""]').fill(titular.primerApellido);
    await formulario.getByPlaceholder('Ej: Perez').fill(titular.segundoApellido);
    await formulario.getByPlaceholder('12.876.907-0').fill(titular.run);
    await formulario.getByPlaceholder('Ingresa tu N°de 9 digitos').fill(titular.serie);
    await formulario.locator('input[type="tel"]').fill(titular.telefono);

    await expect(formulario.getByPlaceholder('Ej: correo@dominio.cl').nth(0)).toHaveValue(titular.correo);
    await expect(formulario.getByPlaceholder('Ej: Juan Ignacio')).toHaveValue(titular.nombres.toUpperCase());
    await expect(formulario.locator('input[type="text"][placeholder=""]')).toHaveValue(
      titular.primerApellido.toUpperCase(),
    );
    await expect(formulario.getByPlaceholder('Ej: Perez')).toHaveValue(titular.segundoApellido.toUpperCase());
    await expect(formulario.getByPlaceholder('12.876.907-0')).toHaveValue(
      new RegExp(titular.run.replace('-', '[-.]?').replace(/(\d)/g, '$1\\.?')),
    );
    await expect(formulario.getByPlaceholder('Ingresa tu N°de 9 digitos')).toHaveValue(titular.serie);
  }

  const facturacion = page.locator('.section__form--billing');
  const nombreFactura = `${titularFactura.nombres} ${titularFactura.primerApellido} ${titularFactura.segundoApellido}`;
  const nombreFacturaInput = facturacion.getByPlaceholder(
    'Escribe tu nombre o la razón social que estaba esta factura',
  );

  await facturacion.locator('input').evaluateAll((campos) => {
    for (const campo of campos) campo.removeAttribute('disabled');
  });
  await nombreFacturaInput.fill(nombreFactura);
  await facturacion.locator('.input-rut').fill(titularFactura.run);
  await facturacion.getByPlaceholder('Ej: correo@dominio.cl').fill(titularFactura.correo);

  await expect(facturacion.getByPlaceholder('Escribe tu nombre o la razón social que estaba esta factura')).toHaveValue(
    nombreFactura.toUpperCase(),
  );
  await expect(facturacion.locator('.input-rut')).toHaveValue(
    new RegExp(titularFactura.run.replace('-', '[-.]?').replace(/(\d)/g, '$1\\.?')),
  );
  await expect(facturacion.getByPlaceholder('Ej: correo@dominio.cl')).toHaveValue(titularFactura.correo);
});
