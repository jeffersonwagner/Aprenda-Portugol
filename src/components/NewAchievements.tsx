import type { Achievement } from "../data/achievements";
import Star from "./Star";

/** Aviso das conquistas que acabaram de ser ganhas. */
export default function NewAchievements({ achievements }: { achievements: Achievement[] }) {
  return (
    <div role="status" className="flex w-full flex-col gap-2">
      {achievements.map(({ id, title, description, target }) => (
        <div key={id} className="flex items-center gap-3 bg-white p-3 motion-safe:animate-rise">
          <Star filled label={String(target)} className="w-14" />
          <div>
            <p className="leading-tight font-bold">Nova conquista: {title}</p>
            <p className="text-[0.9375rem] text-soft">{description}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
