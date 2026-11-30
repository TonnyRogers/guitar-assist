import { Link } from 'react-router-dom';
import { chordLink } from '@/app/routes';
import { usePrefs } from '@/app/store';
import { DEGREE_CONTENT } from '@/content/degrees';
import { FUNCTION_INFO } from '@/content/functions';
import { defaultVoicing, voicingMidi } from '@/core/fretboard';
import { chordNamePt, intervalNamePt, noteName, type FieldDegree } from '@/core/theory';
import { formatChord, formatInterval, formatNote, formatRoman } from '@/lib/format';
import { Card } from '@/ui/Card';
import { ChordDiagram } from '@/ui/ChordDiagram';
import { FunctionBadge } from '@/ui/FunctionBadge';
import { Icon } from '@/ui/Icon';
import { PlayButton } from '@/ui/PlayButton';
import s from './HarmonicField.module.css';

export function DegreeDetail({ degree }: { degree: FieldDegree }) {
  const leftHanded = usePrefs((st) => st.leftHanded);
  const { chord, roman, func, secondaryFunc, mode, index } = degree;
  const content = DEGREE_CONTENT[mode][index];
  const voicing = defaultVoicing(chord);
  const symbol = formatChord(chord);

  return (
    <Card as="article" className={s.detail} aria-live="polite">
      <header className={s.detailHeader}>
        <div className={s.detailTitle}>
          <span className={s.detailRoman}>{formatRoman(roman)}</span>
          <h3 className={s.detailChord}>{symbol}</h3>
          <span className={s.detailName}>{chordNamePt(chord)}</span>
        </div>
        <div className={s.detailBadges}>
          <FunctionBadge func={func} showTheory />
          {secondaryFunc && <FunctionBadge func={secondaryFunc} variant="outline" />}
        </div>
      </header>

      {secondaryFunc && (
        <p className={s.ambiguity}>
          <Icon name="info" size={16} />
          Grau ambíguo: funciona como {FUNCTION_INFO[func].label.toLowerCase()}, mas também tem traços de{' '}
          {FUNCTION_INFO[secondaryFunc].label.toLowerCase()}. O contexto decide.
        </p>
      )}

      <div className={s.detailBody}>
        <div className={s.detailVisual}>
          {voicing && <ChordDiagram voicing={voicing} title={symbol} leftHanded={leftHanded} showFooter />}
          <div className={s.detailActions}>
            {voicing && (
              <PlayButton id={`deg:${chord.symbol}`} midi={voicingMidi(voicing)} label={`Ouvir ${symbol}`} variant="primary" />
            )}
            <Link to={chordLink(chord.symbol)} className={s.linkButton}>
              Digitações <Icon name="arrowRight" size={16} />
            </Link>
          </div>
        </div>

        <div className={s.detailText}>
          <ul className={s.toneList} aria-label="Notas do acorde">
            {chord.tones.map((t) => (
              <li key={t.label} className={s.tone} title={intervalNamePt(t.interval)}>
                <span className={s.toneNote}>{formatNote(noteName(t.note))}</span>
                <span className={s.toneInterval}>{formatInterval(t.label)}</span>
              </li>
            ))}
          </ul>
          <dl className={s.detailFacts}>
            <div>
              <dt>Como soa</dt>
              <dd>{content.sound}</dd>
            </div>
            <div>
              <dt>Como usar</dt>
              <dd>{content.use}</dd>
            </div>
            <div>
              <dt>Pratique</dt>
              <dd>{content.practice}</dd>
            </div>
          </dl>
        </div>
      </div>
    </Card>
  );
}
