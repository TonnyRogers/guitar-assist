import { useMemo, useState } from 'react';
import { BLOCK_INFO, NOTE_MAP_TEXT as T } from '@/content/noteMapLesson';
import {
  BLOCK_CYCLE,
  noteBlocks,
  notePositions,
  shapeBlocks,
  stringNumber,
  type BlockNote,
  type BlockShape,
  type NoteBlock,
} from '@/core/fretboard';
import { noteName, noteNamePt, parseInterval, parseTonicOrDefault, pitchClass, transpose } from '@/core/theory';
import { cx, formatNote } from '@/lib/format';
import { Card, PageHeader } from '@/ui/Card';
import { Icon } from '@/ui/Icon';
import { SegmentedControl } from '@/ui/SegmentedControl';
import { LessonNeck, type NeckDot } from './LessonNeck';
import { PlayToggle, StepTitle, TonicPicker } from './LessonParts';
import { upAndDown, useNotePlayer } from './useNotePlayer';
import s from './Lesson.module.css';

const MIN_LAST = 15;

const ordinal = (string: number) => `${stringNumber(string)}ª`;
const key = (n: { string: number; fret: number }) => `${n.string}/${n.fret}`;
const inBlock = (b: NoteBlock | undefined, n: { string: number; fret: number }) => !!b?.notes.some((x) => key(x) === key(n));
const stringsOf = (b: NoteBlock) =>
  [...new Set(b.notes.map((n) => n.string))]
    .sort((x, y) => x - y)
    .map(ordinal)
    .join(' · ');

