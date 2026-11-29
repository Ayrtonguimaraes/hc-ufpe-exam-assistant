import standardData from "@/data/orientacoes-preparo.json"
import evidenceData from "@/data/documentary-evidence.json"
import type { Exame, Profile } from "./types"

/**
 * Conferência das respostas contra o formato padronizado (data/orientacoes-preparo.json).
 *
 * O que é esperado vem só dos dados: este módulo não importa o código que monta as respostas
 * (standard-answer, answer-composer, mock-response). Assim, um erro no montador aparece aqui
 * em vez de ser confirmado por ele mesmo.
 *
 * O que a conferência prova: a resposta mostra os itens que valem para o exame, sem dose nem
 * marca para o paciente, com aviso de conflito e de validação pendente. Ela NÃO prova que o item
 * é fiel à folha; para isso há a conferência de números entre o item e o trecho literal
 * (`itemSheetFindings`) e, no fim, a revisão da UDI.
 */

export type Item = {
  id: string
  aplicaA: { exames?: string[]; grupo?: string; semExameNoCatalogo?: string }
  tipo: string
  texto: string
  textoProfissional?: string
  substitui?: string[]
  condicao?: string
  publico: string[]
  indispensavel: boolean
  momento?: { inicio?: string; fim?: string; duracao?: string; duracaoMin?: string; duracaoMax?: string }
  medicamento?: { principioAtivo: string; nomeComercial?: string; posologiaNaFonte: string; classe: string; exigeReceita: boolean }
  fonte: { id: string; local: string; trecho: string }
  estado: string
}

export type Level = "falha" | "relatorio"
export type Finding = { exam: string; profile: Profile; check: string; detail: string; level: Level }

export const ITEMS = (standardData as unknown as { itens: Item[] }).itens

/**
 * Grupos cujo chat já responde pelo formato padronizado. A lista é repetida aqui de propósito
 * (não é importada do montador): se um grupo deixar de responder pelo formato único, a conferência falha.
 */
export const MIGRATED_GROUPS = [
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
]

export const norm = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\*\*/g, "").replace(/\s+/g, " ").trim()

/**
 * Dose, esquema ou quantidade: o paciente nunca deve ver isso (docs/decisoes.md, D-001).
 * Exceção da D-002: "trazer N caixa(s)" diz o que levar ao hospital, não quanto tomar.
 */
export const DOSE = /(?<!trazer )\b\d+\s*(mg|ml|gotas?|comprimidos?|capsulas?|vidros?|caixas?|envelopes?)\b|\bde \d+ em \d+ ?(h|horas)\b|\b\d+\/\d+ ?h\b/

const EXTRA_BRANDS = ["polaramine", "dulcolax", "ducolax", "luftal", "buscopan", "muvinlax", "laxol", "naturetti", "tylenol", "dramin"]
/** Nomes comerciais citados nos dados mais alguns que o cadastro herdado usa. */
export const BRANDS = [...new Set([
  ...ITEMS.flatMap(i => (i.medicamento?.nomeComercial ?? "").split("/").map(b => norm(b))).filter(b => b.length > 3),
  ...EXTRA_BRANDS,
])]

export const isChildExam = (exam: Pick<Exame, "nome">) => /pediatr|infantil|crianca/.test(norm(exam.nome))

/** Itens do exame, sem os que outro item do mesmo exame substitui (campo `substitui`, como o aviso das duas regras de jejum). */
export function itemsFor(exam: Pick<Exame, "sigla" | "preparo_id">): Item[] {
  const applicable = ITEMS.filter(i => i.aplicaA.exames?.includes(exam.sigla) || i.aplicaA.grupo === exam.preparo_id)
  const replaced = new Set(applicable.flatMap(i => i.substitui ?? []))
  return applicable.filter(i => !replaced.has(i.id))
}

/** O texto que cada perfil lê: o profissional tem redação própria quando o texto do paciente fala com "você". */
const textFor = (i: Item, profile: Profile) => (profile === "professional" ? i.textoProfissional ?? i.texto : i.texto)

/** Avisos de ausência: só valem quando a ausência é verdadeira (nenhum item do exame; nenhum jejum documentado). */
export const ABSENT_PREPARATION = /nao tenho o preparo especifico cadastrado/
export const ABSENT_FASTING = /nao tenho o jejum deste exame cadastrado/
export const ABSENT_BLADDER = /nao tenho uma orientacao especifica sobre bexiga/

