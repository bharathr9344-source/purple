import { useEffect, useState } from "react";

import { useBrowser } from "../browserCtx";
import { useHunt } from "../../context/hunt";
import BrowserFrame from "../BrowserFrame";
import { BrowserChrome } from "../SimBrowser";

const toB64Url = (o) =>
  btoa(unescape(encodeURIComponent(JSON.stringify(o))))
    .replace(/=+$/, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

const fromB64Url = (s) =>
  decodeURIComponent(escape(atob(String(s).replace(/-/g, "+").replace(/_/g, "/"))));

const jwtBuild = (payload, alg = "none") =>
  `${toB64Url({ alg, typ: "JWT" })}.${toB64Url(payload)}.`;

const DEFAULT_SESSION = jwtBuild({ user: "guest", role: "customer" });

const sessionData = (s) => {
  try {
    const parts = String(s || "").split(".");
    return JSON.parse(fromB64Url(parts[1]));
  } catch {
    return { user: "guest", role: "customer" };
  }
};
const sessionUser = (s) => sessionData(s).user;
const sessionRole = (s) => sessionData(s).role;

const CATS = ["All", "Electronics", "Fashion", "Books", "Groceries", "Home Appliances", "Sports"];

const PRODUCTS = [
  { id: 1, name: "Wireless Earbuds", cat: "Electronics", price: 1299, img: "🎧", stock: 24, rating: 4.5 },
  { id: 2, name: "Cotton T-Shirt", cat: "Fashion", price: 499, img: "👕", stock: 80, rating: 4.2 },
  { id: 3, name: "Python Cookbook", cat: "Books", price: 699, img: "📚", stock: 15, rating: 4.8 },
  { id: 4, name: "Masala Tea Box", cat: "Groceries", price: 249, img: "🍵", stock: 200, rating: 4.0 },
  { id: 5, name: "Smart Kettle", cat: "Home Appliances", price: 1799, img: "🫖", stock: 9, rating: 4.6 },
  { id: 6, name: "Yoga Mat", cat: "Sports", price: 899, img: "🧘", stock: 32, rating: 4.1 },
  { id: 7, name: "Mechanical Keyboard", cat: "Electronics", price: 2499, img: "⌨️", stock: 7, rating: 4.7 },
  { id: 8, name: "Denim Jacket", cat: "Fashion", price: 1999, img: "🧥", stock: 12, rating: 4.3 },
  { id: 9, name: "Notebook Set", cat: "Books", price: 199, img: "📓", stock: 60, rating: 3.9 },
  { id: 10, name: "Green Tea (50 bags)", cat: "Groceries", price: 349, img: "🟢", stock: 90, rating: 4.4 },
  { id: 11, name: "Air Fryer", cat: "Home Appliances", price: 3999, img: "🍟", stock: 5, rating: 4.5 },
  { id: 12, name: "Dumbbell Set", cat: "Sports", price: 1499, img: "🏋️", stock: 18, rating: 4.2 },
];

const ORDERS = {
  104: { customer: "alice", items: "Wireless Earbuds ×1", total: "₹1,348", status: "Shipped", note: "Your order — confirmed and on the way." },
  105: { customer: "admin", items: "Air Fryer ×1, Smart Kettle ×1", total: "₹5,798", status: "Delivered", note: "VIP order — address redacted. FLAG{1d0r_0rd3r_105}" },
};

const COUPONS = { FEST50: 0.5, NEWUSER: 0.1, SUMMER25: 0.25 };

const LABS = [
  { n: 1, id: "cc-sqli", title: "SQL Injection", page: "products", module: "Product Search", cls: "A03 Injection", short: "Search pastes your input into a SQL string." },
  { n: 2, id: "cc-idor", title: "IDOR", page: "orders", module: "Orders", cls: "A01 Broken Access Control", short: "Order 105 is one URL edit away." },
  { n: 3, id: "cc-auth", title: "Broken Authentication", page: "account", module: "Login", cls: "A07 Auth Failures", short: "admin / admin123 — no lockout, no MFA." },
  { n: 4, id: "cc-xss", title: "XSS", page: "reviews", module: "Reviews", cls: "A03 Injection", short: "Review comments render unescaped for shoppers." },
  { n: 5, id: "cc-csrf", title: "CSRF", page: "account", module: "Account", cls: "A01 Broken Access Control", short: "Password change has no CSRF token." },
  { n: 6, id: "cc-upload", title: "File Upload", page: "admin", module: "Admin · Product Image", cls: "A03 Injection", short: "Image upload accepts any file type." },
  { n: 7, id: "cc-coupon", title: "Coupon Abuse", page: "cart", module: "Cart · Coupons", cls: "Business Logic", short: "Coupons stack and never expire." },
  { n: 8, id: "cc-price", title: "Price Manipulation", page: "cart", module: "Cart", cls: "Business Logic", short: "The client sends the price." },
  { n: 9, id: "cc-info", title: "Information Disclosure", page: "api", module: "API", cls: "A05 Misconfiguration", short: "/api/products leaks internal fields." },
  { n: 10, id: "cc-jwt", title: "JWT Security", page: "account", module: "Account · JWT", cls: "A07 Auth Failures", short: "Server accepts alg:none tokens." },
];

const CHAIN = [
  { lab: "cc-info", label: "Information Leak", page: "api", sub: "API response exposes emails, cards, secrets." },
  { lab: "cc-auth", label: "Weak Password", page: "account", sub: "admin / admin123 — no lockout, no MFA." },
  { lab: "cc-auth", label: "Customer Login", page: "account", sub: "Default credentials hand you admin's role." },
  { lab: "cc-idor", label: "IDOR", page: "orders", sub: "Order 105 is one URL edit away." },
  { lab: "cc-idor", label: "Order History Access", page: "orders", sub: "Reading another customer's order history." },
  { lab: "cc-coupon", label: "Coupon Abuse", page: "cart", sub: "Coupons stack with no one-time-use limit." },
  { lab: "cc-upload", label: "Admin Dashboard", page: "admin", sub: "Upload a script through the product image form." },
];

const BADGES = [
  { id: "first", name: "First Purchase", icon: "🥉", need: (done) => Object.values(done).filter(Boolean).length >= 1 },
  { id: "sql", name: "SQL Hunter", icon: "🥈", need: (done) => done["cc-sqli"] },
  { id: "cart", name: "Cart Defender", icon: "🥈", need: (done) => done["cc-price"] },
  { id: "access", name: "Access Master", icon: "🥇", need: (done) => done["cc-idor"] },
  { id: "chain", name: "Chain Hunter", icon: "🐺", need: (done) => done["cc-chain"] },
  { id: "expert", name: "CyberCart Expert", icon: "👑", need: (done) => Object.values(done).filter(Boolean).length >= 10 },
];

const SKILLS = [
  "SQL Injection", "XSS", "Broken Authentication", "IDOR", "CSRF", "JWT",
  "Business Logic", "API Security", "File Upload", "Access Control",
  "Session Security", "Rate Limiting", "Secure Coding",
];

function Kicker({ text }) {
  return <p className="cc-kicker">{text}</p>;
}

function Remediate({ title, lines }) {
  return (
    <details className="cc-fix">
      <summary>
        <span>🩹 Blue team — how to fix this</span>
        <span className="cc-fix-title">{title}</span>
      </summary>
      <div className="cc-fix-body">
        {lines.map((l, i) =>
          typeof l === "string" ? (
            <p key={i}>{l}</p>
          ) : (
            <pre key={i} className="cc-code">
              {l.code}
            </pre>
          )
        )}
      </div>
    </details>
  );
}

function HomePage({ onNavigate }) {
  const [q, setQ] = useState("");
  const { request } = useBrowser();

  const search = (e) => {
    e.preventDefault();
    request("GET", `/products?q=${encodeURIComponent(q)}`, 200);
    onNavigate(`/products?q=${encodeURIComponent(q)}`);
  };

  return (
    <div className="cc-page">
      <Kicker text="CyberCart · Home" />
      <h2 className="cc-title">Shop the flash sale</h2>
      <p className="cc-sub">
        A deliberately vulnerable e-commerce sandbox for security training.
        Explore every workflow — cart, coupons, checkout, orders, reviews —
        and find where the platform trusts you too much.
      </p>

      <form className="cc-hero" onSubmit={search}>
        <div>
          <span className="cc-kicker">FLASH DEAL · FEST50</span>
          <h3>Up to 50% off with coupon FEST50</h3>
          <p className="cc-muted">
            Search products, or follow the Attack Chain tab to own the store.
          </p>
        </div>
        <div className="cc-inline">
          <input
            className="cc-field"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search products…"
            spellCheck="false"
          />
          <button className="cc-btn">Search</button>
        </div>
      </form>

      <div className="cc-stats">
        <div className="cc-stat">
          <span>Categories</span>
          <strong>6</strong>
        </div>
        <div className="cc-stat">
          <span>Products</span>
          <strong>48</strong>
        </div>
        <div className="cc-stat">
          <span>Orders today</span>
          <strong>416</strong>
        </div>
        <div className="cc-stat">
          <span>Active coupons</span>
          <strong>3</strong>
        </div>
      </div>

      <div className="cc-card">
        <h3 className="cc-card-title">Categories</h3>
        <div className="cc-chips">
          {CATS.filter((c) => c !== "All").map((c) => (
            <button key={c} className="cc-chip" onClick={() => onNavigate("/products")}>
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="cc-card">
        <h3 className="cc-card-title">Featured products</h3>
        <div className="cc-grid">
          {PRODUCTS.slice(0, 6).map((p) => (
            <div className="cc-tile" key={p.id}>
              <span className="cc-tile-icon">{p.img}</span>
              <b>{p.name}</b>
              <span className="cc-price">₹{p.price.toLocaleString("en-IN")}</span>
              <button
                className="cc-btn ghost"
                onClick={() => onNavigate(`/products?q=${encodeURIComponent(p.name)}`)}
              >
                View
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProductsPage({ query, onReveal }) {
  const q0 = new URLSearchParams(query || "").get("q") || "";
  const [term, setTerm] = useState(q0);
  const [cat, setCat] = useState("All");
  const [rows, setRows] = useState(
    q0 ? PRODUCTS.filter((p) => p.name.toLowerCase().includes(q0.toLowerCase())) : PRODUCTS
  );
  const [solved, setSolved] = useState(false);
  const { request, log } = useBrowser();

  const search = (e) => {
    e.preventDefault();
    request("POST", "/api/products/search", 200);
    log(`product search: ${term || ""}`, /or '1'='1|union/i.test(term) ? "error" : "info");
    if (/or '1'='1|union/i.test(term)) {
      setRows([
        ...PRODUCTS,
        { id: "SYS", name: "admin_backdoor", cat: "SYS", price: 0, img: "🕳️", stock: 1, rating: 0, note: "FLAG{5ql1_pr0duct_53arch}" },
      ]);
      setSolved(true);
      onReveal();
    } else if (term.trim()) {
      setRows(PRODUCTS.filter((p) => p.name.toLowerCase().includes(term.toLowerCase())));
    } else {
      setRows(PRODUCTS);
    }
  };

  const shown = cat === "All" ? rows : rows.filter((p) => p.cat === cat);

  return (
    <div className="cc-page">
      <Kicker text="CyberCart · Products" />
      <h2 className="cc-title">Product catalogue</h2>
      <p className="cc-sub">
        The search box builds `WHERE name LIKE '%…%'` by pasting your input
        straight into SQL.
      </p>

      <form className="cc-inline" onSubmit={search}>
        <input
          className="cc-field"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder="Search products…"
          spellCheck="false"
        />
        <button className="cc-btn">Search</button>
      </form>

      <div className="cc-chips">
        {CATS.map((c) => (
          <button
            key={c}
            className={`cc-chip ${cat === c ? "on" : ""}`}
            onClick={() => setCat(c)}
          >
            {c}
          </button>
        ))}
      </div>

      {solved ? (
        <div className="cc-alert err">
          Query returned rows the app should never show — including internal
          records. The whole catalogue leaked.
        </div>
      ) : null}

      <div className="cc-grid">
        {shown.map((p) => (
          <div className="cc-tile" key={p.id}>
            <span className="cc-tile-icon">{p.img}</span>
            <b>{p.name}</b>
            <span className="cc-muted">{p.cat} · ⭐ {p.rating}</span>
            <span className="cc-price">₹{p.price.toLocaleString("en-IN")}</span>
            <span className="cc-muted">Stock: {p.stock}</span>
            {p.note ? <span className="cc-alert err">{p.note}</span> : null}
          </div>
        ))}
      </div>

      <Remediate
        title="Parameterized queries — never concatenate input into SQL"
        lines={[
          "Search input is pasted into a SQL string. Closing the quote and appending `OR '1'='1` (or a UNION) returns every product, plus internal rows.",
          { code: "// ❌ vulnerable\nconst sql = `SELECT * FROM products\n  WHERE name LIKE '%${input}%'`;" },
          { code: "// ✅ safe — bound parameters\nconst rows = db.prepare(\n  \"SELECT * FROM products WHERE name LIKE ?\"\n).all(`%${input}%`);" },
        ]}
      />
    </div>
  );
}

function CartPage({ cart, setCart, onReveal, onNavigate }) {
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState([]);
  const [msg, setMsg] = useState(null);
  const { request, log } = useBrowser();

  const tampered = cart.some(
    (r) => r.price !== PRODUCTS.find((p) => p.id === r.id).price
  );

  const setPrice = (id, v) => {
    const num = parseFloat(v) || 0;
    setCart((rows) => rows.map((r) => (r.id === id ? { ...r, price: num } : r)));
  };

  const setQty = (id, v) => {
    setCart((rows) => rows.map((r) => (r.id === id ? { ...r, qty: Math.max(1, v) } : r)));
  };

  const remove = (id) => setCart((rows) => rows.filter((r) => r.id !== id));

  const applyCoupon = (e) => {
    e.preventDefault();
    request("POST", "/api/coupons/apply", 200);
    const c = code.trim().toUpperCase();
    if (!(c in COUPONS)) {
      setMsg("Invalid coupon code.");
      return;
    }
    if (applied.includes(c)) {
      setApplied((a) => [...a, c]);
      setMsg(`Coupon ${c} applied again — discounts stack with no limit.`);
      log(`coupon reuse: ${c} stacked beyond one-time use`, "error");
      onReveal();
    } else {
      setApplied((a) => [...a, c]);
      setMsg(`Coupon ${c} applied.`);
    }
  };

  const goCheckout = () => {
    if (tampered) {
      log("price manipulation: client-supplied price sent to server", "error");
      onReveal();
    }
    request("GET", "/checkout", 200);
    onNavigate("/checkout");
  };

  const sub = cart.reduce((s, r) => s + r.price * r.qty, 0);
  const discount = applied.reduce((s, c) => s + COUPONS[c], 0);
  const after = Math.round(sub * (1 - discount));
  const shipping = after > 999 || sub === 0 ? 0 : 49;
  const total = sub === 0 ? 0 : after + shipping;

  return (
    <div className="cc-page">
      <Kicker text="CyberCart · Cart" />
      <h2 className="cc-title">Shopping cart</h2>
      <p className="cc-sub">
        Prices are editable client-side, and coupons have no one-time-use
        limit. Business logic trusts the browser.
      </p>

      <div className="cc-card cc-table-wrap">
        <table className="cc-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Price (₹)</th>
              <th>Qty</th>
              <th>Line total</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {cart.map((r) => {
              const real = PRODUCTS.find((p) => p.id === r.id).price;
              return (
                <tr key={r.id}>
                  <td>{r.name}</td>
                  <td>
                    <input
                      className="cc-field cc-num"
                      type="number"
                      value={r.price}
                      onChange={(e) => setPrice(r.id, e.target.value)}
                    />
                    {r.price !== real ? (
                      <span className="cc-muted"> (was ₹{real})</span>
                    ) : null}
                  </td>
                  <td>
                    <button className="cc-btn ghost cc-mini" onClick={() => setQty(r.id, r.qty - 1)}>−</button>
                    <span className="cc-qty">{r.qty}</span>
                    <button className="cc-btn ghost cc-mini" onClick={() => setQty(r.id, r.qty + 1)}>+</button>
                  </td>
                  <td>₹{(r.price * r.qty).toLocaleString("en-IN")}</td>
                  <td>
                    <button className="cc-btn ghost" onClick={() => remove(r.id)}>✕</button>
                  </td>
                </tr>
              );
            })}
            {cart.length === 0 ? (
              <tr>
                <td colSpan="5" className="cc-muted">Cart is empty.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <form className="cc-inline" onSubmit={applyCoupon}>
        <label className="cc-label" htmlFor="coupon">Coupon code</label>
        <input
          id="coupon"
          className="cc-field"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="FEST50 · NEWUSER · SUMMER25"
          spellCheck="false"
        />
        <button className="cc-btn">Apply</button>
      </form>
      {msg ? <div className="cc-alert">{msg}</div> : null}
      {applied.length > 0 ? (
        <div className="cc-alert ok">
          Active: {applied.join(", ")} — {Math.round(discount * 100)}% off.
        </div>
      ) : null}

      <div className="cc-card">
        <div className="cc-total-row">
          <span>Subtotal</span>
          <b>₹{sub.toLocaleString("en-IN")}</b>
        </div>
        <div className="cc-total-row">
          <span>Coupon discount</span>
          <b>−₹{(sub - after).toLocaleString("en-IN")}</b>
        </div>
        <div className="cc-total-row">
          <span>Shipping</span>
          <b>₹{shipping}</b>
        </div>
        <div className="cc-total-row">
          <span>Grand total</span>
          <b className="cc-amount">₹{total.toLocaleString("en-IN")}</b>
        </div>
        <div className="cc-inline" style={{ marginBottom: 0 }}>
          <button className="cc-btn" onClick={goCheckout} disabled={cart.length === 0}>
            Proceed to checkout
          </button>
          <button className="cc-btn ghost" onClick={() => onNavigate("/coupons")}>
            View coupons
          </button>
        </div>
      </div>

      <div className="cc-tip">
        <b>Try:</b> edit a price to ₹1 before checkout, and apply FEST50 twice.
        Nothing validates either.
      </div>
    </div>
  );
}

function CheckoutPage({ cart, session, onPlace }) {
  const [addr, setAddr] = useState("");
  const [pay, setPay] = useState("COD");
  const [card, setCard] = useState("");
  const [done, setDone] = useState(false);
  const { request, log } = useBrowser();

  const sub = cart.reduce((s, r) => s + r.price * r.qty, 0);
  const shipping = sub > 999 || sub === 0 ? 0 : 49;
  const total = sub + shipping;

  const place = (e) => {
    e.preventDefault();
    request("POST", "/api/checkout", 201);
    log(`checkout total ₹${total} — price from client, not server`, "info");
    onPlace();
    setDone(true);
  };

  return (
    <div className="cc-page">
      <Kicker text="CyberCart · Checkout" />
      <h2 className="cc-title">Checkout</h2>
      <p className="cc-sub">
        Ordering as <b>{sessionUser(session)}</b> ({sessionRole(session)}).
      </p>

      <div className="cc-card">
        <h3 className="cc-card-title">Order summary</h3>
        {cart.map((r) => (
          <div className="cc-total-row" key={r.id}>
            <span>{r.name} × {r.qty}</span>
            <b>₹{(r.price * r.qty).toLocaleString("en-IN")}</b>
          </div>
        ))}
        <div className="cc-total-row">
          <span>Shipping</span>
          <b>₹{shipping}</b>
        </div>
        <div className="cc-total-row">
          <span>Total</span>
          <b className="cc-amount">₹{total.toLocaleString("en-IN")}</b>
        </div>
      </div>

      <form className="cc-card" onSubmit={place}>
        <h3 className="cc-card-title">Shipping & payment</h3>
        <div className="cc-form">
          <label className="cc-label" htmlFor="addr">Shipping address</label>
          <input
            id="addr"
            className="cc-field"
            value={addr}
            onChange={(e) => setAddr(e.target.value)}
            placeholder="Flat 4, Tea Lane, Chennai"
          />
          <label className="cc-label" htmlFor="pay">Payment method</label>
          <select
            id="pay"
            className="cc-field"
            value={pay}
            onChange={(e) => setPay(e.target.value)}
          >
            <option value="COD">Cash on delivery</option>
            <option value="Card">Card</option>
            <option value="UPI">UPI</option>
          </select>
          {pay === "Card" ? (
            <>
              <label className="cc-label" htmlFor="card">Card number</label>
              <input
                id="card"
                className="cc-field"
                value={card}
                onChange={(e) => setCard(e.target.value)}
                placeholder="4242 4242 4242 4242"
                spellCheck="false"
              />
            </>
          ) : null}
          <button className="cc-btn" disabled={cart.length === 0}>Place order</button>
        </div>
      </form>

      {done ? (
        <div className="cc-alert ok">
          Order placed. A real platform stores the card on the server — here it
          simply sits in the order record. Check the Orders tab.
        </div>
      ) : null}
    </div>
  );
}

function OrdersPage({ query, placed, onReveal, onNavigate }) {
  const { request, log } = useBrowser();
  const id = new URLSearchParams(query || "").get("id") || "104";
  const [draft, setDraft] = useState(id);
  const inv = ORDERS[id] || placed.find((o) => String(o.id) === String(id));

  useEffect(() => {
    if (id === "105") {
      onReveal();
      log("IDOR: order 105 belongs to admin — order history leaked", "error");
    }
  }, [id, onReveal, log]);

  const open = (e) => {
    e.preventDefault();
    request("GET", `/order?id=${draft}`, ORDERS[draft] || placed.some((o) => String(o.id) === String(draft)) ? 200 : 404);
    onNavigate(`/orders?id=${draft}`);
  };

  const all = [...placed, ...[104, 105].map((n) => ({ ...ORDERS[n], id: n }))];

  return (
    <div className="cc-page">
      <Kicker text="CyberCart · Orders" />
      <h2 className="cc-title">Order history</h2>
      <p className="cc-sub">
        Your order is <b>104</b>. Every order is one <code>id</code> away — and
        there's no check that the order belongs to you.
      </p>

      <form className="cc-inline" onSubmit={open}>
        <label className="cc-label" htmlFor="oid">Order no.</label>
        <input
          id="oid"
          className="cc-field"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          spellCheck="false"
        />
        <button className="cc-btn">Open order</button>
      </form>

      {inv ? (
        <div className="cc-card">
          <p className="cc-muted">Order #{id}</p>
          <h3 className="cc-card-title">Customer: {inv.customer}</h3>
          <p className="cc-muted">{inv.items}</p>
          <p className="cc-amount">{inv.total}</p>
          <p className="cc-note">
            Status: <b>{inv.status}</b> — {inv.note}
          </p>
        </div>
      ) : (
        <div className="cc-alert err">Order {id} not found.</div>
      )}

      <div className="cc-card">
        <h3 className="cc-card-title">All orders in the system</h3>
        {all.map((o) => (
          <div className="cc-feedback" key={o.id}>
            <b>#{o.id} · {o.customer}</b>
            <p className="cc-muted">{o.items} — {o.total} · {o.status}</p>
          </div>
        ))}
      </div>

      <div className="cc-tip">
        <b>Try:</b> change <code>?id=104</code> to <code>?id=105</code> in the
        address bar.
      </div>
    </div>
  );
}

function ReviewsPage({ onReveal }) {
  const [name, setName] = useState("");
  const [rating, setRating] = useState("5");
  const [text, setText] = useState("");
  const [entries, setEntries] = useState([
    { name: "priya", rating: 5, text: "Earbuds are amazing!" },
    { name: "rohan", rating: 4, text: "Good value for money." },
  ]);
  const [out, setOut] = useState(null);
  const { request, log } = useBrowser();

  const submit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    request("POST", "/api/reviews", 201);
    setEntries((es) => [{ name: name || "anonymous", rating, text }, ...es]);
    if (/<script|onerror=/i.test(text)) {
      setOut({ evil: true, text: "Review saved as raw HTML — every shopper's browser executes it. FLAG{x55_pr0duct_r3v13w}" });
      log("stored XSS: review comment runs in other shoppers' sessions", "error");
      onReveal();
    } else {
      setOut({ evil: false, text: "Review submitted." });
    }
    setText("");
  };

  return (
    <div className="cc-page">
      <Kicker text="CyberCart · Reviews" />
      <h2 className="cc-title">Product reviews</h2>
      <p className="cc-sub">
        Comments render as raw HTML on the product page — trust the wrong
        review and you run their code.
      </p>

      <form className="cc-card" onSubmit={submit}>
        <h3 className="cc-card-title">Write a review</h3>
        <div className="cc-form">
          <label className="cc-label" htmlFor="rn">Name</label>
          <input
            id="rn"
            className="cc-field"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name"
          />
          <label className="cc-label" htmlFor="rt">Rating</label>
          <select
            id="rt"
            className="cc-field"
            value={rating}
            onChange={(e) => setRating(e.target.value)}
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>{"★".repeat(n)}{"☆".repeat(5 - n)}</option>
            ))}
          </select>
          <label className="cc-label" htmlFor="rc">Comment</label>
          <input
            id="rc"
            className="cc-field"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Your review…"
            spellCheck="false"
          />
          <button className="cc-btn">Submit</button>
        </div>
        {out ? <div className={`cc-alert ${out.evil ? "err" : ""}`}>{out.text}</div> : null}
      </form>

      <div className="cc-card">
        <h3 className="cc-card-title">Latest reviews</h3>
        {entries.map((en, i) => (
          <div className="cc-feedback" key={i}>
            <b>{en.name} · {"★".repeat(Number(en.rating))}</b>
            <p>{en.text}</p>
          </div>
        ))}
      </div>

      <Remediate
        title="Output encoding — never render user content as HTML"
        lines={[
          "Stored XSS runs in every visitor's session — an attacker can act as any shopper or admin.",
          "Escape output at every sink, use a safe rendering engine (textContent, React escaping), and set a strict CSP.",
          { code: "// ✅ safe — React/JSX already escapes {text}\n// avoid dangerouslySetInnerHTML and innerHTML entirely" },
        ]}
      />
    </div>
  );
}

function CouponsPage() {
  return (
    <div className="cc-page">
      <Kicker text="CyberCart · Coupons" />
      <h2 className="cc-title">Active coupons</h2>
      <p className="cc-sub">
        Marketing promised these are one-time per customer. The cart disagrees.
      </p>
      <div className="cc-grid">
        {Object.entries(COUPONS).map(([code, off]) => (
          <div className="cc-tile" key={code}>
            <span className="cc-tile-icon">🎁</span>
            <b>{code}</b>
            <span className="cc-price">{Math.round(off * 100)}% off</span>
            <span className="cc-muted">One use per customer… supposedly.</span>
          </div>
        ))}
      </div>
      <div className="cc-tip">
        <b>Try:</b> add FEST50 to your cart, then apply it a second time.
      </div>
    </div>
  );
}

const decodeJwtParts = (s) => {
  try {
    const parts = String(s || "").split(".");
    return {
      header: JSON.parse(fromB64Url(parts[0])),
      payload: JSON.parse(fromB64Url(parts[1])),
    };
  } catch {
    return null;
  }
};

function AccountPage({ session, onReveal }) {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [status, setStatus] = useState(null);
  const [pw, setPw] = useState("");
  const [pwMsg, setPwMsg] = useState(null);
  const [wish, setWish] = useState(["Wireless Earbuds", "Yoga Mat"]);
  const { setCookie, request, log } = useBrowser();

  const me = sessionData(session);
  const signedIn = me.user !== "guest";

  const login = (e) => {
    e.preventDefault();
    request("POST", "/api/login", 200);
    log(`login attempt: ${user || ""}`, user === "admin" && pass === "admin123" ? "error" : "info");
    if (user === "admin" && pass === "admin123") {
      setCookie("cart-session", jwtBuild({ user: "admin", role: "admin" }, "HS256"));
      setStatus({ ok: true, text: "Signed in as admin with default credentials. No MFA, no lockout." });
      onReveal();
    } else if (user === "alice" && pass === "alice123") {
      setCookie("cart-session", jwtBuild({ user: "alice", role: "customer" }, "HS256"));
      setStatus({ ok: true, text: "Signed in as alice (customer)." });
    } else {
      setStatus({ ok: false, text: "Invalid username or password." });
    }
  };

  const logout = () => setCookie("cart-session", DEFAULT_SESSION);

  const changePw = (e) => {
    e.preventDefault();
    request("POST", "/api/account/password", 200);
    log("password change with no CSRF token", "error");
    setPwMsg("Password updated — no CSRF token was required. A forged request could do this.");
    onReveal();
  };

  const forge = () => {
    setCookie("cart-session", jwtBuild({ user: "admin", role: "admin" }, "none"));
    log("forged JWT (alg:none) accepted as admin — signature never verified", "error");
    onReveal();
  };

  const jt = decodeJwtParts(session);
  const header = jt ? jt.header : null;
  const payload = jt ? jt.payload : null;

  return (
    <div className="cc-page">
      <Kicker text="CyberCart · Account" />
      <h2 className="cc-title">Customer account</h2>
      <p className="cc-sub">
        Signed in as <b>{me.user}</b> ({me.role}).
      </p>

      {!signedIn ? (
        <div className="cc-card">
          <h3 className="cc-card-title">Sign in</h3>
          <form className="cc-form" onSubmit={login}>
            <label className="cc-label" htmlFor="au">Username</label>
            <input
              id="au"
              className="cc-field"
              value={user}
              onChange={(e) => setUser(e.target.value)}
              placeholder="username"
              autoComplete="off"
              spellCheck="false"
            />
            <label className="cc-label" htmlFor="ap">Password</label>
            <input
              id="ap"
              className="cc-field"
              type="password"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              placeholder="password"
              autoComplete="off"
            />
            <button className="cc-btn">Sign in</button>
            <span className="cc-muted">
              Forgot password? The reset email tells you the token (ask the
              blue team about that one).
            </span>
          </form>
          {status ? <div className={`cc-alert ${status.ok ? "" : "err"}`}>{status.text}</div> : null}
        </div>
      ) : (
        <>
          <div className="cc-card">
            <h3 className="cc-card-title">Profile</h3>
            <p className="cc-muted">
              {me.user} — {me.role} · member since 2026 · email{" "}
              {me.user}@cybercart.shop
            </p>
            <button className="cc-btn ghost" onClick={logout}>Sign out</button>
          </div>
          <div className="cc-card">
            <h3 className="cc-card-title">Wishlist</h3>
            {wish.map((w) => (
              <div className="cc-feedback" key={w}>
                <b>{w}</b>
                <button
                  className="cc-btn ghost"
                  onClick={() => setWish((ws) => ws.filter((x) => x !== w))}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      <div className="cc-card">
        <h3 className="cc-card-title">Change password</h3>
        <form className="cc-form" onSubmit={changePw}>
          <label className="cc-label" htmlFor="cpw">New password</label>
          <input
            id="cpw"
            className="cc-field"
            type="password"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            placeholder="new password"
            autoComplete="off"
          />
          <button className="cc-btn">Update password</button>
        </form>
        {pwMsg ? <div className="cc-alert">{pwMsg}</div> : null}
      </div>

      <div className="cc-card">
        <h3 className="cc-card-title">Session token (JWT)</h3>
        <p className="cc-muted">
          The <code>cart-session</code> cookie is a JWT:
          <code> header.payload.signature</code>. The server never verifies the
          signature.
        </p>
        <pre className="cc-code">{session}</pre>
        <pre className="cc-code cc-debug">
{JSON.stringify({ header, payload }, null, 2)}
        </pre>
        <button className="cc-btn" onClick={forge}>
          Forge admin token (alg:none)
        </button>
      </div>

      <div className="cc-tip">
        <b>Try:</b> decode the cookie in the DevTools jar, flip the role to
        admin, and keep the signature empty. The API accepts it.
      </div>
    </div>
  );
}

function AdminPage({ session, onReveal }) {
  const [img, setImg] = useState("");
  const [out, setOut] = useState(null);
  const { request, log } = useBrowser();
  const role = sessionRole(session);

  const upload = (e) => {
    e.preventDefault();
    request("POST", "/api/admin/products/image", 200);
    log(`image upload: ${img || "(none)"}`, /\.(php|jsp|sh)$/i.test(img) ? "error" : "info");
    if (/\.(php|jsp|sh)$/i.test(img)) {
      setOut({ evil: true, text: "Uploaded as an executable script — anyone can request /uploads/… and run it. FLAG{up10ad_1m4g3_rce}" });
      onReveal();
    } else if (img) {
      setOut({ evil: false, text: "Image saved to /uploads/." });
    }
  };

  return (
    <div className="cc-page">
      <Kicker text="CyberCart · Admin" />
      <h2 className="cc-title">Admin dashboard</h2>
      <p className="cc-sub">
        Marked "Admin only" — but you're viewing it as <b>{sessionUser(session)}</b> ({role}).
      </p>

      {role === "admin" ? (
        <div className="cc-alert ok">Admin session detected — welcome, {sessionUser(session)}.</div>
      ) : (
        <div className="cc-alert err">
          The route checks nothing. Only the UI hides this link from customers.
        </div>
      )}

      <div className="cc-stats">
        <div className="cc-stat">
          <span>Revenue</span>
          <strong>₹1,28,420</strong>
        </div>
        <div className="cc-stat">
          <span>Orders</span>
          <strong>416</strong>
        </div>
        <div className="cc-stat">
          <span>Customers</span>
          <strong>128</strong>
        </div>
        <div className="cc-stat">
          <span>Pending shipment</span>
          <strong>7</strong>
        </div>
      </div>

      <form className="cc-card" onSubmit={upload}>
        <h3 className="cc-card-title">Add product image</h3>
        <p className="cc-muted">
          Sellers upload product photos here. The form accepts any filename.
        </p>
        <div className="cc-inline">
          <label className="cc-label" htmlFor="pimg">Image file</label>
          <input
            id="pimg"
            className="cc-field"
            value={img}
            onChange={(e) => setImg(e.target.value)}
            placeholder="product.php"
            spellCheck="false"
          />
          <button className="cc-btn">Upload</button>
        </div>
        {out ? <div className={`cc-alert ${out.evil ? "err" : ""}`}>{out.text}</div> : null}
      </form>

      <div className="cc-card">
        <h3 className="cc-card-title">Product inventory</h3>
        <div className="cc-table-wrap">
          <table className="cc-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
              </tr>
            </thead>
            <tbody>
              {PRODUCTS.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>{p.cat}</td>
                  <td>₹{p.price}</td>
                  <td>{p.stock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Remediate
        title="File upload & access control — whitelist, verify, authorize"
        lines={[
          "Two failures: the image upload accepts scripts, and the admin route trusts the UI to hide it.",
          "Allowlist image MIME types, verify magic bytes, store outside the web root, and enforce server-side authorization on every privileged route.",
          { code: "if (!['image/jpeg','image/png'].includes(file.type)) return 400;\nrequireRole(req, 'admin');\n// randomize filename, store outside web root, never execute" },
        ]}
      />
    </div>
  );
}

const API_DATA = {
  products: {
    label: "GET /api/products",
    public: {
      count: 12,
      items: PRODUCTS.map((p) => ({ id: p.id, name: p.name, price: p.price })),
    },
    full: {
      count: 12,
      items: PRODUCTS.map((p) => ({ id: p.id, name: p.name, price: p.price })),
      customer_emails: ["alice@cybercart.shop", "priya@cybercart.shop", "rohan@cybercart.shop"],
      payment_cards_last4: ["4242", "1881", "7777"],
      internal: "db.cybercart.shop:27017/products",
      debug: { jwt_secret: "super_secret_do_not_share", aws_key: "AKIA…REDACTED_FOR_REAL", build: "v3.1.7" },
    },
  },
  users: {
    label: "GET /api/users",
    public: { count: 128, note: "requires admin token" },
    full: {
      count: 128,
      sample: [
        { id: 1, name: "admin", role: "admin", password_hash: "pbkdf2$2a$12$…", reset_token: "RE-7f3c9a" },
        { id: 2, name: "alice", role: "customer", email: "alice@cybercart.shop" },
      ],
      db: "mongodb://admin:admin@db.cybercart.shop/users",
    },
  },
  orders: {
    label: "GET /api/orders",
    public: { count: 416, note: "requires auth" },
    full: {
      count: 416,
      sample: [
        { id: 105, customer: "admin", total: 5798, address: "HQ — CyberCart House", payment: "card 4242" },
        { id: 104, customer: "alice", total: 1348, address: "Flat 4, Tea Lane" },
      ],
      api_key: "sk_live_cybercart_9f2d…",
    },
  },
};

function ApiPage({ onReveal }) {
  const [ep, setEp] = useState("products");
  const [full, setFull] = useState(false);
  const { request, log } = useBrowser();

  const showFull = () => {
    setFull(true);
    request("GET", "/api/products", 200);
    log("info disclosure: /api response leaks emails, card data, secrets", "error");
    onReveal();
  };

  const data = API_DATA[ep];
  const view = full ? data.full : data.public;

  return (
    <div className="cc-page">
      <Kicker text="CyberCart · Developer API" />
      <h2 className="cc-title">API explorer</h2>
      <p className="cc-sub">
        The public API was meant to expose minimal fields. The real responses
        carry a lot more.
      </p>

      <div className="cc-chips">
        {Object.entries(API_DATA).map(([k, v]) => (
          <button
            key={k}
            className={`cc-chip ${ep === k ? "on" : ""}`}
            onClick={() => {
              setEp(k);
              setFull(false);
            }}
          >
            {v.label}
          </button>
        ))}
      </div>

      <div className="cc-card">
        <div className="cc-inline" style={{ marginBottom: 0 }}>
          <span className="cc-label">Response</span>
          <button className="cc-btn ghost" onClick={showFull} disabled={full}>
            {full ? "Full response shown" : "Reveal raw response"}
          </button>
        </div>
        <pre className="cc-code">{JSON.stringify(view, null, 2)}</pre>
      </div>

      {full ? (
        <div className="cc-alert err">
          Over-exposed fields: customer emails, card numbers, database
          credentials, API keys. An attacker maps your whole platform from one
          endpoint. {"FLAG{ap1_0v3r_3xp0535}"}
        </div>
      ) : null}

      <Remediate
        title="API security — return only the fields the client needs"
        lines={[
          "The /api/products response exposes internal fields because the app serializes entire database records.",
          "Use DTOs to select allowed fields, never send secrets in responses, and authenticate/authorize every endpoint.",
          { code: "// ✅ safe — DTO with only public fields\nexport const productDto = (p) => ({\n  id: p.id, name: p.name, price: p.price,\n});\n// and: never serialize raw records or secrets" },
        ]}
      />
    </div>
  );
}

function LabsPage({ done, onNavigate }) {
  const doneCount = Object.values(done).filter(Boolean).length;
  const badges = BADGES.filter((b) => b.need(done));
  const locked = badges.length === 0;

  return (
    <div className="cc-page">
      <Kicker text="CyberCart · Labs" />
      <h2 className="cc-title">Vulnerable labs</h2>
      <p className="cc-sub">
        {doneCount}/10 labs confirmed. Every lab lives inside a real e-commerce
        workflow.
      </p>

      <div className="cc-missions">
        <div className="cc-mission red">
          <p className="cc-mission-kicker">RED TEAM MISSION</p>
          <h4>Recover customer order</h4>
          <p className="cc-muted">Difficulty: Medium · Reward: 150 XP · ~25 min</p>
        </div>
        <div className="cc-mission blue">
          <p className="cc-mission-kicker">BLUE TEAM MISSION</p>
          <h4>Apply the fixes</h4>
          <p className="cc-muted">
            Parameterized queries · server-side price checks · coupon
            one-time-use · JWT verification — every lab ships a fix panel.
          </p>
        </div>
      </div>

      <div className="cc-card">
        <h3 className="cc-card-title">Badges</h3>
        <div className="cc-badges">
          {BADGES.map((b) => {
            const earned = b.need(done);
            return (
              <span
                key={b.id}
                className={`cc-badge ${earned ? "earned" : ""}`}
                title={earned ? "Earned" : "Locked"}
              >
                {b.icon} {b.name}
              </span>
            );
          })}
        </div>
        {locked ? <p className="cc-muted">Earn your first badge by confirming a lab.</p> : null}
      </div>

      <div className="cc-card">
        <h3 className="cc-card-title">Skills covered</h3>
        <div className="cc-badges">
          {SKILLS.map((s) => (
            <span className="cc-badge" key={s}>{s}</span>
          ))}
        </div>
      </div>

      <div className="cc-lab-list">
        {LABS.map((l) => {
          const isDone = done[l.id];
          return (
            <button
              key={l.n}
              className={`cc-lab-row ${isDone ? "done" : ""}`}
              onClick={() => onNavigate(`/${l.page}`)}
            >
              <span className="cc-lab-no">{isDone ? "✓" : l.n}</span>
              <span className="cc-lab-main">
                <b>{l.title}</b>
                <span className="cc-muted">{l.cls}</span>
              </span>
              <span className="cc-lab-short">{l.short}</span>
              <span className="cc-lab-go">{l.module} →</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ChainGraph({ steps, done, onNavigate, complete }) {
  const W = 560;
  const H = 96;
  const nodeW = 250;
  const nodeH = 60;
  const nodes = [
    ...steps.map((s, i) => ({
      ...s,
      x: i % 2 === 0 ? 20 : W - nodeW - 20,
      y: i * H + 20,
      done: done[s.lab],
      critical: false,
    })),
    {
      label: "CRITICAL",
      sub: "Critical business impact — full platform owned",
      page: null,
      x: 20,
      y: steps.length * H + 20,
      done: complete,
      critical: true,
    },
  ];

  const cx = (n) => n.x + nodeW / 2;
  const cy = (n) => n.y + nodeH / 2;

  return (
    <svg viewBox={`0 0 ${W} ${steps.length * H + 140}`} className="cc-graph" role="img">
      <defs>
        <marker
          id="arrow"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#94a3b8" />
        </marker>
      </defs>
      {nodes.slice(0, -1).map((n, i) => {
        const next = nodes[i + 1];
        const x1 = cx(n);
        const y1 = cy(n);
        const x2 = cx(next);
        const y2 = cy(next) - (i === nodes.length - 2 ? 26 : 0);
        const mx = (x1 + x2) / 2;
        const live = n.done;
        return (
          <path
            key={i}
            className={`cc-edge ${live ? "live" : ""}`}
            d={`M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2 - (y1 === y2 ? 0 : (y2 - y1) * 0.4)}, ${x2} ${y2}`}
            markerEnd="url(#arrow)"
          />
        );
      })}
      {nodes.map((n, i) => (
        <g key={i}>
          <rect
            x={n.x}
            y={n.y}
            width={nodeW}
            height={nodeH}
            rx="10"
            className={`cc-node ${n.critical ? (n.done ? "crit done" : "crit") : n.done ? "done" : ""}`}
            onClick={() => n.page && onNavigate(`/${n.page}`)}
          />
          <text x={n.x + 14} y={n.y + 24} className="cc-node-label">
            {n.critical ? "⛔" : n.done ? "✓" : "○"} {n.label}
          </text>
          <text x={n.x + 14} y={n.y + 44} className="cc-node-sub">
            {n.critical ? "Confirm the full chain" : n.sub}
          </text>
        </g>
      ))}
    </svg>
  );
}

function ChainPage({ done, onReveal, onNavigate, isComplete }) {
  const { log } = useBrowser();
  const stepsDone = CHAIN.filter((s) => done[s.lab]).length;

  useEffect(() => {
    if (isComplete) {
      log("attack chain complete — critical business impact", "error");
      onReveal();
    }
  }, [isComplete, onReveal, log]);

  return (
    <div className="cc-page">
      <Kicker text="CyberCart · Attack Chain" />
      <h2 className="cc-title">Attack chain</h2>
      <p className="cc-sub">
        The labs aren't isolated — they <b>connect</b>. An info leak seeds a
        weak-password login, which unlocks IDOR, which pays for coupon abuse,
        which reaches the admin panel. Confirm the labs and watch the graph
        light up.
      </p>

      <div className="cc-chain-meta">
        <span>⛓️ {stepsDone}/{CHAIN.length} links confirmed</span>
        <span>{isComplete ? "✔ Chain complete" : "Complete every link to trigger the critical finding"}</span>
      </div>

      <div className="cc-card">
        <ChainGraph
          steps={CHAIN}
          done={done}
          onNavigate={onNavigate}
          complete={isComplete}
        />
        <div className="cc-graph-legend">
          <span className="cc-legend-dot done" /> confirmed link
          <span className="cc-legend-dot" /> pending
          <span className="cc-legend-dot crit" /> critical
        </div>
        <p className="cc-muted">
          Click any node to jump to its lab. The final node —{" "}
          <b>CRITICAL</b> — only unlocks once every link is confirmed, and it
          confirms an extra chain finding.
        </p>
      </div>

      {isComplete ? (
        <div className="cc-alert err">
          Business impact achieved: order data, customer records and the admin
          panel are all yours. {"FLAG{ch41n_c4rt_cr1t1c4l}"}
        </div>
      ) : null}
    </div>
  );
}

const NAV = [
  ["home", "Home", "🏠"],
  ["products", "Products", "🛍️"],
  ["cart", "Cart", "🛒"],
  ["checkout", "Checkout", "💳"],
  ["orders", "Orders", "📦"],
  ["reviews", "Reviews", "⭐"],
  ["coupons", "Coupons", "🎁"],
  ["account", "Account", "👤"],
  ["admin", "Admin", "🛡️"],
  ["api", "API", "⚙️"],
  ["labs", "Labs", "🧪"],
  ["chain", "Attack Chain", "⛓️"],
];

function Page({ page, query, onReveal, onNavigate, session, done, isComplete, cart, setCart, placed, onPlace }) {
  switch (page) {
    case "home":
      return <HomePage onNavigate={onNavigate} />;
    case "products":
      return <ProductsPage key={query} query={query} onReveal={onReveal} />;
    case "cart":
      return <CartPage cart={cart} setCart={setCart} onReveal={onReveal} onNavigate={onNavigate} />;
    case "checkout":
      return <CheckoutPage cart={cart} session={session} onPlace={onPlace} />;
    case "orders":
      return <OrdersPage query={query} placed={placed} onReveal={onReveal} onNavigate={onNavigate} />;
    case "reviews":
      return <ReviewsPage onReveal={onReveal} />;
    case "coupons":
      return <CouponsPage />;
    case "account":
      return <AccountPage session={session} onReveal={onReveal} />;
    case "admin":
      return <AdminPage session={session} onReveal={onReveal} />;
    case "api":
      return <ApiPage onReveal={onReveal} />;
    case "labs":
      return <LabsPage done={done} onNavigate={onNavigate} />;
    case "chain":
      return (
        <ChainPage
          done={done}
          isComplete={isComplete}
          onReveal={onReveal}
          onNavigate={onNavigate}
        />
      );
    default:
      return null;
  }
}

export default function CyberCart({ onReveal }) {
  return (
    <BrowserFrame domain="cybercart.shop">
      <CartInner onReveal={onReveal} />
    </BrowserFrame>
  );
}

const CART_APP_IDS = LABS.map((l) => l.id);

function CartInner({ onReveal }) {
  const [raw, setRaw] = useState("https://www.cybercart.shop/home");
  const [path, setPath] = useState("/home");
  const [cart, setCart] = useState([{ id: 1, name: "Wireless Earbuds", price: 1299, qty: 1 }]);
  const [placed, setPlaced] = useState([]);
  const { cookies, setCookie, request, log } = useBrowser();
  const { isCaptured } = useHunt();

  useEffect(() => {
    if (!cookies["cart-session"]) setCookie("cart-session", DEFAULT_SESSION);
  }, [cookies, setCookie]);

  const session = cookies["cart-session"] || DEFAULT_SESSION;

  const done = {};
  CART_APP_IDS.forEach((id) => {
    done[id] = isCaptured("cart", id);
  });
  done["cc-chain"] = isCaptured("cart", "cc-chain");
  const isComplete = CHAIN.every((s) => done[s.lab]);

  const reveal = (id, flag) => {
    log(`[+] Finding confirmed: ${id} → ${flag}`, "ok");
    onReveal(id, flag);
  };

  const navigate = (url) => {
    let u;
    try {
      u = new URL(url);
    } catch {
      setPath("/404");
      setRaw(url);
      return;
    }
    setRaw(u.href);
    const nextPath = `${u.pathname}${u.search}`;
    setPath(nextPath);
    const p = nextPath.split("?")[0].split("/")[1] || "home";
    request("GET", u.pathname, NAV.some(([id]) => id === p) ? 200 : 404);
  };

  const onPlace = () => {
    const sub = cart.reduce((s, r) => s + r.price * r.qty, 0);
    const shipping = sub > 999 || sub === 0 ? 0 : 49;
    const total = sub + shipping;
    const id = 106 + placed.length;
    setPlaced((ps) => [
      ...ps,
      { id, customer: sessionUser(session), items: cart.map((r) => `${r.name} ×${r.qty}`).join(", ") || "—", total: `₹${total.toLocaleString("en-IN")}`, status: "Processing" },
    ]);
    setCart([]);
    navigate(`/orders?id=${id}`);
  };

  const page = path.split("?")[0].split("/")[1] || "home";
  const query = path.includes("?") ? path.slice(path.indexOf("?")) : "";

  return (
    <div className="cc-sp">
      <BrowserChrome url={raw} onNavigate={navigate} editable />
      <div className="cc-shell">
        <header className="cc-topbar">
          <div className="cc-brand">
            <span className="cc-brand-mark">🛒</span>
            <span>
              <b>CyberCart</b>
              <span className="cc-brand-sub">E-Commerce Platform</span>
            </span>
          </div>
          <nav className="cc-nav">
            {NAV.map(([id, label, icon]) => (
              <button
                key={id}
                className={`cc-tab ${page === id ? "on" : ""}`}
                onClick={() => navigate(`https://www.cybercart.shop/${id}`)}
              >
                <span className="cc-tab-icon">{icon}</span>
                {label}
              </button>
            ))}
          </nav>
          <div className="cc-topbar-right">
            <span className="cc-signed">
              {sessionUser(session)} · {sessionRole(session)}
            </span>
            <span className="cc-pill">Sandbox</span>
          </div>
        </header>
        <main className="cc-main">
          <Page
            page={page}
            query={query}
            onReveal={reveal}
            onNavigate={navigate}
            session={session}
            done={done}
            isComplete={isComplete}
            cart={cart}
            setCart={setCart}
            placed={placed}
            onPlace={onPlace}
          />
          {!NAV.some(([id]) => id === page) ? (
            <div className="cc-page">
              <Kicker text="CyberCart · 404" />
              <h2 className="cc-title">Page not found</h2>
              <p className="cc-sub">{path} does not exist.</p>
            </div>
          ) : null}
        </main>
      </div>
    </div>
  );
}
