import { useEffect, useRef, useState } from "react";
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'


/* ---------- SIMPLE BLOCKS ---------- */

function Header() {
  return <h1>Welcome to Kyra’s React Page 🎉</h1>;
}

function AboutMe({ name, hobby }) {
  return <p>Hi, I’m {name}. I love {hobby}!</p>;
}

function Footer() {
  return <small>© 2025 Kyra Kendall</small>;
}

/* ---------- THEME SWITCH ---------- */

function ThemeSwitch({ dark, setDark }) {
  return (
    <button onClick={() => setDark(!dark)} style={{ float: "right" }}>
      {dark ? "☀️ Light" : "🌙 Dark"}
    </button>
  );
}

/* ---------- LIKE BUTTON ---------- */

function LikeButton() {
  const [likes, setLikes] = useState(0);
  const like = () => setLikes((l) => l + 1);
  const unlike = () => setLikes((l) => Math.max(0, l - 1));

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6 }}>
      <button onClick={like}>❤️ Like</button>
      <button onClick={unlike} disabled={likes === 0}>
        Undo
      </button>
      <span>
        {likes} {likes === 1 ? "like" : "likes"}
      </span>
    </div>
  );
}

/* ---------- QUOTE CARD (with hover highlight) ---------- */

function QuoteCard({ id, text, author, onRemove }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className="card"
      style={{
        margin: "10px 0",
        transform: hovered ? "translateY(-2px) scale(1.01)" : "none",
        transition: "transform 120ms ease",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <p style={{ margin: 0, fontStyle: "italic" }}>“{text}”</p>
      {author && <small>— {author}</small>}

      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        <button onClick={() => onRemove(id)}>Delete</button>
      </div>

      <LikeButton />
    </div>
  );
}

/* ---------- QUOTES LIST ---------- */

function QuotesList({ items, onRemove }) {
  return (
    <section>
      <h2>My Fave Quotes</h2>
      {items.map((q) => (
        <QuoteCard
          key={q.id}         /* ✅ stable key for Day 9 */
          id={q.id}
          text={q.text}
          author={q.author}
          onRemove={onRemove}
        />
      ))}
      {items.length === 0 && <small>No quotes yet.</small>}
    </section>
  );
}

/* ---------- ADD QUOTE FORM (events + validation) ---------- */

function AddQuoteForm({ onAdd }) {
  const [text, setText] = useState("");
  const [author, setAuthor] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault(); // don’t reload page
    const t = text.trim();
    const a = author.trim();
    if (!t) {
      setError("Please type a quote.");
      return;
    }
    onAdd({ text: t, author: a || undefined });
    setText("");
    setAuthor("");
    setError("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="card"
      style={{ margin: "16px 0", display: "grid", gap: 8 }}
      noValidate
    >
      <h2 style={{ margin: 0 }}>Add a Quote</h2>

      <input
        placeholder="Quote text (required)"
        value={text}
        onChange={(e) => setText(e.target.value)}  /* onChange event */
      />

      <input
        placeholder="Author (optional)"
        value={author}
        onChange={(e) => setAuthor(e.target.value)} /* onChange event */
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.form.requestSubmit();
        }}
      />

      {error && <small className="error">{error}</small>}

      <div style={{ display: "flex", gap: 8 }}>
        <button type="submit">Add</button>            {/* onSubmit fires */}
        <button
          type="button"
          onClick={() => {
            setText("");
            setAuthor("");
            setError("");
          }}
        >
          Clear
        </button>
      </div>
    </form>
  );
}

/* ---------- FAVORITES (mini to-do with localStorage) ---------- */

