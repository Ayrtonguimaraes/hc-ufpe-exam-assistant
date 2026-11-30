# Pasta `data`

Dados que o assistente usa para responder. Toda orientação de preparo está em **um só arquivo**,
`orientacoes-preparo.json` (fonte única, D-008). Os outros arquivos dizem que exames existem, de onde veio cada
informação e o que ainda está em conflito.

Um teste (`lib/single-source.test.ts`) exige que esta tabela liste exatamente os arquivos `.json` da pasta. Para
criar ou apagar um arquivo, atualize a tabela e registre o motivo em `docs/decisoes.md`.

| Arquivo | O que guarda | Quem lê |
|---|---|---|
| `exames.json` | Catálogo dos 814 exames da UDI: código, nome, modalidade e grupo de preparo (`preparo_id`). **Não tem preparo.** Gerado por `npm run ingest` a partir de `docs-exames-udi-aghu.md` | chat, seletor, checklist, scripts |
| `orientacoes-preparo.json` | **Fonte única do preparo:** 102 itens, cada um com uma orientação, os exames a que se aplica, prazo em ISO 8601, folha e trecho de origem e estado de validação. Formato em `docs/padrao-dados.md` | resposta do chat, checklist, restrições, conferência, documentos gerados |
| `preparos.json` | Só os **metadados** dos 23 grupos de preparo (título, situação, mensagem de "não cadastrado") e os telefones dos setores. O nome é herdado: o texto de preparo saiu daqui em 29/11 | chat, checklist, interpretação da pergunta, scripts |
| `fontes.json` | As 11 folhas e documentos de origem, com o hash SHA-256 de cada original (guardado fora do repositório) | chat (para citar a fonte), verificadores |
| `conflitos.json` | Os casos em que duas folhas se contradizem, com as alternativas e o trecho de cada uma, à espera da decisão da UDI | verificadores, documento de revisão da UDI |
| `inpatient-flow.json` | Passos do fluxo do paciente internado (TC, RM e US): quem pede, quem liga, quem leva, cada passo com a fonte | checklist do internado, resposta ao profissional |
| `exam-preparation-associations.json` | Entrada da importação: exames cujo grupo foi definido à mão, com o motivo (por exemplo, "não inferir preparo"). A importação copia isso para `exames.json` (`association_review`) | `npm run ingest` |

## Verificar

```sh
npm run data:check      # fontes, itens, conflitos e documentos gerados
npm run ingest:check    # exames.json corresponde à planilha e às associações
npm run answers:check   # as 1.632 respostas batem com os itens
```

`npm run audit:evidence` continua existindo como atalho para o mesmo verificador do `data:check` (D-010).

## Limitação conhecida

O campo `status` de `preparos.json` ("ok", "parcial", "pendente") é anterior à fonte única e não reflete os itens:
a TC com contraste aparece "pendente" e tem itens; o enema aparece "ok" e está em conflito. O texto da resposta vem
dos itens, mas o `status` ainda é lido em alguns pontos: a resposta dos exames sem item, o aviso "documentado só em
parte" do checklist, o seletor de exames e o encaminhamento de perguntas sobre medicamentos. Corrigi-lo muda
respostas e fica para depois da entrega.
