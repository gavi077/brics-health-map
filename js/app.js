import {directions, countries, cities, regions, categories, organizations, news} from './data.js';
import {paths, projectPoint} from './geography.js';
import {profiles} from './profiles.js';
import {routes, regionContent} from './travel.js';
import {itineraryMap} from './route-map.js';
import {currentWeather, exchangeRate, moscowDay} from './live-data.js';
import {icons} from './icons.js';
import {mountHealthGlobeLogo} from './health-globe-logo/health-globe-logo.js';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const params = new URLSearchParams(location.search);
const siteRoot = new URL('../', import.meta.url);
const documentPath = location.pathname.slice(siteRoot.pathname.length);
const rootRelative = '../'.repeat(documentPath.split('/').length - 1) || './';
const segments = documentPath.split('/').filter(Boolean);
if (segments.at(-1) === 'index.html') segments.pop();
const assetPath = asset => rootRelative + 'assets/' + asset;
const backgroundUrl = asset => new URL('assets/' + asset, siteRoot).href;
const language = segments[0] === 'en' ? 'en' : 'ru';
if (['ru','en'].includes(segments[0])) segments.shift();
const english = language === 'en';
const tr = (ru, en) => english ? en : ru;
const local = items => items[english ? 1 : 0];
const locale = english ? 'en-GB' : 'ru-RU';
const page = segments[0] || 'home';
const detail = segments[1];
const name = tr('Международная оздоровительная карта','International Wellness Map');
const selectedFromPath = page === 'countries' ? detail : null;
const activeDirection = Object.hasOwn(directions, page) ? directions[page] : null;
const known = (records, key) => Object.hasOwn(records, key);
const countryCode = code => known(countries, code) ? code : '';
const regionCode = code => known(regions, code) ? code : '';
const startCountry = countryCode(selectedFromPath) || countryCode(params.get('country')) || 'ru';
const state = {
  country:startCountry, headerCountry:startCountry, region:regionCode(params.get('region')),
  city:0, zoom:{}, travelCategory:'', technologyCategory:'',
  routeIndex:Math.max(0, routes.findIndex(route => route.country === startCountry)),
};
const positions = Object.fromEntries(Object.entries(countries).map(([code, country]) => [code, projectPoint(country.coordinates)]));
const regionCenters = {america:[298,260],africa:[499,215],eurasia:[559,103],asia:[685,157]};
const sortedNews = [...news].sort((a,b) => b.date.localeCompare(a.date));
const flagCodes = Object.keys(countries).filter(code => !countries[code].additional);
const charter = 'https://healthcare-brics.com/wp-content/uploads/2024/06/ustav-koaliczii-zdorovya-briks.pdf';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let motionPaused = preference('motion') === 'off';
let brandLogo;
let flagHold = params.has('country') ? Date.now() + 30000 : 0;
const animations = () => !reducedMotion.matches && !motionPaused;
function preference(key, value) {
  try {
    if (value !== undefined) localStorage.setItem('wellness-map:'+key,value);
    return localStorage.getItem('wellness-map:'+key);
  } catch { return null; }
}
const directionsOrder = Object.keys(directions);
const icon = kind => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[kind]}</svg>`;
const flag = (code, attrs = '') => `<img class="flag" src="${assetPath('H01-F-' + code + '.svg')}" alt="" ${attrs}>`;
const escape = input => String(input ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
const capital = () => local(countries[state.headerCountry].city);
const path = (route = '', query = {}, lang = language) => {
  const clean = new URLSearchParams(Object.entries(query).filter(([, value]) => value));
  return `${rootRelative}${lang}/${route ? route.replace(/\/$/,'') + '/' : ''}${clean.size ? '?' + clean : ''}`;
};
const withCountry = (route, query = {}) => path(route, {country:state.country, ...query});
const official = (url, label = tr('Официальный источник','Official source')) => `<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
const dateLabel = date => new Intl.DateTimeFormat(locale, {day:'numeric', month:'short', year:'numeric',timeZone:'UTC'}).format(new Date(date.length === 10 ? `${date}T12:00Z` : date));
const pic = (asset, attrs = '') => `<img src="${assetPath(asset)}" alt="" ${attrs}>`;

document.documentElement.lang = language;
$('.skip').textContent = tr('К содержанию','Skip to content');
$('.dialog-close button').setAttribute('aria-label',tr('Закрыть','Close'));

function header() {
  brandLogo?.destroy();
  const flags = flagCodes.map(code => `<button class="flag-choice" type="button" data-country="${code}" aria-label="${local(countries[code].name)}" title="${local(countries[code].name)}">${flag(code)}</button>`).join('');
  $('#H01').innerHTML = `
    <div class="mast-brand">
      <a class="brand-mark" href="${path()}" aria-label="${name}">
        <span class="hgl-logo" aria-hidden="true">
          ${pic('health-globe-logo/poster.webp', 'class="hgl-logo__layer hgl-logo__poster" width="640" height="640" decoding="async"')}
        </span>
      </a>
      <div class="brand-copy">
        ${page === 'home' ? `<h1>${name}</h1>` : `<a class="brand-name" href="${path()}">${name}</a>`}
        <nav class="primary-nav" aria-label="${tr('Направления','Explore')}">
          ${directionsOrder.map(key=>`<a ${key===page?'aria-current="page"':''} data-route="${key}" href="${withCountry(key)}">${local(directions[key].short)}</a>`).join('')}
          <a data-route="routes" href="${withCountry('routes')}">${tr('Маршруты','Routes')}</a>
          <a data-route="news" href="${withCountry('news')}">${tr('Новости','News')}</a>
        </nav>
      </div>
    </div>
    <div class="mast-tools">
      <div class="flags">
        ${flags}
        <button type="button" class="country-picker" data-dialog="countries">${icon('globe')}${tr('Страны','Countries')}</button>
      </div>
      <strong class="head-country" id="head-country"></strong>
      <section id="H02" class="country-info" aria-label="${tr('Справочная информация о стране','Country information')}">
        <button type="button" data-dialog="time">${icon('clock')}<span>${tr('Мировое время','Local time')}<strong id="local-time"></strong></span></button>
        <button type="button" data-dialog="currency">${icon('currency')}<span>${tr('Курсы валют','Exchange rates')}<strong id="currency"></strong><small id="currency-date"></small></span></button>
        <button type="button" data-dialog="weather">${icon('weather')}<span>${tr('Погода','Weather')}<strong id="weather"></strong></span></button>
        <a id="local-news" href="${withCountry('news')}">${icon('news')}<span>${tr('Новости','News')}<strong id="news-country"></strong></span></a>
      </section>
      <div class="account-links">
        <button type="button" data-dialog="lang">${english ? 'EN':'RU'} ${icon('chevron')}</button>
        <a href="${path('account')}">${icon('person')}${tr('Кабинет','Workspace')}</a>
        <a href="${path('organizations/apply')}">${tr('Добавить организацию','Add an organisation')}</a>
        <button type="button" class="motion-button" data-motion aria-pressed="false"></button>
      </div>
    </div>
    <div class="ticker">
      <a class="ticker-label" href="${path('news')}">${tr('Новости БРИКС','BRICS news')}</a>
      <div class="ticker-window" tabindex="0"><div id="ticker-track" class="ticker-track"></div></div>
    </div>`;
  brandLogo = mountHealthGlobeLogo($('.brand-mark .hgl-logo'), {autoplay: animations()});
}

function searchControls(key) {
  const item = directions[key];
  const query = page === key ? escape(params.get('q')) : '';
  const category = params.get('category') || '';
  const choices = item.categories.map(id => `<button type="button" class="facet" data-category="${id}" aria-pressed="${page===key && id===category}">${local(categories[id])}</button>`).join('');
  return `<div class="panel-tools">
    <form class="search-form" role="search" data-search="${key}">
      <label>${icon('search')}<input type="search" name="q" value="${query}" placeholder="${key==='technologies'?tr('Страна, производитель, продукция','Country, manufacturer, product'):tr('Страна, регион, организация','Country, region, organisation')}" aria-label="${tr('Поиск по направлению','Search this section')}"></label>
      <button class="filter-toggle" type="button" aria-expanded="false">${icon('filters')}<span>${tr('Фильтры','Filters')}</span></button>
    </form>
    <div class="facets">${choices}</div>
    <div class="more-filters" hidden>
      <label>${tr('Страна','Country')} ${countrySelect('country', page===key ? params.get('country') || '' : '')}</label>
      <button type="button" class="small-button apply-filter">${tr('Применить','Apply')}</button>
    </div>
  </div>`;
}

