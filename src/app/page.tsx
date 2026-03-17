"use client"

import { useState, useEffect } from "react"
import LoginForm from "@/components/LoginForm"
import ChangePasswordModal from "@/components/ChangePasswordModal"
import EmployeeForm from "@/components/EmployeeForm"
import Dashboard from "@/components/Dashboard"
import MedicationsPage from "@/components/MedicationsPage"
import AdminDashboard from "@/components/AdminDashboard"
import CSVUpload from "@/components/CSVUpload"
import EmployeeList from "@/components/EmployeeList"
import UserManagement from "@/components/UserManagement"
import UserProfile from "@/components/UserProfile"
import Sidebar from "@/components/Sidebar"
import { DashboardStats, User } from "@/types"

type ActiveTab = "form" | "dashboard" | "employees" | "users" | "csv" | "profile"

export default function Home() {
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [activeTab, setActiveTab] = useState<ActiveTab>("form")
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [showMedicationsPage, setShowMedicationsPage] = useState(false)
  const [loading, setLoading] = useState(false)
  const [loginError, setLoginError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [formSuccess, setFormSuccess] = useState<string | null>(null)
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null)
  const [selectedEmployeeData, setSelectedEmployeeData] = useState<any>(null)
  const [startFromEmployeeSection, setStartFromEmployeeSection] = useState(false)
  const [userOwnEmployeeId, setUserOwnEmployeeId] = useState<string | null>(null)
  const [loginNeedsPassword, setLoginNeedsPassword] = useState(false)
  const [mustChangePassword, setMustChangePassword] = useState(false)
  const [userOwnEmployeeData, setUserOwnEmployeeData] = useState<any>(null)

  useEffect(() => {
    const savedUser = localStorage.getItem("currentUser")
    if (savedUser) {
      const user = JSON.parse(savedUser)
      setCurrentUser(user)
      fetchUserEmployee(user.id)
      if (user.role === "admin" || user.role === "yönetici") {
        setActiveTab("dashboard")
      }
    }
  }, [])

  const fetchUserEmployee = async (userId: string) => {
    try {
      const res = await fetch(`/api/employees/by-user?userId=${userId}`)
      if (!res.ok) return
      const data = await res.json()
      if (data && data.id) {
        setUserOwnEmployeeId(data.id)
        setUserOwnEmployeeData(data)
        setSelectedEmployeeData(data)
        setSelectedEmployeeId(data.id)
      }
    } catch {
      // silent fail, just show empty form
    }
  }

  const handleLogin = async (username: string, password?: string) => {
    setLoading(true)
    setLoginError(null)
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, ...(password ? { password } : {}) }),
      })
      const data = await response.json()
      if (data.needsPassword) {
        setLoginNeedsPassword(true)
        setLoading(false)
        return
      }
      if (response.ok) {
        setCurrentUser(data.user)
        localStorage.setItem("currentUser", JSON.stringify(data.user))
        const isAdminRole = data.user.role === "admin" || data.user.role === "yönetici"
        setActiveTab(isAdminRole ? "dashboard" : "form")
        fetchUserEmployee(data.user.id)
        if (data.mustChangePassword) {
          setMustChangePassword(true)
        }
      } else {
        setLoginError(data.error || "Giriş başarısız")
      }
    } catch {
      setLoginError("Giriş sırasında bir hata oluştu")
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    setCurrentUser(null)
    localStorage.removeItem("currentUser")
    setActiveTab("form")
    setSelectedEmployeeId(null)
    setSelectedEmployeeData(null)
    setUserOwnEmployeeId(null)
    setUserOwnEmployeeData(null)
    setLoginNeedsPassword(false)
    setMustChangePassword(false)
  }

  const fetchStats = async () => {
    try {
      const response = await fetch("/api/stats")
      const data = await response.json()
      setStats(data)
    } catch {
      console.error("Error fetching stats")
    }
  }

  useEffect(() => {
    if (activeTab === "dashboard" && canViewAdminSection) {
      fetchStats()
    }
  }, [activeTab])

  const handleFormSubmit = async (data: any) => {
    setLoading(true)
    setFormError(null)
    setFormSuccess(null)
    try {
      const payload = {
        ...data,
        userId: data.userId || currentUser?.id,
        adminSectionComplete: canViewAdminSection,
      }
      const response = await fetch("/api/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (response.ok) {
        const created = await response.json()
        setFormSuccess("Form başarıyla kaydedildi!")
        // Update own employee ID and data for subsequent edits
        if (created.id) {
          setUserOwnEmployeeId(created.id)
          setUserOwnEmployeeData(created)
          setSelectedEmployeeId(created.id)
          setSelectedEmployeeData(created)
        }
        setTimeout(() => setFormSuccess(null), 3000)
      } else {
        const errorData = await response.json()
        setFormError(errorData.error || "Form gönderilirken bir hata oluştu")
        setTimeout(() => setFormError(null), 5000)
      }
    } catch {
      setFormError("Form gönderilirken bir hata oluştu")
      setTimeout(() => setFormError(null), 5000)
    } finally {
      setLoading(false)
    }
  }

  const handleCSVUpload = async (users: any[]) => {
    setLoading(true)
    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ users }),
      })
      const data = await response.json()
      if (response.ok) {
        alert(data.message)
      } else {
        alert("Kullanıcılar yüklenirken bir hata oluştu")
      }
    } catch {
      alert("Kullanıcılar yüklenirken bir hata oluştu")
    } finally {
      setLoading(false)
    }
  }

  const handleSelectEmployee = async (employeeId: string, startFromEmployee: boolean = false) => {
    setLoading(true)
    setStartFromEmployeeSection(startFromEmployee)
    try {
      const response = await fetch(`/api/employees/${employeeId}`)
      if (response.ok) {
        const data = await response.json()
        setSelectedEmployeeData(data)
        setSelectedEmployeeId(employeeId)
        setActiveTab("form")
      } else {
        alert("Çalışan bilgileri alınırken bir hata oluştu")
      }
    } catch {
      alert("Çalışan bilgileri alınırken bir hata oluştu")
    } finally {
      setLoading(false)
    }
  }

  const handleStartForUser = (userId: string, fullName: string) => {
    // Pre-fill the form with user's name and their userId, start fresh form
    setSelectedEmployeeId(null)
    setSelectedEmployeeData({ fullName, _prefilledUserId: userId })
    setStartFromEmployeeSection(false)
    setActiveTab("form")
  }

  const handleEmployeeUpdate = async (data: any) => {
    setLoading(true)
    try {
      const payload = {
        ...data,
        // Admin/yönetici kaydettiğinde admin bölümünü tamamlanmış işaretle
        // Normal kullanıcı kendi formunu güncellerken mevcut değeri koru
        adminSectionComplete: canViewAdminSection
          ? true
          : (selectedEmployeeData?.adminSectionComplete ?? false),
        employeeSectionComplete: selectedEmployeeData?.employeeSectionComplete ?? true,
      }
      const response = await fetch(`/api/employees/${selectedEmployeeId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (response.ok) {
        setFormSuccess("Çalışan bilgileri başarıyla güncellendi!")
        setTimeout(() => {
          setFormSuccess(null)
          setSelectedEmployeeId(null)
          setSelectedEmployeeData(null)
        }, 2000)
      } else {
        setFormError("Çalışan bilgileri güncellenirken bir hata oluştu")
        setTimeout(() => setFormError(null), 5000)
      }
    } catch {
      setFormError("Çalışan bilgileri güncellenirken bir hata oluştu")
      setTimeout(() => setFormError(null), 5000)
    } finally {
      setLoading(false)
    }
  }

  const canViewAdminSection = currentUser?.role === "admin" || currentUser?.role === "yönetici"
  const canManageUsers = currentUser?.role === "admin"
  const isUser = currentUser?.role === "user"

  if (!currentUser) {
    return (
      <LoginForm
        onLogin={handleLogin}
        needsPassword={loginNeedsPassword}
        onResetStep={() => setLoginNeedsPassword(false)}
        loading={loading}
        error={loginError}
      />
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {mustChangePassword && currentUser && (
        <ChangePasswordModal
          userId={currentUser.id}
          isMandatory={true}
          onSuccess={() => {
            setMustChangePassword(false)
            setCurrentUser({ ...currentUser, mustChangePassword: false })
            localStorage.setItem("currentUser", JSON.stringify({ ...currentUser, mustChangePassword: false }))
          }}
        />
      )}
      <Sidebar
        activeTab={activeTab}
        onTabChange={(tab) => {
          if (isUser && (tab === "dashboard" || tab === "employees" || tab === "users" || tab === "csv")) {
            return
          }
          setActiveTab(tab)
          setShowMedicationsPage(false)
          // When going to form tab, restore the user's own form if available
          if (tab === "form") {
            if (userOwnEmployeeId && userOwnEmployeeData) {
              setSelectedEmployeeId(userOwnEmployeeId)
              setSelectedEmployeeData(userOwnEmployeeData)
            } else {
              setSelectedEmployeeId(null)
              setSelectedEmployeeData(null)
            }
          } else {
            if (selectedEmployeeId !== userOwnEmployeeId) {
              setSelectedEmployeeId(null)
              setSelectedEmployeeData(null)
            }
          }
        }}
        currentUser={currentUser}
        onLogout={handleLogout}
        canViewAdminSection={canViewAdminSection}
        canManageUsers={canManageUsers}
      />

      {/* Main Content */}
      <main className="lg:ml-64 p-4 lg:p-8 pt-20 lg:pt-8 min-h-screen">
        <div className="max-w-7xl mx-auto">

          {/* Form Tab */}
          {activeTab === "form" && (
            <div>
              {formError && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
                  {formError}
                </div>
              )}
              {formSuccess && (
                <div className="mb-4 p-4 bg-green-50 border border-green-200 text-green-700 rounded-xl text-sm">
                  {formSuccess}
                </div>
              )}

              {/* Admin/Yönetici editing a DIFFERENT employee's form (not their own) */}
              {!isUser && selectedEmployeeData && selectedEmployeeData._prefilledUserId ? (
                <div>
                  <div className="mb-6">
                    <button
                      onClick={() => { setSelectedEmployeeId(null); setSelectedEmployeeData(userOwnEmployeeId ? selectedEmployeeData : null); setActiveTab("employees") }}
                      className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium text-sm"
                    >
                      ← Listeye Dön
                    </button>
                  </div>
                  <EmployeeForm
                    onSubmit={(data) => {
                      const prefilledUserId = selectedEmployeeData._prefilledUserId
                      setSelectedEmployeeData(null)
                      setSelectedEmployeeId(null)
                      handleFormSubmit({ ...data, userId: prefilledUserId })
                    }}
                    initialData={{ fullName: selectedEmployeeData.fullName }}
                    showAdminSection={canViewAdminSection}
                    showEmployeeSection={true}
                    isUser={false}
                  />
                </div>
              ) : !isUser && selectedEmployeeId && selectedEmployeeId !== userOwnEmployeeId ? (
                /* Admin/Yönetici editing a different employee (selected from list) */
                <div>
                  <div className="mb-6">
                    <button
                      onClick={() => { setSelectedEmployeeId(null); setSelectedEmployeeData(null); setActiveTab("employees") }}
                      className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium text-sm"
                    >
                      ← Listeye Dön
                    </button>
                  </div>
                  <EmployeeForm
                    onSubmit={handleEmployeeUpdate}
                    initialData={selectedEmployeeData}
                    showAdminSection={canViewAdminSection}
                    showEmployeeSection={!startFromEmployeeSection}
                    isUser={false}
                  />
                </div>
              ) : userOwnEmployeeId && selectedEmployeeData && !selectedEmployeeData._prefilledUserId ? (
                /* User (or admin) viewing their OWN pre-filled form */
                <div>
                  {isUser && (
                    <div className="mb-4 p-3 bg-blue-50 border border-blue-100 rounded-xl text-sm text-blue-700">
                      Daha önce doldurduğunuz form görüntülenmektedir. Değişiklik yapıp yeniden kaydedebilirsiniz.
                    </div>
                  )}
                  <EmployeeForm
                    onSubmit={handleEmployeeUpdate}
                    initialData={selectedEmployeeData}
                    showAdminSection={canViewAdminSection}
                    showEmployeeSection={true}
                    isUser={isUser}
                  />
                </div>
              ) : (
                /* Empty form – user hasn't filled anything yet */
                <EmployeeForm
                  onSubmit={handleFormSubmit}
                  showAdminSection={canViewAdminSection}
                  showEmployeeSection={true}
                  isUser={isUser}
                />
              )}
            </div>
          )}

          {/* Dashboard / Stats Tab - Admin & Yönetici only */}
          {activeTab === "dashboard" && canViewAdminSection && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">İstatistikler</h2>
                  <p className="text-gray-500 text-sm mt-1">Psikososyal risk analizi verileri</p>
                </div>
                <button
                  onClick={fetchStats}
                  className="px-4 py-2 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700 shadow-sm"
                >
                  Yenile
                </button>
              </div>
              {stats && showMedicationsPage ? (
                <MedicationsPage
                  medications={stats.medications || []}
                  onBack={() => setShowMedicationsPage(false)}
                />
              ) : stats ? (
                <Dashboard
                  stats={stats}
                  onShowAllMedications={() => setShowMedicationsPage(true)}
                />
              ) : (
                <div className="text-center py-16 text-gray-500">
                  <div className="text-4xl mb-3">📊</div>
                  İstatistikler yükleniyor...
                </div>
              )}
            </div>
          )}

          {/* Employees Tab - Admin & Yönetici only */}
          {activeTab === "employees" && canViewAdminSection && (
            <AdminDashboard
              onSelectEmployee={handleSelectEmployee}
              onStartForUser={handleStartForUser}
              loading={loading}
            />
          )}

          {/* Users Tab - Admin only */}
          {activeTab === "users" && canManageUsers && (
            <UserManagement loading={loading} currentUser={currentUser} />
          )}

          {/* CSV Upload Tab - Admin only */}
          {activeTab === "csv" && canManageUsers && (
            <CSVUpload onUpload={handleCSVUpload} loading={loading} />
          )}

          {/* Profile Tab - All users */}
          {activeTab === "profile" && (
            <div>
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Profilim</h2>
                <p className="text-gray-500 text-sm mt-1">Hesap ve profil bilgileriniz</p>
              </div>
              <UserProfile user={currentUser} />
            </div>
          )}

        </div>
      </main>
    </div>
  )
}
