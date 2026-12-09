# Guitar Assist — guia para agentes

SPA mobile-first (React 18 + TypeScript strict + Vite) para estudo de guitarra: campo harmônico
por função, digitações geradas por algoritmo e insights de técnica. Só frontend, sem backend,
sem dados pessoais. Toda a UI e todo o conteúdo são em **português do Brasil**; a notação usa
**cifras no padrão brasileiro**.

## Comandos

```bash
npm run dev         # http://localhost:5173
npm test            # vitest (só src/**/*.test.ts, ambiente node)
npm run lint        # eslint
npm run typecheck   # tsc --noEmit
npm run build       # typecheck + build de produção
```

Antes de dar uma tarefa por concluída: `npm test && npm run lint && npm run build` precisam passar.

## Deploy (Vercel)

Configuração em `vercel.json`; o passo a passo está no README. Restrições que afetam o código:

- **CSP restrita a `'self'`.** Nada de `<script>` ou `<style>` inline, `eval`/`new Function`,
  nem recursos de domínios externos (fontes, CDNs, analytics). `style={{…}}` no React é permitido
  (usa CSSOM). Integrar um serviço externo exige liberar o domínio na CSP do `vercel.json` e
  avisar o usuário.
- O `vite.config.ts` importa os headers do `vercel.json` para o `vite preview`; mantenha a entrada
  `"source": "/(.*)"`. Para validar: `npm run build && npx vite preview`, abrir as rotas e
  conferir o console.
- `public/` é publicado como está: não coloque documentação ou arquivos internos ali (use `docs/`).
- Novas pastas estáticas no topo de `public/` precisam entrar na exceção do `rewrites`, senão um
  arquivo ausente responde com o `index.html` em vez de 404.
- O build da Vercel roda `npm test`: um teste quebrado bloqueia o deploy.

## Mapa do código

```
src/
├── core/           Domínio em TS puro (sem React). Ver src/core/CLAUDE.md antes de mexer.
│   ├── theory/     notas, intervalos, escalas, acordes, campo harmônico, tons, progressões
│   ├── fretboard/  afinação, gerador de digitações (voicings.ts), mapa do braço
│   └── audio/      AudioEngine + SynthEngine (Karplus-Strong) + SampleEngine + loader lazy
├── content/        Conteúdo didático tipado (textos, progressões, estilos, dicas, insights)
├── features/       Uma pasta por tela: harmonic-field/, practice/, chord-explorer/, lessons/, insights/
├── ui/             Design system: Button, SegmentedControl, ModeSelector, Card, FunctionBadge,
│                   Icon, PlayButton, ChordDiagram (SVG), FretboardMap (SVG)
├── hooks/          useCurrentKey (tom + campo atual), usePlayback (reprodução)
├── app/            App.tsx (rotas lazy), Layout.tsx, routes.ts, store.ts (Zustand persist)
├── config/         audio.ts ('synth' | 'samples')
├── lib/format.ts   Formatação para exibição (♯ ♭ 𝄫) e helper cx()
└── styles/         tokens.css (tema escuro padrão + [data-theme='light']), global.css
```

### Regras de dependência (não quebrar)

- `core` não importa nada de fora de `core`. `core/audio/loader.ts` é a única exceção: lê `@/config/audio`.
- `content` importa só de `core`.
- `features/*` não importam umas das outras. O que for compartilhado vai para `ui/`, `hooks/` ou `core/`.
- Páginas são `export default` e carregadas com `lazy()` em `app/App.tsx`. Os caminhos ficam em
  `app/routes.ts` (não exporte constantes de arquivos `.tsx` de componente: o react-refresh reclama).

## Convenções

**Dados vs. exibição.** Notas e cifras são guardadas em ASCII (`'F#'`, `'Bb'`, `'m7(b5)'`). Converta
só na renderização, com `formatNote`, `formatSuffix`, `formatChord`, `formatRoman` e
`formatInterval` de `lib/format.ts`. Nunca grave `♯`/`♭` nos dados.

**Notação brasileira.** Use `7M` (não maj7), `m7(b5)`, `°`, `°7`, `m(7M)`, `7(9)`. Graus no
estilo `I7M IIm7 V7 VIIm7(b5) bVI` (numeral maiúsculo + sufixo da cifra). Inversões em cifra
de barra: `C/E`.

