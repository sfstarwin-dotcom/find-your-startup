# Find Your Startup — South India Deep-Tech Map

An interactive Esri satellite-map directory of **350 verified pure deep-tech entries** across South India (**237 startups + 113 companies**), spanning metros as well as **Tier-2 & Tier-3 innovation hubs** in Tamil Nadu, Karnataka, Telangana, Kerala, and Andhra Pradesh.

**Live site:** https://find-your-startup.vercel.app

## Coverage (Verified Dec 2026)

| State | Startups | Companies | Total |
| :--- | ---: | ---: | ---: |
| Tamil Nadu | 94 | 29 | **123** |
| Karnataka | 81 | 34 | **115** |
| Telangana | 28 | 32 | **60** |
| Kerala | 19 | 10 | **29** |
| Andhra Pradesh | 15 | 8 | **23** |
| **Total** | **237** | **113** | **350** |

Includes Tier-2 & Tier-3 hubs such as Coimbatore, Pollachi, Thanjavur, Hosur, Madurai, Trichy, Salem, Erode, Ranipet, Vellore, Karur, Tenkasi, Kanyakumari, Mysuru, Belagavi, Hubballi, Mangaluru, Kozhikode, Visakhapatnam, Vijayawada, Tirupati, Sriharikota, and Bhimavaram.

## Key Features
- **Satellite Map (`Leaflet` + Esri Imagery):** Bubbles scaled and colored by funding stage, grouped cleanly by state & city.
- **2-Segment Pure Deep-Tech Toggle:** Filter between `Startups (237)` and `Companies (113)` (publicly listed NSE/BSE, PSUs, ISRO space centres, acquired/corporate subsidiaries, and established embedded/semiconductor/aerospace R&D firms including embedUR Systems, e-con Systems, Jasmin Infotech, MBit Wireless, Mistral Solutions, Tata Elxsi, Sasken, iWave, Mirafra, Ignitarium, Medha Servo Drives, Kernex, Cyient, Efftronics Systems, Pricol, Salzer, Avalon, VVDN).
- **Verified Founding Years (`Est. YYYY`):** 209 publicly verified founding/incorporation years displayed across startup drawers, directory cards, and the Hiring Hub (zero fabricated years).
- **Government Funding & PSU Tracking:** Verified government grant/scheme badges (`StartupTN`, `TANSEED`, `TN Space Tech Fund`, `iDEX`, `IN-SPACe / Antariksh VC`, `NQM`, `MeitY DLI / C2S`, `BIRAC`, `TDB`, `SIDBI`, `NIDHI`, `SISFS`, `KITVEN`, `KSUM`, plus central/state PSUs) with detailed agency cards and a sidebar filter toggle.
- **Direct Apply:** Every entry links directly to its official Careers Page (or official website fallback) plus direct `mailto:` links to verified HR/hiring emails where publicly published (zero guessed emails).
- **Unified Hiring Hub (`/api/live-roles`) & Real-Time Job Digest (`/api/live-digest`):** Live-synced roles directly from 9 official ATS career boards plus personalized real-time live job digest previews inside the Alerts modal and owner-triggered Resend email delivery (`RESEND_API_KEY`) for consented subscribers (highlighting government-funded startups).
- **Deep-Tech Projects & Domain Fundamentals Lab:** Core Math/Physics, Hardware/Systems, Firmware/Software, Tools/Standards & Interview Traps across all **10 deep-tech domains**, paired with **30 hiring-grade project blueprints** (Intermediate, Advanced, Capstone).
- **Auth & Private Persistence:** Salted `scrypt` password hashing, HMAC-signed `HttpOnly` session cookies, and private Vercel Blob storage (`/api/auth`, `/api/visitors`, `/api/subscribe`).

## Architecture
- Static frontend: `index.html`, `app.js`, `styles.css`, `entity_segments.css`, `hiring_hub.css`, `cleanup_ui.css`, `projects_v2.css`, `space_count.js`, `cleanup_ui.js`, `jobs_ui.js`, `projects_ui.js`, `auth_ui.js`
- Verified datasets: `data*.js` (`data_south_wave4.js`, `data_tier23_wave5.js`, `data_established_wave6.js`, `data_vja_thj_wave7.js`, `data_entities.js`, `data_founded_years.js`, `data_govt_funding.js`, `data_fundamentals.js`, `data_hiring_emails.js`, `data_live_roles.js`, `data_projects_v2.js`, `data_projects_v3.js`)
- Vercel Serverless Functions: `api/auth.js`, `api/live-roles.js`, `api/subscribe.js`, `api/visitors.js`

*Crafted by Heisenberg (Starwin).*
