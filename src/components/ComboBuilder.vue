<script lang="ts" setup>
import { Icon } from '@iconify/vue'
import { computed, reactive, ref, watch } from 'vue'
import Button from '@/components/Button.vue'
import RedBackdrop from '@/components/RedBackdrop.vue'
import ComboStep from '@/components/ComboStep.vue'
import { comboKind, comboWantsInternet, type ComboInternetKind } from '@/utils/combo'
import { vReveal } from '@/utils/reveal'
import { whatsappLink } from '@/utils/whatsapp'

// "Crie seu combo": cada item (internet, entretenimento, chip, telefonia, ponto eletrônico) fica
// fechado até a pessoa dizer que quer; aí as opções aparecem, uma escolha de cada vez. Ela
// monta o combo, vê o resumo do que escolheu e manda o pedido pronto pelo WhatsApp. Sem preços:
// os valores a equipe passa na conversa.
// Planos passados pela Duxnet em dezembro de 2026.

interface InternetPlan {
  id: string
  name: string
  amount: string
  unit: string
  note?: string
}

/** Na zona rural ainda tem a escolha entre fibra e rádio */
type RuralTech = 'fibra' | 'radio'

const kinds: { value: ComboInternetKind; label: string; icon: string }[] = [
  { value: 'cidade', label: 'Zona urbana', icon: 'lucide:building' },
  { value: 'rural', label: 'Zona rural', icon: 'lucide:tractor' },
  { value: 'empresa', label: 'Empresarial', icon: 'lucide:briefcase' },
]
const ruralTechs: { value: RuralTech; label: string; icon: string }[] = [
  { value: 'fibra', label: 'Fibra', icon: 'lucide:cable' },
  { value: 'radio', label: 'Via rádio', icon: 'lucide:radio-tower' },
]

function plan(id: string, name: string, amount: string, note?: string): InternetPlan {
  return { id, name, amount, unit: 'Mega', note }
}

const plans = {
  cidade: [
    plan('cidade-400', 'Fibra 400', '400'),
    plan('cidade-500', 'Fibra 500', '500'),
    plan('cidade-700', 'Fibra 700', '700'),
    plan('cidade-800', 'Fibra 800', '800'),
    plan('cidade-1000', 'Fibra 1000', '1000'),
  ],
  ruralFibra: [
    plan('rural-220', 'Rural 220', '220'),
    plan('rural-440', 'Rural 440', '440'),
    plan('rural-660', 'Rural 660', '660'),
  ],
  ruralRadio: [
    plan('radio-4', 'Rádio 4', '4'),
    plan('radio-6', 'Rádio 6', '6'),
    plan('radio-8', 'Rádio 8', '8'),
  ],
  empresa: [
    plan('empresa-440', 'Empresa 440', '440', 'Suporte premium'),
    plan('empresa-660', 'Empresa 660', '660', 'Suporte premium'),
    plan('empresa-880', 'Empresa 880', '880', 'Suporte premium'),
  ],
}

// Entretenimento: com qualquer plano, a pessoa marca quantos quiser (até os três)
const entertainmentOptions = [
  { id: 'ittv', name: 'ITTV', detail: 'Canais de TV ao vivo', icon: 'lucide:tv' },
  {
    id: 'watch',
    name: 'Watch + HBO Max',
    detail: 'Filmes e séries, com Universal',
    icon: 'lucide:clapperboard',
  },
  { id: 'skeelo', name: 'Skeelo', detail: 'Aplicativo de livros', icon: 'lucide:book-open' },
]

const chips = [
  { id: 'dux-20', name: 'Duxmóvel 20 GB', amount: '20', detail: '15 GB + 5 GB para YouTube' },
  { id: 'dux-30', name: 'Duxmóvel 30 GB', amount: '30', detail: '30 GB de internet' },
  { id: 'dux-40', name: 'Duxmóvel 40 GB', amount: '40', detail: '40 GB de internet' },
]
const MAX_CHIPS = 5

