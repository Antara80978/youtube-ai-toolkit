'use client';

import { useState, useTransition, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';

import { 
  Loader2, 
  Sparkles, 
  Clipboard, 
  Lightbulb, 
  Languages, 
  Volume2, 
  BookOpen, 
  BrainCircuit, 
  ExternalLink,
  ShieldCheck,
  FileText,
  RotateCcw,
  CheckCircle,
  XCircle,
  Brain,
  Copy,
  AlertCircle,
  HelpCircle,
  Info,
  Film,
  Smile,
  Flame,
  Tv,
  Utensils,
  Music,
  UserCheck
} from 'lucide-react';
import { handleGenerate, handleGenerateEntertainment, handleGenerateSceneImage, handleSolveQuestion } from './actions';
import { 
  InsightFormSchema, 
  type InsightFormValues, 
  type InsightResult, 
  type EntertainmentResult,
  type Language, 
  SUPPORTED_LANGUAGES, 
  type SolverResult 
} from './types';
import { cn } from '@/lib/utils';
import React from 'react';
import { InlineMath, BlockMath } from 'react-katex';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
const MermaidRenderer = ({ chartCode }: { chartCode: string }) => {
  const [svgHtml, setSvgHtml] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const idRef = useRef(`mermaid-${Math.floor(Math.random() * 1000000)}`);

  useEffect(() => {
    let isMounted = true;
    import('mermaid').then((mermaidMod) => {
      if (!isMounted) return;
      const mermaid = mermaidMod.default;
      mermaid.initialize({
        startOnLoad: false,
        theme: 'neutral',
        securityLevel: 'loose',
        flowchart: { useMaxWidth: true, htmlLabels: true }
      });
      
      let cleanChart = chartCode.replace(/```mermaid/g, '').replace(/```/g, '').trim();
      if (!cleanChart.startsWith('graph') && !cleanChart.startsWith('flowchart')) {
        cleanChart = `graph TD\n${cleanChart}`;
      } else {
        cleanChart = cleanChart.replace(/^(graph|flowchart)\s+(TD|LR|TB|BT|RL)/i, '$1 $2\n');
      }

      try {
        mermaid.render(idRef.current, cleanChart).then(({ svg }) => {
          if (isMounted) {
            setSvgHtml(svg);
            setError(false);
          }
        }).catch(() => {
          if (isMounted) setError(true);
        });
      } catch (err) {
        if (isMounted) setError(true);
      }
    }).catch(() => {
      if (isMounted) setError(true);
    });
    return () => {
      isMounted = false;
    };
  }, [chartCode]);

  if (error) {
    return (
      <div className="text-xs p-4 text-muted-foreground bg-slate-50 rounded-2xl border border-dashed">
        <pre className="text-[10px] bg-white p-2 rounded border overflow-x-auto">{chartCode}</pre>
      </div>
    );
  }

  if (!svgHtml) {
    return <div className="h-20 flex items-center justify-center text-xs text-muted-foreground animate-pulse">Building blueprint chart...</div>;
  }

  return (
    <div 
      className="overflow-auto max-w-full p-4 bg-white rounded-2xl border border-slate-100 flex justify-center max-h-72" 
      dangerouslySetInnerHTML={{ __html: svgHtml }} 
    />
  );
};

const SolverAnswerRenderer = ({ answer }: { answer: string }) => {
  const { toast } = useToast();
  const handleCopy = () => {
    navigator.clipboard.writeText(answer);
    toast({ title: "Copied", description: "Answer saved." });
  };

  return (
    <div className="space-y-4 w-full animate-in fade-in">
      <div className="flex justify-between items-center border-b pb-2">
        <Badge variant="outline" className="text-xs font-bold text-primary uppercase">Study Guide</Badge>
        <Button variant="ghost" size="sm" onClick={handleCopy} className="h-8 gap-2 bg-white text-xs text-slate-900 rounded-lg">
          <Copy className="h-3.5 w-3.5" /> Copy Answer
        </Button>
      </div>
      <div className="border rounded-2xl p-4 bg-white/95 text-slate-800 text-sm">
        <ReactMarkdown 
          remarkPlugins={[remarkGfm, remarkMath]}
          rehypePlugins={[rehypeKatex]}
          components={{
            p: ({ children }) => {const content = React.Children.toArray(children).join('');
              const parts = String(content).split(/(\$\$.*?\$\$|\$.*?\$)/gs);
              return (
                <p className="mb-3 font-medium">
                  {parts.map((part, i) => {
                    if (part.startsWith('$$') && part.endsWith('$$')) return <BlockMath key={i} math={part.slice(2, -2)} />;
                    if (part.startsWith('$') && part.endsWith('$')) return <InlineMath key={i} math={part.slice(1, -1)} />;
                    return part;
                  })}
                </p>
              );
            },
          }}
        >
          {answer}
        </ReactMarkdown>
      </div>
    </div>
  );
};

const QuizComponent = ({ quiz }: { quiz: InsightResult['quiz'] }) => {
  const [showQuiz, setShowQuiz] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  if (!showQuiz) {
    return (
      <Card className="rounded-3xl bg-white p-6 text-center border shadow-md">
        <HelpCircle className="h-6 w-6 text-primary mx-auto mb-2" />
        <h4 className="text-lg font-black text-slate-900">Knowledge Assessment</h4>
        <p className="text-xs text-slate-500 mb-4">Challenge your comprehension using direct test generation models.</p>
        <Button onClick={() => setShowQuiz(true)} className="rounded-full w-full h-11 font-bold">
          Take Mastery Quiz
        </Button>
      </Card>
    );
  }

  if (isFinished) {
    return (
      <Card className="text-center p-8 bg-primary text-white rounded-3xl">
        <h3 className="text-2xl font-black">Finished!</h3>
        <p className="text-sm mt-1">Score: {score} / {quiz.length}</p>
        <Button variant="secondary" className="mt-4 rounded-full" onClick={() => { setIsFinished(false); setCurrentQuestionIndex(0); setScore(0); setSelectedAnswer(null); }}>
          Retake Quiz
        </Button>
      </Card>
    );
  }

  const currentQuestion = quiz[currentQuestionIndex];

  return (
    <Card className="rounded-3xl bg-white border p-6">
      <div className="flex justify-between items-center mb-3">
        <Badge variant="outline">Q {currentQuestionIndex + 1} of {quiz.length}</Badge>
      </div>
      <h4 className="text-sm font-bold text-slate-900 mb-4">{currentQuestion.question}</h4>
      <div className="space-y-2">
        {currentQuestion.options.map((option, index) => {
          const isSelected = selectedAnswer === index;
          const isCorrect = index === currentQuestion.correct_answer;
          const showResult = selectedAnswer !== null;

          return (
            <button
              key={index}
              disabled={showResult}
              onClick={() => { setSelectedAnswer(index); if (index === currentQuestion.correct_answer) setScore(s => s + 1); }}
              className={cn(
                "w-full text-left p-3 rounded-xl border text-xs font-semibold transition-all flex items-center justify-between",
                !showResult && "hover:bg-slate-50 border-slate-200 bg-slate-50/50",
                showResult && isCorrect && "border-green-500 bg-green-50 text-green-900",
                showResult && isSelected && !isCorrect && "border-red-500 bg-red-50 text-red-900",
                showResult && !isSelected && !isCorrect && "opacity-50 border-slate-100"
              )}
            >
              <span>{option}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex justify-between items-center">
        <Button variant="ghost" size="sm" onClick={() => setShowQuiz(false)} className="text-xs">Close</Button>
        <Button disabled={selectedAnswer === null} size="sm" onClick={() => { if (currentQuestionIndex < quiz.length - 1) { setCurrentQuestionIndex(i => i + 1); setSelectedAnswer(null); } else { setIsFinished(true); } }}>
          {currentQuestionIndex === quiz.length - 1 ? "Complete" : "Next"}
        </Button>
      </div>
    </Card>
  );
};

export default function Home() {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [isSolvingPending, startSolvingTransition] = useTransition();
  const [isImagePending, startImageTransition] = useTransition();

  const [mode, setMode] = useState<'study' | 'entertainment'>('study');
  const [insights, setInsights] = useState<InsightResult | null>(null);
  const [entertainment, setEntertainment] = useState<EntertainmentResult | null>(null);
  const [solverResult, setSolverResult] = useState<SolverResult | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [errorState, setErrorState] = useState<string | null>(null);
  const [userQuestion, setUserQuestion] = useState('');

  const form = useForm<InsightFormValues>({
    resolver: zodResolver(InsightFormSchema),
    defaultValues: {
      transcript: '',
      language: 'English',
      mode: 'Study',
    },
  });

  const handleCopyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: 'Copied', description: `${label} saved to clipboard.` });
  };

  const handleSpeak = (text: string, lang: Language) => {
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    const langCodeMap: Record<Language, string> = {
      'English': 'en-US', 'Hindi': 'hi-IN', 'French': 'fr-FR', 'Marathi': 'mr-IN', 'Hinglish': 'en-IN', 'Marathi-English': 'en-IN',
    };
    utterance.lang = langCodeMap[lang] || 'en-US';
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const onSubmit = async (values: InsightFormValues) => {
    setInsights(null);
    setEntertainment(null);
    setSolverResult(null);
    setGeneratedImage(null);
    setErrorState(null);

    startTransition(async () => {
      try {
        if (mode === 'study') {
          const result = await handleGenerate(values);
          if ('error' in result) {
            setErrorState(result.error);
          } else {
            setInsights(result);
          }
        } else {
          const result = await handleGenerateEntertainment({
            transcript: values.transcript,
            language: values.language
          });
          if ('error' in result) {
            setErrorState(result.error);
          } else {
            setEntertainment(result);
          }
        }
      } catch (err: any) {
        setErrorState(err.message || 'Processing engine down.');
      }
    });
  };

  const triggerImageGeneration = (prompt: string) => {
    startImageTransition(async () => {
      const res = await handleGenerateSceneImage(prompt);
      if ('error' in res) {
        toast({ variant: 'destructive', title: 'Image Generation Fail', description: res.error });
      } else {
        setGeneratedImage(res.url);
      }
    });
  };

  const onSolveQuestion = () => {
    const rawText = insights?.transcript || entertainment?.transcript;
    if (!rawText || !userQuestion) return;
    setSolverResult(null);
    startSolvingTransition(async () => {
      const result = await handleSolveQuestion({ transcript: rawText, userQuestion });
      setSolverResult(result);
    });
  };

  return (
    <main className="flex min-h-screen flex-col items-center p-4 sm:p-12 bg-slate-50/60">
      <div className="w-full max-w-6xl space-y-8">
        <header className="text-center space-y-2">
          <h1 className="text-4xl font-black text-slate-900 tracking-tight flex items-center justify-center gap-2">
            <Sparkles className="text-primary h-8 w-8" /> GlobalVid <Badge className="text-sm px-2 bg-primary">Insights Pro</Badge>
          </h1>
          <p className="text-sm font-medium text-slate-500 max-w-lg mx-auto">
            High definition video analytics engine delivering academic synthesis and modern critique models.
          </p>
        </header>

        {/* Mode Selector Panel */}
        <div className="flex bg-slate-200/60 p-1.5 rounded-2xl max-w-sm mx-auto justify-stretch">
          <button 
            type="button"
            onClick={() => setMode('study')} 
            className={cn("flex-1 py-2 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-1.5", mode === 'study' ? "bg-white text-primary shadow-sm" : "text-slate-600 hover:text-slate-900")}
          >
            <BookOpen className="h-3.5 w-3.5" /> Study Professor
          </button>
          <button 
            type="button"
            onClick={() => setMode('entertainment')} 
            className={cn("flex-1 py-2 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-1.5", mode === 'entertainment' ? "bg-white text-accent shadow-sm" : "text-slate-600 hover:text-slate-900")}
          >
            <Film className="h-3.5 w-3.5" /> Media Critic
          </button>
        </div>

        <Form {...form}>
          <Card className="border shadow-xl rounded-3xl">
            <CardContent className="p-5">
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="transcript"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Textarea 
                          placeholder={`Paste media transcript text here for absolute ${mode === 'study' ? 'conceptual mapping' : 'vibe checks'}...`}
                          className="min-h-[160px] text-sm resize-none rounded-2xl bg-slate-50/50 focus:bg-white"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <FormField
                    control={form.control}
                    name="language"
                    render={({ field }) => (
                      <FormItem>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="h-11 rounded-xl bg-white font-bold text-xs">
                              <Languages className="h-3.5 w-3.5 text-primary mr-1" />
                              <SelectValue placeholder="Select Language" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="rounded-xl">
                            {SUPPORTED_LANGUAGES.map(lang => (
                              <SelectItem key={lang} value={lang} className="text-xs">{lang}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )}
                  />
                  <Button type="submit" disabled={isPending} className="sm:col-span-3 h-11 font-black text-sm rounded-xl bg-primary">
                    {isPending ? <Loader2 className="animate-spin h-4 w-4 mr-1" /> : <BrainCircuit className="h-4 w-4 mr-1" />}
                    {mode === 'study' ? 'Synthesize Study Blueprint' : 'Execute Entertainment Critic'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </Form>

        {errorState && (
          <div className="p-4 bg-red-50 text-red-900 text-xs font-bold rounded-2xl border border-red-100 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-red-500" />
            <span>{errorState}</span>
          </div>
        )}

        {/* Global Utilities Interface */}
        {(insights || entertainment) && (
          <div className="bg-white p-3 rounded-xl border flex flex-wrap justify-between items-center gap-2 shadow-sm">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <FileText className="h-4 w-4 text-primary" />
              <span>Transcript Pipeline Tools</span>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" className="text-xs font-bold" onClick={() => handleCopyText(insights?.transcript || entertainment?.transcript || '', 'Raw transcript')}>
                <Clipboard className="h-3 w-3 mr-1" /> Copy Source
              </Button>
              <Button size="sm" variant="outline" className={cn("text-xs font-bold", isSpeaking && "text-accent border-accent animate-pulse")} onClick={() => handleSpeak(insights?.transcript || entertainment?.transcript || '', form.getValues('language'))}>
                <Volume2 className="h-3 w-3 mr-1" /> Read Audio
              </Button>
            </div>
          </div>
        )}

        {/* Study Mode Dashboard Display */}
        {mode === 'study' && insights && (
          <div className="space-y-8 animate-in fade-in duration-300">
            <section className="flex flex-col md:flex-row gap-6 bg-white p-6 rounded-3xl border shadow-sm items-center">
              <div className="relative h-28 w-28 flex items-center justify-center bg-slate-50 border rounded-full shrink-0">
                <span className="text-3xl font-black text-primary">{insights.truth_index}</span>
                <span className="absolute bottom-2 text-[8px] font-bold text-slate-400 tracking-wider">OBJECTIVITY</span>
              </div>
              <div className="space-y-2 flex-1">
                <h4 className="font-black text-lg text-slate-900 flex items-center gap-1"><ShieldCheck className="text-green-500" /> Executive Breakdown</h4>
                <p className="text-xs font-medium text-slate-600 leading-relaxed italic border-l-2 pl-3">{insights.executive_summary}</p>
              </div>
            </section>

            {/* Core Concepts mapping layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {insights.important_concepts.map((concept, idx) => (
                <Card key={idx} className="border rounded-2xl p-5 space-y-3 bg-white border-l-4 border-l-primary flex flex-col justify-between">
                  <div>
                    <h3 className="text-lg font-black text-primary">{concept.concept_name}</h3>
                    <p className="text-xs font-bold text-slate-600 mt-0.5">{concept.what_it_is}</p>
                    <p className="text-xs text-slate-500 mt-2 font-medium">{concept.why_it_matters}</p>
                  </div>
                  {concept.visual_diagram && (
                    <div className="mt-2">
                      <MermaidRenderer chartCode={concept.visual_diagram} />
                    </div>
                  )}
                  <div className="bg-slate-50 p-3 rounded-xl border border-dashed text-[11px] font-semibold italic text-slate-700">
                    "{concept.example}"
                  </div>
                </Card>
              ))}
            </div>

            {/* Multi column layout for resources and assessment */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-7 bg-[#fdf6e3] rounded-3xl p-6 border text-blue-900 min-h-[400px] relative space-y-4 shadow-sm">
                <h3 className="text-xl font-bold border-b pb-2 text-blue-950 font-mono">Academic Logic Notes</h3>
                <div className="text-sm font-medium space-y-4 leading-relaxed">
                  <div>
                    <span className="font-bold underline block mb-1">Key Takeaways</span>
                    <ul className="list-disc pl-4 space-y-1">
                      {insights.important_points.map((p, i) => <li key={i}>{p}</li>)}
                    </ul>
                  </div>
                  <div>
                    <span className="font-bold underline block mb-1">Clarifications</span>
                    <p className="italic bg-white/40 p-2 rounded">{insights.common_misconceptions}</p>
                  </div>
                </div>
              </div>

              <div className="md:col-span-5 space-y-4">
                <QuizComponent quiz={insights.quiz} />

                <Card className="bg-primary text-white rounded-3xl p-5 space-y-3 shadow-md">
                  <h4 className="text-base font-black flex items-center gap-1"><BrainCircuit /> Professor Solver</h4>
                  <p className="text-xs opacity-80">Ask a direct theoretical problem query or derivation.</p>
                  <Input 
                    placeholder="Ask standard formulation logic..."
                    value={userQuestion}
                    onChange={e => setUserQuestion(e.target.value)}
                    className="bg-white/10 border-white/20 text-white text-xs h-10 rounded-lg placeholder:text-white/40"
                  />
                  <Button variant="secondary" size="sm" onClick={onSolveQuestion} disabled={isSolvingPending} className="w-full text-xs font-bold rounded-lg h-9">
                    {isSolvingPending ? <Loader2 className="animate-spin h-3 w-3" /> : 'Solve Question'}
                  </Button>
                  {solverResult?.answer && <SolverAnswerRenderer answer={solverResult.answer} />}
                </Card>
              </div>
            </div>
          </div>
        )}

        {/* Entertainment Mode Dashboard Display */}
        {mode === 'entertainment' && entertainment && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {/* Split Telemetry Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="p-5 rounded-2xl border bg-white space-y-3">
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Flame className="h-3.5 w-3.5 text-accent" /> Engagement Proportions
                </h4>
                <div className="space-y-1 pt-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>Entertainment</span>
                    <span className="text-accent">{entertainment.promotion_analysis.entertainment_percentage}%</span>
                  </div>
                  <Progress value={entertainment.promotion_analysis.entertainment_percentage} className="bg-slate-100" />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>Sponsors/PR</span>
                    <span className="text-slate-500">{entertainment.promotion_analysis.promotional_percentage}%</span>
                  </div>
                  <Progress value={entertainment.promotion_analysis.promotional_percentage} className="bg-slate-100" />
                </div>
                <p className="text-[11px] font-semibold text-slate-500 leading-snug bg-slate-50 p-2 rounded-lg border">
                  {entertainment.promotion_analysis.sponsorship_details}
                </p>
              </Card>

              {/* Emotion meter metrics view */}
              <Card className="p-5 rounded-2xl border bg-white space-y-3">
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Smile className="h-3.5 w-3.5 text-primary" /> Vibe & Mood Spectrum
                </h4>
                <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                  {entertainment.emotion_meter.dominant_moods.map((m, i) => (
                    <div key={i} className="space-y-0.5">
                      <div className="flex justify-between text-[11px] font-bold text-slate-700">
                        <span>{m.emotion}</span>
                        <span>{m.intensity}%</span>
                      </div>
                      <Progress value={m.intensity} className="h-1.5" />
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-slate-500 font-medium italic">"{entertainment.emotion_meter.vibe_summary}"</p>
              </Card>

              {/* Certification Advisory Box */}
              <Card className="p-5 rounded-2xl border bg-white flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="text-xs font-black text-slate-400 uppercase">Age Advisory</h4>
                    <Badge variant="destructive" className="font-mono text-xs px-2 py-0.5 rounded-lg bg-red-500 text-white">{entertainment.age_advisory.rating}</Badge>
                  </div>
                  <p className="text-xs font-bold text-slate-800 leading-tight">{entertainment.age_advisory.advisory_reason}</p>
                </div>
                <div className="mt-3 pt-2 border-t space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Content Warnings:</span>
                  <div className="flex flex-wrap gap-1">
                    {entertainment.age_advisory.content_warnings.map((w, idx) => (
                      <Badge key={idx} variant="secondary" className="text-[9px] px-1.5 py-0">{w}</Badge>
                    ))}
                  </div>
                </div>
              </Card>
            </div>

            {/* Emoji script visual display */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-8 space-y-6">
                <Card className="p-6 rounded-3xl border bg-white shadow-sm space-y-3">
                  <h3 className="text-lg font-black text-slate-900 flex items-center gap-1">
                    <Tv className="h-4 w-4 text-accent" /> Emoji Narrative Screenplay
                  </h3>
                  <p className="text-sm font-semibold text-slate-700 leading-loose whitespace-pre-wrap bg-slate-50/50 p-4 rounded-xl border border-dashed">
                    {entertainment.emoji_storyline}
                  </p>
                </Card>

                {/* Adaptive Feature layout blocks depending on format */}
                <Card className="p-6 rounded-3xl border bg-gradient-to-tr from-slate-900 to-slate-800 text-white space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-base font-black text-white flex items-center gap-1.5">
                      <Sparkles className="text-yellow-400" /> Category Spotlight: {entertainment.creative_feature.detected_category.replace('_', ' ')}
                    </h3>
                    <Badge className="bg-white/20 text-white border-none text-[10px] uppercase font-bold">Smart Match</Badge>
                  </div>

                  {entertainment.creative_feature.recipe_card && entertainment.creative_feature.recipe_card.dish_name && (
                    <div className="space-y-3 text-xs bg-white/5 p-4 rounded-xl border border-white/10 animate-in fade-in">
                      <h4 className="text-base font-black text-yellow-400 flex items-center gap-1"><Utensils className="h-4 w-4" /> {entertainment.creative_feature.recipe_card.dish_name}</h4>
                      <div className="flex gap-4 opacity-80 text-[11px] font-bold">
                        {entertainment.creative_feature.recipe_card.prep_time && <span>Prep: {entertainment.creative_feature.recipe_card.prep_time}</span>}
                        {entertainment.creative_feature.recipe_card.cook_time && <span>Cook: {entertainment.creative_feature.recipe_card.cook_time}</span>}
                      </div>
                      {entertainment.creative_feature.recipe_card.ingredients && (
                        <div>
                          <span className="font-bold underline block text-white/90 mb-1">Ingredients:</span>
                          <p className="opacity-80 text-[11px] leading-relaxed">{entertainment.creative_feature.recipe_card.ingredients.join(', ')}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {entertainment.creative_feature.song_card && entertainment.creative_feature.song_card.lyrical_theme && (
                    <div className="space-y-2 text-xs bg-white/5 p-4 rounded-xl border border-white/10 animate-in fade-in">
                      <h4 className="text-base font-black text-emerald-400 flex items-center gap-1"><Music className="h-4 w-4" /> Audio Breakdown</h4>
                      <p className="italic opacity-90">"{entertainment.creative_feature.song_card.notable_lyrics_or_hooks}"</p>
                      <p className="text-[11px] font-bold pt-1 opacity-70">Tempo/Style: {entertainment.creative_feature.song_card.musical_tempo_and_genre}</p>
                    </div>
                  )}

                  {/* Multimodal Scene Visualizer component section */}
                  <div className="pt-2 space-y-3">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block">AI Creative Cartoon Concept Prompt</span>
                    <p className="text-xs text-slate-300 font-medium bg-black/30 p-3 rounded-lg border border-white/5 leading-relaxed">
                      {entertainment.creative_feature.cartoon_scene_prompt}
                    </p>
                    
                    <div className="flex flex-col gap-2">
                      <Button 
                        size="sm"
                        disabled={isImagePending}
                        onClick={() => triggerImageGeneration(entertainment.creative_feature.cartoon_scene_prompt)}
                        className="bg-accent text-white font-bold text-xs h-9 w-full rounded-lg"
                      >
                        {isImagePending ? <Loader2 className="animate-spin h-3.5 w-3.5 mr-1" /> : <Sparkles className="h-3.5 w-3.5 mr-1" />}
                        Render Concept Artwork Vector (Imagen 4)
                      </Button>
                      
                      {generatedImage && (
                        <div className="mt-2 bg-black/40 border border-white/10 p-2 rounded-2xl flex justify-center animate-in zoom-in-95">
                          <img 
                            src={generatedImage} 
                            alt="Imagen Generated Screen Vibe" 
                            className="rounded-xl max-h-60 w-auto shadow-2xl object-contain"
                            data-ai-hint="cartoon character illustration art"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              </div>

              {/* Right recommended media items links view */}
              <div className="md:col-span-4 space-y-4">
                <Card className="p-4 rounded-2xl border bg-white space-y-3">
                  <h4 className="text-xs font-black text-slate-900 tracking-tight flex items-center gap-1">
                    <UserCheck className="h-4 w-4 text-primary" /> Critic's Watchlist Recommendations
                  </h4>
                  <div className="space-y-2">
                    {entertainment.recommended_watches.map((w, idx) => (
                      <div key={idx} className="p-3 bg-slate-50 border rounded-xl text-xs space-y-1">
                        <span className="font-bold text-slate-900 block leading-tight">{w.title}</span>
                        <p className="text-[11px] font-medium text-slate-500 leading-snug">{w.reason}</p>
                        <span className="text-[9px] font-bold text-primary uppercase block tracking-wider mt-1">Search tag: {w.search_query}</span>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="bg-slate-900 text-white rounded-3xl p-5 space-y-3 shadow-md">
                  <h4 className="text-base font-black flex items-center gap-1"><BrainCircuit /> Professor Solver</h4>
                  <p className="text-xs opacity-80">Ask a media content question.</p>
                  <Input 
                    placeholder="Ask about this video summary..."
                    value={userQuestion}
                    onChange={e => setUserQuestion(e.target.value)}
                    className="bg-white/10 border-white/20 text-white text-xs h-10 rounded-lg placeholder:text-white/40"
                  />
                  <Button variant="secondary" size="sm" onClick={onSolveQuestion} disabled={isSolvingPending} className="w-full text-xs font-bold rounded-lg h-9">
                    {isSolvingPending ? <Loader2 className="animate-spin h-3 w-3" /> : 'Ask Tutor'}
                  </Button>
                  {solverResult?.answer && <SolverAnswerRenderer answer={solverResult.answer} />}
                </Card>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
