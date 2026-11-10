/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Check,
  Copy,
  Download,
  Plus,
  Trash2,
  RefreshCw,
  Search,
  ExternalLink,
  Upload,
  SlidersHorizontal,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  FileText,
  Smartphone,
  Monitor,
  ChevronDown,
  ChevronUp,
  BookmarkPlus,
  Keyboard,
  Sun,
  Moon,
  Command,
  Maximize2,
  Minimize2,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Code2,
  Link2,
  Briefcase,
  UserCheck,
  Send,
  MailPlus,
  LogOut,
  AtSign,
  MessageSquareText,
  Clock,
  Inbox,
  Lock,
  Eye,
  EyeOff,
  Wand2
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  ProspectRow,
  EmailTemplate,
  EmailDraft,
  DraftStatus,
  OutreachCategory,
  StudentProfile,
  STUDENT_ROLE_TRACKS,
  DEFAULT_STUDENT_PROFILE,
  OUTREACH_CATEGORY_LABELS,
  OFF_CAMPUS_PRESET_PACKS,
  INITIAL_PROSPECTS,
  INITIAL_TEMPLATES,
  interpolateTemplate,
  parseCsvOrTsv,
  extractGoogleSheetCsvUrl,
  analyzeDeliverability,
  convertDraftToTemplateStrings,
  segmentTextWithVariables,
  generateCorporateEmailPatterns,
  generateLinkedInConnectionNote,
  generateMbaCaseTeardownOutline,
  generateCoffeeChatPrepKit,
  generateExecutiveSubjectVariants,
  generateMbaInterviewAndLiveProjectKit,
  analyzeResumeHealthAgainstRole,
  ResumeHealthTip,
  extractProfileDetailsFromResumeText,
  generateUpcomingCoffeeChatSlots,
  buildGoogleCalendarReminderUrl,
  ConversionPipelineStage,
  CONVERSION_PIPELINE_STAGES,
  generateMultiTouchSequence,
  generateLinkedInWarmBridgeLinks,
  generateStarXyzProjectRewrites,
  getOptimalSendWindowForDraft,
  generateOfferAndNegotiationKit,
  buildPrintableCaseMemoHtml,
  COMPENSATION_BENCHMARKS,
  evaluateOfferCompensation,
  MOCK_DRILL_BANK,
  MockDrillQuestion,
  MockDrillScorecard,
  evaluateMockResponse,
  PreInterviewCheatSheet,
  generatePreInterviewCheatSheet,
  ResumeVaultSlot,
  INITIAL_RESUME_VAULT,
  DailyPlacementSprintState,
  INITIAL_PLACEMENT_SPRINT
} from './data/seedData';
import {
  initAuth,
  googleSignIn,
  logout,
  saveDraftToGmailApi,
  scanGmailForRepliesApi
} from './services/gmailAuth';

type WorkspaceTab = 'sheet' | 'template' | 'drafts' | 'export';
type ComposerViewMode = 'edit' | 'highlight' | 'diff';
type DraftQueueFilter = 'all' | DraftStatus | 'followup_scheduled';

interface ConfirmActionState {
  type:
    | 'send_gmail'
    | 'save_gmail_draft'
    | 'batch_save_gmail_drafts'
    | 'approve_all'
    | 'delete_row'
    | 'regenerate_all';
  title: string;
  description: string;
  draft?: EmailDraft;
  batchDrafts?: EmailDraft[];
  rowId?: string;
}

function getSevenDayFollowUpDateLabel(): string {
  const target = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  return target.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  });
}

function getCompanyMonogram(company: string): string {
  const words = company
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return company.slice(0, 2).toUpperCase() || 'CO';
}

function getCompanyColorClasses(_company: string, isSelected: boolean): string {
  return isSelected
    ? 'bg-[#0071E3] dark:bg-[#0A84FF] text-white border-transparent shadow-xs'
    : 'bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-[#F5F5F7] border-black/[0.06] dark:border-white/[0.08]';
}

function getRecommendedTemplateIdForRow(
  row: ProspectRow,
  templates: EmailTemplate[],
  fallbackId: string
): string {
  const map: Record<OutreachCategory, string> = {
    hm_cold_pitch: 'tpl-hm-proof',
    referral_request: 'tpl-referral-ask',
    recruiter_direct: 'tpl-recruiter-direct',
    founder_pitch: 'tpl-founder-pitch',
    alumni_connect: 'tpl-mba-coffee-chat'
  };
  const desired = map[row.outreachType];
  if (desired && templates.some((t) => t.id === desired)) {
    return desired;
  }
  return fallbackId;
}

function GoogleSignInButton({
  onClick,
  isLoading,
  label = 'Sign in with Google'
}: {
  onClick: () => void;
  isLoading?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isLoading}
      className="gsi-material-button disabled:opacity-60"
      title="Connect your Gmail account to save drafts directly to Gmail"
    >
      <div className="gsi-material-button-state"></div>
      <div className="gsi-material-button-content-wrapper">
        <div className="gsi-material-button-icon">
          <svg
            version="1.1"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 48 48"
            xmlnsXlink="http://www.w3.org/1999/xlink"
            style={{ display: 'block' }}
          >
            <path
              fill="#EA4335"
              d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
            ></path>
            <path
              fill="#4285F4"
              d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
            ></path>
            <path
              fill="#FBBC05"
              d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
            ></path>
            <path
              fill="#34A853"
              d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
            ></path>
            <path fill="none" d="M0 0h48v48H0z"></path>
          </svg>
        </div>
        <span className="gsi-material-button-contents">
          {isLoading ? 'Connecting Gmail...' : label}
        </span>
        <span style={{ display: 'none' }}>{label}</span>
      </div>
    </button>
  );
}

