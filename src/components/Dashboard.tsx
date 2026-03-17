"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DashboardStats } from "@/types"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import { Button } from "@/components/ui/button"
import { Download, FileSpreadsheet, Users, ClipboardCheck, Clock, AlertCircle, Droplets } from "lucide-react"

interface DashboardProps {
  stats: DashboardStats
}

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#F97316', '#84CC16']

export default function Dashboard({ stats }: DashboardProps) {
  const base = stats.totalRegisteredUsers || 1
  const formBase = stats.totalEmployees || 1

  const maritalStatusData = Object.entries(stats.maritalStatusDistribution || {})
    .map(([name, value]) => ({ name, value }))
    .filter(d => d.value > 0)

  const genderData = Object.entries(stats.genderDistribution || {})
    .map(([name, value]) => ({ name, value }))
    .filter(d => d.value > 0)

  const ageData = Object.entries(stats.ageDistribution || {})
    .map(([name, value]) => ({ name, value }))

  const districtData = Object.entries(stats.districtDistribution || {})
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 10)

  const bloodTypeData = Object.entries(stats.bloodTypeDistribution || {})
    .map(([name, value]) => ({ name, value }))
    .filter(d => d.value > 0)

  const exportMedicationsToExcel = () => {
    if (!stats.medications || stats.medications.length === 0) {
      alert("İlaç listesi boş")
      return
    }
    const headers = "İlaç Adı,Günlük Doz\n"
    const rows = stats.medications.map(med => `"${med.name}","${med.dailyDosage}"`).join("\n")
    const csvContent = "\uFEFF" + headers + rows
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = "ilaclar_anonim.csv"
    link.click()
  }

  const pct = (n: number, d: number) =>
    d === 0 ? "0.0" : ((n / d) * 100).toFixed(1)

  return (
    <div className="space-y-6">

      {/* Form Completion Status Cards */}
      <div>
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Form Durumu</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={<Users className="h-5 w-5 text-blue-600" />}
            label="Kayıtlı Çalışan"
            value={stats.totalRegisteredUsers}
            sub="Sistemde kayıtlı"
            color="blue"
          />
          <StatCard
            icon={<ClipboardCheck className="h-5 w-5 text-green-600" />}
            label="Form Tamamlayan"
            value={stats.completedForms}
            sub={`${pct(stats.completedForms, stats.totalRegisteredUsers)}% tamamladı`}
            color="green"
          />
          <StatCard
            icon={<Clock className="h-5 w-5 text-yellow-600" />}
            label="Bekleyen"
            value={stats.pendingForms}
            sub="Kısmen doldurulmuş"
            color="yellow"
          />
          <StatCard
            icon={<AlertCircle className="h-5 w-5 text-red-500" />}
            label="Başlamamış"
            value={stats.notStartedCount}
            sub={`${pct(stats.notStartedCount, stats.totalRegisteredUsers)}% henüz yok`}
            color="red"
          />
        </div>
      </div>

      {/* Health Stats */}
      <div>
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
          Sağlık Bilgileri <span className="text-xs normal-case font-normal">(form dolduranlar arasında)</span>
        </h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <HealthCard label="Psikolojik Hastalık" value={stats.psychologicalIllnessCount} base={formBase} />
          <HealthCard label="Kronik Hastalık" value={stats.chronicIllnessCount} base={formBase} />
          <HealthCard label="İlaç / Özel Gereksinim" value={stats.medicationCount} base={formBase} />
          <HealthCard label="Kendine Zarar" value={stats.selfHarmCount} base={formBase} />
          <HealthCard label="Bağımlılık Tedavisi" value={stats.addictionTreatedCount} base={formBase} />
          <HealthCard label="Engelli Çalışan" value={stats.disabilityCount} base={formBase} />
          <HealthCard label="Hanede Engelli" value={stats.householdDisabilityCount} base={formBase} />
        </div>
      </div>

      {/* Medications & Special Need Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="text-base">Kullanılan İlaçlar</CardTitle>
                <CardDescription>Çalışanların kullandığı ilaçların listesi (Anonim)</CardDescription>
              </div>
              <Button onClick={exportMedicationsToExcel} variant="outline" size="sm">
                <FileSpreadsheet className="h-4 w-4 mr-1.5" />
                İndir
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {stats.medications && stats.medications.length > 0 ? (
              <div className="max-h-52 overflow-y-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-gray-50">
                      <th className="text-left p-2 font-medium">İlaç Adı</th>
                      <th className="text-left p-2 font-medium">Günlük Doz</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.medications.map((med, i) => (
                      <tr key={i} className="border-b hover:bg-gray-50">
                        <td className="p-2">{med.name}</td>
                        <td className="p-2">{med.dailyDosage}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-400 text-sm text-center py-6">İlaç bilgisi girilmemiş</p>
            )}
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Özel Gereksinim Notları</CardTitle>
            <CardDescription>Çalışanların girdiği özel gereksinim açıklamaları (Anonim)</CardDescription>
          </CardHeader>
          <CardContent>
            {stats.specialNeedNotes && stats.specialNeedNotes.length > 0 ? (
              <div className="max-h-52 overflow-y-auto space-y-2">
                {stats.specialNeedNotes.map((note, i) => (
                  <div key={i} className="p-3 bg-gray-50 rounded-lg text-sm text-gray-700 border border-gray-100">
                    {note}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-400 text-sm text-center py-6">Özel gereksinim notu girilmemiş</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Cinsiyet Dağılımı" description="Çalışanların cinsiyete göre dağılımı" id="gender-chart">
          {genderData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={genderData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={90}
                  dataKey="value"
                >
                  {genderData.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : <EmptyChart />}
        </ChartCard>

        <ChartCard title="Medeni Durum Dağılımı" description="Çalışanların medeni durumuna göre dağılımı" id="marital-chart">
          {maritalStatusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={maritalStatusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={90}
                  dataKey="value"
                >
                  {maritalStatusData.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : <EmptyChart />}
        </ChartCard>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Yaş Dağılımı" description="Çalışanların yaş gruplarına göre dağılımı" id="age-chart">
          {ageData.some(d => d.value > 0) ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={ageData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#3B82F6" radius={[4, 4, 0, 0]} name="Kişi" />
              </BarChart>
            </ResponsiveContainer>
          ) : <EmptyChart />}
        </ChartCard>

        <ChartCard title="Kan Grubu Dağılımı" description="Çalışanların kan gruplarına göre dağılımı" id="blood-chart">
          {bloodTypeData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={bloodTypeData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#EF4444" radius={[4, 4, 0, 0]} name="Kişi" />
              </BarChart>
            </ResponsiveContainer>
          ) : <EmptyChart />}
        </ChartCard>
      </div>

      {/* District chart */}
      <ChartCard
        title="İlçe Dağılımı (İlk 10)"
        description="Çalışanların yaşadığı ilçelere göre dağılımı"
        id="district-chart"
      >
        {districtData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={districtData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" allowDecimals={false} />
              <YAxis dataKey="name" type="category" width={110} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="value" fill="#8B5CF6" radius={[0, 4, 4, 0]} name="Kişi" />
            </BarChart>
          </ResponsiveContainer>
        ) : <EmptyChart />}
      </ChartCard>

    </div>
  )
}

