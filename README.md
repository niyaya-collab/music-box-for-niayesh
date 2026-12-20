# A Little Music Box for Niayesh

A quiet, lilac-toned music box that lives in the browser: a small lacquered box with a hinged lid, a winding key, and a framed photo of Niayesh that slowly turns like a music-box carousel. Open the lid and an original music-box waltz starts to play.

- Pure HTML, CSS and JavaScript — no frameworks, no trackers, no external requests.
- The melody is an original piece written for this page (3/4 waltz in F major, music-box tines, soft reverb, seamless 51.6 s loop).
- Fonts (Vazirmatn, Great Vibes) are self-hosted.
- Tap the photo (or the little hearts below) to change it; the back of the medallion holds a drawing of the two of you.
- `robots.txt` asks search engines not to index the page, so it stays a private little gift.

Live: https://niyaya-collab.github.io/music-box-for-niayesh/

## Run locally

```bash
python -m http.server 8000
# then open http://localhost:8000
```

## Files

```
index.html
assets/css/style.css     the box, lid, medallion and layout
assets/js/musicbox.js    open/close, music fades, petals and sparkles
assets/photos/           photos shown in the medallion
assets/music/music-box.mp3
assets/fonts/
```

A companion letter lives here: https://niyaya-collab.github.io/letter-for-niayesh/
