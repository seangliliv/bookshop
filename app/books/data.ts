export type Crop = { left: string; top: string; width: string; height: string };

export type GalleryView = { id: string; label: string; src: string; crop: Crop; fit?: boolean };

export type RelatedBook = {
  id?: string;
  title: string;
  author: string;
  price: number;
  rating: number;
  reviews: number;
  tag: string;
  src: string;
  crop: Crop;
  fit?: boolean;
};

export type Theme = { label: string; text: string };

export type Review = { name: string; place: string; rating: number; text: string };

export type BookDetail = {
  id: string;
  title: string;
  author: string;
  department: string;
  price: number;
  was?: number;
  rating: number;
  reviews: number;
  sold: number;
  stock: number;
  crumb: string;
  editionLine: string;
  coverBadge: string;
  editionChip: string;
  ribbon: string;
  foreword?: string;
  isbn: string;
  publisher: string;
  edition: string;
  language: string;
  format: string;
  paper: string;
  lead: string[];
  body: string[];
  themesTitle: string;
  themes: Theme[];
  closing: string[];
  curator: string;
  readers: string[];
  authorBio: string[];
  reviewsList: Review[];
  gallery: GalleryView[];
  related: RelatedBook[];
  archiveLabel: string;
};

const WIDE: Crop = { left: "-87.63%", top: "0", width: "275.27%", height: "100%" };
const THUMB: Crop = { left: "-84.27%", top: "0", width: "268.53%", height: "100%" };
const TALL: Crop = { left: "0", top: "-9.67%", width: "100%", height: "119.35%" };
const NEAR: Crop = { left: "-0.24%", top: "0", width: "100.49%", height: "100%" };
const GATE: Crop = { left: "-5.96%", top: "0", width: "111.91%", height: "100%" };

type Shelf = {
  id: string;
  title: string;
  author: string;
  department: string;
  category: string;
  price: number;
  was?: number;
  rating: number;
  reviews: number;
  cover: string;
  crop: Crop;
};

const SHELF: Shelf[] = [
  {
    id: "a-history-of-cambodia",
    title: "A History of Cambodia",
    author: "David Chandler",
    department: "Southeast Asian History",
    category: "Khmer History",
    price: 16.5,
    was: 19,
    rating: 4.9,
    reviews: 128,
    cover: "/covers/history.png",
    crop: WIDE,
  },
  {
    id: "the-gate",
    title: "The Gate",
    author: "François Bizot",
    department: "Southeast Asian History",
    category: "Memoir & History",
    price: 12,
    rating: 4.8,
    reviews: 94,
    cover: "/covers/gate.png",
    crop: GATE,
  },
  {
    id: "building-a-second-brain",
    title: "Building a Second Brain",
    author: "Tiago Forte",
    department: "Business & Leadership",
    category: "Business & Self",
    price: 15,
    rating: 4.7,
    reviews: 210,
    cover: "/covers/brain.png",
    crop: NEAR,
  },
  {
    id: "thinking-fast-and-slow",
    title: "Thinking, Fast and Slow",
    author: "Daniel Kahneman",
    department: "Business & Leadership",
    category: "Psychology",
    price: 14.5,
    rating: 4.8,
    reviews: 340,
    cover: "/covers/thinking.png",
    crop: WIDE,
  },
  {
    id: "when-clouds-fell",
    title: "When Clouds Fell From",
    author: "Robert Carmichael",
    department: "Southeast Asian History",
    category: "Khmer History",
    price: 13.5,
    rating: 4.9,
    reviews: 72,
    cover: "/covers/clouds.png",
    crop: NEAR,
  },
  {
    id: "sapiens",
    title: "Sapiens: A Brief History",
    author: "Yuval Noah Harari",
    department: "Literature & Fiction",
    category: "Anthropology",
    price: 18,
    was: 22,
    rating: 4.9,
    reviews: 512,
    cover: "/covers/sapiens.png",
    crop: NEAR,
  },
  {
    id: "the-little-prince",
    title: "The Little Prince…",
    author: "Antoine de Saint-Exupéry",
    department: "Literature & Fiction",
    category: "Classic & Bilingual",
    price: 8.5,
    rating: 4.8,
    reviews: 88,
    cover: "/covers/prince.png",
    crop: TALL,
  },
  {
    id: "deep-work",
    title: "Deep Work",
    author: "Cal Newport",
    department: "Business & Leadership",
    category: "Career & Focus",
    price: 13,
    rating: 4.7,
    reviews: 154,
    cover: "/covers/deep.png",
    crop: TALL,
  },
];

