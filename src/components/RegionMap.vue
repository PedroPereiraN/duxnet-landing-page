<script lang="ts" setup>
import { computed, ref } from 'vue'
import {
  INSET_HEIGHT,
  INSET_WIDTH,
  insetDistricts,
  insetMunicipalities,
  insetSeats,
} from '@/data/regionMap'

// Mapa da região da Duxnet, deitado na diagonal como uma maquete. Cada área atendida (os municípios
// de Cacoal, Ministro Andreazza e Rondolândia e o distrito de Boa Vista do Pacarana) pulsa em
// vermelho: um círculo que nasce na sede (a zona urbana) e vai crescendo, deixando pintado o que já
// cobriu, até tomar a área inteira; aí some e começa de novo. Ao passar o mouse (ou tocar) numa
// área atendida, ela sobe, ganha parede e sombra em volta, e o nome dela aparece.

// Inclinação: gira o mapa e achata na vertical (uma projeção sem perspectiva, então tudo continua
// sendo SVG comum: círculos viram elipses e o pulso acompanha o chão)
const TURN = (-20 * Math.PI) / 180
const FLATTEN = Math.cos((52 * Math.PI) / 180)

// Recorte redondo do mapa (no chão), em unidades do mapa: justo em volta das áreas atendidas, para
// não gastar tela com município vizinho que só vai aparecer apagado
const WINDOW = { x: 162, y: 116, r: 110 }

// Quanto o município sobe ao ganhar foco, e em quantas fatias a parede é desenhada
const LIFT = 12
const WALL_STEPS = 8

const PAD = 4
const VIEW_WIDTH = WINDOW.r * 2 + PAD * 2
const VIEW_HEIGHT = WINDOW.r * 2 * FLATTEN + LIFT + PAD * 2

const [a, b, c, d] = [
  Math.cos(TURN),
  FLATTEN * Math.sin(TURN),
  -Math.sin(TURN),
  FLATTEN * Math.cos(TURN),
]
// Centro do recorte vai para o meio do desenho (com espaço em cima para o município subir)
const e = VIEW_WIDTH / 2 - (a * WINDOW.x + c * WINDOW.y)
const f = PAD + LIFT + WINDOW.r * FLATTEN - (b * WINDOW.x + d * WINDOW.y)
const matrix = `matrix(${[a, b, c, d, e, f].map((n) => n.toFixed(4)).join(' ')})`
// Degradê das bordas: uma elipse do tamanho do recorte já inclinado, para o mapa ir sumindo aos
// poucos em todos os lados (inclusive no topo, em Rondolândia) antes de chegar na borda do recorte
const fadeMask = (() => {
  const rx = (WINDOW.r / VIEW_WIDTH) * 100
  const ry = ((WINDOW.r * FLATTEN) / VIEW_HEIGHT) * 100
  const cy = ((PAD + LIFT + WINDOW.r * FLATTEN) / VIEW_HEIGHT) * 100
  const gradient = `radial-gradient(ellipse ${rx.toFixed(1)}% ${ry.toFixed(1)}% at 50% ${cy.toFixed(1)}%, #000 58%, transparent 100%)`
  return { maskImage: gradient, WebkitMaskImage: gradient }
})()

const project = (x: number, y: number) => ({ x: a * x + c * y + e, y: b * x + d * y + f })

const plainMunicipalities = insetMunicipalities.filter((municipality) => !municipality.served)
// Pulso: tempo para cobrir a área, tempo para sumir e de quanto em quanto tempo ele se repete
const GROW_SECONDS = 2
const FADE_SECONDS = 0.6
// Cada área tem um intervalo diferente (de 6 a 10 s), para não pulsarem juntas
const PERIODS = [6.5, 8.5, 10, 7.5]
// Já começa pulsando, mas cada área um pouco depois da anterior
const START_GAP_SECONDS = 0.8

