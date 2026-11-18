import { afterEach, expect, it, vi } from 'vitest';
import type { HelpGuide } from './helpDocs';

const guide: HelpGuide = {
  id: 'dca',
  locale: 'en',
  category: 'trading',
  title: 'DCA setup',
  summary: 'Choose allocation and schedule',
  searchText: 'BTC allocation',
  blocks: [{ tag: 'p', children: [{ tag: 'text', text: 'A real guide' }] }],
};
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  vi.resetModules();
});
it('loads public guides and reuses a validated catalogue without account credentials', async () => {
  let calls = 0;
  vi.stubGlobal('fetch', async (_url: string, options: RequestInit) => {
    calls++;
    expect(options.credentials).toBe('omit');
    return { ok: true, json: async () => ({ version: 1, articles: [guide] }) };
  });
  const { loadHelpDocs } = await import('./helpDocs');
  expect((await loadHelpDocs()).articles[0].title).toBe('DCA setup');
  await loadHelpDocs();
  expect(calls).toBe(1);
});
it('selects paired Chinese content and explicitly falls back to English for other languages', async () => {
  const { selectHelpDocs } = await import('./helpDocs');
  const articles: HelpGuide[] = [guide, { ...guide, locale: 'zh-Hans', title: '定投设置' }];
  expect(selectHelpDocs(articles, 'zh-cn').articles[0].title).toBe('定投设置');
  expect(selectHelpDocs(articles, 'ja').fallback).toBe(true);
  expect(selectHelpDocs(articles, 'en-us').fallback).toBe(false);
});
it.each([
  { ...guide, blocks: [{ tag: 'script', text: 'alert(1)' }] },
  { ...guide, blocks: [{ tag: 'a', href: 'javascript:alert(1)', children: [] }] },
  { ...guide, blocks: [{ tag: 'img', src: 'https://untrusted.example/tracker', alt: 'x' }] },
  { ...guide, blocks: [{ tag: 'img', src: '/help-docs/img/guides/../../x.png', alt: 'x' }] },
])('rejects unsafe catalogue content before rendering', async (unsafe) => {
  vi.stubGlobal('fetch', async () => ({ ok: true, json: async () => ({ version: 1, articles: [unsafe] }) }));
  const { loadHelpDocs } = await import('./helpDocs');
  await expect(loadHelpDocs()).rejects.toThrow();
});
it('does not cache a failed download and permits a retry', async () => {
  let success = false;
  vi.stubGlobal('fetch', async () => ({ ok: success, json: async () => ({ version: 1, articles: [guide] }) }));
  const { loadHelpDocs } = await import('./helpDocs');
  await expect(loadHelpDocs()).rejects.toThrow();
  success = true;
  expect((await loadHelpDocs()).articles).toHaveLength(1);
});
it('aborts an unresponsive download after eight seconds', async () => {
  vi.useFakeTimers();
  vi.stubGlobal(
    'fetch',
    (_url: string, { signal }: { signal: AbortSignal }) =>
      new Promise((_, reject) => signal.addEventListener('abort', () => reject(new Error('aborted')))),
  );
  const { loadHelpDocs } = await import('./helpDocs');
  const pending = expect(loadHelpDocs()).rejects.toThrow('aborted');
  await vi.advanceTimersByTimeAsync(8000);
  await pending;
});
