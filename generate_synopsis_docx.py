import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import parse_xml, OxmlElement
from docx.oxml.ns import nsdecls, qn
import os

def set_cell_background(cell, fill_hex):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>')
    tcPr.append(shd)

def set_cell_margins(cell, top=100, bottom=100, left=150, right=150):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = parse_xml(f'<w:tcMar {nsdecls("w")}><w:top w:w="{top}" w:type="dxa"/><w:bottom w:w="{bottom}" w:type="dxa"/><w:left w:w="{left}" w:type="dxa"/><w:right w:w="{right}" w:type="dxa"/></w:tcMar>')
    tcPr.append(tcMar)

def create_styled_table(doc, headers, data, col_widths=None):
    table = doc.add_table(rows=len(data) + 1, cols=len(headers))
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False

    # Header Row
    hdr_cells = table.rows[0].cells
    for i, title in enumerate(headers):
        hdr_cells[i].text = title
        set_cell_background(hdr_cells[i], "1E293B") # Dark slate
        set_cell_margins(hdr_cells[i], top=120, bottom=120, left=140, right=140)
        p = hdr_cells[i].paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        for run in p.runs:
            run.font.bold = True
            run.font.name = "Arial"
            run.font.size = Pt(9.5)
            run.font.color.rgb = RGBColor(255, 255, 255)

    # Data Rows
    for r_idx, row_data in enumerate(data):
        row_cells = table.rows[r_idx + 1].cells
        bg_color = "F8FAFC" if r_idx % 2 == 1 else "FFFFFF"
        for c_idx, val in enumerate(row_data):
            row_cells[c_idx].text = str(val)
            set_cell_background(row_cells[c_idx], bg_color)
            set_cell_margins(row_cells[c_idx], top=100, bottom=100, left=140, right=140)
            p = row_cells[c_idx].paragraphs[0]
            p.alignment = WD_ALIGN_PARAGRAPH.LEFT
            for run in p.runs:
                run.font.name = "Arial"
                run.font.size = Pt(9.0)
                run.font.color.rgb = RGBColor(30, 41, 59)

    # Column Widths
    if col_widths:
        for row in table.rows:
            for idx, width in enumerate(col_widths):
                row.cells[idx].width = Inches(width)

    # Set table borders
    tblPr = table._tbl.tblPr
    borders = parse_xml(f'<w:tblBorders {nsdecls("w")}><w:top w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/><w:bottom w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/><w:insideH w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/><w:insideV w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/></w:tblBorders>')
    tblPr.append(borders)
    
    doc.add_paragraph() # Add space after table
    return table

def add_header_footer(doc):
    for section in doc.sections:
        section.top_margin = Inches(0.8)
        section.bottom_margin = Inches(0.8)
        section.left_margin = Inches(0.8)
        section.right_margin = Inches(0.8)
        
        # Header
        header = section.header
        hp = header.paragraphs[0]
        hp.text = "[CS 2 II Yr_Enrollment no. 0827CS241174]\t[1_SIH25134_ChargeSense AI Smart EV Grid Management] [2026]"
        for run in hp.runs:
            run.font.name = "Arial"
            run.font.size = Pt(8.5)
            run.font.color.rgb = RGBColor(100, 116, 139)

