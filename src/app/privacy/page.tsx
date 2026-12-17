import type { Metadata } from "next";
import LegalPage, { LEGAL_EMAIL } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy | Parish Media Company",
  description: "How Parish Media Company collects, uses, and protects your information.",
};

const mail = <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>;

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="December 17, 2026"
      intro={
        <p>
          Parish Media Company (&ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;)
          respects your privacy. This policy explains what information we collect when
          you visit parishmediacompany.com or use our services, how we use it, and the
          choices you&nbsp;have.
        </p>
      }
      sections={[
        {
          heading: "Information we collect",
          body: (
            <>
              <p>
                <strong>Information you give us.</strong> When you fill out a form,
                download a resource, book a meeting, or email us, we collect what you
                provide, such as your name, email address, phone number, parish or
                organization, role, website, and your&nbsp;message.
              </p>
              <p>
                <strong>Payment information.</strong> When you pay for our services or make
                a payment through our site, your payment is processed by Stripe, Inc. Stripe
                collects your card or bank details, billing name, billing address, and email
                directly. We do not see or store your full card number. We receive only
                limited details from Stripe, such as your name, the amount, the date, and the
                last four digits of your&nbsp;card.
              </p>
              <p>
                <strong>Information collected automatically.</strong> Like most websites,
                we and our service providers collect basic technical data when you visit,
                such as your IP address, browser type, device, pages viewed, and referring
                site. We use cookies and similar technologies, including the Meta Pixel, to
                understand how visitors use the site and to measure our&nbsp;advertising.
              </p>
            </>
          ),
        },
        {
          heading: "How we use your information",
          body: (
            <ul>
              <li>To respond to your requests and deliver the resources or services you ask&nbsp;for.</li>
              <li>To process payments, send receipts and invoices, and prevent&nbsp;fraud.</li>
              <li>To schedule and prepare for meetings you book with&nbsp;us.</li>
              <li>To call or text you about your request, if you give us your phone&nbsp;number.</li>
              <li>To send you follow-up information related to your request. You can opt out at any&nbsp;time.</li>
              <li>To measure and improve our website and&nbsp;advertising.</li>
              <li>To protect our site and comply with legal&nbsp;obligations.</li>
            </ul>
          ),
        },
        {
          heading: "How we share your information",
          body: (
            <>
              <p>
                We do not sell or rent your personal information. We share it only with
                service providers who help us run our business, and only as needed for them
                to perform services for us. These include:
              </p>
              <ul>
                <li><strong>Payment processing:</strong> Stripe, which processes payments and helps prevent&nbsp;fraud.</li>
                <li><strong>Website hosting:</strong> Railway, which hosts our&nbsp;site.</li>
                <li><strong>Email delivery:</strong> Resend and Google Workspace, which send and receive our&nbsp;email.</li>
                <li><strong>Scheduling:</strong> Calendly, which handles meeting&nbsp;bookings.</li>
                <li><strong>Workflow automation:</strong> Zapier, which routes form submissions to our&nbsp;team.</li>
                <li><strong>CRM and messaging:</strong> HighLevel (LeadConnector), which stores contact details and sends our calls, texts, and&nbsp;emails.</li>
                <li><strong>Advertising and measurement:</strong> Meta Platforms (Facebook and&nbsp;Instagram).</li>
              </ul>
              <p>
                <strong>How information is disclosed.</strong> Information is shared with
                these providers electronically over encrypted connections (HTTPS/TLS), either
                when you enter it directly into their tools (such as Stripe&rsquo;s payment
                form or Calendly&rsquo;s scheduler) or when our website sends it to them
                through their secure APIs. These providers are bound by their own privacy and
                security commitments and may use the information only to provide services
                to&nbsp;us.
              </p>
              <p>
                We may also disclose information if required by law, or to protect the
                rights, property, or safety of Parish Media Company, our clients,
                or&nbsp;others.
              </p>
            </>
          ),
        },
        {
          heading: "Text messages",
          body: (
            <p>
              If you give us your mobile number, we may call or text you about your
              request. No mobile information will be shared with third parties or
              affiliates for marketing or promotional purposes. Text message opt-in data
              and consent will not be shared with any third parties. Message frequency
              varies, and message and data rates may apply. Reply STOP to any text to stop
              receiving them, or HELP for&nbsp;help.
            </p>
          ),
        },
        {
          heading: "Cookies and advertising",
          body: (
            <p>
              We use the Meta Pixel and Meta&rsquo;s Conversions API to measure the results
              of our ads and show relevant ads to people who have visited our site. You can
              control cookies through your browser settings, and you can manage ad
              preferences in your Facebook or Instagram account settings. Blocking cookies
              may affect how parts of the site&nbsp;work.
            </p>
          ),
        },
        {
          heading: "How we protect your information",
          body: (
            <>
              <p>We use reasonable administrative, technical, and physical safeguards, including:</p>
              <ul>
                <li>Encrypting all traffic to and from our website with HTTPS/TLS.</li>
                <li>
                  Using Stripe, a PCI DSS Level 1 certified payment processor, so card details
                  are entered on Stripe&rsquo;s secure systems and never stored on our&nbsp;servers.
                </li>
                <li>Keeping account passwords and API keys secret and limiting access to the people who need&nbsp;it.</li>
                <li>Using reputable providers that maintain their own security&nbsp;programs.</li>
              </ul>
              <p>
                We keep personal information only as long as needed for the purposes above or
                as required by law. No method of transmission or storage is completely secure,
                so we cannot guarantee absolute&nbsp;security.
              </p>
            </>
          ),
        },
        {
          heading: "Your choices and rights",
          body: (
            <p>
              You may ask us to access, correct, or delete the personal information we hold
              about you, or to stop sending you emails. Depending on where you live, you may
              have additional rights under local law. To make a request, email us at {mail}.
            </p>
          ),
        },
        {
          heading: "Children's privacy",
          body: (
            <p>
              Our website is intended for adults. We do not knowingly collect personal
              information from children under 13. If you believe a child has given us
              information, contact us and we will delete&nbsp;it.
            </p>
          ),
        },
        {
          heading: "Changes to this policy",
          body: (
            <p>
              We may update this policy from time to time. When we do, we will change the
              &ldquo;Last updated&rdquo; date above. Continued use of the site means you
              accept the updated&nbsp;policy.
            </p>
          ),
        },
        {
          heading: "Contact us",
          body: <p>Questions about this policy? Email us at {mail}.</p>,
        },
      ]}
    />
  );
}
