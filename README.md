# STANDBY STUDIO

**Zero-dependency real-time Stream Intro, FGC Matchup / Standby & 3D Motion-Graphics Studio for OBS.**

Live web app: **https://n5k-dev.github.io/standby-studio/**

---

## Features

- **🥋 FGC / TSH Live Render Engine (244 Games)**: Stream official PNG character renders & **TSH `eyesights`** directly from **Tournament Stream Helper (`StreamHelperAssets`)** — covering **Tekken 8**, **Street Fighter 6**, **Fatal Fury: City of the Wolves**, **2XKO**, **Guilty Gear -STRIVE-**, **GBVSR**, **KOF XV**, **UNI2**, **DBFZ**, **Smash Ultimate**, and 230+ more titles.
  - Supports **Solo Main** or **VS / Tag Duo** (2 independent fighter slots), asset packs (`full`, `vs_renders`, `versus_screen`, `comic`, `cartoon`, `chibi`, `pixel_art`, etc.), alternate skins/outfits, custom PNG uploads, diagonal VS slices, comic sticker outlines, rim-light auras, duotone tints, bottom fade, fighting-stance animations, VS dividers, and pro nameplates.
- **🗂 Reworked Theme Browser (61 Themes & Multi-Tag Filters)**: Wide modal gallery (`Key T`) with instant search, category counts, combinable multi-tag filters (`FGC`, `TSH Renders`, `Tekken 8`, `SF6`, `CotW`, `2XKO`, `VS Matchup`, `3D Chrome`, `Broadcast Frame`, `Editorial / Riso`, `Retro / CRT`, `Cyber / Neon`, `Street / Graffiti`, `Cinema / Lo-Fi`, `Tactical / HUD`), Live Preview mode, and persistent **★ Favorites**.
- **🧊 Real-Time WebGL 3D Chrome Engine**: Extruded 3D typography with HDR matcap materials, multi-ring 3D orbital phrases with true Z-Buffer depth sorting, 10 3D choreographies, and **Solo 3D Mode + Seamless Loops** over 100% transparent alpha.
- **📺 6 Clean Broadcast Layouts**: *Editorial Magazine Frame*, *Sony PVM Broadcast Rack*, *Retro OS 2099 Desktop*, *Museum Liquid Glass*, *Arcade Kiosk*, and *Cinema Dock* — all with open side frames and optional transparent background for OBS compositing.
- **✋ Direct Canvas Editor (`Gizmo`)**: Click, drag, and resize titles, 3D scenes, **FGC fighters**, countdowns, and corner badges directly on the canvas with magnetic snap guides and arrow-key nudging.
- **📡 Zero-Build, Single-Click Exports**:
  - **OBS HTML** (self-contained standalone HTML file for OBS Browser Source — includes full FGC/TSH live render support, works offline or over HTTPS).
  - **Solo 3D OBS HTML** (transparent-background seamless 3D loop for OBS).
  - **WebM / MP4 Video** & **PNG Snapshot**.
- **🎓 Built-in 15-Step Interactive Tutorial**: Click **Tutorial** in the top bar for a guided walkthrough of every panel.

## Quick Start

1. Open the live web app at **https://n5k-dev.github.io/standby-studio/** — or clone the repo and open `index.html` directly in any modern browser (no server or build step required).
2. Press **`T`** (or click **🗂 Themes**) to filter the 61 presets by category and tags, or open the **🥋 FGC** tab to load any character from the 244 TSH games.
3. Click **OBS HTML** (or **Solo 3D OBS HTML** in the `3D` tab) and add the exported `.html` file as a **Local File** Browser Source in OBS Studio (`1920x1080`, 60 FPS).
