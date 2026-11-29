import { expect, it } from "vitest"
import preparos from "@/data/preparos.json"
import standard from "@/data/orientacoes-preparo.json"

// D-008: every preparation text lives in data/orientacoes-preparo.json. The groups in preparos.json keep only
// metadata (title, status, the "not registered" message) and the sector phones.
it("preparos.json não guarda texto de preparo: a orientação está só no formato único", () => {
  const groups = Object.entries((preparos as { preparos: Record<string, Record<string, unknown>> }).preparos)
  for (const [id, group] of groups) expect(Object.keys(group).filter(k => !["titulo", "status", "fallback", "fact_ids"].includes(k)), id).toEqual([])
  expect(Object.keys((preparos as { meta: Record<string, unknown> }).meta)).toEqual(["orientacoes_gerais"])
  expect(Object.keys((preparos as { meta: { orientacoes_gerais: Record<string, unknown> } }).meta.orientacoes_gerais)).toEqual(["telefones"])
})

it("orientações gerais, chegada e fluxo de raio-X estão no formato único", () => {
  const items = (standard as { itens: { id: string; aplicaA: { todos?: boolean }; tipo: string }[] }).itens
  expect(items.filter(i => i.aplicaA.todos && i.tipo === "levar").length).toBeGreaterThan(0)
  expect(items.filter(i => i.aplicaA.todos && i.tipo === "chegada")).toHaveLength(1)
  expect(items.filter(i => i.id.startsWith("rx-fluxo-")).length).toBeGreaterThan(0)
})
