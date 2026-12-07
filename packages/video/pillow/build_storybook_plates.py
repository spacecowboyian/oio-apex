#!/usr/bin/env python3
"""Build short clean-footage plates for the interactive Storybook caption previews.

These plates contain no graphics. The Video stories draw live captions in the
browser; the local studio uses Pillow + FFmpeg for downloadable exports.
"""
import argparse
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "pillow"


def plate(source, orientation, sequence=False):
    vertical = orientation == "vertical"
    name = f"caption-{'sequence-' if sequence else ''}{orientation}.clean.mp4"
    output = OUT / name
    if vertical:
        filters = "fps=30,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920"
    else:
        filters = ("fps=30,split[fgsrc][bgsrc];"
                   "[fgsrc]scale=608:1080[fg];"
                   "[bgsrc]scale=1920:1080:force_original_aspect_ratio=increase,"
                   "crop=1920:1080,boxblur=30[bg];"
                   "[bg][fg]overlay=(W-w)/2:0")
    start = 12.5 if sequence else 14.48
    frames = 91 if sequence else 32
    command = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-ss", str(start),
               "-i", str(source), "-vf" if vertical else "-filter_complex", filters,
               "-frames:v", str(frames), "-c:v", "libx264", "-preset", "veryfast",
               "-crf", "24", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k",
               "-movflags", "+faststart", str(output)]
    subprocess.run(command, check=True)
    print(f"{name}: {frames} clean frames")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--source-video", type=Path, required=True,
                        help="Clean 2026-12-05 Shorts cut, before graphics")
    args = parser.parse_args()
    if not args.source_video.is_file():
        parser.error("--source-video must be an existing clean cut")
    OUT.mkdir(parents=True, exist_ok=True)
    for orientation in ("vertical", "horizontal"):
        plate(args.source_video, orientation)
        plate(args.source_video, orientation, sequence=True)


if __name__ == "__main__":
    main()
