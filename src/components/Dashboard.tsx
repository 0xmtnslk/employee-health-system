"use client"


import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AggregatedMedication, DashboardStats } from "@/types"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LabelList } from "recharts"
import { Button } from "@/components/ui/button"
import { FileSpreadsheet, Users, ClipboardCheck, Clock, AlertCircle, ChevronRight, Image as ImageIcon } from "lucide-react"

interface DashboardProps {
  stats: DashboardStats
  onShowAllMedications: () => void
}

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#F97316', '#84CC16']

function downloadSvgAsPng(containerId: string, fileName: string) {
  const container = document.getElementById(containerId)
  if (!container) return
  const svgEl = container.querySelector("svg")
  if (!svgEl) { alert("Bu bölümde grafik bulunamadı."); return }

  const bbox = svgEl.getBoundingClientRect()
  const w = Math.round(bbox.width) || 600
  const h = Math.round(bbox.height) || 400

  const clone = svgEl.cloneNode(true) as SVGElement
  clone.setAttribute("width", String(w))
  clone.setAttribute("height", String(h))
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg")

  const serialized = new XMLSerializer().serializeToString(clone)
  const svgBlob = new Blob([serialized], { type: "image/svg+xml;charset=utf-8" })
  const url = URL.createObjectURL(svgBlob)

  const scale = 2
  const canvas = document.createElement("canvas")
  canvas.width = w * scale
  canvas.height = h * scale
  const ctx = canvas.getContext("2d")!
  ctx.fillStyle = "#ffffff"
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.scale(scale, scale)

  const img = new Image()
  img.onload = () => {
    ctx.drawImage(img, 0, 0, w, h)
    URL.revokeObjectURL(url)
    const pngUrl = canvas.toDataURL("image/png")
    const a = document.createElement("a")
    a.href = pngUrl
    a.download = `${fileName}.png`
    a.click()
  }
  img.onerror = () => { URL.revokeObjectURL(url); alert("PNG oluşturulurken hata oluştu.") }
  img.src = url
}

function exportMedicationsToCSV(medications: AggregatedMedication[]) {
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

export default function Dashboard({ stats, onShowAllMedications }: DashboardProps) {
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

  const pct = (n: number, d: number) =>
    d === 0 ? "0.0" : ((n / d) * 100).toFixed(1)

  const visibleMeds = (stats.medications || []).slice(0, 5)
  const totalMedCount = (stats.medications || []).length

  return (
    <div className="space-y-6">

      {/* Form Status Cards */}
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
                <CardDescription>Aynı ilaçlar toplanarak gösterilir (Anonim)</CardDescription>
              </div>
              <Button
                onClick={() => exportMedicationsToCSV(stats.medications || [])}
                variant="outline"
                size="sm"
              >
                <FileSpreadsheet className="h-4 w-4 mr-1.5" />
                CSV
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {visibleMeds.length > 0 ? (
              <>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-gray-50">
                      <th className="text-left p-2 font-medium">İlaç Adı</th>
                      <th className="text-right p-2 font-medium">Toplam Doz</th>
                      <th className="text-right p-2 font-medium">Kişi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleMeds.map((med, i) => (
                      <tr key={i} className="border-b hover:bg-gray-50">
                        <td className="p-2">{med.name}</td>
                        <td className="p-2 text-right">{med.totalDosage}</td>
                        <td className="p-2 text-right text-gray-500">{med.userCount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {totalMedCount > 5 && (
                  <button
                    onClick={onShowAllMedications}
                    className="mt-3 w-full flex items-center justify-center gap-1 text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg py-2 transition-colors"
                  >
                    Tüm {totalMedCount} ilacı gör
                    <ChevronRight className="h-4 w-4" />
                  </button>
                )}
              </>
            ) : (
              <p className="text-gray-400 text-sm text-center py-6">İlaç bilgisi girilmemiş</p>
            )}
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Özel Gereksinim Notları</CardTitle>
            <CardDescription>Çalışanların girdiği açıklamalar (Anonim)</CardDescription>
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
        <ChartCard title="Cinsiyet Dağılımı" description="Çalışanların cinsiyete göre dağılımı" id="gender-chart" fileName="cinsiyet_dagilimi">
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

        <ChartCard title="Medeni Durum Dağılımı" description="Çalışanların medeni durumuna göre dağılımı" id="marital-chart" fileName="medeni_durum_dagilimi">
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
        <ChartCard title="Yaş Dağılımı" description="Çalışanların yaş gruplarına göre dağılımı" id="age-chart" fileName="yas_dagilimi">
          {ageData.some(d => d.value > 0) ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={ageData} margin={{ top: 18, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="value" radius={[4, 4, 0, 0]} name="Kişi">
                  {ageData.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                  <LabelList dataKey="value" position="top" style={{ fontSize: 12, fill: "#374151", fontWeight: 600 }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <EmptyChart />}
        </ChartCard>

        <ChartCard title="Kan Grubu Dağılımı" description="Çalışanların kan gruplarına göre dağılımı" id="blood-chart" fileName="kan_grubu_dagilimi">
          {bloodTypeData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={bloodTypeData} margin={{ top: 18, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="value" radius={[4, 4, 0, 0]} name="Kişi">
                  {bloodTypeData.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                  <LabelList dataKey="value" position="top" style={{ fontSize: 12, fill: "#374151", fontWeight: 600 }} />
                </Bar>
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
        fileName="ilce_dagilimi"
      >
        {districtData.length > 0 ? (
          <ResponsiveContainer width="100%" height={Math.max(280, districtData.length * 42)}>
            <BarChart data={districtData} layout="vertical" margin={{ top: 4, right: 48, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
              <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} name="Kişi">
                {districtData.map((_, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
                <LabelList
                  dataKey="value"
                  position="right"
                  style={{ fontSize: 12, fill: "#374151", fontWeight: 600 }}
                />
              </Bar>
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

function ChartCard({ title, description, id, fileName, children }: {
  title: string
  description: string
  id: string
  fileName: string
  children: React.ReactNode
}) {
  return (
    <Card className="border-0 shadow-sm">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-base">{title}</CardTitle>
            <CardDescription className="text-xs">{description}</CardDescription>
          </div>
          <button
            onClick={() => downloadSvgAsPng(id, fileName)}
            title="PNG olarak indir"
            className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-md px-2 py-1 transition-colors ml-2 shrink-0"
          >
            <ImageIcon className="h-3.5 w-3.5" />
            PNG
          </button>
        </div>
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
