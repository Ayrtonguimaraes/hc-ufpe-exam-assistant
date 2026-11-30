# Registro de decisões

Decisões sobre conteúdo e comportamento que não estão escritas nas folhas do hospital. Cada uma tem as opções que foram consideradas, a escolha e o motivo, para que o grupo, a professora e a UDI possam contestá-la. Nenhuma substitui a validação da UDI.

## D-001 · O que o chat mostra de medicamento (16/11/2026)

**Decisão (Ayrton, dono da PRO-14):**
- **Paciente:** vê qual remédio faz parte do preparo, quando começa e que precisa combinar com o médico que pediu o exame, inclusive a receita quando for o caso. Nunca vê dose, esquema ou nome comercial.
- **Profissional:** vê a dose como está na folha, a classe proposta e a página da fonte.
- **Folhas em conflito:** aparecem lado a lado, e o sistema não escolhe uma.

**Motivo:** a regra anterior apagava toda frase com remédio e escondia preparos indispensáveis. A uretrocistografia respondia "não há informação" e a urografia perdia o jejum. Dose é decisão do médico, e a folha traz a dose de adulto.

## D-002 · Enterotomografia: quantidade para levar e marca (28/11/2026)

**Contexto:** a folha diz "Jejum de 08h + preparo (trazer 01 caixa de muvinlax OU macrogol)" (Orientações de TC e RM, P97). O chat mostrava ao paciente "trazer 1 caixa de macrogol (por exemplo, Muvinlax)", sob o rótulo "Jejum". A conferência automática das respostas apontou quantidade e marca na resposta ao paciente.

| Opção | A favor | Contra |
|---|---|---|
| A. Manter como está | Fiel à folha, que cita a marca | Contraria a D-001 (marca ao paciente); "Jejum" é o rótulo errado |
| **B. Manter "trazer 1 caixa de macrogol" e tirar a marca** | O paciente sabe o que levar e quanto; segue a D-001 | A marca, que a folha oferece como alternativa, só aparece ao profissional |
| C. Tirar a quantidade e a marca ("trazer macrogol") | Nenhum número para o paciente | O paciente pode levar a quantidade errada e o exame ser remarcado; perde fidelidade à folha |

**Escolha: B.** "Trazer 1 caixa" não é dose: diz o que levar ao hospital, e o uso é orientado pelo setor ("confirme com o setor como usar"). O que a D-001 protege é a decisão sobre quanto tomar, que continua fora da resposta ao paciente. Sem a quantidade, o paciente pode levar menos, e o macrogol é um item indispensável (classe A) do exame. A marca sai porque a D-001 não abre exceção para ela; o princípio ativo basta para comprar e continua no campo `nomeComercial`, visível ao profissional.

**Mudanças:**
- **Texto ao paciente:** "O preparo também inclui um laxante: trazer 1 caixa de macrogol. Confirme com o setor como usar."
- **Rótulo:** o texto deixa de citar "jejum", então a linha não sai mais sob "Jejum".
- **Item `tc-entero-macrogol`:** a marca sai do `texto` e fica no `nomeComercial`. Desde a D-004, o `texto` do item é o mesmo que o paciente lê, com `quemOrienta: "setor"`.
- **Conferência:** "trazer N caixa(s)" passa a ser aceito como quantidade para levar; qualquer outra quantidade continua reprovando.

## D-003 · Enema opaco: horário do cronograma da véspera (28/11/2026)

**Contexto:** o item `rx-enema-v1-cronograma-vespera` dizia "cronograma de água, chá e mingau das 7h às 21h". Na folha (raio-X contrastados, p7, conferida na imagem), o cronograma de água, chá e mingau vai das 7h às 20h; às 21h está o bisacodil, que já é outro item (`rx-enema-v1-laxantes-vespera`). A conferência apontou o "21" fora do trecho literal.

| Opção | A favor | Contra |
|---|---|---|
| A. Manter "7h às 21h" | Nenhuma mudança | Não corresponde ao cronograma de líquidos da folha |
| **B. Corrigir para "7h às 20h"** | Fiel à folha; o laxante das 21h continua no item próprio | Nenhum |
| C. Tirar os horários | Nenhum número a conferir | Perde informação que está na folha |

**Escolha: B.** É uma correção de transcrição, não uma decisão clínica. O item continua marcado como conflito entre versões da folha de enema, à espera da UDI.

