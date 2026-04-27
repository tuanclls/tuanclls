export enum Subject {
  Technology = "Công nghệ",
  Vietnamese = "Tiếng Việt",
  Math = "Toán",
  ComputerScience = "Tin học"
}

export type QuestionType = 'multiple_choice' | 'math_vertical' | 'reading_comprehension' | 'fill_blank';

export interface QuizQuestion {
  id: string;
  subject: Subject;
  type: QuestionType;
  question: string;
  options?: string[];
  correctAnswer: string | number | string[];
  explanation: string;
  audioPrompt: {
    correct: string;
    incorrect: string;
  };
  points: number;
  readingPassage?: string;
  mathData?: {
    num1: number;
    num2: number;
    operator: '+' | '-' | 'x' | ':';
  };
  imageType?: 'folder' | 'save' | 'forbidden' | 'clock' | 'drive_d';
}

export const generateMathVariation = (q: QuizQuestion): QuizQuestion => {
  if (q.subject !== Subject.Math) return q;

  const newQ = { ...q };

  // Helper for random number
  const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

  if (q.id === 'm-1') {
    const d5 = rand(1, 9);
    const d3 = rand(0, 9);
    const d2 = rand(0, 9);
    const d1 = rand(0, 9);
    const correctVal = d5 * 10000 + d3 * 100 + d2 * 10 + d1;
    newQ.question = `Số gồm ${d5} chục nghìn, ${d3} trăm, ${d2} chục và ${d1} đơn vị viết là:`;
    const formatted = correctVal.toLocaleString('vi-VN').replace(/\./g, ' ');
    newQ.correctAnswer = 'B'; // We'll keep B as correct and vary others
    newQ.options = [
      `${d5}${d1} ${d3}${d2}0`, // Distractor A
      formatted,                 // Correct B
      `${d5}0 ${d2}${d3}${d1}`, // Distractor C
      `${d5}${d3} 0${d1}${d2}`  // Distractor D
    ];
    newQ.explanation = `Hàng chục nghìn là ${d5}, hàng nghìn là 0, hàng trăm là ${d3}, hàng chục là ${d2}, hàng đơn vị là ${d1}.`;
  }

  if (q.id === 'm-2') {
    const base = rand(1000, 9998);
    const next = base + 1;
    newQ.question = `Số liền sau của số ${base.toLocaleString('vi-VN').replace(/\./g, ' ')} là:`;
    newQ.correctAnswer = 'B';
    newQ.options = [
      (next + 1).toLocaleString('vi-VN').replace(/\./g, ' '),
      next.toLocaleString('vi-VN').replace(/\./g, ' '),
      (base - 100).toLocaleString('vi-VN').replace(/\./g, ' '),
      (base - 1).toLocaleString('vi-VN').replace(/\./g, ' ')
    ];
    newQ.explanation = `Muốn tìm số liền sau, con lấy số đó cộng thêm 1 đơn vị: ${base} + 1 = ${next}.`;
  }

  if (q.id === 'm-8' && q.mathData) {
    const n1 = rand(1000, 5000);
    const n2 = rand(1000, 4000);
    newQ.mathData = { ...q.mathData, num1: n1, num2: n2 };
    newQ.correctAnswer = (n1 + n2).toString();
    newQ.explanation = `Thực hiện cộng từ hàng đơn vị sang: kết quả là ${n1 + n2}.`;
  }

  if (q.id === 'm-9' && q.mathData) {
    const n1 = rand(5000, 9999);
    const n2 = rand(1000, 4999);
    newQ.mathData = { ...q.mathData, num1: n1, num2: n2 };
    newQ.correctAnswer = (n1 - n2).toString();
    newQ.explanation = `Thực hiện trừ từ hàng đơn vị: kết quả là ${n1 - n2}.`;
  }

  if (q.id === 'm-10' && q.mathData) {
    const n1 = rand(1000, 1400);
    const n2 = rand(2, 7);
    newQ.mathData = { ...q.mathData, num1: n1, num2: n2 };
    newQ.correctAnswer = (n1 * n2).toString();
    newQ.explanation = `Thực hiện nhân số có 4 chữ số với số có 1 chữ số: kết quả là ${n1 * n2}.`;
  }

  if (q.id === 'm-11') {
    const result = rand(1000, 2400);
    const divisor = 4;
    const n1 = result * divisor;
    newQ.question = `Kết quả của phép chia ${n1} : ${divisor} là:`;
    newQ.correctAnswer = 'A';
    newQ.options = [
      result.toString(),
      (result - 1).toString(),
      (result - 10).toString(),
      (result + 10).toString()
    ];
    newQ.explanation = `Thực hiện chia từ trái sang phải: ${n1} chia ${divisor} bằng ${result}.`;
  }

  if (q.id === 'm-12') {
    const n1 = rand(300, 900);
    const n2 = rand(2, 4);
    const n3 = rand(10000, 20000);
    const divResult = Math.floor(n1 / n2);
    const correct = divResult + n3;
    newQ.question = `Giá trị của biểu thức ${n1} : ${n2} + ${n3.toLocaleString('vi-VN').replace(/\./g, ' ')} là:`;
    newQ.correctAnswer = 'A';
    newQ.options = [
      correct.toLocaleString('vi-VN').replace(/\./g, ' '),
      (correct - 100).toLocaleString('vi-VN').replace(/\./g, ' '),
      (correct + 100).toLocaleString('vi-VN').replace(/\./g, ' '),
      (correct - 50).toLocaleString('vi-VN').replace(/\./g, ' ')
    ];
    newQ.explanation = `Thực hiện chia trước: ${n1} : ${n2} = ${divResult}. Sau đó cộng: ${divResult} + ${n3} = ${correct}.`;
  }

  if (q.id === 'm-13') {
    const n1 = rand(300, 600) * 3;
    const n2 = 3;
    const n3 = rand(2, 6);
    const step1 = n1 / n2;
    const correct = step1 * n3;
    newQ.question = `Giá trị biểu thức ${n1} : ${n2} x ${n3} là:`;
    newQ.correctAnswer = 'A';
    newQ.options = [
      correct.toString(),
      (correct - 100).toString(),
      (correct + 50).toString(),
      (correct / 2).toString()
    ];
    newQ.explanation = `Thực hiện từ trái sang phải: ${n1} : ${n2} = ${step1}; ${step1} x ${n3} = ${correct}.`;
  }

  if (q.id === 'm-14') {
    const width = rand(5, 12);
    const multiplier = rand(6, 9);
    const length = width * multiplier;
    const area = length * width;
    newQ.question = `Tính diện tích vườn chữ nhật có chiều rộng ${width}m, chiều dài gấp ${multiplier} lần chiều rộng:`;
    newQ.correctAnswer = 'A';
    newQ.options = [
      `${area} m2`,
      `${length + width} m2`,
      `${area - 10} m2`,
      `${width * width} m2`
    ];
    newQ.explanation = `Chiều dài: ${width} x ${multiplier} = ${length}m. Diện tích: ${length} x ${width} = ${area}m2.`;
  }

  return newQ;
};

