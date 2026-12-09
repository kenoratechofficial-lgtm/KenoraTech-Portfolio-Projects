import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Activity, ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Check, ChevronDown,
  CircleHelp, ClipboardList, Clock3, Compass, Heart, LayoutDashboard, MapPin,
  Menu, Minus, Plus, Search, ShieldCheck, ShoppingBag, Sparkles, Trash2, X,
} from 'lucide-react';
import type { CSSProperties } from 'react';
import { project } from './project';
import './multi-page.css';

type Page = 'home' | 'catalog' | 'detail' | 'workspace' | 'cart' | 'contact';
type RecordItem = {
  id: string;
  title: string;
  description: string;
  status: string;
  createdAt?: string;
  metadata?: Record<string, unknown>;
};
type CartLine = { title: string; quantity: number };

const projectOrder = [
  'KenoraDine', 'KenoraIndustrial', 'KenoraEstates', 'KenoraAcademy', 'KenoraStay',
  'KenoraLaunch', 'KenoraLearn', 'KenoraProductLaunch', 'KenoraEvents', 'KenoraGrowth',
  'KenoraFashion', 'KenoraElectro', 'KenoraTradeCatalog', 'KenoraMart', 'KenoraHome',
  'KenoraCRM', 'KenoraStock', 'KenoraCare', 'KenoraProjects', 'KenoraCampus',
  'KenoraPulse', 'KenoraSpeed', 'KenoraSecure', 'KenoraBackup', 'KenoraSupport',
];
const layoutByProject: Record<string, string> = {
  KenoraAcademy: 'academy', KenoraEstates: 'property', KenoraIndustrial: 'industrial',
  KenoraStay: 'stay', KenoraEvents: 'events', KenoraGrowth: 'growth', KenoraLaunch: 'launch',
  KenoraLearn: 'learning', KenoraProductLaunch: 'product-launch', KenoraElectro: 'electro',
  KenoraFashion: 'fashion', KenoraHome: 'home-services', KenoraMart: 'market',
  KenoraTradeCatalog: 'trade', KenoraCampus: 'campus', KenoraCare: 'care', KenoraCRM: 'crm',
  KenoraProjects: 'projects', KenoraStock: 'stock', KenoraBackup: 'backup',
  KenoraPulse: 'pulse', KenoraSecure: 'secure', KenoraSpeed: 'speed', KenoraSupport: 'support',
};
const heroImageByProject: Record<string, string> = {
  KenoraIndustrial: 'hero-industrial',
  KenoraLaunch: 'hero-growth', KenoraLearn: 'hero-growth', KenoraProductLaunch: 'hero-growth',
  KenoraEvents: 'hero-growth', KenoraGrowth: 'hero-growth',
  KenoraFashion: 'hero-commerce', KenoraElectro: 'hero-commerce', KenoraTradeCatalog: 'hero-commerce',
  KenoraMart: 'hero-commerce', KenoraHome: 'hero-commerce',
  KenoraCRM: 'hero-operations', KenoraStock: 'hero-operations', KenoraCare: 'hero-operations',
  KenoraProjects: 'hero-operations', KenoraCampus: 'hero-operations',
  KenoraPulse: 'hero-technology', KenoraSpeed: 'hero-technology', KenoraSecure: 'hero-technology',
  KenoraBackup: 'hero-technology', KenoraSupport: 'hero-technology',
};
const catalogPhotoGroupByProject: Record<string, string> = {
  KenoraFashion: 'fashion', KenoraElectro: 'electro', KenoraMart: 'grocery',
  KenoraTradeCatalog: 'trade', KenoraEstates: 'estates', KenoraStay: 'stay',
};
const isDashboard = String(project.kind) === 'dashboard';
const isCommerce = String(project.kind) === 'commerce';
const isTraining = String(project.kind) === 'education';
const isTrade = String(project.name) === 'KenoraTradeCatalog';
const isCare = String(project.name) === 'KenoraCare';
const resourcePath = project.name.replace(/^Kenora/, '').toLowerCase();
const localPort = 5101 + Math.max(0, projectOrder.indexOf(project.name));
const apiBase = import.meta.env.VITE_API_URL ||
  (['localhost', '127.0.0.1'].includes(window.location.hostname)
    ? `http://localhost:${localPort}/api/v1`
    : `${window.location.origin}/api/v1`);
