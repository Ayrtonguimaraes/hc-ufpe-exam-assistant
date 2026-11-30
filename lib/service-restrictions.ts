import sourcesData from '@/data/fontes.json'
import standardData from '@/data/orientacoes-preparo.json'
import { normalize } from './search'
import type { StandardItem } from './standard-preparation'
import type { EvidenceReference, Exame, Profile } from './types'

/**
 * Service restrictions and contraindications from the standardized items (data/orientacoes-preparo.json) that
 * carry a `gatilho`: they fire from the person's own words (weight, age, terms) and some are reminded with the
 * exam (`exibicao: "bloco-restricoes"`). Single source since 29/11/2026 (docs/decisoes.md, D-009).
 */
type Trigger = { tipo: 'peso' | 'idade' | 'termos'; acima?: number; abaixo?: number; termos?: string[] }
type Restriction = StandardItem & { gatilho: Trigger; exibicao?: 'linha' | 'bloco-restricoes' | 'so-quando-perguntado'; excluiExame?: boolean }

const items = (standardData as unknown as { itens: StandardItem[] }).itens
const sources = (sourcesData as { sources: Record<string, { title: string; sha256: string | null }> }).sources
const triggerable = items.filter((i): i is Restriction => !!(i as Restriction).gatilho)

const CONTEXT: Record<string, RegExp> = {
  ressonancia_magnetica: /\b(ressonancia|resonancia|rm|ressonancias)\b/,
  tomografia_computadorizada: /\b(tomografia|tomo|tc|angiotomografia|tomografias)\b/,
}
const modalityOf = (r: Restriction) => r.aplicaA.regra?.modalidade ?? ''

function triggered(t: Trigger, q: string): boolean {
  if (t.termos?.some(term => q.includes(normalize(term)))) return true
  if (t.tipo === 'peso' && t.acima !== undefined) {
    return [...q.matchAll(/(\d{2,3})(?:[.,]\d+)?\s*(?:kg|quilos?|kilos?)\b/g)].some(m => Number(m[1]) > t.acima!)
  }
  if (t.tipo === 'idade' && t.abaixo !== undefined) {
    return [...q.matchAll(/\b(\d{1,2})\s*anos?\b/g)].some(m => Number(m[1]) < t.abaixo!)
      || /\b(\d{1,2})\s*mes(es)?\b/.test(q)
  }
  return false
}

function asEvidence(r: Restriction): EvidenceReference {
  return {
    factId: r.id, text: r.texto, ...(r.textoProfissional ? { textProfessional: r.textoProfissional } : {}),
    topic: r.tipo, sourceTitle: sources[r.fonte.id]?.title ?? r.fonte.id, sourceHash: sources[r.fonte.id]?.sha256 ?? '',
    locator: r.fonte.local, quote: r.fonte.trecho, validation: 'pending-udi',
  }
}

/** True when a triggered item means the exam is not done (weight, age, contraindication...), so no preparation should follow it. */
export function excludesExam(ids: string[]): boolean {
  return triggerable.some(r => r.excluiExame && ids.includes(r.id))
}

/** Items the user's own words point to (MRI restrictions, contrast allergy in CT), in the matching modality context. */
export function restrictionsForQuestion(question: string, exams: Exame[] = []): EvidenceReference[] {
  const q = normalize(question)
  const inContext = (modality: string) => CONTEXT[modality]?.test(q) || (exams.length > 0 && exams.every(e => e.modalidade === modality))
  return triggerable.filter(r => inContext(modalityOf(r)) && triggered(r.gatilho, q)).map(asEvidence)
}

/** Restrictions to remind whenever an MRI exam is answered (e.g. weight and age limits). */
export function restrictionsForExams(exams: Exame[]): EvidenceReference[] {
  if (!exams.length || !exams.every(e => e.modalidade === 'ressonancia_magnetica')) return []
  return triggerable.filter(r => r.exibicao === 'bloco-restricoes' && exams.every(e => r.aplicaA.exames?.includes(e.sigla))).map(asEvidence)
}

/** Restriction wording for the active profile: professionals read about "the patient", not "you". */
export function evidenceText(fact: Pick<EvidenceReference, 'text' | 'textProfessional'>, profile: Profile): string {
  return profile === 'professional' ? fact.textProfessional ?? fact.text : fact.text
}
