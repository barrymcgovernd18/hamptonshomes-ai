// One shared set of Terms of Use and Privacy Policy text for the iPhone app, the web app and hamptonscoastal.com.
// The app screens (app/terms.tsx, app/privacy.tsx) and the website pages render from this file. Keep the copies in sync:
// the website keeps a byte-identical copy at src/lib/legal-content.ts. This is plain business text, not legal advice, and
// it should get a one-time review by a New York attorney.

export interface LegalSection {
  title: string;
  /** Paragraphs, shown in order */
  paras?: string[];
  /** Bullet list shown after the paragraphs */
  bullets?: string[];
  /** A closing paragraph shown after the bullets */
  after?: string;
}

export interface LegalDoc {
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}

export const LEGAL_UPDATED = 'December 19, 2026';
export const LEGAL_EMAIL = 'info@hamptonscoastal.com';
// SINGLE EDIT POINT: the legal operator name used throughout the Terms and the Privacy Policy.
// To be confirmed with the owner (which LLC owns Hamptons Coastal). Change it here, then copy this file to the website.
export const LEGAL_ENTITY = 'Hamptons Coastal LLC';

export const TERMS: LegalDoc = {
  title: 'Terms of Use',
  updated: LEGAL_UPDATED,
  intro:
    `These Terms of Use apply to the Hamptons Coastal iPhone app, the Hamptons Coastal web app and hamptonscoastal.com (together, the "Services"), which are run by ${LEGAL_ENTITY} ("Hamptons Coastal," "we," "us"). By using the Services you agree to these Terms and to our Privacy Policy. If you do not agree, please do not use the Services. Please read section 16: it has a binding arbitration clause and a class action waiver.`,
  sections: [
    {
      title: '1. What Hamptons Coastal is',
      paras: [
        'Hamptons Coastal LLC operates a luxury real estate editorial, market intelligence, parcel data, and property discovery platform. The Services cover The Hamptons and premier luxury markets across the United States, including markets in New York, Florida, Colorado, Massachusetts, Connecticut, California and Wyoming, with additional markets added over time. They offer news and market reporting, including the daily Morning Brief, listings shown with credit to the listing brokerage, recorded sales, parcel and property records, alerts, saved homes, and AI Comps, our estimate tool.',
        'The Services are free to use. If we ever charge for a feature, we will show the price before you pay and update these Terms.',
      ],
    },
    {
      title: '2. Brokerage services, licensed entities and advice',
      paras: [
        'Real estate brokerage services, MLS and IDX listing feeds, and licensed broker-to-broker referrals are offered only through duly licensed real estate brokerage entities and managing brokers, in the states where they are licensed and authorized. Hamptons Coastal LLC does not negotiate or take part in any transaction on behalf of a buyer, seller, landlord or tenant. Any agent or brokerage you are introduced to acts independently under its own license and is responsible for its own services.',
        'Everything in the Services is for general information. It is not legal, tax, financial, investment, appraisal or real estate advice. Talk to a licensed professional before you make a decision about a property.',
      ],
    },
    {
      title: '3. AI Comps and property estimates',
      paras: [
        'AI Comps, parcel intelligence and the other values shown in the Services, including Land value, As it stands and Built new where they are shown, are informational automated estimates. They are based on public county property and deed records and comparable single-family sales across the markets we cover, together with the assumptions we describe on screen. AI Comps is in beta and will change over time.',
        'An estimate is not a formal appraisal, a Comparative Market Analysis (CMA), or legal, financial or tax advice. It is not prepared by a licensed or certified appraiser and does not follow the Uniform Standards of Professional Appraisal Practice. It is not a broker price opinion, an offer, or a statement of the price a property will bring or rent for.',
        'An estimate does not know the condition, finishes, layout, renovations, defects, title matters, easements, zoning approvals, flood or environmental status, or the terms of a particular sale. It can be wrong, incomplete or out of date. A range is a guide, not a promise that a sale will land inside it.',
      ],
      bullets: [
        'Do not use an estimate for a loan, mortgage, refinance, insurance, tax appeal, estate, legal, court or any other formal purpose.',
        'Do not rely on an estimate to buy, price, list, offer on, finance or insure a property, or to decide on putting it on the market. If you do, you do so at your own risk.',
        'For a value you can rely on, hire a licensed appraiser, or ask a licensed real estate broker for a price opinion.',
      ],
      after:
        'We make no promise that any estimate, listing, record or other data is accurate, complete or current, and we are not responsible for decisions made using it.',
    },
    {
      title: '4. Listings, records and credits',
      paras: [
        'Listing data displayed on the platform may come from licensed MLS or IDX feeds, participating brokerages, or verified public records, and is provided for informational purposes, subject to verification and to prior sale or withdrawal. Listings are credited to the listing brokerage where a credit applies. Parcel, ownership, assessment and sales information comes from public records. Photos and articles carry credit to their source where one applies. This information can change or be wrong. Please confirm anything that matters with the listing brokerage or the public record.',
        'Hamptons Coastal supports fair housing. All listings are subject to the Federal Fair Housing Act and equivalent state and local fair housing laws.',
      ],
    },
    {
      title: '5. Accounts',
      paras: [
        'You can browse the Services without an account. A free account uses your email and a 6 digit code, or Sign in with Apple. Give us accurate information, keep your sign-in secure, and tell us if you think someone else has used it. You are responsible for activity on your account.',
        'You can delete your account at any time in the app under More, Delete account.',
      ],
    },
    {
      title: '6. Agent accounts and shared pages',
      paras: [
        'Agent login is for licensed real estate agents. When you sign up you give your name, brokerage, work email and a verification code, and you confirm that you hold a valid license and are allowed to share listings under your brokerage. We may review, pause or end an agent account at any time.',
        'When you share a listing, cart or page from the app, the page can show your name, brokerage, photo and contact details as the presenting agent. You are responsible for what you share and for following the license, advertising, fair housing and privacy laws that apply to you. Hamptons Coastal is not a party to your dealings with a client.',
      ],
    },
    {
      title: '7. Requests and inquiries',
      paras: [
        'Inquiries about a listing. If you want to ask about a listing, use the Contact button on that listing. It shows the listing agent\'s phone number and email, and you contact the agent yourself by calling, texting or emailing. Your message goes straight to the agent. We do not receive it and we do not pass it on. We do record that the Contact button was used, as described in our Privacy Policy. If we do not have a confirmed phone number or email for the listing agent, the listing shows no Contact button. If you open a listing from a link that an agent shared with you, the Contact button goes to the agent who shared it.',
        'AI Comps and parcel pages. If the address you look up in AI Comps, or the parcel you open, is a home that is currently listed on Hamptons Coastal, we do not show a valuation or lead form. Instead, a View active listing button takes you to that listing\'s page, where the Contact button reaches the listing agent directly. Any other home is treated as not listed on Hamptons Coastal, and the section below applies.',
        'Concierge introductions and referrals. When you voluntarily request a private introduction to a local luxury real estate agent, ask for a private valuation of a home that is not listed on Hamptons Coastal, or send us a general inquiry, your request comes to Hamptons Coastal, and we may connect you with a vetted, licensed local agent or brokerage in the relevant market. The form asks for your consent with a checkbox. If you give consent, we share your request, including your name, contact details, property address and message, only with the vetted local agent or brokerage needed to fulfill your request, and they may contact you by email, phone or text. Where permitted by applicable law, a licensed brokerage affiliate may receive a standard broker-to-broker referral fee from the receiving brokerage upon a completed transaction, at no extra cost to you. We do not promise a reply. Any relationship you form with that agent or brokerage is between you and them.',
        'Withdrawing consent. You can withdraw your consent, or ask us to stop sharing your requests, at any time by emailing info@hamptonscoastal.com. An agent or brokerage that already received your request handles it under its own privacy policy.',
      ],
    },
    {
      title: '8. Email, alerts and notifications',
      paras: [
        'Street alerts, the Daily Brief, the Morning Brief and other email subscriptions, market updates and push notifications are optional. You can unsubscribe from any email with the link in it, and you can turn off push in your phone settings or in the app.',
      ],
    },
    {
      title: '9. Using the Services',
      paras: ['You agree not to:'],
      bullets: [
        'use the Services for anything unlawful, or to harass, mislead or harm others',
        'scrape, copy, harvest or resell data from the Services, or build a competing database from it, without our written permission',
        'try to break, probe or bypass the Services, or put a heavy load on them',
        'use the Services to contact people for marketing in a way the law does not allow',
        'pretend to be another person, or claim a license or brokerage you do not have',
      ],
    },
    {
      title: '10. Our content and your feedback',
      paras: [
        `The Services, including our text, estimates, design, software and data compilations, belong to ${LEGAL_ENTITY} or its licensors and are protected by law. Third-party content belongs to its owners. You may use the Services for your own personal, non-commercial use. We do not give you any other right.`,
        'If you send us feedback, such as a note on an estimate, you allow us to use it to run and improve the Services without payment or credit to you.',
      ],
    },
    {
      title: '11. Disclaimer',
      paras: [
        'The Services are provided "as is" and "as available." To the fullest extent the law allows, we disclaim all warranties, express or implied, including warranties of accuracy, merchantability, fitness for a particular purpose and non-infringement. We do not promise that the Services will be uninterrupted, secure or error free.',
      ],
    },
    {
      title: '12. Limit of liability',
      paras: [
        `To the fullest extent the law allows, ${LEGAL_ENTITY}, its owners, officers, employees and licensors will not be liable for any indirect, incidental, special, consequential, exemplary or punitive damages, or for lost profits, lost savings, lost opportunity or loss of data, arising from or related to the Services, including any estimate, listing, record or decision made using them.`,
        'Our total liability for any claim related to the Services will not be more than one hundred US dollars ($100). Some places do not allow these limits, so they may not apply to you in full.',
      ],
    },
    {
      title: '13. Your responsibility',
      paras: [
        `You agree to defend and hold harmless ${LEGAL_ENTITY} and its owners, officers and employees from claims, losses and costs that come from your misuse of the Services, your content, or your breach of these Terms.`,
      ],
    },
    {
      title: '14. Ending use',
      paras: [
        'You can stop using the Services at any time. We may suspend or end access if you break these Terms or if we need to protect the Services or other people. Sections that by their nature should continue, including 3, 10 to 13, 15 to 17 and 19, continue after that.',
      ],
    },
    {
      title: '15. Governing law',
      paras: [
        'These Terms, and any dispute about them or the Services, are governed by the laws of the State of New York and by the Federal Arbitration Act, without regard to conflict of law rules. For any claim that is not sent to arbitration under section 16, you agree to the exclusive jurisdiction of the state and federal courts located in New York, and you waive any objection to that venue.',
      ],
    },
    {
      title: '16. Arbitration, class action waiver and jury waiver',
      paras: [
        'Please read this section carefully. It affects your legal rights.',
        `You and ${LEGAL_ENTITY} agree to resolve any dispute, claim or controversy that arises out of or relates to these Terms or the Services (a "Dispute") by final and binding individual arbitration, and not in court, except as set out below. This includes claims about estimates, listings, accounts, privacy and these Terms, and it includes the question of whether a Dispute can be arbitrated.`,
        'The arbitration will be run by the American Arbitration Association (AAA) under its Consumer Arbitration Rules in effect when the claim is filed. You can find the rules and how to file at adr.org. The seat of the arbitration is Suffolk County, New York. Hearings, if there are any, may be held by phone or video, or in Suffolk County. The arbitrator will apply New York law and the Federal Arbitration Act, and may award the same individual relief a court could. Any court with jurisdiction may enter judgment on the award. AAA fees are paid as its Consumer Arbitration Rules and fee schedule require.',
        `Class action waiver. To the fullest extent the law allows, you and ${LEGAL_ENTITY} may bring Disputes only in an individual capacity, and not as a plaintiff or class member in any class, collective, consolidated or representative action. The arbitrator may not combine more than one person\'s claims and may not preside over any class or representative proceeding. If this waiver is found to be unenforceable for a particular claim, that claim (and only that claim) will be heard in court, and the rest of this section still applies.`,
        `Jury trial waiver. If a Dispute ends up in court for any reason, you and ${LEGAL_ENTITY} each waive the right to a trial by jury, to the fullest extent the law allows.`,
        'Exceptions. Either of us may bring an individual claim in small claims court if it qualifies. Either of us may go to court to stop the misuse or infringement of intellectual property, or the misuse of the Services.',
        `30-day opt-out. You can opt out of arbitration. To do so, email ${LEGAL_EMAIL} within 30 days after you first accept these Terms. Use the subject line "Arbitration opt-out," and include your name and the email address or device you use with the Services. If you opt out, the rest of these Terms still apply, and Disputes will go to the courts described in section 15.`,
      ],
    },
    {
      title: '17. Time limit for claims',
      paras: [
        'To the fullest extent the law allows, any Dispute must be started within one year after the claim arose. A claim that is not started within one year is permanently barred.',
      ],
    },
    {
      title: '18. Apple',
      paras: [
        `If you use the iPhone app, Apple\'s standard Licensed Application End User License Agreement also applies. Apple is not responsible for the app or for any claim about it. These Terms are between you and ${LEGAL_ENTITY}, not Apple.`,
      ],
    },
    {
      title: '19. General terms',
      paras: [
        `These Terms and the Privacy Policy are the entire agreement between you and ${LEGAL_ENTITY} about the Services and replace any earlier understanding. If a part of these Terms cannot be enforced, that part will be limited to the least extent needed, and the rest stays in effect. If we do not enforce a part of these Terms, that is not a waiver of it, and a waiver is only valid if we give it in writing. You may not assign or transfer these Terms or your account to anyone else without our written consent, and an attempt to do so is void. We may assign these Terms, in whole or in part, including to a company that buys or takes over the Services.`,
      ],
    },
    {
      title: '20. Changes',
      paras: [
        'We may update these Terms. When we do, we will change the date at the top. If you keep using the Services after an update, you accept the new Terms.',
      ],
    },
    {
      title: '21. Contact',
      paras: [`Questions about these Terms: ${LEGAL_EMAIL}`],
    },
  ],
};

