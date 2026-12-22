import { useRef } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  ShieldCheck,
  GitBranch,
  ReceiptText,
  Clock,
  TriangleAlert,
  TimerOff,
  MessageSquareText,
  Pizza,
  Maximize2,
  X,
} from 'lucide-react';
import { href } from '../app/routes';
import type { Copy, Language } from '../i18n';
import { maua } from '../content/maua';
import { study } from '../content/dg7Study';
import { library } from '../content/pizzaClips';
import { ProjectReflection } from '../components/ProjectReflection';
import { Technologies } from '../components/Showcase';
import { Contact } from '../components/ProfileSections';
import { RelatedStudies, ReturnLink, ReadingProgress } from '../components/StudyNavigation';
import { useFilmQueue, FilmDialog, StudyFilm } from '../components/Dg7Gallery';
import { Kitchen, Journey, MauaArchitecture } from '../components/MauaFlow';
import '../styles/maua.css';

const base = '/media/pizzaria/estudo/';
function clip(id: string, duration: number, width = 1440, height = 900, legacy = false) {
  const url = (legacy ? '/media/pizzaria/' : base) + id;
  return {
    id,
    duration,
    width,
    height,
    src: url + '.mp4',
    poster: url + (legacy ? '-poster.webp' : '.webp'),
  };
}
const films = {
  cycle: clip('ciclo-do-pedido', 16.9, 1440, 900, true),
  first: clip('1024x768-envio', 5.13, 1024, 768),
  second: clip('1280x800-envio', 8.29, 1280, 800),
  landscape: clip('1280x800-selecao', 6.13, 1280, 800),
  portrait: clip('768x1024-selecao', 10.13, 768, 1024),
  phone: clip('cardapio-no-celular', 7.4, 390, 844, true),
  arrival: clip('kds-01-chegada', 6.54),
  ready: clip('kds-02-conclusao', 8),
  update: clip('1280x800-atualizacao', 10, 1280, 800),
  request: clip('1280x800-solicitacao', 5.58, 1280, 800),
  finish: clip('kds-03-final', 6.08),
  cash: clip('caixa-recebimento', 6.04),
  manager: clip('navegacao-gerencial', 9),
  retry: clip('800x1280-reenvio', 6.63, 800, 1280),
};