const SAMPLE_GALLERY: GalleryView[] = [
  { id: "cover", label: "Cover", src: "/books/history-hero.jpg", crop: WIDE },
  { id: "spine", label: "Spine", src: "/books/history-spine.jpg", crop: WIDE },
  { id: "back", label: "Back", src: "/books/history-back.jpg", crop: TALL },
  { id: "spread", label: "Spread", src: "/books/history-spread.jpg", crop: WIDE },
];

const SAMPLE_THUMBS: Record<string, { src: string; crop: Crop }> = {
  cover: { src: "/books/history-cover.jpg", crop: THUMB },
  spine: { src: "/books/history-spine.jpg", crop: WIDE },
  back: { src: "/books/history-back.jpg", crop: TALL },
  spread: { src: "/books/history-spread.jpg", crop: THUMB },
};

export function thumbFor(book: BookDetail, view: GalleryView): { src: string; crop: Crop } {
  if (book.id === "a-history-of-cambodia") return SAMPLE_THUMBS[view.id] ?? { src: view.src, crop: view.crop };
  return { src: view.src, crop: view.crop };
}

type Copy = Pick<
  BookDetail,
  | "editionLine"
  | "coverBadge"
  | "editionChip"
  | "ribbon"
  | "foreword"
  | "isbn"
  | "publisher"
  | "edition"
  | "language"
  | "format"
  | "paper"
  | "lead"
  | "body"
  | "themesTitle"
  | "themes"
  | "closing"
  | "curator"
  | "readers"
  | "authorBio"
  | "reviewsList"
  | "archiveLabel"
  | "sold"
  | "stock"
>;

