import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Closing } from "@/components/site/closing";
import { Drawing } from "@/components/site/drawing";
import { Icon } from "@/components/site/icon";
import { PageIntro } from "@/components/site/page-intro";
import { ToolDemo } from "@/components/site/tool-demo";
import { SIGN_UP } from "@/lib/site/config";
import { findTool, TOOLS, toolHref } from "@/lib/site/tools";

type Props = { params: Promise<{ tool: string }> };

export const generateStaticParams = () =>
  TOOLS.map(({ slug }) => ({ tool: slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tool = findTool((await params).tool);
  if (!tool) return {};
  return {
    title: tool.name,
    description: tool.intro,
    alternates: { canonical: toolHref(tool.slug) },
  };
}

export default async function ToolPage({ params }: Props) {
  const tool = findTool((await params).tool);
  if (!tool) notFound();

  const at = TOOLS.indexOf(tool);
  const others = [1, 2, 3].map((n) => TOOLS[(at + n) % TOOLS.length]);

  return (
    <main id="main">
      <PageIntro
        label={
          <>
            <Icon name={tool.icon} />
            {tool.name}
          </>
        }
        title={tool.title}
        aside={<ToolDemo scene={tool.scene} name={tool.name} />}
      >
        <p>{tool.intro}</p>
        <Link className="btn k" href={SIGN_UP}>
          Create account
        </Link>
      </PageIntro>

      <div className="pg">
        <i className="gd" />
        <i className="gd" />

        <section className="s">
          <div className="wrap io rev">
            <div>
              <h2>What you give it</h2>
              <ul>
                {tool.give.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h2>What you get back</h2>
              <ul>
                {tool.get.map((item) => (
                  <li key={item}>
                    <Icon name="ok" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="s">
          <div className="wrap why2 rev">
            <Drawing name={tool.drawing} />
            <div>
              <h2>{tool.detailTitle}</h2>
              {tool.detail.map((text) => (
                <p key={text}>{text}</p>
              ))}
              {tool.slug === "ecg" && (
                <Link className="lk" href="/model-results">
                  See the model results
                </Link>
              )}
              {tool.slug === "medical-qa" && (
                <Link className="lk" href="/evidence">
                  How answers are sourced
                </Link>
              )}
            </div>
          </div>
        </section>

        <section className="s">
          <div className="wrap">
            <h2 className="rev">
              How to get <em>the most</em> from it
            </h2>
            <ol className="steps rev">
              {tool.steps.map((step) => (
                <li key={step.title}>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="s">
          <div className="wrap">
            <div className="limits rev">
              <h2>Know its limits</h2>
              <ul>
                {tool.limits.map((limit) => (
                  <li key={limit}>{limit}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="s">
          <div className="wrap">
            <h2 className="rev">Works alongside</h2>
            <div className="more rev">
              {others.map((other) => (
                <Link key={other.slug} href={toolHref(other.slug)}>
                  <span className="ib">
                    <Icon name={other.icon} />
                  </span>
                  <b>{other.name}</b>
                  <span>{other.blurb}</span>
                  <Icon name="arrow" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>
      <Closing />
    </main>
  );
}