const mapShapes = paths.map(([code, shape, region]) => `<path d="${shape}" data-area="${region}"
  ${code ? `class="mapped" data-country="${code}" tabindex="0" role="button" aria-label="${local(countries[code].name)}"` : 'aria-hidden="true"'}></path>`).join('');
const mapDots = Object.entries(positions).map(([code,[x,y]]) => `<g class="map-pin" data-country="${code}" aria-hidden="true" transform="translate(${x} ${y})"><circle class="pin-hit" r="13"/><circle class="pin-rim" r="6"/><circle class="pin-core" r="2.6"/></g>`).join('');

function geoMap(key, color = 'default', focus = '') {
  return `<div class="world-map map-${color}" data-map="${key}"${focus ? ` data-focus="${focus}"` : ''}>
    <svg viewBox="0 12 900 421" role="group" aria-label="${tr('Интерактивная карта мира','Interactive world map')}">
      <g class="map-grid" aria-hidden="true"><path d="M0 112H900M0 225H900M0 337H900M225 13V433M450 13V433M675 13V433"/></g>
      <g class="lands">${mapShapes}${mapDots}</g>
    </svg>
    <div class="map-controls">
      <button type="button" data-zoom="in" aria-label="${tr('Приблизить','Zoom in')}">+</button>
      <button type="button" data-zoom="out" aria-label="${tr('Отдалить','Zoom out')}">−</button>
      <button type="button" data-zoom="reset" aria-label="${tr('Вернуть масштаб','Reset zoom')}">↺</button>
    </div>
  </div>`;
}

function countryCard(key) {
  return `<aside class="country-card" data-profile="${key}"></aside>`;
}

function photo(asset, alt, classes = '', lazy = true) {
  return `<img class="${classes}" src="${assetPath(asset)}" alt="${escape(alt)}"${lazy?' loading="lazy"':''} decoding="async">`;
}

function routeVisual(route, expanded = false) {
  const title = local(route.title);
  return `<div class="travel-visual" id="${expanded?'route-map':'travel-map'}">
    ${itineraryMap(route,escape(title))}
    ${photo(route.image,title,'travel-image',false)}
  </div>`;
}

function routeCopy(route, expanded = false, inactive = false) {
  const title = local(route.title);
  const links = `<div class="route-links">
    ${!expanded ? `<a class="green-button" href="${path('routes/'+route.id)}">${tr('Открыть маршрут','Open itinerary')}</a>` : ''}
    <a class="small-button" href="${path('routes/'+route.id)}#route-map">${tr('Посмотреть на карте','View on map')}</a>
    <a class="route-country-link" href="${path('countries/'+route.country)}">${tr('Подробнее о стране','About this country')}</a>
  </div>`;
  return `<div class="travel-copy"${inactive?' inert':''}>
    <span class="card-meta">${flag(route.country)} ${local(countries[route.country].name)}</span>
    <h3>${title}</h3>
    <ol class="travel-stops">${route.places.map(place=>`<li>${place[english?3:2]}</li>`).join('')}</ol>
    <p>${local(route.description)}</p>
    ${expanded?`<p class="subtle">${tr('Схема показывает ориентиры. Условия посещения уточняйте у организаторов и на сайтах природных территорий.','The map shows points of interest. Check access conditions with operators and protected-area authorities.')}</p><p>${official(route.source,tr('Источник о местности','Destination source'))}</p>`:''}
    ${links}
  </div>`;
}

function routeCard(route, expanded = false) {
  return `<article class="travel-card${expanded?' route-expanded':''}">
    ${routeVisual(route,expanded)}
    ${routeCopy(route,expanded)}
  </article>`;
}

function world(key, expanded = false) {
  if (key === 'technologies') {
    return `<div class="world-split globe-split">
      <div class="globe-view">
        <div class="globe-stage">
          <iframe id="globe-embed" title="${tr('Интерактивный глобус','Interactive globe')}" src="${assetPath('bricks-globe.html')}?lang=${language}${animations()?'':'&amp;autoplay=0'}"></iframe>
        </div>
        <p class="world-note">${tr('Перетащите глобус и выберите точку страны.','Drag the globe and select a country marker.')}</p>
      </div>
      ${countryCard(key)}
    </div>
    <div class="globe-country-picker"><label>${tr('Страна на глобусе','Country on the globe')} ${countrySelect('globe-country', state.country, false)}</label></div>
    ${!expanded?'<div class="technology-preview" data-technology-preview></div>':''}`;
  }
  if (key === 'medical-tourism') {
    return `<div class="medical-map-wrap">${geoMap('medical','medical')}
      <p class="map-source">${official('https://www.naturalearthdata.com/downloads/50m-cultural-vectors/', 'Natural Earth 1:50m')}</p>
      <div data-region-information hidden></div>
      ${countryCard(key)}
    </div>
    <div class="region-grid">${Object.entries(regions).map(([id,region])=>`<button type="button" class="region-card" data-region="${id}" aria-pressed="false">${photo(region.image,'','',true)}<span>${local(region.name)}</span></button>`).join('')}</div>
    <p class="region-note">${tr('Евразия включает Европу, Россию, Кавказ, Турцию и Центральную Азию. Фильтр «Азия» охватывает остальные азиатские страны, включая Китай, Индию и страны Аравийского полуострова.','Eurasia covers Europe, Russia, the Caucasus, Türkiye and Central Asia. Asia covers the remaining Asian countries, including China, India and the Arabian Peninsula.')}</p>`;
  }
  return `<div class="travel-module">
    <article class="travel-card" data-travel-slides>
      ${routeVisual(routes[state.routeIndex])}
      <div class="travel-copy-stack">${routes.map((route,index)=>routeCopy(route,false,index!==state.routeIndex)).join('')}</div>
    </article>
    <div class="travel-controls">
      <button class="small-button" data-travel-move="-1" aria-label="${tr('Предыдущий маршрут','Previous itinerary')}">‹</button>
      <button class="small-button" type="button" data-travel-play aria-pressed="false"></button>
      <button class="small-button" data-travel-move="1" aria-label="${tr('Следующий маршрут','Next itinerary')}">›</button>
    </div></div>`;
}

function panel(key) {
  const item = directions[key];
  return `<section class="panel panel-${item.id.toLowerCase()}" id="${item.id}" aria-labelledby="${item.id}-title">
    <header class="panel-head"><span class="panel-symbol">${icon(item.icon)}</span><h2 id="${item.id}-title">${local(item.name)}</h2></header>
    <div class="photo-banner" style="--hero:url('${backgroundUrl(item.image)}')">
      <h3>${local(item.headline)}</h3><p>${local(item.caption)}</p>
      <a class="gold-button" data-route="${key==='wellness'?'routes':key}" href="${withCountry(key==='wellness'?'routes':key)}">${local(item.action)}</a>
    </div>
    ${searchControls(key)}
    ${world(key)}
  </section>`;
}

const featureRows = [
  ['map','Карта мира','World map','map'],['building','Каталог организаций','Organisation directory','organizations'],
  ['clipboard','Электронная анкета','Organisation form','organizations/apply'],['route','Оздоровительные маршруты','Wellness routes','routes'],
  ['heart','Медицинский туризм','Medical travel','medical-tourism'],['search','Поиск по карте','Search the directory','search'],
  ['language','Язык интерфейса','Language','lang'],['shield','Проверка и модерация','Verification and moderation','verification']
];

const topics = {
  cooperation:['Сотрудничество','Cooperation'], equipment:['Оборудование','Equipment'],
  technology:['Технологии','Technology'], wellness:['Оздоровление','Wellness'],
  tourism:['Туризм','Tourism'], medical:['Медицинский туризм','Medical travel'], eco:['Экопродукция','Ecological products'],
};
const eventDate = item => item.eventDate || item.date;
const newsRoute = item => path((item.type==='event'?'events/':'news/')+item.slug);

