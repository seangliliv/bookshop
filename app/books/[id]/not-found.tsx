import "./book-details.css";

export default function NotFound() {
  return (
    <main className="book-missing">
      <div>
        <h1>This title is not on the shelf</h1>
        <a href="/">Back to Shine Book shop</a>
      </div>
    </main>
  );
}
