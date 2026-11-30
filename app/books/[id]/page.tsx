import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBook, listBookIds } from "../data";
import BookPage from "./book-page";
import "./book-details.css";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return listBookIds().map((id) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const book = getBook(id);
  if (!book) return { title: "Title not found — Shine Book shop" };
  return {
    title: `${book.title} — Shine Book shop`,
    description: `${book.title} by ${book.author}. ${book.editionLine}. Pay with Bakong KHQR at Shine Book shop.`,
  };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const book = getBook(id);
  if (!book) notFound();
  return <BookPage book={book} />;
}