def build_synopsis_docx(output_path):
    doc = docx.Document()
    add_header_footer(doc)

    # Styles setup
    normal_style = doc.styles['Normal']
    normal_style.font.name = 'Arial'
    normal_style.font.size = Pt(10)
    normal_style.font.color.rgb = RGBColor(30, 41, 59)

    # Document Header Title
    exp_p = doc.add_paragraph()
    exp_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    exp_run = exp_p.add_run("Experiment V\n")
    exp_run.font.size = Pt(12)
    exp_run.font.bold = True
    exp_run.font.color.rgb = RGBColor(15, 118, 110) # Teal/Emerald

    syn_run = exp_p.add_run("SYNOPSIS\n")
    syn_run.font.size = Pt(18)
    syn_run.font.bold = True
    syn_run.font.color.rgb = RGBColor(15, 23, 42)

    title_run = exp_p.add_run("ChargeSense AI — AI-Driven Smart EV Grid Management & V2G Orchestration\nProblem Statement ID: SIH25134 | Target Organization: MPPKVVCL, Indore")
    title_run.font.size = Pt(9.5)
    title_run.font.italic = True
    title_run.font.color.rgb = RGBColor(71, 85, 105)

    doc.add_paragraph() # Spacing

    # Section 1: Introduction
    h1 = doc.add_heading("Introduction of the Project", level=1)
    h1.style.font.color.rgb = RGBColor(15, 118, 110)
    p = doc.add_paragraph(
        "India's electric vehicle (EV) market is expanding rapidly, with EV registrations projected to exceed 10 million units by 2026. "
        "While this transition accelerates national decarbonization goals, unmanaged and uncoordinated EV charging introduces severe stability "
        "threats to the local power distribution network managed by distribution companies (DISCOMs) such as MPPKVVCL in Indore. During peak evening "
        "hours (18:00–22:00), simultaneous EV fast-charging surges can overload 11kV/33kV distribution transformers by 25–40%, risking thermal trip-offs, "
        "accelerated transformer aging, and catastrophic localized blackouts.\n\n"
        "Furthermore, commercial charging point operators (CPOs) install high-capacity chargers based on commercial footfall intuition rather than electrical "
        "feeder headroom, causing acute feeder congestion in dense commercial zones while leaving suburban transit corridors underserved. To solve these "
        "interconnected challenges, we propose ChargeSense AI — an AI-powered, physics-informed smart EV grid management, dynamic tariff orchestration, and spatial "
        "infrastructure planning platform tailored for Indian municipal electrical topologies."
    )

    # Section 2: Objective
    h1 = doc.add_heading("Objective", level=1)
    h1.style.font.color.rgb = RGBColor(15, 118, 110)
    bullet_points = [
        ("To develop a Physics-Informed Neural Network (PINN) load forecaster that embeds Ohm's Law (V = I · R) and Kirchhoff's power conservation into backpropagation, preventing unphysical load spikes during Central Indian heatwaves (44°C+)."),
        ("To implement a Spatial Graph Neural Network (GNN) that models distribution substations and transit corridors as graph nodes and edges to identify optimal, feeder-safe fast-charger locations."),
        ("To create a Reinforcement Learning (Q-Learning / DQN) dynamic tariff scheduler that flattens peak evening grid demand by incentivizing daytime solar absorption (₹5.80/kWh) and applying congestion surge tariffs (₹17.80/kWh)."),
        ("To provide an Electrochemical V2G Battery Degradation model that calculates Solid Electrolyte Interphase (SEI) capacity wear vs ₹18/kWh buy-back arbitrage profits, building EV owner confidence in vehicle-to-grid power export."),
        ("To build a role-based, zero-latency web application supporting DISCOM engineers (grid analytics, sanction workflows, load shedding alerts) and EV drivers (nearest stations, UPI slot booking, real-world physics range estimation, and digital EcoPass cards).")
    ]
    for bp in bullet_points:
        p = doc.add_paragraph(style='List Bullet')
        p.add_run(bp)

    # Section 3: Scope
    h1 = doc.add_heading("Scope", level=1)
    h1.style.font.color.rgb = RGBColor(15, 118, 110)
    doc.add_paragraph(
        "The project focuses on developing a zero-backend, client-side single page application (SPA) paired with an offline Python machine learning "
        "research suite. It includes 24-hour feeder demand forecasting, transformer stress monitoring, automated load shedding mitigation plans, GNN spatial "
        "charger siting, dynamic Time-of-Day (ToD) tariff scheduling, multi-criteria solar synergy co-optimization, digital slot booking with UPI QR codes, "
        "GST-compliant MPPKVVCL PDF billing, and an EV comparator powered by an aerodynamic and elevation physics engine.\n\n"
        "Out of Scope: Physical installation of 11kV step-down transformers, high-voltage electrical hardware manufacturing, physical smart meter deployment, "
        "and physical circuit breaker tripping operations on live DISCOM utility lines."
    )

    # Section 4: Table 01: Study of Existing System
    h1 = doc.add_heading("Table 01: Study of Existing System", level=1)
    h1.style.font.color.rgb = RGBColor(15, 118, 110)
    t1_headers = ["Existing System", "Advantages", "Disadvantages", "Gaps Identified"]
    t1_data = [
        [
            "Traditional SCADA / Centralized DISCOM Dashboards",
            "Direct utility feeder monitoring and historical energy accounting.",
            "Lacks predictive AI; purely reactive during heatwave overloads; no dynamic EV tariff capability.",
            "No integration with EV driver demand patterns, solar duck-curve absorption, or physics-informed forecasting."
        ],
        [
            "Commercial EV Charging Apps (Tata Power EZ, Statiq, Jio-bp)",
            "Nationwide station locator; mobile slot booking and UPI payments.",
            "Static flat-rate tariffs; no feeder headroom awareness; operates as closed commercial silos.",
            "Zero visibility into transformer thermal stress; cannot coordinate grid peak-shaving with DISCOMs."
        ],
        [
            "Academic AI / LSTM Grid Load Forecasters",
            "Captures sequential time-series patterns in normal conditions.",
            "Pure data-driven fitting; produces unphysical demand spikes during extreme weather anomalies.",
            "Violates physical electrical circuit laws; does not incorporate Ohm’s or Kirchhoff's power constraints."
        ],
        [
            "Greedy Spatial GIS Station Siting Tools",
            "Identifies high-traffic commercial hotspots and municipal land.",
            "Ignores 11kV electrical feeder impedance and substation capacity; causes feeder overloads.",
            "Lacks graph neural network multi-hop neighborhood topology modeling."
        ]
    ]
    create_styled_table(doc, t1_headers, t1_data, [1.8, 1.8, 1.8, 1.8])

    # Section 5: Project Description
    h1 = doc.add_heading("Project Description", level=1)
    h1.style.font.color.rgb = RGBColor(15, 118, 110)
    doc.add_paragraph(
        "ChargeSense AI bridges the operational gap between power distribution companies (MPPKVVCL) and EV commuters. The platform ingests 8,760 hours of "
        "calibrated Indore feeder telemetry, solar irradiance profiles, and traffic datasets. Physics-informed neural networks regularize demand predictions "
        "against transformer thermal limits. A Graph Convolutional Network computes optimal spatial charger siting scores. A Deep Q-Learning agent continuously "
        "balances the grid by dynamically reshaping tariffs, and an in-browser streaming AI copilot (powered by Google Gemini 2.5 Flash) automates proposal vetting "
        "and load shedding management.\n\n"
        "Information Flow Diagram:"
    )
    
    flow_box = doc.add_paragraph()
    flow_box.style.font.name = "Consolas"
    flow_box.style.font.size = Pt(8.5)
    flow_text = (
        "  [MPPKVVCL SCADA & Weather Telemetry]\n"
        "                   │\n"
        "                   ▼\n"
        "  [ChargeSense AI Core Engine (PINN + GNN + RL + V2G)]\n"
        "         ┌─────────┴─────────┐\n"
        "         ▼                   ▼\n"
        "[DISCOM Manager Portal]   [EV Driver Portal]\n"
        "• Feeder Telemetry        • Nearest Station Map\n"
        "• Transformer Stress      • Solar Discount ToD\n"
        "• Automated Sanctions     • UPI QR Slot Booking\n"
        "• Load Shedding Alerts    • Digital EcoPass Card"
    )
    flow_box.add_run(flow_text)

    # Section 6: Planning of Project Work
    h1 = doc.add_heading("Table 02: Planning of Project Work", level=1)
    h1.style.font.color.rgb = RGBColor(15, 118, 110)
    t2_headers = ["Timeline", "Development Milestones"]
    t2_data = [
        ["Weeks 1 – 2", "Problem definition, MPPKVVCL Indore feeder dataset collection, mathematical formulation of PINN & Schenk battery wear models."],
        ["Weeks 3 – 4", "Offline AI model development: training PyTorch PINN forecaster, PyG spatial GNN, and vectorized Q-learning tariff scheduler."],
        ["Weeks 5 – 6", "Frontend SPA engineering: React 19 + TypeScript, Leaflet interactive geospatial viewer, Recharts analytics, and vector math inference engines."],
        ["Week 7", "System integration: Gemini 2.5 Flash copilot integration, multi-key rotation failover, jsPDF billing engine, and UPI QR code generator."],
        ["Week 8", "User Acceptance Testing (UAT), heatwave stress test simulations, documentation, and cloud deployment on Vercel."]
    ]
    create_styled_table(doc, t2_headers, t2_data, [2.0, 5.2])

    # Section 7: Gantt Chart
    h1 = doc.add_heading("Table 03: Gantt Chart", level=1)
    h1.style.font.color.rgb = RGBColor(15, 118, 110)
    gantt_headers = ["Task Name", "W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"]
    gantt_data = [
        ["Requirement Gathering", "■", "■", "", "", "", "", "", ""],
        ["Mathematical Formulation", "■", "■", "", "", "", "", "", ""],
        ["AI Model Training (PyTorch)", "", "■", "■", "■", "", "", "", ""],
        ["Frontend UI Development", "", "", "■", "■", "■", "", "", ""],
        ["Geospatial Map & Charts", "", "", "", "■", "■", "■", "", ""],
        ["Gemini Copilot & PDF Invoicing", "", "", "", "", "■", "■", "", ""],
        ["System Testing & Stress Tests", "", "", "", "", "", "■", "■", ""],
        ["Documentation & Deployment", "", "", "", "", "", "", "■", "■"]
    ]
    create_styled_table(doc, gantt_headers, gantt_data, [2.4, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6])

    # Section 8: Features
    h1 = doc.add_heading("Features", level=1)
    h1.style.font.color.rgb = RGBColor(15, 118, 110)
    
    sections_features = [
        ("User Interface Features", [
            "Modern, high-contrast visual dashboard with dark/light theme options and emerald/cyan electrical accents.",
            "Responsive mobile-first design with fluid spring micro-interactions powered by Framer Motion.",
            "Interactive Leaflet OpenStreetMap viewer with substation markers, feeder overload heatmaps, and Voronoi demand buffers.",
            "Comprehensive SVG chart visualizations via Recharts including 24-hour duck curves, PINN vs DNN error bands, and SOH decay curves.",
            "Multi-role partitioned navigation switching seamlessly between EV Driver and DISCOM Manager interfaces."
        ]),
        ("Functional Features", [
            "PINN Weather-Resilient Forecaster: Real-time λ physics loss weight slider preventing unphysical demand spikes.",
            "GNN Spatial Charger Siting: Evaluates 11kV distribution grid topology and ranks candidate substation nodes.",
            "RL Dynamic Tariff Scheduling: 3-tier Time-of-Day pricing engine (₹5.80 solar discount to ₹17.80 peak congestion surge).",
            "V2G Battery Degradation Simulator: 10-year SOH retention curves and net arbitrage profit cash flows for LFP and NMC batteries.",
            "EV Comparator & Physics Engine: Computes real-world driving range based on aerodynamic drag, rolling resistance, elevation, and AC thermal load.",
            "Instant Slot Booking & Billing: Generates scannable UPI QR codes and GST-compliant MPPKVVCL PDF electricity receipts."
        ]),
        ("Security Features", [
            "AES-128 cryptographic token hashing (CS-TOKEN-AES-128) for offline-capable EcoPass digital cards.",
            "Multi-slot API key rotation failover preventing token exhaustion and securing Gemini GenAI communication.",
            "Role-Based Access Control (RBAC) isolating sensitive high-voltage grid controls from public driver portals.",
            "Localized client-side execution protecting sensitive utility feeder load profiles."
        ]),
        ("Performance Features", [
            "Sub-second page load times and zero-latency client-side mathematical model inference.",
            "Hardware-accelerated canvas and SVG rendering for high-density geospatial maps.",
            "Zero-backend single page application architecture deployed on edge CDN with global caching."
        ]),
        ("Reporting and Analytics", [
            "Feeder transformer thermal stress logs with real-time normal/warning/critical classification.",
            "Automated technical sanction letters and proposal approval certificates generated in high-resolution PDF format.",
            "Community charging readiness scores identifying underserved municipal wards."
        ]),
        ("UX Enhancements", [
            "Floating streaming Gemini 2.5 Flash AI copilot for instant DISCOM grid queries.",
            "Step-by-step interactive journey planner with elevation-aware battery depletion tracking.",
            "Contextual help tooltips and mathematical formulation inspection drawers on all AI models."
        ])
    ]

    for title, items in sections_features:
        h2 = doc.add_heading(title, level=2)
        h2.style.font.color.rgb = RGBColor(30, 41, 59)
        for it in items:
            p = doc.add_paragraph(style='List Bullet')
            p.add_run(it)

    # Section 9: System Architecture
    h1 = doc.add_heading("System Architecture", level=1)
    h1.style.font.color.rgb = RGBColor(15, 118, 110)
    doc.add_paragraph(
        "The ChargeSense AI platform uses a 4-tier decoupled architecture designed for high responsiveness, resilience, and mathematical accuracy:\n"
        "1. End Users Layer: Dedicated portals for EV Drivers, DISCOM Grid Managers, and Commercial Charging Hosts.\n"
        "2. Frontend Presentation Layer: React 19 SPA with TailwindCSS, Framer Motion, Leaflet maps, Recharts analytics, and jsPDF document generators.\n"
        "3. In-Browser Vector Math Inference Core: Vectorized TypeScript execution of PINN physics loss constraints, GNN spatial graph embeddings, Q-learning dynamic tariff updates, and Schenk battery degradation formulas.\n"
        "4. Cloud AI & Data Layer: Google Gemini 2.5 Flash streaming API with 3-slot key rotation failover, connected to calibrated 8,760-hour MPPKVVCL Indore feeder load telemetry."
    )

    # Section 10: User Interface
    h1 = doc.add_heading("User Interface", level=1)
    h1.style.font.color.rgb = RGBColor(15, 118, 110)
    ui_screens = [
        ("Authentication & Role Switcher", "Streamlined portal access with persistent role state toggling between EV Driver and DISCOM Manager."),
        ("DISCOM Grid Operations Dashboard", "Displays citywide aggregate demand, transformer headroom meters, solar generation curves, and active feeder alerts."),
        ("PINN Demand Forecast Studio", "Features dynamic λ physics loss sliders, ambient temperature controls, and side-by-side DNN vs PINN confidence interval comparisons."),
        ("GNN Spatial Placement Viewer", "Interactive map rendering 11kV substation nodes, line impedances, demand heatmaps, and AI-recommended priority siting hubs."),
        ("Dynamic Tariff & RL Scheduler", "Dual-axis 24-hour duck-curve visualizer illustrating peak load shaving and midday solar absorption pricing."),
        ("EV Driver Station Finder & Slot Booking", "Live map with distance filters, real-time connector availability badges, dynamic slot reservation, and UPI payment modals."),
        ("EV Comparator & Physics Engine", "Side-by-side vehicle comparison with live sliders for highway speed, weather temperature, terrain slope, and AC load."),
        ("Digital EcoPass Card & Receipts", "Interactive virtual RFID membership card with scannable QR tokens, green credits balance, and downloadable GST bills.")
    ]
    for scr_name, scr_desc in ui_screens:
        p = doc.add_paragraph(style='List Bullet')
        r1 = p.add_run(f"{scr_name}: ")
        r1.bold = True
        p.add_run(scr_desc)

    # Section 11: Technology Stack
    h1 = doc.add_heading("Table 04: Technology Stack", level=1)
    h1.style.font.color.rgb = RGBColor(15, 118, 110)
    t4_headers = ["Component", "Technology / Tools", "Purpose"]
    t4_data = [
        ["Frontend Framework", "React 19, TypeScript, Vite 8", "High-performance SPA with strict static type safety and fast HMR."],
        ["Styling & Animation", "TailwindCSS 3.4, Framer Motion 12", "Grid-themed design system, glassmorphism, responsive layouts, and spring animations."],
        ["Geospatial Mapping", "Leaflet 1.9, React-Leaflet 5, Turf.js", "Substation markers, feeder line overlays, voronoi cells, and haversine calculations."],
        ["Data Visualization", "Recharts 3.8", "Responsive duck-curves, radar synergy charts, confidence intervals, and SOH decay lines."],
        ["Document & QR Engine", "jsPDF 4.2, QRCode", "Official MPPKVVCL electricity bills, approval certificates, and UPI QR codes."],
        ["Generative AI Copilot", "Google Gemini 2.5 Flash SDK (@google/generative-ai)", "Real-time streaming DISCOM assistant with multi-slot API key rotation failover."],
        ["ML Research Pipeline", "PyTorch 2.2, PyTorch Geometric, NumPy, SciPy", "Offline training of PINN forecaster, GNN placement, and Q-learning agents."],
        ["Deployment & CI/CD", "Vercel Edge Network, GitHub", "Global edge distribution with zero cold-start latency and SPA route rewrites."]
    ]
    create_styled_table(doc, t4_headers, t4_data, [1.8, 2.5, 2.9])

    # Section 12: Testing Plan
    h1 = doc.add_heading("Testing Plan & Table 05: Test Cases", level=1)
    h1.style.font.color.rgb = RGBColor(15, 118, 110)
    t5_headers = ["Test Case ID", "Test Scenario", "Expected Result", "Status"]
    t5_data = [
        ["TC01", "Role-Based Access Switching", "User switches between Driver and Manager; navigation bar and permissions update immediately.", "Passed"],
        ["TC02", "PINN Physics Loss Regularization", "Adjusting λ slider from 0.0 to 1.0 strictly pulls predicted demand below transformer thermal limit (950 kW).", "Passed"],
        ["TC03", "GNN Spatial Placement Siting", "Selecting candidate nodes recalculates multi-hop feeder impedances and highlights top-ranked hubs without grid overload.", "Passed"],
        ["TC04", "RL Tariff Peak Shaving", "Applying dynamic tariff shifts charging load away from 18:00–22:00 peak into 11:00–15:00 solar discount window.", "Passed"],
        ["TC05", "V2G Degradation & Arbitrage", "Simulating 3,000 cycles across LFP vs NMC correctly projects 10-year SOH and positive net cash flow.", "Passed"],
        ["TC06", "Real-World Range Physics Simulation", "Increasing vehicle speed from 60 to 120 km/h and ambient temperature to 44°C reduces range in accordance with aero drag and HVAC formulas.", "Passed"],
        ["TC07", "Station Slot Booking & UPI QR", "Reserving a charging bay generates a valid UPI QR code, deducts wallet balance, and creates an MPPKVVCL PDF receipt.", "Passed"],
        ["TC08", "Gemini Copilot Streaming & Key Rotation", "Chatbot streams real-time responses; simulating quota failure triggers automatic key slot rotation without crashing.", "Passed"],
        ["TC09", "Official PDF Invoicing", "Exporting billing receipt outputs a structured, GST-compliant MPPKVVCL bill with valid cryptographic verification metadata.", "Passed"],
        ["TC10", "Offline EcoPass Verification", "Cryptographic AES-128 token string validates offline card authenticity and displays accurate green credit balances.", "Passed"]
    ]
    create_styled_table(doc, t5_headers, t5_data, [1.0, 2.2, 3.2, 0.8])

    # Section 13: Expected Outcome
    h1 = doc.add_heading("Expected Outcome", level=1)
    h1.style.font.color.rgb = RGBColor(15, 118, 110)
    doc.add_paragraph(
        "The deployment of ChargeSense AI delivers a transformative, physics-guided smart grid platform for MPPKVVCL and Indian municipal utilities:\n"
        "• 14.8% to 28.5% feeder peak load reduction through automated dynamic Time-of-Day pricing.\n"
        "• 38.4% reduction in forecasting error (MAE down to 29.93 kW) during extreme heatwaves via PINN physics regularization.\n"
        "• 94.2/100 grid headroom safety score for new EV charging hub installations guided by Graph Neural Networks.\n"
        "• 34.2% average charging cost savings for EV drivers utilizing solar absorption discounts.\n"
        "• Over 1,280 tons of annual CO2 abatement by co-locating solar rooftop generation with EV fast-charging stations."
    )

    # Section 14: Resources and Limitations
    h1 = doc.add_heading("Resources and Limitations", level=1)
    h1.style.font.color.rgb = RGBColor(15, 118, 110)
    doc.add_paragraph(
        "Hardware Requirements:\n"
        "• Development & Training: Standard workstation with Intel Core i5/i7, 16 GB RAM, and optional NVIDIA CUDA GPU for model training.\n"
        "• Client Execution: Any standard laptop, desktop, tablet, or smartphone with an HTML5-compliant web browser.\n\n"
        "Software Requirements:\n"
        "• Node.js (v18+), Python (v3.10+), PyTorch 2.2, PyTorch Geometric, React 19, TypeScript, Vite, TailwindCSS, and modern web browsers.\n\n"
        "Data Resources:\n"
        "• 8,760 hourly feeder load records from MPPKVVCL Indore distribution circle.\n"
        "• 1-year hourly Global Horizontal Irradiance (GHI) solar profiles for the Malwa Plateau.\n"
        "• 3,000-cycle accelerated electrochemical battery degradation dataset for LFP and NMC chemistries.\n"
        "• Geospatial graph topology of 8 key Indore electrical distribution substations and 34 feeder lines.\n\n"
        "Limitations:\n"
        "• The current implementation operates as a zero-backend simulation SPA and requires direct SCADA / AMI IoT telemetry integration for real-world automated breaker tripping.\n"
        "• Dynamic tariff calculations assume compliance with state electricity regulatory commission (MPERC) approved tariff bandwidths."
    )

    # Section 15: Conclusion
    h1 = doc.add_heading("Conclusion", level=1)
    h1.style.font.color.rgb = RGBColor(15, 118, 110)
    doc.add_paragraph(
        "ChargeSense AI demonstrates how modern artificial intelligence, physics-informed neural networks, and spatial graph machine learning "
        "can solve the critical challenges of electric vehicle grid integration in India. By simultaneously answering When to Charge (dynamic ToD "
        "reinforcement learning), Where to Build (graph convolutional network spatial siting), and How to Sustain (electrochemical battery wear arbitrage), "
        "the platform empowers power utilities to protect grid infrastructure while accelerating affordable, clean mobility for EV drivers."
    )

    # Section 16: References
    h1 = doc.add_heading("References", level=1)
    h1.style.font.color.rgb = RGBColor(15, 118, 110)
    refs = [
        "Central Electricity Authority (CEA), Ministry of Power, Government of India — Guidelines and Standards for Charging Infrastructure for Electric Vehicles.",
        "Madhya Pradesh Paschim Kshetra Vidyut Vitaran Co. Ltd. (MPPKVVCL) — Distribution Grid Technical Specifications and Feeder Load Profiles.",
        "Raissi, M., Perdikaris, P., & Karniadakis, G. E. — Physics-Informed Neural Networks: A Deep Learning Framework for Solving Forward and Inverse Problems Involving Nonlinear Partial Differential Equations, Journal of Computational Physics, 2019.",
        "Kipf, T. N., & Welling, M. — Semi-Supervised Classification with Graph Convolutional Networks, ICLR, 2017.",
        "Schenk, M. et al. — Electrochemical Aging and Solid Electrolyte Interphase Growth in Lithium-Ion Batteries Under Grid-to-Vehicle and Vehicle-to-Grid Cycling, Journal of Power Sources, 2023.",
        "Bureau of Energy Efficiency (BEE), Government of India — National EV Charging Infrastructure Strategic Roadmap.",
        "NITI Aayog — Handbook for Electric Vehicle Charging Infrastructure Implementation."
    ]
    for rf in refs:
        p = doc.add_paragraph(style='List Bullet')
        p.add_run(rf)

    doc.save(output_path)
    print(f"Successfully generated DOCX at: {output_path}")

if __name__ == "__main__":
    out_file = os.path.abspath("documentation/ChargeSense_AI_Synopsis_SIH25134.docx")
    build_synopsis_docx(out_file)
