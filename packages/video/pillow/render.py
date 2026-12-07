#!/usr/bin/env -S uv run --script
# /// script
# dependencies = ["pillow"]
# ///
"""Draw Apex graphic frames with Pillow and encode a preview or alpha overlay.

Only the explicitly supported components below are accepted. Remotion is not
loaded at render time. The 30 fps spring samples were generated from Apex's
corner-label staging reference and checked into spring-curves.json.
"""
import argparse
import json
import math
import subprocess
import tempfile
from shutil import copyfile
from datetime import date
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
TOKENS = json.loads((ROOT.parent / "tokens" / "tokens.json").read_text())
SPRING = json.loads((Path(__file__).parent / "spring-curves.json").read_text())
FONT = ROOT.parent / "tokens" / "fonts" / "HelveticaNeue-Bold.ttf"
FPS = 30


def progress(frame, start, duration):
    if frame < start:
        return 0.0
    values = SPRING["values"][str(duration)]
    return values[min(frame - start, len(values) - 1)]


def font(size):
    return ImageFont.truetype(str(FONT), round(size))


def frame_count(component, props):
    if component == "caption-card":
        return math.ceil(float(props.get("holdSeconds", 2.5)) * FPS)
    if component == "travel-map":
        return math.ceil(18 + (float(props.get("drawSeconds", 3.5)) + float(props.get("holdSeconds", 1.5))) * FPS)
    return 12 + 14 + 16 + 14 + round(float(props.get("holdSeconds", 3)) * FPS) + 7 + 7


def normalize(component, props):
    if component == "lower-third":
        return {"anchor": "right", "surface": "dark", "placement": "bottom",
                "safeInsetPx": 64, "scrim": True, "scrimHeightPct": 24,
                "fontScale": 1, "holdSeconds": 3, **props}
    if component == "event-date":
        d = date.fromisoformat(props["dateISO"])
        return normalize("lower-third", {"fact": f"{d.strftime('%B').upper()}.{d.day}.{d.year % 100:02d}",
                                        "name": props["code"], "anchor": "right", "surface": "light",
                                        "placement": "top", "scrim": False, "safeInsetPx": 64,
                                        "fontScale": 0.6, "holdSeconds": props.get("holdSeconds", 3)})
    if component == "venue-tag":
        return normalize("lower-third", {"fact": props["venue"], "name": props["location"],
                                        "anchor": "left", "surface": "light", "placement": "top",
                                        "scrim": False, "safeInsetPx": 64, "fontScale": 0.6,
                                        "holdSeconds": props.get("holdSeconds", 3)})
    if component == "chapter-marker":
        seq = props["seq"]
        marker = f"{seq:02d}" if isinstance(seq, int) else str(seq)
        return normalize("lower-third", {"fact": marker, "name": props["title"],
                                        "anchor": "left", "surface": "dark", "placement": "top",
                                        "scrim": True, "scrimHeightPct": props.get("scrimHeightPct", 24),
                                        "safeInsetPx": props.get("safeInsetPx", 64),
                                        "fontScale": props.get("fontScale", 0.6),
                                        "holdSeconds": props.get("holdSeconds", 3)})
    if component == "caption-card":
        return props
    if component == "travel-map":
        return props
    raise ValueError(f"No Pillow renderer for {component}")


def blank(width, height):
    return Image.new("RGBA", (width, height), (0, 0, 0, 0))


def knockout(text, face, fill):
    size = face.size
    px, py = 0.55 * size, 0.32 * size
    width = math.ceil(face.getlength(text) + px * 2)
    height = math.ceil(size + py * 2)
    image = Image.new("RGBA", (width, height), fill)
    ImageDraw.Draw(image).text((px, height / 2), text, font=face, anchor="lm", fill=(0, 0, 0, 0))
    return image, px, py


def scrim(width, height, placement, height_pct):
    band = round(height * height_pct / 100)
    alpha = Image.new("L", (1, band))
    pixels = alpha.load()
    for y in range(band):
        p = y / max(1, band - 1)
        if placement == "top":
            p = 1 - p
        a = 0.35 * (p / 0.45) if p <= 0.45 else 0.35 + 0.45 * ((p - 0.45) / 0.55)
        pixels[0, y] = round(255 * a)
    image = Image.new("RGBA", (width, band), (0, 0, 0, 0))
    image.putalpha(alpha.resize((width, band)))
    return image


def scaled_alpha(image, opacity):
    result = image.copy()
    result.putalpha(result.getchannel("A").point(lambda value: round(value * opacity)))
    return result


