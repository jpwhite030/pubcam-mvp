export interface Stream {
  id: string
  title: string
  location: string
  viewers: number
  thumbnail: string
  isLive: boolean
  category: string
}

export interface Event {
  id: string
  title: string
  description: string
  location: string
  date: string
  time: string
  category: string
  streamCount: number
  attendees: number
  thumbnail: string
  isLive: boolean
  isFeatured: boolean
}

export interface User {
  id: string
  email: string
  displayName?: string
  avatar?: string
  createdAt: Date
  lastSeen: Date
}

export interface Streamer {
  id: string
  name: string
  avatar: string
  verified: boolean
  followers: number
}

export interface ChatMessage {
  id: string
  streamId: string
  userId: string
  username: string
  message: string
  timestamp: Date
  avatar?: string
}
