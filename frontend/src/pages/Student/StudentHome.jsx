import { useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  Bot,
  ChartColumn,
  NotebookPen,
  Target,
  CalendarDays,
  FolderOpen,
  Lightbulb,
  Rocket,
  FileText,
  Sun,
  Moon,
} from "lucide-react";

function StudentHome() {
  const [darkMode, setDarkMode] = useState(false);

  const features = [
    {
      icon: BookOpen,
      title: "Academic Resource Library",
      description:
        "Keep your KTU syllabus, notes and previous question papers organised in one place.",
    },
    {
      icon: Bot,
      title: "AI Study Assistant",
      description:
        "Ask academic questions and get answers based on your study materials.",
    },
    {
      icon: ChartColumn,
      title: "Previous Question Analysis",
      description:
        "Identify repeated questions and important topics from previous papers.",
    },
    {
      icon: NotebookPen,
      title: "Smart Revision",
      description:
        "Prepare revision notes and organise your exam preparation more effectively.",
    },
    {
      icon: Target,
      title: "Practice and Prepare",
      description:
        "Use quizzes and practice questions to strengthen your understanding.",
    },
    {
      icon: 	CalendarDays,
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
      icon: 	FolderOpen,
    },
    {
      number: "02",
      title: "Learn with AI",
      description:
        "Ask questions and understand topics with AI-powered assistance.",
      icon: 	Lightbulb,
    },
    {
      number: "03",
      title: "Prepare Smarter",
      description:
        "Analyse important questions and prepare for your examinations.",
      icon: Rocket,
    },
  ];

  return (
  <div
    className={`min-h-screen ${
      darkMode
        ? "bg-slate-950 text-white"
        : "bg-white text-slate-900"
    }`}
  >
    
      {/* Navigation */}
      <nav
        className={`sticky top-0 z-50 border-b backdrop-blur-lg ${
          darkMode
            ? "border-slate-800 bg-slate-950/90"
            : "border-slate-200 bg-white/90"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <h1 className="text-2xl font-bold tracking-tight">
            ScholarSpace <span className="text-indigo-500">AI.</span>
          </h1>

          <div className="hidden items-center gap-8 md:flex">
            <a href="#features" className="text-sm hover:text-indigo-500">
              Features
            </a>
            <a href="#how-it-works" className="text-sm hover:text-indigo-500">
              How it works
            </a>
            <a href="#about" className="text-sm hover:text-indigo-500">
              About
            </a>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`rounded-full border px-4 py-2 text-sm ${
                darkMode
                  ? "border-slate-700 hover:bg-slate-800"
                  : "border-slate-300 hover:bg-slate-100"
              }`}
            >
              {darkMode ? (
                <span className="flex items-center gap-2">
                  <Sun size={16} strokeWidth={1.5} />
                    Light
                </span>
             ) : (
               <span className="flex items-center gap-2">
                 <Moon size={16} strokeWidth={1.5} />
                    Dark
               </span>
)}
            </button>

            <a
              href="#get-started"
              className="hidden rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 sm:block"
            >
              Get Started
            </a>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="mx-auto grid max-w-7xl items-center gap-14 px-6 py-20 md:grid-cols-2 md:py-28">
        <div>
          <p className="mb-5 inline-block rounded-full bg-indigo-500/10 px-4 py-2 text-sm font-semibold text-indigo-500">
            YOUR SMARTER ACADEMIC COMPANION
          </p>

          <h2 className="text-4xl font-bold leading-tight tracking-tight md:text-6xl">
            Your entire academic world,
            <span className="text-indigo-500"> in one space.</span>
          </h2>

          <p
            className={`mt-6 max-w-xl text-lg leading-8 ${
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
              className="rounded-lg bg-indigo-600 px-7 py-3.5 font-semibold text-white hover:bg-indigo-700"
            >
              Get Started →
            </a>

            <a
              href="#how-it-works"
              className={`rounded-lg border px-7 py-3.5 font-semibold ${
                darkMode
                  ? "border-slate-700 hover:bg-slate-900"
                  : "border-slate-300 hover:bg-slate-100"
              }`}
            >
              Explore Features
            </a>
          </div>

          <p
            className={`mt-6 text-sm ${
              darkMode ? "text-slate-500" : "text-slate-500"
            }`}
          >
            Designed to make academic preparation more organised.
          </p>
        </div>

        {/* Workspace Preview */}
        <div
          className={`rounded-2xl border p-5 shadow-2xl ${
            darkMode
              ? "border-slate-800 bg-slate-900"
              : "border-slate-200 bg-slate-50"
          }`}
        >
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-sm text-indigo-500">SCHOLARSPACE AI</p>
              <h3 className="mt-1 text-xl font-bold">Your Study Workspace</h3>
            </div>
            <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs text-indigo-500">
              Student
            </span>
          </div>

          <div className="mb-4 grid grid-cols-2 gap-3">
            <div
              className={`rounded-xl p-4 ${
                darkMode ? "bg-slate-800" : "bg-white"
              }`}
            >
              <BookOpen
                size={26}
                strokeWidth={1.5}
                className="text-indigo-500"
              />
              <p className="mt-3 font-semibold">Study Materials</p>
              <p className="mt-1 text-xs text-slate-500">
                Notes and syllabus
              </p>
            </div>

            <div
              className={`rounded-xl p-4 ${
                darkMode ? "bg-slate-800" : "bg-white"
              }`}
            >
              <Bot
                size={26}
                strokeWidth={1.5}
                className="text-indigo-500"
              />
              <p className="mt-3 font-semibold">AI Assistant</p>
              <p className="mt-1 text-xs text-slate-500">
                Learn with AI
              </p>
            </div>
          </div>

          <div
            className={`rounded-xl p-5 ${
              darkMode ? "bg-slate-800" : "bg-white"
            }`}
          >
            <h4 className="mb-4 font-semibold">Your Academic Tools</h4>

            {[
              [FileText, "Previous Question Papers"],
              [ChartColumn, "Important Question Analysis"],
              [NotebookPen, "Revision Materials"],
            ].map(([Icon, title]) => (
              <div
                key={title}
                className={`mb-3 flex items-center gap-3 rounded-lg p-3 last:mb-0 ${
                  darkMode ? "bg-slate-900" : "bg-slate-50"
                }`}
              >
                <Icon
                  size={22}
                  strokeWidth={1.5}
                  className="text-indigo-500"
                />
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
        className={`border-y px-6 py-20 ${
          darkMode
            ? "border-slate-800 bg-slate-900/60"
            : "border-slate-100 bg-slate-50"
        }`}
      >
        <div className="mx-auto max-w-4xl text-center">
          <p className="mb-3 font-semibold text-indigo-500">ABOUT US</p>

          <h2 className="text-3xl font-bold md:text-4xl">
            Everything you need for a smarter study experience.
          </h2>

          <p
            className={`mt-6 text-lg leading-8 ${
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
      <section id="how-it-works" className="px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 text-center">
            <p className="mb-3 font-semibold text-indigo-500">
              SIMPLE AND EFFECTIVE
            </p>
            <h2 className="text-3xl font-bold md:text-4xl">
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
                className={`rounded-2xl border p-8 ${
                  darkMode
                    ? "border-slate-800 bg-slate-900"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div className="flex items-center justify-between">
                  <step.icon
                    size={30}
                    strokeWidth={1.5}
                    className="text-indigo-500"
                  />
                  <span className="text-3xl font-bold text-indigo-500/40">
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
        className={`px-6 py-24 ${
          darkMode ? "bg-slate-900/60" : "bg-slate-50"
        }`}
      >
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 text-center">
            <p className="mb-3 font-semibold text-indigo-500">
              YOUR LEARNING TOOLKIT
            </p>
            <h2 className="text-3xl font-bold md:text-4xl">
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
                className={`rounded-2xl border p-7 transition hover:-translate-y-1 ${
                  darkMode
                    ? "border-slate-800 bg-slate-950 hover:border-indigo-500/50"
                    : "border-slate-200 bg-white hover:border-indigo-300"
                }`}
              >
                <feature.icon
                  size={30}
                  strokeWidth={1.5}
                  className="text-indigo-500"
                />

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
      <section id="get-started" className="px-6 py-24 text-center">
        <p className="mb-3 font-semibold text-indigo-500">
          START YOUR JOURNEY
        </p>

        <h2 className="text-3xl font-bold md:text-4xl">
          Ready to study smarter?
        </h2>

        <p
          className={`mx-auto mt-5 max-w-xl ${
            darkMode ? "text-slate-400" : "text-slate-600"
          }`}
        >
          Choose your portal and explore the ScholarSpace AI experience.
        </p>

        <div className="mt-9 flex flex-col justify-center gap-4 sm:flex-row">
          <Link
            to="/student/login"
            className="rounded-lg bg-indigo-600 px-8 py-3.5 font-semibold text-white hover:bg-indigo-700"
          >
            Student Portal →
          </Link>

          <Link
            to="/admin/login"
            className={`rounded-lg border px-8 py-3.5 font-semibold ${
              darkMode
                ? "border-slate-700 hover:bg-slate-900"
                : "border-slate-300 hover:bg-slate-100"
            }`}
          >
            Admin Portal
          </Link>
            </div>
      </section>

      {/* Footer */}
      <footer
        className={`border-t px-6 py-9 ${
          darkMode
            ? "border-slate-800 bg-slate-950"
            : "border-slate-200 bg-slate-50"
        }`}
      >
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <h2 className="text-xl font-bold">
            ScholarSpace <span className="text-indigo-500">AI.</span>
          </h2>

          <p className="text-sm text-slate-500">
            © 2026 ScholarSpace AI. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default StudentHome;