"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { FileText, LayoutDashboard, Users, User as UserIcon, Settings, LogOut, Menu, X } from "lucide-react"
import Image from "next/image"

type ActiveTab = "form" | "dashboard" | "employees" | "users" | "csv"

interface SidebarProps {
  activeTab: ActiveTab
  onTabChange: (tab: ActiveTab) => void
  currentUser: { fullName: string; role: string; email?: string; department?: string; title?: string } | null
  onLogout: () => void
  canViewAdminSection: boolean
  canManageUsers: boolean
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
    { id: "form" as ActiveTab, label: "Form", icon: FileText },
    ...(canViewAdminSection ? [{ id: "dashboard" as ActiveTab, label: "Dashboard", icon: LayoutDashboard }] : []),
    ...(canViewAdminSection ? [{ id: "employees" as ActiveTab, label: "Çalışanlar", icon: Users }] : []),
    ...(canManageUsers ? [{ id: "users" as ActiveTab, label: "Kullanıcılar", icon: UserIcon }] : []),
    ...(canManageUsers ? [{ id: "csv" as ActiveTab, label: "CSV Yükle", icon: Settings }] : []),
  ]

  return (
    <>
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="bg-white shadow-lg"
        >
          {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {/* Sidebar */}
      <aside
        className={`
          fixed left-0 top-0 h-full w-72 bg-white shadow-xl z-40
          transform transition-transform duration-300 ease-in-out
          ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0
        `}
      >
        <div className="flex flex-col h-full">
          {/* Logo and Title */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                <Image
                  src="/assets/logo.png"
                  alt="Logo"
                  width={40}
                  height={40}
                  className="object-contain"
                />
              </div>
            </div>
            <h1 className="text-xl font-bold text-gray-900 leading-tight">
              Topkapı Liv Hospital
            </h1>
            <h2 className="text-sm font-semibold text-gray-700 mt-1">
              Hastane Afet ve Acil Durum Planı
            </h2>
            <h3 className="text-sm text-blue-600 font-medium mt-1">
              Psikososyal Risk Analizi
            </h3>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 overflow-y-auto">
            <ul className="space-y-2">
              {navItems.map((item) => (
                <li key={item.id}>
                  <Button
                    variant={activeTab === item.id ? "default" : "ghost"}
                    className={`w-full justify-start ${
                      activeTab === item.id
                        ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                    onClick={() => {
                      onTabChange(item.id)
                      setIsMobileMenuOpen(false)
                    }}
                  >
                    <item.icon className="h-5 w-5 mr-3" />
                    {item.label}
                  </Button>
                </li>
              ))}
            </ul>
          </nav>

          {/* User Info and Logout */}
          <div className="p-4 border-t border-gray-200 bg-gray-50">
            <div className="mb-3">
              <p className="text-sm font-medium text-gray-900">{currentUser?.fullName}</p>
              <p className="text-xs text-gray-600 capitalize">{currentUser?.role}</p>
              {currentUser?.email && (
                <p className="text-xs text-gray-500 mt-1">{currentUser.email}</p>
              )}
              {currentUser?.department && (
                <p className="text-xs text-gray-500">{currentUser.department}</p>
              )}
              {currentUser?.title && (
                <p className="text-xs text-gray-500">{currentUser.title}</p>
              )}
            </div>
            <Button
              variant="outline"
              className="w-full justify-start hover:bg-red-50 hover:text-red-600 hover:border-red-300"
              onClick={onLogout}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Çıkış Yap
            </Button>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </>
  )
}
