/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type QuestionType =
  | 'short_answer'
  | 'long_answer'
  | 'multiple_choice'
  | 'checkboxes'
  | 'true_false'
  | 'yes_no'
  | 'dropdown'
  | 'rating_scale'
  | 'linear_scale'
  | 'date_picker'
  | 'file_upload'
  | 'email'
  | 'phone';

export interface Questionnaire {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  tags: string[];
  coverImage: string | null;
  ownerToken: string;
  public: boolean;
  createdAt: string;
}

export interface Question {
  id: string;
  questionnaireId: string;
  questionType: QuestionType;
  questionText: string;
  required: boolean;
  sortOrder: number;
  options: string[]; // Options for MC, checkboxes, rating scale labels, etc.
}

export interface ResponseAnswer {
  questionId: string;
  answer: any; // Can be string, string[], number, boolean, etc.
}

export interface Response {
  id: string;
  questionnaireId: string;
  submittedAt: string;
  answers: ResponseAnswer[];
}

export interface EditRequest {
  id: string;
  questionnaireId: string;
  requesterName: string;
  requesterEmail: string;
  reason: string;
  status: 'pending' | 'approved' | 'declined';
  createdAt: string;
  temporaryToken?: string | null;
}

export interface QuestionnaireTemplateDetails {
  title: string;
  slug: string;
  description: string;
  category: string;
  tags: string[];
  questions: Omit<Question, 'id' | 'questionnaireId'>[];
  seoTitle: string;
  seoDescription: string;
  content: string; // Dynamic rich 1500+ words page content
}
