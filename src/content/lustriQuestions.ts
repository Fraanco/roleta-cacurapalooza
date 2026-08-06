export type LustriQuestionSeed = {
  id: string;
  prompt: string;
  options: readonly [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
};

// Conteúdo fornecido para o quiz do Lustri. Novas perguntas devem ser adicionadas ao final.
export const lustriQuestionSeeds: readonly LustriQuestionSeed[] = [
  { id: 'lustri-001', prompt: 'Onde nasceu?', options: ['Araraquara', 'Matão', 'São Carlos', 'Rio Claro'], correctIndex: 0 },
  { id: 'lustri-002', prompt: 'Quantos irmãxs ele tem?', options: ['1', 'Não tem', '2', '3'], correctIndex: 0 },
  { id: 'lustri-003', prompt: 'A mãe dele é dona de um comércio do quê?', options: ['Armarinhos', 'Papelaria', 'Descartáveis', 'Móveis'], correctIndex: 0 },
  { id: 'lustri-004', prompt: 'Em qual cidade ele nunca morou?', options: ['Araraquara', 'Matão', 'São Paulo', 'Barão Geraldo'], correctIndex: 0 },
  { id: 'lustri-005', prompt: 'Qual curso começou, concluiu ou quase fez?', options: ['Ciência da Computação', 'Sistemas de Informação', 'Engenharia da Computação', 'Estatística'], correctIndex: 0 },
  { id: 'lustri-006', prompt: 'Qual foi um apelido marcante?', options: ['Diva', 'Lâmpada', 'Lamparina', 'Gaga'], correctIndex: 0 },
  { id: 'lustri-007', prompt: 'Qual foi uma viagem especialmente memorável?', options: ['Estados Unidos', 'Pernambuco', 'Tocantins', 'Colômbia'], correctIndex: 0 },
  { id: 'lustri-008', prompt: 'Qual é a sua comida favorita?', options: ['Strogonoff', 'Pamonha', 'Parmegiana', 'Feijoada'], correctIndex: 0 },
  { id: 'lustri-009', prompt: 'Qual comida detesta ou se recusa a comer?', options: ['Beterraba', 'Fígado', 'Feijão', 'Abobrinha'], correctIndex: 0 },
  { id: 'lustri-010', prompt: 'Qual bebida normalmente escolheria?', options: ['Penicillin', 'Cosmopolitan', 'Gin', 'Caipirinha'], correctIndex: 0 },
  { id: 'lustri-011', prompt: 'Qual é sua diva pop?', options: ['Lady Gaga', 'Beyoncé', 'Madonna', 'Jessie Ware'], correctIndex: 0 },
  { id: 'lustri-012', prompt: 'Qual filme, série ou programa conhece quase de cor?', options: ['Avatar: A Lenda de Aang', 'Pokémon', 'Rick & Morty', 'Adventure Time'], correctIndex: 0 },
  { id: 'lustri-013', prompt: 'Qual foi o jogo que mais gostou de jogar?', options: ['Hollow Knight', 'The Last of Us', 'Zelda: Majora’s Mask', 'It Takes Two'], correctIndex: 0 },
  { id: 'lustri-014', prompt: 'Qual tendência de moda odeia?', options: ['Renda', 'Boca de sino', 'Cropped', 'Maxicolar'], correctIndex: 0 },
  { id: 'lustri-015', prompt: 'Qual expressão ou palavra repete muito?', options: ['Babado', 'Mona', 'Aloka', 'Vapo'], correctIndex: 0 },
  { id: 'lustri-016', prompt: 'O que faz quando está nervoso?', options: ['Fica batendo o pé', 'Picota papel', 'Coça a cabeça', 'Morde tampa de caneta'], correctIndex: 0 },
  { id: 'lustri-017', prompt: 'Qual coisa sempre perde, esquece ou deixa para trás?', options: ['Roupas', 'Celular', 'Relógio', 'Maço de palheiro'], correctIndex: 0 },
  { id: 'lustri-018', prompt: 'Caso fosse preso por algo não muito grave, qual seria o motivo mais provável?', options: ['Porte de drogas', 'Roubo', 'Sexo em público', 'Invasão de propriedade privada'], correctIndex: 0 },
  { id: 'lustri-019', prompt: 'Qual seria seu nome de drag?', options: ['Lustrila Lustril', 'Chandelier Lowly', 'Samanta Serelepe', 'Patrícia Pinto'], correctIndex: 0 },
  { id: 'lustri-020', prompt: 'Qual foi o primeiro perfil ou username que usou na internet?', options: ['guizao_hp_2307', 'guizz_plug', 'ilustri_gui', 'guizao_2808'], correctIndex: 0 },
  { id: 'lustri-021', prompt: 'Qual foi o primeiro show a que foi?', options: ['NX Zero', 'Sandy & Junior', 'Inimigos da HP', 'Kelly Key'], correctIndex: 0 },
  { id: 'lustri-022', prompt: 'Qual aplicativo abre com maior frequência?', options: ['Instagram', 'WhatsApp', 'Facebook', 'Twitter'], correctIndex: 0 },
  { id: 'lustri-023', prompt: 'Como seus amigos percebem que ele não gostou de alguma coisa?', options: ['Pela expressão facial', 'Pelo silêncio', 'Pela distância', 'Porque muda de assunto'], correctIndex: 0 },
  { id: 'lustri-024', prompt: 'A qual medicamento ele tem alergia?', options: ['Nimesulida', 'Dorflex', 'Neosaldina', 'Engov'], correctIndex: 0 },
  { id: 'lustri-025', prompt: 'Qual é seu filme favorito?', options: ['Kill Bill: Volume 2', 'Kill Bill: Volume 1', 'Tudo em Todo Lugar ao Mesmo Tempo', 'Cisne Negro'], correctIndex: 0 },
];
