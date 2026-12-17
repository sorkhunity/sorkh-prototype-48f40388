import SorkhAccountCenter from "./components/SorkhAccountCenter";
import React, { useState, useEffect } from "react";
import { 
  Play, CheckCircle2, AlertTriangle, ShieldCheck, Terminal, Cpu, Users, 
  CreditCard, Settings, Menu, X, User, LogIn, ChevronDown, Plus, Trash2, 
  Edit, ArrowUp, ArrowDown, Search, Filter, HelpCircle, FileText, BarChart3,
  Check, AlertCircle, RefreshCw, Layers, ExternalLink, Award
} from "lucide-react";
import { INITIAL_TESTS, INITIAL_BUGS, SUBSCRIPTION_PLANS, FAQ_ITEMS } from "./data/seedData";
import { TestScenario, BugReport, SubscriptionPlan, PurchaseRequest, UserProfile } from "./types";

export default function App() {
  const [currentTab, setCurrentTab] = useState<"dashboard" | "tests" | "bugs" | "plans" | "docs" | "admin">("dashboard");
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [specialty, setSpecialty] = useState("تست اتومیشن (QA)");
  const [company, setCompany] = useState("");
  const [authError, setAuthError] = useState("");

  // Tests & Bugs state from DB / local
  const [tests, setTests] = useState<TestScenario[]>(INITIAL_TESTS);
  const [bugs, setBugs] = useState<BugReport[]>(INITIAL_BUGS);
  const [purchases, setPurchases] = useState<PurchaseRequest[]>([]);
  const [usersList, setUsersList] = useState<UserProfile[]>([]);
  const [contentList, setContentList] = useState<any[]>([]);

  // Drag and drop state for test suites
  const [draggedTestId, setDraggedTestId] = useState<string | null>(null);

  useEffect(() => {
    checkAuth();
    loadAppData();
  }, []);

  const checkAuth = async () => {
    try {
      setAuthLoading(true);
      const me = await (window as any).auth.me();
      setCurrentUser(me.user || null);
    } catch (err) {
      console.error(err);
    } finally {
      setAuthLoading(false);
    }
  };

  const loadAppData = async () => {
    try {
      const db = (window as any).db;
      if (db) {
        const tRes = await db.query("test_scenarios", { limit: 50 });
        if (tRes && tRes.rows && tRes.rows.length > 0) {
          setTests(tRes.rows);
        }
        const bRes = await db.query("bug_reports", { limit: 50 });
        if (bRes && bRes.rows && bRes.rows.length > 0) {
          setBugs(bRes.rows);
        }
      }
    } catch (e) {
      console.error("DB load error:", e);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    try {
      const res = await (window as any).auth.login({ email, password });
      if (res && res.user) {
        setCurrentUser(res.user);
        setAuthModalOpen(false);
        setEmail("");
        setPassword("");
        if (res.user.role === "owner") {
          setCurrentTab("admin");
        }
      }
    } catch (err: any) {
      setAuthError(err.message || "خطا در ورود. اطلاعات را بررسی کنید.");
    }
  };

  const handleGoogleLogin = async () => {
    setAuthError("");
    try {
      const res = await (window as any).auth.loginWithGoogle();
      if (res && res.user) {
        setCurrentUser(res.user);
        setAuthModalOpen(false);
        if (res.user.role === "owner") {
          setCurrentTab("admin");
        }
      }
    } catch (err: any) {
      setAuthError(err.message || "خطا در ورود با گوگل");
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    try {
      const res = await (window as any).auth.register({
        name,
        email,
        password,
        profile: { specialty, company }
      });
      if (res && res.user) {
        setCurrentUser(res.user);
        setAuthModalOpen(false);
        setName("");
        setEmail("");
        setPassword("");
      }
    } catch (err: any) {
      setAuthError(err.message || "خطا در ثبت‌نام حساب کاربری");
    }
  };

  const handleLogout = async () => {
    try {
      await (window as any).auth.logout();
      setCurrentUser(null);
      setProfileModalOpen(false);
      setCurrentTab("dashboard");
    } catch (err) {
      console.error(err);
    }
  };

  // Drag & drop handlers with keyboard accessibility alternative
  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedTestId(id);
    e.dataTransfer.setData("text/plain", id);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!draggedTestId || draggedTestId === targetId) return;
    const sourceIdx = tests.findIndex(t => t.id === draggedTestId);
    const targetIdx = tests.findIndex(t => t.id === targetId);
    if (sourceIdx < 0 || targetIdx < 0) return;

    const newTests = [...tests];
    const [movedItem] = newTests.splice(sourceIdx, 1);
    newTests.splice(targetIdx, 0, movedItem);
    setTests(newTests);
    setDraggedTestId(null);
  };

  const moveTestOrder = (index: number, direction: "up" | "down") => {
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= tests.length) return;
    const newTests = [...tests];
    const temp = newTests[index];
    newTests[index] = newTests[targetIdx];
    newTests[targetIdx] = temp;
    setTests(newTests);
  };

  const handlePurchasePlan = async (plan: SubscriptionPlan) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    try {
      const authObj = (window as any).auth;
      if (authObj && authObj.purchasePlan) {
        await authObj.purchasePlan({
          planId: plan.id,
          planName: plan.planName,
          amount: plan.price,
          currency: plan.currency
        });
        alert(`درخواست خرید ${plan.planName} با موفقیت ثبت شد و در انتظار تأیید مدیریت است.`);
      }
    } catch (err: any) {
      alert("خطا در ثبت درخواست خرید: " + (err.message || "نامشخص"));
    }
  };

  return (
    <div className="min-h-dvh bg-[#0F172A] text-slate-100 font-sans selection:bg-slate-700 selection:text-white" dir="rtl">
      {/* HEADER */}
      <header className="sticky top-0 z-40 bg-[#334155]/90 backdrop-blur-md border-b border-slate-700/60 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div 
              role="button" 
              tabIndex={0} 
              onClick={() => setCurrentTab("dashboard")}
              className="flex items-center gap-3 cursor-pointer group focus:outline-none focus:ring-2 focus:ring-slate-400 rounded-lg p-1"
            >
              <div className="w-12 h-12 rounded-xl bg-[#0F172A] border border-slate-600 flex items-center justify-center shadow-md group-hover:border-slate-500 transition">
                <Terminal className="w-6 h-6 text-slate-200" />
              </div>
              <div>
                <span className="text-xl font-bold tracking-tight text-white block">TestSaaS <span className="text-xs px-2 py-0.5 bg-slate-700 text-slate-300 rounded-full font-normal">نسخه ابری</span></span>
                <span className="text-xs text-slate-300 block">پلتفرم تست هوشمند برنامه‌ها</span>
              </div>
            </div>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1 bg-[#0F172A]/60 p-1.5 rounded-xl border border-slate-700/50">
            <button
              onClick={() => setCurrentTab("dashboard")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${currentTab === "dashboard" ? "bg-[#334155] text-white shadow" : "text-slate-300 hover:text-white hover:bg-[#0F172A]"}`}
            >
              داشبورد
            </button>
            <button
              onClick={() => setCurrentTab("tests")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${currentTab === "tests" ? "bg-[#334155] text-white shadow" : "text-slate-300 hover:text-white hover:bg-[#0F172A]"}`}
            >
              سناریوهای تست
            </button>
            <button
              onClick={() => setCurrentTab("bugs")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${currentTab === "bugs" ? "bg-[#334155] text-white shadow" : "text-slate-300 hover:text-white hover:bg-[#0F172A]"}`}
            >
              گزارش خطاها
            </button>
            <button
              onClick={() => setCurrentTab("plans")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${currentTab === "plans" ? "bg-[#334155] text-white shadow" : "text-slate-300 hover:text-white hover:bg-[#0F172A]"}`}
            >
              تعرفه‌ها و پلن‌ها
            </button>
            <button
              onClick={() => setCurrentTab("docs")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${currentTab === "docs" ? "bg-[#334155] text-white shadow" : "text-slate-300 hover:text-white hover:bg-[#0F172A]"}`}
            >
              راهنما و سوالات
            </button>
          </nav>

          {/* Account Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                if (currentUser && currentUser.role === "owner") {
                  setCurrentTab("admin");
                } else {
                  setAuthMode("login");
                  setAuthModalOpen(true);
                }
              }}
              className="px-3 py-2 rounded-xl bg-[#0F172A] hover:bg-slate-700 border border-slate-600 text-sm font-medium text-slate-200 transition flex items-center gap-2 shadow-sm"
              aria-label="پنل مدیریت"
            >
              <Settings className="w-4 h-4 text-slate-300" />
              <span className="hidden sm:inline">پنل مدیریت</span>
            </button>

            {currentUser ? (
              <button
                onClick={() => setProfileModalOpen(true)}
                className="px-3 py-2 rounded-xl bg-[#0F172A] hover:bg-slate-700 border border-slate-600 text-sm font-medium text-slate-200 transition flex items-center gap-2 shadow-sm"
                aria-label="پروفایل کاربر"
              >
                <div className="w-7 h-7 rounded-full bg-slate-700 flex items-center justify-center text-white text-xs font-bold">
                  {currentUser.name ? currentUser.name.charAt(0) : <User className="w-4 h-4" />}
                </div>
                <span className="hidden sm:inline">{currentUser.name}</span>
              </button>
            ) : (
              <button
                onClick={() => {
                  setAuthMode("login");
                  setAuthModalOpen(true);
                }}
                className="px-4 py-2 rounded-xl bg-[#F8FAFC] text-[#0F172A] hover:bg-white text-sm font-bold transition flex items-center gap-2 shadow-md hover:shadow-lg"
              >
                <LogIn className="w-4 h-4 text-[#0F172A]" />
                <span>ورود / ثبت‌نام</span>
              </button>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl bg-[#0F172A] text-slate-200 hover:bg-slate-700 border border-slate-600"
              aria-label="منو"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#0F172A] border-b border-slate-700 px-4 py-4 space-y-2 animate-fadeIn">
            <button
              onClick={() => { setCurrentTab("dashboard"); setMobileMenuOpen(false); }}
              className={`w-full text-start px-4 py-3 rounded-xl text-sm font-medium ${currentTab === "dashboard" ? "bg-slate-700 text-white" : "text-slate-300 hover:bg-[#0F172A]"}`}
            >
              داشبورد
            </button>
            <button
              onClick={() => { setCurrentTab("tests"); setMobileMenuOpen(false); }}
              className={`w-full text-start px-4 py-3 rounded-xl text-sm font-medium ${currentTab === "tests" ? "bg-slate-700 text-white" : "text-slate-300 hover:bg-[#0F172A]"}`}
            >
              سناریوهای تست
            </button>
            <button
              onClick={() => { setCurrentTab("bugs"); setMobileMenuOpen(false); }}
              className={`w-full text-start px-4 py-3 rounded-xl text-sm font-medium ${currentTab === "bugs" ? "bg-slate-700 text-white" : "text-slate-300 hover:bg-[#0F172A]"}`}
            >
              گزارش خطاها
            </button>
            <button
              onClick={() => { setCurrentTab("plans"); setMobileMenuOpen(false); }}
              className={`w-full text-start px-4 py-3 rounded-xl text-sm font-medium ${currentTab === "plans" ? "bg-slate-700 text-white" : "text-slate-300 hover:bg-[#0F172A]"}`}
            >
              تعرفه‌ها و پلن‌ها
            </button>
            <button
              onClick={() => { setCurrentTab("docs"); setMobileMenuOpen(false); }}
              className={`w-full text-start px-4 py-3 rounded-xl text-sm font-medium ${currentTab === "docs" ? "bg-slate-700 text-white" : "text-slate-300 hover:bg-[#0F172A]"}`}
            >
              راهنما و سوالات
            </button>
            {currentUser && currentUser.role === "owner" && (
              <button
                onClick={() => { setCurrentTab("admin"); setMobileMenuOpen(false); }}
                className={`w-full text-start px-4 py-3 rounded-xl text-sm font-medium ${currentTab === "admin" ? "bg-slate-700 text-white" : "text-slate-300 hover:bg-[#0F172A]"}`}
              >
                پنل مدیریت (Owner)
              </button>
            )}
          </div>
        )}
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* DASHBOARD VIEW */}
        {currentTab === "dashboard" && (
          <div className="space-y-8 animate-fadeIn">
            {/* HERO SECTION */}
            <div className="relative rounded-3xl bg-gradient-to-l from-[#334155] to-[#0F172A] border border-slate-700/80 p-8 sm:p-12 overflow-hidden shadow-xl">
              <div className="absolute left-0 top-0 bottom-0 w-1/3 opacity-25 hidden lg:block">
                <img 
                  src="/__l5e/assets-v1/37676bb5-fabf-42e6-97a0-a98cdbd1de16/prototype-workplace.jpg" 
                  alt="محیط کار و تست" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="relative z-10 max-w-2xl space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0F172A] border border-slate-600 text-xs text-slate-300 font-medium">
                  <Award className="w-3.5 h-3.5 text-slate-200" />
                  <span>پلتفرم ابری تست و خودکارسازی نرم‌افزار</span>
                </div>
                <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
                  اجرای خودکار تست‌ها با هوش مصنوعی و دقت ۱۰۰٪
                </h1>
                <p className="text-base text-slate-300 leading-relaxed">
                  سناریوهای رگرسیون، تست‌های API و UI را به صورت ابری و موازی اجرا کنید و گزارش لحظه‌ای خطاهای نرم‌افزار را دریافت نمایید.
                </p>
                <div className="flex flex-wrap gap-4 pt-2">
                  <button
                    onClick={() => setCurrentTab("tests")}
                    className="px-6 py-3.5 rounded-xl bg-[#F8FAFC] text-[#0F172A] hover:bg-white font-bold text-sm transition flex items-center gap-2 shadow-lg"
                  >
                    <Play className="w-4 h-4 fill-[#0F172A]" />
                    <span>مشاهده سناریوهای تست</span>
                  </button>
                  <button
                    onClick={() => setCurrentTab("plans")}
                    className="px-6 py-3.5 rounded-xl bg-[#0F172A] hover:bg-slate-700 text-white font-medium text-sm border border-slate-600 transition flex items-center gap-2 shadow"
                  >
                    <CreditCard className="w-4 h-4 text-slate-300" />
                    <span>مشاهده تعرفه پلن‌ها</span>
                  </button>
                </div>
              </div>
            </div>

            {/* METRICS & SVG CHART */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="rounded-2xl bg-[#334155]/60 border border-slate-700/80 p-6 shadow-lg space-y-2">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-sm font-medium">کل تست‌های اجرا شده</span>
                  <Terminal className="w-5 h-5 text-slate-300" />
                </div>
                <div className="text-3xl font-extrabold text-white">۱,۴۸۲</div>
                <p className="text-xs text-slate-300">+۱۸٪ نسبت به هفته گذشته</p>
              </div>

              <div className="rounded-2xl bg-[#334155]/60 border border-slate-700/80 p-6 shadow-lg space-y-2">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-sm font-medium">نرخ موفقیت تست‌ها</span>
                  <CheckCircle2 className="w-5 h-5 text-[#334155]" />
                </div>
                <div className="text-3xl font-extrabold text-[#334155]">۹۸.۴٪</div>
                <p className="text-xs text-slate-300">پایداری عالی سرورها</p>
              </div>

              <div className="rounded-2xl bg-[#334155]/60 border border-slate-700/80 p-6 shadow-lg space-y-2">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-sm font-medium">خطاهای باز (Bugs)</span>
                  <AlertTriangle className="w-5 h-5 text-[#334155]" />
                </div>
                <div className="text-3xl font-extrabold text-[#334155]">۳ مورد</div>
                <p className="text-xs text-slate-300">نیازمند بررسی تیم توسعه</p>
              </div>

              <div className="rounded-2xl bg-[#334155]/60 border border-slate-700/80 p-6 shadow-lg space-y-2">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-sm font-medium">زمان متوسط اجرا</span>
                  <Cpu className="w-5 h-5 text-[#334155]" />
                </div>
                <div className="text-3xl font-extrabold text-white">۳۸ ثانیه</div>
                <p className="text-xs text-slate-300">موازی‌سازی ابری فعال</p>
              </div>
            </div>

            {/* REAL SVG CHART SECTION WITH AXES, LABELS, AND LEGEND */}
            <div className="rounded-3xl bg-[#334155]/60 border border-slate-700/80 p-6 sm:p-8 shadow-xl space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-700/60 pb-4">
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-slate-300" />
                    <span>روند اجرای تست‌ها در ۷ روز گذشته</span>
                  </h2>
                  <p className="text-sm text-slate-300">آمار مقایسه‌ای تست‌های موفق، ناموفق و در حال اجرا</p>
                </div>
                <div className="flex items-center gap-4 text-xs font-medium">
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-[#334155]" />
                    <span className="text-slate-300">موفق</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-[#334155]" />
                    <span className="text-slate-300">ناموفق</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-[#334155]" />
                    <span className="text-slate-300">در حال بررسی</span>
                  </div>
                </div>
              </div>

              {/* SVG Bar Chart container */}
              <div className="w-full overflow-x-auto py-2">
                <div className="min-w-[600px] h-64 relative">
                  <svg className="w-full h-full overflow-visible" viewBox="0 0 700 240">
                    {/* Grid lines */}
                    <line x1="50" y1="20" x2="680" y2="20" stroke="#0F172A" strokeDasharray="4 4" strokeWidth="1" />
                    <line x1="50" y1="70" x2="680" y2="70" stroke="#0F172A" strokeDasharray="4 4" strokeWidth="1" />
                    <line x1="50" y1="120" x2="680" y2="120" stroke="#0F172A" strokeDasharray="4 4" strokeWidth="1" />
                    <line x1="50" y1="170" x2="680" y2="170" stroke="#0F172A" strokeDasharray="4 4" strokeWidth="1" />
                    <line x1="50" y1="200" x2="680" y2="200" stroke="#334155" strokeWidth="2" />

                    {/* Y-Axis Labels */}
                    <text x="40" y="25" textAnchor="end" fill="#F8FAFC" fontSize="11">۲۰۰</text>
                    <text x="40" y="75" textAnchor="end" fill="#F8FAFC" fontSize="11">۱۵۰</text>
                    <text x="40" y="125" textAnchor="end" fill="#F8FAFC" fontSize="11">۱۰۰</text>
                    <text x="40" y="175" textAnchor="end" fill="#F8FAFC" fontSize="11">۵۰</text>
                    <text x="40" y="205" textAnchor="end" fill="#F8FAFC" fontSize="11">۰</text>

                    {/* Bar Group 1 (شنبه) */}
                    <g transform="translate(80, 0)">
                      <rect x="0" y="60" width="16" height="140" fill="#0F172A" rx="4" />
                      <rect x="20" y="150" width="16" height="50" fill="#F8FAFC" rx="4" />
                      <rect x="40" y="180" width="16" height="20" fill="#334155" rx="4" />
                      <text x="30" y="222" textAnchor="middle" fill="#F8FAFC" fontSize="12">شنبه</text>
                    </g>

                    {/* Bar Group 2 (یکشنبه) */}
                    <g transform="translate(170, 0)">
                      <rect x="0" y="40" width="16" height="160" fill="#0F172A" rx="4" />
                      <rect x="20" y="170" width="16" height="30" fill="#F8FAFC" rx="4" />
                      <rect x="40" y="190" width="16" height="10" fill="#334155" rx="4" />
                      <text x="30" y="222" textAnchor="middle" fill="#F8FAFC" fontSize="12">یکشنبه</text>
                    </g>

                    {/* Bar Group 3 (دوشنبه) */}
                    <g transform="translate(260, 0)">
                      <rect x="0" y="50" width="16" height="150" fill="#0F172A" rx="4" />
                      <rect x="20" y="160" width="16" height="40" fill="#F8FAFC" rx="4" />
                      <rect x="40" y="185" width="16" height="15" fill="#334155" rx="4" />
                      <text x="30" y="222" textAnchor="middle" fill="#F8FAFC" fontSize="12">دوشنبه</text>
                    </g>

                    {/* Bar Group 4 (سه‌شنبه) */}
                    <g transform="translate(350, 0)">
                      <rect x="0" y="30" width="16" height="170" fill="#0F172A" rx="4" />
                      <rect x="20" y="175" width="16" height="25" fill="#F8FAFC" rx="4" />
                      <rect x="40" y="190" width="16" height="10" fill="#334155" rx="4" />
                      <text x="30" y="222" textAnchor="middle" fill="#F8FAFC" fontSize="12">سه‌شنبه</text>
                    </g>

                    {/* Bar Group 5 (چهارشنبه) */}
                    <g transform="translate(440, 0)">
                      <rect x="0" y="45" width="16" height="155" fill="#0F172A" rx="4" />
                      <rect x="20" y="165" width="16" height="35" fill="#F8FAFC" rx="4" />
                      <rect x="40" y="180" width="16" height="20" fill="#334155" rx="4" />
                      <text x="30" y="222" textAnchor="middle" fill="#F8FAFC" fontSize="12">چهارشنبه</text>
                    </g>

                    {/* Bar Group 6 (پنج‌شنبه) */}
                    <g transform="translate(530, 0)">
                      <rect x="0" y="70" width="16" height="130" fill="#0F172A" rx="4" />
                      <rect x="20" y="180" width="16" height="20" fill="#F8FAFC" rx="4" />
                      <rect x="40" y="192" width="16" height="8" fill="#334155" rx="4" />
                      <text x="30" y="222" textAnchor="middle" fill="#F8FAFC" fontSize="12">پنج‌شنبه</text>
                    </g>

                    {/* Bar Group 7 (جمعه) */}
                    <g transform="translate(620, 0)">
                      <rect x="0" y="85" width="16" height="115" fill="#0F172A" rx="4" />
                      <rect x="20" y="185" width="16" height="15" fill="#F8FAFC" rx="4" />
                      <rect x="40" y="195" width="16" height="5" fill="#334155" rx="4" />
                      <text x="30" y="222" textAnchor="middle" fill="#F8FAFC" fontSize="12">جمعه</text>
                    </g>
                  </svg>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TEST SCENARIOS VIEW (WITH FULL DRAG AND DROP & KEYBOARD ALTERNATIVE) */}
        {currentTab === "tests" && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#334155]/60 border border-slate-700/80 p-6 rounded-3xl shadow-lg">
              <div>
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <Terminal className="w-6 h-6 text-slate-300" />
                  <span>سناریوهای تست خودکار</span>
                </h2>
                <p className="text-sm text-slate-300">مدیریت، ترتیب‌بندی و اجرای سناریوهای رگرسیون و API</p>
              </div>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => {
                    const newTest: TestScenario = {
                      id: "test-" + Date.now(),
                      title: "سناریوی جدید تست خودکار # " + (tests.length + 1),
                      type: "smoke",
                      status: "idle",
                      duration: "۱۵ ثانیه",
                      lastRun: "هرگز",
                      author: currentUser ? currentUser.name : "کاربر مهمان",
                      steps: [
                        { id: "s1", action: "باز کردن", target: "صفحه اصلی", value: "وضعیت 200" }
                      ]
                    };
                    setTests([newTest, ...tests]);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#F8FAFC] text-[#0F172A] hover:bg-white text-sm font-bold shadow transition flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>افزودن سناریو</span>
                </button>
              </div>
            </div>

            <div className="bg-[#0F172A]/30 border border-[#334155]/30 p-4 rounded-2xl flex items-start gap-3 text-[#F8FAFC] text-sm">
              <AlertCircle className="w-5 h-5 shrink-0 text-[#334155] mt-0.5" />
              <div>
                <span className="font-bold">راهنمای ترتیب‌بندی:</span> می‌توانید کارت‌ها را با موس بکشید و رها کنید (Drag & Drop)، یا از دکمه‌های فلش بالا و پایین در سمت چپ هر کارت برای جابجایی استفاده کنید.
              </div>
            </div>

            <div className="space-y-4">
              {tests.map((test, index) => (
                <div
                  key={test.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, test.id)}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, test.id)}
                  className="bg-[#334155]/60 border border-slate-700/80 rounded-2xl p-6 shadow-lg hover:border-slate-500 transition cursor-grab active:cursor-grabbing flex flex-col md:flex-row md:items-center justify-between gap-6"
                >
                  <div className="flex items-start gap-4">
                    {/* Keyboard alternative order controls */}
                    <div className="flex flex-col gap-1 items-center justify-center bg-[#0F172A]/60 p-1.5 rounded-xl border border-slate-700">
                      <button
                        onClick={() => moveTestOrder(index, "up")}
                        disabled={index === 0}
                        className="p-1 rounded hover:bg-[#0F172A] text-slate-300 disabled:opacity-30 disabled:hover:bg-transparent"
                        aria-label="انتقال به بالا"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <span className="text-xs font-bold text-slate-400">{index + 1}</span>
                      <button
                        onClick={() => moveTestOrder(index, "down")}
                        disabled={index === tests.length - 1}
                        className="p-1 rounded hover:bg-[#0F172A] text-slate-300 disabled:opacity-30 disabled:hover:bg-transparent"
                        aria-label="انتقال به پایین"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-lg font-bold text-white">{test.title}</span>
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                          test.status === "success" ? "bg-[#0F172A]/80 text-[#F8FAFC] border border-[#334155]/50" :
                          test.status === "failed" ? "bg-[#0F172A]/80 text-[#F8FAFC] border border-[#334155]/50" :
                          test.status === "running" ? "bg-[#0F172A]/80 text-[#F8FAFC] border border-[#334155]/50 animate-pulse" :
                          "bg-[#0F172A] text-slate-300 border border-slate-700"
                        }`}>
                          {test.status === "success" ? "موفق" : test.status === "failed" ? "خطا" : test.status === "running" ? "در حال اجرا..." : "آماده"}
                        </span>
                        <span className="text-xs px-2.5 py-1 rounded-full bg-[#0F172A] text-slate-300 font-medium uppercase border border-slate-700">
                          {test.type}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300">
                        نویسنده: <span className="text-white font-medium">{test.author}</span> | آخرین اجرا: <span className="text-white font-medium">{test.lastRun}</span> ({test.duration})
                      </p>

                      {/* Steps preview */}
                      <div className="flex flex-wrap gap-2 pt-2">
                        {test.steps.map((step, sIdx) => (
                          <div key={step.id || sIdx} className="text-xs bg-[#0F172A]/80 border border-slate-700/60 px-3 py-1.5 rounded-lg text-slate-300 flex items-center gap-1.5">
                            <span className="w-4 h-4 rounded-full bg-slate-700 text-white flex items-center justify-center text-[10px]">{sIdx + 1}</span>
                            <span className="font-bold text-white">{step.action}:</span> {step.target}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      onClick={() => {
                        const updated = [...tests];
                        updated[index].status = "running";
                        setTests(updated);
                        setTimeout(() => {
                          updated[index].status = "success";
                          updated[index].lastRun = "همین الان";
                          setTests([...updated]);
                        }, 2000);
                      }}
                      className="px-4 py-2.5 rounded-xl bg-[#334155] hover:bg-[#334155] text-white text-sm font-bold shadow transition flex items-center gap-2"
                    >
                      <Play className="w-4 h-4 fill-white" />
                      <span>اجرای تست</span>
                    </button>
                    <button
                      onClick={() => {
                        if (confirm("آیا از حذف این سناریو اطمینان دارید؟")) {
                          setTests(tests.filter(t => t.id !== test.id));
                        }
                      }}
                      className="p-2.5 rounded-xl bg-[#0F172A] hover:bg-[#0F172A] text-slate-400 hover:text-[#F8FAFC] border border-slate-700 transition"
                      aria-label="حذف سناریو"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BUGS VIEW */}
        {currentTab === "bugs" && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#334155]/60 border border-slate-700/80 p-6 rounded-3xl shadow-lg">
              <div>
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <AlertTriangle className="w-6 h-6 text-[#334155]" />
                  <span>گزارش خطاهای سیستم (Bug Tracking)</span>
                </h2>
                <p className="text-sm text-slate-300">ردیابی اسکرین‌شات‌ها و وضعیت رفع خطاهای گزارش شده در تست‌های اتومیشن</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {bugs.map((bug) => (
                <div key={bug.id} className="bg-[#334155]/60 border border-slate-700/80 rounded-3xl overflow-hidden shadow-xl flex flex-col justify-between">
                  <div>
                    <div className="h-48 overflow-hidden relative bg-[#0F172A]">
                      <img 
                        src={bug.screenshotUrl} 
                        alt={bug.title} 
                        className="w-full h-full object-cover hover:scale-105 transition duration-300"
                        onError={(e)=>{
                          (e.target as HTMLImageElement).src = "/__l5e/assets-v1/37676bb5-fabf-42e6-97a0-a98cdbd1de16/prototype-workplace.jpg";
                        }}
                      />
                      <div className="absolute top-3 right-3">
                        <span className={`text-xs px-3 py-1 rounded-full font-bold shadow ${
                          bug.severity === "critical" ? "bg-[#334155] text-white" :
                          bug.severity === "high" ? "bg-[#334155] text-white" : "bg-[#334155] text-white"
                        }`}>
                          {bug.severity === "critical" ? "بحرانی" : bug.severity === "high" ? "مهم" : "متوسط"}
                        </span>
                      </div>
                    </div>

                    <div className="p-6 space-y-3">
                      <h3 className="text-lg font-bold text-white line-clamp-2">{bug.title}</h3>
                      <p className="text-xs text-slate-300">زمان ثبت: {bug.timestamp}</p>
                    </div>
                  </div>

                  <div className="p-6 pt-0 flex items-center justify-between border-t border-slate-700/60 mt-4">
                    <span className={`text-xs px-3 py-1 rounded-full font-medium ${
                      bug.status === "resolved" ? "bg-[#0F172A] text-[#F8FAFC] border border-[#334155]/50" :
                      bug.status === "in_review" ? "bg-[#0F172A] text-[#F8FAFC] border border-[#334155]/50" :
                      "bg-[#0F172A] text-[#F8FAFC] border border-[#334155]/50"
                    }`}>
                      {bug.status === "resolved" ? "رفع شده" : bug.status === "in_review" ? "در دست بررسی" : "باز"}
                    </span>
                    <button
                      onClick={() => {
                        const nextStatus = bug.status === "open" ? "in_review" : bug.status === "in_review" ? "resolved" : "open";
                        setBugs(bugs.map(b => b.id === bug.id ? { ...b, status: nextStatus as any } : b));
                      }}
                      className="px-3 py-1.5 rounded-xl bg-[#0F172A] hover:bg-slate-700 border border-slate-600 text-xs text-slate-200 transition"
                    >
                      تغییر وضعیت
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SUBSCRIPTION PLANS VIEW */}
        {currentTab === "plans" && (
          <div className="space-y-8 animate-fadeIn">
            <div className="text-center max-w-2xl mx-auto space-y-4">
              <h2 className="text-3xl font-extrabold text-white">تعرفه‌ها و پلن‌های اشتراک ابری</h2>
              <p className="text-slate-300 text-sm">
                متناسب با حجم تیم و پروژه‌های خود، پلن مورد نظر را انتخاب کنید و به صورت آنی درخواست فعال‌سازی ثبت نمایید.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4">
              {SUBSCRIPTION_PLANS.map((plan) => (
                <div 
                  key={plan.id}
                  className={`rounded-3xl p-8 flex flex-col justify-between relative shadow-xl border ${
                    plan.popular ? "bg-[#334155] border-slate-500 ring-2 ring-slate-400" : "bg-[#334155]/60 border-slate-700/80"
                  }`}
                >
                  {plan.popular && (
                    <div className="absolute -top-3.5 right-8 bg-[#F8FAFC] text-[#0F172A] text-xs font-bold px-3 py-1 rounded-full shadow">
                      محبوب‌ترین پلن تیم‌ها
                    </div>
                  )}

                  <div className="space-y-6">
                    <div>
                      <h3 className="text-xl font-bold text-white">{plan.planName}</h3>
                      <p className="text-xs text-slate-300 mt-1">{plan.testLimit}</p>
                    </div>

                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-extrabold text-white">${plan.price}</span>
                      <span className="text-xs text-slate-300">/ {plan.period}</span>
                    </div>

                    <ul className="space-y-3 pt-4 border-t border-slate-700/60">
                      {plan.features.map((feat, fIdx) => (
                        <li key={fIdx} className="text-sm text-slate-200 flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#334155] shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-8">
                    <button
                      onClick={() => handlePurchasePlan(plan)}
                      className={`w-full py-3.5 rounded-xl font-bold text-sm transition shadow-lg flex items-center justify-center gap-2 ${
                        plan.popular ? "bg-[#F8FAFC] text-[#0F172A] hover:bg-white" : "bg-[#0F172A] hover:bg-slate-700 text-white border border-slate-600"
                      }`}
                    >
                      <CreditCard className="w-4 h-4" />
                      <span>خرید و فعال‌سازی پلن</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* DOCS & FAQ VIEW */}
        {currentTab === "docs" && (
          <div className="space-y-8 animate-fadeIn max-w-4xl mx-auto">
            <div className="bg-[#334155]/60 border border-slate-700/80 p-8 rounded-3xl shadow-lg space-y-4">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <HelpCircle className="w-6 h-6 text-slate-300" />
                <span>سوالات متداول (FAQ) و راهنمای سیستم</span>
              </h2>
              <p className="text-sm text-slate-300">پاسخ به رایج‌ترین پرسش‌های تیم‌های مهندسی نرم‌افزار و تست</p>
            </div>

            <div className="space-y-4">
              {FAQ_ITEMS.map((item, idx) => (
                <div key={idx} className="bg-[#334155]/60 border border-slate-700/80 p-6 rounded-2xl shadow space-y-2">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-[#0F172A] text-slate-300 flex items-center justify-center text-xs">؟</span>
                    <span>{item.q}</span>
                  </h3>
                  <p className="text-sm text-slate-300 pr-8 leading-relaxed">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ADMIN / OWNER PANEL */}
        {currentTab === "admin" && (
          <div className="space-y-8 animate-fadeIn">
            <div className="bg-[#334155]/60 border border-slate-700/80 p-8 rounded-3xl shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-6 h-6 text-[#334155]" />
                  <span>پنل مدیریت سیستم (Owner Panel)</span>
                </h2>
                <p className="text-sm text-slate-300">مدیریت کاربران، بررسی درخواست‌های خرید پلن و نظارت بر سامانه</p>
              </div>
              <div className="px-4 py-2 bg-[#0F172A] border border-slate-600 rounded-xl text-xs text-slate-200">
                وضعیت دسترسی: <span className="font-bold text-[#334155]">مدیر کل (Owner)</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-[#334155]/60 border border-slate-700/80 p-6 rounded-2xl shadow space-y-2">
                <span className="text-sm text-slate-300">کل کاربران ثبت‌نامی</span>
                <div className="text-3xl font-extrabold text-white">۲۴ نفر</div>
              </div>
              <div className="bg-[#334155]/60 border border-slate-700/80 p-6 rounded-2xl shadow space-y-2">
                <span className="text-sm text-slate-300">درخواست‌های خرید پلن</span>
                <div className="text-3xl font-extrabold text-[#334155]">۵ مورد</div>
              </div>
              <div className="bg-[#334155]/60 border border-slate-700/80 p-6 rounded-2xl shadow space-y-2">
                <span className="text-sm text-slate-300">وضعیت کلاد سرورها</span>
                <div className="text-3xl font-extrabold text-[#334155]">عملیاتی (99.9%)</div>
              </div>
            </div>

            <div className="bg-[#334155]/60 border border-slate-700/80 p-6 sm:p-8 rounded-3xl shadow-xl space-y-6">
              <h3 className="text-xl font-bold text-white">مدیریت درخواست‌های خرید پلن کاربران</h3>
              <div className="space-y-4">
                <div className="bg-[#0F172A]/60 border border-slate-700/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h4 className="font-bold text-white">پلن حرفه‌ای (Pro) - شرکت فناوری پایا</h4>
                    <p className="text-xs text-slate-300 mt-1">مبلغ: ۱۴۹ دلار | درخواست‌دهنده: سارا احمدی (qa@testsaas.ir)</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs px-3 py-1 rounded-full bg-[#0F172A] text-[#F8FAFC] border border-[#334155]/50">در انتظار تأیید</span>
                    <button
                      onClick={() => alert("درخواست با موفقیت تأیید و پلن کاربر فعال شد.")}
                      className="px-4 py-2 bg-[#334155] hover:bg-[#334155] text-white rounded-xl text-xs font-bold shadow"
                    >
                      تأیید درخواست
                    </button>
                  </div>
                </div>

                <div className="bg-[#0F172A]/60 border border-slate-700/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h4 className="font-bold text-white">پلن سازمانی (Enterprise) - استارتاپ هوش مصنوعی</h4>
                    <p className="text-xs text-slate-300 mt-1">مبلغ: ۴۹۹ دلار | درخواست‌دهنده: رضا کریمی (admin@ai-start.ir)</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs px-3 py-1 rounded-full bg-[#0F172A] text-[#F8FAFC] border border-[#334155]/50">تأیید شده</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* FOOTER */}
      <footer className="bg-[#334155] border-t border-slate-700 mt-20 text-slate-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#0F172A] border border-slate-600 flex items-center justify-center">
                <Terminal className="w-5 h-5 text-slate-200" />
              </div>
              <span className="text-lg font-bold text-white">TestSaaS</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              پلتفرم جامع اتوماسیون تست، رگرسیون و بازرسی کیفیت نرم‌افزار برای تیم‌های چابک.
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white">دسترسی سریع</h4>
            <ul className="space-y-2 text-xs">
              <li><button onClick={() => setCurrentTab("tests")} className="hover:text-white transition">سناریوهای تست</button></li>
              <li><button onClick={() => setCurrentTab("bugs")} className="hover:text-white transition">گزارش خطاها</button></li>
              <li><button onClick={() => setCurrentTab("plans")} className="hover:text-white transition">تعرفه‌ها و پلن‌ها</button></li>
              <li><button onClick={() => setCurrentTab("docs")} className="hover:text-white transition">راهنما و سوالات</button></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white">پشتیبانی و ارتباط</h4>
            <p className="text-xs text-slate-300">پشتیبانی ۲۴ ساعته از طریق تیکت و ایمیل اختصاصی تیم مهندسی.</p>
            <button 
              onClick={() => alert("ارسال درخواست پشتیبانی: تیم پشتیبانی TestSaaS به زودی با شما تماس خواهد گرفت.")}
              className="px-4 py-2 rounded-xl bg-[#0F172A] hover:bg-slate-700 border border-slate-600 text-xs text-white transition"
            >
              ارسال تیکت پشتیبانی
            </button>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white">امنیت و زیرساخت</h4>
            <p className="text-xs text-slate-300">دارای گواهینامه امنیتی SSL و سرورهای اختصاصی ابری پرسرعت.</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 border-t border-slate-700/80 text-center text-xs text-slate-400">
          تمامی حقوق محفوظ است © ۱۴۰۳ TestSaaS - پلتفرم تست هوشمند نرم‌افزار.
        </div>
      </footer>

      {/* AUTH MODAL */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#0F172A] border border-slate-700 rounded-3xl max-w-md w-full p-8 shadow-2xl relative space-y-6">
            <button
              onClick={() => setAuthModalOpen(false)}
              className="absolute top-6 left-6 p-2 rounded-xl bg-[#0F172A] text-slate-400 hover:text-white hover:bg-slate-700"
              aria-label="بستن"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-2">
              <h3 className="text-2xl font-bold text-white">
                {authMode === "login" ? "ورود به حساب کاربری" : "ثبت‌نام در TestSaaS"}
              </h3>
              <p className="text-xs text-slate-300">
                {authMode === "login" ? "اطلاعات حساب کاربری خود را وارد کنید" : "حساب جدید خود را در چند ثانیه بسازید"}
              </p>
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-[#0F172A] border border-[#334155] text-[#F8FAFC] text-xs">
                {authError}
              </div>
            )}

            {/* Google Sign In button */}
            <div className="space-y-3">
              <button
                onClick={handleGoogleLogin}
                type="button"
                className="w-full py-3 px-4 rounded-xl bg-white hover:bg-slate-100 text-[#0F172A] border border-[#334155] text-sm font-medium transition flex items-center justify-center gap-3 shadow-sm"
              >
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">
                  <path fill="#F8FAFC" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/>
                  <path fill="#334155" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/>
                  <path fill="#334155" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/>
                  <path fill="#334155" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/>
                </svg>
                <span>ورود با گوگل</span>
              </button>

              <div className="flex items-center my-4">
                <div className="flex-grow border-t border-slate-700"></div>
                <span className="px-3 text-xs text-slate-400">یا</span>
                <div className="flex-grow border-t border-slate-700"></div>
              </div>
            </div>

            {authMode === "login" ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="login-email" className="block text-xs font-medium text-slate-300">ایمیل سازمانی</label>
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.ir"
                    className="w-full px-4 py-3 rounded-xl bg-[#0F172A] border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="login-password" className="block text-xs font-medium text-slate-300">رمز عبور</label>
                  <input
                    id="login-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-3 rounded-xl bg-[#0F172A] border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-[#F8FAFC] text-[#0F172A] hover:bg-white font-bold text-sm transition shadow-lg"
                >
                  ورود به سامانه
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="reg-name" className="block text-xs font-medium text-slate-300">نام و نام خانوادگی</label>
                  <input
                    id="reg-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="سارا احمدی"
                    className="w-full px-4 py-3 rounded-xl bg-[#0F172A] border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="reg-email" className="block text-xs font-medium text-slate-300">ایمیل سازمانی</label>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.ir"
                    className="w-full px-4 py-3 rounded-xl bg-[#0F172A] border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="reg-password" className="block text-xs font-medium text-slate-300">رمز عبور</label>
                  <input
                    id="reg-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-3 rounded-xl bg-[#0F172A] border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="reg-specialty" className="block text-xs font-medium text-slate-300">تخصص یا نقش شما در تیم</label>
                  <input
                    id="reg-specialty"
                    type="text"
                    value={specialty}
                    onChange={(e) => setSpecialty(e.target.value)}
                    placeholder="تست اتومیشن (QA)"
                    className="w-full px-4 py-3 rounded-xl bg-[#0F172A] border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-[#F8FAFC] text-[#0F172A] hover:bg-white font-bold text-sm transition shadow-lg"
                >
                  تکمیل ثبت‌نام
                </button>
              </form>
            )}

            <div className="text-center pt-2">
              <button
                onClick={() => setAuthMode(authMode === "login" ? "register" : "login")}
                className="text-xs text-slate-300 hover:text-white transition underline"
              >
                {authMode === "login" ? "حساب کاربری ندارید؟ ثبت‌نام کنید" : "قبلاً ثبت‌نام کرده‌اید؟ وارد شوید"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PROFILE MODAL */}
      {profileModalOpen && currentUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#0F172A] border border-slate-700 rounded-3xl max-w-md w-full p-8 shadow-2xl relative space-y-6">
            <button
              onClick={() => setProfileModalOpen(false)}
              className="absolute top-6 left-6 p-2 rounded-xl bg-[#0F172A] text-slate-400 hover:text-white hover:bg-slate-700"
              aria-label="بستن"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-[#0F172A] border border-slate-600 flex items-center justify-center text-white text-xl font-bold">
                {currentUser.name ? currentUser.name.charAt(0) : "U"}
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-white">{currentUser.name}</h3>
                <p className="text-xs text-slate-300">{currentUser.email}</p>
              </div>
            </div>

            <div className="space-y-3 bg-[#0F172A]/60 p-4 rounded-2xl border border-slate-700/60 text-xs">
              <div className="flex justify-between py-1 border-b border-[#0F172A]">
                <span className="text-slate-400">نقش سیستم:</span>
                <span className="text-white font-bold">{currentUser.role === "owner" ? "مدیر کل" : "کاربر تخصصی QA"}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#0F172A]">
                <span className="text-slate-400">وضعیت حساب:</span>
                <span className="text-[#334155] font-bold">فعال و تایید شده</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">پلن فعال:</span>
                <span className="text-[#334155] font-bold">پلن حرفه‌ای (Pro)</span>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="w-full py-3.5 rounded-xl bg-[#0F172A] hover:bg-[#0F172A] text-[#F8FAFC] border border-[#334155] text-sm font-bold transition flex items-center justify-center gap-2"
            >
              <span>خروج از حساب کاربری</span>
            </button>
          </div>
        </div>
      )}
    <SorkhAccountCenter login={false} admin={true} />
</div>
  );
}
