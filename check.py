#!/usr/bin/env python3
import re
import sys
from pathlib import Path

BASE = Path(__file__).resolve().parent
EMAIL = "notifications.ru.com@gmail.com"
LEGAL = {"privacy.html", "terms.html", "delete-data.html", "index.html", "download.html"}
SLIDES = [
    ("top", "Главная"),
    ("features", "Возможности"),
    ("offline", "Без серверов"),
    ("devices", "Устройства"),
    ("screens", "Скриншоты"),
    ("how", "Как работает"),
    ("pricing", "Цены"),
    ("download", "Скачать"),
]

PAGES = {
    "privacy.html": {
        "title": "Privacy policy",
        "sections": [
            "Who we are and what this policy covers",
            "What we process",
            "Who receives data",
            "Retention",
            "Your choices and rights",
            "Deleting your data",
            "Children",
            "Contact",
            "Кто мы и на что распространяется политика",
            "Какие данные мы обрабатываем",
            "Кому передаются данные",
            "Сколько мы храним данные",
            "Ваши возможности и права",
            "Удаление данных",
            "Дети",
            "Контакты",
        ],
        "links": ["index.html", "terms.html", "delete-data.html"],
    },
    "terms.html": {
        "title": "Terms of use",
        "sections": [
            "The service",
            "Access time, advertisements and rewards",
            "Acceptable use",
            "VPN limitations",
            "Privacy",
            "Disclaimer and limitation of liability",
            "Governing law and disputes",
            "Contact",
            "Сервис",
            "Время доступа, реклама и награды",
            "Допустимое использование",
            "Ограничения VPN",
            "Конфиденциальность",
            "Отказ от гарантий и ограничение ответственности",
            "Применимое право и споры",
            "Контакты",
        ],
        "links": ["index.html", "privacy.html", "delete-data.html"],
    },
    "delete-data.html": {
        "title": "Delete your data",
        "sections": [
            "What deletion removes",
            "What deletion does not remove",
            "How to request deletion",
            "How long it takes",
            "Automatic deletion",
            "Contact",
            "Что удаляется",
            "Что не удаляется",
            "Как запросить удаление",
            "Сколько это занимает",
            "Автоматическое удаление",
            "Контакты",
        ],
        "links": ["index.html", "privacy.html", "terms.html"],
    },
}

DOWNLOAD = {
    "title": "Скачать FlipVPN",
    "sections": ["Скачать FlipVPN", "Android", "macOS", "Как установить"],
    "links": ["index.html", "privacy.html", "terms.html", "delete-data.html"],
    "files": [
        "downloads/flipvpn-android.apk",
        "downloads/FlipVPN-macOS.dmg",
    ],
}

LANDING = {
    "title": "FlipVPN — VPN, который сам обходит блокировки",
    "sections": ["Что умеет FlipVPN", "Работает на ваших устройствах", "Как выглядит приложение", "Никаких настроек перед первым запуском", "Скачать FlipVPN", "Данные и правила"],
    "links": ["privacy.html", "terms.html", "delete-data.html", "download.html"],
    "images": ["assets/icon-512.png", "assets/tv-android.png", "assets/tv-android-light.png", "assets/screen-on.png"],
}

FORBIDDEN = ["example.com", "example.org", "localhost", "127.0.0.1", "TODO", "PLACEHOLDER", "lorem ipsum"]
LEGAL_HREFS = LEGAL | {"terms.html", "delete-data.html"}


