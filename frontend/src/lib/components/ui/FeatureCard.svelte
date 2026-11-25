<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { IconName } from './types.js';
  import Icon from './Icon.svelte';
  import CornerSquare from './CornerSquare.svelte';

  interface Props {
    title: string;
    description: string;
    icon?: IconName;
    hasCornerSquare?: boolean;
    href?: string;
    ctaText?: string;
    class?: string;
    iconSlot?: Snippet;
    actions?: Snippet;
  }

  let {
    title,
    description,
    icon,
    hasCornerSquare = false,
    href,
    ctaText,
    class: className = '',
    iconSlot,
    actions
  }: Props = $props();
</script>

<article
  class={[
    'relative flex h-full flex-col justify-between rounded-sm border border-hairline bg-canvas p-xxl transition-colors hover:border-primary',
    className
  ]
    .filter(Boolean)
    .join(' ')}
>
  {#if hasCornerSquare}
    <CornerSquare position="top-left" />
  {/if}

  <div class="flex flex-col gap-md">
    <div class="flex items-center justify-start text-primary">
      {#if iconSlot}
        {@render iconSlot()}
      {:else if icon}
        <Icon name={icon} size={24} strokeWidth={2} ariaHidden={true} />
      {/if}
    </div>

    <h3 class="type-heading-md font-bold text-ink">
      {#if href}
        <a {href} class="focus-ring transition-colors hover:text-primary">
          {title}
        </a>
      {:else}
        {title}
      {/if}
    </h3>

    <p class="type-body-md text-body">
      {description}
    </p>
  </div>

  {#if href || actions}
    <div class="mt-lg pt-sm">
      {#if actions}
        {@render actions()}
      {:else if href}
        <a
          {href}
          class="type-button-md focus-ring inline-flex items-center gap-xs font-bold text-primary hover:underline"
        >
          <span>{ctaText || 'Pelajari Arsitektur'}</span>
          <Icon name="arrow-right" size={16} ariaHidden={true} />
        </a>
      {/if}
    </div>
  {/if}
</article>
