import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import {
  ChevronRight,
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  Target,
  Users,
  MapPin,
  TrendingUp,
  Sparkles,
  Loader2,
  Lightbulb,
  Zap,
  Calendar,
  DollarSign,
  Send,
  Brain
} from 'lucide-react'
import { callAIAgent } from '@/utils/aiAgent'
import type { NormalizedAgentResponse } from '@/utils/aiAgent'
import { cn } from '@/lib/utils'

// =============================================================================
// TypeScript Interfaces (from actual test response)
// =============================================================================

interface ChecklistItem {
  item: string
  status: 'complete' | 'incomplete'
  recommendation: string
}

interface ChecklistCategory {
  category: string
  items: ChecklistItem[]
}

interface ValidationResults {
  overall_status: string
  critical_issues: string[]
  warnings: string[]
  suggestions: string[]
}

interface OptimizationRecommendation {
  area: string
  priority: 'high' | 'medium' | 'low'
  recommendation: string
  expected_impact: string
}

interface AgentResult {
  checklist: ChecklistCategory[]
  validation_results: ValidationResults
  optimization_recommendations: OptimizationRecommendation[]
  next_steps: string[]
  readiness_score: number
}

interface CampaignData {
  campaignName: string
  objective: string
  budget: string
  budgetType: string
  startDate: string
  endDate: string
  location: string
  ageMin: string
  ageMax: string
  gender: string
  interests: string
  primaryText: string
  headline: string
  description: string
  ctaButton: string
  destinationUrl: string
}

// =============================================================================
// Agent Configuration
// =============================================================================

const AGENT_ID = "697054351d92f5e2dd228430"

// Campaign objectives with guidance
const OBJECTIVES = [
  {
    value: 'Awareness',
    label: 'Awareness',
    description: 'Increase brand awareness and reach',
    useCase: 'Best for: New brands, product launches',
    icon: Sparkles
  },
  {
    value: 'Traffic',
    label: 'Traffic',
    description: 'Drive people to your website or app',
    useCase: 'Best for: Blog posts, product pages',
    icon: TrendingUp
  },
  {
    value: 'Engagement',
    label: 'Engagement',
    description: 'Get more likes, comments, shares',
    useCase: 'Best for: Social media growth, community building',
    icon: Users
  },
  {
    value: 'Leads',
    label: 'Leads',
    description: 'Collect contact information',
    useCase: 'Best for: Email list building, sign-ups',
    icon: Target
  },
  {
    value: 'Sales',
    label: 'Sales',
    description: 'Drive purchases and conversions',
    useCase: 'Best for: E-commerce, product sales',
    icon: DollarSign
  }
]

const CTA_BUTTONS = [
  { value: 'Learn More', label: 'Learn More', bestFor: 'Awareness, Traffic' },
  { value: 'Shop Now', label: 'Shop Now', bestFor: 'Sales' },
  { value: 'Sign Up', label: 'Sign Up', bestFor: 'Leads' },
  { value: 'Download', label: 'Download', bestFor: 'Leads, Traffic' },
  { value: 'Get Quote', label: 'Get Quote', bestFor: 'Leads' },
  { value: 'Contact Us', label: 'Contact Us', bestFor: 'Leads' }
]

// =============================================================================
// Sub-Components
// =============================================================================

