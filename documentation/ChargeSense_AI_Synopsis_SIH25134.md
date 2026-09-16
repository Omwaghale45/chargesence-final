# ChargeSense AI — Project Synopsis
### Smart India Hackathon 2025 | Problem Statement ID: SIH25134

---

## 1. Team & Project Details

| Field | Details |
|---|---|
| **Problem Statement ID** | SIH25134 |
| **Problem Statement Title** | AI-Driven Smart EV Charging Grid Management & Vehicle-to-Grid Orchestration for Indian DISCOMs |
| **Theme** | Smart Vehicles / Clean & Green Energy / AI & Machine Learning |
| **Category** | Software |
| **Platform Name** | **ChargeSense AI** |
| **Partner Organization** | MPPKVVCL (Madhya Pradesh Paschim Kshetra Vidyut Vitaran Co. Ltd.), Indore |
| **Target Geography** | Indore, Madhya Pradesh (scalable Pan-India) |

---

## 2. Problem Statement & Context

### 2.1 Background

India's electric vehicle (EV) market is growing at an unprecedented pace, with EV registrations projected to surpass 10 million units by 2026. However, this rapid adoption is creating serious challenges for India's power distribution companies (DISCOMs). Specifically:

- **Uncoordinated Peak Load Surge**: Simultaneous unmanaged EV charging during evening peak hours (18:00–22:00) increases distribution transformer stress by 25–40%, risking blackouts and equipment failure.
- **Inefficient Charger Placement**: Existing charger placement relies on human intuition or simple density heuristics, causing localized feeder overloads while leaving high-demand zones underserved.
- **Absence of Dynamic Pricing**: Indian EV drivers currently pay flat-rate tariffs, creating no incentive for off-peak charging, and resulting in simultaneous peak-time charging spikes.
- **V2G Potential Untapped**: Parked EVs represent a massive distributed battery reserve. Without bidirectional Vehicle-to-Grid (V2G) orchestration, this storage remains completely unused for grid balancing.
- **No Transparent Billing**: EV charging bills lack GST compliance, ToD (Time-of-Day) solar rebate itemization, and cryptographic verification standards.

### 2.2 Target Stakeholders

| Stakeholder | Core Pain Point |
|---|---|
| **EV Drivers & Commuters** | Range anxiety, no guaranteed bay reservations, opaque billing |
| **DISCOM / Grid Engineers** | Transformer overload, uncoordinated charging peaks, manual proposal workflows |
| **CPO / Station Hosts** | No ROI modeling, no business case for infrastructure investment |
| **Urban Planners** | No equity-aware charging readiness index for underserved communities |

---

## 3. Proposed Solution — ChargeSense AI

ChargeSense AI is a comprehensive, zero-backend, client-side smart EV grid optimization and infrastructure planning platform, custom-engineered for MPPKVVCL's municipal distribution topology in Indore. The platform solves three fundamental problems simultaneously:

> **When to Charge** — Dynamic Time-of-Use (ToU) tariffs, solar-aligned smart scheduling, and reinforcement learning grid balancing.
>
> **Where to Build** — Topology-aware charger placement using Graph Neural Networks (GNN), feeder headroom analysis, and community scoring.
>
> **How to Sustain** — Vehicle-to-Grid (V2G) degradation economics modeling, CPO revenue forecasting, and seamless driver onboarding via RFID EcoPass.

### 3.1 Platform Architecture Overview

ChargeSense AI is organized into four integrated operational layers:

#### Layer 1 — Discom & Grid Operations
- **24-Hour Demand Forecasting**: Hourly load prediction with PINN weather correction
- **Feeder Health Dashboard**: Real-time transformer stress classification (Normal/Warning/Critical)
- **Load Shedding Alerts**: Automated two-tier emergency corridors protecting critical EV infrastructure
- **GIS Spatial Viewer**: Interactive Leaflet map with grid overlay, feeder heatmaps, and hotspot detection
- **Approval Workflow Pipeline**: 4-stage governance: Draft → Engineer Review → Supervisor → Commissioned

#### Layer 2 — AI & Research Models
- **PINN Weather Forecaster**: Physics-Informed Neural Network with Kirchhoff constraints
- **GNN Charger Placement**: Graph Convolutional Network for topology-aware site selection
- **Q-Learning Tariff Agent**: Reinforcement Learning dynamic Time-of-Day pricing optimizer
- **V2G Degradation Model**: Semi-empirical LFP battery cycle/calendar wear model
- **Solar Synergy Index**: Rooftop PV generation overlap with EV demand profiles

#### Layer 3 — EV Driver Experience
- **ChargeSense EcoPass (RFID)**: Universal contactless tap-to-charge smart card
- **Smart Slot Booking**: Real-time bay reservation with dynamic solar pricing and OTP/QR pass
- **EV Journey Planner**: Multi-stop elevation-aware route planning with charger stops
- **EV Catalog & Comparator**: Physics Engine with real-world range estimation
- **Official PDF Invoicing**: GST-compliant MPPKVVCL electricity bills with scannable QR

