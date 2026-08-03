import { z } from 'zod';

const nonblankTextSchema = z.string().min(1).refine((value) => value.trim().length > 0, 'Text cannot be blank');
const stableIdSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/u, 'ID must be stable kebab-case');
const challengeTextSchema = nonblankTextSchema.max(160);

const optionSchema = z.object({ id: stableIdSchema, text: nonblankTextSchema }).strict();

export const objectiveQuestionSchema = z
  .object({
    id: stableIdSchema,
    subject: z.enum(['franco', 'lustri']),
    prompt: nonblankTextSchema,
    options: z.array(optionSchema).min(2),
    correctOptionId: stableIdSchema,
    explanation: nonblankTextSchema,
  })
  .strict()
  .superRefine((question, context) => {
    if (new Set(question.options.map(({ id }) => id)).size !== question.options.length) {
      context.addIssue({ code: 'custom', path: ['options'], message: 'Option IDs must be unique' });
    }
    if (!question.options.some(({ id }) => id === question.correctOptionId)) {
      context.addIssue({ code: 'custom', path: ['correctOptionId'], message: 'Correct option must exist' });
    }
  });

export const bothQuestionSchema = z
  .object({ id: stableIdSchema, prompt: nonblankTextSchema, options: z.array(optionSchema).min(2) })
  .strict()
  .superRefine((question, context) => {
    if (new Set(question.options.map(({ id }) => id)).size !== question.options.length) {
      context.addIssue({ code: 'custom', path: ['options'], message: 'Option IDs must be unique' });
    }
  });

export const missionSchema = z
  .object({ id: stableIdSchema, text: nonblankTextSchema, kind: z.enum(['social', 'photo', 'video']) })
  .strict();

export const prizeSchema = z.object({ id: stableIdSchema, text: nonblankTextSchema }).strict();
export const challengeContentSchema = z
  .object({ id: stableIdSchema, text: challengeTextSchema, author: nonblankTextSchema })
  .strict();
export const challengeSuggestionSchema = z.object({ id: stableIdSchema, text: challengeTextSchema }).strict();

export const eventContentSchema = z
  .object({
    contentStatus: z.literal('development'),
    whatsappReminder: nonblankTextSchema,
    objectiveQuestions: z.array(objectiveQuestionSchema).min(10),
    bothQuestions: z.array(bothQuestionSchema).min(8),
    missions: z.array(missionSchema).min(6),
    prizes: z.array(prizeSchema).min(6),
    initialChallenge: challengeContentSchema,
    challengeSuggestions: z.array(challengeSuggestionSchema).min(6),
  })
  .strict()
  .superRefine((content, context) => {
    for (const subject of ['franco', 'lustri'] as const) {
      if (content.objectiveQuestions.filter((question) => question.subject === subject).length < 5) {
        context.addIssue({
          code: 'custom',
          path: ['objectiveQuestions'],
          message: `At least five ${subject} questions are required`,
        });
      }
    }

    const ids = [
      ...content.objectiveQuestions.flatMap((question) => [question.id, ...question.options.map(({ id }) => id)]),
      ...content.bothQuestions.flatMap((question) => [question.id, ...question.options.map(({ id }) => id)]),
      ...content.missions.map(({ id }) => id),
      ...content.prizes.map(({ id }) => id),
      content.initialChallenge.id,
      ...content.challengeSuggestions.map(({ id }) => id),
    ];
    if (new Set(ids).size !== ids.length) {
      context.addIssue({ code: 'custom', path: [], message: 'Every content ID must be globally unique' });
    }
  });

export type ObjectiveQuestion = z.infer<typeof objectiveQuestionSchema>;
export type BothQuestion = z.infer<typeof bothQuestionSchema>;
export type Mission = z.infer<typeof missionSchema>;
export type Prize = z.infer<typeof prizeSchema>;

