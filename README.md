# FlipVPN public site

The folder is the whole public site: a landing page `index.html` that presents the client and contains the download
section `#download`, the Google Play legal pages `privacy.html`, `terms.html` (terms of use) and `delete-data.html` (how to request
deletion), the separate bank and payment document set in `bank/`, the `assets/` folder and the `downloads/` folder for the binaries. The download experience is the
`#download` slide of the landing, a uniform 2x2 grid of four platform cards (active Google Play first; Android, macOS and iPhone/iPad cards are inactive until the direct files and the App Store listing are published); `download.html` is only a redirect to that slide for old links.
The Google Play legal pages are English first, Russian second; the bank documents default to Russian with an English switch; the landing is Russian. No external
resources and no cookies. The landing is the owner-approved Three.js slide deck: `index.html`, `landing.css`,
`landing.js`, self-hosted `vendor/` and Figma-rendered screens in `assets/`. It follows the OS theme until the visitor
explicitly chooses dark/light, and both themes use matching screenshots. It has eight slides, device morphing,
clickable device/screen states, mouse-follow sway and an active Google Play link; the Android and macOS direct cards stay inactive until the owner publishes the files. Slide transitions ease the track
and use a deliberate wheel threshold so a tiny gesture does not flip the deck. The 3D device glides with a small
swing and tilt instead of a full turn. Landing animation is forced: it runs regardless of the system reduced-motion
preference. The landing top navigation follows the slide order, the 3D device alternates sides on consecutive slides, and an incoming hash link selects the matching slide
instead of letting the browser scroll the deck. The annual plan recommendation is the bottom note of the annual card;
there is no separate badge. The site icon is the rounded `Два пути` icon from the client Figma icon set (macOS frame `2126:267`, body
`2126:268`), saved as `assets/icon-512.png`. The `Доступ и аккаунт` device screen uses Figma `Профиль · Способы входа` frames
`4840:132974` (dark) and `4840:133068` (light). The pricing slide uses `Мои устройства · с роутером` frames `2404:140547` (dark) and `2404:140600` (light). The offline-access slide uses the TV device with the connected TV frames `4681:128091` (dark) and `4681:128250` (light). The floor grid texture is static: its radial alpha mask is sampled with clamp wrapping, so animating the texture offset makes the floor vanish periodically. Keenetic is not currently offered on the public site. The Google Play legal pages retain their self-contained
layout; the bank pages share `bank/bank.css`; both sets use the CSS-only language switch. `check.py` verifies the landing, the legal pages, the bank documents, the download redirect and the
landing's runtime assets, download card states and legal/support links. The landing CSS, JS and icon carry a `?v=`
cache-busting query: bump it whenever any of them changes so GitHub Pages clients fetch the new assets without
waiting for the HTML cache to expire.

The experimental folder `landing-3d/` is retained for reference only. Production edits belong in `index.html`,
`landing.css`, `landing.js` and the root-level `assets/`/`vendor/`, not in that sandbox.

The no-JavaScript landing expands all slides and shows static app images. Without WebGL the same static fallbacks
remain available.

Each legal page has the same pure-CSS language switch in the top-right corner: two radio inputs, two labels and
`:checked` rules. The landing has no language switch.
The legal pages use no JavaScript; the Google Play set defaults to English and the bank set defaults to Russian, and a printed page keeps the language that is open.
The header title, version line and operator line follow the same switch, so the Russian view has no English
leftovers.

## Bank and payment documents

`bank/` holds the separate document set for the bank and for paid subscriptions. It does not replace the Google Play
pages, which remain for the app.

- `bank/index.html` — entry page with the document list, price summary and the operator's name, INN and e-mail;
- `bank/privacy.html` — privacy policy for the website and payments;
- `bank/terms.html` — user agreement, including subscription payment and refunds;
- `bank/prices.html` — current plans and what they include;
- `bank/contacts.html` — support e-mail and the operator's name and INN.

