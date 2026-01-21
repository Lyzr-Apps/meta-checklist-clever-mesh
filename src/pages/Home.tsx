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
import { Checkbox } from '@/components/ui/checkbox'
import { Slider } from '@/components/ui/slider'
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
  Brain,
  ShoppingCart,
  Package,
  Upload,
  Link,
  Image,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  X,
  FileText,
  Database,
  BarChart
} from 'lucide-react'
import { callAIAgent } from '@/utils/aiAgent'
import type { NormalizedAgentResponse } from '@/utils/aiAgent'
import { cn } from '@/lib/utils'

// =============================================================================
// TypeScript Interfaces (from actual test response)
// =============================================================================

interface CampaignRecommendation {
  campaign_type: string
  objective: string
  strategy: string
  estimated_setup_time: string
}

interface ProductFeedValidation {
  required_fields_status: string
  missing_fields: any[]
  optimization_recommendations: string[]
}

interface AudienceRecommendation {
  audience_type: string
  description: string
  expected_reach: string
}

interface CreativeGuidance {
  recommended_formats: string[]
  best_practices: string[]
  copy_suggestions: string[]
}

interface BudgetAndRoas {
  recommended_daily_budget: string
  target_roas: string
  optimization_tips: string[]
}

interface AgentResult {
  campaign_recommendations: CampaignRecommendation[]
  product_feed_validation: ProductFeedValidation
  audience_recommendations: AudienceRecommendation[]
  creative_guidance: CreativeGuidance
  budget_and_roas: BudgetAndRoas
  next_steps: string[]
  additional_notes: string
}

interface CampaignData {
  campaignName: string
  objective: string
  campaignType: string // 'standard' or 'shopping'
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

  // Shopping-specific fields
  catalogSource: string // 'upload' | 'shopify' | 'woocommerce' | 'existing'
  productSetType: string // 'best_sellers' | 'new_arrivals' | 'price_range' | 'category' | 'custom'
  priceMin: string
  priceMax: string
  productCategory: string
  adFormat: string // 'dynamic' | 'carousel' | 'collection' | 'single'
  productTitle: string
  productDescription: string
  productPrice: string
  discountPercent: string
  enableRetargeting: boolean
  retargetingWindow: string // '7' | '14' | '30' | '60'
  excludePurchasers: boolean
  targetRoas: string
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

const AD_FORMATS = [
  {
    value: 'dynamic',
    label: 'Dynamic Ads',
    description: 'Automatically show products to interested users',
    bestFor: 'Retargeting, personalized recommendations',
    expectedCtr: 'High - 2-4%',
    icon: RefreshCw
  },
  {
    value: 'carousel',
    label: 'Carousel Ads',
    description: 'Showcase 3-10 products in scrollable format',
    bestFor: 'Product collections, variants',
    expectedCtr: 'Very High - 3-5%',
    icon: Package
  },
  {
    value: 'collection',
    label: 'Collection Ads',
    description: 'Mobile storefront experience',
    bestFor: 'Browse & discover shopping',
    expectedCtr: 'Medium-High - 2-3%',
    icon: ShoppingCart
  },
  {
    value: 'single',
    label: 'Single Product Ads',
    description: 'Highlight one product',
    bestFor: 'Hero products, flagship items',
    expectedCtr: 'Medium - 1.5-2.5%',
    icon: Image
  }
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

function CampaignTypeSelector({ value, onChange }: {
  value: string
  onChange: (value: string) => void
}) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Sales Campaign Type</h3>
        <p className="text-sm text-gray-600">Choose the campaign structure for your sales objective</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => onChange('standard')}
          className={cn(
            "p-5 rounded-lg border-2 text-left transition-all",
            value === 'standard'
              ? "border-blue-500 bg-blue-50 shadow-md"
              : "border-gray-200 hover:border-blue-300 hover:shadow-sm"
          )}
        >
          <div className="flex items-start gap-3">
            <div className={cn(
              "h-12 w-12 rounded-lg flex items-center justify-center flex-shrink-0",
              value === 'standard' ? "bg-blue-500 text-white" : "bg-gray-100 text-gray-600"
            )}>
              <Target className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h4 className={cn(
                  "font-semibold text-base",
                  value === 'standard' ? "text-blue-900" : "text-gray-900"
                )}>
                  Standard Sales Campaign
                </h4>
                {value === 'standard' && <CheckCircle className="h-4 w-4 text-blue-600" />}
              </div>
              <p className="text-sm text-gray-600 mb-2">
                Traditional conversion campaign with manual product promotion
              </p>
              <p className="text-xs text-gray-500">Best for: Services, single products, lead-to-sale</p>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onChange('shopping')}
          className={cn(
            "p-5 rounded-lg border-2 text-left transition-all",
            value === 'shopping'
              ? "border-purple-500 bg-purple-50 shadow-md"
              : "border-gray-200 hover:border-purple-300 hover:shadow-sm"
          )}
        >
          <div className="flex items-start gap-3">
            <div className={cn(
              "h-12 w-12 rounded-lg flex items-center justify-center flex-shrink-0",
              value === 'shopping' ? "bg-purple-500 text-white" : "bg-gray-100 text-gray-600"
            )}>
              <ShoppingCart className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h4 className={cn(
                  "font-semibold text-base",
                  value === 'shopping' ? "text-purple-900" : "text-gray-900"
                )}>
                  Shopping Ads / Catalog Sales
                </h4>
                {value === 'shopping' && <CheckCircle className="h-4 w-4 text-purple-600" />}
                <Badge variant="secondary" className="text-xs">Recommended</Badge>
              </div>
              <p className="text-sm text-gray-600 mb-2">
                Dynamic product catalog with automated retargeting
              </p>
              <p className="text-xs text-gray-500">Best for: E-commerce, product catalogs, online stores</p>
            </div>
          </div>
        </button>
      </div>
    </div>
  )
}

