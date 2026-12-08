"use client";

import { useState } from "react";
import type { Lesson, LessonSubTab } from "@/types";
import { useTampilApp } from "@/components/providers/TampilProvider";
import { RoadmapTab } from "@/components/student/RoadmapTab";
import { LessonModal } from "@/components/student/LessonModal";

export default function MateriPage() {
  const { units, lessons, setLessons, setUser, showToast } = useTampilApp();

  const [selectedUnitId, setSelectedUnitId] = useState<string>("u2");
  const [activeLessonModal, setActiveLessonModal] = useState<Lesson | null>(
    null
  );
  const [lessonSubTab, setLessonSubTab] = useState<LessonSubTab>("video");
  const [quizSelected, setQuizSelected] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);

  const handleOpenLesson = (lesson: Lesson) => {
    setActiveLessonModal(lesson);
    setLessonSubTab("video");
    setQuizSelected(null);
    setQuizSubmitted(false);
  };

  const handleCompleteLessonQuiz = () => {
    if (quizSelected === null) return;
    setQuizSubmitted(true);
    if (quizSelected === 0) {
      showToast("🎉 Jawaban benar! Kuis lulus 100% (+15 XP)");
      setUser((prev) => ({ ...prev, xp: prev.xp + 15 }));
      if (activeLessonModal) {
        setLessons((prev) =>
          prev.map((l) =>
            l.id === activeLessonModal.id
              ? { ...l, completed: true, quizScore: 100 }
              : l
          )
        );
      }
    } else {
      showToast("Jawaban belum tepat. Pelajari kembali ringkasan materi.");
    }
  };

  return (
    <>
      <RoadmapTab
        units={units}
        lessons={lessons}
        selectedUnitId={selectedUnitId}
        onSelectUnit={setSelectedUnitId}
        onOpenLesson={handleOpenLesson}
      />
      <LessonModal
        lesson={activeLessonModal}
        subTab={lessonSubTab}
        quizSelected={quizSelected}
        quizSubmitted={quizSubmitted}
        onClose={() => setActiveLessonModal(null)}
        onChangeSubTab={setLessonSubTab}
        onSelectQuizOption={setQuizSelected}
        onSubmitQuiz={handleCompleteLessonQuiz}
      />
    </>
  );
}
