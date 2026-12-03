# BRICS HEALTH MAP

Статический сайт с русской и английской версиями. Главная страница `index.html`, папки `assets/`, `js/`, `ru/` и `en/` находятся в корне ZIP. Для запуска достаточно HTTP(S) и поддержки `index.html` в папках.

## GitHub Pages

1. Распакуйте ZIP и загрузите его содержимое, включая `.nojekyll`, в корень ветки `main` репозитория `brics-health-map`.
2. В репозитории откройте **Settings → Pages**, выберите **Deploy from a branch**, ветку `main` и папку `/(root)`.
3. После развёртывания откройте `https://ИМЯ_ПОЛЬЗОВАТЕЛЯ.github.io/brics-health-map/`.

## Другой статический хостинг

Загрузите содержимое ZIP в корень сайта или в папку `brics-health-map/` на сервере. Сохраните структуру каталогов и используйте URL с завершающим слешем. Сборка и серверные перенаправления для маршрутов сайта не требуются.

Для локальной проверки запустите в распакованной папке `python3 -m http.server 8000` и откройте `http://localhost:8000/`.

Карты, страницы, шрифты и изображения загружаются из комплекта. Погода и курсы валют запрашиваются через Open-Meteo, CBR XML Daily и ExchangeRate-API. При недоступности этих сервисов интерфейс показывает, что данных нет. Анкета организации сохраняет черновик в браузере и экспортирует его в JSON.

## Логотип в шапке H01

Глобус подключается из `js/health-globe-logo/`, а его оформление и локальные ресурсы находятся в `assets/health-globe-logo/`. Размер задаётся переменной `--logo-size` в стилях `.brand-mark`. Для мобильных экранов загружается компактная версия карты. Шапка использует собственную настройку анимаций сайта и учитывает системный режим уменьшенного движения.

- Поверхность Земли подготовлена по данным MODIS Blue Marble Next Generation от NASA Earth Observatory. [Исходная карта](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/)
- Огни городов основаны на Black Marble 2016, NASA Earth Observatory, обработка Joshua Stevens по данным VIIRS Suomi NPP от Miguel Román, NASA GSFC. [Исходные карты](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/)
- Облачность основана на Blue Marble 2002, NASA GSFC, Reto Stöckli и Robert Simmon. [Исходные материалы](https://science.nasa.gov/earth/earth-observatory/the-blue-marble-true-color-global-imagery-at-1km-resolution/)
