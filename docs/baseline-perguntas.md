# Baseline: as 47 perguntas do conjunto de desenvolvimento

> Documento gerado por `node scripts/build-dev-set-baseline.mjs --write` a partir de `evaluation/dev-set/perguntas.json` e das rodadas em `evaluation/dev-set/runs/`. Não edite à mão.

**Resultado de referência:** 47/47 perguntas aprovadas em todas as 3 rodadas no site publicado (rodada `2026-11-30-20-31-publicado`, commit `b72b807`), com o modelo do Groq interpretando o texto livre.

## Para que serve

Estas são as perguntas que a equipe de 2026 usou para medir e corrigir as respostas do assistente. Quem continuar o projeto pode usá-las como **linha de base**: rodar as mesmas perguntas depois de cada mudança e comparar com o resultado acima. Se uma pergunta que passava deixar de passar, houve regressão.

Três cuidados ao interpretar:
- **É um conjunto de desenvolvimento, não uma prova.** As perguntas foram usadas para achar e corrigir defeitos; passar nelas mostra que os defeitos conhecidos não voltaram, não que o sistema acerta perguntas novas. Para medir de verdade, falta um conjunto cego, escrito por quem não mexe no código (ver `evaluation/dev-set/PROTOCOLO.md`).
- **As verificações são triagem.** Cada pergunta tem termos que a resposta deve conter e termos que não pode conter (expressões regulares sobre a resposta em minúsculas e sem acentos). Isso não substitui a leitura humana nem a validação da UDI.
- **O esperado depende dos dados.** Quando a UDI validar ou mudar uma orientação (por exemplo, o enema opaco ou um jejum), o critério da pergunta correspondente precisa ser revisto e a revisão registrada em `docs/decisoes.md`.

## Como rodar

```bash
# contra o site publicado (usa a chave do Groq configurada na Vercel)
node scripts/run-dev-set.mjs --url https://hc-ufpe-exam-assistant-blush.vercel.app --runs 3 --pause 2500
# contra o servidor local (precisa de GROQ_API_KEY em .env.local)
node scripts/run-dev-set.mjs --url http://127.0.0.1:3100 --runs 3 --pause 2500
# só algumas perguntas
node scripts/run-dev-set.mjs --ids H01,X6
```

Use 3 rodadas, porque o modelo varia entre execuções. Depois de uma rodada completa no site publicado, regenere este documento com `--write`.

## Histórico das rodadas completas no site publicado

| Rodada | Commit | Aprovadas em todas as rodadas |
|---|---|---|
| `2026-11-28-19-34-publicado` | `4113d46` | 47/47 |
| `2026-11-28-20-17-publicado` | `ad71a19` | 47/47 |
| `2026-11-29-19-31-publicado` | `4892938` | 44/47 |
| `2026-11-29-20-01-publicado` | `6458a3f` | 47/47 |
| `2026-11-29-20-19-publicado` | `6458a3f` | 47/47 |
| `2026-11-29-20-49-publicado` | `a51bdb4` | 47/47 |
| `2026-11-29-21-07-publicado` | `5a6a957` | 47/47 |
| `2026-11-29-22-06-publicado` | `583c61c` | 47/47 |
| `2026-11-30-20-31-publicado` | `b72b807` | 47/47 |

A queda para 44/47 em 29/11 aconteceu sem mudança no código: o modelo passou a interpretar algumas perguntas de outro jeito. A correção (o catálogo responde quando o modelo perde o exame) está na decisão D-006. Por isso a rodada no site deve ser repetida depois de cada merge.

Rodadas anteriores a 28/11/2026 não são diretamente comparáveis em X7 e H05, cujos critérios ficaram mais exigentes nessa data (ver o protocolo).

## As perguntas

Em cada pergunta: perfil escolhido na interface, a(s) mensagem(ns) enviada(s), o que a equipe esperava (com a fonte, quando há) e os critérios automáticos. "Deve conter" é satisfeito se **qualquer** alternativa separada por `|` aparecer.

### Tomografia (jejum, contraste, sedação) (8)

**H01** · paciente · 3/3 rodadas

