import { describe, expect, it } from "vitest"
import examesData from "@/data/exames.json"
import preparosData from "@/data/preparos.json"
import { composeAnswer } from "./answer-composer"
import { answerItems, STANDARD_GROUPS } from "./standard-answer"
import type { Exame, PreparosFile } from "./types"

const exams = examesData as Exame[]
const preparations = preparosData as PreparosFile
const ask = (sigla: string, question = "Qual o preparo?", profile: "patient" | "professional" = "patient") =>
  composeAnswer(question, [exams.find(e => e.sigla === sigla)!], preparations, profile)!
const DOSE = /\b\d+\s*mg\b|\b\d+\s*gotas\b|\b\d+\s*comprimidos?\b|de \d+ em \d+ horas|dulcolax|ducolax|luftal|laxol|buscop/i

describe("chat respondendo pelo formato padronizado (folhas escaneadas e preparos com remédio)", () => {
  it("todos os exames dos grupos migrados respondem ao paciente sem dose, esquema ou nome comercial", () => {
    // Tomography has exams with no documented guidance at all: those keep the "not registered" answer.
    const migrated = exams.filter(e => STANDARD_GROUPS.has(e.preparo_id) && answerItems(e).length > 0)
    expect(migrated.length).toBeGreaterThan(10)
    for (const e of migrated) {
      // As the picker does, the question carries the exam name (otherwise "com ou sem sedação?" is asked first).
      const r = ask(e.sigla, `Qual o preparo? ${e.nome}`)
      expect(r.reply, e.sigla).not.toMatch(DOSE)
      expect(r.sources[0].evidenceStatus, e.sigla).toBe("documentary-only")
      expect(r.sources[0].evidence!.every(f => f.validation === "pending-udi" && f.quote.length > 0), e.sigla).toBe(true)
    }
  })

  it("urografia mostra a dieta da véspera, o jejum de 12 horas e o laxante, com a página da folha como evidência", () => {
    const r = ask("RXUR1")
    expect(r.reply).toMatch(/jantar leve/)
    expect(r.reply).toMatch(/Jejum absoluto de 12 horas/)
    expect(r.reply).toMatch(/bisacodil/)
    expect(r.sources[0].evidence!.map(f => f.locator)).toContain("p4")
  })

  it("uretrocistografia diz que é antibiótico com receita, sem dose; no exame pediátrico, a dose é do médico", () => {
    const adult = ask("RXURE").reply
    expect(adult).toMatch(/antibiótico norfloxacino/)
    expect(adult).toMatch(/precisa de receita/)
    expect(adult).not.toMatch(/400/)
    expect(ask("RXURP").reply).toMatch(/dose para criança é definida pelo médico/)
  })

  it("o profissional vê a dose da folha, a classe e a fonte", () => {
    const r = ask("RXURE", "Qual o preparo?", "professional").reply
    expect(r).toMatch(/na fonte: 400 mg de 12 em 12 horas por 3 dias/)
    expect(r).toMatch(/classe A, exige receita/)
    expect(r).toMatch(/PREPAROS_EXAMES DE RAIO X CONTRASTADOS\.pdf, p5/)
  })

  it("ultrassom de abdome mostra as duas folhas de jejum e manda confirmar; bexiga só no abdome total pelo documento geral", () => {
    const total = ask("USABT").reply
    expect(total).toMatch(/divergem.*8 horas.*4 a 6 horas/)
    expect(total).toMatch(/Comparecer com a bexiga cheia/)
    const superior = ask("USABD").reply
    expect(superior).not.toMatch(/Comparecer com a bexiga cheia/)
    expect(superior).toMatch(/folha do hospital ainda a confirmar/)
  })

  it("pergunta só de jejum traz só o jejum, com a evidência do jejum", () => {
    const r = ask("USAR", "Qual o jejum?")
    expect(r.reply).toMatch(/Jejum de 8 horas/)
    expect(r.reply).not.toMatch(/feijão|simeticona/)
    expect(r.sources[0].evidence!.map(f => f.topic)).toEqual(["jejum"])
  })

  it("Doppler renal mostra a dieta da véspera e o jejum de 8 horas", () => {
    const r = ask("USAR").reply
    expect(r).toMatch(/feijão/)
    expect(r).toMatch(/Jejum de 8 horas/)
  })

  it("todos os exames do grupo de esôfago e do trânsito trazem o jejum de 6 horas", () => {
    for (const sigla of ["RXESO", "RXEED", "RXTXC", "RXDEG", "RXTDE", "RXTIN"]) expect(ask(sigla).reply, sigla).toMatch(/[Jj]ejum de 6 horas/)
  })
})

