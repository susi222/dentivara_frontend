/**
 * The interview prep guide (/interview-prep): what internationally trained dentists meet after
 * an interview invite, and how to prepare. Facts are taken from the sources listed with each
 * guide (checked 2026-11-27); question lists are practice material, not questions any school
 * has published. Update the sources when a school changes its format.
 */

export type GuideId =
  "interview" | "bench-test" | "kira" | "casper" | "written-test";

export type GuideBlock = {
  title: string;
  /** Optional sentence above the list. */
  intro?: string;
  items: string[];
};

export type Guide = {
  id: GuideId;
  /** Tab and heading. */
  title: string;
  /** One-line summary under the heading. */
  summary: string;
  blocks: GuideBlock[];
  /** Shown in a highlighted box: the one thing to remember. */
  tip?: string;
  sources: { label: string; href: string }[];
};

export const INTERVIEW_GUIDE: Guide = {
  id: "interview",
  title: "Interview day",
  summary:
    "An interview invitation means the school liked your application. Now it wants to meet you. Here's what to expect and how to get ready, step by step.",
  blocks: [
    {
      title: "What to expect",
      items: [
        "Interviews are by invitation only, after the school has reviewed your CAAPID application.",
        "The day usually includes a welcome talk about the program, a tour with current students and your interview. Some schools add a short writing task or the bench test on the same day.",
        "You may meet one interviewer or a panel, or do an MMI (multiple mini interviews). In an MMI you move through short stations: at each one you read a scenario, then discuss it with an assessor or role-play with an actor.",
        "Some schools charge an interview or bench test fee. Your invitation tells you the fee, the date and what to bring.",
      ],
    },
    {
      title: "How to prepare, step by step",
      intro: "Start as soon as you apply. Don't wait for the invitation.",
      items: [
        "Research each school: its curriculum, clinics, mission and how the international program works. Note one or two things you genuinely like about it.",
        "Write down five or six real stories from your practice: a difficult patient, a mistake, a disagreement, a complex case. You can use them for many different questions.",
        "Learn the six question types and how to answer each on the Interview questions page.",
        "Practise out loud on the Practice page. Record yourself and listen back for clarity, pace and filler words.",
        "Do at least one mock interview with a mentor, a US-trained dentist or a friend, and ask for honest feedback. Then tick Mock interview in Apply & Track.",
      ],
    },
    {
      title: "On the day",
      items: [
        "Check the interview time in your own time zone. If it's online, test your camera, microphone and internet the day before.",
        "For an in-person day, plan travel and your visa early, and dress professionally.",
        "Listen to the whole question before you answer. If you're unsure what was asked, it's fine to ask the interviewer to repeat it.",
        "Answer the question you were asked, not a script you memorised.",
        "Have two or three questions ready to ask them at the end.",
      ],
    },
  ],
  tip: "Interviewers want to know you as a person and whether you'll fit their school. Be specific and honest: a real example beats a polished general answer.",
  sources: [
    {
      label:
        "University of Pittsburgh: International Advanced Standing Program FAQ",
      href: "https://www.dental.pitt.edu/education/international-advanced-standing-program/learn-more-about-iasp",
    },
    {
      label: "ASDA: Advanced standing guide",
      href: "https://www.asdanet.org/docs/publications/how-to-guides/advanced-standing-guide_2020_web.pdf",
    },
  ],
};

export type QuestionTypeId =
  | "personal"
  | "behavioural"
  | "situational"
  | "clinical"
  | "policy"
  | "your-questions";

/** A kind of interview question: how to spot it, how to answer it, and examples to practise. */
export type QuestionType = {
  id: QuestionTypeId;
  name: string;
  /** How the question usually starts. */
  spot: string;
  /** What interviewers listen for. */
  lookFor: string;
  /** The answer method, as steps; the practice tool turns these into a self-check. */
  method: { name: string; steps: { label: string; detail: string }[] };
  /** Practice questions: typical questions, not ones any school has published. */
  questions: string[];
};

