import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Streamdown } from "streamdown";

type Industry = "FSI" | "Healthcare" | "Manufacturing" | "Others";

interface Question {
  id: number;
  question: string;
  industry: Industry;
  answer: string | null;
  createdAt: Date;
}

function IndustryCarousel({ questions, industry }: { questions: Question[]; industry: { key: Industry; label: string; color: string } }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [newQuestionIds, setNewQuestionIds] = useState<Set<number>>(new Set());
  const [displayedQuestionIds, setDisplayedQuestionIds] = useState<Set<number>>(new Set());

  // Track new questions and mark them for 1 minute
  useEffect(() => {
    if (!questions || questions.length === 0) return;

    const latestQuestion = questions[questions.length - 1];
    
    // Check if this is a truly new question (not seen before)
    if (!displayedQuestionIds.has(latestQuestion.id)) {
      setNewQuestionIds(prev => new Set(prev).add(latestQuestion.id));
      setDisplayedQuestionIds(prev => new Set(prev).add(latestQuestion.id));
      
      // Show the new question immediately
      const newIndex = questions.findIndex(q => q.id === latestQuestion.id);
      if (newIndex !== -1) {
        setCurrentIndex(newIndex);
      }

      // Remove "new" status after 1 minute
      const timer = setTimeout(() => {
        setNewQuestionIds(prev => {
          const updated = new Set(prev);
          updated.delete(latestQuestion.id);
          return updated;
        });
      }, 60000); // 1 minute

      return () => clearTimeout(timer);
    }
  }, [questions, displayedQuestionIds]);

  // Carousel rotation - rotate every 10 seconds
  useEffect(() => {
    if (!questions || questions.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % questions.length);
    }, 10000); // 10 seconds per question

    return () => clearInterval(interval);
  }, [questions]);

  if (!questions || questions.length === 0) {
    return (
      <Card className="bg-card/50">
        <CardContent className="pt-6 text-center text-muted-foreground text-sm">
          No questions yet
        </CardContent>
      </Card>
    );
  }

  const currentQuestion = questions[currentIndex];
  const isNew = newQuestionIds.has(currentQuestion.id);

  return (
    <div className="relative">
      {isNew && (
        <div className="absolute -top-2 -right-2 z-10 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg animate-pulse">
          NEW
        </div>
      )}
      <Card 
        className={`shadow-md transition-all duration-500 bg-card/80 backdrop-blur-sm ${
          isNew ? 'ring-4 ring-red-500 ring-opacity-50 shadow-xl' : 'hover:shadow-lg'
        }`}
      >
        <CardHeader className="pb-3">
          <CardTitle className="text-lg text-foreground leading-tight">
            {currentQuestion.question}
          </CardTitle>
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              {new Date(currentQuestion.createdAt).toLocaleTimeString()}
            </p>
            {questions.length > 1 && (
              <p className="text-xs text-muted-foreground">
                {currentIndex + 1} / {questions.length}
              </p>
            )}
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          {currentQuestion.answer ? (
            <div className="prose prose-sm max-w-none text-foreground text-sm">
              <Streamdown>{currentQuestion.answer}</Streamdown>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="text-sm">Generating answer...</span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function DisplayView() {
  // Fetch all questions
  const { data: questions } = trpc.questions.list.useQuery(undefined, {
    refetchInterval: 3000, // Poll every 3 seconds for new answers
  });

  // Group questions by industry
  const questionsByIndustry = questions?.reduce(
    (acc, q) => {
      if (!acc[q.industry]) {
        acc[q.industry] = [];
      }
      acc[q.industry].push(q);
      return acc;
    },
    {} as Record<Industry, Question[]>
  );

  const industries: Array<{ key: Industry; label: string; color: string }> = [
    { key: "FSI", label: "Financial Services & Insurance", color: "border-blue-500" },
    { key: "Healthcare", label: "Healthcare", color: "border-green-500" },
    { key: "Manufacturing", label: "Manufacturing", color: "border-orange-500" },
    { key: "Others", label: "Other Industries", color: "border-purple-500" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-accent/20 to-background">
      {/* Main Content Area with padding for QR code */}
      <div className="p-6 pb-64">
        {/* Four Industry Buckets - Horizontal Layout */}
        <div className="grid grid-cols-4 gap-6">
          {industries.map((industry) => {
            const industryQuestions = questionsByIndustry?.[industry.key] || [];
            
            return (
              <div key={industry.key} className="flex flex-col min-h-[600px]">
                <div className={`border-l-4 ${industry.color} pl-3 mb-4`}>
                  <h2 className="text-xl font-bold text-foreground">
                    {industry.label}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {industryQuestions.length} {industryQuestions.length === 1 ? 'question' : 'questions'}
                  </p>
                </div>

                <div className="flex-1">
                  <IndustryCarousel questions={industryQuestions} industry={industry} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* QR Code - Bottom Left - Fixed position with proper spacing */}
      <div className="fixed bottom-6 left-6 bg-white p-4 rounded-lg shadow-2xl border-2 border-primary z-50">
        <div className="text-center mb-2">
          <p className="text-sm font-semibold text-gray-800">Scan to Submit</p>
          <p className="text-xs text-gray-600">Your Question</p>
        </div>
        <img 
          src="/qr-code.png" 
          alt="Scan to submit question" 
          className="w-40 h-40"
        />
        <div className="text-center mt-2">
          <p className="text-xs font-medium text-primary">SwissAI Summit 2025</p>
        </div>
      </div>
    </div>
  );
}
