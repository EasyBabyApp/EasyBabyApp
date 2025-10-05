import { X } from 'lucide-react';

interface TermsOfServiceProps {
  onClose: () => void;
}

export default function TermsOfService({ onClose }: TermsOfServiceProps) {
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-gray-900/95 backdrop-blur-xl rounded-2xl max-w-3xl w-full border border-gray-700/50 shadow-2xl my-8">
        <div className="flex items-center justify-between p-6 border-b border-gray-700/50 sticky top-0 bg-gray-900/95 backdrop-blur-xl z-10">
          <h2 className="text-2xl font-bold text-white">Terms of Service</h2>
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
            <h3 className="text-xl font-semibold text-white mb-3">1. Acceptance of Terms</h3>
            <p className="leading-relaxed">
              By accessing or using EasyBaby ("Service"), you agree to be bound by these Terms of Service ("Terms"). If you do not agree to these Terms, do not use the Service.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">2. Description of Service</h3>
            <p className="leading-relaxed">
              EasyBaby is a baby feeding tracking application that allows parents and caregivers to log, track, and analyze feeding sessions. The Service includes data synchronization, export capabilities, and privacy features.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">3. User Eligibility</h3>
            <div className="space-y-2">
              <p className="leading-relaxed">
                You must be at least 18 years old to create an account and use this Service.
              </p>
              <p className="leading-relaxed">
                This Service is intended for use by parents, guardians, and caregivers only. It is not directed at children under 13, and we do not knowingly collect information from children.
              </p>
            </div>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">4. Account Registration</h3>
            <div className="space-y-2">
              <p className="leading-relaxed">You agree to:</p>
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li>Provide accurate and complete registration information</li>
                <li>Maintain the security of your account credentials</li>
                <li>Notify us immediately of any unauthorized access</li>
                <li>Accept responsibility for all activities under your account</li>
              </ul>
            </div>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">5. Acceptable Use</h3>
            <div className="space-y-3">
              <p className="leading-relaxed">You agree NOT to:</p>
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li>Use the Service for any illegal purpose</li>
                <li>Attempt to gain unauthorized access to the Service or other accounts</li>
                <li>Interfere with or disrupt the Service or servers</li>
                <li>Upload malicious code, viruses, or harmful content</li>
                <li>Scrape, crawl, or harvest data from the Service</li>
                <li>Impersonate others or provide false information</li>
                <li>Reverse engineer or attempt to extract source code</li>
              </ul>
            </div>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">6. User Content and Data</h3>
            <div className="space-y-2">
              <p className="leading-relaxed">
                <strong className="text-cyan-400">Your Ownership:</strong> You retain all rights to the data you enter into the Service. We do not claim ownership of your feeding logs or baby information.
              </p>
              <p className="leading-relaxed">
                <strong className="text-cyan-400">Our License:</strong> By using the Service, you grant us a limited license to store, process, and display your data solely for the purpose of providing the Service to you.
              </p>
              <p className="leading-relaxed">
                <strong className="text-cyan-400">Your Responsibility:</strong> You are responsible for the accuracy and appropriateness of data you enter. Do not enter sensitive medical information.
              </p>
            </div>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">7. Service Availability</h3>
            <p className="leading-relaxed">
              We strive to provide reliable service but do not guarantee uninterrupted access. The Service may be unavailable due to maintenance, updates, or circumstances beyond our control. We are not liable for any loss resulting from service interruptions.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">8. Medical Disclaimer</h3>
            <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4 space-y-2">
              <p className="leading-relaxed text-red-400">
                <strong>IMPORTANT:</strong> EasyBaby is a tracking tool only and does not provide medical advice.
              </p>
              <ul className="list-disc list-inside ml-4 space-y-1">
                <li>Always consult qualified healthcare professionals for medical advice</li>
                <li>Do not use this app to diagnose or treat any medical condition</li>
                <li>In case of emergency, contact emergency services immediately</li>
                <li>We are not responsible for decisions made based on app data</li>
              </ul>
            </div>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">9. Data Backup and Loss</h3>
            <p className="leading-relaxed">
              While we implement robust backup systems, you are responsible for maintaining your own backups. Use the export feature regularly. We are not liable for data loss due to technical failures, user error, or other circumstances.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">10. Limitation of Liability</h3>
            <p className="leading-relaxed">
              TO THE MAXIMUM EXTENT PERMITTED BY LAW, EASYBABY AND ITS OPERATORS SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR ANY LOSS OF PROFITS OR REVENUES, WHETHER INCURRED DIRECTLY OR INDIRECTLY, OR ANY LOSS OF DATA, USE, GOODWILL, OR OTHER INTANGIBLE LOSSES.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">11. Indemnification</h3>
            <p className="leading-relaxed">
              You agree to indemnify and hold harmless EasyBaby from any claims, damages, losses, liabilities, and expenses arising from your use of the Service or violation of these Terms.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">12. Termination</h3>
            <div className="space-y-2">
              <p className="leading-relaxed">
                <strong>By You:</strong> You may terminate your account at any time through the Settings menu by deleting all data and discontinuing use.
              </p>
              <p className="leading-relaxed">
                <strong>By Us:</strong> We may suspend or terminate your account for violations of these Terms, illegal activity, or abuse of the Service.
              </p>
              <p className="leading-relaxed">
                Upon termination, your right to use the Service ceases immediately. Data deletion follows our Privacy Policy retention schedule.
              </p>
            </div>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">13. Modifications to Service and Terms</h3>
            <p className="leading-relaxed">
              We reserve the right to modify or discontinue the Service, or update these Terms, at any time. We will provide notice of material changes. Continued use after changes constitutes acceptance of the new Terms.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">14. Intellectual Property</h3>
            <p className="leading-relaxed">
              The Service, including all software, design, text, graphics, and other content, is owned by EasyBaby and protected by copyright, trademark, and other intellectual property laws. You may not copy, modify, or distribute any part of the Service without permission.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">15. Governing Law and Disputes</h3>
            <p className="leading-relaxed">
              These Terms are governed by applicable laws. Any disputes shall be resolved through binding arbitration or in courts of competent jurisdiction. You waive any right to participate in class actions.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">16. Severability</h3>
            <p className="leading-relaxed">
              If any provision of these Terms is found to be unenforceable, the remaining provisions will continue in full force and effect.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">17. Entire Agreement</h3>
            <p className="leading-relaxed">
              These Terms, together with our Privacy Policy, constitute the entire agreement between you and EasyBaby regarding the Service.
            </p>
          </section>

          <section>
            <h3 className="text-xl font-semibold text-white mb-3">18. Contact Information</h3>
            <p className="leading-relaxed">
              For questions about these Terms:
            </p>
            <div className="bg-gray-800/50 rounded-lg p-4 mt-2">
              <p className="text-cyan-400">Email: legal@easybaby.app</p>
              <p className="text-gray-400 text-sm mt-2">We will respond to all inquiries within 5 business days.</p>
            </div>
          </section>

          <div className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 rounded-lg p-4 mt-6">
            <p className="text-sm text-gray-300">
              By using EasyBaby, you acknowledge that you have read, understood, and agree to be bound by these Terms of Service and our Privacy Policy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
