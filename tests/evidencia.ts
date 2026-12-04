import { test as base, expect } from '@playwright/test';

export const test = base;
export { expect };

test.afterEach(async ({ page }, testInfo) => {
  if (testInfo.status !== 'passed') return;

  const destino = testInfo.outputPath('ultimo-paso.png');
  const foto = await page.screenshot({ path: destino, fullPage: true }).catch(() => null);
  if (!foto) return;

  await testInfo.attach('ultimo-paso.png', {
    path: destino,
    contentType: 'image/png',
  });
});
