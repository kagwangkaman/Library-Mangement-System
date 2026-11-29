import Footer from "./Footer";

export default function PublicLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 font-sans text-slate-800">
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}