import { useState, useRef, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { MessageBubble } from './message-bubble'
import { AnimatedAvatar } from '@/components/ui/avatar-animated'
import { MessageCircle, X, Send } from 'lucide-react'

interface Message {
  id: string
  text: string
  isBot: boolean
  timestamp: string
  sources?: { file_name: string; score: string }[] // Optional: To display sources
}

// --- CONFIGURATION ---
// This should point to your running Flask backend
const API_URL = 'http://localhost:5000/api/query'

export const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Hello! How can I help you with your educational queries today?',
      isBot: true,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
      })
    }
  ])
  const [inputValue, setInputValue] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // --- MODIFIED: THIS IS WHERE THE MAGIC HAPPENS ---
  const handleSendMessage = async () => {
    if (!inputValue.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      isBot: false,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
      })
    }

    setMessages(prev => [...prev, userMessage])
    const currentInput = inputValue
    setInputValue('')
    setIsTyping(true)

    try {
      // --- API Call ---
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ prompt: currentInput }) // The key must be "prompt"
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(
          errorData.error || 'The server responded with an error.'
        )
      }

      const data = await response.json()

      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: data.response, // Use the actual response from the backend
        isBot: true,
        timestamp: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit'
        }),
        sources: data.sources // Store the sources
      }
      setMessages(prev => [...prev, botResponse])
    } catch (error: any) {
      console.error('API Error:', error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: `Sorry, I ran into a problem: ${error.message}`,
        isBot: true,
        timestamp: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit'
        })
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      // This ensures the typing indicator always stops
      setIsTyping(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <div className='fixed bottom-6 right-6 z-50'>
      {/* Chat Window */}
      {isOpen && (
        <div
          className={cn(
            'mb-4 w-80 h-96 bg-chat-background rounded-2xl shadow-chat',
            'border border-chat-border overflow-hidden animate-scale-in',
            'flex flex-col'
          )}
        >
          {/* Header */}
          <div className='bg-gradient-primary p-4 text-white'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-3'>
                <AnimatedAvatar size='sm' />
                <div>
                  <h3 className='font-semibold text-sm'>Vajra Bot</h3>
                  <p className='text-xs opacity-90'>Online • Powered by AI</p>
                </div>
              </div>
              <Button
                variant='ghost'
                size='sm'
                onClick={() => setIsOpen(false)}
                className='text-white hover:bg-white/20 h-8 w-8 p-0'
              >
                <X className='h-4 w-4' />
              </Button>
            </div>
          </div>

          {/* Messages */}
          <div className='flex-1 overflow-y-auto p-4 bg-gradient-surface'>
            {messages.map(message => (
              <MessageBubble
                key={message.id}
                message={message.text}
                isBot={message.isBot}
                timestamp={message.timestamp}
                // sources={message.sources}
              />
            ))}
            {isTyping && (
              <MessageBubble message='' isBot={true} isTyping={true} />
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className='p-2 border-t border-gray-200 bg-white'>
            <div className='flex gap-2'>
              <Input
                value={inputValue}
                onChange={e => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder='Ask me anything...'
                className='flex-1 border-gray-300 focus:ring-blue-500'
              />
              <Button
                onClick={handleSendMessage}
                disabled={!inputValue.trim() || isTyping}
                className='bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white px-3'
              >
                <Send className='h-4 w-4' />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Chat Button */}
      <Button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'h-14 w-14 rounded-full shadow-widget', // <- Use your custom shadow
          'bg-gradient-primary hover:bg-gradient-primary', // <- Use your custom gradient
          'transition-all duration-300 hover:scale-110',
        )}
      >
        {isOpen ? (
          <X className='h-6 w-6' />
        ) : (
          <MessageCircle className='h-6 w-6' />
        )}
      </Button>
    </div>
  )
}
