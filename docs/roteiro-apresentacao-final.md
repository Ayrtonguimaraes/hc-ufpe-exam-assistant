# Roteiro da apresentação final

Tempo sugerido: **8 a 10 minutos**, seguido de perguntas.

O roteiro abaixo é uma fala de apoio. Não é necessário decorar nem ler palavra por palavra. O mais importante é manter a sequência: problema, solução, evidências, limites e continuidade.

## Slide 1 — Entrega e continuidade

**Tempo:** 30 segundos

**Objetivo:** apresentar o tema e antecipar que a entrega inclui tanto o produto quanto a documentação para continuidade.

**Fala sugerida:**

> Boa tarde. Nosso projeto é um assistente conversacional para apoiar pacientes e profissionais na consulta de orientações sobre exames de imagem do HC-UFPE.
>
> Nesta apresentação, vamos mostrar não apenas o produto que foi construído, mas também como os dados foram organizados, como avaliamos o comportamento do sistema e quais decisões ficaram abertas para a UDI e para os responsáveis institucionais.

**Transição:**

> Para entender a solução, primeiro precisamos lembrar qual problema motivou o projeto.

## Slide 2 — A informação existe, mas o caminho falha

**Tempo:** 45 segundos

**Objetivo:** explicar o problema sem exagerar ou apresentar números de impacto que não foram medidos.

**Fala sugerida:**

> O problema identificado não foi exatamente a ausência total de informação. As orientações existem, mas estavam distribuídas entre planilhas, documentos digitais, folhas escaneadas e fluxos conhecidos pelos profissionais.
>
> O exame é solicitado no AGHU, depois passa por formas diferentes de marcação e, nesse caminho, informações de preparo, jejum ou documentação podem chegar incompletas ao paciente ou à equipe responsável.
>
> Isso aumenta o risco de remarcação e de perda de vagas. Por isso, a necessidade central foi reunir as informações sem inventar o que não estava documentado.

**Transição:**

> A partir disso, desenhamos uma solução que usa a mesma base, mas adapta a apresentação a cada público.

## Slide 3 — Uma base, três perspectivas

**Tempo:** 50 segundos

**Objetivo:** mostrar a experiência do usuário e a diferença entre paciente, profissional e responsável pela validação.

**Fala sugerida:**

> O usuário pode selecionar o exame por um fluxo guiado ou fazer uma pergunta em linguagem natural.
>
> Para o paciente, a resposta é mais direta e evita apresentar dose ou decisão de prescrição. Para o profissional, o sistema pode mostrar código AGHU, condições, checklist, texto da folha e referência documental.
>
> A terceira perspectiva é a da UDI e dos responsáveis. Eles não são apenas usuários do chat: são as pessoas que precisam validar documentos, conflitos e regras institucionais.
>
> É importante destacar que escolher o perfil profissional não é autenticação. O sistema é um protótipo e não comprova vínculo com o hospital.

**Transição:**

> Para manter as respostas controladas, a arquitetura foi organizada com o caminho determinístico como prioridade.

## Slide 4 — Arquitetura determinística primeiro

**Tempo:** 60 segundos

**Objetivo:** explicar de forma simples por que o modelo de linguagem não controla a resposta final.

**Fala sugerida:**

> Na interface temos o chat, o seletor, os perfis, o histórico local e o checklist. A requisição chega à API, que valida os dados e aplica as políticas do sistema.
>
> Em seguida, o compositor monta a resposta usando o catálogo, as regras e os itens padronizados. A resposta final vem desses dados locais, junto com fontes, avisos e estado de validação.
>
> O Groq é opcional e serve apenas para interpretar o texto livre em campos estruturados, como modalidade, região ou contraste. Ele não escreve a orientação de preparo.
>
> Se o modelo estiver indisponível ou devolver algo inválido, o sistema mantém o caminho determinístico. O caminho antigo com Claude foi removido.

**Transição:**

> Essa arquitetura só funciona porque a informação deixou de ser um conjunto de textos soltos e passou a ter estrutura e origem.

