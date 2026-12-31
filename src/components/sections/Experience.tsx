import Image from "next/image";
import { ArrowUpRight, CalendarDays, MapPin, Code2, CookingPot, Factory, Drill, ChevronDown } from "lucide-react";

const experiences = [
  {
    company: "Provincial Store Fixtures Ltd.", role: "Edgebander Operator", department: "Permanent full-time",
    location: "Mississauga, Ontario, Canada", dates: "April 2026 – October 2026", icon: Factory,
    image: "/expertise/machines/holzher-lumina.webp", imageAlt: "Holz-Her LUMINA edgebanding machine",
    summary: "Precision edge finishing, machine setup and production quality with the Holz-Her LUMINA 1596 4.0.",
    responsibilities: ["Operate and configure industrial edgebanding machinery.", "Work with the Holz-Her LUMINA 1596 4.0 industrial edgebander.", "Handle PUR adhesive systems and machine temperature configurations.", "Process MDF, melamine, plywood and laminate panels.", "Interpret technical drawings, production specifications and cut lists.", "Perform machine calibration, adjustments and troubleshooting.", "Inspect finished products for adhesion, alignment and surface quality.", "Identify mechanical and operational faults.", "Perform routine machine cleaning and maintenance.", "Collaborate with CNC, panel saw and assembly departments.", "Maintain production efficiency and minimize material waste."],
    skills: ["Industrial Machinery Operation", "Edgebanding", "PUR Adhesive Systems", "Machine Calibration", "Equipment Troubleshooting", "Quality Control", "Preventive Maintenance", "Technical Drawing Interpretation", "Manufacturing", "Production Management", "Problem Solving", "Woodworking"]
  },
  {
    company: "Wright Custom Cabinetry & Construction Inc.", role: "Woodworking & CNC Operator", department: "",
    location: "Scarborough, Ontario, Canada", dates: "October 2024 – March 2026", icon: Drill,
    image: "/expertise/machines/format4-tempora.webp", imageAlt: "Format4 tempora edgebanding machine",
    summary: "From technical drawings and bSolid machining files to fabrication, assembly and custom cabinetry installation.",
    responsibilities: ["Operated industrial CNC and edgebanding machinery.", "Configured and operated Format4 tempora F600 edgebander.", "Utilized Biesse bSolid software for CNC machining operations.", "Worked with G-code and CNC production files.", "Manufactured custom cabinetry and furniture components.", "Interpreted technical drawings and manufacturing specifications.", "Performed machine adjustments, calibration and troubleshooting.", "Assembled and installed custom cabinetry.", "Participated in residential construction and installation projects.", "Operated professional woodworking machinery and power tools.", "Managed material handling and production preparation.", "Maintained dimensional accuracy and manufacturing quality standards."],
    skills: ["CNC Operation", "CNC Programming", "G-code", "Biesse bSolid", "Edgebanding", "Custom Fabrication", "Cabinet Making", "Cabinet Installation", "Furniture Manufacturing", "Woodworking", "Machine Troubleshooting", "Material Handling", "Construction", "Technical Drawings", "Quality Assurance"]
  },
  {
    company: "Baldini Restaurant", role: "Line Cook", department: "",
    location: "Toronto, Ontario, Canada", dates: "July 2023 – August 2024", icon: CookingPot,
    summary: "Quality-focused culinary operations, coordinating food preparation and service in a high-pressure kitchen.",
    responsibilities: ["Prepared and cooked meals according to established recipes and quality standards.", "Prepared ingredients, appetizers and food components.", "Maintained consistent portion sizes and food presentation.", "Operated professional kitchen equipment and culinary tools.", "Managed ingredient preparation and inventory organization.", "Maintained proper food storage and stock rotation.", "Followed food safety, sanitation and hygiene procedures.", "Coordinated with kitchen staff to ensure timely order completion.", "Maintained workstation cleanliness and operational efficiency.", "Worked effectively in a high-pressure restaurant environment."],
    skills: ["Culinary Operations", "Food Preparation", "Food Safety", "Inventory Management", "Portion Control", "Kitchen Equipment Operation", "Food Storage", "Quality Control", "Team Collaboration", "Time Management", "Multitasking", "Working Under Pressure"]
  },
  {
    company: "MicroDeft", role: "Software Developer", department: "Custom Software Development Department",
    location: "Dhaka, Bangladesh", dates: "February 2021 – September 2022", icon: Code2,
    summary: "Custom application development across responsive frontends, backend business logic, databases and API integrations.",
    responsibilities: ["Developed and maintained custom software applications based on business requirements.", "Participated in the software development lifecycle (SDLC).", "Designed and implemented application features and functionalities.", "Developed responsive and user-friendly application interfaces.", "Assisted with backend development and business logic implementation.", "Worked with database structures and data management operations.", "Integrated APIs and third-party services into software applications.", "Identified, debugged and resolved software defects.", "Performed application testing and performance optimization.", "Maintained clean, reusable and scalable code.", "Collaborated with developers, designers and project stakeholders.", "Participated in requirement analysis and technical problem-solving.", "Contributed to software maintenance and feature enhancements.", "Maintained technical documentation and version-controlled codebases."],
    skills: ["Custom Software Development", "Software Engineering", "Web Application Development", "Frontend Development", "Backend Development", "Object-Oriented Programming", "Database Management", "API Integration", "REST APIs", "Software Testing", "Debugging", "Git", "Version Control", "Software Development Lifecycle (SDLC)", "Performance Optimization", "Technical Documentation", "Problem Solving", "Team Collaboration"]
  }
];

