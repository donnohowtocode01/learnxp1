import React, { useState, useEffect, useCallback } from "react";

/**
 * LearnXP — Verified Academic Student Ranking Platform
 * Unified Single-File React Component attached to Express + Prisma Backend
 */

const API_BASE = (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.VITE_API_BASE_URL)
  ? import.meta.env.VITE_API_BASE_URL
  : "http://localhost:4000/api";

const TOKEN_KEY = "learnxp_token";

const MAJORS = [
  "AI & Data Science",
  "Computer Science",
  "Information Technology",
  "Electronics & Telecom",
  "Mechanical Engineering",
  "Civil Engineering",
  "Business & Commerce",
  "Other"
];

const DEFAULT_SUBJECTS = [
  "Mathematics",
  "Data Structures",
  "AI & ML",
  "DBMS",
  "Computer Networks",
  "Web Development",
  "Computer Organisation & Architecture",
  "Discrete Structures & Graph Theory",
  "Analysis of Algorithms"
];

// Helper: HTTP request with Bearer Auth & error handling
async function apiRequest(path, { method = "GET", body, token } = {}) {
  const url = path.startsWith("http") ? path : `${API_BASE}${path}`;
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    throw new Error("Could not connect to LearnXP backend at " + API_BASE + ". Is the server running?");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data.error || data.message || `Request failed with status ${res.status}`;
    const error = new Error(msg);
    error.status = res.status;
    error.details = data.details;
    throw error;
  }
  return data;
}

