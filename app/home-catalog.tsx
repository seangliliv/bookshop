"use client";

import { useMemo, useState, type CSSProperties } from "react";

type Badge = { label: string; tone: "sale" | "classic" | "productivity" | "best" | "bi" };

type Book = {
  id: string;
  title: string;
  author: string;
  category: string;
  department: string;
  price: number;
  was?: number;
  rating: number;
  reviews: number;
  cover: string;
  crop: CSSProperties;
  badge?: Badge;
  stars: number;
};

const BOOKS: Book[] = [
  {
    id: "a-history-of-cambodia",
    title: "A History of Cambodia",
    author: "David Chandler",
    category: "KHMER HISTORY",
    department: "Southeast Asian History",
    price: 16.5,
    was: 19,
    rating: 4.9,
    reviews: 128,
    cover: "/covers/history.png",
    crop: { height: "100%", width: "275.27%", left: "-87.63%", top: 0 },
    badge: { label: "-13%", tone: "sale" },
    stars: 5,
  },
  {
    id: "the-gate",
    title: "The Gate",
    author: "François Bizot",
    category: "MEMOIR & HISTORY",
    department: "Southeast Asian History",
    price: 12,
    rating: 4.8,
    reviews: 94,
    cover: "/covers/gate.png",
    crop: { height: "100%", width: "111.91%", left: "-5.96%", top: 0 },
    badge: { label: "Classic", tone: "classic" },
    stars: 5,
  },
  {
    id: "building-a-second-brain",
    title: "Building a Second Brain",
    author: "Tiago Forte",
    category: "BUSINESS & SELF",
    department: "Business & Leadership",
    price: 15,
    rating: 4.7,
    reviews: 210,
    cover: "/covers/brain.png",
    crop: { height: "100%", width: "100.49%", left: "-0.24%", top: 0 },
    badge: { label: "Productivity", tone: "productivity" },
    stars: 4.5,
  },
  {
    id: "thinking-fast-and-slow",
    title: "Thinking, Fast and Slow",
    author: "Daniel Kahneman",
    category: "PSYCHOLOGY",
    department: "Business & Leadership",
    price: 14.5,
    rating: 4.8,
    reviews: 340,
    cover: "/covers/thinking.png",
    crop: { height: "100%", width: "275.27%", left: "-87.63%", top: 0 },
    badge: { label: "Bestseller", tone: "best" },
    stars: 5,
  },
  {
    id: "when-clouds-fell",
    title: "When Clouds Fell From",
    author: "Robert Carmichael",
    category: "KHMER HISTORY",
    department: "Southeast Asian History",
    price: 13.5,
    rating: 4.9,
    reviews: 72,
    cover: "/covers/clouds.png",
    crop: { height: "100%", width: "100.49%", left: "-0.24%", top: 0 },
    stars: 5,
  },
  {
    id: "sapiens",
    title: "Sapiens: A Brief History",
    author: "Yuval Noah Harari",
    category: "ANTHROPOLOGY",
    department: "Literature & Fiction",
    price: 18,
    was: 22,
    rating: 4.9,
    reviews: 512,
    cover: "/covers/sapiens.png",
    crop: { height: "100%", width: "100.49%", left: "-0.24%", top: 0 },
    badge: { label: "-18%", tone: "sale" },
    stars: 5,
  },
  {
    id: "the-little-prince",
    title: "The Little Prince…",
    author: "Antoine de Saint-Exupéry",
    category: "CLASSIC & BILINGUAL",
    department: "Literature & Fiction",
    price: 8.5,
    rating: 4.8,
    reviews: 88,
    cover: "/covers/prince.png",
    crop: { height: "119.35%", width: "100%", left: 0, top: "-9.67%" },
    badge: { label: "Bilingual KH/EN", tone: "bi" },
    stars: 5,
  },
  {
    id: "deep-work",
    title: "Deep Work",
    author: "Cal Newport",
    category: "CAREER & FOCUS",
    department: "Business & Leadership",
    price: 13,
    rating: 4.7,
    reviews: 154,
    cover: "/covers/deep.png",
    crop: { height: "119.35%", width: "100%", left: 0, top: "-9.67%" },
    stars: 4.5,
  },
];

