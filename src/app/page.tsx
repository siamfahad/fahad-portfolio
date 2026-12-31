
import { Suspense } from "react";
import { connection } from "next/server";

import Navbar from "@/components/layout/Navbar";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Experience from "@/components/sections/Experience";
import Projects from "@/components/sections/Projects";

import { projectPreviews } from "@/lib/project-previews";
import { getPublishedProjects } from "@/lib/projects";

async function PublishedProjects() {
  await connection();

  if (!process.env.FIREBASE_PROJECT_ID || !process.env.FIREBASE_CLIENT_EMAIL || !process.env.FIREBASE_PRIVATE_KEY) {
    return <Projects projects={projectPreviews} />;
  }

  try {
    const projects = await getPublishedProjects();

    return <Projects projects={projects} />;
  } catch (error) {
    console.error("Unable to load published projects:", error);

    return (
      <section
        id="projects"
        className="bg-[#151310] px-6 py-28 text-center text-[#B6A28D] md:px-14"
      >
        <p className="font-serif text-3xl italic">
          Projects are temporarily unavailable.
        </p>

        <p className="mt-4 text-xs">
          Please check back shortly.
        </p>
      </section>
    );
  }
}

function ProjectsLoading() {
  return (
    <section
      id="projects"
      className="min-h-[400px] bg-[#151310] px-6 py-28 md:px-14"
    >
      <div className="animate-pulse">
        <div className="mb-8 h-3 w-40 rounded bg-[#B6A28D]/10" />

        <div className="mb-5 h-16 w-2/3 rounded bg-[#B6A28D]/10 md:h-28" />

        <div className="h-16 w-1/3 rounded bg-[#B6A28D]/10 md:h-28" />
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <main className="relative min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org", "@type": "Person", name: "Fahad Siam",
        url: process.env.NEXT_PUBLIC_SITE_URL || "https://fahadsiam.vercel.app",
        jobTitle: "Software Developer",
        sameAs: ["https://github.com/siamfahad"],
        knowsAbout: ["Software development", "Web applications", "CAD/CAM", "CNC machining", "Edgebanding", "Cabinetry"]
      }).replace(/</g, "\\u003c") }} />
      <Navbar />

      <Hero />

      <About />

      <Suspense fallback={<ProjectsLoading />}>
        <PublishedProjects />
      </Suspense>
      <Experience />
    </main>
  );
}
