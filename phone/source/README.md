# Crosstown phone version
Lighter build served at /crosstown/phone/. The main game (index.html and source/) is not touched.

Build, from this folder: `npm install`, `pip install pillow`, then
`DATA=../../source/data python build_phone.py ..`

What differs from ../../source/src (based on commit 5992ce6):
- src/lean.js (new): compact shapes, shared corners, frees our copy after upload
- cars, people and pictures are separate files instead of being packed into the page
- pictures shrunk at build time; the ground surface is made once and shared
- loading pauses between steps and only draws what is in view; the closest car detail is left out
- the loading step is kept in the address (#step.level), so after a crash it reloads at the lightest level by itself; levels 1 to 4 get lighter
- its own save (crosstown-phone-1), so the main game's save is left alone
- you start with a pistol and 72 rounds
- sharpness recovers after a slow moment instead of staying low
- full building detail only close by, simple buildings out to about 0.4 miles, then haze; roads are split into squares
- block loading is spread over many frames; loading draws all four directions once first
- police never spawn in sight or close ahead of a moving player
- the menu shows where the last run ended (step, level, minutes), to track down crashes
- each shape goes to the graphics chip as soon as it is built (push/settle in lean.js), so loading never holds the whole city twice. Keep the loading peak low: an iPhone 14 crashed on versions that peaked higher
- shadows fade out at the edge of their range; sharpness changes rarely and never blanks a frame; character pictures download together
- unstick() in world.js: about 1,500 walls in the map data sit in exactly the same place as another building and flickered; the taller one is moved out a few cm and the hidden one loses its trim. The main game has the same map data, so it can use this too
