<script lang="ts" setup>
import { Icon } from '@iconify/vue'
import { onMounted, onUnmounted, ref, useId } from 'vue'
import { openComboInternet, type ComboInternetKind } from '@/utils/combo'
import { plansTab, type PlansTab } from '@/utils/plansTab'

export interface HeaderDropdownOption {
  label: string
  icon: string
  to: { path: string; hash?: string }
  /** Aba da seção dos planos que a opção abre, se for para lá */
  tab?: PlansTab
  /** Tipo de internet já escolhido em "Crie seu combo", se for para lá */
  combo?: ComboInternetKind
}

defineProps<{
  label: string
  options: HeaderDropdownOption[]
}>()

// Link do header com opções, no desktop: abre ao passar o mouse; no toque e no teclado, com um
// clique
const panelId = useId()
const root = ref<HTMLElement | null>(null)
const button = ref<HTMLButtonElement | null>(null)
const open = ref(false)
let closeTimer: ReturnType<typeof setTimeout> | undefined

function onEnter(event: PointerEvent) {
  if (event.pointerType !== 'mouse') return
  clearTimeout(closeTimer)
  open.value = true
}

// Espera um instante, para não fechar se o mouse só escapar um pouco
function onLeave(event: PointerEvent) {
  if (event.pointerType !== 'mouse') return
  clearTimeout(closeTimer)
  closeTimer = setTimeout(() => (open.value = false), 150)
}

function onClick(event: MouseEvent) {
  // Com o mouse em cima já está aberto: clicar não deve fechar
  const withMouse = (event as PointerEvent).pointerType === 'mouse'
  open.value = withMouse || !open.value
}

function onFocusOut(event: FocusEvent) {
  // Sem destino (clique numa área vazia ou troca de janela), quem fecha é o mouse ou o toque fora
  const target = event.relatedTarget as Node | null
  if (target && !root.value?.contains(target)) open.value = false
}

function closeWithEscape() {
  if (!open.value) return
  open.value = false
  button.value?.focus()
}

function choose(option: HeaderDropdownOption) {
  if (option.tab) plansTab.value = option.tab
  if (option.combo) openComboInternet(option.combo)
  open.value = false
}

// Fecha ao tocar fora e também ao passar o mouse para outro dropdown, para não ficarem dois abertos
function onDocumentPointer(event: PointerEvent) {
  if (!open.value || root.value?.contains(event.target as Node)) return
  const other = (event.target as Element).closest?.('[data-header-dropdown]')
  if (event.type === 'pointerdown' || other) open.value = false
}

onMounted(() => {
  document.addEventListener('pointerdown', onDocumentPointer)
  document.addEventListener('pointerover', onDocumentPointer)
})

onUnmounted(() => {
  document.removeEventListener('pointerdown', onDocumentPointer)
  document.removeEventListener('pointerover', onDocumentPointer)
  clearTimeout(closeTimer)
})
</script>

<template>
  <div
    ref="root"
    data-header-dropdown
    class="relative"
    @pointerenter="onEnter"
    @pointerleave="onLeave"
    @focusout="onFocusOut"
    @keydown.esc="closeWithEscape"
  >
    <button
      ref="button"
      type="button"
      class="inline-flex cursor-pointer items-center gap-1 rounded-sm transition-colors outline-none hover:text-red-600 focus-visible:ring-2 focus-visible:ring-red-500/60"
      :class="{ 'text-red-600': open }"
      :aria-expanded="open"
      :aria-controls="panelId"
      @click="onClick"
    >
      {{ label }}
      <Icon
        icon="lucide:chevron-down"
        class="size-4 transition-transform duration-200 motion-reduce:transition-none"
        :class="{ 'rotate-180': open }"
      />
    </button>

    <!-- O espaço acima do painel (pt-3) faz parte dele: o mouse passa do link às opções sem fechar -->
    <Transition name="dropdown">
      <div v-show="open" :id="panelId" class="absolute top-full -left-4 pt-3">
        <div
          class="flex min-w-56 flex-col rounded-2xl border border-neutral-200 bg-surface p-1.5 shadow-xl shadow-black/10"
        >
          <RouterLink
            v-for="option in options"
            :key="option.label"
            :to="option.to"
            class="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors outline-none hover:bg-neutral-100 hover:text-red-600 focus-visible:bg-neutral-100 focus-visible:text-red-600"
            @click="choose(option)"
          >
            <Icon :icon="option.icon" class="size-4 text-red-600" />
            {{ option.label }}
          </RouterLink>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
/* As opções aparecem descendo de leve */
.dropdown-enter-active,
.dropdown-leave-active {
  transition:
    opacity 0.16s ease-out,
    translate 0.16s ease-out;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  translate: 0 -6px;
}

@media (prefers-reduced-motion: reduce) {
  .dropdown-enter-active,
  .dropdown-leave-active {
    transition: none;
  }
}
</style>
