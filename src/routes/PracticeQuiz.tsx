import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Box, Button, Container, Divider, Stack, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import { Link as RouterLink } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import remarkGfm from 'remark-gfm';
import rehypeMathjax from 'rehype-mathjax';
import rehypeRaw from 'rehype-raw';
import rehypeHighlight from 'rehype-highlight';
import { AllanHelmet } from '../common/Helmet';
import { PracticeQuizConfig } from './PracticeQuizData';
import './Notes.scss';

function QuizMarkdown(props: { content: string }) {
  return (
    <Box className="notes-markdown practice-markdown">
      <ReactMarkdown
        remarkPlugins={[remarkMath, remarkGfm]}
        rehypePlugins={[rehypeMathjax, rehypeRaw, [rehypeHighlight, { ignoreMissing: true }]]}
        components={{
          a: ({ href, children, ...rest }) => {
            if (href && href.startsWith('/')) {
              return <RouterLink to={href}>{children}</RouterLink>;
            }
            return (
              <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
                {children}
              </a>
            );
          },
        }}
      >
        {props.content}
      </ReactMarkdown>
    </Box>
  );
}

type PracticeQuizProps = {
  quiz: PracticeQuizConfig;
  notesPath?: string;
};

/**
 * Interactive Q&A layout faithfully ported from AllanWang/Allan-Website (qa.php / qa.ts / qa.scss):
 * - Up/Down arrows navigate between questions (Shift + Up/Down jumps to first/last)
 * - Left/Right arrows reveal/hide the selected answer (Shift + Left/Right reveals/hides all)
 * - Clicking a row selects it and toggles its answer with the side-by-side slide animation on desktop
 *   and a clean full-width reveal on mobile.
 */
export default function PracticeQuiz({ quiz, notesPath }: PracticeQuizProps) {
  const questions = quiz.questions;
  const totalCount = questions.length;

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [revealedIds, setRevealedIds] = useState<Set<string>>(() => new Set());
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Reset state when switching between course quizzes
  useEffect(() => {
    setSelectedIndex(0);
    setRevealedIds(new Set());
  }, [quiz.courseId]);

  const selectIndex = useCallback(
    (nextIndex: number, scrollToRow = true) => {
      if (nextIndex < 0 || nextIndex >= totalCount) return;
      setSelectedIndex(nextIndex);
      if (scrollToRow) {
        rowRefs.current[nextIndex]?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }
    },
    [totalCount]
  );

  // Keyboard shortcuts matching original qa.ts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }

      switch (e.key) {
        case 'ArrowLeft': {
          e.preventDefault();
          if (e.shiftKey) {
            setRevealedIds(new Set(questions.map((q) => q.id)));
          } else {
            const currentId = questions[selectedIndex]?.id;
            if (!currentId) return;
            setRevealedIds((prev) => {
              if (prev.has(currentId)) return prev;
              const next = new Set(prev);
              next.add(currentId);
              return next;
            });
          }
          break;
        }
        case 'ArrowRight': {
          e.preventDefault();
          if (e.shiftKey) {
            setRevealedIds(new Set());
          } else {
            const currentId = questions[selectedIndex]?.id;
            if (!currentId) return;
            setRevealedIds((prev) => {
              if (!prev.has(currentId)) return prev;
              const next = new Set(prev);
              next.delete(currentId);
              return next;
            });
          }
          break;
        }
        case 'ArrowUp': {
          e.preventDefault();
          selectIndex(e.shiftKey ? 0 : selectedIndex - 1);
          break;
        }
        case 'ArrowDown': {
          e.preventDefault();
          selectIndex(e.shiftKey ? totalCount - 1 : selectedIndex + 1);
          break;
        }
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [questions, selectedIndex, selectIndex, totalCount]);

  const handleRowClick = (index: number, id: string, e: React.MouseEvent<HTMLDivElement>) => {
    // Allow normal link clicks inside questions/answers without toggling the card
    if ((e.target as HTMLElement)?.closest('a')) return;
    selectIndex(index, false);
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  let lastSection: string | undefined;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <AllanHelmet title={`${quiz.courseLabel} Practice`} theme="red" />

      <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" sx={{ mb: 2 }}>
        <Button component={RouterLink} to="/notes" size="small" startIcon={<ArrowBackIcon />}>
          All Notes
        </Button>
        {notesPath && (
          <Button
            component={RouterLink}
            to={notesPath}
            size="small"
            startIcon={<DescriptionOutlinedIcon />}
          >
            {quiz.courseLabel} Notes
          </Button>
        )}
      </Stack>

      <Box sx={{ textAlign: 'center', mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          {quiz.title}
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          {quiz.subtitle}
        </Typography>
        <Divider sx={{ my: 2 }} />
        <Typography variant="body2" color="text.secondary">
          Use &uarr; &darr; to navigate through questions; use &larr; &rarr; to show/hide answers.
          <br />
          Hold Shift and use arrows to jump to the top/bottom or show/hide all answers.
          <br />
          Click a question to jump to it and show/hide the answer.
        </Typography>
        {quiz.note && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {quiz.note}
          </Typography>
        )}
      </Box>

      <Box className="qa-shell">
        {questions.map((item, idx) => {
          const showSectionHeader = item.section && item.section !== lastSection;
          if (item.section) lastSection = item.section;
          const isSelected = idx === selectedIndex;
          const isShown = revealedIds.has(item.id);

          return (
            <React.Fragment key={item.id}>
              {showSectionHeader && (
                <Box sx={{ mt: idx === 0 ? 1 : 4, mb: 1.5 }}>
                  <Typography variant="h5">{item.section}</Typography>
                  {item.sectionNote && (
                    <Typography variant="body2" color="text.secondary">
                      {item.sectionNote}
                    </Typography>
                  )}
                  <Divider sx={{ mt: 1 }} />
                </Box>
              )}

              <Box
                ref={(el: HTMLDivElement | null) => {
                  rowRefs.current[idx] = el;
                }}
                id={`q-${idx + 1}`}
                className={`qa-row${isSelected ? ' selected' : ''}${isShown ? ' shown' : ''}`}
                onClick={(e) => handleRowClick(idx, item.id, e)}
              >
                <Box className="qa-question">
                  <Typography
                    component="span"
                    variant="body2"
                    color="text.secondary"
                    sx={{ fontWeight: 600, mb: 0.5, display: 'block' }}
                  >
                    {idx + 1}.
                  </Typography>
                  <QuizMarkdown content={item.question} />
                </Box>
                <Box className="qa-answer" aria-hidden={!isShown}>
                  <QuizMarkdown content={item.answer} />
                </Box>
              </Box>
            </React.Fragment>
          );
        })}
      </Box>
    </Container>
  );
}