## D-004 · Tomografia passa a responder pelo formato único (28/11/2026)

**Contexto:** a tomografia respondia por fatos documentais com regras por nome (`documentary-evidence.json`). Seis fatos viraram itens de `orientacoes-preparo.json`: jejum de abdome (4h), jejum com sedação (8h), aviso de abdome com sedação, jejum e macrogol da enterotomografia, contraindicação por reação prévia a contraste e hidratação depois do contraste. As listas de exames saíram das mesmas regras, por script, e o verificador confere regra e lista.

Antes de mudar, gravamos as respostas e os checklists dos 259 exames de TC: 2 perguntas, 2 perfis e 4 combinações de condições. Depois, comparamos o conteúdo (jejum, alergia, hidratação, macrogol e avisos de ausência). As escolhas abaixo saíram dessa comparação.

| Ponto | Escolha | Motivo |
|---|---|---|
| Abdome com sedação (4h × 8h no mesmo documento) | Item de aviso com `substitui`, estado documental; a dúvida entrou nas perguntas do documento de revisão da UDI (pergunta 6) | Não é conflito entre folhas: marcar como `conflito-pendente` faria o paciente ler "folhas diferentes", o que é falso. O profissional e o checklist veem a ressalva "ambiguidade dentro do mesmo documento" |
| Alergia a contraste | O fato continua em `documentary-evidence.json` para disparar o aviso pela pergunta; o item tem o mesmo texto, e um teste exige a igualdade | O mecanismo de aviso disparado também serve à ressonância, que ainda não migrou; dois textos sem teste de igualdade foram a causa do erro da urografia em 16/11 |
| Pergunta só sobre jejum, em exame sem jejum documentado | "Não tenho o jejum deste exame cadastrado. Confirme com o setor." no lugar de "Não tenho essa informação específica registrada" | Diz qual informação falta; a conferência reprova o aviso num exame que tem jejum e reprova a falta dele numa tomografia sem jejum |
| Aviso "inclusive sobre medicamentos" | Mantido quando o exame tem remédio que fica fora da resposta geral por depender de condição (metformina, antialérgico); o profissional é apontado para o checklist | Sem o aviso, o paciente poderia achar que não há nada sobre remédio. O laxante do Doppler renal, que já aparece na resposta, não dispara o aviso |
| Condições no checklist | Cada `condicao` dos dados tem regra explícita no checklist; valor sem regra não aparece, e um teste falha se os dados usarem um | O checklist tratava condição desconhecida como "sempre". Depois do PR #28, o item de alergia a frutos do mar fez tomografias sem preparo aparecerem como "documentadas em parte" no site publicado; esta mudança corrige isso |

