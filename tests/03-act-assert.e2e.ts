import { test } from '@e2e-dev/web';

test('マグカップとドリッパーを注文すると完了画面が出る（act + agent.assert）', async ({ app, agent }) => {
  await app.open('/');

  await agent.act('マグカップとドリッパーをカートに入れて注文を確定する');

  await agent.assert('注文完了の画面が表示されている');
});
