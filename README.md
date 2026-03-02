<p align="center">
  <img src="https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=white" alt="React" />
  <img src="https://img.shields.io/badge/Vite-5.3-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Zustand-4.5-orange?style=for-the-badge" alt="Zustand" />
  <img src="https://img.shields.io/badge/Framer_Motion-11-FF0055?style=for-the-badge&logo=framer&logoColor=white" alt="Framer Motion" />
  <img src="https://img.shields.io/badge/TailwindCSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="TailwindCSS" />
  <img src="https://img.shields.io/badge/Firebase-Hosting-FFCA28?style=for-the-badge&logo=firebase&logoColor=black" alt="Firebase" />
</p>

<h1 align="center">🧹 Latarnik Simulator 2026</h1>
<h3 align="center"><em>Droga do Czystości</em></h3>

<p align="center">
  Humorystyczny symulator sprzątania oparty na prawdziwych wydarzeniach.<br/>
  Wciel się w <strong>Szymona "Latarnika" Prokopiuka</strong> i udowodnij współlokatorom,<br/>
  że potrafisz utrzymać mieszkanie w czystości. Albo przynajmniej spróbuj.
</p>

<p align="center">
  <a href="#-rozgrywka">Rozgrywka</a> •
  <a href="#-mini-gry">Mini-gry</a> •
  <a href="#-system-fabularny">Fabuła</a> •
  <a href="#%EF%B8%8F-instalacja">Instalacja</a> •
  <a href="#-tech-stack">Tech Stack</a> •
  <a href="#-struktura-projektu">Struktura</a>
</p>

---

## 🎮 O grze

**Latarnik Simulator 2026** to przeglądarkowa gra singleplayer, w której zarządzasz czystością mieszkania studenckiego jako Szymon — legendarny bałaganiarz, który musi przejść drogę od chaosu do (względnej) czystości.

Gra łączy mechaniki **symulacji**, **mini-gier arcade** i **dialogów fabularnych** w pixel-artowej estetyce z nowoczesnym UI.

> *"Szymon, ten kosz sam zaraz wyjdzie z kuchni."* — Michał

---

## 🕹️ Rozgrywka

### 🗺️ Pokoje
Mieszkanie składa się z **4 pomieszczeń**, każde z własnym stanem czystości:

| Pokój | Opis | Przykładowe zadania |
|-------|------|---------------------|
| 🍳 **Kuchnia** | Epicentrum bałaganu | Zmywarka-Tetris, lodówka grozy, kosz niekończący się |
| 🚿 **Łazienka** | Teren wymagający odwagi | Szorowanie tronu, lustro prawdy, eksmisja włosów z odpływu |
| 🚪 **Przedpokój** | Slalom amazona | Puzzle obuwnicze, deptanie kartonów, odkurzacz-snake |
| 🛏️ **Pokój Szymona** | Sekretna misja medytacyjna | Oczyszczenie przeszłości |

### 🛠️ Narzędzia
Klawisze `1-6` wybierają narzędzie — każde zadanie wymaga odpowiedniego:

| Slot | Narzędzie | Typ |
|------|-----------|-----|
| 1 | 🧽 Gąbka | `sponge` |
| 2 | 🧹 Mop | `mop` |
| 3 | 🪣 Miotła | `broom` |
| 4 | 🗑️ Worek | `bag` |
| 5 | 📱 Telefon | `phone` |
| 6 | 🧴 Płyn | `detergent` |

### 📊 Systemy rozgrywki

- **💰 XP & Levele** — zdobywaj doświadczenie za każde zadanie; bonus za wysoki trust
- **🤝 System Zaufania** — współlokatorzy Michał 🧑‍💼 i Bartek 🎸 reagują na Twoje działania
- **🔥 Combo System** — szybkie akcje budują combo (max 5s przerwy)
- **🌿 Break Meter** — Szymon potrzebuje przerw, idź do okna gdy meter spada
- **🏆 Osiągnięcia** — 16 achievementów, w tym 6 ukrytych easter-eggów
- **⏰ Cykl dnia** — rano, dzień, wieczór, noc wpływają na atmosferę

---

## 🎯 Mini-gry

Każde zadanie to mini-gra z unikalną mechaniką:

| Mini-gra | Mechanika | Użycie |
|----------|-----------|--------|
| 🧽 **Scrub** | Szorowanie ruchami kursora | Mycie naczyń, toalety, blatów |
| 🧹 **Sweep** | Zamiatanie z precyzją | Okruchy, podłogi, ślady po batalii |
| ⚖️ **Balance** | Utrzymanie równowagi | Mopowanie, wieszak, test rękawiczki |
| ⚡ **QTE** | Quick Time Events — reaguj na czas | Otwieranie, wyłączanie, łapanie mydła |
| 📦 **Sorting** | Sortowanie przedmiotów | Naczynia, lodówka, buty |
| 🎮 **Tetris** | Układanka zmywarkowa | Załadunek zmywarki |
| 🐍 **Snake** | Prowadź odkurzacz jak Snake | Odkurzanie trasy z przeszkodami |
| 👆 **Swipe** | Szybkie gesty swipe | Wiązanie worków, deptanie kartonów |
| 🔍 **Fridge Inspect** | Inspekcja lodówki | Sprawdzanie dat, znajdowanie pleśni |
| 🪞 **Mirror Polish** | Polerowanie lustrzane | Lustro prawdy |
| 🪰 **Fly Combat** | Walka z muchami | Odkurzaj 100 muchek w Pladze |
| 💀 **Survival** | Fale przetrwania | Boss: Kosz niekończący się |

---

## 📖 System fabularny

### Struktura aktów

```
AKT 1 — PODSTAWY PRZETRWANIA (Tutorial)
  ├── 1.1  Worek — odcinek pilotażowy
  ├── 1.2  Jedno naczynie
  └── 1.3  Blat operacyjny

AKT 2 — KUCHNIA NA POWAŻNIE
  ├── 2.1  Gotowanie i co dalej
  ├── 2.2  Zmywarkowy Tetris
  └── 2.3  Lodówka grozy

AKT 3 — ŁAZIENKA: KRAINA ODWAGI
  ├── 3.1  Prysznic po Szymonie
  ├── 3.2  Sanitarna Ceremonia [BOSS: Hard Stain]
  └── 3.3  Lustro prawdy

🪰 PLAGA MUCH (Akt Specjalny)
  ├── P.1  Źródło — znajdź plagę w lodówce
  ├── P.2  Hazmat Mode — ratuj lodówkę
  ├── P.3  Polowanie — 100 much do odkurzenia
  ├── P.4  Sprzątanie po bitwie
  └── P.5  Trybunał — wytłumacz się Michałowi

AKT 4 — PRZESTRZENIE WSPÓLNE
  ├── 4.1  Przedpokój Amazon
  └── 4.2  Odkurzanie — trasa przeszkód

AKT 5 — BOSSY
  ├── B.1  Kosz Niekończący się [BOSS: Survival]
  ├── B.2  Łazienka Finałowa [BOSS: Multi-stage]
  └── B.3  Inspekcja Pawła [FINAL BOSS: Biała Rękawiczka]

AKT 6 — SEKRET
  └── Pokój Szymona — misja medytacyjna
```

### Postacie

| Postać | Rola | Styl |
|--------|------|------|
| 🧹 **Szymon** | Gracz; legendarny bałaganiarz | Narzeka, ale stara się |
| 🧑‍💼 **Michał** | Współlokator-nadzorca | Sarkastyczny komentator, dba o porządek |
| 🎸 **Bartek** | Spokojny współlokator | Milczący obserwator, chroni swoje piwo |
| 🧤 **Paweł** | Właściciel mieszkania | Final boss z białą rękawiczką |

---

## 🏆 Osiągnięcia

<details>
<summary><strong>Kliknij, aby zobaczyć pełną listę (16 achievementów)</strong></summary>

| Osiągnięcie | Opis |
|-------------|------|
| 🗑️ Worek-Kun | Założono pierwszy worek |
| 🔬 Odkrywca Nowych Form Życia | Znaleziono obrzydliwy pojemnik w lodówce |
| 🔍 Pacjent Zero | Znajdź źródło plagi w lodówce |
| 🔥 Lodówka Feniks | Przywróć lodówkę do używalności |
| ⚡ Exterminator | Pokonaj fale muszek |
| 🛡️ Dezynfektor | Oczyść mieszkanie po pladze |
| ✅ Pokuta | Przeproś i napraw sytuację |
| 🎨 Kolor Miłości | Ufarbuj białe pranie na różowo |
| 👑 Latarnik Reborn | Ukończono grę na 100% |
| 🫙 *Babcina Mądrość* | *Znaleziono ukryty ocet* |
| 📱 *Okej Xddd* | *Odpowiedz XD na wszystko* |
| 🖱️ *Kliker Kompulsywny* | *Kliknij 100 razy w nieaktywne obiekty* |
| ⚡ *Speed Demon* | *Ukończ misję w < 30s* |
| 🌿 *Mistrz Przerw* | *Zapal 20 razy* |
| 🔥 *Full Combo* | *Combo 15+ w jednej misji* |
| ✨ *Czyścioch Ekstremalny* | *3 misje z rzędu na 3 gwiazdki* |

*Kursywą = ukryte osiągnięcia*

