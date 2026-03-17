"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { CheckCircle2, Clock, Play, RefreshCw, Edit2, Archive, Search, Users } from "lucide-react"

interface EmployeeEntry {
  id: string | null
  userId?: string | null
  username?: string
  fullName: string
  employeeSectionComplete: boolean
  adminSectionComplete: boolean
  isArchived: boolean
  hasRecord?: boolean
  createdAt: string | null
  updatedAt: string | null
}

interface AdminDashboardProps {
  onSelectEmployee: (employeeId: string, startFromEmployeeSection: boolean) => void
  onStartForUser?: (userId: string, fullName: string) => void
  loading: boolean
}

export default function AdminDashboard({ onSelectEmployee, onStartForUser, loading }: AdminDashboardProps) {
  const [data, setData] = useState<{
    employeeSectionComplete: EmployeeEntry[]
    notStarted: EmployeeEntry[]
    completed: EmployeeEntry[]
  } | null>(null)
  const [fetchError, setFetchError] = useState<string | null>(null)

  const [searchSection1, setSearchSection1] = useState("")
  const [searchSection2, setSearchSection2] = useState("")
  const [searchSection3, setSearchSection3] = useState("")

  const fetch = async () => {
    try {
      setFetchError(null)
      const res = await window.fetch("/api/employees/by-status")
      if (!res.ok) throw new Error("Veri alınamadı")
      setData(await res.json())
    } catch (error) {
      setFetchError(error instanceof Error ? error.message : "Bir hata oluştu")
    }
  }

  const handleArchive = async (employeeId: string) => {
    if (!confirm("Bu çalışanı arşivlemek istediğinize emin misiniz?")) return
    try {
      const res = await window.fetch(`/api/employees/${employeeId}/archive`, { method: "PATCH" })
      if (res.ok) {
        alert("Çalışan başarıyla arşivlendi")
        fetch()
      } else {
        alert("Arşivleme başarısız")
      }
    } catch {
      alert("Bir hata oluştu")
    }
  }

  useEffect(() => { fetch() }, [])

  const filter = (list: EmployeeEntry[], search: string) =>
    list.filter(e =>
      e.fullName.toLowerCase().includes(search.toLowerCase()) ||
      (e.username || "").toLowerCase().includes(search.toLowerCase())
    )

  const totalCount = data
    ? data.employeeSectionComplete.length + data.notStarted.length + data.completed.length
    : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Çalışan Formları</h2>
          <p className="text-gray-500 text-sm mt-1">Form durumlarını yönetin ve takip edin</p>
        </div>
        <Button variant="outline" onClick={fetch} disabled={loading} className="gap-2">
          <RefreshCw className="h-4 w-4" />
          Yenile
        </Button>
      </div>

      {/* Summary stats */}
      {data && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard value={totalCount} label="Toplam" color="blue" />
          <StatCard value={data.employeeSectionComplete.length} label="Çalışan bölümü dolu" color="yellow" />
          <StatCard value={data.notStarted.length} label="Başlamamış" color="red" />
          <StatCard value={data.completed.length} label="Tamamlanmış" color="green" />
        </div>
      )}

      {fetchError && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">{fetchError}</div>
      )}

      {!data ? (
        <div className="text-center py-16 text-gray-500">
          <RefreshCw className="h-8 w-8 mx-auto mb-3 animate-spin text-gray-300" />
          Yükleniyor...
        </div>
      ) : (
        <div className="space-y-5">

          {/* Section 1: Employee section complete, awaiting admin */}
          <SectionCard
            title="Çalışan Bilgileri Doldurulmuş"
            description="Çalışan kendi bölümünü tamamladı. Yönetici/Psikolog bölümünü doldurmak için Başla'ya tıklayın."
            icon={<CheckCircle2 className="h-5 w-5 text-yellow-600" />}
            count={data.employeeSectionComplete.length}
            search={searchSection1}
            onSearch={setSearchSection1}
            badgeColor="yellow"
          >
            {filter(data.employeeSectionComplete, searchSection1).length === 0 ? (
              <EmptyState text={searchSection1 ? "Arama sonucu bulunamadı" : "Bu kategoride çalışan yok"} />
            ) : (
              filter(data.employeeSectionComplete, searchSection1).map((emp) => (
                <EmployeeRow
                  key={emp.id}
                  emp={emp}
                  actions={
                    !emp.adminSectionComplete ? (
                      <Button onClick={() => onSelectEmployee(emp.id!, false)} size="sm" className="gap-1.5">
                        <Play className="h-3.5 w-3.5" />
                        Başla
                      </Button>
                    ) : null
                  }
                />
              ))
            )}
          </SectionCard>

          {/* Section 2: Not started */}
          <SectionCard
            title="Henüz Başlamamış"
            description="Bu kullanıcılar hiç form doldurmamış. Doldurmaya Başla ile formlarını açabilirsiniz."
            icon={<Clock className="h-5 w-5 text-red-500" />}
            count={data.notStarted.length}
            search={searchSection2}
            onSearch={setSearchSection2}
            badgeColor="red"
          >
            {filter(data.notStarted, searchSection2).length === 0 ? (
              <EmptyState text={searchSection2 ? "Arama sonucu bulunamadı" : "Tüm kullanıcılar form doldurmaya başlamış"} />
            ) : (
              filter(data.notStarted, searchSection2).map((emp, i) => (
                <EmployeeRow
                  key={emp.userId || i}
                  emp={emp}
                  actions={
                    onStartForUser && emp.userId ? (
                      <Button
                        onClick={() => onStartForUser(emp.userId!, emp.fullName)}
                        size="sm"
                        variant="outline"
                        className="gap-1.5"
                      >
                        <Play className="h-3.5 w-3.5" />
                        Doldurmaya Başla
                      </Button>
                    ) : null
                  }
                />
              ))
            )}
          </SectionCard>

          {/* Section 3: Completed */}
          <SectionCard
            title="Tamamlanmış Formlar"
            description="Her iki bölümü de tamamlanmış formlar. Düzenlemek için Düzenle'ye tıklayın."
            icon={<CheckCircle2 className="h-5 w-5 text-green-600" />}
            count={data.completed.length}
            search={searchSection3}
            onSearch={setSearchSection3}
            badgeColor="green"
          >
            {filter(data.completed, searchSection3).length === 0 ? (
              <EmptyState text={searchSection3 ? "Arama sonucu bulunamadı" : "Henüz tamamlanmış form yok"} />
            ) : (
              filter(data.completed, searchSection3).map((emp) => (
                <EmployeeRow
                  key={emp.id}
                  emp={emp}
                  actions={
                    <div className="flex gap-2">
                      <Button
                        onClick={() => onSelectEmployee(emp.id!, false)}
                        size="sm"
                        variant="outline"
                        className="gap-1.5"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                        Düzenle
                      </Button>
                      <Button
                        onClick={() => handleArchive(emp.id!)}
                        size="sm"
                        variant="destructive"
                        className="gap-1.5"
                      >
                        <Archive className="h-3.5 w-3.5" />
                        Arşivle
                      </Button>
                    </div>
                  }
                />
              ))
            )}
          </SectionCard>

        </div>
      )}
    </div>
  )
}