function Favorites() {
  const [text, setText] = useState("");
  const [items, setItems] = useState([]);

  // load saved list
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("favorites") || "[]");
    setItems(saved);
  }, []);

  // save list when it changes
  useEffect(() => {
    localStorage.setItem("favorites", JSON.stringify(items));
  }, [items]);

  const addItem = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    if (items.some((i) => i.toLowerCase() === trimmed.toLowerCase())) return;
    setItems((prev) => [...prev, trimmed]);
    setText("");
  };

  const removeItem = (index) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <section className="card" style={{ marginTop: 16 }}>
      <h2 style={{ marginTop: 0 }}>Favorites</h2>
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <input
          placeholder="Add a favorite (e.g., bubble tea)"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addItem()}
          style={{ flex: 1 }}
        />
        <button onClick={addItem}>Add</button>
      </div>

      {items.length === 0 ? (
        <small>Nothing yet—add your first favorite!</small>
      ) : (
        <ul style={{ paddingLeft: 18, margin: 0 }}>
          {items.map((item, i) => (
            <li
              key={i}
              style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}
            >
              <span style={{ flex: 1 }}>{item}</span>
              <button onClick={() => removeItem(i)}>Remove</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/* ---------- CONTACT FORM (validation + thank-you) ---------- */
/* For emailing submissions later, plug in Formspree/EmailJS/serverless. */

function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  const validate = () => {
    const e = {};
    if (!name.trim()) e.name = "Please enter your name.";
    if (!email.trim()) e.email = "Please enter your email.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = "Enter a valid email.";
    if (!message.trim()) e.message = "Please write a message.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();           // don’t reload page
    if (!validate()) return;

    // Here you could POST to Formspree/EmailJS/serverless.
    setSent(true);
    setName(""); setEmail(""); setMessage(""); setErrors({});
  };

  return (
    <section className="card" style={{ marginTop: 16 }}>
      <h2 style={{ marginTop: 0 }}>Contact Me</h2>

      {sent && (
        <div role="status" className="notice">
          Thanks, I got your message! 💌
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate style={{ display: "grid", gap: 8 }}>
        <label>
          Name
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "err-name" : undefined}
          />
        </label>
        {errors.name && <small id="err-name" className="error">{errors.name}</small>}

        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "err-email" : undefined}
          />
        </label>
        {errors.email && <small id="err-email" className="error">{errors.email}</small>}

        <label>
          Message
          <textarea
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            aria-invalid={!!errors.message}
            aria-describedby={errors.message ? "err-message" : undefined}
          />
        </label>
        {errors.message && <small id="err-message" className="error">{errors.message}</small>}

        <div style={{ display: "flex", gap: 8 }}>
          <button type="submit">Send</button>
          <button
            type="button"
            onClick={() => { setName(""); setEmail(""); setMessage(""); setErrors({}); setSent(false); }}
          >
            Clear
          </button>
        </div>
      </form>
    </section>
  );
}

/* ---------- APP (ties it all together) ---------- */

export default function App() {
  const [dark, setDark] = useState(false);

  // Day 9: quotes state with stable ids + add/delete
  const [quotes, setQuotes] = useState([
    { id: 1, text: "Be yourself; everyone else is already taken.", author: "Oscar Wilde" },
    { id: 2, text: "Be the change that you wish to see in the world.", author: "Mahatma Gandhi" },
    { id: 3, text: "Today's good mood is sponsored by coffee." },
  ]);
  const nextId = useRef(4);

  const handleAddQuote = (q) => {
    setQuotes((prev) => [{ id: nextId.current++, ...q }, ...prev]);
  };

  const handleRemoveQuote = (id) => {
    setQuotes((prev) => prev.filter((q) => q.id !== id));
  };

  // Apply/remove .dark class on <body> when theme changes
  useEffect(() => {
    document.body.classList.toggle("dark", dark);
  }, [dark]);

  return (
    <div className="container">
      <ThemeSwitch dark={dark} setDark={setDark} />
      <Header />
      <AboutMe name="Kyra" hobby="coding" />

      <ContactForm />
      <Favorites />

      <AddQuoteForm onAdd={handleAddQuote} />
      <QuotesList items={quotes} onRemove={handleRemoveQuote} />

      <Footer />
    </div>
  );
}