</details>

---

## ⚙️ Instalacja

### Wymagania
- **Node.js** ≥ 18
- **npm** ≥ 9

### Uruchomienie lokalne

```bash
# Klonowanie repozytorium
git clone https://github.com/<twoj-user>/latarnik-simulator-2026.git
cd latarnik-simulator-2026

# Instalacja zależności
npm install

# Start dev server (Vite HMR)
npm run dev
```

Aplikacja uruchomi się domyślnie pod adresem **http://localhost:5173**

### Build produkcyjny

```bash
npm run build    # → /dist
npm run preview  # podgląd builda
```

### Deploy (Firebase Hosting)

```bash
npm run build
firebase deploy
```

---

## 🧰 Tech Stack

| Warstwa | Technologia | Zastosowanie |
|---------|-------------|--------------|
| ⚛️ UI | **React 18** | Komponenty, stan, rendering |
| ⚡ Bundler | **Vite 5** | Dev server z HMR, build |
| 🗃️ Stan | **Zustand 4** | Globalny store z persist |
| 🎬 Animacje | **Framer Motion 11** | Przejścia, animacje UI, gesty |
| 🎨 Style | **TailwindCSS 3** | Utility-first CSS |
| 🖼️ Ikony | **Lucide React** | Ikony SVG |
| 🎉 Efekty | **canvas-confetti** | Konfetti na achievementy |
| 🌐 Hosting | **Firebase** | Deployment produkcyjny |
| 🖋️ Fonty | **Space Grotesk + Silkscreen** | UI font + pixel art font |

---

## 📁 Struktura projektu

```
flash/
├── public/
│   └── assets/              # Assety statyczne
├── src/
│   ├── components/          # 31 komponentów React
│   │   ├── StartScreen.jsx      # Ekran startowy + tutorial
│   │   ├── GameHUD.jsx          # HUD: XP, trust, czas, mapa
│   │   ├── MissionRenderer.jsx  # Silnik misji
│   │   ├── RoomLayout.jsx       # Renderowanie pokoi
│   │   ├── ToolBar.jsx          # Pasek narzędzi (1-6)
│   │   ├── DialogBox.jsx        # System dialogów
│   │   ├── FlyCombat.jsx        # Mini-gra: walka z muchami
│   │   ├── SnakeMiniGame.jsx    # Mini-gra: odkurzacz Snake
│   │   ├── TetrisDishwasher.jsx # Mini-gra: zmywarka Tetris
│   │   ├── ScrubMiniGame.jsx    # Mini-gra: szorowanie
│   │   ├── SweepMiniGame.jsx    # Mini-gra: zamiatanie
│   │   ├── BalanceMiniGame.jsx  # Mini-gra: równowaga
│   │   ├── SurvivalMiniGame.jsx # Mini-gra: fale przetrwania
│   │   ├── SortingMiniGame.jsx  # Mini-gra: sortowanie
│   │   ├── SmokingMiniGame.jsx  # Przerwa na papierosa
│   │   ├── PlagaCutscene.jsx    # Cutscena plagi much
│   │   ├── TribunalDialogue.jsx # Trybunał z Michałem
│   │   ├── EndScreen.jsx        # Ekran końcowy
│   │   ├── GameOver.jsx         # Ekran game over
│   │   ├── AchievementToast.jsx # Toast z osiągnięciem
│   │   ├── ComboCounter.jsx     # Combo multiplier
│   │   ├── Map.jsx              # Mapa mieszkania
│   │   ├── DevMenu.jsx          # Menu deweloperskie (;)
│   │   └── ...                  # + inne mini-gry
│   ├── data/
│   │   └── missions.js         # Definicje misji i achievementów
│   ├── store/
│   │   └── useGameStore.js     # Zustand store (persist)
│   ├── App.jsx                 # Root — router stanowy
│   ├── main.jsx                # Entry point
│   └── index.css               # Style globalne
├── index.html                  # HTML template
├── vite.config.js              # Konfiguracja Vite
├── tailwind.config.js          # Konfiguracja Tailwind
├── firebase.json               # Konfiguracja Firebase Hosting
└── package.json
```

---

## ⌨️ Sterowanie

| Klawisz | Akcja |
|---------|-------|
| `1` – `6` | Wybór narzędzia |
| `R` | Reset gry (z potwierdzeniem) |
| `;` | Menu deweloperskie |
| `Mysz` | Interakcja z mini-grami |

---

## 🙋 Autorzy

Dedykowane **Szymonowi "Latarnikowi" Prokopiukowi**, na podstawie wydarzeń prawdziwych.

---

<p align="center">
  <sub>Wersja 2026.02 · Made with 🧹 and ☕</sub>
</p>