/** Remédio indispensável (classe A) sem folha do hospital: não aparece na resposta; aparece o aviso de medicamentos (D-007). */
export const unsourcedIndispensable = (i: Item) => !!i.medicamento && i.medicamento.classe === "A" && i.estado === "sem-fonte-documental"

/**
 * Itens que uma resposta geral precisa mostrar: ficam de fora os que dependem de uma condição do paciente (checklist),
 * o remédio indispensável sem folha e, para o paciente, os itens que não são para ele.
 */
export const expectedInGeneralAnswer = (items: Item[], profile: Profile = "professional") =>
  items.filter(i => !i.condicao && !unsourcedIndispensable(i) && (profile === "professional" || i.publico.includes("paciente")))

/** Restrições do serviço de ressonância que a resposta precisa lembrar, lidas dos fatos documentais. */
type Restriction = { id: string; text: string; textProfessional?: string; topic: string; appliesTo: string[]; modality: string; showWithExam?: boolean }
export const restrictionsFor = (exam: Pick<Exame, "sigla">) =>
  (evidenceData as { facts: Restriction[] }).facts.filter(f => f.topic === "restriction" && f.showWithExam && f.modality === "ressonancia_magnetica" && f.appliesTo.includes(exam.sigla))

export const UNRECONCILED_FASTING = /condicoes de jejum que dependem do tipo de ressonancia e ainda nao foram reconciliadas/

/** O texto do item sem parênteses, sem pontuação final e sem dose, para procurar na resposta. */
export function core(text: string): string {
  return norm(text)
    .replace(/\([^)]*\)/g, " ")
    .replace(new RegExp(DOSE.source, "g"), " ")
    .replace(/[.;:,]+$/g, "")
    .replace(/\s+/g, " ")
    .trim()
}

const coreOfReply = (reply: string) => core(reply.replace(/\n+/g, " "))

export function itemShown(item: Item, reply: string, profile: Profile = "patient"): boolean {
  const c = core(textFor(item, profile))
  return c.length > 0 && coreOfReply(reply).includes(c)
}

/**
 * Duas regras de exibição que valem para qualquer resposta: a mesma instrução que vem de duas folhas aparece uma vez.
 * Bexiga cheia conta como mostrada se algum item de bexiga aparece; um remédio, se algum item com o mesmo princípio ativo aparece.
 */
function satisfied(item: Item, all: Item[], reply: string, profile: Profile): boolean {
  if (itemShown(item, reply, profile)) return true
  if (item.tipo === "bexiga") return all.some(o => o.tipo === "bexiga" && itemShown(o, reply, profile))
  if (item.medicamento) return all.some(o => o.medicamento?.principioAtivo === item.medicamento!.principioAtivo && itemShown(o, reply, profile))
  return false
}

/** Linhas da parte de preparo (antes de "Importante" ou "Situação da informação") que não correspondem a nenhum item do exame. */
export function linesWithoutItem(reply: string, items: Item[], profile: Profile = "patient"): string[] {
  const lines = reply.split("\n").map(l => l.trim()).filter(Boolean)
  // A parte de preparo termina no aviso de validação ou nas seções fixas (o que levar, chegada, contato, internado).
  const end = lines.findIndex(l => /^\*\*(importante|situa[cç][aã]o da informa[cç][aã]o|o que levar|contato|se o paciente estiver internado|medicamentos|antes de vir|restri[cç][oõ]es do servi[cç]o)/i.test(l) || /^se tiver outra d[uú]vida/i.test(l))
  const zone = lines.slice(1, end === -1 ? lines.length : end)
  const cores = items.flatMap(i => [core(i.texto), core(textFor(i, profile))]).filter(Boolean)
  return zone
    .filter(l => !/^\*\*[^*]+:\*\*$/.test(l)) // rótulo de seção sozinho, como "**Remédios do preparo:**"
    .filter(l => !/\(c[oó]digo: [A-Z0-9]+\)$/.test(l)) // nome do exame com o código AGHU, no perfil profissional
    .filter(l => !/^\*\*origem da informa/i.test(l))
    .filter(l => !ABSENT_PREPARATION.test(norm(l)) && !ABSENT_FASTING.test(norm(l)) && !ABSENT_BLADDER.test(norm(l)) && !UNRECONCILED_FASTING.test(norm(l))) // conferidos à parte, em checkReply
    .filter(l => !/^\*\*[^*]+\*\*.*:$/.test(l)) // frase de abertura em negrito que termina em dois-pontos
    .filter(l => {
      const c = core(l.replace(/^- /, "").replace(/^\*\*[^*]+:\*\*\s*/, ""))
      return c.length > 0 && !cores.some(ic => c.includes(ic))
    })
}

