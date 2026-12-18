// The bookshop's SDK mode with xAI's provider for the Vercel AI SDK: Grok is a choice of the picker, its tool loop
// searches the catalog, and the answer comes from the visitor's wallet. A played wallet calls the search, then answers.
// No request leaves for xAI.

import { expect, test } from '@playwright/test';

test('the visitor picks xAI Grok in SDK mode, and the wallet answers its tool loop', async ({ page }) => {
  await page.addInitScript(() => {
    const call = { id: 'c1', name: 'search_books', arguments: { mood: 'calm' } };
    const model = 'grok-test';
    const answered = (message: unknown, finishReason: string) => ({ message, finishReason, model });
    Object.assign(window, {
      aiwallet: {
        isAIWallet: true,
        host: 'extension',
        onLink: () => () => undefined,
        request: async (
          method: string, params: { messages: { role: string }[] }, onEvent?: (event: unknown) => void,
        ) => {
          if (method !== 'chat') {
            return { connected: true, providerName: 'Grok', model };
          }
          onEvent?.({ kind: 'start', providerName: 'Grok', model });
          if (params.messages.at(-1)?.role !== 'tool') {
            return answered({ role: 'assistant', content: '', toolCalls: [call] }, 'toolCalls');
          }
          onEvent?.({ kind: 'text', delta: 'Try Piranesi.' });
          return answered({ role: 'assistant', content: 'Try Piranesi.' }, 'stop');
        },
      },
    });
  });
  const toXAi: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).hostname.endsWith('x.ai')) {
      toXAi.push(request.url());
    }
  });
  await page.goto('/');
  await page.getByRole('radio', { name: 'SDK mode' }).click();
  await page.getByRole('radio', { name: 'xAI Grok' }).click();
  await page.getByPlaceholder('A calm book for tonight').fill('A calm book, please');
  await page.getByRole('button', { name: 'Ask' }).click();
  await expect(page.locator('.tool')).toContainText('search_books({"mood":"calm"}) → [{"title":"Piranesi"');
  await expect(page.locator('.answer')).toHaveText('Try Piranesi.');
  await expect(page.locator('.error')).toHaveCount(0);
  expect(toXAi).toEqual([]);
});
