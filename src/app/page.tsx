'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { generateCommandsAction } from '@/app/actions';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { CopyButton } from '@/components/copy-button';

const formSchema = z.object({
  goal: z
    .string()
    .min(10, {
      message: 'Your goal must be at least 10 characters.',
    })
    .max(500, {
      message: 'Your goal must be less than 500 characters.',
    }),
});

type GenerateResult = {
  srlCommands: string;
  explanation: string;
};

export default function Home() {
  const [result, setResult] = useState<GenerateResult | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      goal: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    const response = await generateCommandsAction(values.goal);
    setLoading(false);

    if (response.error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: response.error,
      });
    } else if (response.data) {
      if (!response.data.srlCommands && !response.data.explanation) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description:
            'The AI failed to generate a valid response. Please try rephrasing your goal.',
        });
      } else {
        setResult(response.data);
      }
    }
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <main className="flex-1 container mx-auto px-4 py-8 md:py-12">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl font-headline">
            SRL Freemantaur
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Transform your communication goals into structured commands for any AI assistant.
          </p>
        </div>

        <Card className="max-w-3xl mx-auto mt-10 shadow-lg">
          <CardHeader>
            <CardTitle>What is your goal?</CardTitle>
            <CardDescription>
              Describe what you want your AI assistant to do (e.g., &quot;help me write concise executive summaries&quot;).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
              >
                <FormField
                  control={form.control}
                  name="goal"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Textarea
                          placeholder="I want my AI to..."
                          className="resize-none"
                          rows={4}
                          {...field}
                          disabled={loading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="mr-2 h-4 w-4" />
                  )}
                  Generate Commands
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        {(loading || result) && (
          <div className="mt-12">
            {loading ? (
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                <Card className="shadow-lg">
                  <CardHeader>
                    <Skeleton className="h-7 w-3/4" />
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Skeleton className="h-24 w-full" />
                    <Skeleton className="h-16 w-full" />
                  </CardContent>
                </Card>
                <Card className="shadow-lg">
                  <CardHeader>
                    <Skeleton className="h-7 w-3/4" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-24 w-full" />
                  </CardContent>
                  <CardFooter>
                    <Skeleton className="h-10 w-44" />
                  </CardFooter>
                </Card>
              </div>
            ) : (
              result && (
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 animate-in fade-in-0 zoom-in-95">
                  <Card className="shadow-lg">
                    <CardHeader>
                      <CardTitle>Your Generated SRL Commands</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <pre className="bg-muted p-4 rounded-md text-muted-foreground overflow-x-auto">
                        <code className="font-code text-sm">
                          {result.srlCommands}
                        </code>
                      </pre>
                      <div>
                        <h4 className="font-semibold text-foreground">Explanation</h4>
                        <p className="mt-2 text-muted-foreground">
                          {result.explanation}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="shadow-lg">
                    <CardHeader>
                      <CardTitle>Your Copy-Ready AI Setup</CardTitle>
                      <CardDescription>
                        Paste this into any chatbot before your conversation.
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <pre className="bg-muted p-4 rounded-md text-muted-foreground overflow-x-auto">
                        <code className="font-code text-sm">
                          {result.srlCommands}
                        </code>
                      </pre>
                    </CardContent>
                    <CardFooter>
                      <CopyButton textToCopy={result.srlCommands} />
                    </CardFooter>
                  </Card>
                </div>
              )
            )}
          </div>
        )}
      </main>
    </div>
  );
}
