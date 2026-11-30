/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Currency = 'KES' | 'USD';
export type Language = 'en' | 'sw';

/**
 * 25+ Concrete Kenyan Construction & Platform Roles
 */
export type UserRole = 
  | 'owner' 
  | 'contractor' 
  | 'expert' 
  | 'labour' 
  | 'supplier' 
  | 'verifier' 
  | 'admin'
  | 'project_manager'
  | 'architect'
  | 'quantity_surveyor'
  | 'structural_engineer'
  | 'mep_engineer'
  | 'clerk_of_works'
  | 'safety_officer'
  | 'storekeeper'
  | 'foreman'
  | 'electrician'
  | 'plumber'
  | 'mason'
  | 'carpenter'
  | 'welder'
  | 'painter'
  | 'tile_artisan'
  | 'machinery_operator'
  | 'landscape_architect'
  | 'pool_specialist'
  | 'inspector'
  | 'escrow_arbiter'
  | 'compliance_auditor';

export interface RoleAuthorityProfile {
  role: UserRole;
  title: string;
  category: 'developer' | 'management' | 'design' | 'trades' | 'inspection' | 'operations';
  maxApprovalLimitMinorKes: number; // e.g. 100,000,000 cents = KES 1M
  canSignVariations: boolean;
  canIssueStopWork: boolean;
  canReleaseEscrow: boolean;
  canInspectDeliverables: boolean;
}

export type BuildingType = 
  | 'Bungalow'
  | 'Maisonette'
  | 'Mansion or villa'
  | 'Townhouse'
  | 'Apartment block'
  | 'Rental units or bedsitters'
  | 'Office'
  | 'Retail shop or mall'
  | 'Hotel or lodge'
  | 'Warehouse'
  | 'School'
  | 'Clinic or hospital'
  | 'Boundary wall and fencing';

export type WorksType = 
  | 'New build'
  | 'Extension'
  | 'Renovation'
  | 'Interior fit-out'
  | 'Solar and MEP retrofit';

export type FinishLevel = 'basic' | 'standard' | 'premium' | 'luxury';

export type MilestoneState = 
  | 'Draft'
  | 'AwaitingFunding'
  | 'Funded'
  | 'InProgress'
  | 'EvidenceSubmitted'
  | 'UnderReview'
  | 'Approved'
  | 'Released'
  | 'Disputed'
  | 'Resolved'
  | 'Cancelled';

export interface Milestone {
  id: string;
  projectId: string;
  zoneId?: string;
  title: string;
  description: string;
  phaseOrder: number;
  criteria: string[];
  evidenceRequired: string[];
  amountMinor: number; // in integer cents (e.g. 100000 = KES 1,000.00)
  retentionPct: number;
  state: MilestoneState;
  dueDate: string;
  verifierRequired: boolean;
  verifierId?: string;
  submittedEvidence?: {
    id: string;
    photoUrl: string;
    description: string;
    geoCoordinates?: string;
    timestamp: string;
    submittedBy: string;
  }[];
  payoutBreakdown?: {
    contractorAmountMinor: number;
    labourWagesAmountMinor: number;
    expertFeesAmountMinor: number;
    platformFeeMinor: number;
    retentionAmountMinor: number;
  };
  verificationAudit?: {
    verifiedBy: string;
    role: string;
    regNumber: string;
    verifiedAt: string;
    checksum: string;
    inspectionReport: string;
  };
}

/**
 * Multi-Structure Site Model & Zones
 */
export type ZoneType = 
  | 'main_residence'
  | 'swimming_pool'
  | 'guest_cottage'
  | 'solar_powerhouse'
  | 'borehole_treatment'
  | 'perimeter_security'
  | 'landscaped_gardens'
  | 'staff_quarters'
  | 'gazebo_cabana'
  | 'parking_carport';

export interface SpecialtyPack {
  packId: string;
  name: string;
  mandatoryTests: string[]; // e.g. "Hydrostatic 72h Hold Test", "Earth Loop Impedance"
  specialistCertificationRequired: string;
  specifications: Record<string, string>;
}

export interface SiteZone {
  id: string;
  name: string;
  zoneType: ZoneType;
  areaSqm: number;
  progressPct: number;
  budgetMinor: number;
  spentMinor: number;
  status: 'planning' | 'in_progress' | 'inspection' | 'completed' | 'paused';
  activeSpecialtyPack?: SpecialtyPack;
  milestones: Milestone[];
  notes?: string;
}

