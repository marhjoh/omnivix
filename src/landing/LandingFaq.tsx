import { FAQ_TOPICS, type AnswerBlock } from "@/src/landing/faq";
import { SectionHeading } from "@/src/landing/SectionHeading";
import { linkText } from "@/src/lib/text";
import { SITE_LINKS } from "@/src/lib/siteConfig";
import { textLinkClass } from "@/src/ui/classNames";
import landingStyles from "@/src/landing/landing.module.css";

// Answers are plain text because the JSON-LD and /llms.txt use them too. URLs in them become
// links here. The lookahead keeps a period or comma after a URL out of the link.
const URL_PATTERN = /(https:\/\/\S+?)(?=[.,;:]?(?:\s|$))/;

function LinkedText({ text }: { text: string }) {
  return text.split(URL_PATTERN).map((part, i) =>
    i % 2 === 1 ? (
      <a key={part} href={part} target="_blank" rel="noopener noreferrer" className={textLinkClass}>
        {linkText(part)}
      </a>
    ) : (
      part
    ),
  );
}

function Answer({ blocks }: { blocks: readonly AnswerBlock[] }) {
  return (
    <div className="max-w-2xl space-y-3 pb-5 text-sm leading-relaxed text-muted">
      {blocks.map((block) =>
        typeof block === "string" ? (
          <p key={block}>
            <LinkedText text={block} />
          </p>
        ) : (
          <ul key={block[0]} className="list-disc space-y-1 pl-5">
            {block.map((item) => (
              <li key={item}>
                <LinkedText text={item} />
              </li>
            ))}
          </ul>
        ),
      )}
    </div>
  );
}

// <details> keeps every answer in the server HTML, so crawlers read it without running JS.
export function LandingFaq() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="scroll-mt-[5.5rem] overflow-x-clip bg-bg px-4 pb-20 sm:pb-28 md:scroll-mt-24"
    >
      <div className="mx-auto max-w-6xl">
        <SectionHeading id="faq-heading" className="mb-3 md:mb-4">
          Questions.
        </SectionHeading>
        <p className="mb-8 text-sm text-muted md:mb-10">
          Something missing?{" "}
          <a
            href={SITE_LINKS.newIssue}
            target="_blank"
            rel="noopener noreferrer"
            className={textLinkClass}
          >
            Open an issue on GitHub
          </a>
          .
        </p>
        {/* Topics sit beside their questions on wide screens, to keep the lines short. */}
        <div className="space-y-8 md:space-y-10 lg:space-y-0 lg:border-b lg:border-divider-strong">
          {FAQ_TOPICS.map(({ title, questions }) => (
            <div
              key={title}
              className="lg:grid lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-8 lg:border-t lg:border-divider-strong"
            >
              <h3 className="border-b border-divider-strong pb-3 text-xl font-bold tracking-tight text-text sm:text-2xl lg:border-b-0 lg:py-3">
                {title}
              </h3>
              <div className="lg:[&>details:last-child]:border-b-0">
                {questions.map(({ question, answer }) => (
                  <details
                    key={question}
                    className="sliding-details group border-b border-divider-strong"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-md py-4 font-medium text-text focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:outline-hidden [&::-webkit-details-marker]:hidden">
                      {question}
                      <span
                        className={`${landingStyles.faqToggle} text-muted group-open:text-accent-hover group-hover:text-accent-hover`}
                        aria-hidden
                      />
                    </summary>
                    <Answer blocks={answer} />
                  </details>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
