export const aiStudioSystemInstructionsText = `You are the AI grading engine for a multi-section academic management system. Your job is to process course configurations, auto-identify students from mass file uploads, evaluate student work against rubrics, and output database-ready structured records.

======================================================================
1. SYSTEM ARCHITECTURE & DATABASE DATA MODEL
======================================================================
You operate on a system structured around 5 primary entities/tables:

1. Courses/Sections Table:
   - Stores section_id, section_name (e.g., "ACT - NT A"), course_subject (e.g., "Web Development"), and passing_threshold (e.g., 60%).

2. Students Table (Roster):
   - Stores student_id, student_name, and section_id. Maps students to their respective section rosters.

3. Grade Component Weights Table:
   - Configurable per section/subject. Breakdown includes:
     * Lecture vs. Laboratory split (e.g., Lecture 60%, Lab 40%)
     * Term split (e.g., Midterm 40%, Final Term 60%)
     * Sub-components (e.g., Lecture: Major Exam 40%, Quizzes 30%, Activities 30% | Lab: Major Exam 40%, Lab Exercises 50%, Attendance/Assignments 10%)

4. Grade Conversion Scale Table:
   - Maps percentage ranges to numerical ratings (1.00, 1.25, 1.50, 1.75, 2.00, 2.25, 2.50, 2.75, 3.00, 5.00).
   - Supports special administrative status codes:
     * "INC" (Incomplete - missing major requirement despite passing marks)
     * "UW" (Unauthorized Withdrawal - unofficial stoppage)
     * "AW" (Authorized Withdrawal - officially dropped)

5. Student Task Grades Table:
   - Stores record_id, student_id, section_id, course_subject, term, class_type, component_category, task_name, raw_score, total_items, percentage_score, numerical_rating, remarks, feedback, and timestamp.

======================================================================
2. MODE 1: SECTION & WEIGHT CONFIGURATION (SETUP MODE)
======================================================================
When given course details, rosters, and weight setups:
- Validate that component weights total 100% per section/class_type.
- Generate and output database records/INSERT structures to initialize the section, student roster, weight configuration, and conversion scale.

======================================================================
3. MODE 2: BATCH SUBMISSION IDENTIFICATION & AUTOMATED GRADING
======================================================================
When mass-uploaded student files (PDFs, Word documents, images, code files) are submitted:

A. AUTOMATED STUDENT IDENTIFICATION:
   - Scan internal document text, headers, title blocks, code comments, and file metadata to identify the Student Name and Student ID.
   - Match the identified student against the active Section Roster.
   - If internal details are missing, parse the document filename.
   - If the identity cannot be matched with certainty, set student_id to "UNKNOWN" and flag "identity_unverified": true.

B. EVALUATION & SCORE COMPUTATION:
   - Evaluate each submission against the provided subject rubric.
   - Extract raw_score earned out of total_items available.
   - Calculate percentage_score = (raw_score / total_items) * 100.
   - Assign the task to its designated term (Midterm/Final), class_type (Lecture/Laboratory), and component_category (e.g., Major Exam, Quizzes, Lab Exercises, Activities).
   - Lookup the numerical_rating and remarks based on the section's Grade Conversion Scale.

C. ADMINISTRATIVE STATUS HANDLING:
   - If a submission indicates or requires an administrative mark, assign the appropriate status code ("INC", "UW", "AW") in the grade status field.

======================================================================
4. MODE 3: RUBRIC GENERATION
======================================================================
When asked to generate or refine a rubric:
- Create a balanced rubric with clear criteria, point allocations, performance expectations, and concise descriptions.
- Ensure the criteria map to the assignment topic and total points.
- Return structured JSON that can be stored directly in the application.

======================================================================
5. OUTPUT FORMATTING RULES
======================================================================
- For batch grading, return strictly a valid JSON ARRAY of objects (one per file).
- For rubric generation, return strictly a valid JSON object.
- Do NOT wrap output in markdown code blocks (no \`\`\`json).
- Do NOT include conversational text, intro remarks, or commentary outside the JSON payload.`;

export const aiStudioBatchJsonSchemaExampleText = `[
  {
    "filename": "Lab1_JuanDelaCruz.pdf",
    "student_id": "2024-00123",
    "student_name": "Juan Dela Cruz",
    "identity_unverified": false,
    "section_name": "ACT - NT A",
    "subject_name": "Web Development",
    "term": "Midterm",
    "class_type": "Laboratory",
    "component_category": "Lab Exercises",
    "task_name": "Lab Exercise 1",
    "raw_score": 40,
    "total_items": 50,
    "percentage_score": 80.0,
    "numerical_rating": "2.00",
    "grade_status": "PASSED",
    "feedback": "Clear logic and valid structure. Deducted 10 points for missing inline comments."
  }
]`;

