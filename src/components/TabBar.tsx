import { NavLink } from "react-router-dom";

const TABS = [
  { path: "/", label: "Mural" },
  { path: "/praticar", label: "Praticar" },
  { path: "/conquistas", label: "Conquistas" },
  { path: "/sobre", label: "Sobre" },
];

/** Seções do app: no cabeçalho em telas largas, embaixo no celular. */
export default function TabBar({ className = "" }: { className?: string }) {
  return (
    <nav aria-label="Seções" className={className}>
      {TABS.map(({ path, label }) => (
        <NavLink
          key={path}
          to={path}
          end={path === "/"}
          className={({ isActive }) =>
            `flex items-center justify-center border-y-4 border-b-transparent px-3 font-semibold transition-colors ${
              isActive ? "border-t-cobalt text-cobalt" : "border-t-transparent text-muted hover:text-night"
            }`
          }
        >
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
