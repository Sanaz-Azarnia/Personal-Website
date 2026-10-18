'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

interface CodeLine {
  code: string;
  color: string;
}

const codeLines: CodeLine[] = [
  { code: 'const createHero = () => {', color: '#ff7b72' },
  { code: '  const ideas = ["Particle web","Neural web","Sound wave"];', color: '#79c0ff' },
  { code: '  const passion = "Clean Code";', color: '#a5d6ff' },
  { code: '  return ideas.map(hero =>', color: '#d2a8ff' },
  { code: '    buildHero(hero)', color: '#7ee787' },
  { code: '  );', color: '#ff7b72' },
  { code: '};', color: '#ff7b72' },
  { code: '', color: '' },
  { code: 'createHero();', color: '#ffa657' },
];

interface LiveCodeCanvasProps {
  onTypingComplete: () => void;
}

export default function LiveCodeCanvas({ onTypingComplete }: LiveCodeCanvasProps) {
  const [typedChars, setTypedChars] = useState<{ line: number; char: number }>({ line: 0, char: 0 });
  const [cursorVisible, setCursorVisible] = useState(true);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const isComplete = useRef(false);

  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setCursorVisible(prev => !prev);
    }, 530);
    return () => clearInterval(blinkInterval);
  }, []);

  useEffect(() => {
    isComplete.current = false;
    setTypedChars({ line: 0, char: 0 });

    const typeNextChar = () => {
      setTypedChars(prev => {
        const currentLine = codeLines[prev.line];

        if (!currentLine || prev.char >= currentLine.code.length) {
          if (prev.line >= codeLines.length - 1) {
            if (!isComplete.current) {
              isComplete.current = true;
              setTimeout(() => onTypingComplete(), 500);
            }
            return prev;
          }
          return { line: prev.line + 1, char: 0 };
        }

        return { line: prev.line, char: prev.char + 1 };
      });
    };

    intervalRef.current = setInterval(typeNextChar, 45);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [onTypingComplete]);

  const getVisibleText = useCallback((lineIndex: number) => {
    if (lineIndex > typedChars.line) return '';
    if (lineIndex < typedChars.line) return codeLines[lineIndex].code;
    return codeLines[lineIndex].code.substring(0, typedChars.char);
  }, [typedChars]);

  const isCurrentLine = useCallback((lineIndex: number) => {
    return lineIndex === typedChars.line && !isComplete.current;
  }, [typedChars]);

  return (
    <div className="w-full max-w-2xl mx-auto" dir='ltr'>
      <div className="bg-[#0d1117] rounded-xl border border-[#30363d] shadow-2xl overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-3 bg-[#161b22] border-b border-[#30363d]">
          <div className="w-3 h-3 rounded-full bg-[#ff5f56]" />
          <div className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
          <div className="w-3 h-3 rounded-full bg-[#27c93f]" />
          <span className="ml-4 text-xs text-gray-500 font-mono">creative-code.js</span>
        </div>

        <div className="p-6 font-mono text-sm md:text-base leading-8 min-h-[320px]">
          {codeLines.map((line, lineIndex) => {
            const visibleText = getVisibleText(lineIndex);
            const isCurrent = isCurrentLine(lineIndex);
            const isLineVisible = lineIndex <= typedChars.line;

            return (
              <div
                key={lineIndex}
                className={`flex transition-opacity duration-200 ${
                  isLineVisible ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <span className="text-gray-600 w-8 select-none text-right ml-2 tabular-nums">
                  {lineIndex + 1}
                </span>
                <span className="relative whitespace-pre">
                  <span style={{ color: line.color || '#e6edf3' }}>
                    {visibleText}
                  </span>
                  {isCurrent && (
                    <span
                      className="inline-block w-[2px] h-5 bg-[#00d4ff] ml-0 align-middle"
                      style={{ opacity: cursorVisible ? 1 : 0, transition: 'opacity 0.1s' }}
                    />
                  )}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
