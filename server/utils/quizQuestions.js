// The quiz questions. "field" is the design field the answer is matched against.
// "value" must be one of the allowed values in the Design model; only the labels are translated.
export const QUIZ_QUESTIONS = [
  {
    id: 'occasion',
    field: 'occasions',
    text: { en: 'What is the occasion?', ar: 'ما هي المناسبة؟' },
    options: [
      { value: 'wedding', label: { en: 'Wedding', ar: 'زفاف' } },
      { value: 'eid', label: { en: 'Eid', ar: 'عيد' } },
      { value: 'engagement', label: { en: 'Engagement', ar: 'خطوبة' } },
      { value: 'party', label: { en: 'Party', ar: 'حفلة' } },
      { value: 'casual', label: { en: 'Everyday', ar: 'يومي' } },
    ],
  },
  {
    id: 'pattern',
    field: 'patternType',
    text: { en: 'Which pattern do you like?', ar: 'ما النقش الذي يعجبك؟' },
    options: [
      { value: 'mandala', label: { en: 'Mandala', ar: 'ماندالا' } },
      { value: 'floral', label: { en: 'Floral', ar: 'زهور' } },
      { value: 'peacock', label: { en: 'Peacock', ar: 'طاووس' } },
      { value: 'arabic', label: { en: 'Arabic style', ar: 'نقش عربي' } },
      { value: 'geometric', label: { en: 'Geometric', ar: 'هندسي' } },
      { value: 'minimal', label: { en: 'Minimal', ar: 'بسيط' } },
    ],
  },
  {
    id: 'density',
    field: 'density',
    text: { en: 'How detailed should it be?', ar: 'ما مقدار التفاصيل التي تريدها؟' },
    options: [
      { value: 'light', label: { en: 'Light and simple', ar: 'خفيف وبسيط' } },
      { value: 'medium', label: { en: 'Medium', ar: 'متوسط' } },
      { value: 'heavy', label: { en: 'Rich and detailed', ar: 'مزخرف ومفصّل' } },
    ],
  },
  {
    id: 'placement',
    field: 'placement',
    text: { en: 'Where do you want it?', ar: 'أين تريد الحناء؟' },
    options: [
      { value: 'fingers', label: { en: 'Fingers', ar: 'الأصابع' } },
      { value: 'wrist', label: { en: 'Wrist', ar: 'المعصم' } },
      { value: 'back-hand', label: { en: 'Back of the hand', ar: 'ظهر اليد' } },
      { value: 'full-hand', label: { en: 'Full hand', ar: 'اليد كاملة' } },
      { value: 'feet', label: { en: 'Feet', ar: 'القدمان' } },
    ],
  },
  {
    id: 'mood',
    field: 'mood',
    text: { en: 'What feeling do you want?', ar: 'ما الإحساس الذي تريده؟' },
    options: [
      { value: 'elegant', label: { en: 'Elegant', ar: 'أنيق' } },
      { value: 'bold', label: { en: 'Bold', ar: 'جريء' } },
      { value: 'playful', label: { en: 'Playful', ar: 'مرح' } },
      { value: 'traditional', label: { en: 'Traditional', ar: 'تقليدي' } },
      { value: 'modern', label: { en: 'Modern', ar: 'عصري' } },
    ],
  },
];