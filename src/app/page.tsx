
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
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal } from 'lucide-react';
import { PrintCommandsButton } from '@/components/print-commands-button';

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
  crlCommands: string;
  aiExplanation: string;
  userExplanation: string;
  recommendedModel: string;
  reason: string;
};

export default function Home() {
  const [result, setResult] = useState<GenerateResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [filteredMessage, setFilteredMessage] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      goal: '',
    },
  });

  // Client-side filter to check for restatements
  const isRestatement = (command: string, userGoal: string): boolean => {
    const normalize = (s: string) => s.toLowerCase().replace(/[^\w\s]/g, '').trim();
    const cmd = normalize(command);
    const goal = normalize(userGoal);
    
    if (!goal) return false;

    const goalWords = goal.split(/\s+/).filter(w => w.length > 3);
    if (goalWords.length === 0) return false;

    let matches = 0;
    for (const w of goalWords) {
      if (cmd.includes(w)) {
        matches++;
      }
    }
    return (matches / goalWords.length) > 0.6; // >60% overlap
  }

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setLoading(true);
    setResult(null);
    setFilteredMessage(null);
    const response = await generateCommandsAction(values.goal);
    setLoading(false);

    if (response.error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: response.error,
      });
    } else if (response.data) {
      if (!response.data.crlCommands && !response.data.aiExplanation) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'The AI failed to generate a valid response. Please try rephrasing your goal.',
        });
      } else {
        // We run the filter again on the client to check if we should show a message
        const originalCommands = response.data.crlCommands.split('\n').filter(c => c.trim() !== '');
        const filteredCommands = originalCommands.filter(cmd => !isRestatement(cmd, values.goal));
        
        if(originalCommands.length > filteredCommands.length) {
            setFilteredMessage("We removed one or more commands that just repeated your goal to ensure they are actionable.");
        }
        
        setResult({
            ...response.data,
            crlCommands: filteredCommands.join('\n')
        });
      }
    }
  }

  const copyReadyText = result ? `${result.crlCommands}\n\n${result.aiExplanation}` : '';

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <main className="flex-1 container mx-auto px-4 py-8 md:py-12">
        <div className="text-center mb-10 max-w-4xl mx-auto">
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4 font-headline">CRL Studio</h1>
          <p className="text-lg text-muted-foreground">
            Save <span className="text-primary font-semibold">50%</span> of your time while chatting with your AI chatbot.<br />
            Increase <span className="text-primary font-semibold">efficiency</span>, <span className="text-primary font-semibold">speed</span> and <span className="text-primary font-semibold">ease</span> in AI communication towards your goals.<br />
            Generate a new set of <span className="text-primary font-semibold">commands</span> for every conversation goal — and make your AI work smarter for you.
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
                    <Skeleton className="h-40 w-full" />
                  </CardContent>
                  <CardFooter>
                    <Skeleton className="h-10 w-44" />
                  </CardFooter>
                </Card>
                <div className="lg:col-span-2">
                    <Card className="shadow-lg mt-8">
                        <CardHeader>
                           <Skeleton className="h-7 w-1/2" />
                        </CardHeader>
                        <CardContent>
                            <Skeleton className="h-10 w-3/4" />
                        </CardContent>
                    </Card>
                </div>
              </div>
            ) : (
              result && (
                <div className="animate-in fade-in-0 zoom-in-95">
                    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                        <Card className="shadow-lg">
                            <CardHeader>
                            <CardTitle>Your Generated CRL Commands</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                            {filteredMessage && (
                                <Alert>
                                <Terminal className="h-4 w-4" />
                                <AlertTitle>Heads up!</AlertTitle>
                                <AlertDescription>
                                    {filteredMessage}
                                </AlertDescription>
                                </Alert>
                            )}
                            <pre className="bg-muted p-4 rounded-md text-muted-foreground overflow-x-auto">
                                <code className="font-code text-sm">
                                {result.crlCommands}
                                </code>
                            </pre>
                            <div>
                                <h4 className="font-semibold text-foreground">Why these commands help</h4>
                                <p className="mt-2 text-muted-foreground text-sm">
                                {result.userExplanation}
                                </p>
                            </div>
                            </CardContent>
                             <CardFooter>
                                <PrintCommandsButton 
                                    crlCommands={result.crlCommands} 
                                    userExplanation={result.userExplanation} 
                                />
                            </CardFooter>
                        </Card>
                        <Card className="shadow-lg">
                            <CardHeader>
                            <CardTitle>Your Copy-Ready AI Setup</CardTitle>
                            <CardDescription>
                                Paste this into any chatbot before your conversation.
                            </CardDescription>
                            </Header>
                            <CardContent>
                            <pre className="bg-muted p-4 rounded-md text-muted-foreground overflow-x-auto text-wrap">
                                <code className="font-code text-sm">
                                {copyReadyText}
                                </code>
                            </pre>
                            </CardContent>
                            <CardFooter>
                            <CopyButton textToCopy={copyReadyText} />
                            </CardFooter>
                        </Card>
                    </div>

                    {result.recommendedModel && result.reason && (
                         <Card className="shadow-lg mt-8 lg:col-span-2">
                            <CardHeader>
                                <CardTitle>Recommended Chatbot for Your Goal</CardTitle>
                            </Header>
                            <CardContent>
                                <p className="text-foreground">
                                    <span className="font-bold">{result.recommendedModel}</span> &mdash; {result.reason}
                                </p>
                            </CardContent>
                        </Card>
                    )}
                </div>
              )
            )}
          </div>
        )}
      </main>
    </div>
  );
}
