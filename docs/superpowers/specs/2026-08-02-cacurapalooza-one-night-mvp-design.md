# Cacurapalooza — MVP de uma noite

**Status:** aprovado em conversa em 2 de agosto de 2026  
**Evento:** Cacurapalooza  
**Uso real:** um único iPad, conduzido por uma pessoa facilitadora, durante uma única festa

## 1. Decisão de produto

Esta especificação substitui, para implementação, a arquitetura descrita nos documentos v2 de 31 de julho de 2026. Esses documentos permanecem apenas como histórico e fonte de regras de jogo. Não serão implementados launcher versionado, builds imutáveis paralelos, writer lease, event journal, replay semântico, migrações entre builds, sincronização ou backend.

O objetivo é entregar rapidamente um webapp divertido, confiável durante uma noite e simples de operar. A complexidade deve estar no espetáculo visual e nas dinâmicas, não na infraestrutura.

## 2. Restrições e premissas

- Um iPad e uma aba principal serão usados durante a festa.
- O app será estático e poderá ser hospedado no GitHub Pages.
- Não haverá login, servidor, banco remoto ou sincronização entre dispositivos.
- O app deve continuar utilizável após a primeira carga mesmo que a internet fique instável.
- Dados concluídos devem sobreviver a recarregamentos do navegador.
- Se houver recarregamento no meio de uma participação, a pessoa atual recomeça desde o apelido; ações já concluídas permanecem.
- Fotos e vídeos não serão armazenados pelo app. Missões desse tipo só valem após envio ao WhatsApp do aniversariante, confirmado presencialmente pela pessoa facilitadora.
- Perda física do iPad ou limpeza dos dados do navegador pode apagar registros posteriores ao último backup externo. O painel reduz esse risco com exportação e lembretes.

## 3. Fluxo de participação

1. A tela inicial convida uma nova pessoa a participar.
2. A pessoa facilitadora informa ou confirma o apelido.
3. A roleta gira com uma animação espetacular.
4. Em momentos aleatórios elegíveis, um Teste Surpresa pode interromper a revelação com uma pergunta de Ambos.
5. A roleta revela uma categoria ativa: Quiz, Missão ou Prêmio.
6. A pessoa escolhe entre cards. Um card elegível pode oferecer, sem revelar o conteúdo, o Desafio da Última Pessoa.
7. O minigame é realizado e cada ação concluída é salva antes da animação de resultado.
8. Uma única ação terminal encerra a atividade principal, salva seu resultado e incrementa `completedParticipationCount` na mesma transação.
9. O app celebra o resultado e retorna à tela inicial para a próxima pessoa.

Não é necessário restaurar telas ou animações intermediárias após recarregamento. Acertos e votos já confirmados durante um Quiz permanecem no histórico e na pontuação, mas uma participação interrompida não incrementa `completedParticipationCount` e recomeça desde o apelido.

As ações terminais são: erro, desistência ou esgotamento no Quiz objetivo; escolha minoritária, limite de cinco primeiros votos, desistência ou esgotamento no Quiz Ambos; resultado confirmado de Missão; prêmio reconhecido; ou resultado confirmado do Desafio da Última Pessoa. A mesma transação que registra o resultado terminal incrementa `completedParticipationCount`. Teste Surpresa nunca é terminal.

## 4. Minigames

### 4.1 Quiz Franco ou Lustri

- A categoria Quiz pergunta qual aniversariante a pessoa conhece: Franco, Lustri ou Ambos.
- Essa escolha aparece como três cards grandes. Depois da seleção, uma pergunta elegível é sorteada e exibida diretamente, sem uma segunda tela de cards.
- Franco e Lustri usam perguntas objetivas de múltipla escolha.
- A pessoa continua recebendo perguntas enquanto acerta.
- Errar ou tocar em “Desistir” encerra a sequência com uma mensagem positiva.
- Uma pergunta não se repete na mesma participação. Acertar todas as perguntas elegíveis encerra a sequência com uma grande celebração.
- Cada acerto soma um ponto ao apelido.

### 4.2 Quiz Ambos

