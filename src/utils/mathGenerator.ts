import { ADVENTURE_STATIONS, SKILL_META } from '../data/gameData';
import type {
  ChallengeFocus,
  Difficulty,
  MathQuestion,
  MathSkill,
  QuestionFormat,
} from '../types/game';

/** توليد رقم عشوائي صحيح شامل الحدين */
function randInt(min: number, max: number): number {
  const safeMin = Math.ceil(min);
  const safeMax = Math.floor(max);
  return Math.floor(Math.random() * (safeMax - safeMin + 1)) + safeMin;
}

/** خلط مصفوفة بطريقة Fisher-Yates */
function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * توليد 4 خيارات فريدة ومنطقية (واحد صحيح و3 مشتتات قريبة دون تكرار أو أعداد سالبة)
 */
function buildChoices(correct: number, spread = 8): number[] {
  const options = new Set<number>([correct]);
  const offsets = shuffle([
    -1, 1, -2, 2, -3, 3, -4, 4, -5, 5, -10, 10, -spread, spread,
  ]);

  for (const offset of offsets) {
    if (options.size >= 4) break;
    const candidate = correct + offset;
    if (candidate >= 0 && candidate !== correct) {
      options.add(candidate);
    }
  }

  // احتياط لضمان وجود 4 خيارات فريدة دائماً
  let fallback = correct + 1;
  while (options.size < 4) {
    if (fallback >= 0 && !options.has(fallback)) {
      options.add(fallback);
    }
    fallback++;
  }

  return shuffle(Array.from(options));
}

/** نصوص قصصية متناسبة مع كل محطة ورقم السؤال */
function getStationContext(stationId: number, questionIndex: number): {
  prompt: string;
  success: string;
} {
  const stepArabic = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس'][
    questionIndex % 5
  ];

  switch (stationId) {
    case 1:
      return {
        prompt: `حارس بوابة الغابة يطلب منك فك شيفرة النقش الحجري ${stepArabic} لتفتح البوابة:`,
        success: `رائع! أضاء النقش ${stepArabic} على البوابة وتقدمت خطوة واثقة نحو الغابة.`,
      };
    case 2:
      return {
        prompt: `الجسر الخشبي يحتاج إلى حساب دقيق لتثبيت اللوح ${stepArabic} فوق النهر:`,
        success: `ممتاز! ثبتّ اللوح ${stepArabic} بقوة وأصبح عبور الجسر أقرب الآن.`,
      };
    case 3:
      return {
        prompt: `صندوق الكريستال ${stepArabic} في الكهف مقفل بلغز عددي. احسب القيمة الصحيحة لفتحه:`,
        success: `أحسنت! انفتح الصندوق ${stepArabic} وتوهجت بلورات الكهف حولك.`,
      };
    case 4:
      return {
        prompt: `القافلة في الواحة تحتاج لمساعدتك في التحدي ${stepArabic} لتقسيم المؤن بعدل:`,
        success: `عمل متقن! وزّعت المؤن بعدل في المحطة ${stepArabic} وحصلت على جواهر الواحة.`,
      };
    case 5:
      return {
        prompt: `لتتسلّق الدرجة ${stepArabic} نحو قمة السحاب، اكتشف الرقم الصحيح في اللغز:`,
        success: `تقدم بطولي! صعدت الدرجة ${stepArabic} واقتربت كثيراً من قمة الجبل.`,
      };
    default:
      return {
        prompt: `القفل الذهبي ${stepArabic} في بوابة قلعة الكنز ينتظر الحل الصحيح ليُفتح:`,
        success: `مذهل! فُتح القفل الذهبي ${stepArabic} وبريق الكنز يزداد وضوحاً.`,
      };
  }
}

/** تحديد المهارة المناسبة بناءً على اختيار اللاعب ورقم المحطة */
function pickSkillForQuestion(
  stationId: number,
  focus: ChallengeFocus,
  questionIndex: number
): MathSkill {
  if (focus !== 'all') {
    return focus;
  }

  switch (stationId) {
    case 1:
      return questionIndex % 2 === 0 ? 'addition' : 'subtraction';
    case 2:
      return 'fractions_patterns';
    case 3:
      return 'multiplication';
    case 4:
      return 'division';
    case 5:
      return 'equations';
    case 6: {
      const mix: MathSkill[] = [
        'addition',
        'subtraction',
        'multiplication',
        'division',
        'equations',
      ];
      return mix[questionIndex % mix.length];
    }
    default:
      return 'addition';
  }
}

