[![Crosstown: stealing a yellow cab in Midtown](cover.png)](https://samuelmiddleton200.github.io/crosstown/)

# Crosstown

An open-world driving game set in the real streets of Midtown Manhattan. It has a 12-part story with two endings, and it runs in the browser on a computer or a phone.

**Play:** https://samuelmiddleton200.github.io/crosstown/

On a phone, turn it sideways. It is about a 16 MB download, 12 MB on a phone.

## Build
One shared game in `source/`. In that folder: `npm install`, `pip install pillow`, then `python build.py`. It makes:
- `web/`: the computer page. Copy `index.html`, `game.js` and `files/` to the top folder.
- `web/phone/`: the phone page, same `game.js` with smaller pictures. Copy to `phone/`.
- `Crosstown.html`: one file that works offline.

What differs between computer and phone, all switched by `PHONE` (`src/touch.js`) and `LV` (`src/lean.js`, 0 = computer, 1 to 4 = phone detail levels):
- Controls. Computer: W A S D, the view turns with you, and the mouse clicks the buttons on the right. Phone: thumb stick, drag to look, halves of the screen for gas and brake.
- Graphics quality, view distance, and picture sizes.
- Saves: `crosstown-1` on a computer, `crosstown-phone-1` on a phone.

Phone notes: an iPhone 14 crashed on versions with a high loading peak, so shapes go to the graphics chip as soon as they are built (`push`/`settle` in lean.js) and loading pauses between steps. The loading step and level are kept in the address (`#playing.1`), so a crash restarts at a lighter level.

## Credits
- Map data © OpenStreetMap contributors (ODbL)
- People from Microsoft Rocketbox, MIT license: `source/people-license.txt`
- Cars and motorcycles by Sketchfab artists, CC BY 4.0, changed for the game: `source/vehicle-credits.txt`. The Chevrolet Suburban is CC BY-NC 4.0, so this game can't be sold with it included.
