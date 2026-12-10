# e2e-labo

npm パッケージ [`e2e`](https://www.npmjs.com/package/e2e) を試したときの検証コードです。
AI エージェントが自然言語で書いた E2E テストを実行・評価します。

## 構成

| パス | 内容 |
| --- | --- |
| `app/server.mjs` | 検証用の小さなショップ（依存なし）。商品一覧 → カート → 注文完了 |
| `e2e.config.ts` | `e2e` の設定。API キー（`default`）と Claude Code（ACP、`claude`）の 2 つのエージェント |
| `tests/01-locator.e2e.ts` | locator と `expect` だけで書いたテスト |
| `tests/02-act-expect.e2e.ts` | `agent.act` で操作し、`expect` で合計を確かめる |
| `tests/03-act-assert.e2e.ts` | `agent.act` で注文し、`agent.assert` で完了画面を確かめる |
| `tests/04-assert-typo.e2e.ts` | 03 の assert を、画面全体の文言を確かめる書き方に変えたもの |
| `tests/05-monkey.e2e.ts` | ランダムに操作させるモンキーテスト |

## 動作確認した環境

- macOS、Node.js 22.23.4、pnpm 12.14.0
- `e2e` 0.26.1、`@e2e-dev/web` 0.17.2、`@ai-sdk/anthropic` 4.0.114、`ai` 7.1.0
- モデル: Anthropic `claude-sonnet-5-5`

## 使い方

```bash
pnpm install --frozen-lockfile

# Anthropic の API キーを環境変数に入れる（画面に表示しない）
read -rs E2E_ANTHROPIC_API_KEY && export E2E_ANTHROPIC_API_KEY
pnpm exec e2e doctor --check-model

# テストを実行する（アプリは e2e が起動する）
pnpm exec e2e run tests/01-locator.e2e.ts
pnpm exec e2e run tests/02-act-expect.e2e.ts

# キャッシュを使わずに実行する
pnpm exec e2e run --no-cache tests/03-act-assert.e2e.ts

# ログイン済みの Claude Code を ACP 経由で使う（API キー不要）
pnpm exec e2e run --agent claude tests/02-act-expect.e2e.ts
```

### アプリをわざと壊す

環境変数 `APP_VARIANT` で、アプリに変更を入れて起動できます（カンマ区切りで複数指定可）。

| `APP_VARIANT` | 変更内容 |
| --- | --- |
| `label` | 「カートに追加」ボタンの名前を「カートに入れる」に変える |
| `move` | 「カートに追加」ボタンを商品カードの先頭へ、「注文する」ボタンを明細の上へ移動する |
| `slow` | カートの合計の表示を 3 秒遅らせる |
| `price-bug` | 合計が数量を無視する |
| `wrong-redirect` | 注文後に完了画面ではなく商品一覧へ戻る |
| `typo` | 完了メッセージを「ご注文ありがとうございまた」にする |

```bash
APP_VARIANT=label pnpm exec e2e run tests/01-locator.e2e.ts tests/02-act-expect.e2e.ts
APP_VARIANT=typo pnpm exec e2e run --no-cache tests/03-act-assert.e2e.ts tests/04-assert-typo.e2e.ts
```

### テストを書かずに探索させる

```bash
APP_VARIANT=price-bug,typo pnpm exec e2e explore --max-steps 3 'モンキーテストをしてください。このショップのボタンやリンクを、順番や回数を決めずにランダムに押したり、戻る・再読み込みを挟んだりして、表示や合計金額がおかしくなる箇所を探してください'
```

## 注意

- モデルを呼ぶテストは、実行するたびに API の利用料金がかかります
- `.e2e/cache` は `.gitignore` に入れています。2 回目以降はキャッシュから再生されるため、毎回モデルに操作させたい場合は `--no-cache` を付けてください
