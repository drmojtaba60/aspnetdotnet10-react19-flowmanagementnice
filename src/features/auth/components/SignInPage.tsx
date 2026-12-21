import { useState, type FormEvent } from "react";
import {
  AtSign,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  GitBranch,
  LockKeyhole,
  Moon,
  RotateCcw,
  ShieldCheck,
  Workflow,
} from "lucide-react";

export function SignInPage({ onSignIn }: { onSignIn: (name: string) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [dark, setDark] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!username.trim() || password.length < 6) {
      setError("نام کاربری را وارد کنید و رمز عبور باید حداقل ۶ نویسه باشد.");
      return;
    }
    onSignIn(username.trim());
  }

  return (
    <main
      dir="rtl"
      className={`signin-shell min-h-screen bg-white p-3 text-slate-800 dark:bg-[#15141f] dark:text-white md:p-5 ${dark ? "dark" : ""}`}
    >
      <div className="grid min-h-[calc(100vh-24px)] overflow-hidden rounded-[26px] border border-[#eeedf5] dark:border-[#302c45] lg:min-h-[calc(100vh-40px)] lg:grid-cols-2">
        <section className="relative flex flex-col bg-white px-7 py-6 dark:bg-[#1c1a29] sm:px-12 lg:px-16 xl:px-24">
          <header className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#6149e8] text-white shadow-lg shadow-violet-200/60">
                <Workflow size={21} />
              </span>
              <span className="text-[18px] font-extrabold tracking-tight">
                روان
              </span>
              <span className="hidden border-r border-slate-200 pr-3 text-[11px] text-slate-400 sm:inline dark:border-slate-700">
                مدیریت فرآیندها
              </span>
            </div>
            <button
              type="button"
              aria-label="تغییر پوسته"
              onClick={() => setDark((value) => !value)}
              className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              <Moon size={16} />
            </button>
          </header>
          <div className="mx-auto flex w-full max-w-[390px] flex-1 flex-col justify-center py-12">
            <div className="mb-8">
              <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1 text-[10px] font-semibold text-violet-700 dark:bg-violet-950/50 dark:text-violet-300">
                <ShieldCheck size={13} /> فضای کاری امن سازمانی
              </div>
              <h1 className="text-[30px] font-extrabold tracking-tight">
                خوش آمدید
              </h1>
              <p className="mt-2 text-[12px] leading-6 text-slate-500 dark:text-slate-400">
                برای ورود به فضای کاری، اطلاعات حساب خود را وارد کنید.
              </p>
            </div>
            <form onSubmit={submit} className="space-y-5">
              <label className="block">
                <span className="mb-2 block text-[10px] font-semibold text-slate-700 dark:text-slate-300">
                  نام کاربری
                </span>
                <span className="relative block">
                  <AtSign
                    size={16}
                    className="absolute right-3.5 top-3.5 text-slate-400"
                  />
                  <input
                    autoComplete="username"
                    value={username}
                    onChange={(event) => {
                      setUsername(event.target.value);
                      setError("");
                    }}
                    placeholder="نام کاربری خود را وارد کنید"
                    className="h-12 w-full rounded-xl border border-slate-200 bg-white pr-10 pl-4 text-[11px] outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100 dark:border-slate-700 dark:bg-[#211f2d] dark:focus:ring-violet-950"
                  />
                </span>
              </label>
              <label className="block">
                <span className="mb-2 block text-[10px] font-semibold text-slate-700 dark:text-slate-300">
                  رمز عبور
                </span>
                <span className="relative block">
                  <LockKeyhole
                    size={16}
                    className="absolute right-3.5 top-3.5 text-slate-400"
                  />
                  <input
                    autoComplete="current-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setError("");
                    }}
                    placeholder="رمز عبور خود را وارد کنید"
                    className="h-12 w-full rounded-xl border border-slate-200 bg-white pr-10 pl-11 text-[11px] outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100 dark:border-slate-700 dark:bg-[#211f2d] dark:focus:ring-violet-950"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "پنهان کردن رمز" : "نمایش رمز"}
                    className="absolute left-3.5 top-3.5 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </span>
              </label>
              {error && (
                <p
                  role="alert"
                  className="rounded-lg bg-rose-50 px-3 py-2 text-[10px] text-rose-700 dark:bg-rose-950/40 dark:text-rose-300"
                >
                  {error}
                </p>
              )}
              <button
                type="submit"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#5441dc] to-[#7557ef] text-[11px] font-bold text-white shadow-lg shadow-violet-200/60 transition hover:-translate-y-0.5 hover:shadow-violet-300/60 dark:shadow-none"
              >
                ورود به سامانه
                <ArrowLeft size={16} />
              </button>
            </form>
            <div className="mt-5 text-center text-[10px] text-slate-400">
              حساب کاربری ندارید؟{" "}
              <button
                onClick={() =>
                  setError("برای ساخت حساب با مدیر فضای کاری خود تماس بگیرید.")
                }
                className="font-semibold text-violet-700 hover:underline dark:text-violet-300"
              >
                درخواست دسترسی
              </button>
            </div>
          </div>
          <footer className="flex items-center justify-center gap-2 pb-1 text-[9px] text-slate-400">
            <ShieldCheck size={13} />
            نسخه نمایشی رابط — اتصال احراز هویت سازمانی نیازمند پیکربندی سرور
            است
          </footer>
        </section>
        <section className="signin-art relative hidden min-h-[580px] overflow-hidden rounded-[22px] bg-[#20174f] p-10 text-white lg:flex lg:flex-col lg:items-center lg:justify-center">
          <div className="signin-stars absolute inset-0 opacity-45" />
          <div className="relative z-10 w-full max-w-[470px]">
            <div className="signin-flow-diagram relative mx-auto mb-10 h-[350px] max-w-[450px]">
              <svg
                className="absolute inset-0 h-full w-full"
                viewBox="0 0 450 350"
                fill="none"
              >
                <path
                  d="M225 74v54c0 13 10 22 22 22h62c13 0 22 10 22 22v42"
                  stroke="#7AF1D0"
                  strokeWidth="2"
                />
                <path
                  d="M225 74v54c0 13-10 22-22 22h-62c-13 0-22 10-22 22v42"
                  stroke="#9D8CFF"
                  strokeWidth="2"
                  strokeDasharray="5 6"
                />
                <path
                  d="M109 215v25c0 14 10 24 24 24h184c14 0 24-10 24-24v-25"
                  stroke="#9D8CFF"
                  strokeWidth="2"
                  strokeDasharray="5 6"
                />
                <circle cx="225" cy="128" r="4" fill="#7AF1D0" />
                <circle
                  cx="225"
                  cy="264"
                  r="7"
                  fill="#9F8CFF"
                  className="signin-glow"
                />
              </svg>
              <div className="signin-flow-card absolute right-1/2 top-0 flex w-[210px] translate-x-1/2 items-center justify-between rounded-2xl border border-white/20 bg-white/10 px-4 py-4 shadow-xl backdrop-blur">
                <span className="flex items-center gap-3 text-[12px] font-semibold">
                  <FileText size={17} />
                  ثبت درخواست
                </span>
                <CheckCircle2 size={17} className="text-emerald-300" />
              </div>
              <div className="signin-flow-card absolute right-1/2 top-[122px] flex w-[190px] translate-x-1/2 items-center justify-between rounded-2xl border border-violet-200/70 bg-white px-4 py-4 text-[#2b2550] shadow-2xl">
                <span className="text-[12px] font-bold">بررسی مدیر</span>
                <GitBranch size={18} className="text-violet-600" />
              </div>
              <div className="signin-flow-card absolute right-[2px] top-[213px] flex w-[170px] items-center justify-between rounded-2xl border border-emerald-300/60 bg-emerald-400/20 px-3 py-4 text-[11px] font-bold backdrop-blur">
                <span>تأیید نهایی</span>
                <ShieldCheck size={18} className="text-emerald-200" />
              </div>
              <div className="signin-flow-card absolute left-[2px] top-[213px] flex w-[170px] items-center justify-between rounded-2xl border border-violet-200/30 bg-white/10 px-3 py-4 text-[11px] font-bold backdrop-blur">
                <span>بازگشت برای اصلاح</span>
                <RotateCcw size={17} className="text-amber-200" />
              </div>
            </div>
            <div className="text-center">
              <h2 className="text-[29px] font-extrabold tracking-tight">
                از درخواست تا تأیید
              </h2>
              <p className="mx-auto mt-3 max-w-[390px] text-[12px] leading-7 text-violet-100/75">
                مسیر هر فرآیند را طراحی کنید، مسئول و وضعیت هر مرحله را ببینید.
              </p>
            </div>
          </div>
          <div className="absolute bottom-7 left-8 flex items-center gap-2 text-[9px] text-violet-100/50">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
            ساده، شفاف، قابل پیگیری
          </div>
        </section>
      </div>
    </main>
  );
}
