/**
 * All copy lives here. This is a sales demo for POZIOM (Wojciech Raniś,
 * Gorzów Wielkopolski): the film and photos are illustrative, and every
 * entry marked "PRZYKŁAD" still has to be confirmed with the client.
 */

export const brand = {
  name: 'POZIOM',
  owner: 'Wojciech Raniś',
  collection: 'Remont łazienki od A do Z',
  tagline: 'Wykończenia, które trzymają poziom',
};

export const contact = {
  phone: '533 942 237',
  phoneHref: 'tel:+48533942237',
  email: 'wojran@interia.pl',
  street: 'ul. Zieleniecka 26',
  city: '66-400 Gorzów Wielkopolski',
  instagram: 'https://www.instagram.com/poziom_wojciechranis/',
};

export type NavItem = {label: string; href?: string; quote?: boolean};

export const nav: NavItem[] = [
  {label: 'Usługi', href: '#film'},
  {label: 'Realizacja', href: '#realizacja'},
  {label: 'Cennik', href: '#cennik'},
  {label: 'Wycena', quote: true},
];

export const hero = {
  headline: [
    {t: 'Wykończenia,'},
    {t: 'które trzymają'},
    {t: 'poziom.', accent: true},
  ],
  line: 'Łazienki pod klucz, wnętrza i budowa domów w Gorzowie i okolicach. Od skucia starych płytek po ostatni silikon.',
  teaser: 'Bezpłatna wycena w 24 h',
};

export type Stage = {
  id: string;
  index: string;
  eyebrow: string;
  name: [string, string];
  subtitle: string;
  description: string;
  image: string;
  specs: [label: string, value: string][];
};

export const media = (f: string) => `${import.meta.env.BASE_URL}media/${f}`;

export const stages: Stage[] = [
  {
    id: 'instalacje',
    index: '01',
    eyebrow: 'Etap 1',
    name: ['Skuwanie', 'i instalacje'],
    subtitle: 'Hydraulika, elektryka, wyrównanie podłoża',
    description:
      'Skuwamy starą zabudowę do surowej ściany, przerabiamy hydraulikę i elektrykę, podnosimy i wyrównujemy podłoże. Dopiero na takiej bazie płytki leżą równo latami.',
    image: media('etap-instalacje.webp'),
    specs: [
      ['Punkt wod-kan', 'od 850 zł'],
      ['Posadzka', 'od 120 zł/m²'],
      ['Czas', 'ok. 1 tydzień'],
    ],
  },
  {
    id: 'plytki',
    index: '02',
    eyebrow: 'Etap 2',
    name: ['Płytki', 'wielkoformatowe'],
    subtitle: 'Gres 120 × 60 cm, glazura, mozaika',
    description:
      'Duży format nie wybacza błędów. Każdą płytkę poziomujemy systemem klinów, a fugi trzymają jedną linię przez całą ścianę.',
    image: media('etap-plytki.webp'),
    specs: [
      ['Glazura', 'od 105 zł/m²'],
      ['Gres 120 × 60', 'od 160 zł/m²'],
      ['Mozaika', 'od 230 zł/m²'],
    ],
  },
  {
    id: 'montaz',
    index: '03',
    eyebrow: 'Etap 3',
    name: ['Montaż', 'i odbiór'],
    subtitle: 'Kabina, WC podwieszane, lustro LED',
    description:
      'Montujemy kabinę, stelaż i ceramikę, silikonujemy, sprzątamy i oddajemy łazienkę gotową do używania. Odbiór robimy razem z klientem, punkt po punkcie.',
    image: media('lazienka-loft.webp'),
    specs: [
      ['Kabina', 'od 500 zł'],
      ['WC ze stelażem', 'od 350 zł'],
      ['Cały remont', '3–6 tygodni'],
    ],
  },
];

export const stageCard = {
  cta: 'Bezpłatna wycena',
  note: 'Ceny orientacyjne robocizny',
  caption: (index: string) => `Etap ${index} · Gorzów`,
};

export const outro = {
  line1: 'Od skucia',
  line2: 'po ostatni silikon.',
};

export const project = {
  eyebrow: 'Realizacja',
  title: ['Łazienka loft', 'z zielonym kamieniem'],
  before: media('lazienka-przed.webp'),
  after: media('lazienka-loft.webp'),
  facts: [
    ['Zakres', 'Skucie, nowa hydraulika i elektryka, posadzka, płytki 120 × 60, biały montaż'],
    // PRZYKŁAD: miejsce do potwierdzenia z klientem.
    ['Miejsce', 'Gorzów, Górczyn'],
    // PRZYKŁAD: czas realizacji do potwierdzenia z klientem.
    ['Czas', '4 tygodnie'],
  ] as [string, string][],
  strip: [
    {image: media('etap-instalacje.webp'), label: 'Etap 1', alt: 'Nowe instalacje wodne i stelaż WC na surowej ścianie'},
    {image: media('etap-plytki.webp'), label: 'Etap 2', alt: 'Zielone płytki 120 × 60 cm z klinami poziomującymi'},
    {image: media('lazienka-loft.webp'), label: 'Etap 3', alt: 'Gotowa łazienka z lustrem LED, szafką i kabiną walk-in'},
  ],
  instagram: {
    title: 'Więcej realizacji na filmach',
    // PRZYKŁAD: zdanie do potwierdzenia z klientem.
    body: 'Krótkie filmy z budów, etap po etapie: od skucia do odbioru.',
    cta: 'Zobacz na Instagramie',
  },
};

