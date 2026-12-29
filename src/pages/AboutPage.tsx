import React from 'react';
import { ShieldCheck, Globe2, BookOpenCheck, Compass } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { IMG_EUROPE } from '../data/seedData';

export const AboutPage: React.FC = () => {
  const { navigate } = useStore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center">
          <p className="text-sm font-medium text-[#7657E8] mb-2">About DeeqFinder</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111827] dark:text-white leading-tight mb-5">
            Helping students navigate legitimate scholarships with clarity and structure.
          </h1>
          <p className="text-base text-[#64748B] dark:text-slate-300 leading-relaxed mb-4">
            Finding international funding often means digging through outdated blog posts, misleading agent promises, and fragmented university portals. Talented students—particularly from developing regions—lose opportunities simply because eligibility criteria and deadlines are hard to organize.
          </p>
          <p className="text-base text-[#64748B] dark:text-slate-300 leading-relaxed">
            DeeqFinder brings structured scholarship discovery, honest verification labeling, private document organization, and personal application tracking into one calm workspace—while always directing applicants to official institutional portals to submit.
          </p>
        </div>

        <div className="lg:col-span-6 rounded-2xl overflow-hidden bg-slate-900 min-h-[280px]">
          <img
            src={IMG_EUROPE}
            alt="University quadrangle courtyard"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-12 border-t border-[#E5E7EB] dark:border-slate-800">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#111827] dark:text-white mb-3">
            Our Mission
          </h2>
          <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-400 leading-relaxed">
            To make trustworthy international scholarship information accessible, organized, and actionable so students can focus energy on preparing compelling applications rather than chasing dead links.
          </p>
        </div>
        <div>
          <h2 className="font-display text-2xl font-bold text-[#111827] dark:text-white mb-3">
            Our Vision
          </h2>
          <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-400 leading-relaxed">
            An educational landscape where background or geography does not obscure knowledge of legitimate funding pathways—and where every applicant has clear tools to prepare with confidence.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          {
            icon: ShieldCheck,
            title: 'No false verification',
            text: 'We never label a scholarship as verified without editorial review and never publish fabricated deadlines or fake testimonials.',
          },
          {
            icon: Globe2,
            title: 'Global focus',
            text: 'Built specifically for international students navigating undergraduate, master’s, PhD, and fellowship opportunities.',
          },
          {
            icon: BookOpenCheck,
            title: 'Clear official handoff',
            text: 'DeeqFinder informs and organizes your preparation, while final submissions always happen on the host institution’s genuine website.',
          },
          {
            icon: Compass,
            title: 'Transparent matching',
            text: 'Rule-based criteria checks explain what aligns with your profile and which requirements you still need to confirm.',
          },
        ].map((item) => (
          <div
            key={item.title}
            className="p-6 rounded-xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] space-y-2.5"
          >
            <item.icon className="w-5 h-5 text-[#7657E8]" />
            <h3 className="font-display font-semibold text-[#111827] dark:text-white">
              {item.title}
            </h3>
            <p className="text-sm text-[#64748B] dark:text-slate-400 leading-relaxed">
              {item.text}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#111827] p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 className="font-display text-xl font-bold text-[#111827] dark:text-white mb-1">
            Have a question or want to report a scholarship update?
          </h2>
          <p className="text-sm text-[#64748B] dark:text-slate-400">
            Reach out directly to our editorial desk via the contact page.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('contact')}
          className="px-6 py-3 rounded-lg bg-[#7657E8] hover:bg-[#6343D9] text-white text-sm font-semibold whitespace-nowrap"
        >
          Contact Us
        </button>
      </div>
    </div>
  );
};
