
"use client";

import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  Eye,
  EyeOff,
  Fingerprint,
  Loader2,
  LockKeyhole,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function SecretPage() {
  const router = useRouter();

  const [passcode, setPasscode] = useState("");
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading || !passcode.trim()) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ passcode }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        if (response.status === 429) {
          const minutes = Math.ceil(
            (data.retryAfter || 60) / 60
          );

          setError(
            `Access temporarily locked. Try again in ${minutes} minute(s).`
          );
        } else if (data.remainingAttempts !== undefined) {
          setError(
            `Incorrect passcode. ${data.remainingAttempts} attempts remaining.`
          );
        } else {
          setError(data.message || "Access denied.");
        }

        return;
      }

      router.replace("/secret/dashboard");
      router.refresh();
    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-[#171028] text-[#F4E9FF]">

      {/* Background lighting */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 45%, #30271e 0%, transparent 60%)",
        }}
      />

      {/* Decorative grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            "linear-gradient(#F4E9FF 1px, transparent 1px), linear-gradient(90deg, #F4E9FF 1px, transparent 1px)",
          backgroundSize: "80px 80px",
        }}
      />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 py-8 md:px-14">

        <Link
          href="/"
          className="group flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-[#C5A7EC]"
        >
          <ArrowLeft
            size={16}
            className="transition-transform group-hover:-translate-x-1"
          />
          Back to portfolio
        </Link>

        <span className="flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-[#AFA0C2]">
          <LockKeyhole size={12} />
          Private access
        </span>

      </header>

      {/* Login content */}
      <section className="relative z-10 flex flex-1 items-center justify-center px-6 py-16">

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.9,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="w-full max-w-[460px]"
        >

          <div className="mb-10 flex flex-col items-center text-center">

            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8 }}
              className="mb-8 flex h-20 w-20 items-center justify-center rounded-full border border-[#C5A7EC]/20 bg-[#C5A7EC]/5"
            >
              <Fingerprint
                size={36}
                strokeWidth={1}
                className="text-[#C5A7EC]"
              />
            </motion.div>

            <span className="mb-5 text-[10px] uppercase tracking-[0.4em] text-[#C5A7EC]">
              The private workspace
            </span>

            <h1 className="text-[clamp(3rem,7vw,5rem)] font-medium leading-[0.95] tracking-[-0.07em]">
              Behind the
              <span className="block font-serif italic text-[#C5A7EC]">
                scenes.
              </span>
            </h1>

            <p className="mt-6 max-w-[300px] text-sm leading-relaxed text-[#BDAAD0]">
              A private space to manage my work,
              ideas and digital creations.
            </p>

          </div>

          <form onSubmit={handleLogin} className="space-y-5">

            <div>
              <label
                htmlFor="passcode"
                className="mb-3 block text-[10px] uppercase tracking-[0.25em] text-[#C5A7EC]"
              >
                Access code
              </label>

              <div className="flex items-center gap-4 rounded-xl border border-[#C5A7EC]/20 bg-black/15 px-5 transition-colors focus-within:border-[#C5A7EC]/70">

                <LockKeyhole
                  size={17}
                  className="shrink-0 text-[#AFA0C2]"
                />

                <input
                  id="passcode"
                  type={visible ? "text" : "password"}
                  value={passcode}
                  onChange={(e) => {
                    setPasscode(e.target.value);
                    setError("");
                  }}
                  placeholder="Enter your access code"
                  autoComplete="current-password"
                  maxLength={128}
                  required
                  className="min-w-0 flex-1 bg-transparent py-5 text-sm text-[#F4E9FF] outline-none placeholder:text-[#847098]"
                />

                <button
                  type="button"
                  aria-label={
                    visible ? "Hide passcode" : "Show passcode"
                  }
                  onClick={() => setVisible(!visible)}
                  className="text-[#AFA0C2] transition-colors hover:text-[#F4E9FF]"
                >
                  {visible ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>

              </div>
            </div>

            {error && (
              <motion.p
                role="alert"
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-lg border border-red-400/10 bg-red-400/5 px-4 py-3 text-xs leading-relaxed text-red-300"
              >
                {error}
              </motion.p>
            )}

            <motion.button
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading || !passcode.trim()}
              className="group flex w-full items-center justify-between rounded-full bg-[#F4E9FF] py-3 pl-7 pr-3 text-[#171028] transition-colors hover:bg-[#F0E9DF] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="text-sm font-medium">
                {loading
                  ? "Verifying access..."
                  : "Unlock workspace"}
              </span>

              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#171028] text-[#F4E9FF]">
                {loading ? (
                  <Loader2
                    size={18}
                    className="animate-spin"
                  />
                ) : (
                  <ArrowUpRight
                    size={19}
                    className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                )}
              </span>
            </motion.button>

          </form>

          <div className="mt-9 flex items-center justify-center gap-2 text-[9px] uppercase tracking-[0.2em] text-[#A18ABF]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C5A7EC]" />
            Authorized access only
          </div>

        </motion.div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 flex items-center justify-between border-t border-[#C5A7EC]/10 px-6 py-6 md:px-14">
        <span className="text-[10px] uppercase tracking-[0.2em] text-[#AFA0C2]">
          Fahad Siam
        </span>

        <span className="text-[10px] uppercase tracking-[0.2em] text-[#AFA0C2]">
          Private workspace
        </span>
      </footer>

    </main>
  );
}