const DEPARTMENTS = [
  { name: "Southeast Asian History", count: 38 },
  { name: "Literature & Fiction", count: 42 },
  { name: "Business & Leadership", count: 24 },
  { name: "Technology & Science", count: 19 },
  { name: "Language Learning", count: 15 },
  { name: "Comics & Graphic Novels", count: 11 },
];

const INITIAL_CHIPS = ["Khmer History", "In Stock", "Under $20"];

const FACETS: Record<string, { languages: Array<"khmer" | "english" | "bilingual">; binding: "paperback" | "cloth" | "collector" }> = {
  "a-history-of-cambodia": { languages: ["khmer", "english"], binding: "paperback" },
  "the-gate": { languages: ["khmer", "english"], binding: "paperback" },
  "building-a-second-brain": { languages: ["english"], binding: "paperback" },
  "thinking-fast-and-slow": { languages: ["english"], binding: "paperback" },
  "when-clouds-fell": { languages: ["khmer", "english"], binding: "paperback" },
  sapiens: { languages: ["english"], binding: "paperback" },
  "the-little-prince": { languages: ["khmer", "bilingual"], binding: "paperback" },
  "deep-work": { languages: ["english"], binding: "cloth" },
};

function money(n: number) {
  return `$${n.toFixed(2)}`;
}

function Stars({ value }: { value: number }) {
  return (
    <span aria-label={`${value} stars`} style={{ color: "#c27d2a", letterSpacing: 1, fontSize: 12 }}>
      {"★★★★★".slice(0, Math.floor(value))}
      {value % 1 ? "☆" : ""}
      <span style={{ color: "#d9d3c7" }}>{"★★★★★".slice(0, 5 - Math.ceil(value))}</span>
    </span>
  );
}

function Heart({ filled }: { filled: boolean }) {
  return (
    <svg width="14" height="13" viewBox="0 0 14 13" fill={filled ? "#ba1a1a" : "none"} aria-hidden>
      <path
        d="M7 12S1.2 8.2 1.2 4.6A2.7 2.7 0 0 1 7 3.2 2.7 2.7 0 0 1 12.8 4.6C12.8 8.2 7 12 7 12Z"
        stroke={filled ? "#ba1a1a" : "#021126"}
        strokeWidth="1.2"
      />
    </svg>
  );
}

