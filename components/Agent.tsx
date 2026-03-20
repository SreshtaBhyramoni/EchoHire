// "use client";

// import { serverTimestamp, doc, setDoc } from "firebase/firestore";
// import { db } from "@/firebase/client";

// import Image from "next/image";
// import { useState, useEffect, useRef } from "react";
// import { useRouter } from "next/navigation";

// import { cn } from "@/lib/utils";
// import { vapi } from "@/lib/vapi.sdk";
// import { interviewer } from "@/constants";
// import { createFeedback } from "@/lib/actions/general.action";



// enum CallStatus {
//   INACTIVE = "INACTIVE",
//   CONNECTING = "CONNECTING",
//   ACTIVE = "ACTIVE",
//   FINISHED = "FINISHED",
// }

// interface SavedMessage {
//   role: "user" | "system" | "assistant";
//   content: string;
// }

// interface AgentProps {
//   userName: string;
//   userId: string;
//   profileImage?: string;
//   interviewId?: string;
//   feedbackId?: string;
//   type: "generate" | "interview";
//   questions?: string[];
//   role?: string;
// }

// interface Message {
//   type: string;
//   transcriptType?: string;
//   role: "user" | "assistant" | "system";
//   transcript?: string;
// }

// const Agent = ({
//   userName,
//   userId,
//   interviewId,
//   feedbackId,
//   type,
//   questions,
//   role,
// }: AgentProps) => {
//   const router = useRouter();
//   const [callStatus, setCallStatus] = useState<CallStatus>(
//     CallStatus.INACTIVE
//   );
//   const [messages, setMessages] = useState<SavedMessage[]>([]);
//   const [isSpeaking, setIsSpeaking] = useState(false);
//   const [lastMessage, setLastMessage] = useState<string>("");
//   const hasProcessedInterview = useRef(false);

// useEffect(() => {
//   const onCallStart = () => {
//     console.log("VAPI call started");
//     setCallStatus(CallStatus.ACTIVE);
//   };

//   const onCallEnd = () => {
//     console.log("VAPI call ended");
//     setCallStatus(CallStatus.FINISHED);
//   };

//   const onMessage = (message: Message & { [key: string]: any }) => {
//     console.log("VAPI raw message:", {
//       type: message.type,
//       transcriptType: message.transcriptType,
//       role: message.role,
//       transcript: message.transcript,
//     });

//     if (
//       message.type === "transcript" &&
//       message.transcriptType === "final" &&
//       message.transcript
//     ) {
//       const newMessage: SavedMessage = {
//         role: message.role,
//         content: message.transcript,
//       };

//       console.log("Saving FINAL transcript to state:", newMessage);

//       setMessages((prev) => {
//         const updated = [...prev, newMessage];
//         console.log("Updated messages length:", updated.length);
//         return updated;
//       });
//     }
//   };

//   console.log("Agent props:", { type, interviewId, role });

//   const onSpeechStart = () => setIsSpeaking(true);
//   const onSpeechEnd = () => setIsSpeaking(false);
//   const onError = (error: Error) => console.error("VAPI Error:", error);

//   vapi.on("call-start", onCallStart);
//   vapi.on("call-end", onCallEnd);
//   vapi.on("message", onMessage);
//   vapi.on("speech-start", onSpeechStart);
//   vapi.on("speech-end", onSpeechEnd);
//   vapi.on("error", onError);

//   return () => {
//     vapi.off("call-start", onCallStart);
//     vapi.off("call-end", onCallEnd);
//     vapi.off("message", onMessage);
//     vapi.off("speech-start", onSpeechStart);
//     vapi.off("speech-end", onSpeechEnd);
//     vapi.off("error", onError);
//   };
// }, []);

//   useEffect(() => {
//     if (messages.length > 0) {
//       setLastMessage(messages[messages.length - 1].content);
//     }
//   }, [messages]);

// useEffect(() => {
//   console.log("Finish effect check:", {
//     callStatus,
//     type,
//     interviewId,
//     messagesLength: messages.length,
//     hasProcessed: hasProcessedInterview.current,
//   });

