import React, { useState } from 'react';
import { CheckCircle2, Mail, ShieldAlert } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const ContactPage: React.FC = () => {
  const { submitContact, navigate } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = submitContact({ name, email, subject, message });
    if (!res.ok) {
      setError(res.error ?? 'Please check all required fields.');
      return;
    }
    setError('');
    setSubmitted(true);
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="mb-10">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111827] dark:text-white mb-3">
          Contact DeeqFinder
        </h1>
        <p className="text-base text-[#64748B] dark:text-slate-400 max-w-2xl">
          Send feedback, suggest an official scholarship update, or ask a question about using the platform. Messages are stored for review in the Administrator inbox.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] p-6 sm:p-8">
          {submitted ? (
            <div className="py-10 text-center space-y-4">
              <CheckCircle2 className="w-10 h-10 text-[#16B89A] mx-auto" />
              <h2 className="font-display text-xl font-bold text-[#111827] dark:text-white">
                Message received
              </h2>
              <p className="text-sm text-[#64748B] dark:text-slate-400 max-w-md mx-auto">
                Thank you for contacting DeeqFinder. Your submission has been saved in the editorial inbox for review.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-5 py-2.5 rounded-lg bg-[#7657E8] hover:bg-[#6343D9] text-white text-sm font-semibold"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#64748B] dark:text-slate-400 mb-1.5">
                    Full name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100 focus-ring"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#64748B] dark:text-slate-400 mb-1.5">
                    Email address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.org"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100 focus-ring"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#64748B] dark:text-slate-400 mb-1.5">
                  Subject
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="How can we help?"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100 focus-ring"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#64748B] dark:text-slate-400 mb-1.5">
                  Message
                </label>
                <textarea
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your question, feedback, or official source link..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F7F8FC] dark:bg-[#0F172A] text-sm text-[#111827] dark:text-slate-100 focus-ring"
                />
              </div>

              {error && <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}

              <button
                type="submit"
                className="px-6 py-3 rounded-lg bg-[#7657E8] hover:bg-[#6343D9] text-white text-sm font-semibold transition-colors focus-ring"
              >
                Send Message
              </button>
            </form>
          )}
        </div>

        <aside className="lg:col-span-5 space-y-5">
          <div className="p-6 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] space-y-3">
            <Mail className="w-5 h-5 text-[#7657E8]" />
            <h2 className="font-display font-semibold text-[#111827] dark:text-white">
              Editorial Inquiries
            </h2>
            <p className="text-sm text-[#64748B] dark:text-slate-400 leading-relaxed">
              Share official university scholarship announcements or report outdated closing dates so our administrators can review them promptly.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] space-y-3">
            <ShieldAlert className="w-5 h-5 text-[#16B89A]" />
            <h2 className="font-display font-semibold text-[#111827] dark:text-white">
              Safety Reminder
            </h2>
            <p className="text-sm text-[#64748B] dark:text-slate-400 leading-relaxed">
              DeeqFinder never charges application fees and never asks for passport scans, banking details, or wire transfers via email.
            </p>
            <button
              type="button"
              onClick={() => navigate('guides', { guideId: 'g-scams' })}
              className="text-sm font-semibold text-[#7657E8] hover:text-[#6343D9]"
            >
              Read scam prevention guide →
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