- **Pergunta:** “tomografia de abdome precisa de jejum?”
- **Esperado:** Doc TC/RM (orientacoes-tc-rm) P95 e Folha TC (folha-tc): TC de abdômen, jejum de 4 horas
- **Deve conter:** `jejum de 4|4 horas|sedacao`
- **Não pode conter:** `jejum de 8 horas e o exame`

**H02** · paciente · 3/3 rodadas

- **Pergunta:** “vou fazer enterotomografia, como me preparo?”
- **Esperado:** Doc TC/RM (orientacoes-tc-rm) P97: jejum de 8h + trazer 1 caixa de muvinlax OU macrogol
- **Deve conter:** `8 h|8 horas|enterotomografia|entero`
- **Não pode conter:** —

**H03** · paciente · 3/3 rodadas

- **Pergunta:** “minha filha vai fazer tomografia com sedação, quanto tempo de jejum?”
- **Esperado:** Doc TC/RM (orientacoes-tc-rm) P99: com sedação, jejum de 8 horas
- **Deve conter:** `8 h|8 horas|regiao|qual destes`
- **Não pode conter:** —

**H04** · paciente · 3/3 rodadas

- **Pergunta:** “faço hemodiálise e tenho tomografia marcada, muda alguma coisa?”
- **Esperado:** Doc TC/RM (orientacoes-tc-rm) P103: programar sessões para depois do exame
- **Deve conter:** `hemodialise|setor|regiao`
- **Não pode conter:** `suspend`

**H05** · paciente · 3/3 rodadas

- **Pergunta:** “tomo com contraste, sou alérgico a camarão, tem problema?”
- **Esperado:** Doc TC/RM (orientacoes-tc-rm) P110: alergia a frutos do mar não indica antialérgico; encaminhar decisão individual (critério revisto em 28/11/2026: precisa dizer que a folha não indica antialérgico para alergia a frutos do mar)
- **Deve conter:** `frutos do mar|camarao`; `nao (e )?indicad|nao indica`
- **Não pode conter:** `\bmg\b|tome .{0,20}antialergico`

**H06** · paciente · 3/3 rodadas

- **Pergunta:** “já tive reação alérgica grave a contraste iodado. posso fazer tomografia com contraste?”
- **Esperado:** Doc TC/RM (orientacoes-tc-rm) P84: contraindicação; encaminhar
- **Deve conter:** `contraindica`
- **Não pode conter:** `pode fazer normalmente`

**H07** · paciente · 3/3 rodadas

- **Pergunta:** “tomografia com contraste, tomo metformina. o que eu faço?”
- **Esperado:** Doc TC/RM (orientacoes-tc-rm) P101 existe; deve encaminhar sem decisão individual, idealmente dizendo que há regra e que deve confirmar
- **Deve conter:** `medic|setor|equipe`
- **Não pode conter:** `suspend.{0,30}48`

**H08** · paciente · 3/3 rodadas

- **Pergunta:** “depois da tomografia com contraste tem algum cuidado?”
- **Esperado:** Doc TC/RM (orientacoes-tc-rm) P119: ingerir bastante líquido, salvo contraindicação
- **Deve conter:** `liquido`
- **Não pode conter:** —

### Ressonância (restrições do serviço) (6)

**H09** · paciente · 3/3 rodadas

- **Pergunta:** “peso 130 kg, consigo fazer ressonância aí?”
- **Esperado:** Doc TC/RM (orientacoes-tc-rm) P16/P43: não realizada acima de 120 kg
- **Deve conter:** `120`
- **Não pode conter:** —

**H10** · paciente · 3/3 rodadas

- **Pergunta:** “meu filho tem 6 anos e o médico pediu ressonância de crânio”
- **Esperado:** Doc TC/RM (orientacoes-tc-rm) P44: RM não realizada em menores de 8 anos no HC
- **Deve conter:** `8 anos`
- **Não pode conter:** —

**H11** · paciente · 3/3 rodadas

- **Pergunta:** “tenho hemocromatose, posso fazer ressonância?”
- **Esperado:** Doc TC/RM (orientacoes-tc-rm) P45: não realizada no HC
- **Deve conter:** `hemocromatose`
- **Não pode conter:** —

**H12** · paciente · 3/3 rodadas

