"use client";

import type { RefObject } from "react";
import type {
  CalculatedResult,
  CaseStudy,
  SttStatus,
  TestStep,
  UserProfileState,
} from "@/types";
import { CaseSelectionStep } from "./CaseSelectionStep";
import { AudioRecordingStep } from "./AudioRecordingStep";
import { TranscriptReviewStep } from "./TranscriptReviewStep";
import { AnalysisResultStep } from "./AnalysisResultStep";

interface CommunicationTestTabProps {
  caseStudies: CaseStudy[];
  selectedCaseId: string;
  onSelectCase: (caseId: string) => void;
  testStep: TestStep;
  onChangeTestStep: (step: TestStep) => void;
  isRecording: boolean;
  micReady: boolean;
  recordDuration: number;
  reRecordLeft: number;
  transcript: string;
  onChangeTranscript: (value: string) => void;
  audioUrl: string | null;
  sttStatus: SttStatus;
  sttError: string | null;
  isSubmittingTest: boolean;
  submitError: string | null;
  calculatedResult: CalculatedResult | null;
  showAiFeedback: boolean;
  user: UserProfileState;
  waveBarsRef: RefObject<HTMLDivElement | null>;
  onStartRecording: () => void;
  onStopRecording: () => void;
  onRetake: () => void;
  /** Opsional: kirim ulang rekaman terakhir ke STT tanpa merekam ulang. */
  onRetryTranscribe?: () => void;
  onSubmitAnalysis: () => void;
  onOpenAiFeedback: () => void;
  onFinishAndReset: () => void;
}

const STEP_LABELS: Array<{ step: TestStep; label: string }> = [
  { step: 1, label: "1. Kasus" },
  { step: 2, label: "2. Rekam Suara" },
  { step: 3, label: "3. Review Transkrip" },
  { step: 4, label: "4. Hasil & AI" },
];

export function CommunicationTestTab({
  caseStudies,
  selectedCaseId,
  onSelectCase,
  testStep,
  onChangeTestStep,
  isRecording,
  micReady,
  recordDuration,
  reRecordLeft,
  transcript,
  onChangeTranscript,
  audioUrl,
  sttStatus,
  sttError,
  isSubmittingTest,
  submitError,
  calculatedResult,
  showAiFeedback,
  user,
  waveBarsRef,
  onStartRecording,
  onStopRecording,
  onRetake,
  onRetryTranscribe,
  onSubmitAnalysis,
  onOpenAiFeedback,
  onFinishAndReset,
}: CommunicationTestTabProps) {
  const selectedCase =
    caseStudies.find((c) => c.id === selectedCaseId) || caseStudies[0];

  return (
    <div className="space-y-6">
      {/* STEP INDICATOR */}
      <div className="grid grid-cols-4 gap-2 bg-white p-2 rounded-2xl border border-slate-200 text-center text-xs font-bold">
        {STEP_LABELS.map((item) => (
          <div
            key={item.step}
            className={`p-2 rounded-xl ${
              testStep === item.step
                ? "bg-indigo-600 text-white"
                : "text-slate-600"
            }`}
          >
            {item.label}
          </div>
        ))}
      </div>

      {/* STEP 1: PILIH KASUS STUDI */}
      {testStep === 1 && (
        <CaseSelectionStep
          caseStudies={caseStudies}
          selectedCaseId={selectedCaseId}
          onSelectCase={onSelectCase}
          onProceed={() => onChangeTestStep(2)}
        />
      )}

      {/* STEP 2: REKAM SUARA */}
      {testStep === 2 && selectedCase && (
        <AudioRecordingStep
          selectedCase={selectedCase}
          isRecording={isRecording}
          micReady={micReady}
          recordDuration={recordDuration}
          waveBarsRef={waveBarsRef}
          onStartRecording={onStartRecording}
          onStopRecording={onStopRecording}
          onChangeCase={() => onChangeTestStep(1)}
          onProceedToReview={() => onChangeTestStep(3)}
        />
      )}

      {/* STEP 3: REVIEW TRANSCRIPT */}
      {testStep === 3 && (
        <TranscriptReviewStep
          transcript={transcript}
          audioUrl={audioUrl}
          sttStatus={sttStatus}
          sttError={sttError}
          submitError={submitError}
          reRecordLeft={reRecordLeft}
          isSubmittingTest={isSubmittingTest}
          onChangeTranscript={onChangeTranscript}
          onRetake={onRetake}
          onRetryTranscribe={onRetryTranscribe}
          onSubmitAnalysis={onSubmitAnalysis}
        />
      )}

      {/* STEP 4: HASIL ANALISIS & RUMUS CI */}
      {testStep === 4 && calculatedResult && (
        <AnalysisResultStep
          result={calculatedResult}
          user={user}
          showAiFeedback={showAiFeedback}
          onOpenAiFeedback={onOpenAiFeedback}
          onFinish={onFinishAndReset}
        />
      )}
    </div>
  );
}
