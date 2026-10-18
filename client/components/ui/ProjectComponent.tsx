"use client";

import Image from "next/image";
import { ExternalLink, ListChecks } from "lucide-react";
import { useLanguageContext } from "@/contexts/LanguageContext";

 

const GithubIcon = () => (
    <svg
        className="w-6 h-6"
        fill="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
    >
        <path
            fillRule="evenodd"
            d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
            clipRule="evenodd"
        />
    </svg>
);

// ============================================
// Projects Data
// ============================================

const translations = {
    fa: {
        head: "منتخبی از پروژه‌ها، که تجربه من در توسعه اپلیکیشن‌های وب مدرن و فول‌استک و حل مسائل واقعی را به نمایش می‌گذارند.",
        p1Desc: "یک پلتفرم جامع مدیریت منابع انسانی برای مدیریت کارکنان، حضور و غیاب، درخواست‌های مرخصی، حقوق و دستمزد، کاربران و گزارش‌های سازمانی، با داشبوردهای اختصاصی برای کاربران و مدیران.",
        p2Desc: "یک پلتفرم آنلاین برگزاری آزمون‌های کوییز که کاربران می‌توانند در آن ثبت‌نام کنند، در آزمون‌های زمان‌دار شرکت کنند و با مشاهده رتبه‌بندی لحظه‌ای، با سایر شرکت‌کنندگان به رقابت بپردازند. این پلتفرم دارای داشبوردهای اختصاصی برای کاربران و مدیران است.",
        pNoteTitle: "مشاهده مستندات کامل",
        pNoteDesc: "برای مشاهده تمامی قابلیت‌ها و جزئیات فنی، به README مخزن GitHub مراجعه کنید.",
        keyfeature: "قابلیت های کلیدی",
        p1key1: "مدیریت آزمون‌های زمان‌دار و نتایج",
        p1key2: "ثبت‌نام و احراز هویت کاربران با ورود عادی و Google OAuth",
        p1key3: "جدول رتبه‌بندی و امتیازات",
        p1key4: "داشبوردهای کاربر و مدیر",
        p1key5: "محدودسازی درخواست‌ها و بهینه‌سازی عملکرد",
        p2key1: "مدیریت کارکنان و کاربران",
        p2key2: "کنترل دسترسی مبتنی بر Permission",
        p2key3: "مدیریت حضور و غیاب",
        p2key4: "مدیریت درخواست‌های مرخصی",
        p2key5: "مدیریت حقوق و دستمزد",
        p2key6: "گزارش‌ها و تحلیل داده‌ها",
        p2key7: "مدیریت کاربران مبتنی بر Role: مدیر سیستم، مدیر، معاون، کارمند و پرسنل",

    },
    en: {
        head: "A selection of projects showcasing my experience in building modern, full-stack web applications and solving real-world problems.",
        p1Desc: "An online quiz platform where users can register, take timed assessments, and compete through a real-time leaderboard, with dedicated user and admin dashboards.",
        p2Desc: "A comprehensive HR management platform for managing employees, attendance, leave requests, payroll, users, and business reports through dedicated user and admin dashboards.",
        pNoteTitle: "Explore the full documentation",
        pNoteDesc: "To see all features and technical details, please check the",
        keyfeature: "Key Features",
        p1key1: "Timed quiz & result management",
        p1key2: "User registration and authentication with traditional login and Google OAuth",
        p1key3: "Leaderboard & ranking",
        p1key4: "User and admin dashboards",
        p1key5: "Request throttling & performance optimization",
        p2key1: "Employee & user management",
        p2key2: "Permission-based access control",
        p2key3: "Attendance management",
        p2key4: "Leave request management",
        p2key5: "Payroll management",
        p2key6: "Reports & analytics",
        p2key7: "Role-based user management : Admin, Manager, Deputy, Employee & Staff"

    }
}




// ============================================
// Page Component
// ============================================

