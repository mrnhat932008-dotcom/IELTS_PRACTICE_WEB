import { AttemptRecord, IeltsTest, MaterialItem, Member } from '../types/ielts';

export const INITIAL_MEMBERS: Member[] = [
  {
    id: 'mem-01',
    fullName: 'Nguyễn Minh Nam',
    mockCode: 'NAM2026',
    codeLength: 7,
    status: 'active',
    targetBand: '7.0',
    createdAt: '2026-11-01',
    lastActiveAt: '2026-11-27 20:15',
  },
  {
    id: 'mem-02',
    fullName: 'Trần Khánh Linh',
    mockCode: 'LINH889',
    codeLength: 7,
    status: 'active',
    targetBand: '6.5',
    createdAt: '2026-11-03',
    lastActiveAt: '2026-11-27 18:40',
  },
  {
    id: 'mem-03',
    fullName: 'Lê Hoàng Phúc',
    mockCode: 'PHUC750',
    codeLength: 7,
    status: 'active',
    targetBand: '7.5',
    createdAt: '2026-11-05',
    lastActiveAt: '2026-11-26 21:05',
  },
  {
    id: 'mem-04',
    fullName: 'Phạm Thu Hà',
    mockCode: 'HA2026A',
    codeLength: 7,
    status: 'locked',
    targetBand: '6.0',
    createdAt: '2026-11-10',
    lastActiveAt: '2026-11-20 14:22',
  },
];

