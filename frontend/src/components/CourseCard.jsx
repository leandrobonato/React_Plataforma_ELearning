import { Link } from 'react-router-dom';
import ProgressBar from './ProgressBar';
import { formatDuration } from '../utils/format';

const LEVEL_LABELS = {
  INICIANTE: 'Iniciante',
  INTERMEDIARIO: 'Intermediário',
  AVANCADO: 'Avançado',
};

export default function CourseCard({ course }) {
  const hasProgress = Boolean(course.progress);

  return (
    <Link
      to={`/cursos/${course.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-slate-800 bg-slate-900/60 transition-all hover:-translate-y-1 hover:border-brand-500/60 hover:shadow-lg hover:shadow-brand-950/40"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-slate-800">
        <img
          src={course.thumbnailUrl}
          alt={course.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
        <span className="absolute left-3 top-3 rounded-full bg-slate-950/80 px-2.5 py-1 text-xs font-medium text-slate-200">
          {course.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="line-clamp-2 font-semibold text-white">{course.title}</h3>
          <p className="mt-1 text-xs text-slate-400">{LEVEL_LABELS[course.level] || course.level}</p>
        </div>

        <p className="line-clamp-2 flex-1 text-sm text-slate-400">{course.description}</p>

        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>{course.totalLessons ?? course.progress?.totalLessons ?? 0} aulas</span>
          {course.totalDuration ? <span>{formatDuration(course.totalDuration)}</span> : null}
        </div>

        {hasProgress && <ProgressBar percent={course.progress.percent} label="Seu progresso" size="sm" />}
      </div>
    </Link>
  );
}