export const getQuizVariation = (): QuizQuestion[] => {
  return quizData.map(q => {
    let newQ = { ...q };
    
    // Generate variations for Math
    if (q.subject === Subject.Math) {
      newQ = generateMathVariation(newQ);
    }
    
    // Shuffle options for Multiple Choice to make it fresh
    if (newQ.options && newQ.type === 'multiple_choice') {
      const optionsWithLabels = newQ.options.map((opt, idx) => ({
        text: opt,
        originalLabel: String.fromCharCode(65 + idx)
      }));
      
      // Fisher-Yates shuffle
      for (let i = optionsWithLabels.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [optionsWithLabels[i], optionsWithLabels[j]] = [optionsWithLabels[j], optionsWithLabels[i]];
      }
      
      newQ.options = optionsWithLabels.map(o => o.text);
      const newCorrectIdx = optionsWithLabels.findIndex(o => o.originalLabel === q.correctAnswer);
      newQ.correctAnswer = String.fromCharCode(65 + newCorrectIdx);
    }
    
    return newQ;
  });
};

export const quizData: QuizQuestion[] = [
  // --- CÔNG NGHỆ (10 CÂU) ---
  {
    id: 'cn-1',
    subject: Subject.Technology,
    type: 'multiple_choice',
    question: 'Khi chọn vật liệu làm thủ công, cần chọn loại có tính chất như thế nào?',
    options: ['Phù hợp và an toàn.', 'Không độc hại.', 'Tận dụng vật liệu tái chế', 'Tất cả các đáp án'],
    correctAnswer: 'D',
    explanation: 'Vật liệu cần đảm bảo an toàn, không độc hại và khuyến khích tái chế.',
    audioPrompt: { correct: "Giỏi quá! An toàn là trên hết con nhé.", incorrect: "Con xem lại nhé, cả 3 yếu tố đều quan trọng đấy." },
    points: 0.2
  },
  {
    id: 'cn-2',
    subject: Subject.Technology,
    type: 'multiple_choice',
    question: 'Đâu không phải là bước nằm trong quy trình cắt, dán hình tròn?',
    options: ['Vẽ đường tròn', 'Tô màu hình tròn', 'Dán hình tròn', 'Cắt hình tròn'],
    correctAnswer: 'B',
    explanation: 'Quy trình chuẩn gồm: Vẽ, Cắt và Dán. Tô màu không phải là bước bắt buộc trong quy trình kỹ thuật này.',
    audioPrompt: { correct: "Đúng rồi! Con nhớ bài rất tốt.", incorrect: "Hãy nhớ lại 3 bước cơ bản: Vẽ, Cắt, Dán nhé!" },
    points: 0.2
  },
  {
    id: 'cn-3',
    subject: Subject.Technology,
    type: 'multiple_choice',
    question: 'Điền từ: "Đồ dùng học tập rất ............, ............, có nhiều tác dụng khác nhau"',
    options: ['Đa dạng, phong phú', 'Xấu xí, bẩn', 'Hiếm có, ít gặp', 'Quá nhiều, không đẹp'],
    correctAnswer: 'A',
    explanation: 'Đồ dùng học tập của chúng ta rất đa dạng và phong phú về chủng loại, màu sắc.',
    audioPrompt: { correct: "Chính xác! Thế giới đồ dùng học tập thật kỳ diệu.", incorrect: "Con chọn từ tích cực hơn nhé!" },
    points: 0.2
  },
  {
    id: 'cn-4',
    subject: Subject.Technology,
    type: 'multiple_choice',
    question: 'Để giữ gìn, bảo quản đồ dùng học tập, em cần làm gì?',
    options: ['Vứt lung tung', 'Vẽ bậy lên đồ dùng', 'Lau chùi thường xuyên, để nơi an toàn', 'Không thèm lau chùi'],
    correctAnswer: 'C',
    explanation: 'Cần giữ gìn cẩn thận bằng cách lau chùi và sắp xếp ngăn nắp.',
    audioPrompt: { correct: "Con là một học sinh rất biết giữ gìn đồ dùng đấy!", incorrect: "Làm vậy đồ dùng sẽ mau hỏng lắm con ạ." },
    points: 0.2
  },
  {
    id: 'cn-5',
    subject: Subject.Technology,
    type: 'multiple_choice',
    question: 'Biển báo sau là biển báo gì?',
    options: ['Đi chậm', 'Cấm người đi bộ', 'Cấm đi ngược chiều', 'Giao nhau'],
    imageType: 'forbidden',
    correctAnswer: 'B',
    explanation: 'Hình tròn viền đỏ, nền trắng có hình người gạch chéo đỏ là biển báo Cấm người đi bộ.',
    audioPrompt: { correct: "Đúng rồi! Con tham gia giao thông an toàn nhé.", incorrect: "Hãy nhìn kỹ hình vẽ người bị gạch chéo đỏ nào." },
    points: 0.2
  },
  {
    id: 'cn-6',
    subject: Subject.Technology,
    type: 'multiple_choice',
    question: 'Dụng cụ nào dùng để cắt thủ công?',
    options: ['Kìm', 'Khoan', 'Kéo', 'Búa'],
    correctAnswer: 'C',
    explanation: 'Kéo là dụng cụ phổ biến nhất để cắt giấy, vải trong làm thủ công.',
    audioPrompt: { correct: "Chính xác! Nhớ sử dụng kéo cẩn thận nhé.", incorrect: "Mấy thứ kia làm hỏng giấy mất con ơi!" },
    points: 0.2
  },
  {
    id: 'cn-7',
    subject: Subject.Technology,
    type: 'multiple_choice',
    question: 'Để làm biển báo "Cấm đi ngược chiều" ta cần dùng giấy màu gì?',
    options: ['Xanh', 'Trắng', 'Vàng', 'Trắng và Đỏ'],
    correctAnswer: 'D',
    explanation: 'Biển báo cấm ngược chiều có nền đỏ và một gạch ngang trắng ở giữa.',
    audioPrompt: { correct: "Giỏi lắm! Màu đỏ và trắng là đặc trưng của biển này.", incorrect: "Hãy nhớ lại biển báo trên đường phố nào." },
    points: 0.2
  },
  {
    id: 'cn-8',
    subject: Subject.Technology,
    type: 'multiple_choice',
    question: 'Vật liệu nào không dùng làm thủ công?',
    options: ['Giấy màu', 'Hồ dán', 'Vật liệu có tính chất độc hại', 'Giấy bìa'],
    correctAnswer: 'C',
    explanation: 'Tuyệt đối không dùng vật liệu độc hại vì sẽ ảnh hưởng đến sức khỏe của con.',
    audioPrompt: { correct: "Chuẩn xác! Sức khỏe là quan trọng nhất.", incorrect: "Làm thủ công thì không nên dùng đồ độc hại con nhé." },
    points: 0.2
  },
  {
    id: 'cn-9',
    subject: Subject.Technology,
    type: 'multiple_choice',
    question: 'Hành động nào sau đây là SAI khi sử dụng đồ dùng điện?',
    options: ['Sử dụng điều hòa 26-28 độ', 'Cắm quá nhiều đồ dùng vào một ổ cắm', 'Ngồi xa tivi', 'Mở âm lượng vừa đủ'],
    correctAnswer: 'B',
    explanation: 'Cắm quá nhiều thiết bị vào một ổ cắm dễ gây quá tải và cháy nổ.',
    audioPrompt: { correct: "Con rất hiểu biết về an toàn điện!", incorrect: "Hành động này rất nguy hiểm, có thể gây cháy nổ đấy." },
    points: 0.2
  },
  {
    id: 'cn-10',
    subject: Subject.Technology,
    type: 'multiple_choice',
    question: 'Em nên thực hiện thông điệp nào khi chơi trò chơi để đảm bảo an toàn?',
    options: ['Thông điệp 2K', 'Thông điệp 5K', 'Thông điệp 4Đ', 'Thông điệp 3T'],
    correctAnswer: 'C',
    explanation: 'Trong bài Công nghệ, thông điệp 4Đ giúp các em chơi đồ chơi an toàn và lành mạnh.',
    audioPrompt: { correct: "Tuyệt vời! Nhớ thực hiện 4Đ khi chơi nhé.", incorrect: "Con hãy xem lại bài Đồ chơi của mình nhé!" },
    points: 0.2
  },

  // --- TIN HỌC (10 CÂU) ---
  {
    id: 'th-1',
    subject: Subject.ComputerScience,
    type: 'multiple_choice',
    question: 'Quan sát cây thư mục, tên ổ đĩa thường là:',
    options: ['D:\\', 'Truyen tranh', 'Anh.jpg', 'Folder'],
    imageType: 'drive_d',
    correctAnswer: 'A',
    explanation: 'Ổ đĩa thường được ký hiệu bằng các chữ cái kèm dấu hai chấm và gạch chéo (ví dụ C:\\, D:\\).',
    audioPrompt: { correct: "Chính xác! Đó là nơi chứa các thư mục con đấy.", incorrect: "Ký hiệu ổ đĩa thường là một chữ cái con nhé." },
    points: 0.2
  },
  {
    id: 'th-2',
    subject: Subject.ComputerScience,
    type: 'multiple_choice',
    question: 'Để xóa một thư mục, em nháy chuột phải vào thư mục đó rồi chọn:',
    options: ['Open', 'Delete', 'Rename', 'New'],
    correctAnswer: 'B',
    explanation: 'Delete có nghĩa là xóa. Con hãy cẩn thận khi dùng lệnh này nhé.',
    audioPrompt: { correct: "Đúng rồi! Thư mục sẽ được chuyển vào thùng rác.", incorrect: "Từ nào trong tiếng Anh có nghĩa là xóa hả con?" },
    points: 0.2
  },
  {
    id: 'th-3',
    subject: Subject.ComputerScience,
    type: 'multiple_choice',
    question: 'Khi người lạ có thông tin cá nhân của em, họ có thể làm gì?',
    options: ['Nói xấu em trên mạng', 'Mạo danh gia đình em', 'Tìm đến em để làm việc xấu', 'Cả 3 đáp án trên'],
    correctAnswer: 'D',
    explanation: 'Thông tin cá nhân rất quan trọng, cần bảo mật để tránh kẻ xấu lợi dụng.',
    audioPrompt: { correct: "Con rất có ý thức bảo vệ bản thân trên mạng!", incorrect: "Kẻ xấu có thể làm rất nhiều điều hại nếu biết thông tin của con." },
    points: 0.2
  },
  {
    id: 'th-4',
    subject: Subject.ComputerScience,
    type: 'multiple_choice',
    question: 'Trong phần mềm luyện tập, để bắt đầu lại từ đầu em thường nhấn phím:',
    options: ['Phím F2', 'Phím Q', 'Phím X', 'Phím A'],
    correctAnswer: 'A',
    explanation: 'Phím F2 thường được dùng để bắt đầu lại (New Game/Reset) trong nhiều phần mềm giáo dục.',
    audioPrompt: { correct: "Đúng rồi! Nút này giúp con làm lại từ đầu.", incorrect: "Hãy thử với phím F2 trên bàn phím xem nhé." },
    points: 0.2
  },
  {
    id: 'th-5',
    subject: Subject.ComputerScience,
    type: 'multiple_choice',
    question: 'Cách tốt nhất để vệ sinh màn hình máy tính bị bụi bẩn là:',
    options: ['Dùng nước dội trực tiếp', 'Dùng khăn mềm hoặc chổi phủi bụi', 'Dùng giấy nhám', 'Dùng tay lau mạnh'],
    correctAnswer: 'B',
    explanation: 'Sử dụng khăn mềm khô để tránh làm trầy xước và hỏng linh kiện điện tử.',
    audioPrompt: { correct: "Con chăm sóc máy tính rất đúng cách!", incorrect: "Nước sẽ làm hỏng máy tính ngay lập tức đấy!" },
    points: 0.2
  },
  {
    id: 'th-6',
    subject: Subject.ComputerScience,
    type: 'multiple_choice',
    question: 'Để đổi tên một thư mục, con chọn lệnh nào?',
    options: ['Delete', 'Open', 'Rename', 'Copy'],
    correctAnswer: 'C',
    explanation: 'Rename có nghĩa là đặt lại tên mới cho thư mục hoặc tệp tin.',
    audioPrompt: { correct: "Giỏi lắm! Rename dùng để đặt tên mới.", incorrect: "Con hãy tìm từ bắt đầu bằng chữ R nhé." },
    points: 0.2
  },
  {
    id: 'th-7',
    subject: Subject.ComputerScience,
    type: 'multiple_choice',
    question: 'Biểu tượng của thư mục thường có màu gì và hình dáng thế nào?',
    options: ['Màu vàng, hình kẹp giấy', 'Màu xanh, hình ngôi sao', 'Màu đỏ, hình chữ nhật', 'Màu trắng, hình tờ giấy'],
    imageType: 'folder',
    correctAnswer: 'A',
    explanation: 'Thư mục trong Windows thường có biểu tượng hình chiếc kẹp giấy (folder) màu vàng.',
    audioPrompt: { correct: "Đúng rồi! Màu vàng rất dễ nhận biết đúng không?", incorrect: "Hãy nhìn vào các thư mục trên máy tính của con xem nào." },
    points: 0.2
  },
  {
    id: 'th-8',
    subject: Subject.ComputerScience,
    type: 'multiple_choice',
    question: 'Để lưu bài trình chiếu PowerPoint, em nhấn vào biểu tượng nào?',
    options: ['Hình đĩa mềm', 'Hình kính lúp', 'Hình thư mục', 'Hình tờ giấy'],
    imageType: 'save',
    correctAnswer: 'A',
    explanation: 'Biểu tượng Save thường là hình một chiếc đĩa mềm nhỏ.',
    audioPrompt: { correct: "Chính xác! Đó là nút Save huyền thoại.", incorrect: "Nút lưu bài có hình chiếc đĩa mềm màu xanh con nhé." },
    points: 0.2
  },
  {
    id: 'th-9',
    subject: Subject.ComputerScience,
    type: 'multiple_choice',
    question: 'Hành động nào em NÊN TRÁNH khi dùng máy tính?',
    options: ['Bảo vệ mật khẩu', 'Cung cấp tên và địa chỉ cho người lạ', 'Không nhận tệp từ người lạ', 'Dùng khăn mềm vệ sinh máy'],
    correctAnswer: 'B',
    explanation: 'Tuyệt đối không đưa địa chỉ, tên thật cho người không quen biết trên mạng.',
    audioPrompt: { correct: "Con rất cảnh giác, rất tốt!", incorrect: "Làm vậy kẻ xấu sẽ tìm đến nhà con đấy, rất nguy hiểm!" },
    points: 0.2
  },
  {
    id: 'th-10',
    subject: Subject.ComputerScience,
    type: 'multiple_choice',
    question: 'Công việc nào dưới đây cần sự trợ giúp của máy tính?',
    options: ['Chụp ảnh thực tế', 'Tạo bài trình chiếu giới thiệu lớp', 'Quét nhà', 'Tưới cây'],
    correctAnswer: 'B',
    explanation: 'Máy tính là công cụ tuyệt vời để tạo các bản trình chiếu sinh động.',
    audioPrompt: { correct: "Đúng rồi! PowerPoint sẽ giúp con làm việc đó.", incorrect: "Máy tính chưa biết quét nhà hay tưới cây giúp con đâu." },
    points: 0.2
  },

  // --- TIẾNG VIỆT (15 CÂU) ---
  {
    id: 'tv-1',
    subject: Subject.Vietnamese,
    type: 'reading_comprehension',
    readingPassage: "CHUYỆN TRONG VƯỜN\nCó một cây hoa giấy và một cây táo con cùng chung sống trong một khu vườn. Mùa xuân đến, cây hoa giấy đâm chồi nảy lộc. Hàng trăm bông hoa giấy thắm đỏ nở đồng loạt, trông như một tấm thảm đỏ rực rỡ. Còn cây táo vẫn đứng lặng lẽ một góc vườn, thân cành trơ trụi, nứt nẻ...",
    question: 'Câu văn nào miêu tả đúng nhất vẻ đẹp của cây hoa giấy?',
    options: ['Mưa phùn làm lá cây xanh mướt', 'Hàng trăm bông hoa giấy thắm đỏ nở đồng loạt, trông như một tấm thảm đỏ rực rỡ', 'Mùa xuân đến hoa giấy nảy lộc'],
    correctAnswer: 'B',
    explanation: 'Tác giả so sánh hàng trăm bông hoa giấy như một tấm thảm đỏ rực rỡ.',
    audioPrompt: { correct: "Con đọc bài rất kỹ, tuyệt vời!", incorrect: "Con hãy tìm câu có hình ảnh so sánh tấm thảm đỏ nhé." },
    points: 0.3
  },
  {
    id: 'tv-2',
    subject: Subject.Vietnamese,
    type: 'multiple_choice',
    question: 'Mùa xuân, cây táo như thế nào?',
    options: ['Đâm chồi nảy lộc', 'Nở hoa thơm ngát', 'Thân cành trơ trụi, nứt nẻ'],
    correctAnswer: 'C',
    explanation: 'Đoạn văn miêu tả cây táo lúc mùa xuân vẫn còn trơ trụi, đứng lặng lẽ.',
    audioPrompt: { correct: "Chính xác! Cây táo lúc đó chưa ra lá.", incorrect: "Hãy đọc lại đoạn đầu tiên xem cây táo lúc đó ra sao nhé." },
    points: 0.3
  },
  {
    id: 'tv-3',
    subject: Subject.Vietnamese,
    type: 'multiple_choice',
    question: 'Cây táo ra quả to và chín vàng vào mùa nào?',
    options: ['Mùa xuân', 'Mùa hè', 'Mùa thu'],
    correctAnswer: 'C',
    explanation: 'Trong bài có viết: "Đến mùa thu, những quả táo đã to và chín vàng".',
    audioPrompt: { correct: "Đúng rồi! Mùa thu là mùa táo chín.", incorrect: "Mùa thu mới là lúc táo chín vàng con ơi." },
    points: 0.3
  },
  {
    id: 'tv-4',
    subject: Subject.Vietnamese,
    type: 'multiple_choice',
    question: 'Cây hoa giấy cảm thấy thế nào khi hai ông cháu chủ vườn không để ý đến nó?',
    options: ['Cảm thấy không vui', 'Cảm thấy rất buồn', 'Cảm thấy sợ hãi'],
    correctAnswer: 'B',
    explanation: 'Khi thấy hai ông cháu chỉ khen táo, cây hoa giấy đã cảm thấy rất buồn.',
    audioPrompt: { correct: "Con rất hiểu cảm xúc của nhân vật!", incorrect: "Trong bài dùng từ 'rất buồn' con nhé." },
    points: 0.3
  },
  {
    id: 'tv-5',
    subject: Subject.Vietnamese,
    type: 'multiple_choice',
    question: 'Bài học rút ra từ câu chuyện "Chuyện trong vườn" là gì?',
    options: ['Mỗi người có một thế mạnh và ích lợi riêng', 'Chỉ có cây táo là có ích', 'Hoa giấy đẹp hơn cây táo'],
    correctAnswer: 'A',
    explanation: 'Bài học là mỗi người đều có giá trị riêng: táo cho quả, hoa giấy cho sắc hoa và bóng mát.',
    audioPrompt: { correct: "Một bài học rất ý nghĩa đúng không con?", incorrect: "Con hãy nhớ lời an ủi của cây táo dành cho bạn nhé." },
    points: 0.3
  },
  {
    id: 'tv-6',
    subject: Subject.Vietnamese,
    type: 'multiple_choice',
    question: 'Câu nào dưới đây có hình ảnh so sánh?',
    options: ['Cây táo đứng lặng lẽ', 'Hoa giấy thắm đỏ nở đồng loạt', 'Hoa giấy trông như một tấm thảm đỏ rực rỡ'],
    correctAnswer: 'C',
    explanation: 'Từ "như" dùng để so sánh vẻ đẹp của hoa giấy với tấm thảm đỏ.',
    audioPrompt: { correct: "Chính xác! Con nhận ra hình ảnh so sánh rất nhanh.", incorrect: "Con tìm từ 'như' trong các câu trên nhé." },
    points: 0.3
  },
  {
    id: 'tv-7',
    subject: Subject.Vietnamese,
    type: 'multiple_choice',
    question: 'Trong câu: "Chúng ta cần trồng nhiều cây xanh để bảo vệ môi trường", bộ phận trả lời "Để làm gì?" là:',
    options: ['Chúng ta', 'Trồng nhiều cây xanh', 'để bảo vệ môi trường'],
    correctAnswer: 'C',
    explanation: 'Cụm từ "để bảo vệ môi trường" chỉ mục đích của hành động.',
    audioPrompt: { correct: "Giỏi lắm! Đó chính là mục đích đấy.", incorrect: "Bộ phận trả lời 'Để làm gì' thường bắt đầu bằng chữ 'để' con nhé." },
    points: 0.3
  },
  {
    id: 'tv-8',
    subject: Subject.Vietnamese,
    type: 'multiple_choice',
    question: 'Chuyển câu: "Cây táo con nép mình im lặng" thành câu hỏi:',
    options: ['Cây táo con nép mình im lặng à?', 'Cây táo con nép mình im lặng sao?', 'Cây táo con nép mình im lặng hay không?', 'Cả A và B đều đúng'],
    correctAnswer: 'D',
    explanation: 'Có thể thêm các từ nghi vấn ở cuối câu để tạo thành câu hỏi.',
    audioPrompt: { correct: "Chính xác! Cả hai cách đều đúng.", incorrect: "Có nhiều cách để đặt câu hỏi, con xem kỹ lại nhé." },
    points: 0.3
  },
  {
    id: 'tv-9',
    subject: Subject.Vietnamese,
    type: 'multiple_choice',
    question: 'Từ nào cùng nghĩa với từ "Chăm chỉ"?',
    options: ['Lười biếng', 'Cần cù', 'Thông minh', 'Hiền lành'],
    correctAnswer: 'B',
    explanation: 'Cần cù, siêng năng là những từ có nghĩa giống với chăm chỉ.',
    audioPrompt: { correct: "Đúng rồi! Con cũng rất cần cù học tập đấy.", incorrect: "Lười biếng là trái nghĩa mất rồi con ơi!" },
    points: 0.3
  },
  {
    id: 'tv-10',
    subject: Subject.Vietnamese,
    type: 'multiple_choice',
    question: 'Câu: "Chao ôi, bông hoa đẹp quá!" là kiểu câu gì?',
    options: ['Câu kể', 'Câu hỏi', 'Câu khiến', 'Câu cảm'],
    correctAnswer: 'D',
    explanation: 'Câu dùng để bộc lộ cảm xúc vui mừng, ngợi khen vẻ đẹp của bông hoa.',
    audioPrompt: { correct: "Chính xác! Đó là tiếng reo vui của con.", incorrect: "Phía sau có dấu chấm than và từ 'Chao ôi' kìa con." },
    points: 0.3
  },
  {
    id: 'tv-11',
    subject: Subject.Vietnamese,
    type: 'multiple_choice',
    question: 'Từ nào viết sai chính tả?',
    options: ['Trìu mến', 'Chân thành', 'Sửa soạn', 'Sẳng sàng'],
    correctAnswer: 'D',
    explanation: 'Từ đúng phải viết là "Sẵn sàng".',
    audioPrompt: { correct: "Mắt con thật tinh tường!", incorrect: "Hãy để ý dấu hỏi/ngã ở từ cuối cùng nhé." },
    points: 0.3
  },
  {
    id: 'tv-12',
    subject: Subject.Vietnamese,
    type: 'multiple_choice',
    question: 'Bộ phận "Ai" trong câu: "Bạn Lan đang học bài" là:',
    options: ['Bạn Lan', 'đang học bài', 'học bài'],
    correctAnswer: 'A',
    explanation: 'Bạn Lan là chủ ngữ, trả lời cho câu hỏi Ai.',
    audioPrompt: { correct: "Đúng rồi! Bạn Lan là người thực hiện hành động.", incorrect: "Ai đang học bài hả con?" },
    points: 0.3
  },
  {
    id: 'tv-13',
    subject: Subject.Vietnamese,
    type: 'multiple_choice',
    question: 'Tìm từ trái nghĩa với "Nhanh":',
    options: ['Vội vàng', 'Chậm chạp', 'Mau lẹ', 'Gấp rút'],
    correctAnswer: 'B',
    explanation: 'Chậm chạp là trạng thái đối lập hoàn toàn với nhanh.',
    audioPrompt: { correct: "Chính xác! Con chọn từ rất chuẩn.", incorrect: "Vội vàng với mau lẹ là cùng nghĩa mất rồi." },
    points: 0.3
  },
  {
    id: 'tv-14',
    subject: Subject.Vietnamese,
    type: 'multiple_choice',
    question: 'Dấu phẩy trong câu: "Em thích ăn táo, lê, mận." có tác dụng gì?',
    options: ['Ngăn cách các bộ phận cùng loại', 'Kết thúc câu', 'Để làm đẹp câu'],
    correctAnswer: 'A',
    explanation: 'Dấu phẩy liệt kê các loại quả mà em thích ăn.',
    audioPrompt: { correct: "Con nắm vững kiến thức ngữ pháp rồi đấy!", incorrect: "Dấu phẩy dùng để liệt kê các thứ cùng loại con nhé." },
    points: 0.3
  },
  {
    id: 'tv-15',
    subject: Subject.Vietnamese,
    type: 'multiple_choice',
    question: 'Điền từ vào chỗ trống bài Nhà Rông: "Nhà rông thường là nơi ......... chung của dân làng."',
    options: ['Ngủ', 'Sinh hoạt', 'Ăn cơm', 'Học tập'],
    correctAnswer: 'B',
    explanation: 'Nhà rông là trung tâm sinh hoạt văn hóa cộng đồng của bà con Tây Nguyên.',
    audioPrompt: { correct: "Chính xác! Con nhớ bài Nhà Rông rất giỏi.", incorrect: "Hãy nhớ lại hình ảnh mọi người tụ họp ở Nhà Rông nhé." },
    points: 0.3
  },

  // --- TOÁN (15 CÂU) ---
  {
    id: 'm-1',
    subject: Subject.Math,
    type: 'multiple_choice',
    question: 'Số gồm 5 chục nghìn, 3 trăm, 2 chục và 6 đơn vị viết là:',
    options: ['53 206', '50 326', '50 236', '53 026'],
    correctAnswer: 'B',
    explanation: 'Hàng chục nghìn là 5, hàng nghìn là 0, hàng trăm là 3, hàng chục là 2, hàng đơn vị là 6.',
    audioPrompt: { correct: "Đúng rồi! Con viết số rất chính xác.", incorrect: "Hãy chú ý hàng nghìn là 0 con nhé." },
    points: 0.3
  },
  {
    id: 'm-2',
    subject: Subject.Math,
    type: 'multiple_choice',
    question: 'Số liền sau của số 7 999 là:',
    options: ['8 001', '8 000', '7 900', '7 998'],
    correctAnswer: 'B',
    explanation: 'Muốn tìm số liền sau, con lấy số đó cộng thêm 1 đơn vị: 7999 + 1 = 8000.',
    audioPrompt: { correct: "Chính xác! Một phép cộng đơn giản đúng không?", incorrect: "Lấy 7999 cộng thêm 1 đi nào con." },
    points: 0.3
  },
  {
    id: 'm-3',
    subject: Subject.Math,
    type: 'multiple_choice',
    question: 'Dãy số La Mã nào được sắp xếp theo thứ tự GIẢM DẦN?',
    options: ['X, IX, V, III', 'IX, X, III, V', 'III, V, IX, X', 'V, X, IX, III'],
    correctAnswer: 'A',
    explanation: 'X(10) > IX(9) > V(5) > III(3). Đây là thứ tự từ lớn đến bé.',
    audioPrompt: { correct: "Con đọc số La Mã rất thạo!", incorrect: "Hãy đổi sang số tự nhiên rồi so sánh nhé." },
    points: 0.3
  },
  {
    id: 'm-4',
    subject: Subject.Math,
    type: 'multiple_choice',
    question: 'Số 45 678 làm tròn đến hàng chục nghìn ta được:',
    options: ['45 000', '46 000', '50 000', '40 000'],
    correctAnswer: 'C',
    explanation: 'Hàng nghìn là số 5, nên ta làm tròn lên thành 50 000.',
    audioPrompt: { correct: "Chính xác! Quy tắc làm tròn của con rất tốt.", incorrect: "Vì hàng nghìn là 5 nên mình phải làm tròn lên nhé." },
    points: 0.3
  },
  {
    id: 'm-5',
    subject: Subject.Math,
    type: 'multiple_choice',
    question: 'Trong hộp có 1 quả bóng xanh, 1 bóng đỏ và 1 bóng vàng. Lấy ngẫu nhiên 1 quả thì có mấy khả năng xảy ra?',
    options: ['2', '3', '1', '4'],
    correctAnswer: 'B',
    explanation: 'Có 3 màu bóng khác nhau nên có thể lấy được bóng xanh, đỏ hoặc vàng.',
    audioPrompt: { correct: "Đúng rồi! Có 3 sự lựa chọn màu sắc.", incorrect: "Con đếm xem có bao nhiêu loại màu bóng trong hộp nào." },
    points: 0.3
  },
  {
    id: 'm-6',
    subject: Subject.Math,
    type: 'multiple_choice',
    question: 'Kim dài chỉ số 9, kim ngắn chỉ giữa số 3 và 4. Đồng hồ chỉ mấy giờ?',
    options: ['3 giờ 45 phút', '9 giờ 15 phút', '3 giờ 9 phút', '4 giờ 45 phút'],
    correctAnswer: 'A',
    explanation: 'Kim dài ở số 9 tương ứng với 45 phút. Kim ngắn qua số 3 là 3 giờ 45 phút.',
    audioPrompt: { correct: "Con xem đồng hồ rất giỏi!", incorrect: "Nhớ mỗi số trên đồng hồ cách nhau 5 phút nhé." },
    points: 0.3
  },
  {
    id: 'm-7',
    subject: Subject.Math,
    type: 'multiple_choice',
    question: 'Mai ép 6 quả táo, mỗi quả được 120ml nước. Lượng nước táo đó chia đều vào 3 cốc. Mỗi cốc có bao nhiêu ml?',
    options: ['240 ml', '360 ml', '400 ml', '480 ml'],
    correctAnswer: 'A',
    explanation: 'Tổng lượng nước: 120 x 6 = 720ml. Mỗi cốc: 720 : 3 = 240ml.',
    audioPrompt: { correct: "Con giải toán có lời văn rất cừ!", incorrect: "Con hãy tính tổng lượng nước rồi mới chia cho 3 nhé." },
    points: 0.4
  },
  {
    id: 'm-8',
    subject: Subject.Math,
    type: 'math_vertical',
    question: 'Đặt tính rồi tính:',
    mathData: { num1: 1226, num2: 2365, operator: '+' },
    correctAnswer: '3591',
    explanation: 'Thực hiện cộng từ hàng đơn vị sang: 6+5=11 viết 1 nhớ 1, 2+6=8 thêm 1 là 9, 2+3=5, 1+2=3.',
    audioPrompt: { correct: "Phép cộng chính xác rồi con!", incorrect: "Hãy kiểm tra lại xem con có quên cộng phần nhớ không?" },
    points: 0.4
  },
  {
    id: 'm-9',
    subject: Subject.Math,
    type: 'math_vertical',
    question: 'Đặt tính rồi tính:',
    mathData: { num1: 4291, num2: 3864, operator: '-' },
    correctAnswer: '427',
    explanation: 'Thực hiện trừ: 11-4=7, 9-6-1=2, 12-8=4, 4-3-1=0. Kết quả 427.',
    audioPrompt: { correct: "Phép trừ rất chuẩn!", incorrect: "Con hãy mượn 1 chục ở hàng bên cạnh khi trừ nhé." },
    points: 0.4
  },
  {
    id: 'm-10',
    subject: Subject.Math,
    type: 'math_vertical',
    question: 'Đặt tính rồi tính:',
    mathData: { num1: 1213, num2: 7, operator: 'x' },
    correctAnswer: '8491',
    explanation: 'Nhân từ phải sang: 7x3=21 viết 1 nhớ 2; 7x1=7 thêm 2 là 9; 7x2=14 viết 4 nhớ 1; 7x1=7 thêm 1 là 8.',
    audioPrompt: { correct: "Nhân số có 4 chữ số rất tốt!", incorrect: "Con hãy nhân kỹ từng hàng và cộng phần nhớ vào nhé." },
    points: 0.4
  },
  {
    id: 'm-11',
    subject: Subject.Math,
    type: 'multiple_choice',
    question: 'Kết quả của phép chia 4964 : 4 là:',
    options: ['1241', '1240', '1231', '1251'],
    correctAnswer: 'A',
    explanation: '4:4=1, 9:4=2 dư 1, 16:4=4, 4:4=1. Vậy kết quả là 1241.',
    audioPrompt: { correct: "Phép chia hoàn hảo!", incorrect: "Hãy thực hiện chia từng chữ số từ trái sang phải nhé." },
    points: 0.4
  },
  {
    id: 'm-12',
    subject: Subject.Math,
    type: 'multiple_choice',
    question: 'Giá trị của biểu thức 612 : 3 + 13 456 là:',
    options: ['13 660', '13 560', '13 456', '13 760'],
    correctAnswer: 'A',
    explanation: 'Thực hiện chia trước: 612 : 3 = 204. Sau đó cộng: 204 + 13 456 = 13 660.',
    audioPrompt: { correct: "Con nắm quy tắc tính toán rất chắc!", incorrect: "Nhớ thực hiện nhân chia trước, cộng trừ sau con nhé." },
    points: 0.4
  },
  {
    id: 'm-13',
    subject: Subject.Math,
    type: 'multiple_choice',
    question: 'Giá trị biểu thức 1275 : 3 x 6 là:',
    options: ['2550', '2500', '2450', '2600'],
    correctAnswer: 'A',
    explanation: 'Thực hiện từ trái sang phải: 1275 : 3 = 425; 425 x 6 = 2550.',
    audioPrompt: { correct: "Kết quả chính xác!", incorrect: "Khi chỉ có nhân và chia, mình làm từ trái sang phải nhé." },
    points: 0.4
  },
  {
    id: 'm-14',
    subject: Subject.Math,
    type: 'multiple_choice',
    question: 'Tính diện tích vườn chữ nhật có chiều rộng 9m, chiều dài gấp 8 lần chiều rộng:',
    options: ['648 m2', '72 m2', '567 m2', '81 m2'],
    correctAnswer: 'A',
    explanation: 'Chiều dài: 9 x 8 = 72m. Diện tích: 72 x 9 = 648m2.',
    audioPrompt: { correct: "Tuyệt vời! Con tính diện tích rất chuẩn.", incorrect: "Con hãy tìm chiều dài trước khi tính diện tích nhé." },
    points: 0.4
  },
  {
    id: 'm-15',
    subject: Subject.Math,
    type: 'multiple_choice',
    question: 'Số lớn nhất có 5 chữ số là:',
    options: ['99 999', '10 000', '99 000', '10 001'],
    correctAnswer: 'A',
    explanation: 'Số lớn nhất luôn gồm các chữ số lớn nhất (số 9) ở tất cả các hàng.',
    audioPrompt: { correct: "Đúng rồi! 99 nghìn 999 là số lớn nhất.", incorrect: "Hãy dùng chữ số lớn nhất là số 9 con nhé." },
    points: 0.3
  }
];
