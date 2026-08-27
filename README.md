# Campus Canteen FlowOS — Peak-Hour Food Management & Pre-Ordering PWA

A campus food flow operating system engineered specifically for Indian college canteens. Built to solve peak-hour dinner congestion (**7:00 PM – 8:00 PM**, **~200 students/hour**) by introducing 10-minute capacity slots (**50 students / 10-minute ceiling**), 80% bulk / 20% fresh batch kitchen orchestration, instant counter QR verification, and real-time stock transparency.

---

## 🌟 Core System Architecture

```mermaid
flowchart TD
    subgraph StudentFlow["Student Experience (Mobile PWA)"]
        A[Student Login @college.edu] --> B[Today's Menu & Dietary Rotation]
        B --> C[Select Dishes with Live Stock Cues]
        C --> D[Choose 10-Min Pickup Slot]
        D --> E{Capacity Available?}
        E -- No --> F[Suggest Next Available Slot]
        E -- Yes --> G[Demo UPI / Card Payment]
        G --> H[Order Placed + Token A1024 + High-Res QR]
        H --> I[Live Progress Timeline]
    end

    subgraph KitchenFlow["Kitchen & Counter Operations"]
        J[Kitchen Staff Dashboard] --> K[Slot Demand Forecast]
        K --> L[Batch Prep Summary 80% Bulk / 20% Fresh]
        L --> M[1-Click Batch Advance to READY]
        M --> N[Fast Counter QR Scanner]
        N --> O[Token Verification & Duplicate Handover Guard]
    end

    subgraph AdminFlow["Admin Portal & Flow Control"]
        P[Canteen Admin] --> Q[Menu & Daily Rotation Config]
        Q --> R[Slot Capacity Orchestrator]
        R --> S[Peak-Hour Flow Analytics & Heatmap]
    end

    StudentFlow <--> KitchenFlow
    KitchenFlow <--> AdminFlow
```

---

## 🚀 Key Innovations & Features

### 1. 10-Minute Peak-Hour Capacity Management
- Breaks down the dinner peak into 10-minute slots (`6:50–7:00`, `7:00–7:10`, `7:10–7:20`, `7:20–7:30`, `7:30–7:40`, `7:40–7:50`, `7:50–8:00`).
- Prevents rush concentration by enforcing a configurable ceiling (default: 50 students / slot).
- Real-time capacity cues: `AVAILABLE` (green), `LIMITED` (amber), `FULL` (red).
- When a slot fills up, the engine automatically recommends the next open slot with 1-click booking.

### 2. Batch Kitchen Preparation (80% Bulk / 20% Fresh Model)
- Canteen cooks do not prepare orders as isolated individual tickets.
- The **Batch Preparation Summary** aggregates upcoming slot demand (e.g. `7:20–7:30 PM: 24 Chicken Rice, 12 Meals, 8 Egg Rice, 15 Fresh Juices`).
- Allows head chefs to cook in bulk cauldrons and advance the entire 10-minute slot to `PREPARING` or `READY` with one click.

### 3. Fast Single Counter QR Scanner
- Designed for counter staff standing at Counter #1.
- Validates token numbers (`A1024`) and QR codes instantly.
- Displays student name, items, and verification status.
- **Duplicate Pickup Prevention**: Scanning an already redeemed order triggers an immediate alert and blocks duplicate food handover.

### 4. Seamless Faculty Demonstration Mode
- Sticky evaluation header bar enables examiners to switch between:
  - 🎓 **Student View** (Rohan Verma - `rohan.verma@college.edu`)
  - 👨‍🍳 **Kitchen Staff View** (Chef Murugan - `chef.murugan@college.edu`)
  - 🏢 **Admin View** (Prof. Sharma - `admin.canteen@college.edu`)
- Includes a **"Simulate Peak Rush"** trigger to test 200 student peak load behavior instantly.

### 5. Authentic Indian Campus Menu & Dietary Rotation
- Real campus pricing in ₹ INR (Chicken Biryani ₹90, South Indian Thali ₹70, Egg Fried Rice ₹65, Paneer Butter Masala ₹80, Masala Dosa ₹45, Mango Juice ₹30, Chai ₹15).
- Configurable weekly food rotation (Monday: Pure Veg, Tuesday/Wednesday: Egg Day, Thursday-Sunday: Non-Veg Specials).

---

## 🛠️ Technology Stack

- **Framework**: Next.js 16 (App Router) with React 19 & TypeScript
- **Styling**: Tailwind CSS with custom Liquid-Glass utilities & responsive layout
- **Icons & Motion**: Lucide React & Framer Motion
- **QR Engine**: Canvas/SVG QR Code generation (`qrcode`) & high-contrast scanner
- **PWA**: Web App Manifest (`manifest.json`) + Service Worker (`sw.js`)
- **Database**: Dual storage architecture (Reactive in-browser state engine + complete Supabase PostgreSQL schema with RLS in `supabase/schema.sql`)

---

## ⚡ Quick Start & Local Run

1. **Clone or navigate to the directory**:
   ```bash
   cd C:\Users\USER\.gemini\antigravity\scratch\campus-canteen
   ```

2. **Install dependencies** (already installed in workspace):
   ```bash
   npm install
   ```

3. **Start the local development server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

---

## 🧪 Step-by-Step Faculty Demonstration Script

1. **Student Pre-Ordering**:
   - In the top bar, ensure **Student View (Rohan Verma)** is selected.
   - Note the dinner status banner (`Dinner 7:00 PM – 8:00 PM | Moderate Demand | ~12 min pickup`).
   - Add **Hyderabadi Chicken Biryani** (₹90) and **Fresh Alphonso Mango Juice** (₹30) to your tray.
   - Open tray, review the 10-minute pickup slots, and select `7:20 – 7:30 PM`.
   - Click **Proceed to Digital Payment** → Select Google Pay UPI → Click **Pay & Confirm (₹120)**.
   - Observe the order confirmation with Token `A1025` and generated QR code.

2. **Kitchen Batch Preparation**:
   - In the top demo bar, switch to **Kitchen / Counter View (Chef Murugan)**.
   - Select the `7:20 – 7:30 PM` slot in the **Batch Preparation Summary**.
   - Notice how individual orders are aggregated into total bulk portions.
   - Click **Mark Slot as READY** to notify students that trays are staged at Counter #1.

3. **Fast Counter QR Scanner**:
   - Switch to the **Fast Counter QR Scanner** tab.
   - Click on the token chip `A1025` or type `A1025` into the search bar.
   - Click **Verify** → Observe instant validation and handover confirmation.
   - Try verifying `A1025` again → Observe the **Duplicate Redemption Blocked** warning.

4. **Canteen Administration & Analytics**:
   - In the top bar, switch to **Admin / Flow View (Prof. Sharma)**.
   - Inspect the **Peak-Hour Dinner Demand vs Capacity Chart** showing the distribution across 10-minute windows against the 50 student capacity limit.
   - Navigate to **Dishes & Pricing** to adjust stock levels or add new dishes.
   - Navigate to **Slot Capacities** to adjust 10-minute slot ceilings.
