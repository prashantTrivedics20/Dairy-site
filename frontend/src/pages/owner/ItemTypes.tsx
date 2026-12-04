import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'
import PageHeader from '../../components/PageHeader'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Plus, Edit2, Trash2, Check } from 'lucide-react'
import { useToast } from '../../components/ui/Toast'

export default function ItemTypes() {
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const { showToast } = useToast()
  const queryClient = useQueryClient()

  const [formData, setFormData] = useState({
    name: '',
    unitPrice: '',
    description: '',
  })

  // Fetch item types
  const { data: itemTypes = [], isLoading } = useQuery({
    queryKey: ['itemTypes'],
    queryFn: async () => {
      const res = await api.get('/itemtypes')
      return res.data
    },
  })

  // Add/Update mutation
  const mutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      if (editId) {
        return api.patch(`/itemtypes/${editId}`, data)
      } else {
        return api.post('/itemtypes', data)
      }
    },
    onSuccess: () => {
      showToast('success', editId ? 'वस्तु अपडेट हो गई' : 'वस्तु जोड़ी गई')
      queryClient.invalidateQueries({ queryKey: ['itemTypes'] })
      setShowForm(false)
      setEditId(null)
      setFormData({ name: '', unitPrice: '', description: '' })
    },
    onError: (err: any) => {
      showToast('error', err.response?.data?.error || 'कुछ गड़बड़ हुई')
    },
  })

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/itemtypes/${id}`),
    onSuccess: () => {
      showToast('success', 'वस्तु हटा दी गई')
      queryClient.invalidateQueries({ queryKey: ['itemTypes'] })
    },
  })

  const handleEdit = (itemType: any) => {
    setFormData({
      name: itemType.name,
      unitPrice: itemType.unitPrice.toString(),
      description: itemType.description || '',
    })
    setEditId(itemType._id)
    setShowForm(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.name.trim() || !formData.unitPrice) {
      showToast('error', 'सभी फील्ड भरें')
      return
    }

    mutation.mutate({
      name: formData.name.trim(),
      unitPrice: formData.unitPrice,
      description: formData.description.trim(),
    })
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <PageHeader
        title="वस्तु प्रकार प्रबंधन"
        subtitle="चोकर, फीड, बस किराया आदि वस्तुओं को कॉन्फ़िगर करें"
      />

      <div className="max-w-4xl mx-auto p-6">
        {/* Header with Add Button */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-slate-900">वस्तु प्रकार</h2>
          <Button
            onClick={() => {
              setShowForm(true)
              setEditId(null)
              setFormData({ name: '', unitPrice: '', description: '' })
            }}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            <Plus className="w-5 h-5" />
            नई वस्तु जोड़ें
          </Button>
        </div>

        {/* Add/Edit Form */}
        {showForm && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6 border border-slate-200">
            <h3 className="text-lg font-semibold mb-4">
              {editId ? 'वस्तु संपादित करें' : 'नई वस्तु जोड़ें'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="वस्तु का नाम"
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="जैसे: चोकर, फीड (20kg), बस किराया"
                required
              />
              <Input
                label="दर (₹ प्रति यूनिट)"
                type="number"
                step="1"
                value={formData.unitPrice}
                onChange={(e) => setFormData({ ...formData, unitPrice: e.target.value })}
                placeholder="जैसे: 100"
                required
              />
              <Input
                label="विवरण (वैकल्पिक)"
                type="text"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="अतिरिक्त जानकारी..."
              />
              <div className="flex gap-2">
                <Button
                  type="submit"
                  disabled={mutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700 text-white flex-1"
                >
                  {mutation.isPending ? 'सहेजा जा रहा है...' : editId ? 'अपडेट करें' : 'जोड़ें'}
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    setShowForm(false)
                    setEditId(null)
                  }}
                  className="bg-gray-300 hover:bg-gray-400 text-slate-900 flex-1"
                >
                  रद्द करें
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Item Types List */}
        <div className="bg-white rounded-lg shadow-md border border-slate-200 overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center text-slate-500">लोड हो रहा है...</div>
          ) : itemTypes.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
              कोई वस्तु नहीं।
              <button
                onClick={() => setShowForm(true)}
                className="text-blue-600 hover:underline font-medium mt-2 block"
              >
                पहली वस्तु जोड़ें
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">वस्तु का नाम</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">दर (₹)</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">विवरण</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">स्थिति</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-slate-700">कार्य</th>
                  </tr>
                </thead>
                <tbody>
                  {itemTypes.map((itemType: any) => (
                    <tr key={itemType._id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 font-medium text-slate-900">{itemType.name}</td>
                      <td className="px-6 py-4 font-semibold text-green-600">₹{itemType.unitPrice}</td>
                      <td className="px-6 py-4 text-slate-600 text-sm">{itemType.description || '-'}</td>
                      <td className="px-6 py-4">
                        {itemType.active ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                            <Check className="w-3 h-3" />
                            सक्रिय
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                            निष्क्रिय
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 flex gap-2">
                        <button
                          onClick={() => handleEdit(itemType)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                          title="संपादित करें"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteMutation.mutate(itemType._id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
                          title="हटाएं"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
