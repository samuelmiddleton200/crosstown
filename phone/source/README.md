# Crosstown phone version
Lighter build served at /crosstown/phone/. The main game (index.html and source/) is not touched.

Build, from this folder: `npm install`, `pip install pillow`, then
`DATA=../../source/data python build_phone.py ..`

What differs from ../../source/src (based on commit 5992ce6):
- src/lean.js (new): compact shapes, shared corners, frees our copy after upload
- cars, people and pictures are separate files instead of being packed into the page
- pictures shrunk at build time; the ground surface is made once and shared
- loading pauses between steps and only draws what is in view; closest car detail is left out except the taxi
- the loading step is kept in the address (#step.level), so after a crash nothing loads until you tap; levels 1 to 3 get lighter
- its own save (crosstown-phone-1), so the main game's save is left alone
