# Proyecto ECERT

Pruebas de extremo a extremo del sitio de ecert, escritas con Playwright y TypeScript. El navegador usado es Chromium.

## Por qué Playwright

Como analista QA elegí Playwright porque el flujo se lee en el mismo orden en que lo recorre una persona: abrir, elegir, continuar y validar. La estructura de carpetas separa escenarios, datos y cálculos, así que cambiar un titular o revisar un monto no obliga a reescribir la prueba. También permite ejecutar el mismo caso en el navegador visible y dejar la evidencia en el reporte Allure.

## URL

El carrito se abre en:

https://www.ecertla.com/carrito/?remove=9a49a25d845a483fae4be7e341368e36

Esa dirección deja el carrito listo para agregar productos. Los precios publicados se leen en la página de inicio, https://www.ecertla.com/. El pago se completa hasta la facturación en https://www.ecertla.com/checkout/. Ningún escenario confirma ni envía el pago.

## Escenarios

### Escenario 1. Carrito, titulares y facturación

Archivo: `tests/carrito.spec.ts`.

1. Abre el carrito y agrega un Certificado Digital de 1 año con Firma Electrónica Protegida.
2. Agrega una Firma Electrónica Avanzada en e-Token, para notario, archivero o conservador, con vigencia de 3 años, dispositivo e-Token, enrolamiento presencial en sucursal y Firma Electrónica Protegida.
3. En el checkout completa los datos personales de cada producto.
4. En facturación usa el nombre, el RUT y el correo del segundo titular.

### Validación de montos

Archivo: `tests/escenarios.spec.ts`.

En cada paso compara subtotal, IVA de 19 % y total con los precios del home y con la cantidad elegida. El valor esperado se calcula en `tests/montos.ts`. Los complementos que no figuran en el home, como la protección, el dispositivo y la sucursal, se leen de la opción elegida en el asistente.

### Modificación del carrito

Cambia a 3 la cantidad del certificado y elimina la firma. El resumen debe quedar solo con el certificado multiplicado por 3.

### Casos negativos

- Código de descuento `NO-EXISTE-999`: el sitio muestra un aviso de error y el total no cambia.
- Campos obligatorios vacíos: al ir al pago aparece «Completa los campos de formulario para continuar» y la facturación sigue bloqueada.
- RUT `16.571.510-2` y campos vacíos: el caso queda fallido. El dígito correcto de `16571510` es `1` y la compra no avanza a la página de pago.

## Datos

Los datos que se escriben en el checkout están en la carpeta `datos`, no dentro de los tests.

- `datos/titulares.json`: correo, nombres, apellidos, RUN, número de serie y teléfono de cada producto. `facturarCon` indica qué titular se usa en la factura (`1` es el primero, `2` es el segundo). El campo `producto` debe seguir coincidiendo con el nombre del producto en el carrito.
- `datos/caso-fallido.json`: el RUN que se prueba en el caso fallido.

Para usar otro archivo de titulares, copia `titulares.json` dentro de `datos` y ejecuta:

```powershell
$env:DATOS="otro-titulares.json"
npm test
```

## Videos

Cada escenario quedó grabado en la carpeta `videos`:

1. `videos/01-escenario-1-carrito-titulares-facturacion.webm`
2. `videos/02-validacion-de-montos.webm`
3. `videos/03-modificacion-del-carrito.webm`
4. `videos/04-codigo-de-descuento-inexistente.webm`
5. `videos/05-rut-invalido-y-campos-vacios.webm`

Se abren con el reproductor de video de Windows.

## Cómo ejecutar

```bash
npm test
npm run test:headed
```

`npm test` corre sin mostrar el navegador. `npm run test:headed` abre Chromium para ver el flujo.
