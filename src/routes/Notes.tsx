import React, { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  IconButton,
  Link as MuiLink,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import GitHubIcon from '@mui/icons-material/GitHub';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import QuizOutlinedIcon from '@mui/icons-material/QuizOutlined';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';
import ReactMarkdown, { uriTransformer } from "react-markdown";
import { Link as RouterLink, Navigate, useParams } from "react-router-dom";
import NotFound from "./NotFound";
import PracticeQuiz from "./PracticeQuiz";
import { PRACTICE_QUIZZES } from "./PracticeQuizData";
import remarkMath from 'remark-math';
import remarkGfm from 'remark-gfm';
import rehypeMathjax from 'rehype-mathjax';
import rehypeRaw from 'rehype-raw';
import rehypeHighlight from 'rehype-highlight';
import ocaml from 'highlight.js/lib/languages/ocaml';
import 'highlight.js/scss/github.scss';
import './Notes.scss';
import { AllanHelmet } from "../common/Helmet";

const githubRepoUrl = "https://github.com/AllanWang/McGill-Public";
const githubTreeBaseUrl = `${githubRepoUrl}/tree/dev`;
const githubBlobBaseUrl = `${githubRepoUrl}/blob/dev`;
const rawBaseUrl = "https://raw.githubusercontent.com/AllanWang/McGill-Public/dev";
const absoluteUrlRegex = /^(?:[a-z][a-z0-9+.-]*:|\/\/|\/|#)/i;

type NoteSegment = {
  readonly slug: string;
  readonly label: string;
};

type ExternalResource = {
  readonly label: string;
  readonly url: string;
  readonly isPdf?: boolean;
};

type NoteInfo = {
  readonly url: string;
  readonly label: string;
  readonly subpath: string;
  readonly main?: NoteSegment;
  readonly extras?: readonly NoteSegment[];
  readonly hasPractice?: boolean;
  readonly externalResources?: readonly ExternalResource[];
};

const courseList: readonly NoteInfo[] = [
  {
    url: 'comp202',
    label: 'Comp 202',
    subpath: 'Comp-202',
    main: { slug: 'POINTERS', label: 'Pointers' },
    hasPractice: true,
  },
  {
    url: 'comp251',
    label: 'Comp 251',
    subpath: 'Comp-251',
    main: { slug: 'notes', label: 'Notes' },
    hasPractice: true,
  },
  {
    url: 'comp273',
    label: 'Comp 273',
    subpath: 'Comp-273',
    main: { slug: 'notes', label: 'Notes' },
    hasPractice: true,
  },
  {
    url: 'comp302',
    label: 'Comp 302',
    subpath: 'Comp-302',
    main: { slug: 'notes', label: 'Notes' },
    externalResources: [
      { label: 'Crib Sheet', url: `${githubBlobBaseUrl}/Comp-302/final/final.pdf`, isPdf: true },
    ],
  },
  {
    url: 'comp303',
    label: 'Comp 303',
    subpath: 'Comp-303',
    main: { slug: 'notes', label: 'Notes' },
    extras: [{ slug: 'final', label: 'Final Review' }],
    externalResources: [
      { label: 'Design Patterns', url: 'https://github.com/AllanWang/Design-Patterns/blob/master/java.md' },
    ],
  },
  {
    url: 'comp310',
    label: 'Comp 310',
    subpath: 'Comp-310',
    main: { slug: 'notes', label: 'Notes' },
    extras: [{ slug: 'final', label: 'Final Review' }],
  },
  {
    url: 'comp330',
    label: 'Comp 330',
    subpath: 'Comp-330',
    main: { slug: 'notes', label: 'Notes' },
  },
  {
    url: 'comp360',
    label: 'Comp 360',
    subpath: 'Comp-360',
    main: { slug: 'notes', label: 'Notes' },
    externalResources: [
      { label: 'Final', url: `${githubBlobBaseUrl}/Comp-360/final.pdf`, isPdf: true },
    ],
  },
  {
    url: 'comp361',
    label: 'Comp 361',
    subpath: 'Comp-361',
    main: { slug: 'midterm', label: 'Midterm Review' },
  },
  {
    url: 'comp409',
    label: 'Comp 409',
    subpath: 'Comp-409',
    main: { slug: 'notes', label: 'Notes' },
  },
  {
    url: 'comp520',
    label: 'Comp 520',
    subpath: 'Comp-520',
    main: { slug: 'notes', label: 'Notes' },
  },
  {
    url: 'comp529',
    label: 'Comp 529',
    subpath: 'Comp-529',
    main: { slug: 'notes', label: 'Notes' },
    extras: [
      { slug: 'lecture_notes', label: 'Lecture Notes' },
      { slug: 'a1readings', label: 'A1 Readings' },
    ],
  },
  {
    url: 'comp550',
    label: 'Comp 550',
    subpath: 'Comp-550',
    main: { slug: 'notes', label: 'Notes' },
  },
  {
    url: 'comp551',
    label: 'Comp 551',
    subpath: 'Comp-551',
    externalResources: [
      { label: 'Notes', url: `${githubBlobBaseUrl}/Comp-551/notes.pdf`, isPdf: true },
    ],
  },
  {
    url: 'comp558',
    label: 'Comp 558',
    subpath: 'Comp-558',
    main: { slug: 'notes', label: 'Notes' },
  },
  {
    url: 'ecse429',
    label: 'Ecse 429',
    subpath: 'Ecse-429',
    main: { slug: 'notes', label: 'Notes' },
    externalResources: [
      { label: 'Final', url: `${githubBlobBaseUrl}/Ecse-429/final/final.pdf`, isPdf: true },
    ],
  },
  {
    url: 'math223',
    label: 'Math 223',
    subpath: 'Math-223',
    externalResources: [
      { label: 'Notes', url: `${githubBlobBaseUrl}/Math-223/notes.pdf`, isPdf: true },
    ],
  },
  {
    url: 'math240',
    label: 'Math 240',
    subpath: 'Math-240',
    externalResources: [
      { label: 'Notes', url: `${githubBlobBaseUrl}/Math-240/notes.pdf`, isPdf: true },
    ],
  },
  {
    url: 'math323',
    label: 'Math 323',
    subpath: 'Math-323',
    main: { slug: 'notes', label: 'Notes' },
    externalResources: [
      { label: 'Notes PDF', url: `${githubBlobBaseUrl}/Math-323/notes.pdf`, isPdf: true },
      { label: 'Final PDF', url: `${githubBlobBaseUrl}/Math-323/final.pdf`, isPdf: true },
    ],
  },
  {
    url: 'phgy209',
    label: 'Phgy 209',
    subpath: 'Phgy-209',
    main: { slug: 'notes', label: 'Notes' },
  },
];

const supportedNotes = new Map<string, NoteInfo>(courseList.map((info) => [info.url, info]));

function githubRawUrl(info: NoteInfo, segment: string): string {
  return `${rawBaseUrl}/${info.subpath}/${segment}.md`;
}

function githubDirUrl(info: NoteInfo): string {
  return `${githubTreeBaseUrl}/${info.subpath}`;
}

function githubFileUrl(info: NoteInfo, segment: string): string {
  return `${githubBlobBaseUrl}/${info.subpath}/${segment}.md`;
}

/**
 * Rewrites legacy PHP URLs from allanwang.ca (referenced inside McGill-Public markdown files)
 * to their modern React routes where available.
 */
function rewriteLegacyNotesUrl(uri: string): string | null {
  try {
    const parsed = new URL(uri);
    const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();
    if (host !== 'allanwang.ca') return null;

    const path = parsed.pathname.toLowerCase().replace(/\/+$/, '');
    if (path === '/notes/mcgill') return '/notes';
    if (path === '/notes/mcgill/comp202') return '/notes/comp202/practice';
    if (path === '/notes/mcgill/comp251/practice') return '/notes/comp251/practice';
    if (path === '/notes/mcgill/comp273/practice') return '/notes/comp273/practice';
    if (path.startsWith('/notes/mcgill/comp251')) return '/notes/comp251';
    if (path.startsWith('/notes/mcgill/comp273')) return '/notes/comp273';
  } catch {
    return null;
  }
  return null;
}

type NotesProps = {
  info: NoteInfo;
  segment: string;
};

/**
 * Markdown renderer for a specific notes page fetched from AllanWang/McGill-Public.
 *
 * Refs
 * https://github.com/remarkjs/remark/blob/main/doc/plugins.md#list-of-plugins
 * https://github.com/rehypejs/rehype/blob/main/doc/plugins.md#list-of-plugins
 */
function Notes(props: NotesProps) {
  const [mdText, setMdText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fullUrl = githubRawUrl(props.info, props.segment);
  const baseUrl = fullUrl.substring(0, fullUrl.lastIndexOf('/'));

  // https://github.com/remarkjs/react-markdown/issues/76#issuecomment-599269231
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetch(fullUrl, { signal: controller.signal })
      .then((response) => {
        if (response.ok) return response.text();
        throw new Error(`Failed to fetch notes (${response.status})`);
      })
      .then((text) => {
        setMdText(text);
        setLoading(false);
      })
      .catch((err) => {
        if (err?.name === 'AbortError') return;
        console.error(err);
        setError('Unable to load notes from GitHub right now.');
        setLoading(false);
      });

    return () => controller.abort();
  }, [fullUrl]);

  const relativeImageTransformer = (uri: string) => {
    const safeUri = uriTransformer(uri);
    if (!absoluteUrlRegex.test(safeUri)) {
      return `${baseUrl}/${safeUri}`;
    }
    return safeUri;
  };

  const relativeLinkTransformer = (uri: string) => {
    const rewritten = rewriteLegacyNotesUrl(uri);
    if (rewritten) return rewritten;
    const safeUri = uriTransformer(uri);
    if (!absoluteUrlRegex.test(safeUri)) {
      return `${githubBlobBaseUrl}/${props.info.subpath}/${safeUri}`;
    }
    return safeUri;
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <AllanHelmet title={`${props.info.label} — ${props.segment}`} />

      <Stack
        direction="row"
        spacing={1}
        alignItems="center"
        justifyContent="space-between"
        flexWrap="wrap"
        sx={{ mb: 3, gap: 1 }}
      >
        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
          <Button component={RouterLink} to="/notes" size="small" startIcon={<ArrowBackIcon />}>
            All Notes
          </Button>
          {props.info.hasPractice && (
            <Button
              component={RouterLink}
              to={`/notes/${props.info.url}/practice`}
              size="small"
              variant="outlined"
              startIcon={<QuizOutlinedIcon />}
            >
              Practice Quiz
            </Button>
          )}
        </Stack>
        <Button
          href={githubFileUrl(props.info, props.segment)}
          target="_blank"
          rel="noopener noreferrer"
          size="small"
          startIcon={<GitHubIcon />}
          endIcon={<OpenInNewIcon fontSize="inherit" />}
        >
          View on GitHub
        </Button>
      </Stack>

      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}{' '}
          <MuiLink
            href={githubFileUrl(props.info, props.segment)}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open on GitHub instead
          </MuiLink>
        </Alert>
      )}

      {!loading && !error && (
        <Box className="notes-markdown">
          <ReactMarkdown
            remarkPlugins={[remarkMath, remarkGfm]}
            rehypePlugins={[
              rehypeMathjax,
              rehypeRaw,
              [rehypeHighlight, { ignoreMissing: true, languages: { ocaml } }],
            ]}
            transformImageUri={relativeImageTransformer}
            transformLinkUri={relativeLinkTransformer}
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
            {mdText}
          </ReactMarkdown>
        </Box>
      )}
    </Container>
  );
}

