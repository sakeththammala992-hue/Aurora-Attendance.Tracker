import { useState, useEffect, useRef, useCallback } from "react";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

// ─── DESIGN TOKENS ───────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --navy: #050d1a;
    --navy2: #0a1628;
    --navy3: #0f2040;
    --blue: #1a6fff;
    --blue2: #0d4fd4;
    --cyan: #00d4ff;
    --cyan2: #00a8cc;
    --violet: #7c3aed;
    --pink: #e879f9;
    --green: #10b981;
    --amber: #f59e0b;
    --red: #ef4444;
    --surface: rgba(255,255,255,0.04);
    --surface2: rgba(255,255,255,0.07);
    --border: rgba(255,255,255,0.08);
    --border2: rgba(0,212,255,0.2);
    --text: #e8f0fe;
    --muted: #6b7fa3;
    --font-head: 'Syne', sans-serif;
    --font-body: 'DM Sans', sans-serif;
  }

  body { background: var(--navy); color: var(--text); font-family: var(--font-body); overflow-x: hidden; }

  /* Scrollbar */
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: var(--navy2); }
  ::-webkit-scrollbar-thumb { background: var(--blue); border-radius: 2px; }

  /* Layout */
  .app { display: flex; min-height: 100vh; }
  .sidebar {
    width: 240px; min-height: 100vh; background: var(--navy2);
    border-right: 1px solid var(--border); display: flex; flex-direction: column;
    position: fixed; top: 0; left: 0; z-index: 100;
    transition: transform .3s ease;
  }
  .sidebar.collapsed { transform: translateX(-240px); }
  .main { margin-left: 240px; flex: 1; min-height: 100vh; transition: margin .3s ease; }
  .main.expanded { margin-left: 0; }

  /* Sidebar */
  .logo-wrap { padding: 24px 20px; border-bottom: 1px solid var(--border); }
  .logo { font-family: var(--font-head); font-size: 18px; font-weight: 800; color: var(--cyan); letter-spacing: -0.5px; }
  .logo span { color: var(--blue); }
  .logo-sub { font-size: 10px; color: var(--muted); letter-spacing: 2px; text-transform: uppercase; margin-top: 2px; }

  .nav-section { padding: 16px 12px 8px; font-size: 10px; color: var(--muted); letter-spacing: 2px; text-transform: uppercase; }
  .nav-item {
    display: flex; align-items: center; gap: 10px; padding: 10px 12px;
    border-radius: 8px; cursor: pointer; font-size: 13px; color: var(--muted);
    transition: all .2s; margin: 2px 8px; position: relative;
  }
  .nav-item:hover { background: var(--surface2); color: var(--text); }
  .nav-item.active { background: linear-gradient(135deg, rgba(26,111,255,0.2), rgba(0,212,255,0.1)); color: var(--cyan); border: 1px solid var(--border2); }
  .nav-item.active::before { content: ''; position: absolute; left: 0; top: 50%; transform: translateY(-50%); width: 3px; height: 60%; background: var(--cyan); border-radius: 0 2px 2px 0; }
  .nav-badge { margin-left: auto; background: var(--blue); color: white; font-size: 10px; padding: 1px 6px; border-radius: 10px; }
  .nav-badge.red { background: var(--red); }

  .user-card { margin: auto 12px 16px; padding: 12px; background: var(--surface); border: 1px solid var(--border); border-radius: 10px; }
  .user-avatar { width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg, var(--blue), var(--cyan)); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 13px; color: white; }
  .user-info { flex: 1; min-width: 0; }
  .user-name { font-size: 12px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .user-role { font-size: 10px; color: var(--muted); }
  .role-badge { font-size: 9px; padding: 2px 7px; border-radius: 20px; background: rgba(0,212,255,0.15); color: var(--cyan); border: 1px solid rgba(0,212,255,0.3); }

  /* Topbar */
  .topbar {
    height: 60px; border-bottom: 1px solid var(--border); display: flex;
    align-items: center; padding: 0 24px; gap: 16px; background: rgba(5,13,26,0.8);
    backdrop-filter: blur(12px); position: sticky; top: 0; z-index: 50;
  }
  .topbar-title { font-family: var(--font-head); font-size: 18px; font-weight: 700; flex: 1; }
  .topbar-actions { display: flex; align-items: center; gap: 10px; }
  .icon-btn { width: 36px; height: 36px; border-radius: 8px; background: var(--surface); border: 1px solid var(--border); display: flex; align-items: center; justify-content: center; cursor: pointer; font-size: 16px; transition: all .2s; color: var(--muted); }
  .icon-btn:hover { border-color: var(--border2); color: var(--cyan); }
  .notif-dot { position: absolute; top: 6px; right: 6px; width: 7px; height: 7px; background: var(--red); border-radius: 50%; border: 1.5px solid var(--navy); }

  /* Page */
  .page { padding: 24px; }
  .page-grid { display: grid; gap: 20px; }

  /* Cards */
  .card {
    background: var(--navy2); border: 1px solid var(--border); border-radius: 14px;
    padding: 20px; position: relative; overflow: hidden;
  }
  .card.glow { border-color: var(--border2); }
  .card.glow::before {
    content: ''; position: absolute; top: -60px; right: -60px; width: 140px; height: 140px;
    background: radial-gradient(circle, rgba(0,212,255,0.08), transparent 70%); pointer-events: none;
  }
  .card-label { font-size: 11px; color: var(--muted); letter-spacing: 1px; text-transform: uppercase; margin-bottom: 8px; }
  .card-value { font-family: var(--font-head); font-size: 32px; font-weight: 700; }
  .card-sub { font-size: 12px; color: var(--muted); margin-top: 4px; }
  .card-icon { position: absolute; top: 16px; right: 16px; font-size: 22px; opacity: 0.3; }
  .card-trend { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; margin-top: 8px; padding: 3px 8px; border-radius: 20px; }
  .card-trend.up { background: rgba(16,185,129,0.1); color: var(--green); }
  .card-trend.down { background: rgba(239,68,68,0.1); color: var(--red); }
  .card-trend.warn { background: rgba(245,158,11,0.1); color: var(--amber); }

  /* Stat row */
  .stat-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 16px; }

  /* Progress ring */
  .ring-wrap { display: flex; flex-direction: column; align-items: center; gap: 8px; }
  .ring-label { font-size: 12px; color: var(--muted); text-align: center; }

  /* Section headers */
  .section-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
  .section-title { font-family: var(--font-head); font-size: 15px; font-weight: 600; }
  .section-action { font-size: 12px; color: var(--cyan); cursor: pointer; padding: 4px 12px; border: 1px solid var(--border2); border-radius: 20px; }
  .section-action:hover { background: rgba(0,212,255,0.08); }

  /* Table */
  .data-table { width: 100%; border-collapse: collapse; font-size: 13px; }
  .data-table th { text-align: left; padding: 10px 14px; color: var(--muted); font-weight: 500; border-bottom: 1px solid var(--border); font-size: 11px; letter-spacing: 1px; text-transform: uppercase; }
  .data-table td { padding: 12px 14px; border-bottom: 1px solid rgba(255,255,255,0.03); vertical-align: middle; }
  .data-table tr:last-child td { border-bottom: none; }
  .data-table tr:hover td { background: var(--surface); }

  /* Status pills */
  .pill { display: inline-flex; align-items: center; gap: 4px; padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 500; }
  .pill.present { background: rgba(16,185,129,0.12); color: var(--green); border: 1px solid rgba(16,185,129,0.2); }
  .pill.absent { background: rgba(239,68,68,0.12); color: var(--red); border: 1px solid rgba(239,68,68,0.2); }
  .pill.late { background: rgba(245,158,11,0.12); color: var(--amber); border: 1px solid rgba(245,158,11,0.2); }
  .pill.safe { background: rgba(16,185,129,0.12); color: var(--green); }
  .pill.risk { background: rgba(239,68,68,0.12); color: var(--red); }
  .pill.warn { background: rgba(245,158,11,0.12); color: var(--amber); }
  .pill.blue { background: rgba(26,111,255,0.12); color: #60a5fa; }
  .pill.violet { background: rgba(124,58,237,0.12); color: #a78bfa; }

  /* Progress bar */
  .progress-wrap { background: rgba(255,255,255,0.05); border-radius: 4px; height: 6px; overflow: hidden; }
  .progress-bar { height: 100%; border-radius: 4px; transition: width 1s ease; }
  .progress-bar.green { background: linear-gradient(90deg, var(--green), #34d399); }
  .progress-bar.amber { background: linear-gradient(90deg, var(--amber), #fbbf24); }
  .progress-bar.red { background: linear-gradient(90deg, var(--red), #f87171); }
  .progress-bar.blue { background: linear-gradient(90deg, var(--blue), var(--cyan)); }

  /* Buttons */
  .btn { display: inline-flex; align-items: center; gap: 8px; padding: 9px 18px; border-radius: 8px; font-size: 13px; font-weight: 500; cursor: pointer; transition: all .2s; border: none; font-family: var(--font-body); }
  .btn-primary { background: linear-gradient(135deg, var(--blue), var(--cyan2)); color: white; }
  .btn-primary:hover { opacity: 0.9; transform: translateY(-1px); }
  .btn-outline { background: transparent; color: var(--cyan); border: 1px solid var(--border2); }
  .btn-outline:hover { background: rgba(0,212,255,0.08); }
  .btn-ghost { background: var(--surface); color: var(--text); border: 1px solid var(--border); }
  .btn-ghost:hover { border-color: var(--border2); }
  .btn-danger { background: rgba(239,68,68,0.15); color: var(--red); border: 1px solid rgba(239,68,68,0.3); }
  .btn-success { background: rgba(16,185,129,0.15); color: var(--green); border: 1px solid rgba(16,185,129,0.3); }
  .btn-sm { padding: 5px 12px; font-size: 12px; }

  /* Inputs */
  .input-wrap { display: flex; flex-direction: column; gap: 6px; }
  .input-label { font-size: 12px; color: var(--muted); }
  .input {
    background: var(--surface); border: 1px solid var(--border); border-radius: 8px;
    padding: 10px 14px; color: var(--text); font-size: 13px; font-family: var(--font-body);
    outline: none; transition: border .2s; width: 100%;
  }
  .input:focus { border-color: var(--border2); }
  .input::placeholder { color: var(--muted); }
  select.input option { background: var(--navy2); }

  /* Face verify */
  .camera-wrap { position: relative; background: var(--navy3); border-radius: 16px; overflow: hidden; aspect-ratio: 4/3; display: flex; align-items: center; justify-content: center; border: 1px solid var(--border2); }
  .camera-overlay { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }
  .scan-box { width: 200px; height: 200px; border: 2px solid var(--cyan); border-radius: 16px; position: relative; }
  .scan-line { position: absolute; top: 0; left: 0; right: 0; height: 2px; background: linear-gradient(90deg, transparent, var(--cyan), transparent); animation: scan 2s linear infinite; }
  @keyframes scan { 0% { top: 0; } 100% { top: calc(100% - 2px); } }
  .corner { position: absolute; width: 20px; height: 20px; border-color: var(--cyan); border-style: solid; }
  .corner.tl { top: -2px; left: -2px; border-width: 3px 0 0 3px; border-radius: 4px 0 0 0; }
  .corner.tr { top: -2px; right: -2px; border-width: 3px 3px 0 0; border-radius: 0 4px 0 0; }
  .corner.bl { bottom: -2px; left: -2px; border-width: 0 0 3px 3px; border-radius: 0 0 0 4px; }
  .corner.br { bottom: -2px; right: -2px; border-width: 0 3px 3px 0; border-radius: 0 0 4px 0; }
  .face-ring { width: 180px; height: 180px; border-radius: 50%; border: 3px solid var(--cyan); animation: pulse-ring 2s ease infinite; }
  @keyframes pulse-ring { 0%,100% { box-shadow: 0 0 0 0 rgba(0,212,255,0.4); } 50% { box-shadow: 0 0 0 20px rgba(0,212,255,0); } }
  .confidence-bar { height: 8px; background: rgba(255,255,255,0.05); border-radius: 4px; overflow: hidden; }
  .confidence-fill { height: 100%; border-radius: 4px; background: linear-gradient(90deg, var(--blue), var(--cyan)); transition: width 0.5s ease; }
  .verify-result { text-align: center; padding: 20px; border-radius: 12px; }
  .verify-result.success { background: rgba(16,185,129,0.1); border: 1px solid rgba(16,185,129,0.3); }
  .verify-result.fail { background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.3); }

  /* QR */
  .qr-display { background: white; padding: 20px; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center; }

  /* Notifications */
  .notif-item { display: flex; gap: 12px; padding: 12px 0; border-bottom: 1px solid var(--border); }
  .notif-dot-wrap { width: 8px; height: 8px; border-radius: 50%; margin-top: 5px; flex-shrink: 0; }
  .notif-item:last-child { border-bottom: none; }

  /* Toast */
  .toast-container { position: fixed; top: 20px; right: 20px; z-index: 999; display: flex; flex-direction: column; gap: 8px; }
  .toast { padding: 12px 18px; border-radius: 10px; font-size: 13px; display: flex; align-items: center; gap: 10px; animation: slideIn .3s ease; box-shadow: 0 8px 32px rgba(0,0,0,0.4); min-width: 260px; }
  @keyframes slideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
  .toast.success { background: rgba(16,185,129,0.15); border: 1px solid rgba(16,185,129,0.3); color: var(--green); }
  .toast.error { background: rgba(239,68,68,0.15); border: 1px solid rgba(239,68,68,0.3); color: var(--red); }
  .toast.info { background: rgba(26,111,255,0.15); border: 1px solid rgba(26,111,255,0.3); color: #60a5fa; }
  .toast.warn { background: rgba(245,158,11,0.15); border: 1px solid rgba(245,158,11,0.3); color: var(--amber); }

  /* Badge / gamification */
  .badge-card { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 16px 12px; background: var(--surface); border: 1px solid var(--border); border-radius: 12px; text-align: center; }
  .badge-icon { font-size: 32px; }
  .badge-name { font-size: 11px; font-weight: 600; color: var(--text); }
  .badge-desc { font-size: 10px; color: var(--muted); }
  .badge-card.earned { border-color: rgba(245,158,11,0.3); background: rgba(245,158,11,0.05); }
  .badge-card.locked { opacity: 0.4; }

  /* Streak */
  .streak-num { font-family: var(--font-head); font-size: 48px; font-weight: 800; background: linear-gradient(135deg, var(--amber), var(--pink)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }

  /* Leaderboard */
  .lb-row { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--border); }
  .lb-rank { font-family: var(--font-head); font-size: 18px; font-weight: 700; width: 28px; text-align: center; color: var(--muted); }
  .lb-rank.gold { color: #fbbf24; }
  .lb-rank.silver { color: #94a3b8; }
  .lb-rank.bronze { color: #cd7c3f; }
  .lb-avatar { width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 13px; color: white; }
  .lb-bar { flex: 1; height: 6px; background: rgba(255,255,255,0.05); border-radius: 3px; overflow: hidden; }

  /* AI Insight */
  .insight-card { padding: 14px 16px; border-radius: 10px; display: flex; gap: 12px; align-items: flex-start; margin-bottom: 10px; }
  .insight-card.danger { background: rgba(239,68,68,0.08); border: 1px solid rgba(239,68,68,0.2); }
  .insight-card.warn { background: rgba(245,158,11,0.08); border: 1px solid rgba(245,158,11,0.2); }
  .insight-card.good { background: rgba(16,185,129,0.08); border: 1px solid rgba(16,185,129,0.2); }
  .insight-card.info { background: rgba(26,111,255,0.08); border: 1px solid rgba(26,111,255,0.2); }
  .insight-icon { font-size: 18px; }
  .insight-text { font-size: 13px; line-height: 1.5; }
  .insight-text strong { font-weight: 600; }

  /* Chatbot */
  .chatbot-btn { position: fixed; bottom: 24px; right: 24px; width: 52px; height: 52px; border-radius: 50%; background: linear-gradient(135deg, var(--blue), var(--cyan2)); display: flex; align-items: center; justify-content: center; cursor: pointer; font-size: 22px; box-shadow: 0 8px 24px rgba(26,111,255,0.4); z-index: 200; transition: transform .2s; border: none; }
  .chatbot-btn:hover { transform: scale(1.1); }
  .chatbot-window { position: fixed; bottom: 90px; right: 24px; width: 320px; height: 420px; background: var(--navy2); border: 1px solid var(--border2); border-radius: 16px; display: flex; flex-direction: column; z-index: 200; box-shadow: 0 20px 60px rgba(0,0,0,0.6); overflow: hidden; }
  .chat-header { padding: 14px 16px; border-bottom: 1px solid var(--border); display: flex; align-items: center; gap: 10px; }
  .chat-avatar { width: 28px; height: 28px; border-radius: 50%; background: linear-gradient(135deg, var(--blue), var(--cyan)); display: flex; align-items: center; justify-content: center; font-size: 14px; }
  .chat-body { flex: 1; padding: 14px; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; }
  .chat-msg { max-width: 85%; padding: 9px 12px; border-radius: 10px; font-size: 12px; line-height: 1.5; }
  .chat-msg.bot { background: var(--surface2); align-self: flex-start; border-radius: 4px 10px 10px 10px; }
  .chat-msg.user { background: linear-gradient(135deg, var(--blue2), var(--blue)); align-self: flex-end; border-radius: 10px 4px 10px 10px; }
  .chat-input-row { padding: 12px; border-top: 1px solid var(--border); display: flex; gap: 8px; }
  .chat-input { flex: 1; background: var(--surface); border: 1px solid var(--border); border-radius: 8px; padding: 8px 12px; color: var(--text); font-size: 12px; font-family: var(--font-body); outline: none; }
  .chat-input:focus { border-color: var(--border2); }
  .chat-send { width: 32px; height: 32px; border-radius: 8px; background: var(--blue); border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 14px; color: white; }

  /* Auth */
  .auth-page { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: var(--navy); position: relative; overflow: hidden; }
  .auth-bg { position: absolute; inset: 0; background: radial-gradient(ellipse at 20% 50%, rgba(26,111,255,0.08) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(0,212,255,0.06) 0%, transparent 50%); }
  .auth-card { background: var(--navy2); border: 1px solid var(--border); border-radius: 20px; padding: 40px; width: 100%; max-width: 420px; position: relative; z-index: 1; }
  .auth-logo { font-family: var(--font-head); font-size: 24px; font-weight: 800; color: var(--cyan); text-align: center; margin-bottom: 8px; }
  .auth-sub { font-size: 13px; color: var(--muted); text-align: center; margin-bottom: 28px; }
  .role-tabs { display: flex; gap: 8px; margin-bottom: 24px; background: var(--surface); padding: 4px; border-radius: 10px; }
  .role-tab { flex: 1; padding: 8px; text-align: center; font-size: 12px; font-weight: 500; border-radius: 7px; cursor: pointer; transition: all .2s; color: var(--muted); }
  .role-tab.active { background: var(--blue); color: white; }
  .form-group { display: flex; flex-direction: column; gap: 4px; margin-bottom: 16px; }

  /* Tabs inside page */
  .page-tabs { display: flex; gap: 4px; background: var(--surface); padding: 4px; border-radius: 10px; margin-bottom: 20px; width: fit-content; }
  .page-tab { padding: 7px 16px; font-size: 12px; font-weight: 500; border-radius: 7px; cursor: pointer; transition: all .2s; color: var(--muted); }
  .page-tab.active { background: var(--blue); color: white; }

  /* Divider */
  .divider { height: 1px; background: var(--border); margin: 20px 0; }

  /* Flex helpers */
  .flex { display: flex; }
  .flex-col { display: flex; flex-direction: column; }
  .items-center { align-items: center; }
  .justify-between { justify-content: space-between; }
  .gap-8 { gap: 8px; }
  .gap-12 { gap: 12px; }
  .gap-16 { gap: 16px; }
  .gap-20 { gap: 20px; }
  .mb-4 { margin-bottom: 4px; }
  .mb-8 { margin-bottom: 8px; }
  .mb-12 { margin-bottom: 12px; }
  .mb-16 { margin-bottom: 16px; }
  .mb-20 { margin-bottom: 20px; }
  .mt-auto { margin-top: auto; }
  .text-sm { font-size: 12px; }
  .text-muted { color: var(--muted); }
  .text-cyan { color: var(--cyan); }
  .text-green { color: var(--green); }
  .text-red { color: var(--red); }
  .text-amber { color: var(--amber); }
  .font-head { font-family: var(--font-head); }
  .font-bold { font-weight: 700; }
  .w-full { width: 100%; }
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
  .grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
  @media (max-width: 768px) {
    .sidebar { transform: translateX(-240px); }
    .sidebar.mobile-open { transform: translateX(0); }
    .main { margin-left: 0; }
    .grid-2, .grid-3, .grid-4 { grid-template-columns: 1fr; }
    .stat-grid { grid-template-columns: repeat(2, 1fr); }
  }

  /* Animations */
  @keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
  .fade-up { animation: fadeUp .4s ease forwards; }
  .fade-up-2 { animation: fadeUp .4s .1s ease both; }
  .fade-up-3 { animation: fadeUp .4s .2s ease both; }
  .fade-up-4 { animation: fadeUp .4s .3s ease both; }
  @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
  .skeleton { background: linear-gradient(90deg, var(--surface) 25%, var(--surface2) 50%, var(--surface) 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius: 6px; }
`;

// ─── DATA ─────────────────────────────────────────────────────────────────────
const SUBJECTS = [
  { name: "Mathematics for Computer Science", code: "MA110", present: 33, total: 46, faculty: "Mr. Shivam Pandey" },
  { name: "Engineering Chemistry", code: "CH101", present: 38, total: 48, faculty: "Kaligotla Lavanya" },
  { name: "Fundamentals Of Web Development", code: "CS105", present: 42, total: 50, faculty: "Joel Prashant" },
  { name: "Problem Solving With Python Programming - I", code: "CS106", present: 29, total: 44, faculty: "Sai Rahul" },
  { name: "Calculus and Differential Equations", code: "MA111", present: 35, total: 46, faculty: "Mr. Shivam Pandey" },
  { name: "Design Drafting", code: "ME101", present: 40, total: 48, faculty: "Helal Ahmed Farhan" },
  { name: "Frontend Development Fundamentals", code: "CS107", present: 44, total: 50, faculty: "Rakesh" },
  { name: "Problem Solving with Python Programming - II", code: "CS108", present: 31, total: 44, faculty: "Jack Prashant" },
];

const WEEKLY_DATA = [
  { day: "Mon", present: 5, absent: 1 },
  { day: "Tue", present: 6, absent: 0 },
  { day: "Wed", present: 4, absent: 2 },
  { day: "Thu", present: 6, absent: 0 },
  { day: "Fri", present: 5, absent: 1 },
];

const MONTHLY_TREND = [
  { month: "Jul", pct: 88 }, { month: "Aug", pct: 82 }, { month: "Sep", pct: 76 },
  { month: "Oct", pct: 79 }, { month: "Nov", pct: 71 }, { month: "Dec", pct: 68 },
];

const DEPT_DATA = [
  { dept: "CSE", pct: 78, students: 240 },
  { dept: "ECE", pct: 82, students: 180 },
  { dept: "MECH", pct: 74, students: 210 },
  { dept: "CIVIL", pct: 80, students: 150 },
  { dept: "IT", pct: 77, students: 200 },
];

const STUDENTS = [
  { id: "AU21CS001", name: "Arjun Reddy", dept: "CSE", sem: 5, pct: 72, status: "warn" },
  { id: "AU21CS002", name: "Priya Sharma", dept: "CSE", sem: 5, pct: 88, status: "safe" },
  { id: "AU21CS003", name: "Rahul Kumar", dept: "CSE", sem: 5, pct: 61, status: "risk" },
  { id: "AU21CS004", name: "Sneha Patel", dept: "CSE", sem: 5, pct: 92, status: "safe" },
  { id: "AU21CS005", name: "Vikram Singh", dept: "CSE", sem: 5, pct: 68, status: "warn" },
  { id: "AU21EC001", name: "Kavya Nair", dept: "ECE", sem: 5, pct: 85, status: "safe" },
];

const ATTENDANCE_LOG = [
  { date: "2024-12-09", subject: "Mathematics for CS (MA110)", status: "present", time: "9:00 AM", type: "Face", faculty: "Mr. Shivam Pandey" },
  { date: "2024-12-09", subject: "Fundamentals Of Web Dev (CS105)", status: "present", time: "11:00 AM", type: "QR", faculty: "Joel Prashant" },
  { date: "2024-12-09", subject: "Python Programming - I (CS106)", status: "absent", time: "2:00 PM", type: "—", faculty: "Sai Rahul" },
  { date: "2024-12-09", subject: "Frontend Dev Fundamentals (CS107)", status: "present", time: "4:00 PM", type: "Manual", faculty: "Rakesh" },
  { date: "2024-12-08", subject: "Engineering Chemistry (CH101)", status: "present", time: "10:00 AM", type: "Manual", faculty: "Kaligotla Lavanya" },
  { date: "2024-12-08", subject: "Python Programming - II (CS108)", status: "late", time: "12:15 PM", type: "Manual", faculty: "Jack Prashant" },
  { date: "2024-12-08", subject: "Design Drafting (ME101)", status: "present", time: "2:00 PM", type: "QR", faculty: "Helal Ahmed Farhan" },
  { date: "2024-12-07", subject: "Calculus & Diff. Equations (MA111)", status: "present", time: "9:00 AM", type: "Face", faculty: "Mr. Shivam Pandey" },
  { date: "2024-12-07", subject: "Fundamentals Of Web Dev (CS105)", status: "present", time: "11:00 AM", type: "QR", faculty: "Joel Prashant" },
  { date: "2024-12-06", subject: "Engineering Chemistry (CH101)", status: "absent", time: "10:00 AM", type: "—", faculty: "Kaligotla Lavanya" },
  { date: "2024-12-06", subject: "Design Drafting (ME101)", status: "present", time: "1:00 PM", type: "Manual", faculty: "Helal Ahmed Farhan" },
  { date: "2024-12-05", subject: "Python Programming - I (CS106)", status: "present", time: "9:00 AM", type: "Face", faculty: "Sai Rahul" },
];

const LEAVE_REQUESTS = [
  { id: 1, student: "Arjun Reddy", id_no: "AU21CS001", from: "Dec 12", to: "Dec 13", reason: "Medical appointment", status: "pending", dept: "CSE" },
  { id: 2, student: "Rahul Kumar", id_no: "AU21CS003", from: "Dec 15", to: "Dec 15", reason: "Family function", status: "pending", dept: "CSE" },
  { id: 3, student: "Priya Sharma", id_no: "AU21CS002", from: "Dec 10", to: "Dec 10", reason: "Medical certificate attached", status: "approved", dept: "CSE" },
];

const NOTIFICATIONS = [
  { id: 1, type: "danger", icon: "⚠️", title: "Low Attendance Warning", msg: "Python - I (CS106 · Sai Rahul) is at 66% — below 75%. Attend next 6 classes to recover.", time: "2h ago", read: false },
  { id: 2, type: "danger", icon: "⚠️", title: "Low Attendance Warning", msg: "Python - II (CS108 · Jack Prashant) is at 70% — approaching danger zone.", time: "3h ago", read: false },
  { id: 3, type: "info", icon: "📅", title: "Class Reminder", msg: "Mathematics for CS (MA110) at 9:00 AM tomorrow — Mr. Shivam Pandey — Block A, Room 101.", time: "5h ago", read: false },
  { id: 4, type: "success", icon: "✅", title: "Attendance Marked", msg: "Frontend Dev (CS107) attendance verified via Face Recognition — Rakesh.", time: "1d ago", read: true },
  { id: 5, type: "info", icon: "📝", title: "New Class Added", msg: "Design Drafting (ME101) with Helal Ahmed Farhan has been added to your timetable.", time: "2d ago", read: true },
  { id: 6, type: "warn", icon: "🎓", title: "Exam Eligibility Alert", msg: "Maintain 75% in all 8 subjects to be eligible for December finals.", time: "3d ago", read: true },
];

const BADGES = [
  { icon: "🏆", name: "Perfect Week", desc: "All classes attended in a week", earned: true },
  { icon: "🔥", name: "30 Day Streak", desc: "30 consecutive days attended", earned: false },
  { icon: "💎", name: "Top Performer", desc: "Above 90% attendance", earned: false },
  { icon: "🌟", name: "Recovery Hero", desc: "Improved 15% in a month", earned: true },
  { icon: "📚", name: "Scholar", desc: "Perfect attendance this semester", earned: false },
  { icon: "⚡", name: "Early Bird", desc: "First 10 to mark attendance 20 days", earned: true },
];

const LEADERBOARD = [
  { rank: 1, name: "Sneha Patel", id: "AU21CS004", pct: 97, avatar: "#7c3aed" },
  { rank: 2, name: "Kavya Nair", id: "AU21EC001", pct: 95, avatar: "#0d9488" },
  { rank: 3, name: "Priya Sharma", id: "AU21CS002", pct: 92, avatar: "#0d4fd4" },
  { rank: 4, name: "Vikram Singh", id: "AU21CS005", pct: 88, avatar: "#b45309" },
  { rank: 5, name: "Arjun Reddy", id: "AU21CS001", pct: 82, avatar: "#9d174d" },
];

const FACULTY_CLASSES = [
  { subject: "Mathematics for Computer Science", code: "MA110", section: "A", time: "9:00 AM", room: "A-101", students: 60, faculty: "Mr. Shivam Pandey" },
  { subject: "Engineering Chemistry", code: "CH101", section: "A", time: "10:00 AM", room: "B-201", students: 58, faculty: "Kaligotla Lavanya" },
  { subject: "Fundamentals Of Web Development", code: "CS105", section: "A", time: "11:00 AM", room: "C-201", students: 60, faculty: "Joel Prashant" },
  { subject: "Problem Solving With Python - I", code: "CS106", section: "B", time: "12:00 PM", room: "C-302", students: 55, faculty: "Sai Rahul" },
  { subject: "Calculus and Differential Equations", code: "MA111", section: "A", time: "2:00 PM", room: "A-102", students: 60, faculty: "Mr. Shivam Pandey" },
  { subject: "Design Drafting", code: "ME101", section: "A", time: "3:00 PM", room: "D-101", students: 58, faculty: "Helal Ahmed Farhan" },
  { subject: "Frontend Development Fundamentals", code: "CS107", section: "A", time: "4:00 PM", room: "C-203", students: 60, faculty: "Rakesh" },
  { subject: "Problem Solving with Python - II", code: "CS108", section: "B", time: "5:00 PM", room: "C-303", students: 55, faculty: "Jack Prashant" },
];

const CHATBOT_RESPONSES = {
  "how many classes can i miss": "Based on your current attendance, you can miss at most **2 more classes** overall before dropping below 75%. Python Programming (CS106) is the most critical — don't miss any more! 📊",
  "which subject is low": "Your lowest subject is **Python Programming - I (CS106)** at 66% — taught by Sai Rahul. You need to attend the next **6 consecutive classes** to reach 75%. 🎯",
  "show my attendance trend": "Your attendance has dipped from 88% in July to around 74% currently. The biggest drop was in November. Engineering Chemistry (CH101) with Kaligotla Lavanya is steady at 79%. 📈",
  "am i eligible for exams": "You are **borderline eligible**. Engineering Chemistry (79%) and Web Development (84%) are safe. Mathematics (72%) needs attention and Python Programming (66%) is critical. Talk to Sai Rahul ASAP. ⚠️",
  "default": "I can help with your attendance! Try: 'How many classes can I miss?', 'Which subject is low?', or 'Am I eligible for exams?' 🤖",
};

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const pct = (p, t) => Math.round((p / t) * 100);
const pctColor = (p) => p >= 75 ? "var(--green)" : p >= 65 ? "var(--amber)" : "var(--red)";
const pctClass = (p) => p >= 75 ? "green" : p >= 65 ? "amber" : "red";
const pctPill = (p) => p >= 75 ? "safe" : p >= 65 ? "warn" : "risk";
const pctLabel = (p) => p >= 75 ? "Safe" : p >= 65 ? "Warning" : "At Risk";

const classesNeeded = (present, total) => {
  if (pct(present, total) >= 75) return 0;
  let n = 0;
  while (pct(present + n, total + n) < 75) n++;
  return n;
};

// SVG Ring
const Ring = ({ value, max = 100, size = 80, stroke = 7, color }) => {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const dash = (value / max) * circ;
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={stroke} />
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color || "var(--cyan)"} strokeWidth={stroke}
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" style={{ transition: "stroke-dasharray 1s ease" }} />
      <text x={size/2} y={size/2} textAnchor="middle" dominantBaseline="central"
        style={{ fill: "var(--text)", fontSize: 15, fontWeight: 700, fontFamily: "'Syne',sans-serif", transform: "rotate(90deg)", transformOrigin: "center" }}>
        {value}%
      </text>
    </svg>
  );
};

// Toast system
let _addToast = null;
const Toast = () => {
  const [toasts, setToasts] = useState([]);
  _addToast = useCallback((msg, type = "info") => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500);
  }, []);
  const icons = { success: "✅", error: "❌", info: "ℹ️", warn: "⚠️" };
  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast ${t.type}`}>
          <span>{icons[t.type]}</span>{t.msg}
        </div>
      ))}
    </div>
  );
};
const showToast = (msg, type) => _addToast?.(msg, type);

// ─── FACE VERIFY PAGE ─────────────────────────────────────────────────────────
const FaceVerifyPage = () => {
  const [stage, setStage] = useState("idle"); // idle | requesting | scanning | verifying | success | fail | duplicate
  const [confidence, setConfidence] = useState(0);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [camError, setCamError] = useState("");
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const animRef = useRef(null);

  // Cleanup camera on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
      if (animRef.current) clearInterval(animRef.current);
    };
  }, []);

  const startCamera = async () => {
    setCamError("");
    setStage("requesting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current.play();
          setStage("scanning");
          setTimeout(() => simulateDetection(), 2800);
        };
      }
    } catch (err) {
      // Camera not available — run full simulation with UI
      setStage("scanning");
      setTimeout(() => simulateDetection(), 2800);
    }
  };

  const simulateDetection = () => {
    setStage("verifying");
    let c = 0;
    animRef.current = setInterval(() => {
      c += Math.random() * 7 + 3;
      if (c >= 100) {
        clearInterval(animRef.current);
        animRef.current = null;
        setConfidence(100);
        // 88% chance success, 7% duplicate, 5% fail
        const r = Math.random();
        if (r < 0.05) setStage("fail");
        else if (r < 0.12) setStage("duplicate");
        else { setStage("success"); showToast("✅ Attendance marked via Face Verification!", "success"); }
      } else {
        setConfidence(Math.min(Math.round(c), 99));
      }
    }, 70);
  };

  const reset = () => {
    if (streamRef.current) { streamRef.current.getTracks().forEach(t => t.stop()); streamRef.current = null; }
    if (animRef.current) { clearInterval(animRef.current); animRef.current = null; }
    if (videoRef.current) videoRef.current.srcObject = null;
    setStage("idle"); setConfidence(0); setCamError("");
  };

  const matchScore = 96.4;
  const selectedSubjectObj = SUBJECTS.find(s => s.code === selectedSubject);

  return (
    <div className="page fade-up">
      <div className="section-head mb-20">
        <div className="section-title" style={{ fontSize: 20 }}>🎯 AI Face Verification</div>
        <div className="flex gap-8">
          <span className="pill blue">● Live</span>
          <span className="pill violet">Simulated AI Engine</span>
        </div>
      </div>

      <div className="grid-2" style={{ gap: 24 }}>
        {/* Camera */}
        <div className="flex-col gap-16">
          <div className="card glow">
            <div className="card-label mb-12">Select Subject</div>
            <select className="input" value={selectedSubject} onChange={e => { setSelectedSubject(e.target.value); reset(); }}>
              <option value="">— Choose subject —</option>
              {SUBJECTS.map(s => <option key={s.code} value={s.code}>{s.name} ({s.code})</option>)}
            </select>
            {selectedSubjectObj && (
              <div style={{ marginTop: 8, fontSize: 12, color: "var(--muted)" }}>
                Faculty: <span style={{ color: "var(--cyan)" }}>{selectedSubjectObj.faculty}</span>
              </div>
            )}
          </div>

          <div className="camera-wrap" style={{ minHeight: 260 }}>
            {/* Always render video tag so ref is available */}
            <video ref={videoRef} autoPlay muted playsInline
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover",
                opacity: (stage === "scanning" || stage === "verifying") && streamRef.current ? 1 : 0,
                transition: "opacity .4s" }} />

            {/* Idle state */}
            {(stage === "idle" || stage === "requesting") && (
              <div className="flex-col items-center gap-16" style={{ zIndex: 1 }}>
                <div style={{ fontSize: 64 }}>{stage === "requesting" ? "⏳" : "📷"}</div>
                <div style={{ fontSize: 13, color: "var(--muted)", textAlign: "center", maxWidth: 220 }}>
                  {stage === "requesting" ? "Requesting camera access..." : "Select a subject above, then start the scan"}
                </div>
                {stage === "idle" && (
                  <button className="btn btn-primary" onClick={startCamera}
                    disabled={!selectedSubject}
                    style={{ opacity: selectedSubject ? 1 : 0.45, cursor: selectedSubject ? "pointer" : "not-allowed" }}>
                    🚀 Start Face Scan
                  </button>
                )}
              </div>
            )}

            {/* Scan overlay */}
            {(stage === "scanning" || stage === "verifying") && (
              <>
                <div className="camera-overlay" style={{ zIndex: 2 }}>
                  <div className="scan-box">
                    <div className="scan-line" />
                    <div className="corner tl" /><div className="corner tr" />
                    <div className="corner bl" /><div className="corner br" />
                  </div>
                </div>
                {/* Simulated face silhouette when no real camera */}
                {!streamRef.current && (
                  <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", fontSize: 80, opacity: 0.15, zIndex: 1 }}>👤</div>
                )}
              </>
            )}

            {stage === "scanning" && (
              <div style={{ position: "absolute", bottom: 16, left: "50%", transform: "translateX(-50%)", background: "rgba(0,0,0,0.7)", padding: "8px 18px", borderRadius: 20, fontSize: 12, color: "var(--cyan)", backdropFilter: "blur(8px)", zIndex: 3, whiteSpace: "nowrap" }}>
                🔍 Detecting face...
              </div>
            )}

            {stage === "verifying" && (
              <div style={{ position: "absolute", bottom: 16, left: "50%", transform: "translateX(-50%)", background: "rgba(0,0,0,0.75)", padding: "12px 22px", borderRadius: 20, fontSize: 12, backdropFilter: "blur(8px)", zIndex: 3, textAlign: "center", minWidth: 200 }}>
                <div style={{ color: "var(--cyan)", marginBottom: 8 }}>⚡ Verifying identity... {confidence}%</div>
                <div className="confidence-bar">
                  <div className="confidence-fill" style={{ width: `${confidence}%` }} />
                </div>
              </div>
            )}
          </div>

          {/* Results */}
          {stage === "success" && (
            <div className="verify-result success fade-up">
              <div style={{ fontSize: 40, marginBottom: 8 }}>✅</div>
              <div style={{ fontFamily: "var(--font-head)", fontSize: 18, fontWeight: 700, color: "var(--green)", marginBottom: 4 }}>Face Verified Successfully</div>
              <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 12 }}>
                Match confidence: <strong style={{ color: "var(--green)" }}>{matchScore}%</strong><br />
                Subject: <strong>{selectedSubjectObj?.name}</strong>
              </div>
              <div className="flex gap-8" style={{ justifyContent: "center", flexWrap: "wrap" }}>
                <span className="pill present">✓ Attendance Marked</span>
                <span className="pill blue">{new Date().toLocaleTimeString()}</span>
              </div>
              <button className="btn btn-ghost btn-sm" style={{ marginTop: 14 }} onClick={reset}>🔄 Scan Again</button>
            </div>
          )}

          {stage === "fail" && (
            <div className="verify-result fail fade-up">
              <div style={{ fontSize: 40, marginBottom: 8 }}>❌</div>
              <div style={{ fontFamily: "var(--font-head)", fontSize: 18, fontWeight: 700, color: "var(--red)", marginBottom: 4 }}>Unknown Face Detected</div>
              <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 12 }}>Face does not match any registered student. Please use manual attendance.</div>
              <button className="btn btn-danger btn-sm" onClick={reset}>Try Again</button>
            </div>
          )}

          {stage === "duplicate" && (
            <div className="verify-result fail fade-up">
              <div style={{ fontSize: 40, marginBottom: 8 }}>⚠️</div>
              <div style={{ fontFamily: "var(--font-head)", fontSize: 18, fontWeight: 700, color: "var(--amber)", marginBottom: 4 }}>Attendance Already Marked</div>
              <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 12 }}>You have already marked attendance for this session today.</div>
              <button className="btn btn-ghost btn-sm" onClick={reset}>OK</button>
            </div>
          )}
        </div>

        {/* Info Panel */}
        <div className="flex-col gap-16">
          <div className="card glow">
            <div className="section-head mb-12">
              <div className="section-title">Verification Steps</div>
            </div>
            {[
              { step: 1, label: "Camera Access", icon: "📷", done: stage !== "idle" },
              { step: 2, label: "Face Detection", icon: "👤", done: stage === "verifying" || stage === "success" || stage === "fail" || stage === "duplicate" },
              { step: 3, label: "Embedding Match", icon: "🧠", done: stage === "success" || stage === "fail" || stage === "duplicate" },
              { step: 4, label: "Liveness Check", icon: "🔍", done: stage === "success" || stage === "fail" || stage === "duplicate" },
              { step: 5, label: "Attendance Logged", icon: "✅", done: stage === "success" },
            ].map(s => (
              <div key={s.step} className="flex items-center gap-12" style={{ padding: "10px 0", borderBottom: "1px solid var(--border)", opacity: s.done ? 1 : 0.4 }}>
                <div style={{ width: 28, height: 28, borderRadius: "50%", background: s.done ? "rgba(16,185,129,0.2)" : "var(--surface)", border: `1px solid ${s.done ? "rgba(16,185,129,0.4)" : "var(--border)"}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13 }}>
                  {s.done ? "✓" : s.step}
                </div>
                <span style={{ fontSize: 13 }}>{s.icon} {s.label}</span>
                {s.done && <span className="pill present" style={{ marginLeft: "auto", padding: "2px 8px" }}>Done</span>}
              </div>
            ))}
          </div>

          <div className="card">
            <div className="card-label mb-12">Anti-Spoof System</div>
            <div className="flex-col gap-8">
              {["Liveness detection active", "Blink & head-turn analysis", "Depth estimation enabled", "Duplicate prevention on"].map(f => (
                <div key={f} className="flex items-center gap-8" style={{ fontSize: 12 }}>
                  <span style={{ color: "var(--green)" }}>●</span> {f}
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-label mb-12">Recent Verifications</div>
            {[
              { name: "Arjun Reddy", sub: "DS", time: "9:02 AM", conf: 97.1 },
              { name: "Priya Sharma", sub: "DS", time: "9:03 AM", conf: 98.6 },
              { name: "Rahul Kumar", sub: "DS", time: "9:05 AM", conf: 94.2 },
            ].map(v => (
              <div key={v.name} className="flex items-center gap-12 mb-8">
                <div className="lb-avatar" style={{ background: "var(--blue2)", flexShrink: 0 }}>{v.name[0]}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 500 }}>{v.name}</div>
                  <div style={{ fontSize: 11, color: "var(--muted)" }}>{v.sub} · {v.time}</div>
                </div>
                <span className="pill present" style={{ fontSize: 10 }}>{v.conf}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── STUDENT DASHBOARD ────────────────────────────────────────────────────────
const StudentDashboard = () => {
  const overall = pct(SUBJECTS.reduce((a, s) => a + s.present, 0), SUBJECTS.reduce((a, s) => a + s.total, 0));
  const streak = 14;
  const needed = SUBJECTS.filter(s => pct(s.present, s.total) < 75).reduce((a, s) => a + classesNeeded(s.present, s.total), 0);

  return (
    <div className="page fade-up">
      {/* Header */}
      <div className="card glow mb-20" style={{ background: "linear-gradient(135deg, rgba(26,111,255,0.12), rgba(0,212,255,0.06))", borderColor: "var(--border2)" }}>
        <div className="flex items-center gap-16" style={{ flexWrap: "wrap" }}>
          <div style={{ width: 60, height: 60, borderRadius: "50%", background: "linear-gradient(135deg, var(--blue), var(--cyan))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, fontWeight: 700, flexShrink: 0 }}>A</div>
          <div style={{ flex: 1 }}>
            <div className="font-head" style={{ fontSize: 20, fontWeight: 700 }}>Arjun Reddy</div>
            <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 2 }}>Roll: AU21CS001 · CSE · Sem 5 · Sec A</div>
            <div className="flex gap-8 mt-auto" style={{ marginTop: 8, flexWrap: "wrap" }}>
              <span className="pill blue">B.Tech CSE</span>
              <span className={`pill ${pctPill(overall)}`}>{pctLabel(overall)}</span>
              <span className="pill violet">Advisor: Dr. Priya Sharma</span>
            </div>
          </div>
          <div className="flex gap-16 items-center" style={{ flexWrap: "wrap" }}>
            <div className="ring-wrap">
              <Ring value={overall} color={pctColor(overall)} />
              <div className="ring-label">Overall</div>
            </div>
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div className="stat-grid mb-20 fade-up-2">
        <div className="card">
          <div className="card-icon">📊</div>
          <div className="card-label">Overall Attendance</div>
          <div className="card-value" style={{ color: pctColor(overall) }}>{overall}%</div>
          <div className="card-trend warn">↓ -5% this month</div>
        </div>
        <div className="card">
          <div className="card-icon">📅</div>
          <div className="card-label">Semester Attendance</div>
          <div className="card-value" style={{ color: pctColor(74) }}>74%</div>
          <div className="card-trend warn">⚠ Below safe zone</div>
        </div>
        <div className="card">
          <div className="card-icon">🔥</div>
          <div className="card-label">Current Streak</div>
          <div className="card-value" style={{ color: "var(--amber)" }}>{streak}d</div>
          <div className="card-trend up">↑ Personal best</div>
        </div>
        <div className="card">
          <div className="card-icon">🎯</div>
          <div className="card-label">Classes Needed</div>
          <div className="card-value" style={{ color: needed > 0 ? "var(--red)" : "var(--green)" }}>{needed}</div>
          <div className="card-sub">to reach 75% overall</div>
        </div>
      </div>

      {/* AI Insights */}
      <div className="card mb-20 fade-up-3">
        <div className="section-head mb-16">
          <div className="section-title">🤖 AI Insights</div>
          <span className="pill violet" style={{ fontSize: 10 }}>Powered by Aurora AI</span>
        </div>
        <div className="insight-card danger">
          <span className="insight-icon">🚨</span>
          <div className="insight-text"><strong>Python Programming - I (CS106) at 66%</strong> — critically low. Attend next 6 consecutive classes with Sai Rahul to reach safety.</div>
        </div>
        <div className="insight-card danger">
          <span className="insight-icon">🚨</span>
          <div className="insight-text"><strong>Python Programming - II (CS108) at 70%</strong> — below threshold. Jack Prashant's class needs your immediate attention.</div>
        </div>
        <div className="insight-card warn">
          <span className="insight-icon">⚡</span>
          <div className="insight-text"><strong>Attendance forecast:</strong> If current rate continues, your end-semester average will be ~72% — at risk of exam ineligibility.</div>
        </div>
        <div className="insight-card good">
          <span className="insight-icon">✨</span>
          <div className="insight-text"><strong>Frontend Dev (CS107) excellent at 88%</strong> — great consistency with Rakesh's sessions! Keep it up.</div>
        </div>
        <div className="insight-card info">
          <span className="insight-icon">💡</span>
          <div className="insight-text"><strong>Tip:</strong> MA110 & MA111 (Mr. Shivam Pandey) — attend all math classes this week to stay above the 75% threshold.</div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid-2 mb-20 fade-up-4">
        <div className="card">
          <div className="section-head mb-12">
            <div className="section-title">Monthly Trend</div>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={MONTHLY_TREND}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="month" tick={{ fill: "#6b7fa3", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[60, 100]} tick={{ fill: "#6b7fa3", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "var(--navy3)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
              <Line type="monotone" dataKey="pct" stroke="var(--cyan)" strokeWidth={2} dot={{ fill: "var(--cyan)", r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="section-head mb-12">
            <div className="section-title">Weekly Snapshot</div>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={WEEKLY_DATA} barSize={18}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{ fill: "#6b7fa3", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#6b7fa3", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "var(--navy3)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="present" fill="var(--blue)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="absent" fill="rgba(239,68,68,0.4)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Subject-wise */}
      <div className="card mb-20">
        <div className="section-head mb-16">
          <div className="section-title">Subject-wise Attendance</div>
          <button className="section-action" onClick={() => showToast("Downloading PDF report...", "info")}>📥 Export</button>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Subject</th><th>Present/Total</th><th>Percentage</th><th>Status</th><th>Classes Needed</th>
            </tr>
          </thead>
          <tbody>
            {SUBJECTS.map(s => {
              const p = pct(s.present, s.total);
              const n = classesNeeded(s.present, s.total);
              return (
                <tr key={s.code}>
                  <td>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{s.name}</div>
                    <div style={{ fontSize: 11, color: "var(--muted)" }}>{s.code}</div>
                  </td>
                  <td>
                    <div style={{ fontSize: 13 }}>{s.present}/{s.total}</div>
                    <div className="progress-wrap" style={{ width: 80, marginTop: 4 }}>
                      <div className={`progress-bar ${pctClass(p)}`} style={{ width: `${p}%` }} />
                    </div>
                  </td>
                  <td><span style={{ fontFamily: "var(--font-head)", fontWeight: 700, color: pctColor(p), fontSize: 15 }}>{p}%</span></td>
                  <td><span className={`pill ${pctPill(p)}`}>{pctLabel(p)}</span></td>
                  <td>
                    {n > 0
                      ? <span style={{ fontSize: 12, color: "var(--red)" }}>Attend {n} more</span>
                      : <span style={{ fontSize: 12, color: "var(--green)" }}>✓ Safe</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Attendance Log */}
      <div className="card">
        <div className="section-head mb-16">
          <div className="section-title">Recent Attendance Log</div>
        </div>
        <table className="data-table">
          <thead><tr><th>Date</th><th>Subject</th><th>Faculty</th><th>Time</th><th>Status</th><th>Method</th></tr></thead>
          <tbody>
            {ATTENDANCE_LOG.map((l, i) => (
              <tr key={i}>
                <td style={{ fontSize: 12, color: "var(--muted)" }}>{l.date}</td>
                <td style={{ fontSize: 13 }}>{l.subject}</td>
                <td style={{ fontSize: 12, color: "var(--cyan)" }}>{l.faculty}</td>
                <td style={{ fontSize: 12 }}>{l.time}</td>
                <td><span className={`pill ${l.status}`}>{l.status.charAt(0).toUpperCase() + l.status.slice(1)}</span></td>
                <td><span className="pill blue">{l.type}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ─── QR ATTENDANCE ────────────────────────────────────────────────────────────
const QRPage = () => {
  const [activeTab, setActiveTab] = useState("generate");
  const [scanning, setScanning] = useState(false);
  const [scanned, setScanned] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300);

  useEffect(() => {
    if (activeTab === "generate") {
      const t = setInterval(() => setTimeLeft(p => p > 0 ? p - 1 : 0), 1000);
      return () => clearInterval(t);
    }
  }, [activeTab]);

  const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  const handleScan = () => {
    setScanning(true);
    setTimeout(() => {
      setScanning(false); setScanned(true);
      showToast("QR Attendance marked successfully!", "success");
    }, 2000);
  };

  // Simple QR-like SVG
  const QRCode = () => (
    <div className="qr-display">
      <svg width="160" height="160" viewBox="0 0 10 10">
        {Array.from({ length: 10 }, (_, i) =>
          Array.from({ length: 10 }, (_, j) => {
            const pattern = [
              [1,1,1,1,1,1,1,0,1,0],[1,0,0,0,0,0,1,0,0,1],[1,0,1,1,1,0,1,0,1,0],
              [1,0,1,1,1,0,1,0,0,1],[1,0,1,1,1,0,1,0,1,0],[1,0,0,0,0,0,1,0,0,0],
              [1,1,1,1,1,1,1,0,1,0],[0,0,0,0,0,0,0,0,0,1],[0,1,0,1,0,1,0,1,0,1],
              [0,0,1,0,1,1,0,0,1,0]
            ];
            return pattern[i]?.[j] ? <rect key={`${i}-${j}`} x={j} y={i} width={1} height={1} fill="black" /> : null;
          })
        )}
      </svg>
    </div>
  );

  return (
    <div className="page fade-up">
      <div className="section-head mb-20">
        <div className="section-title" style={{ fontSize: 20 }}>📱 QR & Geo Attendance</div>
      </div>

      <div className="page-tabs">
        {["generate", "scan", "geo"].map(t => (
          <div key={t} className={`page-tab ${activeTab === t ? "active" : ""}`} onClick={() => setActiveTab(t)}>
            {t === "generate" ? "🔲 Generate QR" : t === "scan" ? "📷 Scan QR" : "📍 Geo Verify"}
          </div>
        ))}
      </div>

      {activeTab === "generate" && (
        <div className="grid-2">
          <div className="card glow">
            <div className="section-head mb-16">
              <div className="section-title">Session QR Code</div>
              <span className={`pill ${timeLeft > 60 ? "safe" : "risk"}`}>{fmt(timeLeft)}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}>
              <QRCode />
            </div>
            <div style={{ textAlign: "center", fontSize: 12, color: "var(--muted)", marginBottom: 16 }}>
              Session: Data Structures · CS301 · Sec A<br />
              Generated: {new Date().toLocaleTimeString()}
            </div>
            <div className="progress-wrap" style={{ marginBottom: 8 }}>
              <div className="progress-bar blue" style={{ width: `${(timeLeft / 300) * 100}%`, transition: "width 1s linear" }} />
            </div>
            <div style={{ fontSize: 11, color: "var(--muted)", textAlign: "center" }}>QR expires in {fmt(timeLeft)}</div>
            <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => { setTimeLeft(300); showToast("New QR code generated", "success"); }}>
                🔄 Regenerate
              </button>
              <button className="btn btn-outline" onClick={() => showToast("QR shared to class display", "info")}>📤 Share</button>
            </div>
          </div>

          <div className="card">
            <div className="section-head mb-16"><div className="section-title">Scan Statistics</div></div>
            <div className="flex-col gap-12">
              {[
                { label: "Scanned", value: 42, color: "var(--green)" },
                { label: "Pending", value: 18, color: "var(--amber)" },
                { label: "Total Students", value: 60, color: "var(--blue)" },
              ].map(s => (
                <div key={s.label}>
                  <div className="flex justify-between mb-4"><span style={{ fontSize: 12 }}>{s.label}</span><span style={{ fontSize: 12, color: s.color, fontWeight: 600 }}>{s.value}</span></div>
                  <div className="progress-wrap"><div className="progress-bar blue" style={{ width: `${(s.value / 60) * 100}%`, background: s.color }} /></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === "scan" && (
        <div style={{ maxWidth: 400, margin: "0 auto" }}>
          <div className="card glow" style={{ textAlign: "center" }}>
            {!scanned ? (
              <>
                <div style={{ fontSize: 64, marginBottom: 16 }}>{scanning ? "⏳" : "📱"}</div>
                <div className="font-head" style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>
                  {scanning ? "Reading QR Code..." : "Scan Classroom QR"}
                </div>
                <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 20 }}>
                  {scanning ? "Processing attendance..." : "Point your camera at the QR code displayed in class"}
                </div>
                <button className="btn btn-primary w-full" onClick={handleScan} disabled={scanning}>
                  {scanning ? "⏳ Scanning..." : "📷 Open QR Scanner"}
                </button>
              </>
            ) : (
              <div className="verify-result success">
                <div style={{ fontSize: 40, marginBottom: 8 }}>✅</div>
                <div className="font-head" style={{ fontSize: 18, color: "var(--green)", marginBottom: 8 }}>Attendance Marked!</div>
                <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 12 }}>Data Structures · {new Date().toLocaleTimeString()}</div>
                <button className="btn btn-ghost btn-sm" onClick={() => setScanned(false)}>Scan Another</button>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "geo" && (
        <div className="grid-2">
          <div className="card glow">
            <div className="section-head mb-16"><div className="section-title">📍 Location Verification</div></div>
            <div style={{ background: "var(--navy3)", borderRadius: 12, height: 200, display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid var(--border)", marginBottom: 16, flexDirection: "column", gap: 8 }}>
              <div style={{ fontSize: 40 }}>🗺️</div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>Campus Map</div>
            </div>
            <div className="flex-col gap-8 mb-16">
              <div className="flex items-center gap-8">
                <span style={{ color: "var(--green)", fontSize: 16 }}>●</span>
                <span style={{ fontSize: 12 }}>Your location: Aurora Campus, Block C</span>
              </div>
              <div className="flex items-center gap-8">
                <span style={{ color: "var(--blue)", fontSize: 16 }}>●</span>
                <span style={{ fontSize: 12 }}>Required: Room C-301 (within 50m)</span>
              </div>
            </div>
            <button className="btn btn-primary w-full" onClick={() => showToast("Location verified! Attendance marked.", "success")}>
              📍 Verify My Location
            </button>
          </div>
          <div className="card">
            <div className="card-label mb-12">Geo-fence Rules</div>
            {[
              { rule: "Must be within 50m of classroom", ok: true },
              { rule: "VPN / fake location blocked", ok: true },
              { rule: "Location must match timetable", ok: true },
              { rule: "Time window: ±10 minutes", ok: true },
            ].map(r => (
              <div key={r.rule} className="flex items-center gap-8 mb-8" style={{ fontSize: 12 }}>
                <span style={{ color: r.ok ? "var(--green)" : "var(--red)" }}>{r.ok ? "✓" : "✗"}</span> {r.rule}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ─── LEAVE MANAGEMENT ─────────────────────────────────────────────────────────
const LeavePage = ({ role }) => {
  const [leaves, setLeaves] = useState(LEAVE_REQUESTS);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ reason: "", from: "", to: "" });

  const submit = () => {
    if (!form.reason || !form.from || !form.to) { showToast("Please fill all fields", "error"); return; }
    setLeaves(l => [...l, { id: Date.now(), student: "Arjun Reddy", id_no: "AU21CS001", from: form.from, to: form.to, reason: form.reason, status: "pending", dept: "CSE" }]);
    setForm({ reason: "", from: "", to: "" }); setShowForm(false);
    showToast("Leave request submitted successfully", "success");
  };

  const update = (id, status) => {
    setLeaves(l => l.map(x => x.id === id ? { ...x, status } : x));
    showToast(`Leave ${status}`, status === "approved" ? "success" : "error");
  };

  return (
    <div className="page fade-up">
      <div className="section-head mb-20">
        <div className="section-title" style={{ fontSize: 20 }}>📋 Leave Management</div>
        {role === "student" && <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>+ Apply Leave</button>}
      </div>

      {showForm && role === "student" && (
        <div className="card glow mb-20 fade-up">
          <div className="section-title mb-16">Apply for Leave</div>
          <div className="grid-2">
            <div className="input-wrap"><div className="input-label">From Date</div><input type="date" className="input" value={form.from} onChange={e => setForm(f => ({ ...f, from: e.target.value }))} /></div>
            <div className="input-wrap"><div className="input-label">To Date</div><input type="date" className="input" value={form.to} onChange={e => setForm(f => ({ ...f, to: e.target.value }))} /></div>
          </div>
          <div className="input-wrap" style={{ marginTop: 12 }}>
            <div className="input-label">Reason</div>
            <textarea className="input" rows={3} placeholder="Describe your reason..." value={form.reason} onChange={e => setForm(f => ({ ...f, reason: e.target.value }))} />
          </div>
          <div className="flex gap-8" style={{ marginTop: 16 }}>
            <button className="btn btn-primary" onClick={submit}>Submit Request</button>
            <button className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </div>
      )}

      <div className="card">
        <table className="data-table">
          <thead><tr>
            <th>Student</th><th>Period</th><th>Reason</th><th>Status</th>
            {role !== "student" && <th>Actions</th>}
          </tr></thead>
          <tbody>
            {leaves.map(l => (
              <tr key={l.id}>
                <td>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{l.student}</div>
                  <div style={{ fontSize: 11, color: "var(--muted)" }}>{l.id_no}</div>
                </td>
                <td style={{ fontSize: 12 }}>{l.from} → {l.to}</td>
                <td style={{ fontSize: 12, maxWidth: 180 }}>{l.reason}</td>
                <td>
                  <span className={`pill ${l.status === "approved" ? "present" : l.status === "rejected" ? "absent" : "late"}`}>
                    {l.status.charAt(0).toUpperCase() + l.status.slice(1)}
                  </span>
                </td>
                {role !== "student" && (
                  <td>
                    {l.status === "pending" && (
                      <div className="flex gap-8">
                        <button className="btn btn-success btn-sm" onClick={() => update(l.id, "approved")}>✓ Approve</button>
                        <button className="btn btn-danger btn-sm" onClick={() => update(l.id, "rejected")}>✗ Reject</button>
                      </div>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ─── GAMIFICATION ─────────────────────────────────────────────────────────────
const GamificationPage = () => {
  const overall = pct(SUBJECTS.reduce((a, s) => a + s.present, 0), SUBJECTS.reduce((a, s) => a + s.total, 0));

  return (
    <div className="page fade-up">
      <div className="section-head mb-20">
        <div className="section-title" style={{ fontSize: 20 }}>🏆 Gamification</div>
      </div>

      <div className="grid-2 mb-20">
        <div className="card glow" style={{ textAlign: "center" }}>
          <div className="card-label">Current Streak</div>
          <div className="streak-num">14</div>
          <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 16 }}>🔥 Days in a row</div>
          <div className="flex gap-8" style={{ justifyContent: "center", flexWrap: "wrap" }}>
            {Array.from({ length: 7 }, (_, i) => (
              <div key={i} style={{ width: 32, height: 32, borderRadius: "50%", background: i < 5 ? "linear-gradient(135deg, var(--amber), var(--pink))" : "var(--surface)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>
                {i < 5 ? "🔥" : "○"}
              </div>
            ))}
          </div>
          <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 8 }}>Mon Tue Wed Thu Fri Sat Sun</div>
        </div>

        <div className="card">
          <div className="card-label mb-12">Your Level</div>
          <div className="flex items-center gap-16 mb-12">
            <div style={{ fontSize: 48 }}>⚡</div>
            <div>
              <div className="font-head" style={{ fontSize: 22, fontWeight: 700, color: "var(--blue)" }}>Level 7</div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>Consistent Achiever</div>
            </div>
          </div>
          <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 6 }}>Progress to Level 8</div>
          <div className="progress-wrap">
            <div className="progress-bar blue" style={{ width: "68%" }} />
          </div>
          <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 4 }}>680 / 1000 XP</div>
        </div>
      </div>

      <div className="card mb-20">
        <div className="section-head mb-16"><div className="section-title">🏅 Badges</div></div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: 12 }}>
          {BADGES.map(b => (
            <div key={b.name} className={`badge-card ${b.earned ? "earned" : "locked"}`}>
              <div className="badge-icon">{b.icon}</div>
              <div className="badge-name">{b.name}</div>
              <div className="badge-desc">{b.desc}</div>
              {b.earned && <span className="pill present" style={{ fontSize: 9 }}>Earned</span>}
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="section-head mb-16"><div className="section-title">🥇 Department Leaderboard</div></div>
        {LEADERBOARD.map((l, i) => (
          <div key={l.rank} className="lb-row" style={{ borderBottom: i < LEADERBOARD.length - 1 ? "1px solid var(--border)" : "none" }}>
            <div className={`lb-rank ${i === 0 ? "gold" : i === 1 ? "silver" : i === 2 ? "bronze" : ""}`}>{l.rank}</div>
            <div className="lb-avatar" style={{ background: l.avatar }}>{l.name[0]}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 500 }}>{l.name}</div>
              <div style={{ fontSize: 11, color: "var(--muted)" }}>{l.id}</div>
            </div>
            <div className="lb-bar"><div style={{ width: `${l.pct}%`, height: "100%", background: `linear-gradient(90deg, var(--blue), var(--cyan))`, borderRadius: 3 }} /></div>
            <div style={{ fontSize: 13, fontWeight: 700, color: "var(--cyan)", minWidth: 40, textAlign: "right" }}>{l.pct}%</div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── NOTIFICATIONS PAGE ───────────────────────────────────────────────────────
const NotificationsPage = () => {
  const [notifs, setNotifs] = useState(NOTIFICATIONS);
  const colors = { danger: "var(--red)", info: "#60a5fa", success: "var(--green)", warn: "var(--amber)" };

  return (
    <div className="page fade-up">
      <div className="section-head mb-20">
        <div className="section-title" style={{ fontSize: 20 }}>🔔 Notifications</div>
        <button className="btn btn-ghost btn-sm" onClick={() => setNotifs(n => n.map(x => ({ ...x, read: true })))}>Mark all read</button>
      </div>

      <div className="card">
        {notifs.map(n => (
          <div key={n.id} className="notif-item" style={{ opacity: n.read ? 0.6 : 1 }}>
            <div className="notif-dot-wrap" style={{ background: colors[n.type] }} />
            <div style={{ fontSize: 22 }}>{n.icon}</div>
            <div style={{ flex: 1 }}>
              <div className="flex justify-between items-center mb-4">
                <span style={{ fontSize: 13, fontWeight: 500 }}>{n.title}</span>
                <span style={{ fontSize: 11, color: "var(--muted)" }}>{n.time}</span>
              </div>
              <div style={{ fontSize: 12, color: "var(--muted)", lineHeight: 1.5 }}>{n.msg}</div>
            </div>
            {!n.read && <div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--blue)", flexShrink: 0, marginTop: 4 }} />}
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── FACULTY DASHBOARD ────────────────────────────────────────────────────────
const FacultyDashboard = ({ setPage }) => {
  const [selectedClass, setSelectedClass] = useState(null);
  const [attendance, setAttendance] = useState({});

  const markAll = (status) => {
    const updated = {};
    STUDENTS.filter(s => s.dept === "CSE").forEach(s => { updated[s.id] = status; });
    setAttendance(updated);
    showToast(`All students marked as ${status}`, "success");
  };

  const save = () => {
    showToast("Attendance saved successfully! 42/60 present.", "success");
  };

  return (
    <div className="page fade-up">
      <div className="section-head mb-20">
        <div className="section-title" style={{ fontSize: 20 }}>👨‍🏫 Faculty Dashboard</div>
        <div className="flex gap-8">
          <button className="btn btn-outline btn-sm" onClick={() => showToast("CSV exported", "info")}>📊 Export CSV</button>
          <button className="btn btn-ghost btn-sm" onClick={() => showToast("PDF report downloading...", "info")}>📄 PDF Report</button>
        </div>
      </div>

      <div className="stat-grid mb-20">
        {[
          { label: "Total Students", value: "60", icon: "👥", color: "var(--blue)" },
          { label: "Present Today", value: "42", icon: "✅", color: "var(--green)" },
          { label: "Absent Today", value: "18", icon: "❌", color: "var(--red)" },
          { label: "Low Attendance", value: "8", icon: "⚠️", color: "var(--amber)" },
        ].map(s => (
          <div key={s.label} className="card">
            <div className="card-icon" style={{ opacity: 1 }}>{s.icon}</div>
            <div className="card-label">{s.label}</div>
            <div className="card-value" style={{ color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Today's Classes */}
      <div className="card mb-20">
        <div className="section-head mb-16"><div className="section-title">Today's Classes</div></div>
        <div className="flex-col gap-10">
          {FACULTY_CLASSES.map(c => (
            <div key={c.code + c.section} className="flex items-center gap-16" style={{ padding: "12px 14px", background: "var(--surface)", borderRadius: 10, border: "1px solid var(--border)" }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{c.subject} — Sec {c.section}</div>
                <div style={{ fontSize: 11, color: "var(--muted)" }}>{c.code} · {c.time} · {c.room}</div>
                <div style={{ fontSize: 11, color: "var(--cyan)" }}>👨‍🏫 {c.faculty}</div>
              </div>
              <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
                <button className="btn btn-primary btn-sm" onClick={() => { setSelectedClass(c); showToast(`Taking attendance for ${c.subject} Sec ${c.section}`, "info"); }}>
                  📝 Take Attendance
                </button>
                <button className="btn btn-outline btn-sm" onClick={() => setPage("face")}>
                  📷 Face Mode
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mark Attendance */}
      <div className="card mb-20">
        <div className="section-head mb-16">
          <div className="section-title">Mark Attendance — CSE Sem 5 Sec A</div>
          <div className="flex gap-8">
            <button className="btn btn-success btn-sm" onClick={() => markAll("present")}>✓ All Present</button>
            <button className="btn btn-danger btn-sm" onClick={() => markAll("absent")}>✗ All Absent</button>
            <button className="btn btn-primary btn-sm" onClick={save}>💾 Save</button>
          </div>
        </div>
        <table className="data-table">
          <thead><tr><th>Student</th><th>Roll No.</th><th>Attendance %</th><th>Status</th><th>Mark</th></tr></thead>
          <tbody>
            {STUDENTS.map(s => (
              <tr key={s.id}>
                <td>
                  <div className="flex items-center gap-10">
                    <div className="lb-avatar" style={{ width: 28, height: 28, fontSize: 11, background: "var(--blue2)" }}>{s.name[0]}</div>
                    <span style={{ fontSize: 13 }}>{s.name}</span>
                  </div>
                </td>
                <td style={{ fontSize: 12, color: "var(--muted)" }}>{s.id}</td>
                <td>
                  <span style={{ fontSize: 13, fontWeight: 600, color: pctColor(s.pct) }}>{s.pct}%</span>
                </td>
                <td><span className={`pill ${s.status === "safe" ? "present" : s.status === "warn" ? "late" : "absent"}`}>{pctLabel(s.pct)}</span></td>
                <td>
                  <div className="flex gap-6">
                    <button className={`btn btn-sm ${attendance[s.id] === "present" ? "btn-success" : "btn-ghost"}`} onClick={() => setAttendance(a => ({ ...a, [s.id]: "present" }))}>P</button>
                    <button className={`btn btn-sm ${attendance[s.id] === "absent" ? "btn-danger" : "btn-ghost"}`} onClick={() => setAttendance(a => ({ ...a, [s.id]: "absent" }))}>A</button>
                    <button className={`btn btn-sm ${attendance[s.id] === "late" ? "btn-outline" : "btn-ghost"}`} onClick={() => setAttendance(a => ({ ...a, [s.id]: "late" }))}>L</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Subject-wise chart */}
      <div className="card">
        <div className="section-head mb-16"><div className="section-title">Class Attendance Trend</div></div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={SUBJECTS} barSize={20}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="code" tick={{ fill: "#6b7fa3", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis domain={[0, 100]} tick={{ fill: "#6b7fa3", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip formatter={(v, n, p) => [`${Math.round((v / p.payload.total) * 100)}%`, "Attendance"]} contentStyle={{ background: "var(--navy3)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
            <Bar dataKey="present" fill="var(--blue)" radius={[4, 4, 0, 0]}>
              {SUBJECTS.map((s, i) => <Cell key={i} fill={pctColor(pct(s.present, s.total))} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

// ─── ADMIN DASHBOARD ──────────────────────────────────────────────────────────
const AdminDashboard = () => {
  const avgPct = Math.round(DEPT_DATA.reduce((a, d) => a + d.pct, 0) / DEPT_DATA.length);

  return (
    <div className="page fade-up">
      <div className="section-head mb-20">
        <div className="section-title" style={{ fontSize: 20 }}>🏛️ Admin ERP Dashboard</div>
        <div className="flex gap-8">
          <span className="pill blue">● Real-time</span>
          <button className="btn btn-outline btn-sm" onClick={() => showToast("University report downloading...", "info")}>📥 Full Report</button>
        </div>
      </div>

      {/* University stats */}
      <div className="stat-grid mb-20">
        {[
          { label: "Total Students", value: "980", icon: "👥", trend: "+12 this week", up: true },
          { label: "University Attendance", value: `${avgPct}%`, icon: "📊", trend: "-2% vs last month", up: false },
          { label: "Active Faculty", value: "64", icon: "👨‍🏫", trend: "All present today", up: true },
          { label: "Departments", value: "5", icon: "🏛️", trend: "ECE leads at 82%", up: true },
        ].map(s => (
          <div key={s.label} className="card glow">
            <div className="card-icon">{s.icon}</div>
            <div className="card-label">{s.label}</div>
            <div className="card-value">{s.value}</div>
            <div className={`card-trend ${s.up ? "up" : "down"}`}>{s.up ? "↑" : "↓"} {s.trend}</div>
          </div>
        ))}
      </div>

      {/* Dept breakdown */}
      <div className="grid-2 mb-20">
        <div className="card">
          <div className="section-head mb-16"><div className="section-title">Department Attendance</div></div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={DEPT_DATA} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="dept" tick={{ fill: "#6b7fa3", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[60, 90]} tick={{ fill: "#6b7fa3", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "var(--navy3)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="pct" fill="var(--blue)" radius={[4, 4, 0, 0]}>
                {DEPT_DATA.map((d, i) => <Cell key={i} fill={pctColor(d.pct)} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="section-head mb-16"><div className="section-title">Attendance Distribution</div></div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={[{ value: 71, name: "Present" }, { value: 29, name: "Absent" }]} cx="50%" cy="50%" innerRadius={55} outerRadius={80} dataKey="value" paddingAngle={4}>
                <Cell fill="var(--green)" />
                <Cell fill="var(--red)" />
              </Pie>
              <Tooltip contentStyle={{ background: "var(--navy3)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex gap-16" style={{ justifyContent: "center", marginTop: 8 }}>
            <div className="flex items-center gap-6 text-sm"><div style={{ width: 10, height: 10, borderRadius: 2, background: "var(--green)" }} />Present 71%</div>
            <div className="flex items-center gap-6 text-sm"><div style={{ width: 10, height: 10, borderRadius: 2, background: "var(--red)" }} />Absent 29%</div>
          </div>
        </div>
      </div>

      {/* Department table */}
      <div className="card mb-20">
        <div className="section-head mb-16"><div className="section-title">Department Statistics</div></div>
        <table className="data-table">
          <thead><tr><th>Department</th><th>Students</th><th>Attendance</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {DEPT_DATA.map(d => (
              <tr key={d.dept}>
                <td style={{ fontWeight: 500 }}>{d.dept}</td>
                <td style={{ fontSize: 13 }}>{d.students}</td>
                <td>
                  <div className="flex items-center gap-10">
                    <span style={{ fontWeight: 600, color: pctColor(d.pct) }}>{d.pct}%</span>
                    <div className="progress-wrap" style={{ width: 80 }}>
                      <div className={`progress-bar ${pctClass(d.pct)}`} style={{ width: `${d.pct}%` }} />
                    </div>
                  </div>
                </td>
                <td><span className={`pill ${pctPill(d.pct)}`}>{pctLabel(d.pct)}</span></td>
                <td>
                  <button className="btn btn-ghost btn-sm" onClick={() => showToast(`Viewing ${d.dept} detailed report`, "info")}>View Details</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Student management */}
      <div className="card">
        <div className="section-head mb-16">
          <div className="section-title">Student Management</div>
          <button className="btn btn-primary btn-sm" onClick={() => showToast("Add student form opened", "info")}>+ Add Student</button>
        </div>
        <table className="data-table">
          <thead><tr><th>Student</th><th>Department</th><th>Semester</th><th>Attendance</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {STUDENTS.map(s => (
              <tr key={s.id}>
                <td>
                  <div className="flex items-center gap-10">
                    <div className="lb-avatar" style={{ width: 28, height: 28, fontSize: 11, background: "var(--blue2)" }}>{s.name[0]}</div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{s.name}</div>
                      <div style={{ fontSize: 11, color: "var(--muted)" }}>{s.id}</div>
                    </div>
                  </div>
                </td>
                <td style={{ fontSize: 12 }}>{s.dept}</td>
                <td style={{ fontSize: 12 }}>Sem {s.sem}</td>
                <td><span style={{ fontWeight: 600, color: pctColor(s.pct) }}>{s.pct}%</span></td>
                <td><span className={`pill ${pctPill(s.pct)}`}>{pctLabel(s.pct)}</span></td>
                <td>
                  <div className="flex gap-6">
                    <button className="btn btn-ghost btn-sm" onClick={() => showToast(`Editing ${s.name}`, "info")}>✏️ Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => showToast(`Alert sent to ${s.name}`, "warn")}>⚠️ Alert</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ─── CHATBOT ──────────────────────────────────────────────────────────────────
const Chatbot = () => {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([{ role: "bot", text: "Hi! I'm Aurora AI 🤖 Ask me about your attendance, eligibility, or which subjects need attention!" }]);
  const [input, setInput] = useState("");
  const bodyRef = useRef(null);

  useEffect(() => { if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight; }, [msgs]);

  const send = () => {
    if (!input.trim()) return;
    const q = input.toLowerCase();
    const key = Object.keys(CHATBOT_RESPONSES).find(k => q.includes(k.split(" ")[0]) || q.includes(k.split(" ")[1])) || "default";
    setMsgs(m => [...m, { role: "user", text: input }, { role: "bot", text: CHATBOT_RESPONSES[key] }]);
    setInput("");
  };

  const quick = ["How many classes can I miss?", "Which subject is low?", "Am I eligible for exams?"];

  return (
    <>
      <button className="chatbot-btn" onClick={() => setOpen(o => !o)}>🤖</button>
      {open && (
        <div className="chatbot-window fade-up">
          <div className="chat-header">
            <div className="chat-avatar">🤖</div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 500 }}>Aurora AI</div>
              <div style={{ fontSize: 10, color: "var(--green)" }}>● Online</div>
            </div>
            <button className="icon-btn" style={{ marginLeft: "auto", width: 24, height: 24, borderRadius: 6 }} onClick={() => setOpen(false)}>✕</button>
          </div>
          <div className="chat-body" ref={bodyRef}>
            {msgs.map((m, i) => <div key={i} className={`chat-msg ${m.role}`} dangerouslySetInnerHTML={{ __html: m.text.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>") }} />)}
            {msgs.length <= 2 && (
              <div className="flex-col gap-6" style={{ marginTop: 4 }}>
                {quick.map(q => <button key={q} className="btn btn-ghost" style={{ fontSize: 11, padding: "5px 10px", textAlign: "left" }} onClick={() => { setInput(q); }}>{q}</button>)}
              </div>
            )}
          </div>
          <div className="chat-input-row">
            <input className="chat-input" placeholder="Ask anything..." value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && send()} />
            <button className="chat-send" onClick={send}>➤</button>
          </div>
        </div>
      )}
    </>
  );
};

// ─── AUTH PAGE ────────────────────────────────────────────────────────────────
const AuthPage = ({ onLogin }) => {
  const [role, setRole] = useState("student");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [loading, setLoading] = useState(false);

  const creds = {
    student: { email: "student@aurora.edu", pass: "student123" },
    faculty: { email: "faculty@aurora.edu", pass: "faculty123" },
    admin: { email: "admin@aurora.edu", pass: "admin123" },
  };

  const login = () => {
    if (!email || !pass) { showToast("Please enter credentials", "error"); return; }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      const valid = creds[role];
      if (email === valid.email && pass === valid.pass) {
        showToast(`Welcome to Aurora! Logged in as ${role}`, "success");
        onLogin(role);
      } else {
        showToast("Invalid credentials. Check demo credentials below.", "error");
      }
    }, 1200);
  };

  const fillDemo = () => { setEmail(creds[role].email); setPass(creds[role].pass); };

  return (
    <div className="auth-page">
      <div className="auth-bg" />
      <div className="auth-card fade-up">
        <div className="auth-logo">⚡ Aurora</div>
        <div className="auth-sub">Smart Attendance Tracker · Deemed University</div>
        <div className="role-tabs">
          {["student", "faculty", "admin"].map(r => (
            <div key={r} className={`role-tab ${role === r ? "active" : ""}`} onClick={() => { setRole(r); setEmail(""); setPass(""); }}>
              {r === "student" ? "👤" : r === "faculty" ? "👨‍🏫" : "🛡️"} {r.charAt(0).toUpperCase() + r.slice(1)}
            </div>
          ))}
        </div>
        <div className="form-group">
          <label className="input-label">Email Address</label>
          <input className="input" type="email" placeholder={creds[role].email} value={email} onChange={e => setEmail(e.target.value)} />
        </div>
        <div className="form-group">
          <label className="input-label">Password</label>
          <input className="input" type="password" placeholder="••••••••" value={pass} onChange={e => setPass(e.target.value)} onKeyDown={e => e.key === "Enter" && login()} />
        </div>
        <button className="btn btn-primary w-full" style={{ justifyContent: "center", marginBottom: 12 }} onClick={login}>
          {loading ? "⏳ Signing in..." : "🚀 Sign In"}
        </button>
        <button className="btn btn-ghost w-full" style={{ justifyContent: "center", fontSize: 12 }} onClick={fillDemo}>
          💡 Fill demo credentials
        </button>
        <div className="divider" />
        <div style={{ fontSize: 11, color: "var(--muted)", textAlign: "center" }}>
          Demo: student@aurora.edu / student123<br />
          faculty@aurora.edu / faculty123 · admin@aurora.edu / admin123
        </div>
      </div>
    </div>
  );
};

// ─── APP SHELL ────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const navByRole = {
    student: [
      { key: "dashboard", icon: "⬜", label: "Dashboard" },
      { key: "face", icon: "🎯", label: "Face Verify" },
      { key: "qr", icon: "📱", label: "QR Attendance" },
      { key: "leave", icon: "📋", label: "Leave Requests" },
      { key: "gamification", icon: "🏆", label: "Achievements" },
      { key: "notifications", icon: "🔔", label: "Notifications", badge: "2" },
    ],
    faculty: [
      { key: "dashboard", icon: "⬜", label: "Dashboard" },
      { key: "face", icon: "🎯", label: "Face Mode" },
      { key: "leave", icon: "📋", label: "Leave Requests" },
      { key: "notifications", icon: "🔔", label: "Notifications", badge: "1" },
    ],
    admin: [
      { key: "dashboard", icon: "⬜", label: "Dashboard" },
      { key: "leave", icon: "📋", label: "Leave Management" },
      { key: "notifications", icon: "🔔", label: "Alerts", badge: "4", badgeType: "red" },
    ],
  };

  const titles = {
    dashboard: user === "student" ? "Student Dashboard" : user === "faculty" ? "Faculty Dashboard" : "Admin ERP",
    face: "Face Verification",
    qr: "QR Attendance",
    leave: "Leave Management",
    gamification: "Achievements",
    notifications: "Notifications",
  };

  if (!user) return (
    <>
      <style>{CSS}</style>
      <Toast />
      <AuthPage onLogin={r => { setUser(r); setPage("dashboard"); }} />
    </>
  );

  const nav = navByRole[user] || [];
  const unread = NOTIFICATIONS.filter(n => !n.read).length;

  const renderPage = () => {
    if (page === "dashboard") {
      if (user === "student") return <StudentDashboard />;
      if (user === "faculty") return <FacultyDashboard setPage={setPage} />;
      return <AdminDashboard />;
    }
    if (page === "face") return <FaceVerifyPage />;
    if (page === "qr") return <QRPage />;
    if (page === "leave") return <LeavePage role={user} />;
    if (page === "gamification") return <GamificationPage />;
    if (page === "notifications") return <NotificationsPage />;
    return null;
  };

  return (
    <>
      <style>{CSS}</style>
      <Toast />

      <div className="app">
        {/* Sidebar */}
        <div className={`sidebar ${!sidebarOpen ? "collapsed" : ""}`}>
          <div className="logo-wrap">
            <div className="flex items-center gap-8">
              <img src="data:image/png;base64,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" alt="Aurora" style={{ width:32, height:32, objectFit:"contain", borderRadius:4 }} />
              <div className="logo">Aurora<span>ERP</span></div>
            </div>
            <div className="logo-sub">Smart Campus System</div>
          </div>

          <div className="nav-section">Navigation</div>
          {nav.map(n => (
            <div key={n.key} className={`nav-item ${page === n.key ? "active" : ""}`} onClick={() => setPage(n.key)}>
              <span>{n.icon}</span>
              <span>{n.label}</span>
              {n.badge && <span className={`nav-badge ${n.badgeType || ""}`}>{n.badge}</span>}
            </div>
          ))}

          <div className="nav-section">Account</div>
          <div className="nav-item" onClick={() => showToast("Settings panel — coming soon", "info")}>⚙️ Settings</div>
          <div className="nav-item" onClick={() => { setUser(null); setPage("dashboard"); showToast("Logged out successfully", "info"); }}>🚪 Logout</div>

          <div className="user-card">
            <div className="flex items-center gap-10">
              <div className="user-avatar">{user === "student" ? "A" : user === "faculty" ? "P" : "S"}</div>
              <div className="user-info">
                <div className="user-name">{user === "student" ? "Arjun Reddy" : user === "faculty" ? "Prof. Sharma" : "Suresh Admin"}</div>
                <div className="user-role">{user === "student" ? "AU21CS001" : user === "faculty" ? "Faculty ID: F042" : "Admin"}</div>
              </div>
            </div>
            <div style={{ marginTop: 8 }}>
              <span className="role-badge">{user.toUpperCase()}</span>
            </div>
          </div>
        </div>

        {/* Main */}
        <div className={`main ${!sidebarOpen ? "expanded" : ""}`}>
          <div className="topbar">
            <button className="icon-btn" onClick={() => setSidebarOpen(o => !o)}>☰</button>
            <div className="topbar-title" style={{ display:"flex", alignItems:"center", gap:8 }}>
              <img src="data:image/png;base64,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" alt="Aurora" style={{ width:24, height:24, objectFit:"contain" }} />
              {titles[page] || "Aurora ERP"}
            </div>
            <div className="topbar-actions">
              <div className="icon-btn" style={{ position: "relative" }} onClick={() => setPage("notifications")}>
                🔔 {unread > 0 && <div className="notif-dot" />}
              </div>
              <div className="icon-btn" onClick={() => showToast(`Logged in as ${user}`, "info")}>👤</div>
            </div>
          </div>

          {renderPage()}
        </div>
      </div>

      <Chatbot />
    </>
  );
}
