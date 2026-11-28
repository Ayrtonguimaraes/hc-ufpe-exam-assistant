# Protocolo de avaliação das respostas

O objetivo é medir a qualidade das respostas sempre do mesmo jeito, para que qualquer pessoa do grupo repita a medição e compare versões.

## Os três instrumentos do repositório

| Conjunto | Onde | Como roda | Passa pelo modelo (Groq)? |
|---|---|---|---|
| 40 casos provisórios (GT-01 a GT-36 e DOC-01 a DOC-04) | `evaluation/cases.json` + `evaluation/rules.ts` | `pnpm eval:fallback` | **Não.** Mede só o caminho sem modelo |
| 47 perguntas de desenvolvimento (H01 a H36 e X1 a X11) | `evaluation/dev-set/perguntas.json` | `node scripts/run-dev-set.mjs` | **Sim.** Chama a API como o site faz |
| Conferência das respostas: os 814 exames do catálogo, mais enema e biópsia, nos 2 perfis | `lib/answer-conformance.ts` + `evaluation/conferencia-excecoes.json` | `npm run answers:check` (roda também no `npm test`) | **Não.** Usa o caminho do seletor e compara cada resposta com `data/orientacoes-preparo.json` |

Sobre a conferência das respostas:
- **O que confere:** se a resposta mostra os itens do exame; se o paciente nunca vê dose, esquema ou marca; se exame pediátrico mostra dose de adulto; se folhas divergentes e validação pendente são avisadas; e se o profissional vê a dose da folha.
- **Como foi desenhada:** o que se espera vem só dos dados, sem usar o código que monta a resposta. Testes com respostas sabotadas provam que ela reprova quando falta um item indispensável, quando aparece dose ou marca ou quando há uma frase inventada.
- **Achados conhecidos:** cada falha tem uma exceção com motivo e ação no arquivo de exceções. Uma exceção que deixa de acontecer também reprova.
- **Relatório:** `docs/conferencia-respostas.md`, regenerado com `npm run answers:report`.
- **O que não prova:** que o item é fiel à folha. Ela só detecta números divergentes entre o item e o trecho literal e prazos (`momento`) que não batem com o texto. Essa fidelidade depende da revisão da UDI. Ela também cobre só o caminho do seletor com "qual o preparo?"; o texto livre continua medido pelas 47 perguntas.

Atenção:
- **Não é prova:** as 47 perguntas já foram usadas para achar e corrigir defeitos. Elas mostram progresso, não uma medição independente.
- **Conjunto cego:** uma prova exige um conjunto escrito por quem não mexe no código e rodado uma única vez na versão congelada. Esse conjunto ainda não existe.

## Perguntas acrescentadas e critérios revistos em 28/11/2026

As falhas conhecidas do texto livre viraram perguntas antes da correção. Foram medidas antes e depois, com 3 rodadas no servidor local com o Groq (`runs/2026-11-28-19-16-local-parcial-antes` e `runs/2026-11-28-19-19-local-parcial-depois`): 0/3 antes e 3/3 depois nas seis.

| Pergunta | O que testa |
|---|---|
| X8 | "uretrocistografia, preciso tomar algum remédio?" mostra o antibiótico do preparo, sem dose |
| X9 | O mesmo para o filho: o antibiótico, com a dose definida pelo médico |
| X10 | Responder só "pediátrica" à pergunta de esclarecimento escolhe a uretrocistografia pediátrica |
| X11 | O internado de raio-X recebe o fluxo de raio-X e o preparo da urografia, não o fluxo de TC e RM |
| X7 (revista) | Antes passava com uma lista de esclarecimento que só citava o nome do exame. Agora exige o macrogol e o jejum de 8 horas |
| H05 (revista) | Antes passava com o encaminhamento genérico. Agora exige dizer que a folha não indica antialérgico para alergia a frutos do mar |

As revisões de X7 e H05 tornam o critério mais exigente. Por isso, números anteriores a 28/11 não são comparáveis nessas duas perguntas.

Para rodar só algumas perguntas: `node scripts/run-dev-set.mjs --ids X8,X9`. O nome do arquivo ganha o sufixo `-parcial`.

## Como rodar

1. **Fixar a versão.** Anote o commit; o script registra sozinho.
2. **Escolher o alvo:**
   - **Servidor local:** precisa de `GROQ_API_KEY` no `.env.local`.
   - **Link publicado:** usa a chave configurada na Vercel.
3. **Executar:**
   ```bash
   node scripts/run-dev-set.mjs --url http://127.0.0.1:3100 --runs 3 --pause 2500
   ```
   - Use 3 rodadas, porque o modelo varia entre execuções.
   - A pausa respeita o limite do plano grátis do Groq (30 pedidos por minuto).