- As perguntas seguem “quem é mais provável?” e não possuem resposta objetiva cadastrada.
- O voto fica associado ao apelido.
- Após votar, o app mostra as porcentagens atualizadas.
- Uma opção empatada na liderança conta como escolha da maioria.
- Escolher uma opção líder celebra e avança para a próxima pergunta.
- Escolher fora da liderança encerra com: “Como você é criativa, meu amor. Escolheu diferente da maioria”.
- Se a pergunta ainda não tinha votos, o primeiro voto aparece como 100%, conta como sucesso e permite continuar.
- Uma mesma participação pode obter no máximo cinco sucessos em perguntas anteriormente sem votos; ao atingir o limite, a sequência termina com celebração.
- Uma pergunta não se repete na mesma participação. A sequência também termina com celebração se todas as perguntas elegíveis forem usadas.
- Cada sucesso soma um ponto ao apelido.

### 4.3 Teste Surpresa

- Usa exatamente uma pergunta e as regras de voto, maioria, porcentagem e pontuação do Quiz Ambos.
- Há no máximo um Teste Surpresa por participação. Uma decisão aleatória de 25% é feita antes da revelação da roleta.
- Não aparece se Quiz estiver desativado.
- Deve ter uma entrada excepcionalmente teatral, mas todas as demais transições continuam espetaculares.
- Depois da resposta, com maioria ou minoria, o fluxo original sempre é retomado. O Surpresa não encerra nem incrementa a participação principal.
- Um sucesso sem votos anteriores no Surpresa não consome o limite de cinco primeiros votos de um eventual Quiz Ambos principal.
- A pergunta usada no Surpresa fica excluída do Quiz Ambos principal durante a mesma participação.

### 4.4 Missão

- Oferece ações sociais, fotos, vídeos ou interações na festa.
- A pessoa escolhe entre opções apresentadas em cards.
- O app mostra a instrução e a pessoa facilitadora confirma “Cumpriu” ou “Não cumpriu”.
- Em missões de foto/vídeo, a interface lembra que só vale depois do envio ao WhatsApp indicado.
- O app registra o resultado, mas não verifica WhatsApp nem guarda mídia.

### 4.5 Prêmio

- Revela prêmios físicos simples, como shots ou adesivos.
- Não existe estoque ou logística dentro do app.
- O app registra apenas o prêmio revelado para o relatório da noite.
- Todo prêmio é apresentado como uma grande vitória.
- Tocar em “Prêmio entregue!” salva o reconhecimento e encerra a participação.

### 4.6 Desafio da Última Pessoa

- Existe um desafio inicial definido no conteúdo do sistema.
- Sempre que a roleta revelar Missão, aparecem dois cards de missões comuns e exatamente um card do Desafio da Última Pessoa. O card informa apenas que se trata do desafio; o texto aparece depois da escolha.
- Ao concluir, a pessoa escolhe o próximo desafio entre sugestões do sistema ou escreve um texto próprio.
- O texto próprio deve ter entre 1 e 160 caracteres após remover espaços nas extremidades.
- Se não concluir, o desafio atual permanece para a próxima pessoa.
- A pessoa facilitadora confirma a conclusão. O desafio não concede pontos.
- Em caso de sucesso, a tentativa concluída e o próximo desafio são salvos na mesma transação; o apelido atual fica registrado como autor do próximo texto.
- O histórico registra apelido, texto exibido, tentativa, conclusão, próximo texto quando houver e horário.

## 5. Roleta, cards e disponibilidade

- A roleta contém apenas categorias ativas.
- O painel permite ativar ou desativar Quiz, Missão e Prêmio.
- É permitido deixar somente uma categoria ativa; não é permitido deixar todas desativadas.
- A roleta pode usar pesos simples configurados no conteúdo, mas todos os resultados recebem tratamento de “melhor prêmio possível”.
- Após a revelação, aparecem cards de escolha. Quiz mostra os três assuntos Franco, Lustri e Ambos; Prêmio mostra duas opções; Missão mostra duas missões comuns e exatamente um Desafio da Última Pessoa.
- Sorteios e escolhas não precisam ser reproduzidos após recarregamento de uma participação interrompida.

