import { mount, flushPromises } from '@vue/test-utils';
import { createRouter, createMemoryHistory } from 'vue-router';
import { afterEach, expect, it, vi } from 'vitest';
import { i18n } from '@/i18n';
import Details from './details.vue';
let wrapper: ReturnType<typeof mount>;
afterEach(() => {
  wrapper?.unmount();
  vi.unstubAllGlobals();
});
const guide = {
  id: 'dca',
  locale: 'en',
  category: 'trading',
  title: 'DCA setup',
  summary: 'Plan safely',
  searchText: 'allocation',
  blocks: [
    { tag: 'h2', children: [{ tag: 'text', text: 'Choose allocation' }] },
    { tag: 'p', children: [{ tag: 'img', src: '/help-docs/img/guides/dca-en.png', alt: 'DCA form' }] },
    { tag: 'p', children: [{ tag: 'a', href: '/help/docs/exchange', children: [{ tag: 'text', text: 'Connect API' }] }] },
  ],
};
async function render(id = 'dca', locale = 'en-us') {
  const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/help/docs/:id', component: Details }] });
  await router.push(`/help/docs/${id}`);
  i18n.global.locale.value = locale as any;
  wrapper = mount(Details, { global: { plugins: [router, i18n] } });
  await flushPromises();
  return wrapper;
}
it('renders a real illustrated guide with semantic content and internal guide links', async () => {
  vi.stubGlobal('fetch', async () => ({ ok: true, json: async () => ({ version: 1, articles: [guide] }) }));
  const view = await render();
  expect(view.get('h1').text()).toBe('DCA setup');
  expect(view.get('h2').text()).toBe('Choose allocation');
  expect(view.get('img').attributes('src')).toBe('/help-docs/img/guides/dca-en.png');
  expect(view.get('a[href="/help/docs/exchange"]').text()).toBe('Connect API');
});
it('labels an English fallback instead of pretending the guide is translated', async () => {
  const view = await render('dca', 'ja');
  expect(view.text()).toContain('Showing English');
});
it('shows a useful missing-guide state and a help-centre return link', async () => {
  const view = await render('not-present');
  expect(view.get('[role="alert"]').text()).toContain('could not be loaded');
  expect(view.get('a[href="/help"]').text()).toContain('Back');
});