function ProductCatalogSetup({ data, onChange }: {
  data: CampaignData
  onChange: (field: keyof CampaignData, value: any) => void
}) {
  const [showProductGrid, setShowProductGrid] = useState(false)

  const requiredFields = [
    { field: 'title', label: 'Product Title', status: data.productTitle ? 'complete' : 'missing' },
    { field: 'description', label: 'Product Description', status: data.productDescription ? 'complete' : 'missing' },
    { field: 'price', label: 'Price', status: data.productPrice ? 'complete' : 'missing' },
    { field: 'image', label: 'Product Image', status: 'missing' },
    { field: 'availability', label: 'Stock Availability', status: 'missing' },
    { field: 'brand', label: 'Brand Name', status: 'missing' }
  ]

  const completedCount = requiredFields.filter(f => f.status === 'complete').length
  const progressPercent = (completedCount / requiredFields.length) * 100

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
          <Database className="h-5 w-5 text-purple-600" />
          Product Catalog Setup
        </h3>
        <p className="text-sm text-gray-600">Connect your product catalog to enable dynamic shopping ads</p>
      </div>

      {/* Catalog Source */}
      <div className="space-y-3">
        <Label className="text-sm font-medium">Catalog Source</Label>
        <div className="grid grid-cols-2 gap-3">
          {[
            { value: 'upload', label: 'Upload CSV/Feed', icon: Upload },
            { value: 'shopify', label: 'Connect Shopify', icon: Link },
            { value: 'woocommerce', label: 'Connect WooCommerce', icon: Link },
            { value: 'existing', label: 'Use Existing Catalog', icon: Database }
          ].map((source) => {
            const Icon = source.icon
            return (
              <button
                key={source.value}
                type="button"
                onClick={() => onChange('catalogSource', source.value)}
                className={cn(
                  "p-3 rounded-lg border-2 text-left transition-all",
                  data.catalogSource === source.value
                    ? "border-purple-500 bg-purple-50"
                    : "border-gray-200 hover:border-purple-300"
                )}
              >
                <div className="flex items-center gap-2">
                  <Icon className={cn(
                    "h-4 w-4",
                    data.catalogSource === source.value ? "text-purple-600" : "text-gray-500"
                  )} />
                  <span className={cn(
                    "text-sm font-medium",
                    data.catalogSource === source.value ? "text-purple-900" : "text-gray-700"
                  )}>
                    {source.label}
                  </span>
                  {data.catalogSource === source.value && (
                    <CheckCircle className="h-4 w-4 text-purple-600 ml-auto" />
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Product Feed Validator */}
      {data.catalogSource && (
        <Card className="border-purple-200">
          <CardHeader>
            <CardTitle className="text-sm flex items-center justify-between">
              <span>Product Feed Status</span>
              <Badge variant={progressPercent === 100 ? "default" : "secondary"}>
                {completedCount}/{requiredFields.length} Complete
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Progress value={progressPercent} className="h-2" />

            <div className="space-y-2">
              {requiredFields.map((field) => (
                <div key={field.field} className="flex items-center justify-between p-2 rounded bg-gray-50">
                  <div className="flex items-center gap-2">
                    {field.status === 'complete' ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-amber-500" />
                    )}
                    <span className="text-sm text-gray-700">{field.label}</span>
                  </div>
                  <Badge variant={field.status === 'complete' ? "default" : "outline"} className="text-xs">
                    {field.status === 'complete' ? 'Complete' : 'Missing'}
                  </Badge>
                </div>
              ))}
            </div>

            <Alert className="bg-blue-50 border-blue-200">
              <Lightbulb className="h-4 w-4 text-blue-600" />
              <AlertTitle className="text-blue-900">AI Optimization Suggestions</AlertTitle>
              <AlertDescription className="text-blue-800 text-sm">
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>Use high-resolution images (min 1200x1200px) with clean backgrounds</li>
                  <li>Include brand, product type, and key features in titles</li>
                  <li>Add sale_price field for promotional campaigns</li>
                </ul>
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      )}

      {/* Product Set Builder */}
      {data.catalogSource && (
        <div className="space-y-3">
          <Label className="text-sm font-medium">Create Product Set</Label>
          <Select value={data.productSetType} onValueChange={(v) => onChange('productSetType', v)}>
            <SelectTrigger>
              <SelectValue placeholder="Select product set strategy" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="best_sellers">Best Sellers</SelectItem>
              <SelectItem value="new_arrivals">New Arrivals</SelectItem>
              <SelectItem value="price_range">Price Range</SelectItem>
              <SelectItem value="category">Category/Collection</SelectItem>
              <SelectItem value="custom">Custom Filters</SelectItem>
            </SelectContent>
          </Select>

          {data.productSetType === 'price_range' && (
            <div className="grid grid-cols-2 gap-3 mt-3">
              <div>
                <Label className="text-xs text-gray-600">Min Price</Label>
                <div className="relative mt-1">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    type="number"
                    value={data.priceMin}
                    onChange={(e) => onChange('priceMin', e.target.value)}
                    placeholder="0"
                    className="pl-9"
                  />
                </div>
              </div>
              <div>
                <Label className="text-xs text-gray-600">Max Price</Label>
                <div className="relative mt-1">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    type="number"
                    value={data.priceMax}
                    onChange={(e) => onChange('priceMax', e.target.value)}
                    placeholder="1000"
                    className="pl-9"
                  />
                </div>
              </div>
            </div>
          )}

          {data.productSetType === 'category' && (
            <div className="mt-3">
              <Input
                value={data.productCategory}
                onChange={(e) => onChange('productCategory', e.target.value)}
                placeholder="e.g., Electronics, Clothing, Home & Garden"
              />
            </div>
          )}

          {data.productSetType && (
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-green-600" />
                <div>
                  <p className="text-sm font-medium text-green-900">Estimated Products in Set</p>
                  <p className="text-xs text-green-700">~247 products match your criteria</p>
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowProductGrid(!showProductGrid)}
            className="text-sm text-purple-600 hover:text-purple-700 flex items-center gap-1"
          >
            {showProductGrid ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            {showProductGrid ? 'Hide' : 'Show'} Product Preview
          </button>

          {showProductGrid && (
            <div className="grid grid-cols-3 gap-2 p-3 bg-gray-50 rounded-lg">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="aspect-square bg-gray-200 rounded flex items-center justify-center">
                  <Image className="h-8 w-8 text-gray-400" />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function ShoppingAdFormatSelector({ value, onChange }: {
  value: string
  onChange: (value: string) => void
}) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Shopping Ad Format</h3>
        <p className="text-sm text-gray-600">Choose how to display your products</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {AD_FORMATS.map((format) => {
          const Icon = format.icon
          const isSelected = value === format.value

          return (
            <button
              key={format.value}
              type="button"
              onClick={() => onChange(format.value)}
              className={cn(
                "p-4 rounded-lg border-2 text-left transition-all",
                isSelected
                  ? "border-purple-500 bg-purple-50 shadow-md"
                  : "border-gray-200 hover:border-purple-300 hover:shadow-sm"
              )}
            >
              <div className="flex items-start gap-3">
                <div className={cn(
                  "h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0",
                  isSelected ? "bg-purple-500 text-white" : "bg-gray-100 text-gray-600"
                )}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className={cn(
                      "font-semibold text-sm",
                      isSelected ? "text-purple-900" : "text-gray-900"
                    )}>
                      {format.label}
                    </h4>
                    {isSelected && <CheckCircle className="h-4 w-4 text-purple-600" />}
                  </div>
                  <p className="text-xs text-gray-600 mb-2">{format.description}</p>
                  <div className="space-y-1">
                    <p className="text-xs text-gray-500">Best for: {format.bestFor}</p>
                    <Badge variant="secondary" className="text-xs">{format.expectedCtr}</Badge>
                  </div>
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function ShoppingCreativeSection({ data, onChange }: {
  data: CampaignData
  onChange: (field: keyof CampaignData, value: any) => void
}) {
  return (
    <div className="space-y-5">
      {/* Product Title */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-medium">Product Title *</Label>
          <span className={cn(
            "text-xs",
            data.productTitle.length > 55 ? "text-green-600" : "text-gray-500"
          )}>
            {data.productTitle.length}/65 (optimal: 55-65)
          </span>
        </div>
        <Input
          value={data.productTitle}
          onChange={(e) => onChange('productTitle', e.target.value)}
          placeholder="e.g., Nike Air Max 270 - Women's Running Shoes"
          maxLength={65}
          className={data.productTitle.length >= 55 ? "border-green-500" : ""}
        />
        <div className="flex items-start gap-2 p-2 bg-blue-50 rounded text-xs text-blue-700">
          <Lightbulb className="h-3 w-3 flex-shrink-0 mt-0.5" />
          <span>Include brand + product type + key feature for 23% better CTR</span>
        </div>
      </div>

      {/* Product Description */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-medium">Product Description *</Label>
          <span className={cn(
            "text-xs",
            data.productDescription.length >= 200 ? "text-green-600" : "text-gray-500"
          )}>
            {data.productDescription.length}/500 (optimal: 200-500)
          </span>
        </div>
        <Textarea
          value={data.productDescription}
          onChange={(e) => onChange('productDescription', e.target.value)}
          placeholder="Describe product benefits, features, materials, and what makes it unique..."
          maxLength={500}
          rows={4}
          className={data.productDescription.length >= 200 ? "border-green-500" : ""}
        />
        <div className="grid grid-cols-2 gap-2">
          <div className="p-2 bg-purple-50 rounded">
            <p className="text-xs text-purple-600 font-medium">Benefit-focused Score</p>
            <div className="flex items-center gap-2 mt-1">
              <Progress value={65} className="h-1 flex-1" />
              <span className="text-xs text-purple-700">65%</span>
            </div>
          </div>
          <div className="p-2 bg-green-50 rounded">
            <p className="text-xs text-green-600 font-medium">Clarity Score</p>
            <div className="flex items-center gap-2 mt-1">
              <Progress value={82} className="h-1 flex-1" />
              <span className="text-xs text-green-700">82%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Pricing & Promotions */}
      <div className="space-y-3">
        <Label className="text-sm font-medium">Pricing & Promotions</Label>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-xs text-gray-600">Product Price *</Label>
            <div className="relative mt-1">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="number"
                value={data.productPrice}
                onChange={(e) => onChange('productPrice', e.target.value)}
                placeholder="99.99"
                className="pl-9"
              />
            </div>
          </div>
          <div>
            <Label className="text-xs text-gray-600">Discount %</Label>
            <Input
              type="number"
              value={data.discountPercent}
              onChange={(e) => onChange('discountPercent', e.target.value)}
              placeholder="20"
              className="mt-1"
            />
          </div>
        </div>

        {data.discountPercent && parseInt(data.discountPercent) > 0 && (
          <Alert className="bg-green-50 border-green-200">
            <TrendingUp className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800 text-sm">
              <strong>{data.discountPercent}% off</strong> shows 34% higher conversion rates
            </AlertDescription>
          </Alert>
        )}
      </div>

      {/* Product Image Upload */}
      <div className="space-y-2">
        <Label className="text-sm font-medium">Product Image</Label>
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-purple-400 transition-colors cursor-pointer">
          <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
          <p className="text-sm text-gray-600 mb-1">Click to upload or drag and drop</p>
          <p className="text-xs text-gray-500">Min 1200x1200px, JPG or PNG</p>
        </div>
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="flex items-center gap-1 text-gray-600">
            <X className="h-3 w-3 text-red-500" />
            <span>Background quality</span>
          </div>
          <div className="flex items-center gap-1 text-gray-600">
            <X className="h-3 w-3 text-red-500" />
            <span>Text overlay %</span>
          </div>
          <div className="flex items-center gap-1 text-gray-600">
            <X className="h-3 w-3 text-red-500" />
            <span>Image clarity</span>
          </div>
        </div>
      </div>
    </div>
  )
}

function ShoppingAudienceOptions({ data, onChange }: {
  data: CampaignData
  onChange: (field: keyof CampaignData, value: any) => void
}) {
  return (
    <div className="space-y-5">
      <Card className="border-purple-200 bg-purple-50">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <RefreshCw className="h-4 w-4 text-purple-600" />
            Dynamic Retargeting
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="retargeting"
              checked={data.enableRetargeting}
              onCheckedChange={(checked) => onChange('enableRetargeting', checked)}
            />
            <label
              htmlFor="retargeting"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              Enable Dynamic Retargeting
            </label>
          </div>

          {data.enableRetargeting && (
            <div className="space-y-3 pl-6 border-l-2 border-purple-300">
              <div>
                <Label className="text-xs text-gray-700 mb-2 block">Retargeting Window</Label>
                <Select value={data.retargetingWindow} onValueChange={(v) => onChange('retargetingWindow', v)}>
                  <SelectTrigger className="bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7">Last 7 days</SelectItem>
                    <SelectItem value="14">Last 14 days (Recommended)</SelectItem>
                    <SelectItem value="30">Last 30 days</SelectItem>
                    <SelectItem value="60">Last 60 days</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between p-2 bg-white rounded text-sm">
                  <span className="text-gray-700">Product Viewers</span>
                  <Badge variant="outline">~2,400 users</Badge>
                </div>
                <div className="flex items-center justify-between p-2 bg-white rounded text-sm">
                  <span className="text-gray-700">Add to Cart</span>
                  <Badge variant="outline">~580 users</Badge>
                </div>
                <div className="flex items-center justify-between p-2 bg-white rounded text-sm">
                  <span className="text-gray-700">Past Purchasers</span>
                  <Badge variant="outline">~320 users</Badge>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="exclude-purchasers"
                  checked={data.excludePurchasers}
                  onCheckedChange={(checked) => onChange('excludePurchasers', checked)}
                />
                <label htmlFor="exclude-purchasers" className="text-xs text-gray-600">
                  Exclude recent purchasers (focus on new buyers)
                </label>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="space-y-3">
        <Label className="text-sm font-medium">Shopping Intent Audiences</Label>
        <div className="space-y-2">
          <div className="p-3 border-2 border-gray-200 rounded-lg hover:border-purple-300 cursor-pointer">
            <div className="flex items-start gap-3">
              <Checkbox id="engaged-shoppers" />
              <div className="flex-1">
                <label htmlFor="engaged-shoppers" className="text-sm font-medium text-gray-900 cursor-pointer">
                  Engaged Shoppers
                </label>
                <p className="text-xs text-gray-600 mt-0.5">
                  Users actively browsing and comparing products in your category
                </p>
                <Badge variant="secondary" className="mt-1 text-xs">High reach - 800K users</Badge>
              </div>
            </div>
          </div>

          <div className="p-3 border-2 border-gray-200 rounded-lg hover:border-purple-300 cursor-pointer">
            <div className="flex items-start gap-3">
              <Checkbox id="high-value" />
              <div className="flex-1">
                <label htmlFor="high-value" className="text-sm font-medium text-gray-900 cursor-pointer">
                  High-Value Customers (LTV-based)
                </label>
                <p className="text-xs text-gray-600 mt-0.5">
                  Lookalike audience based on your top 10% customers by lifetime value
                </p>
                <Badge variant="secondary" className="mt-1 text-xs">Medium reach - 250K users</Badge>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function RoasOptimizationPanel({ data, onChange }: {
  data: CampaignData
  onChange: (field: keyof CampaignData, value: any) => void
}) {
  const targetRoas = parseFloat(data.targetRoas) || 3.0
  const budget = parseFloat(data.budget) || 0
  const estimatedOrders = budget > 0 ? Math.round(budget * targetRoas / 50) : 0
  const breakEvenRoas = 2.0

  return (
    <Card className="border-green-200 bg-gradient-to-br from-green-50 to-emerald-50">
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <BarChart className="h-4 w-4 text-green-600" />
          ROAS Optimization
        </CardTitle>
        <CardDescription className="text-xs">Return on Ad Spend targeting</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium">Target ROAS</Label>
            <div className={cn(
              "text-2xl font-bold",
              targetRoas >= 3 ? "text-green-600" :
              targetRoas >= 2 ? "text-amber-600" : "text-red-600"
            )}>
              {targetRoas.toFixed(1)}x
            </div>
          </div>

          <Slider
            value={[targetRoas]}
            onValueChange={(v) => onChange('targetRoas', v[0].toString())}
            min={1}
            max={10}
            step={0.1}
            className="cursor-pointer"
          />

          <div className="flex justify-between text-xs text-gray-600">
            <span>1.0x</span>
            <span>5.0x</span>
            <span>10.0x</span>
          </div>
        </div>

        <Separator />

        <div className="space-y-2">
          <div className="flex items-center justify-between p-2 bg-white rounded">
            <span className="text-sm text-gray-700">Recommended Daily Budget</span>
            <span className="text-sm font-semibold text-gray-900">${budget || 100}</span>
          </div>
          <div className="flex items-center justify-between p-2 bg-white rounded">
            <span className="text-sm text-gray-700">Expected Orders/Day</span>
            <span className="text-sm font-semibold text-green-600">{estimatedOrders}</span>
          </div>
          <div className="flex items-center justify-between p-2 bg-white rounded">
            <span className="text-sm text-gray-700">Break-even ROAS</span>
            <span className="text-sm font-semibold text-amber-600">{breakEvenRoas}x</span>
          </div>
        </div>

        <Alert className={cn(
          "border-2",
          targetRoas >= 3 ? "bg-green-50 border-green-300" :
          targetRoas >= 2 ? "bg-amber-50 border-amber-300" : "bg-red-50 border-red-300"
        )}>
          <AlertDescription className="text-sm">
            {targetRoas >= 3 && (
              <div className="flex items-start gap-2 text-green-800">
                <CheckCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                <span>Achievable - Good target for profitable scaling</span>
              </div>
            )}
            {targetRoas >= 2 && targetRoas < 3 && (
              <div className="flex items-start gap-2 text-amber-800">
                <AlertTriangle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                <span>Challenging - May require optimization and testing</span>
              </div>
            )}
            {targetRoas < 2 && (
              <div className="flex items-start gap-2 text-red-800">
                <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                <span>Below break-even - Not recommended for long-term profitability</span>
              </div>
            )}
          </AlertDescription>
        </Alert>

        <div className="p-3 bg-blue-50 border border-blue-200 rounded">
          <p className="text-xs font-medium text-blue-900 mb-2">AI Recommendations for ROAS</p>
          <ul className="space-y-1 text-xs text-blue-800">
            <li className="flex items-start gap-1">
              <span className="text-blue-500 mt-0.5">•</span>
              <span>Start with 3.0x ROAS and adjust based on performance</span>
            </li>
            <li className="flex items-start gap-1">
              <span className="text-blue-500 mt-0.5">•</span>
              <span>Allow 7-14 days for algorithm learning phase</span>
            </li>
            <li className="flex items-start gap-1">
              <span className="text-blue-500 mt-0.5">•</span>
              <span>Increase budget gradually when ROAS is stable</span>
            </li>
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}

function AIResponseDisplay({ response }: { response: AgentResult | null }) {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    campaign: true,
    feed: true,
    audience: false,
    creative: false,
    budget: false
  })

  if (!response) return null

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }))
  }

  return (
    <div className="space-y-4">
      {/* Campaign Strategy Card */}
      {response.campaign_recommendations && response.campaign_recommendations.length > 0 && (
        <Card className="border-blue-200">
          <CardHeader className="cursor-pointer" onClick={() => toggleSection('campaign')}>
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm flex items-center gap-2">
                <Target className="h-4 w-4 text-blue-600" />
                Campaign Strategy
              </CardTitle>
              {expandedSections.campaign ? (
                <ChevronUp className="h-4 w-4 text-gray-500" />
              ) : (
                <ChevronDown className="h-4 w-4 text-gray-500" />
              )}
            </div>
          </CardHeader>
          {expandedSections.campaign && (
            <CardContent className="space-y-3">
              {response.campaign_recommendations.map((rec, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="default">{rec.campaign_type}</Badge>
                    <span className="text-xs text-gray-500">Setup: {rec.estimated_setup_time}</span>
                  </div>
                  <p className="text-sm text-gray-700"><strong>Objective:</strong> {rec.objective}</p>
                  <p className="text-sm text-gray-600">{rec.strategy}</p>
                </div>
              ))}
            </CardContent>
          )}
        </Card>
      )}

      {/* Product Feed Status */}
      {response.product_feed_validation && (
        <Card className="border-purple-200">
          <CardHeader className="cursor-pointer" onClick={() => toggleSection('feed')}>
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm flex items-center gap-2">
                <Database className="h-4 w-4 text-purple-600" />
                Product Feed Status
              </CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant={
                  response.product_feed_validation.required_fields_status === 'complete'
                    ? 'default'
                    : 'secondary'
                }>
                  {response.product_feed_validation.required_fields_status}
                </Badge>
                {expandedSections.feed ? (
                  <ChevronUp className="h-4 w-4 text-gray-500" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-gray-500" />
                )}
              </div>
            </div>
          </CardHeader>
          {expandedSections.feed && (
            <CardContent className="space-y-3">
              {response.product_feed_validation.missing_fields.length > 0 && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded">
                  <p className="text-sm font-medium text-amber-900 mb-2">Missing Fields</p>
                  <div className="space-y-1">
                    {response.product_feed_validation.missing_fields.map((field, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm text-amber-700">
                        <AlertCircle className="h-3 w-3" />
                        <span>{field}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {response.product_feed_validation.optimization_recommendations.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-gray-900">Optimization Recommendations</p>
                  <ul className="space-y-1">
                    {response.product_feed_validation.optimization_recommendations.map((rec, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                        <Lightbulb className="h-4 w-4 text-purple-600 flex-shrink-0 mt-0.5" />
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          )}
        </Card>
      )}

      {/* Suggested Audiences */}
      {response.audience_recommendations && response.audience_recommendations.length > 0 && (
        <Card className="border-green-200">
          <CardHeader className="cursor-pointer" onClick={() => toggleSection('audience')}>
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm flex items-center gap-2">
                <Users className="h-4 w-4 text-green-600" />
                Suggested Audiences
              </CardTitle>
              {expandedSections.audience ? (
                <ChevronUp className="h-4 w-4 text-gray-500" />
              ) : (
                <ChevronDown className="h-4 w-4 text-gray-500" />
              )}
            </div>
          </CardHeader>
          {expandedSections.audience && (
            <CardContent className="space-y-2">
              {response.audience_recommendations.map((aud, i) => (
                <div
                  key={i}
                  className="p-3 border-2 border-gray-200 rounded-lg hover:border-green-400 cursor-pointer transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-semibold text-sm text-gray-900">{aud.audience_type}</h4>
                    <Badge variant="outline" className="text-xs">{aud.expected_reach}</Badge>
                  </div>
                  <p className="text-xs text-gray-600">{aud.description}</p>
                </div>
              ))}
            </CardContent>
          )}
        </Card>
      )}

      {/* Creative Best Practices */}
      {response.creative_guidance && (
        <Card className="border-orange-200">
          <CardHeader className="cursor-pointer" onClick={() => toggleSection('creative')}>
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-orange-600" />
                Creative Best Practices
              </CardTitle>
              {expandedSections.creative ? (
                <ChevronUp className="h-4 w-4 text-gray-500" />
              ) : (
                <ChevronDown className="h-4 w-4 text-gray-500" />
              )}
            </div>
          </CardHeader>
          {expandedSections.creative && (
            <CardContent className="space-y-4">
              {response.creative_guidance.recommended_formats.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-900 mb-2">Recommended Formats</p>
                  <div className="flex flex-wrap gap-2">
                    {response.creative_guidance.recommended_formats.map((format, i) => (
                      <Badge key={i} variant="secondary">{format}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {response.creative_guidance.best_practices.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-900 mb-2">Best Practices</p>
                  <ul className="space-y-1">
                    {response.creative_guidance.best_practices.map((practice, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                        <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0 mt-0.5" />
                        <span>{practice}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {response.creative_guidance.copy_suggestions.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-900 mb-2">Copy Suggestions</p>
                  <div className="space-y-2">
                    {response.creative_guidance.copy_suggestions.map((suggestion, i) => (
                      <div key={i} className="p-2 bg-orange-50 border border-orange-200 rounded text-sm text-gray-700">
                        {suggestion}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          )}
        </Card>
      )}

      {/* Budget Optimizer */}
      {response.budget_and_roas && (
        <Card className="border-emerald-200">
          <CardHeader className="cursor-pointer" onClick={() => toggleSection('budget')}>
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-emerald-600" />
                Budget & ROAS
              </CardTitle>
              {expandedSections.budget ? (
                <ChevronUp className="h-4 w-4 text-gray-500" />
              ) : (
                <ChevronDown className="h-4 w-4 text-gray-500" />
              )}
            </div>
          </CardHeader>
          {expandedSections.budget && (
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-emerald-50 rounded">
                  <p className="text-xs text-emerald-600 font-medium mb-1">Recommended Budget</p>
                  <p className="text-sm font-semibold text-emerald-900">{response.budget_and_roas.recommended_daily_budget}</p>
                </div>
                <div className="p-3 bg-green-50 rounded">
                  <p className="text-xs text-green-600 font-medium mb-1">Target ROAS</p>
                  <p className="text-sm font-semibold text-green-900">{response.budget_and_roas.target_roas}</p>
                </div>
              </div>

              {response.budget_and_roas.optimization_tips.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-900 mb-2">Optimization Tips</p>
                  <ul className="space-y-1">
                    {response.budget_and_roas.optimization_tips.map((tip, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                        <Zap className="h-4 w-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          )}
        </Card>
      )}

      {/* Next Steps Checklist */}
      {response.next_steps && response.next_steps.length > 0 && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <FileText className="h-4 w-4 text-blue-600" />
              Next Steps Checklist
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="space-y-2">
              {response.next_steps.map((step, i) => (
                <li key={i} className="flex items-start gap-3">
                  <div className="h-6 w-6 rounded-full bg-blue-600 text-white flex items-center justify-center flex-shrink-0 text-xs font-bold">
                    {i + 1}
                  </div>
                  <span className="text-sm text-gray-700 pt-0.5">{step}</span>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      )}

      {/* Additional Notes */}
      {response.additional_notes && (
        <Alert className="bg-gray-50 border-gray-200">
          <Brain className="h-4 w-4" />
          <AlertDescription className="text-sm text-gray-700">
            {response.additional_notes}
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}

// =============================================================================
// Main Component
// =============================================================================

export default function Home() {
  const [step, setStep] = useState<'objective' | 'campaign-type' | 'catalog' | 'audience' | 'creative' | 'budget' | 'review'>('objective')
  const [loading, setLoading] = useState(false)
  const [agentResponse, setAgentResponse] = useState<AgentResult | null>(null)
  const [autoValidating, setAutoValidating] = useState(false)

  const [campaignData, setCampaignData] = useState<CampaignData>({
    campaignName: '',
    objective: '',
    campaignType: '',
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
    destinationUrl: '',
    catalogSource: '',
    productSetType: '',
    priceMin: '',
    priceMax: '',
    productCategory: '',
    adFormat: '',
    productTitle: '',
    productDescription: '',
    productPrice: '',
    discountPercent: '',
    enableRetargeting: false,
    retargetingWindow: '14',
    excludePurchasers: false,
    targetRoas: '3.0'
  })

  const handleFieldChange = (field: keyof CampaignData, value: string | boolean) => {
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
    campaignData.campaignType,
    campaignData.budget,
    campaignData.location,
    campaignData.headline,
    campaignData.primaryText,
    campaignData.catalogSource,
    campaignData.targetRoas
  ])

  const validateCampaign = async () => {
    setAutoValidating(true)

    const isShoppingCampaign = campaignData.campaignType === 'shopping'

    const validationMessage = `
I'm setting up a ${isShoppingCampaign ? 'Shopping Ads / Catalog Sales' : 'standard sales'} campaign. Here's my setup:

Campaign Details:
- Name: ${campaignData.campaignName || 'Not set'}
- Objective: ${campaignData.objective || 'Not set'}
- Campaign Type: ${campaignData.campaignType || 'Not set'}
- Budget: ${campaignData.budget ? `$${campaignData.budget}` : 'Not set'}
- Location: ${campaignData.location || 'Not set'}
- Age Range: ${campaignData.ageMin}-${campaignData.ageMax}

${isShoppingCampaign ? `
Shopping-Specific Setup:
- Catalog Source: ${campaignData.catalogSource || 'Not set'}
- Product Set: ${campaignData.productSetType || 'Not set'}
- Ad Format: ${campaignData.adFormat || 'Not set'}
- Product Title: ${campaignData.productTitle || 'Not set'}
- Product Price: ${campaignData.productPrice ? `$${campaignData.productPrice}` : 'Not set'}
- Discount: ${campaignData.discountPercent ? `${campaignData.discountPercent}%` : 'None'}
- Dynamic Retargeting: ${campaignData.enableRetargeting ? `Yes (${campaignData.retargetingWindow} days)` : 'No'}
- Target ROAS: ${campaignData.targetRoas}x
` : `
Standard Campaign Setup:
- Headline: ${campaignData.headline || 'Not set'}
- Primary Text: ${campaignData.primaryText || 'Not set'}
- CTA: ${campaignData.ctaButton || 'Not set'}
- Destination URL: ${campaignData.destinationUrl || 'Not set'}
`}

Please provide comprehensive guidance including campaign recommendations, ${isShoppingCampaign ? 'product feed validation, ' : ''}audience strategies, creative best practices, budget optimization, and next steps.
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

  const calculateReadinessScore = (): number => {
    let score = 0
    const isShoppingCampaign = campaignData.campaignType === 'shopping'

    // Base fields (40 points)
    if (campaignData.campaignName) score += 10
    if (campaignData.objective) score += 10
    if (campaignData.budget && parseInt(campaignData.budget) >= 5) score += 10
    if (campaignData.location) score += 10

    if (isShoppingCampaign) {
      // Shopping-specific (60 points)
      if (campaignData.catalogSource) score += 15
      if (campaignData.productSetType) score += 10
      if (campaignData.adFormat) score += 10
      if (campaignData.productTitle) score += 10
      if (campaignData.productPrice) score += 10
      if (campaignData.targetRoas) score += 5
    } else {
      // Standard campaign (60 points)
      if (campaignData.headline) score += 15
      if (campaignData.primaryText) score += 15
      if (campaignData.ctaButton) score += 15
      if (campaignData.destinationUrl.startsWith('http')) score += 15
    }

    return score
  }

  const readinessScore = calculateReadinessScore()

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <div className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Meta Campaign Builder</h1>
              <p className="text-sm text-gray-600 mt-1">
                AI-powered shopping ads & catalog sales optimization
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
          <div className="mt-6 flex items-center gap-2 overflow-x-auto">
            {[
              { id: 'objective', label: 'Objective' },
              { id: 'campaign-type', label: 'Type', show: campaignData.objective === 'Sales' },
              { id: 'catalog', label: 'Catalog', show: campaignData.campaignType === 'shopping' },
              { id: 'audience', label: 'Audience' },
              { id: 'creative', label: 'Creative' },
              { id: 'budget', label: 'Budget' },
              { id: 'review', label: 'Review' }
            ].filter(s => s.show !== false).map((s, idx, arr) => (
              <div key={s.id} className="flex items-center flex-1">
                <button
                  onClick={() => setStep(s.id as any)}
                  className={cn(
                    "flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap",
                    step === s.id
                      ? "bg-blue-600 text-white shadow-md"
                      : "bg-white text-gray-600 hover:bg-gray-50 border"
                  )}
                >
                  {s.label}
                </button>
                {idx < arr.length - 1 && <ChevronRight className="h-4 w-4 text-gray-400 mx-1" />}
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
                    onChange={(v) => {
                      handleFieldChange('objective', v)
                      if (v === 'Sales') {
                        setTimeout(() => setStep('campaign-type'), 300)
                      }
                    }}
                    onSelect={() => {
                      if (campaignData.objective !== 'Sales') {
                        handleFieldChange('campaignType', 'standard')
                        setTimeout(() => setStep('audience'), 300)
                      }
                    }}
                  />

                  <Separator className="my-6" />

                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Campaign Name *</Label>
                    <Input
                      value={campaignData.campaignName}
                      onChange={(e) => handleFieldChange('campaignName', e.target.value)}
                      placeholder="e.g., Summer Sale 2026"
                    />
                    <p className="text-xs text-gray-500">Use a descriptive name that reflects your campaign goal</p>
                  </div>

                  <div className="mt-6 flex justify-end">
                    <Button
                      onClick={() => {
                        if (campaignData.objective === 'Sales') {
                          setStep('campaign-type')
                        } else {
                          handleFieldChange('campaignType', 'standard')
                          setStep('audience')
                        }
                      }}
                      disabled={!campaignData.objective}
                    >
                      Continue
                      <ChevronRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Campaign Type Step (Sales only) */}
            {step === 'campaign-type' && campaignData.objective === 'Sales' && (
              <Card>
                <CardContent className="pt-6">
                  <CampaignTypeSelector
                    value={campaignData.campaignType}
                    onChange={(v) => handleFieldChange('campaignType', v)}
                  />

                  <div className="mt-6 flex justify-between">
                    <Button variant="outline" onClick={() => setStep('objective')}>
                      Back
                    </Button>
                    <Button
                      onClick={() => {
                        if (campaignData.campaignType === 'shopping') {
                          setStep('catalog')
                        } else {
                          setStep('audience')
                        }
                      }}
                      disabled={!campaignData.campaignType}
                    >
                      Continue
                      <ChevronRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Product Catalog Step (Shopping only) */}
            {step === 'catalog' && campaignData.campaignType === 'shopping' && (
              <Card>
                <CardContent className="pt-6 space-y-6">
                  <ProductCatalogSetup
                    data={campaignData}
                    onChange={handleFieldChange}
                  />

                  <Separator />

                  <ShoppingAdFormatSelector
                    value={campaignData.adFormat}
                    onChange={(v) => handleFieldChange('adFormat', v)}
                  />

                  <div className="flex justify-between pt-4">
                    <Button variant="outline" onClick={() => setStep('campaign-type')}>
                      Back
                    </Button>
                    <Button
                      onClick={() => setStep('audience')}
                      disabled={!campaignData.catalogSource || !campaignData.adFormat}
                    >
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
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Location *</Label>
                    <Input
                      value={campaignData.location}
                      onChange={(e) => handleFieldChange('location', e.target.value)}
                      placeholder="e.g., United States, New York, San Francisco"
                    />
                    <p className="text-xs text-gray-500">Target specific countries, regions, or cities</p>
                  </div>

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

                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Interests & Behaviors</Label>
                    <Textarea
                      value={campaignData.interests}
                      onChange={(e) => handleFieldChange('interests', e.target.value)}
                      placeholder="e.g., Fitness, Technology, Online shopping"
                      rows={2}
                    />
                    <p className="text-xs text-gray-500">Target people based on their interests and online behaviors</p>
                  </div>

                  {campaignData.campaignType === 'shopping' && (
                    <>
                      <Separator />
                      <ShoppingAudienceOptions
                        data={campaignData}
                        onChange={handleFieldChange}
                      />
                    </>
                  )}

                  {campaignData.location && (
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="flex items-start gap-3">
                        <MapPin className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-blue-900">Estimated Reach</p>
                          <p className="text-xs text-blue-700 mt-1">
                            Target audience size: ~850,000 users
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex justify-between pt-4">
                    <Button
                      variant="outline"
                      onClick={() => {
                        if (campaignData.campaignType === 'shopping') {
                          setStep('catalog')
                        } else if (campaignData.objective === 'Sales') {
                          setStep('campaign-type')
                        } else {
                          setStep('objective')
                        }
                      }}
                    >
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
                  <CardDescription>
                    {campaignData.campaignType === 'shopping'
                      ? 'Optimize product creative for shopping ads'
                      : 'Create compelling ad copy that converts'}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {campaignData.campaignType === 'shopping' ? (
                    <ShoppingCreativeSection
                      data={campaignData}
                      onChange={handleFieldChange}
                    />
                  ) : (
                    <>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label className="text-sm font-medium">Headline *</Label>
                          <span className="text-xs text-gray-500">{campaignData.headline.length}/40</span>
                        </div>
                        <Input
                          value={campaignData.headline}
                          onChange={(e) => handleFieldChange('headline', e.target.value)}
                          placeholder="e.g., Save 40% on Summer Collection"
                          maxLength={40}
                        />
                        <p className="text-xs text-gray-500">Keep it short and attention-grabbing</p>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label className="text-sm font-medium">Primary Text *</Label>
                          <span className="text-xs text-gray-500">{campaignData.primaryText.length}/125</span>
                        </div>
                        <Textarea
                          value={campaignData.primaryText}
                          onChange={(e) => handleFieldChange('primaryText', e.target.value)}
                          placeholder="e.g., Don't miss out on our biggest sale of the year! Get up to 40% off on all items..."
                          maxLength={125}
                          rows={4}
                        />
                        <p className="text-xs text-gray-500">First 50 characters are most visible - make them count</p>
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-medium">Description</Label>
                        <Input
                          value={campaignData.description}
                          onChange={(e) => handleFieldChange('description', e.target.value)}
                          placeholder="Additional details about your offer (optional)"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-medium">Call-to-Action Button *</Label>
                        <Select value={campaignData.ctaButton} onValueChange={(v) => handleFieldChange('ctaButton', v)}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select CTA" />
                          </SelectTrigger>
                          <SelectContent>
                            {CTA_BUTTONS.map(cta => (
                              <SelectItem key={cta.value} value={cta.value}>
                                {cta.label} - {cta.bestFor}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-medium">Destination URL *</Label>
                        <Input
                          value={campaignData.destinationUrl}
                          onChange={(e) => handleFieldChange('destinationUrl', e.target.value)}
                          placeholder="https://yourwebsite.com/landing-page"
                        />
                        <p className="text-xs text-gray-500">Where people go when they click your ad</p>
                      </div>
                    </>
                  )}

                  <div className="flex justify-between pt-4">
                    <Button variant="outline" onClick={() => setStep('audience')}>
                      Back
                    </Button>
                    <Button
                      onClick={() => setStep('budget')}
                      disabled={
                        campaignData.campaignType === 'shopping'
                          ? !campaignData.productTitle || !campaignData.productPrice
                          : !campaignData.headline || !campaignData.primaryText
                      }
                    >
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
                          placeholder="100"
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

                  {campaignData.budget && parseInt(campaignData.budget) < 5 && (
                    <Alert>
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription className="text-sm">
                        Minimum recommended budget is $5/day for optimal ad delivery
                      </AlertDescription>
                    </Alert>
                  )}

                  {campaignData.campaignType === 'shopping' && (
                    <>
                      <Separator />
                      <RoasOptimizationPanel
                        data={campaignData}
                        onChange={handleFieldChange}
                      />
                    </>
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
                        <p className="text-sm text-gray-500">Campaign Type</p>
                        <Badge variant={campaignData.campaignType === 'shopping' ? 'default' : 'secondary'}>
                          {campaignData.campaignType === 'shopping' ? 'Shopping Ads' : 'Standard'}
                        </Badge>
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
                      {campaignData.campaignType === 'shopping' && (
                        <div>
                          <p className="text-sm text-gray-500">Target ROAS</p>
                          <p className="font-medium text-green-600">{campaignData.targetRoas}x</p>
                        </div>
                      )}
                    </div>

                    <Separator />

                    <div>
                      <p className="text-sm text-gray-500 mb-2">Audience</p>
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="outline">{campaignData.location}</Badge>
                        <Badge variant="outline">Age {campaignData.ageMin}-{campaignData.ageMax}</Badge>
                        {campaignData.gender !== 'All' && <Badge variant="outline">{campaignData.gender}</Badge>}
                        {campaignData.enableRetargeting && (
                          <Badge variant="outline" className="bg-purple-50">Dynamic Retargeting ({campaignData.retargetingWindow}d)</Badge>
                        )}
                      </div>
                    </div>

                    {campaignData.campaignType === 'shopping' && (
                      <>
                        <Separator />
                        <div>
                          <p className="text-sm text-gray-500 mb-2">Shopping Setup</p>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                              <span className="text-sm">Catalog Source</span>
                              <Badge variant="secondary">{campaignData.catalogSource}</Badge>
                            </div>
                            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                              <span className="text-sm">Product Set</span>
                              <Badge variant="secondary">{campaignData.productSetType}</Badge>
                            </div>
                            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                              <span className="text-sm">Ad Format</span>
                              <Badge variant="secondary">{campaignData.adFormat}</Badge>
                            </div>
                          </div>
                        </div>
                      </>
                    )}

                    <Separator />

                    <div>
                      <p className="text-sm text-gray-500 mb-2">Ad Creative</p>
                      {campaignData.campaignType === 'shopping' ? (
                        <div className="space-y-2">
                          <div className="p-3 bg-gray-50 rounded">
                            <p className="text-xs text-gray-600">Product Title</p>
                            <p className="font-medium">{campaignData.productTitle}</p>
                          </div>
                          <div className="flex items-center gap-4 p-3 bg-gray-50 rounded">
                            <div>
                              <p className="text-xs text-gray-600">Price</p>
                              <p className="font-medium">${campaignData.productPrice}</p>
                            </div>
                            {campaignData.discountPercent && (
                              <div>
                                <p className="text-xs text-gray-600">Discount</p>
                                <p className="font-medium text-green-600">{campaignData.discountPercent}% off</p>
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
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
                      )}
                    </div>
                  </CardContent>
                </Card>

                <div className="flex items-center justify-between p-6 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg text-white">
                  <div>
                    <h3 className="font-semibold text-lg">Ready to Launch?</h3>
                    <p className="text-sm text-blue-100 mt-1">
                      {readinessScore >= 80
                        ? "All checks passed! Your campaign is ready to go live."
                        : `Complete setup to reach ${80 - readinessScore} more points`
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

          {/* Right Column - AI Assistance */}
          <div className="space-y-6">
            <Card className={cn(
              "border-2",
              readinessScore >= 80 ? "border-green-500 bg-green-50" :
              readinessScore >= 50 ? "border-amber-500 bg-amber-50" : "border-red-500 bg-red-50"
            )}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Campaign Readiness</CardTitle>
                  <div className="text-right">
                    <div className={cn(
                      "text-3xl font-bold",
                      readinessScore >= 80 ? "text-green-600" :
                      readinessScore >= 50 ? "text-amber-600" : "text-red-600"
                    )}>
                      {readinessScore}
                    </div>
                    <div className="text-xs text-gray-600">out of 100</div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <Progress value={readinessScore} className="h-3" />
                <div className="text-sm font-medium">
                  {readinessScore >= 80 && (
                    <div className="flex items-center gap-2 text-green-700">
                      <CheckCircle className="h-4 w-4" />
                      <span>Ready to launch!</span>
                    </div>
                  )}
                  {readinessScore >= 50 && readinessScore < 80 && (
                    <div className="flex items-center gap-2 text-amber-700">
                      <AlertTriangle className="h-4 w-4" />
                      <span>Almost ready - complete required items</span>
                    </div>
                  )}
                  {readinessScore < 50 && (
                    <div className="flex items-center gap-2 text-red-700">
                      <AlertCircle className="h-4 w-4" />
                      <span>Complete setup to launch campaign</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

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

            <AIResponseDisplay response={agentResponse} />
          </div>
        </div>
      </div>
    </div>
  )
}
