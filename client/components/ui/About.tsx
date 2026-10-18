"use client";

import { useState } from "react";
import {
    Code2, Play, Users, UserRound, Download, ArrowRight, Check, Info, ChevronRight,
    ChevronLeft
} from "lucide-react";
import { useLanguageContext } from "@/contexts/LanguageContext";

const STACK = ["Next.js", "TypeScript", "C#", ".NET Core", "Tailwind CSS", "PostgreSQL"];

const translations = {
    fa: {
        p1desc: "پلتفرم مسابقه ی آنلاین",
        p2desc: "سیستم مدیریت منابع انسانی",
        p3desc: "پورتفولیو · درخواست همکاری · قرارداد · ارسال پیام",
        p1status: "زنده",
        p2status: "زنده",
        p3status: "سایتی که الان در آن قرار دارید",
        step1: "در انتظار",
        step2: "در حال پردازش",
        step3: "تأیید شده/رد شده",
        demoStep1: "شروع نشده",
        demoStep2: "در انتظار",
        demoStep3: "در حال پردازش",
        demoStep4: "تأیید شده",
        headerh2: "توسعه دهنده ی فول استک",
        headerp: "طراحی ، ساخت و دیپلوی محصولات واقعی _ نه دمو",
        introMain: "طراحی، توسعه و پیاده‌سازی کاملِ سه پروژه؛ همراه با پنل‌های اختصاصی مدیریت و کاربر، و جریان‌های کاری متصل به وضعیت‌های واقعی.",
        introSpan1: "درخواست همکاری : در انتظار ← در حال پردازش ← تأیید شده/رد شده",
        introSpan2: "قرارداد : پیش نویس ← در انتظار امضا ← فعال ← تکمیل شده/لغو شده",
        workFlowDesc: "مراحل ۱ تا ۳ مسیر اصلی و بدون خطا (Happy Path) هستند؛ یک درخواست در هر مرحله‌ای پیش از تأیید نهایی می‌تواند رد شود، اما پس از تأیید، دیگر امکان رد شدن آن وجود ندارد. همچنین، تأیید درخواست تنها زمانی امکان‌پذیر است که در وضعیت «در حال انجام» (In Progress) قرار داشته باشد.",
        demoCardDesc: "نمونه: روی دکمه Run demo کلیک کنید تا وضعیت‌های مختلف را ببینید.",
        collabButton: "درخواست همکاری ارسال کنید.",
        resume1: "آماده است",
        resume2: "دانلود رزومه ی فارسی",
        resume3: "دانلود رزومه ی انگلیسی",
         



    },
    en: {
        p1desc: "Online contest platform",
        p2desc: "Human resources management system",
        p3desc: "Portfolio · collaboration request · contract · messaging",
        p1status: "Live",
        p2status: "Live",
        p3status: "You're here",
        step1: "Pending",
        step2: "InProgress",
        step3: "Approved/Rejected",
        demoStep1: "Not started",
        demoStep2: "Pending",
        demoStep3: "InProgress",
        demoStep4: "Approved",
        headerh2: "Full-stack developer",
        headerp: "I design, build & deploy real products — not demos",
        introMain: "Three projects designed, built and deployed end-to-end — each with separate admin user dashboards, and workflows that move through real states:",
        introSpan1: "Collaboration request : Pending → InProgress → Approved/Rejected",
        introSpan2: "Contract : Draft → PendingSignature → Active → Completed/Cancelled",
        workFlowDesc: "Steps 1–3 are the happy path;A request can be rejected at any stage before approval, but once approved it cannot be rejected. Approval is only possible while the request is in the In Progress stage.",
        demoCardDesc: "Sample: Click on the Run demo button to see different statuses.",
        collabButton: "Start a collaboration",
        resume1: "Ready",
        resume2: "Download Persian Resume",
        resume3: "Download English Resume",
         


    }
}

