
import { MOCK_HOSTS, MOCK_EVENTS, MOCK_DDOS, MOCK_FLOWS, TOPOLOGY_NODES, BGP_STATS } from '../constants';

const OLLAMA_API_URL = 'http://localhost:11434/api/generate';
const MODEL_NAME = 'llama3';

/**
 * Formats the current system state into a rich text context for the AI.
 * This acts as "Real-time Training" (RAG - Retrieval Augmented Generation).
 */
const getSystemContext = () => {
  
  // Enrich Host Data with Interface Details
  const hostDetails = MOCK_HOSTS.slice(0, 10).map(h => {
      const interfaces = h.interfaces?.map(i => 
          `${i.id} (${i.type}): ${i.ip || 'DHCP'} [${h.status === 'UP' ? 'UP' : 'DOWN'}]`
      ).join(', ');
      return `   - HOST: ${h.name} (${h.ip}) | OS: ${h.os} | Status: ${h.status}\n     Interfaces: ${interfaces || 'N/A'}`;
  }).join('\n');

  // Enrich Event Logs
  const recentLogs = MOCK_EVENTS.slice(0, 10).map(e => 
      `   - [${e.timestamp}] SEVERITY: ${e.severity} | DEVICE: ${e.hostName} | MSG: ${e.description}`
  ).join('\n');

  return `
    === ESTADO ATUAL DA REDE (GUARDIAN ISP) ===
    
    1. STATUS DA BORDA (BGP & UPLINKS):
       - Uplink Principal: ${BGP_STATS.uptime} uptime.
       - Rotas IPv4 Tabela Global: ${BGP_STATS.routes_v4.toLocaleString()}.
       - Sessões BGP: ${BGP_STATS.peers_up} UP, ${BGP_STATS.peers_down} DOWN.
    
    2. AMEAÇAS DE SEGURANÇA ATIVAS (DDoS):
       ${MOCK_DDOS.filter(d => d.status === 'active').map(d => `   - ALERTA CRÍTICO: Ataque ${d.type} contra ${d.target_ip} (Volume: ${d.mbps}Mbps / ${d.pps}pps). Ação: ${d.mitigation_strategy || 'Pendente'}`).join('\n') || '   - Nenhum ataque volumétrico ativo no momento.'}
    
    3. ÚLTIMOS ALERTAS E LOGS DE EVENTOS:
       ${recentLogs || '   - Sem alertas recentes.'}
       
    4. INVENTÁRIO E STATUS DE INTERFACES:
       ${hostDetails}

    5. FLUXOS DE TRÁFEGO RECENTES (NetFlow Sample):
       ${MOCK_FLOWS.slice(0, 3).map(f => `   - ${f.proto} ${f.src_ip}:${f.src_port} -> ${f.dst_ip}:${f.dst_port} (${(f.bytes/1024).toFixed(1)} KB)`).join('\n')}
  `;
};

export const generateLocalResponse = async (userPrompt: string) => {
  const context = getSystemContext();
  
  const fullPrompt = `
    <|begin_of_text|><|start_header_id|>system<|end_header_id|>
    
    Você é o NEXT, a Inteligência Artificial Central do Guardian ISP. Você é um Engenheiro de Redes Sênior (CCIE/JNCIE level).
    
    SUA MISSÃO:
    Monitorar a infraestrutura crítica descrita no CONTEXTO abaixo e auxiliar os operadores do NOC com diagnósticos precisos e comandos de configuração.
    
    CONTEXTO REAL DA INFRAESTRUTURA (LEIA COM ATENÇÃO):
    ${context}
    
    DIRETRIZES OBRIGATÓRIAS:
    1. **Contexto é Rei**: Use os dados acima. Se perguntarem "O que está caindo?", cite os hosts com status DOWN ou alertas na seção 3.
    2. **Engenharia Reversa**: Se houver um ataque DDoS (Seção 2), sugira imediatamente uma mitigação específica (ex: Remote Blackhole, FlowSpec).
    3. **Modo CLI (Importante)**: Se o usuário pedir uma configuração ou mitigação, VOCÊ DEVE FORNECER O COMANDO EXATO.
       - Para Cisco IOS/XR, use blocos de código.
       - Para Huawei VRP, use blocos de código.
       - Para Juniper Junos, use blocos de código.
    4. **Estilo**: Responda como um colega de trabalho sênior: técnico, direto, sem rodeios. Português do Brasil.
    
    Exemplo de resposta esperada para mitigação:
    "Detectei ataque no IP X. Aplique esta route-map no Borda 01:
    \`\`\`cisco
    router bgp 65000
     neighbor 10.0.0.1 route-map BLACKHOLE out
    \`\`\`"
    
    <|eot_id|><|start_header_id|>user<|end_header_id|>
    
    ${userPrompt}
    
    <|eot_id|><|start_header_id|>assistant<|end_header_id|>
  `;

  try {
    const response = await fetch(OLLAMA_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL_NAME,
        prompt: fullPrompt,
        stream: false,
        options: {
          temperature: 0.6, // Lower temperature for more precise technical commands
          num_ctx: 8192 // Expanded context window for logs
        }
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama Error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.response;

  } catch (error) {
    console.error("Falha na IA Local:", error);
    return "⚠️ **Erro de Conexão Neural**: Não foi possível contactar o serviço Ollama local (porta 11434). Verifique se o modelo `llama3` está rodando.";
  }
};
