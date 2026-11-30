import sourcesData from "@/data/fontes.json"
import { normalize } from "./search"
import standardData from "@/data/orientacoes-preparo.json"
import { standardItemsFor, type StandardItem } from "./standard-preparation"
import type { ChatMessage, EvidenceReference, Exame, Profile } from "./types"

/**
 * Preparation groups whose chat answer comes from data/orientacoes-preparo.json (the single standardized source):
 * the contrast X-ray sheets, ultrasound (abdomen, renal Doppler, pelvis), tomography, mammography and bone
 * densitometry, and MRI. The MRI service restrictions stay in the documentary facts, which fire from the question.
 */
export const STANDARD_GROUPS = new Set([
  "rx_urografia_excretora",
  "rx_uretrocistografia_adulto",
  "rx_uretrocistografia_crianca",
  "rx_histerossalpingografia",
  "rx_esofago",
  "rx_transito_intestinal",
  "us_abdômen",
  "us_doppler_arterias_renais",
  "tc_contraste",
  "tc_simples",
  "mamografia",
  "densitometria_ossea",
  "us_pelvica_vias_urinarias",
  "rm_simples",
  "rm_contraste",
  "radiologia_sem_preparo",
])

const sources = (sourcesData as { sources: Record<string, { title: string; sha256: string | null }> }).sources
const isChild = (exam: Exame) => /pediatric|infantil|crianca/.test(normalize(exam.nome))

/** Items shown in a general answer: those that depend on a patient condition stay for the professional checklist. */
/** An indispensable medicine (class A) with no hospital sheet behind it is not shown; the answer says to confirm medicines instead (D-007). */
export const unsourcedIndispensableDrug = (i: StandardItem) => !!i.medicamento && i.medicamento.classe === "A" && i.estado === "sem-fonte-documental"

export function answerItems(exam: Exame): StandardItem[] {
  if (!STANDARD_GROUPS.has(exam.preparo_id)) return []
  return standardItemsFor(exam).filter(i => (!i.condicao || i.condicao === "constipacao") && !unsourcedIndispensableDrug(i) && (i.exibicao ?? "linha") === "linha")
}

function cite(i: StandardItem): string {
  return [i.fonte, ...(i.fontesAdicionais ?? [])].map(f => `${sources[f.id]?.title ?? f.id}, ${f.local}`).join("; ")
}

function drugLine(i: StandardItem, profile: Profile, child: boolean): string {
  const m = i.medicamento!
  if (profile === "professional") {
    const dose = child && !i.condicao?.includes("crianca") ? "dose para criança não documentada (a da folha é de adulto)" : `na fonte: ${m.posologiaNaFonte}`
    return `${i.texto} (${dose}; classe ${m.classe}${m.exigeReceita ? ", exige receita" : ""}; fonte: ${cite(i)})`
  }
  // The sector explains how to use what the patient brings (e.g. the enterography macrogol, docs/decisoes.md D-002).
  if (m.quemOrienta === "setor") return i.texto
  const who = m.exigeReceita
    ? "Esse remédio precisa de receita do médico que pediu o exame; se ainda não tem, fale com ele antes."
    : "Combine com o médico que pediu o exame antes de usar."
  const kid = child ? " A dose para criança é definida pelo médico." : ""
  // The patient sees what the medicine is and when it starts, never the dose or the schedule.
  const text = i.texto.replace(/\s*de \d+ em \d+ ?h(oras)?/gi, "").replace(/\s*\d+\s*(mg|gotas|comprimidos?)\b/gi, "").replace(/\s+([,.;])/g, "$1")
  // Stopping a medicine the patient already takes is the physician's decision (docs/decisoes.md, D-005).
  if (i.tipo === "suspensao_medicamento") return `${text} Confirme com o médico antes de suspender qualquer remédio.${kid}`
  return m.classe === "A" ? `${text} ${who}${kid}` : `Se o médico indicar: ${text}${kid}`
}

/**
 * The preparation medicines of the exams, as the patient or the professional sees them (docs/decisoes.md, D-001):
 * one line per item, a child's dose left to the physician when every exam is pediatric or the person says it is a child.
 */
export function preparationDrugLines(exams: Exame[], profile: Profile, childHint = false): string[] {
  const seen = new Set<string>()
  const lines: string[] = []
  const child = childHint || (exams.length > 0 && exams.every(isChild))
  for (const exam of exams) for (const i of answerItems(exam)) {
    if (!i.medicamento || i.medicamento.classe === "D" || seen.has(i.id)) continue
    seen.add(i.id)
    lines.push(drugLine(i, profile, child))
  }
  return lines
}

