import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronRight, 
  ChevronLeft, 
  RotateCcw, 
  CheckCircle2, 
  XCircle, 
  Volume2, 
  AlertCircle,
  Save,
  Folder,
  CircleStop,
  Clock,
  Download,
  FileSpreadsheet
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { quizData, QuizQuestion, getQuizVariation } from './data/quizData';

// --- Utils ---
const playAudio = (text: string) => {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'vi-VN';
    utterance.rate = 1.0;
    utterance.pitch = 1.1;
    window.speechSynthesis.speak(utterance);
  }
};

const exportToExcel = (score: number, answeredQuestions: Record<string, { selected: string, isCorrect: boolean }>, attemptName: string, activeQuiz: QuizQuestion[]) => {
  try {
    console.log("Starting Excel export for:", attemptName);
    const data = activeQuiz.map((q, index) => {
      const response = answeredQuestions[q.id];
      return {
        'STT': index + 1,
        'Lần thi': attemptName || "KĐ",
        'Môn': q.subject,
        'Câu hỏi': q.question,
        'Đáp án con chọn': response?.selected || 'Chưa trả lời',
        'Kết quả': response ? (response.isCorrect ? 'Đúng' : 'Sai') : 'Bỏ qua',
        'Điểm': response?.isCorrect ? q.points : 0
      };
    });

    const totalPointsPossible = activeQuiz.reduce((acc, q) => acc + q.points, 0);
    
    // Add summary rows
    data.push({} as any); // Empty row
    data.push({
      'STT': 'KẾT QUẢ',
      'Lần thi': attemptName || "KĐ",
      'Môn': `Tỉ lệ: ${((score / (totalPointsPossible || 1)) * 100).toFixed(0)}%`,
      'Câu hỏi': 'TỔNG ĐIỂM:',
      'Đáp án con chọn': '',
      'Kết quả': '',
      'Điểm': Number(score.toFixed(1))
    } as any);

    const ws = XLSX.utils.json_to_sheet(data);
    
    // Set column widths
    ws['!cols'] = [
      { wch: 6 }, { wch: 12 }, { wch: 15 }, { wch: 50 }, { wch: 20 }, { wch: 10 }, { wch: 10 }
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Ket Qua");
    
    const fileName = `KetQua_${(attemptName || 'Thi').replace(/[^a-z0-9]/gi, '_')}.xlsx`;
    console.log("Writing file:", fileName);
    XLSX.writeFile(wb, fileName);
    
    playAudio("Đã xuất kết quả thành công rồi nhé!");
  } catch (error) {
    console.error("Lỗi xuất Excel chi tiết:", error);
    alert("Lỗi xuất Excel: " + (error instanceof Error ? error.message : "Vui lòng thử lại"));
  }
};

// --- Sub-components ---

const MathVerticalView = ({ num1, num2, operator }: { num1: number, num2: number, operator: string }) => (
  <div className="flex flex-col items-end font-mono text-4xl tracking-widest border-b-4 border-gray-800 pb-2 mb-4 w-fit mx-auto px-8 relative">
    <span>{num1}</span>
    <div className="flex items-center gap-4">
      <span className="absolute left-0">{operator}</span>
      <span>{num2}</span>
    </div>
  </div>
);

const ReadingView = ({ text }: { text: string }) => (
  <div className="bg-amber-50 p-6 rounded-xl border-2 border-amber-200 mb-6 text-gray-800 italic leading-relaxed shadow-inner max-h-60 overflow-y-auto w-full">
    <h3 className="font-bold text-center mb-2 not-italic underline">Đoạn văn đọc hiểu:</h3>
    {text.split('\n').map((line, i) => <p key={i}>{line}</p>)}
  </div>
);

const IconPlaceholder = ({ type }: { type: QuizQuestion['imageType'] }) => {
  switch (type) {
    case 'save': return <div className="flex flex-col items-center gap-2 p-4 bg-blue-100 rounded-lg w-fit mx-auto my-4"><Save size={64} className="text-blue-600" /> <span className="text-sm font-medium">Biểu tượng Lưu</span></div>;
    case 'folder': return <div className="flex flex-col items-center gap-2 p-4 bg-yellow-100 rounded-lg w-fit mx-auto my-4"><Folder size={64} className="text-yellow-600" /> <span className="text-sm font-medium">Thư mục</span></div>;
    case 'forbidden': return <div className="flex flex-col items-center gap-2 p-4 bg-red-50 rounded-lg w-fit mx-auto my-4 border-4 border-red-500 rounded-full"><CircleStop size={64} className="text-red-500" /></div>;
    case 'clock': return <div className="flex flex-col items-center gap-2 p-4 bg-purple-100 rounded-lg w-fit mx-auto my-4"><Clock size={64} className="text-purple-600" /></div>;
    case 'drive_d': return <div className="flex flex-col items-center gap-2 p-4 bg-gray-100 rounded-lg w-fit mx-auto my-4"><div className="w-16 h-16 bg-gray-300 rounded flex items-center justify-center font-bold text-gray-700 border-2 border-gray-400">D :</div> <span className="text-sm font-medium">Local Disk (D:)</span></div>;
    default: return null;
  }
};

export default function App() {
  const [activeQuiz, setActiveQuiz] = React.useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [selectedAnswer, setSelectedAnswer] = React.useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = React.useState(false);
  const [score, setScore] = React.useState(0);
  const [answeredQuestions, setAnsweredQuestions] = React.useState<Record<string, { selected: string, isCorrect: boolean }>>({});
  const [showResult, setShowResult] = React.useState(false);
  const [attemptName, setAttemptName] = React.useState("");
  const [isStarted, setIsStarted] = React.useState(false);

  // Load state on mount
  React.useEffect(() => {
    try {
      const saved = localStorage.getItem('quiz_progress');
      if (saved) {
        const parsed = JSON.parse(saved);
        setActiveQuiz(parsed.activeQuiz || getQuizVariation());
        setCurrentIndex(parsed.currentIndex || 0);
        setScore(parsed.score || 0);
        setAnsweredQuestions(parsed.answeredQuestions || {});
        setAttemptName(parsed.attemptName || "");
        setIsStarted(parsed.isStarted || false);
        
        // Restore submission state for current question
        const quiz = parsed.activeQuiz || [];
        if (quiz.length > 0) {
          const currentQId = quiz[parsed.currentIndex || 0].id;
          const response = (parsed.answeredQuestions || {})[currentQId];
          if (response) {
            setSelectedAnswer(response.selected);
            setIsSubmitted(true);
          }
        }
      } else {
        setActiveQuiz(getQuizVariation());
      }
    } catch (e) {
      console.error("Lỗi khi tải tiến độ:", e);
      setActiveQuiz(getQuizVariation());
    }
  }, []);

  // Save state on changes
  React.useEffect(() => {
    if (isStarted && activeQuiz.length > 0) {
      const stateToSave = {
        activeQuiz,
        currentIndex,
        score,
        answeredQuestions,
        attemptName,
        isStarted
      };
      localStorage.setItem('quiz_progress', JSON.stringify(stateToSave));
    }
  }, [currentIndex, score, answeredQuestions, attemptName, isStarted, activeQuiz]);

  const currentQuestion = activeQuiz[currentIndex];
  
  const handleAnswerSelect = (option: string) => {
    if (isSubmitted) return;
    const answerKey = option.charAt(0); // For A, B, C, D
    setSelectedAnswer(answerKey);
  };

  const handleMathInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isSubmitted) return;
    const value = e.target.value;
    
    if (currentQuestion.type === 'math_vertical') {
      const prev = selectedAnswer || '';
      if (value.length > prev.length) {
        // Prepend digit for RTL input experience (calculating units first)
        const addedChar = value.slice(-1);
        if (/\d/.test(addedChar)) {
          setSelectedAnswer(addedChar + prev);
        }
      } else if (value.length < prev.length) {
        // Remove the most recently added digit (which is at the start in our logic)
        setSelectedAnswer(prev.slice(1));
      }
    } else {
      setSelectedAnswer(value);
    }
  };

  const handleSubmit = () => {
    if (!selectedAnswer) return;
    
    const isCorrect = selectedAnswer === currentQuestion.correctAnswer;
    if (isCorrect) {
      setScore(prev => prev + currentQuestion.points);
      playAudio(currentQuestion.audioPrompt.correct);
    } else {
      playAudio(currentQuestion.audioPrompt.incorrect);
    }

    setAnsweredQuestions(prev => ({
      ...prev,
      [currentQuestion.id]: { selected: selectedAnswer.toString(), isCorrect }
    }));
    setIsSubmitted(true);
  };

  const handleNext = () => {
    if (currentIndex < activeQuiz.length - 1) {
      setCurrentIndex(prev => prev + 1);
      const nextQ = answeredQuestions[activeQuiz[currentIndex + 1].id];
      setSelectedAnswer(nextQ ? nextQ.selected : null);
      setIsSubmitted(!!nextQ);
    } else {
      setShowResult(true);
      playAudio(`Chúc mừng con đã hoàn thành bài kiểm tra với tổng số điểm là ${score.toFixed(1)} điểm!`);
    }
  };

  const handleBack = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      const prevQ = answeredQuestions[activeQuiz[currentIndex - 1].id];
      setSelectedAnswer(prevQ ? prevQ.selected : null);
      setIsSubmitted(!!prevQ);
    }
  };

  const handleReset = () => {
    if (window.confirm("Con có muốn làm lại bài từ đầu với đề mới không?")) {
      console.log("Xóa dữ liệu và tải lại...");
      localStorage.removeItem('quiz_progress');
      // Reload to ensure fresh quiz generation and state reset
      window.location.reload();
    }
  };

  const handleRetryQuestion = () => {
    setIsSubmitted(false);
    setSelectedAnswer(null);
    // Remove from answered records so they can attempt again
    setAnsweredQuestions(prev => {
      const { [currentQuestion.id]: _, ...rest } = prev;
      return rest;
    });
    playAudio("Con hãy suy nghĩ kỹ và chọn lại nhé!");
  };

  if (!isStarted || activeQuiz.length === 0) {
    return (
      <div className="min-h-screen bg-sky-50 flex items-center justify-center p-4 font-sans">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full border-b-8 border-sky-200"
        >
          <div className="w-20 h-20 bg-sky-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Save size={40} className="text-sky-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800 text-center mb-6">Chào mừng con đến với bài kiểm tra!</h1>
          
          <div className="mb-6">
            <label className="block text-gray-600 font-bold mb-2">Nhập tên hoặc lần thi (Vd: Thi lần 1):</label>
            <input 
              type="text" 
              value={attemptName}
              onChange={(e) => setAttemptName(e.target.value)}
              placeholder="Ví dụ: Thi lần 1..."
              className="w-full p-4 border-2 border-gray-200 rounded-2xl focus:border-sky-500 outline-none transition font-medium"
            />
          </div>

          <button 
            onClick={() => {
              if (attemptName.trim()) {
                setIsStarted(true);
                playAudio("Chào mừng con đến với bài kiểm tra. Chúc con làm bài thật tốt nhé!");
              } else {
                alert("Vui lòng nhập tên lần thi con nhé!");
              }
            }}
            className="w-full py-4 bg-sky-600 text-white rounded-2xl font-bold text-lg hover:bg-sky-700 transition"
          >
            Bắt đầu làm bài
          </button>
        </motion.div>
      </div>
    );
  }

  if (showResult) {
    return (
      <div className="min-h-screen bg-indigo-50 flex items-center justify-center p-4 font-sans">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white rounded-3xl shadow-2xl p-10 max-w-md w-full text-center border-b-8 border-indigo-200"
        >
          <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={64} className="text-indigo-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Hoàn Thành!</h1>
          <p className="text-gray-600 mb-2 font-medium">Con đã hoàn thành: <span className="text-indigo-600 font-bold">{attemptName}</span></p>
          <p className="text-gray-500 mb-6 text-sm">Lớp 3.1</p>
          
          <div className="text-6xl font-black text-indigo-600 mb-8">
            {score.toFixed(1)} <span className="text-2xl text-gray-400">/ {activeQuiz.reduce((acc, q) => acc + q.points, 0).toFixed(1)}</span>
          </div>

          <div className="flex flex-col gap-3">
            <button 
              onClick={() => exportToExcel(score, answeredQuestions, attemptName, activeQuiz)}
              className="w-full flex items-center justify-center gap-2 py-4 bg-green-600 text-white rounded-2xl font-bold text-lg hover:bg-green-700 transition"
            >
              <FileSpreadsheet size={20} /> Xuất kết quả sang Excel
            </button>

            <button 
              onClick={handleReset}
              className="w-full flex items-center justify-center gap-2 py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg hover:bg-indigo-700 transition"
            >
              <RotateCcw size={20} /> Làm lại bài
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-sky-50 font-sans p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header Section */}
        <div className="bg-white rounded-2xl p-4 md:p-6 shadow-md mb-6 flex flex-col md:flex-row items-center justify-between gap-4 border-b-4 border-sky-100">
          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="bg-sky-600 text-white px-4 py-2 rounded-xl font-bold whitespace-nowrap">
              Câu {currentIndex + 1} / {activeQuiz.length}
            </div>
            <div className="flex-1 md:w-64 h-3 bg-gray-100 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-sky-500"
                initial={{ width: 0 }}
                animate={{ width: `${((currentIndex + 1) / activeQuiz.length) * 100}%` }}
              />
            </div>
          </div>
          
          <div className="flex items-center gap-4">
             <div className="text-sm font-medium text-gray-500 bg-sky-50 px-3 py-1 rounded-lg">
                Môn: <span className="text-sky-700 font-bold">{currentQuestion.subject}</span>
             </div>
             <div className="bg-amber-100 text-amber-700 px-4 py-2 rounded-xl font-bold flex items-center gap-2 whitespace-nowrap">
               {attemptName}: {score.toFixed(1)} đ
             </div>
          </div>
        </div>

        {/* Question Area */}
        <AnimatePresence mode="wait">
          <motion.div 
            key={currentQuestion.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="bg-white rounded-3xl p-6 md:p-10 shadow-xl border-b-8 border-gray-100 min-h-[400px] flex flex-col items-center"
          >
            {/* Special Content Rendering */}
            {currentQuestion.type === 'reading_comprehension' && currentQuestion.readingPassage && (
              <ReadingView text={currentQuestion.readingPassage} />
            )}

            {currentQuestion.imageType && (
              <IconPlaceholder type={currentQuestion.imageType} />
            )}

            <div className="flex flex-col items-center gap-4 w-full mb-8">
              <h2 className="text-xl md:text-2xl font-bold text-gray-800 leading-snug w-full text-center">
                 {currentQuestion.question}
              </h2>
              <button 
                onClick={() => playAudio(currentQuestion.question)}
                className="flex items-center gap-2 px-4 py-2 bg-sky-100 text-sky-700 rounded-full hover:bg-sky-200 transition text-sm font-bold"
              >
                <Volume2 size={18} /> Đọc câu hỏi
              </button>
            </div>

            {currentQuestion.type === 'math_vertical' && currentQuestion.mathData && (
              <div className="flex flex-col items-center gap-6 py-6 w-full">
                <MathVerticalView 
                  num1={currentQuestion.mathData.num1} 
                  num2={currentQuestion.mathData.num2} 
                  operator={currentQuestion.mathData.operator} 
                />
                <input 
                  type="text" 
                  value={selectedAnswer || ''}
                  onChange={handleMathInput}
                  placeholder={currentQuestion.type === 'math_vertical' ? "" : "Nhập kết quả..."}
                  className={`text-3xl text-right font-bold p-4 w-48 border-4 border-gray-200 rounded-2xl focus:border-sky-500 outline-none transition ${isSubmitted ? 'bg-gray-50' : 'bg-white'}`}
                />
              </div>
            )}

            {currentQuestion.options && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                {currentQuestion.options.map((option, idx) => {
                  const label = String.fromCharCode(65 + idx); // A, B, C, D
                  const isCorrect = label === currentQuestion.correctAnswer;
                  const isSelected = selectedAnswer === label;
                  
                  let bgColor = "hover:bg-sky-50 border-gray-200";
                  if (isSelected) bgColor = "bg-sky-100 border-sky-400";
                  if (isSubmitted) {
                    if (isCorrect) bgColor = "bg-green-100 border-green-500 text-green-700";
                    else if (isSelected) bgColor = "bg-red-100 border-red-500 text-red-700";
                    else bgColor = "bg-gray-50 border-gray-100 opacity-50";
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => handleAnswerSelect(label)}
                      disabled={isSubmitted}
                      className={`flex items-center gap-4 p-5 text-left border-2 rounded-2xl transition-all duration-200 group relative ${bgColor}`}
                    >
                      <span className={`w-10 h-10 flex items-center justify-center rounded-xl font-bold text-lg shrink-0 ${isSelected ? 'bg-sky-600 text-white' : 'bg-gray-100 text-gray-500 group-hover:bg-sky-600 group-hover:text-white'}`}>
                        {label}
                      </span>
                      <span className="font-medium text-lg leading-tight">{option}</span>
                      
                      {isSubmitted && isCorrect && (
                        <CheckCircle2 className="absolute right-4 text-green-600" />
                      )}
                      {isSubmitted && isSelected && !isCorrect && (
                        <XCircle className="absolute right-4 text-red-600" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Feedback & Explanation */}
            {isSubmitted && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mt-8 p-6 rounded-2xl border-2 w-full ${selectedAnswer === currentQuestion.correctAnswer ? 'bg-green-50 border-green-100' : 'bg-red-50 border-red-100'}`}
              >
                <div className="flex items-start gap-4">
                  {selectedAnswer === currentQuestion.correctAnswer ? (
                    <div className="bg-green-600 p-2 rounded-full"><CheckCircle2 className="text-white" size={24} /></div>
                  ) : (
                    <div className="bg-red-600 p-2 rounded-full"><XCircle className="text-white" size={24} /></div>
                  )}
                  <div className="flex-1">
                    <h4 className={`font-bold text-lg mb-1 ${selectedAnswer === currentQuestion.correctAnswer ? 'text-green-800' : 'text-red-800'}`}>
                      {selectedAnswer === currentQuestion.correctAnswer ? 'Đúng rồi, giỏi lắm!' : 'Chưa chính xác rồi'}
                    </h4>
                    <p className="text-gray-700 font-medium">
                      <span className="font-bold underline">Giải thích:</span> {currentQuestion.explanation}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-4">
                      <button 
                        onClick={() => playAudio(currentQuestion.explanation)}
                        className="flex items-center gap-2 text-sky-600 font-bold hover:underline"
                      >
                        <Volume2 size={18} /> Nghe giải thích
                      </button>
                      
                      {selectedAnswer !== currentQuestion.correctAnswer && (
                        <button 
                          onClick={handleRetryQuestion}
                          className="flex items-center gap-2 bg-amber-500 text-white px-4 py-1.5 rounded-xl font-bold hover:bg-amber-600 transition shadow-sm"
                        >
                          <RotateCcw size={16} /> Thử lại câu này
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation Controls */}
        <div className="mt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex gap-4 w-full md:w-auto">
            <button
              onClick={handleBack}
              className={`flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold bg-white text-gray-500 shadow hover:bg-gray-50 transition flex-1 md:flex-none ${currentIndex === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
              disabled={currentIndex === 0}
            >
              <ChevronLeft size={20} /> Quay lại
            </button>
            <button
              onClick={handleReset}
              className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold bg-white text-red-500 shadow hover:bg-red-50 transition border border-red-100 flex-1 md:flex-none"
              title="Làm lại từ đầu"
            >
              <RotateCcw size={20} /> Reset
            </button>
          </div>

          <div className="flex gap-4 w-full md:w-auto">
            {!isSubmitted ? (
               <button
                onClick={handleSubmit}
                disabled={!selectedAnswer}
                className={`flex items-center justify-center gap-2 px-10 py-3 rounded-xl font-bold text-white shadow transition w-full md:w-auto ${!selectedAnswer ? 'bg-gray-300 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700'}`}
              >
                Gửi đáp án
              </button>
            ) : (
              <button
                onClick={handleNext}
                className="flex items-center justify-center gap-2 px-10 py-3 rounded-xl font-bold bg-sky-600 text-white shadow hover:bg-sky-700 transition w-full md:w-auto"
              >
                {currentIndex === activeQuiz.length - 1 ? 'Xem kết quả' : 'Câu tiếp theo'} <ChevronRight size={20} />
              </button>
            )}
          </div>
        </div>

        {/* Friendly Message */}
        <div className="mt-12 text-center text-gray-400 text-sm flex items-center justify-center gap-2">
          <AlertCircle size={14} /> Học tập là hành trình, hãy kiên trì nhé các con thân yêu!
        </div>
      </div>
    </div>
  );
}