const COPY: Record<string, Copy> = {
  "a-history-of-cambodia": {
    editionLine: "Updated 4th Edition",
    coverBadge: "Scholarly Edition",
    editionChip: "4th Edition",
    ribbon: "Best Seller in Cambodian History",
    foreword: "Foreword by Penny Edwards",
    isbn: "978-0813343631",
    publisher: "Routledge (Westview)",
    edition: "4th Edition (2023)",
    language: "English (Scholarly)",
    format: "Paperback, 396 pages",
    paper: "Acid-Free 80gsm",
    sold: 1420,
    stock: 14,
    lead: [
      "In this revised fourth edition of his universally acclaimed standard history, Professor David Chandler draws on fresh archival discoveries, recent lidar archaeological mappings at Angkor, and expanded oral histories to present an incisive, compassionate narrative of the Cambodian people.",
    ],
    body: [
      "From the earliest prehistoric settlements along the Tonle Sap lake basin and the flourishing era of the Angkorian civilization to the centuries of decline, Siamese and Vietnamese hegemony, French colonial intervention, the trauma of the Democratic Kampuchea (Khmer Rouge) regime, and contemporary socio-political regeneration, Chandler tracks both the continuity and dramatic ruptures of Khmer society.",
    ],
    themesTitle: "Key Themes in the 4th Edition",
    themes: [
      {
        label: "Hydraulic Landscapes:",
        text: "In-depth re-evaluation of water management systems and decentralized agrarian resilience in pre-modern Angkor.",
      },
      {
        label: "Colonial Governance:",
        text: "Nuanced reassessment of King Norodom’s diplomatic negotiations and French administrative compromises.",
      },
      {
        label: "Post-1979 Rebuilding:",
        text: "Extensive analysis of cultural restitution, international tribunals, and Cambodia’s integration into ASEAN.",
      },
    ],
    closing: [
      "Written with rare elegance and crystalline clarity, this volume remains the indisputable starting point for students, travelers, diplomatic personnel, and lifelong scholars seeking to engage with the true historical soul of Cambodia.",
    ],
    curator:
      "Chandler avoids sensationalism, prioritizing local institutional shifts, religious transformations from Hinduism to Theravada Buddhism, and vernacular peasant memory. It is the single most balanced synthesis ever published.",
    readers: ["History Scholars", "Undergraduate Students", "Cultural Diplomats", "Angkor Travelers"],
    authorBio: [
      "David Chandler is a historian of Cambodia and a founding figure in Southeast Asian studies at Monash University. Across four editions, this book has remained the standard English-language history used in classrooms and diplomatic briefings.",
      "The fourth edition keeps the narrative line of the earlier volumes and folds in lidar survey work at Angkor, newer archives, and a foreword by Penny Edwards.",
    ],
    reviewsList: [
      {
        name: "Dara P.",
        place: "Phnom Penh",
        rating: 5,
        text: "The edition we assign to new researchers. Clear, careful, and still the book I hand to visitors who want one history.",
      },
      {
        name: "Sopheap M.",
        place: "Siem Reap",
        rating: 5,
        text: "The Angkor chapters finally catch up with the lidar maps. The binding and paper match what the shop promised.",
      },
      {
        name: "Helen R.",
        place: "BKK1",
        rating: 4,
        text: "Dense in the colonial sections, which is what I wanted. Arrived the same afternoon from the BKK1 hub.",
      },
    ],
    archiveLabel: "Explore Cambodian Historical Archive",
  },
  "the-gate": {
    editionLine: "English Paperback",
    coverBadge: "Classic Edition",
    editionChip: "Paperback",
    ribbon: "Classic Memoir",
    isbn: "978-0375727232",
    publisher: "Vintage",
    edition: "Reprint",
    language: "English",
    format: "Paperback, 288 pages",
    paper: "Acid-Free 80gsm",
    sold: 860,
    stock: 11,
    lead: [
      "François Bizot recounts his captivity and the years just before 1975, written by a scholar of Khmer Buddhism who was released from a Khmer Rouge prison camp.",
    ],
    body: [
      "The memoir moves between the forest camp, the monastery, and Phnom Penh. It is the companion readers pick up after Chandler when they want a single life set against the same history.",
    ],
    themesTitle: "Key Themes in this Edition",
    themes: [
      { label: "Captivity:", text: "The prison camp at M-13 and the question of who is allowed to leave." },
      { label: "Monastic training:", text: "Years spent studying Khmer Buddhism before the war closed that world." },
      { label: "The city in 1975:", text: "Phnom Penh in the weeks the regime emptied it." },
    ],
    closing: ["Shine Book shop stocks the English paperback as a direct publisher copy, checked for a complete text and a sound binding."],
    curator: "Read this after the survey history. Bizot is specific where a textbook has to stay wide, and the two books correct each other.",
    readers: ["Memoir Readers", "History Scholars", "Khmer Studies", "Travelers"],
    authorBio: [
      "François Bizot is a French scholar of Cambodian Buddhism. The Gate is his account of imprisonment and of the collapse of Phnom Penh.",
    ],
    reviewsList: [
      { name: "Vannak S.", place: "Phnom Penh", rating: 5, text: "Short, exact, and hard to put down. The copy was clean." },
      { name: "Claire D.", place: "Chamkar Mon", rating: 5, text: "I bought it with Chandler. They belong on the same shelf." },
    ],
    archiveLabel: "Explore Cambodian Historical Archive",
  },
  "building-a-second-brain": {
    editionLine: "Publisher Edition",
    coverBadge: "Productivity",
    editionChip: "Paperback",
    ribbon: "Featured in Business & Self",
    isbn: "978-1982167387",
    publisher: "Atria Books",
    edition: "First Edition",
    language: "English",
    format: "Paperback, 272 pages",
    paper: "Acid-Free 80gsm",
    sold: 640,
    stock: 9,
    lead: ["Tiago Forte lays out a practical system for saving, organizing, and retrieving what you read, so notes survive past the week you took them."],
    body: ["The method is built for people who already read seriously: researchers, founders, and students who do not want another empty notebook."],
    themesTitle: "Key Themes in this Edition",
    themes: [
      { label: "Capture:", text: "What to keep from a book, a meeting, or a class, and what to leave." },
      { label: "Organize:", text: "A small set of folders that stay usable after the first month." },
      { label: "Express:", text: "Turning stored notes into something you can hand to someone else." },
    ],
    closing: ["Stocked in Phnom Penh for readers who treat the catalog as a working library, not a pile of unfinished titles."],
    curator: "Useful beside Deep Work. One book is about attention, this one is about where the results of that attention go.",
    readers: ["Students", "Founders", "Researchers", "Note-takers"],
    authorBio: ["Tiago Forte writes and teaches about personal knowledge systems. This is the book-length version of that method."],
    reviewsList: [
      { name: "Pisey L.", place: "Toul Kork", rating: 5, text: "I rebuilt my reading notes in a weekend. Clear steps, no filler apps required." },
      { name: "Mark T.", place: "BKK1", rating: 4, text: "The organize section is the one I keep returning to." },
    ],
    archiveLabel: "Explore the Business Shelf",
  },
  "thinking-fast-and-slow": {
    editionLine: "Publisher Edition",
    coverBadge: "Bestseller",
    editionChip: "Paperback",
    ribbon: "Bestseller",
    isbn: "978-0374533557",
    publisher: "Farrar, Straus and Giroux",
    edition: "Reprint",
    language: "English",
    format: "Paperback, 499 pages",
    paper: "Acid-Free 80gsm",
    sold: 2100,
    stock: 7,
    lead: ["Daniel Kahneman explains the two speeds of judgment that shape decisions, from small purchases to the stories people tell about their own expertise."],
    body: ["The book is long because the examples do the teaching. It is the psychology title our business shelf is asked for most often."],
    themesTitle: "Key Themes in this Edition",
    themes: [
      { label: "Two systems:", text: "Fast intuition and slow effort, and when each one misleads." },
      { label: "Overconfidence:", text: "Why a confident explanation is not the same as a true one." },
      { label: "Choice:", text: "How framing changes what a reader thinks they prefer." },
    ],
    closing: ["A heavy paperback. We keep it in stock at the BKK1 hub for same-day Phnom Penh delivery."],
    curator: "Still the book to hand someone who wants the research, not a summary of the research.",
    readers: ["Managers", "Students", "Researchers", "Curious Readers"],
    authorBio: ["Daniel Kahneman was a psychologist and a Nobel laureate in economics. This is his account of the work on judgment and decision-making."],
    reviewsList: [
      { name: "Rithy K.", place: "Phnom Penh", rating: 5, text: "Took me a month and it was worth the month. The copy is the full text." },
      { name: "Anna G.", place: "Daun Penh", rating: 5, text: "Assigned it to my team. Everyone finished the first part." },
    ],
    archiveLabel: "Explore the Business Shelf",
  },
  "when-clouds-fell": {
    editionLine: "Publisher Edition",
    coverBadge: "History",
    editionChip: "Paperback",
    ribbon: "Khmer History",
    isbn: "Listed on the title page",
    publisher: "Asia Horizons",
    edition: "First Edition",
    language: "English",
    format: "Paperback",
    paper: "Acid-Free 80gsm",
    sold: 540,
    stock: 6,
    lead: ["Robert Carmichael follows Cambodian lives through the years when the sky, as his title says, seemed to fall, and through the search for a reckoning afterward."],
    body: ["Readers who already know the survey history come here for named people, courtrooms, and the long work of memory."],
    themesTitle: "Key Themes in this Edition",
    themes: [
      { label: "Testimony:", text: "Survivors and the record they were willing to give." },
      { label: "The tribunal:", text: "What a courtroom can and cannot settle." },
      { label: "Aftermath:", text: "Families living with a history that did not end in 1979." },
    ],
    closing: ["Shelved with Chandler and Bizot. The three titles are the history set we pack together most often."],
    curator: "Carmichael is a reporter, so the sentences stay close to what people said. That is the reason to own it beside the scholarly survey.",
    readers: ["History Readers", "Journalists", "Students", "Families"],
    authorBio: ["Robert Carmichael is a journalist who has reported from Cambodia. This book is his account of the tribunal years and the people who lived them."],
    reviewsList: [
      { name: "Sreyleak T.", place: "Phnom Penh", rating: 5, text: "I knew the headlines. This is the version with names and rooms." },
      { name: "Owen P.", place: "Siem Reap", rating: 5, text: "Bought with The Gate. Both arrived the same day." },
    ],
    archiveLabel: "Explore Cambodian Historical Archive",
  },
  sapiens: {
    editionLine: "Publisher Edition",
    coverBadge: "Sale Edition",
    editionChip: "Paperback",
    ribbon: "Anthropology Bestseller",
    isbn: "978-0062316097",
    publisher: "Harper",
    edition: "Reprint",
    language: "English",
    format: "Paperback, 464 pages",
    paper: "Acid-Free 80gsm",
    sold: 3200,
    stock: 18,
    lead: ["Yuval Noah Harari tells a wide history of Homo sapiens, from foraging bands to the institutions that now organize money, empire, and belief."],
    body: ["It is the big-picture book customers ask for when they want one volume before they choose a narrower history."],
    themesTitle: "Key Themes in this Edition",
    themes: [
      { label: "Shared stories:", text: "How fiction, money, and law let strangers cooperate." },
      { label: "Agriculture:", text: "What settlement cost as well as what it built." },
      { label: "The present:", text: "Why the last few centuries feel unlike the rest." },
    ],
    closing: ["The sale price is the current shelf price in Phnom Penh. The struck-through figure is the previous ticket."],
    curator: "A starting volume, not a last word. We keep the scholarly Cambodian histories one shelf over for readers who want the local record next.",
    readers: ["General Readers", "Students", "Gift Buyers", "History Curious"],
    authorBio: ["Yuval Noah Harari teaches history. Sapiens is his brief history of humankind, written for a general reader."],
    reviewsList: [
      { name: "Makara E.", place: "Sen Sok", rating: 5, text: "The gift I send to cousins abroad. This copy was new and complete." },
      { name: "Julia N.", place: "BKK1", rating: 4, text: "Sweeping on purpose. I followed it with Chandler." },
    ],
    archiveLabel: "Explore Literature & Fiction",
  },
  "the-little-prince": {
    editionLine: "Bilingual KH/EN",
    coverBadge: "Bilingual KH/EN",
    editionChip: "Bilingual",
    ribbon: "Classic & Bilingual",
    isbn: "978-0156012195",
    publisher: "Harvest",
    edition: "Bilingual shelf copy",
    language: "Khmer & English",
    format: "Paperback, 96 pages",
    paper: "Acid-Free 80gsm",
    sold: 980,
    stock: 22,
    lead: ["Antoine de Saint-Exupéry’s short classic, stocked here as the bilingual Khmer and English copy families ask for."],
    body: ["A small book with a full text. We keep it with the literature shelf and with the language-learning titles."],
    themesTitle: "Key Themes in this Edition",
    themes: [
      { label: "The journey:", text: "A pilot, a child, and a handful of planets." },
      { label: "Care:", text: "What it means to be responsible for something small." },
      { label: "Two languages:", text: "Khmer and English on the same shelf copy, for reading aloud." },
    ],
    closing: ["Light enough for a same-day parcel anywhere in Phnom Penh."],
    curator: "The bilingual copy is the one to buy if the book will be shared across a household.",
    readers: ["Families", "Language Learners", "Gift Buyers", "Students"],
    authorBio: ["Antoine de Saint-Exupéry wrote and illustrated The Little Prince. This shelf copy is the bilingual edition."],
    reviewsList: [
      { name: "Chenda V.", place: "Phnom Penh", rating: 5, text: "Read it with my daughter, Khmer on one side and English on the other." },
      { name: "Paul H.", place: "Russian Market", rating: 5, text: "The small format is the right one. Arrived undamaged." },
    ],
    archiveLabel: "Explore Literature & Fiction",
  },
  "deep-work": {
    editionLine: "Clothbound",
    coverBadge: "Focus",
    editionChip: "Cloth",
    ribbon: "Career & Focus",
    isbn: "978-1455586691",
    publisher: "Grand Central",
    edition: "Clothbound",
    language: "English",
    format: "Cloth, 304 pages",
    paper: "Acid-Free 80gsm",
    sold: 770,
    stock: 8,
    lead: ["Cal Newport argues for long, undistracted stretches of serious work, and for treating that time as the scarce thing it is."],
    body: ["The cloth copy is the one we keep for readers who want the book to last on a desk rather than in a bag."],
    themesTitle: "Key Themes in this Edition",
    themes: [
      { label: "Depth:", text: "Work that needs quiet, and why it is getting rarer." },
      { label: "Ritual:", text: "Schedules and places that make the hard hours more likely." },
      { label: "Attention:", text: "What to refuse so the hours you keep are actually yours." },
    ],
    closing: ["Pairs with Building a Second Brain: one protects the hours, the other keeps what those hours produce."],
    curator: "Buy the cloth if you will reread it. The text is the same argument, the binding is the difference.",
    readers: ["Professionals", "Students", "Writers", "Founders"],
    authorBio: ["Cal Newport writes about focus, technology, and how knowledge workers spend their days. Deep Work is his case for uninterrupted concentration."],
    reviewsList: [
      { name: "Sokha P.", place: "Phnom Penh", rating: 5, text: "The cloth binding is why I ordered it here instead of a thin paperback." },
      { name: "Elena V.", place: "BKK1", rating: 4, text: "I did not agree with every rule. I changed my mornings anyway." },
    ],
    archiveLabel: "Explore the Business Shelf",
  },
};

