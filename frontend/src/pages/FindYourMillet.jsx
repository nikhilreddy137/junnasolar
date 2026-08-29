import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Sparkles } from 'lucide-react';
import { Seo } from '../components/Seo';
import { USE_CASES, GRAINS } from '../data/grains';
import { encodeAnswers } from '../lib/grainCatalog';
import { track } from '../lib/track';

export const FINDER_STORAGE_KEY = 'finder_answers_v1';

const EMPTY = { use: null, time: null, audience: null, taste: null, formats: [] };

const QUESTIONS = [
  {
    key: 'use', title: 'What are you making?', required: true,
    options: USE_CASES.map((u) => ({ id: u.id, label: u.label, helper: u.helper })),
  },
  {
    key: 'time', title: 'How much time do you have?', required: true,
    options: [
      { id: 'quick', label: 'Under 15 minutes', helper: 'Flours, ravas and quick mixes' },
      { id: 'medium', label: '15–30 minutes', helper: 'Most everyday cooking' },
      { id: 'slow', label: "I'm happy to soak and slow-cook", helper: 'Whole grains, the traditional way' },
    ],
  },
  {
    key: 'audience', title: 'Who are you shopping for?', skippable: true,
    options: [
      { id: 'myself', label: 'Just myself', helper: 'Small packs, easy starts' },
      { id: 'family', label: 'My family', helper: 'Everyday staples for the whole table' },
      { id: 'children', label: 'Children', helper: 'Soft textures, familiar tastes' },
      { id: 'gifting', label: 'A gift', helper: 'Boxes and hampers that travel well' },
      { id: 'first_time', label: 'First time trying millets', helper: "We'll keep it simple" },
    ],
  },
  {
    key: 'taste', title: 'What taste do you prefer?', skippable: true,
    options: [
      { id: 'mild', label: 'Mild and neutral', helper: 'Gentle — nobody at the table complains' },
      { id: 'earthy', label: 'Earthy', helper: 'Deep, rustic, traditional' },
      { id: 'nutty', label: 'Nutty', helper: 'Warm, faintly toasty' },
      { id: 'crunchy', label: 'Crunchy', helper: 'Bite and texture up front' },
      { id: null, label: 'Not sure — surprise me', helper: "We'll match on everything else" },
    ],
  },
  {
    key: 'formats', title: 'What format do you want?', skippable: true, multi: true,
    options: [
      { id: 'whole', label: 'Whole grain', helper: 'Cooks and serves like rice' },
      { id: 'flour', label: 'Flour', helper: 'Rotis, dosas, baking' },
      { id: 'rava', label: 'Rava', helper: 'Idli and upma, minimal fuss' },
      { id: 'mix', label: 'Ready mix', helper: 'Measured and ready to cook' },
      { id: 'ready_to_eat', label: 'Ready-to-eat', helper: 'Open the pack and eat' },
    ],
  },
];

const loadSaved = () => {
  try {
    const raw = localStorage.getItem(FINDER_STORAGE_KEY);
    if (raw) return { ...EMPTY, ...JSON.parse(raw) };
  } catch (e) { /* ignore */ }
  return { ...EMPTY };
};

