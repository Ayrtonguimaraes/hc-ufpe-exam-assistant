import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { buildMedicationReport, validateAssociations, validateConflicts, validateItems, validateSources } from './verify-preparation-standard.mjs'

const read = path => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'))
const data = () => ({
  fontes: read('data/fontes.json'),
  standard: read('data/orientacoes-preparo.json'),
  inpatientFlow: read('data/inpatient-flow.json'),
  conflicts: read('data/conflitos.json'),
  exams: read('data/exames.json'),
  preparations: read('data/preparos.json').preparos,
  associations: read('data/exam-preparation-associations.json'),
})

describe('padrão de dados de preparo', () => {
  it('todas as fontes citadas nos arquivos de dados estão no registro único', () => {
    expect(() => validateSources(data())).not.toThrow()
  })

  it('os conflitos registrados são válidos', () => {
    expect(() => validateConflicts(data())).not.toThrow()
  })

  it('as associações da importação batem com exames.json; uma divergente reprova', () => {
    expect(() => validateAssociations(data())).not.toThrow()
    const d = data()
    d.associations.bindings['ultrassonografia:BPGUS'].preparo_id = 'us_abdômen'
    expect(() => validateAssociations(d)).toThrow(/BPGUS/)
  })

  it('os itens são válidos e o documento gerado está atualizado', () => {
    const d = data()
    expect(validateItems(d).length).toBeGreaterThan(0)
    expect(readFileSync(new URL('../docs/medicamentos-preparo.md', import.meta.url), 'utf8')).toBe(buildMedicationReport(d))
  })

  it('as folhas escaneadas de 09/11 estão representadas', () => {
    const used = new Set(data().standard.itens.flatMap(i => [i.fonte, ...(i.fontesAdicionais ?? [])].map(f => f.id)))
    expect(used).toContain('exames-escaneados')
    expect(used).toContain('scanned-2026-11-09')
  })

  it.each([
    ['sigla inexistente', i => { i.aplicaA = { exames: ['NAOEXISTE'] } }, /Sigla inexistente/],
    ['fonte não registrada', i => { i.fonte.id = 'desconhecida' }, /Fonte inválida/],
    ['prazo fora do ISO 8601', i => { i.momento = { inicio: 'véspera' } }, /ISO 8601/],
    ['medicamento classe A não indispensável', i => { i.indispensavel = false }, /Classe A/],
    ['sem trecho literal', i => { i.fonte.trecho = '' }, /Trecho literal/],
  ])('rejeita %s', (_, mutate, error) => {
    const d = data()
    mutate(d.standard.itens.find(i => i.id === 'rx-uretro-norfloxacino'))
    expect(() => validateItems(d)).toThrow(error)
  })

  it('rejeita fonte citada por outro arquivo e ausente do registro', () => {
    const d = data()
    delete d.fontes.sources['checklist-internos']
    expect(() => validateSources(d)).toThrow(/checklist-internos/)
  })
})

it('o documento de revisão da UDI está atualizado com os dados', async () => {
  const { buildReview } = await import('./build-udi-review.mjs')
  const d = data()
  const doc = buildReview({ standard: d.standard, conflicts: d.conflicts, fontes: d.fontes, exams: d.exams, preparations: d.preparations })
  expect(readFileSync(new URL('../docs/revisao-udi-medicamentos.md', import.meta.url), 'utf8')).toBe(doc)
  expect(doc).toMatch(/norfloxacino/)
  expect(doc).toMatch(/Qual vale\?/)
})

function conflictFixture() {
  return {
    fontes: { sources: { scan: { title: 'Folha', kind: 'folha-escaneada', sha256: '146d1fb27928c0298caf345ce15201e7c48e9a720ad5ff19863f736f9b140d10' } } },
    preparations: { prep: {} },
    conflicts: {
      version: 1,
      conflitos: [{
        id: 'conflict',
        preparo_ids: ['prep'],
        status: 'pending-udi',
        linearIssue: 'PRO-34',
        alternatives: [
          { sourceId: 'scan', locator: 'página 1', quote: 'Jejum de 6h', text: 'Jejum de 6h.' },
          { sourceId: 'scan', locator: 'página 2', quote: 'Sem preparo', text: 'Sem preparo.' },
        ],
      }],
    },
  }
}

describe('validação documental de conflitos', () => {
  it('aceita um conflito pendente com fontes e preparos conhecidos', () => {
    expect(validateConflicts(conflictFixture())).toBeUndefined()
  })

  it.each([
    ['ausente', undefined],
    ['vazio', ''],
    ['curto', 'abc123'],
    ['longo', 'a'.repeat(65)],
    ['não hexadecimal', 'g'.repeat(64)],
    ['tipo inválido', 123],
  ])('rejeita hash de fonte %s', (_name, hash) => {
    const input = conflictFixture()
    input.fontes.sources.scan.sha256 = hash
    expect(() => validateConflicts(input)).toThrow(/SHA-256/)
  })

  it.each([
    '146d1fb27928c0298caf345ce15201e7c48e9a720ad5ff19863f736f9b140d10',
    '146D1FB27928C0298CAF345CE15201E7C48E9A720AD5FF19863F736F9B140D10',
  ])('aceita hash SHA-256 hexadecimal válido %s', hash => {
    const input = conflictFixture()
    input.fontes.sources.scan.sha256 = hash
    expect(() => validateConflicts(input)).not.toThrow()
  })

  it('aceita resolução com decisão e data registradas', () => {
    const input = conflictFixture()
    Object.assign(input.conflicts.conflitos[0], { status: 'resolvido', decision: 'Decisão documentada da UDI', resolvedAt: '2026-11-09' })
    expect(() => validateConflicts(input)).not.toThrow()
  })

  it.each([
    ['ID duplicado', input => input.conflicts.conflitos.push(structuredClone(input.conflicts.conflitos[0]))],
    ['ID vazio', input => input.conflicts.conflitos[0].id = ' '],
    ['preparo inexistente', input => input.conflicts.conflitos[0].preparo_ids = ['missing']],
    ['preparos ausentes', input => delete input.conflicts.conflitos[0].preparo_ids],
    ['preparos vazios', input => input.conflicts.conflitos[0].preparo_ids = []],
    ['fonte inexistente', input => input.conflicts.conflitos[0].alternatives[0].sourceId = 'missing'],
    ['estado inválido', input => input.conflicts.conflitos[0].status = 'approved'],
    ['versão inválida', input => input.conflicts.version = 2],
    ['lista ausente', input => delete input.conflicts.conflitos],
    ['menos de duas alternativas pendentes', input => input.conflicts.conflitos[0].alternatives.pop()],
    ['alternativas ausentes', input => delete input.conflicts.conflitos[0].alternatives],
    ['decisão ausente', input => Object.assign(input.conflicts.conflitos[0], { status: 'resolvido', resolvedAt: '2026-11-09' })],
    ['data ausente', input => Object.assign(input.conflicts.conflitos[0], { status: 'resolvido', decision: 'UDI' })],
    ...['sourceId', 'locator', 'quote', 'text'].map(field => [`alternativa sem ${field}`, input => input.conflicts.conflitos[0].alternatives[0][field] = ' ']),
  ])('rejeita %s', (_name, mutate) => {
    const input = conflictFixture()
    mutate(input)
    expect(() => validateConflicts(input)).toThrow(/conflito|alternativa/i)
  })
})
