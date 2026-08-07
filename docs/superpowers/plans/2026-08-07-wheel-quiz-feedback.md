# Wheel and Quiz Feedback Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Corrigir a roleta, embaralhar as alternativas objetivas e deixar acertos e recordes de quiz imediatamente claros, sem reformular a identidade visual atual.

**Architecture:** Funções puras cuidarão da geometria, do Fisher–Yates e do recorde por partida. `usePartyFlow` congelará categorias/recorde no contexto da participação e preparará o destino do feedback de acerto antes de salvar; componentes pequenos renderizarão disco, placar e celebração.

**Tech Stack:** React 19, TypeScript, CSS, Vitest, Testing Library.

---

## Chunk 1: Lógica e fluxo

### Task 1: Funções puras de apresentação

**Files:**
- Create: `src/game/wheelGeometry.ts`
- Create: `src/game/wheelGeometry.test.ts`
- Create: `src/game/quizPresentation.ts`
- Create: `src/game/quizPresentation.test.ts`

- [ ] **Step 1: Escrever testes falhando para geometria, recorde e embaralhamento**

Cobrir: uma/duas/três categorias; todos os ângulos finais; posição de cada rótulo no centro da respectiva fatia; primeiro recordista máximo em empate; ausência de recorde; Fisher–Yates determinístico com aleatoriedade injetada; cópia sem mutação e preservação dos IDs e de `correctOptionId`.

- [ ] **Step 2: Confirmar a falha esperada**

Run: `npm.cmd test -- src/game/wheelGeometry.test.ts src/game/quizPresentation.test.ts`
Expected: FAIL porque os dois módulos ainda não existem.

- [ ] **Step 3: Implementar o mínimo**

`wheelGeometry` devolve fatias ordenadas, início do gradiente e ângulos completo/reduzido. `quizPresentation` exporta `shuffleOptions(options, random)` e `selectQuizRecord(participations)` sem mutar entradas.

- [ ] **Step 4: Confirmar os testes verdes**

Run: `npm.cmd test -- src/game/wheelGeometry.test.ts src/game/quizPresentation.test.ts`
Expected: PASS.

### Task 2: Estado estável da participação e feedback de acerto

**Files:**
- Modify: `src/app/usePartyFlow.ts`
- Modify: `src/app/usePartyFlow.test.tsx`

- [ ] **Step 1: Escrever testes falhando do fluxo**

Cobrir: categorias ativas preservadas até a revelação; recorde histórico congelado no apelido; alternativas objetivas embaralhadas uma vez e a resposta identificada por `correctOptionId` ainda aceita; acerto salva antes de entrar em `correct-feedback`; `finishObjectiveFeedback` avança sem novo sorteio/salvamento; falha e retry preservam a pergunta respondida e o sucessor já embaralhado; esgotamento salva acerto e terminal uma única vez; resposta errada e desistência continuam encerrando diretamente e uma única vez.

- [ ] **Step 2: Confirmar as falhas esperadas**

Run: `npm.cmd test -- src/app/usePartyFlow.test.tsx`
Expected: FAIL nos novos estados/campos/ação ausentes.

- [ ] **Step 3: Implementar o fluxo mínimo**

Adicionar `enabledCategories` e `historicalQuizRecord` ao contexto volátil. Preparar perguntas objetivas com `shuffleOptions` somente ao selecioná-las. Introduzir `correct-feedback` com destino preparado (`question` ou `celebration`) e ação idempotente `finishObjectiveFeedback`.

- [ ] **Step 4: Confirmar os testes verdes**

Run: `npm.cmd test -- src/app/usePartyFlow.test.tsx`
Expected: PASS.

## Chunk 2: Interface e validação

### Task 3: Disco fixo, placar e confete breve

**Files:**
- Modify: `src/app/screens/WheelScreen.tsx`
- Create: `src/app/screens/WheelScreen.test.tsx`
- Create: `src/app/components/QuizScoreBar.tsx`
- Create: `src/app/components/QuizScoreBar.test.tsx`
- Modify: `src/app/screens/ObjectiveQuizScreen.tsx`
- Modify: `src/app/screens/BothQuizScreen.tsx`
- Create: `src/app/screens/QuizScreens.test.tsx`
- Modify: `src/app/App.tsx`
- Modify: `src/app/components/SpectacleFrame.test.tsx`
- Modify: `src/styles/collage.css`
- Modify: `src/styles/animations.css`

- [ ] **Step 1: Escrever testes falhando da interface**

Cobrir: ponteiro irmão do disco; apenas categorias ativas rotuladas; ângulo final mantido em `revealed`; faixa `Você`/`Recorde`; primeiro ponto positivo sem histórico e ultrapassagem exibindo `Novo recorde!`; faixa nas fases `question` e `result` do Ambos e ausente no Teste Surpresa; estado `ACERTOU!` com alternativas visual e funcionalmente bloqueadas; novo valor de `Você` destacado durante o feedback; sequência de 800 ms acionando a continuidade.

- [ ] **Step 2: Confirmar as falhas esperadas**

Run: `npm.cmd test -- src/app/screens/WheelScreen.test.tsx src/app/components/QuizScoreBar.test.tsx src/app/screens/QuizScreens.test.tsx src/app/components/SpectacleFrame.test.tsx`
Expected: FAIL porque o componente e a nova estrutura ainda não existem.

- [ ] **Step 3: Implementar componentes e CSS preservando a identidade atual**

Mover a rotação para `.wheel-disc`, deixar `.wheel-pointer` fixo, gerar gradiente/rótulos por propriedades CSS e contrarrotacionar o texto. Renderizar a faixa em quizzes objetivos/Ambos e a camada breve de acerto/confete, desabilitando as alternativas e destacando o novo placar durante `correct-feedback`. Em movimento reduzido, aplicar apenas o ângulo equivalente sem voltas.

- [ ] **Step 4: Rodar verificação focada e build**

Run: `npm.cmd test -- src/game/wheelGeometry.test.ts src/game/quizPresentation.test.ts src/game/draw.test.ts src/app/usePartyFlow.test.tsx src/app/screens/WheelScreen.test.tsx src/app/components/QuizScoreBar.test.tsx src/app/screens/QuizScreens.test.tsx src/app/components/SpectacleFrame.test.tsx`
Expected: PASS.

Run: `npm.cmd run build`
Expected: exit 0.

- [ ] **Step 5: Fazer smoke test local no iPad viewport**

Confirmar visualmente: ponteiro parado, disco girando/parando na categoria sorteada, tiras legíveis, alternativas em ordens variadas entre partidas, feedback `ACERTOU!` antes da próxima pergunta e placar sem texto branco sobre fundo branco.
