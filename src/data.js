// محتوى اللعبة التعليمي — قواعد تالتة إعدادي، الترم الأول
export const QUESTIONS = [
  { topic: 'Present Perfect', q: 'I have lived in Cairo ____ 2015.',
    opts: ['since', 'for', 'from', 'ago'], a: 0,
    why: 'بنستخدم since مع نقطة زمن محددة (سنة، شهر، يوم)، وfor مع مدة زمنية زي for three years.' },
  { topic: 'Past Perfect', q: 'She ____ her homework before she went out.',
    opts: ['has finished', 'had finished', 'finishes', 'is finishing'], a: 1,
    why: 'الحدث اللي خلص قبل حدث تاني في الماضي بنستخدم معاه had + p.p (الماضي التام).' },
  { topic: 'Third Conditional', q: 'If I had studied harder, I ____ the test.',
    opts: ['would pass', 'would have passed', 'will pass', 'pass'], a: 1,
    why: 'الشرط الثالث: If + had + p.p ، would have + p.p — كلام عن ماضي مستحيل يتغير.' },
  { topic: 'Reported Speech', q: 'He told me that he ____ very tired.',
    opts: ['is', 'was', 'were', 'be'], a: 1,
    why: 'في الكلام المنقول بنرجّع الزمن خطوة لورا: is → was.' },
  { topic: 'Relative Pronouns', q: 'This is the boy ____ father teaches English.',
    opts: ['who', 'which', 'whose', 'where'], a: 2,
    why: 'whose معناها «اللي بتاعه»، وبنستخدمها للملكية مع الناس والأشياء.' },
  { topic: 'Passive Voice', q: 'The Great Pyramids ____ thousands of years ago.',
    opts: ['were built', 'built', 'are built', 'have built'], a: 0,
    why: 'المبني للمجهول في الماضي: was/were + p.p، والهرم مش اللي بنى نفسه.' },
  { topic: 'Reported Questions', q: 'My teacher asked me ____ I had finished my project.',
    opts: ['if', 'that', 'which', 'because'], a: 0,
    why: 'السؤال المنقول من نوع yes/no بنحطه بعد if أو whether.' },
  { topic: 'Gerund', q: 'She enjoys ____ English stories at night.',
    opts: ['reading', 'to read', 'read', 'reads'], a: 0,
    why: 'الفعل enjoy بيتكلم معاه الفعل + ing دايماً: enjoy reading.' },
  { topic: 'Present Perfect', q: 'This is the best film I have ____ seen.',
    opts: ['ever', 'never', 'yet', 'already'], a: 0,
    why: 'ever معناها «في حياتي» وبتيجي في السؤال وأفخم حاجة في التجربة: the best I have ever seen.' },
  { topic: 'Linking Words', q: 'We stayed at home ____ the heavy rain.',
    opts: ['because of', 'because', 'although', 'so'], a: 0,
    why: 'because of + اسم/جملة اسمية، وbecause + جملة كاملة. هنا بعدها اسم، فبنستخدم because of.' },
  { topic: 'Past Perfect', q: 'By the time we arrived, the film ____.',
    opts: ['had started', 'has started', 'starts', 'was starting'], a: 0,
    why: 'by the time + ماضي بسيط، والحدث الأسبق بياخد had + p.p.' },
  { topic: 'Present Perfect', q: 'I haven’t finished my homework ____.',
    opts: ['yet', 'already', 'just', 'ever'], a: 0,
    why: 'yet في النفي بمعنى «لسه»، وبتيجي في آخر الجملة.' },
  { topic: 'Passive Voice', q: 'The classroom ____ cleaned every morning.',
    opts: ['is', 'are', 'was', 'were'], a: 0,
    why: 'مضارع مبني للمجهول: is/are + p.p، والفاعل مفرد (the classroom) فبنستخدم is.' },
  { topic: 'Reported Speech', q: 'She asked me where I ____ from.',
    opts: ['come', 'came', 'coming', 'comes'], a: 1,
    why: 'في السؤال المنقول بنرجّع الزمن: come → came، وبنحط ترتيب الجملة عادي مش سؤال.' },
  { topic: 'First Conditional', q: 'If it rains tomorrow, we ____ at home.',
    opts: ['stay', 'will stay', 'would stay', 'stayed'], a: 1,
    why: 'الشرط الأول: If + مضارع بسيط ، will + مصدر.' },
  { topic: 'Relative Pronouns', q: 'The man ____ helped us was very kind.',
    opts: ['who', 'which', 'whose', 'where'], a: 0,
    why: 'who للعاقل لما يكون هو اللي بيعمل الفعل، وwhich لغير العاقل.' },
  { topic: 'Present Perfect', q: 'They ____ in this school since 2019.',
    opts: ['have worked', 'worked', 'work', 'are working'], a: 0,
    why: 'since 2019 معناها لسه مستمرة لحد دلوقتي، فبنستخدم المضارع التام: have + p.p.' }
];

export const SAGE_LINES = [
  'أهلاً بيك يا بطل! أنا حكيم القلعة، وحارس أسرار القواعد.',
  'البوابة دي مقفولة برون سحري، ومحدش يقدر يفتحها غير اللي يعرف القواعد.',
  'روح لدائرة الرون المضيئة اللي قصاد البوابة، وحلّ 3 أسئلة قواعد صح… وبعدها البوابة هتفتح لوحدها.',
  'خد بالك: لو غلطت، الرون هيفضل مكانه لحد ما تجيب الإجابة الصح. أنا مستنيك جوّه!'
];

export const SAGE_REPEAT = [
  'لسه البوابة مقفولة. دائرة الرون المضيئة قصادك، حلّ الـ3 أسئلة وهتفتح.'
];

export const SAGE_AFTER = [
  'برافو! البوابة اتفتحت. جوّه القلعة فيه صندوق كنز مستنيك، وحواليه 3 أسئلة تانية.'
];

export const CHEST_INTRO = 'صندوق الكنز مقفول بتعويذة القواعد. حلّ 3 أسئلة صح عشان يتفتح.';
export const CHEST_DONE = 'الكنز اتفتح! وخد كمان بوابة المنطقة التانية.';
export const PORTAL_LOCKED = 'البوابة دي مقفولة. لازم تفتح صندوق الكنز الأول.';
export const PORTAL_DONE = 'بوابة «غابة الكلمات» جاهزة… بس المنطقة دي لسه تحت الإنشاء. شكراً إنك لعبت! 🏰';
