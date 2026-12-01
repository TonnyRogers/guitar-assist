import { memo, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { chordLink } from '@/app/routes';
import { defaultVoicing } from '@/core/fretboard';
import { chordNamePt, type FieldDegree } from '@/core/theory';
import { cx, formatChord, formatRoman } from '@/lib/format';
import { ChordDiagram } from '@/ui/ChordDiagram';
import { FunctionBadge } from '@/ui/FunctionBadge';
import { Icon } from '@/ui/Icon';
import s from './Practice.module.css';

interface Props {
  degree: FieldDegree;
  leftHanded: boolean;
  onClose: () => void;
}

/**
 * Cartão flutuante com o diagrama do grau tocado (digitação padrão, com os dedos).
 * Celular: flutua sobre a parte vazia à direita dos graus, alinhado ao grau tocado.
 * ≥600px: fica fixo no canto inferior direito, como um mini player.
 * Não é modal: o foco continua no grau, para seguir tocando os outros.
 */
export const DegreeChordPanel = memo(function DegreeChordPanel({ degree, leftHanded, onClose }: Props) {
  const { chord, roman, func, index } = degree;
  const voicing = defaultVoicing(chord);
  const symbol = formatChord(chord);

  return (
    <section
      className={cx(s.panel, s[`fn_${func}`])}
      style={{ '--sel': index } as CSSProperties}
      aria-label="Como tocar o grau selecionado"
    >
      <header className={s.panelHeader}>
        <p className={s.panelTitle} aria-live="polite">
          <span className={s.panelRoman}>{formatRoman(roman)}</span>
          <strong className={s.panelChord}>{symbol}</strong>
          <span className={s.panelName}>{chordNamePt(chord)}</span>
        </p>
        <button type="button" className={s.panelClose} onClick={onClose} aria-label="Fechar diagrama">
          <Icon name="close" size={18} />
        </button>
      </header>

      <div className={s.panelBadge}>
        <FunctionBadge func={func} />
      </div>

      <div className={s.panelDiagram}>
        {voicing ? (
          <ChordDiagram voicing={voicing} title={symbol} leftHanded={leftHanded} showFooter />
        ) : (
          <p className={s.panelEmpty}>Sem digitação disponível.</p>
        )}
      </div>

      <Link to={chordLink(chord.symbol)} className={s.panelLink}>
        Outras digitações <Icon name="arrowRight" size={14} />
      </Link>
    </section>
  );
});