**Estilo.** Só CSS Modules + tokens de `styles/tokens.css`; nenhuma cor, raio ou espaçamento
fixo nos componentes. Antes de usar um token novo, adicione-o nos dois temas.
- Cores de função: aplique a classe `fn_tonic` / `fn_subdominant` / `fn_dominant`, que define
  `--fn`, e use `var(--fn)`.
- Uma função harmônica nunca é indicada só pela cor: sempre acompanhe de texto (`FunctionBadge`).
  **Exceção deliberada:** no celular, a tela Prática (`features/practice/`) usa só blocos de cor,
  a pedido do usuário, para caber sem rolagem. O texto fica numa legenda única e no `aria-label` de
  cada grau. Não adicione rótulos por grau ali no celular. Texto sobre blocos preenchidos usa
  `var(--fn-ink)`.
- A Prática no celular (<600px) tem altura calculada (`100dvh` − `--topbar-h` − `--tabbar-h`), e os
  7 graus dividem o espaço. Qualquer elemento novo acima do quadro reduz a altura dos graus:
  confira em 375×667 (iPhone SE) que tudo continua cabendo sem rolagem.
- **Containers em grid devem declarar `grid-template-columns: minmax(0, 1fr)` na regra base.**
  Sem isso, uma lista com rolagem horizontal estoura a largura no celular. Esse bug já aconteceu.
- Mobile-first: estilos base para celular, `@media (min-width: …)` para ampliar. Breakpoints em
  uso: 640, 720, 820, 960 (sidebar), 1100 e 1180. Área de toque mínima: `var(--tap)` (44px).

**Acessibilidade.**
- Grupos de opções usam `SegmentedControl` (radiogroup com navegação por setas).
- Botões de alternância usam `aria-pressed`.
- SVGs informativos levam `role="img"` + `aria-label` descritivo (veja `describe()` em `ChordDiagram`).
- Respeite `prefers-reduced-motion`: as durações vêm de tokens.

**Estado.**
- `app/store.ts` (`usePrefs`) guarda as preferências persistidas na chave `guitar-assist:prefs`,
  versão 1. Se mudar o formato de um campo existente, incremente `version` e adicione `migrate`.
