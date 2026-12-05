import React, { useState, useEffect, useLayoutEffect, useMemo, useRef, useCallback } from 'react';
import {
  Mail, Linkedin, Github, ArrowUpRight, Lock, MapPin, Menu, X,
  Copy, Check, Lightbulb, LightbulbOff, RotateCcw, Camera,
} from 'lucide-react';

/*
  Lesego Radebe, portfolio v3.

  The idea: I live between spreadsheets and grading suites, so the site borrows
  from both. The colour system is a false-colour exposure scale (the same one my
  Balance DCTL draws in Resolve), and every colour on the page means something:
  each project category owns one stop on that scale.

  Things worth knowing if you're poking around in here:
  - Styles ship as a <style> tag inside the component, same as v2, so there's
    no naked first frame.
  - The hero portrait is drawn to two canvases. One is the plain photo, the
    other is the false-colour version, and a wipe sits between them.
    /Portrait.jpg must be same-origin or the canvas taints and we fall back to
    the plain photo.
  - The chat panel is a scripted preview. The real app is linked right next to it.
  - Press L anywhere to switch the lights.
*/

const FONT_HREF =
  'https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@600;700;800;900&family=Schibsted+Grotesk:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap';

/* ---------- styles ---------- */

const styles = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .site {
    --paper: #E7E7E4;
    --paper-2: #F2F2F0;
    --ink: #1A1B1D;
    --ink-2: #47494E;
    --ink-3: #6B6D72;
    --rule: #C9C9C5;
    --link: #2459C4;

    /* the false-colour scale, low to high */
    --fc-purple: #7A45C2;
    --fc-blue: #2E6BD8;
    --fc-green: #2F9E5A;
    --fc-pink: #E46C9E;
    --fc-yellow: #E9B320;
    --fc-red: #D9392E;

    --display: 'Big Shoulders Display', 'Oswald', Impact, 'Arial Narrow', sans-serif;
    --text: 'Schibsted Grotesk', system-ui, -apple-system, 'Segoe UI', sans-serif;
    --nav-h: 64px;
    --ease: cubic-bezier(0.2, 0.8, 0.2, 1);
    --wrap: 1240px;

    background: var(--paper); color: var(--ink);
    font-family: var(--text); font-size: 17px; line-height: 1.6;
    min-height: 100vh; overflow-x: hidden;
    -webkit-font-smoothing: antialiased;
    transition: background-color 0.35s, color 0.35s;
  }
  .site[data-lights="off"] {
    --paper: #232427;
    --paper-2: #2C2D31;
    --ink: #ECECEA;
    --ink-2: #BDBEBC;
    --ink-3: #909193;
    --rule: #3C3D42;
    --link: #82A8F2;
  }

  html { scroll-behavior: smooth; }
  .site ::selection { background: var(--fc-yellow); color: #1A1B1D; }
  :where(.site) a { color: inherit; }
  .site svg { flex-shrink: 0; }
  .site :focus-visible { outline: 2px solid var(--fc-blue); outline-offset: 3px; border-radius: 3px; }
  :where(.site) button { font: inherit; color: inherit; }

  .wrap { max-width: var(--wrap); margin: 0 auto; padding: 0 2.5rem; }

  /* ---------- nav ---------- */
  .nav {
    position: fixed; inset: 0 0 auto 0; z-index: 50; height: var(--nav-h);
    background: color-mix(in srgb, var(--paper) 88%, transparent);
    backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
    border-bottom: 1px solid var(--rule);
  }
  .nav-inner { height: 100%; display: flex; align-items: center; gap: 2rem; }
  .logo {
    font-family: var(--display); font-weight: 800; font-size: 26px; letter-spacing: 0.02em;
    text-decoration: none; line-height: 1; display: flex; align-items: center; gap: 10px;
  }
  /* exposure step wedge, black to white, like the grey chart at the start of a shoot */
  .logo-scale { display: flex; height: 18px; width: 18px; border-radius: 50%; overflow: hidden; transform: rotate(-30deg); box-shadow: 0 0 0 1.5px var(--ink); }
  .logo-scale span { flex: 1; }
  .nav-links { display: flex; gap: 1.75rem; margin-left: auto; }
  .nav-links a { text-decoration: none; font-size: 15px; font-weight: 500; color: var(--ink-2); padding: 4px 0; border-bottom: 2px solid transparent; }
  .nav-links a:hover { color: var(--ink); }
  .nav-links a.on { color: var(--ink); border-bottom-color: var(--ink); }
  .tc { font-family: var(--display); font-weight: 600; font-size: 18px; letter-spacing: 0.04em; color: var(--ink-3); font-variant-numeric: tabular-nums; min-width: 9.5ch; }
  .lights {
    display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--rule); background: transparent;
    border-radius: 999px; padding: 6px 12px; cursor: pointer; font-size: 14px; font-weight: 500;
  }
  .lights:hover { border-color: var(--ink-3); }
  .burger { display: none; background: none; border: 0; cursor: pointer; padding: 6px; margin-left: auto; }
  .playhead { position: absolute; left: 0; bottom: -1px; height: 2px; width: 100%; background: var(--fc-red); transform-origin: 0 50%; transform: scaleX(0); }

  .drawer {
    position: fixed; inset: var(--nav-h) 0 0 0; z-index: 49; background: var(--paper);
    padding: 1.5rem 1.25rem; display: none; flex-direction: column;
  }
  .drawer.open { display: flex; }
  .drawer a { font-family: var(--display); font-weight: 800; font-size: 46px; line-height: 1.15; text-decoration: none; padding: 0.4rem 0; border-bottom: 1px solid var(--rule); }
  .drawer .lights { margin-top: 1.5rem; align-self: flex-start; }

  /* ---------- hero ---------- */
  .hero { padding: calc(var(--nav-h) + 3.5rem) 0 4.5rem; }
  .hero-grid {
    display: grid; grid-template-columns: minmax(0, 1fr) minmax(300px, 430px); gap: 1.5rem 4rem;
    grid-template-areas: "name photo" "copy photo";
    align-items: start;
  }
  .hero-name {
    grid-area: name; font-family: var(--display); font-weight: 900; text-transform: uppercase;
    font-size: clamp(76px, 12.2vw, 196px); line-height: 0.84; letter-spacing: -0.005em;
  }
  /* The tight line-height lets the caps poke above the line box, and overflow: hidden
     (needed for the rise-in) would shave them off. Pad the top so the clip box clears
     the letters, then pull the line back up by the same amount so spacing doesn't change. */
  .hero-name .line { display: block; overflow: hidden; padding: 0.14em 0 0.06em; margin-top: -0.14em; }
  .hero-name .line > span { display: block; animation: rise 0.9s var(--ease) both; }
  .hero-name .line:nth-child(2) > span { animation-delay: 0.08s; }
  @keyframes rise { from { transform: translateY(125%); } to { transform: none; } }

  .hero-copy { grid-area: copy; max-width: 34em; }
  .hero-lede { font-size: clamp(19px, 1.7vw, 22px); line-height: 1.5; color: var(--ink); }
  .hero-aside { margin-top: 1rem; color: var(--ink-2); }
  .hero-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 2rem; }
  .btn {
    display: inline-flex; align-items: center; gap: 8px; padding: 13px 22px; border-radius: 999px;
    font-weight: 600; font-size: 16px; text-decoration: none; cursor: pointer; border: 1.5px solid var(--ink);
    transition: background-color 0.2s, color 0.2s;
  }
  .btn-solid { background: var(--ink); color: var(--paper); }
  .btn-solid:hover { background: transparent; color: var(--ink); }
  .btn-line { background: transparent; }
  .btn-line:hover { background: var(--ink); color: var(--paper); }
  .hero-meta { margin-top: 1.75rem; display: flex; flex-wrap: wrap; align-items: center; gap: 1.25rem; color: var(--ink-2); font-size: 15px; }
  .hero-meta span { display: inline-flex; align-items: center; gap: 6px; }
  .icon-links { display: flex; gap: 6px; }
  .icon-links a { width: 38px; height: 38px; display: grid; place-items: center; border-radius: 50%; border: 1px solid var(--rule); color: var(--ink-2); }
  .icon-links a:hover { color: var(--ink); border-color: var(--ink-3); }

  /* portrait + false colour wipe */
  .photo { grid-area: photo; }
  .scope {
    position: relative; aspect-ratio: 720 / 860; border-radius: 6px; overflow: hidden;
    background: #2A2B2E; cursor: ew-resize; touch-action: pan-y; user-select: none;
  }
  .scope canvas, .scope img { position: absolute; inset: 0; width: 100%; height: 100%; display: block; object-fit: cover; object-position: center 20%; }
  .scope .handle { position: absolute; top: 0; bottom: 0; width: 2px; background: #fff; box-shadow: 0 0 0 1px rgba(0,0,0,0.25); transform: translateX(-1px); pointer-events: none; }
  .scope .knob {
    position: absolute; top: 50%; left: 50%; width: 38px; height: 38px; border-radius: 50%; background: #fff; color: #1A1B1D;
    transform: translate(-50%, -50%); display: grid; place-items: center; font-family: var(--display); font-weight: 800; font-size: 15px;
    box-shadow: 0 4px 14px rgba(0,0,0,0.3);
  }
  .scope .tag {
    position: absolute; bottom: 12px; font-size: 13px; font-weight: 600; padding: 4px 10px; border-radius: 999px;
    background: rgba(20,20,22,0.72); color: #fff; pointer-events: none;
  }
  .scope .tag.l { left: 12px; }
  .scope .tag.r { right: 12px; }
  .scope input[type=range] { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
  .scope:has(input:focus-visible) .knob { outline: 3px solid var(--fc-blue); outline-offset: 2px; }

  .legend { margin-top: 12px; }
  .legend-bar { display: flex; height: 10px; border-radius: 2px; overflow: hidden; }
  .legend-bar span { display: block; }
  .legend-keys { display: flex; flex-wrap: wrap; gap: 4px 14px; margin-top: 8px; font-size: 13px; color: var(--ink-2); }
  .legend-keys span { display: inline-flex; align-items: center; gap: 6px; }
  .legend-keys i { width: 9px; height: 9px; border-radius: 2px; }
  .photo-note { margin-top: 10px; font-size: 14.5px; color: var(--ink-2); line-height: 1.5; }

  /* ---------- sections ---------- */
  .section { padding: 6.5rem 0; border-top: 1px solid var(--rule); }
  .h2 { font-family: var(--display); font-weight: 800; font-size: clamp(48px, 6.4vw, 92px); line-height: 0.92; letter-spacing: -0.005em; }
  .h3 { font-family: var(--display); font-weight: 700; font-size: clamp(28px, 2.6vw, 36px); line-height: 1; }
  .lede { color: var(--ink-2); max-width: 36em; margin-top: 1.1rem; }
  .head { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 2rem 4rem; align-items: end; margin-bottom: 3.5rem; }
  .head .lede { margin-top: 0; }

  /* what I do */
  .about { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 3rem 5rem; }
  .about-text p { color: var(--ink-2); max-width: 32em; }
  .about-text p + p { margin-top: 1rem; }
  .about-text strong { color: var(--ink); font-weight: 600; }
  .lanes { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5rem 3rem; }
  .lane { border-top: 3px solid var(--c); padding-top: 1rem; }
  .lane h3 { font-size: 19px; font-weight: 700; line-height: 1.3; margin-bottom: 0.4rem; }
  .lane p { font-size: 15.5px; color: var(--ink-2); line-height: 1.6; }

  /* work */
  .filters { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 2.25rem; }
  .filter {
    display: inline-flex; align-items: center; gap: 8px; padding: 7px 14px; border-radius: 999px;
    border: 1px solid var(--rule); background: transparent; cursor: pointer; font-size: 15px; font-weight: 500; color: var(--ink-2);
  }
  .filter:hover { border-color: var(--ink-3); color: var(--ink); }
  .filter[aria-pressed="true"] { background: var(--ink); color: var(--paper); border-color: var(--ink); }
  .filter .dot { width: 9px; height: 9px; border-radius: 50%; background: var(--c); }
  .filter .n { opacity: 0.6; font-variant-numeric: tabular-nums; }
  .toolnote {
    display: flex; flex-wrap: wrap; align-items: center; gap: 10px 14px; margin: -0.75rem 0 2rem;
    font-size: 15.5px; color: var(--ink-2);
  }
  .toolnote strong { color: var(--ink); }
  .linkbtn { background: none; border: 0; cursor: pointer; color: var(--link); font-weight: 600; text-decoration: underline; text-underline-offset: 3px; display: inline-flex; align-items: center; gap: 5px; }

  .feature {
    display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr); gap: 3rem;
    background: var(--paper-2); border-radius: 10px; padding: 2.75rem; margin-bottom: 3.5rem;
    border-top: 6px solid var(--fc-pink);
  }
  .cat { display: inline-flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; color: var(--ink-2); }
  .cat::before { content: ''; width: 9px; height: 9px; border-radius: 50%; background: var(--c); }
  .feature h3 { font-family: var(--display); font-weight: 800; font-size: clamp(40px, 4.2vw, 60px); line-height: 0.95; margin: 0.75rem 0 1rem; }
  .feature-desc { color: var(--ink-2); font-size: 17.5px; }
  .feature ul { list-style: none; margin: 1.5rem 0; display: grid; gap: 0.7rem; }
  .feature li { position: relative; padding-left: 20px; font-size: 15.5px; line-height: 1.55; color: var(--ink-2); }
  .feature li::before { content: ''; position: absolute; left: 0; top: 0.62em; width: 8px; height: 2px; background: var(--fc-pink); }
  .built { font-size: 14.5px; color: var(--ink-3); }
  .built b { font-weight: 600; color: var(--ink-2); }
  .built mark { background: none; color: var(--ink); font-weight: 700; text-decoration: underline; text-decoration-color: var(--fc-yellow); text-decoration-thickness: 3px; text-underline-offset: 3px; }
  .feature-links { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 1.5rem; }
  .feature-links .btn { padding: 11px 18px; font-size: 15px; }
  .wake { margin-top: 0.75rem; font-size: 13.5px; color: var(--ink-3); }

  /* chat preview */
  .chat { background: var(--paper); border: 1px solid var(--rule); border-radius: 10px; display: flex; flex-direction: column; overflow: hidden; align-self: start; position: sticky; top: calc(var(--nav-h) + 24px); }
  .chat-top { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; border-bottom: 1px solid var(--rule); font-size: 14px; font-weight: 600; }
  .chat-top .status { display: inline-flex; align-items: center; gap: 7px; }
  .chat-top .status i { width: 7px; height: 7px; border-radius: 50%; background: var(--fc-green); }
  .chat-log { overflow-y: auto; padding: 18px 16px; display: flex; flex-direction: column; gap: 14px; height: 340px; }
  .chat-empty { margin: auto; text-align: center; color: var(--ink-3); font-size: 15px; max-width: 22em; }
  .chat-empty strong { display: block; font-family: var(--display); font-weight: 700; font-size: 26px; color: var(--ink); margin-bottom: 4px; }
  .msg-u { align-self: flex-end; background: var(--ink); color: var(--paper); padding: 8px 14px; border-radius: 16px 16px 4px 16px; font-size: 15px; max-width: 85%; }
  .msg-a { align-self: flex-start; font-size: 15px; line-height: 1.55; max-width: 92%; }
  .msg-a .src { display: flex; align-items: center; gap: 8px; margin-top: 7px; font-size: 12.5px; color: var(--ink-3); }
  .msg-a .src span { border: 1px solid var(--rule); border-radius: 999px; padding: 2px 9px; color: var(--ink-2); }
  .msg-a.miss { color: var(--ink-2); font-style: italic; }
  .dots { display: inline-flex; gap: 4px; padding: 6px 0; }
  .dots i { width: 6px; height: 6px; border-radius: 50%; background: var(--ink-3); animation: blink 1s infinite; }
  .dots i:nth-child(2) { animation-delay: 0.15s; } .dots i:nth-child(3) { animation-delay: 0.3s; }
  @keyframes blink { 0%, 100% { opacity: 0.25; } 50% { opacity: 1; } }
  .chat-asks { display: flex; flex-wrap: wrap; gap: 6px; padding: 12px 14px; border-top: 1px solid var(--rule); }
  .ask { border: 1px solid var(--rule); background: var(--paper-2); border-radius: 999px; padding: 6px 12px; font-size: 13.5px; cursor: pointer; }
  .ask:hover:not(:disabled) { border-color: var(--ink-3); }
  .ask:disabled { opacity: 0.45; cursor: default; }
  .chat-foot { padding: 0 16px 14px; font-size: 12.5px; color: var(--ink-3); line-height: 1.5; }

  .list { display: grid; grid-template-columns: 1fr 1fr; gap: 3rem 4rem; }
  .entry { border-top: 3px solid var(--c); padding-top: 1.1rem; display: flex; flex-direction: column; }
  .entry h3 { font-family: var(--display); font-weight: 700; font-size: 32px; line-height: 1; margin: 0.6rem 0 0.6rem; }
  .entry p { color: var(--ink-2); font-size: 16px; max-width: 34em; }
  .entry .built { margin-top: 0.8rem; }
  .entry-foot { margin-top: 1rem; font-size: 14.5px; color: var(--ink-3); display: flex; align-items: center; gap: 6px; }
  .entry-foot a { color: var(--link); font-weight: 600; text-decoration: none; display: inline-flex; align-items: center; gap: 3px; }
  .entry-foot a:hover { text-decoration: underline; text-underline-offset: 3px; }
  .empty { color: var(--ink-2); }

  /* toolkit */
  .kit { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 2.5rem 3rem; }
  .kit h3 { font-size: 16px; font-weight: 700; margin-bottom: 0.6rem; }
  .tools { display: flex; flex-wrap: wrap; gap: 4px 14px; font-size: 15.5px; color: var(--ink-2); }
  .tool-btn {
    background: none; border: 0; padding: 0; cursor: pointer; color: var(--ink); font-weight: 500;
    text-decoration: underline; text-decoration-style: dotted; text-decoration-color: var(--ink-3); text-underline-offset: 4px;
  }
  .tool-btn:hover { text-decoration-style: solid; text-decoration-color: var(--fc-yellow); text-decoration-thickness: 3px; }
  .tool-btn sup { font-size: 11px; color: var(--ink-3); margin-left: 2px; font-weight: 600; }

  .certs { margin-top: 5rem; display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 2rem 5rem; }
  .cert-list { list-style: none; }
  .cert-list li { display: grid; grid-template-columns: 1fr auto; gap: 0 1.5rem; padding: 0.85rem 0; border-bottom: 1px solid var(--rule); }
  .cert-list li:first-child { border-top: 1px solid var(--rule); }
  .cert-name { font-weight: 600; font-size: 16px; line-height: 1.4; }
  .cert-issuer { grid-column: 1; font-size: 14.5px; color: var(--ink-3); }
  .cert-year { grid-column: 2; grid-row: 1 / span 2; font-family: var(--display); font-weight: 700; font-size: 20px; color: var(--ink-2); font-variant-numeric: tabular-nums; white-space: nowrap; }
  .edu { margin-top: 1.5rem; color: var(--ink-2); font-size: 15.5px; display: grid; gap: 0.35rem; }
  .edu strong { color: var(--ink); font-weight: 600; }

  /* off the clock */
  .beyond { display: grid; grid-template-columns: 1fr 1fr; gap: 0; border-radius: 10px; overflow: hidden; }
  .bcard { padding: 2.75rem; display: flex; flex-direction: column; }
  .bcard.dark { background: #1C1C1E; color: #EDEDEA; }
  .bcard.lightc { background: var(--paper-2); }
  .bcard h3 { font-family: var(--display); font-weight: 800; font-size: clamp(36px, 3.6vw, 52px); line-height: 0.95; margin: 0.9rem 0 1rem; }
  .bcard p { font-size: 16px; line-height: 1.65; max-width: 30em; }
  .bcard.dark p { color: #BDBDB9; }
  .bcard.lightc p { color: var(--ink-2); }
  .bcard .k { font-size: 14px; font-weight: 600; display: inline-flex; align-items: center; gap: 8px; }
  .bcard.dark .k { color: #BDBDB9; }
  .bcard a.more { margin-top: auto; padding-top: 1.75rem; font-weight: 600; text-decoration: none; display: inline-flex; align-items: center; gap: 4px; }
  .bcard a.more:hover { text-decoration: underline; text-underline-offset: 3px; }
  .grade { display: flex; margin-top: 1.75rem; height: 56px; border-radius: 4px; overflow: hidden; }
  .grade span { flex: 1; }
  .bcard .try { margin-top: auto; padding-top: 1.75rem; }

  /* contact */
  .contact { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 3rem 5rem; align-items: end; }
  .mailrow { grid-column: 1 / -1; display: flex; flex-wrap: wrap; align-items: center; gap: 1rem 2rem; }
  .mail-big {
    font-family: var(--display); font-weight: 800; font-size: clamp(34px, 7vw, 104px); line-height: 1;
    text-decoration: none; overflow-wrap: anywhere; display: inline-block;
    background-image: linear-gradient(var(--fc-yellow), var(--fc-yellow)); background-size: 100% 0.12em; background-repeat: no-repeat; background-position: 0 92%;
    transition: background-size 0.25s var(--ease);
  }
  .mail-big:hover { background-size: 100% 0.45em; }
  .contact-links { list-style: none; }
  .contact-links li { border-bottom: 1px solid var(--rule); }
  .contact-links li:first-child { border-top: 1px solid var(--rule); }
  .contact-links a { display: flex; align-items: center; gap: 14px; padding: 1rem 0.25rem; text-decoration: none; font-size: 17px; font-weight: 600; }
  .contact-links a span { flex: 1; }
  .contact-links a small { font-weight: 400; font-size: 14.5px; color: var(--ink-3); }
  .contact-links a:hover small { color: var(--ink); }

  .footer { border-top: 1px solid var(--rule); padding: 2rem 0 2.5rem; font-size: 14px; color: var(--ink-3); }
  .footer .wrap { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.75rem 2rem; }
  .footer kbd { font-family: var(--text); font-size: 12.5px; font-weight: 700; border: 1px solid var(--rule); border-bottom-width: 2px; border-radius: 4px; padding: 0 6px; color: var(--ink-2); }

  @media (prefers-reduced-motion: reduce) {
    html { scroll-behavior: auto; }
    .site *, .site *::before, .site *::after { animation: none !important; transition: none !important; }
  }

  @media (max-width: 1080px) {
    .nav-links, .tc, .nav .lights { display: none; }
    .burger { display: block; }
    .hero-grid { grid-template-columns: 1fr; grid-template-areas: "name" "photo" "copy"; }
    .photo { max-width: 460px; }
    .head, .about, .certs, .contact { grid-template-columns: 1fr; }
    .feature { grid-template-columns: 1fr; }
    .kit { grid-template-columns: 1fr 1fr; }
  }
  @media (max-width: 720px) {
    .site { font-size: 16px; }
    .wrap { padding: 0 1.25rem; }
    .hero { padding-top: calc(var(--nav-h) + 2rem); }
    .hero-name { font-size: clamp(64px, 23vw, 120px); }
    .section { padding: 4.5rem 0; }
    .head { margin-bottom: 2.5rem; }
    .lanes, .list, .kit, .beyond { grid-template-columns: 1fr; }
    .feature { padding: 1.5rem 1.25rem; }
    .bcard { padding: 2rem 1.5rem; }
    .chat-log { height: 300px; }
    .chat { position: static; }
  }
`;

/* ---------- content ---------- */

// One stop on the false-colour scale per category. The colour is the label.
const CATS = {
  'AI': 'var(--fc-pink)',
  'Data & BI': 'var(--fc-green)',
  'Engineering': 'var(--fc-blue)',
  'Power Platform': 'var(--fc-yellow)',
  'Web': 'var(--fc-purple)',
  'Creative': 'var(--fc-red)',
};

const nav = [
  { href: '#work', label: 'Work' },
  { href: '#toolkit', label: 'Toolkit' },
  { href: '#off-the-clock', label: 'Off the clock' },
  { href: '#contact', label: 'Contact' },
];

const lanes = [
  { c: 'var(--fc-purple)', title: 'Business analysis and product', desc: "Requirements sessions, BPMN as-is and to-be, user stories with acceptance criteria someone can actually test, and UAT. I've run backlogs and sprints as Product Owner." },
  { c: 'var(--fc-green)', title: 'Data and BI', desc: 'Power BI on Microsoft Fabric, embedded reports with row-level security, DAX, SQL Server, and migrations that reconcile down to the last record.' },
  { c: 'var(--fc-blue)', title: 'Data engineering', desc: 'ETL and ELT with Airflow and Kafka, plus profiling, validation and lineage. SCD Type 2 when the history matters.' },
  { c: 'var(--fc-pink)', title: 'Power Platform and AI', desc: "Power Apps, Pages and Automate on Dataverse. RAG assistants that cite their sources and admit it when they don't know." },
];

const LIVE_APP = 'https://lesego-rag-assistant.streamlit.app';
const AI_REPO = 'https://github.com/lesego1005/lesego1005-enterprise-ai-chatbot-platform';

const featured = {
  cat: 'AI',
  title: 'Enterprise AI Chatbot Platform',
  desc: "Staff ask questions and get answers pulled only from the company's own documents, with the source attached. When the documents don't cover it, it says so instead of making something up.",
  points: [
    'RAG pipeline in LangChain: chunking, embeddings in Pinecone, top-k retrieval and a grounding prompt hardened against prompt injection.',
    "Citations come from retrieval metadata, not from the model, so they can't be invented.",
    'Swaps between Google Gemini and OpenAI with one config setting.',
    'KPI dashboard on a full audit log: adoption, resolution rate, response time, answer quality and knowledge gaps.',
    'Moving to Gemini Flash-Lite took answers from 15 to 60 seconds down to roughly 3 to 6, with the same results on my test set.',
    'Dockerised, with 28 pytest tests running in GitHub Actions on every push.',
  ],
  stack: ['Python', 'LangChain', 'RAG', 'Gemini API', 'OpenAI API', 'Pinecone', 'FastAPI', 'Streamlit', 'PostgreSQL', 'Docker', 'GitHub Actions', 'pytest'],
};

// client: true means confidential client delivery, so nothing to link to.
const projects = [
  {
    cat: 'Data & BI', title: 'Health asset register migration',
    desc: 'Moved a large Gauteng Department of Health asset register into eFacility. Profiled the source data, wrote the transformation and validation rules, reconciled every migrated record and set up reporting on Fabric.',
    stack: ['SQL Server', 'Data Migration', 'Data Lineage', 'Microsoft Fabric', 'Power BI'], client: true,
  },
  {
    cat: 'Data & BI', title: 'Embedded analytics on Fabric',
    desc: 'Power BI reports living inside a client-facing portal through the Embed API, with dynamic row-level security so every customer sees only their own numbers, plus custom theming.',
    stack: ['Microsoft Fabric', 'Power BI', 'Row-Level Security', 'DAX'], client: true,
  },
  {
    cat: 'Power Platform', title: 'Fleet management',
    desc: 'Drivers log incidents and maintenance from a mobile app. Admins see it straight away in Power Apps and users in Power Pages, all running on Dataverse.',
    stack: ['Power Apps', 'Power Pages', 'Dataverse', 'React Native'], client: true,
  },
  {
    cat: 'Power Platform', title: 'IT ticketing system',
    desc: 'Users log tickets through a Power Pages portal, admins triage them in a Power Apps app, and Power Automate handles the routing and approvals.',
    stack: ['Power Pages', 'Power Apps', 'Power Automate', 'Dataverse'], client: true,
  },
  {
    cat: 'Power Platform', title: 'IT asset tracker',
    desc: 'A canvas app for keeping tabs on IT kit, with PowerFX doing the data logic and validation so bad records never make it in.',
    stack: ['Power Apps', 'PowerFX'], client: true,
  },
  {
    cat: 'Engineering', title: 'Eco-Commerce pipeline and warehouse',
    desc: 'Retail ETL handling 500+ records a day, with SCD Type 2 history, SLA monitoring and machine-learning outlier detection on Kafka streams.',
    stack: ['Apache Airflow', 'Apache Kafka', 'PostgreSQL', 'SCD Type 2', 'Scikit-learn', 'Python'],
    link: 'https://github.com/lesego1005/eco_commerce_warehouse', linkLabel: 'View the code',
  },
  {
    cat: 'Data & BI', title: 'Load shedding impact dashboard',
    desc: 'Puts a number on what load shedding actually does to small business sales, with ROI-style comparisons, custom visuals and filters that let you slice by stage.',
    stack: ['Power BI', 'DAX', 'Power Query'],
  },
  {
    cat: 'Data & BI', title: 'SQL analytics: Chinook and Northwind',
    desc: 'Revenue, sales and customer behaviour worked out in plain SQL with CTEs and window functions, written up as annotated notebooks anyone can rerun.',
    stack: ['PostgreSQL', 'SQL'],
    link: 'https://github.com/lesego1005/northwind_traders_analytics', linkLabel: 'View the code',
  },
  {
    cat: 'Web', title: 'HAUL logistics prototype',
    desc: 'A clickable prototype for on-demand large-item delivery in Joburg, with separate customer, driver and admin views.',
    stack: ['Figma', 'JavaScript', 'HTML', 'CSS'],
  },
  {
    cat: 'Web', title: 'So Exposed website',
    desc: 'Designed and built the studio site and logo system, then went back after launch to sort out mobile layouts and image weight.',
    stack: ['JavaScript', 'HTML', 'CSS', 'Vercel'],
    link: 'https://soexposed.co.za', linkLabel: 'Visit the site',
  },
  {
    cat: 'Creative', title: 'Balance DCTL for DaVinci Resolve',
    desc: 'A false-colour tool for checking exposure and balance right inside Resolve. The portrait at the top of this page runs the same idea in your browser.',
    stack: ['DaVinci Resolve', 'DCTL'],
  },
];

const allWork = [featured, ...projects];

const kit = [
  { group: 'Business analysis', items: ['Requirements', 'BPMN', 'Functional specs', 'User stories', 'UAT', 'Stakeholder engagement'] },
  { group: 'Product and agile', items: ['Product ownership', 'Backlog management', 'Scrum', 'Azure DevOps', 'Jira'] },
  { group: 'Data and BI', items: ['Power BI', 'DAX', 'Power Query', 'Microsoft Fabric', 'Row-Level Security', 'SQL Server', 'PostgreSQL', 'SQL', 'Looker Studio', 'Excel'] },
  { group: 'Data engineering', items: ['Apache Airflow', 'Apache Kafka', 'Data Migration', 'Data Lineage', 'SCD Type 2'] },
  { group: 'AI and ML', items: ['LangChain', 'RAG', 'Gemini API', 'OpenAI API', 'Pinecone', 'Scikit-learn', 'NLP'] },
  { group: 'Power Platform', items: ['Power Apps', 'PowerFX', 'Power Pages', 'Power Automate', 'Dataverse', 'Dynamics 365'] },
  { group: 'Development', items: ['Python', 'C#', 'JavaScript', 'React', 'React Native', 'FastAPI', 'Streamlit', 'WordPress', 'Docker', 'GitHub Actions', 'pytest', 'Vercel'] },
  { group: 'Design', items: ['Figma', 'User flows', 'Wireframes', 'Prototypes'] },
  { group: 'Image', items: ['DaVinci Resolve', 'DCTL', 'Colour grading', 'Photography', 'Videography'] },
];

const certs = [
  { name: 'IBM Data Engineering Professional Certificate, all 16 courses', issuer: 'IBM through Coursera', year: '2025-26' },
  { name: 'Microsoft Power Platform Fundamentals', issuer: 'Microsoft through Coursera', year: '2025' },
  { name: 'Advanced Data Modeling', issuer: 'Meta through Coursera', year: '2026' },
  { name: 'Python for Data Science, AI and Development', issuer: 'IBM through Coursera', year: '2026' },
  { name: 'Python for Data Visualisation: Matplotlib and Seaborn', issuer: 'Coursera', year: '2026' },
  { name: 'Data Science Fellowship', issuer: 'ExploreAI and ALX', year: '2024' },
];

// Answers lifted from the app's three fictional sample policies.
const asks = [
  {
    q: 'How many leave days do I get?',
    a: 'Permanent employees get 25 working days of paid annual leave a year, building up at 2.08 days a month. You can carry up to 5 unused days into the next year, but they have to be used before 31 March.',
    src: 'employee_leave_policy.md', t: '3.1s',
  },
  {
    q: 'What are the password rules?',
    a: 'Passwords must be at least 14 characters and get changed every 180 days. MFA is mandatory for email, VPN and all cloud apps, and you never share a password, not even with IT.',
    src: 'it_security_guidelines.md', t: '5.4s',
  },
  {
    q: "What's the hotel limit abroad?",
    a: 'The nightly hotel limit for international travel is EUR 180.',
    src: 'travel_expense_policy.pdf, page 1', t: '2.5s',
  },
  {
    q: 'Who is the CEO?',
    a: 'I could not find this information in the uploaded documents.',
    src: null, t: '3.5s',
  },
];

// The exposure scale. Stops are in IRE (0 to 100), same zones as my Resolve tool.
const SCALE = [
  { to: 3, rgb: [122, 69, 194], label: 'Crushed' },
  { to: 12, rgb: [46, 107, 216], label: 'Shadows' },
  { to: 38, grey: true },
  { to: 46, rgb: [47, 158, 90], label: 'Mid grey' },
  { to: 52, grey: true },
  { to: 62, rgb: [228, 108, 158], label: 'Skin' },
  { to: 90, grey: true },
  { to: 97, rgb: [233, 179, 32], label: 'Bright' },
  { to: 101, rgb: [217, 57, 46], label: 'Clipped' },
];

// Six grey steps for the logo disc and the loading screen in index.html.
const WEDGE = ['#1A1B1D', '#3D3E41', '#64666A', '#8F9194', '#BDBEBC', '#F2F2F0'];

const PORTRAIT = '/Portrait.jpg';
const EMAIL = 'rlesego6@gmail.com';
const RUNTIME_S = 150; // the "length" of the page, for the nav timecode

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- false colour ---------- */

function falseColour(src, dst) {
  const d = src.data;
  const out = dst.data;
  for (let i = 0; i < d.length; i += 4) {
    const y = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 2.55; // Rec.709 luma as IRE
    let z = SCALE[SCALE.length - 1];
    for (let s = 0; s < SCALE.length; s++) { if (y < SCALE[s].to) { z = SCALE[s]; break; } }
    if (z.grey) {
      const g = Math.round(y * 2.55);
      out[i] = out[i + 1] = out[i + 2] = g;
    } else {
      out[i] = z.rgb[0]; out[i + 1] = z.rgb[1]; out[i + 2] = z.rgb[2];
    }
    out[i + 3] = 255;
  }
}

// If the portrait can't load, light a sphere instead. It still hits every zone.
function drawStandIn(ctx, W, H) {
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#5B5C5F');
  bg.addColorStop(1, '#0A0A0B');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  const cx = W * 0.5, cy = H * 0.46, r = W * 0.34;
  const ball = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.05, cx, cy, r);
  ball.addColorStop(0, '#FFF7EE');
  ball.addColorStop(0.12, '#E9B796');
  ball.addColorStop(0.45, '#B07A5A');
  ball.addColorStop(0.8, '#5A3A2A');
  ball.addColorStop(1, '#1D130E');
  ctx.fillStyle = ball; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7F7F7F'; ctx.fillRect(W * 0.08, H * 0.84, W * 0.84, H * 0.06);
}

function Portrait() {
  const baseRef = useRef(null);
  const fcRef = useRef(null);
  const boxRef = useRef(null);
  const touched = useRef(false);
  const [pos, setPos] = useState(0);
  const [mode, setMode] = useState('loading'); // loading | canvas | plain

  useEffect(() => {
    const W = 720, H = 860;
    let cancelled = false;

    const render = (img) => {
      if (cancelled) return;
      const base = baseRef.current, fc = fcRef.current;
      if (!base || !fc) return;
      base.width = fc.width = W; base.height = fc.height = H;
      const bctx = base.getContext('2d');
      if (img) {
        // object-fit: cover, weighted toward the top like the old crop
        const s = Math.max(W / img.naturalWidth, H / img.naturalHeight);
        const sw = W / s, sh = H / s;
        const sx = (img.naturalWidth - sw) / 2;
        const sy = (img.naturalHeight - sh) * 0.2;
        bctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
      } else {
        drawStandIn(bctx, W, H);
      }
      try {
        const src = bctx.getImageData(0, 0, W, H);
        const fctx = fc.getContext('2d');
        const dst = fctx.createImageData(W, H);
        falseColour(src, dst);
        fctx.putImageData(dst, 0, 0);
        setMode('canvas');
      } catch {
        setMode('plain'); // tainted canvas, show the photo without the trick
      }
    };

    const img = new Image();
    img.decoding = 'async';
    img.onload = () => render(img);
    img.onerror = () => render(null);
    img.src = PORTRAIT;
    return () => { cancelled = true; };
  }, []);

  // One sweep on load to show there's something to drag. Stops the moment you touch it.
  useEffect(() => {
    if (mode !== 'canvas') return;
    if (prefersReducedMotion()) { setPos(50); return; }
    let raf, start;
    const from = 0, to = 52, dur = 1400;
    const tick = (t) => {
      if (touched.current) return;
      if (!start) start = t;
      const k = Math.min(1, (t - start) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      setPos(from + (to - from) * e);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    const delay = setTimeout(() => { raf = requestAnimationFrame(tick); }, 500);
    return () => { clearTimeout(delay); cancelAnimationFrame(raf); };
  }, [mode]);

  const fromPointer = useCallback((clientX) => {
    const r = boxRef.current.getBoundingClientRect();
    setPos(Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100)));
  }, []);

  const onDown = (e) => {
    if (mode !== 'canvas') return;
    touched.current = true;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    fromPointer(e.clientX);
  };
  const onMove = (e) => {
    if (mode !== 'canvas' || !e.currentTarget.hasPointerCapture?.(e.pointerId)) return;
    fromPointer(e.clientX);
  };

  const legend = SCALE.reduce((acc, z, i) => {
    const prev = i ? SCALE[i - 1].to : 0;
    acc.push({ ...z, w: Math.min(z.to, 100) - prev });
    return acc;
  }, []);

  return (
    <div className="photo">
      <div
        ref={boxRef}
        className="scope"
        onPointerDown={onDown}
        onPointerMove={onMove}
        style={mode === 'canvas' ? undefined : { cursor: 'default' }}
      >
        {mode === 'plain' && (
          <img src={PORTRAIT} alt="Lesego Radebe" width="720" height="860" />
        )}
        <canvas ref={baseRef} role="img" aria-label="Portrait of Lesego Radebe" style={{ display: mode === 'canvas' ? 'block' : 'none' }} />
        <canvas ref={fcRef} aria-hidden="true"
          style={{ display: mode === 'canvas' ? 'block' : 'none', clipPath: `inset(0 ${100 - pos}% 0 0)` }} />
        {mode === 'canvas' && (
          <>
            <div className="handle" style={{ left: `${pos}%` }}>
              <div className="knob" aria-hidden="true">LR</div>
            </div>
            <span className="tag l" style={{ opacity: pos > 18 ? 1 : 0 }}>False colour</span>
            <span className="tag r" style={{ opacity: pos < 82 ? 1 : 0 }}>As shot</span>
            <input
              type="range" min="0" max="100" step="1" value={Math.round(pos)}
              aria-label="Wipe between the photo and its false-colour exposure map"
              onChange={(e) => { touched.current = true; setPos(Number(e.target.value)); }}
            />
          </>
        )}
      </div>
      {mode !== 'plain' && (
        <div className="legend" aria-hidden="true">
          <div className="legend-bar">
            {legend.map((z, i) => (
              <span key={i} style={{ width: `${z.w}%`, background: z.grey ? `linear-gradient(90deg, rgb(${Math.round((i ? SCALE[i - 1].to : 0) * 2.55)},${Math.round((i ? SCALE[i - 1].to : 0) * 2.55)},${Math.round((i ? SCALE[i - 1].to : 0) * 2.55)}), rgb(${Math.round(z.to * 2.55)},${Math.round(z.to * 2.55)},${Math.round(z.to * 2.55)}))` : `rgb(${z.rgb.join(',')})` }} />
            ))}
          </div>
          <div className="legend-keys">
            {SCALE.filter(z => z.label).map(z => <span key={z.label}><i style={{ background: `rgb(${z.rgb.join(',')})` }} />{z.label}</span>)}
          </div>
        </div>
      )}
      <p className="photo-note">
        Drag across the photo. That's false colour, the exposure check I wrote for DaVinci Resolve,
        running live on my face. Green is a perfect mid grey, pink is where skin should sit.
      </p>
    </div>
  );
}

/* ---------- chat preview ---------- */

function ChatPreview() {
  const [msgs, setMsgs] = useState([]);
  const [busy, setBusy] = useState(false);
  const logRef = useRef(null);
  const timers = useRef([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs, busy]);

  const ask = (item) => {
    if (busy) return;
    setBusy(true);
    setMsgs(m => [...m, { role: 'u', text: item.q }]);
    const instant = prefersReducedMotion();
    timers.current.push(setTimeout(() => {
      const id = Date.now();
      setMsgs(m => [...m, { role: 'a', id, item, shown: instant ? item.a.length : 0 }]);
      if (instant) { setBusy(false); return; }
      // Count locally. React applies state updaters lazily, so don't read "done" out of one.
      let shown = 0;
      const step = () => {
        shown = Math.min(item.a.length, shown + 3);
        const now = shown;
        setMsgs(m => m.map(x => (x.id === id ? { ...x, shown: now } : x)));
        if (now >= item.a.length) setBusy(false);
        else timers.current.push(setTimeout(step, 18));
      };
      step();
    }, instant ? 0 : 750));
  };

  const asked = new Set(msgs.filter(m => m.role === 'u').map(m => m.text));
  const last = msgs[msgs.length - 1];
  const thinking = busy && last && last.role === 'u';

  return (
    <div className="chat">
      <div className="chat-top">
        <span className="status"><i /> Enterprise Assistant</span>
        {msgs.length > 0 && (
          <button className="linkbtn" onClick={() => { timers.current.forEach(clearTimeout); setMsgs([]); setBusy(false); }}>
            <RotateCcw size={13} /> Start over
          </button>
        )}
      </div>
      <div className="chat-log" ref={logRef} aria-live="polite">
        {msgs.length === 0 && (
          <div className="chat-empty">
            <strong>Ask it something</strong>
            Pick a question below. Try the last one to see what happens when the answer isn't in the documents.
          </div>
        )}
        {msgs.map((m, i) => m.role === 'u'
          ? <div key={i} className="msg-u">{m.text}</div>
          : (
            <div key={i} className={`msg-a ${m.item.src ? '' : 'miss'}`}>
              {m.item.a.slice(0, m.shown)}
              {m.shown >= m.item.a.length && (
                <div className="src">
                  {m.item.src && <span>{m.item.src}</span>}
                  {m.item.t}
                </div>
              )}
            </div>
          ))}
        {thinking && <div className="dots" aria-label="Thinking"><i /><i /><i /></div>}
      </div>
      <div className="chat-asks">
        {asks.map(a => (
          <button key={a.q} className="ask" disabled={busy || asked.has(a.q)} onClick={() => ask(a)}>{a.q}</button>
        ))}
      </div>
      <p className="chat-foot">
        A scripted preview using the app's fictional sample policies. For your own questions, open the live app.
      </p>
    </div>
  );
}

/* ---------- bits ---------- */

function Built({ stack, tool }) {
  return (
    <p className="built">
      <b>Built with </b>
      {stack.map((s, i) => (
        <React.Fragment key={s}>
          {s === tool ? <mark>{s}</mark> : s}
          {i < stack.length - 1 ? ', ' : ''}
        </React.Fragment>
      ))}
    </p>
  );
}

function Entry({ p, tool }) {
  return (
    <article className="entry" style={{ '--c': CATS[p.cat] }}>
      <span className="cat" style={{ '--c': CATS[p.cat] }}>{p.cat}</span>
      <h3>{p.title}</h3>
      <p>{p.desc}</p>
      <Built stack={p.stack} tool={tool} />
      <div className="entry-foot">
        {p.link
          ? <a href={p.link} target="_blank" rel="noopener noreferrer">{p.linkLabel} <ArrowUpRight size={15} /></a>
          : p.client
            ? <><Lock size={13} /> Client work, kept confidential</>
            : <>Personal build</>}
      </div>
    </article>
  );
}

/* ---------- page ---------- */

export default function Portfolio() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState('');
  const [view, setView] = useState({ type: 'cat', value: 'All' });
  const [lights, setLights] = useState(() => {
    try { return localStorage.getItem('lr-lights') || 'on'; } catch { return 'on'; }
  });
  const [copied, setCopied] = useState(false);
  const tcRef = useRef(null);
  const headRef = useRef(null);

  // Safety net for fonts. index.html should already have this link.
  useLayoutEffect(() => {
    if (!document.querySelector('link[data-portfolio-fonts]') && !document.querySelector('link[href*="Big+Shoulders"]')) {
      const l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = FONT_HREF;
      l.dataset.portfolioFonts = '';
      document.head.appendChild(l);
    }
  }, []);

  // Lights: remember the choice, paint the body so overscroll matches.
  useEffect(() => {
    try { localStorage.setItem('lr-lights', lights); } catch { /* private mode, no big deal */ }
    const bg = lights === 'off' ? '#232427' : '#E7E7E4';
    document.body.style.background = bg;
    document.body.style.margin = '0';
    // keep index.html's pre-paint class and the mobile browser bar in sync
    document.documentElement.classList.toggle('lights-off', lights === 'off');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg);
  }, [lights]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'l' && e.key !== 'L') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      setLights(v => (v === 'on' ? 'off' : 'on'));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Nav timecode and playhead, driven by scroll. Written straight to the DOM, no re-renders.
  useEffect(() => {
    let raf = 0;
    const paint = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      const frames = Math.round(p * RUNTIME_S * 25);
      const ff = frames % 25, s = Math.floor(frames / 25) % 60, m = Math.floor(frames / 1500);
      const pad = (n) => String(n).padStart(2, '0');
      if (tcRef.current) tcRef.current.textContent = `00:${pad(m)}:${pad(s)}:${pad(ff)}`;
      if (headRef.current) headRef.current.style.transform = `scaleX(${p})`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(paint); };
    paint();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf); };
  }, []);

  useEffect(() => {
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    document.querySelectorAll('.site section[id]').forEach(s => obs.observe(s));
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  const go = (e, id) => {
    e.preventDefault();
    setMenuOpen(false);
    const el = document.querySelector(id);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 64, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };

  const counts = useMemo(() => {
    const byCat = {}, byTool = {};
    allWork.forEach(p => {
      byCat[p.cat] = (byCat[p.cat] || 0) + 1;
      p.stack.forEach(s => { byTool[s] = (byTool[s] || 0) + 1; });
    });
    return { byCat, byTool };
  }, []);

  const matches = (p) =>
    view.type === 'tool' ? p.stack.includes(view.value)
      : view.value === 'All' || p.cat === view.value;

  const showFeatured = matches(featured);
  const shown = projects.filter(matches);
  const tool = view.type === 'tool' ? view.value : null;

  const pickTool = (t) => {
    setView({ type: 'tool', value: t });
    const el = document.querySelector('#work');
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 64, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  const LightsBtn = (
    <button className="lights" onClick={() => setLights(v => (v === 'on' ? 'off' : 'on'))} aria-pressed={lights === 'off'}>
      {lights === 'on' ? <LightbulbOff size={15} /> : <Lightbulb size={15} />}
      {lights === 'on' ? 'Lights off' : 'Lights on'}
    </button>
  );

  return (
    <div className="site" data-lights={lights}>
      <style>{styles}</style>

      <nav className="nav" aria-label="Main">
        <div className="wrap nav-inner">
          <a href="#top" className="logo" onClick={e => go(e, '#top')} aria-label="Lesego Radebe, back to top">
            <span className="logo-scale" aria-hidden="true">
              {WEDGE.map(c => <span key={c} style={{ background: c }} />)}
            </span>
            Lesego
          </a>
          <div className="nav-links">
            {nav.map(l => (
              <a key={l.href} href={l.href} onClick={e => go(e, l.href)} className={active === l.href.slice(1) ? 'on' : ''}>{l.label}</a>
            ))}
          </div>
          <span className="tc" ref={tcRef} aria-hidden="true" title="Timecode. It runs as you scroll.">00:00:00:00</span>
          {LightsBtn}
          <button className="burger" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(o => !o)}>
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
        <div className="playhead" ref={headRef} />
      </nav>

      <div className={`drawer ${menuOpen ? 'open' : ''}`}>
        {nav.map(l => <a key={l.href} href={l.href} onClick={e => go(e, l.href)}>{l.label}</a>)}
        {LightsBtn}
      </div>

      <main>
        {/* HERO */}
        <header id="top" className="hero">
          <div className="wrap hero-grid">
            <h1 className="hero-name">
              <span className="line"><span>Lesego</span></span>
              <span className="line"><span>Radebe</span></span>
            </h1>

            <Portrait />

            <div className="hero-copy">
              <p className="hero-lede">
                I sit between the business and the build. I gather the requirements, model the process,
                engineer the data, then ship the reports and apps people actually open on a Monday morning.
              </p>
              <p className="hero-aside">
                After hours I shoot and grade film, which is why there's a colour tool wrapped around my face.
              </p>
              <div className="hero-actions">
                <a href="#work" onClick={e => go(e, '#work')} className="btn btn-solid">See my work</a>
                <a href={`mailto:${EMAIL}`} className="btn btn-line">Email me</a>
              </div>
              <div className="hero-meta">
                <span><MapPin size={15} /> Johannesburg, happy to work remote</span>
                <span className="icon-links">
                  <a href="https://www.linkedin.com/in/lesego-radebe-a60b95204" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><Linkedin size={16} /></a>
                  <a href="https://github.com/lesego1005" target="_blank" rel="noopener noreferrer" aria-label="GitHub"><Github size={16} /></a>
                  <a href={`mailto:${EMAIL}`} aria-label="Email"><Mail size={16} /></a>
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* WHAT I DO */}
        <section id="about" className="section">
          <div className="wrap about">
            <div className="about-text">
              <h2 className="h2">Analyst brain, builder's hands</h2>
              <p className="lede">
                I'm the person who can sit with the business in the morning and the developers in the afternoon,
                and leave both meetings with the same picture.
              </p>
              <p style={{ marginTop: '1rem' }}>
                I came into data through the <strong>ExploreAI and ALX data science fellowship</strong> and a data
                engineering internship at <strong>CAPACITI</strong>, and I've finished all <strong>16 courses of the IBM Data
                Engineering</strong> certificate. Since then it's been client delivery across Power BI, Fabric,
                Power Platform, SQL Server, WordPress and Dynamics 365.
              </p>
            </div>
            <div className="lanes">
              {lanes.map(l => (
                <div key={l.title} className="lane" style={{ '--c': l.c }}>
                  <h3>{l.title}</h3>
                  <p>{l.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* WORK */}
        <section id="work" className="section">
          <div className="wrap">
            <div className="head">
              <h2 className="h2">Work</h2>
              <p className="lede">
                Client delivery and my own builds. Client work is confidential, so those entries describe
                the job without linking to it. The colour on each one tells you what kind of work it is.
              </p>
            </div>

            <div className="filters" role="group" aria-label="Filter work by type">
              <button className="filter" aria-pressed={view.type === 'cat' && view.value === 'All'} onClick={() => setView({ type: 'cat', value: 'All' })}>
                Everything <span className="n">{allWork.length}</span>
              </button>
              {Object.keys(CATS).map(c => (
                <button key={c} className="filter" style={{ '--c': CATS[c] }}
                        aria-pressed={view.type === 'cat' && view.value === c}
                        onClick={() => setView({ type: 'cat', value: c })}>
                  <span className="dot" /> {c} <span className="n">{counts.byCat[c] || 0}</span>
                </button>
              ))}
            </div>

            {tool && (
              <p className="toolnote" role="status">
                <span>Showing work built with <strong>{tool}</strong></span>
                <button className="linkbtn" onClick={() => setView({ type: 'cat', value: 'All' })}>Show everything</button>
                <a className="linkbtn" href="#toolkit" onClick={e => go(e, '#toolkit')}>Back to the toolkit</a>
              </p>
            )}

            {showFeatured && (
              <article className="feature">
                <div>
                  <span className="cat" style={{ '--c': CATS.AI }}>AI, personal build</span>
                  <h3>{featured.title}</h3>
                  <p className="feature-desc">{featured.desc}</p>
                  <ul>{featured.points.map(pt => <li key={pt}>{pt}</li>)}</ul>
                  <Built stack={featured.stack} tool={tool} />
                  <div className="feature-links">
                    <a className="btn btn-solid" href={LIVE_APP} target="_blank" rel="noopener noreferrer">Try the live app <ArrowUpRight size={16} /></a>
                    <a className="btn btn-line" href={AI_REPO} target="_blank" rel="noopener noreferrer"><Github size={16} /> Read the code</a>
                  </div>
                  <p className="wake">Runs on a free tier. If it's asleep, hit wake up and give it under a minute.</p>
                </div>
                <ChatPreview />
              </article>
            )}

            {shown.length > 0 ? (
              <div className="list">
                {shown.map(p => <Entry key={p.title} p={p} tool={tool} />)}
              </div>
            ) : (!showFeatured && <p className="empty">Nothing in this pile yet. Pick another filter.</p>)}
          </div>
        </section>

        {/* TOOLKIT */}
        <section id="toolkit" className="section">
          <div className="wrap">
            <div className="head">
              <h2 className="h2">Toolkit</h2>
              <p className="lede">
                Everything here has been used on real work, not just a tutorial. Underlined tools show up in the
                projects above. Tap one and the work list filters to match, like a cross-filter in Power BI.
              </p>
            </div>
            <div className="kit">
              {kit.map(g => (
                <div key={g.group}>
                  <h3>{g.group}</h3>
                  <div className="tools">
                    {g.items.map(t => counts.byTool[t]
                      ? <button key={t} className="tool-btn" onClick={() => pickTool(t)} aria-label={`${t}, show ${counts.byTool[t]} project${counts.byTool[t] > 1 ? 's' : ''}`}>{t}<sup>{counts.byTool[t]}</sup></button>
                      : <span key={t}>{t}</span>)}
                  </div>
                </div>
              ))}
            </div>

            <div className="certs">
              <div>
                <h3 className="h3">Certifications and study</h3>
                <div className="edu">
                  <span><strong>BSc Medical Sciences</strong>, 80+ credits, University of Pretoria</span>
                  <span><strong>NSC with a Bachelor's pass</strong>, Hoërskool Suiderlig</span>
                </div>
              </div>
              <ul className="cert-list">
                {certs.map(c => (
                  <li key={c.name}>
                    <span className="cert-name">{c.name}</span>
                    <span className="cert-year">{c.year}</span>
                    <span className="cert-issuer">{c.issuer}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* OFF THE CLOCK */}
        <section id="off-the-clock" className="section">
          <div className="wrap">
            <div className="head">
              <h2 className="h2">Off the clock</h2>
              <p className="lede">Same instinct as the data work, just with pixels: get the detail right and make it hold up.</p>
            </div>
            <div className="beyond">
              <div className="bcard dark">
                <span className="k"><Camera size={15} /> So Exposed, since 2022</span>
                <h3>I shoot and grade</h3>
                <p>
                  My photo and video studio. Music videos, brand launches, events, product and restaurant content
                  across Joburg and the Vaal, taken from the brief all the way to the final grade.
                </p>
                <div className="grade" aria-hidden="true">
                  {['#14110F', '#2B201A', '#4F3324', '#8A5233', '#C07A4A', '#E2B27D', '#F2DDBB'].map(c => <span key={c} style={{ background: c }} />)}
                </div>
                <a className="more" href="https://soexposed.co.za" target="_blank" rel="noopener noreferrer">Visit soexposed.co.za <ArrowUpRight size={16} /></a>
              </div>
              <div className="bcard lightc">
                <span className="k">Colour science</span>
                <h3>I write my own DCTLs</h3>
                <p>
                  Balance is a false-colour tool I wrote for DaVinci Resolve to check exposure and balance on set
                  and in the grade. I'm building out a filmic set around it, with white balance and skin tone tools
                  on the bench right now.
                </p>
                <div className="try">
                  <a className="linkbtn" href="#top" onClick={e => go(e, '#top')}>Try Balance on my portrait</a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CONTACT */}
        <section id="contact" className="section">
          <div className="wrap contact">
            <div>
              <h2 className="h2">Got a problem worth solving?</h2>
              <p className="lede">
                A role, a Power Platform build, a migration that won't reconcile or a dashboard nobody trusts yet.
                Send it over and you'll get a proper reply, not a template.
              </p>
            </div>
            <ul className="contact-links">
              {[
                { icon: <Linkedin size={20} />, label: 'LinkedIn', value: 'lesego-radebe-a60b95204', href: 'https://www.linkedin.com/in/lesego-radebe-a60b95204' },
                { icon: <Github size={20} />, label: 'GitHub', value: 'lesego1005', href: 'https://github.com/lesego1005' },
                { icon: <Camera size={20} />, label: 'So Exposed', value: 'soexposed.co.za', href: 'https://soexposed.co.za' },
              ].map(l => (
                <li key={l.label}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer">
                    {l.icon}<span>{l.label}</span><small>{l.value}</small><ArrowUpRight size={16} />
                  </a>
                </li>
              ))}
            </ul>
            <div className="mailrow">
              <a className="mail-big" href={`mailto:${EMAIL}`}>{EMAIL}</a>
              <button className="btn btn-line" onClick={copyEmail}>
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? 'Copied' : 'Copy email'}
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap">
          <span>© {new Date().getFullYear()} Lesego Radebe. Built by hand in Johannesburg.</span>
          <span>Press <kbd>L</kbd> to switch the lights.</span>
        </div>
      </footer>
    </div>
  );
}
