import { useEffect, useState } from 'react';
import api from '../api/client';
import { formatClock } from '../utils/format';

export default function NotesTab({ lessonId, getCurrentTime }) {
  const [notes, setNotes] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/lessons/${lessonId}/notes`)
      .then(({ data }) => setNotes(data.notes))
      .finally(() => setLoading(false));
  }, [lessonId]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setSubmitting(true);
    try {
      const videoTimestamp = Math.floor(getCurrentTime?.() || 0);
      const { data } = await api.post(`/lessons/${lessonId}/notes`, { content: text.trim(), videoTimestamp });
      setNotes((prev) => [...prev, data.note].sort((a, b) => a.videoTimestamp - b.videoTimestamp));
      setText('');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(noteId) {
    await api.delete(`/lessons/${lessonId}/notes/${noteId}`);
    setNotes((prev) => prev.filter((n) => n.id !== noteId));
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-xs text-slate-500">
        Suas anotações são privadas e ficam marcadas no minuto exato do vídeo.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-2">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Anote algo importante sobre este momento da aula..."
          rows={3}
          className="w-full resize-none rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-brand-500"
        />
        <button
          type="submit"
          disabled={submitting || !text.trim()}
          className="self-end rounded-lg bg-brand-600 px-4 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-brand-500 disabled:opacity-50"
        >
          {submitting ? 'Salvando...' : `Anotar em ${formatClock(getCurrentTime?.() || 0)}`}
        </button>
      </form>

      {loading ? (
        <p className="text-sm text-slate-500">Carregando anotações...</p>
      ) : notes.length === 0 ? (
        <p className="text-sm text-slate-500">Você ainda não fez anotações nesta aula.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {notes.map((note) => (
            <li key={note.id} className="rounded-lg border border-slate-800 bg-slate-900/60 p-3">
              <div className="flex items-center justify-between">
                <span className="rounded bg-brand-500/10 px-2 py-0.5 text-xs font-medium text-brand-400">
                  {formatClock(note.videoTimestamp)}
                </span>
                <button
                  onClick={() => handleDelete(note.id)}
                  className="text-xs text-slate-500 hover:text-red-400"
                >
                  Excluir
                </button>
              </div>
              <p className="mt-2 text-sm text-slate-300">{note.content}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
