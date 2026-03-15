import { Subject, Question, AppData } from './types';

export const DEFAULT_SUBJECTS: Subject[] = [
  {
    id: 'math-1',
    name: 'Toán Học Bản Làng',
    icon: 'Calculator',
    questionsCount: 10,
    description: 'Học toán qua các ví dụ thực tế về đong gạo, đếm trâu, tính diện tích ruộng bậc thang.'
  },
  {
    id: 'logic-1',
    name: 'Tư Duy Logic',
    icon: 'Brain',
    questionsCount: 8,
    description: 'Rèn luyện trí thông minh qua các câu đố dân gian và bài toán logic.'
  },
  {
    id: 'nature-1',
    name: 'Khám Phá Tự Nhiên',
    icon: 'Mountain',
    questionsCount: 12,
    description: 'Tìm hiểu về cây cỏ, thời tiết và địa lý vùng cao.'
  }
];

export const DEMO_QUESTIONS: Question[] = [
  {
    id: 'q1',
    subjectId: 'math-1',
    content: 'Nhà A Páo có 5 con trâu. Hôm nay A Páo mua thêm 3 con trâu nữa. Hỏi nhà A Páo có tất cả bao nhiêu con trâu?',
    type: 'multiple-choice',
    options: ['7 con', '8 con', '9 con', '10 con'],
    correctAnswer: '8 con',
    explanation: 'Phép tính: 5 + 3 = 8.',
    difficulty: 'easy'
  },
  {
    id: 'q2',
    subjectId: 'math-1',
    content: 'Một bao gạo nặng 50kg. Nếu chia đều vào 5 túi nhỏ, mỗi túi nặng bao nhiêu kg?',
    type: 'multiple-choice',
    options: ['5kg', '8kg', '10kg', '12kg'],
    correctAnswer: '10kg',
    explanation: 'Phép tính: 50 / 5 = 10.',
    difficulty: 'easy'
  },
  {
    id: 'q3',
    subjectId: 'math-1',
    content: 'Diện tích một thửa ruộng bậc thang hình chữ nhật có chiều dài 20m và chiều rộng 5m là bao nhiêu?',
    type: 'multiple-choice',
    options: ['80m²', '100m²', '120m²', '150m²'],
    correctAnswer: '100m²',
    explanation: 'Diện tích = Dài x Rộng = 20 x 5 = 100.',
    difficulty: 'medium'
  }
];

export const INITIAL_DATA: AppData = {
  subjects: DEFAULT_SUBJECTS,
  questions: DEMO_QUESTIONS,
  sessions: [],
  progress: {
    totalAttempts: 0,
    averageScore: 0,
    streakDays: 0,
    weakTopics: [],
    mountainHeight: 0
  },
  settings: {
    theme: 'light',
    soundEnabled: true,
    autoSave: true,
    model: 'gemini-3-flash-preview'
  }
};

export const MODELS = [
  { id: 'gemini-3-flash-preview', name: 'Gemini 3 Flash (Nhanh)' },
  { id: 'gemini-3.1-pro-preview', name: 'Gemini 3.1 Pro (Thông minh)' },
  { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash (Ổn định)' }
];
