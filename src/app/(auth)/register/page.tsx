"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signInWithPopup } from "firebase/auth";
import { Eye, EyeOff, Mail, Lock, User, Loader2, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { DimeLogo } from "@/components/brand/DimeLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  getFirebaseClientAuth,
  getFirebaseGoogleProvider,
} from "@/lib/firebase-client";
import {
  getGoogleClientErrorMessage,
  getGoogleServerErrorMessage,
} from "@/lib/firebase-auth-errors";
import { signIn } from "next-auth/react";

const REGISTER_ERROR_MESSAGES: Record<string, string> = {
  CredentialsSignin:
    "Account created, but sign in failed. Please sign in manually.",
  MissingCSRF: "Session expired. Please try again.",
  Default: "Account created, but automatic sign in failed. Please sign in.",
};

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: normalizedName,
          email: normalizedEmail,
          password,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        setError(errorText || "Registration failed");
        return;
      }

      // Auto-login after registration through NextAuth client helper.
      const signInResult = await signIn("credentials", {
        email: normalizedEmail,
        password,
        redirect: false,
        callbackUrl: "/dashboard",
      });

      if (signInResult?.ok) {
        router.replace("/dashboard");
      } else {
        setError(
          REGISTER_ERROR_MESSAGES[signInResult?.error ?? "Default"] ??
            REGISTER_ERROR_MESSAGES.Default,
        );
      }
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setGoogleLoading(true);

    try {
      const popupResult = await signInWithPopup(
        getFirebaseClientAuth(),
        getFirebaseGoogleProvider(),
      );

      const idToken = await popupResult.user.getIdToken();

      const result = await signIn("firebase-google", {
        idToken,
        redirect: false,
        callbackUrl: "/dashboard",
      });

      if (result?.error) {
        let code = (result as { code?: string })?.code;
        if (!code && result.url) {
          try {
            code = new URL(result.url, window.location.origin).searchParams.get("code") ?? undefined;
          } catch {
            // Ignore URL parsing errors
          }
        }
        console.error("NEXTAUTH_FIREBASE_SIGNIN_ERROR", result.error, code);
        setError(getGoogleServerErrorMessage(code || result.error));
        return;
      }

      if (!result?.ok) {
        setError(getGoogleServerErrorMessage(null));
        return;
      }

      router.replace("/dashboard");
    } catch (error: unknown) {
      console.error("FIREBASE_GOOGLE_CLIENT_ERROR", error);
      setError(getGoogleClientErrorMessage(error));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="w-full text-[#211D19] dark:text-[#F4F0E9]">
      {/* Mobile/Tablet Logo header */}
      <div className="flex items-center gap-2.5 mb-4 lg:hidden">
        <DimeLogo size="sm" />
        <span className="font-display font-black text-lg tracking-tight text-[#211D19] dark:text-[#F4F0E9] leading-none">
          DIME
        </span>
      </div>

      <h2 className="font-display text-2xl font-bold tracking-tight mb-1 text-[#211D19] dark:text-[#F4F0E9]">
        Create an account
      </h2>
      <p className="text-xs sm:text-sm text-[#625B54] mb-5 dark:text-[#9A9085]">
        Create your free workspace to start validating ideas.
      </p>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="mb-5 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-medium dark:border-rose-900/60 dark:bg-rose-950/35 dark:text-rose-300"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      <form className="space-y-3" onSubmit={handleSubmit}>
        <div className="space-y-1.5">
          <Label
            htmlFor="name"
            className="text-xs font-semibold text-[#4A433C] dark:text-[#C1B8AD]"
          >
            Full Name
          </Label>
          <div className="relative">
            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#877F76] w-4 h-4" />
            <Input
              id="name"
              type="text"
              placeholder="Alex Morgan"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="pl-10 h-11 border-[#E7E0D7] focus-visible:ring-[#EA580C] focus-visible:border-[#EA580C] text-sm rounded-xl bg-[#FCFAF7] dark:border-[#34302B] dark:bg-[#141311] dark:text-[#F4F0E9] dark:placeholder:text-[#776E65]"
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="email"
            className="text-xs font-semibold text-[#4A433C] dark:text-[#C1B8AD]"
          >
            Email Address
          </Label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#877F76] w-4 h-4" />
            <Input
              id="email"
              type="email"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-10 h-11 border-[#E7E0D7] focus-visible:ring-[#EA580C] focus-visible:border-[#EA580C] text-sm rounded-xl bg-[#FCFAF7] dark:border-[#34302B] dark:bg-[#141311] dark:text-[#F4F0E9] dark:placeholder:text-[#776E65]"
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="password"
            className="text-xs font-semibold text-[#4A433C] dark:text-[#C1B8AD]"
          >
            Password
          </Label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#877F76] w-4 h-4" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-10 pr-10 h-11 border-[#E7E0D7] focus-visible:ring-[#EA580C] focus-visible:border-[#EA580C] text-sm rounded-xl bg-[#FCFAF7] dark:border-[#34302B] dark:bg-[#141311] dark:text-[#F4F0E9] dark:placeholder:text-[#776E65]"
              required
            />
            <button
              type="button"
              suppressHydrationWarning
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#877F76] hover:text-[#211D19] dark:hover:text-[#F4F0E9] transition-colors cursor-pointer"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        <Button
          type="submit"
          disabled={loading || googleLoading}
          className="w-full bg-[#EA580C] hover:bg-[#DC4F0A] text-white h-11 text-sm font-semibold rounded-xl mt-2 shadow-sm shadow-orange-500/20 transition-all active:scale-[0.99] disabled:opacity-60 cursor-pointer"
        >
          {loading ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Creating account...
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5">
              Create Account
              <ArrowRight className="w-4 h-4" />
            </span>
          )}
        </Button>
      </form>

      <div className="relative my-4">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[#E7E0D7] dark:border-[#34302B]"></div>
        </div>
        <div className="relative flex justify-center text-[11px] font-semibold uppercase tracking-wider text-[#877F76]">
          <span className="bg-white dark:bg-[#201E1B] px-3">
            Or continue with
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 mb-4">
        <Button
          variant="outline"
          type="button"
          onClick={() => void handleGoogleSignIn()}
          disabled={googleLoading || loading}
          className="h-11 rounded-xl border-[#E7E0D7] text-xs font-semibold text-[#211D19] bg-[#FCFAF7] hover:bg-[#EFEAE2]/70 transition-colors dark:border-[#34302B] dark:bg-[#141311] dark:text-[#F4F0E9] dark:hover:bg-[#26231F] cursor-pointer"
        >
          {googleLoading ? (
            <span className="inline-flex items-center gap-1.5">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Connecting...
            </span>
          ) : (
            <>
              <svg
                className="w-4 h-4 mr-2"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              Google
            </>
          )}
        </Button>
        <Button
          variant="outline"
          type="button"
          className="h-11 rounded-xl border-[#E7E0D7] text-xs font-semibold text-[#211D19] bg-[#FCFAF7] hover:bg-[#EFEAE2]/70 transition-colors dark:border-[#34302B] dark:bg-[#141311] dark:text-[#F4F0E9] dark:hover:bg-[#26231F] cursor-pointer"
        >
          <svg
            className="w-4 h-4 mr-2"
            viewBox="0 0 24 24"
            fill="currentColor"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.161 22 16.416 22 12c0-5.523-4.477-10-10-10z"
            />
          </svg>
          GitHub
        </Button>
      </div>

      <div className="text-center">
        <p className="text-xs sm:text-sm font-medium text-[#625B54] dark:text-[#9A9085]">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#EA580C] hover:underline"
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
