import { MetadataRoute } from 'next';
import { guides } from '@/data/guides';
import { blogPosts } from '@/data/blog';
import { toolCategories } from '@/data/categories';
import { EXAM_CATEGORIES, EXAM_DATABASE, categoryToSlug } from '@/lib/data/exams';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://utilityspace.online';

  const staticCoreRoutes = [
    '',
    '/tools',
    '/calculators',
    '/guides',
    '/blog',
    '/about',
    '/contact',
    '/privacy',
    '/terms',
    '/disclaimer',
  ];

  const categoryRoutes = toolCategories.map((cat) => `/tools/${cat.name.toLowerCase()}`);

  const toolRoutes = [
    // Image Tools
    '/tools/image/compressor',
    '/tools/image/converter',
    '/tools/image/resizer',
    '/tools/image/cropper',
    '/tools/image/rotate-flip',
    '/tools/image/inspector',
    '/tools/image/favicon-generator',
    // Text Tools
    '/tools/text/case-converter',
    '/tools/text/character-analyzer',
    '/tools/text/find-replace',
    '/tools/text/remove-blank-lines',
    '/tools/text/remove-duplicate-lines',
    '/tools/text/remove-spaces',
    '/tools/text/reverse-text',
    '/tools/text/slug-generator',
    '/tools/text/sort-lines',
    '/tools/text/text-compare',
    '/tools/text/word-counter',
    '/tools/text/markdown-editor',
    // Developer Tools
    '/tools/developer/base64',
    '/tools/developer/hash-generator',
    '/tools/developer/html-entities',
    '/tools/developer/json-formatter',
    '/tools/developer/jwt-decoder',
    '/tools/developer/password-generator',
    '/tools/developer/qr-code-generator',
    '/tools/developer/barcode-generator',
    '/tools/developer/csv-json-converter',
    '/tools/developer/color-converter',
    '/tools/developer/regex-tester',
    '/tools/developer/timestamp',
    '/tools/developer/url-encoder',
    '/tools/developer/uuid-generator',
    '/tools/developer/xml-formatter',
    // PDF Tools
    '/tools/pdf/add-page-numbers',
    '/tools/pdf/compressor',
    '/tools/pdf/delete-pages',
    '/tools/pdf/extract-pages',
    '/tools/pdf/image-to-pdf',
    '/tools/pdf/merger',
    '/tools/pdf/rotate-pages',
    '/tools/pdf/splitter',
    // Student Tools
    '/tools/student/pomodoro-timer',
    '/tools/student/citation-generator',
    '/tools/student/flashcard-maker',
    '/tools/student/essay-analyzer',
    '/tools/student/unit-converter',
    // File Tools
    '/tools/files/zip-creator-extractor',
    '/tools/files/file-checksum-verifier',
    '/tools/files/file-inspector',
    '/tools/files/duplicate-file-finder',
    '/tools/files/invoice-generator',
    // Calculators
    '/calculators/age',
    '/calculators/attendance',
    '/calculators/average',
    '/calculators/bmi',
    '/calculators/cgpa',
    '/calculators/compound-interest',
    '/calculators/date-difference',
    '/calculators/discount',
    '/calculators/emi',
    '/calculators/exam-percentage',
    '/calculators/gpa',
    '/calculators/gst',
    '/calculators/mortgage',
    '/calculators/percentage',
    '/calculators/percentage-change',
    '/calculators/profit-loss',
    '/calculators/simple-interest',
    '/calculators/sip',
    '/calculators/salary',
    '/calculators/calorie',
    '/calculators/tip-split',
  ];

  const coreSitemapEntries = staticCoreRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1.0 : 0.8,
  }));

  const categoryEntries = categoryRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  const toolEntries = toolRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  const guideEntries = guides.map((guide) => ({
    url: `${baseUrl}${guide.href}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  const blogEntries = blogPosts.map((post) => ({
    url: `${baseUrl}${post.href}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  const examCoreRoutes = ['/exam-tools', '/exam-tools/studio'];
  const examCoreEntries = examCoreRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.9,
  }));

  const examCategoryEntries = EXAM_CATEGORIES.map((cat) => ({
    url: `${baseUrl}/exam-tools/${categoryToSlug(cat)}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  const examSpecificEntries = EXAM_DATABASE.map((exam) => ({
    url: `${baseUrl}/exam-tools/${categoryToSlug(exam.category)}/${exam.slug}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  return [
    ...coreSitemapEntries,
    ...categoryEntries,
    ...toolEntries,
    ...examCoreEntries,
    ...examCategoryEntries,
    ...examSpecificEntries,
    ...guideEntries,
    ...blogEntries,
  ];
}
