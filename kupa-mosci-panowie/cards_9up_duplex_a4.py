import argparse
import math
import re
from io import BytesIO
from pathlib import Path

from PIL import Image, ImageOps, ImageDraw
import img2pdf

A4_W_MM = 210
A4_H_MM = 297


def mm_to_px(mm: float, dpi: int) -> int:
    return int(round(mm / 25.4 * dpi))


def natural_key(s: str):
    return [int(t) if t.isdigit() else t.lower() for t in re.split(r"(\d+)", s)]


def collect_jpegs(folder: Path):
    exts = {".jpg", ".jpeg"}
    files = [p for p in folder.iterdir() if p.is_file() and p.suffix.lower() in exts]
    files.sort(key=lambda p: natural_key(p.name))
    return files


def transform_back(im: Image.Image, rotate180: bool, mirror: bool) -> Image.Image:
    # rotate/mirror całej grafiki rewersu (na wypadek gdy drukarka robi "do góry nogami")
    if mirror:
        im = ImageOps.mirror(im)
    if rotate180:
        im = im.rotate(180, expand=False)
    return im


def paste_contain(dst: Image.Image, src: Image.Image, x0: int, y0: int, w: int, h: int):
    sw, sh = src.size
    scale = min(w / sw, h / sh)
    nw = max(1, int(round(sw * scale)))
    nh = max(1, int(round(sh * scale)))
    src = src.resize((nw, nh), Image.LANCZOS)
    x = x0 + (w - nw) // 2
    y = y0 + (h - nh) // 2
    dst.paste(src, (x, y))


def draw_cut_lines(page: Image.Image, xs, ys, gap: int):
    # cienkie szare linie przez całą kartkę: w środku przerw, a bez przerw dokładnie na styku kart
    d = ImageDraw.Draw(page)
    W, H = page.size
    for x in xs:
        d.line([(x, 0), (x, H)], fill=(120, 120, 120), width=2)
    for y in ys:
        d.line([(0, y), (W, y)], fill=(120, 120, 120), width=2)


