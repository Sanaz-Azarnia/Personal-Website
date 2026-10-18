"use client";
import { Metadata } from "next";
import { Mail, Send, MessageSquare } from "lucide-react";
import { useLanguageContext } from "@/contexts/LanguageContext";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with me",
};

const LinkedInIcon = ({ className = "" }) => (
  <svg
    className={className}  // یا برای ترکیب: className={`w-6 h-6 ${className}`}
    fill="currentColor"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z" />
  </svg>
);

// ============================================
// Contact Info
// ============================================



const translations = {
    fa : {
        head: "می‌توانید از هر یک از این راه‌های ارتباطی که برایتان راحت‌تر است، با من در تماس باشید. در اولین فرصت پاسخ شما را خواهم داد.",
        email: "ایمیل",
        telegram: "تلگرام",
        linkedin: "لینکدین",
        message: "ارسال پیام",
        messageDesc: "یک پیام از طریق سایت ارسال کنید.در اولین فرصت پاسخ شما را خواهم داد.",
        messageButton: "چت را باز کنید."

    },
    en : {
        head: "Feel free to reach out through any of these channels. I'll get back to you as soon as possible.",
        email: "Email",
        telegram: "Telegram",
        linkedin: "Linkedin",
        message: "Send a message",
        messageDesc: "Prefer to chat? Send me a message directly through the site and I'll respond as soon as I can.",
        messageButton: "Open chat",

    }
}

// ============================================
// Page Component
// ============================================

export default function ContactInfo() {
    const {locale} = useLanguageContext();
    const t = translations[locale];

    const CONTACT_INFO = [
        {
          icon: Mail,
          label: t.email,
          value: "sanazazarnia99@gmail.com",
          href: "mailto:sanazazarnia99@gmail.com",
        },
        {
          icon: Send,
          label: t.telegram,
          value: "https://t.me/SanazAz",
          href: "https://t.me/SanazAz",
        },
        {
          icon: LinkedInIcon,
          label: t.linkedin,
          value: "https://linkedin.com/in/sanaz-azarnia",
          href: "https://linkedin.com/in/sanaz-azarnia",
        },
      ];
  return (
    <main className="min-h-screen bg-black text-zinc-100 py-20 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
             {t.head}
          </p>
        </div>

        {/* Contact Methods */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {CONTACT_INFO.map((item) => (
            <a
              key={item.label}
              href={item.href}
              target={item.href.startsWith("http") ? "_blank" : undefined}
              rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
              className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-6 text-center hover:border-sky-500/30 transition-all group"
            >
              <div className="w-12 h-12 rounded-full bg-sky-500/10 border border-sky-500/20 flex items-center justify-center mx-auto mb-4 group-hover:bg-sky-500/20 transition-colors">
                <item.icon className="w-6 h-6 text-sky-400" />
              </div>
              <h3 className="text-zinc-100 font-semibold mb-1">{item.label}</h3>
              <p className="text-zinc-400 text-sm">{item.value}</p>
            </a>
          ))}
        </div>

        {/* Site Message CTA */}
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-sky-500/10 border border-sky-500/20 flex items-center justify-center mx-auto mb-4">
            <MessageSquare className="w-8 h-8 text-sky-400" />
          </div>
          <h2 className="text-xl font-bold text-zinc-100 mb-2">
            {t.message}
          </h2>
          <p className="text-zinc-400 text-sm mb-6 max-w-md mx-auto">
             {t.messageDesc}
          </p>
          <a
            href="/chat"
            className="inline-flex items-center gap-2 bg-sky-600 hover:bg-sky-500 text-white font-medium rounded-xl px-6 py-3 transition-colors"
          >
            <MessageSquare className="w-4 h-4" />
            {t.messageButton}
          </a>
        </div>
      </div>
    </main>
  );
}