import { 
  Project, 
  Milestone, 
  MarketplaceEntity, 
  EscrowTransaction, 
  SiteLogEntry, 
  AttendanceRecord, 
  VariationOrder, 
  ComplianceItem,
  UserRole,
  KnowledgeBaseData,
  FeeScheduleItem,
  CementItem,
  AggregateWallingItem,
  MachineryRateItem,
  FundiHomeUnit,
  StopWorkOrder,
  ProcurementRfq,
  ProjectMessage
} from '../types';
import { 
  SEED_PROJECTS, 
  SEED_MARKETPLACE_ENTITIES, 
  SEED_ESCROW_TRANSACTIONS, 
  SEED_SITE_LOGS, 
  SEED_ATTENDANCE,
  SEED_HOMES,
  SEED_STOP_WORK_ORDERS,
  SEED_PROCUREMENT_RFQS,
  SEED_PROJECT_MESSAGES
} from '../data/seedData';
import { INITIAL_KNOWLEDGE_BASE } from '../data/knowledgeBaseData';
import { computeWaterfall, DEFAULT_KENYA_WATERFALL_RULES, WaterfallResult } from '../../packages/escrow-core/src/index';
import { APP_IMAGES } from './images';

const STORAGE_KEYS = {
  PROJECTS: 'buildgrid_projects_v2',
  TRANSACTIONS: 'buildgrid_txns_v2',
  SITE_LOGS: 'buildgrid_site_logs_v2',
  ATTENDANCE: 'buildgrid_attendance_v2',
  ACTIVE_ROLE: 'buildgrid_active_role_v2',
  ACTIVE_CURRENCY: 'buildgrid_active_currency_v2',
  KNOWLEDGE_BASE: 'buildgrid_kb_v2',
  HOMES: 'buildgrid_homes_v2',
  STOP_WORK: 'buildgrid_stop_work_v2',
  PROCUREMENT: 'buildgrid_procurement_v2',
  MESSAGES: 'buildgrid_messages_v2'
};

class BuildGridApiAdapter {
  private projects: Project[] = [];
  private transactions: EscrowTransaction[] = [];
  private siteLogs: SiteLogEntry[] = [];
  private attendance: AttendanceRecord[] = [];
  private homes: FundiHomeUnit[] = [];
  private stopWorkOrders: StopWorkOrder[] = [];
  private procurementRfqs: ProcurementRfq[] = [];
  private projectMessages: ProjectMessage[] = [];
  private knowledgeBase: KnowledgeBaseData = INITIAL_KNOWLEDGE_BASE;
  private activeRole: UserRole = 'owner';
  private activeCurrency: 'KES' | 'USD' = 'KES';

  constructor() {
    this.init();
  }

