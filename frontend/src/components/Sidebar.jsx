import { lang, setLang, t } from '../i18n';
// Site header: price ticker + top navigation (keeps the old name so pages need no changes).
import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { getTrends } from '../api';
import { inr } from '../utils/format';

const LINKS = [['/forecast', 'Forecast'], ['/nearby', 'Nearby mandis'], ['/profit', 'Net profit'], ['/storage', 'Sell or store']];

// One shared request for the ticker and home page; retried after a failure.
let cache;
export function useTrends() {
  const [state, setState] = useState({ rows: [], loading: true, error: '' });
  useEffect(() => {
    cache ||= getTrends().catch((e) => { cache = null; throw e; });
    cache.then((t) => setState({
      rows: Object.entries(t.crops).flatMap(([crop, list]) => list.map((r) => ({ crop, ...r }))),
      loading: false, error: '',
    })).catch((e) => setState({ rows: [], loading: false, error: e.message }));
  }, []);
  return state;
}

export default function Sidebar({ footer }) {
  const { rows } = useTrends();
  return (
    <header className="topbar">
      {rows.length > 0 && (
        <div className="ticker" aria-label="Latest recorded mandi prices">
          {rows.slice(0, 14).map((r) => (
            <span key={r.crop + r.mandi}>{r.crop}, {r.mandi} <b>₹{inr(r.latest_price)}</b></span>
          ))}
        </div>
      )}
      <nav className="navbar">
        <Link to="/" className="logo">Mandi Setu</Link>
        <div className="navlinks">
          {LINKS.map(([to, label]) => <NavLink key={to} to={to}>{t(label)}</NavLink>)}
          <a href="/trends-dashboard">{t('Trend board')}</a>
        </div>
        <select className="lang" aria-label="Language" value={lang} onChange={(e) => setLang(e.target.value)}>
          <option value="en">English</option><option value="hi">हिन्दी</option><option value="pa">ਪੰਜਾਬੀ</option>
        </select>
        <Link className="btn" to="/mandibol">{t('Mandi Bol')}</Link>
      </nav>
      {footer && <p className="note">{footer}</p>}
    </header>
  );
}