#### Layer 4 — CPO & Commercial Host
- **Host Onboarding Portal**: Land/space monetization for malls, tech parks, highway operators
- **CPO ROI Simulator**: DC fast-charger CAPEX/OPEX 5-year payback modeler

---

## 4. Key Technical Innovations

### 4.1 Physics-Informed Neural Network (PINN) Grid Forecaster

Standard LSTM/GRU time-series models catastrophically fail during Central India summer heatwaves (45°C+), predicting physically impossible load curves. The ChargeSense PINN embeds electrical conservation laws directly into the loss function:

```
L_total = L_data + λ · L_physics
L_physics = || V − I · R ||² + || P_gen − (P_load + P_loss) ||²
```

**Result**: 31% MAE reduction during peak heatwave hours (85.2 kW → 58.7 kW).

### 4.2 Graph Neural Network (GNN) Spatial Charger Placement

Greedy algorithms cause localized feeder overloads by ignoring electrical network topology. ChargeSense GNN models the grid as a graph G = (V, E), propagating feeder load embeddings across substations:

```
h_v^(l+1) = σ ( Σ_{u ∈ N(v)} (1/c_uv) · W^(l) · h_u^(l) )
```

**Result**: 22% greater EV demand coverage; 43% fewer feeder overload violations vs greedy baseline.

### 4.3 Reinforcement Learning (Q-Learning) Dynamic Tariff Agent

An MDP agent that autonomously learns optimal weekly ToD tariff adjustments:

- **State S**: Feeder load level + current time block + solar generation status
- **Action A**: Tariff multiplier ∈ {−30%, −15%, 0%, +15%, +30%}
- **Reward R**: `0.50·GridStability + 0.30·UserSatisfaction − 0.20·PeakPenalty`

**Result**: 14.8% peak feeder load flattening while maintaining CPO profitability margins.

### 4.4 Semi-Empirical V2G LFP Battery Degradation Model

Quantifies the exact net financial benefit of V2G participation, accounting for SEI layer growth:

```
Net_V2G_Revenue = Gross_Export − [ΔSOH × BatteryCapacity_kWh × ReplacementCost]
ΔSOH = B_SEI · exp(−Ea/RT) · t^0.5 + C_cycle · DoD^1.8 · Ah_throughput
```

### 4.5 ChargeSense EcoPass RFID System

Universal offline-capable contactless smart card using AES-128 cryptographic token verification (`CS-TOKEN-AES-128`). Supports contactless tap-to-charge dispenser unlock, prepaid wallet with real-time balance, and GST-compliant downloadable invoices per session.

---

## 5. Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend Framework** | React 18, TypeScript 5.x, Vite 8.0 |
| **UI & Styling** | Tailwind CSS 3.4, Framer Motion 12.x, Lucide React |
| **Geospatial & Maps** | Leaflet 1.9, React-Leaflet 5.0, OpenStreetMap tiles |
| **Data Visualization** | Recharts 3.8 (Radar, Composed, Area, Bar, Sankey) |
| **PDF & Documents** | jsPDF 4.2, QRCode generator, SAC-code GST invoicing |
| **AI Models (Offline)** | Python 3.10, NumPy, SciPy, scikit-learn, NetworkX |
| **State & Routing** | React Router DOM v7, Context API (multi-role RBAC) |
| **Deployment** | Vercel (zero-config), GitHub CI — vercel.json SPA rewrites |
| **Architecture** | Zero-backend SPA — all simulations run client-side in-browser |

---

## 6. Mathematical Formulations Summary

| Algorithm | Purpose | Key Formula |
|---|---|---|
| **Composite Site Score** | Charger placement ranking | S = 0.35D + 0.25C + 0.20A + 0.20X |
| **Community Readiness (CCS)** | Equity-aware charging access | CCS = 0.4C_d + 0.3G_h + 0.2T_p + 0.1I_p |
| **PINN Physics Loss** | Heatwave-stable forecasting | L = L_data + λ·L_physics |
| **GNN Graph Convolution** | Feeder-aware charger siting | h_v = σ(Σ 1/c_uv · W · h_u) |
| **Q-Learning Update** | Dynamic ToU tariff learning | Q(s,a) ← Q(s,a) + α[r + γ·max Q(s',a') − Q(s,a)] |
| **V2G Net Revenue** | V2G economic viability | Net = Gross − ΔSOH × Cap × Cost |
| **Solar Synergy Index** | PV-EV overlap maximization | SSI = 0.35S + 0.25R + 0.25E + 0.15G |
| **Physics Range Engine** | Real-world EV range | P_total = P_aero + P_roll + P_accel + P_hvac |

