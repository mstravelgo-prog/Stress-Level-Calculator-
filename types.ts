
export interface AnswerOption {
  text: string;
  score: number;
}

export interface Question {
  questionText: string;
  options: AnswerOption[];
}

export interface Result {
  percentage: number;
  analysis: string;
  imageUrl: string;
  mimeType: string;
}

export interface GeneratedImage {
    url: string;
    mimeType: string;
}
   