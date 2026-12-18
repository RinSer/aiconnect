// The Vercel AI SDK with its OpenAI provider, unchanged but for the provider's options.

import { createOpenAI } from '@ai-sdk/openai';
import { runAiSdkLoop } from './aiSdkLoop.ts';
import type { SdkRunner } from './sdkRun.ts';

export const runVercelAi: SdkRunner = (run) => {
  const openai = createOpenAI({ apiKey: run.aiconnect.sdkOptions.apiKey, fetch: run.aiconnect.fetch });
  return runAiSdkLoop(run, openai('gpt-6-luna'));
};
