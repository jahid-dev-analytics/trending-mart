# Trending Mart: শুরু থেকে প্রথম অর্ডার পর্যন্ত রোডম্যাপ

শেষ আপডেট: ২৩ অক্টোবর ২০২৬। চ্যাট মুছে ফেললেও এই ফাইলে সব থাকবে।

---

## ধাপ ০: নামটা চূড়ান্ত করুন (সবার আগে)

২৩ অক্টোবর ২০২৬-এ চেক করে যা পেয়েছি:

| জায়গা | `trendingmart` | `trendingmartbd` | অন্য অপশন |
|---|---|---|---|
| Facebook | ❌ পাওয়া যায় না | ❌ **নেওয়া হয়ে গেছে** | `trendingmartshop` সম্ভবত খালি* |
| Instagram | ❌ নেওয়া | ✅ খালি | `trendingmart.bd`, `trendingmartshop` খালি |
| TikTok | ❌ নেওয়া ("Ebay Trending Mart") | ✅ খালি | `trendingmart.bd`, `trendingmartshop` খালি |
| ডোমেইন | trendingmart.com ❌, .shop ❌ | trendingmartbd.com ✅ | trendingmartshop.com ✅, trendingmart.store ✅ |

\* লগইন ছাড়া Facebook ঠিকমতো দেখায় না। পেজ খোলার সময় username বসালে তখনই নিশ্চিত হবেন।

**⚠️ বড় সমস্যা:** `facebook.com/TrendingMartBD` একটা চালু বাংলাদেশি পেজ। নাম "Trending Mart BD / Trendy Mart bd", আর এরা **ঠিক একই জিনিস বিক্রি করে: "Trending china products"**। শেষ পোস্ট ১৪ অক্টোবর ২০২৬। একই নাম রাখলে কাস্টমার গুলিয়ে ফেলবে, আর ওদের রিভিউ বা অভিযোগ আপনার ঘাড়ে আসতে পারে।

**আপনার সিদ্ধান্ত নিতে হবে:**
- **A) নামটাই রাখবেন:** সব জায়গায় `trendingmartshop` username নিন (তিনটাতেই খালি মনে হচ্ছে), ডোমেইন `trendingmartshop.com`।
- **B) একটু আলাদা নাম নিন:** যেমন "TrendyNest BD" বা "Trendora BD"। নাম ঠিক করার আগে উপরের মতো করে চেক করে নিন।

ওয়েবসাইটে নাম বদলানো সহজ: `data/settings.json`-এ `brand` বদলালেই হবে।

---

## ধাপ ১: সোশ্যাল অ্যাকাউন্ট খোলা (১ দিন)

একই নাম, একই username, একই লোগো আর একই কভার তিন জায়গায় ব্যবহার করুন।

1. **Facebook Page**: নিজের প্রোফাইল থেকে Pages → Create new Page।
   - Category: *Shopping & Retail*। Bio: "ট্রেন্ডিং খেলনা ও গ্যাজেট। সারা বাংলাদেশে ক্যাশ অন ডেলিভারি"।
   - Settings → Username → `trendingmartshop` (বা যেটা ঠিক করবেন)।
   - **Action button → "Shop now"** দিয়ে ওয়েবসাইটের লিংক দিন। পেজে সবসময় অর্ডার বাটন থাকবে।
2. **Meta Business Suite** (business.facebook.com): একটা Business Portfolio বানান, পেজটা তার ভিতরে রাখুন। পরে অ্যাড, পিক্সেল আর ডোমেইন ভেরিফিকেশন এখান থেকেই করবেন।
3. **Instagram**: নতুন অ্যাকাউন্ট খুলুন → Settings → *Switch to professional → Business*। তারপর Facebook পেজের সাথে লিংক করুন। বায়োতে ওয়েবসাইটের লিংক দিন।
4. **TikTok**: অ্যাকাউন্ট খুলুন → *Switch to Business Account*। বায়োতে ওয়েবসাইটের লিংক দিন। কিছু অ্যাকাউন্টে লিংক দেওয়ার জন্য ফলোয়ারের শর্ত থাকে। তাহলে আপাতত ভিডিওর ক্যাপশনে লিখুন "অর্ডার করতে প্রোফাইলের লিংকে যান"।
5. সব অ্যাকাউন্টে 2-factor authentication চালু করুন। পেজ হ্যাক হলে ব্যবসা বন্ধ হয়ে যাবে।

