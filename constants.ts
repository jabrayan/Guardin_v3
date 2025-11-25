

import { Host, HostStatus, Severity, Event, TopologyNode, TopologyLink, MetricPoint, Flow, DDoSEvent, ElasticIndexStats, User, UserRole, SnmpMetricOption, AppStats, CdnStats, AsnStats, GeoStats, DnsStats, CgnatStats, PortStats, AttackedPort, IcmpEvent, InternalThreat, BgpSession, OltPonStatus, GeoNode, GeoLink, SnmpTemplate, ExternalScript, UserLog } from './types';

export const MOCK_SCRIPTS: ExternalScript[] = [
  {
    id: 's1',
    name: 'Huawei OLT - Contar ONUs (Bee Solutions)',
    description: 'Conta ONUs por status usando snmpwalk e grep avançado. Requer snmpwalk instalado.',
    language: 'bash',
    code: `#!/bin/bash

#Desenvolvido por: Bee Solutions
#Autor: Fernando Almondes
#Data: 14/10/2023 13:47

COMMUNITY=$1
IP=$2
PON=$3
STATUS=$4
PORTA_SNMP=$5

#Total de ONUs Online
snmpwalk -v2c -c $COMMUNITY $IP:"$PORTA_SNMP" .1.3.6.1.4.1.2011.6.128.1.1.2.46.1.15."$PON" | grep -v 'No Such' | awk '{print $4}' | grep "$STATUS" | wc -l`,
    parameters: ['COMMUNITY', 'IP', 'PON', 'STATUS', 'PORTA_SNMP']
  },
  {
    id: 's2',
    name: 'Check Latência ICMP Avançado',
    description: 'Realiza ping com payload customizado e retorna jitter médio.',
    language: 'python',
    code: `import sys
import subprocess
import re

target = sys.argv[1]
count = int(sys.argv[2])

# Simulação de lógica Python
print(f"Pinging {target} {count} times...")
# ... lógica real aqui
`,
    parameters: ['TARGET_IP', 'COUNT']
  }
];

export const MOCK_TEMPLATES: SnmpTemplate[] = [
  {
    id: 't1', name: 'Cisco IOS XR (SNMPv2)', vendor: 'Cisco', description: 'Template padrão para roteadores ASR9k/NCS',
    items: [
      { name: 'CPU Usage', oid: '1.3.6.1.4.1.9.9.109.1.1.1.1.3', key: 'system.cpu.util', type: 'numeric', unit: '%', method: 'SNMP' },
      { name: 'Memory Free', oid: '1.3.6.1.4.1.9.9.48.1.1.1.6', key: 'vm.memory.size[free]', type: 'numeric', unit: 'Bytes', method: 'SNMP' },
      { name: 'Temperature', oid: '1.3.6.1.4.1.9.9.13.1.3.1.3', key: 'sensor.temp.chassis', type: 'numeric', unit: '°C', method: 'SNMP' }
    ]
  },
  {
    id: 't2', name: 'Huawei VRP (SNMPv3)', vendor: 'Huawei', description: 'Template para NE40/NE8000 Series',
    items: [
      { name: 'CPU Usage', oid: '1.3.6.1.4.1.2011.5.25.31.1.1.1.1.5', key: 'system.cpu.util', type: 'numeric', unit: '%', method: 'SNMP' },
      { name: 'Optical TX Power', oid: '1.3.6.1.4.1.2011.5.25.31.1.1.3.1.8', key: 'interface.optic.tx', type: 'numeric', unit: 'dBm', method: 'SNMP' }
    ]
  },
  {
    id: 't3', name: 'MikroTik RouterOS', vendor: 'MikroTik', description: 'CCR/CHR Monitoring',
    items: [
      { name: 'CPU Load', oid: '1.3.6.1.2.1.25.3.3.1.2', key: 'system.cpu.load', type: 'numeric', unit: '%', method: 'SNMP' },
      { name: 'Active Connections', oid: '1.3.6.1.4.1.14988.1.1.1.2.1.3', key: 'net.conn.count', type: 'numeric', unit: '', method: 'SNMP' }
    ]
  },
  {
    id: 't4', name: 'Linux Server (Net-SNMP)', vendor: 'Generic', description: 'Standard MIB-II for Linux',
    items: [
      { name: 'Load Average (1m)', oid: '1.3.6.1.4.1.2021.10.1.3.1', key: 'system.cpu.load[1m]', type: 'numeric', unit: '', method: 'SNMP' }
    ]
  },
  {
    id: 't5', name: 'Script Example Template', vendor: 'Custom', description: 'Template using External Scripts',
    items: [
        { 
            name: 'Total ONUs Online (Script)', 
            oid: '{$SNMP_COMMUNITY} {HOST.IP} 1 1 161', // Arguments passed to script
            key: 'onu.count.online', 
            type: 'numeric', 
            unit: '', 
            method: 'SCRIPT', 
            scriptId: 's1' 
        }
    ]
  },
  {
    id: 't-mtr', name: 'MTR - Latency & Hops', vendor: 'Network Tools', description: 'Monitoramento de Latência, Perda e Saltos (ICMP/UDP)',
    items: [
        { name: 'Latência (ms)', oid: 'icmp.latency', key: 'icmpping', type: 'numeric', unit: 'ms', method: 'SCRIPT' },
        { name: 'Perda de Pacotes', oid: 'icmp.loss', key: 'icmploss', type: 'numeric', unit: '%', method: 'SCRIPT' },
        { name: 'Quantidade de Saltos', oid: 'mtr.hops', key: 'mtr.hops', type: 'numeric', unit: '', method: 'SCRIPT' }
    ]
  }
];

