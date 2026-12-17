// Sorkh account centre: tested sign-in, registration, Google sign-in and owner panel wired to the built-in auth API.
// Installed by the platform when a build leaves the header's account buttons without working screens.
import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";

type Account = { id: string; name: string; email: string; role: string; status: string; profile?: Record<string, unknown>; plan?: { name: string; status: string }; needsProfile?: boolean; created_at?: string };
type Purchase = { id: string; plan_name: string; amount: number; currency: string; status: string; created_at: string; user?: { name: string; email: string } | null };
type Content = { id: string; kind: string; title: string; body?: string; status: string; mediaUrl?: string | null };
type Props = { login?: boolean; admin?: boolean };

// The platform provides the server-backed account API as a global.
declare const auth: any;
const failure = (e: unknown) => (e instanceof Error && e.message ? e.message : "انجام نشد؛ دوباره تلاش کنید.");
const day = (v?: string) => (v ? new Date(v).toLocaleDateString("fa-IR") : "—");
const PLAN: Record<string, string> = { pending: "در انتظار تأیید مدیر", approved: "تأییدشده", rejected: "ردشده", cancelled: "لغوشده" };
const field = "w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-900 outline-none focus-visible:ring-2 focus-visible:ring-neutral-900";
const primary = "w-full rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-neutral-700 disabled:opacity-60";
const ghost = "rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-medium text-neutral-800 transition hover:bg-neutral-100 disabled:opacity-60";

function GoogleButton({ busy, onClick }: { busy: boolean; onClick: () => void }) {
  return (
    <button type="button" disabled={busy} onClick={onClick} className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#747775] bg-[#FFFFFF] px-4 py-2.5 text-sm font-medium text-[#1F1F1F] transition hover:bg-neutral-50 disabled:opacity-60">
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
      ورود با گوگل
    </button>
  );
}