function newsCard(item) {
  return `<article class="news-card"><div class="card-meta"><time datetime="${item.date}">${dateLabel(item.date)}</time>
    <span>${local(countries[item.country].name)}</span>${item.topic?`<span>${local(topics[item.topic])}</span>`:''}</div>
    <h3><a href="${newsRoute(item)}">${local(item.title)}</a></h3>
    ${item.summary?`<p>${local(item.summary)}</p>`:''}
    ${item.eventDate && (item.eventDate!==item.date || item.end)?`<p>${tr('Событие','Event')} · ${dateLabel(item.eventDate)}${item.end?` – ${dateLabel(item.end)}`:''}</p>`:''}
    <p>${official(item.href,item.source)}</p></article>`;
}

function home() {
  const today = moscowDay();
  const upcoming = news.filter(item=>item.type==='event' && (item.end || eventDate(item)) >= today).sort((a,b)=>eventDate(a).localeCompare(eventDate(b)));
  return `<div class="modules">${directionsOrder.map(panel).join('')}</div>
  <section class="news-strip" aria-labelledby="headline-news">
    <div class="section-title"><h2 id="headline-news">${tr('Новости и события БРИКС','BRICS news and events')}</h2><a href="${path('news')}">${tr('Все публикации','All stories')}</a></div>
    <div class="news-columns">
      ${sortedNews.filter(item=>item.type!=='event').slice(0,2).map(newsCard).join('')}
      <article class="news-card event-highlight"><div class="card-meta">${icon('calendar')}${tr('Ближайшие мероприятия','Upcoming events')}</div>
      ${upcoming.length ? `<h3><a href="${path('events/'+upcoming[0].slug)}">${local(upcoming[0].title)}</a></h3><p>${dateLabel(eventDate(upcoming[0]))}</p>` : `<p>${tr('Новых анонсов пока нет.','There are no upcoming listings yet.')}</p>`}
      <a href="${path('events')}">${tr('Календарь событий','Events calendar')}</a></article>
    </div>
  </section>`;
}

function footer() {
  $('#footer').innerHTML = `<nav id="D01" aria-label="${tr('Сервисы карты','Platform services')}" class="features">
  ${featureRows.map(([symbol,ru,en,route])=>route==='lang' ? `<button type="button" data-dialog="lang">${icon(symbol)}<span>${tr(ru,en)}</span></button>` : `<a data-route="${route}" href="${withCountry(route)}">${icon(symbol)}<span>${tr(ru,en)}</span></a>`).join('')}</nav>
  <div class="footnote"><a href="${path('about')}">${tr('О проекте','About the project')}</a><span>${name}</span><button type="button" class="footer-help" data-assistant="open">${tr('Помощник','Guide')}</button><a href="${path('verification')}">${tr('Источники и проверка','Sources and verification')}</a></div>`;
}

function subhead(title, description = '', headlineImage = '') {
  return `<div class="page-heading${headlineImage?' page-photo':''}"${headlineImage?` style="--hero:url('${backgroundUrl(headlineImage)}')"`:''}>
    <a class="back-link" href="${path()}">${tr('Главная','Home')}</a>
    <h1>${title}</h1>${description?`<p>${description}</p>`:''}
  </div>`;
}

function countrySelect(field, selected = '', includeAll = true) {
  return `<select name="${field}">${includeAll?`<option value="">${tr('Все страны','All countries')}</option>`: ''}${Object.entries(countries).map(([code,item]) => `<option value="${code}"${code===selected?' selected':''}>${local(item.name)}</option>`).join('')}</select>`;
}
function productVisual(item) {
  const visual = item.visual || ({mindray:'monitor','arkray-india':'workbench'}[item.slug]);
  return visual ? `<figure class="product-figure">${photo('photos/product-'+visual+'.webp','')}
    <figcaption>${tr('Тематическая иллюстрация','Illustration')}</figcaption></figure>` : '';
}

function cards(items) {
  return items.length ? items.map(item=>`<article class="list-card">${productVisual(item)}
    <div class="card-meta">${flag(item.country)} ${local(countries[item.country].name)}</div>
    <h3><a href="${path('organizations/'+item.slug)}">${escape(item.name)}</a></h3>
    <p>${escape(local(item.description))}</p><small>${escape(item.city)}</small></article>`).join('') :
    `<p class="empty-state">${tr('По этим условиям пока нет подтверждённых записей. Измените фильтры или выберите другую страну.','There are no sourced listings matching these filters. Try changing the filters or country.')}</p>`;
}

function organizationList(key) {
  const q = (params.get('q') || '').toLocaleLowerCase(locale).trim();
  const cat = params.get('category');
  const country = params.get('country');
  const region = regionCode(params.get('region'));
  return organizations.filter(item => {
    const subject = [item.name,item.city,...countries[item.country].name,...item.description,...Object.values(item.areas).flat().flatMap(tag=>categories[tag] || [])].join(' ').toLocaleLowerCase(locale);
    return (!key || item.areas[key]) && (!cat || (key ? item.areas[key].includes(cat) : Object.values(item.areas).flat().includes(cat))) &&
      (!country || item.country===country) && (!region || countries[item.country].region===region) &&
      q.split(/\s+/).every(word => subject.includes(word));
  });
}

function directionPage(key) {
  const item = directions[key];
  const records = organizationList(key);
  return `<article class="interior">
    ${subhead(local(item.name),local(item.caption),item.image)}
    <div class="directory-layout"><section class="directory-geo" aria-label="${tr('География направления','Explore the geography')}">${world(key,true)}</section>
    <section class="directory-results"><h2>${tr('Каталог','Directory')}</h2>${searchControls(key)}<div class="card-list">${cards(records)}</div>${key==='wellness'?`<a class="text-link" href="${withCountry('routes', {category:params.get('category')})}">${tr('Оздоровительные маршруты','Wellness routes')}</a>`:''}</section></div></article>`;
}

function directory() {
  const filtered = organizationList();
  const title = page==='search' ? tr('Поиск по карте','Search the directory') : tr('Каталог организаций','Organisation directory');
  return `<article class="interior">${subhead(title)}<form class="directory-filter" action="${path(page)}"><label>${tr('Название, страна или город','Name, country or city')}<input type="search" name="q" value="${escape(params.get('q'))}"></label><label>${tr('Страна','Country')}${countrySelect('country',params.get('country'))}</label><button class="green-button">${tr('Найти','Search')}</button></form>
  <div class="card-list broad">${cards(filtered)}</div></article>`;
}

function profile(item) {
  const schema = document.createElement('script');
  schema.type = 'application/ld+json';
  schema.textContent = JSON.stringify({'@context':'https://schema.org','@type':'Organization', name:item.name, url:item.source});
  document.head.append(schema);
  return `<article class="interior">${subhead(escape(item.name),escape(item.city))}
    <section class="text-page"><div class="card-meta">${flag(item.country)} <a href="${path('countries/'+item.country)}">${local(countries[item.country].name)}</a></div>
    <p>${local(item.description)}</p>${productVisual(item)}<ul>${Object.keys(item.areas).map(key=>`<li><a href="${path(key,{country:item.country})}">${local(directions[key].name)}</a></li>`).join('')}</ul>
    <p>${official(item.source)}${item.product ? ` · ${official(item.product,tr('Фото и каталог производителя','Product photos and catalogue'))}` : ''}</p><p class="subtle">${tr('Сведения приведены по открытым материалам организации.','Information comes from the organisation’s published materials.')}</p></section></article>`;
}

