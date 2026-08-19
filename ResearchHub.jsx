"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  Search, Bookmark, MessageSquare, GraduationCap, LogOut, Send, Mail, Phone,
  Globe, MapPin, Briefcase, X, ChevronDown, ChevronRight, Loader2, Bell,
  Inbox, Users, ShieldCheck, Check, Trash2, Paperclip, Plus, Pencil, ArrowRight,
  Smile, CheckCheck, Star, UserPlus
} from "lucide-react";

/* ============================================================
   DESIGN TOKENS — sampled from the reference app
============================================================ */
const NAVY = "#14246A";
const NAVY_DEEP = "#0E1B52";
const GOLD = "#F2BF28";
const BG = "#F7F8FB";
const INK = "#1A1F36";
const GRAY = "#6B7280";
const BORDER = "#E7E8EF";
const GREEN_BG = "#DFF5E8";
const GREEN_TX = "#1D9A57";
const PEACH_BG = "#FBEADD";
const PEACH_TX = "#C1592F";
const MUTE_BG = "#F1F2F6";
const RED_TX = "#D8442C";
const RED_BG = "#FCE9E6";

const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,500;0,600;0,700;1,500&family=Inter:wght@400;500;600;700&display=swap');
.serif { font-family: 'Lora', serif; }
.sans { font-family: 'Inter', sans-serif; }
* { box-sizing: border-box; }
input, textarea, select, button { font-family: 'Inter', sans-serif; }
`;

const AVATAR_GRADIENTS = [
  "linear-gradient(135deg,#8B7CF6,#4F7FE0)",
  "linear-gradient(135deg,#F6A05E,#E0664F)",
  "linear-gradient(135deg,#5ED0C0,#4F8FE0)",
  "linear-gradient(135deg,#F080B0,#8B7CF6)",
];
const gradientFor = (id) => AVATAR_GRADIENTS[Math.abs(hashStr(id)) % AVATAR_GRADIENTS.length];
function hashStr(s) {
  let h = 0;
  for (let i = 0; i < (s || "").length; i++) h = (h << 5) - h + s.charCodeAt(i);
  return h;
}
function initials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
}

/* ============================================================
   Storage helpers
============================================================ */
const sanitizeId = (email) => "u_" + email.trim().toLowerCase().replace(/[^a-z0-9]/g, "_");
const pairKey = (a, b) => "msg_" + [a, b].sort().join("__");

/* NOTE: this prototype persists to the browser's localStorage so it can run
   standalone. The `shared` flag is kept in the signature for compatibility
   but has no effect here — swap these three functions out for real API
   calls (see lib/api.js) whenever you're ready to wire this up to the
   ResearchHub backend. */
async function safeGet(key, _shared) {
  try {
    if (typeof window === "undefined") return null;
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}
async function safeSet(key, value, _shared) {
  try {
    if (typeof window === "undefined") return false;
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch { return false; }
}
async function safeList(prefix, _shared) {
  try {
    if (typeof window === "undefined") return [];
    const keys = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && (!prefix || k.startsWith(prefix))) keys.push(k);
    }
    return keys;
  } catch { return []; }
}

/* ============================================================
   Reference data — quick-pick options
============================================================ */
const DEPARTMENTS = ["Computer Science", "Electrical Engineering", "Mechanical Engineering", "Civil Engineering", "Biomedical Engineering", "Physics", "Chemistry", "Biology", "Mathematics", "Materials Engineering", "Economics", "Business Administration"];
const TITLES = ["Professor", "Associate Professor", "Assistant Professor", "Lecturer", "Senior Lecturer", "Research Fellow", "Postdoctoral Researcher", "Adjunct Professor", "Other"];
const RESEARCH_AREAS = ["Machine Learning", "Artificial Intelligence", "Computer Vision", "Natural Language Processing", "Robotics", "Signal Processing", "Human-Computer Interaction", "Data Science", "Cybersecurity", "Bioinformatics", "Renewable Energy", "Materials Science", "Quantum Computing", "Climate Science", "Neuroscience", "Cognitive Science", "Genomics", "Applied Econometrics", "Labor Economics", "Molecular Biology", "Aging Research"];

/* ============================================================
   Generic atoms
============================================================ */
function Logo({ size = 32 }) {
  return (
    <div className="rounded-lg flex items-center justify-center shrink-0" style={{ width: size, height: size, background: NAVY }}>
      <GraduationCap size={size * 0.58} color="white" strokeWidth={2.2} />
    </div>
  );
}

function Badge({ tone, children, icon: Icon }) {
  const map = {
    green: { bg: GREEN_BG, tx: GREEN_TX },
    peach: { bg: PEACH_BG, tx: PEACH_TX },
    mute: { bg: MUTE_BG, tx: GRAY },
    red: { bg: RED_BG, tx: RED_TX },
  }[tone];
  return (
    <span className="inline-flex items-center gap-1 sans text-[12.5px] font-medium px-2.5 py-1 rounded-full" style={{ background: map.bg, color: map.tx }}>
      {Icon && <Icon size={12} />} {children}
    </span>
  );
}

function Avatar({ name, size = 44, gradient, initialsOnly }) {
  const g = gradient ? gradientFor(name) : null;
  return (
    <div
      className="rounded-full flex items-center justify-center shrink-0 serif font-semibold"
      style={{
        width: size, height: size, fontSize: size * 0.36,
        background: g || "#EEF0F6",
        color: g ? "white" : NAVY,
      }}
    >
      {initials(name) || "?"}
    </div>
  );
}

function TextInput({ value, onChange, placeholder, type = "text", icon: Icon, ...rest }) {
  return (
    <div className="relative">
      {Icon && <Icon size={15} className="absolute left-3 top-1/2 -translate-y-1/2" color="#9AA0AE" />}
      <input
        type={type} value={value} onChange={onChange} placeholder={placeholder}
        className="w-full sans text-[14px] border rounded-lg outline-none py-2.5 transition-shadow focus:shadow-[0_0_0_3px_rgba(20,36,106,0.12)] focus:border-[#14246A]"
        style={{ borderColor: BORDER, color: INK, paddingLeft: Icon ? 34 : 12, paddingRight: 12 }}
        {...rest}
      />
    </div>
  );
}

function Label({ children }) {
  return <div className="sans text-[13px] font-medium mb-1.5" style={{ color: "#3A3F55" }}>{children}</div>;
}

function Select({ value, onChange, options, placeholder }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  return (
    <div className="relative" ref={ref}>
      <button type="button" onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between sans text-[14px] border rounded-lg px-3 py-2.5 outline-none"
        style={{ borderColor: BORDER, color: value ? INK : "#9AA0AE" }}>
        {value || placeholder} <ChevronDown size={15} color="#9AA0AE" />
      </button>
      {open && (
        <div className="absolute z-20 mt-1.5 w-full max-h-56 overflow-y-auto bg-white border rounded-lg shadow-lg py-1" style={{ borderColor: BORDER }}>
          {options.map((o) => (
            <button type="button" key={o} onClick={() => { onChange(o); setOpen(false); }}
              className="w-full text-left sans text-[13.5px] px-3 py-2 flex items-center justify-between"
              style={{ background: value === o ? GOLD : "transparent", color: INK, fontWeight: value === o ? 600 : 400 }}
              onMouseEnter={(e) => { if (value !== o) e.currentTarget.style.background = "#F5F5F8"; }}
              onMouseLeave={(e) => { if (value !== o) e.currentTarget.style.background = "transparent"; }}>
              {o} {value === o && <Check size={14} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function TagPicker({ value, onChange, options, tone = "peach" }) {
  const tags = (value || "").split(",").map((t) => t.trim()).filter(Boolean);
  const [custom, setCustom] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  const add = (t) => { const c = t.trim(); if (c && !tags.includes(c)) onChange([...tags, c].join(", ")); setCustom(""); };
  const remove = (t) => onChange(tags.filter((x) => x !== t).join(", "));
  const colors = tone === "peach" ? { bg: PEACH_BG, tx: PEACH_TX } : { bg: "#E4E9FB", tx: NAVY };

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-2">
        {tags.map((t) => (
          <span key={t} className="inline-flex items-center gap-1 sans text-[12.5px] font-medium px-2.5 py-1 rounded-full" style={{ background: colors.bg, color: colors.tx }}>
            {t} <button type="button" onClick={() => remove(t)}><X size={11} /></button>
          </span>
        ))}
      </div>
      <div className="relative" ref={ref}>
        <button type="button" onClick={() => setOpen((o) => !o)}
          className="w-full flex items-center justify-between sans text-[13.5px] border rounded-lg px-3 py-2.5" style={{ borderColor: BORDER, color: "#9AA0AE" }}>
          Add from list… <ChevronDown size={14} />
        </button>
        {open && (
          <div className="absolute z-20 mt-1.5 w-full max-h-52 overflow-y-auto bg-white border rounded-lg shadow-lg py-1" style={{ borderColor: BORDER }}>
            {options.filter((o) => !tags.includes(o)).map((o) => (
              <button type="button" key={o} onClick={() => { add(o); setOpen(false); }}
                className="w-full text-left sans text-[13px] px-3 py-2"
                style={{ color: INK }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "#F5F5F8")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
                {o}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="flex gap-2 mt-2">
        <input value={custom} onChange={(e) => setCustom(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add(custom))}
          placeholder="Or type a custom area…" className="flex-1 sans text-[13.5px] border rounded-lg px-3 py-2 outline-none" style={{ borderColor: BORDER }} />
        <button type="button" onClick={() => add(custom)} className="w-9 h-9 rounded-lg flex items-center justify-center text-white shrink-0" style={{ background: NAVY }}>
          <Plus size={15} />
        </button>
      </div>
    </div>
  );
}

function Toggle({ checked, onChange }) {
  return (
    <button type="button" onClick={() => onChange(!checked)}
      className="w-10 h-6 rounded-full relative transition-colors shrink-0"
      style={{ background: checked ? NAVY : "#D8DAE3" }}>
      <span className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all" style={{ left: checked ? 18 : 2 }} />
    </button>
  );
}

function Card({ children, className = "", style = {} }) {
  return (
    <div className={`bg-white rounded-2xl border ${className}`} style={{ borderColor: BORDER, boxShadow: "0 1px 2px rgba(20,20,40,0.04)", ...style }}>
      {children}
    </div>
  );
}

/* ============================================================
   Landing page
============================================================ */
function Landing({ onGetStarted, onLogin }) {
  const features = [
    { icon: Search, bg: "#FCE9E6", fg: "#D8664C", title: "Discover Opportunities", desc: "Students can browse faculty profiles, filter by department and research area, and find professors actively seeking students." },
    { icon: MessageSquare, bg: "#EAE7FB", fg: "#6B5FD6", title: "Direct Messaging", desc: "Initiate conversations, share resumes or research proposals, and discuss potential projects in a dedicated academic inbox." },
    { icon: ShieldCheck, bg: "#FBF1DA", fg: "#C99A2E", title: "Manage Capacity", desc: "Supervisors can easily toggle their \"Accepting Students\" status, review student profiles, and manage their research pipeline." },
  ];
  return (
    <div style={{ background: BG }}>
      <div className="flex items-center justify-between px-8 py-4 bg-white border-b" style={{ borderColor: BORDER }}>
        <div className="flex items-center gap-2.5"><Logo /><span className="serif font-bold text-[19px]" style={{ color: INK }}>ResearchHub</span></div>
        <div className="flex items-center gap-5">
          <button onClick={onLogin} className="sans text-[14px]" style={{ color: "#4B5163" }}>Log in</button>
          <button onClick={onGetStarted} className="sans text-[14px] font-semibold text-white px-4 py-2 rounded-lg" style={{ background: NAVY }}>Sign up</button>
        </div>
      </div>

      <div className="px-8 py-24 text-center" style={{ background: `linear-gradient(180deg, ${NAVY} 0%, ${NAVY_DEEP} 100%)` }}>
        <span className="inline-block sans text-[12.5px] font-medium px-3.5 py-1.5 rounded-full mb-6" style={{ background: "rgba(255,255,255,0.1)", color: "#C7CDEF" }}>
          🎓 The academic network for students and supervisors
        </span>
        <h1 className="serif font-bold text-[46px] leading-[1.15] text-white max-w-[720px] mx-auto">
          Connect with faculty.<br /><span style={{ color: GOLD }}>Accelerate your research.</span>
        </h1>
        <p className="sans text-[16px] mt-5 max-w-[520px] mx-auto" style={{ color: "#B9BFDE" }}>
          ResearchHub bridges the gap between ambitious students seeking projects and faculty members looking for talented researchers.
        </p>
        <div className="flex items-center justify-center gap-3 mt-8">
          <button onClick={onGetStarted} className="sans font-semibold text-[15px] px-6 py-3 rounded-full flex items-center gap-2" style={{ background: GOLD, color: NAVY_DEEP }}>
            Get started <ArrowRight size={16} />
          </button>
          <button onClick={onLogin} className="sans font-semibold text-[15px] px-6 py-3 rounded-full border text-white" style={{ borderColor: "rgba(255,255,255,0.3)" }}>
            Log in
          </button>
        </div>
        <p className="sans text-[12.5px] mt-4" style={{ color: "#8C93BE" }}>You'll choose whether you're a student or supervisor right after signing up.</p>
      </div>

      <div className="px-8 py-20 text-center">
        <h2 className="serif font-bold text-[30px]" style={{ color: INK }}>How ResearchHub Works</h2>
        <p className="sans text-[15px] mt-2 max-w-[520px] mx-auto" style={{ color: GRAY }}>A streamlined platform designed specifically for academic collaboration and discovery.</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 max-w-[1000px] mx-auto">
          {features.map((f) => (
            <Card key={f.title} className="p-8 text-left">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-5" style={{ background: f.bg }}>
                <f.icon size={22} color={f.fg} />
              </div>
              <div className="serif font-semibold text-[19px]" style={{ color: INK }}>{f.title}</div>
              <p className="sans text-[14px] mt-2 leading-relaxed" style={{ color: GRAY }}>{f.desc}</p>
            </Card>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between px-8 py-7 border-t" style={{ borderColor: BORDER }}>
        <div className="flex items-center gap-2"><Logo size={26} /><span className="serif font-semibold text-[15px]" style={{ color: INK }}>ResearchHub</span></div>
        <span className="sans text-[13px]" style={{ color: "#9AA0AE" }}>© 2026 ResearchHub. All rights reserved.</span>
      </div>
    </div>
  );
}

/* ============================================================
   Auth card shell
============================================================ */
function AuthShell({ children }) {
  return (
    <div className="min-h-full flex items-center justify-center px-6 py-16" style={{ background: BG, minHeight: 640 }}>
      <div className="w-full max-w-[400px]">
        <div className="flex justify-center mb-6"><Logo size={44} /></div>
        <Card className="p-8">{children}</Card>
      </div>
    </div>
  );
}

function GoogleButton({ onClick, children = "Continue with Google" }) {
  return (
    <button onClick={onClick} className="w-full flex items-center justify-center gap-2.5 border rounded-lg py-2.5 sans text-[14px] font-medium hover:bg-[#FAFAFB] transition-colors" style={{ borderColor: BORDER, color: INK }}>
      <svg width="17" height="17" viewBox="0 0 48 48">
        <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.9 32.6 29.4 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 8 3l6-6C34.6 5.1 29.6 3 24 3 12.4 3 3 12.4 3 24s9.4 21 21 21 21-9.4 21-21c0-1.2-.1-2.4-.4-3.5z"/>
        <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 15.8 18.9 13 24 13c3.1 0 5.8 1.1 8 3l6-6C34.6 5.1 29.6 3 24 3c-7.6 0-14.1 4.3-17.7 10.7z"/>
        <path fill="#4CAF50" d="M24 45c5.4 0 10.3-1.9 14.1-5.2l-6.5-5.5C29.5 36.2 26.9 37 24 37c-5.3 0-9.8-3.4-11.4-8.1l-6.6 5.1C9.8 40.5 16.4 45 24 45z"/>
        <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-1.1 3.1-3.6 5.6-6.7 6.9l6.5 5.5C38.9 38 42 32.5 42 24c0-1.2-.1-2.4-.4-3.5z"/>
      </svg>
      {children}
    </button>
  );
}

function Divider() {
  return (
    <div className="flex items-center gap-3 my-5">
      <div className="h-px flex-1" style={{ background: BORDER }} />
      <span className="sans text-[12px]" style={{ color: "#B0B4C0" }}>or</span>
      <div className="h-px flex-1" style={{ background: BORDER }} />
    </div>
  );
}

function PrimaryButton({ children, onClick, disabled, loading }) {
  return (
    <button onClick={onClick} disabled={disabled}
      className="w-full flex items-center justify-center gap-2 sans font-semibold text-[14.5px] text-white rounded-lg py-2.5 disabled:opacity-40 transition-opacity"
      style={{ background: NAVY }}>
      {loading && <Loader2 size={15} className="animate-spin" />} {children}
    </button>
  );
}

/* ---- login: email step ---- */
function LoginStart({ email, setEmail, onContinue, onGoogle, onSwitch, loading, notFound }) {
  return (
    <>
      <h1 className="serif font-bold text-[22px] text-center" style={{ color: INK }}>Welcome back</h1>
      <p className="sans text-[13.5px] text-center mt-1" style={{ color: GRAY }}>Sign in to access ResearchHub</p>
      <div className="mt-6"><GoogleButton onClick={onGoogle} /></div>
      <Divider />
      <Label>Email address</Label>
      <TextInput value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@university.edu" icon={Mail} />
      {notFound && <p className="sans text-[12.5px] mt-2" style={{ color: RED_TX }}>No account found with that email — try signing up instead.</p>}
      <div className="mt-4"><PrimaryButton onClick={onContinue} disabled={!email || loading} loading={loading}>Continue <ArrowRight size={15} /></PrimaryButton></div>
      <p className="text-center sans text-[13px] mt-4" style={{ color: GRAY }}>
        Don't have an account? <button onClick={onSwitch} className="font-semibold" style={{ color: NAVY }}>Sign up</button>
      </p>
    </>
  );
}

/* ---- login: password step (validates against the account's stored password) ---- */
function PasswordStep({ email, isGoogleAccount, onEdit, onContinue, onGoogle, loading }) {
  const [pw, setPw] = useState("");
  const [error, setError] = useState("");

  if (isGoogleAccount) {
    return (
      <>
        <h1 className="serif font-bold text-[22px] text-center" style={{ color: INK }}>This account uses Google</h1>
        <p className="sans text-[13.5px] text-center mt-1" style={{ color: GRAY }}>
          <span className="font-medium" style={{ color: INK }}>{email}</span> signed up with Google, so there's no password to enter here.
        </p>
        <div className="mt-6"><GoogleButton onClick={onGoogle}>Continue with Google</GoogleButton></div>
        <p className="text-center sans text-[13px] mt-4" style={{ color: NAVY }}><button onClick={onEdit}>Use another method</button></p>
      </>
    );
  }

  const submit = () => {
    if (onContinue(pw)) return; // success handled by parent
    setError("Incorrect password. Try again.");
  };

  return (
    <>
      <h1 className="serif font-bold text-[22px] text-center" style={{ color: INK }}>Enter your password</h1>
      <p className="sans text-[13.5px] text-center mt-1" style={{ color: GRAY }}>
        Enter the password associated with your account<br />
        <span className="inline-flex items-center gap-1 font-medium" style={{ color: INK }}>{email} <button onClick={onEdit}><Pencil size={11} /></button></span>
      </p>
      <div className="mt-6 flex items-center justify-between">
        <Label>Password</Label>
        <span className="sans text-[12.5px]" style={{ color: NAVY }}>Forgot password?</span>
      </div>
      <TextInput type="password" value={pw} onChange={(e) => { setPw(e.target.value); setError(""); }} placeholder="••••••••" />
      {error && <p className="sans text-[12.5px] mt-1.5" style={{ color: RED_TX }}>{error}</p>}
      <div className="mt-4"><PrimaryButton onClick={submit} disabled={!pw || loading} loading={loading}>Continue <ArrowRight size={15} /></PrimaryButton></div>
      <p className="text-center sans text-[13px] mt-4" style={{ color: NAVY }}><button onClick={onEdit}>Use another method</button></p>
    </>
  );
}

/* ---- signup: name+email+password step ---- */
function SignupStart({ name, setName, email, setEmail, password, setPassword, onContinue, onGoogle, onSwitch, loading, error }) {
  const valid = name && email && password.length >= 6;
  return (
    <>
      <h1 className="serif font-bold text-[22px] text-center" style={{ color: INK }}>Create your account</h1>
      <p className="sans text-[13.5px] text-center mt-1" style={{ color: GRAY }}>Join the academic network</p>
      <div className="mt-6"><GoogleButton onClick={onGoogle} /></div>
      <Divider />
      <div className="space-y-4">
        <div><Label>Full name</Label><TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="Ayesha Rahman" /></div>
        <div><Label>Email address</Label><TextInput value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@university.edu" icon={Mail} /></div>
        <div>
          <Label>Create a password</Label>
          <TextInput type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" />
        </div>
      </div>
      {error && <p className="sans text-[12.5px] mt-2" style={{ color: RED_TX }}>{error}</p>}
      <div className="mt-4"><PrimaryButton onClick={onContinue} disabled={!valid || loading} loading={loading}>Continue <ArrowRight size={15} /></PrimaryButton></div>
      <p className="text-center sans text-[13px] mt-4" style={{ color: GRAY }}>
        Already have an account? <button onClick={onSwitch} className="font-semibold" style={{ color: NAVY }}>Log in</button>
      </p>
    </>
  );
}

/* ---- signup: OTP step — since this preview can't send real email, the code is shown on screen ---- */
function OtpStep({ email, onVerified }) {
  const [code] = useState(() => String(Math.floor(100000 + Math.random() * 900000)));
  const [digits, setDigits] = useState(Array(6).fill(""));
  const [error, setError] = useState("");
  const refs = useRef([]);
  const setAt = (i, v) => {
    if (!/^[0-9]?$/.test(v)) return;
    const next = [...digits]; next[i] = v; setDigits(next); setError("");
    if (v && i < 5) refs.current[i + 1]?.focus();
  };
  const complete = digits.every((d) => d !== "");
  const submit = () => {
    if (digits.join("") === code) onVerified();
    else setError("That code doesn't match. Check the demo code below and try again.");
  };
  return (
    <>
      <h1 className="serif font-bold text-[22px] text-center" style={{ color: INK }}>Check your email</h1>
      <p className="sans text-[13.5px] text-center mt-1" style={{ color: GRAY }}>to continue to ResearchHub<br /><span className="font-medium" style={{ color: INK }}>{email}</span></p>
      <div className="flex justify-center gap-2 mt-7">
        {digits.map((d, i) => (
          <input key={i} ref={(el) => (refs.current[i] = el)} value={d} maxLength={1}
            onChange={(e) => setAt(i, e.target.value)}
            onKeyDown={(e) => e.key === "Backspace" && !d && i > 0 && refs.current[i - 1]?.focus()}
            className="w-10 h-12 text-center border rounded-lg sans text-[18px] font-semibold outline-none focus:shadow-[0_0_0_3px_rgba(20,36,106,0.12)]"
            style={{ borderColor: error ? RED_TX : BORDER, color: INK }} />
        ))}
      </div>
      {error && <p className="text-center sans text-[12.5px] mt-2" style={{ color: RED_TX }}>{error}</p>}
      <div className="mt-3 p-3 rounded-lg text-center" style={{ background: "#FBF6E3" }}>
        <p className="sans text-[12px]" style={{ color: "#8A6D1F" }}>This preview can't send real emails, so here's your verification code:</p>
        <p className="serif font-bold text-[20px] tracking-[0.2em] mt-1" style={{ color: "#8A6D1F" }}>{code}</p>
      </div>
      <div className="mt-5"><PrimaryButton onClick={submit} disabled={!complete}>Verify <ArrowRight size={15} /></PrimaryButton></div>
    </>
  );
}

/* ---- Google account picker (simulated — a real build would use NextAuth/OAuth) ---- */
function GooglePicker({ onConfirm, onBack }) {
  const [gName, setGName] = useState("");
  const [gEmail, setGEmail] = useState("");
  const valid = gName && gEmail.includes("@");
  return (
    <>
      <h1 className="serif font-bold text-[19px] text-center" style={{ color: INK }}>Choose an account</h1>
      <p className="sans text-[13px] text-center mt-1" style={{ color: GRAY }}>to continue to ResearchHub</p>
      <div className="mt-6 p-3 rounded-lg" style={{ background: "#FBF6E3" }}>
        <p className="sans text-[12px]" style={{ color: "#8A6D1F" }}>Simulated Google sign-in for this preview — type any name/email to represent the Google account you'd pick.</p>
      </div>
      <div className="space-y-4 mt-4">
        <div><Label>Name</Label><TextInput value={gName} onChange={(e) => setGName(e.target.value)} placeholder="Ayesha Rahman" /></div>
        <div><Label>Google email</Label><TextInput value={gEmail} onChange={(e) => setGEmail(e.target.value)} placeholder="you@gmail.com" icon={Mail} /></div>
      </div>
      <div className="mt-4"><PrimaryButton onClick={() => onConfirm(gName, gEmail)} disabled={!valid}>Continue as {gName || "…"} <ArrowRight size={15} /></PrimaryButton></div>
      <p className="text-center sans text-[13px] mt-4" style={{ color: NAVY }}><button onClick={onBack}>Cancel</button></p>
    </>
  );
}

/* ============================================================
   Role select
============================================================ */
function RoleSelect({ onPick }) {
  return (
    <AuthShell>
      <h1 className="serif font-bold text-[22px] text-center" style={{ color: INK }}>How should we file you?</h1>
      <p className="sans text-[13.5px] text-center mt-1" style={{ color: GRAY }}>You can't change this later in the demo</p>
      <div className="grid grid-cols-2 gap-3 mt-6">
        {[
          { role: "student", icon: GraduationCap, tone: NAVY, title: "Student" },
          { role: "supervisor", icon: Briefcase, tone: PEACH_TX, title: "Supervisor" },
        ].map(({ role, icon: Icon, tone, title }) => (
          <button key={role} onClick={() => onPick(role)} className="border rounded-xl p-5 text-center hover:shadow-md transition-all" style={{ borderColor: BORDER }}>
            <Icon size={22} color={tone} className="mx-auto" />
            <div className="serif font-semibold text-[15px] mt-2" style={{ color: INK }}>{title}</div>
          </button>
        ))}
      </div>
    </AuthShell>
  );
}

/* ============================================================
   Top navigation
============================================================ */
function NotificationBell({ conversations, onOpenConversation }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  const unread = conversations.filter((c) => c.unreadCount > 0).sort((a, b) => (b.lastAt || 0) - (a.lastAt || 0));
  const totalUnread = unread.reduce((sum, c) => sum + c.unreadCount, 0);

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} className="relative">
        <Bell size={18} color={totalUnread > 0 ? INK : "#9AA0AE"} />
        {totalUnread > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center sans text-[10px] font-bold text-white" style={{ background: RED_TX }}>
            {totalUnread > 9 ? "9+" : totalUnread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 top-11 w-80 bg-white border rounded-xl shadow-lg py-1.5 z-30 max-h-96 overflow-y-auto" style={{ borderColor: BORDER }}>
          <div className="px-3.5 py-2 border-b sans text-[13px] font-semibold" style={{ color: INK, borderColor: BORDER }}>Notifications</div>
          {unread.length === 0 ? (
            <div className="px-3.5 py-6 text-center">
              <div className="sans text-[13px] font-medium" style={{ color: INK }}>You're all caught up</div>
              <div className="sans text-[12px] mt-0.5" style={{ color: "#9AA0AE" }}>No new messages right now.</div>
            </div>
          ) : (
            unread.map((c) => (
              <button key={c.id} onClick={() => { onOpenConversation(c); setOpen(false); }}
                className="w-full flex items-start gap-3 text-left px-3.5 py-2.5 hover:bg-[#FAFAFB]">
                <Avatar name={c.name} size={34} gradient />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="sans text-[13px] font-semibold truncate" style={{ color: INK }}>{c.name}</span>
                    <span className="sans text-[10.5px] shrink-0" style={{ color: "#B0B4C0" }}>{c.lastAt ? fmtDay(c.lastAt) : ""}</span>
                  </div>
                  <div className="sans text-[12px] truncate" style={{ color: "#6B7280" }}>{c.lastMsg}</div>
                </div>
                <span className="w-2 h-2 rounded-full shrink-0 mt-1.5" style={{ background: RED_TX }} />
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function TopNav({ user, tab, setTab, onLogout, conversations, onOpenConversation, recCount }) {
  const [menu, setMenu] = useState(false);
  const items = user.role === "student"
    ? [["dashboard", "Dashboard"], ["directory", "Find Supervisors"], ["bookmarks", "Bookmarks"], ["messages", "Messages"], ["profile", "My Profile"]]
    : [["dashboard", "Dashboard"], ["directory", "Directory"], ["recommendations", "Recommendations"], ["messages", "Messages"], ["profile", "My Profile"]];
  return (
    <div className="flex items-center justify-between px-8 py-3.5 bg-white border-b sticky top-0 z-10" style={{ borderColor: BORDER }}>
      <div className="flex items-center gap-8">
        <div className="flex items-center gap-2.5"><Logo size={30} /><span className="serif font-bold text-[17px]" style={{ color: INK }}>ResearchHub</span></div>
        <div className="flex items-center gap-1">
          {items.map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)} className="relative sans text-[13.5px] px-3 py-1.5 rounded-lg transition-colors"
              style={{ background: tab === key ? MUTE_BG : "transparent", color: tab === key ? INK : "#6B7280", fontWeight: tab === key ? 600 : 500 }}>
              {label}
              {key === "recommendations" && recCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[15px] h-[15px] px-1 rounded-full flex items-center justify-center sans text-[9px] font-bold text-white" style={{ background: RED_TX }}>
                  {recCount}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-4 relative">
        <NotificationBell conversations={conversations} onOpenConversation={onOpenConversation} />
        <button onClick={() => setMenu((m) => !m)}>
          <div className="rounded-full flex items-center justify-center text-white sans text-[13px] font-semibold" style={{ width: 32, height: 32, background: gradientFor(user.id) }}>
            {initials(user.name)[0] || "?"}
          </div>
        </button>
        {menu && (
          <div className="absolute right-0 top-11 w-44 bg-white border rounded-xl shadow-lg py-1.5 z-30" style={{ borderColor: BORDER }}>
            <div className="px-3.5 py-2 border-b" style={{ borderColor: BORDER }}>
              <div className="sans text-[13px] font-semibold" style={{ color: INK }}>{user.name}</div>
              <div className="sans text-[12px] capitalize" style={{ color: GRAY }}>{user.role}</div>
            </div>
            <button onClick={() => { setTab("profile"); setMenu(false); }} className="w-full text-left px-3.5 py-2 sans text-[13px]" style={{ color: INK }}>My Profile</button>
            <button onClick={onLogout} className="w-full text-left px-3.5 py-2 sans text-[13px] flex items-center gap-1.5" style={{ color: RED_TX }}><LogOut size={13} /> Sign out</button>
          </div>
        )}
      </div>
    </div>

  );
}

/* ============================================================
   Dashboard
============================================================ */
function StatCard({ label, value, caption, icon: Icon, iconBg, iconFg }) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <span className="sans text-[13px] font-medium" style={{ color: GRAY }}>{label}</span>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: iconBg }}><Icon size={15} color={iconFg} /></div>
      </div>
      <div className="serif font-bold text-[26px] mt-2" style={{ color: INK }}>{value}</div>
      {caption && <div className="sans text-[12px] mt-0.5" style={{ color: "#9AA0AE" }}>{caption}</div>}
    </Card>
  );
}

function ActionCard({ title, desc, cta, icon: Icon, onClick }) {
  return (
    <Card className="p-8 flex flex-col items-center text-center">
      <div className="serif font-semibold text-[16px] self-start" style={{ color: INK }}>{title}</div>
      <p className="sans text-[13px] mt-1 self-start" style={{ color: GRAY }}>{desc}</p>
      <div className="w-20 h-20 rounded-full flex items-center justify-center my-6" style={{ background: MUTE_BG }}>
        <Icon size={28} color="#9AA0AE" />
      </div>
      <button onClick={onClick} className="self-start sans text-[13.5px] font-semibold flex items-center gap-1" style={{ color: NAVY }}>
        {cta} <ArrowRight size={14} />
      </button>
    </Card>
  );
}

function Dashboard({ user, stats, setTab, myRating, myReviews }) {
  const isStudent = user.role === "student";
  const incomplete = isStudent ? !user.university : !user.designation;
  return (
    <div className="px-8 py-8 max-w-[1080px] mx-auto">
      <div className="flex items-start justify-between mb-7">
        <div>
          <h1 className="serif font-bold text-[26px]" style={{ color: INK }}>Welcome back, {user.name.split(" ")[0]}</h1>
          <p className="sans text-[14px] mt-1" style={{ color: GRAY }}>Here's an overview of your activity on ResearchHub.</p>
        </div>
        {incomplete && <Badge tone="red">Complete your profile</Badge>}
      </div>

      <div className={`grid grid-cols-1 sm:grid-cols-2 ${isStudent ? "lg:grid-cols-3" : "lg:grid-cols-4"} gap-4`}>
        {isStudent ? (
          <>
            <StatCard label="Unread Messages" value={stats.unread} caption={stats.unread > 0 ? "Waiting for a reply" : "You're all caught up"} icon={Inbox} iconBg="#FCE9E6" iconFg="#D8664C" />
            <StatCard label="Bookmarked Supervisors" value={stats.saved} caption="Saved for later review" icon={Bookmark} iconBg="#FBF1DA" iconFg="#C99A2E" />
            <StatCard label="Total Supervisors" value={stats.total} caption="Currently accepting students" icon={Users} iconBg="#EAE7FB" iconFg="#6B5FD6" />
          </>
        ) : (
          <>
            <StatCard label="Unread Messages" value={stats.unread} caption={stats.unread > 0 ? "Waiting for a reply" : "You're all caught up"} icon={Inbox} iconBg="#FCE9E6" iconFg="#D8664C" />
            <Card className="p-5">
              <div className="flex items-start justify-between">
                <span className="sans text-[13px] font-medium" style={{ color: GRAY }}>Status</span>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: GREEN_BG }}><Check size={15} color={GREEN_TX} /></div>
              </div>
              <div className="serif font-bold text-[19px] mt-2" style={{ color: INK }}>{user.acceptingStudents ? "Accepting Students" : "Not Accepting"}</div>
              <div className="sans text-[12px] mt-0.5" style={{ color: "#9AA0AE" }}>You can change this in Profile settings</div>
            </Card>
            <Card className="p-5">
              <div className="flex items-start justify-between">
                <span className="sans text-[13px] font-medium" style={{ color: GRAY }}>Profile Visibility</span>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: NAVY }}><ShieldCheck size={15} color="white" /></div>
              </div>
              <div className="serif font-bold text-[19px] mt-2" style={{ color: INK }}>Active</div>
              <div className="sans text-[12px] mt-0.5" style={{ color: "#9AA0AE" }}>Students can see your details</div>
            </Card>
            <Card className="p-5">
              <div className="flex items-start justify-between">
                <span className="sans text-[13px] font-medium" style={{ color: GRAY }}>Average Rating</span>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "#FBF1DA" }}><Star size={15} color="#C99A2E" fill="#C99A2E" /></div>
              </div>
              <div className="serif font-bold text-[19px] mt-2" style={{ color: INK }}>{myRating?.count ? myRating.avg.toFixed(1) : "—"}</div>
              <div className="sans text-[12px] mt-0.5" style={{ color: "#9AA0AE" }}>{myRating?.count ? `From ${myRating.count} student review${myRating.count > 1 ? "s" : ""}` : "No reviews yet"}</div>
            </Card>
          </>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
        <ActionCard title="Inbox & Messages" desc={stats.unread > 0 ? `You have ${stats.unread} unread message${stats.unread > 1 ? "s" : ""}.` : "You're all caught up! No unread messages."} icon={Inbox} cta="Go to inbox" onClick={() => setTab("messages")} />
        {isStudent ? (
          <ActionCard title="Find a Supervisor" desc="Browse faculty profiles and filter by your research interests." icon={Users} cta="Browse supervisors" onClick={() => setTab("directory")} />
        ) : (
          <ActionCard title="Profile Management" desc="Keep your research areas and publications up to date to attract the right candidates." icon={Pencil} cta="Edit profile" onClick={() => setTab("profile")} />
        )}
      </div>

      {!isStudent && myReviews && myReviews.length > 0 && (
        <Card className="p-6 mt-4">
          <div className="serif font-bold text-[16px] mb-3" style={{ color: INK }}>Recent Reviews</div>
          <div className="space-y-3">
            {myReviews.slice(0, 3).map((r, i) => (
              <div key={i} className="flex items-start gap-3 pb-3 border-b last:border-0 last:pb-0" style={{ borderColor: BORDER }}>
                <Avatar name={r.studentName} size={30} gradient />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="sans text-[13px] font-semibold" style={{ color: INK }}>{r.studentName}</span>
                    <StarRow value={r.rating} size={12} />
                  </div>
                  {r.text && <p className="sans text-[13px] mt-1 truncate" style={{ color: "#6B7280" }}>{r.text}</p>}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

/* ============================================================
   Directory
============================================================ */
/* ============================================================
   Star ratings
============================================================ */
function StarRow({ value = 0, size = 14, color = GOLD }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={size} fill={n <= Math.round(value) ? color : "none"} color={n <= Math.round(value) ? color : "#D8DAE3"} strokeWidth={1.75} />
      ))}
    </div>
  );
}

function StarPicker({ value = 0, onChange, size = 24 }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button type="button" key={n} onMouseEnter={() => setHover(n)} onMouseLeave={() => setHover(0)} onClick={() => onChange(n)}>
          <Star size={size} fill={n <= (hover || value) ? GOLD : "none"} color={n <= (hover || value) ? GOLD : "#D8DAE3"} strokeWidth={1.75} />
        </button>
      ))}
    </div>
  );
}

function RatingSummary({ stat, size = 13 }) {
  if (!stat || !stat.count) return <span className="sans text-[12px]" style={{ color: "#B0B4C0" }}>No reviews yet</span>;
  return (
    <div className="flex items-center gap-1.5">
      <StarRow value={stat.avg} size={size} />
      <span className="sans text-[12.5px] font-semibold" style={{ color: INK }}>{stat.avg.toFixed(1)}</span>
      <span className="sans text-[12px]" style={{ color: "#9AA0AE" }}>({stat.count})</span>
    </div>
  );
}

function SupervisorCard({ sup, saved, onToggleSave, onOpen, allowSave, ratingStat }) {
  const areas = (sup.researchAreas || "").split(",").map((a) => a.trim()).filter(Boolean);
  return (
    <Card className="p-6 flex flex-col hover:shadow-md transition-shadow">
      <div className="flex justify-end mb-2">
        {sup.acceptingStudents ? <Badge tone="green" icon={Check}>Accepting</Badge> : <Badge tone="mute">Not Accepting</Badge>}
      </div>
      <div className="flex flex-col items-center text-center">
        <Avatar name={sup.name} size={64} />
        <div className="serif font-bold text-[17px] mt-3" style={{ color: INK }}>{sup.name}</div>
        <div className="sans text-[13px] mt-0.5" style={{ color: "#4B5163" }}>{sup.designation}</div>
        <div className="sans text-[12.5px] flex items-center gap-1 mt-0.5" style={{ color: "#9AA0AE" }}><MapPin size={11} /> {sup.department}</div>
        <div className="mt-1.5"><RatingSummary stat={ratingStat} /></div>
      </div>
      <p className="sans text-[13px] mt-4 leading-relaxed line-clamp-3" style={{ color: "#4B5163" }}>{sup.bio}</p>
      <div className="flex flex-wrap gap-1.5 mt-4">
        {areas.slice(0, 2).map((a) => <Badge key={a} tone="peach">{a}</Badge>)}
      </div>
      <div className="mt-4 pt-4 border-t flex items-center gap-2" style={{ borderColor: BORDER }}>
        <button onClick={() => onOpen(sup)} className="flex-1 sans text-[13px] font-semibold rounded-lg py-2 border flex items-center justify-center gap-1.5" style={{ borderColor: BORDER, color: INK }}>
          View Profile <ChevronRight size={13} />
        </button>
        {allowSave && (
          <button onClick={() => onToggleSave(sup.id)} title={saved ? "Remove bookmark" : "Save profile"}
            className="w-9 h-9 shrink-0 rounded-lg border flex items-center justify-center" style={{ borderColor: BORDER }}>
            <Bookmark size={15} fill={saved ? GOLD : "none"} color={saved ? GOLD : GRAY} />
          </button>
        )}
      </div>
    </Card>
  );
}

function Directory({ supervisors, savedIds, onToggleSave, onOpen, allowSave, title, subtitle, reviewStats }) {
  const [q, setQ] = useState("");
  const [dept, setDept] = useState("");
  const [area, setArea] = useState("");
  const [accepting, setAccepting] = useState(false);

  const filtered = supervisors.filter((s) => {
    if (q.trim() && !(s.name + s.bio + s.researchAreas + s.department).toLowerCase().includes(q.toLowerCase())) return false;
    if (dept && s.department !== dept) return false;
    if (area && !(s.researchAreas || "").toLowerCase().includes(area.toLowerCase())) return false;
    if (accepting && !s.acceptingStudents) return false;
    return true;
  });

  return (
    <div className="px-8 py-8 max-w-[1080px] mx-auto">
      <h1 className="serif font-bold text-[26px]" style={{ color: INK }}>{title}</h1>
      <p className="sans text-[14px] mt-1" style={{ color: GRAY }}>{subtitle}</p>

      <Card className="p-4 mt-6 flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[220px]"><TextInput value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, bio, or keywords…" icon={Search} /></div>
        <div className="w-48"><Select value={dept} onChange={setDept} options={DEPARTMENTS} placeholder="All Departments" /></div>
        <div className="w-52"><Select value={area} onChange={setArea} options={RESEARCH_AREAS} placeholder="All Research Areas" /></div>
        <div className="flex items-center gap-2 pl-1">
          <Toggle checked={accepting} onChange={setAccepting} />
          <span className="sans text-[13.5px] font-medium" style={{ color: INK }}>Accepting Students</span>
        </div>
        {(q || dept || area || accepting) && (
          <button onClick={() => { setQ(""); setDept(""); setArea(""); setAccepting(false); }} className="sans text-[13px] font-medium" style={{ color: GRAY }}>Clear</button>
        )}
      </Card>

      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <GraduationCap size={34} color="#C6CAD6" className="mx-auto" />
          <div className="serif font-bold text-[18px] mt-3" style={{ color: INK }}>No supervisors found</div>
          <p className="sans text-[13.5px] mt-1" style={{ color: GRAY }}>We couldn't find any faculty matching your current search. Try adjusting your filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-6">
          {filtered.map((s) => (
            <SupervisorCard key={s.id} sup={s} saved={savedIds.includes(s.id)} onToggleSave={onToggleSave} onOpen={onOpen} allowSave={allowSave} ratingStat={reviewStats?.[s.id]} />
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================================================
   Supervisor detail page
============================================================ */
function SupervisorDetail({ sup, saved, onToggleSave, onMessage, onBack, allowSave, me, canReview, onReviewsChanged }) {
  const areas = (sup.researchAreas || "").split(",").map((a) => a.trim()).filter(Boolean);
  const pubs = (sup.publications || "").split("\n").map((p) => p.trim()).filter(Boolean);
  return (
    <div className="px-8 py-8 max-w-[900px] mx-auto">
      <button onClick={onBack} className="sans text-[13px] font-medium flex items-center gap-1 mb-4" style={{ color: GRAY }}>
        <ChevronRight size={13} className="rotate-180" /> Back
      </button>
      <Card className="p-7 flex items-start justify-between flex-wrap gap-4">
        <div className="flex items-center gap-5">
          <Avatar name={sup.name} size={76} gradient />
          <div>
            <div className="serif font-bold text-[24px]" style={{ color: INK }}>{sup.name}</div>
            <div className="sans text-[14px] flex items-center gap-1.5 mt-1" style={{ color: "#4B5163" }}><Briefcase size={13} /> {sup.designation}</div>
            <div className="mt-1.5"><ReviewSummaryInline supId={sup.id} /></div>
            {sup.acceptingStudents && <div className="mt-2"><Badge tone="green" icon={Check}>Actively accepting students for research projects</Badge></div>}
          </div>
        </div>
        {allowSave && (
          <div className="flex flex-col gap-2 shrink-0">
            <button onClick={() => onMessage(sup)} className="sans text-[13.5px] font-semibold text-white px-4 py-2.5 rounded-lg flex items-center gap-2 justify-center" style={{ background: NAVY }}>
              <MessageSquare size={14} /> Message Supervisor
            </button>
            <button onClick={() => onToggleSave(sup.id)} className="sans text-[13.5px] font-semibold px-4 py-2.5 rounded-lg border flex items-center gap-2 justify-center" style={{ borderColor: BORDER, color: INK }}>
              <Bookmark size={14} fill={saved ? GOLD : "none"} color={saved ? GOLD : INK} /> {saved ? "Saved" : "Save Profile"}
            </button>
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_280px] gap-5 mt-5">
        <div className="space-y-5">
          <Card className="p-6">
            <div className="serif font-bold text-[17px] pb-3 border-b" style={{ color: INK, borderColor: BORDER }}>About</div>
            <p className="sans text-[14px] mt-3 leading-relaxed" style={{ color: "#4B5163" }}>{sup.bio || "No bio provided."}</p>
          </Card>
          <Card className="p-6">
            <div className="serif font-bold text-[17px] pb-3 border-b" style={{ color: INK, borderColor: BORDER }}>Research Focus</div>
            <div className="flex flex-wrap gap-2 mt-3">
              {areas.length ? areas.map((a) => <Badge key={a} tone="peach">{a}</Badge>) : <span className="sans text-[13px]" style={{ color: "#9AA0AE" }}>No specific research areas listed.</span>}
            </div>
          </Card>
          {pubs.length > 0 && (
            <Card className="p-6">
              <div className="serif font-bold text-[17px] pb-3 border-b" style={{ color: INK, borderColor: BORDER }}>Selected Publications</div>
              <ul className="mt-3 space-y-2">
                {pubs.map((p, i) => <li key={i} className="sans text-[13.5px]" style={{ color: "#4B5163" }}>{p}</li>)}
              </ul>
            </Card>
          )}
          <ReviewsSection sup={sup} me={me} canReview={canReview} onChanged={onReviewsChanged} />
        </div>
        <Card className="p-6 h-fit">
          <div className="serif font-bold text-[16px]" style={{ color: INK }}>Contact & Details</div>
          {!sup.phone && !sup.email && !sup.roomNo && !sup.website ? (
            <p className="sans text-[13px] mt-3 italic" style={{ color: "#9AA0AE" }}>No contact details provided.</p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {sup.email && <div className="flex items-center gap-2 sans text-[13px]" style={{ color: "#4B5163" }}><Mail size={13} color={GOLD} /> {sup.email}</div>}
              {sup.phone && <div className="flex items-center gap-2 sans text-[13px]" style={{ color: "#4B5163" }}><Phone size={13} color={GOLD} /> {sup.phone}</div>}
              {sup.roomNo && <div className="flex items-center gap-2 sans text-[13px]" style={{ color: "#4B5163" }}><MapPin size={13} color={GOLD} /> {sup.roomNo}</div>}
              {sup.website && <a href={sup.website} target="_blank" rel="noreferrer" className="flex items-center gap-2 sans text-[13px] underline" style={{ color: NAVY }}><Globe size={13} /> Website / Lab page</a>}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

/* ============================================================
   Reviews
============================================================ */
function ReviewSummaryInline({ supId }) {
  const [stat, setStat] = useState(null);
  useEffect(() => {
    let alive = true;
    safeGet(`reviews:${supId}`, true).then((arr) => {
      if (!alive) return;
      const list = arr || [];
      setStat(list.length ? { avg: list.reduce((s, r) => s + r.rating, 0) / list.length, count: list.length } : { avg: 0, count: 0 });
    });
    return () => { alive = false; };
  }, [supId]);
  if (!stat) return null;
  return <RatingSummary stat={stat} size={14} />;
}

function ReviewsSection({ sup, me, canReview, onChanged }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const arr = ((await safeGet(`reviews:${sup.id}`, true)) || []).slice().sort((a, b) => b.ts - a.ts);
    setReviews(arr);
    setLoading(false);
    const mine = me ? arr.find((r) => r.studentId === me.id) : null;
    if (mine) { setRating(mine.rating); setText(mine.text || ""); }
  }, [sup.id, me]);

  useEffect(() => { load(); }, [load]);

  const myReview = reviews.find((r) => r.studentId === me?.id);
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  const submit = async () => {
    if (!rating || !me) return;
    setSaving(true);
    const arr = (await safeGet(`reviews:${sup.id}`, true)) || [];
    const others = arr.filter((r) => r.studentId !== me.id);
    const next = [...others, { studentId: me.id, studentName: me.name, rating, text: text.trim(), ts: Date.now() }];
    await safeSet(`reviews:${sup.id}`, next, true);
    setReviews(next.slice().sort((a, b) => b.ts - a.ts));
    setSaving(false);
    setEditing(false);
    onChanged?.();
  };

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between pb-3 border-b flex-wrap gap-2" style={{ borderColor: BORDER }}>
        <div className="serif font-bold text-[17px]" style={{ color: INK }}>Student Reviews</div>
        {reviews.length > 0 && <RatingSummary stat={{ avg, count: reviews.length }} size={14} />}
      </div>

      {canReview && (
        <div className="mt-4 pb-4 border-b" style={{ borderColor: BORDER }}>
          {!editing && myReview ? (
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <StarRow value={myReview.rating} size={15} />
                  <span className="sans text-[12px]" style={{ color: GRAY }}>Your review</span>
                </div>
                <button onClick={() => setEditing(true)} className="sans text-[12.5px] font-semibold" style={{ color: NAVY }}>Edit</button>
              </div>
              {myReview.text && <p className="sans text-[13.5px] mt-2" style={{ color: "#4B5163" }}>{myReview.text}</p>}
            </div>
          ) : (
            <div>
              <Label>{myReview ? "Update your review" : "Leave a review"}</Label>
              <StarPicker value={rating} onChange={setRating} />
              <textarea rows={3} value={text} onChange={(e) => setText(e.target.value)}
                placeholder="Share your experience working with this supervisor…"
                className="w-full mt-2 sans text-[13.5px] border rounded-lg outline-none p-3 resize-none" style={{ borderColor: BORDER, color: INK }} />
              <div className="flex gap-2 mt-2">
                <button onClick={submit} disabled={!rating || saving}
                  className="sans text-[13px] font-semibold text-white px-4 py-2 rounded-lg disabled:opacity-50 flex items-center gap-1.5" style={{ background: NAVY }}>
                  {saving && <Loader2 size={13} className="animate-spin" />} {myReview ? "Update review" : "Submit review"}
                </button>
                {myReview && (
                  <button onClick={() => { setEditing(false); setRating(myReview.rating); setText(myReview.text || ""); }}
                    className="sans text-[13px] font-medium px-3 py-2" style={{ color: GRAY }}>Cancel</button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="mt-4 space-y-4">
        {loading ? (
          <div className="sans text-[13px]" style={{ color: "#9AA0AE" }}>Loading reviews…</div>
        ) : reviews.length === 0 ? (
          <p className="sans text-[13px]" style={{ color: "#9AA0AE" }}>No reviews yet{canReview ? " — be the first to leave one." : "."}</p>
        ) : (
          reviews.map((r, i) => (
            <div key={i} className="pb-4 border-b last:border-0 last:pb-0" style={{ borderColor: BORDER }}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Avatar name={r.studentName} size={26} gradient />
                  <span className="sans text-[13px] font-semibold" style={{ color: INK }}>{r.studentName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <StarRow value={r.rating} size={13} />
                  <span className="sans text-[11px]" style={{ color: "#B0B4C0" }}>{fmtDay(r.ts)}</span>
                </div>
              </div>
              {r.text && <p className="sans text-[13.5px] mt-2" style={{ color: "#4B5163" }}>{r.text}</p>}
            </div>
          ))
        )}
      </div>
    </Card>
  );
}

function SectionCard({ title, children }) {
  return (
    <Card className="p-6">
      <div className="serif font-bold text-[16px] mb-5" style={{ color: INK }}>{title}</div>
      {children}
    </Card>
  );
}

function MyProfile({ user, onSave, saving }) {
  const [f, setF] = useState(user);
  const set = (k) => (v) => setF((s) => ({ ...s, [k]: v }));
  const setE = (k) => (e) => set(k)(e.target.value);
  const isStudent = user.role === "student";

  return (
    <div className="px-8 py-8 max-w-[720px] mx-auto space-y-5">
      <h1 className="serif font-bold text-[24px]" style={{ color: INK }}>My Profile</h1>

      <SectionCard title="Basic Information">
        <div className="space-y-4">
          <div><Label>Full Name</Label><TextInput value={f.name} onChange={setE("name")} placeholder="e.g. Ayesha Rahman" /></div>
          <div><Label>University</Label><TextInput value={f.university || ""} onChange={setE("university")} placeholder="e.g. University of Dhaka" /></div>
          {!isStudent && (
            <>
              <div><Label>Department</Label><Select value={f.department} onChange={set("department")} options={DEPARTMENTS} placeholder="Select department" /></div>
              <div><Label>Academic Title</Label><Select value={f.designation} onChange={set("designation")} options={TITLES} placeholder="Select title" /></div>
            </>
          )}
          {isStudent && <div><Label>Field of Interest</Label><TextInput value={f.fieldOfInterest || ""} onChange={setE("fieldOfInterest")} placeholder="e.g. Machine Learning" /></div>}
          <div><Label>Biography</Label>
            <textarea rows={3} value={f.bio || ""} onChange={setE("bio")} placeholder="e.g. I'm a final-year CS student interested in applied ML and healthcare data."
              className="w-full sans text-[14px] border rounded-lg outline-none p-3 resize-none focus:shadow-[0_0_0_3px_rgba(20,36,106,0.12)]" style={{ borderColor: BORDER, color: INK }} />
          </div>
        </div>
      </SectionCard>

      {!isStudent ? (
        <SectionCard title="Academic Details">
          <div className="space-y-4">
            <div><Label>Research Areas</Label><TagPicker value={f.researchAreas} onChange={set("researchAreas")} options={RESEARCH_AREAS} /></div>
            <div>
              <Label>Selected Publications</Label>
              <p className="sans text-[12px] -mt-1 mb-2" style={{ color: "#9AA0AE" }}>List key papers to highlight your work, e.g. "Attention Is All You Need (2017) — NeurIPS"</p>
              <PublicationAdder value={f.publications} onChange={set("publications")} />
            </div>
          </div>
        </SectionCard>
      ) : (
        <SectionCard title="Academic Details">
          <div className="space-y-4">
            <div><Label>Research Interests</Label><TagPicker value={f.researchAreas} onChange={set("researchAreas")} options={RESEARCH_AREAS} tone="navy" /></div>
            <div><Label>Technical Skills</Label><TagPicker value={f.skills} onChange={set("skills")} options={["Python", "R", "C++", "Data Analysis", "MATLAB", "SQL", "PyTorch"]} tone="navy" /></div>
            <div><Label>Project Ideas / Interests</Label>
              <textarea rows={2} value={f.projectIdeas || ""} onChange={setE("projectIdeas")} placeholder="e.g. deep learning for medical imaging, federated learning"
                className="w-full sans text-[14px] border rounded-lg outline-none p-3 resize-none" style={{ borderColor: BORDER, color: INK }} />
            </div>
          </div>
        </SectionCard>
      )}

      <SectionCard title="Contact & Status">
        <div className="space-y-4">
          {!isStudent && (
            <div className="flex items-center justify-between pb-4 border-b" style={{ borderColor: BORDER }}>
              <div>
                <div className="sans text-[14px] font-medium" style={{ color: INK }}>Accepting Students</div>
                <div className="sans text-[12.5px]" style={{ color: "#9AA0AE" }}>Toggle this to show up when students filter for available supervisors.</div>
              </div>
              <Toggle checked={!!f.acceptingStudents} onChange={set("acceptingStudents")} />
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Phone</Label><TextInput value={f.phone || ""} onChange={setE("phone")} placeholder="e.g. 01712345678" /></div>
            <div><Label>Public Contact Email</Label><TextInput value={f.email || ""} onChange={setE("email")} placeholder="public@university.edu" /></div>
          </div>
          {!isStudent && <div><Label>Office Location</Label><TextInput value={f.roomNo || ""} onChange={setE("roomNo")} placeholder="e.g. Room 412, CSE Building" /></div>}
          <div><Label>Personal Website / Lab Page</Label><TextInput value={f.website || ""} onChange={setE("website")} placeholder="https://…" /></div>
        </div>
      </SectionCard>

      <div className="flex justify-end">
        <button onClick={() => onSave(f)} disabled={saving} className="sans text-[14px] font-semibold text-white px-5 py-2.5 rounded-lg flex items-center gap-2 disabled:opacity-50" style={{ background: NAVY }}>
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />} Save Changes
        </button>
      </div>
    </div>
  );
}

function PublicationAdder({ value, onChange }) {
  const [text, setText] = useState("");
  const items = (value || "").split("\n").map((p) => p.trim()).filter(Boolean);
  const add = () => { if (!text.trim()) return; onChange([...items, text.trim()].join("\n")); setText(""); };
  return (
    <div>
      <div className="space-y-1.5 mb-2">
        {items.map((p, i) => (
          <div key={i} className="flex items-center justify-between sans text-[13px] px-3 py-2 rounded-lg" style={{ background: MUTE_BG, color: "#4B5163" }}>
            {p} <button onClick={() => onChange(items.filter((_, x) => x !== i).join("\n"))}><X size={12} /></button>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())}
          placeholder="Title (Year) — Journal" className="flex-1 sans text-[13.5px] border rounded-lg px-3 py-2 outline-none" style={{ borderColor: BORDER }} />
        <button onClick={add} className="sans text-[13px] font-semibold text-white px-4 rounded-lg" style={{ background: PEACH_TX }}>Add</button>
      </div>
    </div>
  );
}

/* ============================================================
   Messages
============================================================ */
function fmtTime(ts) {
  if (!ts) return "";
  return new Date(ts).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}
function fmtDay(ts) {
  const d = new Date(ts);
  const today = new Date();
  const yest = new Date(); yest.setDate(today.getDate() - 1);
  const same = (a, b) => a.toDateString() === b.toDateString();
  if (same(d, today)) return "Today";
  if (same(d, yest)) return "Yesterday";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function Messages({ me, contacts, activeContact, onSelect, thread, draft, setDraft, onSend, onOpenProfile }) {
  const bottomRef = useRef(null);
  useEffect(() => { bottomRef.current?.scrollIntoView({ block: "end" }); }, [thread, activeContact]);

  // group consecutive same-sender messages and insert date separators
  const rows = [];
  let lastDay = null;
  thread.forEach((m, i) => {
    const day = fmtDay(m.ts || Date.now());
    if (day !== lastDay) { rows.push({ type: "day", day, key: `day-${i}` }); lastDay = day; }
    const prev = thread[i - 1];
    const next = thread[i + 1];
    const groupStart = !prev || prev.from !== m.from;
    const groupEnd = !next || next.from !== m.from;
    rows.push({ type: "msg", m, i, groupStart, groupEnd });
  });

  return (
    <div className="px-8 py-8 max-w-[1080px] mx-auto">
      <Card className="overflow-hidden" style={{ height: 600 }}>
        <div className="grid grid-cols-[300px_1fr] h-full">
          {/* conversation list */}
          <div className="border-r overflow-y-auto" style={{ borderColor: BORDER }}>
            <div className="serif font-bold text-[18px] px-5 py-4 border-b" style={{ color: INK, borderColor: BORDER }}>Messages</div>
            {contacts.length === 0 && <div className="px-5 py-4 sans text-[13px]" style={{ color: "#9AA0AE" }}>No conversations yet.</div>}
            {contacts.map((c) => (
              <button key={c.id} onClick={() => onSelect(c)} className="w-full flex items-center gap-3 text-left px-5 py-3 border-b hover:bg-[#FAFAFB]"
                style={{ borderColor: BORDER, background: activeContact?.id === c.id ? "#F5F6FB" : "transparent" }}>
                <Avatar name={c.name} size={40} gradient />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="sans text-[13.5px] truncate" style={{ color: INK, fontWeight: c.unreadCount > 0 ? 700 : 600 }}>{c.name}</span>
                    <span className="sans text-[11px]" style={{ color: "#B0B4C0" }}>{c.lastAt ? fmtDay(c.lastAt) : ""}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="sans text-[12px] truncate" style={{ color: c.unreadCount > 0 ? INK : "#9AA0AE", fontWeight: c.unreadCount > 0 ? 600 : 400 }}>{c.lastMsg || "Say hello 👋"}</span>
                    {c.unreadCount > 0 && (
                      <span className="min-w-[17px] h-[17px] px-1 rounded-full flex items-center justify-center sans text-[10px] font-bold text-white shrink-0" style={{ background: RED_TX }}>
                        {c.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* thread */}
          <div className="flex flex-col min-h-0">
            {activeContact ? (
              <>
                <div className="px-5 py-3.5 border-b flex items-center gap-3 bg-white z-10" style={{ borderColor: BORDER }}>
                  <button onClick={() => onOpenProfile?.(activeContact)} className="flex items-center gap-3 text-left hover:opacity-80 transition-opacity">
                    <Avatar name={activeContact.name} size={36} gradient />
                    <div>
                      <div className="sans text-[14px] font-semibold" style={{ color: INK }}>{activeContact.name}</div>
                      <div className="sans text-[11.5px] capitalize flex items-center gap-1" style={{ color: "#8FCB9F" }}>
                        <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#4CC26E" }} /> {activeContact.role}
                      </div>
                    </div>
                  </button>
                </div>

                <div
                  className="flex-1 overflow-y-auto px-5 py-4"
                  style={{
                    background: "#ECE5DD",
                    backgroundImage: "radial-gradient(rgba(20,36,106,0.035) 1px, transparent 1px)",
                    backgroundSize: "16px 16px",
                  }}
                >
                  {rows.length === 0 && (
                    <div className="h-full flex items-center justify-center">
                      <span className="sans text-[13px] px-4 py-2 rounded-full bg-white" style={{ color: "#9AA0AE" }}>Say hello — start the conversation 👋</span>
                    </div>
                  )}
                  {rows.map((row) => {
                    if (row.type === "day") {
                      return (
                        <div key={row.key} className="flex justify-center my-3">
                          <span className="sans text-[11.5px] font-medium px-3 py-1 rounded-full bg-white" style={{ color: "#8A8F9E" }}>{row.day}</span>
                        </div>
                      );
                    }
                    const { m, i, groupStart, groupEnd } = row;
                    const mine = m.from === me.id;
                    return (
                      <div key={i} className={`flex items-end gap-2 ${mine ? "justify-end" : "justify-start"}`} style={{ marginTop: groupStart ? 10 : 2 }}>
                        {!mine && (
                          <div style={{ width: 26 }}>
                            {groupEnd && <Avatar name={activeContact.name} size={26} gradient />}
                          </div>
                        )}
                        <div
                          className="max-w-[68%] px-3.5 py-2 sans text-[13.5px] shadow-sm relative"
                          style={{
                            background: mine ? "#DCF3D5" : "white",
                            color: INK,
                            borderRadius: 16,
                            borderBottomRightRadius: mine && groupEnd ? 4 : 16,
                            borderBottomLeftRadius: !mine && groupEnd ? 4 : 16,
                          }}
                        >
                          <span>{m.text}</span>
                          <span className="inline-flex items-center gap-0.5 float-right ml-2 mt-1 translate-y-1 select-none" style={{ color: "#9AA0AE" }}>
                            <span className="sans text-[10px]">{fmtTime(m.ts)}</span>
                            {mine && <CheckCheck size={13} color="#53BDEB" />}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={bottomRef} />
                </div>

                <div className="px-4 py-3 border-t bg-white flex items-center gap-2" style={{ borderColor: BORDER }}>
                  <button className="shrink-0"><Smile size={20} color="#9AA0AE" /></button>
                  <button className="shrink-0"><Paperclip size={19} color="#9AA0AE" /></button>
                  <div className="flex-1 rounded-full px-4 py-2" style={{ background: MUTE_BG }}>
                    <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && draft.trim() && onSend()}
                      placeholder="Type a message" className="w-full bg-transparent sans text-[13.5px] outline-none" />
                  </div>
                  <button onClick={onSend} disabled={!draft.trim()} className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-white disabled:opacity-40 transition-transform active:scale-95" style={{ background: NAVY }}>
                    <Send size={15} />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center">
                <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4" style={{ background: MUTE_BG }}><MessageSquare size={26} color="#B0B4C0" /></div>
                <div className="serif font-bold text-[18px]" style={{ color: INK }}>Your Inbox</div>
                <p className="sans text-[13px] mt-1 text-center max-w-[280px]" style={{ color: "#9AA0AE" }}>Select a conversation from the sidebar to view messages or continue the discussion.</p>
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}

/* ============================================================
   Bookmarks
============================================================ */
function Bookmarks({ items, onRemove, onOpen, reviewStats }) {
  return (
    <div className="px-8 py-8 max-w-[720px] mx-auto">
      <h1 className="serif font-bold text-[24px]" style={{ color: INK }}>Saved Supervisors</h1>
      <p className="sans text-[14px] mt-1" style={{ color: GRAY }}>Your personal shortlist of potential faculty advisors.</p>
      <div className="space-y-3 mt-6">
        {items.length === 0 && <p className="sans text-[13.5px]" style={{ color: "#9AA0AE" }}>Nothing saved yet — browse the directory to bookmark a supervisor.</p>}
        {items.map((s) => (
          <Card key={s.id} className="p-4 flex items-center gap-4">
            <Avatar name={s.name} size={46} gradient />
            <div className="flex-1 min-w-0">
              <div className="sans text-[14.5px] font-semibold" style={{ color: INK }}>{s.name}</div>
              <div className="sans text-[12.5px]" style={{ color: "#9AA0AE" }}>{s.designation}</div>
              <div className="mt-1"><RatingSummary stat={reviewStats?.[s.id]} size={12} /></div>
              {s.acceptingStudents && <div className="mt-1"><Badge tone="green" icon={Check}>Accepting Students</Badge></div>}
              <button onClick={() => onOpen(s)} className="sans text-[12.5px] font-semibold mt-1.5" style={{ color: NAVY }}>View profile →</button>
            </div>
            <button onClick={() => onRemove(s.id)}><Trash2 size={16} color="#C6CAD6" /></button>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ============================================================
   Profile modal — opened by clicking a name in a chat
============================================================ */
function ProfileModal({ userId, onClose, viewer, onRecommend }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    let alive = true;
    setLoading(true);
    safeGet(`user:${userId}`, true).then((u) => { if (alive) { setProfile(u); setLoading(false); } });
    return () => { alive = false; };
  }, [userId]);

  if (!userId) return null;
  const areas = (profile?.researchAreas || "").split(",").map((a) => a.trim()).filter(Boolean);
  const skills = (profile?.skills || "").split(",").map((a) => a.trim()).filter(Boolean);
  const isSupervisor = profile?.role === "supervisor";
  const canRecommend = profile && viewer && viewer.role === "supervisor" && profile.role === "student" && viewer.id !== profile.id;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center px-6" style={{ background: "rgba(20,36,106,0.35)" }} onClick={onClose}>
      <div className="w-full max-w-[460px] bg-white rounded-2xl border max-h-[85vh] overflow-y-auto" style={{ borderColor: BORDER }} onClick={(e) => e.stopPropagation()}>
        {loading || !profile ? (
          <div className="p-10 flex items-center justify-center"><Loader2 size={20} className="animate-spin" color="#9AA0AE" /></div>
        ) : (
          <div className="p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <Avatar name={profile.name} size={58} gradient />
                <div>
                  <div className="serif font-bold text-[19px]" style={{ color: INK }}>{profile.name}</div>
                  <div className="sans text-[13px] capitalize" style={{ color: "#6B7280" }}>
                    {isSupervisor ? profile.designation : "Student"}{isSupervisor && profile.department ? ` · ${profile.department}` : ""}
                  </div>
                  {isSupervisor && <div className="mt-1"><ReviewSummaryInline supId={profile.id} /></div>}
                </div>
              </div>
              <button onClick={onClose}><X size={18} color="#9AA0AE" /></button>
            </div>

            {isSupervisor && profile.acceptingStudents && (
              <div className="mt-3"><Badge tone="green" icon={Check}>Actively accepting students</Badge></div>
            )}

            {profile.bio && (
              <div className="mt-4 pt-4 border-t" style={{ borderColor: BORDER }}>
                <div className="sans text-[12px] font-semibold uppercase tracking-wide" style={{ color: "#9AA0AE" }}>About</div>
                <p className="sans text-[13.5px] mt-1.5 leading-relaxed" style={{ color: "#4B5163" }}>{profile.bio}</p>
              </div>
            )}

            {!isSupervisor && profile.university && (
              <div className="mt-3 flex items-center gap-2 sans text-[13px]" style={{ color: "#4B5163" }}>
                <GraduationCap size={14} color={GOLD} /> {profile.university}
              </div>
            )}

            {areas.length > 0 && (
              <div className="mt-4">
                <div className="sans text-[12px] font-semibold uppercase tracking-wide" style={{ color: "#9AA0AE" }}>{isSupervisor ? "Research Focus" : "Research Interests"}</div>
                <div className="flex flex-wrap gap-1.5 mt-2">{areas.map((a) => <Badge key={a} tone="peach">{a}</Badge>)}</div>
              </div>
            )}

            {!isSupervisor && skills.length > 0 && (
              <div className="mt-4">
                <div className="sans text-[12px] font-semibold uppercase tracking-wide" style={{ color: "#9AA0AE" }}>Technical Skills</div>
                <div className="flex flex-wrap gap-1.5 mt-2">{skills.map((a) => <Badge key={a} tone="mute">{a}</Badge>)}</div>
              </div>
            )}

            {!isSupervisor && profile.projectIdeas && (
              <div className="mt-4">
                <div className="sans text-[12px] font-semibold uppercase tracking-wide" style={{ color: "#9AA0AE" }}>Project Ideas / Interests</div>
                <p className="sans text-[13.5px] mt-1.5" style={{ color: "#4B5163" }}>{profile.projectIdeas}</p>
              </div>
            )}

            {(profile.email || profile.phone || profile.roomNo || profile.website) && (
              <div className="mt-4 pt-4 border-t space-y-2" style={{ borderColor: BORDER }}>
                <div className="sans text-[12px] font-semibold uppercase tracking-wide mb-1.5" style={{ color: "#9AA0AE" }}>Contact</div>
                {profile.email && <div className="flex items-center gap-2 sans text-[13px]" style={{ color: "#4B5163" }}><Mail size={13} color={GOLD} /> {profile.email}</div>}
                {profile.phone && <div className="flex items-center gap-2 sans text-[13px]" style={{ color: "#4B5163" }}><Phone size={13} color={GOLD} /> {profile.phone}</div>}
                {isSupervisor && profile.roomNo && <div className="flex items-center gap-2 sans text-[13px]" style={{ color: "#4B5163" }}><MapPin size={13} color={GOLD} /> {profile.roomNo}</div>}
                {profile.website && <a href={profile.website} target="_blank" rel="noreferrer" className="flex items-center gap-2 sans text-[13px] underline" style={{ color: NAVY }}><Globe size={13} /> Website / Lab page</a>}
              </div>
            )}

            {canRecommend && (
              <button onClick={() => onRecommend(profile)}
                className="w-full mt-5 sans text-[13.5px] font-semibold rounded-lg py-2.5 border flex items-center justify-center gap-2" style={{ borderColor: BORDER, color: NAVY }}>
                <UserPlus size={14} /> Recommend to another supervisor
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   Recommend a student to another supervisor
============================================================ */
function RecommendModal({ student, me, supervisors, onClose, onSent }) {
  const [targetId, setTargetId] = useState("");
  const [search, setSearch] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const options = supervisors.filter((s) => s.id !== me.id &&
    (s.name.toLowerCase().includes(search.toLowerCase()) || (s.department || "").toLowerCase().includes(search.toLowerCase())));
  const target = supervisors.find((s) => s.id === targetId);

  const submit = async () => {
    if (!targetId) return;
    setSaving(true);
    const key = `recommendations:${targetId}`;
    const arr = (await safeGet(key, true)) || [];
    const next = [...arr, {
      studentId: student.id, studentName: student.name,
      fromId: me.id, fromName: me.name,
      toId: targetId, toName: target?.name,
      note: note.trim(), ts: Date.now(),
    }];
    await safeSet(key, next, true);
    setSaving(false);
    setDone(true);
    onSent?.();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-6" style={{ background: "rgba(20,36,106,0.4)" }} onClick={onClose}>
      <div className="w-full max-w-[420px] bg-white rounded-2xl border p-6" style={{ borderColor: BORDER }} onClick={(e) => e.stopPropagation()}>
        {done ? (
          <div className="text-center py-4">
            <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3" style={{ background: GREEN_BG }}><Check size={22} color={GREEN_TX} /></div>
            <div className="serif font-bold text-[18px]" style={{ color: INK }}>Recommendation sent</div>
            <p className="sans text-[13.5px] mt-1" style={{ color: GRAY }}>{target?.name} will see {student.name} in their Recommendations tab.</p>
            <button onClick={onClose} className="mt-5 sans text-[13.5px] font-semibold text-white rounded-lg py-2.5 px-5" style={{ background: NAVY }}>Done</button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <div className="serif font-bold text-[18px]" style={{ color: INK }}>Recommend {student.name}</div>
              <button onClick={onClose}><X size={18} color="#9AA0AE" /></button>
            </div>
            <p className="sans text-[13px] mt-1" style={{ color: GRAY }}>Send this student's profile to a colleague who might be a good fit.</p>

            <div className="mt-4">
              <Label>Recommend to</Label>
              {!targetId ? (
                <>
                  <TextInput value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search supervisors by name or department…" icon={Search} />
                  <div className="mt-2 max-h-44 overflow-y-auto border rounded-lg" style={{ borderColor: BORDER }}>
                    {options.length === 0 && <div className="px-3 py-3 sans text-[13px]" style={{ color: "#9AA0AE" }}>No supervisors found.</div>}
                    {options.map((s) => (
                      <button key={s.id} type="button" onClick={() => setTargetId(s.id)} className="w-full text-left px-3 py-2 flex items-center gap-2.5 hover:bg-[#FAFAFB]">
                        <Avatar name={s.name} size={28} />
                        <div className="min-w-0">
                          <div className="sans text-[13px] font-medium truncate" style={{ color: INK }}>{s.name}</div>
                          <div className="sans text-[11.5px] truncate" style={{ color: "#9AA0AE" }}>{s.department}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-between border rounded-lg px-3 py-2 mt-1" style={{ borderColor: BORDER }}>
                  <div className="flex items-center gap-2.5">
                    <Avatar name={target?.name} size={28} />
                    <div>
                      <div className="sans text-[13px] font-medium" style={{ color: INK }}>{target?.name}</div>
                      <div className="sans text-[11.5px]" style={{ color: "#9AA0AE" }}>{target?.department}</div>
                    </div>
                  </div>
                  <button onClick={() => setTargetId("")} className="sans text-[12px] font-medium" style={{ color: NAVY }}>Change</button>
                </div>
              )}
            </div>

            <div className="mt-4">
              <Label>Note (optional)</Label>
              <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Strong background in ML, would be a great fit for your lab."
                className="w-full mt-1 sans text-[13.5px] border rounded-lg outline-none p-3 resize-none" style={{ borderColor: BORDER, color: INK }} />
            </div>

            <button onClick={submit} disabled={!targetId || saving}
              className="w-full mt-4 sans text-[14px] font-semibold text-white rounded-lg py-2.5 disabled:opacity-50 flex items-center justify-center gap-2" style={{ background: NAVY }}>
              {saving && <Loader2 size={14} className="animate-spin" />} Send Recommendation
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   Recommendations page (received / sent)
============================================================ */
function Recommendations({ received, sent, onViewProfile, onMessage }) {
  const [tab, setTab] = useState("received");
  const list = tab === "received" ? received : sent;
  return (
    <div className="px-8 py-8 max-w-[720px] mx-auto">
      <h1 className="serif font-bold text-[24px]" style={{ color: INK }}>Recommendations</h1>
      <p className="sans text-[14px] mt-1" style={{ color: GRAY }}>Students recommended between supervisors.</p>

      <div className="flex gap-1 mt-5 border-b" style={{ borderColor: BORDER }}>
        {[["received", "Received"], ["sent", "Sent"]].map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className="sans text-[13.5px] px-4 py-2 -mb-px border-b-2 transition-colors"
            style={{ borderColor: tab === k ? NAVY : "transparent", color: tab === k ? INK : GRAY, fontWeight: tab === k ? 600 : 500 }}>
            {l} {k === "received" && received.length > 0 && `(${received.length})`}
          </button>
        ))}
      </div>

      <div className="space-y-3 mt-5">
        {list.length === 0 && (
          <p className="sans text-[13.5px]" style={{ color: "#9AA0AE" }}>
            {tab === "received" ? "No recommendations yet — colleagues can recommend students to you from a chat." : "You haven't recommended any students yet."}
          </p>
        )}
        {list.map((r, i) => (
          <Card key={i} className="p-4 flex items-start gap-4">
            <Avatar name={r.studentName} size={44} gradient />
            <div className="flex-1 min-w-0">
              <div className="sans text-[14px] font-semibold" style={{ color: INK }}>{r.studentName}</div>
              <div className="sans text-[12.5px]" style={{ color: "#9AA0AE" }}>
                {tab === "received" ? `Recommended by ${r.fromName}` : `Recommended to ${r.toName}`} · {fmtDay(r.ts)}
              </div>
              {r.note && <p className="sans text-[13px] mt-1.5" style={{ color: "#4B5163" }}>{r.note}</p>}
              <div className="flex gap-4 mt-2">
                <button onClick={() => onViewProfile(r.studentId)} className="sans text-[12.5px] font-semibold" style={{ color: NAVY }}>View Profile</button>
                {tab === "received" && (
                  <button onClick={() => onMessage(r)} className="sans text-[12.5px] font-semibold flex items-center gap-1" style={{ color: NAVY }}>
                    <MessageSquare size={12} /> Message Student
                  </button>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ============================================================
   App shell / router
============================================================ */
export default function App() {
  const [stage, setStage] = useState("landing");
  const [authMode, setAuthMode] = useState("login");
  const [authStep, setAuthStep] = useState("start");
  const [busy, setBusy] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [signupError, setSignupError] = useState("");
  const [pendingUser, setPendingUser] = useState(null);
  const [user, setUser] = useState(null);

  const [tab, setTab] = useState("dashboard");
  const [supervisors, setSupervisors] = useState([]);
  const [savedIds, setSavedIds] = useState([]);
  const [openSup, setOpenSup] = useState(null);
  const [viewProfileId, setViewProfileId] = useState(null);
  const [reviewStats, setReviewStats] = useState({});
  const [myReviews, setMyReviews] = useState([]);
  const [recsReceived, setRecsReceived] = useState([]);
  const [recsSent, setRecsSent] = useState([]);
  const [recReadTs, setRecReadTs] = useState(0);
  const [recommendTarget, setRecommendTarget] = useState(null);

  const [conversations, setConversations] = useState([]);
  const [reads, setReads] = useState({});
  const [activeContact, setActiveContact] = useState(null);
  const [thread, setThread] = useState([]);
  const [draft, setDraft] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const startAuth = (mode) => {
    setAuthMode(mode); setAuthStep("start"); setNotFound(false); setSignupError("");
    setEmail(""); setName(""); setPassword("");
    setStage("auth");
  };

  // --- Google (simulated — real build wires this to NextAuth/OAuth) ---
  const openGooglePicker = () => setAuthStep("google");

  const handleGoogleConfirm = async (gName, gEmail) => {
    setBusy(true);
    const id = sanitizeId(gEmail);
    const existing = await safeGet(`user:${id}`, true);
    setBusy(false);
    if (existing) { setUser(existing); setStage("app"); setTab("dashboard"); }
    else { setPendingUser({ id, name: gName, email: gEmail, authProvider: "google" }); setStage("role"); }
  };

  // --- Email + password login ---
  const handleLoginContinue = async () => {
    setBusy(true);
    const id = sanitizeId(email);
    const existing = await safeGet(`user:${id}`, true);
    setBusy(false);
    if (existing) { setPendingUser(existing); setNotFound(false); setAuthStep("password"); }
    else { setNotFound(true); }
  };

  // returns true on success; PasswordStep shows an inline error on false
  const handlePasswordContinue = (pw) => {
    if (pendingUser?.password && pw !== pendingUser.password) return false;
    setUser(pendingUser);
    setStage("app");
    setTab("dashboard");
    return true;
  };

  // --- Email + password signup ---
  const handleSignupContinue = async () => {
    setBusy(true);
    const id = sanitizeId(email);
    const existing = await safeGet(`user:${id}`, true);
    setBusy(false);
    if (existing) { setSignupError("An account with that email already exists — try logging in instead."); return; }
    setSignupError("");
    setAuthStep("otp");
  };

  const handleOtpVerified = () => {
    const id = sanitizeId(email);
    setPendingUser({ id, name, email, password });
    setStage("role");
  };

  const handlePickRole = (role) => setPendingUser((u) => ({ ...u, role, acceptingStudents: role === "supervisor" ? true : undefined }));
  useEffect(() => {
    if (pendingUser?.role && stage === "role") setStage("setup");
  }, [pendingUser, stage]);

  const handleInitialProfileSave = async (fields) => {
    setSavingProfile(true);
    const full = { ...pendingUser, ...fields, createdAt: Date.now() };
    await safeSet(`user:${full.id}`, full, true);
    setUser(full);
    setSavingProfile(false);
    setStage("app");
    setTab("dashboard");
  };

  const handleProfileSave = async (fields) => {
    setSavingProfile(true);
    const full = { ...user, ...fields };
    await safeSet(`user:${full.id}`, full, true);
    setUser(full);
    setSavingProfile(false);
  };

  const handleLogout = () => {
    setUser(null); setStage("landing"); setTab("dashboard");
    setEmail(""); setName(""); setPassword(""); setPendingUser(null); setAuthStep("start");
  };

  const loadSupervisors = useCallback(async () => {
    const keys = await safeList("user:", true);
    const users = (await Promise.all(keys.map((k) => safeGet(k, true)))).filter(Boolean);
    setSupervisors(users.filter((u) => u.role === "supervisor"));
  }, []);

  const loadReviewStats = useCallback(async () => {
    const keys = await safeList("reviews:", true);
    const map = {};
    for (const k of keys) {
      const arr = (await safeGet(k, true)) || [];
      if (!arr.length) continue;
      const supId = k.replace("reviews:", "");
      map[supId] = { avg: arr.reduce((s, r) => s + r.rating, 0) / arr.length, count: arr.length };
    }
    setReviewStats(map);
  }, []);

  useEffect(() => { if (stage === "app") { loadSupervisors(); loadReviewStats(); } }, [stage, loadSupervisors, loadReviewStats]);

  useEffect(() => {
    if (stage === "app" && user?.role === "student") {
      safeGet(`saved:${user.id}`, true).then((r) => setSavedIds(r || []));
    }
  }, [stage, user]);

  useEffect(() => {
    if (stage === "app" && user?.role === "supervisor") {
      safeGet(`reviews:${user.id}`, true).then((r) => setMyReviews((r || []).slice().sort((a, b) => b.ts - a.ts)));
    }
  }, [stage, user, reviewStats]);

  // --- recommendations (supervisor -> supervisor, about a student) ---
  const loadRecommendations = useCallback(async () => {
    if (!user || user.role !== "supervisor") return;
    const received = (await safeGet(`recommendations:${user.id}`, true)) || [];
    setRecsReceived(received.slice().sort((a, b) => b.ts - a.ts));
    const keys = await safeList("recommendations:", true);
    const sent = [];
    for (const k of keys) {
      const arr = (await safeGet(k, true)) || [];
      arr.forEach((r) => { if (r.fromId === user.id) sent.push(r); });
    }
    setRecsSent(sent.sort((a, b) => b.ts - a.ts));
  }, [user]);

  useEffect(() => {
    if (stage === "app" && user?.role === "supervisor") {
      safeGet(`recReads:${user.id}`, true).then((ts) => setRecReadTs(ts || 0));
      loadRecommendations();
    }
  }, [stage, user, loadRecommendations]);

  const markRecommendationsRead = async () => {
    if (!user) return;
    const ts = Date.now();
    setRecReadTs(ts);
    await safeSet(`recReads:${user.id}`, ts, true);
  };

  const recUnreadCount = recsReceived.filter((r) => r.ts > recReadTs).length;

  // --- messaging + notifications ---
  const loadConversations = useCallback(async (readsMap) => {
    if (!user) return;
    const currentReads = readsMap || reads;
    const keys = await safeList("msg_", true);
    const mine = keys.filter((k) => k.includes(user.id));
    const list = [];
    for (const k of mine) {
      const ids = k.replace("msg_", "").split("__");
      const otherId = ids.find((i) => i !== user.id);
      if (!otherId) continue;
      const otherUser = await safeGet(`user:${otherId}`, true);
      if (!otherUser) continue;
      const msgs = (await safeGet(k, true)) || [];
      const last = msgs[msgs.length - 1];
      const lastReadTs = currentReads[otherId] || 0;
      const unreadCount = msgs.filter((m) => m.from === otherId && (m.ts || 0) > lastReadTs).length;
      list.push({ id: otherId, name: otherUser.name, role: otherUser.role, lastMsg: last?.text, lastAt: last?.ts, unreadCount });
    }
    list.sort((a, b) => (b.lastAt || 0) - (a.lastAt || 0));
    setConversations(list);
  }, [user, reads]);

  useEffect(() => {
    if (stage === "app" && user) {
      safeGet(`reads:${user.id}`, true).then((r) => {
        const rr = r || {};
        setReads(rr);
        loadConversations(rr);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, user?.id]);

  // poll periodically so a message "arriving" (e.g. from another role/tab) shows up in notifications
  useEffect(() => {
    if (stage !== "app" || !user) return;
    const id = setInterval(() => loadConversations(), 6000);
    return () => clearInterval(id);
  }, [stage, user, loadConversations]);

  const markRead = async (contactId) => {
    const next = { ...reads, [contactId]: Date.now() };
    setReads(next);
    await safeSet(`reads:${user.id}`, next, true);
    setConversations((cs) => cs.map((c) => (c.id === contactId ? { ...c, unreadCount: 0 } : c)));
  };

  const toggleSave = async (supId) => {
    const next = savedIds.includes(supId) ? savedIds.filter((x) => x !== supId) : [...savedIds, supId];
    setSavedIds(next);
    await safeSet(`saved:${user.id}`, next, true);
  };

  const openThreadWith = async (contact) => {
    setActiveContact(contact);
    setTab("messages");
    const msgs = (await safeGet(pairKey(user.id, contact.id), true)) || [];
    setThread(msgs);
    setConversations((cs) => (cs.find((c) => c.id === contact.id) ? cs : [...cs, { ...contact, unreadCount: 0 }]));
    await markRead(contact.id);
  };

  const sendMessage = async () => {
    if (!draft.trim() || !activeContact) return;
    const key = pairKey(user.id, activeContact.id);
    const msgs = (await safeGet(key, true)) || [];
    const ts = Date.now();
    const next = [...msgs, { from: user.id, text: draft.trim(), ts }];
    await safeSet(key, next, true);
    setThread(next);
    setDraft("");
    setConversations((cs) => cs.map((c) => (c.id === activeContact.id ? { ...c, lastMsg: draft.trim(), lastAt: ts } : c)));
  };

  const stats = {
    unread: conversations.reduce((sum, c) => sum + c.unreadCount, 0),
    saved: savedIds.length,
    total: supervisors.filter((s) => s.acceptingStudents).length,
  };

  /* ---------- render ---------- */
  if (stage === "landing") return <Shell><Landing onGetStarted={() => startAuth("signup")} onLogin={() => startAuth("login")} /></Shell>;

  if (stage === "auth") {
    return (
      <Shell>
        <AuthShell>
          {authStep === "google" && (
            <GooglePicker onConfirm={handleGoogleConfirm} onBack={() => setAuthStep("start")} />
          )}
          {authStep !== "google" && authMode === "login" && authStep === "start" && (
            <LoginStart email={email} setEmail={setEmail} onContinue={handleLoginContinue} onGoogle={openGooglePicker}
              onSwitch={() => startAuth("signup")} loading={busy} notFound={notFound} />
          )}
          {authStep === "password" && (
            <PasswordStep email={email} isGoogleAccount={pendingUser?.authProvider === "google"}
              onEdit={() => setAuthStep("start")} onContinue={handlePasswordContinue} onGoogle={openGooglePicker} loading={busy} />
          )}
          {authStep !== "google" && authMode === "signup" && authStep === "start" && (
            <SignupStart name={name} setName={setName} email={email} setEmail={setEmail}
              password={password} setPassword={setPassword}
              onContinue={handleSignupContinue} onGoogle={openGooglePicker} onSwitch={() => startAuth("login")} loading={busy} error={signupError} />
          )}
          {authStep === "otp" && <OtpStep email={email} onVerified={handleOtpVerified} />}
        </AuthShell>
      </Shell>
    );
  }

  if (stage === "role") return <Shell><RoleSelect onPick={handlePickRole} /></Shell>;

  if (stage === "setup") {
    return (
      <Shell>
        <AuthShell>
          <h1 className="serif font-bold text-[20px] text-center mb-5" style={{ color: INK }}>Set up your {pendingUser.role} profile</h1>
          <MiniSetupForm role={pendingUser.role} onSave={handleInitialProfileSave} saving={savingProfile} />
        </AuthShell>
      </Shell>
    );
  }

  return (
    <Shell>
      <div style={{ background: BG, minHeight: 700 }}>
        <TopNav user={user} tab={tab} setTab={(t) => { setOpenSup(null); setTab(t); if (t === "recommendations") markRecommendationsRead(); }} onLogout={handleLogout}
          conversations={conversations} onOpenConversation={openThreadWith} recCount={recUnreadCount} />

        {tab === "dashboard" && <Dashboard user={user} stats={stats} setTab={setTab} myRating={reviewStats[user.id]} myReviews={myReviews} />}

        {tab === "directory" && !openSup && (
          <Directory supervisors={supervisors} savedIds={savedIds} onToggleSave={toggleSave}
            onOpen={setOpenSup} allowSave={user.role === "student"}
            title={user.role === "student" ? "Faculty Directory" : "Directory"}
            subtitle="Find the right supervisor for your research journey." reviewStats={reviewStats} />
        )}
        {tab === "directory" && openSup && (
          <SupervisorDetail sup={openSup} saved={savedIds.includes(openSup.id)} onToggleSave={toggleSave}
            onMessage={(s) => { setOpenSup(null); openThreadWith(s); }} onBack={() => setOpenSup(null)} allowSave={user.role === "student"}
            me={user} canReview={user.role === "student"} onReviewsChanged={loadReviewStats} />
        )}

        {tab === "bookmarks" && !openSup && (
          <Bookmarks items={supervisors.filter((s) => savedIds.includes(s.id))} onRemove={toggleSave} onOpen={(s) => { setOpenSup(s); setTab("directory"); }} reviewStats={reviewStats} />
        )}

        {tab === "recommendations" && user.role === "supervisor" && (
          <Recommendations received={recsReceived} sent={recsSent}
            onViewProfile={(id) => setViewProfileId(id)}
            onMessage={(r) => openThreadWith({ id: r.studentId, name: r.studentName, role: "student" })} />
        )}

        {tab === "messages" && (
          <Messages me={user} contacts={conversations} activeContact={activeContact} onSelect={openThreadWith}
            thread={thread} draft={draft} setDraft={setDraft} onSend={sendMessage}
            onOpenProfile={(c) => setViewProfileId(c.id)} />
        )}

        {tab === "profile" && <MyProfile user={user} onSave={handleProfileSave} saving={savingProfile} />}

        {viewProfileId && (
          <ProfileModal userId={viewProfileId} onClose={() => setViewProfileId(null)} viewer={user}
            onRecommend={(profile) => { setViewProfileId(null); setRecommendTarget(profile); }} />
        )}

        {recommendTarget && (
          <RecommendModal student={recommendTarget} me={user} supervisors={supervisors}
            onClose={() => setRecommendTarget(null)} onSent={loadRecommendations} />
        )}
      </div>
    </Shell>
  );
}

/* ---- lightweight initial setup form (used once, before first save) ---- */
function MiniSetupForm({ role, onSave, saving }) {
  const isStudent = role === "student";
  const [f, setF] = useState(isStudent
    ? { university: "", fieldOfInterest: "", bio: "" }
    : { designation: "", department: "", researchAreas: "", bio: "" });
  const set = (k) => (v) => setF((s) => ({ ...s, [k]: v }));
  const setE = (k) => (e) => set(k)(e.target.value);
  return (
    <div className="space-y-4">
      {isStudent ? (
        <>
          <div><Label>University</Label><TextInput value={f.university} onChange={setE("university")} placeholder="e.g. University of Dhaka" /></div>
          <div><Label>Field of Interest</Label><TextInput value={f.fieldOfInterest} onChange={setE("fieldOfInterest")} placeholder="e.g. Machine Learning" /></div>
        </>
      ) : (
        <>
          <div><Label>Academic Title</Label><Select value={f.designation} onChange={set("designation")} options={TITLES} placeholder="Select title" /></div>
          <div><Label>Department</Label><Select value={f.department} onChange={set("department")} options={DEPARTMENTS} placeholder="Select department" /></div>
          <div><Label>Research Areas</Label><TagPicker value={f.researchAreas} onChange={set("researchAreas")} options={RESEARCH_AREAS} /></div>
        </>
      )}
      <div><Label>Short bio</Label>
        <textarea rows={3} value={f.bio} onChange={setE("bio")} placeholder="e.g. I lead a lab exploring how machines reason under uncertainty."
          className="w-full sans text-[14px] border rounded-lg outline-none p-3 resize-none" style={{ borderColor: BORDER, color: INK }} />
      </div>
      <PrimaryButton onClick={() => onSave(f)} disabled={saving} loading={saving}>Finish setup</PrimaryButton>
    </div>
  );
}

function Shell({ children }) {
  return (
    <div className="w-full h-full sans" style={{ minHeight: "700px" }}>
      <style>{FONTS}</style>
      {children}
    </div>
  );
}
