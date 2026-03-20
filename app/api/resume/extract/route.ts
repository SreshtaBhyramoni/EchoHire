export const runtime = "nodejs";

import { NextResponse } from "next/server";
import pdfParse from "pdf-parse-debugging-disabled";
import { generateObject } from "ai";
import { google } from "@ai-sdk/google";
import { z } from "zod";

const resumeQuestionsSchema = z.object({
  questions: z.array(z.string()).length(5),
});

export async function POST(req: Request) {
  try {
    const formData = await req.formData();

    const file = formData.get("resume") as File | null;
    const role = formData.get("role")?.toString().trim() || "";
    const level = formData.get("level")?.toString().trim() || "";
    const type = formData.get("type")?.toString().trim() || "";
    const techstack = formData.get("techstack")?.toString().trim() || "";

    if (!file) {
      return NextResponse.json(
        { success: false, error: "Resume file is required." },
        { status: 400 }
      );
    }

    if (!role || !level || !type || !techstack) {
      return NextResponse.json(
        {
          success: false,
          error: "Role, level, type, and tech stack are required.",
        },
        { status: 400 }
      );
    }

    if (file.type !== "application/pdf") {
      return NextResponse.json(
        { success: false, error: "Only PDF files are allowed." },
        { status: 400 }
      );
    }

    const maxSize = 2 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json(
        { success: false, error: "File size must be less than 2MB." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const parsed = await pdfParse(buffer);
    const resumeText = parsed.text?.trim();

    if (!resumeText) {
      return NextResponse.json(
        { success: false, error: "Could not extract text from the PDF." },
        { status: 400 }
      );
    }

    const { object } = await generateObject({
      model: google("gemini-2.5-flash"),
      schema: resumeQuestionsSchema,
      prompt: `
You are an expert mock interviewer.

Generate exactly 5 interview questions based on the candidate's resume and the target interview details.

Target Role: ${role}
Experience Level: ${level}
Interview Type: ${type}
Tech Stack: ${techstack}

Candidate Resume:
${resumeText}

Rules:
- Generate exactly 5 questions.
- Questions must be personalized using the resume.
- Focus on the candidate's projects, skills, tools, and experience.
- Match the role, level, interview type, and tech stack.
- Include a balanced mix of technical and behavioral questions when appropriate.
- Questions must be concise, natural, and voice-friendly.
- Do not use special characters like "/" or "*" in the questions.
- Return only the structured output.
`,
    });

    console.log("Generated questions object:", object);

    return NextResponse.json({
      success: true,
      resumeText,
      questions: object.questions,
    });
  } catch (error) {
    console.error("Resume extraction error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to extract resume text and generate questions.",
      },
      { status: 500 }
    );
  }
}