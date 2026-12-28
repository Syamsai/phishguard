import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Search, ExternalLink, ShieldCheck, ShieldAlert } from 'lucide-react';
import { urlAnalysisSchema, type UrlAnalysisFormData } from '@/lib/validators';
import { useAnalyzeUrl } from '@/hooks/queries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { RiskBadge } from '@/components/shared/risk-badge';
import { SignalList } from '@/components/shared/signal-list';
import type { AnalysisResult } from '@/types';
import { cn, RISK_BORDER_COLORS, RISK_TEXT_COLORS } from '@/lib/utils';

export default function AnalyzePage() {
  const analyzeMutation = useAnalyzeUrl();
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UrlAnalysisFormData>({
    resolver: zodResolver(urlAnalysisSchema),
  });

  const onSubmit = (data: UrlAnalysisFormData) => {
    setResult(null);
    analyzeMutation.mutate(data.url, {
      onSuccess: (res) => setResult(res),
    });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Analyze URL</h1>
        <p className="text-muted-foreground">Enter a URL to check for phishing indicators</p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit(onSubmit)} className="flex gap-3">
            <div className="flex-1">
              <Label htmlFor="url" className="sr-only">URL</Label>
              <Input
                id="url"
                placeholder="https://example.com/suspicious-page"
                error={errors.url?.message}
                {...register('url')}
              />
            </div>
            <Button type="submit" isLoading={analyzeMutation.isPending}>
              <Search className="h-4 w-4" />
              Analyze
            </Button>
          </form>
        </CardContent>
      </Card>

      {analyzeMutation.isError && (
        <div className="rounded-md bg-destructive/10 p-4 text-sm text-destructive">
          {analyzeMutation.error instanceof Error ? analyzeMutation.error.message : 'Analysis failed'}
        </div>
      )}

      {result && (
        <Card className={cn('border-2', RISK_BORDER_COLORS[result.riskLabel])}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {result.riskScore < 30 ? (
                  <ShieldCheck className="h-8 w-8 text-safe" />
                ) : (
                  <ShieldAlert className={cn('h-8 w-8', RISK_TEXT_COLORS[result.riskLabel])} />
                )}
                <div>
                  <CardTitle className="text-lg">Analysis Result</CardTitle>
                  <CardDescription className="flex items-center gap-1 font-mono text-xs">
                    {result.submission.inputUrl}
                    <ExternalLink className="h-3 w-3" />
                  </CardDescription>
                </div>
              </div>
              <RiskBadge risk={result.riskLabel} />
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Score gauge */}
            <div className="text-center">
              <div className={cn('text-5xl font-bold', RISK_TEXT_COLORS[result.riskLabel])}>
                {result.riskScore}
              </div>
              <p className="text-sm text-muted-foreground">Risk Score (0-100)</p>
              <div className="mx-auto mt-2 h-3 max-w-xs overflow-hidden rounded-full bg-secondary">
                <div
                  className={cn('h-full rounded-full transition-all', {
                    'bg-safe': result.riskScore < 20,
                    'bg-low': result.riskScore >= 20 && result.riskScore < 40,
                    'bg-medium': result.riskScore >= 40 && result.riskScore < 60,
                    'bg-high': result.riskScore >= 60 && result.riskScore < 80,
                    'bg-critical': result.riskScore >= 80,
                  })}
                  style={{ width: `${result.riskScore}%` }}
                />
              </div>
            </div>

            {/* Signals */}
            <div>
              <h3 className="mb-3 text-sm font-semibold">Detected Signals ({result.signals.length})</h3>
              <SignalList signals={result.signals} />
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
