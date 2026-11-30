# core/ — domínio musical

TypeScript puro, sem React e sem DOM (exceto `audio/`). Tudo aqui deve ser testável em
`vitest` com ambiente node. Toda mudança de comportamento em `theory/` ou `fretboard/` exige
teste novo ou atualizado em `theory/theory.test.ts` / `fretboard/voicings.test.ts`.

## Invariantes de teoria (`theory/`)

- **Uma nota é `{ letter, accidental }`, nunca uma classe de altura.** A grafia vem de mover a
  letra (`transpose` anda `steps` letras e ajusta o acidente). Não crie notas a partir de
  `pitchClass` (0–11): isso destrói a grafia (Fá# maior precisa de Mi#, Solb maior de Dób).
- **Intervalos são `{ steps, semitones }`**: `steps` é a distância em letras (0 = uníssono,
  2 = terça, 8 = nona). Rótulos (`'b3'`, `'#5'`, `'bb7'`, `'9'`) são convertidos por
  `parseInterval` / `intervalLabel`.
- Cada `ChordTone` tem `label`, `pc` e `optional`. Os tons opcionais (em geral a 5ª justa) podem
  faltar numa digitação. Dentro de um acorde as classes de altura são únicas; o gerador depende
  disso (`Map<pc, ChordTone>`).
- `chord.symbol` é ASCII: `rootName + quality.suffix`. `parseChordSymbol` aceita o sufixo
  canônico ou um alias, além de `♯`/`♭`. O teste de ida e volta cobre todas as qualidades com
  raiz Bb; mantenha-o passando.
- **Campo harmônico**: empilha terças da escala e identifica a qualidade com
  `findQualityBySemitones`, restrita às famílias `triad`/`seventh`. Se você criar uma qualidade
  com o mesmo conjunto de semitons de outra dessas famílias, a identificação fica ambígua.
  Resultados ficam em cache por tom, modo e tamanho.
- O numeral romano é `acidente + numeral + sufixo da cifra`. O acidente é calculado em relação à
  escala maior da mesma tônica (por isso o menor tem `bIII`, `bVI`, `bVII`).
- Funções por grau ficam em `FUNCTIONS`; as leituras ambíguas, em `SECONDARY`. A função é tema
  teórico com mais de uma escola. Mantenha as escolhas atuais, a menos que o usuário peça outra
  classificação, e explique a ambiguidade na UI em vez de escondê-la.
- Armadura: no menor harmônico, vale a do menor natural (a 7ª elevada é acidente ocorrente).
- As grafias enarmônicas aceitas no círculo estão em `MAJOR_ALTS` / `MINOR_ALTS` (`keys.ts`).

## Gerador de digitações (`fretboard/voicings.ts`)

- O índice de corda `0` é a **6ª corda (Mi grave)** e `5` é a 1ª. `frets[i] === null` significa
  corda abafada e `0` significa corda solta. Os dedos vão de 1 a 4, com 0 = solta e null = abafada.
- O algoritmo percorre janelas de `maxSpan + 1` casas (padrão: abertura 3, até a casa 15),
  enumera as opções por corda, filtra com `evaluate()` e ordena por `score` (menor = melhor).
  Cordas soltas só entram nas janelas que começam até a casa 2.
- Restrições rígidas em `evaluate()` e `assignFingers()`:
  - pelo menos 3 cordas (2 para power chord, com no máximo 3);
  - no máximo 1 corda abafada entre as tocadas;
  - todos os tons não opcionais presentes;
  - no máximo 4 dedos, contando a pestana como 1.
- Pestana: obrigatória com mais de 4 notas pressionadas. A mini-pestana entra quando as notas da
  casa mais baixa estão em cordas vizinhas e terminam na corda mais aguda tocada (F xx3211).
  Dentro do intervalo da pestana nenhuma corda pode estar abafada nem solta.
- O dedilhado segue "um dedo por casa", limitado pelos dedos restantes. Formas clássicas
  travadas em teste: C `x-3-2-0-1-0`, G `3-2-0-0-0-3`, Am, D (dedos 1-3-2), E, F `1-3-3-2-1-1`
  (pestana), Bm `x-2-4-4-3-2`, F pequeno (3-2-1-1).
- **Ao ajustar pesos de `score`, rode o teste completo**: a digitação de referência
  (`defaultVoicing`) do C precisa continuar sendo a aberta. Confira também alguns acordes à mão:
  `getVoicings(parseChordSymbol('X')!)` e veja os primeiros `id`s.
- `getVoicings` guarda todos os resultados em cache (chave: símbolo + afinação + limites).
  `selectVoicings(all, predicate, limit)` filtra, remove quase-duplicatas (só diferem por uma
  corda abafada) e ordena pela posição no braço.
- Tags (`open`, `barre`, `rootBass`, `inversion`, `full`, `top`, `compact`, `shell`) são a
  interface para os filtros de estilo em `content/styles.ts`. Prefira acrescentar uma tag a
  repetir lógica de forma no conteúdo; o rótulo em pt-BR vai em
  `features/chord-explorer/voicingLabels.ts`.

## Áudio (`audio/`)

- A UI conhece apenas a interface `AudioEngine`. `loader.ts` faz `import()` dinâmico do motor e
  cai para a síntese se os samples falharem.
- `VoiceBus` concentra a cadeia de saída e o controle de vozes: cada novo acorde abafa o anterior.
  Um motor novo só precisa fornecer `{ buffer, rate }` para cada nota MIDI.
- O `AudioContext` só pode ser criado ou retomado a partir de um gesto do usuário (políticas de
  autoplay e iOS). Não toque nada no carregamento da página.
