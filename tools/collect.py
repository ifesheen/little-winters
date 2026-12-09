#!/usr/bin/env python3
"""Copy Feshi's Christmas works into Little Winters (originals are never touched).

Run again after editing one of the source projects:  python3 tools/collect.py
"""
import shutil
import subprocess
from pathlib import Path

APP = Path(__file__).resolve().parent.parent
ROOT = APP.parent
FFMPEG = "/opt/homebrew/bin/ffmpeg" if Path("/opt/homebrew/bin/ffmpeg").exists() else "ffmpeg"

NC = "christmas-cards-feshi/assets"
TA = "tree-app/assets"

ART = {
    "door": [f"{NC}/door.webp", f"{NC}/village.webp", f"{TA}/village.jpg"],
    "clouds": [f"{TA}/gifts.jpg", f"{NC}/chandelier.webp", f"{NC}/ladder.webp", f"{NC}/snowcloud.webp",
               f"{NC}/planet.webp", f"{NC}/orbit.webp", f"{TA}/globe.jpg", f"{NC}/candle.webp"],
    "moon": [f"{NC}/sleeper.webp", f"{NC}/lullaby.webp", f"{NC}/moonvillage.jpg", f"{NC}/moonbells.jpg",
             f"{NC}/moon.jpg"],
    "ribbon": [f"{NC}/road.webp", f"{NC}/ribbon.jpg", f"{TA}/road.jpg"],
    "upside": [f"{NC}/fall.webp", f"{TA}/upside.jpg", f"{NC}/desert.jpg", f"{NC}/clocks.jpg"],
    "reindeer": [f"{TA}/reindeer-face.jpg", f"{TA}/reindeer.jpg", f"{NC}/reindeer.jpg"],
    "paris": [f"{TA}/pixel.jpg", f"{TA}/cafe.jpg", f"{TA}/box.jpg"],
    "noel": [f"{NC}/globe.webp", f"{NC}/paris.webp"],
    "tree": ["tree-app/brag-output/brag.jpg", "tree-app/cinemagraph/tree-intro.png", f"{TA}/baubles.jpg",
             f"{TA}/ornament.jpg"],
    "advent": ["advent-feshi/house.webp", "christmas-magazine/assets/img/advent-poster.jpg"],
    "keys": ["play-keyboard/portfolio-kit/art/winter.png", "play-keyboard/portfolio-kit/cover-1600x1000.jpg",
             "play-keyboard/mockup/magical-keyboard-mockup.png"],
    "pages": [f"{TA}/starrain.jpg", f"{TA}/bells.jpg", f"{TA}/saturn.jpg"],
}

FILMS = {
    "moon": ["moon-motion/moon-motion-sound.mp4"],
    "ribbon": ["christmas-motion/christmas-v3.mp4", "christmas-motion/christmas-v2.mp4"],
    "noel": ["christmas-cards-feshi/brag-output/brag.mp4"],
    "tree": ["tree-app/brag-output/brag.mp4"],
    "keys": ["play-keyboard/portfolio-kit/film-1280x800.mp4"],
}

# name -> (source folder, entries to copy)
APPS = {
    "noel": ("christmas-cards-feshi", ["index.html", "style.css", "*.js", "motion.html", "assets"]),
    "tree": ("tree-app", ["index.html", "*.css", "*.js", "icon.svg", "manifest.webmanifest", "assets"]),
    "advent": ("advent-video", ["index.html", "style.css", "js", "photos"]),
    "street": ("advent-feshi", ["index.html", "style.css", "house.webp", "js"]),
    "frozen": ("advent-calendar-game", ["index.html"]),
    "keyboard": ("play-keyboard/share", ["index.html", "style.css", "*.js"]),
    "magazine": ("christmas-magazine", ["index.html", "css", "js", "assets/fonts", "assets/img"]),
}


def run(*args):
    subprocess.run([FFMPEG, "-v", "error", "-y", *args], check=True)


def art():
    for world, files in ART.items():
        out = APP / "art" / world
        shutil.rmtree(out, ignore_errors=True)
        out.mkdir(parents=True)
        n = 0
        for rel in files:
            src = ROOT / rel
            if not src.exists():
                print("  missing", rel)
                continue
            n += 1
            run("-i", str(src), "-frames:v", "1", "-vf",
                "scale='min(1500,iw)':'min(1500,ih)':force_original_aspect_ratio=decrease,format=yuvj420p",
                "-q:v", "3", str(out / f"{n}.jpg"))
            run("-i", str(out / f"{n}.jpg"), "-vf",
                "scale=240:240:force_original_aspect_ratio=increase,crop=240:240", "-q:v", "4",
                str(out / f"{n}-s.jpg"))


def scene():
    """The cloud globe that the whole design is built around."""
    (APP / "scene").mkdir(exist_ok=True)
    shutil.copy2(ROOT / f"{NC}/snowcloud.webp", APP / "scene" / "cloud.webp")


def films():
    out = APP / "films"
    out.mkdir(exist_ok=True)
    for world, files in FILMS.items():
        for i, rel in enumerate(files, 1):
            src = ROOT / rel
            if not src.exists():
                print("  missing", rel)
                continue
            dst = out / f"{world}-{i}.mp4"
            if not dst.exists() or dst.stat().st_mtime < src.stat().st_mtime:
                run("-i", str(src), "-vf", "scale='min(1280,iw)':-2", "-c:v", "libx264", "-crf", "26",
                    "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k",
                    "-movflags", "+faststart", str(dst))
            run("-ss", "3", "-i", str(dst), "-frames:v", "1", "-q:v", "4", str(out / f"{world}-{i}.jpg"))


def apps():
    for name, (folder, entries) in APPS.items():
        src, out = ROOT / folder, APP / "works" / name
        if not src.exists():
            print("  missing", folder)
            continue
        shutil.rmtree(out, ignore_errors=True)
        out.mkdir(parents=True)
        for entry in entries:
            for item in src.glob(entry):
                dst = out / item.relative_to(src)
                dst.parent.mkdir(parents=True, exist_ok=True)
                if item.is_dir():
                    shutil.copytree(item, dst, ignore=shutil.ignore_patterns("original", ".DS_Store", "*.mp3"))
                else:
                    shutil.copy2(item, dst)


if __name__ == "__main__":
    for step in (art, scene, films, apps):
        print(step.__name__)
        step()
    print("done")
