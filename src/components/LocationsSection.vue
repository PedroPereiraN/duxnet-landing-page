<script lang="ts" setup>
import { Icon } from '@iconify/vue'
import { whatsappLink } from '@/utils/whatsapp'
import { vReveal } from '@/utils/reveal'
import StreetMapBackground from '@/components/StreetMapBackground.vue'

interface Store {
  city: string
  state: string
  address: string
  cep: string
}

const stores: Store[] = [
  {
    city: 'Cacoal',
    state: 'RO',
    address: 'Av. Belo Horizonte, 3781, Novo Cacoal',
    cep: '76962-247',
  },
  {
    city: 'Ministro Andreazza',
    state: 'RO',
    address: 'Av. Pau Brasil, 5707, Centro',
    cep: '76919-000',
  },
  {
    city: 'Boa Vista do Pacarana',
    state: 'RO',
    address: 'Av. Muiraquitã, 2234, Centro',
    cep: '76974-000',
  },
  { city: 'Rondolândia', state: 'MT', address: 'Av. André Maggi, 338, Centro', cep: '78338-000' },
]

// Abre o endereço da loja no Google Maps
function mapsLink(store: Store) {
  const query = `${store.address}, ${store.city} - ${store.state}, ${store.cep}`
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
}
</script>

<template>
  <section
    id="onde-atuamos"
    class="scroll-mt-16 border-t border-neutral-200 bg-page-alt px-5 py-14 sm:px-10 sm:py-16"
  >
    <div class="mx-auto flex max-w-6xl flex-col gap-8">
      <div v-reveal class="flex flex-col items-center gap-2 text-center">
        <span class="text-sm font-semibold tracking-wider text-red-600 uppercase"
          >Onde atuamos</span
        >
        <h2 class="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
          Perto de você, <span class="text-red-600">com loja física</span>
        </h2>
      </div>

      <!-- Lojas físicas -->
      <ul class="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <li
          v-for="(store, index) in stores"
          :key="store.city"
          v-reveal="index * 90"
          class="relative isolate flex flex-col gap-2 overflow-hidden rounded-2xl border border-neutral-200 bg-surface p-4 sm:gap-3 sm:p-5"
        >
          <!-- Fundo do cartão: um pedaço de mapa de rua, cada loja com um pedaço diferente -->
          <StreetMapBackground :variant="index" />
          <span class="flex items-start gap-2 text-sm font-semibold text-neutral-900 sm:text-base">
            <Icon icon="lucide:map-pin" class="mt-0.5 size-4 shrink-0 text-red-600" />
            {{ store.city }} – {{ store.state }}
          </span>
          <address class="text-xs leading-relaxed text-neutral-600 not-italic sm:text-sm">
            {{ store.address }}<br />
            CEP: {{ store.cep }}
          </address>
          <a
            :href="mapsLink(store)"
            target="_blank"
            rel="noopener noreferrer"
            class="mt-auto inline-flex w-fit items-center gap-1 text-sm font-medium text-red-600 transition-colors hover:text-red-700 dark:hover:text-red-500"
          >
            Ver no mapa
            <Icon icon="lucide:arrow-up-right" class="size-4" />
          </a>
        </li>
      </ul>

      <!-- Atendimento sem loja física -->
      <div class="flex justify-center">
        <div
          v-reveal
          class="relative isolate flex w-full max-w-xl items-start gap-4 overflow-hidden rounded-2xl border border-dashed border-neutral-300 p-5"
        >
          <!-- Fundo: um pedaço de mapa de rua, bem mais apagado que o dos cartões das lojas -->
          <StreetMapBackground :variant="4" subtle />
          <span class="icon-chip size-10 rounded-xl">
            <Icon icon="lucide:map-pinned" class="size-5" />
          </span>
          <div>
            <h3 class="font-semibold text-neutral-900">Nova Esperança – RO</h3>
            <p class="text-sm text-neutral-600">
              Sem loja física, também atendemos normalmente em Nova Esperança, Rondônia.
              <a
                :href="
                  whatsappLink(
                    'Olá! Moro em Nova Esperança (RO) e gostaria de saber sobre a internet da Duxnet.',
                  )
                "
                target="_blank"
                rel="noopener noreferrer"
                class="font-medium text-red-600 underline-offset-2 hover:underline"
                >Fale com a gente pelo WhatsApp!</a
              >
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
