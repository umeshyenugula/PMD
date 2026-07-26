"""
Renders the block tree produced by the email builder (see
pmd-frontend/features/email-builder/schemas/block.schema.ts) into a single,
self-contained, email-client-safe HTML document.

Design notes:
  - Table-based layout with inline styles throughout — the only layout
    approach that renders consistently across Outlook/Gmail/Apple Mail.
  - A 600px content table is standard for email; a `@media` block collapses
    padding and lets images/buttons stay full-width under 480px so the
    result still reads well on a phone-sized preview pane.
  - Every per-block renderer takes the same `(content, styles, settings)`
    triplet the frontend schema defines, with `.get(...)` defaults matching
    the zod schema's own min/defaults so a partially-filled block never
    raises — it just renders using sensible fallbacks.
  - User-supplied text is HTML-escaped; only style values the schema already
    constrains (hex colors, numeric ranges, enums) are interpolated unescaped
    into `style="..."` attributes.
"""
from __future__ import annotations

from html import escape
from typing import Any

CONTENT_WIDTH = 600


def _align_to_css(align: str | None) -> str:
    return align if align in ("left", "center", "right") else "left"


def _render_text(content: dict, styles: dict, settings_: dict) -> str:
    text = escape(content.get("text", "")).replace("\n", "<br>")
    font_size = styles.get("fontSize", 16)
    color = styles.get("color", "#111111")
    align = _align_to_css(styles.get("align"))
    line_height = settings_.get("lineHeight", 1.5)
    return (
        f'<p style="margin:0;font-family:Arial,Helvetica,sans-serif;'
        f'font-size:{font_size}px;line-height:{line_height};color:{color};'
        f'text-align:{align};">{text}</p>'
    )


def _render_heading(content: dict, styles: dict, settings_: dict) -> str:
    text = escape(content.get("text", ""))
    level = content.get("level", 2)
    font_size = styles.get("fontSize", 28)
    color = styles.get("color", "#111111")
    align = _align_to_css(styles.get("align"))
    weight = "700" if settings_.get("bold", True) else "400"
    tag = f"h{level}" if level in (1, 2, 3) else "h2"
    return (
        f'<{tag} style="margin:0;font-family:Arial,Helvetica,sans-serif;'
        f'font-size:{font_size}px;font-weight:{weight};color:{color};'
        f'text-align:{align};">{text}</{tag}>'
    )


def _render_image(content: dict, styles: dict, settings_: dict) -> str:
    src = escape(content.get("src", ""), quote=True)
    alt = escape(content.get("alt", ""), quote=True)
    width_pct = styles.get("width", 100)
    align = _align_to_css(styles.get("align"))
    radius = styles.get("borderRadius", 0)
    link_href = settings_.get("linkHref")

    img = (
        f'<img src="{src}" alt="{alt}" width="{width_pct}%" '
        f'style="display:block;width:{width_pct}%;max-width:100%;height:auto;'
        f'border-radius:{radius}px;border:0;margin:{"0 auto" if align == "center" else "0"};'
        f'{"margin-left:auto;" if align == "right" else ""}" />'
    )
    if link_href:
        href = escape(link_href, quote=True)
        return f'<a href="{href}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">{img}</a>'
    return img


def _render_button(content: dict, styles: dict, settings_: dict) -> str:
    label = escape(content.get("label", ""))
    href = escape(content.get("href", "#"), quote=True)
    bg = styles.get("backgroundColor", "#111111")
    text_color = styles.get("textColor", "#ffffff")
    align = _align_to_css(styles.get("align"))
    radius = styles.get("borderRadius", 6)
    target = ' target="_blank" rel="noopener noreferrer"' if settings_.get("openInNewTab") else ""

    # Nested table keeps the clickable "button" a real table cell, which is
    # what survives Outlook's Word rendering engine intact.
    return (
        f'<table role="presentation" cellpadding="0" cellspacing="0" border="0" '
        f'align="{align}" style="margin:{"0 auto" if align == "center" else "0"};">'
        f"<tr><td style=\"border-radius:{radius}px;background-color:{bg};\">"
        f'<a href="{href}"{target} style="display:inline-block;padding:12px 28px;'
        f'font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:600;'
        f'color:{text_color};text-decoration:none;border-radius:{radius}px;">{label}</a>'
        f"</td></tr></table>"
    )


def _render_divider(content: dict, styles: dict, settings_: dict) -> str:
    color = styles.get("color", "#e2e2e2")
    thickness = styles.get("thickness", 1)
    border_style = settings_.get("style", "solid")
    return f'<hr style="border:none;border-top:{thickness}px {border_style} {color};margin:0;" />'


def _render_spacer(content: dict, styles: dict, settings_: dict) -> str:
    height = styles.get("height", 24)
    return f'<div style="height:{height}px;line-height:{height}px;font-size:1px;">&nbsp;</div>'


_RENDERERS = {
    "text": _render_text,
    "heading": _render_heading,
    "image": _render_image,
    "button": _render_button,
    "divider": _render_divider,
    "spacer": _render_spacer,
}


def render_block_html(block: dict[str, Any]) -> str:
    renderer = _RENDERERS.get(block.get("type"))
    if renderer is None:
        return ""
    content = block.get("content") or {}
    styles = block.get("styles") or {}
    settings_ = block.get("settings") or {}
    return renderer(content, styles, settings_)


def render_template_html(name: str, blocks: list[dict[str, Any]]) -> str:
    """Returns a full, standalone HTML document ready to preview or send."""
    rows = "\n".join(
        f'<tr><td style="padding:6px 24px;">{render_block_html(block)}</td></tr>'
        for block in blocks
    )
    title = escape(name or "Untitled")

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>{title}</title>
<style>
  body {{ margin:0; padding:0; background-color:#f4f4f5; }}
  @media only screen and (max-width: 480px) {{
    .pmd-content {{ width:100% !important; }}
    .pmd-cell {{ padding-left:12px !important; padding-right:12px !important; }}
  }}
</style>
</head>
<body>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f4f4f5;">
<tr>
<td align="center" style="padding:24px 12px;">
<table role="presentation" class="pmd-content" width="{CONTENT_WIDTH}" cellpadding="0" cellspacing="0" border="0"
  style="width:{CONTENT_WIDTH}px;max-width:100%;background-color:#ffffff;border-radius:8px;overflow:hidden;">
{rows}
</table>
</td>
</tr>
</table>
</body>
</html>"""
