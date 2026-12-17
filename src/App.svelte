<script lang="ts">
  import { onMount } from "svelte";
  import { dbReady } from "./stores/db";
  import { language } from "./stores/language";
  import { matchRoute, navigate, langPath } from "./lib/router";
  import Root from "./components/layout/Root.svelte";
  import HomePage from "./pages/HomePage.svelte";
  import RouteEtaPage from "./pages/RouteEtaPage.svelte";
  import RouteBoardPage from "./pages/RouteBoardPage.svelte";
  import RouteSearchPage from "./pages/RouteSearchPage.svelte";
  import SettingsPage from "./pages/SettingsPage.svelte";
  import BookmarkedStopPage from "./pages/BookmarkedStopPage.svelte";
  import StopEtaListPage from "./pages/StopEtaListPage.svelte";
  import NoticePage from "./pages/NoticePage.svelte";
  import SupportPage from "./pages/SupportPage.svelte";
  import PrivacyPolicyPage from "./pages/PrivacyPolicyPage.svelte";
  import TermsPage from "./pages/TermsPage.svelte";
  import EmotionPage from "./pages/EmotionPage.svelte";
  import DataImportPage from "./pages/DataImportPage.svelte";
  import DataExportPage from "./pages/DataExportPage.svelte";
  import RedirectPage from "./pages/RedirectPage.svelte";

  let pathname = $state(window.location.pathname);
  let ready = $state(false);

  dbReady.subscribe((v) => (ready = v));

  onMount(() => {
    const sync = () => {
      pathname = window.location.pathname;
    };
    window.addEventListener("popstate", sync);
    // redirect / -> /zh or /en
    if (pathname === "/" || pathname === "") {
      navigate(langPath($language), true);
      pathname = window.location.pathname;
    }
    // external redirects
    const redirects: Record<string, string> = {
      "/android": "https://play.google.com/store/apps/details?id=app.hkbus",
      "/ios": "https://apps.apple.com/hk/app/hkbus-app/id1612184906",
      "/wear": "https://play.google.com/store/apps/details?id=com.loohp.hkbuseta",
      "/watch": "https://apps.apple.com/us/app/hk-bus-eta-watchos/id6475241017",
      "/telegram": "https://t.me/+T245uB32DeNlNjJl",
      "/instagram": "https://instagram.com/hkbus.app",
      "/source-code": "https://github.com/hkbus/hk-independent-bus-eta/",
      "/faq": "https://github.com/hkbus/hk-independent-bus-eta/wiki",
    };
    if (redirects[pathname]) {
      window.location.href = redirects[pathname];
    }
    return () => window.removeEventListener("popstate", sync);
  });

  let matched = $derived(matchRoute(pathname));
  let page = $derived(matched?.name ?? "home");
  let params = $derived(matched?.params ?? {});

  // keep language store in sync with URL
  $effect(() => {
    if (params.lang === "en" || params.lang === "zh") {
      language.set(params.lang);
    }
  });
</script>

{#if !ready}
  <!-- launcher overlay handles loading -->
{:else}
  <Root>
    {#if page === 'home' || page === 'collection'}
      <HomePage {params} />
    {:else if page === 'route'}
      <RouteEtaPage {params} />
    {:else if page === 'board'}
      <RouteBoardPage />
    {:else if page === 'search'}
      <RouteSearchPage />
    {:else if page === 'settings'}
      <SettingsPage />
    {:else if page === 'stops'}
      <BookmarkedStopPage />
    {:else if page === 'stop'}
      <StopEtaListPage {params} />
    {:else if page === 'notice'}
      <NoticePage />
    {:else if page === 'support'}
      <SupportPage />
    {:else if page === 'privacy'}
      <PrivacyPolicyPage />
    {:else if page === 'terms'}
      <TermsPage />
    {:else if page === 'emotion'}
      <EmotionPage {params} />
    {:else if page === 'import'}
      <DataImportPage {params} />
    {:else if page === 'export'}
      <DataExportPage />
    {:else}
      <HomePage {params} />
    {/if}
  </Root>
{/if}