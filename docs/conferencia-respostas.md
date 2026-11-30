# Conferência das respostas contra o formato padronizado

Gerado por `npm run answers:report`. Não edite à mão: o teste `lib/answer-conformance.test.ts` falha se este arquivo não corresponder à versão atual.

## O que é conferido

Para cada exame do catálogo, nos perfis paciente e profissional, o teste gera a resposta pelo caminho do seletor (o mesmo do site, sem modelo de linguagem) e a compara com `data/orientacoes-preparo.json`. O que se espera vem só dos dados; a conferência não usa o código que monta a resposta.

| Checagem | Onde vale | O que reprova |
|---|---|---|
| dose-ao-paciente | catálogo inteiro | número com mg, gotas, comprimidos, vidros, caixas ou esquema "de 8 em 8 h" na resposta ao paciente |
| marca-ao-paciente | catálogo inteiro | nome comercial (Dulcolax, Muvinlax, Polaramine…) na resposta ao paciente |
| dose-de-adulto-em-exame-pediatrico | catálogo inteiro, os dois perfis | dose em mg ou comprimidos num exame pediátrico |
| item-indispensavel-ausente / item-ausente | exames que respondem pelo formato único | item do exame (sem condição do paciente) que não aparece na resposta |
| conflito-sem-aviso | idem | item de folhas divergentes mostrado sem dizer que as folhas divergem |
| sem-aviso-de-validacao-pendente | idem | resposta que não avisa que as orientações aguardam confirmação |
| dose-da-folha-ausente-para-profissional | idem, perfil profissional, exames de adulto | remédio mostrado sem a dose como está na folha (proibições, classe D, não têm dose) |
| restricao-do-servico-ausente | ressonância | restrição do serviço (peso, idade, hemocromatose) que deveria ser lembrada e não aparece |
| jejum-nao-reconciliado-sem-aviso / -exibido | ressonância com contraste | falta o aviso de jejum não reconciliado, ou aparece um jejum em horas do cadastro herdado |
| remedio-sem-folha-exibido / aviso-de-medicamentos-ausente | exames com remédio indispensável sem folha | o remédio aparece, ou falta o aviso de medicamentos no lugar dele |
| aviso-de-ausencia-indevido | idem | "preparo não cadastrado" num exame que tem itens, ou "jejum não cadastrado" num exame que tem jejum |
| aviso-de-jejum-ausente | idem, tomografia | exame com itens, sem jejum documentado, que não avisa que o jejum não está cadastrado |

**O que a conferência não prova.** Ela compara a resposta com o item, não o item com a folha. A fidelidade do item à folha depende da revisão da UDI; a seção "Coerência entre item e folha" pega só números divergentes. O caminho com o modelo de linguagem (texto livre) é medido à parte, pelo `npm run eval:dev`.

## Resumo

|  | Quantidade |
|---|---|
| Exames do catálogo conferidos | 814 |
| Exames sem código no catálogo conferidos pela mensagem (enema opaco, biópsia pulmonar) | 3 |
| Respostas conferidas (cada exame nos 2 perfis) | 1634 |
| Exames que já respondem pelo formato único | 674 |
| Falhas encontradas | 1 |
| Falhas sem exceção registrada | 0 |

## Falhas

| Exame | Perfil | Checagem | Detalhe | Motivo registrado |
|---|---|---|---|---|
| ENEMA-OPACO-CRIANCA | professional | dose-de-adulto-em-exame-pediatrico | "1 comprimido" | É a dose da própria folha pediátrica (RX contrastados p1: 1 comprimido às 20h da antevéspera e 1 às 21h da véspera), mostrada só ao profissional, ao lado da folha que diz que criança não faz preparo (D-011). |

As exceções ficam em `evaluation/conferencia-excecoes.json`, cada uma com o motivo. Uma exceção que deixa de acontecer também reprova o teste, para a lista não envelhecer.

## Exames que respondem pelo formato único

| Grupo | Exames | Falhas |
|---|---|---|
| densitometria_ossea | 4 | 0 |
| mamografia | 5 | 0 |
| radiologia_sem_preparo | 191 | 0 |
| rm_contraste | 93 | 0 |
| rm_simples | 100 | 0 |
| rx_enema_opaco_adulto | 1 | 0 |
| rx_enema_opaco_crianca | 1 | 1 |
| rx_esofago | 6 | 0 |
| rx_histerossalpingografia | 1 | 0 |
| rx_transito_intestinal | 2 | 0 |
| rx_uretrocistografia_adulto | 1 | 0 |
| rx_uretrocistografia_crianca | 1 | 0 |
| rx_urografia_excretora | 2 | 0 |
| tc_biopsia_pulmonar | 1 | 0 |
| tc_contraste | 148 | 0 |
| tc_simples | 111 | 0 |
| us_abdômen | 2 | 0 |
| us_doppler_arterias_renais | 1 | 0 |
| us_pelvica_vias_urinarias | 3 | 0 |

**Frases da parte de preparo sem item de origem.** Nenhuma: toda frase da parte de preparo corresponde a um item com fonte.

Fora da parte de preparo, as seções "O que levar", "Quando chegar" e "Contato do setor" ainda vêm do cadastro herdado (`data/preparos.json`, orientações gerais) e não têm item no formato único.

## Antes da migração (só relatório)

Estes exames têm itens no formato único, mas o chat ainda responde pelo caminho antigo. A busca é pelo texto do item: uma frase equivalente com outras palavras conta como ausente. Os números medem quanto a resposta atual se afasta do formato único e servem de linha de base para a migração, não como contagem de erros.

Nenhum: todos os grupos que têm itens já respondem pelo formato único.

## Coerência entre item e folha

Duas regras. Todo número do texto e da dose de um item precisa aparecer no trecho literal da folha guardado no item. E o prazo em ISO 8601 (`momento`), que o checklist do internado usa para calcular datas, precisa bater com o texto: `-P1D` com véspera, `-P2D` com antevéspera ou 48 horas, `PT12H` com 12 horas.

Nenhum número divergente.
