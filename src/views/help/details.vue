<template>
  <main class="help-document-page">
    <RouterLink class="back-link" to="/help">← {{ copy.back }}</RouterLink>
    <p v-if="loading" role="status">{{ t('common.loading') }}</p>
    <p v-if="fallback" class="doc-notice" role="status">{{ copy.fallback }}</p>
    <article v-if="guide" class="help-document">
      <header
        ><span class="doc-category">{{ copy.categories[guide.category] || guide.category }}</span
        ><h1>{{ guide.title }}</h1
        ><p class="doc-summary">{{ guide.summary }}</p></header
      >
      <p class="doc-notice">{{ copy.demo }}</p>
      <div class="doc-body"><HelpDocNode v-for="(node, index) in guide.blocks" :key="index" :node="node" /></div>
    </article>
    <section v-if="error" class="doc-error"
      ><p role="alert">{{ copy.unavailable }}</p
      ><button type="button" @click="load(true)">{{ t('market.retry') }}</button></section
    >
  </main>
</template>
<script setup lang="ts">
  import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
  import { useRoute } from 'vue-router';
  import { useI18n } from 'vue-i18n';
  import { loadHelpDocs, selectHelpDocs, type HelpGuide } from '@/api/helpDocs';
  import HelpDocNode from './HelpDocNode.vue';
  import { helpCopy } from './copy';
  const route = useRoute(),
    { t, locale } = useI18n();
  const copy = computed(() => helpCopy(locale.value));
  const guide = ref<HelpGuide | null>(null),
    loading = ref(false),
    error = ref(false),
    fallback = ref(false);
  let generation = 0,
    mounted = true;
  async function load(refresh = false) {
    const current = ++generation;
    loading.value = true;
    error.value = false;
    guide.value = null;
    fallback.value = false;
    try {
      const catalogue = await loadHelpDocs(refresh);
      if (!mounted || generation !== current) return;
      const selected = selectHelpDocs(catalogue.articles, locale.value);
      guide.value = selected.articles.find((item) => item.id === route.params.id) ?? null;
      fallback.value = selected.fallback;
      if (!guide.value) error.value = true;
    } catch {
      if (mounted && generation === current) error.value = true;
    } finally {
      if (mounted && generation === current) loading.value = false;
    }
  }
  watch(
    () => [route.params.id, locale.value],
    () => {
      void load();
    },
  );
  onMounted(() => {
    void load();
  });
  onUnmounted(() => {
    mounted = false;
    generation++;
  });
</script>
<style scoped lang="scss">
  .help-document-page {
    padding: 1rem 0.75rem 2rem;
    color: #304238;
    overflow-wrap: anywhere;
  }

  .back-link {
    display: inline-block;
    margin: 0.25rem 0 1.25rem;
    font-size: 0.875rem;
    color: #1765cf;
    text-decoration: none;
  }

  .help-document {
    min-width: 0;
    padding: 1.25rem;
    background: white;
    border: 1px solid #ece7e1;
    border-radius: 1rem;
  }

  .doc-category {
    font-size: 0.8125rem;
    color: #1765cf;
  }

  h1 {
    margin: 0.5rem 0 0.75rem;
    font-size: 1.5rem;
    line-height: 1.4;
  }

  .doc-summary {
    margin: 0 0 1rem;
    font-size: 0.9375rem;
    line-height: 1.75;
    color: #68766c;
  }

  .doc-notice {
    padding: 0.75rem;
    font-size: 0.8125rem;
    line-height: 1.7;
    color: #66766b;
    background: #f3f7fc;
    border-radius: 0.625rem;
  }

  .doc-error button {
    min-height: 2.75rem;
    padding: 0.5rem 1rem;
  }

  .doc-body {
    font-size: 0.9375rem;
    line-height: 1.85;
  }

  .doc-body :deep(h2) {
    margin: 1.75rem 0 0.75rem;
    font-size: 1.1875rem;
    line-height: 1.5;
  }

  .doc-body :deep(h3),
  .doc-body :deep(h4) {
    margin: 1.5rem 0 0.5rem;
    font-size: 1rem;
    line-height: 1.6;
  }

  .doc-body :deep(p) {
    margin: 0.75rem 0;
  }

  .doc-body :deep(ul),
  .doc-body :deep(ol) {
    padding-inline-start: 1.4rem;
    margin: 0.875rem 0;
  }

  .doc-body :deep(li) {
    margin: 0.625rem 0;
  }

  .doc-body :deep(a) {
    color: #1765cf;
    text-decoration: underline;
    text-underline-offset: 0.15em;
  }

  .doc-body :deep(img) {
    display: block;
    width: auto;
    max-width: 100%;
    height: auto;
    max-height: none;
    margin: 1.25rem auto;
    border: 1px solid #ece7e1;
    border-radius: 0.75rem;
  }

  .doc-body :deep(pre) {
    max-width: 100%;
    padding: 0.75rem;
    overflow-x: auto;
    background: #f5f7f5;
    border-radius: 0.5rem;
  }

  .doc-body :deep(code) {
    padding: 0.1em 0.25em;
    font-size: 0.875em;
    background: #f3f5f3;
    border-radius: 0.25em;
  }

  .doc-body :deep(.doc-table-wrap) {
    max-width: 100%;
    margin: 1rem 0;
    overflow-x: auto;
    border: 1px solid #e4e9e4;
    border-radius: 0.5rem;
  }

  .doc-body :deep(table) {
    width: 100%;
    font-size: 0.875rem;
    line-height: 1.7;
    border-collapse: collapse;
  }

  .doc-body :deep(td),
  .doc-body :deep(th) {
    min-width: 7rem;
    padding: 0.625rem;
    vertical-align: top;
    text-align: start;
    border-bottom: 1px solid #e4e9e4;
  }

  .doc-body :deep(tr:first-child) {
    font-weight: 600;
    background: #f3f7f3;
  }

  @media (min-width: 768px) {
    .help-document-page {
      max-width: 850px;
      margin: auto;
    }

    .help-document {
      padding: 2rem;
    }

    .doc-body :deep(img) {
      max-width: min(100%, 440px);
    }

    .doc-body :deep(img[src$='.svg']) {
      max-width: 100%;
    }
  }
</style>
