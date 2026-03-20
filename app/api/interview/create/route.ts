// import { NextResponse } from "next/server";
// import { db } from "@/firebase/admin";
// import { getCurrentUser } from "@/lib/actions/auth.action";

// export async function POST(req: Request) {
//   try {
//     const body = await req.json();
//     const { role, type, level, techstack, questions } = body;

//     if (!role || !type || !level || !techstack || !questions?.length) {
//       return NextResponse.json(
//         { success: false, error: "Missing required interview data." },
//         { status: 400 }
//       );
//     }

//     const user = await getCurrentUser();

//     if (!user?.id) {
//       return NextResponse.json(
//         { success: false, error: "User not authenticated." },
//         { status: 401 }
//       );
//     }

//     const interviewRef = db.collection("interviews").doc();

//     await interviewRef.set({
//       userId: user.id,
//       role,
//       type,
//       level,
//       techstack,
//       questions,
//       finalized: false,
//       createdAt: new Date(),
//       updatedAt: new Date(),
//       source: "resume",
//     });

//     return NextResponse.json({
//       success: true,
//       interviewId: interviewRef.id,
//     });
//   } catch (error) {
//     console.error("Interview creation error:", error);

//     return NextResponse.json(
//       { success: false, error: "Failed to create interview." },
//       { status: 500 }
//     );
//   }
// } 


import { NextResponse } from "next/server";
import { db } from "@/firebase/admin";
import { getCurrentUser } from "@/lib/actions/auth.action";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { role, type, level, techstack, questions, resumeText } = body;

    if (!role || !type || !level || !techstack || !questions?.length) {
      return NextResponse.json(
        { success: false, error: "Missing required interview data." },
        { status: 400 }
      );
    }

    const user = await getCurrentUser();

    if (!user?.id) {
      return NextResponse.json(
        { success: false, error: "User not authenticated." },
        { status: 401 }
      );
    }

    const interviewRef = db.collection("interviews").doc();

    await interviewRef.set({
      userId: user.id,
      role,
      type,
      level,
      techstack,
      questions,
      resumeText: resumeText || "",
      finalized: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      source: resumeText ? "resume" : "general",
    });

    return NextResponse.json({
      success: true,
      interviewId: interviewRef.id,
    });
  } catch (error) {
    console.error("Interview creation error:", error);

    return NextResponse.json(
      { success: false, error: "Failed to create interview." },
      { status: 500 }
    );
  }
}