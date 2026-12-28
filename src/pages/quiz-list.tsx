import { useNavigate } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { useQuizzes } from '@/hooks/queries';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { EmptyState } from '@/components/shared/empty-state';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { QuizDifficulty } from '@/types';

const diffColors: Record<QuizDifficulty, 'safe' | 'medium' | 'critical'> = {
  EASY: 'safe',
  MEDIUM: 'medium',
  HARD: 'critical',
};

export default function QuizListPage() {
  const { data: quizzes, isLoading } = useQuizzes();
  const navigate = useNavigate();

  if (isLoading) return <LoadingSpinner text="Loading quizzes..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Quizzes</h1>
        <p className="text-muted-foreground">Test your phishing awareness knowledge</p>
      </div>

      {!quizzes || quizzes.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-12 w-12" />}
          title="No quizzes available"
          description="Check back later for new quizzes."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {quizzes.map((quiz) => (
            <Card key={quiz.id} className="flex flex-col">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <Badge variant={diffColors[quiz.difficulty]}>{quiz.difficulty}</Badge>
                  <span className="text-xs text-muted-foreground">{quiz.questionCount} questions</span>
                </div>
                <CardTitle className="mt-2 text-lg">{quiz.title}</CardTitle>
                <CardDescription>{quiz.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1" />
              <CardFooter>
                <Button className="w-full" onClick={() => navigate(`/quizzes/${quiz.id}`)}>
                  Start Quiz
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
