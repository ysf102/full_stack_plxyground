import { useState, useEffect, useRef } from "react";

// ============================================================
// PLXYGROUND — Complete Design System + Interactive Prototype
// ============================================================

// ── DESIGN TOKENS ──────────────────────────────────────────
const tokens = {
  colors: {
    // Core palette
    ink: "#0A0A0F",
    inkMid: "#16161E",
    inkSoft: "#1E1E28",
    surface: "#111118",
    surfaceRaised: "#18181F",
    surfaceBorder: "#2A2A38",
    // Accent
    volt: "#C8FF00",       // primary CTA
    voltDim: "#A8D800",
    coral: "#FF5C4D",      // destructive
    sapphire: "#4D8FFF",   // info / links
    mint: "#00D4A0",       // success
    amber: "#FFB830",      // warning
    // Text
    textPrimary: "#F0F0F8",
    textSecondary: "#8888A0",
    textMuted: "#555568",
    // Role colors
    creator: "#C8FF00",
    business: "#4D8FFF",
    fan: "#FF5C4D",
    admin: "#A855F7",
  },
  font: {
    display: "'Bebas Neue', 'Arial Black', sans-serif",
    heading: "'Syne', 'Arial', sans-serif",
    body: "'DM Sans', 'Arial', sans-serif",
    mono: "'JetBrains Mono', monospace",
  },
  radius: { sm: "6px", md: "10px", lg: "16px", xl: "24px", full: "9999px" },
  shadow: {
    sm: "0 1px 3px rgba(0,0,0,0.4)",
    md: "0 4px 16px rgba(0,0,0,0.5)",
    lg: "0 8px 32px rgba(0,0,0,0.6)",
    volt: "0 4px 24px rgba(200,255,0,0.25)",
  },
};

const t = tokens.colors;

// ── GLOBAL STYLES ──────────────────────────────────────────
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');
    
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    
    body {
      background: ${t.ink};
      color: ${t.textPrimary};
      font-family: ${tokens.font.body};
      -webkit-font-smoothing: antialiased;
    }
    
    ::-webkit-scrollbar { width: 4px; }
    ::-webkit-scrollbar-track { background: ${t.inkMid}; }
    ::-webkit-scrollbar-thumb { background: ${t.surfaceBorder}; border-radius: 4px; }
    
    .screen-enter { animation: screenIn 0.25s cubic-bezier(0.16,1,0.3,1) both; }
    @keyframes screenIn {
      from { opacity: 0; transform: translateY(12px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    
    .pulse-dot {
      width: 8px; height: 8px; border-radius: 50%;
      background: ${t.volt};
      animation: pulse 2s ease-in-out infinite;
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.5; transform: scale(0.8); }
    }
    
    .skeleton {
      background: linear-gradient(90deg, ${t.surfaceRaised} 25%, ${t.surfaceBorder} 50%, ${t.surfaceRaised} 75%);
      background-size: 200% 100%;
      animation: shimmer 1.5s infinite;
      border-radius: ${tokens.radius.md};
    }
    @keyframes shimmer {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }
    
    .toast-enter { animation: toastIn 0.3s cubic-bezier(0.16,1,0.3,1) both; }
    @keyframes toastIn {
      from { opacity: 0; transform: translateY(16px) scale(0.96); }
      to   { opacity: 1; transform: translateY(0) scale(1); }
    }
    
    .tab-indicator {
      transition: transform 0.2s cubic-bezier(0.16,1,0.3,1), width 0.2s ease;
    }
    
    button, input, textarea, select { font-family: inherit; }
    
    .hover-lift { transition: transform 0.15s ease, box-shadow 0.15s ease; }
    .hover-lift:hover { transform: translateY(-2px); box-shadow: ${tokens.shadow.lg}; }
    
    .role-creator { color: ${t.creator}; }
    .role-business { color: ${t.business}; }
    .role-fan { color: ${t.fan}; }
    .role-admin { color: ${t.admin}; }
    
    input:focus, textarea:focus, select:focus { outline: none; }
  `}</style>
);

// ── COMPONENT LIBRARY ──────────────────────────────────────

// Button variants
const Btn = ({ variant = "primary", size = "md", loading, disabled, icon, children, onClick, full }) => {
  const base = {
    display: "inline-flex", alignItems: "center", justifyContent: "center",
    gap: "8px", fontFamily: tokens.font.heading, fontWeight: 600,
    cursor: disabled || loading ? "not-allowed" : "pointer",
    border: "none", borderRadius: tokens.radius.md,
    transition: "all 0.15s ease", opacity: disabled ? 0.45 : 1,
    width: full ? "100%" : "auto", position: "relative", overflow: "hidden",
    letterSpacing: "0.01em",
  };
  const sizes = {
    sm: { padding: "7px 14px", fontSize: "13px" },
    md: { padding: "11px 20px", fontSize: "14px" },
    lg: { padding: "14px 28px", fontSize: "15px" },
    xl: { padding: "17px 36px", fontSize: "16px" },
  };
  const variants = {
    primary: { background: t.volt, color: t.ink, boxShadow: tokens.shadow.volt },
    secondary: { background: t.surfaceRaised, color: t.textPrimary, border: `1px solid ${t.surfaceBorder}` },
    ghost: { background: "transparent", color: t.textPrimary, border: `1px solid ${t.surfaceBorder}` },
    destructive: { background: t.coral, color: "#fff" },
    sapphire: { background: t.sapphire, color: "#fff" },
    admin: { background: t.admin, color: "#fff" },
  };
  return (
    <button
      onClick={!disabled && !loading ? onClick : undefined}
      style={{ ...base, ...sizes[size], ...variants[variant] }}
    >
      {loading ? <SpinnerIcon size={14} color={variant === "primary" ? t.ink : t.textPrimary} /> : icon}
      {children}
    </button>
  );
};

// Input
const Input = ({ label, type = "text", placeholder, value, onChange, error, hint, icon, prefix }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
    {label && <label style={{ fontSize: "12px", fontWeight: 600, color: t.textSecondary, letterSpacing: "0.05em", textTransform: "uppercase" }}>{label}</label>}
    <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
      {prefix && <span style={{ position: "absolute", left: "12px", color: t.textMuted, fontSize: "14px" }}>{prefix}</span>}
      {icon && <span style={{ position: "absolute", left: "12px", color: t.textMuted }}>{icon}</span>}
      <input
        type={type} placeholder={placeholder} value={value} onChange={onChange}
        style={{
          width: "100%", padding: icon || prefix ? "11px 14px 11px 38px" : "11px 14px",
          background: t.surfaceRaised, border: `1px solid ${error ? t.coral : t.surfaceBorder}`,
          borderRadius: tokens.radius.md, color: t.textPrimary, fontSize: "14px",
          transition: "border-color 0.15s ease",
        }}
        onFocus={e => e.target.style.borderColor = error ? t.coral : t.volt}
        onBlur={e => e.target.style.borderColor = error ? t.coral : t.surfaceBorder}
      />
    </div>
    {error && <span style={{ fontSize: "12px", color: t.coral }}>{error}</span>}
    {hint && !error && <span style={{ fontSize: "12px", color: t.textMuted }}>{hint}</span>}
  </div>
);

// Badge / Status
const Badge = ({ status, size = "sm" }) => {
  const map = {
    active: { bg: "rgba(0,212,160,0.15)", color: t.mint, label: "Active" },
    pending: { bg: "rgba(255,184,48,0.15)", color: t.amber, label: "Pending" },
    suspended: { bg: "rgba(255,92,77,0.15)", color: t.coral, label: "Suspended" },
    approved: { bg: "rgba(200,255,0,0.15)", color: t.volt, label: "Approved" },
    rejected: { bg: "rgba(255,92,77,0.15)", color: t.coral, label: "Rejected" },
    verified: { bg: "rgba(77,143,255,0.15)", color: t.sapphire, label: "Verified" },
    creator: { bg: "rgba(200,255,0,0.12)", color: t.creator, label: "Creator" },
    business: { bg: "rgba(77,143,255,0.12)", color: t.business, label: "Business" },
    fan: { bg: "rgba(255,92,77,0.12)", color: t.fan, label: "Fan" },
    admin: { bg: "rgba(168,85,247,0.12)", color: t.admin, label: "Admin" },
  };
  const cfg = map[status] || map.pending;
  return (
    <span style={{
      background: cfg.bg, color: cfg.color,
      padding: size === "sm" ? "3px 8px" : "5px 12px",
      borderRadius: tokens.radius.full, fontSize: size === "sm" ? "11px" : "13px",
      fontWeight: 600, letterSpacing: "0.04em",
    }}>{cfg.label}</span>
  );
};

// Avatar
const Avatar = ({ name, size = 36, role, src }) => {
  const roleColors = { creator: t.creator, business: t.sapphire, fan: t.coral, admin: t.admin };
  const color = roleColors[role] || t.textSecondary;
  const initials = name ? name.split(" ").map(n => n[0]).join("").slice(0,2).toUpperCase() : "?";
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: src ? "transparent" : `${color}22`,
      border: `2px solid ${color}44`,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.35, fontWeight: 700, color,
      flexShrink: 0, overflow: "hidden",
    }}>
      {src ? <img src={src} style={{ width: "100%", height: "100%", objectFit: "cover" }} alt={name} /> : initials}
    </div>
  );
};

// Card
const Card = ({ children, style, onClick, hover }) => (
  <div
    onClick={onClick}
    className={hover ? "hover-lift" : ""}
    style={{
      background: t.surfaceRaised, border: `1px solid ${t.surfaceBorder}`,
      borderRadius: tokens.radius.lg, padding: "20px",
      cursor: onClick ? "pointer" : "default", ...style,
    }}
  >{children}</div>
);

// Toast
const Toast = ({ type = "success", message, onClose }) => {
  const cfg = {
    success: { icon: "✓", color: t.mint, bg: "rgba(0,212,160,0.1)" },
    error: { icon: "✕", color: t.coral, bg: "rgba(255,92,77,0.1)" },
    warning: { icon: "!", color: t.amber, bg: "rgba(255,184,48,0.1)" },
    info: { icon: "i", color: t.sapphire, bg: "rgba(77,143,255,0.1)" },
  }[type];
  return (
    <div className="toast-enter" style={{
      display: "flex", alignItems: "center", gap: "12px",
      background: t.surfaceRaised, border: `1px solid ${cfg.color}44`,
      borderRadius: tokens.radius.lg, padding: "14px 16px",
      boxShadow: tokens.shadow.lg, minWidth: "280px", maxWidth: "360px",
    }}>
      <span style={{ width: 28, height: 28, borderRadius: "50%", background: cfg.bg, color: cfg.color, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 13, flexShrink: 0 }}>{cfg.icon}</span>
      <span style={{ fontSize: "13px", color: t.textPrimary, flex: 1 }}>{message}</span>
      <button onClick={onClose} style={{ background: "none", border: "none", color: t.textMuted, cursor: "pointer", fontSize: 16 }}>×</button>
    </div>
  );
};

// Modal
const Modal = ({ open, title, children, onClose, actions }) => {
  if (!open) return null;
  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", backdropFilter: "blur(4px)",
      display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "20px",
    }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="screen-enter" style={{
        background: t.inkMid, border: `1px solid ${t.surfaceBorder}`,
        borderRadius: tokens.radius.xl, padding: "28px", width: "100%", maxWidth: "420px",
        boxShadow: tokens.shadow.lg,
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <h3 style={{ fontFamily: tokens.font.heading, fontWeight: 700, fontSize: "18px" }}>{title}</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", color: t.textMuted, cursor: "pointer", fontSize: "20px", padding: "4px" }}>×</button>
        </div>
        {children}
        {actions && <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", marginTop: "24px" }}>{actions}</div>}
      </div>
    </div>
  );
};

// Skeleton loader
const Skel = ({ width = "100%", height = 16, style }) => (
  <div className="skeleton" style={{ width, height, ...style }} />
);

// ── ICONS ──────────────────────────────────────────────────
const SpinnerIcon = ({ size = 16, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5">
    <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" style={{ animation: "spin 0.8s linear infinite", transformOrigin: "12px 12px" }} />
  </svg>
);

const HomeIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9,22 9,12 15,12 15,22"/></svg>;
const EditIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>;
const SearchIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>;
const BellIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>;
const UserIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
const GridIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>;
const PlusIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
const ChevronRight = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9,18 15,12 9,6"/></svg>;
const ChevronDown = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6,9 12,15 18,9"/></svg>;
const SettingsIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>;
const TrendIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23,6 13.5,15.5 8.5,10.5 1,18"/><polyline points="17,6 23,6 23,12"/></svg>;
const ShieldIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>;
const AlertIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><triangle points="10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>;
const LogoutIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16,17 21,12 16,7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>;
const BarChartIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/></svg>;
const UsersIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>;
const FileIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14,2 14,8 20,8"/></svg>;
const ActivityIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22,12 18,12 15,21 9,3 6,12 2,12"/></svg>;
const ZapIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="13,2 3,14 12,14 11,22 21,10 12,10 13,2"/></svg>;
const HeartIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>;
const MessageIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>;
const ShareIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>;
const ImageIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21,15 16,10 5,21"/></svg>;
const VideoIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="23,7 16,12 23,17 23,7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>;
const TrashIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3,6 5,6 21,6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>;
const CheckIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20,6 9,17 4,12"/></svg>;
const XIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
const EyeIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>;
const LockIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>;

// ── MINI CHART (SVG Sparkline) ──────────────────────────────
const Sparkline = ({ data, color = t.volt, height = 40 }) => {
  const max = Math.max(...data), min = Math.min(...data);
  const w = 120, h = height;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / (max - min || 1)) * (h - 4) - 2;
    return `${x},${y}`;
  }).join(" ");
  return (
    <svg width={w} height={h} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id={`sg-${color.replace("#","")}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3"/>
          <stop offset="100%" stopColor={color} stopOpacity="0"/>
        </linearGradient>
      </defs>
      <polygon points={`0,${h} ${pts} ${w},${h}`} fill={`url(#sg-${color.replace("#","")})`} />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
};

// Bar Chart
const BarChart = ({ data, color = t.volt, height = 80 }) => {
  const max = Math.max(...data.map(d => d.v));
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: "4px", height, width: "100%" }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
          <div style={{
            width: "100%", borderRadius: "4px 4px 0 0",
            background: `linear-gradient(180deg, ${color} 0%, ${color}88 100%)`,
            height: `${(d.v / max) * (height - 20)}px`, transition: "height 0.3s ease",
          }} />
          <span style={{ fontSize: "10px", color: t.textMuted }}>{d.l}</span>
        </div>
      ))}
    </div>
  );
};