function StatCard({ icon, label, value, sub, color }: {
  icon: React.ReactNode
  label: string
  value: number
  sub: string
  color: string
}) {
  const bg: Record<string, string> = {
    blue: "bg-blue-50 border-blue-100",
    green: "bg-green-50 border-green-100",
    yellow: "bg-yellow-50 border-yellow-100",
    red: "bg-red-50 border-red-100",
  }
  const text: Record<string, string> = {
    blue: "text-blue-700",
    green: "text-green-700",
    yellow: "text-yellow-700",
    red: "text-red-700",
  }
  return (
    <Card className={`border shadow-sm ${bg[color]}`}>
      <CardContent className="pt-5 pb-4">
        <div className="flex items-center gap-2 mb-2">{icon}<span className={`text-sm font-semibold ${text[color]}`}>{label}</span></div>
        <div className={`text-3xl font-bold ${text[color]}`}>{value}</div>
        <p className="text-xs text-gray-500 mt-1">{sub}</p>
      </CardContent>
    </Card>
  )
}

function HealthCard({ label, value, base }: { label: string; value: number; base: number }) {
  const pct = base === 0 ? 0 : Math.round((value / base) * 100)
  return (
    <Card className="border-0 shadow-sm">
      <CardContent className="pt-4 pb-4">
        <p className="text-xs font-medium text-gray-500 mb-1">{label}</p>
        <div className="text-2xl font-bold text-gray-900">{value}</div>
        <div className="mt-2 h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div className="h-full bg-blue-500 rounded-full" style={{ width: `${pct}%` }} />
        </div>
        <p className="text-xs text-gray-400 mt-1">%{pct}</p>
      </CardContent>
    </Card>
  )
}

function ChartCard({ title, description, id, children }: {
  title: string
  description: string
  id: string
  children: React.ReactNode
}) {
  return (
    <Card className="border-0 shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{title}</CardTitle>
        <CardDescription className="text-xs">{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div id={id}>{children}</div>
      </CardContent>
    </Card>
  )
}

function EmptyChart() {
  return (
    <div className="flex items-center justify-center h-48 text-gray-300">
      <div className="text-center">
        <div className="text-3xl mb-2">📊</div>
        <p className="text-sm">Henüz veri yok</p>
      </div>
    </div>
  )
}
