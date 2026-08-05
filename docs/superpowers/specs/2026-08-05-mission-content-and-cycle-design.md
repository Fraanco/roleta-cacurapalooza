# Conteúdo e ciclo de missões do Cacurapalooza

## Objetivo

Substituir as missões provisórias por 45 missões únicas fornecidas para o evento e impedir que uma missão já encerrada volte antes de todas as demais terem sido encerradas. A solução deve aproveitar o histórico local existente, sem novo banco, serviço ou versão do snapshot.

## Regras aprovadas

- A roleta permanece com Quiz 47,5%, Missão 47,5% e Shot 5% quando as três categorias estão ativas.
- O sorteio de missões é uniforme; não haverá peso adicional por tipo.
- A frequência maior de fotos vem do próprio conteúdo: 29 missões de foto, 13 sociais e 3 de vídeo.
- A frase repetida “Faça uma foto paparazzi ou espontânea de um aniversariante.” será cadastrada uma única vez.
- As 45 missões receberão IDs semânticos novos e exclusivos; nenhum dos seis IDs provisórios será reutilizado. Assim, resultados locais antigos não podem marcar conteúdo novo como encerrado.
- Uma missão entra no histórico do ciclo apenas quando a pessoa decide **Já foi!** ou **Desistiu**. Uma opção exibida e não escolhida pode aparecer novamente.
- **Já foi!** conserva o resultado interno `success`; **Desistiu** conserva `failure`. Apelido, ID, texto, horário e decisão continuam registrados em `missionResults`.
- Depois que todas as 45 missões tiverem um resultado no ciclo corrente, um novo ciclo começa automaticamente.

## Conteúdo

1. `[foto]` Encontre uma pessoa usando alguma coisa rosa e tire uma foto com ela.
2. `[foto]` Encontre uma pessoa usando alguma coisa verde — de preferência verde-limão.
3. `[foto]` Encontre o acessório mais inexplicável da festa.
4. `[foto]` Encontre um sapato que claramente não foi feito para caminhar.
5. `[foto]` Encontre um objeto que ninguém saiba explicar por que está ali.
6. `[foto]` Encontre o menor objeto decorativo da festa.
7. `[foto]` Encontre alguma coisa que tenha sido comprada na internet e tire uma foto.
8. `[social]` Encontre um objeto que parece ter uma história e descubra qual é.
9. `[foto]` Encontre algo que represente a palavra CACURA.
10. `[social]` Apresente-se para alguém que você ainda não conhece.
11. `[social]` Descubra o nome de três pessoas novas.
12. `[social]` Encontre alguém que veio de outra cidade.
13. `[social]` Encontre alguém que conheça um dos aniversariantes há mais de dez anos.
14. `[social]` Encontre alguém que conheceu um dos aniversariantes pela internet.
15. `[social]` Encontre alguém que veio à festa sem conhecer quase ninguém.
16. `[social]` Descubra uma coincidência inesperada entre você e outra pessoa.
17. `[social]` Encontre alguém que tenha o mesmo signo que você.
18. `[foto]` Encontre alguém que esteja usando uma cor que você também está usando e tirem uma foto.
19. `[social]` Descubra uma habilidade inútil de alguém.
20. `[social]` Faça duas pessoas que ainda não se conhecem se apresentarem.
21. `[foto]` Tire uma foto com um dos aniversariantes.
22. `[foto]` Tire uma foto com os dois aniversariantes.
23. `[foto]` Faça uma foto paparazzi ou espontânea de um aniversariante.
24. `[foto]` Tire uma foto com pessoas que você conheceu hoje.
25. `[foto]` Tire uma foto usando o maior número possível de acessórios.
26. `[foto]` Tire uma foto com três gerações diferentes de frequentadores de festa.
27. `[vídeo]` Caminhe por cinco segundos como se estivesse numa passarela. Sissy that walk!
28. `[social]` Invente um slogan para o seu próprio look.
29. `[vídeo]` Organize um desfile com pelo menos três pessoas.
30. `[foto]` Faça uma foto com pessoas de pelo menos três grupos de amizade diferentes.
31. `[vídeo]` Crie um coral de três segundos.
32. `[foto]` Faça uma foto espontânea de um aniversariante curtindo a própria festa.
33. `[foto]` Registre um aniversariante distraído no meio da pista.
34. `[foto]` Fotografe um aniversariante de longe, como se você fosse da imprensa do festival.
35. `[foto]` Faça uma foto de um aniversariante sem que ele esteja olhando diretamente para a câmera.
36. `[foto]` Registre um aniversariante reagindo a alguma coisa inesperada.
37. `[foto]` Registre um aniversariante no meio de um abraço.
38. `[foto]` Tire uma foto com o aniversariante que você conhece há menos tempo.
39. `[foto]` Tire uma foto com o aniversariante que você conhece há mais tempo.
40. `[foto]` Tire uma foto com um aniversariante sem fazer pose.
41. `[foto]` Tire uma foto com um aniversariante no meio de uma conversa.
42. `[foto]` Tire uma foto com alguém que você ainda não conhecia antes da festa.
43. `[foto]` Reúna três pessoas que não se conheciam antes e faça uma foto de banda.
44. `[foto]` Tire uma foto coletiva sem organizar ninguém — apenas registre o caos como ele estiver.
45. `[social]` Comece um boato inofensivo.

## Seleção e ciclo

Uma função pura receberá a lista ativa de missões e o histórico `missionResults`. Ela percorrerá os resultados na ordem persistida no array — os registros já são anexados nessa ordem — considerando apenas IDs ainda presentes no conteúdo. Ao completar o conjunto de 45 IDs, limpará o conjunto corrente e continuará a leitura; o conjunto final representa as missões já encerradas no ciclo atual.

Ao abrir a categoria Missão:

- com duas ou mais missões inéditas, sortear duas distintas e acrescentar o card “Desafio da Última Pessoa”;
- com apenas uma inédita, mostrar essa missão e o desafio, sem repetir antecipadamente;
- com o ciclo completo, a função derivada retorna o conjunto vazio e duas missões do novo ciclo ficam disponíveis.

Essa derivação mantém o ciclo após atualização da página e evita alterar o schema persistido. Resultados antigos de missões removidas são ignorados.

## Interface e registro

A tela da missão mantém o texto e o lembrete de WhatsApp para foto/vídeo. Os dois controles terminais passam a se chamar **Já foi!** e **Desistiu**. Ambos encerram a participação, salvam `missionResults` e `participations` e exibem a celebração já existente. A semântica interna continua `success`/`failure` para preservar exportação e compatibilidade.

## Validação focada

- Validar 45 textos únicos e a distribuição 29 foto / 13 social / 3 vídeo.
- Testar a derivação do ciclo, inclusive reinício após todas as missões e IDs antigos ignorados.
- Testar sorteio com duas inéditas e com apenas uma inédita.
- Confirmar que “Já foi!” e “Desistiu” registram `success` e `failure`.
- Manter a regressão existente dos limites de 5% Shot, 47,5% Quiz e 47,5% Missão.
- Rodar os testes focados de conteúdo, sorteio e fluxo, seguidos do build de produção.

## Fora de escopo

Não haverá sincronização em nuvem, painel novo, upload de mídia, peso configurável por tipo nem mudança nas probabilidades da roleta.
