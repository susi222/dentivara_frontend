"use client";

import { useEffect, useRef, useState } from "react";
import {
  BENCH_COURSE_WEIGHT,
  BENCH_ITEMS,
  QUESTION_TYPE_ITEMS,
  type BenchCourseStatus,
  type BenchItemId,
  type QuestionTypeId,
} from "@/content/interview-prep-checklist";
import type { SaveState } from "@/components/status/save-indicator";
import { api, isUpgradeError } from "@/lib/profile/api";

type Checklist<Id extends string> = {
  percent: number;
  ready: Id[];
  total: number;
};

/**
 * GET/PUT /api/interview-prep: the question types marked as ready and the score, with the bench
 * test checklist and its own score under `bench`, all worked out by the server.
 */
export type InterviewReadiness = Checklist<QuestionTypeId> & {
  /** The tasks ticked and the required course; percent counts both (as the server does). */
  bench: Checklist<BenchItemId> & { course: BenchCourseStatus };
};

/** The bench score: the tasks ticked plus the course, which counts double (in progress: half). */
function benchPercent(tasksReady: number, course: BenchCourseStatus): number {
  const courseScore =
    course === "done"
      ? BENCH_COURSE_WEIGHT
      : course === "in_progress"
        ? BENCH_COURSE_WEIGHT / 2
        : 0;
  return Math.round(
    ((tasksReady + courseScore) / (BENCH_ITEMS.length + BENCH_COURSE_WEIGHT)) *
      100,
  );
}

export type PrepItemId = QuestionTypeId | BenchItemId;

/** The checklist with one item ticked or unticked (unchanged if the item isn't in it). */
function toggled<Id extends string, List extends Checklist<Id>>(
  list: List,
  ids: readonly Id[],
  id: string,
  ready: boolean,
): List {
  if (!(ids as readonly string[]).includes(id)) return list;
  const items = ids.filter((t) => (t === id ? ready : list.ready.includes(t)));
  return {
    ...list,
    ready: items,
    percent: Math.round((items.length / list.total) * 100),
  };
}

/** Both checklists with one item ticked or unticked. */
function withItem(
  current: InterviewReadiness,
  id: PrepItemId,
  ready: boolean,
): InterviewReadiness {
  const bench = toggled(
    current.bench,
    BENCH_ITEMS.map((t) => t.id),
    id,
    ready,
  );
  return {
    ...toggled(
      current,
      QUESTION_TYPE_ITEMS.map((t) => t.id),
      id,
      ready,
    ),
    bench: {
      ...bench,
      percent: benchPercent(bench.ready.length, bench.course),
    },
  };
}

/** The readiness with the course set to a status. */
function withCourse(
  current: InterviewReadiness,
  course: BenchCourseStatus,
): InterviewReadiness {
  return {
    ...current,
    bench: {
      ...current.bench,
      course,
      percent: benchPercent(current.bench.ready.length, course),
    },
  };
}

/**
 * The signed-in user's interview readiness (null while loading) and a setter that shows the
 * change at once, then keeps the server's answer, or undoes it if saving failed.
 */
export function useInterviewReadiness() {
  const [readiness, setReadiness] = useState<InterviewReadiness | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  // Saves still on their way, and whether one has been saved on this visit.
  const [pending, setPending] = useState(0);
  const [savedOnce, setSavedOnce] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    api<InterviewReadiness>("/api/interview-prep", {
      signal: controller.signal,
    })
      .then(setReadiness)
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error(error);
        setLoadFailed(true);
      });
    return () => controller.abort();
  }, []);

  // Which save is the latest: only its answer is kept, so a slower answer to an earlier tick
  // can't undo a tick made since.
  const latestSave = useRef(0);

  async function setReady(id: PrepItemId, ready: boolean) {
    if (!readiness) return;
    const apply = (value: boolean) =>
      setReadiness((current) => current && withItem(current, id, value));
    apply(ready);
    setSaveFailed(false);
    const save = ++latestSave.current;
    setPending((n) => n + 1);
    try {
      const saved = await api<InterviewReadiness>(`/api/interview-prep/${id}`, {
        method: "PUT",
        body: { ready },
      });
      if (save === latestSave.current) setReadiness(saved);
      setSavedOnce(true);
    } catch (error) {
      console.error(error);
      apply(!ready);
      // Free plan: the upgrade dialog explains; nothing failed.
      if (!isUpgradeError(error)) setSaveFailed(true);
    } finally {
      setPending((n) => n - 1);
    }
  }

  async function setCourse(course: BenchCourseStatus) {
    if (!readiness) return;
    const before = readiness.bench.course;
    setReadiness((current) => current && withCourse(current, course));
    setSaveFailed(false);
    const save = ++latestSave.current;
    setPending((n) => n + 1);
    try {
      const saved = await api<InterviewReadiness>(
        "/api/interview-prep/bench-course",
        { method: "PUT", body: { status: course } },
      );
      if (save === latestSave.current) setReadiness(saved);
      setSavedOnce(true);
    } catch (error) {
      console.error(error);
      setReadiness((current) => current && withCourse(current, before));
      if (!isUpgradeError(error)) setSaveFailed(true);
    } finally {
      setPending((n) => n - 1);
    }
  }

  const saveState: SaveState =
    pending > 0 ? "saving" : savedOnce && !saveFailed ? "saved" : "idle";

  return { readiness, loadFailed, saveFailed, saveState, setReady, setCourse };
}