/** اختيار نمط العرض التفاعلي (اختيارات متعددة / معادلة ناقصة / إدخال رقمي سريع) */
function pickFormat(
  skill: MathSkill,
  difficulty: Difficulty,
  questionIndex: number
): QuestionFormat {
  if (skill === 'equations') {
    return questionIndex === 4 && difficulty !== 'beginner'
      ? 'numeric_input'
      : 'missing_number';
  }

  // في السؤال الرابع أو الخامس للمتوسط والخبير نتيح تجربة الإدخال الرقمي السريع للتنويع
  if (difficulty === 'expert' && (questionIndex === 2 || questionIndex === 4)) {
    return 'numeric_input';
  }
  if (difficulty === 'intermediate' && questionIndex === 3) {
    return 'numeric_input';
  }

  return 'choices';
}

/** بناء سؤال جمع مع شرح تفصيلي بخطوات تجزئة العشرات والآحاد */
function generateAddition(
  difficulty: Difficulty,
  format: QuestionFormat,
  ctx: { prompt: string; success: string },
  id: string
): MathQuestion {
  const ranges: Record<Difficulty, [number, number]> = {
    beginner: [4, 20],
    intermediate: [14, 58],
    expert: [35, 145],
  };
  const [min, max] = ranges[difficulty];
  const a = randInt(min, max);
  const b = randInt(min, max);
  const answer = a + b;

  const aTens = Math.floor(a / 10) * 10;
  const aOnes = a % 10;
  const bTens = Math.floor(b / 10) * 10;
  const bOnes = b % 10;

  const steps =
    a >= 10 || b >= 10
      ? [
          `نفكك العددين إلى عشرات وآحاد: (${aTens} + ${aOnes}) و (${bTens} + ${bOnes}).`,
          `نجمع العشرات أولاً: ${aTens} + ${bTens} = ${aTens + bTens}.`,
          `ثم نجمع الآحاد: ${aOnes} + ${bOnes} = ${aOnes + bOnes}.`,
          `أخيراً نجمع الناتجين معاً: ${aTens + bTens} + ${aOnes + bOnes} = ${answer}.`,
        ]
      : [
          `نبدأ من العدد الأكبر (${Math.max(a, b)}) ونعد تصاعدياً بمقدار (${Math.min(a, b)}).`,
          `عند إضافة ${b} إلى ${a} نحصل على الناتج ${answer}.`,
        ];

  return {
    id,
    skill: 'addition',
    skillLabel: SKILL_META.addition.label,
    format,
    storyPrompt: ctx.prompt,
    equationDisplay: `${a} + ${b} = ؟`,
    isLtrEquation: true,
    choices: format === 'numeric_input' ? [] : buildChoices(answer, 6),
    correctAnswer: answer,
    successStory: ctx.success,
    explanationTitle: `كيف نحسب ${a} + ${b} بسهولة؟`,
    explanationSteps: steps,
    explanationSummary: `الإجابة الصحيحة هي ${answer}`,
  };
}

/** بناء سؤال طرح مضمون الناتج غير السالب مع شرح خطوة بخطوة */
function generateSubtraction(
  difficulty: Difficulty,
  format: QuestionFormat,
  ctx: { prompt: string; success: string },
  id: string
): MathQuestion {
  const ranges: Record<Difficulty, [number, number]> = {
    beginner: [8, 25],
    intermediate: [24, 85],
    expert: [65, 190],
  };
  const [min, max] = ranges[difficulty];
  const x = randInt(min, max);
  const y = randInt(Math.max(3, Math.floor(min / 2)), max);
  const a = Math.max(x, y);
  const b = Math.min(x, y === x ? Math.max(2, y - randInt(2, 6)) : y);
  const answer = a - b;

  const bTens = Math.floor(b / 10) * 10;
  const bOnes = b % 10;

  const steps =
    b >= 10
      ? [
          `نقسّم العدد المطروح (${b}) إلى عشرات (${bTens}) وآحاد (${bOnes}).`,
          `نطرح العشرات أولاً: ${a} − ${bTens} = ${a - bTens}.`,
          `ثم نطرح الآحاد المتبقية: ${a - bTens} − ${bOnes} = ${answer}.`,
        ]
      : [
          `نبدأ من العدد ${a} ونرجع للخلف بمقدار ${b} خطوات.`,
          `وللتأكد بالجمع العكسي: ${answer} + ${b} = ${a}.`,
        ];

  return {
    id,
    skill: 'subtraction',
    skillLabel: SKILL_META.subtraction.label,
    format,
    storyPrompt: ctx.prompt,
    equationDisplay: `${a} − ${b} = ؟`,
    isLtrEquation: true,
    choices: format === 'numeric_input' ? [] : buildChoices(answer, 6),
    correctAnswer: answer,
    successStory: ctx.success,
    explanationTitle: `كيف نحسب ${a} − ${b} بوضوح؟`,
    explanationSteps: steps,
    explanationSummary: `الإجابة الصحيحة هي ${answer}`,
  };
}

