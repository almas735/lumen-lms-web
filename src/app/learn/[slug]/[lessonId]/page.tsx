"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import ProtectedRoute from "../../../../components/ProtectedRoute";
import MarkdownContent from "../../../../components/MarkdownContent";
import { apiFetch, CONNECTION_MESSAGE } from "../../../../lib/api";

interface LessonOutline { id: string; title: string; position: number; progress: string; }
interface ModuleOutline { id: string; title: string; position: number; lessons: LessonOutline[]; }
interface Lesson { id: string; title: string; contentMd: string; videoUrl: string | null; }

function LearnContent() {
  const params = useParams<{ slug: string; lessonId: string }>();
  const slug = params.slug;
  const lessonId = params.lessonId;
  const router = useRouter();

  const [modules, setModules] = useState<ModuleOutline[]>([]);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadProblem, setLoadProblem] = useState("");
  const [marking, setMarking] = useState(false);
  const [justCompletedCourse, setJustCompletedCourse] = useState(false);

  const flatLessons: { moduleId: string; lesson: LessonOutline }[] = [];
  modules.forEach(function (m) {
    m.lessons.forEach(function (l) { flatLessons.push({ moduleId: m.id, lesson: l }); });
  });
  const currentIndex = flatLessons.findIndex(function (x) { return x.lesson.id === lessonId; });
  const prev = currentIndex > 0 ? flatLessons[currentIndex - 1] : null;
  const next = currentIndex >= 0 && currentIndex < flatLessons.length - 1 ? flatLessons[currentIndex + 1] : null;
  const currentProgress = currentIndex >= 0 ? flatLessons[currentIndex].lesson.progress : "NOT_STARTED";

  function loadOutline() {
    apiFetch("/api/courses/" + slug + "/outline")
      .then(function (r) { return r.json(); })
      .then(function (d) { setModules(d.modules || []); });
  }

  function loadLesson() {
    setLoading(true);
    setLoadProblem("");
    apiFetch("/api/lessons/" + lessonId)
      .then(function (r) {
        if (r.ok) return r.json().then(function (d) { setLesson(d.lesson); });
        // 400 = malformed id, 404 = no such lesson, 403 = not enrolled, 503 = the API cannot be reached
        setLesson(null);
        if (r.status === 503) setLoadProblem(CONNECTION_MESSAGE);
        else if (r.status === 403) setLoadProblem("You need to be enrolled in this course to open its lessons.");
        else setLoadProblem("This lesson could not be found.");
      })
      .catch(function () { setLoadProblem(CONNECTION_MESSAGE); })
      .finally(function () { setLoading(false); });
  }

  useEffect(loadOutline, [slug]);
  useEffect(loadLesson, [lessonId]);

  async function toggleComplete(completed: boolean) {
    setMarking(true);
    setJustCompletedCourse(false);
    const res = await apiFetch("/api/lessons/" + lessonId + "/progress", { method: "POST", body: JSON.stringify({ completed: completed }) });
    const data = await res.json();
    if (!res.ok) {
      setMarking(false);
      alert(data.error ? data.error.message : "Could not update progress");
      return;
    }
    setMarking(false);
    loadOutline();
    if (completed && data.courseCompleted) {
      setJustCompletedCourse(true);
      return;
    }
    if (completed && next) {
      router.push("/learn/" + slug + "/" + next.lesson.id);
    }
  }

  if (loading) return <p className="max-w-5xl mx-auto px-4 py-10 text-gray-500">Loading...</p>;
  if (loadProblem || !lesson) {
    return (
      <main className="max-w-md mx-auto px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-gray-900">We could not open this lesson</h1>
        <p role="alert" className="mt-2 text-gray-600">{loadProblem || "This lesson could not be found."}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/my-learning" className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700">Back to My Learning</Link>
          {loadProblem === CONNECTION_MESSAGE && (
            <button type="button" onClick={loadLesson} className="rounded-lg border border-gray-300 px-5 py-2.5 font-medium text-gray-700 hover:bg-gray-50">Try again</button>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-4 py-8 flex flex-col md:flex-row gap-6">
      <aside className="md:w-64 flex-shrink-0">
        <Link href="/my-learning" className="text-sm text-blue-600 hover:underline mb-3 inline-block">Back to My Learning</Link>
        <Link href={"/learn/" + slug + "/" + lessonId + "/quiz"} className="text-sm text-green-700 hover:underline mb-3 inline-block ml-3">Take quiz</Link>
        <div className="space-y-4">
          {modules.map(function (m) {
            return (
              <div key={m.id}>
                <div className="text-xs font-semibold text-gray-500 uppercase mb-1">{m.title}</div>
                <ul className="space-y-1">
                  {m.lessons.map(function (l) {
                    const isCurrent = l.id === lessonId;
                    return (
                      <li key={l.id}>
                        <Link href={"/learn/" + slug + "/" + l.id}
                          className={"block text-sm rounded-lg px-3 py-1.5 " + (isCurrent ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-700 hover:bg-gray-50")}>
                          {l.progress === "COMPLETED" ? "(done) " : ""}{l.title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </aside>

      <div className="flex-1">
        {justCompletedCourse && (
          <div className="bg-green-50 border-2 border-green-200 rounded-xl p-5 mb-6">
            <p className="font-bold text-green-800 text-lg mb-1">You&apos;ve completed this course!</p>
            <Link href="/my-learning" className="text-sm text-blue-600 hover:underline">Back to My Learning</Link>
          </div>
        )}
        <h1 className="text-2xl font-bold text-gray-900 mb-4">{lesson.title}</h1>
        {lesson.videoUrl && (
          <div className="mb-4 aspect-video">
            <iframe src={lesson.videoUrl} className="w-full h-full rounded-lg" allowFullScreen></iframe>
          </div>
        )}
        <div className="prose prose-sm max-w-none text-gray-700 mb-8">
          <MarkdownContent content={lesson.contentMd} />
        </div>

        <div className="flex items-center justify-between border-t border-gray-200 pt-6">
          <button disabled={!prev} onClick={function () { if (prev) router.push("/learn/" + slug + "/" + prev.lesson.id); }}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-30">
            Previous
          </button>

          {currentProgress === "COMPLETED" ? (
            <button onClick={function () { toggleComplete(false); }} disabled={marking}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
              Mark as not complete
            </button>
          ) : (
            <button onClick={function () { toggleComplete(true); }} disabled={marking}
              className="rounded-lg bg-blue-600 text-white px-5 py-2.5 font-medium hover:bg-blue-700 disabled:opacity-50">
              {marking ? "Saving..." : "Mark as complete"}
            </button>
          )}

          <button disabled={!next} onClick={function () { if (next) router.push("/learn/" + slug + "/" + next.lesson.id); }}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-30">
            Next
          </button>
        </div>
      </div>
    </main>
  );
}

export default function LearnPage() {
  return <ProtectedRoute><LearnContent /></ProtectedRoute>;
}
