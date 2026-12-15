<div align="center">

# 🍕 Oasis Pizza

### 🔥 Handcrafted Wood-Fired Kitchen — A Premium Restaurant Website

*Browse the menu, build your own pizza, and order with a few taps.* ✨

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Razorpay](https://img.shields.io/badge/Razorpay-Test%20Mode-0C2451?style=for-the-badge&logo=razorpay&logoColor=white)

</div>

---

## 🌟 Features

| | Feature | What it does |
|---|---|---|
| 🏠 | **Animated Home Page** | Hero section, fire & steam effects, a set table and a flip-through menu book |
| 😋 | **Mood-Based Picks** | Choose how you feel and get pizza suggestions to match |
| 📖 | **Full Menu** | Signature, artisan, spicy, cheese, sides and desserts, with filters |
| 🧑‍🍳 | **Pizza Builder** | Make your own pizza: pick a base, sauce, cheese and veggies, and see the price update live |
| 🛒 | **Smart Cart** | Slide-out cart drawer with quantities, combos and a free-delivery progress bar |
| 🚚 | **Delivery or Takeaway** | Choose how you get your order, with delivery address checks |
| 🎟️ | **Promo Codes** | Try `OASIS20` for a discount 🎉 |
| 💳 | **Secure Checkout** | The server recalculates prices and signs the total, so it can't be changed in the browser 🔒 |
| 📦 | **Order History** | See your past orders on the Orders page |
| 🤖 | **Chat Assistant** | Ask for recommendations, offers, timings, delivery charges and more |
| 💾 | **Saved Between Visits** | Cart, address and orders are kept in the browser |

---

## 🛠️ Tech Stack

- ⚡ **[Next.js 16](https://nextjs.org)**: App Router and API routes
- ⚛️ **React 19** with **TypeScript**
- 🎨 **Lucide React** icons
- 💳 **Razorpay** (test mode), with a built-in test gateway when no keys are set
- 🔐 **HMAC-SHA256** signing of order totals

---

## 🚀 Getting Started

### 1️⃣ Clone the repo

```bash
git clone https://github.com/MMubazar/desi-premium-website.git
cd desi-premium-website
```

### 2️⃣ Install dependencies

```bash
npm install
```

### 3️⃣ Set up environment variables

```bash
cp .env.example .env.local
```

| Variable | Required? | Description |
|---|---|---|
| `RAZORPAY_KEY_ID` | ❌ Optional | Razorpay **test** key ID |
| `RAZORPAY_KEY_SECRET` | ❌ Optional | Razorpay **test** key secret |
| `ORDER_SIGNING_SECRET` | ✅ Recommended | Any long random string, used to sign order totals |

> 💡 **Tip:** If you leave the Razorpay keys empty, checkout uses the built-in test gateway, so the app works without any setup.

### 4️⃣ Run the dev server

```bash
npm run dev
```

Then open 👉 **[http://localhost:3000](http://localhost:3000)** 🎉

---

## 📁 Project Structure

```
📦 desi-premium-website
 ┣ 📂 app
 ┃ ┣ 📂 api/checkout      → 💳 Create & verify orders (server-side)
 ┃ ┣ 📂 builder           → 🧑‍🍳 Build-your-own pizza
 ┃ ┣ 📂 checkout          → 🧾 Checkout page
 ┃ ┣ 📂 menu              → 📖 Full menu
 ┃ ┣ 📂 orders            → 📦 Order history
 ┃ ┗ 📜 page.tsx          → 🏠 Home page
 ┣ 📂 components
 ┃ ┣ 📂 home              → ✨ Hero, Moods, MenuBook, FireSteam…
 ┃ ┣ 📜 CartDrawer.tsx    → 🛒 Cart
 ┃ ┣ 📜 ChatBot.tsx       → 🤖 Chat assistant
 ┃ ┗ 📜 Navbar / Footer…  → 🧭 Layout
 ┣ 📂 lib
 ┃ ┣ 📜 data.ts           → 🍕 Menu, prices & offers
 ┃ ┣ 📜 pricing.ts        → 🧮 Totals, GST, delivery & promos
 ┃ ┣ 📜 server-sign.ts    → 🔐 Order signing
 ┃ ┗ 📜 store.tsx         → 💾 App state (cart, orders)
 ┗ 📜 .env.example        → 🔑 Environment template
```

---

## 💰 Pricing Rules

- 🧾 **GST:** 5%
- 🚚 **Delivery fee:** ₹40
- 🎁 **Free delivery** on orders over **₹500**
- 🎟️ **Promo code:** `OASIS20`

All of these live in [`lib/data.ts`](lib/data.ts), so you can change them in one place.

---

## 📜 Scripts

| Command | Description |
|---|---|
| `npm run dev` | 🔧 Start the development server |
| `npm run build` | 🏗️ Build for production |
| `npm run start` | 🚀 Run the production build |

---

## ☁️ Deploy

Deploy for free on **[Vercel](https://vercel.com/new)** ▲

1. Push this repo to GitHub 📤
2. Import it on Vercel 🔗
3. Add the environment variables 🔑
4. Click **Deploy** 🎉

---

<div align="center">

### Made with ❤️ and lots of 🧀

⭐ **If you like this project, give it a star!** ⭐

</div>
