import { lang, t } from '../i18n';
import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import { getMeta, postJSON } from '../api';
import { inr } from '../utils/format';
import '../styles/dashboard.css';
import '../styles/sell.css';

const SPOILAGE = { Potato: 3, Onion: 5, Tomato: 15 };
const blank = () => ({ name: '', transport: '', other: '', commission_pct: '', price_override: '' });
const num = (v) => Number(v || 0);

function Field({ label, value, onChange }) {
  return (
    <label>{t(label)}
      <input className="selector" type="number" inputMode="decimal" min="0" step="any"
        value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export default function SellPage({ mode }) {
  const [crop, setCrop] = useState('Potato');
  const [language, setLanguage] = useState(lang);
  const [mandis, setMandis] = useState([]);
  const [rows, setRows] = useState([blank(), blank()]);
  const [qty, setQty] = useState('20');
  const [store, setStore] = useState({ available: true, cost: '2', spoilage: '3', days: '7' });
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const profit = mode === 'profit';

  useEffect(() => {
    let live = true;
    getMeta(crop).then((m) => live && setMandis(m.mandis || [])).catch((e) => live && setError(e.message));
    return () => { live = false; };
  }, [crop]);
  // A result belongs to the inputs that produced it.
  useEffect(() => { setResult(null); setError(''); }, [mode, crop, language, rows, qty, store]);

  const edit = (i, key, v) => setRows(rows.map((r, j) => (j === i ? { ...r, [key]: v } : r)));
  const costs = (r) => ({
    transport: num(r.transport), other: num(r.other), commission_pct: num(r.commission_pct),
    price_override: r.price_override ? Number(r.price_override) : null,
  });

  async function submit() {
    const used = profit ? rows : rows.slice(0, 1);
    if (used.some((r) => !r.name)) { setError('Choose a mandi first.'); return; }
    setBusy(true); setError('');
    try {
      const base = { crop, language, quantity_qtl: num(qty) };
      setResult(profit
        ? await postJSON('/api/profit/compare', { ...base, mandis: rows.map((r) => ({ name: r.name, ...costs(r) })) })
        : await postJSON('/api/storage/plan', {
          ...base, ...costs(rows[0]), mandi: rows[0].name, storage_available: store.available,
          storage_cost_per_qtl_day: num(store.cost), spoilage_pct: num(store.spoilage), max_days: num(store.days),
        }));
    } catch (e) { setError(e.message); }
    setBusy(false);
  }

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main">
        <h1 className="page-title">{t(profit ? 'Where do you earn most?' : 'Sell today or store?')}</h1>
        <p>Onion, Potato and Tomato only. All money in ₹, quantity in quintals.</p>

        <section className="panel sell-grid">
          <label>{t('Crop')}
            <select className="selector" value={crop} onChange={(e) => {
              setCrop(e.target.value); setRows([blank(), blank()]);
              setStore({ ...store, spoilage: String(SPOILAGE[e.target.value]) });
            }}>{Object.keys(SPOILAGE).map((c) => <option key={c} value={c}>{t(c)}</option>)}</select>
          </label>
          <Field label="Quantity (quintals)" value={qty} onChange={setQty} />
          <label>Explanation language
            <select className="selector" value={language} onChange={(e) => setLanguage(e.target.value)}>
              <option value="en">English</option><option value="hi">हिन्दी</option><option value="pa">ਪੰਜਾਬੀ</option>
            </select>
          </label>
        </section>

        {(profit ? rows : rows.slice(0, 1)).map((r, i) => (
          <section className="panel sell-grid" key={i}>
            <label>{t('Mandi')}
              <select className="selector" value={r.name} onChange={(e) => edit(i, 'name', e.target.value)}>
                <option value="">Choose…</option>
                {mandis.map((m) => <option key={m}>{m}</option>)}
              </select>
            </label>
            <Field label="Transport (total)" value={r.transport} onChange={(v) => edit(i, 'transport', v)} />
            <Field label="Commission %" value={r.commission_pct} onChange={(v) => edit(i, 'commission_pct', v)} />
            <Field label="Other expenses (total)" value={r.other} onChange={(v) => edit(i, 'other', v)} />
            <Field label="Your price per quintal (optional)" value={r.price_override} onChange={(v) => edit(i, 'price_override', v)} />
            {profit && rows.length > 2 && <button className="selector" onClick={() => setRows(rows.filter((_, j) => j !== i))}>Remove mandi</button>}
          </section>
        ))}
        {profit && rows.length < 5 && <button className="selector" onClick={() => setRows([...rows, blank()])}>{t('Add mandi')}</button>}

        {!profit && (
          <section className="panel sell-grid">
            <label>Storage available
              <input type="checkbox" checked={store.available} onChange={(e) => setStore({ ...store, available: e.target.checked })} />
            </label>
            <Field label="Storage cost per quintal per day" value={store.cost} onChange={(v) => setStore({ ...store, cost: v })} />
            <Field label="Total spoilage % (assumed, edit it)" value={store.spoilage} onChange={(v) => setStore({ ...store, spoilage: v })} />
            <Field label="Longest storage (1–7 days)" value={store.days} onChange={(v) => setStore({ ...store, days: v })} />
          </section>
        )}

        <p><button className="selector sell-go" disabled={busy} onClick={submit}>{busy ? 'Calculating…' : t('Calculate earnings')}</button></p>
        {error && <p role="alert" className="sell-warn">{error}</p>}

        {result && (
          <section className="panel" aria-live="polite">
            <h2 className="panel-title" lang={language}>{result.explanation}</h2>
            {result.warnings.map((w) => <p className="sell-warn" key={w}>{w}</p>)}
            <div className="sell-scroll">
              <table className="sell-table">
                <thead><tr>
                  <th>{profit ? 'Mandi' : 'Choice'}</th><th>Price / quintal</th><th>Take home</th>
                  <th>{profit ? 'Forecast, day 7' : 'Uncertainty (±)'}</th>
                </tr></thead>
                <tbody>
                  {profit && result.mandis.map((m) => (
                    <tr key={m.name} className={m.name === result.best_mandi ? 'sell-best' : ''}>
                      <td>{m.name} (price of {m.latest_date})</td><td>{inr(m.today.price)}</td>
                      <td>{inr(m.today.net)}</td><td>{inr(m.forecast.at(-1).net)}</td>
                    </tr>
                  ))}
                  {!profit && result.days.map((d) => (
                    <tr key={d.day} className={d.day === result.recommended_day ? 'sell-best' : ''}>
                      <td>{d.day ? `Store ${d.day} day${d.day > 1 ? 's' : ''}` : `Sell now (price of ${result.latest_date})`}</td>
                      <td>{inr(d.price)}</td><td>{inr(d.net)}</td><td>{d.day ? inr(d.band) : 'none'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>Forecasts are estimates.{!profit && ' The uncertainty figure is a rough rule of thumb.'}</p>
          </section>
        )}
      </main>
    </div>
  );
}