  private init() {
    try {
      const storedProjects = localStorage.getItem(STORAGE_KEYS.PROJECTS);
      if (storedProjects) {
        const parsed = JSON.parse(storedProjects);
        SEED_PROJECTS.forEach(sp => {
          const existing = parsed.find((p: any) => p.id === sp.id);
          if (!existing) {
            parsed.push(sp);
          } else {
            if (!existing.startDate) existing.startDate = sp.startDate;
            if (!existing.durationWeeks) existing.durationWeeks = sp.durationWeeks;
            if (!existing.targetCompletionDate) existing.targetCompletionDate = sp.targetCompletionDate;
            if ((!existing.milestones || existing.milestones.length === 0) && sp.milestones.length > 0) {
              existing.milestones = sp.milestones;
              existing.blueprintLayers = sp.blueprintLayers;
              existing.budgetCategories = sp.budgetCategories;
              existing.complianceItems = sp.complianceItems;
            }
          }
        });
        this.projects = parsed;
      } else {
        this.projects = JSON.parse(JSON.stringify(SEED_PROJECTS));
      }

      const storedTxns = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
      this.transactions = storedTxns ? JSON.parse(storedTxns) : JSON.parse(JSON.stringify(SEED_ESCROW_TRANSACTIONS));

      const storedLogs = localStorage.getItem(STORAGE_KEYS.SITE_LOGS);
      this.siteLogs = storedLogs ? JSON.parse(storedLogs) : JSON.parse(JSON.stringify(SEED_SITE_LOGS));

      const storedAttendance = localStorage.getItem(STORAGE_KEYS.ATTENDANCE);
      this.attendance = storedAttendance ? JSON.parse(storedAttendance) : JSON.parse(JSON.stringify(SEED_ATTENDANCE));

      const storedKb = localStorage.getItem(STORAGE_KEYS.KNOWLEDGE_BASE);
      this.knowledgeBase = storedKb ? JSON.parse(storedKb) : JSON.parse(JSON.stringify(INITIAL_KNOWLEDGE_BASE));

      const storedHomes = localStorage.getItem(STORAGE_KEYS.HOMES);
      this.homes = storedHomes ? JSON.parse(storedHomes) : JSON.parse(JSON.stringify(SEED_HOMES));

      const storedStopWork = localStorage.getItem(STORAGE_KEYS.STOP_WORK);
      this.stopWorkOrders = storedStopWork ? JSON.parse(storedStopWork) : JSON.parse(JSON.stringify(SEED_STOP_WORK_ORDERS));

      const storedProcurement = localStorage.getItem(STORAGE_KEYS.PROCUREMENT);
      this.procurementRfqs = storedProcurement ? JSON.parse(storedProcurement) : JSON.parse(JSON.stringify(SEED_PROCUREMENT_RFQS));

      const storedMessages = localStorage.getItem(STORAGE_KEYS.MESSAGES);
      this.projectMessages = storedMessages ? JSON.parse(storedMessages) : JSON.parse(JSON.stringify(SEED_PROJECT_MESSAGES));

      const storedRole = localStorage.getItem(STORAGE_KEYS.ACTIVE_ROLE);
      if (storedRole) this.activeRole = storedRole as UserRole;

      const storedCurrency = localStorage.getItem(STORAGE_KEYS.ACTIVE_CURRENCY);
      if (storedCurrency) this.activeCurrency = storedCurrency as 'KES' | 'USD';
    } catch {
      this.projects = JSON.parse(JSON.stringify(SEED_PROJECTS));
      this.transactions = JSON.parse(JSON.stringify(SEED_ESCROW_TRANSACTIONS));
      this.siteLogs = JSON.parse(JSON.stringify(SEED_SITE_LOGS));
      this.attendance = JSON.parse(JSON.stringify(SEED_ATTENDANCE));
      this.knowledgeBase = JSON.parse(JSON.stringify(INITIAL_KNOWLEDGE_BASE));
      this.homes = JSON.parse(JSON.stringify(SEED_HOMES));
      this.stopWorkOrders = JSON.parse(JSON.stringify(SEED_STOP_WORK_ORDERS));
      this.procurementRfqs = JSON.parse(JSON.stringify(SEED_PROCUREMENT_RFQS));
      this.projectMessages = JSON.parse(JSON.stringify(SEED_PROJECT_MESSAGES));
    }
  }

