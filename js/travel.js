const route = (id, country, type, title, description, places, source) =>
  ({id, country, type, title, description, places, source, image: `photos/route-${id}.webp`});

export const routes = [
  route('elbrus','ru','resort',['Долина Баксана и Эльбрус','Baksan Valley and Elbrus'],
    ['Горные курорты и прогулки у подножия Эльбруса в Кабардино-Балкарии.','Mountain resorts and walks at the foot of Elbrus in Kabardino-Balkaria.'],
    [[43.685,43.53,'Нальчик','Nalchik'],[43.40,42.92,'Тырныауз','Tyrnyauz'],[43.25,42.51,'Терскол','Terskol'],[43.267,42.45,'Поляна Азау','Azau meadow']], 'https://resort-elbrus.ru/'),
  route('iguacu','br','nature',['Водопады Игуасу','Iguaçu Falls'],
    ['Тропы Национального парка Игуасу пролегают среди атлантического леса и ведут к водопадам.','Trails through the Atlantic Forest in Iguaçu National Park lead to the waterfalls.'],
    [[-25.516,-54.586,'Фос-ду-Игуасу','Foz do Iguaçu'],[-25.612,-54.484,'Вход в парк','Park entrance'],[-25.684,-54.441,'Водопады','Falls']], 'https://whc.unesco.org/en/list/355/'),
  route('kerala','in','route',['От побережья Кералы к Муннару','From Kerala’s coast to Munnar'],
    ['Маршрут знакомит с заводями Кералы и горными чайными ландшафтами Западных Гат. Для знакомства с местными оздоровительными практиками доступен справочник Kerala Tourism.','Discover Kerala’s backwaters and tea landscapes in the Western Ghats. Kerala Tourism has information on local wellness traditions.'],
    [[9.97,76.28,'Кочи','Kochi'],[9.59,76.52,'Кумараком','Kumarakom'],[10.089,77.06,'Муннар','Munnar']], 'https://www.keralatourism.org/destination/munnar/202'),
  route('huangshan','cn','nature',['Горы Хуаншань','Mount Huangshan'],
    ['Горные тропы, гранитные вершины и сосны, характерные для ландшафта Хуаншань.','Mountain trails, granite peaks and pines characteristic of Huangshan.'],
    [[29.72,118.31,'Туньси','Tunxi'],[30.08,118.17,'Танкоу','Tangkou'],[30.13,118.17,'Хуаншань','Huangshan']], 'https://whc.unesco.org/en/list/547/'),
  route('cape','za','nature',['Кейптаун и Капский полуостров','Cape Town and the Cape Peninsula'],
    ['Природные тропы Столовой горы и берега Капского полуострова.','Nature trails on Table Mountain and around the Cape Peninsula.'],
    [[-33.925,18.424,'Кейптаун','Cape Town'],[-33.961,18.404,'Столовая гора','Table Mountain'],[-34.359,18.497,'Кейп-Пойнт','Cape Point']], 'https://www.sanparks.org/parks/table-mountain'),
  route('hatta','ae','route',['Горная Хатта','Hatta in the Hajar Mountains'],
    ['Горные тропы и водохранилище в Хатте, вдали от городского побережья Дубая.','Mountain trails and the Hatta reservoir, away from Dubai’s urban coast.'],
    [[25.204,55.27,'Дубай','Dubai'],[24.81,56.12,'Хатта','Hatta'],[24.78,56.10,'Водохранилище Хатта','Hatta Dam']], 'https://www.visitdubai.com/en/places-to-visit/hatta'),
  route('ramsar','ir','resort',['Рамсар и каспийское побережье','Ramsar and the Caspian coast'],
    ['Каспийское побережье, предгорья и ландшафты Гирканских лесов.','Caspian coastline, foothills and landscapes of the Hyrcanian forests.'],
    [[36.82,50.88,'Тонекабон','Tonekabon'],[36.85,50.80,'Шируд','Shirud'],[36.91,50.65,'Рамсар','Ramsar']], 'https://whc.unesco.org/en/list/1584/'),
  route('red-sea','eg','resort',['Красное море и Марса-Алам','The Red Sea and Marsa Alam'],
    ['Побережье Красного моря, курортные бухты и природные территории Вади-эль-Гималь.','Red Sea coast, resort bays and the Wadi El Gemal protected area.'],
    [[25.60,34.59,'Порт-Галиб','Port Ghalib'],[25.065,34.89,'Марса-Алам','Marsa Alam'],[24.69,35.085,'Вади-эль-Гималь','Wadi El Gemal']], 'https://www.experienceegypt.eg/'),
  route('simien','et','nature',['Национальный парк Сымен','Simien Mountains National Park'],
    ['Нагорье на севере Эфиопии с глубокими долинами и обзорными тропами.','The highlands of northern Ethiopia, with deep valleys and scenic trails.'],
    [[12.60,37.47,'Гондэр','Gondar'],[13.157,37.895,'Дэбарк','Debark'],[13.233,38.09,'Сымен','Simien Mountains']], 'https://whc.unesco.org/en/list/9/'),
  route('bali','id','resort',['Север Бали и горячие источники Банджар','Northern Bali and Banjar hot springs'],
    ['Рисовые террасы и горные озёра по пути к горячим источникам на севере острова.','Rice terraces and mountain lakes on the way to hot springs in the north of the island.'],
    [[-8.37,115.13,'Джатилувих','Jatiluwih'],[-8.248,115.16,'Братан','Lake Beratan'],[-8.208,114.966,'Банджар','Banjar']], 'https://www.indonesia.travel/'),
  route('alula','sa','route',['Ландшафты Аль-Улы','Landscapes of AlUla'],
    ['Финиковые рощи оазиса и песчаниковые скалы, характерные для северо-запада страны.','Oasis date groves and sandstone formations characteristic of the country’s northwest.'],
    [[26.48,38.11,'Аль-Ула','AlUla'],[26.62,37.91,'Оазис Аль-Улы','AlUla Oasis'],[26.67,37.98,'Слоновья скала','Elephant Rock']], 'https://www.experiencealula.com/'),
  route('bohol','ph','nature',['Река Лобок и Шоколадные холмы','Loboc River and the Chocolate Hills'],
    ['Природные достопримечательности острова Бохоль, от долины Лобока до холмов близ Кармена.','Natural landmarks on Bohol, from the Loboc valley to the hills near Carmen.'],
    [[9.65,123.85,'Тагбиларан','Tagbilaran'],[9.64,124.03,'Лобок','Loboc'],[9.83,124.15,'Шоколадные холмы','Chocolate Hills']], 'https://www.unesco.org/en/iggp/geoparks/bohol-island'),
  route('altai','ru','nature',['Катунь и Горный Алтай','The Katun and the Altai Mountains'],
    ['Речной ландшафт Алтая, прогулки в долине Катуни и окрестности Чемала.','Altai river landscapes, walks in the Katun valley and the Chemal area.'],
    [[51.96,85.96,'Горно-Алтайск','Gorno-Altaysk'],[51.67,85.76,'Усть-Муны','Ust-Muny'],[51.41,86.00,'Чемал','Chemal']], 'https://whc.unesco.org/en/list/768/'),
  route('baikal','ru','route',['Байкал от Иркутска до Листвянки','Lake Baikal from Irkutsk to Listvyanka'],
    ['Берег Байкала и панорамы истока Ангары.','Baikal’s shore and views of the headwaters of the Angara.'],
    [[52.28,104.28,'Иркутск','Irkutsk'],[51.99,104.67,'Тальцы','Taltsy'],[51.85,104.87,'Листвянка','Listvyanka']], 'https://whc.unesco.org/en/list/754/'),
];

