// import ResumeInterviewForm from "@/components/ResumeInterviewForm";

// const ResumeInterviewPage = () => {
//   return (
//     <section className="root-layout">
//       <div className="flex flex-col gap-6 max-w-2xl mx-auto w-full">
//         <h1 className="text-4xl font-semibold text-center">
//           Resume-Based Interview
//         </h1>

//         <p className="text-center text-light-100">
//           Upload your resume in PDF format to generate a personalized interview.
//         </p>

//         <ResumeInterviewForm />
//       </div>
//     </section>
//   );
// };

// export default ResumeInterviewPage;

import ResumeInterviewForm from "@/components/ResumeInterviewForm";

const ResumeInterviewPage = () => {
  return (
    <section className="root-layout">
      <div className="flex flex-col gap-6 max-w-2xl mx-auto w-full">
        <h1 className="text-4xl font-semibold text-center">
          Resume-Based Interview
        </h1>

        <p className="text-center text-light-100">
          Upload your resume in PDF format to generate a personalized interview.
        </p>

        <ResumeInterviewForm />
      </div>
    </section>
  );
};

export default ResumeInterviewPage;