def draw_label(frame, props, width, height):
    result = blank(width, height)
    size = float(TOKENS["type"]["scale"]["h5"].replace("rem", "")) * 16 * 3 * float(props["fontScale"])
    face = font(size)
    anchor = props["anchor"]
    boxed = str(props["fact"] if anchor == "left" else props["name"]).upper()
    plain = str(props["name"] if anchor == "left" else props["fact"]).upper()
    white = props["surface"] == "dark"
    fill = (255, 255, 255, 255) if white else (0, 0, 0, 255)
    box, px, py = knockout(boxed, face, fill)
    word_width = math.ceil(face.getlength(plain) + 2 * px)
    word = blank(word_width, box.height)
    ImageDraw.Draw(word).text((px, box.height / 2), plain, font=face, anchor="lm", fill=fill)
    if box.width + word_width > width - 128:
        raise ValueError("Label exceeds the 64 px side insets")
    hold = round(float(props["holdSeconds"]) * FPS)
    word_out = 56 + hold
    box_out = word_out + 7
    gradient_shown = progress(frame, 0, 12) * (1 - progress(frame, word_out, 14))
    if props["scrim"] and gradient_shown > 0:
        shade = scrim(width, height, props["placement"], float(props["scrimHeightPct"]))
        yshade = 0 if props["placement"] == "top" else height - shade.height
        result.alpha_composite(scaled_alpha(shade, gradient_shown), (0, yshade))
    y = int(props["safeInsetPx"]) if props["placement"] == "top" else height - int(props["safeInsetPx"]) - box.height
    box_x = 64 if anchor == "left" else width - 64 - box.width
    box_shown = progress(frame, 12, 14) * (1 - progress(frame, box_out, 7))
    if box_shown > 0:
        off = -900 if anchor == "left" else 900
        shifted = round(box_x + off * (1 - box_shown))
        result.alpha_composite(scaled_alpha(box, box_shown), (shifted, y))
    word_shown = progress(frame, 42, 14) * (1 - progress(frame, word_out, 7))
    visible = max(0, min(word.width, round(word.width * word_shown)))
    if visible:
        if anchor == "left":
            result.alpha_composite(word.crop((word.width - visible, 0, word.width, word.height)),
                                   (box_x + box.width, y))
        else:
            result.alpha_composite(word.crop((0, 0, visible, word.height)),
                                   (box_x - visible, y))
    return result


def draw_caption(props, width, height):
    result = blank(width, height)
    size = int(props.get("fontSizePx", TOKENS["caption"]["defaultFontSize"]))
    face = font(size)
    text = str(props["text"]).upper()
    cfg = TOKENS["caption"]
    px, py = cfg["paddingXEm"] * size, cfg["paddingYEm"] * size
    box_width = math.ceil(face.getlength(text) + 2 * px)
    box_height = math.ceil(size * 1.1 + 2 * py)
    vertical = height > width
    safe = cfg["safeArea"]["vertical" if vertical else "landscape"]
    if box_width > width - (2 * safe["rightRail"] if vertical else 0):
        raise ValueError("Caption exceeds the safe width")
    x = round((width - box_width) / 2)
    y = height - int(props.get("bottomOffsetPx", safe["bottom"])) - box_height
    layer = blank(box_width, box_height)
    draw = ImageDraw.Draw(layer)
    draw.rectangle((0, 0, box_width - 1, box_height - 1), fill=(0, 0, 0, 184))
    draw.text((px, box_height / 2), text, font=face, anchor="lm", fill=(255, 255, 255, 255))
    result.alpha_composite(layer, (x, y))
    return result


def draw_travel_map(frame, props, width, height):
    image = blank(width, height)
    draw = ImageDraw.Draw(image)
    scale = width / 1920
    bar_height = round(100 * scale)
    pad = round(40 * scale)
    label_face = font(52 * scale)
    mile_face = font(46 * scale)
    start = 18
    end = start + max(1, round(float(props.get("drawSeconds", 3.5)) * FPS))
    t = max(0, min(1, (frame - start) / (end - start)))
    p = 4 * t ** 3 if t < 0.5 else 1 - (-2 * t + 2) ** 3 / 2
    fill = round(width * p)
    spark = TOKENS["color"]["core"]["spark"]["ramp"]["500"].lstrip("#")
    yellow = tuple(bytes.fromhex(spark))
    draw.rectangle((0, 0, width - 1, bar_height - 1), fill=(*yellow, 128))
    if fill:
        draw.rectangle((0, 0, fill - 1, bar_height - 1), fill=(*yellow, 255))
    center = bar_height / 2
    left = str(props["fromLabel"])
    right = str(props["toLabel"])
    draw.text((pad, center), left, font=label_face, anchor="lm", fill=(0, 0, 0, 255))
    draw.text((width - pad, center), right, font=label_face, anchor="rm", fill=(0, 0, 0, 255))
    if props.get("showMileage", True):
        miles = f"{round(p * float(props['miles']))} MI"
        box_width = math.ceil(mile_face.getlength(miles) + 2 * pad)
        gap = round(28 * scale)
        left_bound = pad + label_face.getlength(left) + gap + box_width
        right_bound = width - pad - label_face.getlength(right) - gap
        box_right = min(max(fill, left_bound), max(right_bound, left_bound))
        draw.rectangle((round(box_right - box_width), 0, round(box_right) - 1, bar_height - 1), fill=(0, 0, 0, 255))
        draw.text((round(box_right - box_width / 2), center), miles, font=mile_face,
                  anchor="mm", fill=(*yellow, 255))
    opacity = max(0, min(1, frame / 12))
    return scaled_alpha(image, opacity) if opacity < 1 else image