**Resultado medido no código final:**
- **Conferência automática:** 277 exames respondem pelo formato único, sem falhas.
- **Retrato dos 814 exames, `main` × branch:** respostas pelo seletor (2 perguntas × 2 perfis) e checklists (sem condição, diabético, alergia, sedação, criança, e com data e hora).
  - **Fora da tomografia:** tudo idêntico, caractere por caractere.
  - **Respostas de tomografia:** nenhuma mudança de jejum, alergia, hidratação, macrogol ou "preparo não cadastrado". Mudaram:
    - a redação do cabeçalho e da situação da informação;
    - a fonte com página para o profissional;
    - em 63 exames, na pergunta só de jejum, a frase do aviso acima.
  - **Checklists de tomografia:**
    - o texto do macrogol passa a ser o da D-002;
    - 75 alertas voltam a "não cadastrado" (correção do efeito do PR #28);
    - a TC de sacroilíaca com contraste passa a "documentado em parte", porque a alergia e a hidratação estão documentadas;
    - o aviso de abdome com sedação ganha a ressalva;
    - nos demais casos, muda só a citação da fonte.

## D-005 · Mamografia, densitometria e ultrassom pélvico no formato único (28/11/2026)

**Contexto:** os três grupos respondiam pelo cadastro herdado. A mamografia tem fonte (documento geral, P42 a P45). Na densitometria, o documento diz "Informações no papel" (P51) e só o questionário tem trecho (P52). O ultrassom pélvico já tinha o item da bexiga cheia.

| Ponto | Escolha | Motivo |
|---|---|---|
| Densitometria sem folha localizada | Os itens do cadastro herdado entram com estado `sem-fonte-documental` e fonte "cadastro herdado". A resposta diz quanto do que mostra vem do cadastro herdado: "parte delas" ou, quando tudo vem dele (por exemplo, a pergunta só de jejum), "informações cadastradas" e "elas vêm do cadastro herdado" | Manter a informação que a UDI já usava sem apresentá-la como documento do hospital; a resposta antiga avisava "fonte não reconciliada" |
| Suspensão de remédio de uso contínuo (cálcio) | "Suspender medicações com cálcio 24 horas antes do exame. Confirme com o médico antes de suspender qualquer remédio." | A D-001 permite dizer qual remédio faz parte do preparo; suspender um remédio contínuo é decisão do médico. A redação genérica "Se o médico indicar: suspender…" lia mal |
| Pergunta só de jejum ou de bexiga, em exame sem essa orientação | "Não tenho o jejum deste exame cadastrado" (ou o equivalente para bexiga) em todos os grupos migrados | Desde o PR #24, a uretrocistografia respondia só com o cabeçalho; a resposta antiga dizia "Não tenho essa informação específica" |
| Pergunta sobre horário de chegada | "Quando chegar" aparece também quando a pergunta é específica | A resposta antiga fazia isso; a nova tinha perdido a "uma hora de antecedência" da densitometria |
| "Quando chegar" e "O que levar" | Continuam no cadastro herdado (orientações gerais) | São orientações gerais, não de um exame; a migração delas fica para depois, como diz o relatório da conferência |
| Proibição de remédio (classe D) | A conferência não exige "dose da folha" para ela | Proibição não tem dose |
| Fato `us-full-abdomen-bladder` | Removido de `documentary-evidence.json` | Os dois grupos que o usavam (US de abdome e pélvico) já respondem pelo item `us-bexiga-cheia-doc` |

**Resultado medido:** no retrato dos 814 exames (`main` × branch), só mudaram os três grupos e, na uretrocistografia, a resposta à pergunta só de jejum, que antes saía vazia. No checklist da densitometria entraram as restrições de 48h (contraste) e 24h (medicina nuclear), com as datas.

## D-006 · Quando o modelo perde o exame, o catálogo responde (29/11/2026)

**Contexto:** depois do PR #30, o site publicado passou em 44 das 47 perguntas, e nenhuma das 3 falhas tem relação com o PR. As interpretações do modelo mudaram de um dia para o outro:
- "tomografia de abdome precisa de jejum?" foi lida como "abdome total", nome que nenhuma tomografia tem;
- na resposta "pediátrica" à pergunta de esclarecimento, a leitura "uretrocistografia pediátrica, com contraste" estava certa, mas a busca exige "com contraste" no nome, e o catálogo escreve "(CONTRASTADO)".

Nos dois casos o chat respondia "não localizei", embora a busca no catálogo, sem o modelo, encontrasse o exame. A terceira falha (H03) foi passageira: nas 3 repetições, passou.

| Opção | A favor | Contra |
|---|---|---|
| Ajustar o prompt do modelo | Ataca a leitura | Não controla a próxima mudança do modelo; seria um remendo por caso |
| **Se a leitura do modelo não encontra exame e o catálogo encontra, o catálogo responde** | Regra geral, como a de 15/11 para nomes técnicos; o modelo nunca deixa a resposta pior do que sem ele | Ignora a leitura do modelo nesses casos, mas ela já não levava a nenhum exame |
| Corrigir só "(CONTRASTADO)" | Resolve a uretrocistografia | Não resolve "abdome total" |

**Escolha:** a segunda, mais a correção de "(CONTRASTADO)" na busca, porque é um defeito real dela. "Encontrar" usa as respostas de "não localizei" do próprio montador e a busca do catálogo com o contexto da conversa.

**Sem o modelo:** quando o modelo não responde (limite de uso ou erro), "tomografia com sedação" sem região caía em "não localizei". Agora pergunta a região, como o caminho com o modelo. Foi a falha passageira da H03.

**Resultado:**
- **Seletor:** no retrato dos 814 exames, `main` × branch, tudo idêntico.
- **Testes:** usam as leituras reais do site em 29/11.
- **Modelo real, 47 perguntas (`19-49-local`):** 46/47. A H03 caiu uma vez no caminho sem modelo, e foi o que motivou o ajuste acima.
- **Depois do ajuste (`19-51-local-parcial`):** H01, H03, H05, X7 e X10 em 3/3.

## D-007 · Ressonância no formato único (29/11/2026)

**Contexto:** a ressonância (100 exames sem contraste e 93 com contraste) respondia pelo cadastro herdado. O documento geral (P57–P73) documenta: não usar metal, chegar 30 minutos antes, levar documento, o termo de gestante e, para o profissional, o pedido por AGHU e APAC. Contraste e sedação estão "no papel" (P35–36, P70–71). O resto da RM com contraste só existe no cadastro herdado.

| Ponto | Escolha | Motivo |
|---|---|---|
| Restrições do serviço (peso, idade, hemocromatose e as outras) | Continuam como fatos em `documentary-evidence.json`; o caminho padronizado mostra o bloco "Antes de vir" / "Restrições do serviço" a partir deles | Os fatos disparam avisos pela pergunta da pessoa. Levar esse mecanismo para o formato único é outro trabalho; duplicar os textos em itens criaria duas fontes |
| Jejum da RM com contraste (4h e 8h no cadastro herdado) | Não vira item; a resposta continua dizendo que o jejum não foi reconciliado | Faltam as condições ("abdômen ou colangiorressonância") e a folha; um item de jejum entraria no checklist com horário calculado |
| Antialérgico da RM com contraste (dexclorfeniramina, sem folha) | Remédio indispensável sem folha não aparece na resposta; aparece o aviso de "Medicamentos", como antes | Mostrar ao paciente um remédio com horário, sem folha do hospital, vai além da D-001. Fica como pergunta ao Ayrton e à UDI. O checklist do profissional continua como estava |
| O que o paciente vê | Só os itens com "paciente" no público | O pedido por AGHU e APAC é orientação para o profissional; a resposta antiga também escondia essa frase do paciente |
| Chegada | Item `tipo: chegada`, mostrado como "Quando chegar"; o texto geral de chegada não se repete | A chegada de 30 minutos tem fonte (P60) |
| Gestante na RM com contraste | Ficam "Informar se está gestante" (cadastro herdado) e o termo de gestante (P73) | As duas frases estavam na resposta; só o termo tem fonte |

**O que ainda lê `preparos.json`, ou seja, a fonte única ainda não está completa:**
- a instrução de chegada (`arrivalInstruction`) dos grupos sem item de chegada;
- o checklist do internado (`registered`);
- o contexto do caminho com Claude (`buildContext`), que ainda carrega o texto herdado da RM com contraste, com dose. Esse caminho só é usado se `CLAUDE_API_KEY` estiver configurada. Em 29/11, o Ayrton confirmou que a Vercel só tem `GROQ_API_KEY`: o caminho não roda em produção, e sem a chave a rota responde pelo caminho determinístico.

**Resultado medido:**
- **Retrato dos 814 exames (`main` × branch):** fora da ressonância, tudo idêntico, inclusive todos os checklists. Nas respostas gerais de ressonância, o conteúdo é o mesmo: restrições, aviso de jejum, aviso de medicamentos, metal, gestante, chegada, acompanhante, creatinina e documentos. Ganharam fonte com página o que vem do documento geral e, para o profissional, o AGHU e a APAC na RM sem contraste.
- **Pergunta só de jejum na RM sem contraste:** "Não tenho o jejum deste exame cadastrado", como nos outros grupos migrados, no lugar de "Não tenho essa informação específica" seguido de "o que levar" e "quando chegar".

**Critérios revistos na migração da RM (mais fiéis à folha, não mais frouxos):**
- **GT-08 (avaliação fallback):** passa a aceitar "termo específico" além de "termo de consentimento", porque a folha diz "devem preencher um termo (papel)" (P73) e "de consentimento" vinha do texto herdado.
- **GT-07:** reconhece "não representam o preparo completo" como aviso de informação parcial.
- **Teste de unidade e e2e de RM:** passam a exigir o aviso de jejum não reconciliado, e não a frase "não foi reconciliada", que vinha da linha "Origem da informação".

**Medição com o modelo real (29/11):**
- **Base, `main` no site publicado, 3 rodadas (`20-19-publicado`):** 47/47.
- **Branch, servidor local, 3 rodadas (`20-27-local`):** 46/47. A falha é de infraestrutura: na primeira chamada depois de recompilar, o servidor devolveu uma página HTML. A pergunta passou nas outras duas rodadas.
- **Comparação resposta a resposta:** só a H32 mudou numa rodada, por variação do modelo (classificou a pergunta como "preparo" e não "bexiga"), num ultrassom que este PR não toca.
- **Outros:** avaliação fallback em 33/40; e2e de RM passando.

## D-008 · Fonte única fechada; o Groq é o único modelo (29/11/2026)

**Contexto:** depois da ressonância, ainda liam texto de `preparos.json`:
- o caminho com Claude (`buildContext`), que não rodava, porque a Vercel só tem `GROQ_API_KEY`;
- o "o que levar" e a chegada padrão;
- a chegada de 1 hora da densitometria;
- o raio-X simples (191 exames);
- o fluxo de solicitação de raio-X;
- o checklist do internado (`registered`).

O Ayrton definiu que todo uso de modelo é pelo Groq.

| Ponto | Escolha | Motivo |
|---|---|---|
| Caminho com Claude | Removido da rota; sem a chave, o site já respondia pelo caminho determinístico | Um único modelo, e só para interpretar a pergunta. Os pacotes `ai` e `@ai-sdk/anthropic` continuam no `package.json`: tirá-los exige um novo `pnpm-lock.yaml`, risco desnecessário na véspera da entrega |
| "O que levar" e chegada padrão | Itens com `aplicaA: { todos: true }`, marcados como cadastro herdado | O documento geral (P1–P13) não traz essa lista nem o horário; estavam escritos direto no código e em `preparos.json` |
| Raio-X simples | Itens do grupo; AGHU (P2) e as condições para avisar ao setor (P6–P11) com fonte; o resto como cadastro herdado | Mesmo conteúdo, agora com origem |
| Fluxo de solicitação de raio-X | Itens `rx-fluxo-*`, em ordem, com `semExameNoCatalogo` (não é de um exame) | Era texto de orientação fora do formato |
| Checklist do internado | Deixou de ler frases do cadastro antigo; lê só itens e fatos | Todos os grupos com preparo têm itens. Efeito: sumiu da mamografia uma linha errada que mandava "prescrever" a proibição de usar remédio na pele |
| `preparos.json` | Só metadados dos grupos e telefones | Um teste impede que texto de orientação volte para lá |

**O que ainda não está no formato único:** as restrições de RM e a alergia a contraste da TC, que são fatos disparados pela pergunta da pessoa (`documentary-evidence.json`). Levá-las é o próximo passo, se houver tempo.

**Resultado medido:**
- **Retrato dos 814 exames, `main` × branch:** mudaram só o raio-X simples (mesmo conteúdo, agora com fonte), a posição da chegada da densitometria e a linha errada do checklist da mamografia. O fluxo de raio-X e a retirada do texto antigo não mudaram nenhuma resposta.
- **Testes:** 243 de lógica.
- **Avaliação fallback:** 33/40.

**Modelo real, mesmo dia (29/11):**
- **Base, `main` publicada, 3 rodadas (`21-07-publicado`):** 47/47.
- **Branch, local, 3 rodadas (`21-15-local`):** 47/47.
- **Comparação resposta a resposta:** só mudaram H17 e H24 (raio-X simples), com o mesmo conteúdo, agora com fonte.

## D-009 · Restrições disparadas pela pergunta também no formato único (29/11/2026)

**Contexto:** depois da D-008, só restavam em `documentary-evidence.json`:
- os 8 avisos disparados pela pergunta da pessoa: 7 restrições de RM e a alergia a contraste da TC;
- 6 fatos que repetiam itens já existentes: jejum de US, de esôfago e de trânsito, e os avisos de urografia e uretrocistografia.

| Ponto | Escolha | Motivo |
|---|---|---|
| Como representar o disparo | Campo `gatilho` (`termos`, `peso` acima de N kg, `idade` abaixo de N anos), com a modalidade em `aplicaA.regra` | É o mesmo mecanismo dos fatos, agora com o vocabulário do padrão e conferido pelo verificador |
| Onde o item aparece | Campo `exibicao`. **`linha`:** alergia de TC, como antes. **`bloco-restricoes`:** peso, idade, hemocromatose e plexo, como antes. **`so-quando-perguntado`:** elastografia, implante e gestação | Mantém exatamente quando cada aviso aparecia |
| Exame que não é feito | Campo `excluiExame` | Peso, idade e contraindicação disparados interrompem a resposta, como antes |
| Alergia de TC | O item que já existia (`tc-contraste-reacao-previa`) ganhou o gatilho; o teste de igualdade com o fato saiu, porque não há mais duas fontes | Fim da duplicação aceita na D-004 |
| Os 6 fatos repetidos e os `fact_ids` | Removidos | Os grupos já respondiam pelos itens |
| `documentary-evidence.json` | Fica só com os hashes das fontes, usados pelos verificadores (`audit:evidence`, `data:check`) | Remover o arquivo mudaria scripts que a tarefa de CI (PRO-35) vai rodar |

**Resultado:**
- **Retrato dos 814 exames, contra o PR #33:** idêntico, exceto o formato da citação no alerta de idade da RM no checklist ("parágrafos 42 e 44" virou "P42 e P44").
- **Testes:** os de restrições disparadas, peso, idade, alergia e camarão continuam passando.

## D-010 · Limpeza da pasta `data` (30/11/2026)

**Contexto:** depois da D-009, `documentary-evidence.json` tinha a lista de fatos vazia e só repetia os hashes de 4 fontes que já estão em `fontes.json`. O código que lia os fatos (`lib/documentary-evidence.ts`) sempre devolvia lista vazia, e o caminho do chat para grupos sem item ainda carregava ramos para fatos que nunca existiam.

| Ponto | Escolha | Motivo |
|---|---|---|
| `documentary-evidence.json` | Removido. As observações que só ele tinha (anotações manuscritas não demonstram vigência; originais guardados fora do repositório) foram para `fontes.json` | Nada mais dependia dos fatos; os hashes já estavam em `fontes.json`, com teste de igualdade |
| `lib/documentary-evidence.ts` | Removido. `evidenceText` (texto da restrição por perfil) foi para `lib/service-restrictions.ts`; os ramos de fatos saíram de `answer-composer.ts` e `inpatient-checklist.ts`; `fact_ids` saiu do tipo `Preparo` | Código morto |
| `scripts/verify-documentary-evidence.mjs` | Removido. Duas checagens que só ele fazia foram para `verify-preparation-standard.mjs`, com testes: a de `conflitos.json` (`validateConflicts`: estado, 2 alternativas, preparos existentes, hash da fonte) e a das associações (`validateAssociations`: cada grupo definido à mão bate com `exames.json`). A conferência opcional de um original local virou `--conferir <arquivo>` e vale para qualquer fonte; argumento desconhecido reprova | Eram os únicos lugares com essas checagens. Uma associação sabotada passou em `ingest:check`, então ela não cobre isso |
| `npm run audit:evidence` | Mantido como atalho para `verify-preparation-standard.mjs` | A D-009 manteve o arquivo porque a tarefa de CI (PRO-35) e `docs/entrega-e-continuidade.md` usam esse comando |
| `exam-preparation-associations.json` | Mantido | Parece sem uso no chat, mas é entrada de `npm run ingest`: gera o `association_review` de `exames.json` |
| `status` de `preparos.json` e o nome do arquivo | Não mudaram | O `status` está desatualizado (TC com contraste "pendente" com itens; enema "ok" em conflito), mas ainda pesa em algumas respostas: corrigir é mudança de comportamento, para depois da entrega |
| `data/README.md` | Novo, com o papel de cada arquivo; um teste exige que a tabela liste exatamente os arquivos da pasta | Impedir que a pasta volte a acumular arquivos sem dono |

**Resultado (execução local, branch `chore/limpeza-pasta-data`):**
- **Retrato completo, contra a `main` limpa:** idêntico byte a byte. O retrato cobre os 814 exames (resposta JSON inteira, 2 perfis, "qual o preparo?" e "precisa de jejum?", texto livre e 6 checklists), as 47 perguntas do conjunto de desenvolvimento e 8 perguntas extras (enema, biópsia, 130 kg, alergia, metformina).
- **Conferência automática:** 0 falhas, relatório sem mudança. **Avaliação fallback:** 33/40, respostas idênticas. **`data:check`, `ingest:check` e auditoria do catálogo:** sem mudança.
- **Testes:** de 242 para 241. Saíram 4 testes de fatos que não existem mais: "registro de fatos vazio", "lista de exames de cada fato bate com a regra" (o `data:check` faz isso para os itens), "fatos duplicados" e "fatos ausentes no preparo". Entraram 3: "os conflitos registrados são válidos", "as associações batem com exames.json; uma divergente reprova" e o que prende `data/README.md` aos arquivos da pasta (reprova com um arquivo novo não listado).
- **`--conferir`:** os 8 originais locais batem com os hashes de `fontes.json`; um arquivo errado reprova.
- **Código sem uso (`tsc --noUnusedLocals --noUnusedParameters`):** os mesmos 2 avisos da `main`, nenhum novo.
- **Não verificado:** testes e2e (Playwright), o caminho com o Groq e o build local completo.
- **Build local:** falha em `/_global-error` também na `main` limpa (problema do ambiente local com Next.js, não desta mudança); a compilação passa.

## D-011 · Enema opaco: preparo de adulto e aviso para criança (30/11/2026)

**Contexto:** no checkpoint de 16/11 a professora pediu para distinguir o enema de adulto e de criança. As folhas divergem:
- **Adulto:** a folha escaneada p4 (versão 2, sem simeticona) e a folha de RX contrastados p7 (versão 1, com simeticona e dieta mais restrita).
- **Criança:** a versão 2 diz "criança não precisa realizar preparo"; a folha de RX contrastados p1 traz dieta, bisacodil e jejum de 6 horas a partir de 7 anos.
- **PDF oficial:** o PDF publicado na página "Preparo de exames" do site do HC-UFPE (`PREPAROENEMAOPACOsite.pdf`, 01/09/2022) tem o mesmo texto da versão 2.

Até aqui, o paciente recebia só "há versões diferentes, peça a folha", e o profissional via as versões misturadas.

| Ponto | Escolha | Motivo |
|---|---|---|
| Qual versão de adulto mostrar | A versão 2, com o PDF do site registrado como fonte adicional (`site-hc-enema-2022`) | É a que o hospital publica ao público; a versão 1 aparece ao profissional como "outra folha para adulto", e o paciente é avisado de que existe outra folha |
| Criança | Não dar instruções ao paciente: dizer que as folhas não concordam, não usar o preparo de adulto e confirmar com o setor antes de laxante ou jejum. Ao profissional, as duas folhas lado a lado, e o aviso de que abaixo de 7 anos nenhuma folha orienta | Metade de uma divergência é fácil de seguir sozinha (pular o preparo ou dar laxante). A primeira versão listava as duas ao paciente, e o caso DOC-03 da avaliação reprovou: a regra proíbe citar a dispensa ao paciente |
| Quando é criança | Palavra de criança (criança, filho, bebê, pediátrico…) ou idade abaixo de 18 anos; a idade prevalece ("filho de 30 anos" é adulto). "E se for criança?" logo depois de uma pergunta sobre o enema também vale | Responsável pergunta assim |
| "Leite de magnésia" no item `rx-enema-v2-laxantes` | Trocado por "hidróxido de magnésio" (o princípio ativo); a dose da folha, com o nome original, continua para o profissional | A conferência acusou marca ao paciente (D-001) |
| Horários dos laxantes ao paciente | Mantidos ("às 20h", "às 10h e às 21h"), sem quantidade | O que o paciente precisa seguir é o horário; a dose é que fica com o médico (D-001), e a conferência trata como dose só quantidade e "de N em N horas" |
| Dose da folha pediátrica ao profissional | Exceção registrada em `evaluation/conferencia-excecoes.json` | A checagem "dose de adulto em exame pediátrico" não distingue a dose da própria folha pediátrica |

**Os conflitos continuam pendentes** (`rx-enema-opaco-adulto-versao` e `rx-enema-opaco-pediatrico-preparo`, PRO-34). Isto não é homologação clínica: a UDI decide.

**Resultado (local):**
- **Retrato contra a `main`:** só mudaram as 5 respostas de enema (4 perguntas extras e a X6). Os 814 exames e as outras 46 perguntas ficaram idênticos.
- **Conferência automática:** 1.634 respostas (enema adulto nos dois perfis, criança só nas checagens de dose e marca); 1 achado com exceção registrada.
- **Avaliação fallback:** 33/40, com as mesmas falhas da `main` nos casos de enema (GT-17 e GT-18 dependem de critérios antigos de fonte e cronograma).
- **Testes e build:** 243 testes (os 241 da `main` depois da D-010, mais 2 do enema), `tsc`, `data:check`, `ingest:check` e build ok.
- **e2e:** 12/13 nas 2 rodadas, com a mesma falha intermitente do campo de mensagem.
