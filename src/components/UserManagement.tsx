"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RefreshCw, Plus, X, UserCheck, UserX, Search, KeyRound } from "lucide-react"

interface User {
  id: string
  username: string
  name?: string
  fullName: string
  role: "admin" | "yönetici" | "user"
  email?: string
  department?: string
  title?: string
  isActive: boolean
  mustChangePassword?: boolean
  createdAt: string
}

interface UserManagementProps {
  loading: boolean
  currentUser: { id: string; role: string }
}

export default function UserManagement({ loading, currentUser }: UserManagementProps) {
  const [users, setUsers] = useState<User[]>([])
  const [fetchError, setFetchError] = useState<string | null>(null)
  const [actionMessage, setActionMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [search, setSearch] = useState("")
  const [filterActive, setFilterActive] = useState<"all" | "active" | "inactive">("all")
  const [newUser, setNewUser] = useState({
    username: "",
    name: "",
    fullName: "",
    email: "",
    department: "",
    title: "",
    role: "user" as "admin" | "yönetici" | "user"
  })

  const fetchUsers = async () => {
    try {
      setFetchError(null)
      const response = await fetch("/api/users")
      if (!response.ok) throw new Error("Kullanıcılar alınırken bir hata oluştu")
      setUsers(await response.json())
    } catch (error) {
      setFetchError(error instanceof Error ? error.message : "Bir hata oluştu")
    }
  }

  const showMessage = (type: "success" | "error", text: string) => {
    setActionMessage({ type, text })
    setTimeout(() => setActionMessage(null), 3000)
  }

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      const response = await fetch("/api/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, role: newRole }),
      })
      if (!response.ok) throw new Error("Rol güncellenirken bir hata oluştu")
      showMessage("success", "Kullanıcı rolü güncellendi")
      fetchUsers()
    } catch (error) {
      showMessage("error", error instanceof Error ? error.message : "Bir hata oluştu")
    }
  }

  const handleResetPassword = async (userId: string, fullName: string) => {
    if (!confirm(`"${fullName}" kullanıcısının şifresini varsayılan şifreye sıfırlamak istiyor musunuz?\n\nVarsayılan şifre: Mlp*liv1923`)) return
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requesterId: currentUser.id, targetUserId: userId }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || "Şifre sıfırlanırken hata oluştu")
      showMessage("success", data.message || "Şifre sıfırlandı")
      fetchUsers()
    } catch (error) {
      showMessage("error", error instanceof Error ? error.message : "Bir hata oluştu")
    }
  }

  const handleToggleActive = async (userId: string, currentActive: boolean) => {
    try {
      const response = await fetch("/api/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, isActive: !currentActive }),
      })
      if (!response.ok) throw new Error("Durum güncellenirken hata oluştu")
      showMessage("success", currentActive ? "Kullanıcı pasife alındı" : "Kullanıcı aktifleştirildi")
      fetchUsers()
    } catch (error) {
      showMessage("error", error instanceof Error ? error.message : "Bir hata oluştu")
    }
  }

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newUser.username || !newUser.fullName) {
      showMessage("error", "SamAccountName ve DisplayName alanları zorunludur")
      return
    }
    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUser),
      })
      if (!response.ok) {
        const d = await response.json()
        throw new Error(d.error || "Kullanıcı oluşturulurken bir hata oluştu")
      }
      showMessage("success", "Kullanıcı başarıyla oluşturuldu")
      setNewUser({ username: "", name: "", fullName: "", email: "", department: "", title: "", role: "user" })
      setShowCreateForm(false)
      fetchUsers()
    } catch (error) {
      showMessage("error", error instanceof Error ? error.message : "Bir hata oluştu")
    }
  }

  useEffect(() => { fetchUsers() }, [])

  const filteredUsers = users.filter(u => {
    const matchSearch = u.fullName.toLowerCase().includes(search.toLowerCase()) ||
      u.username.toLowerCase().includes(search.toLowerCase()) ||
      (u.email || "").toLowerCase().includes(search.toLowerCase()) ||
      (u.department || "").toLowerCase().includes(search.toLowerCase())
    const matchActive =
      filterActive === "all" ? true :
      filterActive === "active" ? u.isActive : !u.isActive
    return matchSearch && matchActive
  })

  const activeCount = users.filter(u => u.isActive).length
  const inactiveCount = users.filter(u => !u.isActive).length

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Kullanıcı Yönetimi</h2>
          <p className="text-gray-500 text-sm mt-1">Sisteme kayıtlı kullanıcıları yönetin</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowCreateForm(!showCreateForm)} className="gap-2">
            <Plus className="h-4 w-4" />
            Yeni Kullanıcı
          </Button>
          <Button variant="outline" onClick={fetchUsers} disabled={loading} className="gap-2">
            <RefreshCw className="h-4 w-4" />
            Yenile
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <div className="text-2xl font-bold text-gray-900">{users.length}</div>
          <div className="text-sm text-gray-500 mt-1">Toplam</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <div className="text-2xl font-bold text-green-600">{activeCount}</div>
          <div className="text-sm text-gray-500 mt-1">Aktif</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <div className="text-2xl font-bold text-red-500">{inactiveCount}</div>
          <div className="text-sm text-gray-500 mt-1">Pasif</div>
        </div>
      </div>

      {fetchError && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">{fetchError}</div>
      )}
      {actionMessage && (
        <div className={`p-4 rounded-xl text-sm border ${
          actionMessage.type === "success"
            ? "bg-green-50 border-green-200 text-green-700"
            : "bg-red-50 border-red-200 text-red-700"
        }`}>
          {actionMessage.text}
        </div>
      )}

      {/* Create User Form */}
      {showCreateForm && (
        <Card className="border-blue-200 bg-blue-50/30 shadow-md">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-lg">Yeni Kullanıcı Oluştur</CardTitle>
              <button onClick={() => setShowCreateForm(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateUser} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="sam">SamAccountName (Kullanıcı Adı) *</Label>
                  <Input
                    id="sam"
                    value={newUser.username}
                    onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                    placeholder="cemal.kuzudisli"
                    required
                    disabled={loading}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="name">Name (AD Kullanıcı Adı)</Label>
                  <Input
                    id="name"
                    value={newUser.name}
                    onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                    placeholder="cemalkuzudisli"
                    disabled={loading}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="displayName">DisplayName (Tam Ad) *</Label>
                  <Input
                    id="displayName"
                    value={newUser.fullName}
                    onChange={(e) => setNewUser({ ...newUser, fullName: e.target.value })}
                    placeholder="Cemal Kuzudişli"
                    required
                    disabled={loading}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="mail">Mail (E-posta)</Label>
                  <Input
                    id="mail"
                    type="email"
                    value={newUser.email}
                    onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                    placeholder="cemal@hastane.com"
                    disabled={loading}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="dept">Department (Departman)</Label>
                  <Input
                    id="dept"
                    value={newUser.department}
                    onChange={(e) => setNewUser({ ...newUser, department: e.target.value })}
                    placeholder="Biyomedikal Müdürlüğü"
                    disabled={loading}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="title">Title (Ünvan)</Label>
                  <Input
                    id="title"
                    value={newUser.title}
                    onChange={(e) => setNewUser({ ...newUser, title: e.target.value })}
                    placeholder="Müdür Yardımcısı"
                    disabled={loading}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="role">Rol *</Label>
                  <Select
                    id="role"
                    value={newUser.role}
                    onChange={(e) => setNewUser({ ...newUser, role: e.target.value as "admin" | "yönetici" | "user" })}
                    disabled={loading}
                    className="w-full"
                  >
                    <option value="user">Çalışan</option>
                    <option value="yönetici">Yönetici</option>
                    <option value="admin">Admin</option>
                  </Select>
                </div>
              </div>
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Oluşturuluyor..." : "Kullanıcı Oluştur"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Filter bar */}
      <Card className="border-0 shadow-sm">
        <CardContent className="pt-4 pb-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Ad, kullanıcı adı, e-posta, departman ile ara..."
                className="pl-9"
              />
            </div>
            <div className="flex gap-2">
              {(["all", "active", "inactive"] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setFilterActive(f)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    filterActive === f ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {f === "all" ? "Tümü" : f === "active" ? "Aktif" : "Pasif"}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* User list */}
      <Card className="border-0 shadow-sm">
        <CardContent className="pt-4">
          {filteredUsers.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <UserCheck className="h-10 w-10 mx-auto mb-3 text-gray-200" />
              <p className="text-sm">Kullanıcı bulunamadı</p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredUsers.map((user) => (
                <div
                  key={user.id}
                  className={`flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-xl border gap-3 transition-colors ${
                    user.isActive ? "bg-white border-gray-100 hover:border-gray-200" : "bg-gray-50 border-gray-100 opacity-70"
                  }`}
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${
                      user.isActive ? "bg-gradient-to-br from-blue-500 to-indigo-600" : "bg-gray-300"
                    }`}>
                      <span className="text-sm font-bold text-white">
                        {user.fullName?.charAt(0)?.toUpperCase()}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-gray-900 flex items-center gap-2 flex-wrap">
                        {user.fullName}
                        {!user.isActive && (
                          <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">Pasif</span>
                        )}
                      </div>
                      <div className="text-xs text-gray-500">
                        <span className="font-medium">SAM:</span> {user.username}
                        {user.name && <span> · <span className="font-medium">Name:</span> {user.name}</span>}
                      </div>
                      {(user.email || user.department || user.title) && (
                        <div className="text-xs text-gray-400 mt-0.5">
                          {user.email && <span>{user.email}</span>}
                          {user.department && <span> · {user.department}</span>}
                          {user.title && <span> · {user.title}</span>}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <Select
                      value={user.role}
                      onChange={(e) => handleRoleChange(user.id, e.target.value)}
                      disabled={loading}
                      className="w-full sm:w-36 text-sm"
                    >
                      <option value="user">Çalışan</option>
                      <option value="yönetici">Yönetici</option>
                      <option value="admin">Admin</option>
                    </Select>
                    {(user.role === "admin" || user.role === "yönetici") && (
                      <button
                        onClick={() => handleResetPassword(user.id, user.fullName)}
                        disabled={loading}
                        title={`Şifreyi varsayılana sıfırla${user.mustChangePassword ? " (Şifre değiştirilmedi)" : ""}`}
                        className={`p-2 rounded-lg transition-colors flex-shrink-0 ${
                          user.mustChangePassword
                            ? "text-amber-500 hover:bg-amber-50 hover:text-amber-700"
                            : "text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                        }`}
                      >
                        <KeyRound className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      onClick={() => handleToggleActive(user.id, user.isActive)}
                      disabled={loading}
                      title={user.isActive ? "Pasife al" : "Aktifleştir"}
                      className={`p-2 rounded-lg transition-colors flex-shrink-0 ${
                        user.isActive
                          ? "text-red-400 hover:bg-red-50 hover:text-red-600"
                          : "text-green-400 hover:bg-green-50 hover:text-green-600"
                      }`}
                    >
                      {user.isActive ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
