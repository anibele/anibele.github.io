import { LearningSection } from '../components/LearningSection';
import { ArchitectureSection } from '../components/ArchitectureSection';
import { SkillsSection } from '../components/SkillsSection';
import { Janus } from '../components/Janus';
import { AboutSection } from '../components/AboutSection';
import { Showcase } from '../components/Showcase';
import { Contact } from '../components/ProfileSections';
import type { Copy, Language } from '../i18n';
export function Home({ lang, t }: { lang: Language; t: Copy }) {
  return (
    <>
      <Janus lang={lang} t={t.janus} />
      <Showcase lang={lang} t={t} />
      <ArchitectureSection lang={lang}/>
      <SkillsSection lang={lang}/>
      <AboutSection t={t} lang={lang} />
      <LearningSection lang={lang} />
      <Contact t={t} />
    </>
  );
}
