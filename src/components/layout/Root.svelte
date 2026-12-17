<script lang="ts">
  import type { Snippet } from 'svelte';
  import Header from './Header.svelte';
  import Footer from './Footer.svelte';
  import { language, t } from '../../stores/language';

  let { children }: { children: Snippet } = $props();

  $effect(() => {
    document.documentElement.lang = $language === 'en' ? 'en' : 'zh-Hant';
  });
</script>

<div class="app-shell">
  <a class="visually-hidden" href="#main-content">{$t('跳至主要內容')}</a>
  <Header />
  <main id="main-content" class="app-main">
    {@render children()}
  </main>
  <Footer />
</div>