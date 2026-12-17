function ApiRequestState({ isLoading, error, onRetry }) {
  if (isLoading) {
    return (
      <p className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-800" aria-live="polite">
        Memuat data dari database...
      </p>
    );
  }

  if (error) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800" role="alert">
        <span>Gagal memuat data: {error.message}</span>
        <button
          type="button"
          onClick={onRetry}
          className="rounded-lg bg-white px-3 py-1.5 font-semibold text-rose-700 shadow-sm hover:bg-rose-100"
        >
          Coba lagi
        </button>
      </div>
    );
  }

  return null;
}

export default ApiRequestState;
