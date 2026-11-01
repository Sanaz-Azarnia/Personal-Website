"use client";
import { useLanguageContext } from "@/contexts/LanguageContext";


const translations = {
    fa: {
        badge: "مهندس فول استک",
        product: "مهندس محصول",
        devops: "مهندس دواپس",
        head: "ایده در ذهن شکل می‌گیرد؛ اما با ساختن، به واقعیت تبدیل می‌شود.",
        subHead: "از ایده تا اجرا؛ راه‌حل‌های سریع و مقیاس‌پذیر.",
        requestButton: "مشاهده پروژه‌ها",
        projectsButton: "درخواست همکاری"

    },
    en: {
        badge: "Full Stack Engineer",
        product: "Product Engineer",
        devops: "DevOps Engineer",
        head: "An idea takes shape in the mind; but through building, it becomes reality.",
        subHead: "From concept to deployment — fast, scalable solutions.",
        requestButton: "View Projects",
        projectsButton: "Start Collaboration"

    }
}

export default function MainPage() {

    const { locale } = useLanguageContext();
    const t = translations[locale];
    return (
        <div className="text-center mb-6 md:mb-8 relative">
            {/* Glow ambient پشت متن */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[150px] bg-[#00d4ff]/10 rounded-full blur-[80px] pointer-events-none -z-10" />

            {/* باکس حاوی هر سه بج */}
            <div className="inline-flex items-center gap-4 rounded-full bg-cyan-700/10 backdrop-blur-md border-2 border-cyan-900/50 px-5 py-2.5 mb-4">
                {/* Badge با نقطه چشمک‌زن */}
                <span className="inline-flex items-center gap-2 text-sky-400">
                    <span className="relative flex h-1.5 w-1.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-sky-400" />
                    </span>
                    {t.badge}
                </span>

                <span className="inline-flex items-center gap-2 text-sky-400">
                    <span className="relative flex h-1.5 w-1.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-sky-400" />
                    </span>
                    {t.product}
                </span>

                <span className="inline-flex items-center gap-2 text-sky-400">
                    <span className="relative flex h-1.5 w-1.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-sky-400" />
                    </span>
                    {t.devops}
                </span>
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
        </div>
    );
}