def preview_background(width, height):
    background = Image.new("RGBA", (width, height))
    pixels = Image.new("L", (1, height))
    p = pixels.load()
    for y in range(height):
        p[0, y] = round(115 - 75 * y / max(1, height - 1))
    shade = pixels.resize((width, height))
    background.paste(Image.merge("RGBA", (shade, shade, shade, Image.new("L", (width, height), 255))))
    return background


def render(component, props, output, width, height, preview, preview_plate=None):
    if SPRING["fps"] != FPS:
        raise ValueError("Spring samples must match FPS")
    normalized = normalize(component, props)
    count = frame_count(component, normalized)
    if count <= 0 or count > 1800:
        raise ValueError("Frame count outside supported range")
    output.parent.mkdir(parents=True, exist_ok=True)
    if preview_plate is not None:
        if not preview or component != "caption-card" or not preview_plate.is_file():
            raise ValueError("A preview plate requires a caption card and an existing video")
        with tempfile.TemporaryDirectory(prefix="apex-pillow-plate-") as temp:
            card = Path(temp) / "card.png"
            draw_caption(normalized, width, height).save(card)
            subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
                            "-stream_loop", "-1", "-i", str(preview_plate),
                            "-loop", "1", "-framerate", str(FPS), "-i", str(card),
                            "-filter_complex", "[0:v][1:v]overlay=0:0:format=auto[v]",
                            "-map", "[v]", "-map", "0:a?", "-t", str(count / FPS),
                            "-frames:v", str(count), "-c:v", "libx264", "-preset", "veryfast",
                            "-crf", "22", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k",
                            "-movflags", "+faststart", str(output)], check=True)
            subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
                            "-ss", str(min(count / FPS / 2, 1)), "-i", str(output),
                            "-frames:v", "1", str(output.with_suffix(".poster.png"))], check=True)
        return {"component": component, "frames": count, "fps": FPS, "width": width,
                "height": height, "engine": "Pillow", "output": str(output)}
    with tempfile.TemporaryDirectory(prefix="apex-pillow-") as temp:
        folder = Path(temp)
        card = draw_caption(normalized, width, height) if component == "caption-card" else None
        background = preview_background(width, height) if preview else None
        for frame in range(count):
            image = card if card is not None else (draw_travel_map(frame, normalized, width, height)
                if component == "travel-map" else draw_label(frame, normalized, width, height))
            if background is not None:
                composed = background.copy()
                composed.alpha_composite(image)
                image = composed.convert("RGB")
            image.save(folder / f"frame-{frame:04d}.png", compress_level=1)
        if preview:
            poster_frame = 70 if component == "travel-map" else (56 if component != "caption-card" else 0)
            copyfile(folder / f"frame-{min(poster_frame, count - 1):04d}.png",
                     output.with_suffix(".poster.png"))
        command = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-framerate", str(FPS),
                   "-i", str(folder / "frame-%04d.png")]
        if preview:
            command += ["-c:v", "libx264", "-preset", "veryfast", "-crf", "21",
                        "-pix_fmt", "yuv420p", "-movflags", "+faststart"]
        else:
            command += ["-c:v", "prores_ks", "-profile:v", "4", "-pix_fmt", "yuva444p10le"]
        subprocess.run([*command, str(output)], check=True)
    return {"component": component, "frames": count, "fps": FPS, "width": width,
            "height": height, "engine": "Pillow", "output": str(output)}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--component", required=True,
                        choices=["lower-third", "caption-card", "event-date", "venue-tag", "chapter-marker", "travel-map"])
    parser.add_argument("--props", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--width", type=int, default=1920)
    parser.add_argument("--height", type=int, default=1080)
    parser.add_argument("--preview", action="store_true")
    parser.add_argument("--preview-plate", type=Path,
                        help="Local caption playground source clip, composed with a Pillow card")
    args = parser.parse_args()
    if args.width <= 0 or args.height <= 0:
        raise ValueError("Invalid frame size")
    print(json.dumps(render(args.component, json.loads(args.props.read_text()), args.output,
                            args.width, args.height, args.preview, args.preview_plate)))


if __name__ == "__main__":
    main()
