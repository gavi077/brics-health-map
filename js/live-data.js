const WEATHER_LIFETIME = 15 * 60 * 1000;
const RATE_LIFETIME = 60 * 60 * 1000;
const CBR_JSON = 'https://www.cbr-xml-daily.ru';
const moscowCalendar = new Intl.DateTimeFormat('sv-SE', {timeZone:'Europe/Moscow'});

export const moscowDay = () => moscowCalendar.format(new Date());

async function json(url) {
  const response = await fetch(url, {signal: AbortSignal.timeout(8500)});
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

const weatherCache = new Map();
const weatherRequests = new Map();

export async function currentWeather(lat, lon) {
  const key = `${lat},${lon}`;
  const cached = weatherCache.get(key);
  if (cached && Date.now() - cached.received < WEATHER_LIFETIME) return cached;
  if (!weatherRequests.has(key)) {
    const query = new URLSearchParams({latitude:lat, longitude:lon, current:'temperature_2m,weather_code', timezone:'auto'});
    const request = json(`https://api.open-meteo.com/v1/forecast?${query}`)
      .then(({current}) => {
        if (!Number.isFinite(current?.temperature_2m)) throw new Error('Missing temperature');
        const result = {...current, received:Date.now()};
        weatherCache.set(key, result);
        return result;
      }).catch(() => cached ? {...cached, stale:true} : null)
      .finally(() => weatherRequests.delete(key));
    weatherRequests.set(key, request);
  }
  return weatherRequests.get(key);
}

const rateSources = [
  async () => {
    let data = await json(CBR_JSON+'/daily_json.js');
    const today = moscowDay();
    if (data.Date.slice(0,10) > today) {
      const previous = data.PreviousDate?.slice(0,10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(previous) || previous > today) throw new Error('No effective CBR rate');
      data = await json(CBR_JSON+'/archive/'+previous.replaceAll('-','/')+'/daily_json.js');
    }
    const date = data.Date.slice(0,10);
    if (date > today) throw new Error('CBR rate not yet effective');
    const quotes = {RUB:1};
    for (const [code, {Value, Nominal}] of Object.entries(data.Valute)) quotes[code] = Nominal / Value;
    return {quotes, date, label:'Банк России / Bank of Russia', url:'https://www.cbr.ru/currency_base/daily/'};
  },
  async () => {
    const data = await json('https://open.er-api.com/v6/latest/USD');
    return {quotes:data.rates, date:new Date(data.time_last_update_unix*1000).toISOString().slice(0,10),
      label:'ExchangeRate-API', url:'https://www.exchangerate-api.com/'};
  }
];

const rateCache = new Map();
const rateRequests = new Map();
async function rateTable(index) {
  const cached = rateCache.get(index);
  if (cached && cached.checkedDay === moscowDay() && Date.now() - cached.received < RATE_LIFETIME) return cached;
  if (!rateRequests.has(index)) {
    const request = rateSources[index]().then(table => {
      const result = {...table, received:Date.now(), checkedDay:moscowDay()};
      rateCache.set(index, result);
      return result;
    }).catch(() => cached ? {...cached, stale:true} : null)
      .finally(() => rateRequests.delete(index));
    rateRequests.set(index, request);
  }
  return rateRequests.get(index);
}

export async function exchangeRate(from, to) {
  for (const index of [0,1]) {
    const table = await rateTable(index);
    const value = table?.quotes?.[to] / table?.quotes?.[from];
    if (Number.isFinite(value) && value > 0) return {value, ...table};
  }
  return null;
}