// Partes abertas (a pessoa disse que quer); a da internet fica em utils/combo, por causa do header
const wants = reactive({ entertainment: false, chip: false, telefonia: false, ponto: false })

// Escolhas dentro de cada parte
const ruralTech = ref<RuralTech | null>(null)
const planId = ref<string | null>(null)
const selectedEntertainment = reactive<Record<string, boolean>>({})
const chipCount = reactive<Record<string, number>>(Object.fromEntries(chips.map((c) => [c.id, 0])))

// Planos que aparecem: só depois de escolher para onde é (e, na rural, fibra ou rádio)
const kindPlans = computed<InternetPlan[]>(() => {
  if (comboKind.value === 'cidade') return plans.cidade
  if (comboKind.value === 'empresa') return plans.empresa
  if (comboKind.value === 'rural' && ruralTech.value) return ruralPlans(ruralTech.value)
  return []
})
function ruralPlans(tech: RuralTech) {
  return tech === 'fibra' ? plans.ruralFibra : plans.ruralRadio
}
const selectedPlan = computed(
  () => kindPlans.value.find((item) => item.id === planId.value) ?? null,
)

// Trocar o tipo desmarca o plano do tipo anterior
watch([comboKind, ruralTech], () => (planId.value = null))

function choosePlan(id: string) {
  // Tocar de novo no plano escolhido desmarca
  planId.value = planId.value === id ? null : id
}

function changeChips(id: string, step: number) {
  chipCount[id] = Math.min(Math.max((chipCount[id] ?? 0) + step, 0), MAX_CHIPS)
}

const kindName = computed(() => {
  if (comboKind.value === 'cidade') return 'fibra, zona urbana'
  if (comboKind.value === 'empresa') return 'fibra empresarial'
  return ruralTech.value === 'radio' ? 'via rádio, zona rural' : 'fibra, zona rural'
})

/** Linhas do resumo: o que foi escolhido */
interface SummaryLine {
  label: string
  detail?: string
}

// Só entra no resumo o que está numa parte aberta
const lines = computed<SummaryLine[]>(() => {
  const result: SummaryLine[] = []
  const chosen = selectedPlan.value
  if (comboWantsInternet.value) {
    if (chosen) result.push({ label: `${chosen.name} Mega`, detail: kindName.value })
    else result.push({ label: 'Internet', detail: 'plano a definir' })
  }
  if (wants.entertainment) {
    for (const option of entertainmentOptions) {
      if (selectedEntertainment[option.id]) result.push({ label: option.name })
    }
  }
  if (wants.chip) {
    for (const chip of chips) {
      const count = chipCount[chip.id] ?? 0
      if (count) result.push({ label: count > 1 ? `${count}x ${chip.name}` : chip.name })
    }
  }
  if (wants.telefonia) result.push({ label: 'Telefonia', detail: 'linhas fixas e ramais' })
  if (wants.ponto) result.push({ label: 'Ponto eletrônico', detail: 'integrado ao Secullum RH' })
  return result
})

const isEmpty = computed(() => lines.value.length === 0)

// Mensagem pronta para o WhatsApp, com tudo o que foi escolhido
const orderLink = computed(() => {
  const items = lines.value.map((line) => {
    const parts = [line.label]
    if (line.detail) parts.push(`(${line.detail})`)
    return `• ${parts.join(' ')}`
  })
  return whatsappLink(
    [
      'Olá! Montei meu combo no site da Duxnet:',
      '',
      ...items,
      '',
      'Podem me passar os valores?',
    ].join('\n'),
  )
})

// Botões de escolha única (para onde é a internet, fibra ou rádio): vermelhos quando escolhidos
const pillClass = (selected: boolean) =>
  selected
    ? 'border-red-600 bg-red-600 text-white'
    : 'border-neutral-200 bg-surface text-neutral-700 hover:text-red-600'

