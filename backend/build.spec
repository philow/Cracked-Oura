# -*- mode: python ; coding: utf-8 -*-
"""
PyInstaller spec for the Cracked Oura backend.

Cross-platform by construction: every path is derived from this spec file's
location, so the build works from any current directory on Windows, macOS and
Linux. It is invoked through frontend/scripts/build-backend.mjs.

Build output: backend/dist/backend/  ->  electron-builder packages that folder as
resources/backend (see "extraResources" in frontend/package.json), which is where
frontend/electron/main.ts expects to find the server binary in production.
"""

import os
import sys

from PyInstaller.utils.hooks import collect_all, copy_metadata

try:
    SPEC_DIR = os.path.abspath(SPECPATH)
except NameError:  # allow importing/executing the spec outside PyInstaller
    SPEC_DIR = os.path.abspath(os.path.dirname(__file__))

REPO_ROOT = os.path.dirname(SPEC_DIR)

# --- Data files -------------------------------------------------------------
# Keep the raw source tree available at 'backend/src' inside the bundle. The
# application imports itself as `backend.src...`, so the package must resolve
# both from the PYZ and, for path-based lookups, from this data directory.
datas = [
    (os.path.join(SPEC_DIR, "src"), "backend/src"),
]

# --- Hidden imports ---------------------------------------------------------
hiddenimports = [
    # uvicorn resolves its loop/protocol implementations dynamically
    "uvicorn.logging",
    "uvicorn.loops",
    "uvicorn.loops.auto",
    "uvicorn.protocols",
    "uvicorn.protocols.http",
    "uvicorn.protocols.http.auto",
    "uvicorn.protocols.websockets",
    "uvicorn.protocols.websockets.auto",
    "uvicorn.lifespan",
    "uvicorn.lifespan.on",
    # SQLite driver + SQLAlchemy dialect are chosen by URL at runtime
    "sqlite3",
    "sqlalchemy.dialects.sqlite",
    "sqlalchemy.dialects.sqlite.pysqlite",
    # Playwright: the async API and the internal driver resolver used by
    # automation.py to install Chromium on first run
    "playwright",
    "playwright.async_api",
    "playwright._impl._driver",
    # LangChain uses lazy/dynamic imports that static analysis cannot follow
    "langchain_ollama",
    "langchain_community.utilities",
    "langchain_community.utilities.sql_database",
    "langchain_community.agent_toolkits",
    "langchain_community.agent_toolkits.sql.base",
    "langchain_community.agent_toolkits.sql.toolkit",
    "langchain_community.tools.sql_database.tool",
    "langchain_core.callbacks",
    "langchain_core.callbacks.streaming_stdout",
    "langchain_core.language_models.chat_models",
    "langchain_core.prompts",
]

binaries = []

# --- Package data that static analysis cannot see ---------------------------
# playwright ships a bundled Node.js driver that must be present for
# `playwright install chromium` to work inside the frozen executable.
try:
    _pw_datas, _pw_binaries, _pw_hidden = collect_all("playwright")
    datas += _pw_datas
    binaries += _pw_binaries
    hiddenimports += _pw_hidden
except Exception as exc:  # pragma: no cover - build-time diagnostic
    print(f"[build.spec] WARNING: collect_all('playwright') failed: {exc}")

# langchain* read their own distribution metadata (versions, entry points) at
# import time; without this every import raises PackageNotFoundError.
for _dist in (
    "langchain",
    "langchain-core",
    "langchain-community",
    "langchain-classic",
    "langchain-ollama",
    "langchain-text-splitters",
    "langgraph",
    "langsmith",
    "pydantic",
    "sqlalchemy",
):
    try:
        datas += copy_metadata(_dist)
    except Exception as exc:  # pragma: no cover - build-time diagnostic
        print(f"[build.spec] WARNING: copy_metadata('{_dist}') failed: {exc}")

a = Analysis(
    [os.path.join(SPEC_DIR, "src", "api", "main.py")],
    pathex=[REPO_ROOT],  # so `import backend.src...` resolves from the repo root
    binaries=binaries,
    datas=datas,
    hiddenimports=hiddenimports,
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    # Dev-only and GUI-heavy dependencies the backend never needs at runtime.
    excludes=[
        "tkinter",
        "matplotlib",
        "pytest",
        "black",
        "flake8",
        "faiss",
        "langchain_experimental",
    ],
    noarchive=False,
)

pyz = PYZ(a.pure, a.zipped_data)

exe = EXE(
    pyz,
    a.scripts,
    [],
    exclude_binaries=True,
    name="backend",
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    # UPX can trip antivirus heuristics on Windows and buys little here.
    upx=False,
    # On Windows a console bootloader would flash a black window behind the tray
    # app; on macOS/Linux keep the console so Electron can capture stdout/stderr.
    console=sys.platform != "win32",
    disable_windowed_traceback=sys.platform == "win32",
    argv_emulation=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
)

coll = COLLECT(
    exe,
    a.binaries,
    a.zipfiles,
    a.datas,
    strip=False,
    upx=False,
    upx_exclude=[],
    name="backend",
)
