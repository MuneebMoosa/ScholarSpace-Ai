import { useState } from "react";
import { Link } from "react-router-dom";

function App() {
  const [darkMode, setDarkMode] = useState(false);

  const features = [
    {
      icon: "📚",
      title: "Academic Resource Library",
      description:
        "Keep your KTU syllabus, notes and previous question papers organised in one place.",
    },
    {
      icon: "🤖",
      title: "AI Study Assistant",
      description:
        "Ask academic questions and get answers based on your study materials.",
    },
    {
      icon: "📊",
      title: "Previous Question Analysis",
      description:
        "Identify repeated questions and important topics from previous papers.",
    },
    {
      icon: "📝",
      title: "Smart Revision",
      description:
        "Prepare revision notes and organise your exam preparation more effectively.",
    },
    {
      icon: "🎯",
      title: "Practice and Prepare",
      description:
        "Use quizzes and practice questions to strengthen your understanding.",
    },
    {
      icon: "📅",
      title: "Study Planning",
      description:
        "Organise your subjects and make your exam preparation more structured.",
    },
  ];

  const steps = [
    {
      number: "01",
      title: "Explore Your Resources",
      description:
        "Access your syllabus, academic notes and previous question papers.",
      icon: "📂",
    },
    {
      number: "02",
      title: "Learn with AI",
      description:
        "Ask questions and understand topics with AI-powered assistance.",
      icon: "💡",
    },
    {
      number: "03",
      title: "Prepare Smarter",
      description:
        "Analyse important questions and prepare for your examinations.",
      icon: "🚀",
    },
  ];

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        darkMode
          ? "bg-slate-950 text-white"
          : "bg-slate-50 text-slate-900"
      }`}
    >
      {/* Navigation */}
      <nav
        className={`sticky top-0 z-50 border-b backdrop-blur-xl ${
          darkMode
            ? "border-white/10 bg-slate-950/90"
            : "border-slate-900/10 bg-slate-50/90"
        }`}
      >
        <div className="mx-auto flex max-w-[1280px] items-center justify-between px-7 py-4">
          <h1 className="text-2xl font-bold tracking-[-0.03em]">
            ScholarSpace <span className="text-[#4f5ed4]">AI.</span>
          </h1>

          <div className="hidden items-center gap-8 md:flex">
            <a href="#features" className="text-sm transition hover:text-[#4f5ed4]">
              Features
            </a>
            <a href="#how-it-works" className="text-sm transition hover:text-[#4f5ed4]">
              How it works
            </a>
            <a href="#about" className="text-sm transition hover:text-[#4f5ed4]">
              About
            </a>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                darkMode
                  ? "border-white/15 bg-slate-900 text-yellow-300 hover:bg-slate-800"
                  : "border-slate-900/15 bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              {darkMode ? "☀️ Light" : "🌙 Dark"}
            </button>

            <a
              href="#get-started"
              className="hidden rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 sm:block"
            >
              Get Started
            </a>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="mx-auto grid max-w-[1280px] items-center gap-16 px-7 py-20 md:grid-cols-2 md:py-28">
        <div>
          <p className="mb-5 inline-flex rounded-full border border-slate-900/10 bg-white/90 px-4 py-2 text-sm font-semibold text-[#4f5ed4]">
            YOUR SMARTER ACADEMIC COMPANION
          </p>

          <h2 className="text-4xl font-bold leading-[1.08] tracking-[-0.035em] md:text-[3.25rem]">
            Your entire academic world,
            <span className="text-[#4f5ed4]"> in one space.</span>
          </h2>

          <p
            className={`mt-6 max-w-xl text-lg leading-[1.7] ${
              darkMode ? "text-slate-400" : "text-slate-600"
            }`}
          >
            Learn better, prepare smarter and stay organised.
            ScholarSpace AI brings your KTU study materials,
            previous question papers and AI-powered learning
            assistance together in one workspace.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <a
              href="#get-started"
              className="rounded-xl bg-slate-900 px-7 py-3.5 font-semibold text-white transition hover:bg-slate-800"
            >
              Get Started →
            </a>

            <a
              href="#how-it-works"
              className={`rounded-xl border px-7 py-3.5 font-semibold transition ${
                darkMode
                  ? "border-white/15 text-white hover:bg-white/10"
                  : "border-slate-900/15 text-slate-900 hover:bg-slate-100"
              }`}
            >
              Explore Features
            </a>
          </div>

          <p className="mt-6 text-sm text-slate-500">
            Designed to make academic preparation more organised.
          </p>
        </div>

        {/* Workspace Preview */}
        <div
          className={`rounded-[18px] border p-6 ${
            darkMode
              ? "border-white/10 bg-slate-900"
              : "border-slate-900/10 bg-white"
          }`}
        >
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-sm text-[#4f5ed4]">SCHOLARSPACE AI</p>
              <h3 className="mt-1 text-xl font-bold">Your Study Workspace</h3>
            </div>
            <span className="rounded-full bg-[#4f5ed4]/10 px-3 py-1 text-xs text-[#4f5ed4]">
              Student
            </span>
          </div>

          <div className="mb-4 grid grid-cols-2 gap-3">
            <div
              className={`rounded-2xl border p-4 ${
                darkMode
                  ? "border-white/5 bg-white/5"
                  : "border-slate-900/5 bg-slate-50"
              }`}
            >
              <span className="text-2xl">📖</span>
              <p className="mt-3 font-semibold">Study Materials</p>
              <p className="mt-1 text-xs text-slate-500">
                Notes and syllabus
              </p>
            </div>

            <div
              className={`rounded-2xl border p-4 ${
                darkMode
                  ? "border-white/5 bg-white/5"
                  : "border-slate-900/5 bg-slate-50"
              }`}
            >
              <span className="text-2xl">🤖</span>
              <p className="mt-3 font-semibold">AI Assistant</p>
              <p className="mt-1 text-xs text-slate-500">
                Learn with AI
              </p>
            </div>
          </div>

          <div
            className={`rounded-2xl border p-5 ${
              darkMode
                ? "border-white/5 bg-white/5"
                : "border-slate-900/5 bg-slate-50"
            }`}
          >
            <h4 className="mb-4 font-semibold">Your Academic Tools</h4>

            {[
              ["📄", "Previous Question Papers"],
              ["📊", "Important Question Analysis"],
              ["📝", "Revision Materials"],
            ].map(([icon, title]) => (
              <div
                key={title}
                className={`mb-3 flex items-center gap-3 rounded-xl border p-3 last:mb-0 ${
                  darkMode
                    ? "border-white/5 bg-white/5"
                    : "border-slate-900/5 bg-white"
                }`}
              >
                <span className="text-xl">{icon}</span>
                <span className="text-sm font-medium">{title}</span>
                <span className="ml-auto text-slate-400">→</span>
              </div>
            ))}
          </div>

          <p className="mt-4 text-center text-xs text-slate-500">
            A preview of the ScholarSpace AI experience
          </p>
        </div>
      </section>

      {/* About */}
      <section
        id="about"
        className={`border-y px-7 py-20 ${
          darkMode
            ? "border-white/10 bg-slate-900/60"
            : "border-slate-900/10 bg-white"
        }`}
      >
        <div className="mx-auto max-w-4xl text-center">
          <p className="mb-3 font-semibold text-[#4f5ed4]">ABOUT US</p>

          <h2 className="text-3xl font-bold tracking-[-0.025em] md:text-4xl">
            Everything you need for a smarter study experience.
          </h2>

          <p
            className={`mt-6 text-lg leading-[1.7] ${
              darkMode ? "text-slate-400" : "text-slate-600"
            }`}
          >
            Preparing for university examinations can be challenging.
            ScholarSpace AI aims to simplify the process by bringing
            academic resources, previous question papers and intelligent
            learning assistance into one organised platform.
          </p>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="px-7 py-24">
        <div className="mx-auto max-w-[1280px]">
          <div className="mb-14 text-center">
            <p className="mb-3 font-semibold text-[#4f5ed4]">
              SIMPLE AND EFFECTIVE
            </p>
            <h2 className="text-3xl font-bold tracking-[-0.025em] md:text-4xl">
              How ScholarSpace AI Works
            </h2>
            <p
              className={`mt-4 ${
                darkMode ? "text-slate-400" : "text-slate-600"
              }`}
            >
              Your academic preparation, organised in three steps.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {steps.map((step) => (
              <div
                key={step.number}
                className={`rounded-[18px] border p-8 ${
                  darkMode
                    ? "border-white/10 bg-slate-900"
                    : "border-slate-900/10 bg-white"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-3xl">{step.icon}</span>
                  <span className="text-3xl font-bold text-[#1e0f69]/20">
                    {step.number}
                  </span>
                </div>

                <h3 className="mt-7 text-xl font-bold">{step.title}</h3>

                <p
                  className={`mt-3 leading-7 ${
                    darkMode ? "text-slate-400" : "text-slate-600"
                  }`}
                >
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className={`px-7 py-24 ${
          darkMode ? "bg-slate-900/60" : "bg-[#fafbfc]"
        }`}
      >
        <div className="mx-auto max-w-[1280px]">
          <div className="mb-14 text-center">
            <p className="mb-3 font-semibold text-[#4f5ed4]">
              YOUR LEARNING TOOLKIT
            </p>
            <h2 className="text-3xl font-bold tracking-[-0.025em] md:text-4xl">
              Everything in one learning space.
            </h2>
            <p
              className={`mt-4 ${
                darkMode ? "text-slate-400" : "text-slate-600"
              }`}
            >
              Explore the tools designed for your academic journey.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className={`rounded-[18px] border p-7 transition hover:-translate-y-0.5 ${
                  darkMode
                    ? "border-white/10 bg-slate-950 hover:border-[#4f5ed4]/40"
                    : "border-slate-900/10 bg-white hover:border-[#4f5ed4]/40"
                }`}
              >
                <span className="text-3xl">{feature.icon}</span>

                <h3 className="mt-5 text-xl font-bold">
                  {feature.title}
                </h3>

                <p
                  className={`mt-3 leading-7 ${
                    darkMode ? "text-slate-400" : "text-slate-600"
                  }`}
                >
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Get Started */}
      <section
        id="get-started"
        className={`px-7 py-24 text-center ${
          darkMode ? "bg-slate-950 text-white" : "bg-slate-900 text-white"
        }`}
      >
        <p className="mb-3 font-semibold text-indigo-300">
          START YOUR JOURNEY
        </p>

        <h2 className="text-3xl font-bold tracking-[-0.025em] md:text-4xl">
          Ready to study smarter?
        </h2>

        <p className="mx-auto mt-5 max-w-xl text-slate-300">
          Choose your portal and explore the ScholarSpace AI experience.
        </p>

        <div className="mt-9 flex flex-col justify-center gap-4 sm:flex-row">
          <Link
            to="/student/login"
            className="rounded-xl bg-white px-8 py-3.5 font-semibold text-slate-900 transition hover:bg-slate-100"
          >
            Student Portal →
          </Link>

          <Link
            to="/admin/login"
            className="rounded-xl border border-white/25 px-8 py-3.5 font-semibold text-white transition hover:bg-white/10"
          >
            Admin Portal
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer
        className={`border-t px-7 py-12 ${
          darkMode
            ? "border-white/10 bg-slate-950"
            : "border-slate-900/10 bg-[#f5f5f5]"
        }`}
      >
        <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-4 sm:flex-row">
          <h2 className="text-xl font-bold tracking-[-0.03em]">
            ScholarSpace <span className="text-[#4f5ed4]">AI.</span>
          </h2>

          <p className="text-sm text-slate-500">
            © 2026 ScholarSpace AI. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