export const QUESTION_TYPES: QuestionType[] = [
  {
    id: "personal",
    name: "Personal and motivation",
    spot: "“Tell us about yourself”, “Why the US?”, “Why our school?”",
    lookFor:
      "A genuine, specific reason for this path and this school, and a clear story of how you got here.",
    method: {
      name: "Past, present, future",
      steps: [
        {
          label: "Past",
          detail: "Where you trained and practised, in one or two sentences.",
        },
        {
          label: "Present",
          detail: "What you are doing now to prepare (exams, US experience).",
        },
        {
          label: "Future",
          detail: "Why this program and this school fit what you want next.",
        },
        {
          label: "Specific",
          detail:
            "At least one detail that is true only of you or only of this school.",
        },
      ],
    },
    questions: [
      "Tell us about yourself.",
      "Why do you want to practise dentistry in the United States?",
      "Why an advanced standing program?",
      "Why our school in particular?",
      "Where do you see yourself five years after graduating?",
      "What will you bring to our class?",
    ],
  },
  {
    id: "behavioural",
    name: "Behavioural",
    spot: "“Tell me about a time when…”, “Give an example of…”, “Describe a situation…”",
    lookFor:
      "Evidence from your past of teamwork, communication, resilience and honesty. Interviewers treat how you acted before as the best guide to how you will act as a student.",
    method: {
      name: "STAR",
      steps: [
        {
          label: "Situation",
          detail: "The context, briefly: where, when, who.",
        },
        { label: "Task", detail: "What you were responsible for." },
        {
          label: "Action",
          detail:
            "What you did, step by step, saying “I”, not “we”. This is most of the answer.",
        },
        {
          label: "Result",
          detail: "How it ended, and what you learned or would do differently.",
        },
      ],
    },
    questions: [
      "Tell me about a time you disagreed with a colleague. How was it resolved?",
      "Describe a mistake you made in practice and how you handled it.",
      "Tell me about an anxious or difficult patient you treated.",
      "Give an example of a time you worked under heavy pressure.",
      "Describe a time you had to adapt quickly to a new system or place.",
      "Tell me about feedback or criticism you received and what you did with it.",
    ],
  },
  {
    id: "situational",
    name: "Situational and ethical",
    spot: "“What would you do if…”, “A patient…”, “You notice that…”",
    lookFor:
      "How you reason, not one right answer: patient safety first, honesty, respect for the patient's choices, and fairness to everyone involved.",
    method: {
      name: "Reason it through",
      steps: [
        {
          label: "Clarify",
          detail:
            "Say what you know and what you would want to find out first.",
        },
        {
          label: "Who is affected",
          detail:
            "The patient, colleagues and the school, and the principles at stake (safety, consent, confidentiality).",
        },
        {
          label: "Options",
          detail: "Two or three possible responses, with their pros and cons.",
        },
        {
          label: "Act",
          detail:
            "Choose one: start with the least escalation that keeps the patient safe, and escalate if needed.",
        },
        {
          label: "Follow up",
          detail:
            "How you would check the outcome and stop it happening again.",
        },
      ],
    },
    questions: [
      "A patient asks for a treatment you believe they don't need. What do you do?",
      "You see a colleague skip an infection control step. How do you respond?",
      "You notice a classmate cheating on an exam. What do you do?",
      "A patient can't afford the treatment you recommend. What do you do?",
      "You make a mistake during treatment. What happens next?",
      "A patient refuses the treatment you recommend. How do you respond?",
      "A colleague comes to clinic smelling of alcohol. What do you do?",
    ],
  },
  {
    id: "clinical",
    name: "Clinical and case-based",
    spot: "“How would you manage…”, “What is your treatment plan…”, or a case, photo or radiograph",
    lookFor:
      "Some advanced standing programs check that you think like a dentist: a systematic approach, safe decisions, and knowing when to refer.",
    method: {
      name: "Systematic approach",
      steps: [
        {
          label: "History",
          detail: "Chief complaint and medical history, including medications.",
        },
        {
          label: "Examination",
          detail:
            "The clinical examination, and the tests or radiographs you would need.",
        },
        {
          label: "Diagnosis",
          detail: "Your diagnosis, and the differential if it isn't clear.",
        },
        {
          label: "Options",
          detail:
            "Treatment options, including when you would refer to a specialist.",
        },
        {
          label: "Consent and follow-up",
          detail:
            "Explain the options, get informed consent, and plan the review.",
        },
      ],
    },
    questions: [
      "Walk me through your treatment plan for a patient with several carious teeth and a missing molar.",
      "How would you manage a patient on blood thinners who needs an extraction?",
      "A patient faints in the chair. What do you do?",
      "How do you decide between amalgam and composite for a posterior restoration?",
      "Describe the most complex case you have treated.",
    ],
  },
  {
    id: "policy",
    name: "US dental care and policy",
    spot: "Questions about the US system, access to care, or how dentistry differs from your country",
    lookFor:
      "That you understand you will practise in a different system, and have thought about it beyond your own career.",
    method: {
      name: "Balanced view",
      steps: [
        {
          label: "The issue",
          detail: "Explain the issue in a sentence or two.",
        },
        { label: "Both sides", detail: "Give more than one viewpoint fairly." },
        {
          label: "Your view",
          detail: "Say where you stand and link it to patient care.",
        },
      ],
    },
    questions: [
      "How is dental practice in your country different from the US?",
      "What do you know about access to dental care in underserved US communities?",
      "How do cost and insurance affect treatment decisions?",
      "Why do informed consent and accurate patient records matter so much in the US?",
      "How do you keep up with new evidence and technology in dentistry?",
    ],
  },
  {
    id: "your-questions",
    name: "Your questions for them",
    spot: "“Do you have any questions for us?”, usually at the end",
    lookFor:
      "Real interest in the program. A question the school's website already answers suggests you haven't researched it.",
    method: {
      name: "Two or three researched questions",
      steps: [
        {
          label: "Researched",
          detail: "Not answered on the school's website.",
        },
        {
          label: "About the program",
          detail:
            "Curriculum, clinics, support or outcomes, not only logistics.",
        },
        {
          label: "Your goals",
          detail: "Connect the question to what you want from the program.",
        },
      ],
    },
    questions: [
      "How are advanced standing students integrated with the rest of the DDS class?",
      "How soon do students start treating patients in the clinic?",
      "What support do students get for licensure exams?",
      "What do your recent graduates usually go on to do?",
    ],
  },
];