export const services = {
  eyebrow: 'Pozostałe usługi',
  items: [
    {
      title: ['Wykończenia', 'wnętrz'],
      // PRZYKŁAD: opis do potwierdzenia z klientem.
      body: 'Mieszkania i domy pod klucz, od surowych ścian po ostatnią listwę.',
      list: ['Zabudowy G-K', 'Gładzie natryskowe', 'Malowanie', 'Podłogi'],
    },
    {
      title: ['Budowa domów', 'i elewacje'],
      // PRZYKŁAD: opis do potwierdzenia z klientem.
      body: 'Prace budowlane i elewacje. Zakres ustalamy indywidualnie po oględzinach.',
      list: [],
    },
  ],
};

export const howWeWork = {
  eyebrow: 'Jak pracujemy',
  title: ['Pięć kroków,', 'jeden poziom'],
  // PRZYKŁAD: opisy kroków do potwierdzenia z klientem (tytuły są od klienta).
  steps: [
    ['Oględziny i wycena', 'Przyjeżdżamy, mierzymy i sprawdzamy instalacje. Wycenę dostajesz na piśmie.'],
    ['Plan prac i termin', 'Ustalamy zakres, materiały i datę startu. Termin trzymamy.'],
    ['Skuwanie, hydraulika i elektryka', 'Schodzimy do surowej ściany i układamy instalacje od nowa.'],
    ['Płytki i wykończenie', 'Płytki na klinach, fugi w jednej linii, silikon na końcu.'],
    ['Odbiór i sprzątanie', 'Sprawdzamy wszystko razem z Tobą i zostawiamy czystą łazienkę.'],
  ] as [string, string][],
};

export const pricing = {
  eyebrow: 'Cennik',
  title: ['Ceny', 'robocizny'],
  rows: [
    ['Układanie glazury', 'od 105 zł/m²'],
    ['Układanie gresu i płytek wielkoformatowych', 'od 160 zł/m²'],
    ['Mozaika', 'od 230 zł/m²'],
    ['Malowanie ścian i sufitów', 'od 22 zł/m²'],
    ['Punkt wodno-kanalizacyjny z materiałem', 'od 850 zł'],
    ['Montaż kabiny prysznicowej', 'od 500 zł'],
    ['Montaż WC podwieszanego ze stelażem', 'od 350 zł'],
    ['Wykonanie posadzki', 'od 120 zł/m²'],
  ] as [string, string][],
  note: 'Ceny orientacyjne robocizny. Dokładna wycena po oględzinach.',
};

// PRZYKŁAD: opinie przykładowe, do zastąpienia prawdziwymi opiniami klientów.
export const reviews = {
  eyebrow: 'Opinie',
  items: [
    {quote: 'Łazienka zrobiona w terminie, ekipa posprzątała po sobie. Polecam.', name: 'Marta', place: 'Górczyn'},
    {quote: 'Płytki 120 × 60 leżą idealnie równo, fugi jak spod linijki.', name: 'Tomasz', place: 'Zawarcie'},
    {quote: 'Szybka wycena, jasne ceny i stały kontakt przez cały remont.', name: 'Anna', place: 'Piaski'},
  ],
};

export const cta = {
  title: ['Bezpłatna wycena', 'w 24 godziny'],
  button: 'Wyślij zdjęcia łazienki',
};

export const quote = {
  title: ['Bezpłatna', 'wycena'],
  kinds: ['Łazienka', 'Wykończenie wnętrza', 'Budowa/elewacja', 'Inne'],
  terms: ['Jak najszybciej', 'W ciągu miesiąca', 'W ciągu 3 miesięcy', 'Jeszcze nie wiem'],
  thanks: 'Dziękujemy. Oddzwonimy w ciągu 24 godzin.',
  demo: 'Wersja demonstracyjna: formularz niczego nie wysyła.',
};

export const footer = {
  callback: ['Umów', 'oględziny'],
  columns: [
    [
      'Usługi',
      [
        ['Łazienki pod klucz', '#film'],
        ['Wykończenia wnętrz', '#uslugi'],
        ['Budowa i elewacje', '#uslugi'],
      ],
    ],
    [
      'Firma',
      [
        ['Realizacja', '#realizacja'],
        ['Cennik', '#cennik'],
        ['Jak pracujemy', '#proces'],
      ],
    ],
  ] as [string, [string, string][]][],
  demo: 'Projekt demonstracyjny: Hubert Skonieczny. Film i zdjęcia mają charakter poglądowy.',
};