export type CheckOptions = { coverage: boolean; level: Level }

/** Confere uma resposta. `coverage` liga as checagens de itens; as de dose, marca e criança valem sempre. */
export function checkReply(exam: Pick<Exame, "sigla" | "nome" | "preparo_id">, profile: Profile, reply: string, opts: CheckOptions, items = itemsFor(exam)): Finding[] {
  const out: Finding[] = []
  const add = (check: string, detail: string, level: Level = opts.level) => out.push({ exam: exam.sigla, profile, check, detail, level })
  const r = norm(reply)

  // Valem para o catálogo inteiro, em qualquer caminho de resposta.
  if (profile === "patient") {
    const dose = r.match(DOSE)
    if (dose) add("dose-ao-paciente", `"${dose[0]}"`, "falha")
    const brand = BRANDS.find(b => new RegExp(`\\b${b}\\b`).test(r))
    if (brand) add("marca-ao-paciente", `"${brand}"`, "falha")
  }
  if (isChildExam(exam)) {
    const adult = r.match(/\b\d+\s*mg\b|\b\d+\s*comprimidos?\b/)
    if (adult) add("dose-de-adulto-em-exame-pediatrico", `"${adult[0]}"`, "falha")
  }
  if (!opts.coverage) return out

  const expected = expectedInGeneralAnswer(items, profile)
  for (const i of expected) {
    if (satisfied(i, expected, reply, profile)) continue
    add(i.indispensavel ? "item-indispensavel-ausente" : "item-ausente", i.id)
  }
  if (ABSENT_PREPARATION.test(r) && expected.length) add("aviso-de-ausencia-indevido", "diz que o preparo não está cadastrado, mas o exame tem itens")
  const fastingExpected = expected.some(i => i.tipo === "jejum")
  if (ABSENT_FASTING.test(r) && fastingExpected) add("aviso-de-ausencia-indevido", "diz que o jejum não está cadastrado, mas o exame tem jejum")
  if (/^tc_/.test(exam.preparo_id) && expected.length && !fastingExpected && !ABSENT_FASTING.test(r)) add("aviso-de-jejum-ausente", "tomografia sem jejum documentado e sem o aviso de que ele não está cadastrado")
  // Ressonância: o bloco de restrições, o jejum não reconciliado e o remédio sem folha (D-007).
  for (const f of restrictionsFor(exam)) if (!r.includes(norm(profile === "professional" ? f.textProfessional ?? f.text : f.text))) add("restricao-do-servico-ausente", f.id)
  if (exam.preparo_id === "rm_contraste") {
    if (!UNRECONCILED_FASTING.test(r)) add("jejum-nao-reconciliado-sem-aviso", "a RM com contraste precisa dizer que o jejum não foi reconciliado")
    const hours = r.match(/jejum de \d+ ?(h|horas)\b/)
    if (hours) add("jejum-nao-reconciliado-exibido", `"${hours[0]}"`)
  }
  const hidden = items.filter(i => !i.condicao && unsourcedIndispensable(i))
  for (const i of hidden) if (itemShown(i, reply, profile)) add("remedio-sem-folha-exibido", i.id)
  if (hidden.length && !/\bmedicamentos:/.test(r)) add("aviso-de-medicamentos-ausente", hidden.map(i => i.id).join(", "))
  const shown = items.filter(i => itemShown(i, reply, profile))
  if (shown.some(i => i.estado === "conflito-pendente") && !/diverg|a confirmar/.test(r)) add("conflito-sem-aviso", shown.filter(i => i.estado === "conflito-pendente").map(i => i.id).join(", "))
  if (expected.length && !/confirmad|validacao|udi pendente/.test(r)) add("sem-aviso-de-validacao-pendente", "a resposta não diz que as orientações aguardam confirmação")
  if (profile === "professional" && !isChildExam(exam)) {
    // A prohibition (class D, e.g. no skin medication before mammography) has no dose to show.
    for (const i of expected.filter(i => i.medicamento && i.medicamento.classe !== "D" && satisfied(i, expected, reply, profile))) {
      const same = expected.filter(o => o.medicamento?.principioAtivo === i.medicamento!.principioAtivo)
      if (!same.some(o => r.includes(norm(o.medicamento!.posologiaNaFonte)))) add("dose-da-folha-ausente-para-profissional", i.id)
    }
  }
  for (const l of linesWithoutItem(reply, items, profile)) add("linha-sem-item-de-origem", l)
  return out
}