def base_problems(name: str, text: str, rules: dict) -> list[str]:
    problems: list[str] = []
    lowered = text.lower()
    if len(text.encode("utf-8")) > 400_000:
        problems.append(f"{name}: page is larger than 400 KB")
    for tag in ("<script", "<iframe", "<object", "<embed", "<form", "<video", "<audio", "@import", "url(http"):
        if tag in lowered and not (name == "index.html" and tag == "<script"):
            problems.append(f"{name}: forbidden content: {tag}")
    if 'http-equiv="Content-Security-Policy"' not in text:
        problems.append(f"{name}: CSP meta tag is missing")
    if "<!doctype html>" not in lowered:
        problems.append(f"{name}: doctype is missing")
    if f"<title>{rules['title']}" not in text:
        problems.append(f"{name}: title is wrong")
    for item in rules["sections"]:
        if item not in text:
            problems.append(f"{name}: missing section: {item}")
    for item in FORBIDDEN:
        if item in lowered:
            problems.append(f"{name}: placeholder text present: {item}")
    if EMAIL not in text:
        problems.append(f"{name}: contact e-mail is missing")
    if text.count("<h1") != 1:
        problems.append(f"{name}: the page must have exactly one h1")
    return problems


def check_legal(name: str, rules: dict) -> list[str]:
    path = BASE / name
    if not path.is_file():
        return [f"missing page: {name}"]
    text = path.read_text(encoding="utf-8")
    problems = base_problems(name, text, rules)
    lowercase = text.lower()

    hrefs = re.findall(r'href="([^"]*)"', text)
    external = [h for h in hrefs if h.startswith(("http://", "https://")) and h != "https://play.google.com/store/apps/details?id=ru.flipdev.flipvpn"]
    if external:
        problems.append(f"{name}: external links are not allowed: {external}")
    unexpected = sorted({h for h in hrefs if not h.startswith(("mailto:", "#")) and h not in LEGAL_HREFS})
    if unexpected:
        problems.append(f"{name}: unexpected href values: {unexpected}")
    for link in rules["links"]:
        if f'href="{link}"' not in text:
            problems.append(f"{name}: missing link to {link}")

    for lang in ('lang="en"', 'lang="ru"'):
        if lang not in text:
            problems.append(f"{name}: missing language marker: {lang}")
    if "ru.flipdev.flipvpn" not in text and name == "privacy.html":
        problems.append(f"{name}: package name is missing")
    if "FlipVPN" not in text:
        problems.append(f"{name}: product name is missing")

    radios = re.findall(r'<input[^>]*type="radio"[^>]*id="(lang-[a-z]{2})"[^>]*>', text)
    if sorted(radios) != ["lang-en", "lang-ru"]:
        problems.append(f"{name}: language radio inputs are wrong: {radios}")
    if text.count('name="policy-language"') != 2:
        problems.append(f"{name}: language radio group is not a single group")
    if text.count(" checked") != 1:
        problems.append(f"{name}: exactly one language must be selected by default")
    for language in ("en", "ru"):
        if f'for="lang-{language}"' not in text:
            problems.append(f"{name}: label for lang-{language} is missing")
        if f'#lang-{language}:checked' not in text:
            problems.append(f"{name}: toggle rule for lang-{language} is missing")
    positions = [text.find(marker) for marker in ('id="lang-en"', "<header>", "<main>", 'id="english"', 'id="russian"')]
    if positions != sorted(positions) or -1 in positions:
        problems.append(f"{name}: language toggle and sections are out of order: {positions}")
    if 'aria-label="Language"' not in text:
        problems.append(f"{name}: language navigation has no accessible name")
    for marker in ('class="lang-en-only"', 'class="lang-ru-only"', "#lang-ru:checked ~ header .lang-en-only", "#lang-ru:checked ~ header .lang-ru-only"):
        if marker not in text:
            problems.append(f"{name}: localized header marker is missing: {marker}")
    return problems


