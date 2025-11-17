"use client";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { HiEye, HiEyeOff } from "react-icons/hi";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";

export interface Response {
  message: string;
  success: boolean;
  data: { user: User; token: string };
}

export interface User {
  email: string;
  password: string;
}

// === مخطط التحقق (كما هو) ===
const schema = yup.object({
  email: yup.string().email("بريد غير صالح").required("الإيميل مطلوب"),
  password: yup.string().required("كلمة المرور مطلوبة"),
});

const LogInPage = () => {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
  });

  const [showPassword, setShowPassword] = useState(false);

  // === جلب البيانات من sessionStorage (كما هو) ===
  useEffect(() => {
    const storedUser = sessionStorage.getItem("userData");
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setValue("email", parsedUser.email || "");
      setValue("password", parsedUser.password || "");
    }
  }, [setValue]);

  // === mutation (كما هو) ===
  const mutation = useMutation({
    mutationFn: async (userData: any) => {
      const response = await axios.post(
        "http://192.168.0.11:4000/api/auth/login",
        userData
      );
      sessionStorage.setItem("tokenData", response.data.data.token);
      return response;
    },
    onSuccess: (response) => {
      console.log("API response:", response.data);
      toast.success("Login successful!", {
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
      toast.error("Login failed!", {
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
  const onSubmit = (data: any) => {
    console.log("Data:", data);
    const storedUser = sessionStorage.getItem("userData");
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      if (
        data.email === parsedUser.email &&
        data.password === parsedUser.password
      ) {
        console.log("تم تسجيل الدخول بنجاح");
        router.push(`/home`);
      } else {
        alert("البريد الإلكتروني أو كلمة المرور غير صحيحة");
      }
    } else {
      alert("لا يوجد حساب مسجل. أنشئ حساب أولاً");
      router.push(`/signup`);
    }
    mutation.mutate(data);
  };

  const handleClick = () => {
    router.push(`/signup`);
  };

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
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              </div>
              <h2 className="text-3xl font-bold text-gray-800">Welcome Back</h2>
              <p className="text-gray-500 mt-2">Sign in to your account</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Email Input */}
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

              {/* Password Input */}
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
                    Signing in...
                  </span>
                ) : (
                  "Sign In"
                )}
              </button>
            </form>

            {/* Signup Link */}
            <p className="text-center text-sm text-gray-600 mt-6">
              Don't have an account?{" "}
              <span
                onClick={handleClick}
                className="font-medium text-purple-600 hover:text-purple-700 cursor-pointer hover:underline transition-colors"
              >
                Sign up now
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
};

export default LogInPage;