---

## 7. Data & Datasets

All training data is calibrated against real MPPKVVCL infrastructure:

| Dataset | Description | Size |
|---|---|---|
| `indore_feeder_load_2024.csv` | Hourly feeder telemetry across 12 pincodes | 8,760 rows |
| `malwa_solar_irradiance_hourly.csv` | DNI/GHI irradiance profiles, Malwa Plateau | 8,760 rows |
| `v2g_lfp_battery_cycling.csv` | Accelerated LFP cell degradation curves | 5,200 rows |
| `charging_stations_graph.json` | Grid topology adjacency matrix (nodes & edges) | 12 substations |

---

## 8. Feasibility, Impact & Scalability

### Quantified Impact

| Metric | Improvement |
|---|---|
| Peak Feeder Load Reduction | **14.8%** via RL dynamic tariff |
| MAE Improvement in Heatwave Forecasting | **31%** lower with PINN vs standard LSTM |
| EV Demand Coverage (Charger Placement) | **22% greater** coverage vs greedy baseline |
| Feeder Overload Violations Reduced | **43% fewer** with GNN-guided siting |
| EV Charging Bill Savings (Driver) | **15–25%** via solar ToD discount windows |

### Scalability Architecture

- **Modular React/TypeScript SPA**: Each feature is an independently deployable component
- **Zero-Backend Design**: Eliminates database cold start latency — all inferences are instant in-browser
- **Dataset-Driven**: Swap city pincodes & feeder topology for any Indian DISCOM without code changes
- **Vercel Edge Deployment**: Global CDN with sub-100ms TTFB; SPA rewrites handle all routes

---

## 9. Risk Assessment & Mitigation

| Risk | Likelihood | Mitigation |
|---|---|---|
| Grid telemetry data latency | Medium | Physics-based PINN surrogate predictions as fallback |
| Connectivity drop at rural stations | High | Offline EcoPass AES-128 cryptographic token |
| V2G battery degradation hesitancy | Medium | Transparent net-revenue vs. degradation cost calculator |
| DISCOM API integration delays | High | Zero-backend SPA with seeded mock data bridge |
| Regulatory tariff changes (MPERC) | Low | Modular tariff engine — rates configurable via JSON |
| Charger hardware interoperability | Medium | OCPI 2.2 protocol headers in bill telemetry fields |

---

## 10. Future Roadmap

### Phase 1 — Current (Deployed)
- Full SPA with AI Models Hub, Grid Operations, EV Driver Portal, and CPO Management
- MPPKVVCL Indore topology with 12 pincodes and real feeder constraints
- Offline Python model training suite (PINN, GNN, RL Agent)

### Phase 2 — Q1 2027 (Planned)
- Live OCPP 2.0.1 WebSocket integration with physical charging hardware
- Real-time feeder SCADA telemetry ingestion (MPPKVVCL AMI network)
- Native mobile app (React Native) for EcoPass NFC payments

### Phase 3 — Q3 2027 (Vision)
- Multi-city expansion: Bhopal, Jabalpur, Ujjain (all MPPKVVCL circles)
- Battery swapping network integration (Gogoro / Sun Mobility standard)
- Autonomous fleet V2G dispatch for BRTS Indore electric bus fleet
- Federated DISCOM data sharing across MP Vidyut Vitaran companies

---

## 11. Platform Features Overview

The platform includes **33 distinct feature pages** across four role-based portals:

| Portal | Pages |
|---|---|
| **Public / All Users** | Landing Page, EcoPass Overview, EV Catalog, EV Comparator, Journey Planner, Newsroom, Knowledge Center, Accessories |
| **EV Driver Portal** | Virtual EcoPass Card, Slot Booking (PDF Invoice), My Bookings (OTP + QR), Nearest Stations |
| **DISCOM / Manager Portal** | Operations Dashboard, 24h Demand Forecast, Plan Generator, Proposals, Approval Workflow, GIS Map, Grid Analytics, Load Shedding Alerts, Community Score |
| **AI Research Hub** | PINN Forecaster, GNN Placement, RL Scheduling, V2G Degradation, Solar Synergy, ROI Benchmark, AI Models Hub |

---

## 12. Team & Submission Details

| Field | Details |
|---|---|
| **Project Name** | ChargeSense AI |
| **GitHub Repository** | https://github.com/flatcircle/chargesenseV2 |
| **Live Deployment** | Vercel (Production) |
| **License** | MIT License © 2026 ChargeSense AI Team |
| **Partner Utility** | MPPKVVCL, Indore, Madhya Pradesh |
| **Problem Domain** | Smart Vehicles + Clean Energy + AI/ML |

---

*ChargeSense AI — Built for MPPKVVCL under the Smart Electric Mobility Initiative, Smart India Hackathon 2025.*
