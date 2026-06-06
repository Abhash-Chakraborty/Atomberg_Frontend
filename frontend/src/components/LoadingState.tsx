export function LoadingState() {
  return (
    <div className="grid min-h-[55vh] place-items-center">
      <div className="text-center">
        <div className="mx-auto mb-5 size-8 animate-spin rounded-full border-2 border-border border-t-deep-green" />
        <p className="font-mono text-xs uppercase tracking-widest text-muted">Loading market graph</p>
      </div>
    </div>
  );
}
