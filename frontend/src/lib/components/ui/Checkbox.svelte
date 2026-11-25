<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';
  import type { Snippet } from 'svelte';
  import Icon from './Icon.svelte';

  interface Props extends Omit<HTMLInputAttributes, 'type'> {
    label?: string;
    error?: string;
    hint?: string;
    id?: string;
    class?: string;
    checked?: boolean;
    children?: Snippet;
  }

  let {
    label,
    error,
    hint,
    id,
    class: className = '',
    checked = $bindable(false),
    disabled = false,
    required = false,
    children,
    ...restProps
  }: Props = $props();

  const checkboxId = $derived(
    id ?? (label ? `checkbox-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}` : undefined)
  );
  const errorId = $derived(error && checkboxId ? `${checkboxId}-error` : undefined);
  const hintId = $derived(hint && checkboxId ? `${checkboxId}-hint` : undefined);
  const describedBy = $derived([errorId, hintId].filter(Boolean).join(' ') || undefined);
</script>

<div class={['flex flex-col gap-xs', className].filter(Boolean).join(' ')}>
  <label
    class={[
      'group relative flex items-start gap-sm select-none',
      disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
    ].join(' ')}
    for={checkboxId}
  >
    <div class="relative flex h-5 items-center">
      <input
        type="checkbox"
        id={checkboxId}
        bind:checked
        {disabled}
        {required}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        class="peer sr-only"
        {...restProps}
      />
      <!-- Custom Checkbox Box 18x18px rounded-sm (2px) -->
      <div
        class={[
          'focus-ring flex h-[18px] w-[18px] items-center justify-center rounded-sm border transition-colors',
          checked
            ? 'border-primary bg-primary text-black'
            : error
              ? 'border-error bg-canvas'
              : 'border-hairline-strong bg-canvas group-hover:border-primary',
          disabled ? 'bg-surface-soft' : ''
        ]
          .filter(Boolean)
          .join(' ')}
        aria-hidden="true"
      >
        {#if checked}
          <Icon name="check" size={13} strokeWidth={3} class="text-black" />
        {/if}
      </div>
    </div>

    <div class="type-body-sm flex flex-col text-ink">
      {#if children}
        {@render children()}
      {:else if label}
        <span>
          {label}
          {#if required}
            <span class="text-error" aria-hidden="true">*</span>
          {/if}
        </span>
      {/if}
      {#if hint}
        <span id={hintId} class="type-caption-sm text-stone">{hint}</span>
      {/if}
    </div>
  </label>

  {#if error}
    <p id={errorId} class="type-caption-sm pl-6 text-error" role="alert">
      {error}
    </p>
  {/if}
</div>