function countryPage(code) {
  if (!countryCode(code)) return mapPage();
  const info = countries[code];
  const content = profiles[code];
  const listings = organizations.filter(item=>item.country===code);
  const ownRoutes = routes.filter(route=>route.country===code);
  const ownNews = sortedNews.filter(item=>item.country===code);
  const sections = {wellness:'country-wellness',technologies:'country-technology','medical-tourism':'country-medicine'};
  const nav = directionsOrder.map(key=>`<a href="#${sections[key]}">${icon(directions[key].icon)}${local(directions[key].name)}</a>`).join('');
  return `<article class="interior country-page">
    <div class="country-lead">
      ${subhead(`${flag(code)} ${local(info.name)}`,`${tr('Столица','Capital')} · ${local(info.city)}${info.additional?` · ${tr('Международный каталог','International directory')}`:''}`)}
      <p>${local(content.description)}</p><nav class="country-destinations" aria-label="${tr('Разделы страны','Country sections')}">${nav}<a href="#country-news">${icon('news')}${tr('Новости и сотрудничество','News and cooperation')}</a></nav>
    </div>
    <div class="country-intro">
      <figure class="country-hero">${photo(content.photo,local(content.landmark),'',false)}<figcaption>${local(content.landmark)} · ${tr('Иллюстрация','Illustration')}</figcaption></figure>
      ${geoMap('country-page','default',code)}
    </div>
    ${directionsOrder.map(key=>`<section class="page-group" id="${sections[key]}"><h2>${local(directions[key].name)}</h2>
      <nav class="country-destinations" aria-label="${local(directions[key].name)}">${directions[key].categories.map(tag=>`<a href="${path(key==='wellness' && tag!=='resort'?'routes':key,{country:code,category:tag})}">${local(categories[tag])}</a>`).join('')}${key==='wellness'?`<a href="${path('routes',{country:code})}">${tr('Все маршруты','All itineraries')}</a>`:''}</nav>
      ${key==='wellness'?`<div class="card-list broad">${ownRoutes.map(routeTile).join('')}</div>`:''}
      ${key==='medical-tourism'?`<p>${local(content.medical)}</p>`:''}
      ${listings.some(item=>item.areas[key])?`<div class="card-list broad">${cards(listings.filter(item=>item.areas[key]))}</div>`:''}
    </section>`).join('')}
    <section class="page-group" id="country-news"><h2>${tr('Новости и сотрудничество','News and cooperation')}</h2>
      <div class="card-list broad">${ownNews.length?ownNews.map(newsCard).join(''):`<p class="empty-state">${tr('Для этой страны пока нет публикаций в ленте.','The feed has no stories for this country yet.')}</p>`}</div>
      <nav class="country-destinations"><a href="${path('news',{country:code})}">${tr('Новости страны','Country news')}</a><a href="${path('events',{country:code})}">${tr('Мероприятия','Events')}</a></nav>
    </section></article>`;
}

function mapPage() {
  return `<article class="interior">${subhead(tr('Карта мира','World map'))}
    <div class="directory-layout"><section class="directory-geo">${geoMap('world')}${countryCard('world')}</section>
      <section class="directory-results"><h2>${tr('Страны','Countries')}</h2><div class="country-list">${countryLinks()}</div></section></div></article>`;
}

function newsPage() {
  const item = detail && sortedNews.find(record=>record.slug===detail);
  if (item) return `<article class="interior">${subhead(local(item.title))}<div class="text-page">
    <p>${flag(item.country)} ${local(countries[item.country].name)} · ${tr('Опубликовано','Published')} ${dateLabel(item.date)}</p>
    ${item.eventDate ? `<p>${tr('Событие','Event')} · ${dateLabel(item.eventDate)}${item.end?` – ${dateLabel(item.end)}`:''}</p>` : ''}
    ${item.summary?`<p>${local(item.summary)}</p>`:''}
    <p>${official(item.href,tr('Читать оригинал','Read the original'))} · ${item.source}</p></div></article>`;
  const category = page==='events' ? 'event' : (params.get('type') || '');
  const country = countryCode(params.get('country'));
  const topic = known(topics,params.get('topic')) ? params.get('topic') : '';
  const entries = sortedNews.filter(item=>(!category || item.type===category)&&(!country || item.country===country)&&(!topic || item.topic===topic));
  if (category==='event') entries.sort((a,b)=>eventDate(b).localeCompare(eventDate(a)));
  return `<article class="interior">${subhead(page==='events'?tr('Международные мероприятия','International events'):tr('Новости и события БРИКС','BRICS news and events'))}
  <nav class="news-nav">
    ${[['','Все новости','All news'],['industry','Отраслевые','Industry news'],['partner','Новости партнёров','Partner news'],['event','Мероприятия','Events']].map(([key,ru,en])=>`<a ${key===category?'aria-current="page"':''} href="${key==='event'?path('events',{country}):path('news',{country,type:key})}">${tr(ru,en)}</a>`).join('')}
  </nav>
  <form class="directory-filter" action="${path(page)}">
    ${category && page==='news'?`<input type="hidden" name="type" value="${escape(category)}">`:''}
    <label>${tr('Страна','Country')}${countrySelect('country',country)}</label>
    <label>${tr('Тематика','Topic')}<select name="topic"><option value="">${tr('Все темы','All topics')}</option>${Object.entries(topics).map(([id,title])=>`<option value="${id}"${topic===id?' selected':''}>${local(title)}</option>`).join('')}</select></label>
    <button class="green-button">${tr('Применить','Apply')}</button>
  </form>
  <div class="card-list broad">${entries.length?entries.map(newsCard).join(''):`<p class="empty-state">${tr('Подтверждённых публикаций пока нет.','There are no sourced listings yet.')}</p>`}</div></article>`;
}

function routeTile(route) {
  return `<article class="list-card route-tile">${photo(route.image,local(route.title))}
    <div class="card-meta">${flag(route.country)} ${local(countries[route.country].name)}</div>
    <h3><a href="${path('routes/'+route.id)}">${local(route.title)}</a></h3><p>${local(route.description)}</p></article>`;
}

function routesPage() {
  const selected = routes.find(route=>route.id===detail);
  if (selected) return `<article class="interior">${subhead(local(selected.title))}
    <nav class="country-destinations"><a href="${path('routes',{country:selected.country})}">${tr('Маршруты страны','Itineraries in this country')}</a></nav>
    ${routeCard(selected,true)}</article>`;
  const country = countryCode(params.get('country'));
  const category = params.get('category');
  const results = routes.filter(route=>(!country || route.country===country) && (!['resort','nature'].includes(category) || route.type===category));
  return `<article class="interior">${subhead(tr('Оздоровительные маршруты','Wellness routes'),tr('Горные тропы, природные места и курортные направления.','Mountain paths, natural places and resort destinations.'),'A01-G01-hero-landscape.webp')}
    <form class="directory-filter" action="${path('routes')}"><label>${tr('Страна','Country')}${countrySelect('country',country)}</label>
      <label>${tr('Категория','Category')}<select name="category"><option value="">${tr('Все маршруты','All itineraries')}</option>${['resort','nature'].map(id=>`<option value="${id}"${id===category?' selected':''}>${local(categories[id])}</option>`).join('')}</select></label>
      <button class="green-button">${tr('Показать','Show')}</button></form>
    <div class="card-list broad">${results.length?results.map(routeTile).join(''):`<p class="empty-state">${tr('Для этой категории пока нет маршрутов.','No routes are listed in this category yet.')}</p>`}</div></article>`;
}

const draftKey = 'wellness-map:organisation-draft';
function application() {
  return `<article class="interior">${subhead(tr('Анкета организации','Organisation form'),tr('Подготовьте черновик с открытыми сведениями об организации. Он хранится в этом браузере.','Prepare a draft with publicly shareable organisation information. It is stored in this browser.'))}
    <form id="apply-form" class="application">
      <label>${tr('Название организации','Organisation name')}<input name="organization" required maxlength="160" autocomplete="organization"></label>
      <label>${tr('Страна','Country')}${countrySelect('country')}</label>
      <label>${tr('Официальный сайт','Official website')}<input name="website" required type="url" autocomplete="url" placeholder="https://"></label>
      <label>${tr('Направление','Section')}<select name="direction">${directionsOrder.map(key=>`<option value="${key}">${local(directions[key].name)}</option>`).join('')}</select></label>
      <label>${tr('Описание услуг','Public service description')}<textarea name="description" rows="5" maxlength="1600"></textarea></label>
      <div class="form-actions"><button class="green-button" type="submit">${tr('Сохранить черновик','Save draft')}</button><button type="button" class="small-button" id="download-draft">${tr('Скачать анкету','Download draft')}</button></div>
      <output id="draft-status" aria-live="polite"></output>
    </form>
  </article>`;
}

