#!/usr/bin/env -S uv run --script
# /// script
# dependencies = ["pillow"]
# ///
"""Regenerate committed Storybook examples from Pillow and the clean Shorts cut.

The clean source video is supplied explicitly and is never copied into the repo.
The short, encoded examples are the only media needed by a static Storybook host.
"""
import argparse
import json
import subprocess
import tempfile
from pathlib import Path

import render as engine

ROOT = Path(__file__).resolve().parents[1]
SPEC = json.loads((Path(__file__).parent / "storybook-examples.json").read_text())
OUT = ROOT / "public" / "pillow"


def run(command):
    subprocess.run(command, check=True)


def caption_example(source, orientation, spec):
    vertical = orientation == "vertical"
    width, height = (1080, 1920) if vertical else (1920, 1080)
    start = spec["sourceStartSeconds"]
    total_frames = round(spec["sourceEndSeconds"] * engine.FPS) - round(start * engine.FPS)
    output = OUT / f"caption-{orientation}.mp4"
    with tempfile.TemporaryDirectory(prefix="apex-storybook-captions-") as temp:
        folder = Path(temp)
        inputs = []
        overlays = []
        for index, card in enumerate(spec["cards"]):
            props = {"text": card["text"], "fontSizePx": spec["fontSizePx"] if vertical else 72,
                     "bottomOffsetPx": 500 if vertical else 80}
            image = engine.draw_caption(props, width, height)
            png = folder / f"card-{index}.png"
            image.save(png)
            inputs += ["-loop", "1", "-framerate", str(engine.FPS), "-i", str(png)]
            first = round(card["start"] * engine.FPS) - round(start * engine.FPS)
            last = round(card["end"] * engine.FPS) - round(start * engine.FPS)
            overlays.append((first, last))

        if vertical:
            filters = "[0:v]fps=30,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920[base]"
        else:
            filters = ("[0:v]fps=30,split[fgsrc][bgsrc];"
                       "[fgsrc]scale=608:1080[fg];"
                       "[bgsrc]scale=1920:1080:force_original_aspect_ratio=increase,"
                       "crop=1920:1080,boxblur=30[bg];"
                       "[bg][fg]overlay=(W-w)/2:0[base]")
        previous = "base"
        for index, (first, last) in enumerate(overlays):
            following = f"layer{index}"
            filters += f";[{previous}][{index + 1}:v]overlay=0:0:enable='gte(n,{first})*lt(n,{last})'[{following}]"
            previous = following
        run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
             "-ss", str(start), "-i", str(source), *inputs,
             "-filter_complex", filters, "-map", f"[{previous}]", "-map", "0:a?",
             "-frames:v", str(total_frames), "-c:v", "libx264", "-preset", "veryfast",
             "-crf", "22", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k",
             "-movflags", "+faststart", str(output)])
        run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-ss", "2.4",
             "-i", str(output), "-frames:v", "1", str(OUT / f"caption-{orientation}.poster.png")])
    print(f"{output.name}: {total_frames} frames from the clean source + Pillow cards")


def caption_plate(source, orientation):
    vertical = orientation == "vertical"
    output = OUT / f"caption-{orientation}.clean.mp4"
    if vertical:
        filters = "fps=30,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920"
    else:
        filters = ("fps=30,split[fgsrc][bgsrc];"
                   "[fgsrc]scale=608:1080[fg];"
                   "[bgsrc]scale=1920:1080:force_original_aspect_ratio=increase,"
                   "crop=1920:1080,boxblur=30[bg];"
                   "[bg][fg]overlay=(W-w)/2:0")
    run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-ss", "14.48",
         "-i", str(source), "-vf" if vertical else "-filter_complex", filters,
         "-t", "1.066667", "-frames:v", "32", "-c:v", "libx264", "-preset", "veryfast",
         "-crf", "24", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k",
         "-movflags", "+faststart", str(output)])
    print(f"{output.name}: clean local playground plate")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--source-video", type=Path, required=True,
                        help="The clean 2026-12-05 Shorts benchmark cut, before graphics")
    args = parser.parse_args()
    if not args.source_video.is_file():
        parser.error("--source-video must be an existing clean cut")
    OUT.mkdir(parents=True, exist_ok=True)
    for clip in SPEC["clips"]:
        output = OUT / f"{clip['id']}.mp4"
        result = engine.render(clip["component"], clip["props"], output,
                               clip["width"], clip["height"], True)
        print(f"{output.name}: {result['frames']} Pillow frames")
    for orientation in ("vertical", "horizontal"):
        caption_example(args.source_video, orientation, SPEC["captionSequence"])
        caption_plate(args.source_video, orientation)


if __name__ == "__main__":
    main()