export const BENCH_GUIDE: Guide = {
  id: "bench-test",
  title: "Bench test",
  summary:
    "A hands-on exam where you prepare and restore teeth on a manikin. It shows the school your clinical skill, so practise until your work is precise and your routine is automatic.",
  blocks: [
    {
      title: "What to expect",
      items: [
        "You work on plastic teeth (a typodont) fixed in a manikin head, positioned like a patient in the chair.",
        "Each school sets its own tasks. The most common are a Class II amalgam preparation, a Class III composite preparation, a posterior crown preparation, Class II amalgam and composite restorations, and rubber dam isolation.",
        "Expect about 2 to 3 hours for the tasks. Some schools give you time to get used to the equipment first, and some hold a practice day before the graded one.",
        "The school usually supplies the typodonts, instruments and burs, and may not let you bring your own. Your own loupes are often allowed. Phones and smartwatches are not.",
        "Results are often confidential, and you may get no feedback.",
      ],
    },
    {
      title: "What examiners look for",
      intro:
        "Use these as your practice targets. They come from a published grading guide and match the standard US schools expect.",
      items: [
        "Class II amalgam preparation: pulpal depth 2.0–2.5 mm, isthmus 1.5–2 mm wide, proximal margins clearing the adjacent tooth by about 0.5 mm, gingival floor 1.0–1.5 mm wide, rounded internal line angles, smooth margins with no unsupported enamel.",
        "Crown preparation: total taper 6–10°, axial reduction 0.8–1.2 mm, occlusal clearance about 1.5 mm, a smooth continuous margin about 0.8 mm wide and 0.5 mm above the gum, no undercuts.",
        "Restorations: margins you can't detect, a proximal contact that floss passes through with resistance, a correctly shaped marginal ridge, and proper occlusion.",
        "No damage to the adjacent teeth or soft tissue.",
        "Professionalism: correct operator position, finger rests and mirror use, a tidy workspace, and stopping when time is called.",
        "Avoid an automatic fail: working on the wrong tooth, not wearing a mask, gloves or eye protection, or leaving burs or materials in the mouth.",
      ],
    },
    {
      title: "How to prepare, step by step",
      items: [
        "Practise each procedure on a typodont against a timer, until you finish with time left to check your work.",
        "Work with indirect vision (the mirror) and finger rests on the upper teeth, as you will in the manikin.",
        "If you use loupes, practise with the ones you'll bring.",
        "Protect the adjacent tooth on every proximal box: a matrix band or wedge helps.",
        "Follow your infection control routine every time, as if the manikin were a real patient.",
        "Do a full timed mock under exam conditions, then tick Bench test mock in Apply & Track.",
      ],
    },
    {
      title: "Before the day",
      items: [
        "If your invitation doesn't say, ask the school which tasks to expect, which typodont it uses and what you may bring.",
        "Check whether the school offers a practice session, and book it if it does.",
      ],
    },
  ],
  tip: "Precision beats speed: a careful, smooth preparation on the right tooth scores higher than a fast one that damages the neighbouring tooth.",
  sources: [
    {
      label: "Western University: Bench Test Evaluation Criteria (2026)",
      href: "https://www.schulich.uwo.ca/dentistry/continuing-dental-education/2025-2026-course-flyers/Bench%20Test%20Evaluation%20Criteria%202026.pdf",
    },
    {
      label: "Western University: Bench Test Practical Guide (2026)",
      href: "https://www.schulich.uwo.ca/dentistry/continuing-dental-education/2025-2026-course-flyers/Bench%20Test%20Practical%20Guide%20for%20Participants%202026.pdf",
    },
    {
      label:
        "University of Pittsburgh: International Advanced Standing Program FAQ",
      href: "https://www.dental.pitt.edu/education/international-advanced-standing-program/learn-more-about-iasp",
    },
  ],
};

