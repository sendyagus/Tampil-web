"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { Dispatch, ReactNode, SetStateAction } from "react";
import type {
  CaseStudy,
  Lesson,
  TestSession,
  Unit,
  UserProfileState,
} from "@/types";
import { GlobalToast } from "@/components/layout/GlobalToast";
import { TopNavbar } from "@/components/layout/TopNavbar";
import { useStudentData } from "@/components/student/useStudentData";

interface TampilContextValue {
  user: UserProfileState;
  setUser: Dispatch<SetStateAction<UserProfileState>>;
  units: Unit[];
  lessons: Lesson[];
  setLessons: Dispatch<SetStateAction<Lesson[]>>;
  caseStudies: CaseStudy[];
  testSessions: TestSession[];
  isLoadingStudent: boolean;
  studentError: string | null;
  refreshStudentData: () => Promise<void>;
  showToast: (msg: string) => void;
}

const TampilContext = createContext<TampilContextValue | null>(null);

export function TampilProvider({ children }: { children: ReactNode }) {
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 3500);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const studentState = useStudentData();

  return (
    <TampilContext.Provider
      value={{
        ...studentState,
        showToast,
      }}
    >
      <div className="min-h-screen flex flex-col bg-[#EEF2FF] text-slate-900 selection:bg-indigo-600 selection:text-white">
        <GlobalToast message={toastMsg} />
        <TopNavbar />
        {children}
      </div>
    </TampilContext.Provider>
  );
}

export function useTampilApp(): TampilContextValue {
  const ctx = useContext(TampilContext);
  if (!ctx) {
    throw new Error("useTampilApp harus digunakan di dalam TampilProvider.");
  }
  return ctx;
}
