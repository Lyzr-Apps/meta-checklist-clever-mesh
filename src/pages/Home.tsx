import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Checkbox } from '@/components/ui/checkbox'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import {
  Plus,
  ChevronRight,
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  Info,
  Target,
  Users,
  Image as ImageIcon,
  DollarSign,
  BarChart,
  Settings,
  Send,
  Loader2,
  Save,
  Calendar,
  MapPin,
  TrendingUp,
  Sparkles,
  FileText,
  Play,
  Eye,
  Edit,
  RefreshCw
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
  // Campaign Level
  campaignName: string
  buyingType: string
  objective: string
  specialAdCategories: string[]
  campaignBudgetOptimization: boolean
  abTestEnabled: boolean

  // Ad Set Level
  adSetName: string
  conversionLocation: string
  performanceGoal: string
  budget: string
  budgetType: string
  startDate: string
  endDate: string
  location: string
  ageMin: string
  ageMax: string
  gender: string
  detailedTargeting: string
  placementType: string

  // Ad Level
  adName: string
  facebookPage: string
  instagramAccount: string
  adFormat: string
  primaryText: string
  headline: string
  description: string
  ctaButton: string
  destinationUrl: string
  utmParameters: string
}

interface Campaign {
  id: string
  name: string
  objective: string
  status: 'draft' | 'active' | 'paused' | 'completed'
  completionPercentage: number
  lastModified: string
  budget: number
  readinessScore: number
}

// =============================================================================
// Agent Configuration
// =============================================================================

const AGENT_ID = "697054351d92f5e2dd228430"

// =============================================================================
// Sub-Components (defined outside to prevent re-creation)
// =============================================================================

