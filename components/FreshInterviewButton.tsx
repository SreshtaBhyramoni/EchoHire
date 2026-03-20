// "use client";

// import { useState } from "react";
// import { useRouter } from "next/navigation";
// import { createInterviewSession } from "@/lib/actions/general.action";

// const FreshInterviewButton = ({ userId }: { userId: string }) => {
//   const router = useRouter();
//   const [loading, setLoading] = useState(false);

//   const handleStart = async () => {
//     try {
//       setLoading(true);

//       const result = await createInterviewSession({
//   userId,
//   role: "General",
//   type: "Mixed",
//   techstack: [],
//   questions: [
//     "What job are you preparing for?",
//   ],
// });

//       console.log("Fresh interview created:", result);

//       if (result.success && result.interviewId) {
//         router.push(`/interview/${result.interviewId}`);
//       }
//     } catch (error) {
//       console.error("Error creating interview session:", error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <button onClick={handleStart} className="btn-primary max-sm:w-full">
//       {loading ? "Creating..." : "Start an Interview"}
//     </button>
//   );
// };

// export default FreshInterviewButton;

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createInterviewSession } from "@/lib/actions/general.action";

const FreshInterviewButton = ({ userId }: { userId: string }) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleStart = async () => {
    try {
      setLoading(true);

      const result = await createInterviewSession({
        userId,
        role: "General Interview",
        type: "Mixed",
        techstack: [],
        questions: [
          "Hello! What job role are you preparing for today?",
          "Tell me a little about your experience with that role.",
        ],
      });

      if (result.success && result.interviewId) {
        router.push(`/interview/${result.interviewId}`);
      }
    } catch (error) {
      console.error("Error creating interview session:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button onClick={handleStart} className="btn-primary max-sm:w-full">
      {loading ? "Preparing Interview..." : "Start Interview"}
    </button>
  );
};

export default FreshInterviewButton;