function Still({
  file,
  label,
  t,
  alert,
}: {
  file: string;
  label: string;
  t: Copy;
  alert?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const url = base + file + '.webp';
  const Icon = file === 'kds-atraso' ? TimerOff : TriangleAlert;
  return (
    <figure>
      <a
        href={url}
        onClick={(e) => {
          if (dialog.current?.showModal && !e.ctrlKey && !e.metaKey) {
            e.preventDefault();
            dialog.current.showModal();
          }
        }}
      >
        <img
          loading="lazy"
          src={url}
          width={file === 'indicadores' ? 1920 : 1440}
          height={file === 'indicadores' ? 1080 : 900}
          alt={label}
        />
        <Maximize2 size={18} />
      </a>
      <figcaption>
        {alert && <Icon size={18} />}
        {label}
      </figcaption>
      <dialog ref={dialog} aria-label={label} className="ma-photo">
        <button type="button" aria-label={t.close} onClick={() => dialog.current?.close()}>
          <X />
        </button>
        <img loading="lazy" src={url} alt={label} />
      </dialog>
    </figure>
  );
}

export function PizzaStudy({ lang, t }: { lang: Language; t: Copy }) {
  const c = maua[lang],
    shared = study[lang];
  const root = useRef<HTMLElement>(null);
  useFilmQueue(root);
  function film(key: keyof typeof films, name: string, description?: string) {
    const f = films[key];
    return (
      <StudyFilm
        key={key}
        film={f}
        lang={lang}
        name={name}
        description={description}
        frame={key === 'phone' ? 'dg-handset' : f.width === 1440 ? '' : 'ma-tablet'}
      />
    );
  }
  return (
    <>
      <article ref={root} className="dg-study maua">
        <ReadingProgress t={t} />
        <a className="quiet" href={href(lang) + '#work'}>
          ← {t.back}
        </a>
        <div className="dg-hero">
          <div>
            <div className="eyebrow">{c.status}</div>
            <h1>
              Pizzaria <br />
              <em>Mauá</em>
            </h1>
            <p>{c.intro}</p>
            <Technologies id="pizzaria" />
            <div className="dg-actions">
              <a className="primary" href="#features">
                {c.follow}
                <ArrowDown size={16} />
              </a>
              <a href="#engineering">
                {c.arch}
                <ArrowUpRight size={16} />
              </a>
            </div>
          </div>
          <figure className="ma-hero">
            <div className="ma-device">
              <img alt={c.menu} src={base + '1280x800-cardapio.webp'} width="1280" height="800" />
            </div>
            <figcaption>{c.device} · 1280 × 800</figcaption>
          </figure>
        </div>
        <section id="overview">
          <div className="dg-context">
            <div>
              <h2>{shared.challenge}</h2>
              <p>{c.need}</p>
            </div>
            <div>
              <h2>{c.role}</h2>
              <p>{c.answer}</p>
            </div>
          </div>
        </section>
        <section id="features">
          <div className="eyebrow">{c.overview}</div>
          <h2>{c.journey}</h2>
          <p>{c.demo}</p>
          <Journey c={c} />
          <div className="dg-grid ma-wide">{film('cycle', c.overview)}</div>
        </section>
        <section id="tables">
          <ReturnLink t={t} />
          <div className="eyebrow">01 / {c.service}</div>
          <h2>{c.tablet}</h2>
          <p>{c.tableIntro}</p>
          <div className="dg-grid ma-orders">
            {film(
              'first',
              c.roles[0] + ' 1',
              'Pizza Calabresa, Pão de Alho Gratinado · Suco de Laranja Natural',
            )}
            {film('second', c.roles[0] + ' 2', 'Pizza Portuguesa · Coca-Cola com Gelo e Limão')}
          </div>
          <div id="orientations" className="ma-sub">
            <h3>{c.orientation}</h3>
            <p>{c.orientIntro}</p>
            <div className="dg-grid ma-devices">
              {film('landscape', c.devices[0], '1280 × 800')}
              {film('portrait', c.devices[1], '768 × 1024')}
              {film('phone', c.devices[2], '390 × 844')}
            </div>
          </div>
        </section>
        <section id="kds">
          <ReturnLink t={t} />
          <div className="eyebrow">02 / {c.roles[1]} · Kitchen Display System</div>
          <h2>{c.kdsTitle}</h2>
          <p>{c.kdsIntro}</p>
          <Kitchen c={c} />
          <div className="ma-rules">
            {c.logic.map((title, i) => (
              <div key={title}>
                <h3>{title}</h3>
                <p>{c.rules[i]}</p>
              </div>
            ))}
          </div>
          <div className="dg-grid">
            {film('arrival', c.kitchen[0])}
            {film('ready', c.kitchen[1])}
          </div>
          <div className="ma-sub" id="alerts">
            <h3>{c.alerts}</h3>
            <ul>
              {[Clock, TriangleAlert, TimerOff].map((Icon, i) => (
                <li key={i}>
                  <Icon size={17} />
                  {c.thresholds[i]}
                </li>
              ))}
            </ul>
            <p>{c.timing}</p>
            <div className="ma-stills">
              {['kds-alerta', 'kds-atraso'].map((file, i) => (
                <Still key={file} file={file} label={c.states[i]} t={t} alert />
              ))}
            </div>
          </div>
        </section>
        <section id="cashier">
          <ReturnLink t={t} />
          <div className="eyebrow">03 / {c.roles[2]}</div>
          <h2>{c.cash}</h2>
          <p>{c.cashIntro}</p>
          <div className="dg-grid">
            {(['update', 'request', 'finish', 'cash'] as const).map((key, i) =>
              film(key, c.cashSteps[i]),
            )}
          </div>
          <div className="ma-sub">
            <h3>{c.settle}</h3>
            <div className="ma-money">
              {c.balances.map((title, i) => (
                <div key={title}>
                  {title}
                  <strong>{i ? 'R$ 79,97' : 'R$ 62,98'}</strong>
                </div>
              ))}
            </div>
            <p>{c.settleText}</p>
          </div>
        </section>
        <section id="management">
          <ReturnLink t={t} />
          <div className="eyebrow">04 / {c.roles[3]}</div>
          <h2>{c.management}</h2>
          <p>{c.manageIntro}</p>
          <div className="dg-grid ma-wide">{film('manager', c.panel)}</div>
          <div className="ma-stills">
            {['indicadores', 'gestao-produtos-grade', 'gestao-mesas-grade', 'gestao-arquivo'].map(
              (file, i) => (
                <Still key={file} file={file} label={c.screens[i]} t={t} />
              ),
            )}
          </div>
        </section>
        <section id="demos">
          <ReturnLink t={t} />
          <div className="eyebrow">05 / Mauá</div>
          <h2>{c.tours}</h2>
          <p>{t.languageNote}</p>
          <div className="dg-grid dg-library">
            {library.map((f, i) => (
              <StudyFilm film={f} key={f.id} tours lang={lang} name={c.films[i]} />
            ))}
          </div>
        </section>
        <FilmDialog t={t} />
        <section id="engineering">
          <ReturnLink t={t} />
          <div className="eyebrow">06 / {c.eng}</div>
          <h2>{c.inside}</h2>
          <MauaArchitecture c={c} />
        </section>
        <section id="idempotency">
          <ReturnLink t={t} />
          <div className="eyebrow">07 / {c.idem}</div>
          <h2>{c.lost}</h2>
          <p>{c.retry}</p>
          <div className="ma-retry">
            <div className="dg-grid ma-wide">{film('retry', c.resend)}</div>
            <div>
              <div className="ma-ticket">
                <h3>{c.roles[0]} 05</h3>
                <dl>
                  {['Pizza Calabresa', 'Batata Rústica com Ervas', 'Total'].map((item, i) => (
                    <div key={item}>
                      <dt>{item}</dt>
                      <dd>R$ {['44,99', '20,99', '65,98'][i]}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <p>{c.once}</p>
              <p>
                <strong>{c.attempts}</strong>
              </p>
              <small>H2 · MODE=MySQL</small>
            </div>
          </div>
        </section>
        <section id="decisions">
          <ReturnLink t={t} />
          <div className="eyebrow">08 / Mauá</div>
          <h2>{shared.decisions}</h2>
          <ol className="dg-principles">
            {[ShieldCheck, GitBranch, ReceiptText].map((Icon, i) => (
              <li key={i}>
                <div className="eyebrow">
                  <Icon /> 0{i + 1}
                </div>
                <h3>{c.groups[i]}</h3>
                {[0, 1, 2].map((j) => {
                  const k = i * 3 + j;
                  return (
                    <div key={j}>
                      <h4>{c.choices[k]}</h4>
                      <p>{c.details[k]}</p>
                    </div>
                  );
                })}
              </li>
            ))}
          </ol>
        </section>
        <section id="results">
          <div className="eyebrow">09 / Mauá</div>
          <h2>{shared.end}</h2>
          <div className="dg-results">
            <div>
              <h3>
                <Pizza />
                {shared.deliveryTitle}
              </h3>
              <p>{c.delivery}</p>
            </div>
            <div>
              <h3>
                <MessageSquareText />
                {shared.learningTitle}
              </h3>
              <p>{c.learned}</p>
            </div>
          </div>
          <ProjectReflection text={c.reflection} replayLabel={shared.replay} />
        </section>
        <RelatedStudies project="pizzaria" lang={lang} t={t} />
      </article>
      <Contact t={t} />
    </>
  );
}
