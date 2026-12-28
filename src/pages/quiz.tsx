import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, XCircle } from 'lucide-react';
import { useQuiz, useSubmitQuizAttempt } from '@/hooks/queries';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { QuizAttempt } from '@/types';

export default function QuizPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: quiz, isLoading } = useQuiz(id ?? '');
  const submitMutation = useSubmitQuizAttempt();

  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<QuizAttempt | null>(null);

  if (isLoading || !quiz) return <LoadingSpinner text="Loading quiz..." />;

  const question = quiz.questions[current]!;
  const isLast = current === quiz.questions.length - 1;
  const isAnswered = answers[current] !== undefined;

  const selectAnswer = (index: number) => {
    if (isAnswered) return;
    const next = [...answers];
    next[current] = index;
    setAnswers(next);
  };

  const handleNext = () => {
    if (isLast) {
      submitMutation.mutate(
        { quizId: quiz.id, answers },
        { onSuccess: (attempt) => setResult(attempt) },
      );
    } else {
      setCurrent(current + 1);
    }
  };

  // Show result
  if (result) {
    const pct = Math.round((result.score / result.totalPoints) * 100);
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto mb-2">
              {result.passed ? (
                <CheckCircle className="h-16 w-16 text-safe" />
              ) : (
                <XCircle className="h-16 w-16 text-critical" />
              )}
            </div>
            <CardTitle>{result.passed ? 'Congratulations!' : 'Better luck next time'}</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-2">
            <p className="text-4xl font-bold">{pct}%</p>
            <p className="text-muted-foreground">
              {result.score} / {result.totalPoints} points
            </p>
            <Badge variant={result.passed ? 'safe' : 'critical'}>
              {result.passed ? 'PASSED' : 'FAILED'}
            </Badge>
          </CardContent>
          <CardFooter className="justify-center gap-3">
            <Button variant="outline" onClick={() => navigate('/quizzes')}>
              Back to Quizzes
            </Button>
            <Button onClick={() => navigate('/leaderboard')}>Leaderboard</Button>
          </CardFooter>
        </Card>

        {/* Review answers */}
        <div className="space-y-3">
          <h3 className="text-lg font-semibold">Review Answers</h3>
          {quiz.questions.map((q, qi) => (
            <Card key={q.id}>
              <CardContent className="pt-4 space-y-2">
                <p className="text-sm font-medium">
                  {qi + 1}. {q.text}
                </p>
                <div className="space-y-1">
                  {q.options.map((opt, oi) => {
                    const isCorrect = oi === q.correctIndex;
                    const isChosen = result.answers[qi] === oi;
                    return (
                      <div
                        key={oi}
                        className={cn('rounded-md border p-2 text-sm', {
                          'border-safe bg-safe/10': isCorrect,
                          'border-critical bg-critical/10': isChosen && !isCorrect,
                        })}
                      >
                        {opt}
                        {isCorrect && <span className="ml-2 text-safe font-medium">(Correct)</span>}
                        {isChosen && !isCorrect && <span className="ml-2 text-critical font-medium">(Your answer)</span>}
                      </div>
                    );
                  })}
                </div>
                <p className="text-xs text-muted-foreground italic">{q.explanation}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Quiz in progress
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Button variant="ghost" onClick={() => navigate('/quizzes')} className="gap-2">
        <ArrowLeft className="h-4 w-4" /> Back to Quizzes
      </Button>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">{quiz.title}</CardTitle>
            <span className="text-sm text-muted-foreground">
              {current + 1} / {quiz.questions.length}
            </span>
          </div>
          {/* Progress bar */}
          <div className="h-2 overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full bg-primary transition-all"
              style={{ width: `${((current + 1) / quiz.questions.length) * 100}%` }}
            />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-base font-medium">{question.text}</p>
          <div className="space-y-2">
            {question.options.map((opt, i) => (
              <button
                key={i}
                onClick={() => selectAnswer(i)}
                className={cn(
                  'w-full rounded-md border p-3 text-left text-sm transition-colors',
                  answers[current] === i
                    ? 'border-primary bg-primary/10 font-medium'
                    : 'hover:bg-accent',
                  isAnswered && 'cursor-default',
                )}
                disabled={isAnswered}
                type="button"
              >
                <span className="mr-2 font-mono text-muted-foreground">{String.fromCharCode(65 + i)}.</span>
                {opt}
              </button>
            ))}
          </div>
        </CardContent>
        <CardFooter className="justify-end">
          <Button disabled={!isAnswered} onClick={handleNext} isLoading={submitMutation.isPending}>
            {isLast ? 'Submit Quiz' : 'Next Question'}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
