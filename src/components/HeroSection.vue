<script lang="ts" setup>
import { Icon } from '@iconify/vue'
import AnimatedWaveBackground from '@/components/AnimatedWaveBackground.vue'
import RegionMap from '@/components/RegionMap.vue'
import Button from '@/components/Button.vue'
import type { WaveSpec } from '@/utils/waves'
import { whatsappLink } from '@/utils/whatsapp'

// Rola suavemente até uma seção da página (sem animação para quem prefere menos movimento)
function scrollToSection(id: string) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' })
}

// As 6 fitas do fundo da hero (viewBox 1440 x 900)
const heroWaves: WaveSpec[] = [
  {
    yRight: 380,
    yLeft: 60,
    wobble: [0, 10, -20, 15, -10, 0],
    width: 40,
    twists: 1.3,
    phase: 0.2,
    tone: 'a',
  },
  {
    yRight: 520,
    yLeft: 180,
    wobble: [0, -25, 20, -10, 25, 0],
    width: 28,
    twists: 1.6,
    phase: 1.0,
    tone: 'b',
  },
  {
    yRight: 650,
    yLeft: 300,
    wobble: [0, 20, -15, 25, -20, 0],
    width: 46,
    twists: 1.2,
    phase: 0.6,
    tone: 'c',
  },
  {
    yRight: 760,
    yLeft: 430,
    wobble: [0, -15, 25, -25, 15, 0],
    width: 30,
    twists: 1.5,
    phase: 1.4,
    tone: 'a',
  },
  {
    yRight: 850,
    yLeft: 560,
    wobble: [0, 25, -20, 10, -15, 0],
    width: 50,
    twists: 1.1,
    phase: 0.4,
    tone: 'b',
  },
  {
    yRight: 920,
    yLeft: 700,
    wobble: [0, -10, 15, -20, 10, 0],
    width: 34,
    twists: 1.4,
    phase: 1.8,
    tone: 'c',
  },
]

// Com o mapa embaixo do texto, só o meio das fitas aparece, e o topo ficaria vazio: estas o preenchem
const heroTopWaves: WaveSpec[] = [
  {
    yRight: 150,
    yLeft: -170,
    wobble: [0, 15, -10, 20, -15, 0],
    width: 36,
    twists: 1.4,
    phase: 0.8,
    tone: 'b',
  },
  {
    yRight: 265,
    yLeft: -55,
    wobble: [0, -15, 20, -15, 10, 0],
    width: 44,
    twists: 1.2,
    phase: 0.4,
    tone: 'c',
  },
]

// Conteúdo de exemplo: troque pelos dados reais da Duxnet.
const highlights = [
  { icon: 'lucide:map', value: 'Urbano e rural', label: 'cobertura ampla' },
  { icon: 'lucide:building-2', value: 'Empresas', label: 'planos dedicados' },
  { icon: 'lucide:headset', value: 'Todos os dias', label: 'inclusive domingos e feriados' },
]
</script>

<template>
  <section
    id="hero-section"
    class="hero-bg relative isolate flex min-h-dvh w-full items-center overflow-hidden px-5 pt-24 pb-12 sm:px-10 xl:px-[10vw] sm:pt-28 sm:pb-16"
  >
    <!-- Fundo: fitas cinza suaves, como seda, ondulando devagar -->
    <AnimatedWaveBackground :waves="heroWaves" :stacked-waves="heroTopWaves" />

    <div
      class="mx-auto grid w-full max-w-6xl items-center 2xl:max-w-[1600px] gap-12 tablet:grid-cols-[1fr_1.2fr] tablet:gap-6 md:gap-8 lg:gap-14"
    >
      <!-- Texto -->
      <div class="flex min-w-0 flex-col items-start gap-6 sm:gap-7">
        <h1
          class="text-[2.5rem] leading-[1.05] font-bold tracking-tight text-neutral-900 sm:text-6xl tablet:text-[2.5rem] lg:text-6xl 2xl:max-w-2xl 2xl:text-7xl"
        >
          Internet ultra rápida pra quem
          <span class="text-red-600">não pode parar.</span>
        </h1>

        <div
          class="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap tablet:gap-2 md:gap-3"
        >
          <Button
            variant="red"
            class="justify-center px-6 py-3 font-medium tablet:px-3 tablet:py-2.5 md:px-4 tablet:text-sm lg:px-6 lg:py-3 lg:text-base"
            @click="scrollToSection('planos')"
          >
            Ver planos
            <Icon icon="lucide:arrow-right" class="size-4" />
          </Button>
          <Button
            :href="
              whatsappLink('Olá! Gostaria de consultar a cobertura da Duxnet no meu endereço.')
            "
            external
            variant="light"
            class="justify-center px-6 py-3 tablet:px-3 tablet:py-2.5 md:px-4 tablet:text-sm lg:px-6 lg:py-3 lg:text-base"
          >
            <Icon icon="lucide:map-pin" class="size-4" />
            Consultar cobertura
          </Button>
        </div>

        <ul
          class="mt-2 grid w-full max-w-lg 2xl:max-w-2xl grid-cols-3 gap-3 border-t border-neutral-200 pt-6 sm:gap-4"
        >
          <li v-for="item in highlights" :key="item.label" class="flex min-w-0 flex-col gap-1">
            <Icon :icon="item.icon" class="size-5 text-red-600" />
            <span
              class="text-sm leading-tight font-semibold text-neutral-900 sm:text-lg tablet:text-sm lg:text-lg"
              >{{ item.value }}</span
            >
            <span class="text-xs text-neutral-500 sm:text-sm tablet:text-xs lg:text-sm">{{
              item.label
            }}</span>
          </li>
        </ul>
      </div>

      <!-- A região da Duxnet: mapa inclinado com as áreas atendidas pulsando -->
      <!-- A partir do tablet, o mapa passa um pouco da coluna para a direita (as bordas dele somem, e a
           hero corta o que sair da tela), para ficar grande e se destacar -->
      <RegionMap
        class="mx-auto w-full max-w-xl tablet:mx-0 tablet:w-[118%] tablet:max-w-none 2xl:w-[125%]"
      />
    </div>
  </section>
</template>