function DashboardView({ onCreateCampaign, campaigns, onEditCampaign }: {
  onCreateCampaign: () => void
  campaigns: Campaign[]
  onEditCampaign: (id: string) => void
}) {
  const activeCampaigns = campaigns.filter(c => c.status === 'active').length
  const draftCampaigns = campaigns.filter(c => c.status === 'draft').length

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Campaign Dashboard</h1>
          <p className="text-gray-500 mt-1">Manage your Meta advertising campaigns</p>
        </div>
        <Button onClick={onCreateCampaign} size="lg" className="bg-blue-600 hover:bg-blue-700">
          <Plus className="h-5 w-5 mr-2" />
          Create Campaign
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Active Campaigns</CardDescription>
            <CardTitle className="text-3xl text-blue-600">{activeCampaigns}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center text-sm text-gray-600">
              <TrendingUp className="h-4 w-4 mr-1 text-green-600" />
              <span>Running campaigns</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Draft Campaigns</CardDescription>
            <CardTitle className="text-3xl text-amber-600">{draftCampaigns}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center text-sm text-gray-600">
              <FileText className="h-4 w-4 mr-1 text-amber-600" />
              <span>Campaigns in progress</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Budget</CardDescription>
            <CardTitle className="text-3xl text-emerald-600">
              ${campaigns.reduce((sum, c) => sum + c.budget, 0).toLocaleString()}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center text-sm text-gray-600">
              <DollarSign className="h-4 w-4 mr-1 text-emerald-600" />
              <span>Across all campaigns</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Campaigns Grid */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Campaigns</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {campaigns.map((campaign) => (
            <Card key={campaign.id} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => onEditCampaign(campaign.id)}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle className="text-lg">{campaign.name}</CardTitle>
                  <Badge variant={
                    campaign.status === 'active' ? 'default' :
                    campaign.status === 'draft' ? 'secondary' : 'outline'
                  }>
                    {campaign.status}
                  </Badge>
                </div>
                <CardDescription className="flex items-center gap-1 mt-1">
                  <Target className="h-3 w-3" />
                  {campaign.objective}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-gray-600">Completion</span>
                    <span className="font-medium">{campaign.completionPercentage}%</span>
                  </div>
                  <Progress value={campaign.completionPercentage} className="h-2" />
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Readiness Score</span>
                  <span className={cn(
                    "font-semibold",
                    campaign.readinessScore >= 80 ? "text-green-600" :
                    campaign.readinessScore >= 50 ? "text-amber-600" : "text-red-600"
                  )}>
                    {campaign.readinessScore}/100
                  </span>
                </div>

                <Separator />

                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500 flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {campaign.lastModified}
                  </span>
                  <span className="font-medium text-gray-900">${campaign.budget}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}

function StageIndicator({ currentStage, readinessScore }: { currentStage: string, readinessScore: number }) {
  const stages = [
    { id: 'campaign', label: 'Campaign', icon: Target },
    { id: 'adset', label: 'Ad Set', icon: Users },
    { id: 'ad', label: 'Ad', icon: ImageIcon }
  ]

  const currentIndex = stages.findIndex(s => s.id === currentStage)

  return (
    <div className="space-y-2">
      {stages.map((stage, index) => {
        const Icon = stage.icon
        const isActive = stage.id === currentStage
        const isCompleted = index < currentIndex

        return (
          <div key={stage.id} className={cn(
            "flex items-center gap-3 p-3 rounded-lg transition-colors",
            isActive ? "bg-blue-50 border-2 border-blue-500" :
            isCompleted ? "bg-green-50" : "bg-gray-50"
          )}>
            <div className={cn(
              "h-8 w-8 rounded-full flex items-center justify-center",
              isActive ? "bg-blue-500 text-white" :
              isCompleted ? "bg-green-500 text-white" : "bg-gray-300 text-gray-600"
            )}>
              {isCompleted ? <CheckCircle className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
            </div>
            <span className={cn(
              "font-medium",
              isActive ? "text-blue-900" : isCompleted ? "text-green-900" : "text-gray-600"
            )}>
              {stage.label}
            </span>
          </div>
        )
      })}

      <Separator className="my-4" />

      <div className="p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Readiness Score</span>
          <span className={cn(
            "text-2xl font-bold",
            readinessScore >= 80 ? "text-green-600" :
            readinessScore >= 50 ? "text-amber-600" : "text-red-600"
          )}>
            {readinessScore}
          </span>
        </div>
        <Progress value={readinessScore} className="h-3" />
        <p className="text-xs text-gray-600 mt-2">
          {readinessScore >= 80 ? "Ready to launch!" :
           readinessScore >= 50 ? "Almost ready, complete required items" :
           "Complete setup to launch campaign"}
        </p>
      </div>
    </div>
  )
}

function CampaignFields({ data, onChange }: {
  data: CampaignData
  onChange: (field: keyof CampaignData, value: any) => void
}) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Target className="h-5 w-5 text-blue-600" />
          Campaign Settings
        </h3>

        <div className="space-y-4">
          <div>
            <Label htmlFor="campaignName">Campaign Name *</Label>
            <Input
              id="campaignName"
              value={data.campaignName}
              onChange={(e) => onChange('campaignName', e.target.value)}
              placeholder="e.g., Summer Sale 2026"
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="objective">Campaign Objective *</Label>
            <Select value={data.objective} onValueChange={(v) => onChange('objective', v)}>
              <SelectTrigger id="objective" className="mt-1">
                <SelectValue placeholder="Select objective" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Awareness">Awareness</SelectItem>
                <SelectItem value="Traffic">Traffic</SelectItem>
                <SelectItem value="Engagement">Engagement</SelectItem>
                <SelectItem value="Leads">Leads</SelectItem>
                <SelectItem value="Sales">Sales</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="buyingType">Buying Type</Label>
            <Select value={data.buyingType} onValueChange={(v) => onChange('buyingType', v)}>
              <SelectTrigger id="buyingType" className="mt-1">
                <SelectValue placeholder="Select buying type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Auction">Auction</SelectItem>
                <SelectItem value="Reservation">Reservation</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <Label htmlFor="cbo" className="font-medium">Campaign Budget Optimization</Label>
              <p className="text-xs text-gray-500 mt-1">Let Meta optimize budget across ad sets</p>
            </div>
            <Switch
              id="cbo"
              checked={data.campaignBudgetOptimization}
              onCheckedChange={(checked) => onChange('campaignBudgetOptimization', checked)}
            />
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <Label htmlFor="abtest" className="font-medium">A/B Testing</Label>
              <p className="text-xs text-gray-500 mt-1">Test different strategies</p>
            </div>
            <Switch
              id="abtest"
              checked={data.abTestEnabled}
              onCheckedChange={(checked) => onChange('abTestEnabled', checked)}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

function AdSetFields({ data, onChange }: {
  data: CampaignData
  onChange: (field: keyof CampaignData, value: any) => void
}) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Users className="h-5 w-5 text-blue-600" />
          Ad Set Configuration
        </h3>

        <div className="space-y-4">
          <div>
            <Label htmlFor="adSetName">Ad Set Name *</Label>
            <Input
              id="adSetName"
              value={data.adSetName}
              onChange={(e) => onChange('adSetName', e.target.value)}
              placeholder="e.g., Summer Sale - US Audience"
              className="mt-1"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="budget">Budget *</Label>
              <div className="relative mt-1">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  id="budget"
                  type="number"
                  value={data.budget}
                  onChange={(e) => onChange('budget', e.target.value)}
                  placeholder="500"
                  className="pl-9"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="budgetType">Budget Type *</Label>
              <Select value={data.budgetType} onValueChange={(v) => onChange('budgetType', v)}>
                <SelectTrigger id="budgetType" className="mt-1">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Daily">Daily</SelectItem>
                  <SelectItem value="Lifetime">Lifetime</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="startDate">Start Date *</Label>
              <Input
                id="startDate"
                type="date"
                value={data.startDate}
                onChange={(e) => onChange('startDate', e.target.value)}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="endDate">End Date</Label>
              <Input
                id="endDate"
                type="date"
                value={data.endDate}
                onChange={(e) => onChange('endDate', e.target.value)}
                className="mt-1"
              />
            </div>
          </div>

          <Separator />

          <div>
            <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Audience Targeting
            </h4>

            <div className="space-y-4">
              <div>
                <Label htmlFor="location">Location *</Label>
                <Input
                  id="location"
                  value={data.location}
                  onChange={(e) => onChange('location', e.target.value)}
                  placeholder="e.g., United States, New York"
                  className="mt-1"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="ageMin">Age Min *</Label>
                  <Input
                    id="ageMin"
                    type="number"
                    value={data.ageMin}
                    onChange={(e) => onChange('ageMin', e.target.value)}
                    placeholder="18"
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="ageMax">Age Max *</Label>
                  <Input
                    id="ageMax"
                    type="number"
                    value={data.ageMax}
                    onChange={(e) => onChange('ageMax', e.target.value)}
                    placeholder="65"
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="gender">Gender</Label>
                  <Select value={data.gender} onValueChange={(v) => onChange('gender', v)}>
                    <SelectTrigger id="gender" className="mt-1">
                      <SelectValue placeholder="All" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All</SelectItem>
                      <SelectItem value="Male">Male</SelectItem>
                      <SelectItem value="Female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="detailedTargeting">Detailed Targeting</Label>
                <Textarea
                  id="detailedTargeting"
                  value={data.detailedTargeting}
                  onChange={(e) => onChange('detailedTargeting', e.target.value)}
                  placeholder="Interests, behaviors, demographics..."
                  className="mt-1"
                  rows={3}
                />
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <Label htmlFor="placementType">Placements</Label>
            <Select value={data.placementType} onValueChange={(v) => onChange('placementType', v)}>
              <SelectTrigger id="placementType" className="mt-1">
                <SelectValue placeholder="Select placement" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Automatic">Automatic Placements (Recommended)</SelectItem>
                <SelectItem value="Manual">Manual Placements</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </div>
  )
}

function AdFields({ data, onChange }: {
  data: CampaignData
  onChange: (field: keyof CampaignData, value: any) => void
}) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <ImageIcon className="h-5 w-5 text-blue-600" />
          Ad Creative
        </h3>

        <div className="space-y-4">
          <div>
            <Label htmlFor="adName">Ad Name *</Label>
            <Input
              id="adName"
              value={data.adName}
              onChange={(e) => onChange('adName', e.target.value)}
              placeholder="e.g., Summer Sale - Carousel Ad"
              className="mt-1"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="facebookPage">Facebook Page *</Label>
              <Input
                id="facebookPage"
                value={data.facebookPage}
                onChange={(e) => onChange('facebookPage', e.target.value)}
                placeholder="Select your page"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="instagramAccount">Instagram Account</Label>
              <Input
                id="instagramAccount"
                value={data.instagramAccount}
                onChange={(e) => onChange('instagramAccount', e.target.value)}
                placeholder="Link Instagram account"
                className="mt-1"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="adFormat">Ad Format *</Label>
            <Select value={data.adFormat} onValueChange={(v) => onChange('adFormat', v)}>
              <SelectTrigger id="adFormat" className="mt-1">
                <SelectValue placeholder="Select format" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Single Image">Single Image</SelectItem>
                <SelectItem value="Carousel">Carousel</SelectItem>
                <SelectItem value="Video">Video</SelectItem>
                <SelectItem value="Collection">Collection</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Separator />

          <div>
            <h4 className="font-medium text-gray-900 mb-3">Ad Copy</h4>

            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <Label htmlFor="primaryText">Primary Text *</Label>
                  <span className="text-xs text-gray-500">{data.primaryText.length}/125 characters</span>
                </div>
                <Textarea
                  id="primaryText"
                  value={data.primaryText}
                  onChange={(e) => onChange('primaryText', e.target.value)}
                  placeholder="Main ad text that appears above your creative"
                  className="mt-1"
                  rows={3}
                  maxLength={125}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <Label htmlFor="headline">Headline *</Label>
                  <span className="text-xs text-gray-500">{data.headline.length}/40 characters</span>
                </div>
                <Input
                  id="headline"
                  value={data.headline}
                  onChange={(e) => onChange('headline', e.target.value)}
                  placeholder="Short, attention-grabbing headline"
                  className="mt-1"
                  maxLength={40}
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  value={data.description}
                  onChange={(e) => onChange('description', e.target.value)}
                  placeholder="Additional description (optional)"
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="ctaButton">Call-to-Action Button *</Label>
                <Select value={data.ctaButton} onValueChange={(v) => onChange('ctaButton', v)}>
                  <SelectTrigger id="ctaButton" className="mt-1">
                    <SelectValue placeholder="Select CTA" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Learn More">Learn More</SelectItem>
                    <SelectItem value="Shop Now">Shop Now</SelectItem>
                    <SelectItem value="Sign Up">Sign Up</SelectItem>
                    <SelectItem value="Download">Download</SelectItem>
                    <SelectItem value="Get Quote">Get Quote</SelectItem>
                    <SelectItem value="Contact Us">Contact Us</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <h4 className="font-medium text-gray-900 mb-3">Destination & Tracking</h4>

            <div className="space-y-4">
              <div>
                <Label htmlFor="destinationUrl">Destination URL *</Label>
                <Input
                  id="destinationUrl"
                  type="url"
                  value={data.destinationUrl}
                  onChange={(e) => onChange('destinationUrl', e.target.value)}
                  placeholder="https://yourwebsite.com/landing-page"
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="utmParameters">UTM Parameters</Label>
                <Input
                  id="utmParameters"
                  value={data.utmParameters}
                  onChange={(e) => onChange('utmParameters', e.target.value)}
                  placeholder="utm_source=facebook&utm_medium=cpc&utm_campaign=summer_sale"
                  className="mt-1"
                />
                <p className="text-xs text-gray-500 mt-1">Add tracking parameters to measure campaign performance</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function AIAssistant({
  campaignData,
  agentResponse,
  onAskAssistant,
  loading
}: {
  campaignData: CampaignData
  agentResponse: AgentResult | null
  onAskAssistant: (message: string) => void
  loading: boolean
}) {
  const [message, setMessage] = useState('')
  const [chatHistory, setChatHistory] = useState<Array<{ role: 'user' | 'assistant', content: string }>>([])

  const handleSend = () => {
    if (!message.trim() || loading) return

    setChatHistory(prev => [...prev, { role: 'user', content: message }])
    onAskAssistant(message)
    setMessage('')
  }

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b bg-gradient-to-r from-blue-600 to-purple-600">
        <h3 className="font-semibold text-white flex items-center gap-2">
          <Sparkles className="h-5 w-5" />
          AI Campaign Assistant
        </h3>
        <p className="text-xs text-blue-100 mt-1">Get guidance and validation</p>
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {/* Readiness Score */}
          {agentResponse && (
            <Card className="border-blue-200 bg-blue-50">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center justify-between">
                  <span>Campaign Readiness</span>
                  <Badge variant={
                    agentResponse.readiness_score >= 80 ? 'default' :
                    agentResponse.readiness_score >= 50 ? 'secondary' : 'destructive'
                  }>
                    {agentResponse.readiness_score}/100
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Progress value={agentResponse.readiness_score} className="h-2" />
              </CardContent>
            </Card>
          )}

          {/* Validation Results */}
          {agentResponse?.validation_results && (
            <div className="space-y-2">
              {agentResponse.validation_results.critical_issues.length > 0 && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Critical Issues</AlertTitle>
                  <AlertDescription>
                    <ul className="list-disc list-inside space-y-1 mt-2">
                      {agentResponse.validation_results.critical_issues.map((issue, i) => (
                        <li key={i} className="text-sm">{issue}</li>
                      ))}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}

              {agentResponse.validation_results.warnings.length > 0 && (
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>Warnings</AlertTitle>
                  <AlertDescription>
                    <ul className="list-disc list-inside space-y-1 mt-2">
                      {agentResponse.validation_results.warnings.map((warning, i) => (
                        <li key={i} className="text-sm">{warning}</li>
                      ))}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}

          {/* Checklist */}
          {agentResponse?.checklist && (
            <div className="space-y-3">
              <h4 className="font-medium text-sm text-gray-900">Setup Checklist</h4>
              {agentResponse.checklist.map((category, catIndex) => (
                <Card key={catIndex}>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">{category.category}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {category.items.map((item, itemIndex) => (
                      <div key={itemIndex} className="flex items-start gap-2">
                        <Checkbox
                          checked={item.status === 'complete'}
                          className="mt-0.5"
                          disabled
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm">{item.item}</span>
                            <Badge variant={item.status === 'complete' ? 'default' : 'secondary'} className="text-xs">
                              {item.status === 'complete' ? 'Complete' : 'Required'}
                            </Badge>
                          </div>
                          {item.recommendation && (
                            <p className="text-xs text-gray-600 mt-1">{item.recommendation}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Optimization Recommendations */}
          {agentResponse?.optimization_recommendations && agentResponse.optimization_recommendations.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-medium text-sm text-gray-900">Optimization Tips</h4>
              {agentResponse.optimization_recommendations.map((rec, i) => (
                <Card key={i} className="border-purple-200 bg-purple-50">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm">{rec.area}</CardTitle>
                      <Badge variant={
                        rec.priority === 'high' ? 'destructive' :
                        rec.priority === 'medium' ? 'default' : 'secondary'
                      } className="text-xs">
                        {rec.priority}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <p className="text-sm text-gray-700">{rec.recommendation}</p>
                    <div className="flex items-start gap-2 text-xs text-purple-700">
                      <TrendingUp className="h-3 w-3 mt-0.5 flex-shrink-0" />
                      <span>{rec.expected_impact}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Next Steps */}
          {agentResponse?.next_steps && agentResponse.next_steps.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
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

          {/* Chat History */}
          {chatHistory.map((msg, i) => (
            <div key={i} className={cn(
              "p-3 rounded-lg",
              msg.role === 'user' ? "bg-blue-100 ml-8" : "bg-gray-100 mr-8"
            )}>
              <p className="text-sm">{msg.content}</p>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Assistant is analyzing...</span>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Chat Input */}
      <div className="p-4 border-t bg-white">
        <div className="flex gap-2">
          <Input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask for guidance..."
            disabled={loading}
          />
          <Button onClick={handleSend} disabled={loading || !message.trim()} size="icon">
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}

function ReviewLaunch({
  campaignData,
  agentResponse,
  onLaunch
}: {
  campaignData: CampaignData
  agentResponse: AgentResult | null
  onLaunch: () => void
}) {
  const readinessScore = agentResponse?.readiness_score || 0
  const canLaunch = readinessScore >= 80
  const criticalIssues = agentResponse?.validation_results?.critical_issues || []

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Review & Launch</h2>
        <p className="text-gray-500 mt-1">Final check before launching your campaign</p>
      </div>

      {/* Campaign Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Campaign Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">Campaign Name</p>
              <p className="font-medium">{campaignData.campaignName || 'Not set'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Objective</p>
              <p className="font-medium">{campaignData.objective || 'Not set'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Budget</p>
              <p className="font-medium">${campaignData.budget || '0'} ({campaignData.budgetType || 'Daily'})</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Schedule</p>
              <p className="font-medium">
                {campaignData.startDate ? `${campaignData.startDate} - ${campaignData.endDate || 'Ongoing'}` : 'Not set'}
              </p>
            </div>
          </div>

          <Separator />

          <div>
            <p className="text-sm text-gray-500 mb-2">Audience</p>
            <div className="flex flex-wrap gap-2">
              {campaignData.location && <Badge variant="outline">{campaignData.location}</Badge>}
              {campaignData.ageMin && <Badge variant="outline">Age {campaignData.ageMin}-{campaignData.ageMax}</Badge>}
              {campaignData.gender && campaignData.gender !== 'All' && <Badge variant="outline">{campaignData.gender}</Badge>}
            </div>
          </div>

          <Separator />

          <div>
            <p className="text-sm text-gray-500 mb-2">Creative</p>
            <p className="font-medium">{campaignData.adFormat || 'Not set'}</p>
            {campaignData.headline && <p className="text-sm text-gray-700 mt-1">{campaignData.headline}</p>}
          </div>
        </CardContent>
      </Card>

      {/* Validation Status */}
      <Card className={cn(
        "border-2",
        canLaunch ? "border-green-500 bg-green-50" : "border-red-500 bg-red-50"
      )}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {canLaunch ? (
              <>
                <CheckCircle className="h-5 w-5 text-green-600" />
                <span className="text-green-900">Ready to Launch</span>
              </>
            ) : (
              <>
                <AlertCircle className="h-5 w-5 text-red-600" />
                <span className="text-red-900">Not Ready - Issues Found</span>
              </>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium">Readiness Score</span>
            <span className="text-2xl font-bold">{readinessScore}/100</span>
          </div>
          <Progress value={readinessScore} className="h-3 mb-4" />

          {criticalIssues.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-red-900">Critical Issues to Resolve:</p>
              <ul className="list-disc list-inside space-y-1">
                {criticalIssues.map((issue, i) => (
                  <li key={i} className="text-sm text-red-800">{issue}</li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Launch Button */}
      <div className="flex items-center justify-between p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
        <div>
          <h3 className="font-semibold text-gray-900">Ready to go live?</h3>
          <p className="text-sm text-gray-600 mt-1">
            {canLaunch
              ? "All checks passed. Your campaign is ready to launch!"
              : `Complete ${criticalIssues.length} critical item(s) to enable launch`
            }
          </p>
        </div>
        <Button
          onClick={onLaunch}
          disabled={!canLaunch}
          size="lg"
          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
        >
          <Play className="h-5 w-5 mr-2" />
          Launch Campaign
        </Button>
      </div>
    </div>
  )
}

// =============================================================================
// Main Component
// =============================================================================

export default function Home() {
  const [view, setView] = useState<'dashboard' | 'builder' | 'review'>('dashboard')
  const [currentStage, setCurrentStage] = useState<'campaign' | 'adset' | 'ad'>('campaign')
  const [agentResponse, setAgentResponse] = useState<AgentResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [showAssistant, setShowAssistant] = useState(true)

  // Sample campaigns for dashboard
  const [campaigns] = useState<Campaign[]>([
    {
      id: '1',
      name: 'Summer Sale 2026',
      objective: 'Traffic',
      status: 'draft',
      completionPercentage: 65,
      lastModified: '2 hours ago',
      budget: 500,
      readinessScore: 40
    },
    {
      id: '2',
      name: 'Brand Awareness Q1',
      objective: 'Awareness',
      status: 'active',
      completionPercentage: 100,
      lastModified: '1 day ago',
      budget: 1000,
      readinessScore: 95
    },
    {
      id: '3',
      name: 'Lead Generation Campaign',
      objective: 'Leads',
      status: 'active',
      completionPercentage: 100,
      lastModified: '3 days ago',
      budget: 750,
      readinessScore: 88
    }
  ])

  const [campaignData, setCampaignData] = useState<CampaignData>({
    campaignName: '',
    buyingType: 'Auction',
    objective: '',
    specialAdCategories: [],
    campaignBudgetOptimization: false,
    abTestEnabled: false,
    adSetName: '',
    conversionLocation: '',
    performanceGoal: '',
    budget: '',
    budgetType: 'Daily',
    startDate: '',
    endDate: '',
    location: '',
    ageMin: '18',
    ageMax: '65',
    gender: 'All',
    detailedTargeting: '',
    placementType: 'Automatic',
    adName: '',
    facebookPage: '',
    instagramAccount: '',
    adFormat: '',
    primaryText: '',
    headline: '',
    description: '',
    ctaButton: '',
    destinationUrl: '',
    utmParameters: ''
  })

  const handleFieldChange = (field: keyof CampaignData, value: any) => {
    setCampaignData(prev => ({ ...prev, [field]: value }))
  }

  const handleAskAssistant = async (message: string) => {
    setLoading(true)

    // Build context from campaign data
    const context = `
I'm building a Meta campaign with the following details:
Campaign Name: ${campaignData.campaignName || 'Not set'}
Objective: ${campaignData.objective || 'Not set'}
Budget: ${campaignData.budget ? `$${campaignData.budget}` : 'Not set'}
Ad Set: ${campaignData.adSetName || 'Not configured yet'}

User question: ${message}
    `.trim()

    const result = await callAIAgent(context, AGENT_ID)

    if (result.success && result.response.status === 'success') {
      setAgentResponse(result.response.result as AgentResult)
    }

    setLoading(false)
  }

  const handleValidateCampaign = async () => {
    setLoading(true)

    const validationMessage = `
Please validate my Meta campaign setup:

Campaign Level:
- Name: ${campaignData.campaignName}
- Objective: ${campaignData.objective}
- Budget: $${campaignData.budget}
- Budget Type: ${campaignData.budgetType}

Ad Set Level:
- Name: ${campaignData.adSetName}
- Schedule: ${campaignData.startDate} to ${campaignData.endDate}
- Location: ${campaignData.location}
- Age: ${campaignData.ageMin}-${campaignData.ageMax}
- Placement: ${campaignData.placementType}

Ad Level:
- Name: ${campaignData.adName}
- Format: ${campaignData.adFormat}
- Headline: ${campaignData.headline}
- Primary Text: ${campaignData.primaryText}
- CTA: ${campaignData.ctaButton}
- Destination: ${campaignData.destinationUrl}

Please provide validation results, checklist status, and recommendations.
    `.trim()

    const result = await callAIAgent(validationMessage, AGENT_ID)

    if (result.success && result.response.status === 'success') {
      setAgentResponse(result.response.result as AgentResult)
    }

    setLoading(false)
  }

  const handleCreateCampaign = () => {
    setView('builder')
    setCampaignData({
      campaignName: '',
      buyingType: 'Auction',
      objective: '',
      specialAdCategories: [],
      campaignBudgetOptimization: false,
      abTestEnabled: false,
      adSetName: '',
      conversionLocation: '',
      performanceGoal: '',
      budget: '',
      budgetType: 'Daily',
      startDate: '',
      endDate: '',
      location: '',
      ageMin: '18',
      ageMax: '65',
      gender: 'All',
      detailedTargeting: '',
      placementType: 'Automatic',
      adName: '',
      facebookPage: '',
      instagramAccount: '',
      adFormat: '',
      primaryText: '',
      headline: '',
      description: '',
      ctaButton: '',
      destinationUrl: '',
      utmParameters: ''
    })
    setAgentResponse(null)
  }

  const handleEditCampaign = (id: string) => {
    const campaign = campaigns.find(c => c.id === id)
    if (campaign) {
      setCampaignData({
        campaignName: campaign.name,
        buyingType: 'Auction',
        objective: campaign.objective,
        specialAdCategories: [],
        campaignBudgetOptimization: false,
        abTestEnabled: false,
        adSetName: '',
        conversionLocation: '',
        performanceGoal: '',
        budget: campaign.budget.toString(),
        budgetType: 'Daily',
        startDate: '',
        endDate: '',
        location: '',
        ageMin: '18',
        ageMax: '65',
        gender: 'All',
        detailedTargeting: '',
        placementType: 'Automatic',
        adName: '',
        facebookPage: '',
        instagramAccount: '',
        adFormat: '',
        primaryText: '',
        headline: '',
        description: '',
        ctaButton: '',
        destinationUrl: '',
        utmParameters: ''
      })
      setView('builder')
    }
  }

  const handleLaunch = () => {
    alert('Campaign launched successfully! (This is a demo)')
    setView('dashboard')
  }

  if (view === 'dashboard') {
    return (
      <div className="min-h-screen bg-gray-50">
        <DashboardView
          onCreateCampaign={handleCreateCampaign}
          campaigns={campaigns}
          onEditCampaign={handleEditCampaign}
        />
      </div>
    )
  }

  if (view === 'review') {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white border-b px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={() => setView('builder')}>
                <ChevronRight className="h-4 w-4 rotate-180 mr-2" />
                Back to Editor
              </Button>
              <Separator orientation="vertical" className="h-6" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">{campaignData.campaignName || 'Untitled Campaign'}</h1>
                <p className="text-sm text-gray-500">Review and launch</p>
              </div>
            </div>
            <Button variant="outline" onClick={() => setView('dashboard')}>
              <Save className="h-4 w-4 mr-2" />
              Save Draft
            </Button>
          </div>
        </div>

        <ReviewLaunch
          campaignData={campaignData}
          agentResponse={agentResponse}
          onLaunch={handleLaunch}
        />
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => setView('dashboard')}>
            <ChevronRight className="h-4 w-4 rotate-180 mr-2" />
            Back to Dashboard
          </Button>
          <Separator orientation="vertical" className="h-6" />
          <div>
            <h1 className="text-xl font-bold text-gray-900">{campaignData.campaignName || 'New Campaign'}</h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="secondary">{currentStage} Level</Badge>
              {agentResponse && (
                <Badge variant={
                  agentResponse.validation_results.overall_status === 'ready' ? 'default' :
                  agentResponse.validation_results.overall_status === 'needs_improvement' ? 'secondary' : 'destructive'
                }>
                  {agentResponse.validation_results.overall_status}
                </Badge>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={handleValidateCampaign} disabled={loading}>
            {loading ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4 mr-2" />
            )}
            Validate
          </Button>
          <Button variant="outline" onClick={() => setShowAssistant(!showAssistant)}>
            <Sparkles className="h-4 w-4 mr-2" />
            {showAssistant ? 'Hide' : 'Show'} Assistant
          </Button>
          <Button variant="outline">
            <Save className="h-4 w-4 mr-2" />
            Save Draft
          </Button>
          <Button onClick={() => setView('review')} className="bg-blue-600 hover:bg-blue-700">
            <Eye className="h-4 w-4 mr-2" />
            Review & Launch
          </Button>
        </div>
      </div>

      {/* Main Content - Three Column Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Stage Navigation */}
        <div className="w-64 bg-white border-r p-4 overflow-y-auto">
          <StageIndicator
            currentStage={currentStage}
            readinessScore={agentResponse?.readiness_score || 0}
          />
        </div>

        {/* Center - Field Workspace */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-6">
            <Tabs value={currentStage} onValueChange={(v) => setCurrentStage(v as any)}>
              <TabsList className="grid w-full grid-cols-3 mb-6">
                <TabsTrigger value="campaign" className="flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Campaign
                </TabsTrigger>
                <TabsTrigger value="adset" className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Ad Set
                </TabsTrigger>
                <TabsTrigger value="ad" className="flex items-center gap-2">
                  <ImageIcon className="h-4 w-4" />
                  Ad Creative
                </TabsTrigger>
              </TabsList>

              <TabsContent value="campaign">
                <Card>
                  <CardContent className="pt-6">
                    <CampaignFields data={campaignData} onChange={handleFieldChange} />
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="adset">
                <Card>
                  <CardContent className="pt-6">
                    <AdSetFields data={campaignData} onChange={handleFieldChange} />
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="ad">
                <Card>
                  <CardContent className="pt-6">
                    <AdFields data={campaignData} onChange={handleFieldChange} />
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>

        {/* Right Panel - AI Assistant */}
        {showAssistant && (
          <div className="w-96 bg-white border-l flex flex-col">
            <AIAssistant
              campaignData={campaignData}
              agentResponse={agentResponse}
              onAskAssistant={handleAskAssistant}
              loading={loading}
            />
          </div>
        )}
      </div>
    </div>
  )
}
