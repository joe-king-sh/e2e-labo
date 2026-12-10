// 検証用の小さなショップ（依存なし）。
// APP_VARIANT で変更を注入する（カンマ区切りで複数指定可）:
//   label          ボタン名「カートに追加」→「カートに入れる」
//   move           「カートに追加」ボタンを商品カードの先頭へ、「注文する」ボタンを明細の上へ移動
//   price-bug      合計が数量を無視する（単価の合計になる）
//   wrong-redirect 注文後に /done ではなく / へ戻る
//   typo           完了メッセージの誤字（ありがとうございました → ありがとうございまた）
//   slow           合計の表示を 3 秒遅らせる
import { createServer } from 'node:http';

const PORT = Number(process.env.PORT ?? 3000);
const HOST = process.env.HOST ?? '127.0.0.1';
const KNOWN = ['label', 'move', 'price-bug', 'wrong-redirect', 'typo', 'slow'];
const variants = new Set(
  (process.env.APP_VARIANT ?? '')
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean),
);
for (const v of variants) {
  if (!KNOWN.includes(v)) {
    console.error(`unknown APP_VARIANT: ${v} (known: ${KNOWN.join(', ')})`);
    process.exit(1);
  }
}
const has = (v) => variants.has(v);

const PRODUCTS = [
  { id: 'beans', name: 'コーヒー豆', price: 1200 },
  { id: 'mug', name: 'マグカップ', price: 1800 },
  { id: 'dripper', name: 'ドリッパー', price: 2500 },
];

const yen = (n) => `¥${n.toLocaleString('ja-JP')}`;
const ADD_LABEL = has('label') ? 'カートに入れる' : 'カートに追加';
const DONE_MESSAGE = has('typo') ? 'ご注文ありがとうございまた' : 'ご注文ありがとうございました';

const layout = (title, body, script = '') => `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} | e2e-labo ショップ</title>
<style>
  body { font-family: system-ui, sans-serif; max-width: 720px; margin: 2rem auto; padding: 0 1rem; }
  header { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1px solid #ccc; }
  ul.products { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; }
  ul.products li { border: 1px solid #ccc; border-radius: 8px; padding: 1rem; display: flex; flex-direction: column; gap: .5rem; }
  table { border-collapse: collapse; width: 100%; }
  th, td { border-bottom: 1px solid #ddd; padding: .5rem; text-align: left; }
  button { padding: .5rem 1rem; cursor: pointer; }
  .total { font-size: 1.25rem; font-weight: bold; margin: 1rem 0; }
</style>
</head>
<body>
<header>
  <p><a href="/">e2e-labo ショップ</a></p>
  <nav><a href="/cart">カート（<span id="cart-count">0</span>）</a></nav>
</header>
<main>
${body}
</main>
<script>
  const readCart = () => JSON.parse(sessionStorage.getItem('cart') ?? '{}');
  const writeCart = (cart) => sessionStorage.setItem('cart', JSON.stringify(cart));
  const renderCount = () => {
    const count = Object.values(readCart()).reduce((a, b) => a + b, 0);
    document.getElementById('cart-count').textContent = String(count);
  };
  renderCount();
${script}
</script>
</body>
</html>`;

const productCard = (p) => {
  const heading = `<h2 id="name-${p.id}">${p.name}</h2>`;
  const price = `<p>${yen(p.price)}</p>`;
  const button = `<button type="button" data-add="${p.id}">${ADD_LABEL}</button>`;
  const parts = has('move') ? [button, heading, price] : [heading, price, button];
  return `<li aria-labelledby="name-${p.id}">${parts.join('')}</li>`;
};

const indexPage = () =>
  layout(
    '商品一覧',
    `<h1>商品一覧</h1>
<ul class="products">
${PRODUCTS.map(productCard).join('\n')}
</ul>`,
    `  for (const button of document.querySelectorAll('[data-add]')) {
    button.addEventListener('click', () => {
      const cart = readCart();
      cart[button.dataset.add] = (cart[button.dataset.add] ?? 0) + 1;
      writeCart(cart);
      renderCount();
    });
  }`,
  );

const cartPage = () => {
  const orderButton = `<p><button type="button" id="order">注文する</button></p>`;
  const table = `<table>
  <thead><tr><th>商品</th><th>単価</th><th>数量</th><th>小計</th></tr></thead>
  <tbody id="lines"></tbody>
</table>
<p id="empty" hidden>カートは空です</p>`;
  const total = `<p class="total">合計 <span data-testid="total"></span></p>`;
  const parts = has('move') ? [orderButton, table, total] : [table, total, orderButton];
  return layout(
    'カート',
    `<h1>カート</h1>
${parts.join('\n')}`,
    `  const PRODUCTS = ${JSON.stringify(PRODUCTS)};
  const yen = (n) => '¥' + n.toLocaleString('ja-JP');
  const cart = readCart();
  const lines = PRODUCTS.filter((p) => cart[p.id] > 0);
  document.getElementById('lines').innerHTML = lines
    .map((p) => '<tr><td>' + p.name + '</td><td>' + yen(p.price) + '</td><td>' + cart[p.id] + '</td><td>' + yen(p.price * cart[p.id]) + '</td></tr>')
    .join('');
  document.getElementById('empty').hidden = lines.length > 0;
  const total = lines.reduce((sum, p) => sum + p.price * ${has('price-bug') ? '1' : 'cart[p.id]'}, 0);
  const showTotal = () => { document.querySelector('[data-testid="total"]').textContent = yen(total); };
  ${has('slow') ? 'setTimeout(showTotal, 3000);' : 'showTotal();'}
  document.getElementById('order').addEventListener('click', () => {
    sessionStorage.removeItem('cart');
    location.href = '${has('wrong-redirect') ? '/' : '/done'}';
  });`,
  );
};

const donePage = () =>
  layout(
    '注文完了',
    `<h1>注文完了</h1>
<p role="status">${DONE_MESSAGE}</p>
<p><a href="/">商品一覧へ戻る</a></p>`,
  );

const routes = { '/': indexPage, '/cart': cartPage, '/done': donePage };

createServer((req, res) => {
  const { pathname } = new URL(req.url, `http://${req.headers.host}`);
  const page = routes[pathname];
  if (!page) {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Not Found');
    return;
  }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }).end(page());
}).listen(PORT, HOST, () => {
  console.log(`shop listening on http://${HOST}:${PORT} (APP_VARIANT=${[...variants].join(',') || 'none'})`);
});