function ObjectiveSelector({ value, onChange, onSelect }: {
  value: string
  onChange: (value: string) => void
  onSelect: () => void
}) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Choose Your Campaign Objective</h3>
        <p className="text-sm text-gray-600">This determines how Meta optimizes your campaign</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {OBJECTIVES.map((obj) => {
          const Icon = obj.icon
          const isSelected = value === obj.value

          return (
            <button
              key={obj.value}
              type="button"
              onClick={() => {
                onChange(obj.value)
                onSelect()
              }}
              className={cn(
                "p-4 rounded-lg border-2 text-left transition-all",
                isSelected
                  ? "border-blue-500 bg-blue-50 shadow-md"
                  : "border-gray-200 hover:border-blue-300 hover:shadow-sm"
              )}
            >
              <div className="flex items-start gap-3">
                <div className={cn(
                  "h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0",
                  isSelected ? "bg-blue-500 text-white" : "bg-gray-100 text-gray-600"
                )}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className={cn(
                      "font-semibold",
                      isSelected ? "text-blue-900" : "text-gray-900"
                    )}>
                      {obj.label}
                    </h4>
                    {isSelected && <CheckCircle className="h-4 w-4 text-blue-600" />}
                  </div>
                  <p className="text-sm text-gray-600 mb-1">{obj.description}</p>
                  <p className="text-xs text-gray-500">{obj.useCase}</p>
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function FieldWithAI({
  label,
  value,
  onChange,
  placeholder,
  type = 'input',
  maxLength,
  hint,
  aiSuggestion,
  validationStatus,
  required = false,
  rows = 3
}: {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder: string
  type?: 'input' | 'textarea'
  maxLength?: number
  hint?: string
  aiSuggestion?: string
  validationStatus?: 'good' | 'warning' | 'error'
  required?: boolean
  rows?: number
}) {
  const [showAI, setShowAI] = useState(false)

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium">
          {label} {required && <span className="text-red-500">*</span>}
        </Label>
        {maxLength && (
          <span className={cn(
            "text-xs",
            value.length > maxLength * 0.9 ? "text-amber-600" : "text-gray-500"
          )}>
            {value.length}/{maxLength}
          </span>
        )}
      </div>

      {type === 'textarea' ? (
        <Textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          maxLength={maxLength}
          rows={rows}
          className={cn(
            validationStatus === 'good' && "border-green-500 focus-visible:ring-green-500",
            validationStatus === 'warning' && "border-amber-500 focus-visible:ring-amber-500",
            validationStatus === 'error' && "border-red-500 focus-visible:ring-red-500"
          )}
        />
      ) : (
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          maxLength={maxLength}
          className={cn(
            validationStatus === 'good' && "border-green-500 focus-visible:ring-green-500",
            validationStatus === 'warning' && "border-amber-500 focus-visible:ring-amber-500",
            validationStatus === 'error' && "border-red-500 focus-visible:ring-red-500"
          )}
        />
      )}

      {hint && (
        <p className="text-xs text-gray-500 flex items-center gap-1">
          <Lightbulb className="h-3 w-3" />
          {hint}
        </p>
      )}

      {aiSuggestion && (
        <div className="mt-2">
          <button
            type="button"
            onClick={() => setShowAI(!showAI)}
            className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
          >
            <Sparkles className="h-3 w-3" />
            {showAI ? 'Hide AI suggestion' : 'View AI suggestion'}
          </button>
          {showAI && (
            <div className="mt-2 p-3 bg-purple-50 border border-purple-200 rounded-lg">
              <div className="flex items-start gap-2">
                <Brain className="h-4 w-4 text-purple-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-purple-900">{aiSuggestion}</p>
                  <button
                    type="button"
                    onClick={() => onChange(aiSuggestion)}
                    className="mt-2 text-xs text-purple-700 hover:text-purple-800 font-medium"
                  >
                    Use this suggestion
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {validationStatus === 'good' && value && (
        <div className="flex items-center gap-1 text-xs text-green-600">
          <CheckCircle className="h-3 w-3" />
          <span>Looks good!</span>
        </div>
      )}
      {validationStatus === 'warning' && value && (
        <div className="flex items-center gap-1 text-xs text-amber-600">
          <AlertTriangle className="h-3 w-3" />
          <span>Could be improved</span>
        </div>
      )}
      {validationStatus === 'error' && !value && required && (
        <div className="flex items-center gap-1 text-xs text-red-600">
          <AlertCircle className="h-3 w-3" />
          <span>This field is required</span>
        </div>
      )}
    </div>
  )
}

function OptimizationCard({ recommendation }: { recommendation: OptimizationRecommendation }) {
  return (
    <Card className="border-l-4 border-l-purple-500">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold text-gray-900 flex items-center gap-2">
            <Zap className="h-4 w-4 text-purple-600" />
            {recommendation.area}
          </CardTitle>
          <Badge variant={
            recommendation.priority === 'high' ? 'destructive' :
            recommendation.priority === 'medium' ? 'default' : 'secondary'
          } className="text-xs">
            {recommendation.priority} priority
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <p className="text-sm text-gray-700">{recommendation.recommendation}</p>
        <div className="flex items-start gap-2 p-2 bg-purple-50 rounded">
          <TrendingUp className="h-3 w-3 text-purple-700 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-purple-700 font-medium">{recommendation.expected_impact}</p>
        </div>
      </CardContent>
    </Card>
  )
}

function ReadinessPanel({ score, criticalIssues, warnings }: {
  score: number
  criticalIssues: string[]
  warnings: string[]
}) {
  return (
    <Card className={cn(
      "border-2",
      score >= 80 ? "border-green-500 bg-green-50" :
      score >= 50 ? "border-amber-500 bg-amber-50" : "border-red-500 bg-red-50"
    )}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Campaign Readiness</CardTitle>
          <div className="text-right">
            <div className={cn(
              "text-3xl font-bold",
              score >= 80 ? "text-green-600" :
              score >= 50 ? "text-amber-600" : "text-red-600"
            )}>
              {score}
            </div>
            <div className="text-xs text-gray-600">out of 100</div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <Progress value={score} className="h-3" />

        <div className="text-sm font-medium">
          {score >= 80 && (
            <div className="flex items-center gap-2 text-green-700">
              <CheckCircle className="h-4 w-4" />
              <span>Ready to launch!</span>
            </div>
          )}
          {score >= 50 && score < 80 && (
            <div className="flex items-center gap-2 text-amber-700">
              <AlertTriangle className="h-4 w-4" />
              <span>Almost ready - complete required items</span>
            </div>
          )}
          {score < 50 && (
            <div className="flex items-center gap-2 text-red-700">
              <AlertCircle className="h-4 w-4" />
              <span>Complete setup to launch campaign</span>
            </div>
          )}
        </div>

        {criticalIssues.length > 0 && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Critical Issues ({criticalIssues.length})</AlertTitle>
            <AlertDescription>
              <ul className="list-disc list-inside space-y-1 mt-2 text-sm">
                {criticalIssues.map((issue, i) => (
                  <li key={i}>{issue}</li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        )}

        {warnings.length > 0 && (
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Warnings ({warnings.length})</AlertTitle>
            <AlertDescription>
              <ul className="list-disc list-inside space-y-1 mt-2 text-sm">
                {warnings.map((warning, i) => (
                  <li key={i}>{warning}</li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  )
}

// =============================================================================
// Main Component
// =============================================================================

export default function Home() {
  const [step, setStep] = useState<'objective' | 'audience' | 'creative' | 'budget' | 'review'>('objective')
  const [loading, setLoading] = useState(false)
  const [agentResponse, setAgentResponse] = useState<AgentResult | null>(null)
  const [autoValidating, setAutoValidating] = useState(false)

  const [campaignData, setCampaignData] = useState<CampaignData>({
    campaignName: '',
    objective: '',
    budget: '',
    budgetType: 'Daily',
    startDate: '',
    endDate: '',
    location: '',
    ageMin: '18',
    ageMax: '65',
    gender: 'All',
    interests: '',
    primaryText: '',
    headline: '',
    description: '',
    ctaButton: '',
    destinationUrl: ''
  })

  const handleFieldChange = (field: keyof CampaignData, value: string) => {
    setCampaignData(prev => ({ ...prev, [field]: value }))
  }

  // Auto-validate when key fields change
  useEffect(() => {
    const timer = setTimeout(() => {
      if (campaignData.campaignName && campaignData.objective) {
        validateCampaign()
      }
    }, 2000)

    return () => clearTimeout(timer)
  }, [
    campaignData.campaignName,
    campaignData.objective,
    campaignData.budget,
    campaignData.location,
    campaignData.headline,
    campaignData.primaryText
  ])

  const validateCampaign = async () => {
    setAutoValidating(true)

    const validationMessage = `
I'm starting a new campaign with objective ${campaignData.objective}. What do I need to set up? Here's my current setup:
Campaign Name: ${campaignData.campaignName || 'Not set'}
Budget: ${campaignData.budget ? `$${campaignData.budget}` : 'Not set'}
Objective: ${campaignData.objective || 'Not set'}
Location: ${campaignData.location || 'Not set'}
Age Range: ${campaignData.ageMin}-${campaignData.ageMax}
Headline: ${campaignData.headline || 'Not set'}
Primary Text: ${campaignData.primaryText || 'Not set'}
CTA: ${campaignData.ctaButton || 'Not set'}
Destination URL: ${campaignData.destinationUrl || 'Not set'}
    `.trim()

    const result = await callAIAgent(validationMessage, AGENT_ID)

    if (result.success && result.response.status === 'success') {
      setAgentResponse(result.response.result as AgentResult)
    }

    setAutoValidating(false)
  }

  const handleGetAIReview = async () => {
    setLoading(true)
    await validateCampaign()
    setLoading(false)
  }

  const readinessScore = agentResponse?.readiness_score || 0
  const criticalIssues = agentResponse?.validation_results?.critical_issues || []
  const warnings = agentResponse?.validation_results?.warnings || []
  const recommendations = agentResponse?.optimization_recommendations || []

  // Calculate field validation status
  const getFieldStatus = (fieldName: string): 'good' | 'warning' | 'error' | undefined => {
    if (!agentResponse) return undefined

    const categoryMap: Record<string, string[]> = {
      'Campaign Setup': ['campaignName', 'objective', 'budget'],
      'Audience': ['location', 'ageMin', 'ageMax'],
      'Creative': ['headline', 'primaryText', 'ctaButton'],
      'Budget': ['budget', 'startDate']
    }

    for (const category of agentResponse.checklist || []) {
      const fieldsInCategory = categoryMap[category.category] || []
      if (fieldsInCategory.includes(fieldName)) {
        const item = category.items.find(i => i.item.toLowerCase().includes(fieldName.toLowerCase()))
        if (item) {
          return item.status === 'complete' ? 'good' : 'error'
        }
      }
    }

    return undefined
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <div className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">AI-Powered Campaign Builder</h1>
              <p className="text-sm text-gray-600 mt-1">
                Get intelligent guidance as you build your Meta campaign
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                onClick={handleGetAIReview}
                disabled={loading || autoValidating}
                variant="outline"
                className="border-purple-300 text-purple-700 hover:bg-purple-50"
              >
                {loading || autoValidating ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Brain className="h-4 w-4 mr-2" />
                )}
                Get AI Review
              </Button>
              <div className={cn(
                "px-4 py-2 rounded-lg font-semibold text-lg",
                readinessScore >= 80 ? "bg-green-100 text-green-700" :
                readinessScore >= 50 ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"
              )}>
                {readinessScore}/100
              </div>
            </div>
          </div>

          {/* Progress Steps */}
          <div className="mt-6 flex items-center gap-2">
            {[
              { id: 'objective', label: 'Objective' },
              { id: 'audience', label: 'Audience' },
              { id: 'creative', label: 'Creative' },
              { id: 'budget', label: 'Budget' },
              { id: 'review', label: 'Review' }
            ].map((s, idx) => (
              <div key={s.id} className="flex items-center flex-1">
                <button
                  onClick={() => setStep(s.id as any)}
                  className={cn(
                    "flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                    step === s.id
                      ? "bg-blue-600 text-white shadow-md"
                      : "bg-white text-gray-600 hover:bg-gray-50 border"
                  )}
                >
                  {s.label}
                </button>
                {idx < 4 && <ChevronRight className="h-4 w-4 text-gray-400 mx-1" />}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Main Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Objective Step */}
            {step === 'objective' && (
              <Card>
                <CardContent className="pt-6">
                  <ObjectiveSelector
                    value={campaignData.objective}
                    onChange={(v) => handleFieldChange('objective', v)}
                    onSelect={() => setTimeout(() => setStep('audience'), 300)}
                  />

                  <Separator className="my-6" />

                  <FieldWithAI
                    label="Campaign Name"
                    value={campaignData.campaignName}
                    onChange={(v) => handleFieldChange('campaignName', v)}
                    placeholder="e.g., Summer Sale 2026"
                    hint="Use a descriptive name that reflects your campaign goal"
                    validationStatus={getFieldStatus('campaignName')}
                    required
                  />

                  <div className="mt-6 flex justify-end">
                    <Button onClick={() => setStep('audience')} disabled={!campaignData.objective}>
                      Continue to Audience
                      <ChevronRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Audience Step */}
            {step === 'audience' && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-blue-600" />
                    Target Audience
                  </CardTitle>
                  <CardDescription>Define who will see your ads</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FieldWithAI
                    label="Location"
                    value={campaignData.location}
                    onChange={(v) => handleFieldChange('location', v)}
                    placeholder="e.g., United States, New York, San Francisco"
                    hint="Target specific countries, regions, or cities"
                    validationStatus={getFieldStatus('location')}
                    required
                  />

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label className="text-sm font-medium">Age Min *</Label>
                      <Input
                        type="number"
                        value={campaignData.ageMin}
                        onChange={(e) => handleFieldChange('ageMin', e.target.value)}
                        placeholder="18"
                        className="mt-2"
                      />
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Age Max *</Label>
                      <Input
                        type="number"
                        value={campaignData.ageMax}
                        onChange={(e) => handleFieldChange('ageMax', e.target.value)}
                        placeholder="65"
                        className="mt-2"
                      />
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Gender</Label>
                      <Select value={campaignData.gender} onValueChange={(v) => handleFieldChange('gender', v)}>
                        <SelectTrigger className="mt-2">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="All">All</SelectItem>
                          <SelectItem value="Male">Male</SelectItem>
                          <SelectItem value="Female">Female</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <FieldWithAI
                    label="Interests & Behaviors"
                    value={campaignData.interests}
                    onChange={(v) => handleFieldChange('interests', v)}
                    placeholder="e.g., Fitness, Technology, Online shopping"
                    type="textarea"
                    hint="Target people based on their interests and online behaviors"
                    rows={2}
                  />

                  {campaignData.location && (
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="flex items-start gap-3">
                        <MapPin className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-blue-900">Estimated Reach</p>
                          <p className="text-xs text-blue-700 mt-1">
                            Target audience size: Calculating based on your criteria...
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex justify-between pt-4">
                    <Button variant="outline" onClick={() => setStep('objective')}>
                      Back
                    </Button>
                    <Button onClick={() => setStep('creative')} disabled={!campaignData.location}>
                      Continue to Creative
                      <ChevronRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Creative Step */}
            {step === 'creative' && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-blue-600" />
                    Ad Creative
                  </CardTitle>
                  <CardDescription>Create compelling ad copy that converts</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FieldWithAI
                    label="Headline"
                    value={campaignData.headline}
                    onChange={(v) => handleFieldChange('headline', v)}
                    placeholder="e.g., Save 40% on Summer Collection"
                    maxLength={40}
                    hint="Keep it short and attention-grabbing"
                    aiSuggestion={campaignData.objective === 'Sales' ? "Limited Time: 40% Off Everything - Shop Now!" : "Discover Amazing Deals This Summer"}
                    validationStatus={getFieldStatus('headline')}
                    required
                  />

                  <FieldWithAI
                    label="Primary Text"
                    value={campaignData.primaryText}
                    onChange={(v) => handleFieldChange('primaryText', v)}
                    placeholder="e.g., Don't miss out on our biggest sale of the year! Get up to 40% off on all items..."
                    type="textarea"
                    maxLength={125}
                    hint="First 50 characters are most visible - make them count"
                    aiSuggestion="Don't miss our biggest sale yet! Get 40% off everything + free shipping on orders over $50. Limited time only - shop now before it's gone!"
                    validationStatus={getFieldStatus('primaryText')}
                    required
                    rows={4}
                  />

                  <FieldWithAI
                    label="Description"
                    value={campaignData.description}
                    onChange={(v) => handleFieldChange('description', v)}
                    placeholder="Additional details about your offer (optional)"
                    hint="Appears in some placements - use for extra details"
                  />

                  <div>
                    <Label className="text-sm font-medium">Call-to-Action Button *</Label>
                    <Select value={campaignData.ctaButton} onValueChange={(v) => handleFieldChange('ctaButton', v)}>
                      <SelectTrigger className="mt-2">
                        <SelectValue placeholder="Select CTA" />
                      </SelectTrigger>
                      <SelectContent>
                        {CTA_BUTTONS.map(cta => (
                          <SelectItem key={cta.value} value={cta.value}>
                            <div className="flex items-center justify-between w-full">
                              <span>{cta.label}</span>
                              <span className="text-xs text-gray-500 ml-4">Best for: {cta.bestFor}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {campaignData.ctaButton && (
                      <p className="text-xs text-gray-600 mt-1 flex items-center gap-1">
                        <CheckCircle className="h-3 w-3 text-green-600" />
                        Good choice for {campaignData.objective} campaigns
                      </p>
                    )}
                  </div>

                  <FieldWithAI
                    label="Destination URL"
                    value={campaignData.destinationUrl}
                    onChange={(v) => handleFieldChange('destinationUrl', v)}
                    placeholder="https://yourwebsite.com/landing-page"
                    hint="Where people go when they click your ad"
                    validationStatus={campaignData.destinationUrl.startsWith('http') ? 'good' : undefined}
                    required
                  />

                  <div className="flex justify-between pt-4">
                    <Button variant="outline" onClick={() => setStep('audience')}>
                      Back
                    </Button>
                    <Button onClick={() => setStep('budget')} disabled={!campaignData.headline || !campaignData.primaryText}>
                      Continue to Budget
                      <ChevronRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Budget Step */}
            {step === 'budget' && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-blue-600" />
                    Budget & Schedule
                  </CardTitle>
                  <CardDescription>Set your budget and campaign dates</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm font-medium">Budget Amount *</Label>
                      <div className="relative mt-2">
                        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                          type="number"
                          value={campaignData.budget}
                          onChange={(e) => handleFieldChange('budget', e.target.value)}
                          placeholder="500"
                          className="pl-9"
                        />
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Budget Type *</Label>
                      <Select value={campaignData.budgetType} onValueChange={(v) => handleFieldChange('budgetType', v)}>
                        <SelectTrigger className="mt-2">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Daily">Daily Budget</SelectItem>
                          <SelectItem value="Lifetime">Lifetime Budget</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {campaignData.budget && (
                    <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                      <div className="flex items-start gap-3">
                        <Lightbulb className="h-5 w-5 text-purple-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-purple-900">Budget Recommendation</p>
                          <p className="text-xs text-purple-700 mt-1">
                            For {campaignData.objective} campaigns, a minimum daily budget of $5-10 is recommended for optimal delivery.
                            {parseInt(campaignData.budget) < 5 && " Your current budget may limit ad delivery."}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <Separator />

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm font-medium flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        Start Date *
                      </Label>
                      <Input
                        type="date"
                        value={campaignData.startDate}
                        onChange={(e) => handleFieldChange('startDate', e.target.value)}
                        className="mt-2"
                      />
                    </div>
                    <div>
                      <Label className="text-sm font-medium flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        End Date
                      </Label>
                      <Input
                        type="date"
                        value={campaignData.endDate}
                        onChange={(e) => handleFieldChange('endDate', e.target.value)}
                        className="mt-2"
                      />
                      <p className="text-xs text-gray-500 mt-1">Leave blank for ongoing campaign</p>
                    </div>
                  </div>

                  <div className="flex justify-between pt-4">
                    <Button variant="outline" onClick={() => setStep('creative')}>
                      Back
                    </Button>
                    <Button onClick={() => setStep('review')} disabled={!campaignData.budget || !campaignData.startDate}>
                      Review Campaign
                      <ChevronRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Review Step */}
            {step === 'review' && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Campaign Summary</CardTitle>
                    <CardDescription>Review your campaign before launching</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-500">Campaign Name</p>
                        <p className="font-medium">{campaignData.campaignName || 'Not set'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Objective</p>
                        <Badge>{campaignData.objective}</Badge>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Budget</p>
                        <p className="font-medium">${campaignData.budget} ({campaignData.budgetType})</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Schedule</p>
                        <p className="font-medium">
                          {campaignData.startDate} - {campaignData.endDate || 'Ongoing'}
                        </p>
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <p className="text-sm text-gray-500 mb-2">Audience</p>
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="outline">{campaignData.location}</Badge>
                        <Badge variant="outline">Age {campaignData.ageMin}-{campaignData.ageMax}</Badge>
                        {campaignData.gender !== 'All' && <Badge variant="outline">{campaignData.gender}</Badge>}
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <p className="text-sm text-gray-500 mb-2">Ad Creative</p>
                      <div className="space-y-2">
                        <div className="p-3 bg-gray-50 rounded">
                          <p className="text-xs text-gray-600">Headline</p>
                          <p className="font-medium">{campaignData.headline}</p>
                        </div>
                        <div className="p-3 bg-gray-50 rounded">
                          <p className="text-xs text-gray-600">Primary Text</p>
                          <p className="text-sm">{campaignData.primaryText}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary">{campaignData.ctaButton}</Badge>
                          <span className="text-sm text-gray-600">→</span>
                          <a href={campaignData.destinationUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline">
                            {campaignData.destinationUrl}
                          </a>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <div className="flex items-center justify-between p-6 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg text-white">
                  <div>
                    <h3 className="font-semibold text-lg">Ready to Launch?</h3>
                    <p className="text-sm text-blue-100 mt-1">
                      {readinessScore >= 80
                        ? "All checks passed! Your campaign is ready to go live."
                        : `Complete ${criticalIssues.length} critical item(s) to enable launch`
                      }
                    </p>
                  </div>
                  <Button
                    size="lg"
                    disabled={readinessScore < 80}
                    className="bg-white text-blue-600 hover:bg-blue-50"
                  >
                    <Send className="h-5 w-5 mr-2" />
                    Launch Campaign
                  </Button>
                </div>

                <Button variant="outline" onClick={() => setStep('budget')} className="w-full">
                  Back to Budget
                </Button>
              </div>
            )}
          </div>

          {/* Right Column - AI Assistance & Readiness */}
          <div className="space-y-6">
            <ReadinessPanel
              score={readinessScore}
              criticalIssues={criticalIssues}
              warnings={warnings}
            />

            {recommendations.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-900">AI Recommendations</h3>
                {recommendations.map((rec, i) => (
                  <OptimizationCard key={i} recommendation={rec} />
                ))}
              </div>
            )}

            {agentResponse?.next_steps && agentResponse.next_steps.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Next Steps</CardTitle>
                </CardHeader>
                <CardContent>
                  <ol className="list-decimal list-inside space-y-2">
                    {agentResponse.next_steps.map((step, i) => (
                      <li key={i} className="text-sm text-gray-700">{step}</li>
                    ))}
                  </ol>
                </CardContent>
              </Card>
            )}

            {autoValidating && (
              <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                <div className="flex items-center gap-3">
                  <Loader2 className="h-5 w-5 text-purple-600 animate-spin flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-purple-900">AI Analyzing...</p>
                    <p className="text-xs text-purple-700 mt-0.5">Validating your campaign setup</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
