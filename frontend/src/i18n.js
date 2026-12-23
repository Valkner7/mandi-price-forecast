// English text is the key; values are [Hindi, Punjabi]. Missing keys stay in English.
let saved = 'en';
try { saved = localStorage.getItem('lang') || 'en'; } catch { /* storage blocked */ }
export const lang = saved;
export const setLang = (l) => { try { localStorage.setItem('lang', l); } catch { /* ignore */ } location.reload(); };
const D = {
  'Forecast': ['पूर्वानुमान', 'ਅਨੁਮਾਨ'], 'Nearby mandis': ['नज़दीकी मंडियाँ', 'ਨੇੜਲੀਆਂ ਮੰਡੀਆਂ'], 'Net profit': ['शुद्ध मुनाफ़ा', 'ਸ਼ੁੱਧ ਮੁਨਾਫ਼ਾ'],
  'Sell or store': ['बेचें या रखें', 'ਵੇਚੋ ਜਾਂ ਰੱਖੋ'], 'Trend board': ['रुझान बोर्ड', 'ਰੁਝਾਨ ਬੋਰਡ'], 'Mandi Bol': ['मंडी बोल', 'ਮੰਡੀ ਬੋਲ'],
  'Know the price before you leave the farm.': ['खेत से निकलने से पहले भाव जानें।', 'ਖੇਤੋਂ ਨਿਕਲਣ ਤੋਂ ਪਹਿਲਾਂ ਭਾਅ ਜਾਣੋ।'],
  'Mandi rates and 7-day forecasts for potato, onion and tomato in Punjab.': ['पंजाब में आलू, प्याज़ और टमाटर के मंडी भाव और 7 दिन का पूर्वानुमान।', 'ਪੰਜਾਬ ਵਿੱਚ ਆਲੂ, ਪਿਆਜ਼ ਅਤੇ ਟਮਾਟਰ ਦੇ ਮੰਡੀ ਭਾਅ ਅਤੇ 7 ਦਿਨਾਂ ਦਾ ਅਨੁਮਾਨ।'],
  'Check forecast': ['पूर्वानुमान देखें', 'ਅਨੁਮਾਨ ਦੇਖੋ'], 'Compare mandis': ['मंडियों की तुलना करें', 'ਮੰਡੀਆਂ ਦੀ ਤੁਲਨਾ ਕਰੋ'],
  'Biggest expected rises': ['सबसे बड़ी अनुमानित बढ़त', 'ਸਭ ਤੋਂ ਵੱਡਾ ਅਨੁਮਾਨਿਤ ਵਾਧਾ'], 'Mandi rates': ['मंडी भाव', 'ਮੰਡੀ ਭਾਅ'],
  'All': ['सभी', 'ਸਾਰੇ'], 'Potato': ['आलू', 'ਆਲੂ'], 'Onion': ['प्याज़', 'ਪਿਆਜ਼'], 'Tomato': ['टमाटर', 'ਟਮਾਟਰ'],
  'Decide where and when to sell': ['तय करें कहाँ और कब बेचें', 'ਤੈਅ ਕਰੋ ਕਿੱਥੇ ਅਤੇ ਕਦੋਂ ਵੇਚਣਾ ਹੈ'],
  'Where do you earn most?': ['सबसे ज़्यादा कमाई कहाँ?', 'ਸਭ ਤੋਂ ਵੱਧ ਕਮਾਈ ਕਿੱਥੇ?'], 'Sell today or store?': ['आज बेचें या रखें?', 'ਅੱਜ ਵੇਚੋ ਜਾਂ ਰੱਖੋ?'],
  'Crop': ['फ़सल', 'ਫ਼ਸਲ'], 'Quantity (quintals)': ['मात्रा (क्विंटल)', 'ਮਾਤਰਾ (ਕੁਇੰਟਲ)'], 'Mandi': ['मंडी', 'ਮੰਡੀ'], 'Transport (total)': ['ढुलाई (कुल)', 'ਢੋਆ-ਢੁਆਈ (ਕੁੱਲ)'],
  'Commission %': ['कमीशन %', 'ਕਮਿਸ਼ਨ %'], 'Other expenses (total)': ['अन्य खर्च (कुल)', 'ਹੋਰ ਖਰਚੇ (ਕੁੱਲ)'], 'Calculate earnings': ['कमाई निकालें', 'ਕਮਾਈ ਕੱਢੋ'], 'Add mandi': ['मंडी जोड़ें', 'ਮੰਡੀ ਜੋੜੋ'],
  'Price trend &amp; forecast': ['भाव का रुझान और पूर्वानुमान', 'ਭਾਅ ਦਾ ਰੁਝਾਨ ਅਤੇ ਅਨੁਮਾਨ'], 'Top gainers': ['सबसे ज़्यादा बढ़त', 'ਸਭ ਤੋਂ ਵੱਧ ਵਾਧਾ'],
  'Top losers': ['सबसे ज़्यादा गिरावट', 'ਸਭ ਤੋਂ ਵੱਧ ਗਿਰਾਵਟ'], 'Alerts': ['चेतावनियाँ', 'ਚੇਤਾਵਨੀਆਂ'], 'Map': ['नक्शा', 'ਨਕਸ਼ਾ'], 'Closest markets': ['सबसे नज़दीकी मंडियाँ', 'ਸਭ ਤੋਂ ਨੇੜਲੀਆਂ ਮੰਡੀਆਂ'],
  'Use my location': ['मेरी लोकेशन लें', 'ਮੇਰੀ ਲੋਕੇਸ਼ਨ ਵਰਤੋ'], 'Ask about a price': ['भाव पूछें', 'ਭਾਅ ਪੁੱਛੋ'], 'Speak': ['बोलें', 'ਬੋਲੋ'], 'Listening…': ['सुन रहे हैं…', 'ਸੁਣ ਰਹੇ ਹਾਂ…'],
  'Ask': ['पूछें', 'ਪੁੱਛੋ'], 'Getting advice…': ['सलाह ला रहे हैं…', 'ਸਲਾਹ ਲਿਆ ਰਹੇ ਹਾਂ…'], 'Name a crop and a mandi.': ['फ़सल और मंडी का नाम बताएँ।', 'ਫ਼ਸਲ ਅਤੇ ਮੰਡੀ ਦਾ ਨਾਮ ਦੱਸੋ।'],
};
export const t = (s) => D[s]?.[lang === 'hi' ? 0 : lang === 'pa' ? 1 : -1] || s;