const served = [
  ...insetMunicipalities.filter((municipality) => municipality.served),
  ...insetDistricts,
].map((municipality, index) => {
  const seat = insetSeats[municipality.name]!
  // O pulso leva uns 2 s para cobrir a área e se repete de 6 a 10 em 10 s, conforme a área
  const period = PERIODS[index % PERIODS.length]!
  // Distrito: recortado pelo município dele, para não passar da divisa
  const parent = 'parent' in municipality ? municipality.parent : undefined
  const parentD = insetMunicipalities.find((item) => item.name === parent)?.d
  return {
    ...municipality,
    seat,
    clipId: `inset-clip-${index}`,
    seatPoint: project(seat.x, seat.y),
    // Cada estrela brilha num tempo diferente
    twinkle: `${(-index * 0.7).toFixed(1)}s`,
    label: municipality.name,
    parentD,
    parentClip: parentD ? `url(#inset-parent-${index})` : undefined,
    parentClipId: `inset-parent-${index}`,
    period: `${period}s`,
    begin: `${(index * START_GAP_SECONDS).toFixed(1)}s`,
    // Frações do ciclo: fim do crescimento e fim do sumiço
    keyTimes: {
      r: `0;${(GROW_SECONDS / period).toFixed(4)};1`,
      opacity: `0;${(GROW_SECONDS / period).toFixed(4)};${((GROW_SECONDS + FADE_SECONDS) / period).toFixed(4)};1`,
    },
    // Cada área começa num tempo diferente, para não pulsarem todas juntas
  }
})

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Município em foco: o que está com o mouse em cima, ou o último tocado
const focused = ref<string | null>(null)
// Quem está em foco é desenhado por último, para subir por cima dos vizinhos
const servedInOrder = computed(() =>
  [...served].sort((x, y) => Number(x.name === focused.value) - Number(y.name === focused.value)),
)
// Nome de cada área, sempre à mostra em cima da sede; o da área em foco sobe junto com ela
const labels = computed(() =>
  served.map((municipality) => {
    const point = project(municipality.seat.x, municipality.seat.y)
    const isFocused = municipality.name === focused.value
    return {
      text: municipality.label,
      focused: isFocused,
      left: `${(point.x / VIEW_WIDTH) * 100}%`,
      top: `${((point.y - (isFocused ? LIFT : 0)) / VIEW_HEIGHT) * 100}%`,
    }
  }),
)

function onEnter(event: PointerEvent, name: string) {
  if (event.pointerType === 'mouse') focused.value = name
}
function onLeave(event: PointerEvent, name: string) {
  if (event.pointerType === 'mouse' && focused.value === name) focused.value = null
}
// No toque: tocar foca, tocar de novo (ou fora) tira o foco
function onTap(event: PointerEvent, name: string) {
  if (event.pointerType === 'mouse') return
  focused.value = focused.value === name ? null : name
}
function onTapOutside(event: PointerEvent) {
  if (event.pointerType !== 'mouse') focused.value = null
}
</script>

