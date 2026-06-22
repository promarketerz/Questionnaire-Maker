/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import { Questionnaire, Question, Response, EditRequest } from '../src/types.js';

interface DatabaseSchema {
  questionnaires: Questionnaire[];
  questions: Question[];
  responses: Response[];
  editRequests: EditRequest[];
}

const DB_PATH = path.join(process.cwd(), 'data', 'db.json');

// Pre-create the data folder if not exists
function ensureDataDir() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

// Generate a random ID
export function generateId(length = 8): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// Sample templates pre-loaded into the database for searches and SEO
const SEED_QUESTIONNAIRES: Questionnaire[] = [
  {
    id: 'customer-survey-id',
    title: 'Customer Satisfaction Survey (CSAT)',
    slug: 'customer-feedback-questionnaire',
    description: 'Collect detailed feedback regarding customer interaction, product quality, service speed, and general experience to improve overall retention.',
    category: 'Business',
    tags: ['Customer Feedback', 'CSAT', 'SaaS', 'SEO'],
    coverImage: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=80',
    ownerToken: 'owner-customer-123',
    public: true,
    createdAt: new Date('2026-06-01').toISOString()
  },
  {
    id: 'employee-survey-id',
    title: 'Employee Feedback Survey',
    slug: 'employee-survey-template',
    description: 'An anonymous questionnaire to understand employee satisfaction, company culture alignment, career growth desires, and management effectiveness.',
    category: 'HR',
    tags: ['Employee Experience', 'HR Templates', 'Company Culture'],
    coverImage: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800&auto=format&fit=crop&q=80',
    ownerToken: 'owner-employee-123',
    public: true,
    createdAt: new Date('2026-06-10').toISOString()
  },
  {
    id: 'market-research-id',
    title: 'Market Research & Brand Awareness Survey',
    slug: 'market-research-questionnaire',
    description: 'Conduct thorough target audience research to identify customer pain points, competitors, feature preferences, and pricing elasticity.',
    category: 'Marketing',
    tags: ['Market Research', 'Competitor Insights', 'SaaS'],
    coverImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80',
    ownerToken: 'owner-market-123',
    public: true,
    createdAt: new Date('2026-06-15').toISOString()
  }
];

const SEED_QUESTIONS: Question[] = [
  // Customer Survey Questions
  {
    id: 'q1-1',
    questionnaireId: 'customer-survey-id',
    questionType: 'multiple_choice',
    questionText: 'How long have you been using our software application?',
    required: true,
    sortOrder: 1,
    options: ['Less than a month', '1 to 6 months', '6 to 12 months', 'More than a year']
  },
  {
    id: 'q1-2',
    questionnaireId: 'customer-survey-id',
    questionType: 'rating_scale',
    questionText: 'Rate your overall satisfaction with our product (1 to 5 stars)',
    required: true,
    sortOrder: 2,
    options: ['Extremely Unsatisfied', 'Unsatisfied', 'Neutral', 'Satisfied', 'Extremely Satisfied']
  },
  {
    id: 'q1-3',
    questionnaireId: 'customer-survey-id',
    questionType: 'checkboxes',
    questionText: 'Which channels do you use to communicate with our customer support team? (Select all that apply)',
    required: false,
    sortOrder: 3,
    options: ['Live Chat', 'Email Support', 'Phone Call', 'Community Center', 'Knowledge Base Articles']
  },
  {
    id: 'q1-4',
    questionnaireId: 'customer-survey-id',
    questionType: 'long_answer',
    questionText: 'Please describe the single biggest pain point in your daily workflow.',
    required: false,
    sortOrder: 4,
    options: []
  },
  {
    id: 'q1-5',
    questionnaireId: 'customer-survey-id',
    questionType: 'yes_no',
    questionText: 'Would you recommend our tool to a colleague or friend?',
    required: true,
    sortOrder: 5,
    options: ['Yes', 'No']
  },

  // Employee Survey Questions
  {
    id: 'q2-1',
    questionnaireId: 'employee-survey-id',
    questionType: 'linear_scale',
    questionText: 'On a scale of 1 to 10, how proud are you to recommend this company as a place to work?',
    required: true,
    sortOrder: 1,
    options: ['1', '10']
  },
  {
    id: 'q2-2',
    questionnaireId: 'employee-survey-id',
    questionType: 'true_false',
    questionText: 'Do you feel you receive adequate recognition for your contributions and quality work?',
    required: true,
    sortOrder: 2,
    options: ['True', 'False']
  },
  {
    id: 'q2-3',
    questionnaireId: 'employee-survey-id',
    questionType: 'dropdown',
    questionText: 'Which department do you belong to?',
    required: true,
    sortOrder: 3,
    options: ['Engineering', 'Product Management', 'Marketing & Sales', 'Human Resources', 'Operations']
  },
  {
    id: 'q2-4',
    questionnaireId: 'employee-survey-id',
    questionType: 'long_answer',
    questionText: 'What can company leadership do to better support your day-to-day workflow and long-term career growth?',
    required: false,
    sortOrder: 4,
    options: []
  }
];

