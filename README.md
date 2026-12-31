# Handwriting-agent
An AI tool that helps you generate handwriting style that looks like original handwriting using randomized handwriting errors in the text. 

## Handwritten Mail

Use it online: https://yilmaztr.github.io/Handwriting-agent/

Turns typed text into handwritten pages. Letters and menus work in English and Turkish.

Run it: `python app.py` (Python 3 only, nothing to install). To put it on a website, upload the whole folder; no server code is needed.

- `engine.js` page layout, letter shapes, ink, paper, PDF and SVG
- `app.js` controls, drawing pads, saving, export
- `photo.js` reads handwriting from a photographed sheet
- `ai.js` optional AI writing help
- `i18n.js` interface languages
- `fonts/` the handwriting fonts and their open licences (`LICENSES.txt`)

Text marks: `~~crossed out~~`, `__underlined__`, `>> ` at the start of a line to right-align it, `---` on its own line for a new page.
## What it does

- **Mistakes:** occasional slips that are put right on the page: a letter written over, a word crossed out and restarted, a forgotten word squeezed in. Set how often under Hand, or turn them off.
- **Your own handwriting:** under Hand, choose "Use a photo of my handwriting", print the sheet, fill it in, and photograph it.
- **AI writing help (optional):** connect your own OpenAI, Anthropic, Google Gemini or OpenRouter key, or any OpenAI-compatible address such as a local model. Without it, everything else works as usual.

## Privacy

Your letter and handwriting are kept only in your own browser. Untick "Keep my work in this browser" to delete them, or use Save to keep a file. Photos are read on your device.
If you connect an AI service, pressing an AI button sends your letter or instructions straight to that service. Your key is forgotten when you close the tab unless you choose to remember it, and it is never written into saved letter files.
