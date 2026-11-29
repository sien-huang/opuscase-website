#!/usr/bin/env python3
"""Generate responsive WebP/AVIF variants and the social preview PNG.

Usage:
    python3 scripts/optimize_images.py [--out DIR]

Source PNGs are read from ``images/``. The source inventory is declared
explicitly in ``SOURCES`` below: every declared name must be present before
any output is written, and adding a new source PNG requires adding its name
to ``SOURCES``. Variants and the social PNG are written to ``<out>/opt/``;
``--out`` defaults to ``images/`` relative to the current directory, so the
default output is ``images/opt/``.

Requires python3 with Pillow (webp and avif support). No npm packages.
"""

import argparse
import sys
from pathlib import Path

from PIL import Image

SOURCE_DIR = "images"
# Declared inventory, in the deterministic order used for validation and
# conversion. Adding a source PNG requires adding its stem here as well.
SOURCES = (
    "combo-1", "combo-2", "combo-3",
    "combo-box-1", "combo-box-2", "combo-box-3",
    "combo-dark",
    "hero-factory", "hero-gift", "hero-products",
    "prod-candy", "prod-electronics", "prod-mooncake", "prod-shaped", "prod-tea",
)
TARGET_WIDTHS = (480, 960, 1536)
WEBP_QUALITY = 80
AVIF_QUALITY = 50
SOCIAL_SOURCE = "hero-factory.png"
SOCIAL_NAME = "og-card.png"
SOCIAL_SIZE = (1200, 630)


def fail(filename, reason):
    """Report ``<filename>: <reason>`` on stderr and abort immediately."""
    print("{}: {}".format(filename, reason), file=sys.stderr)
    raise SystemExit(1)


def validate_inventory(images_dir):
    """Check every declared source exists; abort on the first problem."""
    for stem in SOURCES:
        source = images_dir / "{}.png".format(stem)
        if not source.is_file():
            fail(source.name, "missing source PNG")
    return [images_dir / "{}.png".format(stem) for stem in SOURCES]


def open_rgb(path):
    """Open a source PNG and return a detached RGB image with no metadata."""
    with Image.open(path) as image:
        image.load()
        result = image.convert("RGB") if image.mode != "RGB" else image.copy()
    # resize()/crop() copy ``info``; drop EXIF, ICC and comment payloads so
    # encoder output depends only on pixels, format and quality.
    result.info.clear()
    return result


def variants(source, out_opt):
    """Write six variants for one source PNG, failing fast on any error."""
    name = source.name
    stem = source.stem
    try:
        image = open_rgb(source)
    except Exception as exc:  # noqa: BLE001 - any Pillow/OS error is fatal
        fail(name, str(exc))

    src_w, src_h = image.size
    for width in TARGET_WIDTHS:
        # A source narrower than the target is emitted at native width; the
        # filename keeps the intended tier so markup stays simple.
        out_w = min(width, src_w)
        out_h = max(1, round(src_h * out_w / src_w))
        resized = image.resize((out_w, out_h), Image.LANCZOS)
        try:
            resized.save(out_opt / "{}-{}.webp".format(stem, width),
                         "WEBP", quality=WEBP_QUALITY)
            resized.save(out_opt / "{}-{}.avif".format(stem, width),
                         "AVIF", quality=AVIF_QUALITY)
        except Exception as exc:  # noqa: BLE001 - encoding failure is fatal
            fail(name, str(exc))


def social_card(images_dir, out_opt):
    """Center-crop the declared hero source to 1200:630 and save it as PNG."""
    source = images_dir / SOCIAL_SOURCE
    try:
        image = open_rgb(source)
    except Exception as exc:  # noqa: BLE001 - missing/unreadable source is fatal
        fail(SOCIAL_SOURCE, str(exc))

    target_w, target_h = SOCIAL_SIZE
    src_w, src_h = image.size
    target_ratio = target_w / target_h
    if src_w / src_h > target_ratio:
        crop_w = max(1, round(src_h * target_ratio))
        left = (src_w - crop_w) // 2
        box = (left, 0, left + crop_w, src_h)
    else:
        crop_h = max(1, round(src_w / target_ratio))
        top = (src_h - crop_h) // 2
        box = (0, top, src_w, top + crop_h)

    card = image.crop(box).resize(SOCIAL_SIZE, Image.LANCZOS)
    try:
        card.save(out_opt / SOCIAL_NAME, "PNG")
    except Exception as exc:  # noqa: BLE001 - save failure is fatal
        fail(SOCIAL_NAME, str(exc))


def main(argv=None):
    parser = argparse.ArgumentParser(
        description="Generate WebP/AVIF variants and the social preview PNG.")
    parser.add_argument(
        "--out", default=SOURCE_DIR, metavar="DIR",
        help="output directory (default: images/); variants go to <out>/opt/")
    args = parser.parse_args(argv)

    root = Path.cwd()
    images_dir = root / SOURCE_DIR
    out_dir = Path(args.out)
    if not out_dir.is_absolute():
        out_dir = root / out_dir
    out_opt = out_dir / "opt"

    # Validate the declared inventory before creating any output directory or
    # writing any variant, so a missing source leaves no output at all. The
    # declared tuple order is deterministic; it matches the previous sorted
    # listing order, so byte-for-byte output is unchanged.
    sources = validate_inventory(images_dir)

    out_opt.mkdir(parents=True, exist_ok=True)

    # No timestamps, EXIF, ICC profiles, comments or machine paths are written.
    for source in sources:
        variants(source, out_opt)
    social_card(images_dir, out_opt)
    return 0


if __name__ == "__main__":
    sys.exit(main())
