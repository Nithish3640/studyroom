import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { setToken } from "../auth.js";
import { API } from "../config.js";
import { useGoogleLogin } from "@react-oauth/google";

function Logo() {
  return (
    <div className="flex items-center gap-2.5 text-[#2b1237]">
      <div className="relative flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#7c3aed] to-[#f472b6] text-white shadow-[0_7px_18px_rgba(124,58,237,0.24)]">
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M4.5 5.5A2.5 2.5 0 0 1 7 3h5v15H7a2.5 2.5 0 0 0-2.5 2.5v-15Z" />
          <path d="M19.5 5.5A2.5 2.5 0 0 0 17 3h-5v15h5a2.5 2.5 0 0 1 2.5 2.5v-15Z" />
        </svg>
      </div>
      <span className="text-[21px] font-bold tracking-[-0.04em]">StudyRoom</span>
    </div>
  );
}

function EyeIcon({ hidden }) {
  return hidden ? (
    <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M3 3l18 18M10.6 10.7a2 2 0 0 0 2.7 2.7M9.9 4.2A10.8 10.8 0 0 1 12 4c5.4 0 9 6 9 6a17.8 17.8 0 0 1-3 3.7M6.2 6.2C4.1 7.6 3 10 3 10s3.6 6 9 6c.7 0 1.4-.1 2-.3" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M3 12s3.5-5.5 9-5.5 9 5.5 9 5.5-3.5 5.5-9 5.5S3 12 3 12Z" />
      <circle cx="12" cy="12" r="2.5" />
    </svg>
  );
}

