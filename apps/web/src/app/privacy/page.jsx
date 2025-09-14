"use client";

import { useState } from "react";

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-gradient-to-br from-purple-400 via-purple-500 to-purple-600 min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center text-white hover:text-purple-200 mb-4"
          >
            <svg
              className="w-5 h-5 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back
          </button>
          <h1 className="text-3xl font-bold text-white">Privacy Policy</h1>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="text-center mb-8">
            <img
              src="https://ucarecdn.com/842a36e7-642c-47af-ba4b-2f38e0d87c72/-/format/auto/"
              alt="Star Chart Rewards Logo"
              className="max-w-xs mx-auto mb-4"
            />
            <h2 className="text-2xl font-bold text-purple-700 mb-2">
              Star Chart Rewards Privacy Policy
            </h2>
            <p className="text-sm text-gray-600">
              Last Updated: August 06, 2025
            </p>
          </div>

          {/* Introduction */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-purple-700 mb-3">
              Introduction
            </h3>
            <p className="text-gray-700 leading-relaxed">
              Welcome to the Star Jar Rewards app, developed by xAI. This
              Privacy Policy outlines how we collect, use, disclose, and protect
              your personal information in compliance with the UK General Data
              Protection Regulation (UK GDPR), the Data Protection Act 2018, and
              U.S. federal and state privacy laws, including the Federal Trade
              Commission (FTC) Act and applicable state regulations.
            </p>
          </div>

          {/* Information We Collect */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-purple-700 mb-3">
              1. Information We Collect
            </h3>
            <p className="text-gray-700 mb-3">
              We collect data to provide and improve our services, including:
            </p>
            <ul className="text-gray-700 space-y-2 ml-4">
              <li>
                • Personal Information: Username, email address, and password
                when you sign up or log in.
              </li>
              <li>
                • Child Data: Names and optional images of children added by
                users, stored locally or synced via user account.
              </li>
              <li>
                • Usage Data: Interaction data (e.g., tasks, rewards, points)
                collected to facilitate app functionality.
              </li>
              <li>
                • Subscription Status: Whether a user has opted for a
                subscription, affecting prize draw entries. No financial
                information is collected unless integrated via a third-party
                payment processor for subscriptions.
              </li>
            </ul>
          </div>

          {/* How We Use Your Information */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-purple-700 mb-3">
              2. How We Use Your Information
            </h3>
            <p className="text-gray-700 mb-3">
              We utilize your data for the following purposes:
            </p>
            <ul className="text-gray-700 space-y-2 ml-4">
              <li>
                • Providing app services, including task and reward tracking.
              </li>
              <li>
                • Personalizing user experience based on child data and
                progress.
              </li>
              <li>• Administering the free prize draw (see Section 5).</li>
              <li>• Improving app features and ensuring security.</li>
              <li>
                • Communicating with users about updates or prize draw results
                (with consent).
              </li>
            </ul>
          </div>

          {/* Legal Basis */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-purple-700 mb-3">
              3. Legal Basis for Processing (UK) / Consumer Rights (US)
            </h3>
            <p className="text-gray-700 mb-3">
              UK: Processing is based on consent (for sign-up and prize draw
              entry), legitimate interests (app functionality), and contract
              performance (subscription services).
            </p>
            <p className="text-gray-700">
              US: We comply with the FTC Act to prevent unfair or deceptive
              practices and respect state privacy laws. Users have rights to
              access, correct, or delete their data, and to opt-out of
              non-essential data use, by contacting us at
              help@starjarrewards.com. Users can request data access,
              correction, or deletion by contacting us at the same email.
            </p>
          </div>

          {/* Data Sharing and Security */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-purple-700 mb-3">
              4. Data Sharing and Security
            </h3>
            <p className="text-gray-700 mb-3">
              We do not share personal data with third parties except:
            </p>
            <ul className="text-gray-700 space-y-2 ml-4 mb-3">
              <li>
                • Service providers (e.g., cloud storage) under confidentiality
                agreements.
              </li>
              <li>
                • Legal requirements or to protect rights (e.g., fraud
                prevention).
              </li>
            </ul>
            <p className="text-gray-700">
              Data is stored securely with encryption, though no system is
              entirely immune to breaches. Notify us at help@starjarrewards.com
              of any concerns.
            </p>
          </div>

          {/* Free Prize Draw */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-purple-700 mb-3">
              5. Free Prize Draw
            </h3>
            <p className="text-gray-700 mb-3">
              We incorporate a free prize draw to enhance user engagement,
              governed by the following:
            </p>
            <ul className="text-gray-700 space-y-2 ml-4">
              <li>
                • Free Entry: The prize draw is free to enter for all users. No
                purchase or payment is required to participate, complying with
                UK Gambling Act 2005 and U.S. federal and state gambling laws
                (e.g., no consideration involved).
              </li>
              <li>
                • Eligibility: Entry is granted if at least one child per user
                account completes one reward per month. Subscribed users receive
                an additional 4 entries (total 5), but subscription is optional
                and not a condition of entry.
              </li>
              <li>
                • Draw Process: A random selection occurs monthly based on
                eligible entries. Winners are notified via app alert and must
                email their registered email address to
                privacy@starjarrewards.com to claim the prize.
              </li>
              <li>
                • Publicity: Winners' usernames may be posted on social media
                (e.g., X) for promotional purposes, with consent implied by
                participation unless opted out.
              </li>
              <li>
                • Data Use: Email addresses are used solely for prize
                notification and claim verification, deleted after 30 days if
                unclaimed. This ensures compliance as a free promotional
                activity, not gambling.
              </li>
            </ul>
          </div>

          {/* International Data Transfers */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-purple-700 mb-3">
              6. International Data Transfers
            </h3>
            <p className="text-gray-700">
              Data may be transferred between the UK and US for app operation.
              Safeguards include standard contractual clauses and adherence to
              UK GDPR and U.S. privacy requirements.
            </p>
          </div>

          {/* Your Rights and Choices */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-purple-700 mb-3">
              7. Your Rights and Choices
            </h3>
            <p className="text-gray-700 mb-3">
              UK: Right to withdraw consent, access, rectify, erase, restrict,
              or object to processing.
            </p>
            <p className="text-gray-700">
              US: Right to access, correct, or delete personal data, and to
              opt-out of non-essential data use, under state laws and FTC
              guidelines. Contact us at privacy@starjarrewards.com to exercise
              rights.
            </p>
          </div>

          {/* Retention and Deletion */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-purple-700 mb-3">
              8. Retention and Deletion
            </h3>
            <p className="text-gray-700">
              We retain data while an account is active or for 12 months
              post-deletion request, then securely erased.
            </p>
          </div>

          {/* Changes to This Policy */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-purple-700 mb-3">
              9. Changes to This Policy
            </h3>
            <p className="text-gray-700">
              We update this policy with notice via app or email. Continued use
              constitutes acceptance.
            </p>
          </div>

          {/* Contact Us */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-purple-700 mb-3">
              10. Contact Us
            </h3>
            <p className="text-gray-700">
              For queries, email help@starjarrewards.com
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