export const MOCK_HOSTS: Host[] = [
  { 
    id: 'h1', name: 'br-sp-core-01', visibleName: 'Core SP (AS65000)', ip: '200.200.10.1', group: 'Núcleo', groups: ['Núcleo', 'Backbone'], status: HostStatus.UP, enabled: true, os: 'Cisco IOS XR', uptime: '120d', description: 'Roteador Core Principal', proxy: 'Servidor',
    interfaces: [{ id: 'if1', type: 'SNMP', ip: '200.200.10.1', dns: 'core01.sp.isp', port: '161', isDefault: true, useIp: true }],
    snmpProfile: { version: 'v2c', community: 'GuardianReadOnly', port: 161, templateId: 't1' }
  },
  { 
    id: 'h2', name: 'br-rj-borda-02', visibleName: 'Borda RJ', ip: '200.200.10.5', group: 'Borda', groups: ['Borda'], status: HostStatus.UP, enabled: true, os: 'Juniper Junos', uptime: '45d', description: 'Borda para PTT-RJ', proxy: 'Servidor',
    interfaces: [{ id: 'if1', type: 'SNMP', ip: '200.200.10.5', dns: '', port: '161', isDefault: true, useIp: true }],
    snmpProfile: { version: 'v3', community: '', port: 161, templateId: 't1' } 
  },
  { 
    id: 'h3', name: 'us-mia-gw-01', visibleName: 'Gateway Miami', ip: '198.51.100.2', group: 'Borda Int.', groups: ['Borda Int.'], status: HostStatus.WARNING, enabled: true, os: 'Huawei VRP', uptime: '12d', description: 'Saída Internacional', proxy: 'Servidor',
    interfaces: [{ id: 'if1', type: 'SNMP', ip: '198.51.100.2', dns: '', port: '161', isDefault: true, useIp: true }],
    snmpProfile: { version: 'v3', community: '', port: 161, templateId: 't2' } 
  },
  // --- NEW GAME/SITE HOSTS ---
  { 
    id: 'h-game-lol', name: 'srv-lol-br', visibleName: 'League of Legends (BR)', ip: '104.160.152.3', group: 'Jogos', groups: ['Jogos', 'Monitoramento'], status: HostStatus.UP, enabled: true, os: 'Server', uptime: '99d', description: 'Riot Direct SP', proxy: 'Servidor',
    interfaces: [{ id: 'if1', type: 'AGENT', ip: '104.160.152.3', dns: '', port: '0', isDefault: true, useIp: true }],
    snmpProfile: { version: 'v2c', community: 'public', port: 161, templateId: 't-mtr' } 
  },
  { 
    id: 'h-game-cs', name: 'srv-valve-gru', visibleName: 'Valve CS2 (GRU)', ip: '155.133.248.1', group: 'Jogos', groups: ['Jogos', 'Monitoramento'], status: HostStatus.UP, enabled: true, os: 'Server', uptime: '99d', description: 'Valve GRU Cluster', proxy: 'Servidor',
    interfaces: [{ id: 'if1', type: 'AGENT', ip: '155.133.248.1', dns: '', port: '0', isDefault: true, useIp: true }],
    snmpProfile: { version: 'v2c', community: 'public', port: 161, templateId: 't-mtr' } 
  },
  { 
    id: 'h-site-google', name: 'dns-google', visibleName: 'Google DNS', ip: '8.8.8.8', group: 'Sites', groups: ['Sites', 'Monitoramento'], status: HostStatus.UP, enabled: true, os: 'Anycast', uptime: '999d', description: 'Google Public DNS', proxy: 'Servidor',
    interfaces: [{ id: 'if1', type: 'AGENT', ip: '8.8.8.8', dns: '', port: '0', isDefault: true, useIp: true }],
    snmpProfile: { version: 'v2c', community: 'public', port: 161, templateId: 't-mtr' } 
  },
  { 
    id: 'h-site-meta', name: 'meta-whatsapp', visibleName: 'Meta / WhatsApp', ip: '157.240.226.35', group: 'Sites', groups: ['Sites', 'Monitoramento'], status: HostStatus.UP, enabled: true, os: 'Server', uptime: '99d', description: 'Meta Edge SP', proxy: 'Servidor',
    interfaces: [{ id: 'if1', type: 'AGENT', ip: '157.240.226.35', dns: '', port: '0', isDefault: true, useIp: true }],
    snmpProfile: { version: 'v2c', community: 'public', port: 161, templateId: 't-mtr' } 
  }
];

