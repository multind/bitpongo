import { mount, flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { i18n } from '@/i18n';
import { useUserStore } from '@/store/modules/user';
import Help from './index.vue';
const api = vi.hoisted(() => ({
  listArticles: vi.fn(),
  getSearchHistory: vi.fn(),
  saveSearchHistory: vi.fn(),
  deleteSearchHistory: vi.fn(),
  clearSearchHistory: vi.fn(),
}));
vi.mock('@/api/content', () => api);
let wrapper: ReturnType<typeof mount>;
beforeEach(() => {
  vi.stubGlobal('fetch', async () => {
    throw new Error('catalogue not deployed');
  });
});
afterEach(() => {
  wrapper?.unmount();
  vi.resetAllMocks();
  vi.unstubAllGlobals();
});
const entry = {
  slug: 'notifications',
  kind: 'HELP',
  title: 'Receiving notifications',
  summary: 'Enable notifications',
  publishedAt: '2026-10-04T00:00:00Z',
};
function render() {
  const pinia = createPinia();
  setActivePinia(pinia);
  useUserStore().setSession({ token: 'session', info: { id: 1, name: 'Alice', email: 'alice@example.com' } });
  i18n.global.locale.value = 'en-us';
  wrapper = mount(Help, {
    global: { plugins: [pinia, i18n], stubs: { RouterLink: { props: ['to'], template: '<a :href="to"><slot /></a>' } } },
  });
  return wrapper;
}
it('searches in the selected language and offers real article routes', async () => {
  api.listArticles.mockResolvedValue({ items: [entry], hasMore: false });
  api.getSearchHistory.mockResolvedValue([]);
  api.saveSearchHistory.mockResolvedValue(null);
  const view = render();
  await flushPromises();
  await view.get('input').setValue('notification');
  await view.get('form').trigger('submit');
  await flushPromises();
  expect(api.listArticles).toHaveBeenLastCalledWith({ kind: 'HELP', locale: 'en-us', q: 'notification', page: 0 });
  expect(view.get('[data-test="article-link"]').attributes('href')).toBe('/articles/notifications');
  expect(api.saveSearchHistory).toHaveBeenCalledWith('notification');
});
it('renders dated result rows and identifies the current content section', async () => {
  api.listArticles.mockResolvedValue({ items: [entry], hasMore: false });
  api.getSearchHistory.mockResolvedValue([]);
  const view = render();
  await flushPromises();
  expect(view.get('nav a[href="/help"]').attributes('aria-current')).toBe('page');
  expect(view.get('time').attributes('datetime')).toBe('2026-10-04T00:00:00Z');
  expect(view.get('[data-test="article-link"]').text()).toContain('Enable notifications');
});
it('keeps results when loading more fails and offers a retry', async () => {
  api.listArticles.mockResolvedValueOnce({ items: [entry], hasMore: true }).mockRejectedValueOnce(new Error('offline'));
  api.getSearchHistory.mockResolvedValue([]);
  const view = render();
  await flushPromises();
  await view.get('[data-test="more"]').trigger('click');
  await flushPromises();
  expect(view.text()).toContain('Receiving notifications');
  expect(view.find('[role="alert"]').exists()).toBe(true);
  expect(view.get('[data-test="more"]').attributes('disabled')).toBeUndefined();
});
it('labels individual history removal and clears persisted history', async () => {
  api.listArticles.mockResolvedValue({ items: [], hasMore: false });
  api.getSearchHistory.mockResolvedValueOnce([{ id: 7, query: 'BTC alerts', searchedAt: '2026-10-04T00:00:00Z' }]).mockResolvedValue([]);
  api.deleteSearchHistory.mockResolvedValue(undefined);
  const view = render();
  await flushPromises();
  await view.get('button[aria-label="Remove: BTC alerts"]').trigger('click');
  await flushPromises();
  expect(api.deleteSearchHistory).toHaveBeenCalledExactlyOnceWith(7);
  expect(view.text()).not.toContain('BTC alerts');
});
it('reloads content when switching from help to articles and hides another account history', async () => {
  api.listArticles.mockResolvedValue({ items: [entry], hasMore: false });
  api.getSearchHistory.mockResolvedValue([{ id: 1, query: 'Private search', searchedAt: '2026-10-04T00:00:00Z' }]);
  const view = render();
  await flushPromises();
  await view.setProps({ kind: 'ARTICLE' });
  await flushPromises();
  expect(view.get('nav a[href="/articles"]').attributes('aria-current')).toBe('page');
  expect(api.listArticles).toHaveBeenLastCalledWith({ kind: 'ARTICLE', locale: 'en-us', q: '', page: 0 });
  await view.setProps({ kind: 'HELP' });
  await flushPromises();
  useUserStore().setSession({ token: 'other', info: { id: 2, name: 'Bob', email: 'bob@example.com' } });
  await flushPromises();
  expect(view.text()).not.toContain('Private search');
});
it('shows illustrated guides, filters by topic and searches body text', async () => {
  vi.stubGlobal('fetch', async () => ({
    ok: true,
    json: async () => ({
      version: 1,
      articles: [
        {
          id: 'dca',
          locale: 'en',
          category: 'trading',
          title: 'Create a DCA plan',
          summary: 'Schedule spot buying',
          searchText: 'allocation BTC',
          blocks: [],
        },
        {
          id: 'email',
          locale: 'en',
          category: 'notifications',
          title: 'Email setup',
          summary: 'Choose a recipient',
          searchText: 'mailbox verification',
          blocks: [],
        },
      ],
    }),
  }));
  api.getSearchHistory.mockResolvedValue([]);
  const view = render();
  await flushPromises();
  expect(view.get('a[href="/help/docs/dca"]').text()).toContain('Create a DCA plan');
  await view.get('[data-test="guide-category"]').setValue('notifications');
  expect(view.find('a[href="/help/docs/dca"]').exists()).toBe(false);
  expect(view.find('a[href="/help/docs/email"]').exists()).toBe(true);
  await view.get('input').setValue('missing');
  await view.get('form').trigger('submit');
  await flushPromises();
  expect(view.text()).toContain('No matching guides');
});
it('labels legacy fallback and prevents a late search-history response from restoring a previous session', async () => {
  let resolveHistory!: (rows: unknown[]) => void;
  api.listArticles.mockResolvedValue({ items: [entry], hasMore: false });
  api.getSearchHistory.mockImplementation(
    () =>
      new Promise((resolve) => {
        resolveHistory = resolve;
      }),
  );
  const view = render();
  await flushPromises();
  expect(view.text()).toContain('legacy short help');
  const user = useUserStore();
  user.setSession({ token: 'other', info: { id: 2, name: 'Bob', email: 'bob@example.com' } });
  await flushPromises();
  user.setSession({ token: 'session', info: { id: 1, name: 'Alice', email: 'alice@example.com' } });
  await flushPromises();
  resolveHistory([{ id: 1, query: 'Private stale query', searchedAt: '2026-11-18T00:00:00Z' }]);
  await flushPromises();
  expect(view.text()).not.toContain('Private stale query');
});
