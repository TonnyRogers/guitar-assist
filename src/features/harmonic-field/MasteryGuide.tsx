import { MASTERY_GUIDE } from '@/content/mastery';
import { SectionHeader } from '@/ui/Card';
import s from './HarmonicField.module.css';

export function MasteryGuide() {
  return (
    <section aria-labelledby="mastery">
      <SectionHeader id="mastery" eyebrow="Guia" title="Como dominar o campo harmônico" />
      <ol className={s.guide}>
        {MASTERY_GUIDE.map((step, i) => (
          <li key={step.title} className={s.guideStep}>
            <span className={s.guideNumber} aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            <div>
              <h3 className={s.guideTitle}>{step.title}</h3>
              <p className={s.guideBody}>{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
