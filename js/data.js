import {additionalOrganizations} from './catalog.js';
import {additionalNews} from './publications.js';

export const directions = {
  wellness: {
    id: 'A01', name: ['Оздоровление и туризм','Wellness and travel'], short: ['Оздоровление','Wellness'],
    headline: ['Найдите место для восстановления','Find a place to recharge'],
    caption: ['Курорты, природные источники и оздоровительные маршруты.','Resorts, natural springs and wellness routes.'],
    action: ['Исследовать маршруты','Explore routes'], image: 'A01-G01-hero-landscape.webp', icon: 'leaf', categories: ['resort','nature','route'],
  },
  technologies: {
    id: 'B01', name: ['Продукция и технологии здоровья','Health products and technology'], short: ['Технологии','Technology'],
    headline: ['Здоровье без границ','Health without borders'],
    caption: ['Производители оборудования, экопродукция и научные разработки.','Equipment manufacturers, ecological products and research.'],
    action: ['Открыть каталог','Explore the directory'], image: 'B01-G04-hero-springs.webp', icon: 'spark', categories: ['devices','eco','research'],
  },
  'medical-tourism': {
    id: 'C01', name: ['Медицина и медицинский туризм','Medicine and medical travel'], short: ['Медицина','Medicine'],
    headline: ['Медицина в разных странах','Explore medical care abroad'],
    caption: ['Клиники, диагностика и реабилитация по странам и регионам.','Explore clinics, diagnostics and rehabilitation by country and region.'],
    action: ['Выбрать направление','Explore medical care'], image: 'C01-G06-hero-medical.webp', icon: 'heart', categories: ['clinic','diagnostics','rehab'],
  },
};

export const countries = {
  ru: {name:['Россия','Russia'], city:['Москва','Moscow'], zone:'Europe/Moscow', currency:'RUB', coordinates:[55.75,37.62], region:'eurasia'},
  br: {name:['Бразилия','Brazil'], city:['Бразилиа','Brasília'], zone:'America/Sao_Paulo', currency:'BRL', coordinates:[-15.79,-47.88], region:'america'},
  in: {name:['Индия','India'], city:['Нью-Дели','New Delhi'], zone:'Asia/Kolkata', currency:'INR', coordinates:[28.61,77.21], region:'asia'},
  cn: {name:['Китай','China'], city:['Пекин','Beijing'], zone:'Asia/Shanghai', currency:'CNY', coordinates:[39.9,116.41], region:'asia'},
  za: {name:['ЮАР','South Africa'], city:['Претория','Pretoria'], zone:'Africa/Johannesburg', currency:'ZAR', coordinates:[-25.75,28.23], region:'africa'},
  ae: {name:['ОАЭ','UAE'], city:['Абу-Даби','Abu Dhabi'], zone:'Asia/Dubai', currency:'AED', coordinates:[24.45,54.38], region:'asia'},
  ir: {name:['Иран','Iran'], city:['Тегеран','Tehran'], zone:'Asia/Tehran', currency:'IRR', coordinates:[35.69,51.39], region:'asia'},
  eg: {name:['Египет','Egypt'], city:['Каир','Cairo'], zone:'Africa/Cairo', currency:'EGP', coordinates:[30.04,31.24], region:'africa'},
  et: {name:['Эфиопия','Ethiopia'], city:['Аддис-Абеба','Addis Ababa'], zone:'Africa/Addis_Ababa', currency:'ETB', coordinates:[8.98,38.76], region:'africa'},
  id: {name:['Индонезия','Indonesia'], city:['Джакарта','Jakarta'], zone:'Asia/Jakarta', currency:'IDR', coordinates:[-6.21,106.85], region:'asia'},
  ph: {name:['Филиппины','Philippines'], city:['Манила','Manila'], zone:'Asia/Manila', currency:'PHP', coordinates:[14.60,120.98], region:'asia', additional:true},
  sa: {name:['Саудовская Аравия','Saudi Arabia'], city:['Эр-Рияд','Riyadh'], zone:'Asia/Riyadh', currency:'SAR', coordinates:[24.71,46.68], region:'asia'},
};
export const cities = {
  ru: [['Сочи','Sochi',43.59,39.72],['Санкт-Петербург','Saint Petersburg',59.93,30.34]],
  br: [['Сан-Паулу','São Paulo',-23.55,-46.63]], in: [['Ченнаи','Chennai',13.08,80.27]],
  cn: [['Шэньчжэнь','Shenzhen',22.54,114.06]], ae: [['Дубай','Dubai',25.2,55.27]],
  za: [['Кейптаун','Cape Town',-33.92,18.42]], eg: [['Александрия','Alexandria',31.2,29.92]],
};
export const regions = {
  america: {name:['Южная Америка','South America'], image:'C01-G02-america.webp', color:'green'},
  africa: {name:['Африка','Africa'], image:'C01-G03-africa.webp', color:'sand'},
  eurasia: {name:['Евразия','Eurasia'], image:'C01-G04-eurasia.webp', color:'green'},
  asia: {name:['Азия','Asia'], image:'C01-G05-asia.webp', color:'sand'},
};
export const categories = {
  resort:['Курорты','Resorts'], nature:['Природные места','Natural sites'], route:['Маршруты','Routes'],
  devices:['Оборудование','Equipment'], eco:['Экопродукция','Ecological products'], research:['Разработки','Research'],
  clinic:['Клиники','Clinics'], diagnostics:['Диагностика','Diagnostics'], rehab:['Реабилитация','Rehabilitation'],
};