export default function Experience() {
  return (
    <section id="work" className="career-section px-6 py-20 md:px-14 md:py-28">
      <div className="mx-auto max-w-[1400px]">
        <div className="mb-12 grid gap-5 md:grid-cols-[1fr_0.65fr] md:items-end">
          <div><p className="career-kicker">Professional experience</p><h2 className="career-heading">Built on<br/><em>real experience.</em></h2></div>
          <p className="max-w-md text-base leading-relaxed text-[#B6A28D]">A career spanning software engineering, industrial manufacturing and hands-on production. Different environments, one commitment to precision and problem solving.</p>
        </div>
        <div className="career-timeline">
          {experiences.map(({ icon: Icon, ...job }) => (
            <article key={job.company} className="career-entry">
              <div className="career-marker"><Icon size={21} strokeWidth={1.7} /></div>
              <div className="career-card">
                <div className="career-card-main">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 text-xs text-[#B6A28D]"><CalendarDays size={14}/>{job.dates}</p>
                    <h3 className="mt-3 text-[clamp(1.5rem,3.5vw,2.5rem)] font-medium leading-tight tracking-tight">{job.company}</h3>
                    <p className="mt-2 text-lg text-[#E0D2BF]">{job.role}</p>
                    {job.department && <p className="mt-1 text-sm text-[#B6A28D]">{job.department}</p>}
                    <p className="mt-4 flex items-center gap-2 text-xs text-[#B6A28D]"><MapPin size={14} className="shrink-0"/>{job.location}</p>
                    <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[#C4B6A5]">{job.summary}</p>
                  </div>
                  {job.image && <figure className="career-machine"><Image src={job.image} alt={job.imageAlt} width={440} height={240} sizes="(max-width: 768px) 85vw, 280px" className="h-auto w-full object-contain"/><figcaption>Equipment reference</figcaption></figure>}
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
        <footer className="mt-16 flex flex-wrap items-center justify-between gap-5 border-t border-[#B6A28D]/20 pt-8 text-sm text-[#B6A28D]">
          <span>Fahad Siam · Software &amp; Manufacturing</span>
          <a href="https://github.com/siamfahad" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-white">GitHub profile <ArrowUpRight size={16}/></a>
          <a href="#home" className="hover:text-white">Back to top ↑</a>
        </footer>
      </div>
    </section>
  );
}