---

## ধাপ ২: প্রোডাক্ট আর কনটেন্ট (৩–৫ দিন)

1. সাপ্লায়ার থেকে আগে **২–৩ পিসের স্যাম্পল** কিনে নিজে চালিয়ে দেখুন: কতক্ষণ ওড়ে, চার্জ কতক্ষণে হয়, কোন কোন রং আছে।
2. ওয়েবসাইটের স্পেসিফিকেশন (৮–১০ মিনিট ওড়া, ২৫–৪০ মিনিট চার্জ ইত্যাদি) **আমার অনুমান**। আসল তথ্য দিয়ে `data/products.json` ঠিক করুন।
3. এখনকার ছবিগুলো খুব ছোট (২৩৬ পিক্সেল)। নিজের ফোনে ছবি তুলুন:
   - অন্ধকার ঘরে অর্ব উড়ছে, LED জ্বলছে: **৯:১৬ ভিডিও, ১৫–৩০ সেকেন্ড**। এটাই আপনার সেরা অ্যাড হবে।
   - হাতের উপর ভাসছে, বক্স খোলা, বাচ্চা খেলছে।
   - অন্তত ১০০০×১০০০ পিক্সেলের ছবি। `public/img/flying-orb/`-এ রেখে `products.json`-এ নাম বসান।
4. দাম ঠিক করুন: ক্রয়মূল্য + ডেলিভারির ঝুঁকি + অ্যাড খরচ (প্রতি অর্ডারে ৳১৫০–৩০০ ধরুন) + লাভ। এখন সাইটে ৳১,২৯০ (আগে ৳১,৮৯০) বসানো আছে, এটা শুধু প্লেসহোল্ডার।

---

## ধাপ ৩: ওয়েবসাইট লাইভ করা ✅ (২৩ অক্টোবর ২০২৬-এ সম্পন্ন)

**সাইট লাইভ, ৳০ খরচে:**
- প্রোডাক্ট পেজ (অ্যাডে এই লিংক দিবেন): https://trending-mart.pages.dev/p/flying-orb
- হোম পেজ: https://trending-mart.pages.dev
- অ্যাডমিন: https://trending-mart.pages.dev/admin/ (username `admin`)
- **অ্যাডমিন পাসওয়ার্ড** আছে `trending-mart/ADMIN-PASSWORD.txt` ফাইলে। এই ফাইল GitHub-এ যায় না। পাসওয়ার্ডটা ফোনে সেভ করে রাখুন।

কী কোথায় আছে:
- Cloudflare অ্যাকাউন্ট: m.jahidul004islam@gmail.com
- Pages প্রজেক্ট: `trending-mart`
- ডেটাবেস: D1 `trending-mart-db` (APAC)

**কিছু বদলানোর পর আবার লাইভ করতে** (দাম, ছবি, নতুন প্রোডাক্ট ইত্যাদি):
```bash
cd "C:/Users/KHAN GADGET/Web site/trending-mart"
npx wrangler pages deploy --branch main
```

**পাসওয়ার্ড বদলাতে:** Cloudflare ড্যাশবোর্ড → Workers & Pages → trending-mart → Settings → Variables and Secrets → `ADMIN_PASSWORD` → Edit। তারপর আবার ডিপ্লয় করুন।

**টেলিগ্রাম নোটিফিকেশন চালু করতে:** একই জায়গায় `TELEGRAM_BOT_TOKEN` আর `TELEGRAM_CHAT_ID` যোগ করুন (ধাপ ৫ দেখুন)।

### ফ্রি-তে কী কী পাচ্ছেন

| জিনিস | টুল | ফ্রি সীমা |
|---|---|---|
| হোস্টিং | Cloudflare Pages | ভিজিটর বা ব্যান্ডউইথের সীমা নেই |
| অর্ডার সার্ভার | Cloudflare Functions | দিনে ১,০০,০০০ রিকোয়েস্ট |
| ডেটাবেস | Cloudflare D1 | ৫ GB |
| HTTPS | Cloudflare | অটোমেটিক |
| কোড ব্যাকআপ | GitHub প্রাইভেট রিপো | — |
| অর্ডার নোটিফিকেশন | Telegram বট | — |
| বিজনেস ইমেইল | Cloudflare Email Routing | নিজের ডোমেইন লাগবে |
| ট্র্যাকিং | GTM, GA4, Meta Pixel, TikTok Pixel | — |

