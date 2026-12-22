import { Banknote, Calculator, CalendarDays, Clock3, Wallet } from 'lucide-react';
import type { Language } from '../i18n';
import { atlas } from '../content/atlas';
import ifrs from '../assets/training/ifrs.png';
import '../styles/training.css';

const scrum = { date: '2026-03-31', hours: 14 } as const;
const finance = [
  { id: 'education', date: '2026-01-19', hours: 20, Icon: Wallet },
  { id: 'math', date: '2026-02-07', hours: 20, Icon: Calculator },
  { id: 'currency', date: '2026-02-07', hours: 20, Icon: Banknote },
] as const;
const financeHours = finance.reduce((total, course) => total + course.hours, 0);
const institution =
  'Instituto Federal de Educação, Ciência e Tecnologia do Rio Grande do Sul (IFRS)';

function SprintCycle() {
  return (
    <svg
      className="training-cycle"
      viewBox="0 0 96 58"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 21h12M2 29h9M2 37h12" strokeWidth="2" />
      <path d="M45 50a21 21 0 1 1 20-27m-8-4 8 4 3-9" />
      <g className="training-iteration">
        <path d="M45 50a21 21 0 0 0 20-15c2-7 6-10 13-10h13m-7-7 7 7-7 7" />
        <path d="M36 31a10 10 0 1 0 4-10l-5 5m0-7v7h7" strokeWidth="2.2" />
      </g>
    </svg>
  );
}

export function Training({ lang }: { lang: Language }) {
  const t = atlas[lang].trainingCopy;
  const month = new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric', timeZone: 'UTC' });

  return (
    <div className="atlas-block training">
      <h3>{atlas[lang].training}</h3>
      <div className="training-grid">
        <article className="training-feature">
          <div className="training-brand">
            <SprintCycle />
            <strong>Udemy</strong>
          </div>
          <div className="eyebrow">{t.category}</div>
          <h4>{t.scrum}</h4>
          <p>{t.intro}</p>
          <div className="training-meta">
            <span>
              <CalendarDays aria-hidden="true" size={16} />
              <time dateTime={scrum.date}>{month.format(new Date(scrum.date))}</time>
            </span>
            <span>
              <Clock3 aria-hidden="true" size={16} />
              {scrum.hours} h
            </span>
          </div>
        </article>
        <article className="training-finance">
          <div className="training-brand">
            <img src={ifrs} width="1899" height="543" alt={institution} />
            <strong>{financeHours} h</strong>
          </div>
          <h4>{t.finance}</h4>
          <p>{t.financeIntro}</p>
          <ul>
            {finance.map((course) => (
              <li key={course.id}>
                <course.Icon aria-hidden="true" size={23} strokeWidth={1.6} />
                <div>
                  <h5>{t[course.id]}</h5>
                  <time dateTime={course.date}>{month.format(new Date(course.date))}</time>
                </div>
                <span className="training-hours">{course.hours} h</span>
              </li>
            ))}
          </ul>
        </article>
      </div>
    </div>
  );
}