<template>
  <div
    role="img"
    aria-label="Mapa da região de Cacoal, em Rondônia, e Rondolândia, em Mato Grosso, com as áreas onde a Duxnet atua pulsando: Cacoal, Ministro Andreazza, Rondolândia e Boa Vista do Pacarana"
    class="inset-map relative"
    @pointerup="onTapOutside"
  >
    <svg
      :viewBox="`0 0 ${VIEW_WIDTH.toFixed(1)} ${VIEW_HEIGHT.toFixed(1)}`"
      class="block h-auto w-full"
      :style="fadeMask"
      aria-hidden="true"
    >
      <defs>
        <clipPath id="inset-window">
          <circle :cx="WINDOW.x" :cy="WINDOW.y" :r="WINDOW.r" />
        </clipPath>
        <!-- Cada município atendido recorta o próprio pulso -->
        <clipPath v-for="municipality in served" :id="municipality.clipId" :key="municipality.name">
          <path :d="municipality.d" />
        </clipPath>
        <template v-for="municipality in served" :key="`parent-${municipality.name}`">
          <clipPath v-if="municipality.parentD" :id="municipality.parentClipId">
            <path :d="municipality.parentD" />
          </clipPath>
        </template>
        <!-- Pulso: mais fraco no meio e mais forte na frente da onda -->
        <radialGradient id="inset-pulse">
          <stop offset="0" stop-color="#dc2626" stop-opacity="0.15" />
          <stop offset="0.75" stop-color="#dc2626" stop-opacity="0.55" />
          <stop offset="1" stop-color="#dc2626" stop-opacity="0.9" />
        </radialGradient>
        <pattern id="inset-dots" width="7" height="7" patternUnits="userSpaceOnUse">
          <circle cx="3.5" cy="3.5" r="0.55" class="inset-dot" />
        </pattern>
        <filter id="inset-blur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>

      <!-- Chão: trama de pontinhos e os municípios sem clientes -->
      <g :transform="matrix" clip-path="url(#inset-window)">
        <rect :width="INSET_WIDTH" :height="INSET_HEIGHT" fill="url(#inset-dots)" />
        <path
          v-for="municipality in plainMunicipalities"
          :key="municipality.name"
          :d="municipality.d"
          class="inset-municipality"
          :class="{ 'inset-mt': municipality.state === 'MT' }"
        />
        <text x="50" y="120" class="inset-state">RO</text>
        <text x="175" y="30" class="inset-state">MT</text>
      </g>

      <!-- Municípios atendidos: sombra, parede e topo, que sobe com o foco -->
      <g
        v-for="municipality in servedInOrder"
        :key="municipality.name"
        class="inset-piece"
        :class="{ 'is-focused': focused === municipality.name }"
        @pointerenter="onEnter($event, municipality.name)"
        @pointerleave="onLeave($event, municipality.name)"
        @pointerup.stop="onTap($event, municipality.name)"
      >
        <g class="inset-shadow">
          <g :transform="matrix" clip-path="url(#inset-window)">
            <g :clip-path="municipality.parentClip">
              <path :d="municipality.d" filter="url(#inset-blur)" />
            </g>
          </g>
        </g>

        <g
          v-for="step in WALL_STEPS"
          :key="step"
          class="inset-wall"
          :style="{ '--step': step / WALL_STEPS }"
        >
          <g :transform="matrix" clip-path="url(#inset-window)">
            <g :clip-path="municipality.parentClip">
              <path :d="municipality.d" />
            </g>
          </g>
        </g>

        <g class="inset-top">
          <g :transform="matrix" clip-path="url(#inset-window)">
            <g :clip-path="municipality.parentClip">
              <path
                :d="municipality.d"
                class="inset-municipality inset-served"
                :class="{ 'inset-mt': municipality.state === 'MT' }"
              />
              <!-- Pulso: um círculo que cresce a partir da sede, recortado pela própria área -->
              <g :clip-path="`url(#${municipality.clipId})`">
                <circle
                  :cx="municipality.seat.x"
                  :cy="municipality.seat.y"
                  :r="reduceMotion ? municipality.seat.reach * 0.5 : 0"
                  class="inset-wave"
                >
                  <template v-if="!reduceMotion">
                    <!-- Cresce até cobrir tudo em uns 2 s (desacelerando no fim), some e espera o próximo -->
                    <animate
                      attributeName="r"
                      :values="`0;${municipality.seat.reach};${municipality.seat.reach}`"
                      :keyTimes="municipality.keyTimes.r"
                      calcMode="spline"
                      keySplines="0.3 0 0.5 1;0 0 1 1"
                      :dur="municipality.period"
                      :begin="municipality.begin"
                      repeatCount="indefinite"
                    />
                    <animate
                      attributeName="opacity"
                      values="0.85;0.85;0;0"
                      :keyTimes="municipality.keyTimes.opacity"
                      :dur="municipality.period"
                      :begin="municipality.begin"
                      repeatCount="indefinite"
                    />
                  </template>
                </circle>
              </g>
            </g>
          </g>
        </g>
      </g>
    </svg>

    <!-- Pontos das sedes por cima, fora do degradê das bordas: todos brilham igual, mesmo os que
         ficam perto da borda (Rondolândia e Pacarana). Sobem junto com a área em foco -->
    <svg
      :viewBox="`0 0 ${VIEW_WIDTH.toFixed(1)} ${VIEW_HEIGHT.toFixed(1)}`"
      class="pointer-events-none absolute inset-0 size-full overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <!-- Ponto da sede: mais claro no meio, como uma luz acesa -->
        <radialGradient id="inset-star">
          <stop offset="0" stop-color="#ff8a8a" />
          <stop offset="0.45" stop-color="#ff3b3b" />
          <stop offset="1" stop-color="#dc2626" />
        </radialGradient>
        <filter id="inset-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
      </defs>
      <g
        v-for="municipality in served"
        :key="municipality.name"
        :transform="`translate(${municipality.seatPoint.x.toFixed(1)} ${municipality.seatPoint.y.toFixed(1)})`"
      >
        <g
          class="inset-star"
          :class="{ 'is-focused': focused === municipality.name }"
          :style="{ '--twinkle-delay': municipality.twinkle }"
        >
          <circle r="5.5" class="inset-star-glow" filter="url(#inset-glow)" />
          <circle r="3" fill="url(#inset-star)" />
        </g>
      </g>
    </svg>

    <!-- Nome das áreas atendidas, em cima da sede -->
    <span
      v-for="item in labels"
      :key="item.text"
      class="inset-label pointer-events-none absolute -translate-x-1/2 -translate-y-[150%] rounded-full border bg-surface px-2 py-1 text-[0.625rem] leading-none font-semibold whitespace-nowrap text-neutral-900 sm:text-xs"
      :class="item.focused ? 'border-neutral-300 shadow-md' : 'border-neutral-200 shadow-sm'"
      :style="{ left: item.left, top: item.top }"
      >{{ item.text }}</span
    >
  </div>
