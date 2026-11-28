import { useMemo, useState, type FormEvent } from 'react';
import { ArrowRight, Activity, Check, CircleHelp, Clock3, Plus, Search, Shield, Sparkles, X } from 'lucide-react';
import { project } from './project';

type Item = { title: string; description: string; status: string };
const API = import.meta.env.VITE_API_URL || 'http://localhost:5115/api/v1';

export default function App() {
  const [items, setItems] = useState<Item[]>(project.cards.map(item => ({ ...item })));
  const [query, setQuery] = useState('');
  const [modal, setModal] = useState(false);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState<string[]>([]);
  const dashboard = String(project.kind) === 'dashboard';
  const commerce = String(project.kind) === 'commerce';
  const visible = useMemo(() => items.filter(item => (item.title + ' ' + item.description).toLowerCase().includes(query.toLowerCase()) && (filter === 'All' || item.status === filter)), [items, query, filter]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    const form = event.currentTarget;
    const values = new FormData(form);
    const entry = { title: String(values.get('title')), description: String(values.get('description')), status: String(values.get('status') || 'New') };
    try {
      const response = await fetch(`${API}/${project.name.replace('Kenora', '').toLowerCase()}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(entry) });
      if (!response.ok) throw new Error('API unavailable');
      setNotice('Saved to the project service.');
    } catch {
      setNotice('Saved in this browser demo. Connect the API to persist across devices.');
    }
    setItems(current => [entry, ...current]);
    setBusy(false);
    setModal(false);
    form.reset();
    window.setTimeout(() => setNotice(''), 4500);
  }
  function toggle(title: string) { setSelected(current => current.includes(title) ? current.filter(item => item !== title) : [...current, title]); }

  return <div className={`app ${project.kind}${dashboard ? ' dashboard' : ''}`}>
    <header className="top"><a className="brand" href="#top"><span className="logo">{project.name.slice(0, 1)}</span><span>{project.name}<small>by KenoraTech</small></span></a><nav><a href="#overview">Overview</a><a href="#workspace">{project.section}</a><a href="#about">About</a></nav><div className="topright"><span className="live"><i/> Demo workspace</span><button className="profile" aria-label="Account">KT</button></div></header>
    <main id="top">{dashboard && <aside className="sidebar"><span className="side-label">WORKSPACE</span><a className="side-active" href="#overview"><Activity size={16}/> Overview</a><a href="#workspace"><Sparkles size={16}/> {project.section}</a><a href="#about"><Shield size={16}/> Activity</a><div className="side-bottom"><CircleHelp size={16}/> Help centre</div></aside>}
      <div className="content" id="overview"><section className="hero"><div className="hero-text"><span className="kicker"><i/> {project.category.toUpperCase()} / KENORATECH</span><h1>{project.headline}</h1><p>{project.description}</p><div className="hero-actions"><button className="primary" onClick={() => setModal(true)}>{dashboard ? 'Create new' : commerce ? 'Explore collection' : 'Get started'} <ArrowRight size={16}/></button><a className="quiet-link" href="#workspace">{dashboard ? 'View workspace' : 'Learn more'} <ArrowRight size={14}/></a></div></div><div className="hero-art"><div className="art-orbit orbit-a"/><div className="art-orbit orbit-b"/><div className="art-core"><Sparkles size={34}/></div><div className="art-chip chip-a"><Check size={13}/> Thoughtfully made</div><div className="art-chip chip-b"><Activity size={13}/> {project.section}</div><span className="art-label">KT / 01</span></div></section>
        <section className="metrics" aria-label="Workspace summary"><div><span>{dashboard ? 'Active records' : 'Ways to get started'}</span><b>{String(items.length).padStart(2, '0')}</b><small><i className="green-dot"/> In this demo workspace</small></div><div><span>{dashboard ? 'Recently updated' : 'Made for people'}</span><b>{dashboard ? 'Today' : '01'}</b><small><Clock3 size={13}/> {dashboard ? 'Live demo data' : 'A considered experience'}</small></div><div><span>{dashboard ? 'Workspace status' : 'Your next step'}</span><b className="status-big">{dashboard ? 'All clear' : 'Starts here'}</b><small><Check size={13}/> {dashboard ? 'No action required' : 'Send us a request'}</small></div></section>
        <section className="workspace" id="workspace"><div className="section-head"><div><span className="kicker">{project.category.toUpperCase()} / 01</span><h2>{project.section}</h2><p>{project.description}</p></div><button className="outline" onClick={() => setModal(true)}><Plus size={15}/> {dashboard ? 'Add record' : commerce ? 'Add to shortlist' : 'Make a request'}</button></div>
          <div className="toolbar"><label className="search"><Search size={16}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder={`Search ${project.section.toLowerCase()}...`} aria-label={`Search ${project.section}`}/></label><div className="filters"><button className={filter === 'All' ? 'filter active' : 'filter'} onClick={() => setFilter('All')}>All</button><button className={filter === (items[0]?.status || '') ? 'filter active' : 'filter'} onClick={() => setFilter(items[0]?.status || '')}>{items[0]?.status || 'Recent'}</button></div></div>
          <div className={commerce ? 'cards product-cards' : 'cards'}>{visible.map((item, index) => <article className={selected.includes(item.title) ? 'record selected' : 'record'} key={item.title + index}><div className={`record-cover cover-${project.name.toLowerCase()}`} aria-hidden="true"><span>{project.name.slice(0, 2).toUpperCase()}</span><button className="select-button" onClick={() => toggle(item.title)} aria-label={selected.includes(item.title) ? 'Remove from saved' : 'Save item'}>{selected.includes(item.title) ? <Check size={16}/> : <Plus size={16}/>}</button></div><div className="record-body"><div className="record-top"><span className="pill">{project.category}</span><span className="record-status"><i/> {item.status}</span></div><h3>{item.title}</h3><p>{item.description}</p><button className="record-link" onClick={() => { toggle(item.title); setNotice(selected.includes(item.title) ? 'Removed from your list.' : 'Added to your list.'); }}>{commerce ? 'Save for later' : dashboard ? 'Open record' : 'Explore this option'} <ArrowRight size={14}/></button></div></article>)}</div>
          {visible.length === 0 && <div className="empty"><Search size={22}/><b>No matches yet</b><span>Try a different search or clear your filters.</span><button onClick={() => { setQuery(''); setFilter('All'); }}>Clear filters</button></div>}
        </section>
        <section className="bottom-cta" id="about"><div><span className="kicker">A LITTLE MORE HUMAN</span><h2>Have a question?<br/><em>We’re here to help.</em></h2><p>Tell us what you’re looking for. A real person from our team will get back to you.</p></div><button className="primary" onClick={() => setModal(true)}>Get in touch <ArrowRight size={16}/></button></section>
        <footer><a className="brand" href="#top"><span className="logo">K</span><span>KenoraTech<small>Thoughtful digital work</small></span></a><span>© 2025 {project.name}. Portfolio demonstration.</span><span className="footer-status"><i/> Built with care</span></footer>
      </div>
    </main>
    {notice && <div className="toast" role="status"><Check size={16}/>{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><X size={14}/></button></div>}
    {modal && <div className="overlay" onMouseDown={event => { if (event.target === event.currentTarget) setModal(false); }}><section className="modal"><button className="modal-close" onClick={() => setModal(false)} aria-label="Close"><X/></button><span className="kicker">{project.category.toUpperCase()} / GET STARTED</span><h2>Let’s make a good<br/><em>next step.</em></h2><p>Share a little context and our team will follow up.</p><form onSubmit={submit}><label>Your name<input required name="title" minLength={2} placeholder="Name or request title"/></label><label>A few details<textarea required name="description" minLength={5} placeholder="What can we help with?"/></label><label>Request type<select name="status"><option>New</option><option>Follow up</option><option>Priority</option></select></label><button className="primary full" disabled={busy}>{busy ? 'Sending…' : 'Send request'} <ArrowRight size={16}/></button></form><small className="privacy">Demo form. Do not enter sensitive personal or payment information.</small></section></div>}
  </div>;
}
