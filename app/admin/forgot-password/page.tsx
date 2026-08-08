"use client";

import { useEffect, useState } from "react";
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
import { FaExclamationCircle } from "react-icons/fa";


const formSchema = z.object({
  email: z.string().min(1, "Email is required").email("Enter a valid email address"),
});

type FormValues = z.infer<typeof formSchema>;


export default function ForgotPasswordPage() {
    const router = useRouter();
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [checkingSession, setCheckingSession] = useState(true);


    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        mode: "onBlur",
        defaultValues: {
        email: "",
        },
    });

    useEffect(() => {
        (async () => {
            const { data } = await supabase.auth.getSession();
            if (data.session) {
                router.push("/");
                return;
            }
            setCheckingSession(false);
        })();
    }, [router]);

    const onSubmit = async (values: FormValues) => {
        setErrorMessage(null);
        setLoading(true);
        try {
        const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
            redirectTo: `${window.location.origin}/admin/reset-password`,
        });

        if (error) throw error;

        setSubmitted(true);
        } catch (err: unknown) {
        const error = err as Error;
        setErrorMessage(error.message || "Failed to send reset email.");
        } finally {
        setLoading(false);
        }
    };

    if (checkingSession) {
        return (
            <div id="change-password" className="flex items-center justify-center my-5">
                <Card className="w-full max-w-xl [--card-spacing:--spacing(10)]">
                    <CardHeader>
                        <CardTitle className="text-2xl">Forgot password?</CardTitle>
                    </CardHeader>
                    <CardContent className="mb-10">
                        <p className="text-sm text-muted-foreground">Checking session...</p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return(
        <div id="change-password" className="flex items-center justify-center my-5">
            <Card className="w-full max-w-xl [--card-spacing:--spacing(10)]">
                <CardHeader className="pb-1">
                    <CardTitle className="text-2xl">Forgot password?</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                        Please enter the email associated with the account.
                    </p>
                </CardHeader>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <CardContent className="space-y-6 px-10 pb-2">
                        {errorMessage && (
                        <div className="flex items-center gap-2 rounded bg-destructive/15 p-3 text-sm text-destructive">
                            <FaExclamationCircle className="h-4 w-4 shrink-0" />
                            <span>{errorMessage}</span>
                        </div>
                        )}

                        {submitted ? (
                        <p className="text-sm text-muted-foreground mb-5">
                            A password reset link has been sent. Please check your email.
                        </p>
                        ) : (
                        <div className="grid gap-3 mb-6">
                            <Label htmlFor="login-email">
                            Email<span className="text-destructive">*</span>
                            </Label>
                            <Input
                            id="login-email"
                            type="email"
                            placeholder="juandelacruz@example.com"
                            disabled={loading}
                            {...form.register("email")}
                            />
                            {form.formState.errors.email && (
                            <p className="flex items-center gap-1.5 text-sm text-destructive">
                                <FaExclamationCircle className="h-4 w-4" />
                                {form.formState.errors.email.message}
                            </p>
                            )}
                        </div>
                        )}
                    </CardContent>
                    <CardFooter className="grid grid-cols-2 gap-4 px-10 py-5">
                        <Button variant="outline" className="h-10 w-full" asChild>
                        <Link href="/">Cancel</Link>
                        </Button>
                        <Button
                        type="submit"
                        disabled={loading || submitted}
                        className="h-10 w-full"
                        >
                        {loading ? "Sending..." : "Submit"}
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );


}