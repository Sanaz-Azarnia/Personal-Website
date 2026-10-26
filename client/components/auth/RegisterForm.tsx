"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { UserPlus, Loader2, Eye, EyeOff } from "lucide-react";
import { PhoneInput } from "react-international-phone";
import "react-international-phone/style.css";
import { useLanguageContext } from "@/contexts/LanguageContext";
import { registerAction } from "@/lib/actions/auth";

const registerSchema = z
  .object({
    firstName: z.string().min(2, "First name must be at least 2 characters"),
    lastName: z.string().min(2, "Last name must be at least 2 characters"),
    email: z.string().email("Please enter a valid email address"),
    phoneNumber: z
      .string()
      .min(8, "Phone number is too short")
      .refine((val) => val.startsWith("+"), "Phone number must include country code"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Must contain at least one uppercase letter")
      .regex(/[a-z]/, "Must contain at least one lowercase letter")
      .regex(/[0-9]/, "Must contain at least one number"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

const translations = {
  fa: {
    headH: "اکانت خود را بسازید",
    headP: "برای شروع ثبت نام کنید",
    firstname: "نام",
    lastname: "نام خانوادگی",
    email: "ایمیل",
    phoneNumber: "شماره تلفن",
    password: "رمز عبور",
    confirmPassword: "تأیید رمز عبور",
    creating1: "در حال ثبت نام",
    creating2: "ثبت نام",
    account: "اکانت دارید ؟",
    signIn: "ورود",
  },
  en: {
    headH: "Create Account",
    headP: "Sign up to get started",
    firstname: "First Name",
    lastname: "Last Name",
    email: "Email",
    phoneNumber: "Phone Number",
    password: "Password",
    confirmPassword: "Confirm Password",
    creating1: "Creating Account...",
    creating2: "Create Account",
    account: "Already have an account?",
    signIn: "Sign in",
  }
};

export default function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [phoneValue, setPhoneValue] = useState("");

  const { locale } = useLanguageContext();
  const t = translations[locale];

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    mode: "onChange",
  });

  const phoneNumberValue = watch("phoneNumber");

  async function onSubmit(data: RegisterFormData) {
    setError(null);

    const finalPhoneNumber = data.phoneNumber || phoneValue;
    if (!finalPhoneNumber || finalPhoneNumber === "+") {
      setError("Please enter a valid phone number");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("firstName", data.firstName);
      formData.append("lastName", data.lastName);
      formData.append("email", data.email);
      formData.append("password", data.password);
      formData.append("phoneNumber", finalPhoneNumber);

      const result = await registerAction(formData);

      if (result?.error) {
        setError(result.error);
        return;
      }

      router.push(`/verify-email?email=${encodeURIComponent(data.email)}`);
    } catch (err) {
      setError("An unexpected error occurred");
      console.error("Register error:", err);
    }
  }

  return (
    <div className="w-full max-w-md">
      <div className="text-center mb-8">
        <div className="w-16 h-16 rounded-full bg-sky-500/10 border border-sky-500/20 flex items-center justify-center mx-auto mb-4">
          <UserPlus className="w-8 h-8 text-sky-400" />
        </div>
        <h1 className="text-3xl font-bold text-zinc-100">{t.headH}</h1>
        <p className="text-zinc-400 mt-2">{t.headP}</p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-8 space-y-5"
      >
        {error && (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg px-4 py-3 text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="firstName" className="block text-zinc-400 text-sm mb-2">
              {t.firstname}
            </label>
            <input
              {...register("firstName")}
              id="firstName"
              type="text"
              placeholder="John"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-sky-500/50 transition-colors"
            />
            {errors.firstName && (
              <p className="text-rose-400 text-xs mt-1">{errors.firstName.message}</p>
            )}
          </div>
          <div>
            <label htmlFor="lastName" className="block text-zinc-400 text-sm mb-2">
              {t.lastname}
            </label>
            <input
              {...register("lastName")}
              id="lastName"
              type="text"
              placeholder="Doe"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-sky-500/50 transition-colors"
            />
            {errors.lastName && (
              <p className="text-rose-400 text-xs mt-1">{errors.lastName.message}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="email" className="block text-zinc-400 text-sm mb-2">
            {t.email}
          </label>
          <input
            {...register("email")}
            id="email"
            type="email"
            placeholder="john@example.com"
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-sky-500/50 transition-colors"
          />
          {errors.email && (
            <p className="text-rose-400 text-xs mt-1">{errors.email.message}</p>
          )}
        </div>


        <div>
          <label htmlFor="phoneNumber" className="block text-zinc-400 text-sm mb-2">
            {t.phoneNumber}
          </label>


          <input
            type="hidden"
            {...register("phoneNumber")}
            value={phoneNumberValue || phoneValue}
          />

          <div className="react-international-phone-wrapper">
            <PhoneInput
              defaultCountry="ir"
              value={phoneValue}
              onChange={(phone) => {
                setPhoneValue(phone);
                setValue("phoneNumber", phone, { shouldValidate: true });
              }}
              inputStyle={{
                backgroundColor: "#09090b",
                border: "1px solid #27272a",
                borderRadius: "0 0.5rem 0.5rem 0",
                color: "#a1a1aa",
                height: "48px",
                fontSize: "14px",
                width: "100%",
              }}
              countrySelectorStyleProps={{
                buttonStyle: {
                  backgroundColor: "#09090b",
                  border: "1px solid #27272a",
                  color: "#a1a1aa",
                  borderRight: "none",
                  borderRadius: "0.5rem 0 0 0.5rem",
                  height: "48px",
                },
                dropdownStyleProps: {
                  style: {
                    backgroundColor: "#09090b",
                    border: "1px solid #27272a",
                    color: "#a1a1aa",
                  },
                  listItemStyle: {
                    color: "#a1a1aa",
                  },
                  listItemCountryNameStyle: {
                    color: "#a1a1aa",
                  },
                  listItemDialCodeStyle: {
                    color: "#a1a1aa",  
                  },
                },
              }}
            />
          </div>
          {errors.phoneNumber && (
            <p className="text-rose-400 text-xs mt-1">{errors.phoneNumber.message}</p>
          )}

          <p className="text-zinc-600 text-xs mt-1">
            Select your country code and enter your phone number
          </p>
        </div>

        <div>
          <label htmlFor="password" className="block text-zinc-400 text-sm mb-2">
            {t.password}
          </label>
          <div className="relative">
            <input
              {...register("password")}
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 pr-12 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-sky-500/50 transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="text-rose-400 text-xs mt-1">{errors.password.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="confirmPassword" className="block text-zinc-400 text-sm mb-2">
            {t.confirmPassword}
          </label>
          <div className="relative">
            <input
              {...register("confirmPassword")}
              id="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="••••••••"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 pr-12 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-sky-500/50 transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
            >
              {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="text-rose-400 text-xs mt-1">{errors.confirmPassword.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-500 disabled:bg-zinc-700 text-white font-medium rounded-lg px-4 py-3 transition-colors"
        >
          {isSubmitting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <UserPlus className="w-4 h-4" />
          )}
          {isSubmitting ? t.creating1 : t.creating2}
        </button>

        <p className="text-center text-sm text-zinc-500">
          {t.account}{" "}
          <a href="/login" className="text-sky-400 hover:text-sky-300 transition-colors">
            {t.signIn}
          </a>
        </p>
      </form>
    </div>
  );
}