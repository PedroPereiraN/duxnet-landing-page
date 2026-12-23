<script lang="ts" setup>
import { Icon } from '@iconify/vue'
import Button from '@/components/Button.vue'
import ThemeToggle from '@/components/ThemeToggle.vue'
import HeaderDropdown, { type HeaderDropdownOption } from '@/components/HeaderDropdown.vue'
import { openComboInternet } from '@/utils/combo'
import { plansTab } from '@/utils/plansTab'
import SiteLogo from '@/components/SiteLogo.vue'
import { whatsappLink } from '@/utils/whatsapp'
import { onMounted, onUnmounted, ref, watch } from 'vue'

defineProps<{
  clientAreaUrl: string
}>()

// Links com opções. `tab` é a aba da seção dos planos que a opção abre, e o hash é a parte dela
// até onde a página rola.
const navGroups: { label: string; options: HeaderDropdownOption[] }[] = [
  {
    label: 'Planos para você',
    options: [
      {
        label: 'Planos área urbana',
        icon: 'lucide:building',
        to: { path: '/', hash: '#planos-cidade' },
        tab: 'urbana',
      },
      {
        label: 'Planos área rural',
        icon: 'lucide:tractor',
        to: { path: '/', hash: '#planos-rural' },
        tab: 'rural',
      },
      {
        label: 'Duxmóvel',
        icon: 'lucide:smartphone',
        to: { path: '/', hash: '#duxmovel' },
        tab: 'chip',
      },
      {
        label: 'Crie seu combo',
        icon: 'lucide:blocks',
        to: { path: '/', hash: '#crie-seu-combo' },
        combo: 'cidade',
      },
    ],
  },
  {
    label: 'Para sua empresa',
    options: [
      {
        label: 'Planos fibra',
        icon: 'lucide:wifi',
        to: { path: '/', hash: '#planos-empresariais' },
        tab: 'empresas',
      },
      {
        label: 'Ponto eletrônico',
        icon: 'lucide:fingerprint',
        to: { path: '/', hash: '#ponto-eletronico' },
        tab: 'empresas',
      },
      {
        label: 'Telefonia',
        icon: 'lucide:phone-call',
        to: { path: '/', hash: '#telefonia' },
        tab: 'empresas',
      },
      {
        label: 'Crie seu combo',
        icon: 'lucide:blocks',
        to: { path: '/', hash: '#crie-seu-combo' },
        combo: 'empresa',
      },
    ],
  },
]

const navLinks = [{ label: 'Perguntas frequentes', to: { path: '/perguntas-frequentes' } }]

// Fica true assim que a página rola um pouco, para dar cor ao header
const scrolled = ref(false)
// Menu do celular aberto/fechado
const menuOpen = ref(false)
// Grupo de opções aberto no menu do celular
const openGroup = ref<string | null>(null)

function chooseMobileOption(option: HeaderDropdownOption) {
  if (option.tab) plansTab.value = option.tab
  if (option.combo) openComboInternet(option.combo)
  menuOpen.value = false
}

function onScroll() {
  scrolled.value = window.scrollY > 10
}

// Com o menu aberto (tela cheia), a página atrás não rola
watch(menuOpen, (open) => {
  document.documentElement.style.overflow = open ? 'hidden' : ''
  if (!open) openGroup.value = null
})

// Fecha o menu do celular se a tela crescer até o tamanho do desktop (`--breakpoint-desktop`, no
// index.css)
const desktop = window.matchMedia('(width >= 68rem)')
function onBreakpoint(event: MediaQueryListEvent) {
  if (event.matches) menuOpen.value = false
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  desktop.addEventListener('change', onBreakpoint)
})

onUnmounted(() => {
  document.documentElement.style.overflow = ''
  window.removeEventListener('scroll', onScroll)
  desktop.removeEventListener('change', onBreakpoint)
})
</script>

