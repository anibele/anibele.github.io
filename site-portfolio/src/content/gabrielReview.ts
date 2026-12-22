import { dictionary, type Copy } from '../i18n';

function film(device: 'desktop' | 'mobile') {
  const id = device + '-preview';
  const base = '/gabriel-review/' + id;
  const mobile = device === 'mobile';
  return {
    id,
    src: base + '.mp4',
    poster: base + '.webp',
    thumb: base + '-thumb.webp',
    width: mobile ? 354 : 1600,
    height: mobile ? 766 : 900,
    environment: device,
    duration: 12,
    demo: false,
  };
}
export const gabrielPreviews = [film('desktop'), film('mobile')];
const words = {
  pt: {
    rooms: ['Desktop', 'Mobile'],
    captions: [
      'Da abertura à trajetória do fisioterapeuta.',
      'Texto, fotografia e contato em uma coluna no celular emulado.',
    ],
    title: 'Experiência responsiva',
    intro:
      'Compare a navegação nas duas telas. No desktop, texto e fotografia dividem a abertura. No celular emulado, os blocos se sucedem e o menu se recolhe.',
    descriptions: [
      'A navegação percorre a trajetória, as áreas de atuação, as etapas do atendimento e a chamada de contato.',
      'Na emulação de celular, a rolagem percorre a apresentação, as especialidades, as perguntas frequentes e o convite para conversar.',
    ],
    design: 'Design e experiência',
    lead: 'A página conduz o visitante da apresentação profissional até as informações para entrar em contato.',
    cards: [
      [
        'Identidade e trajetória',
        'Fotografias de movimento abrem a página. Uma sequência ilustrada organiza os marcos da trajetória profissional.',
      ],
      [
        'Áreas de atuação',
        'Ilustrações anatômicas acompanham as especialidades. Títulos e blocos de leitura distinguem os serviços das etapas do atendimento.',
      ],
      [
        'Do conteúdo ao contato',
        'Perguntas frequentes antecedem o convite para conversar. A chamada de contato também está disponível no cabeçalho.',
      ],
    ],
  },
  en: {
    rooms: ['Desktop', 'Mobile'],
    captions: [
      'From the opening section to the physiotherapist’s background.',
      'Text, photography and contact options in a single column on an emulated phone.',
    ],
    title: 'Responsive experience',
    intro:
      'Compare the two layouts. On desktop, text and photography share the opening screen. On the emulated phone, content stacks vertically and navigation collapses into a menu.',
    descriptions: [
      'The desktop tour moves through the practitioner’s background, areas of practice, care process and contact invitation.',
      'The emulated phone scrolls through the introduction, specialties, frequently asked questions and contact section.',
    ],
    design: 'Design and experience',
    lead: 'The page guides visitors from the professional introduction to the information they need to get in touch.',
    cards: [
      [
        'Identity and background',
        'Movement photography opens the page. An illustrated sequence traces milestones in the practitioner’s career.',
      ],
      [
        'Areas of practice',
        'Anatomical illustrations accompany the specialties. Headings and short reading sections distinguish services from the stages of care.',
      ],
      [
        'From reading to contact',
        'Frequently asked questions lead into an invitation to get in touch. A contact action is also available in the header.',
      ],
    ],
  },
  es: {
    rooms: ['Escritorio', 'Móvil'],
    captions: [
      'De la apertura a la trayectoria del fisioterapeuta.',
      'Texto, fotografía y contacto en una columna en el móvil emulado.',
    ],
    title: 'Experiencia adaptable',
    intro:
      'Compara los dos recorridos. En escritorio, el texto y la fotografía comparten la apertura. En el móvil emulado, los bloques se apilan y la navegación se recoge en un menú.',
    descriptions: [
      'El recorrido de escritorio muestra la trayectoria, las especialidades, las etapas de la atención y la invitación al contacto.',
      'En el móvil emulado, el desplazamiento recorre la presentación, las especialidades, las preguntas frecuentes y la sección de contacto.',
    ],
    design: 'Diseño y experiencia',
    lead: 'La página lleva al visitante desde la presentación profesional hasta la información para ponerse en contacto.',
    cards: [
      [
        'Identidad y trayectoria',
        'Las fotografías de movimiento abren la página. Una secuencia ilustrada organiza los hitos de la trayectoria profesional.',
      ],
      [
        'Áreas de atención',
        'Las ilustraciones anatómicas acompañan las especialidades. Los títulos y bloques de lectura distinguen los servicios de las etapas de atención.',
      ],
      [
        'De la lectura al contacto',
        'Las preguntas frecuentes dan paso a la invitación a conversar. La acción de contacto también está disponible en la cabecera.',
      ],
    ],
  },
};
export function gabrielCopy(t: Copy) {
  return words[t === dictionary.en ? 'en' : t === dictionary.es ? 'es' : 'pt'];
}