function StatCard({ value, label, color }: { value: number; label: string; color: string }) {
  const colorMap: Record<string, string> = {
    blue: "text-blue-600 bg-blue-50 border-blue-100",
    yellow: "text-yellow-600 bg-yellow-50 border-yellow-100",
    red: "text-red-600 bg-red-50 border-red-100",
    green: "text-green-600 bg-green-50 border-green-100",
  }
  return (
    <div className={`rounded-xl border p-4 ${colorMap[color]}`}>
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-xs font-medium mt-1 opacity-80">{label}</div>
    </div>
  )
}

function SectionCard({
  title, description, icon, count, search, onSearch, badgeColor, children
}: {
  title: string
  description: string
  icon: React.ReactNode
  count: number
  search: string
  onSearch: (v: string) => void
  badgeColor: string
  children: React.ReactNode
}) {
  const badgeMap: Record<string, string> = {
    yellow: "bg-yellow-100 text-yellow-700",
    red: "bg-red-100 text-red-600",
    green: "bg-green-100 text-green-700",
  }
  return (
    <Card className="border-0 shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {icon}
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                {title}
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${badgeMap[badgeColor]}`}>
                  {count}
                </span>
              </CardTitle>
              <CardDescription className="text-xs mt-0.5">{description}</CardDescription>
            </div>
          </div>
          <div className="relative sm:w-56">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
            <Input
              value={search}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="Ara..."
              className="pl-8 h-8 text-sm"
            />
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-2">{children}</div>
      </CardContent>
    </Card>
  )
}

function EmployeeRow({ emp, actions }: { emp: EmployeeEntry; actions: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors gap-3">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center flex-shrink-0">
          <span className="text-xs font-bold text-white">
            {emp.fullName?.charAt(0)?.toUpperCase()}
          </span>
        </div>
        <div className="min-w-0">
          <div className="font-medium text-gray-900 text-sm truncate">{emp.fullName}</div>
          {emp.username && <div className="text-xs text-gray-400">@{emp.username}</div>}
          <div className="flex gap-3 mt-0.5">
            <StatusBadge done={emp.employeeSectionComplete} label="Çalışan" />
            <StatusBadge done={emp.adminSectionComplete} label="Yönetici" />
          </div>
        </div>
      </div>
      <div className="flex-shrink-0 w-full sm:w-auto">{actions}</div>
    </div>
  )
}

function StatusBadge({ done, label }: { done: boolean; label: string }) {
  return (
    <span className={`text-xs flex items-center gap-1 ${done ? "text-green-600" : "text-gray-400"}`}>
      {done ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
      {label}
    </span>
  )
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="text-center py-8 text-gray-400">
      <Users className="h-8 w-8 mx-auto mb-2 text-gray-200" />
      <p className="text-sm">{text}</p>
    </div>
  )
}
