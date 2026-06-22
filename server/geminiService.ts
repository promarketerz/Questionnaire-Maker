/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI, Type } from '@google/genai';

let aiInstance: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  if (aiInstance) return aiInstance;
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('GEMINI_API_KEY is not defined. AI functionality will run in sandbox/mock simulation mode.');
    return null;
  }
  aiInstance = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });
  return aiInstance;
}

// Map standard question types
const QUESTION_SCHEMA_PROPERTIES = {
  title: {
    type: Type.STRING,
    description: 'Suggested title for the questionnaire based on the content or topic.'
  },
  description: {
    type: Type.STRING,
    description: 'A friendly and clear description introducing the survey.'
  },
  category: {
    type: Type.STRING,
    description: 'Single word category. Must be one of: Business, Education, Healthcare, HR, Marketing, Research, Tech.'
  },
  tags: {
    type: Type.ARRAY,
    items: { type: Type.STRING },
    description: 'List of relevant keywords or tags (max 4).'
  },
  questions: {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        questionType: {
          type: Type.STRING,
          description: 'Type of question. Statically bound to one of: short_answer, long_answer, multiple_choice, checkboxes, true_false, yes_no, dropdown, rating_scale, linear_scale, date_picker, email, phone.'
        },
        questionText: {
          type: Type.STRING,
          description: 'The actual question wording.'
        },
        required: {
          type: Type.BOOLEAN,
          description: 'Whether answering is mandatory.'
        },
        options: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'An array of strings for multiple_choice, checkboxes, rating_scale (labels e.g. "Low", "High"), dropdown, or linear_scale.'
        }
      },
      required: ['questionType', 'questionText', 'required', 'options']
    }
  }
};

const JSON_SCHEMA = {
  type: Type.OBJECT,
  properties: QUESTION_SCHEMA_PROPERTIES,
  required: ['title', 'description', 'category', 'tags', 'questions']
};

/**
 * AI Questionnaire Generator from prompt topic
 */
export async function generateQuestionnaireAI(topic: string, count: number, tone: string): Promise<any> {
  const client = getAiClient();
  if (!client) {
    // Return high quality simulated template if API key is not yet set
    return getMockSurvey(topic, count, tone);
  }

  try {
    const response = await client.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `Create a questionnaire based on the topic: "${topic}". Make it contain exactly ${count} questions. The tone should be completely "${tone}".`,
      config: {
        systemInstruction: `You are an expert psychometrician and survey design strategist. You are designing a structured digital survey. For rating_scale type, provide 4-5 text choices like 'Unsatisfied', 'Neutral', 'Satisfied'. For YES/NO, use questionType 'yes_no' and return options as empty or ['Yes', 'No']. For True/False, use questionType 'true_false' and return options as empty or ['True', 'False']. All choices must fit the schema types perfectly. Make sure questions have a logical progressive sequence.`,
        responseMimeType: 'application/json',
        responseSchema: JSON_SCHEMA
      }
    });

    const parsed = JSON.parse(response.text?.trim() || '{}');
    return parsed;
  } catch (err) {
    console.error('Gemini generateQuestionnaireAI error:', err);
    return getMockSurvey(topic, count, tone);
  }
}

/**
 * Word Document (Raw text extracted via mammoth) to structured questionnaire
 */
export async function parseDocumentToQuestionnaire(documentText: string): Promise<any> {
  const client = getAiClient();
  if (!client) {
    return parseMockDocumentText(documentText);
  }

  try {
    const response = await client.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `Analyze the following extracted raw text from a Word document and convert it into a fully structured questionnaire. Extract the questionnaire title, description, category, tags, and convert all raw text paragraphs, questions, and choice markings into correct question types:
      
      --- WORD DOCUMENT EXTRACTED TEXT ---
      ${documentText}
      ------------------------------------`,
      config: {
        systemInstruction: `You are a reliable document parsing compiler. Parse the text. Identify question blocks, single or multi choice items, Yes/No states, true/false, rating sliders or scales, and text blanks. Map them accurately into correct QuestionTypes: short_answer, long_answer, multiple_choice, checkboxes, true_false, yes_no, dropdown, rating_scale, linear_scale, date_picker, email, phone.`,
        responseMimeType: 'application/json',
        responseSchema: JSON_SCHEMA
      }
    });

    const parsed = JSON.parse(response.text?.trim() || '{}');
    return parsed;
  } catch (err) {
    console.error('Gemini parseDocumentToQuestionnaire error:', err);
    return parseMockDocumentText(documentText);
  }
}

