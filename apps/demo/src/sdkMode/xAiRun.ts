// xAI's Grok through its provider for the Vercel AI SDK, unchanged but for the provider's options. The visitor's
// account answers, whichever it is.

import { createXai } from '@ai-sdk/xai';
import { runAiSdkLoop } from './aiSdkLoop.ts';
import type { SdkRunner } from './sdkRun.ts';

export const runXAi: SdkRunner = (run) => {
  const xai = createXai({ apiKey: run.aiconnect.sdkOptions.apiKey, fetch: run.aiconnect.fetch });
  return runAiSdkLoop(run, xai('grok-4'));
};
