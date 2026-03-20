// // 
// import Image from "next/image";
// import FreshInterviewButton from "@/components/FreshInterviewButton";
// import InterviewCard from "@/components/InterviewCard";
// import InterviewScoreChart from "@/components/InterviewScoreChart";

// import { getCurrentUser } from "@/lib/actions/auth.action";
// import { getInterviewsByUserId } from "@/lib/actions/general.action";

// async function Home() {
//   const user = await getCurrentUser();
//   const userInterviews = await getInterviewsByUserId(user?.id!);

//   const interviews = userInterviews || [];
//   const hasPastInterviews = interviews.length > 0;

//   const totalInterviews = interviews.length;

//   const scoredInterviews = interviews.filter(
//     (interview) => typeof interview.totalScore === "number"
//   );

//   const scores = scoredInterviews
//     .map((interview) => interview.totalScore)
//     .filter((score): score is number => typeof score === "number");

//   const avgScore =
//     scores.length > 0
//       ? (scores.reduce((sum, score) => sum + score, 0) / scores.length).toFixed(1)
//       : "0.0";

//   const bestScore =
//     scores.length > 0 ? Math.max(...scores).toFixed(1) : "0.0";

//  const completedCount = interviews.filter(
//   (interview) => interview.finalized === true
// ).length;

//  const chartData = scoredInterviews.map((interview) => {
//   const createdAt = interview.createdAt as
//     | { toDate?: () => Date }
//     | string
//     | number
//     | Date
//     | undefined;

//   let dateObj: Date;

//   if (
//     createdAt &&
//     typeof createdAt === "object" &&
//     "toDate" in createdAt &&
//     typeof createdAt.toDate === "function"
//   ) {
//     dateObj = createdAt.toDate();
//   } else if (
//     typeof createdAt === "string" ||
//     typeof createdAt === "number" ||
//     createdAt instanceof Date
//   ) {
//     dateObj = new Date(createdAt);
//   } else {
//     dateObj = new Date();
//   }

//   return {
//     date: dateObj.toLocaleDateString("en-IN", {
//       day: "numeric",
//       month: "short",
//     }),
//     score: interview.totalScore as number,
//   };
// });
//   return (
//     <>
//       <section className="card-cta">
//         <div className="flex flex-col gap-6 max-w-lg">
//           <h2>Get Interview-Ready with AI-Powered Practice & Feedback</h2>
//           <p className="text-lg">
//             Practice real interview questions & get instant feedback
//           </p>

//           <div className="flex flex-row gap-4 max-sm:flex-col">
//             <FreshInterviewButton userId={user?.id!} />

//             <a
//               href="/interview/resume"
//               className="btn-secondary flex items-center justify-center"
//             >
//               Resume-Based Interview
//             </a>
//           </div>
//         </div>

//         <Image
//           src="/robot.png"
//           alt="robo-dude"
//           width={400}
//           height={400}
//           className="max-sm:hidden"
//         />
//       </section>

//       <section className="mt-8 flex flex-col gap-6">
//         <h2>Analytics Overview</h2>

//         <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
//           <div className="bg-dark-200 rounded-2xl p-5 border border-gray-800">
//             <p className="text-sm text-gray-400">Total Interviews</p>
//             <h3 className="text-3xl font-bold mt-2">{totalInterviews}</h3>
//           </div>

//           <div className="bg-dark-200 rounded-2xl p-5 border border-gray-800">
//             <p className="text-sm text-gray-400">Average Score</p>
//             <h3 className="text-3xl font-bold mt-2">{avgScore} / 5</h3>
//           </div>

//           <div className="bg-dark-200 rounded-2xl p-5 border border-gray-800">
//             <p className="text-sm text-gray-400">Best Score</p>
//             <h3 className="text-3xl font-bold mt-2">{bestScore} / 5</h3>
//           </div>

//          <div className="bg-dark-200 rounded-2xl p-5 border border-gray-800">
//   <p className="text-sm text-gray-400">Completed Interviews</p>
//   <h3 className="text-3xl font-bold mt-2">{completedCount}</h3>
// </div>
//         </div>

//         {chartData.length > 0 && <InterviewScoreChart data={chartData} />}
//       </section>

//       <section className="flex flex-col gap-6 mt-8">
//         <h2>Your Interviews</h2>

//         <div className="interviews-section">
//           {hasPastInterviews ? (
//             interviews.map((interview) => (
//               <InterviewCard
//                 key={interview.id}
//                 userId={user?.id}
//                 interviewId={interview.id}
//                 role={interview.role}
//                 type={interview.type}
//                 techstack={interview.techstack}
//                 createdAt={interview.createdAt}
//               />
//             ))
//           ) : (
//             <p>You haven&apos;t taken any interviews yet</p>
//           )}
//         </div>
//       </section>
//     </>
//   );
// }

// export default Home;

import Image from "next/image";
import FreshInterviewButton from "@/components/FreshInterviewButton";
import InterviewCard from "@/components/InterviewCard";
import InterviewScoreChart from "@/components/InterviewScoreChart";

import { getCurrentUser } from "@/lib/actions/auth.action";
import { getInterviewsByUserId } from "@/lib/actions/general.action";

