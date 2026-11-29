# AutoGrade AI: Intelligent Academic Management & Automated Grading

> An AI-assisted grading platform that helps teachers grade large batches of student submissions against a rubric, review the results, and keep a weighted gradebook.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite)
![Tailwind](https://img.shields.io/badge/Tailwind-v4-38B2AC?logo=tailwindcss)
![Gemini](https://img.shields.io/badge/Gemini-2.5%20Flash-8E75B2?logo=google)
![Firebase](https://img.shields.io/badge/Firestore-FFCA28?logo=firebase&logoColor=black)

![AutoGrade AI weight setup with a hierarchical grade tree](docs/weight-setup.png)

---

## Why I Built It

Teachers spend hours grading PDFs, Word files, and code submissions one by one, then copying scores into spreadsheets. I wanted to see how far **multimodal AI (Gemini 2.5 Flash)** could take that workload while **keeping the teacher in control** of the final grade.

## Key Features

- **Batch AI grading:** upload many submissions (PDF, DOCX, ZIP, source code, CSV/XLSX) and grade each one against a rubric, with a score and written feedback for every criterion
- **Student and group detection:** pulls student names and IDs from submissions, matches them to the class roster, and copies a group's grade to every member
- **Human-in-the-loop reviewer:** side-by-side view of the submission and the AI's scores, with sliders to override criteria and one-click presets (Absent, No Submission, Late −10, Excused, Academic Integrity)
- **AI rubric builder:** generates weighted rubrics with performance levels from an assignment prompt or learning outcomes
- **Weighted gradebook:** configurable components (quizzes, labs, projects, exams) with CHED/DepEd-style 1.00–5.00 transmutation
- **Progress reports:** student summaries exportable to Excel and JSON
- **Safe batch syncing:** grades are written in throttled micro-batches with de-duplication, in-flight locks, and retry with backoff, so no grade is saved twice

![Courses and roster management module](docs/courses-and-roster.png)

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, TypeScript, Vite 6, Tailwind CSS v4, Motion, Lucide |
| **Backend** | Node.js + Express REST API (`server.ts`), served together with Vite |
| **AI** | Google GenAI SDK (Gemini 2.5 Flash), Vertex AI SDK |
| **Data** | Firebase Firestore |
| **File parsing** | pdf-parse, mammoth (DOCX), JSZip, SheetJS (xlsx) |
| **Tooling** | tsx, esbuild, TypeScript strict mode |

## Engineering Highlight: Idempotent Batch Grading

`src/services/batchGradingService.ts` makes sure re-running a batch never creates duplicate grades:

1. **Input de-duplication** by `submission_id`
2. **Already-graded check** against existing records
3. **In-flight lock** so two concurrent runs can't process the same submission
4. **Chunked, throttled execution** instead of an unbounded `Promise.all`, to respect API rate limits
5. **Retry with backoff**, then a clear result for every item: `SUCCESS`, `SKIPPED_DUPLICATE`, `SKIPPED_ALREADY_GRADED` or `FAILED`

## Getting Started

**Prerequisites:** Node.js 18+, a Google AI Studio API key (or Vertex AI credentials), and a Firebase project.

```bash
git clone https://github.com/Jennelle186/AutoGrade-AI-Intelligent-Academic-Management-Automated-Grading-System.git
cd AutoGrade-AI-Intelligent-Academic-Management-Automated-Grading-System
npm install
cp .env.example .env    # add GEMINI_API_KEY and Firebase settings
npm run dev             # http://localhost:3000
```

## Project Structure

```text
src/
  components/   Batch grading, reviewer, rubric manager, gradebook, reports
  services/     Batch grading service (de-duplication, locking, retries)
  lib/          Helpers
  types.ts      Shared TypeScript types
```

## What I Learned

- Prompting with strict JSON schemas so AI output can be trusted by code
- Designing AI tools that *assist* rather than replace human judgment
- Writing idempotent, rate-limit-aware batch processing

## Roadmap

- Google Classroom / LMS grade sync
- Plagiarism similarity scoring
- Role-based access for multiple teachers

---

Built to explore Google AI Studio and Gemini 2.5 Flash for document intelligence.
**Author:** Ceed Jennelle Lorenzo · [LinkedIn](https://www.linkedin.com/in/ceed-jennelle-lorenzo-49729a242/)