export const PRIVACY: LegalDoc = {
  title: 'Privacy Policy',
  updated: LEGAL_UPDATED,
  intro:
    `This Privacy Policy explains what ${LEGAL_ENTITY} ("Hamptons Coastal," "we," "us") collects when you use the Hamptons Coastal iPhone app, the web app and hamptonscoastal.com, how we use it, and the choices you have. The Services cover The Hamptons and other luxury markets across the United States.`,
  sections: [
    {
      title: '1. What we collect from you',
      bullets: [
        'Account: your email address, or the details you share through Sign in with Apple (a private relay address is fine). If you opt in to market updates, we record that choice.',
        'Requests and forms: your name, email or phone, property address and message when you ask for a private introduction to a local luxury real estate agent, request a valuation, or send a general inquiry, and whether you gave consent for us to share it with a vetted local agent or brokerage. Also your email address when you sign up for a street alert, the Daily Brief, the Morning Brief or another email subscription.',
        'Contacting a listing agent: when you use a Contact button to call, text or email a listing agent, you contact the agent yourself from your own phone or email, and we do not receive your message. We do record that the Contact button was used, which listing it was for, and which agent or brokerage it went to. This record does not include your name, phone number or email.',
        'Agent accounts: your name, brokerage, work email, phone (optional) and a headshot (optional), plus the 6 digit code you use to verify.',
        'Your preferences: the market or markets you choose to view, the properties and items you save, and your notification settings. These are kept on your device or with your account so the Services show what you picked.',
        'Estimate feedback: the choice you make on "Seem off?", any value or note you add, and a name or contact if you give one, stored with the estimate you saw.',
        'Support: anything you send us by email.',
      ],
    },
    {
      title: '2. What we collect automatically',
      bullets: [
        'Use of the app: screens viewed and features used, tied to a random identifier made on your device. It does not contain your name or email. We do not use your advertising identifier and we do not track you across other companies\' apps or sites.',
        'Diagnostics: crash and error reports with your device model, operating system, and app version.',
        'Push notifications: if you turn them on, your device\'s push token, so we can send the alerts you chose.',
        'Technical data: your IP address and request details, which our hosting and database providers process to deliver the Services and keep them secure.',
      ],
      after:
        'We do not collect your precise location. If you tap the locate button on the Parcels map, your phone uses your location on the device to center the map, and we do not receive it. The camera and photo library are used only if you add an agent headshot.',
    },
    {
      title: '3. Where else information comes from',
      paras: [
        'Property and market data come from public records, such as county assessment, property and recorded deed and sale records in the markets we cover, from licensed MLS or IDX feeds, and from listing brokerages. These records can include the names of owners of record. We show them as the source presents them.',
      ],
    },
    {
      title: '4. How we use information',
      bullets: [
        'to run the Services, show you the markets, listings, records and estimates you choose, and keep your account, saved properties and preferences',
        'to respond to concierge introduction requests, valuation requests and general inquiries, and, with your consent, to share them only with the vetted local agent or brokerage needed to fulfill your request',
        'to understand how listings are used, including when a Contact button is used to reach a listing agent',
        'to send the alerts, emails and notifications you ask for, and service messages',
        'to measure and understand how the Services are used through analytics, fix problems, and improve estimates and features',
        'to keep the Services secure, prevent misuse, and meet legal duties',
      ],
    },
    {
      title: '5. Who we share it with',
      paras: ['We share personal information only as needed:'],
      bullets: [
        'Agents and brokerages: inquiries about a listing go directly from you to the listing agent, or to the agent who shared the page with you, when you call, text or email them from the Contact button. We do not receive those messages. The same applies to the Contact button on AI Comps and parcel pages for a home that is currently listed on Hamptons Coastal. Concierge introduction requests, valuation requests for homes that are not listed on Hamptons Coastal, and general inquiries come to us. If you consent by checking the box on the form, we share your request, including your name, contact details, property address and message, only with the vetted local agent or brokerage needed to fulfill your request, and they may contact you by email, phone or text. Where permitted by applicable law, a licensed brokerage affiliate may receive a standard broker-to-broker referral fee from the receiving brokerage upon a completed transaction, at no extra cost to you. When an agent shares a page, the recipient sees the agent\'s name, brokerage, photo and contact details.',
        'Service providers who work for us: Supabase (database, sign-in and storage), Resend (email delivery), Vercel (website hosting), Apple (Sign in with Apple, push notifications, App Store), RevenueCat (app purchase infrastructure; it receives an anonymous app identifier), ElevenLabs (read-aloud; see below), and AI service providers that help us prepare content such as articles and Morning Brief stories. They may use the information only to provide their service to us.',
        'Legal and safety: when the law requires it, to protect rights and safety, or in a sale or merger of the business.',
      ],
      after:
        'Read-aloud: if you tap Listen on an article and agree, the article text, which has no personal information, is sent to ElevenLabs to produce audio. We do not share personal information for cross-context behavioral advertising.',
    },
    {
      title: '6. How long we keep it',
      paras: [
        'We keep information as long as your account is active or as needed for the purposes above, and then delete or anonymize it unless the law requires us to keep it. Requests you send to an agent may also be kept by that agent under their own policies.',
      ],
    },
    {
      title: '7. Your choices',
      bullets: [
        'Delete your account in the app: More, Delete account. This removes your account, sign-in sessions, agent profile, street alerts and notification link. Requests you sent stay in our records without a link to your account.',
        'Unsubscribe from any email, including the Morning Brief and other email subscriptions, with the link in it, or turn off a street alert in the app.',
        'Turn off push notifications in your phone settings or in the app.',
        'Ask us to access, correct or delete your information by emailing ' + LEGAL_EMAIL + '. We will answer within 45 days.',
        'Withdraw your consent to sharing, or ask us to stop sharing your requests with local agents or brokerages, by emailing info@hamptonscoastal.com. An agent or brokerage that already received your request handles it under its own privacy policy.',
      ],
    },
    {
      title: '8. California residents (CCPA)',
      paras: [
        'If you live in California you have the right to know what personal information we collect, use and disclose, to ask us to delete or correct it, and not to be treated worse for using these rights. In the last 12 months we collected the categories listed in sections 1 and 2 (identifiers, contact details, internet or app activity, and content you submitted) for the purposes in section 4, and disclosed them to the recipients in section 5. We do not share personal information for cross-context behavioral advertising. To use your rights, email ' + LEGAL_EMAIL + ', or have an authorized agent do so for you. We may ask you to confirm it is you.',
      ],
    },
    {
      title: '9. New York and other US states',
      paras: [
        'We use reasonable administrative, technical and physical safeguards to protect personal information, in line with the New York SHIELD Act, and we will notify you and the authorities of a breach as the law requires.',
        'Residents of other states with comprehensive privacy laws, including Colorado, Connecticut and Florida, and any other state that gives its residents privacy rights, may have rights to access, correct or delete their personal information, to obtain a copy of it, to opt out of certain processing, and to appeal a decision we make about a request. Depending on your state, these rights can come from laws such as the Colorado Privacy Act, the Connecticut Data Privacy Act and the Florida Digital Bill of Rights. We do not sell personal information, and we do not share it for cross-context behavioral or targeted advertising.',
        'To use any of these rights, email ' + LEGAL_EMAIL + ', or have an authorized agent do so for you. We may ask you to confirm it is you, and we will answer within the time the law that applies to you requires. If we decline a request, you may appeal by replying to our decision.',
      ],
    },
    {
      title: '10. Security',
      paras: [
        'We protect information with access controls and encryption in transit. No system is perfectly secure, so we cannot promise absolute security.',
      ],
    },
    {
      title: '11. Children',
      paras: [
        'The Services are not for anyone under 18. We do not knowingly collect information from children. If you think a child has given us information, email us and we will delete it.',
      ],
    },
    {
      title: '12. Where we operate',
      paras: ['The Services are run from the United States, and your information is processed and stored in the United States.'],
    },
    {
      title: '13. Changes',
      paras: [
        'We may update this policy. When we do, we will change the date at the top, and for a material change we will also tell you in the app or by email.',
      ],
    },
    {
      title: '14. Contact',
      paras: [`${LEGAL_ENTITY}, ${LEGAL_EMAIL}`],
    },
  ],
};