export const KIRA_GUIDE: Guide = {
  id: "kira",
  title: "Kira",
  summary:
    "An online assessment where you record video answers or type written ones, with no live interviewer. Practise with a timer until a countdown feels normal.",
  blocks: [
    {
      title: "What to expect",
      items: [
        "You start with a check-in of your camera, microphone and internet. It also tells you how many questions there are and how long the assessment takes.",
        "Video questions: the question appears once, a countdown gives you time to prepare, then you record your answer. It submits automatically when the time is up.",
        "Written questions: no preparation time, usually a longer time to answer, and you type your answer.",
        "You get one attempt per question and can't replay your answers. If your school includes practice questions, you can repeat those as often as you like.",
        "The questions are the same types as in an interview: mostly behavioural (“Tell us about a time when…”), situational (“What would you do if…”) and motivation (“Why dentistry in the US?”).",
      ],
    },
    {
      title: "How to prepare, step by step",
      items: [
        "Learn the methods on the Interview questions page: STAR for behavioural questions, the reasoning steps for situational ones.",
        "Practise on the Practice page with thinking time switched on: 30 seconds to think, then 2 minutes to answer.",
        "Record yourself on camera while you practise, so speaking to a screen feels natural.",
        "Write your own answers: written responses are checked for plagiarism and AI-generated text.",
      ],
    },
    {
      title: "On the day",
      items: [
        "Allow 15 to 30 minutes for the check-in before you start.",
        "Use a quiet, well-lit room and a stable internet connection, with the camera at eye level.",
        "Update your browser, turn off extensions such as Grammarly and ad blockers, silence notifications and charge your device.",
        "If something goes wrong, contact the school: only the school can allow a retake or extend a deadline.",
      ],
    },
  ],
  tip: "Reviewers want your real perspective, not a memorised script. A calm, specific answer is better than a perfect-sounding one.",
  sources: [
    {
      label: "Kira Talent: Types of questions",
      href: "https://support.kiratalent.com/article/137-type-of-questions-in-kira-async",
    },
    {
      label: "Kira Talent: Can I practise?",
      href: "https://support.kiratalent.com/article/199-can-i-practice-before-my-kira-assessment-or-live-interview",
    },
    {
      label: "Kira Talent: Nine tips to prepare",
      href: "https://support.kiratalent.com/article/95-nine-tips-to-prepare-for-kira",
    },
  ],
};

