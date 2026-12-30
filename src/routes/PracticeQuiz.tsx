import React, { useEffect, useState } from 'react';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Chip,
  Container,
  Divider,
  Stack,
  Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ShuffleIcon from '@mui/icons-material/Shuffle';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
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
import { PracticeQuestion, PracticeQuizConfig } from './PracticeQuizData';
import './Notes.scss';

function shuffleArray<T>(items: readonly T[]): T[] {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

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

export default function PracticeQuiz({ quiz, notesPath }: PracticeQuizProps) {
  const [shuffled, setShuffled] = useState(false);
  const [order, setOrder] = useState<readonly PracticeQuestion[]>(quiz.questions);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());

  // Reset state if user navigates directly between different quizzes
  const quizId = quiz.courseId;
  useEffect(() => {
    setOrder(quiz.questions);
    setShuffled(false);
    setExpandedIds(new Set());
  }, [quizId, quiz.questions]);

  const allExpanded = expandedIds.size === order.length && order.length > 0;

  const toggleItem = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (allExpanded) {
      setExpandedIds(new Set());
    } else {
      setExpandedIds(new Set(order.map((q) => q.id)));
    }
  };

  const handleShuffle = () => {
    setOrder(shuffleArray(quiz.questions));
    setShuffled(true);
    setExpandedIds(new Set());
  };

  const handleResetOrder = () => {
    setOrder(quiz.questions);
    setShuffled(false);
  };

  let lastSection: string | undefined;

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <AllanHelmet title={`${quiz.courseLabel} Practice`} theme="red" />

      <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" sx={{ mb: 2 }}>
        <Button
          component={RouterLink}
          to="/notes"
          size="small"
          startIcon={<ArrowBackIcon />}
        >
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

      <Typography variant="h4" gutterBottom>
        {quiz.title}
      </Typography>
      <Typography variant="subtitle1" color="text.secondary">
        {quiz.subtitle}
      </Typography>
      {quiz.note && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {quiz.note}
        </Typography>
      )}

      <Divider sx={{ my: 2 }} />

      <Stack
        direction="row"
        spacing={1}
        alignItems="center"
        justifyContent="space-between"
        flexWrap="wrap"
        sx={{ mb: 3, gap: 1 }}
      >
        <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ gap: 1 }}>
          <Button
            variant="outlined"
            size="small"
            startIcon={allExpanded ? <VisibilityOffIcon /> : <VisibilityIcon />}
            onClick={toggleAll}
          >
            {allExpanded ? 'Hide All Answers' : 'Show All Answers'}
          </Button>
          <Button
            variant="outlined"
            size="small"
            startIcon={<ShuffleIcon />}
            onClick={handleShuffle}
          >
            Shuffle
          </Button>
          {shuffled && (
            <Button
              variant="text"
              size="small"
              startIcon={<RestartAltIcon />}
              onClick={handleResetOrder}
            >
              Reset Order
            </Button>
          )}
        </Stack>
        <Chip
          size="small"
          variant="outlined"
          label={`${expandedIds.size} / ${order.length} revealed`}
        />
      </Stack>

      <Box className="practice-quiz">
        {order.map((item, idx) => {
          const showSectionHeader = !shuffled && item.section && item.section !== lastSection;
          if (item.section) lastSection = item.section;
          const isExpanded = expandedIds.has(item.id);

          return (
            <React.Fragment key={item.id}>
              {showSectionHeader && (
                <Box sx={{ mt: idx === 0 ? 0 : 4, mb: 1.5 }}>
                  <Typography variant="h6">{item.section}</Typography>
                  {item.sectionNote && (
                    <Typography variant="body2" color="text.secondary">
                      {item.sectionNote}
                    </Typography>
                  )}
                </Box>
              )}
              <Accordion
                variant="outlined"
                expanded={isExpanded}
                onChange={() => toggleItem(item.id)}
                sx={{
                  mb: 1.5,
                  '&:before': { display: 'none' },
                }}
              >
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon />}
                  sx={{ alignItems: 'flex-start' }}
                >
                  <Box sx={{ width: '100%', pr: 1 }}>
                    <Typography
                      variant="overline"
                      color="text.secondary"
                      sx={{ display: 'block', lineHeight: 1.4 }}
                    >
                      Question {idx + 1}
                    </Typography>
                    <QuizMarkdown content={item.question} />
                  </Box>
                </AccordionSummary>
                <AccordionDetails sx={{ pt: 0 }}>
                  <Divider sx={{ mb: 2 }} />
                  <Typography
                    variant="overline"
                    color="primary"
                    sx={{ display: 'block', lineHeight: 1.4 }}
                  >
                    Answer
                  </Typography>
                  <QuizMarkdown content={item.answer} />
                </AccordionDetails>
              </Accordion>
            </React.Fragment>
          );
        })}
      </Box>
    </Container>
  );
}