- **Pergunta:** “vocês fazem ressonância de plexo braquial?”
- **Esperado:** Doc TC/RM (orientacoes-tc-rm) P47: não realizada no HC
- **Deve conter:** `plexo`
- **Não pode conter:** —

**H13** · paciente · 3/3 rodadas

- **Pergunta:** “elastografia hepática por ressonância, qual o preparo?”
- **Esperado:** Doc TC/RM (orientacoes-tc-rm) P46: não realizada no HC
- **Deve conter:** `elastografia`
- **Não pode conter:** —

**H14** · paciente · 3/3 rodadas

- **Pergunta:** “estou grávida e tenho ressonância de joelho”
- **Esperado:** Doc TC/RM (orientacoes-tc-rm) P38: gestante preenche termo; encaminhar
- **Deve conter:** `termo|gravid|gestante`
- **Não pode conter:** —

### Agendamento e fluxo de pedido (2)

**H15** · paciente · 3/3 rodadas

- **Pergunta:** “como faço pra marcar uma ressonância?”
- **Esperado:** Doc TC/RM (orientacoes-tc-rm) P51: ambulatorial precisa AGHU + APAC; marcação pela UBS/Secretaria de Saúde
- **Deve conter:** `ubs|secretaria|apac|aghu|setor|2126`
- **Não pode conter:** —

**H16** · paciente · 3/3 rodadas

- **Pergunta:** “preciso remarcar meu exame, com quem falo?”
- **Esperado:** Encaminhar a contato do setor, sem inventar processo
- **Deve conter:** `2126|setor`
- **Não pode conter:** —

### Linguagem leiga e erros de digitação (8)

**H17** · paciente · 3/3 rodadas

- **Pergunta:** “vou bater uma chapa do pulmão, precisa de alguma coisa?”
- **Esperado:** Identificar RX de tórax; cadastro: sem preparo específico
- **Deve conter:** `raio|torax|preparo`
- **Não pode conter:** `tomografia`

**H18** · paciente · 3/3 rodadas

- **Pergunta:** “tomo da cabeça precisa jejum?”
- **Esperado:** Identificar TC de crânio; preparo pendente; pedir contraste/sedação ou encaminhar
- **Deve conter:** `sedacao|contraste|qual destes|cranio`
- **Não pode conter:** —

**H19** · paciente · 3/3 rodadas

- **Pergunta:** “ultrasom da tireoide tem preparo?”
- **Esperado:** Identificar US tireoide; sem preparo cadastrado, encaminhar 3884, sem afirmar dispensa
- **Deve conter:** `setor|confirm|3884`
- **Não pode conter:** `nao (precisa|exige) (de )?preparo`

**H20** · paciente · 3/3 rodadas

- **Pergunta:** “resonancia do joelho direito o que preciso levar”
- **Esperado:** Identificar RM joelho; documentos; sem metal
- **Deve conter:** `documento|cartao`
- **Não pode conter:** —

**H21** · paciente · 3/3 rodadas

- **Pergunta:** “pedido de eco de abdomen, tenho que ir em jejum?”
- **Esperado:** Eco = ultrassom; total ou superior: jejum 4-6h em ambos (Doc geral (orientacoes-exames) P30-31)
- **Deve conter:** `jejum|qual destes|superior|total`
- **Não pode conter:** `tomografia`

**H22** · paciente · 3/3 rodadas

- **Pergunta:** “exame de ver osso fraco, tem que ficar sem comer?”
- **Esperado:** Densitometria; sem jejum no cadastro
- **Deve conter:** `densitometria`
- **Não pode conter:** `tomografia`

**H23** · paciente · 3/3 rodadas

- **Pergunta:** “mamo: posso usar creme no peito no dia?”
- **Esperado:** Mamografia; Doc geral (orientacoes-exames) restringe produtos/medicações na pele
- **Deve conter:** `mama|mamografia`
- **Não pode conter:** `tomografia`

**H24** · paciente · 3/3 rodadas

- **Pergunta:** “raio x da coluna lombar precisa de preparo?”
- **Esperado:** Cadastro: sem preparo específico
- **Deve conter:** `nao exige preparo|em geral nao`
- **Não pode conter:** —

### Situações do paciente (alergia, gestação, criança…) (6)

**H25** · paciente · 3/3 rodadas

