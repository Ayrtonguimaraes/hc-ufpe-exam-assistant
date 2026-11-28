import { expect, it } from "vitest"
import { POST } from "@/app/api/chat/route"
import { generateMockResponse } from "./mock-response"

it("responder só 'pediátrica' à pergunta de esclarecimento escolhe a uretrocistografia pediátrica", () => {
  const first = generateMockResponse("qual o preparo da uretrocistografia?", "professional")
  const history = [{ role: "user" as const, content: "qual o preparo da uretrocistografia?" }, { role: "assistant" as const, content: first.reply }]
  const r = generateMockResponse("pediátrica", "professional", history)
  expect(r.reply).toMatch(/norfloxacino/)
  expect(r.reply).not.toMatch(/constipa/i)
})

it("internado de raio-X recebe o fluxo de raio-X, não o de TC e RM", async () => {
  delete process.env.GROQ_API_KEY
  const res = await POST(new Request("http://localhost/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message: "paciente internado vai fazer urografia excretora amanhã, o que precisa?", profile: "professional", history: [] }) }))
  const data = await res.json()
  expect(data.reply).toMatch(/Raio-X contrastado/)
  expect(data.reply).toMatch(/12 horas/)
  expect(data.reply).not.toMatch(/AngioTC|Ressonância — paciente internado/)
})