export interface StopWorkOrder {
  id: string;
  orderNumber: string;
  projectId: string;
  zoneId?: string;
  issuedBy: string;
  issuedByRole: UserRole;
  issuedAt: string;
  severity: 'S1' | 'S2' | 'S3' | 'S4'; // S1: Critical Life Safety, S4: Minor observation
  hazardDescription: string;
  correctiveActionsRequired: string[];
  status: 'ACTIVE_STOP' | 'UNDER_REVIEW' | 'LIFTED';
  liftedAt?: string;
  liftedBy?: string;
}

export interface BlueprintLayer {
  id: string;
  layerName: string;
  stageName: string;
  elevationLevel: number;
  progressPct: number;
  budgetAllocatedMinor: number;
  budgetSpentMinor: number;
  assignedRole: string;
  assignedEntityName: string;
  escrowStatus: 'Funded' | 'Released' | 'Awaiting' | 'Partial';
  complianceBlockersCount: number;
  riskLevel: 'nominal' | 'watch' | 'critical';
  details: string;
}

export interface BudgetCategory {
  id: string;
  name: string;
  allocatedMinor: number;
  committedMinor: number;
  paidMinor: number;
  forecastMinor: number;
  warningThresholdPct: number;
}

export interface VariationOrder {
  id: string;
  projectId: string;
  orderNumber: string;
  title: string;
  reason: string;
  costDeltaMinor: number;
  timeDeltaDays: number;
  requestedBy: string;
  state: 'Draft' | 'Submitted' | 'OwnerApproved' | 'EscrowFunded' | 'Rejected';
  dateSubmitted: string;
  scopeImpact: string;
}

export interface ComplianceItem {
  id: string;
  projectId: string;
  title: string;
  category: 
    | 'landAndOwnership'
    | 'designAndApprovals'
    | 'ncaAndCounty'
    | 'contractorCompliance'
    | 'contractsAndInsurance'
    | 'healthSafetyAndLabour'
    | 'qualityAndCloseout';
  authority: string; // e.g. "BORAQS", "EBK", "NEMA", "NCA", "Nairobi City County"
  statutoryReference: string;
  status: 'Pending' | 'Uploaded' | 'Verified' | 'Exempt';
  blocking: boolean;
  evidenceDocName?: string;
  verifiedAt?: string;
  verifiedBy?: string;
  notes?: string;
}

export type PaymentScheduleMode =
  | 'direct_milestone'
  | 'pay_on_delivery'
  | 'escrow_consideration';

export interface RoomSizeSpec {
  id: string;
  roomType: 'bedroom' | 'master_bedroom' | 'living_dining' | 'kitchen' | 'bathroom' | 'study_office' | 'utility_dsq' | 'balcony_veranda';
  label: string;
  count: number;
  sqmEach: number;
}

export interface FloorUnitAllocation {
  bedsitters: number;
  oneBed: number;
  twoBed: number;
  threeBed: number;
  penthouses: number;
  retailOrOfficeSqm: number;
}

export interface FloorLayoutGroup {
  id: string;
  label: string;
  fromFloor: number;
  toFloor: number;
  units: FloorUnitAllocation;
}

export interface Project {
  id: string;
  ownerId: string;
  ownerName: string;
  title: string;
  buildingType: BuildingType;
  worksType: WorksType;
  county: string;
  ward: string;
  plotSize: string;
  sizeSqm: number;
  floors: number;
  floorLayouts?: FloorLayoutGroup[];
  roomSpecs?: RoomSizeSpec[];
  paymentMode?: PaymentScheduleMode;
  architecturalStatus?: 'has_drawings' | 'needs_architect';
  finishLevel: FinishLevel;
  budgetBaselineMinor: number;
  contingencyMinor: number;
  currency: Currency;
  stage: string;
  startDate?: string;
  durationWeeks?: number;
  targetCompletionDate?: string;
  overallProgressPct: number;
  escrowHeldMinor: number;
  escrowReleasedMinor: number;
  complianceScorePct: number;
  activeContractorName: string;
  leadArchitectName: string;
  quantitySurveyorName: string;
  imageThumbnail: string;
  zones: SiteZone[];
  milestones: Milestone[];
  blueprintLayers: BlueprintLayer[];
  budgetCategories: BudgetCategory[];
  variations: VariationOrder[];
  complianceItems: ComplianceItem[];
  activeStopWorkOrders?: StopWorkOrder[];
}

