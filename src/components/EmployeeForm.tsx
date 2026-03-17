"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ISTANBUL_DISTRICTS, MARITAL_STATUS_OPTIONS, DISABILITY_TYPES, ADDICTION_STATUS } from "@/lib/data"
import { EmployeeFormData, Medication } from "@/types"
import { Plus, Trash2 } from "lucide-react"

interface EmployeeFormProps {
  onSubmit: (data: EmployeeFormData) => void
  initialData?: Partial<EmployeeFormData>
  showAdminSection?: boolean
  showEmployeeSection?: boolean
  isUser?: boolean
}

export default function EmployeeForm({ onSubmit, initialData, showAdminSection = false, showEmployeeSection = true, isUser = false }: EmployeeFormProps) {
  const [formData, setFormData] = useState<EmployeeFormData>({
    // Employee section
    fullName: initialData?.fullName || "",
    age: initialData?.age || "",
    gender: initialData?.gender || "",
    address: initialData?.address || "",
    city: initialData?.city || "İstanbul",
    district: initialData?.district || "",
    homePhone: initialData?.homePhone || "",
    mobilePhone: initialData?.mobilePhone || "",
    emergencyName: initialData?.emergencyName || "",
    emergencyPhone: initialData?.emergencyPhone || "",
    emergencyRelation: initialData?.emergencyRelation || "",
    maritalStatus: initialData?.maritalStatus || "",
    
    // Admin/Psychologist section
    psychologicalIllness: initialData?.psychologicalIllness || false,
    psychologicalIllnessDetail: initialData?.psychologicalIllnessDetail || "",
    chronicIllness: initialData?.chronicIllness || false,
    chronicIllnessDetail: initialData?.chronicIllnessDetail || "",
    medication: initialData?.medication || false,
    medications: initialData?.medications || [],
    selfHarm: initialData?.selfHarm || false,
    selfHarmDetail: initialData?.selfHarmDetail || "",
    addictionTreatment: initialData?.addictionTreatment || false,
    addictionStatus: initialData?.addictionStatus || "no",
    disability: initialData?.disability || "none",
    disabilityDetail: initialData?.disabilityDetail || "",
    householdDisability: initialData?.householdDisability || "none",
    householdDisabilityDetail: initialData?.householdDisabilityDetail || "",
  })

  const handleInputChange = (field: keyof EmployeeFormData, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleMedicationChange = (index: number, field: keyof Medication, value: string) => {
    const newMedications = [...formData.medications]
    newMedications[index] = { ...newMedications[index], [field]: value }
    setFormData(prev => ({ ...prev, medications: newMedications }))
  }

  const addMedication = () => {
    setFormData(prev => ({
      ...prev,
      medications: [...prev.medications, { name: "", dailyDosage: "" }]
    }))
  }

  const removeMedication = (index: number) => {
    setFormData(prev => ({
      ...prev,
      medications: prev.medications.filter((_, i) => i !== index)
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Employee Section */}
      {showEmployeeSection && (
        <Card>
          <CardHeader>
            <CardTitle>Çalışan Bilgileri</CardTitle>
            <CardDescription>Lütfen kişisel bilgilerinizi eksiksiz doldurunuz</CardDescription>
          </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Adı Soyadı *</Label>
              <Input
                id="fullName"
                value={formData.fullName}
                onChange={(e) => handleInputChange("fullName", e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="age">Yaşınız *</Label>
              <Input
                id="age"
                type="number"
                value={formData.age}
                onChange={(e) => handleInputChange("age", e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="gender">Cinsiyetiniz *</Label>
            <Select
              id="gender"
              value={formData.gender}
              onChange={(e) => handleInputChange("gender", e.target.value)}
              required
            >
              <option value="">Seçiniz</option>
              <option value="Erkek">Erkek</option>
              <option value="Kadın">Kadın</option>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">İkametgah Adresiniz *</Label>
            <Textarea
              id="address"
              value={formData.address}
              onChange={(e) => handleInputChange("address", e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="city">İl *</Label>
              <Select
                id="city"
                value={formData.city}
                onChange={(e) => handleInputChange("city", e.target.value)}
                required
              >
                <option value="İstanbul">İstanbul</option>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="district">İlçe *</Label>
              <Select
                id="district"
                value={formData.district}
                onChange={(e) => handleInputChange("district", e.target.value)}
                required
              >
                <option value="">Seçiniz</option>
                {ISTANBUL_DISTRICTS.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="homePhone">Ev Telefonu (Opsiyonel)</Label>
              <Input
                id="homePhone"
                type="tel"
                value={formData.homePhone}
                onChange={(e) => handleInputChange("homePhone", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="mobilePhone">Cep Telefonu *</Label>
              <Input
                id="mobilePhone"
                type="tel"
                value={formData.mobilePhone}
                onChange={(e) => handleInputChange("mobilePhone", e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold mb-3">ACİL BİR DURUMDA ULAŞILACAK KİŞİLERİN BİLGİLERİ</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="emergencyName">Adı Soyadı *</Label>
                <Input
                  id="emergencyName"
                  value={formData.emergencyName}
                  onChange={(e) => handleInputChange("emergencyName", e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="emergencyPhone">Telefon *</Label>
                <Input
                  id="emergencyPhone"
                  type="tel"
                  value={formData.emergencyPhone}
                  onChange={(e) => handleInputChange("emergencyPhone", e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="emergencyRelation">Yakınlık Derecesi *</Label>
                <Input
                  id="emergencyRelation"
                  value={formData.emergencyRelation}
                  onChange={(e) => handleInputChange("emergencyRelation", e.target.value)}
                  required
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="maritalStatus">Medeni Durumunuz *</Label>
            <Select
              id="maritalStatus"
              value={formData.maritalStatus}
              onChange={(e) => handleInputChange("maritalStatus", e.target.value)}
              required
            >
              <option value="">Seçiniz</option>
              {MARITAL_STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </Select>
          </div>
        </CardContent>
      </Card>
      )}

      {/* Admin/Psychologist Section - Only visible for admin/manager roles */}
      {showAdminSection && (
        <Card>
          <CardHeader>
            <CardTitle>Yönetici/Psikolog Bilgileri</CardTitle>
            <CardDescription>Bu bölüm sadece yetkili personel tarafından doldurulur</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Tedavi gerektiren psikolojik bir hastalık geçirdiniz mi? *</Label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="psychologicalIllness"
                      checked={!formData.psychologicalIllness}
                      onChange={() => handleInputChange("psychologicalIllness", false)}
                    />
                    Hayır
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="psychologicalIllness"
                      checked={formData.psychologicalIllness}
                      onChange={() => handleInputChange("psychologicalIllness", true)}
                    />
                    Evet
                  </label>
                </div>
                {formData.psychologicalIllness && (
                  <div className="space-y-2 mt-2">
                    <Label htmlFor="psychologicalIllnessDetail">Detaylı açıklama *</Label>
                    <Textarea
                      id="psychologicalIllnessDetail"
                      value={formData.psychologicalIllnessDetail}
                      onChange={(e) => handleInputChange("psychologicalIllnessDetail", e.target.value)}
                      required={formData.psychologicalIllness}
                    />
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label>Kronik ve tedavi gerektiren bir hastalığınız var mı? *</Label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="chronicIllness"
                      checked={!formData.chronicIllness}
                      onChange={() => handleInputChange("chronicIllness", false)}
                    />
                    Hayır
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="chronicIllness"
                      checked={formData.chronicIllness}
                      onChange={() => handleInputChange("chronicIllness", true)}
                    />
                    Evet
                  </label>
                </div>
                {formData.chronicIllness && (
                  <div className="space-y-2 mt-2">
                    <Label htmlFor="chronicIllnessDetail">Detaylı açıklama *</Label>
                    <Textarea
                      id="chronicIllnessDetail"
                      value={formData.chronicIllnessDetail}
                      onChange={(e) => handleInputChange("chronicIllnessDetail", e.target.value)}
                      required={formData.chronicIllness}
                    />
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label>Sürekli kullandığınız bir ilaç ve özel bir gereksiniminiz var mı? *</Label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="medication"
                      checked={!formData.medication}
                      onChange={() => handleInputChange("medication", false)}
                    />
                    Hayır
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="medication"
                      checked={formData.medication}
                      onChange={() => handleInputChange("medication", true)}
                    />
                    Evet
                  </label>
                </div>
                {formData.medication && (
                  <div className="space-y-4 mt-2">
                    {formData.medications.map((med, index) => (
                      <div key={index} className="flex gap-2 items-start">
                        <div className="flex-1 space-y-2">
                          <Input
                            placeholder="İlaç adı"
                            value={med.name}
                            onChange={(e) => handleMedicationChange(index, "name", e.target.value)}
                          />
                          <Input
                            placeholder="Günlük doz miktarı"
                            value={med.dailyDosage}
                            onChange={(e) => handleMedicationChange(index, "dailyDosage", e.target.value)}
                          />
                        </div>
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          onClick={() => removeMedication(index)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      type="button"
                      variant="outline"
                      onClick={addMedication}
                      className="w-full"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      İlaç Ekle
                    </Button>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label>Kendinize zarar verici davranışlarınız oldu mu (bedeninize, kollarınıza kesik atmak gibi)? *</Label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="selfHarm"
                      checked={!formData.selfHarm}
                      onChange={() => handleInputChange("selfHarm", false)}
                    />
                    Hayır
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="selfHarm"
                      checked={formData.selfHarm}
                      onChange={() => handleInputChange("selfHarm", true)}
                    />
                    Evet
                  </label>
                </div>
                {formData.selfHarm && (
                  <div className="space-y-2 mt-2">
                    <Label htmlFor="selfHarmDetail">Detaylı açıklama *</Label>
                    <Textarea
                      id="selfHarmDetail"
                      value={formData.selfHarmDetail}
                      onChange={(e) => handleInputChange("selfHarmDetail", e.target.value)}
                      required={formData.selfHarm}
                    />
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label>Alkol ve sigara gibi bağımlılık yapan maddeleri bırakmak amacıyla herhangi bir tedavi aldınız mı? *</Label>
                <div className="flex gap-4">
                  {ADDICTION_STATUS.map((status) => (
                    <label key={status.value} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="addictionStatus"
                        checked={formData.addictionStatus === status.value}
                        onChange={() => handleInputChange("addictionStatus", status.value)}
                      />
                      {status.label}
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Herhangi bir engeliniz var mı? Varsa engel türünü belirtir misiniz? *</Label>
                <Select
                  value={formData.disability}
                  onChange={(e) => handleInputChange("disability", e.target.value)}
                >
                  {DISABILITY_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </Select>
                {formData.disability === "other" && (
                  <div className="space-y-2 mt-2">
                    <Label htmlFor="disabilityDetail">Açıklama *</Label>
                    <Textarea
                      id="disabilityDetail"
                      value={formData.disabilityDetail}
                      onChange={(e) => handleInputChange("disabilityDetail", e.target.value)}
                      required={formData.disability === "other"}
                    />
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label>Hanenizde engelli birey var mı? Varsa engellilik türünü belirtir misiniz? *</Label>
                <Select
                  value={formData.householdDisability}
                  onChange={(e) => handleInputChange("householdDisability", e.target.value)}
                >
                  {DISABILITY_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </Select>
                {formData.householdDisability === "other" && (
                  <div className="space-y-2 mt-2">
                    <Label htmlFor="householdDisabilityDetail">Açıklama *</Label>
                    <Textarea
                      id="householdDisabilityDetail"
                      value={formData.householdDisabilityDetail}
                      onChange={(e) => handleInputChange("householdDisabilityDetail", e.target.value)}
                      required={formData.householdDisability === "other"}
                    />
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex gap-4">
        <Button type="submit" className="flex-1">
          Formu Kaydet
        </Button>
      </div>
    </form>
  )
}
