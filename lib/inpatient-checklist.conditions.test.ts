import { expect, it } from "vitest"
import standard from "@/data/orientacoes-preparo.json"
import { buildInpatientChecklist, CHECKLIST_CONDITIONS } from "./inpatient-checklist"

it("toda condição usada nos dados tem regra explícita no checklist", () => {
  const used = [...new Set((standard as { itens: { condicao?: string }[] }).itens.map(i => i.condicao).filter((c): c is string => !!c))]
  expect(used.filter(c => !(c in CHECKLIST_CONDITIONS))).toEqual([])
})

it("tomografia sem preparo documentado avisa que não está cadastrado (não 'documentado só em parte')", () => {
  const c = buildInpatientChecklist("TCAAA", {})!
  expect(c.alerts.map(a => a.text).join(" ")).toMatch(/não está cadastrado/)
  expect(c.alerts.map(a => a.text).join(" ")).not.toMatch(/documentado só em parte/)
})
