
// ... existing enums ...

export enum Severity {
  INFORMATION = 'INFORMATION',
  WARNING = 'WARNING',
  AVERAGE = 'AVERAGE',
  HIGH = 'HIGH',
  DISASTER = 'DISASTER',
}

export enum HostStatus {
  UP = 'UP',
  DOWN = 'DOWN',
  UNREACHABLE = 'UNREACHABLE',
  MAINTENANCE = 'MAINTENANCE',
  WARNING = 'WARNING',
}

// Updated Host Interface to match Go Backend Struct (number) and Frontend Mocks (string)
export interface Host {
  id: string | number; // Allow number from DB (GORM) and string from Mocks
  name: string;
  visibleName?: string;
  ip: string;
  group: string;
  groups?: string[];
  status: HostStatus | string;
  enabled?: boolean;
  os?: string;
  uptime?: string;
  description?: string;
  proxy?: string;
  interfaces?: HostInterface[];
  snmpProfile?: {
    version: 'v1' | 'v2c' | 'v3';
    community: string;
    port: number;
    templateId: string;
  };
  maintenance?: MaintenanceWindow;
  last_seen?: string; // From DB
}

export interface Flow {
  id?: string;
  src_ip: string;
  dst_ip: string;
  src_port: number;
  dst_port: number;
  bytes: number;
  packets?: number;
  proto: 'TCP' | 'UDP' | 'ICMP' | 'ESP' | string;
  asn_src?: number;
  asn_dst?: number;
  timestamp: string;
  interface?: string;
}

// ... keep existing interfaces ...

export interface ExternalScript {
  id: string;
  name: string;
  description: string;
  language: 'bash' | 'python' | 'perl';
  code: string;
  parameters: string[];
}

export interface SnmpItem {
  name: string;
  oid: string;
  key: string;
  type: 'numeric' | 'string' | 'text';
  unit?: string;
  method?: 'SNMP' | 'SCRIPT';
  scriptId?: string;
}

export interface SnmpItemPrototype extends SnmpItem {}

export interface SnmpDiscoveryRule {
  name: string;
  type: string;
  oid: string;
  key: string;
  itemPrototypes: SnmpItemPrototype[];
}

export interface SnmpTemplate {
  id: string;
  name: string;
  description: string;
  vendor: string;
  items: SnmpItem[];
  discoveryRules?: SnmpDiscoveryRule[];
}

export interface MaintenanceWindow {
  active: boolean;
  startTime: string;
  endTime: string;
  description: string;
  user: string;
}

export interface HostInterface {
  id: string;
  type: 'SNMP' | 'AGENT' | 'JMX' | 'IPMI';
  ip: string;
  dns: string;
  port: string;
  isDefault: boolean;
  useIp: boolean;
}

export interface MetricPoint {
  time: string;
  value: number;
  name?: string;
  source?: string;
  target?: string;
  x?: number;
  y?: number;
  z?: number;
}

export interface Event {
  id: string;
  hostId: string;
  hostName: string;
  description: string;
  severity: Severity;
  timestamp: string;
  acknowledged: boolean;
}

export interface TopologyNode {
  id: string;
  name: string;
  type: 'router' | 'switch' | 'server' | 'cloud';
  status: HostStatus;
  x: number;
  y: number;
}

export interface TopologyLink {
  source: string;
  target: string;
  bandwidth: string;
}

export interface GeoNode {
  id: string;
  name: string;
  type: 'router' | 'switch' | 'olt' | 'radio' | 'pop';
  status: HostStatus;
  lat: number;
  lng: number;
  metrics: {
    cpu: number;
    temp: number;
    memory: number;
    trafficIn: number;
    trafficOut: number;
  };
}

export interface GeoLink {
  id: string;
  sourceId: string;
  targetId: string;
  type: 'fiber' | 'radio' | 'copper';
  usage: number;
  capacity: string;
}

export interface DDoSEvent {
  id: string;
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  target_ip: string;
  mbps: number;
  pps: number;
  status: 'active' | 'mitigating' | 'mitigated';
  started_at: string;
  mitigation_strategy?: string;
}

export interface InternalThreat {
  id: string;
  ip: string;
  customer: string;
  risk_score: number;
  pattern: string;
  pps_out: number;
  status: 'active' | 'analyzing' | 'mitigated' | 'walled_garden';
  analysis_result?: string;
}

export interface ElasticIndexStats {
  name: string;
  docs: number;
  size: string;
  health: 'green' | 'yellow' | 'red';
}

