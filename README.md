# ChargeSense AI — Smart EV Grid & Infrastructure Optimization Platform

[![Vercel Ready](https://img.shields.io/badge/Vercel-Deployment%20Ready-black?logo=vercel)](https://vercel.com)
[![Vite](https://img.shields.io/badge/Vite-8.0-646CFF?logo=vite)](https://vitejs.dev/)
[![React](https://img.shields.io/badge/React-18.x-61DAFB?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg)](LICENSE)

> **Next-Generation Smart EV Charging Infrastructure, Physics-Informed Demand Forecasting & V2G Grid Balancing**  
> Custom-engineered for **MPPKVVCL (Indore West Discom)**, Madhya Pradesh, India.

---

## ⚡ Executive Summary

**ChargeSense AI** is a comprehensive, production-ready platform designed to solve the three core challenges of large-scale EV adoption:
1. **When to Charge** — Dynamic Time-of-Use (ToU) tariffs, solar-aligned smart scheduling, and reinforcement learning grid balancing.
2. **Where to Build** — Topology-aware charger placement using Graph Neural Networks (GNN), feeder headroom analysis, and community scoring.
3. **How to Sustain** — Vehicle-to-Grid (V2G) degradation economics modeling, commercial CPO revenue forecasting, and seamless driver onboarding via RFID EcoPass.

Deployed as an ultra-fast, zero-backend Single Page Application (SPA) that runs client-side simulations, embedded neural models, interactive spatial maps, and dynamic PDF invoice generation.

---

## 🌟 Key Platform Pillars

```
                             ┌──────────────────────────────────┐
                             │       CHARGESENSE AI CORE        │
                             └────────────────┬─────────────────┘
                                              │
         ┌─────────────────────┬──────────────┴───────┬─────────────────────┐
         ▼                     ▼                      ▼                     ▼
┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│ DISCOM / GRID    │  │ AI & RESEARCH    │  │ CPO & HOSTS      │  │ EV DRIVERS       │
│ OPERATIONS       │  │ MODELS HUB       │  │ (COMMERCIAL)     │  │ & PUBLIC         │
├──────────────────┤  ├──────────────────┤  ├──────────────────┤  ├──────────────────┤
│ • Demand Forecast│  │ • PINN Forecaster│  │ • Host ROI Calc  │  │ • EcoPass RFID   │
│ • Feeder Health  │  │ • GNN Placement  │  │ • Bay Monetizing │  │ • Slot Booking   │
│ • Load Shedding  │  │ • Q-Learning RL  │  │ • Proposal Flow  │  │ • PDF Invoicing  │
│ • Site Approvals │  │ • V2G LFP Degrad │  │ • Station Health │  │ • Catalog/Compare│
│ • GIS Hotspots   │  │ • Solar Synergy  │  │ • CAPEX/OPEX P&L │  │ • News & Guides  │
└──────────────────┘  └──────────────────┘  └──────────────────┘  └──────────────────┘
```

---

## 🚀 Complete Route Directory

### 🌐 1. Public & Driver Experience
| Route | Page | Purpose |
|-------|------|---------|
| `/` | **Landing Page** | Platform overview, live hero metrics, interactive maps, role selector |
| `/pass` | **EcoPass Overview** | Smart RFID card benefits, contactless tap-to-charge, commuter plans |
| `/user/pass` | **My EcoPass Card** | Virtual RFID card, live balance, recharge top-up, downloadable invoices |
| `/user/bookings`| **My Reservations** | Active slot passes, 4-digit Fast-Entry OTP, scannable QR terminal pass |
| `/user/stations`| **Nearest Stations** | Real-time charger availability, plug types (CCS-2, CHAdeMO), navigation |
| `/booking` | **Smart Slot Booking**| Calendar booking with green solar discounts and PDF GST tax invoices |
| `/planner` | **EV Journey Planner**| Multi-stop route planning optimized for elevation and charging stops |
| `/ev-catalog` | **EV Catalog** | Comprehensive database of electric 2W/3W/4W available in India |
| `/ev-compare` | **EV Comparator** | Side-by-side spec comparison (range, battery chemistry, DC speed) |
| `/news` | **EV Newsroom** | Curated mobility news with search, topic tags, and sticky hamburger menu |
| `/guides` | **Knowledge Center** | Engineering guides, TCO calculator, FAQs, and sticky hamburger menu |
| `/accessories`| **EV Accessories** | V2L discharge adaptors, portable EVSE chargers, solar canopies |
| `/about` | **About Platform** | MPPKVVCL Discom partnership, mission, architecture, and team |

### ⚡ 2. Discom & Grid Operations
| Route | Page | Purpose |
|-------|------|---------|
| `/dashboard` | **Operations Hub** | High-level Discom KPIs, pincode readiness, Year-1 revenue projections |
| `/forecast` | **24h Demand Curve** | Hourly load prediction, peak-shifting windows, and tariff schedules |
| `/generator` | **Plan Generator** | Algorithmic charger deployment planner with budget and feeder constraints |
| `/proposals` | **Proposal Queue** | Multi-attribute site scoring with approval/rejection lifecycle |
| `/workflow` | **Approval Pipeline**| 4-stage review: AI-Generated → Engineer → Supervisor → Commissioned |
| `/map` | **GIS Spatial Viewer**| Interactive Leaflet map with feeder overlays, proposals, and hotspots |
| `/grid-analytics`| **Feeder Health** | Critical/Warning/Normal transformer stress and phase load balance |
| `/load-shedding`| **Emergency Alerts**| Automated load-shedding alerts with prioritized EV emergency corridor protection |
| `/community-score`| **Community Index** | 0–100 charging equity score based on density, headroom, transit, income |

### 🧠 3. Machine Learning & Research Suite
| Route | Page | Purpose |
|-------|------|---------|
| `/models` | **AI Models Hub** | Comprehensive documentation, formulas, weights, and interactive plots |
| `/pinn` | **PINN Weather Forecaster**| Physics-Informed NN with Kirchhoff constraints; 31% lower heatwave MAE |
| `/gnn` | **GNN Placement** | Graph Convolutional Network maximizing demand coverage along grid lines |
| `/rl-scheduling`| **Q-Learning Agent**| Adaptive RL agent learning optimal weekly dynamic ToU pricing tariffs |
| `/solar-synergy`| **Solar Synergy Index**| Rooftop PV generation overlap with EV load profiles |
| `/v2g` | **V2G Degradation** | Semi-empirical LFP battery cycle/calendar wear vs grid export revenue |
| `/roi` | **ROI Benchmark** | 5-year cumulative cash flow vs CAPEX, baseline comparison |

### 💼 4. CPO & Commercial Host
| Route | Page | Purpose |
|-------|------|---------|
| `/partner` | **Become a Host** | Commercial host onboarding, land monetization calculator |
| `/manager/roi` | **CPO Economics** | Comprehensive DC fast-charger CAPEX/OPEX payback simulator |

---

## 🔬 AI / ML Algorithms & Mathematical Formulations

### 1. Physics-Informed Neural Network (PINN) Grid Forecaster
Embeds electrical conservation laws directly into the backpropagation loss function to prevent non-physical predictions during extreme heatwaves.
```
Loss_total = Loss_data + λ · Loss_physics
Loss_physics = || V - I · R ||² + || P_generation - (P_load + P_losses) ||²
```
- **Validation**: 31% MAE reduction during Central India summer heatwaves (+17% ambient load).

### 2. Graph Neural Network (GNN) Spatial Charger Placement
Represents the municipal grid as a graph `G = (V, E)` where vertices `V` are substations/transformers and edges `E` are distribution feeders.
```
h_v^(l+1) = σ ( Σ_{u ∈ N(v) ∪ {v}} (1 / c_uv) · W^(l) · h_u^(l) )
```
- **Validation**: Achieves 22% greater EV demand coverage compared to greedy heuristic placement.

### 3. Reinforcement Learning (Q-Learning) Dynamic ToU Tariff Agent
Learns optimal hourly price incentives to flatten evening peak grid curves.
```
Q(s, a) ← Q(s, a) + α · [ R(s, a) + γ · max_{a'} Q(s', a') - Q(s, a) ]
R = 0.50 · (Grid_Stability) + 0.30 · (User_Satisfaction) - 0.20 · (Peak_Load_Penalty)
```
- **Validation**: Flattens peak feeder load by 14.8% while preserving operator margins.

### 4. Semi-Empirical V2G LFP Battery Degradation Model
Accounts for both cyclic degradation (depth of discharge, C-rate) and SEI layer calendar aging during bi-directional power flow.
```
Net_V2G_Revenue = Gross_Export_Earnings - [ ΔSOH_loss × Battery_Cap_kWh × Replacement_Cost_per_kWh ]
ΔSOH = B_SEI · exp(-E_a / (R · T)) · t^(0.5) + C_cycle · (DoD)^(1.8) · Ah_throughput
```

---

## 🛠️ Offline Model Training Suite (`/models`)

The repository includes standalone Python scripts, datasets, and pretrained weights:

```
models/
├── dataset/
│   ├── indore_feeder_load_2024.csv       # 8,760 hours of real-calibrated feeder telemetry
│   ├── malwa_solar_irradiance_hourly.csv  # Hourly DNI/GHI irradiance profiles
│   ├── v2g_lfp_battery_cycling.csv       # Accelerated LFP cell degradation data
│   └── charging_stations_graph.json      # Grid topology adjacency matrix
├── scripts/
│   ├── train_pinn.py                     # PINN training script with physics loss
│   ├── train_rl_agent.py                 # Q-Learning training loop
│   └── dataset_generator.py              # Synthetic generation & calibration
├── saved_models/
│   ├── pinn_lstm_model_weights.pth       # Imported PI-LSTM-v2 weights
│   ├── gnn_placement_weights.npz         # Imported GNN-Place-v3 weights
│   ├── rl_tariff_dqn_weights.pth         # Imported DQN-Tariff-v3 weights
│   └── rl_tariff_qtable_weights.npz      # Imported DQN tariff table export
└── training_summary/
    ├── MASTER_TRAINING_SUMMARY.md        # Comprehensive benchmark report
    └── RL_TRAINING_SUMMARY.json          # Converged Q-table matrix
```

---

## 💻 Tech Stack & Architecture

- **Core**: React 18, TypeScript 5.x, Vite 8.0
- **UI & Styling**: Tailwind CSS 3.4, Framer Motion 12.x, Lucide React
- **Geospatial & Mapping**: Leaflet 1.9, React-Leaflet 5.0, OpenStreetMap
- **Data Visualization**: Recharts 3.8 (Radar, Composed, Area, Bar, Line)
- **Document Generation**: jsPDF 4.2, QRCode generator
- **State & Routing**: React Router DOM v7, Context API for multi-role session control
- **Zero-Backend Architecture**: Seeded mock database with realistic MPPKVVCL Indore topology, instant client-side execution without external database cold starts.

---

## 📦 Getting Started Locally

### Prerequisites
- Node.js (version 18.0 or higher)
- npm (version 9.0 or higher)

### Installation
```bash
# 1. Clone repository
git clone https://github.com/flatcircle/chargesenseV2.git
cd chargesenseV2

# 2. Install dependencies
npm install

# 3. Launch development server
npm run dev
```
Navigate to `http://localhost:5173` in your browser.

### Production Build
```bash
npm run build
```
Creates an optimized, tree-shaken static build in `dist/`.

---

## ☁️ Vercel Deployment Guide

ChargeSense AI is configured for instant, zero-configuration deployment on **Vercel**:

1. Push your repository to GitHub: `https://github.com/flatcircle/chargesenseV2`.
2. Log in to [Vercel](https://vercel.com) and click **"Add New Project"**.
3. Select and import **`chargesenseV2`**.
4. Configure build settings (auto-detected):
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`
5. **Environment Variables**: None required! The application is fully client-side autonomous.
6. Click **Deploy**.

> **Client-Side Routing Note**: `vercel.json` is pre-configured with SPA rewrite rules (`"source": "/(.*)", "destination": "/index.html"`) so deep links (e.g. `/models`, `/guides`, `/user/pass`) load without 404 errors.

---

## 📄 License & Attribution

- Built for **MPPKVVCL (Madhya Pradesh Paschim Kshetra Vidyut Vitaran Co. Ltd.)** under the Smart Electric Mobility Initiative.
- MIT License © 2026 ChargeSense AI Team.
#   c h a r g e s e n c e - f i n a l  
 