"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Script from "next/script";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { FaExclamationCircle } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/lib/supabaseClient";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { FaEye, FaEyeSlash } from "react-icons/fa";

type Stage = "password" | "otp";

const formSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  otp: z.string().optional(), // only required/validated once stage === "otp"
});

type FormValues = z.infer<typeof formSchema>;

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: { theme?: string; size?: string; width?: number }
          ) => void;
        };
      };
    };
  }
}

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";

export default function Login() {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>("password");
  const [pendingEmail, setPendingEmail] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [gsiReady, setGsiReady] = useState(false);
  // for showing password when typing
  const [showPassword, setShowPassword] = useState(false);

  const hiddenButtonRef = useRef<HTMLDivElement>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    mode: "onBlur",
    defaultValues: {
      email: "",
      password: "",
      otp: "",
    },
  });

  const handlePasswordSubmit = async (values: FormValues) => {
    setErrorMessage(null);

    const valid = await form.trigger(["email", "password"]);
    if (!valid) return;

    setLoading(true);

    const { error: pwError } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    });
    if (pwError) {
      setErrorMessage(pwError.message);
      setLoading(false);
      return;
    }

    // Password was correct, but we don't want a real session yet —
    // drop it immediately so no protected route/RLS sees a valid user
    // until the OTP is verified.
    await supabase.auth.signOut();

    const { error: otpError } = await supabase.auth.signInWithOtp({
      email: values.email,
      options: { shouldCreateUser: false },
    });

    setLoading(false);

    if (otpError) {
      setErrorMessage(otpError.message);
      return;
    }

    setPendingEmail(values.email);
    setStage("otp");
  };

  // Stage 2: verify the 6-digit code
  const handleOtpSubmit = async (values: FormValues) => {
    setErrorMessage(null);

    if (!values.otp || values.otp.length !== 6) {
      form.setError("otp", { message: "Enter the 6-digit code we emailed you." });
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.verifyOtp({
      email: pendingEmail,
      token: values.otp,
      type: "email",
    });

    setLoading(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    sessionStorage.setItem("mfa_verified", "true");
    router.refresh();
    router.push("/");
  };

  const onSubmit = (values: FormValues) =>
    stage === "password" ? handlePasswordSubmit(values) : handleOtpSubmit(values);

  function getEmailFromGoogleToken(token: string): string | null {
    try {
      const base64Url = token.split(".")[1];
      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join("")
      );
      return JSON.parse(jsonPayload).email?.toLowerCase() ?? null;
    } catch {
      return null;
    }
  }

  // Google Credential Handler
  const handleCredentialResponse = useCallback(
    async (response: { credential: string }) => {
      setErrorMessage(null);
      setLoading(true);

      try {
        const userEmail = getEmailFromGoogleToken(response.credential);
        if (!userEmail) {
          setErrorMessage("Could not extract email from Google identity token.");
          setLoading(false);
          return;
        }

        const { data: allowed, error: dbError } = await supabase
          .from("allowed_emails")
          .select("email")
          .ilike("email", userEmail)
          .maybeSingle();

        if (dbError) {
          console.error("Database error checking allowed_emails:", dbError);
          setErrorMessage("Database permissions error. Check RLS policies.");
          setLoading(false);
          return;
        }

        if (!allowed) {
          console.warn(`Attempted login with unauthorized email: ${userEmail}`);
          setErrorMessage(`The email address "${userEmail}" is not authorized.`);
          setLoading(false);
          return;
        }

        const { error: authError } = await supabase.auth.signInWithIdToken({
          provider: "google",
          token: response.credential,
        });

        if (authError) {
          console.error("Supabase Auth API Error:", authError);
          setErrorMessage(authError.message || "Google Sign-In failed.");
          setLoading(false);
          return;
        }

        // NOTE: this still bypasses the OTP stage — say the word and I'll wire
        // it to send/verify the same email OTP before redirecting, like the
        // password path does.
        router.refresh();
        router.push("/");
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "An unexpected error occurred.";
        console.error("Unexpected error during Google login:", err);
        setErrorMessage(msg);
        setLoading(false);
      }
    },
    [router]
  );

  useEffect(() => {
    if (!gsiReady || !window.google || !hiddenButtonRef.current) return;
    if (!GOOGLE_CLIENT_ID) {
      console.warn("Missing NEXT_PUBLIC_GOOGLE_CLIENT_ID");
      return;
    }

    window.google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: handleCredentialResponse,
    });

    window.google.accounts.id.renderButton(hiddenButtonRef.current, {
      theme: "outline",
      size: "large",
    });
  }, [gsiReady, handleCredentialResponse]);

  const triggerGoogleSignin = () => {
    const button = hiddenButtonRef.current?.querySelector(
      'div[role="button"]'
    ) as HTMLElement | null;
    button?.click();
  };

  return (
    <>
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onLoad={() => setGsiReady(true)}
      />

      <Card className="w-full max-w-lg justify-center">
        <CardHeader className="px-10 py-5">
          <CardTitle className="text-2xl">Log in to your account</CardTitle>
        </CardHeader>

        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-6 px-10">
            {errorMessage && (
              <div className="flex items-center gap-2 rounded bg-destructive/15 p-3 text-sm text-destructive">
                <FaExclamationCircle className="h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="grid gap-3">
              <Label htmlFor="login-email">
                Email<span className="text-destructive">*</span>
              </Label>
              <Input
                id="login-email"
                type="email"
                placeholder="juandelacruz@example.com"
                disabled={loading || stage === "otp"}
                {...form.register("email")}
              />
              {form.formState.errors.email && (
                <p className="flex items-center gap-1.5 text-sm text-destructive">
                  <FaExclamationCircle className="h-4 w-4" />
                  {form.formState.errors.email.message}
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">
                  Password<span className="text-destructive">*</span>
                </Label>
                <Link
                  href="/admin/forgot-password"
                  className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                >
                  Forgot your password?
                </Link>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  disabled={loading || stage === "otp"}
                  autoComplete="password"
                  {...form.register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  tabIndex={-1}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground disabled:opacity-50"
                  >
                  {showPassword ? <FaEyeSlash className="h-4 w-4" /> : <FaEye className="h-4 w-4" />}
                </button>
              </div>
              {form.formState.errors.password && (
                <p className="flex items-center gap-1.5 text-sm text-destructive">
                  <FaExclamationCircle className="h-4 w-4" />
                  {form.formState.errors.password.message}
                </p>
              )}
            </div>

            {stage === "otp" && (
              <Field className="w-full my-5">
                <FieldLabel htmlFor="digits-only">
                  Enter the code sent to {pendingEmail}
                </FieldLabel>
                <Controller
                  control={form.control}
                  name="otp"
                  render={({ field }) => (
                    <InputOTP
                      id="digits-only"
                      maxLength={6}
                      pattern={REGEXP_ONLY_DIGITS}
                      value={field.value ?? ""}
                      onChange={field.onChange}
                    >
                      <InputOTPGroup>
                        {[0, 1, 2, 3, 4, 5].map((i) => (
                          <InputOTPSlot key={i} index={i} />
                        ))}
                      </InputOTPGroup>
                    </InputOTP>
                  )}
                />
                {form.formState.errors.otp && (
                  <p className="text-destructive text-sm">
                    {form.formState.errors.otp.message}
                  </p>
                )}
              </Field>
            )}

            {stage === "password" && (
              <>
                <div className="my-6 grid grid-cols-3 items-center">
                  <hr className="border-border" />
                  <span className="text-center text-sm text-muted-foreground">Or</span>
                  <hr className="border-border" />
                </div>

                <Button
                  type="button"
                  variant="outline"
                  onClick={triggerGoogleSignin}
                  disabled={loading || !gsiReady}
                  className="h-10 w-full flex gap-2 items-center justify-center"
                >
                  <FcGoogle className="h-5 w-5" /> Sign in with Google
                </Button>

                <div ref={hiddenButtonRef} className="sr-only" aria-hidden="true" />
              </>
            )}
          </CardContent>

          <CardFooter className="grid grid-cols-2 gap-4 px-10 py-5">
            <Button variant="outline" className="h-10 w-full" asChild>
              <Link href="/">Cancel</Link>
            </Button>
            <Button type="submit" disabled={loading} className="h-10 w-full">
              {loading
                ? stage === "password" ? "Signing in..." : "Verifying..."
                : stage === "password" ? "Log in" : "Verify code"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </>
  );
}