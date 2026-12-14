export default function AuthCard({ title, children }) {
  return (
    <section className="mx-auto max-w-md rounded-lg border border-slate-200 bg-white p-6">
      <h1 className="mb-5 text-2xl font-semibold">{title}</h1>
      {children}
    </section>
  );
}
