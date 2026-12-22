export const adogteStudy = {
  pt: {
    label: 'Projeto social / Santa Maria, RS',
    tag: 'Adoção responsável de cães e gatos.',
    intro:
      'Lidero a equipe que está desenvolvendo uma plataforma para aproximar protetores de animais e pessoas interessadas em adotar em Santa Maria.',
    status: 'Em desenvolvimento',
    sections: [
      {
        kind: 'flow',
        label: '01 / O desafio',
        title: 'Este animal ainda está disponível?',
        body: 'Uma foto pode continuar circulando muito depois de uma adoção. Para quem quer adotar, é difícil saber se o anúncio ainda vale. Para quem cuida dos animais, isso pode significar responder à mesma pergunta várias vezes.',
        items: [
          {
            label: '01 / Publicação',
            title: 'Entrar no catálogo',
            body: 'A proposta é que o perfil público mostre apenas as fotos e informações autorizadas para divulgação.',
          },
          {
            label: '02 / Interesse',
            title: 'Iniciar uma conversa',
            body: 'Quem tem cadastro e contato confirmado poderá manifestar interesse. O animal continuará disponível, sem reserva automática.',
          },
          {
            label: '03 / Adoção',
            title: 'Atualizar o anúncio',
            body: 'Quando o responsável registrar a adoção, o animal sairá da lista de disponíveis. Em caso de devolução, o cadastro poderá ser reaproveitado.',
          },
        ],
      },
      {
        kind: 'work',
        label: '02 / Liderança de desenvolvimento',
        title: 'Como organizo o trabalho da equipe',
        body: 'Quando uma regra envolve várias partes do sistema, organizo as tarefas para que cada pessoa saiba o que precisa receber dos colegas e como verificar a própria entrega.',
        items: [
          {
            label: '',
            title: 'Definir a regra',
            body: 'Registro nos requisitos a diferença entre demonstrar interesse e concluir uma adoção. Essa distinção orienta o que a equipe pode comunicar ao visitante.',
          },
          {
            label: '',
            title: 'Ordenar as tarefas',
            body: 'No Trello, relaciono as tarefas de interface, servidor e banco de dados. Assim, a equipe consegue identificar o que depende de uma entrega anterior.',
          },
          {
            label: '',
            title: 'Orientar a revisão',
            body: 'Uso situações concretas para guiar a revisão entre colegas. Se alguém manifestar interesse hoje, outra pessoa ainda deve encontrar o animal amanhã?',
          },
        ],
      },
      {
        kind: 'example',
        label: '03 / Exemplo de requisito',
        title: 'O que acontece com o link antigo?',
        body: 'Imagine que alguém salve o link de um anúncio e volte depois que o animal foi adotado. Remover a foto da lista resolve apenas uma parte do problema.',
        items: [
          {
            label: '',
            title: 'No catálogo',
            body: 'O animal adotado deve sair dos resultados de busca. A equipe precisa verificar essa mudança também quando há filtros ativos.',
          },
          {
            label: '',
            title: 'No acesso direto',
            body: 'Ao abrir um link antigo, o visitante também deve perder o acesso ao anúncio retirado e às mídias que deixaram de ser públicas.',
          },
        ],
      },
      {
        kind: 'line',
        label: '04 / Evolução',
        title: 'Onde estamos',
        body: '',
        items: [
          {
            label: 'Definido',
            title: 'Escopo inicial',
            body: 'Adoção de cães e gatos em Santa Maria, com catálogo público e registro de interesse.',
          },
          {
            label: 'Em andamento',
            title: 'Desenvolvimento em equipe',
            body: 'Organização das entregas, detalhamento das regras e revisão das tarefas do primeiro lançamento.',
          },
          {
            label: 'Previsão · Março de 2027',
            title: 'Primeira versão pública',
            body: 'A meta é disponibilizar uma versão inicial para coletar opiniões de protetores e interessados em adotar.',
          },
        ],
      },
    ],
    quote:
      'Para mim, uma tarefa está bem escrita quando outro colega consegue ler, entender por que ela existe e saber como testar o que fez.',
    alt: 'Cachorro e gato sentados juntos sob um coração',
  },
  en: {
    label: 'Social project / Santa Maria, RS',
    tag: 'Responsible adoption of dogs and cats.',
    intro:
      'I lead the team developing a platform to connect animal rescuers with people looking to adopt in Santa Maria.',
    status: 'In development',
    sections: [
      {
        kind: 'flow',
        label: '01 / The challenge',
        title: 'Is this pet still available?',
        body: 'A photo can keep circulating long after a pet has been adopted. People looking to adopt may struggle to tell whether a listing is current. For those caring for the animals, that can mean answering the same question over and over.',
        items: [
          {
            label: '01 / Publishing',
            title: 'List a pet in the catalog',
            body: 'The plan is for each public profile to show only photos and information cleared for publication.',
          },
          {
            label: '02 / Interest',
            title: 'Start a conversation',
            body: 'Registered users with verified contact details will be able to express interest. The pet will remain available, with no automatic reservation.',
          },
          {
            label: '03 / Adoption',
            title: 'Update the listing',
            body: 'Once the person in charge records the adoption, the pet will leave the available list. If the pet is returned, the record can be reused.',
          },
        ],
      },
      {
        kind: 'work',
        label: '02 / Development leadership',
        title: 'How I organize the team’s work',
        body: 'When a rule affects several parts of the system, I organize tasks so everyone knows what they need from their teammates and how to check their own work.',
        items: [
          {
            label: '',
            title: 'Define the rule',
            body: 'I document the difference between expressing interest and completing an adoption. That distinction guides what the team can tell visitors.',
          },
          {
            label: '',
            title: 'Sequence the tasks',
            body: 'In Trello, I link interface, server and database tasks so the team can see which ones depend on earlier work.',
          },
          {
            label: '',
            title: 'Guide peer review',
            body: 'I use specific scenarios to guide peer reviews. If someone expresses interest today, should another person still be able to find the pet tomorrow?',
          },
        ],
      },
      {
        kind: 'example',
        label: '03 / Sample requirement',
        title: 'What happens to the old link?',
        body: 'Imagine someone saves a listing and comes back after the pet has been adopted. Removing the photo from the list solves only part of the problem.',
        items: [
          {
            label: '',
            title: 'In the catalog',
            body: 'Adopted pets must disappear from search results. The team needs to verify this with filters applied, too.',
          },
          {
            label: '',
            title: 'Via a direct link',
            body: 'Visitors using an old link should also lose access to the withdrawn listing and any media that is no longer public.',
          },
        ],
      },
      {
        kind: 'line',
        label: '04 / Progress',
        title: 'Where we stand',
        body: '',
        items: [
          {
            label: 'Defined',
            title: 'Initial scope',
            body: 'Dog and cat adoption in Santa Maria, with a public catalog and a way to register interest.',
          },
          {
            label: 'In progress',
            title: 'Team development',
            body: 'Organizing deliverables, refining rules and reviewing tasks for the first release.',
          },
          {
            label: 'Target · March 2027',
            title: 'First public release',
            body: 'Our goal is to make an initial version available for feedback from rescuers and prospective adopters.',
          },
        ],
      },
    ],
    quote:
      'For me, a task is well written when a teammate can read it, understand why it matters and know how to test their work.',
    alt: 'A dog and a cat sitting together under a heart.',
  },
  es: {
    label: 'Proyecto social / Santa Maria, RS',
    tag: 'Adopción responsable de perros y gatos.',
    intro:
      'Lidero el equipo que desarrolla una plataforma para conectar a quienes protegen a los animales con personas interesadas en adoptar en Santa Maria.',
    status: 'En desarrollo',
    sections: [
      {
        kind: 'flow',
        label: '01 / El desafío',
        title: '¿Sigue disponible este animal?',
        body: 'Una foto puede seguir circulando mucho después de una adopción. A quien quiere adoptar le cuesta saber si el anuncio sigue vigente. Para quienes cuidan a los animales, esto puede significar responder varias veces a la misma pregunta.',
        items: [
          {
            label: '01 / Publicación',
            title: 'Publicar en el catálogo',
            body: 'La propuesta es que el perfil público muestre solo las fotos y la información autorizadas para su difusión.',
          },
          {
            label: '02 / Interés',
            title: 'Iniciar una conversación',
            body: 'Las personas registradas con datos de contacto verificados podrán expresar su interés. El animal seguirá disponible, sin reserva automática.',
          },
          {
            label: '03 / Adopción',
            title: 'Actualizar el anuncio',
            body: 'Cuando la persona responsable registre la adopción, el animal saldrá de la lista de disponibles. En caso de devolución, se podrá reutilizar la ficha.',
          },
        ],
      },
      {
        kind: 'work',
        label: '02 / Liderazgo del equipo de desarrollo',
        title: 'Cómo organizo el trabajo del equipo',
        body: 'Cuando una regla afecta a varias partes del sistema, organizo las tareas para que cada persona sepa qué necesita de sus compañeros y cómo comprobar su propio trabajo.',
        items: [
          {
            label: '',
            title: 'Definir la regla',
            body: 'Documento en los requisitos la diferencia entre expresar interés y completar una adopción. Esta distinción orienta lo que el equipo puede comunicar a los visitantes.',
          },
          {
            label: '',
            title: 'Ordenar las tareas',
            body: 'En Trello, relaciono las tareas de interfaz, servidor y base de datos. Así, el equipo puede identificar cuáles dependen de una entrega anterior.',
          },
          {
            label: '',
            title: 'Orientar la revisión',
            body: 'Utilizo situaciones concretas para orientar la revisión entre compañeros. Si alguien expresa interés hoy, ¿otra persona debería poder encontrar al animal mañana?',
          },
        ],
      },
      {
        kind: 'example',
        label: '03 / Ejemplo de requisito',
        title: '¿Qué pasa con el enlace anterior?',
        body: 'Imagina que alguien guarda el enlace de un anuncio y vuelve después de la adopción. Retirar la foto de la lista solo resuelve una parte del problema.',
        items: [
          {
            label: '',
            title: 'En el catálogo',
            body: 'El animal adoptado debe desaparecer de los resultados de búsqueda. El equipo debe comprobar este cambio también con filtros activos.',
          },
          {
            label: '',
            title: 'En el acceso directo',
            body: 'Al abrir un enlace antiguo, el visitante también debe perder el acceso al anuncio retirado y a los archivos que hayan dejado de ser públicos.',
          },
        ],
      },
      {
        kind: 'line',
        label: '04 / Evolución',
        title: 'Dónde estamos',
        body: '',
        items: [
          {
            label: 'Definido',
            title: 'Alcance inicial',
            body: 'Adopción de perros y gatos en Santa Maria, con un catálogo público y un registro de interés.',
          },
          {
            label: 'En curso',
            title: 'Desarrollo en equipo',
            body: 'Organización de entregas, definición detallada de las reglas y revisión de las tareas del primer lanzamiento.',
          },
          {
            label: 'Previsión · Marzo de 2027',
            title: 'Primera versión pública',
            body: 'El objetivo es publicar una versión inicial para recoger opiniones de quienes protegen a los animales y de quienes desean adoptar.',
          },
        ],
      },
    ],
    quote:
      'Para mí, una tarea está bien escrita cuando otro compañero puede leerla, entender por qué existe y saber cómo probar lo que hizo.',
    alt: 'Un perro y un gato sentados juntos bajo un corazón.',
  },
} as const;