The bank pages default to Russian with an English switch and share `bank/bank.css`; they use no JavaScript and the CSP
allows only the local stylesheet and images. The operator is individual entrepreneur Moseevskiy Egor Alekseevich,
INN 310259662528; the operator's name, INN and support e-mail are on `bank/contacts.html`. The settlement account, bank,
BIK and correspondent account are deliberately not published on the site and are provided to the bank with the application. The prices are 249 ₽ for 1 month, 1 199 ₽ for
6 months and 1 990 ₽ for 12 months, one-off payment without auto-renewal; payment on the website or in the app
redirects to the payment system page. One payment is limited to 10 000 ₽; every current plan is below this limit. The bank set
lists the prices and payment terms without the earlier per-plan feature line. The app `terms.html` is version 1.1 and references this set for paid
subscriptions and payment data. The operator details are aligned across `privacy.html`, `terms.html` and
`delete-data.html` as well: all three are version 1.1, effective 15 December 2026. `check.py` validates all bank
pages, their links, prices, dates, operator details, verification word and payment limit.

The bank-review version keeps the public copy free of the wording the bank asked to remove. The landing and both
legal sets use neutral connection wording; screenshots that showed the app's old mode labels were relabelled to
«Автоматически» or removed. `check.py` rejects the old wording. The landing has a persistent footer with four
document buttons and the temporary `PlaVER, пейпинг` verification phrase; the same phrase is in the legal and bank page footers.
Remove `PlaVER, пейпинг` after the bank registers the cashier and update `check.py`. The site has no balance top-up.

The purchase path starts at the three tariff cards: each has a `Купить` button that opens the checkout dialog with
the chosen tariff, its concrete price, a required e-mail field and `Оплатить`. `bank/prices.html` deep-links to the
same dialog for each plan through `../index.html?plan=1m#pricing` (and `6m`/`12m`). Following the bank's moderation
cheat sheet and the Platega API docs, the current flow is deliberately a stub: no Platega API call is made, no real
transaction is performed, and no merchant credentials (`X-MerchantId`/`X-Secret`) are placed in the client. A valid
submit shows the temporary payment-unavailable message. The required e-mail is the receipt and chargeback contact;
the stub does not send or store it. The e-mail input restricts the address to a 1-64 character local part, a dotted
domain with 1-63 character labels and a 2-63 character TLD, and rejects leading, trailing and repeated dots;
`check.py` extracts the input `pattern` and tests valid and invalid examples. When Platega is connected, create the
payment link on a server, keep the merchant credentials there, and redirect the user to the returned payment URL.
`check.py` requires the dialog, the required e-mail form, its format validation and the three buy buttons, and rejects
merchant credential names in the landing.

## What Google Play requires

- An active public URL starting with `https://` and a valid SSL certificate.
- Reachable worldwide, without geoblocking or login.
- A normal web page, not a PDF and not a download.
- About this app, describing what it collects, why, and to which categories of third parties.

The privacy page meets all four; the terms and deletion pages follow the same rules. The remaining steps are hosting, the store listing link, and the in-app row.

## Hosting

Upload the whole folder into **one directory** so that the relative links and `assets/` keep working. For example,
`/var/www/legal/` gives:

- landing: `https://<host>/legal/` (served from `index.html`, with the download section at `#download`);
- privacy policy: `https://<host>/legal/privacy.html`;
- terms of use: `https://<host>/legal/terms.html`;
- delete your data: `https://<host>/legal/delete-data.html`.

Examples:

- own server with nginx: put the folder at `/var/www/legal/` and publish the directory;
- a static host (Cloudflare Pages, GitHub Pages, Netlify): upload this folder as is, keep `index.html` as the entry point;
- any hosting that serves a static file over HTTPS.

Current hosting (owner, 2026-11-27): the repository `FlipDevelopment/FlipVPN` on GitHub Pages:

- landing: `https://flipdevelopment.github.io/FlipVPN/` (download section at `#download`; the old `download.html` redirects there)
- privacy policy: `https://flipdevelopment.github.io/FlipVPN/privacy.html`
- terms of use: `https://flipdevelopment.github.io/FlipVPN/terms.html`
- delete your data: `https://flipdevelopment.github.io/FlipVPN/delete-data.html`
- bank documents: `https://flipdevelopment.github.io/FlipVPN/bank/`
- bank privacy policy: `https://flipdevelopment.github.io/FlipVPN/bank/privacy.html`
- bank user agreement: `https://flipdevelopment.github.io/FlipVPN/bank/terms.html`
- bank prices: `https://flipdevelopment.github.io/FlipVPN/bank/prices.html`
- support contacts: `https://flipdevelopment.github.io/FlipVPN/bank/contacts.html`

