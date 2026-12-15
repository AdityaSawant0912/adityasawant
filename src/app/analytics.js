"use client";

// Vantage analytics: sends to the self-hosted collector (R:/vantage-collector).
// Off when NEXT_PUBLIC_VANTAGE_ENDPOINT is unset.

import { useEffect } from "react";
import { useReportWebVitals } from "next/web-vitals";

const ENDPOINT = process.env.NEXT_PUBLIC_VANTAGE_ENDPOINT;
let tracker = null;
const early = []; // events fired before the tracker loads
let started = null;

/** Records a custom event (name: lowercase dotted, e.g. "demo.use"). Safe to call from anywhere. */
export function track(name, props) {
  if (tracker) tracker.track(name, props);
  else if (ENDPOINT && early.length < 50) early.push([name, props]);
}

const clip = (s, n = 200) => (s == null ? null : String(s).slice(0, n));
const areaOf = (el) => el?.closest("section[id], header[id], nav, footer")?.id || el?.closest("nav, footer")?.tagName.toLowerCase() || null;

// Device and visit context, sent once per pageview. Budget: core allows 32 props per event;
// the tracker adds up to 3 and the collector up to 7, so this stays at 22 or fewer.
function context() {
  const n = navigator;
  const c = n.connection;
  const mm = (q) => matchMedia(q).matches;
  const props = {
    title: clip(document.title),
    screen: `${screen.width}x${screen.height}`,
    viewport: `${innerWidth}x${innerHeight}`,
    dpr: devicePixelRatio,
    lang: n.language,
    langs: clip((n.languages || []).join(",")),
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
    tz_offset: new Date().getTimezoneOffset(),
    touch_points: n.maxTouchPoints,
    cpu_cores: n.hardwareConcurrency ?? null,
    device_memory: n.deviceMemory ?? null,
    conn: c?.effectiveType ?? null,
    save_data: c?.saveData ?? null,
    dark: mm("(prefers-color-scheme: dark)"),
    reduced_motion: mm("(prefers-reduced-motion: reduce)"),
  };
  const q = new URLSearchParams(location.search);
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "ref"]) {
    if (q.get(k)) props[k] = clip(q.get(k));
  }
  return Object.fromEntries(Object.entries(props).filter(([, v]) => v !== null && v !== undefined));
}

async function start() {
  const { createTracker } = await import("@usevantage/tracker");
  const { createItemTracker } = await import("@usevantage/tracker/items");
  const t = createTracker({ endpoint: ENDPOINT, autoPageview: false, persistQueue: true });
  t.trackPageview(undefined, context());
  tracker = t;
  early.splice(0).forEach(([name, props]) => t.track(name, props));

  // Impressions (visible time per section and project card), item.click on cards,
  // and page.leave with active time and max scroll depth.
  const items = createItemTracker(t, { idleMs: 30000 });
  document.querySelectorAll("header[id], section").forEach((el, i) =>
    items.observe(el, { itemType: "section", itemId: el.id || el.querySelector("h2")?.textContent || `section-${i}`, position: i }),
  );
  document.querySelectorAll("[data-vantage-type]").forEach((el, i) =>
    items.observe(el, { itemType: el.dataset.vantageType, itemId: el.dataset.vantageId, placement: areaOf(el), position: i }),
  );
  items.trackClicks(document.body);

  const onLink = (e) => {
    const a = e.target.closest?.("a[href]");
    if (!a) return;
    const url = new URL(a.href, location.href);
    track("link.click", {
      href: clip(a.href, 500),
      text: clip(a.textContent.trim(), 120),
      label: clip(a.getAttribute("aria-label"), 120),
      kind: url.protocol === "mailto:" ? "email" : url.origin === location.origin ? "internal" : "outbound",
      area: areaOf(a),
      button: e.button,
    });
  };
  const onToggle = (e) => {
    if (e.target.tagName !== "DETAILS") return;
    track("experience.toggle", { company: clip(e.target.querySelector("summary strong")?.textContent), open: e.target.open });
  };
  const onCopy = () => {
    const sel = document.getSelection();
    track("text.copy", { text: clip(sel?.toString(), 300), area: areaOf(sel?.anchorNode?.parentElement) });
  };
  const onError = (e) =>
    track("js.error", { message: clip(e.message || e.reason?.message || e.reason, 300), source: clip(e.filename, 300), line: e.lineno ?? null });
  const onResize = debounce(() => track("viewport.resize", { viewport: `${innerWidth}x${innerHeight}` }), 1000);

  document.addEventListener("click", onLink, true);
  document.addEventListener("auxclick", onLink, true);
  document.addEventListener("toggle", onToggle, true); // toggle doesn't bubble
  document.addEventListener("copy", onCopy);
  addEventListener("error", onError);
  addEventListener("unhandledrejection", onError);
  addEventListener("resize", onResize);
}

function debounce(fn, ms) {
  let t;
  return () => {
    clearTimeout(t);
    t = setTimeout(fn, ms);
  };
}

export default function Analytics() {
  useReportWebVitals((m) => track("perf.vital", { metric: m.name, value: Math.round(m.value * 1000) / 1000, rating: m.rating ?? null, nav_type: m.navigationType ?? null }));
  useEffect(() => {
    // Once per page load: listeners live as long as the page (single route, no teardown),
    // and React's dev double-effect can't fire a second pageview.
    if (ENDPOINT) started ??= start().catch((e) => console.warn("analytics off:", e));
  }, []);
  return null;
}
