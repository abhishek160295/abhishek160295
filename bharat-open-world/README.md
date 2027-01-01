# Bharat open world

A playable cel-shaded India in the browser: Delhi, Agra, Jaipur, Varanasi, Mumbai, Kerala, Madurai, Darjeeling and Ladakh at their relative map positions.

- Play: serve this folder (`python3 -m http.server`) and open `index.html`.
- Trailer frames: `film.js` renders every shot as a pure function of time. `dev/film.html` exposes `grab(shot, frame)`.
- Soundtrack: `python3 tools/score.py shots.json film.wav loop.wav` synthesises all music and effects.

Files: `core.js` engine and shaders, `world.js` terrain, `zones.js` the nine places, `props.js` vehicles and signs, `people.js` characters, `game.js` living world and HUD, `play.js` player.

Credits: three.js (MIT), VRoid sample models (CC0), Baloo 2 and Baloo Chettan 2 (OFL), India boundary from DataMeet maps (CC BY 2.5 IN).
