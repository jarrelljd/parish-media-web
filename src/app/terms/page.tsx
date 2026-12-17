import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, { LEGAL_EMAIL } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Terms of Service | Parish Media Company",
  description: "The terms that govern your use of the Parish Media Company website and services.",
};

const mail = <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>;

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      updated="December 17, 2026"
      intro={
        <p>
          These terms govern your use of parishmediacompany.com and any resources or
          services offered by Parish Media Company (&ldquo;we,&rdquo; &ldquo;us,&rdquo; or
          &ldquo;our&rdquo;). By using the site, you agree to these terms. If you do not
          agree, please do not use the&nbsp;site.
        </p>
      }
      sections={[
        {
          heading: "Use of the site",
          body: (
            <p>
              You may use the site for lawful purposes only. You agree not to misuse it,
              interfere with its operation, attempt to access it by unauthorized means, or
              submit false or misleading&nbsp;information.
            </p>
          ),
        },
        {
          heading: "Our services",
          body: (
            <p>
              Paid services, such as social media management, advertising, and website
              work, are provided under a separate agreement or proposal. If that agreement
              conflicts with these terms, the agreement&nbsp;controls.
            </p>
          ),
        },
        {
          heading: "Free resources",
          body: (
            <p>
              Free guides, scorecards, sample websites, and other resources are provided
              as-is for your parish or organization&rsquo;s own use. Results described on
              this site reflect past work and are not a promise or guarantee of
              future&nbsp;results.
            </p>
          ),
        },
        {
          heading: "Intellectual property",
          body: (
            <p>
              The content on this site, including text, graphics, logos, and downloads, is
              owned by Parish Media Company or its licensors. You may not copy, resell, or
              redistribute it without our written permission, except for personal or
              internal parish&nbsp;use.
            </p>
          ),
        },
        {
          heading: "Content you provide",
          body: (
            <p>
              When you send us information, logos, photos, or other materials, you confirm
              you have the right to share them and give us permission to use them to
              respond to your request and provide our&nbsp;services.
            </p>
          ),
        },
        {
          heading: "Text messages",
          body: (
            <p>
              When you give us your mobile number on one of our forms, you agree that
              Parish Media Company may call or text you about your request, such as
              scheduling a call or following up on your scorecard or free website. Message
              frequency varies. Message and data rates may apply. Reply STOP to opt out at
              any time, or HELP for help. Carriers are not liable for delayed or
              undelivered messages. See our <Link href="/privacy">Privacy Policy</Link>{" "}
              for how we handle your&nbsp;information.
            </p>
          ),
        },
        {
          heading: "Third-party links and services",
          body: (
            <p>
              The site may link to or use third-party services, such as scheduling tools and
              social media platforms. We are not responsible for their content or
              practices, and your use of them is subject to their own&nbsp;terms.
            </p>
          ),
        },
        {
          heading: "Disclaimer",
          body: (
            <p>
              The site and its content are provided &ldquo;as is&rdquo; and &ldquo;as
              available,&rdquo; without warranties of any kind, express or implied. We do
              not guarantee that the site will be uninterrupted, error-free, or free
              of&nbsp;harmful components.
            </p>
          ),
        },
        {
          heading: "Limitation of liability",
          body: (
            <p>
              To the fullest extent allowed by law, Parish Media Company will not be liable
              for any indirect, incidental, special, or consequential damages arising from
              your use of the site. Our total liability for any claim related to the site
              will not exceed one hundred dollars&nbsp;($100).
            </p>
          ),
        },
        {
          heading: "Privacy",
          body: (
            <p>
              Your use of the site is also governed by our{" "}
              <Link href="/privacy">Privacy Policy</Link>.
            </p>
          ),
        },
        {
          heading: "Changes to these terms",
          body: (
            <p>
              We may update these terms from time to time. When we do, we will change the
              &ldquo;Last updated&rdquo; date above. Continued use of the site means you
              accept the updated&nbsp;terms.
            </p>
          ),
        },
        {
          heading: "Contact us",
          body: <p>Questions about these terms? Email us at {mail}.</p>,
        },
      ]}
    />
  );
}
