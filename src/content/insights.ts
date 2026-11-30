/**
 * Insights de especialistas.
 *
 * Regra editorial: só atribuímos uma técnica a um músico quando a
 * associação é amplamente documentada (biografias, entrevistas, material
 * didático consolidado). Os demais itens são princípios gerais, sem
 * atribuição. Antes de publicar novos itens, confira a fonte.
 */

export type InsightCategory = 'tecnica' | 'timbre' | 'teoria' | 'pratica';

export interface Insight {
  readonly id: string;
  readonly category: InsightCategory;
  readonly title: string;
  /** Músico associado (apenas quando amplamente documentado). */
  readonly attribution?: string;
  readonly summary: string;
  readonly why: string;
  readonly exercise: string;
  readonly tags: readonly string[];
}

export const CATEGORY_LABEL: Record<InsightCategory, string> = {
  tecnica: 'Técnica',
  timbre: 'Timbre',
  teoria: 'Teoria aplicada',
  pratica: 'Prática',
};

export const INSIGHTS: readonly Insight[] = [
  {
    id: 'travis-picking',
    category: 'tecnica',
    title: 'Travis picking',
    attribution: 'Merle Travis',
    summary: 'O polegar alterna baixos em cordas diferentes, como um baixista, enquanto os dedos tocam melodia e contratempos.',
    why: 'Separa o violão em duas "pessoas": base rítmica constante e melodia livre. Uma guitarra soa como um arranjo completo.',
    exercise: 'Num C aberto, alterne o polegar entre a 5ª e a 4ª corda em semínimas. Só quando isso for automático, acrescente o indicador na 2ª corda nos contratempos.',
    tags: ['fingerstyle', 'independência'],
  },
  {
    id: 'thumb-octaves',
    category: 'timbre',
    title: 'Oitavas com o polegar',
    attribution: 'Wes Montgomery',
    summary: 'Melodias tocadas em oitavas, com a carne do polegar em vez de palheta.',
    why: 'O polegar produz um ataque macio e encorpado. As oitavas engrossam a melodia sem precisar de efeitos.',
    exercise: 'Toque uma melodia simples em oitavas (6ª+4ª ou 5ª+3ª corda), abafando a corda do meio com o dedo que pressiona a nota grave.',
    tags: ['jazz', 'melodia', 'timbre'],
  },
  {
    id: 'thumb-over',
    category: 'tecnica',
    title: 'Polegar por cima do braço',
    attribution: 'Jimi Hendrix',
    summary: 'O polegar da mão esquerda pressiona o baixo na 6ª corda, liberando os outros dedos para ornamentar o acorde.',
    why: 'Com quatro dedos livres, dá para tocar hammer-ons, melodias e notas de passagem dentro do acorde, misturando base e solo.',
    exercise: 'Faça um G com o polegar na 6ª corda (3ª casa) e use os dedos livres para hammer-ons nas cordas agudas. Mão relaxada: não force o pulso.',
    tags: ['rock', 'ornamentos', 'base e solo'],
  },
  {
    id: 'bossa-thumb',
    category: 'tecnica',
    title: 'A batida da bossa nova',
    attribution: 'João Gilberto',
    summary: 'O polegar mantém um baixo regular enquanto os dedos tocam o acorde em padrão sincopado.',
    why: 'O contraste entre o pulso constante do baixo e a síncope dos acordes cria o balanço característico do gênero.',
    exercise: 'Com metrônomo lento, toque só o baixo em todos os tempos. Depois adicione os acordes em um padrão sincopado simples, sem perder o polegar.',
    tags: ['bossa nova', 'ritmo', 'independência'],
  },
  {
    id: 'open-g',
    category: 'timbre',
    title: 'Afinação aberta em Sol de 5 cordas',
    attribution: 'Keith Richards',
    summary: 'Afinação G aberta (D G D G B D) sem a 6ª corda: acordes maiores com um dedo e riffs com suspensões.',
    why: 'Cordas soltas ressoando com o acorde dão um som largo e cru. Mover um único dedo cria as suspensões típicas do rock.',
    exercise: 'Afine em D G D G B D, retire ou ignore a 6ª corda e faça pestana na 5ª casa (C). Alterne o acorde com notas na 3ª e 4ª corda.',
    tags: ['rock', 'afinação', 'riffs'],
  },
  {
    id: 'fingers-no-pick',
    category: 'timbre',
    title: 'Guitarra elétrica com os dedos',
    attribution: 'Mark Knopfler',
    summary: 'Tocar guitarra elétrica sem palheta, com polegar, indicador e médio.',
    why: 'Os dedos permitem tocar várias cordas ao mesmo tempo e variar o ataque nota a nota, o que deixa as frases mais expressivas.',
    exercise: 'Toque um solo simples que você já conhece só com os dedos. Experimente puxar a corda (snap) em notas de destaque.',
    tags: ['timbre', 'dinâmica', 'elétrica'],
  },
  {
    id: 'vibrato',
    category: 'tecnica',
    title: 'Vibrato com identidade',
    attribution: 'B.B. King',
    summary: 'Um vibrato rápido e controlado, movido pelo pulso, que virou marca pessoal.',
    why: 'O vibrato é a "voz" do guitarrista. Uma nota longa com bom vibrato diz mais que muitas notas rápidas.',
    exercise: 'Escolha uma nota na 2ª corda e faça vibrato por 4 tempos a 60 bpm, primeiro lento (colcheias) e depois rápido (semicolcheias), sempre voltando à afinação exata.',
    tags: ['solo', 'expressão'],
  },
  {
    id: 'one-minute-changes',
    category: 'pratica',
    title: 'Trocas de um minuto',
    attribution: 'Justin Sandercoe (JustinGuitar)',
    summary: 'Contar quantas trocas entre dois acordes você faz em 60 segundos e registrar a evolução.',
    why: 'Isola a dificuldade real (a troca), gera um número mensurável e transforma a prática em progresso visível.',
    exercise: 'Escolha o par mais difícil de uma música (ex.: C ↔ G). Cronometre 1 minuto, conte as trocas limpas e anote. Repita diariamente.',
    tags: ['iniciante', 'mão esquerda', 'métricas'],
  },
  {
    id: 'shell-comping',
    category: 'teoria',
    title: 'Acompanhamento com shell voicings',
    attribution: 'Freddie Green',
    summary: 'Acompanhar com voicings mínimos, muitas vezes só fundamental, 3ª e 7ª, com pulso regular.',
    why: 'Três notas bem escolhidas definem o acorde e deixam espaço para o baixo, o piano e os solistas.',
    exercise: 'No explorador de acordes, filtre "Jazz / Bossa" e encontre shells de IIm7–V7–I7M. Toque em semínimas, curto e leve.',
    tags: ['jazz', 'acompanhamento', 'voicings'],
  },
  {
    id: 'right-hand-tone',
    category: 'timbre',
    title: 'O timbre está na mão direita',
    summary: 'Onde e como você ataca a corda muda o som tanto quanto o equipamento.',
    why: 'Perto do braço o som é redondo e quente; perto da ponte, brilhante e firme. O ângulo e a firmeza do ataque completam a paleta.',
    exercise: 'Toque o mesmo acorde em três pontos (braço, meio, ponte) e com três intensidades. Grave e compare.',
    tags: ['timbre', 'dinâmica'],
  },
  {
    id: 'less-gain',
    category: 'timbre',
    title: 'Menos ganho, mais definição',
    summary: 'Reduzir a distorção costuma deixar o som maior, não menor, sobretudo em acordes.',
    why: 'Ganho excessivo comprime a dinâmica e embola notas simultâneas. Com menos ganho, cada nota aparece e a palhetada fica mais expressiva.',
    exercise: 'Reduza o ganho até o som começar a "quebrar" só quando você toca forte. Use a força da palhetada para controlar a saturação.',
    tags: ['elétrica', 'equipamento', 'dinâmica'],
  },
  {
    id: 'volume-knob',
    category: 'timbre',
    title: 'O knob de volume como efeito',
    summary: 'Abaixar o volume da guitarra limpa a distorção sem mexer no amplificador.',
    why: 'Com o volume em 6 ou 7 você tem um som mais limpo para a base. No volume máximo, ganho extra para o solo, sem pedal.',
    exercise: 'Ajuste o amp com volume da guitarra no máximo para o solo. Abaixe até ficar limpo para a base e treine a transição no meio da música.',
    tags: ['elétrica', 'dinâmica'],
  },
  {
    id: 'economy-motion',
    category: 'tecnica',
    title: 'Economia de movimento',
    summary: 'Dedos perto das cordas, pressão mínima e trocas planejadas.',
    why: 'Pressionar mais que o necessário cansa e desafina. Dedos próximos do braço encurtam cada troca e aumentam a velocidade com menos esforço.',
    exercise: 'Num acorde qualquer, alivie a pressão até a nota trastejar e aumente só o suficiente para soar limpo. Esse é o seu ponto ideal.',
    tags: ['mão esquerda', 'saúde', 'velocidade'],
  },
  {
    id: 'guide-tones',
    category: 'teoria',
    title: 'Guide tones: 3ª e 7ª',
    summary: 'A 3ª e a 7ª de cada acorde definem sua qualidade e se conectam por semitom ou nota comum.',
    why: 'Em IIm7–V7–I7M, a 7ª de um acorde desce meio tom para a 3ª do próximo. Conhecer esse caminho guia improviso e arranjo.',
    exercise: 'Toque só a 3ª e a 7ª de Dm7 – G7 – C7M nas cordas 3 e 4. Observe quais notas descem e quais ficam.',
    tags: ['harmonia', 'improviso', 'condução de vozes'],
  },
  {
    id: 'target-tones',
    category: 'teoria',
    title: 'Mire nas notas do acorde',
    summary: 'No improviso, a pentatônica soa melhor quando as frases terminam em notas do acorde que está soando.',
    why: 'Notas do acorde nos tempos fortes conectam o solo à harmonia. É o que faz o solo "contar a progressão".',
    exercise: 'Sobre I–IV–V, improvise terminando cada frase na 3ª do acorde atual. Use o mapa do braço do explorador para localizar as 3ªs.',
    tags: ['improviso', 'pentatônica'],
  },
  {
    id: 'slow-practice',
    category: 'pratica',
    title: 'Devagar, limpo, com metrônomo',
    summary: 'Pratique no andamento em que você toca sem erros e suba aos poucos.',
    why: 'O cérebro automatiza o que é repetido, inclusive os erros. Tocar devagar e limpo grava o movimento certo.',
    exercise: 'Ache o andamento em que você toca um trecho 5 vezes seguidas sem erro. Suba 4 bpm por dia.',
    tags: ['método', 'metrônomo'],
  },
  {
    id: 'sing-what-you-play',
    category: 'pratica',
    title: 'Cante o que você toca',
    summary: 'Cantar as notas (mesmo desafinado) liga ouvido, voz e mãos.',
    why: 'Se você consegue cantar uma frase, consegue ouvi-la antes de tocar. É a base do improviso e da percepção.',
    exercise: 'Arpeje cada acorde do campo harmônico e cante fundamental, 3ª e 5ª. Depois tente cantar antes de tocar.',
    tags: ['percepção', 'ouvido'],
  },
];
