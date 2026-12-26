import { catCounts, tierCounts } from "@/lib/gallery";
import { getAtlasData } from "@/lib/gallery-data";
import { SITE_CONFIG } from "@/lib/site-config";
import { V2HomeView } from "@/components/v2/V2HomeView";

export default function HomePage() {
  const data = getAtlasData();
  const counts = catCounts(data.items);
  const tiers = tierCounts(data.items);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_CONFIG.name,
    url: `${SITE_CONFIG.url}/`,
    description: SITE_CONFIG.total
      ? `精品网站图集：${SITE_CONFIG.total} 个公开网站的真实首页截图、六大类型与四级价值分层`
      : "精品网站图集",
    inLanguage: "zh-CN",
    author: {
      "@type": "Person",
      name: SITE_CONFIG.author,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <V2HomeView items={data.items} counts={counts} tiers={tiers} meta={data} />
    </>
  );
}
