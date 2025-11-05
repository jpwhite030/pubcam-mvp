import { NextRequest, NextResponse } from 'next/server'
import { getFirebaseDb } from '@/lib/firebase'
import { collection, query, where, getDocs } from 'firebase/firestore'

export async function POST(request: NextRequest) {
  try {
    const { userId, title, body, url } = await request.json()

    if (!userId || !title || !body) {
      return NextResponse.json(
        { error: 'Missing required fields: userId, title, body' },
        { status: 400 }
      )
    }

    const db = getFirebaseDb()
    if (!db) {
      return NextResponse.json(
        { error: 'Database not available' },
        { status: 500 }
      )
    }

    // Get user's FCM tokens
    const userRef = collection(db, 'users')
    const userQuery = query(userRef, where('id', '==', userId))
    const userSnapshot = await getDocs(userQuery)

    if (userSnapshot.empty) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    const userData = userSnapshot.docs[0].data()
    const fcmTokens = userData.fcmTokens || []

    if (fcmTokens.length === 0) {
      return NextResponse.json(
        { error: 'No FCM tokens found for user' },
        { status: 404 }
      )
    }

    // For now, we'll just return success since we don't have Firebase Admin SDK set up
    // In production, you would use Firebase Admin SDK to send the notification
    console.log('Would send notification to tokens:', fcmTokens)
    console.log('Notification payload:', { title, body, url })

    return NextResponse.json({
      success: true,
      message: 'Notification would be sent (test mode)',
      tokensCount: fcmTokens.length
    })

  } catch (error) {
    console.error('Error sending notification:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