function BagIcon() {
  return (
    <svg width="14" height="16" viewBox="0 0 14 16" fill="none" aria-hidden>
      <path d="M3 5V4a4 4 0 0 1 8 0v1" stroke="currentColor" strokeWidth="1.3" />
      <path d="M1.5 5.5h11l-.7 8.2a1 1 0 0 1-1 .8H3.2a1 1 0 0 1-1-.8L1.5 5.5Z" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

export default function HomeCatalog() {
  const [query, setQuery] = useState("");
  const [headerQuery, setHeaderQuery] = useState("");
  const [sort, setSort] = useState("best");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [department, setDepartment] = useState("Southeast Asian History");
  const [deptFilters, setDeptFilters] = useState(false);
  const [chips, setChips] = useState(INITIAL_CHIPS);
  const [saved, setSaved] = useState<Record<string, boolean>>({});
  const [cart, setCart] = useState(3);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(8);
  const [minPrice, setMinPrice] = useState("5");
  const [maxPrice, setMaxPrice] = useState("25");
  const [appliedRange, setAppliedRange] = useState<[number, number] | null>(null);
  const [inStock, setInStock] = useState(true);
  const [express, setExpress] = useState(false);
  const [preorder, setPreorder] = useState(false);
  const [khmer, setKhmer] = useState(true);
  const [english, setEnglish] = useState(false);
  const [bilingual, setBilingual] = useState(false);
  const [paperback, setPaperback] = useState(true);
  const [cloth, setCloth] = useState(false);
  const [collector, setCollector] = useState(false);
  const [minRating, setMinRating] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [email, setEmail] = useState("");
  const [showEmpty, setShowEmpty] = useState(false);

  const books = useMemo(() => {
    const q = (query || headerQuery).trim().toLowerCase();
    let list = BOOKS.filter((book) => {
      if (q && !`${book.title} ${book.author} ${book.category}`.toLowerCase().includes(q)) return false;
      if (deptFilters && book.department !== department) return false;
      if (appliedRange && (book.price < appliedRange[0] || book.price > appliedRange[1])) return false;
      const facet = FACETS[book.id];
      const matchesFulfillment = inStock || (express && false) || (preorder && false);
      if (!matchesFulfillment) return false;
      const languages = [khmer && "khmer", english && "english", bilingual && "bilingual"].filter(Boolean) as string[];
      if (!languages.some((language) => (facet.languages as string[]).includes(language))) return false;
      const bindings = [paperback && "paperback", cloth && "cloth", collector && "collector"].filter(Boolean) as string[];
      if (!bindings.includes(facet.binding)) return false;
      if (minRating != null && book.rating < minRating) return false;
      if (chips.includes("Khmer History") && !/khmer|history/i.test(`${book.category} ${book.department}`)) return false;
      if (chips.includes("Under $20") && book.price >= 20) return false;
      return true;
    });
    if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    if (sort === "title") list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    if (sort === "rating") list = [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [query, headerQuery, sort, department, deptFilters, appliedRange, inStock, express, preorder, khmer, english, bilingual, paperback, cloth, collector, minRating, chips]);

  const pageCount = Math.max(1, Math.ceil(books.length / perPage));
  const safePage = Math.min(page, pageCount);
  const visible = books.slice((safePage - 1) * perPage, safePage * perPage);
  const shownCount = books.length;

  function reset() {
    setQuery("");
    setHeaderQuery("");
    setSort("best");
    setDepartment("Southeast Asian History");
    setDeptFilters(false);
    setChips(INITIAL_CHIPS);
    setAppliedRange(null);
    setMinPrice("5");
    setMaxPrice("25");
    setInStock(true);
    setExpress(false);
    setPreorder(false);
    setKhmer(true);
    setEnglish(false);
    setBilingual(false);
    setPaperback(true);
    setCloth(false);
    setCollector(false);
    setMinRating(null);
    setPage(1);
    setNote("");
  }

  return (
    <>
      <div className="topbar">
        <span className="soft">⌂ Nationwide Delivery</span>
        <span className="promo">Free delivery across Phnom Penh on orders over $25 | Instant payment with Bakong KHQR</span>
        <span className="pill">
          <b>USD</b> <span className="dim">/</span> <span className="soft">KHR (៛)</span>
        </span>
        <span className="lang">
          <b>EN</b> <span className="dim">|</span> <span className="soft khmer">ខ្មែរ</span>
        </span>
      </div>
      <header className="nav">
        <a className="brand" href="/">
          <strong>Shine Book shop</strong>
          <span>PHNOM PENH</span>
        </a>
        <form
          className="search"
          onSubmit={(e) => {
            e.preventDefault();
            setQuery(headerQuery);
            setPage(1);
          }}
        >
          <select aria-label="Search category" defaultValue="all">
            <option value="all">All Categories</option>
            {DEPARTMENTS.map((d) => (
              <option key={d.name}>{d.name}</option>
            ))}
          </select>
          <input
            aria-label="Search titles, authors, ISBN"
            placeholder="Search titles, authors, ISBN..."
            value={headerQuery}
            onChange={(e) => setHeaderQuery(e.target.value)}
          />
          <button className="icon-btn" type="submit" aria-label="Search">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
              <circle cx="7" cy="7" r="4.5" stroke="#44474d" strokeWidth="1.4" />
              <path d="M10.5 10.5 14 14" stroke="#44474d" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </button>
        </form>
        <nav className="links" aria-label="Primary">
          <a href="/" aria-current="page">Home</a>
          <a href="#departments">Categories</a>
          <a href="#catalog">Best Sellers</a>
          <a href="#about">About</a>
        </nav>
        <div className="tools">
          <button className="icon-btn" aria-label="Wishlist" type="button">♡</button>
          <a className="bag" href="#catalog" aria-label={`Cart, ${cart} items`}>
            <BagIcon />
            <span className="badge">{cart}</span>
          </a>
          <button className="member" type="button" aria-label="Account menu">
            <img src="/profile.png" alt="" />
            <span>
              <b>Sophea C.</b>
              <small>Member</small>
            </span>
            ▾
          </button>
        </div>
      </header>

      <section className="editorial">
        <nav className="crumb" aria-label="Breadcrumb">
          <span aria-hidden>⌂</span> Home
        </nav>
        <div className="editorial-row">
          <div>
            <p className="kicker">CURATED SANCTUARY</p>
            <h1>Literary Catalog</h1>
          </div>
          <p className="lede">
            Explore scholarly works, Southeast Asian heritage archives, and contemporary global bestsellers with fast Phnom Penh dispatch.
          </p>
        </div>
      </section>

      <section className="strip">
        <div className="strip-row">
          <p className="count">
            <b>{shownCount}</b> books found
          </p>
          <div className="filter-search">
            <span className="mag" aria-hidden>
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                <circle cx="7" cy="7" r="4.5" stroke="#44474d" strokeWidth="1.4" />
                <path d="M10.5 10.5 14 14" stroke="#44474d" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            </span>
            <input
              aria-label="Filter by title, author, keyword or ISBN"
              placeholder="Filter by title, author, keyword or ISBN..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
            />
            {query ? (
              <button className="clear" type="button" aria-label="Clear filter" onClick={() => setQuery("")}>
                ×
              </button>
            ) : null}
          </div>
          <div className="controls">
            <label htmlFor="sort">Sort by:</label>
            <div className="sort">
              <select id="sort" value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="best">Best Selling</option>
                <option value="rating">Top Rated</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="title">Title A–Z</option>
              </select>
            </div>
            <div className="views" role="group" aria-label="View">
              <button type="button" className={view === "grid" ? "on" : ""} aria-pressed={view === "grid"} onClick={() => setView("grid")} aria-label="Grid view">▦</button>
              <button type="button" className={view === "list" ? "on" : ""} aria-pressed={view === "list"} onClick={() => setView("list")} aria-label="List view">☰</button>
            </div>
          </div>
        </div>
        <div className="chips">
          <span className="label">Active filters:</span>
          {chips.map((chip) => (
            <span className="chip" key={chip}>
              {chip}
              <button type="button" aria-label={`Remove ${chip}`} onClick={() => setChips(chips.filter((c) => c !== chip))}>×</button>
            </span>
          ))}
          <button className="clear-all" type="button" onClick={() => setChips([])}>Clear All</button>
        </div>
      </section>

      <div className="workspace">
        <aside className="aside" id="departments">
          <div className="aside-head">
            <h2>▾ Refine Archive</h2>
            <button className="reset" type="button" onClick={reset}>Reset</button>
          </div>
          <h3>DEPARTMENT</h3>
          {DEPARTMENTS.map((dept) => (
            <button
              key={dept.name}
              type="button"
              className={department === dept.name ? "dept on" : "dept"}
              onClick={() => {
                setDepartment(dept.name);
                setDeptFilters(true);
                setPage(1);
              }}
            >
              <span>{department === dept.name ? <i className="dot" /> : null}{dept.name}</span>
              <em>{dept.count}</em>
            </button>
          ))}

          <div className="price-label">
            <h3 style={{ marginBottom: 0 }}>PRICE SPECTRUM</h3>
            <b>$0 - $50 USD</b>
          </div>
          <div className="track" aria-hidden>
            <div className="bar" />
            <div className="fill" />
            <i style={{ left: "10%" }} />
            <i style={{ left: "50%" }} />
          </div>
          <form
            className="price-row"
            onSubmit={(e) => {
              e.preventDefault();
              const min = Number(minPrice);
              const max = Number(maxPrice);
              if (Number.isFinite(min) && Number.isFinite(max) && min <= max) {
                setAppliedRange([min, max]);
                setPage(1);
              }
            }}
          >
            <label className="money">$<input aria-label="Minimum price" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} /></label>
            <span>—</span>
            <label className="money">$<input aria-label="Maximum price" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} /></label>
            <button className="go" type="submit">Go</button>
          </form>

          <h3>FULFILLMENT</h3>
          <label className={inStock ? "check on" : "check"}><input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} /><b>In Stock</b><em>108</em></label>
          <label className="check"><input type="checkbox" checked={express} onChange={(e) => setExpress(e.target.checked)} /><b>Phnom Penh Express (Same Day)</b><em>84</em></label>
          <label className="check"><input type="checkbox" checked={preorder} onChange={(e) => setPreorder(e.target.checked)} /><b>Pre-order Special</b><em>12</em></label>

          <h3>LANGUAGE</h3>
          <label className="check"><input type="checkbox" checked={english} onChange={(e) => setEnglish(e.target.checked)} /><b>English Editions</b><em>92</em></label>
          <label className={khmer ? "check on" : "check"}><input type="checkbox" checked={khmer} onChange={(e) => setKhmer(e.target.checked)} /><b>Khmer Language (ភាសាខ្មែរ)</b><em>32</em></label>
          <label className="check"><input type="checkbox" checked={bilingual} onChange={(e) => setBilingual(e.target.checked)} /><b>Bilingual Parallel Text</b><em>18</em></label>

          <h3>BINDING FORMAT</h3>
          <label className={paperback ? "check on" : "check"}><input type="checkbox" checked={paperback} onChange={(e) => setPaperback(e.target.checked)} /><b>Paperback</b><em>96</em></label>
          <label className="check"><input type="checkbox" checked={cloth} onChange={(e) => setCloth(e.target.checked)} /><b>Clothbound Hardcover</b><em>22</em></label>
          <label className="check"><input type="checkbox" checked={collector} onChange={(e) => setCollector(e.target.checked)} /><b>Special Collector&apos;s Edition</b><em>6</em></label>

          <h3>RATING FILTER</h3>
          <label className="stars-row"><input type="radio" name="rating" checked={minRating === 4} onChange={() => { setMinRating(4); setPage(1); }} /> <Stars value={4} /> &amp; up (86)</label>
          <label className="stars-row"><input type="radio" name="rating" checked={minRating === 3} onChange={() => { setMinRating(3); setPage(1); }} /> <Stars value={3} /> &amp; up (114)</label>

          <div className="khqr">
            <span aria-hidden>▣</span>
            <div>
              <strong>Bakong KHQR Ready</strong>
              <p>Instant zero-fee scan via ABA, ACLEDA, Wing</p>
            </div>
          </div>
        </aside>

        <section id="catalog">
          {showEmpty || visible.length === 0 ? (
            <div className="zero">
              <h2>No titles match this shelf</h2>
              <p>Try another department, clear the price band, or reset the archive.</p>
              <button className="clear-all" type="button" onClick={reset}>Reset filters</button>
            </div>
          ) : (
            <div className={view === "grid" ? "grid" : "list"}>
              {visible.map((book) => (
                <article className="card" key={book.id}>
                  <div className="cover-wrap">
                    <div className="cover">
                      <img src={book.cover} alt="" style={book.crop} />
                    </div>
                    {book.badge ? <span className={`tag ${book.badge.tone}`}>{book.badge.label}</span> : null}
                    <button
                      className={saved[book.id] ? "wish on" : "wish"}
                      type="button"
                      aria-pressed={Boolean(saved[book.id])}
                      aria-label={`Save ${book.title}`}
                      onClick={() => setSaved({ ...saved, [book.id]: !saved[book.id] })}
                    >
                      <Heart filled={Boolean(saved[book.id])} />
                    </button>
                  </div>
                  <div className="meta">
                    <p className="cat">{book.category}</p>
                    <h2>
                      <a href={`/books/${book.id}`}>{book.title}</a>
                    </h2>
                    <p className="author">{book.author}</p>
                    <div className="rating">
                      <Stars value={book.stars} />
                      <b>{book.rating.toFixed(1)}</b>
                      <span>({book.reviews})</span>
                    </div>
                    <div className="buy">
                      <div>
                        <div className="price">
                          {money(book.price)}
                          {book.was ? <span className="was">{money(book.was)}</span> : null}
                        </div>
                        <span className="stock">In Stock</span>
                      </div>
                      <button
                        className="cart"
                        type="button"
                        aria-label={`Add ${book.title} to cart`}
                        onClick={() => {
                          setCart((n) => n + 1);
                          setNote(`${book.title} added to cart`);
                        }}
                      >
                        <BagIcon />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
          <p className="note" role="status">{note}</p>

          <div className="pager">
            <div className="pager-left">
              Show per page:
              <select className="page-size" aria-label="Show per page" value={perPage} onChange={(e) => setPerPage(Number(e.target.value))}>
                <option value={8}>8</option>
                <option value={4}>4</option>
                <option value={12}>12</option>
              </select>
              of 124 titles
            </div>
            <div className="pages">
              <button type="button" onClick={() => setPage((n) => Math.max(1, n - 1))} disabled={safePage === 1}>‹ Previous</button>
              {Array.from({ length: Math.min(4, pageCount) }, (_, i) => i + 1).map((n) => (
                <button key={n} type="button" className={safePage === n ? "on" : ""} onClick={() => setPage(n)} aria-current={safePage === n ? "page" : undefined}>
                  {n}
                </button>
              ))}
              <button type="button" onClick={() => setPage((n) => Math.min(pageCount, n + 1))} disabled={safePage >= pageCount}>Next ›</button>
            </div>
          </div>

          <div className="empty-note">
            <span>ⓘ Developer Reference: Zero-results Fallback State Preview</span>
            <button type="button" onClick={() => setShowEmpty((v) => !v)}>Toggle preview</button>
          </div>
        </section>
      </div>

      <footer id="about">
        <div className="foot-grid">
          <div>
            <p className="foot-brand">Shine Book shop</p>
            <p>
              Cambodia&apos;s curated online bookstore with nationwide delivery and secure Bakong KHQR checkout. Preserving cultural memory, inspiring curious minds, and connecting readers from Phnom Penh to every province.
            </p>
            <div className="reg">⌂ Official Registered Bookstore in the Kingdom of Cambodia</div>
          </div>
          <div>
            <h4>Quick Links</h4>
            <ul>
              {["Shop All Books", "New Releases", "Fiction", "Non-Fiction", "Khmer Literature & History", "Academic & Reference"].map((item) => (
                <li key={item}><a href="#catalog">{item}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Customer Service</h4>
            <ul>
              {["KHQR Payment Guide", "Delivery Info (Phnom Penh & Provinces)", "FAQs", "Order Tracking", "Return & Refund Policy"].map((item) => (
                <li key={item}><a href="#about">{item}</a></li>
              ))}
            </ul>
          </div>
          <form
            className="gazette"
            onSubmit={(e) => {
              e.preventDefault();
              if (email.includes("@")) {
                setNote("You are on the Literary Gazette list.");
                setEmail("");
              } else {
                setNote("Enter an email address to subscribe.");
              }
            }}
          >
            <h4>Literary Gazette</h4>
            <p>Receive curated selections, author spotlights, and reading list recommendations weekly.</p>
            <input
              type="email"
              required
              placeholder="Your email address..."
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-label="Email address"
            />
            <button type="submit">Subscribe</button>
          </form>
        </div>
        <div className="trust">
          <div className="trust-pills">
            <b>PAYMENT & TRUST:</b>
            <span className="kh">Bakong KHQR</span>
            <span>ABA Bank</span>
            <span>Wing Bank</span>
            <span>ACLEDA Bank</span>
            <span>Canadia Bank</span>
            <span>TrueMoney</span>
          </div>
          <span>Phnom Penh, Cambodia</span>
        </div>
        <div className="legal">
          <span>© 2024 Shine Book shop Cambodia. All rights reserved.</span>
          <nav>
            <a href="#about">Terms of Service</a>
            <a href="#about">Privacy Policy</a>
          </nav>
        </div>
      </footer>
    </>
  );
}
