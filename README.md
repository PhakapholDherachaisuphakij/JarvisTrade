# ⚡ JarvisTrade AI — Premium Stock Analyzer

<div align="center">

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Gemini](https://img.shields.io/badge/Gemini_AI-8E75C2?style=for-the-badge&logo=googlegemini&logoColor=white)](https://deepmind.google/technologies/gemini/)
[![License](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](LICENSE)

**ภาษาไทย (TH)** • **[English (EN)](#english-version)**

</div>

---

## ภาษาไทย (Thai Version)

**JarvisTrade AI** คือเครื่องมือวิเคราะห์และคัดกรองหุ้นแบบอัจฉริยะในคลิกเดียว (1-Click Stock Screener) ออกแบบมาให้ทำงานโดยอัตโนมัติเพื่อตรวจสอบหุ้นที่น่าสนใจตามกลยุทธ์ Price Pullback (การย่อตัวในแนวโน้มขาขึ้นเพื่อหาจังหวะซื้อสะสม) พร้อมวิเคราะห์พื้นฐานรายได้ทางบัญชี และทำการวิเคราะห์จุดแข็ง จุดอ่อน โอกาส และอุปสรรค (SWOT Analysis) ด้วย AI อัจฉริยะ Gemini 3.5 / 3.1 

แอปพลิเคชันนี้ได้รับการพัฒนาขึ้นโดยเน้นการแสดงผลอินเทอร์เฟซผู้ใช้ (User Interface) ที่สวยงามล้ำยุคในสไตล์ **Dark Obsidian Glassmorphism** เพื่อแสดงฝีมือการออกแบบและการเขียนโค้ดสำหรับเก็บใน Portfolio ผลงานวิศวกรรมซอฟต์แวร์ระดับอาชีพ

### 🚀 คุณสมบัติหลัก (Key Features)

*   **วิเคราะห์ในคลิกเดียว (1-Click Analysis):** กรอกหรือเลือกกลุ่มอุตสาหกรรมที่สนใจ จากนั้นกดปุ่มเพียงครั้งเดียว AI จะทำหน้าที่ค้นหา วิเคราะห์ และประเมินให้อัตโนมัติในทันที
*   **ระบบสลับโมเดลอัตโนมัติ (Fallback System):** มีความทนทานต่อการรัน โดยจะเลือกใช้โมเดลล่าสุดของคีย์คุณโดยอัตโนมัติ (เช่น `gemini-3.5-flash`, `gemini-3.1-flash-lite`, หรือ `gemini-2.5-flash`)
*   **การค้นข้อมูลสดผ่านเว็บ (Google Search Grounding):** ดึงแหล่งข้อมูลการเงินจริงและข่าวสารสดล่าสุดจากอินเทอร์เน็ต เพื่อให้ได้ข้อมูลที่แม่นยำและอัปเดตที่สุด
*   **ข้อมูลราคา Real-time & กราฟเทคนิค:** ดึงราคาเรียลไทม์ผ่าน Yahoo Finance API และเปิดแสดงกราฟเทคนิคขั้นสูงของ TradingView ในตัวแอปเพื่อวิเคราะห์ราคาทางเทคนิค
*   **วิเคราะห์ SWOT แบบเจาะลึก:** แจกแจงจุดแข็ง, จุดอ่อน, โอกาส, และความเสี่ยงของหุ้นแต่ละตัวในรูปแบบการ์ด 4 มิติที่อ่านง่าย
*   **การกรองอัตราเติบโตรายได้:** คัดเกณฑ์รายได้ 3 ปีย้อนหลังและรายไตรมาส 4 ไตรมาสล่าสุดเพื่อคัดกรองเฉพาะบริษัทที่เติบโตอย่างมั่นคง

---

## English Version

**JarvisTrade AI** is a professional-grade, single-click stock screening and analysis web application. It automates a multi-step analytical workflow: identifying healthy price pullbacks (20–35% off all-time highs), evaluating long-term & short-term revenue stability, and executing a detailed SWOT analysis using state-of-the-art **Gemini 3.5 / 3.1** models.

Designed with a premium, futuristic **Dark Obsidian Glassmorphism UI**, this project serves as a high-quality portfolio piece demonstrating full-stack engineering, API proxy integration, and advanced prompt automation using LLM agents.

### 🌟 Key Features

*   **1-Click Workflow Automation:** Enter any industry or choose from category presets (Tech, Biotech, Resources, EV, FinTech, Brands) and generate a complete report instantly.
*   **Robust Model Fallback Sequence:** Built-in tolerance to automatically negotiate API capabilities and run on your key's active models (`gemini-3.5-flash` ➜ `gemini-3.1-flash-lite` ➜ `gemini-2.5-flash` ➜ `gemini-flash-latest`).
*   **Google Search Grounding:** Integrates live Google Search retrieval directly into Gemini to parse real-time prices, news, and financials.
*   **Real-time Pricing & Advanced Charts:** Integrated with `yahoo-finance2` for real-time ticker data, alongside live, interactive technical charts powered by the **TradingView Widget**.
*   **Beautiful 4-Quadrant SWOT Panel:** Color-coded layout displaying Strengths, Weaknesses, Opportunities, and Threats with interactive tabs.

---

## 🏗️ Architecture & Workflow

The application operates as a full-stack system:

```mermaid
graph TD
    A[React Client] -->|1. POST /api/analyze with Ticker/Industry| B[Express Server]
    B -->|2. Query Available Models| C[Gemini API]
    C -->|3. Grounding Web Search| D[Google Search Engine]
    D -->|4. Return Live Financial Data| C
    C -->|5. Evaluate & Generate SWOT JSON| B
    B -->|6. Send Structured Analysis| A
    A -->|7. Request Real-time Price| B
    B -->|8. Fetch Live Quote| E[Yahoo Finance API]
    A -->|9. Render Technical Chart| F[TradingView Chart Widget]
```

---

## 🛠️ Technology Stack

*   **Frontend:** React.js (Vite, Javascript ESM, Lucide Icons)
*   **Styling:** Custom Vanilla CSS (Glassmorphism, custom grid systems, micro-animations, glowing backdrops)
*   **Backend:** Node.js, Express, Cors, Dotenv
*   **LLM API:** Google Generative AI Node SDK (`@google/generative-ai`)
*   **Data APIs:** Yahoo Finance (`yahoo-finance2`), TradingView Embedding

---

## 📂 Project Structure

```
JarvisTrade/
├── package.json         # Root configuration and concurrent scripts
├── server/
│   ├── index.js         # Node.js/Express backend (Gemini & Yahoo Finance endpoints)
│   ├── package.json     # Server configuration (ES Module type)
│   └── .env             # Server-side environment variables
└── client/
    ├── package.json     # Vite + React configurations
    ├── index.html       # Web index and custom Google Fonts loading
    └── src/
        ├── main.jsx     # Client startup script
        ├── App.jsx      # Main dashboard and state controller
        ├── index.css    # Premium CSS design tokens & animations
        └── components/
            └── TradingViewChart.jsx  # Interactive advanced chart integration
```

---

## 🚀 Getting Started (Installation)

### Prerequisites
*   Node.js (v18.0.0 or higher recommended)
*   A Gemini API Key (obtainable via [Google AI Studio](https://aistudio.google.com/))

### 1. Clone & Install Dependencies
Run the install script from the root directory to set up dependencies for both the frontend client and backend server:
```bash
npm run install:all
```

### 2. Configure Environment (Optional)
Create a `.env` file in the `server` directory:
```bash
# server/.env
PORT=5000
GEMINI_API_KEY=your_gemini_api_key_here
```
*Note: If no API key is specified in the server environment, users can securely configure their key directly inside the settings panel in the frontend UI.*

### 3. Run Development Servers
Start both the React frontend dev server and Express backend concurrently:
```bash
npm run dev
```

*   **Frontend Client:** Open [http://localhost:5173](http://localhost:5173) in your browser.
*   **Backend Server:** Runs on [http://localhost:5000](http://localhost:5000).

---

## 📜 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

---

<div align="center">
Created with ❤️ as a Software Engineering Portfolio Piece.
</div>