// Opções no estilo dos cards dos planos: claras; a escolhida ganha a borda e o check vermelhos
const optionClass = (selected: boolean) => ({ 'is-selected': selected })
</script>

<template>
  <section
    id="crie-seu-combo"
    class="scroll-mt-16 border-t border-neutral-200 bg-page-alt px-5 py-16 sm:px-10 sm:py-24"
  >
    <div class="mx-auto flex max-w-6xl flex-col gap-10">
      <!-- Título -->
      <div class="mx-auto flex max-w-2xl flex-col items-center gap-4 text-center">
        <span
          v-reveal
          class="inline-flex items-center gap-2 text-sm font-semibold tracking-wider text-red-600 uppercase"
          ><Icon icon="lucide:blocks" class="size-4" />Crie seu combo</span
        >
        <h2 v-reveal="90" class="text-3xl font-bold tracking-tight text-neutral-900 sm:text-5xl">
          Monte do seu jeito, <span class="text-red-600">com tudo o que você precisa</span>
        </h2>
        <p v-reveal="180" class="text-lg text-neutral-600">
          Diga o que você quer e escolha as opções de cada um. No final, é só mandar o pedido pelo
          WhatsApp.
        </p>
      </div>

      <div class="grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
        <!-- Escolhas: cada item fechado até a pessoa dizer que quer -->
        <div v-reveal class="flex min-w-0 flex-col gap-3">
          <ComboStep
            v-model="comboWantsInternet"
            title="Quero internet"
            description="Fibra na cidade, no campo ou para a sua empresa"
            icon="lucide:wifi"
          >
            <p class="text-sm font-medium text-neutral-700">Para onde é a internet?</p>
            <div class="flex flex-wrap gap-2" role="radiogroup" aria-label="Para onde é a internet">
              <button
                v-for="kind in kinds"
                :key="kind.value"
                type="button"
                role="radio"
                :aria-checked="comboKind === kind.value"
                class="combo-pill"
                :class="pillClass(comboKind === kind.value)"
                @click="comboKind = kind.value"
              >
                <Icon :icon="kind.icon" class="size-4" />
                {{ kind.label }}
              </button>
            </div>

            <template v-if="comboKind === 'rural'">
              <p class="text-sm font-medium text-neutral-700">Fibra ou via rádio?</p>
              <div
                class="flex flex-wrap gap-2"
                role="radiogroup"
                aria-label="Tipo de internet rural"
              >
                <button
                  v-for="tech in ruralTechs"
                  :key="tech.value"
                  type="button"
                  role="radio"
                  :aria-checked="ruralTech === tech.value"
                  class="combo-pill"
                  :class="pillClass(ruralTech === tech.value)"
                  @click="ruralTech = tech.value"
                >
                  <Icon :icon="tech.icon" class="size-4" />
                  {{ tech.label }}
                </button>
              </div>
            </template>

            <template v-if="kindPlans.length">
              <p class="text-sm font-medium text-neutral-700">Escolha o seu plano</p>
              <div
                class="grid grid-cols-2 gap-3 sm:grid-cols-3"
                :class="{ 'xl:grid-cols-5': kindPlans.length === 5 }"
              >
                <label
                  v-for="item in kindPlans"
                  :key="item.id"
                  class="combo-option flex-col gap-0.5"
                  :class="optionClass(planId === item.id)"
                >
                  <input
                    type="checkbox"
                    class="sr-only"
                    :checked="planId === item.id"
                    @change="choosePlan(item.id)"
                  />
                  <span class="combo-check absolute top-3 right-3"
                    ><Icon icon="lucide:check" class="size-3"
                  /></span>
                  <span class="opt-accent text-sm font-semibold">{{ item.name }}</span>
                  <!-- A unidade vai embaixo do número: lado a lado, o "1000 Mega" não cabe no card
                       quando são cinco planos numa linha -->
                  <span class="opt-title flex flex-col leading-none"
                    ><span class="text-4xl font-bold tracking-tight">{{ item.amount }}</span
                    ><span class="mt-1 text-sm font-semibold">{{ item.unit }}</span></span
                  >
                  <span v-if="item.note" class="opt-muted text-xs">{{ item.note }}</span>
                </label>
              </div>
            </template>
          </ComboStep>

          <ComboStep
            v-model="wants.entertainment"
            title="Quero entretenimento"
            description="TV ao vivo, filmes e séries, livros"
            icon="lucide:popcorn"
          >
            <p class="text-sm font-medium text-neutral-700">
              Escolha quantos quiser, até os três juntos
            </p>
            <div class="grid gap-3 sm:grid-cols-3">
              <label
                v-for="option in entertainmentOptions"
                :key="option.id"
                class="combo-option items-center gap-3"
                :class="optionClass(!!selectedEntertainment[option.id])"
              >
                <input v-model="selectedEntertainment[option.id]" type="checkbox" class="sr-only" />
                <Icon :icon="option.icon" class="opt-accent size-6 shrink-0" />
                <span class="flex min-w-0 flex-col">
                  <span class="opt-title font-semibold">{{ option.name }}</span>
                  <span class="opt-muted text-xs">{{ option.detail }}</span>
                </span>
                <span class="combo-check ml-auto"><Icon icon="lucide:check" class="size-3" /></span>
              </label>
            </div>
          </ComboStep>

          <ComboStep
            v-model="wants.chip"
            title="Quero chip Duxmóvel"
            description="Ligações, SMS e WhatsApp ilimitados, sem fidelidade"
            icon="lucide:smartphone"
          >
            <p class="text-sm font-medium text-neutral-700">Escolha quantos chips quiser</p>
            <div class="grid gap-3 sm:grid-cols-3">
              <div
                v-for="chip in chips"
                :key="chip.id"
                class="combo-option cursor-default flex-col gap-3"
                :class="optionClass((chipCount[chip.id] ?? 0) > 0)"
              >
                <div class="flex flex-col gap-0.5">
                  <span class="opt-accent text-sm font-semibold">Duxmóvel</span>
                  <span class="opt-title flex flex-col leading-none"
                    ><span class="text-4xl font-bold tracking-tight">{{ chip.amount }}</span
                    ><span class="mt-1 text-sm font-semibold">GB</span></span
                  >
                  <span class="opt-muted text-xs">{{ chip.detail }}</span>
                </div>
                <div class="flex items-center gap-3">
                  <button
                    type="button"
                    class="combo-stepper"
                    :disabled="!chipCount[chip.id]"
                    :aria-label="`Tirar um ${chip.name}`"
                    @click="changeChips(chip.id, -1)"
                  >
                    <Icon icon="lucide:minus" class="size-4" />
                  </button>
                  <span class="opt-title w-5 text-center font-semibold" aria-live="polite">{{
                    chipCount[chip.id]
                  }}</span>
                  <button
                    type="button"
                    class="combo-stepper"
                    :disabled="chipCount[chip.id] === MAX_CHIPS"
                    :aria-label="`Adicionar um ${chip.name}`"
                    @click="changeChips(chip.id, 1)"
                  >
                    <Icon icon="lucide:plus" class="size-4" />
                  </button>
                </div>
              </div>
            </div>
          </ComboStep>

          <!-- Sem mais escolhas dentro: marcar já coloca no combo -->
          <ComboStep
            v-model="wants.telefonia"
            title="Quero telefonia"
            description="Linhas fixas e ramais para a sua casa ou empresa"
            icon="lucide:phone-call"
            checkbox
          />
          <ComboStep
            v-model="wants.ponto"
            title="Quero ponto eletrônico"
            description="Marcações direto no Secullum RH, com instalação e suporte"
            icon="lucide:fingerprint"
            checkbox
          />
        </div>

        <!-- Resumo do combo: o card vermelho, como o plano recomendado; acompanha a rolagem nas
             telas grandes -->
        <aside
          v-reveal
          class="relative isolate flex flex-col gap-5 rounded-3xl border border-red-600 p-7 text-white shadow-2xl shadow-red-950/25 lg:sticky lg:top-24"
          aria-live="polite"
        >
          <!-- O corte fica aqui, e não no card, para o selo poder passar da borda -->
          <div class="absolute inset-0 -z-10 overflow-hidden rounded-[inherit]">
            <RedBackdrop />
          </div>
          <span
            class="absolute -top-3.5 left-7 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-red-700 shadow-lg shadow-red-900/25"
          >
            <Icon icon="lucide:blocks" class="size-3.5" />
            {{
              isEmpty ? 'Crie seu combo' : `${lines.length} ${lines.length > 1 ? 'itens' : 'item'}`
            }}
          </span>

          <h3 class="text-2xl font-bold tracking-tight">Seu combo</h3>

          <p v-if="isEmpty" class="text-sm text-white/80">
            Ligue ou marque o que você quer ao lado: aparece aqui.
          </p>
          <ul v-else class="flex flex-col gap-3 border-t border-white/25 pt-5">
            <li v-for="line in lines" :key="line.label" class="flex items-start gap-2.5 text-sm">
              <span
                class="flex size-5 shrink-0 items-center justify-center rounded-full bg-white text-red-600"
              >
                <Icon icon="lucide:check" class="size-3" />
              </span>
              <span class="flex min-w-0 flex-col">
                <span class="font-semibold">{{ line.label }}</span>
                <span v-if="line.detail" class="text-xs text-white/75">{{ line.detail }}</span>
              </span>
            </li>
          </ul>

          <Button
            v-if="!isEmpty"
            :href="orderLink"
            external
            variant="white"
            class="mt-auto w-full justify-center py-3 font-medium"
          >
            <Icon icon="lucide:message-circle" class="size-5" />
            Pedir meu combo
          </Button>
          <Button
            v-else
            disabled
            variant="white"
            class="pointer-events-none mt-auto w-full justify-center py-3 font-medium opacity-60"
          >
            <Icon icon="lucide:message-circle" class="size-5" />
            Pedir meu combo
          </Button>
          <p class="text-center text-xs text-white/75">
            Abre o WhatsApp com o seu pedido já escrito.
          </p>
        </aside>
      </div>
    </div>
  </section>
