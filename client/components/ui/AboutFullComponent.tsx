"use client"
import { Metadata } from "next";
import { Code2, Mail } from "lucide-react";
import AboutCard from "@/components/ui/About";
import { useLanguageContext } from "@/contexts/LanguageContext";

export const metadata: Metadata = {
  title: "About Me",
  description: "Learn more about my skills and experience",
};

// ============================================
// Skills Data
// ============================================



const translations = {
    fa: {
        title: "مهارت ها و تکنولوژی ها",
        front: "فرانت اند",
        back: "بک اند و دیتابیس",
        dev: "توسعه نرم افزار و عملیات(زیرساخت/شبکه)",
        other: "دیگر مهارت ها",
        collaboration: "مایل به همکاری هستید؟",
        contact: "با من در تماس باشید"

    },
    en: {
        title: "Skills & Technologies",
        front: "Frontend",
        back: "Backend & Database",
        dev: "DevOps",
        other: "Others",
        collaboration: "Want to work together?",
        contact: "Get in touch"

    }
}

// ============================================
// Page Component
// ============================================

export default function AboutFullComponent() {
  const {locale} = useLanguageContext();
  const t = translations[locale];

  const SKILLS = [
    { category: t.front, items: ["Html", "CSS", "JavaScript", "React", "Next.js", "TypeScript", "Tailwind CSS"] },
    { category: t.back, items: ["C#", ".NET Core", "PostgreSQL"] },
    { category: t.dev, items: ["Docker", "Git", "CI/CD (GitHub Actions)" , "Nginx" , "Linux (VPS deployment & basic administration)"] },
    { category: t.other, items: ["Clean Architecture", "Unit Test", "Performance", "Optimization", "Deploy"] },
  ];
  return (
    <main className="min-h-screen bg-black text-zinc-100 py-8 px-4">
      <div className="flex flex-col items-center justify-center">
        {/* Header */}
        <AboutCard />

        {/* Skills Section */}
        <section className="mt-6 mb-16 w-full max-w-3xl">
          <h2 className="text-2xl font-bold text-zinc-100 mb-8 flex items-center gap-3">
            <Code2 className="w-6 h-6 text-violet-400" />
            {t.title}
            
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {SKILLS.map((skillGroup) => (
              <div
                key={skillGroup.category}
                className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-6"
              >
                <h3 className="text-violet-400 font-semibold mb-4">
                  {skillGroup.category}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {skillGroup.items.map((skill) => (
                    <span
                      key={skill}
                      className="bg-zinc-800 text-zinc-300 text-sm px-3 py-1.5 rounded-lg border border-zinc-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>



        {/* Contact CTA */}
        <section className="mt-16 text-center">
          <p className="text-zinc-400 mb-4">{t.collaboration}</p>
          <a
            href="/contact"
            className="inline-flex items-center gap-2 text-violet-400 hover:text-violet-300 transition-colors"
          >
            <Mail className="w-4 h-4" />
            {t.contact}
          </a>
        </section>
      </div>
    </main>
  );
}