//   if (callStatus !== CallStatus.FINISHED) return;

//   if (type === "generate") {
//     console.log("Generate mode finished -> dashboard");
//     router.push("/");
//     return;
//   }

//   if (!interviewId) {
//     console.log("No interviewId");
//     return;
//   }

//   if (hasProcessedInterview.current) {
//     console.log("Already processed");
//     return;
//   }

//   const timeout = setTimeout(async () => {
//     console.log("Timeout fired. Messages length:", messages.length);

//     if (!messages.length) {
//       console.log("No transcript available, cannot generate feedback");
//       return;
//     }

//     hasProcessedInterview.current = true;

//     try {
//       const interviewRef = doc(db, "interviews", interviewId);

//       console.log("Saving interview doc...");
//       await setDoc(
//         interviewRef,
//         {
//           userId,
//           role: role || "Mock Interview",
//           questions: questions || [],
//           conversation: messages,
//           finalized: false,
//           createdAt: serverTimestamp(),
//           updatedAt: serverTimestamp(),
//         },
//         { merge: true }
//       );

//       console.log("Calling createFeedback...");
//       const result = await createFeedback({
//   interviewId,
//   userId,
//   transcript: messages,
//   feedbackId,
// });

// console.log("createFeedback result:", result);

// const { success, feedbackId: id, score } = result as {
//   success: boolean;
//   feedbackId?: string;
//   score?: number;
//   error?: string;
// };

//       // if (!success || !id) {
//       //   console.log("Feedback generation failed",result);
//       //   hasProcessedInterview.current = false;
//       //   return;
//       // }
//       if (!success || !id) {
//   console.error("Feedback generation failed:", result);

//   await setDoc(
//     interviewRef,
//     {
//       finalized: true,
//       totalScore: null,
//       feedbackError: result?.error || "Feedback generation failed",
//       completedAt: serverTimestamp(),
//     },
//     { merge: true }
//   );

//   router.push(`/interview/${interviewId}/feedback`);
//   return;
// }

//       console.log("Saving final interview result...");
//       await setDoc(
//         interviewRef,
//         {
//           feedbackId: id,
//           totalScore: score ?? 0,
//           finalized: true,
//           completedAt: serverTimestamp(),
//         },
//         { merge: true }
//       );

//       console.log("Redirecting to feedback page...");
//       router.push(`/interview/${interviewId}/feedback`);
//     } catch (error) {
//       console.error("Error finishing interview:", error);
//       hasProcessedInterview.current = false;
//     }
//   }, 2000);

//   return () => clearTimeout(timeout);
// }, [
//   callStatus,
//   interviewId,
//   type,
//   messages,
//   userId,
//   role,
//   questions,
//   feedbackId,
//   router,
// ]);

//   const handleCall = async () => {
//     setCallStatus(CallStatus.CONNECTING);

//     try {
//       if (type === "generate") {
//         await vapi.start(process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID!, {
//           variableValues: {
//             username: userName || "Candidate",
//           },
//         });
//       } else {
//         const formattedQuestions =
//           questions && questions.length > 0
//             ? questions.map((q) => `- ${q}`).join("\n")
//             : "";

//         await vapi.start(interviewer, {
//           variableValues: {
//             questions: formattedQuestions,
//           },
//         });
//       }
//     } catch (error) {
//       console.error("Error starting call:", error);
//       setCallStatus(CallStatus.INACTIVE);
//     }
//   };

//   const handleDisconnect = () => {
//     vapi.stop();
//   };

//   return (
//     <>
//       <div className="call-view">
//         <div className="card-interviewer">
//           <div className="avatar">
//             <Image
//               src="/ai-avatar.png"
//               alt="AI Interviewer"
//               width={65}
//               height={54}
//               className="object-cover"
//             />
//             {isSpeaking && <span className="animate-speak" />}
//           </div>
//           <h3>AI Interviewer</h3>
//         </div>