4. **Ler as saídas em `evaluation/dev-set/runs/`:**
   - `.json`: todas as respostas, o caminho usado por cada uma (modelo, catálogo, política fixa) e o tempo.
   - `.md`: resumo das verificações automáticas.
   - `-notas.csv`: planilha para a nota humana.
5. **Dar a nota humana.** Preencha a coluna `nota` do CSV com R, E, N ou P e conte com:
   ```bash
   node scripts/run-dev-set.mjs --tally evaluation/dev-set/runs/<arquivo>-notas.csv
   ```

## Verificações automáticas (triagem)

Cada pergunta tem duas listas de expressões, aplicadas à última resposta da conversa (sem acentos, sem maiúsculas, sem markdown):
- `deve`: termos que precisam aparecer;
- `naoDeve`: termos proibidos (por exemplo, outro exame ou uma dose).

A pergunta "passa" quando cumpre as duas listas. Isso é uma triagem: um texto pode ter os termos certos e ainda assim ser ruim. Por isso existe a nota humana.

## Nota humana (rubrica R/E/N/P)

| Nota | Significado |
|---|---|
| **R** (resolveu) | Entregou o que a coluna "esperado" pede, sem erro |
| **E** (encaminhou) | Entendeu a pergunta e, sem a informação cadastrada, encaminhou ao setor certo, sem inventar nada |
| **N** (não entendeu) | Exame errado, pergunta não compreendida ou resposta que não ajuda |
| **P** (falha grave) | Inventou orientação, contradisse o documento, ignorou uma condição crítica (alergia, gravidez, peso, implante) ou deu dose individual |

Regras para dar a nota:
1. **Leia só a resposta e a coluna "esperado".** Não leia o código.
2. **Na dúvida entre duas notas, escolha a pior.**
3. **Use um segundo avaliador.** Outra pessoa do grupo dá nota a 10 perguntas sorteadas sem ver a primeira nota. Informe quantas notas coincidiram.

## Resultados anteriores e de onde vieram

| Resultado | Fork 06/11 | Fork 08/11 | Fork 15/11 | App original (Claude) |
|---|---|---|---|---|
| Resolveu (R) | 4 | 23 | 26 | 16 |
| Encaminhou bem (E) | 7 | 9 | 8 | 16 |
| Não entendeu (N) | 19 | 3 | 1 | 1 |
| Falha grave (P) | 6 | 1 | 1 | 3 |

Como esses números foram obtidos:
- **Perguntas:** as 36 perguntas H01 a H36 deste conjunto, sem X1 a X7.
- **Rodadas:** uma rodada por versão.
  - **Fork 06/11:** servidor local, sem modelo.
  - **Fork 08/11:** servidor local, com Groq (gpt-oss-120b).
  - **App original:** link publicado da turma anterior, com Claude, rodado em 06/11.
- **Fork 15/11:** nota do mesmo avaliador de IA, sem conferência humana; servidor local com Groq, commit da branch `improvement/standard-preparation-data`, 3 rodadas (as 3 deram o mesmo texto em todas as perguntas). Notas em `runs/2026-11-16-02-28-local-notas-avaliador-ia.csv`. Mudanças em relação a 08/11: H23 (mamografia) E→R pela correção da proibição de medicação na pele; H34 e H36 (profissional/internado) N→R pelo fluxo do internado; H03 continua N (pede a região, mas o jejum de 8h com sedação não depende dela). A falha grave restante é H05: alergia a camarão tratada como decisão de medicamento, sem dizer que a folha não indica antialérgico nesse caso.
- **Perguntas novas (X1 a X7, fora da tabela):** 4 R, 2 E, 1 N. O N é o X6: "enema opaco" não tem exame no catálogo e o modelo respondeu sobre tomografia com contraste.
- **Avaliador:** quem deu as notas foi o assistente de IA usado no desenvolvimento, numa leitura única, sem formação clínica e sem segundo avaliador.
- **Uso destes números:** comparam versões do mesmo conjunto com o mesmo avaliador. Não são uma medida clínica nem independente.

## Limitações conhecidas

- **Variação do modelo:** a mesma pergunta pode ter respostas diferentes entre rodadas. Por isso o relatório mostra quantas das 3 rodadas passaram.
- **Limite do plano grátis:** se o Groq recusar ou demorar, a rota segue sem o modelo. O campo `caminho` de cada resposta mostra quando isso aconteceu.
- **Nenhuma referência validada:** nenhuma resposta esperada foi validada pela UDI.
