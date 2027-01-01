import type { Achievement } from "../data/achievements";

/** Aviso das conquistas que acabaram de ser ganhas. */
export default function NewAchievements({ achievements }: { achievements: Achievement[] }) {
  return (
    <div role="status" className="flex w-full flex-col gap-2">
      {achievements.map(({ id, icon, title, description }) => (
        <div
          key={id}
          className="flex items-center gap-3 motion-safe:animate-rise rounded-xl border-2 border-amber-300 bg-amber-50 px-4 py-3 text-left"
        >
          <span className="text-3xl" aria-hidden>
            {icon}
          </span>
          <div>
            <p className="text-xs font-bold text-amber-800">Nova conquista!</p>
            <p className="font-extrabold text-slate-800">{title}</p>
            <p className="text-sm text-slate-600">{description}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