export const MOCK_USERS: User[] = [
  { id: 'u1', name: 'Admin Ops', email: 'admin@guardian.isp', role: UserRole.ADMIN, lastLogin: 'Há 2 minutos', status: 'active', permissions: ['all'] },
  { id: 'u2', name: 'Operador NOC', email: 'noc@guardian.isp', role: UserRole.NOC_L1, lastLogin: 'Há 1 hora', status: 'active', permissions: ['dashboard', 'hosts', 'alerts'] },
  { id: 'u3', name: 'Visualizador', email: 'guest@guardian.isp', role: UserRole.VIEWER, lastLogin: 'Ontem', status: 'active', permissions: ['dashboard'] },
];

export const MOCK_USER_LOGS: UserLog[] = [
  { id: 'l1', userId: 'u1', userName: 'Admin Ops', action: 'LOGIN', target: 'System', timestamp: '2023-10-27 08:00:00', ip: '192.168.10.5' },
  { id: 'l2', userId: 'u1', userName: 'Admin Ops', action: 'UPDATE', target: 'Host: Core SP (AS65000)', timestamp: '2023-10-27 08:15:00', ip: '192.168.10.5' },
  { id: 'l3', userId: 'u2', userName: 'Operador NOC', action: 'VIEW', target: 'Page: Sala de Guerra', timestamp: '2023-10-27 09:30:00', ip: '10.0.50.22' },
  { id: 'l4', userId: 'u1', userName: 'Admin Ops', action: 'DELETE', target: 'Template: Old Cisco V1', timestamp: '2023-10-27 10:05:00', ip: '192.168.10.5' },
  { id: 'l5', userId: 'u3', userName: 'Visualizador', action: 'LOGIN', target: 'System', timestamp: '2023-10-27 11:20:00', ip: '172.16.0.10' },
  { id: 'l6', userId: 'u1', userName: 'Admin Ops', action: 'CREATE', target: 'User: Novo Operador', timestamp: '2023-10-27 12:00:00', ip: '192.168.10.5' },
  { id: 'l7', userId: 'u2', userName: 'Operador NOC', action: 'UPDATE', target: 'Incident: #1023 Ack', timestamp: '2023-10-27 13:45:00', ip: '10.0.50.22' },
];

