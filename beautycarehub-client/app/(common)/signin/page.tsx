"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Eye, EyeOff, Mail, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useRouter, useSearchParams } from "next/navigation";
import { loginUser } from "@/modules/AuthService";
import { useUser } from "@/modules/context/UserContext";
import Logo from "@/components/Logo";


const signInSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type SignInFormValues = z.infer<typeof signInSchema>;

export default function SignInPage() {
  const [showPassword, setShowPassword] = useState(false);
  const { refetchUser } = useUser();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirectPath");

  const form = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: SignInFormValues) => {
    try {
      const res = await loginUser(values);

      if (!res?.success) {
        toast.error(res?.message || "Something went wrong", {
          className: "bg-red-600 text-white border-red-600",
        });
        return;
      }

      toast.success(res?.message || "Login successful", {
        className: "bg-red-600 text-white border-red-600",
      });

      await refetchUser();

      if (redirect) {
        router.push(redirect);
      } else {
        router.push("/");
      }

      form.reset();
    } catch (error: any) {
      toast.error(error?.message || "Something went wrong");
    }
  };

  return (
    <section className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Side */}
        <div className="hidden lg:flex flex-col justify-center rounded-3xl bg-white border shadow-sm p-10">
          {/* ✅ Logo */}
          <Link
            href="/"
            className="flex items-center gap-2 font-extrabold text-2xl tracking-wide"
          >
            <Logo />
            <span className="text-red-600">Beauty Care Hub BD</span>
          </Link>

          <h2 className="text-3xl font-bold text-gray-900 mt-8">
            Welcome back! 👋
          </h2>
          <p className="text-gray-600 mt-3 leading-relaxed">
            Sign in to manage your orders, add to cart, and get the best gift
            offers for every special moment.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-4">
            <div className="rounded-2xl border bg-red-50 p-4">
              <p className="text-sm font-semibold text-gray-900">
                Fast Delivery 🚚
              </p>
              <p className="text-sm text-gray-600 mt-1">
                Across your city with care
              </p>
            </div>

            <div className="rounded-2xl border bg-red-50 p-4">
              <p className="text-sm font-semibold text-gray-900">
                Best Deals 💝
              </p>
              <p className="text-sm text-gray-600 mt-1">
                Discounts on trending gifts
              </p>
            </div>
          </div>
        </div>

        {/* Right Side */}
        <div className="rounded-3xl bg-white border shadow-sm p-8 md:p-10">
          {/* ✅ Mobile logo */}
          <div className="flex lg:hidden items-center justify-center mb-6">
            <Link
              href="/"
              className="flex items-center gap-2 font-extrabold text-2xl tracking-wide"
            >
              <Logo />
              <span className="text-red-600">
                Beauty Care Hub BD
              </span>
            </Link>
          </div>

          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            Log In
          </h1>
          <p className="text-sm text-gray-600 mt-2">
            Enter your email and password to continue.
          </p>

          {/* ✅ Shadcn Form */}
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="mt-6 space-y-4"
            >
              {/* Email */}
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Address</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <Input
                          {...field}
                          type="email"
                          placeholder="you@example.com"
                          className="h-12 pl-10 rounded-full"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Password */}
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <Input
                          {...field}
                          type={showPassword ? "text" : "password"}
                          placeholder="Enter your password"
                          className="h-12 pl-10 pr-12 rounded-full"
                        />

                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-red-600 transition"
                        >
                          {showPassword ? (
                            <EyeOff className="h-5 w-5" />
                          ) : (
                            <Eye className="h-5 w-5" />
                          )}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Submit */}
              <Button
                type="submit"
                disabled={form.formState.isSubmitting}
                className="w-full h-12 rounded-full bg-red-600 hover:bg-red-700"
              >
                {form.formState.isSubmitting ? "Logging in..." : "Log In"}
              </Button>
            </form>
          </Form>

          {/* Sign Up */}
          <p className="text-sm text-gray-600 mt-6 text-center">
            Don’t have an account?{" "}
            <Link
              href="/signup"
              className="text-red-600 font-semibold hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
