# Fontes e política editorial das aulas

Este arquivo é a memória de **onde vem** o conteúdo das aulas (`src/content/lessons.ts` e
`src/content/*Lesson.ts`). Toda aula nova ou revisão de conteúdo deve passar por aqui.

## Política editorial

1. **Base aceita**: conhecimento enciclopédico (teoria musical estabelecida, física do instrumento),
   práticas pedagógicas reconhecidas e consistentes entre professores, orientações de profissionais
   com material publicado e estudos revisados por pares.
2. **Nunca invente referências.** Só liste aqui o que foi conferido (autor, ano, veículo). Se não
   houver fonte segura, escreva no texto como "prática comum" ou "muitos professores recomendam",
   nunca como fato comprovado.
3. **Separe fato de recomendação.** Teoria e física podem ser afirmadas, e os números vêm do core,
   com teste. Recomendações de técnica são apresentadas como orientação.
4. **Saúde**: nada de diagnóstico ou conduta. Desconforto leve no início é comum; dor aguda,
   dormência ou dor no punho/antebraço → parar e procurar um profissional de saúde.
5. **Atribuição a músicos** só quando a associação é amplamente documentada (regra de `insights.ts`).
6. **Verificável pelo código**: formas de acorde, intervalos e posições citados nas aulas são
   validados em teste contra o core (`getVoicings`, `intervalColumn`, `noteBlocks`, `octaveCells`).

## Fontes gerais de aprendizagem (usadas no método das aulas)

| Fonte | O que sustenta | Onde aparece |
|---|---|---|
| Ericsson, K. A.; Krampe, R. T.; Tesch-Römer, C. (1993). *The role of deliberate practice in the acquisition of expert performance*. Psychological Review, 100(3), 363–406. | Prática deliberada: metas específicas, foco nas dificuldades, feedback. | Plano de estudo com critério de "pronto". |
| Roediger, H. L.; Karpicke, J. D. (2006). *Test-enhanced learning: taking memory tests improves long-term retention*. Psychological Science, 17(3), 249–255. DOI 10.1111/j.1467-9280.2006.01693.x | Efeito de testagem: recuperar a informação ajuda a aprender. | Teste rápido de cada aula. |
| Shea, J. B.; Morgan, R. L. (1979). *Contextual interference effects on the acquisition, retention, and transfer of a motor skill*. Journal of Experimental Psychology: Human Learning and Memory, 5(2), 179–187. | Prática variada/aleatória melhora retenção de habilidade motora (vs. em blocos). | Perguntas sorteadas; exercícios que alternam formas. |
| Cepeda, N. J. et al. (2006). *Distributed practice in verbal recall tasks: a review and quantitative synthesis*. Psychological Bulletin, 132(3), 354–380. | Prática distribuída rende mais que concentrada (tarefas verbais; para instrumento é extrapolação, tratada como recomendação). | "Sessões curtas e frequentes" na página Aulas. |

## Fontes por aula

### Pestana (`dominando-a-pestana`)
- JustinGuitar, lição *The F Chord* (https://justinguitar.com/guitar-lessons/the-f-chord-b2-901):
  rolar levemente o indicador para a lateral, puxar um pouco com o braço para gerar pressão,
  polegar atrás do braço como apoio e alavanca, relaxar a mão regularmente.
- JustinGuitar, *E Shape Barre Chord Grips* (https://justinguitar.com/guitar-lessons/IM-111) e
  *A Shape Major Barre Chord Grip* (https://justinguitar.com/guitar-lessons/a-shape-major-barre-chord-grip-im-131).
- "Trocas de um minuto": técnica didática de Justin Sandercoe (JustinGuitar), já citada em `insights.ts`.
- Física do instrumento (conhecimento geral): o esforço depende da altura da corda (regulagem) e da
  tensão (calibre, aço vs. náilon). Recomendação de começar a estudar a pestana em casas mais altas
  (ex.: casa 5): prática comum entre professores, apresentada como recomendação.
- Quais cordas o indicador precisa apertar sozinho: **calculado pelo core** (dedilhado de `getVoicings`).

### Acordes abertos difíceis (`acordes-dificeis-sem-pestana`)
- Formas reduzidas (tríades nas cordas agudas, acordes sem a 1ª ou a 6ª corda) e capotraste:
  prática consolidada em métodos de violão/guitarra e songbooks. Cada forma usada é **validada
  em teste** contra o gerador (`getVoicings`) e contra as notas do acorde.
- Substituições (F → F7M, Bm → Bm7, B → B7): fato teórico. Mudam a cor do acorde (acrescentam a
  7ª); o texto avisa para conferir de ouvido com a melodia.
- Capotraste: a melhor casa é **calculada** (formas abertas comuns: C, D, E, G, A, Am, Dm, Em).

### Mapa da nota em 5 blocos, Intervalos na mesma casa, Pentatônica por oitavas
- Sistema CAGED, afinação padrão (4ªs justas e uma 3ª maior entre Sol e Si), intervalos e
  pentatônica: teoria musical estabelecida. Posições, intervalos e digitações são calculados pelo
  core e travados em teste.
- Os métodos de estudo dessas três aulas vieram de vídeos curtos enviados pelo usuário. Foram
  revisados contra a teoria e reescritos, sem atribuir a técnica a músicos sem documentação ampla.