export const MOCK_EVENTS: Event[] = [
  { id: '1', hostId: 'h1', hostName: 'br-sp-core-01', description: 'High CPU Usage (92%)', severity: Severity.HIGH, timestamp: '10:42:00', acknowledged: false },
  { id: '2', hostId: 'h3', hostName: 'us-mia-gw-01', description: 'BGP Session Flapping (AS15169)', severity: Severity.AVERAGE, timestamp: '10:38:15', acknowledged: true },
  { id: '3', hostId: 'h2', hostName: 'br-rj-borda-02', description: 'Interface xe-0/0/0 Input Errors > 1000', severity: Severity.WARNING, timestamp: '10:15:00', acknowledged: false },
];

export const TOPOLOGY_NODES: TopologyNode[] = [
  { id: 'n1', name: 'Core SP', type: 'router', status: HostStatus.UP, x: 400, y: 100 },
  { id: 'n2', name: 'Core RJ', type: 'router', status: HostStatus.UP, x: 600, y: 100 },
  { id: 'n3', name: 'Edge MIA', type: 'router', status: HostStatus.WARNING, x: 200, y: 250 },
  { id: 'n4', name: 'IX.br SP', type: 'cloud', status: HostStatus.UP, x: 400, y: 300 },
  { id: 'n5', name: 'CDN Google', type: 'server', status: HostStatus.UP, x: 600, y: 300 },
];

export const TOPOLOGY_LINKS: TopologyLink[] = [
  { source: 'n1', target: 'n2', bandwidth: '100G' },
  { source: 'n1', target: 'n3', bandwidth: '40G' },
  { source: 'n1', target: 'n4', bandwidth: '200G' },
  { source: 'n2', target: 'n5', bandwidth: '100G' },
];

// Simulate some metrics for charts
export const TRAFFIC_METRICS: MetricPoint[] = Array.from({ length: 20 }, (_, i) => ({
  time: `${10 + Math.floor(i/2)}:${i%2 === 0 ? '00' : '30'}`,
  value: Math.floor(Math.random() * 300) + 200
}));

// MOCK DATA FOR NEW FEATURES

export const MOCK_FLOWS: Flow[] = [
  { id: 'f1', src_ip: '200.200.15.5', dst_ip: '142.250.78.142', src_port: 54321, dst_port: 443, bytes: 15000000, packets: 12000, proto: 'TCP', asn_src: 65000, asn_dst: 15169, timestamp: '2023-10-27T10:00:00', interface: 'xe-0/0/1' },
  { id: 'f2', src_ip: '185.220.101.45', dst_ip: '200.200.10.1', src_port: 4444, dst_port: 80, bytes: 500, packets: 50000, proto: 'TCP', asn_src: 45102, asn_dst: 65000, timestamp: '2023-10-27T10:00:05', interface: 'xe-0/0/0' },
];

export const MOCK_DDOS: DDoSEvent[] = [
  { id: 'd1', type: 'SYN Flood', severity: 'critical', target_ip: '200.200.10.50', mbps: 25000, pps: 1500000, status: 'active', started_at: '10:45:00' },
  { id: 'd2', type: 'DNS Amplification', severity: 'high', target_ip: '200.200.12.10', mbps: 8000, pps: 200000, status: 'mitigating', started_at: '10:30:00', mitigation_strategy: 'BGP FlowSpec' },
];

export const MOCK_INTERNAL_THREATS: InternalThreat[] = [
  { id: 'it1', ip: '100.64.10.55', customer: 'João Silva (Plano Gamer)', risk_score: 85, pattern: 'Mirai Botnet C&C Traffic', pps_out: 15000, status: 'active' },
  { id: 'it2', ip: '100.64.22.12', customer: 'Empresa X Ltda', risk_score: 60, pattern: 'SMTP Mass Mailing (SPAM)', pps_out: 200, status: 'analyzing' },
];