// DEVELOPMENT CONTENT: edit or replace all party facts and copy in this module before the event.
export const eventContent = eventContentSchema.parse({
  contentStatus: 'development',
  whatsappReminder: 'Depois da missão, lembre de enviar a foto ou o vídeo no grupo da festa.',
  objectiveQuestions: [
    ['franco', 'franco-cor', 'Qual cor o Franco escolheria para uma festa temática?', ['Azul', 'Laranja', 'Verde'], 1, 'Nesta versão de desenvolvimento, a resposta é laranja.'],
    ['franco', 'franco-lanche', 'Qual lanche o Franco pediria primeiro?', ['Pizza', 'Pastel', 'Sushi'], 0, 'Pizza é a resposta fictícia desta edição.'],
    ['franco', 'franco-musica', 'Qual estilo põe o Franco para dançar?', ['Forró', 'Rock', 'Samba'], 2, 'Samba vence nesta pergunta de desenvolvimento.'],
    ['franco', 'franco-viagem', 'Qual destino combina mais com o Franco?', ['Praia', 'Montanha', 'Cidade histórica'], 0, 'Praia é a escolha cadastrada para o teste.'],
    ['franco', 'franco-doce', 'Qual doce o Franco salvaria da mesa?', ['Brigadeiro', 'Pudim', 'Sorvete'], 1, 'Pudim é a resposta fictícia.'],
    ['lustri', 'lustri-cor', 'Qual cor a Lustri escolheria para uma festa temática?', ['Rosa', 'Turquesa', 'Amarelo'], 0, 'Rosa é a resposta fictícia desta edição.'],
    ['lustri', 'lustri-lanche', 'Qual lanche a Lustri pediria primeiro?', ['Hambúrguer', 'Tapioca', 'Sushi'], 2, 'Sushi vence nesta pergunta de desenvolvimento.'],
    ['lustri', 'lustri-musica', 'Qual estilo põe a Lustri para dançar?', ['Pop', 'Pagode', 'Eletrônica'], 0, 'Pop é a escolha cadastrada para o teste.'],
    ['lustri', 'lustri-viagem', 'Qual destino combina mais com a Lustri?', ['Campo', 'Praia', 'Neve'], 1, 'Praia é a resposta fictícia.'],
    ['lustri', 'lustri-doce', 'Qual doce a Lustri salvaria da mesa?', ['Bolo', 'Paçoca', 'Chocolate'], 2, 'Chocolate é a resposta desta versão de desenvolvimento.'],
  ].map(([subject, slug, prompt, answers, correctIndex, explanation]) => ({
    id: `objective-${slug}`,
    subject,
    prompt,
    options: (answers as string[]).map((text, index) => ({ id: `option-${slug}-${index + 1}`, text })),
    correctOptionId: `option-${slug}-${Number(correctIndex) + 1}`,
    explanation,
  })),
  bothQuestions: [
    ['ambos-pista', 'Quem é mais provável de dominar a pista de dança?'],
    ['ambos-atraso', 'Quem é mais provável de chegar atrasado?'],
    ['ambos-viagem', 'Quem é mais provável de organizar uma viagem surpresa?'],
    ['ambos-meme', 'Quem é mais provável de mandar o melhor meme?'],
    ['ambos-discurso', 'Quem é mais provável de fazer um discurso emocionante?'],
    ['ambos-aventura', 'Quem é mais provável de topar uma aventura sem planejar?'],
    ['ambos-karaoke', 'Quem é mais provável de abrir o karaokê?'],
    ['ambos-foto', 'Quem é mais provável de reunir todo mundo para uma foto?'],
  ].map(([slug, prompt]) => ({
    id: `both-${slug}`,
    prompt,
    options: [
      { id: `option-${slug}-franco`, text: 'Franco' },
      { id: `option-${slug}-lustri`, text: 'Lustri' },
    ],
  })),
  missions: [
    { id: 'mission-elogio', kind: 'social', text: 'Faça um elogio sincero para alguém da roda.' },
    { id: 'mission-brinde', kind: 'social', text: 'Puxe um brinde curto para os aniversariantes.' },
    { id: 'mission-selfie', kind: 'photo', text: 'Tire uma selfie criativa com três pessoas.' },
    { id: 'mission-retrato', kind: 'photo', text: 'Recrie uma pose de capa de disco em grupo.' },
    { id: 'mission-danca', kind: 'video', text: 'Grave dez segundos de uma coreografia coletiva.' },
    { id: 'mission-recado', kind: 'video', text: 'Grave um recado divertido para os aniversariantes.' },
  ],
  prizes: [
    { id: 'prize-brinde', text: 'Um brinde especial escolhido pela pessoa facilitadora.' },
    { id: 'prize-doce', text: 'Escolha primeiro um doce da mesa.' },
    { id: 'prize-musica', text: 'Escolha a próxima música da festa.' },
    { id: 'prize-foto', text: 'Ganhe uma foto oficial com os aniversariantes.' },
    { id: 'prize-coroa', text: 'Use a coroa simbólica da festa por uma rodada.' },
    { id: 'prize-surpresa', text: 'Receba uma surpresa preparada pela pessoa facilitadora.' },
  ],
  initialChallenge: {
    id: 'challenge-initial',
    text: 'Conte uma história curta e divertida que quase ninguém aqui conhece.',
    author: 'Cacurapalooza',
  },
  challengeSuggestions: [
    { id: 'challenge-suggestion-imitar', text: 'Imite a risada de alguém da festa.' },
    { id: 'challenge-suggestion-dancar', text: 'Invente um passo de dança e ensine para a roda.' },
    { id: 'challenge-suggestion-cantar', text: 'Cante o refrão de uma música escolhida pelo grupo.' },
    { id: 'challenge-suggestion-brinde', text: 'Crie um brinde usando três palavras escolhidas pela roda.' },
    { id: 'challenge-suggestion-mime', text: 'Faça uma mímica até alguém adivinhar.' },
    { id: 'challenge-suggestion-memoria', text: 'Conte uma lembrança especial com um dos aniversariantes.' },
  ],
});
