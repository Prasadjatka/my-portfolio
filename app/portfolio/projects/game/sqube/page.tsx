'use client';

import { useEffect, useState } from "react";

type Question = {
  text: string;
  answer: number;
  options: number[];
};

function shuffle<T>(array: T[]): T[] {
  const arr = [...array];

  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }

  return arr;
}

function generateQuestion(): Question {
  const isSquare = Math.random() < 0.5;

  const number = isSquare
    ? Math.floor(Math.random() * 50) + 1
    : Math.floor(Math.random() * 30) + 1;

  const answer = isSquare ? number ** 2 : number ** 3;

  const wrongAnswers = new Set<number>();

  while (wrongAnswers.size < 3) {
    const offset = Math.floor(Math.random() * 41) - 20;

    let wrong = answer + offset;

    if (wrong <= 0) {
      wrong = answer + Math.floor(Math.random() * 100) + 10;
    }

    if (wrong !== answer) {
      wrongAnswers.add(wrong);
    }
  }

  return {
    text: `What is the ${isSquare ? "square" : "cube"} of ${number}?`,
    answer,
    options: shuffle([answer, ...wrongAnswers]),
  };
}

export default function SquaresCubesGame() {
  const [question, setQuestion] = useState<Question | null>(null);
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [time, setTime] = useState(10);

  useEffect(() => {
    setQuestion(generateQuestion());
  }, []);

  useEffect(() => {
    if (!question) return;
    const timer = setInterval(() => {
      setTime((prev) => {
        if (prev === 1) {
          nextQuestion(false);
          return 10;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [question]);

  const nextQuestion = (isCorrect: boolean) => {
    if (isCorrect) {
      setScore((s) => s + 1);
      setCorrect((c) => c + 1);
    } else {
      setWrong((w) => w + 1);
    }

    setSelected(null);

    setTimeout(() => {
      setQuestion(generateQuestion());
      setTime(10);
    }, 600);
  };

  const chooseAnswer = (option: number) => {
    if (selected !== null || !question) return;

    setSelected(option);

    nextQuestion(option === question.answer);
  };

  if (!question) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-700 via-purple-700 to-pink-600 flex items-center justify-center p-4 sm:p-6">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xl p-5 sm:p-8">

        <div className="flex justify-between mb-6">
          <div>
            <p className="text-gray-500 text-sm">Score</p>
            <h2 className="text-3xl font-bold">{score}</h2>
          </div>

          <div className="text-center">
            <p className="text-gray-500 text-sm">Time</p>
            <h2 className="text-3xl font-bold text-red-600">{time}s</h2>
          </div>

          <div className="text-right">
            <p className="text-green-600 font-semibold">
              ✔ {correct}
            </p>

            <p className="text-red-600 font-semibold">
              ✖ {wrong}
            </p>
          </div>
        </div>

        <div className="bg-indigo-50 rounded-2xl p-5 sm:p-8 text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold">
            {question.text}
          </h1>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {question.options.map((option) => {
            let color =
              "bg-blue-500 hover:bg-blue-600 text-white";

            if (selected !== null) {
              if (option === question.answer) {
                color = "bg-green-500 text-white";
              } else if (option === selected) {
                color = "bg-red-500 text-white";
              } else {
                color = "bg-gray-200 text-gray-700";
              }
            }

            return (
              <button
                key={option}
                onClick={() => chooseAnswer(option)}
                className={`${color} rounded-2xl p-4 sm:p-5 text-xl sm:text-2xl font-bold transition-all duration-200 active:scale-95`}
              >
                {option}
              </button>
            );
          })}
        </div>

        <button
          onClick={() => {
            setScore(0);
            setCorrect(0);
            setWrong(0);
            setTime(10);
            setSelected(null);
            setQuestion(generateQuestion());
          }}
          className="w-full mt-6 sm:mt-8 bg-gray-900 text-white py-3.5 sm:py-4 rounded-2xl text-base sm:text-lg font-semibold hover:bg-black active:scale-95 transition-all duration-200"
        >
          Restart Game
        </button>

      </div>
    </div>
  );
}