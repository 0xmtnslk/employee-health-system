"use client"

import { useState } from "react"
import { User } from "@/types"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Mail, Building2, Briefcase, AtSign, Shield, Tag, User as UserIcon, KeyRound } from "lucide-react"
import ChangePasswordModal from "@/components/ChangePasswordModal"

interface UserProfileProps {
  user: User
}

const roleLabel: Record<string, { label: string; color: string; description: string }> = {
  admin: { label: "Admin", color: "bg-red-100 text-red-700 border-red-200", description: "Tüm sistem yöneticisi" },
  "yönetici": { label: "Yönetici", color: "bg-purple-100 text-purple-700 border-purple-200", description: "Psikolog / Yönetici" },
  user: { label: "Çalışan", color: "bg-green-100 text-green-700 border-green-200", description: "Standart kullanıcı" },
}

export default function UserProfile({ user }: UserProfileProps) {
  const role = roleLabel[user.role] || { label: user.role, color: "bg-gray-100 text-gray-700 border-gray-200", description: "" }
  const [showChangePassword, setShowChangePassword] = useState(false)
  const needsPassword = user.role === "admin" || user.role === "yönetici"

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header card */}
      <Card className="border-0 shadow-md overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-blue-600 to-indigo-700" />
        <CardContent className="pt-0 pb-6 px-6">
          <div className="-mt-12 flex items-end gap-4">
            <div className="w-20 h-20 bg-white rounded-2xl shadow-lg border-4 border-white flex items-center justify-center">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                <span className="text-2xl font-bold text-white">
                  {user.fullName?.charAt(0)?.toUpperCase() || "?"}
                </span>
              </div>
            </div>
            <div className="mb-1">
              <h2 className="text-xl font-bold text-gray-900">{user.fullName}</h2>
              <p className="text-gray-500 text-sm">@{user.username}</p>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <Shield className="h-4 w-4 text-gray-400" />
            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium border ${role.color}`}>
              {role.label}
            </span>
            <span className="text-sm text-gray-500">{role.description}</span>
          </div>
        </CardContent>
      </Card>

      {/* AD / Account Info */}
      <Card className="border-0 shadow-md">
        <CardHeader>
          <CardTitle className="text-lg">Active Directory Bilgileri</CardTitle>
          <CardDescription>CSV / AD ile gelen hesap bilgileriniz</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3">
            <InfoRow
              icon={<AtSign className="h-4 w-4" />}
              label="SamAccountName"
              value={user.username}
              mono
            />
            {user.name && (
              <InfoRow
                icon={<Tag className="h-4 w-4" />}
                label="Name"
                value={user.name}
                mono
              />
            )}
            <InfoRow
              icon={<UserIcon className="h-4 w-4" />}
              label="DisplayName (Tam Ad)"
              value={user.fullName}
            />
            {user.email && (
              <InfoRow
                icon={<Mail className="h-4 w-4" />}
                label="Mail (E-posta)"
                value={user.email}
              />
            )}
            {user.department && (
              <InfoRow
                icon={<Building2 className="h-4 w-4" />}
                label="Department (Departman)"
                value={user.department}
              />
            )}
            {user.title && (
              <InfoRow
                icon={<Briefcase className="h-4 w-4" />}
                label="Title (Ünvan)"
                value={user.title}
              />
            )}
          </div>
        </CardContent>
      </Card>

      {/* Account status */}
      <Card className="border-0 shadow-md">
        <CardHeader>
          <CardTitle className="text-lg">Hesap Durumu</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full ${user.isActive ? "bg-green-500" : "bg-red-500"}`} />
            <span className="text-sm font-medium text-gray-700">
              {user.isActive ? "Aktif" : "Pasif"}
            </span>
            <span className="text-sm text-gray-500">
              {user.isActive ? "— Hesabınız aktif durumda" : "— Hesabınız devre dışı bırakılmış"}
            </span>
          </div>
          <div className="mt-4 p-3 bg-blue-50 rounded-xl text-sm text-blue-700 border border-blue-100">
            Hesap bilgilerinizi güncellemek veya rol değişikliği için sistem yöneticinize başvurunuz.
          </div>
        </CardContent>
      </Card>

      {/* Password Change — only for admin / yönetici */}
      {needsPassword && (
        <Card className="border-0 shadow-md">
          <CardHeader>
            <CardTitle className="text-lg">Güvenlik</CardTitle>
            <CardDescription>Hesap şifrenizi buradan güncelleyebilirsiniz</CardDescription>
          </CardHeader>
          <CardContent>
            {user.mustChangePassword && (
              <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-700 flex items-center gap-2">
                <span>⚠</span>
                Varsayılan şifre hâlâ aktif. Lütfen şifrenizi değiştirin.
              </div>
            )}
            <Button
              onClick={() => setShowChangePassword(true)}
              variant="outline"
              className="flex items-center gap-2 border-gray-200 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
            >
              <KeyRound className="h-4 w-4" />
              Şifremi Değiştir
            </Button>
          </CardContent>
        </Card>
      )}

      {showChangePassword && (
        <ChangePasswordModal
          userId={user.id}
          isMandatory={false}
          onSuccess={() => setShowChangePassword(false)}
          onCancel={() => setShowChangePassword(false)}
        />
      )}
    </div>
  )
}

function InfoRow({ icon, label, value, mono }: {
  icon: React.ReactNode
  label: string
  value: string
  mono?: boolean
}) {
  return (
    <div className="flex items-start gap-3 p-3 rounded-xl bg-gray-50 border border-gray-100">
      <div className="mt-0.5 text-gray-400 flex-shrink-0">{icon}</div>
      <div>
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">{label}</p>
        <p className={`text-sm font-semibold text-gray-900 mt-0.5 ${mono ? "font-mono" : ""}`}>{value}</p>
      </div>
    </div>
  )
}
