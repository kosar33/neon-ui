# README_FOR_NEON — сборка тёмного интерфейса поверх ядра ПИМУ

Ветка `neon-ui` содержит **проверенное ядро** (Эшелон A + B, тег `v1.0.8-core`), визуальный
эталон и реальные данные ПИМУ. Старая светлая вёрстка `v1.0.7` из ветки удалена — тёмный
интерфейс строится с нуля.

## 1. Не менять ни строчки

```
src/core/*     — FSRS-6, fire, diagnose, inputParser, curriculum, ticketGenerator
src/chem/*     — referenceData, thermodynamics, kinetics, equilibrium, colligative,
                 electrolytes, electrochem, colloids, complexes, solutions, protolyticSolver, titrimetry
src/lib/*      — chem, kinetics, storage, tex, units
src/data/*     — pimuExamBank, equations, bugcards, notes
```

Их `*.test.ts` — тоже. Любая правка ядра ломает 513 зелёных тестов и требует отдельного ТЗ.
Ядро только **импортируется**.

## 2. Откуда брать реальные задачи и вопросы

| Файл | Что внутри |
|---|---|
| `src/data/pimuExamBank.ts` | `EXAM_QUESTIONS_45` (все 45 вопросов к экзамену, `scope: 'core32' \| 'extended45'`), `WEEK1_PROBLEMS` (Дни 1–6: точные условия и проверенные ответы), `FORMULA_TEX` (эталонные TeX-строки) |
| `src/data/pimuExtraBank.ts` | **Задачи вне PDF 2019 г.** (`PHOTO_TASKS_33`), канонические аналитические реакции (`ANALYTICAL_REACTIONS_22`), опорные конспекты под билеты (`EXTRA_THEORY_SKELETONS`) |
| `src/data/equations.ts` | уравнения курса |
| `src/data/bugcards.ts` | карточки типичных ошибок |
| `src/chem/referenceData.ts` | Таблицы 1–8 ПИМУ, `ERRATA_ALLOWLIST`, `KS_TABLE`, `POTENTIALS_TABLE` |
| `src/core/curriculum.ts` | реальная программа: Темы 1–12 + `EXT_*`, `dayStart/dayEnd`, `examQuestions` |

Ничего не выдумывать: формулировки вопросов и ответы — только из этих файлов.

### 2.1. Что брать из `pimuExtraBank.ts`

| Массив | Когда использовать |
|---|---|
| `PHOTO_TASKS_33` | **Задачи вне PDF 2019 г.** — Недели 2–4, «Найди баг», задачи `extended45`. 33 задачи: `prompt`, `expected`, `unit`, `topicId`, `scope`; у части есть `cheatSheetBug` — это ошибка/обрыв в шпоре-первоисточнике, её надо показывать как «найди баг», а не как эталон |
| `ANALYTICAL_REACTIONS_22` | Вопросы **№36–45** (аналитические реакции катионов и анионов): 11 катионов + 11 анионов, с условиями, продуктами, мешающими ионами, пламенем, дифференциацией пар (`differential`) |
| `EXTRA_THEORY_SKELETONS` | Опорные конспекты под билеты **№10–11, №22–26, №33–35**: `essence`, `formulasLatex`, `clinicalAnchors`, `traps` |

Правила работы с `PHOTO_TASKS_33`:

* `expected` — эталон; `unit` — единица; `scope` — режим (`core32` / `extended45`).
* Если у задачи есть `cheatSheetBug`, это **не** эталон, а найденная ошибка: показывай её только в режиме «Найди баг».
* Формулы из `formulasLatex` и `FORMULA_TEX` рендерить **только** KaTeX (см. §4).

Эпистемический статус `ANALYTICAL_REACTIONS_22` (поле `epistemicNote`): стандартный канон практикумов медвузов РФ; внутренние протоколы кафедры ПИМУ в открытом доступе не опубликованы.

## 3. Визуальный стиль — `reference/kapital-visual.html`

Эталон: **Obsidian Lab**.

* База: `#0b0b0f` / `#16161e`.
* Акценты: `#8b85ff` (основной), `#2de0c3`, `#ff9d55`, `#a58bff`.
* Приёмы: капсулы `.v`, мобильный `focus-active`, `.rs-pair`, `.steps`, `.bar`, безрамочная вёрстка.

**Не копировать из эталона:**

* 3D-скролл;
* виньетку;
* скрытую пружину;
* `maximum-scale=1` (в `index.html` уже убран);
* подключение Google Fonts с CDN (шрифт — локальный / системный).

## 4. Формулы — только KaTeX

* Все формулы и `RichToken[]` рендерятся **только** через KaTeX и `<ChemFormula/>`.
* Ноль текстовых формул (никаких «H2SO4», «C = m/M» строками) и ноль `$...$` в JSX.
* `<ChemFormula/>` в старой вёрстке жил в `src/components/` и удалён вместе с ней —
  создай его заново как тонкую обёртку над `katex.renderToString(..., { throwOnError: true })`.
* Проверка «все формулы рендерятся без ошибок» уже есть в `src/lib/tex.test.ts` — не ломай её.

## 5. Точки входа

* `index.html` — `theme-color #0b0b0f`, заголовок «Химия без зубрёжки · ПИМУ (46 дней)».
* `src/main.tsx` — `createRoot(...).render(<App/>)`.
* `src/App.tsx` — минимальная заглушка; заменяй её целиком.
* `src/index.css` — `@import "tailwindcss"; @import "katex/dist/katex.min.css";`.

## 6. Режимы экзамена

`ExamScope = 'core32' | 'extended45'`:

* `core32` — вопросы №1–32 (Темы 1–12), базовый 46-дневный маршрут;
* `extended45` — дополнительно №33–45 (комплексы и биогенные элементы).

Вопросы одного режима фильтруются по полю `scope`; тему KPI берём из `topicId`,
который совпадает с id узла в `src/core/curriculum.ts`.