const SEED_RESPONSES: Response[] = [
  {
    id: 'resp-1',
    questionnaireId: 'customer-survey-id',
    submittedAt: new Date('2026-06-18T10:30:00Z').toISOString(),
    answers: [
      { questionId: 'q1-1', answer: '1 to 6 months' },
      { questionId: 'q1-2', answer: '4' },
      { questionId: 'q1-3', answer: ['Live Chat', 'Email Support'] },
      { questionId: 'q1-4', answer: 'Managing multiple exports is somewhat slow, but overall very friendly layout and great dashboards.' },
      { questionId: 'q1-5', answer: 'Yes' }
    ]
  },
  {
    id: 'resp-2',
    questionnaireId: 'customer-survey-id',
    submittedAt: new Date('2026-06-19T14:45:00Z').toISOString(),
    answers: [
      { questionId: 'q1-1', answer: 'More than a year' },
      { questionId: 'q1-2', answer: '5' },
      { questionId: 'q1-3', answer: ['Live Chat'] },
      { questionId: 'q1-4', answer: 'The layout loading timing, but it has drastically improved in recent updates. Incredible job!' },
      { questionId: 'q1-5', answer: 'Yes' }
    ]
  },
  {
    id: 'resp-3',
    questionnaireId: 'customer-survey-id',
    submittedAt: new Date('2026-06-20T11:20:00Z').toISOString(),
    answers: [
      { questionId: 'q1-1', answer: 'Less than a month' },
      { questionId: 'q1-2', answer: '3' },
      { questionId: 'q1-3', answer: ['Email Support', 'Phone Call'] },
      { questionId: 'q1-4', answer: 'Learning phase setup can be slightly simpler.' },
      { questionId: 'q1-5', answer: 'No' }
    ]
  },
  {
    id: 'resp-4',
    questionnaireId: 'employee-survey-id',
    submittedAt: new Date('2026-06-19T09:12:00Z').toISOString(),
    answers: [
      { questionId: 'q2-1', answer: '8' },
      { questionId: 'q2-2', answer: 'True' },
      { questionId: 'q2-3', answer: 'Engineering' },
      { questionId: 'q2-4', answer: 'Offering flexible stipends for skill development and conference tickets.' }
    ]
  },
  {
    id: 'resp-5',
    questionnaireId: 'employee-survey-id',
    submittedAt: new Date('2026-06-20T16:22:00Z').toISOString(),
    answers: [
      { questionId: 'q2-1', answer: '9' },
      { questionId: 'q2-2', answer: 'True' },
      { questionId: 'q2-3', answer: 'Product Management' },
      { questionId: 'q2-4', answer: 'Overall great culture already! Regular visual check-ins would be fun.' }
    ]
  }
];

export class DB {
  private static load(): DatabaseSchema {
    ensureDataDir();
    if (!fs.existsSync(DB_PATH)) {
      const defaultDb: DatabaseSchema = {
        questionnaires: SEED_QUESTIONNAIRES,
        questions: SEED_QUESTIONS,
        responses: SEED_RESPONSES,
        editRequests: []
      };
      fs.writeFileSync(DB_PATH, JSON.stringify(defaultDb, null, 2), 'utf-8');
      return defaultDb;
    }
    try {
      const contents = fs.readFileSync(DB_PATH, 'utf-8');
      const parsed = JSON.parse(contents);
      return {
        questionnaires: parsed.questionnaires || [],
        questions: parsed.questions || [],
        responses: parsed.responses || [],
        editRequests: parsed.editRequests || []
      };
    } catch (e) {
      console.error('Error reading database, resetting to seeds:', e);
      return {
        questionnaires: SEED_QUESTIONNAIRES,
        questions: SEED_QUESTIONS,
        responses: SEED_RESPONSES,
        editRequests: []
      };
    }
  }

