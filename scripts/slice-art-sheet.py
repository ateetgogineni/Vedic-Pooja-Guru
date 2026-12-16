#!/usr/bin/env python3
"""Slice a Flow art sheet (objects on a flat white background) into transparent PNGs.

Usage:
  python3 scripts/slice-art-sheet.py SHEET.png OUT_DIR name1 name2 ... [--merge 28] [--pad 12] [--min-area 0.004]

- Background = near-white pixels connected to the image border (flood fill), so white
  details *inside* an object (rice, jasmine) are kept.
- Objects = connected blobs of non-background pixels, after dilating by --merge px so
  that the pieces of one illustration (flame + lamp, halo + figure) stay together.
- Blobs are ordered top-to-bottom in rows, then left-to-right, and named in order.
- Edges are feathered/defringed so there is no white halo on dark UI.
"""
import argparse
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as ndi


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument('sheet')
    ap.add_argument('out_dir')
    ap.add_argument('names', nargs='*')
    ap.add_argument('--merge', type=int, default=28, help='dilation px used to group parts of one object')
    ap.add_argument('--pad', type=int, default=12, help='transparent padding around each crop')
    ap.add_argument('--min-area', type=float, default=0.004, help='min blob area as fraction of sheet')
    ap.add_argument('--white', type=int, default=238, help='channel threshold for "white"')
    ap.add_argument('--max-size', type=int, default=1024, help='downscale crops whose longest side exceeds this')
    args = ap.parse_args()

    img = Image.open(args.sheet).convert('RGB')
    arr = np.asarray(img).astype(np.int16)
    h, w = arr.shape[:2]

    near_white = (arr.min(axis=2) >= args.white)
    # background = near-white regions touching the border
    lab, n = ndi.label(near_white)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(border))
    fg = ~bg

    # alpha with soft edge: distance from white blends to transparent near the boundary
    dist_from_white = 255 - arr.min(axis=2)  # 0 = pure white
    soft = np.clip((dist_from_white - 6) / 24.0, 0, 1)
    alpha = np.where(bg, 0.0, 1.0)
    edge = ndi.binary_dilation(bg, iterations=2) & fg
    alpha = np.where(edge, np.maximum(soft, 0.0) * 0 + np.clip(soft * 1.6, 0, 1), alpha)
    alpha8 = (alpha * 255).astype(np.uint8)

    # group blobs
    grouped = ndi.binary_dilation(fg, structure=np.ones((3, 3)), iterations=args.merge)
    glab, gn = ndi.label(grouped)
    objs = []
    for i, sl in enumerate(ndi.find_objects(glab), start=1):
        if sl is None:
            continue
        region = (glab[sl] == i) & fg[sl]
        area = region.sum()
        if area < args.min_area * h * w:
            continue
        objs.append((sl, i))

    if not objs:
        print('no objects found', file=sys.stderr)
        return 1

    # order: cluster into rows by vertical centre
    def cy(o): return (o[0][0].start + o[0][0].stop) / 2
    def cx(o): return (o[0][1].start + o[0][1].stop) / 2
    objs.sort(key=cy)
    heights = [o[0][0].stop - o[0][0].start for o in objs]
    row_tol = np.median(heights) * 0.55
    rows, cur = [], [objs[0]]
    for o in objs[1:]:
        if abs(cy(o) - np.mean([cy(c) for c in cur])) <= row_tol:
            cur.append(o)
        else:
            rows.append(cur)
            cur = [o]
    rows.append(cur)
    ordered = [o for r in rows for o in sorted(r, key=cx)]

    os.makedirs(args.out_dir, exist_ok=True)
    if args.names and len(args.names) != len(ordered):
        print(f'WARNING: found {len(ordered)} objects but {len(args.names)} names given', file=sys.stderr)

    rgba_full = np.dstack([np.asarray(img), alpha8])
    for idx, (sl, i) in enumerate(ordered):
        ys, xs = sl
        mask_obj = (glab == i)
        a = np.where(mask_obj, alpha8, 0).astype(np.uint8)
        crop_rgb = np.asarray(img)[ys, xs]
        crop_a = a[ys, xs]
        # defringe: pull colour of semi-transparent pixels from the nearest opaque pixel
        opaque = crop_a > 240
        if opaque.any():
            idxs = ndi.distance_transform_edt(~opaque, return_distances=False, return_indices=True)
            fixed = crop_rgb[idxs[0], idxs[1]]
            semi = (crop_a > 0) & (crop_a <= 240)
            crop_rgb = np.where(semi[..., None], fixed, crop_rgb)
        out = Image.fromarray(np.dstack([crop_rgb, crop_a]), 'RGBA')
        out = out.crop(out.getbbox())
        canvas = Image.new('RGBA', (out.width + 2 * args.pad, out.height + 2 * args.pad), (0, 0, 0, 0))
        canvas.paste(out, (args.pad, args.pad))
        if max(canvas.size) > args.max_size:
            s = args.max_size / max(canvas.size)
            canvas = canvas.resize((round(canvas.width * s), round(canvas.height * s)), Image.LANCZOS)
        name = args.names[idx] if idx < len(args.names) else f'obj-{idx + 1:02d}'
        path = os.path.join(args.out_dir, f'{name}.png')
        canvas.save(path, optimize=True)
        print(f'{path}  {canvas.size[0]}x{canvas.size[1]}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