export const CASPER_GUIDE: Guide = {
  id: "casper",
  title: "Casper",
  summary:
    "An online test of how you handle real-life situations. You respond to short scenarios in typed and video answers, so practise explaining your reasoning clearly.",
  blocks: [
    {
      title: "What to expect",
      items: [
        "Casper is run by Acuity Insights. You book a test date on its website.",
        "It looks at empathy, ethics, communication and how you reason through a dilemma.",
        "There is no single right answer: it asks what you would do and why.",
      ],
    },
    {
      title: "How to prepare, step by step",
      items: [
        "Check your school's deadline, then book a test date that leaves time to spare.",
        "Read the official format and try the practice materials on acuityinsights.app.",
        "Practise scenarios against a timer. In each answer, say who is affected, what you'd do first and why.",
        "Use the reasoning steps for situational questions on the Interview questions page.",
      ],
    },
    {
      title: "On the day",
      items: [
        "Use a quiet room, a stable internet connection and a working camera and microphone.",
        "Silence notifications and keep your device charged.",
      ],
    },
  ],
  sources: [
    {
      label: "Acuity Insights: Casper",
      href: "https://acuityinsights.com/casper/",
    },
    {
      label: "Take Casper (applicant site)",
      href: "https://acuityinsights.app/",
    },
  ],
};

