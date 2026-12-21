# Doodle Club

Open `public/index.html` directly for local practice or run this from the repository root.

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory public
```

Visit http://127.0.0.1:8080. No build step or dependencies are required.

## Layout

- `public/index.html` contains the home and practice screens.
- `public/css/` holds shared styles and one stylesheet per screen.
- `public/js/home.js` handles nickname storage and navigation.
- `public/js/canvas.js` handles pointer input, drawing, history and toolbar actions.
- `public/assets/images/` holds static artwork.

Serve only `public/` as the web root. Keep future server code and private data outside it.
