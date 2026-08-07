# Roleta e feedback competitivo do quiz

## Objetivo

Corrigir a ilusão física da roleta e tornar cada acerto do quiz evidente, preservando a estética atual do aplicativo. A mudança também apresenta o melhor resultado obtido em uma única partida de quiz, sem substituir a pontuação acumulada por apelido.

## Escopo aprovado

- Manter a estética geral atual. Não aplicar nenhuma das propostas de reformulação visual apresentadas no brainstorming.
- Separar o ponteiro fixo do disco giratório.
- Exibir as categorias ativas dentro das fatias da roleta.
- Fazer o disco parar com a categoria já sorteada sob o ponteiro.
- Exibir uma faixa `Você` versus `Recorde` durante os quizzes.
- Exibir `ACERTOU!`, confetes breves e o incremento do placar por aproximadamente 0,8 segundo antes da próxima pergunta objetiva.
- Embaralhar as alternativas dos quizzes objetivos de Franco e Lustri a cada apresentação de pergunta.

## Roleta

### Estrutura

`WheelScreen` terá um contêiner estático com dois elementos irmãos:

1. ponteiro fixo, fora do elemento que recebe a rotação;
2. disco, contendo fatias, rótulos em pequenas tiras claras e o hub central.

Somente o disco gira. Os rótulos usam `Prêmio`, `Quiz` e `Missão` conforme as categorias ativas. Categorias desativadas no painel do facilitador não aparecem. Uma categoria ocupa o disco inteiro, duas ocupam metades e três ocupam terços.

### Movimento e parada

A categoria continua sendo sorteada antes da animação, com as probabilidades atuais. O ponteiro representa `0°`, na posição de 12 horas, e a ordem das fatias preserva a ordem de `enabledCategories`. Com `n` categorias, a primeira fatia é centralizada em `0°`, o gradiente começa em `-180° / n` e o centro da fatia de índice `i` fica em `i × 360° / n`, no sentido horário. Após quatro voltas, o ângulo final do disco é `4 × 360° - i × 360° / n`. O disco desacelera até esse ângulo e centraliza a fatia sorteada sob o ponteiro. O estado revelado conserva exatamente o mesmo ângulo final, evitando salto visual ou retorno à posição inicial.

Os rótulos orbitam com suas fatias, mas sua caixa interna recebe contrarrotação para continuar horizontal e legível durante a desaceleração e na parada. O contexto volátil da participação carrega uma cópia de `enabledCategories`; assim, as mesmas categorias e a mesma ordem ficam disponíveis nos estados `ready`, `spinning`, Teste Surpresa e `revealed`. O modo de movimento reduzido não executa voltas: aplica diretamente o ângulo equivalente sem as quatro voltas e usa apenas uma transição curta.

As probabilidades permanecem inalteradas: com todas as categorias ativas, Shot 5%, Quiz 47,5% e Missão 47,5%. O tamanho visual das fatias comunica as opções disponíveis, não a probabilidade matemática de cada resultado.

## Placar de partida

### Definição

O placar mostrado no quiz tem duas partes:

- `Você`: pontos conquistados na participação atual, calculados por `currentPoints - startingPoints`;
- `Recorde`: maior `pointsEarned` entre participações concluídas cujo `mainCategory` seja `quiz`, acompanhado do apelido registrado.

Uma pergunta surpresa acertada integra os pontos da participação atual e, caso a categoria principal sorteada seja Quiz, integra o resultado daquela partida. A pontuação acumulada por apelido continua sendo persistida e exibida no painel do facilitador como hoje.

O recorde é derivado dos dados já existentes em `participations`; não será criado campo novo no snapshot. No início da participação, antes de qualquer resultado atual poder ser anexado, o seletor calcula o recorde histórico e guarda esse valor no contexto volátil da participação. A faixa usa esse valor congelado durante toda a partida, inclusive depois que um voto terminal do quiz Ambos já tiver sido persistido. Se ainda não houver partida de quiz concluída, a faixa mostra `Recorde: —`; o primeiro ponto positivo da pessoa atual passa imediatamente a mostrar `Novo recorde!`. Em empate, permanece o primeiro recordista encontrado na ordem persistida. Se a pontuação atual ultrapassar o recorde histórico, a faixa troca o lado do recorde por `Novo recorde!` durante o restante da partida.

### Onde aparece

