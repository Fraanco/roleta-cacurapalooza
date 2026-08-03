# Ensaio do evento — Cacurapalooza

Este checklist deve ser executado no iPad e no deploy real. Ele registra trabalho pendente; nenhum item abaixo foi marcado como concluído durante o desenvolvimento.

## 1. Deploy e instalação

- [ ] No iPad do evento, abrir o deploy publicado em `https://fraanco.github.io/roleta-cacurapalooza/`.
- [ ] Instalar o webapp na tela inicial e abrir a instalação standalone.

## 2. Workflow, URL e service worker

- [ ] Confirmar que o workflow do GitHub Pages concluiu sem falhas.
- [ ] Confirmar que URL, manifest e assets usam o subcaminho `/roleta-cacurapalooza/`.
- [ ] Confirmar nas ferramentas do navegador que o service worker controla a página publicada.

## 3. Modo avião

- [ ] Depois de uma carga online completa, ativar modo avião.
- [ ] Fechar, reabrir e recarregar o app; confirmar que logo, estilos, conteúdo e fluxo continuam disponíveis offline.

## 4. 10 participações simuladas

- [ ] Executar exatamente 10 rodadas completas e conferir o contador após cada uma.
- [ ] Cobrir Quiz, Missão e Prêmio, primeiro com as três categorias e depois com categoria única.
- [ ] Acionar ao menos um Teste Surpresa e confirmar que o fluxo principal é retomado.
- [ ] Simular o limite de cinco primeiros votos no Quiz Ambos e conferir o encerramento.
- [ ] Selecionar o Desafio da Última Pessoa; testar falha mantendo o desafio e sucesso criando o sucessor.
- [ ] Entre participantes, salvar e recarregar a página; confirmar que registros concluídos permanecem e a nova pessoa começa na Invitation.

## 5. Backup confirmado

- [ ] Baixar o JSON após as 10 participações.
- [ ] Responder “O arquivo foi salvo?” positivamente somente depois de localizar o arquivo no iPad.
- [ ] Confirmar que a data/contagem da última exportação avançou e que o lembrete foi removido.

## 6. Restore destrutivo de ensaio

- [ ] Ainda usando apenas dados de ensaio, criar uma rodada extra identificável.
- [ ] Restaurar o backup anterior e aceitar a substituição completa.
- [ ] Confirmar que a rodada extra desapareceu e que ranking, totais, desafio e configurações são exatamente os do backup.
- [ ] Tentar um JSON incompatível e confirmar que o estado visível não muda.

## 7. Movimento reduzido

- [ ] Ativar “Reduzir movimento” no painel e percorrer roleta, cards, revelação, Teste Surpresa e celebração.
- [ ] Confirmar fades curtos, cópias/resultados preservados e “Pular animação” sem novo sorteio.
- [ ] Repetir com a preferência de movimento reduzido do iPad ativada.

## 8. Leitura em luz forte

- [ ] Em ambiente claro, verificar contraste, foco visível, tamanho do texto e leitura à distância.
- [ ] Testar em 1024×768 landscape e portrait; confirmar CTA principal visível e alvos de toque confortáveis.

## 9. Freeze

- [ ] Somente depois de todo o ensaio passar, congelar deploy, conteúdo e dependências até o fim da festa.
- [ ] Registrar o commit publicado e não publicar alterações de última hora sem repetir este checklist.

## 10. Seed real e backup fresco

- [ ] Usar a confirmação digitada exata para zerar os dados de ensaio e criar o seed real da noite.
- [ ] Conferir categorias, Teste Surpresa, movimento e desafio inicial definitivos.
- [ ] Baixar um backup fresco do estado inicial real, localizar o arquivo e confirmar a exportação no painel.
