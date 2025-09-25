import { GoogleGenAI, Type } from "@google/genai";
import type {
  AnalysisResult,
  EmployerAnalysisResult,
  InterviewQuestion,
} from "../types";

// FIX: Initialize the GoogleGenAI client with the API key from environment variables.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// FIX: Define a strict JSON schema for the CV analysis response.
const analysisSchema = {
  type: Type.OBJECT,
  properties: {
    fitScore: {
      type: Type.NUMBER,
      description:
        "A score from 0 to 100 representing how well the CV matches the job description. Be strict in scoring.",
    },
    jdSkills: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        "List of 5-10 key skills and requirements from the job description.",
    },
    cvSkills: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        "List of 5-10 relevant skills from the CV that match the job.",
    },
    matchedSkills: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of skills present in both the CV and job description.",
    },
    missingSkills: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        "List of important skills from the job description that are missing from the CV.",
    },
    suggestions: {
      type: Type.ARRAY,
      description:
        "Provide 2-4 specific, actionable suggestions to improve the CV. For each suggestion, identify the exact text from the CV that it applies to ('textToHighlight') and the improvement suggestion ('suggestion').",
      items: {
        type: Type.OBJECT,
        properties: {
          textToHighlight: {
            type: Type.STRING,
            description:
              "The exact phrase from the CV to highlight. This text MUST exist in the provided CV.",
          },
          suggestion: {
            type: Type.STRING,
            description:
              "A concrete suggestion to improve the highlighted text to better match the job description.",
          },
        },
      },
    },
  },
};

// Schema for employer analysis response
const employerAnalysisSchema = {
  type: Type.OBJECT,
  properties: {
    companyOverview: {
      type: Type.STRING,
      description:
        "Markdown formatted company overview including what they do, mission, values, and recent news",
    },
    culturalFit: {
      type: Type.STRING,
      description:
        "Markdown formatted cultural fit analysis and talking points for the candidate",
    },
    interviewQuestions: {
      type: Type.ARRAY,
      description:
        "Array of tailored interview questions with suggested approaches",
      items: {
        type: Type.OBJECT,
        properties: {
          question: {
            type: Type.STRING,
            description: "The interview question",
          },
          answer: {
            type: Type.STRING,
            description: "Brief tip on how to approach answering this question",
          },
        },
      },
    },
    linkedinProfiles: {
      type: Type.ARRAY,
      description:
        "Array of employee LinkedIn profiles with their roles and skills",
      items: {
        type: Type.OBJECT,
        properties: {
          name: {
            type: Type.STRING,
            description: "Employee name",
          },
          title: {
            type: Type.STRING,
            description: "Job title/position",
          },
          skills: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "List of key skills and expertise",
          },
          profileUrl: {
            type: Type.STRING,
            description: "LinkedIn profile URL (if available)",
          },
        },
      },
    },
    answersToSelectedQuestions: {
      type: Type.ARRAY,
      description:
        "Array of Q&A pairs answering the user-selected questions about the employer",
      items: {
        type: Type.OBJECT,
        properties: {
          question: {
            type: Type.STRING,
            description: "Selected question text",
          },
          answer: {
            type: Type.STRING,
            description:
              "Concise, insightful answer tailored to the employer and role",
          },
        },
      },
    },
  },
};

export const analyzeCV = async (
  cv: string,
  jobDescription: string
): Promise<AnalysisResult> => {
  const prompt = `
    Analyze the following CV against the Job Description. Your goal is to provide a comprehensive analysis to help the candidate improve their CV for this specific job application.
    Be critical and detailed in your analysis.

    CV:
    ---
    ${cv}
    ---

    Job Description:
    ---
    ${jobDescription}
    ---

    Please provide the analysis in JSON format according to the defined schema.
  `;

  try {
    // FIX: Use the 'gemini-2.5-flash' model and request a JSON response using a schema.
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
      },
    });

    const jsonText = response.text.trim();
    // It's possible the model returns a markdown code block
    const cleanJsonText = jsonText
      .replace(/^```json\n/, "")
      .replace(/\n```$/, "");
    const result = JSON.parse(cleanJsonText);
    return result as AnalysisResult;
  } catch (error) {
    console.error("Error analyzing CV:", error);
    if (error instanceof SyntaxError) {
      throw new Error(
        "Failed to analyze CV. The AI model returned an invalid JSON response."
      );
    }
    throw new Error(
      "Failed to analyze CV. The AI model may be temporarily unavailable."
    );
  }
};

export const generateCoverLetter = async (
  cv: string,
  jobDescription: string
): Promise<string> => {
  const prompt = `
      Based on the provided CV and Job Description, write a professional, compelling, and concise cover letter.
      The tone should be enthusiastic but professional. The letter should be tailored to the job, highlighting the most relevant skills and experiences from the CV.
      Structure it in 3-4 paragraphs. Start with "Dear Hiring Manager," and end with "Sincerely,\n[Your Name]". Do not include any other placeholders.

      CV:
      ---
      ${cv}
      ---

      Job Description:
      ---
      ${jobDescription}
      ---
    `;
  try {
    // FIX: Use the 'gemini-2.5-flash' model for text generation.
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error generating cover letter:", error);
    throw new Error(
      "Failed to generate cover letter. The AI model may be temporarily unavailable."
    );
  }
};