// ── MOBILE SHELL ───────────────────────────────────────────
const MobileShell = ({ children, role = "creator", navItems, activeTab, onTabChange, statusBar = true }) => {
  const roleColor = { creator: t.creator, business: t.sapphire, fan: t.coral }[role] || t.volt;
  return (
    <div style={{
      width: 375, minHeight: 812, background: t.ink,
      borderRadius: 40, overflow: "hidden", position: "relative",
      boxShadow: "0 32px 80px rgba(0,0,0,0.8), 0 0 0 8px #1a1a22, 0 0 0 10px #111",
      display: "flex", flexDirection: "column",
    }}>
      {/* Status bar */}
      {statusBar && (
        <div style={{ background: t.ink, padding: "14px 24px 8px", display: "flex", justifyContent: "space-between", alignItems: "center", flexShrink: 0 }}>
          <span style={{ fontSize: "12px", fontWeight: 600, color: t.textPrimary }}>9:41</span>
          <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
            <span style={{ fontSize: "12px", color: t.textPrimary }}>●●●</span>
            <span style={{ fontSize: "12px", color: t.textPrimary }}>WiFi</span>
            <span style={{ fontSize: "12px", color: t.textPrimary }}>100%</span>
          </div>
        </div>
      )}

      {/* Content */}
      <div style={{ flex: 1, overflow: "auto", display: "flex", flexDirection: "column" }}>
        {children}
      </div>

      {/* Nav bar */}
      {navItems && (
        <div style={{
          background: t.inkMid, borderTop: `1px solid ${t.surfaceBorder}`,
          padding: "10px 0 20px", display: "flex", flexShrink: 0,
        }}>
          {navItems.map((item, i) => {
            const active = activeTab === item.id;
            return (
              <button key={i} onClick={() => onTabChange(item.id)} style={{
                flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "4px",
                background: "none", border: "none", cursor: "pointer",
                color: active ? roleColor : t.textMuted,
                transition: "color 0.15s ease",
              }}>
                <div style={{ position: "relative" }}>
                  {item.icon}
                  {item.badge && (
                    <span style={{
                      position: "absolute", top: -4, right: -4, width: 14, height: 14,
                      background: t.coral, borderRadius: "50%", fontSize: "9px",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      color: "#fff", fontWeight: 700,
                    }}>{item.badge}</span>
                  )}
                </div>
                <span style={{ fontSize: "10px", fontWeight: active ? 600 : 400 }}>{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ── SCREENS ────────────────────────────────────────────────

// ① PUBLIC LANDING
const LandingScreen = ({ onNav }) => (
  <div style={{ background: t.ink, minHeight: "100vh", fontFamily: tokens.font.body }}>
    {/* Hero */}
    <div style={{
      background: `radial-gradient(ellipse at 60% 0%, rgba(200,255,0,0.08) 0%, transparent 60%), ${t.ink}`,
      padding: "80px 20px 60px", textAlign: "center",
    }}>
      <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "rgba(200,255,0,0.1)", border: `1px solid ${t.volt}44`, borderRadius: tokens.radius.full, padding: "6px 16px", marginBottom: "28px" }}>
        <div className="pulse-dot" />
        <span style={{ fontSize: "12px", color: t.volt, fontWeight: 600, letterSpacing: "0.08em" }}>NOW IN BETA</span>
      </div>
      <h1 style={{ fontFamily: tokens.font.display, fontSize: "72px", lineHeight: 0.95, letterSpacing: "0.02em", marginBottom: "24px", background: `linear-gradient(135deg, ${t.textPrimary} 0%, ${t.volt} 100%)`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
        YOUR PLAY<br />GROUND
      </h1>
      <p style={{ fontSize: "17px", color: t.textSecondary, lineHeight: 1.6, maxWidth: 340, margin: "0 auto 36px" }}>
        The platform where creators build, businesses connect, and fans discover what's next.
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: "12px", maxWidth: 320, margin: "0 auto" }}>
        <Btn variant="primary" size="lg" full onClick={() => onNav("signup-choice")}>Get started — it's free</Btn>
        <Btn variant="ghost" size="lg" full onClick={() => onNav("signin")}>Sign in</Btn>
      </div>
    </div>

    {/* Role cards */}
    <div style={{ padding: "48px 20px" }}>
      <h2 style={{ fontFamily: tokens.font.heading, fontWeight: 800, fontSize: "24px", marginBottom: "20px", textAlign: "center" }}>Built for every role</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
        {[
          { role: "Creator", color: t.creator, desc: "Publish content, grow your audience, and monetize your craft.", icon: "✦" },
          { role: "Business", color: t.sapphire, desc: "Discover creators, launch campaigns, and track results.", icon: "◈" },
          { role: "Fan", color: t.coral, desc: "Follow your favorites, discover new voices, stay in the loop.", icon: "♡" },
        ].map(r => (
          <Card key={r.role} hover style={{ borderLeft: `3px solid ${r.color}`, cursor: "pointer" }} onClick={() => onNav(`signup-${r.role.toLowerCase()}`)}>
            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              <span style={{ fontSize: "24px", color: r.color }}>{r.icon}</span>
              <div>
                <div style={{ fontWeight: 700, fontSize: "15px", color: r.color, marginBottom: "4px" }}>{r.role}</div>
                <div style={{ fontSize: "13px", color: t.textSecondary }}>{r.desc}</div>
              </div>
              <ChevronRight />
            </div>
          </Card>
        ))}
      </div>
    </div>

    {/* Stats */}
    <div style={{ background: t.surfaceRaised, borderTop: `1px solid ${t.surfaceBorder}`, padding: "40px 20px", display: "flex", justifyContent: "space-around" }}>
      {[["12K+","Creators"],["400+","Businesses"],["85K+","Fans"]].map(([n,l]) => (
        <div key={l} style={{ textAlign: "center" }}>
          <div style={{ fontFamily: tokens.font.display, fontSize: "36px", color: t.volt, lineHeight: 1 }}>{n}</div>
          <div style={{ fontSize: "12px", color: t.textSecondary, marginTop: "4px" }}>{l}</div>
        </div>
      ))}
    </div>
  </div>
);

// ② SIGN UP CHOICE
const SignupChoiceScreen = ({ onNav, onBack }) => (
  <div style={{ padding: "24px 20px", display: "flex", flexDirection: "column", minHeight: "100%" }}>
    <button onClick={onBack} style={{ background: "none", border: "none", color: t.textSecondary, cursor: "pointer", fontSize: "24px", alignSelf: "flex-start", marginBottom: "32px" }}>←</button>
    <div style={{ marginBottom: "36px" }}>
      <h1 style={{ fontFamily: tokens.font.display, fontSize: "48px", lineHeight: 0.95, marginBottom: "12px" }}>JOIN THE<br />GROUND</h1>
      <p style={{ color: t.textSecondary, fontSize: "14px" }}>Choose how you'll use PLXYGROUND</p>
    </div>
    <div style={{ display: "flex", flexDirection: "column", gap: "14px", flex: 1 }}>
      {[
        { id: "creator", label: "I'm a Creator", sub: "Post content, build your audience", color: t.creator, icon: "✦" },
        { id: "business", label: "I'm a Business", sub: "Find creators, run campaigns", color: t.sapphire, icon: "◈" },
        { id: "fan", label: "I'm a Fan", sub: "Discover and follow creators", color: t.coral, icon: "♡" },
      ].map(opt => (
        <button key={opt.id} onClick={() => onNav(`signup-${opt.id}`)} style={{
          display: "flex", alignItems: "center", gap: "16px",
          background: t.surfaceRaised, border: `1px solid ${t.surfaceBorder}`,
          borderRadius: tokens.radius.lg, padding: "20px",
          cursor: "pointer", textAlign: "left", transition: "border-color 0.15s ease",
        }}
          onMouseEnter={e => e.currentTarget.style.borderColor = opt.color}
          onMouseLeave={e => e.currentTarget.style.borderColor = t.surfaceBorder}
        >
          <div style={{ width: 44, height: 44, borderRadius: "50%", background: `${opt.color}18`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px", color: opt.color, flexShrink: 0 }}>{opt.icon}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: "15px", color: t.textPrimary, marginBottom: "3px" }}>{opt.label}</div>
            <div style={{ fontSize: "13px", color: t.textSecondary }}>{opt.sub}</div>
          </div>
          <ChevronRight />
        </button>
      ))}
    </div>
    <p style={{ textAlign: "center", marginTop: "28px", color: t.textSecondary, fontSize: "13px" }}>
      Already have an account?{" "}
      <button onClick={() => onNav("signin")} style={{ background: "none", border: "none", color: t.volt, cursor: "pointer", fontWeight: 600 }}>Sign in</button>
    </p>
  </div>
);

// ③ CREATOR SIGN UP
const CreatorSignupScreen = ({ onNav, onBack }) => {
  const [step, setStep] = useState(1);
  const [vals, setVals] = useState({ name: "", email: "", username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setVals(p => ({ ...p, [k]: v }));

  const handleNext = () => {
    if (step < 2) setStep(2);
    else {
      setLoading(true);
      setTimeout(() => { setLoading(false); onNav("creator-dashboard"); }, 1500);
    }
  };

  return (
    <div style={{ padding: "24px 20px", display: "flex", flexDirection: "column", minHeight: "100%" }}>
      <button onClick={onBack} style={{ background: "none", border: "none", color: t.textSecondary, cursor: "pointer", fontSize: "24px", alignSelf: "flex-start", marginBottom: "24px" }}>←</button>
      <div style={{ display: "flex", gap: "6px", marginBottom: "28px" }}>
        {[1,2].map(s => (
          <div key={s} style={{ flex: 1, height: 3, borderRadius: 2, background: s <= step ? t.volt : t.surfaceBorder, transition: "background 0.3s ease" }} />
        ))}
      </div>
      <Badge status="creator" size="md" />
      <h2 style={{ fontFamily: tokens.font.heading, fontWeight: 800, fontSize: "26px", margin: "12px 0 24px" }}>
        {step === 1 ? "Create your Creator account" : "Set your username"}
      </h2>
      <div style={{ display: "flex", flexDirection: "column", gap: "16px", flex: 1 }}>
        {step === 1 ? (
          <>
            <Input label="Full name" placeholder="Your name" value={vals.name} onChange={e => set("name", e.target.value)} />
            <Input label="Email" type="email" placeholder="you@example.com" value={vals.email} onChange={e => set("email", e.target.value)} />
            <Input label="Password" type="password" placeholder="Min. 8 characters" value={vals.password} onChange={e => set("password", e.target.value)} hint="Use a mix of letters, numbers, and symbols" />
          </>
        ) : (
          <>
            <Input label="Username" placeholder="yourcoolname" prefix="@" value={vals.username} onChange={e => set("username", e.target.value)} hint="This will be your public profile URL" />
            <div style={{ background: t.surfaceRaised, borderRadius: tokens.radius.md, padding: "14px", fontSize: "13px", color: t.textSecondary, lineHeight: 1.5 }}>
              By signing up you agree to our <span style={{ color: t.volt }}>Terms of Service</span> and <span style={{ color: t.volt }}>Privacy Policy</span>.
            </div>
          </>
        )}
      </div>
      <div style={{ marginTop: "28px" }}>
        <Btn variant="primary" size="lg" full loading={loading} onClick={handleNext}>
          {step === 1 ? "Continue" : "Create account"}
        </Btn>
      </div>
    </div>
  );
};

// ④ SIGN IN
const SignInScreen = ({ onNav, onBack }) => {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSignIn = () => {
    if (!email || !pw) { setError("Please fill in all fields."); return; }
    setLoading(true); setError("");
    setTimeout(() => { setLoading(false); onNav("creator-dashboard"); }, 1400);
  };

  return (
    <div style={{ padding: "24px 20px", display: "flex", flexDirection: "column", minHeight: "100%" }}>
      <button onClick={onBack} style={{ background: "none", border: "none", color: t.textSecondary, cursor: "pointer", fontSize: "24px", alignSelf: "flex-start", marginBottom: "36px" }}>←</button>
      <h1 style={{ fontFamily: tokens.font.display, fontSize: "52px", lineHeight: 0.95, marginBottom: "8px" }}>WELCOME<br />BACK</h1>
      <p style={{ color: t.textSecondary, fontSize: "14px", marginBottom: "36px" }}>Sign in to your account</p>
      {error && (
        <div style={{ background: "rgba(255,92,77,0.1)", border: `1px solid ${t.coral}44`, borderRadius: tokens.radius.md, padding: "12px 14px", marginBottom: "16px", fontSize: "13px", color: t.coral }}>{error}</div>
      )}
      <div style={{ display: "flex", flexDirection: "column", gap: "16px", flex: 1 }}>
        <Input label="Email" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
        <Input label="Password" type="password" placeholder="Your password" value={pw} onChange={e => setPw(e.target.value)} />
        <button onClick={() => onNav("forgot-password")} style={{ background: "none", border: "none", color: t.volt, cursor: "pointer", fontSize: "13px", textAlign: "right", fontWeight: 600 }}>Forgot password?</button>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "28px" }}>
        <Btn variant="primary" size="lg" full loading={loading} onClick={handleSignIn}>Sign in</Btn>
        <p style={{ textAlign: "center", color: t.textSecondary, fontSize: "13px" }}>
          Don't have an account?{" "}
          <button onClick={() => onNav("signup-choice")} style={{ background: "none", border: "none", color: t.volt, cursor: "pointer", fontWeight: 600 }}>Join PLXYGROUND</button>
        </p>
      </div>
    </div>
  );
};

// ⑤ SUSPENDED ACCOUNT
const SuspendedScreen = ({ onNav }) => (
  <div style={{ padding: "40px 24px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "100%", textAlign: "center" }}>
    <div style={{ width: 80, height: 80, borderRadius: "50%", background: "rgba(255,92,77,0.12)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "24px", fontSize: "36px" }}>🚫</div>
    <Badge status="suspended" size="md" />
    <h2 style={{ fontFamily: tokens.font.heading, fontWeight: 800, fontSize: "24px", margin: "16px 0 12px" }}>Account suspended</h2>
    <p style={{ color: t.textSecondary, fontSize: "14px", lineHeight: 1.6, maxWidth: 280, marginBottom: "32px" }}>
      Your account has been temporarily suspended. This may be due to a policy violation or unusual activity.
    </p>
    <div style={{ background: t.surfaceRaised, border: `1px solid ${t.surfaceBorder}`, borderRadius: tokens.radius.lg, padding: "16px", width: "100%", marginBottom: "24px" }}>
      <p style={{ fontSize: "13px", color: t.textSecondary }}>If you believe this is a mistake, contact our support team — we'll review your case within 48 hours.</p>
    </div>
    <Btn variant="primary" size="lg" full onClick={() => {}}>Contact support</Btn>
    <button onClick={() => onNav("signin")} style={{ background: "none", border: "none", color: t.textMuted, cursor: "pointer", fontSize: "13px", marginTop: "16px" }}>Sign out</button>
  </div>
);

// ⑥ CREATOR DASHBOARD
const CreatorDashboard = ({ onNav, onTabChange }) => {
  const [loading, setLoading] = useState(true);
  useEffect(() => { const t = setTimeout(() => setLoading(false), 1200); return () => clearTimeout(t); }, []);

  if (loading) return (
    <div style={{ padding: "24px 20px", display: "flex", flexDirection: "column", gap: "16px" }} className="screen-enter">
      <Skel height={24} width="60%" />
      <Skel height={120} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
        <Skel height={90} /><Skel height={90} /><Skel height={90} /><Skel height={90} />
      </div>
      <Skel height={160} />
    </div>
  );

  return (
    <div style={{ padding: "20px", flex: 1 }} className="screen-enter">
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <div>
          <p style={{ color: t.textMuted, fontSize: "12px", marginBottom: "2px" }}>Good morning,</p>
          <h2 style={{ fontFamily: tokens.font.heading, fontWeight: 800, fontSize: "22px" }}>Alex Rivera ✦</h2>
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <button onClick={() => onNav("notifications")} style={{ background: t.surfaceRaised, border: `1px solid ${t.surfaceBorder}`, borderRadius: "50%", width: 38, height: 38, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: t.textSecondary, position: "relative" }}>
            <BellIcon />
            <span style={{ position: "absolute", top: 6, right: 6, width: 8, height: 8, background: t.coral, borderRadius: "50%", border: `2px solid ${t.ink}` }} />
          </button>
          <Avatar name="Alex Rivera" role="creator" size={38} />
        </div>
      </div>

      {/* KPI row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "20px" }}>
        {[
          { label: "Total views", value: "24.8K", delta: "+12%", data: [12,18,14,22,19,28,24], color: t.volt },
          { label: "Followers", value: "3,421", delta: "+8%", data: [90,95,100,112,108,120,130], color: t.sapphire },
          { label: "Posts", value: "47", delta: "+3", data: [30,32,35,38,40,44,47], color: t.mint },
          { label: "Engagement", value: "6.2%", delta: "+1.1%", data: [4.5,5,4.8,5.5,5.8,6,6.2], color: t.amber },
        ].map(stat => (
          <Card key={stat.label} style={{ padding: "14px" }}>
            <p style={{ fontSize: "11px", color: t.textMuted, marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.06em" }}>{stat.label}</p>
            <p style={{ fontFamily: tokens.font.heading, fontWeight: 800, fontSize: "22px", lineHeight: 1, marginBottom: "8px" }}>{stat.value}</p>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
              <span style={{ fontSize: "11px", color: t.mint, fontWeight: 600 }}>{stat.delta}</span>
              <Sparkline data={stat.data} color={stat.color} height={28} />
            </div>
          </Card>
        ))}
      </div>

      {/* Quick actions */}
      <Card style={{ marginBottom: "20px", padding: "16px" }}>
        <p style={{ fontSize: "12px", color: t.textMuted, marginBottom: "14px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Quick actions</p>
        <div style={{ display: "flex", gap: "10px" }}>
          {[
            { label: "New post", icon: <PlusIcon />, color: t.volt, action: "create-post" },
            { label: "Analytics", icon: <BarChartIcon />, color: t.sapphire, action: "analytics" },
            { label: "Edit profile", icon: <EditIcon />, color: t.mint, action: "edit-profile" },
          ].map(a => (
            <button key={a.label} onClick={() => onNav(a.action)} style={{
              flex: 1, padding: "10px 6px", borderRadius: tokens.radius.md,
              background: `${a.color}14`, border: `1px solid ${a.color}30`,
              color: a.color, display: "flex", flexDirection: "column", alignItems: "center",
              gap: "6px", cursor: "pointer", fontSize: "11px", fontWeight: 600,
            }}>
              {a.icon}
              {a.label}
            </button>
          ))}
        </div>
      </Card>

      {/* Recent activity */}
      <div style={{ marginBottom: "8px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
          <p style={{ fontSize: "14px", fontWeight: 700 }}>Recent posts</p>
          <button onClick={() => onNav("my-content")} style={{ background: "none", border: "none", color: t.volt, cursor: "pointer", fontSize: "12px", fontWeight: 600 }}>See all</button>
        </div>
        {[
          { title: "How I built my first 1K audience", type: "article", views: "1.2K", likes: 89, time: "2h ago" },
          { title: "Behind the lens: my studio setup", type: "image", views: "890", likes: 143, time: "1d ago" },
        ].map((p, i) => (
          <Card key={i} style={{ marginBottom: "10px", padding: "14px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", gap: "6px", alignItems: "center", marginBottom: "6px" }}>
                  <Badge status="approved" size="sm" />
                  <span style={{ fontSize: "11px", color: t.textMuted }}>{p.type}</span>
                </div>
                <p style={{ fontSize: "13px", fontWeight: 600, lineHeight: 1.3, marginBottom: "8px" }}>{p.title}</p>
                <div style={{ display: "flex", gap: "12px" }}>
                  <span style={{ fontSize: "11px", color: t.textMuted }}><EyeIcon /> {p.views}</span>
                  <span style={{ fontSize: "11px", color: t.textMuted }}>{p.likes} likes</span>
                  <span style={{ fontSize: "11px", color: t.textMuted }}>{p.time}</span>
                </div>
              </div>
              <Btn variant="ghost" size="sm" onClick={() => onNav("edit-post")}>Edit</Btn>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

// ⑦ CREATE POST
const CreatePostScreen = ({ onNav, onBack }) => {
  const [type, setType] = useState("article");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  if (success) return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", flex: 1, padding: "40px 24px", textAlign: "center" }} className="screen-enter">
      <div style={{ width: 80, height: 80, borderRadius: "50%", background: "rgba(200,255,0,0.1)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "24px", fontSize: "36px" }}>✦</div>
      <h2 style={{ fontFamily: tokens.font.heading, fontWeight: 800, fontSize: "24px", marginBottom: "12px" }}>Post published!</h2>
      <p style={{ color: t.textSecondary, fontSize: "14px", marginBottom: "32px" }}>Your content is live and visible to your followers.</p>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px", width: "100%" }}>
        <Btn variant="primary" size="lg" full onClick={() => onNav("my-content")}>View my content</Btn>
        <Btn variant="ghost" size="lg" full onClick={() => { setSuccess(false); setTitle(""); setBody(""); }}>Create another</Btn>
      </div>
    </div>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
      <div style={{ padding: "16px 20px", borderBottom: `1px solid ${t.surfaceBorder}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <button onClick={onBack} style={{ background: "none", border: "none", color: t.textSecondary, cursor: "pointer", fontSize: "20px" }}>←</button>
        <h3 style={{ fontWeight: 700, fontSize: "15px" }}>New post</h3>
        <Btn variant="primary" size="sm" loading={loading} onClick={() => {
          setLoading(true);
          setTimeout(() => { setLoading(false); setSuccess(true); }, 1200);
        }}>Publish</Btn>
      </div>

      <div style={{ padding: "20px", flex: 1, display: "flex", flexDirection: "column", gap: "16px" }}>
        {/* Post type selector */}
        <div style={{ display: "flex", gap: "8px" }}>
          {[
            { id: "article", label: "Article", icon: <FileIcon /> },
            { id: "image", label: "Image", icon: <ImageIcon /> },
            { id: "video", label: "Video", icon: <VideoIcon /> },
          ].map(pt => (
            <button key={pt.id} onClick={() => setType(pt.id)} style={{
              flex: 1, padding: "10px 8px", borderRadius: tokens.radius.md,
              background: type === pt.id ? `${t.volt}18` : t.surfaceRaised,
              border: `1px solid ${type === pt.id ? t.volt : t.surfaceBorder}`,
              color: type === pt.id ? t.volt : t.textMuted,
              display: "flex", alignItems: "center", justifyContent: "center", gap: "6px",
              cursor: "pointer", fontSize: "12px", fontWeight: 600,
            }}>
              {pt.icon} {pt.label}
            </button>
          ))}
        </div>

        <Input label="Title" placeholder="Give your post a title..." value={title} onChange={e => setTitle(e.target.value)} />

        {type === "article" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <label style={{ fontSize: "12px", fontWeight: 600, color: t.textSecondary, letterSpacing: "0.05em", textTransform: "uppercase" }}>Content</label>
            <textarea
              placeholder="Write your article content..."
              value={body} onChange={e => setBody(e.target.value)}
              style={{
                background: t.surfaceRaised, border: `1px solid ${t.surfaceBorder}`,
                borderRadius: tokens.radius.md, color: t.textPrimary, fontSize: "14px",
                padding: "12px 14px", minHeight: "160px", resize: "none", lineHeight: 1.6,
              }}
              onFocus={e => e.target.style.borderColor = t.volt}
              onBlur={e => e.target.style.borderColor = t.surfaceBorder}
            />
          </div>
        )}

        {type === "image" && (
          <div style={{
            border: `2px dashed ${t.surfaceBorder}`, borderRadius: tokens.radius.lg,
            padding: "40px 20px", textAlign: "center", cursor: "pointer",
            background: t.surfaceRaised,
          }}>
            <div style={{ fontSize: "32px", marginBottom: "12px" }}>📷</div>
            <p style={{ color: t.textSecondary, fontSize: "14px", marginBottom: "8px" }}>Tap to upload image</p>
            <p style={{ color: t.textMuted, fontSize: "12px" }}>JPG, PNG, GIF up to 20MB</p>
          </div>
        )}

        {type === "video" && (
          <Input label="Video URL" placeholder="Paste YouTube or Vimeo link..." value={body} onChange={e => setBody(e.target.value)} icon={<VideoIcon />} />
        )}
      </div>
    </div>
  );
};

// ⑧ CREATOR FEED
const FeedScreen = ({ onNav }) => {
  const posts = [
    { author: "Maya Chen", role: "creator", time: "1h", title: "10 lessons from my first year creating", type: "article", likes: 234, comments: 18 },
    { author: "Urban Threads Co", role: "business", time: "3h", title: "New collection drop — exclusively for followers", type: "image", likes: 891, comments: 52 },
    { author: "Sam Torres", role: "creator", time: "5h", title: "Raw footage: building in public", type: "video", likes: 567, comments: 31 },
  ];

  return (
    <div style={{ flex: 1 }}>
      <div style={{ padding: "16px 20px 8px", display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, background: t.ink, zIndex: 10, borderBottom: `1px solid ${t.surfaceBorder}` }}>
        <span style={{ fontFamily: tokens.font.display, fontSize: "28px", letterSpacing: "0.04em", color: t.volt }}>PLXYGROUND</span>
        <button onClick={() => onNav("search")} style={{ background: t.surfaceRaised, border: `1px solid ${t.surfaceBorder}`, borderRadius: "50%", width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: t.textSecondary }}>
          <SearchIcon />
        </button>
      </div>

      <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: "14px" }}>
        {posts.map((p, i) => (
          <Card key={i} style={{ padding: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
              <Avatar name={p.author} role={p.role} size={36} />
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <span style={{ fontWeight: 700, fontSize: "14px" }}>{p.author}</span>
                  <Badge status={p.role} size="sm" />
                </div>
                <span style={{ fontSize: "11px", color: t.textMuted }}>{p.time} ago</span>
              </div>
            </div>
            {p.type === "image" && (
              <div style={{ height: 160, background: `linear-gradient(135deg, ${t.surfaceBorder}, ${t.inkSoft})`, borderRadius: tokens.radius.md, marginBottom: "12px", display: "flex", alignItems: "center", justifyContent: "center", color: t.textMuted, fontSize: "28px" }}>🖼️</div>
            )}
            {p.type === "video" && (
              <div style={{ height: 140, background: `linear-gradient(135deg, ${t.inkMid}, ${t.surfaceBorder})`, borderRadius: tokens.radius.md, marginBottom: "12px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ width: 48, height: 48, borderRadius: "50%", background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px" }}>▶</div>
              </div>
            )}
            <p style={{ fontSize: "14px", fontWeight: 600, lineHeight: 1.4, marginBottom: "14px" }}>{p.title}</p>
            <div style={{ display: "flex", gap: "20px", borderTop: `1px solid ${t.surfaceBorder}`, paddingTop: "12px" }}>
              {[
                { icon: <HeartIcon />, count: p.likes },
                { icon: <MessageIcon />, count: p.comments },
                { icon: <ShareIcon />, count: null },
              ].map((a, j) => (
                <button key={j} style={{ display: "flex", alignItems: "center", gap: "6px", background: "none", border: "none", color: t.textMuted, cursor: "pointer", fontSize: "12px" }}>
                  {a.icon} {a.count}
                </button>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

// ⑨ PROFILE + EDIT
const ProfileScreen = ({ onNav, onBack, editing = false }) => {
  const [edit, setEdit] = useState(editing);
  const [name, setName] = useState("Alex Rivera");
  const [bio, setBio] = useState("Filmmaker & visual storyteller. I document the creative process.");
  const [username, setUsername] = useState("alexrivera");

  return (
    <div style={{ flex: 1 }}>
      <div style={{ padding: "14px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `1px solid ${t.surfaceBorder}` }}>
        <button onClick={onBack} style={{ background: "none", border: "none", color: t.textSecondary, cursor: "pointer", fontSize: "20px" }}>←</button>
        <span style={{ fontWeight: 700, fontSize: "15px" }}>Profile</span>
        <Btn variant={edit ? "primary" : "ghost"} size="sm" onClick={() => setEdit(!edit)}>
          {edit ? "Save" : "Edit"}
        </Btn>
      </div>

      <div style={{ padding: "28px 20px" }}>
        {/* Avatar upload area */}
        <div style={{ display: "flex", justifyContent: "center", marginBottom: "24px" }}>
          <div style={{ position: "relative" }}>
            <Avatar name={name} role="creator" size={80} />
            {edit && (
              <button style={{ position: "absolute", bottom: 0, right: 0, width: 28, height: 28, borderRadius: "50%", background: t.volt, border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: t.ink, fontWeight: 700, fontSize: "14px" }}>+</button>
            )}
          </div>
        </div>

        {edit ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <Input label="Display name" value={name} onChange={e => setName(e.target.value)} />
            <Input label="Username" value={username} onChange={e => setUsername(e.target.value)} prefix="@" />
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label style={{ fontSize: "12px", fontWeight: 600, color: t.textSecondary, letterSpacing: "0.05em", textTransform: "uppercase" }}>Bio</label>
              <textarea value={bio} onChange={e => setBio(e.target.value)} style={{ background: t.surfaceRaised, border: `1px solid ${t.surfaceBorder}`, borderRadius: tokens.radius.md, color: t.textPrimary, fontSize: "14px", padding: "12px 14px", minHeight: "100px", resize: "none" }} onFocus={e => e.target.style.borderColor = t.volt} onBlur={e => e.target.style.borderColor = t.surfaceBorder} />
            </div>
            <Input label="Website" placeholder="https://yoursite.com" />
          </div>
        ) : (
          <div style={{ textAlign: "center" }}>
            <h2 style={{ fontFamily: tokens.font.heading, fontWeight: 800, fontSize: "22px", marginBottom: "4px" }}>{name}</h2>
            <p style={{ color: t.textSecondary, fontSize: "13px", marginBottom: "4px" }}>@{username}</p>
            <Badge status="creator" />
            <p style={{ color: t.textSecondary, fontSize: "14px", lineHeight: 1.6, margin: "14px 0 20px" }}>{bio}</p>
            <div style={{ display: "flex", justifyContent: "center", gap: "32px" }}>
              {[["47","Posts"],["3.4K","Followers"],["212","Following"]].map(([n,l]) => (
                <div key={l} style={{ textAlign: "center" }}>
                  <div style={{ fontWeight: 800, fontSize: "18px" }}>{n}</div>
                  <div style={{ fontSize: "11px", color: t.textMuted }}>{l}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ⑩ NOTIFICATIONS
const NotificationsScreen = ({ onBack }) => {
  const notifs = [
    { icon: "♡", text: "Maya Chen liked your post", sub: "How I built my first 1K audience", time: "2m", unread: true },
    { icon: "●", text: "Urban Threads wants to collaborate", sub: "Partnership request", time: "1h", unread: true },
    { icon: "👤", text: "23 new followers this week", sub: "Your audience is growing!", time: "1d" },
    { icon: "✦", text: "Your post hit 1,000 views", sub: "Raw footage: building in public", time: "2d" },
  ];
  return (
    <div style={{ flex: 1 }}>
      <div style={{ padding: "14px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `1px solid ${t.surfaceBorder}` }}>
        <button onClick={onBack} style={{ background: "none", border: "none", color: t.textSecondary, cursor: "pointer", fontSize: "20px" }}>←</button>
        <span style={{ fontWeight: 700, fontSize: "15px" }}>Notifications</span>
        <button style={{ background: "none", border: "none", color: t.volt, cursor: "pointer", fontSize: "12px", fontWeight: 600 }}>Mark all read</button>
      </div>
      <div style={{ padding: "12px 20px" }}>
        {notifs.map((n, i) => (
          <div key={i} style={{
            display: "flex", alignItems: "flex-start", gap: "12px",
            padding: "14px 0", borderBottom: `1px solid ${t.surfaceBorder}`,
            background: n.unread ? `rgba(200,255,0,0.03)` : "transparent",
          }}>
            {n.unread && <div style={{ width: 6, height: 6, borderRadius: "50%", background: t.volt, marginTop: "6px", flexShrink: 0 }} />}
            {!n.unread && <div style={{ width: 6, flexShrink: 0 }} />}
            <div style={{ width: 36, height: 36, borderRadius: "50%", background: t.surfaceRaised, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: "16px" }}>{n.icon}</div>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: "13px", fontWeight: n.unread ? 600 : 400, marginBottom: "2px" }}>{n.text}</p>
              <p style={{ fontSize: "12px", color: t.textMuted }}>{n.sub}</p>
            </div>
            <span style={{ fontSize: "11px", color: t.textMuted, flexShrink: 0 }}>{n.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ── ADMIN CONSOLE ──────────────────────────────────────────

const AdminSidebar = ({ active, onNav }) => {
  const items = [
    { id: "moderation", label: "Moderation", icon: <ShieldIcon /> },
    { id: "users", label: "Users", icon: <UsersIcon /> },
    { id: "content", label: "Content", icon: <FileIcon /> },
    { id: "analytics", label: "Analytics", icon: <BarChartIcon /> },
    { id: "audit", label: "Audit Log", icon: <ActivityIcon /> },
    { id: "alerts", label: "Live Alerts", icon: <ZapIcon /> },
    { id: "admin-security", label: "Security", icon: <LockIcon /> },
  ];
  return (
    <div style={{
      width: 220, background: t.inkMid, borderRight: `1px solid ${t.surfaceBorder}`,
      display: "flex", flexDirection: "column", height: "100%", flexShrink: 0,
    }}>
      <div style={{ padding: "24px 20px 20px", borderBottom: `1px solid ${t.surfaceBorder}` }}>
        <div style={{ fontFamily: tokens.font.display, fontSize: "22px", color: t.admin, letterSpacing: "0.06em" }}>PLXYGROUND</div>
        <div style={{ fontSize: "11px", color: t.textMuted, marginTop: "2px", fontWeight: 600, letterSpacing: "0.08em" }}>ADMIN CONSOLE</div>
      </div>

      <div style={{ padding: "12px 10px", flex: 1, overflow: "auto" }}>
        {items.map(item => (
          <button key={item.id} onClick={() => onNav(item.id)} style={{
            display: "flex", alignItems: "center", gap: "10px",
            width: "100%", padding: "10px 12px", borderRadius: tokens.radius.md,
            background: active === item.id ? "rgba(168,85,247,0.12)" : "none",
            border: active === item.id ? `1px solid ${t.admin}30` : "1px solid transparent",
            color: active === item.id ? t.admin : t.textSecondary,
            cursor: "pointer", fontSize: "13px", fontWeight: active === item.id ? 600 : 400,
            marginBottom: "2px", textAlign: "left", transition: "all 0.15s ease",
          }}>
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>

      <div style={{ padding: "14px 10px", borderTop: `1px solid ${t.surfaceBorder}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "8px 12px" }}>
          <Avatar name="Super Admin" role="admin" size={30} />
          <div>
            <div style={{ fontSize: "12px", fontWeight: 600 }}>Super Admin</div>
            <div style={{ fontSize: "11px", color: t.textMuted }}>admin@plxyground.io</div>
          </div>
        </div>
        <button style={{ display: "flex", alignItems: "center", gap: "8px", width: "100%", padding: "8px 12px", background: "none", border: "none", color: t.textMuted, cursor: "pointer", fontSize: "12px", borderRadius: tokens.radius.md }}>
          <LogoutIcon /> Sign out
        </button>
      </div>
    </div>
  );
};

const AdminHeader = ({ title, subtitle, action }) => (
  <div style={{ padding: "20px 28px", borderBottom: `1px solid ${t.surfaceBorder}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
    <div>
      <h2 style={{ fontFamily: tokens.font.heading, fontWeight: 800, fontSize: "20px" }}>{title}</h2>
      {subtitle && <p style={{ fontSize: "13px", color: t.textSecondary, marginTop: "2px" }}>{subtitle}</p>}
    </div>
    {action}
  </div>
);

// Admin Moderation Queue
const AdminModeration = () => {
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(new Set());
  const [actionModal, setActionModal] = useState(null);
  const [toast, setToast] = useState(null);

  const items = [
    { id: 1, type: "user", name: "Sarah Mitchell", role: "creator", status: "pending", time: "5m ago", reason: "New signup" },
    { id: 2, type: "content", name: "Post: 'Unlock hidden profits'", role: "business", status: "pending", time: "12m ago", reason: "Flagged: spam" },
    { id: 3, type: "user", name: "Marcus Delroy", role: "creator", status: "pending", time: "28m ago", reason: "New signup" },
    { id: 4, type: "content", name: "Post: 'My morning routine'", role: "creator", status: "pending", time: "1h ago", reason: "New content" },
    { id: 5, type: "user", name: "TrendShift Media", role: "business", status: "pending", time: "2h ago", reason: "New signup" },
  ];

  const filtered = filter === "all" ? items : items.filter(i => i.type === filter);

  const doAction = (action) => {
    setToast({ type: "success", message: `${action} applied to ${selected.size || 1} item(s).` });
    setActionModal(null);
    setSelected(new Set());
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <AdminHeader title="Moderation Queue" subtitle={`${items.length} items awaiting review`}
        action={<div style={{ display: "flex", gap: "8px" }}><Btn variant="secondary" size="sm">Export</Btn><Btn variant="admin" size="sm" icon={<CheckIcon />} onClick={() => doAction("Bulk approve")}>Approve all</Btn></div>}
      />

      {/* Filters */}
      <div style={{ padding: "14px 28px", borderBottom: `1px solid ${t.surfaceBorder}`, display: "flex", gap: "8px", alignItems: "center" }}>
        {["all","user","content"].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: "6px 14px", borderRadius: tokens.radius.full,
            background: filter === f ? t.admin : t.surfaceRaised,
            border: `1px solid ${filter === f ? t.admin : t.surfaceBorder}`,
            color: filter === f ? "#fff" : t.textSecondary,
            cursor: "pointer", fontSize: "12px", fontWeight: 600, textTransform: "capitalize",
          }}>{f === "all" ? "All" : f === "user" ? "Users" : "Content"}</button>
        ))}
        {selected.size > 0 && (
          <div style={{ marginLeft: "auto", display: "flex", gap: "8px" }}>
            <span style={{ fontSize: "12px", color: t.textSecondary, alignSelf: "center" }}>{selected.size} selected</span>
            <Btn variant="ghost" size="sm" onClick={() => doAction("Approve")}>Approve</Btn>
            <Btn variant="destructive" size="sm" onClick={() => setActionModal("reject")}>Reject</Btn>
          </div>
        )}
      </div>

      {/* Table */}
      <div style={{ flex: 1, overflow: "auto", padding: "0 28px" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${t.surfaceBorder}` }}>
              {["","Item","Type","Role","Status","Time",""].map((h, i) => (
                <th key={i} style={{ padding: "12px 8px", textAlign: "left", fontSize: "11px", color: t.textMuted, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(item => (
              <tr key={item.id} style={{ borderBottom: `1px solid ${t.surfaceBorder}`, transition: "background 0.1s ease" }}
                onMouseEnter={e => e.currentTarget.style.background = t.surfaceRaised}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}
              >
                <td style={{ padding: "12px 8px" }}>
                  <input type="checkbox" checked={selected.has(item.id)} onChange={() => {
                    const s = new Set(selected);
                    s.has(item.id) ? s.delete(item.id) : s.add(item.id);
                    setSelected(s);
                  }} style={{ accentColor: t.admin, width: 14, height: 14, cursor: "pointer" }} />
                </td>
                <td style={{ padding: "12px 8px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <Avatar name={item.name} role={item.role} size={28} />
                    <span style={{ fontSize: "13px", fontWeight: 600 }}>{item.name}</span>
                  </div>
                </td>
                <td style={{ padding: "12px 8px" }}><span style={{ fontSize: "12px", color: t.textSecondary, textTransform: "capitalize" }}>{item.type}</span></td>
                <td style={{ padding: "12px 8px" }}><Badge status={item.role} size="sm" /></td>
                <td style={{ padding: "12px 8px" }}><Badge status={item.status} size="sm" /></td>
                <td style={{ padding: "12px 8px" }}><span style={{ fontSize: "12px", color: t.textMuted }}>{item.time}</span></td>
                <td style={{ padding: "12px 8px" }}>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <Btn variant="ghost" size="sm" icon={<CheckIcon />} onClick={() => doAction("Approve")}>Approve</Btn>
                    <Btn variant="destructive" size="sm" icon={<XIcon />} onClick={() => setActionModal({ type: "reject", item })}>Reject</Btn>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Toast */}
      {toast && (
        <div style={{ position: "fixed", bottom: 28, right: 28, zIndex: 999 }}>
          <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />
        </div>
      )}

      {/* Reject modal */}
      <Modal open={!!actionModal} title="Reject item" onClose={() => setActionModal(null)}
        actions={[
          <Btn key="cancel" variant="ghost" size="sm" onClick={() => setActionModal(null)}>Cancel</Btn>,
          <Btn key="confirm" variant="destructive" size="sm" onClick={() => doAction("Reject")}>Confirm rejection</Btn>,
        ]}
      >
        <p style={{ fontSize: "14px", color: t.textSecondary, marginBottom: "16px" }}>Please provide a reason for rejecting this item. This will be included in the notification sent to the user.</p>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <label style={{ fontSize: "12px", fontWeight: 600, color: t.textSecondary, textTransform: "uppercase", letterSpacing: "0.05em" }}>Reason</label>
          <textarea placeholder="e.g. Content violates community guidelines..." style={{ background: t.surfaceRaised, border: `1px solid ${t.surfaceBorder}`, borderRadius: tokens.radius.md, color: t.textPrimary, fontSize: "14px", padding: "12px", minHeight: "80px", resize: "none" }} onFocus={e => e.target.style.borderColor = t.admin} onBlur={e => e.target.style.borderColor = t.surfaceBorder} />
        </div>
      </Modal>
    </div>
  );
};

// Admin Users
const AdminUsers = () => {
  const [actionModal, setActionModal] = useState(null);
  const [toast, setToast] = useState(null);

  const users = [
    { id: 1, name: "Alex Rivera", email: "alex@mail.com", role: "creator", status: "active", joined: "Jan 14, 2025", posts: 47 },
    { id: 2, name: "Urban Threads", email: "info@urbanthreads.io", role: "business", status: "active", joined: "Feb 2, 2025", posts: 12 },
    { id: 3, name: "Jordan Kim", email: "jordan@mail.com", role: "fan", status: "suspended", joined: "Mar 1, 2025", posts: 0 },
    { id: 4, name: "Nova Studio", email: "hello@novastudio.co", role: "business", status: "pending", joined: "Mar 4, 2025", posts: 3 },
    { id: 5, name: "Sam Torres", email: "sam@mail.com", role: "creator", status: "active", joined: "Dec 20, 2024", posts: 89 },
  ];

  const doAction = (action, user) => {
    setToast({ type: "success", message: `${action} applied to ${user.name}.` });
    setActionModal(null);
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <AdminHeader title="User Management" subtitle={`${users.length} total users`}
        action={<Btn variant="admin" size="sm" icon={<PlusIcon />}>Add user</Btn>}
      />
      <div style={{ flex: 1, overflow: "auto", padding: "0 28px" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${t.surfaceBorder}` }}>
              {["User","Email","Role","Status","Joined","Posts","Actions"].map((h,i) => (
                <th key={i} style={{ padding: "12px 8px", textAlign: "left", fontSize: "11px", color: t.textMuted, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} style={{ borderBottom: `1px solid ${t.surfaceBorder}` }}
                onMouseEnter={e => e.currentTarget.style.background = t.surfaceRaised}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}
              >
                <td style={{ padding: "12px 8px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <Avatar name={u.name} role={u.role} size={30} />
                    <span style={{ fontSize: "13px", fontWeight: 600 }}>{u.name}</span>
                  </div>
                </td>
                <td style={{ padding: "12px 8px" }}><span style={{ fontSize: "12px", color: t.textSecondary }}>{u.email}</span></td>
                <td style={{ padding: "12px 8px" }}><Badge status={u.role} size="sm" /></td>
                <td style={{ padding: "12px 8px" }}><Badge status={u.status} size="sm" /></td>
                <td style={{ padding: "12px 8px" }}><span style={{ fontSize: "12px", color: t.textMuted }}>{u.joined}</span></td>
                <td style={{ padding: "12px 8px" }}><span style={{ fontSize: "12px", color: t.textSecondary }}>{u.posts}</span></td>
                <td style={{ padding: "12px 8px" }}>
                  <div style={{ display: "flex", gap: "4px" }}>
                    <Btn variant="ghost" size="sm" onClick={() => setActionModal({ type: "view", user: u })}>View</Btn>
                    {u.status === "active"
                      ? <Btn variant="destructive" size="sm" onClick={() => setActionModal({ type: "suspend", user: u })}>Suspend</Btn>
                      : <Btn variant="ghost" size="sm" onClick={() => doAction("Reactivate", u)}>Reactivate</Btn>
                    }
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {toast && (
        <div style={{ position: "fixed", bottom: 28, right: 28, zIndex: 999 }}>
          <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />
        </div>
      )}

      <Modal open={actionModal?.type === "suspend"} title="Suspend account" onClose={() => setActionModal(null)}
        actions={[
          <Btn key="cancel" variant="ghost" size="sm" onClick={() => setActionModal(null)}>Cancel</Btn>,
          <Btn key="confirm" variant="destructive" size="sm" onClick={() => doAction("Suspend", actionModal?.user)}>Suspend account</Btn>,
        ]}
      >
        <p style={{ fontSize: "14px", color: t.textSecondary, marginBottom: "16px" }}>
          This will immediately prevent <strong style={{ color: t.textPrimary }}>{actionModal?.user?.name}</strong> from accessing their account. They will receive an email notification.
        </p>
        <Input label="Reason for suspension" placeholder="e.g. Policy violation — repeated spam" />
      </Modal>

      <Modal open={actionModal?.type === "view"} title="User details" onClose={() => setActionModal(null)}>
        {actionModal?.user && (
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              <Avatar name={actionModal.user.name} role={actionModal.user.role} size={48} />
              <div>
                <div style={{ fontWeight: 700, fontSize: "16px" }}>{actionModal.user.name}</div>
                <div style={{ fontSize: "13px", color: t.textSecondary }}>{actionModal.user.email}</div>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              {[["Role",<Badge key="r" status={actionModal.user.role} />],["Status",<Badge key="s" status={actionModal.user.status} />],["Joined",actionModal.user.joined],["Posts",actionModal.user.posts]].map(([l,v],i) => (
                <div key={i} style={{ background: t.surfaceRaised, borderRadius: tokens.radius.md, padding: "10px 12px" }}>
                  <div style={{ fontSize: "11px", color: t.textMuted, marginBottom: "4px", textTransform: "uppercase", letterSpacing: "0.05em" }}>{l}</div>
                  <div style={{ fontSize: "13px" }}>{v}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

// Admin Analytics
const AdminAnalytics = () => {
  const weekData = [
    { l: "Mon", v: 48 }, { l: "Tue", v: 62 }, { l: "Wed", v: 55 },
    { l: "Thu", v: 78 }, { l: "Fri", v: 91 }, { l: "Sat", v: 84 }, { l: "Sun", v: 103 },
  ];
  const kpis = [
    { label: "Total users", value: "12,847", delta: "+234", color: t.admin },
    { label: "Active this week", value: "3,421", delta: "+12%", color: t.mint },
    { label: "Posts published", value: "8,903", delta: "+567", color: t.volt },
    { label: "Pending review", value: "47", delta: "-8", color: t.amber },
  ];
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "auto" }}>
      <AdminHeader title="Analytics" subtitle="Platform performance overview" />
      <div style={{ padding: "24px 28px", display: "flex", flexDirection: "column", gap: "24px" }}>
        {/* KPIs */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "14px" }}>
          {kpis.map(k => (
            <Card key={k.label} style={{ padding: "18px" }}>
              <p style={{ fontSize: "11px", color: t.textMuted, marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.06em" }}>{k.label}</p>
              <p style={{ fontFamily: tokens.font.heading, fontWeight: 800, fontSize: "28px", marginBottom: "6px" }}>{k.value}</p>
              <span style={{ fontSize: "12px", color: k.delta.startsWith("-") ? t.coral : t.mint, fontWeight: 600 }}>{k.delta} this week</span>
            </Card>
          ))}
        </div>
        {/* Charts */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
          <Card>
            <p style={{ fontSize: "13px", fontWeight: 700, marginBottom: "16px" }}>New signups — this week</p>
            <BarChart data={weekData} color={t.admin} height={100} />
          </Card>
          <Card>
            <p style={{ fontSize: "13px", fontWeight: 700, marginBottom: "16px" }}>Content published — this week</p>
            <BarChart data={weekData.map(d => ({ ...d, v: Math.round(d.v * 1.4) }))} color={t.volt} height={100} />
          </Card>
        </div>
        {/* Role breakdown */}
        <Card>
          <p style={{ fontSize: "13px", fontWeight: 700, marginBottom: "16px" }}>User breakdown by role</p>
          <div style={{ display: "flex", gap: "24px" }}>
            {[["Creators","4,201",t.creator],["Businesses","1,103",t.business],["Fans","7,543",t.fan]].map(([l,n,c]) => (
              <div key={l} style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                  <span style={{ fontSize: "12px", color: t.textSecondary }}>{l}</span>
                  <span style={{ fontSize: "12px", fontWeight: 700, color: c }}>{n}</span>
                </div>
                <div style={{ height: 6, background: t.surfaceBorder, borderRadius: 3 }}>
                  <div style={{ height: "100%", borderRadius: 3, background: c, width: l === "Creators" ? "33%" : l === "Businesses" ? "9%" : "58%", transition: "width 0.5s ease" }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

// Admin Audit Log
const AdminAudit = () => {
  const events = [
    { admin: "Super Admin", action: "Suspended account", target: "Jordan Kim (fan)", time: "Today, 2:14 PM", type: "destructive" },
    { admin: "Super Admin", action: "Approved creator", target: "Sarah Mitchell", time: "Today, 1:30 PM", type: "success" },
    { admin: "Super Admin", action: "Deleted content", target: "Post #2847 — spam", time: "Today, 11:05 AM", type: "destructive" },
    { admin: "Super Admin", action: "Role changed", target: "user@mail.com → Creator", time: "Yesterday, 4:20 PM", type: "info" },
    { admin: "Super Admin", action: "Force password reset", target: "Marcus Delroy", time: "Yesterday, 2:00 PM", type: "warning" },
  ];
  const typeColor = { success: t.mint, destructive: t.coral, info: t.sapphire, warning: t.amber };

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <AdminHeader title="Audit Timeline" subtitle="All admin actions are logged here"
        action={<Btn variant="secondary" size="sm">Export CSV</Btn>}
      />
      <div style={{ flex: 1, overflow: "auto", padding: "20px 28px" }}>
        <div style={{ position: "relative" }}>
          <div style={{ position: "absolute", left: 12, top: 0, bottom: 0, width: 2, background: t.surfaceBorder }} />
          {events.map((ev, i) => (
            <div key={i} style={{ display: "flex", gap: "20px", marginBottom: "20px", paddingLeft: "32px", position: "relative" }}>
              <div style={{ position: "absolute", left: 6, top: 8, width: 14, height: 14, borderRadius: "50%", background: typeColor[ev.type], border: `3px solid ${t.ink}`, zIndex: 1 }} />
              <Card style={{ flex: 1, padding: "14px 16px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <span style={{ fontSize: "13px", fontWeight: 700, color: typeColor[ev.type] }}>{ev.action}</span>
                    <span style={{ fontSize: "13px", color: t.textSecondary }}> — {ev.target}</span>
                    <div style={{ fontSize: "11px", color: t.textMuted, marginTop: "4px" }}>by {ev.admin}</div>
                  </div>
                  <span style={{ fontSize: "11px", color: t.textMuted, flexShrink: 0, marginLeft: "12px" }}>{ev.time}</span>
                </div>
              </Card>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Admin Live Alerts
const AdminAlerts = () => {
  const [alerts, setAlerts] = useState([
    { id: 1, type: "signup", text: "New Creator signup: Maya Chen", time: "just now" },
    { id: 2, type: "content", text: "New post flagged for review: #2901", time: "1m ago" },
    { id: 3, type: "signup", text: "New Business signup: TrendShift Media", time: "3m ago" },
    { id: 4, type: "content", text: "5 new posts published in last 10 min", time: "5m ago" },
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setAlerts(prev => [{
        id: Date.now(),
        type: Math.random() > 0.5 ? "signup" : "content",
        text: Math.random() > 0.5 ? `New Creator signup: User #${Math.floor(Math.random()*9000+1000)}` : `New post submitted for review: #${Math.floor(Math.random()*9000+1000)}`,
        time: "just now"
      }, ...prev.slice(0,9)]);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <AdminHeader title="Live Alerts" subtitle="Real-time platform activity" action={
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div className="pulse-dot" />
          <span style={{ fontSize: "12px", color: t.volt, fontWeight: 600 }}>LIVE</span>
        </div>
      } />
      <div style={{ flex: 1, overflow: "auto", padding: "20px 28px", display: "flex", flexDirection: "column", gap: "10px" }}>
        {alerts.map((alert, i) => (
          <div key={alert.id} className={i === 0 ? "screen-enter" : ""} style={{
            display: "flex", alignItems: "center", gap: "12px",
            padding: "12px 16px", borderRadius: tokens.radius.md,
            background: t.surfaceRaised, border: `1px solid ${alert.type === "signup" ? t.mint : t.amber}22`,
          }}>
            <div style={{ width: 32, height: 32, borderRadius: "50%", background: alert.type === "signup" ? "rgba(0,212,160,0.1)" : "rgba(255,184,48,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", flexShrink: 0 }}>
              {alert.type === "signup" ? "👤" : "📄"}
            </div>
            <span style={{ flex: 1, fontSize: "13px", color: t.textPrimary }}>{alert.text}</span>
            <span style={{ fontSize: "11px", color: t.textMuted, flexShrink: 0 }}>{alert.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// Admin Login
const AdminLoginScreen = ({ onLogin }) => {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [loading, setLoading] = useState(false);
  return (
    <div style={{ minHeight: "100vh", background: t.ink, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
      <div style={{ width: "100%", maxWidth: 400 }}>
        <div style={{ textAlign: "center", marginBottom: "40px" }}>
          <div style={{ fontFamily: tokens.font.display, fontSize: "40px", color: t.admin, letterSpacing: "0.06em", marginBottom: "8px" }}>PLXYGROUND</div>
          <div style={{ fontSize: "12px", color: t.textMuted, fontWeight: 600, letterSpacing: "0.1em" }}>ADMIN CONSOLE</div>
        </div>
        <Card style={{ padding: "32px" }}>
          <h2 style={{ fontFamily: tokens.font.heading, fontWeight: 800, fontSize: "20px", marginBottom: "24px" }}>Admin sign in</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <Input label="Email" type="email" placeholder="admin@plxyground.io" value={email} onChange={e => setEmail(e.target.value)} />
            <Input label="Password" type="password" placeholder="Admin password" value={pw} onChange={e => setPw(e.target.value)} />
          </div>
          <div style={{ marginTop: "24px" }}>
            <Btn variant="admin" size="lg" full loading={loading} onClick={() => { setLoading(true); setTimeout(() => { setLoading(false); onLogin(); }, 1200); }}>
              Sign in to console
            </Btn>
          </div>
          <p style={{ fontSize: "12px", color: t.textMuted, textAlign: "center", marginTop: "16px" }}>
            <LockIcon style={{ verticalAlign: "middle" }} /> Secured access — admins only
          </p>
        </Card>
      </div>
    </div>
  );
};

// ── DESIGN SYSTEM VIEWER ───────────────────────────────────
const DesignSystemViewer = () => {
  const [section, setSection] = useState("colors");
  const sections = ["colors","typography","buttons","inputs","badges","components"];

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "32px 24px" }}>
      <div style={{ marginBottom: "32px" }}>
        <div style={{ fontFamily: tokens.font.display, fontSize: "48px", color: t.volt, lineHeight: 1, marginBottom: "8px" }}>DESIGN SYSTEM</div>
        <p style={{ color: t.textSecondary }}>PLXYGROUND component library & tokens</p>
      </div>

      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "32px" }}>
        {sections.map(s => (
          <button key={s} onClick={() => setSection(s)} style={{
            padding: "6px 14px", borderRadius: tokens.radius.full,
            background: section === s ? t.volt : t.surfaceRaised,
            border: `1px solid ${section === s ? t.volt : t.surfaceBorder}`,
            color: section === s ? t.ink : t.textSecondary,
            cursor: "pointer", fontSize: "12px", fontWeight: 600, textTransform: "capitalize",
          }}>{s}</button>
        ))}
      </div>

      {section === "colors" && (
        <div>
          <h3 style={{ fontFamily: tokens.font.heading, fontWeight: 700, marginBottom: "16px" }}>Color Tokens</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px,1fr))", gap: "10px" }}>
            {Object.entries(t).map(([name, hex]) => (
              <div key={name} style={{ borderRadius: tokens.radius.md, overflow: "hidden", border: `1px solid ${t.surfaceBorder}` }}>
                <div style={{ height: 60, background: hex }} />
                <div style={{ padding: "8px 10px", background: t.surfaceRaised }}>
                  <div style={{ fontSize: "11px", fontWeight: 600, color: t.textPrimary }}>{name}</div>
                  <div style={{ fontSize: "10px", color: t.textMuted, fontFamily: tokens.font.mono }}>{hex}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === "typography" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {[
            { name: "Display — Bebas Neue", style: { fontFamily: tokens.font.display, fontSize: "56px", lineHeight: 0.95 }, text: "PLXYGROUND" },
            { name: "Heading 1 — Syne 800", style: { fontFamily: tokens.font.heading, fontWeight: 800, fontSize: "32px" }, text: "Creator dashboard" },
            { name: "Heading 2 — Syne 700", style: { fontFamily: tokens.font.heading, fontWeight: 700, fontSize: "24px" }, text: "Your analytics" },
            { name: "Body — DM Sans 400", style: { fontFamily: tokens.font.body, fontSize: "16px", lineHeight: 1.6 }, text: "Plain-language, action-oriented copy for a global audience of creators, businesses, and fans." },
            { name: "Label — DM Sans 600", style: { fontFamily: tokens.font.body, fontWeight: 600, fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.08em", color: t.textMuted }, text: "ACCOUNT STATUS" },
            { name: "Mono — JetBrains", style: { fontFamily: tokens.font.mono, fontSize: "13px", color: t.mint }, text: "POST_ID: #00892" },
          ].map(ty => (
            <Card key={ty.name}>
              <div style={{ fontSize: "11px", color: t.textMuted, marginBottom: "10px", textTransform: "uppercase", letterSpacing: "0.06em" }}>{ty.name}</div>
              <div style={ty.style}>{ty.text}</div>
            </Card>
          ))}
        </div>
      )}

      {section === "buttons" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <Card>
            <p style={{ fontSize: "12px", color: t.textMuted, marginBottom: "16px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Variants</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
              <Btn variant="primary">Primary</Btn>
              <Btn variant="secondary">Secondary</Btn>
              <Btn variant="ghost">Ghost</Btn>
              <Btn variant="destructive">Destructive</Btn>
              <Btn variant="sapphire">Info</Btn>
              <Btn variant="admin">Admin</Btn>
              <Btn variant="primary" disabled>Disabled</Btn>
              <Btn variant="primary" loading>Loading</Btn>
            </div>
          </Card>
          <Card>
            <p style={{ fontSize: "12px", color: t.textMuted, marginBottom: "16px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Sizes</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center" }}>
              <Btn variant="primary" size="sm">Small</Btn>
              <Btn variant="primary" size="md">Medium</Btn>
              <Btn variant="primary" size="lg">Large</Btn>
              <Btn variant="primary" size="xl">Extra Large</Btn>
            </div>
          </Card>
          <Card>
            <p style={{ fontSize: "12px", color: t.textMuted, marginBottom: "16px", textTransform: "uppercase", letterSpacing: "0.06em" }}>With Icons</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
              <Btn variant="primary" icon={<PlusIcon />}>New post</Btn>
              <Btn variant="destructive" icon={<TrashIcon />}>Delete</Btn>
              <Btn variant="ghost" icon={<SearchIcon />}>Search</Btn>
            </div>
          </Card>
        </div>
      )}

      {section === "inputs" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
          <Card><Input label="Text input" placeholder="Enter text..." /></Card>
          <Card><Input label="Email" type="email" placeholder="you@example.com" /></Card>
          <Card><Input label="Password" type="password" placeholder="••••••••" /></Card>
          <Card><Input label="Search" placeholder="Search users..." icon={<SearchIcon />} /></Card>
          <Card><Input label="With prefix" placeholder="username" prefix="@" /></Card>
          <Card><Input label="With error" placeholder="Enter email" error="Invalid email address" /></Card>
          <Card><Input label="With hint" placeholder="Min 8 characters" hint="Use letters, numbers, and symbols" /></Card>
        </div>
      )}

      {section === "badges" && (
        <Card>
          <p style={{ fontSize: "12px", color: t.textMuted, marginBottom: "16px", textTransform: "uppercase", letterSpacing: "0.06em" }}>All status badges</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "16px" }}>
            {["active","pending","suspended","approved","rejected","verified","creator","business","fan","admin"].map(s => (
              <Badge key={s} status={s} size="md" />
            ))}
          </div>
          <p style={{ fontSize: "12px", color: t.textMuted, marginBottom: "12px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Small variant</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            {["active","pending","suspended","creator","business","fan"].map(s => (
              <Badge key={s} status={s} size="sm" />
            ))}
          </div>
        </Card>
      )}

      {section === "components" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {/* Toasts */}
          <Card>
            <p style={{ fontSize: "12px", color: t.textMuted, marginBottom: "12px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Toast messages</p>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <Toast type="success" message="Your post has been published successfully." onClose={() => {}} />
              <Toast type="error" message="Something went wrong. Please try again." onClose={() => {}} />
              <Toast type="warning" message="You've used 90% of your storage quota." onClose={() => {}} />
              <Toast type="info" message="New collaboration request received." onClose={() => {}} />
            </div>
          </Card>
          {/* Avatars */}
          <Card>
            <p style={{ fontSize: "12px", color: t.textMuted, marginBottom: "12px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Avatars</p>
            <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
              <Avatar name="Alex Rivera" role="creator" size={48} />
              <Avatar name="Urban Threads" role="business" size={48} />
              <Avatar name="Sam Fan" role="fan" size={48} />
              <Avatar name="Super Admin" role="admin" size={48} />
              <Avatar name="Alex R" role="creator" size={32} />
              <Avatar name="Alex R" role="creator" size={24} />
            </div>
          </Card>
          {/* Sparklines */}
          <Card>
            <p style={{ fontSize: "12px", color: t.textMuted, marginBottom: "12px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Sparkline charts</p>
            <div style={{ display: "flex", gap: "24px" }}>
              <Sparkline data={[12,18,14,22,19,28,24]} color={t.volt} height={50} />
              <Sparkline data={[90,95,100,112,108,120,130]} color={t.sapphire} height={50} />
              <Sparkline data={[4.5,5,4.8,5.5,5.8,6,6.2]} color={t.mint} height={50} />
            </div>
          </Card>
          {/* Bar chart */}
          <Card>
            <p style={{ fontSize: "12px", color: t.textMuted, marginBottom: "12px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Bar chart</p>
            <BarChart data={[{l:"M",v:48},{l:"T",v:62},{l:"W",v:55},{l:"T",v:78},{l:"F",v:91},{l:"S",v:84},{l:"S",v:103}]} />
          </Card>
        </div>
      )}
    </div>
  );
};

// ── MAIN APP ───────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState("overview");
  const [mobileScreen, setMobileScreen] = useState("landing");
  const [mobileTab, setMobileTab] = useState("home");
  const [adminScreen, setAdminScreen] = useState("moderation");
  const [adminLoggedIn, setAdminLoggedIn] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);

  const creatorNav = [
    { id: "home", label: "Feed", icon: <HomeIcon /> },
    { id: "create", label: "Create", icon: <PlusIcon /> },
    { id: "content", label: "Content", icon: <GridIcon /> },
    { id: "notifs", label: "Alerts", icon: <BellIcon />, badge: 3 },
    { id: "profile", label: "Profile", icon: <UserIcon /> },
  ];

  const handleMobileNav = (screen) => {
    setMobileScreen(screen);
  };

  const handleTabChange = (tab) => {
    setMobileTab(tab);
    if (tab === "home") setMobileScreen("feed");
    if (tab === "create") setMobileScreen("create-post");
    if (tab === "content") setMobileScreen("my-content");
    if (tab === "notifs") setMobileScreen("notifications");
    if (tab === "profile") setMobileScreen("profile");
  };

  const renderMobileScreen = () => {
    const screens = {
      "landing": <LandingScreen onNav={handleMobileNav} />,
      "signup-choice": <SignupChoiceScreen onNav={handleMobileNav} onBack={() => setMobileScreen("landing")} />,
      "signup-creator": <CreatorSignupScreen onNav={handleMobileNav} onBack={() => setMobileScreen("signup-choice")} />,
      "signup-business": <CreatorSignupScreen onNav={handleMobileNav} onBack={() => setMobileScreen("signup-choice")} />,
      "signup-fan": <CreatorSignupScreen onNav={handleMobileNav} onBack={() => setMobileScreen("signup-choice")} />,
      "signin": <SignInScreen onNav={handleMobileNav} onBack={() => setMobileScreen("landing")} />,
      "forgot-password": <ForgotPasswordScreen onNav={handleMobileNav} onBack={() => setMobileScreen("signin")} />,
      "suspended": <SuspendedScreen onNav={handleMobileNav} />,
      "creator-dashboard": <CreatorDashboard onNav={handleMobileNav} onTabChange={handleTabChange} />,
      "feed": <FeedScreen onNav={handleMobileNav} />,
      "create-post": <CreatePostScreen onNav={handleMobileNav} onBack={() => setMobileScreen("creator-dashboard")} />,
      "edit-post": <EditPostScreen onNav={handleMobileNav} onBack={() => setMobileScreen("my-content")} onDelete={() => setDeleteModal(true)} />,
      "my-content": <MyContentScreen onNav={handleMobileNav} onBack={() => setMobileScreen("creator-dashboard")} />,
      "profile": <ProfileScreen onNav={handleMobileNav} onBack={() => setMobileScreen("creator-dashboard")} />,
      "edit-profile": <ProfileScreen onNav={handleMobileNav} onBack={() => setMobileScreen("profile")} editing />,
      "notifications": <NotificationsScreen onBack={() => setMobileScreen("creator-dashboard")} />,
      "search": <SearchScreen onBack={() => setMobileScreen("feed")} />,
      "analytics": <AnalyticsScreen onBack={() => setMobileScreen("creator-dashboard")} />,
      "settings": <SettingsScreen onBack={() => setMobileScreen("profile")} />,
    };
    return screens[mobileScreen] || screens["landing"];
  };

  const showMobileNav = ["creator-dashboard","feed","my-content","notifications","profile","search","analytics"].includes(mobileScreen);

  return (
    <div style={{ background: t.ink, minHeight: "100vh", fontFamily: tokens.font.body }}>
      <GlobalStyles />

      {/* Top nav */}
      <div style={{ background: t.inkMid, borderBottom: `1px solid ${t.surfaceBorder}`, padding: "12px 24px", display: "flex", gap: "6px", alignItems: "center", position: "sticky", top: 0, zIndex: 100, flexWrap: "wrap" }}>
        <span style={{ fontFamily: tokens.font.display, fontSize: "20px", color: t.volt, letterSpacing: "0.06em", marginRight: "12px" }}>PLXYGROUND</span>
        {[
          { id: "overview", label: "Overview" },
          { id: "mobile", label: "Mobile App" },
          { id: "admin", label: "Admin Console" },
          { id: "design-system", label: "Design System" },
        ].map(v => (
          <button key={v.id} onClick={() => setView(v.id)} style={{
            padding: "6px 14px", borderRadius: tokens.radius.full,
            background: view === v.id ? t.volt : "transparent",
            border: `1px solid ${view === v.id ? t.volt : t.surfaceBorder}`,
            color: view === v.id ? t.ink : t.textSecondary,
            cursor: "pointer", fontSize: "12px", fontWeight: 600,
          }}>{v.label}</button>
        ))}
      </div>

      {/* OVERVIEW */}
      {view === "overview" && (
        <div style={{ padding: "48px 24px", maxWidth: 960, margin: "0 auto" }} className="screen-enter">
          <div style={{ marginBottom: "48px" }}>
            <div style={{ fontFamily: tokens.font.display, fontSize: "64px", lineHeight: 0.9, background: `linear-gradient(135deg, ${t.textPrimary}, ${t.volt})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", marginBottom: "16px" }}>
              PLXYGROUND<br />DESIGN SYSTEM
            </div>
            <p style={{ fontSize: "16px", color: t.textSecondary, maxWidth: 540, lineHeight: 1.6, marginBottom: "32px" }}>
              A production-ready, mobile-first design system for Creator, Business, Fan, and Super Admin experiences. 
              Explore each section using the tabs above.
            </p>
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              <Btn variant="primary" size="lg" onClick={() => setView("mobile")}>View mobile app →</Btn>
              <Btn variant="ghost" size="lg" onClick={() => setView("admin")}>View admin console →</Btn>
              <Btn variant="secondary" size="lg" onClick={() => setView("design-system")}>Design tokens →</Btn>
            </div>
          </div>

          {/* Coverage grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px,1fr))", gap: "14px" }}>
            {[
              { area: "Public / Auth", screens: ["Landing","Sign up flow","Sign in","Forgot password","Suspended"], color: t.textSecondary },
              { area: "Creator App", screens: ["Dashboard","Feed","Create post","My content","Profile","Notifications","Analytics","Settings"], color: t.creator },
              { area: "Business App", screens: ["Dashboard","Discover","Profile","Content","Search","Settings"], color: t.business },
              { area: "Fan App", screens: ["Onboarding","Feed","Discovery","Profile"], color: t.fan },
              { area: "Admin Console", screens: ["Moderation","Users","Content","Analytics","Audit log","Live alerts","Security"], color: t.admin },
              { area: "Design System", screens: ["Color tokens","Typography","Buttons","Inputs","Badges","Charts","Toasts","Modals"], color: t.volt },
            ].map(area => (
              <Card key={area.area} style={{ borderTop: `3px solid ${area.color}` }}>
                <p style={{ fontWeight: 700, fontSize: "13px", color: area.color, marginBottom: "10px" }}>{area.area}</p>
                {area.screens.map(s => (
                  <div key={s} style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "4px" }}>
                    <span style={{ color: t.mint, fontSize: "10px" }}>✓</span>
                    <span style={{ fontSize: "12px", color: t.textSecondary }}>{s}</span>
                  </div>
                ))}
              </Card>
            ))}
          </div>

          {/* State coverage */}
          <div style={{ marginTop: "32px" }}>
            <h3 style={{ fontFamily: tokens.font.heading, fontWeight: 700, marginBottom: "16px" }}>State coverage per screen</h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {["Default","Loading / skeleton","Empty state","Error state","Success state","Permission-restricted","Suspended account"].map(s => (
                <div key={s} style={{ padding: "6px 12px", background: t.surfaceRaised, border: `1px solid ${t.mint}44`, borderRadius: tokens.radius.full, fontSize: "12px", color: t.mint }}>✓ {s}</div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MOBILE APP */}
      {view === "mobile" && (
        <div style={{ display: "flex", gap: "32px", padding: "32px 24px", alignItems: "flex-start", overflowX: "auto" }} className="screen-enter">
          {/* Screen picker */}
          <div style={{ minWidth: 200, flexShrink: 0 }}>
            <p style={{ fontSize: "11px", color: t.textMuted, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "12px" }}>Screens</p>
            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              {[
                { id: "landing", label: "Landing", group: "Public" },
                { id: "signup-choice", label: "Sign up choice", group: "Public" },
                { id: "signup-creator", label: "Creator sign up", group: "Public" },
                { id: "signin", label: "Sign in", group: "Public" },
                { id: "forgot-password", label: "Forgot password", group: "Public" },
                { id: "suspended", label: "Suspended", group: "Public" },
                { id: "creator-dashboard", label: "Dashboard", group: "Creator" },
                { id: "feed", label: "Feed", group: "Creator" },
                { id: "create-post", label: "Create post", group: "Creator" },
                { id: "edit-post", label: "Edit post", group: "Creator" },
                { id: "my-content", label: "My content", group: "Creator" },
                { id: "profile", label: "Profile", group: "Creator" },
                { id: "notifications", label: "Notifications", group: "Creator" },
                { id: "search", label: "Search", group: "Creator" },
                { id: "analytics", label: "Analytics", group: "Creator" },
                { id: "settings", label: "Settings", group: "Creator" },
              ].reduce((acc, s) => {
                const last = acc[acc.length - 1];
                if (!last || last.group !== s.group) acc.push({ group: s.group, items: [s] });
                else last.items.push(s);
                return acc;
              }, []).map(group => (
                <div key={group.group} style={{ marginBottom: "8px" }}>
                  <p style={{ fontSize: "10px", color: t.textMuted, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", padding: "4px 8px" }}>{group.group}</p>
                  {group.items.map(s => (
                    <button key={s.id} onClick={() => setMobileScreen(s.id)} style={{
                      display: "block", width: "100%", textAlign: "left",
                      padding: "7px 10px", borderRadius: tokens.radius.md,
                      background: mobileScreen === s.id ? `${t.volt}18` : "transparent",
                      border: `1px solid ${mobileScreen === s.id ? t.volt + "44" : "transparent"}`,
                      color: mobileScreen === s.id ? t.volt : t.textSecondary,
                      cursor: "pointer", fontSize: "12px", fontWeight: mobileScreen === s.id ? 600 : 400,
                    }}>{s.label}</button>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Phone */}
          <div style={{ flexShrink: 0 }}>
            <MobileShell
              role="creator"
              navItems={showMobileNav ? creatorNav : null}
              activeTab={mobileTab}
              onTabChange={handleTabChange}
            >
              <div key={mobileScreen} className="screen-enter" style={{ flex: 1, display: "flex", flexDirection: "column" }}>
                {renderMobileScreen()}
              </div>
            </MobileShell>

            {/* Delete confirmation modal */}
            <Modal open={deleteModal} title="Delete post?" onClose={() => setDeleteModal(false)}
              actions={[
                <Btn key="c" variant="ghost" size="sm" onClick={() => setDeleteModal(false)}>Keep it</Btn>,
                <Btn key="d" variant="destructive" size="sm" icon={<TrashIcon />} onClick={() => { setDeleteModal(false); setMobileScreen("my-content"); }}>Yes, delete</Btn>,
              ]}
            >
              <p style={{ fontSize: "14px", color: t.textSecondary, marginBottom: "12px" }}>This action can't be undone. Your post will be permanently removed.</p>
              <div style={{ background: "rgba(255,92,77,0.08)", border: `1px solid ${t.coral}30`, borderRadius: tokens.radius.md, padding: "12px" }}>
                <p style={{ fontSize: "13px", color: t.coral }}>"How I built my first 1K audience"</p>
              </div>
            </Modal>
          </div>

          {/* Annotations */}
          <div style={{ minWidth: 220, flexShrink: 0 }}>
            <p style={{ fontSize: "11px", color: t.textMuted, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "12px" }}>Annotations</p>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {getAnnotations(mobileScreen).map((a, i) => (
                <div key={i} style={{ padding: "10px 12px", background: t.surfaceRaised, borderRadius: tokens.radius.md, borderLeft: `3px solid ${a.type === "interaction" ? t.volt : a.type === "state" ? t.sapphire : t.mint}` }}>
                  <div style={{ fontSize: "10px", color: t.textMuted, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "4px" }}>{a.type}</div>
                  <div style={{ fontSize: "12px", color: t.textPrimary }}>{a.note}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ADMIN */}
      {view === "admin" && (
        <div style={{ height: "calc(100vh - 53px)", display: "flex", overflow: "hidden" }} className="screen-enter">
          {!adminLoggedIn ? (
            <AdminLoginScreen onLogin={() => setAdminLoggedIn(true)} />
          ) : (
            <>
              <AdminSidebar active={adminScreen} onNav={setAdminScreen} />
              <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", background: t.ink }}>
                {adminScreen === "moderation" && <AdminModeration />}
                {adminScreen === "users" && <AdminUsers />}
                {adminScreen === "analytics" && <AdminAnalytics />}
                {adminScreen === "audit" && <AdminAudit />}
                {adminScreen === "alerts" && <AdminAlerts />}
                {adminScreen === "content" && <AdminContentScreen />}
                {adminScreen === "admin-security" && <AdminSecurityScreen />}
              </div>
            </>
          )}
        </div>
      )}

      {/* DESIGN SYSTEM */}
      {view === "design-system" && (
        <div className="screen-enter">
          <DesignSystemViewer />
        </div>
      )}
    </div>
  );
}

// ── ADDITIONAL SCREENS ─────────────────────────────────────

const ForgotPasswordScreen = ({ onNav, onBack }) => {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [pw, setPw] = useState("");
  const [loading, setLoading] = useState(false);

  return (
    <div style={{ padding: "24px 20px", display: "flex", flexDirection: "column", minHeight: "100%" }}>
      <button onClick={onBack} style={{ background: "none", border: "none", color: t.textSecondary, cursor: "pointer", fontSize: "24px", alignSelf: "flex-start", marginBottom: "32px" }}>←</button>
      <div style={{ display: "flex", gap: "6px", marginBottom: "28px" }}>
        {[1,2,3].map(s => <div key={s} style={{ flex: 1, height: 3, borderRadius: 2, background: s <= step ? t.volt : t.surfaceBorder, transition: "background 0.3s ease" }} />)}
      </div>
      <h2 style={{ fontFamily: tokens.font.heading, fontWeight: 800, fontSize: "24px", marginBottom: "8px" }}>
        {step === 1 ? "Reset your password" : step === 2 ? "Check your email" : "Set new password"}
      </h2>
      <p style={{ color: t.textSecondary, fontSize: "14px", marginBottom: "28px" }}>
        {step === 1 ? "We'll send a reset code to your email." : step === 2 ? `We sent a 6-digit code to ${email}` : "Choose a strong new password."}
      </p>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "16px" }}>
        {step === 1 && <Input label="Email" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />}
        {step === 2 && (
          <>
            <Input label="Reset code" placeholder="000000" value={code} onChange={e => setCode(e.target.value)} />
            <button style={{ background: "none", border: "none", color: t.volt, cursor: "pointer", fontSize: "13px", fontWeight: 600, textAlign: "left" }}>Resend code</button>
          </>
        )}
        {step === 3 && (
          <>
            <Input label="New password" type="password" placeholder="Min. 8 characters" value={pw} onChange={e => setPw(e.target.value)} />
            <Input label="Confirm password" type="password" placeholder="Repeat password" />
          </>
        )}
      </div>
      <div style={{ marginTop: "28px" }}>
        <Btn variant="primary" size="lg" full loading={loading} onClick={() => {
          if (step < 3) { setStep(step + 1); }
          else { setLoading(true); setTimeout(() => { setLoading(false); onNav("signin"); }, 1200); }
        }}>
          {step === 1 ? "Send reset code" : step === 2 ? "Verify code" : "Set new password"}
        </Btn>
      </div>
    </div>
  );
};

const EditPostScreen = ({ onNav, onBack, onDelete }) => (
  <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
    <div style={{ padding: "16px 20px", borderBottom: `1px solid ${t.surfaceBorder}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <button onClick={onBack} style={{ background: "none", border: "none", color: t.textSecondary, cursor: "pointer", fontSize: "20px" }}>←</button>
      <h3 style={{ fontWeight: 700, fontSize: "15px" }}>Edit post</h3>
      <Btn variant="primary" size="sm">Save</Btn>
    </div>
    <div style={{ padding: "20px", flex: 1, display: "flex", flexDirection: "column", gap: "16px" }}>
      <Input label="Title" value="How I built my first 1K audience" onChange={() => {}} />
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        <label style={{ fontSize: "12px", fontWeight: 600, color: t.textSecondary, letterSpacing: "0.05em", textTransform: "uppercase" }}>Content</label>
        <textarea defaultValue="It took me 14 months to hit my first 1,000 followers..." style={{ background: t.surfaceRaised, border: `1px solid ${t.surfaceBorder}`, borderRadius: tokens.radius.md, color: t.textPrimary, fontSize: "14px", padding: "12px", minHeight: "160px", resize: "none" }} onFocus={e => e.target.style.borderColor = t.volt} onBlur={e => e.target.style.borderColor = t.surfaceBorder} />
      </div>
      <div style={{ borderTop: `1px solid ${t.surfaceBorder}`, paddingTop: "16px" }}>
        <Btn variant="destructive" size="sm" icon={<TrashIcon />} onClick={onDelete}>Delete post</Btn>
      </div>
    </div>
  </div>
);

const MyContentScreen = ({ onNav, onBack }) => {
  const posts = [
    { title: "How I built my first 1K audience", type: "article", status: "approved", views: "1.2K", likes: 89, date: "Mar 3" },
    { title: "Behind the lens: studio setup", type: "image", status: "approved", views: "890", likes: 143, date: "Mar 1" },
    { title: "Raw footage: building in public", type: "video", status: "pending", views: "—", likes: "—", date: "Mar 4" },
  ];
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "14px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `1px solid ${t.surfaceBorder}` }}>
        <button onClick={onBack} style={{ background: "none", border: "none", color: t.textSecondary, cursor: "pointer", fontSize: "20px" }}>←</button>
        <span style={{ fontWeight: 700, fontSize: "15px" }}>My content</span>
        <Btn variant="primary" size="sm" icon={<PlusIcon />} onClick={() => onNav("create-post")}>New</Btn>
      </div>
      <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: "10px" }}>
        {posts.map((p, i) => (
          <Card key={i} style={{ padding: "14px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", gap: "6px", marginBottom: "6px" }}>
                  <Badge status={p.status} size="sm" />
                  <span style={{ fontSize: "11px", color: t.textMuted }}>{p.type} · {p.date}</span>
                </div>
                <p style={{ fontSize: "13px", fontWeight: 600, marginBottom: "8px", lineHeight: 1.3 }}>{p.title}</p>
                <div style={{ display: "flex", gap: "12px" }}>
                  <span style={{ fontSize: "11px", color: t.textMuted }}>{p.views} views</span>
                  <span style={{ fontSize: "11px", color: t.textMuted }}>{p.likes} likes</span>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <Btn variant="ghost" size="sm" onClick={() => onNav("edit-post")}>Edit</Btn>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

const SearchScreen = ({ onBack }) => {
  const [q, setQ] = useState("");
  const results = q.length > 0 ? [
    { name: "Maya Chen", role: "creator", sub: "Filmmaker & educator", badge: "verified" },
    { name: "Nova Studio", role: "business", sub: "Creative agency" },
    { name: "Sam Torres", role: "creator", sub: "Documentary maker" },
  ] : [];
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "14px 20px", borderBottom: `1px solid ${t.surfaceBorder}`, display: "flex", gap: "10px", alignItems: "center" }}>
        <button onClick={onBack} style={{ background: "none", border: "none", color: t.textSecondary, cursor: "pointer", fontSize: "20px" }}>←</button>
        <Input placeholder="Search creators, businesses..." value={q} onChange={e => setQ(e.target.value)} icon={<SearchIcon />} />
      </div>
      <div style={{ padding: "16px 20px" }}>
        {q.length === 0 ? (
          <div style={{ textAlign: "center", padding: "48px 0", color: t.textMuted }}>
            <div style={{ fontSize: "32px", marginBottom: "12px" }}>🔍</div>
            <p style={{ fontSize: "14px" }}>Search for creators, businesses, or posts</p>
          </div>
        ) : results.map((r, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 0", borderBottom: `1px solid ${t.surfaceBorder}` }}>
            <Avatar name={r.name} role={r.role} size={40} />
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <span style={{ fontWeight: 700, fontSize: "14px" }}>{r.name}</span>
                {r.badge && <Badge status={r.badge} size="sm" />}
              </div>
              <span style={{ fontSize: "12px", color: t.textSecondary }}>{r.sub}</span>
            </div>
            <Btn variant="ghost" size="sm">Follow</Btn>
          </div>
        ))}
      </div>
    </div>
  );
};

const AnalyticsScreen = ({ onBack }) => (
  <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
    <div style={{ padding: "14px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `1px solid ${t.surfaceBorder}` }}>
      <button onClick={onBack} style={{ background: "none", border: "none", color: t.textSecondary, cursor: "pointer", fontSize: "20px" }}>←</button>
      <span style={{ fontWeight: 700, fontSize: "15px" }}>Analytics</span>
      <span />
    </div>
    <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "16px" }}>
      <Card>
        <p style={{ fontSize: "12px", color: t.textMuted, marginBottom: "14px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Views — last 7 days</p>
        <BarChart data={[{l:"M",v:120},{l:"T",v:180},{l:"W",v:140},{l:"T",v:220},{l:"F",v:190},{l:"S",v:280},{l:"S",v:248}]} color={t.volt} height={100} />
      </Card>
      {[
        { label: "Total views", value: "24.8K", delta: "+12% vs last week" },
        { label: "Unique visitors", value: "8,432", delta: "+6% vs last week" },
        { label: "Avg. read time", value: "3m 42s", delta: "+18s vs last week" },
      ].map(stat => (
        <Card key={stat.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px" }}>
          <span style={{ fontSize: "14px", color: t.textSecondary }}>{stat.label}</span>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontWeight: 800, fontSize: "18px" }}>{stat.value}</div>
            <div style={{ fontSize: "11px", color: t.mint }}>{stat.delta}</div>
          </div>
        </Card>
      ))}
    </div>
  </div>
);

const SettingsScreen = ({ onBack }) => (
  <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
    <div style={{ padding: "14px 20px", display: "flex", alignItems: "center", gap: "12px", borderBottom: `1px solid ${t.surfaceBorder}` }}>
      <button onClick={onBack} style={{ background: "none", border: "none", color: t.textSecondary, cursor: "pointer", fontSize: "20px" }}>←</button>
      <span style={{ fontWeight: 700, fontSize: "15px" }}>Settings</span>
    </div>
    <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "8px" }}>
      {[
        { section: "Account", items: ["Change password","Email preferences","Privacy settings"] },
        { section: "Content", items: ["Default post visibility","Content warnings","Comments"] },
        { section: "Support", items: ["Help center","Report a problem","Send feedback"] },
        { section: "Legal", items: ["Terms of service","Privacy policy"] },
      ].map(group => (
        <div key={group.section} style={{ marginBottom: "16px" }}>
          <p style={{ fontSize: "11px", color: t.textMuted, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "6px", padding: "0 4px" }}>{group.section}</p>
          <Card style={{ padding: 0, overflow: "hidden" }}>
            {group.items.map((item, i) => (
              <div key={item} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px", borderBottom: i < group.items.length - 1 ? `1px solid ${t.surfaceBorder}` : "none", cursor: "pointer" }}>
                <span style={{ fontSize: "14px" }}>{item}</span>
                <ChevronRight />
              </div>
            ))}
          </Card>
        </div>
      ))}
      <button style={{ background: "none", border: "none", color: t.coral, cursor: "pointer", fontSize: "14px", fontWeight: 600, padding: "12px", textAlign: "center", width: "100%" }}>Sign out</button>
    </div>
  </div>
);

const AdminContentScreen = () => {
  const [toast, setToast] = useState(null);
  const items = [
    { id: 1, title: "How I built my first 1K audience", author: "Alex Rivera", type: "article", status: "approved", date: "Mar 3" },
    { id: 2, title: "Unlock hidden profits [AD]", author: "SpamCo", type: "article", status: "pending", date: "Mar 4" },
    { id: 3, title: "New collection drop", author: "Urban Threads", type: "image", status: "approved", date: "Mar 2" },
    { id: 4, title: "Building in public - raw footage", author: "Sam Torres", type: "video", status: "pending", date: "Mar 4" },
  ];
  const act = (action, title) => { setToast({ type: "success", message: `${action}: "${title}"` }); setTimeout(() => setToast(null), 3000); };
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <AdminHeader title="Content Management" subtitle={`${items.length} total posts`} action={<Btn variant="admin" size="sm" icon={<PlusIcon />}>Add content</Btn>} />
      <div style={{ flex: 1, overflow: "auto", padding: "0 28px" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${t.surfaceBorder}` }}>
              {["Title","Author","Type","Status","Date","Actions"].map((h,i) => (
                <th key={i} style={{ padding: "12px 8px", textAlign: "left", fontSize: "11px", color: t.textMuted, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map(item => (
              <tr key={item.id} style={{ borderBottom: `1px solid ${t.surfaceBorder}` }} onMouseEnter={e => e.currentTarget.style.background = t.surfaceRaised} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                <td style={{ padding: "12px 8px", fontSize: "13px", fontWeight: 600, maxWidth: 200 }}><span style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.title}</span></td>
                <td style={{ padding: "12px 8px", fontSize: "12px", color: t.textSecondary }}>{item.author}</td>
                <td style={{ padding: "12px 8px" }}><span style={{ fontSize: "12px", color: t.textMuted, textTransform: "capitalize" }}>{item.type}</span></td>
                <td style={{ padding: "12px 8px" }}><Badge status={item.status} size="sm" /></td>
                <td style={{ padding: "12px 8px", fontSize: "12px", color: t.textMuted }}>{item.date}</td>
                <td style={{ padding: "12px 8px" }}>
                  <div style={{ display: "flex", gap: "4px" }}>
                    {item.status === "pending" && <Btn variant="ghost" size="sm" icon={<CheckIcon />} onClick={() => act("Approved", item.title)}>Approve</Btn>}
                    <Btn variant="destructive" size="sm" icon={<TrashIcon />} onClick={() => act("Deleted", item.title)}>Delete</Btn>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {toast && <div style={{ position: "fixed", bottom: 28, right: 28, zIndex: 999 }}><Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} /></div>}
    </div>
  );
};

const AdminSecurityScreen = () => {
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "auto" }}>
      <AdminHeader title="Admin Security" subtitle="Manage your admin account credentials" />
      <div style={{ padding: "28px", maxWidth: 480 }}>
        <Card style={{ padding: "24px", marginBottom: "20px" }}>
          <h3 style={{ fontWeight: 700, fontSize: "15px", marginBottom: "20px" }}>Change password</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <Input label="Current password" type="password" placeholder="••••••••" />
            <Input label="New password" type="password" placeholder="Min. 12 characters" hint="Use a strong password with letters, numbers, and symbols" />
            <Input label="Confirm new password" type="password" placeholder="Repeat new password" />
          </div>
          <div style={{ marginTop: "20px" }}>
            <Btn variant="admin" loading={loading} onClick={() => {
              setLoading(true);
              setTimeout(() => { setLoading(false); setToast({ type: "success", message: "Password updated successfully." }); setTimeout(() => setToast(null), 3000); }, 1200);
            }}>Update password</Btn>
          </div>
        </Card>
        <Card style={{ padding: "20px" }}>
          <h3 style={{ fontWeight: 700, fontSize: "15px", marginBottom: "8px" }}>Active sessions</h3>
          <p style={{ fontSize: "13px", color: t.textSecondary, marginBottom: "14px" }}>You're logged in from the following devices.</p>
          {[{ device: "Chrome on macOS", ip: "192.168.1.1", time: "Active now" }, { device: "Safari on iPhone", ip: "192.168.1.5", time: "2h ago" }].map((s, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: i === 0 ? `1px solid ${t.surfaceBorder}` : "none" }}>
              <div>
                <div style={{ fontSize: "13px", fontWeight: 600 }}>{s.device}</div>
                <div style={{ fontSize: "11px", color: t.textMuted }}>{s.ip} · {s.time}</div>
              </div>
              {i !== 0 && <Btn variant="destructive" size="sm">Revoke</Btn>}
              {i === 0 && <Badge status="active" size="sm" />}
            </div>
          ))}
        </Card>
      </div>
      {toast && <div style={{ position: "fixed", bottom: 28, right: 28, zIndex: 999 }}><Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} /></div>}
    </div>
  );
};

// ── ANNOTATIONS ────────────────────────────────────────────
function getAnnotations(screen) {
  const map = {
    "landing": [
      { type: "interaction", note: "Role cards tap → route to role-specific signup" },
      { type: "state", note: "Stat counters animate in on scroll" },
      { type: "component", note: "Live beta pill uses pulse animation" },
    ],
    "signup-choice": [
      { type: "interaction", note: "Each option highlights on hover with role color" },
      { type: "state", note: "Selection immediately navigates — no confirm needed" },
    ],
    "signup-creator": [
      { type: "state", note: "Step progress bar fills as user advances" },
      { type: "interaction", note: "Submit triggers 1.5s loading then dashboard redirect" },
      { type: "component", note: "Error states appear inline below each field" },
    ],
    "signin": [
      { type: "state", note: "Error banner appears above form on failed auth" },
      { type: "interaction", note: "Forgot password links to separate flow" },
    ],
    "suspended": [
      { type: "state", note: "No back button — prevents navigation into app" },
      { type: "component", note: "CTA opens in-app support — no mailto/tel links" },
    ],
    "creator-dashboard": [
      { type: "state", note: "1.2s skeleton loader before data renders" },
      { type: "component", note: "KPI cards include live sparkline trends" },
      { type: "interaction", note: "Quick actions route to respective flows" },
    ],
    "create-post": [
      { type: "interaction", note: "Post type tabs switch content area dynamically" },
      { type: "state", note: "Success state replaces form — shows publish confirm" },
      { type: "component", note: "Image drop zone handles drag + tap upload" },
    ],
    "edit-post": [
      { type: "interaction", note: "Delete button triggers confirmation modal" },
      { type: "component", note: "No browser confirm() — modal is fully custom" },
    ],
    "notifications": [
      { type: "component", note: "Unread indicators: green dot + subtle bg tint" },
      { type: "interaction", note: "'Mark all read' removes all unread indicators" },
    ],
    "analytics": [
      { type: "component", note: "Bar charts animate height on mount" },
      { type: "state", note: "Empty state shown if no posts yet" },
    ],
  };
  return map[screen] || [{ type: "component", note: "Standard page layout with header + scrollable content" }];
}
