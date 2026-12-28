import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2, GraduationCap } from 'lucide-react';
import { quizCreateSchema, type QuizCreateFormData } from '@/lib/validators';
import { useQuizzes, useCreateQuiz, useDeleteQuiz } from '@/hooks/queries';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { EmptyState } from '@/components/shared/empty-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { formatDate } from '@/lib/utils';
import type { QuizDifficulty } from '@/types';

const diffColors: Record<QuizDifficulty, 'safe' | 'medium' | 'critical'> = {
  EASY: 'safe',
  MEDIUM: 'medium',
  HARD: 'critical',
};

export default function QuizManagementPage() {
  const { data: quizzes, isLoading } = useQuizzes();
  const createQuiz = useCreateQuiz();
  const deleteQuiz = useDeleteQuiz();
  const [showCreate, setShowCreate] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<QuizCreateFormData>({
    resolver: zodResolver(quizCreateSchema),
    defaultValues: { difficulty: 'EASY' },
  });

  const onSubmit = (data: QuizCreateFormData) => {
    createQuiz.mutate(data, {
      onSuccess: () => {
        setShowCreate(false);
        reset();
      },
    });
  };

  if (isLoading) return <LoadingSpinner text="Loading quizzes..." />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Quiz Management</h1>
          <p className="text-muted-foreground">Create and manage awareness quizzes</p>
        </div>
        <Button onClick={() => setShowCreate(true)} className="gap-2">
          <Plus className="h-4 w-4" /> Create Quiz
        </Button>
      </div>

      {!quizzes || quizzes.length === 0 ? (
        <EmptyState
          icon={<GraduationCap className="h-12 w-12" />}
          title="No quizzes created"
          action={<Button onClick={() => setShowCreate(true)}>Create First Quiz</Button>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {quizzes.map((quiz) => (
            <Card key={quiz.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <Badge variant={diffColors[quiz.difficulty]}>{quiz.difficulty}</Badge>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      if (window.confirm(`Delete "${quiz.title}"?`)) deleteQuiz.mutate(quiz.id);
                    }}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
                <CardTitle className="text-lg">{quiz.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{quiz.description}</p>
                <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                  <span>{quiz.questionCount} questions</span>
                  <span>{formatDate(quiz.createdAt)}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create dialog */}
      <Dialog open={showCreate} onClose={() => setShowCreate(false)}>
        <DialogHeader>
          <DialogTitle>Create Quiz</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Title</label>
            <Input placeholder="Quiz title" error={errors.title?.message} {...register('title')} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Description</label>
            <Textarea placeholder="Quiz description" error={errors.description?.message} {...register('description')} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Difficulty</label>
            <Select
              {...register('difficulty')}
              options={[
                { value: 'EASY', label: 'Easy' },
                { value: 'MEDIUM', label: 'Medium' },
                { value: 'HARD', label: 'Hard' },
              ]}
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button type="submit" isLoading={createQuiz.isPending}>Create</Button>
          </DialogFooter>
        </form>
      </Dialog>
    </div>
  );
}
