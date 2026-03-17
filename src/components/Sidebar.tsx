"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { FileText, LayoutDashboard, Users, UserCircle, Settings, LogOut, Menu, X, Upload, ChevronRight } from "lucide-react"
import Image from "next/image"

type ActiveTab = "form" | "dashboard" | "employees" | "users" | "csv" | "profile"

interface SidebarProps {
  activeTab: ActiveTab
  onTabChange: (tab: ActiveTab) => void
  currentUser: { fullName: string; role: string; username?: string; email?: string; department?: string; title?: string } | null
  onLogout: () => void
  canViewAdminSection: boolean
  canManageUsers: boolean
}

const roleLabel: Record<string, string> = {
  admin: "Admin",
  "yönetici": "Yönetici",
  user: "Çalışan",
}

const roleColor: Record<string, string> = {
  admin: "bg-red-100 text-red-700",
  "yönetici": "bg-purple-100 text-purple-700",
  user: "bg-green-100 text-green-700",
}

export default function Sidebar({
  activeTab,
  onTabChange,
  currentUser,
  onLogout,
  canViewAdminSection,
  canManageUsers,
}: SidebarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const navItems = [
    { id: "form" as ActiveTab, label: "Form", icon: FileText, description: "Çalışan formu" },
    ...(canViewAdminSection ? [{ id: "dashboard" as ActiveTab, label: "İstatistikler", icon: LayoutDashboard, description: "Analiz ve raporlar" }] : []),
    ...(canViewAdminSection ? [{ id: "employees" as ActiveTab, label: "Çalışanlar", icon: Users, description: "Form yönetimi" }] : []),
    ...(canManageUsers ? [{ id: "users" as ActiveTab, label: "Kullanıcılar", icon: UserCircle, description: "Kullanıcı yönetimi" }] : []),
    ...(canManageUsers ? [{ id: "csv" as ActiveTab, label: "CSV Yükle", icon: Upload, description: "Toplu kullanıcı aktarımı" }] : []),
    { id: "profile" as ActiveTab, label: "Profilim", icon: UserCircle, description: "Hesap bilgilerim" },
  ]

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo Header */}
      <div className="px-6 py-5 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center shadow-md flex-shrink-0">
            <Image
              src="/assets/logo.png"
              alt="Logo"
              width={28}
              height={28}
              className="object-contain"
            />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-bold text-gray-900 leading-tight truncate">Topkapı Liv Hospital</h1>
            <p className="text-xs text-gray-500 truncate">Psikososyal Risk Analizi</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto space-y-1">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 mb-3">Menü</p>
        {navItems.map((item) => {
          const isActive = activeTab === item.id
          return (
            <button
              key={item.id}
              onClick={() => {
                onTabChange(item.id)
                setIsMobileMenuOpen(false)
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group ${
                isActive
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              }`}
            >
              <item.icon className={`h-4.5 w-4.5 flex-shrink-0 ${isActive ? "text-white" : "text-gray-500 group-hover:text-gray-700"}`} style={{width: "18px", height: "18px"}} />
              <div className="flex-1 text-left">
                <div>{item.label}</div>
              </div>
              {isActive && <ChevronRight className="h-4 w-4 text-white/70 flex-shrink-0" />}
            </button>
          )
        })}
      </nav>

      {/* User card at bottom */}
      <div className="px-3 py-4 border-t border-gray-100">
        <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-gray-50 mb-3">
          <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-bold text-white">
              {currentUser?.fullName?.charAt(0)?.toUpperCase() || "?"}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-900 truncate">{currentUser?.fullName}</p>
            <span className={`inline-block text-xs px-2 py-0.5 rounded-full font-medium mt-0.5 ${roleColor[currentUser?.role || "user"]}`}>
              {roleLabel[currentUser?.role || "user"]}
            </span>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-600 transition-all duration-150 group"
        >
          <LogOut className="h-4 w-4 flex-shrink-0 group-hover:text-red-500" />
          <span>Çıkış Yap</span>
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="w-10 h-10 bg-white shadow-lg border border-gray-200 rounded-xl flex items-center justify-center text-gray-600 hover:text-gray-900 transition-colors"
        >
          {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-100 shadow-sm z-40 flex-col">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      <aside
        className={`lg:hidden fixed left-0 top-0 h-full w-72 bg-white shadow-2xl z-40 transform transition-transform duration-300 ease-in-out ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <SidebarContent />
      </aside>

      {/* Mobile overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </>
  )
}