export default function ProjectsComponent() {
    const {locale} = useLanguageContext();
const t = translations[locale];


const PROJECTS = [
    {
        id: 1,
        title: "Contesthub",
        description: t.p1Desc ,
        image: "/contesthub.png",
        github: "https://github.com/Sanaz-Azarnia/contesthub",
        live: "https://contesthub.sanazazarnia.com",
        features: [
            t.p1key1,
            t.p1key2,
            t.p1key3,
            t.p1key4,
            t.p1key5
        ],
    },
    {
        id: 2,
        title: "Human Resource Management",
        description: t.p2Desc,
        image: "/hrm.png",
        github: "https://github.com/Sanaz-Azarnia/Human-Resource-Management",
        live: "https://hrm.sanazazarnia.com",
        features: [
            t.p2key1,
            t.p2key2,
            t.p2key3,
            t.p2key4,
            t.p2key5,
            t.p2key6,
            t.p2key7
        ],
    },
];

    
    return (
        <main className="min-h-screen bg-black text-zinc-100 py-10 px-4">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="text-center mb-16">
                    <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
                    {t.head}
                    </p>
                </div>

                {/* Projects Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {PROJECTS.map((project) => (
                        <ProjectCard key={project.id} project={project} t={t} />
                    ))}
                </div>
            </div>
        </main>
    );
}

// ============================================
// Project Card Component
// ============================================

interface Project {
    id: number;
    title: string;
    description: string;
    image: string;
    github: string;
    live: string;
    features: string[];
}

function ProjectCard({ project, t }: { project: Project; t: typeof translations.en }) {
    const hrmImage = project.image === "/hrm.png";
    return (
        <article className="bg-zinc-900/60 border border-zinc-800 rounded-xl overflow-hidden hover:border-zinc-700 transition-all">
            {/* Image */}
            <div className="relative aspect-video bg-zinc-800">
                <Image
                    src={project.image}
                    alt={project.title}
                    fill
                    className={`object-cover ${hrmImage ? "object-left" : "object-center"} `}
                    sizes="(max-width: 768px) 100vw, 50vw"

                />
            </div>

            {/* Content */}
            <div className="p-6">
                <h2 className="text-xl font-bold text-zinc-100 mb-2">
                    {project.title}
                </h2>
                <p className="text-zinc-400 text-sm mb-4">{project.description}</p>

                {/* Links */}
                <div className="flex items-center gap-4 mb-4">
                    <a
                        href={project.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-zinc-400 hover:text-violet-400 transition-colors text-sm"
                    >
                        <GithubIcon />
                        GitHub
                    </a>
                    <a
                        href={project.live}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-zinc-400 hover:text-violet-400 transition-colors text-sm"
                    >
                        <ExternalLink className="w-4 h-4" />
                        Live Demo
                    </a>
                </div>

                {/* GitHub README CTA */}
                <div className="mb-4 rounded-lg border border-violet-500/30 bg-violet-950/30 p-3 flex items-start gap-3">
                    <div className="shrink-0 mt-0.5">
                        <GithubIcon />
                    </div>
                    <div className="flex-1">
                        <p className="text-sm text-violet-200 font-medium mb-1">
                            {t.pNoteTitle}
                        </p>
                        <p className="text-xs text-zinc-400 leading-relaxed">
                            {t.pNoteDesc}{" "}
                            <a
                                href={project.github}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-violet-400 hover:text-violet-300 underline underline-offset-2 transition-colors font-medium"
                            >
                                GitHub README
                            </a>
                            .
                        </p>
                    </div>
                </div>

                {/* Features */}
                <div className="border-t border-zinc-800 pt-4">
                    <h3 className="text-sm font-medium text-zinc-300 mb-3 flex items-center gap-2">
                        <ListChecks className="w-4 h-4 text-violet-400" />
                        {t.keyfeature}
                    </h3>
                    <ul className="space-y-2">
                        {project.features.map((feature) => (
                            <li
                                key={feature}
                                className="text-zinc-500 text-sm flex items-center gap-2"
                            >
                                <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                                {feature}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </article>
    );
}