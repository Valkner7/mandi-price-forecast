import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import { lang, t } from '../i18n';
import '../styles/dashboard.css';

const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;

export default function VoicePage() {
  const [text, setText] = useState('');
  const [state, setState] = useState(''); // '', 'listening', 'busy'
  const [error, setError] = useState('');
  const [audio, setAudio] = useState('');
  useEffect(() => () => { if (audio) URL.revokeObjectURL(audio); }, [audio]);

  async function ask(question) {
    if (!question.trim()) return;
    setState('busy'); setError(''); setAudio('');
    try {
      const res = await fetch(`/web/voice-advisory?${new URLSearchParams({ question, language: lang })}`, { method: 'POST' });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(typeof body.detail === 'string' ? body.detail : `Request failed (${res.status})`);
      }
      setAudio(URL.createObjectURL(await res.blob()));
    } catch (e) { setError(e.message); }
    setState('');
  }

  function listen() {
    const r = new Speech();
    r.lang = `${lang}-IN`;
    r.onresult = (e) => { const q = e.results[0][0].transcript; setText(q); ask(q); };
    r.onerror = (e) => { setError(`Microphone: ${e.error}`); setState(''); };
    r.onend = () => setState((s) => (s === 'listening' ? '' : s));
    setError(''); setState('listening'); r.start();
  }

  return (
    <>
      <Sidebar />
      <main className="voice">
        <h1>{t('Ask about a price')}</h1>
        <p>{t('Name a crop and a mandi.')} “Potato price in Rayya”</p>
        {Speech && (
          <button className={`mic ${state === 'listening' ? 'on' : ''}`} disabled={!!state} onClick={listen}>
            {t(state === 'listening' ? 'Listening…' : 'Speak')}
          </button>
        )}
        <div className="ask">
          <input aria-label={t('Ask about a price')} value={text} maxLength={500} onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !state && ask(text)} />
          <button className="btn" disabled={!!state} onClick={() => ask(text)}>{t('Ask')}</button>
        </div>
        <p role="status">{state === 'busy' && t('Getting advice…')}</p>
        {error && <p role="alert">{error}</p>}
        {audio && <audio controls autoPlay src={audio} />}
      </main>
    </>
  );
}
