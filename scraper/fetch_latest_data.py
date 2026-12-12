#!/usr/bin/env python3
"""
Бесплатный патч-радар MLBB Pro Academy.
Тянет публичные страницы без API-ключей. При сетевом сбое пишет fallback JSON.
"""

from __future__ import annotations

import json
import re
import sys
from datetime import date
from pathlib import Path
from typing import Any
from urllib.error import URLError, HTTPError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "data" / "patch.json"
ITEMS_OUT = ROOT / "data" / "items.json"
ITEMS_PATCH_HINTS = ROOT / "data" / "items_patch_hints.json"

# Публичные страницы (могут меняться — парсер мягкий)
SOURCES = [
    "https://www.mobilelegends.com/news",
    "https://liquipedia.net/mobilelegends/Portal:Patches",
]

HEADERS = {
    "User-Agent": "MLBB-Pro-Academy-PatchRadar/1.0 (+local educational scraper)",
    "Accept": "text/html,application/xhtml+xml",
}


def fetch(url: str, timeout: int = 12) -> str | None:
    try:
        req = Request(url, headers=HEADERS)
        with urlopen(req, timeout=timeout) as resp:
            raw = resp.read()
            charset = resp.headers.get_content_charset() or "utf-8"
            return raw.decode(charset, errors="replace")
    except (URLError, HTTPError, TimeoutError, ValueError) as exc:
        print(f"[warn] fetch failed {url}: {exc}", file=sys.stderr)
        return None


def strip_tags(html: str) -> str:
    text = re.sub(r"(?is)<script.*?>.*?</script>", " ", html)
    text = re.sub(r"(?is)<style.*?>.*?</style>", " ", text)
    text = re.sub(r"(?s)<[^>]+>", " ", text)
    text = re.sub(r"\s+", " ", text)
    return text.strip()


def extract_hints(html: str) -> list[dict[str, str]]:
    text = strip_tags(html)
    changes: list[dict[str, str]] = []
    # Грубая эвристика по словам buff/nerf/adjust и именам
    heroes = [
        "Ling",
        "Fanny",
        "Xavier",
        "Valir",
        "Ixia",
        "Layla",
        "Atlas",
        "Diggie",
        "Estes",
        "Chip",
        "Chou",
        "Terizla",
        "Angela",
        "Khufra",
        "Karrie",
        "Chang'e",
        "Yve",
        "Tigreal",
    ]
    for hero in heroes:
        if hero.lower() in text.lower():
            # ищем окно вокруг имени
            m = re.search(
                rf"(.{{0,40}}{re.escape(hero)}.{{0,80}})",
                text,
                flags=re.IGNORECASE,
            )
            snippet = m.group(1).strip() if m else f"{hero}: упомянут в публичных новостях"
            lower = snippet.lower()
            if "nerf" in lower or "ослаб" in lower:
                typ = "nerf"
            elif "buff" in lower or "усилен" in lower:
                typ = "buff"
            else:
                typ = "adjust"
            changes.append({"target": hero, "type": typ, "text": snippet[:180]})
        if len(changes) >= 8:
            break
    return changes


FALLBACK_TIERS: list[dict[str, str]] = [
    {"hero": "Ling", "role": "jungle", "tier": "S+", "note": "Темп + стил"},
    {"hero": "Fanny", "role": "jungle", "tier": "S", "note": "Снежный ком"},
    {"hero": "Xavier", "role": "mid", "tier": "S+", "note": "Зона объектов"},
    {"hero": "Valir", "role": "mid", "tier": "S", "note": "Контроль мелий"},
    {"hero": "Yve", "role": "mid", "tier": "A", "note": "Ульта-объект"},
    {"hero": "Chang'e", "role": "mid", "tier": "A", "note": "DoT / пуш"},
    {"hero": "Ixia", "role": "gold", "tier": "S+", "note": "Тимфайт"},
    {"hero": "Karrie", "role": "gold", "tier": "S", "note": "Vs танки"},
    {"hero": "Layla", "role": "gold", "tier": "A", "note": "Лейт-гипер"},
    {"hero": "Atlas", "role": "roam", "tier": "S+", "note": "Энгэйдж"},
    {"hero": "Diggie", "role": "roam", "tier": "S", "note": "Контр-инит"},
    {"hero": "Khufra", "role": "roam", "tier": "S", "note": "Анти-dash"},
    {"hero": "Chip", "role": "roam", "tier": "S", "note": "Портал-макро"},
    {"hero": "Chou", "role": "roam", "tier": "S", "note": "Кик"},
    {"hero": "Estes", "role": "roam", "tier": "A", "note": "До antiheal"},
    {"hero": "Angela", "role": "roam", "tier": "A", "note": "Линк-ком"},
    {"hero": "Tigreal", "role": "roam", "tier": "A", "note": "Сет"},
    {"hero": "Terizla", "role": "exp", "tier": "S", "note": "Ульта-стек"},
    {"hero": "Chou", "role": "exp", "tier": "A", "note": "Гибкий пик"},
]


