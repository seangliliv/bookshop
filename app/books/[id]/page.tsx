import Link from "next/link";
import { notFound } from "next/navigation";
import { BookDetailHeader } from "@/features/catalog/components/book-detail-header";
import { BookDetailActions } from "@/features/catalog/components/book-detail-actions";
import { Stars } from "@/features/catalog/components/catalog-icons";
import { BOOKS } from "@/features/catalog/data/books";
import { formatMoney } from "@/features/catalog/lib/catalog";

export default async function BookDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const book = BOOKS.find((item) => item.id === id);

  if (!book) notFound();

  return (
    <>
      <BookDetailHeader />
      <main className="book-detail-page">
        <nav className="book-detail-breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Catalog</Link>
          <span aria-hidden="true">/</span>
          <span>{book.title}</span>
        </nav>
        <div className="book-detail-layout">
          <div className="book-detail-cover">
            <img src={book.cover} alt={`Cover of ${book.title}`} style={book.crop} />
            {book.badge ? (
              <span className={`tag ${book.badge.tone}`}>{book.badge.label}</span>
            ) : null}
          </div>
          <section className="book-detail-info">
            <p className="kicker">{book.category}</p>
            <h1>{book.title}</h1>
            <p className="book-detail-author">by {book.author}</p>
            <div className="book-detail-rating">
              <Stars value={book.stars} />
              <strong>{book.rating.toFixed(1)}</strong>
              <span>{book.reviews} reviews</span>
            </div>
            <p className="book-detail-department">{book.department}</p>
            <div className="book-detail-price">
              <strong>{formatMoney(book.price)}</strong>
              {book.was ? <span className="was">{formatMoney(book.was)}</span> : null}
            </div>
            <p className="book-detail-stock">In stock</p>
            <BookDetailActions book={book} />
          </section>
        </div>
      </main>
    </>
  );
}
