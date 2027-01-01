import { useSyncInfo } from "../state/useSyncInfo";

/** Diz se o progresso da conta já está na nuvem. */
export default function SyncNotice() {
  const { status, retry } = useSyncInfo();

  if (status === "error") {
    return (
      <div role="status" className="mb-6 bg-clay px-4 py-3">
        <p className="font-bold text-brick">Não foi possível salvar na nuvem</p>
        <p className="mt-1 text-base text-soft">
          Seu progresso está guardado neste aparelho. Tentaremos de novo quando a internet voltar ou na
          sua próxima lição.
        </p>
        <button type="button" onClick={retry} className="mt-2 text-base font-bold text-cobalt">
          Tentar agora
        </button>
      </div>
    );
  }

  return (
    <p role="status" className="mb-6 text-base font-semibold text-soft">
      {status === "syncing" ? "Salvando seu progresso na nuvem…" : "Progresso salvo na nuvem"}
    </p>
  );
}
