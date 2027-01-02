# Тормоза поезда · эксперимент на Blood

[Открыть Blood](https://unfogitable.github.io/km-394-blood/) · [Открыть Original](https://unfogitable.github.io/km-394/) · [Переключать версии](https://unfogitable.github.io/km-394-blood/versions.html) · [Результаты испытаний](REPORT.md)

**Эта ветка предназначена для отдельной сборки.** Не сливайте её с основной ради публикации. Исходные `index.html` и `test-qa.cjs` взяты без изменений из [d578859](https://github.com/unfogitable/km-394/commit/d578859a8aaa3c78eef617afcd367ff112b8c668). В файле `blood.html` находится полный экспериментальный тренажёр с модулем WebAssembly внутри.

## Как устроен проект

- [main.blood](main.blood) содержит модель КМ, КВТ и состава, расчёт неисправностей, состояния пневмосхем и геометрию перекрытий. [package.blood](package.blood) закрепляет компилятор.
- [bridge.js](bridge.js) обменивается данными с Wasm через `Float64Array`. В браузере `window.BloodTrainer` показывает версию, SHA-256, импорты и экспорты. Вызов `window.BloodTrainer.stats()` возвращает счётчики операций 0–7 и расчёта пересечений. При смене режима соответствующие числа увеличиваются.
- [build.cjs](build.cjs) проверяет хеш входного HTML и уникальность замен, удаляет из создаваемой копии перенесённые алгоритмы JS, добавляет Wasm, ссылку на выбор версии и изолирует ключи хранилища. Перенос модуля на другую редакцию оригинала требует пересмотра мест встраивания.
- [versions.html](versions.html) переключает независимые страницы. В локальной сборке Blood открывается рядом с этой страницей, Original берётся с GitHub Pages. Кнопка «На весь экран» открывает страницу напрямую. Текущее давление в другую версию не переносится.

## Сборка с нуля

Проверено на Debian 13 x86-64 с Bash, curl, ca-certificates, tar, gzip, dpkg-deb, libllvm19, libstdc++6 и Node.js 24.24.0. Нужен доступ к GitHub Releases и зеркалу Debian при первом запуске. Права root для распаковки не нужны. Скачивается около 145 МиБ.

```sh
git clone --branch blood-version --single-branch https://github.com/unfogitable/km-394.git km394-lab
cd km394-lab
bash rebuild.sh
sha256sum -c SHA256SUMS
python3 -m http.server 8080 --bind 127.0.0.1
```

Откройте [Blood](http://127.0.0.1:8080/blood.html) или [выбор версий](http://127.0.0.1:8080/versions.html). Для запуска готового `blood.html` компилятор и отдельный сервер не нужны. Для совместимости с Git на Windows при сборке в WSL сохраняйте переводы строк LF.

[rebuild.sh](rebuild.sh) скачивает [Blood v0.0.30](https://github.com/anomalyco/blood/releases/tag/v0.0.30) и четыре пакета LLVM 19.1.7-3+b1. До запуска он проверяет [SHA-256 инструментов](tools.sha256). Для повторной автономной сборки можно указать `BLOOD_CACHE=/путь/к/кэшу` с пятью файлами из этого списка. Системные библиотеки остаются зависимостями среды. Компиляция выполняется из отдельного временного каталога.

```sh
blood check
blood test
blood build brake.run --emit cdylib --target wasm32-unknown-unknown -o ../engine.wasm
```

Команды выше уже включены в сценарий. `node build.cjs` отдельно упаковывает готовый `engine.wasm` без компиляции. [Лицензия среды выполнения](BLOOD-LICENSE.txt) также включена в HTML.

## Как повторить сравнение

```sh
node compare.cjs
node stress.cjs
node compute.cjs
npm install --no-save --package-lock=false playwright@1.62.1 @sparticuz/chromium@143.0.4
export CHROMIUM_PATH="$(node -e "require('@sparticuz/chromium').executablePath().then(console.log)")"
node test-qa.cjs index.html
node test-qa.cjs blood.html
node assembly.cjs
node isolation.cjs
node bench.cjs
```

Для браузерных замеров нужна Linux-среда с доступом к `/proc` и программному WebGL. Можно указать путь к своему Chromium, при этом абсолютные результаты будут зависеть от браузера и оборудования. Сырые результаты этого запуска сохранены рядом с тестами. Контрольные суммы охватывают приложенные эталоны, перенаправляйте результаты повторных запусков в другие файлы.

## Публикация

В [репозиторий отдельного сайта](https://github.com/unfogitable/km-394-blood) попадают только `blood.html` под именем `index.html` и `versions.html`. Модуль встроен, поэтому кеш не смешает страницу одной сборки с движком другой. Не меняйте источник Pages стабильного репозитория.

Для проверки публикации на Linux можно скопировать ответ опубликованной страницы и сравнить его побайтно.

```sh
curl -fsSL https://unfogitable.github.io/km-394-blood/ -o /tmp/km394-live-blood.html
cmp blood.html /tmp/km394-live-blood.html
```

