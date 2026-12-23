<script lang="ts" setup>
import { useId } from 'vue'

// Fundo de cartão com cara de mapa de rua (como um pedaço de cidade no Google Maps, em cinza):
// rio, rodovia com placa, duas avenidas e dois bairros com quarteirões em ângulos diferentes. Tudo é
// desenhado com "asfalto" claro e uma borda (o contorno da via), como nos mapas de verdade.

const props = defineProps<{
  /** Qual pedaço da cidade mostrar (cada cartão um diferente) */
  variant?: number
  /** Bem mais apagado, para cartões em que o mapa é só um detalhe */
  subtle?: boolean
}>()

const WIDTH = 1600
const HEIGHT = 900

// Pedaços da cidade que aparecem no cartão (x, y do canto), todos com o mesmo tamanho: o bastante
// para as ruas ficarem na escala de um mapa de bairro
const CROP = { width: 560, height: 380 }
const CROPS = [
  { x: 120, y: 420 },
  { x: 900, y: 360 },
  { x: 380, y: 120 },
  { x: 1020, y: 470 },
  { x: 560, y: 560 },
]
const crop = CROPS[(props.variant ?? 0) % CROPS.length]!
const viewBox = `${crop.x} ${crop.y} ${CROP.width} ${CROP.height}`

// Ids únicos por cartão, para os recortes dos bairros não se misturarem entre eles
const id = useId()
const westClip = `street-west-${id}`
const eastClip = `street-east-${id}`

/** Linhas retas de um bairro: ruas a cada `spacing` px, nas duas direções */
function grid(spacingX: number, spacingY: number) {
  const lines: string[] = []
  for (let x = -400; x <= WIDTH + 400; x += spacingX) lines.push(`M${x} -400V${HEIGHT + 400}`)
  for (let y = -400; y <= HEIGHT + 400; y += spacingY) lines.push(`M-400 ${y}H${WIDTH + 400}`)
  return lines.join('')
}

// Bairro do oeste (abaixo do rio, à esquerda da avenida da direita) e bairro do leste
const westGrid = grid(128, 104)
const eastGrid = grid(116, 92)
const westArea = 'M-50 150C300 205 500 85 800 165S1080 120 1135 112L1180 950H-50Z'
const eastArea = 'M1135 112C1300 100 1450 150 1650 185V950H1180Z'

// Vias principais
const highway = 'M-60 720C380 630 880 790 1660 530'
const avenues = ['M300 -60C360 300 270 600 420 960', 'M1120 -60C1150 300 1140 650 1190 960']
const river = 'M-60 115C300 175 500 55 800 135S1300 75 1660 155'

// Placa da rodovia, em cima dela
const shields = [{ x: 520, y: 688, label: '364' }]
</script>

<template>
  <svg
    :viewBox="viewBox"
    preserveAspectRatio="xMidYMid slice"
    class="street-map pointer-events-none absolute inset-0 -z-10 size-full"
    :class="{ 'opacity-60 dark:opacity-40': subtle }"
    aria-hidden="true"
  >
    <defs>
      <clipPath :id="westClip">
        <path :d="westArea" />
      </clipPath>
      <clipPath :id="eastClip">
        <path :d="eastArea" />
      </clipPath>
    </defs>

    <!-- Chão do mapa -->
    <rect :x="crop.x" :y="crop.y" :width="CROP.width" :height="CROP.height" class="street-land" />

    <!-- Rio -->
    <path :d="river" class="street-water" />

    <!-- Ruas dos bairros: contorno embaixo, asfalto por cima -->
    <g :clip-path="`url(#${westClip})`">
      <g transform="rotate(-6 600 450)">
        <path :d="westGrid" class="street-casing" stroke-width="5" />
        <path :d="westGrid" class="street-road" stroke-width="3.5" />
      </g>
    </g>
    <g :clip-path="`url(#${eastClip})`">
      <g transform="rotate(14 1350 450)">
        <path :d="eastGrid" class="street-casing" stroke-width="5" />
        <path :d="eastGrid" class="street-road" stroke-width="3.5" />
      </g>
    </g>

    <!-- Avenidas -->
    <path
      v-for="avenue in avenues"
      :key="`casing-${avenue}`"
      :d="avenue"
      class="street-casing"
      stroke-width="13"
    />
    <path
      v-for="avenue in avenues"
      :key="avenue"
      :d="avenue"
      class="street-road"
      stroke-width="10"
    />

    <!-- Rodovia: mais larga, com a faixa do meio tracejada e a placa -->
    <path :d="highway" class="street-highway-casing" stroke-width="22" />
    <path :d="highway" class="street-highway" stroke-width="17" />
    <path :d="highway" class="street-lane" stroke-width="1.5" stroke-dasharray="14 12" />
    <g
      v-for="(shield, index) in shields"
      :key="index"
      :transform="`translate(${shield.x} ${shield.y})`"
    >
      <rect x="-22" y="-13" width="44" height="26" rx="6" class="street-shield" />
      <text y="5" text-anchor="middle" class="street-shield-text">{{ shield.label }}</text>
    </g>
  </svg>
</template>

<style scoped>
/* Cores do mapa: no claro, um pouco mais de contraste entre chão, rua e contorno, para o desenho
   aparecer sobre o cartão branco */
.street-map {
  --street-road: #ffffff;
  --street-casing: #c9c9d0;
  --street-highway: #ffffff;
  --street-highway-casing: #b0b0b9;
  --street-lane: #c4c4cb;
  --street-water: #d3d5de;
  --street-shield: #7a7a84;
  --street-land: #e7e7eb;
  /* Some em cima e à esquerda, onde fica o texto do cartão, e aparece no canto de baixo à direita */
  mask-image: linear-gradient(to bottom right, transparent 10%, #000 85%);
}
.street-map:where(.dark *) {
  --street-land: #1f1f23;
  --street-road: #2b2b31;
  --street-casing: #333339;
  --street-highway: #35353c;
  --street-highway-casing: #3f3f47;
  --street-lane: #4b4b54;
  --street-water: #17181d;
  --street-shield: #55555e;
}

.street-land {
  fill: var(--street-land);
}
.street-casing,
.street-road,
.street-highway,
.street-highway-casing,
.street-lane {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.street-casing {
  stroke: var(--street-casing);
}
.street-road {
  stroke: var(--street-road);
}
.street-highway-casing {
  stroke: var(--street-highway-casing);
}
.street-highway {
  stroke: var(--street-highway);
}
.street-lane {
  stroke: var(--street-lane);
}
.street-water {
  fill: none;
  stroke: var(--street-water);
  stroke-width: 26;
  stroke-linecap: round;
}
.street-shield {
  fill: var(--street-shield);
}
.street-shield-text {
  fill: var(--street-road);
  font-size: 14px;
  font-weight: 700;
}
</style>
