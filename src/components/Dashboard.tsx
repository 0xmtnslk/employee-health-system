"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DashboardStats } from "@/types"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import { Button } from "@/components/ui/button"
import { Download, FileSpreadsheet } from "lucide-react"

interface DashboardProps {
  stats: DashboardStats
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D']

export default function Dashboard({ stats }: DashboardProps) {
  const maritalStatusData = Object.entries(stats.maritalStatusDistribution).map(([name, value]) => ({
    name,
    value
  }))

  const genderData = Object.entries(stats.genderDistribution).map(([name, value]) => ({
    name,
    value
  }))

  const ageData = Object.entries(stats.ageDistribution).map(([name, value]) => ({
    name,
    value
  }))

  const districtData = Object.entries(stats.districtDistribution)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 10)

  const exportMedicationsToExcel = () => {
    if (!stats.medications || stats.medications.length === 0) {
      alert("İlaç listesi boş")
      return
    }

    // Create CSV content
    const headers = "İlaç Adı,Günlük Doz\n"
    const rows = stats.medications.map(med => `${med.name},${med.dailyDosage}`).join("\n")
    const csvContent = headers + rows

    // Create and download file
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = "ilaclar_anonim.csv"
    link.click()
  }

  const downloadChartAsPNG = (chartId: string, chartName: string) => {
    const chartElement = document.getElementById(chartId)
    if (!chartElement) return

    // Using canvas to capture the chart
    // Note: This is a simplified approach. In production, you might want to use html2canvas or similar library
    const svgElement = chartElement.querySelector("svg")
    if (!svgElement) return

    const svgData = new XMLSerializer().serializeToString(svgElement)
    const canvas = document.createElement("canvas")
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const img = new Image()
    const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" })
    const url = URL.createObjectURL(svgBlob)

    img.onload = () => {
      canvas.width = img.width * 2
      canvas.height = img.height * 2
      ctx.scale(2, 2)
      ctx.drawImage(img, 0, 0)
      URL.revokeObjectURL(url)

      const pngUrl = canvas.toDataURL("image/png")
      const downloadLink = document.createElement("a")
      downloadLink.href = pngUrl
      downloadLink.download = `${chartName}.png`
      downloadLink.click()
    }

    img.src = url
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Toplam Çalışan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalEmployees}</div>
            <p className="text-xs text-muted-foreground">
              {stats.completedForms} tamamlanmış form
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Psikolojik Hastalık</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.psychologicalIllnessCount}</div>
            <p className="text-xs text-muted-foreground">
              {((stats.psychologicalIllnessCount / stats.totalEmployees) * 100).toFixed(1)}% oranında
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Kronik Hastalık</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.chronicIllnessCount}</div>
            <p className="text-xs text-muted-foreground">
              {((stats.chronicIllnessCount / stats.totalEmployees) * 100).toFixed(1)}% oranında
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">İlaç Kullanımı</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.medicationCount}</div>
            <p className="text-xs text-muted-foreground">
              {((stats.medicationCount / stats.totalEmployees) * 100).toFixed(1)}% oranında
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Kendine Zarar</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.selfHarmCount}</div>
            <p className="text-xs text-muted-foreground">
              {((stats.selfHarmCount / stats.totalEmployees) * 100).toFixed(1)}% oranında
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Bağımlılık Tedavisi</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.addictionTreatedCount}</div>
            <p className="text-xs text-muted-foreground">
              {((stats.addictionTreatedCount / stats.totalEmployees) * 100).toFixed(1)}% oranında
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Engelli Çalışan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.disabilityCount}</div>
            <p className="text-xs text-muted-foreground">
              {((stats.disabilityCount / stats.totalEmployees) * 100).toFixed(1)}% oranında
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Hane Engelli</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.householdDisabilityCount}</div>
            <p className="text-xs text-muted-foreground">
              {((stats.householdDisabilityCount / stats.totalEmployees) * 100).toFixed(1)}% oranında
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Medications List */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Kullanılan İlaçlar</CardTitle>
              <CardDescription>Çalışanların kullandığı ilaçların listesi (Anonim)</CardDescription>
            </div>
            <Button onClick={exportMedicationsToExcel} variant="outline">
              <FileSpreadsheet className="h-4 w-4 mr-2" />
              Excel İndir
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {stats.medications && stats.medications.length > 0 ? (
            <div className="max-h-64 overflow-y-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">İlaç Adı</th>
                    <th className="text-left p-2">Günlük Doz</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.medications.map((med, index) => (
                    <tr key={index} className="border-b">
                      <td className="p-2">{med.name}</td>
                      <td className="p-2">{med.dailyDosage}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">İlaç bilgisi bulunmamaktadır</p>
          )}
        </CardContent>
      </Card>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Medeni Durum Dağılımı</CardTitle>
                <CardDescription>Çalışanların medeni durumlarına göre dağılım</CardDescription>
              </div>
              <Button onClick={() => downloadChartAsPNG("marital-chart", "medeni-durum-dagilimi")} variant="outline" size="sm">
                <Download className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div id="marital-chart">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={maritalStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {maritalStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Cinsiyet Dağılımı</CardTitle>
                <CardDescription>Çalışanların cinsiyetlerine göre dağılım</CardDescription>
              </div>
              <Button onClick={() => downloadChartAsPNG("gender-chart", "cinsiyet-dagilimi")} variant="outline" size="sm">
                <Download className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div id="gender-chart">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={genderData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {genderData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Yaş Dağılımı</CardTitle>
                <CardDescription>Çalışanların yaş gruplarına göre dağılım</CardDescription>
              </div>
              <Button onClick={() => downloadChartAsPNG("age-chart", "yas-dagilimi")} variant="outline" size="sm">
                <Download className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div id="age-chart">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={ageData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>İlçe Dağılımı (İlk 10)</CardTitle>
                <CardDescription>Çalışanların yaşadığı ilçelere göre dağılım</CardDescription>
              </div>
              <Button onClick={() => downloadChartAsPNG("district-chart", "ilce-dagilimi")} variant="outline" size="sm">
                <Download className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div id="district-chart">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={districtData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={100} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
