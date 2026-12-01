# Entrega e continuidade do projeto

## 1. Estado da entrega

Este retrato corresponde à `main` no commit `b72b807` (01/12/2026), depois dos PRs #37 (limpeza da pasta `data`, D-010) e #38 (enema opaco de adulto e criança, D-011). A tag `entrega-2026-11-30` (commit `1f9e9b9`) continua marcando a versão apresentada no checkpoint de 30/11. Os números de referência estão em [`numeros-do-projeto.md`](numeros-do-projeto.md). O projeto possui uma aplicação web funcional, catálogo de exames, seletor guiado, chat com resposta determinística, interpretação opcional de texto livre, perfil profissional, checklist do internado, histórico local e infraestrutura de testes e avaliação.

A execução publicada mais recente do conjunto de desenvolvimento (30/11/2026, commit `b72b807`) registrou 47 de 47 perguntas aprovadas em três rodadas. As perguntas, os critérios e o histórico das rodadas estão em [`baseline-perguntas.md`](baseline-perguntas.md), para servir de linha de base a quem continuar. Esse resultado mede o comportamento contra as regras e referências cadastradas; não equivale a homologação clínica pela UDI.

> **Ausência de validação final:** não houve uma nova reunião com a UDI ou com os responsáveis institucionais antes do encerramento da disciplina. Portanto, conflitos documentais, decisões clínicas, fluxos institucionais e regras de privacidade que dependiam dessa reunião permanecem deliberadamente abertos.

## 2. Entregas técnicas concluídas

- Aplicação responsiva para os perfis paciente e profissional.
- Seletor guiado por modalidade e exame, com identificador enviado diretamente à API.
- Campo de mensagem com múltiplas linhas, crescimento automático e atalhos de teclado.
- Respostas produzidas prioritariamente por regras determinísticas e dados versionados.
- Groq usado apenas para interpretar texto livre em campos validados; indisponibilidade não impede a resposta determinística.
- Fonte única de orientações em `data/orientacoes-preparo.json`; `data/preparos.json` mantém metadados dos grupos e telefones; o papel de cada arquivo está em [`../data/README.md`](../data/README.md).
- Enema opaco: preparo de adulto da folha publicada no site do HC; para criança, nenhuma instrução ao paciente e as duas folhas ao profissional (D-011).
- Itens atômicos com estado, público, condições, origem e conflitos explícitos.
- Referências e hashes documentais verificáveis.
- Checklist do paciente internado e conteúdo diferenciado para profissional.
- Avaliação sem navegador, conjunto de desenvolvimento versionado, conferência das respostas e relatórios de execução.
- Histórico local de conversas com expiração técnica, limite e exclusão individual.
- Documentação da arquitetura, decisões técnicas, dados padronizados, fontes e limitações.

## 3. Pendências que exigem UDI ou responsáveis institucionais

| Tema | Evidência disponível | Decisão pendente |
| --- | --- | --- |
| Golden truth | Documento ligado à PRO-11 e conjunto de avaliação | Aprovar casos, respostas e referências provisórias |
| Preparos e associações | PRO-10, PRO-14, PRO-17 e documento de revisão | Validar instruções, medicamentos, variantes, vínculos e fontes |
| Conflitos documentais | `data/conflitos.json`, PRO-17 e PRO-34 | Escolher versão vigente ou definir regra institucional |
| Paciente internado | PRO-15 e checklist implementado | Validar fluxo, responsáveis e uso pelo setor/enfermagem |
| Conceitos de preparo | PRO-12 | Definir precedência entre preparo, jejum, conteúdo parcial e ausência de dado |
| Histórico de conversas | PRO-9 e documento de arquitetura | Aprovar retenção, acesso, exclusão, aviso de privacidade e uso de terceiros |
| Fontes oficiais | PRO-6 e itens padronizados | Confirmar documento, versão, trecho e vigência oficiais |

Essas pendências não devem ser encerradas apenas com uma alteração de código. A decisão precisa registrar responsável, data e evidência de aprovação.

## 4. Pendências técnicas e melhorias futuras

- Criar o workflow de integração contínua solicitado na PRO-35.
- Unificar o que sobrou em `data/preparos.json`: telefones como itens com fonte, títulos dos grupos dentro da fonte única e o campo `status` calculado a partir dos itens (hoje está desatualizado e ainda pesa em algumas respostas).
- Tirar da resposta profissional do raio-X simples a frase sobre "dose e classe da folha", que não se aplica a exame sem remédio.
- Ampliar testes Playwright e separar testes com provedor real dos testes determinísticos.
- Completar instrumentação e rastreabilidade de intenção, recuperação, versão e caminho de resposta sem registrar dados pessoais desnecessários.
- Ampliar guardrails contra pedidos fora do escopo e prompt injection.
- Avaliar busca híbrida somente depois da curadoria dos dados, comparando-a com a busca textual atual.
- Medir regressões, custo e latência entre versões sobre os mesmos casos.
- Realizar avaliação humana, segundo avaliador e conjunto cego.
- Avaliar o mapeamento de uma amostra de códigos AGHU para SIGTAP.
- Adicionar aviso para não inserir nome, prontuário ou outros dados identificáveis.
- Implementar política de histórico somente após decisão institucional.
- Remover dependências não utilizadas do caminho antigo do Claude em uma atualização controlada do lockfile.

