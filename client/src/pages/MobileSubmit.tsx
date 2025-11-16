import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { Loader2, MessageSquare, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type Industry = "FSI" | "Healthcare" | "Manufacturing" | "Others";

export default function MobileSubmit() {
  const [question, setQuestion] = useState("");
  const [industry, setIndustry] = useState<Industry | "">("");
  const [submitted, setSubmitted] = useState(false);

  // Submit mutation
  const submitMutation = trpc.questions.submit.useMutation({
    onSuccess: () => {
      toast.success("Question submitted successfully!");
      setSubmitted(true);
      // Reset form after 3 seconds
      setTimeout(() => {
        setQuestion("");
        setIndustry("");
        setSubmitted(false);
      }, 3000);
    },
    onError: (error) => {
      toast.error(`Failed to submit question: ${error.message}`);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !industry) {
      toast.error("Please enter a question and select an industry");
      return;
    }
    submitMutation.mutate({ question: question.trim(), industry });
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-accent/20 to-background flex items-center justify-center p-4">
        <Card className="w-full max-w-lg shadow-lg border-primary/20">
          <CardContent className="pt-12 pb-12 text-center">
            <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-foreground mb-2">Question Submitted!</h2>
            <p className="text-muted-foreground">
              Your question will appear on the main display shortly with an AI-generated answer.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-accent/20 to-background flex items-center justify-center p-4">
      <Card className="w-full max-w-lg shadow-lg border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <MessageSquare className="h-6 w-6 text-primary" />
            Submit Your Question
          </CardTitle>
          <CardDescription>
            Share your question with the SwissAI Summit community and receive an AI-generated answer
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="industry">Industry</Label>
              <Select value={industry} onValueChange={(value) => setIndustry(value as Industry)}>
                <SelectTrigger id="industry">
                  <SelectValue placeholder="Select your industry" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="FSI">Financial Services & Insurance (FSI)</SelectItem>
                  <SelectItem value="Healthcare">Healthcare</SelectItem>
                  <SelectItem value="Manufacturing">Manufacturing</SelectItem>
                  <SelectItem value="Others">Others</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="question">Your Question</Label>
              <Textarea
                id="question"
                placeholder="What would you like to know about AI in your industry?"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                rows={4}
                className="resize-none"
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={submitMutation.isPending || !question.trim() || !industry}
            >
              {submitMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                "Submit Question"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
