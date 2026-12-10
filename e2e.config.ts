import type { E2EConfig } from 'e2e';
import { web } from '@e2e-dev/web';
import { createAnthropic } from '@ai-sdk/anthropic';
import { claudeCode } from '@e2e-dev/acp';

// A. API キーで Anthropic のモデルを直接呼ぶ
// baseURL を明示して、環境の ANTHROPIC_BASE_URL を拾わせない
const anthropic = createAnthropic({
  apiKey: process.env.E2E_ANTHROPIC_API_KEY,
  baseURL: 'https://api.anthropic.com/v1',
});

export default {
  agents: {
    // e2e run（--agent なし）はこちら
    default: { model: anthropic('claude-sonnet-5-5') },
    // B. ログイン済みの Claude Code を ACP 経由で使う（API キー不要）
    // e2e run --agent claude で選ぶ
    claude: { executor: claudeCode({ model: 'sonnet' }) },
  },
  targets: [
    {
      engine: web(),
      app: {
        url: 'http://127.0.0.1:3000',
        command: {
          executable: 'node',
          args: ['app/server.mjs'],
          // e2e はホストの環境変数をそのまま渡さないので、APP_VARIANT を名前で通す
          inheritEnv: ['APP_VARIANT'],
          log: '.e2e/logs/app.log',
        },
      },
    },
  ],
} satisfies E2EConfig;
