// The Vercel AI SDK's tool loop, `streamText`, which the demo runs with the model of any of its providers.

import { jsonSchema, stepCountIs, streamText, tool } from 'ai';
import type { LanguageModel } from 'ai';
import { catalogTools, MAX_STEPS, runTool } from './sdkRun.ts';
import type { SdkRun } from './sdkRun.ts';

export async function runAiSdkLoop(run: SdkRun, model: LanguageModel): Promise<void> {
  const tools = Object.fromEntries((await catalogTools()).map((definition) => [definition.name, tool({
    description: definition.description,
    inputSchema: jsonSchema<Record<string, unknown>>(definition.inputSchema),
    execute: (args, { toolCallId }) => runTool(run, { id: toolCallId, name: definition.name, arguments: args }),
  })]));
  const result = streamText({
    model,
    system: run.system,
    prompt: run.question,
    tools,
    stopWhen: stepCountIs(MAX_STEPS),
    abortSignal: run.signal,
  });
  for await (const part of result.fullStream) {
    if (part.type === 'text-delta') {
      run.onText(part.text);
    } else if (part.type === 'error') {
      throw part.error;
    }
  }
}
