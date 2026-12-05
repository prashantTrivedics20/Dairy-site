import { Link } from 'react-router-dom'
import { ArrowRight, BarChart3, Users, Zap, Shield, TrendingUp, CheckCircle, Milk } from 'lucide-react'
import { useTranslation } from '../hooks/useTranslation'

export default function Landing() {
  const { language } = useTranslation()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-green-50 to-slate-100">
      {/* Navigation Bar */}
      <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-md border-b border-slate-200 z-50">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Milk className="w-6 h-6 md:w-8 md:h-8 text-green-600" />
            <span className="text-lg md:text-2xl font-bold bg-gradient-to-r from-green-600 to-green-700 bg-clip-text text-transparent">
              {language === 'hi' ? 'दैयरी हिसाब' : 'Dairy Hisaab'}
            </span>
          </div>
          
          <div className="flex items-center gap-2 md:gap-4">
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="text-xs md:text-base text-slate-600 hover:text-slate-900 font-medium transition-colors px-2 py-1 md:px-0"
            >
              {language === 'hi' ? 'होम' : 'Home'}
            </button>
            <button
              onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
              className="text-xs md:text-base text-slate-600 hover:text-slate-900 font-medium transition-colors px-2 py-1 md:px-0"
            >
              {language === 'hi' ? 'विशेषताएं' : 'Features'}
            </button>
            <Link
              to="/login"
              className="px-3 py-2 md:px-6 md:py-2.5 bg-green-600 text-white text-xs md:text-base rounded-lg hover:bg-green-700 font-medium transition-colors active:scale-95 touch-none"
            >
              {language === 'hi' ? 'लॉगिन' : 'Login'}
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="space-y-8">
            <div className="space-y-4">
              <h1 className="text-5xl md:text-6xl font-bold text-slate-900 leading-tight">
                {language === 'hi' ? (
                  <>अपनी डेयरी को <span className="text-green-600">आसानी से</span> प्रबंधित करें</>
                ) : (
                  <>Manage Your Dairy <span className="text-green-600">With Ease</span></>
                )}
              </h1>
              <p className="text-xl text-slate-600">
                {language === 'hi' 
                  ? 'ग्राहकों, डिलीवरी, भुगतान और सभी हिसाब को एक जगह से संभालें। कोई paperwork नहीं, कोई confusing नहीं।'
                  : 'Manage customers, deliveries, payments, and all accounts from one place. No paperwork, no confusion.'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/login"
                className="px-8 py-4 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg hover:shadow-lg font-semibold transition-all transform hover:scale-105 flex items-center justify-center gap-2"
              >
                {language === 'hi' ? 'अभी शुरू करें' : 'Get Started Now'}
                <ArrowRight className="w-5 h-5" />
              </Link>
              <button
                onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                className="px-8 py-4 border-2 border-green-600 text-green-600 rounded-lg hover:bg-green-50 font-semibold transition-colors"
              >
                {language === 'hi' ? 'और जानें' : 'Learn More'}
              </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 pt-4">
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <p className="text-3xl font-bold text-green-600">100+</p>
                <p className="text-sm text-slate-600 mt-1">{language === 'hi' ? 'डेयरी' : 'Dairies'}</p>
              </div>
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <p className="text-3xl font-bold text-green-600">10K+</p>
                <p className="text-sm text-slate-600 mt-1">{language === 'hi' ? 'ग्राहक' : 'Customers'}</p>
              </div>
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <p className="text-3xl font-bold text-green-600">24/7</p>
                <p className="text-sm text-slate-600 mt-1">{language === 'hi' ? 'Support' : 'Support'}</p>
              </div>
            </div>
          </div>

          {/* Right - Hero Image with Professional Dairy Illustration */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-green-400/20 to-blue-400/20 rounded-3xl blur-3xl" />
            <div className="relative bg-gradient-to-br from-green-500 to-green-700 rounded-3xl p-8 shadow-2xl overflow-hidden">
              {/* Professional Dairy Illustration */}
              <div className="relative h-80 flex flex-col items-center justify-center mb-6">
                {/* Top Section - Dairy Elements */}
                <div className="flex gap-8 mb-8 items-center justify-center w-full">
                  <div className="text-center">
                    <div className="text-6xl mb-2">🐄</div>
                    <p className="text-white text-xs font-semibold">{language === 'hi' ? 'पशु' : 'Cattle'}</p>
                  </div>
                  <div className="text-center">
                    <div className="text-6xl mb-2">🥛</div>
                    <p className="text-white text-xs font-semibold">{language === 'hi' ? 'दूध' : 'Milk'}</p>
                  </div>
                  <div className="text-center">
                    <div className="text-6xl mb-2">📊</div>
                    <p className="text-white text-xs font-semibold">{language === 'hi' ? 'डेटा' : 'Data'}</p>
                  </div>
                </div>
                
                {/* Middle Section - Arrow Flow */}
                <div className="flex items-center justify-center gap-2 w-full mb-8">
                  <div className="w-12 h-1 bg-white/30 rounded"></div>
                  <span className="text-white text-xl">→</span>
                  <div className="w-12 h-1 bg-white/30 rounded"></div>
                </div>

                {/* Bottom Section - Management */}
                <div className="text-center">
                  <div className="text-5xl mb-2">⚙️</div>
                  <p className="text-white text-sm font-bold">{language === 'hi' ? 'पूर्ण प्रबंधन' : 'Full Management'}</p>
                </div>
              </div>
              
              {/* Dashboard Preview Card */}
              <div className="bg-white rounded-2xl p-6 space-y-4">
                {/* Stats Row */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-green-50 rounded-lg p-3 text-center">
                    <p className="text-lg font-bold text-green-600">100+</p>
                    <p className="text-xs text-slate-600 mt-1">{language === 'hi' ? 'डेयरी' : 'Dairies'}</p>
                  </div>
                  <div className="bg-blue-50 rounded-lg p-3 text-center">
                    <p className="text-lg font-bold text-blue-600">10K+</p>
                    <p className="text-xs text-slate-600 mt-1">{language === 'hi' ? 'ग्राहक' : 'Customers'}</p>
                  </div>
                  <div className="bg-purple-50 rounded-lg p-3 text-center">
                    <p className="text-lg font-bold text-purple-600">24/7</p>
                    <p className="text-xs text-slate-600 mt-1">{language === 'hi' ? 'Support' : 'Support'}</p>
                  </div>
                </div>

                {/* Features List */}
                <div className="border-t pt-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-green-600 font-bold">✓</span>
                    <p className="text-slate-700 text-xs">{language === 'hi' ? 'रीयल-टाइम ट्रैकिंग' : 'Real-time Tracking'}</p>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-green-600 font-bold">✓</span>
                    <p className="text-slate-700 text-xs">{language === 'hi' ? 'आसान भुगतान' : 'Easy Payments'}</p>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-green-600 font-bold">✓</span>
                    <p className="text-slate-700 text-xs">{language === 'hi' ? 'सुरक्षित डेटा' : 'Secure Data'}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
              {language === 'hi' ? 'शक्तिशाली विशेषताएं' : 'Powerful Features'}
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              {language === 'hi' 
                ? 'सब कुछ जो आपको अपनी डेयरी को सफल बनाने के लिए चाहिए'
                : 'Everything you need to run your dairy successfully'}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl p-8 hover:shadow-lg transition-all transform hover:scale-105">
              <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">
                {language === 'hi' ? 'ग्राहक प्रबंधन' : 'Customer Management'}
              </h3>
              <p className="text-slate-600 mb-4">
                {language === 'hi'
                  ? 'सभी ग्राहकों का complete रिकॉर्ड रखें। Opening balance, deliveries, payments - सब एक जगह।'
                  : 'Keep complete records of all customers. Opening balance, deliveries, payments - everything in one place.'}
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  {language === 'hi' ? 'Digital ledger' : 'Digital ledger'}
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  {language === 'hi' ? 'Payment tracking' : 'Payment tracking'}
                </li>
              </ul>
            </div>

            {/* Feature 2 */}
            <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl p-8 hover:shadow-lg transition-all transform hover:scale-105">
              <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center mb-4">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">
                {language === 'hi' ? 'डिलीवरी ट्रैकिंग' : 'Delivery Tracking'}
              </h3>
              <p className="text-slate-600 mb-4">
                {language === 'hi'
                  ? 'हर एक डिलीवरी को track करें। Morning, evening, या कभी भी - सब कुछ organized।'
                  : 'Track every delivery. Morning, evening, or anytime - everything organized.'}
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-blue-600" />
                  {language === 'hi' ? 'Real-time updates' : 'Real-time updates'}
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-blue-600" />
                  {language === 'hi' ? 'Shift management' : 'Shift management'}
                </li>
              </ul>
            </div>

            {/* Feature 3 */}
            <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl p-8 hover:shadow-lg transition-all transform hover:scale-105">
              <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center mb-4">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">
                {language === 'hi' ? 'बिक्रय विश्लेषण' : 'Sales Analytics'}
              </h3>
              <p className="text-slate-600 mb-4">
                {language === 'hi'
                  ? 'अपनी बिक्री, profit, और trends को समझें। Data-driven decisions लें।'
                  : 'Understand your sales, profits, and trends. Make data-driven decisions.'}
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-purple-600" />
                  {language === 'hi' ? 'Reports' : 'Reports'}
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-purple-600" />
                  {language === 'hi' ? 'Insights' : 'Insights'}
                </li>
              </ul>
            </div>

            {/* Feature 4 */}
            <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl p-8 hover:shadow-lg transition-all transform hover:scale-105">
              <div className="w-12 h-12 bg-orange-600 rounded-lg flex items-center justify-center mb-4">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">
                {language === 'hi' ? 'आसान भुगतान' : 'Easy Payments'}
              </h3>
              <p className="text-slate-600 mb-4">
                {language === 'hi'
                  ? 'Cash, UPI, या Bank transfer - सब records में save हों। कोई confusion नहीं।'
                  : 'Cash, UPI, or Bank transfer - all records saved. No confusion.'}
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-orange-600" />
                  {language === 'hi' ? 'Multiple methods' : 'Multiple methods'}
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-orange-600" />
                  {language === 'hi' ? 'Auto tracking' : 'Auto tracking'}
                </li>
              </ul>
            </div>

            {/* Feature 5 */}
            <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl p-8 hover:shadow-lg transition-all transform hover:scale-105">
              <div className="w-12 h-12 bg-red-600 rounded-lg flex items-center justify-center mb-4">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">
                {language === 'hi' ? 'सुरक्षा' : 'Security'}
              </h3>
              <p className="text-slate-600 mb-4">
                {language === 'hi'
                  ? 'आपके सभी data secure हैं। Encrypted और backed up हर समय।'
                  : 'All your data is secure. Encrypted and backed up always.'}
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-red-600" />
                  {language === 'hi' ? 'Encrypted' : 'Encrypted'}
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-red-600" />
                  {language === 'hi' ? 'Backed up' : 'Backed up'}
                </li>
              </ul>
            </div>

            {/* Feature 6 */}
            <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl p-8 hover:shadow-lg transition-all transform hover:scale-105">
              <div className="w-12 h-12 bg-indigo-600 rounded-lg flex items-center justify-center mb-4">
                <Milk className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">
                {language === 'hi' ? 'दूध खरीद' : 'Milk Procurement'}
              </h3>
              <p className="text-slate-600 mb-4">
                {language === 'hi'
                  ? 'Suppliers से milk खरीद को manage करें। Quality और payments को track करें।'
                  : 'Manage milk purchases from suppliers. Track quality and payments.'}
              </p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-indigo-600" />
                  {language === 'hi' ? 'Quality metrics' : 'Quality metrics'}
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-indigo-600" />
                  {language === 'hi' ? 'Supplier tracking' : 'Supplier tracking'}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-green-600 to-green-700">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              {language === 'hi' ? 'आज ही शुरू करें' : 'Get Started Today'}
            </h2>
            <p className="text-xl text-green-100 mb-8">
              {language === 'hi'
                ? 'हजारों डेयरी मालिक पहले से Dairy Hisaab का उपयोग कर रहे हैं। आप भी join करें!'
                : 'Thousands of dairy owners are already using Dairy Hisaab. Join them today!'}
            </p>
          </div>

          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-10 py-4 bg-white text-green-600 rounded-lg hover:shadow-xl font-bold text-lg transition-all transform hover:scale-105"
          >
            {language === 'hi' ? 'अभी शुरू करें' : 'Get Started Now'}
            <ArrowRight className="w-6 h-6" />
          </Link>

          <p className="text-green-100 text-sm">
            {language === 'hi'
              ? 'कोई credit card नहीं चाहिए। आज ही Free में शुरू करें।'
              : 'No credit card needed. Start free today.'}
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Milk className="w-6 h-6 text-green-500" />
                <span className="font-bold text-white">Dairy Hisaab</span>
              </div>
              <p className="text-sm">{language === 'hi' ? 'डेयरी प्रबंधन को आसान बनाएं' : 'Make dairy management simple'}</p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">{language === 'hi' ? 'उत्पाद' : 'Product'}</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#features" className="hover:text-white transition-colors">{language === 'hi' ? 'विशेषताएं' : 'Features'}</a></li>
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

          <div className="border-t border-slate-700 pt-8 text-center text-sm">
            <p>&copy; {new Date().getFullYear()} Dairy Hisaab. {language === 'hi' ? 'सर्वाधिकार सुरक्षित।' : 'All rights reserved.'}</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
