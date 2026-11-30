import type { FieldMode } from '@/core/theory';

export interface DegreeContent {
  /** Qualidade sonora — como o grau "soa" dentro do tom. */
  readonly sound: string;
  /** Como aplicar na prática. */
  readonly use: string;
  /** Exercício curto. */
  readonly practice: string;
}

const MAJOR: readonly DegreeContent[] = [
  {
    sound: 'Casa. Estabilidade total: é o ponto de chegada de todas as frases do tom.',
    use: 'Abra e feche frases nele. Depois de uma tensão (V), voltar ao I dá sensação de chegada.',
    practice: 'Alterne I e V por 2 minutos, cantando a tônica. Perceba o "peso" diferente de cada um.',
  },
  {
    sound: 'Suave e em movimento: menor, mas sem drama. Prepara a dominante com elegância.',
    use: 'É o pré-dominante mais usado. IIm–V–I é a cadência central do jazz, da bossa nova e da MPB.',
    practice: 'Toque IIm–V–I em três tons diferentes sem sair da mesma região do braço.',
  },
  {
    sound: 'Repouso com sombra: divide duas notas com o I e duas com o V, por isso soa estável e inquieto ao mesmo tempo.',
    use: 'Substitui o I para prolongar o repouso com outra cor, ou conduz ao VIm (IIIm–VIm–IIm–V).',
    practice: 'Troque o I pelo IIIm numa música que você conhece e compare as sensações.',
  },
  {
    sound: 'Abertura e luz. Afasta da tônica sem criar tensão, como uma respiração ampla.',
    use: 'IV–I é a cadência plagal (o "amém"). No rock e no pop, I–IV move muitos riffs e refrões.',
    practice: 'Toque I–IV–I–IV com batida constante e repare como o IV "abre" o som.',
  },
  {
    sound: 'Tensão e direção. A sensível (3ª do V) puxa para a tônica; com a 7ª, forma o trítono que pede resolução.',
    use: 'Use antes do I para criar expectativa. O V7 resolve com mais força que a tríade V.',
    practice: 'Toque V7 e pare. Sinta o desconforto e então resolva no I. Repita em vários tons.',
  },
  {
    sound: 'O lado melancólico do tom. Repouso com nostalgia: é o relativo menor.',
    use: 'Substitui o I (cadência de engano: V–VIm). Base de progressões como I–V–VIm–IV.',
    practice: 'Toque V7 e resolva no VIm em vez do I. Esse é o "engano" que surpreende o ouvido.',
  },
  {
    sound: 'Instável e suspenso. Funciona como um V7 sem a fundamental.',
    use: 'Pouco usado como acorde principal no pop. Brilha como acorde de passagem para o I.',
    practice: 'Toque VII°–I e depois V7–I. Compare: as duas são resoluções de dominante.',
  },
];

const NATURAL_MINOR: readonly DegreeContent[] = [
  {
    sound: 'Repouso introspectivo. A tônica menor tem peso emocional próprio, sombrio e acolhedor.',
    use: 'Centro do tom. Melodias que terminam na tônica sobre o Im soam conclusivas e densas.',
    practice: 'Toque Im e arpeje lentamente, cantando a 3ª menor: é ela que define a cor do tom.',
  },
  {
    sound: 'Escuro e tenso. Prepara a dominante no tom menor.',
    use: 'Na tétrade (IIm7(b5)), forma a cadência IIm7(b5)–V7–Im, essencial no jazz e no bolero.',
    practice: 'Toque IIm7(b5)–V7–Im (com o V7 da menor harmônica) em duas regiões do braço.',
  },
  {
    sound: 'Relativo maior: um raio de luz dentro do tom menor.',
    use: 'Alivia a tensão sem sair do tom. Im–bIII é um movimento muito comum em baladas e rock.',
    practice: 'Alterne Im e bIII. Note que só uma nota muda entre eles.',
  },
  {
    sound: 'Melancolia em movimento. IVm–Im é um dos sons mais expressivos e "tristes" da harmonia.',
    use: 'Prepara a dominante ou volta direto ao Im (cadência plagal menor).',
    practice: 'Toque IVm–Im devagar e repare na nota que desce meio tom: é o que dá o peso.',
  },
  {
    sound: 'Dominante fraca: sem sensível, resolve de forma suave, com som modal e "folk".',
    use: 'Para uma resolução forte, troque pelo V7 da menor harmônica. Para som modal, mantenha o Vm.',
    practice: 'Compare Vm–Im com V7–Im. A diferença está em uma única nota: a sensível.',
  },
  {
    sound: 'Épico e expansivo, muito usado em trilhas sonoras e no rock.',
    use: 'Im–bVI–bVII é progressão clássica de rock. Também substitui o Im na cadência de engano.',
    practice: 'Toque Im–bVI–bVII–Im com power chords e palm mute.',
  },
  {
    sound: 'Força modal: bVII–Im resolve sem sensível, som típico de rock e música celta.',
    use: 'É também o V do relativo maior (bIII). Funciona como dominante "sem tensão".',
    practice: 'Toque bVII–Im e depois V7–Im. Escolha qual cor combina com cada música.',
  },
];

