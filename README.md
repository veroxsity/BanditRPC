# BanditRPC

<img src="assets/icon.png" width="80" alt="BanditRPC" />

**A lightweight custom Discord Rich Presence manager for Windows. Set custom text, images, and buttons on your Discord profile without touching any code.**

[![Release](https://img.shields.io/github/v/release/veroxsity/BanditRPC?style=flat-square&color=5865f2&label=release)](https://github.com/veroxsity/BanditRPC/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/veroxsity/BanditRPC/total?style=flat-square&color=57f287&label=downloads)](https://github.com/veroxsity/BanditRPC/releases)
[![Platform](https://img.shields.io/badge/platform-Windows-0078d4?style=flat-square)](https://github.com/veroxsity/BanditRPC/releases/latest)
[![Electron](https://img.shields.io/badge/built%20with-Electron-47848f?style=flat-square&logo=electron&logoColor=white)](https://electronjs.org)
[![License](https://img.shields.io/github/license/veroxsity/BanditRPC?style=flat-square&color=6b6b80)](LICENSE)

## Features

- Set custom details, state, large/small images, and up to 2 buttons
- Save up to 5 named presets and switch between them instantly
- Live presence preview before applying
- Elapsed time display
- Persistent settings — everything is restored on relaunch
- Collapsible UI sections
- Minimises to system tray, runs quietly in the background
- Optional start with Windows

## Download

Grab the latest release from the [Releases](../../releases) page:

- **BanditRPC Setup x.x.x.exe** — standard installer with Start Menu and Desktop shortcuts
- **BanditRPC-portable.exe** — no install needed, run from anywhere

## Setup

### 1. Create a Discord Application

1. Go to [discord.com/developers/applications](https://discord.com/developers/applications)
2. Click **New Application** — the name you give it is what shows as the "game" on your profile
3. Copy the **Application ID** from the General Information page — this is your Client ID
4. Go to **Rich Presence → Art Assets** and upload any images you want to use
5. Use the key names you assign to images in the Large/Small Image Key fields in the app

### 2. Run

1. Paste your **Client ID** into the Connection section and hit **Connect**
2. Fill in your presence fields
3. Hit **Apply Presence**
4. Minimise to tray — the presence keeps running in the background

## Building from Source

```bash
npm install
npm start              # run in dev
npm run build:installer  # produces installer .exe in dist/
npm run build:portable   # produces portable .exe in dist/
```

## Notes

- Discord must be running on your PC for the RPC connection to work
- Image keys must exactly match what you named them in the Discord Developer Portal
- Buttons require valid `https://` URLs

## License

MIT