function textPage() {
  if (page==='account') return `<article class="interior">${subhead(tr('Кабинет организации','Organisation workspace'))}<section class="text-page">
    <p>${tr('Здесь доступна подготовка локального черновика анкеты. Учётные записи и подача в каталог появятся после подключения модерации.','You can prepare a local draft. Accounts and directory submissions will open when the moderation service is connected.')}</p>
    <a class="green-button" href="${path('organizations/apply')}">${tr('Открыть анкету','Open organisation form')}</a></section></article>`;
  if (page==='verification') return `<article class="interior">${subhead(tr('Проверка и модерация','Verification and moderation'))}<section class="text-page">
    <p>${tr('Карточки связывают организации с их официальными страницами. Статус медицинских лицензий подтверждается отдельно по реестрам соответствующей юрисдикции.','Listings link to official organisation pages. Medical licensing is checked separately using the relevant jurisdiction’s registers.')}</p>
    <p>${tr('Материалы раздела новостей сопровождаются ссылками на оригиналы. Фотографии баннеров и региональных карточек иллюстрируют географию и типы мест.','News cards link to their original publications. Banner and regional photographs illustrate geography and types of places.')}</p>
    <p>${official('https://www.naturalearthdata.com/', 'Natural Earth')} · ${official('https://open-meteo.com/', 'Open-Meteo')} · ${official('https://www.cbr.ru/currency_base/daily/','Банк России')}</p></section></article>`;
  return `<article class="interior">${subhead(tr('О проекте','About the project'))}<section class="text-page">
    <p>${tr('Международная оздоровительная карта объединяет курортные направления, технологии здоровья и медицинские организации.','The International Wellness Map brings together wellness destinations, health technology and medical organisations.')}</p>
    <p>${tr('В новостях и географических разделах освещаются открытые материалы о БРИКС, Коалиции здоровья БРИКС и отраслевом сотрудничестве.','The news and geography sections cover published resources about BRICS, the BRICS Healthcare Coalition and sector cooperation.')}</p>
    <h2>${tr('Концепция каталога','Directory principles')}</h2>
    <p>${tr('Положения Устава Коалиции о доступности оздоровительных практик (2.1–2.2), взаимодействии с производителями (2.3 и 2.5), национальных ремёслах и туризме (2.8–2.9) определяют структуру каталога и маршрутов. Образовательные и научные события отражают направление 2.7. Цифровые инструменты из пункта 2.6 представлены как тема для публикаций.','Coalition Charter provisions on access to wellness practices (2.1–2.2), working with manufacturers (2.3 and 2.5), crafts and tourism (2.8–2.9) inform the directory and itineraries. Educational and scientific events reflect section 2.7. Digital tools under section 2.6 are covered as an editorial topic.')}</p>
    <p>${tr('Международная оздоровительная карта — информационный проект.','The International Wellness Map is an information project.')}</p>
    <p>${official(charter,tr('Устав Коалиции здоровья БРИКС','BRICS Healthcare Coalition Charter'))} · ${official('https://brics.zone/','BRICS Zone')}</p></section></article>`;
}

function countryLinks() {
  return Object.entries(countries).map(([code,item])=>`<div><button type="button" data-country="${code}">${flag(code)} ${local(item.name)}</button><a aria-label="${tr('Открыть страницу','Open page')} ${local(item.name)}" href="${path('countries/'+code)}">›</a></div>`).join('');
}

function pageContent() {
  if (activeDirection) return directionPage(page);
  if (page==='home') return home();
  if (page==='organizations' && detail==='apply') return application();
  if (page==='organizations' && detail) {
    const item = organizations.find(record=>record.slug===detail);
    if (item) return profile(item);
  }
  if (page==='organizations' || page==='search') return directory();
  if (page==='countries' && detail) return countryPage(detail);
  if (page==='map' || page==='countries') return mapPage();
  if (page==='news' || page==='events') return newsPage();
  if (page==='routes') return routesPage();
  if (['account','about','verification'].includes(page)) return textPage();
  return `<article class="interior">${subhead(tr('Страница не найдена','Page not found'))}</article>`;
}

function countrySummary() {
  const {country} = state;
  const info = countries[country];
  const content = profiles[country];
  for (const card of $$('[data-profile]')) {
    const key = card.dataset.profile;
    const label = key==='medical-tourism' ? local(content.medical) : local(content.description);
    card.innerHTML = `${photo(content.photo,local(content.landmark),'country-picture')}
      <div class="country-card-content">
        <h3>${flag(country)} ${local(info.name)}</h3>
        <span>${local(info.city)}</span>
        <small>${label}</small>
        <a class="green-button" href="${path('countries/'+country)}">${tr('Открыть страну','Explore country')}</a>
      </div>`;
  }
  const dropdown = $('select[name="globe-country"]');
  if (dropdown) dropdown.value=country;
  showTechnology();
}

function showTechnology() {
  const box = $('[data-technology-preview]');
  if (!box) return;
  const tag = state.technologyCategory;
  const country = state.country;
  const matches = organizations.filter(item=>item.country===country && item.areas.technologies?.some(category=>!tag || category===tag));
  const publication = sortedNews.find(item=>item.country===country && ['equipment','technology'].includes(item.topic));
  box.innerHTML = `<h3>${tag ? local(categories[tag]) : tr('Производители и технологии','Manufacturers and technology')}</h3>
    ${matches.length ? `<ul>${matches.slice(0,3).map(item=>`<li><a href="${path('organizations/'+item.slug)}">${escape(item.name)}</a></li>`).join('')}</ul>` :
      `<p>${tr('По этой категории пока нет записей для выбранной страны.','This category has no listings for the selected country yet.')}</p>`}
    ${publication ? `<p class="technology-publication"><a href="${newsRoute(publication)}">${local(publication.title)}</a></p>` : ''}
    <div class="technology-links"><a class="small-button" href="${path('technologies',{country,category:tag})}">${tr('Каталог страны','Country directory')}</a><a href="${path('technologies',{category:tag})}">${tr('Все страны','All countries')}</a></div>`;
}

function showRegion() {
  const map = $('[data-map="medical"]');
  if (!map) return;
  const region = state.region;
  const block = $('[data-region-information]');
  const profile = $('[data-profile="medical-tourism"]');
  map.dataset.region = region;
  block.hidden = !region;
  profile.hidden = Boolean(region);
  for (const button of $$('button[data-region]')) {
    button.setAttribute('aria-pressed',String(button.dataset.region===region));
  }
  if (region) {
    const content = regionContent[region];
    block.innerHTML = `<aside class="region-info"><h3>${local(regions[region].name)}</h3><p>${local(content.text)}</p>
      <p>${official(content.source,tr('Источник','Source'))}</p></aside>`;
  }
}

function refreshDirectory() {
  const result = $('.directory-results .card-list');
  if (!result || !activeDirection) return;
  result.innerHTML = cards(organizationList(page));
  const filter = $('.directory-results .more-filters select');
  if (filter) filter.value=params.get('country') || '';
}

function updateRegion(id) {
  state.region = state.region===id ? '' : regionCode(id);
  const url = new URL(location.href);
  if (state.region) {
    url.searchParams.set('region',state.region);
    url.searchParams.delete('country');
    params.set('region',state.region);
    params.delete('country');
  } else {
    url.searchParams.delete('region');
    params.delete('region');
  }
  history.replaceState(null,'',url);
  showRegion();
  refreshDirectory();
  const map = $('[data-map="medical"]');
  if (map && state.zoom.medical > 1) mapViewport(map,1);
}

