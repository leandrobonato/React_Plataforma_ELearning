import { useEffect, useMemo, useState } from 'react';
import api from '../api/client';
import CourseCard from '../components/CourseCard';

export default function CatalogPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('Todas');

  useEffect(() => {
    api
      .get('/courses')
      .then(({ data }) => setCourses(data.courses))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => {
    const unique = new Set(courses.map((c) => c.category));
    return ['Todas', ...unique];
  }, [courses]);

  const filtered = category === 'Todas' ? courses : courses.filter((c) => c.category === category);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8 flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-white">Explore os cursos</h1>
        <p className="text-slate-400">
          Aulas em vídeo, progresso salvo automaticamente e espaço para comentários e anotações em cada aula.
        </p>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              category === cat
                ? 'bg-brand-600 text-white'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-slate-400">Carregando cursos...</p>
      ) : filtered.length === 0 ? (
        <p className="text-slate-400">Nenhum curso encontrado nesta categoria.</p>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </div>
  );
}
