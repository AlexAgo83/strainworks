// item_019: the core's sheet names the mechanic a stage asks for, counts it, and opens the card that teaches it.
import { expect, it } from "vitest";
import { launch, pageHTML } from "./harness.mjs";

it("shows the stage's mechanic as a tab, with its count and the card to learn it", async () => {
	const browser = await launch();
	try {
		const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, recipes: true, line: false });
		const errors = [];
		page.on("pageerror", (error) => errors.push(error.message));
		await page.route("**/*", (route) =>
			new URL(route.request().url()).origin === "http://proto.test"
				? route.fulfill({ body: pageHTML(), contentType: "text/html" })
				: route.abort(),
		);
		await page.goto("http://proto.test/prototype/");
		await page.evaluate(() => {
			begin();
			paused = true;
			grow();
			G.needs[0].fed = 2;
			const core = coreCell();
			select(key(core.x, core.y));
			refresh();
			paintInfo();
		});
		await page.click("#sheet .demand.need");
		const tab = await page.evaluate(() => ({
			label: document.querySelector("#sheet .demand.need small").textContent,
			title: document.querySelector("#sheet .asked h4 > span:last-child").textContent,
			count: document.querySelector("#sheet .asked .count").textContent,
			what: document.querySelector("#sheet .need-what").textContent,
		}));
		expect(tab).toEqual({ label: "Défense", title: "Défense", count: "2 / 3", what: expect.stringContaining("tourelles") });
		await page.click('#sheet [data-card="turret"]');
		expect(await page.evaluate(() => [document.getElementById("unlock").open, document.getElementById("unlock-title").textContent])).toEqual([true, "Tourelle"]);
		await page.click("#unlock-ok");
		await page.click('#sheet [data-sheet-tab="info"]');
		expect(await page.evaluate(() => document.querySelector("#sheet .stage-page").textContent)).toContain("Ce stade demandeDéfense");
		expect(errors).toEqual([]);
	} finally {
		await browser.close();
	}
});