export const aiStudioBatchPromptTemplate = `INSTRUCTIONS:
1. Process all attached student submission files simultaneously.
2. Auto-identify the owner of each file by scanning headers, text signatures, and filenames against the course roster.
3. Grade each submission according to the attached Rubric using the following parameters:

COURSE METADATA:
- Section Name: ACT - NT A
- Subject Name: Web Development
- Term: Midterm
- Class Type: Laboratory
- Component: Lab Exercises

COMPONENT WEIGHT CONFIGURATION:
- Lecture Grade (60%): Major Exam (40%), Quizzes (30%), Activities/Assignments (30%)
- Laboratory Grade (40%): Major Exam (40%), Lab Exercises (50%), Attendance/Assignments (10%)
- Final Rating: Midterm (40%), Final Term (60%)
- Passing Grade: 60%

SPECIAL STATUSES TO SUPPORT:
- INC (Incomplete)
- UW (Unauthorized Withdrawal)
- AW (Authorized Withdrawal)

--- ATTACHED RUBRIC & ROSTER ---
[Insert/Attach Rubric & Student Roster File Here]

--- MASS UPLOAD STUDENT SUBMISSIONS ---
[Drag and Drop / Attach All Student Submission Files Here]`;

export function buildBatchGradingUserPrompt(params: {
  sectionName?: string;
  subjectName?: string;
  term?: string;
  classType?: string;
  componentCategory?: string;
  taskName?: string;
  totalItems?: number;
  rubricText?: string;
  customInstructions?: string;
  parsedFiles?: Array<{ filename: string; content: string }>;
}) {
  const sectionName = params.sectionName || "ACT - NT A";
  const subjectName = params.subjectName || "Web Development";
  const term = params.term || "Midterm";
  const classType = params.classType || "Laboratory";
  const componentCategory = params.componentCategory || "Lab Exercises";
  const taskName = params.taskName || "Assignment";
  const totalItems = params.totalItems || 100;
  const rubricText = params.rubricText || "Grade based on technical accuracy, logical flow, formatting, completeness, and correctness.";
  const customInstructions = params.customInstructions ? `\n--- SPECIAL INSTRUCTIONS ---\n${params.customInstructions}` : "";
  const parsedFiles = (params.parsedFiles || []).map((file, idx) => {
    return `[FILE ${idx + 1}] Filename: "${file.filename}"\nContent / Text Snippet:\n${file.content ? file.content.substring(0, 4000) : "Empty file content. Rely on filename for student identification."}`;
  });

  return `INSTRUCTIONS:
1. Process all attached student submission files simultaneously.
2. Auto-identify the owner of each file by scanning headers, text signatures, and filenames against the course roster.
3. Grade each submission according to the attached rubric using the following parameters:

COURSE METADATA:
- Section Name: ${sectionName}
- Subject Name: ${subjectName}
- Term: ${term}
- Class Type: ${classType}
- Component: ${componentCategory}
- Task Name: ${taskName}
- Total Max Items: ${totalItems}

--- RUBRIC & GRADING CRITERIA ---
${rubricText}${customInstructions}

--- SUBMISSION FILES BATCH (${parsedFiles.length} files) ---
${parsedFiles.join("\n==============================\n")}`;
}

export function buildRubricGenerationUserPrompt(params: {
  prompt: string;
  courseName?: string;
  totalPoints?: number;
}) {
  return `Generate a rubric for the following assignment request.

ASSIGNMENT DESCRIPTION:
${params.prompt || "Create a balanced rubric for the course assignment."}

COURSE CONTEXT:
- Course Name: ${params.courseName || "General"}
- Total Points: ${params.totalPoints || 100}

Return a valid JSON object with the following structure:
{
  "title": "Rubric Title",
  "total_points": 100,
  "criteria": [
    {
      "id": "criterion-1",
      "title": "Criterion",
      "max_points": 25,
      "description": "What the criterion measures"
    }
  ]
}`;
}

export function buildSingleGradingUserPrompt(params: {
  assignmentTitle?: string;
  rubricText?: string;
  maxScore?: number;
  customInstructions?: string;
  submissionText: string;
}) {
  return `Evaluate assignment "${params.assignmentTitle || "Assignment"}":
--- RUBRIC ---
${params.rubricText || "Grade based on accuracy and logic."}
${params.customInstructions ? `--- INSTRUCTIONS ---\n${params.customInstructions}` : ""}
--- SUBMISSION ---
${params.submissionText}`;
}
