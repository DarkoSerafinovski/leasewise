"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { getApiErrorMessage } from "@/lib/api-error";
import { useSaveRiskQuiz } from "../hooks/useRiskProfile";
import { RISK_QUESTIONS, type RiskQuizAnswers } from "../risk-quiz";
import type { InvestmentProfile } from "../types/investment-profile";

/** Upitnik o riziku, pitanje po pitanje; posle poslednjeg se odmah čuva. */
export function RiskQuiz({
  onDone,
}: {
  onDone: (profile: InvestmentProfile) => void;
}) {
  const save = useSaveRiskQuiz();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<RiskQuizAnswers>>({});
  const questionRef = useRef<HTMLHeadingElement>(null);
  const question = RISK_QUESTIONS[step];

  useEffect(() => {
    // Čitač ekrana posle odgovora pročita novo pitanje.
    if (step > 0) questionRef.current?.focus();
  }, [step]);

  const submit = (complete: Partial<RiskQuizAnswers>) =>
    save.mutate(complete as RiskQuizAnswers, { onSuccess: onDone });

  const handleAnswer = (value: number) => {
    const next = { ...answers, [question.name]: value };
    setAnswers(next);
    if (step < RISK_QUESTIONS.length - 1) setStep(step + 1);
    else submit(next);
  };

  return (
    <div>
      <div className="flex gap-1.5" aria-hidden="true">
        {RISK_QUESTIONS.map(({ name }, index) => (
          <span
            key={name}
            className={`h-2 flex-1 ${index <= step ? "bg-primary" : "bg-accent-strong"}`}
          />
        ))}
      </div>
      <p className="mt-3 text-subtle">
        Pitanje {step + 1} od {RISK_QUESTIONS.length}
      </p>
      <h3
        ref={questionRef}
        tabIndex={-1}
        className="mt-1 max-w-[30ch] text-2xl leading-tight font-extrabold tracking-tight text-balance outline-none sm:text-3xl"
      >
        {question.text}
      </h3>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {question.options.map((option, value) => (
          <button
            key={option}
            type="button"
            disabled={save.isPending}
            aria-pressed={answers[question.name] === value}
            onClick={() => handleAnswer(value)}
            className="min-h-16 cursor-pointer border-2 border-foreground p-4 text-left text-lg font-semibold hover:bg-primary hover:text-primary-foreground disabled:opacity-60 aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          >
            {option}
          </button>
        ))}
      </div>

      {save.error && (
        <p role="alert" className="mt-5 font-semibold text-danger">
          {getApiErrorMessage(save.error, "Odgovori nisu sačuvani.")} Izaberite
          odgovor ponovo.
        </p>
      )}
      {step > 0 && (
        <Button
          variant="outline"
          className="mt-5"
          disabled={save.isPending}
          onClick={() => setStep(step - 1)}
        >
          Prethodno pitanje
        </Button>
      )}
    </div>
  );
}
