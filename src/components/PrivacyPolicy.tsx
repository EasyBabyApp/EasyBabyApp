import { X } from 'lucide-react';

interface PrivacyPolicyProps {
  onClose: () => void;
}

export default function PrivacyPolicy({ onClose }: PrivacyPolicyProps) {
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-gray-900/95 backdrop-blur-xl rounded-2xl max-w-3xl w-full border border-gray-700/50 shadow-2xl my-8">
        <div className="flex items-center justify-between p-6 border-b border-gray-700/50 sticky top-0 bg-gray-900/95 backdrop-blur-xl z-10">
          <h2 className="text-2xl font-bold text-white">Privacy Policy</h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-cyan-400 transition-all duration-300 hover:scale-110 active:scale-95"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 text-gray-300">
          <p className="text-sm text-gray-400">
            <strong>Last Updated:</strong> {new Date().toLocaleDateString()}
          </p>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">1. Introduction</h3>
            <p className="leading-relaxed">
              EasyBaby ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our baby feeding tracking application.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">2. Information We Collect</h3>
            <div className="space-y-3">
              <div>
                <h4 className="font-medium text-cyan-400">2.1 Information You Provide</h4>
                <ul className="list-disc list-inside ml-4 space-y-1">
                  <li>Email address (for account creation and authentication)</li>
                  <li>Baby identifiers (optional names or labels you choose)</li>
                  <li>Feeding session data (start times, end times, notes)</li>
                  <li>User preferences (color themes, settings)</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-cyan-400">2.2 Automatically Collected Information</h4>
                <ul className="list-disc list-inside ml-4 space-y-1">
                  <li>Device information (browser type, operating system)</li>
                  <li>Usage data (anonymized login times, sync events)</li>
                  <li>Technical logs (error reports, performance metrics)</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-cyan-400">2.3 Information We DO NOT Collect</h4>
                <ul className="list-disc list-inside ml-4 space-y-1">
                  <li>Full names or personally identifiable information about your baby</li>
                  <li>Precise geolocation data</li>
                  <li>Health or medical information</li>
                  <li>Payment information (if applicable, handled by third-party processors)</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">3. How We Use Your Information</h3>
            <p className="leading-relaxed mb-2">We use your information to:</p>
            <ul className="list-disc list-inside ml-4 space-y-1">
              <li>Provide and maintain the feeding tracking service</li>
              <li>Sync your data across devices</li>
              <li>Improve and personalize your experience</li>
              <li>Communicate with you about service updates</li>
              <li>Detect and prevent security incidents</li>
              <li>Comply with legal obligations</li>
            </ul>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">4. Data Storage and Security</h3>
            <div className="space-y-2">
              <p className="leading-relaxed">
                <strong className="text-cyan-400">Encryption:</strong> All data is encrypted in transit (TLS) and at rest using industry-standard encryption protocols.
              </p>
              <p className="leading-relaxed">
                <strong className="text-cyan-400">Access Control:</strong> Strict role-based access controls ensure only you can access your data. We use Row Level Security (RLS) to enforce data isolation.
              </p>
              <p className="leading-relaxed">
                <strong className="text-cyan-400">Data Isolation:</strong> Your data is completely isolated from other users. No user can access another user's feeding records.
              </p>
            </div>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">5. Your Data Rights (GDPR Compliance)</h3>
            <p className="leading-relaxed mb-2">You have the right to:</p>
            <ul className="list-disc list-inside ml-4 space-y-1">
              <li><strong>Access:</strong> Request a copy of your personal data</li>
              <li><strong>Rectification:</strong> Correct inaccurate or incomplete data</li>
              <li><strong>Erasure:</strong> Request deletion of your data ("right to be forgotten")</li>
              <li><strong>Data Portability:</strong> Export your data in a machine-readable format (JSON/CSV)</li>
              <li><strong>Withdraw Consent:</strong> Revoke consent for data processing at any time</li>
              <li><strong>Object:</strong> Object to certain types of data processing</li>
            </ul>
            <p className="leading-relaxed mt-3">
              To exercise these rights, use the export and delete functions in the Settings menu or contact us directly.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">6. Children's Privacy (COPPA Compliance)</h3>
            <div className="space-y-3 bg-yellow-900/20 border border-yellow-500/30 rounded-lg p-4">
              <p className="leading-relaxed">
                <strong className="text-yellow-400">Important:</strong> EasyBaby is designed for use by parents and caregivers to track feeding data. The app does not knowingly collect personal information directly from children under 13.
              </p>
              <p className="leading-relaxed">
                <strong>Parental Control:</strong> Parents and guardians have full control over all data entered into the app. Baby identifiers are optional and can be generic labels.
              </p>
              <p className="leading-relaxed">
                <strong>No Child Profiles:</strong> We do not create accounts or profiles for children. All accounts are created by and belong to the parent/guardian.
              </p>
              <p className="leading-relaxed">
                <strong>Parental Rights:</strong> Parents can review, export, and delete all data at any time through the Settings menu.
              </p>
            </div>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">7. Data Sharing and Disclosure</h3>
            <div className="space-y-2">
              <p className="leading-relaxed">
                <strong className="text-cyan-400">We DO NOT sell your data.</strong> We will never sell, rent, or trade your personal information.
              </p>
              <p className="leading-relaxed">We may share data only in these limited circumstances:</p>
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li><strong>Service Providers:</strong> Third-party services that help us operate (e.g., hosting, authentication)</li>
                <li><strong>Legal Requirements:</strong> When required by law or to protect rights and safety</li>
                <li><strong>With Your Consent:</strong> When you explicitly authorize sharing</li>
              </ul>
            </div>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">8. Data Retention</h3>
            <p className="leading-relaxed">
              We retain your data for as long as your account is active. Upon account deletion, all personal data is permanently removed within 30 days. Audit logs are retained for 90 days for security purposes and contain no sensitive feeding data.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">9. International Data Transfers</h3>
            <p className="leading-relaxed">
              Your data may be processed in countries outside your residence. We ensure appropriate safeguards are in place for international transfers, including standard contractual clauses and compliance with applicable data protection laws.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">10. Cookies and Tracking</h3>
            <p className="leading-relaxed">
              We use essential cookies for authentication and functionality only. We do not use tracking cookies, advertising cookies, or third-party analytics that identify individual users.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">11. Changes to This Policy</h3>
            <p className="leading-relaxed">
              We may update this Privacy Policy from time to time. We will notify you of material changes by email or through the app. Continued use after changes constitutes acceptance.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">12. Contact Us</h3>
            <p className="leading-relaxed">
              For privacy-related questions, to exercise your rights, or to report concerns:
            </p>
            <div className="bg-gray-800/50 rounded-lg p-4 mt-2">
              <p className="text-cyan-400">Email: privacy@easybaby.app</p>
              <p className="text-gray-400 text-sm mt-2">We will respond to all requests within 30 days.</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