</template>

<style scoped>
/* Cinzas do mapa: no modo claro mais escuros, para a trama e as divisas aparecerem sobre o fundo
   claro; no escuro, os cinzas do tema (que já se invertem) */
.inset-map {
  --map-dot: #b4b4bc;
  --map-line: #a1a1aa;
  --map-line-strong: #71717a;
  --map-border: #52525b;
}
.inset-map:where(.dark *) {
  --map-dot: var(--color-neutral-300);
  --map-line: var(--color-neutral-300);
  --map-line-strong: var(--color-neutral-500);
  --map-border: var(--color-neutral-500);
}

.inset-dot {
  fill: var(--map-dot);
}
.inset-municipality {
  fill: none;
  stroke: var(--map-line);
  stroke-width: 0.6;
  stroke-linejoin: round;
}
.inset-served {
  fill: var(--color-surface);
  stroke: var(--map-line-strong);
}
/* Mato Grosso com a divisa mais forte */
.inset-mt {
  stroke: var(--map-border);
  stroke-width: 1;
  stroke-dasharray: 3 2;
}
.inset-state {
  fill: var(--map-border);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.15em;
}

/* Ponto da sede: sobe junto com a área em foco, e o brilho em volta "respira" devagar */
.inset-star {
  transition: transform 0.35s cubic-bezier(0.34, 1.4, 0.64, 1);
}
.inset-star.is-focused {
  transform: translateY(-12px);
}
.inset-star-glow {
  fill: var(--color-red-600);
  opacity: 0.55;
  transform-box: fill-box;
  transform-origin: center;
  animation: inset-star-glow 2.4s ease-in-out infinite var(--twinkle-delay);
}
@keyframes inset-star-glow {
  50% {
    opacity: 0.9;
    transform: scale(1.25);
  }
}

/* O nome sobe junto com a área em foco */
.inset-label {
  transition:
    top 0.35s cubic-bezier(0.34, 1.4, 0.64, 1),
    box-shadow 0.2s ease;
}
.inset-wave {
  fill: url(#inset-pulse);
}

/* Peça que sobe: `--lift` anima de 0 a LIFT, e a parede, o topo e a sombra seguem ele */
@media (prefers-reduced-motion: reduce) {
  .inset-star-glow {
    animation: none;
  }
}

@property --lift {
  syntax: '<number>';
  inherits: true;
  initial-value: 0;
}
.inset-piece {
  --lift: 0;
  cursor: pointer;
  transition: --lift 0.35s cubic-bezier(0.34, 1.4, 0.64, 1);
}
.inset-piece.is-focused {
  --lift: 12;
}
.inset-top {
  transform: translateY(calc(var(--lift) * -1px));
}
.inset-wall {
  transform: translateY(calc(var(--lift) * var(--step) * -1px));
}
.inset-wall path {
  fill: var(--color-neutral-300);
}
.inset-shadow {
  opacity: calc(var(--lift) / 12 * 0.45);
}
.inset-shadow path {
  fill: #000;
}
</style>