function updateCountry(code, source = 'site', replaceUrl = true) {
  if (!countryCode(code)) return;
  const changed = code !== state.country;
  state.country = code;
  if (replaceUrl && (page==='home' || activeDirection || page==='map' || (page==='countries' && !detail))) {
    const url = new URL(location.href);
    url.searchParams.set('country',code);
    url.searchParams.delete('region');
    params.delete('region');
    params.set('country',code);
    history.replaceState(null,'',url);
    if (state.region) {
      state.region = '';
      showRegion();
    }
    refreshDirectory();
  }
  for (const element of $$('path[data-country], .map-pin[data-country]')) {
    const active = element.dataset.country===code;
    if (element.matches('path')) element.setAttribute('aria-pressed',String(active));
    else element.classList.toggle('pin-selected',active);
  }
  for (const link of $$('[data-route]')) link.href=withCountry(link.dataset.route);
  if (changed || replaceUrl) {
    for (const map of $$('[data-map]')) {
      const zoom = state.zoom[map.dataset.map];
      if (zoom > 1) mapViewport(map,zoom);
    }
  }
  if (changed || !replaceUrl) countrySummary();
  if (changed && replaceUrl && !state.travelCategory) {
    state.routeIndex = routes.findIndex(route=>route.country===code);
    showTravel();
  }
  if (source!=='globe') syncGlobe(changed || source==='dropdown');
  if (replaceUrl) {
    selectHeader(code,true);
    if (changed) $('#announcement').textContent=local(countries[code].name);
  }
}

function syncGlobe(turn = false) {
  $('#globe-embed')?.contentWindow?.postMessage({type:'health-map:country',code:state.country,turn},location.origin);
}

function updateClock() {
  const zone = countries[state.headerCountry].zone;
  const formatted = new Intl.DateTimeFormat(locale,{hour:'2-digit',minute:'2-digit',timeZone:zone}).format(new Date());
  $('#local-time').textContent = `${formatted} · ${capital()}`;
  if ($('#dialog-time')) $('#dialog-time').textContent = formatted;
}

function updateTicker(code) {
  const track = $('#ticker-track');
  const current = sortedNews.filter(item=>item.country===code && item.type!=='event');
  const stories = [...current, ...sortedNews.filter(item=>!current.includes(item) && item.type!=='event')].slice(0,7);
  const entries = duplicate => `<div class="ticker-group"${duplicate?' aria-hidden="true" inert':''}>${stories.map(item=>`<a href="${newsRoute(item)}"><time datetime="${item.date}">${dateLabel(item.date)}</time> ${local(item.title)}</a>`).join('')}</div>`;
  track.innerHTML = entries(false) + entries(true);
}

function selectHeader(code, manual = false) {
  if (manual) flagHold = Date.now()+38000;
  if (state.headerCountry!==code) state.city=0;
  state.headerCountry=code;
  const data = countries[code];
  const countryLabel = $('#head-country');
  countryLabel.textContent = `${local(data.name)} · ${capital()}${data.additional?` · ${tr('Международный каталог','International directory')}`:''}`;
  countryLabel.title = countryLabel.textContent;
  for (const flag of $$('.flag-choice')) flag.setAttribute('aria-pressed',String(flag.dataset.country===code));
  const profileNews = sortedNews.find(item=>item.country===code && item.type!=='event');
  $('#news-country').textContent = profileNews ? local(profileNews.title) : tr('Все публикации','All stories');
  $('#news-country').title = $('#news-country').textContent;
  $('#local-news').href = profileNews ? newsRoute(profileNews) : path('news');
  updateTicker(code);
  updateClock();
  showWeather();
  showExchange();
}

let displayedWeather;
let weatherRequest = 0;
const weatherCities = () => [[...countries[state.headerCountry].city,...countries[state.headerCountry].coordinates],...(cities[state.headerCountry] || [])];

function weatherCondition(code) {
  if (code===0) return tr('Ясно','Clear');
  if (code<=3) return tr('Облачно','Cloudy');
  if (code<=48) return tr('Туман','Fog');
  if (code>=95) return tr('Гроза','Thunderstorm');
  if ([71,73,75,77,85,86].includes(code)) return tr('Снег','Snow');
  return tr('Дождь','Rain');
}

async function showWeather() {
  const city = weatherCities()[state.city] || weatherCities()[0];
  const id = ++weatherRequest;
  const output = $('#weather');
  output.textContent=tr('Загрузка…','Loading…');
  displayedWeather=null;
  const weather = await currentWeather(city[2],city[3]);
  if (id!==weatherRequest) return;
  displayedWeather=weather;
  output.textContent=weather ? `${Math.round(weather.temperature_2m)}° · ${weatherCondition(weather.weather_code)}${weather.stale?'*':''}` : tr('Нет данных','Unavailable');
  output.title = weatherDetail();
  if ($('#weather-detail')) $('#weather-detail').textContent=weatherDetail();
}

function weatherDetail() {
  const weather = displayedWeather;
  if (!weather) return tr('Сейчас данные недоступны.','Current data is unavailable.');
  return `${Math.round(weather.temperature_2m)} °C · ${weatherCondition(weather.weather_code)}. ${tr('Местное время расчёта','Model time (local)')} ${weather.time.replace('T',' ')}${weather.stale?tr(' · Данные устарели',' · Cached data'):''}`;
}

const rateBases = ['RUB','USD','EUR','CNY','INR','BRL','AED','ZAR','IDR','SAR','EGP','ETB','IRR','PHP'];
let rateBase = rateBases.includes(preference('currencyBase')) ? preference('currencyBase') : 'RUB';
let exchangeRequest = 0;

const formatFX = (amount, code) => new Intl.NumberFormat(locale,{maximumSignificantDigits:5}).format(amount)+' '+code;
async function showExchange() {
  const id = ++exchangeRequest;
  const currency = countries[state.headerCountry].currency;
  const output = $('#currency');
  output.textContent=currency;
  $('#currency-date').textContent='';
  const rate = await exchangeRate(currency,rateBase);
  if (id!==exchangeRequest) return;
  output.textContent = rate ? `${currency} · ${formatFX(rate.value,rateBase)}` : `${currency} · ${tr('Нет курса','Unavailable')}`;
  $('#currency-date').textContent = rate ? dateLabel(rate.date)+(rate.stale?'*':'') : '';
  output.title = rate ? `1 ${currency} = ${formatFX(rate.value,rateBase)} · ${dateLabel(rate.date)} · ${rate.label}` : '';
}

async function convert(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const values = new FormData(form);
  const currency = form.dataset.currency;
  const target = values.get('target');
  const amount = Number(values.get('amount'));
  const output = $('output',form);
  if (!Number.isFinite(amount) || amount<=0 || !rateBases.includes(target)) return;
  rateBase=target;
  preference('currencyBase',rateBase);
  showExchange();
  form.dataset.conversion = String(Number(form.dataset.conversion || 0)+1);
  const request = form.dataset.conversion;
  output.textContent=tr('Загрузка…','Loading…');
  const rate = await exchangeRate(currency,target);
  if (request!==form.dataset.conversion) return;
  output.textContent = rate ? `${formatFX(amount*rate.value,target)} · ${dateLabel(rate.date)} · ${rate.label}${rate.stale?tr(' (из кеша)',' (cached)'):''}` : tr('Курс недоступен для этой пары.','A rate is unavailable for this currency pair.');
}