/**
 * Index page containing links to all valid note paths, practice quizzes, and GitHub source folders.
 */
export function NotesIndex() {
  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <AllanHelmet title="Notes" />

      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        flexWrap="wrap"
        sx={{ mb: 2, gap: 1 }}
      >
        <Box>
          <Typography variant="h4">McGill Notes</Typography>
          <Typography variant="body2" color="text.secondary">
            Rendered directly from Markdown in{' '}
            <MuiLink href={githubRepoUrl} target="_blank" rel="noopener noreferrer">
              AllanWang/McGill-Public
            </MuiLink>
            , plus interactive practice quizzes.
          </Typography>
        </Box>
        <Button
          href={githubRepoUrl}
          target="_blank"
          rel="noopener noreferrer"
          variant="outlined"
          size="small"
          startIcon={<GitHubIcon />}
        >
          GitHub Repo
        </Button>
      </Stack>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small" sx={{ '& th, & td': { px: { xs: 1.25, sm: 2 } } }}>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>Course</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Notes &amp; Practice</TableCell>
              <TableCell align="right" sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                GitHub
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {courseList.map((info) => (
              <NoteInfoIndex key={info.url} info={info} />
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Container>
  );
}

/**
 * Row for {@link NotesIndex}
 */
function NoteInfoIndex(props: { info: NoteInfo }) {
  const { info } = props;
  const ghHref = info.main ? githubFileUrl(info, info.main.slug) : githubDirUrl(info);

  return (
    <TableRow hover>
      <TableCell sx={{ fontWeight: 500, whiteSpace: 'nowrap' }}>{info.label}</TableCell>
      <TableCell>
        <Stack direction="row" alignItems="center" flexWrap="wrap" sx={{ gap: 0.75, py: 0.5 }}>
          {info.main && (
            <Chip
              component={RouterLink}
              to={`/notes/${info.url}`}
              label={info.main.label}
              size="small"
              variant="outlined"
              clickable
            />
          )}
          {info.extras?.map((extra) => (
            <Chip
              key={extra.slug}
              component={RouterLink}
              to={`/notes/${info.url}/${extra.slug}`}
              label={extra.label}
              size="small"
              variant="outlined"
              clickable
            />
          ))}
          {info.hasPractice && (
            <Chip
              component={RouterLink}
              to={`/notes/${info.url}/practice`}
              label="Practice Quiz"
              icon={<QuizOutlinedIcon />}
              size="small"
              color="primary"
              variant="outlined"
              clickable
            />
          )}
          {info.externalResources?.map((res) => (
            <Chip
              key={res.url}
              component="a"
              href={res.url}
              target="_blank"
              rel="noopener noreferrer"
              label={res.label}
              icon={res.isPdf ? <PictureAsPdfOutlinedIcon /> : <OpenInNewIcon />}
              size="small"
              variant="outlined"
              clickable
            />
          ))}
        </Stack>
      </TableCell>
      <TableCell align="right">
        <Tooltip title={`Open ${info.subpath} on GitHub`}>
          <IconButton
            size="small"
            href={ghHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${info.label} on GitHub`}
          >
            <GitHubIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </TableCell>
    </TableRow>
  );
}

/**
 * Route for specific course; points towards main note entry (or practice quiz if no markdown note exists).
 */
export function NotesCourseMainRoute(props: any) {
  const { courseId } = useParams();

  const relativeInfo = courseId && supportedNotes.get(courseId.toLowerCase());
  if (!relativeInfo) {
    return <NotFound {...props} />;
  }

  if (relativeInfo.main) {
    return <Notes info={relativeInfo} segment={relativeInfo.main.slug} />;
  }

  const quiz = PRACTICE_QUIZZES.get(relativeInfo.url);
  if (quiz) {
    return <PracticeQuiz quiz={quiz} />;
  }

  return <NotFound {...props} />;
}

/**
 * Route for specific course and note page (or practice quiz); points to associated GitHub markdown or React quiz.
 */
export function NotesCourseSegmentRoute(props: any) {
  const { courseId, noteId } = useParams();

  if (!courseId || !noteId) return <NotFound {...props} />;

  const normalizedCourse = courseId.toLowerCase();
  const normalizedNote = noteId.toLowerCase();

  if (normalizedNote === 'practice') {
    const quiz = PRACTICE_QUIZZES.get(normalizedCourse);
    const relativeInfo = supportedNotes.get(normalizedCourse);
    if (quiz) {
      return (
        <PracticeQuiz
          quiz={quiz}
          notesPath={relativeInfo?.main ? `/notes/${relativeInfo.url}` : undefined}
        />
      );
    }
  }

  const relativeInfo = supportedNotes.get(normalizedCourse);
  if (!relativeInfo) {
    return <NotFound {...props} />;
  }

  if (relativeInfo.main && noteId === relativeInfo.main.slug) {
    return <Notes info={relativeInfo} segment={relativeInfo.main.slug} />;
  }

  const matchingExtra = relativeInfo.extras?.find((e) => e.slug === noteId);
  if (matchingExtra) {
    return <Notes info={relativeInfo} segment={matchingExtra.slug} />;
  }

  return <NotFound {...props} />;
}

/**
 * Redirects legacy PHP McGill URLs (e.g. /notes/mcgill/comp202/, /notes/mcgill/comp251/practice/)
 * linked from McGill-Public README and old bookmarks to their React equivalents.
 */
export function LegacyMcGillNotesRedirect() {
  const params = useParams();
  const rest = (params['*'] ?? '').toLowerCase().replace(/^\/+|\/+$/g, '');

  if (!rest) return <Navigate to="/notes" replace />;
  if (rest === 'comp202' || rest === 'comp202/practice') {
    return <Navigate to="/notes/comp202/practice" replace />;
  }
  if (rest === 'comp251/practice') {
    return <Navigate to="/notes/comp251/practice" replace />;
  }
  if (rest === 'comp273/practice') {
    return <Navigate to="/notes/comp273/practice" replace />;
  }

  const [course] = rest.split('/');
  if (course && supportedNotes.has(course)) {
    return <Navigate to={`/notes/${course}`} replace />;
  }

  return <Navigate to="/notes" replace />;
}