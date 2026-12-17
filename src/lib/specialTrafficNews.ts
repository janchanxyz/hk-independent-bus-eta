export interface SpecialTrafficNotice {
  ChinShort: string;
  ChinText: string;
  EngShort: string;
  EngText: string;
  ReferenceDate: string;
  msgID: string;
  IncidentRefNo?: string;
}

export function parseSpecialTrafficNewsXml(xml: string): SpecialTrafficNotice[] {
  const root = new DOMParser().parseFromString(xml, "text/xml");
  return Array.from(root.querySelectorAll("message"))
    .map((msg) => Array.from(msg.querySelectorAll("*")))
    .map((nodes) => {
      const acc: any = {
        ChinShort: "",
        ChinText: "",
        EngShort: "",
        EngText: "",
        ReferenceDate: "",
        msgID: "",
      };
      for (const node of nodes) {
        if (!node.textContent) continue;
        acc[node.tagName] = node.textContent
          .replace(/\n/g, "\n\n")
          .replace(
            /詳情請參看: 特別交通消息網頁。/g,
            "詳情請參看: [特別交通消息網頁](https://www.td.gov.hk/tc/special_news/spnews.htm)。"
          )
          .replace(
            /For more details, please visit: Special Traffic News Page./g,
            "For more details, please visit: [Special Traffic News Page](https://www.td.gov.hk/en/special_news/spnews.htm)."
          );
        if (node.tagName === "ReferenceDate") {
          acc.ReferenceDate = node.textContent
            .replace("下午", "PM")
            .replace("上午", "AM");
        }
      }
      return acc as SpecialTrafficNotice;
    });
}

export async function fetchSpecialTrafficNews(): Promise<SpecialTrafficNotice[]> {
  const res = await fetch(
    "https://resource.data.one.gov.hk/td/en/specialtrafficnews.xml"
  );
  if (!res.ok) throw new Error("specialtrafficnews " + res.status);
  return parseSpecialTrafficNewsXml(await res.text());
}

export function linkifyMarkdown(md: string): string {
  return md
    .replace(
      /\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g,
      '<a href="$2" target="_blank" rel="noreferrer">$1</a>'
    )
    .replace(/\n\n/g, "<br/><br/>")
    .replace(/\n/g, "<br/>");
}
