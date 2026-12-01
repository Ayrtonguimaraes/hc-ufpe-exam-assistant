# Documentação do projeto

Este diretório reúne a documentação necessária para entender a origem, o estado e as limitações do Assistente de Exames de Imagem do HC-UFPE.

## Por onde começar

1. [`requisitos.md`](requisitos.md): requisitos levantados nas reuniões com o HC, situação da implementação e validações ainda necessárias.
2. [`entrega-e-continuidade.md`](entrega-e-continuidade.md): estado da entrega, pendências, limitações e próximos passos para quem continuar o projeto.
3. [`arquitetura-atual-e-dados-de-conversa.md`](arquitetura-atual-e-dados-de-conversa.md): arquitetura implementada, fluxo de dados e decisões pendentes sobre históricos.
4. [`decisoes.md`](decisoes.md): histórico das decisões técnicas, alternativas consideradas, motivos e resultados medidos.
5. [`numeros-do-projeto.md`](numeros-do-projeto.md): ficha única dos números do projeto (dados, cobertura, qualidade e processo), com o comando para conferir cada um.
6. [`baseline-perguntas.md`](baseline-perguntas.md): as 47 perguntas usadas para medir as respostas, o que cada uma exige e o resultado no site publicado, para servir de linha de base a quem continuar.

## Requisitos e contexto

- [`checkpoints.md`](checkpoints.md): registros das reuniões e checkpoints da disciplina.
- [`historico-linear/`](historico-linear/): documentos de requisitos e critérios criados no Linear durante a disciplina (critérios de avaliação e golden truth v0.1, de 28/10/2026), copiados como histórico.
- [`solution.md`](solution.md): proposta inicial, preservada como documento histórico.
- [`plano-checkpoint-2026-11.md`](plano-checkpoint-2026-11.md): plano de estabilização utilizado durante o desenvolvimento.

## Apresentações

- [`Apresentacao_Final_HC-UFPE.pptx`](Apresentacao_Final_HC-UFPE.pptx): apresentação de 30/11/2026 sobre entrega e continuidade. Alguns números estão desatualizados (por exemplo, "75 itens": o certo é 102); use [`numeros-do-projeto.md`](numeros-do-projeto.md).
- [`Apresentacao_Final_preview.png`](Apresentacao_Final_preview.png): prévia em mosaico dos 12 slides da apresentação final.
- [`roteiro-apresentacao-final.md`](roteiro-apresentacao-final.md): fala sugerida por slide, transições e respostas para perguntas prováveis.
- [`Apresentacao_HC-UFPE.pptx`](Apresentacao_HC-UFPE.pptx): apresentação anterior, preservada como registro da evolução do projeto.

## Dados, fontes e validação

- [`padrao-dados.md`](padrao-dados.md): formato padronizado das orientações de preparo.
- [`../data/README.md`](../data/README.md): papel de cada arquivo da pasta `data`.
- [`documentary-evidence.md`](documentary-evidence.md): histórico da primeira camada de evidências (removida em 30/11/2026, D-010).
- [`conferencia-respostas.md`](conferencia-respostas.md): conferência automática das respostas contra os dados padronizados.
- [`revisao-udi-medicamentos.md`](revisao-udi-medicamentos.md): visão gerada para revisão dos medicamentos pela UDI.
- [`medicamentos-preparo.md`](medicamentos-preparo.md): inventário de medicamentos encontrados nas orientações.

## Limite de validação

Não houve uma reunião final com a UDI ou com os responsáveis institucionais antes do encerramento da disciplina. Por isso, decisões clínicas, documentais, de privacidade, retenção e acesso identificadas como pendentes continuam abertas. A equipe técnica registrou evidências, conflitos e alternativas, mas não substituiu a validação dos responsáveis.