export const MOCK_ELASTIC_INDICES: ElasticIndexStats[] = [
  { name: 'flow-2023.10.27', docs: 45000000, size: '12GB', health: 'green' },
  { name: 'events-2023.10.27', docs: 1200, size: '50MB', health: 'green' },
  { name: 'logs-syslog-2023.10.27', docs: 850000, size: '1.2GB', health: 'yellow' },
];

export const MOCK_BGP_SESSIONS: BgpSession[] = [
  { id: 'b1', peerIp: '198.51.100.1', asn: 3356, asnName: 'Level3 / Lumen', status: 'Established', uptime: '45d 12h', prefixesReceived: 850000, prefixesSent: 250, description: 'Trânsito IP Principal' },
  { id: 'b2', peerIp: '203.0.113.5', asn: 15169, asnName: 'Google LLC', status: 'Established', uptime: '120d 5h', prefixesReceived: 4500, prefixesSent: 150, description: 'Peering Google PNI' },
  { id: 'b3', peerIp: '192.0.2.10', asn: 26162, asnName: 'IX.br SP (PTT)', status: 'Established', uptime: '10d 2h', prefixesReceived: 120000, prefixesSent: 200, description: 'PTT Metro SP' },
  { id: 'b4', peerIp: '10.10.10.1', asn: 65001, asnName: 'Hurricane Electric', status: 'OpenSent', uptime: '0d 0h', prefixesReceived: 0, prefixesSent: 0, description: 'Trânsito IP Backup' },
];

export const MOCK_OLT_PONS: OltPonStatus[] = [
  { id: 'p1', oltName: 'OLT-Huawei-01-SP', slotPort: '0/1/0', totalOnus: 128, onlineOnus: 120, offlineOnus: 8, rxPowerAvg: -19.5, status: 'Saturation' },
  { id: 'p2', oltName: 'OLT-Huawei-01-SP', slotPort: '0/1/1', totalOnus: 128, onlineOnus: 65, offlineOnus: 63, rxPowerAvg: -22.1, status: 'Normal' },
  { id: 'p3', oltName: 'OLT-Huawei-01-SP', slotPort: '0/1/2', totalOnus: 64, onlineOnus: 60, offlineOnus: 4, rxPowerAvg: -26.5, status: 'Critical' },
  { id: 'p4', oltName: 'OLT-ZTE-02-RJ', slotPort: '1/2/4', totalOnus: 128, onlineOnus: 110, offlineOnus: 18, rxPowerAvg: -20.0, status: 'Normal' },
];

export const MOCK_GEO_NODES: GeoNode[] = [
  { id: 'gn1', name: 'Core PTT-SP', type: 'pop', status: HostStatus.UP, lat: -23.55052, lng: -46.633309, metrics: { cpu: 45, temp: 38, memory: 60, trafficIn: 45000, trafficOut: 42000 } },
  { id: 'gn2', name: 'Torre Zona Sul', type: 'radio', status: HostStatus.UP, lat: -23.65052, lng: -46.703309, metrics: { cpu: 25, temp: 42, memory: 30, trafficIn: 1200, trafficOut: 1100 } },
  { id: 'gn3', name: 'OLT Vila Mariana', type: 'olt', status: HostStatus.WARNING, lat: -23.59052, lng: -46.643309, metrics: { cpu: 15, temp: 65, memory: 20, trafficIn: 8500, trafficOut: 2000 } },
  { id: 'gn4', name: 'Switch Aggreg Tatuapé', type: 'switch', status: HostStatus.DOWN, lat: -23.54052, lng: -46.573309, metrics: { cpu: 0, temp: 0, memory: 0, trafficIn: 0, trafficOut: 0 } },
];

export const MOCK_GEO_LINKS: GeoLink[] = [
  { id: 'gl1', sourceId: 'gn1', targetId: 'gn3', type: 'fiber', usage: 45, capacity: '100G' },
  { id: 'gl2', sourceId: 'gn3', targetId: 'gn2', type: 'radio', usage: 85, capacity: '2G' },
  { id: 'gl3', sourceId: 'gn1', targetId: 'gn4', type: 'fiber', usage: 0, capacity: '40G' },
];

