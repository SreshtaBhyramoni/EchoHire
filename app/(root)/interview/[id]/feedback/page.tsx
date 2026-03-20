import dayjs from "dayjs";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";

import {
  getFeedbackByInterviewId,
  getInterviewById,
} from "@/lib/actions/general.action";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/actions/auth.action";

const Feedback = async ({ params }: RouteParams) => {
  const { id } = await params;
  const user = await getCurrentUser();

  const interview = await getInterviewById(id);
  if (!interview) redirect("/");

  const feedback = await getFeedbackByInterviewId({
    interviewId: id,
    userId: user?.id!,
  });
  if (!feedback) {
  return (
    <section className="section-feedback">
      <h1 className="text-4xl font-semibold mb-6">
        Feedback on the Interview -{" "}
        <span className="capitalize">{interview.role}</span> Interview
      </h1>

      <p className="text-lg text-red-400">
        Feedback was not generated for this interview.
      </p>

      <div className="buttons mt-8">
        <Button className="btn-secondary flex-1">
          <Link href="/" className="flex w-full justify-center">
            <p className="text-sm font-semibold text-primary-200 text-center">
              Back to dashboard
            </p>
          </Link>
        </Button>

        <Button className="btn-primary flex-1">
          <Link
            href={`/interview/${id}`}
            className="flex w-full justify-center"
          >
            <p className="text-sm font-semibold text-black text-center">
              Retake Interview
            </p>
          </Link>
        </Button>
      </div>
    </section>
  );
}

  return (
    <section className="section-feedback">
      <div className="flex flex-row justify-center">
        <h1 className="text-4xl font-semibold">
          Feedback on the Interview -{" "}
          <span className="capitalize">{interview.role}</span> Interview
        </h1>
      </div>

      <div className="flex flex-row justify-center ">
        <div className="flex flex-row gap-5">
          {/* Overall Impression */}
          <div className="flex flex-row gap-2 items-center">
            <Image src="/star.svg" width={22} height={22} alt="star" />
            <p>
              Overall Impression:{" "}
              <span className="text-primary-200 font-bold">
                {feedback?.totalScore}
              </span>
              /5
            </p>
          </div>

          {/* Date */}
          <div className="flex flex-row gap-2">
            <Image src="/calendar.svg" width={22} height={22} alt="calendar" />
            <p>
            {/* {feedback?.createdAt
  ? dayjs(new Date(feedback.createdAt)).format("MMM D, YYYY h:mm A")
  : "N/A"} */}
  {feedback?.createdAt
  ? dayjs(
      typeof feedback.createdAt === "string"
        ? new Date(feedback.createdAt)
        : (feedback.createdAt as any).toDate()
    ).format("MMM D, YYYY h:mm A")
  : "N/A"}
            </p>
          </div>
        </div>
      </div>

      <hr />
      <h2 className="mt-6">Interview Conversation</h2>

{/* <div className="flex flex-col gap-3">
  {interview?.conversation?.map((message: any, index: number) => (
    <div
      key={index}
      className={`p-3 rounded-lg ${
        message.role === "assistant"
          ? "bg-gray-100"
          : "bg-primary-100 text-white"
      }`}
    >
      <p className="text-sm font-semibold capitalize">
        {message.role}
      </p>
      <p>{message.content}</p>
    </div>
  ))}
</div> */}
<div className="flex flex-col gap-3">
  {interview?.conversation?.map((message: any, index: number) => (
    <div
      key={index}
      className={`p-4 rounded-lg ${
        message.role === "assistant"
          ? "bg-gray-800 text-white"
          : "bg-primary-600 text-white"
      }`}
    >
      <p className="text-xs font-semibold uppercase opacity-70 mb-1">
        {message.role}
      </p>
      <p className="text-sm leading-relaxed">
        {message.content}
      </p>
    </div>
  ))}
</div>

      <p>{feedback?.finalAssessment}</p>

      {/* Interview Breakdown */}
      <div className="flex flex-col gap-4">
        <h2>Breakdown of the Interview:</h2>
        {feedback?.categoryScores?.map((category, index) => (
          <div key={index}>
            <p className="font-bold">
             {index + 1}. {category.name} ({category.score}/5)
            </p>
            <p>{category.comment}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3">
        <h3>Strengths</h3>
        <ul>
          {feedback?.strengths?.map((strength, index) => (
            <li key={index}>{strength}</li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col gap-3">
        <h3>Areas for Improvement</h3>
        <ul>
          {feedback?.areasForImprovement?.map((area, index) => (
            <li key={index}>{area}</li>
          ))}
        </ul>
      </div>

      <div className="buttons">
        <Button className="btn-secondary flex-1">
          <Link href="/" className="flex w-full justify-center">
            <p className="text-sm font-semibold text-primary-200 text-center">
              Back to dashboard
            </p>
          </Link>
        </Button>

        <Button className="btn-primary flex-1">
          <Link
            href={`/interview/${id}`}
            className="flex w-full justify-center"
          >
            <p className="text-sm font-semibold text-black text-center">
              Retake Interview
            </p>
          </Link>
        </Button>
      </div>
    </section>
  );
};

export default Feedback;
