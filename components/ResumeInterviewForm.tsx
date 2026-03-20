// "use client";

// import { useState } from "react";

// const ResumeInterviewForm = () => {
//   const [role, setRole] = useState("");
//   const [level, setLevel] = useState("");
//   const [type, setType] = useState("");
//   const [techstack, setTechstack] = useState("");
//   const [resumeFile, setResumeFile] = useState<File | null>(null);
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);

//   const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     if (!file) return;

//     if (file.type !== "application/pdf") {
//       setError("Only PDF files are allowed.");
//       setResumeFile(null);
//       return;
//     }

//     const maxSize = 2 * 1024 * 1024;
//     if (file.size > maxSize) {
//       setError("File size must be less than 2MB.");
//       setResumeFile(null);
//       return;
//     }

//     setError("");
//     setResumeFile(file);
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();

//     if (!role || !level || !type || !techstack || !resumeFile) {
//       setError("Please fill all fields and upload your resume.");
//       return;
//     }

//     try {
//       setLoading(true);
//       setError("");

//       const formData = new FormData();
//       formData.append("resume", resumeFile);
//       formData.append("role", role);
//       formData.append("level", level);
//       formData.append("type", type);
//       formData.append("techstack", techstack);

//       const response = await fetch("/api/resume/extract", {
//         method: "POST",
//         body: formData,
//       });

//       const rawText = await response.text();
//       console.log("Raw API response:", rawText);

//       let data: {
//         success: boolean;
//         resumeText?: string;
//         questions?: string[];
//         error?: string;
//       };

//       try {
//         data = JSON.parse(rawText);
//       } catch {
//         setError("Server returned invalid response. Check terminal for backend error.");
//         return;
//       }

//       if (!response.ok || !data.success || !data.questions?.length) {
//         setError(data.error || "Failed to generate resume-based interview.");
//         return;
//       }

//       console.log("Generated Questions:", data.questions);

//       const createInterviewResponse = await fetch("/api/interview/create", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           role,
//           level,
//           type,
//           techstack: techstack.split(",").map((item) => item.trim()),
//           questions: data.questions,
//         }),
//       });

//       const createInterviewData = await createInterviewResponse.json();

//       if (!createInterviewResponse.ok || !createInterviewData.success) {
//         setError(createInterviewData.error || "Failed to create interview.");
//         return;
//       }

//       window.location.href = `/interview/${createInterviewData.interviewId}`;
//     } catch (err) {
//       console.error("Submit error:", err);
//       setError("Something went wrong while generating resume-based interview.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <form
//       onSubmit={handleSubmit}
//       className="dark-gradient rounded-2xl p-6 sm:p-8 border border-white/10 flex flex-col gap-5"
//     >
//       <div className="flex flex-col gap-2">
//         <label className="text-light-100 font-medium">Job Role</label>
//         <input
//           type="text"
//           placeholder="Eg: Java Developer"
//           value={role}
//           onChange={(e) => setRole(e.target.value)}
//           className="bg-dark-200 rounded-full min-h-12 px-5 text-white placeholder:text-light-100 outline-none border border-white/10"
//         />
//       </div>

//       <div className="flex flex-col gap-2">
//         <label className="text-light-100 font-medium">Experience Level</label>
//         <input
//           type="text"
//           placeholder="Eg: Junior"
//           value={level}
//           onChange={(e) => setLevel(e.target.value)}
//           className="bg-dark-200 rounded-full min-h-12 px-5 text-white placeholder:text-light-100 outline-none border border-white/10"
//         />
//       </div>

//       <div className="flex flex-col gap-2">
//         <label className="text-light-100 font-medium">Interview Type</label>
//         <input
//           type="text"
//           placeholder="Eg: Technical"
//           value={type}
//           onChange={(e) => setType(e.target.value)}
//           className="bg-dark-200 rounded-full min-h-12 px-5 text-white placeholder:text-light-100 outline-none border border-white/10"
//         />
//       </div>

//       <div className="flex flex-col gap-2">
//         <label className="text-light-100 font-medium">Tech Stack</label>
//         <input
//           type="text"
//           placeholder="Eg: Java, Spring Boot, MySQL"
//           value={techstack}
//           onChange={(e) => setTechstack(e.target.value)}
//           className="bg-dark-200 rounded-full min-h-12 px-5 text-white placeholder:text-light-100 outline-none border border-white/10"
//         />
//       </div>

//       <div className="flex flex-col gap-2">
//         <label className="text-light-100 font-medium">Upload Resume</label>
//         <input
//           type="file"
//           accept="application/pdf,.pdf"
//           onChange={handleFileChange}
//           className="bg-dark-200 rounded-xl min-h-12 px-4 py-3 text-white file:mr-4 file:rounded-full file:border-0 file:bg-primary-200 file:px-4 file:py-2 file:font-semibold file:text-black hover:file:opacity-90 border border-white/10"
//         />