export const INITIAL_TESTS: IeltsTest[] = [
  {
    id: 'test-reading-01',
    title: 'Reading Passage 1: Urban Rooftop Farming',
    skill: 'reading',
    level: 'Band 6.0 – 7.5',
    durationMinutes: 20,
    description:
      'Bài đọc về nông nghiệp trên mái nhà tại các đô thị lớn. Gồm trắc nghiệm, True/False/Not Given và điền từ.',
    status: 'published',
    createdAt: '2026-11-15',
    passage: {
      id: 'pas-r1',
      title: 'Growing Food Above the Streets',
      subtitle: 'How metropolitan rooftops are reshaping urban food supply chains',
      paragraphs: [
        'A. For decades, modern cities have relied almost exclusively on rural agriculture located hundreds of kilometres away. Fresh vegetables often spend days in refrigerated lorries before reaching supermarket shelves, consuming substantial fuel and losing nutritional value along the way. In response to both supply chain fragility and rising transport emissions, urban planners in cities from Singapore to Toronto have begun turning unused concrete rooftops into productive farms.',
        'B. Early rooftop gardens were largely small-scale community projects maintained by volunteers. However, advances in hydroponic systems—where plants grow in mineral-rich water rather than heavy soil—have made commercial rooftop farming structurally viable on older office blocks and warehouses. Because hydroponic trays weigh up to 70 per cent less than traditional soil beds, building owners rarely need expensive roof reinforcement.',
        'C. Critics nonetheless point out that rooftop agriculture cannot replace staple crops such as wheat, rice, or maize, which require vast tracts of flat land. Instead, rooftop growers focus on high-value, perishable greens like basil, lettuce, and cherry tomatoes. In dense districts, restaurants frequently purchase these harvests within hours of picking, reducing food waste caused by spoilage during transit.',
        'D. Beyond food production, researchers at the Urban Climate Institute found that vegetated roofs absorb rainwater during sudden storms and lower surrounding surface temperatures by up to 4 degrees Celsius on summer afternoons. Still, high installation costs remain a barrier for small independent growers unless municipal grants or tax incentives are offered.',
      ],
    },
    questions: [
      {
        id: 'q-r1-1',
        order: 1,
        type: 'true_false_not_given',
        prompt:
          'Vegetables transported over long distances lose part of their nutritional quality before being sold.',
        correctAnswer: 'TRUE',
        explanation:
          'Đoạn A nêu rõ: "Fresh vegetables often spend days in refrigerated lorries... losing nutritional value along the way." Vì vậy thông tin hoàn toàn khớp -> TRUE.',
      },
      {
        id: 'q-r1-2',
        order: 2,
        type: 'true_false_not_given',
        prompt:
          'Most commercial rooftop farms today are still run entirely by unpaid volunteers.',
        correctAnswer: 'FALSE',
        explanation:
          'Đoạn B nói các vườn ban đầu ("Early rooftop gardens") mới do tình nguyện viên chăm sóc, còn hiện nay hệ thống thủy canh giúp nông trại thương mại ("commercial rooftop farming") phát triển trên các tòa nhà văn phòng. Do đó câu khẳng định "still run entirely by unpaid volunteers" là sai -> FALSE.',
      },
      {
        id: 'q-r1-3',
        order: 3,
        type: 'true_false_not_given',
        prompt:
          'Singapore currently produces more rooftop vegetables than Toronto.',
        correctAnswer: 'NOT GIVEN',
        explanation:
          'Đoạn A chỉ nhắc đến "from Singapore to Toronto" như hai ví dụ thành phố áp dụng mô hình này, không hề so sánh sản lượng giữa hai nơi -> NOT GIVEN.',
      },
      {
        id: 'q-r1-4',
        order: 4,
        type: 'multiple_choice',
        prompt:
          'Why do hydroponic systems suit older buildings well according to paragraph B?',
        options: [
          'They require no water supply from the building.',
          'They are significantly lighter than traditional soil beds.',
          'They can grow wheat and rice indoors.',
          'They are cheaper to install than community gardens.',
        ],
        correctAnswer: 'They are significantly lighter than traditional soil beds.',
        explanation:
          'Đoạn B ghi: "hydroponic trays weigh up to 70 per cent less than traditional soil beds", nên không cần gia cố mái tốn kém.',
      },
      {
        id: 'q-r1-5',
        order: 5,
        type: 'fill_blank',
        prompt:
          'According to paragraph D, green roofs can reduce nearby surface temperatures by up to ______ degrees Celsius.',
        wordLimitNote: 'Viết TỐI ĐA MỘT TỪ HOẶC MỘT SỐ (ONE WORD AND/OR A NUMBER)',
        correctAnswer: '4',
        explanation:
          'Đoạn D nêu rõ: "lower surrounding surface temperatures by up to 4 degrees Celsius on summer afternoons." Đáp án chính xác là 4.',
      },
    ],
  },
  {
    id: 'test-reading-02',
    title: 'Reading Passage 2: The History of Timekeeping',
    skill: 'reading',
    level: 'Band 5.5 – 6.5',
    durationMinutes: 15,
    description:
      'Lịch sử phát triển đồng hồ cơ học và đồng hồ hàng hải thế kỷ XVIII.',
    status: 'published',
    createdAt: '2026-11-18',
    passage: {
      id: 'pas-r2',
      title: 'Measuring the Hours at Sea',
      subtitle: 'From pendulum clocks to John Harrison’s marine chronometer',
      paragraphs: [
        'A. Before the eighteenth century, determining a ship’s longitude out on the open ocean was one of the greatest scientific challenges in Europe. Sailors could estimate latitude by measuring the angle of the sun or the North Star, yet without an accurate clock showing the exact time at a home port, calculating east-west position remained perilous.',
        'B. Pendulum clocks kept reliable time on dry land, but the rolling motion of ocean waves and changes in humidity caused them to run wildly fast or slow at sea. In 1714, the British Parliament passed the Longitude Act, offering a substantial monetary prize to anyone who could devise a practical method for finding longitude within half a degree.',
        'C. A self-taught Yorkshire carpenter named John Harrison spent over thirty years building a series of increasingly compact marine timekeepers. His fourth design, known as H4, resembled an oversized pocket watch and lost only five seconds during an eighty-one-day voyage to Jamaica in 1761.',
      ],
    },
    questions: [
      {
        id: 'q-r2-1',
        order: 1,
        type: 'multiple_choice',
        prompt: 'Why did pendulum clocks fail on ships?',
        options: [
          'They were too expensive for captains to purchase.',
          'Ship movement and humidity disrupted their accuracy.',
          'Sailors did not know how to wind them properly.',
          'They could only measure latitude instead of longitude.',
        ],
        correctAnswer: 'Ship movement and humidity disrupted their accuracy.',
        explanation:
          'Đoạn B chỉ ra hai nguyên nhân là "the rolling motion of ocean waves and changes in humidity".',
      },
      {
        id: 'q-r2-2',
        order: 2,
        type: 'fill_blank',
        prompt:
          'John Harrison’s H4 timekeeper lost only ______ seconds on its voyage to Jamaica.',
        wordLimitNote: 'Viết MỘT SỐ hoặc MỘT TỪ',
        correctAnswer: 'five',
        explanation:
          'Đoạn C ghi "lost only five seconds during an eighty-one-day voyage to Jamaica" (có thể chấp nhận "five" hoặc "5" khi backend chuẩn hóa).',
      },
      {
        id: 'q-r2-3',
        order: 3,
        type: 'true_false_not_given',
        prompt:
          'John Harrison received formal university training in clockmaking before building H4.',
        correctAnswer: 'FALSE',
        explanation:
          'Đoạn C gọi ông là "A self-taught Yorkshire carpenter" (thợ mộc tự học), nên không phải đào tạo chính quy ở đại học -> FALSE.',
      },
    ],
  },
  {
    id: 'test-listening-01',
    title: 'Listening Section 1: University Sports Centre Membership',
    skill: 'listening',
    level: 'Band 5.5 – 7.0',
    durationMinutes: 10,
    description:
      'Đoạn hội thoại đăng ký thẻ hội viên trung tâm thể thao đại học. Luyện nghe điền thông tin & chọn đáp án.',
    status: 'published',
    createdAt: '2026-11-20',
    passage: {
      id: 'pas-l1',
      title: 'Audio Recording: Reception Desk Inquiry',
      subtitle: 'Nghe đoạn hội thoại giữa sinh viên và nhân viên quầy lễ tân (mô phỏng Giai đoạn 1)',
      paragraphs: [],
      audioDurationSeconds: 95,
      transcript:
        'Receptionist: Good morning, Westbridge Sports Centre. How can I help you?\nStudent: Hi, I’m a postgraduate student and I’d like to apply for a semester membership.\nReceptionist: Certainly. For postgraduate students, the semester fee is 145 pounds, which includes swimming pool access and evening fitness classes. Can I take your surname?\nStudent: Yes, it’s Gallagher — G-A-L-L-A-G-H-E-R.\nReceptionist: Thank you. Note that our main gym closes at 9:30 p.m. on weekdays, and on Sundays we close earlier at 6:00 p.m. Would you also like to book an induction session on Tuesday?',
    },
    questions: [
      {
        id: 'q-l1-1',
        order: 1,
        type: 'fill_blank',
        prompt: 'Applicant surname: ______',
        wordLimitNote: 'Viết CHÍNH XÁC TÊN RIÊNG (ONE WORD ONLY)',
        correctAnswer: 'Gallagher',
        explanation:
          'Người nói đánh vần rõ từng chữ cái: G-A-L-L-A-G-H-E-R -> Gallagher.',
      },
      {
        id: 'q-l1-2',
        order: 2,
        type: 'fill_blank',
        prompt: 'Postgraduate semester fee: £ ______',
        wordLimitNote: 'Viết MỘT SỐ',
        correctAnswer: '145',
        explanation:
          'Nhân viên báo mức phí học kỳ cho học viên cao học là "145 pounds".',
      },
      {
        id: 'q-l1-3',
        order: 3,
        type: 'multiple_choice',
        prompt: 'What time does the sports centre close on Sundays?',
        options: ['5:30 p.m.', '6:00 p.m.', '9:30 p.m.', '10:00 p.m.'],
        correctAnswer: '6:00 p.m.',
        explanation:
          'Audio nêu: ngày thường đóng lúc 9:30 p.m., riêng Chủ nhật đóng sớm hơn lúc 6:00 p.m.',
      },
    ],
  },
  {
    id: 'test-writing-01',
    title: 'Writing Task 2: Remote Work & City Living',
    skill: 'writing',
    level: 'Band 6.0 – 8.0',
    durationMinutes: 40,
    description:
      'Đề Writing Task 2 dạng Opinion/Discussion. Học viên viết bài trực tiếp với đồng hồ đếm ngược, nộp để Admin chấm thủ công.',
    status: 'published',
    createdAt: '2026-11-22',
    questions: [],
    writingPrompt: {
      taskLabel: 'IELTS Writing Task 2',
      promptText:
        'Many companies now allow employees to work from home permanently. Some people believe this trend reduces traffic congestion and improves life quality, while others argue it weakens teamwork and harms local city businesses.\n\nDiscuss both views and give your own opinion.',
      minWords: 250,
      instructions:
        'Bạn nên dành khoảng 40 phút cho bài viết này. Viết tối thiểu 250 từ. Bài làm sẽ được lưu và gửi tới Admin để đọc và chấm điểm thủ công.',
    },
  },
  {
    id: 'test-draft-ai-01',
    title: 'Reading Draft (AI trích xuất): Deep-Sea Coral Reefs',
    skill: 'reading',
    level: 'Band 6.5 – 7.5',
    durationMinutes: 20,
    description:
      'Bản nháp do AI vừa tách từ file PDF "cambridge-18-test3.pdf", đang chờ Admin rà soát trước khi xuất bản.',
    status: 'draft',
    createdAt: '2026-11-27',
    passage: {
      id: 'pas-draft1',
      title: 'Cold-Water Corals in the Deep Ocean',
      subtitle: 'Kết quả nhận diện tự động từ AI — Admin có thể chỉnh sửa trực tiếp',
      paragraphs: [
        'A. Unlike tropical corals that rely on sunlight and shallow warm waters, cold-water corals thrive hundreds of metres below the ocean surface in complete darkness.',
        'B. Because they grow just a few millimetres each year, deep-sea coral reefs damaged by bottom-trawling fishing nets can take centuries to recover.',
      ],
    },
    questions: [
      {
        id: 'q-d1-1',
        order: 1,
        type: 'true_false_not_given',
        prompt: 'Cold-water corals depend on sunlight to survive in deep oceans.',
        correctAnswer: 'FALSE',
        explanation:
          'Đoạn A ghi chúng sống ở nơi "in complete darkness" và khác với san hô nhiệt đới vốn cần ánh sáng mặt trời.',
      },
      {
        id: 'q-d1-2',
        order: 2,
        type: 'fill_blank',
        prompt: 'Deep-sea corals grow only a few ______ per year.',
        wordLimitNote: 'ONE WORD ONLY',
        correctAnswer: 'millimetres',
        explanation: 'Đoạn B: "grow just a few millimetres each year".',
      },
    ],
  },
];

