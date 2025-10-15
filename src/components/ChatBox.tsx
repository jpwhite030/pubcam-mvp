'use client'

import { useState, useRef, useEffect } from 'react'
import { PaperAirplaneIcon, FaceSmileIcon } from '@heroicons/react/24/outline'

interface Message {
  id: string
  user: string
  text: string
  timestamp: Date
  avatar?: string
}

interface ChatBoxProps {
  streamId: string
}

// Mock chat messages
const mockMessages: Message[] = [
  {
    id: '1',
    user: 'StreamFan2024',
    text: 'Amazing view! Thanks for the live stream 🎉',
    timestamp: new Date(Date.now() - 5000),
  },
  {
    id: '2',
    user: 'CityExplorer',
    text: 'How long has this been going on?',
    timestamp: new Date(Date.now() - 15000),
  },
  {
    id: '3',
    user: 'NYCLocal',
    text: 'I can see my building from here!',
    timestamp: new Date(Date.now() - 30000),
  },
  {
    id: '4',
    user: 'TouristGuy',
    text: 'This is so cool, never been to NYC',
    timestamp: new Date(Date.now() - 45000),
  },
]

export default function ChatBox({ streamId }: ChatBoxProps) {
  const [messages, setMessages] = useState<Message[]>(mockMessages)
  const [newMessage, setNewMessage] = useState('')
  const [isConnected, setIsConnected] = useState(true)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Simulate receiving new messages
  useEffect(() => {
    const interval = setInterval(() => {
      const randomMessages = [
        'This is incredible!',
        'Love this stream 💙',
        'Anyone else watching from home?',
        'Perfect quality!',
        'Thanks for sharing this view',
        'How\'s the weather there?',
        '🎉🎉🎉',
        'Been watching for an hour now'
      ]
      
      const randomMessage = randomMessages[Math.floor(Math.random() * randomMessages.length)]
      const newMsg: Message = {
        id: Date.now().toString(),
        user: `Viewer${Math.floor(Math.random() * 1000)}`,
        text: randomMessage,
        timestamp: new Date(),
      }
      
      setMessages(prev => [...prev, newMsg])
    }, 8000) // Add new message every 8 seconds

    return () => clearInterval(interval)
  }, [])

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!newMessage.trim()) return

    const message: Message = {
      id: Date.now().toString(),
      user: 'You',
      text: newMessage.trim(),
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, message])
    setNewMessage('')
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 h-96 flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">Live Chat</h3>
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
            <span className="text-xs text-gray-500">
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((message) => (
          <div key={message.id} className="flex items-start space-x-2">
            <div className="w-6 h-6 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-xs text-white font-bold">
                {message.user[0].toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-gray-900 truncate">
                  {message.user}
                </span>
                <span className="text-xs text-gray-500">
                  {formatTime(message.timestamp)}
                </span>
              </div>
              <p className="text-sm text-gray-600 break-words">
                {message.text}
              </p>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Message input */}
      <div className="border-t border-gray-200 p-4">
        <form onSubmit={handleSendMessage} className="flex space-x-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
            maxLength={200}
          />
          <button
            type="submit"
            disabled={!newMessage.trim()}
            className="px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <PaperAirplaneIcon className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  )
}