def build_payload(changes: list[dict[str, str]], source: str) -> dict[str, Any]:
    if not changes:
        changes = [
            {
                "target": "Meta",
                "type": "adjust",
                "text": "Сеть недоступна или парсер не нашёл явных buff/nerf — оставлен локальный снимок.",
            },
            {
                "target": "Athena's Shield",
                "type": "item",
                "text": "Vs burst — да. Vs Chang'e/Ixia DoT — бери Radiant Armor.",
            },
            {
                "target": "Dominance Ice",
                "type": "item",
                "text": "Антихил обязателен vs Estes/Angela до третьего крупного файтаха.",
            },
        ]
    return {
        "updatedAt": date.today().isoformat(),
        "patch": "live-scrape" if source != "fallback-local" else "offline-fallback",
        "source": source,
        "notes": "Сгенерировано scraper/fetch_latest_data.py. Проверь факты перед рангом.",
        "tiers": FALLBACK_TIERS,
        "changes": changes,
    }


def merge_item_hints(changes: list[dict[str, str]]) -> None:
    """
    Hooks item-related patch lines into data/items.json without wiping coach copy.
    - Writes data/items_patch_hints.json (always)
    - Soft-merges: if change.target matches item name/enName, append note into whyNotAlt
      only when the hint is new (idempotent substring check).
    """
    item_changes = [c for c in changes if c.get("type") == "item"]
    hints = {
        "updatedAt": date.today().isoformat(),
        "count": len(item_changes),
        "hints": item_changes,
        "note": "Сгенерировано fetch_latest_data.py. Коуч-тексты в items.json сохраняются; "
        "подсказки мерджатся мягко по имени.",
    }
    ITEMS_PATCH_HINTS.write_text(
        json.dumps(hints, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"[ok] wrote {ITEMS_PATCH_HINTS} ({len(item_changes)} item hints)")

    if not ITEMS_OUT.exists() or not item_changes:
        return

    try:
        data = json.loads(ITEMS_OUT.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        print(f"[warn] items.json merge skip: {exc}", file=sys.stderr)
        return

    items = data.get("items") or []
    merged = 0
    for ch in item_changes:
        target = (ch.get("target") or "").strip().lower()
        text = (ch.get("text") or "").strip()
        if not target or not text:
            continue
        for item in items:
            names = {
                str(item.get("name") or "").lower(),
                str(item.get("enName") or "").lower(),
                str(item.get("id") or "").lower(),
            }
            if target not in names and not any(target in n for n in names if n):
                continue
            marker = f"[патч] {text}"
            why_not = str(item.get("whyNotAlt") or "")
            if marker in why_not or text in why_not:
                continue
            item["whyNotAlt"] = f"{why_not} {marker}".strip()
            merged += 1
    if merged:
        data["updatedAt"] = date.today().isoformat()
        data["lastPatchMerge"] = date.today().isoformat()
        ITEMS_OUT.write_text(
            json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8"
        )
        print(f"[ok] merged {merged} patch hint(s) into {ITEMS_OUT}")
    else:
        print("[info] no item name matches for soft-merge (hints file still updated)")


def main() -> int:
    OUT.parent.mkdir(parents=True, exist_ok=True)
    collected: list[dict[str, str]] = []
    used = "fallback-local"

    # optional bs4
    try:
        from bs4 import BeautifulSoup  # type: ignore

        use_bs4 = True
    except Exception:
        use_bs4 = False
        print("[info] beautifulsoup4 не установлен — urllib + regex", file=sys.stderr)

    for url in SOURCES:
        html = fetch(url)
        if not html:
            continue
        used = url
        if use_bs4:
            soup = BeautifulSoup(html, "html.parser")
            text = soup.get_text(" ", strip=True)
            collected.extend(extract_hints(f"<p>{text}</p>"))
        else:
            collected.extend(extract_hints(html))
        if collected:
            break

    # dedupe by target
    seen: set[str] = set()
    unique: list[dict[str, str]] = []
    for c in collected:
        if c["target"] in seen:
            continue
        seen.add(c["target"])
        unique.append(c)

    payload = build_payload(unique, used)
    OUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[ok] wrote {OUT} ({len(payload['changes'])} changes, source={used})")
    merge_item_hints(payload["changes"])
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