const line = (i: StandardItem, profile: Profile) => {
  const conflict = i.estado === "conflito-pendente"
  if (profile === "professional") return `${conflict ? "[folhas divergentes] " : ""}${i.textoProfissional ?? i.texto}${i.ressalva ? ` (${i.ressalva})` : ""} (fonte: ${cite(i)})`
  return conflict ? `Segundo uma folha do hospital ainda a confirmar com o setor: ${i.texto.charAt(0).toLowerCase()}${i.texto.slice(1)}` : i.texto
}

/** The preparation part of the answer, built from the standardized items. Returns null when the exam is not in a migrated group. */
/** Tomography sheets give fasting only for some exams: say when it is not registered instead of staying silent. */
export const FASTING_NOT_REGISTERED = "**Jejum:** Não tenho o jejum deste exame cadastrado. Confirme com o setor."
export const BLADDER_NOT_REGISTERED = "Não tenho uma orientação específica sobre bexiga cadastrada para este exame. Isso não permite concluir que esse cuidado seja dispensado. Confirme com o setor."

export function standardPreparation(exam: Exame, profile: Profile, asked: string): { lines: string[]; evidence: EvidenceReference[]; conflict: boolean; inherited: "none" | "some" | "all"; arrival: boolean } | null {
  // The patient sees only what is meant for the patient (e.g. not the AGHU/APAC request steps).
  let items = answerItems(exam).filter(i => profile === "professional" || i.publico.includes("paciente"))
  // The exam's own arrival time (e.g. one hour for densitometry) also answers "com quanto tempo chego?" in a fasting question.
  const ownArrival = items.filter(i => i.tipo === "chegada")
  if (!items.length) return null
  const fastingMissing = exam.modalidade === "tomografia_computadorizada" && !items.some(i => i.tipo === "jejum")
  if (/jeju/.test(asked) && !/preparo/.test(asked)) items = items.filter(i => i.tipo === "jejum")
  else if (/bexiga/.test(asked) && !/preparo/.test(asked)) items = items.filter(i => i.tipo === "bexiga")
  const child = isChild(exam)
  const lines: string[] = []

  const fasting = items.filter(i => i.tipo === "jejum")
  const fastingConflict = fasting.some(i => i.estado === "conflito-pendente") && fasting.length > 1
  if (fastingConflict) {
    lines.push(`**Jejum:** as orientações do hospital divergem: ${fasting.map(i => `${i.versao ?? "documento"} — ${i.texto.replace(/\s*\(.*\)\.?$/, "").replace(/\.$/, "")}`).join("; ")}. Confirme com o setor qual vale.${profile === "professional" ? ` (fontes: ${fasting.map(cite).join("; ")})` : ""}`)
  } else {
    for (const i of fasting) lines.push(`**Jejum:** ${line(i, profile)}`)
  }
  if (fastingMissing && !(/bexiga/.test(asked) && !/preparo/.test(asked))) lines.push(FASTING_NOT_REGISTERED)

  // One line per kind of instruction: the bladder appears in the general document and in the scanned sheet.
  const seen = new Set<string>()
  const specific = (/jeju/.test(asked) || /bexiga/.test(asked)) && !/preparo/.test(asked)
  const arrivalItems = !specific ? items.filter(i => i.tipo === "chegada") : /cheg|antecedencia/.test(asked) ? ownArrival : []
  for (const i of arrivalItems) lines.push(`**Quando chegar:** ${line(i, profile)}`)
  const others = items
    .filter(i => i.tipo !== "jejum" && i.tipo !== "chegada" && !i.medicamento)
    .sort((a, b) => Number(a.estado === "conflito-pendente") - Number(b.estado === "conflito-pendente"))
  for (const i of others) {
    if (i.tipo === "bexiga" && seen.has("bexiga")) continue
    seen.add(i.tipo)
    lines.push(`- ${line(i, profile)}`)
  }

  const drugs: StandardItem[] = []
  for (const i of items.filter(i => i.medicamento).sort((a, b) => Number(a.estado === "conflito-pendente") - Number(b.estado === "conflito-pendente"))) {
    if (i.medicamento!.classe === "D") { lines.push(`- ${line(i, profile)}`); continue }
    if (!drugs.some(d => d.medicamento!.principioAtivo === i.medicamento!.principioAtivo)) drugs.push(i)
  }
  if (drugs.length) {
    lines.push(`**Remédios do preparo:**\n\n${drugs.map(i => `- ${drugLine(i, profile, child)}`).join("\n")}`)
  }

  const evidence: EvidenceReference[] = items.map(i => ({
    factId: i.id,
    text: i.texto,
    topic: i.tipo,
    sourceTitle: sources[i.fonte.id]?.title ?? i.fonte.id,
    sourceHash: sources[i.fonte.id]?.sha256 ?? "",
    locator: i.fonte.local,
    quote: i.fonte.trecho,
    validation: "pending-udi",
  }))
  // A question only about fasting or bladder, for an exam whose sheets say nothing about it: say so instead of an empty answer.
  if (!lines.length && /jeju/.test(asked)) lines.push(FASTING_NOT_REGISTERED)
  if (!lines.length && /bexiga/.test(asked)) lines.push(BLADDER_NOT_REGISTERED)
  // How much of what is shown comes from the inherited registry, without a hospital sheet (docs/decisoes.md, D-005).
  const unsourced = items.filter(i => i.estado === "sem-fonte-documental").length
  const inherited = !unsourced ? "none" : unsourced === items.length ? "all" : "some"
  return { lines, evidence, conflict: items.some(i => i.estado === "conflito-pendente"), inherited, arrival: arrivalItems.length > 0 }
}