export const INITIAL_ATTEMPTS: AttemptRecord[] = [
  {
    id: 'att-01',
    testId: 'test-reading-01',
    testTitle: 'Reading Passage 1: Urban Rooftop Farming',
    skill: 'reading',
    memberId: 'mem-01',
    memberName: 'Nguyễn Minh Nam',
    submittedAt: '2026-11-27 19:50',
    timeSpentSeconds: 940,
    totalQuestions: 5,
    correctCount: 4,
    answers: {
      'q-r1-1': 'TRUE',
      'q-r1-2': 'FALSE',
      'q-r1-3': 'FALSE',
      'q-r1-4': 'They are significantly lighter than traditional soil beds.',
      'q-r1-5': '4',
    },
  },
  {
    id: 'att-02',
    testId: 'test-listening-01',
    testTitle: 'Listening Section 1: University Sports Centre Membership',
    skill: 'listening',
    memberId: 'mem-02',
    memberName: 'Trần Khánh Linh',
    submittedAt: '2026-11-27 18:35',
    timeSpentSeconds: 510,
    totalQuestions: 3,
    correctCount: 2,
    answers: {
      'q-l1-1': 'Galagher',
      'q-l1-2': '145',
      'q-l1-3': '6:00 p.m.',
    },
  },
  {
    id: 'att-03',
    testId: 'test-writing-01',
    testTitle: 'Writing Task 2: Remote Work & City Living',
    skill: 'writing',
    memberId: 'mem-01',
    memberName: 'Nguyễn Minh Nam',
    submittedAt: '2026-11-27 20:14',
    timeSpentSeconds: 2180,
    totalQuestions: 0,
    correctCount: 0,
    answers: {},
    writingWordCount: 268,
    writingStatus: 'pending_review',
    writingText:
      'In recent years, permanent remote work has shifted from a temporary measure to a standard employment model for many corporations. While some critics worry that working away from offices weakens team cohesion and hurts urban service businesses, I believe its broader benefits to traffic reduction and personal well-being outweigh these drawbacks.\n\nOn the one hand, there is no doubt that face-to-face interaction makes spontaneous brainstorming easier, especially for new staff who need mentoring. Furthermore, cafes, restaurants, and public transit systems in city centres depend heavily on daily commuters. A sharp drop in office attendance can reduce revenue for small local shops.\n\nOn the other hand, allowing employees to work remotely dramatically eases peak-hour congestion and lowers carbon emissions from daily commuting. Workers also gain extra hours every day to invest in family life, exercise, and rest, which tends to boost long-term productivity. With clear digital communication tools and scheduled weekly check-ins, companies can maintain strong collaboration without forcing everyone onto crowded roads five days a week.\n\nIn conclusion, although remote work creates short-term challenges for city-centre businesses and team bonding, thoughtful management and hybrid community hubs can address those issues while preserving cleaner cities and healthier lifestyles.',
  },
  {
    id: 'att-04',
    testId: 'test-writing-01',
    testTitle: 'Writing Task 2: Remote Work & City Living',
    skill: 'writing',
    memberId: 'mem-03',
    memberName: 'Lê Hoàng Phúc',
    submittedAt: '2026-11-26 21:00',
    timeSpentSeconds: 2310,
    totalQuestions: 0,
    correctCount: 0,
    answers: {},
    writingWordCount: 282,
    writingStatus: 'graded',
    writingBand: '7.0',
    adminFeedback:
      'Bố cục rõ ràng, trả lời đủ cả 2 vế và có quan điểm cá nhân mạch lạc (Task Response 7.0). Từ vựng tự nhiên; chú ý đa dạng hơn cấu trúc câu phức ở đoạn thân bài 2.',
    writingText:
      'The rapid expansion of permanent remote working policies has sparked considerable debate regarding its impact on modern cities and workplace culture. This essay examines both perspectives before explaining why I view this transformation as largely positive.\n\nThose who oppose permanent home working highlight two main concerns. First, digital messages cannot fully replace body language and informal discussions, which often build trust among colleagues. Second, downtown areas rely on thousands of office workers buying lunch, coffee, and retail goods; without them, small enterprises may struggle to survive.\n\nConversely, the advantages for urban infrastructure and employee welfare are substantial. Fewer commuters mean less severe traffic jams and lower air pollution, benefiting even residents who still travel for essential jobs. Moreover, employees save both time and transport expenses, enabling a healthier balance between career responsibilities and personal life.\n\nTo conclude, while remote work requires businesses to adapt how they collaborate and forces city centres to diversify beyond office crowds, its positive effect on daily life and urban traffic makes it a worthwhile long-term shift.',
  },
];