A faixa compacta fica no topo das telas do quiz objetivo de Franco/Lustri e do quiz Ambos, incluindo a tela de porcentagens do Ambos. Ela não aparece no Teste Surpresa isolado nem nas demais categorias.

## Feedback de acerto

Ao responder corretamente uma pergunta objetiva:

1. o fluxo registra o acerto em memória e seleciona imediatamente o destino posterior ao feedback;
2. se houver outra pergunta, o destino preparado é essa pergunta;
3. se o conjunto acabou, o fluxo cria também o registro terminal de esgotamento e prepara a celebração como destino;
4. o snapshot completo — somente acerto ou acerto mais encerramento — é salvo uma única vez;
5. após o salvamento, a tela entra em um estado intermediário de acerto, ainda mostrando a pergunta respondida e carregando o destino já preparado;
6. aparecem `ACERTOU!`, confetes breves e destaque no novo valor de `Você`;
7. após aproximadamente 0,8 segundo, uma ação idempotente apenas troca para o destino preparado, sem novo salvamento e sem novo sorteio.

Enquanto o feedback está ativo, novas interações ficam bloqueadas. Falha ao salvar continua usando o mecanismo atual de tentativa novamente e não inicia a animação antes da persistência bem-sucedida. Resposta errada e desistência mantêm o encerramento atual. O quiz Ambos conserva sua tela de resultado e porcentagens, pois ela já comunica maioria/minoria explicitamente; recebe apenas a faixa de placar.

## Ordem das alternativas

As quatro alternativas dos quizzes objetivos de Franco e Lustri serão embaralhadas em tempo de execução, sem alterar os arquivos de conteúdo e sem mudar `correctOptionId`. Uma função pura de embaralhamento recebe a lista e números aleatórios injetados, devolve uma cópia em nova ordem e nunca altera o array original.

O embaralhamento acontece uma única vez quando a pergunta é preparada para apresentação. A ordem resultante permanece estável enquanto a pessoa responde, durante eventual erro de persistência e na tela intermediária de acerto. A próxima apresentação da mesma pergunta em outra participação pode receber outra ordem. O quiz Ambos não é embaralhado, pois não possui alternativa correta e sua ordem Lustri/Franco foi definida editorialmente.

## Unidades e dados

- `WheelScreen`: renderização das fatias e separação ponteiro/disco.
- Função pura de geometria da roleta: recebe categorias ativas e categoria sorteada; devolve fatias na ordem recebida, posições de rótulos e ângulo final pela fórmula definida acima.
- Seletor puro de recorde: recebe `participations` no início da participação e devolve pontuação/apelido do primeiro recordista máximo ou ausência de recorde; o resultado é guardado apenas no contexto volátil.
- Função pura de embaralhamento: recebe alternativas e aleatoriedade injetada, devolve uma cópia reordenada e preserva os IDs usados para validar a resposta correta.
- `QuizScoreBar`: componente compartilhado entre quiz objetivo e Ambos.
- `usePartyFlow`: adiciona o estado intermediário de acerto objetivo e a ação temporizada que continua o fluxo.

Nenhuma mudança de schema ou migração de dados é necessária.

## Validação focada

- Testar a geometria com uma, duas e três categorias e o ângulo de cada resultado possível.
- Testar que o ponteiro não está dentro do disco animado e que somente categorias ativas recebem rótulos.
- Testar que as categorias ativas permanecem idênticas de `ready` até `revealed` e que o ângulo não muda nessa transição.
- Testar que movimento reduzido não executa rotação de múltiplas voltas.
- Manter o teste das probabilidades 5% / 47,5% / 47,5%.
- Testar recorde ausente, recorde histórico, empate e ultrapassagem ao vivo.
- Testar que um acerto objetivo salva, mostra o estado intermediário e só então avança.
- Testar que erro, desistência e falha de persistência preservam o comportamento existente.
- Testar que alternativas objetivas são reordenadas sem mutação, permanecem estáveis durante a pergunta e continuam reconhecendo `correctOptionId`.
- Executar os testes focados da roleta, fluxo e placar, seguidos do build de produção.

## Fora de escopo

- Reformulação estética geral.
- Mudança nas probabilidades da roleta.
- Ranking novo no painel do facilitador.
- Alteração da pontuação acumulada por apelido.
- Confetes adicionais no quiz Ambos, em erros ou em desistências.
