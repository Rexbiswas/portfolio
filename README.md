# Retro Portfolio OS — Rishi Biswas

An interactive, dual-interface **Retro Portfolio Operating System** built with React 19, Vite 6, Zustand, and Express.js:

- **Desktop Experience:** Windows 95/98-inspired operating system with draggable/resizable windows, Start Menu, Taskbar, Virtual File System, Control Panel, Terminal, and classic Win98 dialogs.
- **Mobile Experience:** Nokia Lumia / Windows Phone 8-inspired Metro UI with customizable Live Tiles, horizontal Pivot Navigation (`START`, `APPS`, `PORTFOLIO`, `ABOUT`), dynamic App List, hardware-style Torch, and full-screen mobile applications.

---

## Key Features

### 1. Windows 98 Desktop OS
- **Desktop Shell & Window Manager:** Boot/shutdown flow, draggable desktop icons with position persistence, marquee selection, desktop context menu, cascading/tiling windows, snap modes, minimize/maximize/restore, and z-index focus management.
- **Start Menu & Taskbar:** Registry-driven Start Menu (`Programs`, `Documents`, `Settings`, `Search`, `Help`, `Run`, `Shut Down`), Quick Launch bar, live system tray clock/calendar, network indicator, Notification Center, and real-time **Taskbar Weather** with a **Windows 98 GPS Map** window (`OpenStreetMap` + reverse geocoding).
- **Virtual File System (`C:\`):** Persistent `localStorage`-backed virtual filesystem (`Desktop`, `Documents`, `Projects`, `System`) with create, rename, copy/cut/paste, delete/restore via **Recycle Bin**, and file-type associations.
- **Keyboard Shortcut Engine:** Context-aware Windows-style shortcuts (`Ctrl+Esc`, `Alt+F4`, `Alt+Tab`, `Alt+Space`, `F1`, `F2`, `F3`, `F5`, `Shift+F10`, `Delete`, `Ctrl+A/C/X/V`) with active/locked/suspended OS keyboard modes.
- **Authentic Control Panel (`Control Panel.exe`):** Classic & Category views with functional applets — **Display** (`Background`, `Screen Saver`, `Appearance`, `Settings`), **Themes**, **Mouse** (`Buttons`, `Pointers`, `Motion` with Jack-in-the-Box test), **Keyboard**, **Sounds**, **Date & Time** (live analog clock + regional formatting), **Folder Options**, **Power Management**, **System**, **Network**, **Users**, and **Recycle Bin**.

### 2. Nokia Lumia / Windows Phone 8 Mobile UI
- **Lock Screen & Start Screen:** Customizable lock wallpapers, live tile sizes (`small`, `medium`, `wide`, `large`), drag/resize/pin/unpin tile customization, and real-time Wi-Fi/offline status bar.
- **Pivot Navigation & App List:** Swipeable/clickable Metro pivot (`START`, `APPS`, `PORTFOLIO`, `ABOUT`) and alphabetically grouped, searchable App List generated from `appRegistry.js`.
- **Mobile System & Portfolio Apps:** Mobile-adapted **My Profile**, **Projects**, **Resume**, **Skills**, **Experience**, **Education**, **Contact**, **GitHub**, **Persona AI**, **File Explorer**, **Weather**, **Torch** (using camera flashlight API when supported with screen-light fallback), and **Settings**.

### 3. Integrated Applications
- **Persona AI (`OsAiShell` & Mobile):** Real-time **Server-Sent Events (SSE)** streaming assistant powered by Gemini on the Express backend (`/api/os-ai`), grounded in verified CV data with automatic local CV fallback, Jarvis-style speech synthesis, and voice-command microphone input.
- **Portfolio Applications:** `About Me`, `Resume Viewer` (serves `public/document/Rishi_Biswas_Full_Stack_Developer_CV.pdf` and `public/resume.pdf`), `Projects` (`Syncode`, `Digital Times`, `Coral Cookies`, `Lumora Books Library`, `Rex DevKit`), `Skills` (Windows 98/IE5 `about:skills` browser dashboard), `Experience` (INSD), `Education`, `Contact`, and `GitHub Explorer`.
- **OS Utilities:** `File Explorer`, `My Computer`, `Notepad`, `Terminal.exe` (with VFS commands `dir`/`ls`, `cd`, `pwd`, `tree`, `type`/`cat`, `mkdir`, `touch`, `del`, `find`, and app launchers), `Calculator`, `Task Manager`, `App Manager`, `Search OS`, `Keyboard Shortcuts`, and `Help`.

---

## Tech Stack

- **Frontend:** React 19, Vite 6, JavaScript (JSX), Zustand 5, React Router v7, Framer Motion, GSAP, Locomotive Scroll, Lucide React, Tailwind CSS v4 + Vanilla CSS
- **Backend:** Node.js, Express 5, `dotenv` (SSE streaming for `/api/os-ai` and weather proxy `/api/weather`)
- **Tooling:** ESLint 9 (`eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`)

---

## Project Structure

```text
Portfolio/
├── backend/
│   ├── server.js                  # Express server (/api/os-ai, /api/weather, /api/health)
│   └── src/
│       ├── controllers/           # osAiController.js, weatherController.js
│       ├── data/                  # Grounded portfolioKnowledge.js
│       ├── middleware/            # Rate limiting & request validation
│       ├── prompts/               # Persona AI system prompt
│       ├── providers/             # Gemini & OpenAI provider adapters
│       ├── routes/                # osAiRoutes.js, weatherRoutes.js
│       └── services/              # Streaming & provider orchestration
├── public/
│   ├── document/                  # Original CV PDF
│   ├── icons/win98/               # Windows 98 icon assets
│   └── resume.pdf                 # Resume PDF served at /resume.pdf
├── scripts/
│   └── dev-all.mjs                # Runs Vite frontend + Express backend together
└── src/
    ├── apps/                      # AppManager, Calculator, Contact, ControlPanel, Education,
    │                              # github-explorer, KeyboardShortcuts, MyComputer, OsAi,
    │                              # SearchOS, TaskManager, terminal
    ├── components/                # Desktop, RetroWindow, Taskbar, FileExplorer, Notepad,
    │   ├── menus/                 # ApplicationMenuBar, MenuRegistry, MenuActions, MenuDialogs
    │   ├── mobile/                # Lumia UI shell, StartScreen, Pivot, StatusBar, Apps
    │   └── os/                    # Win98Icon, Win98Select, TaskbarWeather, ScreenSaver, etc.
    ├── data/                      # portfolioData.js, skillsData.js
    ├── hooks/                     # Keyboard shortcuts, voice input, Jarvis TTS
    ├── registry/                  # appRegistry.js (single source of truth for apps)
    ├── services/                  # osAiClient.js, weatherService.js
    ├── styles/                    # tokens.css, desktop.css, lumia.css, accessibility.css
    └── system/
        ├── filesystem/            # Virtual FS, persistence, operations, file associations
        ├── keyboard/              # Shortcut manager, scopes, browser conflict handler
        ├── mobile/                # lumiaStore.js
        └── settings/              # settingsStore.js, themeManager.js, soundEffects.js
```

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables (`.env`)
Create a `.env` file in the project root (server-side only — never prefix secrets with `VITE_`):

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
PORT=4000
CORS_ORIGIN=http://localhost:5173

# Weather API (open-meteo works without an API key; or use openweathermap + key)
WEATHER_PROVIDER=open-meteo
WEATHER_API_URL=https://api.open-meteo.com/v1/forecast
WEATHER_API_KEY=
WEATHER_REVERSE_GEOCODE_URL=https://api.bigdatacloud.net/data/reverse-geocode-client
```

### 3. Run Locally
```bash
# Run both frontend (Vite) and backend (Express) concurrently
npm run dev:all
```

Or run them separately:
```bash
npm run dev      # Vite dev server (proxies /api -> http://localhost:4000)
npm run server   # Express backend on port 4000
```

### 4. Lint & Build
```bash
npm run lint
npm run build
npm run preview
```

---

## Author

**Rishi Biswas** — Full-Stack Developer (Delhi, India)
- **GitHub:** https://github.com/Rexbiswas
- **LinkedIn:** https://www.linkedin.com/in/rishi-biswas-0474a6258/
- **Portfolio:** https://portfolio-nu-ivory-6osvaih25l.vercel.app/
- **Email:** rexbiswas1@gmail.com