## Slide 5 — Dados com origem

**Tempo:** 55 segundos

**Objetivo:** explicar a principal evolução dos dados e o tratamento dos conflitos.

**Fala sugerida:**

> O catálogo possui 814 exames e a base padronizada chegou a 75 itens de orientação. Cada item registra tipo, público, condição, prazo, medicamento, fonte, trecho e estado.
>
> Isso permite que a mesma informação alimente a resposta do chat, o checklist do profissional e a verificação automática.
>
> Também registramos nove decisões técnicas com motivo e resultado medido.
>
> Um ponto importante é que conflito documental não foi apagado. Quando duas folhas divergem, as duas versões são preservadas e o sistema sinaliza que a validação está pendente. A equipe técnica não escolhe sozinha qual orientação clínica vale.

**Transição:**

> Com essa base, foi possível entregar mais do que a interface do chatbot.

## Slide 6 — Entregas

**Tempo:** 45 segundos

**Objetivo:** resumir o que foi construído sem entrar em todos os detalhes técnicos.

**Fala sugerida:**

> Entre as principais entregas estão o seletor guiado, o chat responsivo, os perfis paciente e profissional, a continuidade entre mensagens e o checklist do paciente internado.
>
> Na parte de confiabilidade, entregamos o fallback determinístico, as referências, os conflitos explícitos, os testes, os relatórios e a documentação de arquitetura e decisões.
>
> Portanto, o resultado não é apenas uma tela funcionando. Existe uma estrutura de dados e de avaliação que permite investigar e continuar o projeto.
>
> Mesmo assim, entrega técnica não significa homologação clínica.

**Transição:**

> Para avaliar o comportamento técnico, usamos conjuntos e verificações versionadas.

## Slide 7 — Evidências e resultados

**Tempo:** 60 segundos

**Objetivo:** apresentar os números com a ressalva correta sobre o que eles significam.

**Fala sugerida:**

> Na execução final do conjunto de desenvolvimento, as 47 perguntas foram aprovadas em três rodadas. Também foram integrados 35 pull requests ao longo da evolução registrada no repositório.
>
> No Linear, 25 das 44 subtarefas técnicas ficaram marcadas como concluídas. As demais permanecem abertas por trabalho técnico ou por dependência de validação externa.
>
> A conferência automática verifica pontos como dose ou marca indevida para paciente, itens obrigatórios, avisos de conflito, fontes, jejum, restrições e diferenças entre os perfis.
>
> O resultado de zero falhas de conformidade significa que as respostas correspondem ao cadastro. Ele não prova que o cadastro esteja clinicamente correto, vigente ou aprovado pela UDI.

**Transição:**

> Para que esses resultados fossem compreensíveis, cada mudança importante foi acompanhada de uma decisão registrada.

## Slide 8 — Histórico técnico

**Tempo:** 50 segundos

**Objetivo:** mostrar que as decisões não ficaram somente nos commits.

**Fala sugerida:**

> O projeto mantém um registro de decisões com as opções consideradas, a escolha, o motivo e o efeito medido.
>
> Entre elas estão a forma de exibir medicamentos por perfil, a migração das modalidades para o formato único, a remoção do caminho com Claude e a transformação das restrições em itens padronizados.
>
> O princípio comum foi preservar a evidência, declarar a incerteza e comparar o comportamento antes e depois das mudanças.
>
> Isso reduz o risco de uma equipe futura repetir decisões sem conhecer o contexto.

**Transição:**

> Mas algumas decisões não poderiam ser tomadas apenas pela equipe técnica.

## Slide 9 — Não houve reunião final

**Tempo:** 60 segundos

**Objetivo:** explicar claramente por que algumas tarefas permanecem abertas, sem transmitir abandono.

**Fala sugerida:**

