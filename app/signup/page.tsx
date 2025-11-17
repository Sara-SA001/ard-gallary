"use client";

import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { HiEye, HiEyeOff } from "react-icons/hi";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";

// === مخطط التحقق (كما هو بالضبط) ===
const schema = yup
  .object({
    name: yup.string().required("اسم المستخدم مطلوب"),
    email: yup
      .string()
      .email("بريد إلكتروني غير صالح")
      .required("الإيميل مطلوب"),
    password: yup
      .string()
      .min(6, "كلمة المرور يجب أن تكون 6 أحرف على الأقل")
      .max(8, "كلمة المرور يجب ألا تتجاوز 20 حرف")
      .required("كلمة المرور مطلوبة"),
  })
  .required();

export default function SignUpPage() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
  });

  // === mutation (كما هو) ===
  const mutation = useMutation({
    mutationFn: (userData: any) => {
      return axios.post("http://192.168.0.11:4000/api/auth/register", userData);
    },
    onSuccess: (response) => {
      console.log("API response:", response.data);
      console.log("تم انشاء حساب بنجاح");
      toast.success("Account created successfully!", {
        icon: "success",
        style: {
          background: "linear-gradient(135deg, #d4edda, #a3e4b1)",
          color: "#155724",
          borderRadius: "12px",
          fontWeight: "600",
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
        },
      });
    },
    onError: (error) => {
      console.error("API error:", error);
      toast.error("Signup failed!", {
        icon: "warning",
        style: {
          background: "linear-gradient(135deg, #f8d7da, #f5c2c7)",
          color: "#721c24",
          borderRadius: "12px",
          fontWeight: "600",
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
        },
      });
    },
  });

  // === معالجة الإرسال (كما هو) ===
  const onSignupSubmit = (data: any) => {
    sessionStorage.setItem(
      "userData",
      JSON.stringify({
        email: data.email,
        password: data.password,
      })
    );
    mutation.mutate(data);
    router.replace(`/`);
  };

  const [showPassword, setShowPassword] = useState(false);

  return (
    <>
      <Toaster position="top-center" />
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          {/* Glassmorphic Card */}
          <div className="backdrop-blur-xl bg-white/80 shadow-2xl rounded-3xl p-8 border border-white/20">
            <div className="text-center mb-8">
              <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-pink-400 to-purple-500 rounded-2xl flex items-center justify-center shadow-lg">
                <svg
                  className="w-10 h-10 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4.354a4 4 0 110 5.292M15 21H9a3 3 0 01-3-3v-1.5m0 0a5.002 5.002 0 0010 0m-10 0V18a3 3 0 013-3h6a3 3 0 013 3v1.5"
                  />
                </svg>
              </div>
              <h2 className="text-3xl font-bold text-gray-800">
                Create Account
              </h2>
              <p className="text-gray-500 mt-2">Join us and start exploring</p>
            </div>

            <form onSubmit={handleSubmit(onSignupSubmit)} className="space-y-6">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  {...register("name")}
                  placeholder="John Doe"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-4 focus:ring-purple-200 focus:border-purple-500 outline-none transition-all duration-300 bg-white/70 backdrop-blur"
                />
                {errors.name && (
                  <p className="mt-2 text-sm text-red-600 animate-pulse">
                    {errors.name.message}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  {...register("email")}
                  placeholder="you@example.com"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-4 focus:ring-purple-200 focus:border-purple-500 outline-none transition-all duration-300 bg-white/70 backdrop-blur"
                />
                {errors.email && (
                  <p className="mt-2 text-sm text-red-600 animate-pulse">
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    {...register("password")}
                    placeholder="••••••••"
                    className="w-full px-4 py-3 pr-12 rounded-xl border border-gray-200 focus:ring-4 focus:ring-purple-200 focus:border-purple-500 outline-none transition-all duration-300 bg-white/70 backdrop-blur"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-purple-600 transition-colors"
                  >
                    {showPassword ? (
                      <HiEyeOff size={20} />
                    ) : (
                      <HiEye size={20} />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-2 text-sm text-red-600 animate-pulse">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={mutation.isPending}
                className={`w-full py-3.5 rounded-xl font-semibold text-white shadow-lg transition-all duration-300 transform hover:scale-[1.02] active:scale-100 ${
                  mutation.isPending
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700"
                }`}
              >
                {mutation.isPending ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Creating Account...
                  </span>
                ) : (
                  "Sign Up"
                )}
              </button>
            </form>

            {/* Login Link */}
            <p className="text-center text-sm text-gray-600 mt-6">
              Already have an account?{" "}
              <span
                onClick={() => router.push("/login")}
                className="font-medium text-purple-600 hover:text-purple-700 cursor-pointer hover:underline transition-colors"
              >
                Sign in
              </span>
            </p>
          </div>

          {/* Background Effects */}
          <div className="fixed top-20 left-10 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
          <div className="fixed bottom-20 right-10 w-80 h-80 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse animation-delay-2000"></div>
        </div>
      </div>
    </>
  );
}
