<script lang="ts" setup>
import { Icon } from '@iconify/vue'
import { useId } from 'vue'
import PlanBackdrop from '@/components/PlanBackdrop.vue'

// Uma parte de "Crie seu combo": fica fechada até a pessoa dizer que quer aquilo. Ao abrir, as
// opções descem; ao fechar, sobem e saem do resumo.
defineProps<{
  title: string
  description: string
  icon: string
  /** Item sem opções dentro: marca com uma caixinha em vez da chave */
  checkbox?: boolean
}>()

const open = defineModel<boolean>({ required: true })
const panelId = useId()
</script>

<template>
  <!-- No estilo dos cards dos planos: fundo com as fitas e os quadradinhos em cinza; aberto, ganha a
       borda vermelha e a barrinha cheia em cima -->
  <div
    class="relative isolate rounded-3xl border bg-surface shadow-xl shadow-black/8 transition duration-300"
    :class="
      open
        ? 'border-red-600 shadow-red-900/10'
        : 'border-neutral-300 hover:border-red-500 hover:shadow-red-900/10'
    "
  >
    <PlanBackdrop />
    <div
      aria-hidden="true"
      class="pointer-events-none absolute -inset-px overflow-hidden rounded-[inherit]"
    >
      <div
        class="h-1.5 origin-left bg-linear-to-r from-[#f2323a] to-[#d20a14] transition-transform duration-500 ease-out motion-reduce:transition-none"
        :class="open ? 'scale-x-100' : 'scale-x-0'"
      ></div>
    </div>
    <button
      type="button"
      class="flex w-full cursor-pointer items-center gap-4 rounded-3xl p-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-red-500/60 sm:p-6"
      :role="checkbox ? 'checkbox' : undefined"
      :aria-checked="checkbox ? open : undefined"
      :aria-expanded="checkbox ? undefined : open"
      :aria-controls="$slots.default ? panelId : undefined"
      @click="open = !open"
    >
      <span class="icon-chip size-12 rounded-2xl"><Icon :icon="icon" class="size-6" /></span>
      <span class="flex min-w-0 flex-col">
        <span class="text-lg font-bold tracking-tight text-neutral-900 sm:text-xl">{{
          title
        }}</span>
        <span class="text-sm text-neutral-500">{{ description }}</span>
      </span>
      <Icon
        v-if="checkbox"
        :icon="open ? 'lucide:square-check' : 'lucide:square'"
        class="ml-auto size-7 shrink-0 transition-colors"
        :class="open ? 'text-red-600' : 'text-neutral-300'"
        aria-hidden="true"
      />
      <!-- Chave liga/desliga -->
      <span
        v-else
        class="relative ml-auto h-7 w-12 shrink-0 rounded-full transition-colors duration-200"
        :class="open ? 'bg-red-600' : 'bg-neutral-300'"
        aria-hidden="true"
      >
        <span
          class="absolute top-1 left-1 size-5 rounded-full bg-white shadow transition-transform duration-200 motion-reduce:transition-none"
          :class="{ 'translate-x-5': open }"
        />
      </span>
    </button>

    <!-- Opções: a altura anima de 0 até o tamanho delas -->
    <div
      v-if="$slots.default"
      :id="panelId"
      class="grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none"
      :class="open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'"
      :inert="!open"
    >
      <div class="overflow-hidden">
        <div class="flex flex-col gap-4 border-t border-neutral-200 p-5 sm:p-6">
          <slot />
        </div>
      </div>
    </div>
  </div>
</template>