function Shell({ title = [], wide, onClose, children }: { title: string; wide?: boolean; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose?.(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div data-sorkh-account dir="rtl" className="fixed inset-0 z-[9999] flex items-start justify-center overflow-y-auto bg-black/60 p-4 sm:items-center">
      <div role="dialog" aria-modal="true" aria-label={title} className={"w-full rounded-2xl bg-white p-5 text-right text-neutral-900 shadow-2xl sm:p-6 " + (wide ? "max-w-4xl" : "max-w-md")}>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-black text-neutral-900">{title}</h2>
          <button type="button" aria-label="بستن" onClick={onClose} className={ghost}>بستن</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Notice({ text, ok }: { text: string; ok?: boolean }) {
  return text ? <p role="status" className={"rounded-xl px-3 py-2 text-xs " + (ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700")}>{text}</p> : null;
}

function AuthDialog({ start, ownerOnly, onClose, onOwner }: { start: "login" | "register"; ownerOnly: boolean; onClose: () => void; onOwner: () => void }) {
  const [tab, setTab] = useState<"login" | "register">(ownerOnly ? "login" : start);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [pendingProfile, setPendingProfile] = useState(false);

  const finish = useCallback((user: Account | null | undefined) => {
    if (!user) { setError("ورود انجام نشد؛ دوباره تلاش کنید."); return; }
    if (user.role === "owner") { onOwner?.(); return; }
    if (ownerOnly) { setError("این حساب مالک این SaaS نیست؛ پنل مدیریت فقط برای مالک باز می‌شود."); return; }
    if (user.needsProfile === true) { setPendingProfile(true); return; }
    window.location.reload();
  }, [onOwner, ownerOnly]);

  async function run(action: () => Promise<{ user?: Account }>) {
    setBusy(true); setError("");
    try { finish((await action()).user); } catch (e) { setError(failure(e)); } finally { setBusy(false); }
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");
    if (!email) { setError("ایمیل را وارد کنید."); return; }
    if (tab === "register") {
      const name = String(data.get("name") ?? "").trim();
      if (name.length < 2 || password.length < 8) { setError("نام و رمز عبور حداقل ۸ نویسه‌ای را وارد کنید."); return; }
      void run(() => auth.register({ name, email, password, profile: { goal: String(data.get("goal") ?? "").trim() } }));
    } else void run(() => auth.login({ email, password }));
  }
  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const goal = String(new FormData(event.currentTarget).get("goal") ?? "").trim();
    if (goal.length < 2) { setError("به این پرسش پاسخ دهید."); return; }
    setBusy(true); setError("");
    auth.updateProfile({ profile: { goal } }).then(() => window.location.reload()).catch((e: unknown) => { setError(failure(e)); setBusy(false); });
  }

  if (pendingProfile) {
    return (
      <Shell title="تکمیل مشخصات" onClose={() => window.location.reload()}>
        <form onSubmit={saveProfile} className="space-y-3">
          <label className="block space-y-1 text-sm"><span>از این سرویس برای چه کاری استفاده می‌کنید؟</span><input name="goal" className={field} /></label>
          <Notice text={error} />
          <button type="submit" disabled={busy} className={primary}>{busy ? "در حال ذخیره…" : "ذخیره و ادامه"}</button>
        </form>
      </Shell>
    );
  }
  return (
    <Shell title={ownerOnly ? "ورود مالک به پنل مدیریت" : tab === "login" ? "ورود به حساب" : "ثبت‌نام"} onClose={onClose}>
      <div className="space-y-4">
        {ownerOnly ? <p className="text-xs leading-6 text-neutral-600">با ایمیل و رمز حساب سرخ‌اپ خود یا با گوگلِ همان حساب وارد شوید. اگر در همین مرورگر در سرخ‌اپ وارد شده‌اید، رمز لازم نیست.</p> : (
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-neutral-100 p-1 text-sm">
            <button type="button" onClick={() => { setTab("login"); setError(""); }} className={"rounded-lg py-2 font-medium " + (tab === "login" ? "bg-white text-neutral-900 shadow" : "text-neutral-600")}>ورود</button>
            <button type="button" onClick={() => { setTab("register"); setError(""); }} className={"rounded-lg py-2 font-medium " + (tab === "register" ? "bg-white text-neutral-900 shadow" : "text-neutral-600")}>ثبت‌نام</button>
          </div>
        )}
        <GoogleButton busy={busy} onClick={() => void run(() => auth.loginWithGoogle())} />
        <div className="flex items-center gap-3 text-xs text-neutral-500"><span className="h-px flex-1 bg-neutral-200" />یا<span className="h-px flex-1 bg-neutral-200" /></div>
        <form onSubmit={submit} className="space-y-3" noValidate>
          {tab === "register" && !ownerOnly ? <label className="block space-y-1 text-sm"><span>نام</span><input name="name" autoComplete="name" className={field} /></label> : null}
          <label className="block space-y-1 text-sm"><span>ایمیل</span><input name="email" type="email" dir="ltr" autoComplete="email" className={field} /></label>
          <label className="block space-y-1 text-sm"><span>رمز عبور</span><input name="password" type="password" dir="ltr" autoComplete={tab === "register" ? "new-password" : "current-password"} className={field} /></label>
          {tab === "register" && !ownerOnly ? <label className="block space-y-1 text-sm"><span>از این سرویس برای چه کاری استفاده می‌کنید؟</span><input name="goal" className={field} /></label> : null}
          <Notice text={error} />
          <button type="submit" disabled={busy} className={primary}>{busy ? "لطفاً صبر کنید…" : tab === "register" && !ownerOnly ? "ساخت حساب" : "ورود"}</button>
        </form>
      </div>
    </Shell>
  );
}

function AdminPanel({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<"users" | "purchases" | "content">("users");
  const [users, setUsers] = useState<Account[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [content, setContent] = useState<Content[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ text: string; ok: boolean }>({ text: "", ok: false });

  const load = useCallback(async (query = "") => {
    setLoading(true);
    try {
      const [u, p, c] = await Promise.all([auth.listUsers(query), auth.listPurchases(), auth.listContent()]);
      setUsers(Array.isArray(u) ? u : []); setPurchases(Array.isArray(p) ? p : []); setContent(Array.isArray(c) ? c : []);
    } catch (e) { setNote({ text: failure(e), ok: false }); } finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  async function act(work: () => Promise<unknown>, done: string) {
    setBusy(true); setNote({ text: "", ok: false });
    try { await work(); setNote({ text: done, ok: true }); await load(search); } catch (e) { setNote({ text: failure(e), ok: false }); } finally { setBusy(false); }
  }
  function review(id: string, status: "approved" | "rejected") {
    const reason = status === "rejected" ? window.prompt("دلیل رد درخواست (حداقل ۱۰ نویسه):") ?? "" : "";
    if (status === "rejected" && reason.trim().length < 10) { setNote({ text: "برای رد درخواست، دلیل حداقل ۱۰ نویسه‌ای لازم است.", ok: false }); return; }
    void act(() => auth.reviewPurchase(id, status, reason.trim()), status === "approved" ? "درخواست تأیید شد." : "درخواست رد شد.");
  }
  function saveContent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const title = String(data.get("title") ?? "").trim();
    const file = data.get("file");
    if (title.length < 2) { setNote({ text: "عنوان محتوا را وارد کنید.", ok: false }); return; }
    void act(async () => {
      const base = { title, body: String(data.get("body") ?? "").trim(), status: String(data.get("status") ?? "published") };
      if (file instanceof File && file.size > 0) {
        const uploaded = await auth.uploadMedia(file);
        await auth.saveContent({ ...base, kind: uploaded.kind, mediaPath: uploaded.path });
      } else await auth.saveContent({ ...base, kind: "text" });
      form.reset();
    }, "محتوا ذخیره شد.");
  }

  const tabs: [typeof tab, string, number][] = [["users", "کاربران", users.length], ["purchases", "درخواست‌های خرید پلن", purchases.length], ["content", "محتوا", content.length]];
  return (
    <Shell title="پنل مدیریت" wide onClose={onClose}>
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {tabs.map(([id, label, total]) => (
            <button key={id} type="button" onClick={() => setTab(id)} className={"rounded-xl px-3 py-2 text-sm font-medium " + (tab === id ? "bg-neutral-900 text-white" : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200")}>{label} ({(total ?? 0).toLocaleString("fa-IR")})</button>
          ))}
          <button type="button" disabled={busy} onClick={() => void auth.logout().then(() => window.location.reload())} className={ghost + " ms-auto"}>خروج</button>
        </div>
        <Notice text={note.text} ok={note.ok} />
        {loading ? <p className="py-8 text-center text-sm text-neutral-500">در حال بارگذاری…</p> : null}

        {!loading && tab === "users" ? (
          <div className="space-y-3">
            <form onSubmit={(e) => { e.preventDefault(); void load(search); }} className="flex gap-2">
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="جست‌وجوی نام یا ایمیل" aria-label="جست‌وجوی کاربران" className={field} />
              <button type="submit" className={ghost}>جست‌وجو</button>
            </form>
            {users.length === 0 ? <p className="rounded-xl bg-neutral-50 p-6 text-center text-sm text-neutral-600">هنوز کسی ثبت‌نام نکرده است. با ثبت‌نام اولین کاربر، مشخصات و پلن او اینجا دیده می‌شود.</p> : (
              <ul className="space-y-2">
                {users.map((u) => (
                  <li key={u.id} className="grid gap-2 rounded-xl border border-neutral-200 p-3 text-sm sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                    <div className="min-w-0 space-y-1">
                      <p className="truncate font-bold text-neutral-900">{u.name} <span className="font-normal text-neutral-500" dir="ltr">{u.email}</span></p>
                      <p className="text-xs text-neutral-600">ثبت‌نام: {day(u.created_at)} · وضعیت: {u.status === "suspended" ? "مسدود" : "فعال"} · پلن: {u.plan ? u.plan.name + " (" + (PLAN[u.plan.status] ?? u.plan.status) + ")" : "بدون درخواست پلن"}</p>
                      {u.profile && Object.keys(u.profile).length ? <p className="truncate text-xs text-neutral-500">{Object.values(u.profile).map(String).filter(Boolean).join(" · ")}</p> : null}
                    </div>
                    {u.role === "owner" ? <span className="text-xs text-neutral-500">مالک</span> : (
                      <button type="button" disabled={busy} onClick={() => void act(() => auth.setUserStatus(u.id, u.status === "suspended" ? "active" : "suspended"), "وضعیت کاربر تغییر کرد.")} className={ghost}>{u.status === "suspended" ? "فعال‌سازی" : "مسدود کردن"}</button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : null}

        {!loading && tab === "purchases" ? (
          purchases.length === 0 ? <p className="rounded-xl bg-neutral-50 p-6 text-center text-sm text-neutral-600">هنوز درخواست خریدی ثبت نشده است. درخواست‌های کاربران برای پلن‌ها اینجا بررسی می‌شود.</p> : (
            <ul className="space-y-2">
              {purchases.map((p) => (
                <li key={p.id} className="grid gap-2 rounded-xl border border-neutral-200 p-3 text-sm sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                  <div className="min-w-0 space-y-1">
                    <p className="truncate font-bold text-neutral-900">{p.plan_name} · {Number(p.amount).toLocaleString("fa-IR")} {p.currency}</p>
                    <p className="truncate text-xs text-neutral-600">{p.user ? p.user.name + " · " + p.user.email : "کاربر"} · {day(p.created_at)} · {PLAN[p.status] ?? p.status}</p>
                  </div>
                  {p.status === "pending" ? (
                    <div className="flex gap-2">
                      <button type="button" disabled={busy} onClick={() => review(p.id, "approved")} className={ghost}>تأیید</button>
                      <button type="button" disabled={busy} onClick={() => review(p.id, "rejected")} className={ghost}>رد</button>
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          )
        ) : null}

        {!loading && tab === "content" ? (
          <div className="grid gap-4 md:grid-cols-2">
            <form onSubmit={saveContent} className="space-y-3 rounded-xl border border-neutral-200 p-3">
              <p className="text-sm font-bold text-neutral-900">افزودن متن، عکس یا ویدئو</p>
              <label className="block space-y-1 text-sm"><span>عنوان</span><input name="title" className={field} /></label>
              <label className="block space-y-1 text-sm"><span>متن</span><textarea name="body" rows={3} className={field} /></label>
              <label className="block space-y-1 text-sm"><span>فایل عکس یا ویدئو (اختیاری، تا ۲۵ مگابایت)</span><input name="file" type="file" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm" className="block w-full text-xs text-neutral-700" /></label>
              <label className="block space-y-1 text-sm"><span>وضعیت</span><select name="status" className={field}><option value="published">منتشرشده</option><option value="draft">پیش‌نویس</option></select></label>
              <button type="submit" disabled={busy} className={primary}>{busy ? "در حال ذخیره…" : "ذخیرهٔ محتوا"}</button>
            </form>
            {content.length === 0 ? <p className="rounded-xl bg-neutral-50 p-6 text-center text-sm text-neutral-600">هنوز محتوایی اضافه نشده است. اولین متن، عکس یا ویدئوی خود را از فرم کنار اضافه کنید.</p> : (
              <ul className="space-y-2">
                {content.map((c) => (
                  <li key={c.id} className="space-y-2 rounded-xl border border-neutral-200 p-3 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <p className="min-w-0 truncate font-bold text-neutral-900">{c.title} <span className="font-normal text-neutral-500">({c.status === "draft" ? "پیش‌نویس" : "منتشرشده"})</span></p>
                      <button type="button" disabled={busy} onClick={() => { if (window.confirm("این محتوا حذف شود؟")) void act(() => auth.deleteContent(c.id), "محتوا حذف شد."); }} className={ghost}>حذف</button>
                    </div>
                    {c.kind === "image" && c.mediaUrl ? <img src={c.mediaUrl} alt={c.title} loading="lazy" className="aspect-video w-full rounded-lg object-cover" /> : null}
                    {c.kind === "video" && c.mediaUrl ? <video src={c.mediaUrl} controls playsInline preload="none" className="aspect-video w-full rounded-lg bg-black" /> : null}
                    {c.body ? <p className="text-xs leading-6 text-neutral-600">{c.body}</p> : null}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : null}
      </div>
    </Shell>
  );
}

/** Opens the account screens when a header button labelled «ورود / ثبت‌نام» or «پنل مدیریت» is pressed. */
export default function SorkhAccountCenter({ login = true, admin = true }: Props) {
  const [view, setView] = useState<"closed" | "login" | "register" | "owner" | "admin">("closed");

  const openAdmin = useCallback(() => {
    auth.me().then((me: { role?: string; user?: Account | null }) => setView(me?.user && me.role === "owner" ? "admin" : "owner")).catch(() => setView("owner"));
  }, []);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target || target.closest("[data-sorkh-account]")) return;
      const control = target.closest("button, a, [role='button']");
      const label = (control?.textContent ?? "").replace(/[\u200c\s]+/g, " ").trim();
      if (!control || !label || label.length > 32) return;
      // Only the account actions themselves: «ورود به سایت سازمان» or «ثبت درخواست» are other buttons.
      const wantsAdmin = admin && /^پنل مدیریت(?: ادمین| سایت)?$/.test(label);
      const wantsLogin = login && !wantsAdmin && /^(?:ورود|ثبت ?نام|عضویت)(?: (?:رایگان|به حساب(?: کاربری)?))?(?: ?(?:\/|\||و|یا) ?(?:ورود|ثبت ?نام|عضویت)(?: رایگان)?)?$/.test(label);
      if (!wantsAdmin && !wantsLogin) return;
      event.preventDefault();
      event.stopPropagation();
      if (wantsAdmin) openAdmin(); else setView(/ثبت ?نام|عضویت/.test(label) && !/ورود/.test(label) ? "register" : "login");
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [admin, login, openAdmin]);

  if (view === "closed") return null;
  if (view === "admin") return <AdminPanel onClose={() => window.location.reload()} />;
  return <AuthDialog start={view === "register" ? "register" : "login"} ownerOnly={view === "owner"} onClose={() => setView("closed")} onOwner={() => setView("admin")} />;
}
