"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Send, Mic, Keyboard, GraduationCap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useMentorConversation } from "@/hooks/use-mentor-conversation";
import { MessageBubble } from "@/components/lessons/message-bubble";
import { VoiceOrb } from "@/components/lessons/voice-orb";
import { ThinkingIndicator } from "@/components/lessons/thinking-indicator";
import { WhiteboardCanvas } from "@/components/whiteboard/whiteboard-canvas";
import { WhiteboardToolbar } from "@/components/whiteboard/whiteboard-toolbar";
import { WhiteboardTimeline } from "@/components/whiteboard/whiteboard-timeline";
import { useWhiteboardPlayer } from "@/hooks/use-whiteboard-player";
import type { SelectedElement } from "@/types/whiteboard";
import { PresenceLayer } from "@/components/learning/observation/presence-layer";
import { isDiagramStep, type StepFocus } from "@/components/whiteboard/pen-tip";

const SUGGESTIONS = [
  "How am I doing overall?",
  "What should I focus on this week?",
  "Help me make a study plan",
  "I'm feeling stuck on CARS",
];

export default function MentorPage() {
  const [input, setInput] = useState("");
  const [selections, setSelections] = useState<SelectedElement[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isNearBottomRef = useRef(true);
  // Current whiteboard step location, so the roaming orb can hover beside
  // the latest content instead of parking in a fixed corner.
  const stepFocusRef = useRef<StepFocus | null>(null);
  const handleStepFocus = useCallback((f: StepFocus | null) => {
    stepFocusRef.current = f;
  }, []);
  // Latest pen-tip (client px) published while a diagram step draws, so the
  // orb can trail it like it's drawing.
  const penClientRef = useRef<{ x: number; y: number } | null>(null);
  const handlePenTip = useCallback((p: { x: number; y: number } | null) => {
    penClientRef.current = p;
  }, []);

  const {
    messages,
    mode,
    isRecording,
    isProcessing,
    isSpeaking,
    amplitude,
    whiteboardSteps,
    isWhiteboardStreaming,
    sendMessage,
    startRecording,
    stopRecording,
    toggleMode,
  } = useMentorConversation();

  const {
    currentStepIndex,
    stepProgress,
    visibleStepIds,
    state: playerState,
    speed,
    play,
    pause,
    replay,
    seekToStep,
    changeSpeed,
  } = useWhiteboardPlayer(whiteboardSteps, isWhiteboardStreaming, {
    // The roaming orb traces diagram strokes as they draw — stretch multi-shape
    // geometry reveals so that's actually visible instead of snapping in.
    // Mirrors the Learning Hub micro-lesson's identical scale.
    diagramDurationScale: 2.5,
  });

  const hasWhiteboard = whiteboardSteps.length > 0;

  const checkNearBottom = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    isNearBottomRef.current =
      el.scrollHeight - el.scrollTop - el.clientHeight < 100;
  }, []);

  useEffect(() => {
    if (isNearBottomRef.current && scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, isProcessing]);

  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 120) + "px";
  }, [input]);

  useEffect(() => {
    if (isWhiteboardStreaming) setSelections([]);
  }, [isWhiteboardStreaming]);

  const handleElementSelect = useCallback(
    (el: SelectedElement | null) => {
      if (!el) {
        setSelections([]);
        return;
      }
      setSelections([el]);
      const q =
        el.type === "write_math"
          ? `Can you explain this step: $${el.content}$?`
          : `Can you explain this further: "${el.content}"?`;
      setInput(q);
      if (mode === "voice") toggleMode();
      requestAnimationFrame(() => textareaRef.current?.focus());
    },
    [mode, toggleMode]
  );

  const handleElementToggle = useCallback((el: SelectedElement) => {
    setSelections((prev) => {
      const key = `${el.stepId}:${el.content}`;
      const exists = prev.some((s) => `${s.stepId}:${s.content}` === key);
      return exists
        ? prev.filter((s) => `${s.stepId}:${s.content}` !== key)
        : [...prev, el];
    });
  }, []);

  const handleElementsSelect = useCallback(
    (els: SelectedElement[]) => {
      setSelections(els);
      if (mode === "voice") toggleMode();
      requestAnimationFrame(() => textareaRef.current?.focus());
    },
    [mode, toggleMode]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isProcessing) return;
    sendMessage(input.trim());
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleSuggestion = (text: string) => {
    sendMessage(text);
  };

  // `isSpeaking` is checked before `isProcessing` — during TTS playback both
  // are true at once (isProcessing only clears once playback finishes), and
  // "speaking" is the more accurate/specific state to surface here.
  const voiceOrbState: "idle" | "listening" | "processing" | "speaking" =
    isRecording
      ? "listening"
      : isSpeaking
        ? "speaking"
        : isProcessing
          ? "processing"
          : "idle";

  // Roaming ambient orb — mirrors voiceOrbState but "processing" maps to
  // "thinking" (PresenceLayer's vocabulary).
  const presenceOrbState: "idle" | "thinking" | "speaking" | "listening" =
    isRecording ? "listening" : isSpeaking ? "speaking" : isProcessing ? "thinking" : "idle";

  const lastTutorMsg = messages.findLast((m) => m.role === "tutor");
  const presenceCaption = isProcessing && !isSpeaking
    ? "Thinking…"
    : (lastTutorMsg?.content?.trim() || null);

  // "draw" mode while a diagram step is actively animating, so the orb
  // trails the pen-tip instead of resting beside the step. `stepProgress < 1`
  // (not playerState) is the precise "currently animating" signal — the
  // hook's public `state` reads as "playing" for the whole streaming
  // response, even after the current step's reveal has already finished.
  const presenceOrbMode: "rest" | "draw" =
    stepProgress < 1 && isDiagramStep(whiteboardSteps[currentStepIndex])
      ? "draw"
      : "rest";

  return (
    <div className="relative w-full h-[calc(100dvh-64px)] mentor-page bg-background">
      <style dangerouslySetInnerHTML={{ __html: `
        .mentor-page {
          color: var(--foreground) !important;
          background: linear-gradient(135deg, #ffffff 0%, #f4f9f7 40%, #eef6f4 100%) !important;
        }


        /* Chat column divider */
        .mentor-page-chat-col.border-r {
          border-right: 1px solid var(--border) !important;
        }

        /* Welcome card icon circle */
        .mentor-welcome-icon-circle {
          background: rgba(16, 185, 129, 0.08) !important;
          border: 1.5px solid rgba(16, 185, 129, 0.30) !important;
        }

        .mentor-welcome-icon {
          color: #10B981 !important;
        }

        /* Welcome text */
        .mentor-text-glow {
          color: var(--foreground) !important;
        }

        .mentor-text-glow-muted {
          color: var(--muted-foreground) !important;
        }

        /* Suggestion buttons */
        .mentor-suggestion-btn {
          background: #ffffff !important;
          border: 1px solid #E5E7EB !important;
          color: var(--foreground) !important;
          box-shadow: 0 2px 12px rgba(15,23,42,0.06), 0 1px 3px rgba(15,23,42,0.04) !important;
          transition: all 0.2s ease-in-out !important;
        }

        .mentor-suggestion-btn:hover {
          border-color: rgba(37,99,235,0.30) !important;
          transform: translateY(-1px) !important;
        }

        /* User Message Bubble custom overrides */
        .mentor-page div.text-right > div {
          background: #2563EB !important;
          color: #ffffff !important;
          border-radius: 12px 12px 0px 12px !important;
          padding: 10px 14px !important;
          text-align: left !important;
        }

        /* Tutor Message Bubble custom overrides */
        .mentor-page div.text-left > div {
          background: #ffffff !important;
          border: 1px solid #E5E7EB !important;
          color: var(--foreground) !important;
          border-radius: 12px 12px 12px 0px !important;
          padding: 10px 14px !important;
          box-shadow: 0 2px 12px rgba(15,23,42,0.06), 0 1px 3px rgba(15,23,42,0.04) !important;
        }

        /* Markdown content inside bubbles color fix */
        .mentor-page div.text-left > div,
        .mentor-page div.text-left > div * {
          color: var(--foreground) !important;
        }

        /* Input area styling */
        .mentor-input-container {
          border: 1px solid #E5E7EB !important;
          background-color: #ffffff !important;
          border-radius: 16px !important;
          margin-bottom: 24px !important;
          margin-left: 16px !important;
          margin-right: 16px !important;
          box-shadow: 0 2px 12px rgba(15,23,42,0.06), 0 1px 3px rgba(15,23,42,0.04) !important;
        }

        .mentor-input-container textarea {
          color: var(--foreground) !important;
        }

        .mentor-input-container textarea::placeholder {
          color: var(--muted-foreground) !important;
        }

        /* Toolbar and Timelines of Whiteboard */
        .mentor-whiteboard-toolbar {
          background-color: var(--card) !important;
          border-bottom: 1px solid var(--border) !important;
          color: var(--foreground) !important;
        }

        .mentor-whiteboard-timeline {
          background-color: var(--card) !important;
          border-top: 1px solid var(--border) !important;
          color: var(--foreground) !important;
        }

        /* Input / Control Buttons */
        .mentor-btn-icon {
          background-color: var(--muted) !important;
          border: 1px solid var(--border) !important;
          color: #2563EB !important;
          transition: all 0.2s ease !important;
        }

        .mentor-btn-icon:hover:not(:disabled) {
          border-color: rgba(37, 99, 235, 0.40) !important;
        }

        .mentor-btn-icon:disabled {
          opacity: 0.4 !important;
        }

        /* "Switch to text" button — landing page's primary blue gradient */
        .mentor-switch-text-btn {
          background: linear-gradient(135deg, #1d4ed8, #3b82f6, #60a5fa) !important;
          color: #ffffff !important;
          border: none !important;
          transition: all 0.2s ease !important;
        }

        .mentor-switch-text-btn:hover:not(:disabled) {
          background: linear-gradient(135deg, #1e40af, #2563eb, #3b82f6) !important;
        }

        .mentor-switch-text-btn:disabled {
          opacity: 0.4 !important;
        }
      `}} />

      <div className="flex h-full w-full">
        {/* Chat column */}
        <div
          className={`flex flex-col transition-all duration-300 mentor-page-chat-col ${
            hasWhiteboard ? "w-1/2 border-r" : "mx-auto w-full max-w-2xl"
          }`}
        >
          {/* Scrollable messages area */}
          <div
            ref={scrollRef}
            onScroll={checkNearBottom}
            className="flex-1 overflow-y-auto p-4 space-y-3"
          >
            {/* Welcome state */}
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center py-24 gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl mentor-welcome-icon-circle">
                  <GraduationCap className="h-8 w-8 mentor-welcome-icon" />
                </div>
                <div className="text-center space-y-1">
                  <h1 className="text-xl font-semibold tracking-tight mentor-text-glow">
                    MCAT Prep Mentor
                  </h1>
                  <p className="text-sm max-w-sm mentor-text-glow-muted">
                    I&apos;m your personal MCAT coach. I know your progress, your
                    strengths, and where you can improve. Ask me anything.
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2 mt-4 max-w-md">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => handleSuggestion(s)}
                      className="rounded-full px-4 py-2 text-sm mentor-suggestion-btn font-medium"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Messages */}
            <AnimatePresence initial={false}>
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                >
                  <MessageBubble
                    role={msg.role}
                    content={msg.content}
                    isStreaming={msg.isStreaming}
                  />
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Thinking indicator */}
            <AnimatePresence>
              {isProcessing && !isSpeaking && !messages.some((m) => m.isStreaming) && (
                <ThinkingIndicator />
              )}
            </AnimatePresence>

            {/* Speaking indicator */}
            {isSpeaking && (
              <motion.p
                className="text-xs px-3 mentor-text-glow-muted"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                Athena is speaking...
              </motion.p>
            )}
          </div>

          {/* Input area */}
          {mode === "text" ? (
            <form
              onSubmit={handleSubmit}
              className="flex items-end gap-2 p-3 mentor-input-container"
            >
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask your mentor anything..."
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground resize-none min-h-[36px] max-h-[120px] py-2"
                rows={1}
                disabled={isProcessing}
              />
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="h-8 w-8 shrink-0 mentor-btn-icon"
                onClick={toggleMode}
                title="Switch to voice mode"
              >
                <Mic className="h-4 w-4" />
              </Button>
              <motion.div
                whileTap={{ scale: 0.9, rotate: -12 }}
                transition={{ type: "spring", stiffness: 400, damping: 15 }}
              >
                <Button
                  type="submit"
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8 shrink-0 mentor-btn-icon"
                  disabled={!input.trim() || isProcessing}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </motion.div>
            </form>
          ) : (
            <div className="flex flex-col items-center gap-4 p-6 mentor-input-container">
              <VoiceOrb
                state={voiceOrbState}
                amplitude={amplitude}
                onTap={isRecording ? stopRecording : startRecording}
                disabled={isProcessing && !isRecording}
                gradientAccent
              />
              <p className="text-sm mentor-text-glow-muted">
                {isRecording
                  ? "Listening... tap to stop"
                  : isSpeaking
                    ? "Speaking..."
                    : isProcessing
                      ? "Processing..."
                      : "Tap to speak"}
              </p>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="gap-1.5 text-xs mentor-switch-text-btn"
                onClick={toggleMode}
              >
                <Keyboard className="h-3.5 w-3.5" />
                Switch to text
              </Button>
            </div>
          )}
        </div>

        {/* Whiteboard panel */}
        <AnimatePresence>
          {hasWhiteboard && (
            <motion.div
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: "50%" }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="flex flex-col overflow-hidden"
            >
              <div className="mentor-whiteboard-toolbar">
                <WhiteboardToolbar
                  state={playerState}
                  speed={speed}
                  currentStep={currentStepIndex}
                  totalSteps={whiteboardSteps.length}
                  isStreaming={isWhiteboardStreaming}
                  onPlay={play}
                  onPause={pause}
                  onReplay={replay}
                  onSpeedChange={changeSpeed}
                />
              </div>

              <div className="relative flex-1 min-h-0">
                <WhiteboardCanvas
                  steps={whiteboardSteps}
                  visibleStepIds={visibleStepIds}
                  currentStepIndex={currentStepIndex}
                  stepProgress={stepProgress}
                  selections={selections}
                  onElementSelect={handleElementSelect}
                  onElementToggle={handleElementToggle}
                  onElementsSelect={handleElementsSelect}
                  onStepFocus={handleStepFocus}
                  onPenTip={handlePenTip}
                  sequentialDiagrams
                />
                {/* Roaming ambient tutor orb — hovers beside the latest
                    whiteboard content, click opens the character/voice picker. */}
                <PresenceLayer
                  orbState={presenceOrbState}
                  amplitude={amplitude}
                  size={72}
                  captionText={presenceCaption}
                  mode={presenceOrbMode}
                  restAnchor={{ x: 50, y: 50 }}
                  penClientRef={penClientRef}
                  stepFocusRef={stepFocusRef}
                  suppressCaption={presenceOrbMode === "draw"}
                />
              </div>

              {whiteboardSteps.length > 1 && (
                <div className="mentor-whiteboard-timeline">
                  <WhiteboardTimeline
                    totalSteps={whiteboardSteps.length}
                    currentStep={currentStepIndex}
                    visibleStepIds={visibleStepIds}
                    stepIds={whiteboardSteps.map((s) => s.id)}
                    onSeek={seekToStep}
                  />
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