export const INITIAL_MATERIALS: MaterialItem[] = [
  {
    id: 'mat-01',
    fileName: 'urban-rooftop-farming-reading.pdf',
    fileType: 'PDF',
    fileSizeLabel: '1.2 MB',
    skill: 'reading',
    uploadedAt: '2026-11-15 10:20',
    aiStatus: 'published',
    linkedTestId: 'test-reading-01',
  },
  {
    id: 'mat-02',
    fileName: 'history-of-timekeeping.docx',
    fileType: 'DOCX',
    fileSizeLabel: '420 KB',
    skill: 'reading',
    uploadedAt: '2026-11-18 14:05',
    aiStatus: 'published',
    linkedTestId: 'test-reading-02',
  },
  {
    id: 'mat-03',
    fileName: 'listening-sec1-sports-scan.jpg',
    fileType: 'IMAGE',
    fileSizeLabel: '890 KB',
    skill: 'listening',
    uploadedAt: '2026-11-20 09:45',
    aiStatus: 'published',
    linkedTestId: 'test-listening-01',
  },
  {
    id: 'mat-04',
    fileName: 'cambridge-18-test3-deep-sea-corals.pdf',
    fileType: 'PDF',
    fileSizeLabel: '2.4 MB',
    skill: 'reading',
    uploadedAt: '2026-11-27 16:30',
    aiStatus: 'needs_review',
    linkedTestId: 'test-draft-ai-01',
  },
];