const allItems = (standardData as unknown as { itens: StandardItem[] }).itens

/** The person says the enema is for a child: a child word or an age under 18 (an adult age wins over "filho"). */
export function enemaChild(q: string): boolean {
  const age = q.match(/\b(\d{1,2})\s*(anos?|meses|mes)\b/)
  if (age) return /mes/.test(age[2]) || Number(age[1]) < 18
  return /\b(crianca|criancas|filh[oa]s?|bebe|bebes|menin[oa]s?|pediatric\w*|infantil|net[oa]s?)\b/.test(q)
}

/** A short follow-up about the age ("e se for criança?") right after a question about the enema. */
function asksEnemaFollowUp(q: string, history: ChatMessage[]): boolean {
  const lastUser = [...history].reverse().find(m => m.role === "user")
  return !!lastUser && /\b(enema|clister)\b/.test(normalize(lastUser.content)) && (enemaChild(q) || /\badult[oa]s?\b/.test(q)) && q.split(" ").length <= 12
}

/**
 * Exams that have preparation sheets but no code in the AGHU catalog received (contrast enema, CT-guided lung biopsy).
 * Without this, the search answers with another exam (e.g. contrast CT for "enema opaco").
 */
export function noCatalogExamAnswer(message: string, profile: Profile, history: ChatMessage[] = []): { reply: string; sources: { nome: string; evidenceStatus: "documentary-only"; evidence: EvidenceReference[] }[] } | null {
  const q = normalize(message)
  const greet = (text: string) => (profile === "patient" ? "Olá!\n\n" : "") + text + (profile === "patient" ? "\n\nSe tiver outra dúvida sobre o exame, pode perguntar. Estou à disposição!" : "")
  const evidenceOf = (items: StandardItem[]): EvidenceReference[] => items.map(i => ({ factId: i.id, text: i.texto, topic: i.tipo, sourceTitle: sources[i.fonte.id]?.title ?? i.fonte.id, sourceHash: sources[i.fonte.id]?.sha256 ?? "", locator: i.fonte.local, quote: i.fonte.trecho, validation: "pending-udi" }))
  if (/\b(enema|clister)\b/.test(q) || asksEnemaFollowUp(q, history)) {
    const enema = allItems.filter(i => /rx_enema_opaco/.test(i.aplicaA.grupo ?? ""))
    // Adult: the version of the scanned sheet (p4), the same text the hospital publishes on its site (D-011).
    const adult = enema.filter(i => /^rx-enema-v2-/.test(i.id) && !i.condicao)
    const otherAdult = enema.filter(i => /^rx-enema-v1-/.test(i.id))
    const childNone = enema.filter(i => i.id === "rx-enema-v2-crianca-sem-preparo")
    const child7 = enema.filter(i => i.condicao === "crianca_a_partir_de_7_anos")
    const forChild = enemaChild(q)
    const phone = "**Contato do setor (raio-X contrastado):** (81) 2126 3872."
    const adultLine = (i: StandardItem) => i.tipo === "jejum" ? `**Jejum:** ${i.texto}` : `- ${i.medicamento ? drugLine(i, profile, false) : profile === "professional" ? `${i.texto} (fonte: ${cite(i)})` : i.texto}`
    const proDrug = (i: StandardItem) => `${i.texto} (na fonte: ${i.medicamento!.posologiaNaFonte}; fonte: ${cite(i)})`
    const childPro = `**Se o paciente for criança:** as folhas divergem e a UDI ainda não decidiu (PRO-34). ${childNone.map(i => `(a) ${i.texto} (fonte: ${cite(i)})`).join("")} (b) A partir de 7 anos (fonte: ${cite(child7[0])}): ${child7.map(i => i.medicamento ? proDrug(i) : i.texto).join(" ")} Abaixo de 7 anos, nenhuma folha orienta. O preparo de adulto não se aplica; confirmar com o setor antes de prescrever.`
    // The patient does not get either child version: half of a divergence is easy to follow alone (skip the preparation or give a laxative).
    const childPatient = "Para criança, as folhas de preparo do hospital **não concordam** entre si, e a equipe ainda vai definir qual vale. Por isso não posso informar o preparo. **Não use o preparo de adulto.** Antes de dar qualquer laxante ou começar o jejum, confirme com o setor."
    let body: string
    let shown: StandardItem[]
    if (forChild) {
      shown = [...childNone, ...child7]
      body = profile === "patient"
        ? `O enema opaco não aparece no catálogo de exames que recebemos do hospital. ${childPatient}\n\n${phone}`
        : `**Enema opaco em criança** (sem código no catálogo AGHU recebido; validação da UDI pendente)\n\n${childPro}\n\n${phone}`
    } else {
      shown = adult
      const fasting = adult.filter(i => i.tipo === "jejum")
      const lines = [...adult.filter(i => i.tipo !== "jejum").map(adultLine), ...fasting.map(adultLine)]
      body = profile === "patient"
        ? [`**Enema opaco, preparo para adulto** (folha de preparo do hospital, ainda a confirmar com o setor):`, ...lines,
            "**Importante:** estas orientações ainda precisam ser confirmadas pela equipe do hospital. Há outra folha para adulto com algumas diferenças (por exemplo, um remédio para gases e uma dieta mais restrita), e as folhas divergem; confirme com o setor qual vale.",
            `**Se o exame for para uma criança:** este preparo não vale. ${childPatient.replace(" **Não use o preparo de adulto.**", "")}`,
            phone].join("\n\n")
        : [`**Enema opaco, preparo para adulto** (sem código no catálogo AGHU recebido; versão da folha escaneada p4, igual ao PDF publicado no site do HC-UFPE):`,
            ...adult.filter(i => i.tipo !== "jejum").map(i => `- ${i.medicamento ? proDrug(i) : `${i.texto} (fonte: ${cite(i)})`}`),
            ...fasting.map(i => `**Jejum:** ${i.texto} (fonte: ${cite(i)})`),
            "**Situação da informação:** folhas divergentes, decisão da UDI pendente (PRO-34); validação da UDI pendente.",
            `**Outra folha para adulto** (${cite(otherAdult[0])}): ${otherAdult.map(i => i.medicamento ? `${i.texto} (na fonte: ${i.medicamento.posologiaNaFonte})` : i.texto).join(" ")}`,
            childPro, phone].join("\n\n")
    }
    return { reply: greet(body), sources: [{ nome: "ENEMA OPACO (folhas de preparo, sem código no catálogo)", evidenceStatus: "documentary-only", evidence: evidenceOf(shown) }] }
  }
  if (/biopsia/.test(q) && /pulm/.test(q)) {
    const items = allItems.filter(i => /^tc-biopsia-pulmonar/.test(i.id))
    const body = `**Biópsia pulmonar guiada por tomografia** (folha do hospital, validação pendente; o exame não tem código no catálogo recebido):\n\n${items.map(i => `- ${line(i, profile)}`).join("\n")}\n\n**Contato:** Unidade de Diagnóstico por Imagem Especializada, (81) 2126-3889, conforme a folha.`
    return { reply: greet(body), sources: [{ nome: "BIÓPSIA PULMONAR GUIADA POR TOMOGRAFIA (folha, sem código no catálogo)", evidenceStatus: "documentary-only", evidence: evidenceOf(items) }] }
  }
  return null
}

/** A documented answer for a contrast allergy question that names seafood or topical iodine (folha de TC, P108–110). */
export function seafoodAllergyNote(message: string): string | null {
  if (!/\b(camarao|camaroes|frutos do mar|marisco|mariscos|crustaceos?|iodo topico)\b/.test(normalize(message))) return null
  const item = allItems.find(i => i.id === "tc-contraste-alergia-frutos-do-mar")
  return item ? `${item.texto} (${sources[item.fonte.id]?.title ?? item.fonte.id}, ${item.fonte.local}; validação da UDI pendente.)` : null
}