const endpoint = `${apiBase}/${resourcePath}`;
const storageKey = `kenoratech-demo:${project.name}:records:v2`;
const cartKey = `kenoratech-demo:${project.name}:cart:v1`;

function readPage(): Page {
  const page = new URLSearchParams(window.location.search).get('page');
  return ['home', 'catalog', 'detail', 'workspace', 'cart', 'contact'].includes(page || '')
    ? page as Page
    : 'home';
}

function makeSeeds(): RecordItem[] {
  return project.cards.map((item, index) => ({
    id: `sample-${index + 1}`,
    title: item.title,
    description: item.description,
    status: item.status,
    metadata: { sample: true },
  }));
}

function readSavedRecords(): RecordItem[] {
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (saved) return JSON.parse(saved) as RecordItem[];
  } catch { /* Storage can be disabled in a private browser session. */ }
  return makeSeeds();
}

function readCart(): CartLine[] {
  try {
    const saved = window.localStorage.getItem(cartKey);
    if (saved) return JSON.parse(saved) as CartLine[];
  } catch { /* Use an empty basket when local storage is unavailable. */ }
  return [];
}

function displayPrice(index: number) {
  return 24 + (index * 17) + (project.name.length % 9);
}

export default function App() {
  const [page, setPage] = useState<Page>(readPage);
  const [records, setRecords] = useState<RecordItem[]>(readSavedRecords);
  const [cart, setCart] = useState<CartLine[]>(readCart);
  const [activeItem, setActiveItem] = useState('');
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('All');
  const layout = layoutByProject[project.name] || 'studio';
  const heroImageName = heroImageByProject[project.name] || 'hero-business';
  const sharedHeroDir = import.meta.env.VITE_SHARED_HERO_DIR;
  const heroImageUrl = sharedHeroDir
    ? `${sharedHeroDir}/${heroImageName}.png`
    : `${import.meta.env.BASE_URL}portfolio-hero.png`;
  const catalogPhotoGroup = catalogPhotoGroupByProject[project.name];
  const sharedCatalogDir = import.meta.env.VITE_SHARED_CATALOG_DIR;
  const catalogPhotoUrl = (index: number) => {
    if (!catalogPhotoGroup) return undefined;
    const fileName = `catalog-${catalogPhotoGroup}-${(index % 4) + 1}.jpg`;
    return sharedCatalogDir
      ? `${sharedCatalogDir}/${fileName}`
      : `${import.meta.env.BASE_URL}portfolio-${fileName}`;
  };
  const quantity = cart.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = cart.reduce((sum, line) => {
    const index = project.cards.findIndex(card => card.title === line.title);
    return sum + displayPrice(Math.max(0, index)) * line.quantity;
  }, 0);

  useEffect(() => {
    const onPopState = () => setPage(readPage());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    try { window.localStorage.setItem(storageKey, JSON.stringify(records)); } catch { /* Optional demo persistence. */ }
  }, [records]);

  useEffect(() => {
    try { window.localStorage.setItem(cartKey, JSON.stringify(cart)); } catch { /* Optional demo persistence. */ }
  }, [cart]);

  useEffect(() => {
    let cancelled = false;
    fetch(endpoint)
      .then(async response => {
        if (!response.ok) throw new Error('API is not connected');
        return response.json() as Promise<{ data?: RecordItem[] }>;
      })
      .then(payload => {
        if (!cancelled && Array.isArray(payload.data) && payload.data.length) {
          const serverRecords = payload.data.map((record, index) => ({
            ...record,
            id: String(record.id || (record as RecordItem & { _id?: string })._id || `server-${index}`),
          }));
          setRecords(current => {
            const serverIds = new Set(serverRecords.map(item => item.id));
            return [...serverRecords, ...current.filter(item => !serverIds.has(item.id))];
          });
        }
      })
      .catch(() => { /* Static Cloudflare demos use browser storage instead. */ });
    return () => { cancelled = true; };
  }, []);

  const visibleRecords = useMemo(() => records.filter(item => {
    const matchesQuery = `${item.title} ${item.description}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (selectedStatus === 'All' || item.status === selectedStatus);
  }), [records, query, selectedStatus]);

  function go(next: Page, itemTitle?: string) {
    const url = new URL(window.location.href);
    url.searchParams.set('page', next);
    if (itemTitle) url.searchParams.set('item', itemTitle);
    else url.searchParams.delete('item');
    window.history.pushState({}, '', url);
    setPage(next);
    if (itemTitle) setActiveItem(itemTitle);
    setMobileNav(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function saveRecord(input: { title: string; description: string; status?: string; metadata?: Record<string, unknown> }) {
    const local: RecordItem = {
      id: `demo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title: input.title,
      description: input.description,
      status: input.status || 'New',
      metadata: input.metadata || {},
      createdAt: new Date().toISOString(),
    };
    try {
      const response = await fetch(endpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input),
      });
      if (!response.ok) throw new Error('API unavailable');
      const payload = await response.json() as { data?: { id?: string } };
      if (payload.data?.id) local.id = payload.data.id;
      setNotice('Request saved to the project service.');
    } catch {
      setNotice('Demo saved in this browser. It is not sent to a server.');
    }
    setRecords(current => [local, ...current]);
  }

  async function updateStatus(record: RecordItem) {
    const nextStatus = record.status === 'Done' ? 'In progress' : record.status === 'In progress' ? 'Done' : 'In progress';
    try {
      const response = await fetch(`${endpoint}/${encodeURIComponent(record.id)}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: nextStatus }),
      });
      if (!response.ok) throw new Error('API unavailable');
    } catch { /* Keep the standalone demo interactive. */ }
    setRecords(current => current.map(item => item.id === record.id ? { ...item, status: nextStatus } : item));
    setNotice(`Updated “${record.title}” to ${nextStatus}.`);
  }

  async function deleteRecord(record: RecordItem) {
    try {
      const response = await fetch(`${endpoint}/${encodeURIComponent(record.id)}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('API unavailable');
    } catch { /* Keep the standalone demo interactive. */ }
    setRecords(current => current.filter(item => item.id !== record.id));
    setNotice(`Removed “${record.title}”.`);
  }

  function addToCart(title: string) {
    setCart(current => {
      const existing = current.find(line => line.title === title);
      return existing
        ? current.map(line => line.title === title ? { ...line, quantity: line.quantity + 1 } : line)
        : [...current, { title, quantity: 1 }];
    });
    setNotice(isTrade ? 'Added to your quote list.' : 'Added to your basket.');
  }

  function changeQuantity(title: string, amount: number) {
    setCart(current => current.map(line => line.title === title
      ? { ...line, quantity: Math.max(0, line.quantity + amount) }
      : line).filter(line => line.quantity > 0));
  }

  async function handleContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setBusy(true);
    await saveRecord({
      title: String(values.get('subject') || values.get('name') || project.resource),
      description: String(values.get('message') || ''),
      status: 'New',
      metadata: {
        name: String(values.get('name') || ''),
        email: String(values.get('email') || ''),
        project: project.name,
        cart: page === 'cart' ? cart : undefined,
      },
    });
    if (page === 'cart') setCart([]);
    form.reset();
    setBusy(false);
  }

  const nav = [
    { id: 'home' as Page, label: 'Home', icon: Compass },
    { id: 'catalog' as Page, label: isDashboard ? project.section : isTraining ? 'Programs' : isCommerce ? 'Collection' : project.section, icon: isTraining ? BookOpen : isCommerce ? ShoppingBag : LayoutDashboard },
    { id: 'workspace' as Page, label: 'My activity', icon: ClipboardList },
    { id: 'contact' as Page, label: 'Contact', icon: CircleHelp },
  ];

  return <div className="mp-site" data-layout={layout} style={{ '--mp-accent': project.accent || '#5066dd' } as CSSProperties}>
    <header className="mp-header">
      <a className="mp-brand" href={`${import.meta.env.BASE_URL}`} onClick={event => { event.preventDefault(); go('home'); }}>
        <span className="mp-logo">{project.name.slice(0, 1)}</span><span>{project.name}<small>KENORATECH / DEMO</small></span>
      </a>
      <button className="mp-mobile-menu" onClick={() => setMobileNav(value => !value)} aria-label="Toggle navigation">{mobileNav ? <X/> : <Menu/>}</button>
      <nav className={mobileNav ? 'mp-nav is-open' : 'mp-nav'} aria-label="Main navigation">
        {nav.map(item => <a key={item.id} href={`?page=${item.id}`} className={page === item.id ? 'is-active' : ''} onClick={event => { event.preventDefault(); go(item.id); }}><item.icon size={16}/>{item.label}</a>)}
      </nav>
      <div className="mp-header-actions">
        {isCommerce && <button className="mp-cart-button" onClick={() => go('cart')}><ShoppingBag size={17}/><span>{isTrade ? 'Quote list' : 'Basket'}</span><b>{quantity}</b></button>}
        <button className="mp-primary mp-header-cta" onClick={() => go(isDashboard ? 'workspace' : 'contact')}>{isDashboard ? 'Open workspace' : 'Get started'}<ArrowRight size={16}/></button>
      </div>
    </header>

    <div className="mp-page-wrap">
      {isDashboard && <aside className="mp-rail"><span>WORKSPACE</span>{nav.map(item => <button key={item.id} className={page === item.id ? 'is-active' : ''} onClick={() => go(item.id)}><item.icon size={16}/><span>{item.label}</span></button>)}<div className="mp-rail-bottom"><ShieldCheck size={16}/><span>Demo workspace</span></div></aside>}
      <main className={isDashboard ? 'mp-main has-rail' : 'mp-main'}>
        {page === 'home' && <>
          <section className="mp-hero">
            <div className="mp-hero-copy"><span className="mp-eyebrow"><i/> {project.category} <b>/</b> KENORATECH</span><h1>{project.headline}</h1><p>{project.description}</p><div className="mp-hero-actions"><button className="mp-primary" onClick={() => go(isDashboard ? 'workspace' : 'catalog')}>{isDashboard ? 'Open dashboard' : isTraining ? 'Explore programs' : isCommerce ? 'Browse collection' : 'Explore'}<ArrowRight size={17}/></button><button className="mp-secondary" onClick={() => go('contact')}>Talk to our team<ArrowUpRight size={16}/></button></div><div className="mp-proof"><span><Check size={15}/> Thoughtfully built</span><span><Clock3 size={15}/> Ready when you are</span></div></div>
            <div className="mp-hero-art"><img className="mp-hero-photo" src={heroImageUrl} alt="" aria-hidden="true" fetchPriority="high"/><div className="mp-art-grid"/><div className="mp-art-card"><span className="mp-art-icon">{isDashboard ? <Activity size={24}/> : isTraining ? <BookOpen size={24}/> : isCommerce ? <ShoppingBag size={24}/> : <Sparkles size={24}/>}</span><small>{project.resource}</small><b>{String(records.length).padStart(2, '0')}</b><span className="mp-art-caption">{project.section}<ArrowUpRight size={15}/></span></div><div className="mp-art-orbit orbit-one"/><div className="mp-art-orbit orbit-two"/><div className="mp-art-stamp">KT<br/><small>PROJECT</small></div></div>
          </section>
          <section className="mp-statbar"><div><span>{project.resource}</span><b>{String(records.length).padStart(2, '0')}</b><small><i/> Live demo data</small></div><div><span>What you can do</span><b>{isDashboard ? 'Manage' : isCommerce ? 'Explore' : 'Discover'}</b><small>Designed around your needs</small></div><div><span>Next step</span><b>{isTraining ? 'Learn' : isCare ? 'Connect' : 'Start'}</b><small>Pick up right where you are</small></div></section>
          <section className="mp-feature-section"><div className="mp-section-heading"><div><span className="mp-eyebrow">A CLOSER LOOK / 01</span><h2>{isDashboard ? 'Your workspace, at a glance.' : isCommerce ? 'A few good places to start.' : isTraining ? 'A path that moves you forward.' : 'A better way to get things moving.'}</h2></div><button className="mp-text-link" onClick={() => go('catalog')}>View all<ArrowRight size={15}/></button></div><div className="mp-feature-grid">{project.cards.slice(0, 3).map((card, index) => {
            const photoUrl = catalogPhotoUrl(index);
            return <article className={`mp-feature-card card-${index + 1}${photoUrl ? ' has-photo' : ''}`} key={card.title} style={{ '--mp-delay': `${index * 75}ms` } as CSSProperties}>{photoUrl && <img className="mp-feature-photo" src={photoUrl} alt={card.title} loading="lazy"/>}<span className="mp-card-index">0{index + 1}</span><div className="mp-feature-symbol">{isDashboard ? <Activity/> : isTraining ? <BookOpen/> : isCommerce ? <ShoppingBag/> : index === 1 ? <MapPin/> : <Sparkles/>}</div><span className="mp-card-tag">{project.category}</span><h3>{card.title}</h3><p>{card.description}</p><button onClick={() => go('detail', card.title)} aria-label={`View ${card.title}`}>Explore details<ArrowRight size={15}/></button></article>;
          })}</div></section>
          <section className="mp-callout"><div><span className="mp-eyebrow">A GOOD PLACE TO BEGIN</span><h2>See how {project.name} can help.</h2><p>Explore the full {project.section.toLowerCase()} experience or send a request to the team.</p></div><button className="mp-primary" onClick={() => go('contact')}>Make an enquiry<ArrowRight size={16}/></button></section>
        </>}

        {page === 'catalog' && <section className="mp-content-page"><div className="mp-page-heading"><span className="mp-eyebrow">{project.category.toUpperCase()} / EXPLORE</span><h1>{project.section}</h1><p>{project.description}</p></div><div className="mp-toolbar"><label><Search size={17}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder={`Search ${project.section.toLowerCase()}`} aria-label="Search"/></label><span>{project.cards.length} curated options <ChevronDown size={15}/></span></div><div className="mp-catalog-grid">{project.cards.filter(card => `${card.title} ${card.description}`.toLowerCase().includes(query.toLowerCase())).map((card, index) => {
          const cardIndex = project.cards.findIndex(item => item.title === card.title);
          const photoUrl = catalogPhotoUrl(cardIndex);
          return <article className="mp-catalog-card" key={card.title} style={{ '--mp-delay': `${index * 75}ms` } as CSSProperties}><div className={`mp-catalog-visual visual-${index + 1}${photoUrl ? ' has-photo' : ''}`}>{photoUrl && <img className="mp-catalog-photo" src={photoUrl} alt={card.title} loading="lazy"/>}<span className="mp-catalog-number">0{cardIndex + 1}</span><span className="mp-catalog-emblem">{isTraining ? <BookOpen/> : isCommerce ? <ShoppingBag/> : isDashboard ? <Activity/> : <Sparkles/>}</span><span className="mp-catalog-category">{project.category}</span></div><div className="mp-catalog-copy"><span className="mp-card-tag">{card.status}</span><h2>{card.title}</h2><p>{card.description}</p><div className="mp-catalog-actions"><button className="mp-primary" onClick={() => isCommerce ? addToCart(card.title) : go('detail', card.title)}>{isCommerce ? isTrade ? 'Add to quote' : 'Add to basket' : 'View details'}<ArrowRight size={15}/></button><button className="mp-icon-button" onClick={() => go('detail', card.title)} aria-label={`More about ${card.title}`}><ArrowUpRight size={17}/></button></div></div></article>;
        })}</div>{project.cards.filter(card => `${card.title} ${card.description}`.toLowerCase().includes(query.toLowerCase())).length === 0 && <div className="mp-empty"><Search/><b>No results found</b><button onClick={() => setQuery('')}>Clear search</button></div>}</section>}

        {page === 'detail' && (() => {
          const card = project.cards.find(item => item.title === activeItem) || project.cards.find(item => item.title === new URLSearchParams(window.location.search).get('item')) || project.cards[0];
          const photoUrl = catalogPhotoUrl(project.cards.findIndex(item => item.title === card.title));
          return <section className="mp-detail-page"><button className="mp-back" onClick={() => go('catalog')}><ArrowLeft size={16}/> Back to {project.section}</button><div className="mp-detail-grid"><div className={`mp-detail-art${photoUrl ? ' has-photo' : ''}`}>{photoUrl && <img className="mp-detail-photo" src={photoUrl} alt={card.title}/>}<span className="mp-eyebrow">{project.category.toUpperCase()}</span><span className="mp-detail-index">{String(project.cards.findIndex(item => item.title === card.title) + 1).padStart(2, '0')}</span><div>{!photoUrl && <Sparkles size={56}/>}</div></div><div className="mp-detail-copy"><span className="mp-card-tag">{card.status}</span><h1>{card.title}</h1><p>{card.description}</p><p className="mp-detail-long">{project.description} Our team has shaped this experience to make the next step clearer, more useful and easier to complete.</p>{isCommerce && <b className="mp-price">{isTrade ? 'Request a quote' : `From $${displayPrice(project.cards.findIndex(item => item.title === card.title))}.00`}</b>}<div className="mp-detail-buttons"><button className="mp-primary" onClick={() => isCommerce ? addToCart(card.title) : go('contact')}>{isCommerce ? isTrade ? 'Add to quote list' : 'Add to basket' : isTraining ? 'Enquire about this program' : 'Make a request'}<ArrowRight size={16}/></button><button className="mp-secondary" onClick={() => go('contact')}>Ask us a question</button></div><div className="mp-detail-note"><Check size={16}/> Demo interaction — no real payment or sensitive data is collected.</div></div></div></section>;
        })()}

        {page === 'workspace' && <section className="mp-content-page"><div className="mp-page-heading mp-heading-row"><div><span className="mp-eyebrow">PERSONAL WORKSPACE / 02</span><h1>{isDashboard ? project.section : 'Your activity'}</h1><p>Review, update or remove items saved in this demo.</p></div><button className="mp-primary" onClick={() => go('contact')}><Plus size={16}/> Create new</button></div><div className="mp-workspace-summary"><div><span>Total items</span><b>{records.length}</b></div><div><span>In progress</span><b>{records.filter(item => /progress|open|new|requested/i.test(item.status)).length}</b></div><div><span>Completed</span><b>{records.filter(item => /done|complete|confirmed/i.test(item.status)).length}</b></div></div><div className="mp-toolbar"><label><Search size={17}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search saved items" aria-label="Search saved items"/></label><select value={selectedStatus} onChange={event => setSelectedStatus(event.target.value)} aria-label="Filter by status"><option>All</option>{Array.from(new Set(records.map(item => item.status))).map(status => <option key={status}>{status}</option>)}</select></div><div className="mp-record-list">{visibleRecords.map((record, index) => <article className="mp-record" key={record.id}><span className="mp-record-number">{String(index + 1).padStart(2, '0')}</span><div className="mp-record-main"><h3>{record.title}</h3><p>{record.description}</p><small><Clock3 size={13}/> {record.createdAt ? new Date(record.createdAt).toLocaleDateString() : 'Sample item'} · {project.resource}</small></div><span className="mp-status"><i/>{record.status}</span><div className="mp-record-actions"><button onClick={() => updateStatus(record)} title="Move status forward" aria-label={`Update ${record.title}`}><Check size={16}/></button><button onClick={() => deleteRecord(record)} title="Remove item" aria-label={`Delete ${record.title}`}><Trash2 size={16}/></button></div></article>)}</div>{visibleRecords.length === 0 && <div className="mp-empty"><ClipboardList/><b>No saved items match this view.</b><button onClick={() => { setQuery(''); setSelectedStatus('All'); }}>Reset filters</button></div>}<p className="mp-demo-note"><ShieldCheck size={15}/> Demo data is stored in this browser unless a MongoDB API is connected.</p></section>}

        {page === 'cart' && isCommerce && <section className="mp-content-page mp-cart-page"><button className="mp-back" onClick={() => go('catalog')}><ArrowLeft size={16}/> Continue browsing</button><div className="mp-page-heading"><span className="mp-eyebrow">{isTrade ? 'QUOTE BUILDER' : 'YOUR BASKET'} / 03</span><h1>{isTrade ? 'Build a quote request.' : 'Your collection.'}</h1><p>{isTrade ? 'Add the items you need and send our team a quote request.' : 'Review your selections, then send an order enquiry.'}</p></div>{cart.length === 0 ? <div className="mp-empty mp-cart-empty"><ShoppingBag size={34}/><b>Your list is empty.</b><p>Explore the collection to add an item.</p><button className="mp-primary" onClick={() => go('catalog')}>Browse collection<ArrowRight size={15}/></button></div> : <div className="mp-cart-grid"><div className="mp-cart-lines">{cart.map(line => { const i = Math.max(0, project.cards.findIndex(card => card.title === line.title)); return <article className="mp-cart-line" key={line.title}><div className="mp-cart-product-icon"><ShoppingBag/></div><div><b>{line.title}</b><span>{project.category}</span></div><div className="mp-quantity"><button onClick={() => changeQuantity(line.title, -1)} aria-label="Remove one"><Minus size={13}/></button><span>{line.quantity}</span><button onClick={() => changeQuantity(line.title, 1)} aria-label="Add one"><Plus size={13}/></button></div><strong>{isTrade ? 'Quote' : `$${(displayPrice(i) * line.quantity).toFixed(2)}`}</strong></article>; })}</div><form className="mp-checkout" onSubmit={handleContact}><span className="mp-eyebrow">SEND YOUR {isTrade ? 'QUOTE' : 'ORDER'} REQUEST</span><label>Your name<input required minLength={2} name="name" autoComplete="name"/></label><label>Email address<input required type="email" name="email" autoComplete="email"/></label><label>Notes<textarea name="message" placeholder="Anything we should know?" defaultValue={cart.map(line => `${line.title} × ${line.quantity}`).join('\n')}/></label><input type="hidden" name="subject" value={isTrade ? 'Trade quote request' : 'Online order enquiry'}/><div className="mp-cart-total"><span>{isTrade ? 'Items in quote' : 'Demo subtotal'}</span><b>{isTrade ? quantity : `$${subtotal.toFixed(2)}`}</b></div><button className="mp-primary" disabled={busy}>{busy ? 'Sending…' : isTrade ? 'Request quote' : 'Send order enquiry'}<ArrowRight size={16}/></button><small>No payment is taken in this portfolio demo.</small></form></div>}</section>}

        {page === 'contact' && <section className="mp-contact-page"><div className="mp-contact-intro"><span className="mp-eyebrow">LET’S MAKE A GOOD NEXT STEP</span><h1>Tell us what you have in mind.</h1><p>Share a few details and we’ll save your request to this demo workspace.</p><div className="mp-contact-points"><span><Check size={16}/> Clear next steps</span><span><Clock3 size={16}/> Takes about a minute</span><span><Heart size={16}/> Made for people</span></div><div className="mp-contact-card"><span>YOUR PROJECT</span><b>{project.name}</b><small>{project.category} · {project.resource}</small></div></div><form className="mp-contact-form" onSubmit={handleContact}><div className="mp-form-heading"><span className="mp-eyebrow">PROJECT ENQUIRY / 04</span><h2>Start a conversation</h2></div><label>Your name<input required minLength={2} name="name" placeholder="Name" autoComplete="name"/></label><label>Email address<input required type="email" name="email" placeholder="you@example.com" autoComplete="email"/></label><label>What can we help with?<input required name="subject" minLength={3} placeholder={`${project.resource} or a question`}/></label><label>A few details<textarea required name="message" minLength={8} placeholder="Tell us a little about what you need…" rows={5}/></label><button className="mp-primary" disabled={busy}>{busy ? 'Saving…' : 'Save demo request'}<ArrowRight size={16}/></button><small className="mp-privacy">Please don’t include passwords, payment details or sensitive health information.</small></form></section>}

        <footer className="mp-footer"><a className="mp-brand" href="?page=home" onClick={event => { event.preventDefault(); go('home'); }}><span className="mp-logo">{project.name.slice(0, 1)}</span><span>{project.name}<small>KENORATECH / DEMO</small></span></a><span>© 2026 {project.name}. Portfolio demonstration.</span><button onClick={() => go('contact')}>Get in touch<ArrowUpRight size={14}/></button></footer>
      </main>
    </div>

    {notice && <div className="mp-toast" role="status"><Check size={16}/>{notice}<button onClick={() => setNotice('')} aria-label="Dismiss notice"><X size={14}/></button></div>}
  </div>;
}