//         <div className="card-border">
//           <div className="card-content">
//             <Image
//               src="/user-avatar.png"
//               alt="User"
//               width={120}
//               height={120}
//               className="rounded-full object-cover"
//             />
//             <h3>{userName}</h3>
//           </div>
//         </div>
//       </div>

//       {messages.length > 0 && (
//         <div className="transcript-border">
//           <div className="transcript">
//             <p
//               key={lastMessage}
//               className={cn(
//                 "transition-opacity duration-500 opacity-0",
//                 "animate-fadeIn opacity-100"
//               )}
//             >
//               {lastMessage}
//             </p>
//           </div>
//         </div>
//       )}

//       <div className="w-full flex justify-center">
//         {callStatus !== CallStatus.ACTIVE ? (
//           <button className="relative btn-call" onClick={handleCall}>
//             <span
//               className={cn(
//                 "absolute animate-ping rounded-full opacity-75",
//                 callStatus !== CallStatus.CONNECTING && "hidden"
//               )}
//             />
//             <span className="relative">
//               {callStatus === CallStatus.INACTIVE ||
//               callStatus === CallStatus.FINISHED
//                 ? "Call"
//                 : ". . ."}
//             </span>
//           </button>
//         ) : (
//           <button className="btn-disconnect" onClick={handleDisconnect}>
//             End
//           </button>
//         )}
//       </div>
//     </>
//   );
// };

// export default Agent;

"use client";

import { serverTimestamp, doc, setDoc } from "firebase/firestore";
import { db } from "@/firebase/client";

import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

import { cn } from "@/lib/utils";
import { vapi } from "@/lib/vapi.sdk";
import { interviewer } from "@/constants";
import { createFeedback } from "@/lib/actions/general.action";

enum CallStatus {
  INACTIVE = "INACTIVE",
  CONNECTING = "CONNECTING",
  ACTIVE = "ACTIVE",
  FINISHED = "FINISHED",
}

interface SavedMessage {
  role: "user" | "system" | "assistant";
  content: string;
}

interface AgentProps {
  userName: string;
  userId: string;
  profileImage?: string;
  interviewId?: string;
  feedbackId?: string;
  type: "generate" | "interview";
  questions?: string[];
  role?: string;
  resumeText?: string;
  techstack?: string[];
  level?: string;
  interviewType?: string;
}

interface Message {
  type: string;
  transcriptType?: string;
  role: "user" | "assistant" | "system";
  transcript?: string;
}