## 5. Histórico técnico e motivos

O histórico detalhado está em [`decisoes.md`](decisoes.md). As decisões centrais foram:

- manter a resposta final determinística e limitar o modelo à interpretação da pergunta;
- não escolher automaticamente entre documentos conflitantes;
- mostrar medicamentos de maneira diferente por perfil e não apresentar dose ao paciente;
- preservar itens herdados, identificando sua origem, em vez de apresentá-los como documentação oficial;
- migrar as orientações para itens atômicos e uma fonte única;
- comparar respostas e checklists antes e depois de cada migração relevante;
- indicar ausência ou incerteza em vez de completar informação com conhecimento externo.

## 6. Situação do acompanhamento

O Linear foi a ferramenta de acompanhamento durante a disciplina e permanece como registro histórico. Em 01/12/2026, as tarefas foram levadas para o GitHub, no repositório `Ayrtonguimaraes/hc-ufpe-exam-assistant` (o repositório original, `roberiof/hc-ufpe-exam-assistant`, não tem Issues habilitadas e não pertence à equipe):

- **Quadro:** [HC-UFPE · Assistente de exames: entrega e continuidade](https://github.com/users/Ayrtonguimaraes/projects/1), com as colunas **Concluído**, **Pendente (UDI)** e **Próximos passos**.
- **Issues:** cada tarefa do Linear (PRO-5 a PRO-17) foi conciliada com os PRs que a entregaram e dividida em duas issues: uma fechada, com o que foi entregue e os PRs, e uma aberta, com o que falta. As duas apontam uma para a outra. Os conflitos entre folhas estão em #40, o CI em #67 e os requisitos das reuniões em #69. Os rótulos `entregue`, `pendente-udi` e `proximo-passo` mostram a situação, e `origem-linear` marca o que veio do Linear.
- **Histórico técnico e requisitos:** as issues apontam para [`decisoes.md`](decisoes.md), [`requisitos.md`](requisitos.md), [`checkpoints.md`](checkpoints.md) e [`historico-linear/`](historico-linear/).

Quem continuar deve começar pela coluna **Pendente (UDI)**: são as decisões que a equipe técnica não podia tomar sozinha.

## 7. Próxima sequência recomendada

1. Apresentar à UDI a lista consolidada de conflitos e perguntas pendentes.
2. Registrar as respostas com nome do responsável, função, data e documento de apoio.
3. Atualizar os estados dos itens sem apagar versões anteriores nem evidências de conflito.
4. Reexecutar `pnpm test`, `pnpm run data:check`, `pnpm run audit:evidence`, `pnpm run eval:fallback` e as 47 perguntas no site publicado (ver [`baseline-perguntas.md`](baseline-perguntas.md)), comparando com a linha de base.
5. Revisar manualmente uma amostra e registrar concordância de um segundo avaliador.
6. Publicar uma nova versão identificável e atualizar este documento com a data e o commit.

## 8. Comandos para retomada

```bash
corepack pnpm install --frozen-lockfile
corepack pnpm exec tsc --noEmit
corepack pnpm test
corepack pnpm run data:check
corepack pnpm run audit:evidence
corepack pnpm run eval:fallback
```

O comando `pnpm run eval:dev` usa o provedor real e só deve ser executado com chave autorizada e expectativa de consumo de cota.

### Limitação conhecida no Windows

Na validação de 30/11/2026 em Windows, o TypeScript passou e 239 testes passaram (a contagem da época), mas três testes de documentos gerados falharam por comparar arquivos `CRLF` do checkout com strings `LF` produzidas pelos scripts. O mesmo motivo faz `data:check` indicar que `docs/medicamentos-preparo.md` está desatualizado, embora o diff apresentado seja apenas de quebra de linha. Os arquivos afetados são:

- `docs/medicamentos-preparo.md`;
- `docs/revisao-udi-medicamentos.md`;
- `docs/conferencia-respostas.md`.

Quem continuar o projeto deve normalizar a comparação nos scripts ou fixar `LF` para esses arquivos por `.gitattributes`, validando a mudança também no CI/Linux. Não se deve regenerar e commitar esses documentos sem conferir se houve alteração real de conteúdo.
