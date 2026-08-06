import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/client';
import VideoPlayer from '../components/VideoPlayer';
import LessonSidebar from '../components/LessonSidebar';
import CommentsTab from '../components/CommentsTab';
import NotesTab from '../components/NotesTab';

export default function LessonPage() {
  const { lessonId } = useParams();
  const navigate = useNavigate();

  const [lesson, setLesson] = useState(null);
  const [progress, setProgress] = useState(null);
  const [course, setCourse] = useState(null);
  const [courseProgress, setCourseProgress] = useState({ percent: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('comments');
  const [markingComplete, setMarkingComplete] = useState(false);

  const currentTimeRef = useRef(0);

  const loadLesson = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/lessons/${lessonId}`);
      setLesson(data.lesson);
      setProgress(data.progress);

      const courseSlug = data.lesson.module.course.slug;
      const { data: courseData } = await api.get(`/courses/${courseSlug}`);
      setCourse(courseData.course);
      setCourseProgress(courseData.progress);
    } catch (err) {
      setError(err.response?.data?.error || 'Não foi possível carregar esta aula.');
    } finally {
      setLoading(false);
    }
  }, [lessonId]);

  useEffect(() => {
    loadLesson();
    window.scrollTo(0, 0);
  }, [loadLesson]);

  const persistProgress = useCallback(
    async (watchedSeconds, completedOverride) => {
      try {
        const { data } = await api.put(`/lessons/${lessonId}/progress`, {
          watchedSeconds,
          ...(completedOverride !== undefined ? { completed: completedOverride } : {}),
        });
        setProgress(data.progress);
        return data.progress;
      } catch {
        return null;
      }
    },
    [lessonId]
  );

  async function handleProgress(watchedSeconds) {
    await persistProgress(watchedSeconds);
  }

  const refreshCourseProgress = useCallback(async () => {
    const { data: courseData } = await api.get(`/courses/${course.slug}`);
    setCourse(courseData.course);
    setCourseProgress(courseData.progress);
  }, [course?.slug]);

  async function handleAutoComplete() {
    const watched = Math.floor(currentTimeRef.current);
    const updated = await persistProgress(watched, true);
    if (updated) refreshCourseProgress();
  }

  async function handleToggleComplete() {
    setMarkingComplete(true);
    const nextValue = !progress?.completed;
    const updated = await persistProgress(Math.floor(currentTimeRef.current), nextValue);
    if (updated) await refreshCourseProgress();
    setMarkingComplete(false);
  }

  if (loading) {
    return <p className="mx-auto max-w-6xl px-4 py-10 text-slate-400">Carregando aula...</p>;
  }
  if (error || !lesson || !course) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <p className="text-red-400">{error}</p>
        <Link to="/meus-cursos" className="mt-4 inline-block text-brand-400 hover:text-brand-300">
          ← Voltar para meus cursos
        </Link>
      </div>
    );
  }

  const allLessons = course.modules.flatMap((m) => m.lessons);
  const currentIndex = allLessons.findIndex((l) => l.id === lessonId);
  const nextLesson = allLessons[currentIndex + 1];
  const prevLesson = allLessons[currentIndex - 1];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <div>
          <VideoPlayer
            key={lesson.id}
            src={lesson.videoUrl}
            initialTime={progress?.watchedSeconds || 0}
            completed={progress?.completed || false}
            onProgress={handleProgress}
            onComplete={handleAutoComplete}
            onTimeUpdate={(t) => (currentTimeRef.current = t)}
          />

          <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold text-white">{lesson.title}</h1>
              {lesson.description && <p className="mt-1 text-sm text-slate-400">{lesson.description}</p>}
            </div>
            <button
              onClick={handleToggleComplete}
              disabled={markingComplete}
              className={`shrink-0 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                progress?.completed
                  ? 'border border-emerald-500/60 text-emerald-400 hover:bg-emerald-500/10'
                  : 'bg-brand-600 text-white hover:bg-brand-500'
              }`}
            >
              {progress?.completed ? '✓ Aula concluída' : 'Marcar como concluída'}
            </button>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-4">
            {prevLesson ? (
              <button
                onClick={() => navigate(`/aulas/${prevLesson.id}`)}
                className="text-sm text-slate-400 hover:text-white"
              >
                ← {prevLesson.title}
              </button>
            ) : (
              <span />
            )}
            {nextLesson && (
              <button
                onClick={() => navigate(`/aulas/${nextLesson.id}`)}
                className="text-sm font-medium text-brand-400 hover:text-brand-300"
              >
                {nextLesson.title} →
              </button>
            )}
          </div>

          <div className="mt-8">
            <div className="flex gap-2 border-b border-slate-800">
              {[
                { id: 'comments', label: 'Comentários' },
                { id: 'notes', label: 'Minhas anotações' },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
                    tab === t.id
                      ? 'border-brand-500 text-white'
                      : 'border-transparent text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="pt-5">
              {tab === 'comments' ? (
                <CommentsTab lessonId={lessonId} />
              ) : (
                <NotesTab lessonId={lessonId} getCurrentTime={() => currentTimeRef.current} />
              )}
            </div>
          </div>
        </div>

        <LessonSidebar course={course} progress={courseProgress} currentLessonId={lessonId} />
      </div>
    </div>
  );
}