export interface BgpSession {
  id: string;
  peerIp: string;
  asn: number;
  asnName: string;
  status: 'Established' | 'Active' | 'Idle' | 'Connect' | 'OpenSent';
  uptime: string;
  prefixesReceived: number;
  prefixesSent: number;
  description: string;
}

export interface OltPonStatus {
  id: string;
  oltName: string;
  slotPort: string;
  totalOnus: number;
  onlineOnus: number;
  offlineOnus: number;
  rxPowerAvg: number;
  status: 'Normal' | 'Saturation' | 'Critical' | 'Empty';
}

export interface AppStats {
  name: string;
  category: 'Social' | 'Video' | 'Gaming' | 'Web' | 'Other';
  trafficGbps: number;
  color: string;
}

export interface CdnStats {
  name: string;
  share: number;
  valueGbps: number;
  color: string;
}

export interface AsnStats {
  asn: number;
  name: string;
  trafficGbps: number;
  direction: 'Inbound' | 'Outbound';
}

export interface GeoStats {
  country: string;
  city: string;
  trafficGbps: number;
  percentage: number;
}

export interface DnsStats {
  server: string;
  queriesPerSec: number;
  latencyMs: number;
  status: 'Healthy' | 'Degraded';
}

export interface CgnatStats {
  ip: string;
  customer: string;
  plan: string;
  downloadGb: number;
  uploadGb: number;
  sessions: number;
}

export interface PortStats {
  port: number;
  service: string;
  proto: string;
  bytesGb: number;
  packetsM: number;
}

export interface AttackedPort {
  id: string;
  port: number;
  proto: string;
  service: string;
  mbps: number;
  pps: number;
  risk: 'critical' | 'high' | 'medium';
}

export interface IcmpEvent {
  id: string;
  timestamp: string;
  src_ip: string;
  dst_ip: string;
  type: string;
  message: string;
}

export enum UserRole {
  ADMIN = 'ADMIN',
  NOC_L1 = 'NOC_L1',
  NOC_L2 = 'NOC_L2',
  VIEWER = 'VIEWER',
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  lastLogin: string;
  status: 'active' | 'inactive';
  permissions?: string[];
}

export interface UserLog {
  id: string;
  userId: string;
  userName: string;
  action: 'LOGIN' | 'CREATE' | 'UPDATE' | 'DELETE' | 'VIEW';
  target: string;
  timestamp: string;
  ip: string;
}

export interface SnmpMetricOption {
  id: string;
  label: string;
  oid: string;
  unit: string;
}

export interface ChartConfig {
  hostId: string | number; // Allow ID from DB
  metricId: string;
  title: string;
  color: string;
  type: 'line' | 'area' | 'bar' | 'pie' | 'gauge' | 'bargauge' | 'table' | 'scatter' | 'radar' | 'heatmap' | 'sankey';
  curveType: 'monotone' | 'linear' | 'step';
  strokeWidth: number;
  showGrid: boolean;
  fillOpacity: number;
  height?: number;
  gridSpan?: 'full' | 'half' | 'third' | 'quarter' | 'two-thirds';
  thresholdWarning?: number;
  thresholdCritical?: number;
  min?: number;
  max?: number;
}

export interface StatConfig {
  title: string;
  value: string | number;
  subValue?: string;
  color: string;
  icon?: string;
}

export interface TextConfig {
  title?: string;
  content: string;
  transparent?: boolean;
}

export interface DashboardWidget {
  id: string;
  type: 'chart' | 'stat' | 'text';
  layout: {
    w: 'full' | 'half' | 'quarter' | 'third';
    h: number;
  };
  chartConfig?: ChartConfig;
  statConfig?: StatConfig;
  textConfig?: TextConfig;
}

export interface Dashboard {
  id: string;
  title: string;
  category: string;
  icon: string;
  widgets: DashboardWidget[];
}

export interface ReportConfig {
  hostId: string;
  metricId: string;
  period: '24h' | '7d' | '30d';
  includeCharts: boolean;
  includeAiAnalysis: boolean;
}

export interface GeneratedReport {
  id: string;
  title: string;
  dateGenerated: string;
  period: string;
  hostName: string;
  metricName: string;
  data: MetricPoint[];
  stats: {
    min: number;
    max: number;
    avg: number;
    current: number;
    unit: string;
  };
  aiSummary?: string;
}

export interface SystemConfig {
  netflowPort: number;
  netflowWorkers: number;
  snmpPort: number;
  snmpTimeout: number;
  dbRetentionDays: number;
}