def check_landing() -> list[str]:
    name = "index.html"
    path = BASE / name
    if not path.is_file():
        return [f"missing page: {name}"]
    text = path.read_text(encoding="utf-8")
    problems = base_problems(name, text, LANDING)
    lowered = text.lower()
    if 'lang="ru"' not in lowered:
        problems.append(f"{name}: must be Russian")

    hrefs = re.findall(r'href="([^"]*)"', text)
    external = [h for h in hrefs if h.startswith(("http://", "https://")) and h != "https://play.google.com/store/apps/details?id=ru.flipdev.flipvpn"]
    if external:
        problems.append(f"{name}: external links are not allowed: {external}")
    allowed = LEGAL | set(DOWNLOAD["files"]) | {"https://play.google.com/store/apps/details?id=ru.flipdev.flipvpn"}
    local_assets = {"assets/icon-512.png", "landing.css"}
    unexpected = sorted({
        h for h in hrefs
        if not h.startswith(("mailto:", "#"))
        and h not in allowed
        and h.split("?", 1)[0] not in local_assets
        and not any(h.startswith(link + "#") for link in LANDING["links"])
    })
    if unexpected:
        problems.append(f"{name}: unexpected href values: {unexpected}")
    for link in LANDING["links"]:
        if f'href="{link}"' not in text and f'href="{link}#' not in text:
            problems.append(f"{name}: missing link to {link}")
    for file in DOWNLOAD["files"]:
        if f'href="{file}"' not in text:
            problems.append(f"{name}: missing direct download link to {file}")

    sources = re.findall(r'src="([^"]+)"', text)
    for source in sources:
        if source.startswith(("http://", "https://", "data:")):
            problems.append(f"{name}: external image is not allowed: {source}")
            continue
        asset = BASE / source.split("?", 1)[0]
        if not asset.is_file():
            problems.append(f"{name}: missing image: {source}")
        elif asset.stat().st_size == 0:
            problems.append(f"{name}: empty image: {source}")
    for image in LANDING["images"]:
        if image not in sources:
            problems.append(f"{name}: image is not used: {image}")

    required = [
        'id="features"', 'id="screens"', 'id="how"', 'id="download"', 'id="devices"', 'id="offline"',
        'id="scene"', 'id="theme-toggle"', 'src="landing.js', 'href="landing.css',
        'class="platform-chips"', 'class="store-row"', 'class="legal-block"',
        'script-src \'self\'', "notifications.ru.com@gmail.com",
    ]
    for marker in required:
        if marker not in text:
            problems.append(f"{name}: missing marker {marker}")
    for path in ["landing.js", "landing.css", "vendor/three.module.min.js", "vendor/fonts/inter-cyrillic-wght-normal.woff2", "vendor/fonts/inter-latin-wght-normal.woff2"]:
        if not (BASE / path).is_file() or (BASE / path).stat().st_size == 0:
            problems.append(f"{name}: missing runtime dependency: {path}")
    js = (BASE / "landing.js").read_text(encoding="utf-8")
    for source in re.findall(r"src: '([^']+)'", js) + re.findall(r"'(assets/screen-[^']+\.png)'", js):
        if not (BASE / source).is_file():
            problems.append(f"{name}: missing JS image: {source}")
    if "prefers-color-scheme: light" not in js or "localStorage" not in js:
        problems.append(f"{name}: theme must follow system and persist explicit choice")
    if "prefers-reduced-motion" in js or "reduceMotion" in js:
        problems.append(f"{name}: animations must be forced regardless of reduced-motion preference")
    if "body.reduced" in (BASE / "landing.css").read_text(encoding="utf-8"):
        problems.append(f"{name}: reduced-motion CSS branch must be removed")
    if "window.location.hash" not in js or "window.scrollTo(0, 0)" not in js:
        problems.append(f"{name}: external hash links must select the landing slide")
    if "scrollRestoration" not in js or "window.addEventListener('scroll'" not in js:
        problems.append(f"{name}: the landing must keep the document at the top")
    if 'src="landing.js?v=' not in text or 'href="landing.css?v=' not in text:
        problems.append(f"{name}: landing assets need a cache-busting version")
    if "FlipVPN" not in text:
        problems.append(f"{name}: product name is missing")
    if "Keenetic" in text:
        problems.append(f"{name}: Keenetic is not publicly offered")
    nav_match = re.search(r'<nav class="site-nav"[^>]*>(.*?)</nav>', text, re.S)
    if not nav_match:
        problems.append(f"{name}: landing navigation is missing")
    else:
        nav = nav_match.group(1)
        nav_labels = re.findall(r'<a[^>]*>([^<]+)</a>', nav)
        expected_nav = [label for _, label in SLIDES] + ["Все загрузки"]
        if nav_labels != expected_nav:
            problems.append(f"{name}: landing navigation order is wrong: {nav_labels}")
        for anchor, label in SLIDES:
            if f'href="#{anchor}"' not in nav:
                problems.append(f"{name}: landing navigation is missing {label} -> #{anchor}")
    return problems


