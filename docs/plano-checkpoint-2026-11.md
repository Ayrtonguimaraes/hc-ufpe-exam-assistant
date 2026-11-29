# Plano revisto para checkpoint e entrega

Revisão em 06/11/2026, Recife. Checkpoint em 09/11 e entrega da maior parte do trabalho em 11/11. Esta revisão não inicia implementação nem altera responsáveis ou prioridades no Linear.

## Objetivo de entrega

Demonstrar um assistente que identifica corretamente os exames do escopo escolhido, comunica orientações cadastradas de forma clara, esclarece ambiguidades e indica informação desconhecida. Não prometer cobertura clínica de todo o catálogo ou homologação sem UDI.

## Estado verificado

PRs #1 e #2 integrados. Última avaliação registrada: 43 testes de lógica, 7 de interface, TypeScript e executor dos 32 casos provisórios; 23 casos sem falhas objetivas e nove para revisão. Houve revisões qualitativas de exemplos e continuidade, não uma revisão clínica completa dos 32 casos.

A arquitetura mudou: orientações de exames identificados usam um compositor determinístico antes do modelo, mesmo com chave. Alguns outros caminhos ainda podem chamar Claude. Não afirmar que a qualidade do modelo foi melhorada nem comparar o antigo app com IA ao novo fallback como se a única mudança fosse a busca. O modelo real não foi avaliado.

Responsáveis registrados no Linear: Ayrton em PRO-5/7/8; migas em PRO-11; Ellian em PRO-12. PRO-6/9/10/13 sem responsável registrado. Acordos informais precisam ser conferidos com o time; ausência de atribuição não significa tarefa livre.

## Sequência proposta

1. Sexta 06/11: reconciliar o escopo das subtarefas com os responsáveis, conferir a versão integrada e triar os nove casos pendentes. Para cada um, registrar se é bug técnico, dado/vínculo pendente, referência provisória inadequada ao comportamento de esclarecimento, ou decisão da UDI. Critério de saída: nove decisões de triagem com evidências; não exigir 32/32 alterando o gabarito.
2. Sexta/sábado 06–07/11: corrigir somente falhas técnicas prioritárias comprovadas, dentro de PRO-7/8, sem sobrepor decisões clínicas de PRO-11/12. Prioridade sobre ajustes cosméticos: candidatos incorretos ou especializados, interpretação de intenção e perda de contexto. Não generalizar equivalência clínica pelo preparo_id.
3. Sábado/domingo 07–08/11: revisar qualitativamente os 32 casos completos e pelo menos as conversas de troca de exame, correção de variante e pergunta sem informação. Anotar clareza, pertinência, excesso, fontes, incerteza e fidelidade ao cadastro separadamente da correção clínica. Comparar com a versão anterior executável no mesmo modo quando possível; onde não houver comparação controlada, declarar a limitação.
4. Domingo 08/11: estabilizar versão demonstrável. Documentar caminhos determinístico/IA, comandos de execução, fontes consultadas e limitações. Verificar celular, seletor guiado e acesso à versão que será demonstrada. O app original publicado não recebe automaticamente os merges do fork; validar infraestrutura antes de prometer um link. Preferir demonstração local enquanto não houver preview confirmado.
5. Segunda 09/11: apresentar poucos exemplos antes/depois, falhas corrigidas, resultados de teste e lista de decisões pendentes. Obter direcionamento de escopo; solicitar validação UDI por subconjunto, não revisão indiscriminada do catálogo.
6. Terça/quarta 10–11/11: incorporar retorno, corrigir regressões, repetir verificações relevantes e consolidar entrega e pendências com responsáveis.

## Triagem prioritária dos nove casos

GT-04/11/13/14/22/31: investigar seleção, intenção e encaminhamento; não presumir solução puramente técnica antes de olhar a resposta e as fontes. GT-09: a falha atual é ausência de 8h ao pedir esclarecimento de sedação; decidir se a referência precisa permitir esclarecimento, com revisão de quem mantém critérios. GT-17/18: preparos sem vínculo no catálogo; levantar evidência para UDI, sem inventar associações para passar no teste.

## Divisão de trabalho

Ayrton e assistente: diagnóstico e correções técnicas, testes, evidências de antes/depois e revisão editorial. Migas: manter conjunto de referências e organizar validação UDI, conforme escopo que já assumiu. Ellian: revisar critérios propostos e decisões de segurança, sem confundir elaboração da proposta com aprovação institucional. As últimas duas são propostas de coordenação compatíveis com atribuições atuais, não novas tarefas enviadas aos colegas.

## Adiado

Busca híbrida, troca de modelo, avaliador semântico complexo, reestruturação ampla de dados e expansão de cobertura. Campo de mensagem e ajustes cosméticos apenas se houver defeito impeditivo ou tempo após estabilização. Não tornar a entrega dependente de reunião UDI ainda não marcada; explicitar o caráter de protótipo e os conteúdos não homologados.

## Critério de pronto para o checkpoint

Uma versão identificável e reproduzível; falhas críticas conhecidas corrigidas ou explicitamente delimitadas; testes relevantes passando; evidências qualitativas; nove casos pendentes classificados; limitações clínicas e de arquitetura claras; autoria e responsabilidades alinhadas. Número de testes verdes ou taxa 23/32, isoladamente, não define conclusão.
