import { expect, test } from '@playwright/test';
import * as allure from 'allure-js-commons';
import { armarCarrito, carritoVacio } from './flujo-carrito';
import { leerRunInvalido } from './leer-datos';
import { exigirLineas, exigirMontos, leerMontos } from './montos';

test.describe.configure({ mode: 'serial' });

test('validación de montos en cada paso del carrito', async ({ page }) => {
  test.setTimeout(150_000);
  await allure.epic('Compra en ecert');
  await allure.feature('Validación de montos');
  await allure.story('Subtotal, IVA 19 % y total calculados en el test');
  await armarCarrito(page);
});

test('modificación del carrito: cantidad y eliminación', async ({ page }) => {
  test.setTimeout(150_000);
  await allure.epic('Compra en ecert');
  await allure.feature('Modificación del carrito');
  await allure.story('Cambiar la cantidad y eliminar un producto');
  const compra = await armarCarrito(page);
  const resumen = page.locator('.section__result');
  const lineaCertificado = page.locator('article').filter({ hasText: compra.certificado });
  const lineaFirma = page.locator('article').filter({ hasText: compra.firma });

  const cantidad = lineaCertificado.locator('select.update_qty');
  await cantidad.selectOption('3');
  const actualizacion = await cantidad.evaluate((campo) => {
    const selector = campo as HTMLSelectElement;
    return `${location.origin}/carrito?remove=${selector.dataset.product_key}&update_cart=1&product_id=${selector.dataset.product_id}&quantity=${selector.value}`;
  });
  await page.goto(actualizacion, { waitUntil: 'domcontentloaded' });
  await exigirLineas(resumen, [
    { neto: compra.netoCertificado, cantidad: 3 },
    { neto: compra.netoFirma, cantidad: 1 },
  ]);
  await expect(lineaCertificado.locator('select[name="qty"]')).toHaveValue('3');

  await lineaFirma.locator('a[href*="remove"]').click();
  await expect(lineaFirma).toHaveCount(0);
  await exigirLineas(resumen, [{ neto: compra.netoCertificado, cantidad: 3 }]);
  await expect(lineaCertificado.locator('select[name="qty"]')).toHaveValue('3');
});

test('código de descuento inexistente', async ({ page }) => {
  test.setTimeout(90_000);
  await allure.epic('Compra en ecert');
  await allure.feature('Casos negativos');
  await allure.story('Código de descuento inexistente');
  await allure.parameter('código', 'NO-EXISTE-999');
  const compra = await armarCarrito(page);
  const resumen = page.locator('.section__result');
  const antes = leerMontos(await resumen.innerText());

  await page.evaluate(() => {
    (window as unknown as { app: { coupon: { init: () => void } } }).app.coupon.init();
  });
  await page.getByPlaceholder('Ingresa tu código aquí').fill('NO-EXISTE-999');
  await page.getByRole('button', { name: 'Validar' }).click();

  const aviso = page.locator('.popup--error');
  await expect(aviso).toBeVisible();
  await expect(aviso).toContainText(/.+/);
  expect(leerMontos(await resumen.innerText())).toEqual(antes);
  await exigirMontos(resumen, compra.netoCertificado + compra.netoFirma);
});

test('campos obligatorios vacíos y RUT con dígito verificador inválido', async ({ page }) => {
  test.fail(true, 'El RUN inválido y los campos vacíos no permiten llegar al pago');
  test.setTimeout(90_000);
  await allure.epic('Compra en ecert');
  await allure.feature('Casos negativos');
  await allure.story('Caso fallido: campos vacíos y RUT con dígito verificador inválido');
  const runInvalido = leerRunInvalido();
  await allure.parameter('RUT', runInvalido);
  await page.goto(carritoVacio, { waitUntil: 'domcontentloaded' });
  const modal = page.locator('.addcart.addcart--in');
  await page.locator('a.btn', { hasText: 'Agregar nuevo producto' }).click();
  await expect(modal.getByText('Tipo de Producto')).toBeVisible();
  await modal.locator('label', { hasText: 'Certificado Digital' }).click();
  await modal.locator('a.btn:visible', { hasText: 'Continuar' }).click();
  await modal.locator('label', { has: page.locator('input[value="1_ano"]') }).click();
  await modal.locator('a.btn:visible', { hasText: 'Continuar' }).click();
  const proteccion = modal.locator('.addcart__question').filter({ hasText: 'Firma Electrónica Protegida' });
  await proteccion.locator('label', { has: page.locator('input[value="si"]') }).click();
  await proteccion.locator('a.btn', { hasText: 'Continuar' }).click();
  await modal.locator('a.btn', { hasText: 'Agregar al carrito' }).click();
  await expect(modal).toBeHidden();

  await page.getByRole('link', { name: 'Continuar' }).click();
  await page.waitForURL(/checkout/);

  await page.locator('[event-next-cart-checkout]').evaluate((boton) => {
    boton.scrollIntoView({ block: 'center' });
    boton.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
  await expect(page.getByText('Completa los campos de formulario para continuar')).toBeVisible();
  await expect(page).toHaveURL(/checkout/);

  const rut = page.locator('form.form--newvalidapersona .input-rut').first();
  await rut.fill(runInvalido);
  await rut.blur();

  const serie = page.locator('form.form--newvalidapersona .input-nserie').first();
  await serie.focus();
  await serie.blur();
  await page.waitForTimeout(2_000);

  await expect(page).toHaveURL(/\/pago/);
});
