import type { ChordQualityId } from '@/core/theory';

export interface ChordTip {
  readonly sound: string;
  readonly tips: readonly string[];
}

const MAJOR: ChordTip = {
  sound: 'Estável, aberto e brilhante. A 3ª maior define o caráter "alegre".',
  tips: [
    'No rock, toque só fundamental e 5ª nas cordas graves (power chord) no verso e abra o acorde completo no refrão.',
    'No fingerstyle, alterne o baixo entre a fundamental e a 5ª para dar movimento sem mudar de acorde.',
  ],
};

const MINOR: ChordTip = {
  sound: 'Introspectivo e denso. A 3ª menor muda toda a emoção com uma única nota.',
  tips: [
    'Compare o shape maior e o menor na mesma posição: só a 3ª muda. Treine a troca isolando esse dedo.',
    'Arpejos lentos valorizam o acorde menor mais do que batidas fortes.',
  ],
};

export const CHORD_TIPS: Partial<Record<ChordQualityId, ChordTip>> = {
  maj: MAJOR,
  min: MINOR,
  dim: {
    sound: 'Instável e comprimido: duas terças menores empilhadas.',
    tips: ['Use como acorde de passagem entre dois acordes a um tom de distância (ex.: C – C#° – Dm).'],
  },
  aug: {
    sound: 'Suspenso e "sonhador": duas terças maiores, sem centro definido.',
    tips: ['Ótimo para conectar I e IV: C – C+ – F. A nota que sobe meio tom puxa o ouvido.'],
  },
  sus2: {
    sound: 'Aberto e moderno: sem 3ª, não é nem maior nem menor.',
    tips: ['Alterne sus2 → maior → sus4 no mesmo shape para criar movimento interno (muito usado no pop e no folk).'],
  },
  sus4: {
    sound: 'Tensão suave que pede a 3ª. A 4ª "quer" descer.',
    tips: ['Resolva sus4 → maior no mesmo shape: é um dos ornamentos mais clássicos do violão.'],
  },
  '5': {
    sound: 'Neutro e potente. Sem 3ª, não define maior nem menor.',
    tips: [
      'Funciona bem com distorção: a quinta justa gera poucos batimentos, então o som fica definido.',
      'Palm mute + palhetadas para baixo constantes = base de rock e metal.',
    ],
  },
  '6': {
    sound: 'Doce e vintage. A 6ª suaviza a estabilidade do acorde maior.',
    tips: ['Substitui o acorde maior na tônica em swing, bossa e MPB para um final mais elegante.'],
  },
  m6: {
    sound: 'Menor sofisticado, com sabor de bossa nova e jazz cigano.',
    tips: ['Use no lugar do acorde menor na tônica, ou como IVm6 para um som melancólico.'],
  },
  maj7: {
    sound: 'Sofisticado e etéreo. A 7ª maior fica a meio tom da fundamental.',
    tips: [
      'Evite distorção pesada: a 7ª e a fundamental a meio tom geram batimentos ásperos com drive.',
      'Na bossa nova e na MPB, o 7M é o som padrão da tônica maior.',
    ],
  },
  '7': {
    sound: 'Tenso e com direção. O trítono entre 3ª e 7ª pede resolução.',
    tips: [
      'No blues, os três acordes (I, IV, V) costumam ser tocados como 7: aí ele é cor, não tensão.',
      'Encontre a 3ª e a 7ª no shape: são as notas que resolvem no próximo acorde.',
    ],
  },
  m7: {
    sound: 'Menor suave e fluido. A 7ª menor tira o peso do acorde menor.',
    tips: ['Em funk e soul, m7 com batida curta e abafada (chuck) é a base rítmica clássica.'],
  },
  m7b5: {
    sound: 'Sombrio e inquieto: o "meio-diminuto".',
    tips: ['Quase sempre aparece como IIm7(b5) antes do V7 em tom menor. Aprenda os dois shapes juntos.'],
  },
  dim7: {
    sound: 'Dramático e simétrico: três terças menores empilhadas.',
    tips: ['O shape se repete a cada 3 casas (mesmas notas). Mova e ouça: é o mesmo acorde em outra inversão.'],
  },
  mMaj7: {
    sound: 'Misterioso, de trilha de suspense.',
    tips: ['Use na linha descendente Am – Am(7M) – Am7 – Am6: só uma voz desce meio tom a cada acorde.'],
  },
  'maj7#5': {
    sound: 'Brilhante e instável, aparece no campo da menor harmônica.',
    tips: ['Funciona como cor de passagem. Ouça a 5ª aumentada querendo subir.'],
  },
  '7sus4': {
    sound: 'Dominante suspensa: tensão sem urgência.',
    tips: ['Resolva 7sus4 → 7 antes de ir ao I para prolongar a expectativa.'],
  },
  add9: {
    sound: 'Brilhante e "cristalino". A 9ª adiciona cor sem mudar a função.',
    tips: ['No violão, deixe cordas soltas soarem junto com a 9ª para um som amplo de pop/folk.'],
  },
  '9': {
    sound: 'Dominante com brilho: funk, soul e blues.',
    tips: ['No funk, toque só as 4 cordas agudas com batida curta e abafada.'],
  },
  maj9: {
    sound: 'Exuberante e aberto: tônica maior com muita cor.',
    tips: ['Em voicings de 4 notas, a 5ª pode sair: fundamental, 3ª, 7ª e 9ª bastam.'],
  },
  m9: {
    sound: 'Menor elegante, com cor de soul e jazz.',
    tips: ['Ótimo como IIm9 num IIm–V–I. Omitir a 5ª deixa o voicing mais limpo.'],
  },
};
