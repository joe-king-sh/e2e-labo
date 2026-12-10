import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

test('コーヒー豆を2つカートに入れると合計が ¥2,400 になる（act + expect）', async ({ app, agent, screen }) => {
  await app.open('/');

  await agent.act('コーヒー豆を2つカートに入れて、カートを開く');

  await expect(screen.getByTestId('total')).toHaveText('¥2,400');
});
