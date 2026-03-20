import dayjs from "dayjs";
import Link from "next/link";
import Image from "next/image";

import { Button } from "./ui/button";
import DisplayTechIcons from "./DisplayTechIcons";

import { cn } from "@/lib/utils";
import { interviewCovers } from "@/constants";

interface InterviewCardProps {
  interviewId: string;
  userId?: string;
  role?: string;
  type: string;
  techstack: string[];
  createdAt?: any;
  totalScore?: number | null;
  finalAssessment?: string | null;
  hasFeedback?: boolean;
}

const InterviewCard = ({
  interviewId,
  role,
  type,
  techstack,
  createdAt,
  totalScore,
  finalAssessment,
  hasFeedback,
}: InterviewCardProps) => {
  const normalizedType =
    type === "resume"
      ? "Resume"
      : /mix/gi.test(type)
      ? "Mixed"
      : type;

  const badgeColor =
    {
      Behavioral: "bg-light-400",
      Mixed: "bg-light-600",
      Technical: "bg-light-800",
      Resume: "bg-green-600",
    }[normalizedType] || "bg-light-600";

  const formattedDate = createdAt
    ? dayjs(createdAt?.toDate ? createdAt.toDate() : createdAt).format("MMM D, YYYY")
    : "No Date";

  const coverIndex = interviewId
    ? interviewId.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0) %
      interviewCovers.length
    : 0;

  const coverImage = interviewCovers[coverIndex];

  return (
    <div className="card-border w-[360px] max-sm:w-full min-h-96">
      <div className="card-interview">
        <div>
          <div
            className={cn(
              "absolute top-0 right-0 w-fit px-4 py-2 rounded-bl-lg",
              badgeColor
            )}
          >
            <p className="badge-text">{normalizedType}</p>
          </div>

          <Image
            src={coverImage}
            alt="cover-image"
            width={90}
            height={90}
            className="rounded-full object-cover size-[90px]"
          />

          <h3 className="mt-5 capitalize">
            {role?.trim()
              ? role.toLowerCase().includes("interview")
                ? role
                : `${role} Interview`
              : "General Interview"}
          </h3>

          <div className="flex flex-row gap-5 mt-3">
            <div className="flex flex-row gap-2">
              <Image
                src="/calendar.svg"
                width={22}
                height={22}
                alt="calendar"
              />
              <p>{formattedDate}</p>
            </div>

            <div className="flex flex-row gap-2 items-center">
              <Image src="/star.svg" width={22} height={22} alt="star" />
              <p>{totalScore ?? "---"}/5</p>
            </div>
          </div>

          <p className="line-clamp-2 mt-5">
            {finalAssessment ||
              "You haven't taken this interview yet. Take it now to improve your skills."}
          </p>
        </div>

        <div className="flex flex-row justify-between">
          <DisplayTechIcons techStack={techstack} />

          <Button className="btn-primary">
            <Link
              href={
                hasFeedback
                  ? `/interview/${interviewId}/feedback`
                  : `/interview/${interviewId}`
              }
            >
              {hasFeedback ? "Check Feedback" : "View Interview"}
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default InterviewCard;