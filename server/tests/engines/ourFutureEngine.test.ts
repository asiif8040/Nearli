import { describe, expect, it } from "vitest";
import {
  addSharedItem,
  advanceChapterReveal,
  completeChapterAndAdvance,
  createInitialOurFutureState,
  finishExperience,
  navigateChapter,
  projectOurFutureForViewer,
  startOurFutureExperience,
  submitChapterAnswers,
  updateVisionBoard,
} from "../../src/engines/ourFutureEngine.js";

describe("ourFutureEngine", () => {
  it("initializes 7 chapters and transitions cleanly through waiting -> reveal -> discussion -> completed", () => {
    let state = createInitialOurFutureState("Aarav", "Maya");
    expect(state.started).toBe(false);
    expect(state.chapters).toHaveLength(7);

    state = startOurFutureExperience(state);
    expect(state.started).toBe(true);
    expect(state.chapters[0].machineState).toBe("both_choosing");

    // Partner 0 submits Chapter 0
    const s1 = submitChapterAnswers(state, 0, 0, {
      homeType: "Cozy cottage",
      interior: "Warm and cozy",
      specialSpaces: ["Reading corner", "Garden"],
    });
    expect(s1.error).toBeUndefined();
    state = s1.nextState!;
    expect(state.chapters[0].machineState).toBe("waiting_for_partner");

    // Duplicate submission by Partner 0 is rejected
    const dup = submitChapterAnswers(state, 0, 0, { homeType: "Penthouse" });
    expect(dup.error).toMatch(/already submitted/i);

    // Partner 1 must NOT see Partner 0's unrevealed answers
    const p1ViewBefore = projectOurFutureForViewer(state, 1);
    expect(p1ViewBefore.chapters[0].revealed).toBe(false);
    expect(p1ViewBefore.chapters[0].submittedBy).toEqual([true, false]);
    expect(p1ViewBefore.chapters[0].submissions[0]).toBeNull();

    // Partner 0 CAN still see their own submission (for refresh/reconnect)
    const p0ViewBefore = projectOurFutureForViewer(state, 0);
    expect(p0ViewBefore.chapters[0].submissions[0]?.answers.homeType).toBe("Cozy cottage");

    // Partner 1 submits Chapter 0 -> reveals to both
    const s2 = submitChapterAnswers(state, 1, 0, {
      homeType: "Cozy cottage",
      interior: "Scandinavian",
      specialSpaces: ["Reading corner", "Balcony"],
    });
    state = s2.nextState!;
    expect(state.chapters[0].machineState).toBe("reveal_animation");
    expect(state.chapters[0].matchPercentage).toBeGreaterThanOrEqual(55);
    expect(state.chapters[0].sharedHighlights).toContain("Cozy cottage");
    expect(state.chapters[0].sharedHighlights).toContain("Reading corner");

    const p1ViewAfter = projectOurFutureForViewer(state, 1);
    expect(p1ViewAfter.chapters[0].revealed).toBe(true);
    expect(p1ViewAfter.chapters[0].submissions[0]?.answers.homeType).toBe("Cozy cottage");

    // Discussion -> Complete & advance to Chapter 1
    state = advanceChapterReveal(state, 0).nextState!;
    expect(state.chapters[0].machineState).toBe("discussion");

    state = completeChapterAndAdvance(state, 0, true).nextState!;
    expect(state.chapters[0].machineState).toBe("completed");
    expect(state.currentChapterIndex).toBe(1);
    expect(state.chapters[1].machineState).toBe("both_choosing");
  });

  it("keeps Chapter 7 private when either partner chooses save_privately", () => {
    let state = startOurFutureExperience(createInitialOurFutureState("A", "B"));
    state = submitChapterAnswers(state, 0, 6, {
      dearFutureUs: "Keep laughing",
      revealPreference: "reveal_now",
    }).nextState!;
    state = submitChapterAnswers(state, 1, 6, {
      dearFutureUs: "Private note",
      revealPreference: "save_privately",
    }).nextState!;

    const view0 = projectOurFutureForViewer(state, 0);
    const view1 = projectOurFutureForViewer(state, 1);
    expect(view0.chapters[6].revealed).toBe(false);
    expect(view0.chapters[6].submissions[1]).toBeNull();
    expect(view1.chapters[6].submissions[0]).toBeNull();
  });

  it("supports navigation, skip, shared items, vision board updates, and completion", () => {
    let state = startOurFutureExperience(createInitialOurFutureState("A", "B"));
    state = navigateChapter(state, 2, true).nextState!;
    expect(state.chapters[0].skipped).toBe(true);
    expect(state.currentChapterIndex).toBe(2);

    state = addSharedItem(state, 0, { kind: "goal", text: "Visit Kyoto in spring" }).nextState!;
    expect(state.sharedGoals).toHaveLength(1);

    state = updateVisionBoard(state, {
      template: "polaroid",
      customLoveNote: "Always us.",
      hiddenCardIds: ["future-letter"],
    });
    expect(state.visionBoard.template).toBe("polaroid");
    expect(state.visionBoard.customLoveNote).toBe("Always us.");

    state = finishExperience(state);
    expect(state.completed).toBe(true);
  });
});
