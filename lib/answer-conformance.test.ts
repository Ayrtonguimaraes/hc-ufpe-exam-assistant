import { readFileSync, writeFileSync } from "node:fs"
import { beforeAll, describe, expect, it } from "vitest"
import { POST } from "@/app/api/chat/route"
import examesData from "@/data/exames.json"
import knownData from "@/evaluation/conferencia-excecoes.json"
import evidence from "@/data/documentary-evidence.json"
import { buildReport, checkReply, findingKey, ITEMS, itemSheetFindings, itemsFor, MIGRATED_GROUPS, type ExamResult, type Item } from "./answer-conformance"
import type { Exame, Profile } from "./types"

const exames = examesData as Exame[]
const known = (knownData as { excecoes: { chave: string; motivo: string }[] }).excecoes
const REPORT = new URL("../docs/conferencia-respostas.md", import.meta.url)
const PROFILES: Profile[] = ["patient", "professional"]

async function ask(body: Record<string, unknown>): Promise<string> {
  const res = await POST(new Request("http://localhost/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ history: [], ...body }) }))
  return (await res.json()).reply as string
}

describe("a conferência pega erro (respostas sabotadas)", () => {
  const exam = exames.find(e => e.sigla === "RXUR1")!
  let good: string
  beforeAll(async () => {
    delete process.env.GROQ_API_KEY
    delete process.env.CLAUDE_API_KEY
    good = await ask({ message: "qual o preparo?", profile: "patient", examSigla: "RXUR1" })
  })
  const fails = (reply: string, profile: Profile = "patient") => checkReply(exam, profile, reply, { coverage: true, level: "falha" }).filter(f => f.level === "falha")

  it("a resposta verdadeira da urografia passa", () => {
    expect(fails(good)).toEqual([])
  })
  it("sem o laxante indispensável, reprova", () => {
    const broken = good.split("\n").filter(l => !/bisacodil/i.test(l)).join("\n")
    expect(fails(broken).map(f => f.check)).toContain("item-indispensavel-ausente")
  })
  it("com a dose da folha para o paciente, reprova", () => {
    expect(fails(good.replace("bisacodil", "bisacodil, 3 comprimidos,")).map(f => f.check)).toContain("dose-ao-paciente")
  })
  it("quantidade para levar é aceita (D-002); quantidade para tomar reprova", () => {
    expect(fails(good.replace("bisacodil após", "bisacodil; trazer 1 caixa após")).map(f => f.check)).not.toContain("dose-ao-paciente")
    expect(fails(good.replace("bisacodil após", "bisacodil, tomar 2 envelopes, após")).map(f => f.check)).toContain("dose-ao-paciente")
  })
  it("com a marca para o paciente, reprova", () => {
    expect(fails(good.replace("bisacodil", "bisacodil (Dulcolax)")).map(f => f.check)).toContain("marca-ao-paciente")
  })
  it("uma frase de preparo inventada reprova como frase sem item de origem", () => {
    const invented = good.replace("**Remédios do preparo:**", "- Tomar dois litros de água na véspera.\n\n**Remédios do preparo:**")
    const lines = fails(invented).filter(f => f.check === "linha-sem-item-de-origem")
    expect(lines.map(f => f.detail)).toContain("- Tomar dois litros de água na véspera.")
  })
  it("sem o aviso de validação pendente, reprova", () => {
    expect(fails(good.replace(/\*\*Importante:\*\*.*\n/, "")).map(f => f.check)).toContain("sem-aviso-de-validacao-pendente")
  })
  it("um exame pediátrico com dose de adulto reprova nos dois perfis", () => {
    const child = exames.find(e => e.sigla === "RXURP")!
    for (const p of PROFILES) {
      const found = checkReply(child, p, "Tomar norfloxacino 400 mg de 12 em 12 horas.", { coverage: false, level: "falha" })
      expect(found.map(f => f.check)).toContain("dose-de-adulto-em-exame-pediatrico")
    }
  })
  it("tomografia de abdome com sedação mostrando só o jejum de 4 horas reprova", async () => {
    const abdSed = exames.find(e => e.sigla === "TCABS")!
    const real = await ask({ message: "qual o preparo?", profile: "patient", examSigla: "TCABS" })
    expect(checkReply(abdSed, "patient", real, { coverage: true, level: "falha" }).filter(f => f.level === "falha")).toEqual([])
    const broken = real.replace(/\*\*Jejum:\*\* O documento traz.*\n/, "**Jejum:** Jejum de 4 horas.\n")
    const checks = checkReply(abdSed, "patient", broken, { coverage: true, level: "falha" }).map(f => f.check)
    expect(checks).toContain("item-indispensavel-ausente")
    expect(checks).toContain("linha-sem-item-de-origem")
  })
  it("aviso de jejum não cadastrado num exame que tem jejum reprova; faltar o aviso também", async () => {
    const abd = exames.find(e => e.sigla === "TCABC")!
    const real = await ask({ message: "qual o preparo?", profile: "patient", examSigla: "TCABC" })
    const invented = real.replace("**Jejum:** Jejum de 4 horas.", "**Jejum:** Não tenho o jejum deste exame cadastrado. Confirme com o setor.")
    expect(checkReply(abd, "patient", invented, { coverage: true, level: "falha" }).map(f => f.check)).toContain("aviso-de-ausencia-indevido")
    const noFasting = exames.find(e => e.sigla === "TCL1C")!
    const realNoFasting = await ask({ message: "qual o preparo?", profile: "patient", examSigla: "TCL1C" })
    expect(checkReply(noFasting, "patient", realNoFasting, { coverage: true, level: "falha" }).filter(f => f.level === "falha")).toEqual([])
    const silent = realNoFasting.replace(/\*\*Jejum:\*\* Não tenho o jejum.*\n/, "")
    expect(checkReply(noFasting, "patient", silent, { coverage: true, level: "falha" }).map(f => f.check)).toContain("aviso-de-jejum-ausente")
  })
  it("ressonância com contraste: jejum em horas, antialérgico ao paciente e falta das restrições reprovam", async () => {
    const rm = exames.find(e => e.sigla === "RMCAB")!
    const real = await ask({ message: "qual o preparo?", profile: "patient", examSigla: "RMCAB" })
    expect(checkReply(rm, "patient", real, { coverage: true, level: "falha" }).filter(f => f.level === "falha")).toEqual([])
    const fasting = real.replace(/\*\*Jejum:\*\* o cadastro herdado.*\n/, "**Jejum:** Jejum de 4 horas.\n")
    expect(checkReply(rm, "patient", fasting, { coverage: true, level: "falha" }).map(f => f.check)).toEqual(expect.arrayContaining(["jejum-nao-reconciliado-sem-aviso", "jejum-nao-reconciliado-exibido"]))
    const drug = ITEMS.find(i => i.id === "rm-contraste-dexclorfeniramina")!
    const shownDrug = real.replace("**Medicamentos:**", `- ${drug.texto}\n\n**Medicamentos:**`)
    expect(checkReply(rm, "patient", shownDrug, { coverage: true, level: "falha" }).map(f => f.check)).toContain("remedio-sem-folha-exibido")
    const noLimits = real.replace(/\*\*Antes de vir:\*\*[\s\S]*?(?=\*\*O que levar)/, "")
    expect(checkReply(rm, "patient", noLimits, { coverage: true, level: "falha" }).map(f => f.check)).toContain("restricao-do-servico-ausente")
  })
  it("o texto de alergia do item e o do aviso disparado pela pergunta são iguais", () => {
    const item = ITEMS.find(i => i.id === "tc-contraste-reacao-previa")!
    const fact = (evidence as { facts: { id: string; text: string; textProfessional?: string }[] }).facts.find(f => f.id === "tc-contrast-allergy")!
    expect([item.texto, item.textoProfissional]).toEqual([fact.text, fact.textProfessional])
  })
  it("um prazo que não bate com o texto aparece na coerência", () => {
    const item = ITEMS.find(i => i.id === "rx-urografia-bisacodil")!
    expect(itemSheetFindings([{ ...item, momento: { inicio: "-P2D" } }]).map(f => f.detail)).toContain("prazo -P2D sem correspondência no texto")
    expect(itemSheetFindings([{ ...ITEMS.find(i => i.id === "rx-urografia-jejum")!, momento: { duracao: "PT8H" } }])).toHaveLength(1)
  })
  it("um número do item que não está na folha aparece na coerência", () => {
    const item = { ...ITEMS.find(i => i.id === "rx-urografia-jejum")! }
    expect(itemSheetFindings([{ ...item, texto: item.texto.replace("12", "8") }]).map(f => f.detail)).toContain("número(s) 8 fora do trecho da folha")
  })
})

describe("conferência das respostas do catálogo", () => {
  const results: ExamResult[] = []

  beforeAll(async () => {
    delete process.env.GROQ_API_KEY
    delete process.env.CLAUDE_API_KEY
    for (const exam of exames) {
      const hard = MIGRATED_GROUPS.includes(exam.preparo_id)
      const coverage = hard || itemsFor(exam).length > 0
      const findings = []
      for (const profile of PROFILES) {
        const reply = await ask({ message: "qual o preparo?", profile, examSigla: exam.sigla, examModalidade: exam.modalidade })
        findings.push(...checkReply(exam, profile, reply, { coverage, level: hard ? "falha" : "relatorio" }))
      }
      results.push({ exam, group: exam.preparo_id, hard, findings })
    }
    // Exames com folha de preparo mas sem código no catálogo: respondem pela mensagem, não pelo seletor.
    const enema = ITEMS.filter(i => /^rx_enema_opaco/.test(i.aplicaA.grupo ?? ""))
    const biopsy = ITEMS.filter(i => i.id.startsWith("tc-biopsia-pulmonar"))
    const extra: [Pick<Exame, "sigla" | "nome" | "preparo_id">, string, Item[], Profile[]][] = [
      // Ao paciente, o enema responde com um resumo e manda pedir a folha (as folhas divergem): confere só dose e marca.
      [{ sigla: "ENEMA-OPACO", nome: "enema opaco", preparo_id: "rx_enema_opaco" }, "qual o preparo do enema opaco?", enema, ["professional"]],
      [{ sigla: "BIOPSIA-PULMONAR", nome: "biópsia pulmonar guiada por tomografia", preparo_id: "tc_biopsia_pulmonar" }, "qual o preparo da biópsia pulmonar?", biopsy, PROFILES],
    ]
    for (const [exam, message, items, covered] of extra) {
      const findings = []
      for (const profile of PROFILES) {
        const reply = await ask({ message, profile })
        findings.push(...checkReply(exam, profile, reply, { coverage: covered.includes(profile), level: "falha" }, items))
      }
      results.push({ exam, group: exam.preparo_id, hard: true, findings })
    }
  }, 120_000)

  it("toda falha tem exceção registrada com motivo, e toda exceção ainda acontece", () => {
    const failures = results.flatMap(r => r.findings).filter(f => f.level === "falha").map(findingKey)
    const sheet = itemSheetFindings().map(s => `item|${s.id}|${s.detail}`)
    const found = [...failures, ...sheet].sort()
    expect(found).toEqual(known.map(k => k.chave).sort())
  })

  it("os grupos migrados continuam respondendo pelo formato único", () => {
    for (const g of MIGRATED_GROUPS) expect(results.some(r => r.group === g && r.hard)).toBe(true)
  })

  it("o relatório docs/conferencia-respostas.md está atualizado", () => {
    const report = buildReport(results, itemSheetFindings(), known)
    if (process.env.CONFORMANCE_WRITE) writeFileSync(REPORT, report)
    expect(readFileSync(REPORT, "utf8")).toBe(report)
  })
})
