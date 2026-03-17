import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const role = searchParams.get("role")

    const users = await prisma.user.findMany({
      where: role ? { role: role as any } : undefined,
      select: {
        id: true,
        username: true,
        fullName: true,
        role: true,
        email: true,
        department: true,
        title: true,
        isActive: true,
        createdAt: true,
        updatedAt: true
      },
      orderBy: {
        createdAt: "desc"
      }
    })

    return NextResponse.json(users)
  } catch (error) {
    console.error("Error fetching users:", error)
    return NextResponse.json(
      { error: "Kullanıcılar alınırken bir hata oluştu" },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Check if it's a single user creation or bulk CSV import
    if (body.users && Array.isArray(body.users)) {
      // Bulk CSV import
      const { users } = body
      const createdUsers = []
      const updatedUsers = []
      const allUsernames = users.map(u => u.SamAccountName)

      // Set all existing users to inactive
      await prisma.user.updateMany({
        where: {
          username: {
            notIn: allUsernames
          }
        },
        data: {
          isActive: false
        }
      })

      for (const userData of users) {
        const { SamAccountName, Name, DisplayName, Mail, Department, Title } = userData

        if (!SamAccountName || !DisplayName) {
          continue
        }

        // Check if user already exists
        const existingUser = await prisma.user.findUnique({
          where: { username: SamAccountName }
        })

        if (existingUser) {
          // Update existing user to active and update fields
          const user = await prisma.user.update({
            where: { username: SamAccountName },
            data: {
              isActive: true,
              name: Name || null,
              fullName: DisplayName,
              email: Mail || null,
              department: Department || null,
              title: Title || null
            }
          })
          updatedUsers.push(user)
        } else {
          // Create new user without password (CSV import)
          const user = await prisma.user.create({
            data: {
              username: SamAccountName,
              name: Name || null,
              password: null,
              fullName: DisplayName,
              email: Mail || null,
              department: Department || null,
              title: Title || null,
              role: "user",
              isActive: true
            }
          })
          createdUsers.push(user)
        }
      }

      return NextResponse.json({
        message: `${createdUsers.length} yeni kullanıcı oluşturuldu, ${updatedUsers.length} kullanıcı güncellendi`,
        created: createdUsers.length,
        updated: updatedUsers.length
      })
    } else {
      // Single user creation
      const { username, name, fullName, role, email, department, title } = body
      
      if (!username || !fullName || !role) {
        return NextResponse.json(
          { error: "SamAccountName ve DisplayName alanları zorunludur" },
          { status: 400 }
        )
      }
      
      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { username }
      })
      
      if (existingUser) {
        return NextResponse.json(
          { error: "Bu kullanıcı adı zaten kullanımda" },
          { status: 400 }
        )
      }
      
      // Create user without password
      const user = await prisma.user.create({
        data: {
          username,
          name: name || null,
          password: null,
          fullName,
          role,
          email: email || null,
          department: department || null,
          title: title || null,
          isActive: true
        }
      })
      
      // Remove password from response
      const { password: _, ...userWithoutPassword } = user
      
      return NextResponse.json({
        message: "Kullanıcı başarıyla oluşturuldu",
        user: userWithoutPassword
      })
    }
  } catch (error) {
    console.error("Error creating user:", error)
    return NextResponse.json(
      { error: "Kullanıcı oluşturulurken bir hata oluştu" },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId } = body

    if (!userId) {
      return NextResponse.json(
        { error: "Kullanıcı ID gerekli" },
        { status: 400 }
      )
    }

    const updateData: any = {}
    if (body.role !== undefined) updateData.role = body.role
    if (body.isActive !== undefined) updateData.isActive = body.isActive

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: "Güncellenecek alan belirtilmedi" },
        { status: 400 }
      )
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: updateData
    })

    return NextResponse.json({
      message: "Kullanıcı güncellendi",
      user
    })
  } catch (error) {
    console.error("Error updating user:", error)
    return NextResponse.json(
      { error: "Kullanıcı güncellenirken bir hata oluştu" },
      { status: 500 }
    )
  }
}
