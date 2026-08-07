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

## Roleta

### Estrutura

`WheelScreen` terá um contêiner estático com dois elementos irmãos:

1. ponteiro fixo, fora do elemento que recebe a rotação;
2. disco, contendo fatias, rótulos em pequenas tiras claras e o hub central.

Somente o disco gira. Os rótulos usam `Prêmio`, `Quiz` e `Missão` conforme as categorias ativas. Categorias desativadas no painel do facilitador não aparecem. Uma categoria ocupa o disco inteiro, duas ocupam metades e três ocupam terços.

### Movimento e parada

A categoria continua sendo sorteada antes da animação, com as probabilidades atuais. O índice da categoria dentro das categorias ativas determina o ângulo final. O disco completa várias voltas e desacelera até centralizar a fatia sorteada sob o ponteiro. O estado revelado conserva exatamente o mesmo ângulo final, evitando salto visual ou retorno à posição inicial.

Os rótulos orbitam com suas fatias, mas sua caixa interna recebe contrarrotação para continuar horizontal e legível durante a desaceleração e na parada. O modo de movimento reduzido pula as voltas e mostra diretamente o ângulo final com uma transição curta.

As probabilidades permanecem inalteradas: com todas as categorias ativas, Shot 5%, Quiz 47,5% e Missão 47,5%. O tamanho visual das fatias comunica as opções disponíveis, não a probabilidade matemática de cada resultado.

## Placar de partida

### Definição

O placar mostrado no quiz tem duas partes:

- `Você`: pontos conquistados na participação atual, calculados por `currentPoints - startingPoints`;
- `Recorde`: maior `pointsEarned` entre participações concluídas cujo `mainCategory` seja `quiz`, acompanhado do apelido registrado.

Uma pergunta surpresa acertada integra os pontos da participação atual e, caso a categoria principal sorteada seja Quiz, integra o resultado daquela partida. A pontuação acumulada por apelido continua sendo persistida e exibida no painel do facilitador como hoje.

O recorde é derivado dos dados já existentes em `participations`; não será criado campo novo no snapshot. Se ainda não houver partida de quiz concluída, a faixa mostra `Recorde: —`. Em empate, permanece o primeiro recordista encontrado na ordem persistida. Se a pontuação atual ultrapassar o recorde histórico, a faixa troca o lado do recorde por `Novo recorde!` durante o restante da partida.

### Onde aparece

A faixa compacta fica no topo das telas do quiz objetivo de Franco/Lustri e do quiz Ambos, incluindo a tela de porcentagens do Ambos. Ela não aparece no Teste Surpresa isolado nem nas demais categorias.

## Feedback de acerto

Ao responder corretamente uma pergunta objetiva:

1. o resultado e a pontuação são salvos como hoje;
2. a tela entra em um estado intermediário de acerto, ainda mostrando a pergunta respondida;
3. aparecem `ACERTOU!`, confetes breves e destaque no novo valor de `Você`;
4. após aproximadamente 0,8 segundo, o fluxo seleciona a próxima pergunta;
5. se o conjunto de perguntas acabou, o fluxo encerra a partida normalmente.

Enquanto o feedback está ativo, novas interações ficam bloqueadas. Falha ao salvar continua usando o mecanismo atual de tentativa novamente e não inicia a animação antes da persistência bem-sucedida. Resposta errada e desistência mantêm o encerramento atual. O quiz Ambos conserva sua tela de resultado e porcentagens, pois ela já comunica maioria/minoria explicitamente; recebe apenas a faixa de placar.

## Unidades e dados

- `WheelScreen`: renderização das fatias e separação ponteiro/disco.
- Função pura de geometria da roleta: recebe categorias ativas e categoria sorteada; devolve fatias, posições de rótulos e ângulo final.
- Seletor puro de recorde: recebe `participations` e devolve pontuação/apelido do recordista ou ausência de recorde.
- `QuizScoreBar`: componente compartilhado entre quiz objetivo e Ambos.
- `usePartyFlow`: adiciona o estado intermediário de acerto objetivo e a ação temporizada que continua o fluxo.

Nenhuma mudança de schema ou migração de dados é necessária.

## Validação focada

- Testar a geometria com uma, duas e três categorias e o ângulo de cada resultado possível.
- Testar que o ponteiro não está dentro do disco animado e que somente categorias ativas recebem rótulos.
- Manter o teste das probabilidades 5% / 47,5% / 47,5%.
- Testar recorde ausente, recorde histórico, empate e ultrapassagem ao vivo.
- Testar que um acerto objetivo salva, mostra o estado intermediário e só então avança.
- Testar que erro, desistência e falha de persistência preservam o comportamento existente.
- Executar os testes focados da roleta, fluxo e placar, seguidos do build de produção.

## Fora de escopo

- Reformulação estética geral.
- Mudança nas probabilidades da roleta.
- Ranking novo no painel do facilitador.
- Alteração da pontuação acumulada por apelido.
- Confetes adicionais no quiz Ambos, em erros ou em desistências.
