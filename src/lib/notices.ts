export interface Notice {
  incidentNo: string;
  heading: { en: string; zh: string };
  detail: { en: string; zh: string };
  date: string;
  status: { en: string; zh: string };
  id: string;
  content: { en: string; zh: string };
}

const emptyNotice = (): Notice => ({
  incidentNo: "",
  heading: { en: "", zh: "" },
  detail: { en: "", zh: "" },
  date: "",
  status: { en: "", zh: "" },
  id: "",
  content: { en: "", zh: "" },
});

/** Parse Transport Department trafficnews.xml (same as React useNotices). */
export function parseTrafficNewsXml(xml: string): Notice[] {
  const root = new DOMParser().parseFromString(xml, "text/xml");
  return Array.from(root.querySelectorAll("message"))
    .map((msg) => Array.from(msg.querySelectorAll("*")))
    .map((nodes) =>
      nodes.reduce((acc, node) => {
        if (node.textContent === null) return acc;
        switch (node.tagName) {
          case "INCIDENT_NUMBER":
            acc.incidentNo = node.textContent;
            break;
          case "INCIDENT_HEADING_EN":
            acc.heading.en = node.textContent;
            break;
          case "INCIDENT_HEADING_CN":
            acc.heading.zh = node.textContent;
            break;
          case "INCIDENT_DETAIL_EN":
            acc.detail.en = node.textContent;
            break;
          case "INCIDENT_DETAIL_CN":
            acc.detail.zh = node.textContent;
            break;
          case "ANNOUNCEMENT_DATE":
            acc.date = node.textContent + "+0800";
            break;
          case "INCIDENT_STATUS_EN":
            acc.status.en = node.textContent;
            break;
          case "INCIDENT_STATUS_CN":
            acc.status.zh = node.textContent;
            break;
          case "ID":
            acc.id = node.textContent;
            break;
          case "CONTENT_EN":
            acc.content.en = node.textContent;
            break;
          case "CONTENT_CN":
            acc.content.zh = node.textContent;
            break;
        }
        return acc;
      }, emptyNotice())
    );
}

export async function fetchNotices(): Promise<Notice[]> {
  const res = await fetch("https://www.td.gov.hk/tc/special_news/trafficnews.xml");
  if (!res.ok) throw new Error("Failed to fetch notices: " + res.status);
  const notices = parseTrafficNewsXml(await res.text());
  localStorage.setItem("notices", JSON.stringify(notices));
  return notices.sort((a, b) => (a.date > b.date ? -1 : 1));
}
