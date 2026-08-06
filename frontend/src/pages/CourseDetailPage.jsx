import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/client';
import ProgressBar from '../components/ProgressBar';
import { useAuth } from '../context/AuthContext';
import { formatDuration } from '../utils/format';

const LEVEL_LABELS = {
  INICIANTE: 'Iniciante',
  INTERMEDIARIO: 'Intermediário',
  AVANCADO: 'Avançado',
};

export default function CourseDetailPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    try {
      const { data: res } = await api.get(`/courses/${slug}`);
      setData(res);
    } catch {
      setError('Curso não encontrado.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  async function handleEnroll() {
    if (!user) {
      navigate('/login', { state: { from: { pathname: `/cursos/${slug}` } } });
      return;
    }
    setEnrolling(true);
    try {
      await api.post(`/courses/${data.course.id}/enroll`);
      await load();
    } finally {
      setEnrolling(false);
    }
  }

  if (loading) return <p className="mx-auto max-w-5xl px-4 py-10 text-slate-400">Carregando...</p>;
  if (error || !data) return <p className="mx-auto max-w-5xl px-4 py-10 text-red-400">{error}</p>;

  const { course, isEnrolled, progress } = data;
  const allLessons = course.modules.flatMap((m) => m.lessons);
  const firstLesson = allLessons[0];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <span className="text-xs font-medium uppercase tracking-wide text-brand-400">
            {course.category} · {LEVEL_LABELS[course.level] || course.level}
          </span>
          <h1 className="mt-2 text-3xl font-bold text-white">{course.title}</h1>
          <p className="mt-3 text-slate-400">{course.description}</p>

          <div className="mt-4 flex items-center gap-2 text-sm text-slate-400">
            <span
              className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold text-white"
              style={{ backgroundColor: course.instructor.avatarColor }}
            >
              {course.instructor.name.charAt(0).toUpperCase()}
            </span>
            Instrutor(a): <span className="text-slate-200">{course.instructor.name}</span>
          </div>

          <div className="mt-8 overflow-hidden rounded-xl border border-slate-800">
            <img src={course.thumbnailUrl} alt={course.title} className="aspect-video w-full object-cover" />
          </div>

          <div className="mt-10">
            <h2 className="mb-4 text-xl font-semibold text-white">Conteúdo do curso</h2>
            <div className="flex flex-col gap-5">
              {course.modules.map((module) => (
                <div key={module.id}>
                  <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-400">
                    {module.title}
                  </h3>
                  <ul className="flex flex-col gap-1.5">
                    {module.lessons.map((lesson) => (
                      <li key={lesson.id}>
                        {isEnrolled ? (
                          <Link
                            to={`/aulas/${lesson.id}`}
                            className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm transition-colors hover:border-brand-500/60"
                          >
                            <span className="flex items-center gap-2 text-slate-200">
                              <span
                                className={`flex h-5 w-5 items-center justify-center rounded-full text-xs ${
                                  lesson.completed
                                    ? 'bg-emerald-500 text-white'
                                    : 'border border-slate-600 text-transparent'
                                }`}
                              >
                                ✓
                              </span>
                              {lesson.title}
                            </span>
                            <span className="text-xs text-slate-500">{formatDuration(lesson.duration)}</span>
                          </Link>
                        ) : (
                          <div className="flex items-center justify-between rounded-lg border border-slate-800/60 px-4 py-3 text-sm text-slate-500">
                            <span className="flex items-center gap-2">🔒 {lesson.title}</span>
                            <span className="text-xs">{formatDuration(lesson.duration)}</span>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className="h-fit rounded-xl border border-slate-800 bg-slate-900/60 p-5">
          <p className="text-sm text-slate-400">
            {allLessons.length} aulas · {formatDuration(allLessons.reduce((a, l) => a + l.duration, 0))}
          </p>

          {isEnrolled ? (
            <>
              <div className="mt-4">
                <ProgressBar percent={progress.percent} label="Seu progresso" />
              </div>
              <Link
                to={`/aulas/${firstLesson?.id}`}
                className="mt-5 block w-full rounded-lg bg-brand-600 py-2.5 text-center font-semibold text-white transition-colors hover:bg-brand-500"
              >
                {progress.completedLessons > 0 ? 'Continuar curso' : 'Começar curso'}
              </Link>
            </>
          ) : (
            <button
              onClick={handleEnroll}
              disabled={enrolling || user?.role === 'INSTRUCTOR'}
              className="mt-4 w-full rounded-lg bg-brand-600 py-2.5 font-semibold text-white transition-colors hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {enrolling ? 'Matriculando...' : 'Matricular-se gratuitamente'}
            </button>
          )}
          {user?.role === 'INSTRUCTOR' && !isEnrolled && (
            <p className="mt-2 text-xs text-slate-500">Contas de instrutor não se matriculam em cursos.</p>
          )}
        </aside>
      </div>
    </div>
  );
}
