"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RefreshCw, Plus, X } from "lucide-react"

interface User {
  id: string
  username: string
  fullName: string
  role: "admin" | "yönetici" | "user"
  email?: string
  department?: string
  title?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

interface UserManagementProps {
  loading: boolean
}

export default function UserManagement({ loading }: UserManagementProps) {
  const [users, setUsers] = useState<User[]>([])
  const [fetchError, setFetchError] = useState<string | null>(null)
  const [updateError, setUpdateError] = useState<string | null>(null)
  const [updateSuccess, setUpdateSuccess] = useState<string | null>(null)
  const [createError, setCreateError] = useState<string | null>(null)
  const [createSuccess, setCreateSuccess] = useState<string | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newUser, setNewUser] = useState({
    username: "",
    fullName: "",
    role: "user" as "admin" | "yönetici" | "user"
  })

  const fetchUsers = async () => {
    try {
      setFetchError(null)
      const response = await fetch("/api/users")
      if (!response.ok) {
        throw new Error("Kullanıcılar alınırken bir hata oluştu")
      }
      const data = await response.json()
      setUsers(data)
    } catch (error) {
      setFetchError(error instanceof Error ? error.message : "Bir hata oluştu")
    }
  }

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      setUpdateError(null)
      setUpdateSuccess(null)
      
      const response = await fetch("/api/users", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ userId, role: newRole }),
      })

      if (!response.ok) {
        throw new Error("Rol güncellenirken bir hata oluştu")
      }

      setUpdateSuccess("Kullanıcı rolü başarıyla güncellendi")
      fetchUsers()
      
      setTimeout(() => setUpdateSuccess(null), 3000)
    } catch (error) {
      setUpdateError(error instanceof Error ? error.message : "Bir hata oluştu")
    }
  }

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!newUser.username || !newUser.fullName) {
      setCreateError("Tüm alanlar doldurulmalıdır")
      return
    }

    try {
      setCreateError(null)
      setCreateSuccess(null)
      
      const response = await fetch("/api/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newUser),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Kullanıcı oluşturulurken bir hata oluştu")
      }

      setCreateSuccess("Kullanıcı başarıyla oluşturuldu")
      setNewUser({
        username: "",
        fullName: "",
        role: "user"
      })
      setShowCreateForm(false)
      fetchUsers()
      
      setTimeout(() => setCreateSuccess(null), 3000)
    } catch (error) {
      setCreateError(error instanceof Error ? error.message : "Bir hata oluştu")
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const getRoleLabel = (role: string) => {
    switch (role) {
      case "admin":
        return "Admin"
      case "yönetici":
        return "Yönetici"
      case "user":
        return "Çalışan"
      default:
        return role
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <CardTitle>Kullanıcı Yönetimi</CardTitle>
            <CardDescription>
              Kullanıcıların rollerini yönetebilirsiniz
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            <Button
              variant="outline"
              onClick={() => setShowCreateForm(!showCreateForm)}
              disabled={loading}
              className="flex-1 sm:flex-none"
            >
              <Plus className="h-4 w-4 mr-2" />
              Yeni Kullanıcı
            </Button>
            <Button
              variant="outline"
              onClick={fetchUsers}
              disabled={loading}
              className="flex-1 sm:flex-none"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Yenile
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {fetchError && (
          <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm mb-4">
            {fetchError}
          </div>
        )}
        
        {updateError && (
          <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm mb-4">
            {updateError}
          </div>
        )}

        {updateSuccess && (
          <div className="p-3 bg-green-100 border border-green-400 text-green-700 rounded-lg text-sm mb-4">
            {updateSuccess}
          </div>
        )}

        {createError && (
          <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm mb-4">
            {createError}
          </div>
        )}

        {createSuccess && (
          <div className="p-3 bg-green-100 border border-green-400 text-green-700 rounded-lg text-sm mb-4">
            {createSuccess}
          </div>
        )}

        {showCreateForm && (
          <div className="mb-6 p-4 border rounded-lg bg-gray-50">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Yeni Kullanıcı Oluştur</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowCreateForm(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <form onSubmit={handleCreateUser} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Tam Ad *</Label>
                <Input
                  id="fullName"
                  type="text"
                  value={newUser.fullName}
                  onChange={(e) => setNewUser({ ...newUser, fullName: e.target.value })}
                  placeholder="Kullanıcının tam adı"
                  required
                  disabled={loading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="username">Kullanıcı Adı *</Label>
                <Input
                  id="username"
                  type="text"
                  value={newUser.username}
                  onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                  placeholder="Kullanıcı adı"
                  required
                  disabled={loading}
                />
              </div>
              <div className="space-y-2">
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
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Oluşturuluyor..." : "Kullanıcı Oluştur"}
              </Button>
            </form>
          </div>
        )}

        {users.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            Henüz kullanıcı bulunmamaktadır
          </div>
        ) : (
          <div className="space-y-2">
            {users.map((user) => (
              <div
                key={user.id}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border rounded-lg gap-3"
              >
                <div className="flex-1">
                  <div className="font-semibold">{user.fullName}</div>
                  <div className="text-sm text-gray-600">@{user.username}</div>
                </div>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full sm:w-auto">
                  <Select
                    value={user.role}
                    onChange={(e) => handleRoleChange(user.id, e.target.value)}
                    disabled={loading}
                    className="w-full sm:w-32"
                  >
                    <option value="user">Çalışan</option>
                    <option value="yönetici">Yönetici</option>
                    <option value="admin">Admin</option>
                  </Select>
                  <span className="text-sm text-gray-600 w-full sm:w-24">
                    {getRoleLabel(user.role)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
