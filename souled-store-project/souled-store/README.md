# 🛍️ The Souled Store — Complete React Clone

A pixel-perfect, end-to-end clone of **The Souled Store** men's collection built with React.

---

## 📁 Project Structure

```
souled-store/
├── public/
│   └── index.html              # HTML entry with Google Fonts
├── src/
│   ├── App.js                  # Root app with all routes
│   ├── index.js                # React DOM entry point
│   ├── index.css               # Global CSS variables & resets
│   │
│   ├── context/
│   │   └── CartContext.js      # Global cart + wishlist state (useReducer)
│   │
│   ├── data/
│   │   └── products.js         # 16 products, categories, banners, collections
│   │
│   ├── components/
│   │   ├── Navbar/
│   │   │   ├── Navbar.js       # Sticky header, search, cart icon, badge counts
│   │   │   ├── Navbar.css
│   │   │   ├── MobileMenu.js   # Slide-in drawer (Hot Merch, Marvel etc)
│   │   │   └── MobileMenu.css
│   │   │
│   │   ├── Hero/
│   │   │   ├── HeroBanner.js   # 3-panel auto-rotating carousel (exact TSS layout)
│   │   │   └── HeroBanner.css
│   │   │
│   │   ├── Categories/
│   │   │   ├── CollectionsStrip.js  # Horizontally scrollable collection thumbnails
│   │   │   └── CollectionsStrip.css
│   │   │
│   │   ├── Products/
│   │   │   ├── ProductsSection.js   # Category pills + filter bar + product grid
│   │   │   ├── ProductsSection.css
│   │   │   ├── ProductCard.js       # Card with wishlist, sizes, colors, add to bag
│   │   │   └── ProductCard.css
│   │   │
│   │   └── Footer/
│   │       ├── Footer.js       # Full footer with newsletter + app download
│   │       └── Footer.css
│   │
│   └── pages/
│       ├── HomePage.js          # Assembles Hero + Collections + Products
│       ├── ProductDetailPage.js # Full PDP with reviews, size, pincode check
│       ├── ProductDetailPage.css
│       ├── CartPage.js          # My Bag – TSS exact layout with billing sidebar
│       ├── CartPage.css
│       ├── CheckoutAddress.js   # Address form with validation
│       ├── CheckoutPayment.js   # UPI, Card, COD, Net Banking, EMI
│       ├── CheckoutPage.css     # Shared checkout styles + order success screen
│       ├── WishlistPage.js      # Wishlist grid
│       └── WishlistPage.css
│
└── package.json
```

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm start

# 3. Open in browser
http://localhost:3000
```

---

## ✅ Features Implemented

### 🏠 Home Page
- **3-Panel Hero Carousel** — Auto-rotates every 5s, prev/next arrows, dot indicators, matches TSS screenshots exactly
- **Collections Strip** — Horizontally scrollable Hot Merch, Slides 2.0, Culture Code, Marvel, Harry Potter etc
- **Category Pill Filter** — Trending, Oversized T-Shirts, Shirts, Hoodies, Joggers, Polos, Jeans, Jackets, Collectibles
- **Sort Options** — Trending, Newest, Price (Low/High), Rating, Discount
- **Price Range Filter** — Expandable filter panel

### 🛒 Product Cards
- Wishlist heart toggle
- Color swatch selector
- Size picker with "Please select a size" validation
- "Add to Bag" → "✓ Added to Bag" animation
- Discount % and Member Savings display
- Star rating with review count

### 📄 Product Detail Page
- Full-size image with thumbnails
- Size guide, color selection
- Pincode delivery checker
- Reviews tab with rating breakdown
- Trust badges (Free Delivery, 30 Day Exchange etc)
- Related products grid

### 🛍️ Cart Page (My Bag)
- **Exact TSS layout** — MY BAG → ADDRESS → PAYMENT breadcrumb
- Member Savings banner
- Item quantity selector, size dropdown
- Remove / Move to Wishlist actions
- Apply Coupon accordion
- Gift Voucher accordion
- TSS Money / Points accordion
- Billing sidebar: Cart Total, Member Savings, Shipping, Total
- **PLACE ORDER** teal CTA
- TSS Membership upsell (₹199)

### 📦 Checkout Flow
- **Address Page** — Full form with validation, Home/Work/Other type, state dropdown
- **Payment Page** — UPI (GPay, PhonePe, Paytm), Credit/Debit Card, Net Banking (SBI, HDFC, ICICI...), COD, No Cost EMI
- **Order Success Screen** — Confirmation with order ID

### ❤️ Wishlist
- Persists in global state
- Move to Bag functionality

### 📱 Mobile Menu
- Slide-in drawer matching TSS app screenshots
- Log In / Register button
- 10% Cashback banner
- MEN / WOMEN / SNEAKERS tabs
- Collection thumbnails (scrollable)
- Summer '26 collection

### 🦶 Footer
- App download banner (teal)
- Newsletter subscription
- 4-column link grid
- Trust badges strip
- Payment methods row

---

## 🎨 Design Tokens

| Token | Value |
|-------|-------|
| `--tss-black` | `#1a1a1a` |
| `--tss-teal` | `#1a9b8a` (TSS CTA color) |
| `--tss-red` | `#e84c3d` |
| `--tss-yellow` | `#d4f542` |
| Font Display | Barlow Condensed |
| Font Body | Inter |

---

## 🔗 Routes

| Path | Page |
|------|------|
| `/` | Home (Men's) |
| `/product/:id` | Product Detail |
| `/cart` | My Bag |
| `/wishlist` | Wishlist |
| `/checkout/address` | Delivery Address |
| `/checkout/payment` | Payment |
| `/account` | Account (placeholder) |

---

## 📸 Images

All product images are sourced from **Unsplash** (free, high-quality). The real TSS site uses professional fashion photography — replace `img` fields in `src/data/products.js` with your own hosted images for production.

---

*Built as a frontend clone for educational/portfolio purposes. All product names, brand names, and licensed characters belong to their respective owners.*