export interface EscrowTransaction {
  id: string;
  projectId: string;
  milestoneId?: string;
  type: 'Funding_Deposit' | 'Milestone_Release' | 'Retention_Hold' | 'Dispute_Freeze' | 'Refund' | 'Wage_Disbursement';
  amountMinor: number;
  currency: Currency;
  status: 'Completed' | 'Pending' | 'Failed';
  rail: 'M-Pesa' | 'RTGS_Bank' | 'Card_Diaspora' | 'Paystack';
  reference: string;
  idempotencyKey: string;
  timestamp: string;
  payeeName: string;
}

export interface SiteLogEntry {
  id: string;
  projectId: string;
  date: string;
  weather: 'Clear & Sunny' | 'Light Showers' | 'Heavy Rain' | 'Overcast';
  notes: string;
  authorName: string;
  role: string;
  workersPresentCount: number;
  photos: {
    id: string;
    url: string;
    caption: string;
    geotag: string;
    timestamp: string;
  }[];
}

export interface AttendanceRecord {
  id: string;
  workerId: string;
  workerName: string;
  trade: string;
  crewName: string;
  dailyRateMinor: number;
  checkedInAt: string;
  geoVerified: boolean;
  status: 'Present' | 'Half-day' | 'Absent';
  payoutStatus: 'Pending' | 'Paid_MPesa';
  mpesaPhoneMasked: string;
}

export interface ProcurementBid {
  id: string;
  supplierName: string;
  verifiedTier: 'Verified' | 'Trusted';
  quotedAmountMinor: number;
  deliveryDays: number;
  note: string;
  selected?: boolean;
}

export interface ProcurementRfq {
  id: string;
  projectId: string;
  itemTitle: string;
  category: 'materials' | 'machinery' | 'subcontract';
  quantityLabel: string;
  targetBudgetMinor: number;
  status: 'Open' | 'Awarded' | 'Delivered';
  dueBy: string;
  bids: ProcurementBid[];
}

export interface ProjectMessage {
  id: string;
  projectId: string;
  channel: 'general' | 'payments' | 'permits';
  tag: 'Update' | 'Question' | 'Instruction' | 'Sign-off';
  senderName: string;
  senderRole: string;
  body: string;
  timestamp: string;
}

export interface MarketplaceEntity {
  id: string;
  category: 'expert' | 'contractor' | 'labour' | 'material' | 'machinery';
  title: string;
  subtitle: string;
  registrationBadge: string;
  county: string;
  rating: number;
  completedProjectsCount: number;
  rateDisplay: string;
  verificationTier: 'Verified' | 'Trusted' | 'Basic';
  photo: string;
  skills: string[];
  insuranceOnBoard: boolean;
  contactMasked: boolean;
}

/**
 * BuildGrid Homes Marketplace (Buy, Rent, Short Let across property types)
 */
export type HomeListingIntent = 'buy' | 'rent' | 'short_let';

export type PropertyCategory =
  | 'apartment'
  | 'house_villa'
  | 'studio_bedsitter'
  | 'townhouse'
  | 'commercial_space'
  | 'land_plot';

export type RentalUnitType =
  | 'bedsitter'
  | 'one_bedroom'
  | 'two_bedroom'
  | 'three_bedroom'
  | 'duplex_penthouse'
  | 'student_hostel_pod'
  | 'serviced_bnb_suite';

export interface FundiHomeUnit {
  id: string;
  propertyName: string;
  unitNumber: string;
  intent: HomeListingIntent;
  propertyCategory: PropertyCategory;
  unitType: RentalUnitType;
  county: string;
  areaNeighborhood: string;
  monthlyRentMinor: number; // integer cents (for Rent)
  salePriceMinor?: number; // integer cents (for Buy)
  nightlyRateMinor?: number; // integer cents (for Short Let)
  securityDepositMinor: number;
  holdingDepositMinor: number; // Paystack viewing / reservation deposit
  bedrooms?: number;
  bathrooms?: number;
  verifiedSeller: boolean;
  sellerDisplayName: string;
  status: 'OCCUPIED' | 'VACANT' | 'UPCOMING_VACANCY';
  availableDate: string;
  daysUntilMoveOut?: number;
  preBookedBy?: string;
  summaryDescription?: string;
  amenities: {
    showerType: 'Instant Water Heater' | 'Solar Hot Water' | 'Rainfall Mixer';
    parking: 'Dedicated Basement' | 'Covered Ground' | 'Open Bay' | 'Street Parking';
    security: '24/7 CCTV & Biometric Gate' | 'Electric Fence & Guard' | 'Intercom Access';
    powerBackup: 'Full Auto Generator' | 'Solar Inverter Backup' | 'None';
    waterReliability: 'Borehole + City Council with RO Purifier' | 'Dedicated 10,000L Overhead Tank';
    internet: 'Fibre Optic 100Mbps Ready' | 'Shared WiFi Included';
  };
  aestheticStyle: 'Modern Minimalist' | 'Old Money Colonial' | 'Italian Tuscan Villa' | 'Scandinavian Warm' | 'Japandi';
  inspectionChecklist: {
    item: string;
    status: 'Excellent' | 'Good' | 'Fair' | 'Needs Attention';
    notes: string;
  }[];
  photos: string[];
  floorPlanSqm: number;
}