function openDialog(kind) {
  const dialog = $('#dialog');
  const body = $('#dialog-body');
  const info = countries[state.headerCountry];
  const weatherOptions = weatherCities().map((city,index)=>`<option value="${index}"${state.city===index?' selected':''}>${city[english?1:0]}</option>`).join('');
  const targetCurrencies = rateBases;
  const markup = {
    countries:[tr('Страны','Countries'),`<div class="country-list dialog-countries">${countryLinks()}</div>`],
    lang:[tr('Язык интерфейса','Language'),`<div class="lang-choices"><a class="${english?'':'current'}" href="${path(segments.join('/'),Object.fromEntries(new URLSearchParams(location.search)),'ru')}">Русский</a><a class="${english?'current':''}" href="${path(segments.join('/'),Object.fromEntries(new URLSearchParams(location.search)),'en')}">English</a></div>`],
    time:[tr('Мировое время','Local time'),`<p>${capital()} · <span id="dialog-time">${$('#local-time').textContent.split(' · ')[0]}</span></p><p class="subtle">${info.zone} · ${tr('Время устройства','Device time')}</p><p>${official('https://www.iana.org/time-zones','IANA Time Zone Database')}</p>`],
    weather:[tr('Погода','Weather'),`<label class="dialog-field">${tr('Город','City')}<select id="weather-city">${weatherOptions}</select></label><p id="weather-detail">${weatherDetail()}</p><p>${official('https://open-meteo.com/','Open-Meteo')}</p>`],
    currency:[tr('Курсы валют','Exchange rates'),`<p>${local(info.name)} · ${info.currency}</p><form id="currency-form" data-currency="${info.currency}" class="currency-form"><label>${tr('Сумма','Amount')}<input type="number" step="any" min="0.01" value="100" name="amount" required></label><label>${tr('Валюта','Currency')}<select name="target">${targetCurrencies.map(code=>`<option${code===rateBase?' selected':''}>${code}</option>`).join('')}</select></label><button class="green-button">${tr('Рассчитать','Convert')}</button><output aria-live="polite"></output></form><p>${official('https://www.cbr.ru/currency_base/daily/',tr('Курсы Банка России','Bank of Russia reference rates'))} · ${official('https://www.exchangerate-api.com/','ExchangeRate-API')}</p>`],
  }[kind];
  if (!markup) return;
  body.innerHTML=`<h2 id="dialog-title">${markup[0]}</h2>${markup[1]}`;
  for (const option of $$('[data-country]',body)) option.setAttribute('aria-pressed',String(option.dataset.country===state.country));
  if (!dialog.open) dialog.showModal();
  $('#currency-form')?.addEventListener('submit',convert);
  $('#currency-form')?.requestSubmit();
  $('#weather-city')?.addEventListener('change',event=>{
    state.city=Number(event.currentTarget.value);
    $('#weather-detail').textContent=tr('Загружаем данные…','Loading weather…');
    showWeather();
  });
}

function submitSearch(form, category = null, useCountry = false) {
  const panel = form.closest('.panel-tools');
  const fields = new FormData(form);
  const key = form.dataset.search;
  const selected = $('[aria-pressed="true"][data-category]',panel)?.dataset.category;
  const country = useCountry ? $('select',panel).value : (page==='home' ? '' : countryCode(params.get('country')));
  location.href=path(key,{q:fields.get('q').trim(),category:category??selected,country,region:key==='medical-tourism' && !country ? state.region : ''});
}

function mapViewport(map, zoom) {
  const svg = $('svg',map);
  const center = map.dataset.map==='medical' && state.region ? regionCenters[state.region] : positions[map.dataset.focus || state.country];
  const [cx,cy] = zoom===1 ? [450,222.5] : center;
  const width = 900/zoom;
  const height = 421/zoom;
  svg.setAttribute('viewBox',`${Math.max(0,Math.min(900-width,cx-width/2))} ${Math.max(12,Math.min(433-height,cy-height/2))} ${width} ${height}`);
  state.zoom[map.dataset.map]=zoom;
}

function zoomMap(control) {
  const map = control.closest('.world-map');
  const step = control.dataset.zoom;
  const before = state.zoom[map.dataset.map] || 1;
  mapViewport(map, step==='reset' ? 1 : Math.max(1,Math.min(5,before*(step==='in'?1.45:1/1.45))));
}

let travelPlaying = true;
let regionSlide = 0;

function showTravel() {
  const stage = $('[data-travel-slides]');
  if (!stage) return;
  $('.travel-visual',stage).outerHTML = routeVisual(routes[state.routeIndex]);
  for (const [index,copy] of $$('.travel-copy',stage).entries()) {
    copy.toggleAttribute('inert',index!==state.routeIndex);
  }
  const button = $('[data-travel-play]');
  button.textContent = travelPlaying && animations() ? tr('Пауза','Pause') : tr('Автопоказ','Slideshow');
  button.setAttribute('aria-pressed',String(travelPlaying && animations()));
  button.disabled = !animations();
}

function advanceTravel(step) {
  const filtered = routes.map((route,index)=>({route,index})).filter(({route})=>
    !state.travelCategory || state.travelCategory==='route' || route.type===state.travelCategory);
  const i = filtered.findIndex(({index})=>index===state.routeIndex);
  state.routeIndex=filtered[(i<0?(step<0?filtered.length-1:0):(i+step+filtered.length)%filtered.length)].index;
  showTravel();
}

function slideshowRegions() {
  regionSlide++;
  for (const button of $$('button[data-region]')) {
    const images = regionContent[button.dataset.region].photos;
    const current = $('img',button);
    const image = new Image();
    image.alt='';
    image.decoding='async';
    image.onload=()=>current.replaceWith(image);
    image.src = assetPath('photos/' + images[(regionSlide + Object.keys(regions).indexOf(button.dataset.region)) % images.length] + '.webp');
  }
}

function updateMotion() {
  if (animations()) brandLogo?.resume();
  else brandLogo?.pause();
  document.documentElement.classList.toggle('motion-off',!animations());
  const button = $('[data-motion]');
  button.textContent = animations() ? tr('Анимации включены','Motion on') : tr('Анимации выключены','Motion off');
  button.setAttribute('aria-pressed',String(!animations()));
  button.disabled=reducedMotion.matches;
  $('#globe-embed')?.contentWindow?.postMessage({type:'health-map:motion',enabled:animations()},location.origin);
  const travel = $('[data-travel-play]');
  if (travel) {
    travel.textContent=travelPlaying && animations()?tr('Пауза','Pause'):tr('Автопоказ','Slideshow');
    travel.setAttribute('aria-pressed',String(travelPlaying && animations()));
    travel.disabled=!animations();
  }
}

const guides = [
  ['Выбрать страну','Choose a country','Флаги в шапке показывают данные страны. В меню «Страны» можно открыть полную страницу.','Flags show local information. Open Countries to access full country pages.','countries'],
  ['Глобус и производители','Globe and manufacturers','Вращайте глобус и нажмите на светящуюся точку. Каталог можно отфильтровать по стране, оборудованию, экопродукции или разработкам.','Drag the globe and select a glowing point. Filter the directory by country, equipment, ecological products or research.','technologies'],
  ['Курорты и маршруты','Resorts and itineraries','Выберите тему в блоке «Оздоровление и туризм». Карточка маршрута открывает карту с реальными ориентирами и ссылкой на источник.','Choose a topic under Wellness and travel. Each itinerary opens a map with places of interest and a source link.','routes'],
  ['Медицинские организации','Medical organisations','На медицинской карте выберите регион или страну. В каталоге есть фильтры по клиникам, диагностике и реабилитации.','Select a region or country on the medical map. The directory has clinic, diagnostics and rehabilitation filters.','medical-tourism'],
  ['Новости и мероприятия','News and events','Открывайте публикации из строки под шапкой. В разделе новостей можно выбрать страну, тему и тип публикации.','Open stories from the headline ticker. The news page has country, topic and story-type filters.','news'],
];

function assistant() {
  const hidden = preference('guideHidden')==='1';
  const hintsOff = preference('hintsOff')==='1';
  document.body.insertAdjacentHTML('beforeend',`<div class="guide">
    <button class="green-button guide-launch" data-assistant="open" aria-expanded="false" aria-controls="guide-panel"${hidden?' hidden':''}>${tr('Помощник','Guide')}</button>
    <aside class="guide-panel" id="guide-panel" aria-label="${tr('Помощник по карте','Map guide')}" hidden>
      <header><h2>${tr('Помощник по карте','Map guide')}</h2><button class="small-button" data-assistant="close" aria-label="${tr('Закрыть','Close')}">×</button></header>
      ${guides.map(([ru,en,copyRu,copyEn,route])=>`<details><summary>${tr(ru,en)}</summary><p>${tr(copyRu,copyEn)}</p><a class="text-link" href="${path(route)}">${tr('Перейти в раздел','Open section')}</a></details>`).join('')}
      <label class="guide-setting"><input type="checkbox" id="guide-tips"${hintsOff?'':' checked'}> ${tr('Автоматические подсказки','Automatic tips')}</label>
      <button class="small-button" data-assistant="hide">${tr('Скрыть кнопку','Hide guide button')}</button>
    </aside>
    <div class="guide-tip" hidden><span>${tr('Выберите страну на глобусе или медицинской карте.','Choose a country on the globe or medical map.')}</span>
      <button class="small-button" data-assistant="tip" aria-label="${tr('Закрыть подсказку','Dismiss tip')}">×</button></div></div>`);
  $('#guide-tips').addEventListener('change',event=>{
    preference('hintsOff',event.target.checked?'0':'1');
    $('.guide-tip').hidden=true;
  });
  if (page==='home' && !hintsOff && !hidden && !preference('tipSeen')) {
    setTimeout(()=>{
      if (document.hidden || !animations() || preference('hintsOff')==='1' || preference('guideHidden')==='1' || !$('#guide-panel').hidden || $('#dialog').open) return;
      preference('tipSeen','1');
      $('.guide-tip').hidden=false;
      setTimeout(()=>$('.guide-tip').hidden=true,7500);
    },23500);
  }
}

