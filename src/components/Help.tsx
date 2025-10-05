import { useState } from 'react';
import { X, ChevronDown, ChevronUp, HelpCircle, Mail } from 'lucide-react';

interface HelpProps {
  onClose: () => void;
}

interface FAQItem {
  question: string;
  answer: string;
}

const faqs: FAQItem[] = [
  {
    question: 'How do I start tracking a feeding session?',
    answer: 'Select your baby from the main screen, then tap the "Start Feed" button. The timer will begin automatically. When finished, tap "End Feed" to record the session.',
  },
  {
    question: 'Can I add notes to feeding sessions?',
    answer: 'Yes! While a feed is in progress or after it ends, you can add notes in the text field. Notes can include details like side fed, amount, or any observations.',
  },
  {
    question: 'How do I track multiple babies?',
    answer: 'Tap "Add Baby" on the main screen to create profiles for additional babies. Each baby\'s feeding data is tracked separately with color-coded entries.',
  },
  {
    question: 'Is my data private and secure?',
    answer: 'Absolutely! All your data is encrypted in transit and at rest. We use Row Level Security to ensure only you can access your data. We never see your feeding records.',
  },
  {
    question: 'Can I share access with my partner?',
    answer: 'Yes! Premium users can share access with partners or caregivers. This allows multiple people to track feedings for the same baby in real-time.',
  },
  {
    question: 'How do I export my data?',
    answer: 'Go to Settings and choose "Export Data". You can export as JSON (full data) or CSV (spreadsheet format). Premium users can also generate PDF reports.',
  },
  {
    question: 'What happens if I lose internet connection?',
    answer: 'EasyBaby works offline! All changes are saved locally and automatically synced when you reconnect to the internet.',
  },
  {
    question: 'How do I cancel my premium subscription?',
    answer: 'Go to Settings > Manage Subscription. You can cancel anytime and will retain premium access until the end of your billing period.',
  },
  {
    question: 'Can I delete all my data?',
    answer: 'Yes. Go to Settings > Delete All Data. This permanently removes all your babies and feeding records. This action cannot be undone, so export your data first if needed.',
  },
  {
    question: 'What premium features are included?',
    answer: 'Premium includes: advanced analytics with charts, PDF exports, feeding reminders, enhanced privacy mode with PIN lock, and priority support.',
  },
];

export default function Help({ onClose }: HelpProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-gray-900/95 backdrop-blur-xl rounded-2xl max-w-3xl w-full border border-gray-700/50 shadow-2xl my-8">
        <div className="flex items-center justify-between p-6 border-b border-gray-700/50 sticky top-0 bg-gray-900/95 backdrop-blur-xl z-10">
          <div className="flex items-center gap-3">
            <HelpCircle className="w-6 h-6 text-cyan-400" />
            <h2 className="text-2xl font-bold text-white">Help & FAQ</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-cyan-400 transition-all duration-300 hover:scale-110 active:scale-95"
            aria-label="Close help"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 rounded-xl p-4">
            <h3 className="text-lg font-semibold text-white mb-2">Frequently Asked Questions</h3>
            <p className="text-sm text-gray-300">
              Find answers to common questions below. If you need more help, contact our support team.
            </p>
          </div>

          <div className="space-y-3" role="list">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className="bg-gray-800/50 border border-gray-700/50 rounded-xl overflow-hidden transition-all duration-300 hover:border-gray-600/50"
                role="listitem"
              >
                <button
                  onClick={() => toggleFAQ(index)}
                  className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-gray-700/30 transition-colors"
                  aria-expanded={openIndex === index}
                  aria-controls={`faq-answer-${index}`}
                >
                  <span className="font-medium text-white pr-4">{faq.question}</span>
                  {openIndex === index ? (
                    <ChevronUp className="w-5 h-5 text-cyan-400 flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
                  )}
                </button>

                {openIndex === index && (
                  <div
                    id={`faq-answer-${index}`}
                    className="px-5 pb-4 text-gray-300 leading-relaxed animate-slideUp"
                    role="region"
                  >
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-6 text-center">
            <Mail className="w-12 h-12 text-cyan-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">Still need help?</h3>
            <p className="text-gray-300 mb-4">
              Our support team is here to help you with any questions or issues.
            </p>
            <a
              href="mailto:support@easybaby.app"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-medium rounded-xl hover:shadow-lg hover:shadow-cyan-500/50 transition-all duration-300 hover:scale-105 active:scale-95"
            >
              <Mail className="w-4 h-4" />
              Contact Support
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