### নিজের ডোমেইন (পেইড অ্যাড চালানোর আগে নেওয়া ভালো)

| উপায় | খরচ | মন্তব্য |
|---|---|---|
| **`trendingmartshop.com`** (Cloudflare Registrar) | ≈ $১০–১১/বছর (৳১,৩০০–১,৫০০) | ✅ **পরামর্শ।** লাভ ছাড়া কেনা দাম, রিনিউয়ালেও একই দাম। ইন্টারন্যাশনাল বা ডুয়াল-কারেন্সি কার্ড লাগে। |
| বাংলাদেশি রেজিস্ট্রার থেকে `.com` | ৳১,৫০০–২,০০০/বছর | bKash বা নগদে পেমেন্ট করা যায়। রিনিউয়ালের দাম আগে জিজ্ঞেস করুন। |
| `.shop`, `.store`, `.xyz` | প্রথম বছর সস্তা | ⚠️ দ্বিতীয় বছর থেকে ৳৩,০০০–৬,০০০। |
| GitHub Student Pack | ১ বছর ফ্রি (`.me`, `.tech` ইত্যাদি) | স্টুডেন্ট হলে education.github.com/pack দেখুন। অফার বদলায়। |

**এড়িয়ে চলুন:** Freenom (`.tk`, `.ml`, `.ga`) আর "lifetime free domain" লেখা সাইট।

**ডোমেইন কেনার পর:** Cloudflare → Workers & Pages → trending-mart → Custom domains → Set up a domain। ৫–১০ মিনিটে চালু হবে। পুরোনো `pages.dev` লিংকও চলতে থাকবে।

---

## ধাপ ৪: ট্র্যাকিং (অ্যাড চালানোর আগে অবশ্যই)

সাইট আগে থেকেই `view_item`, `begin_checkout` আর `purchase` ইভেন্ট dataLayer-এ পাঠায় (GA4 ফরম্যাটে)।

1. GTM-এ নতুন container বানান: `Trending Mart - Web`। ID-টা `data/settings.json`-এর `gtm_id`-তে বসিয়ে ডিপ্লয় করুন।
2. GTM-এর ভিতরে এই ট্যাগগুলো যোগ করুন:
   - GA4 Config ট্যাগ আর GA4 ecommerce ইভেন্ট
   - **Meta Pixel**: PageView, ViewContent, InitiateCheckout, Purchase (value + BDT)
   - **TikTok Pixel**: ViewContent, InitiateCheckout, CompletePayment
3. Meta Business Suite → Brand safety → Domains → ডোমেইন ভেরিফাই করুন।
4. Meta Events Manager → Test events দিয়ে একটা টেস্ট অর্ডার দিন। "Purchase" ইভেন্ট দেখা গেলে সেটআপ ঠিক আছে।

---

## ধাপ ৫: অর্ডার সামলানোর রুটিন

**অ্যাডমিন প্যানেল:** `আপনার-সাইট/admin`। Username `admin`, পাসওয়ার্ড হলো আপনার দেওয়া `ADMIN_PASSWORD`। ফোন থেকেই চলে।

প্রতিদিনের কাজ:
1. **নতুন** ট্যাবে নতুন অর্ডার দেখুন → 📞 চেপে কাস্টমারকে কল করে কনফার্ম করুন → স্ট্যাটাস দিন **কনফার্মড**।
2. **কপি** বাটন চাপুন (নাম, ফোন, ঠিকানা আর COD টাকা একসাথে কপি হবে) → কুরিয়ারের প্যানেলে পেস্ট করে বুক করুন → ট্র্যাকিং নম্বর নোটে লিখে রাখুন → স্ট্যাটাস দিন **কুরিয়ারে**।
3. ডেলিভারি হয়ে গেলে **ডেলিভারড** দিন। কাস্টমার পণ্য না নিলে **রিটার্ন**।
4. একসাথে অনেক অর্ডার থাকলে **Excel (CSV)** ডাউনলোড করুন।

**কুরিয়ার:** Steadfast, Pathao Courier বা RedX-এ মার্চেন্ট অ্যাকাউন্ট খুলুন। তিনটাই COD-এর টাকা আপনার bKash বা ব্যাংকে পাঠায়।