/** Na menor harmônica a 7ª é elevada: só mudam os graus afetados. */
const HARMONIC_MINOR: readonly DegreeContent[] = NATURAL_MINOR.map((d, i) => {
  switch (i) {
    case 0:
      return {
        ...d,
        use: 'Na tétrade vira Im(7M): sétima maior sobre acorde menor, cor misteriosa de trilha de suspense.',
      };
    case 2:
      return {
        sound: 'Brilho tenso e misterioso: a quinta aumentada é a própria sensível do tom.',
        use: 'Raro como acorde principal. Funciona como cor de passagem e em harmonias de trilha.',
        practice: 'Toque bIII+ e resolva no IVm ou no Im. Ouça a nota que "sobe".',
      };
    case 4:
      return {
        sound: 'A dominante "verdadeira" do tom menor: a sensível cria resolução forte para o Im.',
        use: 'É o V7 usado na imensa maioria das músicas em tom menor, mesmo quando a melodia é natural.',
        practice: 'Toque Im–IVm–V7–Im e cante a sensível subindo para a tônica.',
      };
    case 6:
      return {
        sound: 'Dramático e simétrico. O °7 é formado só por terças menores.',
        use: 'Como cada nota pode funcionar como sensível, o °7 resolve em quatro tons diferentes. Excelente acorde de passagem.',
        practice: 'Toque VII°7–Im. Depois mova o shape 3 casas acima: é o mesmo acorde invertido.',
      };
    default:
      return d;
  }
});

/** Menor melódica (versão do jazz: 6ª e 7ª elevadas também na descida). */
const MELODIC_MINOR: readonly DegreeContent[] = [
  {
    sound: 'Tônica menor "moderna". Com 6ª e 7ª maiores, Im6 e Im(7M) soam resolvidos e sofisticados, sem o peso dramático da menor natural.',
    use: 'No jazz e na bossa nova, Im6 e Im(7M) são as tônicas menores preferidas para finais de música.',
    practice: 'Toque Im – Im(7M) – Im7 – Im6 mantendo o shape e descendo só a nota mais aguda meio tom por vez.',
  },
  {
    sound: 'Menor e estável. Diferente do II° dos outros campos menores, aqui a 5ª é justa por causa da 6ª elevada.',
    use: 'IIm7–V7–Im soa mais "claro" que a versão com IIm7(b5). Escolha conforme a cor da melodia.',
    practice: 'No mesmo tom, alterne IIm7(b5)–V7–Im e IIm7–V7–Im. Ouça a nota que muda: a 6ª da escala.',
  },
  {
    sound: 'Aumentado: tenso e flutuante, com cor de mistério. A quinta aumentada é a sensível do tom.',
    use: 'Raro como base. Aparece como cor de passagem em jazz e trilhas, resolvendo no Im ou no IIm.',
    practice: 'Toque bIII+ e resolva no Im. Ouça a 5ª aumentada subindo meio tom.',
  },
  {
    sound: 'Um acorde maior dentro do tom menor: luz inesperada. Na tétrade vira IV7, uma dominante que não resolve como dominante.',
    use: 'Im–IV7 é um groove clássico de soul, funk e música latina. É o som da 6ª maior no tom menor, a mesma nota que define o modo dórico.',
    practice: 'Faça um vamp Im – IV7 com batida curta e abafada, alternando a cada compasso.',
  },
  {
    sound: 'Dominante com sensível, como na menor harmônica, mas sem o salto de tom e meio na escala.',
    use: 'V7–Im resolve com força. Melodias que sobem para a tônica soam fluidas: 6ª e 7ª maiores andam por grau conjunto.',
    practice: 'Toque V7 e cante a escala subindo do 5º grau até a tônica antes de resolver.',
  },
  {
    sound: 'Meio-diminuto sobre a 6ª elevada. Tem as mesmas notas do Im6, por isso soa como uma tônica com tensão.',
    use: 'Use como substituto da tônica ou como um Im6 com a 6ª no baixo.',
    practice: 'Toque Im6 e depois VIm7(b5). As notas são as mesmas; só o baixo muda.',
  },
  {
    sound: 'Diminuto sobre a sensível. A tétrade VIIm7(b5) funciona como um V7(9) sem a fundamental.',
    use: 'Acorde de passagem que resolve na tônica, como o VII do tom maior.',
    practice: 'Toque VIIm7(b5)–Im e depois V7(9)–Im. Compare: a função é a mesma.',
  },
];

export const DEGREE_CONTENT: Record<FieldMode, readonly DegreeContent[]> = {
  major: MAJOR,
  naturalMinor: NATURAL_MINOR,
  harmonicMinor: HARMONIC_MINOR,
  melodicMinor: MELODIC_MINOR,
};

export const MODE_LABEL: Record<FieldMode, string> = {
  major: 'Maior',
  naturalMinor: 'Menor natural',
  harmonicMinor: 'Menor harmônica',
  melodicMinor: 'Menor melódica',
};

export const MODE_DESCRIPTION: Record<FieldMode, string> = {
  major: 'Brilhante e estável: a base da maior parte da música popular.',
  naturalMinor: 'Sombrio e modal: sem sensível, as resoluções são suaves.',
  harmonicMinor: 'Menor com a 7ª elevada: cria a sensível e um V7 de resolução forte.',
  melodicMinor: 'Menor com 6ª e 7ª elevadas: tônica menor de som moderno, muito usada no jazz.',
};