// --- Knowledge Base Types ---
export interface DataQualityRecord {
  source: string;
  confidence: 'low' | 'medium' | 'high';
  lastVerifiedAt: string | null;
  verifyAt?: string;
  verifiedBy?: string;
}

export interface StatutoryAgency {
  id: string;
  name: string;
  issues: string[];
  stage: 'before' | 'during' | 'after' | 'lifecycle' | string;
}

export interface DocumentChecklistItem extends DataQualityRecord {
  id: string;
  doc: string;
  agency: string;
  appliesTo: string;
  blocking?: boolean;
  stage: 'before' | 'during' | 'after' | 'lifecycle';
  note?: string;
}

export interface FeeScheduleItem extends DataQualityRecord {
  id: string;
  item: string;
  indicative: string;
}

export interface CostPerSqmSeed extends DataQualityRecord {
  id: string;
  type: string;
  minKesPerSqm?: number;
  maxKesPerSqm?: number;
  note?: string;
}

export interface NcaClassLimit {
  ncaClass: string;
  category: string;
  contractValueLimitKes: number | 'Unlimited';
  displayLimit: string;
  notes: string;
}

export interface SectorPack extends DataQualityRecord {
  id: string;
  label: string;
  types: string[];
  specialSystems: string[];
  extraProfessionals?: string[];
  keyApprovals: string[];
  constructionSafetyNotes?: string[];
  materialsHighlights?: string[];
  documents?: string[];
  milestoneTemplate: string[];
}

export interface SafetyPpeItem {
  item: string;
  spec: string;
  when: string;
}

export interface SafetyProtocol {
  hazard: string;
  controls: string[];
}

export interface SiteDemarcationSign {
  en: string;
  sw: string;
}

export interface SafetyModule {
  ppeMatrix: SafetyPpeItem[];
  siteDemarcation: {
    hoarding: string;
    tape: string;
    signage: SiteDemarcationSign[];
    sanitation: string;
  };
  protocols: SafetyProtocol[];
  digitalSafetyFeatures: string[];
}

export interface CementItem extends DataQualityRecord {
  id: string;
  brand: string;
  product: string;
  grade: '22.5' | '32.5' | '42.5' | string;
  use: string;
  unit: string;
  priceKesMin: number;
  priceKesMax: number;
}

export interface RebarSizeItem {
  size: string;
  use: string;
  kesMin: number;
  kesMax: number;
  kgPerMetre: number;
}

export interface AggregateWallingItem extends DataQualityRecord {
  id: string;
  item: string;
  origin?: string;
  unit: string;
  kesMin: number;
  kesMax: number;
}

export interface MachineryRateItem extends DataQualityRecord {
  id: string;
  tier: string;
  equipment: string;
  use: string;
  rateKes: string;
  unit: string;
}

export interface KnowledgeBaseData {
  agencies: StatutoryAgency[];
  documentChecklist: DocumentChecklistItem[];
  feeSeeds: FeeScheduleItem[];
  costPerSqmSeeds: CostPerSqmSeed[];
  ncaClassLimits: NcaClassLimit[];
  professionalsByTier: Record<string, string[]>;
  sectorPacks: SectorPack[];
  safety: SafetyModule;
  cement: CementItem[];
  reinforcementSteel: {
    standard: string;
    brandsListed: string[];
    bulkKesPerTonne: { min: number; max: number } & DataQualityRecord;
    retail12mBars: RebarSizeItem[];
    calculators: { unitWeightKgPerMetre: string; note: string };
  };
  aggregatesAndWalling: AggregateWallingItem[];
  machinery: MachineryRateItem[];
}
