export interface HelpBlock {
  tag: string;
  text?: string;
  href?: string;
  src?: string;
  alt?: string;
  children?: HelpBlock[];
}
export interface HelpGuide {
  id: string;
  locale: 'en' | 'zh-Hans';
  category: string;
  title: string;
  summary: string;
  searchText: string;
  blocks: HelpBlock[];
}
export interface HelpCatalog {
  version: 1;
  articles: HelpGuide[];
}
const tags = new Set([
  'text',
  'p',
  'span',
  'strong',
  'em',
  'code',
  'pre',
  'blockquote',
  'li',
  'ul',
  'ol',
  'table',
  'tbody',
  'tr',
  'td',
  'th',
  'h2',
  'h3',
  'h4',
  'a',
  'img',
  'br',
  'hr',
]);
export function safeHelpLink(value: string) {
  if (/^\/help\/docs\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}
export function safeHelpImage(value: string) {
  return /^\/help-docs\/img\/guides\/[a-zA-Z0-9/_-]+\.(png|jpg|webp|svg)$/.test(value);
}
function validateCatalog(data: unknown): HelpCatalog {
  const input = data as HelpCatalog;
  if (input?.version !== 1 || !Array.isArray(input.articles) || !input.articles.length || input.articles.length > 200)
    throw Error('Invalid help catalogue');
  let nodes = 0;
  function block(node: HelpBlock, depth = 0) {
    if (!node || !tags.has(node.tag) || ++nodes > 60000 || depth > 20) throw Error('Invalid help block');
    if (node.text !== undefined && typeof node.text !== 'string') throw Error('Invalid help text');
    if (node.tag === 'a' && (typeof node.href !== 'string' || !safeHelpLink(node.href))) throw Error('Invalid help link');
    if (node.tag === 'img' && (typeof node.src !== 'string' || !safeHelpImage(node.src) || typeof node.alt !== 'string'))
      throw Error('Invalid help image');
    if (node.children !== undefined) {
      if (!Array.isArray(node.children)) throw Error('Invalid help children');
      node.children.forEach((child) => block(child, depth + 1));
    }
  }
  const seen = new Set<string>();
  for (const guide of input.articles) {
    if (
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(guide.id) ||
      !['en', 'zh-Hans'].includes(guide.locale) ||
      !/^[a-z-]+$/.test(guide.category) ||
      !['title', 'summary', 'searchText'].every((key) => typeof guide[key as keyof HelpGuide] === 'string') ||
      !Array.isArray(guide.blocks)
    )
      throw Error('Invalid help guide');
    const key = `${guide.locale}/${guide.id}`;
    if (seen.has(key)) throw Error('Duplicate help guide');
    seen.add(key);
    guide.blocks.forEach((node) => block(node));
  }
  return input;
}
let cached: HelpCatalog | undefined;
let pending: Promise<HelpCatalog> | undefined;
export async function loadHelpDocs(refresh = false): Promise<HelpCatalog> {
  if (refresh) cached = undefined;
  if (cached) return cached;
  if (pending) return pending;
  pending = (async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch('/help-docs/catalog.json', { signal: controller.signal, credentials: 'omit', cache: 'no-cache' });
      if (!response.ok) throw Error('Help catalogue unavailable');
      cached = validateCatalog(await response.json());
      return cached;
    } finally {
      clearTimeout(timer);
    }
  })();
  try {
    return await pending;
  } finally {
    pending = undefined;
  }
}
export function selectHelpDocs(articles: HelpGuide[], locale: string) {
  const target = locale === 'zh-cn' ? 'zh-Hans' : 'en';
  const selected = articles.filter((guide) => guide.locale === target);
  return {
    articles: selected.length ? selected : articles.filter((guide) => guide.locale === 'en'),
    fallback: !['en-us', 'en', 'zh-cn'].includes(locale) || (target === 'zh-Hans' && !selected.length),
  };
}
