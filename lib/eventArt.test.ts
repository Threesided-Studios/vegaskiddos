import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { artTypeFor, assignArtVariants, artPoolSize } from "./eventArt";

function typeId(title: string, description = "") {
  return artTypeFor(title, description).id;
}

describe("artTypeFor", () => {
  it("classifies Kids Cafe as food, not gaming, even when the blurb mentions teens", () => {
    const desc =
      "We're excited to partner with Three Square to offer free, nutritious meals for children and teens ages 3-18!";
    assert.equal(typeId("Kids Cafe | North Las Vegas", desc), "food");
    assert.equal(typeId("Kids Cafe at Aliante Library", desc), "food");
    assert.equal(typeId("Kids Cafe", "Join Enterprise Library for free meals. Food is provided by Three Square."), "food");
  });

  it("classifies mom/child yoga as yoga, not baby, storytime, or gaming", () => {
    assert.equal(
      typeId(
        "Mom and Baby Yoga",
        "Mommy & Baby Yoga. A class for new mommies with infants. Post-natal yoga helps mommy regain strength.",
      ),
      "yoga",
    );
    assert.equal(
      typeId(
        "Mommy & Toddler Yoga",
        "Get ready to dance, read books, listen to some of your child's favorite songs all while learning yoga!",
      ),
      "yoga",
    );
    assert.equal(typeId("Preschool Yoga at the Library", "Join us for this free kids' yoga class."), "yoga");
  });

  it("classifies farmers markets as market, not nature or storytime", () => {
    assert.equal(
      typeId(
        "Farmer's Market Capriola Park",
        "Capriola Park MARKET OPERATES: June, July and August FREQUENCY: Every Thursday",
      ),
      "market",
    );
    assert.equal(
      typeId("Henderson Farmers Market", "Visit the Henderson Farmers Market for fresh produce, local crafts, and live music."),
      "market",
    );
  });

  it("does not treat 'teens' in a meal blurb or 'Teen Arts' as video games", () => {
    assert.equal(typeId("Teen Arts & Crafts: Self Portraits", "Come and paint your own self portrait on canvas."), "art");
    assert.equal(typeId("Friday Game Day at Clark County Library", "Board games and video games for teens."), "gaming");
  });

  it("classifies Art Market as art (title art beats generic market)", () => {
    assert.equal(typeId("Art Market at The UnCommons"), "art");
  });

  it("classifies board-game nights as boardgame, not video games", () => {
    assert.equal(typeId("Family Board Game Night", "Bring your favorite board games."), "boardgame");
    assert.equal(typeId("Chess Club at the Library"), "boardgame");
  });

  it("does not treat West Side Story as storytime", () => {
    assert.equal(typeId("West Side Story", "A stage musical for families."), "theater");
  });

  it("does not treat document.ready scrape junk as storytime", () => {
    assert.equal(
      typeId(
        "Farmer's Market at Cornerstone Park",
        "Sponsors ( window.advanced_ads_ready || jQuery( document ).ready ).call( null, function() {",
      ),
      "market",
    );
  });
  it("uses the seasonal/theme templates (2026-10 art sweep)", () => {
    assert.equal(typeId("Trick or Treat Fest"), "halloween");
    assert.equal(typeId("Windmill Boo Bash"), "halloween");
    assert.equal(typeId("Haunted Harvest | Springs Preserve Halloween Event"), "halloween");
    assert.equal(typeId("VIVA Pumpkin Patch"), "harvest");
    assert.equal(typeId("Fall Harvest 2026 at Gilcrease Orchard"), "harvest");
    assert.equal(typeId("Kwanzaa Celebration"), "holiday");
    assert.equal(typeId("Día de los Muertos: Celebration & Concert"), "muertos");
    assert.equal(typeId("Walk For ALS"), "run");
    assert.equal(typeId("Zombie Run 5K and 1-Mile Walk"), "run");
    assert.equal(typeId("Age of Chivalry Renaissance Festival 2026"), "renaissance");
  });

  it("keeps lookalike words on their real type", () => {
    assert.equal(typeId("Kids Markets at Las Vegas Lights FC"), "market");
    assert.equal(typeId("Lake Las Vegas Dragon Boat Festival"), "festival");
    assert.equal(typeId("Wetlands Story Walk"), "storytime");
    assert.equal(typeId("Las Vegas Book Festival"), "storytime");
    assert.equal(typeId("Kids' Bookapalooza"), "storytime");
    assert.equal(typeId("Tween Dungeons & Dragons"), "boardgame");
    assert.equal(typeId("Club STEAM"), "stem");
    assert.equal(typeId("Un-Leashed Pet Market"), "animals");
    assert.equal(typeId("Handmade Crafts & Gift Market"), "market");
  });
});

describe("Hanukkah art and the art pool", () => {
  it("routes Hanukkah and Jewish events to hanukkah art, never the Christmas holiday art", () => {
    for (const title of [
      "Hanukkah Celebration",
      "Lake Las Vegas Chanukah Celebration 2026",
      "Menorah Lighting Ceremony | District at Green Valley Ranch",
      "Hanukkah: Festival of Light and Freedom",
      "Club 12 & Club 13: Parent + Kid Bar/Bat Mitzvah Club",
      "Hanukkah Holiday Lights Party",
    ]) {
      assert.equal(typeId(title), "hanukkah", title);
    }
    assert.equal(typeId("Christmas Tree Lighting"), "holiday");
    assert.equal(typeId("Photos with Santa"), "holiday");
  });

  it("assigns art variants deterministically and never repeats on consecutive same-type events", () => {
    const items = Array.from({ length: 60 }, (_, i) => ({
      id: `rec${String(i).padStart(14, "0")}`,
      start: `2026-12-${String((i % 28) + 1).padStart(2, "0")}T18:00:00.000Z`,
      typeId: "storytime" as const,
    }));
    const a = assignArtVariants(items);
    const b = assignArtVariants([...items].reverse());
    assert.deepEqual([...a.entries()].sort(), [...b.entries()].sort());
    const sorted = [...items].sort((x, y) => (x.start < y.start ? -1 : x.start > y.start ? 1 : x.id < y.id ? -1 : 1));
    for (let i = 1; i < sorted.length; i++) assert.notEqual(a.get(sorted[i].id), a.get(sorted[i - 1].id));
    for (const v of a.values()) assert.ok(v >= 0 && v < artPoolSize("storytime"));
    assert.ok(new Set(a.values()).size === artPoolSize("storytime"));
  });

  it("has no pool for types without extra art", () => {
    assert.equal(assignArtVariants([{ id: "recA", start: "2026-12-01", typeId: "yoga" }]).size, 0);
  });
});