export const regionContent = {
  america: {
    photos:['country-br','route-iguacu','region-amazon','region-noronha','../C01-G02-america'],
    text:['Россия и страны Южной Америки могут обмениваться опытом в медицинских технологиях, природном туризме и оздоровительных маршрутах. В Бразилии производители представлены в отраслевом каталоге Brazilian Health Devices.','Russia and South American countries can exchange experience in medical technology, nature travel and wellness itineraries. In Brazil, Brazilian Health Devices lists manufacturers by sector.'],
    source:'https://www.brazilianhealthdevices.org.br/en/'
  },
  africa: {
    photos:['route-simien','route-cape','country-eg','route-red-sea','region-lake-tana','region-white-desert'],
    text:['Коалиция сообщила о совещании российских поставщиков по сотрудничеству со странами Африки. Подготовка специалистов, производство оборудования и медицинский и оздоровительный туризм остаются отдельными направлениями для обмена опытом.','The Coalition reported a meeting of Russian suppliers on cooperation with African countries. Training, equipment production and health travel are areas for exchange.'],
    source:'https://healthcare-brics.com/v-rspp-obsudili-perspektivy-rossijsko-afrikanskogo-sotrudnichestva-v-sfere-mediczinskogo-oborudovaniya/'
  },
  eurasia: {
    photos:['country-ru','route-elbrus','route-baikal','route-altai','../C01-G04-eurasia'],
    text:['В этом фильтре представлены Европа, Россия, Кавказ, Турция и Центральная Азия. Санаторные программы, реабилитация и природные маршруты дают темы для международного обмена в регионе.','This filter covers Europe, Russia, the Caucasus, Türkiye and Central Asia. Spa programmes, rehabilitation and nature itineraries offer themes for regional exchange.'],
    source:'https://healthcare-brics.com/dokumenty/'
  },
  asia: {
    photos:['route-kerala','route-huangshan','route-bali','region-jiuzhaigou','region-el-nido','route-alula'],
    text:['Фильтр охватывает Восточную, Южную и Юго-Восточную Азию, Иран и страны Аравийского полуострова. ВОЗ освещает работу БРИКС по традиционной медицине. Производители, клиники и их программы представлены по источникам в каталоге.','The filter covers East, South and Southeast Asia, Iran and the Arabian Peninsula. WHO reports on BRICS work on traditional medicine. The directory links to manufacturers, hospitals and their programmes.'],
    source:'https://www.who.int/news/item/27-07-2026-brics-elevates-traditional-medicine-with-landmark-declaration-and-new-expert-working-group'
  }
};
