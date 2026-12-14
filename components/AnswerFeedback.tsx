"use client";
export function AnswerFeedback({ correct, answer, onContinue }: { correct: boolean; answer: string; onContinue: () => void }) {
 return <div className={`answer-feedback ${correct ? 'feedback-correct' : 'feedback-wrong'}`} role="status" aria-live="polite"><strong>{correct ? '对了！' : '错了！'}</strong>{!correct && <p>正确答案：{answer}</p>}<button type="button" className="ugly-button" onClick={onContinue}>继续 ▶</button></div>;
}
