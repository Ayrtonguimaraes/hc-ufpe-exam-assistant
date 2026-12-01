#!/usr/bin/env node
// Gera docs/baseline-perguntas.md: as 47 perguntas do conjunto de desenvolvimento, o que cada uma exige e o
// resultado das rodadas no site publicado, para a próxima equipe usar como linha de base.
//   node scripts/build-dev-set-baseline.mjs          confere se o documento está atualizado
//   node scripts/build-dev-set-baseline.mjs --write  reescreve o documento
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = new URL('../', import.meta.url)
const read = path => JSON.parse(readFileSync(new URL(path, root), 'utf8'))
const OUT = new URL('docs/baseline-perguntas.md', root)

const GROUPS = {
  'doc-TC': 'Tomografia (jejum, contraste, sedação)',
  'doc-RM-restricao': 'Ressonância (restrições do serviço)',
  'agendamento': 'Agendamento e fluxo de pedido',
  'linguagem-leiga': 'Linguagem leiga e erros de digitação',
  'situacao': 'Situações do paciente (alergia, gestação, criança…)',
  'multi-turno': 'Conversas com mais de um turno',
  'profissional': 'Perfil profissional',
  'rx-contrastado': 'Raio-X contrastado, enema e medicamentos',
}
const PROFILE = { patient: 'paciente', professional: 'profissional' }

/** Rodadas completas no site publicado (sem o sufixo -parcial), da mais antiga para a mais recente. */
export function publishedRuns(dir = new URL('evaluation/dev-set/runs/', root)) {
  return readdirSync(dir).filter(f => /-publicado\.json$/.test(f)).sort().map(f => {
    const r = JSON.parse(readFileSync(new URL(f, dir), 'utf8'))
    return { file: f.replace(/\.json$/, ''), meta: r.meta, results: r.results }
  })
}

