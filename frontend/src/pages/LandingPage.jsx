
import { Link } from "react-router-dom";
import {
  FiArrowRight,
  FiBookOpen,
  FiCheckCircle,
  FiChevronRight,
  FiFileText,
  FiPlayCircle,
  FiTarget,
  FiTrendingUp,
  FiZap,
  FiBarChart2,
  FiMenu,
  FiX,
} from "react-icons/fi";
import { FaBrain } from "react-icons/fa";
import { useState } from "react";

const features = [
  {
    icon: FaBrain,
    title: "AI-powered personal tutor",
    description:
      "Get explanations, examples, and answers to your questions with an AI tutor that understands your learning context.",
  },
  {
    icon: FiTarget,
    title: "Personalized learning",
    description:
      "Explore structured courses and topics while focusing on the concepts you need to understand better.",
  },
  {
    icon: FiBarChart2,
    title: "Performance analytics",
    description:
      "Track quiz performance, monitor topic mastery, and understand where you can improve.",
  },
  {
    icon: FiFileText,
    title: "Your own learning resources",
    description:
      "Upload educational PDFs and use your documents as additional reference material for AI-assisted learning.",
  },
  {
    icon: FiPlayCircle,
    title: "Video recommendations",
    description:
      "Discover educational videos selected around the course topic you're currently studying.",
  },
  {
    icon: FiZap,
    title: "Smarter assessments",
    description:
      "Practice with quizzes and use your results to understand your progress across different topics.",
  },
];

const steps = [
  {
    number: "01",
    title: "Choose your course",
    description:
      "Explore available subjects and enroll in the courses you want to learn.",
    icon: FiBookOpen,
  },
  {
    number: "02",
    title: "Learn with AI assistance",
    description:
      "Study topics, explore videos, upload resources, and ask your AI Tutor questions.",
    icon: FaBrain,
  },
  {
    number: "03",
    title: "Measure your progress",
    description:
      "Attempt quizzes, review your results, and identify topics that need more attention.",
    icon: FiTrendingUp,
  },
];

const subjects = [
  "Data Structures & Algorithms",
  "Database Management Systems",
  "Operating Systems",
  "Computer Networks",
  "Machine Learning",
  "Object-Oriented Programming",
];

function DashboardPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[590px]">
      <div className="absolute -inset-6 rounded-[2.5rem] bg-brand/10 blur-3xl" />

      <div className="relative overflow-hidden rounded-2xl border border-border bg-white shadow-2xl shadow-[#5A438D]/10">
        {/* Preview header */}
        <div className="flex items-center justify-between border-b border-border px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <div className="grid size-8 place-items-center rounded-lg bg-brand-soft text-brand">
              <FiBookOpen size={17} />
            </div>
            <span className="font-heading text-sm font-bold text-foreground">
              MasterPath
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-success" />
            <span className="text-[10px] text-muted sm:text-xs">
              Learning dashboard
            </span>
          </div>
        </div>

        <div className="grid grid-cols-[42px_1fr] sm:grid-cols-[54px_1fr]">
          {/* Preview sidebar */}
          <div className="flex flex-col items-center gap-5 border-r border-border bg-[#FCFAFF] py-5">
            {[FiBarChart2, FiBookOpen, FiTarget, FaBrain, FiFileText].map(
              (Icon, index) => (
                <div
                  key={index}
                  className={`grid size-8 place-items-center rounded-lg ${
                    index === 0
                      ? "bg-brand-soft text-brand"
                      : "text-muted"
                  }`}
                >
                  <Icon size={16} />
                </div>
              )
            )}
          </div>

          {/* Preview dashboard */}
          <div className="min-w-0 bg-[#FAF9FD] p-3 sm:p-5">
            <div className="mb-4">
              <p className="text-[10px] text-muted sm:text-xs">
                Welcome back
              </p>
              <h3 className="mt-1 font-heading text-base font-bold text-foreground sm:text-xl">
                Your learning overview
              </h3>
              <p className="mt-1 text-[10px] text-muted sm:text-xs">
                Keep building your knowledge, one topic at a time.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              {[
                {
                  label: "Enrolled courses",
                  value: "04",
                  icon: FiBookOpen,
                  color: "text-brand",
                },
                {
                  label: "Completed quizzes",
                  value: "12",
                  icon: FiCheckCircle,
                  color: "text-success",
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-border bg-white p-3"
                >
                  <item.icon size={16} className={item.color} />
                  <p className="mt-3 font-heading text-xl font-bold text-foreground sm:text-2xl">
                    {item.value}
                  </p>
                  <p className="mt-1 text-[9px] text-muted sm:text-[11px]">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-3 rounded-xl border border-border bg-white p-3 sm:p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-foreground sm:text-sm">
                    Course progress
                  </p>
                  <p className="mt-1 text-[10px] text-muted">
                    Continue your learning journey
                  </p>
                </div>
                <FiTrendingUp className="text-brand" size={18} />
              </div>

              <div className="mt-4 space-y-3">
                {[
                  { name: "Data Structures", progress: 78 },
                  { name: "Database Systems", progress: 62 },
                  { name: "Operating Systems", progress: 45 },
                ].map((item) => (
                  <div key={item.name}>
                    <div className="mb-1.5 flex justify-between gap-2 text-[10px]">
                      <span className="font-medium text-foreground">
                        {item.name}
                      </span>
                      <span className="text-muted">{item.progress}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-brand-soft">
                      <div
                        className="h-full rounded-full bg-brand"
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-3 flex items-center gap-3 rounded-xl border border-[#E8DFFF] bg-[#F4EFFF] p-3">
              <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-white text-brand">
                <FaBrain size={18} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold text-foreground sm:text-xs">
                  Need help understanding a topic?
                </p>
                <p className="mt-0.5 text-[9px] text-muted sm:text-[10px]">
                  Your AI Tutor is ready to help.
                </p>
              </div>
              <FiArrowRight className="ml-auto shrink-0 text-brand" />
            </div>
          </div>
        </div>
      </div>

      {/* Floating AI card */}
      <div className="absolute -right-2 top-12 hidden rounded-xl border border-border bg-white p-3 shadow-xl sm:block sm:-right-8">
        <div className="flex items-center gap-2">
          <div className="grid size-8 place-items-center rounded-lg bg-brand-soft text-brand">
            <FaBrain size={17} />
          </div>
          <div>
            <p className="text-[10px] font-bold text-foreground">
              AI Tutor
            </p>
            <p className="text-[9px] text-muted">Ready to assist</p>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-5 -left-2 hidden items-center gap-2 rounded-xl border border-border bg-white px-3 py-2.5 shadow-xl sm:flex sm:-left-7">
        <FiCheckCircle className="text-success" size={17} />
        <span className="text-[11px] font-semibold text-foreground">
          Track your learning progress
        </span>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function closeMobileMenu() {
    setMobileMenuOpen(false);
  }

  return (
    <div className="min-h-screen overflow-hidden bg-white text-foreground">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-border/80 bg-white/90 backdrop-blur-xl">
        <nav className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between px-5 sm:px-8">
          <Link
            to="/"
            className="flex items-center gap-2.5"
            onClick={closeMobileMenu}
          >
            <div className="grid size-10 place-items-center rounded-xl bg-brand text-white shadow-lg shadow-brand/20">
              <FiBookOpen size={21} />
            </div>
            <span className="font-heading text-xl font-extrabold tracking-tight">
              Master<span className="text-brand">Path</span>
            </span>
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            <a
              href="#features"
              className="text-sm font-medium text-muted transition hover:text-brand"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="text-sm font-medium text-muted transition hover:text-brand"
            >
              How it works
            </a>
            <a
              href="#subjects"
              className="text-sm font-medium text-muted transition hover:text-brand"
            >
              Subjects
            </a>
            <a
              href="#about"
              className="text-sm font-medium text-muted transition hover:text-brand"
            >
              About
            </a>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              to="/login"
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-foreground transition hover:bg-brand-wash"
            >
              Log in
            </Link>
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand/20 transition hover:bg-brand-hover"
            >
              Get Started
              <FiArrowRight size={16} />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            className="grid size-10 place-items-center rounded-xl border border-border text-foreground md:hidden"
          >
            {mobileMenuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
          </button>
        </nav>

        {mobileMenuOpen && (
          <div className="border-t border-border bg-white px-5 py-4 md:hidden">
            <div className="flex flex-col gap-1">
              {[
                ["Features", "#features"],
                ["How it works", "#how-it-works"],
                ["Subjects", "#subjects"],
                ["About", "#about"],
              ].map(([label, href]) => (
                <a
                  key={label}
                  href={href}
                  onClick={closeMobileMenu}
                  className="rounded-lg px-3 py-3 text-sm font-medium text-muted hover:bg-brand-wash hover:text-brand"
                >
                  {label}
                </a>
              ))}

              <div className="mt-2 grid grid-cols-2 gap-2 border-t border-border pt-4">
                <Link
                  to="/login"
                  onClick={closeMobileMenu}
                  className="rounded-xl border border-border py-3 text-center text-sm font-semibold"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  onClick={closeMobileMenu}
                  className="rounded-xl bg-brand py-3 text-center text-sm font-semibold text-white"
                >
                  Get Started
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden bg-[#FBF9FF]">
          <div className="pointer-events-none absolute -left-40 top-0 size-[450px] rounded-full bg-[#E9DFFF]/50 blur-[100px]" />
          <div className="pointer-events-none absolute -right-40 bottom-0 size-[450px] rounded-full bg-[#E9E3FF]/60 blur-[100px]" />

          <div className="relative mx-auto grid max-w-[1240px] items-center gap-14 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12">
            <div>
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-brand/15 bg-white px-3.5 py-2 shadow-sm">
                <span className="grid size-6 place-items-center rounded-full bg-brand-soft text-brand">
                  <FiZap size={13} />
                </span>
                <span className="text-xs font-semibold text-brand-hover">
                  A smarter way to learn
                </span>
              </div>

              <h1 className="max-w-[620px] font-heading text-[42px] font-extrabold leading-[1.12] tracking-tight text-foreground sm:text-5xl lg:text-[58px]">
                Learn smarter.
                <br />
                <span className="text-brand">
                  Grow further.
                </span>
              </h1>

              <p className="mt-6 max-w-[510px] text-base leading-8 text-muted sm:text-lg">
                Your learning journey, personalized. Explore courses,
                learn with an AI tutor, test your knowledge, and track
                your progress — all in one place.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-2 rounded-xl bg-brand px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-brand/20 transition hover:-translate-y-0.5 hover:bg-brand-hover"
                >
                  Start Learning
                  <FiArrowRight size={17} />
                </Link>

                <a
                  href="#features"
                  className="inline-flex items-center gap-2 rounded-xl border border-border bg-white px-6 py-3.5 text-sm font-semibold text-foreground transition hover:border-brand/40 hover:bg-brand-wash"
                >
                  Explore Features
                  <FiChevronRight size={17} />
                </a>
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-muted">
                <span className="flex items-center gap-2">
                  <FiCheckCircle className="text-success" size={15} />
                  AI-powered assistance
                </span>
                <span className="flex items-center gap-2">
                  <FiCheckCircle className="text-success" size={15} />
                  Track your progress
                </span>
              </div>
            </div>

            <div className="px-2 py-4 sm:px-5">
              <DashboardPreview />
            </div>
          </div>
        </section>

        {/* Introduction strip */}
        <section className="border-y border-border bg-white">
          <div className="mx-auto max-w-[1240px] px-5 py-9 sm:px-8">
            <p className="text-center text-xs font-bold uppercase tracking-[0.18em] text-muted">
              Everything you need in one learning platform
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 sm:gap-x-14">
              {[
                [FaBrain, "AI Tutoring"],
                [FiBookOpen, "Structured Learning"],
                [FiTarget, "Smart Assessments"],
                [FiBarChart2, "Performance Insights"],
              ].map(([Icon, label]) => (
                <div
                  key={label}
                  className="flex items-center gap-2 text-sm font-semibold text-foreground"
                >
                  <Icon size={17} className="text-brand" />
                  {label}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="scroll-mt-24 bg-white py-24">
          <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
            <div className="mx-auto max-w-[650px] text-center">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
                What MasterPath offers
              </span>
              <h2 className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                Everything for a better learning experience
              </h2>
              <p className="mt-4 text-sm leading-7 text-muted sm:text-base">
                Bring your learning resources, AI assistance, and
                performance insights together in one organized space.
              </p>
            </div>

            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature, index) => {
                const Icon = feature.icon;

                return (
                  <article
                    key={feature.title}
                    className="group rounded-2xl border border-border bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-xl hover:shadow-brand/5"
                  >
                    <div className="grid size-12 place-items-center rounded-xl bg-brand-soft text-brand transition group-hover:bg-brand group-hover:text-white">
                      <Icon size={22} />
                    </div>

                    <h3 className="mt-5 font-heading text-base font-bold text-foreground">
                      {feature.title}
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-muted">
                      {feature.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* AI Tutor highlight */}
        <section className="overflow-hidden bg-[#F8F5FF] py-24">
          <div className="mx-auto grid max-w-[1240px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
                Learn with confidence
              </span>

              <h2 className="mt-4 max-w-[520px] font-heading text-3xl font-extrabold leading-tight tracking-tight text-foreground sm:text-4xl">
                Meet your personal AI learning companion.
              </h2>

              <p className="mt-5 max-w-[500px] text-sm leading-7 text-muted sm:text-base">
                Stuck on a difficult concept? Ask your AI Tutor for
                explanations, examples, and step-by-step guidance.
                MasterPath can retrieve relevant information from
                course materials and your uploaded documents to
                provide more contextual assistance.
              </p>

              <ul className="mt-7 space-y-4">
                {[
                  "Ask questions in natural language",
                  "Get explanations tailored to your topic",
                  "Learn with relevant course documents",
                  "Continue with contextual follow-up questions",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm font-medium text-foreground"
                  >
                    <FiCheckCircle
                      size={18}
                      className="mt-0.5 shrink-0 text-success"
                    />
                    {item}
                  </li>
                ))}
              </ul>

              <Link
                to="/signup"
                className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-brand-hover transition hover:gap-3"
              >
                Experience AI-assisted learning
                <FiArrowRight size={17} />
              </Link>
            </div>

            <div className="relative mx-auto w-full max-w-[480px]">
              <div className="rounded-2xl border border-[#E5DDF4] bg-white p-5 shadow-xl shadow-brand/10 sm:p-7">
                <div className="flex items-center gap-3 border-b border-border pb-4">
                  <div className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand">
                    <FaBrain size={21} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-foreground">
                      MasterPath AI Tutor
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted">
                      Your learning assistant
                    </p>
                  </div>
                  <span className="ml-auto size-2 rounded-full bg-success" />
                </div>

                <div className="mt-5 space-y-4">
                  <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-brand px-4 py-3 text-sm leading-6 text-white">
                    Can you explain database normalization with an example?
                  </div>

                  <div className="flex gap-2.5">
                    <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
                      <FaBrain size={16} />
                    </div>
                    <div className="max-w-[90%] rounded-2xl rounded-tl-sm bg-[#F7F5FA] px-4 py-3 text-sm leading-6 text-foreground">
                      Absolutely! Database normalization is the process
                      of organizing data to reduce redundancy and improve
                      data integrity.
                      <p className="mt-2 font-semibold">
                        Let's understand it step by step...
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-border bg-white p-3">
                    <div className="flex items-center gap-2 text-xs font-bold text-foreground">
                      <FiFileText className="text-brand" />
                      Retrieved learning material
                    </div>
                    <p className="mt-2 text-[11px] text-muted">
                      Database Design · Reference material
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between rounded-xl border border-border bg-[#FAF9FD] px-4 py-3">
                  <span className="text-xs text-muted">
                    Ask your next question...
                  </span>
                  <div className="grid size-8 place-items-center rounded-lg bg-brand text-white">
                    <FiArrowRight size={16} />
                  </div>
                </div>

                <p className="mt-3 text-center text-[10px] text-muted">
                  Illustrative conversation preview
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          className="scroll-mt-24 bg-white py-24"
        >
          <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
            <div className="mx-auto max-w-[620px] text-center">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
                Simple learning journey
              </span>
              <h2 className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                How MasterPath works
              </h2>
              <p className="mt-4 text-sm leading-7 text-muted sm:text-base">
                Get started in a few simple steps and make your learning
                more structured.
              </p>
            </div>

            <div className="mt-14 grid gap-6 md:grid-cols-3">
              {steps.map((step, index) => {
                const Icon = step.icon;

                return (
                  <article
                    key={step.number}
                    className="relative rounded-2xl border border-border bg-[#FCFBFE] p-7"
                  >
                    <div className="flex items-center justify-between">
                      <div className="grid size-12 place-items-center rounded-xl bg-brand-soft text-brand">
                        <Icon size={22} />
                      </div>
                      <span className="font-heading text-3xl font-extrabold text-[#E8E1F5]">
                        {step.number}
                      </span>
                    </div>

                    <h3 className="mt-6 font-heading text-lg font-bold text-foreground">
                      {step.title}
                    </h3>
                    <p className="mt-3 text-sm leading-7 text-muted">
                      {step.description}
                    </p>

                    {index < 2 && (
                      <div className="absolute -right-4 top-1/2 z-10 hidden -translate-y-1/2 rounded-full border border-border bg-white p-1.5 text-brand md:grid">
                        <FiArrowRight size={16} />
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Subjects */}
        <section
          id="subjects"
          className="scroll-mt-24 bg-[#FBF9FF] py-24"
        >
          <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
                  Explore your interests
                </span>
                <h2 className="mt-3 font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                  Learn the subjects that matter
                </h2>
                <p className="mt-3 max-w-[550px] text-sm leading-7 text-muted">
                  Explore technical subjects and build your understanding
                  through structured topics, assessments, and AI support.
                </p>
              </div>

              <Link
                to="/signup"
                className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-brand-hover hover:gap-3"
              >
                Get started
                <FiArrowRight size={17} />
              </Link>
            </div>

            <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {subjects.map((subject, index) => (
                <div
                  key={subject}
                  className="flex items-center gap-3 rounded-xl border border-border bg-white p-4 transition hover:border-brand/40 hover:shadow-md"
                >
                  <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
                    <FiBookOpen size={18} />
                  </div>
                  <span className="flex-1 text-sm font-semibold text-foreground">
                    {subject}
                  </span>
                  <FiChevronRight
                    size={17}
                    className="text-muted"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* About */}
        <section id="about" className="scroll-mt-24 bg-white py-20">
          <div className="mx-auto max-w-[850px] px-5 text-center sm:px-8">
            <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-soft text-brand">
              <FiTarget size={25} />
            </div>
            <h2 className="mt-6 font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Learning should be personal.
            </h2>
            <p className="mx-auto mt-5 max-w-[680px] text-sm leading-8 text-muted sm:text-base">
              MasterPath brings AI-assisted learning, structured
              educational resources, assessments, and performance
              analytics together to help students understand their
              progress and make more informed learning decisions.
            </p>
          </div>
        </section>

        {/* Final CTA */}
        <section className="px-5 pb-20 sm:px-8">
          <div className="relative mx-auto max-w-[1240px] overflow-hidden rounded-[2rem] bg-[#7251D4] px-6 py-16 text-center sm:px-12 sm:py-20">
            <div className="pointer-events-none absolute -left-20 -top-28 size-72 rounded-full bg-white/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-32 -right-20 size-80 rounded-full bg-[#B9A2FF]/30 blur-3xl" />

            <div className="relative mx-auto max-w-[650px]">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white">
                <FiZap size={13} />
                Your learning journey starts here
              </span>

              <h2 className="mt-6 font-heading text-3xl font-extrabold leading-tight text-white sm:text-5xl">
                Ready to take the next step in your learning?
              </h2>

              <p className="mt-5 text-sm leading-7 text-white/80 sm:text-base">
                Explore a more organized and personalized way to learn
                with MasterPath.
              </p>

              <Link
                to="/signup"
                className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 text-sm font-bold text-brand-hover shadow-xl transition hover:-translate-y-0.5 hover:bg-[#F7F3FF]"
              >
                Create your account
                <FiArrowRight size={17} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-[#FCFBFE]">
        <div className="mx-auto max-w-[1240px] px-5 py-12 sm:px-8">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]">
            <div>
              <Link to="/" className="inline-flex items-center gap-2.5">
                <div className="grid size-9 place-items-center rounded-xl bg-brand text-white">
                  <FiBookOpen size={19} />
                </div>
                <span className="font-heading text-lg font-extrabold">
                  Master<span className="text-brand">Path</span>
                </span>
              </Link>

              <p className="mt-4 max-w-[330px] text-sm leading-7 text-muted">
                An AI-powered personalized learning platform designed
                to help students learn, practice, and understand their
                progress.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-bold text-foreground">
                Explore
              </h3>
              <div className="mt-4 flex flex-col gap-3 text-sm text-muted">
                <a href="#features" className="hover:text-brand">
                  Features
                </a>
                <a href="#how-it-works" className="hover:text-brand">
                  How it works
                </a>
                <a href="#subjects" className="hover:text-brand">
                  Subjects
                </a>
                <a href="#about" className="hover:text-brand">
                  About
                </a>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-foreground">
                Account
              </h3>
              <div className="mt-4 flex flex-col gap-3 text-sm text-muted">
                <Link to="/login" className="hover:text-brand">
                  Log in
                </Link>
                <Link to="/signup" className="hover:text-brand">
                  Create account
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col justify-between gap-3 border-t border-border pt-6 sm:flex-row sm:items-center">
            <p className="text-xs text-muted">
              © {new Date().getFullYear()} MasterPath. All rights reserved.
            </p>
            <p className="text-xs text-muted">
              Personalized AI Learning System with Student Performance Analytics
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
