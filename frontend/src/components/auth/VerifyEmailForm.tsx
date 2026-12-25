"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { accountsApi } from "@/lib/api/accounts";
import { ApiError } from "@/lib/api/client";

const RESEND_SECONDS = 60;

export default function VerifyEmailForm() {
  const router = useRouter();
  const params = useSearchParams();
  const email = params.get("email")?.trim() ?? "";
  const timerKey = `ska_otp_resend:${email.toLowerCase()}`;

  const [otp, setOtp] = useState("");
  const [pending, setPending] = useState(false);
  const [resending, setResending] = useState(false);
  const [otpError, setOtpError] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [resendAt, setResendAt] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);

  function startCooldown(seconds: number) {
    const until = Date.now() + seconds * 1000;
    sessionStorage.setItem(timerKey, String(until));
    setResendAt(until);
    setSecondsLeft(seconds);
  }

  useEffect(() => {
    if (!email) return;

    const saved = sessionStorage.getItem(timerKey);
    const until =
      saved !== null && Number.isFinite(Number(saved))
        ? Number(saved)
        : Date.now() + RESEND_SECONDS * 1000;

    sessionStorage.setItem(timerKey, String(until));
    setResendAt(until);
  }, [email, timerKey]);

  useEffect(() => {
    if (resendAt === null) return;

    const tick = () => {
      setSecondsLeft(
        Math.max(0, Math.ceil((resendAt - Date.now()) / 1000)),
      );
    };

    tick();
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [resendAt]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || resending) return;

    setError("");
    setNotice("");
    setOtpError("");

    if (!/^\d{6}$/.test(otp)) {
      setOtpError("Enter the 6-digit OTP from your email.");
      return;
    }

    setPending(true);
    try {
      await accountsApi.verifyEmail({ email, otp });
      sessionStorage.removeItem(timerKey);
      router.replace("/login");
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Unable to verify your email. Please try again.",
      );
    } finally {
      setPending(false);
    }
  }

  async function resendOtp() {
    if (
      resendAt === null ||
      Date.now() < resendAt ||
      resending ||
      pending ||
      !email
    ) return;

    setError("");
    setNotice("");
    setOtpError("");
    setResending(true);

    try {
      const result = await accountsApi.resendOtp(email);
      startCooldown(result.retry_after || RESEND_SECONDS);
      setOtp("");
      setNotice(result.message);
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 429) {
        startCooldown(caught.retryAfter ?? RESEND_SECONDS);
        setNotice("Please wait before requesting another OTP.");
      } else {
        setError(
          caught instanceof ApiError
            ? caught.message
            : "Unable to resend OTP. Please try again.",
        );
      }
    } finally {
      setResending(false);
    }
  }

  const timerText = `${String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:${String(secondsLeft % 60).padStart(2, "0")}`;

  if (!email) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-[#29231F]">
          Email missing
        </h1>
        <p className="mt-2 text-sm text-[#6B625B]">
          Open verification from the registration form.
        </p>
        <Link
          href="/login?mode=register"
          className="mt-5 inline-block font-semibold text-[#C8431C]"
        >
          Back to registration
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF0E8] text-[#E85629]">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-7 w-7"
          aria-hidden="true"
        >
          <rect x="3" y="5" width="18" height="14" rx="3" />
          <path d="m4 7 8 6 8-6" />
        </svg>
      </div>

      <h1 className="text-3xl font-bold tracking-tight text-[#29231F]">
        Verify your email
      </h1>
      <p className="mt-2 text-sm leading-6 text-[#6B625B]">
        Enter the 6-digit code sent to your email to complete registration.
      </p>

      <div className="mt-5 rounded-xl border border-[#E8DED0] bg-[#FAF7EF] px-4 py-3">
        <p className="text-xs font-semibold text-[#6B625B]">
          Verification email
        </p>
        <p className="mt-1 break-all font-semibold text-[#29231F]">
          {email}
        </p>
      </div>

      <form onSubmit={submit} noValidate className="mt-6 space-y-4">
        <div>
          <label htmlFor="otp" className="mb-2 block text-sm font-semibold">
            Verification code
          </label>
          <input
            id="otp"
            name="otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={otp}
            onChange={(event) => {
              setOtp(event.target.value.replace(/\D/g, "").slice(0, 6));
              setOtpError("");
              setError("");
            }}
            placeholder="000000"
            aria-invalid={!!otpError}
            aria-describedby={otpError ? "otp-error" : undefined}
            className="w-full rounded-xl border border-[#E4DACE] px-4 py-3 text-center text-2xl font-semibold tracking-[0.4em] outline-none focus:border-[#E85629] focus:ring-2 focus:ring-[#E85629]/15"
          />
          {otpError && (
            <p id="otp-error" role="alert" className="mt-2 text-sm text-red-700">
              {otpError}
            </p>
          )}
        </div>

        {error && (
          <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        {notice && (
          <p role="status" className="rounded-xl bg-[#FFF0E8] p-3 text-sm text-[#6B625B]">
            {notice}
          </p>
        )}

        <button
          type="submit"
          disabled={pending || resending}
          className="w-full rounded-xl bg-[#E85629] px-5 py-3 font-semibold text-white hover:bg-[#C8431C] disabled:opacity-60"
        >
          {pending ? "Verifying..." : "Verify email"}
        </button>
      </form>

      <div className="mt-5 text-center text-sm text-[#6B625B]">
        <p>Didn’t receive the code?</p>
        {resendAt === null ? (
          <p className="mt-2">Loading...</p>
        ) : secondsLeft > 0 ? (
          <p className="mt-2 font-semibold">
            Resend available in {timerText}
          </p>
        ) : (
          <button
            type="button"
            onClick={resendOtp}
            disabled={resending || pending}
            className="mt-2 rounded px-2 py-1 font-semibold text-[#C8431C] underline underline-offset-4 disabled:opacity-60"
          >
            {resending ? "Sending..." : "Resend OTP"}
          </button>
        )}
      </div>

      <p className="mt-5 text-center text-sm text-[#6B625B]">
        <Link href="/login" className="font-semibold text-[#C8431C] hover:underline">
          Back to sign in
        </Link>
      </p>
    </>
  );
}