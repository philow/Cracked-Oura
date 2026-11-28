<div align="center">
  <img src="frontend/public/icon.png" alt="Cracked Oura Logo" width="128">
  <h1>Cracked Oura</h1>
  <p><b>Free application that gives you full access to your Oura ring data.</b></p>
  
  [![GitHub release](https://img.shields.io/github/v/release/EIrno/Cracked-Oura?label=Latest%20Release)](https://github.com/EIrno/Cracked-Oura/releases/latest)
  ![Status](https://img.shields.io/badge/Status-Alpha-red)
</div>

---

### Pay for the ring, not for the app that is not even that good
Oura ring paywalls the data behind a subscription, but luckily you can export your data from Oura and import it to Cracked Oura.

**Cracked Oura** is an open-source desktop application that provides full access to your health metrics, stored locally on your machine.

**Key Benefits**
- **No Subscription:** See all of your Oura ring data without subscription. 
- **Privacy First:** Your data is stored locally in an SQLite database. It never leaves your computer unless you export it.
- **Advanced Analytics:** Visualize trends, correlations, and deeper insights than the standard app provides. 

<img width="1470" height="916" alt="Cracked Oura front page" src="https://github.com/user-attachments/assets/cda629a9-5072-4a5f-9e5d-6ddb3873c0f0" />

---

## Features

### Oura ring data without subscription
See all of your Oura ring data without subscription. Thanks to EU's right to data portability, you can export your data from Oura and import it to Cracked Oura. 

**Automation that requests your data from Oura and imports it to Cracked Oura.** This populates the local database with your data. Population can also be done manually by importing a zip file from Oura that you can find in https://membership.ouraring.com/data-export. 

<img width="1470" height="916" alt="Cracked Oura automation" src="https://github.com/user-attachments/assets/8aa42539-f014-4254-8885-9d6dfabf13b2" />
<img width="1470" height="916" alt="Cracked Oura logn term charts" src="https://github.com/user-attachments/assets/6cbd5345-d81e-4000-ade0-a0ea4e21508c" />


### Desktop Dashboard that can be customized
View your Sleep, Readiness, and Activity scores, etc in a desktop dashboards that is at least as good as the official Oura dashboard. The dashboards can be customized to show the data that you want to see. 

<img width="1470" height="916" alt="Cracked Oura widget editor" src="https://github.com/user-attachments/assets/39103072-e176-4b13-86df-95eaacdd3ac1" />
<img width="1470" height="916" alt="Cracked Oura layout editor" src="https://github.com/user-attachments/assets/43925f97-9d94-48aa-8b26-36a096499c0c" />

### AI Health Analyst
Oura's own AI advisor is quite limited. It does not have access to your historical data and cannot answer questions about your health trends, because it has only a few days of data available. 

Cracked Oura can leverage local LLMs to analyze your health data and provide insights. 

> [!NOTE]
> This feature is still experimental, not documented, and under development and will be improved in the future. 

<img width="1470" height="916" alt="Cracked Oura advisor" src="https://github.com/user-attachments/assets/e9ce6ac2-60da-486f-a01f-8cd03dce6337" />

---

## Getting Started

### Installation
1.  **Download** the latest release for your operating system:
    -   [Download for macOS (.dmg)](https://github.com/EIrno/Cracked-Oura/releases)
    -   [Download for Windows (.exe)](https://github.com/EIrno/Cracked-Oura/releases) *(Coming Soon)*

2.  **Install & Run** the application.
3.  **Login** to your Oura account when prompted to sync your historical data.


> [!NOTE]
> Most of the features are still experimental and under development and will be improved in the future. 

### Troubleshooting

> **"App is damaged and can't be opened"** (macOS)
> This is a known Gatekeeper issue because the app is not notarized by Apple.
> To fix, move the app to your `Applications` folder and run this in Terminal:
> ```bash
> sudo xattr -cr "/Applications/Cracked Oura.app"
> ```

> [!NOTE]
> This project is not affiliated with, associated with, or endorsed by Oura Health Oy. Use at your own risk.

---

## For Developers

We welcome contributions.

### Tech Stack
-   **Frontend:** Electron, React, TypeScript, Tailwind
-   **Backend:** Python, FastAPI, SQLite

### Build from Source
```bash
# 1. Clone Repository
git clone https://github.com/EIrno/Cracked-Oura.git
cd Cracked-Oura

# 2. Install dependencies (creates backend/venv and installs the Python stack)
cd frontend
npm install
npm run setup:backend

# 3. Run in development (Vite + Electron; Electron starts the backend itself)
npm run dev
```

> **Windows, macOS and Linux use the same commands.** The npm scripts resolve the
> correct virtualenv interpreter for the platform (`venv\Scripts\python.exe` on
> Windows, `venv/bin/python` elsewhere), so there is no `source venv/bin/activate`
> step any more.

### Build for Production
To create a standalone installer for your current platform:
```bash
cd frontend
npm run build
```

Or target a platform explicitly:
```bash
npm run build:win     # Windows: NSIS installer (.exe)
npm run build:mac     # macOS: .dmg
npm run build:linux   # Linux: AppImage + .deb
```

The installers are written to `frontend/release/`. The build pipeline:

1. `npm run build:backend` freezes the FastAPI backend with PyInstaller
   ([backend/build.spec](backend/build.spec)) into `backend/dist/backend/`.
2. Vite builds the renderer and TypeScript compiles the Electron main process.
3. electron-builder packages both, embedding the backend executable as
   `resources/backend`, which the Electron main process launches at startup.

> **Building for a different OS than you are on is not supported by this setup.**
> PyInstaller produces a native executable, so a Windows `.exe` must be built on
> Windows and a macOS `.dmg` on macOS. Use a CI matrix if you need all three.

> [!NOTE]
> The packaged app requires internet access on first launch (or first sync) to
> download the Chromium build Playwright uses for the automated Oura export.
> It is cached in `%APPDATA%\CrackedOura\browsers` (Windows),
> `~/Library/Application Support/CrackedOura/browsers` (macOS) or
> `~/.local/share/CrackedOura/browsers` (Linux).