/** بناء سؤال ضرب مع استراتيجية تعليمية ذكية */
function generateMultiplication(
  difficulty: Difficulty,
  format: QuestionFormat,
  ctx: { prompt: string; success: string },
  id: string
): MathQuestion {
  const [aRange, bRange]: [[number, number], [number, number]] =
    difficulty === 'beginner'
      ? [
          [2, 6],
          [2, 7],
        ]
      : difficulty === 'intermediate'
        ? [
            [3, 9],
            [4, 10],
          ]
        : [
            [6, 12],
            [6, 12],
          ];

  const a = randInt(aRange[0], aRange[1]);
  const b = randInt(bRange[0], bRange[1]);
  const answer = a * b;

  const steps: string[] = [];
  if (b <= 5) {
    const repeated = Array.from({ length: b }, () => a).join(' + ');
    steps.push(`الضرب يعني الجمع المتكرر: نجمع العدد ${a} عدد (${b}) مرات.`);
    steps.push(`${repeated} = ${answer}.`);
  } else {
    const split = 5;
    const rem = b - split;
    steps.push(`يمكننا تقسيم ${b} إلى (${split} + ${rem}) لتسهيل الضرب.`);
    steps.push(`نحسب أولاً: ${a} × ${split} = ${a * split}.`);
    steps.push(`ثم نحسب الجزء المتبقي: ${a} × ${rem} = ${a * rem}.`);
    steps.push(`نجمع الناتجين: ${a * split} + ${a * rem} = ${answer}.`);
  }

  return {
    id,
    skill: 'multiplication',
    skillLabel: SKILL_META.multiplication.label,
    format,
    storyPrompt: ctx.prompt,
    equationDisplay: `${a} × ${b} = ؟`,
    isLtrEquation: true,
    choices: format === 'numeric_input' ? [] : buildChoices(answer, a),
    correctAnswer: answer,
    successStory: ctx.success,
    explanationTitle: `طريقة ذكية لحساب ${a} × ${b}`,
    explanationSteps: steps,
    explanationSummary: `الإجابة الصحيحة هي ${answer}`,
  };
}

/**
 * بناء سؤال قسمة عادلة مضمونة تماماً:
 * المقسوم عليه دائماً >= 2 (استحالة القسمة على صفر) والناتج عدد صحيح بلا باقٍ
 */
function generateDivision(
  difficulty: Difficulty,
  format: QuestionFormat,
  ctx: { prompt: string; success: string },
  id: string
): MathQuestion {
  const [divRange, quotRange]: [[number, number], [number, number]] =
    difficulty === 'beginner'
      ? [
          [2, 5],
          [2, 6],
        ]
      : difficulty === 'intermediate'
        ? [
            [3, 9],
            [3, 10],
          ]
        : [
            [4, 12],
            [5, 12],
          ];

  const divisor = Math.max(2, randInt(divRange[0], divRange[1]));
  const quotient = randInt(quotRange[0], quotRange[1]);
  const dividend = divisor * quotient;

  return {
    id,
    skill: 'division',
    skillLabel: SKILL_META.division.label,
    format,
    storyPrompt: ctx.prompt,
    equationDisplay: `${dividend} ÷ ${divisor} = ؟`,
    isLtrEquation: true,
    choices: format === 'numeric_input' ? [] : buildChoices(quotient, 4),
    correctAnswer: quotient,
    successStory: ctx.success,
    explanationTitle: `كيف نقسم ${dividend} على ${divisor} بسهولة؟`,
    explanationSteps: [
      `القسمة تعني توزيع ${dividend} بالتساوي على ${divisor} مجموعات.`,
      `نستخدم الضرب العكسي ونسأل: ما العدد الذي نضربه في ${divisor} لنحصل على ${dividend}؟`,
      `بما أن ${divisor} × ${quotient} = ${dividend}، فإن الناتج هو ${quotient}.`,
    ],
    explanationSummary: `الإجابة الصحيحة هي ${quotient}`,
  };
}

