import { DailyQuote } from '../types/pg';

export const DAILY_QUOTES: DailyQuote[] = [
  {
    text: 'Small consistent steps each morning quietly build the career and life you picture today.',
    author: 'PGI Daily Desk',
    theme: 'Momentum',
  },
  {
    text: 'A calm space to rest gives your mind the clarity needed to solve hard problems.',
    author: 'PGI Daily Desk',
    theme: 'Clarity',
  },
  {
    text: 'Every city becomes home the moment you show up with curiosity and steady effort.',
    author: 'PGI Daily Desk',
    theme: 'Belonging',
  },
  {
    text: 'Protect your focus hours as carefully as you protect your ambitions.',
    author: 'PGI Daily Desk',
    theme: 'Focus',
  },
  {
    text: 'Progress rarely looks dramatic in the moment; it adds up one honest day at a time.',
    author: 'PGI Daily Desk',
    theme: 'Discipline',
  },
  {
    text: 'Choose environments that encourage learning, respect your routine, and lift your energy.',
    author: 'PGI Daily Desk',
    theme: 'Environment',
  },
  {
    text: 'Preparation turns uncertain opportunities into confident milestones.',
    author: 'PGI Daily Desk',
    theme: 'Readiness',
  },
  {
    text: 'Kindness toward neighbors and housemates turns shared spaces into lasting communities.',
    author: 'PGI Daily Desk',
    theme: 'Community',
  },
  {
    text: 'When a goal feels distant, focus solely on completing the very next meaningful task.',
    author: 'PGI Daily Desk',
    theme: 'Execution',
  },
  {
    text: 'Good habits practiced on ordinary weekdays carry you smoothly through demanding deadlines.',
    author: 'PGI Daily Desk',
    theme: 'Consistency',
  },
  {
    text: 'Start early, organize your workspace, and let steady craftsmanship speak for itself.',
    author: 'PGI Daily Desk',
    theme: 'Craft',
  },
  {
    text: 'Moving away from comfort is often the doorway to your fastest season of personal growth.',
    author: 'PGI Daily Desk',
    theme: 'Growth',
  },
  {
    text: 'Rest is not the opposite of productivity; it is the foundation that sustains it.',
    author: 'PGI Daily Desk',
    theme: 'Balance',
  },
  {
    text: 'Stay patient with your timeline while staying urgent about your daily learning.',
    author: 'PGI Daily Desk',
    theme: 'Patience',
  },
  {
    text: 'Build reliability in small commitments and larger responsibilities will naturally follow.',
    author: 'PGI Daily Desk',
    theme: 'Trust',
  },
  {
    text: 'A clear plan written before breakfast saves hours of hesitation before noon.',
    author: 'PGI Daily Desk',
    theme: 'Planning',
  },
  {
    text: 'Measure your week by skills sharpened, not just hours spent busy.',
    author: 'PGI Daily Desk',
    theme: 'Mastery',
  },
  {
    text: 'Welcome constructive feedback early; it is the quickest shortcut to stronger work.',
    author: 'PGI Daily Desk',
    theme: 'Improvement',
  },
  {
    text: 'Great hospitality begins with attention to details people notice the moment they arrive.',
    author: 'PGI Daily Desk',
    theme: 'Service',
  },
  {
    text: 'Let curiosity outlast self-doubt whenever you step into unfamiliar territory.',
    author: 'PGI Daily Desk',
    theme: 'Courage',
  },
  {
    text: 'Consistency beats occasional bursts of intensity every single month of the year.',
    author: 'PGI Daily Desk',
    theme: 'Steadiness',
  },
  {
    text: 'Keep your desk clear, your goals visible, and your gratitude active.',
    author: 'PGI Daily Desk',
    theme: 'Simplicity',
  },
  {
    text: 'Every challenge solved independently adds quiet confidence to your toolkit.',
    author: 'PGI Daily Desk',
    theme: 'Resilience',
  },
  {
    text: 'Respect your time by saying yes to work that aligns with where you want to grow.',
    author: 'PGI Daily Desk',
    theme: 'Intent',
  },
  {
    text: 'Listen closely, ask thoughtful questions, and leave every conversation clearer than you found it.',
    author: 'PGI Daily Desk',
    theme: 'Communication',
  },
  {
    text: 'Energy flows where structure lives—design mornings that set a steady tone.',
    author: 'PGI Daily Desk',
    theme: 'Routine',
  },
  {
    text: 'Celebrate small wins at the end of the day so tomorrow starts with momentum.',
    author: 'PGI Daily Desk',
    theme: 'Encouragement',
  },
  {
    text: 'True independence grows from managing both your ambitions and your everyday responsibilities well.',
    author: 'PGI Daily Desk',
    theme: 'Independence',
  },
  {
    text: 'Stay adaptable when plans shift, and stay anchored in the quality of your work.',
    author: 'PGI Daily Desk',
    theme: 'Adaptability',
  },
  {
    text: 'A well-chosen place to live supports every lecture attended and every project shipped.',
    author: 'PGI Daily Desk',
    theme: 'Foundation',
  },
  {
    text: 'Show up prepared, stay generous with help, and let steady effort compound over time.',
    author: 'PGI Daily Desk',
    theme: 'Purpose',
  },
];

export function getTodayQuote(date: Date = new Date()): DailyQuote {
  const dayOfYear = Math.floor(
    (date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24)
  );
  return DAILY_QUOTES[dayOfYear % DAILY_QUOTES.length];
}
