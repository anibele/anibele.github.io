import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy as CopyIcon, Mail } from 'lucide-react';
import type { Copy } from '../i18n';
import { links, email } from '../content/projects';
import { JanusClosing } from './JanusClosing';
import '../styles/contact.css';

function EmailAddress({ copy }: { copy: Copy['homeContact'] }) {
  const [feedback, setFeedback] = useState<'copied' | 'failed' | null>(null);
  const attempt = useRef(0);
  const timer = useRef<number>(undefined);
  useEffect(
    () => () => {
      attempt.current++;
      window.clearTimeout(timer.current);
    },
    [],
  );

  async function copyAddress() {
    const current = ++attempt.current;
    window.clearTimeout(timer.current);
    setFeedback(null);
    let result: 'copied' | 'failed';
    try {
      await navigator.clipboard.writeText(email);
      result = 'copied';
    } catch {
      result = 'failed';
    }
    if (current !== attempt.current) return;
    setFeedback(result);
    timer.current = window.setTimeout(() => setFeedback(null), result === 'copied' ? 2000 : 4200);
  }

  const Icon = feedback === 'copied' ? Check : CopyIcon;
  return (
    <div className="contact-email" data-feedback={feedback}>
      <div className="contact-address">
        <Mail aria-hidden="true" size={21} strokeWidth={1.65} />
        <a href={'mailto:' + email}>{email}</a>
        <button type="button" onClick={copyAddress} aria-label={copy.copy} title={copy.copy}>
          <Icon size={18} aria-hidden="true" />
        </button>
      </div>
      <p role="status" aria-atomic="true">
        {feedback && copy[feedback]}
      </p>
    </div>
  );
}

export function Contact({ t }: { t: Copy }) {
  const copy = t.homeContact;
  return (
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <div className="contact-copy">
        <div className="contact-intro">
          <div className="eyebrow">{t.contactLabel}</div>
          <h2 id="contact-title">
            {copy.title} <span>{copy.accent}</span>
          </h2>
          <p>{copy.description}</p>
        </div>
        <div className="contact-channels">
          <EmailAddress copy={copy} />
          <div className="contact-actions">
            <a className="primary" href={'mailto:' + email}>
              {copy.send}
              <ArrowUpRight aria-hidden="true" size={18} />
            </a>
            <a href={links.linkedin}>
              <img
                className="contact-in-black"
                src="/logos/linkedin-black.png"
                alt=""
                width="20"
                height="19"
                loading="lazy"
              />
              <img
                className="contact-in-white"
                src="/logos/linkedin-white.png"
                alt=""
                width="20"
                height="19"
                loading="lazy"
              />
              LinkedIn
              <ArrowUpRight aria-hidden="true" size={15} />
            </a>
            <a href={links.github}>
              <img
                className="contact-github"
                src="/logos/github.svg"
                alt=""
                width="20"
                height="20"
                loading="lazy"
              />
              GitHub
              <ArrowUpRight aria-hidden="true" size={15} />
            </a>
          </div>
        </div>
      </div>
      <JanusClosing label={copy.art} />
    </section>
  );
}
