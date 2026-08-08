"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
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
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { REGEXP_ONLY_DIGITS } from "input-otp"
import { Field, FieldLabel } from "@/components/ui/field"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import { FaEye, FaEyeSlash } from "react-icons/fa";

const passwordReqs = z
  .string()
  .min(8, "New password must be at least 8 characters")
  .regex(/[a-z]/, "New password must include a lowercase letter")
  .regex(/[A-Z]/, "New password must include an uppercase letter")
  .regex(/[0-9]/, "New password must include a number")
  .regex(/[!@#$%^&*()_+\-=[\]{};'\\:"|<>?,./`~]/, "New password must include a special character");

const formSchema = z
  .object({
    oldPassword: z.string().min(8, "Old password must be at least 8 characters"),
    newPassword: passwordReqs,
    confirmPassword: z.string(),
    nonce: z.string().optional(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "New passwords do not match",
    path: ["confirmPassword"],
  })
  .refine((data) => data.newPassword !== data.oldPassword, {
    message: "New password must be different from the old password",
    path: ["newPassword"],
  });

type FormValues = z.infer<typeof formSchema>;

export default function ChangePasswordPage() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  // Tracks whether we've sent the nonce yet — controls which stage is shown
  const [codeSent, setCodeSent] = useState(false);
  const [sending, setSending] = useState(false);
  // for showing password when typing
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    mode: "onBlur",
    defaultValues: {
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
      nonce: "",
    },
  });

  // Stage 1: verify old password, then trigger the emailed code
  const handleSendCode = async () => {
    setErrorMessage(null);

    // Only validate the password fields, not the nonce, before sending
    const valid = await form.trigger(["oldPassword", "newPassword", "confirmPassword"]);
    if (!valid) return;

    setSending(true);
    try {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError || !authData?.user) {
        throw new Error("You must be logged in to change your password.");
      }

      const email = authData.user.email;
      if (!email) {
        throw new Error("No email on this account — password change isn't available.");
      }

      // Verify old password is actually correct before sending a code
      const { error: reauthPwError } = await supabase.auth.signInWithPassword({
        email,
        password: form.getValues("oldPassword"),
      });
      if (reauthPwError) throw new Error("Old password is incorrect.");

      // Send the email code required for secure password change
      const { error: reauthError } = await supabase.auth.reauthenticate();
      if (reauthError) throw reauthError;

      setCodeSent(true);
    } catch (err: unknown) {
      const error = err as Error;
      setErrorMessage(error.message || "Failed to send verification code.");
    } finally {
      setSending(false);
    }
  };

  // Stage 2: confirm the nonce and apply the new password
  const onSubmit = async (values: FormValues) => {
    setErrorMessage(null);

    if (!values.nonce || values.nonce.length !== 6) {
      form.setError("nonce", { message: "Enter the 6-digit code we emailed you." });
      return;
    }

    setLoading(true);
    console.log("submitting nonce:", JSON.stringify(values.nonce));
    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password: values.newPassword,
        current_password: values.oldPassword,
        nonce: values.nonce,
      });

        if (updateError) {
            console.log("Full Supabase error:", updateError); // check .status, .code, .message
            throw updateError;
        }

      router.push("/");
    } catch (err: unknown) {
      const error = err as Error;
      setErrorMessage(error.message || "Failed to update password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="change-password" className="flex items-center justify-center my-5">
      <Card className="w-full max-w-xl [--card-spacing:--spacing(10)]">
        <CardHeader>
          <CardTitle className="text-2xl">Change Password</CardTitle>
        </CardHeader>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="mb-10">
            <div className="flex flex-col gap-6">
              <div className="grid gap-6">
                <div className="grid gap-3">
                  <Label htmlFor="old-password">
                    Old Password<span className="text-destructive">*</span>
                  </Label>
                  <div className="relative">
                    <Input
                      id="old-password"
                      type={showOldPassword ? "text" : "password"}
                      autoComplete="current-password"
                      disabled={codeSent}
                      {...form.register("oldPassword")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowOldPassword((prev) => !prev)}
                      disabled={codeSent}
                      tabIndex={-1}
                      aria-label={showOldPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground disabled:opacity-50"
                    >
                      {showOldPassword ? <FaEyeSlash className="h-4 w-4" /> : <FaEye className="h-4 w-4" />}
                    </button>
                  </div>
                  {form.formState.errors.oldPassword && (
                    <p className="text-destructive text-sm">
                      {form.formState.errors.oldPassword.message}
                    </p>
                  )}
                </div>
                <div className="grid gap-3">
                  <Label htmlFor="new-password">
                    New Password<span className="text-destructive">*</span>
                  </Label>
                  <div className="relative">
                    <Input
                      id="new-password"
                      type={showNewPassword ? "text" : "password"}
                      autoComplete="new-password"
                      disabled={codeSent}
                      {...form.register("newPassword")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      disabled={codeSent}
                      tabIndex={-1}
                      aria-label={showNewPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground disabled:opacity-50"
                    >
                      {showNewPassword ? <FaEyeSlash className="h-4 w-4" /> : <FaEye className="h-4 w-4" />}
                    </button>
                  </div>
                  {form.formState.errors.newPassword && (
                    <p className="text-destructive text-sm">
                      {form.formState.errors.newPassword.message}
                    </p>
                  )}
                </div>
                <div className="grid gap-3">
                  <Label htmlFor="confirm-password">
                    Confirm your password<span className="text-destructive">*</span>
                  </Label>
                  <div className="relative">
                    <Input
                      id="confirm-password"
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      disabled={codeSent}
                      {...form.register("confirmPassword")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      disabled={codeSent}
                      tabIndex={-1}
                      aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground disabled:opacity-50"
                    >
                      {showConfirmPassword ? <FaEyeSlash className="h-4 w-4" /> : <FaEye className="h-4 w-4" />}
                    </button>
                  </div>
                  {form.formState.errors.confirmPassword && (
                    <p className="text-destructive text-sm">
                      {form.formState.errors.confirmPassword.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {errorMessage && (
              <p className="text-destructive text-sm mt-4">{errorMessage}</p>
            )}

            {!codeSent ? (
              <Button
                type="button"
                className="mt-6 w-full h-10"
                onClick={handleSendCode}
                disabled={sending}
              >
                {sending ? "Sending code..." : "Send verification code"}
              </Button>
            ) : (
              <div className="grid gap-3 mt-6 justify-content-center">
                <Field className="w-full">
                    <FieldLabel htmlFor="digits-only">Enter the OTP we sent you</FieldLabel>
                    <Controller
                        control={form.control}
                        name="nonce"
                        render={({ field }) => (
                        <InputOTP
                            id="digits-only"
                            maxLength={6}
                            pattern={REGEXP_ONLY_DIGITS}
                            value={field.value}
                            onChange={field.onChange}
                        >
                            <InputOTPGroup>
                            <InputOTPSlot index={0} />
                            <InputOTPSlot index={1} />
                            <InputOTPSlot index={2} />
                            <InputOTPSlot index={3} />
                            <InputOTPSlot index={4} />
                            <InputOTPSlot index={5} />
                            </InputOTPGroup>
                        </InputOTP>
                        )}
                    />
                    {form.formState.errors.nonce && (
                        <p className="text-destructive text-sm">
                        {form.formState.errors.nonce.message}
                        </p>
                    )}
                    </Field>
              </div>
            )}
          </CardContent>

          <CardFooter>
              {codeSent ? (
                <div className="w-full grid grid-cols-2 gap-5">
                    <Button variant="outline" className="h-10 w-full" asChild>
                        <Link href="/">Cancel</Link>
                    </Button>
                    <Button type="submit" disabled={loading} className="h-10 w-full">
                        {loading ? "Updating..." : "Update Password"}
                    </Button>
                 </div>
              ) : <Button variant="outline" className="h-10 w-full" asChild>
                <Link href="/">Cancel</Link>
            </Button> }
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}