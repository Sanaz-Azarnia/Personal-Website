"use client";
import { useLanguageContext } from "@/contexts/LanguageContext";


const translations = {
    fa : {
        badge: "مهندس Full-Stack",
        head: "ایده در ذهن شکل می‌گیرد؛ اما با ساختن، به واقعیت تبدیل می‌شود.",
        subHead: "از ایده تا اجرا؛ راه‌حل‌های سریع و مقیاس‌پذیر.",
        requestButton: "مشاهده پروژه‌ها",
        projectsButton: "درخواست همکاری"

    },
    en : {
        badge: "Full-Stack Engineer",
        head: "An idea takes shape in the mind; but through building, it becomes reality.",
        subHead:"From concept to deployment — fast, scalable solutions.",
        requestButton: "View Projects",
        projectsButton:  "Start Collaboration"

    }
}

export default function MainPage() {

    const {locale} = useLanguageContext();
    const t = translations[locale];
    return (


        <div className="text-center mb-6 md:mb-8 relative">
            {/* Glow ambient پشت متن */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[150px] bg-[#00d4ff]/10 rounded-full blur-[80px] pointer-events-none -z-10" />

            {/* Badge با نقطه چشمک‌زن */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-[#00d4ff] mb-4 backdrop-blur-sm">
                <span className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00d4ff] opacity-75" />
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#00d4ff]" />
                </span>
                {t.badge}
            </div>

            {/* Headline با گرادیان */}
            <h1 className="text-lg md:text-xl lg:text-2xl font-bold tracking-tight leading-[1.1] mb-3">
                <span className="bg-gradient-to-br from-white via-white to-[#00d4ff] bg-clip-text text-transparent">
                    {t.head}
                </span>
            </h1>

            {/* Subheadline کوتاه */}
            <p className="text-sm md:text-base text-gray-400 max-w-lg mx-auto leading-relaxed">
                {t.subHead}
            </p>

            {/* دکمه‌های CTA فشرده */}
            {/*<div className="flex items-center justify-center gap-3 mt-5">
                <Link
                    href="/projects"
                    className="px-5 py-2 bg-[#00d4ff] text-black text-sm font-semibold rounded-lg hover:bg-[#00d4ff]/90 transition-all hover:scale-105 active:scale-95"
                >
                    {t.projectsButton}
                </Link>
                <Link
                    href="/collaboration-request"
                    className="px-5 py-2 bg-white/5 border border-white/10 text-white text-sm font-medium rounded-lg hover:bg-white/10 hover:border-white/20 transition-all"
                >
                    {t.requestButton}
                </Link>
            </div>*/}
        </div>
    );
}