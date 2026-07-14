export const DEFAULT_RESUME_TEX = String.raw`\documentclass{resume}

\usepackage[
  left=0.33in,
  top=0.28in,
  right=0.33in,
  bottom=0.28in
]{geometry}

\usepackage[T1]{fontenc}
\usepackage{hyperref}
\usepackage{enumitem}

\hypersetup{
  colorlinks=false,
  pdfborder={0 0 0}
}

\urlstyle{same}
\hyphenpenalty=10000
\exhyphenpenalty=10000
\setlength{\parskip}{0pt}
\setlength{\parindent}{0pt}
\emergencystretch=1em

\makeatletter
\def\sectionskip{\smallskip}
\def\sectionlineskip{\smallskip}
\def\nameskip{\smallskip}
\def\addressskip{\smallskip}
\makeatother

\setlist[itemize]{
  leftmargin=0.18in,
  topsep=1pt,
  itemsep=0pt,
  parsep=0pt,
  partopsep=0pt
}

\name{Omkar Dadaji Bagul}

\address{
  Pune, Maharashtra, India \\
  \href{tel:+918855801758}{+91 8855801758}
}

\address{
  \href{mailto:omdb2004@gmail.com}{omdb2004@gmail.com} \\
  \href{https://linkedin.com/in/omkar-bagul}{linkedin.com/in/omkar-bagul} \\
  \href{https://github.com/youknowom}{github.com/youknowom} \\
  \href{https://omkar-dev.vercel.app}{omkar-dev.vercel.app}
}

\begin{document}
\small

% ===================== SUMMARY =====================
\begin{rSection}{Professional Summary}
Full-Stack Developer with experience building scalable web applications using React, Next.js, TypeScript, Node.js. Experienced in developing REST APIs, designing relational databases, integrating third-party services, and building responsive user interfaces with a focus on clean architecture and performance. 
\end{rSection}

% ===================== TECHNICAL SKILLS =====================
\begin{rSection}{Technical Skills}
\textbf{Languages:} Java, JavaScript (ES6+), TypeScript, Python, SQL \\
\textbf{Frontend:} React.js, Next.js, Tailwind CSS \\
\textbf{Backend:} Spring Boot, Spring Security, Hibernate/JPA, Node.js, Express.js, FastAPI, REST APIs \\
\textbf{Databases:} PostgreSQL, MySQL, MongoDB \\
\textbf{ORM \& Backend Tools:} Drizzle ORM, Convex \\
\textbf{AI/ML:} PyTorch, Hugging Face Transformers, AI/ML Integration, Model Deployment \\
\textbf{Cloud \& DevOps:} Docker, AWS (EC2, S3 – basics ), Git, GitHub, CI/CD, Vercel \\
\textbf{Computer Science Fundamentals:} Data Structures \& Algorithms, Object-Oriented Programming, DBMS, Operating Systems, Computer Networks \\
\end{rSection}

% ===================== EXPERIENCE =====================
\begin{rSection}{Work Experience}
\vspace{-0.15em}

\textbf{MERN Stack Developer Intern}
\hfill Jan 2026 -- Jun 2026 \\[-1pt]
BigHost India Pvt Ltd
\hfill \textit{Nashik, Maharashtra}

\begin{itemize}
  \item Built a MERN-based CRM module replacing a manual, spreadsheet-based process for a 10-member sales team; centralized contact management, lead tracking, and pipeline workflows into a single interface.

  \item Designed, implemented, and tested 15+ REST API endpoints for leads, activities, contacts, and pipeline stages; documented all routes using Postman.

  \item Built reusable React components and debugged state-management, rendering, and responsive-layout issues across CRM screens.
\end{itemize}
\end{rSection}

% ===================== PROJECTS =====================
\begin{rSection}{Projects}
\vspace{-0.25em}

\textbf{AI Verify Snap -- AI-Powered Deepfake Detection Platform}
\hfill
\href{https://github.com/youknowom/ai-verify-snap}{GitHub}
\quad | \quad
\href{https://ai-verify-snap.vercel.app/}{Live Demo} \\[-1pt]
\textit{Next.js, FastAPI, Spring Boot, PyTorch, Hugging Face, Docker, PostgreSQL}

\begin{itemize}
  \item Developed a full-stack deepfake detection platform with a FastAPI ML backend and Next.js frontend.

  \item Integrated a custom PyTorch model with automatic Hugging Face fallback for reliable image classification.

  \item Implemented reverse image search using SerpAPI and containerized the ML service with Docker for portable deployment.

  \item Designed REST APIs and optimized inference for CPU/GPU execution using dynamic device selection.
\end{itemize}

\vspace{-0.15em}

\textbf{CodeTree -- Interactive Coding Platform}
\hfill
\href{https://github.com/youknowom/code-Tree}{GitHub}
\quad | \quad
\href{https://code-tree.vercel.app}{Live Demo} \\[-1pt]
\textit{Next.js, TypeScript, PostgreSQL, Drizzle ORM, Clerk, Sandpack}

\begin{itemize}
  \item Built a full-stack learning platform with structured courses, browser-based code execution, progress tracking, and XP-based rewards.

  \item Integrated Sandpack for in-browser execution and implemented Google OAuth, protected routes, and role-based access for students and instructors.

  \item Designed relational PostgreSQL schemas using Drizzle ORM for courses, lessons, enrollments, user progress, and exercise completion.
\end{itemize}

\vspace{-0.15em}

\textbf{Spott -- AI Event Management Platform}
\hfill
\href{https://github.com/youknowom/event-org}{GitHub}
\quad | \quad
\href{https://spott-event-org.vercel.app}{Live Demo} \\[-1pt]
\textit{Next.js, TypeScript, Convex, Clerk, Google Gemini API, Resend}

\begin{itemize}
  \item Developed a real-time event platform supporting AI-assisted event creation, attendee registration, QR ticket validation, and live analytics.

  \item Integrated Google Gemini API for event descriptions, attendee recommendations, and marketing-content generation.

  \item Built organizer dashboards with real-time synchronization, approval workflows, and automated email notifications.
\end{itemize}
\end{rSection}

% ===================== EDUCATION =====================
\begin{rSection}{Education}
\vspace{-0.15em}

\textbf{Bachelor of Technology in Computer Science and Engineering}
\hfill 2022 -- May 2026 \\[-1pt]
Sandip University, Nashik
\hfill \textit{CGPA: 8.60/10}
\end{rSection}

% ===================== CERTIFICATIONS =====================
\begin{rSection}{Certifications}
\vspace{-0.15em}

\textbf{React Native Development} -- Meta, Coursera
\end{rSection}

% ===================== LEADERSHIP =====================
\begin{rSection}{Leadership \& Activities}
\vspace{-0.2em}

\begin{itemize}
  \item App Development Lead at SUN Apps \& Bloggers Club; mentored peers on full-stack development concepts and project architecture.

  \item Built projects at SunHacks and NASA Space Apps Challenge, working in teams to design and prototype solutions under time constraints.
\end{itemize}
\end{rSection}

\end{document}`;
