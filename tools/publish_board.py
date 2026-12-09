#!/usr/bin/env python3
"""Publish the Wild Cultures board from the video editor into this site.

  python3 tools/publish_board.py            # export + copy into public/projects/wild-cultures/
  python3 tools/publish_board.py --push     # same, then git commit + push (Vercel deploys)

Source of truth stays in ~/dev/videoEdits/projects/board (Studio). This script:
  1. runs export_web.py there (rebuilds board-web.html from the Studio compositions)
  2. copies board-web.html -> index.html, plus only the files it uses (images, large/, videos, fonts)
  3. makes web-sized copies of the videos with ffmpeg if it is installed (silent loops lose audio)
  4. copies the newest PDF from renders/ as wild-cultures-board.pdf
Set BOARD_DIR to use another source folder.
"""
import os, re, sys, shutil, glob, subprocess

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.expanduser(os.environ.get("BOARD_DIR", "~/dev/videoEdits/projects/board"))
DST = os.path.join(SITE, "public", "projects", "wild-cultures")
FFMPEG = shutil.which("ffmpeg")


def newer(a, b):
    return not os.path.exists(b) or os.path.getmtime(a) > os.path.getmtime(b)


def copy(rel):
    s, d = os.path.join(SRC, rel), os.path.join(DST, rel)
    if not os.path.exists(s):
        print("  missing:", rel)
        return
    os.makedirs(os.path.dirname(d), exist_ok=True)
    if not newer(s, d):
        return
    if rel.endswith(".mp4") and FFMPEG:
        loop = "/videos/" in rel  # full-width loops play muted; keep sound on the others
        audio = ["-an"] if loop else ["-c:a", "aac", "-b:a", "128k"]
        subprocess.run([FFMPEG, "-v", "error", "-y", "-i", s, *audio, "-c:v", "libx264", "-preset", "slow",
                        "-crf", "27", "-pix_fmt", "yuv420p", "-movflags", "+faststart", d], check=True)
    else:
        shutil.copy2(s, d)
    print("  updated:", rel)


def main():
    if not os.path.isdir(SRC):
        sys.exit(f"Board source not found: {SRC} (set BOARD_DIR)")
    print("1. export_web.py")
    subprocess.run([sys.executable, "export_web.py"], cwd=SRC, check=True)
    html = open(os.path.join(SRC, "board-web.html")).read()
    os.makedirs(DST, exist_ok=True)
    open(os.path.join(DST, "index.html"), "w").write(html)

    print("2. media")
    used = set(re.findall(r"footage/[\w./-]+\.(?:jpg|jpeg|png|webp|svg|js|mp4|ttf|woff2?)", html))
    used |= {os.path.relpath(p, SRC) for p in glob.glob(os.path.join(SRC, "footage/board/large/*"))}
    for rel in sorted(used):
        copy(rel)
    # remove files the board no longer uses
    for p in glob.glob(os.path.join(DST, "footage", "**", "*"), recursive=True):
        if os.path.isfile(p) and os.path.relpath(p, DST) not in used:
            os.remove(p)
            print("  removed:", os.path.relpath(p, DST))

    print("3. pdf")
    pdfs = sorted(glob.glob(os.path.join(SRC, "renders", "*.pdf")), key=os.path.getmtime)
    if pdfs:
        d = os.path.join(DST, "wild-cultures-board.pdf")
        if newer(pdfs[-1], d):
            shutil.copy2(pdfs[-1], d)
            print("  updated: wild-cultures-board.pdf <-", os.path.basename(pdfs[-1]))

    if "--push" in sys.argv:
        print("4. git push")
        subprocess.run(["git", "add", "public/projects/wild-cultures"], cwd=SITE, check=True)
        if subprocess.run(["git", "diff", "--cached", "--quiet"], cwd=SITE).returncode == 0:
            print("  nothing changed")
            return
        subprocess.run(["git", "commit", "-m", "Update Wild Cultures board"], cwd=SITE, check=True)
        subprocess.run(["git", "push"], cwd=SITE, check=True)
    else:
        print("Done. Check with `npm run dev`, then run again with --push (or commit + push yourself).")
    if not FFMPEG:
        print("Note: ffmpeg not found, videos were copied at full size (brew install ffmpeg).")


if __name__ == "__main__":
    main()
