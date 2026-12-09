export function DbNotice() {
  return (
    <div className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
      <b>Live data is warming up.</b> Polls, predictions and leaderboards are temporarily
      unavailable while the database connection is restored. News, candidate profiles and
      the disclaimer pages are fully live.
    </div>
  );
}