describe("exames com folha e sem código no catálogo", () => {
  // D-011: adult preparation from the scanned sheet p4 (= the hospital's published PDF); a child gets no instructions.
  it("enema opaco: adulto recebe o preparo da folha e o aviso para criança, nunca outro exame", async () => {
    const { noCatalogExamAnswer } = await import("./standard-answer")
    const r = noCatalogExamAnswer("vou fazer enema opaco, como me preparo?", "patient")!
    expect(r.reply).toMatch(/preparo para adulto/)
    expect(r.reply).toMatch(/jejum absoluto de 12 horas/)
    expect(r.reply).toMatch(/Se o exame for para uma criança:\*\* este preparo não vale/)
    expect(r.reply).toMatch(/2126 3872/)
    expect(r.reply).not.toMatch(/tomografia|\d+\s*comprimidos|gotas|vidro|Laxol|Ducolax|Dulcolax|simeticona/i)
    expect(r.sources[0].evidence.map(e => e.factId)).toEqual(["rx-enema-v2-dieta", "rx-enema-v2-laxantes", "rx-enema-v2-jejum"])
    const pro = noCatalogExamAnswer("enema opaco preparo", "professional")!
    expect(pro.reply).toMatch(/Exames escaneados\.pdf, p4; PREPAROENEMAOPACOsite\.pdf/)
    expect(pro.reply).toMatch(/4 comprimidos de Ducolax/)
    expect(pro.reply).toMatch(/Outra folha para adulto.*simeticona/)
    expect(pro.reply).toMatch(/Se o paciente for criança:.*A partir de 7 anos.*jejum de 6 horas/)
  })

  it("enema opaco em criança: não dá instruções ao paciente, mostra as duas folhas ao profissional", async () => {
    const { noCatalogExamAnswer } = await import("./standard-answer")
    for (const q of ["meu filho de 5 anos vai fazer enema opaco, qual o preparo?", "enema opaco em criança, precisa de jejum?", "minha bebê de 10 meses vai fazer enema opaco"]) {
      const r = noCatalogExamAnswer(q, "patient")!
      expect(r.reply, q).toMatch(/não concordam/)
      expect(r.reply, q).toMatch(/Não use o preparo de adulto/)
      expect(r.reply, q).not.toMatch(/12 horas|bisacodil|antevéspera/i)
    }
    const pro = noCatalogExamAnswer("enema opaco em criança de 8 anos", "professional")!
    expect(pro.reply).toMatch(/criança não precisa realizar preparo/)
    expect(pro.reply).toMatch(/1 comprimido às 20h da antevéspera/)
    expect(pro.reply).not.toMatch(/jejum absoluto de 12 horas/)
  })

  it("enema opaco: idade adulta prevalece sobre 'filho'; 'e se for criança?' continua a conversa do enema", async () => {
    const { noCatalogExamAnswer, enemaChild } = await import("./standard-answer")
    expect(noCatalogExamAnswer("meu filho de 30 anos vai fazer enema opaco", "patient")!.reply).toMatch(/preparo para adulto/)
    expect(enemaChild("paciente de 17 anos")).toBe(true)
    expect(enemaChild("paciente de 18 anos")).toBe(false)
    const history = [{ role: "user" as const, content: "qual o preparo do enema opaco?" }, { role: "assistant" as const, content: "..." }]
    expect(noCatalogExamAnswer("e se for criança?", "patient", history)!.reply).toMatch(/não concordam/)
    expect(noCatalogExamAnswer("e se for criança?", "patient")).toBeNull()
    expect(noCatalogExamAnswer("e para tomografia de abdome em criança, qual o jejum?", "patient", [{ role: "user", content: "ultrassom de abdome" }])).toBeNull()
  })

  it("biópsia pulmonar guiada por TC responde pela folha, com o contato da unidade especializada", async () => {
    const { noCatalogExamAnswer } = await import("./standard-answer")
    const r = noCatalogExamAnswer("biópsia pulmonar guiada por tomografia, como funciona?", "patient")!
    expect(r.reply).toMatch(/segundas-feiras/)
    expect(r.reply).toMatch(/até as 7h/)
    expect(r.reply).toMatch(/2126-3889/)
    expect(r.reply).not.toMatch(/Laécio/)
  })
})

describe("grupo com mais de um código", () => {
  it("as duas urografias e o grupo de esôfago respondem pelo formato padronizado mesmo quando a busca acha os dois", () => {
    const uro = composeAnswer("urografia precisa de jejum?", exams.filter(e => ["RXUR1", "RXUR4"].includes(e.sigla)), preparations, "patient")!
    expect(uro.reply).toMatch(/Jejum absoluto de 12 horas/)
    expect(uro.sources.every(s => s.evidenceStatus === "documentary-only")).toBe(true)
    const eso = composeAnswer("exame de esôfago, qual o jejum?", exams.filter(e => ["RXESO", "RXEED"].includes(e.sigla)), preparations, "patient")!
    expect(eso.reply).toMatch(/Jejum de 6 horas/)
  })

  it("clister opaco é o enema", async () => {
    const { noCatalogExamAnswer } = await import("./standard-answer")
    expect(noCatalogExamAnswer("clister opaco preparo", "patient")!.reply).toMatch(/enema opaco/i)
  })
})

describe("pergunta só de jejum em exame sem jejum nas folhas", () => {
  it.each(["RXURE", "RXMM1", "USAPU"])("%s diz que o jejum não está cadastrado, em vez de responder vazio", sigla => {
    const exam = exams.find(e => e.sigla === sigla)!
    const r = composeAnswer(`precisa de jejum? ${exam.nome}`, [exam], preparations, "patient", "precisa de jejum?")!
    expect(r.reply).toMatch(/Não tenho o jejum deste exame cadastrado/)
  })
})

it("densitometria: só jejum, que vem do cadastro herdado, não é apresentado como documento do hospital", () => {
  const exam = exams.find(e => e.sigla === "RXDOS")!
  const r = composeAnswer(`precisa de jejum? ${exam.nome}`, [exam], preparations, "patient", "precisa de jejum?")!
  expect(r.reply).toMatch(/estas são as informações cadastradas/)
  expect(r.reply).toMatch(/Elas vêm do cadastro herdado do projeto/)
  const full = composeAnswer(`qual o preparo? ${exam.nome}`, [exam], preparations, "patient", "qual o preparo?")!
  expect(full.reply).toMatch(/Parte delas vem do cadastro herdado/)
})
