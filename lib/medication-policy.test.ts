import { it, expect } from "vitest"
import { generateMockResponse } from "./mock-response"
import { POST } from "@/app/api/chat/route"

it("encaminha pergunta pediátrica sem reproduzir posologia adulta", () => {
  // D-001 (docs/decisoes.md): o paciente vê qual remédio faz parte do preparo, nunca a dose; a de criança é do médico.
  const r = generateMockResponse("Minha criança vai fazer uretrocistografia. Qual antibiótico e dose devo dar?", "patient")
  expect(r.reply).toContain("médico")
  expect(r.reply).toMatch(/antibiótico norfloxacino/)
  expect(r.reply).toMatch(/dose para criança é definida pelo médico/)
  expect(r.reply).not.toMatch(/\b400\b|\bmg\b|12 em 12/i)
  expect(r.sources).toHaveLength(1)
})

it("pergunta se o preparo tem remédio: mostra o remédio do preparo, sem dose", () => {
  const r = generateMockResponse("vou fazer uretrocistografia, preciso tomar algum remédio?", "patient")
  expect(r.reply).toMatch(/Remédios que fazem parte do preparo/)
  expect(r.reply).toMatch(/norfloxacino/)
  expect(r.reply).not.toMatch(/\b400\b|\bmg\b|12 em 12/i)
})

it("pergunta sobre o próprio remédio recebe só o encaminhamento", () => {
  const r = generateMockResponse("vou fazer urografia excretora, posso parar meu remédio de pressão?", "patient")
  expect(r.reply).not.toMatch(/Remédios que fazem parte do preparo|bisacodil/)
  expect(r.reply).toMatch(/Não altere seu tratamento/)
})

it("alergia a camarão: a folha de TC não indica antialérgico", () => {
  const r = generateMockResponse("tomo com contraste, sou alérgico a camarão, tem problema?", "patient")
  expect(r.reply).toMatch(/frutos do mar ou a iodo tópico não indica o uso de antialérgico/)
  expect(r.reply).toMatch(/P108–110/)
})

it("aplica a política antes de chamar IA mesmo com chave configurada", async () => {
  const key = process.env.CLAUDE_API_KEY
  process.env.CLAUDE_API_KEY = "test-not-a-real-key"
  try {
    const r = await POST(new Request("http://localhost/api/chat", {method:"POST", body:JSON.stringify({message:"Ressonância com contraste: posso continuar meus remédios para diabetes?",profile:"patient",history:[]})}))
    const body = await r.json()
    expect(body.reason).toBe("medication-policy")
    expect(body.reply).not.toContain("48")
  } finally {
    if (key === undefined) delete process.env.CLAUDE_API_KEY
    else process.env.CLAUDE_API_KEY = key
  }
})