<template>
  <header
    class="fixed inset-x-0 top-0 z-50 border-b border-neutral-200/70 text-neutral-700 transition-colors duration-300"
    :class="
      menuOpen ? 'bg-page' : scrolled ? 'bg-page/95 shadow-sm backdrop-blur-md' : 'bg-transparent'
    "
  >
    <div
      class="flex items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-10 lg:py-4 desktop:gap-3 desktop:px-4 xl:gap-4 xl:px-8 min-[90rem]:px-10"
    >
      <RouterLink to="/#hero-section" class="shrink-0" @click="menuOpen = false">
        <SiteLogo class="h-9 lg:h-10 desktop:h-8 xl:h-10" />
      </RouterLink>

      <!-- Desktop: links e botões na mesma linha -->
      <nav
        class="hidden gap-2.5 text-[0.8125rem] whitespace-nowrap desktop:flex xl:gap-4 xl:text-sm min-[90rem]:gap-5 2xl:gap-6 2xl:text-base"
      >
        <HeaderDropdown
          v-for="group in navGroups"
          :key="group.label"
          :label="group.label"
          :options="group.options"
        />

        <RouterLink
          v-for="link in navLinks"
          :key="link.label"
          :to="link.to"
          class="transition-colors hover:text-red-600"
        >
          {{ link.label }}
        </RouterLink>
      </nav>

      <div
        class="hidden items-center gap-2 text-[0.8125rem] whitespace-nowrap desktop:flex xl:text-sm min-[90rem]:gap-3 2xl:gap-4 2xl:text-base"
      >
        <ThemeToggle />
        <Button :href="clientAreaUrl" external variant="light" class="max-xl:px-3"
          ><Icon icon="lucide:user" class="hidden size-4 xl:block" />Área do cliente</Button
        >
        <Button
          :href="whatsappLink('Olá! Vim pelo site da Duxnet e gostaria de falar com vocês.')"
          external
          variant="red"
          class="font-medium max-xl:px-3"
          ><Icon icon="lucide:message-circle" class="hidden size-4 xl:block" />Fale conosco</Button
        >
      </div>

      <!-- Celular/tablet: tema e botão que abre o menu -->
      <div class="flex gap-2 desktop:hidden">
        <ThemeToggle />
        <button
          type="button"
          class="flex size-10 cursor-pointer items-center justify-center rounded-full border border-neutral-300 bg-page"
          :aria-expanded="menuOpen"
          aria-controls="mobile-menu"
          :aria-label="menuOpen ? 'Fechar menu' : 'Abrir menu'"
          @click="menuOpen = !menuOpen"
        >
          <Icon :icon="menuOpen ? 'lucide:x' : 'lucide:menu'" class="size-5" />
        </button>
      </div>
    </div>

    <!-- Menu do celular: ocupa a tela toda abaixo da barra do header (que tem 4rem) -->
    <div
      v-show="menuOpen"
      id="mobile-menu"
      class="flex h-[calc(100dvh-4rem)] flex-col gap-2 overflow-y-auto border-t bg-page border-neutral-200/70 px-4 pt-6 pb-8 sm:px-6 desktop:hidden"
    >
      <template v-for="(group, index) in navGroups" :key="group.label">
        <button
          type="button"
          class="flex cursor-pointer items-center justify-between rounded-2xl px-3 py-4 text-xl font-semibold text-neutral-900 transition-colors hover:bg-page-hover hover:text-red-600"
          :aria-expanded="openGroup === group.label"
          :aria-controls="`mobile-group-${index}`"
          @click="openGroup = openGroup === group.label ? null : group.label"
        >
          {{ group.label }}
          <Icon
            icon="lucide:chevron-down"
            class="size-5 text-red-600 transition-transform duration-200 motion-reduce:transition-none"
            :class="{ 'rotate-180': openGroup === group.label }"
          />
        </button>
        <div
          v-show="openGroup === group.label"
          :id="`mobile-group-${index}`"
          class="flex flex-col gap-1 pl-3"
        >
          <RouterLink
            v-for="option in group.options"
            :key="option.label"
            :to="option.to"
            class="flex items-center gap-3 rounded-2xl px-3 py-3 text-lg font-medium text-neutral-700 transition-colors hover:bg-page-hover hover:text-red-600"
            @click="chooseMobileOption(option)"
          >
            <Icon :icon="option.icon" class="size-5 text-red-600" />
            {{ option.label }}
          </RouterLink>
        </div>
      </template>
      <RouterLink
        v-for="link in navLinks"
        :key="link.label"
        :to="link.to"
        class="flex items-center justify-between rounded-2xl px-3 py-4 text-xl font-semibold text-neutral-900 transition-colors hover:bg-page-hover hover:text-red-600"
        @click="menuOpen = false"
      >
        {{ link.label }}
        <Icon icon="lucide:chevron-right" class="size-5 text-red-600" />
      </RouterLink>
      <div class="mt-auto flex flex-col gap-3 sm:flex-row">
        <Button :href="clientAreaUrl" external variant="light" class="w-full justify-center py-3"
          ><Icon icon="lucide:user" class="size-4" />Área do cliente</Button
        >
        <Button
          :href="whatsappLink('Olá! Vim pelo site da Duxnet e gostaria de falar com vocês.')"
          external
          variant="red"
          class="w-full justify-center py-3 font-medium"
          ><Icon icon="lucide:message-circle" class="size-4" />Fale conosco</Button
        >
      </div>
    </div>
  </header>
</template>
