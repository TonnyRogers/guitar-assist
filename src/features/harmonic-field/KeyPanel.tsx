import { usePrefs } from '@/app/store';
import { MODE_DESCRIPTION } from '@/content/degrees';
import {
  buildScale,
  enharmonicAlternative,
  keySignature,
  noteName,
  relativeKey,
  type ChordSize,
  type FieldMode,
  type Note,
} from '@/core/theory';
import { formatNote } from '@/lib/format';
import { Button } from '@/ui/Button';
import { ModeSelector } from '@/ui/ModeSelector';
import { SegmentedControl } from '@/ui/SegmentedControl';
import s from './HarmonicField.module.css';

interface Props {
  tonic: Note;
  tonicName: string;
  mode: FieldMode;
  size: ChordSize;
}

const accidentalWord = (type: 'sharps' | 'flats', count: number) =>
  type === 'sharps' ? (count > 1 ? 'sustenidos' : 'sustenido') : count > 1 ? 'bemóis' : 'bemol';

export function KeyPanel({ tonic, tonicName, mode, size }: Props) {
  const set = usePrefs((st) => st.set);
  const setKey = usePrefs((st) => st.setKey);
  const autoplay = usePrefs((st) => st.autoplay);

  const scale = buildScale(tonic, mode);
  const signature = keySignature(tonic, mode);
  const relative = relativeKey(tonic, mode);
  const relativeName = noteName(relative.tonic);
  const alt = enharmonicAlternative(tonicName, mode);
  const minor = mode !== 'major';

  return (
    <div className={s.keyPanel}>
      <ModeSelector value={mode} onChange={(m) => setKey(tonicName, m)} />
      <p className={s.modeDescription}>{MODE_DESCRIPTION[mode]}</p>

      <SegmentedControl
        label="Tamanho dos acordes"
        stretch
        value={size}
        onChange={(v) => set('size', v)}
        options={[
          { value: 'triad', label: 'Tríades', title: '3 notas: 1, 3, 5' },
          { value: 'seventh', label: 'Tétrades', title: '4 notas: 1, 3, 5, 7' },
        ]}
      />

      <dl className={s.facts}>
        <div>
          <dt>Escala</dt>
          <dd className={s.scaleNotes}>
            {scale.map((n, i) => (
              <span key={i} className={s.scaleNote} data-tonic={i === 0 || undefined}>
                {formatNote(noteName(n))}
              </span>
            ))}
          </dd>
        </div>
        <div>
          <dt>Armadura</dt>
          <dd>
            {signature.type === 'none'
              ? 'Sem sustenidos ou bemóis'
              : `${signature.count} ${accidentalWord(signature.type, signature.count)}: ${signature.notes.map(formatNote).join(' ')}`}
            {mode === 'harmonicMinor' && <span className={s.factNote}> (a 7ª elevada é acidente ocorrente)</span>}
            {mode === 'melodicMinor' && <span className={s.factNote}> (6ª e 7ª elevadas são acidentes ocorrentes)</span>}
          </dd>
        </div>
        <div>
          <dt>Relativa</dt>
          <dd className={s.factActions}>
            <Button size="sm" variant="secondary" onClick={() => setKey(relativeName, relative.mode)}>
              {formatNote(relativeName)}
              {minor ? '' : 'm'} — ver campo
            </Button>
            {alt && (
              <Button size="sm" variant="ghost" icon="swap" onClick={() => setKey(alt, mode)}>
                Grafar como {formatNote(alt)}
                {minor ? 'm' : ''}
              </Button>
            )}
          </dd>
        </div>
      </dl>

      <label className={s.switch}>
        <input type="checkbox" checked={autoplay} onChange={(e) => set('autoplay', e.target.checked)} />
        <span className={s.switchTrack} aria-hidden="true" />
        Ouvir o acorde ao selecionar um grau
      </label>
    </div>
  );
}
