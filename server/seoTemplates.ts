/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { QuestionnaireTemplateDetails } from '../src/types.js';

export const SEO_TEMPLATES: Record<string, QuestionnaireTemplateDetails> = {
  'questionnaire-templates': {
    title: 'Free Questionnaire Templates & Survey Layouts',
    slug: 'questionnaire-templates',
    description: 'Explore our catalog of professional survey designs, CSAT forms, employee surveys, feedback, and medical forms. Completely customizable and free to use.',
    category: 'Marketing',
    tags: ['Templates', 'Survey Design', 'Free Maker'],
    questions: [],
    seoTitle: 'Free Questionnaire Templates & Custom Survey Layouts | Questionnaire Maker',
    seoDescription: 'Find and download over 100+ free professional questionnaire templates for business, human resources, market research, and healthcare. Create in seconds without signup.',
    content: `
      <h1>Free Questionnaire Templates and Survey Layouts</h1>
      <p>Discover a wide range of beautifully structured, high-conversion templates optimized for both desktop and mobile screens. Questionnaire Maker offers unlimited question structures and answers without mandatory signups.</p>
      
      <h2>Why Use Standardized Survey Layouts?</h2>
      <p>Building surveys from blank files can lead to response bias, fatigued respondents, and dropouts. Employing scientifically pre-designed question flows ensures high completion rates and structured metrics:</p>
      <ul>
        <li><strong>Familiar Design Patterns:</strong> Standard multiple choice grids and linear scales increase intuitive understanding and decrease cognitive loading.</li>
        <li><strong>Adaptive Logic Progression:</strong> Begin with simple yes/no primers before progressing to open-ended long form text questions.</li>
        <li><strong>High Touch Comfort:</strong> Optimized padding, touch targets, and beautiful glassmorphism gradients are built to encourage organic reviews.</li>
      </ul>

      <h2>Available Category Overviews</h2>
      <h3>Business & Customer Feedback</h3>
      <p>Track Net Promoter Score (NPS), general satisfaction scores, and digital checkout bottlenecks. These surveys help companies improve user flows and refine pricing plans organically.</p>
      
      <h3>Human Resources & Management Reviews</h3>
      <p>Ensure high retention by running quarterly anonymous surveys covering career paths, mental workloads, and collaborative feedback for leadership teams.</p>

      <h3>Academic & Clinical Research</h3>
      <p>Structured headers, validated Likert rating scales, and HIPAA-friendly file attachment slots ensure researchers capture rich datasets precisely.</p>

      <h2>Frequently Asked Questions (FAQ)</h2>
      <div class="faq-section">
        <h3>How can I export my questionnaire results?</h3>
        <p>Owners can download data in Excel, CSV, PDF, and Word documents directly from their responsive response dashboard instantly.</p>
        
        <h3>Can I import a Word document (.docx) directly?</h3>
        <p>Yes! Simply load or upload any Microsoft Word questionnaire. Our AI engine parses questions, sorts multiple choice options, scales, and constructs the form automatically.</p>
      </div>
    `
  },
  'customer-feedback-questionnaire': {
    title: 'Customer Feedback Questionnaire',
    slug: 'customer-feedback-questionnaire',
    description: 'Track customer satisfaction, gather SaaS feedback, measure NPS, and discover bottlenecks to optimize your digital conversion funnel.',
    category: 'Business',
    tags: ['Customer Experience', 'SaaS Retention', 'NPS'],
    questions: [
      { questionType: 'rating_scale', questionText: 'How satisfied are you with the general speed and utility of our tool?', required: true, sortOrder: 1, options: ['Extremely Poor', 'Average', 'Outstanding'] },
      { questionType: 'multiple_choice', questionText: 'How frequently do you use our digital platform?', required: true, sortOrder: 2, options: ['Daily', 'Weekly', 'Monthly', 'Rarely'] },
      { questionType: 'checkboxes', questionText: 'Which features do you interact with most frequently?', required: false, sortOrder: 3, options: ['Dashboard Reports', 'AI Document Import', 'Link Distribution Panel', 'Export Engines'] }
    ],
    seoTitle: 'Customer Feedback Questionnaire Template | Free Survey Creator',
    seoDescription: 'Create custom customer feedback questionnaires in seconds. Measure Net Promoter Score, satisfaction rating scales, and open reviews for free.',
    content: `
      <h1>Customer Feedback Questionnaire - Structure, Strategy, and Best Practices</h1>
      <p>Measuring customer feedback is the single most vital practice to ensure long-term SaaS survival, retention, and brand expansion. This complete template provides custom CSAT rating scales, checkboxes for feature evaluations, and required text areas to capture verbatim pain points.</p>

      <h2>The Science of CSAT & Net Promoter Score</h2>
      <p>A standard customer satisfaction survey balances quantitative rating scales with qualitative open-ended questions. This provides easy-to-chart analytics while giving customers space to express constructive criticisms:</p>
      <ul>
        <li><strong>Net Promoter Score (NPS):</strong> By posing a 1-to-10 linear recommendation scale, you segment users into Promoters, Passives, and Detractors.</li>
        <li><strong>Feature Use Analysis:</strong> Multi-select checkboxes highlight low-adoption utilities that require immediate product redesigns.</li>
        <li><strong>Verbatim Reviews:</strong> Prompting for the "single biggest bottleneck" uncovers critical defects and competitive threats before they trigger client attrition.</li>
      </ul>

      <h2>Steps to Customize your Customer Feedback Survey</h2>
      <p>1. Open this page and click "Use this Template" to copy this structure into a new questionnaire instantly. There is no signup required.</p>
      <p>2. Refine the questions or duplicate existing sections. Add fields for dynamic Email or Phone checks to follow up on feedback.</p>
      <p>3. Generate a dynamic QR Code or copy the fast link to share via WhatsApp, X, or email footers.</p>

      <h2>Frequently Asked Questions</h2>
      <div class="faq-section">
        <h3>What is a good Customer Satisfaction Score?</h3>
        <p>A CSAT score above 80% is considered outstanding across digital and premium SaaS channels.</p>

        <h3>Can I embed customer surveys in my app?</h3>
        <p>Yes, copy the direct link or use our responsive viewports to embed the questionnaire seamlessly in an iframe inside your web portal.</p>
      </div>
    `
  },
  'employee-survey-template': {
    title: 'Employee Satisfaction & Culture Survey',
    slug: 'employee-survey-template',
    description: 'Launch complete anonymous questionnaires to evaluate corporate culture, workload satisfaction, management support, and career trajectory.',
    category: 'HR',
    tags: ['HR Templates', 'Employee Review', 'Culture Mapping'],
    questions: [
      { questionType: 'linear_scale', questionText: 'On a scale of 1 to 10, how likely are you to recommend our company as a great employer?', required: true, sortOrder: 1, options: ['1', '10'] },
      { questionType: 'dropdown', questionText: 'Select your core operating team:', required: true, sortOrder: 2, options: ['Engineering', 'Marketing', 'Product', 'Support & Operations'] },
      { questionType: 'long_answer', questionText: 'What are the main collaborative or operational inefficiencies you recognize inside your current unit?', required: false, sortOrder: 3, options: [] }
    ],
    seoTitle: 'Employee Survey Template & Anonymous HR Questionnaires | Survey Builder',
    seoDescription: 'Conduct healthy, constructive, and anonymous employee feedback surveys. Uncover culture blockers, retention drivers, and workforce sentiments.',
    content: `
      <h1>Employee Survey Templates for Company Culture Mapping</h1>
      <p>Human resources departments use anonymous questionnaires to build trust, refine work processes, and reduce high recruitment costs. An elegant, secure, and user-friendly interface encourage teams to participate with open, authentic responses.</p>
      
      <h2>Designing Effective Employee Surveys</h2>
      <p>An effective employee survey focuses on several dimensions: psychological safety, physical or work-from-home comfort, operational efficiency, and leadership alignment:</p>
      <ul>
        <li><strong>Anonymity Enforcement:</strong> Letting team members log in without signup builds trust, which exponentially increases compliance and transparency.</li>
        <li><strong>Dropdown Multipliers:</strong> Categorizing responses by department (such as Engineering, Sales, HR) highlights localized leadership issues.</li>
        <li><strong>Linear Ratings:</strong> Track team velocity trends over multiple quarters to spot potential workloads burnout.</li>
      </ul>

      <h2>FAQ Guide</h2>
      <div class="faq-section">
        <h3>Should HR surveys be mandatory?</h3>
        <p>No, best practices suggest voluntary completion rates yield far more authentic, thoughtful reflections compared to forced responses.</p>
        
        <h3>How often should employee surveys be run?</h3>
        <p>A comprehensive assessment should be done bi-annually, coupled with simple, weekly or monthly sentiment surveys.</p>
      </div>
    `
  },
  'market-research-questionnaire': {
    title: 'Market Research Questionnaire',
    slug: 'market-research-questionnaire',
    description: 'Validate product-market fit, analyze demographic groupings, understand pricing models, and examine brand positioning.',
    category: 'Marketing',
    tags: ['Market Validation', 'SaaS Pricing', 'Audience Insights'],
    questions: [
      { questionType: 'multiple_choice', questionText: 'What is your monthly budgeting cap for business software?', required: true, sortOrder: 1, options: ['$0 - $20', '$20 - $100', '$100 - $500', '$500+'] },
      { questionType: 'yes_no', questionText: 'Have you integrated AI assistants or automated LLMs inside your daily workflows?', required: true, sortOrder: 2, options: ['Yes', 'No'] },
      { questionType: 'long_answer', questionText: 'What specific feature is missing in current market-leading applications?', required: false, sortOrder: 3, options: [] }
    ],
    seoTitle: 'Market Research Questionnaire Template | Free Market Research Tool',
    seoDescription: 'Run dynamic market research surveys. Maximize data gathering with rating scales, checkboxes, demographic pickers, and automated AI analysis.',
    content: `
      <h1>Market Research Questionnaires - Design, Pricing, and Product Validation</h1>
      <p>Before launching a new software product or entering a competitive market, thorough analysis of your primary customer is key. Standard market research questionnaires determine pricing thresholds, existing competitor loyalty, and high-value feature requirements.</p>
      
      <h2>Structuring Market Research Surveys</h2>
      <p>An optimized demographic analysis tracks target users, pricing flexibility, feature choices, and competitor habits:</p>
      <ul>
        <li><strong>Budget Categories:</strong> Multiple choice brackets filter out respondents who lack immediate purchasing capacity.</li>
        <li><strong>Pain Point Profiling:</strong> Asking open-ended questions about competitor failures reveals features that can drive your organic growth.</li>
        <li><strong>Core Tech Habits:</strong> Uncover the standard tools they currently pay for to plan API integrations.</li>
      </ul>

      <h2>FAQ Info</h2>
      <div class="faq-section">
        <h3>What is brand awareness?</h3>
        <p>It represents the level of familiarity your target audience has with your brand or product portfolio.</p>
      </div>
    `
  },
  'education-questionnaire': {
    title: 'Education Course Feedback Form',
    slug: 'education-questionnaire',
    description: 'Empower student engagement. Collect feedback regarding course materials, academic support, lecture structure, and assignment complexity.',
    category: 'Education',
    tags: ['Academic Feedback', 'Course Survey', 'Student Insights'],
    questions: [
      { questionType: 'rating_scale', questionText: 'Rate the clarity and depth of course lectures:', required: true, sortOrder: 1, options: ['1 (Unsatisfactory)', '2', '3', '4', '5 (Excellent)'] },
      { questionType: 'yes_no', questionText: 'Did course assignments align well with weekly expectations?', required: true, sortOrder: 2, options: ['Yes', 'No'] },
      { questionType: 'long_answer', questionText: 'Provide recommendations to improve course materials or syllabus sequence:', required: false, sortOrder: 3, options: [] }
    ],
    seoTitle: 'Education Feedback Forms & Free Course Survey Builder',
    seoDescription: 'Design beautiful, mobile-friendly educational questionnaires. Collect actionable feedback from students and faculty on courses and curriculums.',
    content: `
      <h1>Education Questionnaires - Student engagement and Syllabus Upgradation</h1>
      <p>Educational institutions require continuous feedback loops to ensure academic standards are maintained on campus and in online curriculums. Creating responsive feedback forms allows students to submit feedback quickly on any device.</p>
      
      <h2>Key Factors in Educational Feedback</h2>
      <ul>
        <li><strong>Ease of Access:</strong> Fast mobile support allows students to provide feedback during class transitions or lectures.</li>
        <li><strong>Rating Clarities:</strong> Multi-point rating scales help identify specific lectures or topics that need adjustments.</li>
        <li><strong>Qualitative Recommendations:</strong> Give students structured text fields to suggest reference materials and reading changes.</li>
      </ul>

      <h2>FAQ</h2>
      <div class="faq-section">
        <h3>Are student evaluations of teaching reliable?</h3>
        <p>When combined with qualitative descriptions and direct recommendations, student feedback is a reliable tool for professional growth.</p>
      </div>
    `
  },
  'event-feedback-form': {
    title: 'Event Feedback Questionnaire',
    slug: 'event-feedback-form',
    description: 'Collect post-event insights. Measure speaker scores, event catering satisfaction, facility navigation, and logistics overall.',
    category: 'Marketing',
    tags: ['Post-Event Survey', 'Conferences', 'Catering Ratings'],
    questions: [
      { questionType: 'rating_scale', questionText: 'Rate the value and quality of the keynote sessions:', required: true, sortOrder: 1, options: ['Poor', 'Fair', 'Average', 'Good', 'Superb'] },
      { questionType: 'checkboxes', questionText: 'Which sessions did you actively participate in?', required: false, sortOrder: 2, options: ['Opening Keynote', 'Development Panels', 'Interactive Workshops', 'Networking Lounge'] },
      { questionType: 'long_answer', questionText: 'What can we improve for next year’s event in terms of scheduling and facilities?', required: false, sortOrder: 3, options: [] }
    ],
    seoTitle: 'Event Feedback Surveys & Conference Forms | Questionnaire Maker',
    seoDescription: 'Build professional, post-event feedback forms instantly. Measure speaker ratings, panel reviews, catering quality, and logistics dashboards.',
    content: `
      <h1>Post-Event Feedback Questionnaire Strategies for Success</h1>
      <p>Running high-profile physical or digital conferences requires deep logistical coordination. Post-event surveys gather speaker reviews, venue ratings, and catering feedback to help organizers refine scheduling, budgets, and marketing plans for next year.</p>
      
      <h2>Structuring Post-Event Questionnaires</h2>
      <ul>
        <li><strong>Immediate Timing:</strong> Distributing surveys via mobile web views or QR codes right after sessions ensures high-quality feedback.</li>
        <li><strong>Detailed Ratings:</strong> Rate individual tracks, workshops, and facilities to evaluate venue quality.</li>
        <li><strong>Actionable Feedback:</strong> Capture open-ended criticisms to identify scheduling, catering, and seating bottleneck issues.</li>
      </ul>

      <h2>FAQ</h2>
      <div class="faq-section">
        <h3>How do you write a good event survey?</h3>
        <p>Keep it simple and limited to 5-10 questions. Start with a rating scale for keynote values and end with open-ended feedback on logistics.</p>
      </div>
    `
  },
  'healthcare-survey-template': {
    title: 'Healthcare Patient Experience Survey',
    slug: 'healthcare-survey-template',
    description: 'Ensure clinical standards. Request patient feedback on communication, nurse coordination, waiting room cleanliness, and appointment scheduling.',
    category: 'Healthcare',
    tags: ['Patient Satisfaction', 'Clinical Review', 'Medical Services'],
    questions: [
      { questionType: 'rating_scale', questionText: 'Rate the speed of the appointment scheduling process:', required: true, sortOrder: 1, options: ['1 (Slow)', '2', '3', '4', '5 (Fast)'] },
      { questionType: 'yes_no', questionText: 'Did our medical practitioners clearly explain your treatment plans?', required: true, sortOrder: 2, options: ['Yes', 'No'] },
      { questionType: 'long_answer', questionText: 'Provide suggestions to make clinical visits more comfortable and productive:', required: false, sortOrder: 3, options: [] }
    ],
    seoTitle: 'Healthcare Patient Experience Surveys | Questionnaire Maker',
    seoDescription: 'Create clean, compliant, and patient-first healthcare experience questionnaires. Collect feedback on staff communication, check-in, and schedules.',
    content: `
      <h1>Healthcare Patient Experience Surveys - Medical Best Practices</h1>
      <p>Clinical providers use experience questionnaires to evaluate scheduling speeds, nurse communication, and follow-ups. Providing clear, accessible interfaces is critical for older or impaired patients submitting responses from home.</p>
      
      <h2>Designing Patient Surveys</h2>
      <ul>
        <li><strong>Doctor-Patient Communication:</strong> Clear yes/no checkpoints measure how easily patients could understand their treatment instructions.</li>
        <li><strong>Easy-to-Use UI:</strong> Clean layout styling and responsive designs allow patients to submit reviews on tablets or phones.</li>
        <li><strong>Logistics and Check-Ins:</strong> Multiple choice groups map waiting room times, nurse response rates, and staff friendliness.</li>
      </ul>

      <h2>FAQ</h2>
      <div class="faq-section">
        <h3>Can patient surveys improve care quality?</h3>
        <p>Yes, analyzing structured feedback helps clinical leadership improve training, scheduling, and staff allocations across departments.</p>
      </div>
    `
  },
  'business-survey-template': {
    title: 'Business Alignment & Stakeholder Survey',
    slug: 'business-survey-template',
    description: 'Align corporate directives. Measure stakeholder coordination, core workflow efficiencies, and strategic planning.',
    category: 'Business',
    tags: ['B2B Surveys', 'Corporate Planning', 'Workflow Alignment'],
    questions: [
      { questionType: 'linear_scale', questionText: 'On a 1-10 scale, rate the strategic alignment across departments:', required: true, sortOrder: 1, options: ['1', '10'] },
      { questionType: 'multiple_choice', questionText: 'Select your primary operating channel:', required: true, sortOrder: 2, options: ['B2B Solutions', 'Direct-to-Consumer (D2C)', 'Enterprise Retails', 'SaaS Consulting'] },
      { questionType: 'long_answer', questionText: 'What is the main bottleneck preventing rapid rollout of our software features?', required: false, sortOrder: 3, options: [] }
    ],
    seoTitle: 'Business Survey Templates & Stakeholder Forms | Questionnaire Maker',
    seoDescription: 'Conduct B2B and internal stakeholder surveys. Optimize strategic planning, department alignment, and workflow benchmarks for free.',
    content: `
      <h1>Business Alignment and Stakeholder Survey Design</h1>
      <p>Strategic B2B operations and corporate coordination require input from diverse stakeholders. Standard business alignment surveys track communication, budgeting issues, and feature planning to improve operational efficiency.</p>
      
      <h2>Core Building Blocks of Business Surveys</h2>
      <ul>
         <li><strong>Workflow Efficiencies:</strong> Gather feedback on software systems and communication pipelines to identify bottlenecks.</li>
         <li><strong>Strategic Alignment:</strong> Linear scales help assess alignment between executive goals and day-to-day operations.</li>
         <li><strong>Actionable Metrics:</strong> Provide business teams with responsive charts to analyze strategic goals and plan resource allocations.</li>
      </ul>
    `
  },
  'research-questionnaire': {
    title: 'Academic & Scientific Research Survey',
    slug: 'research-questionnaire',
    description: 'Conduct scientific and academic surveys. Supports detailed Likert scales, demographic fields, list selection, and file uploads.',
    category: 'Research',
    tags: ['Academic Surveys', 'Likert Scale', 'Data Collection'],
    questions: [
      { questionType: 'multiple_choice', questionText: 'Select your experience tier:', required: true, sortOrder: 1, options: ['Undergraduate', 'Postgraduate', 'PhD Candidate', 'Postdoctoral Fellow'] },
      { questionType: 'rating_scale', questionText: 'Express alignment with the following hypothesis:', required: true, sortOrder: 2, options: ['Strongly Disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly Agree'] },
      { questionType: 'long_answer', questionText: 'Describe experimental anomalies or edge cases noted in the findings:', required: false, sortOrder: 3, options: [] }
    ],
    seoTitle: 'Academic Research Questionnaire Templates | Structured Survey',
    seoDescription: 'Build scientific and academic research questionnaires. Deploy structured surveys with multiple choice grids, dates, and file attachment slots.',
    content: `
      <h1>Academic and Scientific Research Survey Compilation and Best Practices</h1>
      <p>Academic research requires solid methodology and structured survey design. Our free Questionnaire Maker provides customizable grids, multiple choice options, and rating scales to meet academic standards.</p>
      
      <h2>Optimizing Data Integrity in Surveys</h2>
      <ul>
        <li><strong>Standardized Scales:</strong> Using clear rating scales ensures consistent data for scientific analysis.</li>
        <li><strong>Demographic Profiling:</strong> Dropdowns help segment responses by demographic, major, or field of study.</li>
        <li><strong>Comprehensive Exporting:</strong> Download responses in CSV and JSON formats to easily load datasets into analysis tools like Python or R.</li>
      </ul>
    `
  },
  'free-questionnaire-maker': {
    title: 'The Best Free Questionnaire Maker Online',
    slug: 'free-questionnaire-maker',
    description: 'Create unlimited questionnaires, surveys, and forms completely free. Share with instant links and study beautiful user metrics without signup.',
    category: 'Tech',
    tags: ['Free Survey Maker', 'Form Builder', 'Unlimited Submissions'],
    questions: [
      { questionType: 'multiple_choice', questionText: 'Which tool was your primary questionnaire builder?', required: true, sortOrder: 1, options: ['Google Forms', 'Typeform', 'Tally Forms', 'Microsoft Forms', 'None (First survey)'] },
      { questionType: 'rating_scale', questionText: 'Rate the design and speed of Questionnaire Maker:', required: true, sortOrder: 2, options: ['Poor', 'Fair', 'Satisfactory', 'Very Good', 'Phenomenal'] },
      { questionType: 'yes_no', questionText: 'Will you select Questionnaire Maker for your next feedback survey?', required: true, sortOrder: 3, options: ['Yes', 'No'] }
    ],
    seoTitle: 'Free Questionnaire Maker Online | Create Surveys Without Signup',
    seoDescription: 'Create unlimited, mobile-friendly questionnaires online for free. Convert Word documents to forms with AI, share via QR code, and track analytical charts.',
    content: `
      <h1>Free Questionnaire Maker Online - Create Surveys, Forms & Polls Without Signup</h1>
      <p>Welcome to <strong>Questionnaire Maker</strong>, the best free tool to build, distribute, and analyze digital web questionnaires and feedback forms in seconds. This SaaS combines Google Forms simplicity, Typeform look-and-feel, and Tally's no-signup philosophy.</p>
      
      <h2>Core Features of Our Free Questionnaire Maker</h2>
      <ul>
        <li><strong>No Signup Required:</strong> Create and distribute surveys immediately. We generate secure edit and share tokens to keep your ownership secure without passwords.</li>
        <li><strong>AI Questionnaire Generator:</strong> Simply enter your survey topic and tone. Our generator builds a custom structured survey in seconds.</li>
        <li><strong>Word-to-Questionnaire conversion:</strong> Upload standard Microsoft Word (.docx) files. Our parser reads the questions and automatically builds the digital form.</li>
        <li><strong>Response Dashboards:</strong> Access real-time analytical reports, total responses, and export options (PDF, Excel, CSV) right in your browser.</li>
      </ul>

      <h2>Aesthetic Glassmorphic UI & Core Web Vitals</h2>
      <p>We designed this platform with responsive, high-contrast visual themes, fluid transitions, and clear mobile layouts. This ensures LCP stays under 2 seconds, helping questionnaires rank on search engines.</p>

      <h2>Frequently Asked Questions</h2>
      <div class="faq-section">
        <h3>Is Questionnaire Maker completely free?</h3>
        <p>Yes, you can create unlimited questionnaires and collect as many responses as you want, completely free of charge.</p>
        
        <h3>How can I view my edit and response dashboard?</h3>
        <p>When you create a questionnaire, we generate a unique edit link. Bookmark this link to access your responses and customize settings at any time.</p>
      </div>
    `
  }
};
