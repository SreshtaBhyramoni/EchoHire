
"use server";

import { revalidatePath } from "next/cache";
import { generateObject } from "ai";
import { google } from "@ai-sdk/google";

import { db } from "@/firebase/admin";
import { feedbackSchema } from "@/constants";

export async function createFeedback(params: CreateFeedbackParams) {
  const { interviewId, userId, transcript, feedbackId } = params;

  try {
    if (!interviewId || !userId || !transcript || transcript.length === 0) {
      return {
        success: false,
        error: "Missing interviewId, userId, or transcript",
      };
    }

    const formattedTranscript = transcript
      .map(
        (sentence: { role: string; content: string }) =>
          `- ${sentence.role}: ${sentence.content}\n`
      )
      .join("");

    const { object } = await generateObject({
      // model: google("gemini-2.0-flash-001", {
      //   structuredOutputs: false,
      // }),
     model: google("gemini-2.5-flash", {
  structuredOutputs: false,
}),
      schema: feedbackSchema,
      prompt: `
You are an AI interviewer analyzing a mock interview.

Evaluate the candidate carefully based only on the transcript below.

IMPORTANT SCORING RULES:
- All scores must be between 0 and 5.
- Use only numbers in this range.
- You may use decimals up to one decimal place, like 3.5 or 4.2.
- totalScore must also be between 0 and 5.
- totalScore should be the average of all category scores.
- Do not return scores out of 100.

Transcript:
${formattedTranscript}

Return:
- totalScore
- categoryScores
- strengths
- areasForImprovement
- finalAssessment

Use exactly these category names only:
- Communication Skills
- Technical Knowledge
- Problem Solving
- Cultural Fit
- Confidence and Clarity
`,
      system:
        "You are a professional interviewer analyzing a mock interview and must return output strictly matching the schema.",
    });

    const feedback = {
      interviewId,
      userId,
      // totalScore: object.totalScore ?? 0,
      totalScore: Number((object.totalScore ?? 0).toFixed(1)),
      categoryScores: object.categoryScores ?? [],
      strengths: object.strengths ?? [],
      areasForImprovement: object.areasForImprovement ?? [],
      finalAssessment:
        object.finalAssessment ?? "Feedback could not be generated properly.",
      createdAt: new Date(),
    };

    const feedbackRef = feedbackId
      ? db.collection("feedback").doc(feedbackId)
      : db.collection("feedback").doc();

    await feedbackRef.set(feedback, { merge: true });

    await db.collection("interviews").doc(interviewId).set(
      {
        feedbackId: feedbackRef.id,
        totalScore: Number((object.totalScore ?? 0).toFixed(1)),
        finalized: true,
        updatedAt: new Date(),
      },
      { merge: true }
    );

    revalidatePath("/");
    revalidatePath(`/interview/${interviewId}`);
    revalidatePath(`/interview/${interviewId}/feedback`);

    return {
      success: true,
      feedbackId: feedbackRef.id,
      score: Number((object.totalScore ?? 0).toFixed(1)),
    };
  } catch (error: any) {
    console.error("Error saving feedback:", error);

const fallbackFeedback = {
  interviewId,
  userId,
  totalScore: 2.5,
  categoryScores: [
    {
      name: "Communication Skills",
      score: 2.5,
      comment: "Feedback could not be generated from AI due to quota limits.",
    },
    {
      name: "Technical Knowledge",
      score: 2.5,
      comment: "Feedback could not be generated from AI due to quota limits.",
    },
    {
      name: "Problem Solving",
      score: 2.5,
      comment: "Feedback could not be generated from AI due to quota limits.",
    },
    {
      name: "Cultural Fit",
      score: 2.5,
      comment: "Feedback could not be generated from AI due to quota limits.",
    },
    {
      name: "Confidence and Clarity",
      score: 2.5,
      comment: "Feedback could not be generated from AI due to quota limits.",
    },
  ],
  strengths: ["Interview completed successfully."],
  areasForImprovement: [
    "AI feedback could not be generated because the API quota was exceeded.",
  ],
  finalAssessment:
    "Interview completed, but AI feedback is temporarily unavailable due to API quota limits.",
  createdAt: new Date(),
};

    const feedbackRef = feedbackId
      ? db.collection("feedback").doc(feedbackId)
      : db.collection("feedback").doc();

    await feedbackRef.set(fallbackFeedback, { merge: true });

   await db.collection("interviews").doc(interviewId).set(
  {
    feedbackId: feedbackRef.id,
    totalScore: 2.5,
    finalized: true,
    feedbackError: error?.message || "Quota exceeded",
    updatedAt: new Date(),
  },
  { merge: true }
);

    revalidatePath("/");
    revalidatePath(`/interview/${interviewId}`);
    revalidatePath(`/interview/${interviewId}/feedback`);

   return {
  success: true,
  feedbackId: feedbackRef.id,
  score: 2.5,
};
  }
}

export async function getInterviewById(id: string): Promise<Interview | null> {
  const interview = await db.collection("interviews").doc(id).get();

  if (!interview.exists) return null;

  return {
    id: interview.id,
    ...interview.data(),
  } as Interview;
}

export async function getFeedbackByInterviewId(
  params: GetFeedbackByInterviewIdParams
): Promise<Feedback | null> {
  const { interviewId, userId } = params;

  const querySnapshot = await db
    .collection("feedback")
    .where("interviewId", "==", interviewId)
    .where("userId", "==", userId)
    .limit(1)
    .get();

  if (querySnapshot.empty) return null;

  const feedbackDoc = querySnapshot.docs[0];

  return {
    id: feedbackDoc.id,
    ...feedbackDoc.data(),
  } as Feedback;
}

export async function getLatestInterviews(
  params: GetLatestInterviewsParams
): Promise<Interview[] | null> {
  const { userId, limit = 20 } = params;

  const snapshot = await db
    .collection("interviews")
    .where("userId", "==", userId)
    .orderBy("createdAt", "desc")
    .limit(limit)
    .get();

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as Omit<Interview, "id">),
  })) as Interview[];
}

export async function getInterviewsByUserId(
  userId?: string
): Promise<Interview[] | null> {
  if (!userId) {
    console.log("getInterviewsByUserId: userId is empty");
    return [];
  }

  const snapshot = await db
    .collection("interviews")
    .where("userId", "==", userId)
    .orderBy("createdAt", "desc")
    .get();

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as Omit<Interview, "id">),
  })) as Interview[];
}

export async function createInterviewSession(params: {
  userId: string;
  role: string;
  type: string;
  techstack: string[];
  questions: string[];
}) {
  const { userId, role, type, techstack, questions } = params;

  const interviewRef = db.collection("interviews").doc();

  await interviewRef.set({
    userId,
    role,
    type,
    techstack,
    questions,
    finalized: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  revalidatePath("/");

  return {
    success: true,
    interviewId: interviewRef.id,
  };
}