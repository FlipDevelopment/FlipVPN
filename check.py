#!/usr/bin/env python3
import base64
import re
import sys
from html import unescape
from pathlib import Path

BASE = Path(__file__).resolve().parent
EMAIL = "notifications.ru.com@gmail.com"
LEGAL = {"privacy.html", "terms.html", "delete-data.html", "index.html"}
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
        "links": ["index.html", "terms.html", "delete-data.html", "bank/privacy.html"],
    },
    "terms.html": {
        "title": "Terms of use",
        "sections": [
            "The service",
            "Access time, paid subscriptions, advertisements and rewards",
            "Acceptable use",
            "How the VPN works",
            "Privacy",
            "Disclaimer and limitation of liability",
            "Governing law and disputes",
            "Contact",
            "Сервис",
            "Время доступа, платные подписки, реклама и награды",
            "Допустимое использование",
            "Как работает VPN",
            "Конфиденциальность",
            "Отказ от гарантий и ограничение ответственности",
            "Применимое право и споры",
            "Контакты",
        ],
        "links": ["index.html", "privacy.html", "delete-data.html", "bank/index.html", "bank/privacy.html", "bank/terms.html", "bank/prices.html"],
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

BANK_PAGES = {
    "bank/index.html": {
        "title": "Документы и тарифы / Documents and prices · FlipVPN",
        "sections": ["Документы", "Оплата и цены", "Реквизиты", "Documents", "Payment and prices", "Requisites"],
        "links": ["privacy.html", "terms.html", "prices.html", "contacts.html", "../index.html"],
        "required": [
            "249 ₽", "1 199 ₽", "1 990 ₽", "310259662528",
            "платёжной системы", "payment system", "10 000 ₽", "PlaVER, пейпинг",
        ],
    },
    "bank/privacy.html": {
        "title": "Политика конфиденциальности / Privacy policy · FlipVPN",
        "sections": [
            "Кто мы и на что распространяется Политика",
            "Какие данные мы обрабатываем",
            "Зачем и на каком основании",
            "Кому передаются данные",
            "Сколько мы храним данные",
            "Как мы защищаем данные",
            "Ваши права",
            "Изменения Политики",
            "Контакты",
            "Who we are and what this policy covers",
            "What data we process",
            "Why we process it and on what basis",
            "Who receives data",
            "How long we keep data",
            "How we protect data",
            "Your rights",
            "Changes to this policy",
            "Contact",
        ],
        "links": ["index.html", "terms.html", "prices.html", "contacts.html", "../index.html", "../privacy.html"],
        "required": ["платёжной системы", "payment system", "310259662528", "notifications.ru.com@gmail.com", "PlaVER, пейпинг"],
    },
    "bank/terms.html": {
        "title": "Пользовательское соглашение / User agreement · FlipVPN",
        "sections": [
            "Общие положения",
            "Сервис",
            "Подписка и тарифы",
            "Оплата",
            "Возврат и отказ от покупки",
            "Допустимое использование",
            "Как работает VPN",
            "Конфиденциальность",
            "Интеллектуальная собственность",
            "Ответственность",
            "Изменения условий и прекращение",
            "Применимое право и споры",
            "Контакты",
            "General",
            "The service",
            "Subscription and prices",
            "Payment",
            "Refunds and cancellation",
            "Acceptable use",
            "How the VPN works",
            "Privacy",
            "Intellectual property",
            "Liability",
            "Changes and termination",
            "Governing law and disputes",
            "Contact",
        ],
        "links": ["index.html", "privacy.html", "prices.html", "contacts.html", "../index.html", "../privacy.html"],
        "required": ["249 ₽", "1 199 ₽", "1 990 ₽", "платёжной системы", "payment system", "310259662528", "10 000 ₽", "PlaVER, пейпинг"],
    },
    "bank/prices.html": {
        "title": "Цены и тарифы / Prices and tariffs · FlipVPN",
        "sections": ["Тарифы", "Оформление", "Что входит", "Оплата", "Возврат", "Tariffs", "Checkout", "What is included", "Payment", "Refunds"],
        "links": ["index.html", "privacy.html", "terms.html", "contacts.html", "../index.html"],
        "required": ["249 ₽", "1 199 ₽", "1 990 ₽", "платёжной системы", "payment system", "310259662528", "10 000 ₽", "PlaVER, пейпинг", "../index.html?plan=1m#pricing", "../index.html?plan=6m#pricing", "../index.html?plan=12m#pricing"],
    },
    "bank/contacts.html": {
        "title": "Контакты поддержки / Support contacts · FlipVPN",
        "sections": ["Поддержка", "Реквизиты", "Документы", "Support", "Requisites", "Documents"],
        "links": ["index.html", "privacy.html", "terms.html", "prices.html", "../index.html"],
        "required": [
            "310259662528", "notifications.ru.com@gmail.com", "PlaVER, пейпинг",
        ],
    },
}

BANK_HREFS = set(BANK_PAGES)
BANK_OMITTED_CLAIMS = (
    "до 5 устройств",
    "без аккаунта",
    "up to 5 devices",
    "no account",
)
BANK_UNPUBLISHED_REQUISITES = (
    "<td>Settlement account</td>",
    "<td>Bank</td>",
    "<td>BIK</td>",
    "<td>Correspondent account</td>",
    "<td>Расчётный счёт</td>",
    "<td>Банк</td>",
    "<td>БИК</td>",
    "<td>Корреспондентский счёт</td>",
)

DOWNLOAD = {
    "files": [
        "downloads/flipvpn-android.apk",
        "downloads/FlipVPN-macOS.dmg",
    ],
}

LANDING = {
    "title": "FlipVPN — VPN, который подключается в одно касание",
    "sections": ["Что умеет FlipVPN", "Работает на ваших устройствах", "Как выглядит приложение", "Никаких настроек перед первым запуском", "Скачать FlipVPN", "Данные и правила"],
    "links": ["privacy.html", "terms.html", "delete-data.html", "bank/index.html", "bank/privacy.html", "bank/terms.html", "bank/prices.html", "bank/contacts.html"],
    "images": ["assets/icon-512.png", "assets/tv-android.png", "assets/tv-android-light.png", "assets/screen-on.png"],
}

PURCHASE_EMAIL_VALID = (
    "name@mail.ru",
    "user.name@example.com",
    "user+tag@example.co.uk",
    "user_name@example.com",
    "user%test@example.com",
    "user&tag@example.com",
    "A@B.CO",
    "a@b1.co",
    "user@my-domain.example.com",
    "a@xn--e1afmkfd.xn--p1ai",
    "o'connor@example.com",
    "a" * 64 + "@example.com",
    "a@" + "b" * 63 + ".com",
    "a" * 64 + "@" + "b" * 63 + "." + "c" * 63 + "." + "d" * 58 + ".ru",
)

PURCHASE_EMAIL_INVALID = (
    "",
    "name",
    "name@",
    "@mail.ru",
    "name@mail",
    "name@mail.",
    "name@.mail.ru",
    "name@mail..ru",
    "name@mail.c",
    "name@mail.123",
    "name@-mail.ru",
    "name@mail-.ru",
    "name@mail_.ru",
    "na me@mail.ru",
    "na..me@mail.ru",
    ".name@mail.ru",
    "name.@mail.ru",
    "name@@mail.ru",
    "name@mail@ru",
    "a" * 65 + "@example.com",
    "a@" + "b" * 64 + ".com",
    "a@example." + "c" * 64,
    "a" * 64 + "@" + "b" * 63 + "." + "c" * 63 + "." + "d" * 59 + ".ru",
    "a@example.xn--p1a-",
)

FORBIDDEN = ["example.com", "example.org", "localhost", "127.0.0.1", "TODO", "PLACEHOLDER", "lorem ipsum"]
LEGAL_HREFS = LEGAL | BANK_HREFS
EXCLUDED_COPY = re.compile(base64.b64decode("KD9pKSg/PCFb0LAt0Y9dKSg/OtC+0LHRhdC+0LQoPzrQsHzRg3zQvtC8fNC1KT980L7QsdGF0L7QtNC40YJb0LAt0Y9dKnzQvtCx0L7QudGC0Lh80L7QsdGF0L7QtNC40YLRjCkoPyFb0LAt0Y9dKXzQsdC70L7QutC40YDQvtCy0Lp80LHQtdC7W9CwLdGPXSpccyvRgdC/0LjRgVvQsC3Rj10qfNGG0LXQvdC30YPRgHzQs9C70YPRiNC40Lt8KD88IVthLXpdKWRwaSg/IVthLXpdKXzRgtGB0L/Rg3woPzwhW2Etel0pdHNwdSg/IVthLXpdKXwoPzwhW2Etel0pbHRlKD8hW2Etel0pfCg/PCFbYS16XSlieXBhc3MoPyFbYS16XSl8KD88IVthLXpdKXdoaXRlbGlzdCg/IVthLXpdKXwoPzwhW2Etel0pYmxhY2tsaXN0KD8hW2Etel0pfCg/PCFbYS16XSljZW5zb3IoPzpzaGlwfGVkfGluZyk/KD8hW2Etel0pfCg/PCFbYS16XSlqYW1tZXIoPyFbYS16XSl8c29tZSBuZXR3b3JrcyBibG9ja3xibG9jayBwYWdlfCg/PCFbYS16XSlibG9ja2VkKD8hW2Etel0pfHJlc3RyaWN0ZWQgbmV0d29ya3N8dnBuIGxpbWl0YXRpb25zfNC+0LPRgNCw0L3QuNGH0LXQvdC40Y8gdnBu").decode())


def base_problems(name: str, text: str, rules: dict) -> list[str]:
    problems: list[str] = []
    lowered = text.lower()
    if len(text.encode("utf-8")) > 400_000:
        problems.append(f"{name}: page is larger than 400 KB")
    for tag in ("<script", "<iframe", "<object", "<embed", "<form", "<video", "<audio", "@import", "url(http"):
        if tag in lowered and not (name == "index.html" and tag in ("<script", "<form")):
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
    if EXCLUDED_COPY.search(text):
        problems.append(f"{name}: excluded wording is present")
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

    for marker in (
        "310259662528",
        "Мосеевский Егор Алексеевич",
        "Moseevskiy Egor Alekseevich",
        "Version 1.1",
        "Версия 1.1",
        "15 декабря 2026",
        "15 December 2026",
    ):
        if marker not in text:
            problems.append(f"{name}: missing updated operator marker {marker}")

    if name == "terms.html":
        for marker in (
            "Мосеевский Егор Алексеевич",
            "Moseevskiy Egor Alekseevich",
            "310259662528",
            "Version 1.1 · Effective 15 December 2026",
            "Версия 1.1 · Действует с 15 декабря 2026 года",
        ):
            if marker not in text:
                problems.append(f"{name}: missing updated marker {marker}")
        for phrase in (
            "does not sell paid subscriptions",
            "не продаёт платные подписки",
            "does not process payments",
            "не обрабатывает платежи",
        ):
            if phrase in text:
                problems.append(f"{name}: stale payment statement: {phrase}")

    for lang in ('lang="en"', 'lang="ru"'):
        if lang not in text:
            problems.append(f"{name}: missing language marker: {lang}")
    if "ru.flipdev.flipvpn" not in text and name == "privacy.html":
        problems.append(f"{name}: package name is missing")
    if "FlipVPN" not in text:
        problems.append(f"{name}: product name is missing")
    if "PlaVER, пейпинг" not in text:
        problems.append(f"{name}: verification code is missing")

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


def check_bank_css() -> list[str]:
    path = BASE / "bank" / "bank.css"
    if not path.is_file():
        return ["bank/bank.css: shared stylesheet is missing"]
    css = path.read_text(encoding="utf-8")
    problems: list[str] = []
    for marker in (
        "#lang-en:checked ~ main #russian",
        "#lang-ru:checked ~ main #english",
        "#lang-ru:checked ~ header .lang-en-only",
        "#lang-ru:checked ~ footer .lang-en-only",
    ):
        if marker not in css:
            problems.append(f"bank/bank.css: language switch rule is missing: {marker}")
    return problems


def check_bank_page(name: str, rules: dict) -> list[str]:
    path = BASE / name
    if not path.is_file():
        return [f"missing page: {name}"]
    text = path.read_text(encoding="utf-8")
    problems = base_problems(name, text, rules)
    if EXCLUDED_COPY.search(text):
        problems.append(f"{name}: excluded wording is present")
    if 'href="bank.css' not in text:
        problems.append(f"{name}: shared stylesheet is missing")
    if '<html lang="ru">' not in text:
        problems.append(f"{name}: document language must default to Russian")
    if "style-src 'self'" not in text:
        problems.append(f"{name}: CSP must allow the local stylesheet")
    hrefs = re.findall(r'href="([^"]*)"', text)
    external = [h for h in hrefs if h.startswith(("http://", "https://"))]
    if external:
        problems.append(f"{name}: external links are not allowed: {external}")
    allowed = {"bank.css", "index.html", "privacy.html", "terms.html", "prices.html", "contacts.html", "../index.html", "../privacy.html", "../assets/icon-512.png", "../index.html?plan=1m#pricing", "../index.html?plan=6m#pricing", "../index.html?plan=12m#pricing"}
    unexpected = sorted({h for h in hrefs if not h.startswith(("mailto:", "#")) and h not in allowed and not h.startswith("bank.css?")})
    if unexpected:
        problems.append(f"{name}: unexpected href values: {unexpected}")
    for link in rules["links"]:
        if f'href="{link}"' not in text:
            problems.append(f"{name}: missing link to {link}")
    for href in set(hrefs):
        if href.startswith(("mailto:", "#")):
            continue
        target = ((BASE / name).parent / href.split("#", 1)[0].split("?", 1)[0]).resolve()
        if not target.is_file():
            problems.append(f"{name}: missing local target: {href}")
    for marker in (
        "310259662528",
        "Мосеевский Егор Алексеевич",
        "Moseevskiy Egor Alekseevich",
        "15 декабря 2026",
        "15 December 2026",
        'class="lang-en-only"',
        'class="lang-ru-only"',
        'aria-label="Language"',
    ):
        if marker not in text:
            problems.append(f"{name}: missing marker {marker}")
    for marker in rules.get("required", []):
        if marker not in text:
            problems.append(f"{name}: missing required text {marker}")
    lowered = text.lower()
    for phrase in BANK_OMITTED_CLAIMS:
        if phrase in lowered:
            problems.append(f"{name}: removed feature claim is present: {phrase}")
    for phrase in BANK_UNPUBLISHED_REQUISITES:
        if phrase in text:
            problems.append(f"{name}: bank requisites must not be published: {phrase}")
    if re.search(r"(?<![0-9])[0-9]{20}(?![0-9])", text):
        problems.append(f"{name}: a 20-digit bank account must not be published")
    radios = re.findall(r'<input[^>]*type="radio"[^>]*id="(lang-[a-z]{2})"[^>]*>', text)
    if sorted(radios) != ["lang-en", "lang-ru"]:
        problems.append(f"{name}: language radio inputs are wrong: {radios}")
    if text.count('name="policy-language"') != 2:
        problems.append(f"{name}: language radio group is not a single group")
    if text.count(" checked") != 1:
        problems.append(f"{name}: exactly one language must be selected by default")
    if not re.search(r'<input[^>]*id="lang-ru"[^>]*checked', text):
        problems.append(f"{name}: Russian must be the default language")
    for language in ("en", "ru"):
        if f'for="lang-{language}"' not in text:
            problems.append(f"{name}: label for lang-{language} is missing")
    positions = [text.find(marker) for marker in ('id="lang-en"', "<header>", "<main>", 'id="english"', 'id="russian"')]
    if positions != sorted(positions) or -1 in positions:
        problems.append(f"{name}: language toggle and sections are out of order: {positions}")
    return problems


def purchase_email_problems(text: str) -> list[str]:
    name = "index.html"
    tag_match = re.search(r'<input\b[^>]*\bid="purchase-email"[^>]*>', text, re.S)
    if not tag_match:
        return [f"{name}: purchase-email input is missing"]
    input_tag = tag_match.group(0)
    problems: list[str] = []
    if 'maxlength="254"' not in input_tag:
        problems.append(f"{name}: purchase-email must limit the address to 254 characters")
    pattern_match = re.search(r'\bpattern="([^"]+)"', input_tag)
    if not pattern_match:
        return problems + [f"{name}: purchase-email must enforce an email pattern"]
    pattern = unescape(pattern_match.group(1))
    try:
        compiled = re.compile(pattern)
    except re.error as error:
        return problems + [f"{name}: purchase-email pattern is invalid: {error}"]
    for address in PURCHASE_EMAIL_VALID:
        if compiled.fullmatch(address) is None:
            problems.append(f"{name}: purchase-email pattern rejects {address!r}")
    for address in PURCHASE_EMAIL_INVALID:
        if compiled.fullmatch(address) is not None:
            problems.append(f"{name}: purchase-email pattern accepts {address!r}")
    return problems


def check_landing() -> list[str]:
    name = "index.html"
    path = BASE / name
    if not path.is_file():
        return [f"missing page: {name}"]
    text = path.read_text(encoding="utf-8")
    problems = base_problems(name, text, LANDING)
    if EXCLUDED_COPY.search(text):
        problems.append(f"{name}: excluded wording is present")
    lowered = text.lower()
    if 'lang="ru"' not in lowered:
        problems.append(f"{name}: must be Russian")

    hrefs = re.findall(r'href="([^"]*)"', text)
    external = [h for h in hrefs if h.startswith(("http://", "https://")) and h != "https://play.google.com/store/apps/details?id=ru.flipdev.flipvpn"]
    if external:
        problems.append(f"{name}: external links are not allowed: {external}")
    allowed = LEGAL | BANK_HREFS | set(DOWNLOAD["files"]) | {"https://play.google.com/store/apps/details?id=ru.flipdev.flipvpn"}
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
        if f'href="{file}"' in text:
            problems.append(f"{name}: direct download must stay inactive: {file}")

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
    source_paths = {source.split("?", 1)[0] for source in sources}
    for image in LANDING["images"]:
        if image not in source_paths:
            problems.append(f"{name}: image is not used: {image}")

    required = [
        'id="features"', 'id="screens"', 'id="how"', 'id="download"', 'id="devices"', 'id="offline"',
        'id="scene"', 'id="theme-toggle"', 'src="landing.js', 'href="landing.css',
        'class="platform-chips"', 'class="legal-block"',
        'script-src \'self\'', "notifications.ru.com@gmail.com",
        'https://play.google.com/store/apps/details?id=ru.flipdev.flipvpn',
        'data-screen="devicesRouter"', 'data-screen="tvConnected"', 'iPhone и iPad · App Store', 'Скоро в App Store', 'Как установить:',
        'PlaVER, пейпинг', '10 000 ₽', 'class="site-footer"',
        'id="purchase-dialog"', 'id="purchase-form"', 'type="email"', 'name="email"', 'required',
        'id="purchase-status"', 'Оплата пока недоступна', 'class="btn btn-primary price-buy"',
    ]
    for marker in required:
        if marker not in text:
            problems.append(f"{name}: missing marker {marker}")
    problems.extend(purchase_email_problems(text))
    if text.count('class="btn btn-primary price-buy"') != 3:
        problems.append(f"{name}: each of the three tariffs needs a buy button")
    for path in ["landing.js", "landing.css", "vendor/three.module.min.js", "vendor/fonts/inter-cyrillic-wght-normal.woff2", "vendor/fonts/inter-latin-wght-normal.woff2"]:
        if not (BASE / path).is_file() or (BASE / path).stat().st_size == 0:
            problems.append(f"{name}: missing runtime dependency: {path}")
    js = (BASE / "landing.js").read_text(encoding="utf-8")
    for secret in ("X-MerchantId", "X-Secret", "X-Merchant-Id"):
        if secret in text or secret in js:
            problems.append(f"{name}: payment credentials must not be present in the public site")
    for source in re.findall(r"src: '([^']+)'", js) + re.findall(r"'(assets/screen-[^']+\.png)'", js):
        if not (BASE / source.split("?", 1)[0]).is_file():
            problems.append(f"{name}: missing JS image: {source}")
    if "prefers-color-scheme: light" not in js or "localStorage" not in js:
        problems.append(f"{name}: theme must follow system and persist explicit choice")
    if "prefers-reduced-motion" in js or "reduceMotion" in js:
        problems.append(f"{name}: animations must be forced regardless of reduced-motion preference")
    if "body.reduced" in (BASE / "landing.css").read_text(encoding="utf-8"):
        problems.append(f"{name}: reduced-motion CSS branch must be removed")
    if "window.location.hash" not in js or "window.scrollTo(0, 0)" not in js:
        problems.append(f"{name}: external hash links must select the landing slide")
    if "gridTexture.offset" in js:
        problems.append(f"{name}: the floor grid texture must stay static")
    if "scrollRestoration" not in js or "window.addEventListener('scroll'" not in js:
        problems.append(f"{name}: the landing must keep the document at the top")
    if 'src="landing.js?v=' not in text or 'href="landing.css?v=' not in text:
        problems.append(f"{name}: landing assets need a cache-busting version")
    if "FlipVPN" not in text:
        problems.append(f"{name}: product name is missing")
    if "Keenetic" in text:
        problems.append(f"{name}: Keenetic is not publicly offered")
    if "download.html" in text:
        problems.append(f"{name}: download content must live in the slide, not a separate page")
    if "apps.apple.com" in text:
        problems.append(f"{name}: the App Store link must stay inactive")
    download_grid = re.search(r'<div class="download-grid">(.*?)</div>', text, re.S)
    if not download_grid:
        problems.append(f"{name}: download card grid is missing")
    else:
        card_titles = re.findall(r'<b>([^<]+)</b>', download_grid.group(1))
        if card_titles != ["Google Play", "Android", "macOS", "iPhone и iPad · App Store"]:
            problems.append(f"{name}: download cards must start with Google Play, then Android: {card_titles}")
        active_cards = re.findall(r'<a[^>]*href="([^"]+)"', download_grid.group(1))
        if active_cards != ["https://play.google.com/store/apps/details?id=ru.flipdev.flipvpn"]:
            problems.append(f"{name}: Google Play must be the only active download card: {active_cards}")
    slide_classes = [classes for classes, _ in re.findall(r'<section class="([^"]+)" id="([^"]+)"', text) if "slide" in classes.split()]
    slide_flipped = ["is-flipped" in classes.split() for classes in slide_classes]
    if slide_flipped != [False, True, False, True, False, True, False, True]:
        problems.append(f"{name}: slide device sides must alternate: {slide_flipped}")
    nav_match = re.search(r'<nav class="site-nav"[^>]*>(.*?)</nav>', text, re.S)
    if not nav_match:
        problems.append(f"{name}: landing navigation is missing")
    else:
        nav = nav_match.group(1)
        nav_labels = re.findall(r'<a[^>]*>([^<]+)</a>', nav)
        expected_nav = [label for _, label in SLIDES]
        if nav_labels != expected_nav:
            problems.append(f"{name}: landing navigation order is wrong: {nav_labels}")
        for anchor, label in SLIDES:
            if f'href="#{anchor}"' not in nav:
                problems.append(f"{name}: landing navigation is missing {label} -> #{anchor}")
    return problems


def check_download_redirect() -> list[str]:
    name = "download.html"
    path = BASE / name
    if not path.is_file():
        return [f"missing redirect: {name}"]
    text = path.read_text(encoding="utf-8")
    problems: list[str] = []
    if 'http-equiv="refresh"' not in text or "url=index.html#download" not in text:
        problems.append(f"{name}: must redirect to index.html#download")
    if "<h1" in text or "download-card" in text:
        problems.append(f"{name}: download content must live in the landing slide")
    return problems


def main() -> int:
    problems: list[str] = []
    for name, rules in PAGES.items():
        page_problems = check_legal(name, rules)
        problems.extend(page_problems)
        if not page_problems:
            print(f"OK {name}: {(BASE / name).stat().st_size} bytes")
    css_problems = check_bank_css()
    problems.extend(css_problems)
    if not css_problems:
        print(f"OK bank/bank.css: {(BASE / 'bank' / 'bank.css').stat().st_size} bytes")
    for name, rules in BANK_PAGES.items():
        page_problems = check_bank_page(name, rules)
        problems.extend(page_problems)
        if not page_problems:
            print(f"OK {name}: {(BASE / name).stat().st_size} bytes")
    redirect_problems = check_download_redirect()
    problems.extend(redirect_problems)
    if not redirect_problems:
        print("OK download.html: redirects to index.html#download")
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