function relatedFor(book: Shelf): RelatedBook[] {
  if (book.id === "a-history-of-cambodia") {
    return [
      {
        id: "the-gate",
        title: "The Gate",
        author: "François Bizot",
        price: 14,
        rating: 4.8,
        reviews: 94,
        tag: "Memoir",
        src: "/books/gate.jpg",
        crop: NEAR,
      },
      {
        title: "Angkor & The Khmer Civilization",
        author: "Michael D. Coe",
        price: 22,
        rating: 4.9,
        reviews: 112,
        tag: "Archaeology",
        src: "/books/angkor.jpg",
        crop: NEAR,
      },
      {
        title: "First They Killed My Father",
        author: "Loung Ung",
        price: 12.5,
        rating: 4.9,
        reviews: 340,
        tag: "Biography",
        src: "/books/father.jpg",
        crop: THUMB,
      },
    ];
  }
  return SHELF.filter((item) => item.id !== book.id)
    .slice(0, 3)
    .map((item) => ({
      id: item.id,
      title: item.title,
      author: item.author,
      price: item.price,
      rating: item.rating,
      reviews: item.reviews,
      tag: item.category,
      src: item.cover,
      crop: item.crop,
      fit: true,
    }));
}

function galleryFor(book: Shelf): GalleryView[] {
  if (book.id === "a-history-of-cambodia") return SAMPLE_GALLERY;
  return (["Cover", "Spine", "Back", "Spread"] as const).map((label) => ({
    id: label.toLowerCase(),
    label,
    src: book.cover,
    crop: book.crop,
    fit: true,
  }));
}

export function listBookIds() {
  return SHELF.map((book) => book.id);
}

export function getBook(id: string): BookDetail | undefined {
  const shelf = SHELF.find((book) => book.id === id);
  const copy = COPY[id];
  if (!shelf || !copy) return undefined;
  return {
    id: shelf.id,
    title: shelf.title,
    author: shelf.author,
    department: shelf.department,
    price: shelf.price,
    was: shelf.was,
    rating: shelf.rating,
    reviews: shelf.reviews,
    crumb: shelf.id === "a-history-of-cambodia" ? "A History of Cambodia (4th Edition)" : shelf.title,
    gallery: galleryFor(shelf),
    related: relatedFor(shelf),
    ...copy,
  };
}

export const KHR_PER_USD = 4100;

export function money(amount: number) {
  return `$${amount.toFixed(2)}`;
}

export function riel(amount: number) {
  return Math.round(amount * KHR_PER_USD).toLocaleString("en-US");
}
