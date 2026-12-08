import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { lessonLink } from '@/app/routes';
import { LESSONS } from '@/content/lessons';
import { CATEGORY_LABEL, INSIGHTS, type InsightCategory } from '@/content/insights';
import { cx } from '@/lib/format';
import { PageHeader } from '@/ui/Card';
import { Icon } from '@/ui/Icon';
import { SegmentedControl } from '@/ui/SegmentedControl';
import s from './Insights.module.css';

type Filter = 'all' | InsightCategory;

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'Todos' },
  ...(Object.keys(CATEGORY_LABEL) as InsightCategory[]).map((c) => ({ value: c, label: CATEGORY_LABEL[c] })),
];

export default function InsightsPage() {
  const [filter, setFilter] = useState<Filter>('all');
  const [open, setOpen] = useState<string | null>(INSIGHTS[0]?.id ?? null);

  const items = useMemo(() => (filter === 'all' ? INSIGHTS : INSIGHTS.filter((i) => i.category === filter)), [filter]);

  return (
    <div className={s.page}>
      <PageHeader
        eyebrow="Insights"
        title="Técnicas de quem domina o instrumento"
        lead="Técnica, timbre, teoria aplicada e método de estudo, cada um com o porquê e um exercício para começar hoje."
      />

      <section aria-labelledby="aulas" className={s.lessons}>
        <h2 id="aulas" className={s.lessonsTitle}>
          Aulas guiadas
        </h2>
        <ul className={s.lessonList}>
          {LESSONS.map((lesson) => (
            <li key={lesson.slug}>
              <Link to={lessonLink(lesson.slug)} className={s.lesson}>
                <span className={s.meta}>
                  <span className={s.category}>Aula</span>
                  <span className={s.attribution}>{lesson.minutes} min</span>
                </span>
                <span className={s.title}>{lesson.title}</span>
                <span className={s.summary}>{lesson.summary}</span>
                <span className={s.lessonCta}>
                  Começar a aula <Icon name="arrowRight" size={16} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className={s.toolbar}>
        <SegmentedControl label="Categoria" value={filter} onChange={setFilter} options={FILTERS} />
      </div>

      <ul className={s.grid}>
        {items.map((item) => {
          const expanded = open === item.id;
          const panelId = `insight-${item.id}`;
          return (
            <li key={item.id} className={cx(s.card, expanded && s.cardOpen)}>
              <button
                type="button"
                className={s.cardHead}
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => setOpen(expanded ? null : item.id)}
              >
                <span className={s.meta}>
                  <span className={s.category}>{CATEGORY_LABEL[item.category]}</span>
                  {item.attribution && <span className={s.attribution}>{item.attribution}</span>}
                </span>
                <span className={s.title}>{item.title}</span>
                <span className={s.summary}>{item.summary}</span>
                <Icon name="chevronDown" className={s.chevron} />
              </button>
              <div id={panelId} className={s.panel} hidden={!expanded}>
                <div>
                  <h3 className={s.panelLabel}>Por que funciona</h3>
                  <p>{item.why}</p>
                </div>
                <div className={s.exercise}>
                  <h3 className={s.panelLabel}>Exercício</h3>
                  <p>{item.exercise}</p>
                </div>
                <ul className={s.tags} aria-label="Tags">
                  {item.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            </li>
          );
        })}
      </ul>

      <p className={s.disclaimer}>
        <Icon name="info" size={16} />
        Atribuições citam apenas associações amplamente documentadas entre músico e técnica. Os demais itens são
        princípios gerais. Na dúvida, consulte entrevistas e biografias dos artistas.
      </p>
    </div>
  );
}
