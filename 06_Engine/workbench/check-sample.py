#!/usr/bin/env python3
"""Verify the synthetic starter on a local server; emit a receipt only for observed browser behavior."""

import argparse
import json
from datetime import datetime, timezone
from urllib.parse import urlsplit

from playwright.sync_api import Page, Route, expect, sync_playwright


def tray(page: Page) -> dict[str, int]:
    expect(page.get_by_role("heading", name="Sample tray")).to_be_visible()
    state = page.get_by_role("combobox", name="Review state")
    rows = page.get_by_role("listitem")
    count = page.get_by_role("status")
    measured = {}
    for key, selection, names in [
        ("initial", None, ["Folded card", "Blank tile"]),
        ("needs_review", "Needs review", ["Blank tile"]),
        ("released", "Released", []),
        ("restored", "All items", ["Folded card", "Blank tile"]),
    ]:
        if key == "restored":
            page.get_by_role("button", name="Show all items").click()
            expect(state).to_have_value("All items")
        elif selection is not None:
            state.select_option(label=selection)
        expect(rows).to_have_count(len(names))
        for index, name in enumerate(names):
            expect(rows.nth(index)).to_contain_text(name)
        expect(count).to_have_text(f"{len(names)} {'item' if len(names) == 1 else 'items'} shown")
        measured[key] = rows.count()
    return measured


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=3000)
    parser.add_argument("--sample", choices=("tray", "map"), default="tray")
    args = parser.parse_args()
    origin = f"http://127.0.0.1:{args.port}"
    external: list[str] = []

    def local_only(route: Route) -> None:
        target = urlsplit(route.request.url)
        if (target.scheme, target.netloc) == ("http", f"127.0.0.1:{args.port}"):
            route.continue_()
        else:
            external.append(target.hostname or target.scheme)
            route.abort()

    measured: dict[str, int | str] = {}
    modes = {"webgl": ["--enable-unsafe-swiftshader"], "text_fallback": ["--disable-webgl"]}
    with sync_playwright() as playwright:
        for mode, flags in (modes if args.sample == "map" else {"tray": []}).items():
            browser = playwright.chromium.launch(args=flags)
            version = browser.version
            page = browser.new_page(service_workers="block")
            page.context.route("**/*", local_only)
            page.goto(origin)
            if args.sample == "tray":
                measured.update(tray(page))
            else:
                status = page.get_by_role("status")
                expected = ("2 synthetic points drawn." if mode == "webgl" else
                            "The map could not be drawn. Use the grid point list below.")
                expect(status).to_have_text(expected, timeout=15000)
                expect(page.get_by_role("listitem")).to_have_text(["Point A: -1, 0", "Point B: 1, 0"])
                measured[mode] = status.inner_text()
            browser.close()
    if external:
        raise RuntimeError(f"starter attempted external requests: {sorted(set(external))}")
    print(json.dumps({"artifact": f"sample-{args.sample}", "data": "synthetic", "checks": measured,
                      "checker": f"Chromium {version}", "checked_at": datetime.now(timezone.utc).isoformat(),
                      "external_requests": 0, "human_approval": "not requested"}, indent=2))


if __name__ == "__main__":
    main()
