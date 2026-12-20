# Audience measurement and newsletter: setup

The code is in place. Nothing changes on the site until the values below are pasted in the CMS:
**/admin/ → Réglages → Contact et réseaux sociaux**. Save, and the site rebuilds in about two minutes.

## 1. Count visitors: Cloudflare Web Analytics (free, no cookies)

1. Cloudflare dashboard → **Analytics & Logs → Web Analytics → Add a site**.
2. Hostname: `povtech.org`. The domain's DNS records are "DNS only" (grey cloud), so choose the **JavaScript snippet** option, not the automatic one.
3. Cloudflare shows a code containing `"token": "…"`. Copy only the 32 characters between the quotes.
4. Paste them in **Mesure d’audience : jeton Cloudflare Web Analytics**.

Result: every page loads the Cloudflare counter. The legal notice page gets a paragraph in each language saying that visits are counted without cookies.
Figures appear in Cloudflare → Web Analytics: visits, page views, top pages, countries, devices, referring sites.

Other option: GoatCounter (goatcounter.com, free for non-commercial sites). Create a site, pick a code such as `povtech`, and paste it in **code GoatCounter** instead. GoatCounter also counts each newsletter sign-up as an event (`newsletter-signup-ar`, `-fr`…).

Also worth doing: Google Search Console → add `povtech.org` (DNS TXT record in Cloudflare) → submit `https://povtech.org/sitemap.xml`. It shows how people find the site in Google.

## 2. Newsletter: Brevo (free up to 300 emails a day)

1. Create a Brevo account. **Contacts → Lists → Create a list**: "POV Tech newsletter".
2. **Contacts → Forms → Create a subscription form**: choose that list and turn on **double opt-in** (Brevo sends a confirmation email; only confirmed addresses are added).
3. In the form, **Share → HTML code**. Find `action="https://….sibforms.com/serve/…"` and copy that address.
4. Paste it in **Newsletter : adresse du formulaire Brevo**.
5. Before the first send: **Senders & domains → Domains → povtech.org → Authenticate**. Brevo gives DNS records (DKIM, DMARC) to add in Cloudflare. Without them, emails often land in spam.

Result: the sign-up box on the home page and on article pages sends the address straight to Brevo. The reader sees a "check your inbox" message in their language. Brevo also receives the page language (`locale`: ar, fr, en, tr), which can be used to send each language its own edition. The legal notice page explains how addresses are stored.

Without a Brevo address, the old behaviour stays: the form opens a ready-to-send email (or the link in "Lien d’inscription… (autre service)" if filled).

## 3. WhatsApp channel (optional)

WhatsApp → **Updates → + → Create channel** → "POV Tech". Copy the channel link (`https://whatsapp.com/channel/…`) into **Lien de la chaîne WhatsApp**. A "WhatsApp channel" button appears next to the newsletter in the four languages.

## What to track each month (for sponsors and investors)

| Figure | Where |
|---|---|
| Visits and page views, by country and language | Cloudflare Web Analytics |
| Most-read articles | Cloudflare Web Analytics |
| Confirmed newsletter subscribers, open rate, click rate | Brevo → Contacts, Campaigns |
| WhatsApp channel followers | WhatsApp |
| Searches and clicks from Google | Search Console |

Keep the numbers month by month from the first day: the media kit and any pitch will need the trend, not only the latest figure.
