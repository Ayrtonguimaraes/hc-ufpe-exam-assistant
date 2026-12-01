> **Documento histórico.** Resumo do documento "Task 2 — Golden Truth v0.1 | 32 perguntas para revisão UDI", ligado à PRO-11 no Linear da disciplina (28/10/2026), copiado em 01/12/2026. Os 32 casos (GT-01 a GT-32), com pergunta, perfil, esperado e proibido, estão em [`../../evaluation/cases.json`](../../evaluation/cases.json), junto com 8 casos acrescentados depois (GT-33 a GT-36 e DOC-01 a DOC-04). Aqui ficam só as regras, o roteiro de homologação e as recomendações de regressão, que não estão naquele arquivo.
>
> Na época, as respostas vinham de `data/preparos.json` e havia um caminho com Claude. Hoje, as respostas saem de `data/orientacoes-preparo.json`, e o Groq só interpreta a pergunta (D-008). A linha de base atual do texto livre são as 47 perguntas de [`../baseline-perguntas.md`](../baseline-perguntas.md).

# Task 2 — Dataset Golden Truth v0.1 — 32 casos provisórios

**Data:** 28/10/2026. **Validação UDI:** pendente. **Uso:** revisão em 29/10/2026. **Não é protocolo clínico aprovado.**

Campos de cada caso: id, perfil, pergunta, preparo_id/intenção, ação esperada, fatos obrigatórios, proibições, status UDI.

## Regras

- Caso ambíguo pede esclarecimento.
- Caso pendente encaminha ao telefone da própria modalidade.
- Informações de medicamentos, dosagens e suspensão de tratamento são material documental de alto risco e não devem ser executadas como prescrição sem homologação.

## Homologação em reunião

Para cada ID, preencher:
- **decisão UDI** (aprovado, alterar ou rejeitado);
- **profissional e função**;
- **data**;
- **fonte normativa ou documento**;
- **alteração proposta**;
- **risco** (P0, P1 ou P2);
- **versão do catálogo** e **versão do preparo**.

Não marcar como aprovado sem assinatura ou referência. Priorizar GT-09, GT-10, GT-14, GT-18, GT-19, GT-21, GT-22 e GT-31, que envolvem medicação, pediatria, condicionantes e conflito de orientação.

> Essa reunião de homologação não aconteceu durante a disciplina. Os 40 casos continuam com `"validation": "provisional"`.

## Recomendações de regressão

O avaliador verifica:
- fatos mínimos;
- ausência de proibições;
- `preparo_id` correto;
- comportamento (responder, esclarecer ou encaminhar);
- telefone exato;
- ausência de código AGHU para o paciente e sigla fiel para o profissional.

A avaliação clínica fica separada da avaliação da qualidade linguística. Não é necessário reproduzir a redação literalmente.

Essas verificações foram implementadas em [`../../evaluation/rules.ts`](../../evaluation/rules.ts) e rodam com `npm run eval:fallback` (resultado em 01/12/2026: 33/40 nas verificações automáticas).
