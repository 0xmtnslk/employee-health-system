"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ISTANBUL_DISTRICTS, MARITAL_STATUS_OPTIONS, DISABILITY_TYPES, ADDICTION_STATUS, BLOOD_TYPES, EMERGENCY_RELATIONS } from "@/lib/data"
import { EmployeeFormData, Medication } from "@/types"
import { Plus, Trash2, ShieldCheck } from "lucide-react"

interface EmployeeFormProps {
  onSubmit: (data: EmployeeFormData) => void
  initialData?: Partial<EmployeeFormData>
  showAdminSection?: boolean
  showEmployeeSection?: boolean
  isUser?: boolean
}

export default function EmployeeForm({
  onSubmit,
  initialData,
  showAdminSection = false,
  showEmployeeSection = true,
  isUser = false
}: EmployeeFormProps) {
  const [formData, setFormData] = useState<EmployeeFormData>({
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
    emergencyRelationOther: initialData?.emergencyRelationOther || "",
    maritalStatus: initialData?.maritalStatus || "",
    bloodType: initialData?.bloodType || "",
    psychologicalIllness: initialData?.psychologicalIllness || false,
    psychologicalIllnessDetail: initialData?.psychologicalIllnessDetail || "",
    chronicIllness: initialData?.chronicIllness || false,
    chronicIllnessDetail: initialData?.chronicIllnessDetail || "",
    medication: initialData?.medication || false,
    medications: initialData?.medications || [],
    specialNeedNote: initialData?.specialNeedNote || "",
    selfHarm: initialData?.selfHarm || false,
    selfHarmDetail: initialData?.selfHarmDetail || "",
    addictionTreatment: initialData?.addictionTreatment || false,
    addictionStatus: initialData?.addictionStatus || "no",
    disability: initialData?.disability || "none",
    disabilityDetail: initialData?.disabilityDetail || "",
    householdDisability: initialData?.householdDisability || "none",
    householdDisabilityDetail: initialData?.householdDisabilityDetail || "",
  })

  const [consentChecked, setConsentChecked] = useState(false)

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
    if (showEmployeeSection && !consentChecked && !initialData) {
      alert("Lütfen onay kutucuğunu işaretleyiniz.")
      return
    }
    // Build final emergencyRelation value
    const finalData = {
      ...formData,
      emergencyRelation: formData.emergencyRelation === "Diğer"
        ? (formData.emergencyRelationOther || "Diğer")
        : formData.emergencyRelation,
    }
    onSubmit(finalData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">

      {/* Employee Section */}
      {showEmployeeSection && (
        <Card className="border-0 shadow-md">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-t-lg">
            <CardTitle className="text-white">Çalışan Bilgileri</CardTitle>
            <CardDescription className="text-blue-100">Lütfen kişisel bilgilerinizi eksiksiz doldurunuz</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 pt-6">

            {/* Name & Age */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="fullName">Adı Soyadı *</Label>
                <Input
                  id="fullName"
                  value={formData.fullName}
                  onChange={(e) => handleInputChange("fullName", e.target.value)}
                  required
                  disabled={isUser && !!initialData}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="age">Yaşınız *</Label>
                <Input
                  id="age"
                  type="number"
                  min={18}
                  max={99}
                  value={formData.age}
                  onChange={(e) => handleInputChange("age", e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Gender */}
            <div className="space-y-1.5">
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

            {/* Address */}
            <div className="space-y-1.5">
              <Label htmlFor="address">İkametgah Adresiniz *</Label>
              <Textarea
                id="address"
                value={formData.address}
                onChange={(e) => handleInputChange("address", e.target.value)}
                required
                rows={3}
              />
            </div>

            {/* City & District */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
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
              <div className="space-y-1.5">
                <Label htmlFor="district">İlçe *</Label>
                <Select
                  id="district"
                  value={formData.district}
                  onChange={(e) => handleInputChange("district", e.target.value)}
                  required
                >
                  <option value="">Seçiniz</option>
                  {ISTANBUL_DISTRICTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </Select>
              </div>
            </div>

            {/* Phones */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="homePhone">Ev Telefonu</Label>
                <Input
                  id="homePhone"
                  type="tel"
                  value={formData.homePhone}
                  onChange={(e) => handleInputChange("homePhone", e.target.value)}
                  placeholder="(Opsiyonel)"
                />
              </div>
              <div className="space-y-1.5">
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

            {/* Marital status & Blood type */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="maritalStatus">Medeni Durumunuz *</Label>
                <Select
                  id="maritalStatus"
                  value={formData.maritalStatus}
                  onChange={(e) => handleInputChange("maritalStatus", e.target.value)}
                  required
                >
                  <option value="">Seçiniz</option>
                  {MARITAL_STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="bloodType">Kan Grubunuz *</Label>
                <Select
                  id="bloodType"
                  value={formData.bloodType}
                  onChange={(e) => handleInputChange("bloodType", e.target.value)}
                  required
                >
                  <option value="">Seçiniz</option>
                  {BLOOD_TYPES.map((bt) => (
                    <option key={bt} value={bt}>{bt}</option>
                  ))}
                </Select>
              </div>
            </div>

            {/* Emergency Contact */}
            <div className="space-y-3">
              <div className="border-t pt-4">
                <h3 className="text-base font-semibold text-gray-900">ACİL BİR DURUMDA ULAŞILACAK KİŞİ BİLGİLERİ</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="emergencyName">Adı Soyadı *</Label>
                  <Input
                    id="emergencyName"
                    value={formData.emergencyName}
                    onChange={(e) => handleInputChange("emergencyName", e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="emergencyPhone">Telefon *</Label>
                  <Input
                    id="emergencyPhone"
                    type="tel"
                    value={formData.emergencyPhone}
                    onChange={(e) => handleInputChange("emergencyPhone", e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="emergencyRelation">Yakınlık Derecesi *</Label>
                  <Select
                    id="emergencyRelation"
                    value={formData.emergencyRelation}
                    onChange={(e) => handleInputChange("emergencyRelation", e.target.value)}
                    required
                  >
                    <option value="">Seçiniz</option>
                    {EMERGENCY_RELATIONS.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </Select>
                </div>
              </div>
              {formData.emergencyRelation === "Diğer" && (
                <div className="space-y-1.5">
                  <Label htmlFor="emergencyRelationOther">Yakınlık derecenizi belirtiniz *</Label>
                  <Input
                    id="emergencyRelationOther"
                    value={formData.emergencyRelationOther}
                    onChange={(e) => handleInputChange("emergencyRelationOther", e.target.value)}
                    placeholder="Yakınlık derecenizi giriniz"
                    required
                  />
                </div>
              )}
            </div>

            {/* Consent Checkbox */}
            {!initialData && (
              <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consentChecked}
                    onChange={(e) => setConsentChecked(e.target.checked)}
                    className="mt-1 h-4 w-4 text-blue-600 border-gray-300 rounded flex-shrink-0"
                  />
                  <span className="text-sm text-gray-700 leading-relaxed">
                    <ShieldCheck className="inline h-4 w-4 text-blue-600 mr-1" />
                    <strong>Onay:</strong> Adres, telefon, medeni durum, kan grubu ve acil durum kişi bilgilerimi yukarıda eksiksiz şekilde doldurduğumu, bu bilgilerin doğruluğunu onayladığımı ve sorumluluğun tarafıma ait olduğunu kabul ediyorum.
                  </span>
                </label>
              </div>
            )}

          </CardContent>
        </Card>
      )}

      {/* Admin / Psychologist Section */}
      {showAdminSection && (
        <Card className="border-0 shadow-md">
          <CardHeader className="bg-gradient-to-r from-purple-600 to-violet-700 text-white rounded-t-lg">
            <CardTitle className="text-white">Yönetici / Psikolog Bilgileri</CardTitle>
            <CardDescription className="text-purple-100">Bu bölüm sadece yetkili personel tarafından doldurulur</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 pt-6">

            {/* Psychological illness */}
            <RadioField
              label="Tedavi gerektiren psikolojik bir hastalık geçirdiniz mi?"
              name="psychologicalIllness"
              value={formData.psychologicalIllness}
              onChange={(v) => handleInputChange("psychologicalIllness", v)}
            >
              {formData.psychologicalIllness && (
                <DetailTextarea
                  id="psychologicalIllnessDetail"
                  value={formData.psychologicalIllnessDetail || ""}
                  onChange={(v) => handleInputChange("psychologicalIllnessDetail", v)}
                  required
                />
              )}
            </RadioField>

            {/* Chronic illness */}
            <RadioField
              label="Kronik ve tedavi gerektiren bir hastalığınız var mı?"
              name="chronicIllness"
              value={formData.chronicIllness}
              onChange={(v) => handleInputChange("chronicIllness", v)}
            >
              {formData.chronicIllness && (
                <DetailTextarea
                  id="chronicIllnessDetail"
                  value={formData.chronicIllnessDetail || ""}
                  onChange={(v) => handleInputChange("chronicIllnessDetail", v)}
                  required
                />
              )}
            </RadioField>

            {/* Medication */}
            <RadioField
              label="Sürekli kullandığınız bir ilaç ve/veya özel bir gereksiniminiz var mı?"
              name="medication"
              value={formData.medication}
              onChange={(v) => handleInputChange("medication", v)}
            >
              {formData.medication && (
                <div className="space-y-4 mt-3">
                  {/* Special Need Note */}
                  <div className="space-y-1.5">
                    <Label className="text-xs text-gray-600 font-medium">
                      Özel Gereksinim Notu <span className="text-gray-400">(opsiyonel — metin olarak açıklayabilirsiniz)</span>
                    </Label>
                    <Textarea
                      value={formData.specialNeedNote || ""}
                      onChange={(e) => handleInputChange("specialNeedNote", e.target.value)}
                      placeholder="Özel gereksinimlerinizi buraya yazabilirsiniz..."
                      rows={2}
                    />
                  </div>

                  {/* Medication list */}
                  <div className="space-y-2">
                    <Label className="text-xs text-gray-600 font-medium">
                      Kullandığınız İlaçlar <span className="text-gray-400">(opsiyonel — ilaç adı ve doz ekleyebilirsiniz)</span>
                    </Label>
                    {formData.medications.map((med, index) => (
                      <div key={index} className="flex gap-2 items-start">
                        <div className="flex-1 grid grid-cols-2 gap-2">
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
                          className="flex-shrink-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    <Button type="button" variant="outline" onClick={addMedication} className="w-full">
                      <Plus className="h-4 w-4 mr-2" />
                      İlaç Ekle
                    </Button>
                  </div>

                  <p className="text-xs text-gray-500">
                    Her iki alan da doldurulabilir, yalnızca biri doldurulabilir veya ikisi birden boş bırakılabilir.
                  </p>
                </div>
              )}
            </RadioField>

            {/* Self Harm */}
            <RadioField
              label="Kendinize zarar verici davranışlarınız oldu mu (bedeninize, kollarınıza kesik atmak gibi)?"
              name="selfHarm"
              value={formData.selfHarm}
              onChange={(v) => handleInputChange("selfHarm", v)}
            >
              {formData.selfHarm && (
                <DetailTextarea
                  id="selfHarmDetail"
                  value={formData.selfHarmDetail || ""}
                  onChange={(v) => handleInputChange("selfHarmDetail", v)}
                  required
                />
              )}
            </RadioField>

            {/* Addiction */}
            <div className="space-y-2 p-4 bg-gray-50 rounded-xl">
              <Label className="text-sm font-semibold text-gray-800">
                Alkol ve sigara gibi bağımlılık yapan maddeleri bırakmak amacıyla herhangi bir tedavi aldınız mı?
              </Label>
              <div className="flex flex-wrap gap-4 mt-2">
                {ADDICTION_STATUS.map((status) => (
                  <label key={status.value} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="addictionStatus"
                      checked={formData.addictionStatus === status.value}
                      onChange={() => handleInputChange("addictionStatus", status.value)}
                      className="text-blue-600"
                    />
                    <span className="text-sm">{status.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Disability */}
            <div className="space-y-2 p-4 bg-gray-50 rounded-xl">
              <Label className="text-sm font-semibold text-gray-800">
                Herhangi bir engeliniz var mı? Varsa engel türünü belirtir misiniz?
              </Label>
              <Select
                value={formData.disability}
                onChange={(e) => handleInputChange("disability", e.target.value)}
              >
                {DISABILITY_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>{type.label}</option>
                ))}
              </Select>
              {formData.disability !== "none" && formData.disability === "other" && (
                <DetailTextarea
                  id="disabilityDetail"
                  value={formData.disabilityDetail || ""}
                  onChange={(v) => handleInputChange("disabilityDetail", v)}
                  required
                />
              )}
            </div>

            {/* Household Disability */}
            <div className="space-y-2 p-4 bg-gray-50 rounded-xl">
              <Label className="text-sm font-semibold text-gray-800">
                Hanenizde engelli birey var mı? Varsa engellilik türünü belirtir misiniz?
              </Label>
              <Select
                value={formData.householdDisability}
                onChange={(e) => handleInputChange("householdDisability", e.target.value)}
              >
                {DISABILITY_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>{type.label}</option>
                ))}
              </Select>
              {formData.householdDisability !== "none" && formData.householdDisability === "other" && (
                <DetailTextarea
                  id="householdDisabilityDetail"
                  value={formData.householdDisabilityDetail || ""}
                  onChange={(v) => handleInputChange("householdDisabilityDetail", v)}
                  required
                />
              )}
            </div>

          </CardContent>
        </Card>
      )}

      <div className="flex gap-4 pb-8">
        <Button
          type="submit"
          className="flex-1 h-11 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold shadow-md"
          disabled={showEmployeeSection && !initialData && !consentChecked}
        >
          Formu Kaydet
        </Button>
      </div>
    </form>
  )
}

function RadioField({
  label,
  name,
  value,
  onChange,
  children
}: {
  label: string
  name: string
  value: boolean
  onChange: (v: boolean) => void
  children?: React.ReactNode
}) {
  return (
    <div className="space-y-2 p-4 bg-gray-50 rounded-xl">
      <Label className="text-sm font-semibold text-gray-800">{label}</Label>
      <div className="flex gap-6 mt-2">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name={name}
            checked={!value}
            onChange={() => onChange(false)}
            className="text-blue-600"
          />
          <span className="text-sm">Hayır</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name={name}
            checked={value}
            onChange={() => onChange(true)}
            className="text-blue-600"
          />
          <span className="text-sm">Evet</span>
        </label>
      </div>
      {children}
    </div>
  )
}

function DetailTextarea({
  id,
  value,
  onChange,
  required
}: {
  id: string
  value: string
  onChange: (v: string) => void
  required?: boolean
}) {
  return (
    <div className="mt-3 space-y-1.5">
      <Label htmlFor={id} className="text-xs text-gray-500">Detaylı açıklama {required ? "*" : ""}</Label>
      <Textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        rows={2}
        placeholder="Lütfen açıklayınız..."
      />
    </div>
  )
}
