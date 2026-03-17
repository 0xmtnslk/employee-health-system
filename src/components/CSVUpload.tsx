"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Upload, Download, CheckCircle2, XCircle } from "lucide-react"

interface CSVUploadProps {
  onUpload: (users: any[]) => void
  loading: boolean
}

export default function CSVUpload({ onUpload, loading }: CSVUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploadResult, setUploadResult] = useState<{ success: boolean; message: string } | null>(null)

  const downloadTemplate = () => {
    const template = 'SamAccountName,"Name","DisplayName","Mail","Department","Title"\ncemal.kuzudisli,"cemalkuzudisli","Cemal Kuzudişli","cemal.kuzudisli@isu.edu.tr","Biyomedikal Müdürlüğü","Biyomedikal Müdür Yardımcısı."'
    const blob = new Blob([template], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = "kullanicilar_sablon.csv"
    link.click()
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const text = event.target?.result as string
      parseCSV(text)
    }
    reader.readAsText(file)
  }

  const parseCSV = (text: string) => {
    const lines = text.split("\n")
    const headers = lines[0].split(",").map(h => h.trim().replace(/"/g, ""))

    const users: any[] = []

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim()
      if (!line) continue

      // Parse CSV with quotes
      const values: string[] = []
      let currentValue = ""
      let inQuotes = false

      for (let j = 0; j < line.length; j++) {
        const char = line[j]
        if (char === '"') {
          inQuotes = !inQuotes
        } else if (char === ',' && !inQuotes) {
          values.push(currentValue)
          currentValue = ""
        } else {
          currentValue += char
        }
      }
      values.push(currentValue)

      const user: any = {}

      headers.forEach((header, index) => {
        user[header] = values[index]?.trim().replace(/"/g, "") || ""
      })

      if (user["SamAccountName"] && user["DisplayName"]) {
        users.push({
          SamAccountName: user["SamAccountName"],
          Name: user["Name"],
          DisplayName: user["DisplayName"],
          Mail: user["Mail"],
          Department: user["Department"],
          Title: user["Title"]
        })
      }
    }

    if (users.length > 0) {
      onUpload(users)
    } else {
      setUploadResult({
        success: false,
        message: "Geçerli kullanıcı bulunamadı. Lütfen CSV formatını kontrol ediniz."
      })
    }
  }

  const handleUploadClick = () => {
    fileInputRef.current?.click()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Kullanıcı Yükleme (CSV)</CardTitle>
        <CardDescription>
          CSV formatında kullanıcıları sisteme yükleyebilirsiniz
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={downloadTemplate}
            className="flex-1"
          >
            <Download className="h-4 w-4 mr-2" />
            Şablon İndir
          </Button>
          <Button
            type="button"
            onClick={handleUploadClick}
            disabled={loading}
            className="flex-1"
          >
            <Upload className="h-4 w-4 mr-2" />
            CSV Yükle
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
        
        <div className="text-sm text-muted-foreground">
          <p className="font-semibold mb-1">CSV Formatı:</p>
          <p>SamAccountName,&quot;Name&quot;,&quot;DisplayName&quot;,&quot;Mail&quot;,&quot;Department&quot;,&quot;Title&quot;</p>
          <p className="mt-2">Örnek:</p>
          <p>cemal.kuzudisli,&quot;cemalkuzudisli&quot;,&quot;Cemal Kuzudişli&quot;,&quot;cemal.kuzudisli@isu.edu.tr&quot;,&quot;Biyomedikal Müdürlüğü&quot;,&quot;Biyomedikal Müdür Yardımcısı.&quot;</p>
        </div>

        {uploadResult && (
          <div className={`flex items-center gap-2 p-3 rounded-lg ${
            uploadResult.success 
              ? "bg-green-100 border border-green-400 text-green-700" 
              : "bg-red-100 border border-red-400 text-red-700"
          }`}>
            {uploadResult.success ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <XCircle className="h-4 w-4" />
            )}
            <span className="text-sm">{uploadResult.message}</span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
