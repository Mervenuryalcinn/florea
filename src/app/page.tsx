import { ScrollStory } from "@/components/home/ScrollStory";
import { HomeSections } from "@/components/home/HomeSections";
import { siteConfig } from "@/lib/site";

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "FLORÉA",
    slogan: siteConfig.slogan,
    url: siteConfig.url,
    description: siteConfig.description,
    sameAs: [siteConfig.instagramUrl],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ScrollStory />
      <HomeSections />
    </>
  );
}
