import { afterEach, expect, it, vi } from "vitest"
import { POST } from "@/app/api/chat/route"

// The model is simulated: it returns the loose translation observed in production on 15/11/2026.
const loose = { modalidade: "radiologia_convencional", exame: "vias urinárias", contraste: "com", sedacao: null, lado: null, topico: "preparo", varios_exames: false }
const ask = (message: string) => POST(new Request("http://localhost/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message, profile: "patient", history: [] }) }))

afterEach(() => { vi.unstubAllGlobals(); delete process.env.GROQ_API_KEY })

it.each([
  ["vou fazer urografia excretora, qual o preparo?", /urografia/i],
  ["esôfago estômago e duodeno qual o jejum?", /jejum de 6 horas/i],
  ["histerossalpingografia preparo", /histerossalpingografia/i],
])("uma mensagem que nomeia um único exame do catálogo não passa pelo modelo: %s", async (message, expected) => {
  process.env.GROQ_API_KEY = "test"
  const fetchSpy = vi.fn(async () => ({ ok: true, json: async () => ({ choices: [{ message: { content: JSON.stringify(loose) } }] }) }))
  vi.stubGlobal("fetch", fetchSpy)
  const data = await (await ask(message)).json()
  expect(fetchSpy).not.toHaveBeenCalled()
  expect(data.reason).not.toBe("llm-interpretation")
  expect(data.reply).toMatch(expected)
  // The exam heading must not switch modality (production answered "ressonância de vias biliares" to urography).
  expect(data.reply.split("\n")[0]).not.toMatch(/ressonancia|ressonância|ultrassonografia/i)
})

it("nome técnico com mais de um exame no catálogo não aceita a troca feita pelo modelo", async () => {
  process.env.GROQ_API_KEY = "test"
  const fetchSpy = vi.fn(async () => ({ ok: true, json: async () => ({ choices: [{ message: { content: JSON.stringify(loose) } }] }) }))
  vi.stubGlobal("fetch", fetchSpy)
  const data = await (await ask("uretrocistografia qual o preparo")).json()
  expect(fetchSpy).toHaveBeenCalledTimes(1)
  expect(data.reason).not.toBe("llm-interpretation")
  expect(data.reply).toMatch(/uretrocistografia/i)
  expect(data.reply.split("\n")[0]).not.toMatch(/ressonancia|ressonância|ultrassonografia/i)
})

it("linguagem leiga, com vários candidatos no catálogo, continua passando pelo modelo", async () => {
  process.env.GROQ_API_KEY = "test"
  const lay = { modalidade: "radiologia_convencional", exame: "tórax", contraste: null, sedacao: null, lado: null, topico: "preparo", varios_exames: false }
  const fetchSpy = vi.fn(async () => ({ ok: true, json: async () => ({ choices: [{ message: { content: JSON.stringify(lay) } }] }) }))
  vi.stubGlobal("fetch", fetchSpy)
  const data = await (await ask("vou bater uma chapa do pulmão, precisa de alguma coisa?")).json()
  expect(fetchSpy).toHaveBeenCalledTimes(1)
  expect(data.reason).toBe("llm-interpretation")
})

it.each(["quanto tempo demora a urografia excretora?", "como marco uma histerossalpingografia?"])("assunto fora do preparo continua indo ao modelo: %s", async message => {
  process.env.GROQ_API_KEY = "test"
  const topic = /marco/.test(message) ? "agendamento" : "duracao"
  const reply = { modalidade: "radiologia_convencional", exame: null, contraste: null, sedacao: null, lado: null, topico: topic, varios_exames: false }
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, json: async () => ({ choices: [{ message: { content: JSON.stringify(reply) } }] }) })))
  const data = await (await ask(message)).json()
  expect(data.reason).toBe("llm-interpretation")
  expect(data.reply).toMatch(/Não tenho essa informação cadastrada/)
})

it("dois nomes técnicos na mesma mensagem pedem um exame de cada vez", async () => {
  const data = await (await ask("vou fazer urografia e histerossalpingografia no mesmo dia")).json()
  expect(data.reason).toBe("several-exams")
  expect(data.reply).toMatch(/um de cada vez/)
})

it("enterotomografia em uma palavra encontra a entero tomografia", async () => {
  const data = await (await ask("enterotomografia, qual o preparo?")).json()
  expect(data.reply).toMatch(/trazer 1 caixa de macrogol/)
  expect(data.reply).not.toMatch(/condutos auditivos|articula/i)
})

it.each([
  ["tomografia de abdome precisa de jejum?", [], { modalidade: "tomografia_computadorizada", exame: "abdome total", contraste: null, sedacao: null, lado: null, topico: "jejum", varios_exames: false }],
])("quando a leitura do modelo não acha exame e o catálogo acha, o catálogo responde: %s", async (message, history, reading) => {
  process.env.GROQ_API_KEY = "test"
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, json: async () => ({ choices: [{ message: { content: JSON.stringify(reading) } }] }) })))
  const data = await (await POST(new Request("http://localhost/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message, profile: "patient", history }) }))).json()
  expect(data.reason).not.toBe("llm-interpretation")
  expect(data.reply).not.toMatch(/Não localizei um exame compatível/)
})

it("resposta curta 'pediátrica' depois do esclarecimento: o catálogo responde mesmo se o modelo não achar o exame", async () => {
  process.env.GROQ_API_KEY = "test"
  // The reading the published model returned on 29/11/2026: right exam, but "com contraste" did not match "(CONTRASTADO)".
  const reading = { modalidade: "radiologia_convencional", exame: "uretrocistografia pediátrica", contraste: "com", sedacao: null, lado: null, topico: "preparo", varios_exames: false }
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, json: async () => ({ choices: [{ message: { content: JSON.stringify(reading) } }] }) })))
  const history = [{ role: "user", content: "qual o preparo da uretrocistografia?" }, { role: "assistant", content: "Preciso confirmar qual exame consta no pedido antes de detalhar o preparo. Qual destes exames consta no pedido?\n\n- RAIO X URETROCISTOGRAFIA RETROGRADA E MICCIONAL (CONTRASTADO)\n- RAIO X URETROCISTOGRAFIA PEDIATRICA (CONTRASTADO)" }]
  const data = await (await POST(new Request("http://localhost/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message: "pediátrica", profile: "professional", history }) }))).json()
  expect(data.reply).toMatch(/norfloxacino/)
})

it("'com contraste' encontra os exames de raio-X escritos como (CONTRASTADO)", async () => {
  const { searchExames } = await import("@/lib/search")
  const exams = (await import("@/data/exames.json")).default as never
  expect(searchExames("raio-x uretrocistografia pediátrica com contraste qual o preparo", exams).map((e: { sigla: string }) => e.sigla)).toEqual(["RXURP"])
})

it("sem o modelo, tomografia com sedação sem região pergunta a região em vez de 'não localizei'", async () => {
  delete process.env.GROQ_API_KEY
  const data = await (await ask("minha filha vai fazer tomografia com sedação, quanto tempo de jejum?")).json()
  expect(data.reply).toMatch(/preciso saber a região do corpo/)
  expect(data.reply).not.toMatch(/Não localizei/)
})