export function NoteMapLesson() {
  const [tonicName, setTonicName] = useState('C');
  const [blockIdx, setBlockIdx] = useState(0);
  const [follow, setFollow] = useState<BlockShape>('E');

  const tonic = parseTonicOrDefault(tonicName);
  const pc = pitchClass(tonic);
  const label = formatNote(tonicName);
  const namePt = noteNamePt(tonic);

  const blocks = useMemo(() => noteBlocks(pc), [pc]);
  const last = Math.max(MIN_LAST, ...blocks.map((b) => b.maxFret));
  const positions = useMemo(() => notePositions(pc, last), [pc, last]);

  // Passeio: todas as notas dos 5 blocos, bloco a bloco (a nota compartilhada toca de novo).
  const tourNotes = useMemo(() => blocks.flatMap((b) => b.notes), [blocks]);
  const tourBlock = useMemo(() => blocks.flatMap((b, i) => b.notes.map(() => i)), [blocks]);
  const tourOrder = useMemo(() => tourNotes.map((_, i) => i), [tourNotes]);
  const tour = useNotePlayer(`lesson:map:tour:${tonicName}`, tourNotes, tourOrder, 108);

  const current = blocks[tour.playing && tour.activeIndex >= 0 ? tourBlock[tour.activeIndex] : blockIdx] ?? blocks[0];
  const currentIdx = blocks.indexOf(current);
  const blockOrder = useMemo(() => upAndDown(current.notes.length), [current]);
  const blockPlayer = useNotePlayer(`lesson:map:block:${tonicName}:${current.shape}`, current.notes, blockOrder, 100);

  const activeNote: BlockNote | undefined = tour.playing
    ? tourNotes[tour.activeIndex]
    : blockPlayer.playing
      ? current.notes[blockPlayer.activeIndex]
      : undefined;

  const allDots: NeckDot[] = positions.map((p) => ({ ...p, text: label, root: true }));

  const blockDots: NeckDot[] = positions.map((p) => {
    const on = inBlock(current, p);
    return { ...p, text: label, root: on, faint: !on, active: !!activeNote && key(activeNote) === key(p) };
  });

  // Pontes: posições que pertencem a dois blocos vizinhos.
  const bridges = useMemo(() => {
    const out = new Set<string>();
    blocks.forEach((b, i) => blocks[i + 1]?.notes.forEach((n) => inBlock(b, n) && out.add(key(n))));
    return out;
  }, [blocks]);
  const chainDots: NeckDot[] = positions.map((p) => ({
    ...p,
    text: label,
    root: true,
    faint: !blocks.some((b) => inBlock(b, p)),
    marked: bridges.has(key(p)),
  }));

  // Mesmo bloco em três notas, um tom acima a cada vez (Dó → Ré → Mi).
  const shifted = useMemo(() => {
    const names = [tonic, transpose(tonic, parseInterval('2')), transpose(tonic, parseInterval('3'))].map(noteName);
    let prev: NoteBlock | null = null;
    return names.map((nm) => {
      const npc = pitchClass(parseTonicOrDefault(nm));
      const options = shapeBlocks(npc, follow, 17);
      const block = (prev && options.find((b) => b.minFret === prev!.minFret + 2)) ?? options[0];
      prev = block;
      return { name: nm, pc: npc, block, last: Math.max(MIN_LAST, block.maxFret) };
    });
  }, [tonic, follow]);

  const choose = (i: number) => {
    if (tour.playing) tour.toggle();
    setBlockIdx(i);
  };

  return (
    <div className={s.page}>
      <PageHeader eyebrow={T.eyebrow} title={T.title} lead={T.lead} />

      <div className={s.controls}>
        <TonicPicker
          spelling="major"
          label="Nota"
          value={tonicName}
          onChange={(t) => {
            setTonicName(t);
            setBlockIdx(0);
          }}
        />
        <p className={s.scaleBlurb}>
          <strong>Nota escolhida: {namePt}.</strong>
          <span className={s.scaleBlurbText}>Comece por Dó, como na aula. Depois troque a nota e veja o mesmo mapa se deslocar.</span>
        </p>
      </div>

      {/* O problema */}
      <section className={s.section} aria-labelledby="mapa-problema">
        <h2 id="mapa-problema" className={s.sectionTitle}>
          {T.problem.title}
        </h2>
        <p className={s.body}>{T.problem.body}</p>
        <Card className={s.demo}>
          <LessonNeck
            variant="full"
            first={0}
            last={last}
            dots={allDots}
            label={`Todas as posições de ${namePt} até a casa ${last}: ${positions.length} posições`}
          />
          <p className={s.compareStat}>
            <strong>{positions.length}</strong> posições de {namePt} até a casa {last}.
          </p>
        </Card>
      </section>

      {/* Passo 1 */}
      <section className={s.section} aria-labelledby="mapa-passo-1">
        <StepTitle n={1} id="mapa-passo-1" title={T.step1.title} />
        <p className={s.body}>{T.step1.body}</p>
        <Card className={s.demo}>
          <div className={s.demoHead}>
            <SegmentedControl
              label="Bloco"
              size="sm"
              value={String(currentIdx)}
              onChange={(v) => choose(Number(v))}
              options={blocks.map((b, i) => ({ value: String(i), label: `Bloco ${i + 1}`, title: BLOCK_INFO[b.shape].name }))}
            />
            <div className={s.demoActions}>
              <PlayToggle playing={blockPlayer.playing} onClick={blockPlayer.toggle}>
                Ouvir o bloco
              </PlayToggle>
              <PlayToggle playing={tour.playing} onClick={tour.toggle}>
                Passear pelos 5 blocos
              </PlayToggle>
            </div>
          </div>

          <div className={s.blockInfo} aria-live="polite">
            <p className={s.blockName}>
              <span className={s.blockNumber}>Bloco {currentIdx + 1}</span> {BLOCK_INFO[current.shape].name}
            </p>
            <p className={s.demoCaption}>
              {BLOCK_INFO[current.shape].looksLike}. {BLOCK_INFO[current.shape].where} Casas {current.minFret} a {current.maxFret}.
            </p>
          </div>

          <LessonNeck
            variant="full"
            first={0}
            last={last}
            dots={blockDots}
            box={{ from: current.minFret, to: current.maxFret, label: `Bloco ${currentIdx + 1}` }}
            focus={[current.minFret, current.maxFret]}
            label={`Bloco ${currentIdx + 1}, ${BLOCK_INFO[current.shape].name}: ${namePt} nas cordas ${stringsOf(current)}, casas ${current.minFret} a ${current.maxFret}`}
          />
        </Card>
      </section>

      {/* Passo 2 */}
      <section className={s.section} aria-labelledby="mapa-passo-2">
        <StepTitle n={2} id="mapa-passo-2" title={T.step2.title} />
        <p className={s.body}>{T.step2.body}</p>
        <ol className={s.chain} aria-label="Sequência dos blocos">
          {blocks.map((b, i) => {
            const next = blocks[i + 1];
            const shared = next?.notes.find((n) => inBlock(b, n));
            return (
              <li key={`${b.shape}-${b.minFret}`} className={s.chainItem}>
                <button type="button" className={cx(s.chainBlock, i === currentIdx && s.chainBlockActive)} onClick={() => choose(i)}>
                  <span className={s.chainShape}>{b.shape}</span>
                  <span className={s.chainText}>
                    <strong>
                      Bloco {i + 1} · {BLOCK_INFO[b.shape].short}
                    </strong>
                    <span>
                      cordas {stringsOf(b)} · casas {b.minFret}–{b.maxFret}
                    </span>
                  </span>
                </button>
                {shared && (
                  <span className={s.chainLink}>
                    <Icon name="arrowRight" size={14} /> ponte: {ordinal(shared.string)} corda, casa {shared.fret}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
        <Card className={s.demo}>
          <LessonNeck
            variant="full"
            first={0}
            last={last}
            dots={chainDots}
            label={`Posições de ${namePt}; as que ligam dois blocos vizinhos estão marcadas com um anel`}
          />
          <p className={s.hint}>
            <Icon name="info" size={16} />
            {T.step2.bridge}
          </p>
        </Card>
      </section>

      {/* Passo 3 */}
      <section className={s.section} aria-labelledby="mapa-passo-3">
        <StepTitle n={3} id="mapa-passo-3" title={T.step3.title} />
        <p className={s.body}>{T.step3.body}</p>
        <SegmentedControl
          label={T.step3.follow}
          size="sm"
          value={follow}
          onChange={setFollow}
          options={BLOCK_CYCLE.map((shape) => ({ value: shape, label: BLOCK_INFO[shape].short }))}
        />
        <div className={s.stack}>
          {shifted.map((row, i) => (
            <Card as="article" key={row.name} className={s.compareCard}>
              <h3 className={s.compareTitle}>
                {noteNamePt(parseTonicOrDefault(row.name))}
                {i > 0 && <span className={s.deltaBadge}>+{2 * i} casas</span>}
              </h3>
              <LessonNeck
                variant="full"
                first={0}
                last={row.last}
                dots={notePositions(row.pc, row.last).map((p) => {
                  const on = inBlock(row.block, p);
                  return { ...p, text: formatNote(row.name), root: on, faint: !on };
                })}
                box={{ from: row.block.minFret, to: row.block.maxFret, label: BLOCK_INFO[follow].short }}
                focus={[row.block.minFret, row.block.maxFret]}
                label={`${BLOCK_INFO[follow].name} de ${noteNamePt(parseTonicOrDefault(row.name))}, casas ${row.block.minFret} a ${row.block.maxFret}`}
              />
            </Card>
          ))}
        </div>
      </section>

      <div className={s.wrapUp}>
        <Card as="section" aria-labelledby="mapa-plano">
          <h2 id="mapa-plano" className={s.sectionTitle}>
            {T.routine.title}
          </h2>
          <ol className={s.routine}>
            {T.routine.items.map((item) => (
              <li key={item.title}>
                <span className={s.routineDay}>{item.title}</span>
                <span>{item.text}</span>
              </li>
            ))}
          </ol>
        </Card>
        <Card as="section" aria-labelledby="mapa-erros">
          <h2 id="mapa-erros" className={s.sectionTitle}>
            {T.mistakes.title}
          </h2>
          <ul className={s.mistakes}>
            {T.mistakes.items.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
