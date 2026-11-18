<template>
  <template v-if="node.tag === 'text'">{{ node.text }}</template>
  <img v-else-if="node.tag === 'img' && safeHelpImage(node.src || '')" :src="node.src" :alt="node.alt" loading="lazy" decoding="async" />
  <RouterLink v-else-if="node.tag === 'a' && safeHelpLink(node.href || '') && node.href?.startsWith('/help/docs/')" :to="node.href">
    <HelpDocNode v-for="(child, index) in node.children" :key="index" :node="child" />
  </RouterLink>
  <a v-else-if="node.tag === 'a' && safeHelpLink(node.href || '')" :href="node.href" target="_blank" rel="noopener noreferrer">
    <HelpDocNode v-for="(child, index) in node.children" :key="index" :node="child" />
  </a>
  <div v-else-if="node.tag === 'table'" class="doc-table-wrap" tabindex="0" role="region" :aria-label="label">
    <table><HelpDocNode v-for="(child, index) in node.children" :key="index" :node="child" /></table>
  </div>
  <component v-else :is="safeTag">
    <HelpDocNode v-for="(child, index) in node.children" :key="index" :node="child" />
  </component>
</template>
<script setup lang="ts">
  import { computed } from 'vue';
  import { useI18n } from 'vue-i18n';
  import { safeHelpImage, safeHelpLink, type HelpBlock } from '@/api/helpDocs';
  const props = defineProps<{ node: HelpBlock }>();
  const { locale } = useI18n();
  const label = computed(() => (locale.value === 'zh-cn' ? '可横向滚动的参数表格' : 'Scrollable guide table'));
  const allowed = new Set([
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
    'tbody',
    'tr',
    'td',
    'th',
    'h2',
    'h3',
    'h4',
    'br',
    'hr',
  ]);
  const safeTag = computed(() => (allowed.has(props.node.tag) ? props.node.tag : 'span'));
</script>
