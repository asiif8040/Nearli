import { test, expect } from "@playwright/test";

test.describe("NEARLI End-to-End User Flows", () => {
  test("Scenario A: Visitor on Explore hits room-gate on multiplayer game and can reach /start", async ({
    page,
  }) => {
    await page.goto("/explore", { waitUntil: "domcontentloaded" });
    await page.goto("/games/ludo", { waitUntil: "domcontentloaded" });

    // Without an active room, user sees the private-room gate CTA
    const startLink = page.getByRole("link", { name: /create|start|private room/i }).first();
    await expect(startLink).toBeVisible();
    await startLink.click();
    await expect(page).toHaveURL(/\/start/);
  });

  test("Scenario B, C, E: Two-browser room create, join, 3rd-user block, and owner end room", async ({
    browser,
  }) => {
    test.setTimeout(60000);
    const contextA = await browser.newContext();
    const contextB = await browser.newContext();
    const contextC = await browser.newContext();

    const pageA = await contextA.newPage();
    const pageB = await contextB.newPage();
    const pageC = await contextC.newPage();

    // 1. Owner creates a private room on /start
    await pageA.goto("/start", { waitUntil: "networkidle" });
    await pageA.locator("#start-name").fill("Aarav");
    await pageA.getByRole("button", { name: /Create Our Private Room/i }).click();

    // Lobby appears with Enter Our Private Room CTA & navbar invite link
    const enterBtn = pageA.getByRole("button", { name: /Enter Our Private Room/i });
    await expect(enterBtn).toBeVisible({ timeout: 15000 });

    const inviteLink = pageA.getByRole("link", { name: /Enter Your Room/i });
    const relativeInvite = await inviteLink.getAttribute("href");
    expect(relativeInvite).toBeTruthy();
    expect(relativeInvite).toContain("/room/");
    expect(relativeInvite).toContain("token=");

    await enterBtn.click();
    await expect(pageA).toHaveURL(/\/room\/[A-Z0-9]{6}/, { timeout: 15000 });
    await expect(pageA.getByText("Aarav", { exact: true }).first()).toBeVisible({ timeout: 10000 });
    await expect(pageA.getByText("Waiting for your person...")).toBeVisible({ timeout: 10000 });
    await expect(pageA.getByText("What shall we do together?")).toBeVisible({ timeout: 10000 });
    await expect(pageA.getByRole("button", { name: /Copy Invite Link/i })).toBeVisible();
    await expect(pageA.getByRole("link", { name: /Share via WhatsApp/i })).toBeVisible();

    // 2. Second browser joins via invite URL
    await pageB.goto(relativeInvite!, { waitUntil: "domcontentloaded" });
    await pageB.getByPlaceholder(/name/i).first().fill("Maya");
    await pageB.getByRole("button", { name: /Join|Enter/i }).first().click();

    await expect(pageB.getByText("Maya", { exact: true }).first()).toBeVisible({ timeout: 10000 });
    await expect(pageA.getByText("Maya", { exact: true }).first()).toBeVisible({ timeout: 10000 });
    await expect(pageA.getByText("You're together now. Let the fun begin.")).toBeVisible({
      timeout: 10000,
    });

    // Activity selection and Room Notes sync across both browsers
    await pageA.getByLabel("Write a room note").fill("Ready for round one!");
    await pageA.getByRole("button", { name: "Send note" }).click();
    await expect(pageB.getByText("Ready for round one!")).toBeVisible({ timeout: 10000 });

    await pageA.getByRole("button", { name: /Tic-Tac-Toe/i }).click();
    await expect(pageA.getByRole("button", { name: "All Activities" })).toBeVisible({
      timeout: 10000,
    });

    // Both partners see the Love Meter, complete a Tic-Tac-Toe round, and see +20 pts persist across refresh
    await expect(pageA.getByRole("button", { name: /Toggle shared Love Meter/i })).toBeVisible({
      timeout: 10000,
    });
    const tttMoves: Array<[typeof pageA, number]> = [
      [pageA, 0],
      [pageB, 3],
      [pageA, 1],
      [pageB, 4],
      [pageA, 2],
    ];
    for (const [p, idx] of tttMoves) {
      await p.getByRole("button", { name: new RegExp(`^Cell ${idx + 1},`) }).click();
    }
    await expect(pageA.getByText(/20 pts/)).toBeVisible({ timeout: 10000 });
    await expect(pageB.getByText(/20 pts/)).toBeVisible({ timeout: 10000 });

    // Refreshing Partner A preserves 20 pts without duplicating
    await pageA.reload({ waitUntil: "domcontentloaded" });
    await expect(pageA.getByText(/20 pts/)).toBeVisible({ timeout: 10000 });

    await pageA.getByRole("button", { name: "All Activities" }).click();
    await expect(pageA.getByText("What shall we do together?")).toBeVisible({ timeout: 10000 });

    // Launch Our Future Together, verify independent submission + reveal sync
    await pageA.getByRole("button", { name: /Our Future Together/i }).click();
    await expect(pageA.getByText("OUR FUTURE TOGETHER")).toBeVisible({ timeout: 10000 });
    await pageA.getByRole("button", { name: /Start Dreaming Together/i }).click();
    await expect(pageA.getByText("Chapter 1 of 7")).toBeVisible({ timeout: 10000 });

    await pageA.getByRole("button", { name: /Cozy cottage/i }).click();
    await pageA.getByRole("button", { name: /Lock In My Choices/i }).click();
    await expect(pageA.getByText(/Your dream is sealed/i)).toBeVisible({ timeout: 10000 });

    // Partner B opens Our Future Together via Socket.IO room sync or activity click
    await expect(pageB.getByText("Chapter 1 of 7")).toBeVisible({ timeout: 10000 });
    await pageB.getByRole("button", { name: /Cozy cottage/i }).click();
    await pageB.getByRole("button", { name: /Lock In My Choices/i }).click();

    await expect(pageA.getByText("Chapter Reveal")).toBeVisible({ timeout: 10000 });
    await expect(pageB.getByText("Chapter Reveal")).toBeVisible({ timeout: 10000 });
    await pageA.getByRole("button", { name: "All Activities" }).click();
    await expect(pageA.getByText("What shall we do together?")).toBeVisible({ timeout: 10000 });

    // 3. Third browser is blocked from joining (2-person cap)
    await pageC.goto(relativeInvite!, { waitUntil: "domcontentloaded" });
    await pageC.getByPlaceholder(/name/i).first().fill("Intruder");
    await pageC.getByRole("button", { name: /Join|Enter/i }).first().click();
    await expect(
      pageC.getByRole("heading", { name: "Room unavailable" })
    ).toBeVisible({ timeout: 10000 });
    await expect(
      pageC.getByText("This room is full. NEARLI rooms are strictly limited to two people.", {
        exact: true,
      })
    ).toBeVisible({ timeout: 10000 });

    // 4. Users A and B remain connected in the room
    await expect(pageA.getByText(/2\/2\s*Connected/)).toBeVisible({ timeout: 10000 });
    await expect(pageB.getByText(/2\/2\s*Connected/)).toBeVisible({ timeout: 10000 });

    // 5. Owner ends the room and both participants are disconnected
    await pageA.getByRole("button", { name: "Room settings" }).click();
    await pageA.getByRole("button", { name: "End Room" }).click();
    await expect(
      pageA.getByRole("heading", { name: "End your little world?" })
    ).toBeVisible({ timeout: 5000 });
    await pageA.getByRole("button", { name: "End Room" }).last().click();

    await expect(
      pageA.getByText(/This little world has come to an end for now/i)
    ).toBeVisible({ timeout: 10000 });
    await expect(
      pageB.getByText(/This little world has come to an end for now/i)
    ).toBeVisible({ timeout: 10000 });

    await contextA.close();
    await contextB.close();
    await contextC.close();
  });

  test("Scenario F: Protected /memories redirects unauthenticated users and unlocks after signup", async ({
    page,
  }) => {
    await page.goto("/memories", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/login\?next=%2Fmemories/, { timeout: 15000 });

    await page.getByRole("link", { name: /Create an account/i }).click();
    await expect(page).toHaveURL(/\/signup\?next=%2Fmemories/, { timeout: 15000 });

    const uniqueEmail = `e2e-${Date.now()}@example.com`;
    await page.locator("#signup-name").fill("E2E User");
    await page.locator("#signup-email").fill(uniqueEmail);
    await page.locator("#signup-password").fill("StrongPassword123!");
    await page.getByRole("button", { name: /Create Account/i }).click();

    await expect(page).toHaveURL(/\/memories/, { timeout: 15000 });
    await expect(page.getByText(/Sign out \(E2E\)/i)).toBeVisible({ timeout: 10000 });
  });
});
