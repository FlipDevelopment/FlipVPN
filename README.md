# Privacy policy page for Google Play

The folder is the whole public site: a landing page `index.html` that presents the client and contains the download
section `#download`, the privacy policy `privacy.html`, `terms.html` (terms of use), `delete-data.html` (how to request
deletion), the `assets/` folder and the `downloads/` folder for the binaries. The download experience is the
`#download` slide of the landing, a uniform 2x2 grid of four platform cards (active Google Play first; Android, macOS and iPhone/iPad cards are inactive until the direct files and the App Store listing are published); `download.html` is only a redirect to that slide for old links.
The legal pages are English first, Russian second; the landing is Russian. No external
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
`4840:132974` (dark) and `4840:133068` (light). The pricing slide uses `Мои устройства · с роутером` frames `2404:140547` (dark) and `2404:140600` (light). The offline-access slide uses the TV device with the connected TV frames `4681:128091` (dark) and `4681:128250` (light). The floor grid texture is static: its radial alpha mask is sampled with clamp wrapping, so animating the texture offset makes the floor vanish periodically. Keenetic is not currently offered on the public site. The legal pages share the app-token
theme and Inter typography and retain their CSS-only switches. `check.py` verifies the landing, the legal pages, the download redirect and the
landing's runtime assets, download card states and legal/support links. The landing CSS, JS and icon carry a `?v=`
cache-busting query: bump it whenever any of them changes so GitHub Pages clients fetch the new assets without
waiting for the HTML cache to expire.

The experimental folder `landing-3d/` is retained for reference only. Production edits belong in `index.html`,
`landing.css`, `landing.js` and the root-level `assets/`/`vendor/`, not in that sandbox.

The no-JavaScript landing expands all slides and shows static app images. Without WebGL the same static fallbacks
remain available.

Each legal page has the same pure-CSS language switch in the top-right corner: two radio inputs, two labels and
`:checked` rules. The landing has no language switch.
The legal pages use no JavaScript; the default is English, and a printed page keeps the language that is open.
The header title, version line and operator line follow the same switch, so the Russian view has no English
leftovers.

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