export const organizations = [
  ...additionalOrganizations,
  {slug:'rosa-springs', name:'Rosa Springs', country:'ru', city:'Сочи · Sochi', areas:{wellness:['resort']}, description:['Горный курортный комплекс с оздоровительными программами.','A mountain resort with wellness programmes.'], source:'https://en.rosasprings.ru/'},
  {slug:'arkray-india', name:'ARKRAY Healthcare', country:'in', city:'Мумбаи · Mumbai', areas:{technologies:['devices','research']}, description:['Производитель диагностического оборудования. Информация о разработках и продукции — на сайте компании.','Manufacturer of diagnostic equipment. See the organisation’s website for product and research information.'], source:'https://arkrayindia.co.in/pages/about-us'},
  {slug:'mindray', name:'Mindray', country:'cn', city:'Шэньчжэнь · Shenzhen', areas:{technologies:['devices','research']}, description:['Производитель медицинского оборудования, диагностических систем и решений для мониторинга.','Manufacturer of medical equipment, diagnostic systems and patient monitoring solutions.'], source:'https://www.mindray.com/en'},
  {slug:'apollo-chennai', name:'Apollo Hospitals Chennai', country:'in', city:'Ченнаи · Chennai', areas:{'medical-tourism':['clinic']}, description:['Медицинские центры в Ченнаи. Информация для иностранных пациентов — на официальном сайте.','Medical centres in Chennai. International patient information is available from the official website.'], source:'https://www.apollohospitals.com/international-patient-services/hospital/chennai'},
];

export const news = [
  ...additionalNews,
  {slug:'sverdlovsk-wellness', type:'industry', country:'ru', date:'2026-11-28', source:'Коалиция здоровья БРИКС', topic:'wellness', summary:['Коалиция опубликовала итоги обсуждения оздоровительных ресурсов Свердловской области.','The Coalition published outcomes from a discussion of wellness resources in the Sverdlovsk region.'], title:['В Екатеринбурге обсудили оздоровительные ресурсы региона','Yekaterinburg discusses regional wellness resources'], href:'https://healthcare-brics.com/ozdorovitelnaya-karta-sverdlovskoj-oblasti-itogi-ekspertnoj-sessii-v-ekaterinburge/'},
  {slug:'national-health-forum', type:'industry', country:'ru', date:'2026-11-09', source:'Коалиция здоровья БРИКС', topic:'cooperation', summary:['Коалиция опубликовала отчёт об участии своего председателя в отраслевом форуме в Москве.','The Coalition reported on its chair’s participation in the sector forum in Moscow.'], title:['Итоги форума «Национальное здравоохранение»','Highlights from the National Healthcare Forum'], href:'https://healthcare-brics.com/predsedatel-koaliczii-zdorovya-briks-prinyala-uchastie-v-forume-naczionalnoe-zdravoohranenie-v-moskve/'},
  {slug:'wellness-expert-session', type:'event', country:'ru', date:'2026-11-28', eventDate:'2026-11-20', end:'2026-11-21', topic:'wellness', source:'Коалиция здоровья БРИКС', title:['Экспертная сессия в Екатеринбурге','Wellness expert session in Yekaterinburg'], href:'https://healthcare-brics.com/ozdorovitelnaya-karta-sverdlovskoj-oblasti-itogi-ekspertnoj-sessii-v-ekaterinburge/'},
  {slug:'brics-expert-roundtable', type:'event', country:'ru', date:'2026-10-30', source:'Коалиция здоровья БРИКС', topic:'wellness', summary:['Коалиция сообщила о встрече экспертов по оздоровительным технологиям и обмену опытом.','The Coalition reported on an expert meeting on wellness technology and knowledge exchange.'], title:['Международный круглый стол по здоровьесбережению','International roundtable on wellness innovation'], href:'https://healthcare-brics.com/assambleya-narodov-mira-i-koalicziya-zdorovya-briks-obedinili-mezhdunarodnyh-ekspertov-dlya-obsuzhdeniya-innovaczij-v-zdorovesberezhenii/'},
];
