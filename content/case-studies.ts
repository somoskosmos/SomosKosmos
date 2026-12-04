import type { Locale } from '@/lib/site';

// Textos de los casos (/project/<slug>/ y /en/project/<slug>/), plantilla de Coti
// (design/coti-v5/Caso-Nude-standalone.html). No hay textos nuevos ni métricas:
// - Fuente: el sitio anterior (legacy, `git show 4dda812~1:src/i18n/locales/es.ts` y `en.ts`, § projects),
//   ES y EN, con los nombres de marca normalizados (MareBoats, DeltaRowing).
// - Nude y MareBoats en ES: las versiones que Coti editó en sus mesas (Caso-Nude / Caso-MareBoats);
//   el resultado de MareBoats ("[resultado con métricas reales]" en la mesa) es el del sitio anterior.
// - `tags` = "qué hicimos": el tipo de proyecto del sitio anterior (en Nude y MareBoats, la lista de Coti).

export interface CaseText {
  /** chip del hero */
  kind: string;
  /** bajada del hero */
  lead: string;
  tags: string[];
  task: string;
  idea: string;
  solution: string;
  solutionItems?: { title: string; text: string }[];
  result: string;
}

export const CASE_TEXT: Record<string, Record<Locale, CaseText>> = {
  'security-alliance': {
   es: {
    kind: "identidad + sitio web",
    lead: "Sistema de marca para una alianza global de seguridad en crypto.",
    tags: ["Identidad", "Sitio web"],
    task: "Security Alliance impulsa iniciativas de seguridad para el ecosistema cripto —SEAL 911, Safe Harbor, Wargames y SEAL Intel—. Ya tenían un logo y una base visual, pero el sistema no daba abasto ante la velocidad con la que crecían sus proyectos. El reto fue convertir ese punto de partida en un universo de marca coherente y flexible, capaz de adaptarse a nuevas iniciativas, formatos y audiencias sin perder identidad.",
    idea: "En lugar de rediseñar desde cero, trabajamos como \"amplificadores\" de la marca existente. La idea fue construir un lenguaje visual modular: una identidad sólida y consistente, pero lo bastante elástica para albergar productos muy distintos —desde servicios de respuesta a incidentes hasta programas legales y wargames educativos—. Cada pieza —presentaciones, redes, ilustraciones o nuevos logos— debía ayudar a Security Alliance a explicar qué hace y por qué importa para la seguridad del ecosistema.",
    solution: "Una marca más clara y consistente, lista para escalar: un sistema visual que ayuda a Security Alliance a comunicar su valor, lanzar nuevas iniciativas y sostener una presencia profesional en cada punto de contacto.",
    result: "Una marca que escala. Security Alliance cuenta hoy con un sistema visual único que funciona en todos los touchpoints y nuevas iniciativas —comunicación más clara, menos fricción y una presencia acorde a su rol en la seguridad del ecosistema.",
    solutionItems: [{ title: "Sistema de marca extendido", text: "Organizamos el logo, la paleta y la tipografía existentes en un sistema claro y escalable para todas sus iniciativas." }, { title: "Visuales para servicios clave", text: "Creamos ilustraciones, presentaciones y piezas para redes que explican mejor sus servicios y proyectos (como SEAL 911, Safe Harbor o Wargames)." }, { title: "Arquitectura para nuevas iniciativas", text: "Definimos criterios para nuevos logos y aplicaciones, asegurando que cada proyecto nuevo siga sintiéndose parte del mismo ecosistema Security Alliance." }],
   },
   en: {
    kind: "identity + website",
    lead: "Brand system for a global crypto security alliance.",
    tags: ["Identity", "Website"],
    task: "Security Alliance drives security initiatives for the crypto ecosystem—SEAL 911, Safe Harbor, Wargames and SEAL Intel. They had a logo and visual base, but the system couldn't keep up with how fast their projects were growing. The challenge was to turn that starting point into a coherent, flexible brand universe that could adapt to new initiatives, formats and audiences without losing identity.",
    idea: "Rather than redesigning from scratch, we acted as \"amplifiers\" of the existing brand. The idea was to build a modular visual language: an identity that felt solid and consistent, but elastic enough to hold very different products—from incident response services to legal programs and educational wargames. Every piece—presentations, social, illustrations or new logos—had to help Security Alliance explain what it does and why it matters for ecosystem security.",
    solution: "A clearer, more consistent brand ready to scale: a visual system that helps Security Alliance communicate its value, launch new initiatives and maintain a professional presence at every touchpoint.",
    result: "A brand that scales. Security Alliance now has a single visual system that holds across touchpoints and new initiatives—clearer communication, less friction, and a presence that matches their role in ecosystem security.",
    solutionItems: [{ title: "Extended brand system", text: "We organized the existing logo, palette and typography into a clear, scalable system for all their initiatives." }, { title: "Visuals for key services", text: "We created illustrations, presentations and social pieces that better explain their services and projects (such as SEAL 911, Safe Harbor or Wargames)." }, { title: "Architecture for new initiatives", text: "We defined criteria for new logos and applications, so every new project still feels part of the same Security Alliance ecosystem." }],
   },
  },
  'the-red-guild': {
   es: {
    kind: "branding + web",
    lead: "Marca y sitio web para un guild de seguridad en crypto.",
    tags: ["Branding", "Web"],
    task: "Rediseñar la identidad de The Red Guild —logo, sistema visual y sitio web— para reflejar su rol como colectivo de seguridad y educación en el ecosistema cripto. La marca debía diferenciarse de otras organizaciones: credibilidad técnica, pero más cercana y lúdica.",
    idea: "Convertir aprender seguridad en un \"dojo\" y \"guild\" de juego serio: un universo visual propio donde entrenar, fallar y mejorar se siente como avanzar de nivel. La identidad debía unir todas sus iniciativas (Phishing Dojo, Damn Vulnerable DeFi, Security Frameworks, research, educación) bajo una narrativa de entrenamiento continuo.",
    solution: "Creamos un sistema visual único en la industria: logo contundente, paleta vibrante y elementos gráficos que refuerzan el imaginario de guild, misiones y desafíos. La nueva web se diseñó como un hub gamificado—cada iniciativa como \"nivel\" o \"misión\" con interacciones sutiles y momentos de descubrimiento.",
    result: "Una marca que destaca. The Red Guild se ve y se siente claramente distinta en el ecosistema de seguridad y educación en cripto—rigor técnico intacto, pero acogedora. La experiencia web refleja su manera de trabajar: práctica, comunitaria y orientada a desafíos, para que nuevas personas entiendan pronto qué hacen y quieran participar.",
   },
   en: {
    kind: "branding + web",
    lead: "Brand and website for a crypto security guild.",
    tags: ["Branding", "Web"],
    task: "Redesign The Red Guild's identity —logo, visual system and website— to reflect its role as a security and education collective in the crypto ecosystem. The brand needed to stand apart from other security organizations: technically credible, but more approachable and playful.",
    idea: "Turn learning security into a serious-play \"dojo\" and \"guild\": a distinct visual universe where training, failing and improving feels like leveling up. The identity had to unify all initiatives (Phishing Dojo, Damn Vulnerable DeFi, Security Frameworks, research, education) under one narrative of continuous training.",
    solution: "We created a visual system unique within the industry: a bold logo, vibrant palette and graphic elements that reinforce the guild, missions and challenges narrative. The new website was designed as a gamified hub—each initiative presented as a \"level\" or \"mission\" with subtle interactions and moments of discovery.",
    result: "A brand that stands out. The Red Guild now feels clearly distinct within the crypto security and education space—technical rigor intact, but welcoming. The web experience mirrors how they work: practical, community-driven and challenge-oriented, so new people quickly understand what they do and want to participate.",
   },
  },
  'orbita': {
   es: {
    kind: "identidad + web + contenidos",
    lead: "Identidad de marca para una agencia de PR y growth marketing en Web3.",
    tags: ["Identidad", "Web", "Contenidos"],
    task: "Rediseñar la identidad de Órbita Comms, una agencia de PR y growth marketing fundada por dos profesionales con años de carrera que se unieron para acompañar proyectos Web3. El objetivo era construir una marca sólida y coherente que pudiera extenderse a web, materiales comerciales y presencia en redes sociales.",
    idea: "Tomar la metáfora de \"entrar en órbita\" como eje de la marca: una agencia que ayuda a que los proyectos Web3 despeguen y ganen visibilidad sostenida. La identidad debía equilibrar la calidez y cercanía de sus fundadoras con un posicionamiento nítido como equipo especializado en industria Web3 y frontier tech.",
    solution: "Diseñamos una identidad visual completa —logo, paleta, tipografías y sistema gráfico— pensada para escalar a todos sus puntos de contacto. Aplicamos la marca a sitio web, presentaciones comerciales, piezas de ventas y contenidos para social media, creando un universo visual unificado que refuerza su mensaje de PR + growth marketing para proyectos Web3.",
    result: "Una marca lista para escalar. Órbita Comms cuenta hoy con una identidad coherente en todos los touchpoints—desde el sitio web hasta las presentaciones y redes. Pueden presentarse con claridad y confianza, facilitando la atracción de proyectos Web3 y la comunicación de su valor desde el primer contacto.",
   },
   en: {
    kind: "identity + web + content",
    lead: "Brand identity for a Web3 PR and growth marketing agency.",
    tags: ["Identity", "Web", "Content"],
    task: "Redesign the identity of Órbita Comms, a PR and growth marketing agency founded by two professionals with years of experience who joined forces to support Web3 projects. The goal was to build a solid, coherent brand that could extend to web, sales materials, and social presence.",
    idea: "Use the metaphor of \"reaching orbit\" as the brand's core: an agency that helps Web3 projects take off and gain sustained visibility. The identity had to balance the warmth and approachability of its founders with a clear positioning as a team specialized in the Web3 and frontier tech industry.",
    solution: "We designed a complete visual identity —logo, palette, typefaces, and graphic system— built to scale across all touchpoints. We applied the brand to website, sales presentations, sales collateral, and social content, creating a unified visual universe that reinforces their PR + growth marketing message for Web3 projects.",
    result: "A brand ready to scale. Órbita Comms now has a coherent identity across all touchpoints—from the website to pitches and social. They can present themselves with clarity and confidence, making it easier to attract Web3 projects and communicate their value from first contact.",
   },
  },
  'nude': {
   es: {
    kind: "rebranding + diseño web · skincare",
    lead: "Marca y sitio web para una marca de skincare natural.",
    tags: ["Identidad de marca", "Tipografía", "Sistema visual", "Experiencia digital", "Dirección de fotografía", "Packaging", "Redes"],
    task: "Rediseñar la identidad y presencia web de Nude, una marca de skincare natural. Necesitaban un sistema visual que reflejara sus valores (ingredientes honestos, fórmulas mínimas, sin aditivos innecesarios) y que destacara en un mercado saturado.",
    idea: "Tomar “nude” como más que un nombre: esencial, sin nada que ocultar. La identidad debía sentirse como el producto: simple, transparente, segura. Tipografía limpia, paleta contenida y mucho espacio en blanco, evitando los clichés de las marcas orgánicas.",
    solution: "Diseñamos una identidad completa (logo, tipografía, sistema de color y lenguaje gráfico) y la aplicamos al sitio web, la dirección de fotografía de producto, el packaging y el contenido para redes. Un universo visual unificado que se siente premium y accesible.",
    result: "Una marca fiel al producto. La experiencia web guía a los visitantes con claridad, y el sistema escala a nuevos productos y canales sin perder nitidez.",
   },
   en: {
    kind: "rebrand + web design · skincare",
    lead: "Brand and website for a natural skincare brand.",
    tags: ["Brand identity", "Typography", "Visual system", "Digital experience", "Photography direction", "Packaging", "Social media"],
    task: "Redesign the identity and web presence of Nude, a natural skincare brand. They needed a visual system that reflected their values—honest ingredients, minimal formulas, no unnecessary additives—while standing out in a crowded market. The goal was a brand that felt clean, trustworthy and distinctly ownable.",
    idea: "Embrace \"nude\" as more than a name: bare, essential, nothing to hide. The identity should feel like the product itself—simple, transparent, confident. Clean typography, a restrained palette and generous whitespace would communicate clarity and care, avoiding the clichés of organic brands while staying approachable.",
    solution: "We designed a complete brand identity —logo, typography, color system and graphic language— built around simplicity and trust. We applied it to the website, product photography direction, packaging guidelines and social content, creating a unified visual universe that feels both premium and accessible.",
    result: "A brand that feels true to the product. Nude now has a coherent identity that communicates natural skincare without the usual tropes—clean, confident and ready to grow. The web experience guides visitors clearly, and the system scales to new products and channels without losing clarity.",
   },
  },
  'calmo': {
   es: {
    kind: "branding + web",
    lead: "Identidad y sitio web para una marca enfocada en bienestar, calma y experiencias conscientes.",
    tags: ["Branding", "Web"],
    task: "Crear la identidad visual y presencia digital de Calmo, una marca orientada al bienestar y las experiencias conscientes. El objetivo era construir una imagen clara, coherente y emocional que transmitiera calma desde el primer contacto.",
    idea: "Trabajar la marca desde la sensación, no desde la estética. Calmo debía sentirse simple, liviana y cercana, evitando ruido visual y priorizando espacios, ritmo y claridad. La identidad debía acompañar la experiencia, no competir con ella.",
    solution: "Diseñamos una identidad visual minimalista, con una paleta suave y un sistema tipográfico limpio que refuerza la sensación de calma. Desarrollamos un sitio web claro y directo, donde el contenido respira y la navegación acompaña el ritmo de la marca.",
    result: "El resultado es una marca coherente y reconocible, con una presencia digital alineada a su propuesta: simple, clara y enfocada en la experiencia. Calmo logra comunicar su valor sin fricción, generando confianza desde el primer contacto.",
   },
   en: {
    kind: "branding + web",
    lead: "Brand identity and website for a wellbeing-focused brand built around calm, clarity and intentional experiences.",
    tags: ["Branding", "Web"],
    task: "Create the visual identity and digital presence for Calmo, a brand focused on wellbeing and intentional experiences. The goal was to build a clear, consistent and emotionally driven brand from the ground up.",
    idea: "Design from feeling, not decoration. Calmo needed to feel light, simple and human, avoiding visual noise and focusing on rhythm, spacing and clarity.",
    solution: "We created a minimal visual identity with a soft color palette and a clean typographic system. The website was designed to feel calm and intuitive, with a clear structure and content that breathes.",
    result: "A clear and consistent brand that communicates its value without friction. Calmo now has a digital presence that reflects its purpose and builds trust from the first interaction.",
   },
  },
  'ethperience': {
   es: {
    kind: "diseño web",
    lead: "Una plataforma digital para conectar personas, ideas y experiencias dentro del ecosistema tech.",
    tags: ["Diseño web"],
    task: "Diseñar y desarrollar el sitio web de ETHperience, una plataforma orientada a eventos y experiencias dentro del ecosistema tecnológico. El objetivo era construir una presencia digital clara, dinámica y fácil de explorar.",
    idea: "Pensar la web como una extensión de la experiencia: dinámica, accesible y enfocada en la comunidad. La navegación debía permitir descubrir eventos, entender la propuesta y generar interés en participar.",
    solution: "Desarrollamos un sitio web moderno con una estructura clara y una navegación intuitiva. Priorizamos la organización del contenido y la legibilidad, acompañando el ritmo de la plataforma y facilitando el acceso a la información clave.",
    result: "ETHperience cuenta ahora con una presencia digital clara y funcional, que facilita la comunicación de sus eventos y mejora la experiencia de quienes interactúan con la plataforma.",
   },
   en: {
    kind: "web design",
    lead: "A digital platform connecting people, ideas and experiences within the tech ecosystem.",
    tags: ["Web Design"],
    task: "Design and develop the website for ETHperience, a platform focused on events and experiences within the tech ecosystem. The goal was to create a clear, dynamic and easy-to-navigate digital presence.",
    idea: "Approach the website as an extension of the experience: dynamic, accessible and community-driven. The structure needed to make it easy to explore events and understand the value of the platform.",
    solution: "We built a modern website with a clear structure and intuitive navigation. Content organization and readability were key to help users quickly find relevant information.",
    result: "ETHperience now has a clear and functional digital presence that improves how events are communicated and makes it easier for users to engage with the platform.",
   },
  },
  'deltarowling': {
   es: {
    kind: "branding + web",
    lead: "Identidad visual y presencia digital para DeltaRowing, proyecto vinculado al deporte y experiencias en el agua.",
    tags: ["Branding", "Web"],
    task: "Diseñar la identidad visual y presencia digital de DeltaRowing, un proyecto enfocado en experiencias de remo en entornos naturales. El objetivo era construir una marca clara y atractiva que transmitiera la energía del deporte y la conexión con el entorno.",
    idea: "Trabajar la marca desde la experiencia física y el paisaje. DeltaRowing debía sentirse activo, natural y directo, combinando la intensidad del remo con la calma del entorno. La identidad debía reflejar movimiento sin perder claridad.",
    solution: "Desarrollamos una identidad visual sólida y flexible, acompañada de un sitio web claro y funcional. La estructura prioriza la experiencia del usuario, facilitando la exploración de actividades, información práctica y contacto.",
    result: "DeltaRowing cuenta ahora con una marca clara y una presencia digital alineada a su propuesta. El sitio facilita la comunicación de la experiencia y permite a nuevos usuarios entender rápidamente qué ofrece y cómo participar.",
   },
   en: {
    kind: "branding + web",
    lead: "Brand identity and digital presence for DeltaRowing, a project connected to sport and water experiences.",
    tags: ["Branding", "Web"],
    task: "Design the visual identity and digital presence for DeltaRowing, a project focused on rowing experiences in natural environments. The goal was to create a clear and engaging brand that reflects both the sport and the landscape.",
    idea: "Build the brand around movement and environment. DeltaRowing needed to feel active, natural and direct, balancing physical intensity with the calm of the surroundings.",
    solution: "We developed a strong and flexible visual identity along with a clear and functional website. The structure prioritizes usability, making it easy to explore activities, access information and get in touch.",
    result: "DeltaRowing now has a clear brand and a digital presence aligned with its offering. The website helps communicate the experience effectively and makes it easy for new users to understand and engage.",
   },
  },
  'fede-garcia': {
   es: {
    kind: "sitio personal",
    lead: "Sitio web profesional para Fede García, entrenador de vela de alto rendimiento: clínicas de 29er y equipos nacionales.",
    tags: ["Sitio personal"],
    task: "Crear un sitio web que refleje la trayectoria profesional de Fede García como entrenador de vela, organizando su experiencia, logros y perfil de forma clara y accesible.",
    idea: "Priorizar claridad y credibilidad. El sitio debía funcionar como una herramienta profesional, destacando experiencia, roles y recorrido sin distracciones ni elementos innecesarios.",
    solution: "Se desarrolló un sitio web limpio y estructurado, con foco en la legibilidad y la organización del contenido. La navegación permite recorrer fácilmente su trayectoria y entender su perfil en pocos minutos.",
    result: "Fede García cuenta ahora con una presencia digital profesional que le permite presentar su perfil de forma clara, ordenada y confiable ante equipos, clubes y organizaciones.",
   },
   en: {
    kind: "personal website",
    lead: "Professional website for Fede García, a high-performance sailing coach: 29er clinics and national teams.",
    tags: ["Personal Website"],
    task: "Create a website that reflects Fede García’s professional trajectory as a sailing coach, organizing his experience, achievements and profile in a clear and accessible way.",
    idea: "Focus on clarity and credibility. The website needed to act as a professional tool, highlighting experience and career path without unnecessary elements.",
    solution: "A clean and structured website was developed, with emphasis on readability and content organization. The navigation allows users to quickly understand his profile and experience.",
    result: "Fede García now has a professional digital presence that clearly communicates his profile to teams, clubs and organizations.",
   },
  },
  'mareboats': {
   es: {
    kind: "diseño web · turismo náutico en Hvar",
    lead: "Sitio web para MareBoats, empresa de tours privados en barco en Hvar.",
    tags: ["Identidad de marca", "Tipografía", "Sistema visual", "Experiencia digital"],
    task: "Diseñar la identidad visual y la presencia digital de MareBoats, una empresa de tours privados en barco en Hvar. El objetivo: comunicar una experiencia clara, atractiva y confiable para turistas internacionales.",
    idea: "Construir la marca desde el destino y la experiencia. MareBoats tenía que transmitir verano, libertad y exclusividad, con una estética limpia y accesible para un público global.",
    solution: "Desarrollamos una identidad visual fresca y un sitio web optimizado para conversión. La estructura prioriza la claridad de las experiencias, imágenes que impactan y un camino simple hacia la reserva.",
    result: "MareBoats cuenta ahora con una presencia digital alineada a su propuesta, facilitando la comunicación de sus tours y mejorando la experiencia de los usuarios interesados en reservar.",
   },
   en: {
    kind: "web design · boat tours in Hvar",
    lead: "Website for MareBoats, a private boat tour company in Hvar.",
    tags: ["Brand identity", "Typography", "Visual system", "Digital experience"],
    task: "Design the visual identity and digital presence for MareBoats, a private boat tour company in Hvar. The goal was to create a clear, attractive and trustworthy experience for international visitors.",
    idea: "Build the brand around destination and experience. MareBoats needed to feel like summer, freedom and exclusivity, while remaining clean and accessible for a global audience.",
    solution: "A fresh visual identity and a conversion-focused website were developed. The structure highlights experiences, strong imagery and a simple path to booking.",
    result: "MareBoats now has a digital presence aligned with its offering, improving how tours are communicated and making it easier for users to book.",
   },
  },
  'skyshot': {
   es: {
    kind: "media aérea",
    lead: "Proyecto de producción audiovisual aérea con drone para turismo, naturaleza y marcas.",
    tags: ["Media aérea"],
    task: "Desarrollar un sistema de producción audiovisual enfocado en deportes acuáticos, capaz de generar contenido de alta calidad para atletas, escuelas y marcas, optimizando tiempos de entrega y consistencia visual.",
    idea: "Pensar el contenido como producto, no solo como servicio. SkyShot se construye como un sistema que permite capturar, editar y entregar material de forma rápida, manteniendo calidad y coherencia visual.",
    solution: "Se diseñó un flujo de trabajo completo que integra captura con drone, edición optimizada y entrega en formatos listos para redes. El sistema permite producir contenido de forma eficiente y escalable en entornos dinámicos como el agua.",
    result: "SkyShot Lab valida un modelo de producción ágil y adaptable, permitiendo generar contenido atractivo para redes y clientes en tiempos reducidos, manteniendo calidad visual y consistencia.",
   },
   en: {
    kind: "aerial media",
    lead: "Aerial drone media project focused on tourism, nature and brand storytelling.",
    tags: ["Aerial Media"],
    task: "Develop a production system focused on water sports, capable of delivering high-quality content for athletes, schools and brands, while optimizing workflow and consistency.",
    idea: "Treat content as a product, not just a service. SkyShot is built as a system that captures, edits and delivers content efficiently without compromising quality.",
    solution: "A complete workflow was designed, integrating drone capture, optimized editing and delivery in social-ready formats. The system enables efficient and scalable content production in dynamic environments.",
    result: "SkyShot Lab validates a fast and adaptable production model, delivering high-quality content in short timeframes while maintaining visual consistency.",
   },
  },
  'pancito': {
   es: {
    kind: "branding",
    lead: "Identidad visual y presencia digital para Pancito, proyecto gastronómico artesanal.",
    tags: ["Branding"],
    task: "Desarrollar la identidad y presencia digital de El Pancito, un proyecto gastronómico enfocado en productos caseros. El objetivo era transmitir cercanía, simpleza y autenticidad.",
    idea: "Construir una marca cálida y accesible, evitando lo sofisticado. El Pancito debía sentirse cercano, real y cotidiano, reflejando el proceso artesanal y el vínculo directo con el producto.",
    solution: "Se desarrolló una identidad visual simple y coherente, acompañada de una presencia digital clara. El enfoque estuvo en resaltar el producto y facilitar la comunicación directa con los clientes.",
    result: "El Pancito cuenta ahora con una identidad clara y una presencia digital alineada a su esencia, permitiendo comunicar su propuesta de forma simple y generar conexión con sus clientes.",
   },
   en: {
    kind: "branding",
    lead: "Brand identity and digital presence for Pancito, an artisanal food project.",
    tags: ["Branding"],
    task: "Develop the identity and digital presence for El Pancito, a homemade food project. The goal was to communicate warmth, simplicity and authenticity.",
    idea: "Build a warm and approachable brand, avoiding anything overly polished. El Pancito needed to feel real, everyday and connected to the product itself.",
    solution: "A simple and consistent visual identity was created, along with a clear digital presence. The focus was on highlighting the product and enabling direct communication with customers.",
    result: "El Pancito now has a clear identity and a digital presence aligned with its essence, helping communicate its offering and connect with customers in a natural way.",
   },
  },
};

export function caseText(slug: string, locale: Locale): CaseText | undefined {
  return CASE_TEXT[slug]?.[locale];
}
