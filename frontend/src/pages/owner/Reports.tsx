import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '../../lib/api'
import PageHeader from '../../components/PageHeader'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Download, BarChart3 } from 'lucide-react'
import { useToast } from '../../components/ui/Toast'

export default function Reports() {
  const { showToast } = useToast()
  const [reportType, setReportType] = useState<'deliveries' | 'payments' | 'customers'>('deliveries')
  const [filters, setFilters] = useState({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    customerId: '',
  })

  // Fetch summary
  const { data: summary } = useQuery({
    queryKey: ['reports-summary', filters.startDate, filters.endDate],
    queryFn: async () => {
      try {
        // Send actual date range instead of just month
        const res = await api.get(`/reports/summary?from=${filters.startDate}&to=${filters.endDate}`)
        return res.data
      } catch (err) {
        console.error('Error fetching summary:', err)
        return null
      }
    },
  })

  // Fetch customers for filter
  const { data: customers = [] } = useQuery({
    queryKey: ['customers'],
    queryFn: async () => {
      const res = await api.get('/customers')
      return res.data
    },
  })

  const handleExport = async () => {
    try {
      const params = new URLSearchParams()
      if (filters.startDate) params.append('startDate', filters.startDate)
      if (filters.endDate) params.append('endDate', filters.endDate)
      if (filters.customerId) params.append('customerId', filters.customerId)

      const url = `/reports/${reportType}/export?${params.toString()}`
      
      // Create a temporary link and trigger download
      const link = document.createElement('a')
      link.href = `${import.meta.env.VITE_API_URL}${url}`
      link.download = `${reportType}.csv`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      showToast('success', 'रिपोर्ट डाउनलोड हुई')
    } catch (error) {
      showToast('error', 'डाउनलोड विफल')
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <PageHeader
        title="रिपोर्ट & विश्लेषण"
        subtitle="डेटा निर्यात और सारांश देखें"
      />

      <div className="max-w-6xl mx-auto p-6">
        {/* Summary Cards */}
        {summary && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">कुल ग्राहक</p>
                  <p className="text-2xl font-bold text-slate-900 mt-2">{summary.totalCustomers}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">कुल मात्रा</p>
                  <p className="text-2xl font-bold text-slate-900 mt-2">{summary.totalQuantity}L</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">बकाया राशि</p>
                  <p className="text-2xl font-bold text-red-600 mt-2">₹{summary.balanceDue}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">कुल डिलीवरी</p>
                  <p className="text-2xl font-bold text-slate-900 mt-2">{summary.totalDeliveries}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">कुल विक्रय</p>
                  <p className="text-2xl font-bold text-green-600 mt-2">₹{summary.totalDeliveryAmount}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">कुल भुगतान</p>
                  <p className="text-2xl font-bold text-blue-600 mt-2">₹{summary.totalPaymentAmount}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Export Section */}
        <div className="bg-white rounded-lg shadow-md border border-slate-200 p-6 mb-6">
          <div className="flex items-center gap-2 mb-6">
            <BarChart3 className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-bold text-slate-900">रिपोर्ट निर्यात करें</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            {/* Report Type Selection */}
            <div className="form-group md:col-span-4">
              <label className="form-label">रिपोर्ट का प्रकार</label>
              <div className="flex gap-2 flex-wrap">
                <button
                  onClick={() => setReportType('deliveries')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    reportType === 'deliveries'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  डिलीवरी
                </button>
                <button
                  onClick={() => setReportType('payments')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    reportType === 'payments'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  भुगतान
                </button>
                <button
                  onClick={() => setReportType('customers')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    reportType === 'customers'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  ग्राहक
                </button>
              </div>
            </div>

            {/* Date Filters */}
            {reportType !== 'customers' && (
              <>
                <Input
                  label="शुरुआत की तारीख"
                  type="date"
                  value={filters.startDate}
                  onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                />
                <Input
                  label="अंत की तारीख"
                  type="date"
                  value={filters.endDate}
                  onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                />
              </>
            )}

            {/* Customer Filter */}
            {reportType !== 'customers' && (
              <div className="form-group">
                <label className="form-label">ग्राहक (optional)</label>
                <select
                  value={filters.customerId}
                  onChange={(e) => setFilters({ ...filters, customerId: e.target.value })}
                  className="input"
                >
                  <option value="">सभी</option>
                  {customers.map((c: any) => (
                    <option key={c._id} value={c._id}>{c.name} ({c.code})</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <Button
            onClick={handleExport}
            className="bg-green-600 hover:bg-green-700 text-white flex items-center gap-2"
          >
            <Download className="w-5 h-5" />
            CSV में निर्यात करें
          </Button>
        </div>

        {/* Information */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-blue-900 mb-2">📊 CSV निर्यात क्या है?</h3>
          <p className="text-sm text-blue-800">
            CSV (Comma-Separated Values) फाइल एक text फाइल है जिसे Excel, Google Sheets, और अन्य applications में खोला जा सकता है।
            आप अपनी रिपोर्ट को download करके Excel में analyze कर सकते हैं।
          </p>
        </div>
      </div>
    </div>
  )
}