async function Home() {
  const user = await getCurrentUser();
  const userInterviews = await getInterviewsByUserId(user?.id!);

  const interviews = userInterviews || [];
  const hasPastInterviews = interviews.length > 0;

  // 📊 TOTAL
  const totalInterviews = interviews.length;

  // 📊 SCORED INTERVIEWS
  const scoredInterviews = interviews.filter(
    (interview) => typeof interview.totalScore === "number"
  );

  const scores = scoredInterviews
    .map((interview) => interview.totalScore)
    .filter((score): score is number => typeof score === "number");

  // 📊 AVG SCORE
  const avgScore =
    scores.length > 0
      ? (scores.reduce((sum, score) => sum + score, 0) / scores.length).toFixed(1)
      : "0.0";

  // 📊 BEST SCORE
  const bestScore =
    scores.length > 0 ? Math.max(...scores).toFixed(1) : "0.0";

  // 📊 COMPLETED INTERVIEWS
  const completedCount = interviews.filter(
    (interview) => interview.finalized === true
  ).length;

  // 📊 COMPLETION %
  const completionRate =
    totalInterviews > 0
      ? Math.round((completedCount / totalInterviews) * 100)
      : 0;

  // 📊 CHART DATA
  const chartData = scoredInterviews.map((interview) => {
    const createdAt = interview.createdAt as
      | { toDate?: () => Date }
      | string
      | number
      | Date
      | undefined;

    let dateObj: Date;

    if (
      createdAt &&
      typeof createdAt === "object" &&
      "toDate" in createdAt &&
      typeof createdAt.toDate === "function"
    ) {
      dateObj = createdAt.toDate();
    } else if (
      typeof createdAt === "string" ||
      typeof createdAt === "number" ||
      createdAt instanceof Date
    ) {
      dateObj = new Date(createdAt);
    } else {
      dateObj = new Date();
    }

    return {
      date: dateObj.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
      }),
      score: interview.totalScore as number,
    };
  });

  return (
    <>
      {/* HERO SECTION */}
      <section className="card-cta">
        <div className="flex flex-col gap-6 max-w-lg">
          <h2>Get Interview-Ready with AI-Powered Practice & Feedback</h2>
          <p className="text-lg">
            Practice real interview questions & get instant feedback
          </p>

          <div className="flex flex-row gap-4 max-sm:flex-col">
            <FreshInterviewButton userId={user?.id!} />

            <a
              href="/interview/resume"
              className="btn-secondary flex items-center justify-center"
            >
              Resume-Based Interview
            </a>
          </div>
        </div>

        <Image
          src="/robot.png"
          alt="robo-dude"
          width={400}
          height={400}
          className="max-sm:hidden"
        />
      </section>

      {/* ANALYTICS */}
      <section className="mt-8 flex flex-col gap-6">
        <h2>Analytics Overview</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="bg-dark-200 rounded-2xl p-5 border border-gray-800">
            <p className="text-sm text-gray-400">Total Interviews</p>
            <h3 className="text-3xl font-bold mt-2">{totalInterviews}</h3>
          </div>

          <div className="bg-dark-200 rounded-2xl p-5 border border-gray-800">
            <p className="text-sm text-gray-400">Average Score</p>
            <h3 className="text-3xl font-bold mt-2">{avgScore} / 5</h3>
          </div>

          <div className="bg-dark-200 rounded-2xl p-5 border border-gray-800">
            <p className="text-sm text-gray-400">Best Score</p>
            <h3 className="text-3xl font-bold mt-2">{bestScore} / 5</h3>
          </div>

         <div className="bg-dark-200 rounded-2xl p-5 border border-gray-800">
  <p className="text-sm text-gray-400">Completed Interviews</p>

  <div className="flex items-center justify-between mt-3">
    <h3 className="text-3xl font-bold">{completedCount}</h3>

    <div className="flex flex-col items-end">
      <span className="text-lg font-bold text-green-400">
        {completionRate}%
      </span>
      <span className="text-xs text-gray-400">completion</span>
    </div>
  </div>

  <div className="w-full bg-gray-700 rounded-full h-2 mt-3">
    <div
      className="bg-green-500 h-2 rounded-full"
      style={{ width: `${completionRate}%` }}
    />
  </div>
</div>
        </div>

        {chartData.length > 0 && (
          <InterviewScoreChart data={chartData} />
        )}
      </section>

      {/* INTERVIEW LIST */}
      <section className="flex flex-col gap-6 mt-8">
        <h2>Your Interviews</h2>

        <div className="interviews-section">
          {hasPastInterviews ? (
            interviews.map((interview) => (
              // <InterviewCard
              //   key={interview.id}
              //   userId={user?.id}
              //   interviewId={interview.id}
              //   role={interview.role}
              //   type={interview.type}
              //   techstack={interview.techstack}
              //   createdAt={interview.createdAt}
              // />
              <InterviewCard
  key={interview.id}
  userId={user?.id}
  interviewId={interview.id}
  role={interview.role}
  type={interview.type}
  techstack={interview.techstack}
  createdAt={interview.createdAt}
  totalScore={interview.totalScore}
 // finalAssessment={interview.finalAssessment}
  hasFeedback={!!interview.feedbackId}
/>
            ))
          ) : (
            <p>You haven&apos;t taken any interviews yet</p>
          )}
        </div>
      </section>
    </>
  );
}

export default Home;