def main():
    ap = argparse.ArgumentParser(
        description="Duplex PDF A4: 9 awersów na stronie + 9 rewersów na następnej (3x3)."
    )
    ap.add_argument("fronts_dir", help="Folder z awersami (.jpg/.jpeg)")
    ap.add_argument("backs_dir", help="Folder z rewersami (.jpg/.jpeg) — 1 plik (wspólny) lub tyle co awersów")
    ap.add_argument("output_pdf", help="Wyjściowy PDF")
    ap.add_argument("--dpi", type=int, default=300, help="DPI strony A4 (domyślnie 300)")
    ap.add_argument("--quality", type=int, default=85, help="Jakość JPEG stron (domyślnie 85)")
    ap.add_argument("--subsampling", type=int, default=1, choices=[0, 1, 2],
                    help="0 najlepsze krawędzie, 1 kompromis, 2 najmniej waży (domyślnie 1)")
    ap.add_argument("--margin-mm", type=float, default=5.0, help="Margines A4 w mm (domyślnie 5)")
    ap.add_argument("--gap-mm", type=float, default=0.0, help="Odstęp między kartami w mm (domyślnie 0: karty się stykają, jedno cięcie na dwie)")
    ap.add_argument("--flip", choices=["long", "short"], default="long",
                    help="Obracanie kartki w druku dwustronnym: long = wzdłuż dłuższej krawędzi (domyślnie), "
                         "short = wzdłuż krótszej (rewersy są wtedy też obracane o 180°)")
    ap.add_argument("--back-rotate180", action="store_true",
                    help="Obróć rewersy o 180° (jeśli po druku są do góry nogami)")
    ap.add_argument("--back-mirror", action="store_true",
                    help="Odbij rewersy w poziomie (rzadko potrzebne)")
    ap.add_argument("--per-page", type=int, choices=[4, 9], default=9, help="Kart na stronie: 9 (ok. 6,3x9,5 cm) albo 4 duże (ok. 9,4x14 cm)")
    ap.add_argument("--trim", type=float, default=0, help="Utnij z każdego boku karty tyle procent szerokości (biały brzeg), karta wyjdzie większa")
    ap.add_argument("--gray", action="store_true", help="Strony w skali szarości (lżejszy PDF do druku czarno-białego)")
    ap.add_argument("--back-dpi", type=int, default=200, help="DPI stron z rewersami (domyślnie 200, lżejszy PDF)")
    ap.add_argument("--cut-lines", action="store_true",
                    help="Dodaj linie cięcia")
    args = ap.parse_args()

    fronts = collect_jpegs(Path(args.fronts_dir))
    backs = collect_jpegs(Path(args.backs_dir))

    if not fronts:
        raise SystemExit("Brak awersów JPG/JPEG.")
    if not backs:
        raise SystemExit("Brak rewersów JPG/JPEG.")

    # rewersy: albo 1 wspólny, albo tyle co awersów
    if len(backs) not in (1, len(fronts)):
        raise SystemExit(f"Rewersy: masz {len(backs)} plików, awersy: {len(fronts)}. "
                         "Daj 1 rewers (wspólny) albo dokładnie tyle co awersów.")

    dpi = args.dpi
    page_w = mm_to_px(A4_W_MM, dpi)
    page_h = mm_to_px(A4_H_MM, dpi)
    margin = mm_to_px(args.margin_mm, dpi)
    gap = mm_to_px(args.gap_mm, dpi)

    per_page = args.per_page
    cols = rows = 3 if per_page == 9 else 2

    usable_w = page_w - 2 * margin - (cols - 1) * gap
    usable_h = page_h - 2 * margin - (rows - 1) * gap
    cell_w = usable_w // cols
    cell_h = usable_h // rows
    # komórka = dokładnie karta, całość na środku kartki
    w0, h0 = Image.open(fronts[0]).size
    t = round(w0 * args.trim / 100)
    k = min(cell_w / (w0 - 2 * t), cell_h / (h0 - 2 * t))
    cell_w, cell_h = int((w0 - 2 * t) * k), int((h0 - 2 * t) * k)
    left = (page_w - cols * cell_w - (cols - 1) * gap) // 2
    top = (page_h - rows * cell_h - (rows - 1) * gap) // 2
    xs = [left] + [left + i * (cell_w + gap) - gap // 2 for i in range(1, cols)] + [left + cols * cell_w + (cols - 1) * gap]
    ys = [top] + [top + i * (cell_h + gap) - gap // 2 for i in range(1, rows)] + [top + rows * cell_h + (rows - 1) * gap]

    # przy obrocie wzdłuż krótszej krawędzi rewers wychodzi do góry nogami, więc go obracamy
    back_rotate180 = args.back_rotate180 != (args.flip == "short")

    def make_sheet(img_paths, back=False):
        page = Image.new("RGB", (page_w, page_h), (255, 255, 255))
        for i, path in enumerate(img_paths):
            col = i % cols
            row = i // cols
            x0 = left + col * (cell_w + gap)
            y0 = top + row * (cell_h + gap)

            im = Image.open(path).convert("RGB")
            t = round(im.width * args.trim / 100)
            im = im.crop((t, t, im.width - t, im.height - t))
            if back:
                # lustrzane miejsce na stronie, żeby rewers trafił za swój awers
                if args.flip == "long":
                    x0 = page_w - x0 - cell_w
                else:
                    y0 = page_h - y0 - cell_h
                im = transform_back(im, rotate180=back_rotate180, mirror=args.back_mirror)
            paste_contain(page, im, x0, y0, cell_w, cell_h)

        if args.cut_lines and not back:
            draw_cut_lines(page, xs, ys, gap)

        if back and args.back_dpi < dpi:
            page = page.resize((mm_to_px(A4_W_MM, args.back_dpi), mm_to_px(A4_H_MM, args.back_dpi)), Image.LANCZOS)
        if args.gray:
            page = page.convert("L")
        bio = BytesIO()
        page.save(
            bio,
            format="JPEG",
            quality=int(args.quality),
            subsampling=int(args.subsampling),
            optimize=True,
            progressive=False,  # progresywne JPEG-i w PDF dławią część drukarek
        )
        bio.seek(0)
        return bio

    page_streams = []

    pages = math.ceil(len(fronts) / per_page)
    for p in range(pages):
        # 9 awersów
        f_chunk = fronts[p * per_page:(p + 1) * per_page]
        page_streams.append(make_sheet(f_chunk))

        # 9 rewersów odpowiadających tym awersom
        if len(backs) == 1:
            b_chunk = [backs[0]] * len(f_chunk)
        else:
            b_chunk = backs[p * per_page:(p + 1) * per_page]

        page_streams.append(make_sheet(b_chunk, back=True))

    a4_pt = (img2pdf.mm_to_pt(A4_W_MM), img2pdf.mm_to_pt(A4_H_MM))
    layout = img2pdf.get_layout_fun(a4_pt)

    pdf_bytes = img2pdf.convert(page_streams, layout_fun=layout)
    Path(args.output_pdf).write_bytes(pdf_bytes)

    print(f"OK: {args.output_pdf} | karta {cell_w / dpi * 2.54:.1f} x {cell_h / dpi * 2.54:.1f} cm | arkusze: {pages} | strony PDF: {pages*2} | awersy: {len(fronts)} | rewersy: {len(backs)}")


if __name__ == "__main__":
    main()
