import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { buildBaseline, publishedRuns } from './build-dev-set-baseline.mjs'

const dataset = JSON.parse(readFileSync(new URL('../evaluation/dev-set/perguntas.json', import.meta.url), 'utf8'))

it('docs/baseline-perguntas.md está atualizado com as perguntas e as rodadas publicadas', () => {
  const doc = buildBaseline(dataset, publishedRuns())
  expect(readFileSync(new URL('../docs/baseline-perguntas.md', import.meta.url), 'utf8')).toBe(doc)
  for (const c of dataset.casos) expect(doc).toContain(`**${c.id}**`)
})

it('sem rodada publicada que cubra todas as perguntas, o gerador recusa', () => {
  expect(() => buildBaseline(dataset, [])).toThrow(/Nenhuma rodada/)
})
