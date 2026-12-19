# Switching POV Tech to povtech.org

The code is ready in the `domain-povtech-org` branch (pull request "Switch to povtech.org").
**Do not merge it before steps 1 to 3 are done**, or the site's links and previews would point to a domain that does not answer yet.

## 1. Buy the domain (Bassem)
Cloudflare → Domain Registration → Register Domains → `povtech.org` → pay (card that works for international online payments).
Cloudflare then manages its DNS automatically.

## 2. Verify and add the domain in GitHub (Bassem, or Claude with access)
1. GitHub → your profile picture → Settings → Pages → **Add a domain** → `povtech.org`. GitHub shows a TXT record (`_github-pages-challenge-BassemHachani`): add it in Cloudflare DNS, then click **Verify**. This stops anyone else from using the domain on GitHub.
2. Repository `povtech` → Settings → Pages → **Custom domain** → `povtech.org` → Save.

## 3. DNS records in Cloudflare (Bassem, or Claude with access)
Cloudflare → povtech.org → DNS → Records. Proxy status: **DNS only (grey cloud)** for all of them, so GitHub can issue the HTTPS certificate.

| Type | Name | Content |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| AAAA | `@` | `2606:50c0:8000::153` |
| AAAA | `@` | `2606:50c0:8001::153` |
| AAAA | `@` | `2606:50c0:8002::153` |
| AAAA | `@` | `2606:50c0:8003::153` |
| CNAME | `www` | `bassemhachani.github.io` (without `/povtech`) |

Source: GitHub Docs, "Managing a custom domain for your GitHub Pages site".

## 4. Publish the switch (Claude)
1. Merge the pull request: every page, sitemap, RSS feed, sharing preview and the control panel now use `https://povtech.org`.
2. When the certificate is ready (minutes to 24 hours), tick **Enforce HTTPS** in the repository's Pages settings.
3. Test: `https://povtech.org/ar/`, an article in each language, search, Povi, videos, RSS, 404,
   `https://www.povtech.org` (must lead to povtech.org) and old links such as
   `https://bassemhachani.github.io/povtech/articles/5g-en-tunisie-la-box-avant-le-smartphone-ar.html` (must lead to the same page on povtech.org).

## 5. After the switch (Bassem)
- Google Search Console: add `povtech.org`, submit `https://povtech.org/sitemap.xml`.
- Update the link on the Facebook page, LinkedIn and other profiles.
- Optional: Cloudflare → Email → Email Routing → create `contact@povtech.org` forwarding to Gmail, then replace the personal email and phone on the site.
- Optional later: buy `povtech.tn` (OVHcloud or a Tunisian registrar, with CIN) and redirect it to povtech.org.

## What the code change does
- `build.mjs`, the workflows and `admin/config.yml`: site address `https://povtech.org` (every page is built from it: canonical, hreflang, Open Graph, sitemap, RSS, 404, search, Povi).
- `src/CNAME`: `povtech.org`.
- Media kit footer, newsroom instructions (`newsroom/AGENT.md`), Facebook page info and the two articles that linked to another article with the full old address.
- Old newsroom briefs are kept as they were written.
