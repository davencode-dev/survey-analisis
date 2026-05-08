"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Trash2 } from "lucide-react";
import Link from "next/link";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { fmtShortDate } from "@/lib/format";
import { Section } from "@/components/ui/Section";
import { ImportanceVoter } from "./ImportanceVoter";
import { AreaVoter } from "./AreaVoter";
import { ProposedActions } from "./ProposedActions";
import { Examples } from "./Examples";
import { useLiveComments } from "@/lib/hooks/useLiveComments";
import type {
  CommentWithRelations,
  ImportanceVote,
  AreaVote,
  ActionWithVotes,
  ExampleWithAuthor,
} from "@/types/domain";

type Props = {
  initial: CommentWithRelations;
  currentUserId: string;
  currentUserDisplayName: string;
};

export function CommentDetail({
  initial,
  currentUserId,
  currentUserDisplayName,
}: Props) {
  const [comments, setComments] = useLiveComments([initial]);
  const liveComment = comments.find((c) => c.id === initial.id);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, startDelete] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!liveComment) {
      router.replace("/comments");
    }
  }, [liveComment, router]);

  if (!liveComment) {
    return null;
  }

  const isMine = liveComment.created_by === currentUserId;

  const onLocalImportance = (next: ImportanceVote[]) => {
    setComments((prev) =>
      prev.map((c) =>
        c.id === liveComment.id ? { ...c, importance_votes: next } : c,
      ),
    );
  };

  const onLocalArea = (next: AreaVote[]) => {
    setComments((prev) =>
      prev.map((c) => (c.id === liveComment.id ? { ...c, area_votes: next } : c)),
    );
  };

  const onLocalActions = (next: ActionWithVotes[]) => {
    setComments((prev) =>
      prev.map((c) =>
        c.id === liveComment.id ? { ...c, proposed_actions: next } : c,
      ),
    );
  };

  const onLocalExamples = (next: ExampleWithAuthor[]) => {
    setComments((prev) =>
      prev.map((c) => (c.id === liveComment.id ? { ...c, examples: next } : c)),
    );
  };

  const handleDelete = () => {
    const supabase = getSupabaseBrowserClient();
    setErrorMessage(null);
    startDelete(async () => {
      const { error } = await supabase
        .from("comments")
        .delete()
        .eq("id", liveComment.id);
      if (error) {
        setErrorMessage(error.message);
        setConfirmDelete(false);
        return;
      }
      router.push("/comments");
      router.refresh();
    });
  };

  return (
    <div className="anim-fade-up pt-6">
      <Link
        href="/comments"
        className="inline-flex items-center gap-1.5 text-sm text-stone-600 hover:text-amber-700 mb-6 -ml-1"
      >
        <ArrowLeft size={16} /> Volver
      </Link>

      <div className="bg-white border border-stone-200 rounded-sm p-6 mb-8">
        <div className="text-[10px] uppercase tracking-[0.22em] text-stone-500 font-mono mb-3">
          Comentario
        </div>
        <p className="font-display text-2xl leading-snug text-stone-900">
          {liveComment.text}
        </p>
        <div className="mt-4 pt-4 border-t border-stone-200 flex items-center justify-between text-xs text-stone-500">
          <span>
            Añadido por{" "}
            <span className="text-stone-700 font-medium">
              {liveComment.author?.display_name ?? "—"}
            </span>{" "}
            · {fmtShortDate(liveComment.created_at)}
          </span>
          {isMine &&
            (confirmDelete ? (
              <span className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="text-red-600 hover:underline disabled:opacity-60"
                >
                  {isDeleting ? "Eliminando…" : "Confirmar"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="text-stone-500 hover:underline"
                >
                  Cancelar
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="flex items-center gap-1 text-stone-500 hover:text-red-600 transition-colors"
              >
                <Trash2 size={12} /> Eliminar
              </button>
            ))}
        </div>
        {errorMessage && (
          <p className="mt-3 text-xs font-mono text-red-600">{errorMessage}</p>
        )}
      </div>

      <Section
        title="Prioridad"
        eyebrow="01"
        hint="¿Qué tan importante consideras este comentario?"
      >
        <ImportanceVoter
          commentId={liveComment.id}
          currentUserId={currentUserId}
          votes={liveComment.importance_votes}
          onLocalChange={onLocalImportance}
        />
      </Section>

      <Section
        title="Área de acción"
        eyebrow="02"
        hint="¿Dónde habría que actuar para resolverlo?"
      >
        <AreaVoter
          commentId={liveComment.id}
          currentUserId={currentUserId}
          votes={liveComment.area_votes}
          onLocalChange={onLocalArea}
        />
      </Section>

      <Section
        title="Acciones propuestas"
        eyebrow="03"
        hint="¿Qué se podría hacer para resolverlo? Vota las que más sentido te hagan."
      >
        <ProposedActions
          commentId={liveComment.id}
          currentUserId={currentUserId}
          currentUserDisplayName={currentUserDisplayName}
          actions={liveComment.proposed_actions}
          onLocalChange={onLocalActions}
        />
      </Section>

      <Section
        title="Ejemplos"
        eyebrow="04"
        hint="Casos concretos donde aplica este comentario."
      >
        <Examples
          commentId={liveComment.id}
          currentUserId={currentUserId}
          currentUserDisplayName={currentUserDisplayName}
          examples={liveComment.examples}
          onLocalChange={onLocalExamples}
        />
      </Section>
    </div>
  );
}
