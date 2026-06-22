/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { DB, generateId } from './server/db.js';
import { generateQuestionnaireAI, parseDocumentToQuestionnaire } from './server/geminiService.js';
import { SEO_TEMPLATES } from './server/seoTemplates.js';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware
  app.use(express.json({ limit: '15mb' }));

  // API Route - Health Check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'healthy', timestamp: new Date().toISOString() });
  });

  // API Route - List public questionnaires and templates for exploration
  app.get('/api/questionnaires', (req, res) => {
    const { category, search, onlyTemplates } = req.query;
    let list = DB.getQuestionnaires();

    // Filter by public or templates
    list = list.filter(q => q.public);

    if (category && category !== 'All') {
      list = list.filter(q => q.category.toLowerCase() === String(category).toLowerCase());
    }

    if (search) {
      const q = String(search).toLowerCase();
      list = list.filter(
        qObj =>
          qObj.title.toLowerCase().includes(q) ||
          qObj.description.toLowerCase().includes(q) ||
          qObj.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    res.json(list);
  });

  // API Route - Create a questionnaire
  app.post('/api/questionnaires', (req, res) => {
    const { title, description, category, tags, coverImage, public: isPublic } = req.body;
    
    if (!title) {
       res.status(400).json({ error: 'Title is required' });
       return;
    }

    const editToken = 'edit_' + generateId(16);
    // Create clear SEO-friendly slug
    let slugCandidate = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    if (!slugCandidate) slugCandidate = 'untitled-survey';
    const slug = `${slugCandidate}-${generateId(5)}`;

    const newQ = DB.createQuestionnaire({
      title,
      description: description || '',
      category: category || 'Business',
      tags: tags || [],
      coverImage: coverImage || null,
      ownerToken: editToken,
      public: !!isPublic,
      slug
    });

    res.json({
      success: true,
      questionnaire: newQ,
      editToken,
      shareUrl: `/q/${newQ.id}`,
      editUrl: `/edit/${newQ.id}?editToken=${editToken}`
    });
  });

  // API Route - Get questionnaire by ID or slug (supports public visual display and owner edits)
  app.get('/api/questionnaires/:idOrSlug', (req, res) => {
    const { idOrSlug } = req.params;
    const { editToken } = req.query;

    // Direct lookup by ID or slug
    let q = DB.getQuestionnaireById(idOrSlug);
    if (!q) {
      q = DB.getQuestionnaireBySlug(idOrSlug);
    }

    // Lazy load standard SEO templates to DB if first access attempt
    if (!q && SEO_TEMPLATES[idOrSlug] && idOrSlug !== 'questionnaire-templates') {
      const template = SEO_TEMPLATES[idOrSlug];
      const ownerToken = 'owner-' + idOrSlug;
      q = DB.createQuestionnaire({
        title: template.title,
        description: template.description,
        category: template.category,
        tags: template.tags,
        coverImage: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=80',
        ownerToken: ownerToken,
        public: true,
        slug: template.slug
      });
      
      // Save questions in DB
      DB.setQuestions(q.id, template.questions);
    }

    if (!q) {
       res.status(404).json({ error: 'Questionnaire not found' });
       return;
    }

    const questions = DB.getQuestions(q.id);
    const hasEditToken = editToken && (
      q.ownerToken === editToken || 
      DB.getEditRequests(q.id).some(reqObj => reqObj.temporaryToken === editToken && reqObj.status === 'approved')
    );

    res.json({
      questionnaire: q,
      questions,
      isOwner: !!hasEditToken
    });
  });

  // API Route - Update meta details of a questionnaire
  app.put('/api/questionnaires/:id', (req, res) => {
    const { id } = req.params;
    const { editToken } = req.query;
    const { title, description, category, tags, coverImage, public: isPublic } = req.body;

    const q = DB.getQuestionnaireById(id);
    if (!q) {
       res.status(404).json({ error: 'Questionnaire not found' });
       return;
    }

    // Auth check
    const isTempToken = DB.getEditRequests(q.id).some(reqObj => reqObj.temporaryToken === editToken && reqObj.status === 'approved');
    if (q.ownerToken !== editToken && !isTempToken) {
       res.status(403).json({ error: 'Unauthorized credentials' });
       return;
    }

    const updated = DB.updateQuestionnaire(id, {
      title,
      description,
      category,
      tags,
      coverImage,
      public: !!isPublic
    });

    res.json({ success: true, questionnaire: updated });
  });

  // API Route - Override or Save questions
  app.post('/api/questionnaires/:id/questions', (req, res) => {
    const { id } = req.params;
    const { editToken } = req.query;
    const { questions } = req.body; // Array of questions

    const q = DB.getQuestionnaireById(id);
    if (!q) {
       res.status(404).json({ error: 'Questionnaire not found' });
       return;
    }

    const isTempToken = DB.getEditRequests(q.id).some(reqObj => reqObj.temporaryToken === editToken && reqObj.status === 'approved');
    if (q.ownerToken !== editToken && !isTempToken) {
       res.status(403).json({ error: 'Unauthorized' });
       return;
    }

    const saved = DB.setQuestions(id, questions);
    res.json({ success: true, questions: saved });
  });

  // API Route - Submit responses from candidate
  app.post('/api/questionnaires/:id/responses', (req, res) => {
    const { id } = req.params;
    const { answers } = req.body; // { questionId: value }[] or similar

    const q = DB.getQuestionnaireById(id);
    if (!q) {
       res.status(404).json({ error: 'Questionnaire not found' });
       return;
    }

    const response = DB.addResponse(id, answers);
    res.json({ success: true, response });
  });

  // API Route - Get questionnaire response data & analytics (charts)
  app.get('/api/questionnaires/:id/responses', (req, res) => {
    const { id } = req.params;
    const { editToken } = req.query;

    const q = DB.getQuestionnaireById(id);
    if (!q) {
       res.status(404).json({ error: 'Questionnaire not found' });
       return;
    }

    const isTempToken = DB.getEditRequests(q.id).some(reqObj => reqObj.temporaryToken === editToken && reqObj.status === 'approved');
    if (q.ownerToken !== editToken && !isTempToken) {
       res.status(403).json({ error: 'Unauthorized' });
       return;
    }

    const responses = DB.getResponses(id);
    const questions = DB.getQuestions(id);

    res.json({ responses, questions });
  });

  // API Route - Request Edit Access
  app.post('/api/questionnaires/:id/edit-requests', (req, res) => {
    const { id } = req.params;
    const { requesterName, requesterEmail, reason } = req.body;

    if (!requesterName || !requesterEmail || !reason) {
       res.status(400).json({ error: 'All fields (name, email, reason) are required.' });
       return;
    }

    const reqObj = DB.addEditRequest(id, requesterName, requesterEmail, reason);
    res.json({ success: true, editRequest: reqObj });
  });

  // API Route - Get active requests (For Owner Control Panel)
  app.get('/api/questionnaires/:id/edit-requests', (req, res) => {
    const { id } = req.params;
    const { editToken } = req.query;

    const q = DB.getQuestionnaireById(id);
    if (!q) {
       res.status(404).json({ error: 'Questionnaire not found' });
       return;
    }

    if (q.ownerToken !== editToken) {
       res.status(403).json({ error: 'Unauthorized' });
       return;
    }

    const requests = DB.getEditRequests(id);
    res.json(requests);
  });

  // API Route - Approve Edit Request & generate temporal token
  app.post('/api/questionnaires/:id/edit-requests/:reqId/approve', (req, res) => {
    const { id, reqId } = req.params;
    const { editToken } = req.query;

    const q = DB.getQuestionnaireById(id);
    if (!q) {
       res.status(404).json({ error: 'Questionnaire not found' });
       return;
    }

    if (q.ownerToken !== editToken) {
       res.status(403).json({ error: 'Unauthorized' });
       return;
    }

    const tempToken = 'temp_' + generateId(16);
    const updatedRequest = DB.updateEditRequestStatus(reqId, 'approved', tempToken);
    
    res.json({ success: true, editRequest: updatedRequest, tempToken });
  });

  // API Route - Decline Edit Request
  app.post('/api/questionnaires/:id/edit-requests/:reqId/decline', (req, res) => {
    const { id, reqId } = req.params;
    const { editToken } = req.query;

    const q = DB.getQuestionnaireById(id);
    if (!q) {
       res.status(404).json({ error: 'Questionnaire not found' });
       return;
    }

    if (q.ownerToken !== editToken) {
       res.status(403).json({ error: 'Unauthorized' });
       return;
    }

    const updatedRequest = DB.updateEditRequestStatus(reqId, 'declined');
    res.json({ success: true, editRequest: updatedRequest });
  });

  // AI Questionnaire Generator Endpoint
  app.post('/api/ai/generate', async (req, res) => {
    const { topic, count, tone } = req.body;
    if (!topic) {
       res.status(400).json({ error: 'Topic is required.' });
       return;
    }

    try {
      const result = await generateQuestionnaireAI(topic, count || 10, tone || 'Professional');
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'AI Generation failed' });
    }
  });

  // Word Document (.docx) automatic parser to form
  app.post('/api/docx/convert', async (req, res) => {
    const { fileBase64 } = req.body;
    if (!fileBase64) {
       res.status(400).json({ error: 'fileBase64 is required.' });
       return;
    }

    try {
      const buffer = Buffer.from(fileBase64, 'base64');
      const mammoth = await import('mammoth');
      const extraction = await mammoth.default.extractRawText({ buffer });
      const rawText = extraction.value;

      const questionnaireData = await parseDocumentToQuestionnaire(rawText);
      res.json(questionnaireData);
    } catch (err: any) {
      console.error('Word Conversion failed:', err);
      res.status(500).json({ error: err.message || 'Failed parsing docx file.' });
    }
  });

  // Resolver to dynamically determine the host (supporting developer, preview & custom aliases)
  const getHostUrl = (req: express.Request) => {
    if (process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL') {
      return process.env.APP_URL;
    }
    const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'http';
    const host = req.headers.host || 'localhost:3000';
    let cleanHost = host;
    if (typeof cleanHost === 'string' && cleanHost.includes('ais-dev-')) {
      cleanHost = cleanHost.replace('ais-dev-', 'ais-pre-');
    }
    return `${protocol}://${cleanHost}`;
  };

  // SEO XML Sitemap Endpoint
  app.get('/sitemap.xml', (req, res) => {
    const publicQ = DB.getQuestionnaires().filter(q => q.public);
    const sitemapLines = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
    ];

    // Core paths
    const corePaths = [
      '',
      '/questionnaire-templates',
      '/customer-feedback-questionnaire',
      '/employee-survey-template',
      '/market-research-questionnaire',
      '/education-questionnaire',
      '/event-feedback-form',
      '/healthcare-survey-template',
      '/business-survey-template',
      '/research-questionnaire',
      '/free-questionnaire-maker'
    ];

    const host = getHostUrl(req);

    corePaths.forEach(p => {
      sitemapLines.push('  <url>');
      sitemapLines.push(`    <loc>${host}${p}</loc>`);
      sitemapLines.push('    <changefreq>daily</changefreq>');
      sitemapLines.push('    <priority>1.0</priority>');
      sitemapLines.push('  </url>');
    });

    publicQ.forEach(q => {
      sitemapLines.push('  <url>');
      sitemapLines.push(`    <loc>${host}/q/${q.id}</loc>`);
      sitemapLines.push('    <changefreq>weekly</changefreq>');
      sitemapLines.push('    <priority>0.7</priority>');
      sitemapLines.push('  </url>');
    });

    sitemapLines.push('</urlset>');

    res.header('Content-Type', 'application/xml');
    res.send(sitemapLines.join('\n'));
  });

  // SEO Robots.txt Endpoint
  app.get('/robots.txt', (req, res) => {
    const host = getHostUrl(req);
    res.type('text/plain');
    res.send(`User-agent: *
Allow: /
Disallow: /edit/
Disallow: /api/

Sitemap: ${host}/sitemap.xml`);
  });

  // Helper to inject SEO meta & rich HTML blocks into index.html
  const handleSeoRouteAndInject = (targetSlug: string) => {
    return (req: express.Request, res: express.Response) => {
      const template = SEO_TEMPLATES[targetSlug];
      const distIndex = path.join(process.cwd(), 'dist', 'index.html');
      const localIndex = path.join(process.cwd(), 'index.html');
      
      const indexPath = process.env.NODE_ENV === 'production' && fs.existsSync(distIndex)
        ? distIndex
        : localIndex;

      if (!fs.existsSync(indexPath)) {
        res.status(404).send('Index file not found');
        return;
      }

      fs.readFile(indexPath, 'utf8', (err, html) => {
        if (err) {
          res.status(500).send('Error reading template');
          return;
        }

        if (!template) {
          res.send(html);
          return;
        }

        const host = getHostUrl(req);

        // Schema JSON-LD blocks
        const faqSchema = {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          'mainEntity': [
            {
              '@type': 'Question',
              'name': 'Is it completely free with no signup requirements?',
              'acceptedAnswer': {
                '@type': 'Answer',
                'text': 'Yes! Questionnaire Maker lets you create unlimited questionnaires, surveys, and forms completely free of charge and distribute them instantly without tedious signup passwords.'
              }
            },
            {
               '@type': 'Question',
               'name': 'How do I upload Microsoft Word forms?',
               'acceptedAnswer': {
                 '@type': 'Answer',
                 'text': 'Simply drag and drop or upload your .docx Word document. Our advanced server-side parser scans paragraphs, options, and scales, compiling them automatically into fully functioning dynamic surveys.'
               }
            }
          ]
        };

        const breadcrumbSchema = {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          'itemListElement': [
            {
              '@type': 'ListItem',
              'position': 1,
              'name': 'Home',
              'item': host
            },
            {
              '@type': 'ListItem',
              'position': 2,
              'name': template.title,
              'item': `${host}/${template.slug}`
            }
          ]
        };

        const softwareSchema = {
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          'name': 'Questionnaire Maker',
          'operatingSystem': 'All',
          'applicationCategory': 'BusinessApplication',
          'offers': {
            '@type': 'Offer',
            'price': '0',
            'priceCurrency': 'USD'
          }
        };

        // Construct HTML injection
        const seoHeaderFields = `
    <title>${template.seoTitle}</title>
    <meta name="description" content="${template.seoDescription}" />
    <meta name="keywords" content="${template.tags.join(', ')}, free survey maker, online form builder" />
    <meta property="og:title" content="${template.seoTitle}" />
    <meta property="og:description" content="${template.seoDescription}" />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${template.seoTitle}" />
    <meta name="twitter:description" content="${template.seoDescription}" />
    <link rel="canonical" href="${host}/${template.slug}" />
    <script type="application/ld+json">${JSON.stringify(faqSchema)}</script>
    <script type="application/ld+json">${JSON.stringify(breadcrumbSchema)}</script>
    <script type="application/ld+json">${JSON.stringify(softwareSchema)}</script>
        `;

        const visibleSeoParagraphs = `
        <div id="seo-rich-content" style="display:none;" aria-hidden="true">
          ${template.content}
        </div>
        `;

        let updatedHtml = html
          .replace(/<title>.*?<\/title>/, '')
          .replace(/<meta name="description" content=".*?" \/>/, '')
          .replace(/<meta property="og:title" content=".*?" \/>/, '')
          .replace(/<meta property="og:description" content=".*?" \/>/, '')
          .replace(/<meta name="twitter:title" content=".*?" \/>/, '')
          .replace(/<meta name="twitter:description" content=".*?" \/>/, '')
          .replace('<head>', `<head>${seoHeaderFields}`)
          .replace('<body>', `<body>${visibleSeoParagraphs}`);

        res.send(updatedHtml);
      });
    };
  };

  // Bind SEO Friendly route pre-renders
  Object.keys(SEO_TEMPLATES).forEach(slug => {
    app.get(`/${slug}`, handleSeoRouteAndInject(slug));
  });

  // Direct edit and submission paths dynamic SEO pre-rendering support (Rich Social Previews)
  app.get('/q/:idOrSlug', (req, res) => {
    const idOrSlug = req.params.idOrSlug;
    let targetTitle = "Active Public Questionnaire";
    let targetDesc = "Fill out this interactive online survey and submit your responses completely free.";
    let tags: string[] = ["form", "survey"];
    
    // Lazy load the questionnaire template to DB first if it is a template slug
    let questionnaire = DB.getQuestionnaireById(idOrSlug) || DB.getQuestionnaireBySlug(idOrSlug);
    
    if (!questionnaire && SEO_TEMPLATES[idOrSlug] && idOrSlug !== 'questionnaire-templates') {
      const templateVal = SEO_TEMPLATES[idOrSlug];
      const ownerToken = 'owner-' + idOrSlug;
      questionnaire = DB.createQuestionnaire({
        title: templateVal.title,
        description: templateVal.description,
        category: templateVal.category,
        tags: templateVal.tags,
        coverImage: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=80',
        ownerToken: ownerToken,
        public: true,
        slug: templateVal.slug
      });
      DB.setQuestions(questionnaire.id, templateVal.questions);
    }

    if (questionnaire) {
      targetTitle = questionnaire.title;
      targetDesc = questionnaire.description || "Live Dynamic Survey - submit inputs instantly.";
      if (questionnaire.tags) {
        tags = questionnaire.tags;
      }
    } else if (SEO_TEMPLATES[idOrSlug]) {
      targetTitle = SEO_TEMPLATES[idOrSlug].title;
      targetDesc = SEO_TEMPLATES[idOrSlug].description;
      tags = SEO_TEMPLATES[idOrSlug].tags;
    }

    const distIndex = path.join(process.cwd(), 'dist', 'index.html');
    const localIndex = path.join(process.cwd(), 'index.html');
    const indexPath = process.env.NODE_ENV === 'production' && fs.existsSync(distIndex)
      ? distIndex
      : localIndex;

    if (!fs.existsSync(indexPath)) {
      res.status(404).send('Index file not found');
      return;
    }

    fs.readFile(indexPath, 'utf8', (err, html) => {
      if (err) {
        res.status(500).send('Error reading index file');
        return;
      }

      const host = getHostUrl(req);
      const cleanTitle = `${targetTitle} | Live Form Preview`;

      // Questionnaire structured JSON-LD schema
      const surveySchema = {
        '@context': 'https://schema.org',
        '@type': 'CreativeWork',
        'name': targetTitle,
        'description': targetDesc,
        'keywords': tags.join(', '),
        'genre': 'questionnaire-form',
        'audience': {
          '@type': 'Audience',
          'audienceType': 'Public Survey Respondents'
        }
      };

      const breadcrumbSchema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        'itemListElement': [
          {
            '@type': 'ListItem',
            'position': 1,
            'name': 'Home',
            'item': host
          },
          {
            '@type': 'ListItem',
            'position': 2,
            'name': targetTitle,
            'item': `${host}/q/${idOrSlug}`
          }
        ]
      };

      const seoHeaderFields = `
    <title>${cleanTitle}</title>
    <meta name="description" content="${targetDesc}" />
    <meta name="keywords" content="${tags.join(', ')}, free survey maker, online form builder" />
    <meta property="og:title" content="${cleanTitle}" />
    <meta property="og:description" content="${targetDesc}" />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${cleanTitle}" />
    <meta name="twitter:description" content="${targetDesc}" />
    <link rel="canonical" href="${host}/q/${idOrSlug}" />
    <script type="application/ld+json">${JSON.stringify(surveySchema)}</script>
    <script type="application/ld+json">${JSON.stringify(breadcrumbSchema)}</script>
      `;

      let updatedHtml = html
        .replace(/<title>.*?<\/title>/, '')
        .replace(/<meta name="description" content=".*?" \/>/, '')
        .replace(/<meta property="og:title" content=".*?" \/>/, '')
        .replace(/<meta property="og:description" content=".*?" \/>/, '')
        .replace(/<meta name="twitter:title" content=".*?" \/>/, '')
        .replace(/<meta name="twitter:description" content=".*?" \/>/, '')
        .replace('<head>', `<head>${seoHeaderFields}`);

      res.send(updatedHtml);
    });
  });

  // Vite integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    // SPA Fallback
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Questionnaire Maker online at http://localhost:${PORT}`);
  });
}

startServer();
