import { Link } from 'react-router-dom';
import ProgressBar from './ProgressBar';
import { formatDuration } from '../utils/format';

export default function LessonSidebar({ course, progress, currentLessonId }) {
  return (
    <aside className="flex h-fit flex-col gap-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4 lg:sticky lg:top-20">
      <div>
        <Link to={`/cursos/${course.slug}`} className="text-sm text-brand-400 hover:text-brand-300">
          ← {course.title}
        </Link>
        <div className="mt-3">
          <ProgressBar percent={progress.percent} label="Progresso do curso" size="sm" />
        </div>
      </div>

      <div className="flex max-h-[60vh] flex-col gap-4 overflow-y-auto pr-1">
        {course.modules.map((module) => (
          <div key={module.id}>
            <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
              {module.title}
            </h4>
            <ul className="flex flex-col gap-1">
              {module.lessons.map((lesson) => {
                const isCurrent = lesson.id === currentLessonId;
                return (
                  <li key={lesson.id}>
                    <Link
                      to={`/aulas/${lesson.id}`}
                      className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors ${
                        isCurrent ? 'bg-brand-600/20 text-white' : 'text-slate-400 hover:bg-slate-800/70 hover:text-white'
                      }`}
                    >
                      <span
                        className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full text-[10px] ${
                          lesson.completed
                            ? 'bg-emerald-500 text-white'
                            : isCurrent
                              ? 'border border-brand-400 text-transparent'
                              : 'border border-slate-600 text-transparent'
                        }`}
                      >
                        ✓
                      </span>
                      <span className="line-clamp-1 flex-1">{lesson.title}</span>
                      <span className="shrink-0 text-xs text-slate-500">{formatDuration(lesson.duration)}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </aside>
  );
}
