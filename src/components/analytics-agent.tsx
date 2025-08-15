'use client';

import { useState } from 'react';
import { initialTables, menuItems, turnoverData } from '@/lib/data';
import { answerAnalyticsQuestion, AnswerAnalyticsQuestionOutput } from '@/ai/flows/answer-analytics-question';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2, Sparkles, MessageSquareQuestion } from 'lucide-react';

export function AnalyticsAgent() {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<AnswerAnalyticsQuestionOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleAsk = async () => {
    if (!query) {
      toast({
        title: 'Please enter a question.',
        variant: 'destructive',
      });
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const restaurantData = JSON.stringify({
        tables: initialTables,
        menuItems,
        turnoverData,
      });

      const output = await answerAnalyticsQuestion({ query, restaurantData });
      setResult(output);
    } catch (error) {
      console.error(error);
      toast({
        title: 'Analysis Failed',
        description: 'An error occurred while generating the answer.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="text-accent" />
          Ask Dine-AI
        </CardTitle>
        <CardDescription>
          Ask questions about your restaurant's performance in plain English. For example, "Which are the most popular menu items?" or "What are our peak hours?".
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex gap-2">
          <Input
            placeholder="e.g., Which day has the highest table turnover?"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
            disabled={loading}
          />
          <Button onClick={handleAsk} disabled={loading}>
            {loading ? <Loader2 className="animate-spin" /> : 'Ask'}
          </Button>
        </div>
        <div className="mt-4 min-h-[10rem]">
          {loading && (
            <div className="flex items-center justify-center h-full">
              <Loader2 className="w-12 h-12 animate-spin text-accent" />
            </div>
          )}
          {result ? (
            <div
              className="prose prose-sm dark:prose-invert max-w-full p-4 bg-secondary rounded-md"
              dangerouslySetInnerHTML={{ __html: result.answer }}
            />
          ) : (
            !loading && (
              <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8 bg-secondary rounded-md">
                <MessageSquareQuestion className="w-12 h-12 mb-4" />
                <p>Your analytics results will appear here.</p>
              </div>
            )
          )}
        </div>
      </CardContent>
    </Card>
  );
}