export const WRITTEN_GUIDE: Guide = {
  id: "written-test",
  title: "Written tests",
  summary:
    "Besides the board exam, some schools ask for or recommend a written admission test. Find out whether your schools do, then use this page to prepare.",
  blocks: [
    {
      title: "First, check whether you need one",
      items: [
        "Open each school on your list and look under Interview and assessments. It shows any written test the school mentions, and whether it's required, recommended or optional.",
        "If a school recommends the ADAT, a good score can strengthen your application there.",
        "If it's optional or not required, put your time into the interview and bench test instead.",
        "If a school requires the DAT, plan for it early: it's a separate exam with its own preparation.",
      ],
    },
    {
      title: "The ADAT at a glance",
      intro:
        "The Advanced Dental Admission Test is the ADA's written test for applicants to advanced dental programs.",
      items: [
        "200 multiple-choice questions in three sections: Biomedical Sciences (80), Clinical Sciences (80, including case-based questions) and Data, Research Interpretation and Evidence-Based Dentistry (40).",
        "It takes about 4.5 hours, on a computer at a test centre.",
        "Scores run from 200 to 800. There is no pass mark: each school decides what score it wants.",
        "Some questions are unscored trial questions that look the same as the rest, so answer every question.",
        "The fee is set each year (about $465 in 2026). Check the current ADAT Candidate Guide before booking.",
      ],
    },
    {
      title: "How to prepare for the ADAT, step by step",
      items: [
        "Check each school's deadline, and book a date that gets your scores there in time.",
        "Read the official ADAT Candidate Guide for the content outline and testing rules.",
        "Revise biomedical and clinical sciences from your board exam notes.",
        "For the third section, practise reading research abstracts and basic statistics.",
      ],
    },
    {
      title: "The DAT at a glance",
      items: [
        "The Dental Admission Test is the entry test US dental students take: natural sciences, perceptual ability, reading comprehension and quantitative reasoning.",
        "Once you've passed it, tick it in your profile.",
      ],
    },
    {
      title: "Written exams on interview day",
      items: [
        "Some schools give a written or “assessment” exam on interview day without explaining it in advance.",
        "If your invitation doesn't say, email the school and ask: Is it written or hands-on? What does it cover? How long is it?",
        "Revise your board exam topics: they're the best guide to what a written dental exam will ask.",
      ],
    },
  ],
  tip: "Take the ADAT only if a school you're applying to recommends it. A strong score helps there; elsewhere your time is better spent on the interview and bench test.",
  sources: [
    {
      label: "ADA: Advanced Dental Admission Test (ADAT)",
      href: "https://www.ada.org/education/testing/exams/advanced-dental-admission-test-adat",
    },
    {
      label: "ADA: 2026 ADAT Candidate Guide",
      href: "https://www.ada.org/-/media/project/ada-organization/ada/ada-org/files/education/adat_candidate_guide.pdf",
    },
  ],
};

export const GUIDES: Guide[] = [
  INTERVIEW_GUIDE,
  BENCH_GUIDE,
  KIRA_GUIDE,
  CASPER_GUIDE,
  WRITTEN_GUIDE,
];

/**
 * The bench test checklist on the Interview Prep page: the tasks schools most often set, then a
 * full timed mock. The ids must match BENCH_ITEM_IDS in backend/src/interview/types.ts.
 */
export const BENCH_ITEMS = [
  { id: "bench-class2-prep", name: "Class II amalgam preparation" },
  { id: "bench-class3-prep", name: "Class III composite preparation" },
  { id: "bench-crown-prep", name: "Posterior crown preparation" },
  {
    id: "bench-restorations",
    name: "Class II restorations (amalgam and composite)",
  },
  { id: "bench-rubber-dam", name: "Rubber dam isolation" },
  { id: "bench-timed-mock", name: "A full timed mock bench test" },
] as const;

export type BenchItemId = (typeof BENCH_ITEMS)[number]["id"];

/**
 * The required bench test prep course, above the tasks. It counts double in the bench score:
 * done is full, in progress half. Must match BENCH_COURSE_STATUSES in the backend.
 */
export const BENCH_COURSE_STATUSES = [
  { id: "not_done", name: "Not done" },
  { id: "in_progress", name: "In progress" },
  { id: "done", name: "Done" },
] as const;
export type BenchCourseStatus = (typeof BENCH_COURSE_STATUSES)[number]["id"];
/** How many tasks the course weighs as. */
export const BENCH_COURSE_WEIGHT = 2;

/** Two lines on each of the other tests some schools use: what it's like if you take it. */
export const OTHER_TESTS: { id: GuideId; name: string; about: string }[] = [
  {
    id: "kira",
    name: "Kira",
    about:
      "You answer questions online on video (sometimes typed), with no live interviewer. Each question has a short countdown to think and one attempt to answer.",
  },
  {
    id: "casper",
    name: "Casper",
    about:
      "You respond online to short real-life scenarios, typed and on video. There is no right answer: it's about how you reason, communicate and show empathy.",
  },
  {
    id: "written-test",
    name: "Written test",
    about:
      "It's usually the ADAT, a 200-question computer test of biomedical and clinical science and research (scored 200-800). A few schools ask for the DAT instead.",
  },
];
