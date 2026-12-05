import { Link } from 'react-router-dom'
import { ArrowRight, BarChart3, Users, Zap, Shield, TrendingUp, CheckCircle, Milk, Sparkles, ArrowUpRight } from 'lucide-react'
import { useTranslation } from '../hooks/useTranslation'
import { useEffect, useState } from 'react'

export default function Landing() {
  const { language } = useTranslation()
  const [scrollY, setScrollY] = useState(0)

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-green-900 to-slate-900 overflow-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-20 w-72 h-72 bg-green-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 left-20 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      {/* Navigation Bar */}
      <nav className="fixed top-0 w-full bg-slate-900/80 backdrop-blur-xl border-b border-slate-700/50 z-50">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 group">
            <div className="p-2 bg-gradient-to-br from-green-400 to-green-600 rounded-lg group-hover:shadow-lg group-hover:shadow-green-500/50 transition-all">
              <Milk className="w-6 h-6 md:w-7 md:h-7 text-white" />
            </div>
            <span className="text-lg md:text-2xl font-bold bg-gradient-to-r from-green-400 via-green-300 to-blue-300 bg-clip-text text-transparent">
              {language === 'hi' ? 'दैयरी हिसाब' : 'Dairy Hisaab'}
            </span>
          </div>
          
          <div className="flex items-center gap-2 md:gap-6">
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="text-xs md:text-sm text-slate-300 hover:text-white font-medium transition-colors px-2 py-1 md:px-0"
            >
              {language === 'hi' ? 'होम' : 'Home'}
            </button>
            <button
              onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
              className="text-xs md:text-sm text-slate-300 hover:text-white font-medium transition-colors px-2 py-1 md:px-0"
            >
              {language === 'hi' ? 'विशेषताएं' : 'Features'}
            </button>
            <Link
              to="/login"
              className="px-4 py-2 md:px-6 md:py-2.5 bg-gradient-to-r from-green-500 to-green-600 text-white text-xs md:text-sm rounded-lg hover:shadow-lg hover:shadow-green-500/50 font-semibold transition-all active:scale-95 touch-none"
            >
              {language === 'hi' ? 'लॉगिन' : 'Login'}
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="space-y-8">
            {/* Badge */}
            <div className="flex items-center gap-2 w-fit">
              <div className="p-1.5 bg-green-500/20 rounded-full">
                <Sparkles className="w-4 h-4 text-green-400" />
              </div>
              <span className="text-sm font-semibold text-green-400">
                {language === 'hi' ? '1000+ डेयरीज़ को विश्वास' : 'Trusted by 1000+ Dairies'}
              </span>
            </div>

            <div className="space-y-6">
              <h1 className="text-5xl md:text-7xl font-bold leading-tight">
                <span className="text-white">{language === 'hi' ? 'अपनी डेयरी को ' : 'Transform Your '}</span>
                <span className="bg-gradient-to-r from-green-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
                  {language === 'hi' ? 'आसानी से' : 'Dairy'}
                </span>
                <br />
                <span className="text-white">{language === 'hi' ? 'प्रबंधित करें' : 'Business'}</span>
              </h1>
              <p className="text-lg md:text-xl text-slate-300 max-w-xl leading-relaxed">
                {language === 'hi' 
                  ? 'ग्राहकों, डिलीवरी, भुगतान और सभी हिसाब को एक smart platform से संभालें। 50% समय बचाएं।'
                  : 'Manage customers, deliveries, payments, and accounts from one smart platform. Save 50% time.'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link
                to="/login"
                className="px-8 py-4 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl hover:shadow-2xl hover:shadow-green-500/40 font-bold transition-all transform hover:scale-105 flex items-center justify-center gap-2 group"
              >
                {language === 'hi' ? 'अभी शुरू करें' : 'Get Started Free'}
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <button
                onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                className="px-8 py-4 border-2 border-slate-600 text-white rounded-xl hover:border-green-400 hover:bg-green-500/5 font-bold transition-all"
              >
                {language === 'hi' ? 'और जानें' : 'Learn More'}
              </button>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-3 gap-4 pt-8 border-t border-slate-700/50">
              <div>
                <p className="text-3xl font-bold bg-gradient-to-r from-green-400 to-cyan-400 bg-clip-text text-transparent">1000+</p>
                <p className="text-sm text-slate-400 mt-1">{language === 'hi' ? 'डेयरीज़' : 'Dairies'}</p>
              </div>
              <div>
                <p className="text-3xl font-bold bg-gradient-to-r from-green-400 to-cyan-400 bg-clip-text text-transparent">50K+</p>
                <p className="text-sm text-slate-400 mt-1">{language === 'hi' ? 'ग्राहक' : 'Customers'}</p>
              </div>
              <div>
                <p className="text-3xl font-bold bg-gradient-to-r from-green-400 to-cyan-400 bg-clip-text text-transparent">24/7</p>
                <p className="text-sm text-slate-400 mt-1">{language === 'hi' ? 'Support' : 'Support'}</p>
              </div>
            </div>
          </div>

          {/* Right - Premium Visual with SVG */}
          <div className="relative hidden md:block">
            {/* Gradient Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-blue-500/10 rounded-3xl blur-2xl" />
            
            {/* SVG Container */}
            <div className="relative bg-gradient-to-br from-slate-800/50 to-slate-900/50 rounded-3xl p-6 border border-slate-700/50 backdrop-blur-xl overflow-hidden">
              <svg 
                viewBox="0 0 800 600" 
                className="w-full h-auto drop-shadow-lg"
                preserveAspectRatio="xMidYMid meet"
              >
                <use xlinkHref="/dairy-hero.svg" />
              </svg>
              
              {/* Info Overlay */}
              <div className="absolute bottom-6 left-6 right-6 bg-gradient-to-r from-green-500/20 to-blue-500/20 backdrop-blur-sm border border-green-500/30 rounded-xl p-4">
                <div className="grid grid-cols-3 gap-2">
                  <div className="text-center">
                    <p className="text-xs text-slate-300 font-semibold">🐄 Cattle</p>
                    <p className="text-lg font-bold text-green-400">Track</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-slate-300 font-semibold">🥛 Milk</p>
                    <p className="text-lg font-bold text-blue-400">Manage</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-slate-300 font-semibold">📊 Data</p>
                    <p className="text-lg font-bold text-purple-400">Analyze</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-800/50 backdrop-blur">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 space-y-4">
            <div className="flex items-center justify-center gap-2 w-fit mx-auto">
              <div className="p-1.5 bg-green-500/20 rounded-full">
                <Sparkles className="w-4 h-4 text-green-400" />
              </div>
              <span className="text-sm font-semibold text-green-400">{language === 'hi' ? 'क्यों चुनें' : 'Why Choose'}</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-white">
              {language === 'hi' ? 'शक्तिशाली विशेषताएं' : 'Powerful Features'}
            </h2>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto">
              {language === 'hi' 
                ? 'सब कुछ जो आपको अपनी डेयरी को सफल बनाने के लिए चाहिए'
                : 'Everything you need to run your dairy successfully'}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Users,
                color: 'from-green-400 to-green-600',
                title: language === 'hi' ? 'ग्राहक प्रबंधन' : 'Customer Management',
                desc: language === 'hi' ? 'सभी ग्राहकों का complete रिकॉर्ड। Opening balance, deliveries, payments - सब एक जगह।' : 'Complete records of all customers. Opening balance, deliveries, payments.',
                features: [
                  language === 'hi' ? 'Digital ledger' : 'Digital ledger',
                  language === 'hi' ? 'Payment tracking' : 'Payment tracking'
                ]
              },
              {
                icon: BarChart3,
                color: 'from-blue-400 to-blue-600',
                title: language === 'hi' ? 'डिलीवरी ट्रैकिंग' : 'Delivery Tracking',
                desc: language === 'hi' ? 'हर एक डिलीवरी को track करें। Morning, evening, या कभी भी - सब कुछ organized।' : 'Track every delivery. Morning, evening, or anytime - everything organized.',
                features: [
                  language === 'hi' ? 'Real-time updates' : 'Real-time updates',
                  language === 'hi' ? 'Shift management' : 'Shift management'
                ]
              },
              {
                icon: TrendingUp,
                color: 'from-purple-400 to-purple-600',
                title: language === 'hi' ? 'बिक्रय विश्लेषण' : 'Sales Analytics',
                desc: language === 'hi' ? 'अपनी बिक्री, profit, और trends को समझें। Data-driven decisions लें।' : 'Understand your sales, profits, and trends. Make data-driven decisions.',
                features: [
                  language === 'hi' ? 'Reports' : 'Reports',
                  language === 'hi' ? 'Insights' : 'Insights'
                ]
              },
              {
                icon: Zap,
                color: 'from-orange-400 to-orange-600',
                title: language === 'hi' ? 'आसान भुगतान' : 'Easy Payments',
                desc: language === 'hi' ? 'Cash, UPI, या Bank transfer - सब records में save हों। कोई confusion नहीं।' : 'Cash, UPI, or Bank transfer - all records saved. No confusion.',
                features: [
                  language === 'hi' ? 'Multiple methods' : 'Multiple methods',
                  language === 'hi' ? 'Auto tracking' : 'Auto tracking'
                ]
              },
              {
                icon: Shield,
                color: 'from-red-400 to-red-600',
                title: language === 'hi' ? 'सुरक्षा' : 'Security',
                desc: language === 'hi' ? 'आपके सभी data secure हैं। Encrypted और backed up हर समय।' : 'All your data is secure. Encrypted and backed up always.',
                features: [
                  language === 'hi' ? 'Encrypted' : 'Encrypted',
                  language === 'hi' ? 'Backed up' : 'Backed up'
                ]
              },
              {
                icon: Milk,
                color: 'from-indigo-400 to-indigo-600',
                title: language === 'hi' ? 'दूध खरीद' : 'Milk Procurement',
                desc: language === 'hi' ? 'Suppliers से milk खरीद को manage करें। Quality और payments को track करें।' : 'Manage milk purchases from suppliers. Track quality and payments.',
                features: [
                  language === 'hi' ? 'Quality metrics' : 'Quality metrics',
                  language === 'hi' ? 'Supplier tracking' : 'Supplier tracking'
                ]
              }
            ].map((feature, idx) => {
              const Icon = feature.icon
              return (
                <div 
                  key={idx}
                  className="group relative p-8 rounded-2xl border border-slate-700/50 bg-slate-800/50 backdrop-blur hover:border-slate-600 transition-all duration-300 overflow-hidden hover:shadow-xl hover:shadow-slate-900/50"
                  style={{
                    transform: `translateY(${Math.sin(scrollY / 100 + idx) * 10}px)`,
                    transition: 'transform 0.3s ease-out'
                  }}
                >
                  {/* Gradient Background */}
                  <div className={`absolute inset-0 opacity-0 group-hover:opacity-10 bg-gradient-to-br ${feature.color} transition-opacity`} />
                  
                  {/* Icon */}
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-6 group-hover:shadow-lg group-hover:shadow-current/50 transition-all`}>
                    <Icon className="w-7 h-7 text-white" />
                  </div>

                  {/* Content */}
                  <div className="relative">
                    <h3 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
                      {feature.title}
                      <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-current transition-colors" />
                    </h3>
                    <p className="text-slate-400 mb-6 text-sm leading-relaxed">
                      {feature.desc}
                    </p>
                    <ul className="space-y-3">
                      {feature.features.map((f, i) => (
                        <li key={i} className="flex items-center gap-3 text-sm text-slate-300">
                          <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${feature.color}`} />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-green-600/80 to-blue-600/80 backdrop-blur-xl border-t border-slate-700/50 relative overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0">
          <div className="absolute top-10 right-10 w-96 h-96 bg-green-400/10 rounded-full blur-3xl" />
          <div className="absolute bottom-10 left-10 w-72 h-72 bg-blue-400/10 rounded-full blur-3xl" />
        </div>

        <div className="max-w-4xl mx-auto text-center space-y-8 relative z-10">
          <div className="space-y-4">
            <h2 className="text-4xl md:text-5xl font-bold text-white">
              {language === 'hi' ? '1000+ डेयरीज़ को विश्वास' : 'Trusted by 1000+ Dairies'}
            </h2>
            <p className="text-xl text-green-100 max-w-2xl mx-auto">
              {language === 'hi'
                ? 'हजारों डेयरी मालिक अपने बिज़नेस को Dairy Hisaab से सफल बना रहे हैं। आप भी join करें!'
                : 'Thousands of dairy owners are already transforming their business with Dairy Hisaab.'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link
              to="/login"
              className="px-8 py-4 bg-white text-green-600 rounded-xl hover:shadow-2xl hover:shadow-white/20 font-bold text-lg transition-all transform hover:scale-105 flex items-center justify-center gap-2 group"
            >
              {language === 'hi' ? 'Free में शुरू करें' : 'Start Free Now'}
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="px-8 py-4 border-2 border-white text-white rounded-xl hover:bg-white/10 font-bold text-lg transition-all"
            >
              {language === 'hi' ? 'और जानें' : 'Learn More'}
            </button>
          </div>

          <p className="text-green-100 text-sm pt-4">
            {language === 'hi'
              ? '✓ कोई क्रेडिट कार्ड नहीं चाहिए • ✓ तुरंत शुरू करें • ✓ 24/7 Support'
              : '✓ No credit card needed • ✓ Start instantly • ✓ 24/7 Support'}
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-400 py-12 px-4 sm:px-6 lg:px-8 border-t border-slate-700/50">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4 group">
                <div className="p-2 bg-gradient-to-br from-green-400 to-green-600 rounded-lg group-hover:shadow-lg group-hover:shadow-green-500/50 transition-all">
                  <Milk className="w-6 h-6 text-white" />
                </div>
                <span className="font-bold text-white">Dairy Hisaab</span>
              </div>
              <p className="text-sm text-slate-500">{language === 'hi' ? 'डेयरी प्रबंधन को आसान बनाएं' : 'Make dairy management simple'}</p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">{language === 'hi' ? 'उत्पाद' : 'Product'}</h4>
              <ul className="space-y-2 text-sm">
                <li><button onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })} className="hover:text-white transition-colors">{language === 'hi' ? 'विशेषताएं' : 'Features'}</button></li>
                <li><a href="#" className="hover:text-white transition-colors">{language === 'hi' ? 'मूल्य' : 'Pricing'}</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">{language === 'hi' ? 'कंपनी' : 'Company'}</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">{language === 'hi' ? 'बारे में' : 'About'}</a></li>
                <li><a href="#" className="hover:text-white transition-colors">{language === 'hi' ? 'संपर्क' : 'Contact'}</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">{language === 'hi' ? 'कानूनी' : 'Legal'}</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">{language === 'hi' ? 'गोपनीयता' : 'Privacy'}</a></li>
                <li><a href="#" className="hover:text-white transition-colors">{language === 'hi' ? 'शर्तें' : 'Terms'}</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-700/50 pt-8 text-center text-sm text-slate-500">
            <p>&copy; {new Date().getFullYear()} Dairy Hisaab. {language === 'hi' ? 'सर्वाधिकार सुरक्षित।' : 'All rights reserved.'}</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