**টেলিগ্রাম নোটিফিকেশন (ফ্রি, ঐচ্ছিক):** টেলিগ্রামে @BotFather → `/newbot` চালিয়ে টোকেন নিন। বটকে একটা মেসেজ পাঠান। তারপর ব্রাউজারে `https://api.telegram.org/bot<TOKEN>/getUpdates` খুলে `chat.id` নম্বরটা নিন। দুটো মান Cloudflare-এ বসান (ধাপ ৩)।

---

## ধাপ ৬: পোস্ট আর অ্যাড

প্রতিটা প্ল্যাটফর্মের জন্য আলাদা লিংক ব্যবহার করুন। তাহলে অ্যাডমিন প্যানেলে দেখবেন কোন অর্ডার কোথা থেকে এসেছে:

- Facebook: `https://আপনার-ডোমেইন/p/flying-orb?utm_source=facebook&utm_campaign=orb-launch`
- Instagram: `...?utm_source=instagram&utm_campaign=orb-launch`
- TikTok: `...?utm_source=tiktok&utm_campaign=orb-launch`

1. **Facebook অ্যাড** (Ads Manager → Sales objective → Website):
   - CTA বাটন **"Order now"** অথবা **"Shop now"**, লিংক উপরের Facebook লিংক।
   - এতে কাস্টমার বাটনে চাপলেই সরাসরি অর্ডার ফর্মে চলে যাবে। কাউকে মেসেজ দিতে হবে না।
   - Placements-এ Instagram রাখলে একই অ্যাড Instagram-এও চলবে।
   - শুরুতে দিনে ৳৫০০–১০০০, ৩–৪ দিন চালান। তারপর যে ভিডিও বেশি অর্ডার আনে, শুধু সেটায় বাজেট বাড়ান।
2. **অর্গানিক পোস্ট:** প্রতিদিন ১টা রিল বা টিকটক। প্রথম কমেন্টে আর ক্যাপশনে লিংক দিন। পেজের "Shop now" বাটনও কাজ করবে।
3. **TikTok অ্যাড:** TikTok Ads Manager → Website conversions, লিংক উপরের TikTok লিংক।
4. Messenger-এ কেউ মেসেজ দিলে auto-reply সেট করুন: "অর্ডার করতে এই লিংকে যান: …"। Business Suite → Inbox → Automations থেকে করা যায়।

---

## ধাপ ৭: পরে যা যোগ করবেন

- **নতুন প্রোডাক্ট:** `data/products.json`-এ আরেকটা ব্লক কপি করে slug, নাম, দাম আর ছবি বদলান। নতুন ক্যাটাগরি `categories`-এ যোগ করুন। হোম পেজে নিজে থেকেই দেখাবে, আর নতুন লিংক হবে `/p/<slug>`।
- **ভুয়া অর্ডার বেশি হলে:** ঢাকার বাইরের অর্ডারে ডেলিভারি চার্জ bKash-এ অগ্রিম নেওয়া।
- **কুরিয়ার API** (Steadfast): এক ক্লিকে বুকিং।
- **আসল কাস্টমার রিভিউ:** `products.json`-এর `reviews`-এ যোগ করুন। **কখনো বানানো রিভিউ দিবেন না।**
- একাধিক প্রোডাক্ট হলে কার্ট বানানো। অর্ডার API এখনই একাধিক আইটেম নিতে পারে।
- ট্রেড লাইসেন্স আর bKash মার্চেন্ট অ্যাকাউন্ট (ব্যবসা বড় হলে)।

---

## সংক্ষেপে চেকলিস্ট

- [x] নাম চূড়ান্ত: **Trending Mart**, সব জায়গায় username `trendingmartshop`
- [ ] Facebook পেজ + username + Shop now বাটন
- [ ] Instagram Business, Facebook-এর সাথে লিংক করা
- [ ] TikTok Business
- [ ] স্যাম্পল কিনে আসল স্পেসিফিকেশন, ছবি আর ভিডিও
- [ ] দাম আর ডেলিভারি চার্জ ঠিক করা (`data/`)
- [x] Cloudflare-এ ডিপ্লয় + ADMIN_PASSWORD (trending-mart.pages.dev)
- [ ] ডোমেইন কেনা (`trendingmartshop.com`) আর যুক্ত করা
- [ ] GTM + Meta Pixel + TikTok Pixel, টেস্ট অর্ডার দিয়ে যাচাই
- [ ] কুরিয়ার মার্চেন্ট অ্যাকাউন্ট
- [ ] প্রথম অ্যাড চালু 🚀