- O tom (`tonic`, `mode`, `size`) é compartilhado entre Campo harmônico e Prática. Mude-o sempre via
  `setKey`, que normaliza a grafia da tônica para o modo (`normalizeTonic`: Db maior → C# menor).
- O acorde do explorador fica na URL (`/acordes?acorde=Am7`); use `chordLink()` de `routes.ts`.
- Estado efêmero fica local no componente.

**Áudio.**
- Nunca importe `SynthEngine` ou `SampleEngine` estaticamente: isso os colocaria no bundle inicial.
- Toque sempre via `hooks/usePlayback.ts`: `playChord(id, midi, opts)`, `playSequence`,
  `stopPlayback`, ou o componente `ui/PlayButton`.
- Os `id`s identificam o que está tocando (prefixos em uso: `deg:`, `prog:`, `v:`, `a:`, `lesson:`).
- As notas MIDI de um acorde saem de `voicingMidi(defaultVoicing(chord))`.

**Conteúdo** (`src/content/`).
- Texto em pt-BR, frases curtas e práticas, sempre com um exercício acionável.
- Em `insights.ts`, só preencha `attribution` quando a associação músico↔técnica for amplamente
  documentada. Caso contrário, deixe como princípio geral. Nunca invente citações.
- **Aulas: sempre embasadas.** Todo conteúdo de aula se apoia em conhecimento enciclopédico, boas
  práticas pedagógicas reconhecidas, orientações de profissionais com material publicado e estudos
  revisados por pares. Registre as fontes (o que foi conferido e o que cada uma sustenta) em
  `docs/fontes-das-aulas.md`, que traz também a política editorial completa. Sem fonte segura, o
  texto diz "prática comum", nunca "comprovado". Formas, intervalos e posições citados são
  validados em teste contra o core. Saúde: sem conduta clínica; diante de dor, oriente parar e
  procurar um profissional de saúde.

## Receitas

| Tarefa | Onde mexer |
|---|---|
| Nova qualidade de acorde | `CHORD_QUALITIES` em `core/theory/chords.ts` (fórmula, `optional`, `aliases`); o explorador, o gerador e o teste de ida e volta passam a cobri-la automaticamente. Dica opcional em `content/chordTips.ts`. |
| Nova progressão | `content/progressions.ts`: `steps` com `degree` (0 = I) e `from` quando o acorde é emprestado de outro campo. |
| Novo estilo de digitação | `content/styles.ts`: `filter(voicing)`, `tips`, `strumMs`; acrescente o id em `StyleId` e em `STYLE_ORDER`. |
| Novo modo de campo (ex.: modos gregos como dórico ou mixolídio) | `FieldMode`, `FUNCTIONS` e `SECONDARY` em `core/theory/harmonicField.ts`, mais `MODE_LABEL`, `MODE_DESCRIPTION` e `DEGREE_CONTENT` em `content/degrees.ts` e `MODE_CONSTRUCTION` em `content/fieldTheory.ts`. Adicione a escala em `SCALES` (`core/theory/scales.ts`) se ainda não existir. A seção "Como o campo é construído" (`FieldConstruction.tsx`) e a tabela comparativa passam a incluí-lo automaticamente via `FIELD_MODES`. |
| Texto da explicação tons/semitons e terças | `content/fieldTheory.ts` (fórmulas, regras das tríades e das sétimas). Os números vêm de `scaleSteps()` e de `ChordTone.interval.semitones`; não os escreva à mão no componente. |
| Nova afinação | Crie um `Tuning` em `core/fretboard/tuning.ts`; `getVoicings(chord, { tuning })` e `chordToneMap` já aceitam. Os diagramas assumem 6 cordas. |
| Nova tela | `features/<nome>/<Nome>Page.tsx` (default export) + rota em `app/routes.ts` + `lazy()` e `<Route>` em `App.tsx` + item no `NAV` de `Layout.tsx`. |
| Nova aula guiada | Aulas (`/aulas`) é uma seção separada de Insights (dicas curtas). Em `LESSONS` (`content/lessons.ts`, na ordem da trilha): resumo, `goals`, `plan` (cada item com `id` estável e critério `done` objetivo), `mistakes` e `nextStep`. Textos dos passos em `content/<aula>Lesson.ts`. Componente em `features/lessons/` recebendo `{ lesson }`, registrado pelo slug em `LESSON_COMPONENTS` (`LessonPage.tsx`), com `<LessonGoals>` após o título e `<LessonEnd quiz={<Quiz generate=… />}>` no fim. O gerador de perguntas vai em `quizzes.ts`, com a resposta calculada pelo core e teste em `quizzes.test.ts`. O progresso fica em `progress.ts` (chave `guitar-assist:lessons`). Use `lessonLink()`; `/insights/aulas/:slug` redireciona. Diagramas de trecho do braço: `LessonNeck`. Escalas por células de uma oitava: `octaveCells`/`chainCells` (`core/fretboard/octaveCells.ts`). Mapa de uma nota em 5 blocos (CAGED): `noteBlocks`/`shapeBlocks` (`core/fretboard/noteBlocks.ts`). Intervalos em relação a uma tônica fixa no braço: `intervalColumn`/`intervalMap` (`core/fretboard/intervalMap.ts`). Peças comuns: `LessonParts.tsx` e `useNotePlayer.ts`. |
| Novo ícone | Adicione o path em `PATHS` de `ui/Icon.tsx` (viewBox 24, traço `currentColor`). |
| Samples de áudio reais | `docs/audio-samples.md` e `config/audio.ts`. |

## Verificação visual

Toda mudança de UI deve ser conferida em 390px e em desktop, nos dois temas. Com o Chrome
instalado:

```bash
npm run build && npx vite preview --port 4173 &
google-chrome --headless=new --no-sandbox --hide-scrollbars --window-size=390,2400 \
  --virtual-time-budget=4000 --screenshot=/tmp/shot.png http://localhost:4173/campo-harmonico
# tema escuro: acrescente --force-dark-mode --blink-settings=preferredColorScheme=0
```

Procure especificamente por rolagem horizontal da página no celular. Use uma pasta temporária
para as capturas, nunca o repositório.
