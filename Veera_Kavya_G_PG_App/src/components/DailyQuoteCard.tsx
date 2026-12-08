import React from 'react';
import { Bell, LayoutGrid, Quote } from 'lucide-react';
import { getTodayQuote } from '../data/quotes';

interface DailyQuoteCardProps {
  onTriggerQuoteAlert: () => void;
  onOpenWidgetStudio: () => void;
}

export const DailyQuoteCard: React.FC<DailyQuoteCardProps> = ({
  onTriggerQuoteAlert,
  onOpenWidgetStudio,
}) => {
  const todayQuote = getTodayQuote();
  const formattedDate = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  return (
    <section className="rounded-2xl bg-[#1E4D2B] dark:bg-[#163621] text-white p-5 border border-[#15381F] dark:border-[#2A5337] shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/80 mb-3">
        <div className="flex items-center gap-2 font-medium">
          <Quote className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
          <span>Daily Motivational Quote</span>
          <span aria-hidden="true">·</span>
          <span>{formattedDate}</span>
          <span aria-hidden="true">·</span>
          <span>8:00 AM Schedule</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onTriggerQuoteAlert}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-colors whitespace-nowrap"
          >
            <Bell className="w-3.5 h-3.5 text-[#F59E0B]" />
            Test 8 AM Alert
          </button>
          <button
            type="button"
            onClick={onOpenWidgetStudio}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-colors whitespace-nowrap"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-[#F59E0B]" />
            Widget
          </button>
        </div>
      </div>

      <p className="font-display text-base sm:text-lg font-semibold leading-relaxed text-white">
        “{todayQuote.text}”
      </p>
      <p className="mt-2 text-xs text-white/75">
        {todayQuote.author} · Theme: {todayQuote.theme}
      </p>
    </section>
  );
};
