# Guitar Assist

Aplicação web (mobile-first) para estudar guitarra e violão com teoria aplicada:
campo harmônico por função, digitações geradas para qualquer acorde e técnicas
de especialistas.

## Comandos

```bash
npm install
npm run dev        # servidor de desenvolvimento
npm test           # testes do núcleo de teoria e do gerador de digitações
npm run lint
npm run build      # typecheck + build de produção em dist/
npm run preview    # serve o build com os mesmos headers de segurança da produção
```

Node 22 LTS (`.nvmrc`). O build também roda no Node 20, mas o `npm` vai avisar sobre a versão em `engines`.

## Funcionalidades

| Rota | O que faz |
|---|---|
| `/campo-harmonico` | Círculo das quintas interativo; campos maior, menor natural, menor harmônico e menor melódico; tríades/tétrades; função de cada grau (repouso, movimento, tensão) com graus ambíguos sinalizados; qualidade sonora, aplicação e exercício por grau; progressões tocáveis; guia de estudo. |
| `/pratica` | Ferramenta de treino: escolha o tom em um toque (12 tônicas, modo, tríades/tétrades ou sorteio) e veja na hora os 7 graus com a função de cada um (Repouso, Movimento, Tensão) e um resumo por função. Tocar num grau toca o acorde. Atalhos: `1`–`7` tocam os graus, `R` sorteia um tom. Compartilha o tom com o campo harmônico. |
| `/acordes?acorde=Am7` | 21 qualidades de acorde; digitações geradas por algoritmo ao longo do braço; filtros por estilo (fingerstyle, rock, jazz/bossa); rótulos de dedo, intervalo ou nota; mapa do braço; dicas por acorde e por estilo. |
| `/insights` | Técnicas, timbre, teoria aplicada e método de prática, com o porquê e um exercício. |

Preferências (tom, modo, canhoto, tema, etc.) ficam no `localStorage`. Nenhum dado pessoal é coletado.

## Arquitetura

```
src/
├── core/            TypeScript puro, sem React, testado
│   ├── theory/      notas com grafia correta, intervalos, escalas, acordes, campo harmônico, armaduras
│   ├── fretboard/   afinação, gerador de digitações, mapa do braço
│   └── audio/       motores de áudio (síntese e samples) carregados sob demanda
├── content/         conteúdo didático tipado (textos, progressões, dicas, insights)
├── features/        uma pasta por tela; features não importam umas das outras
├── ui/              design system (Button, SegmentedControl, ChordDiagram, FretboardMap…)
├── hooks/           hooks compartilhados (tom atual, reprodução)
├── app/             rotas, layout, estado global (Zustand)
├── config/          configuração (áudio)
└── styles/          tokens de design e tema claro/escuro
```

Regras de dependência: `core` não depende de nada; `content` depende só de `core`;
`features` usam `core`, `content`, `ui` e `hooks`.

### Decisões principais

- **Grafia enarmônica correta.** Cada nota guarda letra e acidente separados, então Fá# maior tem Mi#,
  Láb maior tem Réb, e o °7 de Sol# é G#–B–D–F.
- **Digitações geradas, não tabeladas.** O gerador varre o braço em janelas de 4 casas e avalia
  cada combinação com restrições físicas: abertura, até 4 dedos, pestana e mini-pestana válidas, e
  no máximo uma corda abafada no meio. Depois aplica uma pontuação de tocabilidade. Qualquer
  qualidade nova adicionada em `core/theory/chords.ts` ganha digitações automaticamente. Leva
  cerca de 1 a 5 ms por acorde, com memoização.
- **Notação brasileira** nas cifras e nos graus: `7M`, `m7(b5)`, `°7`, `IIm7`, `V7`, `bVII`.
- **Performance.** Cada rota é um chunk separado; o áudio só é carregado no primeiro clique em "Ouvir".
  O bundle inicial tem cerca de 60 KB (gzip).
