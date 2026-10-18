import { Metadata } from "next";
import RegisterForm from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Register",
  description: "Create your account",
};

export default function RegisterPage() {
  return (
    <main className="min-h-screen bg-black text-zinc-100 flex items-center justify-center px-4 py-8">
      <RegisterForm />
    </main>
  );
}