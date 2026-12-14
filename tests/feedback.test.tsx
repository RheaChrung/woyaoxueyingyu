import { describe, it, expect, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { AnswerFeedback } from '@/components/AnswerFeedback';
describe('answer feedback', () => {
 it('shows correct feedback', () => { render(<AnswerFeedback correct answer="比特币" onContinue={vi.fn()}/>); expect(screen.getByText('对了！')).toBeTruthy(); cleanup(); });
 it('shows the correct answer after a mistake', () => { render(<AnswerFeedback correct={false} answer="比特币" onContinue={vi.fn()}/>); expect(screen.getByText('错了！')).toBeTruthy(); expect(screen.getByText('正确答案：比特币')).toBeTruthy(); cleanup(); });
});
