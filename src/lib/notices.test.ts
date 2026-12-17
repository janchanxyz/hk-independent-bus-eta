import { describe, it, expect } from "vitest";
import { parseTrafficNewsXml } from "./notices";

const sample = `<?xml version="1.0" encoding="utf-8"?>
<root>
  <message>
    <INCIDENT_NUMBER>123</INCIDENT_NUMBER>
    <INCIDENT_HEADING_EN>Road closed</INCIDENT_HEADING_EN>
    <INCIDENT_HEADING_CN>道路封閉</INCIDENT_HEADING_CN>
    <INCIDENT_DETAIL_EN>Detail EN</INCIDENT_DETAIL_EN>
    <INCIDENT_DETAIL_CN>詳情</INCIDENT_DETAIL_CN>
    <ANNOUNCEMENT_DATE>2026/12/17 PM 04:00:00</ANNOUNCEMENT_DATE>
    <INCIDENT_STATUS_EN>Active</INCIDENT_STATUS_EN>
    <INCIDENT_STATUS_CN>進行中</INCIDENT_STATUS_CN>
    <ID>abc</ID>
    <CONTENT_EN>Content EN</CONTENT_EN>
    <CONTENT_CN>內容中文</CONTENT_CN>
  </message>
</root>`;

describe("parseTrafficNewsXml", () => {
  it("parses TD trafficnews fields", () => {
    const notices = parseTrafficNewsXml(sample);
    expect(notices).toHaveLength(1);
    expect(notices[0].id).toBe("abc");
    expect(notices[0].heading.zh).toBe("道路封閉");
    expect(notices[0].content.zh).toBe("內容中文");
    expect(notices[0].date).toContain("+0800");
  });
});
