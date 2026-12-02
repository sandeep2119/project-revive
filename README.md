# Project Revive: CPR Co-Pilot

A lightweight, offline-first demonstration for the Global Shapers Community. It supports, but does not replace, emergency services, dispatcher instructions, CPR training, or clinical judgment.

> **This prototype is not a certified medical device. Have qualified medical professionals review and validate the guidance before real-world deployment.**

---

## Live Application

### Firebase Hosting

https://clone-52f81.web.app

### GitHub Repository

https://github.com/sandeep2119/project-revive

---

## Project Overview

Project Revive is an educational CPR guidance and awareness application designed to demonstrate how simple digital tools can support emergency response workflows.

The application provides:

- Emergency guidance flow
- CPR coaching support
- AED information and pad placement guidance
- CPR metronome audio
- Mobile-responsive interface
- Offline-first operation
- No external API dependencies
- No user data collection

The application is intended solely for education, awareness, and demonstration purposes.

---

## Technology Stack

- HTML5
- CSS3
- Vanilla JavaScript
- Python (utility script for metronome generation)
- Firebase Hosting
- Git
- GitHub

---

## Run Locally

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Open:

```text
http://127.0.0.1:8000
```

Stop with:

```text
Ctrl + C
```

## Firebase Deployment

```powershell
firebase deploy
```

Deploy hosting only:

```powershell
firebase deploy --only hosting
```

Hosting URL:

```text
https://clone-52f81.web.app
```

## GitHub Repository Setup

```powershell
git init
git add .
git commit -m "Initial Project Revive setup"
git remote add origin https://github.com/sandeep2119/project-revive.git
git branch -M main
git push -u origin main
```

## Daily Development Workflow

```powershell
git status
git add .
git commit -m "Describe changes"
git push
firebase deploy
```

## Release Checklist

- Verify CPR workflow
- Verify AED guidance
- Verify metronome playback
- Verify mobile responsiveness
- Push latest code to GitHub
- Deploy to Firebase Hosting
- Verify live website

## Production URLs

GitHub Repository:
https://github.com/sandeep2119/project-revive

Firebase Hosting:
https://clone-52f81.web.app

## Disclaimer

Project Revive is an educational and demonstration application intended to support CPR awareness and training initiatives.

It is not a substitute for emergency medical services, dispatcher instructions, AED device guidance, certified CPR training, or professional medical judgment.


1. In this folder, run `python -m http.server 8000 --bind 127.0.0.1`, then open `http://127.0.0.1:8000` in a modern browser. Python's standard-library server runs only on your PC; no internet connection, packages, or API key is required. Stop it with Ctrl+C.
2. Click **Start emergency guidance**, or type `HELP` or `CPR` and press Enter.
3. Use the assessment, quick check, CPR, AED, and status buttons to simulate the flow. Starting CPR attempts to play the included metronome; use **Start sound** to retry if the browser blocks it. There is no in-app mute button during CPR. Check the device volume. Serve the app as above rather than opening the HTML directly, since some browsers block local audio files.
4. To regenerate the standalone audio, run `python generate_metronome.py`. The resulting `metronome-120bpm.wav` is a six-second, 12-beat seamless loop at 120 BPM.

Use **Screen size** to preview portrait mobile layouts, including 18:9 (360 × 720). The preview scales down to fit a smaller browser window while preserving its aspect ratio; scroll inside the frame to see the full page. **Fit available screen** restores the responsive layout and is the best choice on an actual phone. Changing the preview does not restart the emergency flow.

**Need AED info** shows an example adult pad-placement diagram and an optional browser-synthesized practice voice guide. Voice availability depends on the device and browser; the diagram and text remain available without it. Do not play the practice voice over an actual AED or dispatcher. Follow the AED's pad diagrams and spoken prompts, and use pediatric guidance when appropriate.

The visible 112 number is for India; callers elsewhere must use their local emergency number. The `tel:` link requires a device capable of making calls and does not call automatically. Guidance is written for adult chest compressions; for infants and children, follow the dispatcher and locally approved pediatric guidance. In all cases follow the dispatcher and trained responders.

The app does not collect or transmit data, and does not connect to Ollama. Core messages and state transitions are in `app.js`; a future WhatsApp adapter can map incoming HELP/CPR and button replies to equivalent deterministic transitions. A real integration must handle delivery, concurrent sessions, emergency-number localization, and clinical review; this browser demo does not implement those features.
