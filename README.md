# about me

A little personal page. Plain HTML/CSS/JS, no build step — just open `index.html`.

## editing it

**Everything you'd want to change lives in `config.js`.** Name, bio, tags, status,
accent color, projects, and the "stuff i like" covers. Save, refresh, done.

## adding SteamGridDB covers

1. Go to https://www.steamgriddb.com and search for the game.
2. Open the **Grids** tab and filter to **600x900** (the tall poster shape).
3. Click a grid you like, then right-click the image → **Copy image address**.
   It'll look like `https://cdn2.steamgriddb.com/grid/....png`.
4. Paste it into `config.js`:

   ```js
   { title: "Hotline Miami", img: "https://cdn2.steamgriddb.com/grid/abc123.png", link: "" },
   ```

Tip: hotlinked images can break if SteamGridDB ever moves them. To be safe,
download the image into `assets/covers/` and use `img: "assets/covers/hotline.png"`.

- Square icons/logos: add `size: "square"`.
- Any other shape (gifs, etc): add `size: "free"` and it keeps its own width.
- No image yet? Leave `img: ""` and a generated poster shows instead.

## your avatar + corner buddy

- Drop a gif at `assets/avatar.gif` (a dancing avatar is perfect). The
  **pause dance** button freezes it on the current frame.
- Drop a gif at `assets/corner.gif` for the little character in the bottom-right.
  Add more paths to the `corner` list and the ↻ button cycles through them.

If a file is missing, the page just quietly falls back, so nothing looks broken.

## little extras

- covers tilt in 3D and catch a glare as you move over them
- panels glow under your cursor
- the greeting types itself out
- try the konami code ↑↑↓↓←→←→ b a

## putting it online (free)

On GitHub: **Settings → Pages → Deploy from a branch**, pick your branch and `/ (root)`.
