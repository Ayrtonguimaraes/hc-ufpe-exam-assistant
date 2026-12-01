# Requisitos consolidados

## 1. Objetivo e origem

Este documento consolida os requisitos levantados durante as reuniões e checkpoints com profissionais ligados ao HC-UFPE. Ele foi organizado a partir de [`checkpoints.md`](checkpoints.md), das tarefas do Linear, dos documentos recebidos da UDI e do comportamento verificado na tag `entrega-2026-11-30` e na `main` de 01/12/2026 (commit `b72b807`).

O problema identificado foi a dificuldade de centralizar e comunicar corretamente informações sobre solicitação, marcação e preparo de exames de imagem. A solução proposta é uma aplicação web responsiva que apresente orientações adequadas ao perfil do usuário e deixe explícito quando a informação não foi localizada ou validada.

> **Validação pendente:** não houve reunião final com a UDI ou com os responsáveis institucionais. Os requisitos abaixo registram o entendimento da equipe durante a disciplina; itens clínicos, operacionais e institucionais marcados como pendentes não foram homologados.

## 2. Públicos

- **Paciente:** precisa de instruções objetivas e em linguagem acessível, sem receber decisões de prescrição ou conteúdo clínico inventado.
- **Profissional:** precisa de informações operacionais, fontes, condições do paciente e um checklist do fluxo do internado.
- **Responsáveis da UDI:** validam documentos, conflitos, associações entre exame e preparo e regras que tenham significado clínico ou operacional.

O perfil escolhido na interface adapta a apresentação, mas não constitui autenticação nem controle de acesso.

## 3. Requisitos funcionais

| ID | Requisito | Estado técnico em 30/11/2026 | Validação pendente |
| --- | --- | --- | --- |
| RF-01 | Permitir escolher o perfil paciente ou profissional | Implementado | Confirmar público e conteúdo permitido por perfil |
| RF-02 | Oferecer seleção guiada de exame, modalidade e variantes conhecidas | Implementado | Validar atributos indispensáveis de todas as variantes |
| RF-03 | Aceitar perguntas em texto livre e manter o exame em perguntas de continuidade | Implementado, com interpretação opcional pelo Groq e fallback determinístico | Avaliar paráfrases e ambiguidades ainda não cobertas |
| RF-04 | Responder a partir do catálogo e das orientações versionadas, sem inventar conhecimento médico externo | Implementado | A UDI ainda precisa aprovar itens e associações pendentes |
| RF-05 | Perguntar região ou variante quando não houver informação suficiente para identificar o exame | Implementado nos caminhos conhecidos | Validar as informações indispensáveis por modalidade |
| RF-06 | Diferenciar conteúdo documentado, conflitante, herdado e sem fonte localizada | Implementado nos dados e nas respostas | Resolver conflitos e fontes com a UDI |
| RF-07 | Exibir referências documentais e trechos de origem para auditoria | Implementado para os itens padronizados | Confirmar quais documentos são oficiais e vigentes |
| RF-08 | Apresentar ao profissional um checklist do paciente internado, condições e responsabilidades | Implementado como protótipo | Validar o fluxo com UDI e enfermagem |
| RF-09 | Permitir mensagens longas, múltiplas linhas e uso em celular | Implementado | Manter testes de interface e acessibilidade |
| RF-10 | Guardar conversas recentes no navegador e permitir exclusão individual | Implementado tecnicamente | Aprovar retenção, acesso, aviso e exclusão com os responsáveis |
| RF-11 | Informar claramente quando o preparo, jejum, medicamento ou fonte não estiver cadastrado ou reconciliado | Implementado | Validar a redação e o encaminhamento institucional |
| RF-12 | Gerar avaliações reproduzíveis e conferir automaticamente fatos objetivos das respostas | Implementado | Completar avaliação humana e conjunto cego |

## 4. Requisitos não funcionais

| ID | Requisito | Situação |
| --- | --- | --- |
| RNF-01 | Aplicação web responsiva, sem instalação | Implementado em Next.js |
| RNF-02 | Respostas reproduzíveis e priorização do caminho determinístico | Implementado; o Groq interpreta campos, mas não redige a orientação final |
| RNF-03 | Rastreabilidade entre resposta, item e fonte | Implementada para o formato padronizado; aprovação institucional das fontes continua pendente |
| RNF-04 | Falha segura quando o modelo estiver indisponível ou devolver saída inválida | Implementado por fallback determinístico |
| RNF-05 | Dados e regras versionados e verificáveis automaticamente | Implementado por testes, `data:check`, `audit:evidence` e avaliações versionadas |
| RNF-06 | Não expor chaves de provedor no navegador | Implementado no Route Handler |
| RNF-07 | Proteger dados pessoais e definir retenção e acesso ao histórico | Não homologado; comportamento técnico atual está documentado, mas falta política institucional |
| RNF-08 | Integração contínua em cada PR | Pendente (PRO-35) |

## 5. Escopo e limitações

- O sistema é um protótipo acadêmico e não está homologado para orientar condutas clínicas sem conferência dos responsáveis.
- Não existe integração com AGHU, prontuário, agenda ou identidade institucional.
- O perfil profissional não autentica nem comprova vínculo com o HC.
- A aplicação não deve receber nome, prontuário ou outros identificadores do paciente; a interface ainda não bloqueia esse conteúdo.
- O histórico é local ao navegador. Não existe sincronização entre dispositivos ou banco de conversas do projeto.
- A cobertura de testes demonstra conformidade com os dados cadastrados, não prova que os dados estejam clinicamente corretos ou vigentes.
- Existem orientações herdadas, conflitos entre folhas e itens sem fonte localizada ou sem aprovação da UDI.

## 6. Decisões que permaneceram abertas

Como não houve reunião final de validação, a equipe não definiu unilateralmente:

- qual versão deve prevalecer nos conflitos entre documentos;
- quais preparos, medicamentos, doses e associações estão aprovados;
- quais atributos são obrigatórios para identificar cada variante de exame;
- qual é o fluxo institucional definitivo do paciente internado;
- quais documentos e trechos são fontes oficiais vigentes;
- qual deve ser a política de retenção, acesso, exclusão e uso de terceiros nas conversas;
- se o protótipo pode ser disponibilizado a pacientes ou profissionais fora do contexto de demonstração.

As perguntas e evidências para essas decisões estão registradas em [`revisao-udi-medicamentos.md`](revisao-udi-medicamentos.md), [`decisoes.md`](decisoes.md), [`arquitetura-atual-e-dados-de-conversa.md`](arquitetura-atual-e-dados-de-conversa.md) e nas issues PRO-10, PRO-12, PRO-14, PRO-15, PRO-17 e PRO-34 do Linear.
