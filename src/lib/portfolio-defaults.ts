import type { AssistantQA } from "./assistant-knowledge";
export const defaultExperience = [
  {
    id:"provincial",website:true,resume:true,logo:"/logos/provincial.webp",company: "Provincial Store Fixtures Ltd.", role: "Edgebander Operator", department: "Permanent full-time",
    location: "Mississauga, Ontario, Canada", dates: "April 2026 – October 2026",
    summary: "Precision edge finishing, machine setup and production quality with the Holz-Her LUMINA 1596 4.0.",
    responsibilities: ["Operate and configure industrial edgebanding machinery.", "Work with the Holz-Her LUMINA 1596 4.0 industrial edgebander.", "Handle PUR adhesive systems and machine temperature configurations.", "Process MDF, melamine, plywood and laminate panels.", "Interpret technical drawings, production specifications and cut lists.", "Perform machine calibration, adjustments and troubleshooting.", "Inspect finished products for adhesion, alignment and surface quality.", "Identify mechanical and operational faults.", "Perform routine machine cleaning and maintenance.", "Collaborate with CNC, panel saw and assembly departments.", "Maintain production efficiency and minimize material waste."],
    skills: ["Industrial Machinery Operation", "Edgebanding", "PUR Adhesive Systems", "Machine Calibration", "Equipment Troubleshooting", "Quality Control", "Preventive Maintenance", "Technical Drawing Interpretation", "Manufacturing", "Production Management", "Problem Solving", "Woodworking"]
  },
  {
    id:"wright",website:true,resume:true,logo:"/logos/wright.webp",company: "Wright Custom Cabinetry & Construction Inc.", role: "Woodworking & CNC Operator", department: "",
    location: "Scarborough, Ontario, Canada", dates: "October 2024 – March 2026",
    summary: "From technical drawings and bSolid machining files to fabrication, assembly and custom cabinetry installation.",
    responsibilities: ["Operated industrial CNC and edgebanding machinery.", "Configured and operated Format4 tempora F600 edgebander.", "Utilized Biesse bSolid software for CNC machining operations.", "Worked with G-code and CNC production files.", "Manufactured custom cabinetry and furniture components.", "Interpreted technical drawings and manufacturing specifications.", "Performed machine adjustments, calibration and troubleshooting.", "Assembled and installed custom cabinetry.", "Participated in residential construction and installation projects.", "Operated professional woodworking machinery and power tools.", "Managed material handling and production preparation.", "Maintained dimensional accuracy and manufacturing quality standards."],
    skills: ["CNC Operation", "CNC Programming", "G-code", "Biesse bSolid", "Edgebanding", "Custom Fabrication", "Cabinet Making", "Cabinet Installation", "Furniture Manufacturing", "Woodworking", "Machine Troubleshooting", "Material Handling", "Construction", "Technical Drawings", "Quality Assurance"]
  },
  {
    id:"baldini",website:true,resume:true,logo:"/logos/baldini.webp",company: "Baldini Restaurant", role: "Line Cook", department: "",
    location: "Toronto, Ontario, Canada", dates: "July 2023 – August 2024",
    summary: "Quality-focused culinary operations, coordinating food preparation and service in a high-pressure kitchen.",
    responsibilities: ["Prepared and cooked meals according to established recipes and quality standards.", "Prepared ingredients, appetizers and food components.", "Maintained consistent portion sizes and food presentation.", "Operated professional kitchen equipment and culinary tools.", "Managed ingredient preparation and inventory organization.", "Maintained proper food storage and stock rotation.", "Followed food safety, sanitation and hygiene procedures.", "Coordinated with kitchen staff to ensure timely order completion.", "Maintained workstation cleanliness and operational efficiency.", "Worked effectively in a high-pressure restaurant environment."],
    skills: ["Culinary Operations", "Food Preparation", "Food Safety", "Inventory Management", "Portion Control", "Kitchen Equipment Operation", "Food Storage", "Quality Control", "Team Collaboration", "Time Management", "Multitasking", "Working Under Pressure"]
  },
  {
    id:"microdeft",website:true,resume:false,logo:"/logos/microdeft.webp",company: "MicroDeft", role: "Software Developer", department: "Custom Software Development Department",
    location: "Dhaka, Bangladesh", dates: "February 2021 – September 2022",
    summary: "Custom application development across responsive frontends, backend business logic, databases and API integrations.",
    responsibilities: ["Developed and maintained custom software applications based on business requirements.", "Participated in the software development lifecycle (SDLC).", "Designed and implemented application features and functionalities.", "Developed responsive and user-friendly application interfaces.", "Assisted with backend development and business logic implementation.", "Worked with database structures and data management operations.", "Integrated APIs and third-party services into software applications.", "Identified, debugged and resolved software defects.", "Performed application testing and performance optimization.", "Maintained clean, reusable and scalable code.", "Collaborated with developers, designers and project stakeholders.", "Participated in requirement analysis and technical problem-solving.", "Contributed to software maintenance and feature enhancements.", "Maintained technical documentation and version-controlled codebases."],
    skills: ["Custom Software Development", "Software Engineering", "Web Application Development", "Frontend Development", "Backend Development", "Object-Oriented Programming", "Database Management", "API Integration", "REST APIs", "Software Testing", "Debugging", "Git", "Version Control", "Software Development Lifecycle (SDLC)", "Performance Optimization", "Technical Documentation", "Problem Solving", "Team Collaboration"]
  }
  ,{id:"heritage",website:false,resume:true,logo:"",company:"The Heritage Café & Kitchen",role:"Customer Service Cashier",department:"",location:"Toronto, Ontario, Canada",dates:"April 2024 – February 2025",summary:"Customer service and cashier operations.",responsibilities:["Greeted customers and provided customer service.","Processed transactions using POS systems and balanced cash drawers."],skills:["Customer Service","POS","Cash Handling"]}
];


export const defaultPortfolio = {
  profile:{name:"Fahad Hasan Siam",headline:"Software Developer & Technical Innovator",location:"Toronto, Ontario, Canada",email:"siamfahad58@gmail.com",phone:"",linkedin:"https://www.linkedin.com/in/fahadsiam",github:"https://github.com/siamfahad",bio:"I build software and bring ideas into the physical world through precision manufacturing.",specialties:["SOFTWARE DEVELOPMENT","CABINETRY","EDGEBANDING","CNC & PANEL SAW","MANUFACTURING"]},
  experience:defaultExperience,
  education:[{id:"niagara",institution:"Niagara College",qualification:"College Diploma in Computer Programming and Database Analyst",dates:"September 2023 – August 2025",logo:"/logos/niagara.webp",description:"Alumni",website:true,resume:true}],
  skills:["TypeScript","JavaScript","React","Next.js","Tailwind CSS","Firebase","Firestore","Git","GitHub","CNC Operation","G-code","Biesse bSolid","Edgebanding"],
  assistantQA:[] as AssistantQA[],
  resume:{url:"",includeProjects:true},
  seo:{title:"Fahad Hasan Siam | Software Development & Manufacturing",description:"Software developer and manufacturing professional in Toronto. Discover CAD/CAM, full-stack web applications, technical projects and professional experience."}
};
export type PortfolioContent = typeof defaultPortfolio;
