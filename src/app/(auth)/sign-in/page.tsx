"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import * as z from "zod"
import { useSignInWithEmailAndPassword } from 'react-firebase-hooks/auth'
import { auth } from "@/lib/firebase/config"
import { useRouter } from 'next/navigation';
import { createSession } from "@/actions/session";

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import { useAuthState } from 'react-firebase-hooks/auth';
import { useEffect } from "react"
import Logo from "@/components/layout/Logo"

const formSchema = z
  .object({
    email: z
      .string()
      .email("Invalid email address"),

    key: z
      .string()
      .min(6, "Key must be at least 6 characters.")
  });

/**
 * Sign-in page that authenticates a user with email and password
 * using Firebase Authentication and redirects to the dashboard on success.
 */
export default function SignIn() {

  const [signInUser, newUser, loading, error] = useSignInWithEmailAndPassword(auth);
  const router = useRouter();

  const [user, loadingUser] = useAuthState(auth);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    mode: "onChange",
    defaultValues: {
      email: "",
      key: "",
    },
  })

  // The server needs a session before the dashboard loads its data.
  useEffect(() => {
    if (!loadingUser && user) {
      user.getIdToken()
        .then(createSession)
        .then(() => router.replace("/dashboard"))
        .catch((err) => console.error(err))
    }
  }, [user, loadingUser, router])

  if (loadingUser) {
    return <div>Checking if logged in...</div>
  }

  if (user) {
    return null // oder Loader
  }

  async function onSubmit(data: z.infer<typeof formSchema>) {
    try {
      // the effect above creates the session and redirects
      await signInUser(data.email, data.key);
    } catch (err) {
      console.error(err);
    } finally {
      form.reset();
    }
  }

  return (
    <Card className="w-full sm:max-w-md">
      <CardHeader className="flex flex-col items-center gap-4">
        <Logo classnames="w-60 h-14"></Logo>
        <div className="text-center">
          <CardTitle>Sign in</CardTitle>
          <span>
            Enter your account details
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <form id="sign-in" onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="email">
                    Email
                  </FieldLabel>
                  <Input
                    {...field}
                    id="email"
                    data-testid="email"
                    aria-invalid={fieldState.invalid}
                    placeholder="john10@gmail.com"
                    autoComplete="email"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name="key"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="key">
                    Key
                  </FieldLabel>
                  <Input
                    {...field}
                    id="key"
                    data-testid="key"
                    type="password"
                    aria-invalid={fieldState.invalid}
                    placeholder="******"
                    autoComplete="off"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter>
        <Field orientation="vertical">
          <Button type="submit"
          data-testid="sign-in" form="sign-in" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
          </Button>
          {error && (
            <p className="text-red-500 text-sm mt-2 text-center">
              {error.message}
            </p>
          )}
          <div className="flex flex-row gap-1 justify-center text-sm text-muted-foreground">
            <span>Don’t have an account?</span>
            <Link href="/sign-up" className="underline 
            font-extrabold hover:underline">
              Sign up
            </Link>
          </div>
        </Field>
      </CardFooter>
    </Card>
  )
}
