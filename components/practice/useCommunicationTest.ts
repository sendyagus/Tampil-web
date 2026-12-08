"use client";

import { useEffect, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import type {
  CalculatedResult,
  SttApiResponse,
  SttStatus,
  TestStep,
  TestSubmitApiResponse,
  TestSubmitRequest,
  UserProfileState,
} from "@/types";
import {
  createDeterministicFallbackResult,
  pickSupportedAudioMime,
} from "@/lib/communication-helpers";

interface UseCommunicationTestParams {
  user: UserProfileState;
  setUser: Dispatch<SetStateAction<UserProfileState>>;
  onShowToast: (msg: string) => void;
}

export function useCommunicationTest({
  user,
  setUser,
  onShowToast,
}: UseCommunicationTestParams) {
  const [selectedCaseId, setSelectedCaseId] = useState<string>("case-1");
  const [testStep, setTestStep] = useState<TestStep>(1);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordDuration, setRecordDuration] = useState<number>(0);
  const [reRecordLeft, setReRecordLeft] = useState<number>(2);
  const [transcript, setTranscript] = useState<string>("");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [sttStatus, setSttStatus] = useState<SttStatus>("idle");
  const [sttError, setSttError] = useState<string | null>(null);
  const [micReady, setMicReady] = useState<boolean>(false);
  const [isSubmittingTest, setIsSubmittingTest] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [calculatedResult, setCalculatedResult] =
    useState<CalculatedResult | null>(null);
  const [showAiFeedback, setShowAiFeedback] = useState<boolean>(false);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const waveBarsRef = useRef<HTMLDivElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  // Bersihkan stream/audioURL saat unmount
  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      audioStreamRef.current?.getTracks().forEach((t) => t.stop());
      audioContextRef.current?.close().catch(() => {});
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    };
  }, []);

  // Recording Timer Effect
  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        setRecordDuration((prev) => prev + 1);
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording]);

  const startWaveAnimation = () => {
    const analyser = analyserRef.current;
    if (!analyser) return;
    const bufLen = analyser.frequencyBinCount;
    const dataArr = new Uint8Array(bufLen);
    const loop = () => {
      analyser.getByteFrequencyData(dataArr);
      const container = waveBarsRef.current;
      if (container) {
        const bars = container.children;
        const n = bars.length;
        for (let i = 0; i < n; i++) {
          const sample = dataArr[Math.floor((i / n) * bufLen)] || 0;
          const h = Math.max(10, Math.min(100, (sample / 255) * 120));
          const el = bars[i] as HTMLElement;
          el.style.height = `${h}%`;
          el.style.opacity = "1";
        }
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
  };

  const stopWaveAnimation = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
  };

  const transcribeAudio = async (blob: Blob) => {
    setSttStatus("uploading");
    setSttError(null);
    try {
      const fd = new FormData();
      const ext = blob.type.includes("mp4")
        ? "mp4"
        : blob.type.includes("ogg")
          ? "ogg"
          : "webm";
      fd.append("audio", blob, `recording.${ext}`);
      fd.append("language", "id");

      const res = await fetch("/api/stt", { method: "POST", body: fd });
      const data = (await res.json()) as Partial<SttApiResponse> & {
        transcript?: string;
        language?: string;
        code?: string;
      };
      const resolvedTranscript =
        typeof data.transcript === "string"
          ? data.transcript
          : data.data && typeof data.data.transcript === "string"
            ? data.data.transcript
            : null;

      if (res.ok && data.success && resolvedTranscript !== null) {
        setTranscript(resolvedTranscript);
        setSttStatus("done");
        onShowToast("✅ Transkripsi Speech-to-Text (Groq Whisper) selesai.");
      } else {
        setSttStatus("error");
        setSttError(data.message || "Gagal mentranskripsi audio.");
        onShowToast(
          data.message || "STT gagal. Anda dapat mengetik transkrip manual."
        );
      }
    } catch {
      setSttStatus("error");
      setSttError(
        "Koneksi ke server STT gagal. Periksa jaringan / GROQ_API_KEY."
      );
      onShowToast("STT tidak terjangkau. Silakan periksa konfigurasi server.");
    }
  };

  const startRecording = async () => {
    if (user.sessionsLeft <= 0) {
      onShowToast("Kuota harian sesi latihan Anda telah habis (Maks 5 sesi).");
      return;
    }
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      onShowToast(
        "Browser ini tidak mendukung perekaman audio (MediaRecorder). Gunakan Chrome/Edge terbaru."
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioStreamRef.current = stream;
      setMicReady(true);

      // Setup AnalyserNode untuk waveform nyata
      try {
        const AudioCtxClass =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        const actx = new AudioCtxClass();
        audioContextRef.current = actx;
        const srcNode = actx.createMediaStreamSource(stream);
        const analyser = actx.createAnalyser();
        analyser.fftSize = 256;
        srcNode.connect(analyser);
        analyserRef.current = analyser;
        startWaveAnimation();
      } catch {
        analyserRef.current = null;
      }

      audioChunksRef.current = [];
      const mime = pickSupportedAudioMime();
      const recorder = new MediaRecorder(
        stream,
        mime ? { mimeType: mime } : undefined
      );
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        stopWaveAnimation();
        const type = recorder.mimeType || mime || "audio/webm";
        const blob = new Blob(audioChunksRef.current, { type });
        if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
        const url = URL.createObjectURL(blob);
        audioUrlRef.current = url;
        setAudioUrl(url);
        stream.getTracks().forEach((t) => t.stop());
        audioContextRef.current?.close().catch(() => {});
        audioContextRef.current = null;
        analyserRef.current = null;
        setMicReady(false);
        void transcribeAudio(blob);
      };

      mediaRecorderRef.current = recorder;
      setTranscript("");
      setSttStatus("idle");
      setSttError(null);
      setSubmitError(null);
      setRecordDuration(0);
      setIsRecording(true);
      recorder.start();
      onShowToast("🎙️ Mikrofon aktif — mulai bicara.");
    } catch (err) {
      setIsRecording(false);
      setMicReady(false);
      const msg =
        err instanceof Error && err.name === "NotAllowedError"
          ? "Izin mikrofon ditolak. Aktifkan akses mikrofon pada browser lalu ulangi."
          : "Gagal mengakses mikrofon. Pastikan perangkat audio tersedia.";
      onShowToast(msg);
    }
  };

  const stopRecording = () => {
    setIsRecording(false);
    if (recordDuration < 10) {
      onShowToast(
        "Durasi rekaman minimal 10 detik untuk evaluasi yang akurat."
      );
    }
    const rec = mediaRecorderRef.current;
    if (rec && rec.state !== "inactive") {
      rec.stop();
    }
    setTestStep(3);
  };

  const handleRetake = () => {
    if (reRecordLeft <= 0) {
      onShowToast("Batas re-record untuk sesi ini sudah habis (maks 2x).");
      return;
    }
    setReRecordLeft((prev) => prev - 1);
    setRecordDuration(0);
    setTranscript("");
    setSttStatus("idle");
    setSttError(null);
    setSubmitError(null);
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    setAudioUrl(null);
    setTestStep(2);
    onShowToast(`Sisa kesempatan re-record: ${reRecordLeft - 1}`);
  };

  const submitTestForAnalysis = async () => {
    if (!transcript || transcript.trim().length === 0) {
      onShowToast(
        "Transkrip masih kosong. Selesaikan rekaman/STT atau ketik manual sebelum menganalisis."
      );
      return;
    }

    setIsSubmittingTest(true);
    setSubmitError(null);

    try {
      const payload: TestSubmitRequest = {
        caseId: selectedCaseId,
        transcript,
        duration: Math.max(25, recordDuration),
      };

      const res = await fetch("/api/test/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as TestSubmitApiResponse;

      if (res.ok && json.success && json.data) {
        setCalculatedResult(json.data);
        setUser((prev) => ({
          ...prev,
          xp: prev.xp + 25,
          sessionsLeft: Math.max(0, prev.sessionsLeft - 1),
        }));
        setTestStep(4);
        onShowToast(
          "🎉 Analisis selesai! Communication Index berhasil dihitung (+25 XP)"
        );
      } else {
        const message = json.message || "Gagal menghitung hasil analisis.";
        setSubmitError(message);
        onShowToast(message);
      }
    } catch {
      const dummyRes = createDeterministicFallbackResult();
      setCalculatedResult(dummyRes);
      setUser((prev) => ({
        ...prev,
        xp: prev.xp + 25,
        sessionsLeft: Math.max(0, prev.sessionsLeft - 1),
      }));
      setTestStep(4);
      onShowToast("Analisis selesai (+25 XP) [Mode Deterministic]");
    } finally {
      setIsSubmittingTest(false);
    }
  };

  const handleOpenAiFeedback = () => {
    if (showAiFeedback) return;
    if (user.aiLeft <= 0) {
      onShowToast(
        "Kuota feedback mendalam AI harian Anda sudah habis (3 per hari)."
      );
      return;
    }
    setUser((prev) => ({ ...prev, aiLeft: Math.max(0, prev.aiLeft - 1) }));
    setShowAiFeedback(true);
    onShowToast("Feedback Analisis AI Groq berhasil dimuat (-1 Kuota AI)");
  };

  const handleFinishAndReset = () => {
    setTestStep(1);
    setRecordDuration(0);
    setSubmitError(null);
  };

  return {
    selectedCaseId,
    setSelectedCaseId,
    testStep,
    setTestStep,
    isRecording,
    recordDuration,
    reRecordLeft,
    transcript,
    setTranscript,
    audioUrl,
    sttStatus,
    sttError,
    micReady,
    isSubmittingTest,
    submitError,
    calculatedResult,
    showAiFeedback,
    waveBarsRef,
    startRecording,
    stopRecording,
    handleRetake,
    submitTestForAnalysis,
    handleOpenAiFeedback,
    handleFinishAndReset,
  };
}