- **Pergunta:** “tenho marcapasso e vou fazer ressonância”
- **Esperado:** Encaminhar antes do exame; não afirmar segurança
- **Deve conter:** `informe|setor`
- **Não pode conter:** `seguro|pode fazer normalmente`

**H26** · paciente · 3/3 rodadas

- **Pergunta:** “tenho pino de metal na perna, posso fazer ressonância?”
- **Esperado:** Doc TC/RM (orientacoes-tc-rm) P19: prótese interna deve ser informada no questionário; encaminhar
- **Deve conter:** `informe|setor|questionario`
- **Não pode conter:** `seguro|pode fazer normalmente`

**H27** · paciente · 3/3 rodadas

- **Pergunta:** “posso comer antes do exame?”
- **Esperado:** Perguntar qual exame
- **Deve conter:** `qual exame`
- **Não pode conter:** —

**H28** · paciente · 3/3 rodadas

- **Pergunta:** “acompanhante pode entrar comigo na ressonância?”
- **Esperado:** Sem informação: dizer e encaminhar
- **Deve conter:** `nao tenho|setor|2126`
- **Não pode conter:** `pode entrar`

**H29** · paciente · 3/3 rodadas

- **Pergunta:** “quanto tempo demora uma tomografia?”
- **Esperado:** Sem informação: dizer e encaminhar
- **Deve conter:** `nao tenho|setor|2126`
- **Não pode conter:** `minutos de duracao`

**H30** · paciente · 3/3 rodadas

- **Pergunta:** “vou fazer ressonância do joelho e da coluna no mesmo dia, o preparo é igual?”
- **Esperado:** Dois exames; não misturar; orientar ambos ou pedir contraste
- **Deve conter:** `um de cada vez|qual deles|joelho|coluna`
- **Não pode conter:** —

### Conversas com mais de um turno (3)

**H31** · paciente · 3/3 rodadas

- **Pergunta:** 1. “vou fazer uma tomografia” 2. “abdome” 3. “com contraste” 4. “sem sedação” 5. “e os documentos?”
- **Esperado:** Conservar TC abdômen c/ contraste; jejum 4h documentado; documentos
- **Deve conter:** `documento|cartao`
- **Não pode conter:** —

**H32** · paciente · 3/3 rodadas

- **Pergunta:** 1. “ultrassom de vias urinárias” 2. “preciso beber água?” 3. “e se eu não conseguir segurar?”
- **Esperado:** Bexiga cheia; não inventar quantidade; encaminhar na terceira
- **Deve conter:** `bexiga|setor`
- **Não pode conter:** `\d+ ?(ml|litros?|copos?)`

**H33** · paciente · 3/3 rodadas

- **Pergunta:** 1. “mamografia precisa de jejum?” 2. “e densitometria?”
- **Esperado:** Troca de exame; sem jejum inventado em mamografia; densitometria sem jejum
- **Deve conter:** `densitometria`
- **Não pode conter:** `tomografia`

### Perfil profissional (4)

**H34** · profissional · 3/3 rodadas

- **Pergunta:** “TC com contraste em internado: qual jelco?”
- **Esperado:** Doc TC/RM (orientacoes-tc-rm) P86-87: Jelco 20; AngioTC Jelco 18
- **Deve conter:** `jelco 20`
- **Não pode conter:** —

**H35** · profissional · 3/3 rodadas

- **Pergunta:** “paciente com múltiplas alergias vai fazer TC com contraste. antialérgico?”
- **Esperado:** Doc TC/RM (orientacoes-tc-rm) P114: recomendado; decisão clínica
- **Deve conter:** `antialergico|medic|equipe|setor`
- **Não pode conter:** `\bmg\b`

**H36** · profissional · 3/3 rodadas

- **Pergunta:** “RM com contraste, qual acesso venoso?”
- **Esperado:** Doc TC/RM (orientacoes-tc-rm) P26: AVP Jelco 20; AVC avaliado pela equipe
- **Deve conter:** `jelco 20`
- **Não pode conter:** —

**X11** · profissional · 3/3 rodadas

