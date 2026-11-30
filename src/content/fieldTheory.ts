import type { FieldMode } from '@/core/theory';

/** Símbolo de cada passo da escala, em semitons. */
export const STEP_SYMBOL: Record<number, string> = { 1: 'S', 2: 'T', 3: 'T+S' };
export const STEP_NAME: Record<number, string> = { 1: 'semitom', 2: 'tom', 3: 'tom e meio' };

/** Como cada escala nasce e o que a diferencia das outras. */
export const MODE_CONSTRUCTION: Record<FieldMode, string> = {
  major:
    'Os dois semitons ficam entre o 3º e o 4º grau e entre o 7º grau e a oitava. Esse último semitom é a sensível: a nota que "puxa" para a tônica e dá ao V7 sua força de resolução.',
  naturalMinor:
    'São as mesmas notas da relativa maior, começando do 6º grau. O 7º grau fica a um tom inteiro da tônica, então não há sensível: o V é menor e as resoluções soam suaves e modais.',
  harmonicMinor:
    'É a menor natural com o 7º grau elevado em meio tom. Isso recria a sensível (V maior, V7 e VII°7), ao custo de um salto de tom e meio entre o 6º e o 7º grau, a "cor árabe" da escala.',
  melodicMinor:
    'É a menor natural com o 6º e o 7º graus elevados em meio tom. Mantém a sensível sem o salto de tom e meio; só a 3ª menor a distingue da escala maior. Na música erudita costuma subir assim e descer como menor natural. No jazz é usada igual nos dois sentidos, e é essa versão que gera este campo.',
};

export interface TriadRule {
  readonly name: string;
  readonly example: string;
  readonly third: number;
  readonly fifth: number;
}

/** A qualidade da tríade é definida só por duas medidas. */
export const TRIAD_RULES: readonly TriadRule[] = [
  { name: 'Maior', example: '', third: 4, fifth: 7 },
  { name: 'Menor', example: 'm', third: 3, fifth: 7 },
  { name: 'Diminuto', example: '°', third: 3, fifth: 6 },
  { name: 'Aumentado', example: '+', third: 4, fifth: 8 },
];

export interface SeventhRule {
  readonly name: string;
  readonly semitones: number;
  readonly result: string;
}

/** Nas tétrades, a 7ª se soma à tríade. */
export const SEVENTH_RULES: readonly SeventhRule[] = [
  { name: '7ª maior', semitones: 11, result: 'maior + 7ª maior = 7M · menor + 7ª maior = m(7M)' },
  { name: '7ª menor', semitones: 10, result: 'maior + 7ª menor = 7 · menor + 7ª menor = m7 · diminuto + 7ª menor = m7(b5)' },
  { name: '7ª diminuta', semitones: 9, result: 'diminuto + 7ª diminuta = °7' },
];

export const STACKING_TEXT =
  'Cada acorde começa num grau e pula uma nota da escala: grau, +2, +4 (e +6 nas tétrades). Os intervalos resultantes são terças, por isso o nome "empilhar terças". Como só usa notas da escala, todo acorde do campo "pertence" ao tom.';

export const MEASURE_TEXT =
  'As terças da escala não são todas iguais: algumas têm 2 tons (terça maior), outras 1 tom e meio (terça menor). Conte os semitons da fundamental até cada nota. No braço, cada casa é um semitom.';
