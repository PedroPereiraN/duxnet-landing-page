import { ref } from 'vue'

// Escolhas de "Crie seu combo" que os links do header também mudam: eles abrem a parte da
// internet já no tipo certo ("Planos para você" na cidade, "Para sua empresa" no empresarial).
export type ComboInternetKind = 'cidade' | 'rural' | 'empresa'

/** A pessoa disse que quer internet (a parte da internet fica aberta) */
export const comboWantsInternet = ref(false)
/** Para onde é a internet; enquanto não escolhe, os planos ficam escondidos */
export const comboKind = ref<ComboInternetKind | null>(null)

/** Abre "Crie seu combo" com a internet já no tipo escolhido */
export function openComboInternet(kind: ComboInternetKind) {
  comboWantsInternet.value = true
  comboKind.value = kind
}
