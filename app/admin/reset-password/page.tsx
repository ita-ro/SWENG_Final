"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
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
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useSearchParams } from "next/navigation";

const passwordReqs = z
  .string()
  .min(8, "New password must be at least 8 characters")
  .regex(/[a-z]/, "New password must include a lowercase letter")
  .regex(/[A-Z]/, "New password must include an uppercase letter")
  .regex(/[0-9]/, "New password must include a number")
  .regex(/[!@#$%^&*()_+\-=[\]{};'\\:"|<>?,./`~]/, "New password must include a special character");

const formSchema = z
  .object({
    newPassword: passwordReqs,
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "New passwords do not match",
    path: ["confirmPassword"],
  });

type FormValues = z.infer<typeof formSchema>;

type SessionStatus = "checking" | "ready" | "invalid";

function ResetPasswordPageInner() {

    const router = useRouter();
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    // for showing password when typing
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    // for checking forgot password confirmation status
    const [sessionStatus, setSessionStatus] = useState<SessionStatus>("checking");
    
    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        mode: "onBlur",
        defaultValues: {
          newPassword: "",
          confirmPassword: "",
        },
    });

    const searchParams = useSearchParams();

    // A valid reset link carries token_hash + type in the URL. We verify
    // it directly here instead of relying on the PASSWORD_RECOVERY auth
    // event, which Supabase's SDK doesn't fire reliably for this flow.
    useEffect(() => {
        const token_hash = searchParams.get("token_hash");
        const type = searchParams.get("type");

        if (!token_hash || type !== "recovery") {
            setSessionStatus("invalid");
            return;
        }

        (async () => {
            const { error } = await supabase.auth.verifyOtp({
                token_hash,
                type: "recovery",
            });

            setSessionStatus(error ? "invalid" : "ready");
        })();
    }, [searchParams]);

    // Sign out of the temporary session on the way out, either after a
    // successful reset or if the user backs out - so this recovery session
    // doesn't linger as a real "logged in" state.
    const handleCancel = async () => {
        await supabase.auth.signOut();
        router.push("/");
    };

    const onSubmit = async (values: FormValues) => {
        setErrorMessage(null);
        setLoading(true);
        try {
        const { error: updateError } = await supabase.auth.updateUser({
            password: values.newPassword,
        });

        if (updateError) throw updateError;

        setSuccessMessage("Your password has been updated successfully.");
        await supabase.auth.signOut();
        setTimeout(() => {
            router.push("/");
        }, 1500);

        } catch (err: unknown) {
            const error = err as Error;
            setErrorMessage(error.message || "Failed to reset password.");
        } finally {
            setLoading(false);
        }
    };

    return(
        <div id="change-password" className="flex items-center justify-center my-5">
            <Card className="w-full max-w-xl [--card-spacing:--spacing(10)]">
                <CardHeader>
                <CardTitle className="text-2xl">Reset Password</CardTitle>
                </CardHeader>

                {sessionStatus === "checking" && (
                <CardContent className="mb-10">
                    <p className="text-sm text-muted-foreground">
                    Verifying your reset link...
                    </p>
                </CardContent>
                )}

                {sessionStatus === "invalid" && (
                <>
                    <CardContent className="mb-6">
                    <p className="text-destructive text-sm">
                        This password reset link is invalid or has expired. Please
                        request a new one.
                    </p>
                    </CardContent>
                    <CardFooter>
                    <Button className="h-10 w-full" asChild>
                        <Link href="/admin/forgot-password">Request a new link</Link>
                    </Button>
                    </CardFooter>
                </>
                )}

                {sessionStatus === "ready" && (
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        <CardContent className="mb-10">
                            <div className="flex flex-col gap-6">
                                <div className="grid gap-6">
                                    <div className="grid gap-3">
                                        <Label htmlFor="new-password">
                                            New Password<span className="text-destructive">*</span>
                                        </Label>
                                        <div className="relative">
                                            <Input
                                            id="new-password"
                                            type={showNewPassword ? "text" : "password"}
                                            autoComplete="new-password"
                                            {...form.register("newPassword")}
                                            />
                                            <button
                                            type="button"
                                            onClick={() => setShowNewPassword((prev) => !prev)}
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
                                            {...form.register("confirmPassword")}
                                            />
                                            <button
                                            type="button"
                                            onClick={() => setShowConfirmPassword((prev) => !prev)}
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
                            {successMessage && (
                                <p className="text-green-600 text-sm mt-4">{successMessage}</p>
                            )}
                            {errorMessage && (
                                <p className="text-destructive text-sm mt-4">{errorMessage}</p>
                            )}
                        </CardContent>
                        <CardFooter>
                            <div className="w-full grid grid-cols-2 gap-5">
                            <Button
                                type="button"
                                variant="outline"
                                className="h-10 w-full"
                                onClick={handleCancel}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={loading || !!successMessage} className="h-10 w-full">
                                {loading ? "Updating..." : "Update Password"}
                            </Button>
                            </div>
                        </CardFooter>
                    </form>
                )}
            </Card>
        </div>
    );

}

export default function ResetPasswordPage() {
    return (
        <Suspense fallback={null}>
            <ResetPasswordPageInner />
        </Suspense>
    );
}