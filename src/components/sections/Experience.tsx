import type { PortfolioContent } from "@/lib/portfolio-defaults";
import { ArrowUpRight, CalendarDays, MapPin, Code2, CookingPot, Factory, Drill, ChevronDown } from "lucide-react";

export default function Experience({experiences}: {experiences: PortfolioContent["experience"]}) {
  return (
    <section id="work" className="career-section px-6 py-20 md:px-14 md:py-28">
      <div className="mx-auto max-w-[1400px]">
        <div className="mb-12 grid gap-5 md:grid-cols-[1fr_0.65fr] md:items-end">
          <div><p className="career-kicker">Professional experience</p><h2 className="career-heading">Experience<br/><em>in practice.</em></h2></div>
          <p className="max-w-md text-base leading-relaxed text-[#C5A7EC]">A career spanning software engineering, industrial manufacturing and hands-on production. Different environments, one commitment to precision and problem solving.</p>
        </div>
        <div className="career-timeline">
          {experiences.filter(job=>job.website).map(job => (
            <article key={job.id} className="career-entry">
              <div className="career-marker">{job.logo ? <img src={job.logo} alt={job.company+" logo"} /> : <span>{job.company.slice(0,2)}</span>}</div>
              <div className="career-card">
                <div className="career-card-main">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 text-xs text-[#C5A7EC]"><CalendarDays size={14}/>{job.dates}</p>
                    <h3 className="mt-3 text-[clamp(1.5rem,3.5vw,2.5rem)] font-medium leading-tight tracking-tight">{job.company}</h3>
                    <p className="mt-2 text-lg text-[#F4E9FF]">{job.role}</p>
                    {job.department && <p className="mt-1 text-sm text-[#C5A7EC]">{job.department}</p>}
                    <p className="mt-4 flex items-center gap-2 text-xs text-[#C5A7EC]"><MapPin size={14} className="shrink-0"/>{job.location}</p>
                    <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[#D8C9E8]">{job.summary}</p>
                  </div>
                </div>
                <details className="career-details">
                  <summary>Responsibilities &amp; skills <ChevronDown size={18}/></summary>
                  <ul className="career-duties">{job.responsibilities.map(duty => <li key={duty}><ArrowUpRight size={14}/><span>{duty}</span></li>)}</ul>
                  <h4 className="mt-6 mb-3 text-sm font-medium">Skills</h4>
                  <div className="flex flex-wrap gap-2">{job.skills.map(skill => <span className="career-skill" key={skill}>{skill}</span>)}</div>
                </details>
              </div>
            </article>
          ))}
        </div>
        <footer className="mt-16 flex flex-wrap items-center justify-between gap-5 border-t border-[#C5A7EC]/20 pt-8 text-sm text-[#C5A7EC]">
          <span>Fahad Siam · Software &amp; Manufacturing</span>
          <a href="https://github.com/siamfahad" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-white">GitHub profile <ArrowUpRight size={16}/></a>
          <a href="#home" className="hover:text-white">Back to top ↑</a>
        </footer>
      </div>
    </section>
  );
}
