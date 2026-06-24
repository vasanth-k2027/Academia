import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { BarChart3, Brain, Shield, TrendingUp, Users, BookOpen, ArrowRight, Sparkles, Zap } from 'lucide-react';

function useAnimatedCounter(end, duration = 2000, startDelay = 500) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const timeout = setTimeout(() => {
      let start = 0;
      const increment = end / (duration / 16);
      const timer = setInterval(() => {
        start += increment;
        if (start >= end) {
          setCount(end);
          clearInterval(timer);
        } else {
          setCount(Math.floor(start));
        }
      }, 16);
      return () => clearInterval(timer);
    }, startDelay);
    return () => clearTimeout(timeout);
  }, [end, duration, startDelay]);
  return count;
}

const features = [
  {
    icon: BarChart3,
    title: 'Performance Analytics',
    desc: 'Comprehensive dashboards with real-time academic performance tracking across all subjects and semesters.',
  },
  {
    icon: Brain,
    title: 'AI Predictions',
    desc: 'Machine learning models predict at-risk students and recommend proactive interventions.',
  },
  {
    icon: Shield,
    title: 'Secure & Private',
    desc: 'Enterprise-grade encryption protects all student data with role-based access controls.',
  },
  {
    icon: TrendingUp,
    title: 'Trend Analysis',
    desc: 'Track performance trends over time with detailed semester-wise and subject-wise comparisons.',
  },
  {
    icon: Users,
    title: 'Student Management',
    desc: 'Efficiently manage thousands of student records with powerful search and filtering.',
  },
  {
    icon: BookOpen,
    title: 'Smart Reports',
    desc: 'Generate detailed PDF and Excel reports with one click for faculty and administration.',
  },
];

const floatingCards = [
  { label: 'Average CGPA', value: '8.5', color: '#FF8C00', x: -220, y: -80 },
  { label: 'Pass Rate', value: '94%', color: '#22c55e', x: 200, y: -120 },
  { label: 'Students', value: '25K+', color: '#a855f7', x: -280, y: 60 },
  { label: 'Accuracy', value: '98%', color: '#3b82f6', x: 260, y: 40 },
];

