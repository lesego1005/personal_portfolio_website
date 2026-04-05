import React, { useState, useEffect, useRef } from 'react';
import { BarChart3, Brain, Code, Database, Mail, Linkedin, Github, ExternalLink, ArrowRight, Download, Menu, X, TrendingUp, Zap, Award, ChevronRight, Activity, Layers, GitBranch, Server, Shield } from 'lucide-react';

const FONTS = `@import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Mono:wght@400;500&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;1,9..40,300&display=swap');`;

const styles = `
  ${FONTS}

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #F5F3EE;
    --bg-2: #EDEAE3;
    --bg-card: #E8E4DB;
    --bg-nav: rgba(245,243,238,0.96);
    --ink: #0E0D0B;
    --ink-2: #3A3830;
    --ink-3: #7A7668;
    --ink-4: #A8A49A;
    --accent: #C8491A;
    --accent-2: #E8671F;
    --accent-green: #007A40;
    --accent-orange: #CC4400;
    --accent-muted: rgba(200,73,26,0.08);
    --accent-glow: rgba(200,73,26,0.15);
    --border: rgba(14,13,11,0.1);
    --border-strong: rgba(14,13,11,0.18);
    --mono: 'DM Mono', monospace;
    --serif: 'DM Serif Display', Georgia, serif;
    --sans: 'DM Sans', system-ui, sans-serif;
    --nav-h: 72px;
    --ease-out: cubic-bezier(0.16,1,0.3,1);
    --ease-spring: cubic-bezier(0.34,1.56,0.64,1);
  }

  html { scroll-behavior: smooth; }

  body {
    font-family: var(--sans);
    background: var(--bg);
    color: var(--ink);
    overflow-x: hidden;
    line-height: 1.6;
  }

  ::selection { background: var(--accent); color: #fff; }

  ::-webkit-scrollbar { width: 3px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--accent); border-radius: 2px; }

  /* ── SUBTLE TEXTURE ── */
  body::before {
    content: '';
    position: fixed; inset: 0; z-index: 0; pointer-events: none;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E");
    opacity: 0.025;
  }

  /* ── GLOW ORBS (subtle for light) ── */
  .orb {
    position: fixed; border-radius: 50%; pointer-events: none; z-index: 0;
    filter: blur(120px); opacity: 0.04;
  }
  .orb-1 { width: 600px; height: 600px; background: var(--accent); top: -200px; right: -100px; }
  .orb-2 { width: 400px; height: 400px; background: var(--accent-green); bottom: 100px; left: -150px; opacity: 0.03; }

  /* ── NAV ── */
  .nav {
    position: fixed; top: 0; left: 0; right: 0; z-index: 100;
    height: var(--nav-h);
    background: var(--bg-nav);
    backdrop-filter: blur(20px) saturate(180%);
    border-bottom: 1px solid var(--border);
  }
  .nav-inner {
    max-width: 1400px; margin: 0 auto; padding: 0 2.5rem;
    height: 100%; display: flex; align-items: center; justify-content: space-between;
  }
  .nav-logo {
    font-family: var(--mono); font-size: 13px; font-weight: 500;
    color: var(--ink); text-decoration: none; letter-spacing: 0.06em;
    display: flex; align-items: center; gap: 10px;
  }
  .nav-logo-mark {
    width: 28px; height: 28px; border: 1px solid var(--accent);
    display: flex; align-items: center; justify-content: center;
    font-size: 10px; color: var(--accent); font-weight: 600;
    letter-spacing: 0; border-radius: 4px;
    position: relative; overflow: hidden;
    transition: background 0.2s;
  }
  .nav-logo-mark::before {
    content: ''; position: absolute; inset: 0;
    background: var(--accent); transform: translateY(100%);
    transition: transform 0.25s var(--ease-out);
  }
  .nav-logo:hover .nav-logo-mark::before { transform: translateY(0); }
  .nav-logo:hover .nav-logo-mark span { color: #fff; position: relative; z-index: 1; }
  .nav-logo-mark span { position: relative; z-index: 1; transition: color 0.2s; }
  .nav-pill {
    display: flex; align-items: center; gap: 6px;
    background: var(--bg-card); border: 1px solid var(--border-strong);
    border-radius: 100px; padding: 6px 6px 6px 16px;
  }
  .nav-link {
    font-family: var(--mono); font-size: 12px; letter-spacing: 0.05em;
    color: var(--ink-3); text-decoration: none; padding: 6px 14px;
    border-radius: 100px; transition: all 0.2s; font-weight: 400;
  }
  .nav-link:hover, .nav-link.active {
    color: var(--ink); background: var(--border-strong);
  }
  .nav-link.active { color: var(--accent); }
  .nav-controls { display: flex; gap: 8px; }
  .icon-btn {
    width: 36px; height: 36px; border-radius: 10px;
    border: 1px solid var(--border-strong); background: var(--bg-card);
    cursor: pointer; color: var(--ink-3);
    display: flex; align-items: center; justify-content: center;
    transition: all 0.2s;
  }
  .icon-btn:hover { border-color: var(--accent); color: var(--accent); background: var(--accent-muted); }
  .hamburger { display: none; }
  .mobile-menu {
    display: none; position: fixed; top: var(--nav-h); left: 0; right: 0; bottom: 0;
    background: var(--bg); z-index: 99; padding: 2rem 2.5rem;
    flex-direction: column; gap: 0; border-top: 1px solid var(--border);
  }
  .mobile-menu.open { display: flex; }
  .mobile-nav-link {
    font-family: var(--sans); font-size: 28px; font-weight: 700;
    color: var(--ink-3); text-decoration: none; letter-spacing: -0.01em;
    padding: 1.25rem 0; border-bottom: 1px solid var(--border);
    transition: color 0.2s; display: flex; justify-content: space-between; align-items: center;
  }
  .mobile-nav-link:hover { color: var(--accent); }

  /* ── LAYOUT ── */
  .container { max-width: 1400px; margin: 0 auto; padding: 0 2.5rem; }
  .section { padding: 8rem 0; position: relative; }
  .section + .section { border-top: 1px solid var(--border); }

  /* ── SECTION LABEL ── */
  .section-label {
    display: inline-flex; align-items: center; gap: 10px;
    font-family: var(--mono); font-size: 11px; font-weight: 500;
    letter-spacing: 0.18em; text-transform: uppercase;
    color: var(--accent); margin-bottom: 3.5rem;
    background: var(--accent-muted);
    border: 1px solid rgba(200,73,26,0.2);
    padding: 6px 14px; border-radius: 100px;
  }
  .section-label::before {
    content: ''; width: 6px; height: 6px; border-radius: 50%;
    background: var(--accent); animation: pulse-dot 2s ease-in-out infinite;
  }
  @keyframes pulse-dot {
    0%,100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.5; transform: scale(1.5); }
  }

  /* ── HERO ── */
  .hero {
    min-height: 100vh; display: flex; align-items: center;
    padding-top: var(--nav-h); position: relative; overflow: hidden;
  }
  .hero-inner {
    display: grid; grid-template-columns: 1fr 440px;
    gap: 5rem; align-items: center; width: 100%; position: relative; z-index: 1;
  }
  .hero-status {
    display: inline-flex; align-items: center; gap: 8px;
    font-family: var(--mono); font-size: 11px; letter-spacing: 0.12em;
    text-transform: uppercase; color: var(--accent-green);
    background: rgba(0,122,64,0.08); border: 1px solid rgba(0,122,64,0.2);
    padding: 7px 16px; border-radius: 100px; margin-bottom: 2rem;
  }
  .status-live { width: 6px; height: 6px; border-radius: 50%; background: var(--accent-green); animation: pulse-dot 1.5s ease-in-out infinite; }
  .hero-name {
    font-family: var(--serif); font-size: clamp(58px, 7.5vw, 108px);
    line-height: 0.92; font-weight: 400; color: var(--ink);
    margin-bottom: 1.5rem; letter-spacing: -0.02em;
  }
  .hero-name em { font-style: italic; }
  .hero-name .accent-word { color: var(--accent); }
  .hero-title-bar {
    display: flex; align-items: center; gap: 14px;
    margin-bottom: 2rem; flex-wrap: wrap;
  }
  .hero-role {
    font-family: var(--mono); font-size: 13px; letter-spacing: 0.08em;
    color: var(--ink-2); text-transform: uppercase;
    background: var(--bg-card); border: 1px solid var(--border-strong);
    padding: 8px 16px; border-radius: 8px;
  }
  .hero-sep { color: var(--ink-4); font-size: 18px; }
  .hero-bio {
    font-size: 18px; line-height: 1.75; color: var(--ink-2);
    max-width: 540px; margin-bottom: 2.5rem; font-weight: 400;
  }
  .hero-bio strong { color: var(--ink); font-weight: 600; }
  .hero-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 3rem; }
  .btn-primary {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 14px 28px; font-size: 13px; font-weight: 600;
    font-family: var(--mono); letter-spacing: 0.04em;
    background: var(--accent); color: #fff;
    border: none; border-radius: 10px; cursor: pointer;
    text-decoration: none; transition: all 0.2s;
    position: relative; overflow: hidden;
  }
  .btn-primary::after {
    content: ''; position: absolute; inset: 0;
    background: rgba(255,255,255,0.15); opacity: 0;
    transition: opacity 0.2s;
  }
  .btn-primary:hover::after { opacity: 1; }
  .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 24px var(--accent-glow); }
  .btn-ghost {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 13px 27px; font-size: 13px; font-weight: 500;
    font-family: var(--mono); letter-spacing: 0.04em;
    background: var(--bg-card); color: var(--ink-2);
    border: 1px solid var(--border-strong); border-radius: 10px;
    cursor: pointer; text-decoration: none; transition: all 0.2s;
  }
  .btn-ghost:hover { border-color: var(--accent); color: var(--accent); background: var(--accent-muted); transform: translateY(-2px); }
  .hero-socials { display: flex; gap: 1rem; }
  .social-link {
    width: 40px; height: 40px; border: 1px solid var(--border-strong);
    background: var(--bg-card); border-radius: 10px; color: var(--ink-3);
    display: flex; align-items: center; justify-content: center;
    text-decoration: none; transition: all 0.2s;
  }
  .social-link:hover { border-color: var(--accent); color: var(--accent); background: var(--accent-muted); transform: translateY(-2px); }

  /* Hero right panel */
  .hero-panel {
    background: var(--bg-card); border: 1px solid var(--border-strong);
    border-radius: 20px; overflow: hidden; position: relative;
  }
  .hero-panel-photo {
    width: 100%; aspect-ratio: 3/3.5; object-fit: cover;
    object-position: center 20%; display: block;
    transition: transform 0.6s var(--ease-out);
  }
  .hero-panel:hover .hero-panel-photo { transform: scale(1.03); }
  .hero-panel-footer {
    padding: 1.25rem 1.5rem;
    border-top: 1px solid var(--border);
    display: grid; grid-template-columns: 1fr 1fr;
    gap: 1rem;
  }
  .panel-stat { text-align: center; }
  .panel-stat-num {
    font-family: var(--serif); font-size: 30px; line-height: 1;
    color: var(--ink); font-weight: 400; letter-spacing: -0.02em;
    font-style: italic;
  }
  .panel-stat-label {
    font-family: var(--mono); font-size: 10px; letter-spacing: 0.12em;
    text-transform: uppercase; color: var(--ink-4); margin-top: 3px;
  }
  .panel-stat + .panel-stat { border-left: 1px solid var(--border); }
  .hero-panel-badge {
    position: absolute; top: 1rem; right: 1rem;
    background: var(--accent-green); color: #fff;
    font-family: var(--mono); font-size: 10px; font-weight: 600;
    letter-spacing: 0.08em; text-transform: uppercase;
    padding: 6px 12px; border-radius: 100px;
  }

  /* Hero metrics strip */
  .hero-metrics {
    display: grid; grid-template-columns: repeat(3,1fr);
    gap: 0; margin-top: 3.5rem; padding: 2rem 0;
    border-top: 1px solid var(--border);
    position: relative;
  }
  .metric-item {
    padding: 0 2rem; border-right: 1px solid var(--border);
  }
  .metric-item:first-child { padding-left: 0; }
  .metric-item:last-child { border-right: none; }
  .metric-num {
    font-family: var(--serif); font-size: 52px; line-height: 1;
    color: var(--ink); letter-spacing: -0.03em; font-style: italic;
    font-weight: 400;
  }
  .metric-suffix { font-size: 28px; color: var(--accent); }
  .metric-label {
    font-family: var(--mono); font-size: 10px; letter-spacing: 0.12em;
    text-transform: uppercase; color: var(--ink-4); margin-top: 6px;
  }

  /* ── ABOUT ── */
  .about-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 7rem; align-items: start; }
  .about-heading {
    font-family: var(--serif); font-size: clamp(38px, 4.5vw, 60px);
    line-height: 1.08; color: var(--ink); font-weight: 400; margin-bottom: 2rem;
  }
  .about-heading em { font-style: italic; color: var(--accent); }
  .about-body { font-size: 16px; line-height: 1.85; color: var(--ink-2); font-weight: 400; }
  .about-body p + p { margin-top: 1.25rem; }
  .about-body strong { color: var(--ink); font-weight: 600; }
  .about-certs {
    margin-top: 2.5rem; display: flex; flex-direction: column; gap: 10px;
  }
  .cert-row {
    display: flex; align-items: center; gap: 12px;
    padding: 12px 16px; background: var(--bg-card);
    border: 1px solid var(--border); border-radius: 10px;
    font-size: 13px; color: var(--ink-2);
    transition: all 0.2s;
  }
  .cert-row:hover { border-color: var(--accent); color: var(--ink); }
  .cert-icon { color: var(--accent); flex-shrink: 0; }
  .cert-name { flex: 1; font-weight: 500; }
  .cert-badge {
    font-family: var(--mono); font-size: 10px; letter-spacing: 0.06em;
    text-transform: uppercase; color: var(--accent-green);
    background: rgba(0,122,64,0.08); border: 1px solid rgba(0,122,64,0.2);
    padding: 3px 8px; border-radius: 6px;
  }
  .about-highlights { display: flex; flex-direction: column; gap: 1.25rem; }
  .highlight-card {
    background: var(--bg-card); border: 1px solid var(--border);
    border-radius: 16px; padding: 1.75rem;
    display: flex; gap: 1.25rem; align-items: flex-start;
    transition: all 0.3s var(--ease-out);
    position: relative; overflow: hidden;
  }
  .highlight-card::before {
    content: ''; position: absolute; left: 0; top: 0; bottom: 0;
    width: 3px; background: var(--accent); border-radius: 0 2px 2px 0;
    transform: scaleY(0); transition: transform 0.3s var(--ease-out);
    transform-origin: bottom;
  }
  .highlight-card:hover::before { transform: scaleY(1); }
  .highlight-card:hover { border-color: var(--border-strong); transform: translateX(4px); }
  .highlight-icon {
    width: 42px; height: 42px; border-radius: 10px;
    background: var(--accent-muted); color: var(--accent);
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .highlight-title { font-size: 15px; font-weight: 700; color: var(--ink); margin-bottom: 5px; }
  .highlight-desc { font-size: 13px; color: var(--ink-3); line-height: 1.6; }

  /* ── PROJECTS ── */
  .projects-intro {
    display: flex; justify-content: space-between; align-items: flex-end;
    margin-bottom: 3rem; flex-wrap: wrap; gap: 2rem;
  }
  .projects-heading {
    font-family: var(--serif); font-size: clamp(38px, 4vw, 56px);
    font-weight: 400; line-height: 1.05; color: var(--ink);
  }
  .projects-heading em { font-style: italic; color: var(--accent); }
  .projects-subtext { font-size: 14px; color: var(--ink-3); max-width: 320px; line-height: 1.6; }
  .projects-grid { display: grid; grid-template-columns: repeat(12, 1fr); gap: 16px; }
  .project-card {
    background: var(--bg-card); border: 1px solid var(--border);
    border-radius: 16px; overflow: hidden; cursor: pointer;
    text-decoration: none; display: block;
    transition: all 0.35s var(--ease-out);
    position: relative;
  }
  .project-card:hover { border-color: var(--border-strong); transform: translateY(-6px); box-shadow: 0 20px 40px rgba(0,0,0,0.12); }
  .pc-1 { grid-column: span 7; }
  .pc-2 { grid-column: span 5; }
  .pc-3 { grid-column: span 5; }
  .pc-4 { grid-column: span 7; }
  .pc-5 { grid-column: span 12; }
  .project-img-wrap { position: relative; overflow: hidden; height: 220px; }
  .pc-5 .project-img-wrap { height: 200px; }
  .project-img {
    width: 100%; height: 100%; object-fit: cover;
    transition: transform 0.6s var(--ease-out); display: block;
  }
  .project-card:hover .project-img { transform: scale(1.06); }
  .project-overlay-grad {
    position: absolute; inset: 0;
    background: linear-gradient(to bottom, transparent 40%, rgba(247,245,240,0.5));
  }
  .project-num-badge {
    position: absolute; top: 14px; left: 14px;
    font-family: var(--mono); font-size: 10px; letter-spacing: 0.1em;
    padding: 5px 12px; border-radius: 100px;
    background: rgba(255,255,255,0.8); backdrop-filter: blur(8px);
    border: 1px solid var(--border); color: var(--ink-3);
  }
  .project-ext-link {
    position: absolute; top: 14px; right: 14px;
    width: 34px; height: 34px; border-radius: 10px;
    background: rgba(255,255,255,0.8); backdrop-filter: blur(8px);
    border: 1px solid var(--border); color: var(--ink-3);
    display: flex; align-items: center; justify-content: center;
    opacity: 0; transform: translateY(-6px);
    transition: all 0.3s var(--ease-out);
  }
  .project-card:hover .project-ext-link { opacity: 1; transform: translateY(0); }
  .project-body { padding: 1.5rem; }
  .project-title {
    font-family: var(--serif); font-size: 21px; font-weight: 400;
    color: var(--ink); margin-bottom: 8px; line-height: 1.2;
    font-style: italic;
  }
  .project-desc { font-size: 13px; color: var(--ink-3); line-height: 1.65; margin-bottom: 1.25rem; }
  .project-techs { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 1rem; }
  .tech-chip {
    font-family: var(--mono); font-size: 10px; letter-spacing: 0.05em;
    padding: 4px 10px; background: var(--bg-2);
    border: 1px solid var(--border-strong); color: var(--ink-3);
    border-radius: 6px; text-transform: uppercase;
    transition: all 0.2s;
  }
  .project-card:hover .tech-chip { border-color: var(--accent); color: var(--accent); }
  .project-metrics-row { display: flex; gap: 1rem; flex-wrap: wrap; }
  .p-metric {
    font-family: var(--mono); font-size: 11px; color: var(--ink-4);
    letter-spacing: 0.06em; display: flex; align-items: center; gap: 5px;
  }
  .p-metric-dot { width: 4px; height: 4px; border-radius: 50%; background: var(--accent-green); }

  /* ── SKILLS ── */
  .skills-two-col { display: grid; grid-template-columns: 380px 1fr; gap: 6rem; align-items: start; }
  .skills-heading {
    font-family: var(--serif); font-size: clamp(36px, 4vw, 52px);
    font-weight: 400; line-height: 1.1; color: var(--ink);
    margin-bottom: 1.5rem;
  }
  .skills-heading em { font-style: italic; color: var(--accent); }
  .skills-subtext { font-size: 14px; color: var(--ink-3); line-height: 1.7; margin-bottom: 2rem; }
  .skills-cta {
    display: inline-flex; align-items: center; gap: 8px;
    font-family: var(--mono); font-size: 12px; letter-spacing: 0.05em;
    color: var(--accent); text-decoration: none;
    border-bottom: 1px solid var(--accent); padding-bottom: 2px;
    transition: gap 0.2s;
  }
  .skills-cta:hover { gap: 12px; }
  .skills-grid { display: flex; flex-direction: column; gap: 0; }
  .skill-row {
    display: grid; grid-template-columns: 200px 1fr;
    gap: 1.5rem; align-items: center;
    padding: 1.5rem 1.5rem;
    border-bottom: 1px solid var(--border);
    transition: all 0.2s; border-radius: 12px;
  }
  .skill-row:first-child { border-top: 1px solid var(--border); }
  .skill-row:hover { background: var(--bg-card); }
  .skill-row-left { display: flex; align-items: center; gap: 10px; }
  .skill-row-icon {
    width: 32px; height: 32px; border-radius: 8px;
    background: var(--accent-muted); color: var(--accent);
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    transition: transform 0.2s;
  }
  .skill-row:hover .skill-row-icon { transform: rotate(-5deg) scale(1.1); }
  .skill-row-cat {
    font-family: var(--mono); font-size: 11px; letter-spacing: 0.1em;
    text-transform: uppercase; color: var(--ink-3); font-weight: 500;
  }
  .skill-pills { display: flex; flex-wrap: wrap; gap: 8px; }
  .skill-pill {
    font-size: 13px; color: var(--ink-2); font-weight: 500;
    padding: 5px 12px; background: var(--bg-2);
    border: 1px solid var(--border); border-radius: 8px;
    transition: all 0.2s;
  }
  .skill-row:hover .skill-pill { border-color: var(--border-strong); color: var(--ink); }

  /* ── CONTACT ── */
  .contact-wrap {
    background: var(--bg-card); border: 1px solid var(--border-strong);
    border-radius: 24px; padding: 5rem;
    display: grid; grid-template-columns: 1fr 1fr; gap: 6rem;
    align-items: start; position: relative; overflow: hidden;
  }
  .contact-wrap::before {
    content: ''; position: absolute; top: -200px; right: -200px;
    width: 500px; height: 500px; border-radius: 50%;
    background: radial-gradient(circle, var(--accent-glow) 0%, transparent 70%);
    pointer-events: none;
  }
  .contact-heading {
    font-family: var(--serif); font-size: clamp(38px, 4.5vw, 64px);
    font-weight: 400; line-height: 1.05; color: var(--ink);
    margin-bottom: 1.5rem;
  }
  .contact-heading em { font-style: italic; color: var(--accent); display: block; }
  .contact-subtext { font-size: 16px; color: var(--ink-2); line-height: 1.75; font-weight: 400; margin-bottom: 2rem; }
  .contact-tag-row { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 1.5rem; }
  .contact-tag {
    font-family: var(--mono); font-size: 11px; letter-spacing: 0.06em;
    padding: 6px 14px; border: 1px solid var(--border-strong);
    color: var(--ink-3); border-radius: 8px; text-transform: uppercase;
    transition: all 0.2s;
  }
  .contact-tag:hover { border-color: var(--accent); color: var(--accent); }
  .contact-links { display: flex; flex-direction: column; gap: 12px; }
  .contact-link-card {
    display: flex; align-items: center; gap: 16px;
    padding: 1.25rem 1.5rem;
    background: var(--bg); border: 1px solid var(--border);
    border-radius: 14px; text-decoration: none; color: var(--ink-2);
    transition: all 0.25s var(--ease-out);
    position: relative; overflow: hidden;
  }
  .contact-link-card::after {
    content: ''; position: absolute; left: 0; top: 0; bottom: 0;
    width: 3px; background: var(--accent);
    transform: scaleY(0); transition: transform 0.25s var(--ease-out);
    transform-origin: bottom;
  }
  .contact-link-card:hover::after { transform: scaleY(1); }
  .contact-link-card:hover { border-color: var(--accent); color: var(--ink); transform: translateX(6px); }
  .clc-icon {
    width: 42px; height: 42px; border-radius: 10px;
    background: var(--accent-muted); color: var(--accent);
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .clc-info { flex: 1; }
  .clc-label { font-size: 15px; font-weight: 600; color: var(--ink); margin-bottom: 3px; }
  .clc-value { font-family: var(--mono); font-size: 12px; color: var(--ink-4); letter-spacing: 0.04em; }
  .clc-arrow { color: var(--ink-4); transition: all 0.2s; }
  .contact-link-card:hover .clc-arrow { color: var(--accent); transform: translate(2px, -2px); }

  /* ── FOOTER ── */
  .footer-inner {
    padding: 2.5rem 0; border-top: 1px solid var(--border);
    display: flex; align-items: center; justify-content: space-between;
    flex-wrap: wrap; gap: 1rem;
  }
  .footer-left { font-family: var(--mono); font-size: 12px; color: var(--ink-4); letter-spacing: 0.05em; }
  .footer-status { display: flex; align-items: center; gap: 8px; }
  .footer-status-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--accent-green); animation: pulse-dot 2s ease-in-out infinite; }
  .footer-status-text { font-family: var(--mono); font-size: 12px; color: var(--ink-4); letter-spacing: 0.05em; }

  /* ── REVEAL ── */
  .reveal { opacity: 0; transform: translateY(28px); transition: opacity 0.75s var(--ease-out), transform 0.75s var(--ease-out); }
  .reveal.visible { opacity: 1; transform: none; }

  /* ── TICKER ── */
  .ticker-wrap {
    overflow: hidden; border-top: 1px solid var(--border);
    border-bottom: 1px solid var(--border);
    padding: 12px 0; margin: 0;
    background: var(--bg-2);
  }
  .ticker-track {
    display: flex; gap: 0;
    animation: ticker 28s linear infinite;
    width: max-content;
  }
  .ticker-track:hover { animation-play-state: paused; }
  @keyframes ticker { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
  .ticker-item {
    display: flex; align-items: center; gap: 14px;
    padding: 0 2.5rem; white-space: nowrap;
    font-family: var(--mono); font-size: 11px; letter-spacing: 0.1em;
    text-transform: uppercase; color: var(--ink-4);
  }
  .ticker-dot { width: 4px; height: 4px; border-radius: 50%; background: var(--accent); flex-shrink: 0; }

  /* ── RESPONSIVE ── */
  @media (max-width: 1100px) {
    .hero-inner { grid-template-columns: 1fr; }
    .hero-panel { display: none; }
    .about-grid { grid-template-columns: 1fr; gap: 3.5rem; }
    .pc-1, .pc-2, .pc-3, .pc-4, .pc-5 { grid-column: span 12; }
    .project-img-wrap { height: 200px; }
    .skills-two-col { grid-template-columns: 1fr; gap: 3rem; }
    .contact-wrap { padding: 3rem 2rem; grid-template-columns: 1fr; gap: 3rem; }
    .hamburger { display: flex; }
    .desktop-nav { display: none; }
    .hero-metrics { grid-template-columns: repeat(3,1fr); }
  }

  @media (max-width: 700px) {
    .container { padding: 0 1.5rem; }
    .section { padding: 5rem 0; }
    .hero-metrics { grid-template-columns: 1fr 1fr; gap: 1.5rem; }
    .metric-item { padding: 0; border-right: none; }
    .hero-actions { flex-direction: column; }
    .btn-primary, .btn-ghost { justify-content: center; }
    .contact-wrap { padding: 2rem 1.5rem; }
    .footer-inner { flex-direction: column; text-align: center; }
  }

  @media (max-width: 480px) {
    .nav-inner { padding: 0 1.5rem; }
    .nav-pill { display: none; }
  }
`;

