'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import {
  SELECTOR_QUESTIONS,
  recommendHiringModel,
  type HiringModelAnswers,
} from '@/lib/hiring-model-selector';

type PartialAnswers = Partial<HiringModelAnswers>;

function Arrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
    >
      <path d="M2 12h19m-8-8 8 8-8 8" />
    </svg>
  );
}

export default function HiringModelSelector() {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<PartialAnswers>({});
  const headingRef = useRef<HTMLLegendElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const isComplete =
    stepIndex >= SELECTOR_QUESTIONS.length &&
    answers.need &&
    answers.duration &&
    answers.evaluateFirst;

  const currentQuestion = !isComplete ? SELECTOR_QUESTIONS[stepIndex] : null;
  const recommendation = isComplete
    ? recommendHiringModel(answers as HiringModelAnswers)
    : null;

  function selectOption(questionId: keyof HiringModelAnswers, value: string) {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  }

  function goNext() {
    if (!currentQuestion) return;
    const chosen = answers[currentQuestion.id];
    if (!chosen) return;
    const nextIndex = stepIndex + 1;
    setStepIndex(nextIndex);
    requestAnimationFrame(() => {
      if (nextIndex >= SELECTOR_QUESTIONS.length) {
        resultRef.current?.focus();
      } else {
        headingRef.current?.focus();
      }
    });
  }

  function goBack() {
    if (stepIndex === 0) return;
    setStepIndex(prev => prev - 1);
    requestAnimationFrame(() => headingRef.current?.focus());
  }

  function restart() {
    setAnswers({});
    setStepIndex(0);
    requestAnimationFrame(() => headingRef.current?.focus());
  }

  const progress = isComplete
    ? 100
    : Math.round(((stepIndex + 1) / SELECTOR_QUESTIONS.length) * 100);

  return (
    <section
      id="hiring-selector"
      className="selector-section"
      aria-labelledby="selector-title"
    >
      <div className="frame selector-grid">
        <div className="selector-intro">
          <h2 id="selector-title">Which hiring model fits your needs?</h2>
          <p>
            Answer three questions to see which option fits the job. You won’t need to share any personal details.
          </p>
          <p className="selector-disclaimer">
            Your result is a starting point. Confirm terms with your recruiter.
          </p>
        </div>

        <div className="selector-workspace">
          <div className="selector-progress-wrap">
            <span className="selector-step-label">
              {isComplete
                ? 'Recommendation'
                : `Question ${stepIndex + 1} of ${SELECTOR_QUESTIONS.length}`}
            </span>
            <div className="selector-progress-track" aria-hidden="true">
              <div
                className="selector-progress-bar"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {!isComplete && currentQuestion && (
            <div className="selector-panel">
              <fieldset className="selector-fieldset">
                <legend
                  ref={headingRef}
                  tabIndex={-1}
                  className="selector-question"
                >
                  {currentQuestion.prompt}
                </legend>
                <div className="selector-options">
                  {currentQuestion.options.map(option => {
                    const selected =
                      answers[currentQuestion.id] === option.value;
                    const inputId = `selector-${currentQuestion.id}-${option.value}`;
                    return (
                      <label
                        key={option.value}
                        htmlFor={inputId}
                        className={
                          selected
                            ? 'selector-option is-selected'
                            : 'selector-option'
                        }
                      >
                        <input
                          id={inputId}
                          type="radio"
                          name={currentQuestion.id}
                          value={option.value}
                          checked={selected}
                          onChange={() =>
                            selectOption(currentQuestion.id, option.value)
                          }
                        />
                        <span className="selector-option-dot" aria-hidden="true" />
                        <span className="selector-option-label">
                          {option.label}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div className="selector-controls">
                <button
                  type="button"
                  className="button primary selector-next"
                  disabled={!answers[currentQuestion.id]}
                  onClick={goNext}
                >
                  {stepIndex === SELECTOR_QUESTIONS.length - 1
                    ? 'See recommendation'
                    : 'Next question'}{' '}
                  <Arrow />
                </button>
                {stepIndex > 0 && (
                  <button
                    type="button"
                    className="selector-text-action"
                    onClick={goBack}
                  >
                    ← Back
                  </button>
                )}
              </div>
            </div>
          )}

          {isComplete && recommendation && (
            <div
              ref={resultRef}
              className="selector-result"
              role="region"
              aria-live="polite"
              aria-labelledby="selector-result-heading"
              tabIndex={-1}
            >
              <p className="selector-result-kicker">
                {recommendation.reasonTag === 'clear-match'
                  ? 'Suggested hiring model'
                  : 'Recommended next step'}
              </p>
              <h3 id="selector-result-heading">{recommendation.title}</h3>
              <p className="selector-result-copy">
                {recommendation.explanation}
              </p>

              <dl className="selector-summary">
                {SELECTOR_QUESTIONS.map(q => {
                  const chosenVal = answers[q.id];
                  const option = q.options.find(o => o.value === chosenVal);
                  return (
                    <div key={q.id}>
                      <dt>{q.prompt}</dt>
                      <dd>{option?.label ?? '—'}</dd>
                    </div>
                  );
                })}
              </dl>

              <div className="selector-result-actions">
                {recommendation.serviceHref && (
                  <Link
                    href={recommendation.serviceHref}
                    className="button primary"
                  >
                    Explore this service <Arrow />
                  </Link>
                )}
                <Link
                  href={recommendation.key === 'discuss'
                    ? '/employers#inquiry'
                    : `/employers?model=${recommendation.key}#inquiry`}
                  className={
                    recommendation.serviceHref
                      ? 'button outline-dark'
                      : 'button primary'
                  }
                >
                  Share requirements <Arrow />
                </Link>
              </div>

              <div className="selector-result-meta">
                <button
                  type="button"
                  className="selector-text-action"
                  onClick={goBack}
                >
                  ← Change last answer
                </button>
                <button
                  type="button"
                  className="selector-text-action"
                  onClick={restart}
                >
                  Start again
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