/** بناء أسئلة الكسور المبسطة والأنماط العددية لمحطة جسر الكسور والأنماط */
function generateFractionsOrPatterns(
  difficulty: Difficulty,
  format: QuestionFormat,
  ctx: { prompt: string; success: string },
  questionIndex: number,
  id: string
): MathQuestion {
  const isPattern = questionIndex % 2 === 1;

  if (isPattern) {
    const step =
      difficulty === 'beginner'
        ? randInt(2, 5)
        : difficulty === 'intermediate'
          ? randInt(4, 9)
          : randInt(7, 15);
    const start =
      difficulty === 'beginner'
        ? randInt(2, 10)
        : difficulty === 'intermediate'
          ? randInt(5, 25)
          : randInt(12, 40);

    const n1 = start;
    const n2 = start + step;
    const n3 = start + step * 2;
    const answer = start + step * 3;

    return {
      id,
      skill: 'fractions_patterns',
      skillLabel: SKILL_META.fractions_patterns.label,
      format,
      storyPrompt: `${ctx.prompt} (اكتشف العدد التالي في النمط)`,
      equationDisplay: `${n1} ، ${n2} ، ${n3} ، [ ؟ ]`,
      isLtrEquation: false,
      choices: format === 'numeric_input' ? [] : buildChoices(answer, step),
      correctAnswer: answer,
      successStory: ctx.success,
      explanationTitle: 'كيف نكتشف القاعدة في النمط العددي؟',
      explanationSteps: [
        `نحسب الفرق بين كل عددين متتاليين: ${n2} − ${n1} = ${step}.`,
        `نتأكد من الخطوة التالية: ${n3} − ${n2} = ${step}، إذن النمط يزيد بمقدار ${step} في كل مرة.`,
        `نضيف ${step} إلى آخر عدد: ${n3} + ${step} = ${answer}.`,
      ],
      explanationSummary: `العدد التالي في النمط هو ${answer}`,
    };
  }

  // سؤال كسور عددية واضحة (نصف / ربع / ثلث / ثلاثة أرباع)
  const fractionTypes =
    difficulty === 'beginner'
      ? [
          { num: 1, den: 2, label: 'نصف (1/2)' },
          { num: 1, den: 4, label: 'ربع (1/4)' },
        ]
      : difficulty === 'intermediate'
        ? [
            { num: 1, den: 2, label: 'نصف (1/2)' },
            { num: 1, den: 3, label: 'ثلث (1/3)' },
            { num: 1, den: 4, label: 'ربع (1/4)' },
          ]
        : [
            { num: 1, den: 3, label: 'ثلث (1/3)' },
            { num: 3, den: 4, label: 'ثلاثة أرباع (3/4)' },
            { num: 2, den: 5, label: 'خُمسا (2/5)' },
          ];

  const chosen = fractionTypes[randInt(0, fractionTypes.length - 1)];
  const multiplier =
    difficulty === 'beginner'
      ? randInt(3, 8)
      : difficulty === 'intermediate'
        ? randInt(4, 12)
        : randInt(5, 14);

  const whole = chosen.den * multiplier;
  const onePart = whole / chosen.den; // مضمون أنه عدد صحيح لأن whole مضاعف لـ den
  const answer = onePart * chosen.num;

  const steps =
    chosen.num === 1
      ? [
          `لإيجاد ${chosen.label} من العدد ${whole}، نقسم ${whole} على المقام (${chosen.den}).`,
          `${whole} ÷ ${chosen.den} = ${answer}.`,
        ]
      : [
          `أولاً نجد قيمة الجزء الواحد بقسمة ${whole} على المقام (${chosen.den}): ${whole} ÷ ${chosen.den} = ${onePart}.`,
          `ثم نضرب قيمة الجزء الواحد في البسط (${chosen.num}): ${onePart} × ${chosen.num} = ${answer}.`,
        ];

  return {
    id,
    skill: 'fractions_patterns',
    skillLabel: SKILL_META.fractions_patterns.label,
    format,
    storyPrompt: ctx.prompt,
    equationDisplay: `ما قيمة ${chosen.label} العدد ${whole}؟`,
    isLtrEquation: false,
    choices: format === 'numeric_input' ? [] : buildChoices(answer, 4),
    correctAnswer: answer,
    successStory: ctx.success,
    explanationTitle: `حساب ${chosen.label} من العدد ${whole}`,
    explanationSteps: steps,
    explanationSummary: `الإجابة الصحيحة هي ${answer}`,
  };
}