- **Acessibilidade.** Toda função harmônica é indicada por cor + texto. Os diagramas têm descrição
  textual. Os controles são grupos de rádio navegáveis por setas, inclusive o círculo das quintas.
  O app respeita `prefers-reduced-motion` e tem modo canhoto.

## Áudio

O padrão é um violão sintetizado (Karplus-Strong) que não usa nenhum arquivo. Para usar gravações
reais, veja [docs/audio-samples.md](docs/audio-samples.md): basta adicionar os samples, um
`manifest.json` e trocar uma linha em `src/config/audio.ts`.

## Como estender

- **Nova qualidade de acorde:** adicione em `CHORD_QUALITIES` (`core/theory/chords.ts`) e, se quiser,
  dicas em `content/chordTips.ts`.
- **Nova progressão:** `content/progressions.ts` (graus + campo de origem para empréstimos).
- **Novo estilo:** `content/styles.ts` (filtro de digitações + dicas + velocidade da palhetada).
- **Novo insight:** `content/insights.ts`. Só atribua uma técnica a um músico quando a associação
  for amplamente documentada.
- **Outra afinação:** crie um `Tuning` em `core/fretboard/tuning.ts`; o gerador e o mapa já aceitam.
- **Nova tela:** crie `src/features/<nome>/<Nome>Page.tsx` (export default) e registre em `app/App.tsx`.

## Deploy na Vercel

O projeto já está configurado em [vercel.json](vercel.json). Não há variáveis de ambiente nem backend.

| Configuração | Valor |
|---|---|
| Framework | Vite |
| Install | `npm ci` (usa o `package-lock.json`) |
| Build | `npm test && npm run build`: um teste quebrado bloqueia o deploy |
| Saída | `dist/` |
| Node | 22.x (`engines` no `package.json`) |

### Opção A: integração com Git (recomendada)

1. Crie o repositório e envie o código (`git init`, commit, push para GitHub/GitLab/Bitbucket).
2. Na Vercel: **Add New → Project → Import** do repositório. As configurações acima são lidas do
   `vercel.json`; não é preciso alterar nada na tela de import.
3. Cada push na branch principal gera um deploy de produção, e cada pull request gera uma URL de preview.

### Opção B: CLI

```bash
npm i -g vercel
vercel login
vercel          # deploy de preview
vercel --prod   # deploy de produção
```

### O que o `vercel.json` faz

- **Rotas da SPA:** qualquer caminho que não seja arquivo estático (`/assets`, `/audio`, favicon)
  devolve o `index.html`, então links diretos como `/acordes?acorde=Am7` funcionam. Um asset
  inexistente retorna 404 em vez de HTML.
- **Cache:** os arquivos em `/assets` têm hash no nome e são servidos como `immutable` por 1 ano.
  O `index.html` usa o padrão da Vercel (sempre revalida), então um novo deploy chega na hora.
  Os samples em `/audio` têm cache de 7 dias.
- **Headers de segurança:** `Content-Security-Policy` restrita a `'self'` (sem scripts ou
  estilos inline e sem domínios externos), `X-Frame-Options: DENY`, `nosniff`,
  `Referrer-Policy`, `Permissions-Policy` (câmera, microfone e localização desligados) e
  `Cross-Origin-Opener-Policy`. A Vercel já serve HTTPS com HSTS.

O `npm run preview` aplica os mesmos headers (lidos do `vercel.json`), então qualquer violação de
CSP aparece no console local antes de chegar à produção.

> **Ao adicionar serviços externos** (analytics, fontes do Google, CDN de áudio, monitoramento
> de erros), libere o domínio na CSP do `vercel.json`, nas diretivas `script-src`,
> `connect-src`, `font-src`, `media-src` etc. Caso contrário, o recurso será bloqueado. A Vercel
> Toolbar dos previews também é bloqueada por essa CSP; isso é esperado e não afeta a produção.
> Avalie antes a política de dados do serviço: o app hoje não coleta nenhum dado do usuário.