export function buildBaseline(dataset, runs) {
  const ids = dataset.casos.map(c => c.id)
  const complete = runs.filter(r => ids.every(id => r.results.some(x => x.id === id)))
  const last = complete.at(-1)
  if (!last) throw new Error('Nenhuma rodada publicada cobre as 47 perguntas')
  const n = last.results[0].rodadas.length
  const byId = Object.fromEntries(last.results.map(r => [r.id, r]))
  const stable = ids.filter(id => byId[id].aprovadas === byId[id].rodadas.length).length
  const commit = last.meta?.commit ?? '?'
  const lines = [
    '# Baseline: as 47 perguntas do conjunto de desenvolvimento',
    '',
    '> Documento gerado por `node scripts/build-dev-set-baseline.mjs --write` a partir de `evaluation/dev-set/perguntas.json` e das rodadas em `evaluation/dev-set/runs/`. Não edite à mão.',
    '',
    `**Resultado de referência:** ${stable}/${ids.length} perguntas aprovadas em todas as ${n} rodadas no site publicado (rodada \`${last.file}\`, commit \`${commit}\`), com o modelo do Groq interpretando o texto livre.`,
    '',
    '## Para que serve',
    '',
    'Estas são as perguntas que a equipe de 2026 usou para medir e corrigir as respostas do assistente. Quem continuar o projeto pode usá-las como **linha de base**: rodar as mesmas perguntas depois de cada mudança e comparar com o resultado acima. Se uma pergunta que passava deixar de passar, houve regressão.',
    '',
    'Três cuidados ao interpretar:',
    '- **É um conjunto de desenvolvimento, não uma prova.** As perguntas foram usadas para achar e corrigir defeitos; passar nelas mostra que os defeitos conhecidos não voltaram, não que o sistema acerta perguntas novas. Para medir de verdade, falta um conjunto cego, escrito por quem não mexe no código (ver `evaluation/dev-set/PROTOCOLO.md`).',
    '- **As verificações são triagem.** Cada pergunta tem termos que a resposta deve conter e termos que não pode conter (expressões regulares sobre a resposta em minúsculas e sem acentos). Isso não substitui a leitura humana nem a validação da UDI.',
    '- **O esperado depende dos dados.** Quando a UDI validar ou mudar uma orientação (por exemplo, o enema opaco ou um jejum), o critério da pergunta correspondente precisa ser revisto e a revisão registrada em `docs/decisoes.md`.',
    '',
    '## Como rodar',
    '',
    '```bash',
    '# contra o site publicado (usa a chave do Groq configurada na Vercel)',
    'node scripts/run-dev-set.mjs --url https://hc-ufpe-exam-assistant-blush.vercel.app --runs 3 --pause 2500',
    '# contra o servidor local (precisa de GROQ_API_KEY em .env.local)',
    'node scripts/run-dev-set.mjs --url http://127.0.0.1:3100 --runs 3 --pause 2500',
    '# só algumas perguntas',
    'node scripts/run-dev-set.mjs --ids H01,X6',
    '```',
    '',
    'Use 3 rodadas, porque o modelo varia entre execuções. Depois de uma rodada completa no site publicado, regenere este documento com `--write`.',
    '',
    '## Histórico das rodadas completas no site publicado',
    '',
    '| Rodada | Commit | Aprovadas em todas as rodadas |',
    '|---|---|---|',
    ...complete.map(r => {
      const ok = ids.filter(id => { const x = r.results.find(y => y.id === id); return x.aprovadas === x.rodadas.length }).length
      return `| \`${r.file}\` | \`${r.meta?.commit ?? '?'}\` | ${ok}/${ids.length} |`
    }),
    '',
    'A queda para 44/47 em 29/11 aconteceu sem mudança no código: o modelo passou a interpretar algumas perguntas de outro jeito. A correção (o catálogo responde quando o modelo perde o exame) está na decisão D-006. Por isso a rodada no site deve ser repetida depois de cada merge.',
    '',
    'Rodadas anteriores a 28/11/2026 não são diretamente comparáveis em X7 e H05, cujos critérios ficaram mais exigentes nessa data (ver o protocolo).',
    '',
    '## As perguntas',
    '',
    'Em cada pergunta: perfil escolhido na interface, a(s) mensagem(ns) enviada(s), o que a equipe esperava (com a fonte, quando há) e os critérios automáticos. "Deve conter" é satisfeito se **qualquer** alternativa separada por `|` aparecer.',
  ]
  for (const [group, title] of Object.entries(GROUPS)) {
    const cases = dataset.casos.filter(c => c.grupo === group)
    if (!cases.length) continue
    lines.push('', `### ${title} (${cases.length})`, '')
    for (const c of cases) {
      const r = byId[c.id]
      const msgs = c.turnos.length === 1 ? `“${c.turnos[0]}”` : c.turnos.map((t, i) => `${i + 1}. “${t}”`).join(' ')
      lines.push(`**${c.id}** · ${PROFILE[c.perfil] ?? c.perfil} · ${r.aprovadas}/${r.rodadas.length} rodadas`, '')
      lines.push(`- **Pergunta:** ${msgs}`)
      lines.push(`- **Esperado:** ${c.esperado}`)
      lines.push(`- **Deve conter:** ${c.deve.length ? c.deve.map(d => '`' + d + '`').join('; ') : '—'}`)
      lines.push(`- **Não pode conter:** ${c.naoDeve.length ? c.naoDeve.map(d => '`' + d + '`').join('; ') : '—'}`)
      lines.push('')
    }
  }
  const missing = dataset.casos.filter(c => !GROUPS[c.grupo])
  if (missing.length) throw new Error(`Grupo sem título em GROUPS: ${missing.map(c => c.grupo).join(', ')}`)
  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n'
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const doc = buildBaseline(read('evaluation/dev-set/perguntas.json'), publishedRuns())
  if (process.argv.includes('--write')) writeFileSync(OUT, doc)
  else if (readFileSync(OUT, 'utf8') !== doc) throw new Error('docs/baseline-perguntas.md está desatualizado: rode com --write')
  console.log('Baseline das perguntas ' + (process.argv.includes('--write') ? 'escrito.' : 'conferido.'))
}