export default function FindYourMillet() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isEdit = searchParams.get('edit') === '1';
  const source = searchParams.get('src') || 'direct';

  // step: 0 = intro, 1..5 = questions, 6 = loading
  const [step, setStep] = useState(isEdit ? 1 : 0);
  const [answers, setAnswers] = useState(() => (isEdit ? loadSaved() : { ...EMPTY }));
  const startedRef = useRef(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (isEdit) track('finder_edit_answers');
  }, [isEdit]);

  useEffect(() => {
    try { localStorage.setItem(FINDER_STORAGE_KEY, JSON.stringify(answers)); } catch (e) { /* ignore */ }
  }, [answers]);

  const start = () => {
    if (!startedRef.current) {
      startedRef.current = true;
      track('finder_started', { source });
    }
    setStep(1);
  };

  const finish = (finalAnswers) => {
    const code = encodeAnswers(finalAnswers);
    track('finder_completed', { answer_hash: code });
    setStep(6);
    setTimeout(() => navigate(`/find-your-millet/result?c=${encodeURIComponent(code)}`), 900);
  };

  const advance = (next) => {
    if (step === 5) finish(next);
    else setStep(step + 1);
  };

  const selectSingle = (q, value) => {
    const next = { ...answers, [q.key]: value };
    setAnswers(next);
    track('finder_question_answered', { q_index: step, value: value === null ? 'surprise_me' : value });
    setTimeout(() => advance(next), 220);
  };

  const toggleFormat = (id) => {
    setAnswers((a) => {
      const has = a.formats.includes(id);
      return { ...a, formats: has ? a.formats.filter((f) => f !== id) : [...a.formats, id] };
    });
  };

  const skip = (q) => {
    const next = { ...answers, [q.key]: q.multi ? [] : null };
    setAnswers(next);
    track('finder_question_skipped', { q_index: step });
    advance(next);
  };

  const question = step >= 1 && step <= 5 ? QUESTIONS[step - 1] : null;

  return (
    <div className="min-h-screen bg-cream flex flex-col" data-testid="finder-page">
      <Seo
        title="Find Your Millet in 60 Seconds | Shathabdhi Organics"
        description="Answer five quick questions about what you cook and how much time you have — we'll match you with the right millet, a recipe and a starter set."
        keywords={['which millet to buy', 'millet quiz', 'best millet for dosa', 'millet for beginners']}
        path="/find-your-millet"
      />

      <div className="flex-1 w-full max-w-2xl mx-auto px-4 py-8 md:py-14 flex flex-col">
        {/* Intro */}
        {step === 0 && (
          <div className="my-auto text-center animate-in fade-in slide-in-from-bottom-4 duration-500" data-testid="finder-intro">
            <span className="inline-flex items-center gap-2 text-eyebrow uppercase text-jaggery mb-5">
              <Sparkles className="w-4 h-4 text-gold" /> Find your millet
            </span>
            <h1 className="font-display text-4xl sm:text-5xl text-charcoal leading-tight mb-4">
              Five questions.<br /><em className="italic text-leaf">One right grain.</em>
            </h1>
            <p className="text-body text-ink max-w-md mx-auto mb-3">
              Tell us what you cook and how much time you have. We&apos;ll match you with the millet that fits — plus a recipe to try tonight.
            </p>
            <p className="text-xs text-ink/70 mb-8">Takes under 60 seconds · No sign-up</p>
            <button
              type="button"
              onClick={start}
              data-testid="finder-start-btn"
              className="inline-flex items-center gap-3 min-h-[52px] rounded-full bg-soil text-cream hover:bg-jaggery active:scale-[0.98] font-bold text-xs tracking-[0.08em] uppercase px-10 transition-all duration-300"
            >
              Start <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Questions */}
        {question && (
          <div key={step} className="flex-1 flex flex-col animate-in fade-in slide-in-from-right-4 duration-300">
            {/* Progress */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <button
                  type="button"
                  onClick={() => (step === 1 ? setStep(0) : setStep(step - 1))}
                  data-testid="finder-back-btn"
                  aria-label="Go back"
                  className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.1em] text-ink hover:text-charcoal transition-colors min-h-[44px]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </button>
                <p className="text-xs text-ink price" aria-live="polite" data-testid="finder-progress">{step} of 5</p>
              </div>
              <div className="h-1 bg-cream3 rounded-full overflow-hidden" role="progressbar" aria-valuenow={step} aria-valuemin={1} aria-valuemax={5}>
                <div className="h-full bg-gold rounded-full transition-all duration-500" style={{ width: `${(step / 5) * 100}%` }}></div>
              </div>
            </div>

            <h2 className="font-display text-2xl sm:text-3xl text-charcoal mb-5" data-testid="finder-question-title">{question.title}</h2>

            <div className="space-y-2.5" role={question.multi ? 'group' : 'radiogroup'} aria-label={question.title}>
              {question.options.map((opt) => {
                const isSelected = question.multi ? answers.formats.includes(opt.id) : answers[question.key] === opt.id;
                return (
                  <button
                    key={String(opt.id)}
                    type="button"
                    role={question.multi ? 'checkbox' : 'radio'}
                    aria-checked={isSelected}
                    onClick={() => (question.multi ? toggleFormat(opt.id) : selectSingle(question, opt.id))}
                    data-testid={`finder-option-${opt.id === null ? 'surprise' : opt.id}`}
                    className={`w-full flex items-center justify-between gap-3 text-left rounded-2xl border px-5 py-3.5 min-h-[56px] transition-all duration-200 active:scale-[0.99]
                      ${isSelected ? 'border-soil bg-soil text-cream shadow-sm' : 'border-cream3 bg-white text-charcoal hover:border-gold hover:bg-cream2'}`}
                  >
                    <span>
                      <span className="block text-sm font-medium">{opt.label}</span>
                      <span className={`block text-xs mt-0.5 ${isSelected ? 'text-cream/70' : 'text-ink/70'}`}>{opt.helper}</span>
                    </span>
                    {isSelected && <Check className="w-4 h-4 flex-shrink-0 text-gold" />}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex items-center justify-between gap-3">
              {question.skippable ? (
                <button
                  type="button"
                  onClick={() => skip(question)}
                  data-testid="finder-skip-btn"
                  className="text-xs uppercase tracking-[0.1em] text-ink hover:text-charcoal underline underline-offset-4 transition-colors min-h-[44px]"
                >
                  Not sure — show me anything
                </button>
              ) : <span></span>}
              {question.multi && (
                <button
                  type="button"
                  onClick={() => finish(answers)}
                  data-testid="finder-see-match-btn"
                  className="inline-flex items-center gap-2.5 min-h-[50px] rounded-full bg-gold text-charcoal hover:bg-[#d4ad57] active:scale-[0.98] font-bold text-xs tracking-[0.08em] uppercase px-8 transition-all duration-300"
                >
                  See my match <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Loading */}
        {step === 6 && (
          <div className="my-auto text-center animate-in fade-in duration-300" data-testid="finder-loading">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-soil mx-auto mb-5"></div>
            <p className="font-display text-2xl text-charcoal mb-1">Finding your grain…</p>
            <p className="text-sm text-ink" aria-live="polite">Matching against {GRAINS.length} grains from our Telangana farms</p>
          </div>
        )}
      </div>
    </div>
  );
}
