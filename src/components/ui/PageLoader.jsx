export default function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center" role="status" aria-label="Chargement">
      <div className="relative size-14">
        <div className="absolute inset-0 rounded-full border-2 border-line" />
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-primary border-r-primary-2" />
        <img src="/logo.png" alt="" className="absolute inset-2.5 object-contain opacity-80" />
      </div>
    </div>
  );
}