## 6. Estado local

O app usa um único banco IndexedDB chamado `cacurapalooza`, com uma única versão inicial e um estado principal validado.

O estado contém:

- `schemaVersion`;
- configurações e categorias ativas;
- contador e histórico de participações concluídas;
- pontuação por apelido normalizado, preservando a grafia exibida;
- respostas objetivas dos quizzes;
- votos do Quiz Ambos e do Teste Surpresa;
- resultados de missões;
- prêmios revelados;
- desafio atual e histórico de desafios;
- data e contador da última exportação externa confirmada pela pessoa facilitadora.

Todo conteúdo possui um ID estável. Cada registro histórico contém, no mínimo: ID próprio, horário, apelido normalizado, grafia exibida, tipo de registro, ID e texto do conteúdo mostrado, valor escolhido, resultado e pontos concedidos quando aplicável. Históricos são arrays comuns dentro do snapshot; não formam um journal nem são usados para replay.

Apelidos são normalizados com trim, espaços internos colapsados, Unicode NFC e comparação sem diferença entre maiúsculas e minúsculas, preservando acentos. A primeira grafia aceita é usada na exibição. O apelido deve ter entre 1 e 24 caracteres após normalização.

Cada ação semântica concluída atualiza o estado inteiro em uma única transação IndexedDB. A interface só avança para a celebração depois da confirmação da gravação.

Não haverá event sourcing, journal append-only, projeções, checksum criptográfico, lease, CAS de ponteiro ou isolamento por build.

## 7. Falhas e recuperação

- Se uma gravação falhar, o app não avança e mostra “Não consegui salvar”.
- A pessoa facilitadora pode tentar novamente, voltar ao início sem confirmar a ação ou exportar o estado salvo anteriormente.
- Uma escrita IndexedDB com falha mantém o último estado confirmado.
- Ao iniciar, um estado ausente cria uma festa nova. Um estado inválido bloqueia a participação e oferece restauração por arquivo, sem apagar silenciosamente os dados existentes.
- A aba pode ser recarregada com segurança entre participantes.
- O backup usa um envelope com `backupVersion`, `exportedAt` e o snapshot completo. Restaurar sempre substitui o estado inteiro, nunca mescla dados, e exige confirmação explícita.
- O arquivo é completamente validado antes da escrita. Falha de validação ou gravação mantém o estado atual intacto.

## 8. Painel da pessoa facilitadora

O painel, acessível por um gesto ou botão discreto, permite:

- ativar e desativar categorias, mantendo pelo menos uma ativa;
- ligar ou desligar Teste Surpresa;
- ativar redução de movimento;
- ver número de participações e última exportação;
- ver ranking e resumos simples;
- baixar backup JSON completo;
- restaurar um backup JSON compatível;
- zerar a festa somente após confirmação explícita digitada.

Depois que o navegador iniciar o download, o painel pergunta “O arquivo foi salvo?”. Somente a confirmação da pessoa facilitadora atualiza a data e o contador da última exportação. Após cada dez participações concluídas desde essa confirmação, o painel mostra um lembrete persistente para baixar um novo backup. O navegador não tenta baixar arquivos silenciosamente.

## 9. Conteúdo editável

Perguntas, missões, prêmios, sugestões de desafio, desafio inicial, textos de WhatsApp e pesos ficam em um único módulo de conteúdo legível. O conteúdo inicial pode ser fictício para desenvolvimento, mas deve ser substituído e revisado antes da festa.

Todo item possui ID estável e o registro salvo inclui também um snapshot do texto exibido, para que relatórios continuem compreensíveis se o arquivo de conteúdo for editado durante a preparação.

Não será criado um CMS ou editor de conteúdo dentro do aplicativo.

## 10. Direção visual