function SocialIcon({ provider }) {
  if (provider === "Email") {
    return (
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className="size-5">
      <path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.4a4.6 4.6 0 0 1-2 3v2.6h3.3c1.9-1.8 2.9-4.4 2.9-7.5Z" />
      <path fill="#34A853" d="M12 22c2.7 0 5-.9 6.7-2.4L15.4 17c-.9.6-2.1 1-3.4 1a5.9 5.9 0 0 1-5.5-4.1H3.1v2.7A10 10 0 0 0 12 22Z" />
      <path fill="#FBBC05" d="M6.5 13.9A6 6 0 0 1 6.2 12c0-.7.1-1.3.3-1.9V7.4H3.1A10 10 0 0 0 2 12c0 1.7.4 3.2 1.1 4.6l3.4-2.7Z" />
      <path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.9 1.5l2.9-2.8A9.8 9.8 0 0 0 12 2a10 10 0 0 0-8.9 5.4l3.4 2.7A5.9 5.9 0 0 1 12 6Z" />
    </svg>
  );
}

function Field({ label, type = "text", placeholder, right, value, onChange }) {
  return (
    <label className="block">
      <span className="mb-2 block text-[13px] font-semibold text-[#44374a]">{label}</span>
      <span className="relative block">
        <input
          type={type}
          required
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="h-[50px] w-full rounded-xl border border-[#e4dff0] bg-white px-4 pr-11 text-sm text-[#1a1023] outline-none transition placeholder:text-[#a49ba7] focus:border-[#7c3aed] focus:ring-4 focus:ring-[#7c3aed]/15"
        />
        {right}
      </span>
    </label>
  );
}

function TaskBoard() {
  const tasks = [
    { title: "Review chapter notes", tag: "To do", color: "bg-[#ede4ff] text-[#6d28d9]", avatar: "AM", avatarColor: "bg-[#f1c9aa]" },
    { title: "Solve practice quiz", tag: "Doing", color: "bg-[#ffe0ee] text-[#be185d]", avatar: "JK", avatarColor: "bg-[#d8c7ef]" },
    { title: "Share AI summary", tag: "Done", color: "bg-white text-[#695c6e] ring-1 ring-[#e6dee8]", avatar: "NO", avatarColor: "bg-[#f0b8bd]" },
  ];

  return (
    <div className="board-float relative mx-auto w-full max-w-[402px] rounded-[22px] border border-white/20 bg-white/90 p-5 text-[#24122e] shadow-[0_30px_70px_rgba(8,0,14,0.36)] backdrop-blur-xl">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.13em] text-[#918796]">Biology 101</p>
          <h3 className="mt-1 font-bold tracking-[-0.02em]">Exam preparation</h3>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-[#f3e8ff] px-2.5 py-1 text-[11px] font-bold text-[#7c3aed]">
          <span className="size-1.5 rounded-full bg-[#c026d3] shadow-[0_0_0_3px_rgba(192,38,211,.15)]" />
          Live
        </div>
      </div>

      <div className="space-y-2.5">
        {tasks.map((task) => (
          <div key={task.title} className="flex items-center gap-3 rounded-xl border border-[#eee9e3] bg-[#fffdfa] p-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-[#e4ded6] bg-white">
              <span className="size-3 rounded border-2 border-[#b2a7b5]" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold">{task.title}</p>
              <span className={`mt-1 inline-flex rounded-md px-1.5 py-0.5 text-[9px] font-bold ${task.color}`}>{task.tag}</span>
            </div>
            <span className={`flex size-7 items-center justify-center rounded-full text-[9px] font-bold text-[#3f4b46] ${task.avatarColor}`}>{task.avatar}</span>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[#eee9e3] pt-4">
        <div className="flex -space-x-2">
          {["bg-[#ecd0b4]", "bg-[#c4d8ec]", "bg-[#ddc8e8]"].map((color, index) => (
            <span key={color} className={`flex size-7 items-center justify-center rounded-full border-2 border-white text-[8px] font-bold ${color}`}>
              {["AM", "JK", "NO"][index]}
            </span>
          ))}
          <span className="flex size-7 items-center justify-center rounded-full border-2 border-white bg-[#eee9f0] text-[9px] font-bold">+4</span>
        </div>
        <p className="text-[10px] font-medium text-[#918796]">7 members studying</p>
      </div>
    </div>
  );
}

export default function Login({ register = false }) {
  
  const navigate = useNavigate();

  const isRegister = register;
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [supportEmail, setSupportEmail] = useState("");
  const [supportMsg, setSupportMsg] = useState("");
  const [sending, setSending] = useState(false);
  const [emailCodeOpen, setEmailCodeOpen] = useState(false);
  const [sentTo, setSentTo] = useState("");
  const [emailCode, setEmailCode] = useState("");
  const [emailCodeBusy, setEmailCodeBusy] = useState(false);
  const [emailCodeError, setEmailCodeError] = useState("");
  const [isReset, setIsReset] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [resetNotice, setResetNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (submitting) return;
  
    if (isRegister && password.length < 6) {
      alert("Password must be at least 6 characters");
      return;
    }
  
    setSubmitting(true);
  
    try {
      const endpoint = isRegister ? "register" : "login";
      const body = isRegister ? { name, email, password } : { email, password };
  
      const response = await fetch(`${API}/api/auth/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
  
      const data = await response.json().catch(() => null);
  
      if (!response.ok) {
        alert(data?.message || "The server could not complete your request.");
        return;
      }
  
      if (isRegister && data?._id) {
        navigate("/login");
      } else if (data?.token) {
        setToken(data.token, remember);
        navigate("/");
      } else {
        alert("Unexpected response from the server.");
      }
    } catch {
      alert("Could not reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function sendSupport(e) {
    e.preventDefault();
    setSending(true);
  
    fetch(`${API}/api/support`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: supportEmail, message: supportMsg }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.ok) {
          alert("Message sent. Thank you!");
          setSupportOpen(false);
          setSupportMsg("");
        } else {
          alert(data.message || "Could not send");
        }
      })
      .finally(() => setSending(false));
  }

  const startGoogleLogin = useGoogleLogin({
    flow: "auth-code",
    onSuccess: async ({ code }) => {
      try {
        const response = await fetch(`${API}/api/auth/google`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Requested-With": "XmlHttpRequest",
          },
          body: JSON.stringify({ code }),
        });
  
        const data = await response.json();
  
        if (!response.ok || !data.token) {
          throw new Error(data.message || "Google sign-in failed.");
        }
  
        setToken(data.token, remember);
        navigate("/");
      } catch (error) {
        alert(error.message);
      }
    },
    onError: () => alert("Google sign-in failed. Please try again."),
  });

  async function submitEmailCode(e) {
    e.preventDefault();
    if (emailCodeBusy) return;
  
    setEmailCodeError("");
  
    if (isReset && sentTo && newPassword.length < 6) {
      setEmailCodeError("Password must be at least 6 characters.");
      return;
    }
  
    setEmailCodeBusy(true);
  
    try {
      const address = sentTo || email.trim();
      const path = isReset
        ? (sentTo ? "reset" : "forgot")
        : (sentTo ? "email/verify" : "email/send");
  
      const body = { email: address };
  
      if (sentTo) {
        body.code = emailCode.trim();
        if (isReset) body.password = newPassword;
      }
  
      const response = await fetch(`${API}/api/auth/${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
  
      const data = await response.json();
  
      if (!response.ok) {
        throw new Error(data.message || "Could not complete the request.");
      }
  
      if (!sentTo) {
        setSentTo(address);
        return;
      }
  
      if (isReset) {
        setPassword("");
        closeEmailCode();
        setResetNotice("Password reset. Sign in with your new password.");
        return;
      }
  
      if (!data.token) {
        throw new Error("The server did not return a login token.");
      }
  
      setToken(data.token, remember);
      navigate("/");
    } catch (error) {
      setEmailCodeError(error.message);
    } finally {
      setEmailCodeBusy(false);
    }
  }

  function closeEmailCode() {
    setEmailCodeOpen(false);
    setSentTo("");
    setEmailCode("");
    setEmailCodeError("");
    setNewPassword("");
    setIsReset(false);
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#f1eef8] p-3 sm:p-6 lg:px-8">
      <section className="mx-auto grid min-h-[560px] w-full max-w-[1240px] overflow-hidden rounded-[28px] bg-[#faf8ff] shadow-[0_28px_80px_rgba(35,15,39,0.14)] lg:min-h-[min(860px,calc(100dvh-48px))] lg:grid-cols-[46%_54%]">
        {/* LEFT */}
        <div className="flex min-h-full flex-col bg-[#faf8ff] px-6 py-7 sm:px-12 sm:py-9 lg:px-[clamp(48px,5vw,76px)] lg:py-6">
          <Logo />

          <div className="mx-auto flex w-full max-w-[430px] flex-1 flex-col justify-center py-10 sm:py-12 lg:py-4">
          <div className={`mb-6 ${isRegister ? "lg:mb-4" : ""}`}> 
              <p className="mb-2 text-[12px] font-bold uppercase tracking-[0.14em] text-[#7c3aed]">
                {isRegister ? "Join the room" : "Welcome back"}
              </p>
              <h1 className="text-[36px] font-bold leading-tight tracking-[-0.045em] text-[#1a1023] sm:text-[42px]">
                {isRegister ? "Create account" : "Sign in"}
              </h1>
              <p className="mt-3 text-sm text-[#786f7c]">
                {isRegister ? "Already have an account? " : "Don't have an account? "}
                <Link
                  to={isRegister ? "/login" : "/register"}
                  className="font-semibold text-[#7c3aed] transition hover:text-[#6025c7] hover:underline"
                >
                  {isRegister ? "Sign in" : "Create now"}
                </Link>
              </p>
            </div>

            {resetNotice && (
              <p role="status" className="mb-3 text-sm text-[#6d28d9]">
                {resetNotice}
              </p>
            )}

            <form onSubmit={submit} className={`space-y-[18px] ${isRegister ? "lg:space-y-2.5" : ""}`}>
              {isRegister && (
                <Field label="Name" placeholder="Your full name" value={name} onChange={(e) => setName(e.target.value)} />
              )}
              <Field
                label="Email address"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Field
                label="Password"
                type={showPassword ? "text" : "password"}
                placeholder={isRegister ? "Create a secure password" : "Enter your password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                right={
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8e8491] transition hover:text-[#1a1023]"
                  >
                    <EyeIcon hidden={!showPassword} />
                  </button>
                }
              />

              <div className="flex items-center justify-between gap-4 text-[13px]">
                <label className="flex cursor-pointer items-center gap-2.5 text-[#665c69]">
                  <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="size-4 accent-[#7c3aed]" />
                  Remember me
                </label>
                {!isRegister && (
                  <button
                    type="button"
                    onClick={() => {
                      setResetNotice("");
                      setIsReset(true);
                      setEmailCodeOpen(true);
                    }}
                    className="font-semibold text-[#7c3aed] transition hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="h-[52px] w-full rounded-full bg-gradient-to-r from-[#7c3aed] to-[#f472b6] text-sm font-bold text-white shadow-[0_12px_28px_rgba(124,58,237,0.3)] transition hover:-translate-y-0.5 hover:shadow-[0_15px_32px_rgba(124,58,237,0.38)] active:translate-y-0"
              >
                {submitting ? "Please wait…" : isRegister ? "Create account" : "Sign in"}
              </button>

              <div className="flex items-center gap-3 py-0.5 text-[12px] text-[#99a39e]">
                <span className="h-px flex-1 bg-[#e4dff0]" />
                or
                <span className="h-px flex-1 bg-[#e4dff0]" />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {["Google", "Email"].map((provider) => (
                  <button
                    key={provider}
                    type="button"
                    onClick={provider === "Google" ? () => startGoogleLogin() : () => setEmailCodeOpen(true)}
                    className="flex h-[48px] items-center justify-center gap-2.5 rounded-xl border border-[#e4dff0] bg-white text-[13px] font-semibold text-[#1a1023] transition hover:border-[#c8bce0] hover:bg-[#f7f3ff]"
                  >
                    <SocialIcon provider={provider} />
                    Continue with {provider}
                  </button>
                ))}
              </div>
            </form>
          </div>

          <p className="text-[11px] text-[#9aa49f]">© 2026 StudyRoom. Learn better, together.</p>
        </div>

        {/* RIGHT */}
        <aside className="study-panel relative hidden overflow-hidden p-10 text-white lg:flex lg:flex-col">
          <div className="aurora-blobs absolute inset-0" aria-hidden="true">
            <span className="absolute -right-24 -top-28 size-[440px] rounded-full bg-[#e9d5ff] opacity-[0.35]" />
            <span className="absolute -bottom-36 -left-28 size-[480px] rounded-full bg-[#c026d3] opacity-[0.4]" />
          </div>

          <div className="relative z-10 flex justify-end">
            <button
              type="button"
              onClick={() => setSupportOpen(true)}
              className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold backdrop-blur-md transition hover:bg-white/15"
            >
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M21 15a4 4 0 0 1-4 4H8l-5 3 1.7-5A7 7 0 0 1 3 12v-2a5 5 0 0 1 5-5h9a4 4 0 0 1 4 4v6Z" />
              </svg>
              Support
            </button>
          </div>

          <div className="relative z-10 my-auto w-full px-2 xl:px-8">
            <TaskBoard />
            <div className="mx-auto mt-11 max-w-[470px] text-center">
              <h2 className="text-[30px] font-bold tracking-[-0.04em] xl:text-[34px]">Study together, in real time</h2>
              <p className="mx-auto mt-3 max-w-[420px] text-sm leading-6 text-white/65">
                Keep shared tasks, notes, and AI-powered summaries in sync, so everyone can focus on making progress.
              </p>
            </div>
          </div>
        </aside>
      </section>

      {emailCodeOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={submitEmailCode}
            role="dialog"
            aria-modal="true"
            aria-labelledby="email-code-title"
            className="max-h-[calc(100dvh-2rem)] w-full max-w-md space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h2 id="email-code-title" className="text-xl font-bold text-[#1a1023]">
              {isReset ? "Reset password" : "Continue with Email"}
            </h2>

            <p className="text-sm text-[#786f7c]">
              {sentTo
                ? isReset
                  ? "If an account exists for this email, you'll receive a reset code."
                  : `Enter the six-digit code sent to ${sentTo}.`
                : isReset
                  ? "Enter the email address you use for StudyRoom."
                  : "Enter your email to get a six-digit sign-in code."}
            </p>

            {sentTo ? (
              <Field
                key="code"
                label={isReset ? "Reset code" : "Sign-in code"}
                placeholder="Six-digit code"
                value={emailCode}
                onChange={(e) => setEmailCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              />
            ) : (
              <Field
                key="email"
                label="Email address"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            )}

            {isReset && sentTo && (
              <Field
                label="New password"
                type="password"
                placeholder="At least 6 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            )}

            {emailCodeError && (
              <p role="alert" className="text-sm text-red-600">
                {emailCodeError}
              </p>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={emailCodeBusy}
                onClick={closeEmailCode}
                className="rounded-full px-4 py-2 text-sm font-semibold text-[#7c3aed]"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={emailCodeBusy || (Boolean(sentTo) && emailCode.length !== 6)}
                className="rounded-full bg-gradient-to-r from-[#7c3aed] to-[#f472b6] px-5 py-2 text-sm font-bold text-white disabled:opacity-60"
              >
                {emailCodeBusy
                  ? "Please wait…"
                  : !sentTo
                    ? "Send code"
                    : isReset
                      ? "Reset password"
                      : "Verify & sign in"}
              </button>
            </div>
          </form>
        </div>
      )}
      {supportOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSupportOpen(false)}
        >
          <form
            onSubmit={sendSupport}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h3 className="text-xl font-bold text-[#1a1023]">Contact support</h3>
            <input
              type="email"
              placeholder="Your email (optional)"
              value={supportEmail}
              onChange={(e) => setSupportEmail(e.target.value)}
              className="h-11 w-full rounded-xl border border-[#e4dff0] px-4 text-sm outline-none focus:border-[#7c3aed] focus:ring-4 focus:ring-[#7c3aed]/15"
            />
            <textarea
              required
              rows={4}
              placeholder="How can we help?"
              value={supportMsg}
              onChange={(e) => setSupportMsg(e.target.value)}
              className="w-full resize-none rounded-xl border border-[#e4dff0] p-4 text-sm outline-none focus:border-[#7c3aed] focus:ring-4 focus:ring-[#7c3aed]/15"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSupportOpen(false)}
                className="rounded-full px-4 py-2 text-sm font-semibold text-[#786f7c] hover:bg-[#f1eaff]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={sending}
                className="rounded-full bg-gradient-to-r from-[#7c3aed] to-[#f472b6] px-5 py-2 text-sm font-bold text-white disabled:opacity-60"
              >
                {sending ? "Sending..." : "Send"}
              </button>
            </div>
          </form>
          </div>
      )}
    </main>
  );
}