export const analyzeEmployerWithQuestions = async (
  employerName: string,
  jobDescription: string,
  cv: string,
  selectedQuestions: Array<{ id: string; text: string; category: string }>
): Promise<EmployerAnalysisResult> => {
  console.log("analyzeEmployerWithQuestions called with:", {
    employerName,
    selectedQuestions: selectedQuestions.length,
  });
  const questionsText = selectedQuestions.map((q) => `- ${q.text}`).join("\n");

  const prompt = `
    As a strategic career analyst, provide a comprehensive employer analysis for a job candidate applying to **${employerName}**.
    Use your knowledge to provide insights about this company and create realistic employee profiles.

    Focus on these specific questions the candidate wants addressed (you MUST include a concise answer for each in the answersToSelectedQuestions array):
    ${questionsText}

    **Requirements:**
    1. **Company Overview**: Provide information about ${employerName} - what they do, industry, typical mission/values, market position. If you know specific information about this company, include it. Otherwise, provide realistic analysis based on the company name and industry.

    2. **Cultural Fit**: Based on the company type and job description, analyze likely company culture and provide 2-3 key talking points connecting the candidate's background to typical company values in this industry.

    3. **Interview Questions**: Generate 4-6 tailored interview questions specific to ${employerName} and this role, with brief tips on how to approach each answer.

    4. **Employee Profiles**: Identify 4-6 real employees who currently work at ${employerName} and are relevant to the target role/team (e.g., hiring managers, team leads, peers). For each, include a plausible name, exact title at ${employerName}, and skills aligned with the job description. If you are uncertain, prefer leaving fewer profiles over fabricating unrelated ones.

    5. **Answers to Selected Questions**: For each selected question, provide a concise, evidence-based answer tailored to ${employerName} and the role.

    **Candidate CV:**
    ---
    ${cv}
    ---

    **Job Description:**
    ---
    ${jobDescription}
    ---

    Provide the response in structured JSON format matching the schema. Be specific and realistic in your analysis.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: employerAnalysisSchema,
        // Note: Can't use tools with JSON response format
      },
    });

    const jsonText = response.text.trim();
    const cleanJsonText = jsonText
      .replace(/^```json\n/, "")
      .replace(/\n```$/, "");
    const result = JSON.parse(cleanJsonText);
    console.log("analyzeEmployerWithQuestions completed successfully:", result);
    return result as EmployerAnalysisResult;
  } catch (error) {
    console.error("Error analyzing employer:", error);
    if (error instanceof SyntaxError) {
      throw new Error(
        "Failed to analyze employer. The AI model returned an invalid JSON response."
      );
    }
    throw new Error(
      "Failed to analyze employer. The AI model may be temporarily unavailable."
    );
  }
};

export const analyzeEmployer = async (
  employerName: string,
  jobDescription: string,
  cv: string
): Promise<string> => {
  const prompt = `
      As a strategic career analyst, your task is to provide a concise intelligence report for a job candidate. Use Google Search for up-to-date information.

      The candidate is applying for a role described in the **Job Description** at the company named **${employerName}**. You have the candidate's **CV** for context.

      Your report must be in Markdown format and contain three sections:

      ### 1. Company Overview
      - What does **${employerName}** do?
      - What is their mission or what are their core values?
      - Mention any recent significant news, product launches, or achievements.

      ### 2. Cultural Fit & Talking Points
      - Based on the company's public information and the Job Description, what is their culture likely to be (e.g., fast-paced, collaborative, innovative)?
      - Provide 2-3 key talking points the candidate can use to show they are a good cultural fit, drawing connections between their CV and the company's values.

      ### 3. Potential Interview Questions
      - Generate 3-5 potential interview questions.
      - These questions should be tailored, considering the requirements in the **Job Description**, the candidate's background in their **CV**, and the nature of **${employerName}**.
      - For each question, provide a brief tip on how the candidate could approach the answer.

      **Candidate CV:**
      ---
      ${cv}
      ---

      **Job Description:**
      ---
      ${jobDescription}
      ---
    `;

  try {
    // FIX: Use Google Search grounding for up-to-date company information.
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });
    return response.text;
  } catch (error) {
    console.error("Error analyzing employer:", error);
    throw new Error(
      "Failed to analyze employer. The AI model may be temporarily unavailable."
    );
  }
};

// Generate interview questions (flashcard content) with JSON schema
export const generateInterviewQuestions = async (
  cv: string,
  jobDescription: string,
  questionType: "soft" | "hard" = "hard"
): Promise<InterviewQuestion[]> => {
  const interviewQuestionsSchema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        question: { type: Type.STRING },
        answer: { type: Type.STRING },
      },
    },
  };

  const prompt = `
    Create 6-10 highly relevant interview Q&A pairs tailored to the candidate based on their CV and the provided Job Description.
    Each item must include:
    - question: a concise interview question
    - answer: a brief, high-quality suggested approach for answering it

    Focus type: ${
      questionType === "soft"
        ? "Soft skills (communication, teamwork, ownership, leadership, problem solving, stakeholder management)"
        : "Hard skills (technical depth, tools, frameworks, algorithms, architecture, debugging, performance)"
    }

    CV:
    ---
    ${cv}
    ---

    Job Description:
    ---
    ${jobDescription}
    ---

    Return JSON only using the provided schema.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: interviewQuestionsSchema,
      },
    });
    const jsonText = response.text.trim();
    const cleanJsonText = jsonText
      .replace(/^```json\n/, "")
      .replace(/\n```$/, "");
    const result = JSON.parse(cleanJsonText);
    return result as InterviewQuestion[];
  } catch (error) {
    console.error("Error generating interview questions:", error);
    if (error instanceof SyntaxError) {
      throw new Error(
        "Failed to generate interview questions. The AI returned an invalid JSON response."
      );
    }
    throw new Error(
      "Failed to generate interview questions. The AI model may be temporarily unavailable."
    );
  }
};
