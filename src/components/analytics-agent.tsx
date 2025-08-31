'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import { turnoverData } from '@/lib/data';
import { answerAnalyticsQuestion, AnswerAnalyticsQuestionOutput } from '@/ai/flows/answer-analytics-question';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2, Sparkles, MessageCircleQuestion } from 'lucide-react';
import type { MenuItem, Table } from '@/lib/types';

export function AnalyticsAgent() {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<AnswerAnalyticsQuestionOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [restaurantData, setRestaurantData] = useState<string>('');
  const [dataLoading, setDataLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    async function fetchData() {
      try {
        const tablesSnapshot = await getDocs(collection(db, 'tables'));
        const tables = tablesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Table[];
        
        const menuItemsSnapshot = await getDocs(collection(db, 'menuItems'));
        const menuItems = menuItemsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as MenuItem[];
        
        const allData = {
            tables,
            menuItems,
            turnoverData,
        };

        setRestaurantData(JSON.stringify(allData));
      } catch (error) {
        console.error("Error fetching restaurant data: ", error);
        toast({
            title: 'Error',
            description: 'Could not load the necessary data for analytics.',
            variant: 'destructive'
        });
      } finally {
        setDataLoading(false);
      }
    }
    fetchData();
  }, [toast]);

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
            disabled={loading || dataLoading}
          />
          <Button onClick={handleAsk} disabled={loading || dataLoading}>
            {loading ? <Loader2 className="animate-spin" /> : 'Ask'}
          </Button>
        </div>
        <div className="mt-4 min-h-[10rem]">
          {dataLoading ? (
             <div className="flex items-center justify-center h-full">
              <Loader2 className="w-12 h-12 animate-spin text-muted-foreground" />
              <p className="ml-4 text-muted-foreground">Loading restaurant data...</p>
            </div>
          ) : loading ? (
            <div className="flex items-center justify-center h-full">
              <Loader2 className="w-12 h-12 animate-spin text-accent" />
            </div>
          ) : result ? (
            <div
              className="prose prose-sm dark:prose-invert max-w-full p-4 bg-secondary rounded-md"
              dangerouslySetInnerHTML={{ __html: result.answer }}
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8 bg-secondary rounded-md">
              <MessageCircleQuestion className="w-12 h-12 mb-4" />
              <p>Your analytics results will appear here.</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