/** بناء معادلة ناقصة لمحطة قمة التحدي وقلعة الكنز */
function generateMissingEquation(
  difficulty: Difficulty,
  format: QuestionFormat,
  ctx: { prompt: string; success: string },
  questionIndex: number,
  id: string
): MathQuestion {
  const useMultiplication =
    difficulty !== 'beginner' && questionIndex % 2 === 1;

  if (useMultiplication) {
    const factorA =
      difficulty === 'intermediate' ? randInt(3, 8) : randInt(5, 11);
    const missing =
      difficulty === 'intermediate' ? randInt(3, 9) : randInt(4, 12);
    const product = factorA * missing;

    return {
      id,
      skill: 'equations',
      skillLabel: SKILL_META.equations.label,
      format,
      storyPrompt: ctx.prompt,
      equationDisplay: `${factorA} × [ ؟ ] = ${product}`,
      isLtrEquation: true,
      choices: format === 'numeric_input' ? [] : buildChoices(missing, 4),
      correctAnswer: missing,
      successStory: ctx.success,
      explanationTitle: 'كيف نجد العدد المفقود في معادلة الضرب؟',
      explanationSteps: [
        `لإيجاد العدد المجهول في عملية الضرب نستخدم العملية العكسية وهي القسمة.`,
        `نقسم الناتج (${product}) على العدد المعلوم (${factorA}): ${product} ÷ ${factorA} = ${missing}.`,
        `للتحقق: ${factorA} × ${missing} = ${product}.`,
      ],
      explanationSummary: `العدد المفقود هو ${missing}`,
    };
  }

  // معادلة جمع ناقصة
  const maxVal =
    difficulty === 'beginner' ? 18 : difficulty === 'intermediate' ? 45 : 95;
  const known = randInt(5, maxVal);
  const missing = randInt(4, maxVal);
  const total = known + missing;

  return {
    id,
    skill: 'equations',
    skillLabel: SKILL_META.equations.label,
    format,
    storyPrompt: ctx.prompt,
    equationDisplay: `${known} + [ ؟ ] = ${total}`,
    isLtrEquation: true,
    choices: format === 'numeric_input' ? [] : buildChoices(missing, 6),
    correctAnswer: missing,
    successStory: ctx.success,
    explanationTitle: 'كيف نكتشف العدد المفقود في معادلة الجمع؟',
    explanationSteps: [
      `بما أن الجمع يضيف رقماً للوصول إلى ${total}، نستخدم الطرح لمعرفة الرقم المفقود.`,
      `نطرح العدد المعلوم من الناتج: ${total} − ${known} = ${missing}.`,
      `للتحقق من الحل: ${known} + ${missing} = ${total}.`,
    ],
    explanationSummary: `العدد المفقود هو ${missing}`,
  };
}

/**
 * توليد مجموعة أسئلة كاملة لمحطة معينة دون تكرار وبصعوبة متدرجة
 */
export function generateStationQuestions(
  stationId: number,
  difficulty: Difficulty,
  focus: ChallengeFocus,
  count = 5
): MathQuestion[] {
  const safeStation =
    ADVENTURE_STATIONS.find((s) => s.id === stationId)?.id ?? 1;
  const questions: MathQuestion[] = [];
  const usedEquations = new Set<string>();

  for (let i = 0; i < count; i++) {
    const skill = pickSkillForQuestion(safeStation, focus, i);
    const format = pickFormat(skill, difficulty, i);
    const ctx = getStationContext(safeStation, i);
    const qId = `s${safeStation}-q${i}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    let question: MathQuestion;
    let guard = 0;

    do {
      guard++;
      switch (skill) {
        case 'addition':
          question = generateAddition(difficulty, format, ctx, qId);
          break;
        case 'subtraction':
          question = generateSubtraction(difficulty, format, ctx, qId);
          break;
        case 'multiplication':
          question = generateMultiplication(difficulty, format, ctx, qId);
          break;
        case 'division':
          question = generateDivision(difficulty, format, ctx, qId);
          break;
        case 'fractions_patterns':
          question = generateFractionsOrPatterns(
            difficulty,
            format,
            ctx,
            i,
            qId
          );
          break;
        case 'equations':
        default:
          question = generateMissingEquation(difficulty, format, ctx, i, qId);
          break;
      }
    } while (usedEquations.has(question.equationDisplay) && guard < 8);

    usedEquations.add(question.equationDisplay);
    questions.push(question);
  }

  return questions;
}
