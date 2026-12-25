# Being found on Google and in AI answers

What is done in the code is in [SPEC.md](SPEC.md), section 13. This file is the part that only Ammar can do, because it needs his logins. Use the Corewell Systems Gmail for all of it.

## First week

1. **Google Search Console** (`search.google.com/search-console`)
   - Add property, choose **Domain**, write `tarazuapp.com`.
   - Google gives a TXT record. Add it where the domain's DNS is (GoDaddy), then press Verify.
   - Sitemaps: add `https://tarazuapp.com/sitemap.xml`.
   - URL inspection: paste `https://tarazuapp.com/` and press Request indexing. Do the same for `/ur`, `/pos-software-pakistan`, `/kiryana-store-software`, `/udhaar-khata-app` and `/pricing`.
   - In Settings, leave Google's generative AI features on, so that AI Overviews may show us.
2. **Bing Webmaster Tools** (`bing.com/webmasters`): sign in and choose **Import from Google Search Console**.
3. **Vercel**, Domains, `www.tarazuapp.com`: change the redirect from 307 to **308**.
4. **corewellsystems.com**: add Tarazu to the products with a link to `https://tarazuapp.com`. It shows Google who is behind it.

## First two months

- **Facebook page, Instagram and YouTube** in the name Tarazu, each with a link to the site. Send the links to the developer: they are added to the facts for search engines (`sameAs` in `src/lib/search-data.ts`).
- **Short Urdu videos** that show one thing each: a sale, writing udhaar, adding items from Excel. Shopkeepers look on YouTube too, and Google shows videos.
- **Software lists** that rank for "POS software Pakistan": SoftwareSuggest, Capterra or GetApp, G2, Product Hunt. Use the same name, price and description as `/about`.
- **Real reviews** from real shops, in their own words. Never write or buy one.
- **Google Business Profile** only if Corewell Systems meets customers in person. Google does not allow it for a business that is only online.

## Every month

- Search Console, Performance: which words bring people, and on which page. When many people see a page and few open it, change its title.
- Ask ChatGPT, Gemini and Google "What is Tarazu app Pakistan?" and "kiryana store software Pakistan", and note what they say.
- New pages come from what shopkeepers really ask on WhatsApp.

## What to expect

A new domain usually needs weeks to appear and months to climb. Nobody can promise the first place. The name "Tarazu" alone is hard, because it is also the word for a scale. "Tarazu app" and "Tarazu POS" come first.
