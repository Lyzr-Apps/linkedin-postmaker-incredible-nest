'use client'

import { useState } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { FiLoader, FiCopy, FiCheck, FiRefreshCw, FiEdit3, FiChevronDown, FiChevronUp } from 'react-icons/fi'

const AGENT_ID = '698da3ac9bedf36d52f84642'

const THEME_VARS = {
  '--background': '0 0% 98%',
  '--foreground': '0 0% 8%',
  '--card': '0 0% 100%',
  '--card-foreground': '0 0% 8%',
  '--primary': '0 0% 8%',
  '--primary-foreground': '0 0% 98%',
  '--secondary': '0 0% 94%',
  '--secondary-foreground': '0 0% 12%',
  '--accent': '0 80% 45%',
  '--accent-foreground': '0 0% 98%',
  '--muted': '0 0% 92%',
  '--muted-foreground': '0 0% 40%',
  '--border': '0 0% 85%',
  '--input': '0 0% 80%',
  '--ring': '0 0% 8%',
} as React.CSSProperties

interface PostResponse {
  post_content?: string
  character_count?: number
  tone_applied?: string
  hashtags?: string[]
  hook_used?: string
  writing_tips?: string[]
}

export default function Home() {
  const [topic, setTopic] = useState('')
  const [selectedTone, setSelectedTone] = useState('Professional')
  const [loading, setLoading] = useState(false)
  const [response, setResponse] = useState<PostResponse | null>(null)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [editedContent, setEditedContent] = useState('')
  const [tipsExpanded, setTipsExpanded] = useState(false)

  const toneOptions = ['Professional', 'Casual', 'Inspirational', 'Educational']

  const handleGenerate = async () => {
    if (!topic.trim()) {
      setError('Please enter a topic or idea for your post')
      return
    }

    setLoading(true)
    setError('')
    setResponse(null)
    setEditMode(false)

    try {
      const result = await callAIAgent(
        AGENT_ID,
        `Generate a LinkedIn post about: ${topic}. Tone: ${selectedTone}`
      )

      if (result?.response?.result) {
        const postData = result.response.result as PostResponse
        setResponse(postData)
        setEditedContent(postData.post_content ?? '')
      } else {
        setError('Failed to generate post. Please try again.')
      }
    } catch (err) {
      setError('An error occurred while generating the post.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = async () => {
    const contentToCopy = editMode ? editedContent : (response?.post_content ?? '')

    try {
      await navigator.clipboard.writeText(contentToCopy)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const handleRegenerate = () => {
    handleGenerate()
  }

  const toggleEditMode = () => {
    if (!editMode) {
      setEditedContent(response?.post_content ?? '')
    }
    setEditMode(!editMode)
  }

  const getCharCountColor = (count: number) => {
    if (count >= 1300 && count <= 2000) return 'text-green-600 bg-green-50 border-green-200'
    if (count > 2000) return 'text-yellow-600 bg-yellow-50 border-yellow-200'
    return 'text-muted-foreground bg-muted border-border'
  }

  return (
    <div style={THEME_VARS} className="min-h-screen bg-background text-foreground">
      <div className="max-w-3xl mx-auto px-6 py-12">
        {/* Header */}
        <header className="mb-12 text-center">
          <h1 className="font-serif text-5xl font-bold tracking-tight mb-3">
            LinkedIn Post Generator
          </h1>
          <p className="font-sans text-lg text-muted-foreground leading-relaxed">
            Create engaging, platform-optimized posts that resonate with your professional network
          </p>
        </header>

        {/* Input Section */}
        <div className="bg-card border border-border rounded-none p-8 mb-8">
          <div className="space-y-6">
            {/* Topic Input */}
            <div>
              <label className="font-sans text-sm font-medium block mb-2">
                What's on your mind?
              </label>
              <textarea
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="What would you like to post about? (e.g., lessons from a recent project, industry insights, career milestone...)"
                className="w-full min-h-[150px] px-4 py-3 border border-input rounded-none bg-background font-sans text-base leading-relaxed focus:outline-none focus:ring-2 focus:ring-ring resize-y"
              />
            </div>

            {/* Tone Selector */}
            <div>
              <label className="font-sans text-sm font-medium block mb-3">
                Select Tone
              </label>
              <div className="flex flex-wrap gap-2">
                {toneOptions.map((tone) => (
                  <button
                    key={tone}
                    onClick={() => setSelectedTone(tone)}
                    className={`px-5 py-2 rounded-none font-sans text-sm font-medium tracking-tight transition-all border ${
                      selectedTone === tone
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-secondary text-secondary-foreground border-border hover:bg-muted'
                    }`}
                  >
                    {tone}
                  </button>
                ))}
              </div>
            </div>

            {/* Character Guidance */}
            <p className="text-sm text-muted-foreground font-sans">
              Optimal LinkedIn posts: 1300-2000 characters
            </p>

            {/* Generate Button */}
            <button
              onClick={handleGenerate}
              disabled={loading || !topic.trim()}
              className="w-full bg-primary text-primary-foreground px-6 py-4 rounded-none font-sans font-medium text-base tracking-tight hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <FiLoader className="animate-spin" size={20} />
                  Generating...
                </>
              ) : (
                'Generate Post'
              )}
            </button>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-none text-sm font-sans">
                {error}
              </div>
            )}
          </div>
        </div>

        {/* Output Section */}
        {response && (
          <div className="space-y-6">
            {/* Generated Post Card */}
            <div className="bg-card border border-border rounded-none p-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-serif text-2xl font-bold tracking-tight">
                  Your LinkedIn Post
                </h2>
                <div className="flex items-center gap-2">
                  {response.character_count !== undefined && (
                    <span className={`px-3 py-1 rounded-none text-xs font-sans font-medium border ${getCharCountColor(response.character_count)}`}>
                      {response.character_count} characters
                    </span>
                  )}
                </div>
              </div>

              {editMode ? (
                <textarea
                  value={editedContent}
                  onChange={(e) => setEditedContent(e.target.value)}
                  className="w-full min-h-[300px] px-4 py-3 border border-input rounded-none bg-background font-sans text-base leading-relaxed focus:outline-none focus:ring-2 focus:ring-ring resize-y"
                />
              ) : (
                <div className="font-sans text-base leading-relaxed whitespace-pre-wrap text-card-foreground">
                  {response.post_content ?? ''}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 mt-6">
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2 rounded-none font-sans text-sm font-medium tracking-tight hover:opacity-90 transition-opacity"
                >
                  {copied ? (
                    <>
                      <FiCheck size={16} />
                      Copied!
                    </>
                  ) : (
                    <>
                      <FiCopy size={16} />
                      Copy to Clipboard
                    </>
                  )}
                </button>

                <button
                  onClick={handleRegenerate}
                  className="flex items-center gap-2 bg-secondary text-secondary-foreground border border-border px-5 py-2 rounded-none font-sans text-sm font-medium tracking-tight hover:bg-muted transition-colors"
                >
                  <FiRefreshCw size={16} />
                  Regenerate
                </button>

                <button
                  onClick={toggleEditMode}
                  className="flex items-center gap-2 bg-secondary text-secondary-foreground border border-border px-5 py-2 rounded-none font-sans text-sm font-medium tracking-tight hover:bg-muted transition-colors"
                >
                  <FiEdit3 size={16} />
                  {editMode ? 'View' : 'Edit'}
                </button>
              </div>
            </div>

            {/* Hashtags Display */}
            {Array.isArray(response.hashtags) && response.hashtags.length > 0 && (
              <div className="bg-card border border-border rounded-none p-6">
                <h3 className="font-serif text-xl font-bold tracking-tight mb-3">
                  Suggested Hashtags
                </h3>
                <div className="flex flex-wrap gap-2">
                  {response.hashtags.map((hashtag, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-secondary text-secondary-foreground border border-border rounded-none text-sm font-sans font-medium"
                    >
                      {hashtag.startsWith('#') ? hashtag : `#${hashtag}`}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Hook Display */}
            {response.hook_used && (
              <div className="bg-card border border-border rounded-none p-6">
                <h3 className="font-serif text-xl font-bold tracking-tight mb-3">
                  Opening Hook
                </h3>
                <p className="font-sans text-base leading-relaxed text-card-foreground">
                  {response.hook_used}
                </p>
              </div>
            )}

            {/* Writing Tips Panel */}
            {Array.isArray(response.writing_tips) && response.writing_tips.length > 0 && (
              <div className="bg-card border border-border rounded-none p-6">
                <button
                  onClick={() => setTipsExpanded(!tipsExpanded)}
                  className="flex items-center justify-between w-full text-left"
                >
                  <h3 className="font-serif text-xl font-bold tracking-tight">
                    Writing Tips
                  </h3>
                  {tipsExpanded ? (
                    <FiChevronUp size={20} />
                  ) : (
                    <FiChevronDown size={20} />
                  )}
                </button>

                {tipsExpanded && (
                  <ul className="mt-4 space-y-2">
                    {response.writing_tips.map((tip, index) => (
                      <li
                        key={index}
                        className="font-sans text-sm leading-relaxed text-card-foreground pl-4 relative before:content-['•'] before:absolute before:left-0 before:text-accent"
                      >
                        {tip}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Tone Applied */}
            {response.tone_applied && (
              <div className="bg-muted border border-border rounded-none p-4 text-center">
                <p className="font-sans text-sm text-muted-foreground">
                  Tone applied: <span className="font-medium text-foreground">{response.tone_applied}</span>
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
