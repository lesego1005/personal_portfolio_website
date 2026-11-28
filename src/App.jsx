import React, { useState, useEffect, useLayoutEffect, useMemo } from 'react';
import {
  BarChart3, Brain, Code, Database, Mail, Linkedin, Github, ExternalLink, ArrowRight,
  Menu, X, ChevronRight, Layers, GitBranch, Workflow, ClipboardList,
  PenTool, Camera, Award, Briefcase, MapPin, ArrowUpRight, Lock,
} from 'lucide-react';

/*
  Lesego Radebe, portfolio v2.

  Loading fix, the short version:
  The old build pushed every style into <head> from a useEffect. Effects run
  AFTER the browser paints, so the first frame was naked HTML: oversized icons,
  default fonts, everything stacked. Now the CSS is rendered as a <style> tag
  inside the component itself, so it ships in the very same commit as the
  markup. No naked frame.

  Fonts now load from index.html (preconnect + stylesheet link). The effect
  below is only a safety net in case index.html doesn't have the link yet.
*/

const FONT_HREF =
  'https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Mono:wght@400;500&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,300&display=swap';

const styles = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #F5F3EE;
    --bg-2: #EDEAE3;
    --bg-card: #E8E4DB;
    --bg-nav: rgba(245,243,238,0.92);
    --ink: #0E0D0B;
    --ink-2: #3A3830;
    --ink-3: #6E6A5E;
    --ink-4: #9A968B;
    --accent: #C8491A;
    --accent-green: #007A40;
    --accent-muted: rgba(200,73,26,0.08);
    --accent-glow: rgba(200,73,26,0.15);
    --border: rgba(14,13,11,0.1);
    --border-strong: rgba(14,13,11,0.18);
    --mono: 'DM Mono', ui-monospace, Menlo, monospace;
    --serif: 'DM Serif Display', Georgia, serif;
    --sans: 'DM Sans', system-ui, -apple-system, 'Segoe UI', sans-serif;
    --nav-h: 72px;
    --ease-out: cubic-bezier(0.16,1,0.3,1);
  }

  html { scroll-behavior: smooth; }
  body {
    font-family: var(--sans); background: var(--bg); color: var(--ink);
    overflow-x: hidden; line-height: 1.6;
    -webkit-font-smoothing: antialiased;
  }
  ::selection { background: var(--accent); color: #fff; }
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-thumb { background: var(--accent); border-radius: 2px; }
  a { color: inherit; }
  svg { flex-shrink: 0; }

  .page { position: relative; animation: page-in 0.5s var(--ease-out) both; }
  @keyframes page-in { from { opacity: 0; } to { opacity: 1; } }

  .grain {
    position: fixed; inset: 0; z-index: 0; pointer-events: none; opacity: 0.025;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  }

  /* NAV */
  .nav {
    position: fixed; top: 0; left: 0; right: 0; z-index: 100; height: var(--nav-h);
    background: var(--bg-nav); backdrop-filter: blur(18px) saturate(180%);
    -webkit-backdrop-filter: blur(18px) saturate(180%);
    border-bottom: 1px solid var(--border);
  }
  .nav-inner {
    max-width: 1320px; margin: 0 auto; padding: 0 2.5rem; height: 100%;
    display: flex; align-items: center; justify-content: space-between;
  }
  .nav-logo {
    font-family: var(--mono); font-size: 13px; font-weight: 500; color: var(--ink);
    text-decoration: none; letter-spacing: 0.06em; display: flex; align-items: center; gap: 10px;
  }
  .nav-logo-mark {
    width: 28px; height: 28px; border: 1px solid var(--accent); border-radius: 4px;
    display: flex; align-items: center; justify-content: center;
    font-size: 10px; color: var(--accent); font-weight: 600; position: relative; overflow: hidden;
  }
  .nav-logo-mark::before {
    content: ''; position: absolute; inset: 0; background: var(--accent);
    transform: translateY(100%); transition: transform 0.25s var(--ease-out);
  }
  .nav-logo-mark span { position: relative; z-index: 1; transition: color 0.2s; }
  .nav-logo:hover .nav-logo-mark::before { transform: translateY(0); }
  .nav-logo:hover .nav-logo-mark span { color: #fff; }
  .nav-pill {
    display: flex; align-items: center; gap: 4px; background: var(--bg-card);
    border: 1px solid var(--border-strong); border-radius: 100px; padding: 5px;
  }
  .nav-link {
    font-family: var(--mono); font-size: 12px; letter-spacing: 0.05em; color: var(--ink-3);
    text-decoration: none; padding: 6px 14px; border-radius: 100px; transition: all 0.2s;
  }
  .nav-link:hover { color: var(--ink); background: var(--border); }
  .nav-link.active { color: var(--accent); background: var(--accent-muted); }
  .icon-btn {
    width: 38px; height: 38px; border-radius: 10px; border: 1px solid var(--border-strong);
    background: var(--bg-card); cursor: pointer; color: var(--ink-2);
    display: none; align-items: center; justify-content: center;
  }
  .mobile-menu {
    display: none; position: fixed; top: var(--nav-h); left: 0; right: 0; bottom: 0;
    background: var(--bg); z-index: 99; padding: 1.5rem 2rem; flex-direction: column;
  }
  .mobile-menu.open { display: flex; }
  .mobile-nav-link {
    font-family: var(--serif); font-size: 32px; color: var(--ink-2); text-decoration: none;
    padding: 1rem 0; border-bottom: 1px solid var(--border);
    display: flex; justify-content: space-between; align-items: center;
  }
  .mobile-nav-link:hover { color: var(--accent); }

  /* LAYOUT */
  .container { max-width: 1320px; margin: 0 auto; padding: 0 2.5rem; position: relative; z-index: 1; }
  .section { padding: 7rem 0; position: relative; }
  .section + .section { border-top: 1px solid var(--border); }
  .section-label {
    display: inline-flex; align-items: center; gap: 10px; font-family: var(--mono);
    font-size: 11px; font-weight: 500; letter-spacing: 0.18em; text-transform: uppercase;
    color: var(--accent); margin-bottom: 2.5rem; background: var(--accent-muted);
    border: 1px solid rgba(200,73,26,0.2); padding: 6px 14px; border-radius: 100px;
  }
  .section-label::before {
    content: ''; width: 6px; height: 6px; border-radius: 50%; background: var(--accent);
    animation: pulse 2s ease-in-out infinite;
  }
  @keyframes pulse { 0%,100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.5; transform: scale(1.5); } }
  .h2 {
    font-family: var(--serif); font-size: clamp(36px, 4.4vw, 58px); font-weight: 400;
    line-height: 1.06; color: var(--ink); letter-spacing: -0.01em;
  }
  .h2 em { font-style: italic; color: var(--accent); }
  .lede { font-size: 15px; color: var(--ink-3); max-width: 400px; line-height: 1.7; }
  .section-head {
    display: flex; justify-content: space-between; align-items: flex-end;
    gap: 2rem; flex-wrap: wrap; margin-bottom: 3rem;
  }

  /* HERO */
  .hero { min-height: 100vh; display: flex; align-items: center; padding: calc(var(--nav-h) + 3rem) 0 4rem; }
  .hero-inner { display: grid; grid-template-columns: 1fr 400px; gap: 5rem; align-items: center; }
  .hero-status {
    display: inline-flex; align-items: center; gap: 8px; font-family: var(--mono);
    font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--accent-green);
    background: rgba(0,122,64,0.08); border: 1px solid rgba(0,122,64,0.2);
    padding: 7px 16px; border-radius: 100px; margin-bottom: 2rem;
  }
  .live-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--accent-green); animation: pulse 1.5s ease-in-out infinite; }
  .hero-name {
    font-family: var(--serif); font-size: clamp(56px, 7.5vw, 104px); line-height: 0.92;
    font-weight: 400; color: var(--ink); margin-bottom: 1.75rem; letter-spacing: -0.02em;
  }
  .hero-name em { font-style: italic; color: var(--accent); }
  .hero-roles { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 2rem; }
  .hero-role {
    font-family: var(--mono); font-size: 12px; letter-spacing: 0.06em; color: var(--ink-2);
    text-transform: uppercase; background: var(--bg-card); border: 1px solid var(--border-strong);
    padding: 7px 14px; border-radius: 8px;
  }
  .hero-bio { font-size: 18px; line-height: 1.75; color: var(--ink-2); max-width: 580px; margin-bottom: 2.5rem; }
  .hero-bio strong { color: var(--ink); font-weight: 600; }
  .hero-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 2.5rem; }
  .btn {
    display: inline-flex; align-items: center; gap: 8px; padding: 13px 26px;
    font-family: var(--mono); font-size: 13px; letter-spacing: 0.04em; border-radius: 10px;
    text-decoration: none; cursor: pointer; transition: transform 0.2s, box-shadow 0.2s, background 0.2s, color 0.2s, border-color 0.2s;
  }
  .btn-primary { background: var(--accent); color: #fff; border: 1px solid var(--accent); font-weight: 500; }
  .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 10px 24px var(--accent-glow); }
  .btn-ghost { background: var(--bg-card); color: var(--ink-2); border: 1px solid var(--border-strong); }
  .btn-ghost:hover { border-color: var(--accent); color: var(--accent); background: var(--accent-muted); transform: translateY(-2px); }
  .socials { display: flex; gap: 10px; }
  .social {
    width: 40px; height: 40px; border: 1px solid var(--border-strong); background: var(--bg-card);
    border-radius: 10px; color: var(--ink-3); display: flex; align-items: center; justify-content: center;
    text-decoration: none; transition: all 0.2s;
  }
  .social:hover { border-color: var(--accent); color: var(--accent); background: var(--accent-muted); transform: translateY(-2px); }

  .hero-metrics {
    display: grid; grid-template-columns: repeat(3, 1fr); margin-top: 3.5rem;
    padding-top: 2rem; border-top: 1px solid var(--border);
  }
  .metric { padding: 0 1.75rem; border-right: 1px solid var(--border); }
  .metric:first-child { padding-left: 0; }
  .metric:last-child { border-right: none; }
  .metric-num { font-family: var(--serif); font-size: 48px; line-height: 1; font-style: italic; letter-spacing: -0.03em; }
  .metric-num span { font-size: 26px; color: var(--accent); }
  .metric-label { font-family: var(--mono); font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--ink-4); margin-top: 8px; }

  .hero-panel { background: var(--bg-card); border: 1px solid var(--border-strong); border-radius: 20px; overflow: hidden; position: relative; }
  .hero-photo-wrap { aspect-ratio: 4 / 4.6; background: var(--bg-2); overflow: hidden; }
  .hero-photo { width: 100%; height: 100%; object-fit: cover; object-position: center 20%; display: block; transition: transform 0.6s var(--ease-out), opacity 0.4s; }
  .hero-panel:hover .hero-photo { transform: scale(1.03); }
  .hero-badge {
    position: absolute; top: 1rem; left: 1rem; display: inline-flex; align-items: center; gap: 6px;
    background: rgba(245,243,238,0.9); backdrop-filter: blur(8px); color: var(--ink-2);
    font-family: var(--mono); font-size: 10px; letter-spacing: 0.08em; text-transform: uppercase;
    padding: 6px 12px; border-radius: 100px; border: 1px solid var(--border);
  }
  .hero-panel-foot { padding: 1.25rem 1.5rem; border-top: 1px solid var(--border); }
  .now-label { font-family: var(--mono); font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-4); margin-bottom: 4px; }
  .now-role { font-family: var(--serif); font-size: 22px; font-style: italic; line-height: 1.2; }
  .now-where { font-size: 13px; color: var(--ink-3); margin-top: 2px; }

  /* TICKER */
  .ticker { overflow: hidden; border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); padding: 12px 0; background: var(--bg-2); position: relative; z-index: 1; }
  .ticker-track { display: flex; width: max-content; animation: ticker 40s linear infinite; }
  .ticker:hover .ticker-track { animation-play-state: paused; }
  @keyframes ticker { to { transform: translateX(-50%); } }
  .ticker-item { display: flex; align-items: center; gap: 14px; padding: 0 2rem; white-space: nowrap; font-family: var(--mono); font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--ink-3); }
  .ticker-dot { width: 4px; height: 4px; border-radius: 50%; background: var(--accent); }

  /* ABOUT */
  .about-grid { display: grid; grid-template-columns: 1.05fr 1fr; gap: 6rem; align-items: start; }
  .about-body { font-size: 16px; line-height: 1.85; color: var(--ink-2); margin-top: 2rem; }
  .about-body p + p { margin-top: 1.2rem; }
  .about-body strong { color: var(--ink); font-weight: 600; }
  .lanes { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  .lane {
    background: var(--bg-card); border: 1px solid var(--border); border-radius: 16px; padding: 1.5rem;
    transition: transform 0.3s var(--ease-out), border-color 0.2s; position: relative; overflow: hidden;
  }
  .lane:hover { transform: translateY(-4px); border-color: var(--border-strong); }
  .lane-icon { width: 40px; height: 40px; border-radius: 10px; background: var(--accent-muted); color: var(--accent); display: flex; align-items: center; justify-content: center; margin-bottom: 1rem; }
  .lane-title { font-size: 15px; font-weight: 700; margin-bottom: 6px; }
  .lane-desc { font-size: 13px; color: var(--ink-3); line-height: 1.6; }

  /* PROJECTS */
  .filters { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 2rem; }
  .filter {
    font-family: var(--mono); font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase;
    padding: 8px 14px; border-radius: 100px; border: 1px solid var(--border-strong);
    background: transparent; color: var(--ink-3); cursor: pointer; transition: all 0.2s;
  }
  .filter:hover { color: var(--ink); border-color: var(--ink-3); }
  .filter.on { background: var(--ink); color: var(--bg); border-color: var(--ink); }
  .filter .count { opacity: 0.55; margin-left: 6px; }
  .projects { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
  .project {
    background: var(--bg-card); border: 1px solid var(--border); border-radius: 16px; padding: 1.75rem;
    display: flex; flex-direction: column; text-decoration: none; color: inherit;
    transition: transform 0.35s var(--ease-out), box-shadow 0.35s var(--ease-out), border-color 0.2s;
    animation: card-in 0.45s var(--ease-out) both;
  }
  @keyframes card-in { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
  .project:hover { transform: translateY(-5px); border-color: var(--border-strong); box-shadow: 0 18px 36px rgba(14,13,11,0.08); }
  .project.featured { grid-column: span 2; background: var(--ink); color: var(--bg); border-color: var(--ink); }
  .project.featured .project-desc, .project.featured .project-points li { color: rgba(245,243,238,0.72); }
  .project.featured .chip { background: rgba(245,243,238,0.06); border-color: rgba(245,243,238,0.18); color: rgba(245,243,238,0.8); }
  .project.featured .project-foot { border-color: rgba(245,243,238,0.14); color: rgba(245,243,238,0.6); }
  .project-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; }
  .project-cat { font-family: var(--mono); font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--accent); }
  .project.featured .project-cat { color: #F08A5D; }
  .project-num { font-family: var(--mono); font-size: 11px; color: var(--ink-4); }
  .project-title { font-family: var(--serif); font-size: 24px; line-height: 1.15; margin-bottom: 10px; }
  .project.featured .project-title { font-size: 34px; }
  .project-desc { font-size: 14px; color: var(--ink-3); line-height: 1.65; margin-bottom: 1.25rem; }
  .project-points { list-style: none; display: grid; grid-template-columns: 1fr 1fr; gap: 8px 24px; margin-bottom: 1.5rem; }
  .project-points li { font-size: 13px; line-height: 1.55; padding-left: 16px; position: relative; }
  .project-points li::before { content: '→'; position: absolute; left: 0; color: #F08A5D; }
  .chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: auto; margin-bottom: 1.25rem; }
  .chip { font-family: var(--mono); font-size: 10px; letter-spacing: 0.05em; text-transform: uppercase; padding: 4px 9px; background: var(--bg-2); border: 1px solid var(--border-strong); color: var(--ink-3); border-radius: 6px; }
  .project-foot { display: flex; justify-content: space-between; align-items: center; padding-top: 1rem; border-top: 1px solid var(--border); font-family: var(--mono); font-size: 11px; letter-spacing: 0.06em; color: var(--ink-4); }
  .project-foot .go { display: inline-flex; align-items: center; gap: 4px; color: var(--accent); transition: gap 0.2s; }
  .project:hover .project-foot .go { gap: 8px; }
  .project.featured .project-foot .go { color: #F08A5D; }

  /* SKILLS */
  .skills-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0 3rem; }
  .skill-row { padding: 1.4rem 0; border-top: 1px solid var(--border); display: grid; grid-template-columns: 34px 1fr; gap: 14px; }
  .skill-icon { width: 34px; height: 34px; border-radius: 8px; background: var(--accent-muted); color: var(--accent); display: flex; align-items: center; justify-content: center; }
  .skill-cat { font-family: var(--mono); font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--ink-2); font-weight: 500; margin-bottom: 10px; padding-top: 8px; }
  .pills { display: flex; flex-wrap: wrap; gap: 6px; }
  .pill { font-size: 13px; color: var(--ink-2); padding: 4px 11px; background: var(--bg-2); border: 1px solid var(--border); border-radius: 7px; }

  /* CERTS */
  .certs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
  .cert { background: var(--bg-card); border: 1px solid var(--border); border-radius: 14px; padding: 1.4rem; display: flex; flex-direction: column; gap: 6px; }
  .cert-year { font-family: var(--mono); font-size: 11px; color: var(--accent); letter-spacing: 0.08em; }
  .cert-name { font-size: 15px; font-weight: 600; line-height: 1.35; }
  .cert-issuer { font-size: 13px; color: var(--ink-3); }
  .edu { margin-top: 2.5rem; display: flex; flex-wrap: wrap; gap: 2rem; font-size: 14px; color: var(--ink-2); }
  .edu strong { font-weight: 600; color: var(--ink); }

  /* BEYOND */
  .beyond { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .beyond-card { border-radius: 18px; padding: 2.25rem; border: 1px solid var(--border-strong); text-decoration: none; color: inherit; display: block; transition: transform 0.3s var(--ease-out); }
  .beyond-card:hover { transform: translateY(-4px); }
  .beyond-card.dark { background: #15130F; color: var(--bg); border-color: #15130F; }
  .beyond-card.dark p { color: rgba(245,243,238,0.7); }
  .beyond-card.light { background: var(--bg-card); }
  .beyond-kicker { font-family: var(--mono); font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--accent); display: flex; align-items: center; gap: 8px; margin-bottom: 1rem; }
  .beyond-card h3 { font-family: var(--serif); font-weight: 400; font-size: 32px; line-height: 1.1; margin-bottom: 0.75rem; }
  .beyond-card p { font-size: 14.5px; line-height: 1.7; color: var(--ink-3); }
  .swatches { display: flex; gap: 0; margin-top: 1.5rem; height: 10px; border-radius: 3px; overflow: hidden; }
  .swatches span { flex: 1; }

  /* CONTACT */
  .contact-wrap {
    background: var(--bg-card); border: 1px solid var(--border-strong); border-radius: 24px; padding: 4.5rem;
    display: grid; grid-template-columns: 1fr 1fr; gap: 5rem; align-items: start; position: relative; overflow: hidden;
  }
  .contact-wrap::before { content: ''; position: absolute; top: -220px; right: -220px; width: 520px; height: 520px; border-radius: 50%; background: radial-gradient(circle, var(--accent-glow) 0%, transparent 70%); pointer-events: none; }
  .contact-sub { font-size: 16px; color: var(--ink-2); line-height: 1.75; margin-top: 1.5rem; }
  .tags { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 1.75rem; }
  .tag { font-family: var(--mono); font-size: 11px; letter-spacing: 0.06em; padding: 6px 12px; border: 1px solid var(--border-strong); color: var(--ink-3); border-radius: 8px; text-transform: uppercase; }
  .contact-links { display: flex; flex-direction: column; gap: 12px; position: relative; }
  .clink {
    display: flex; align-items: center; gap: 16px; padding: 1.15rem 1.4rem; background: var(--bg);
    border: 1px solid var(--border); border-radius: 14px; text-decoration: none; color: var(--ink-2);
    transition: transform 0.25s var(--ease-out), border-color 0.2s;
  }
  .clink:hover { border-color: var(--accent); transform: translateX(6px); }
  .clink-icon { width: 42px; height: 42px; border-radius: 10px; background: var(--accent-muted); color: var(--accent); display: flex; align-items: center; justify-content: center; }
  .clink-info { flex: 1; min-width: 0; }
  .clink-label { font-size: 15px; font-weight: 600; color: var(--ink); }
  .clink-value { font-family: var(--mono); font-size: 12px; color: var(--ink-4); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .clink-arrow { color: var(--ink-4); transition: color 0.2s, transform 0.2s; }
  .clink:hover .clink-arrow { color: var(--accent); transform: translate(2px,-2px); }

  /* FOOTER */
  .footer { padding: 2.5rem 0; border-top: 1px solid var(--border); display: flex; justify-content: space-between; flex-wrap: wrap; gap: 1rem; font-family: var(--mono); font-size: 12px; color: var(--ink-4); letter-spacing: 0.05em; }
  .footer-status { display: flex; align-items: center; gap: 8px; }

  /* REVEAL */
  .reveal { opacity: 0; transform: translateY(24px); transition: opacity 0.7s var(--ease-out), transform 0.7s var(--ease-out); }
  .reveal.visible { opacity: 1; transform: none; }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation: none !important; transition: none !important; }
    .reveal { opacity: 1; transform: none; }
  }

  /* RESPONSIVE */
  @media (max-width: 1100px) {
    .hero-inner { grid-template-columns: 1fr; gap: 3rem; }
    .hero-panel { max-width: 420px; }
    .about-grid { grid-template-columns: 1fr; gap: 3rem; }
    .projects { grid-template-columns: 1fr 1fr; }
    .skills-grid { grid-template-columns: 1fr; }
    .certs { grid-template-columns: 1fr 1fr; }
    .contact-wrap { grid-template-columns: 1fr; padding: 3rem 2rem; gap: 2.5rem; }
    .desktop-nav { display: none; }
    .icon-btn { display: flex; }
  }
  @media (max-width: 760px) {
    .container, .nav-inner { padding: 0 1.25rem; }
    .section { padding: 4.5rem 0; }
    .hero { padding-top: calc(var(--nav-h) + 2rem); }
    .hero-bio { font-size: 16.5px; }
    .hero-metrics { grid-template-columns: 1fr 1fr 1fr; }
    .metric { padding: 0 0.75rem; }
    .metric-num { font-size: 36px; }
    .metric-num span { font-size: 20px; }
    .lanes, .projects, .certs, .beyond { grid-template-columns: 1fr; }
    .project.featured { grid-column: span 1; }
    .project.featured .project-title { font-size: 28px; }
    .project-points { grid-template-columns: 1fr; }
    .contact-wrap { padding: 2rem 1.25rem; }
    .footer { flex-direction: column; text-align: center; align-items: center; }
  }
`;

/* ---------- content, straight off the 2026 CV ---------- */

const navLinks = [
  { href: '#about', label: 'About' },
  { href: '#projects', label: 'Projects' },
  { href: '#skills', label: 'Skills' },
  { href: '#contact', label: 'Contact' },
];

const lanes = [
  { icon: <ClipboardList size={18} />, title: 'Business Analysis & Product', desc: 'Requirements sessions, BPMN As-Is / To-Be, user stories with real acceptance criteria, UAT. Product Owner on live Brilliware workstreams.' },
  { icon: <BarChart3 size={18} />, title: 'Data & BI', desc: 'Power BI on Microsoft Fabric, embedded analytics with row-level security, DAX, SQL Server and mirroring.' },
  { icon: <GitBranch size={18} />, title: 'Data Engineering', desc: 'ETL / ELT with Airflow and Kafka, data migration, profiling, validation and lineage. SCD Type 2 when history matters.' },
  { icon: <Brain size={18} />, title: 'Power Platform & AI', desc: 'Power Apps, Power Pages, Power Automate on Dataverse. On the side, RAG chatbots on LangChain, OpenAI and Pinecone.' },
];

// link: null means client work, so there is no public repo to show.
const projects = [
  {
    featured: true, cat: 'AI',
    title: 'Enterprise AI Chatbot Platform',
    desc: 'A RAG chatbot that only answers from uploaded company documents, cites its sources, and says so when the answer isn\'t there. No making things up.',
    points: [
      'Upload, chunking, OpenAI embeddings in Pinecone, similarity retrieval',
      'Configurable system prompt layer to control model behaviour',
      'FastAPI backend, Streamlit chat UI and a doc manager for non-tech users',
      'KPI dashboard: adoption, resolution rate, response time, answer quality',
    ],
    stack: ['Python', 'FastAPI', 'LangChain', 'OpenAI', 'Pinecone', 'Streamlit', 'SQLite', 'Docker'],
    link: null, soon: true, // repo isn't public yet. When it is, add link + linkLabel back.
  },
  {
    cat: 'Data & BI', title: 'GDoH Asset Management Migration',
    desc: 'Migrated a large Gauteng Department of Health asset register into eFacility, with transformation and validation rules, reconciliation and Fabric reporting.',
    stack: ['SQL Server', 'SSMS', 'Fabric', 'Power BI'], link: null, client: 'Brilliware',
  },
  {
    cat: 'Data & BI', title: 'Power BI Fabric Embedded Analytics',
    desc: 'Power BI reports embedded in a client-facing portal through the Embed API, with dynamic row-level security and custom theming.',
    stack: ['Fabric', 'Power BI', 'Embed API', 'RLS'], link: null, client: 'Brilliware',
  },
  {
    cat: 'Power Platform', title: 'Fleet Management Solution',
    desc: 'Demo built for Microsoft. Drivers log incidents from a mobile app and admins see it instantly in Power Apps, users in Power Pages, all on Dataverse.',
    stack: ['Power Apps', 'Power Pages', 'Dataverse', 'React Native'], link: null, client: 'Built for Microsoft',
  },
  {
    cat: 'Power Platform', title: 'IT Ticketing System',
    desc: 'Users log tickets through a Power Pages portal, admins triage in Power Apps, Power Automate handles the routing.',
    stack: ['Power Pages', 'Power Apps', 'Dataverse', 'Power Automate'], link: null, client: 'Brilliware',
  },
  {
    cat: 'Power Platform', title: 'IT Asset Management App',
    desc: 'Canvas app for tracking IT assets, with PowerFX doing the data logic and validation.',
    stack: ['Power Apps', 'PowerFX', 'Canvas'], link: null, client: 'Brilliware',
  },
  {
    cat: 'Engineering', title: 'Eco-Commerce Pipeline & Warehouse',
    desc: 'Retail ETL handling 500+ daily records with SCD Type 2 history, SLA monitoring and ML outlier detection on Kafka streams.',
    stack: ['Airflow', 'Kafka', 'PostgreSQL', 'Scikit-learn'],
    link: 'https://github.com/lesego1005/eco_commerce_warehouse', linkLabel: 'Repo',
  },
  {
    cat: 'Data & BI', title: 'Load Shedding Impact Dashboard',
    desc: 'Quantifies what load shedding actually does to small business sales. ROI-style comparisons, custom visuals, dynamic filters.',
    stack: ['Power BI', 'DAX', 'Power Query'], link: null,
  },
  {
    cat: 'Data & BI', title: 'SQL Analytics: Chinook & Northwind',
    desc: 'Revenue, sales and customer behaviour in pure SQL. CTEs, window functions, annotated and reproducible notebooks.',
    stack: ['PostgreSQL', 'CTEs', 'Window Functions'],
    link: 'https://github.com/lesego1005/northwind_traders_analytics', linkLabel: 'Repo',
  },
  {
    cat: 'Web', title: 'HAUL Logistics Prototype',
    desc: 'Clickable prototype of an on-demand large-item delivery platform for Joburg, with separate customer, driver and admin views.',
    stack: ['HTML', 'CSS', 'JavaScript', 'Figma'], link: null,
  },
  {
    cat: 'Web', title: 'So Exposed Website',
    desc: 'Designed and built the studio site and logo system, then went back and fixed mobile and image weight after launch.',
    stack: ['JavaScript', 'HTML', 'CSS', 'Vercel'],
    link: 'https://soexposed.co.za', linkLabel: 'Live site',
  },
  {
    cat: 'Creative', title: 'Balance DCTL for DaVinci Resolve',
    desc: 'A false-colour tool for checking exposure and balance in Resolve. Part of a growing set of filmic DCTLs, white balance and skin tone next.',
    stack: ['DCTL', 'Colour Science'], link: null,
  },
];

const skills = [
  { cat: 'Business Analysis', icon: <ClipboardList size={15} />, items: ['Requirements', 'BPMN As-Is / To-Be', 'Functional Specs', 'User Stories', 'UAT', 'Stakeholder Engagement'] },
  { cat: 'Product & Agile', icon: <Workflow size={15} />, items: ['Product Ownership', 'Backlog Management', 'Scrum', 'Azure DevOps', 'Jira'] },
  { cat: 'Data & BI', icon: <BarChart3 size={15} />, items: ['Power BI', 'DAX', 'Power Query', 'Microsoft Fabric', 'Row-Level Security', 'SQL Server', 'PostgreSQL', 'Looker Studio'] },
  { cat: 'Data Engineering', icon: <GitBranch size={15} />, items: ['ETL / ELT', 'Apache Airflow', 'Apache Kafka', 'Data Migration', 'Data Lineage', 'SCD Type 2'] },
  { cat: 'AI & ML', icon: <Brain size={15} />, items: ['LangChain', 'RAG', 'OpenAI API', 'Pinecone', 'Embeddings', 'Scikit-learn', 'NLP'] },
  { cat: 'Power Platform', icon: <Layers size={15} />, items: ['Power Apps', 'PowerFX', 'Power Pages', 'Power Automate', 'Dataverse'] },
  { cat: 'Development', icon: <Code size={15} />, items: ['Python', 'SQL', 'C#', 'JavaScript', 'React', 'FastAPI', 'Streamlit', 'WordPress', 'Docker', 'Git'] },
  { cat: 'Design & Enterprise', icon: <PenTool size={15} />, items: ['Figma', 'Wireframes', 'Prototypes', 'Dynamics 365'] },
];

const certs = [
  { name: 'IBM Data Engineering Professional Certificate (16 courses)', issuer: 'IBM / Coursera', year: '2025 to 2026' },
  { name: 'Microsoft Power Platform Fundamentals', issuer: 'Microsoft / Coursera', year: '2025' },
  { name: 'Advanced Data Modeling', issuer: 'Meta / Coursera', year: '2026' },
  { name: 'Python for Data Science, AI & Development', issuer: 'IBM / Coursera', year: '2026' },
  { name: 'Python for Data Visualisation: Matplotlib & Seaborn', issuer: 'Coursera', year: '2026' },
  { name: 'Data Science Certification', issuer: 'ExploreAI & ALX', year: '2024' },
];

const ticker = ['Power BI', 'Microsoft Fabric', 'Power Apps', 'Dataverse', 'SQL Server', 'Apache Airflow', 'Kafka', 'LangChain', 'RAG', 'Python', 'Azure DevOps', 'Dynamics 365', 'Figma', 'DaVinci Resolve'];

const PHOTO_FALLBACK = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='460'%3E%3Crect fill='%23EDEAE3' width='400' height='460'/%3E%3Ctext x='50%25' y='52%25' text-anchor='middle' font-family='Georgia' font-style='italic' font-size='64' fill='%23C8491A'%3ELR%3C/text%3E%3C/svg%3E";

export default function Portfolio() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState('hero');
  const [filter, setFilter] = useState('All');

  // Safety net for fonts. index.html should already have this link.
  useLayoutEffect(() => {
    if (!document.querySelector('link[data-portfolio-fonts]') && !document.querySelector(`link[href^="https://fonts.googleapis.com/css2?family=DM+Serif"]`)) {
      const l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = FONT_HREF;
      l.dataset.portfolioFonts = '';
      document.head.appendChild(l);
    }
  }, []);

  // Fade sections in as they scroll into view.
  useEffect(() => {
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('visible')); return; }
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } }),
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );
    els.forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  // Highlight the nav item for whatever section is on screen.
  useEffect(() => {
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    document.querySelectorAll('section[id]').forEach(s => obs.observe(s));
    return () => obs.disconnect();
  }, []);

  // Lock the page behind the mobile menu.
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  const go = (e, id) => {
    e.preventDefault();
    setMenuOpen(false);
    const el = document.querySelector(id);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 76, behavior: 'smooth' });
  };

  const cats = useMemo(() => {
    const counts = projects.reduce((acc, p) => ({ ...acc, [p.cat]: (acc[p.cat] || 0) + 1 }), {});
    return [['All', projects.length], ...Object.entries(counts)];
  }, []);

  const shown = filter === 'All' ? projects : projects.filter(p => p.cat === filter);

  return (
    <>
      <style>{styles}</style>
      <div className="page">
        <div className="grain" />

        {/* NAV */}
        <nav className="nav">
          <div className="nav-inner">
            <a href="#hero" onClick={e => go(e, '#hero')} className="nav-logo">
              <div className="nav-logo-mark"><span>LR</span></div>
              Lesego Radebe
            </a>
            <div className="nav-pill desktop-nav">
              {navLinks.map(l => (
                <a key={l.href} href={l.href} onClick={e => go(e, l.href)}
                   className={`nav-link ${active === l.href.slice(1) ? 'active' : ''}`}>{l.label}</a>
              ))}
            </div>
            <button className="icon-btn" aria-label="Toggle menu" onClick={() => setMenuOpen(o => !o)}>
              {menuOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </nav>

        <div className={`mobile-menu ${menuOpen ? 'open' : ''}`}>
          {navLinks.map(l => (
            <a key={l.href} href={l.href} onClick={e => go(e, l.href)} className="mobile-nav-link">
              {l.label} <ChevronRight size={22} />
            </a>
          ))}
        </div>

        {/* HERO */}
        <section id="hero" className="hero">
          <div className="container">
            <div className="hero-inner">
              <div>
                <div className="hero-status"><span className="live-dot" /> Open to the right opportunity</div>
                <h1 className="hero-name">Lesego<br /><em>Radebe</em></h1>
                <div className="hero-roles">
                  <span className="hero-role">Business & Data Analyst</span>
                  <span className="hero-role">Data Engineer</span>
                  <span className="hero-role">Power Platform & AI</span>
                </div>
                <p className="hero-bio">
                  I work the whole delivery chain: <strong>gathering requirements</strong>, modelling the process,
                  engineering the data, building the reports and <strong>shipping apps that people actually use</strong>.
                  I'm the one who can talk to the business and the developers in the same meeting.
                </p>
                <div className="hero-actions">
                  <a href="#projects" onClick={e => go(e, '#projects')} className="btn btn-primary">See the work <ArrowRight size={15} /></a>
                </div>
                <div className="socials">
                  <a href="https://www.linkedin.com/in/lesego-radebe-a60b95204" target="_blank" rel="noopener noreferrer" className="social" aria-label="LinkedIn"><Linkedin size={16} /></a>
                  <a href="https://github.com/lesego1005" target="_blank" rel="noopener noreferrer" className="social" aria-label="GitHub"><Github size={16} /></a>
                  <a href="mailto:rlesego6@gmail.com" className="social" aria-label="Email"><Mail size={16} /></a>
                </div>

                <div className="hero-metrics">
                  <div className="metric"><div className="metric-num">3<span>+</span></div><div className="metric-label">Years in data</div></div>
                  <div className="metric"><div className="metric-num">16</div><div className="metric-label">IBM data eng. courses</div></div>
                  <div className="metric"><div className="metric-num">{projects.length}</div><div className="metric-label">Projects below</div></div>
                </div>
              </div>

              <div className="hero-panel">
                <div className="hero-badge"><MapPin size={11} /> Johannesburg, ZA</div>
                <div className="hero-photo-wrap">
                  <img src="/Portrait.jpg" alt="Lesego Radebe" className="hero-photo"
                       width="400" height="460" fetchpriority="high" decoding="async"
                       onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = PHOTO_FALLBACK; }} />
                </div>
                <div className="hero-panel-foot">
                  <div className="now-label">Currently</div>
                  <div className="now-role">Business & Data Analyst</div>
                  <div className="now-where">Brilliware · Fabric, Power Platform, Dynamics 365</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* TICKER */}
        <div className="ticker" aria-hidden="true">
          <div className="ticker-track">
            {[...ticker, ...ticker].map((t, i) => (
              <div key={i} className="ticker-item"><span className="ticker-dot" />{t}</div>
            ))}
          </div>
        </div>

        {/* ABOUT */}
        <section id="about" className="section">
          <div className="container">
            <div className="section-label">About</div>
            <div className="about-grid">
              <div className="reveal">
                <h2 className="h2">Analyst brain,<br /><em>builder's hands</em></h2>
                <div className="about-body">
                  <p>
                    At <strong>Brilliware</strong> I deliver client work across Power BI and Microsoft Fabric, Power Apps,
                    Power Pages and Dataverse, SQL Server data migration, WordPress and Dynamics 365. A lot of the time
                    I'm also the <strong>Product Owner</strong> on the workstream, running the backlog and the sprints.
                  </p>
                  <p>
                    Before that I came through the ExploreAI & ALX data science fellowship and a data engineering
                    internship at CAPACITI, and I've finished all <strong>16 courses of the IBM Data Engineering</strong> certificate.
                  </p>
                  <p>
                    After hours I build AI tools, like a RAG chatbot that refuses to guess, and I run
                    <strong> So Exposed</strong>, my photo and video studio. Same instinct in both: get the detail right.
                  </p>
                </div>
              </div>
              <div className="lanes reveal" style={{ transitionDelay: '0.1s' }}>
                {lanes.map(l => (
                  <div key={l.title} className="lane">
                    <div className="lane-icon">{l.icon}</div>
                    <div className="lane-title">{l.title}</div>
                    <div className="lane-desc">{l.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* PROJECTS */}
        <section id="projects" className="section">
          <div className="container">
            <div className="section-label">Selected Work</div>
            <div className="section-head reveal">
              <h2 className="h2">Things I've<br /><em>built and shipped</em></h2>
              <p className="lede">A mix of client delivery and my own builds. Client work stays private, so those cards don't link anywhere.</p>
            </div>
            <div className="filters" role="tablist">
              {cats.map(([c, n]) => (
                <button key={c} role="tab" aria-selected={filter === c}
                        className={`filter ${filter === c ? 'on' : ''}`} onClick={() => setFilter(c)}>
                  {c}<span className="count">{n}</span>
                </button>
              ))}
            </div>
            <div className="projects" key={filter}>
              {shown.map((p, i) => {
                const Tag = p.link ? 'a' : 'div';
                const linkProps = p.link ? { href: p.link, target: '_blank', rel: 'noopener noreferrer' } : {};
                return (
                  <Tag key={p.title} {...linkProps}
                       className={`project ${p.featured && filter === 'All' ? 'featured' : ''}`}
                       style={{ animationDelay: `${Math.min(i, 8) * 0.04}s` }}>
                    <div className="project-top">
                      <span className="project-cat">{p.cat}</span>
                      <span className="project-num">{String(projects.indexOf(p) + 1).padStart(2, '0')}</span>
                    </div>
                    <h3 className="project-title">{p.title}</h3>
                    <p className="project-desc">{p.desc}</p>
                    {p.points && (
                      <ul className="project-points">{p.points.map(pt => <li key={pt}>{pt}</li>)}</ul>
                    )}
                    <div className="chips">{p.stack.map(s => <span key={s} className="chip">{s}</span>)}</div>
                    <div className="project-foot">
                      {p.link
                        ? <><span>{p.client || 'Personal build'}</span><span className="go">{p.linkLabel} <ArrowUpRight size={13} /></span></>
                        : <><span>{p.client || 'Personal build'}</span><span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>{p.soon ? 'Coming soon' : <><Lock size={11} /> {p.client ? 'Client work' : 'Ask me'}</>}</span></>}
                    </div>
                  </Tag>
                );
              })}
            </div>
          </div>
        </section>

        {/* SKILLS + CERTS */}
        <section id="skills" className="section">
          <div className="container">
            <div className="section-label">Skills & Certifications</div>
            <div className="section-head reveal">
              <h2 className="h2">The<br /><em>toolkit</em></h2>
              <p className="lede">What I reach for day to day. If it's on here, I've used it on real work, not just a tutorial.</p>
            </div>
            <div className="skills-grid reveal">
              {skills.map(s => (
                <div key={s.cat} className="skill-row">
                  <div className="skill-icon">{s.icon}</div>
                  <div>
                    <div className="skill-cat">{s.cat}</div>
                    <div className="pills">{s.items.map(it => <span key={it} className="pill">{it}</span>)}</div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: '5rem' }} className="reveal">
              <div className="section-head" style={{ marginBottom: '2rem' }}>
                <h3 className="h2" style={{ fontSize: 'clamp(28px,3vw,38px)' }}><Award size={26} style={{ color: 'var(--accent)', verticalAlign: '-3px', marginRight: 10 }} />Certifications</h3>
              </div>
              <div className="certs">
                {certs.map(c => (
                  <div key={c.name} className="cert">
                    <span className="cert-year">{c.year}</span>
                    <span className="cert-name">{c.name}</span>
                    <span className="cert-issuer">{c.issuer}</span>
                  </div>
                ))}
              </div>
              <div className="edu">
                <span><strong>BSc Medical Sciences</strong> (80+ credits) · University of Pretoria</span>
                <span><strong>NSC, Bachelor's Pass</strong> · Hoërskool Suiderlig</span>
              </div>
            </div>
          </div>
        </section>

        {/* BEYOND THE DATA */}
        <section className="section">
          <div className="container">
            <div className="section-label">Beyond the data</div>
            <div className="beyond reveal">
              <a className="beyond-card dark" href="https://soexposed.co.za" target="_blank" rel="noopener noreferrer">
                <div className="beyond-kicker"><Camera size={14} /> So Exposed · since 2022</div>
                <h3>I also shoot and grade.</h3>
                <p>Music videos, brand launches, events, product and restaurant content across Joburg and the Vaal. Brief to final grade, all in-house.</p>
                <div className="swatches">
                  {['#1B1A17', '#3B2F26', '#7A4A2E', '#C8491A', '#E3A36B', '#EFD9B4'].map(c => <span key={c} style={{ background: c }} />)}
                </div>
              </a>
              <div className="beyond-card light">
                <div className="beyond-kicker"><Briefcase size={14} /> Colour science</div>
                <h3>Writing my own DCTLs.</h3>
                <p>Built a false-colour Balance tool for DaVinci Resolve to check exposure and balance. White balance and skin tone tools are next on the bench. It's data work too, just with pixels.</p>
              </div>
            </div>
          </div>
        </section>

        {/* CONTACT */}
        <section id="contact" className="section">
          <div className="container">
            <div className="section-label">Get in touch</div>
            <div className="contact-wrap reveal">
              <div>
                <h2 className="h2">Got a problem<br /><em>worth solving?</em></h2>
                <p className="contact-sub">
                  Whether it's a role, a Power Platform build, a messy migration or a dashboard nobody trusts yet,
                  drop me a line. I reply properly, not with a template.
                </p>
                <div className="tags">
                  {['Business Analysis', 'Data & BI', 'Power Platform', 'Data Engineering', 'Johannesburg / Remote'].map(t => <span key={t} className="tag">{t}</span>)}
                </div>
              </div>
              <div className="contact-links">
                {[
                  { icon: <Mail size={18} />, label: 'Email', value: 'rlesego6@gmail.com', href: 'mailto:rlesego6@gmail.com' },
                  { icon: <Linkedin size={18} />, label: 'LinkedIn', value: 'lesego-radebe-a60b95204', href: 'https://www.linkedin.com/in/lesego-radebe-a60b95204' },
                  { icon: <Github size={18} />, label: 'GitHub', value: 'lesego1005', href: 'https://github.com/lesego1005' },
                  { icon: <Camera size={18} />, label: 'So Exposed', value: 'soexposed.co.za', href: 'https://soexposed.co.za' },
                ].map(l => (
                  <a key={l.label} href={l.href} className="clink"
                     {...(l.href.startsWith('mailto') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}>
                    <div className="clink-icon">{l.icon}</div>
                    <div className="clink-info">
                      <div className="clink-label">{l.label}</div>
                      <div className="clink-value">{l.value}</div>
                    </div>
                    <ExternalLink size={15} className="clink-arrow" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        <footer className="container">
          <div className="footer">
            <span>© {new Date().getFullYear()} Lesego Radebe</span>
            <span className="footer-status"><span className="live-dot" /> Johannesburg, ZA · Built by hand, deployed on Vercel</span>
          </div>
        </footer>
      </div>
    </>
  );
}