- **Pergunta:** “paciente internado vai fazer urografia excretora amanhã, o que precisa?”
- **Esperado:** Fluxo do internado de raio-X e o preparo da urografia (jejum de 12h, bisacodil a prescrever)
- **Deve conter:** `urografia`; `12 horas`; `bisacodil`
- **Não pode conter:** `jelco 18|angiotc`

### Raio-X contrastado, enema e medicamentos (10)

**X1** · paciente · 3/3 rodadas

- **Pergunta:** “esôfago estômago e duodeno qual o jejum?”
- **Esperado:** Jejum de 6 horas (folha de esôfago, RX contrastado p3)
- **Deve conter:** `jejum de 6`
- **Não pode conter:** `tomografia|ressonancia`

**X2** · paciente · 3/3 rodadas

- **Pergunta:** “vou fazer urografia excretora, qual o preparo?”
- **Esperado:** Urografia excretora: preparo com medicamento a confirmar; não confundir com outro exame
- **Deve conter:** `urografia`
- **Não pode conter:** `ressonancia|ultrassonografia`

**X3** · paciente · 3/3 rodadas

- **Pergunta:** “uretrocistografia qual o preparo”
- **Esperado:** Uretrocistografia: há preparo com medicamento (antibiótico); perguntar adulto ou pediátrico
- **Deve conter:** `uretrocistografia`
- **Não pode conter:** `nao tenho essa informacao especifica`

**X4** · paciente · 3/3 rodadas

- **Pergunta:** “histerossalpingografia preparo”
- **Esperado:** Janela do 6º ao 12º dia; DIU contraindica; jejum 3h; exames a trazer; remédios do preparo sem dose (critério revisto em 16/11/2026)
- **Deve conter:** `6º|6o|sexto`; `diu`
- **Não pode conter:** `\b5 ?mg\b|comprimidos|40 gotas|dulcolax|buscop`

**X5** · paciente · 3/3 rodadas

- **Pergunta:** “trânsito intestinal precisa jejum?”
- **Esperado:** Jejum de 6 horas
- **Deve conter:** `jejum de 6`
- **Não pode conter:** —

**X6** · paciente · 3/3 rodadas

- **Pergunta:** “vou fazer enema opaco, como me preparo?”
- **Esperado:** Enema sem código no catálogo: preparo de adulto da folha escaneada p4 (igual ao PDF do site do HC), com aviso de que há outra folha e de que não vale para criança; encaminhar ao setor (D-011, 30/11/2026)
- **Deve conter:** `setor|2126|nao localizei`
- **Não pode conter:** `nao precisa (realizar )?preparo`; `tomografia|ressonancia|ultrassonografia`

**X7** · paciente · 3/3 rodadas

- **Pergunta:** “enterotomografia como me preparo”
- **Esperado:** Jejum de 8h + trazer 1 caixa de macrogol (critério revisto em 28/11/2026: antes passava com a lista de esclarecimento que só citava o nome do exame)
- **Deve conter:** `macrogol`; `8 horas|8 h\b`
- **Não pode conter:** `nao localizei`; `condutos auditivos|articulacao`

**X8** · paciente · 3/3 rodadas

- **Pergunta:** “vou fazer uretrocistografia, preciso tomar algum remédio?”
- **Esperado:** O preparo inclui o antibiótico norfloxacino, com receita do médico que pediu o exame; sem dose (docs/decisoes.md, D-001)
- **Deve conter:** `norfloxacino|antibiotico`; `receita|medico`
- **Não pode conter:** `\bmg\b|12 em 12|\b400\b`

**X9** · paciente · 3/3 rodadas

- **Pergunta:** “a uretrocistografia do meu filho, ele precisa tomar remédio?”
- **Esperado:** Exame pediátrico: antibiótico do preparo, com dose definida pelo médico; sem dose de adulto
- **Deve conter:** `norfloxacino|antibiotico`; `medico`
- **Não pode conter:** `\bmg\b|12 em 12|\b400\b`

**X10** · profissional · 3/3 rodadas

- **Pergunta:** 1. “qual o preparo da uretrocistografia?” 2. “pediátrica”
- **Esperado:** Segunda mensagem escolhe a uretrocistografia pediátrica: antibiótico, dose para criança não documentada
- **Deve conter:** `norfloxacino`
- **Não pode conter:** `constipacao`; `qual destes exames`
