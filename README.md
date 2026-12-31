# Handwriting-agent
An AI tool that helps you generate handwriting style that looks like original handwriting using randomized handwriting errors in the text. 

## Handwritten Mail

Use it online: https://yilmaztr.github.io/Handwriting-agent/

Turns typed text into handwritten pages. Works in English and Turkish.

Run it: `python app.py` (Python 3 only, nothing to install). To put it on a website, upload the whole folder; no server code is needed.

- `engine.js` page layout, letter shapes, ink, paper, PDF and SVG
- `app.js` controls, drawing pads, saving, export
- `fonts/` the handwriting fonts and their open licences (`LICENSES.txt`)

Text marks: `~~crossed out~~`, `__underlined__`, `>> ` at the start of a line to right-align it, `---` on its own line for a new page.
Letters are not stored anywhere. Use Save to keep one as a file.