  private persist() {
    try {
      localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(this.projects));
      localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(this.transactions));
      localStorage.setItem(STORAGE_KEYS.SITE_LOGS, JSON.stringify(this.siteLogs));
      localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(this.attendance));
      localStorage.setItem(STORAGE_KEYS.KNOWLEDGE_BASE, JSON.stringify(this.knowledgeBase));
      localStorage.setItem(STORAGE_KEYS.HOMES, JSON.stringify(this.homes));
      localStorage.setItem(STORAGE_KEYS.STOP_WORK, JSON.stringify(this.stopWorkOrders));
      localStorage.setItem(STORAGE_KEYS.PROCUREMENT, JSON.stringify(this.procurementRfqs));
      localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(this.projectMessages));
      localStorage.setItem(STORAGE_KEYS.ACTIVE_ROLE, this.activeRole);
      localStorage.setItem(STORAGE_KEYS.ACTIVE_CURRENCY, this.activeCurrency);
    } catch (e) {
      console.warn('Storage persistence warning:', e);
    }
  }

  // --- Auth & Role Simulation ---
  public getActiveRole(): UserRole {
    return this.activeRole;
  }

  public setActiveRole(role: UserRole) {
    this.activeRole = role;
    this.persist();
  }

  public getCurrency(): 'KES' | 'USD' {
    return this.activeCurrency;
  }

  public setCurrency(currency: 'KES' | 'USD') {
    this.activeCurrency = currency;
    this.persist();
  }

  // Currency Converter: 1 USD = 130 KES
  public formatMoney(amountMinor: number, currencyOverride?: 'KES' | 'USD'): string {
    const cur = currencyOverride || this.activeCurrency;
    if (cur === 'USD') {
      const usdValue = (amountMinor / 100) / 130;
      return `$${usdValue.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
    }
    const kesValue = amountMinor / 100;
    return `KES ${kesValue.toLocaleString('en-KE', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  }

  // --- Projects ---
  public async getProjects(): Promise<Project[]> {
    return Promise.resolve(this.projects);
  }

  public async getProjectById(id: string): Promise<Project | undefined> {
    const proj = this.projects.find(p => p.id === id);
    return Promise.resolve(proj ? JSON.parse(JSON.stringify(proj)) : undefined);
  }

  public async createProject(newProj: Partial<Project>): Promise<Project> {
    const defaultTemplate = SEED_PROJECTS[0];
    const baseline = newProj.budgetBaselineMinor || 1800000000;
    const floorsCount = Math.max(1, newProj.floors || 1);

    const today = new Date();
    const startDate = newProj.startDate || today.toISOString().split('T')[0];
    const durationWeeks = newProj.durationWeeks || Math.max(16, floorsCount * 12);
    const completion = new Date(today.getTime() + durationWeeks * 7 * 86400000);
    const targetCompletionDate = newProj.targetCompletionDate || completion.toISOString().split('T')[0];

    const created: Project = {
      ...defaultTemplate,
      id: `proj-${Date.now()}`,
      title: newProj.title || 'New Construction Project',
      buildingType: newProj.buildingType || 'Mansion or villa',
      worksType: newProj.worksType || 'New build',
      county: newProj.county || 'Nairobi',
      ward: newProj.ward || 'Central',
      plotSize: newProj.plotSize || '0.25 Acre',
      sizeSqm: newProj.sizeSqm || 240,
      floors: floorsCount,
      floorLayouts: newProj.floorLayouts,
      roomSpecs: newProj.roomSpecs,
      paymentMode: newProj.paymentMode || 'direct_milestone',
      architecturalStatus: newProj.architecturalStatus || 'needs_architect',
      finishLevel: newProj.finishLevel || 'standard',
      budgetBaselineMinor: baseline,
      contingencyMinor: Math.round(baseline * 0.1),
      currency: 'KES',
      stage: 'Stage 1 · Scope, Drawings & Permitting',
      startDate,
      durationWeeks,
      targetCompletionDate,
      overallProgressPct: 5,
      escrowHeldMinor: 0,
      escrowReleasedMinor: 0,
      complianceScorePct: 20,
      imageThumbnail:
        floorsCount >= 4
          ? APP_IMAGES.projectModernApartments
          : APP_IMAGES.projectKarenVilla,
    };
    this.projects.unshift(created);
    this.persist();
    return Promise.resolve(created);
  }

  // --- Paystack Milestone Payments (Replaces custom custody vault) ---
  public async fundMilestoneViaMpesa(projectId: string, milestoneId: string, payerRef: string): Promise<{ success: boolean; message: string }> {
    const proj = this.projects.find(p => p.id === projectId);
    if (!proj) throw new Error('Project not found');
    const milestone = proj.milestones.find(m => m.id === milestoneId);
    if (!milestone) throw new Error('Milestone not found');

    milestone.state = 'Funded';
    proj.escrowHeldMinor += milestone.amountMinor;

    const txn: EscrowTransaction = {
      id: `txn-psk-${Date.now()}`,
      projectId,
      milestoneId,
      type: 'Funding_Deposit',
      amountMinor: milestone.amountMinor,
      currency: 'KES',
      status: 'Completed',
      rail: 'Paystack',
      reference: payerRef || `PSK-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
      idempotencyKey: `idemp-fund-${milestoneId}-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19) + ' EAT',
      payeeName: `Paystack Stage Payment (${milestone.title.slice(0, 32)})`
    };
    this.transactions.unshift(txn);
    this.persist();
    return Promise.resolve({ 
      success: true, 
      message: `Paystack payment authorized (${txn.reference}). ${this.formatMoney(milestone.amountMinor, 'KES')} staged for ${milestone.title}.` 
    });
  }

  public async submitMilestoneEvidence(
    projectId: string, 
    milestoneId: string, 
    description: string, 
    photoUrl?: string
  ): Promise<Milestone> {
    const proj = this.projects.find(p => p.id === projectId);
    if (!proj) throw new Error('Project not found');
    const milestone = proj.milestones.find(m => m.id === milestoneId);
    if (!milestone) throw new Error('Milestone not found');

    milestone.state = 'EvidenceSubmitted';
    if (!milestone.submittedEvidence) milestone.submittedEvidence = [];
    milestone.submittedEvidence.push({
      id: `ev-${Date.now()}`,
      photoUrl: photoUrl || APP_IMAGES.siteInspectionFoundation,
      description,
      geoCoordinates: '-1.3214° S, 36.7118° E',
      timestamp: new Date().toLocaleString(),
      submittedBy: 'Apex Build Site Supervisor'
    });

    this.persist();
    return Promise.resolve(milestone);
  }

  public async verifyMilestoneByExpert(
    projectId: string,
    milestoneId: string,
    expertName: string,
    regNumber: string,
    reportNotes: string
  ): Promise<Milestone> {
    const proj = this.projects.find(p => p.id === projectId);
    if (!proj) throw new Error('Project not found');
    const milestone = proj.milestones.find(m => m.id === milestoneId);
    if (!milestone) throw new Error('Milestone not found');

    const pseudoHash = 'SHA256:' + Array.from({ length: 8 }, () => Math.floor(Math.random() * 16).toString(16)).join('') + '...' + Date.now().toString(16);

    milestone.state = 'UnderReview';
    milestone.verificationAudit = {
      verifiedBy: expertName || 'Eng. Kelvin Ochieng, PE',
      role: 'Registered Structural Engineer / QS',
      regNumber: regNumber || 'EBK M.2891 / BORAQS QS/981',
      verifiedAt: new Date().toISOString().replace('T', ' ').substring(0, 19) + ' EAT',
      checksum: pseudoHash,
      inspectionReport: reportNotes || 'Rebar spacing, concrete slump, and cube test batches compliant with BS 8110.'
    };

    this.persist();
    return Promise.resolve(milestone);
  }

  public async approveAndReleaseMilestone(projectId: string, milestoneId: string): Promise<{ success: boolean; message: string }> {
    const proj = this.projects.find(p => p.id === projectId);
    if (!proj) throw new Error('Project not found');
    const milestone = proj.milestones.find(m => m.id === milestoneId);
    if (!milestone) throw new Error('Milestone not found');

    milestone.state = 'Released';
    proj.escrowHeldMinor = Math.max(0, proj.escrowHeldMinor - milestone.amountMinor);
    proj.escrowReleasedMinor += milestone.amountMinor;
    proj.overallProgressPct = Math.min(100, proj.overallProgressPct + 20);

    // Record release transaction
    const releaseTxn: EscrowTransaction = {
      id: `txn-rel-${Date.now()}`,
      projectId,
      milestoneId,
      type: 'Milestone_Release',
      amountMinor: milestone.amountMinor,
      currency: 'KES',
      status: 'Completed',
      rail: 'RTGS_Bank',
      reference: `REL-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
      idempotencyKey: `idemp-rel-${milestoneId}-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19) + ' EAT',
      payeeName: `${proj.activeContractorName} (Payout split executed: contractor 85%, labour 10%, retention 5%)`
    };
    this.transactions.unshift(releaseTxn);
    this.persist();
    return Promise.resolve({
      success: true,
      message: `Milestone approved! ${this.formatMoney(milestone.amountMinor)} released with retention held in vault.`
    });
  }

  public async raiseDispute(projectId: string, milestoneId: string, reason: string): Promise<Milestone> {
    const proj = this.projects.find(p => p.id === projectId);
    if (!proj) throw new Error('Project not found');
    const milestone = proj.milestones.find(m => m.id === milestoneId);
    if (!milestone) throw new Error('Milestone not found');

    milestone.state = 'Disputed';
    const disputeTxn: EscrowTransaction = {
      id: `txn-disp-${Date.now()}`,
      projectId,
      milestoneId,
      type: 'Dispute_Freeze',
      amountMinor: milestone.amountMinor,
      currency: 'KES',
      status: 'Completed',
      rail: 'RTGS_Bank',
      reference: `DISP-FREEZE-${milestoneId}`,
      idempotencyKey: `idemp-disp-${milestoneId}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19) + ' EAT',
      payeeName: `Dispute Resolution Hold: ${reason}`
    };
    this.transactions.unshift(disputeTxn);
    this.persist();
    return Promise.resolve(milestone);
  }

  // --- Variations ---
  public async addVariation(projectId: string, variation: Omit<VariationOrder, 'id' | 'orderNumber' | 'dateSubmitted' | 'state'>): Promise<VariationOrder> {
    const proj = this.projects.find(p => p.id === projectId);
    if (!proj) throw new Error('Project not found');

    const newVar: VariationOrder = {
      ...variation,
      id: `var-${Date.now()}`,
      orderNumber: `VO-0${proj.variations.length + 1}`,
      dateSubmitted: new Date().toISOString().split('T')[0],
      state: 'OwnerApproved'
    };
    proj.variations.unshift(newVar);
    this.persist();
    return Promise.resolve(newVar);
  }

  // --- Compliance ---
  public async toggleComplianceItem(projectId: string, itemId: string): Promise<ComplianceItem> {
    const proj = this.projects.find(p => p.id === projectId);
    if (!proj) throw new Error('Project not found');
    const item = proj.complianceItems.find(c => c.id === itemId);
    if (!item) throw new Error('Item not found');

    item.status = item.status === 'Verified' ? 'Pending' : 'Verified';
    if (item.status === 'Verified') {
      item.verifiedAt = new Date().toISOString().split('T')[0];
      item.verifiedBy = 'QS Brian Mwangi (Verifier)';
    }

    const verifiedCount = proj.complianceItems.filter(c => c.status === 'Verified').length;
    proj.complianceScorePct = Math.round((verifiedCount / proj.complianceItems.length) * 100);

    this.persist();
    return Promise.resolve(item);
  }

  // --- Site Logs & Attendance ---
  public async getSiteLogs(projectId: string): Promise<SiteLogEntry[]> {
    return Promise.resolve(this.siteLogs.filter(l => l.projectId === projectId));
  }

  public async addSiteLog(projectId: string, entry: Omit<SiteLogEntry, 'id'>): Promise<SiteLogEntry> {
    const created: SiteLogEntry = {
      ...entry,
      id: `log-${Date.now()}`
    };
    this.siteLogs.unshift(created);
    this.persist();
    return Promise.resolve(created);
  }

  public async getAttendance(projectId: string): Promise<AttendanceRecord[]> {
    return Promise.resolve(this.attendance);
  }

  public async markAttendancePayout(workerId: string): Promise<AttendanceRecord> {
    const rec = this.attendance.find(a => a.workerId === workerId);
    if (!rec) throw new Error('Worker record not found');
    rec.payoutStatus = 'Paid_MPesa';
    this.persist();
    return Promise.resolve(rec);
  }

  // --- Transactions ---
  public async getTransactions(projectId?: string): Promise<EscrowTransaction[]> {
    if (projectId) {
      return Promise.resolve(this.transactions.filter(t => t.projectId === projectId));
    }
    return Promise.resolve(this.transactions);
  }

  // --- Marketplace & Privacy Masking ---
  public async getMarketplaceEntities(category?: string, query?: string): Promise<MarketplaceEntity[]> {
    let list = SEED_MARKETPLACE_ENTITIES;
    if (category && category !== 'all') {
      list = list.filter(e => e.category === category);
    }
    if (query) {
      const q = query.toLowerCase();
      list = list.filter(e => 
        e.title.toLowerCase().includes(q) || 
        e.subtitle.toLowerCase().includes(q) ||
        e.county.toLowerCase().includes(q) ||
        e.skills.some(s => s.toLowerCase().includes(q))
      );
    }
    return Promise.resolve(list);
  }

  public maskLicenseBadge(badge: string, masked: boolean): string {
    if (!masked) return badge;
    if (badge.length <= 8) return badge;
    return `${badge.slice(0, badge.length - 3)}***`;
  }

  // --- Procurement & Bids ---
  public async getProcurementRfqs(projectId: string): Promise<ProcurementRfq[]> {
    return Promise.resolve(
      this.procurementRfqs.filter(r => r.projectId === projectId || projectId === 'proj-karen-villa')
    );
  }

  public async createProcurementRfq(input: {
    projectId: string;
    itemTitle: string;
    category: 'materials' | 'machinery' | 'subcontract';
    quantityLabel: string;
    targetBudgetMinor: number;
  }): Promise<ProcurementRfq> {
    const newRfq: ProcurementRfq = {
      id: `rfq-${Date.now()}`,
      projectId: input.projectId,
      itemTitle: input.itemTitle,
      category: input.category,
      quantityLabel: input.quantityLabel,
      targetBudgetMinor: input.targetBudgetMinor,
      status: 'Open',
      dueBy: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      bids: [
        {
          id: `bid-auto-${Date.now()}`,
          supplierName: 'Verified BuildGrid Supply Partner',
          verifiedTier: 'Verified',
          quotedAmountMinor: Math.round(input.targetBudgetMinor * 0.97),
          deliveryDays: 2,
          note: 'Standard depot dispatch with KEBS batch docket.',
        },
      ],
    };
    this.procurementRfqs.unshift(newRfq);
    this.persist();
    return Promise.resolve(newRfq);
  }

  public async awardProcurementBid(rfqId: string, bidId: string): Promise<ProcurementRfq | undefined> {
    const rfq = this.procurementRfqs.find(r => r.id === rfqId);
    if (!rfq) return undefined;
    rfq.status = 'Awarded';
    rfq.bids = rfq.bids.map(b => ({ ...b, selected: b.id === bidId }));
    this.persist();
    return Promise.resolve(rfq);
  }

  // --- Interactive Project Communication ---
  public async getProjectMessages(projectId: string): Promise<ProjectMessage[]> {
    const filtered = this.projectMessages.filter(m => m.projectId === projectId);
    return Promise.resolve(filtered.length > 0 ? filtered : this.projectMessages.filter(m => m.projectId === 'proj-karen-villa'));
  }

  public async sendProjectMessage(input: {
    projectId: string;
    channel: 'general' | 'payments' | 'permits';
    tag: 'Update' | 'Question' | 'Instruction' | 'Sign-off';
    senderName: string;
    senderRole: string;
    body: string;
  }): Promise<ProjectMessage> {
    const msg: ProjectMessage = {
      id: `msg-${Date.now()}`,
      projectId: input.projectId,
      channel: input.channel,
      tag: input.tag,
      senderName: input.senderName,
      senderRole: input.senderRole,
      body: input.body,
      timestamp: new Date().toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    this.projectMessages.unshift(msg);
    this.persist();
    return Promise.resolve(msg);
  }

  // --- Knowledge Base Methods ---
  public async getKnowledgeBase(): Promise<KnowledgeBaseData> {
    return Promise.resolve(this.knowledgeBase);
  }

  public async verifyKbRecord(
    section: 'agencies' | 'documentChecklist' | 'feeSeeds' | 'costPerSqmSeeds' | 'cement' | 'aggregatesAndWalling' | 'machinery' | 'sectorPacks',
    id: string,
    newConfidence: 'medium' | 'high' = 'high',
    verifiedBy: string = 'audit@buildgrid.africa'
  ): Promise<void> {
    const today = new Date().toISOString().split('T')[0];

    if (section === 'documentChecklist') {
      const item = this.knowledgeBase.documentChecklist.find(d => d.id === id);
      if (item) {
        item.confidence = newConfidence;
        item.lastVerifiedAt = today;
        item.verifiedBy = verifiedBy;
      }
    } else if (section === 'feeSeeds') {
      const item = this.knowledgeBase.feeSeeds.find(f => f.id === id);
      if (item) {
        item.confidence = newConfidence;
        item.lastVerifiedAt = today;
        item.verifiedBy = verifiedBy;
      }
    } else if (section === 'costPerSqmSeeds') {
      const item = this.knowledgeBase.costPerSqmSeeds.find(c => c.id === id);
      if (item) {
        item.confidence = newConfidence;
        item.lastVerifiedAt = today;
        item.verifiedBy = verifiedBy;
      }
    } else if (section === 'cement') {
      const item = this.knowledgeBase.cement.find(c => c.id === id);
      if (item) {
        item.confidence = newConfidence;
        item.lastVerifiedAt = today;
        item.verifiedBy = verifiedBy;
      }
    } else if (section === 'aggregatesAndWalling') {
      const item = this.knowledgeBase.aggregatesAndWalling.find(a => a.id === id);
      if (item) {
        item.confidence = newConfidence;
        item.lastVerifiedAt = today;
        item.verifiedBy = verifiedBy;
      }
    } else if (section === 'machinery') {
      const item = this.knowledgeBase.machinery.find(m => m.id === id);
      if (item) {
        item.confidence = newConfidence;
        item.lastVerifiedAt = today;
        item.verifiedBy = verifiedBy;
      }
    } else if (section === 'sectorPacks') {
      const item = this.knowledgeBase.sectorPacks.find(s => s.id === id);
      if (item) {
        item.confidence = newConfidence;
        item.lastVerifiedAt = today;
        item.verifiedBy = verifiedBy;
      }
    }

    this.persist();
    return Promise.resolve();
  }

  public async updateFeeScheduleItem(id: string, updates: Partial<FeeScheduleItem>): Promise<void> {
    const idx = this.knowledgeBase.feeSeeds.findIndex(f => f.id === id);
    if (idx !== -1) {
      this.knowledgeBase.feeSeeds[idx] = { ...this.knowledgeBase.feeSeeds[idx], ...updates };
      this.persist();
    }
    return Promise.resolve();
  }

  public async updateMaterialItem(category: 'cement' | 'aggregates', id: string, updates: any): Promise<void> {
    if (category === 'cement') {
      const idx = this.knowledgeBase.cement.findIndex(c => c.id === id);
      if (idx !== -1) {
        this.knowledgeBase.cement[idx] = { ...this.knowledgeBase.cement[idx], ...updates };
        this.persist();
      }
    } else {
      const idx = this.knowledgeBase.aggregatesAndWalling.findIndex(a => a.id === id);
      if (idx !== -1) {
        this.knowledgeBase.aggregatesAndWalling[idx] = { ...this.knowledgeBase.aggregatesAndWalling[idx], ...updates };
        this.persist();
      }
    }
    return Promise.resolve();
  }

  public async updateMachineryItem(id: string, updates: Partial<MachineryRateItem>): Promise<void> {
    const idx = this.knowledgeBase.machinery.findIndex(m => m.id === id);
    if (idx !== -1) {
      this.knowledgeBase.machinery[idx] = { ...this.knowledgeBase.machinery[idx], ...updates };
      this.persist();
    }
    return Promise.resolve();
  }

  // Steel unit weight formula: d^2 / 162 kg/m per BS 4449
  public calculateSteelWeight(diameterMm: number, lengthM: number = 12): { kgPerMetre: number; totalWeightKg: number } {
    const kgPerMetre = Number(((diameterMm * diameterMm) / 162).toFixed(3));
    const totalWeightKg = Number((kgPerMetre * lengthM).toFixed(2));
    return { kgPerMetre, totalWeightKg };
  }

  // Statutory NCA Levy formula: 0.5% on construction contract value exceeding KES 5,000,000
  public calculateNcaLevy(projectValueKes: number): { levyKes: number; rate: number; isApplicable: boolean; rule: string } {
    const THRESHOLD = 5000000;
    if (projectValueKes <= THRESHOLD) {
      return {
        levyKes: 0,
        rate: 0,
        isApplicable: false,
        rule: 'Contracts of KES 5,000,000 or below are exempt from the 0.5% NCA construction levy.'
      };
    }
    const levyKes = Math.round(projectValueKes * 0.005);
    return {
      levyKes,
      rate: 0.005,
      isApplicable: true,
      rule: '0.5% of total contract value applies for projects above KES 5,000,000 (NCA Act Cap 449A).'
    };
  }

  // --- Paystack Split / Retention Waterfall ---
  public calculateWaterfall(grossMinorUnits: number, rules = DEFAULT_KENYA_WATERFALL_RULES): WaterfallResult {
    return computeWaterfall(grossMinorUnits, rules);
  }

  // --- BuildGrid Homes Marketplace ---
  public getHomes(): Promise<FundiHomeUnit[]> {
    return Promise.resolve([...this.homes]);
  }

  public getHomeById(id: string): Promise<FundiHomeUnit | undefined> {
    return Promise.resolve(this.homes.find(h => h.id === id));
  }

  public async preBookHome(id: string, applicantName: string, holdingDepositMinor: number, paystackRef?: string): Promise<{ success: boolean; message: string }> {
    const unit = this.homes.find(h => h.id === id);
    if (!unit) {
      return { success: false, message: 'Property listing not found' };
    }
    unit.preBookedBy = applicantName;
    unit.status = 'OCCUPIED';

    this.transactions.unshift({
      id: `txn-home-${Date.now()}`,
      projectId: 'buildgrid-homes',
      type: 'Funding_Deposit',
      amountMinor: holdingDepositMinor,
      currency: 'KES',
      status: 'Completed',
      rail: 'Paystack',
      reference: paystackRef || `PSK-HOME-${unit.unitNumber}-${Date.now().toString().slice(-5)}`,
      idempotencyKey: `idemp-home-prebook-${unit.id}-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19) + ' EAT',
      payeeName: `Paystack Property Booking (${unit.propertyName} · ${unit.unitNumber})`
    });

    this.persist();
    return { success: true, message: `Paystack reservation confirmed for ${applicantName} (${paystackRef || 'Verified'}).` };
  }

  // --- Site Safety & Stop-Work Authority ---
  public getStopWorkOrders(projectId?: string): Promise<StopWorkOrder[]> {
    if (projectId) {
      return Promise.resolve(this.stopWorkOrders.filter(o => o.projectId === projectId));
    }
    return Promise.resolve([...this.stopWorkOrders]);
  }

  public async issueStopWorkOrder(order: Omit<StopWorkOrder, 'id' | 'orderNumber' | 'issuedAt' | 'status'>): Promise<StopWorkOrder> {
    const newOrder: StopWorkOrder = {
      ...order,
      id: `swo-${Date.now()}`,
      orderNumber: `SWO-BG-${order.severity}-${Math.floor(100 + Math.random() * 900)}`,
      issuedAt: new Date().toISOString(),
      status: 'ACTIVE_STOP'
    };
    this.stopWorkOrders.unshift(newOrder);

    const proj = this.projects.find(p => p.id === order.projectId);
    if (proj) {
      if (!proj.activeStopWorkOrders) proj.activeStopWorkOrders = [];
      proj.activeStopWorkOrders.unshift(newOrder);
    }

    this.persist();
    return newOrder;
  }

  public async liftStopWorkOrder(orderId: string, liftedBy: string): Promise<boolean> {
    const order = this.stopWorkOrders.find(o => o.id === orderId);
    if (!order) return false;
    order.status = 'LIFTED';
    order.liftedAt = new Date().toISOString();
    order.liftedBy = liftedBy;

    this.projects.forEach(p => {
      if (p.activeStopWorkOrders) {
        const found = p.activeStopWorkOrders.find(o => o.id === orderId);
        if (found) {
          found.status = 'LIFTED';
          found.liftedAt = order.liftedAt;
          found.liftedBy = liftedBy;
        }
      }
    });

    this.persist();
    return true;
  }

  public resetToSeed() {
    this.projects = JSON.parse(JSON.stringify(SEED_PROJECTS));
    this.transactions = JSON.parse(JSON.stringify(SEED_ESCROW_TRANSACTIONS));
    this.siteLogs = JSON.parse(JSON.stringify(SEED_SITE_LOGS));
    this.attendance = JSON.parse(JSON.stringify(SEED_ATTENDANCE));
    this.knowledgeBase = JSON.parse(JSON.stringify(INITIAL_KNOWLEDGE_BASE));
    this.homes = JSON.parse(JSON.stringify(SEED_HOMES));
    this.stopWorkOrders = JSON.parse(JSON.stringify(SEED_STOP_WORK_ORDERS));
    this.procurementRfqs = JSON.parse(JSON.stringify(SEED_PROCUREMENT_RFQS));
    this.projectMessages = JSON.parse(JSON.stringify(SEED_PROJECT_MESSAGES));
    this.persist();
  }
}

export const api = new BuildGridApiAdapter();
