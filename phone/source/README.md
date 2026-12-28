# Crosstown phone version
Lighter build served at /crosstown/phone/. The main game (index.html and source/) is not touched.

Build, from this folder: `npm install`, `pip install pillow`, then
`DATA=../../source/data python build_phone.py ..`

What differs from ../../source/src (based on commit f6124b7):
- src/lean.js (new): compact shapes, shared corners, frees our copy after upload
- cars, people and pictures are separate files instead of being packed into the page
- pictures shrunk at build time; the ground surface is made once and shared
- loading draws the first picture once, not twice
- no endless reload: a second crash shows a message naming the step it stopped at
- its own save (crosstown-phone-1), so the main game's save is left alone
