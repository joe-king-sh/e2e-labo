import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

test('コーヒー豆をカートに入れると合計が ¥1,200 になる（locator のみ）', async ({ app, screen }) => {
  await app.open('/');

  await screen.getByRole('listitem', 'コーヒー豆').getByRole('button', 'カートに追加').tap();
  await screen.getByRole('link', /カート/).tap();

  await expect(screen.getByTestId('total')).toHaveText('¥1,200');
});