- Uso vertical do iPad como prioridade, com adaptação para horizontal.
- Aproximadamente 70% de linguagem promocional Temu: urgência visual, selos, brilhos, confetes, grandes chamadas e sensação de vitória.
- Aproximadamente 30% da identidade Cacurapalooza: logo oficial, rosa, amarelo, azul, turquesa, verde-limão, preto, recortes de papel, retícula, raios, estrelas e ondas.
- Nunca usar “Tudo que o Sol Toca”.
- Nunca usar texto branco sobre fundo branco ou combinações de baixo contraste.
- Todas as transições são espetaculares; Teste Surpresa e revelações finais recebem picos adicionais de teatralidade.
- Animações principais duram aproximadamente 1–3 segundos e oferecem “Pular animação”.
- Controles têm áreas grandes de toque e textos legíveis à distância.
- A opção “Reduzir movimento” substitui giros e explosões por transições curtas sem remover o feedback de estado.
- Erros e escolhas minoritárias usam linguagem acolhedora, nunca punitiva.

Os arquivos de referência oficiais são:

- `docs/superpowers/specs/assets/cacurapalooza-logo.png`
- `docs/superpowers/specs/assets/cacurapalooza-mood-reference.png`

## 11. Hospedagem e funcionamento offline

- Build estático Vite publicado em `/roleta-cacurapalooza/` no GitHub Pages.
- Navegação interna sem depender de reescrita de rotas do servidor.
- Um único service worker simples guarda a versão corrente do shell e dos assets para recarga offline.
- Antes da festa, a versão final deve ser aberta no iPad com internet, instalada/adicionada à Tela de Início quando possível e testada em modo avião.
- O service worker deve precachear todos os assets necessários antes do ensaio em modo avião.
- Depois do ensaio final, conteúdo e deployment ficam congelados até o término da festa. Não haverá atualização durante o evento.
- Uma atualização feita durante a preparação substitui a versão anterior quando o service worker atualizar; não existe preservação de múltiplos builds. Os dados locais mantêm `schemaVersion: 1` durante este MVP.

## 12. Testes proporcionais

O objetivo não é maximizar a quantidade de testes. O conjunto mínimo cobre:

- Franco/Lustri: acerto, ponto, erro e desistência;
- Ambos: primeiro voto 100%, empate líder, maioria, minoria, percentuais e limite de cinco primeiros votos;
- Teste Surpresa: elegibilidade e retorno ao fluxo original;
- categorias ativas, incluindo modo de categoria única;
- Desafio da Última Pessoa concluído e não concluído;
- persistência após reabrir o banco;
- falha de gravação sem avanço da interface;
- backup JSON, restauração e rejeição de arquivo incompatível;
- um fluxo completo da tela inicial à celebração;
- carregamento pelo subcaminho do GitHub Pages e recarga offline no iPad.

A validação final inclui um ensaio presencial no iPad com ao menos dez participações simuladas, exportação de backup, recarga entre pessoas e uma restauração de teste.

## 13. Fora de escopo

- Backend, API, banco remoto ou autenticação.
- Sincronização ou escrita por mais de um dispositivo/aba.
- Launcher de builds, runtime por build, handoff e migrações.
- Event journal, replay, projections, command receipts e writer lease.
- Verificação automática de WhatsApp.
- Armazenamento de foto ou vídeo.
- Controle de estoque de prêmios.
- Exportação CSV; o backup JSON completo é a única exportação do MVP.
- CMS, dashboard remoto ou analytics online.
- Retomada exata de uma participação interrompida.

## 14. Critérios de sucesso

- Uma pessoa facilitadora consegue operar todo o fluxo com uma mão no iPad.
- Todos os minigames e o modo de categoria única funcionam.
- Pontos acumulam corretamente por apelido.
- Votos, respostas, missões, prêmios e desafios confirmados sobrevivem a uma recarga; a participação interrompida pode reiniciar sem duplicar o contador de concluídas.
- Um backup completo pode ser baixado e restaurado.
- O app funciona pelo GitHub Pages e, após a primeira carga, em modo avião.
- O visual é reconhecivelmente Temu + Cacurapalooza, com contraste correto e animações espetaculares.
- O projeto permanece pequeno o bastante para ser entendido e alterado rapidamente antes da festa.