const stats = [
  { value: 25000, label: 'Students', suffix: '+' },
  { value: 120, label: 'Departments', suffix: '+' },
  { value: 98, label: 'Prediction Accuracy', suffix: '%' },
  { value: 42, label: 'Academic Improvement', suffix: '%' },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-[#0A0A0A] overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-4 py-20">
        {/* Background effects */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#FF8C00]/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#FFB347]/8 rounded-full blur-[120px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#FF8C00]/5 rounded-full blur-[200px]" />
        </div>

        {/* Floating cards */}
        <div className="absolute inset-0 hidden lg:block">
          {floatingCards.map((card, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{
                opacity: 1,
                scale: 1,
                y: [card.y, card.y - 15, card.y],
              }}
              transition={{
                opacity: { duration: 0.8, delay: 0.5 + i * 0.2 },
                scale: { duration: 0.8, delay: 0.5 + i * 0.2 },
                y: { duration: 3 + i * 0.5, repeat: Infinity, ease: 'easeInOut' },
              }}
              className="absolute top-1/2 left-1/2 bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl px-5 py-3 shadow-[0_0_30px_rgba(255,140,0,0.1)]"
              style={{ transform: `translate(${card.x}px, ${card.y}px)` }}
            >
              <p className="text-xs text-[#DCC9A9]">{card.label}</p>
              <p className="text-xl font-bold" style={{ color: card.color }}>{card.value}</p>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 text-center max-w-4xl mx-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 bg-[#FF8C00]/10 border border-[#FF8C00]/30 rounded-full px-4 py-2 mb-8"
          >
            <Sparkles size={16} className="text-[#FF8C00]" />
            <span className="text-sm text-[#FFB347] font-medium">Powered by AI & Machine Learning</span>
          </motion.div>

          <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
            Academic Performance{' '}
            <span className="bg-gradient-to-r from-[#FF8C00] to-[#FFB347] bg-clip-text text-transparent">
              Analytics System
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-lg md:text-xl text-[#DCC9A9] mb-10 max-w-2xl mx-auto leading-relaxed"
          >
            Harness AI-driven insights to track, predict, and enhance student academic performance.
            Transform raw data into actionable strategies for educational excellence.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              to="/signup"
              className="group flex items-center gap-2 bg-gradient-to-r from-[#FF8C00] to-[#FFB347] text-black font-semibold px-8 py-4 rounded-xl hover:shadow-[0_0_40px_rgba(255,140,0,0.4)] transition-all duration-300 text-lg"
            >
              Get Started
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/dashboard"
              className="flex items-center gap-2 bg-white/5 border border-white/20 text-[#EDE9DD] font-semibold px-8 py-4 rounded-xl hover:bg-white/10 hover:border-[#FF8C00]/40 transition-all duration-300 text-lg"
            >
              <Zap size={20} className="text-[#FF8C00]" />
              View Dashboard
            </Link>
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, y: [0, 8, 0] }}
          transition={{ opacity: { delay: 1.5 }, y: { duration: 1.5, repeat: Infinity } }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <div className="w-6 h-10 border-2 border-white/20 rounded-full flex items-start justify-center pt-2">
            <div className="w-1.5 h-3 bg-[#FF8C00] rounded-full" />
          </div>
        </motion.div>
      </section>

      {/* Stats Section */}
      <section className="relative py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Trusted by Institutions Nationwide</h2>
            <p className="text-[#DCC9A9] text-lg">Empowering thousands of students and educators with data-driven decisions.</p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, i) => (
              <StatCard key={i} stat={stat} delay={i * 0.15} />
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative py-24 px-4">
        <div className="absolute top-0 left-1/3 w-96 h-96 bg-[#FF8C00]/5 rounded-full blur-[150px]" />
        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Powerful Features for{' '}
              <span className="bg-gradient-to-r from-[#FF8C00] to-[#FFB347] bg-clip-text text-transparent">
                Modern Education
              </span>
            </h2>
            <p className="text-[#DCC9A9] text-lg max-w-2xl mx-auto">
              Everything you need to monitor, analyze, and improve academic outcomes in one platform.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                whileHover={{ y: -6, scale: 1.02 }}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-7 hover:shadow-[0_0_30px_rgba(255,140,0,0.15)] hover:border-[#FF8C00]/30 transition-all duration-300 group"
              >
                <div className="w-12 h-12 rounded-xl bg-[#FF8C00]/10 flex items-center justify-center mb-5 group-hover:bg-[#FF8C00]/20 transition-colors">
                  <feature.icon size={24} className="text-[#FF8C00]" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">{feature.title}</h3>
                <p className="text-[#DCC9A9] leading-relaxed text-sm">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto text-center bg-gradient-to-br from-[#FF8C00]/10 to-[#FFB347]/5 border border-[#FF8C00]/20 rounded-3xl p-12 md:p-16 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#FF8C00]/10 rounded-full blur-[100px]" />
          <div className="relative z-10">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Ready to Transform Your Institution?</h2>
            <p className="text-[#DCC9A9] text-lg mb-8 max-w-xl mx-auto">
              Join 120+ departments already using our platform to drive academic excellence.
            </p>
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-[#FF8C00] to-[#FFB347] text-black font-semibold px-10 py-4 rounded-xl hover:shadow-[0_0_40px_rgba(255,140,0,0.4)] transition-all duration-300 text-lg"
            >
              Start Free Trial
              <ArrowRight size={20} />
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-[#DCC9A9] text-sm">&copy; 2026 Academic Analytics. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/help" className="text-[#DCC9A9] hover:text-[#FF8C00] text-sm transition-colors">Help</Link>
            <Link to="/settings" className="text-[#DCC9A9] hover:text-[#FF8C00] text-sm transition-colors">Settings</Link>
            <a href="#" className="text-[#DCC9A9] hover:text-[#FF8C00] text-sm transition-colors">Privacy</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function StatCard({ stat, delay }) {
  const animated = useAnimatedCounter(stat.value, 2000, 200);
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay }}
      className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 text-center hover:shadow-[0_0_30px_rgba(255,140,0,0.1)] transition-shadow"
    >
      <p className="text-3xl md:text-4xl font-bold text-[#FF8C00] mb-2">
        {animated.toLocaleString()}{stat.suffix}
      </p>
      <p className="text-[#DCC9A9] text-sm">{stat.label}</p>
    </motion.div>
  );
}
