<script lang="ts" setup>
import { Icon } from '@iconify/vue'
import { onMounted, onUnmounted, ref } from 'vue'

// Faixa infinita com o que a Duxnet faz e oferece: os itens andam para a esquerda sem parar.

const items = [
  { icon: 'lucide:zap', label: 'Internet 100% fibra' },
  { icon: 'lucide:map', label: 'Planos urbanos e rurais' },
  { icon: 'lucide:tv', label: 'ITTV' },
  { icon: 'lucide:clapperboard', label: 'Watch + HBO Max' },
  { icon: 'lucide:book-open', label: 'Skeelo' },
  { icon: 'lucide:building-2', label: 'Planos empresariais dedicados' },
  { icon: 'lucide:headset', label: 'Suporte todos os dias' },
  { icon: 'lucide:wifi', label: 'Wi-Fi 6' },
  { icon: 'lucide:smartphone', label: 'Duxmóvel' },
  { icon: 'lucide:party-popper', label: 'Internet para eventos' },
  { icon: 'lucide:fingerprint', label: 'Ponto eletrônico' },
  { icon: 'lucide:phone-call', label: 'Telefonia' },
]

// Pixels por segundo para a esquerda
const SPEED = 45

const root = ref<HTMLElement | null>(null)
const track = ref<HTMLElement | null>(null)
// Itens na ordem da faixa (o `ref` em lista do Vue não garante a ordem, então guarda pelo índice)
const chips = ref<HTMLElement[]>([])
function setChip(el: unknown, index: number) {
  if (el instanceof HTMLElement) chips.value[index] = el
}
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

let offset = 0
let loopWidth = 0
let frame = 0
let lastTimestamp = 0
let visible = true
let resizeObserver: ResizeObserver | null = null
let visibilityObserver: IntersectionObserver | null = null

function measure() {
  const list = chips.value
  if (!list.length) return
  // A faixa tem os itens duas vezes: a volta fecha onde começa a segunda cópia
  loopWidth = list[items.length]!.offsetLeft - list[0]!.offsetLeft
  draw()
}

function draw() {
  if (!track.value) return
  track.value.style.transform = `translateX(${-offset}px)`
}

function tick(timestamp: number) {
  // Limita o salto depois de uma pausa (aba escondida, por exemplo)
  const seconds = Math.min(Math.max(timestamp - lastTimestamp, 0) / 1000, 0.05)
  lastTimestamp = timestamp
  if (loopWidth) offset = (offset + SPEED * seconds) % loopWidth
  draw()
  frame = requestAnimationFrame(tick)
}

// Anda só com a faixa na tela
function updateAnimation() {
  cancelAnimationFrame(frame)
  if (!visible || reduceMotion) return
  lastTimestamp = performance.now()
  frame = requestAnimationFrame(tick)
}

onMounted(() => {
  if (reduceMotion) return
  resizeObserver = new ResizeObserver(measure)
  visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true
    updateAnimation()
  })
  if (root.value) {
    resizeObserver.observe(root.value)
    visibilityObserver.observe(root.value)
  }
  // As fontes mudam a largura dos itens: mede de novo quando elas carregam
  document.fonts?.ready.then(measure)
})

onUnmounted(() => {
  cancelAnimationFrame(frame)
  resizeObserver?.disconnect()
  visibilityObserver?.disconnect()
})
</script>

<template>
  <!-- Para quem prefere menos movimento: os itens parados, quebrando linha -->
  <ul v-if="reduceMotion" class="flex flex-wrap justify-center gap-x-8 gap-y-3 px-5 sm:px-10">
    <li v-for="item in items" :key="item.label" class="marquee-chip">
      <Icon :icon="item.icon" class="size-4 shrink-0 text-red-600" />
      {{ item.label }}
    </li>
  </ul>

  <div
    v-else
    ref="root"
    class="marquee-fade overflow-hidden py-3"
    aria-label="O que a Duxnet oferece"
  >
    <ul ref="track" class="flex w-max gap-10 will-change-transform">
      <!-- Duas cópias seguidas: quando a primeira sai pela esquerda, a segunda está no lugar dela -->
      <li
        v-for="(item, index) in [...items, ...items]"
        :key="index"
        :ref="(el) => setChip(el, index)"
        class="marquee-chip"
        :aria-hidden="index >= items.length ? 'true' : undefined"
      >
        <Icon :icon="item.icon" class="size-4 shrink-0 text-red-600" />
        {{ item.label }}
      </li>
    </ul>
  </div>
</template>

<style scoped>
@reference '../index.css';

.marquee-chip {
  @apply flex shrink-0 items-center gap-2 text-sm font-medium whitespace-nowrap text-neutral-800 sm:text-base;
}

/* As pontas da faixa somem aos poucos, em vez de cortar o item no meio */
.marquee-fade {
  mask-image: linear-gradient(
    to right,
    transparent,
    #000 6rem,
    #000 calc(100% - 6rem),
    transparent
  );
}
</style>