function getInitials(name) {
  if (!name) return "?";
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function fmtXP(num) {
  return Number(num || 0).toLocaleString("en-IN");
}

/* ========================================================================= */
/* CSS Stylesheet (Self-Contained Dark Theme)                                */
/* ========================================================================= */

const CSS_STYLES = `
:root {
  --bg: #0d1117;
  --surface: #161b22;
  --surface2: #21262d;
  --surface3: #30363d;
  --border: rgba(240, 246, 252, 0.12);
  --border-strong: rgba(240, 246, 252, 0.22);
  --text: #f0f6fc;
  --text-muted: #8b949e;
  --text-faint: #6e7681;
  --lime: #c7f23c;
  --lime-glow: rgba(199, 242, 60, 0.15);
  --gold: #f0b93e;
  --teal: #33d6b0;
  --danger: #ff7a68;
  --danger-bg: rgba(255, 122, 104, 0.12);
  --font: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --font-mono: "JetBrains Mono", "SFMono-Regular", Consolas, Menlo, monospace;
}

.lxp-app {
  min-height: 100vh;
  background: var(--bg);
  background-image: 
    radial-gradient(1000px 500px at 15% -5%, rgba(199, 242, 60, 0.07), transparent 60%),
    radial-gradient(800px 450px at 95% 10%, rgba(51, 214, 176, 0.05), transparent 55%);
  color: var(--text);
  font-family: var(--font);
  display: flex;
  flex-direction: column;
}

.lxp-app * { box-sizing: border-box; }

.lxp-nav {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(13, 17, 23, 0.88);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border);
}
.lxp-navin {
  max-width: 1100px;
  margin: 0 auto;
  padding: 14px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.lxp-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 18px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--text);
  cursor: pointer;
  background: none;
  border: none;
  padding: 0;
}
.lxp-logo-badge {
  width: 32px;
  height: 32px;
  border-radius: 9px;
  background: var(--lime);
  color: #0d1117;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 900;
  font-size: 16px;
}
.lxp-nav-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}
.lxp-user-tag {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13.5px;
  color: var(--text);
  padding: 4px 10px 4px 4px;
  border-radius: 99px;
  background: var(--surface2);
  border: 1px solid var(--border);
}
.lxp-avatar-sm {
  width: 26px;
  height: 26px;
  border-radius: 99px;
  background: var(--lime);
  color: #0d1117;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 11px;
}

.lxp-rail {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  max-width: 680px;
  margin: 28px auto 0;
  padding: 0 16px;
  overflow-x: auto;
}
.lxp-rail-step {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-faint);
  white-space: nowrap;
}
.lxp-rail-step.active { color: var(--lime); }
.lxp-rail-step.done { color: var(--teal); }
.lxp-rail-num {
  width: 22px;
  height: 22px;
  border-radius: 99px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-family: var(--font-mono);
  border: 1px solid var(--border);
}
.lxp-rail-step.active .lxp-rail-num {
  background: var(--lime);
  color: #0d1117;
  border-color: var(--lime);
}
.lxp-rail-step.done .lxp-rail-num {
  background: var(--teal);
  color: #0d1117;
  border-color: var(--teal);
}
.lxp-rail-divider {
  width: 20px;
  height: 1px;
  background: var(--border);
}

.lxp-container {
  max-width: 1100px;
  margin: 0 auto;
  padding: 32px 20px 80px;
  flex: 1;
  width: 100%;
}
.lxp-container.narrow { max-width: 580px; }

.lxp-card {
  background: linear-gradient(180deg, var(--surface), #13171e);
  border: 1px solid var(--border);
  border-radius: 20px;
  padding: 32px;
  box-shadow: 0 16px 36px rgba(0, 0, 0, 0.4);
}
.lxp-card.tight { padding: 20px; }

.lxp-eyebrow {
  font-family: var(--font-mono);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.14em;
  color: var(--lime);
  margin-bottom: 6px;
  font-weight: 700;
}
.lxp-title {
  font-size: 26px;
  font-weight: 800;
  letter-spacing: -0.02em;
  margin: 0 0 8px;
  color: var(--text);
}
.lxp-subtitle {
  font-size: 14px;
  color: var(--text-muted);
  line-height: 1.6;
  margin: 0 0 24px;
}

.lxp-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 16px;
}
.lxp-field label {
  font-size: 11.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--text-muted);
}
.lxp-input {
  width: 100%;
  height: 44px;
  background: var(--surface2);
  border: 1px solid var(--border);
  border-radius: 10px;
  color: var(--text);
  padding: 0 14px;
  font-size: 14px;
  font-family: var(--font);
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.lxp-input:focus {
  border-color: var(--lime);
  box-shadow: 0 0 0 3px var(--lime-glow);
}
.lxp-grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.lxp-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 44px;
  padding: 0 22px;
  border-radius: 10px;
  font-size: 13.5px;
  font-weight: 750;
  cursor: pointer;
  border: none;
  transition: transform 0.15s, opacity 0.15s, background-color 0.15s;
  font-family: var(--font);
}
.lxp-btn:active { transform: scale(0.98); }
.lxp-btn:disabled { opacity: 0.55; cursor: not-allowed; }
.lxp-btn.full { width: 100%; }
.lxp-btn-primary { background: var(--lime); color: #0d1117; }
.lxp-btn-primary:hover:not(:disabled) { background: #d5fa4b; }
.lxp-btn-verified { background: var(--teal); color: #062620; }
.lxp-btn-verified:hover:not(:disabled) { background: #4ce0be; }
.lxp-btn-ghost {
  background: transparent;
  color: var(--text);
  border: 1px solid var(--border);
}
.lxp-btn-ghost:hover:not(:disabled) {
  background: var(--surface2);
  border-color: var(--border-strong);
}
.lxp-btn-sm {
  height: 34px;
  padding: 0 14px;
  font-size: 12.5px;
}

.lxp-chip-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 10px;
  margin-bottom: 20px;
}
.lxp-chip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px;
  background: var(--surface2);
  border: 1px solid var(--border);
  border-radius: 12px;
  color: var(--text);
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  text-align: left;
  transition: border-color 0.2s, background 0.2s;
}
.lxp-chip:hover { border-color: var(--border-strong); }
.lxp-chip.selected {
  border-color: var(--lime);
  background: var(--lime-glow);
  color: var(--lime);
}

.lxp-marks-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: var(--surface2);
  border: 1px solid var(--border);
  border-radius: 12px;
  margin-bottom: 10px;
}
.lxp-marks-name {
  font-size: 14px;
  font-weight: 600;
}
.lxp-marks-input-wrap {
  display: flex;
  align-items: center;
  gap: 6px;
}
.lxp-marks-input {
  width: 76px;
  height: 38px;
  text-align: right;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text);
  padding: 0 10px;
  font-size: 15px;
  font-family: var(--font-mono);
  font-weight: 700;
  outline: none;
}
.lxp-marks-input:focus { border-color: var(--lime); }

.lxp-alert {
  padding: 12px 16px;
  border-radius: 10px;
  background: var(--danger-bg);
  border: 1px solid var(--danger);
  color: #ff9d8f;
  font-size: 13.5px;
  margin-bottom: 20px;
  line-height: 1.5;
}

.lxp-progress-bar {
  width: 100%;
  height: 6px;
  background: var(--surface3);
  border-radius: 99px;
  overflow: hidden;
  margin: 16px 0 24px;
}
.lxp-progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--lime), var(--teal));
  border-radius: 99px;
  transition: width 0.3s cubic-bezier(0.2, 1, 0.3, 1);
}
.lxp-quiz-option {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
  background: var(--surface2);
  border: 1px solid var(--border);
  border-radius: 12px;
  color: var(--text);
  font-size: 14.5px;
  cursor: pointer;
  margin-bottom: 10px;
  text-align: left;
  transition: border-color 0.2s, background 0.2s;
  width: 100%;
}
.lxp-quiz-option:hover { border-color: var(--border-strong); }
.lxp-quiz-option.selected {
  border-color: var(--teal);
  background: rgba(51, 214, 176, 0.12);
}
.lxp-quiz-key {
  width: 26px;
  height: 26px;
  border-radius: 7px;
  background: var(--surface3);
  color: var(--text);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 700;
  flex-shrink: 0;
}
.lxp-quiz-option.selected .lxp-quiz-key {
  background: var(--teal);
  color: #062620;
}

.lxp-stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin: 24px 0;
}
.lxp-stat-card {
  padding: 24px;
  background: var(--surface2);
  border: 1px solid var(--border);
  border-radius: 16px;
  text-align: center;
}
.lxp-stat-value {
  font-size: 32px;
  font-weight: 900;
  font-family: var(--font-mono);
  margin-top: 4px;
}
.lxp-stat-label {
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--text-muted);
}
.lxp-badge-delta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border-radius: 99px;
  background: rgba(199, 242, 60, 0.15);
  border: 1px solid var(--lime);
  color: var(--lime);
  font-size: 13.5px;
  font-weight: 700;
  margin: 16px 0;
}

.lxp-lb-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 24px;
}
.lxp-pill-group {
  display: flex;
  gap: 6px;
  background: var(--surface);
  padding: 4px;
  border-radius: 12px;
  border: 1px solid var(--border);
}
.lxp-pill {
  padding: 7px 14px;
  border-radius: 9px;
  font-size: 12.5px;
  font-weight: 700;
  color: var(--text-muted);
  background: none;
  border: none;
  cursor: pointer;
  transition: color 0.15s, background 0.15s;
}
.lxp-pill.active {
  background: var(--surface2);
  color: var(--text);
  border: 1px solid var(--border-strong);
}

.lxp-podium {
  display: grid;
  grid-template-columns: 1fr 1.15fr 1fr;
  gap: 12px;
  align-items: flex-end;
  margin-bottom: 24px;
}
.lxp-pod-slot {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 18px;
  padding: 20px 14px;
  text-align: center;
  position: relative;
}
.lxp-pod-slot.first {
  background: linear-gradient(180deg, rgba(240, 185, 62, 0.12), var(--surface));
  border-color: rgba(240, 185, 62, 0.4);
  transform: translateY(-8px);
}
.lxp-pod-avatar {
  width: 44px;
  height: 44px;
  border-radius: 99px;
  margin: 0 auto 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 16px;
  background: var(--surface2);
  border: 2px solid var(--border);
  color: var(--text);
}
.lxp-pod-slot.first .lxp-pod-avatar {
  background: var(--gold);
  color: #0d1117;
  border-color: var(--gold);
}
.lxp-pod-rank {
  font-size: 12px;
  font-family: var(--font-mono);
  font-weight: 800;
  color: var(--gold);
}
.lxp-pod-name {
  font-size: 14px;
  font-weight: 750;
  margin: 4px 0 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.lxp-pod-meta {
  font-size: 11.5px;
  color: var(--text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.lxp-pod-xp {
  font-size: 14px;
  font-weight: 800;
  font-family: var(--font-mono);
  color: var(--lime);
  margin-top: 8px;
}

.lxp-board-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.lxp-board-row {
  display: grid;
  grid-template-columns: 48px 40px 1fr auto;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  transition: border-color 0.15s;
}
.lxp-board-row.is-me {
  border-color: var(--lime);
  background: rgba(199, 242, 60, 0.06);
}
.lxp-row-rank {
  font-family: var(--font-mono);
  font-size: 14px;
  font-weight: 800;
  color: var(--text-muted);
}
.lxp-board-row.is-me .lxp-row-rank { color: var(--lime); }
.lxp-row-avatar {
  width: 34px;
  height: 34px;
  border-radius: 99px;
  background: var(--surface2);
  border: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 800;
}
.lxp-board-row.is-me .lxp-row-avatar {
  background: var(--lime);
  color: #0d1117;
}
.lxp-row-name {
  font-size: 14px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 8px;
}
.lxp-you-badge {
  font-size: 10px;
  font-family: var(--font-mono);
  padding: 2px 6px;
  border-radius: 99px;
  background: var(--lime);
  color: #0d1117;
  font-weight: 900;
}
.lxp-row-meta {
  font-size: 12px;
  color: var(--text-muted);
}
.lxp-row-xp {
  font-family: var(--font-mono);
  font-size: 14px;
  font-weight: 800;
  color: var(--lime);
}

@media (max-width: 640px) {
  .lxp-grid-2 { grid-template-columns: 1fr; }
  .lxp-stats-grid { grid-template-columns: 1fr; }
  .lxp-podium { grid-template-columns: 1fr; }
  .lxp-card { padding: 20px; }
}
`;

export default function LearnXP() {
  const [step, setStep] = useState("auth");
  const [authMode, setAuthMode] = useState("signup");
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || "");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: "",
    college: "",
    city: "Mumbai"
  });

  const [selectedMajor, setSelectedMajor] = useState("AI & Data Science");
  const [availableSubjects, setAvailableSubjects] = useState(DEFAULT_SUBJECTS);
  const [selectedSubjects, setSelectedSubjects] = useState([]);
  const [customSubjectInput, setCustomSubjectInput] = useState("");
  const [marks, setMarks] = useState({});

  const [quizAttempt, setQuizAttempt] = useState(null);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);

  const [lbScope, setLbScope] = useState("national");
  const [lbPeriod, setLbPeriod] = useState("all");
  const [lbData, setLbData] = useState({ entries: [], total: 0, currentUserEntry: null });
  const [lbLoading, setLbLoading] = useState(false);

  useEffect(() => {
    let active = true;
    async function hydrate() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const data = await apiRequest("/auth/me", { token });
        if (active) {
          setUser(data.user);
          if (data.user.major) setSelectedMajor(data.user.major);
          if (data.user.subjects && data.user.subjects.length > 0) {
            setSelectedSubjects(data.user.subjects);
          }
          if (data.user.marks) setMarks(data.user.marks);
          setStep("leaderboard");
        }
      } catch (err) {
        if (active) {
          localStorage.removeItem(TOKEN_KEY);
          setToken("");
          setUser(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    hydrate();
    return () => { active = false; };
  }, [token]);

  const loadLeaderboard = useCallback(async () => {
    setLbLoading(true);
    setError("");
    try {
      const query = new URLSearchParams({
        scope: lbScope,
        period: lbPeriod,
        limit: "50",
      });
      const data = await apiRequest(`/leaderboard?${query.toString()}`, { token });
      setLbData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLbLoading(false);
    }
  }, [lbScope, lbPeriod, token]);

  useEffect(() => {
    if (step === "leaderboard") {
      loadLeaderboard();
    }
  }, [step, loadLeaderboard]);

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken("");
    setUser(null);
    setStep("auth");
    setMarks({});
    setSelectedSubjects([]);
    setQuizResult(null);
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      let data;
      if (authMode === "signup") {
        data = await apiRequest("/auth/signup", {
          method: "POST",
          body: {
            name: authForm.name.trim(),
            email: authForm.email.trim(),
            password: authForm.password,
            college: authForm.college.trim(),
            city: authForm.city.trim() || "Mumbai",
          },
        });
      } else {
        data = await apiRequest("/auth/login", {
          method: "POST",
          body: {
            email: authForm.email.trim(),
            password: authForm.password,
          },
        });
      }

      localStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
      setUser(data.user);

      if (authMode === "signup") {
        setStep("major");
      } else {
        setStep("leaderboard");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleMajorSubmit = async () => {
    setError("");
    setLoading(true);
    try {
      const data = await apiRequest("/profile/major", {
        method: "PUT",
        body: { major: selectedMajor },
        token,
      });
      setUser(data.user);
      setStep("subjects");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleSubject = (s) => {
    setSelectedSubjects((prev) =>
      prev.includes(s) ? prev.filter((item) => item !== s) : [...prev, s]
    );
  };

  const addCustomSubject = () => {
    const clean = customSubjectInput.trim();
    if (!clean) return;
    if (!availableSubjects.includes(clean)) {
      setAvailableSubjects((prev) => [...prev, clean]);
    }
    if (!selectedSubjects.includes(clean)) {
      setSelectedSubjects((prev) => [...prev, clean]);
    }
    setCustomSubjectInput("");
  };

  const handleSubjectsSubmit = async () => {
    if (selectedSubjects.length === 0) {
      setError("Please select or add at least one subject.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const data = await apiRequest("/profile/subjects", {
        method: "PUT",
        body: { subjects: selectedSubjects },
        token,
      });
      setUser(data.user);

      const nextMarks = { ...marks };
      selectedSubjects.forEach((s) => {
        if (nextMarks[s] === undefined) nextMarks[s] = "";
      });
      setMarks(nextMarks);
      setStep("marks");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleMarksSubmit = async (e) => {
    e.preventDefault();
    setError("");

    for (const subj of selectedSubjects) {
      const val = marks[subj];
      if (val === "" || val === undefined || Number.isNaN(Number(val))) {
        setError(`Please enter percentage for ${subj}.`);
        return;
      }
      const num = Number(val);
      if (num < 0 || num > 100) {
        setError(`Marks for ${subj} must be between 0% and 100%.`);
        return;
      }
    }

    setLoading(true);
    try {
      const marksPayload = {};
      selectedSubjects.forEach((s) => {
        marksPayload[s] = Number(marks[s]);
      });

      const result = await apiRequest("/profile/marks", {
        method: "PUT",
        body: { marks: marksPayload },
        token,
      });

      setUser(result.user);
      setStep("quiz");
      startQuiz();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const startQuiz = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiRequest("/quiz", { token });
      setQuizAttempt(data);
      setQuizIndex(0);
      setQuizAnswers({});
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleQuizAnswer = (itemId, optionId) => {
    setQuizAnswers((prev) => ({ ...prev, [itemId]: optionId }));
  };

  const handleQuizSubmit = async () => {
    if (!quizAttempt) return;
    setLoading(true);
    setError("");
    try {
      const payloadAnswers = quizAttempt.questions.map((q) => ({
        itemId: q.itemId,
        selectedOption: quizAnswers[q.itemId] || "A",
      }));

      const res = await apiRequest("/quiz/submit", {
        method: "POST",
        body: {
          attemptId: quizAttempt.attemptId,
          answers: payloadAnswers,
        },
        token,
      });

      setQuizResult(res);
      const meData = await apiRequest("/auth/me", { token });
      setUser(meData.user);
      setStep("results");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="lxp-app">
      <style>{CSS_STYLES}</style>

      <header className="lxp-nav">
        <div className="lxp-navin">
          <button className="lxp-brand" onClick={() => user ? setStep("leaderboard") : setStep("auth")}>
            <span className="lxp-logo-badge">L</span>
            <span>LearnXP</span>
          </button>

          <div className="lxp-nav-actions">
            {user ? (
              <>
                <div className="lxp-user-tag">
                  <span className="lxp-avatar-sm">{getInitials(user.name)}</span>
                  <span>{user.name}</span>
                </div>
                <button
                  className="lxp-btn lxp-btn-ghost lxp-btn-sm"
                  onClick={() => setStep("leaderboard")}
                >
                  Leaderboard
                </button>
                <button
                  className="lxp-btn lxp-btn-ghost lxp-btn-sm"
                  onClick={() => setStep("subjects")}
                >
                  Edit Subjects
                </button>
                <button
                  className="lxp-btn lxp-btn-ghost lxp-btn-sm"
                  onClick={handleLogout}
                >
                  Sign out
                </button>
              </>
            ) : (
              <button
                className="lxp-btn lxp-btn-primary lxp-btn-sm"
                onClick={() => { setAuthMode(authMode === "signup" ? "login" : "signup"); setStep("auth"); }}
              >
                {authMode === "signup" ? "Sign in" : "Create account"}
              </button>
            )}
          </div>
        </div>
      </header>

      {user && step !== "leaderboard" && (
        <div className="lxp-rail">
          {[
            { key: "major", label: "Major" },
            { key: "subjects", label: "Subjects" },
            { key: "marks", label: "Marks" },
            { key: "quiz", label: "Verify" },
            { key: "results", label: "Rank" }
          ].map((item, idx, arr) => {
            const keys = ["major", "subjects", "marks", "quiz", "results"];
            const currentIdx = keys.indexOf(step);
            const isDone = idx < currentIdx;
            const isActive = step === item.key;
            return (
              <React.Fragment key={item.key}>
                <div className={`lxp-rail-step ${isActive ? "active" : isDone ? "done" : ""}`}>
                  <span className="lxp-rail-num">{isDone ? "✓" : idx + 1}</span>
                  <span>{item.label}</span>
                </div>
                {idx < arr.length - 1 && <div className="lxp-rail-divider" />}
              </React.Fragment>
            );
          })}
        </div>
      )}

      <main className={`lxp-container ${step !== "leaderboard" ? "narrow" : ""}`}>
        {error && <div className="lxp-alert">{error}</div>}

        {step === "auth" && (
          <div className="lxp-card">
            <p className="lxp-eyebrow">{authMode === "signup" ? "Get Started" : "Welcome Back"}</p>
            <h1 className="lxp-title">{authMode === "signup" ? "Create your LearnXP account" : "Sign in to LearnXP"}</h1>
            <p className="lxp-subtitle">
              {authMode === "signup"
                ? "Join student ranking, input your academic performance, and verify your rank on national leaderboards."
                : "Enter your credentials to access your verified profile and rank."}
            </p>

            <form onSubmit={handleAuthSubmit}>
              {authMode === "signup" && (
                <div className="lxp-field">
                  <label>Full Name</label>
                  <input
                    className="lxp-input"
                    placeholder="e.g. Aditya Sharma"
                    required
                    value={authForm.name}
                    onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                  />
                </div>
              )}

              <div className="lxp-field">
                <label>Email Address</label>
                <input
                  type="email"
                  className="lxp-input"
                  placeholder="you@college.edu"
                  required
                  value={authForm.email}
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                />
              </div>

              <div className="lxp-field">
                <label>Password</label>
                <input
                  type="password"
                  className="lxp-input"
                  placeholder="At least 6 characters"
                  required
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                />
              </div>

              {authMode === "signup" && (
                <div className="lxp-grid-2">
                  <div className="lxp-field">
                    <label>College</label>
                    <input
                      className="lxp-input"
                      placeholder="e.g. IIT Bombay"
                      required
                      value={authForm.college}
                      onChange={(e) => setAuthForm({ ...authForm, college: e.target.value })}
                    />
                  </div>
                  <div className="lxp-field">
                    <label>City</label>
                    <input
                      className="lxp-input"
                      placeholder="e.g. Mumbai"
                      value={authForm.city}
                      onChange={(e) => setAuthForm({ ...authForm, city: e.target.value })}
                    />
                  </div>
                </div>
              )}

              <button type="submit" className="lxp-btn lxp-btn-primary full" disabled={loading} style={{ marginTop: 12 }}>
                {loading ? "Processing..." : authMode === "signup" ? "Create Account & Continue" : "Sign In"}
              </button>
            </form>

            <div style={{ textAlign: "center", marginTop: 18, fontSize: 13.5, color: "var(--text-muted)" }}>
              {authMode === "signup" ? (
                <>Already have an account? <button style={{ background: "none", border: "none", color: "var(--lime)", fontWeight: 700, cursor: "pointer" }} onClick={() => setAuthMode("login")}>Sign in</button></>
              ) : (
                <>New to LearnXP? <button style={{ background: "none", border: "none", color: "var(--lime)", fontWeight: 700, cursor: "pointer" }} onClick={() => setAuthMode("signup")}>Create an account</button></>
              )}
            </div>
          </div>
        )}

        {step === "major" && (
          <div className="lxp-card">
            <p className="lxp-eyebrow">Step 1 of 5</p>
            <h1 className="lxp-title">Select your academic branch</h1>
            <p className="lxp-subtitle">Choose your primary domain to calibrate your academic ranking comparison.</p>

            <div className="lxp-chip-grid">
              {MAJORS.map((m) => (
                <button
                  type="button"
                  key={m}
                  className={`lxp-chip ${selectedMajor === m ? "selected" : ""}`}
                  onClick={() => setSelectedMajor(m)}
                >
                  <span>{m}</span>
                  {selectedMajor === m && <span>✓</span>}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="lxp-btn lxp-btn-primary full"
              onClick={handleMajorSubmit}
              disabled={loading}
            >
              {loading ? "Saving..." : "Continue to Subjects"}
            </button>
          </div>
        )}

        {step === "subjects" && (
          <div className="lxp-card">
            <p className="lxp-eyebrow">Step 2 of 5</p>
            <h1 className="lxp-title">Select your subjects</h1>
            <p className="lxp-subtitle">Pick the courses you study. You can also add custom subjects.</p>

            <div className="lxp-chip-grid">
              {availableSubjects.map((s) => {
                const isSel = selectedSubjects.includes(s);
                return (
                  <button
                    type="button"
                    key={s}
                    className={`lxp-chip ${isSel ? "selected" : ""}`}
                    onClick={() => toggleSubject(s)}
                  >
                    <span>{s}</span>
                    {isSel && <span>✓</span>}
                  </button>
                );
              })}
            </div>

            <div style={{ display: "flex", gap: 10, marginBottom: 24 }}>
              <input
                className="lxp-input"
                placeholder="Add another subject name..."
                value={customSubjectInput}
                onChange={(e) => setCustomSubjectInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCustomSubject())}
              />
              <button type="button" className="lxp-btn lxp-btn-ghost" onClick={addCustomSubject}>
                Add
              </button>
            </div>

            <button
              type="button"
              className="lxp-btn lxp-btn-primary full"
              onClick={handleSubjectsSubmit}
              disabled={loading || selectedSubjects.length === 0}
            >
              {loading ? "Saving..." : `Continue with ${selectedSubjects.length} Subject${selectedSubjects.length === 1 ? "" : "s"}`}
            </button>
          </div>
        )}

        {step === "marks" && (
          <div className="lxp-card">
            <p className="lxp-eyebrow">Step 3 of 5</p>
            <h1 className="lxp-title">Enter your marks</h1>
            <p className="lxp-subtitle">Enter your percentage (0–100%) for each subject. The server will calculate your academic XP.</p>

            <form onSubmit={handleMarksSubmit}>
              {selectedSubjects.map((s) => (
                <div key={s} className="lxp-marks-row">
                  <span className="lxp-marks-name">{s}</span>
                  <div className="lxp-marks-input-wrap">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      className="lxp-marks-input"
                      placeholder="85"
                      value={marks[s] ?? ""}
                      onChange={(e) => setMarks({ ...marks, [s]: e.target.value })}
                      required
                    />
                    <span style={{ color: "var(--text-muted)", fontSize: 14 }}>%</span>
                  </div>
                </div>
              ))}

              <button
                type="submit"
                className="lxp-btn lxp-btn-primary full"
                disabled={loading}
                style={{ marginTop: 18 }}
              >
                {loading ? "Calculating on server..." : "Calculate Initial Rank & Continue"}
              </button>
            </form>
          </div>
        )}

        {step === "quiz" && (
          <div className="lxp-card">
            <p className="lxp-eyebrow">Step 4 of 5</p>
            <h1 className="lxp-title">Verify your knowledge</h1>
            <p className="lxp-subtitle">
              Complete the verification quiz to validate your academic rank.
            </p>

            {loading && !quizAttempt ? (
              <p className="lxp-subtitle">Loading verification quiz...</p>
            ) : quizAttempt?.questions?.length ? (
              <>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "var(--text-muted)" }}>
                  <span>Question {quizIndex + 1} of {quizAttempt.questions.length}</span>
                  <span>{Object.keys(quizAnswers).length}/{quizAttempt.questions.length} answered</span>
                </div>
                <div className="lxp-progress-bar">
                  <div
                    className="lxp-progress-fill"
                    style={{ width: `${((quizIndex + 1) / quizAttempt.questions.length) * 100}%` }}
                  />
                </div>

                {(() => {
                  const q = quizAttempt.questions[quizIndex];
                  const options = Array.isArray(q.options)
                    ? q.options
                    : Object.entries(q.options || {}).map(([id, text]) => ({ id, text }));
                  return (
                    <div>
                      <h2 style={{ fontSize: 18, lineHeight: 1.5, margin: "0 0 20px" }}>
                        {q.question || q.text || `Question ${quizIndex + 1}`}
                      </h2>
                      {options.map((option, i) => {
                        const optionId = typeof option === "string" ? String.fromCharCode(65 + i) : (option.id || option.optionId || String.fromCharCode(65 + i));
                        const optionText = typeof option === "string" ? option : (option.text || option.label || option.value || option.answer || "");
                        const selected = quizAnswers[q.itemId] === optionId;
                        return (
                          <button
                            type="button"
                            key={optionId}
                            className={`lxp-quiz-option ${selected ? "selected" : ""}`}
                            onClick={() => handleQuizAnswer(q.itemId, optionId)}
                          >
                            <span className="lxp-quiz-key">{optionId}</span>
                            <span>{optionText}</span>
                          </button>
                        );
                      })}

                      <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
                        <button
                          type="button"
                          className="lxp-btn lxp-btn-ghost"
                          disabled={quizIndex === 0 || loading}
                          onClick={() => setQuizIndex((i) => Math.max(0, i - 1))}
                        >
                          Previous
                        </button>
                        {quizIndex < quizAttempt.questions.length - 1 ? (
                          <button
                            type="button"
                            className="lxp-btn lxp-btn-primary full"
                            disabled={!quizAnswers[q.itemId] || loading}
                            onClick={() => setQuizIndex((i) => i + 1)}
                          >
                            Next Question
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="lxp-btn lxp-btn-verified full"
                            disabled={loading || Object.keys(quizAnswers).length === 0}
                            onClick={handleQuizSubmit}
                          >
                            {loading ? "Verifying..." : "Submit Verification"}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </>
            ) : (
              <>
                <p className="lxp-subtitle">No quiz questions were returned by the server.</p>
                <button type="button" className="lxp-btn lxp-btn-primary full" onClick={startQuiz} disabled={loading}>
                  Retry Quiz
                </button>
              </>
            )}
          </div>
        )}

        {step === "results" && (
          <div className="lxp-card">
            <p className="lxp-eyebrow">Step 5 of 5</p>
            <h1 className="lxp-title">Your rank is verified</h1>
            <p className="lxp-subtitle">
              Your academic performance and verification quiz have been processed.
            </p>

            <div className="lxp-stats-grid">
              <div className="lxp-stat-card">
                <div className="lxp-stat-label">Rank</div>
                <div className="lxp-stat-value">
                  #{quizResult?.rank ?? user?.rank ?? "—"}
                </div>
              </div>
              <div className="lxp-stat-card">
                <div className="lxp-stat-label">XP</div>
                <div className="lxp-stat-value">
                  {fmtXP(quizResult?.xp ?? user?.xp ?? 0)}
                </div>
              </div>
            </div>

            {(quizResult?.quizScore !== undefined || quizResult?.score !== undefined) && (
              <div className="lxp-badge-delta">
                Verification score: {quizResult.quizScore ?? quizResult.score}%
              </div>
            )}

            <button type="button" className="lxp-btn lxp-btn-primary full" onClick={() => setStep("leaderboard")}>
              View Leaderboard
            </button>
          </div>
        )}

        {step === "leaderboard" && (
          <div>
            <div className="lxp-card">
              <p className="lxp-eyebrow">LearnXP Rankings</p>
              <h1 className="lxp-title">Student Leaderboard</h1>
              <p className="lxp-subtitle">
                Compare verified academic XP with students across the selected scope.
              </p>

              <div className="lxp-lb-controls">
                <div className="lxp-pill-group">
                  {["national", "college"].map((scope) => (
                    <button
                      key={scope}
                      type="button"
                      className={`lxp-pill ${lbScope === scope ? "active" : ""}`}
                      onClick={() => setLbScope(scope)}
                    >
                      {scope === "national" ? "National" : "College"}
                    </button>
                  ))}
                </div>
                <div className="lxp-pill-group">
                  {["all", "monthly", "weekly"].map((period) => (
                    <button
                      key={period}
                      type="button"
                      className={`lxp-pill ${lbPeriod === period ? "active" : ""}`}
                      onClick={() => setLbPeriod(period)}
                    >
                      {period === "all" ? "All Time" : period === "monthly" ? "Monthly" : "Weekly"}
                    </button>
                  ))}
                </div>
              </div>

              {lbLoading ? (
                <p className="lxp-subtitle">Loading leaderboard...</p>
              ) : (
                <>
                  {Array.isArray(lbData.entries) && lbData.entries.length >= 1 && (
                    <div className="lxp-podium">
                      {[1, 0, 2].map((entryIndex) => {
                        const entry = lbData.entries[entryIndex];
                        if (!entry) return <div key={entryIndex} />;
                        const rank = entry.rank ?? entry.position ?? entryIndex + 1;
                        return (
                          <div key={entry.userId || entry.id || entryIndex} className={`lxp-pod-slot ${rank === 1 ? "first" : ""}`}>
                            <div className="lxp-pod-avatar">{getInitials(entry.name)}</div>
                            <div className="lxp-pod-rank">#{rank}</div>
                            <div className="lxp-pod-name">{entry.name || "Student"}</div>
                            <div className="lxp-pod-meta">{entry.college || entry.major || "Verified student"}</div>
                            <div className="lxp-pod-xp">{fmtXP(entry.xp)} XP</div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="lxp-board-list">
                    {(lbData.entries || []).map((entry, index) => {
                      const rank = entry.rank ?? entry.position ?? index + 1;
                      const isMe = Boolean(
                        entry.isCurrentUser ||
                        entry.userId === user?.id ||
                        entry.id === user?.id
                      );
                      return (
                        <div key={entry.userId || entry.id || `${entry.name}-${index}`} className={`lxp-board-row ${isMe ? "is-me" : ""}`}>
                          <span className="lxp-row-rank">#{rank}</span>
                          <span className="lxp-row-avatar">{getInitials(entry.name)}</span>
                          <div>
                            <div className="lxp-row-name">
                              {entry.name || "Student"}
                              {isMe && <span className="lxp-you-badge">YOU</span>}
                            </div>
                            <div className="lxp-row-meta">
                              {entry.college || entry.major || "Verified student"}
                            </div>
                          </div>
                          <span className="lxp-row-xp">{fmtXP(entry.xp)} XP</span>
                        </div>
                      );
                    })}
                  </div>

                  {(!lbData.entries || lbData.entries.length === 0) && (
                    <p className="lxp-subtitle">No leaderboard entries found.</p>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
