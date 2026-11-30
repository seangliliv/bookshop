"use client";

import { useMemo, useState } from "react";
import { money, riel, thumbFor, type BookDetail, type GalleryView } from "../data";

const BANKS = ["ABA Bank", "ACLEDA", "Wing", "Sathapana", "Canadia", "Bakong App"];
const QUICK = ["Shop All Books", "New Releases", "Fiction", "Non-Fiction", "Khmer Literature & History", "Academic & Reference"];
const SERVICE = ["KHQR Payment Guide", "Delivery Info (Phnom Penh & Provinces)", "FAQs", "Order Tracking", "Return & Refund Policy"];

function Icon({ name, className }: { name: string; className?: string }) {
  return <img className={className} src={`/books/icons/${name}.svg`} alt="" />;
}

function Shot({
  src,
  crop,
  className,
  label,
  fit,
}: {
  src: string;
  crop: GalleryView["crop"];
  className?: string;
  label: string;
  fit?: boolean;
}) {
  return (
    <div className={className ? `bd-shot ${className}` : "bd-shot"}>
      <img className={fit ? "fit" : undefined} src={src} alt={label} style={fit ? undefined : crop} />
    </div>
  );
}

function Stars({ value, small = false }: { value: number; small?: boolean }) {
  const src = small ? "/books/icons/star-sm.svg" : "/books/icons/star.svg";
  const filled = Math.max(0, Math.min(5, Math.round(value)));
  return (
    <span className="bd-stars" aria-label={`${value.toFixed(1)} stars`}>
      {Array.from({ length: 5 }, (_, index) => (
        <img key={index} src={src} alt="" style={index < filled ? undefined : { opacity: 0.28 }} />
      ))}
      {small ? null : <b>{value.toFixed(1)}</b>}
    </span>
  );
}

function leadWithAuthor(text: string, author: string) {
  const at = text.indexOf(author);
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <b>{author}</b>
      {text.slice(at + author.length)}
    </>
  );
}

