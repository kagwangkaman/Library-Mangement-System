import { useState } from "react";
import { MapPin, Mail, Phone, Clock, Send } from "lucide-react";
import PublicLayout from "../components/layout/PublicLayout";
import PageBanner from "../components/layout/PageBanner";
import { useMessageStore } from "../store/useMessageStore";

// These are placeholders. Replace them with your library's real details.
const contactInfo = [
  { Icon: MapPin, label: "Address", value: "Cavite State University Tanza-Campus" },
  { Icon: Mail, label: "Email", value: "SilidAklat.com" },
  { Icon: Phone, label: "Phone", value: "09123456789" },
  { Icon: Clock, label: "Opening hours", value: "Mon to Fri, 8:00 AM to 5:00 PM" },
];

const field =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none transition placeholder:text-slate-500 focus:border-slate-400 focus:ring-2 focus:ring-slate-200";

export default function ContactPage() {
  const send = useMessageStore((s) => s.send);
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const handleChange = (e) => {
    setSent(false);
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError("Please fill in your name, email and message.");
      return;
    }
    if (form.message.trim().length < 10) {
      setError("Your message is a little short. Please add more detail.");
      return;
    }

    const result = await send({
      name: form.name.trim(),
      email: form.email.trim(),
      subject: form.subject.trim(),
      message: form.message.trim(),
    });

    if (result.ok) {
      setForm({ name: "", email: "", subject: "", message: "" });
      setSent(true);
    } else {
      setError(result.message || "Failed to send message.");
    }
  };

  return (
    <PublicLayout>
      <PageBanner title="Contact Us" text="Questions about your account or a book? Send us a message." />

      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-14 lg:grid-cols-[1fr_1.4fr]">
        {/* details */}
        <div className="space-y-4">
          {contactInfo.map(({ Icon, label, value }) => (
            <div key={label} className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-sm">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-slate-800">
                <Icon className="h-6 w-6" />
              </span>
              <span>
                <span className="block text-sm text-slate-500">{label}</span>
                <span className="block font-semibold text-slate-900">{value}</span>
              </span>
            </div>
          ))}
        </div>

        {/* form */}
        <form
          onSubmit={handleSubmit}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            const form = e.currentTarget;
            const inputs = Array.from(form.querySelectorAll("input, select, textarea"));
            const currentIndex = inputs.indexOf(document.activeElement);
            if (currentIndex === -1) return;
            e.preventDefault();
            if (currentIndex === inputs.length - 1) {
              handleSubmit(e);
            } else {
              inputs[currentIndex + 1].focus();
            }
          }}
          className="space-y-4 rounded-2xl bg-white p-6 shadow-sm"
        >
          <h2 className="text-xl font-bold text-slate-900">Send a message</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <input name="name" value={form.name} onChange={handleChange} placeholder="Your name" autoComplete="name" aria-label="Your name" className={field} />
            <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="Email address" autoComplete="email" aria-label="Email address" className={field} />
          </div>
          <input name="subject" value={form.subject} onChange={handleChange} placeholder="Subject (optional)" aria-label="Subject" className={field} />
          <textarea name="message" value={form.message} onChange={handleChange} placeholder="Your message" rows={6} aria-label="Your message" className={`${field} resize-y`} />

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
          )}
          {sent && (
            <p role="status" className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
              Thank you! Your message was sent.
            </p>
          )}

          <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-slate-800 px-6 py-3 font-semibold text-white shadow-md transition hover:bg-slate-900">
            <Send className="h-5 w-5" /> Send Message
          </button>
        </form>
      </div>
    </PublicLayout>
  );
}