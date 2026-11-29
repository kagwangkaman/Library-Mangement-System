export default function FeatureItem({ Icon, title, text, solid = false }) {
  return (
    <div className="flex flex-col items-center px-6 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-slate-800">
        <Icon
          className="h-7 w-7"
          strokeWidth={2}
          fill={solid ? "currentColor" : "none"}
        />
      </span>
      <h3 className="mt-3 text-lg font-bold text-slate-900">{title}</h3>
      <p className="mt-1 max-w-[13rem] text-sm leading-snug text-slate-600">{text}</p>
    </div>
  );
}