from html import escape
from pathlib import Path

root = Path(__file__).resolve().parents[1]
images = sorted(
    p for p in (root / "images").iterdir()
    if p.is_file() and p.suffix.lower() in {".jpg", ".jpeg", ".png"}
)
out = root / "site"
out.mkdir(parents=True, exist_ok=True)

cards = []
for image in images:
    rel = image.relative_to(root).as_posix()
    label = escape(image.name)
    href = escape(rel, quote=True)
    cards.append(
        f'<figure><a href="{href}"><img src="{href}" alt="{label}" loading="lazy"></a>'
        f'<figcaption>{label}</figcaption></figure>'
    )

body = "\n".join(cards) if cards else '<p class="empty">Изображений пока нет.</p>'
html = f'''<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Дело на пять минут — галерея улик</title>
  <style>
    :root {{ color-scheme: dark; font-family: system-ui, sans-serif; }}
    body {{ margin: 0; background: #111827; color: #f3f4f6; }}
    main {{ max-width: 1200px; margin: auto; padding: 32px 20px 48px; }}
    h1 {{ margin-top: 0; font-size: clamp(1.6rem, 4vw, 2.6rem); }}
    p {{ color: #cbd5e1; }}
    .grid {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 18px; }}
    figure {{ margin: 0; background: #1f2937; border-radius: 12px; overflow: hidden; box-shadow: 0 8px 24px #0004; }}
    img {{ display: block; width: 100%; aspect-ratio: 4 / 3; object-fit: cover; }}
    figcaption {{ padding: 12px 14px; overflow-wrap: anywhere; color: #e5e7eb; }}
    a {{ color: inherit; text-decoration: none; }}
    .empty {{ padding: 24px; border: 1px dashed #64748b; border-radius: 12px; }}
  </style>
</head>
<body>
  <main>
    <h1>Галерея атмосферных улик</h1>
    <p>Сохранённые постановочные фотографии из «Дела на пять минут».</p>
    <section class="grid">{body}</section>
  </main>
</body>
</html>
'''
(out / "index.html").write_text(html, encoding="utf-8")