export default function App() {
  // Theme state synced with <html class="dark">
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('offcampus_theme');
      if (saved === 'light') return false;
      if (saved === 'dark') return true;
    } catch {
      // ignore storage errors
    }
    return false;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('offcampus_theme', isDarkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDarkMode]);

  // Password Gate State ("AlphaDelta123")
  const APP_ACCESS_PASSWORD = 'AlphaDelta123';
  const AUTH_SESSION_KEY = 'offcampus_studio_unlocked_v1';
  const [isPasscodeUnlocked, setIsPasscodeUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(AUTH_SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [showPasswordText, setShowPasswordText] = useState<boolean>(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const handleUnlockApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === APP_ACCESS_PASSWORD) {
      setIsPasscodeUnlocked(true);
      setPasswordError(null);
      setPasswordInput('');
      try {
        sessionStorage.setItem(AUTH_SESSION_KEY, 'true');
      } catch {
        // ignore storage errors
      }
    } else {
      setPasswordError('Incorrect studio password. Please try again.');
    }
  };

  const handleLockApp = useCallback(() => {
    setIsPasscodeUnlocked(false);
    setPasswordInput('');
    setPasswordError(null);
    try {
      sessionStorage.removeItem(AUTH_SESSION_KEY);
    } catch {
      // ignore storage errors
    }
  }, []);

  // Google Workspace / Gmail OAuth states
  const [needsAuth, setNeedsAuth] = useState<boolean>(true);
  const [gmailUser, setGmailUser] = useState<User | null>(null);
  const [gmailToken, setGmailToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const [isSavingToGmail, setIsSavingToGmail] = useState<boolean>(false);
  const [isScanningReplies, setIsScanningReplies] = useState<boolean>(false);
  const [lastReplyScanAt, setLastReplyScanAt] = useState<string | null>(null);
  const [followUpModeEnabled, setFollowUpModeEnabled] = useState<boolean>(false);
  const [gmailAuthError, setGmailAuthError] = useState<string | null>(null);

  const STORAGE_KEY = 'offcampus_mba_studio_state_v2';

  const loadPersistedWorkspace = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  };

  const persisted = useMemo(() => loadPersistedWorkspace(), []);

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('drafts');
  const [studentProfile, setStudentProfile] = useState<StudentProfile>(
    () => persisted?.studentProfile || DEFAULT_STUDENT_PROFILE
  );
  const [activeTrackId, setActiveTrackId] = useState<string>(
    () => persisted?.activeTrackId || STUDENT_ROLE_TRACKS[0].id
  );
  const [showProfileDrawer, setShowProfileDrawer] = useState<boolean>(false);
  const [showPlaybookModal, setShowPlaybookModal] = useState<boolean>(false);
  const [showEmailPatternHelper, setShowEmailPatternHelper] = useState<boolean>(false);
  const [showLinkedInCompanion, setShowLinkedInCompanion] = useState<boolean>(false);
  const [showMbaStudioDrawer, setShowMbaStudioDrawer] = useState<boolean>(false);
  const [mbaStudioTab, setMbaStudioTab] = useState<
    'case_teardown' | 'coffee_chat' | 'case_interview' | 'live_project_ppo' | 'offer_negotiation'
  >('case_teardown');
  const [showResumeHealthDrawer, setShowResumeHealthDrawer] = useState<boolean>(true);
  const [showJdMatcherInput, setShowJdMatcherInput] = useState<boolean>(false);
  const [showStarBulletRewriter, setShowStarBulletRewriter] = useState<boolean>(false);
  const [trackerViewMode, setTrackerViewMode] = useState<'pipeline' | 'table'>('pipeline');
  const [showSubjectVariants, setShowSubjectVariants] = useState<boolean>(false);
  const [celebrationBadge, setCelebrationBadge] = useState<string | null>(null);

  // New Features: Compensation Calc, Mock Drill, Pre-Interview Cheat Sheet, Resume Vault, Sprint Gamifier
  const [showCompensationCalcModal, setShowCompensationCalcModal] = useState<boolean>(false);
  const [showMockDrillModal, setShowMockDrillModal] = useState<boolean>(false);
  const [showCheatSheetModal, setShowCheatSheetModal] = useState<boolean>(false);
  const [showSprintModal, setShowSprintModal] = useState<boolean>(false);

  // Compensation Evaluator Form State
  const [salaryRoleKey, setSalaryRoleKey] = useState<string>('mba_pm');
  const [salaryOfferedInput, setSalaryOfferedInput] = useState<number>(140);
  const [salaryIsIntern, setSalaryIsIntern] = useState<boolean>(true);

  // Mock Drill Form & Evaluator State
  const [mockActiveQuestionId, setMockActiveQuestionId] = useState<string>(MOCK_DRILL_BANK[0].id);
  const [mockUserAnswer, setMockUserAnswer] = useState<string>('');
  const [mockScorecard, setMockScorecard] = useState<MockDrillScorecard | null>(null);

  // Multi-Version Resume Vault Slots
  const [resumeVaultSlots, setResumeVaultSlots] = useState<ResumeVaultSlot[]>(() => {
    try {
      const saved = localStorage.getItem('offcampus_mba_resume_vault_v2');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return INITIAL_RESUME_VAULT;
  });

  // Daily Placement Sprint & Habit Gamifier State
  const [placementSprint, setPlacementSprint] = useState<DailyPlacementSprintState>(() => {
    try {
      const saved = localStorage.getItem('offcampus_sprint_state_v1');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return INITIAL_PLACEMENT_SPRINT;
  });

  // Sync Resume Vault & Sprint state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('offcampus_mba_resume_vault_v2', JSON.stringify(resumeVaultSlots));
    } catch {
      // ignore
    }
  }, [resumeVaultSlots]);

  useEffect(() => {
    try {
      localStorage.setItem('offcampus_sprint_state_v1', JSON.stringify(placementSprint));
    } catch {
      // ignore
    }
  }, [placementSprint]);

  const [prospects, setProspects] = useState<ProspectRow[]>(
    () => (Array.isArray(persisted?.prospects) && persisted.prospects.length > 0 ? persisted.prospects : INITIAL_PROSPECTS)
  );
  const [activePackId, setActivePackId] = useState<string>(
    () => persisted?.activePackId || OFF_CAMPUS_PRESET_PACKS[0].id
  );
  const [templates, setTemplates] = useState<EmailTemplate[]>(
    () => (Array.isArray(persisted?.templates) && persisted.templates.length > 0 ? persisted.templates : INITIAL_TEMPLATES)
  );
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(INITIAL_TEMPLATES[0].id);

  // Sheet import states
  const [sheetUrlInput, setSheetUrlInput] = useState<string>(
    'https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit#gid=0'
  );
  const [connectedSheetName, setConnectedSheetName] = useState<string>(
    '2026_MBA_Placement_&_Summer_Intern_Tracker (Google Sheet)'
  );
  const [lastSyncedAt, setLastSyncedAt] = useState<string>('00:40');
  const [isSyncingSheet, setIsSyncingSheet] = useState<boolean>(false);
  const [sheetImportMessage, setSheetImportMessage] = useState<{
    type: 'info' | 'error';
    text: string;
  } | null>(null);
  const [showPasteModal, setShowPasteModal] = useState<boolean>(false);
  const [rawPasteText, setRawPasteText] = useState<string>('');

  // Template preview prospect selector
  const [previewProspectId, setPreviewProspectId] = useState<string>(INITIAL_PROSPECTS[0].id);

  // Build initial drafts from seed prospects matching each row's outreach type template
  const buildDefaultSeedDrafts = useCallback(
    (rows: ProspectRow[], tpls: EmailTemplate[], profile: StudentProfile): EmailDraft[] =>
      rows.map((row, idx) => {
        const tplId = getRecommendedTemplateIdForRow(row, tpls, tpls[0].id);
        const tpl = tpls.find((t) => t.id === tplId) || tpls[0];
        return {
          id: `draft-${row.id}`,
          prospectId: row.id,
          toEmail: row.email,
          recipientName: `${row.firstName} ${row.lastName}`.trim(),
          company: row.company,
          contactTitle: row.contactTitle,
          role: row.role,
          jobId: row.jobId,
          outreachType: row.outreachType,
          subject: interpolateTemplate(tpl.subjectTemplate, row, profile),
          body: interpolateTemplate(tpl.bodyTemplate, row, profile),
          status: idx === 0 ? 'approved' : 'needs_review',
          templateId: tpl.id,
          updatedAt: '00:40',
          hasManualEdits: false
        };
      }),
    []
  );

  const [drafts, setDrafts] = useState<EmailDraft[]>(() => {
    if (Array.isArray(persisted?.drafts) && persisted.drafts.length > 0) {
      return persisted.drafts;
    }
    return INITIAL_PROSPECTS.map((row, idx) => {
      const tplId = getRecommendedTemplateIdForRow(
        row,
        INITIAL_TEMPLATES,
        INITIAL_TEMPLATES[0].id
      );
      const tpl =
        INITIAL_TEMPLATES.find((t) => t.id === tplId) || INITIAL_TEMPLATES[0];
      return {
        id: `draft-${row.id}`,
        prospectId: row.id,
        toEmail: row.email,
        recipientName: `${row.firstName} ${row.lastName}`.trim(),
        company: row.company,
        contactTitle: row.contactTitle,
        role: row.role,
        jobId: row.jobId,
        outreachType: row.outreachType,
        subject: interpolateTemplate(tpl.subjectTemplate, row, DEFAULT_STUDENT_PROFILE),
        body: interpolateTemplate(tpl.bodyTemplate, row, DEFAULT_STUDENT_PROFILE),
        status: idx === 0 ? 'approved' : 'needs_review',
        templateId: tpl.id,
        updatedAt: '00:40',
        hasManualEdits: false
      };
    });
  });

  const [selectedDraftId, setSelectedDraftId] = useState<string>(
    () => (Array.isArray(persisted?.drafts) && persisted.drafts[0]?.id) || `draft-${INITIAL_PROSPECTS[0].id}`
  );
  const [selectedQueueIds, setSelectedQueueIds] = useState<string[]>([]);
  const [undoSnapshot, setUndoSnapshot] = useState<{
    label: string;
    drafts: EmailDraft[];
    prospects: ProspectRow[];
    studentProfile: StudentProfile;
  } | null>(null);
  const [draftFilter, setDraftFilter] = useState<DraftQueueFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | OutreachCategory>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [confirmModal, setConfirmModal] = useState<ConfirmActionState | null>(null);
  const [toastBanner, setToastBanner] = useState<string | null>(null);

  // UX & Studio States
  const [autoAdvanceOnApprove, setAutoAdvanceOnApprove] = useState<boolean>(true);
  const [composerViewMode, setComposerViewMode] = useState<ComposerViewMode>('edit');
  const [mobilePreviewWidth, setMobilePreviewWidth] = useState<boolean>(false);
  const [showSourceRowDrawer, setShowSourceRowDrawer] = useState<boolean>(false);
  const [showSaveTemplateModal, setShowSaveTemplateModal] = useState<boolean>(false);
  const [newTemplateName, setNewTemplateName] = useState<string>('');
  const [zenFocusMode, setZenFocusMode] = useState<boolean>(false);
  const [showCommandPalette, setShowCommandPalette] = useState<boolean>(false);
  const [commandQuery, setCommandQuery] = useState<string>('');
  const [senderIdentity, setSenderIdentity] = useState<string>(
    `${(persisted?.studentProfile || DEFAULT_STUDENT_PROFILE).fullName} <${(persisted?.studentProfile || DEFAULT_STUDENT_PROFILE).email}>`
  );

  // Auto-save workspace state to localStorage
  useEffect(() => {
    try {
      const payload = {
        studentProfile,
        activeTrackId,
        activePackId,
        prospects,
        templates,
        drafts
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore quota or private mode errors
    }
  }, [studentProfile, activeTrackId, activePackId, prospects, templates, drafts]);

  const showToast = useCallback((msg: string) => {
    setToastBanner(msg);
    setTimeout(() => {
      setToastBanner((prev) => (prev === msg ? null : prev));
    }, 4200);
  }, []);

  const captureUndoSnapshot = useCallback(
    (label: string) => {
      setUndoSnapshot({
        label,
        drafts: [...drafts],
        prospects: [...prospects],
        studentProfile: { ...studentProfile }
      });
    },
    [drafts, prospects, studentProfile]
  );

  const handleTriggerUndo = useCallback(() => {
    if (!undoSnapshot) return;
    setDrafts(undoSnapshot.drafts);
    setProspects(undoSnapshot.prospects);
    setStudentProfile(undoSnapshot.studentProfile);
    const restoredLabel = undoSnapshot.label;
    setUndoSnapshot(null);
    showToast(`Undid: ${restoredLabel}`);
  }, [undoSnapshot, showToast]);

  const triggerCelebration = useCallback((label: string) => {
    setCelebrationBadge(label);
    setTimeout(() => {
      setCelebrationBadge((prev) => (prev === label ? null : prev));
    }, 2600);
  }, []);

  // Initialize Firebase Auth state listener
  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setGmailUser(user);
        setGmailToken(token);
        setNeedsAuth(false);
        if (user.email) {
          setSenderIdentity(`${user.displayName || studentProfile.fullName} <${user.email}>`);
        }
      },
      () => {
        setGmailUser(null);
        setGmailToken(null);
        setNeedsAuth(true);
      }
    );
    return () => unsubscribe();
  }, [studentProfile.fullName]);

  const handleGoogleLogin = async (): Promise<boolean> => {
    setIsLoggingIn(true);
    setGmailAuthError(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setGmailUser(result.user);
        setGmailToken(result.accessToken);
        setNeedsAuth(false);
        if (result.user.email) {
          setSenderIdentity(
            `${result.user.displayName || studentProfile.fullName} <${result.user.email}>`
          );
        }
        showToast(`Connected Gmail (${result.user.email || 'Ready to save & scan replies'})`);
        return true;
      }
      return false;
    } catch (err: any) {
      setGmailAuthError(
        err?.message || 'Google Sign-In was cancelled or failed. Please try again.'
      );
      return false;
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleGoogleLogout = async () => {
    await logout();
    setGmailUser(null);
    setGmailToken(null);
    setNeedsAuth(true);
    showToast('Disconnected Gmail account');
  };

  const activeTemplate = useMemo(
    () => templates.find((t) => t.id === selectedTemplateId) || templates[0],
    [templates, selectedTemplateId]
  );

  const selectedDraft = useMemo(
    () => drafts.find((d) => d.id === selectedDraftId) || drafts[0] || null,
    [drafts, selectedDraftId]
  );

  const selectedDraftProspect = useMemo(
    () =>
      selectedDraft
        ? prospects.find((p) => p.id === selectedDraft.prospectId)
        : undefined,
    [prospects, selectedDraft]
  );

  const previewProspect = useMemo(
    () => prospects.find((p) => p.id === previewProspectId) || prospects[0] || null,
    [prospects, previewProspectId]
  );

  const emailPatternsForSelected = useMemo(() => {
    if (!selectedDraftProspect) return [];
    return generateCorporateEmailPatterns(
      selectedDraftProspect.firstName,
      selectedDraftProspect.lastName,
      selectedDraftProspect.company,
      selectedDraft.toEmail
    );
  }, [selectedDraftProspect, selectedDraft]);

  const linkedInNoteForSelected = useMemo(() => {
    if (!selectedDraftProspect) return '';
    return generateLinkedInConnectionNote(selectedDraftProspect, studentProfile);
  }, [selectedDraftProspect, studentProfile]);

  const mbaCaseTeardownForSelected = useMemo(() => {
    if (!selectedDraftProspect) return null;
    return generateMbaCaseTeardownOutline(selectedDraftProspect, studentProfile);
  }, [selectedDraftProspect, studentProfile]);

  const coffeeChatKitForSelected = useMemo(() => {
    if (!selectedDraftProspect) return null;
    return generateCoffeeChatPrepKit(selectedDraftProspect, studentProfile);
  }, [selectedDraftProspect, studentProfile]);

  const subjectVariantsForSelected = useMemo(() => {
    if (!selectedDraftProspect) return [];
    return generateExecutiveSubjectVariants(selectedDraftProspect, studentProfile);
  }, [selectedDraftProspect, studentProfile]);

  const mbaInterviewKitForSelected = useMemo(() => {
    if (!selectedDraftProspect) return null;
    return generateMbaInterviewAndLiveProjectKit(selectedDraftProspect, studentProfile);
  }, [selectedDraftProspect, studentProfile]);

  const multiTouchSequenceForSelected = useMemo(() => {
    if (!selectedDraftProspect) return [];
    return generateMultiTouchSequence(selectedDraftProspect, studentProfile);
  }, [selectedDraftProspect, studentProfile]);

  const warmBridgeLinksForSelected = useMemo(() => {
    if (!selectedDraftProspect) return [];
    return generateLinkedInWarmBridgeLinks(selectedDraftProspect, studentProfile);
  }, [selectedDraftProspect, studentProfile]);

  const starXyzRewritesForSelected = useMemo(() => {
    if (!selectedDraftProspect) return [];
    return generateStarXyzProjectRewrites(selectedDraftProspect, studentProfile);
  }, [selectedDraftProspect, studentProfile]);

  const optimalSendWindowForSelected = useMemo(() => {
    if (!selectedDraft) return null;
    return getOptimalSendWindowForDraft(selectedDraft);
  }, [selectedDraft]);

  const offerKitForSelected = useMemo(() => {
    if (!selectedDraftProspect) return null;
    return generateOfferAndNegotiationKit(selectedDraftProspect, studentProfile);
  }, [selectedDraftProspect, studentProfile]);

  const cheatSheetForSelected = useMemo(() => {
    if (!selectedDraftProspect) return null;
    return generatePreInterviewCheatSheet(selectedDraftProspect, studentProfile);
  }, [selectedDraftProspect, studentProfile]);

  const compensationEvaluationResult = useMemo(() => {
    const compName = selectedDraftProspect?.company || 'Target Company';
    const rTitle = selectedDraftProspect?.role || 'Target Role';
    return evaluateOfferCompensation({
      roleCategoryKey: salaryRoleKey,
      isInternship: salaryIsIntern,
      offeredAmount: Number(salaryOfferedInput) || 0,
      companyName: compName,
      studentName: studentProfile.fullName,
      roleTitle: rTitle
    });
  }, [
    salaryRoleKey,
    salaryIsIntern,
    salaryOfferedInput,
    selectedDraftProspect,
    studentProfile.fullName
  ]);

  const activeMockDrillQuestion = useMemo(
    () =>
      MOCK_DRILL_BANK.find((q) => q.id === mockActiveQuestionId) || MOCK_DRILL_BANK[0],
    [mockActiveQuestionId]
  );

  const getEffectivePipelineStage = useCallback((d: EmailDraft): ConversionPipelineStage => {
    if (d.pipelineStage) return d.pipelineStage;
    if (d.status === 'replied') return 'coffee_chat';
    return 'outreach_sent';
  }, []);

  const handleExportTrackerCsv = useCallback(() => {
    const headers = [
      'Company',
      'RecipientName',
      'Email',
      'ContactTitle',
      'TargetRole',
      'JobId',
      'OutreachType',
      'Status',
      'SavedInGmailAt',
      'FollowUpDueAt',
      'RepliedAt',
      'Subject'
    ];
    const escapeCell = (val: string) => `"${(val || '').replace(/"/g, '""')}"`;
    const rows = drafts.map((d) =>
      [
        d.company,
        d.recipientName,
        d.toEmail,
        d.contactTitle,
        d.role,
        d.jobId,
        OUTREACH_CATEGORY_LABELS[d.outreachType],
        d.status,
        d.lastSavedToGmailAt || '',
        d.followUpDueAt || '',
        d.repliedAt || '',
        d.subject
      ]
        .map(escapeCell)
        .join(',')
    );
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `OffCampus_Placement_CRM_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    triggerCelebration('+40 XP · Exported Placement CRM CSV');
    showToast(`Exported ${drafts.length} off-campus placement rows to CSV`);
  }, [drafts, showToast, triggerCelebration]);

  const filteredDrafts = useMemo(() => {
    const base = drafts.filter((d) => {
      if (draftFilter === 'followup_scheduled') {
        if (!d.followUpDueAt) return false;
      } else if (draftFilter !== 'all' && d.status !== draftFilter) {
        return false;
      }
      if (categoryFilter !== 'all' && d.outreachType !== categoryFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        d.recipientName.toLowerCase().includes(q) ||
        d.toEmail.toLowerCase().includes(q) ||
        d.company.toLowerCase().includes(q) ||
        d.role.toLowerCase().includes(q) ||
        d.jobId.toLowerCase().includes(q) ||
        d.subject.toLowerCase().includes(q)
      );
    });

    if (!followUpModeEnabled) return base;

    // In Follow-Up Mode, prioritize Replied conversations first, then 7d Follow-Up Scheduled, then Sent/Approved
    const priorityRank = (d: EmailDraft): number => {
      if (d.status === 'replied') return 0;
      if (d.followUpDueAt) return 1;
      if (d.status === 'sent' || d.gmailDraftId) return 2;
      if (d.status === 'approved') return 3;
      return 4;
    };

    return [...base].sort((a, b) => priorityRank(a) - priorityRank(b));
  }, [drafts, draftFilter, categoryFilter, searchQuery, followUpModeEnabled]);

  const activeDraftQueueIndex = useMemo(() => {
    if (!selectedDraft) return 0;
    const idx = filteredDrafts.findIndex((d) => d.id === selectedDraft.id);
    return idx === -1 ? 0 : idx;
  }, [filteredDrafts, selectedDraft]);

  const counts = useMemo(() => {
    const needsReview = drafts.filter((d) => d.status === 'needs_review').length;
    const approved = drafts.filter((d) => d.status === 'approved').length;
    const sent = drafts.filter((d) => d.status === 'sent').length;
    const replied = drafts.filter((d) => d.status === 'replied').length;
    const savedInGmail = drafts.filter((d) => Boolean(d.gmailDraftId)).length;
    const followUpScheduled = drafts.filter((d) => Boolean(d.followUpDueAt)).length;
    const reviewedTotal = approved + sent + replied;
    const progressPct =
      drafts.length > 0 ? Math.round((reviewedTotal / drafts.length) * 100) : 0;
    const xpPoints =
      approved * 25 + savedInGmail * 50 + followUpScheduled * 30 + replied * 120;
    return {
      total: drafts.length,
      needsReview,
      approved,
      sent,
      replied,
      savedInGmail,
      followUpScheduled,
      reviewedTotal,
      progressPct,
      xpPoints
    };
  }, [drafts]);

  const deliverability = useMemo(() => {
    if (!selectedDraft) return null;
    return analyzeDeliverability(selectedDraft, selectedDraftProspect, studentProfile);
  }, [selectedDraft, selectedDraftProspect, studentProfile]);

  const resumeHealth = useMemo(() => {
    if (!selectedDraft) return null;
    return analyzeResumeHealthAgainstRole(studentProfile, selectedDraft, selectedDraftProspect);
  }, [studentProfile, selectedDraft, selectedDraftProspect]);

  const baselineTemplateOutput = useMemo(() => {
    if (!selectedDraft || !selectedDraftProspect) return null;
    const tpl =
      templates.find((t) => t.id === selectedDraft.templateId) || activeTemplate;
    return {
      subject: interpolateTemplate(tpl.subjectTemplate, selectedDraftProspect, studentProfile),
      body: interpolateTemplate(tpl.bodyTemplate, selectedDraftProspect, studentProfile)
    };
  }, [selectedDraft, selectedDraftProspect, templates, activeTemplate, studentProfile]);

  const triggerCopy = (key: string, text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    showToast(`Copied ${label} to clipboard`);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const getCurrentTimestamp = () => {
    const now = new Date();
    return now.toTimeString().slice(0, 5);
  };

  const handleUpdateDraftField = useCallback(
    (
      draftId: string,
      field: 'toEmail' | 'subject' | 'body' | 'status' | 'customJobDescription' | 'interviewNotes',
      value: string
    ) => {
      const timestamp = getCurrentTimestamp();
      setDrafts((prev) =>
        prev.map((d) => {
          if (d.id !== draftId) return d;
          const isContentEdit =
            field === 'subject' || field === 'body' || field === 'toEmail';
          return {
            ...d,
            [field]: value,
            updatedAt: timestamp,
            hasManualEdits: isContentEdit ? true : d.hasManualEdits
          };
        })
      );
    },
    []
  );

  // Switch between Touch 1 (Day 0), Touch 2 (Day 4), Touch 3 (Day 8), and Touch 4 (Post-Call Thank You)
  const handleSelectTouchStage = (stage: 1 | 2 | 3 | 4) => {
    if (!selectedDraft || multiTouchSequenceForSelected.length === 0) return;
    const step = multiTouchSequenceForSelected.find((s) => s.stage === stage);
    if (!step) return;
    captureUndoSnapshot(`Switch ${selectedDraft.company} to ${step.shortLabel}`);
    const timestamp = getCurrentTimestamp();
    setDrafts((prev) =>
      prev.map((d) =>
        d.id === selectedDraft.id
          ? {
              ...d,
              activeTouchStage: stage,
              subject: step.subject,
              body: step.body,
              hasManualEdits: true,
              updatedAt: timestamp
            }
          : d
      )
    );
    triggerCelebration(`+25 XP · Loaded ${step.shortLabel} for ${selectedDraft.company}`);
    showToast(`Loaded "${step.title}" for ${selectedDraft.company}`);
  };

  // Download printable 1-Page Executive Case Tear-Down Memo (.HTML / Print-ready PDF)
  const handleDownloadExecutiveMemo = () => {
    if (!selectedDraftProspect || !mbaCaseTeardownForSelected) return;
    const htmlContent = buildPrintableCaseMemoHtml(
      selectedDraftProspect,
      studentProfile,
      mbaCaseTeardownForSelected
    );
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const safeCompany = selectedDraftProspect.company.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    link.download = `Case_Teardown_Memo_${safeCompany || 'company'}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    triggerCelebration(`+50 XP · Exported 1-Page Executive Case Memo for ${selectedDraftProspect.company}!`);
    showToast(
      `Downloaded 1-Page Case Tear-Down Memo for ${selectedDraftProspect.company} (open & press ⌘P to save as PDF)`
    );
  };

  // Apply STAR / Google XYZ Quantified Project Rewrite to sheet row & current draft
  const handleApplyQuantifiedBullet = (rewrittenPainPoint: string, formulaLabel: string) => {
    if (!selectedDraft || !selectedDraftProspect) return;
    captureUndoSnapshot(`Quantify project bullet (${formulaLabel})`);
    const oldPainPoint = selectedDraftProspect.painPoint;
    handleUpdateProspectCell(selectedDraftProspect.id, 'painPoint', rewrittenPainPoint, false);
    const nextBody =
      oldPainPoint && selectedDraft.body.includes(oldPainPoint)
        ? selectedDraft.body.replace(oldPainPoint, rewrittenPainPoint)
        : `${selectedDraft.body.trim()}\n\nQuantified Execution Highlight: I ${rewrittenPainPoint}.`;
    handleUpdateDraftField(selectedDraft.id, 'body', nextBody);
    setShowStarBulletRewriter(false);
    triggerCelebration(`+35 XP · Applied ${formulaLabel}!`);
    showToast(`Updated {{MatchedProject}} & pitch with ${formulaLabel}`);
  };

  // Move a company across the 5-Stage Interview & Offer Conversion Pipeline
  const handleUpdatePipelineStage = (draftId: string, nextStage: ConversionPipelineStage) => {
    const timestamp = getCurrentTimestamp();
    setDrafts((prev) =>
      prev.map((d) => {
        if (d.id !== draftId) return d;
        const nextStatus: DraftStatus =
          nextStage === 'outreach_sent'
            ? d.status === 'replied'
              ? 'approved'
              : d.status
            : 'replied';
        return {
          ...d,
          pipelineStage: nextStage,
          status: nextStatus,
          repliedAt: nextStatus === 'replied' ? d.repliedAt || 'Active Stage' : d.repliedAt,
          updatedAt: timestamp
        };
      })
    );
    const stageInfo = CONVERSION_PIPELINE_STAGES.find((s) => s.id === nextStage);
    if (nextStage === 'offer_ppo') {
      triggerCelebration('🎉 +250 XP · OFFER / PPO STAGE REACHED!');
    } else {
      triggerCelebration(`+40 XP · Moved to ${stageInfo?.shortTitle || nextStage}`);
    }
    showToast(`Moved application to "${stageInfo?.label || nextStage}"`);
  };

  // Upload 1-page PDF or TXT resume into StudentProfile for true multipart/mixed Gmail attachment + skill extraction
  const handleResumeFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeKb = Math.max(1, Math.round(file.size / 1024));

    // Read base64 for Gmail API attachment
    const base64Reader = new FileReader();
    base64Reader.onload = (ev) => {
      const dataUrl = String(ev.target?.result || '');
      const base64Part = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
      setStudentProfile((prev) => ({
        ...prev,
        resumePdfName: file.name,
        resumePdfBase64: base64Part,
        resumePdfSizeKb: sizeKb
      }));
    };
    base64Reader.readAsDataURL(file);

    // Also attempt text scan to auto-extract skills / CGPA
    const textReader = new FileReader();
    textReader.onload = (ev) => {
      const rawText = String(ev.target?.result || '');
      const { extractedSkills, extractedHighlight } = extractProfileDetailsFromResumeText(rawText);
      if (extractedSkills.length > 0 || extractedHighlight) {
        setStudentProfile((prev) => {
          const currentSkills = prev.topSkills
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
          const mergedSkills = Array.from(new Set([...currentSkills, ...extractedSkills])).join(', ');
          return {
            ...prev,
            topSkills: mergedSkills || prev.topSkills,
            academicHighlight: extractedHighlight || prev.academicHighlight
          };
        });
        triggerCelebration(`+45 XP · Attached ${file.name} & Extracted ${extractedSkills.length} Skills!`);
        showToast(
          `Attached "${file.name}" (${sizeKb} KB) for Gmail Drafts${
            extractedSkills.length > 0 ? ` & extracted: ${extractedSkills.slice(0, 4).join(', ')}` : ''
          }`
        );
      } else {
        triggerCelebration(`+35 XP · Resume PDF Attached (${file.name})`);
        showToast(`Attached "${file.name}" (${sizeKb} KB) — will auto-attach to saved Gmail drafts!`);
      }
    };
    textReader.readAsText(file);
  };

  // Export & Restore full workspace JSON backup or Reset to Demo Data
  const handleExportWorkspaceJson = () => {
    const backup = {
      version: 1,
      exportedAt: new Date().toISOString(),
      studentProfile,
      activeTrackId,
      activePackId,
      prospects,
      templates,
      drafts
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: 'application/json;charset=utf-8;'
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `OffCampus_Studio_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Downloaded full workspace JSON backup');
  };

  const handleImportWorkspaceJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || '{}'));
        if (parsed.studentProfile) setStudentProfile(parsed.studentProfile);
        if (Array.isArray(parsed.prospects)) setProspects(parsed.prospects);
        if (Array.isArray(parsed.templates)) setTemplates(parsed.templates);
        if (Array.isArray(parsed.drafts)) {
          setDrafts(parsed.drafts);
          if (parsed.drafts[0]?.id) setSelectedDraftId(parsed.drafts[0].id);
        }
        showToast(`Restored workspace backup from ${file.name}`);
      } catch {
        showToast('Invalid backup JSON file');
      }
    };
    reader.readAsText(file);
  };

  const handleResetWorkspaceToDemo = () => {
    captureUndoSnapshot('Reset to Demo Data');
    localStorage.removeItem(STORAGE_KEY);
    setStudentProfile(DEFAULT_STUDENT_PROFILE);
    setActiveTrackId(STUDENT_ROLE_TRACKS[0].id);
    setActivePackId(OFF_CAMPUS_PRESET_PACKS[0].id);
    setProspects(INITIAL_PROSPECTS);
    setTemplates(INITIAL_TEMPLATES);
    const freshDrafts = buildDefaultSeedDrafts(
      INITIAL_PROSPECTS,
      INITIAL_TEMPLATES,
      DEFAULT_STUDENT_PROFILE
    );
    setDrafts(freshDrafts);
    setSelectedDraftId(freshDrafts[0].id);
    setSelectedQueueIds([]);
    showToast('Reset workspace to fresh default demo cohort');
  };

  // Schedule or clear a 7-day follow-up task for any draft
  const handleToggleFollowUpTask = useCallback(
    (draft: EmailDraft, e?: React.MouseEvent) => {
      if (e) {
        e.stopPropagation();
      }
      const timestamp = getCurrentTimestamp();
      const isClearing = Boolean(draft.followUpDueAt);
      const dueLabel = getSevenDayFollowUpDateLabel();

      setDrafts((prev) =>
        prev.map((d) => {
          if (d.id !== draft.id) return d;
          if (isClearing) {
            return {
              ...d,
              followUpDueAt: undefined,
              followUpNote: undefined,
              updatedAt: timestamp
            };
          }
          return {
            ...d,
            followUpDueAt: dueLabel,
            followUpNote:
              d.followUpNote ||
              `Send 7-day follow-up bump to ${d.recipientName} (${d.role})`,
            updatedAt: timestamp
          };
        })
      );

      if (isClearing) {
        showToast(`Cleared 7-day follow-up reminder for ${draft.company}`);
      } else {
        triggerCelebration(`+30 XP · 7d Reminder Set for ${draft.company}`);
        showToast(
          `Scheduled 7-day follow-up task for ${draft.company} (Reminder: ${dueLabel})`
        );
      }
    },
    [showToast, triggerCelebration]
  );

  const handleUpdateFollowUpNote = useCallback((draftId: string, note: string) => {
    setDrafts((prev) =>
      prev.map((d) => (d.id === draftId ? { ...d, followUpNote: note } : d))
    );
  }, []);

  // Scan Gmail API for replies from companies in the queue and automatically mark them as 'replied'
  const handleScanGmailReplies = useCallback(async () => {
    setGmailAuthError(null);
    if (needsAuth || !gmailToken) {
      const connected = await handleGoogleLogin();
      if (!connected) return;
    }

    setIsScanningReplies(true);
    try {
      const scanTargets = drafts.map((d) => ({
        draftId: d.id,
        toEmail: d.toEmail,
        company: d.company
      }));

      const detectedMap = await scanGmailForRepliesApi(scanTargets);
      const matchedIds = Object.keys(detectedMap);
      const timestamp = getCurrentTimestamp();
      setLastReplyScanAt(timestamp);

      if (matchedIds.length > 0) {
        setDrafts((prev) =>
          prev.map((d) => {
            const match = detectedMap[d.id];
            if (!match) return d;
            return {
              ...d,
              status: 'replied',
              repliedAt: match.repliedAt,
              replySnippet: match.replySnippet,
              replySubject: match.replySubject,
              replyFrom: match.replyFrom,
              replyThreadId: match.threadId,
              followUpDueAt: undefined, // Clear pending follow-up reminder once company replies
              updatedAt: timestamp
            };
          })
        );
        setFollowUpModeEnabled(true);
        setSelectedDraftId(matchedIds[0]);
        triggerCelebration(`+${matchedIds.length * 120} XP · ${matchedIds.length} Reply Detected!`);
        showToast(
          `Gmail Scan Complete: Found ${matchedIds.length} company ${
            matchedIds.length === 1 ? 'reply' : 'replies'
          } and marked as Replied!`
        );
      } else {
        showToast(
          `Scanned Gmail inbox (${drafts.length} companies checked) — no new replies detected yet.`
        );
      }
    } catch (err: any) {
      if (err?.message === 'AUTH_REQUIRED') {
        setNeedsAuth(true);
        setGmailToken(null);
        setGmailAuthError(
          'Please sign in with Google to authorize scanning your Gmail inbox for replies.'
        );
      } else {
        setGmailAuthError(err?.message || 'Failed to scan Gmail for company replies.');
      }
    } finally {
      setIsScanningReplies(false);
    }
  }, [drafts, gmailToken, needsAuth, showToast, triggerCelebration]);

  const handleToggleFollowUpMode = useCallback(async () => {
    const nextState = !followUpModeEnabled;
    setFollowUpModeEnabled(nextState);
    if (nextState) {
      showToast('Follow-Up Mode Active: Prioritizing Replied & 7-Day Follow-Up conversations');
      if (!needsAuth && gmailToken) {
        await handleScanGmailReplies();
      }
    } else {
      showToast('Returned queue to standard application order');
    }
  }, [followUpModeEnabled, gmailToken, handleScanGmailReplies, needsAuth, showToast]);

  // Manually mark/unmark a draft as Replied (e.g., if recruiter replied via LinkedIn or phone)
  const handleToggleMarkReplied = useCallback(
    (draft: EmailDraft, e?: React.MouseEvent) => {
      if (e) e.stopPropagation();
      const timestamp = getCurrentTimestamp();
      const isCurrentlyReplied = draft.status === 'replied';
      setDrafts((prev) =>
        prev.map((d) => {
          if (d.id !== draft.id) return d;
          if (isCurrentlyReplied) {
            return {
              ...d,
              status: 'approved',
              repliedAt: undefined,
              replySnippet: undefined,
              updatedAt: timestamp
            };
          }
          return {
            ...d,
            status: 'replied',
            repliedAt: 'Today',
            replySnippet:
              d.replySnippet ||
              `Active conversation with ${d.recipientName} at ${d.company} (${d.role}).`,
            followUpDueAt: undefined,
            updatedAt: timestamp
          };
        })
      );
      if (isCurrentlyReplied) {
        showToast(`Reset ${draft.company} status to Ready`);
      } else {
        triggerCelebration(`+120 XP · Active Conversation with ${draft.company}!`);
        showToast(`Marked ${draft.company} (${draft.recipientName}) as Replied!`);
      }
    },
    [showToast, triggerCelebration]
  );

  // Sync / Generate drafts from sheet rows
  const syncProspectsToDrafts = useCallback(
    (
      rowsToSync: ProspectRow[],
      preserveManualEdits = true,
      useSmartCategoryTemplates = false,
      customProfile?: StudentProfile
    ) => {
      const profileToUse = customProfile || studentProfile;
      const timestamp = getCurrentTimestamp();
      setDrafts((prevDrafts) => {
        const existingMap = new Map<string, EmailDraft>(
          prevDrafts.map((d) => [d.prospectId, d])
        );
        return rowsToSync.map((row) => {
          const existing = existingMap.get(row.id);
          if (
            existing &&
            preserveManualEdits &&
            (existing.hasManualEdits ||
              existing.status === 'sent' ||
              existing.status === 'replied')
          ) {
            return {
              ...existing,
              toEmail: row.email,
              recipientName: `${row.firstName} ${row.lastName}`.trim(),
              company: row.company,
              contactTitle: row.contactTitle,
              role: row.role,
              jobId: row.jobId,
              outreachType: row.outreachType
            };
          }

          const tplId = useSmartCategoryTemplates
            ? getRecommendedTemplateIdForRow(row, templates, activeTemplate.id)
            : existing?.templateId || activeTemplate.id;
          const tpl = templates.find((t) => t.id === tplId) || activeTemplate;

          return {
            id: existing ? existing.id : `draft-${row.id}`,
            prospectId: row.id,
            toEmail: row.email,
            recipientName: `${row.firstName} ${row.lastName}`.trim(),
            company: row.company,
            contactTitle: row.contactTitle,
            role: row.role,
            jobId: row.jobId,
            outreachType: row.outreachType,
            subject: interpolateTemplate(tpl.subjectTemplate, row, profileToUse),
            body: interpolateTemplate(tpl.bodyTemplate, row, profileToUse),
            status: existing ? existing.status : 'needs_review',
            templateId: tpl.id,
            updatedAt: timestamp,
            hasManualEdits: false,
            gmailDraftId: existing?.gmailDraftId,
            lastSavedToGmailAt: existing?.lastSavedToGmailAt,
            followUpDueAt: existing?.followUpDueAt,
            followUpNote: existing?.followUpNote,
            repliedAt: existing?.repliedAt,
            replySnippet: existing?.replySnippet,
            replySubject: existing?.replySubject,
            replyFrom: existing?.replyFrom,
            replyThreadId: existing?.replyThreadId
          };
        });
      });
      setLastSyncedAt(timestamp);
      showToast(`Synced ${rowsToSync.length} target companies & contacts to your Draft Queue`);
    },
    [activeTemplate, showToast, studentProfile, templates]
  );

  // Switch Student Role Track Preset (SDE Backend vs Full-Stack vs AI/ML vs MBA)
  const handleSelectRoleTrack = (trackId: string) => {
    const track = STUDENT_ROLE_TRACKS.find((t) => t.id === trackId);
    if (!track) return;
    setActiveTrackId(track.id);
    const updatedProfile: StudentProfile = {
      ...studentProfile,
      resumeUrl: track.resumeUrl,
      topSkills: track.topSkills,
      academicHighlight: track.academicHighlight
    };
    setStudentProfile(updatedProfile);
    syncProspectsToDrafts(prospects, false, true, updatedProfile);
    showToast(`Switched Resume & Skills to "${track.label}"`);
  };

  // Add one or more missing role keywords directly to studentProfile.topSkills and update current draft
  const handleAddSkillsToProfile = (skillsToAdd: string[]) => {
    if (skillsToAdd.length === 0) return;
    const existingList = studentProfile.topSkills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const merged = Array.from(new Set([...existingList, ...skillsToAdd])).join(', ');
    const oldSkills = studentProfile.topSkills;
    const nextProfile: StudentProfile = {
      ...studentProfile,
      topSkills: merged
    };
    setStudentProfile(nextProfile);

    if (selectedDraft) {
      const updatedBody = selectedDraft.body.includes(oldSkills)
        ? selectedDraft.body.replace(oldSkills, merged)
        : selectedDraft.body;
      handleUpdateDraftField(selectedDraft.id, 'body', updatedBody);
    }
    triggerCelebration(`+25 XP · Added ${skillsToAdd.join(', ')} to Core Stack!`);
    showToast(`Added ${skillsToAdd.join(', ')} to your Core Stack ({{MySkills}})`);
  };

  // Tailor studentProfile.resumeUrl slug for the selected company & role archetype
  const handleTailorResumeUrlForSelected = () => {
    if (!selectedDraft || !resumeHealth) return;
    const oldUrl = studentProfile.resumeUrl;
    const newUrl = resumeHealth.recommendedResumeUrl;
    const nextProfile: StudentProfile = {
      ...studentProfile,
      resumeUrl: newUrl
    };
    setStudentProfile(nextProfile);

    const nextBody =
      oldUrl && selectedDraft.body.includes(oldUrl)
        ? selectedDraft.body.replace(new RegExp(oldUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), newUrl)
        : `${selectedDraft.body.trim()}\n\nTailored Resume / CV: ${newUrl}`;
    handleUpdateDraftField(selectedDraft.id, 'body', nextBody);
    triggerCelebration(`+30 XP · Tailored Resume URL for ${selectedDraft.company}!`);
    showToast(`Updated Resume Link slug for ${selectedDraft.company} (${selectedDraft.role})`);
  };

  // 1-Click Auto-Tailor Profile & Draft to maximize Resume Health Score for selectedDraft
  const handleAutoTailorProfileToSelected = () => {
    if (!selectedDraft || !resumeHealth) return;
    const track = resumeHealth.recommendedTrack;
    setActiveTrackId(track.id);

    const trackSkills = track.topSkills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const mergedSkills = Array.from(
      new Set([...trackSkills, ...resumeHealth.missingSkills.slice(0, 4)])
    ).join(', ');

    const tailoredProfile: StudentProfile = {
      ...studentProfile,
      resumeUrl: resumeHealth.recommendedResumeUrl,
      topSkills: mergedSkills,
      academicHighlight: track.academicHighlight
    };
    setStudentProfile(tailoredProfile);

    if (selectedDraftProspect) {
      const tpl =
        templates.find((t) => t.id === selectedDraft.templateId) || activeTemplate;
      const refreshedSubject = interpolateTemplate(
        tpl.subjectTemplate,
        selectedDraftProspect,
        tailoredProfile
      );
      let refreshedBody = interpolateTemplate(
        tpl.bodyTemplate,
        selectedDraftProspect,
        tailoredProfile
      );
      if (!refreshedBody.toLowerCase().includes(mergedSkills.split(',')[0].toLowerCase())) {
        refreshedBody = `${refreshedBody.trim()}\n\nCore Role Stack: ${mergedSkills}`;
      }
      handleUpdateDraftField(selectedDraft.id, 'subject', refreshedSubject);
      handleUpdateDraftField(selectedDraft.id, 'body', refreshedBody);
    }

    triggerCelebration(`+60 XP · Profile & CV Auto-Tailored for ${selectedDraft.company}!`);
    showToast(
      `Auto-tailored your Resume URL, Core Stack & Pitch for ${selectedDraft.role} at ${selectedDraft.company}`
    );
  };

  // Execute individual actionable tip from the Resume Health Analyzer
  const handleExecuteResumeTipAction = (tip: ResumeHealthTip) => {
    if (!selectedDraft || !resumeHealth) return;
    if (tip.actionType === 'switch_track') {
      handleSelectRoleTrack(resumeHealth.recommendedTrack.id);
      triggerCelebration(`+35 XP · Switched to ${resumeHealth.recommendedTrack.shortTag}!`);
    } else if (tip.actionType === 'add_missing_skills') {
      handleAddSkillsToProfile(resumeHealth.missingSkills.slice(0, 3));
    } else if (tip.actionType === 'tailor_resume_url') {
      handleTailorResumeUrlForSelected();
    } else if (tip.actionType === 'insert_resume_in_body') {
      handleUpdateDraftField(
        selectedDraft.id,
        'body',
        `${selectedDraft.body.trim()}\n\nResume / CV (${selectedDraft.role}): ${studentProfile.resumeUrl}`
      );
      triggerCelebration('+20 XP · Resume Link Embedded in Pitch!');
      showToast('Inserted your Resume URL into the email body');
    } else if (tip.actionType === 'inject_skills_in_body') {
      handleUpdateDraftField(
        selectedDraft.id,
        'body',
        `${selectedDraft.body.trim()}\n\nRelevant Stack & Competencies: ${studentProfile.topSkills}`
      );
      triggerCelebration('+20 XP · Core Stack Line Added to Pitch!');
      showToast('Added your Core Stack line directly into the email body');
    }
  };

  // Prompt confirmation before saving a single draft to the user's Gmail Drafts folder
  const requestSaveDraftToGmail = async (draft: EmailDraft) => {
    const analysis = analyzeDeliverability(
      draft,
      prospects.find((p) => p.id === draft.prospectId),
      studentProfile
    );
    if (analysis.unmergedTagsFound.length > 0 || analysis.missingEmailValid) {
      showToast('Please fix unmerged {{variables}} or invalid recipient email before saving to Gmail');
      return;
    }

    if (needsAuth || !gmailToken) {
      const loggedIn = await handleGoogleLogin();
      if (!loggedIn) return;
    }

    setConfirmModal({
      type: 'save_gmail_draft',
      title: draft.gmailDraftId
        ? `Update existing Gmail draft for ${draft.company} (${draft.recipientName})?`
        : `Save draft for ${draft.company} (${draft.recipientName}) to your Gmail?`,
      description: `This will create or update a real draft inside your Gmail "Drafts" folder with To (${draft.toEmail}), Subject, and your personalized pitch for ${draft.role} (${draft.jobId}).`,
      draft
    });
  };

  // Execute saving single draft via Gmail API after user confirms
  const executeSaveSingleDraftToGmail = async (draft: EmailDraft) => {
    setIsSavingToGmail(true);
    setGmailAuthError(null);
    try {
      const result = await saveDraftToGmailApi({
        toEmail: draft.toEmail,
        recipientName: draft.recipientName,
        subject: draft.subject,
        body: draft.body,
        existingGmailDraftId: draft.gmailDraftId,
        threadId: draft.replyThreadId || draft.gmailThreadId,
        attachmentPdfName: studentProfile.resumePdfName,
        attachmentPdfBase64: studentProfile.resumePdfBase64
      });

      const timestamp = getCurrentTimestamp();
      setDrafts((prev) =>
        prev.map((d) =>
          d.id === draft.id
            ? {
                ...d,
                status: 'approved',
                gmailDraftId: result.gmailDraftId,
                gmailThreadId: result.threadId || d.gmailThreadId,
                lastSavedToGmailAt: timestamp,
                updatedAt: timestamp
              }
            : d
        )
      );
      setConfirmModal(null);
      showToast(
        `Saved ${draft.company} pitch (${draft.recipientName}) to Gmail Drafts${
          studentProfile.resumePdfName ? ` with ${studentProfile.resumePdfName} attached!` : '!'
        }`
      );
    } catch (err: any) {
      if (err?.message === 'AUTH_REQUIRED') {
        setNeedsAuth(true);
        setGmailToken(null);
        setGmailAuthError('Your Gmail session expired. Please sign in with Google again.');
      } else {
        setGmailAuthError(err?.message || 'Failed to save draft to Gmail.');
      }
    } finally {
      setIsSavingToGmail(false);
    }
  };

  // Prompt confirmation before batch-saving all approved/reviewed (or selected) drafts to Gmail Drafts
  const requestBatchSaveToGmail = async (customSubset?: EmailDraft[]) => {
    const sourceList = customSubset && customSubset.length > 0 ? customSubset : drafts;
    const eligibleDrafts = sourceList.filter((d) => {
      const check = analyzeDeliverability(
        d,
        prospects.find((p) => p.id === d.prospectId),
        studentProfile
      );
      return check.unmergedTagsFound.length === 0 && !check.missingEmailValid;
    });

    if (eligibleDrafts.length === 0) {
      showToast('No valid drafts ready to save. Check for unmerged variables or invalid emails.');
      return;
    }

    if (needsAuth || !gmailToken) {
      const loggedIn = await handleGoogleLogin();
      if (!loggedIn) return;
    }

    setConfirmModal({
      type: 'batch_save_gmail_drafts',
      title: `Save ${eligibleDrafts.length} personalized drafts to your Gmail Drafts folder?`,
      description: `This will create or update ${eligibleDrafts.length} email drafts directly in your Gmail account (${eligibleDrafts
        .map((d) => d.company)
        .join(', ')})${
        studentProfile.resumePdfName
          ? ` with "${studentProfile.resumePdfName}" attached automatically via MIME`
          : ''
      }.`,
      batchDrafts: eligibleDrafts
    });
  };

  // Execute batch-saving drafts to Gmail API after user confirms
  const executeBatchSaveToGmail = async (batchToSave: EmailDraft[]) => {
    setIsSavingToGmail(true);
    setGmailAuthError(null);
    let savedCount = 0;
    const timestamp = getCurrentTimestamp();
    const updatedMap = new Map<
      string,
      { gmailDraftId: string; threadId?: string; savedAt: string }
    >();

    try {
      for (const draft of batchToSave) {
        const res = await saveDraftToGmailApi({
          toEmail: draft.toEmail,
          recipientName: draft.recipientName,
          subject: draft.subject,
          body: draft.body,
          existingGmailDraftId: draft.gmailDraftId,
          threadId: draft.replyThreadId || draft.gmailThreadId,
          attachmentPdfName: studentProfile.resumePdfName,
          attachmentPdfBase64: studentProfile.resumePdfBase64
        });
        updatedMap.set(draft.id, {
          gmailDraftId: res.gmailDraftId,
          threadId: res.threadId,
          savedAt: timestamp
        });
        savedCount++;
      }

      setDrafts((prev) =>
        prev.map((d) => {
          const savedInfo = updatedMap.get(d.id);
          if (!savedInfo) return d;
          return {
            ...d,
            status: d.status === 'needs_review' ? 'approved' : d.status,
            gmailDraftId: savedInfo.gmailDraftId,
            gmailThreadId: savedInfo.threadId || d.gmailThreadId,
            lastSavedToGmailAt: savedInfo.savedAt,
            updatedAt: savedInfo.savedAt
          };
        })
      );
      setConfirmModal(null);
      setSelectedQueueIds([]);
      showToast(`Saved ${savedCount} drafts directly to your Gmail Drafts folder!`);
    } catch (err: any) {
      if (err?.message === 'AUTH_REQUIRED') {
        setNeedsAuth(true);
        setGmailToken(null);
        setGmailAuthError('Your Gmail session expired. Please sign in with Google again.');
      } else {
        setGmailAuthError(
          `Saved ${savedCount}/${batchToSave.length} drafts before error: ${
            err?.message || 'Gmail API error'
          }`
        );
      }
    } finally {
      setIsSavingToGmail(false);
    }
  };

  // Switch template for a single draft
  const handleApplyTemplateToSingleDraft = (draft: EmailDraft, templateId: string) => {
    const row = prospects.find((p) => p.id === draft.prospectId);
    const tpl = templates.find((t) => t.id === templateId);
    if (!row || !tpl) return;
    captureUndoSnapshot(`Switch ${draft.company} template`);
    const timestamp = getCurrentTimestamp();
    setDrafts((prev) =>
      prev.map((d) =>
        d.id === draft.id
          ? {
              ...d,
              templateId: tpl.id,
              subject: interpolateTemplate(tpl.subjectTemplate, row, studentProfile),
              body: interpolateTemplate(tpl.bodyTemplate, row, studentProfile),
              hasManualEdits: false,
              updatedAt: timestamp
            }
          : d
      )
    );
    showToast(`Switched ${draft.recipientName}'s draft to "${tpl.name}"`);
  };

  // Approve current draft and optionally advance to next unreviewed draft
  const handleApproveAndMaybeAdvance = useCallback(
    (draft: EmailDraft) => {
      const analysis = analyzeDeliverability(
        draft,
        prospects.find((p) => p.id === draft.prospectId),
        studentProfile
      );
      if (analysis.unmergedTagsFound.length > 0 || analysis.missingEmailValid) {
        showToast('Fix unmerged variables or invalid email before approving');
        return;
      }

      handleUpdateDraftField(draft.id, 'status', 'approved');

      if (autoAdvanceOnApprove) {
        const currentIndex = filteredDrafts.findIndex((d) => d.id === draft.id);
        const nextUnreviewed =
          filteredDrafts
            .slice(currentIndex + 1)
            .find((d) => d.status === 'needs_review') ||
          filteredDrafts.find(
            (d) => d.id !== draft.id && d.status === 'needs_review'
          ) ||
          filteredDrafts[currentIndex + 1];

        if (nextUnreviewed) {
          setSelectedDraftId(nextUnreviewed.id);
          showToast(
            `Approved ${draft.company} (${draft.recipientName}) — advanced to ${nextUnreviewed.company}`
          );
          return;
        }
      }
      showToast(`Approved application draft for ${draft.recipientName} (${draft.company})`);
    },
    [autoAdvanceOnApprove, filteredDrafts, handleUpdateDraftField, prospects, showToast, studentProfile]
  );

  const stepDraft = useCallback(
    (direction: 1 | -1) => {
      if (filteredDrafts.length === 0 || !selectedDraft) return;
      const idx = filteredDrafts.findIndex((d) => d.id === selectedDraft.id);
      const nextIdx = (idx + direction + filteredDrafts.length) % filteredDrafts.length;
      const target = filteredDrafts[nextIdx];
      if (target) setSelectedDraftId(target.id);
    },
    [filteredDrafts, selectedDraft]
  );

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowCommandPalette((prev) => !prev);
        setCommandQuery('');
        return;
      }

      if (e.key === 'Escape') {
        if (showCommandPalette) {
          setShowCommandPalette(false);
          return;
        }
        if (showSprintModal) {
          setShowSprintModal(false);
          return;
        }
        if (showMockDrillModal) {
          setShowMockDrillModal(false);
          return;
        }
        if (showCompensationCalcModal) {
          setShowCompensationCalcModal(false);
          return;
        }
        if (showCheatSheetModal) {
          setShowCheatSheetModal(false);
          return;
        }
      }

      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'l') {
        e.preventDefault();
        setIsDarkMode((prev) => !prev);
        return;
      }

      if (
        activeTab !== 'drafts' ||
        confirmModal ||
        showPasteModal ||
        showSaveTemplateModal ||
        showCommandPalette ||
        showSprintModal ||
        showMockDrillModal ||
        showCompensationCalcModal ||
        showCheatSheetModal
      ) {
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && selectedDraft) {
        e.preventDefault();
        handleApproveAndMaybeAdvance(selectedDraft);
        return;
      }

      if (
        (e.metaKey || e.ctrlKey) &&
        e.shiftKey &&
        e.key.toLowerCase() === 's' &&
        selectedDraft
      ) {
        e.preventDefault();
        requestSaveDraftToGmail(selectedDraft);
        return;
      }

      const targetTag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      const isTyping =
        targetTag === 'input' || targetTag === 'textarea' || targetTag === 'select';

      if (!isTyping) {
        if (e.key === 'j' || e.key === 'J' || (e.altKey && e.key === 'ArrowDown')) {
          e.preventDefault();
          stepDraft(1);
        } else if (e.key === 'k' || e.key === 'K' || (e.altKey && e.key === 'ArrowUp')) {
          e.preventDefault();
          stepDraft(-1);
        } else if (e.key === 'f' || e.key === 'F') {
          e.preventDefault();
          setZenFocusMode((prev) => !prev);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  // Switch between curated off-campus target packs
  const handleSelectPresetPack = (packId: string) => {
    const pack = OFF_CAMPUS_PRESET_PACKS.find((p) => p.id === packId);
    if (!pack) return;
    setActivePackId(pack.id);
    setProspects(pack.rows);
    setPreviewProspectId(pack.rows[0].id);
    setConnectedSheetName(pack.name);
    syncProspectsToDrafts(pack.rows, false, true);
    setSelectedDraftId(`draft-${pack.rows[0].id}`);
    showToast(`Loaded "${pack.name}" and generated tailored drafts`);
  };

  // Fetch public Google Sheet CSV if possible, or guide user to paste
  const handleFetchGoogleSheet = async () => {
    setSheetImportMessage(null);
    const csvUrl = extractGoogleSheetCsvUrl(sheetUrlInput);
    if (!csvUrl) {
      setSheetImportMessage({
        type: 'error',
        text: 'Enter a valid Google Sheets URL (https://docs.google.com/spreadsheets/d/.../edit) or click "Paste Rows from Sheet".'
      });
      return;
    }

    setIsSyncingSheet(true);
    try {
      const response = await fetch(csvUrl);
      if (!response.ok) {
        throw new Error('Sheet requires sign-in or link sharing enabled');
      }
      const csvText = await response.text();
      const parsedRows = parseCsvOrTsv(csvText);
      if (parsedRows.length === 0) {
        throw new Error('No valid contact rows found in the first tab');
      }
      setProspects(parsedRows);
      setPreviewProspectId(parsedRows[0].id);
      syncProspectsToDrafts(parsedRows, false, true);
      setSelectedDraftId(`draft-${parsedRows[0].id}`);
      setConnectedSheetName(`Linked Off-Campus Sheet (${parsedRows.length} targets)`);
      setSheetImportMessage({
        type: 'info',
        text: `Imported ${parsedRows.length} target companies from Google Sheets and generated personalized drafts.`
      });
    } catch {
      setSheetImportMessage({
        type: 'error',
        text: 'Could not fetch directly (sheet may be private or CORS-restricted). Make the sheet "Anyone with link can view" or click "Paste Rows from Google Sheet" to paste directly.'
      });
    } finally {
      setIsSyncingSheet(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = String(event.target?.result || '');
      const parsed = parseCsvOrTsv(content);
      if (parsed.length > 0) {
        setProspects(parsed);
        setPreviewProspectId(parsed[0].id);
        syncProspectsToDrafts(parsed, false, true);
        setSelectedDraftId(`draft-${parsed[0].id}`);
        setConnectedSheetName(file.name.replace(/\.csv$/i, ''));
        setSheetImportMessage({
          type: 'info',
          text: `Loaded ${parsed.length} target rows from ${file.name} and generated drafts.`
        });
      } else {
        setSheetImportMessage({
          type: 'error',
          text: 'Could not parse rows. Ensure the first line has headers like Email, FirstName, Company, TargetRole, JobId.'
        });
      }
    };
    reader.readAsText(file);
  };

  const handlePasteImport = () => {
    const parsed = parseCsvOrTsv(rawPasteText);
    if (parsed.length === 0) {
      setSheetImportMessage({
        type: 'error',
        text: 'Please include a header row and at least one company/contact row copied from Google Sheets.'
      });
      return;
    }
    setProspects(parsed);
    setPreviewProspectId(parsed[0].id);
    syncProspectsToDrafts(parsed, false, true);
    setSelectedDraftId(`draft-${parsed[0].id}`);
    setConnectedSheetName(`Pasted Placement Sheet (${parsed.length} rows)`);
    setShowPasteModal(false);
    setRawPasteText('');
    setSheetImportMessage({
      type: 'info',
      text: `Imported ${parsed.length} rows from clipboard and updated drafts.`
    });
  };

  const handleUpdateProspectCell = (
    rowId: string,
    field: keyof ProspectRow,
    value: string,
    autoReinterpolateDraft = false
  ) => {
    const updated = prospects.map((r) => (r.id === rowId ? { ...r, [field]: value } : r));
    setProspects(updated);

    if (autoReinterpolateDraft) {
      const updatedRow = updated.find((r) => r.id === rowId);
      if (updatedRow) {
        const timestamp = getCurrentTimestamp();
        setDrafts((prev) =>
          prev.map((d) => {
            if (d.prospectId !== rowId) return d;
            const tpl = templates.find((t) => t.id === d.templateId) || activeTemplate;
            return {
              ...d,
              toEmail: updatedRow.email,
              recipientName: `${updatedRow.firstName} ${updatedRow.lastName}`.trim(),
              company: updatedRow.company,
              contactTitle: updatedRow.contactTitle,
              role: updatedRow.role,
              jobId: updatedRow.jobId,
              outreachType: updatedRow.outreachType,
              subject: d.hasManualEdits
                ? d.subject
                : interpolateTemplate(tpl.subjectTemplate, updatedRow, studentProfile),
              body: d.hasManualEdits
                ? d.body
                : interpolateTemplate(tpl.bodyTemplate, updatedRow, studentProfile),
              updatedAt: timestamp
            };
          })
        );
      }
    }
  };

  const handleAddProspectRow = () => {
    const newRow: ProspectRow = {
      id: `row-${Date.now()}`,
      email: 'nikhil.rao@bcg.com',
      firstName: 'Nikhil',
      lastName: 'Rao',
      company: 'Boston Consulting Group (BCG)',
      contactTitle: 'Principal — Consumer & FinTech Practice',
      role: 'Summer Consultant — MBA 2026 Cohort',
      jobId: 'BCG-SC-2026',
      outreachType: 'hm_cold_pitch',
      observation: 'read your BCG Henderson Institute publication on omnichannel profitability and unit economics across Tier-2 India',
      painPoint: 'built a 3-slide MECE margin-bridge & store payback financial model projecting +290 bps EBITDA improvement',
      customHook: 'Available for Summer 2026 internship, 4-week semester Live Project, or 2026 joining.'
    };
    const next = [...prospects, newRow];
    setProspects(next);
    syncProspectsToDrafts(next, true, true);
  };

  const handleDeleteRowConfirmed = (rowId: string) => {
    captureUndoSnapshot('Delete target row');
    const next = prospects.filter((r) => r.id !== rowId);
    setProspects(next);
    setDrafts((prev) => prev.filter((d) => d.prospectId !== rowId));
    setConfirmModal(null);
    showToast('Removed target row and associated draft');
  };

  const handleResetSingleDraft = (draft: EmailDraft) => {
    const row = prospects.find((p) => p.id === draft.prospectId);
    if (!row) return;
    captureUndoSnapshot(`Reset ${draft.company} draft`);
    const timestamp = getCurrentTimestamp();
    const tpl = templates.find((t) => t.id === draft.templateId) || activeTemplate;
    setDrafts((prev) =>
      prev.map((d) =>
        d.id === draft.id
          ? {
              ...d,
              toEmail: row.email,
              subject: interpolateTemplate(tpl.subjectTemplate, row, studentProfile),
              body: interpolateTemplate(tpl.bodyTemplate, row, studentProfile),
              hasManualEdits: false,
              updatedAt: timestamp
            }
          : d
      )
    );
    showToast('Reset draft to clean template merge');
  };

  const handleInsertVariable = (
    target: 'subjectTemplate' | 'bodyTemplate',
    variableName: string
  ) => {
    const token = `{{${variableName}}}`;
    setTemplates((prev) =>
      prev.map((tpl) =>
        tpl.id === activeTemplate.id
          ? {
              ...tpl,
              [target]:
                target === 'subjectTemplate'
                  ? `${tpl.subjectTemplate} ${token}`.trim()
                  : `${tpl.bodyTemplate}\n${token}`
            }
          : tpl
      )
    );
  };

  // Inject quick student snippets into current draft body
  const handleInsertDraftSnippet = (
    snippetType: 'resume' | 'github' | 'blurb' | 'noc' | 'coffee_chat' | 'case_deck' | 'slots'
  ) => {
    if (!selectedDraft) return;
    let snippet = '';
    if (snippetType === 'resume') {
      snippet = `\n1-Page MBA CV PDF: ${studentProfile.resumeUrl}`;
    } else if (snippetType === 'github') {
      snippet = `\nCase Deck & Financial Model Vault: ${studentProfile.githubUrl} | LinkedIn: ${studentProfile.portfolioUrl}`;
    } else if (snippetType === 'case_deck') {
      snippet = `\nTailored 3-Slide Case Tear-Down & Strategic Memo (${selectedDraft.company}): ${studentProfile.githubUrl}/case-study-${selectedDraft.company.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
    } else if (snippetType === 'coffee_chat') {
      snippet = `\nWould you be open to a quick 12-minute virtual coffee chat this Thursday or Friday afternoon? I have 3 specific questions prepared about your team's strategic priorities at ${selectedDraft.company} and would love your candid advice.`;
    } else if (snippetType === 'slots') {
      snippet = `\n${generateUpcomingCoffeeChatSlots()}`;
    } else if (snippetType === 'blurb') {
      snippet = `\n3rd-person referral blurb (ready to paste into internal portal):\n"${studentProfile.fullName} (${studentProfile.university}, ${studentProfile.academicHighlight}) brings strong execution in ${studentProfile.topSkills}. They recently ${selectedDraftProspect?.painPoint || 'delivered high-impact strategy, finance, and product case work'} and are applying for ${selectedDraft.role} (${selectedDraft.jobId})."`;
    } else if (snippetType === 'noc') {
      snippet = `\nAvailability: I have full No-Objection Certificate (NOC) approval from my B-School for an immediate Summer Internship, a 4-week semester Live Project (12–15 hrs/wk), as well as full-time 2026 joining.`;
    }
    handleUpdateDraftField(
      selectedDraft.id,
      'body',
      `${selectedDraft.body.trimEnd()}\n${snippet}`
    );
    showToast('Inserted student snippet into draft');
  };

  // Save a manually edited draft as a new reusable template
  const handleSaveDraftAsTemplate = () => {
    if (!selectedDraft) return;
    const { subjectTemplate, bodyTemplate } = convertDraftToTemplateStrings(
      selectedDraft.subject,
      selectedDraft.body,
      selectedDraftProspect,
      studentProfile
    );
    const created: EmailTemplate = {
      id: `tpl-${Date.now()}`,
      name: newTemplateName.trim() || `Custom Pitch (${selectedDraft.company})`,
      categoryLabel: 'Custom Student Template',
      description: `Saved from edited draft for ${selectedDraft.recipientName} (${selectedDraft.company}) with sheet & student profile variables automatically mapped.`,
      subjectTemplate,
      bodyTemplate
    };
    setTemplates((prev) => [...prev, created]);
    setSelectedTemplateId(created.id);
    setShowSaveTemplateModal(false);
    setNewTemplateName('');
    showToast(`Saved "${created.name}" to Pitch Templates`);
  };

  // Build Gmail Web Compose URL
  const buildGmailComposeUrl = (draft: EmailDraft) => {
    const params = new URLSearchParams({
      view: 'cm',
      fs: '1',
      to: draft.toEmail,
      su: draft.subject,
      body: draft.body
    });
    return `https://mail.google.com/mail/?${params.toString()}`;
  };

  // Download standard RFC-822 .eml draft file
  const downloadEmlDraft = (draft: EmailDraft) => {
    const emlContent = [
      `From: ${senderIdentity}`,
      `To: "${draft.recipientName}" <${draft.toEmail}>`,
      `Subject: ${draft.subject}`,
      `X-Unsent: 1`,
      `Content-Type: text/plain; charset="utf-8"`,
      ``,
      draft.body
    ].join('\r\n');

    const blob = new Blob([emlContent], { type: 'message/rfc822;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const safeName = draft.company.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    link.download = `offcampus-${safeName || 'application'}.eml`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Downloaded .eml draft for ${draft.company}`);
  };

  const downloadCampaignCsv = useCallback(() => {
    const headers = [
      'Status',
      'SavedInGmailDrafts',
      'FollowUpDueAt',
      'RepliedAt',
      'OutreachType',
      'Company',
      'TargetRole',
      'JobId',
      'RecipientName',
      'ContactTitle',
      'Email',
      'Subject',
      'Body',
      'UpdatedAt'
    ];
    const escapeCsv = (val: string) => `"${String(val || '').replace(/"/g, '""')}"`;
    const rows = drafts.map((d) =>
      [
        d.status,
        d.gmailDraftId ? `Yes (${d.lastSavedToGmailAt || ''})` : 'No',
        d.followUpDueAt || '',
        d.repliedAt || '',
        OUTREACH_CATEGORY_LABELS[d.outreachType],
        d.company,
        d.role,
        d.jobId,
        d.recipientName,
        d.contactTitle,
        d.toEmail,
        d.subject,
        d.body,
        d.updatedAt
      ]
        .map(escapeCsv)
        .join(',')
    );
    const csvString = [headers.join(','), ...rows].join('\r\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `off-campus-applications-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Exported Off-Campus Application Tracker to CSV');
  }, [drafts, showToast]);

  const statusLabel = (status: DraftStatus, hasGmailDraftId?: boolean) => {
    if (status === 'replied') return 'Replied!';
    if (hasGmailDraftId && status !== 'sent') return 'Saved in Gmail';
    if (status === 'needs_review') return 'Needs Review';
    if (status === 'approved') return 'Ready for Gmail';
    return 'Sent via Gmail';
  };

  // Command Palette Items
  const commandItems = (() => {
    const actions = [
      {
        id: 'cmd-scan-replies',
        category: 'Automated Follow-Up & Reply Scanner',
        label: 'Scan Gmail API for Company Replies & Auto-Mark Replied',
        shortcut: 'Gmail Scan',
        run: () => {
          setActiveTab('drafts');
          handleScanGmailReplies();
        }
      },
      {
        id: 'cmd-followup-mode',
        category: 'Automated Follow-Up & Reply Scanner',
        label: followUpModeEnabled
          ? 'Disable Follow-Up Priority Mode'
          : 'Enable Follow-Up Mode (Prioritize Replied & 7d Follow-Ups)',
        shortcut: 'Auto Mode',
        run: () => {
          setActiveTab('drafts');
          handleToggleFollowUpMode();
        }
      },
      {
        id: 'cmd-save-gmail',
        category: 'Gmail Integration',
        label: `Save Current Draft (${selectedDraft?.company || ''}) to Gmail Drafts`,
        shortcut: '⌘⇧S',
        run: () => {
          if (selectedDraft) requestSaveDraftToGmail(selectedDraft);
        }
      },
      {
        id: 'cmd-batch-save-gmail',
        category: 'Gmail Integration',
        label: `Batch Save All ${counts.total} Drafts to Gmail Drafts Folder`,
        shortcut: 'Gmail API',
        run: () => requestBatchSaveToGmail()
      },
      {
        id: 'cmd-approve-next',
        category: 'Triage Action',
        label: `Approve Current Draft (${selectedDraft?.company || ''} — ${selectedDraft?.recipientName || ''}) & Advance`,
        shortcut: '⌘↵',
        run: () => {
          if (selectedDraft) handleApproveAndMaybeAdvance(selectedDraft);
        }
      },
      {
        id: 'cmd-schedule-followup',
        category: 'Follow-Up Task',
        label: selectedDraft?.followUpDueAt
          ? `Clear 7-Day Follow-Up Task for ${selectedDraft.company} (Due ${selectedDraft.followUpDueAt})`
          : `Schedule 7-Day Follow-Up Task for ${selectedDraft?.company || 'Current Draft'}`,
        shortcut: '7d Task',
        run: () => {
          if (selectedDraft) handleToggleFollowUpTask(selectedDraft);
        }
      },
      {
        id: 'cmd-playbook',
        category: 'Placement Coach',
        label: 'Open MBA & Off-Campus Placement Playbook',
        shortcut: 'Playbook',
        run: () => setShowPlaybookModal((prev) => !prev)
      },
      {
        id: 'cmd-sprint',
        category: 'Placement Coach',
        label: `Open Daily Placement Sprint & Habit Tracker (${placementSprint.currentStreakDays}d Streak)`,
        shortcut: 'Sprint',
        run: () => setShowSprintModal(true)
      },
      {
        id: 'cmd-mock-drill',
        category: 'Placement Coach',
        label: 'Open Interactive Case & Behavioral Mock Interview Simulator',
        shortcut: 'Mock Drill',
        run: () => setShowMockDrillModal(true)
      },
      {
        id: 'cmd-salary-calc',
        category: 'Placement Coach',
        label: 'Open Salary & Stipend Benchmark Intelligence Calculator',
        shortcut: 'Benchmarks',
        run: () => setShowCompensationCalcModal(true)
      },
      {
        id: 'cmd-cheat-sheet',
        category: 'Placement Coach',
        label: `Open 10-Min Pre-Interview Cheat Sheet (${selectedDraftProspect?.company || 'Current Target'})`,
        shortcut: 'Cheat Sheet',
        run: () => setShowCheatSheetModal(true)
      },
      {
        id: 'cmd-profile',
        category: 'Student Profile',
        label: 'Edit My Resume Link, GitHub, CGPA & Role Tracks',
        shortcut: 'Profile',
        run: () => setShowProfileDrawer((prev) => !prev)
      },
      {
        id: 'cmd-zen',
        category: 'Workspace View',
        label: zenFocusMode
          ? 'Exit Focus / Zen Review Mode'
          : 'Enter Focus / Zen Review Mode (Hide Queue)',
        shortcut: 'F',
        run: () => {
          setActiveTab('drafts');
          setZenFocusMode((prev) => !prev);
        }
      },
      {
        id: 'cmd-theme',
        category: 'Appearance',
        label: isDarkMode ? 'Switch to Daylight Mode' : 'Switch to Pro Dark Mode',
        shortcut: '⌘⇧L',
        run: () => setIsDarkMode((prev) => !prev)
      },
      {
        id: 'cmd-lock',
        category: 'Security',
        label: 'Lock Off-Campus Mail Studio (Require Password)',
        shortcut: 'Lock',
        run: () => handleLockApp()
      },
      {
        id: 'cmd-export',
        category: 'Export',
        label: 'Export Application Tracker to CSV',
        shortcut: 'CSV',
        run: () => downloadCampaignCsv()
      },
      ...STUDENT_ROLE_TRACKS.map((track) => ({
        id: `cmd-track-${track.id}`,
        category: 'Switch Resume & Role Track',
        label: `Use Track: ${track.label}`,
        shortcut: track.shortTag,
        run: () => handleSelectRoleTrack(track.id)
      })),
      ...drafts.map((d) => ({
        id: `cmd-draft-${d.id}`,
        category: 'Jump to Application Draft',
        label: `${d.company} — ${d.recipientName} (${d.role} · ${d.jobId})`,
        shortcut: statusLabel(d.status, Boolean(d.gmailDraftId)),
        run: () => {
          setActiveTab('drafts');
          setDraftFilter('all');
          setCategoryFilter('all');
          setSelectedDraftId(d.id);
        }
      }))
    ];

    if (!commandQuery.trim()) return actions;
    const q = commandQuery.toLowerCase();
    return actions.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  })();

  const navItems: Array<{ id: WorkspaceTab; label: string }> = [
    { id: 'sheet', label: `Target Sheet (${prospects.length})` },
    { id: 'template', label: `Templates (${templates.length})` },
    { id: 'drafts', label: `Drafts & Gmail (${counts.reviewedTotal}/${counts.total})` },
    { id: 'export', label: 'Tracker' }
  ];

  if (!isPasscodeUnlocked) {
    return (
      <div className="min-h-screen flex flex-col justify-between apple-studio-canvas text-[#1D1D1F] dark:text-[#F5F5F7] px-6 py-8 transition-colors duration-200">
        {/* Top Minimalist Apple Status Bar */}
        <div className="max-w-[1440px] w-full mx-auto flex items-center justify-between text-xs text-[#86868B]">
          <span className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] tracking-[-0.015em]">
            Off-Campus Mail Studio
          </span>
          <div className="flex items-center gap-3">
            <span className="font-mono tabular-nums">Protected Session</span>
            <div
              className="flex items-center gap-0.5 p-0.5 bg-[#E8E8ED] dark:bg-[#2C2C2E] rounded-[8px]"
              role="group"
              aria-label="Theme Mode Toggle"
            >
              <button
                type="button"
                onClick={() => setIsDarkMode(false)}
                className={`px-2 py-1 text-xs font-medium rounded-[6px] inline-flex items-center gap-1 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  !isDarkMode
                    ? 'bg-white text-[#1D1D1F] shadow-2xs font-semibold'
                    : 'text-[#86868B] hover:text-[#F5F5F7]'
                }`}
              >
                <Sun className="w-3 h-3" />
                <span>Light</span>
              </button>
              <button
                type="button"
                onClick={() => setIsDarkMode(true)}
                className={`px-2 py-1 text-xs font-medium rounded-[6px] inline-flex items-center gap-1 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  isDarkMode
                    ? 'bg-[#3A3A3C] text-[#F5F5F7] shadow-2xs font-semibold'
                    : 'text-[#86868B] hover:text-[#1D1D1F]'
                }`}
              >
                <Moon className="w-3 h-3" />
                <span>Dark</span>
              </button>
            </div>
          </div>
        </div>

        {/* Center Apple macOS Lock Screen Sheet */}
        <div className="flex-1 flex items-center justify-center py-12">
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="apple-modal-sheet rounded-3xl max-w-[400px] w-full p-8 text-center space-y-6"
          >
            <div className="mx-auto w-14 h-14 rounded-2xl bg-[#0071E3]/10 dark:bg-[#0A84FF]/15 border border-[#0071E3]/20 dark:border-[#0A84FF]/25 flex items-center justify-center text-[#0071E3] dark:text-[#0A84FF]">
              <Lock className="w-6 h-6" />
            </div>

            <div className="space-y-1.5">
              <h1 className="text-xl font-bold tracking-[-0.024em] text-[#1D1D1F] dark:text-white font-display">
                Off-Campus Mail Studio
              </h1>
              <p className="text-xs text-[#86868B] leading-relaxed">
                Enter your studio access password to unlock your placement pipeline, resume vault, and Gmail drafts.
              </p>
            </div>

            <form onSubmit={handleUnlockApp} className="space-y-3 text-left">
              <div>
                <label
                  htmlFor="studio-password-input"
                  className="block text-[11px] font-medium text-[#86868B] mb-1.5"
                >
                  Studio Password
                </label>
                <div className="relative">
                  <input
                    id="studio-password-input"
                    type={showPasswordText ? 'text' : 'password'}
                    autoFocus
                    value={passwordInput}
                    onChange={(e) => {
                      setPasswordInput(e.target.value);
                      if (passwordError) setPasswordError(null);
                    }}
                    placeholder="Enter password..."
                    className="w-full pl-3.5 pr-10 py-2.5 text-sm bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white border border-black/[0.1] dark:border-white/[0.14] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0071E3] transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswordText((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white cursor-pointer"
                    aria-label={showPasswordText ? 'Hide password' : 'Show password'}
                  >
                    {showPasswordText ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {passwordError && (
                <div className="flex items-center gap-1.5 text-xs text-[#D70015] dark:text-[#FF453A] font-medium pt-0.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{passwordError}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-[#0071E3] hover:bg-[#0077ED] dark:bg-[#0A84FF] dark:hover:bg-[#409CFF] rounded-full transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <span>Unlock Studio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>

            <div className="pt-2 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-center gap-2 text-[11px] text-[#86868B]">
              <span>{studentProfile.fullName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{prospects.length} Target Companies</span>
            </div>
          </motion.div>
        </div>

        {/* Bottom Quiet Apple Caption */}
        <div className="text-center text-[11px] text-[#86868B]">
          <span>Off-Campus Placement &amp; Conversion Operating System</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col apple-studio-canvas text-[#1D1D1F] dark:text-[#F5F5F7] transition-colors duration-200">
      {/* Top Bar Contract: Strictly 3 zones separated by gap-8 with Apple Frosted Glass Vibrancy */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-8 px-6 py-3 bg-white/80 dark:bg-[#1C1C1E]/80 apple-vibrancy-bar border-b border-black/[0.08] dark:border-white/[0.1]">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setActiveTab('drafts');
          }}
          className="text-[17px] font-semibold tracking-[-0.022em] text-[#1D1D1F] dark:text-[#F5F5F7] font-display whitespace-nowrap shrink-0"
        >
          Off-Campus Mail Studio
        </a>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav className="flex items-center gap-7 text-xs font-medium text-[#86868B] overflow-x-auto">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative py-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-[#1D1D1F] dark:text-[#F5F5F7] font-semibold'
                    : 'hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]'
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <motion.div
                    layoutId="activeNavIndicator"
                    transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#0071E3] dark:bg-[#0A84FF] rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => {
              syncProspectsToDrafts(prospects, true);
              setActiveTab('drafts');
            }}
            className="px-4 py-1.5 text-xs font-medium text-white bg-[#0071E3] hover:bg-[#0077ED] dark:bg-[#0A84FF] dark:hover:bg-[#409CFF] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Sync Sheet to Drafts
          </button>
        </div>
      </header>

      {/* Secondary Apple Control Bar: Role Track Switcher + Studio Dock + Gmail Auth */}
      <div className="bg-white/75 dark:bg-[#1C1C1E]/75 apple-vibrancy-bar border-b border-black/[0.06] dark:border-white/[0.08] px-6 py-2.5">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4">
          {/* Left: Student Applicant Identity, Apple Segmented Role Track Switcher & Studio Dock */}
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#86868B]">
            <span className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              {studentProfile.fullName}
            </span>
            <span aria-hidden="true">·</span>

            {/* Apple Segmented Role Track Switcher */}
            <div
              className="inline-flex flex-wrap items-center gap-0.5 p-0.5 bg-[#E8E8ED] dark:bg-[#2C2C2E] rounded-[9px]"
              role="group"
              aria-label="Student Role Track Switcher"
            >
              {STUDENT_ROLE_TRACKS.map((track) => {
                const isSelectedTrack = activeTrackId === track.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => handleSelectRoleTrack(track.id)}
                    className={`px-2.5 py-0.5 text-[11px] font-medium rounded-[7px] transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelectedTrack
                        ? 'bg-white dark:bg-[#3A3A3C] text-[#1D1D1F] dark:text-[#F5F5F7] shadow-2xs font-semibold'
                        : 'text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]'
                    }`}
                    title={`Switch active Resume & Competency Track to ${track.label}`}
                  >
                    {track.shortTag}
                  </button>
                );
              })}
            </div>

            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() =>
                triggerCopy('top-resume', studentProfile.resumeUrl, 'Resume URL')
              }
              className="text-[#0071E3] dark:text-[#0A84FF] hover:underline font-medium inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
              title="Copy your active track's Resume link"
            >
              <Link2 className="w-3 h-3" />
              <span>{copiedKey === 'top-resume' ? 'Copied Resume' : 'Copy Resume'}</span>
            </button>
            <span aria-hidden="true">·</span>

            {/* Apple Grouped Toolbar Controls */}
            <div className="inline-flex flex-wrap items-center gap-1 p-0.5 bg-[#E8E8ED] dark:bg-[#2C2C2E] rounded-[9px]">
              <button
                type="button"
                onClick={() => setShowProfileDrawer((prev) => !prev)}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-[7px] inline-flex items-center gap-1 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  showProfileDrawer
                    ? 'bg-white dark:bg-[#3A3A3C] text-[#1D1D1F] dark:text-white shadow-2xs font-semibold'
                    : 'text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-white/60 dark:hover:bg-[#3A3A3C]/60'
                }`}
              >
                <span>{showProfileDrawer ? 'Close Vault' : 'Resume Vault'}</span>
                {showProfileDrawer ? (
                  <ChevronUp className="w-3 h-3" />
                ) : (
                  <ChevronDown className="w-3 h-3" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setShowPlaybookModal((prev) => !prev)}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-[7px] inline-flex items-center gap-1 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  showPlaybookModal
                    ? 'bg-white dark:bg-[#3A3A3C] text-[#0071E3] dark:text-[#0A84FF] shadow-2xs font-semibold'
                    : 'text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-white/60 dark:hover:bg-[#3A3A3C]/60'
                }`}
                title="Open MBA & Off-Campus Placement Coach Playbook"
              >
                <Briefcase className="w-3 h-3" />
                <span>Playbook</span>
              </button>
              <button
                type="button"
                onClick={() => setShowSprintModal(true)}
                className="px-2.5 py-1 text-[11px] font-medium rounded-[7px] inline-flex items-center gap-1 transition-all whitespace-nowrap shrink-0 cursor-pointer text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-white/60 dark:hover:bg-[#3A3A3C]/60"
                title="Daily Placement Sprint & Rule of 5 Tracker"
              >
                <Clock className="w-3 h-3 text-[#0071E3] dark:text-[#0A84FF]" />
                <span className="font-mono tabular-nums">
                  Sprint · {placementSprint.currentStreakDays}d
                </span>
              </button>
              <button
                type="button"
                onClick={() => setShowMockDrillModal(true)}
                className="px-2.5 py-1 text-[11px] font-medium rounded-[7px] inline-flex items-center gap-1 transition-all whitespace-nowrap shrink-0 cursor-pointer text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-white/60 dark:hover:bg-[#3A3A3C]/60"
                title="Mock Interview Practice & Rubric Scorer"
              >
                <Keyboard className="w-3 h-3 text-[#86868B]" />
                <span>Mock Drill</span>
              </button>
              <button
                type="button"
                onClick={() => setShowCompensationCalcModal(true)}
                className="px-2.5 py-1 text-[11px] font-medium rounded-[7px] inline-flex items-center gap-1 transition-all whitespace-nowrap shrink-0 cursor-pointer text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-white/60 dark:hover:bg-[#3A3A3C]/60"
                title="Salary & Stipend Benchmark Intelligence Calculator"
              >
                <SlidersHorizontal className="w-3 h-3 text-[#86868B]" />
                <span>Salary Benchmark</span>
              </button>
              {selectedDraftProspect && (
                <button
                  type="button"
                  onClick={() => setShowCheatSheetModal(true)}
                  className="px-2.5 py-1 text-[11px] font-medium rounded-[7px] inline-flex items-center gap-1 transition-all whitespace-nowrap shrink-0 cursor-pointer text-[#0071E3] dark:text-[#0A84FF] hover:bg-white/60 dark:hover:bg-[#3A3A3C]/60"
                  title={`Open 10-Min Pre-Interview Cheat Sheet for ${selectedDraftProspect.company}`}
                >
                  <FileText className="w-3 h-3" />
                  <span>{selectedDraftProspect.company} Brief</span>
                </button>
              )}
            </div>
          </div>

          {/* Right: Tabular Outreach Score + Google / Gmail Auth Connection + Command Bar + Lock + Theme Switcher */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            {/* Clean Unboxed Tabular Outreach Score Readout */}
            <div
              className="text-[11px] font-mono tabular-nums text-[#86868B] inline-flex items-center gap-1.5 px-2 py-0.5"
              title="Outreach Momentum Score — earned by approving pitches, saving drafts to Gmail, scheduling 7d follow-ups, and receiving company replies"
            >
              <span className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                {counts.xpPoints} XP
              </span>
              {counts.replied > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#248A3D] dark:text-[#30D158] font-semibold">
                    {counts.replied} Replied
                  </span>
                </>
              )}
            </div>

            {/* Google Sign-In or Connected Gmail Account Status */}
            {needsAuth || !gmailToken ? (
              <GoogleSignInButton
                onClick={handleGoogleLogin}
                isLoading={isLoggingIn}
                label="Sign in with Google"
              />
            ) : (
              <div className="flex items-center gap-2 text-xs text-[#1D1D1F] dark:text-[#F5F5F7] bg-white dark:bg-[#2C2C2E] border border-black/[0.08] dark:border-white/[0.12] rounded-full px-3 py-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#34C759] shrink-0" />
                <span className="font-mono text-[11px] truncate max-w-[165px]">
                  {gmailUser?.email || 'Gmail Connected'}
                </span>
                <button
                  type="button"
                  onClick={handleGoogleLogout}
                  className="text-[#86868B] hover:text-[#D70015] dark:hover:text-[#FF453A] inline-flex items-center gap-1 ml-1 cursor-pointer"
                  title="Disconnect Gmail account"
                >
                  <LogOut className="w-3 h-3" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setShowCommandPalette(true);
                setCommandQuery('');
              }}
              className="px-2.5 py-1 text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F7] bg-[#E8E8ED] dark:bg-[#2C2C2E] hover:bg-[#D2D2D7] dark:hover:bg-[#3A3A3C] rounded-full inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="Open Command Palette (⌘K / Ctrl+K)"
            >
              <Command className="w-3 h-3 text-[#86868B]" />
              <span>⌘K</span>
            </button>

            <button
              type="button"
              onClick={handleLockApp}
              className="px-2.5 py-1 text-xs font-medium text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7] bg-[#E8E8ED] dark:bg-[#2C2C2E] hover:bg-[#D2D2D7] dark:hover:bg-[#3A3A3C] rounded-full inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="Lock Studio (Require Password)"
            >
              <Lock className="w-3 h-3" />
              <span>Lock</span>
            </button>

            {/* Apple Segmented Light / Dark Mode Switch */}
            <div
              className="flex items-center gap-0.5 p-0.5 bg-[#E8E8ED] dark:bg-[#2C2C2E] rounded-[8px]"
              role="group"
              aria-label="Theme Mode Toggle"
            >
              <button
                type="button"
                onClick={() => setIsDarkMode(false)}
                className={`px-2 py-1 text-xs font-medium rounded-[6px] inline-flex items-center gap-1 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  !isDarkMode
                    ? 'bg-white text-[#1D1D1F] shadow-2xs font-semibold'
                    : 'text-[#86868B] hover:text-[#F5F5F7]'
                }`}
                title="Switch to Daylight Mode (⌘/Ctrl + Shift + L)"
              >
                <Sun className="w-3 h-3" />
                <span>Light</span>
              </button>
              <button
                type="button"
                onClick={() => setIsDarkMode(true)}
                className={`px-2 py-1 text-xs font-medium rounded-[6px] inline-flex items-center gap-1 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  isDarkMode
                    ? 'bg-[#3A3A3C] text-[#F5F5F7] shadow-2xs font-semibold'
                    : 'text-[#86868B] hover:text-[#1D1D1F]'
                }`}
                title="Switch to Dark Mode (⌘/Ctrl + Shift + L)"
              >
                <Moon className="w-3 h-3" />
                <span>Dark</span>
              </button>
            </div>
          </div>
        </div>

        {/* Subtle Apple Activity Toast */}
        <AnimatePresence>
          {celebrationBadge && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="max-w-[1440px] mx-auto mt-2 flex justify-end"
            >
              <div className="px-3 py-1 rounded-full bg-[#1D1D1F] dark:bg-[#2C2C2E] text-white text-xs font-medium border border-black/[0.08] dark:border-white/[0.12] inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#34C759]" />
                <span>{celebrationBadge}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Collapsible MBA & Off-Campus Placement Director Playbook Drawer */}
        <AnimatePresence>
          {showPlaybookModal && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="max-w-[1440px] mx-auto mt-3 pt-3 border-t border-black/[0.06] dark:border-white/[0.08] overflow-hidden"
            >
              <div className="bg-white dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.1] rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0071E3] dark:text-[#0A84FF]">
                      Placement Director’s Off-Campus Framework
                    </span>
                    <h2 className="text-base font-semibold text-[#1D1D1F] dark:text-white mt-0.5">
                      4 High-Conversion Levers for MBA &amp; Off-Campus Internships / Jobs
                    </h2>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        handleSelectPresetPack('pack-mba-leadership');
                        handleSelectRoleTrack('track-mba-pm');
                        setActiveTab('drafts');
                        setShowPlaybookModal(false);
                      }}
                      className="px-3.5 py-1.5 text-xs font-medium text-white bg-[#0071E3] hover:bg-[#0077ED] dark:bg-[#0A84FF] rounded-full transition-colors cursor-pointer"
                    >
                      Load MBA PM &amp; Strategy Cohort
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleSelectPresetPack('pack-mba-vc-ib');
                        handleSelectRoleTrack('track-mba-finance');
                        setActiveTab('drafts');
                        setShowPlaybookModal(false);
                      }}
                      className="px-3.5 py-1.5 text-xs font-medium text-[#1D1D1F] dark:text-white bg-[#E8E8ED] dark:bg-[#2C2C2E] hover:bg-[#D2D2D7] dark:hover:bg-[#3A3A3C] rounded-full transition-colors cursor-pointer"
                    >
                      Load MBA VC, PE &amp; IB Cohort
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleSelectPresetPack('pack-mba-fmcg-genman');
                        handleSelectRoleTrack('track-mba-marketing');
                        setActiveTab('drafts');
                        setShowPlaybookModal(false);
                      }}
                      className="px-3.5 py-1.5 text-xs font-medium text-[#1D1D1F] dark:text-white bg-[#E8E8ED] dark:bg-[#2C2C2E] hover:bg-[#D2D2D7] dark:hover:bg-[#3A3A3C] rounded-full transition-colors cursor-pointer"
                    >
                      Load MBA FMCG &amp; Brand Cohort
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowPlaybookModal(false)}
                      className="px-3 py-1.5 text-xs font-medium text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-[#F5F5F7] dark:bg-[#2C2C2E]/60 border border-black/[0.06] dark:border-white/[0.08] space-y-1.5">
                    <div className="font-semibold text-[#1D1D1F] dark:text-white">
                      1. 12-Min Alumni Coffee Chats
                    </div>
                    <p className="text-[#86868B] leading-relaxed">
                      Never ask a Senior Partner or VP for a job on Touch 1. Ask for a <strong className="text-[#1D1D1F] dark:text-[#F5F5F7]">12-minute informational coffee chat</strong> with 3 prepared questions to build an internal champion before shortlist season.
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#F5F5F7] dark:bg-[#2C2C2E]/60 border border-black/[0.06] dark:border-white/[0.08] space-y-1.5">
                    <div className="font-semibold text-[#1D1D1F] dark:text-white">
                      2. Case Tear-Downs &gt; Generic CVs
                    </div>
                    <p className="text-[#86868B] leading-relaxed">
                      Attach a 3-slide <strong className="text-[#1D1D1F] dark:text-[#F5F5F7]">Product Tear-Down, GTM Memo, Valuation Model, or Category P&amp;L Audit</strong> tailored to their company so you bypass standard HR screening.
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#F5F5F7] dark:bg-[#2C2C2E]/60 border border-black/[0.06] dark:border-white/[0.08] space-y-1.5">
                    <div className="font-semibold text-[#1D1D1F] dark:text-white">
                      3. The 7-Day Value-Add Bump
                    </div>
                    <p className="text-[#86868B] leading-relaxed">
                      60% of executive &amp; founder replies come on the <strong className="text-[#1D1D1F] dark:text-[#F5F5F7]">Day-7 follow-up</strong>. Schedule a 7d reminder on every sent pitch and bump the thread with a new metric or case insight.
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#F5F5F7] dark:bg-[#2C2C2E]/60 border border-black/[0.06] dark:border-white/[0.08] space-y-1.5">
                    <div className="font-semibold text-[#1D1D1F] dark:text-white">
                      4. Automated Reply Triage
                    </div>
                    <p className="text-[#86868B] leading-relaxed">
                      Use <strong className="text-[#1D1D1F] dark:text-[#F5F5F7]">Follow-Up Mode + Gmail Reply Scan</strong> to automatically detect when a company replies, stop follow-up reminders, and move active threads to the top of your queue.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Auth Error Notice if any */}
        {gmailAuthError && (
          <div className="max-w-[1440px] mx-auto mt-2 px-3.5 py-2 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/80 rounded-xl flex items-center justify-between gap-3 text-xs text-red-700 dark:text-red-300">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{gmailAuthError}</span>
            </div>
            <button
              type="button"
              onClick={() => setGmailAuthError(null)}
              className="text-xs font-semibold underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Collapsible Student Profile & Multi-Resume Vault Editor */}
        {showProfileDrawer && (
          <div className="max-w-[1440px] mx-auto mt-3 pt-3 border-t border-black/[0.06] dark:border-white/[0.08]">
            <div className="bg-white dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.1] rounded-2xl p-5 space-y-4 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-xs font-semibold text-[#1D1D1F] dark:text-white">
                    Student Applicant Vault &amp; Global Merge Variables
                  </h2>
                  <p className="text-[11px] text-[#86868B] mt-0.5">
                    Variables like{' '}
                    <span className="font-mono text-[#0071E3] dark:text-[#0A84FF]">
                      {'{{ResumeLink}}'}
                    </span>
                    ,{' '}
                    <span className="font-mono text-[#0071E3] dark:text-[#0A84FF]">
                      {'{{GithubLink}}'}
                    </span>
                    , and{' '}
                    <span className="font-mono text-[#0071E3] dark:text-[#0A84FF]">
                      {'{{MyHighlight}}'}
                    </span>{' '}
                    automatically populate every cold email and referral request.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSenderIdentity(`${studentProfile.fullName} <${studentProfile.email}>`);
                    syncProspectsToDrafts(prospects, false, true, studentProfile);
                    setShowProfileDrawer(false);
                  }}
                  className="px-4 py-1.5 text-xs font-medium text-white bg-[#0071E3] hover:bg-[#0077ED] dark:bg-[#0A84FF] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Apply Profile to All Drafts
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="block text-[11px] font-medium text-[#86868B] mb-1">
                    Full Name ({'{{MyName}}'})
                  </label>
                  <input
                    type="text"
                    value={studentProfile.fullName}
                    onChange={(e) =>
                      setStudentProfile((p) => ({ ...p, fullName: e.target.value }))
                    }
                    className="w-full px-3 py-1.5 bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white border border-black/[0.08] dark:border-white/[0.1] rounded-lg focus:outline-none focus:border-[#0071E3]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#86868B] mb-1">
                    B-School &amp; Batch ({'{{MyUniversity}}'})
                  </label>
                  <input
                    type="text"
                    value={studentProfile.university}
                    onChange={(e) =>
                      setStudentProfile((p) => ({ ...p, university: e.target.value }))
                    }
                    className="w-full px-3 py-1.5 bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white border border-black/[0.08] dark:border-white/[0.1] rounded-lg focus:outline-none focus:border-[#0071E3]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#86868B] mb-1">
                    B-School / Case / Academic Highlight ({'{{MyHighlight}}'})
                  </label>
                  <input
                    type="text"
                    value={studentProfile.academicHighlight}
                    onChange={(e) =>
                      setStudentProfile((p) => ({
                        ...p,
                        academicHighlight: e.target.value
                      }))
                    }
                    className="w-full px-3 py-1.5 bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white border border-black/[0.08] dark:border-white/[0.1] rounded-lg focus:outline-none focus:border-[#0071E3]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#86868B] mb-1">
                    Core MBA Competencies ({'{{MySkills}}'})
                  </label>
                  <input
                    type="text"
                    value={studentProfile.topSkills}
                    onChange={(e) =>
                      setStudentProfile((p) => ({ ...p, topSkills: e.target.value }))
                    }
                    className="w-full px-3 py-1.5 bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white border border-black/[0.08] dark:border-white/[0.1] rounded-lg focus:outline-none focus:border-[#0071E3]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-medium text-[#86868B] mb-1">
                    Google Drive / Hosted 1-Page MBA CV Link ({'{{ResumeLink}}'})
                  </label>
                  <input
                    type="url"
                    value={studentProfile.resumeUrl}
                    onChange={(e) =>
                      setStudentProfile((p) => ({ ...p, resumeUrl: e.target.value }))
                    }
                    className="w-full px-3 py-1.5 font-mono bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white border border-black/[0.08] dark:border-white/[0.1] rounded-lg focus:outline-none focus:border-[#0071E3]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#86868B] mb-1">
                    Case Deck &amp; Financial Model Vault URL ({'{{GithubLink}}'})
                  </label>
                  <input
                    type="url"
                    value={studentProfile.githubUrl}
                    onChange={(e) =>
                      setStudentProfile((p) => ({ ...p, githubUrl: e.target.value }))
                    }
                    className="w-full px-3 py-1.5 font-mono bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white border border-black/[0.08] dark:border-white/[0.1] rounded-lg focus:outline-none focus:border-[#0071E3]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#86868B] mb-1">
                    LinkedIn Profile URL ({'{{PortfolioLink}}'})
                  </label>
                  <input
                    type="url"
                    value={studentProfile.portfolioUrl}
                    onChange={(e) =>
                      setStudentProfile((p) => ({ ...p, portfolioUrl: e.target.value }))
                    }
                    className="w-full px-3 py-1.5 font-mono bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white border border-black/[0.08] dark:border-white/[0.1] rounded-lg focus:outline-none focus:border-[#0071E3]"
                  />
                </div>
              </div>

              {/* Multi-Version Resume Slot Manager with ATS Keywords */}
              <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08] space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-semibold text-[#1D1D1F] dark:text-white flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-[#0071E3] dark:text-[#0A84FF]" />
                    <span>Multi-Version Hosted Resume Vault ({resumeVaultSlots.length} Target Tracks)</span>
                  </div>
                  <span className="text-[11px] text-[#86868B]">
                    Active track: <strong className="text-[#0071E3] dark:text-[#0A84FF]">{STUDENT_ROLE_TRACKS.find(t => t.id === activeTrackId)?.label}</strong>
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
                  {resumeVaultSlots.map((slot) => {
                    const isActive = studentProfile.resumeUrl === slot.primaryHostedUrl;
                    return (
                      <div
                        key={slot.id}
                        className={`p-3 rounded-xl border transition-all ${
                          isActive
                            ? 'bg-[#0071E3]/[0.06] dark:bg-[#0A84FF]/[0.12] border-[#0071E3]/40 shadow-2xs'
                            : 'bg-[#F5F5F7] dark:bg-[#2C2C2E]/60 border-black/[0.06] dark:border-white/[0.08]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 mb-1.5">
                          <span className="font-semibold text-[#1D1D1F] dark:text-white truncate">
                            {slot.trackLabel}
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-[#86868B] shrink-0">
                            {slot.targetRoleBadge}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#86868B] mb-2 font-mono truncate">
                          {slot.primaryHostedUrl.split('/').pop()}
                        </div>
                        <div className="flex flex-wrap gap-1 mb-2.5">
                          {slot.extractedSkills.slice(0, 3).map((sk, i) => (
                            <span
                              key={i}
                              className="text-[10px] px-1.5 py-0.2 rounded-xs bg-white dark:bg-[#1C1C1E] text-[#1D1D1F] dark:text-[#F5F5F7] border border-black/[0.06] dark:border-white/[0.08]"
                            >
                              {sk}
                            </span>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setStudentProfile((p) => ({
                              ...p,
                              resumeUrl: slot.primaryHostedUrl,
                              topSkills: slot.extractedSkills.join(', ')
                            }));
                            triggerCelebration(`+25 XP · Switched CV to ${slot.trackLabel}`);
                            showToast(`Active CV link switched to ${slot.trackLabel}`);
                          }}
                          className={`w-full py-1 text-[11px] font-medium rounded-lg transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-[#0071E3] text-white font-semibold'
                              : 'bg-white dark:bg-[#3A3A3C] text-[#1D1D1F] dark:text-white hover:bg-[#E8E8ED]'
                          }`}
                        >
                          {isActive ? 'Active Resume' : 'Use This Resume'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* PDF Resume Attachment & Workspace Backup / Reset Bar inside Resume Vault */}
              <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08] flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
                <div className="flex flex-wrap items-center gap-2.5">
                  <label className="px-3 py-1.5 font-medium text-white bg-[#0071E3] hover:bg-[#0077ED] dark:bg-[#0A84FF] rounded-full inline-flex items-center gap-1.5 cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    <span>
                      {studentProfile.resumePdfName
                        ? `Replace PDF (${studentProfile.resumePdfName} · ${studentProfile.resumePdfSizeKb || 42} KB)`
                        : 'Attach 1-Page Resume (.PDF / .TXT) for Gmail Drafts'}
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.txt"
                      onChange={handleResumeFileUpload}
                      className="hidden"
                    />
                  </label>

                  {studentProfile.resumePdfName && (
                    <button
                      type="button"
                      onClick={() => {
                        setStudentProfile((prev) => ({
                          ...prev,
                          resumePdfName: undefined,
                          resumePdfBase64: undefined,
                          resumePdfSizeKb: undefined
                        }));
                        showToast('Removed attached PDF file from profile');
                      }}
                      className="text-[#86868B] hover:text-[#D70015] dark:hover:text-[#FF453A] font-medium cursor-pointer"
                    >
                      Remove PDF
                    </button>
                  )}
                  <span className="text-[11px] text-[#86868B]">
                    When attached, saving any draft to Gmail automatically bundles your PDF via MIME &amp; extracts skills.
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExportWorkspaceJson}
                    className="px-3 py-1 font-medium text-[#1D1D1F] dark:text-white bg-[#F5F5F7] dark:bg-[#2C2C2E] hover:bg-[#E8E8ED] border border-black/[0.08] dark:border-white/[0.1] rounded-full inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Download className="w-3 h-3" />
                    <span>Backup JSON</span>
                  </button>
                  <label className="px-3 py-1 font-medium text-[#1D1D1F] dark:text-white bg-[#F5F5F7] dark:bg-[#2C2C2E] hover:bg-[#E8E8ED] border border-black/[0.08] dark:border-white/[0.1] rounded-full inline-flex items-center gap-1 cursor-pointer">
                    <Upload className="w-3 h-3" />
                    <span>Restore JSON</span>
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleImportWorkspaceJson}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={handleResetWorkspaceToDemo}
                    className="px-3 py-1 font-medium text-[#86868B] hover:text-[#D70015] dark:hover:text-[#FF453A] cursor-pointer"
                    title="Reset workspace to default demo companies and templates"
                  >
                    Reset Demo Data
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Apple Toast Pill Notification with 1-Click Undo */}
      <AnimatePresence>
        {toastBanner && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.16 }}
            className="fixed bottom-5 right-6 z-40 bg-[#1D1D1F]/95 dark:bg-[#2C2C2E]/95 backdrop-blur-md text-white text-xs font-medium px-4 py-2.5 rounded-full border border-white/[0.12] flex items-center gap-3 shadow-lg"
          >
            <Check className="w-3.5 h-3.5 text-[#34C759] shrink-0" />
            <span>{toastBanner}</span>
            {undoSnapshot && (
              <button
                type="button"
                onClick={handleTriggerUndo}
                className="px-2.5 py-0.5 text-[11px] font-semibold bg-white/15 hover:bg-white/25 text-white rounded-full transition-colors cursor-pointer"
              >
                Undo
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-6 py-7">
        {/* VIEW 1: OFF-CAMPUS TARGET SHEET DATA SOURCE */}
        {activeTab === 'sheet' && (
          <div className="space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-black/[0.08] dark:border-white/[0.1]">
              <div>
                <h1 className="text-2xl font-bold text-[#1D1D1F] dark:text-white tracking-[-0.024em]">
                  01. MBA Off-Campus Placement &amp; Summer Internship Target Sheet
                </h1>
                <p className="text-sm text-[#86868B] mt-1 max-w-2xl">
                  Connect your Google Sheet of Consulting Partners, VPs of Product, IB/PE/VC Principals, Brand GMs, and B-School Alumni. Every column maps to a personalization variable.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowPasteModal(true)}
                  className="px-4 py-2 text-xs font-medium text-[#1D1D1F] dark:text-white bg-white dark:bg-[#1C1C1E] border border-black/[0.12] dark:border-white/[0.14] rounded-full hover:bg-[#F5F5F7] dark:hover:bg-[#2C2C2E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Paste Rows from Google Sheet
                </button>
                <label className="px-4 py-2 text-xs font-medium text-[#1D1D1F] dark:text-white bg-white dark:bg-[#1C1C1E] border border-black/[0.12] dark:border-white/[0.14] rounded-full hover:bg-[#F5F5F7] dark:hover:bg-[#2C2C2E] transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Tracker CSV</span>
                  <input
                    type="file"
                    accept=".csv,.tsv,.txt"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={handleAddProspectRow}
                  className="px-4 py-2 text-xs font-medium text-white bg-[#0071E3] hover:bg-[#0077ED] dark:bg-[#0A84FF] rounded-full transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Target Company Row</span>
                </button>
              </div>
            </div>

            {/* Curated Off-Campus Starter Packs */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
              {OFF_CAMPUS_PRESET_PACKS.map((pack) => {
                const isSelectedPack = activePackId === pack.id;
                return (
                  <button
                    key={pack.id}
                    type="button"
                    onClick={() => handleSelectPresetPack(pack.id)}
                    className={`text-left p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                      isSelectedPack
                        ? 'bg-white dark:bg-[#1C1C1E] border-[#0071E3] dark:border-[#0A84FF] ring-1 ring-[#0071E3]/30'
                        : 'bg-white dark:bg-[#1C1C1E] border-black/[0.08] dark:border-white/[0.1] hover:border-black/[0.18] dark:hover:border-white/[0.22]'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[11px] text-[#86868B]">
                        <span className="font-semibold text-[#0071E3] dark:text-[#0A84FF]">
                          {pack.badge}
                        </span>
                        <span className="font-mono tabular-nums">{pack.rows.length} targets</span>
                      </div>
                      <div className="text-sm font-semibold text-[#1D1D1F] dark:text-white">
                        {pack.name}
                      </div>
                      <p className="text-xs text-[#86868B] leading-relaxed">
                        {pack.description}
                      </p>
                    </div>
                    <div className="text-xs font-medium text-[#0071E3] dark:text-[#0A84FF] inline-flex items-center gap-1">
                      <span>{isSelectedPack ? 'Active Target Sheet' : 'Load Target Sheet'}</span>
                      <ArrowRight className="w-3 h-3" />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Google Sheet URL Connector Bar */}
            <div className="bg-white dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.1] rounded-2xl p-5">
              <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
                <div className="flex-1">
                  <label
                    htmlFor="google-sheet-url"
                    className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F7] mb-1.5"
                  >
                    Live Google Sheet URL (Anyone with link can view)
                  </label>
                  <input
                    id="google-sheet-url"
                    type="url"
                    value={sheetUrlInput}
                    onChange={(e) => setSheetUrlInput(e.target.value)}
                    placeholder="https://docs.google.com/spreadsheets/d/your-placement-tracker-id/edit#gid=0"
                    className="w-full px-3.5 py-2 text-xs font-mono bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white border border-black/[0.08] dark:border-white/[0.1] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
                  />
                </div>
                <div className="flex items-center gap-2 md:pt-6">
                  <button
                    type="button"
                    onClick={handleFetchGoogleSheet}
                    disabled={isSyncingSheet}
                    className="px-4 py-2 text-xs font-medium text-white bg-[#0071E3] rounded-full hover:bg-[#0077ED] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSyncingSheet ? 'animate-spin' : ''}`} />
                    <span>{isSyncingSheet ? 'Fetching Sheet...' : 'Pull from Google Sheet'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      syncProspectsToDrafts(prospects, false, true);
                      setActiveTab('drafts');
                    }}
                    className="px-4 py-2 text-xs font-medium text-[#1D1D1F] dark:text-white bg-[#E8E8ED] dark:bg-[#2C2C2E] rounded-full hover:bg-[#D2D2D7] dark:hover:bg-[#3A3A3C] transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Generate All {prospects.length} Pitches</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {sheetImportMessage && (
                <div
                  className={`mt-3 text-xs flex items-center gap-2 ${
                    sheetImportMessage.type === 'error'
                      ? 'text-red-600 dark:text-red-400'
                      : 'text-[#34C759] dark:text-[#30D158]'
                  }`}
                >
                  {sheetImportMessage.type === 'error' ? (
                    <AlertCircle className="w-4 h-4 shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  )}
                  <span>{sheetImportMessage.text}</span>
                </div>
              )}
            </div>

            {/* High-Density Editable Off-Campus Target Grid */}
            <div className="bg-white dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.1] rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-black/[0.08] dark:border-white/[0.1] bg-[#F5F5F7]/70 dark:bg-[#2C2C2E]/50 text-[11px] font-semibold text-[#86868B]">
                      <th className="py-2.5 px-3 w-10 text-center font-mono">#</th>
                      <th className="py-2.5 px-3 min-w-[140px]">Outreach Type</th>
                      <th className="py-2.5 px-3 min-w-[135px]">Company ({'{{Company}}'})</th>
                      <th className="py-2.5 px-3 min-w-[110px]">First Name ({'{{FirstName}}'})</th>
                      <th className="py-2.5 px-3 min-w-[195px]">Email ({'{{Email}}'})</th>
                      <th className="py-2.5 px-3 min-w-[175px]">Contact Title ({'{{ContactTitle}}'})</th>
                      <th className="py-2.5 px-3 min-w-[190px]">Target Role ({'{{TargetRole}}'})</th>
                      <th className="py-2.5 px-3 min-w-[125px]">Job ID / Req ({'{{JobId}}'})</th>
                      <th className="py-2.5 px-3 min-w-[250px]">
                        Company Strategic Hook ({'{{CompanyHook}}'})
                      </th>
                      <th className="py-2.5 px-3 min-w-[260px]">
                        Your Case Tear-Down / Proof ({'{{MatchedProject}}'})
                      </th>
                      <th className="py-2.5 px-3 min-w-[210px]">
                        B-School Alumni / Personal Note ({'{{CustomHook}}'})
                      </th>
                      <th className="py-2.5 px-3 w-12 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/[0.06] dark:divide-white/[0.08] text-xs">
                    {prospects.map((row, index) => (
                      <tr
                        key={row.id}
                        className="hover:bg-[#F5F5F7]/60 dark:hover:bg-[#2C2C2E]/40 transition-colors"
                      >
                        <td className="py-2 px-3 text-center font-mono tabular-nums text-[#86868B]">
                          {index + 1}
                        </td>
                        <td className="py-1.5 px-2">
                          <select
                            aria-label="Outreach type"
                            value={row.outreachType}
                            onChange={(e) =>
                              handleUpdateProspectCell(
                                row.id,
                                'outreachType',
                                e.target.value as OutreachCategory,
                                true
                              )
                            }
                            className="w-full px-2 py-1 text-xs font-medium bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#0071E3] dark:text-[#0A84FF] border border-black/[0.08] dark:border-white/[0.1] rounded-lg focus:outline-none focus:border-[#0071E3]"
                          >
                            {Object.entries(OUTREACH_CATEGORY_LABELS).map(([key, label]) => (
                              <option key={key} value={key}>
                                {label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-1.5 px-2">
                          <input
                            type="text"
                            value={row.company}
                            onChange={(e) =>
                              handleUpdateProspectCell(row.id, 'company', e.target.value, true)
                            }
                            className="w-full px-2 py-1 text-xs text-[#1D1D1F] dark:text-white bg-transparent border border-transparent hover:border-black/[0.12] dark:hover:border-white/[0.15] focus:border-[#0071E3] focus:bg-white dark:focus:bg-[#2C2C2E] rounded-lg focus:outline-none font-semibold"
                          />
                        </td>
                        <td className="py-1.5 px-2">
                          <input
                            type="text"
                            value={row.firstName}
                            onChange={(e) =>
                              handleUpdateProspectCell(row.id, 'firstName', e.target.value, true)
                            }
                            className="w-full px-2 py-1 text-xs bg-transparent border border-transparent hover:border-black/[0.12] dark:hover:border-white/[0.15] focus:border-[#0071E3] focus:bg-white dark:focus:bg-[#2C2C2E] rounded-lg focus:outline-none font-medium text-[#1D1D1F] dark:text-white"
                          />
                        </td>
                        <td className="py-1.5 px-2">
                          <input
                            type="email"
                            value={row.email}
                            onChange={(e) =>
                              handleUpdateProspectCell(row.id, 'email', e.target.value, true)
                            }
                            className="w-full px-2 py-1 font-mono text-xs text-[#1D1D1F] dark:text-white bg-transparent border border-transparent hover:border-black/[0.12] dark:hover:border-white/[0.15] focus:border-[#0071E3] focus:bg-white dark:focus:bg-[#2C2C2E] rounded-lg focus:outline-none"
                          />
                        </td>
                        <td className="py-1.5 px-2">
                          <input
                            type="text"
                            value={row.contactTitle}
                            onChange={(e) =>
                              handleUpdateProspectCell(
                                row.id,
                                'contactTitle',
                                e.target.value,
                                true
                              )
                            }
                            className="w-full px-2 py-1 text-xs bg-transparent border border-transparent hover:border-black/[0.12] dark:hover:border-white/[0.15] focus:border-[#0071E3] focus:bg-white dark:focus:bg-[#2C2C2E] rounded-lg focus:outline-none text-[#86868B] dark:text-[#A1A1A6]"
                          />
                        </td>
                        <td className="py-1.5 px-2">
                          <input
                            type="text"
                            value={row.role}
                            onChange={(e) =>
                              handleUpdateProspectCell(row.id, 'role', e.target.value, true)
                            }
                            className="w-full px-2 py-1 text-xs bg-transparent border border-transparent hover:border-black/[0.12] dark:hover:border-white/[0.15] focus:border-[#0071E3] focus:bg-white dark:focus:bg-[#2C2C2E] rounded-lg focus:outline-none font-medium text-[#1D1D1F] dark:text-[#F5F5F7]"
                          />
                        </td>
                        <td className="py-1.5 px-2">
                          <input
                            type="text"
                            value={row.jobId}
                            onChange={(e) =>
                              handleUpdateProspectCell(row.id, 'jobId', e.target.value, true)
                            }
                            className="w-full px-2 py-1 font-mono text-xs bg-transparent border border-transparent hover:border-black/[0.12] dark:hover:border-white/[0.15] focus:border-[#0071E3] focus:bg-white dark:focus:bg-[#2C2C2E] rounded-lg focus:outline-none text-[#86868B]"
                          />
                        </td>
                        <td className="py-1.5 px-2">
                          <input
                            type="text"
                            value={row.observation}
                            onChange={(e) =>
                              handleUpdateProspectCell(row.id, 'observation', e.target.value, true)
                            }
                            className="w-full px-2 py-1 text-xs bg-transparent border border-transparent hover:border-black/[0.12] dark:hover:border-white/[0.15] focus:border-[#0071E3] focus:bg-white dark:focus:bg-[#2C2C2E] rounded-lg focus:outline-none text-[#1D1D1F] dark:text-[#F5F5F7]"
                          />
                        </td>
                        <td className="py-1.5 px-2">
                          <input
                            type="text"
                            value={row.painPoint}
                            onChange={(e) =>
                              handleUpdateProspectCell(row.id, 'painPoint', e.target.value, true)
                            }
                            className="w-full px-2 py-1 text-xs bg-transparent border border-transparent hover:border-black/[0.12] dark:hover:border-white/[0.15] focus:border-[#0071E3] focus:bg-white dark:focus:bg-[#2C2C2E] rounded-lg focus:outline-none text-[#1D1D1F] dark:text-[#F5F5F7]"
                          />
                        </td>
                        <td className="py-1.5 px-2">
                          <input
                            type="text"
                            value={row.customHook}
                            onChange={(e) =>
                              handleUpdateProspectCell(row.id, 'customHook', e.target.value, true)
                            }
                            className="w-full px-2 py-1 text-xs bg-transparent border border-transparent hover:border-black/[0.12] dark:hover:border-white/[0.15] focus:border-[#0071E3] focus:bg-white dark:focus:bg-[#2C2C2E] rounded-lg focus:outline-none text-[#86868B]"
                          />
                        </td>
                        <td className="py-1.5 px-3 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmModal({
                                type: 'delete_row',
                                title: `Remove ${row.company} (${row.firstName}) from sheet?`,
                                description: `This will remove ${row.email} and delete its corresponding application draft from the review queue.`,
                                rowId: row.id
                              })
                            }
                            className="p-1 text-[#86868B] hover:text-red-600 dark:hover:text-red-400 rounded transition-colors cursor-pointer"
                            title="Delete row"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: OFF-CAMPUS PITCH & REFERRAL TEMPLATES */}
        {activeTab === 'template' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-black/[0.08] dark:border-white/[0.1]">
              <div>
                <h1 className="text-2xl font-bold text-[#1D1D1F] dark:text-white tracking-[-0.024em]">
                  02. MBA Executive Pitch, Coffee Chat &amp; Referral Templates
                </h1>
                <p className="text-sm text-[#86868B] mt-1">
                  Customize high-signal templates for MBB Consulting Partners, VPs of Product, VC/PE/IB Principals, Brand GMs, and B-School Alumni Referrals.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setConfirmModal({
                    type: 'regenerate_all',
                    title: `Apply "${activeTemplate.name}" to all ${prospects.length} drafts?`,
                    description: `This will regenerate all ${prospects.length} email drafts using "${activeTemplate.name}". Any manual edits made in the draft review queue will be overwritten.`
                  })
                }
                className="px-4 py-2 text-xs font-medium text-white bg-[#0071E3] rounded-full hover:bg-[#0077ED] transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Apply Selected Template to All {prospects.length} Drafts</span>
              </button>
            </div>

            {/* Apple Segmented Template Selector Tabs */}
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#E8E8ED] dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] rounded-xl w-fit">
              {templates.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setSelectedTemplateId(tpl.id)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-[9px] transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    tpl.id === activeTemplate.id
                      ? 'bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white shadow-xs font-semibold'
                      : 'text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white'
                  }`}
                >
                  {tpl.name}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Left 7 Cols: Template Editor + Interactive Token Resolution Ledger */}
              <div className="lg:col-span-7 bg-white dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.1] rounded-2xl p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-black/[0.06] dark:border-white/[0.08] pb-3">
                    <div>
                      <div className="text-[11px] font-semibold text-[#0071E3] dark:text-[#0A84FF]">
                        {activeTemplate.categoryLabel}
                      </div>
                      <h2 className="text-sm font-semibold text-[#1D1D1F] dark:text-white mt-0.5">
                        {activeTemplate.name}
                      </h2>
                      <p className="text-xs text-[#86868B] mt-0.5">
                        {activeTemplate.description}
                      </p>
                    </div>
                    <SlidersHorizontal className="w-4 h-4 text-[#86868B] shrink-0" />
                  </div>

                  {/* Interactive Token Resolution Ledger */}
                  {previewProspect && (
                    <div className="bg-[#F5F5F7] dark:bg-[#2C2C2E]/60 border border-black/[0.06] dark:border-white/[0.08] rounded-xl p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between text-[11px] text-[#86868B]">
                        <span className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                          Click any variable below to insert into template body
                        </span>
                        <span>
                          Previewing: {previewProspect.company} ({previewProspect.firstName})
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                        {(
                          [
                            ['FirstName', previewProspect.firstName, 'sheet'],
                            ['Company', previewProspect.company, 'sheet'],
                            ['TargetRole', previewProspect.role, 'sheet'],
                            ['JobId', previewProspect.jobId, 'sheet'],
                            ['ContactTitle', previewProspect.contactTitle, 'sheet'],
                            ['CompanyHook', previewProspect.observation, 'sheet'],
                            ['MatchedProject', previewProspect.painPoint, 'sheet'],
                            ['CustomHook', previewProspect.customHook, 'sheet'],
                            ['ResumeLink', studentProfile.resumeUrl, 'profile'],
                            ['GithubLink', studentProfile.githubUrl, 'profile'],
                            ['MyHighlight', studentProfile.academicHighlight, 'profile'],
                            ['MySkills', studentProfile.topSkills, 'profile']
                          ] as Array<[string, string, 'sheet' | 'profile']>
                        ).map(([tokenName, liveValue, src]) => (
                          <button
                            key={tokenName}
                            type="button"
                            onClick={() => handleInsertVariable('bodyTemplate', tokenName)}
                            className="flex items-center justify-between gap-2 px-2.5 py-1.5 text-left bg-white dark:bg-[#1C1C1E] hover:bg-[#0071E3]/5 dark:hover:bg-[#0A84FF]/15 border border-black/[0.06] dark:border-white/[0.08] rounded-lg transition-colors cursor-pointer"
                          >
                            <span
                              className={`font-mono text-[11px] font-semibold shrink-0 ${
                                src === 'profile'
                                  ? 'text-[#248A3D] dark:text-[#30D158]'
                                  : 'text-[#0071E3] dark:text-[#0A84FF]'
                              }`}
                            >
                              {`{{${tokenName}}}`}
                            </span>
                            <span className="text-[11px] text-[#86868B] truncate">
                              → {liveValue || '—'}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="tpl-subject"
                      className="block text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] mb-1.5"
                    >
                      Subject Line Template
                    </label>
                    <input
                      id="tpl-subject"
                      type="text"
                      value={activeTemplate.subjectTemplate}
                      onChange={(e) =>
                        setTemplates((prev) =>
                          prev.map((t) =>
                            t.id === activeTemplate.id
                              ? { ...t, subjectTemplate: e.target.value }
                              : t
                          )
                        )
                      }
                      className="w-full px-3.5 py-2 text-sm font-mono bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white border border-black/[0.08] dark:border-white/[0.1] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="tpl-body"
                      className="block text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] mb-1.5"
                    >
                      Email Body Template
                    </label>
                    <textarea
                      id="tpl-body"
                      rows={11}
                      value={activeTemplate.bodyTemplate}
                      onChange={(e) =>
                        setTemplates((prev) =>
                          prev.map((t) =>
                            t.id === activeTemplate.id ? { ...t, bodyTemplate: e.target.value } : t
                          )
                        )
                      }
                      className="w-full px-3.5 py-2.5 text-sm font-mono leading-relaxed bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white border border-black/[0.08] dark:border-white/[0.1] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between text-xs text-[#86868B]">
                  <span>Blue tokens = Target Sheet · Green tokens = Your Student Profile</span>
                  <span className="font-mono tabular-nums">
                    {activeTemplate.bodyTemplate.trim().split(/\s+/).length} words in template
                  </span>
                </div>
              </div>

              {/* Right 5 Cols: Live Merged Preview with Highlighted Spans */}
              <div className="lg:col-span-5 bg-white dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.1] rounded-2xl p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-black/[0.06] dark:border-white/[0.08] pb-3">
                    <div>
                      <h2 className="text-sm font-semibold text-[#1D1D1F] dark:text-white">
                        Live Student Pitch Preview
                      </h2>
                      <p className="text-xs text-[#86868B] mt-0.5">
                        Preview how your project &amp; resume merge for any target company
                      </p>
                    </div>
                    <select
                      aria-label="Select row to preview"
                      value={previewProspectId}
                      onChange={(e) => setPreviewProspectId(e.target.value)}
                      className="px-3 py-1.5 text-xs font-medium bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white border border-black/[0.08] dark:border-white/[0.1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
                    >
                      {prospects.map((p, idx) => (
                        <option key={p.id} value={p.id}>
                          #{idx + 1}: {p.company} — {p.firstName} ({p.role})
                        </option>
                      ))}
                    </select>
                  </div>

                  {previewProspect && (
                    <div className="space-y-3">
                      <div className="text-xs space-y-1.5 pb-3 border-b border-black/[0.06] dark:border-white/[0.08]">
                        <div className="flex items-center gap-2">
                          <span className="text-[#86868B] w-14">To:</span>
                          <span className="font-mono text-[#1D1D1F] dark:text-[#F5F5F7]">
                            {previewProspect.email} ({previewProspect.contactTitle})
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[#86868B] w-14">Subject:</span>
                          <span className="font-semibold text-[#1D1D1F] dark:text-white">
                            {segmentTextWithVariables(
                              interpolateTemplate(
                                activeTemplate.subjectTemplate,
                                previewProspect,
                                studentProfile
                              ),
                              previewProspect,
                              studentProfile
                            ).map((seg, i) =>
                              seg.variableName ? (
                                <span
                                  key={i}
                                  className={
                                    seg.sourceType === 'profile'
                                      ? 'bg-[#34C759]/15 text-[#1D1D1F] dark:text-[#30D158] border-b border-[#34C759] px-1 rounded-xs'
                                      : 'bg-[#0071E3]/15 text-[#1D1D1F] dark:text-[#409CFF] border-b border-[#0071E3] px-1 rounded-xs'
                                  }
                                  title={`Merged from {{${seg.variableName}}}`}
                                >
                                  {seg.text}
                                </span>
                              ) : (
                                <span key={i}>{seg.text}</span>
                              )
                            )}
                          </span>
                        </div>
                      </div>

                      <div className="bg-[#F5F5F7] dark:bg-[#2C2C2E]/50 border border-black/[0.06] dark:border-white/[0.08] rounded-xl p-4 text-sm text-[#1D1D1F] dark:text-[#F5F5F7] whitespace-pre-wrap leading-relaxed min-h-[290px]">
                        {segmentTextWithVariables(
                          interpolateTemplate(
                            activeTemplate.bodyTemplate,
                            previewProspect,
                            studentProfile
                          ),
                          previewProspect,
                          studentProfile
                        ).map((seg, i) =>
                          seg.variableName ? (
                            <span
                              key={i}
                              className={
                                seg.sourceType === 'profile'
                                  ? 'bg-[#34C759]/15 text-[#1D1D1F] dark:text-[#30D158] border-b border-[#34C759] px-1 rounded-xs'
                                  : 'bg-[#0071E3]/15 text-[#1D1D1F] dark:text-[#409CFF] border-b border-[#0071E3] px-1 rounded-xs'
                              }
                              title={`Merged from {{${seg.variableName}}}`}
                            >
                              {seg.text}
                            </span>
                          ) : (
                            <span key={i}>{seg.text}</span>
                          )
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between">
                  <span className="text-xs text-[#86868B]">
                    Ready to review individual company drafts?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      syncProspectsToDrafts(prospects, false, false);
                      setActiveTab('drafts');
                    }}
                    className="px-3.5 py-1.5 text-xs font-semibold text-[#0071E3] dark:text-[#0A84FF] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Generate &amp; Review Drafts</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 3: OFF-CAMPUS DRAFT REVIEW & GMAIL DRAFT SAVE STUDIO */}
        {activeTab === 'drafts' && (
          <div className="space-y-5">
            {/* Header, Keyboard Shortcuts Bar & Bulk Controls */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-black/[0.08] dark:border-white/[0.1]">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="text-2xl font-bold text-[#1D1D1F] dark:text-white tracking-[-0.024em]">
                    03. Off-Campus Application Triage &amp; Save to Gmail
                  </h1>
                  {followUpModeEnabled && (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="px-2.5 py-0.5 text-[11px] font-semibold bg-[#34C759]/15 text-[#248A3D] dark:text-[#30D158] border border-[#34C759]/30 rounded-full inline-flex items-center gap-1"
                    >
                      <Inbox className="w-3 h-3" />
                      <span>Follow-Up Mode · Replies Prioritized</span>
                    </motion.span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#86868B] mt-1">
                  <span>Review each pitch, scan Gmail for company replies, and save drafts</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-[#1D1D1F] dark:text-[#F5F5F7] font-mono">
                    <Keyboard className="w-3.5 h-3.5 text-[#86868B]" />
                    <span>J / K</span>
                  </span>
                  <span>next / prev</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[#1D1D1F] dark:text-[#F5F5F7]">
                    ⌘/Ctrl + Shift + S
                  </span>
                  <span>save to Gmail</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[#1D1D1F] dark:text-[#F5F5F7]">F</span>
                  <span>focus mode</span>
                  {lastReplyScanAt && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#248A3D] dark:text-[#30D158] font-medium">
                        Gmail scanned at {lastReplyScanAt}
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Automated Follow-Up Mode Toggle */}
                <button
                  type="button"
                  onClick={handleToggleFollowUpMode}
                  disabled={isScanningReplies}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-full border inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    followUpModeEnabled
                      ? 'bg-[#1D1D1F] dark:bg-[#F5F5F7] text-white dark:text-[#1D1D1F] border-transparent font-semibold'
                      : 'bg-white dark:bg-[#1C1C1E] text-[#1D1D1F] dark:text-white border-black/[0.12] dark:border-white/[0.14] hover:bg-[#F5F5F7] dark:hover:bg-[#2C2C2E]'
                  }`}
                  title="Prioritize active company replies & scheduled follow-ups at the top of the queue and scan Gmail"
                >
                  <Inbox className="w-3.5 h-3.5" />
                  <span>{followUpModeEnabled ? 'Follow-Up Mode: ON' : 'Follow-Up Mode'}</span>
                </button>

                {/* Scan Gmail API for Replies Button */}
                <button
                  type="button"
                  onClick={() => handleScanGmailReplies()}
                  disabled={isScanningReplies}
                  className="px-3.5 py-1.5 text-xs font-medium rounded-full bg-white dark:bg-[#1C1C1E] hover:bg-[#F5F5F7] dark:hover:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white border border-black/[0.12] dark:border-white/[0.14] disabled:opacity-60 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  title="Scan your Gmail inbox for replies from target companies & recruiters and automatically mark them as Replied"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-[#0071E3] dark:text-[#0A84FF] ${isScanningReplies ? 'animate-spin' : ''}`} />
                  <span>
                    {isScanningReplies ? 'Scanning Gmail...' : 'Scan Gmail for Replies'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setZenFocusMode((prev) => !prev)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-full border inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    zenFocusMode
                      ? 'bg-[#1D1D1F] dark:bg-[#F5F5F7] text-white dark:text-[#1D1D1F] border-transparent'
                      : 'bg-white dark:bg-[#1C1C1E] text-[#1D1D1F] dark:text-white border-black/[0.12] dark:border-white/[0.14] hover:bg-[#F5F5F7] dark:hover:bg-[#2C2C2E]'
                  }`}
                  title="Toggle distraction-free Zen Focus Mode (Shortcut: F)"
                >
                  {zenFocusMode ? (
                    <>
                      <Minimize2 className="w-3.5 h-3.5" />
                      <span>Exit Focus (F)</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>Focus Mode (F)</span>
                    </>
                  )}
                </button>

                {/* Apple Segmented Filter Controls */}
                <div className="flex flex-wrap items-center gap-0.5 p-0.5 bg-[#E8E8ED] dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] rounded-[10px]">
                  <button
                    type="button"
                    onClick={() => setDraftFilter('all')}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-[8px] transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      draftFilter === 'all'
                        ? 'bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white shadow-2xs font-semibold'
                        : 'text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white'
                    }`}
                  >
                    All ({counts.total})
                  </button>
                  <button
                    type="button"
                    onClick={() => setDraftFilter('replied')}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-[8px] transition-all whitespace-nowrap shrink-0 inline-flex items-center gap-1 cursor-pointer ${
                      draftFilter === 'replied'
                        ? 'bg-white dark:bg-[#2C2C2E] text-[#248A3D] dark:text-[#30D158] shadow-2xs font-semibold'
                        : counts.replied > 0
                        ? 'text-[#248A3D] dark:text-[#30D158] font-semibold hover:text-[#1D1D1F] dark:hover:text-white'
                        : 'text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white'
                    }`}
                    title="Filter companies that have replied to your outreach"
                  >
                    <span>Replied ({counts.replied})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDraftFilter('followup_scheduled')}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-[8px] transition-all whitespace-nowrap shrink-0 inline-flex items-center gap-1 cursor-pointer ${
                      draftFilter === 'followup_scheduled'
                        ? 'bg-white dark:bg-[#2C2C2E] text-[#B25000] dark:text-[#FF9F0A] shadow-2xs font-semibold'
                        : 'text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white'
                    }`}
                    title="Filter companies with a 7-day follow-up reminder scheduled"
                  >
                    <Clock className="w-3 h-3" />
                    <span>7d Follow-Ups ({counts.followUpScheduled})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDraftFilter('needs_review')}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-[8px] transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      draftFilter === 'needs_review'
                        ? 'bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white shadow-2xs font-semibold'
                        : 'text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white'
                    }`}
                  >
                    To Review ({counts.needsReview})
                  </button>
                  <button
                    type="button"
                    onClick={() => setDraftFilter('approved')}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-[8px] transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      draftFilter === 'approved'
                        ? 'bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white shadow-2xs font-semibold'
                        : 'text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white'
                    }`}
                  >
                    Ready ({counts.approved})
                  </button>
                  <button
                    type="button"
                    onClick={() => setDraftFilter('sent')}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-[8px] transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      draftFilter === 'sent'
                        ? 'bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white shadow-2xs font-semibold'
                        : 'text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white'
                    }`}
                  >
                    Sent ({counts.sent})
                  </button>
                </div>

                {/* Batch Save All Drafts to Gmail Button */}
                <button
                  type="button"
                  onClick={() => requestBatchSaveToGmail()}
                  disabled={isSavingToGmail}
                  className="px-4 py-2 text-xs font-medium text-white bg-[#0071E3] hover:bg-[#0077ED] dark:bg-[#0A84FF] dark:hover:bg-[#409CFF] disabled:opacity-50 rounded-full transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <MailPlus className="w-3.5 h-3.5" />
                  <span>Save All {counts.total} to Gmail Drafts</span>
                </button>
              </div>
            </div>

            {/* Apple Single-Elevation Placement Funnel & CRM Telemetry Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-y sm:divide-y-0 sm:divide-x divide-black/[0.06] dark:divide-white/[0.08] bg-white dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.1] rounded-2xl overflow-hidden">
              <div className="px-4 py-3">
                <div className="text-[11px] font-medium text-[#86868B]">
                  1. Target Cohort
                </div>
                <div className="text-lg font-semibold font-mono tabular-nums text-[#1D1D1F] dark:text-white mt-0.5">
                  {counts.total} <span className="text-xs font-normal text-[#86868B]">firms</span>
                </div>
              </div>

              <div className="px-4 py-3">
                <div className="text-[11px] font-medium text-[#86868B]">
                  2. Pitch Ready
                </div>
                <div className="text-lg font-semibold font-mono tabular-nums text-[#1D1D1F] dark:text-white mt-0.5">
                  {counts.reviewedTotal}{' '}
                  <span className="text-xs font-normal text-[#86868B]">({counts.progressPct}%)</span>
                </div>
              </div>

              <div className="px-4 py-3">
                <div className="text-[11px] font-medium text-[#86868B]">
                  3. Saved in Gmail
                </div>
                <div className="text-lg font-semibold font-mono tabular-nums text-[#0071E3] dark:text-[#0A84FF] mt-0.5">
                  {counts.savedInGmail}{' '}
                  <span className="text-xs font-normal text-[#86868B]">drafts</span>
                </div>
              </div>

              <div className="px-4 py-3">
                <div className="text-[11px] font-medium text-[#86868B]">
                  4. 7d Follow-Ups
                </div>
                <div className="text-lg font-semibold font-mono tabular-nums text-[#B25000] dark:text-[#FF9F0A] mt-0.5">
                  {counts.followUpScheduled}{' '}
                  <span className="text-xs font-normal text-[#86868B]">scheduled</span>
                </div>
              </div>

              <div className="px-4 py-3">
                <div className="text-[11px] font-medium text-[#86868B]">
                  5. Active Replies
                </div>
                <div className="text-lg font-semibold font-mono tabular-nums text-[#248A3D] dark:text-[#30D158] mt-0.5">
                  {counts.replied}{' '}
                  <span className="text-xs font-normal text-[#86868B]">threads</span>
                </div>
              </div>

              <div className="px-4 py-3 flex flex-col justify-between bg-[#F5F5F7]/50 dark:bg-[#2C2C2E]/30">
                <span className="text-[11px] font-medium text-[#86868B]">
                  Placement CRM
                </span>
                <button
                  type="button"
                  onClick={handleExportTrackerCsv}
                  className="mt-1 px-3 py-1 text-xs font-medium text-[#1D1D1F] dark:text-white bg-white dark:bg-[#2C2C2E] hover:bg-[#E8E8ED] dark:hover:bg-[#3A3A3C] border border-black/[0.08] dark:border-white/[0.1] rounded-full inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  title="Download your complete off-campus placement tracker CSV with statuses, follow-ups, and replies"
                >
                  <Download className="w-3 h-3 text-[#0071E3] dark:text-[#0A84FF]" />
                  <span>Export CRM CSV</span>
                </button>
              </div>
            </div>

            {/* Split Pane or Zen Centered Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Target Company Queue List */}
              {!zenFocusMode && (
                <div className="lg:col-span-4 bg-white dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.1] rounded-2xl overflow-hidden">
                  <div className="p-3.5 border-b border-black/[0.06] dark:border-white/[0.08] bg-[#F5F5F7]/70 dark:bg-[#2C2C2E]/40 space-y-2.5">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-[#86868B] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search company, role, Job ID, or contact..."
                        className="w-full pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-[#1C1C1E] text-[#1D1D1F] dark:text-white border border-black/[0.08] dark:border-white/[0.1] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#86868B] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={
                            filteredDrafts.length > 0 &&
                            filteredDrafts.every((d) => selectedQueueIds.includes(d.id))
                          }
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedQueueIds(filteredDrafts.map((d) => d.id));
                            } else {
                              setSelectedQueueIds([]);
                            }
                          }}
                          className="rounded border-black/20 text-[#0071E3] focus:ring-[#0071E3]"
                        />
                        <span>
                          {selectedQueueIds.length > 0
                            ? `${selectedQueueIds.length} selected`
                            : 'Select batch'}
                        </span>
                      </label>
                      <select
                        aria-label="Filter by outreach category"
                        value={categoryFilter}
                        onChange={(e) =>
                          setCategoryFilter(e.target.value as 'all' | OutreachCategory)
                        }
                        className="px-2.5 py-1 text-[11px] font-medium bg-white dark:bg-[#1C1C1E] text-[#1D1D1F] dark:text-white border border-black/[0.08] dark:border-white/[0.1] rounded-lg focus:outline-none focus:border-[#0071E3]"
                      >
                        <option value="all">All Outreach Types</option>
                        {Object.entries(OUTREACH_CATEGORY_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </div>

                    {selectedQueueIds.length > 0 && (
                      <div className="pt-2 border-t border-black/[0.06] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
                        <button
                          type="button"
                          onClick={() => {
                            const subset = drafts.filter((d) =>
                              selectedQueueIds.includes(d.id)
                            );
                            requestBatchSaveToGmail(subset);
                          }}
                          className="px-2.5 py-1 font-medium text-white bg-[#0071E3] hover:bg-[#0077ED] dark:bg-[#0A84FF] rounded-full cursor-pointer"
                        >
                          Save {selectedQueueIds.length} to Gmail
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const dueLabel = getSevenDayFollowUpDateLabel();
                            const timestamp = getCurrentTimestamp();
                            setDrafts((prev) =>
                              prev.map((d) =>
                                selectedQueueIds.includes(d.id)
                                  ? {
                                      ...d,
                                      followUpDueAt: dueLabel,
                                      followUpNote:
                                        d.followUpNote ||
                                        `Send 7-day follow-up bump to ${d.recipientName} (${d.role})`,
                                      updatedAt: timestamp
                                    }
                                  : d
                              )
                            );
                            showToast(
                              `Scheduled 7d follow-up for ${selectedQueueIds.length} selected companies`
                            );
                            setSelectedQueueIds([]);
                          }}
                          className="px-2.5 py-1 font-medium text-[#1D1D1F] dark:text-white bg-white dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.1] rounded-full cursor-pointer"
                        >
                          +7d Reminder ({selectedQueueIds.length})
                        </button>
                      </div>
                    )}
                  </div>

                  {filteredDrafts.length === 0 ? (
                    <div className="p-8 text-center space-y-2">
                      <p className="text-sm font-medium text-[#1D1D1F] dark:text-white">
                        No target companies match your filter
                      </p>
                      <p className="text-xs text-[#86868B]">
                        Try clearing the search query or switching outreach filters.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setDraftFilter('all');
                          setCategoryFilter('all');
                          setSearchQuery('');
                        }}
                        className="mt-2 px-3 py-1.5 text-xs font-medium text-[#0071E3] dark:text-[#0A84FF] hover:underline cursor-pointer"
                      >
                        Show All Applications
                      </button>
                    </div>
                  ) : (
                    <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08] max-h-[680px] overflow-y-auto">
                      {filteredDrafts.map((draft, idx) => {
                        const isSelected = selectedDraft?.id === draft.id;
                        const isChecked = selectedQueueIds.includes(draft.id);
                        const rowAnalysis = analyzeDeliverability(
                          draft,
                          prospects.find((p) => p.id === draft.prospectId),
                          studentProfile
                        );
                        const hasWarning =
                          rowAnalysis.unmergedTagsFound.length > 0 ||
                          rowAnalysis.missingEmailValid ||
                          rowAnalysis.spamTriggersFound.length > 0 ||
                          !rowAnalysis.hasResumeReference;
                        const monogram = getCompanyMonogram(draft.company);
                        const rowHealthScore = analyzeResumeHealthAgainstRole(
                          studentProfile,
                          draft,
                          prospects.find((p) => p.id === draft.prospectId)
                        ).score;

                        return (
                          <motion.div
                            layout
                            key={draft.id}
                            role="button"
                            tabIndex={0}
                            onClick={() => setSelectedDraftId(draft.id)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setSelectedDraftId(draft.id);
                              }
                            }}
                            className={`w-full text-left p-3.5 transition-colors flex items-start gap-2.5 cursor-pointer ${
                              isSelected
                                ? 'bg-[#0071E3]/[0.08] dark:bg-[#0A84FF]/[0.16]'
                                : 'hover:bg-[#F5F5F7]/80 dark:hover:bg-[#2C2C2E]/40'
                            }`}
                          >
                            <input
                              type="checkbox"
                              aria-label={`Select ${draft.company}`}
                              checked={isChecked}
                              onClick={(e) => e.stopPropagation()}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedQueueIds((prev) => [...prev, draft.id]);
                                } else {
                                  setSelectedQueueIds((prev) =>
                                    prev.filter((id) => id !== draft.id)
                                  );
                                }
                              }}
                              className="mt-2.5 rounded border-black/20 text-[#0071E3] focus:ring-[#0071E3] shrink-0 cursor-pointer"
                            />
                            {/* Apple Squircle Company Monogram */}
                            <div
                              className={`w-9 h-9 rounded-xl border flex items-center justify-center font-mono text-xs font-semibold shrink-0 mt-0.5 transition-colors ${getCompanyColorClasses(
                                draft.company,
                                isSelected
                              )}`}
                            >
                              {monogram}
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-semibold text-[#1D1D1F] dark:text-white truncate">
                                  <span className="font-mono tabular-nums text-xs font-normal text-[#86868B] mr-1">
                                    {String(idx + 1).padStart(2, '0')}.
                                  </span>
                                  {draft.company}
                                </span>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  {draft.status === 'replied' && (
                                    <span
                                      className="text-[11px] font-semibold text-[#248A3D] dark:text-[#30D158] inline-flex items-center gap-1"
                                      title={
                                        draft.replySnippet
                                          ? `Reply from ${draft.replyFrom || draft.recipientName}: "${draft.replySnippet}"`
                                          : 'Company replied to your thread'
                                      }
                                    >
                                      <CheckCircle2 className="w-3 h-3 shrink-0" />
                                      <span>Replied</span>
                                    </span>
                                  )}

                                  {draft.followUpDueAt ? (
                                    <button
                                      type="button"
                                      onClick={(e) => handleToggleFollowUpTask(draft, e)}
                                      className="text-[11px] font-medium text-[#B25000] dark:text-[#FF9F0A] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                                      title={`7-day follow-up reminder scheduled for ${draft.followUpDueAt}. Click to clear reminder.`}
                                    >
                                      <Clock className="w-2.5 h-2.5 shrink-0" />
                                      <span>7d · {draft.followUpDueAt}</span>
                                    </button>
                                  ) : (
                                    draft.status !== 'replied' && (
                                      <button
                                        type="button"
                                        onClick={(e) => handleToggleFollowUpTask(draft, e)}
                                        className="text-[11px] font-medium text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white inline-flex items-center gap-0.5 cursor-pointer"
                                        title={`Schedule a 7-day follow-up reminder for ${draft.company}`}
                                      >
                                        <Clock className="w-2.5 h-2.5 shrink-0" />
                                        <span>+7d</span>
                                      </button>
                                    )
                                  )}

                                  <span
                                    className={`font-mono tabular-nums text-[11px] font-semibold ${
                                      rowHealthScore >= 85
                                        ? 'text-[#248A3D] dark:text-[#30D158]'
                                        : rowHealthScore >= 65
                                        ? 'text-[#B25000] dark:text-[#FF9F0A]'
                                        : 'text-[#D70015] dark:text-[#FF453A]'
                                    }`}
                                    title="Resume & Tech Stack Health Score (0-100) for this role"
                                  >
                                    CV {rowHealthScore}
                                  </span>
                                  <span className="text-[#86868B]" aria-hidden="true">
                                    ·
                                  </span>
                                  <span className="font-mono tabular-nums text-[11px] text-[#86868B]">
                                    {rowAnalysis.wordCount}w
                                  </span>
                                </div>
                              </div>

                              <p className="text-xs font-medium text-[#1D1D1F]/80 dark:text-[#F5F5F7]/85 truncate mt-0.5">
                                {draft.role} ·{' '}
                                <span className="font-mono text-[11px] text-[#86868B]">
                                  {draft.jobId}
                                </span>
                              </p>

                              {draft.status === 'replied' && draft.replySnippet && (
                                <p className="text-[11px] text-[#248A3D] dark:text-[#30D158] bg-[#34C759]/[0.08] dark:bg-[#30D158]/[0.12] border border-[#34C759]/20 rounded-lg px-2 py-1 mt-1.5 line-clamp-2">
                                  &ldquo;{draft.replySnippet}&rdquo;
                                </p>
                              )}

                              {/* Zero-Pill Metadata Discipline: Clean unboxed text with middot separators */}
                              <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#86868B] mt-1.5">
                                <span className="font-medium text-[#1D1D1F] dark:text-[#F5F5F7] truncate max-w-[115px]">
                                  {draft.recipientName}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="text-[#0071E3] dark:text-[#0A84FF]">
                                  {OUTREACH_CATEGORY_LABELS[draft.outreachType]}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span
                                  className={
                                    draft.status === 'replied'
                                      ? 'text-[#248A3D] dark:text-[#30D158] font-semibold'
                                      : draft.gmailDraftId
                                      ? 'text-[#248A3D] dark:text-[#30D158] font-medium'
                                      : draft.status === 'sent'
                                      ? 'text-[#0071E3] dark:text-[#0A84FF] font-medium'
                                      : draft.status === 'approved'
                                      ? 'text-[#248A3D] dark:text-[#30D158] font-medium'
                                      : 'text-[#B25000] dark:text-[#FF9F0A] font-medium'
                                  }
                                >
                                  {statusLabel(draft.status, Boolean(draft.gmailDraftId))}
                                </span>
                                {hasWarning && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="text-[#D70015] dark:text-[#FF453A] font-medium">
                                      Check
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Right Column: Off-Campus Pitch Composer & Apple Student Toolkit */}
              <div
                className={`${
                  zenFocusMode ? 'lg:col-span-10 lg:col-start-2' : 'lg:col-span-8'
                } space-y-4`}
              >
                {selectedDraft && deliverability ? (
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={selectedDraft.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                      className="bg-white dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.1] rounded-2xl overflow-hidden"
                    >
                      {/* Composer Top Mode & Per-Draft Template Switcher Toolbar */}
                      <div className="px-5 py-3 bg-[#F5F5F7]/80 dark:bg-[#2C2C2E]/50 border-b border-black/[0.06] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                        {/* Apple Segmented View Mode Switcher */}
                        <div className="flex items-center gap-0.5 p-0.5 bg-[#E8E8ED] dark:bg-[#2C2C2E] rounded-[9px]">
                          <button
                            type="button"
                            onClick={() => setComposerViewMode('edit')}
                            className={`px-3 py-1 text-xs font-medium rounded-[7px] transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                              composerViewMode === 'edit'
                                ? 'bg-white dark:bg-[#3A3A3C] text-[#1D1D1F] dark:text-white shadow-2xs font-semibold'
                                : 'text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white'
                            }`}
                          >
                            Edit Pitch
                          </button>
                          <button
                            type="button"
                            onClick={() => setComposerViewMode('highlight')}
                            className={`px-3 py-1 text-xs font-medium rounded-[7px] transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                              composerViewMode === 'highlight'
                                ? 'bg-white dark:bg-[#3A3A3C] text-[#1D1D1F] dark:text-white shadow-2xs font-semibold'
                                : 'text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white'
                            }`}
                          >
                            Merge Tags
                          </button>
                          <button
                            type="button"
                            onClick={() => setComposerViewMode('diff')}
                            className={`px-3 py-1 text-xs font-medium rounded-[7px] transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                              composerViewMode === 'diff'
                                ? 'bg-white dark:bg-[#3A3A3C] text-[#1D1D1F] dark:text-white shadow-2xs font-semibold'
                                : 'text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white'
                            }`}
                          >
                            Compare Diff
                          </button>
                        </div>

                        {/* Right Utility Controls + Per-Recipient Template Selector */}
                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            aria-label="Switch template for this contact"
                            value={selectedDraft.templateId}
                            onChange={(e) =>
                              handleApplyTemplateToSingleDraft(selectedDraft, e.target.value)
                            }
                            className="px-2.5 py-1.5 text-xs font-medium bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white border border-black/[0.1] dark:border-white/[0.12] rounded-lg focus:outline-none focus:border-[#0071E3] cursor-pointer"
                            title="Switch pitch or follow-up template for this contact"
                          >
                            {templates.map((t) => (
                              <option key={t.id} value={t.id}>
                                Template: {t.name}
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            onClick={() => handleToggleMarkReplied(selectedDraft)}
                            className={`px-2.5 py-1.5 text-xs font-medium border rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              selectedDraft.status === 'replied'
                                ? 'bg-[#34C759]/15 text-[#248A3D] dark:text-[#30D158] border-[#34C759]/35 font-semibold'
                                : 'bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white border-black/[0.1] dark:border-white/[0.12] hover:bg-[#F5F5F7] dark:hover:bg-[#3A3A3C]'
                            }`}
                            title="Mark or unmark this company as having replied to your outreach"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>
                              {selectedDraft.status === 'replied'
                                ? 'Replied (Active)'
                                : 'Mark Replied'}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleFollowUpTask(selectedDraft)}
                            className={`px-2.5 py-1.5 text-xs font-medium border rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              selectedDraft.followUpDueAt
                                ? 'bg-[#FF9F0A]/15 text-[#B25000] dark:text-[#FF9F0A] border-[#FF9F0A]/35 font-semibold'
                                : 'bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white border-black/[0.1] dark:border-white/[0.12] hover:bg-[#F5F5F7] dark:hover:bg-[#3A3A3C]'
                            }`}
                            title={
                              selectedDraft.followUpDueAt
                                ? `7-Day follow-up scheduled for ${selectedDraft.followUpDueAt}. Click to clear.`
                                : 'Schedule a 7-day follow-up reminder task for this company'
                            }
                          >
                            <Clock className="w-3.5 h-3.5" />
                            <span>
                              {selectedDraft.followUpDueAt
                                ? `7d Follow-Up: ${selectedDraft.followUpDueAt}`
                                : 'Schedule 7d Follow-Up'}
                            </span>
                          </button>

                          {resumeHealth && (
                            <button
                              type="button"
                              onClick={() => setShowResumeHealthDrawer((prev) => !prev)}
                              className={`px-2.5 py-1.5 text-xs font-medium border rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                showResumeHealthDrawer
                                  ? 'bg-[#1D1D1F] dark:bg-[#F5F5F7] text-white dark:text-[#1D1D1F] border-transparent font-semibold'
                                  : 'bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white border-black/[0.1] dark:border-white/[0.12] hover:bg-[#F5F5F7] dark:hover:bg-[#3A3A3C]'
                              }`}
                              title="Analyze your studentProfile Resume URL & Tech Stack against this role (0-100 Health Score)"
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                              <span className="font-mono tabular-nums">
                                Resume Health: {resumeHealth.score}/100
                              </span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => setShowMbaStudioDrawer((prev) => !prev)}
                            className={`px-2.5 py-1.5 text-xs font-medium border rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              showMbaStudioDrawer
                                ? 'bg-[#0071E3] dark:bg-[#0A84FF] text-white border-transparent font-semibold'
                                : 'bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white border-black/[0.1] dark:border-white/[0.12] hover:bg-[#F5F5F7] dark:hover:bg-[#3A3A3C]'
                            }`}
                            title="Open MBA 3-Slide Case Tear-Down & 12-Minute Coffee Chat Studio for this company"
                          >
                            <GraduationCap className="w-3.5 h-3.5" />
                            <span>Case &amp; Coffee Studio</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setShowLinkedInCompanion((prev) => !prev)}
                            className={`px-2.5 py-1.5 text-xs font-medium border rounded-lg inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              showLinkedInCompanion
                                ? 'bg-[#0071E3] dark:bg-[#0A84FF] text-white border-transparent'
                                : 'bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white border-black/[0.1] dark:border-white/[0.12] hover:bg-[#F5F5F7] dark:hover:bg-[#3A3A3C]'
                            }`}
                            title="Generate matching <300 char LinkedIn connection request note"
                          >
                            <MessageSquareText className="w-3.5 h-3.5" />
                            <span>LinkedIn Note</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setMobilePreviewWidth((prev) => !prev)}
                            className={`px-2.5 py-1.5 text-xs font-medium border rounded-lg inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              mobilePreviewWidth
                                ? 'bg-[#1D1D1F] dark:bg-[#F5F5F7] text-white dark:text-[#1D1D1F] border-transparent'
                                : 'bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white border-black/[0.1] dark:border-white/[0.12]'
                            }`}
                            title="Toggle 375px iPhone reading width"
                          >
                            {mobilePreviewWidth ? (
                              <>
                                <Smartphone className="w-3.5 h-3.5" />
                                <span>iPhone (375px)</span>
                              </>
                            ) : (
                              <>
                                <Monitor className="w-3.5 h-3.5" />
                                <span>Desktop</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setNewTemplateName(`Custom — ${selectedDraft.company} Pitch`);
                              setShowSaveTemplateModal(true);
                            }}
                            className="px-2.5 py-1.5 text-xs font-medium text-[#1D1D1F] dark:text-white bg-white dark:bg-[#2C2C2E] border border-black/[0.1] dark:border-white/[0.12] rounded-lg inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            title="Save as reusable template"
                          >
                            <BookmarkPlus className="w-3.5 h-3.5" />
                            <span>Save Template</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleResetSingleDraft(selectedDraft)}
                            className="px-2.5 py-1.5 text-xs font-medium text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white bg-white dark:bg-[#2C2C2E] border border-black/[0.1] dark:border-white/[0.12] rounded-lg inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            title="Reset to template"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Multi-Touch Sequence Switcher (Day 0 → Day 4 → Day 8 → Post-Call) + Optimal Send-Time Advisor */}
                      {multiTouchSequenceForSelected.length > 0 && optimalSendWindowForSelected && (
                        <div className="px-5 py-2.5 bg-white dark:bg-[#1C1C1E] border-b border-black/[0.06] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3 text-xs">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-semibold text-[#86868B]">
                              4-Touch Sequence:
                            </span>
                            <div
                              className="inline-flex flex-wrap items-center gap-0.5 p-0.5 bg-[#E8E8ED] dark:bg-[#2C2C2E] rounded-[9px]"
                              role="group"
                              aria-label="Multi-Touch Outreach Sequence"
                            >
                              {multiTouchSequenceForSelected.map((step) => {
                                const isCurrentTouch =
                                  (selectedDraft.activeTouchStage || 1) === step.stage;
                                return (
                                  <button
                                    key={step.stage}
                                    type="button"
                                    onClick={() => handleSelectTouchStage(step.stage)}
                                    className={`px-2.5 py-1 text-[11px] font-medium rounded-[7px] transition-all cursor-pointer whitespace-nowrap ${
                                      isCurrentTouch
                                        ? 'bg-white dark:bg-[#3A3A3C] text-[#0071E3] dark:text-[#0A84FF] shadow-2xs font-semibold'
                                        : 'text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white'
                                    }`}
                                    title={step.title}
                                  >
                                    {step.shortLabel}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div
                            className="flex flex-wrap items-center gap-2 text-[11px]"
                            title={optimalSendWindowForSelected.rationale}
                          >
                            <span className="text-[#86868B]">Best Send Window:</span>
                            <span className="font-mono font-semibold text-[#1D1D1F] dark:text-white">
                              {optimalSendWindowForSelected.bestWindowLabel}
                            </span>
                            <span className="text-[#248A3D] dark:text-[#30D158] font-semibold">
                              ({optimalSendWindowForSelected.openRateLift})
                            </span>
                            <a
                              href={buildGoogleCalendarReminderUrl({
                                title: `Send Pitch to ${selectedDraft.company} — ${selectedDraft.recipientName} (${optimalSendWindowForSelected.personaLabel})`,
                                details: `${optimalSendWindowForSelected.rationale}\n\nSubject: ${selectedDraft.subject}`,
                                daysFromNow: optimalSendWindowForSelected.recommendedDaysFromNow,
                                durationMinutes: 15
                              })}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#0071E3] dark:text-[#0A84FF] hover:underline font-medium inline-flex items-center gap-0.5"
                            >
                              <span>Lock Send Slot</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          </div>
                        </div>
                      )}

                      {/* Active Reply Detected Banner */}
                      {selectedDraft.status === 'replied' && (
                        <div className="px-5 py-3 bg-[#34C759]/[0.08] dark:bg-[#30D158]/[0.14] border-b border-[#34C759]/25 flex flex-wrap items-center justify-between gap-3 text-xs text-[#1D1D1F] dark:text-[#F5F5F7]">
                          <div className="space-y-1 flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-semibold text-[#248A3D] dark:text-[#30D158] inline-flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Active Reply from {selectedDraft.company}</span>
                              </span>
                              {selectedDraft.repliedAt && (
                                <span className="font-mono text-[11px] text-[#86868B]">
                                  · Received {selectedDraft.repliedAt}
                                </span>
                              )}
                              {selectedDraft.replyFrom && (
                                <span className="text-[11px] text-[#86868B] truncate">
                                  · From: {selectedDraft.replyFrom}
                                </span>
                              )}
                            </div>
                            {selectedDraft.replySnippet && (
                              <p className="text-xs text-[#1D1D1F] dark:text-[#F5F5F7] italic">
                                &ldquo;{selectedDraft.replySnippet}&rdquo;
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <a
                              href={
                                selectedDraft.replyThreadId
                                  ? `https://mail.google.com/mail/u/0/#inbox/${selectedDraft.replyThreadId}`
                                  : 'https://mail.google.com/mail/u/0/#inbox'
                              }
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1 text-xs font-medium text-white bg-[#248A3D] hover:bg-[#1E7534] dark:bg-[#30D158] dark:text-[#000000] rounded-full inline-flex items-center gap-1"
                            >
                              <span>Reply in Gmail</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        </div>
                      )}

                      {/* Scheduled 7-Day Follow-Up Task Banner */}
                      {selectedDraft.followUpDueAt && (
                        <div className="px-5 py-2.5 bg-[#FF9F0A]/[0.08] dark:bg-[#FF9F0A]/[0.14] border-b border-[#FF9F0A]/25 flex flex-wrap items-center justify-between gap-3 text-xs text-[#1D1D1F] dark:text-[#F5F5F7]">
                          <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
                            <span className="text-[#B25000] dark:text-[#FF9F0A] font-semibold inline-flex items-center gap-1 shrink-0">
                              <Clock className="w-3.5 h-3.5" />
                              <span>7-Day Follow-Up Task · Due {selectedDraft.followUpDueAt}</span>
                            </span>
                            <input
                              type="text"
                              aria-label="Follow-up task reminder note"
                              value={selectedDraft.followUpNote || ''}
                              onChange={(e) =>
                                handleUpdateFollowUpNote(selectedDraft.id, e.target.value)
                              }
                              placeholder="Add follow-up reminder note..."
                              className="flex-1 min-w-[200px] px-2.5 py-1 text-xs bg-white dark:bg-[#1C1C1E] text-[#1D1D1F] dark:text-white border border-black/[0.08] dark:border-white/[0.12] rounded-lg focus:outline-none focus:border-[#0071E3]"
                            />
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <a
                              href={buildGoogleCalendarReminderUrl({
                                title: `Follow-Up: ${selectedDraft.company} — ${selectedDraft.recipientName} (${selectedDraft.role})`,
                                details: `${selectedDraft.followUpNote || 'Send 7-day value-add bump'}\n\nRecipient: ${selectedDraft.toEmail}\nSubject: ${selectedDraft.subject}`,
                                daysFromNow: 7,
                                durationMinutes: 15
                              })}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2.5 py-1 text-xs font-medium text-[#1D1D1F] dark:text-white bg-white dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.12] rounded-full hover:underline inline-flex items-center gap-1"
                              title="Add 7-Day Follow-Up Reminder to Google Calendar"
                            >
                              <span>+ Google Calendar</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                            {templates.some((t) => t.id === 'tpl-polite-followup') &&
                              selectedDraft.templateId !== 'tpl-polite-followup' && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleApplyTemplateToSingleDraft(
                                      selectedDraft,
                                      'tpl-polite-followup'
                                    )
                                  }
                                  className="px-2.5 py-1 text-xs font-medium text-[#0071E3] dark:text-[#0A84FF] bg-white dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.12] rounded-full hover:underline cursor-pointer"
                                >
                                  Load 7d Follow-Up Template
                                </button>
                              )}
                            <button
                              type="button"
                              onClick={() => handleToggleFollowUpTask(selectedDraft)}
                              className="px-2.5 py-1 text-xs font-medium text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white cursor-pointer"
                            >
                              Clear Reminder
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Saved in Gmail Status Banner */}
                      {selectedDraft.gmailDraftId && (
                        <div className="px-5 py-2.5 bg-[#34C759]/10 dark:bg-[#30D158]/15 border-b border-[#34C759]/25 flex flex-wrap items-center justify-between gap-2 text-xs text-[#1D1D1F] dark:text-[#F5F5F7]">
                          <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-[#248A3D] dark:text-[#30D158] shrink-0" />
                            <span>
                              Saved in your Gmail Drafts folder at{' '}
                              <span className="font-mono font-semibold">
                                {selectedDraft.lastSavedToGmailAt}
                              </span>{' '}
                              · Ready to attach your PDF resume &amp; send from Gmail
                            </span>
                          </div>
                          <a
                            href="https://mail.google.com/mail/u/0/#drafts"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-[#0071E3] dark:text-[#0A84FF] hover:underline inline-flex items-center gap-1"
                          >
                            <span>Open Gmail Drafts</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      )}

                      {/* Apple Resume Health Score (0-100) & Profile Tailoring Analyzer Drawer */}
                      {showResumeHealthDrawer && resumeHealth && (
                        <div className="px-5 py-4 bg-[#F5F5F7]/70 dark:bg-[#2C2C2E]/35 border-b border-black/[0.08] dark:border-white/[0.1] space-y-3.5">
                          {/* Top Row: Score Readout, Detected Role Archetype & 1-Click Auto-Tailor */}
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                            <div className="flex items-center gap-3.5">
                              {/* Apple Squircle Tabular Score Badge */}
                              <div
                                className={`w-13 h-13 rounded-2xl border flex flex-col items-center justify-center font-mono shrink-0 ${
                                  resumeHealth.score >= 85
                                    ? 'bg-[#34C759]/15 border-[#34C759]/35 text-[#248A3D] dark:text-[#30D158]'
                                    : resumeHealth.score >= 65
                                    ? 'bg-[#FF9F0A]/15 border-[#FF9F0A]/35 text-[#B25000] dark:text-[#FF9F0A]'
                                    : 'bg-[#FF3B30]/15 border-[#FF3B30]/35 text-[#D70015] dark:text-[#FF453A]'
                                }`}
                              >
                                <span className="text-lg font-bold leading-none tabular-nums">
                                  {resumeHealth.score}
                                </span>
                                <span className="text-[9px] font-medium uppercase tracking-wider opacity-80 mt-0.5">
                                  / 100
                                </span>
                              </div>

                              <div className="space-y-0.5">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-xs font-semibold text-[#1D1D1F] dark:text-white">
                                    Resume Health &amp; Stack Fit for {selectedDraft.role}
                                  </span>
                                  <span aria-hidden="true" className="text-[#86868B]">
                                    ·
                                  </span>
                                  <span
                                    className={`text-xs font-semibold ${
                                      resumeHealth.score >= 85
                                        ? 'text-[#248A3D] dark:text-[#30D158]'
                                        : resumeHealth.score >= 65
                                        ? 'text-[#B25000] dark:text-[#FF9F0A]'
                                        : 'text-[#D70015] dark:text-[#FF453A]'
                                    }`}
                                  >
                                    {resumeHealth.gradeLabel}
                                  </span>
                                </div>
                                <p className="text-[11px] text-[#86868B]">
                                  Target Archetype:{' '}
                                  <strong className="text-[#1D1D1F] dark:text-white font-medium">
                                    {resumeHealth.detectedArchetypeLabel}
                                  </strong>{' '}
                                  · Active CV:{' '}
                                  <span className="font-mono text-[10px] text-[#0071E3] dark:text-[#0A84FF]">
                                    {studentProfile.resumeUrl.split('/').pop() || 'No URL'}
                                  </span>
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              {resumeHealth.score < 96 && (
                                <button
                                  type="button"
                                  onClick={handleAutoTailorProfileToSelected}
                                  className="px-3.5 py-1.5 text-xs font-medium text-white bg-[#0071E3] hover:bg-[#0077ED] dark:bg-[#0A84FF] rounded-full transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                                  title="Automatically switch to the best role track, add missing keywords, and tailor your Resume URL slug for this company"
                                >
                                  <Wand2 className="w-3.5 h-3.5" />
                                  <span>Auto-Tailor Profile for {selectedDraft.company}</span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setShowProfileDrawer((prev) => !prev)}
                                className="px-3 py-1.5 text-xs font-medium text-[#1D1D1F] dark:text-white bg-white dark:bg-[#1C1C1E] border border-black/[0.1] dark:border-white/[0.12] rounded-full hover:bg-[#F5F5F7] dark:hover:bg-[#2C2C2E] cursor-pointer"
                              >
                                Edit Profile Vault
                              </button>
                            </div>
                          </div>

                          {/* 3 Sub-Score Progress Bars */}
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                            <div className="p-3 rounded-xl bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] space-y-1.5">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="font-medium text-[#1D1D1F] dark:text-white">
                                  1. Resume Link Hygiene
                                </span>
                                <span className="font-mono tabular-nums font-semibold text-[#1D1D1F] dark:text-white">
                                  {resumeHealth.resumeLinkScore}/30
                                </span>
                              </div>
                              <div className="w-full h-1.5 bg-black/[0.06] dark:bg-white/[0.1] rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-[#0071E3] dark:bg-[#0A84FF] rounded-full transition-all duration-300"
                                  style={{
                                    width: `${Math.round((resumeHealth.resumeLinkScore / 30) * 100)}%`
                                  }}
                                />
                              </div>
                            </div>

                            <div className="p-3 rounded-xl bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] space-y-1.5">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="font-medium text-[#1D1D1F] dark:text-white">
                                  2. MBA Competency &amp; Role Match
                                </span>
                                <span className="font-mono tabular-nums font-semibold text-[#1D1D1F] dark:text-white">
                                  {resumeHealth.skillMatchScore}/45
                                </span>
                              </div>
                              <div className="w-full h-1.5 bg-black/[0.06] dark:bg-white/[0.1] rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-[#0071E3] dark:bg-[#0A84FF] rounded-full transition-all duration-300"
                                  style={{
                                    width: `${Math.round((resumeHealth.skillMatchScore / 45) * 100)}%`
                                  }}
                                />
                              </div>
                            </div>

                            <div className="p-3 rounded-xl bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] space-y-1.5">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="font-medium text-[#1D1D1F] dark:text-white">
                                  3. Pitch &amp; Impact Proof
                                </span>
                                <span className="font-mono tabular-nums font-semibold text-[#1D1D1F] dark:text-white">
                                  {resumeHealth.impactScore}/25
                                </span>
                              </div>
                              <div className="w-full h-1.5 bg-black/[0.06] dark:bg-white/[0.1] rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-[#34C759] dark:bg-[#30D158] rounded-full transition-all duration-300"
                                  style={{
                                    width: `${Math.round((resumeHealth.impactScore / 25) * 100)}%`
                                  }}
                                />
                              </div>
                            </div>
                          </div>

                          {/* Matched vs Missing Role Keywords (1-Click Add to studentProfile.topSkills) */}
                          <div className="p-3 rounded-xl bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] space-y-2 text-xs">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-[11px] font-semibold text-[#1D1D1F] dark:text-white">
                                Role Keyword Coverage ({resumeHealth.matchedSkills.length} matched ·{' '}
                                {resumeHealth.missingSkills.length} recommended to add):
                              </span>
                              {resumeHealth.missingSkills.length > 0 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleAddSkillsToProfile(resumeHealth.missingSkills)
                                  }
                                  className="text-[11px] font-medium text-[#0071E3] dark:text-[#0A84FF] hover:underline cursor-pointer"
                                >
                                  + Add All {resumeHealth.missingSkills.length} Missing Keywords to Profile
                                </button>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                              {resumeHealth.matchedSkills.map((sk) => (
                                <span
                                  key={sk}
                                  className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#34C759]/12 text-[#248A3D] dark:text-[#30D158] inline-flex items-center gap-1"
                                >
                                  <Check className="w-3 h-3" />
                                  <span>{sk}</span>
                                </span>
                              ))}
                              {resumeHealth.missingSkills.map((sk) => (
                                <button
                                  key={sk}
                                  type="button"
                                  onClick={() => handleAddSkillsToProfile([sk])}
                                  className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#F5F5F7] dark:bg-[#2C2C2E] hover:bg-[#E8E8ED] dark:hover:bg-[#3A3A3C] text-[#1D1D1F] dark:text-[#F5F5F7] border border-black/[0.08] dark:border-white/[0.1] inline-flex items-center gap-1 transition-colors cursor-pointer"
                                  title={`Click to add "${sk}" to your studentProfile.topSkills`}
                                >
                                  <Plus className="w-3 h-3 text-[#0071E3] dark:text-[#0A84FF]" />
                                  <span>Add {sk}</span>
                                </button>
                              ))}
                            </div>

                            {/* Live Paste-a-Job-Description (JD) Matcher */}
                            <div className="pt-2 border-t border-black/[0.06] dark:border-white/[0.08]">
                              <div className="flex items-center justify-between">
                                <button
                                  type="button"
                                  onClick={() => setShowJdMatcherInput((prev) => !prev)}
                                  className="text-[11px] font-medium text-[#0071E3] dark:text-[#0A84FF] hover:underline inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <span>
                                    {selectedDraft.customJobDescription
                                      ? 'Edit Pasted Job Description (JD) for Live Keyword Match'
                                      : '+ Paste LinkedIn / Careers Job Description (JD) to Match'}
                                  </span>
                                  {showJdMatcherInput ? (
                                    <ChevronUp className="w-3 h-3" />
                                  ) : (
                                    <ChevronDown className="w-3 h-3" />
                                  )}
                                </button>
                                {selectedDraft.customJobDescription && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleUpdateDraftField(
                                        selectedDraft.id,
                                        'customJobDescription',
                                        ''
                                      )
                                    }
                                    className="text-[11px] text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white cursor-pointer"
                                  >
                                    Clear JD
                                  </button>
                                )}
                              </div>
                              {showJdMatcherInput && (
                                <textarea
                                  rows={3}
                                  value={selectedDraft.customJobDescription || ''}
                                  onChange={(e) =>
                                    handleUpdateDraftField(
                                      selectedDraft.id,
                                      'customJobDescription',
                                      e.target.value
                                    )
                                  }
                                  placeholder="Paste the full LinkedIn or company careers Job Description here (e.g. Market Entry, Unit Economics, Product Strategy, PRD, SQL, DCF Valuation, Brand P&L...) to recalculate your live MBA CV Health Score & missing keywords..."
                                  className="mt-2 w-full p-2.5 text-xs bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white border border-black/[0.08] dark:border-white/[0.1] rounded-xl focus:outline-none focus:border-[#0071E3]"
                                />
                              )}
                            </div>

                            {/* ATS STAR / Google-XYZ Impact Bullet Quantifier */}
                            {starXyzRewritesForSelected.length > 0 && (
                              <div className="pt-2 border-t border-black/[0.06] dark:border-white/[0.08]">
                                <div className="flex items-center justify-between">
                                  <button
                                    type="button"
                                    onClick={() => setShowStarBulletRewriter((prev) => !prev)}
                                    className="text-[11px] font-medium text-[#0071E3] dark:text-[#0A84FF] hover:underline inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <Wand2 className="w-3 h-3" />
                                    <span>
                                      Quantify Your Project Hook ({'{{MatchedProject}}'}) with Google-XYZ / McKinsey-STAR Formulas
                                    </span>
                                    {showStarBulletRewriter ? (
                                      <ChevronUp className="w-3 h-3" />
                                    ) : (
                                      <ChevronDown className="w-3 h-3" />
                                    )}
                                  </button>
                                </div>

                                {showStarBulletRewriter && (
                                  <div className="mt-2 grid grid-cols-1 gap-1.5">
                                    {starXyzRewritesForSelected.map((rw) => (
                                      <div
                                        key={rw.id}
                                        className="p-2.5 rounded-xl bg-[#F5F5F7] dark:bg-[#2C2C2E] border border-black/[0.06] dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                                      >
                                        <div className="space-y-0.5">
                                          <div className="text-[10px] font-semibold uppercase tracking-wider text-[#0071E3] dark:text-[#0A84FF]">
                                            {rw.formulaLabel}
                                          </div>
                                          <p className="text-[11px] text-[#1D1D1F] dark:text-[#F5F5F7]">
                                            &ldquo;...I {rw.rewrittenPainPoint}.&rdquo;
                                          </p>
                                        </div>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleApplyQuantifiedBullet(
                                              rw.rewrittenPainPoint,
                                              rw.formulaLabel
                                            )
                                          }
                                          className="px-3 py-1 text-[11px] font-medium text-white bg-[#0071E3] hover:bg-[#0077ED] rounded-full shrink-0 cursor-pointer"
                                        >
                                          Apply Bullet
                                        </button>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>

                          {/* Actionable Improvement Tips List */}
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                            {resumeHealth.tips.map((tip) => (
                              <div
                                key={tip.id}
                                className="p-3 rounded-xl bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] flex flex-col justify-between gap-2.5"
                              >
                                <div className="space-y-1">
                                  <div className="flex items-center justify-between gap-1.5">
                                    <span
                                      className={`text-[10px] font-semibold uppercase tracking-wider ${
                                        tip.severity === 'high'
                                          ? 'text-[#D70015] dark:text-[#FF453A]'
                                          : tip.severity === 'medium'
                                          ? 'text-[#B25000] dark:text-[#FF9F0A]'
                                          : 'text-[#248A3D] dark:text-[#30D158]'
                                      }`}
                                    >
                                      {tip.category === 'resume_link'
                                        ? 'MBA CV URL'
                                        : tip.category === 'tech_stack'
                                        ? 'MBA Competencies'
                                        : 'Pitch Alignment'}
                                    </span>
                                    {tip.severity === 'good' && (
                                      <CheckCircle2 className="w-3.5 h-3.5 text-[#34C759] dark:text-[#30D158] shrink-0" />
                                    )}
                                  </div>
                                  <div className="font-semibold text-[#1D1D1F] dark:text-white leading-snug">
                                    {tip.title}
                                  </div>
                                  <p className="text-[11px] text-[#86868B] leading-relaxed">
                                    {tip.detail}
                                  </p>
                                </div>

                                {tip.actionType && tip.actionLabel && (
                                  <button
                                    type="button"
                                    onClick={() => handleExecuteResumeTipAction(tip)}
                                    className="w-full mt-1 px-2.5 py-1.5 text-[11px] font-medium text-[#0071E3] dark:text-[#0A84FF] bg-[#0071E3]/[0.08] dark:bg-[#0A84FF]/[0.15] hover:bg-[#0071E3]/[0.14] rounded-lg transition-colors cursor-pointer text-center"
                                  >
                                    {tip.actionLabel}
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* MBA 3-Slide Case Tear-Down, 12-Min Coffee Chat, Case Interview, Live Project & Offer Negotiation Studio Drawer */}
                      {showMbaStudioDrawer &&
                        selectedDraftProspect &&
                        mbaCaseTeardownForSelected &&
                        coffeeChatKitForSelected &&
                        mbaInterviewKitForSelected &&
                        offerKitForSelected && (
                          <div className="px-5 py-4 bg-[#F5F5F7]/70 dark:bg-[#2C2C2E]/35 border-b border-black/[0.08] dark:border-white/[0.1] space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <GraduationCap className="w-4 h-4 text-[#0071E3] dark:text-[#0A84FF]" />
                                <span className="text-xs font-semibold text-[#1D1D1F] dark:text-white">
                                  MBA Placement &amp; Conversion Studio for {selectedDraft.company}
                                </span>
                              </div>

                              <div className="flex flex-wrap items-center gap-0.5 p-0.5 bg-[#E8E8ED] dark:bg-[#2C2C2E] rounded-[9px] text-xs">
                                <button
                                  type="button"
                                  onClick={() => setMbaStudioTab('case_teardown')}
                                  className={`px-2.5 py-1 rounded-[7px] font-medium transition-all cursor-pointer ${
                                    mbaStudioTab === 'case_teardown'
                                      ? 'bg-white dark:bg-[#3A3A3C] text-[#1D1D1F] dark:text-white shadow-2xs font-semibold'
                                      : 'text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white'
                                  }`}
                                >
                                  1. 3-Slide Case Tear-Down
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setMbaStudioTab('coffee_chat')}
                                  className={`px-2.5 py-1 rounded-[7px] font-medium transition-all cursor-pointer ${
                                    mbaStudioTab === 'coffee_chat'
                                      ? 'bg-white dark:bg-[#3A3A3C] text-[#1D1D1F] dark:text-white shadow-2xs font-semibold'
                                      : 'text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white'
                                  }`}
                                >
                                  2. 12-Min Coffee Chat
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setMbaStudioTab('case_interview')}
                                  className={`px-2.5 py-1 rounded-[7px] font-medium transition-all cursor-pointer ${
                                    mbaStudioTab === 'case_interview'
                                      ? 'bg-white dark:bg-[#3A3A3C] text-[#1D1D1F] dark:text-white shadow-2xs font-semibold'
                                      : 'text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white'
                                  }`}
                                >
                                  3. Case &amp; Guesstimate Prep
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setMbaStudioTab('live_project_ppo')}
                                  className={`px-2.5 py-1 rounded-[7px] font-medium transition-all cursor-pointer ${
                                    mbaStudioTab === 'live_project_ppo'
                                      ? 'bg-white dark:bg-[#3A3A3C] text-[#1D1D1F] dark:text-white shadow-2xs font-semibold'
                                      : 'text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white'
                                  }`}
                                >
                                  4. 4-Wk Live Project → PPO
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setMbaStudioTab('offer_negotiation')}
                                  className={`px-2.5 py-1 rounded-[7px] font-medium transition-all cursor-pointer ${
                                    mbaStudioTab === 'offer_negotiation'
                                      ? 'bg-white dark:bg-[#3A3A3C] text-[#1D1D1F] dark:text-white shadow-2xs font-semibold'
                                      : 'text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white'
                                  }`}
                                >
                                  5. Offer, PPO &amp; Fast-Track
                                </button>
                              </div>
                            </div>

                            {mbaStudioTab === 'case_teardown' && (
                              <div className="space-y-3">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                                  {mbaCaseTeardownForSelected.slides.map((slide) => (
                                    <div
                                      key={slide.slideNumber}
                                      className="p-3 rounded-xl bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] space-y-1"
                                    >
                                      <div className="text-[10px] font-semibold uppercase tracking-wider text-[#0071E3] dark:text-[#0A84FF]">
                                        {slide.slideNumber}
                                      </div>
                                      <div className="font-semibold text-[#1D1D1F] dark:text-white">
                                        {slide.title}
                                      </div>
                                      <p className="text-[11px] text-[#86868B] leading-relaxed">
                                        {slide.bullet}
                                      </p>
                                    </div>
                                  ))}
                                </div>
                                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                                  <span className="text-[11px] text-[#86868B]">
                                    Placement Coach Tip: Export this 1-page executive memo and attach it alongside your CV to 3.2x Hiring Manager replies.
                                  </span>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={handleDownloadExecutiveMemo}
                                      className="px-3 py-1 text-xs font-medium text-[#0071E3] dark:text-[#0A84FF] bg-white dark:bg-[#2C2C2E] border border-[#0071E3]/30 rounded-full inline-flex items-center gap-1 cursor-pointer"
                                      title="Download a clean 1-Page Printable Executive Case Memo (.HTML / Print to PDF)"
                                    >
                                      <Download className="w-3 h-3" />
                                      <span>Download 1-Page Executive Memo (PDF/HTML)</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        triggerCopy(
                                          'mba-teardown',
                                          mbaCaseTeardownForSelected.injectableSummary,
                                          '3-Slide Case Tear-Down Outline'
                                        )
                                      }
                                      className="px-3 py-1 text-xs font-medium text-[#1D1D1F] dark:text-white bg-white dark:bg-[#2C2C2E] border border-black/[0.1] dark:border-white/[0.12] rounded-full inline-flex items-center gap-1 cursor-pointer"
                                    >
                                      {copiedKey === 'mba-teardown' ? (
                                        <Check className="w-3 h-3 text-[#34C759]" />
                                      ) : (
                                        <Copy className="w-3 h-3" />
                                      )}
                                      <span>Copy 3-Slide Outline</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        handleUpdateDraftField(
                                          selectedDraft.id,
                                          'body',
                                          `${selectedDraft.body.trim()}\n\n${
                                            mbaCaseTeardownForSelected.injectableSummary
                                          }`
                                        );
                                        triggerCelebration('+35 XP · 3-Slide Case Summary Added');
                                        showToast(
                                          `Inserted 3-Slide Case Tear-Down Summary into ${selectedDraft.company} pitch`
                                        );
                                      }}
                                      className="px-3.5 py-1 text-xs font-medium text-white bg-[#0071E3] hover:bg-[#0077ED] dark:bg-[#0A84FF] rounded-full transition-colors cursor-pointer"
                                    >
                                      + Insert 3-Slide Summary into Email
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}

                            {mbaStudioTab === 'coffee_chat' && (
                              <div className="space-y-2.5 text-xs">
                                <div className="p-3 rounded-xl bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] space-y-1.5">
                                  <div className="font-semibold text-[#1D1D1F] dark:text-white">
                                    3 High-Signal Questions for Your 12-Minute Call with{' '}
                                    {selectedDraft.recipientName} ({selectedDraft.contactTitle}):
                                  </div>
                                  <ul className="space-y-1 text-[11px] text-[#86868B] leading-relaxed">
                                    {coffeeChatKitForSelected.questions.map((q, i) => (
                                      <li key={i}>{q}</li>
                                    ))}
                                  </ul>
                                </div>
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="text-[11px] text-[#86868B]">
                                    Done with the coffee chat? Convert the warm conversation into an internal Job ID referral immediately:
                                  </span>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <a
                                      href={buildGoogleCalendarReminderUrl({
                                        title: `12-Min Coffee Chat: ${selectedDraft.recipientName} (${selectedDraft.company})`,
                                        details: `3 Prepared Questions:\n${coffeeChatKitForSelected.questions.join('\n')}`,
                                        daysFromNow: 2,
                                        durationMinutes: 15
                                      })}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="px-3 py-1 text-xs font-medium text-[#1D1D1F] dark:text-white bg-white dark:bg-[#2C2C2E] border border-black/[0.1] dark:border-white/[0.12] rounded-full inline-flex items-center gap-1"
                                    >
                                      <span>+ Google Calendar Invite</span>
                                      <ExternalLink className="w-3 h-3" />
                                    </a>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        triggerCopy(
                                          'coffee-questions',
                                          coffeeChatKitForSelected.questions.join('\n\n'),
                                          '12-Min Coffee Chat Agenda'
                                        )
                                      }
                                      className="px-3 py-1 text-xs font-medium text-[#1D1D1F] dark:text-white bg-white dark:bg-[#2C2C2E] border border-black/[0.1] dark:border-white/[0.12] rounded-full inline-flex items-center gap-1 cursor-pointer"
                                    >
                                      <Copy className="w-3 h-3" />
                                      <span>Copy 3 Questions</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        handleUpdateDraftField(
                                          selectedDraft.id,
                                          'subject',
                                          `Thank you for the coffee chat, ${selectedDraftProspect.firstName}! (${selectedDraft.role} · ${selectedDraft.jobId})`
                                        );
                                        handleUpdateDraftField(
                                          selectedDraft.id,
                                          'body',
                                          coffeeChatKitForSelected.postCallFollowUpEmail
                                        );
                                        triggerCelebration('+40 XP · Loaded Post-Coffee-Chat Referral Note');
                                        showToast(
                                          `Loaded Post-Coffee-Chat Thank You & Referral Conversion email for ${selectedDraft.recipientName}`
                                        );
                                      }}
                                      className="px-3.5 py-1 text-xs font-medium text-white bg-[#0071E3] hover:bg-[#0077ED] dark:bg-[#0A84FF] rounded-full transition-colors cursor-pointer"
                                    >
                                      Load Post-Call Referral Conversion Email
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}

                            {mbaStudioTab === 'case_interview' && (
                              <div className="space-y-2.5 text-xs">
                                <div className="p-3 rounded-xl bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] space-y-1">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#0071E3] dark:text-[#0A84FF]">
                                      60-Second &ldquo;Why Me + Why {selectedDraft.company}&rdquo; Intro Script
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        triggerCopy(
                                          'elevator-pitch',
                                          mbaInterviewKitForSelected.elevatorPitch60Sec,
                                          '60-second elevator pitch'
                                        )
                                      }
                                      className="text-[11px] font-medium text-[#0071E3] dark:text-[#0A84FF] hover:underline cursor-pointer"
                                    >
                                      Copy Intro Script
                                    </button>
                                  </div>
                                  <p className="text-[11px] text-[#1D1D1F] dark:text-[#F5F5F7] italic leading-relaxed">
                                    {mbaInterviewKitForSelected.elevatorPitch60Sec}
                                  </p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                                  {mbaInterviewKitForSelected.casePrompts.map((cp) => (
                                    <div
                                      key={cp.type}
                                      className="p-3 rounded-xl bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] space-y-1.5"
                                    >
                                      <div className="text-[10px] font-semibold uppercase tracking-wider text-[#86868B]">
                                        {cp.type}
                                      </div>
                                      <p className="font-semibold text-[#1D1D1F] dark:text-white leading-snug">
                                        {cp.prompt}
                                      </p>
                                      <p className="text-[11px] text-[#86868B] font-mono leading-relaxed">
                                        <strong className="text-[#1D1D1F] dark:text-[#F5F5F7]">MECE Approach:</strong> {cp.meceFramework}
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {mbaStudioTab === 'live_project_ppo' && (
                              <div className="space-y-2.5 text-xs">
                                <div className="p-3 rounded-xl bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] space-y-1.5">
                                  <div className="font-semibold text-[#1D1D1F] dark:text-white">
                                    Why Pitch a 4-Week Semester Live Project to {selectedDraft.company}?
                                  </div>
                                  <p className="text-[11px] text-[#86868B] leading-relaxed">
                                    Off-campus job portals often receive 3,000+ applications per role. Proposing a scoped <strong className="text-[#1D1D1F] dark:text-[#F5F5F7]">4-week part-time Live Project (12–15 hrs/week)</strong> to {selectedDraft.recipientName} lets you bypass HR queues, prove execution firsthand, and convert directly into a Summer Internship or Pre-Placement Offer (PPO).
                                  </p>
                                </div>
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="text-[11px] text-[#86868B]">
                                    Ready-to-send 4-week Live Project proposal tailored to {selectedDraft.company}:
                                  </span>
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        triggerCopy(
                                          'live-project-pitch',
                                          mbaInterviewKitForSelected.liveProjectToPpoEmail,
                                          '4-Week Live Project pitch'
                                        )
                                      }
                                      className="px-3 py-1 text-xs font-medium text-[#1D1D1F] dark:text-white bg-white dark:bg-[#2C2C2E] border border-black/[0.1] dark:border-white/[0.12] rounded-full inline-flex items-center gap-1 cursor-pointer"
                                    >
                                      <Copy className="w-3 h-3" />
                                      <span>Copy Live Project Pitch</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        handleUpdateDraftField(
                                          selectedDraft.id,
                                          'subject',
                                          `4-Week Live Project proposal for ${selectedDraft.company} (${selectedDraft.role}) — ${studentProfile.fullName}`
                                        );
                                        handleUpdateDraftField(
                                          selectedDraft.id,
                                          'body',
                                          mbaInterviewKitForSelected.liveProjectToPpoEmail
                                        );
                                        triggerCelebration('+45 XP · Loaded 4-Week Live Project → PPO Pitch');
                                        showToast(
                                          `Loaded 4-Week Live Project → PPO pitch for ${selectedDraft.company}`
                                        );
                                      }}
                                      className="px-3.5 py-1 text-xs font-medium text-white bg-[#0071E3] hover:bg-[#0077ED] dark:bg-[#0A84FF] rounded-full transition-colors cursor-pointer"
                                    >
                                      Load 4-Week Live Project → PPO Pitch into Composer
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}

                            {mbaStudioTab === 'offer_negotiation' && (
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                                <div className="p-3 rounded-xl bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] flex flex-col justify-between gap-2">
                                  <div className="space-y-1">
                                    <div className="text-[10px] font-semibold uppercase tracking-wider text-[#0071E3] dark:text-[#0A84FF]">
                                      1. Competing-Offer Fast-Track
                                    </div>
                                    <div className="font-semibold text-[#1D1D1F] dark:text-white">
                                      Accelerate Final Round Before Deadline
                                    </div>
                                    <p className="text-[11px] text-[#86868B] leading-relaxed">
                                      Politely notify {selectedDraft.company} that you have an exploding offer deadline so they fast-track your final interview round.
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      handleUpdateDraftField(
                                        selectedDraft.id,
                                        'subject',
                                        offerKitForSelected.competingOfferFastTrackSubject
                                      );
                                      handleUpdateDraftField(
                                        selectedDraft.id,
                                        'body',
                                        offerKitForSelected.competingOfferFastTrackEmail
                                      );
                                      triggerCelebration('+40 XP · Loaded Competing-Offer Fast-Track');
                                      showToast(`Loaded Competing-Offer Fast-Track email for ${selectedDraft.company}`);
                                    }}
                                    className="w-full px-3 py-1.5 text-[11px] font-medium text-white bg-[#0071E3] hover:bg-[#0077ED] rounded-lg cursor-pointer"
                                  >
                                    Load Fast-Track Script
                                  </button>
                                </div>

                                <div className="p-3 rounded-xl bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] flex flex-col justify-between gap-2">
                                  <div className="space-y-1">
                                    <div className="text-[10px] font-semibold uppercase tracking-wider text-[#248A3D] dark:text-[#30D158]">
                                      2. Stipend / CTC Negotiation
                                    </div>
                                    <div className="font-semibold text-[#1D1D1F] dark:text-white">
                                      Data-Backed Compensation Review
                                    </div>
                                    <p className="text-[11px] text-[#86868B] leading-relaxed">
                                      Request a 12–15% base/stipend adjustment or joining bonus anchored to cohort benchmarks and immediate sign-on commitment.
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      handleUpdateDraftField(
                                        selectedDraft.id,
                                        'subject',
                                        offerKitForSelected.negotiationSubject
                                      );
                                      handleUpdateDraftField(
                                        selectedDraft.id,
                                        'body',
                                        offerKitForSelected.negotiationEmail
                                      );
                                      triggerCelebration('+50 XP · Loaded Offer Negotiation Script');
                                      showToast(`Loaded Compensation / Stipend Negotiation email for ${selectedDraft.company}`);
                                    }}
                                    className="w-full px-3 py-1.5 text-[11px] font-medium text-white bg-[#0071E3] hover:bg-[#0077ED] rounded-lg cursor-pointer"
                                  >
                                    Load Negotiation Script
                                  </button>
                                </div>

                                <div className="p-3 rounded-xl bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] flex flex-col justify-between gap-2">
                                  <div className="space-y-1">
                                    <div className="text-[10px] font-semibold uppercase tracking-wider text-[#B25000] dark:text-[#FF9F0A]">
                                      3. Day-1 Internship → PPO Charter
                                    </div>
                                    <div className="font-semibold text-[#1D1D1F] dark:text-white">
                                      30-60-90 Day Return Offer Plan
                                    </div>
                                    <p className="text-[11px] text-[#86868B] leading-relaxed">
                                      Lock in written 30-60-90 day success metrics with {selectedDraft.recipientName} so your internship converts into a full-time PPO.
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      handleUpdateDraftField(
                                        selectedDraft.id,
                                        'subject',
                                        offerKitForSelected.ppoCharterSubject
                                      );
                                      handleUpdateDraftField(
                                        selectedDraft.id,
                                        'body',
                                        offerKitForSelected.ppoCharterEmail
                                      );
                                      triggerCelebration('+50 XP · Loaded 30-60-90 Day PPO Charter');
                                      showToast(`Loaded 30-60-90 Day PPO Conversion Charter email for ${selectedDraft.company}`);
                                    }}
                                    className="w-full px-3 py-1.5 text-[11px] font-medium text-white bg-[#0071E3] hover:bg-[#0077ED] rounded-lg cursor-pointer"
                                  >
                                    Load PPO Charter Script
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                      {/* Companion LinkedIn 300-Character Connection Note + Cold-to-Warm Alumni Bridge Finder */}
                      {showLinkedInCompanion && selectedDraftProspect && (
                        <div className="px-5 py-3 bg-[#F5F5F7] dark:bg-[#2C2C2E]/60 border-b border-black/[0.06] dark:border-white/[0.08] space-y-2.5">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <div className="flex items-center gap-2">
                              <MessageSquareText className="w-3.5 h-3.5 text-[#0071E3] dark:text-[#0A84FF]" />
                              <span className="font-semibold text-[#1D1D1F] dark:text-white">
                                Companion LinkedIn Connection Note &amp; Warm Alumni Bridge for {selectedDraft.company}
                              </span>
                              <span className="font-mono text-[11px] text-[#86868B] tabular-nums">
                                ({linkedInNoteForSelected.length}/300 chars)
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                triggerCopy(
                                  'linkedin-note',
                                  linkedInNoteForSelected,
                                  'LinkedIn 300-char connection note'
                                )
                              }
                              className="px-3 py-1 text-xs font-medium text-white bg-[#0071E3] hover:bg-[#0077ED] rounded-full inline-flex items-center gap-1 cursor-pointer"
                            >
                              {copiedKey === 'linkedin-note' ? (
                                <Check className="w-3 h-3" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                              <span>Copy LinkedIn Note</span>
                            </button>
                          </div>
                          <p className="text-xs text-[#1D1D1F] dark:text-[#F5F5F7] bg-white dark:bg-[#1C1C1E] p-3 rounded-xl border border-black/[0.06] dark:border-white/[0.08] font-mono leading-relaxed">
                            {linkedInNoteForSelected}
                          </p>
                          {warmBridgeLinksForSelected.length > 0 && (
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                              {warmBridgeLinksForSelected.map((bridge) => (
                                <a
                                  key={bridge.id}
                                  href={bridge.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-2.5 rounded-xl bg-white dark:bg-[#1C1C1E] hover:border-[#0071E3] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-2 text-xs transition-colors"
                                >
                                  <div className="min-w-0">
                                    <div className="font-semibold text-[#0071E3] dark:text-[#0A84FF] truncate">
                                      {bridge.label}
                                    </div>
                                    <div className="text-[10px] text-[#86868B] truncate">
                                      {bridge.subtitle}
                                    </div>
                                  </div>
                                  <ExternalLink className="w-3.5 h-3.5 text-[#86868B] shrink-0" />
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Off-Campus Pre-Send Guardrail Banner */}
                      {(deliverability.unmergedTagsFound.length > 0 ||
                        deliverability.missingEmailValid ||
                        deliverability.spamTriggersFound.length > 0 ||
                        deliverability.missingSheetFields.length > 0 ||
                        !deliverability.hasResumeReference) && (
                        <div className="px-5 py-3 bg-[#FF9F0A]/[0.08] dark:bg-[#FF9F0A]/[0.14] border-b border-[#FF9F0A]/25 flex items-start gap-2.5 text-xs text-[#1D1D1F] dark:text-[#F5F5F7]">
                          <AlertCircle className="w-4 h-4 text-[#B25000] dark:text-[#FF9F0A] shrink-0 mt-0.5" />
                          <div className="space-y-1">
                            <div className="font-semibold text-[#B25000] dark:text-[#FF9F0A]">
                              Off-Campus Application Readiness Check
                            </div>
                            <ul className="space-y-0.5 text-[#86868B]">
                              {!deliverability.hasResumeReference && (
                                <li>
                                  No Resume link detected in body — click{' '}
                                  <button
                                    type="button"
                                    onClick={() => handleInsertDraftSnippet('resume')}
                                    className="font-semibold text-[#0071E3] dark:text-[#0A84FF] hover:underline cursor-pointer"
                                  >
                                    + Insert Resume Link
                                  </button>{' '}
                                  so the recruiter can open your CV immediately.
                                </li>
                              )}
                              {deliverability.unmergedTagsFound.length > 0 && (
                                <li>
                                  Unmerged template variables detected:{' '}
                                  <span className="font-mono font-semibold text-[#1D1D1F] dark:text-white">
                                    {deliverability.unmergedTagsFound.join(', ')}
                                  </span>
                                </li>
                              )}
                              {deliverability.missingEmailValid && (
                                <li>
                                  Recipient email address appears incomplete or invalid:{' '}
                                  <span className="font-mono">{selectedDraft.toEmail}</span>
                                </li>
                              )}
                              {deliverability.missingSheetFields.length > 0 && (
                                <li>
                                  Empty target sheet fields for this company:{' '}
                                  <span className="font-mono">
                                    {deliverability.missingSheetFields.join(', ')}
                                  </span>
                                </li>
                              )}
                              {deliverability.spamTriggersFound.length > 0 && (
                                <li>
                                  Phrases that hurt recruiter reply rates detected:{' '}
                                  <span className="font-mono font-semibold">
                                    {deliverability.spamTriggersFound.join(', ')}
                                  </span>
                                </li>
                              )}
                            </ul>
                          </div>
                        </div>
                      )}

                      {/* Collapsible Target Row & Student Snippet Injector Bar */}
                      {selectedDraftProspect && (
                        <div className="border-b border-black/[0.06] dark:border-white/[0.08] bg-[#F5F5F7]/50 dark:bg-[#2C2C2E]/25 px-5 py-2.5 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => setShowSourceRowDrawer((prev) => !prev)}
                              className="text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F7] inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <Briefcase className="w-3.5 h-3.5 text-[#0071E3] dark:text-[#0A84FF]" />
                              <span>
                                Target Context: <strong>{selectedDraftProspect.company}</strong> ·{' '}
                                {selectedDraftProspect.role} ({selectedDraftProspect.jobId})
                              </span>
                              {showSourceRowDrawer ? (
                                <ChevronUp className="w-3.5 h-3.5 text-[#86868B]" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5 text-[#86868B]" />
                              )}
                            </button>

                            {/* Quick 1-Click Apple Snippet Injectors */}
                            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                              <span className="text-[#86868B]">Insert:</span>
                              <button
                                type="button"
                                onClick={() => handleInsertDraftSnippet('resume')}
                                className="px-2.5 py-0.5 font-medium text-[#0071E3] dark:text-[#0A84FF] bg-[#0071E3]/10 hover:bg-[#0071E3]/15 rounded-full transition-colors cursor-pointer whitespace-nowrap shrink-0"
                              >
                                + Resume Link
                              </button>
                              <button
                                type="button"
                                onClick={() => handleInsertDraftSnippet('coffee_chat')}
                                className="px-2.5 py-0.5 font-medium text-[#1D1D1F] dark:text-[#F5F5F7] bg-[#E8E8ED] dark:bg-[#2C2C2E] hover:bg-[#D2D2D7] dark:hover:bg-[#3A3A3C] rounded-full transition-colors cursor-pointer whitespace-nowrap shrink-0"
                              >
                                + 12-Min Coffee Chat
                              </button>
                              <button
                                type="button"
                                onClick={() => handleInsertDraftSnippet('slots')}
                                className="px-2.5 py-0.5 font-medium text-[#1D1D1F] dark:text-[#F5F5F7] bg-[#E8E8ED] dark:bg-[#2C2C2E] hover:bg-[#D2D2D7] dark:hover:bg-[#3A3A3C] rounded-full transition-colors cursor-pointer whitespace-nowrap shrink-0"
                                title="Insert real upcoming afternoon time slots for a 12-minute coffee chat"
                              >
                                + Availability Slots
                              </button>
                              <button
                                type="button"
                                onClick={() => handleInsertDraftSnippet('case_deck')}
                                className="px-2.5 py-0.5 font-medium text-[#1D1D1F] dark:text-[#F5F5F7] bg-[#E8E8ED] dark:bg-[#2C2C2E] hover:bg-[#D2D2D7] dark:hover:bg-[#3A3A3C] rounded-full transition-colors cursor-pointer whitespace-nowrap shrink-0"
                              >
                                + Case Tear-Down Deck
                              </button>
                              <button
                                type="button"
                                onClick={() => handleInsertDraftSnippet('blurb')}
                                className="px-2.5 py-0.5 font-medium text-[#1D1D1F] dark:text-[#F5F5F7] bg-[#E8E8ED] dark:bg-[#2C2C2E] hover:bg-[#D2D2D7] dark:hover:bg-[#3A3A3C] rounded-full transition-colors cursor-pointer whitespace-nowrap shrink-0"
                              >
                                + 3rd-Person Blurb
                              </button>
                              <button
                                type="button"
                                onClick={() => handleInsertDraftSnippet('github')}
                                className="px-2.5 py-0.5 font-medium text-[#1D1D1F] dark:text-white bg-[#E8E8ED] dark:bg-[#2C2C2E] hover:bg-[#D2D2D7] dark:hover:bg-[#3A3A3C] rounded-full transition-colors cursor-pointer whitespace-nowrap shrink-0"
                              >
                                + Case Vault &amp; LinkedIn
                              </button>
                              <button
                                type="button"
                                onClick={() => handleInsertDraftSnippet('noc')}
                                className="px-2.5 py-0.5 font-medium text-[#1D1D1F] dark:text-white bg-[#E8E8ED] dark:bg-[#2C2C2E] hover:bg-[#D2D2D7] dark:hover:bg-[#3A3A3C] rounded-full transition-colors cursor-pointer whitespace-nowrap shrink-0"
                              >
                                + Summer / Live Project NOC
                              </button>
                            </div>
                          </div>

                          {showSourceRowDrawer && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-black/[0.06] dark:border-white/[0.08] text-xs pb-1">
                              <div className="bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] rounded-xl p-2.5 space-y-1.5">
                                <div className="flex items-center justify-between">
                                  <span className="font-mono text-[11px] text-[#0071E3] dark:text-[#0A84FF]">
                                    {'{{CompanyHook}}'}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleUpdateDraftField(
                                        selectedDraft.id,
                                        'body',
                                        `${selectedDraft.body}\n${selectedDraftProspect.observation}`
                                      )
                                    }
                                    className="text-[11px] font-semibold text-[#0071E3] dark:text-[#0A84FF] hover:underline cursor-pointer"
                                  >
                                    + Insert
                                  </button>
                                </div>
                                <input
                                  type="text"
                                  value={selectedDraftProspect.observation}
                                  onChange={(e) =>
                                    handleUpdateProspectCell(
                                      selectedDraftProspect.id,
                                      'observation',
                                      e.target.value,
                                      true
                                    )
                                  }
                                  className="w-full px-2 py-1 text-xs bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white border border-black/[0.06] dark:border-white/[0.08] rounded-lg focus:outline-none focus:border-[#0071E3]"
                                />
                              </div>

                              <div className="bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] rounded-xl p-2.5 space-y-1.5">
                                <div className="flex items-center justify-between">
                                  <span className="font-mono text-[11px] text-[#0071E3] dark:text-[#0A84FF]">
                                    {'{{MatchedProject}}'}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleUpdateDraftField(
                                        selectedDraft.id,
                                        'body',
                                        `${selectedDraft.body}\n${selectedDraftProspect.painPoint}`
                                      )
                                    }
                                    className="text-[11px] font-semibold text-[#0071E3] dark:text-[#0A84FF] hover:underline cursor-pointer"
                                  >
                                    + Insert
                                  </button>
                                </div>
                                <input
                                  type="text"
                                  value={selectedDraftProspect.painPoint}
                                  onChange={(e) =>
                                    handleUpdateProspectCell(
                                      selectedDraftProspect.id,
                                      'painPoint',
                                      e.target.value,
                                      true
                                    )
                                  }
                                  className="w-full px-2 py-1 text-xs bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white border border-black/[0.06] dark:border-white/[0.08] rounded-lg focus:outline-none focus:border-[#0071E3]"
                                />
                              </div>

                              <div className="bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] rounded-xl p-2.5 space-y-1.5">
                                <div className="flex items-center justify-between">
                                  <span className="font-mono text-[11px] text-[#0071E3] dark:text-[#0A84FF]">
                                    {'{{CustomHook}}'}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleUpdateDraftField(
                                        selectedDraft.id,
                                        'body',
                                        `${selectedDraft.body}\n${selectedDraftProspect.customHook}`
                                      )
                                    }
                                    className="text-[11px] font-semibold text-[#0071E3] dark:text-[#0A84FF] hover:underline cursor-pointer"
                                  >
                                    + Insert
                                  </button>
                                </div>
                                <input
                                  type="text"
                                  value={selectedDraftProspect.customHook}
                                  onChange={(e) =>
                                    handleUpdateProspectCell(
                                      selectedDraftProspect.id,
                                      'customHook',
                                      e.target.value,
                                      true
                                    )
                                  }
                                  className="w-full px-2 py-1 text-xs bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white border border-black/[0.06] dark:border-white/[0.08] rounded-lg focus:outline-none focus:border-[#0071E3]"
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Apple Mail Seamless Envelope Header Rows + Writing Canvas */}
                      <div className="px-6 py-4">
                        <div
                          className={`mx-auto transition-all ${
                            mobilePreviewWidth
                              ? 'max-w-[375px] border border-black/[0.12] dark:border-white/[0.15] rounded-2xl p-4 bg-[#F5F5F7]/60 dark:bg-[#2C2C2E]/40'
                              : 'w-full'
                          }`}
                        >
                          {/* Seamless Email Envelope Header Lines */}
                          <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08] border-b border-black/[0.06] dark:border-white/[0.08] text-xs">
                            {/* From Row */}
                            <div className="py-2 flex items-center justify-between gap-3">
                              <div className="flex items-center gap-3 flex-1 min-w-0">
                                <span className="text-[#86868B] font-medium w-16 shrink-0">
                                  From
                                </span>
                                <input
                                  type="text"
                                  aria-label="Sender identity"
                                  value={senderIdentity}
                                  onChange={(e) => setSenderIdentity(e.target.value)}
                                  className="w-full bg-transparent text-[#1D1D1F] dark:text-[#F5F5F7] font-mono text-xs focus:outline-none"
                                />
                              </div>
                              <span className="text-[11px] text-[#86868B] hidden sm:inline whitespace-nowrap">
                                {OUTREACH_CATEGORY_LABELS[selectedDraft.outreachType]}
                              </span>
                            </div>

                            {/* To Row + Corporate Email Pattern Finder */}
                            <div className="py-2 space-y-2">
                              <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                  <span className="text-[#86868B] font-medium w-16 shrink-0">
                                    To
                                  </span>
                                  <input
                                    id="draft-to-email"
                                    type="email"
                                    aria-label="Recipient email"
                                    value={selectedDraft.toEmail}
                                    onChange={(e) =>
                                      handleUpdateDraftField(
                                        selectedDraft.id,
                                        'toEmail',
                                        e.target.value
                                      )
                                    }
                                    className="w-full bg-transparent font-mono text-xs font-medium text-[#1D1D1F] dark:text-white focus:outline-none"
                                  />
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => setShowEmailPatternHelper((prev) => !prev)}
                                    className="px-2 py-0.5 text-[11px] font-medium text-[#0071E3] dark:text-[#0A84FF] bg-[#0071E3]/10 rounded-full hover:bg-[#0071E3]/15 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                                    title="Guess corporate email formats for this contact"
                                  >
                                    <AtSign className="w-3 h-3" />
                                    <span>Email Formats</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      triggerCopy('to', selectedDraft.toEmail, 'recipient email')
                                    }
                                    className="p-1 text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white rounded cursor-pointer"
                                    title="Copy recipient email"
                                  >
                                    {copiedKey === 'to' ? (
                                      <Check className="w-3.5 h-3.5 text-[#34C759]" />
                                    ) : (
                                      <Copy className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                </div>
                              </div>

                              {/* Corporate Work Email Pattern Picker */}
                              {showEmailPatternHelper && emailPatternsForSelected.length > 0 && (
                                <div className="p-2.5 bg-[#F5F5F7] dark:bg-[#2C2C2E] rounded-xl border border-black/[0.06] dark:border-white/[0.08] space-y-1.5">
                                  <div className="flex items-center justify-between text-[11px] text-[#86868B]">
                                    <span>
                                      Verified work email patterns for{' '}
                                      <strong className="text-[#1D1D1F] dark:text-white">
                                        {selectedDraft.recipientName}
                                      </strong>{' '}
                                      at {selectedDraft.company} (click to use):
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => setShowEmailPatternHelper(false)}
                                      className="hover:underline cursor-pointer"
                                    >
                                      Hide
                                    </button>
                                  </div>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                    {emailPatternsForSelected.map((pat) => (
                                      <button
                                        key={pat.email}
                                        type="button"
                                        onClick={() => {
                                          handleUpdateDraftField(
                                            selectedDraft.id,
                                            'toEmail',
                                            pat.email
                                          );
                                          if (selectedDraftProspect) {
                                            handleUpdateProspectCell(
                                              selectedDraftProspect.id,
                                              'email',
                                              pat.email,
                                              false
                                            );
                                          }
                                          setShowEmailPatternHelper(false);
                                          showToast(`Set recipient email to ${pat.email}`);
                                        }}
                                        className="px-2.5 py-1.5 text-left bg-white dark:bg-[#1C1C1E] hover:border-[#0071E3] border border-black/[0.06] dark:border-white/[0.08] rounded-lg flex items-center justify-between gap-2 cursor-pointer"
                                      >
                                        <span className="font-mono text-[11px] font-medium text-[#0071E3] dark:text-[#0A84FF] truncate">
                                          {pat.email}
                                        </span>
                                        <span className="text-[10px] text-[#86868B] shrink-0">
                                          {pat.likelihood}
                                        </span>
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Subject Row + 1-Click Executive Subject Line Optimizer */}
                            <div className="py-2.5 space-y-2">
                              <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                  <span className="text-[#86868B] font-medium w-16 shrink-0">
                                    Subject
                                  </span>
                                  {composerViewMode === 'highlight' ? (
                                    <div className="text-sm font-semibold text-[#1D1D1F] dark:text-white truncate">
                                      {segmentTextWithVariables(
                                        selectedDraft.subject,
                                        selectedDraftProspect,
                                        studentProfile
                                      ).map((seg, i) =>
                                        seg.variableName ? (
                                          <span
                                            key={i}
                                            className={
                                              seg.sourceType === 'profile'
                                                ? 'bg-[#34C759]/15 text-[#1D1D1F] dark:text-[#30D158] border-b border-[#34C759] px-1 rounded-xs'
                                                : 'bg-[#0071E3]/15 text-[#1D1D1F] dark:text-[#409CFF] border-b border-[#0071E3] px-1 rounded-xs'
                                            }
                                            title={`Merged from {{${seg.variableName}}}`}
                                          >
                                            {seg.text}
                                          </span>
                                        ) : (
                                          <span key={i}>{seg.text}</span>
                                        )
                                      )}
                                    </div>
                                  ) : (
                                    <input
                                      id="draft-subject"
                                      type="text"
                                      aria-label="Draft subject line"
                                      value={selectedDraft.subject}
                                      onChange={(e) =>
                                        handleUpdateDraftField(
                                          selectedDraft.id,
                                          'subject',
                                          e.target.value
                                        )
                                      }
                                      className="w-full bg-transparent text-sm font-semibold text-[#1D1D1F] dark:text-white focus:outline-none"
                                    />
                                  )}
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => setShowSubjectVariants((prev) => !prev)}
                                    className="px-2 py-0.5 text-[11px] font-medium text-[#0071E3] dark:text-[#0A84FF] bg-[#0071E3]/10 hover:bg-[#0071E3]/15 rounded-full inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                                    title="Swap between 4 proven high-open-rate subject lines for this company"
                                  >
                                    <Wand2 className="w-3 h-3" />
                                    <span>Subject Hooks</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      triggerCopy('subject', selectedDraft.subject, 'subject line')
                                    }
                                    className="text-[11px] font-medium text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white inline-flex items-center gap-1 shrink-0 cursor-pointer"
                                  >
                                    {copiedKey === 'subject' ? (
                                      <Check className="w-3 h-3 text-[#34C759]" />
                                    ) : (
                                      <Copy className="w-3 h-3" />
                                    )}
                                    <span>Copy</span>
                                  </button>
                                </div>
                              </div>

                              {showSubjectVariants && subjectVariantsForSelected.length > 0 && (
                                <div className="p-2.5 bg-[#F5F5F7] dark:bg-[#2C2C2E] rounded-xl border border-black/[0.06] dark:border-white/[0.08] space-y-1.5">
                                  <div className="flex items-center justify-between text-[11px] text-[#86868B]">
                                    <span>
                                      High-open-rate executive subject lines for{' '}
                                      <strong className="text-[#1D1D1F] dark:text-white">
                                        {selectedDraft.company}
                                      </strong>{' '}
                                      (click to apply):
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => setShowSubjectVariants(false)}
                                      className="hover:underline cursor-pointer"
                                    >
                                      Hide
                                    </button>
                                  </div>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                    {subjectVariantsForSelected.map((variant) => (
                                      <button
                                        key={variant.label}
                                        type="button"
                                        onClick={() => {
                                          handleUpdateDraftField(
                                            selectedDraft.id,
                                            'subject',
                                            variant.subject
                                          );
                                          setShowSubjectVariants(false);
                                          showToast(`Applied "${variant.label}" subject line`);
                                        }}
                                        className="px-2.5 py-1.5 text-left bg-white dark:bg-[#1C1C1E] hover:border-[#0071E3] border border-black/[0.06] dark:border-white/[0.08] rounded-lg space-y-0.5 cursor-pointer"
                                      >
                                        <div className="text-[10px] font-semibold uppercase tracking-wider text-[#0071E3] dark:text-[#0A84FF]">
                                          {variant.label}
                                        </div>
                                        <div className="text-xs font-medium text-[#1D1D1F] dark:text-white truncate">
                                          {variant.subject}
                                        </div>
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Mobile Push Notification Snippet Preview Row */}
                            <div className="py-2 flex items-center justify-between gap-3 text-[11px]">
                              <div className="flex items-center gap-3 min-w-0">
                                <span className="text-[#86868B] font-medium w-16 shrink-0">
                                  Snippet
                                </span>
                                <span className="font-mono text-[#86868B] truncate">
                                  {deliverability.mobileSnippet}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  triggerCopy('body', selectedDraft.body, 'email body')
                                }
                                className="text-[11px] font-medium text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white inline-flex items-center gap-1 shrink-0 cursor-pointer"
                              >
                                {copiedKey === 'body' ? (
                                  <Check className="w-3 h-3 text-[#34C759]" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                                <span>Copy Body</span>
                              </button>
                            </div>
                          </div>

                          {/* MODE 1: EDITORIAL WRITING CANVAS */}
                          {composerViewMode === 'edit' && (
                            <div className="pt-4">
                              <textarea
                                id="draft-body"
                                aria-label="Email Draft Body"
                                rows={14}
                                value={selectedDraft.body}
                                onChange={(e) =>
                                  handleUpdateDraftField(selectedDraft.id, 'body', e.target.value)
                                }
                                className="w-full py-1 text-[15px] text-[#1D1D1F] dark:text-[#F5F5F7] leading-[1.68] bg-transparent border-0 focus:outline-none resize-y"
                              />
                            </div>
                          )}

                          {/* MODE 2: HIGHLIGHT MERGED VARIABLES */}
                          {composerViewMode === 'highlight' && (
                            <div className="space-y-3 pt-4">
                              <div className="flex items-center justify-between text-xs text-[#86868B]">
                                <span>
                                  Blue = Sheet Row cells · Green = Your Student Profile links:
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setComposerViewMode('edit')}
                                  className="text-[#0071E3] dark:text-[#0A84FF] font-semibold hover:underline cursor-pointer"
                                >
                                  Click to Edit Text
                                </button>
                              </div>

                              <div className="py-2 text-[15px] text-[#1D1D1F] dark:text-[#F5F5F7] whitespace-pre-wrap leading-[1.68] min-h-[290px]">
                                {segmentTextWithVariables(
                                  selectedDraft.body,
                                  selectedDraftProspect,
                                  studentProfile
                                ).map((seg, i) =>
                                  seg.variableName ? (
                                    <span
                                      key={i}
                                      className={
                                        seg.sourceType === 'profile'
                                          ? 'bg-[#34C759]/15 text-[#1D1D1F] dark:text-[#30D158] border-b-2 border-[#34C759] px-1 rounded-xs'
                                          : 'bg-[#0071E3]/15 text-[#1D1D1F] dark:text-[#409CFF] border-b-2 border-[#0071E3] px-1 rounded-xs'
                                      }
                                      title={`Variable: {{${seg.variableName}}}`}
                                    >
                                      {seg.text}
                                    </span>
                                  ) : (
                                    <span key={i}>{seg.text}</span>
                                  )
                                )}
                              </div>
                            </div>
                          )}

                          {/* MODE 3: DIFF COMPARISON (TEMPLATE VS EDITED DRAFT) */}
                          {composerViewMode === 'diff' && baselineTemplateOutput && (
                            <div className="space-y-3 pt-4">
                              <div className="flex items-center justify-between text-xs text-[#86868B]">
                                <span>
                                  Side-by-side comparison between initial template merge and your edited pitch:
                                </span>
                                <span className="font-mono">
                                  {selectedDraft.hasManualEdits
                                    ? 'Manual edits active'
                                    : 'Matches base template'}
                                </span>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="p-4 bg-[#F5F5F7] dark:bg-[#2C2C2E]/50 border border-black/[0.06] dark:border-white/[0.08] rounded-xl space-y-2">
                                  <div className="text-[11px] font-semibold text-[#86868B] border-b border-black/[0.06] dark:border-white/[0.08] pb-1.5">
                                    Original Template Merge
                                  </div>
                                  <div className="text-xs font-semibold text-[#1D1D1F] dark:text-white">
                                    {baselineTemplateOutput.subject}
                                  </div>
                                  <div className="text-xs text-[#86868B] whitespace-pre-wrap leading-relaxed">
                                    {baselineTemplateOutput.body}
                                  </div>
                                </div>

                                <div className="p-4 bg-[#0071E3]/[0.05] dark:bg-[#0A84FF]/[0.1] border border-[#0071E3]/25 rounded-xl space-y-2">
                                  <div className="text-[11px] font-semibold text-[#0071E3] dark:text-[#0A84FF] border-b border-[#0071E3]/20 pb-1.5">
                                    Current Reviewed Pitch
                                  </div>
                                  <div className="text-xs font-semibold text-[#1D1D1F] dark:text-white">
                                    {selectedDraft.subject}
                                  </div>
                                  <div className="text-xs text-[#1D1D1F] dark:text-[#F5F5F7] whitespace-pre-wrap leading-relaxed">
                                    {selectedDraft.body}
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Student Application Readiness Meter + Primary Save to Gmail Actions */}
                        <div className="pt-4 mt-2 border-t border-black/[0.06] dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums">
                            <span
                              className={
                                deliverability.wordCountState === 'optimal'
                                  ? 'text-[#248A3D] dark:text-[#30D158] font-semibold'
                                  : 'text-amber-600 dark:text-amber-400 font-semibold'
                              }
                            >
                              {deliverability.wordCount}w ({deliverability.wordCountLabel})
                            </span>
                            <span className="text-[#86868B]" aria-hidden="true">
                              ·
                            </span>
                            <span className="text-[#86868B]">
                              ~{deliverability.readingTimeSec}s scan
                            </span>
                            <span className="text-[#86868B]" aria-hidden="true">
                              ·
                            </span>
                            <span
                              className={
                                deliverability.hasResumeReference
                                  ? 'text-[#248A3D] dark:text-[#30D158]'
                                  : 'text-amber-600 dark:text-amber-400 font-semibold'
                              }
                            >
                              {deliverability.hasResumeReference
                                ? 'Resume linked'
                                : 'No Resume link'}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => handleToggleFollowUpTask(selectedDraft)}
                              className={`px-3.5 py-2 text-xs font-medium rounded-full border transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer ${
                                selectedDraft.followUpDueAt
                                  ? 'bg-amber-500/15 dark:bg-amber-400/20 text-amber-800 dark:text-amber-300 border-amber-500/35 font-semibold'
                                  : 'bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white border-black/[0.12] dark:border-white/[0.14] hover:bg-[#F5F5F7]'
                              }`}
                              title={
                                selectedDraft.followUpDueAt
                                  ? `7-Day follow-up scheduled for ${selectedDraft.followUpDueAt}. Click to clear.`
                                  : 'Schedule a 7-day follow-up task and reminder badge for this company'
                              }
                            >
                              <Clock className="w-3.5 h-3.5" />
                              <span>
                                {selectedDraft.followUpDueAt
                                  ? `7d Task (${selectedDraft.followUpDueAt})`
                                  : '7d Follow-Up'}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleApproveAndMaybeAdvance(selectedDraft)}
                              className="px-4 py-2 text-xs font-medium text-[#1D1D1F] dark:text-white bg-[#E8E8ED] dark:bg-[#2C2C2E] rounded-full hover:bg-[#D2D2D7] dark:hover:bg-[#3A3A3C] transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
                              title="Shortcut: Cmd/Ctrl + Enter"
                            >
                              <Check className="w-3.5 h-3.5 text-[#34C759]" />
                              <span>
                                {autoAdvanceOnApprove
                                  ? 'Approve & Next (⌘↵)'
                                  : 'Approve Application'}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => requestSaveDraftToGmail(selectedDraft)}
                              disabled={isSavingToGmail}
                              className="px-4 py-2 text-xs font-medium text-white bg-[#0071E3] rounded-full hover:bg-[#0077ED] dark:bg-[#0A84FF] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
                              title="Save directly into your Gmail Drafts folder via Gmail API (⌘⇧S)"
                            >
                              <MailPlus className="w-3.5 h-3.5" />
                              <span>
                                {selectedDraft.gmailDraftId
                                  ? 'Update in Gmail Drafts'
                                  : 'Save to Gmail Drafts'}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setConfirmModal({
                                  type: 'send_gmail',
                                  title: `Open ${selectedDraft.company} pitch to ${selectedDraft.recipientName} in Gmail compose?`,
                                  description: `This opens Gmail compose in a new tab pre-filled with To (${selectedDraft.toEmail}), Subject, and your personalized pitch for ${selectedDraft.role} (${selectedDraft.jobId}).`,
                                  draft: selectedDraft
                                })
                              }
                              className="px-3.5 py-2 text-xs font-medium text-[#1D1D1F] dark:text-white bg-white dark:bg-[#2C2C2E] border border-black/[0.12] dark:border-white/[0.14] rounded-full hover:bg-[#F5F5F7] transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <Send className="w-3.5 h-3.5" />
                              <span>Open Compose</span>
                              <ExternalLink className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                ) : (
                  <div className="p-12 text-center bg-white dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.1] rounded-2xl">
                    <p className="text-sm text-[#86868B]">
                      Select an off-campus target from the left queue.
                    </p>
                  </div>
                )}

                {/* Floating Zen Focus HUD Bar when Queue is Collapsed */}
                {zenFocusMode && selectedDraft && (
                  <div className="bg-white/90 dark:bg-[#1C1C1E]/90 backdrop-blur-md border border-black/[0.08] dark:border-white/[0.1] rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => stepDraft(-1)}
                        className="px-3 py-1 font-medium text-[#1D1D1F] dark:text-white bg-[#E8E8ED] dark:bg-[#2C2C2E] rounded-full hover:bg-[#D2D2D7] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                        <span>Prev (K)</span>
                      </button>
                      <span className="font-mono tabular-nums text-[#86868B] px-2">
                        Target {activeDraftQueueIndex + 1} of {filteredDrafts.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => stepDraft(1)}
                        className="px-3 py-1 font-medium text-[#1D1D1F] dark:text-white bg-[#E8E8ED] dark:bg-[#2C2C2E] rounded-full hover:bg-[#D2D2D7] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>Next (J)</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-[#86868B]">
                      Reviewing <strong className="text-[#1D1D1F] dark:text-white">{selectedDraft.company}</strong> — {selectedDraft.recipientName} ({selectedDraft.role})
                    </div>

                    <button
                      type="button"
                      onClick={() => setZenFocusMode(false)}
                      className="text-[#0071E3] dark:text-[#0A84FF] font-semibold hover:underline cursor-pointer"
                    >
                      Show Target Queue
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* VIEW 4: OFF-CAMPUS INTERVIEW CONVERSION PIPELINE & APPLICATION TRACKER */}
        {activeTab === 'export' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-black/[0.08] dark:border-white/[0.1]">
              <div>
                <h1 className="text-2xl font-bold text-[#1D1D1F] dark:text-white tracking-[-0.024em]">
                  04. Interview &amp; Offer Conversion Pipeline + CRM Tracker
                </h1>
                <p className="text-sm text-[#86868B] mt-1">
                  Track every target company from Initial Cold Pitch → 12-Min Coffee Chat → Case/Tech Round → Final HM Round → Signed Internship or PPO Offer.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {/* Apple Segmented View Switcher: Kanban Pipeline vs Table Tracker */}
                <div className="flex items-center gap-0.5 p-0.5 bg-[#E8E8ED] dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] rounded-[9px] text-xs">
                  <button
                    type="button"
                    onClick={() => setTrackerViewMode('pipeline')}
                    className={`px-3 py-1.5 rounded-[7px] font-medium transition-all cursor-pointer ${
                      trackerViewMode === 'pipeline'
                        ? 'bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white shadow-2xs font-semibold'
                        : 'text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white'
                    }`}
                  >
                    5-Stage Conversion Kanban
                  </button>
                  <button
                    type="button"
                    onClick={() => setTrackerViewMode('table')}
                    className={`px-3 py-1.5 rounded-[7px] font-medium transition-all cursor-pointer ${
                      trackerViewMode === 'table'
                        ? 'bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white shadow-2xs font-semibold'
                        : 'text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white'
                    }`}
                  >
                    Full Table CRM
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => requestBatchSaveToGmail()}
                  disabled={isSavingToGmail}
                  className="px-4 py-2 text-xs font-medium text-white bg-[#0071E3] rounded-full hover:bg-[#0077ED] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <MailPlus className="w-3.5 h-3.5" />
                  <span>Batch Save All to Gmail Drafts</span>
                </button>
                <button
                  type="button"
                  onClick={downloadCampaignCsv}
                  className="px-4 py-2 text-xs font-medium text-[#1D1D1F] dark:text-white bg-white dark:bg-[#1C1C1E] border border-black/[0.12] dark:border-white/[0.14] rounded-full hover:bg-[#F5F5F7] transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Tracker (.CSV)</span>
                </button>
              </div>
            </div>

            {trackerViewMode === 'pipeline' && (
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-start">
                {CONVERSION_PIPELINE_STAGES.map((stage) => {
                  const stageDrafts = drafts.filter(
                    (d) => getEffectivePipelineStage(d) === stage.id
                  );
                  return (
                    <div
                      key={stage.id}
                      className="bg-white dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.1] rounded-2xl p-3.5 space-y-3"
                    >
                      <div className="flex items-center justify-between border-b border-black/[0.06] dark:border-white/[0.08] pb-2.5">
                        <span className="text-xs font-semibold text-[#1D1D1F] dark:text-white">
                          {stage.label}
                        </span>
                        <span className="font-mono text-xs font-semibold text-[#0071E3] dark:text-[#0A84FF] tabular-nums">
                          {stageDrafts.length}
                        </span>
                      </div>

                      {/* Stage-specific Conversion Checklist */}
                      <div className="p-2.5 rounded-xl bg-[#F5F5F7] dark:bg-[#2C2C2E]/60 space-y-1 text-[11px] text-[#86868B]">
                        <div className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                          Stage Conversion Checklist:
                        </div>
                        {stage.checklist.map((item, i) => (
                          <div key={i} className="flex items-start gap-1.5">
                            <Check className="w-3 h-3 text-[#34C759] shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>

                      <div className="space-y-2.5">
                        {stageDrafts.map((d) => (
                          <div
                            key={d.id}
                            className="p-3 rounded-xl bg-[#F5F5F7]/70 dark:bg-[#2C2C2E]/40 border border-black/[0.06] dark:border-white/[0.08] space-y-2 text-xs"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="font-semibold text-[#1D1D1F] dark:text-white">
                                  {d.company}
                                </div>
                                <div className="text-[11px] text-[#86868B]">
                                  {d.recipientName} · {d.role}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedDraftId(d.id);
                                  setActiveTab('drafts');
                                }}
                                className="text-[11px] font-semibold text-[#0071E3] dark:text-[#0A84FF] hover:underline shrink-0 cursor-pointer"
                              >
                                Open
                              </button>
                            </div>

                            <input
                              type="text"
                              value={d.interviewNotes || ''}
                              onChange={(e) =>
                                handleUpdateDraftField(d.id, 'interviewNotes', e.target.value)
                              }
                              placeholder="Add interview / coffee chat notes..."
                              className="w-full px-2 py-1 text-[11px] bg-white dark:bg-[#1C1C1E] text-[#1D1D1F] dark:text-white border border-black/[0.06] dark:border-white/[0.08] rounded-lg focus:outline-none focus:border-[#0071E3]"
                            />

                            <div className="flex items-center justify-between gap-1.5 pt-1">
                              <select
                                aria-label={`Move ${d.company} to stage`}
                                value={getEffectivePipelineStage(d)}
                                onChange={(e) =>
                                  handleUpdatePipelineStage(
                                    d.id,
                                    e.target.value as ConversionPipelineStage
                                  )
                                }
                                className="w-full px-2 py-1 text-[11px] font-medium bg-white dark:bg-[#1C1C1E] text-[#1D1D1F] dark:text-white border border-black/[0.08] dark:border-white/[0.1] rounded-lg focus:outline-none focus:border-[#0071E3] cursor-pointer"
                              >
                                {CONVERSION_PIPELINE_STAGES.map((st) => (
                                  <option key={st.id} value={st.id}>
                                    Stage: {st.shortTitle}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className={`bg-white dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.1] rounded-2xl overflow-hidden ${trackerViewMode === 'pipeline' ? 'mt-4' : ''}`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-black/[0.08] dark:border-white/[0.1] bg-[#F5F5F7]/70 dark:bg-[#2C2C2E]/40 text-[11px] font-semibold text-[#86868B]">
                      <th className="py-3 px-4">Company &amp; Target Role</th>
                      <th className="py-3 px-4">Contact &amp; Outreach Type</th>
                      <th className="py-3 px-4">Reviewed Subject Line</th>
                      <th className="py-3 px-4">Application Status</th>
                      <th className="py-3 px-4 text-right">Gmail Draft &amp; Follow-Up Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/[0.06] dark:divide-white/[0.08] text-xs">
                    {drafts.map((draft) => (
                      <tr
                        key={draft.id}
                        className="hover:bg-[#F5F5F7]/60 dark:hover:bg-[#2C2C2E]/40 transition-colors"
                      >
                        <td className="py-3 px-4">
                          <div className="font-semibold text-[#1D1D1F] dark:text-white">
                            {draft.company}
                          </div>
                          <div className="text-[#86868B] text-[11px]">
                            {draft.role} ·{' '}
                            <span className="font-mono">{draft.jobId}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-[#1D1D1F] dark:text-white">
                            {draft.recipientName}
                          </div>
                          <div className="text-[11px] text-[#86868B]">
                            {draft.contactTitle} ·{' '}
                            <span className="text-[#0071E3] dark:text-[#0A84FF]">
                              {OUTREACH_CATEGORY_LABELS[draft.outreachType]}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 font-medium text-[#1D1D1F] dark:text-[#F5F5F7] max-w-md truncate">
                          {draft.subject}
                        </td>
                        <td className="py-3 px-4">
                          <div className="space-y-1">
                            <select
                              aria-label="Update status"
                              value={draft.status}
                              onChange={(e) =>
                                handleUpdateDraftField(
                                  draft.id,
                                  'status',
                                  e.target.value as DraftStatus
                                )
                              }
                              className={`px-2.5 py-1 text-xs font-medium rounded-lg border bg-transparent cursor-pointer ${
                                draft.status === 'sent'
                                  ? 'text-[#0071E3] dark:text-[#0A84FF] border-[#0071E3]/30'
                                  : draft.status === 'approved'
                                  ? 'text-[#248A3D] dark:text-[#30D158] border-[#34C759]/30'
                                  : 'text-amber-600 dark:text-amber-400 border-amber-500/30'
                              }`}
                            >
                              <option value="needs_review">Needs Review</option>
                              <option value="approved">Ready for Gmail</option>
                              <option value="sent">Sent via Gmail</option>
                            </select>
                            {draft.gmailDraftId && (
                              <div className="text-[11px] text-[#248A3D] dark:text-[#30D158] font-mono">
                                Saved in Gmail ({draft.lastSavedToGmailAt})
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                handleApplyTemplateToSingleDraft(draft, 'tpl-polite-followup');
                                setSelectedDraftId(draft.id);
                                setActiveTab('drafts');
                              }}
                              className="px-3 py-1 text-xs font-medium text-[#1D1D1F] dark:text-white bg-[#F5F5F7] dark:bg-[#2C2C2E] rounded-full hover:bg-[#E8E8ED] transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1 cursor-pointer"
                              title="Switch this contact's draft to a 7-Day Polite Follow-Up email"
                            >
                              <UserCheck className="w-3 h-3" />
                              <span>Prep Follow-Up</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => downloadEmlDraft(draft)}
                              className="px-3 py-1 text-xs font-medium text-[#1D1D1F] dark:text-white bg-[#F5F5F7] dark:bg-[#2C2C2E] rounded-full hover:bg-[#E8E8ED] transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1 cursor-pointer"
                            >
                              <FileText className="w-3 h-3" />
                              <span>.eml</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => requestSaveDraftToGmail(draft)}
                              className="px-3 py-1 text-xs font-medium text-white bg-[#0071E3] hover:bg-[#0077ED] dark:bg-[#0A84FF] rounded-full transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1 cursor-pointer"
                            >
                              <MailPlus className="w-3 h-3" />
                              <span>{draft.gmailDraftId ? 'Update Gmail Draft' : 'Save to Gmail'}</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Apple Spotlight Command Palette Modal (⌘K / Ctrl+K) */}
      {showCommandPalette && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-start justify-center pt-20 p-4"
          onClick={() => setShowCommandPalette(false)}
        >
          <div
            className="bg-white/95 dark:bg-[#1C1C1E]/95 backdrop-blur-xl border border-black/[0.1] dark:border-white/[0.14] rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-3.5 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center gap-2.5">
              <Command className="w-4 h-4 text-[#0071E3] dark:text-[#0A84FF] shrink-0" />
              <input
                type="text"
                autoFocus
                value={commandQuery}
                onChange={(e) => setCommandQuery(e.target.value)}
                placeholder="Spotlight jump to company, role track, template, or Save to Gmail..."
                className="w-full text-xs bg-transparent text-[#1D1D1F] dark:text-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowCommandPalette(false)}
                className="text-[11px] font-mono text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white px-2 py-0.5 border border-black/[0.08] dark:border-white/[0.1] rounded-md cursor-pointer"
              >
                ESC
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-black/[0.05] dark:divide-white/[0.06]">
              {commandItems.length === 0 ? (
                <div className="p-6 text-center text-xs text-[#86868B]">
                  No matching commands or target companies.
                </div>
              ) : (
                commandItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      item.run();
                      setShowCommandPalette(false);
                    }}
                    className="w-full px-4 py-2.5 text-left hover:bg-[#0071E3]/[0.08] dark:hover:bg-[#0A84FF]/[0.15] flex items-center justify-between gap-3 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <span className="text-[11px] text-[#86868B] block">
                        {item.category}
                      </span>
                      <span className="text-xs font-medium text-[#1D1D1F] dark:text-white truncate block">
                        {item.label}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-[#86868B] shrink-0">
                      {item.shortcut}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Save Edited Draft as New Template Modal */}
      {showSaveTemplateModal && selectedDraft && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1C1C1E] border border-black/[0.1] dark:border-white/[0.12] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h2 className="text-base font-bold text-[#1D1D1F] dark:text-white">
              Save Edited Pitch as Reusable Template
            </h2>
            <p className="text-xs text-[#86868B] leading-relaxed">
              We automatically convert {selectedDraft.company}&apos;s specific details (
              <span className="font-mono text-[#1D1D1F] dark:text-white">
                {selectedDraft.role}
              </span>
              ,{' '}
              <span className="font-mono text-[#1D1D1F] dark:text-white">
                {selectedDraft.jobId}
              </span>
              ) and your student profile links back into{' '}
              <span className="font-mono text-[#1D1D1F] dark:text-white">
                {'{{Variables}}'}
              </span>{' '}
              so you can reuse this pitch across your entire target sheet.
            </p>
            <div>
              <label
                htmlFor="new-tpl-name"
                className="block text-xs font-semibold text-[#1D1D1F] dark:text-white mb-1"
              >
                Template Name
              </label>
              <input
                id="new-tpl-name"
                type="text"
                value={newTemplateName}
                onChange={(e) => setNewTemplateName(e.target.value)}
                placeholder="e.g., MBB Partner 3-Slide Case Tear-Down Pitch"
                className="w-full px-3 py-2 text-xs bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white border border-black/[0.08] dark:border-white/[0.1] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
              />
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowSaveTemplateModal(false)}
                className="px-4 py-2 text-xs font-medium text-[#1D1D1F] dark:text-white bg-[#E8E8ED] dark:bg-[#2C2C2E] rounded-full hover:bg-[#D2D2D7] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveDraftAsTemplate}
                className="px-4 py-2 text-xs font-medium text-white bg-[#0071E3] rounded-full hover:bg-[#0077ED] transition-colors cursor-pointer"
              >
                Save Pitch Template
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Paste from Google Sheet Modal */}
      {showPasteModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1C1C1E] border border-black/[0.1] dark:border-white/[0.12] rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-black/[0.06] dark:border-white/[0.08] pb-3">
              <h2 className="text-base font-bold text-[#1D1D1F] dark:text-white">
                Paste Off-Campus Target Rows from Google Sheets
              </h2>
              <button
                type="button"
                onClick={() => setShowPasteModal(false)}
                className="text-xs font-medium text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white cursor-pointer"
              >
                Close
              </button>
            </div>

            <p className="text-xs text-[#86868B] leading-relaxed">
              Copy cells directly from your Google Sheet (including the header row) or paste CSV text below. Recommended headers:{' '}
              <span className="font-mono text-[#1D1D1F] dark:text-white">
                Email, FirstName, LastName, Company, ContactTitle, TargetRole, JobId, CompanyHook, MatchedProject, CustomHook
              </span>
            </p>

            <textarea
              rows={8}
              value={rawPasteText}
              onChange={(e) => setRawPasteText(e.target.value)}
              placeholder={`Email\tFirstName\tLastName\tCompany\tContactTitle\tTargetRole\tJobId\tCompanyHook\tMatchedProject\tCustomHook\narvind.menon@mckinsey.com\tArvind\tMenon\tMcKinsey & Company\tAssociate Partner (B-School Alumnus)\tSummer Associate — Strategy & Operations\tMCK-SA-2026\tread your McKinsey Digital whitepaper on supply-chain cost transformation\tbuilt a 3-slide MECE margin-bridge & working-capital sensitivity model\tFellow B-School alumnus from campus!`}
              className="w-full p-3 text-xs font-mono bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white border border-black/[0.08] dark:border-white/[0.1] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
            />

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowPasteModal(false)}
                className="px-4 py-2 text-xs font-medium text-[#1D1D1F] dark:text-white bg-[#E8E8ED] dark:bg-[#2C2C2E] rounded-full hover:bg-[#D2D2D7] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handlePasteImport}
                className="px-4 py-2 text-xs font-medium text-white bg-[#0071E3] rounded-full hover:bg-[#0077ED] transition-colors cursor-pointer"
              >
                Import Targets &amp; Generate Pitches
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Explicit Confirmation Modal for Mutating / Gmail Draft API & External Send Actions */}
      {confirmModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1C1C1E] border border-black/[0.1] dark:border-white/[0.12] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h2 className="text-base font-bold text-[#1D1D1F] dark:text-white">
              {confirmModal.title}
            </h2>
            <p className="text-xs text-[#86868B] leading-relaxed">
              {confirmModal.description}
            </p>

            {confirmModal.draft && (
              <div className="p-3.5 bg-[#F5F5F7] dark:bg-[#2C2C2E] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs space-y-1">
                <div className="font-mono text-[#86868B] truncate">
                  To: {confirmModal.draft.toEmail} ({confirmModal.draft.company})
                </div>
                <div className="font-semibold text-[#1D1D1F] dark:text-white truncate">
                  Subject: {confirmModal.draft.subject}
                </div>
              </div>
            )}

            {confirmModal.batchDrafts && (
              <div className="p-3.5 bg-[#F5F5F7] dark:bg-[#2C2C2E] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs max-h-40 overflow-y-auto space-y-1.5">
                {confirmModal.batchDrafts.map((d) => (
                  <div key={d.id} className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#1D1D1F] dark:text-white truncate">
                      {d.company} — {d.recipientName}
                    </span>
                    <span className="font-mono text-[11px] text-[#86868B] shrink-0">
                      {d.toEmail}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={isSavingToGmail}
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 text-xs font-medium text-[#1D1D1F] dark:text-white bg-[#E8E8ED] dark:bg-[#2C2C2E] rounded-full hover:bg-[#D2D2D7] disabled:opacity-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>

              {confirmModal.type === 'save_gmail_draft' && confirmModal.draft && (
                <button
                  type="button"
                  disabled={isSavingToGmail}
                  onClick={() => executeSaveSingleDraftToGmail(confirmModal.draft!)}
                  className="px-4 py-2 text-xs font-medium text-white bg-[#0071E3] rounded-full hover:bg-[#0077ED] disabled:opacity-50 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <MailPlus className="w-3.5 h-3.5" />
                  <span>
                    {isSavingToGmail ? 'Saving to Gmail...' : 'Confirm & Save to Gmail Drafts'}
                  </span>
                </button>
              )}

              {confirmModal.type === 'batch_save_gmail_drafts' && confirmModal.batchDrafts && (
                <button
                  type="button"
                  disabled={isSavingToGmail}
                  onClick={() => executeBatchSaveToGmail(confirmModal.batchDrafts!)}
                  className="px-4 py-2 text-xs font-medium text-white bg-[#0071E3] rounded-full hover:bg-[#0077ED] disabled:opacity-50 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <MailPlus className="w-3.5 h-3.5" />
                  <span>
                    {isSavingToGmail
                      ? 'Saving Batch to Gmail...'
                      : `Confirm & Save ${confirmModal.batchDrafts.length} Drafts`}
                  </span>
                </button>
              )}

              {confirmModal.type === 'send_gmail' && confirmModal.draft && (
                <a
                  href={buildGmailComposeUrl(confirmModal.draft)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    if (confirmModal.draft) {
                      handleUpdateDraftField(confirmModal.draft.id, 'status', 'sent');
                    }
                    setConfirmModal(null);
                    showToast('Opened application pitch in Gmail compose tab');
                  }}
                  className="px-4 py-2 text-xs font-medium text-white bg-[#0071E3] rounded-full hover:bg-[#0077ED] transition-colors inline-flex items-center gap-1.5"
                >
                  <span>Confirm &amp; Open Gmail</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}

              {confirmModal.type === 'approve_all' && (
                <button
                  type="button"
                  onClick={() => {
                    const timestamp = getCurrentTimestamp();
                    setDrafts((prev) =>
                      prev.map((d) =>
                        d.status === 'needs_review'
                          ? { ...d, status: 'approved', updatedAt: timestamp }
                          : d
                      )
                    );
                    setConfirmModal(null);
                    showToast('Marked all pending off-campus drafts as Ready for Gmail');
                  }}
                  className="px-4 py-2 text-xs font-medium text-white bg-[#34C759] rounded-full hover:bg-[#248A3D] transition-colors cursor-pointer"
                >
                  Confirm Approval
                </button>
              )}

              {confirmModal.type === 'delete_row' && confirmModal.rowId && (
                <button
                  type="button"
                  onClick={() => handleDeleteRowConfirmed(confirmModal.rowId!)}
                  className="px-4 py-2 text-xs font-medium text-white bg-red-600 rounded-full hover:bg-red-500 transition-colors cursor-pointer"
                >
                  Delete Row
                </button>
              )}

              {confirmModal.type === 'regenerate_all' && (
                <button
                  type="button"
                  onClick={() => {
                    syncProspectsToDrafts(prospects, false, false);
                    setConfirmModal(null);
                    setActiveTab('drafts');
                  }}
                  className="px-4 py-2 text-xs font-medium text-white bg-[#0071E3] rounded-full hover:bg-[#0077ED] transition-colors cursor-pointer"
                >
                  Regenerate All Drafts
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 1. DAILY PLACEMENT SPRINT & HABIT GAMIFIER MODAL */}
      {showSprintModal && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowSprintModal(false)}
        >
          <div
            className="apple-modal-sheet rounded-2xl max-w-lg w-full p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-black/[0.06] dark:border-white/[0.08] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-[#0071E3]/10 text-[#0071E3] dark:text-[#0A84FF]">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#1D1D1F] dark:text-white">
                    Daily Placement Sprint &amp; Habit Tracker
                  </h2>
                  <p className="text-xs text-[#86868B]">
                    Consistency is 90% of off-campus success. Hit your daily Rule of 5 targets.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSprintModal(false)}
                className="text-xs font-semibold text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white cursor-pointer"
              >
                Done
              </button>
            </div>

            {/* Streak & Velocity Banner */}
            <div className="grid grid-cols-3 divide-x divide-black/[0.06] dark:divide-white/[0.08] bg-[#F5F5F7] dark:bg-[#2C2C2E]/60 border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-center">
              <div className="p-3">
                <div className="text-xl font-bold font-mono text-[#1D1D1F] dark:text-white tabular-nums">
                  {placementSprint.currentStreakDays} Days
                </div>
                <div className="text-[11px] font-medium text-[#86868B] mt-0.5">Active Sprint Streak</div>
              </div>
              <div className="p-3">
                <div className="text-xl font-bold font-mono text-[#0071E3] dark:text-[#0A84FF] tabular-nums">
                  {placementSprint.totalApplicationsLogged}
                </div>
                <div className="text-[11px] font-medium text-[#86868B] mt-0.5">Total Off-Campus Pitches</div>
              </div>
              <div className="p-3">
                <div className="text-xl font-bold font-mono text-[#248A3D] dark:text-[#30D158] tabular-nums">
                  {placementSprint.totalInterviewsUnlocked}
                </div>
                <div className="text-[11px] font-medium text-[#86868B] mt-0.5">Interviews Unlocked</div>
              </div>
            </div>

            {/* Today's Rule of 5 Checklist */}
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-[#1D1D1F] dark:text-white flex items-center justify-between">
                <span>Today&apos;s High-Impact Targets (Rule of 5)</span>
                <span className="font-mono text-[11px] text-[#0071E3] dark:text-[#0A84FF] tabular-nums">
                  {placementSprint.todayGoals.pitchesSent +
                    placementSprint.todayGoals.linkedinNotesCopied +
                    placementSprint.todayGoals.followupsScheduled +
                    placementSprint.todayGoals.mockDrillsCompleted}{' '}
                  / 11 Actions
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <div className="p-3 bg-[#F5F5F7] dark:bg-[#2C2C2E] border border-black/[0.06] dark:border-white/[0.08] rounded-xl flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <MailPlus className="w-4 h-4 text-[#0071E3] shrink-0" />
                    <div>
                      <span className="font-semibold text-[#1D1D1F] dark:text-white">5 Tailored Email Pitches Sent</span>
                      <p className="text-[11px] text-[#86868B]">Target high-conviction VPs and hiring managers</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-xs font-bold text-[#1D1D1F] dark:text-white tabular-nums">
                      {placementSprint.todayGoals.pitchesSent}/5
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setPlacementSprint((s) => ({
                          ...s,
                          todayGoals: { ...s.todayGoals, pitchesSent: Math.min(5, s.todayGoals.pitchesSent + 1) },
                          totalApplicationsLogged: s.totalApplicationsLogged + 1
                        }));
                        triggerCelebration('+25 XP · Sprint Pitch Logged');
                      }}
                      className="px-2.5 py-1 text-[11px] font-medium bg-[#0071E3] text-white rounded-full cursor-pointer"
                    >
                      +1
                    </button>
                  </div>
                </div>

                <div className="p-3 bg-[#F5F5F7] dark:bg-[#2C2C2E] border border-black/[0.06] dark:border-white/[0.08] rounded-xl flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <MessageSquareText className="w-4 h-4 text-[#0A84FF] shrink-0" />
                    <div>
                      <span className="font-semibold text-[#1D1D1F] dark:text-white">3 LinkedIn Companion Notes</span>
                      <p className="text-[11px] text-[#86868B]">Send with personalized &lt;300 char connection notes</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-xs font-bold text-[#1D1D1F] dark:text-white tabular-nums">
                      {placementSprint.todayGoals.linkedinNotesCopied}/3
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setPlacementSprint((s) => ({
                          ...s,
                          todayGoals: { ...s.todayGoals, linkedinNotesCopied: Math.min(3, s.todayGoals.linkedinNotesCopied + 1) }
                        }));
                        triggerCelebration('+20 XP · Connection Note Sent');
                      }}
                      className="px-2.5 py-1 text-[11px] font-medium bg-[#0071E3] text-white rounded-full cursor-pointer"
                    >
                      +1
                    </button>
                  </div>
                </div>

                <div className="p-3 bg-[#F5F5F7] dark:bg-[#2C2C2E] border border-black/[0.06] dark:border-white/[0.08] rounded-xl flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Clock className="w-4 h-4 text-[#B25000] dark:text-[#FF9F0A] shrink-0" />
                    <div>
                      <span className="font-semibold text-[#1D1D1F] dark:text-white">2 Follow-Up Bumps Scheduled</span>
                      <p className="text-[11px] text-[#86868B]">Schedule Day-4 or Day-7 value bumps on sent threads</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-xs font-bold text-[#1D1D1F] dark:text-white tabular-nums">
                      {placementSprint.todayGoals.followupsScheduled}/2
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setPlacementSprint((s) => ({
                          ...s,
                          todayGoals: { ...s.todayGoals, followupsScheduled: Math.min(2, s.todayGoals.followupsScheduled + 1) }
                        }));
                        triggerCelebration('+20 XP · Follow-Up Bump Scheduled');
                      }}
                      className="px-2.5 py-1 text-[11px] font-medium bg-[#0071E3] text-white rounded-full cursor-pointer"
                    >
                      +1
                    </button>
                  </div>
                </div>

                <div className="p-3 bg-[#F5F5F7] dark:bg-[#2C2C2E] border border-black/[0.06] dark:border-white/[0.08] rounded-xl flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Keyboard className="w-4 h-4 text-[#34C759] shrink-0" />
                    <div>
                      <span className="font-semibold text-[#1D1D1F] dark:text-white">1 Mock Interview Drill Completed</span>
                      <p className="text-[11px] text-[#86868B]">Practice 90s response and get rubric score</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-xs font-bold text-[#1D1D1F] dark:text-white tabular-nums">
                      {placementSprint.todayGoals.mockDrillsCompleted}/1
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setShowSprintModal(false);
                        setShowMockDrillModal(true);
                      }}
                      className="px-3 py-1 text-[11px] font-medium bg-[#34C759] text-white rounded-full cursor-pointer"
                    >
                      Practice
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => {
                  setPlacementSprint((s) => ({
                    ...s,
                    currentStreakDays: s.currentStreakDays + 1,
                    todayGoals: {
                      pitchesSent: 0,
                      linkedinNotesCopied: 0,
                      followupsScheduled: 0,
                      mockDrillsCompleted: 0
                    }
                  }));
                  triggerCelebration(`Streak Advanced to ${placementSprint.currentStreakDays + 1} Days`);
                  showToast('Advanced sprint streak to next day');
                }}
                className="text-xs text-[#0071E3] dark:text-[#0A84FF] hover:underline cursor-pointer"
              >
                + Advance Day &amp; Increment Streak
              </button>
              <button
                type="button"
                onClick={() => setShowSprintModal(false)}
                className="px-4 py-1.5 text-xs font-medium text-white bg-[#0071E3] rounded-full hover:bg-[#0077ED] cursor-pointer"
              >
                Save &amp; Continue
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. INTERACTIVE MOCK INTERVIEW & CASE PREP SIMULATOR MODAL */}
      {showMockDrillModal && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowMockDrillModal(false)}
        >
          <div
            className="apple-modal-sheet rounded-2xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-black/[0.06] dark:border-white/[0.08] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-[#0071E3]/10 text-[#0071E3] dark:text-[#0A84FF]">
                  <Keyboard className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#1D1D1F] dark:text-white">
                    Live Case &amp; Interview Mock Drill Studio
                  </h2>
                  <p className="text-xs text-[#86868B]">
                    Timed high-stakes practice with instant rubric scoring on Structure, Metrics &amp; Clarity.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowMockDrillModal(false)}
                className="text-xs font-semibold text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white cursor-pointer"
              >
                Close
              </button>
            </div>

            {/* Question Selector Tabs */}
            <div className="flex flex-wrap gap-1 p-1 bg-[#E8E8ED] dark:bg-[#2C2C2E] rounded-xl text-xs">
              {MOCK_DRILL_BANK.map((q) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    setMockActiveQuestionId(q.id);
                    setMockScorecard(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                    mockActiveQuestionId === q.id
                      ? 'bg-white dark:bg-[#3A3A3C] text-[#1D1D1F] dark:text-white shadow-2xs font-semibold'
                      : 'text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white'
                  }`}
                >
                  {q.categoryLabel.split('·')[0].trim()}
                </button>
              ))}
            </div>

            {/* Active Question Prompt Card */}
            <div className="p-4 bg-[#F5F5F7] dark:bg-[#2C2C2E]/60 border border-black/[0.06] dark:border-white/[0.08] rounded-xl space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#0071E3] dark:text-[#0A84FF]">
                  {activeMockDrillQuestion.categoryLabel}
                </span>
                <span className="font-mono text-[#86868B] tabular-nums">
                  Target Time: {activeMockDrillQuestion.targetSeconds}s
                </span>
              </div>
              <div className="text-sm font-semibold text-[#1D1D1F] dark:text-white">
                &ldquo;{activeMockDrillQuestion.question}&rdquo;
              </div>
              <div className="text-[11px] text-[#86868B] bg-white dark:bg-[#1C1C1E] p-2.5 rounded-lg border border-black/[0.06] dark:border-white/[0.08]">
                <strong className="text-[#1D1D1F] dark:text-white">Executive Framework:</strong> {activeMockDrillQuestion.frameworkTip}
              </div>
            </div>

            {/* Answer Response Area */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label className="font-semibold text-[#1D1D1F] dark:text-white">
                  Your Answer (Type or transcribe your live pitch):
                </label>
                <span className="font-mono text-[11px] text-[#86868B] tabular-nums">
                  {mockUserAnswer.trim().split(/\s+/).filter(Boolean).length} words
                </span>
              </div>
              <textarea
                rows={5}
                value={mockUserAnswer}
                onChange={(e) => setMockUserAnswer(e.target.value)}
                placeholder="Structure your answer clearly: 1. Diagnosis/Situation... 2. Action taken with hard metric... 3. Strategic takeaway..."
                className="w-full p-3 text-xs bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white border border-black/[0.08] dark:border-white/[0.1] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
              />
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setMockUserAnswer(activeMockDrillQuestion.sampleAnswerOutline);
                }}
                className="text-xs text-[#0071E3] dark:text-[#0A84FF] hover:underline cursor-pointer"
              >
                Load Model Outline
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!mockUserAnswer.trim()) {
                    showToast('Type your answer before evaluating');
                    return;
                  }
                  const res = evaluateMockResponse(mockUserAnswer, activeMockDrillQuestion);
                  setMockScorecard(res);
                  setPlacementSprint((s) => ({
                    ...s,
                    todayGoals: { ...s.todayGoals, mockDrillsCompleted: 1 }
                  }));
                  triggerCelebration(`+50 XP · Mock Drill Score: ${res.overallScore}/100`);
                }}
                className="px-5 py-2 text-xs font-semibold text-white bg-[#0071E3] hover:bg-[#0077ED] rounded-full cursor-pointer shadow-xs"
              >
                Evaluate &amp; Score Answer
              </button>
            </div>

            {/* Rubric Scorecard Readout */}
            {mockScorecard && (
              <div className="p-4 bg-white dark:bg-[#2C2C2E] border border-black/[0.08] dark:border-white/[0.1] rounded-2xl space-y-3">
                <div className="flex items-center justify-between border-b border-black/[0.06] dark:border-white/[0.08] pb-2.5">
                  <div>
                    <span className="text-[11px] font-medium text-[#86868B]">
                      Interview Readiness Result
                    </span>
                    <div className="text-base font-bold text-[#1D1D1F] dark:text-white">
                      {mockScorecard.verdict}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-2xl font-bold text-[#0071E3] dark:text-[#0A84FF] tabular-nums">
                      {mockScorecard.overallScore}/100
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="p-2 bg-[#F5F5F7] dark:bg-[#1C1C1E] rounded-lg">
                    <div className="font-mono font-bold text-[#1D1D1F] dark:text-white tabular-nums">
                      {mockScorecard.structureScore}/35
                    </div>
                    <div className="text-[10px] text-[#86868B]">Structure / MECE</div>
                  </div>
                  <div className="p-2 bg-[#F5F5F7] dark:bg-[#1C1C1E] rounded-lg">
                    <div className="font-mono font-bold text-[#1D1D1F] dark:text-white tabular-nums">
                      {mockScorecard.metricsScore}/35
                    </div>
                    <div className="text-[10px] text-[#86868B]">Hard Metrics</div>
                  </div>
                  <div className="p-2 bg-[#F5F5F7] dark:bg-[#1C1C1E] rounded-lg">
                    <div className="font-mono font-bold text-[#1D1D1F] dark:text-white tabular-nums">
                      {mockScorecard.clarityScore}/30
                    </div>
                    <div className="text-[10px] text-[#86868B]">Pacing &amp; Clarity</div>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-[#1D1D1F] dark:text-white">
                    Feedback &amp; Action Items:
                  </div>
                  {mockScorecard.feedbackNotes.map((note, i) => (
                    <div key={i} className="text-xs text-[#86868B] flex items-start gap-1.5">
                      <span className="text-[#0071E3] dark:text-[#0A84FF]">•</span>
                      <span>{note}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. SALARY & STIPEND BENCHMARK INTELLIGENCE CALCULATOR MODAL */}
      {showCompensationCalcModal && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowCompensationCalcModal(false)}
        >
          <div
            className="apple-modal-sheet rounded-2xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-black/[0.06] dark:border-white/[0.08] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-[#34C759]/15 text-[#248A3D] dark:text-[#30D158]">
                  <SlidersHorizontal className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#1D1D1F] dark:text-white">
                    Salary &amp; Stipend Benchmark Intelligence Calculator
                  </h2>
                  <p className="text-xs text-[#86868B]">
                    Evaluate compensation against real MBA/Tech placement medians and generate a polished counter-offer.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCompensationCalcModal(false)}
                className="text-xs font-semibold text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white cursor-pointer"
              >
                Close
              </button>
            </div>

            {/* Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-[#86868B] mb-1">
                  Role Track Category
                </label>
                <select
                  aria-label="Role Track Category"
                  value={salaryRoleKey}
                  onChange={(e) => setSalaryRoleKey(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white border border-black/[0.08] dark:border-white/[0.1] rounded-xl focus:outline-none"
                >
                  <option value="mba_consulting">Management Consulting &amp; Strategy (MBB)</option>
                  <option value="mba_pm">Product Management &amp; Growth (MBA)</option>
                  <option value="mba_vc_ib">Venture Capital, PE &amp; IB</option>
                  <option value="mba_marketing_fmcg">FMCG, Brand &amp; Category P&amp;L</option>
                  <option value="mba_strategy_fo">Founder’s Office &amp; Chief of Staff</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#86868B] mb-1">
                  Contract Type
                </label>
                <div className="flex gap-1 p-0.5 bg-[#E8E8ED] dark:bg-[#2C2C2E] rounded-xl">
                  <button
                    type="button"
                    onClick={() => {
                      setSalaryIsIntern(true);
                      setSalaryOfferedInput(150);
                    }}
                    className={`flex-1 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${
                      salaryIsIntern
                        ? 'bg-white dark:bg-[#3A3A3C] text-[#1D1D1F] dark:text-white font-semibold shadow-2xs'
                        : 'text-[#86868B]'
                    }`}
                  >
                    Summer Intern
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSalaryIsIntern(false);
                      setSalaryOfferedInput(26);
                    }}
                    className={`flex-1 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${
                      !salaryIsIntern
                        ? 'bg-white dark:bg-[#3A3A3C] text-[#1D1D1F] dark:text-white font-semibold shadow-2xs'
                        : 'text-[#86868B]'
                    }`}
                  >
                    Full-Time CTC
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#86868B] mb-1">
                  Offered Value ({salaryIsIntern ? '₹ in k / month' : '₹ in LPA'})
                </label>
                <input
                  type="number"
                  value={salaryOfferedInput}
                  onChange={(e) => setSalaryOfferedInput(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 font-mono tabular-nums bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white border border-black/[0.08] dark:border-white/[0.1] rounded-xl focus:outline-none"
                />
              </div>
            </div>

            {/* Analysis Result Card */}
            <div className="p-4 bg-[#F5F5F7] dark:bg-[#2C2C2E]/60 border border-black/[0.06] dark:border-white/[0.08] rounded-xl space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#1D1D1F] dark:text-white">
                  Market Benchmark Evaluation
                </span>
                <span className="font-semibold text-[#0071E3] dark:text-[#0A84FF]">
                  {compensationEvaluationResult.percentileLabel}
                </span>
              </div>
              <p className="text-xs text-[#86868B] leading-relaxed">
                {compensationEvaluationResult.evaluationNote}
              </p>
              <div className="text-[11px] text-[#86868B] bg-white dark:bg-[#1C1C1E] p-2.5 rounded-lg border border-black/[0.06] dark:border-white/[0.08]">
                <strong className="text-[#1D1D1F] dark:text-white">Cohort Insight:</strong>{' '}
                {COMPENSATION_BENCHMARKS[salaryRoleKey]?.marketTrendInsight}
              </div>
            </div>

            {/* Counter-Offer Negotiation Letter */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label className="font-semibold text-[#1D1D1F] dark:text-white">
                  Auto-Generated Counter-Offer Letter (Ready to Send):
                </label>
                <button
                  type="button"
                  onClick={() =>
                    triggerCopy(
                      'counter-offer-letter',
                      compensationEvaluationResult.counterOfferProposalLetter,
                      'Counter-Offer Letter'
                    )
                  }
                  className="text-xs text-[#0071E3] dark:text-[#0A84FF] font-medium hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="w-3 h-3" />
                  <span>Copy Letter</span>
                </button>
              </div>
              <textarea
                rows={6}
                readOnly
                value={compensationEvaluationResult.counterOfferProposalLetter}
                className="w-full p-3 text-xs font-mono bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white border border-black/[0.08] dark:border-white/[0.1] rounded-xl focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setShowCompensationCalcModal(false)}
                className="px-4 py-2 text-xs font-medium text-white bg-[#0071E3] rounded-full hover:bg-[#0077ED] cursor-pointer"
              >
                Close Calculator
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. PRE-INTERVIEW 1-PAGE CHEAT SHEET MODAL (10-MIN CALL PREP CARD) */}
      {showCheatSheetModal && cheatSheetForSelected && selectedDraftProspect && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowCheatSheetModal(false)}
        >
          <div
            className="apple-modal-sheet rounded-2xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-black/[0.06] dark:border-white/[0.08] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-[#0071E3]/10 text-[#0071E3] dark:text-[#0A84FF]">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#1D1D1F] dark:text-white">
                    {selectedDraftProspect.company} — 10-Min Pre-Call Cheat Sheet
                  </h2>
                  <p className="text-xs text-[#86868B]">
                    Keep this open right next to your Zoom/Google Meet tab during your call.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCheatSheetModal(false)}
                className="text-xs font-semibold text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-white cursor-pointer"
              >
                Close
              </button>
            </div>

            {/* Quick Contact & Role Banner */}
            <div className="p-3.5 bg-[#F5F5F7] dark:bg-[#2C2C2E]/60 border border-black/[0.06] dark:border-white/[0.08] rounded-xl flex items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-semibold text-[#1D1D1F] dark:text-white text-sm">
                  {cheatSheetForSelected.interviewerProfile.name}
                </div>
                <div className="text-[11px] text-[#86868B]">
                  {cheatSheetForSelected.interviewerProfile.designation} · {cheatSheetForSelected.interviewerProfile.company}
                </div>
              </div>
              <div className="text-right font-mono text-[11px] text-[#0071E3] dark:text-[#0A84FF]">
                Target: {cheatSheetForSelected.interviewerProfile.roleApplied} ({cheatSheetForSelected.interviewerProfile.jobId})
              </div>
            </div>

            {/* 60-Sec Elevator Intro Script */}
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#1D1D1F] dark:text-white">
                  60-Second Tailored Intro Script (&ldquo;Tell me about yourself&rdquo;):
                </span>
                <button
                  type="button"
                  onClick={() =>
                    triggerCopy('elevator-script', cheatSheetForSelected.sixtySecondElevatorScript, 'Elevator Pitch')
                  }
                  className="text-xs text-[#0071E3] dark:text-[#0A84FF] font-medium hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="w-3 h-3" />
                  <span>Copy</span>
                </button>
              </div>
              <p className="text-xs text-[#1D1D1F] dark:text-[#F5F5F7] bg-white dark:bg-[#1C1C1E] p-3 rounded-xl border border-black/[0.06] dark:border-white/[0.08] leading-relaxed">
                {cheatSheetForSelected.sixtySecondElevatorScript}
              </p>
            </div>

            {/* 3 High-Signal Questions to Ask */}
            <div className="space-y-1.5 text-xs">
              <span className="font-semibold text-[#1D1D1F] dark:text-white">
                3 Strategic Questions to Ask the Interviewer at the End:
              </span>
              <div className="space-y-1.5">
                {cheatSheetForSelected.threeStrategicQuestionsToAsk.map((q, i) => (
                  <div
                    key={i}
                    className="p-2.5 bg-[#F5F5F7] dark:bg-[#2C2C2E]/60 border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F7]"
                  >
                    {q}
                  </div>
                ))}
              </div>
            </div>

            {/* Red Flag Pitfalls to Avoid */}
            <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/40 rounded-xl space-y-1 text-xs">
              <div className="font-semibold text-red-700 dark:text-red-300 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>Pitfalls to Avoid in this Call:</span>
              </div>
              {cheatSheetForSelected.redFlagPitfallsToAvoid.map((p, i) => (
                <div key={i} className="text-red-600 dark:text-red-400 text-[11px] flex items-start gap-1">
                  <span>•</span>
                  <span>{p}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3.5 py-1.5 text-xs font-medium text-[#1D1D1F] dark:text-white bg-[#F5F5F7] dark:bg-[#2C2C2E] rounded-full hover:bg-[#E8E8ED] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Print / Save PDF (⌘P)</span>
              </button>
              <button
                type="button"
                onClick={() => setShowCheatSheetModal(false)}
                className="px-5 py-2 text-xs font-medium text-white bg-[#0071E3] rounded-full hover:bg-[#0077ED] cursor-pointer"
              >
                Ready for Call
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