// Elegant simulated fallback data so the app never fails to function when demoed without keys
function getMockSurvey(topic: string, count: number, tone: string) {
  const questionsList = [];
  const baseTypes = ['multiple_choice', 'short_answer', 'rating_scale', 'yes_no', 'checkboxes', 'dropdown'];
  
  for (let i = 1; i <= Math.min(count, 15); i++) {
    const qType = baseTypes[(i - 1) % baseTypes.length];
    if (qType === 'multiple_choice') {
      questionsList.push({
        questionType: 'multiple_choice',
        questionText: `What is your primary choice regarding ${topic} aspects (Part ${i})?`,
        required: i % 2 === 1,
        options: ['High priority feedback', 'Moderate alignment', 'Requires substantial upgrades', 'Not applicable']
      });
    } else if (qType === 'checkboxes') {
      questionsList.push({
        questionType: 'checkboxes',
        questionText: `Which features or benefits do you appreciate most when evaluating ${topic}?`,
        required: false,
        options: ['Ease of customization', 'Mobile accessibility support', 'Fast loading times', 'Clean analytics charts']
      });
    } else if (qType === 'rating_scale') {
      questionsList.push({
        questionType: 'rating_scale',
        questionText: `On a typical scale, how would you rank your satisfaction level with ${topic}?`,
        required: true,
        options: ['Extremely Poor', 'Slightly subpar', 'Meets standards', 'Outstanding Performance']
      });
    } else if (qType === 'yes_no') {
      questionsList.push({
        questionType: 'yes_no',
        questionText: `Do you intend to utilize ${topic} solutions again over the upcoming quarters?`,
        required: true,
        options: ['Yes', 'No']
      });
    } else if (qType === 'dropdown') {
      questionsList.push({
        questionType: 'dropdown',
        questionText: `Please choose your primary usage category for ${topic}:`,
        required: true,
        options: ['Personal Projects', 'SMB (Small / Midsize Business)', 'Enterprise Level', 'Academic Research']
      });
    } else {
      questionsList.push({
        questionType: 'short_answer',
        questionText: `Is there any other custom advice or feedback you want to log for ${topic}?`,
        required: false,
        options: []
      });
    }
  }

  // Trim or expand questionsList to match count
  while (questionsList.length < count) {
    questionsList.push({
      questionType: 'short_answer',
      questionText: `Additional feedback query #${questionsList.length + 1}`,
      required: false,
      options: []
    });
  }

  return {
    title: `AI Generated ${topic || 'Feedback Survey'}`,
    description: `A professionally generated ${tone} survey regarding "${topic || 'General Feedback'}" generated automatically via Questionnaire Maker.`,
    category: 'Business',
    tags: ['AI Generated', tone, 'Feedback', 'Smart Template'],
    questions: questionsList.slice(0, count)
  };
}

function parseMockDocumentText(text: string) {
  // Simple heuristic text partition
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  const questions: any[] = [];
  
  let currentQuestion: any = null;

  for (const line of lines) {
    const isQuestion = line.endsWith('?') || /^[0-9]+[\.\)]/.test(line) || line.toLowerCase().startsWith('what') || line.toLowerCase().startsWith('how') || line.toLowerCase().startsWith('do');
    const isOption = /^[A-Ea-e][\)\.-]/.test(line) || line.startsWith('[]') || line.startsWith('[ ]') || line.startsWith('○') || line.toLowerCase() === 'true' || line.toLowerCase() === 'false' || line.toLowerCase() === 'yes' || line.toLowerCase() === 'no';

    if (isQuestion) {
      if (currentQuestion) {
        questions.push(currentQuestion);
      }
      currentQuestion = {
        questionType: 'short_answer',
        questionText: line.replace(/^[0-9]+[\.\)]\s*/, ''),
        required: true,
        options: []
      };
    } else if (isOption && currentQuestion) {
      const cleanOpt = line.replace(/^[A-Ea-e][\)\.-]\s*/, '').replace(/^\[\s*\]\s*/, '').trim();
      currentQuestion.questionType = 'multiple_choice';
      currentQuestion.options.push(cleanOpt);
    } else if (currentQuestion && currentQuestion.options.length === 0) {
      // Treat as secondary text/detail
      currentQuestion.questionText += ' ' + line;
    }
  }

  if (currentQuestion) {
    questions.push(currentQuestion);
  }

  // Adjust types if we have true/false lists or no options
  for (const q of questions) {
    if (q.options.length > 0) {
      const lowerOpts = q.options.map((o: string) => o.toLowerCase());
      if (lowerOpts.includes('true') || lowerOpts.includes('false')) {
        q.questionType = 'true_false';
        q.options = ['True', 'False'];
      } else if (lowerOpts.includes('yes') || lowerOpts.includes('no')) {
        q.questionType = 'yes_no';
        q.options = ['Yes', 'No'];
      }
    }
  }

  // Default if no questions parsed
  if (questions.length === 0) {
    questions.push({
      questionType: 'short_answer',
      questionText: 'Extracted Feedback Question',
      required: false,
      options: []
    });
  }

  return {
    title: 'Word Document Questionnaire Link',
    description: 'Extracted, converted and refined from the uploaded docx files.',
    category: 'Research',
    tags: ['Docx Converted', 'AI Structured', 'Parser'],
    questions
  };
}
