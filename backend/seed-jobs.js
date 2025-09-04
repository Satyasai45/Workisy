const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const sampleJobs = [
  {
    title: "Senior React Developer",
    company: "TechCorp Solutions",
    location: "San Francisco, CA",
    description: "We are looking for an experienced React developer to join our dynamic team. You will be responsible for building user-facing features and reusable components using React.js and modern JavaScript frameworks.",
    requirements: "5+ years of React experience, TypeScript, Redux, Node.js, RESTful APIs, Git, Agile methodologies",
    salary: "$120,000 - $150,000",
    jobType: "Full-time",
    experienceLevel: "Senior",
    workMode: "Hybrid"
  },
  {
    title: "Full Stack Developer",
    company: "InnovateTech",
    location: "New York, NY",
    description: "Join our innovative team as a Full Stack Developer. You'll work on both frontend and backend development, creating scalable web applications and APIs.",
    requirements: "3+ years experience, React, Node.js, MongoDB, PostgreSQL, AWS, Docker, RESTful APIs",
    salary: "$90,000 - $120,000",
    jobType: "Full-time",
    experienceLevel: "Mid",
    workMode: "Remote"
  },
  {
    title: "Frontend Developer",
    company: "Digital Agency Pro",
    location: "Los Angeles, CA",
    description: "We're seeking a creative Frontend Developer to build beautiful, responsive web applications. You'll work closely with designers and backend developers to create exceptional user experiences.",
    requirements: "2+ years experience, HTML5, CSS3, JavaScript, React, Vue.js, responsive design, Git",
    salary: "$70,000 - $95,000",
    jobType: "Full-time",
    experienceLevel: "Mid",
    workMode: "On-site"
  },
  {
    title: "Backend Developer",
    company: "CloudTech Systems",
    location: "Austin, TX",
    description: "Looking for a Backend Developer to design and implement server-side logic, databases, and APIs. You'll work with cloud technologies and microservices architecture.",
    requirements: "4+ years experience, Python/Java/Node.js, PostgreSQL, Redis, AWS/GCP, Docker, Kubernetes, RESTful APIs",
    salary: "$100,000 - $130,000",
    jobType: "Full-time",
    experienceLevel: "Senior",
    workMode: "Remote"
  },
  {
    title: "DevOps Engineer",
    company: "ScaleUp Technologies",
    location: "Seattle, WA",
    description: "Join our DevOps team to manage infrastructure, automate deployments, and ensure system reliability. You'll work with cutting-edge cloud technologies and CI/CD pipelines.",
    requirements: "3+ years DevOps experience, AWS/Azure, Docker, Kubernetes, Terraform, Jenkins, monitoring tools, Linux",
    salary: "$110,000 - $140,000",
    jobType: "Full-time",
    experienceLevel: "Senior",
    workMode: "Hybrid"
  },
  {
    title: "UI/UX Designer",
    company: "Creative Studio",
    location: "Chicago, IL",
    description: "We're looking for a talented UI/UX Designer to create intuitive and engaging user interfaces. You'll work on web and mobile applications, conducting user research and creating wireframes.",
    requirements: "3+ years design experience, Figma, Adobe Creative Suite, user research, wireframing, prototyping, HTML/CSS knowledge",
    salary: "$75,000 - $100,000",
    jobType: "Full-time",
    experienceLevel: "Mid",
    workMode: "On-site"
  },
  {
    title: "Data Scientist",
    company: "Analytics Pro",
    location: "Boston, MA",
    description: "Join our data science team to analyze complex datasets, build machine learning models, and provide actionable insights to drive business decisions.",
    requirements: "PhD/Master's in Data Science, Python, R, SQL, machine learning, statistics, TensorFlow/PyTorch, data visualization",
    salary: "$130,000 - $160,000",
    jobType: "Full-time",
    experienceLevel: "Senior",
    workMode: "Hybrid"
  },
  {
    title: "Product Manager",
    company: "StartupXYZ",
    location: "Denver, CO",
    description: "We're seeking a Product Manager to lead product development, work with cross-functional teams, and drive product strategy and roadmap.",
    requirements: "5+ years product management experience, agile methodologies, user research, analytics, stakeholder management, technical background preferred",
    salary: "$120,000 - $150,000",
    jobType: "Full-time",
    experienceLevel: "Senior",
    workMode: "Remote"
  },
  {
    title: "Mobile App Developer",
    company: "AppInnovate",
    location: "Miami, FL",
    description: "Looking for a Mobile App Developer to create native and cross-platform mobile applications. You'll work with React Native, Flutter, or native iOS/Android development.",
    requirements: "3+ years mobile development, React Native/Flutter/iOS/Android, JavaScript/TypeScript, RESTful APIs, app store deployment",
    salary: "$85,000 - $115,000",
    jobType: "Full-time",
    experienceLevel: "Mid",
    workMode: "Hybrid"
  },
  {
    title: "QA Engineer",
    company: "QualityFirst",
    location: "Portland, OR",
    description: "Join our QA team to ensure software quality through comprehensive testing. You'll design test cases, perform manual and automated testing, and work with development teams.",
    requirements: "2+ years QA experience, manual testing, automated testing tools, Selenium, Cypress, bug tracking, agile methodologies",
    salary: "$65,000 - $85,000",
    jobType: "Full-time",
    experienceLevel: "Mid",
    workMode: "On-site"
  },
  {
    title: "Cybersecurity Analyst",
    company: "SecureTech",
    location: "Washington, DC",
    description: "We're looking for a Cybersecurity Analyst to protect our systems and data. You'll monitor security threats, conduct vulnerability assessments, and implement security measures.",
    requirements: "3+ years cybersecurity experience, SIEM tools, vulnerability assessment, incident response, security frameworks, certifications preferred",
    salary: "$95,000 - $125,000",
    jobType: "Full-time",
    experienceLevel: "Mid",
    workMode: "On-site"
  },
  {
    title: "Cloud Architect",
    company: "CloudMasters",
    location: "Phoenix, AZ",
    description: "Join our team as a Cloud Architect to design and implement cloud solutions. You'll work with AWS, Azure, and GCP to create scalable and secure cloud infrastructure.",
    requirements: "5+ years cloud experience, AWS/Azure/GCP certifications, Terraform, Kubernetes, microservices, security best practices",
    salary: "$140,000 - $170,000",
    jobType: "Full-time",
    experienceLevel: "Senior",
    workMode: "Remote"
  },
  {
    title: "Junior Software Developer",
    company: "TechStart Inc",
    location: "Nashville, TN",
    description: "Perfect opportunity for a recent graduate or junior developer to start their career. You'll work on various projects, learn new technologies, and grow with our team.",
    requirements: "Computer Science degree or equivalent, basic programming knowledge, willingness to learn, good communication skills, internship experience preferred",
    salary: "$50,000 - $65,000",
    jobType: "Full-time",
    experienceLevel: "Entry",
    workMode: "On-site"
  },
  {
    title: "Technical Writer",
    company: "DocuTech",
    location: "Raleigh, NC",
    description: "We're seeking a Technical Writer to create clear and comprehensive documentation for our software products. You'll work with development teams to document APIs, user guides, and technical specifications.",
    requirements: "2+ years technical writing experience, API documentation, Markdown, Git, software development knowledge, excellent writing skills",
    salary: "$60,000 - $80,000",
    jobType: "Full-time",
    experienceLevel: "Mid",
    workMode: "Remote"
  },
  {
    title: "Sales Engineer",
    company: "TechSales Pro",
    location: "Dallas, TX",
    description: "Join our sales team as a Sales Engineer to provide technical expertise during the sales process. You'll work with customers to understand their needs and demonstrate our solutions.",
    requirements: "3+ years technical sales experience, software/technology background, presentation skills, customer-facing experience, technical certifications preferred",
    salary: "$80,000 - $110,000",
    jobType: "Full-time",
    experienceLevel: "Mid",
    workMode: "Hybrid"
  }
];

async function seedJobs() {
  try {
    console.log('🌱 Starting job seeding...');

    // Clear existing jobs
    await prisma.job.deleteMany({});
    console.log('🗑️  Cleared existing jobs');

    // Insert sample jobs
    for (const job of sampleJobs) {
      await prisma.job.create({
        data: job
      });
    }

    console.log(`✅ Successfully seeded ${sampleJobs.length} jobs`);
    
    // Get job count
    const jobCount = await prisma.job.count();
    console.log(`📊 Total jobs in database: ${jobCount}`);

  } catch (error) {
    console.error('❌ Error seeding jobs:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seeding function
seedJobs();
