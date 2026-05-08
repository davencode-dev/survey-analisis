import Link from "next/link";
import {
  ThumbsUp,
  Lightbulb,
  Quote,
  ChevronRight,
  Users,
  Boxes,
  Building2,
  type LucideIcon,
} from "lucide-react";
import type { CommentWithRelations, CommentStats } from "@/types/domain";
import type { AreaId } from "@/types/db";
import { AREAS } from "@/types/domain";

const AREA_ICONS: Record<AreaId, LucideIcon> = {
  team: Users,
  section: Boxes,
  company: Building2,
};

type Props = {
  comment: CommentWithRelations;
  stats: CommentStats;
  rank: number;
  currentUserId: string;
};

export function CommentCard({ comment, stats, rank, currentUserId }: Props) {
  const userVote = comment.importance_votes.find(
    (v) => v.user_id === currentUserId,
  );
  const userVoted = !!userVote;
  const topAreaMeta = stats.topArea ? AREAS.find((a) => a.id === stats.topArea) : null;
  const TopAreaIcon = stats.topArea ? AREA_ICONS[stats.topArea] : null;

  return (
    <Link
      href={`/comments/${comment.id}`}
      className="block bg-white border border-stone-200 hover:border-stone-400 hover:shadow-sm transition-all rounded-sm p-5 group"
    >
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 pt-0.5">
          <div className="font-display text-3xl text-stone-300 group-hover:text-amber-700 transition-colors num-tabular leading-none">
            {String(rank).padStart(2, "0")}
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-display text-[17px] leading-snug text-stone-900 mb-3 line-clamp-3">
            {comment.text}
          </p>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 items-center text-xs text-stone-600">
            <Stat
              icon={ThumbsUp}
              value={stats.voters ? `${stats.avg.toFixed(1)}/3` : "—"}
              sub={
                stats.voters
                  ? `${stats.voters} ${stats.voters === 1 ? "voto" : "votos"}`
                  : "sin votos"
              }
              highlight={userVoted}
            />
            {topAreaMeta && TopAreaIcon && stats.topArea && (
              <Stat
                icon={TopAreaIcon}
                value={String(stats.areaCounts[stats.topArea])}
                sub={topAreaMeta.label.toLowerCase()}
              />
            )}
            <Stat icon={Lightbulb} value={stats.actionsCount} sub="acciones" />
            <Stat icon={Quote} value={stats.examplesCount} sub="ejemplos" />
          </div>
        </div>
        <ChevronRight
          size={18}
          className="text-stone-400 group-hover:text-amber-700 transition-colors flex-shrink-0 mt-1"
        />
      </div>
    </Link>
  );
}

function Stat({
  icon: Icon,
  value,
  sub,
  highlight,
}: {
  icon: LucideIcon;
  value: number | string;
  sub: string;
  highlight?: boolean;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 ${
        highlight ? "text-amber-700 font-medium" : ""
      }`}
    >
      <Icon size={13} strokeWidth={2} />
      <span className="num-tabular">{value}</span>
      <span className="text-stone-500">{sub}</span>
    </span>
  );
}
