# Crowd Stunt

A digital card stunt, like the ones in a stadium. Each phone in the crowd is one pixel. A server plays an animated GIF across all of them in sync, so the crowd becomes the screen.

## How it works

1. When it starts, the server loads the GIF set in `params.json` using `get-pixels`.
2. Each pixel in each frame is mapped to a seat ID from `seatArray`. The pixel at row 2, column 3 is assigned to `seatArray[2][3]`.
3. All frame data is sent to every page when it loads.
4. When the animation starts, the server sends the current frame index over Socket.io every 50ms and loops back to the start at the end.
5. Each phone looks up its own seat's color for that frame and fills its screen with it.
   - Animated GIFs mark unchanged pixels as transparent (opacity 0), so phones skip those and keep their last color.

## Pages

| Route      | Who uses it | What it does |
|------------|-------------|--------------|
| `/`        | The audience | Enter your seat ID, and your screen becomes your seat's color. |
| `/preview` | The operator | Shows the whole animation as a grid and has start/stop buttons. Starting and stopping need the password. |

If every client disconnects, the animation stops.

## Config

`app/params.json`:

| Key         | Meaning |
|-------------|---------|
| `imageURL`  | Path to the animated GIF. Its width × height must match `seatArray`. |
| `seatArray` | A 2D array of seat IDs, one row per pixel row. IDs can be numbers (`0, 1, 2…`) or strings (`"r1s1"`). |
| `pw`        | Password for starting and stopping from `/preview`. |

`app/test_video_params.json` is a smaller 4×4 example that uses `r#s#` seat IDs. To use it, swap it in for `params.json`.

GIFs are kept in `app/public/images/`.

## Running

Run these from `app/`:

```
npm install
node app.js        # serves on :8080
```

For development:

```
grunt              # nodemon + watch (Sass, uglify, jshint, livereload)
grunt compile      # one-off build of css/js
```

- Sass source is in `src/scss/` and builds to `public/css/main.css`.
- JS source is in `src/js/master.js` and builds to `public/js/master.min.js`.

## Known quirks

- `npm start` points to `./bin/www`, which doesn't exist. Use `node app.js` instead.
- The views hardcode the socket URL as `http://localhost:8080/`. Phones on other devices can't connect until you change it to the server's LAN IP or hostname.
- The password is checked over a plain socket, so it isn't real security.
- `loadData.js` and `parseData.js` are leftover stubs that nothing uses.
- The dependencies are from 2017 (Express 4.13, Socket.io 1.7), and the client loads Socket.io 2.0.3 from a CDN.
