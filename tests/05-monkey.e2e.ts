import { test } from '@e2e-dev/web';

test('モンキーテスト（act + agent.assert）', { tags: ['monkey'] }, async ({ app, agent }) => {
  await app.open('/');

  await agent.act(
    'このショップのボタンやリンクを、順番や回数を決めずにランダムに20回押してください。途中でブラウザの戻るや再読み込みも挟んでください。最後にカートを開いてください',
  );

  await agent.assert('カートの各行の小計の合計と、合計金額が一致している');
});