export default function Portfolio() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const styleRef = useRef(null);

  useEffect(() => {
    if (!styleRef.current) {
      const el = document.createElement('style');
      el.textContent = styles;
      document.head.appendChild(el);
      styleRef.current = el;
    }
  }, []);

  useEffect(() => {
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); }),
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );
    document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) setActiveSection(e.target.id); }),
      { threshold: 0.35 }
    );
    document.querySelectorAll('section[id]').forEach(s => obs.observe(s));
    return () => obs.disconnect();
  }, []);

  const smoothScroll = (e, id) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const el = document.querySelector(id);
    if (el) window.scrollTo({ top: el.offsetTop - 80, behavior: 'smooth' });
  };

  const navLinks = [
    { href: '#about', label: 'About' },
    { href: '#projects', label: 'Projects' },
    { href: '#skills', label: 'Skills' },
    { href: '#contact', label: 'Contact' },
  ];

  const projects = [
    {
      id: 1, span: 'pc-1',
      title: "NYC Airbnb Data Analysis",
      description: "Analysed 49K NYC Airbnb listings with Python to uncover key factors driving rental prices and neighbourhood trends across all 5 boroughs.",
      technologies: ["Python", "Pandas", "Scikit-learn", "Seaborn", "NumPy"],
      metrics: ["49K Listings", "5 Boroughs", "$105 Median Price"],
      image: "nyc.png",
      link: "https://github.com/lesego1005/NYC-Airbnb-Analysis"
    },
    {
      id: 2, span: 'pc-2',
      title: "Music Store Analytics",
      description: "Pure SQL analysis of a digital music store: KPIs, top markets, genre demand, artist revenue, and customer LTV.",
      technologies: ["SQL", "SQLite", "Jupyter", "JupySQL"],
      metrics: ["11 Tables", "20+ KPIs"],
      image: "music analysis.png",
      link: "https://github.com/lesego1005/Music-store-analytics-SQL-project"
    },
    {
      id: 3, span: 'pc-3',
      title: "Northwind Traders Analytics",
      description: "SQL-only analysis of the Northwind trading company: KPIs, revenue trends, product performance, and customer segmentation.",
      technologies: ["SQL", "SQLite", "Jupyter", "JupySQL"],
      metrics: ["12 Tables", "25+ KPIs"],
      image: "SQL3.png",
      link: "https://github.com/lesego1005/northwind_traders_analytics"
    },
    {
      id: 4, span: 'pc-4',
      title: "Student Records Management System",
      description: "End-to-end relational database for student records with Python ETL scripts, CRUD CLI tool, and automated CSV/PDF reporting.",
      technologies: ["Python", "PostgreSQL", "Pandas", "SQLAlchemy"],
      metrics: ["Full ETL", "CRUD CLI", "Automated Reports"],
      image: "pipeline.png",
      link: "https://github.com/lesego1005/Student_Records_Management_System"
    },
    {
      id: 5, span: 'pc-5',
      title: "Eco-Commerce Data Warehouse",
      description: "Production-grade retail ETL pipeline processing 100–500+ daily records with automated incremental loads, full historical tracking, SLA compliance, ML-based outlier detection, and sustainability metrics.",
      technologies: ["PostgreSQL", "Python", "Apache Airflow", "Scikit-learn", "Docker", "Azure Blob"],
      metrics: ["Cloud ETL", "SCD Type 2", "SLA Compliant", "Real-time Streaming"],
      image: "Chatbot project.png",
      link: "https://github.com/lesego1005/eco_commerce_warehouse"
    }
  ];

  const skills = [
    { cat: "Programming", icon: <Code size={15} />, items: ["Python", "SQL", "Bash"] },
    { cat: "Data Engineering", icon: <GitBranch size={15} />, items: ["Apache Airflow", "PostgreSQL", "ETL Pipelines", "SCD Type 2"] },
    { cat: "Cloud & DevOps", icon: <Server size={15} />, items: ["AWS S3", "Azure Blob", "Docker", "Git", "Linux"] },
    { cat: "Visualisation", icon: <BarChart3 size={15} />, items: ["Power BI", "Matplotlib", "Seaborn"] },
    { cat: "Statistics & ML", icon: <Activity size={15} />, items: ["Hypothesis Testing", "Regression", "Classification", "Outlier Detection"] },
  ];

  const highlights = [
    { icon: <TrendingUp size={17} />, title: "Results-First Mindset", desc: "Every pipeline, model, and dashboard I build is anchored in clear business KPIs — not just technical outputs, but decisions that move the needle." },
    { icon: <Layers size={17} />, title: "Full Data Lifecycle Ownership", desc: "From raw ingestion and cloud ETL to automated orchestration, warehousing, and interactive dashboards — I own every layer." },
    { icon: <Shield size={17} />, title: "Production-Grade Quality", desc: "SLA compliance, data quality validation, SCD Type 2 tracking, and incremental loads — I build systems that don't break in prod." },
    { icon: <Award size={17} />, title: "Cross-Domain Experience", desc: "Real-estate analytics, retail data warehousing, music KPIs, student records — I adapt analytical thinking to any business context." },
  ];

  const tickerItems = [
    "Apache Airflow", "PostgreSQL", "Python", "Docker", "AWS S3", "Azure Blob",
    "ETL Pipelines", "Power BI", "Scikit-learn", "SQL", "Data Warehousing", "SCD Type 2",
    "Apache Airflow", "PostgreSQL", "Python", "Docker", "AWS S3", "Azure Blob",
    "ETL Pipelines", "Power BI", "Scikit-learn", "SQL", "Data Warehousing", "SCD Type 2",
  ];

  return (
    <div style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      <div className="orb orb-1" />
      <div className="orb orb-2" />

      {/* NAV */}
      <nav className="nav">
        <div className="nav-inner">
          <a href="#hero" onClick={e => smoothScroll(e, '#hero')} className="nav-logo">
            <div className="nav-logo-mark"><span>LR</span></div>
            Lesego Radebe
          </a>
          <div className="nav-pill desktop-nav">
            {navLinks.map(l => (
              <a key={l.href} href={l.href} onClick={e => smoothScroll(e, l.href)}
                 className={`nav-link ${activeSection === l.href.slice(1) ? 'active' : ''}`}>
                {l.label}
              </a>
            ))}
          </div>
          <div className="nav-controls">
            <button className="icon-btn hamburger" onClick={() => setMobileMenuOpen(o => !o)}>
              {mobileMenuOpen ? <X size={15} /> : <Menu size={15} />}
            </button>
          </div>
        </div>
      </nav>

      <div className={`mobile-menu ${mobileMenuOpen ? 'open' : ''}`}>
        {navLinks.map(l => (
          <a key={l.href} href={l.href} onClick={e => smoothScroll(e, l.href)} className="mobile-nav-link">
            {l.label} <ChevronRight size={20} />
          </a>
        ))}
      </div>

      {/* HERO */}
      <section id="hero" className="hero">
        <div className="container" style={{ position: 'relative', zIndex: 1, width: '100%' }}>
          <div className="hero-inner">
            <div>
              <div className="hero-status">
                <span className="status-live" /> Open to opportunities
              </div>
              <h1 className="hero-name">
                Lesego<br />
                <em><span className="accent-word">Radebe</span></em>
              </h1>
              <div className="hero-title-bar">
                <div className="hero-role">Data Engineer</div>
                <span className="hero-sep">·</span>
                <div className="hero-role">Analytics Professional</div>
              </div>
              <p className="hero-bio">
                I design and build <strong>production-grade ETL pipelines</strong> and cloud data systems that transform raw, messy data into <strong>reliable, analytics-ready assets</strong> — enabling faster, smarter decisions at every level of the organisation.
              </p>
              <div className="hero-actions">
                <a href="#contact" onClick={e => smoothScroll(e, '#contact')} className="btn-primary">
                  Let's Talk <ArrowRight size={15} />
                </a>
                <a href="#projects" onClick={e => smoothScroll(e, '#projects')} className="btn-ghost">
                  View Projects
                </a>
                <a href="/CV.pdf" download className="btn-ghost">
                  <Download size={13} /> Resume
                </a>
              </div>
              <div className="hero-socials">
                <a href="https://www.linkedin.com/in/lesego-radebe-a60b95204" target="_blank" rel="noopener noreferrer" className="social-link" title="LinkedIn">
                  <Linkedin size={16} />
                </a>
                <a href="https://github.com/lesego1005" target="_blank" rel="noopener noreferrer" className="social-link" title="GitHub">
                  <Github size={16} />
                </a>
                <a href="mailto:rlesego6@gmail.com" className="social-link" title="Email">
                  <Mail size={16} />
                </a>
              </div>

              <div className="hero-metrics">
                {[
                  { num: '1', suf: '+', label: 'Years Experience' },
                  { num: '15', suf: '+', label: 'Projects Shipped' },
                  { num: '12', suf: '+', label: 'Technologies' },
                ].map(s => (
                  <div key={s.label} className="metric-item">
                    <div className="metric-num">{s.num}<span className="metric-suffix">{s.suf}</span></div>
                    <div className="metric-label">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="hero-panel">
              <div className="hero-panel-badge">Available Now</div>
              <img
                src="Portrait.jpg"
                alt="Lesego Radebe"
                className="hero-panel-photo"
                onError={e => { e.target.style.background = 'var(--bg-2)'; e.target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='440' height='520'%3E%3Crect fill='%23E8E4DB' width='440' height='520'/%3E%3C/svg%3E"; }}
              />
              <div className="hero-panel-footer">
                <div className="panel-stat">
                  <div className="panel-stat-num">500+</div>
                  <div className="panel-stat-label">Daily Records Processed</div>
                </div>
                <div className="panel-stat">
                  <div className="panel-stat-num">99%</div>
                  <div className="panel-stat-label">Pipeline Uptime</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TICKER */}
      <div className="ticker-wrap">
        <div className="ticker-track">
          {tickerItems.map((item, i) => (
            <div key={i} className="ticker-item">
              <span className="ticker-dot" />
              {item}
            </div>
          ))}
        </div>
      </div>

      {/* ABOUT */}
      <section id="about" className="section">
        <div className="container">
          <div className="section-label">About Me</div>
          <div className="about-grid">
            <div className="reveal">
              <h2 className="about-heading">
                Turning data into<br />
                <em>competitive edge</em>
              </h2>
              <div className="about-body">
                <p>
                  I'm a <strong>data engineer</strong> with hands-on experience designing, building, and maintaining production-grade ETL pipelines and cloud-based data systems. With expertise in <strong>Python, SQL, Apache Airflow, and Docker</strong>, I help organisations transform raw data into reliable, analytics-ready assets.
                </p>
                <p>
                  My approach combines <strong>rigorous data quality validation</strong> with automated workflow orchestration to tackle real-world challenges across data warehousing, cloud integration, and operational reliability at scale.
                </p>
                <p>
                  I don't just build pipelines — I build systems that stakeholders <strong>trust and act on</strong>.
                </p>
              </div>
              <div className="about-certs">
                {[
                  { icon: <Database size={14} />, name: "PostgreSQL & SQL Databases", badge: "Proficient" },
                  { icon: <Server size={14} />, name: "Apache Airflow Orchestration", badge: "Proficient" },
                  { icon: <Layers size={14} />, name: "Cloud ETL (AWS / Azure)", badge: "Proficient" },
                  { icon: <BarChart3 size={14} />, name: "Power BI Analytics", badge: "Proficient" },
                ].map(c => (
                  <div key={c.name} className="cert-row">
                    <span className="cert-icon">{c.icon}</span>
                    <span className="cert-name">{c.name}</span>
                    <span className="cert-badge">{c.badge}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="about-highlights reveal" style={{ transitionDelay: '0.15s' }}>
              {highlights.map(h => (
                <div key={h.title} className="highlight-card">
                  <div className="highlight-icon">{h.icon}</div>
                  <div>
                    <div className="highlight-title">{h.title}</div>
                    <div className="highlight-desc">{h.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PROJECTS */}
      <section id="projects" className="section">
        <div className="container">
          <div className="section-label">Featured Work</div>
          <div className="projects-intro reveal">
            <h2 className="projects-heading">
              Projects that<br /><em>deliver results</em>
            </h2>
            <p className="projects-subtext">
              Each project is production-oriented, built with real constraints, real data, and real business outcomes in mind.
            </p>
          </div>
          <div className="projects-grid reveal" style={{ transitionDelay: '0.1s' }}>
            {projects.map((p, i) => (
              <a key={p.id} href={p.link} target="_blank" rel="noopener noreferrer"
                 className={`project-card ${p.span}`}>
                <div className="project-img-wrap">
                  <img src={p.image} alt={p.title} className="project-img"
                    onError={e => { e.target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='400'%3E%3Crect fill='%23E8E4DB' width='800' height='400'/%3E%3C/svg%3E"; }}
                  />
                  <div className="project-overlay-grad" />
                  <div className="project-num-badge">0{i + 1} / 0{projects.length}</div>
                  <div className="project-ext-link"><ExternalLink size={13} /></div>
                </div>
                <div className="project-body">
                  <h3 className="project-title">{p.title}</h3>
                  <p className="project-desc">{p.description}</p>
                  <div className="project-techs">
                    {p.technologies.slice(0, p.span === 'pc-5' ? 6 : 4).map(t => (
                      <span key={t} className="tech-chip">{t}</span>
                    ))}
                  </div>
                  <div className="project-metrics-row">
                    {p.metrics.map(m => (
                      <span key={m} className="p-metric">
                        <span className="p-metric-dot" /> {m}
                      </span>
                    ))}
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* SKILLS */}
      <section id="skills" className="section">
        <div className="container">
          <div className="section-label">Technical Skills</div>
          <div className="skills-two-col">
            <div className="reveal">
              <h2 className="skills-heading">
                A complete<br /><em>data toolkit</em>
              </h2>
              <p className="skills-subtext">
                From raw ingestion and transformation to cloud deployment and interactive visualisation — I cover the full data engineering lifecycle.
              </p>
              <a href="https://github.com/lesego1005" target="_blank" rel="noopener noreferrer" className="skills-cta">
                View all projects on GitHub <ArrowRight size={13} />
              </a>
            </div>
            <div className="skills-grid reveal" style={{ transitionDelay: '0.1s' }}>
              {skills.map(s => (
                <div key={s.cat} className="skill-row">
                  <div className="skill-row-left">
                    <div className="skill-row-icon">{s.icon}</div>
                    <span className="skill-row-cat">{s.cat}</span>
                  </div>
                  <div className="skill-pills">
                    {s.items.map(item => (
                      <span key={item} className="skill-pill">{item}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="section">
        <div className="container">
          <div className="section-label">Get In Touch</div>
          <div className="contact-wrap reveal">
            <div>
              <h2 className="contact-heading">
                Let's build<br />
                <em>something great</em>
              </h2>
              <p className="contact-subtext">
                I'm actively looking for data engineering roles and analytics opportunities. Whether you have a position, a project, or just want to talk data — my inbox is open.
              </p>
              <div className="contact-tag-row">
                {['Remote-Friendly', 'Full-Time', 'Contract', 'Data Engineering', 'Analytics'].map(t => (
                  <span key={t} className="contact-tag">{t}</span>
                ))}
              </div>
            </div>
            <div className="contact-links">
              {[
                { icon: <Mail size={18} />, label: 'Email', value: 'rlesego6@gmail.com', href: 'mailto:rlesego6@gmail.com' },
                { icon: <Linkedin size={18} />, label: 'LinkedIn', value: 'lesego-radebe-a60b95204', href: 'https://www.linkedin.com/in/lesego-radebe-a60b95204' },
                { icon: <Github size={18} />, label: 'GitHub', value: 'lesego1005', href: 'https://github.com/lesego1005' },
              ].map(l => (
                <a key={l.label} href={l.href}
                   target={l.href.startsWith('mailto') ? undefined : '_blank'}
                   rel="noopener noreferrer" className="contact-link-card">
                  <div className="clc-icon">{l.icon}</div>
                  <div className="clc-info">
                    <div className="clc-label">{l.label}</div>
                    <div className="clc-value">{l.value}</div>
                  </div>
                  <ExternalLink size={15} className="clc-arrow" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer>
        <div className="container">
          <div className="footer-inner">
            <span className="footer-left">© 2026 Lesego Radebe — Data Engineer</span>
            <div className="footer-status">
              <span className="footer-status-dot" />
              <span className="footer-status-text">Open to opportunities · Johannesburg, ZA</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
