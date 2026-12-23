import { t } from '../i18n';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import Sidebar, { useTrends } from '../components/Sidebar';
import { inr } from '../utils/format';

const CROPS = ['All', 'Potato', 'Onion', 'Tomato'];
const TOOLS = [
  ['/forecast', 'See the next 7 days', 'Price forecast for your crop and mandi, with the reasons behind tomorrow’s move.'],
  ['/nearby', 'Find a mandi near you', 'Markets on a map, sorted by distance, with their latest recorded price.'],
  ['/profit', 'Compare your take-home', 'Subtract transport, commission and other costs for up to five mandis.'],
  ['/storage', 'Sell now or store', 'Weigh storage cost and spoilage against the forecast price.'],
];

const Change = ({ pct }) => (
  <span className={pct >= 0 ? 'up' : 'down'}>{pct >= 0 ? '▲' : '▼'} {Math.abs(pct).toFixed(1)}%</span>
);

export default function HomePage() {
  const { rows, loading, error } = useTrends();
  const [crop, setCrop] = useState('All');
  const shown = rows.filter((r) => crop === 'All' || r.crop === crop).slice(0, 8);
  const top = [...rows].sort((a, b) => b.pct_change - a.pct_change).slice(0, 3);
  const message = loading ? 'Loading prices…' : error ? `Prices could not load: ${error}. Check that the backend is running, then reload.` : '';

  return (
    <>
      <Sidebar />
      <section className="home-hero">
        <div>
          <h1>{t('Know the price before you leave the farm.')}</h1>
          <p>{t('Mandi rates and 7-day forecasts for potato, onion and tomato in Punjab.')}</p>
          <Link className="btn gold" to="/forecast">{t('Check forecast')}</Link>
          <Link className="btn ghost" to="/profit">{t('Compare mandis')}</Link>
        </div>
        <div className="board">
          <h2>{t('Biggest expected rises')}</h2>
          {message && <p>{message}</p>}
          {top.map((r) => (
            <div key={r.crop + r.mandi}>
              <span><b>{r.crop}</b><br />{r.mandi}</span>
              <span><b>₹{inr(r.latest_price)}</b>/qtl<br /><Change pct={r.pct_change} /></span>
            </div>
          ))}
        </div>
      </section>

      <main className="home">
        <h2>{t('Mandi rates')}</h2>
        <div className="tabs">
          {CROPS.map((c) => <button key={c} aria-pressed={c === crop} onClick={() => setCrop(c)}>{t(c)}</button>)}
        </div>
        {message && <p>{message}</p>}
        <div className="cards">
          {shown.map((r) => (
            <article key={r.crop + r.mandi}>
              <Change pct={r.pct_change} />
              <h3>{t(r.crop)}</h3>
              <p>{r.mandi}</p>
              <strong>₹{inr(r.latest_price)}<small>/qtl</small></strong>
              <p>Forecast ₹{inr(r.forecast_price)}</p>
            </article>
          ))}
        </div>

        <h2>{t('Decide where and when to sell')}</h2>
        <div className="cards">
          {TOOLS.map(([to, title, text]) => (
            <Link className="tool" key={to} to={to}><h3>{title}</h3><p>{text}</p></Link>
          ))}
        </div>
      </main>

      <footer className="foot">
        <b>Mandi Setu</b>
        <p>Forecasts are estimates, not guaranteed prices. Confirm the rate at your mandi before selling.</p>
      </footer>
    </>
  );
}