/**
 * Coerência entre o item e a folha: todo número do texto e da posologia precisa estar no trecho literal.
 * Pega erro de transcrição (12h virar 8h, 3 comprimidos virar 2). Não pega omissão.
 */
export function itemSheetFindings(items = ITEMS): { id: string; detail: string }[] {
  const nums = (s: string) => [...norm(s).matchAll(/\d+/g)].map(m => String(Number(m[0])))
  const out: { id: string; detail: string }[] = []
  for (const i of items) {
    if (!i.fonte?.trecho || i.estado === "sem-fonte-documental") continue
    const inSheet = new Set(nums(i.fonte.trecho))
    const missing = [...new Set([...nums(i.texto), ...nums(i.medicamento?.posologiaNaFonte ?? "")])].filter(n => !inSheet.has(n))
    if (missing.length) out.push({ id: i.id, detail: `número(s) ${missing.join(", ")} fora do trecho da folha` })
    const when = momentFinding(i)
    if (when) out.push({ id: i.id, detail: when })
  }
  return out
}

const DAY_WORDS: Record<number, RegExp> = {
  1: /vespera|24 horas|dia anterior/,
  2: /antevespera|48 horas|dois dias|2 dias/,
  3: /tres dias|3 dias|72 horas/,
}
const AFTER_WORDS: Record<number, RegExp> = { 1: /dia seguinte|24 horas/, 2: /48 horas|dois dias|2 dias/ }

/**
 * O prazo em ISO 8601 (`momento`) precisa bater com o texto: é dele que o checklist do internado calcula as datas.
 * Confere -P1D/-P2D/-P3D (véspera, antevéspera, 3 dias), +P1D/+P2D, minutos (-PT30M) e horas de duração (PT12H).
 */
export function momentFinding(i: Pick<Item, "texto" | "momento">): string | undefined {
  const m = i.momento
  if (!m) return undefined
  const t = norm(i.texto)
  const nums = new Set([...t.matchAll(/\d+/g)].map(x => Number(x[0])))
  const before = m.inicio?.match(/^-P(\d+)D$/)
  if (before && DAY_WORDS[Number(before[1])] && !DAY_WORDS[Number(before[1])].test(t)) return `prazo ${m.inicio} sem correspondência no texto`
  const minutes = m.inicio?.match(/^-PT(\d+)M$/)
  if (minutes && !nums.has(Number(minutes[1]))) return `prazo ${m.inicio} sem correspondência no texto`
  const after = m.fim?.match(/^\+P(\d+)D$/)
  if (after && AFTER_WORDS[Number(after[1])] && !AFTER_WORDS[Number(after[1])].test(t)) return `fim ${m.fim} sem correspondência no texto`
  for (const d of [m.duracao, m.duracaoMin, m.duracaoMax]) {
    const h = d?.match(/^PT(\d+)H$/)
    if (h && !nums.has(Number(h[1]))) return `duração ${d} sem correspondência no texto`
  }
  return undefined
}

/** Chave estável de um achado, usada na lista de exceções conhecidas. */
export const findingKey = (f: Pick<Finding, "exam" | "profile" | "check" | "detail">) => `${f.exam}|${f.profile}|${f.check}|${f.detail}`

export type ExamResult = { exam: Pick<Exame, "sigla" | "nome" | "preparo_id">; group: string; hard: boolean; findings: Finding[] }

const table = (head: string[], rows: (string | number)[][]) =>
  [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map(r => `| ${r.map(c => String(c).replace(/\|/g, "\\|")).join(" | ")} |`)].join("\n")

