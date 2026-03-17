"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Image from "next/image"
import { User, Lock } from "lucide-react"

interface LoginFormProps {
  onLogin: (username: string) => void
  loading: boolean
  error: string | null
}

export default function LoginForm({ onLogin, loading, error }: LoginFormProps) {
  const [username, setUsername] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onLogin(username)
  }

  return (
    <div className="min-h-screen flex">
      {/* Left decorative panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-700 via-blue-800 to-indigo-900 flex-col items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-72 h-72 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-indigo-300 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10 text-center text-white space-y-6">
          <div className="w-28 h-28 bg-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto border border-white/20">
            <Image
              src="/assets/logo.png"
              alt="Logo"
              width={72}
              height={72}
              className="object-contain"
            />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Topkapı Liv Hospital</h1>
            <p className="text-blue-200 mt-2 text-lg font-medium">Hastane Afet ve Acil Durum Planı</p>
            <p className="text-blue-300 mt-1">Psikososyal Risk Analizi Sistemi</p>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-8 text-sm">
            <div className="bg-white/10 rounded-xl p-4 text-left">
              <div className="text-2xl font-bold">🔒</div>
              <div className="mt-1 font-medium">Güvenli Erişim</div>
              <div className="text-blue-200 text-xs mt-1">Kurumsal kimlik doğrulama</div>
            </div>
            <div className="bg-white/10 rounded-xl p-4 text-left">
              <div className="text-2xl font-bold">📊</div>
              <div className="mt-1 font-medium">Detaylı Analiz</div>
              <div className="text-blue-200 text-xs mt-1">Kapsamlı istatistikler</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right login panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-gray-50">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex flex-col items-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl flex items-center justify-center shadow-lg">
              <Image
                src="/assets/logo.png"
                alt="Logo"
                width={52}
                height={52}
                className="object-contain"
              />
            </div>
            <h1 className="text-xl font-bold text-gray-900 mt-3">Topkapı Liv Hospital</h1>
            <p className="text-sm text-gray-500">Psikososyal Risk Analizi</p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900">Hoş Geldiniz</h2>
              <p className="text-gray-500 mt-1">Devam etmek için kullanıcı adınızı giriniz</p>
            </div>

            {error && (
              <div className="mb-5 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-center gap-2">
                <span className="text-red-500">⚠</span>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Kullanıcı Adı
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <User className="h-4 w-4 text-gray-400" />
                  </div>
                  <Input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    disabled={loading}
                    placeholder="Kullanıcı adınızı giriniz"
                    className="pl-10 h-11 border-gray-200 focus:border-blue-500 focus:ring-blue-500 rounded-xl"
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-11 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all duration-200"
                disabled={loading}
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Giriş yapılıyor...
                  </span>
                ) : (
                  "Giriş Yap"
                )}
              </Button>
            </form>

            <div className="mt-6 pt-6 border-t border-gray-100">
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <Lock className="h-3 w-3" />
                <span>Bu sistem yalnızca yetkili personele açıktır</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
