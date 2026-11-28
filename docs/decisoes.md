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
- **Item `tc-entero-macrogol`:** a marca sai do `texto` e fica no `nomeComercial`.
- **Conferência:** "trazer N caixa(s)" passa a ser aceito como quantidade para levar; qualquer outra quantidade continua reprovando.

## D-003 · Enema opaco: horário do cronograma da véspera (28/11/2026)

**Contexto:** o item `rx-enema-v1-cronograma-vespera` dizia "cronograma de água, chá e mingau das 7h às 21h". Na folha (raio-X contrastados, p7, conferida na imagem), o cronograma de água, chá e mingau vai das 7h às 20h; às 21h está o bisacodil, que já é outro item (`rx-enema-v1-laxantes-vespera`). A conferência apontou o "21" fora do trecho literal.

| Opção | A favor | Contra |
|---|---|---|
| A. Manter "7h às 21h" | Nenhuma mudança | Não corresponde ao cronograma de líquidos da folha |
| **B. Corrigir para "7h às 20h"** | Fiel à folha; o laxante das 21h continua no item próprio | Nenhum |
| C. Tirar os horários | Nenhum número a conferir | Perde informação que está na folha |

**Escolha: B.** É uma correção de transcrição, não uma decisão clínica. O item continua marcado como conflito entre versões da folha de enema, à espera da UDI.
