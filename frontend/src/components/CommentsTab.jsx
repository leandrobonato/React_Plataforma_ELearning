import { useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

function timeAgo(dateStr) {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'agora mesmo';
  if (minutes < 60) return `${minutes} min atrás`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h atrás`;
  return `${Math.floor(hours / 24)}d atrás`;
}

export default function CommentsTab({ lessonId }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/lessons/${lessonId}/comments`)
      .then(({ data }) => setComments(data.comments))
      .finally(() => setLoading(false));
  }, [lessonId]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setSubmitting(true);
    try {
      const { data } = await api.post(`/lessons/${lessonId}/comments`, { content: text.trim() });
      setComments((prev) => [...prev, data.comment]);
      setText('');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <form onSubmit={handleSubmit} className="flex flex-col gap-2">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Deixe uma dúvida ou comentário sobre esta aula..."
          rows={3}
          className="w-full resize-none rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-brand-500"
        />
        <button
          type="submit"
          disabled={submitting || !text.trim()}
          className="self-end rounded-lg bg-brand-600 px-4 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-brand-500 disabled:opacity-50"
        >
          {submitting ? 'Enviando...' : 'Comentar'}
        </button>
      </form>

      {loading ? (
        <p className="text-sm text-slate-500">Carregando comentários...</p>
      ) : comments.length === 0 ? (
        <p className="text-sm text-slate-500">Seja o primeiro a comentar nesta aula.</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {comments.map((comment) => (
            <li key={comment.id} className="flex gap-3">
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
                style={{ backgroundColor: comment.user.avatarColor }}
              >
                {comment.user.name.charAt(0).toUpperCase()}
              </span>
              <div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium text-slate-200">
                    {comment.user.id === user?.id ? 'Você' : comment.user.name}
                  </span>
                  <span className="text-xs text-slate-500">{timeAgo(comment.createdAt)}</span>
                </div>
                <p className="mt-0.5 text-sm text-slate-400">{comment.content}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
