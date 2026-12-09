import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays, Check, Clock3, MapPin, Menu, Minus, Plus, ShoppingBag, Utensils, X } from 'lucide-react';
import './dine-multipage.css';

type Page = 'home' | 'menu' | 'reserve' | 'story' | 'cart';
type Dish = { id: number; name: string; description: string; category: string; price: number; tag?: string; image: string };
type Cart = Record<number, number>;
const dishes: Dish[] = [
  { id: 1, name: 'Burrata & heirloom tomato', description: 'Stone fruit, basil oil, grilled sourdough', category: 'Small plates', price: 16, tag: 'Guest favourite', image: 'photo-1608039829572-78524f79c4c7' },
  { id: 2, name: 'Wild mushroom pappardelle', description: 'Hand-cut pasta, forest mushrooms, aged parmesan', category: 'Mains', price: 28, image: 'photo-1551183053-bf91a1d81141' },
  { id: 3, name: 'Charred market carrots', description: 'Whipped ricotta, pistachio, warm honey', category: 'Small plates', price: 14, image: 'photo-1512621776951-a57141f2eefd' },
  { id: 4, name: 'Crispy skin salmon', description: 'Spring greens, lemon beurre blanc, capers', category: 'Mains', price: 32, tag: 'Seasonal', image: 'photo-1467003909585-2f8a72700288' },
  { id: 5, name: 'Olive oil cake', description: 'Macerated berries, vanilla crème fraîche', category: 'Dessert', price: 12, image: 'photo-1578985545062-69928b1d9587' },
  { id: 6, name: 'Baked camembert', description: 'Rosemary honey, crisp apple, seeded crackers', category: 'Small plates', price: 18, image: 'photo-1486297678162-eb2a19b0a32d' },
];
const photo = (id: string, width = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;
const cartKey = 'kenoratech-demo:KenoraDine:cart:v1';
const reservationsKey = 'kenoratech-demo:KenoraDine:reservations:v1';
const apiBase = import.meta.env.VITE_API_URL || (['localhost', '127.0.0.1'].includes(window.location.hostname) ? 'http://localhost:5101/api/v1' : `${window.location.origin}/api/v1`);

function getPage(): Page {
  const value = new URLSearchParams(window.location.search).get('page');
  return ['home', 'menu', 'reserve', 'story', 'cart'].includes(value || '') ? value as Page : 'home';
}

function getCart(): Cart {
  try { return JSON.parse(localStorage.getItem(cartKey) || '{}') as Cart; } catch { return {}; }
}

export default function App() {
  const [page, setPage] = useState<Page>(getPage);
  const [category, setCategory] = useState('All');
  const [cart, setCart] = useState<Cart>(getCart);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const count = Object.values(cart).reduce((sum, amount) => sum + amount, 0);
  const total = dishes.reduce((sum, dish) => sum + dish.price * (cart[dish.id] || 0), 0);
  const filtered = useMemo(() => category === 'All' ? dishes : dishes.filter(dish => dish.category === category), [category]);

  useEffect(() => {
    const onPopState = () => setPage(getPage());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    try { localStorage.setItem(cartKey, JSON.stringify(cart)); } catch { /* Browser demo state is optional. */ }
  }, [cart]);

  function go(next: Page) {
    const url = new URL(window.location.href);
    url.searchParams.set('page', next);
    window.history.pushState({}, '', url);
    setPage(next);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function change(id: number, amount: number) {
    setCart(current => ({ ...current, [id]: Math.max(0, (current[id] || 0) + amount) }));
    setNotice(amount > 0 ? 'Added to your basket.' : 'Basket updated.');
  }

  async function submitReservation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    setBusy(true);
    try {
      const response = await fetch(`${apiBase}/reservations`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) });
      if (!response.ok) throw new Error('API unavailable');
      setNotice('Reservation request sent to KenoraDine.');
    } catch {
      try {
        const current = JSON.parse(localStorage.getItem(reservationsKey) || '[]') as unknown[];
        current.unshift({ ...values, id: `demo-${Date.now()}`, status: 'requested', createdAt: new Date().toISOString() });
        localStorage.setItem(reservationsKey, JSON.stringify(current));
      } catch { /* The success message still explains the demo behavior. */ }
      setNotice('Demo reservation saved in this browser; no restaurant received it.');
    }
    setSent(true);
    form.reset();
    setBusy(false);
  }

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    const summary = dishes.filter(dish => cart[dish.id]).map(dish => `${dish.name} × ${cart[dish.id]} ($${dish.price * cart[dish.id]})`).join('\n');
    setBusy(true);
    const request = { name: values.name, email: values.email, date: new Date(Date.now() + 86400000).toISOString().slice(0, 10), guests: 1, notes: `Online order enquiry\n${summary}\n${values.notes || ''}` };
    try {
      const response = await fetch(`${apiBase}/reservations`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(request) });
      if (!response.ok) throw new Error('API unavailable');
      setNotice('Order enquiry sent. This demo does not take payment.');
    } catch {
      setNotice('Demo order saved in this browser only. No payment was taken.');
    }
    setCart({});
    form.reset();
    setBusy(false);
  }

  const navItems: Array<[Page, string]> = [['home', 'Home'], ['menu', 'The menu'], ['story', 'Our story'], ['reserve', 'Reservations']];
  return <div className="dine-site">
    <header className="dine-header"><button className="dine-mobile-toggle" onClick={() => setMobileOpen(open => !open)} aria-label="Toggle navigation">{mobileOpen ? <X/> : <Menu/>}</button><button className="dine-brand" onClick={() => go('home')}><span className="dine-mark"><Utensils size={17}/></span><span>kenora<span>dine</span></span></button><nav className={mobileOpen ? 'dine-nav is-open' : 'dine-nav'}>{navItems.map(([id, label]) => <button key={id} className={page === id ? 'active' : ''} onClick={() => go(id)}>{label}</button>)}</nav><div className="dine-actions"><button className="dine-basket" onClick={() => go('cart')}><ShoppingBag size={16}/><span>Order online</span><b>{count}</b></button><button className="dine-reserve-cta" onClick={() => go('reserve')}>Reserve a table<ArrowRight size={15}/></button></div></header>

    <main className="dine-main">
      {page === 'home' && <>
        <section className="dine-hero"><img src={photo('photo-1517248135467-4c7edcad34c4', 1800)} alt="Warm, candlelit restaurant dining room"/><div className="dine-hero-shade"/><div className="dine-hero-copy"><span className="dine-eyebrow"><i/> A neighbourhood table in Toronto</span><h1>Good food.<br/><em>Better together.</em></h1><p>Seasonal plates, thoughtful pours, and a little more time around the table.</p><div><button className="dine-light-button" onClick={() => go('reserve')}>Find your seat<ArrowRight size={16}/></button><button className="dine-hero-link" onClick={() => go('menu')}>Explore the menu<ArrowRight size={14}/></button></div></div><span className="dine-hero-number">01 / 05</span></section>
        <section className="dine-intro"><span className="dine-index">01</span><div><span className="dine-eyebrow">OUR POINT OF VIEW</span><h2>A place to slow down<br/>and <em>stay a little longer.</em></h2><p>We believe the best meals aren’t rushed. Our kitchen follows the seasons, our wine list favours the unexpected, and there’s always room for one more at the table.</p><button className="dine-text-link" onClick={() => go('story')}>A little about us<ArrowRight size={15}/></button></div><div className="dine-stamp"><span>EST.</span><b>20<br/>18</b><span>TORONTO</span></div></section>
        <section className="dine-home-menu"><div><span className="dine-eyebrow">FROM OUR KITCHEN</span><h2>Made for the<br/><em>middle of the table.</em></h2></div><div className="dine-home-dishes">{dishes.slice(0, 3).map(dish => <article key={dish.id}><img src={photo(dish.image, 600)} alt={dish.name}/><div><span>{dish.category}</span><b>{dish.name}</b><small>${dish.price}</small></div></article>)}</div><button className="dine-text-link" onClick={() => go('menu')}>See the whole menu<ArrowRight size={15}/></button></section>
        <section className="dine-home-visit"><div><span className="dine-eyebrow">COME ON OVER</span><h2>Your new<br/><em>favourite corner.</em></h2><p>42 Ossington Ave, Toronto<br/>Tuesday–Sunday · 5pm till late</p><button className="dine-dark-button" onClick={() => go('reserve')}>Book a table<ArrowRight size={15}/></button></div><img src={photo('photo-1414235077428-338989a2e8c0', 1000)} alt="A table set for an intimate dinner"/></section>
      </>}

      {page === 'menu' && <section className="dine-menu-page"><div className="dine-page-heading"><span className="dine-eyebrow">02 / FROM OUR KITCHEN</span><h1>Seasonal, generous,<br/><em>made to be shared.</em></h1><p>Our menu follows the market and changes with the season.</p></div><div className="dine-filters">{['All', 'Small plates', 'Mains', 'Dessert'].map(item => <button key={item} className={category === item ? 'active' : ''} onClick={() => setCategory(item)}>{item}</button>)}</div><div className="dine-dish-grid">{filtered.map(dish => <article className="dine-dish" key={dish.id}><div className="dine-dish-photo"><img src={photo(dish.image, 750)} alt={dish.name}/>{dish.tag && <span>{dish.tag}</span>}<button onClick={() => change(dish.id, 1)} aria-label={`Add ${dish.name} to basket`}><Plus/></button></div><div className="dine-dish-heading"><div><span>{dish.category}</span><h2>{dish.name}</h2></div><b>${dish.price}</b></div><p>{dish.description}</p></article>)}</div><p className="dine-menu-note">Please let us know about dietary needs when you reserve. Menu availability may change.</p></section>}

      {page === 'reserve' && <section className="dine-reservation-page"><div className="dine-reservation-art"><img src={photo('photo-1414235077428-338989a2e8c0', 1300)} alt="A table set for dinner"/><div><span>GATHER WELL</span><b>KenoraDine<br/>Toronto</b></div></div><div className="dine-reservation-form-wrap"><span className="dine-eyebrow">03 / YOUR TABLE IS WAITING</span><h1>Make an evening<br/>of <em>it.</em></h1><p>Celebrating something or just getting together? We’ll take care of the details.</p><form className="dine-form" onSubmit={submitReservation}><label>Your name<input required minLength={2} name="name" placeholder="Alex Morgan" autoComplete="name"/></label><label>Email address<input required type="email" name="email" placeholder="you@example.com" autoComplete="email"/></label><div className="dine-form-row"><label>Date<input required name="date" type="date" min={new Date().toISOString().slice(0,10)}/></label><label>Party size<select name="guests" defaultValue="2">{[1,2,3,4,5,6,7,8].map(n => <option key={n} value={n}>{n} {n === 1 ? 'guest' : 'guests'}</option>)}</select></label></div><label>Anything we should know?<textarea name="notes" rows={3} placeholder="Optional note"/></label><button className="dine-dark-button" disabled={busy}>{busy ? 'Sending…' : sent ? 'Request received ✓' : 'Request a reservation'}<ArrowRight size={16}/></button><small>Demo only: if no backend is connected, requests stay in this browser.</small></form></div></section>}

      {page === 'story' && <section className="dine-story-page"><div><span className="dine-eyebrow">04 / OUR STORY</span><h1>Good things happen<br/><em>around a table.</em></h1><p>KenoraDine began with a simple idea: make a neighbourhood restaurant where dinner can take its time. We cook with the season, work with nearby growers, and save a place for everyone.</p><p>Come in for a quick glass or stay for the last course. We’ll make room.</p><button className="dine-dark-button" onClick={() => go('reserve')}>Come see us<ArrowRight size={16}/></button></div><figure><img src={photo('photo-1517248135467-4c7edcad34c4', 1100)} alt="Inside KenoraDine"/><figcaption>42 Ossington Ave · Toronto</figcaption></figure></section>}

      {page === 'cart' && <section className="dine-cart-page"><button className="dine-back" onClick={() => go('menu')}><ArrowLeft size={15}/> Back to the menu</button><div className="dine-page-heading"><span className="dine-eyebrow">05 / ORDER ENQUIRY</span><h1>A little something<br/><em>for the table.</em></h1><p>Send us your order enquiry. This demo doesn’t take payment or place a real order.</p></div>{count === 0 ? <div className="dine-empty"><ShoppingBag size={31}/><h2>Your basket is empty.</h2><p>Have a look through the menu and add a favourite.</p><button className="dine-dark-button" onClick={() => go('menu')}>Explore the menu<ArrowRight size={15}/></button></div> : <div className="dine-cart-layout"><div className="dine-cart-lines">{dishes.filter(dish => cart[dish.id] > 0).map(dish => <article key={dish.id}><img src={photo(dish.image, 180)} alt=""/><div><b>{dish.name}</b><span>${dish.price} each</span><div className="dine-qty"><button onClick={() => change(dish.id, -1)} aria-label="Remove one"><Minus size={13}/></button><span>{cart[dish.id]}</span><button onClick={() => change(dish.id, 1)} aria-label="Add one"><Plus size={13}/></button></div></div><strong>${dish.price * cart[dish.id]}</strong></article>)}</div><form className="dine-form dine-checkout" onSubmit={submitOrder}><span className="dine-eyebrow">SEND AN ORDER ENQUIRY</span><label>Your name<input required name="name" minLength={2} autoComplete="name"/></label><label>Email address<input required type="email" name="email" autoComplete="email"/></label><label>Note<textarea name="notes" rows={3} placeholder="Pickup or dietary requests"/></label><div className="dine-total"><span>Demo subtotal</span><b>${total.toFixed(2)}</b></div><button className="dine-dark-button" disabled={busy}>{busy ? 'Sending…' : 'Send order enquiry'}<ArrowRight size={15}/></button></form></div>}</section>}
    </main>

    <footer className="dine-footer"><button className="dine-brand" onClick={() => go('home')}><span className="dine-mark"><Utensils size={16}/></span><span>kenora<span>dine</span></span></button><span>Good food, good company. © 2026 KenoraDine</span><span><MapPin size={14}/> 42 Ossington Ave</span></footer>
    {notice && <div className="dine-toast" role="status"><Check size={16}/>{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><X size={14}/></button></div>}
  </div>;
}