/** Relatório em Markdown, sem data nem horário, para que seja igual a cada execução sobre a mesma versão. */
export function buildReport(results: ExamResult[], sheet: { id: string; detail: string }[], known: { chave: string; motivo: string }[]): string {
  const all = results.flatMap(r => r.findings)
  const hardFail = all.filter(f => f.level === "falha")
  const hardExams = results.filter(r => r.hard)
  const groups = [...new Set(hardExams.map(r => r.group))].sort()
  const before = results.filter(r => !r.hard && itemsFor(r.exam).length)
  const beforeGroups = [...new Set(before.map(r => r.group))].sort()
  const motive = new Map(known.map(k => [k.chave, k.motivo]))

  const out: string[] = []
  out.push("# Conferência das respostas contra o formato padronizado")
  out.push("")
  out.push("Gerado por `npm run answers:report`. Não edite à mão: o teste `lib/answer-conformance.test.ts` falha se este arquivo não corresponder à versão atual.")
  out.push("")
  out.push("## O que é conferido")
  out.push("")
  out.push("Para cada exame do catálogo, nos perfis paciente e profissional, o teste gera a resposta pelo caminho do seletor (o mesmo do site, sem modelo de linguagem) e a compara com `data/orientacoes-preparo.json`. O que se espera vem só dos dados; a conferência não usa o código que monta a resposta.")
  out.push("")
  out.push(table(["Checagem", "Onde vale", "O que reprova"], [
    ["dose-ao-paciente", "catálogo inteiro", "número com mg, gotas, comprimidos, vidros, caixas ou esquema \"de 8 em 8 h\" na resposta ao paciente"],
    ["marca-ao-paciente", "catálogo inteiro", "nome comercial (Dulcolax, Muvinlax, Polaramine…) na resposta ao paciente"],
    ["dose-de-adulto-em-exame-pediatrico", "catálogo inteiro, os dois perfis", "dose em mg ou comprimidos num exame pediátrico"],
    ["item-indispensavel-ausente / item-ausente", "exames que respondem pelo formato único", "item do exame (sem condição do paciente) que não aparece na resposta"],
    ["conflito-sem-aviso", "idem", "item de folhas divergentes mostrado sem dizer que as folhas divergem"],
    ["sem-aviso-de-validacao-pendente", "idem", "resposta que não avisa que as orientações aguardam confirmação"],
    ["dose-da-folha-ausente-para-profissional", "idem, perfil profissional, exames de adulto", "remédio mostrado sem a dose como está na folha (proibições, classe D, não têm dose)"],
    ["restricao-do-servico-ausente", "ressonância", "restrição do serviço (peso, idade, hemocromatose) que deveria ser lembrada e não aparece"],
    ["jejum-nao-reconciliado-sem-aviso / -exibido", "ressonância com contraste", "falta o aviso de jejum não reconciliado, ou aparece um jejum em horas do cadastro herdado"],
    ["remedio-sem-folha-exibido / aviso-de-medicamentos-ausente", "exames com remédio indispensável sem folha", "o remédio aparece, ou falta o aviso de medicamentos no lugar dele"],
    ["aviso-de-ausencia-indevido", "idem", "\"preparo não cadastrado\" num exame que tem itens, ou \"jejum não cadastrado\" num exame que tem jejum"],
    ["aviso-de-jejum-ausente", "idem, tomografia", "exame com itens, sem jejum documentado, que não avisa que o jejum não está cadastrado"],
  ]))
  out.push("")
  out.push("**O que a conferência não prova.** Ela compara a resposta com o item, não o item com a folha. A fidelidade do item à folha depende da revisão da UDI; a seção \"Coerência entre item e folha\" pega só números divergentes. O caminho com o modelo de linguagem (texto livre) é medido à parte, pelo `npm run eval:dev`.")
  out.push("")
  out.push("## Resumo")
  out.push("")
  out.push(table(["", "Quantidade"], [
    ["Exames do catálogo conferidos", results.filter(r => !r.exam.sigla.includes("-")).length],
    ["Exames sem código no catálogo conferidos pela mensagem (enema opaco, biópsia pulmonar)", results.filter(r => r.exam.sigla.includes("-")).length],
    ["Respostas conferidas (cada exame nos 2 perfis)", results.length * 2],
    ["Exames que já respondem pelo formato único", hardExams.length],
    ["Falhas encontradas", hardFail.length],
    ["Falhas sem exceção registrada", hardFail.filter(f => !motive.has(findingKey(f))).length],
  ]))
  out.push("")
  out.push("## Falhas")
  out.push("")
  if (!hardFail.length) out.push("Nenhuma.")
  else out.push(table(["Exame", "Perfil", "Checagem", "Detalhe", "Motivo registrado"], hardFail.map(f => [f.exam, f.profile, f.check, f.detail, motive.get(findingKey(f)) ?? "**sem exceção: a conferência falha**"])))
  out.push("")
  out.push("As exceções ficam em `evaluation/conferencia-excecoes.json`, cada uma com o motivo. Uma exceção que deixa de acontecer também reprova o teste, para a lista não envelhecer.")
  out.push("")
  out.push("## Exames que respondem pelo formato único")
  out.push("")
  out.push(table(["Grupo", "Exames", "Falhas"], groups.map(g => [g, hardExams.filter(r => r.group === g).length, hardExams.filter(r => r.group === g).flatMap(r => r.findings).filter(f => f.level === "falha").length])))
  out.push("")
  const unsourced = new Map<string, Set<string>>()
  for (const r of hardExams) for (const f of r.findings.filter(f => f.check === "linha-sem-item-de-origem")) {
    if (!unsourced.has(f.detail)) unsourced.set(f.detail, new Set())
    unsourced.get(f.detail)!.add(r.group)
  }
  out.push("**Frases da parte de preparo sem item de origem.** " + (unsourced.size ? "Estas frases aparecem na parte de preparo, mas não correspondem a nenhum item com fonte:" : "Nenhuma: toda frase da parte de preparo corresponde a um item com fonte."))
  if (unsourced.size) { out.push(""); out.push(table(["Frase", "Grupos"], [...unsourced].sort().map(([l, g]) => [l, [...g].sort().join(", ")]))) }
  out.push("")
  out.push("Fora da parte de preparo, as seções \"O que levar\", \"Quando chegar\" e \"Contato do setor\" ainda vêm do cadastro herdado (`data/preparos.json`, orientações gerais) e não têm item no formato único.")
  out.push("")
  out.push("## Antes da migração (só relatório)")
  out.push("")
  out.push("Estes exames têm itens no formato único, mas o chat ainda responde pelo caminho antigo. A busca é pelo texto do item: uma frase equivalente com outras palavras conta como ausente. Os números medem quanto a resposta atual se afasta do formato único e servem de linha de base para a migração, não como contagem de erros.")
  out.push("")
  out.push(table(["Grupo", "Exames", "Itens do formato único ausentes na resposta (por perfil)", "Frases sem item"], beforeGroups.map(g => {
    const rs = before.filter(r => r.group === g)
    const miss = new Map<string, Set<string>>()
    for (const f of rs.flatMap(r => r.findings).filter(f => /item-.*ausente/.test(f.check))) {
      if (!miss.has(f.detail)) miss.set(f.detail, new Set())
      miss.get(f.detail)!.add(f.profile === "patient" ? "paciente" : "profissional")
    }
    const lines = new Set(rs.flatMap(r => r.findings).filter(f => f.check === "linha-sem-item-de-origem").map(f => f.detail))
    return [g, rs.length, [...miss].sort().map(([id, p]) => `${id} (${[...p].sort().join(", ")})`).join("; ") || "—", lines.size]
  })))
  out.push("")
  out.push("## Coerência entre item e folha")
  out.push("")
  out.push("Duas regras. Todo número do texto e da dose de um item precisa aparecer no trecho literal da folha guardado no item. E o prazo em ISO 8601 (`momento`), que o checklist do internado usa para calcular datas, precisa bater com o texto: `-P1D` com véspera, `-P2D` com antevéspera ou 48 horas, `PT12H` com 12 horas.")
  out.push("")
  out.push(sheet.length ? table(["Item", "Achado", "Motivo registrado"], sheet.map(s => [s.id, s.detail, motive.get(`item|${s.id}|${s.detail}`) ?? "**sem exceção: a conferência falha**"])) : "Nenhum número divergente.")
  out.push("")
  return out.join("\n")
}
