<script lang="ts">
  import { t, language } from "../../stores/language";
  import { navigate, langPath } from "../../lib/router";
  import {
    CheckInOptions,
    isRemind,
    lastCheckIn,
    addCheckin,
    updateLastCheckIn,
    type EmotionCheckIn,
  } from "../../stores/emotion";

  let state = $state<EmotionCheckIn>({
    happiness: null,
    moodScene: null,
    gratitudeObj: null,
    gratitudeCnt: null,
    ts: 0,
  });

  let isDone = $derived(!!(state.happiness && state.moodScene && state.gratitudeObj));

  function submit() {
    addCheckin({ ...state, ts: Date.now() });
  }
</script>

{#if !$isRemind && $lastCheckIn}
  <div class="box">
    <p class="h">{$t("I have recorded your mood ")}{$lastCheckIn.happiness}{$t(" recently")}</p>
    <p class="h">{$t("The place most profound you is ")}<u>{$t($lastCheckIn.moodScene || "")}</u></p>
    <p class="h">{$t("And, what makes you most grateful is ")}<u>{$t($lastCheckIn.gratitudeObj || "")}</u></p>
    <p>{$t("How many things are there to be grateful?")}</p>
    <div class="tog">
      {#each CheckInOptions.gratitudeCnt as v}
        <button type="button" class:active={$lastCheckIn.gratitudeCnt === v} onclick={() => updateLastCheckIn({ ...$lastCheckIn, gratitudeCnt: v as any })}>{v}</button>
      {/each}
    </div>
    <button type="button" class="review" onclick={() => navigate(langPath($language, "emotion/chart"))}>{$t("Review")}</button>
  </div>
{:else}
  <div class="box">
    <p>1. {$t("How happy were you in the past 24 hours?")}</p>
    <div class="tog">
      {#each CheckInOptions.happiness as v}
        <button type="button" class:active={state.happiness === v} onclick={() => (state.happiness = v as any)}>{v}</button>
      {/each}
    </div>
    <p>2. {$t("What environment made you feel most profound in the past 24 hours?")}</p>
    <div class="tog wrap">
      {#each CheckInOptions.moodScene as v}
        <button type="button" class:active={state.moodScene === v} onclick={() => (state.moodScene = v as any)}>{$t(v)}</button>
      {/each}
    </div>
    <p>3. {$t("What are you most grateful for in the past 24 hours?")}</p>
    <div class="tog wrap">
      {#each CheckInOptions.gratitudeObj as v}
        <button type="button" class:active={state.gratitudeObj === v} onclick={() => (state.gratitudeObj = v as any)}>{$t(v)}</button>
      {/each}
    </div>
    <button type="button" class="submit" disabled={!isDone} onclick={submit}>{$t("確定") || "確定"}</button>
  </div>
{/if}

<style>
  .box { padding: 16px; display: flex; flex-direction: column; gap: 12px; align-items: stretch; text-align: left; }
  .h { font-size: 1.1rem; font-weight: 600; text-align: center; }
  .tog { display: flex; gap: 6px; flex-wrap: nowrap; justify-content: center; }
  .tog.wrap { flex-wrap: wrap; }
  .tog button { flex: 1; min-width: 40px; padding: 10px 6px; border: 1px solid var(--color-bg-contrast); background: var(--color-bg-paper); border-radius: 8px; cursor: pointer; font-size: 1.1rem; }
  .tog.wrap button { flex-basis: 30%; }
  .tog button.active { outline: 2px solid var(--color-warning); }
  .submit, .review { margin-top: 8px; padding: 12px; border-radius: 8px; border: 1px solid var(--color-primary); background: var(--color-bg); cursor: pointer; }
  .submit:disabled { opacity: 0.4; }
</style>
