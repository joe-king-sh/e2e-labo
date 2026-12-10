import { test } from '@e2e-dev/web';

// 03 と同じ操作で、assert だけを「画面全体の文言」を確かめる書き方に変えたもの。
// APP_VARIANT=typo で起動すると、完了メッセージの誤字を検出して落ちる。
test('注文完了画面の文言に誤字脱字がない（act + agent.assert）', async ({ app, agent }) => {
  await app.open('/');

  await agent.act('マグカップとドリッパーをカートに入れて注文を確定する');

  await agent.assert('画面上のすべての文言に誤字脱字や不自然な日本語がない');
});