def check_download() -> list[str]:
    name = "download.html"
    path = BASE / name
    if not path.is_file():
        return [f"missing page: {name}"]
    text = path.read_text(encoding="utf-8")
    problems = base_problems(name, text, DOWNLOAD)
    lowered = text.lower()
    if 'lang="ru"' not in lowered:
        problems.append(f"{name}: must be Russian")

    hrefs = re.findall(r'href="([^"]*)"', text)
    external = [h for h in hrefs if h.startswith(("http://", "https://")) and h != "https://play.google.com/store/apps/details?id=ru.flipdev.flipvpn"]
    if external:
        problems.append(f"{name}: external links are not allowed: {external}")
    allowed = LEGAL | set(DOWNLOAD["files"]) | {"assets/icon-512.png", "download.html", "https://play.google.com/store/apps/details?id=ru.flipdev.flipvpn"}
    unexpected = sorted({
        h for h in hrefs
        if not h.startswith(("mailto:", "#"))
        and h not in allowed
        and not any(h.startswith(link + "#") for link in DOWNLOAD["links"])
    })
    if unexpected:
        problems.append(f"{name}: unexpected href values: {unexpected}")
    for link in DOWNLOAD["links"]:
        if f'href="{link}"' not in text and f'href="{link}#' not in text:
            problems.append(f"{name}: missing link to {link}")
    for file in DOWNLOAD["files"]:
        if f'href="{file}"' not in text:
            problems.append(f"{name}: missing download link to {file}")
    if "download" not in lowered:
        problems.append(f"{name}: no download hint")

    image = "assets/icon-512.png"
    if image not in text or not (BASE / image).is_file():
        problems.append(f"{name}: missing image {image}")
    for marker in ('id="install"', 'class="page"', 'id="theme-light"', "Скачать APK", "Скачать DMG"):
        if marker not in text:
            problems.append(f"{name}: missing marker {marker}")
    nav_links = {f"index.html#{anchor}": label for anchor, label in SLIDES}
    nav_links["download.html"] = "Все загрузки"
    nav_match = re.search(r'<nav class="nav-links"[^>]*>(.*?)</nav>', text, re.S)
    if not nav_match:
        problems.append(f"{name}: header navigation is missing")
    else:
        nav = nav_match.group(1)
        for href, label in nav_links.items():
            if f'href="{href}"' not in nav or label not in nav:
                problems.append(f"{name}: header navigation is missing {label} -> {href}")
    return problems


def main() -> int:
    problems: list[str] = []
    for name, rules in PAGES.items():
        page_problems = check_legal(name, rules)
        problems.extend(page_problems)
        if not page_problems:
            print(f"OK {name}: {(BASE / name).stat().st_size} bytes")
    download_problems = check_download()
    problems.extend(download_problems)
    if not download_problems:
        print(f"OK download.html: {(BASE / 'download.html').stat().st_size} bytes")
    landing_problems = check_landing()
    problems.extend(landing_problems)
    if not landing_problems:
        print(f"OK index.html: {(BASE / 'index.html').stat().st_size} bytes (landing)")
    if (BASE / "archive").exists():
        problems.append("archive: old landing folder must be removed")
    if problems:
        print("FAIL")
        for problem in problems:
            print(f" - {problem}")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
