"use client"

import { AggregatedMedication } from "@/types"
import { Button } from "@/components/ui/button"
import { ArrowLeft, FileSpreadsheet, Pill } from "lucide-react"

interface MedicationsPageProps {
  medications: AggregatedMedication[]
  onBack: () => void
}

function exportToCSV(medications: AggregatedMedication[]) {
  if (!medications || medications.length === 0) { alert("İlaç listesi boş"); return }
  const bom = "\uFEFF"
  const header = "İlaç Adı;Günlük Doz Toplamı;Kullanan Kişi Sayısı\n"
  const rows = medications
    .map(m => `"${m.name.replace(/"/g, '""')}";"${m.totalDosage.replace(/"/g, '""')}";${m.userCount}`)
    .join("\n")
  const blob = new Blob([bom + header + rows], { type: "text/csv;charset=utf-8;" })
  const link = document.createElement("a")
  link.href = URL.createObjectURL(blob)
  link.download = "ilaclar_toplu.csv"
  link.click()
}

export default function MedicationsPage({ medications, onBack }: MedicationsPageProps) {
  const total = medications.length
  const totalUsers = medications.reduce((s, m) => s + m.userCount, 0)

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-lg px-3 py-1.5 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              İstatistiklere Dön
            </button>
          </div>
          <Button onClick={() => exportToCSV(medications)} variant="outline" size="sm">
            <FileSpreadsheet className="h-4 w-4 mr-1.5" />
            CSV İndir
          </Button>
        </div>

        {/* Title */}
        <div className="bg-white rounded-xl shadow-sm border-0 p-6 mb-6">
          <div className="flex items-center gap-3 mb-1">
            <div className="p-2 bg-blue-50 rounded-lg">
              <Pill className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Kullanılan İlaçlar</h1>
              <p className="text-sm text-gray-500">
                {total} farklı ilaç · Toplam {totalUsers} kullanım · Aynı ilaçlar toplanarak gösterilmiştir (Anonim)
              </p>
            </div>
          </div>
        </div>

        {/* Medications Table */}
        {medications.length > 0 ? (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b">
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">#</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">İlaç Adı</th>
                  <th className="text-right px-4 py-3 font-semibold text-gray-600">Günlük Doz Toplamı</th>
                  <th className="text-right px-4 py-3 font-semibold text-gray-600">Kullanan Kişi</th>
                </tr>
              </thead>
              <tbody>
                {medications.map((med, i) => (
                  <tr key={i} className={`border-b hover:bg-gray-50 transition-colors ${i % 2 === 0 ? '' : 'bg-gray-50/40'}`}>
                    <td className="px-4 py-3 text-gray-400 text-xs">{i + 1}</td>
                    <td className="px-4 py-3 font-medium text-gray-900">{med.name}</td>
                    <td className="px-4 py-3 text-right text-gray-700">{med.totalDosage}</td>
                    <td className="px-4 py-3 text-right">
                      <span className="inline-flex items-center justify-center bg-blue-100 text-blue-700 text-xs font-semibold rounded-full px-2.5 py-0.5 min-w-[2rem]">
                        {med.userCount}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center text-gray-400">
            <Pill className="h-10 w-10 mx-auto mb-3 opacity-30" />
            <p>Henüz ilaç bilgisi girilmemiş</p>
          </div>
        )}
      </div>
    </div>
  )
}