export default function AboutCard() {
    const [tab, setTab] = useState("projects");
    const [demoStep, setDemoStep] = useState(-1);
    const [running, setRunning] = useState(false);
    const [resumeDone, setResumeDone] = useState<1 | 2 | null>(null);

    const { locale } = useLanguageContext();
    const t = translations[locale];


    const PROJECTS = [
        { href: "/projects", icon: Play, name: "ContestHub", desc: t.p1desc, status: t.p1status, active: false },
        { href: "/projects", icon: Users, name: "HRM", desc: t.p2desc, status: t.p2status, active: false },
        { href: "/", icon: UserRound, name: "Personal website", desc: t.p3desc, status: t.p3status, active: true },
    ];

    const STEPS = [t.step1, t.step2, t.step3];

    const runDemo = () => {
        if (running) return;
        setRunning(true);
        setDemoStep(0);
        [900, 1800, 2600].forEach((t, i) => setTimeout(() => setDemoStep(i + 1), t));
        setTimeout(() => setRunning(false), 2600);
    };

    const handleResume = async (fileName: string, buttonId: 1 | 2) => {
        setResumeDone(buttonId);
        
        try {
            
            const response = await fetch(`/${fileName}`);
            const blob = await response.blob();
            const blobUrl = URL.createObjectURL(blob);
            
            
            window.open(blobUrl, '_blank');
            
            
            setTimeout(() => {
                setResumeDone(null);
                URL.revokeObjectURL(blobUrl);  
            }, 2200);
        } catch (error) {
            console.error('Download failed:', error);
            setResumeDone(null);
        }
    };

    const isDone = (i: number) => demoStep > i;
    const isActive = (i: number) => demoStep === i && i <= 2;

    const statusChip = () => {
        if (demoStep === -1)
            return <span className="rounded-md border border-zinc-700 bg-zinc-800 px-2 py-0.5 text-xs font-medium text-zinc-400">{t.demoStep1}</span>;
        if (demoStep === 0)
            return <span className="rounded-md border border-zinc-700 bg-zinc-800 px-2 py-0.5 text-xs font-medium text-zinc-400">{t.demoStep2}</span>;
        if (demoStep === 1)
            return <span className="rounded-md bg-amber-900/50 px-2 py-0.5 text-xs font-medium text-amber-400">{t.demoStep3}</span>;
        return <span className="rounded-md bg-emerald-900/50 px-2 py-0.5 text-xs font-medium text-emerald-400">{t.demoStep4}</span>;
    };

    return (
        <div className="w-full max-w-3xl rounded-xl border border-zinc-800 bg-zinc-900 p-5">

            {/* Header */}
            <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-950 text-violet-400">
                    <Code2 className="h-6 w-6" />
                </div>
                <div className="min-w-0 flex-1">
                    <h2 className="text-lg font-medium text-zinc-100">{t.headerh2}</h2>
                    <p className="text-[13px] text-zinc-400">{t.headerp}</p>
                </div>

            </div>

            {/* Intro */}
            <p className="mt-4 text-[15px] leading-[22px] text-zinc-400">
                {t.introMain}{" "}
                <br />
                <span className="text-zinc-100">{t.introSpan1}</span>.
                <br />
                <span className="text-zinc-100">{t.introSpan2}</span>.
            </p>

            {/* Stack chips */}
            <div className="mt-3 flex flex-wrap gap-2">
                {STACK.map((s) => (
                    <span key={s} className="rounded-md bg-violet-950 px-2 py-0.5 text-xs font-medium text-violet-400">
                        {s}
                    </span>
                ))}
            </div>

            {/* Tabs */}
            <div className="mt-4 flex gap-1 rounded-[10px] bg-zinc-800 p-1">
                {["projects", "workflow"].map((t) => (
                    <button
                        key={t}
                        onClick={() => setTab(t)}
                        className={`flex-1 rounded-lg py-1.5 text-sm font-medium capitalize transition-colors ${tab === t
                            ? "bg-zinc-700 text-zinc-50 shadow-sm"
                            : "text-zinc-400 hover:text-zinc-200"
                            }`}
                    >
                        {t}
                    </button>
                ))}
            </div>

            {/* Projects panel */}
            {tab === "projects" && (
                <div className="mt-2">
                    {PROJECTS.map(({ icon: Icon, name, desc, status, active, href }) => (
                        <a
                            key={name}
                            href={href}
                            className="group flex items-center gap-3 rounded-lg border border-transparent px-3 py-2.5 transition-colors hover:bg-zinc-800"
                        >
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-950 text-violet-400">
                                <Icon className="h-5 w-5" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <div className="text-[15px] font-medium text-zinc-100">{name}</div>
                                <div className="truncate text-[13px] text-zinc-400">{desc}</div>
                            </div>
                            <span
                                className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-medium ${active
                                    ? "bg-violet-950 text-violet-400"
                                    : "bg-emerald-950 text-emerald-400"
                                    }`}
                            >
                                {status}
                            </span>
                            <ArrowRight className="h-4 w-4 shrink-0 text-zinc-400 opacity-0 transition-opacity group-hover:opacity-100" />
                        </a>
                    ))}
                </div>
            )}

            {/* Workflow panel */}
            {tab === "workflow" && (
                <div className="mt-4">
                    {/* Stepper - نزدیک و پشت هم */}
                    <div className="flex flex-wrap items-center gap-2">
                        {STEPS.map((label, i) => (
                            <div key={label} className="flex items-center gap-2 sm:flex-nowrap">
                                {/* باکس شماره */}
                                <div
                                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-[13px] font-medium transition-all duration-300 ${isDone(i)
                                        ? "border-emerald-500 bg-emerald-950 text-emerald-400"
                                        : isActive(i)
                                            ? "border-violet-500 bg-violet-950 text-violet-400"
                                            : "border-zinc-700 text-zinc-500"
                                        }`}
                                >
                                    {isDone(i) ? <Check className="h-4 w-4" /> : i + 1}
                                </div>

                                {/* لیبل */}
                                <span
                                    className={`truncate max-w-[80px] text-xs sm:whitespace-nowrap sm:max-w-none
																			 ${isActive(i) || isDone(i) ? "font-medium text-zinc-100" : "text-zinc-500"
                                        }`}
                                >
                                    {label}
                                </span>

                                {/* فلش بین مراحل (به جز آخری) */}
                                {i < STEPS.length - 1 && (
                                    locale === "fa" ? <ChevronLeft className="h-4 w-4 text-zinc-600 mx-1" /> :
                                        <ChevronRight className="h-4 w-4 text-zinc-600 mx-1" />
                                )}
                            </div>
                        ))}
                    </div>

                    <p className="mt-1 flex items-start gap-1 text-xs text-zinc-500">
                        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        {t.workFlowDesc}
                    </p>

                    {/* Demo card */}
                    <div className="mt-3 flex items-center gap-3 rounded-lg border border-zinc-800 p-3">
                        <div className="min-w-0 flex-1">
                            <div className="text-sm font-medium text-zinc-100">
                                {t.demoCardDesc}
                            </div>
                            <div className="mt-1.5">{statusChip()}</div>
                        </div>
                        <button
                            onClick={runDemo}
                            disabled={running}
                            className="shrink-0 cursor-pointer rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white transition-opacity disabled:opacity-50 hover:bg-violet-500"
                        >
                            {running ? "Running…" : demoStep >= 2 ? "Run again" : "Run demo"}
                        </button>
                    </div>
                </div>
            )}

            {/* Footer actions */}
            <div className="mt-4 flex gap-2">
                <a
                    href="#"
                    onClick={(e) => {
                        e.preventDefault();
                        handleResume('PersianResume.pdf', 1);
                    }}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-violet-500"
                >
                    {resumeDone === 1 ? <Check className="h-[18px] w-[18px]" /> : <Download className="h-[18px] w-[18px]" />}
                    {resumeDone === 1 ? t.resume1 :  t.resume2}
                </a>

                <a
                    href="#"
                    onClick={(e) => {
                        e.preventDefault();
                        handleResume('EnglishResume.pdf', 2);
                    }}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-violet-500"
                >
                    {resumeDone === 2 ? <Check className="h-[18px] w-[18px]" /> : <Download className="h-[18px] w-[18px]" />}
                    {resumeDone === 2 ? t.resume1 : t.resume3}
                </a>
            </div>
        </div>
    );
}