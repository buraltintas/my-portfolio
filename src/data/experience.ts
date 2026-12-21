export interface Experience {
  company: string;
  role: { en: string; tr: string };
  period: { en: string; tr: string };
  /** A short line under the role, e.g. a promotion or the work setup. */
  note?: { en: string; tr: string };
  description: { en: string; tr: string };
  tech: string[];
  /** My own products, listed under their own heading after the jobs. */
  own?: boolean;
}

export const experiences: Experience[] = [
  {
    company: 'Protel & Simpra',
    role: {
      en: 'Frontend Developer',
      tr: 'Frontend Developer',
    },
    period: {
      en: 'Jun 2022 – Present',
      tr: 'Haz 2022 – Günümüz',
    },
    note: {
      en: 'Junior Frontend Developer from Jun 2022, promoted to Frontend Developer in Jan 2025 · Remote',
      tr: "Haz 2022'de Junior Frontend Developer olarak başladım, Oca 2025'te Frontend Developer pozisyonuna terfi ettim · Uzaktan",
    },
    description: {
      en: 'I build and maintain production web and mobile apps for hotel and restaurant SaaS products. Today I work mainly on Protel One and Portal Cloud; earlier I delivered PMS, Loyalty, Simphony Ordering Hub and Simphony Manager App. I built v2 of the shared UiKit and Widget libraries (Lit, Web Components), which 6-7 products use. I also moved legacy projects from Express to Fastify, from older React versions to current React and from Redux-Saga to TanStack Query. On CheckandPlace, a restaurant reservation platform used in 160+ countries, I built the chat-based AI assistant that makes online booking faster and easier. I write Node.js BFF services and review code, and I have onboarded 3 new developers. The teams work in Agile/Scrum with trunk-based development and domain-driven design.',
      tr: "Otel ve restoran SaaS ürünleri için production'da çalışan web ve mobil uygulamalar geliştiriyor, bakımını yapıyorum. Bugün başta Protel One ve Portal Cloud'da çalışıyorum; daha önce PMS, Loyalty, Simphony Ordering Hub ve Simphony Manager App projelerini teslim ettim. 6-7 ürünün kullandığı ortak UiKit ve Widget kütüphanelerinin (Lit, Web Components) v2'sini geliştirdim. Eski projeleri de Express'ten Fastify'a, eski React sürümlerinden güncel React'e ve Redux-Saga'dan TanStack Query'ye taşıdım. 160'tan fazla ülkede kullanılan restoran rezervasyon platformu CheckandPlace'te online rezervasyonu hızlandıran ve kolaylaştıran sohbet tabanlı yapay zekâ asistanını geliştirdim. Node.js BFF servisleri yazıyor, kod incelemesi yapıyorum ve 3 yeni geliştiricinin ekibe alışmasına yardım ettim. Ekiplerde Agile/Scrum, trunk-based development ve domain-driven design ile çalışıyoruz.",
    },
    tech: [
      'React',
      'React Native',
      'TypeScript',
      'JavaScript',
      'Node.js',
      'Fastify',
      'Redux',
      'Redux-Saga',
      'TanStack Query',
      'BFF Layer',
      'Domain Driven Design',
      'Jest',
      'React Testing Library',
      'Lit',
      'Web Components',
    ],
  },
  {
    company: 'Sarıtay Bilişim',
    role: {
      en: 'Scrum Master / Project Manager (Intern)',
      tr: 'Scrum Master / Proje Yöneticisi (Stajyer)',
    },
    period: {
      en: 'Mar 2022 – Apr 2022',
      tr: 'Mar 2022 – Nis 2022',
    },
    description: {
      en: 'A short internship coordinating product, design and development work. I helped with sprint planning, kept the backlog up to date and passed information between teams so everyone worked to the same priorities.',
      tr: "Ürün, tasarım ve geliştirme işlerinin koordinasyonu üzerine kısa bir staj. Sprint planlamaya yardım ettim, backlog'u güncel tuttum ve ekipler arasında bilgi taşıyarak herkesin aynı önceliklerle çalışmasına yardımcı oldum.",
    },
    tech: [
      'Agile / Scrum',
      'Jira',
      'Backlog Management',
      'Stakeholder Communication',
      'Project Coordination',
    ],
  },
  {
    company: 'Türkiye İş Bankası',
    role: {
      en: 'Customer Service Officer',
      tr: 'Müşteri Hizmetleri Yetkilisi',
    },
    period: {
      en: 'Jan 2011 – Aug 2021',
      tr: 'Oca 2011 – Ağu 2021',
    },
    description: {
      en: "More than ten years at the bank taught me how a business and its processes work. For several years I ranked in the top three in regional sales, and I disbursed hundreds of mortgages, working with buyers, sellers and estate agents. I submitted 184 formal proposals to improve the bank's internal screens and its web and mobile interfaces; about 60% of them were put into practice, and I received an award for them. The bank's software team is what pulled me fully into software. Until then it had been a hobby.",
      tr: "Bankadaki on yılı aşkın süre bana bir işin ve süreçlerinin nasıl yürüdüğünü öğretti. Birkaç yıl bölgede satışta ilk üçe girdim; alıcı, satıcı ve emlak ofisleriyle çalışarak yüzlerce konut kredisi kullandırdım. Bankanın iç ekranları ile web ve mobil arayüzlerini iyileştirmek için 184 resmi öneri sundum; bunların yaklaşık %60'ı hayata geçirildi ve ödül aldım. Beni tamamen yazılıma yönelten bankanın yazılım ekibi oldu. O güne kadar yazılım benim için bir hobiydi.",
    },
    tech: [
      'Retail Banking',
      'Mortgage Lending',
      'Sales',
      'Process Improvement',
      'Customer Operations',
      'Service Quality',
    ],
  },
  {
    company: 'Bankacı',
    own: true,
    role: {
      en: 'Founder & Full-Stack Developer',
      tr: 'Kurucu & Full-Stack Developer',
    },
    period: {
      en: 'Nov 2021 – Present',
      tr: 'Kas 2021 – Günümüz',
    },
    description: {
      en: 'I built Bankacı from scratch and run it end to end; I started it in November 2021 as a loan calculator on the web. It is an app for loans, credit cards, deposits and investments on iOS, Android and the web (bankaci.app), now in five countries: Türkiye, the UK, the US, Germany and the UAE. It has calculators, two AI assistants and a loan marketplace that connects borrowers with bankers. It has about 3,000 downloads, a 4.9 App Store rating and 22+ App Store releases since the February 2025 launch. I handle the product, design, the mobile app, the Go backend, the web surfaces and the Google Cloud infrastructure. It earns from Premium subscriptions and ads.',
      tr: "Bankacı'yı sıfırdan kurdum ve uçtan uca yürütüyorum; Kasım 2021'de webde bir kredi hesaplama aracı olarak başladım. Kredi, kredi kartı, mevduat ve yatırım için iOS, Android ve web'de (bankaci.app) yayında bir uygulama ve artık beş ülkede: Türkiye, Birleşik Krallık, ABD, Almanya ve BAE. Hesaplama araçları, iki yapay zekâ asistanı ve kredi arayanı bankacıyla buluşturan bir kredi pazaryeri var. Yaklaşık 3.000 indirmesi, App Store'da 4,9 puanı ve Şubat 2025'teki çıkışından bu yana 22'den fazla App Store sürümü var. Ürün, tasarım, mobil uygulama, Go backend, web tarafı ve Google Cloud altyapısı bende. Gelirini Premium abonelikler ve reklamlar sağlıyor.",
    },
    tech: [
      'React Native',
      'Expo',
      'TypeScript',
      'Go',
      'PostgreSQL',
      'Next.js',
      'Google Cloud Run',
      'Claude (Anthropic)',
      'Swift',
      'Kotlin',
      'RevenueCat',
      'SEO',
    ],
  },
  {
    company: 'Coffee Dictionary',
    own: true,
    role: {
      en: 'Co-founder & Technical Lead',
      tr: 'Kurucu Ortak & Teknik Lider',
    },
    // From the first commit of the API repository (Feb 1, 2026).
    period: {
      en: 'Feb 2026 – Present',
      tr: 'Şub 2026 – Günümüz',
    },
    description: {
      en: 'I co-founded Coffee Dictionary and run its whole technical side. It is a coffee glossary in English, German and Turkish on iOS, Android and the web (coffeedictionary.com), with more than 250 terms and a term of the day. Approved community editors propose new terms and improve the translations. I built the Go API, the React Native app, the Next.js website and the admin panel, and I handle deployment and publishing to the App Store and Google Play.',
      tr: "Coffee Dictionary'nin kurucu ortağıyım ve tüm teknik tarafını yürütüyorum. İngilizce, Almanca ve Türkçe bir kahve sözlüğü; iOS, Android ve web'de (coffeedictionary.com) yayında, 250'den fazla terim ve günün terimiyle. Onaylı topluluk editörleri yeni terim öneriyor ve çevirileri iyileştiriyor. Go API'yi, React Native uygulamasını, Next.js web sitesini ve yönetim panelini ben geliştirdim; yayına alma ile App Store ve Google Play süreçlerini de ben yürütüyorum.",
    },
    tech: [
      'React Native',
      'Expo',
      'TypeScript',
      'Go',
      'PostgreSQL',
      'Next.js',
      'TanStack Query',
      'Tailwind CSS',
      'Google Cloud Run',
    ],
  },
];
