export default function AuthLoading() {
  return (
    <div className="flex flex-col gap-4 p-4 bg-black">
      <div className="bg-[#1a1a1a] rounded-lg p-4 animate-pulse">
        <div className="h-4 w-3/4 bg-zinc-800 rounded mb-3" />
        <div className="h-3 w-full bg-zinc-800 rounded" />
      </div>
      <div className="bg-[#1a1a1a] rounded-lg p-4 animate-pulse space-y-4">
        <div className="h-5 w-1/3 bg-zinc-800 rounded" />
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 bg-zinc-800 rounded-lg" />
          <div className="space-y-2 flex-1">
            <div className="h-4 w-1/2 bg-zinc-800 rounded" />
            <div className="h-3 w-1/3 bg-zinc-800 rounded" />
          </div>
        </div>
        <div className="h-11 w-full bg-zinc-800 rounded-lg" />
      </div>
      <div className="bg-[#1a1a1a] rounded-lg p-4 animate-pulse space-y-3">
        <div className="h-5 w-2/5 bg-zinc-800 rounded" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="h-10 w-10 bg-zinc-800 rounded-full" />
            <div className="h-4 flex-1 bg-zinc-800 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