export const MOCK_CDN_STATS: CdnStats[] = [
  { name: 'Google (GGC)', share: 45, valueGbps: 120, color: '#ef4444' },
  { name: 'Meta (FNA)', share: 25, valueGbps: 66, color: '#3b82f6' },
  { name: 'Netflix (OCA)', share: 15, valueGbps: 40, color: '#eab308' },
  { name: 'Akamai', share: 10, valueGbps: 26, color: '#f97316' },
  { name: 'Outros', share: 5, valueGbps: 13, color: '#64748b' },
];

export const MOCK_APP_STATS: AppStats[] = [
  { name: 'YouTube', category: 'Video', trafficGbps: 85, color: '#ef4444' },
  { name: 'Instagram', category: 'Social', trafficGbps: 45, color: '#ec4899' },
  { name: 'Netflix', category: 'Video', trafficGbps: 40, color: '#eab308' },
  { name: 'TikTok', category: 'Video', trafficGbps: 35, color: '#000000' },
  { name: 'Facebook', category: 'Social', trafficGbps: 30, color: '#3b82f6' },
  { name: 'PlayStation', category: 'Gaming', trafficGbps: 15, color: '#0ea5e9' },
  { name: 'Xbox Live', category: 'Gaming', trafficGbps: 12, color: '#10b981' },
  { name: 'WhatsApp', category: 'Social', trafficGbps: 8, color: '#22c55e' },
];

export const MOCK_ASN_STATS: AsnStats[] = [
  { asn: 15169, name: 'Google LLC', trafficGbps: 120, direction: 'Inbound' },
  { asn: 32934, name: 'Facebook Inc', trafficGbps: 75, direction: 'Inbound' },
  { asn: 2906, name: 'Netflix Services', trafficGbps: 40, direction: 'Inbound' },
  { asn: 20940, name: 'Akamai International', trafficGbps: 26, direction: 'Inbound' },
  { asn: 13335, name: 'Cloudflare Inc', trafficGbps: 22, direction: 'Inbound' },
];

export const MOCK_GEO_STATS: GeoStats[] = [
  { country: 'Brasil', city: 'São Paulo', trafficGbps: 200, percentage: 60 },
  { country: 'Brasil', city: 'Rio de Janeiro', trafficGbps: 50, percentage: 15 },
  { country: 'USA', city: 'Miami', trafficGbps: 40, percentage: 12 },
  { country: 'USA', city: 'Ashburn', trafficGbps: 20, percentage: 6 },
  { country: 'Outros', city: '-', trafficGbps: 23, percentage: 7 },
];

export const MOCK_DNS_STATS: DnsStats[] = [
  { server: 'DNS Recursive 01', queriesPerSec: 12500, latencyMs: 2, status: 'Healthy' },
  { server: 'DNS Recursive 02', queriesPerSec: 11800, latencyMs: 3, status: 'Healthy' },
  { server: 'Google 8.8.8.8', queriesPerSec: 500, latencyMs: 12, status: 'Healthy' },
];

export const MOCK_CGNAT_STATS: CgnatStats[] = [
  { ip: '100.64.10.5', customer: 'João da Silva', plan: '500MB', downloadGb: 150, uploadGb: 10, sessions: 450 },
  { ip: '100.64.12.88', customer: 'Lan House Games', plan: '1GB', downloadGb: 450, uploadGb: 50, sessions: 8200 },
  { ip: '100.64.55.2', customer: 'Maria Oliveira', plan: '300MB', downloadGb: 80, uploadGb: 2, sessions: 120 },
  { ip: '100.64.8.99', customer: 'Tech Solutions Ltda', plan: 'Dedicated', downloadGb: 20, uploadGb: 150, sessions: 2500 },
];