function guideAction(action, trigger) {
  const launch = $('.guide-launch');
  const panel = $('#guide-panel');
  $('.guide-tip').hidden=true;
  if (action==='tip') return;
  const open = action==='open' && panel.hidden;
  panel.hidden=!open;
  launch.setAttribute('aria-expanded',String(open));
  if (action==='hide') {
    launch.hidden=true;
    preference('guideHidden','1');
    $('.footer-help').focus();
  } else if (open) {
    preference('guideHidden','0');
    launch.hidden=false;
    $('[data-assistant="close"]',panel).focus();
  } else if (trigger!==launch) launch.focus();
}

function initApplication() {
  const form=$('#apply-form');
  if (!form) return;
  try {
    const draft=JSON.parse(localStorage.getItem(draftKey) || '{}');
    for (const [key,value] of Object.entries(draft)) if(form.elements[key]) form.elements[key].value=value;
  } catch { }
  const status=$('#draft-status');
  const collect=()=>Object.fromEntries(new FormData(form));
  form.addEventListener('submit',event=>{
    event.preventDefault();
    try {
      localStorage.setItem(draftKey,JSON.stringify(collect()));
      status.textContent=tr('Черновик сохранён в этом браузере.','The draft was saved in this browser.');
    } catch { status.textContent=tr('Хранилище недоступно. Скачайте анкету.','Local storage is unavailable. Download the draft.'); }
  });
  $('#download-draft').addEventListener('click',()=>{
    if (!form.reportValidity()) return;
    const url=URL.createObjectURL(new Blob([JSON.stringify(collect(),null,2)],{type:'application/json'}));
    const a=Object.assign(document.createElement('a'),{href:url,download:'organization-draft.json'});
    a.click();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  });
}

function pickCountry(code, source = 'site') {
  if (page==='countries' && detail && code!==detail) {
    location.href=path('countries/'+code);
    return;
  }
  updateCountry(code,source);
}

function mapCountry(event, target) {
  if (!target.matches('.map-pin')) return target.dataset.country;
  const svg = target.closest('svg');
  const matrix = svg.getScreenCTM();
  if (!matrix) return target.dataset.country;
  let best = target.dataset.country;
  let closest = Infinity;
  for (const [code, [x,y]] of Object.entries(positions)) {
    const point = new DOMPoint(x,y).matrixTransform(matrix);
    const distance = Math.hypot(event.clientX-point.x,event.clientY-point.y);
    if (distance<closest) [best,closest] = [code,distance];
  }
  return best;
}

header();
$('#content').insertAdjacentHTML('beforeend',pageContent());
footer();
assistant();
if (page!=='home') {
  const title=$('#content h1')?.textContent.trim();
  if (title) document.title=`${title} — ${name}`;
}
updateCountry(state.country,'site',false);
selectHeader(state.country);
showRegion();
updateMotion();
const countryMap = $('[data-map="country-page"]');
if (countryMap) mapViewport(countryMap, state.country==='ru' ? 1.35 : state.country==='cn'||state.country==='br' ? 2 : 3.25);
setInterval(updateClock,10000);
setInterval(()=>{if (!document.hidden) {showWeather();showExchange();}},15*60*1000);
setInterval(()=>{
  if (!animations() || document.hidden || Date.now()<flagHold || $('#dialog').open ||
      $('.mast-tools').matches(':focus-within') || $('.ticker-window').matches(':hover,:focus-within')) return;
  selectHeader(flagCodes[(flagCodes.indexOf(state.headerCountry)+1)%flagCodes.length]);
},10000);
setInterval(()=>{
  const travel = $('.travel-module');
  if (travel && travelPlaying && animations() && !document.hidden && !travel.matches(':hover,:focus-within')) advanceTravel(1);
},8200);
setInterval(()=>{
  if (animations() && !document.hidden && !$('.region-grid')?.matches(':hover,:focus-within')) slideshowRegions();
},6500);
$('#globe-embed')?.addEventListener('load',()=>{
  if (!animations()) $('#globe-embed').contentWindow.postMessage({type:'health-map:motion',enabled:false},location.origin);
  syncGlobe(state.country!=='ru');
});
addEventListener('message',event=>{
  if (event.origin!==location.origin || event.source!==$('#globe-embed')?.contentWindow || event.data?.type!=='health-map:select-country') return;
  pickCountry(event.data.code,'globe');
});
reducedMotion.addEventListener('change',updateMotion);
window.addEventListener('pagehide',event=>{
  if (!event.persisted) brandLogo?.destroy();
});
initApplication();
$('select[name="globe-country"]')?.addEventListener('change', event=>pickCountry(event.target.value,'dropdown'));

document.addEventListener('click',event=>{
  const button=event.target.closest('button');
  const country=event.target.closest('[data-country]');
  if (country) {
    pickCountry(mapCountry(event,country));
    if (country.closest('#dialog')) $('#dialog').close();
    return;
  }
  if (!button) return;
  if (button.dataset.dialog) openDialog(button.dataset.dialog);
  if (button.dataset.region) updateRegion(button.dataset.region);
  if (button.dataset.zoom) zoomMap(button);
  if (button.dataset.assistant) guideAction(button.dataset.assistant,button);
  if (button.hasAttribute('data-motion')) {
    motionPaused=!motionPaused;
    preference('motion',motionPaused?'off':'on');
    updateMotion();
  }
  if (button.hasAttribute('data-travel-move')) {
    travelPlaying=false;
    advanceTravel(Number(button.dataset.travelMove));
  }
  if (button.hasAttribute('data-travel-play')) {
    travelPlaying=!travelPlaying;
    updateMotion();
  }
  const tools=button.closest('.panel-tools');
  if (!tools) return;
  const form=$('form',tools);
  if (button.classList.contains('filter-toggle')) {
    const settings=$('.more-filters',tools);
    settings.hidden=!settings.hidden;
    button.setAttribute('aria-expanded',String(!settings.hidden));
  }
  if (button.classList.contains('apply-filter')) submitSearch(form,null,true);
  if (button.dataset.category) {
    const next=button.getAttribute('aria-pressed')==='true' ? '' : button.dataset.category;
    const key = form.dataset.search;
    if (page==='home' && ['wellness','technologies'].includes(key)) {
      for (const facet of $$('[data-category]',tools)) facet.setAttribute('aria-pressed',String(facet.dataset.category===next));
      if (key==='wellness') {
        state.travelCategory=next;
        travelPlaying=false;
        if (next==='resort'||next==='nature') advanceTravel(0);
        else showTravel();
      } else {
        state.technologyCategory=next;
        showTechnology();
      }
    } else submitSearch(form,next);
  }
});

document.addEventListener('keydown',event=>{
  if (event.key==='Escape' && !$('#guide-panel').hidden && !$('#dialog').open) guideAction('close',event.target);
  if (!['Enter',' '].includes(event.key) || !event.target.matches('path[data-country]')) return;
  event.preventDefault();
  pickCountry(event.target.dataset.country);
});
for (const form of $$('.search-form')) form.addEventListener('submit',event=>{event.preventDefault();submitSearch(form);});

if (location.hash==='#route-map') requestAnimationFrame(()=>$('#route-map')?.scrollIntoView());