The repository must stay **public** and Pages must stay enabled, or these URLs stop working. The `downloads/`
folder is empty until the owner uploads `flipvpn-android.apk` and `FlipVPN-macOS.dmg`; the Keenetic IPK is not currently linked. See
`downloads/README.md`. Use the privacy URL in
the Play Console listing and the same URL in the app build property; use the deletion URL in Data safety.

### nginx

```nginx
server {
    listen 443 ssl;
    server_name example.org;
    ssl_certificate /etc/letsencrypt/live/example.org/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/example.org/privkey.pem;
    root /var/www/legal;
    index index.html;
    location / {
        try_files $uri $uri/ =404;
    }
}
```

Issue the certificate with `certbot --nginx -d example.org` and make sure renewal is enabled.

## After hosting

1. Open the URL in a browser without signing in anywhere. It must show the page, not a download.
2. Check the certificate: `curl -sSI https://<host>/<path> | head` must answer `200` and the browser must show a
   valid certificate.
3. Ask someone on another network (or use an online "check from another country" service) to open it.
4. Google Play Console → the app → **Store listing** → **Privacy policy**: paste the URL.
5. Google Play Console → **App content** → **Data safety**: answer the questionnaire consistently with the policy,
   and use the `delete-data.html` URL as the data-deletion web link. The app requests **no Google advertising ID**
   (`androidApp/src/main/AndroidManifest.xml` removes `com.google.android.gms.permission.AD_ID`), so the advertising-ID
   declaration is "No"; Yandex Mobile Ads still processes device identifiers, ad interactions and diagnostics.
   The policy's sections 3 and 5 map to the questionnaire as follows:

| Policy section | Data safety answer |
|---|---|
| 3.1 installation account, device model, app version | App info and performance / Device or other IDs: collected, for app functionality and fraud prevention |
| 3.2 optional sign-in (VK, Telegram, MAX, e-mail) | Personal info (e-mail address, name, user IDs): collected, optional, for account management |
| 3.3 push token | Device or other IDs: collected, for app functionality |
| 3.4 crash reports and counters | App info and performance (crash logs, diagnostics): collected |
| 3.5 Yandex Mobile Ads | Device or other IDs and app activity: collected and shared with the ad provider; the Google advertising ID is not used |
| 3.6 VPN traffic | Not collected: traffic content and browsing history are not collected |
| 3.7 installed apps | Not collected: processed on the device only |
| 6 retention and 9 deletion | Data is encrypted in transit; users can request deletion by e-mail and through `delete-data.html` |

The Data safety answers and the policy must not contradict each other. If the app changes, update both.

## In-app link

The app shows «О приложении» → «Политика конфиденциальности» only when the build carries a real URL:

```bash
./gradlew :androidApp:assembleProdRelease \
  -Pflipvpn.ownCaRoots=certificates/vpn-ca-roots.pem \
  -Pflipvpn.privacyPolicyUrl=https://flipdevelopment.github.io/FlipVPN/privacy.html \
  -Pflipvpn.termsUrl=https://flipdevelopment.github.io/FlipVPN/terms.html \
  -Pflipvpn.deleteDataUrl=https://flipdevelopment.github.io/FlipVPN/delete-data.html
```

A production release without `flipvpn.privacyPolicyUrl`, or with `example.com`, `localhost`, `127.0.0.1`
or `.invalid`, fails at configuration time. Without the property a development build hides the row, so no
build ever opens a dead link.

## Important

`https://flipvpn.app/privacy` belongs to a different product with the same name (AdMob, spins, invitations,
Turkish interface, contact `darnellmcgunni@gmail.com`). It is not this app's policy and must never be used
for this listing.

## Verifying the page

```bash
python3 flipvpn/store-assets/privacy-policy/check.py
```
