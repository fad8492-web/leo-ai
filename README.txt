LEO AI v2.0 - Neon Galaxy visual update
Files:
- index.html: responsive mobile-first prototype UI
- manifest.json: installable web app metadata
- sw.js: service worker cache

This is a front-end prototype, not a production AI app.
Not yet connected: real LLM backend, live web/news/weather/prayer APIs, cloud memory, production speech/translation, image analysis, licensed music provider, smart-home hub, native iOS/CarPlay app.
Car Mode is a prototype interface only. True Apple CarPlay integration requires a native iOS app, eligible CarPlay entitlement/category and Apple's approval. Do not use phone controls while driving.
Never put API keys in client-side files. Connect services through a secure backend.

Latest update: added home-screen prayer-time and Qibla cards. GPS location permission and Qibla bearing calculation are available in-browser. Official prayer timetable/API, live countdown, adhan notifications, and compass sensor integration are not yet connected.

Character update: added leo-character.png, the approved 3D chibi-style LEO character, to the home screen with a subtle idle float animation. This is a static image with CSS motion, not a rigged 3D model or real facial/mouth animation yet.

Qibla compass update: interactive compass dial and heading-relative pointer added. Requires location permission and device orientation sensor permission; sensor availability varies by iPhone/browser. If orientation is unavailable, the dial displays bearing relative to true north only.


LEO Car Mode update: enlarged driving-friendly controls, Apple Maps destination handoff, music app shortcut, and text-command demo. This remains a web prototype; native Apple CarPlay display and real AI voice services are not connected.
