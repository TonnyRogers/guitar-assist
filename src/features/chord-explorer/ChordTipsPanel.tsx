import { Link } from 'react-router-dom';
import { ROUTES } from '@/app/routes';
import { CHORD_TIPS } from '@/content/chordTips';
import type { StylePreset } from '@/content/styles';
import type { Chord } from '@/core/theory';
import { formatChord } from '@/lib/format';
import { Card } from '@/ui/Card';
import { Icon } from '@/ui/Icon';
import s from './ChordExplorer.module.css';

export function ChordTipsPanel({ chord, style }: { chord: Chord; style: StylePreset }) {
  const tip = CHORD_TIPS[chord.quality.id];
  return (
    <div className={s.tips}>
      {tip && (
        <Card as="article" className={s.tipCard}>
          <span className={s.tipEyebrow}>Sobre o {formatChord(chord)}</span>
          <p className={s.tipSound}>{tip.sound}</p>
          <ul className={s.tipList}>
            {tip.tips.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </Card>
      )}
      <Card as="article" className={s.tipCard}>
        <span className={s.tipEyebrow}>{style.id === 'all' ? 'Dicas gerais' : `Aplicando no ${style.label}`}</span>
        <p className={s.tipSound}>{style.description}</p>
        <ul className={s.tipList}>
          {style.tips.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <Link to={ROUTES.insights} className={s.tipLink}>
          Técnicas de especialistas <Icon name="arrowRight" size={16} />
        </Link>
      </Card>
    </div>
  );
}
