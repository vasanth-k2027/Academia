import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bot, Send, ChevronDown, Phone, Mail, MessageSquare } from 'lucide-react'

const faqs = [
  { q: 'How is the risk level calculated?', a: 'Risk level is determined using our ML model that considers attendance percentage, internal marks average, CGPA, and lab performance. Students below 75% attendance and 40 internal marks are flagged as high risk.' },
  { q: 'What does the Placement Readiness Score mean?', a: 'It is a composite score (0-100) combining your coding skills (25%), aptitude (20%), technical knowledge (25%), communication skills (20%), and project experience (10%).' },
  { q: 'How are weak subjects identified?', a: 'Subjects with class average below 60% or fail rate above 20% are flagged as weak subjects by our AI analytics engine.' },
  { q: 'Can I export my academic data?', a: 'Yes! Navigate to Reports section to generate and download PDF or Excel reports for your academic data.' },
  { q: 'How often is the data updated?', a: 'Data is updated in real-time as faculty enter marks and attendance records.' },
  { q: 'Who can access my performance data?', a: 'Only you, your faculty, and authorized academic administrators can view your performance data.' },
]

const botResponses = {
  'attendance': 'Your overall attendance is 85.2%. You need to maintain at least 75% attendance to be eligible for semester exams.',
  'cgpa': 'Your current CGPA is 8.13 which is excellent! Keep maintaining this pace to qualify for campus placements.',
  'risk': 'Based on your current performance, you are in the Low Risk category. Great work!',
  'placement': 'Your placement readiness score is 74/100. Focus on improving your coding and technical skills.',
  'marks': 'Your average internal marks is 78%. Machine Learning (62%) needs extra attention.',
  'default': 'I\'m your AI Academic Assistant! Ask me about your attendance, CGPA, risk level, placement readiness, or marks.'
}

function getReply(msg) {
  const lower = msg.toLowerCase()
  if (lower.includes('attendance')) return botResponses.attendance
  if (lower.includes('cgpa') || lower.includes('gpa')) return botResponses.cgpa
  if (lower.includes('risk')) return botResponses.risk
  if (lower.includes('placement') || lower.includes('job')) return botResponses.placement
  if (lower.includes('marks') || lower.includes('score')) return botResponses.marks
  return botResponses.default
}

export default function Help() {
  const [messages, setMessages] = useState([
    { from: 'bot', text: 'Hello! I\'m your AI Academic Assistant. How can I help you today? You can ask about your attendance, CGPA, risk level, or placement readiness.' }
  ])
  const [input, setInput] = useState('')
  const [openFaq, setOpenFaq] = useState(null)
  const chatRef = useRef(null)

  const send = () => {
    if (!input.trim()) return
    const userMsg = { from: 'user', text: input }
    setMessages(m => [...m, userMsg])
    setInput('')
    setTimeout(() => {
      setMessages(m => [...m, { from: 'bot', text: getReply(userMsg.text) }])
    }, 800)
  }

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight
  }, [messages])

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Help & Support</h1>
        <p className="text-white/50 text-sm mt-1">Get help from our AI assistant or browse the FAQ</p>
      </div>

      {/* AI Chat */}
      <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
        <div className="flex items-center gap-3 px-5 py-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.08)', background: 'rgba(255,140,0,0.05)' }}>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#FF8C00,#FFB347)' }}>
            <Bot size={18} color="#000" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">AI Academic Assistant</p>
            <p className="text-xs text-white/40">Online · Powered by APAS AI</p>
          </div>
        </div>
        <div ref={chatRef} className="flex flex-col gap-3 p-5 h-72 overflow-y-auto">
          {messages.map((m, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-xs px-4 py-2.5 rounded-2xl text-sm`}
                style={m.from === 'user'
                  ? { background: 'linear-gradient(135deg,#FF8C00,#FFB347)', color: '#000', borderRadius: '16px 16px 4px 16px' }
                  : { background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.85)', borderRadius: '16px 16px 16px 4px' }}>
                {m.text}
              </div>
            </motion.div>
          ))}
        </div>
        <div className="flex gap-3 p-4 border-t" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
          <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()}
            placeholder="Ask about attendance, CGPA, risk, placement..."
            className="flex-1 px-4 py-2.5 rounded-xl text-sm text-white placeholder-white/30 outline-none"
            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }} />
          <button onClick={send} className="p-2.5 rounded-xl" style={{ background: 'linear-gradient(135deg,#FF8C00,#FFB347)' }}>
            <Send size={16} color="#000" />
          </button>
        </div>
      </div>

      {/* FAQ */}
      <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
        <h3 className="text-base font-semibold text-white mb-4">Frequently Asked Questions</h3>
        <div className="flex flex-col gap-2">
          {faqs.map((f, i) => (
            <div key={i} className="rounded-xl overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.06)' }}>
              <button className="w-full flex items-center justify-between px-4 py-3 text-left"
                style={{ background: openFaq === i ? 'rgba(255,140,0,0.06)' : 'rgba(255,255,255,0.02)' }}
                onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                <span className="text-sm font-medium text-white/80">{f.q}</span>
                <ChevronDown size={16} className="text-white/40 flex-shrink-0 ml-3 transition-transform"
                  style={{ transform: openFaq === i ? 'rotate(180deg)' : 'none' }} />
              </button>
              <AnimatePresence>
                {openFaq === i && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }}>
                    <p className="px-4 pb-3 text-sm text-white/55">{f.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>

      {/* Contact Support */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <h3 className="text-base font-semibold text-white mb-4">Contact Support</h3>
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
              <Mail size={16} className="text-[#FF8C00]" />
              <span className="text-sm text-white/70">support@apas.edu.in</span>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
              <Phone size={16} className="text-[#FF8C00]" />
              <span className="text-sm text-white/70">+91 98765 43210</span>
            </div>
          </div>
        </div>
        <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <h3 className="text-base font-semibold text-white mb-4">Send a Message</h3>
          <div className="flex flex-col gap-3">
            <input placeholder="Your name" className="px-4 py-2.5 rounded-xl text-sm text-white placeholder-white/30 outline-none"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }} />
            <input placeholder="Your email" className="px-4 py-2.5 rounded-xl text-sm text-white placeholder-white/30 outline-none"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }} />
            <textarea rows={3} placeholder="Describe your issue..." className="px-4 py-2.5 rounded-xl text-sm text-white placeholder-white/30 outline-none resize-none"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }} />
            <button onClick={() => alert('Message sent! We will respond within 24 hours.')}
              className="py-2.5 rounded-xl text-sm font-semibold text-black"
              style={{ background: 'linear-gradient(135deg,#FF8C00,#FFB347)' }}>
              Send Message
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
