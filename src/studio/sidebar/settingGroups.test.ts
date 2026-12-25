import { describe, expect, it } from "vitest";
import { getTemplates } from "@/src/templates/registry";
import { groupFields, PROFILE_GROUP, STYLE_GROUP } from "./settingGroups";

const outline = (id: string) => {
  const template = getTemplates().find(({ meta }) => meta.id === id)!;
  return groupFields(template.schema).map((g) => [g.title, g.fields.map((f) => f.key)]);
};

describe("groupFields", () => {
  it("groups the GitHub banner's settings", () => {
    expect(outline("github")).toEqual([
      ["Profile", ["showAvatar", "showDisplayName"]],
      ["Contributions", ["year", "showMonthLabels", "showDayLabels", "showContributionCount"]],
      ["Format", ["format"]],
      ["Style", ["gridColors", "cellShape", "backgroundImage"]],
      ["Layout", ["alignment", "profilePosition", "contentSize"]],
      ["Logo", ["logoImage", "logoSize"]],
      ["Credit", ["creditStyle", "creditContent"]],
    ]);
  });

  it("keeps the groups that hold more than the template's settings", () => {
    expect(groupFields([]).map((g) => g.title)).toEqual([PROFILE_GROUP, STYLE_GROUP]);
  });

  it("puts what the banner shows first, and the logo and credit last", () => {
    for (const { meta, schema } of getTemplates()) {
      const titles = groupFields(schema).map((g) => g.title);
      expect(titles.indexOf("Format"), meta.id).toBeGreaterThan(1);
      expect(titles.slice(-2), meta.id).toEqual(["Logo", "Credit"]);
    }
  });

  it("keeps every setting, once", () => {
    for (const { meta, schema } of getTemplates()) {
      const grouped = groupFields(schema).flatMap((g) => g.fields.map((f) => f.key));
      expect(grouped.toSorted(), meta.id).toEqual(schema.map((f) => f.key).toSorted());
    }
  });
});
