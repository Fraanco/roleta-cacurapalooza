# Giro, raridade e conteúdo — design

## Objetivo

Corrigir a expectativa visual da roleta, tornar o prêmio raro e simplificar o prêmio para um único shot, sem ampliar a arquitetura do MVP.

## Comportamento aprovado

- Ao tocar em **Girar roleta**, o resultado é sorteado uma única vez e fica fixo.
- A roda gira e desacelera por aproximadamente 2,5 segundos antes da revelação.
- **Pular animação** revela imediatamente o mesmo resultado, sem sortear novamente.
- Quando Quiz, Missão e Prêmio estão habilitados, Prêmio tem 5% de chance; Quiz e Missão dividem igualmente os 95% restantes.
- Com Prêmio e apenas uma categoria comum habilitados, Prêmio continua com 5% e a categoria comum recebe 95%.
- Sem Prêmio, as categorias habilitadas dividem a chance igualmente.
- Se somente Prêmio estiver habilitado, ele tem 100% de chance.
- O único prêmio é **Você ganhou um shot!**, entregue pela pessoa facilitadora e exibido diretamente, sem nenhum card de prêmio.
- A confirmação final é **Shot entregue!**; não há tela intermediária de escolha de prêmio.

## Conteúdo editável

Perguntas, missões e desafios continuam centralizados em `src/content/eventContent.ts`. O usuário pode enviar conteúdo em texto livre; o mantenedor transforma esse texto em entradas válidas, cria IDs estáveis e marca as respostas corretas.

## Verificação proporcional

Um teste focado cobre a distribuição e um teste do fluxo cobre giro → animação → revelação fixa. Depois, executar apenas o build e um smoke test manual curto.