  private static save(data: DatabaseSchema) {
    ensureDataDir();
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  }

  // Questionnaire operations
  static getQuestionnaires(): Questionnaire[] {
    return this.load().questionnaires;
  }

  static getQuestionnaireById(id: string): Questionnaire | undefined {
    return this.load().questionnaires.find(q => q.id === id);
  }

  static getQuestionnaireBySlug(slug: string): Questionnaire | undefined {
    return this.load().questionnaires.find(q => q.slug.toLowerCase() === slug.toLowerCase());
  }

  static getQuestionnaireByOwnerToken(token: string): Questionnaire | undefined {
    return this.load().questionnaires.find(q => q.ownerToken === token);
  }

  static createQuestionnaire(q: Omit<Questionnaire, 'id' | 'createdAt'>): Questionnaire {
    const db = this.load();
    const newQ: Questionnaire = {
      ...q,
      id: generateId(10),
      createdAt: new Date().toISOString()
    };
    db.questionnaires.push(newQ);
    this.save(db);
    return newQ;
  }

  static updateQuestionnaire(id: string, updates: Partial<Questionnaire>): Questionnaire | undefined {
    const db = this.load();
    const index = db.questionnaires.findIndex(q => q.id === id);
    if (index === -1) return undefined;
    db.questionnaires[index] = { ...db.questionnaires[index], ...updates };
    this.save(db);
    return db.questionnaires[index];
  }

  static deleteQuestionnaire(id: string) {
    const db = this.load();
    db.questionnaires = db.questionnaires.filter(q => q.id !== id);
    db.questions = db.questions.filter(q => q.questionnaireId !== id);
    db.responses = db.responses.filter(r => r.questionnaireId !== id);
    db.editRequests = db.editRequests.filter(e => e.questionnaireId !== id);
    this.save(db);
  }

  // Questions operations
  static getQuestions(questionnaireId: string): Question[] {
    const db = this.load();
    return db.questions
      .filter(q => q.questionnaireId === questionnaireId)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  static setQuestions(questionnaireId: string, questions: Omit<Question, 'id' | 'questionnaireId'>[]) {
    const db = this.load();
    // Delete existing
    db.questions = db.questions.filter(q => q.questionnaireId !== questionnaireId);
    // Insert new
    const finalQuestions: Question[] = questions.map((q, idx) => ({
      ...q,
      id: generateId(12),
      questionnaireId,
      sortOrder: idx + 1
    }));
    db.questions.push(...finalQuestions);
    this.save(db);
    return finalQuestions;
  }

  // Responses operations
  static getResponses(questionnaireId: string): Response[] {
    const db = this.load();
    return db.responses.filter(r => r.questionnaireId === questionnaireId);
  }

  static addResponse(questionnaireId: string, answers: { questionId: string; answer: any }[]): Response {
    const db = this.load();
    const newResponse: Response = {
      id: 'resp-' + generateId(12),
      questionnaireId,
      submittedAt: new Date().toISOString(),
      answers
    };
    db.responses.push(newResponse);
    this.save(db);
    return newResponse;
  }

  // Edit requests operations
  static getEditRequests(questionnaireId: string): EditRequest[] {
    const db = this.load();
    return db.editRequests.filter(e => e.questionnaireId === questionnaireId);
  }

  static addEditRequest(questionnaireId: string, requesterName: string, requesterEmail: string, reason: string): EditRequest {
    const db = this.load();
    const newReq: EditRequest = {
      id: 'req-' + generateId(10),
      questionnaireId,
      requesterName,
      requesterEmail,
      reason,
      status: 'pending',
      createdAt: new Date().toISOString(),
      temporaryToken: null
    };
    db.editRequests.push(newReq);
    this.save(db);
    return newReq;
  }

  static updateEditRequestStatus(requestId: string, status: 'approved' | 'declined', temporaryToken?: string): EditRequest | undefined {
    const db = this.load();
    const index = db.editRequests.findIndex(r => r.id === requestId);
    if (index === -1) return undefined;
    db.editRequests[index].status = status;
    if (status === 'approved' && temporaryToken) {
      db.editRequests[index].temporaryToken = temporaryToken;
    }
    this.save(db);
    return db.editRequests[index];
  }
}