export const MOCK_PORT_STATS: PortStats[] = [
  { port: 443, service: 'HTTPS/QUIC', proto: 'TCP/UDP', bytesGb: 250, packetsM: 15 },
  { port: 80, service: 'HTTP', proto: 'TCP', bytesGb: 40, packetsM: 2 },
  { port: 53, service: 'DNS', proto: 'UDP', bytesGb: 5, packetsM: 8 },
  { port: 4500, service: 'IPSec NAT-T', proto: 'UDP', bytesGb: 12, packetsM: 3 },
  { port: 25565, service: 'Minecraft', proto: 'TCP', bytesGb: 2, packetsM: 0.5 },
];

export const MOCK_ATTACKED_PORTS: AttackedPort[] = [
  { id: 'ap1', port: 1900, proto: 'UDP', service: 'SSDP Amplification', mbps: 4500, pps: 250000, risk: 'critical' },
  { id: 'ap2', port: 53, proto: 'UDP', service: 'DNS Flood', mbps: 2100, pps: 180000, risk: 'high' },
  { id: 'ap3', port: 123, proto: 'UDP', service: 'NTP Amplification', mbps: 1200, pps: 90000, risk: 'medium' },
];

export const MOCK_ICMP_EVENTS: IcmpEvent[] = [
  { id: 'icmp1', timestamp: '10:45:12', src_ip: '185.200.10.5', dst_ip: '200.200.10.50', type: 'Echo Request', message: 'Possible Ping Flood' },
  { id: 'icmp2', timestamp: '10:45:13', src_ip: '185.200.10.6', dst_ip: '200.200.10.50', type: 'Echo Request', message: 'Possible Ping Flood' },
  { id: 'icmp3', timestamp: '10:45:14', src_ip: '185.200.10.7', dst_ip: '200.200.10.50', type: 'Echo Request', message: 'Possible Ping Flood' },
  { id: 'icmp4', timestamp: '10:46:01', src_ip: '45.10.20.30', dst_ip: '200.200.10.1', type: 'Dest Unreachable', message: 'Port Unreachable' },
];

export const AVAILABLE_METRICS: SnmpMetricOption[] = [
  { id: 'ifInOctets', label: 'Tráfego de Entrada (Download)', oid: '1.3.6.1.2.1.2.2.1.10', unit: 'bps' },
  { id: 'ifOutOctets', label: 'Tráfego de Saída (Upload)', oid: '1.3.6.1.2.1.2.2.1.16', unit: 'bps' },
  { id: 'cpuLoad', label: 'Uso de CPU', oid: '1.3.6.1.4.1.2021.11.10', unit: '%' },
  { id: 'memUsage', label: 'Uso de Memória', oid: '1.3.6.1.4.1.2021.4.6', unit: '%' },
  { id: 'temp', label: 'Temperatura Chassis', oid: '1.3.6.1.4.1.9.9.13.1.3', unit: '°C' },
  { id: 'ifErrors', label: 'Erros de Interface (CRC)', oid: '1.3.6.1.2.1.2.2.1.14', unit: 'pkts' },
  { id: 'xmasFlags', label: 'Flags TCP (X-Mas)', oid: 'internal.flow.tcp.flags.xmas', unit: 'pps' },
  { id: 'halfOpen', label: 'Sessões Half-Open', oid: 'internal.flow.tcp.halfopen', unit: 'sess' },
  { id: 'topConsumers', label: 'Top Consumidores', oid: 'internal.flow.top.ips', unit: 'Mbps' },
  { id: 'halfOpenSrc', label: 'Half-Open (Sources)', oid: 'internal.flow.tcp.halfopen.src', unit: 'sess' },
  // NEW METRICS FOR GAMES & SITES
  { id: 'icmpLatency', label: 'Latência ICMP (ms)', oid: 'script.icmp.latency', unit: 'ms' },
  { id: 'mtrHops', label: 'Saltos (Hops)', oid: 'script.mtr.hops', unit: '' },
  { id: 'mtrLoss', label: 'Perda de Pacotes (%)', oid: 'script.mtr.loss', unit: '%' }
];

export const BGP_STATS = {
  uptime: '42d 12h',
  routes_v4: 850420,
  routes_v6: 145000,
  peers_up: 4,
  peers_down: 1
};