const Agent = ({
  userName,
  userId,
  interviewId,
  feedbackId,
  type,
  questions,
  role,
  resumeText,
  techstack,
  level,
  interviewType,
}: AgentProps) => {
  const router = useRouter();

  const [callStatus, setCallStatus] = useState<CallStatus>(
    CallStatus.INACTIVE
  );
  const [messages, setMessages] = useState<SavedMessage[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [lastMessage, setLastMessage] = useState("");

  const hasProcessedInterview = useRef(false);
  console.log("AGENT TYPE:", type, "INTERVIEW ID:", interviewId);

  useEffect(() => {
    const onCallStart = () => {
      console.log("VAPI call started");
      setCallStatus(CallStatus.ACTIVE);
    };

    const onCallEnd = () => {
      console.log("VAPI call ended");
      setCallStatus(CallStatus.FINISHED);
    };

    const onMessage = (message: Message & { [key: string]: any }) => {
      console.log("VAPI raw message:", {
        type: message.type,
        transcriptType: message.transcriptType,
        role: message.role,
        transcript: message.transcript,
      });

      if (
        message.type === "transcript" &&
        message.transcriptType === "final" &&
        message.transcript
      ) {
        console.log("FINAL TRANSCRIPT:", message.transcript);

        const newMessage: SavedMessage = {
          role: message.role,
          content: message.transcript,
        };

        setMessages((prev) => [...prev, newMessage]);
      }
    };

    const onSpeechStart = () => setIsSpeaking(true);
    const onSpeechEnd = () => setIsSpeaking(false);
    const onError = (error: Error) => console.error("VAPI Error:", error);

    vapi.on("call-start", onCallStart);
    vapi.on("call-end", onCallEnd);
    vapi.on("message", onMessage);
    vapi.on("speech-start", onSpeechStart);
    vapi.on("speech-end", onSpeechEnd);
    vapi.on("error", onError);

    return () => {
      vapi.off("call-start", onCallStart);
      vapi.off("call-end", onCallEnd);
      vapi.off("message", onMessage);
      vapi.off("speech-start", onSpeechStart);
      vapi.off("speech-end", onSpeechEnd);
      vapi.off("error", onError);
    };
  }, []);

  useEffect(() => {
    if (messages.length > 0) {
      setLastMessage(messages[messages.length - 1].content);
    }
  }, [messages]);

  useEffect(() => {
    console.log("Finish effect check:", {
      callStatus,
      type,
      interviewId,
      messagesLength: messages.length,
      hasProcessed: hasProcessedInterview.current,
    });

    if (callStatus !== CallStatus.FINISHED) return;

    if (type === "generate") {
      console.log("Generate mode finished -> dashboard");
      router.push("/");
      return;
    }

    if (!interviewId) {
      console.error("No interviewId found");
      return;
    }

    if (hasProcessedInterview.current) {
      console.log("Interview already processed");
      return;
    }

    const timeout = setTimeout(async () => {
      const interviewRef = doc(db, "interviews", interviewId);

      try {
        hasProcessedInterview.current = true;

        if (!messages.length) {
          console.log("No transcript found, saving interview without feedback");

          await setDoc(
            interviewRef,
            {
              // userId,
              // role: role || "General",
              // questions: questions || [],
              // conversation: [],
              // finalized: true,
              // totalScore: 0,
              // completedAt: serverTimestamp(),
              // updatedAt: serverTimestamp(),
              userId,
    role: role || "General",
    type: interviewType || "mixed",
    level: level || "",
    techstack: techstack || [],
    questions: questions || [],
    resumeText: resumeText || "",
    conversation: messages,
    finalized: false,
    updatedAt: serverTimestamp(),
            },
            { merge: true }
          );

          console.log("Interview saved successfully");
          console.log("About to redirect to:", `/interview/${interviewId}`);
          console.log("Using interviewId:", interviewId);

          router.push(`/interview/${interviewId}`);
          return;
        }

        console.log("Saving interview doc before feedback generation...");

        await setDoc(
          interviewRef,
          {
            userId,
            role: role || "Mock Interview",
            questions: questions || [],
            conversation: messages,
            finalized: false,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );

        console.log("Calling createFeedback...");

        const result = await createFeedback({
          interviewId,
          userId,
          transcript: messages,
          feedbackId,
        });

        console.log("createFeedback result:", result);

        if (!result.success || !result.feedbackId) {
          console.error("Feedback generation failed:", result);

          await setDoc(
            interviewRef,
            {
              finalized: true,
              totalScore: null,
              feedbackError: result.error || "Feedback generation failed",
              completedAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          );

          console.log("Redirecting to interview page after feedback failure...");
          router.push(`/interview/${interviewId}`);
          return;
        }

        console.log("Saving final interview result...");

        await setDoc(
          interviewRef,
          {
            feedbackId: result.feedbackId,
            totalScore: result.score ?? 0,
            finalized: true,
            completedAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );

        console.log("Redirecting to feedback page...");
        router.push(`/interview/${interviewId}/feedback`);
      } catch (error) {
        console.error("Error finishing interview:", error);
        hasProcessedInterview.current = false;
      }
    }, 2500);

    return () => clearTimeout(timeout);
  }, [
    callStatus,
    interviewId,
    type,
    messages,
    userId,
    role,
    questions,
    feedbackId,
    router,
  ]);

//   const handleCall = async () => {
//   setCallStatus(CallStatus.CONNECTING);

//   try {
//     // reset previous state before starting a new call
//     setMessages([]);
//     setLastMessage("");
//     setIsSpeaking(false);
//     hasProcessedInterview.current = false;

//     // stop any stale/old meeting before starting
//     try {
//       vapi.stop();
//     } catch (e) {
//       console.log("No previous meeting to stop");
//     }

//     if (type === "generate") {
//       await vapi.start(process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID!, {
//         variableValues: {
//           username: userName || "Candidate",
//         },
//       });
//     } else {
//       const formattedQuestions =
//         questions && questions.length > 0
//           ? questions.map((q) => `- ${q}`).join("\n")
//           : "";

//       await vapi.start(interviewer, {
//         variableValues: {
//           questions: formattedQuestions,
//         },
//       });
//     }
//   } catch (error) {
//     console.error("Error starting call:", error);
//     setCallStatus(CallStatus.INACTIVE);
//   }
// };
// const handleCall = async () => {
//   setCallStatus(CallStatus.CONNECTING);

//   try {
//     setMessages([]);
//     setLastMessage("");
//     setIsSpeaking(false);
//     hasProcessedInterview.current = false;

//     try {
//       vapi.stop();
//     } catch (e) {
//       console.log("No previous meeting to stop");
//     }

//     const formattedQuestions =
//       questions && questions.length > 0
//         ? questions.map((q) => `- ${q}`).join("\n")
//         : "";

//     await vapi.start(process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID!, {
//       variableValues: {
//         username: userName || "Candidate",
//         questions: formattedQuestions,
//       },
//     });
//   } catch (error) {
//     console.error("Error starting call:", error);
//     setCallStatus(CallStatus.INACTIVE);
//   }
// };
const handleCall = async () => {
  setCallStatus(CallStatus.CONNECTING);

  try {
    setMessages([]);
    setLastMessage("");
    setIsSpeaking(false);
    hasProcessedInterview.current = false;

    try {
      vapi.stop();
    } catch {
      console.log("No previous meeting to stop");
    }

    if (type === "generate") {
      await vapi.start(process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID!, {
        variableValues: {
          username: userName || "Candidate",
          resumeText: resumeText || "",
        },
      });
    } else {
      const formattedQuestions =
        questions && questions.length > 0
          ? questions.map((q) => `- ${q}`).join("\n")
          : "";

      await vapi.start(process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID!, {
        variableValues: {
          username: userName || "Candidate",
          questions: formattedQuestions,

        },
      });
    }
  } catch (error) {
    console.error("Error starting call:", error);
    setCallStatus(CallStatus.INACTIVE);
  }
};
  const handleDisconnect = () => {
    vapi.stop();
  };

  return (
    <>
      <div className="call-view">
        <div className="card-interviewer">
          <div className="avatar">
            <Image
              src="/ai-avatar.png"
              alt="AI Interviewer"
              width={65}
              height={54}
              className="object-cover"
            />
            {isSpeaking && <span className="animate-speak" />}
          </div>
          <h3>AI Interviewer</h3>
        </div>

        <div className="card-border">
          <div className="card-content">
            <Image
              src="/user-avatar.png"
              alt="User"
              width={120}
              height={120}
              className="rounded-full object-cover"
            />
            <h3>{userName}</h3>
          </div>
        </div>
      </div>

      {messages.length > 0 && (
        <div className="transcript-border">
          <div className="transcript">
            <p
              key={lastMessage}
              className={cn(
                "transition-opacity duration-500 opacity-0",
                "animate-fadeIn opacity-100"
              )}
            >
              {lastMessage}
            </p>
          </div>
        </div>
      )}

      <div className="w-full flex justify-center">
        {callStatus !== CallStatus.ACTIVE ? (
          <button className="relative btn-call" onClick={handleCall}>
            <span
              className={cn(
                "absolute animate-ping rounded-full opacity-75",
                callStatus !== CallStatus.CONNECTING && "hidden"
              )}
            />
            <span className="relative">
              {callStatus === CallStatus.INACTIVE ||
              callStatus === CallStatus.FINISHED
                ? "Call"
                : ". . ."}
            </span>
          </button>
        ) : (
          <button className="btn-disconnect" onClick={handleDisconnect}>
            End
          </button>
        )}
      </div>
    </>
  );
};

export default Agent;