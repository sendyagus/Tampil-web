"use client";

import { useEffect, useState } from "react";
import type {
  CaseStudy,
  Lesson,
  StudentApiResponse,
  TestSession,
  Unit,
  UserProfileState,
} from "@/types";
import {
  INITIAL_CASES,
  INITIAL_LESSONS,
  INITIAL_UNITS,
  INITIAL_USER_PROFILE,
} from "@/lib/mock-data";
import {
  mapStudentDataToUserProfile,
  mapUnitsToLessons,
  normalizeUnitsWithDefaults,
} from "@/lib/communication-helpers";

export function useStudentData() {
  const [user, setUser] = useState<UserProfileState>(INITIAL_USER_PROFILE);
  const [units, setUnits] = useState<Unit[]>(INITIAL_UNITS);
  const [lessons, setLessons] = useState<Lesson[]>(INITIAL_LESSONS);
  const [caseStudies, setCaseStudies] = useState<CaseStudy[]>(INITIAL_CASES);
  const [testSessions, setTestSessions] = useState<TestSession[]>([]);
  const [isLoadingStudent, setIsLoadingStudent] = useState<boolean>(true);
  const [studentError, setStudentError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchStudentData() {
      try {
        const res = await fetch("/api/student/data", {
          signal: controller.signal,
        });
        const json = (await res.json()) as StudentApiResponse;

        if (res.ok && json.success && json.data) {
          if (json.data.user) {
            const apiUser = json.data.user;
            setUser((prev) => mapStudentDataToUserProfile(apiUser, prev));
          }
          if (json.data.units.length > 0) {
            const normalizedUnits = normalizeUnitsWithDefaults(json.data.units);
            setUnits(normalizedUnits);
            const mappedLessons = mapUnitsToLessons(normalizedUnits);
            if (mappedLessons.length > 0) {
              setLessons(mappedLessons);
            }
          }
          if (json.data.caseStudies.length > 0) {
            setCaseStudies(json.data.caseStudies);
          }
          setTestSessions(json.data.testSessions);
          setStudentError(null);
        } else {
          setStudentError(json.message || "Gagal memuat data mahasiswa.");
        }
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        const message =
          err instanceof Error
            ? err.message
            : "Tidak dapat terhubung ke server data mahasiswa.";
        setStudentError(message);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingStudent(false);
        }
      }
    }

    void fetchStudentData();

    return () => {
      controller.abort();
    };
  }, []);

  return {
    user,
    setUser,
    units,
    lessons,
    setLessons,
    caseStudies,
    testSessions,
    isLoadingStudent,
    studentError,
  };
}
