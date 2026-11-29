import standardData from "@/data/orientacoes-preparo.json"
import sourcesData from "@/data/fontes.json"
import type { Exame } from "./types"

/** One atomic preparation item from data/orientacoes-preparo.json (see docs/padrao-dados.md). */
export type StandardItem = {
  id: string
  aplicaA: { exames?: string[]; grupo?: string; todos?: boolean; regra?: { modalidade: string; nomeTodos: string[]; nomeNenhum?: string[] } }
  tipo: string
  texto: string
  /** Wording for the professional profile when the patient text speaks to "you". */
  textoProfissional?: string
  /** Where the item appears: as a line of the answer (default), in the service restrictions block, or only when asked (D-009). */
  exibicao?: "linha" | "bloco-restricoes" | "so-quando-perguntado"
  /** Items this one replaces for the exams it applies to (e.g. a notice that two fasting rules disagree). */
  substitui?: string[]
  momento?: { inicio?: string; fim?: string; duracao?: string; duracaoMin?: string; duracaoMax?: string }
  condicao?: string
  publico: string[]
  indispensavel: boolean
  medicamento?: { principioAtivo: string; nomeComercial?: string; posologiaNaFonte: string; classe: "A" | "B" | "C" | "D"; exigeReceita: boolean; quemOrienta?: "medico" | "setor" }
  fonte: { id: string; local: string; trecho: string }
  fontesAdicionais?: { id: string; local: string }[]
  estado: "documental-pendente-udi" | "conflito-pendente" | "sem-fonte-documental" | "validado-udi"
  conflito?: string
  ressalva?: string
  versao?: string
}

const items = (standardData as unknown as { itens: StandardItem[] }).itens
const sources = (sourcesData as { sources: Record<string, { title: string }> }).sources

const STATE: Record<StandardItem["estado"], string> = {
  "documental-pendente-udi": "validação pendente",
  "conflito-pendente": "folhas divergentes, decisão da UDI pendente",
  "sem-fonte-documental": "sem fonte localizada; cadastro herdado",
  "validado-udi": "validado pela UDI",
}

/** Items that apply to an exam, by its AGHU code or by its preparation group, without the items another applicable item replaces. */
export function standardItemsFor(exam: Exame): StandardItem[] {
  const applicable = items.filter(i => i.aplicaA.exames?.includes(exam.sigla) || i.aplicaA.grupo === exam.preparo_id)
  const replaced = new Set(applicable.flatMap(i => i.substitui ?? []))
  return applicable.filter(i => !replaced.has(i.id))
}

/** General guidance that applies to every exam (aplicaA.todos), e.g. what to bring and the default arrival time. */
export const generalItems = (tipo: string): StandardItem[] => items.filter(i => i.aplicaA.todos && i.tipo === tipo)

/** "O que levar" block, from the general items. */
export const whatToBringBlock = (): string => "**O que levar:**\n\n" + generalItems("levar").map(i => `- ${i.texto}`).join("\n")

/** Default arrival instruction, from the general items. */
export const defaultArrival = (): string => generalItems("chegada")[0]?.texto ?? "Confirme o horário de chegada com o setor."

/** The X-ray request and realization flow (items rx-fluxo-*, in order); the title is the items' `semExameNoCatalogo`. */
export function xrayRequestFlow(): { titulo: string; passos: StandardItem[] } | null {
  const passos = items.filter(i => i.id.startsWith("rx-fluxo-"))
  return passos.length ? { titulo: (passos[0] as StandardItem & { semExameNoCatalogo?: string }).semExameNoCatalogo ?? "Fluxo de raio-X", passos } : null
}

/** One item by its id, whatever exam it applies to. */
export const standardItem = (id: string): StandardItem | undefined => items.find(i => i.id === id)

export function standardSource(item: StandardItem): string {
  const refs = [item.fonte, ...(item.fontesAdicionais ?? [])].map(f => `${sources[f.id]?.title ?? f.id} — ${f.local}`)
  return `${refs.join("; ")} (${STATE[item.estado]})`
}

/** Days before the exam encoded as "-P1D", "-P2D"; undefined when the item has no start before the exam day. */
export function daysBefore(item: StandardItem): number | undefined {
  const m = item.momento?.inicio?.match(/^-P(\d+)D$/)
  return m ? Number(m[1]) : undefined
}

/** Fasting hours from an ISO duration ("PT12H") or from a sentence ("jejum de 4 horas", "Jejum de 4 a 6h": the longest). */
export function fastingHours(source: StandardItem | string): number | undefined {
  if (typeof source !== "string") {
    const iso = source.momento?.duracaoMax ?? source.momento?.duracao
    const m = iso?.match(/^PT(\d+)H$/)
    if (m) return Number(m[1])
    return fastingHours(source.texto)
  }
  const nums = [...source.matchAll(/(\d+)\s*(?:a\s*(\d+)\s*)?(?:h\b|horas)/gi)].map(m => Number(m[2] ?? m[1]))
  return /jejum/i.test(source) && nums.length ? Math.max(...nums) : undefined
}