> Antes do encerramento da disciplina, não houve uma nova reunião final com a UDI ou com os responsáveis institucionais.
>
> Por isso, não afirmamos que houve homologação. Permaneceram abertas decisões sobre preparos, medicamentos, versões vigentes dos documentos, fluxo institucional do paciente internado, golden truth, privacidade e condições de disponibilização do protótipo.
>
> Essas pendências não representam simplesmente uma falha de implementação. Elas exigem uma pessoa responsável, uma data e uma evidência de aprovação.
>
> A contribuição da equipe foi organizar as perguntas, preservar os conflitos e deixar claro o comportamento técnico atual, sem decidir em nome dos profissionais.

**Transição:**

> Além dessas decisões externas, também existem melhorias técnicas que podem ser realizadas por uma próxima equipe.

## Slide 10 — Limites e pendências

**Tempo:** 50 segundos

**Objetivo:** separar claramente o que depende de código e o que depende da instituição.

**Fala sugerida:**

> Entre as pendências técnicas estão a integração contínua em cada pull request, ampliação dos guardrails e testes de interface, instrumentação com cuidados de privacidade e uma avaliação humana com conjunto cego.
>
> Entre as pendências externas estão a aprovação das fontes e conflitos, a validação do fluxo do internado, a política de histórico e terceiros e a autorização para uso do protótipo.
>
> Também registramos uma limitação de portabilidade no Windows: três comparações de documentos são sensíveis a CRLF e LF. Os demais 239 testes passam, e o problema está documentado para correção futura.

**Transição:**

> Com essas pendências separadas, conseguimos sugerir uma sequência segura para continuidade.

## Slide 11 — Roadmap de continuidade

**Tempo:** 50 segundos

**Objetivo:** apresentar próximos passos concretos e em ordem.

**Fala sugerida:**

> O primeiro passo recomendado é reunir a UDI e apresentar os conflitos e perguntas já consolidados.
>
> Depois, cada resposta deve registrar responsável, função, data e evidência. Com isso, os dados podem ser atualizados sem apagar o histórico das versões anteriores.
>
> Em seguida, a equipe deve repetir os testes automáticos, a avaliação com modelo quando autorizada e a revisão humana.
>
> Só depois disso recomendamos publicar uma nova versão identificável.
>
> Em resumo, o próximo avanço depende menos de adicionar funcionalidades e mais de validação e governança.

**Transição:**

> Para concluir, nosso principal resultado foi deixar tanto um produto funcional quanto uma base segura para continuidade.

## Slide 12 — Encerramento

**Tempo:** 30 segundos

**Objetivo:** finalizar com uma mensagem simples e abrir para perguntas.

**Fala sugerida:**

> Entregamos um produto funcional, preservamos o histórico das decisões e organizamos o que ainda precisa ser validado.
>
> O projeto termina a disciplina com limites claros e permite que uma próxima equipe continue sem precisar reconstruir todo o contexto.
>
> Obrigado. Agora podemos responder às perguntas ou demonstrar rapidamente o fluxo principal do sistema.

## Perguntas prováveis

### “O sistema está pronto para ser utilizado por pacientes?”

> Tecnicamente existe uma versão funcional, mas não recomendamos disponibilização institucional sem validação da UDI, definição de privacidade e confirmação das fontes e conflitos pendentes.

### “Por que usar um modelo de linguagem se a resposta é determinística?”

> O modelo ajuda apenas a interpretar perguntas livres. A resposta final continua controlada pelos dados e regras versionados, reduzindo variação e invenção de conteúdo.

### “O sistema armazena dados de pacientes?”

> Não existe banco de conversas nem integração com prontuário. O histórico fica no navegador. Entretanto, o campo é livre e uma pessoa pode digitar dados identificáveis; por isso a política de uso e os avisos de privacidade continuam pendentes.

### “Por que algumas tasks continuam abertas?”

> Porque combinam implementação técnica com decisões que dependem da UDI ou de responsáveis institucionais. Como não houve reunião final, essas aprovações não foram simuladas pela equipe.

### “Qual seria a primeira ação da próxima equipe?”

> Realizar a reunião de validação usando a lista de conflitos e perguntas já documentada, registrando responsável, data e evidência para cada decisão.
