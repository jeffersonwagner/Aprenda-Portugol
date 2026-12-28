import { useSyncInfo } from "../state/useSyncInfo";

/** Diz se o progresso da conta já está na nuvem. */
export default function SyncNotice() {
  const { status, retry } = useSyncInfo();

  if (status === "error") {
    return (
      <div role="status" className="mb-6 rounded-xl border-2 border-brand-rose/40 bg-white px-4 py-3">
        <p className="font-bold text-brand-rose">Não foi possível salvar na nuvem</p>
        <p className="mt-1 text-sm text-slate-600">
          Seu progresso está guardado neste aparelho. Tentaremos de novo quando a internet voltar ou na
          sua próxima lição.
        </p>
        <button type="button" onClick={retry} className="mt-2 text-sm font-bold text-brand-indigo">
          Tentar agora
        </button>
      </div>
    );
  }

  return (
    <p role="status" className="mb-6 text-sm font-semibold text-slate-500">
      {status === "syncing" ? "Salvando seu progresso na nuvem…" : "✓ Progresso salvo na nuvem"}
    </p>
  );
}
