# Números do projeto

Ficha única com os números usados no relatório, na apresentação e na documentação de entrega. Valores conferidos em 01/12/2026 sobre a `main` no commit `b72b807` (depois dos PRs #37 e #38); revistos em 06/12/2026 na `main` `410e5c8`, que difere só em documentação. Quem atualizar um número deve atualizar também esta ficha, com a data e o comando.

> Nenhum destes números é homologação clínica. Eles medem o sistema contra os dados cadastrados; a validação das orientações continua com a UDI.

## Dados

| O quê | Valor | Como conferir |
|---|---|---|
| Exames no catálogo (`data/exames.json`) | 814, em 7 modalidades | `npm run ingest:check` |
| Grupos de preparo (`data/preparos.json`) | 23 | `data/preparos.json` |
| Itens de preparo na fonte única (`data/orientacoes-preparo.json`) | 102 | `npm run data:check` |
| Itens com folha do hospital, validação da UDI pendente | 53 | `npm run data:check` |
| Itens em conflito entre folhas | 17 | `npm run data:check` |
| Itens herdados do cadastro antigo, sem folha localizada | 32 | `npm run data:check` |
| Itens sobre medicamentos (indispensáveis, classe A) | 20 (10) | `npm run data:check` |
| Restrições disparadas pela pergunta (`gatilho`) | 8 | `data/orientacoes-preparo.json` |
| Orientações gerais, válidas para todos os exames | 6 | `data/orientacoes-preparo.json` |
| Fontes registradas (`data/fontes.json`) | 12, das quais 11 com o hash do arquivo original (o cadastro herdado não tem arquivo) | `npm run data:check` |
| Conflitos entre folhas à espera da UDI (`data/conflitos.json`) | 4 | `npm run data:check` |

## Cobertura

| Modalidade | Exames | Com preparo específico |
|---|---|---|
| Tomografia | 259 | 202 |
| Ressonância magnética | 193 | 193 |
| Raio-X | 212 | 204 |
| Ultrassonografia | 108 | 6 |
| Mamografia | 6 | 5 |
| Densitometria óssea | 4 | 4 |
| Medicina nuclear | 32 | 0 |
| **Total** | **814** | **614** |

Os 200 exames sem preparo específico recebem só as orientações gerais e o aviso de que o preparo não está cadastrado, com o telefone do setor. Nenhum recebe preparo inventado. Além do catálogo, o enema opaco e a biópsia pulmonar guiada por TC têm folha de preparo, mas nenhum código no catálogo recebido.

## Qualidade das respostas

| O quê | Valor | Como conferir |
|---|---|---|
| Respostas conferidas automaticamente contra os dados | 1.634 (814 exames × 2 perfis, mais enema e biópsia) | `npm run answers:check` e `docs/conferencia-respostas.md` |
| Exames sob conferência obrigatória | 674 | `docs/conferencia-respostas.md` |
| Falhas sem motivo registrado | 0 (1 exceção registrada, com motivo) | `evaluation/conferencia-excecoes.json` |
| Perguntas do conjunto de desenvolvimento | 47 (H01–H36 e X1–X11) | `evaluation/dev-set/perguntas.json` |
| Resultado no site publicado, com o Groq | 47/47 em 3 rodadas (30/11/2026, commit `b72b807`) | `docs/baseline-perguntas.md` |
| Casos da avaliação sem modelo (fallback) | 33/40 nas verificações automáticas | `npm run eval:fallback` |
| Testes de lógica (Vitest) | 245 | `npm test` |
| Testes de navegador (Playwright) | 13; 12 ou 13 passam, porque o teste "campo de mensagem cresce até o limite" é intermitente | `npm run test:e2e` |

## Processo

| O quê | Valor | Como conferir |
|---|---|---|
| PRs integrados | 38 até 01/12/2026 (#1 a #39, exceto o #13, fechado sem merge) | `gh pr list --state merged --limit 100` |
| Decisões registradas | 11 (D-001 a D-011) | `docs/decisoes.md` |
| Tarefas do projeto no Linear | 17 (PRO-5 a PRO-17 e PRO-34 a PRO-36) | Linear, projeto da disciplina |
| Modelo de linguagem | Groq `openai/gpt-oss-120b`, só para interpretar a pergunta | `lib/question-interpreter.ts` |
| Site publicado | https://hc-ufpe-exam-assistant-blush.vercel.app | — |