</template>

<style scoped>
@reference '../index.css';

.combo-pill {
  @apply inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-red-500/60;
}
/* Opção no estilo dos cards dos planos: clara com borda cinza; escolhida, borda vermelha e o
   check preenchido (o fundo continua claro) */
.combo-option {
  @apply relative isolate flex cursor-pointer overflow-hidden rounded-2xl border border-neutral-300 bg-surface p-4 text-neutral-900 shadow-lg shadow-black/5 transition duration-300 hover:-translate-y-0.5 hover:border-red-500 hover:shadow-red-900/10 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-red-500/60 motion-reduce:hover:translate-y-0;
}
.combo-option.is-selected {
  @apply border-red-600 shadow-xl shadow-red-900/15 ring-1 ring-red-600;
}
.opt-accent {
  @apply text-red-600;
}
.opt-muted {
  @apply text-neutral-500;
}

/* Bolinha do "escolhido", igual às dos itens dos planos */
.combo-check {
  @apply flex size-5 shrink-0 items-center justify-center rounded-full border border-neutral-300 text-transparent transition-colors;
}
.is-selected .combo-check {
  @apply border-red-600 bg-red-600 text-white;
}

.combo-stepper {
  @apply flex size-9 cursor-pointer items-center justify-center rounded-full border border-neutral-200 text-neutral-700 transition-colors outline-none hover:border-red-600 hover:text-red-600 focus-visible:ring-2 focus-visible:ring-red-500/60 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-neutral-200 disabled:hover:text-neutral-700;
}
</style>