//         <p className="text-sm text-light-100">
//           Upload resume in PDF format only. Maximum size: 2 MB.
//         </p>

//         {resumeFile && (
//           <p className="text-sm text-green-400">
//             Selected file: {resumeFile.name}
//           </p>
//         )}
//       </div>

//       {error && <p className="text-red-400 text-sm">{error}</p>}

//       <button
//         type="submit"
//         disabled={loading}
//         className="btn-primary w-full flex items-center justify-center disabled:opacity-60"
//       >
//         {loading ? "Generating..." : "Generate Resume Interview"}
//       </button>
//     </form>
//   );
// };

// export default ResumeInterviewForm;

"use client";

import { useState } from "react";

const ResumeInterviewForm = () => {
  const [role, setRole] = useState("");
  const [level, setLevel] = useState("");
  const [type, setType] = useState("");
  const [techstack, setTechstack] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      setError("Only PDF files are allowed.");
      setResumeFile(null);
      return;
    }

    const maxSize = 2 * 1024 * 1024;
    if (file.size > maxSize) {
      setError("File size must be less than 2MB.");
      setResumeFile(null);
      return;
    }

    setError("");
    setResumeFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!role || !level || !type || !techstack || !resumeFile) {
      setError("Please fill all fields and upload your resume.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const formData = new FormData();
      formData.append("resume", resumeFile);
      formData.append("role", role);
      formData.append("level", level);
      formData.append("type", type);
      formData.append("techstack", techstack);

      const response = await fetch("/api/resume/extract", {
        method: "POST",
        body: formData,
      });

      const rawText = await response.text();
      console.log("Raw API response:", rawText);

      let data: {
        success: boolean;
        resumeText?: string;
        questions?: string[];
        error?: string;
      };

      try {
        data = JSON.parse(rawText);
      } catch {
        setError("Server returned invalid response. Check terminal for backend error.");
        return;
      }

      if (!response.ok || !data.success || !data.questions?.length) {
        setError(data.error || "Failed to generate resume-based interview.");
        return;
      }

      console.log("Generated Questions:", data.questions);

      const createInterviewResponse = await fetch("/api/interview/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          role,
          level,
          type,
          techstack: techstack.split(",").map((item) => item.trim()),
          questions: data.questions,
          resumeText: data.resumeText || "",
        }),
      });

      const createInterviewData = await createInterviewResponse.json();

      if (!createInterviewResponse.ok || !createInterviewData.success) {
        setError(createInterviewData.error || "Failed to create interview.");
        return;
      }

      window.location.href = `/interview/${createInterviewData.interviewId}`;
    } catch (err) {
      console.error("Submit error:", err);
      setError("Something went wrong while generating resume-based interview.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="dark-gradient rounded-2xl p-6 sm:p-8 border border-white/10 flex flex-col gap-5"
    >
      <div className="flex flex-col gap-2">
        <label className="text-light-100 font-medium">Job Role</label>
        <input
          type="text"
          placeholder="Eg: Java Developer"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="bg-dark-200 rounded-full min-h-12 px-5 text-white placeholder:text-light-100 outline-none border border-white/10"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-light-100 font-medium">Experience Level</label>
        <input
          type="text"
          placeholder="Eg: Junior"
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          className="bg-dark-200 rounded-full min-h-12 px-5 text-white placeholder:text-light-100 outline-none border border-white/10"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-light-100 font-medium">Interview Type</label>
        <input
          type="text"
          placeholder="Eg: Technical"
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="bg-dark-200 rounded-full min-h-12 px-5 text-white placeholder:text-light-100 outline-none border border-white/10"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-light-100 font-medium">Tech Stack</label>
        <input
          type="text"
          placeholder="Eg: Java, Spring Boot, MySQL"
          value={techstack}
          onChange={(e) => setTechstack(e.target.value)}
          className="bg-dark-200 rounded-full min-h-12 px-5 text-white placeholder:text-light-100 outline-none border border-white/10"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-light-100 font-medium">Upload Resume</label>
        <input
          type="file"
          accept="application/pdf,.pdf"
          onChange={handleFileChange}
          className="bg-dark-200 rounded-xl min-h-12 px-4 py-3 text-white file:mr-4 file:rounded-full file:border-0 file:bg-primary-200 file:px-4 file:py-2 file:font-semibold file:text-black hover:file:opacity-90 border border-white/10"
        />

        <p className="text-sm text-light-100">
          Upload resume in PDF format only. Maximum size: 2 MB.
        </p>

        {resumeFile && (
          <p className="text-sm text-green-400">
            Selected file: {resumeFile.name}
          </p>
        )}
      </div>

      {error && <p className="text-red-400 text-sm">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="btn-primary w-full flex items-center justify-center disabled:opacity-60"
      >
        {loading ? "Generating..." : "Generate Resume Interview"}
      </button>
    </form>
  );
};

export default ResumeInterviewForm;