export default function BookPage({ book }: { book: BookDetail }) {
  const [view, setView] = useState(book.gallery[0].id);
  const [qty, setQty] = useState(1);
  const [saved, setSaved] = useState(false);
  const [cart, setCart] = useState(3);
  const [tab, setTab] = useState<"description" | "author" | "specs" | "reviews">("description");
  const [note, setNote] = useState("");
  const [email, setEmail] = useState("");
  const [formNote, setFormNote] = useState("");
  const [headerQuery, setHeaderQuery] = useState("");
  const guarantee =
    book.id === "a-history-of-cambodia"
      ? "Sourced straight from Routledge Taylor & Francis Group. Acid-free archival stock guaranteed free of defect or reprint piracy."
      : `Sourced straight from ${book.publisher}. Acid-free archival stock guaranteed free of defect or reprint piracy.`;

  const active = book.gallery.find((item) => item.id === view) ?? book.gallery[0];
  const total = book.price * qty;
  const save = book.was ? Math.round((1 - book.price / book.was) * 100) : 0;
  const specs = useMemo(
    () => [
      ["ISBN-13", book.isbn],
      ["Publisher", book.publisher],
      ["Edition / repr.", book.edition],
      ["Language", book.language],
      ["Format", book.format],
      ["Paper stock", book.paper],
      ["Department", book.department],
      ["Shelf price", money(book.price)],
    ],
    [book],
  );

  function add(title: string, count = 1) {
    setCart((value) => value + count);
    setNote(`${title} added to cart`);
  }

  return (
    <div className="book">
      <div className="topbar">
        <span className="bd-delivery">
          <Icon name="delivery" /> Nationwide Delivery
        </span>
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
          onSubmit={(event) => {
            event.preventDefault();
            window.location.href = "/";
          }}
        >
          <select aria-label="Search category" defaultValue="all">
            <option value="all">All Categories</option>
            <option>Southeast Asian History</option>
            <option>Literature & Fiction</option>
            <option>Business & Leadership</option>
          </select>
          <input
            aria-label="Search titles, authors, ISBN"
            placeholder="Search titles, authors, ISBN..."
            value={headerQuery}
            onChange={(event) => setHeaderQuery(event.target.value)}
          />
          <button className="icon-btn" type="submit" aria-label="Search">
            <Icon name="search" />
          </button>
        </form>
        <nav className="links" aria-label="Primary">
          <a href="/">Home</a>
          <a href="/#departments">Categories</a>
          <a href="/#catalog">Best Sellers</a>
          <a href="/#about">About</a>
        </nav>
        <div className="tools">
          <button className="icon-btn" type="button" aria-label="Wishlist" onClick={() => setSaved((value) => !value)}>
            <Icon name="heart" />
          </button>
          <a className="bag" href="#purchase" aria-label={`Cart, ${cart} items`}>
            <Icon name="bag" />
            <span className="badge">{cart}</span>
          </a>
          <button className="member" type="button" aria-label="Account menu">
            <img src="/profile.png" alt="" />
            <span>
              <b>Sophea C.</b>
              <small>Member</small>
            </span>
            <Icon className="bd-caret" name="caret" />
          </button>
        </div>
      </header>

      <main>
        <div className="bd-wrap">
          <nav className="bd-crumbs" aria-label="Breadcrumb">
            <a href="/">
              <Icon name="home" /> Home
            </a>
            <Icon name="chevron" />
            <a href="/#departments">{book.department}</a>
            <Icon name="chevron" />
            <span className="here">{book.crumb}</span>
          </nav>

          <div className="bd-hero">
            <section className="bd-gallery" aria-label="Book gallery">
              <div className="bd-stage">
                <div className="bd-recess" />
                <Shot className="hero" src={active.src} crop={active.crop} label={`${book.title} ${active.label}`} fit={active.fit} />
                <div className="bd-flags">
                  <span className="bd-flag">{book.coverBadge}</span>
                  <span className="bd-flag light">
                    <Icon name="bookmark" /> {book.editionChip}
                  </span>
                </div>
                <button
                  className="bd-look"
                  type="button"
                  onClick={() => {
                    setView("spread");
                    setNote("Look inside opens the first 15 pages of this copy.");
                  }}
                >
                  <Icon name="eye" /> Look Inside (15 Pages)
                </button>
              </div>
              <div className="bd-thumbs" role="tablist" aria-label="Cover views">
                {book.gallery.map((item) => {
                  const thumb = thumbFor(book, item);
                  const on = item.id === active.id;
                  return (
                    <button
                      key={item.id}
                      className={on ? "bd-thumb on" : "bd-thumb"}
                      type="button"
                      role="tab"
                      aria-selected={on}
                      onClick={() => setView(item.id)}
                    >
                      <Shot src={thumb.src} crop={thumb.crop} label="" fit={item.fit} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
              <aside className="bd-guarantee">
                <Icon name="shield" />
                <div>
                  <h2>Direct Publisher Import</h2>
                  <p>{guarantee}</p>
                </div>
              </aside>
            </section>

            <section className="bd-buycol">
              <div className="bd-pills">
                <span className="bd-ribbon">
                  <Icon name="spark" /> {book.ribbon}
                </span>
                <span className="bd-auth">Authentic Publisher Copy</span>
              </div>
              <h1 className="bd-title">{book.title}</h1>
              <p className="bd-edition">{book.editionLine}</p>
              <p className="bd-by">
                <span>By</span>
                <a href="#author" onClick={() => setTab("author")}>
                  {book.author}
                </a>
                {book.foreword ? (
                  <>
                    <span className="dot">•</span>
                    <span>{book.foreword}</span>
                  </>
                ) : null}
              </p>
              <div className="bd-social">
                <Stars value={book.rating} />
                <span className="bar">|</span>
                <a href="#reviews" onClick={() => setTab("reviews")}>
                  {book.reviews} Verified Reviews
                </a>
                <span className="bar">|</span>
                <span className="bd-sold">
                  <Icon name="copies" /> {book.sold.toLocaleString("en-US")} copies sold in Cambodia
                </span>
              </div>
              <div className="bd-price">
                <strong>{money(book.price)}</strong>
                <span className="riel">(≈ {riel(book.price)} ៛)</span>
                {book.was ? <span className="was">{money(book.was)}</span> : null}
                {save > 0 ? <span className="bd-save">Save {save}%</span> : null}
              </div>
              <div className="bd-stock">
                <p className="bd-stock-line">
                  <span className="bd-dot" aria-hidden />
                  <b>In Stock</b>
                  <span>— {book.stock} copies remaining at Phnom Penh BKK1 Hub</span>
                </p>
                <p className="bd-express">
                  <Icon name="truck" />
                  <span>
                    Phnom Penh Express: <em>Order within </em>
                    <span className="hot">1 hr 48 mins</span>
                    <em> for delivery today before 6:30 PM.</em>
                  </span>
                </p>
              </div>

              <div className="bd-card" id="purchase">
                <div className="bd-actions">
                  <div className="bd-qty" aria-label="Quantity">
                    <button type="button" aria-label="Decrease quantity" onClick={() => setQty((value) => Math.max(1, value - 1))}>
                      −
                    </button>
                    <b>{qty}</b>
                    <button type="button" aria-label="Increase quantity" onClick={() => setQty((value) => value + 1)}>
                      +
                    </button>
                  </div>
                  <button className="bd-add" type="button" onClick={() => add(book.title, qty)}>
                    <Icon name="cart" /> Add to Cart — {money(total)}
                  </button>
                  <button
                    className={saved ? "bd-wish on" : "bd-wish"}
                    type="button"
                    aria-pressed={saved}
                    aria-label={saved ? `Remove ${book.title} from wishlist` : `Save ${book.title}`}
                    onClick={() => setSaved((value) => !value)}
                  >
                    <Icon name="wish" />
                  </button>
                </div>
                <button
                  className="bd-khqr"
                  type="button"
                  onClick={() => setNote(`Bakong KHQR checkout is ready for ${qty} × ${book.title}. Payment opens on the next step.`)}
                >
                  <b>KHQR</b>
                  Instant Checkout with Bakong KHQR
                  <Icon name="arrow" />
                </button>
                <div className="bd-trust">
                  <p>
                    <Icon name="lock" /> Pay instantly with scan-and-pay via any Cambodian mobile banking app
                  </p>
                  <div className="bd-banks">
                    {BANKS.map((bank) => (
                      <span key={bank}>{bank}</span>
                    ))}
                  </div>
                </div>
                {note ? (
                  <p className="bd-note" role="status">
                    {note}
                  </p>
                ) : null}
              </div>

              <section className="bd-biblio" aria-label="Bibliographic details">
                <h2>Bibliographic Details</h2>
                <div className="bd-spec-grid">
                  {specs.slice(0, 6).map(([label, value]) => (
                    <div key={label}>
                      <small>{label}</small>
                      <b>{value}</b>
                    </div>
                  ))}
                </div>
              </section>
            </section>
          </div>
        </div>

        <section className="bd-story" aria-label="About this book">
          <div className="bd-tabs" role="tablist">
            {(
              [
                ["description", "Book Description"],
                ["author", "About the Author"],
                ["specs", "Full Specifications"],
                ["reviews", `Customer Reviews (${book.reviews})`],
              ] as const
            ).map(([id, label]) => (
              <button key={id} type="button" role="tab" id={id} aria-selected={tab === id} onClick={() => setTab(id)}>
                {label}
              </button>
            ))}
          </div>
          <div className="bd-panels">
            {tab === "description" ? (
              <div className="bd-copy">
                {book.lead.map((paragraph) => (
                  <p key={paragraph}>{leadWithAuthor(paragraph, book.author)}</p>
                ))}
                {book.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                <div className="bd-themes">
                  <h2>{book.themesTitle}</h2>
                  <ul>
                    {book.themes.map((theme) => (
                      <li key={theme.label}>
                        <Icon name="check" />
                        <span>
                          <b>{theme.label}</b> {theme.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
                {book.closing.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            ) : null}
            {tab === "author" ? (
              <div className="bd-copy bd-full" id="author">
                <h2 className="bd-author">{book.author}</h2>
                {book.authorBio.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            ) : null}
            {tab === "specs" ? (
              <div className="bd-copy bd-full">
                <dl className="bd-specs-list">
                  {specs.map(([label, value]) => (
                    <span key={label} style={{ display: "contents" }}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </span>
                  ))}
                </dl>
              </div>
            ) : null}
            {tab === "reviews" ? (
              <div className="bd-copy bd-full" id="reviews">
                <p>
                  <b>{book.rating.toFixed(1)}</b> from {book.reviews} verified reviews at Shine Book shop.
                </p>
                {book.reviewsList.map((review) => (
                  <article className="bd-review" key={review.name}>
                    <header>
                      <b>
                        {review.name} · {review.place}
                      </b>
                      <span>{review.rating.toFixed(1)} stars</span>
                    </header>
                    <p>{review.text}</p>
                  </article>
                ))}
              </div>
            ) : null}
            {tab === "description" ? (
              <aside className="bd-side">
                <div className="bd-panel">
                  <h2>Curator’s Perspective</h2>
                  <p>“{book.curator}”</p>
                  <div className="bd-curator">
                    <span className="bd-avatar">SB</span>
                    <span>
                      <b>Shine Book shop Editorial Board</b>
                      <small>Phnom Penh Historical Advisory</small>
                    </span>
                  </div>
                </div>
                <div className="bd-panel">
                  <h2>Recommended Readers</h2>
                  <div className="bd-readers">
                    {book.readers.map((reader) => (
                      <span key={reader}>{reader}</span>
                    ))}
                  </div>
                </div>
              </aside>
            ) : null}
          </div>
        </section>

        <section className="bd-also" aria-label="Frequently bought together">
          <div className="bd-also-head">
            <div>
              <p>COMPLETE YOUR LIBRARY</p>
              <h2>Frequently Bought Together</h2>
            </div>
            <a href="/#catalog">
              {book.archiveLabel} <Icon name="arrow-sm" />
            </a>
          </div>
          <div className="bd-related">
            {book.related.map((item) => (
              <article className="bd-rel" key={item.title}>
                <div>
                  <div className="bd-rel-cover">
                    <Shot src={item.src} crop={item.crop} label="" fit={item.fit} />
                    <span className="bd-rel-tag">{item.tag}</span>
                  </div>
                  <h3>{item.id ? <a href={`/books/${item.id}`}>{item.title}</a> : item.title}</h3>
                  <p className="who">{item.author}</p>
                  <p className="rate">
                    <Icon name="star-sm" /> {item.rating.toFixed(1)} <span>({item.reviews} reviews)</span>
                  </p>
                </div>
                <div className="bd-rel-foot">
                  <div>
                    <strong>{money(item.price)}</strong>
                    <small>{riel(item.price)} ៛</small>
                  </div>
                  <button className="bd-rel-add" type="button" onClick={() => add(item.title)}>
                    <Icon name="plus" /> Add
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer id="about">
        <div className="foot-grid">
          <div>
            <p className="foot-brand">Shine Book shop</p>
            <p>
              Cambodia&apos;s curated online bookstore with nationwide delivery and secure Bakong KHQR checkout. Preserving cultural memory, inspiring curious minds, and connecting readers from Phnom Penh to every province.
            </p>
            <div className="reg">
              <Icon name="pin" /> Official Registered Bookstore in the Kingdom of Cambodia
            </div>
          </div>
          <div>
            <h4>Quick Links</h4>
            <ul>
              {QUICK.map((item) => (
                <li key={item}>
                  <a href="/#catalog">{item}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Customer Service</h4>
            <ul>
              {SERVICE.map((item) => (
                <li key={item}>
                  <a href="/#about">{item}</a>
                </li>
              ))}
            </ul>
          </div>
          <form
            className="gazette"
            onSubmit={(event) => {
              event.preventDefault();
              if (email.includes("@")) {
                setFormNote("You are on the Literary Gazette list.");
                setEmail("");
              } else {
                setFormNote("Enter an email address to subscribe.");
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
              onChange={(event) => setEmail(event.target.value)}
              aria-label="Email address"
            />
            <button type="submit">Subscribe</button>
            {formNote ? (
              <p className="bd-note" role="status">
                {formNote}
              </p>
            ) : null}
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
            <a href="/#about">Terms of Service</a>
            <a href="/#about">Privacy Policy</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
