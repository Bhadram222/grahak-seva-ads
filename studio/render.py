import asyncio, base64, subprocess, sys, os, time, http.server, threading, functools
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.abspath(__file__))
FPS = 30
PAGE = os.environ.get("PAGE", "index.html")
SCENES = [(0, 5.5), (5.5, 12.5), (12.5, 18.0), (18.0, 26.5), (26.5, 31.0), (31.0, 35.5), (35.5, 40.0)] if PAGE == "son.html" else [(0, 7.6), (7.6, 16.4), (16.4, 23.0), (23.0, 30.0), (30.0, 34.2), (34.2, 40.0)] if PAGE == "mkg_winter.html" else [(0, 5.0), (5.0, 10.5), (10.5, 17.0), (17.0, 21.3), (21.3, 26.5)] if PAGE == "index.html" else [(0, 6.0), (6.0, 13.0), (13.0, 20.0), (20.0, 25.5), (25.5, 33.5), (33.5, 39.0)]

def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    h.log_message = lambda *a: None
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 8765), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()

async def main(mode, args):
    serve()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=[
            "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--enable-webgl"])
        pg = await b.new_page(viewport={"width": 1080, "height": 1920})
        pg.on("console", lambda m: print("console:", m.text) if m.type in ("error", "warning") else None)
        pg.on("pageerror", lambda e: print("pageerror:", e))
        await pg.goto("http://127.0.0.1:8765/" + PAGE)
        await pg.wait_for_function("window.ready === true", timeout=120000)
        if mode == "stills":
            for t in args:
                t0 = time.time()
                d = await pg.evaluate(f"renderAt({t})")
                open(f"still_{t}.jpg", "wb").write(base64.b64decode(d.split(",")[1]))
                print("still", t, round(time.time() - t0, 2), "s")
        else:
            which = [int(a) for a in args] or list(range(1, len(SCENES) + 1))
            for idx in which:
                a, bnd = SCENES[idx - 1]
                out = os.path.join(ROOT, f"{PAGE.split('.')[0]}_seg_{idx}.mp4"); tmp = out.replace(".mp4", ".part.mp4")
                ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(FPS),
                                       "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
                                       "-pix_fmt", "yuv420p", "-r", str(FPS), tmp], stdin=subprocess.PIPE)
                n = int(round((bnd - a) * FPS)); t0 = time.time()
                for k in range(n):
                    d = await pg.evaluate(f"renderAt({a + k / FPS})")
                    ff.stdin.write(base64.b64decode(d.split(",")[1]))
                ff.stdin.close()
                if ff.wait() == 0:
                    os.replace(tmp, out)
                print("scene", idx, n, "frames", round(time.time() - t0, 1), "s", flush=True)
        await b.close()

if __name__ == "__main__":
    os.chdir(ROOT)
    mode = sys.argv[1]
    args = [float(x) for x in sys.argv[2:]] if mode == "stills" else sys.argv[2:]
    asyncio.run(main(mode, args))
